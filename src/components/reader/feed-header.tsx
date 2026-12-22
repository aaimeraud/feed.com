"use client";

import { ExternalLink, Pause, Pencil, Play, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackButton, Button, buttonClasses, IconButton } from "@/design-system";
import type { ReaderFeed, ReaderItem } from "@/lib/reader/view";
import { FeedAvatar } from "./feed-avatar";
import { EditFeedDialog } from "./feed-dialogs";
import { useReader } from "./reader-provider";

/** Top of a feed's own page: an artist or film-diary profile rather than a plain title. */
export function FeedHeader({ feed, latest }: { feed: ReaderFeed; latest?: ReaderItem }) {
  const router = useRouter();
  const { player } = useReader();
  const [editing, setEditing] = useState(false);
  const playing = latest !== undefined && player.playingId === latest.id;
  return (
    <>
      <div className="flex items-center justify-between pt-3 md:pt-20">
        <BackButton onClick={() => router.push("/library")}>Library</BackButton>
        <IconButton icon={Pencil} label="Edit feed" onClick={() => setEditing(true)} />
      </div>
      <section className="flex flex-col items-center pb-8 text-center">
        <FeedAvatar feed={feed} size="size-32 sm:size-40" />
        <h1 className="mt-5 text-large-title font-bold text-label">{feed.title}</h1>
        <p className="mt-1 text-subhead text-secondary">{feed.platform.label}</p>
        {feed.description && <p className="mt-3 max-w-md whitespace-pre-line text-subhead text-label">{feed.description}</p>}
        {feed.broken && (
          <p className="mt-4 flex max-w-md items-start gap-2 rounded-2xl bg-card px-4 py-3 text-left text-subhead text-label">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
            We couldn&apos;t refresh this feed, so new articles may be missing. We&apos;ll keep trying.
          </p>
        )}
        <div className="mt-5 flex items-center gap-3">
          {latest?.audioUrl && (
            <Button onClick={() => void player.toggle(latest)}>
              {playing ? <Pause className="size-4" fill="currentColor" /> : <Play className="size-4" fill="currentColor" />}
              {playing ? "Pause" : "Play"}
            </Button>
          )}
          {feed.siteUrl && (
            <a href={feed.siteUrl} target="_blank" rel="noreferrer" className={buttonClasses({ variant: "glass" })}>
              {feed.platform.id === "web" ? "Website" : feed.platform.label} <ExternalLink className="size-4" />
            </a>
          )}
        </div>
      </section>
      <EditFeedDialog feed={feed} open={editing} onClose={() => setEditing(false)} />
    </>
  );
}
