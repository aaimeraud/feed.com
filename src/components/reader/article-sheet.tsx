"use client";

import { ExternalLink, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonClasses, Sheet } from "@/design-system";
import { age, formatDuration } from "@/lib/reader/dates";
import type { FeedIdentity, ReaderItem } from "@/lib/reader/view";
import { FeedAvatar } from "./feed-avatar";
import type { usePlayer } from "./use-player";

type Props = {
  /** Article to show, or null when closed. */
  item: ReaderItem | null;
  feedOf: (feedId: string) => FeedIdentity | undefined;
  /** Leave out when the visitor cannot open the feed's page: its name is then plain text. */
  feedHref?: (feedId: string) => string;
  player: ReturnType<typeof usePlayer>;
  actions?: (item: ReaderItem) => React.ReactNode;
  now: string;
  onClose: () => void;
  finalFocus?: () => HTMLElement | null;
};

/** The reading screen. It knows nothing about accounts: what needs one comes as `actions`. */
export function ArticleSheet({ item: openItem, feedOf, feedHref, player, actions, now, onClose, finalFocus }: Props) {
  // Last article shown: the closing animation still needs its content.
  const [item, setItem] = useState(openItem);
  if (openItem && openItem !== item) setItem(openItem);
  if (!item) return null;

  const feed = feedOf(item.feedId);
  const kind = feed?.platform.kind ?? "article";
  const sideMedia = item.imageUrl && (kind === "film" || kind === "music");
  const playing = player.playingId === item.id;
  const feedLine = feed && (
    <>
      <FeedAvatar feed={feed} size="size-6" badge={false} />
      {feed.title} · {age(item.publishedAt, now)}
    </>
  );
  const feedLineClasses = "flex items-center gap-2 text-subhead font-medium text-secondary";

  return (
    <Sheet
      open={openItem !== null}
      onClose={onClose}
      finalFocus={finalFocus}
      label={item.title}
      size={sideMedia ? "lg" : "md"}
      actions={actions?.(item)}>
      <div className={sideMedia ? "grid gap-8 md:grid-cols-[minmax(0,320px)_1fr] md:items-start md:gap-12" : "mx-auto max-w-2xl"}>
        {(item.imageUrl || item.audioUrl) && (
          <div className={sideMedia ? "mx-auto w-2/3 md:sticky md:top-20 md:w-full" : "mb-6"}>
            {item.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- pictures come from any feed host, next/image needs a list
              <img src={item.imageUrl} alt="" className={`w-full rounded-2xl object-cover shadow-xl ${kind === "film" ? "aspect-[2/3]" : kind === "music" ? "aspect-square" : ""}`} />
            )}
            {item.audioUrl && (
              <Button size="lg" className="mt-4" onClick={() => void player.toggle(item)}>
                {playing ? <Pause className="size-5" fill="currentColor" /> : <Play className="size-5" fill="currentColor" />}
                {playing ? "Pause" : "Play"}
                {item.durationSeconds && <span className="font-normal opacity-75">· {formatDuration(item.durationSeconds)}</span>}
              </Button>
            )}
          </div>
        )}
        <article>
          {feed &&
            (feedHref ? (
              <Link href={feedHref(feed.id)} className={feedLineClasses}>
                {feedLine}
              </Link>
            ) : (
              <p className={feedLineClasses}>{feedLine}</p>
            ))}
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
