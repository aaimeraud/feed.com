import { db } from "./index";
import { feeds } from "./schema";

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

async function main() {
  const inserted = await db
    .insert(feeds)
    .values(demoFeeds.map((f) => ({ ...f, isDemo: true })))
    // Safe to run twice: existing URLs are left as they are.
    .onConflictDoNothing({ target: feeds.url })
    .returning({ url: feeds.url });

  console.log(`Seeded ${inserted.length} demo feed(s).`);
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
