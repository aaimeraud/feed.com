import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { feeds } from "@/db/schema";
import { detectPlatform } from "@/lib/rss/platform";
import { getLatestItems } from "./queries";
import { SUGGESTED_FEEDS } from "./suggestions";
import { toReaderItem, type FeedIdentity, type ReaderItem } from "./view";

const ITEMS_PER_FEED = 4;

export type LandingFeed = { feed: FeedIdentity; about: string; items: ReaderItem[] };

/** The example feeds of the landing page, with their latest articles. Feeds without any are left out. */
export async function getLandingFeeds(): Promise<LandingFeed[]> {
  const suggestions = SUGGESTED_FEEDS.filter((f) => f.onLanding);
  const stored = await db
    .select({ id: feeds.id, url: feeds.url, imageUrl: feeds.imageUrl })
    .from(feeds)
    .where(inArray(feeds.url, suggestions.map((f) => f.url)));

  // One query per feed: a single one would let the busiest feed take every place.
  const landing = await Promise.all(
    suggestions.map(async ({ url, title, about }) => {
      const feed = stored.find((f) => f.url === url);
      if (!feed) return null;
      const rows = await getLatestItems([feed.id], ITEMS_PER_FEED);
      if (rows.length === 0) return null;

      // Visitors have no account: nothing is read or starred.
      const items = rows.map((row) => toReaderItem({ ...row, readAt: null, starredAt: null }));
      // Letterboxd feeds have no picture: their latest poster stands in.
      const imageUrl = feed.imageUrl ?? items.find((i) => i.imageUrl)?.imageUrl ?? null;
      return { feed: { id: feed.id, title, imageUrl, platform: detectPlatform(url) }, about, items };
    }),
  );
  return landing.filter((f) => f !== null);
}
