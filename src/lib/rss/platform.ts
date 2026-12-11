/*
 * Recognises well-known platforms from a feed URL. Used for display only:
 * a cleaner feed name, a platform badge, and a layout suited to the content
 * (an artist profile with tracks for music, posters for films...).
 */

export type PlatformKind = "film" | "music" | "video" | "article";

export type Platform = {
  id: "letterboxd" | "soundcloud" | "bandcamp" | "mixcloud" | "youtube" | "web";
  label: string;
  kind: PlatformKind;
};

const platforms: (Platform & { hosts: string[] })[] = [
  { id: "letterboxd", label: "Letterboxd", kind: "film", hosts: ["letterboxd.com"] },
  { id: "soundcloud", label: "SoundCloud", kind: "music", hosts: ["soundcloud.com"] },
  { id: "bandcamp", label: "Bandcamp", kind: "music", hosts: ["bandcamp.com"] },
  { id: "mixcloud", label: "Mixcloud", kind: "music", hosts: ["mixcloud.com"] },
  { id: "youtube", label: "YouTube", kind: "video", hosts: ["youtube.com", "youtu.be"] },
];

const web: Platform = { id: "web", label: "Web", kind: "article" };

export function detectPlatform(feedUrl: string): Platform {
  let host: string;
  try {
    host = new URL(feedUrl).hostname.toLowerCase();
  } catch {
    return web;
  }
  // Matches the domain itself and any subdomain (feeds.soundcloud.com, artist.bandcamp.com).
  const found = platforms.find((p) => p.hosts.some((h) => host === h || host.endsWith(`.${h}`)));
  return found ? { id: found.id, label: found.label, kind: found.kind } : web;
}

/**
 * The name to show for a feed. Platforms often prefix their own name
 * ("Letterboxd - sharkeyflor"): the platform is shown as a badge instead.
 */
export function displayFeedTitle(title: string | null, feedUrl: string): string {
  const platform = detectPlatform(feedUrl);
  const raw = title?.trim();
  if (!raw) return fallbackName(feedUrl);
  if (platform.id === "web") return raw;

  const prefix = new RegExp(`^${platform.label}\\s*[-–—:|]\\s*`, "i");
  return raw.replace(prefix, "").trim() || raw;
}

function fallbackName(feedUrl: string): string {
  try {
    return new URL(feedUrl).hostname.replace(/^www\./, "");
  } catch {
    return feedUrl;
  }
}
