import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { feeds, items } from "@/db/schema";
import { createFeed, createUser, resetDatabase } from "../../../tests/db";
import { setRead, setStarred } from "./items";
import { getLandingFeeds } from "./landing";
import { subscribe } from "./subscriptions";
import { SUGGESTED_FEEDS } from "./suggestions";

beforeEach(resetDatabase);
// Leaves the test database empty, to check the landing page without any feed.
afterAll(resetDatabase);

const [journal, keith, colossal] = SUGGESTED_FEEDS.filter((f) => f.onLanding);

/** A stored feed with the address of a suggestion, so nothing is fetched. */
async function createSuggested(slug: string, url: string, count = 3) {
  const created = await createFeed(slug, count);
  await db.update(feeds).set({ url }).where(eq(feeds.id, created.feed.id));
  return { ...created, feed: { ...created.feed, url } };
}

describe("getLandingFeeds", () => {
  it("keeps the order of the list, with 4 articles each, newest first", async () => {
    await createSuggested("colossal", colossal.url);
    // 50 articles, all newer than those of the other feeds.
    await createSuggested("keith", keith.url, 53);
    await createSuggested("journal", journal.url);

    const landing = await getLandingFeeds();
    expect(landing.map((f) => f.feed.title)).toEqual([journal.title, keith.title, colossal.title]);
    expect(landing.map((f) => f.items.length)).toEqual([3, 4, 3]);
    expect(landing[1].items.map((i) => i.title)).toEqual(["keith item 52", "keith item 51", "keith item 50", "keith item 49"]);
    expect(landing[0]).toMatchObject({ about: journal.about, feed: { platform: { id: "letterboxd" }, imageUrl: null } });
  });

  it("leaves out a feed that is not stored or has no article", async () => {
    await createSuggested("journal", journal.url);
    const empty = await createSuggested("colossal", colossal.url);
    await db.delete(items).where(eq(items.feedId, empty.feed.id));

    expect((await getLandingFeeds()).map((f) => f.feed.title)).toEqual([journal.title]);
  });

  it("never shows another feed, even a demo feed or a followed one", async () => {
    const alice = await createUser("alice");
    const other = await createFeed("other");
    await db.update(feeds).set({ isDemo: true }).where(eq(feeds.id, other.feed.id));
    await subscribe(alice.id, { url: other.feed.url });

    expect(await getLandingFeeds()).toEqual([]);
  });

  it("carries nobody's read or starred state", async () => {
    const alice = await createUser("alice");
    const { feed, items: [article] } = await createSuggested("journal", journal.url, 1);
    await subscribe(alice.id, { url: feed.url });
    await setRead(alice.id, article.id, true);
    await setStarred(alice.id, article.id, true);

    const [landing] = await getLandingFeeds();
    expect(landing.items).toMatchObject([{ id: article.id, read: false, starred: false }]);
  });
});
