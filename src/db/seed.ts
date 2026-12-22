import { inArray } from "drizzle-orm";
import { SUGGESTED_FEEDS } from "@/lib/reader/suggestions";
import { refreshStaleFeeds, STALE_AFTER_MS } from "@/lib/rss/ingest";
import { db } from "./index";
import { feeds, items } from "./schema";

// The feeds the site used to hardcode, now shown as demo feeds on the landing page.
const demoFeeds = [
  { url: "https://letterboxd.com/sharkeyflor/rss/", title: "Sharkeyflor" },
  { url: "https://letterboxd.com/robaaase/rss/", title: "Robaaase" },
  { url: "https://letterboxd.com/crew/rss/", title: "Boxd's Crew" },
  {
    url: "https://feeds.soundcloud.com/users/soundcloud:users:339924587/sounds.rss",
    title: "keith",
  },
];

// The feeds whose articles visitors can read on the landing page.
const landingFeeds = SUGGESTED_FEEDS.filter((f) => f.onLanding);

async function main() {
  const before = await db.$count(feeds);
  await db
    .insert(feeds)
    .values(demoFeeds.map((f) => ({ ...f, isDemo: true })))
    // Safe to run twice: existing URLs are left as they are.
    .onConflictDoNothing({ target: feeds.url });

  const landing = await db
    .insert(feeds)
    .values(landingFeeds.map(({ url, title }) => ({ url, title, isDemo: true })))
    // A feed that someone already follows must become a demo feed too,
    // or the daily refresh would drop it once they unfollow it.
    .onConflictDoUpdate({ target: feeds.url, set: { isDemo: true } })
    .returning({ id: feeds.id });
  console.log(`Added ${(await db.$count(feeds)) - before} feed(s).`);

  const ids = landing.map((f) => f.id);
  await refreshStaleFeeds(ids);
  const filled = await db.selectDistinct({ feedId: items.feedId }).from(items).where(inArray(items.feedId, ids));
  const stored = await db.select().from(feeds).where(inArray(feeds.id, ids));
  const empty = stored.filter((f) => !filled.some((row) => row.feedId === f.id));
  if (empty.length > 0) {
    const reasons = empty.map((f) => `${f.url}: ${f.lastError ?? "no article in the feed"}`).join("\n");
    // A feed just tried, even in vain, is not downloaded again before then.
    throw new Error(`No article for:\n${reasons}\nWait ${STALE_AFTER_MS / 60_000} minutes before running the seed again.`);
  }

  process.exit(0);
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
