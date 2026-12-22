import { Clapperboard, Music2, Newspaper, Play, type LucideIcon } from "lucide-react";
import { Avatar } from "@/design-system";
import type { FeedIdentity } from "@/lib/reader/view";
import type { PlatformKind } from "@/lib/rss/platform";

export const kindIcon: Record<PlatformKind, LucideIcon> = {
  film: Clapperboard,
  music: Music2,
  video: Play,
  article: Newspaper,
};

/** Round picture of a feed (or its first letter), with its platform as a quiet glyph. */
export function FeedAvatar({ feed, size, badge = true }: { feed: FeedIdentity; size?: string; badge?: boolean }) {
  const Icon = kindIcon[feed.platform.kind];
  return <Avatar name={feed.title} src={feed.imageUrl} size={size} badge={badge && <Icon strokeWidth={2.25} />} />;
}
