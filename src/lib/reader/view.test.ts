import { describe, expect, it } from "vitest";
import { toReaderFeed, toReaderItem } from "./view";

const itemRow: Parameters<typeof toReaderItem>[0] = {
  id: "item-1",
  feedId: "feed-1",
  feedTitle: "Some feed",
  title: "An article",
  link: "https://example.test/article",
  author: null,
  summary: null,
  imageUrl: null,
  audioUrl: null,
  durationSeconds: null,
  publishedAt: null,
  sortDate: new Date("2026-12-22T12:00:00Z"),
  readAt: null,
  starredAt: null,
};

const feedRow: Parameters<typeof toReaderFeed>[0] = {
  subscriptionId: "subscription-1",
  feedId: "feed-1",
  folderId: null,
  title: "Some feed",
  customTitle: null,
  feedTitle: "Some feed",
  url: "https://example.test/feed.xml",
  description: null,
  siteUrl: null,
  imageUrl: null,
  latestItemImage: null,
  isPublic: false,
  lastError: null,
  unread: 0,
};

const letterboxd = { url: "https://letterboxd.com/crew/rss/", feedTitle: "Letterboxd - crew" };

describe("toReaderItem", () => {
  it("names an item without a title", () => {
    expect(toReaderItem({ ...itemRow, title: null }).title).toBe("Untitled");
  });

  it("turns read and starred dates into booleans", () => {
    expect(toReaderItem(itemRow)).toMatchObject({ read: false, starred: false });
    const date = new Date();
    expect(toReaderItem({ ...itemRow, readAt: date, starredAt: date })).toMatchObject({ read: true, starred: true });
  });

  it("sends the sort date as an ISO string", () => {
    expect(toReaderItem(itemRow).publishedAt).toBe("2026-12-22T12:00:00.000Z");
  });
});

describe("toReaderFeed", () => {
  it("keeps a custom title as is, even with a platform prefix", () => {
    const feed = toReaderFeed({ ...feedRow, ...letterboxd, customTitle: "Letterboxd - my friends" });
    expect(feed.title).toBe("Letterboxd - my friends");
  });

  it("removes the platform prefix from the feed's own title", () => {
    expect(toReaderFeed({ ...feedRow, ...letterboxd }).title).toBe("crew");
  });

  it("falls back to the latest item image", () => {
    const latestItemImage = "https://example.test/poster.jpg";
    expect(toReaderFeed({ ...feedRow, latestItemImage }).imageUrl).toBe(latestItemImage);
    const imageUrl = "https://example.test/logo.png";
    expect(toReaderFeed({ ...feedRow, latestItemImage, imageUrl }).imageUrl).toBe(imageUrl);
  });

  it("is broken when the last refresh failed", () => {
    expect(toReaderFeed(feedRow).broken).toBe(false);
    expect(toReaderFeed({ ...feedRow, lastError: "HTTP 500" }).broken).toBe(true);
  });
});
