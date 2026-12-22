import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/cron/refresh/route";
import { db } from "@/db";
import { feeds, items } from "@/db/schema";
import { subscribe } from "@/lib/reader/subscriptions";
import { createFeed, createUser, resetDatabase } from "../../../tests/db";
import { refreshFollowedFeeds, refreshStaleFeeds } from "./ingest";
import { safeFetch } from "./safe-fetch";

// The network is replaced: each test decides what the feeds answer.
vi.mock("./safe-fetch", async (original) => ({ ...(await original<typeof import("./safe-fetch")>()), safeFetch: vi.fn() }));

const rss = (...guids: string[]) =>
  `<rss version="2.0"><channel><title>T</title>${guids.map((g) => `<item><guid isPermaLink="false">${g}</guid><title>${g}</title></item>`).join("")}</channel></rss>`;

const answer = (body: string) =>
  vi.mocked(safeFetch).mockImplementation(async (url) => ({ url: new URL(url), body, contentType: "application/rss+xml" }));
const fetched = () => vi.mocked(safeFetch).mock.calls.map(([url]) => String(url));

const longAgo = new Date("2026-01-01T00:00:00Z");
const setFetchedAt = (id: string, lastFetchedAt: Date | null) => db.update(feeds).set({ lastFetchedAt }).where(eq(feeds.id, id));
const reload = (id: string) => db.query.feeds.findFirst({ where: eq(feeds.id, id) });

beforeEach(async () => {
  await resetDatabase();
  vi.mocked(safeFetch).mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  return () => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  };
});

describe("refreshStaleFeeds", () => {
  it("counts only the articles that are new", async () => {
    const { feed } = await createFeed("blog", 2);
    await setFetchedAt(feed.id, longAgo);
    answer(rss("blog-0", "blog-1", "fresh"));

    expect(await refreshStaleFeeds([feed.id])).toEqual({ newItems: 1 });
    // Just fetched: a second call must not reach the network.
    expect(await refreshStaleFeeds([feed.id])).toEqual({ newItems: 0 });
    expect(fetched()).toHaveLength(1);
  });

  it("marks a feed as broken, then as working again", async () => {
    const { feed } = await createFeed("blog", 1);
    await setFetchedAt(feed.id, longAgo);
    vi.mocked(safeFetch).mockRejectedValue(new Error("HTTP 500"));
    await refreshStaleFeeds([feed.id]);
    expect((await reload(feed.id))?.lastError).toBe("HTTP 500");

    await setFetchedAt(feed.id, longAgo);
    answer(rss("blog-0"));
    await refreshStaleFeeds([feed.id]);
    expect((await reload(feed.id))?.lastError).toBeNull();
  });
});

describe("following a feed already stored", () => {
  it("fetches it first when it is stale", async () => {
    const alice = await createUser("alice");
    const { feed } = await createFeed("demo", 1);
    await setFetchedAt(feed.id, null);
    answer(rss("a", "b"));
    await subscribe(alice.id, { url: feed.url });
    expect(await db.$count(items, eq(items.feedId, feed.id))).toBe(3);
  });
});

describe("refreshFollowedFeeds", () => {
  it("takes the feeds waiting the longest first and skips those nobody follows", async () => {
    const alice = await createUser("alice");
    const [old, never, fresh, unused] = await Promise.all(["old", "never", "fresh", "unused"].map((slug) => createFeed(slug, 1)));
    for (const { feed } of [old, never, fresh]) await subscribe(alice.id, { url: feed.url });
    await setFetchedAt(old.feed.id, longAgo);
    await setFetchedAt(never.feed.id, null);
    await setFetchedAt(unused.feed.id, longAgo);
    answer(rss("x"));

    expect(await refreshFollowedFeeds({ budgetMs: 10_000 })).toEqual({ due: 2, refreshed: 2 });
    expect(fetched()).toEqual([never.feed.url, old.feed.url]);
  });

  it("starts nothing once the time is spent", async () => {
    const alice = await createUser("alice");
    const { feed } = await createFeed("old", 1);
    await subscribe(alice.id, { url: feed.url });
    await setFetchedAt(feed.id, longAgo);
    expect(await refreshFollowedFeeds({ budgetMs: 0 })).toEqual({ due: 1, refreshed: 0 });
    expect(fetched()).toEqual([]);
  });
});

describe("GET /api/cron/refresh", () => {
  const call = (authorization?: string) => GET(new Request("http://localhost/api/cron/refresh", { headers: authorization ? { authorization } : {} }));

  it("refuses calls without the right secret", async () => {
    vi.stubEnv("CRON_SECRET", "right");
    expect((await call()).status).toBe(401);
    expect((await call("Bearer wrong")).status).toBe(401);
    expect((await call("Bearer right")).status).toBe(200);
  });

  it("stays closed when no secret is configured", async () => {
    vi.stubEnv("CRON_SECRET", undefined);
    expect((await call("Bearer undefined")).status).toBe(401);
    expect((await call("Bearer ")).status).toBe(401);
  });
});
