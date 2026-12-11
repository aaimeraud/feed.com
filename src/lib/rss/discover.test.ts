import { describe, expect, it } from "vitest";
import { discoverFeedUrls, looksLikeHtml } from "./discover";

const base = new URL("https://blog.example.com/posts/");

describe("discoverFeedUrls", () => {
  it("finds RSS and Atom links and resolves relative URLs", () => {
    const html = `
      <head>
        <link rel="stylesheet" href="/style.css">
        <link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS">
        <link type='application/atom+xml' rel='alternate' href='https://cdn.example.com/atom?a=1&amp;b=2'>
      </head>`;
    expect(discoverFeedUrls(html, base).map((u) => u.href)).toEqual([
      "https://blog.example.com/feed.xml",
      "https://cdn.example.com/atom?a=1&b=2",
    ]);
  });

  it("ignores links that are not feeds or have no href", () => {
    const html = `
      <link rel="alternate" hreflang="fr" href="/fr/">
      <link rel="alternate" type="application/rss+xml">
      <link rel="icon" type="application/rss+xml" href="/not-a-feed">`;
    expect(discoverFeedUrls(html, base)).toEqual([]);
  });

  it("returns each feed once", () => {
    const link = `<link rel="alternate" type="application/rss+xml" href="/feed">`;
    expect(discoverFeedUrls(link + link, base)).toHaveLength(1);
  });
});

describe("looksLikeHtml", () => {
  it("trusts the content type", () => {
    expect(looksLikeHtml("text/html; charset=utf-8", "")).toBe(true);
  });

  it("sniffs the body when the content type is vague", () => {
    expect(looksLikeHtml("application/octet-stream", "  <!DOCTYPE html><html>")).toBe(true);
    expect(looksLikeHtml("application/octet-stream", '<?xml version="1.0"?><rss>')).toBe(false);
  });
});
