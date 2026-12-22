import { detectPlatform, displayFeedTitle, type Platform } from "@/lib/rss/platform";
import type { getItems, getSidebar } from "./queries";

/*
 * What the browser receives: only the fields the screens use, with dates as strings.
 * An item does not repeat its feed's name; screens look the feed up by id.
 */

export type ReaderItem = {
  id: string;
  feedId: string;
  title: string;
  link: string | null;
  summary: string | null;
  imageUrl: string | null;
  audioUrl: string | null;
  durationSeconds: number | null;
  publishedAt: string;
  read: boolean;
  starred: boolean;
};

export type ReaderFeed = {
  id: string;
  subscriptionId: string;
  title: string;
  /** Name chosen by the user, if any. */
  customTitle: string | null;
  folderId: string | null;
  description: string | null;
  imageUrl: string | null;
  siteUrl: string | null;
  platform: Platform;
  unread: number;
  /** The last refresh failed. */
  broken: boolean;
};

/** What is needed to name a feed on screen. */
export type FeedIdentity = Pick<ReaderFeed, "id" | "title" | "imageUrl" | "platform">;

export type ReaderFolder = { id: string; name: string };

/** One page of articles, and where the next one starts. */
export type ItemPage = { items: ReaderItem[]; nextCursor: string | null };

type ItemRow = Awaited<ReturnType<typeof getItems>>["items"][number];
type SubscriptionRow = Awaited<ReturnType<typeof getSidebar>>["subscriptions"][number];

export function toReaderItem(row: ItemRow): ReaderItem {
  return {
    id: row.id,
    feedId: row.feedId,
    title: row.title ?? "Untitled",
    link: row.link,
    summary: row.summary,
    imageUrl: row.imageUrl,
    audioUrl: row.audioUrl,
    durationSeconds: row.durationSeconds,
    publishedAt: row.sortDate.toISOString(),
    read: row.readAt !== null,
    starred: row.starredAt !== null,
  };
}

export function toReaderFeed(row: SubscriptionRow): ReaderFeed {
  return {
    id: row.feedId,
    subscriptionId: row.subscriptionId,
    // A name chosen by the user is shown as is; the feed's own title loses its platform prefix.
    title: row.customTitle ?? displayFeedTitle(row.feedTitle, row.url),
    customTitle: row.customTitle,
    folderId: row.folderId,
    description: row.description,
    // Letterboxd feeds have no picture: their latest poster stands in.
    imageUrl: row.imageUrl ?? row.latestItemImage,
    siteUrl: row.siteUrl,
    platform: detectPlatform(row.url),
    unread: row.unread,
    broken: row.lastError !== null,
  };
}
