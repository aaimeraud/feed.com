import { and, eq, exists, inArray, isNull, lt, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { feeds, items, subscriptions } from "@/db/schema";
import { discoverFeedUrls, looksLikeHtml } from "./discover";
import { parseFeed, type ParsedFeed } from "./parse";
import { safeFetch } from "./safe-fetch";

export type Feed = typeof feeds.$inferSelect;

// A feed fetched less than this long ago is served from the database.
export const STALE_AFTER_MS = 15 * 60 * 1000;
// Guards against huge feeds that list their whole history.
const MAX_ITEMS_PER_FETCH = 200;
// Enough to be quick, few enough to spare the network and the database.
const PARALLEL_FETCHES = 10;

export class FeedNotFoundError extends Error {
  name = "FeedNotFoundError";
}

/**
 * Turns what a user pasted (feed URL or website URL) into a stored feed.
 * Reuses the existing row when someone already added the same feed.
 */
export async function addFeedByUrl(input: string): Promise<Feed> {
  const existing = await db.query.feeds.findFirst({ where: eq(feeds.url, input) });
  if (existing) {
    // Stored long ago, or a demo feed never fetched: without this, a new follower could see an empty feed.
    await refreshStaleFeeds([existing.id]);
    return existing;
  }

  const { feedUrl, parsed } = await resolveFeed(input);

  // The discovered URL may differ from the input and already be stored.
  const [inserted] = await db
    .insert(feeds)
    .values({
      url: feedUrl.href,
      title: parsed.title,
      description: parsed.description,
      siteUrl: parsed.siteUrl,
      imageUrl: parsed.imageUrl,
      lastFetchedAt: new Date(),
    })
    .onConflictDoNothing({ target: feeds.url })
    .returning();

  const feed =
    inserted ?? (await db.query.feeds.findFirst({ where: eq(feeds.url, feedUrl.href) }));
  if (!feed) throw new Error(`Feed ${feedUrl.href} vanished after insert`);

  await saveItems(feed.id, parsed);
  return feed;
}

/** Fetches a feed again and stores new or changed items. Never throws. */
export async function refreshFeed(feed: Feed): Promise<void> {
  try {
    const { body, url } = await safeFetch(feed.url);
    const parsed = await parseFeed(body, url);
    await saveItems(feed.id, parsed);
    await db
      .update(feeds)
      .set({
        title: parsed.title ?? feed.title,
        description: parsed.description ?? feed.description,
        siteUrl: parsed.siteUrl ?? feed.siteUrl,
        imageUrl: parsed.imageUrl ?? feed.imageUrl,
        lastFetchedAt: new Date(),
        lastError: null,
      })
      .where(eq(feeds.id, feed.id));
  } catch (error) {
    // One broken feed must not break the page: record why, so the UI can show it.
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Refreshing feed ${feed.url} failed:`, message);
    await db
      .update(feeds)
      // lastFetchedAt is set anyway, so a dead feed is retried later, not on every visit.
      .set({ lastFetchedAt: new Date(), lastError: message.slice(0, 500) })
      .where(eq(feeds.id, feed.id));
  }
}

const isStale = () => or(isNull(feeds.lastFetchedAt), lt(feeds.lastFetchedAt, new Date(Date.now() - STALE_AFTER_MS)));

/** Refreshes the given feeds that were not fetched recently. Returns how many new items arrived. */
export async function refreshStaleFeeds(feedIds: string[]): Promise<{ newItems: number }> {
  if (feedIds.length === 0) return { newItems: 0 };
  const stale = await db
    .select()
    .from(feeds)
    .where(and(inArray(feeds.id, feedIds), isStale()));
  if (stale.length === 0) return { newItems: 0 };

  const staleIds = stale.map((feed) => feed.id);
  const before = await countItems(staleIds);
  await refreshAll(stale);
  return { newItems: (await countItems(staleIds)) - before };
}

/**
 * For the scheduled task: refreshes every feed someone uses, those waiting the longest first.
 * Stops before `budgetMs`, as the host kills functions that run too long; what is left
 * will come first next time.
 */
export async function refreshFollowedFeeds({ budgetMs }: { budgetMs: number }): Promise<{ due: number; refreshed: number }> {
  const due = await db
    .select()
    .from(feeds)
    .where(and(isStale(), or(eq(feeds.isDemo, true), exists(db.select({ id: subscriptions.id }).from(subscriptions).where(eq(subscriptions.feedId, feeds.id))))))
    .orderBy(sql`${feeds.lastFetchedAt} asc nulls first`);
  return { due: due.length, refreshed: await refreshAll(due, Date.now() + budgetMs) };
}

/** Refreshes feeds a few at a time, until the deadline. Returns how many were tried. */
async function refreshAll(list: Feed[], deadline = Infinity): Promise<number> {
  let next = 0;
  const worker = async () => {
    while (next < list.length && Date.now() < deadline) await refreshFeed(list[next++]);
  };
  await Promise.all(Array.from({ length: PARALLEL_FETCHES }, worker));
  return next;
}

async function countItems(feedIds: string[]): Promise<number> {
  return db.$count(items, inArray(items.feedId, feedIds));
}

async function resolveFeed(input: string): Promise<{ feedUrl: URL; parsed: ParsedFeed }> {
  const first = await safeFetch(input);
  if (!looksLikeHtml(first.contentType, first.body)) {
    return { feedUrl: first.url, parsed: await parseFeed(first.body, first.url) };
  }

  const [candidate] = discoverFeedUrls(first.body, first.url);
  if (!candidate) throw new FeedNotFoundError("No RSS or Atom feed found at this address");

  const feedRes = await safeFetch(candidate);
  return { feedUrl: feedRes.url, parsed: await parseFeed(feedRes.body, feedRes.url) };
}

async function saveItems(feedId: string, parsed: ParsedFeed): Promise<void> {
  // A feed can list the same guid twice; Postgres refuses that in one upsert.
  const unique = new Map(parsed.items.map((item) => [item.guid, item]));
  const rows = [...unique.values()]
    .slice(0, MAX_ITEMS_PER_FETCH)
    .map((item) => ({ feedId, ...item }));
  if (rows.length === 0) return;

  await db
    .insert(items)
    .values(rows)
    // Upsert: new items are inserted, known ones get their edits (title, summary...).
    .onConflictDoUpdate({
      target: [items.feedId, items.guid],
      set: {
        title: sql`excluded.title`,
        link: sql`excluded.link`,
        author: sql`excluded.author`,
        publishedAt: sql`excluded.published_at`,
        summary: sql`excluded.summary`,
        imageUrl: sql`excluded.image_url`,
        audioUrl: sql`excluded.audio_url`,
        durationSeconds: sql`excluded.duration_seconds`,
        updatedAt: new Date(),
      },
    });
}
