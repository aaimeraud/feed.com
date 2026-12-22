import { describe, expect, it } from "vitest";
import { parseFeed } from "./parse";

const feedUrl = new URL("https://example.com/feed.xml");

const rss = (items: string) => `<?xml version="1.0"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>  Example   Feed </title>
    <link>/</link>
    <image><url>/logo.png</url></image>
    ${items}
  </channel>
</rss>`;

describe("parseFeed", () => {
  it("reads feed metadata and resolves relative URLs", async () => {
    const feed = await parseFeed(rss(""), feedUrl);
    expect(feed).toMatchObject({
      title: "Example Feed",
      siteUrl: "https://example.com/",
      imageUrl: "https://example.com/logo.png",
      items: [],
    });
  });

  it("turns items into plain text with a stable guid", async () => {
    const feed = await parseFeed(
      rss(`<item>
        <title>Hello</title>
        <link>https://example.com/hello</link>
        <guid>abc-123</guid>
        <pubDate>Thu, 01 Jan 2026 10:00:00 GMT</pubDate>
        <description><![CDATA[<p>Some <b>bold</b> text</p><script>alert(1)</script>]]></description>
      </item>`),
      feedUrl,
    );
    const [item] = feed.items;
    expect(item.guid).toBe("abc-123");
    expect(item.publishedAt?.toISOString()).toBe("2026-01-01T10:00:00.000Z");
    expect(item.summary).not.toMatch(/<|>/);
    expect(item.summary).toContain("Some bold text");
  });

  it("falls back to the link, then to a hash, when there is no guid", async () => {
    const feed = await parseFeed(
      rss(`<item><title>A</title><link>https://example.com/a</link></item>
           <item><title>No link</title></item>`),
      feedUrl,
    );
    expect(feed.items[0].guid).toBe("https://example.com/a");
    expect(feed.items[1].guid).toMatch(/^[0-9a-f]{64}$/);
  });

  it("drops javascript: links", async () => {
    const feed = await parseFeed(rss(`<item><title>X</title><link>javascript:alert(1)</link></item>`), feedUrl);
    expect(feed.items[0].link).toBeNull();
  });

  it("finds images from itunes, media and content", async () => {
    const feed = await parseFeed(
      rss(`<item><guid>1</guid><itunes:image href="https://img.test/cover.jpg"/></item>
           <item><guid>2</guid><media:thumbnail url="https://img.test/thumb.jpg"/></item>
           <item><guid>3</guid><description><![CDATA[<img src="/poster.jpg">]]></description></item>`),
      feedUrl,
    );
    expect(feed.items.map((i) => i.imageUrl)).toEqual([
      "https://img.test/cover.jpg",
      "https://img.test/thumb.jpg",
      "https://example.com/poster.jpg",
    ]);
  });

  it("reads the feed description, audio files and durations", async () => {
    const track = (guid: number, duration: string, type = "audio/mpeg") =>
      `<item><guid>${guid}</guid><enclosure type="${type}" url="/t${guid}.mp3" length="1"/><itunes:duration>${duration}</itunes:duration></item>`;
    const feed = await parseFeed(
      rss(`<description>Paris\nBeats</description>${track(1, "00:01:42")}${track(2, "1:42")}${track(3, "102")}${track(4, "soon")}${track(5, "0", "image/png")}`),
      feedUrl,
    );
    expect(feed.description).toBe("Paris\nBeats");
    expect(feed.items.map((i) => i.durationSeconds)).toEqual([102, 102, 102, null, null]);
    expect(feed.items[0].audioUrl).toBe("https://example.com/t1.mp3");
    expect(feed.items[4].audioUrl).toBeNull();
  });

  it("keeps line breaks in summaries", async () => {
    const feed = await parseFeed(
      rss(`<item><guid>1</guid><description>First   line
Second line



After a gap</description></item>`),
      feedUrl,
    );
    expect(feed.items[0].summary).toBe("First line\nSecond line\n\nAfter a gap");
  });

  it("truncates long summaries", async () => {
    const feed = await parseFeed(rss(`<item><guid>1</guid><description>${"word ".repeat(600)}</description></item>`), feedUrl);
    expect(feed.items[0].summary?.length).toBeLessThanOrEqual(2001);
    expect(feed.items[0].summary?.endsWith("…")).toBe(true);
  });

  it("parses Atom feeds", async () => {
    const atom = `<?xml version="1.0"?>
      <feed xmlns="http://www.w3.org/2005/Atom">
        <title>Atom</title>
        <entry><id>urn:1</id><title>Entry</title><link href="https://example.com/e"/><updated>2026-02-01T00:00:00Z</updated></entry>
      </feed>`;
    const feed = await parseFeed(atom, feedUrl);
    expect(feed.title).toBe("Atom");
    expect(feed.items[0]).toMatchObject({ guid: "urn:1", link: "https://example.com/e" });
  });

  it("turns the HTML summary of an Atom entry into plain text", async () => {
    const entry = (id: number, summary: string) => `<entry><id>urn:${id}</id><title>E</title>${summary}</entry>`;
    const feed = await parseFeed(
      `<feed xmlns="http://www.w3.org/2005/Atom"><title>Atom</title>
        ${entry(1, `<summary type="html">\n  &lt;p&gt;Tom &amp;amp; &lt;a href="https://x.test"&gt;Jerry&lt;/a&gt;&lt;/p&gt;\n&lt;p&gt;&lt;img src="/cat.jpg"&gt;The end&lt;/p&gt;</summary>`)}
        ${entry(2, `<summary type="xhtml"><div xmlns="http://www.w3.org/1999/xhtml"><p>Some <b>bold</b></p></div></summary>`)}
        ${entry(3, `<summary>Plain text</summary>`)}
      </feed>`,
      feedUrl,
    );
    expect(feed.items[0].summary).toBe("Tom & Jerry\nThe end");
    expect(feed.items[0].imageUrl).toBe("https://example.com/cat.jpg");
    expect(feed.items[1].summary).not.toMatch(/<|>/);
    expect(feed.items[1].summary).toContain("bold");
    expect(feed.items[2].summary).toBe("Plain text");
  });
});
