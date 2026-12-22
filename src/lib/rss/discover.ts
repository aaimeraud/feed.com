/*
 * People often paste a website URL (https://blog.example.com) rather than its
 * feed URL. Sites announce their feed in the HTML <head>:
 *   <link rel="alternate" type="application/rss+xml" href="/feed.xml">
 * This finds those links. A regex is enough here: we only read attributes of
 * <link> tags and never render the HTML.
 */

const FEED_TYPES = new Set([
  "application/rss+xml",
  "application/atom+xml",
  "application/feed+json",
  "application/xml",
  "text/xml",
]);

export function looksLikeHtml(contentType: string, body: string): boolean {
  if (contentType.includes("html")) return true;
  return /^\s*(<!doctype html|<html)/i.test(body);
}

export function discoverFeedUrls(html: string, baseUrl: URL): URL[] {
  const found: URL[] = [];
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const attr = (name: string) =>
      tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1]?.trim();

    const rel = attr("rel")?.toLowerCase().split(/\s+/) ?? [];
    const type = attr("type")?.toLowerCase();
    const href = attr("href");
    if (!rel.includes("alternate") || !type || !FEED_TYPES.has(type) || !href) continue;

    try {
      const url = new URL(decodeEntities(href), baseUrl);
      if (!found.some((u) => u.href === url.href)) found.push(url);
    } catch {
      // A malformed href on one <link> should not prevent finding the others.
    }
  }
  return found;
}

function decodeEntities(value: string): string {
  return value.replace(/&amp;/g, "&");
}
