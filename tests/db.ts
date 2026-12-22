import { sql } from "drizzle-orm";
import { db } from "@/db";
import { feeds, items, user } from "@/db/schema";

/** Empties every table between tests (the guard in global-setup protects real data). */
export async function resetDatabase() {
  await db.execute(sql`
    truncate table item_states, items, subscriptions, folders, feeds,
      verification, account, session, "user"
    restart identity cascade
  `);
}

export async function createUser(handle: string) {
  const [row] = await db
    .insert(user)
    .values({ id: `user-${handle}`, name: handle, email: `${handle}@example.test`, username: handle })
    .returning();
  return row;
}

/**
 * A feed already stored with `count` items, so tests never hit the network:
 * addFeedByUrl() finds the existing row by URL and does not fetch it.
 */
export async function createFeed(slug: string, count = 3, { dated = true } = {}) {
  const [feed] = await db
    .insert(feeds)
    .values({ url: `https://example.test/${slug}.xml`, title: `Feed ${slug}`, lastFetchedAt: new Date() })
    .returning();
  const rows = await db
    .insert(items)
    .values(
      Array.from({ length: count }, (_, i) => ({
        feedId: feed.id,
        guid: `${slug}-${i}`,
        title: `${slug} item ${i}`,
        // Spread one minute apart so ordering is predictable.
        publishedAt: dated ? new Date(Date.UTC(2026, 0, 1, 12, i)) : null,
      })),
    )
    .returning();
  return { feed, items: rows };
}
