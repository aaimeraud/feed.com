import { describe, expect, it } from "vitest";
import { detectPlatform, displayFeedTitle } from "./platform";

describe("detectPlatform", () => {
  it.each([
    ["https://letterboxd.com/crew/rss/", "letterboxd", "film"],
    ["https://feeds.soundcloud.com/users/soundcloud:users:1/sounds.rss", "soundcloud", "music"],
    ["https://artist.bandcamp.com/feed", "bandcamp", "music"],
    ["https://www.youtube.com/feeds/videos.xml?channel_id=x", "youtube", "video"],
    ["https://github.blog/feed/", "web", "article"],
  ])("%s → %s", (url, id, kind) => {
    expect(detectPlatform(url)).toEqual(expect.objectContaining({ id, kind }));
  });

  it("does not match a lookalike domain", () => {
    expect(detectPlatform("https://notletterboxd.com/rss").id).toBe("web");
  });

  it("treats an invalid URL as a plain website", () => {
    expect(detectPlatform("not a url").id).toBe("web");
  });
});

describe("displayFeedTitle", () => {
  it("removes the platform prefix", () => {
    expect(displayFeedTitle("Letterboxd - sharkeyflor", "https://letterboxd.com/sharkeyflor/rss/")).toBe("sharkeyflor");
  });

  it("keeps the title when it is only the platform name", () => {
    expect(displayFeedTitle("Letterboxd - Letterboxd", "https://letterboxd.com/crew/rss/")).toBe("Letterboxd");
  });

  it("leaves other websites untouched", () => {
    expect(displayFeedTitle("Letterboxd - a blog about films", "https://blog.example.com/feed")).toBe(
      "Letterboxd - a blog about films",
    );
  });

  it("falls back to the domain when there is no title", () => {
    expect(displayFeedTitle(null, "https://www.example.com/feed.xml")).toBe("example.com");
  });
});
