"use client";

import { Check, Newspaper, Rss, Star, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonClasses, Dialog, EmptyState, Kbd } from "@/design-system";
import type { ItemListData } from "@/lib/reader/load";
import type { ReaderItem } from "@/lib/reader/view";
import { ItemSheet } from "./item-sheet";
import { findOpenButton, ItemGrid, ItemSections, TrackList } from "./item-views";
import { useReader } from "./reader-provider";
import { useItemList, useOpenItem, type ListFilter } from "./use-item-list";
import { SHORTCUTS, useShortcuts } from "./use-shortcuts";

const VIEWS = { sections: ItemSections, grid: ItemGrid, tracks: TrackList };

type Empty = { icon: LucideIcon; title: string; text: string; action?: React.ReactNode };

/** Why a list is empty depends on what it lists. */
function emptyState(filter: ListFilter, followsFeeds: boolean): Empty {
  if (!followsFeeds) {
    return {
      icon: Rss,
      title: "No Feeds Yet",
      text: "Follow a few feeds to fill this list.",
      action: (
        <Link href="/feed" className={buttonClasses({ variant: "glass" })}>
          Choose Feeds
        </Link>
      ),
    };
  }
  if (filter.starred) return { icon: Star, title: "No Starred Items", text: "Star an article to keep it here." };
  if (filter.unreadOnly) return { icon: Check, title: "All Caught Up", text: "New articles will appear here." };
  return { icon: Newspaper, title: "No Articles", text: filter.folderId ? "The feeds of this folder have nothing to show yet." : "New articles will appear here." };
}

type Props = ItemListData & {
  filter: ListFilter;
  view: keyof typeof VIEWS;
  /** Title and controls above the list. */
  header: React.ReactNode;
};

/** A list of articles with everything around it: reading, endless scrolling, keyboard shortcuts. */
export function ItemScreen({ page, opened, now, filter, view, header }: Props) {
  const reader = useReader();
  const { items, hasMore, status, loadMore, sentinel } = useItemList(page, filter);
  const reading = useOpenItem(items, opened);
  // Article the shortcuts act on when none is open: the last one focused.
  const [cursorId, setCursorId] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const View = VIEWS[view];

  const open = (item: ReaderItem) => {
    setCursorId(item.id);
    reading.open(item);
    void reader.setRead(item, true);
  };

  const goTo = (item: ReaderItem | undefined) => {
    if (!item) return;
    if (reading.item) return open(item);
    const button = findOpenButton(item.id);
    // The browser would jump just enough to show the button; scroll it clear of the floating bars instead.
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: "center", behavior: "instant" });
  };

  const currentId = reading.item?.id ?? cursorId;
  const current = reading.item ?? items.find((i) => i.id === cursorId);

  const move = (step: 1 | -1) => {
    const index = items.findIndex((i) => i.id === currentId);
    // From nowhere, both directions start at the first article.
    const next = index === -1 ? 0 : Math.min(Math.max(index + step, 0), items.length - 1);
    if (next >= items.length - 3) void loadMore();
    if (next !== index) goTo(items[next]);
  };

  useShortcuts(
    {
      move,
      jump: (to) => goTo(to === "first" ? items[0] : items.at(-1)),
      open: () => current && !reading.item && open(current),
      close: () => (helpOpen ? setHelpOpen(false) : reading.close()),
      star: () => current && void reader.setStarred(current, !reader.isStarred(current)),
      toggleRead: () => current && void reader.setRead(current, !reader.isRead(current)),
      markAllRead: () => void reader.markAllRead({ feedId: filter.feedId, folderId: filter.folderId }),
      play: () => current && void reader.player.toggle(current),
      help: () => setHelpOpen(!helpOpen),
    },
    () => helpOpen || reading.item !== null || !document.querySelector("[role=dialog], [role=alertdialog]"),
  );

  return (
    <>
      {/* Its own fragment: the header comes from the server and may still be loading, and React then takes it for a list item without a key. */}
      <>{header}</>
      {items.length === 0 ? (
        <EmptyState {...emptyState(filter, reader.feeds.length > 0)} />
      ) : (
        <div onFocus={(e) => setCursorId(e.target.closest<HTMLElement>("[data-item-id]")?.dataset.itemId ?? null)}>
          <View items={items} now={now} onOpen={open} />
        </div>
      )}
      {hasMore && (
        <div ref={sentinel} className="grid min-h-24 place-items-center text-subhead text-secondary" role="status">
          {status === "error" ? (
            <Button variant="glass" onClick={() => void loadMore()}>
              Couldn&apos;t load more. Try again
            </Button>
          ) : (
            "Loading…"
          )}
        </div>
      )}

      <ItemSheet item={reading.item} now={now} onClose={reading.close} onMove={move} finalFocus={() => (cursorId ? findOpenButton(cursorId) : null)} />

      <Dialog open={helpOpen} onClose={() => setHelpOpen(false)} title="Keyboard Shortcuts">
        <dl className="divide-y divide-separator text-subhead">
          {SHORTCUTS.map(([keys, label]) => (
            <div key={keys} className="flex flex-row-reverse items-center justify-between gap-4 py-2">
              <dt className="flex gap-1">
                {keys.split(" / ").map((k) => (
                  <Kbd key={k}>{k}</Kbd>
                ))}
              </dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
      </Dialog>
    </>
  );
}
