"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useMemo, useState } from "react";
import { toast, useInputModality } from "@/design-system";
import { markAllReadAction, setReadAction, setStarredAction } from "@/lib/reader/actions";
import { TIME_ZONE_COOKIE } from "@/lib/reader/dates";
import type { ReaderFeed, ReaderFolder, ReaderItem } from "@/lib/reader/view";
import { useAutoRefresh } from "./use-auto-refresh";
import { usePlayer } from "./use-player";

/*
 * State shared by every signed-in screen. It lives in the layout, which stays mounted
 * between pages: music keeps playing, and a change made on one screen shows on the others.
 *
 * Read and starred changes are "optimistic": the screen changes at once, the server saves
 * in the background, and the change is undone with a message if saving fails.
 */

type ServerData = { userName: string; feeds: ReaderFeed[]; folders: ReaderFolder[]; timeZone: string };

/** What the user changed since the page was loaded, by item id. Wins over the server's value. */
type Changes = Record<string, { feedId: string; read?: boolean; starred?: boolean }>;

export type MarkAllScope = { feedId?: string; folderId?: string };

function useReaderState({ userName, feeds, folders, timeZone }: ServerData) {
  const [changes, setChanges] = useState<Changes>({});
  // Unread counts moved by those changes, by feed id.
  const [unreadShift, setUnreadShift] = useState<Record<string, number>>({});
  const player = usePlayer();

  // Fresh counts from the server already include the saved changes.
  const [countedFeeds, setCountedFeeds] = useState(feeds);
  if (countedFeeds !== feeds) {
    setCountedFeeds(feeds);
    setUnreadShift({});
  }

  const feedById = useMemo(() => new Map(feeds.map((f) => [f.id, f])), [feeds]);
  const unreadOf = (feedId: string) => Math.max(0, (feedById.get(feedId)?.unread ?? 0) + (unreadShift[feedId] ?? 0));

  const isRead = (item: ReaderItem) => changes[item.id]?.read ?? item.read;
  const isStarred = (item: ReaderItem) => changes[item.id]?.starred ?? item.starred;

  const showRead = (item: ReaderItem, read: boolean) => {
    setChanges((all) => ({ ...all, [item.id]: { ...all[item.id], feedId: item.feedId, read } }));
    setUnreadShift((all) => ({ ...all, [item.feedId]: (all[item.feedId] ?? 0) + (read ? -1 : 1) }));
  };
  const showStarred = (item: ReaderItem, starred: boolean) => setChanges((all) => ({ ...all, [item.id]: { ...all[item.id], feedId: item.feedId, starred } }));

  return {
    userName,
    feeds,
    folders,
    timeZone,
    player,
    feed: (feedId: string) => feedById.get(feedId),
    unreadOf,
    unreadTotal: feeds.reduce((sum, f) => sum + unreadOf(f.id), 0),
    isRead,
    isStarred,

    async setRead(item: ReaderItem, read: boolean) {
      if (isRead(item) === read) return;
      showRead(item, read);
      if (await saved(setReadAction({ itemId: item.id, read }))) return;
      showRead(item, !read);
    },

    async setStarred(item: ReaderItem, starred: boolean) {
      if (isStarred(item) === starred) return;
      showStarred(item, starred);
      if (await saved(setStarredAction({ itemId: item.id, starred }))) return;
      showStarred(item, !starred);
    },

    /** Not optimistic: it can touch hundreds of articles, so the screen waits for the server. */
    async markAllRead(scope: MarkAllScope) {
      if (!(await saved(markAllReadAction(scope)))) return;
      const inScope = (feedId: string) => (!scope.feedId || feedId === scope.feedId) && (!scope.folderId || feedById.get(feedId)?.folderId === scope.folderId);
      // Forget the read changes this replaces: the server's values, just refreshed, are right.
      setChanges((all) => Object.fromEntries(Object.entries(all).map(([id, change]) => [id, inScope(change.feedId) ? { ...change, read: undefined } : change])));
    },
  };
}

/** True if the action worked. Otherwise tells the user why. */
export async function saved(action: Promise<{ ok: true } | { ok: false; error: string }>): Promise<boolean> {
  try {
    const result = await action;
    if (!result.ok) toast.error(result.error);
    return result.ok;
  } catch (error) {
    // The request itself failed: usually no network.
    console.error("Saving failed:", error);
    toast.error("Couldn't save. Check your connection.");
    return false;
  }
}

export type Reader = ReturnType<typeof useReaderState>;

const ReaderContext = createContext<Reader | null>(null);

export function useReader(): Reader {
  const reader = use(ReaderContext);
  if (!reader) throw new Error("useReader must be used inside ReaderProvider");
  return reader;
}

export function ReaderProvider({ children, ...data }: ServerData & { children: React.ReactNode }) {
  const router = useRouter();
  const reader = useReaderState(data);
  useInputModality();
  useAutoRefresh(data.feeds.length > 0);

  // The server can't know the browser's time zone: tell it once, and again after a trip.
  useEffect(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timeZone === data.timeZone) return;
    document.cookie = `${TIME_ZONE_COOKIE}=${timeZone}; path=/; max-age=31536000; samesite=lax`;
    // Without cookies the server would never learn it: refreshing would loop for nothing.
    if (document.cookie.includes(`${TIME_ZONE_COOKIE}=`)) router.refresh();
  }, [data.timeZone, router]);

  return <ReaderContext value={reader}>{children}</ReaderContext>;
}
