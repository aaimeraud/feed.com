import { createHash } from "node:crypto";
import Parser from "rss-parser";

// Image fields that rss-parser does not expose by default.
type MediaElement = { $?: { url?: string; medium?: string; type?: string } };
type CustomItem = {
  // Atom entries carry their unique id in <id>, which rss-parser exposes as `id`.
  id?: string;
  // <summary> as plain text (see customFields).
  summarySnippet?: string;
  itunes?: { image?: string; duration?: string };
  mediaThumbnail?: MediaElement;
  mediaContent?: MediaElement[];
};

// Many Atom feeds put HTML in <summary>, and rss-parser only makes a text version of <content>
// by itself. A separate constant because its types don't list includeSnippet, though it exists.
const withSnippet = { keepArray: false, includeSnippet: true };

const parser = new Parser<Record<string, never>, CustomItem>({
  customFields: {
    item: [
      ["summary", "summary", withSnippet],
      ["media:thumbnail", "mediaThumbnail"],
      ["media:content", "mediaContent", { keepArray: true }],
    ],
  },
});

// Long enough for a track description or lyrics, short enough to keep rows light.
const SUMMARY_MAX_LENGTH = 2000;

export type ParsedItem = {
  guid: string;
  title: string | null;
  link: string | null;
  author: string | null;
  publishedAt: Date | null;
  summary: string | null;
  imageUrl: string | null;
  audioUrl: string | null;
  durationSeconds: number | null;
};

export type ParsedFeed = {
  title: string | null;
  description: string | null;
  siteUrl: string | null;
  imageUrl: string | null;
  items: ParsedItem[];
};

/** Parses RSS or Atom XML into the shape stored in the database. */
export async function parseFeed(xml: string, feedUrl: URL): Promise<ParsedFeed> {
  const output = await parser.parseString(xml);

  return {
    title: clean(output.title),
    description: summarize(output.description ?? output.itunes?.summary),
    siteUrl: absoluteHttpUrl(output.link, feedUrl),
    imageUrl: absoluteHttpUrl(output.image?.url ?? output.itunes?.image, feedUrl),
    items: output.items.map((item) => {
      const link = absoluteHttpUrl(item.link, feedUrl);
      const publishedAt = toDate(item.isoDate ?? item.pubDate);
      return {
        guid: itemGuid(item.guid ?? item.id, link, item.title, publishedAt),
        title: clean(item.title),
        link,
        author: clean(item.creator),
        publishedAt,
        summary: summarize(item.contentSnippet ?? item.summarySnippet ?? withoutTags(item.summary)),
        imageUrl: findImage(item, feedUrl),
        audioUrl: item.enclosure?.type?.startsWith("audio/") ? absoluteHttpUrl(item.enclosure.url, feedUrl) : null,
        durationSeconds: parseDuration(item.itunes?.duration),
      };
    }),
  };
}

/*
 * The guid is how we recognise an item we already stored. Most feeds provide
 * one; otherwise the link is stable enough; as a last resort, hash title+date.
 */
function itemGuid(
  guid: string | undefined,
  link: string | null,
  title: string | undefined,
  publishedAt: Date | null,
): string {
  const explicit = clean(guid);
  if (explicit) return explicit;
  if (link) return link;
  return createHash("sha256")
    .update(`${title ?? ""}|${publishedAt?.toISOString() ?? ""}`)
    .digest("hex");
}

function findImage(item: CustomItem & Parser.Item, base: URL): string | null {
  const mediaImage = item.mediaContent?.find(
    (m) => m.$?.medium === "image" || m.$?.type?.startsWith("image/"),
  );
  const candidates = [
    item.enclosure?.type?.startsWith("image/") ? item.enclosure.url : undefined,
    item.itunes?.image, // podcasts, Soundcloud
    item.mediaThumbnail?.$?.url,
    mediaImage?.$?.url,
    // Letterboxd and many blogs put the main picture as the first <img> of the content.
    (item.content ?? item.summary)?.match(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i)?.[1],
  ];
  for (const candidate of candidates) {
    const url = absoluteHttpUrl(candidate, base);
    if (url) return url;
  }
  return null;
}

/** For summaries written as real XML elements (type="xhtml"), which have no snippet. */
function withoutTags(xml: string | undefined): string | undefined {
  return xml?.replace(/<[^>]*>/g, "");
}

function summarize(text: string | undefined): string | null {
  const value = cleanMultiline(text);
  if (!value) return null;
  if (value.length <= SUMMARY_MAX_LENGTH) return value;
  return `${value.slice(0, SUMMARY_MAX_LENGTH).trimEnd()}…`;
}

/*
 * Like clean(), but keeps line breaks: descriptions and lyrics are laid out in
 * lines and paragraphs on the original site. Spaces inside a line are still
 * collapsed, and more than one empty line in a row becomes one.
 */
function cleanMultiline(value: string | undefined): string | null {
  const text = value
    ?.split(/\r?\n/)
    .map((line) => line.replace(/[^\S\n]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text ? text : null;
}

function clean(value: string | undefined): string | null {
  const trimmed = value?.replace(/\s+/g, " ").trim();
  return trimmed ? trimmed : null;
}

/** Feeds write durations as "102" (seconds), "1:42" or "00:01:42". */
function parseDuration(value: string | undefined): number | null {
  const text = value?.trim();
  if (!text || !/^\d+(:\d{1,2}){0,2}$/.test(text)) return null;
  const seconds = text.split(":").reduce((total, part) => total * 60 + Number(part), 0);
  // Zero means "unknown". The upper bound keeps absurd values out of the integer column.
  return seconds > 0 && seconds < 1_000_000 ? seconds : null;
}

function toDate(value: string | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/*
 * Only http(s) links are kept: a feed could contain `javascript:` URLs, which
 * would run code when clicked once displayed in our UI.
 */
function absoluteHttpUrl(value: string | undefined, base: URL): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim(), base);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}
