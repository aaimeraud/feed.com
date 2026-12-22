import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFeed, createUser, resetDatabase } from "../../../tests/db";
import { createFolder, deleteFolder, renameFolder } from "./folders";
import { markAllRead, setRead, setStarred } from "./items";
import { getItem, getItems, getPublicProfile, getSidebar } from "./queries";
import { subscribe, subscribeToAll, unsubscribe, updateSubscription } from "./subscriptions";

/*
 * Integration tests: real SQL against the test database. They check the most
 * important rule of the app: a user never sees or changes another user's data.
 */

beforeEach(resetDatabase);

async function setup() {
  const alice = await createUser("alice");
  const bob = await createUser("bob");
  const movies = await createFeed("movies", 3);
  const music = await createFeed("music", 2);
  return { alice, bob, movies, music };
}

describe("isolation between users", () => {
  it("refuses every change to someone else's folders and subscriptions", async () => {
    const { alice, bob, movies } = await setup();
    const folder = await createFolder(alice.id, "Films");
    const sub = await subscribe(alice.id, { url: movies.feed.url, folderId: folder.id });

    await expect(renameFolder(bob.id, folder.id, "hacked")).rejects.toThrow("Folder not found");
    await expect(deleteFolder(bob.id, folder.id)).rejects.toThrow("Folder not found");
    await expect(unsubscribe(bob.id, sub.id)).rejects.toThrow("Subscription not found");
    await expect(updateSubscription(bob.id, sub.id, { isPublic: true })).rejects.toThrow(
      "Subscription not found",
    );
    await expect(subscribe(bob.id, { url: movies.feed.url, folderId: folder.id })).rejects.toThrow(
      "Folder not found",
    );
  });

  it("does not let a user move their feed into someone else's folder", async () => {
    const { alice, bob, movies } = await setup();
    const aliceFolder = await createFolder(alice.id, "Films");
    const bobSub = await subscribe(bob.id, { url: movies.feed.url });
    await expect(updateSubscription(bob.id, bobSub.id, { folderId: aliceFolder.id })).rejects.toThrow(
      "Folder not found",
    );
  });

  it("only shows items of feeds the user follows", async () => {
    const { alice, bob, movies } = await setup();
    await subscribe(alice.id, { url: movies.feed.url });

    expect((await getItems(alice.id)).items).toHaveLength(3);
    expect((await getItems(bob.id)).items).toHaveLength(0);
    await expect(setRead(bob.id, movies.items[0].id, true)).rejects.toThrow("Article not found");
    await expect(setStarred(bob.id, movies.items[0].id, true)).rejects.toThrow("Article not found");
  });

  it("keeps read states per user on a shared feed", async () => {
    const { alice, bob, movies } = await setup();
    await subscribe(alice.id, { url: movies.feed.url });
    await subscribe(bob.id, { url: movies.feed.url });

    await markAllRead(alice.id);
    expect((await getSidebar(alice.id)).subscriptions[0].unread).toBe(0);
    expect((await getSidebar(bob.id)).subscriptions[0].unread).toBe(3);
  });
});

describe("subscriptions and folders", () => {
  it("refuses duplicates", async () => {
    const { alice, movies } = await setup();
    await createFolder(alice.id, "Films");
    await expect(createFolder(alice.id, "Films")).rejects.toThrow("already have a folder");
    await subscribe(alice.id, { url: movies.feed.url });
    await expect(subscribe(alice.id, { url: movies.feed.url })).rejects.toThrow("already follow");
  });

  it("lets two users use the same folder name", async () => {
    const { alice, bob } = await setup();
    await createFolder(alice.id, "Films");
    await expect(createFolder(bob.id, "Films")).resolves.toBeDefined();
  });

  it("appends new folders at the end", async () => {
    const { alice } = await setup();
    const first = await createFolder(alice.id, "B");
    const second = await createFolder(alice.id, "A");
    expect([first.position, second.position]).toEqual([0, 1]);
    expect((await getSidebar(alice.id)).folders.map((f) => f.name)).toEqual(["B", "A"]);
  });

  it("keeps feeds when their folder is deleted", async () => {
    const { alice, movies } = await setup();
    const folder = await createFolder(alice.id, "Films");
    await subscribe(alice.id, { url: movies.feed.url, folderId: folder.id });
    await deleteFolder(alice.id, folder.id);

    const sidebar = await getSidebar(alice.id);
    expect(sidebar.folders).toHaveLength(0);
    expect(sidebar.subscriptions).toMatchObject([{ folderId: null }]);
  });

  it("uses the custom title when there is one", async () => {
    const { alice, movies } = await setup();
    const sub = await subscribe(alice.id, { url: movies.feed.url });
    await updateSubscription(alice.id, sub.id, { customTitle: "My films" });
    expect((await getSidebar(alice.id)).subscriptions[0].title).toBe("My films");
  });
});

describe("read and starred states", () => {
  it("marks, unmarks and filters", async () => {
    const { alice, movies } = await setup();
    await subscribe(alice.id, { url: movies.feed.url });
    const [first, second] = movies.items;

    await setRead(alice.id, first.id, true);
    await setStarred(alice.id, second.id, true);
    expect((await getItems(alice.id, { unreadOnly: true })).items).toHaveLength(2);
    expect((await getItems(alice.id, { starred: true })).items.map((i) => i.id)).toEqual([second.id]);

    await setRead(alice.id, first.id, false);
    expect((await getItems(alice.id, { unreadOnly: true })).items).toHaveLength(3);
  });

  it("limits mark-all-read to a folder", async () => {
    const { alice, movies, music } = await setup();
    const folder = await createFolder(alice.id, "Films");
    await subscribe(alice.id, { url: movies.feed.url, folderId: folder.id });
    await subscribe(alice.id, { url: music.feed.url });

    await markAllRead(alice.id, { folderId: folder.id });
    const unread = Object.fromEntries(
      (await getSidebar(alice.id)).subscriptions.map((s) => [s.title, s.unread]),
    );
    expect(unread).toEqual({ "Feed movies": 0, "Feed music": 2 });
  });

  it("keeps the original read date when marking all read again", async () => {
    const { alice, movies } = await setup();
    await subscribe(alice.id, { url: movies.feed.url });
    await setRead(alice.id, movies.items[0].id, true);
    const before = (await getItems(alice.id)).items.find((i) => i.id === movies.items[0].id)?.readAt;

    await markAllRead(alice.id);
    const after = (await getItems(alice.id)).items.find((i) => i.id === movies.items[0].id)?.readAt;
    expect(after?.getTime()).toBe(before?.getTime());
  });
});

describe("pagination", () => {
  it("returns every item exactly once, newest first", async () => {
    const { alice } = await setup();
    const big = await createFeed("big", 120);
    await subscribe(alice.id, { url: big.feed.url });

    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const page = await getItems(alice.id, { feedId: big.feed.id, cursor });
      seen.push(...page.items.map((i) => i.title ?? ""));
      cursor = page.nextCursor;
    } while (cursor);

    expect(seen).toHaveLength(120);
    expect(new Set(seen).size).toBe(120);
    expect(seen[0]).toBe("big item 119");
  });

  // Regression: items saved at the same instant were skipped between two pages.
  it("returns every undated item exactly once", async () => {
    const { alice } = await setup();
    // One insert statement: every item gets the same created_at, microseconds included.
    const undated = await createFeed("undated", 120, { dated: false });
    await subscribe(alice.id, { url: undated.feed.url });

    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const page = await getItems(alice.id, { feedId: undated.feed.id, cursor });
      seen.push(...page.items.map((i) => i.id));
      cursor = page.nextCursor;
    } while (cursor);

    expect(seen).toHaveLength(120);
    expect(new Set(seen).size).toBe(120);
  });

  it("ignores a malformed cursor", async () => {
    const { alice, movies } = await setup();
    await subscribe(alice.id, { url: movies.feed.url });
    expect((await getItems(alice.id, { cursor: "garbage" })).items).toHaveLength(3);
  });
});

describe("getItem", () => {
  it("returns the item for a subscriber", async () => {
    const { alice, movies } = await setup();
    await subscribe(alice.id, { url: movies.feed.url });
    const [first] = movies.items;
    expect(await getItem(alice.id, first.id)).toMatchObject({ id: first.id, title: first.title });
  });

  it("returns null for someone who does not follow the feed", async () => {
    const { alice, bob, movies } = await setup();
    await subscribe(alice.id, { url: movies.feed.url });
    expect(await getItem(bob.id, movies.items[0].id)).toBeNull();
  });
});

describe("public profile", () => {
  it("only shows shared feeds, and finds the user whatever the case", async () => {
    const { alice, movies, music } = await setup();
    const shared = await subscribe(alice.id, { url: movies.feed.url });
    await subscribe(alice.id, { url: music.feed.url });
    await updateSubscription(alice.id, shared.id, { isPublic: true });

    const profile = await getPublicProfile("ALICE");
    expect(profile?.feeds.map((f) => f.title)).toEqual(["Feed movies"]);
    expect(profile?.profile).not.toHaveProperty("email");
  });

  it("returns null for an unknown user", async () => {
    expect(await getPublicProfile("nobody")).toBeNull();
  });
});

describe("subscribeToAll", () => {
  // .test domains never exist (RFC 6761): this feed can't be reached, with or without a network.
  const unreachable = "https://unreachable.test/feed.xml";

  beforeEach(() => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    return () => log.mockRestore();
  });

  it("follows the others when one feed can't be reached or is already followed", async () => {
    const { alice, movies, music } = await setup();
    await subscribe(alice.id, { url: movies.feed.url });

    expect(await subscribeToAll(alice.id, [movies.feed.url, music.feed.url, unreachable])).toEqual({ failed: 1 });
    expect((await getSidebar(alice.id)).subscriptions.map((s) => s.feedId).sort()).toEqual([movies.feed.id, music.feed.id].sort());
  });

  it("fails when no feed could be followed", async () => {
    const { alice } = await setup();
    await expect(subscribeToAll(alice.id, [unreachable])).rejects.toThrow("We couldn't reach these feeds");
  });
});
