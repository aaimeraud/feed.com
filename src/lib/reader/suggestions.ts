import type { PlatformKind } from "@/lib/rss/platform";

/**
 * Feeds offered to a new account: one of each kind, all with pictures.
 * Those marked `onLanding` are also shown to visitors, in this order.
 * Those marked `offWall` have pictures too heavy for the decorative poster wall.
 */
export const SUGGESTED_FEEDS: { url: string; title: string; about: string; kind: PlatformKind; onLanding?: true; offWall?: true }[] = [
  { url: "https://letterboxd.com/journal/rss/", title: "Letterboxd Journal", about: "Film essays and interviews", kind: "film", onLanding: true, offWall: true },
  { url: "https://feeds.soundcloud.com/users/soundcloud:users:339924587/sounds.rss", title: "keith", about: "Tracks on SoundCloud", kind: "music", onLanding: true },
  { url: "https://www.theverge.com/rss/index.xml", title: "The Verge", about: "Technology news", kind: "article" },
  { url: "https://www.quantamagazine.org/feed/", title: "Quanta Magazine", about: "Science and mathematics", kind: "article" },
  { url: "https://www.thisiscolossal.com/feed/", title: "Colossal", about: "Art and design", kind: "article", onLanding: true, offWall: true },
  { url: "https://feeds.simplecast.com/BqbsxVfO", title: "99% Invisible", about: "Podcast about everyday design", kind: "music" },
];
