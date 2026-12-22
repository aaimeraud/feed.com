import { and, asc, desc, eq, inArray, isNotNull, isNull, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { feeds, folders, items, itemStates, subscriptions, user } from "@/db/schema";
import { refreshStaleFeeds } from "@/lib/rss/ingest";

const PAGE_SIZE = 50;

/*
 * Some feeds have no dates: fall back to when we first saw the item.
 * Cut to the millisecond because the cursor goes through a JavaScript Date, which has no
 * microseconds: without this, items saved at the same instant were skipped between two pages.
 */
const sortDate = sql`date_trunc('milliseconds', coalesce(${items.publishedAt}, ${items.createdAt}))`;
const displayTitle = sql<string>`coalesce(${subscriptions.customTitle}, ${feeds.title}, ${feeds.url})`;

/** Re-fetches the user's feeds that are older than 15 minutes. Returns how many new articles arrived. */
export async function refreshUserFeeds(userId: string): Promise<{ newItems: number }> {
  const rows = await db
    .select({ feedId: subscriptions.feedId })
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));
  return refreshStaleFeeds(rows.map((r) => r.feedId));
}

/** Folders and subscriptions with their unread counts, for the sidebar. */
export async function getSidebar(userId: string) {
  const [folderRows, subscriptionRows] = await Promise.all([
    db
      .select({ id: folders.id, name: folders.name })
      .from(folders)
      .where(eq(folders.userId, userId))
      .orderBy(asc(folders.position), asc(folders.name)),
    db
      .select({
        subscriptionId: subscriptions.id,
        feedId: feeds.id,
        folderId: subscriptions.folderId,
        title: displayTitle,
        customTitle: subscriptions.customTitle,
        feedTitle: feeds.title,
        url: feeds.url,
        description: feeds.description,
        siteUrl: feeds.siteUrl,
        imageUrl: feeds.imageUrl,
        latestItemImage: sql<string | null>`(
          select latest.image_url from items latest
          where latest.feed_id = ${feeds.id} and latest.image_url is not null
          order by latest.published_at desc nulls last limit 1
        )`,
        isPublic: subscriptions.isPublic,
        lastError: feeds.lastError,
        unread: sql<number>`count(${items.id}) filter (where ${itemStates.readAt} is null)`.mapWith(
          Number,
        ),
      })
      .from(subscriptions)
      .innerJoin(feeds, eq(feeds.id, subscriptions.feedId))
      .leftJoin(items, eq(items.feedId, feeds.id))
      .leftJoin(itemStates, and(eq(itemStates.itemId, items.id), eq(itemStates.userId, userId)))
      .where(eq(subscriptions.userId, userId))
      .groupBy(subscriptions.id, feeds.id)
      .orderBy(asc(displayTitle)),
  ]);
  return { folders: folderRows, subscriptions: subscriptionRows };
}

export type ItemFilter = {
  feedId?: string;
  folderId?: string;
  starred?: boolean;
  unreadOnly?: boolean;
  /** Opaque value returned as nextCursor by the previous page. */
  cursor?: string | null;
};

/*
 * Pagination by cursor ("keyset") rather than by offset: the next page starts
 * after the last item seen, so new items arriving at the top do not shift
 * pages or show the same item twice.
 */
export function encodeCursor(date: Date, id: string): string {
  return `${date.toISOString()}_${id}`;
}

function decodeCursor(cursor: string): { date: Date; id: string } | null {
  const [iso, id] = cursor.split("_");
  const date = new Date(iso ?? "");
  if (!id || Number.isNaN(date.getTime())) return null;
  return { date, id };
}

/** The user's articles, newest first, with their read/starred state. */
export async function getItems(userId: string, filter: ItemFilter = {}) {
  const conditions: (SQL | undefined)[] = [
    filter.feedId ? eq(items.feedId, filter.feedId) : undefined,
    filter.folderId ? eq(subscriptions.folderId, filter.folderId) : undefined,
    filter.starred ? isNotNull(itemStates.starredAt) : undefined,
    filter.unreadOnly ? isNull(itemStates.readAt) : undefined,
  ];
  const cursor = filter.cursor ? decodeCursor(filter.cursor) : null;
  if (cursor) {
    conditions.push(sql`(${sortDate}, ${items.id}) < (${cursor.date.toISOString()}::timestamptz, ${cursor.id}::uuid)`);
  }

  const rows = await selectItems(userId, and(...conditions))
    .orderBy(desc(sortDate), desc(items.id))
    // One extra row tells us whether a next page exists.
    .limit(PAGE_SIZE + 1);

  const page = rows.slice(0, PAGE_SIZE);
  const last = page.at(-1);
  return {
    items: page,
    nextCursor: rows.length > PAGE_SIZE && last ? encodeCursor(last.sortDate, last.id) : null,
  };
}

/** One article, for a direct link to it. Null when the user does not follow its feed. */
export async function getItem(userId: string, itemId: string) {
  const [row] = await selectItems(userId, eq(items.id, itemId)).limit(1);
  return row ?? null;
}

function selectItems(userId: string, where: SQL | undefined) {
  return db
    .select({
      id: items.id,
      feedId: items.feedId,
      feedTitle: displayTitle,
      title: items.title,
      link: items.link,
      author: items.author,
      summary: items.summary,
      imageUrl: items.imageUrl,
      audioUrl: items.audioUrl,
      durationSeconds: items.durationSeconds,
      publishedAt: items.publishedAt,
      sortDate: sql<Date>`${sortDate}`.mapWith(items.createdAt),
      readAt: itemStates.readAt,
      starredAt: itemStates.starredAt,
    })
    .from(items)
    // Inner join on the user's subscriptions: only items of feeds they follow.
    .innerJoin(
      subscriptions,
      and(eq(subscriptions.feedId, items.feedId), eq(subscriptions.userId, userId)),
    )
    .innerJoin(feeds, eq(feeds.id, items.feedId))
    .leftJoin(itemStates, and(eq(itemStates.itemId, items.id), eq(itemStates.userId, userId)))
    .where(where);
}

/** Public profile: only what the user chose to share (is_public subscriptions). */
export async function getPublicProfile(username: string) {
  const owner = await db.query.user.findFirst({
    columns: { id: true, username: true, displayUsername: true, name: true, image: true },
    where: eq(user.username, username.toLowerCase()),
  });
  if (!owner) return null;

  const publicFeeds = await db
    .select({ feedId: feeds.id, title: displayTitle, siteUrl: feeds.siteUrl, imageUrl: feeds.imageUrl })
    .from(subscriptions)
    .innerJoin(feeds, eq(feeds.id, subscriptions.feedId))
    .where(and(eq(subscriptions.userId, owner.id), eq(subscriptions.isPublic, true)))
    .orderBy(asc(displayTitle));

  const { id, ...profile } = owner;
  return { profile, userId: id, feeds: publicFeeds };
}

/** Latest items of the given feeds, for public pages (no per-user state). */
export async function getLatestItems(feedIds: string[], limit = 30) {
  if (feedIds.length === 0) return [];
  return db
    .select({
      id: items.id,
      feedId: items.feedId,
      feedTitle: sql<string>`coalesce(${feeds.title}, ${feeds.url})`,
      title: items.title,
      link: items.link,
      author: items.author,
      summary: items.summary,
      imageUrl: items.imageUrl,
      audioUrl: items.audioUrl,
      durationSeconds: items.durationSeconds,
      publishedAt: items.publishedAt,
      sortDate: sql<Date>`${sortDate}`.mapWith(items.createdAt),
    })
    .from(items)
    .innerJoin(feeds, eq(feeds.id, items.feedId))
    .where(inArray(items.feedId, feedIds))
    .orderBy(desc(sortDate), desc(items.id))
    .limit(limit);
}

/** Demo feeds shown on the landing page. */
export async function getDemoFeeds() {
  return db
    .select({ id: feeds.id, url: feeds.url, title: feeds.title, siteUrl: feeds.siteUrl, imageUrl: feeds.imageUrl })
    .from(feeds)
    .where(eq(feeds.isDemo, true))
    .orderBy(asc(feeds.title));
}
