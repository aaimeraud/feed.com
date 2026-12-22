"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import { Chips } from "@/design-system";
import { dayTitle } from "@/lib/reader/dates";
import { FeedAvatar } from "./feed-avatar";
import { useReader } from "./reader-provider";
import { ScreenTitle } from "./screen-title";

const ALL = "all";

/** Date, folder filter, and a shelf of feeds as a quick way into each. */
export function TodayHeader({ now, folderId }: { now: string; folderId?: string }) {
  const { feeds, folders, timeZone, unreadOf } = useReader();
  const router = useRouter();
  // The pill moves on tap, without waiting for the server to answer.
  const [selected, select] = useOptimistic(folderId ?? ALL);
  const shelf = selected === ALL ? feeds : feeds.filter((f) => f.folderId === selected);

  return (
    <>
      <ScreenTitle eyebrow={dayTitle(now, timeZone)} title="Today" />
      {folders.length > 0 && (
        <Chips
          label="Folders"
          items={[{ id: ALL, label: "All" }, ...folders.map((f) => ({ id: f.id, label: f.name }))]}
          value={selected}
          onChange={(id) =>
            startTransition(() => {
              select(id);
              router.replace(id === ALL ? "/feed" : `/feed?folder=${id}`, { scroll: false });
            })
          }
        />
      )}
      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 pt-3 [scrollbar-width:none] sm:-mx-6 sm:px-6">
        {shelf.map((feed) => (
          <Link key={feed.id} href={`/feeds/${feed.id}`} className="press flex w-16 shrink-0 flex-col items-center gap-1.5">
            <span className="relative">
              <FeedAvatar feed={feed} />
              {unreadOf(feed.id) > 0 && <span className="absolute left-0 top-0 size-3 rounded-full bg-tint ring-2 ring-canvas" />}
            </span>
            <span className="w-full truncate text-center text-caption text-secondary">{feed.title}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
