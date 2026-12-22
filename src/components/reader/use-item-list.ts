"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ItemPage, ReaderItem } from "@/lib/reader/view";

export type ListFilter = { feedId?: string; folderId?: string; starred?: boolean; unreadOnly?: boolean };

function itemsUrl(filter: ListFilter, cursor: string): string {
  const query = new URLSearchParams({ cursor });
  if (filter.feedId) query.set("feedId", filter.feedId);
  if (filter.folderId) query.set("folderId", filter.folderId);
  if (filter.starred) query.set("starred", "1");
  if (filter.unreadOnly) query.set("unreadOnly", "1");
  return `/api/items?${query}`;
}

/**
 * A list of articles that grows while scrolling. The first page comes from the server with
 * the screen; `sentinel` is a ref for an element at the end of the list: when it gets close
 * to the screen, the next page loads.
 */
export function useItemList(firstPage: ItemPage, filter: ListFilter) {
  // Pages loaded here belong to one first page: when the server sends a new one, they no longer follow it.
  const [more, setMore] = useState<ItemPage & { after: ItemPage }>();
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const current = more?.after === firstPage ? more : undefined;
  const items = current ? [...firstPage.items, ...current.items] : firstPage.items;
  const nextCursor = current ? current.nextCursor : firstPage.nextCursor;

  const loading = useRef(false);
  const loadMore = async () => {
    if (!nextCursor || loading.current) return;
    loading.current = true;
    setStatus("loading");
    try {
      const response = await fetch(itemsUrl(filter, nextCursor));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const page: ItemPage = await response.json();
      setMore({ after: firstPage, items: [...(current?.items ?? []), ...page.items], nextCursor: page.nextCursor });
      setStatus("idle");
    } catch (error) {
      console.error("Loading more articles failed:", error);
      setStatus("error");
    } finally {
      loading.current = false;
    }
  };

  const latestLoadMore = useRef(loadMore);
  useEffect(() => {
    latestLoadMore.current = loadMore;
  });

  // Re-created for each page: if the sentinel is still in view after loading one, the next loads too.
  const sentinel = useCallback(
    (element: HTMLElement | null) => {
      if (!element || !nextCursor) return;
      const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && void latestLoadMore.current(), { rootMargin: "800px" });
      observer.observe(element);
      return () => observer.disconnect();
    },
    [nextCursor],
  );

  return { items, hasMore: nextCursor !== null, status, loadMore, sentinel };
}

/**
 * The article open over the list, mirrored in the URL as ?item=…: it can be shared, and the
 * browser's Back button closes it. The state is the source of truth, because the address
 * changes a moment later than the screen.
 */
export function useOpenItem(items: ReaderItem[], initial: ReaderItem | null) {
  const [openId, setOpenId] = useState(initial?.id ?? null);
  // Kept apart from the list: a refresh can remove the article being read (from Unread, say).
  const [lastOpened, setLastOpened] = useState(initial);
  // True when closing should go back in history rather than only clean the address.
  const pushed = useRef(false);

  useEffect(() => {
    const onPopState = () => setOpenId(new URLSearchParams(window.location.search).get("item"));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const item = openId ? (items.find((i) => i.id === openId) ?? (lastOpened?.id === openId ? lastOpened : null)) : null;

  const urlWith = (id: string | null) => {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("item", id);
    else url.searchParams.delete("item");
    return url;
  };

  return {
    item,
    open(next: ReaderItem) {
      setLastOpened(next);
      setOpenId(next.id);
      // One history entry for the whole reading session, not one per article.
      if (openId) window.history.replaceState(null, "", urlWith(next.id));
      else {
        window.history.pushState(null, "", urlWith(next.id));
        pushed.current = true;
      }
    },
    close() {
      if (!openId) return;
      setOpenId(null);
      if (pushed.current) window.history.back();
      else window.history.replaceState(null, "", urlWith(null));
      pushed.current = false;
    },
  };
}
