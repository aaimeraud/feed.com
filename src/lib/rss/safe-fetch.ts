import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

/*
 * Users can submit any URL, and the server fetches it. Without checks, someone
 * could make the server call internal addresses (localhost, the cloud metadata
 * endpoint 169.254.169.254, a private network...). This is called SSRF
 * (Server-Side Request Forgery): https://owasp.org/www-community/attacks/Server_Side_Request_Forgery
 */

const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 10_000;
// Large enough for any real feed, small enough to not exhaust memory.
const MAX_BYTES = 5 * 1024 * 1024;

const blockedRanges = new BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8], // "this" network
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // carrier-grade NAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local, includes cloud metadata
  ["172.16.0.0", 12], // private
  ["192.168.0.0", 16], // private
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved
] as const) {
  blockedRanges.addSubnet(address, prefix, "ipv4");
}
for (const [address, prefix] of [
  ["::", 128], // unspecified
  ["::1", 128], // loopback
  ["fc00::", 7], // unique local
  ["fe80::", 10], // link-local
  ["ff00::", 8], // multicast
] as const) {
  blockedRanges.addSubnet(address, prefix, "ipv6");
}

export class UnsafeUrlError extends Error {
  name = "UnsafeUrlError";
}

export function isBlockedAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return blockedRanges.check(address, "ipv4");
  if (family === 6) {
    // An IPv4-mapped IPv6 address (::ffff:127.0.0.1) is checked as IPv4.
    const mapped = address.toLowerCase().match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return blockedRanges.check(mapped[1], "ipv4");
    return blockedRanges.check(address, "ipv6");
  }
  return true;
}

/** Parses the URL and rejects it unless it is http(s) and resolves to public IPs only. */
export async function assertPublicUrl(raw: string | URL): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new UnsafeUrlError("Invalid URL");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UnsafeUrlError("Only http and https URLs are allowed");
  }
  if (url.username || url.password) {
    throw new UnsafeUrlError("URLs with credentials are not allowed");
  }

  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host)
    ? [host]
    : (await lookup(host, { all: true, verbatim: true })).map((a) => a.address);

  // Every resolved address must be public: one private record is enough to refuse.
  if (addresses.length === 0 || addresses.some(isBlockedAddress)) {
    throw new UnsafeUrlError("This address is not reachable");
  }
  return url;
}

export type SafeResponse = {
  url: URL; // final URL, after redirects
  contentType: string;
  body: string;
};

/**
 * Fetches a public URL with a timeout and a size limit. Redirects are followed
 * by hand so each hop is checked: a public URL could redirect to a private one.
 *
 * Known limit: the DNS lookup and fetch's own lookup are separate, so a
 * malicious DNS server could answer differently between the two (DNS
 * rebinding). Closing that gap needs a custom HTTP agent; acceptable for now.
 */
export async function safeFetch(raw: string | URL): Promise<SafeResponse> {
  let url = await assertPublicUrl(raw);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        "user-agent": "AimeRSS/1.0 (+RSS reader)",
        accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8, */*;q=0.5",
      },
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) throw new Error(`Redirect ${res.status} without a location`);
      url = await assertPublicUrl(new URL(location, url));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url.href}`);

    return {
      url,
      contentType: res.headers.get("content-type") ?? "",
      body: await readLimited(res),
    };
  }
  throw new Error(`Too many redirects (more than ${MAX_REDIRECTS})`);
}

async function readLimited(res: Response): Promise<string> {
  const declared = Number(res.headers.get("content-length"));
  if (declared > MAX_BYTES) throw new Error("Response is too large");
  if (!res.body) return "";

  // content-length can be missing or wrong, so count while reading too.
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BYTES) {
      await reader.cancel();
      throw new Error("Response is too large");
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}
