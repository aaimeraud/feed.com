"use client";

import { Check, ChevronDown, ChevronUp, ExternalLink, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonClasses, IconButton, IconButtonGroup, Sheet } from "@/design-system";
import { age, formatDuration } from "@/lib/reader/dates";
import type { ReaderItem } from "@/lib/reader/view";
import { FeedAvatar } from "./feed-avatar";
import { StarButton } from "./item-views";
import { useReader } from "./reader-provider";

type Props = {
  /** Article to show, or null when closed. */
  item: ReaderItem | null;
  now: string;
  onClose: () => void;
  onMove: (step: 1 | -1) => void;
  finalFocus: () => HTMLElement | null;
};

export function ItemSheet({ item: openItem, now, onClose, onMove, finalFocus }: Props) {
  const reader = useReader();
  // Last article shown: the closing animation still needs its content.
  const [item, setItem] = useState(openItem);
  if (openItem && openItem !== item) setItem(openItem);
  if (!item) return null;

  const feed = reader.feed(item.feedId);
  const kind = feed?.platform.kind ?? "article";
  const sideMedia = item.imageUrl && (kind === "film" || kind === "music");
  const playing = reader.player.playingId === item.id;
  const read = reader.isRead(item);

  return (
    <Sheet
      open={openItem !== null}
      onClose={onClose}
      finalFocus={finalFocus}
      label={item.title}
      size={sideMedia ? "lg" : "md"}
      actions={
        <>
          <IconButtonGroup>
            <IconButton variant="plain" icon={ChevronUp} label="Previous (k)" onClick={() => onMove(-1)} />
            <IconButton variant="plain" icon={ChevronDown} label="Next (j)" onClick={() => onMove(1)} />
          </IconButtonGroup>
          <IconButtonGroup>
            {/* key: the pop belongs to one article, not to the next one opened */}
            <StarButton key={item.id} item={item} variant="plain" />
            <IconButton variant="plain" icon={Check} label={read ? "Mark unread (m)" : "Mark read (m)"} active={read} onClick={() => void reader.setRead(item, !read)} />
          </IconButtonGroup>
        </>
      }>
      <div className={sideMedia ? "grid gap-8 md:grid-cols-[minmax(0,320px)_1fr] md:items-start md:gap-12" : "mx-auto max-w-2xl"}>
        {(item.imageUrl || item.audioUrl) && (
          <div className={sideMedia ? "mx-auto w-2/3 md:sticky md:top-20 md:w-full" : "mb-6"}>
            {item.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- pictures come from any feed host, next/image needs a list
              <img src={item.imageUrl} alt="" className={`w-full rounded-2xl object-cover shadow-xl ${kind === "film" ? "aspect-[2/3]" : kind === "music" ? "aspect-square" : ""}`} />
            )}
            {item.audioUrl && (
              <Button size="lg" className="mt-4" onClick={() => void reader.player.toggle(item)}>
                {playing ? <Pause className="size-5" fill="currentColor" /> : <Play className="size-5" fill="currentColor" />}
                {playing ? "Pause" : "Play"}
                {item.durationSeconds && <span className="font-normal opacity-75">· {formatDuration(item.durationSeconds)}</span>}
              </Button>
            )}
          </div>
        )}
        <article>
          {feed && (
            <Link href={`/feeds/${feed.id}`} className="flex items-center gap-2 text-subhead font-medium text-secondary">
              <FeedAvatar feed={feed} size="size-6" badge={false} />
              {feed.title} · {age(item.publishedAt, now)}
            </Link>
          )}
          <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-label sm:text-[40px]">{item.title}</h1>
          <p className={`mt-6 whitespace-pre-line text-body leading-[1.6] ${item.summary ? "text-label" : "text-secondary"}`}>{item.summary ?? "No description in the feed."}</p>
          {item.link && (
            <a href={item.link} target="_blank" rel="noreferrer" className={buttonClasses({ variant: "glass", className: "mt-8" })}>
              Open on {!feed || feed.platform.id === "web" ? "the website" : feed.platform.label} <ExternalLink className="size-4" />
            </a>
          )}
        </article>
      </div>
    </Sheet>
  );
}
