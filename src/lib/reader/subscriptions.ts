import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { folders, subscriptions } from "@/db/schema";
import { addFeedByUrl } from "@/lib/rss/ingest";
import { notFound, ReaderError } from "./errors";

/*
 * Every function takes the signed-in user's id as first argument and filters
 * on it: that filter is what stops a user from touching someone else's data.
 */

export async function assertFolderOwned(userId: string, folderId: string): Promise<void> {
  const folder = await db.query.folders.findFirst({
    columns: { id: true },
    where: and(eq(folders.id, folderId), eq(folders.userId, userId)),
  });
  if (!folder) throw notFound("Folder");
}

export async function subscribe(
  userId: string,
  input: { url: string; folderId?: string | null },
) {
  if (input.folderId) await assertFolderOwned(userId, input.folderId);
  const feed = await addFeedByUrl(input.url);

  const [subscription] = await db
    .insert(subscriptions)
    .values({ userId, feedId: feed.id, folderId: input.folderId ?? null })
    .onConflictDoNothing({ target: [subscriptions.userId, subscriptions.feedId] })
    .returning();
  if (!subscription) throw new ReaderError("conflict", "You already follow this feed");
  return subscription;
}

export async function unsubscribe(userId: string, subscriptionId: string): Promise<void> {
  const deleted = await db
    .delete(subscriptions)
    .where(and(eq(subscriptions.id, subscriptionId), eq(subscriptions.userId, userId)))
    .returning({ id: subscriptions.id });
  if (deleted.length === 0) throw notFound("Subscription");
}

export async function updateSubscription(
  userId: string,
  subscriptionId: string,
  changes: { folderId?: string | null; customTitle?: string | null; isPublic?: boolean },
) {
  if (changes.folderId) await assertFolderOwned(userId, changes.folderId);

  const [updated] = await db
    .update(subscriptions)
    .set(changes)
    .where(and(eq(subscriptions.id, subscriptionId), eq(subscriptions.userId, userId)))
    .returning();
  if (!updated) throw notFound("Subscription");
  return updated;
}
