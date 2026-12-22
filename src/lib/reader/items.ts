import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { items, itemStates, subscriptions } from "@/db/schema";
import { notFound } from "./errors";

/** A user can only mark items of feeds they follow. */
async function assertItemVisible(userId: string, itemId: string): Promise<void> {
  const [row] = await db
    .select({ id: items.id })
    .from(items)
    .innerJoin(
      subscriptions,
      and(eq(subscriptions.feedId, items.feedId), eq(subscriptions.userId, userId)),
    )
    .where(eq(items.id, itemId))
    .limit(1);
  if (!row) throw notFound("Article");
}

export async function setRead(userId: string, itemId: string, read: boolean): Promise<void> {
  await assertItemVisible(userId, itemId);
  const readAt = read ? new Date() : null;
  await db
    .insert(itemStates)
    .values({ userId, itemId, readAt })
    .onConflictDoUpdate({ target: [itemStates.userId, itemStates.itemId], set: { readAt } });
}

export async function setStarred(userId: string, itemId: string, starred: boolean): Promise<void> {
  await assertItemVisible(userId, itemId);
  const starredAt = starred ? new Date() : null;
  await db
    .insert(itemStates)
    .values({ userId, itemId, starredAt })
    .onConflictDoUpdate({ target: [itemStates.userId, itemStates.itemId], set: { starredAt } });
}

/**
 * Marks every item of the user's feeds as read, optionally limited to one
 * feed or one folder. Done in a single SQL statement, whatever the item count.
 */
export async function markAllRead(
  userId: string,
  scope: { feedId?: string; folderId?: string } = {},
): Promise<void> {
  const byFeed = scope.feedId ? sql`and s.feed_id = ${scope.feedId}` : sql``;
  const byFolder = scope.folderId ? sql`and s.folder_id = ${scope.folderId}` : sql``;

  // The join on subscriptions (s.user_id) keeps this inside the user's own feeds.
  await db.execute(sql`
    insert into item_states (user_id, item_id, read_at)
    select ${userId}, i.id, now()
    from items i
    join subscriptions s on s.feed_id = i.feed_id and s.user_id = ${userId}
    where true ${byFeed} ${byFolder}
    on conflict (user_id, item_id)
      do update set read_at = coalesce(item_states.read_at, excluded.read_at)
  `);
}
