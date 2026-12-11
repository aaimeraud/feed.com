import { afterEach, describe, expect, it, vi } from "vitest";
import { assertPublicUrl, isBlockedAddress, safeFetch, UnsafeUrlError } from "./safe-fetch";

// A public IP literal: no DNS lookup needed, so these tests stay offline.
const PUBLIC = "http://93.184.215.14";

describe("isBlockedAddress", () => {
  it.each([
    "127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "192.168.1.1",
    "169.254.169.254", // cloud metadata
    "100.64.0.1",
    "0.0.0.0",
    "::1",
    "fd00::1",
    "fe80::1",
    "::ffff:127.0.0.1", // IPv4-mapped loopback
  ])("blocks %s", (address) => {
    expect(isBlockedAddress(address)).toBe(true);
  });

  it.each(["8.8.8.8", "93.184.215.14", "2606:4700::1111"])("allows %s", (address) => {
    expect(isBlockedAddress(address)).toBe(false);
  });

  it("blocks anything that is not an IP", () => {
    expect(isBlockedAddress("not-an-ip")).toBe(true);
  });
});

describe("assertPublicUrl", () => {
  it.each([
    ["file:///etc/passwd", "Only http and https"],
    ["javascript:alert(1)", "Only http and https"],
    ["http://user:pass@93.184.215.14", "credentials"],
    ["http://127.0.0.1:3000", "not reachable"],
    ["http://[::1]/", "not reachable"],
    ["http://169.254.169.254/latest/meta-data", "not reachable"],
    ["http://localhost:3000", "not reachable"],
    ["not a url", "Invalid URL"],
  ])("refuses %s", async (url, message) => {
    await expect(assertPublicUrl(url)).rejects.toThrow(message);
  });

  it("accepts a public address", async () => {
    await expect(assertPublicUrl(`${PUBLIC}/feed`)).resolves.toBeInstanceOf(URL);
  });
});

describe("safeFetch", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("refuses a redirect to a private address", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 302, headers: { location: "http://127.0.0.1/admin" } })),
    );
    await expect(safeFetch(`${PUBLIC}/feed`)).rejects.toBeInstanceOf(UnsafeUrlError);
  });

  it("follows a redirect to a public address", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 301, headers: { location: "/new-feed" } }))
      .mockResolvedValueOnce(new Response("<rss/>", { headers: { "content-type": "application/rss+xml" } }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await safeFetch(`${PUBLIC}/feed`);
    expect(res.url.href).toBe(`${PUBLIC}/new-feed`);
    expect(res.body).toBe("<rss/>");
  });

  it("stops after too many redirects", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 302, headers: { location: "/loop" } })),
    );
    await expect(safeFetch(`${PUBLIC}/loop`)).rejects.toThrow("Too many redirects");
  });

  it("refuses a response larger than the limit", async () => {
    const big = "x".repeat(6 * 1024 * 1024);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(big)));
    await expect(safeFetch(`${PUBLIC}/huge`)).rejects.toThrow("too large");
  });

  it("reports HTTP errors", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 404 })));
    await expect(safeFetch(`${PUBLIC}/missing`)).rejects.toThrow("HTTP 404");
  });
});
