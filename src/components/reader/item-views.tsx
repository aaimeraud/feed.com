"use client";

import { Pause, Play, Star } from "lucide-react";
import { useState } from "react";
import { CardGrid, IconButton, MediaCard, StickyHeading } from "@/design-system";
import { age, formatDuration, sectionLabel } from "@/lib/reader/dates";
import type { ReaderItem } from "@/lib/reader/view";
import { kindIcon } from "./feed-avatar";
import { useReader } from "./reader-provider";

type ViewProps = { items: ReaderItem[]; now: string; onOpen: (item: ReaderItem) => void };

/** Star button that pops when clicked, but not when it first appears already starred. */
export function StarButton({ item, className, ...props }: { item: ReaderItem; label?: string } & Pick<React.ComponentProps<typeof IconButton>, "variant" | "size" | "className">) {
  const reader = useReader();
  const starred = reader.isStarred(item);
  const [clicks, setClicks] = useState(0);
  return (
    <IconButton
      icon={Star}
      label={starred ? "Remove star" : "Star"}
      active={starred}
      filled={starred}
      pop={starred ? clicks : 0}
      className={className}
      onClick={() => {
        void reader.setStarred(item, !starred);
        setClicks((n) => n + 1);
      }}
      {...props}
    />
  );
}

function ItemCard({ item, now, onOpen, index }: { item: ReaderItem; now: string; onOpen: ViewProps["onOpen"]; index?: number }) {
  const reader = useReader();
  const feed = reader.feed(item.feedId);
  const playing = reader.player.playingId === item.id;
  return (
    <MediaCard
      index={index}
      title={item.title}
      eyebrow={feed?.title}
      meta={[age(item.publishedAt, now), item.durationSeconds && formatDuration(item.durationSeconds)].filter(Boolean).join(" · ")}
      image={item.imageUrl}
      fallbackIcon={kindIcon[feed?.platform.kind ?? "article"]}
      unread={!reader.isRead(item)}
      onClick={() => onOpen(item)}
      actions={
        <>
          {item.audioUrl && <IconButton variant="dark" size="sm" filled icon={playing ? Pause : Play} label={playing ? "Pause" : "Play"} onClick={() => void reader.player.toggle(item)} />}
          {/* On phones, starring is done from the open article: a hidden button could be tapped by mistake. */}
          <StarButton item={item} variant="dark" size="sm" className={`max-md:hidden ${reader.isStarred(item) ? "" : "opacity-0 focus-visible:opacity-100 group-hover:opacity-100"}`} />
        </>
      }
    />
  );
}

/** Cards appear one after the other, but only the first ones: those loaded later are off screen. */
const STAGGERED = 10;

export function ItemGrid({ items, now, onOpen, start = 0 }: ViewProps & { start?: number }) {
  return (
    <CardGrid>
      {items.map((item, i) => (
        <div key={item.id} data-item-id={item.id}>
          <ItemCard item={item} now={now} onOpen={onOpen} index={start + i < STAGGERED ? start + i : undefined} />
        </div>
      ))}
    </CardGrid>
  );
}

/** Cards grouped by day, then by month. Items come newest first, so each group is contiguous. */
export function ItemSections({ items, now, onOpen }: ViewProps) {
  const { timeZone } = useReader();
  const groups: { label: string; start: number; items: ReaderItem[] }[] = [];
  items.forEach((item, i) => {
    const label = sectionLabel(item.publishedAt, now, timeZone);
    const last = groups.at(-1);
    if (last?.label === label) last.items.push(item);
    else groups.push({ label, start: i, items: [item] });
  });
  return groups.map((group) => (
    <section key={group.label} className="pt-4">
      <StickyHeading>{group.label}</StickyHeading>
      <ItemGrid items={group.items} now={now} onOpen={onOpen} start={group.start} />
    </section>
  ));
}

export function TrackList({ items, now, onOpen }: ViewProps) {
  const reader = useReader();
  return (
    <ul className="mx-auto max-w-2xl divide-y divide-separator overflow-hidden rounded-xl bg-card">
      {items.map((item) => {
        const playing = reader.player.playingId === item.id;
        const Icon = playing ? Pause : Play;
        return (
          <li key={item.id} data-item-id={item.id} className="flex items-center gap-3 px-3 py-2 has-[[data-open]:focus-visible]:bg-tint/10">
            <button type="button" onClick={() => void reader.player.toggle(item)} disabled={!item.audioUrl} className="group relative size-12 shrink-0 overflow-hidden rounded-md" aria-label={`${playing ? "Pause" : "Play"} ${item.title}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pictures come from any feed host, next/image needs a list */}
              {item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" className="size-full object-cover" /> : <span className="block size-full bg-fill" />}
              {item.audioUrl && (
                <span className={`absolute inset-0 grid place-items-center bg-black/35 text-white transition-opacity duration-200 ${playing ? "" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>
                  <Icon className="size-4" fill="currentColor" />
                </span>
              )}
            </button>
            <button type="button" data-open onClick={() => onOpen(item)} className="min-w-0 flex-1 text-left outline-none">
              <span className={`block truncate text-body ${playing ? "text-tint" : "text-label"}`}>{item.title}</span>
              <span className="block text-footnote text-secondary">{age(item.publishedAt, now)}</span>
            </button>
            {item.durationSeconds && <span className="text-footnote tabular-nums text-secondary">{formatDuration(item.durationSeconds)}</span>}
          </li>
        );
      })}
    </ul>
  );
}

/** The button that opens an item, in any of the views above: moving with j/k focuses it. */
export function findOpenButton(itemId: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-item-id="${itemId}"] :is([data-open], article > button)`);
}
