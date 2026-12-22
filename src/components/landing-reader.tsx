"use client";

import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { ArticleSheet } from "@/components/reader/article-sheet";
import { kindIcon } from "@/components/reader/feed-avatar";
import { useOpenItem } from "@/components/reader/use-item-list";
import { usePlayer } from "@/components/reader/use-player";
import { buttonClasses, IconButton, MediaCard, Toaster, useInputModality } from "@/design-system";
import { age, formatDuration } from "@/lib/reader/dates";
import type { LandingFeed } from "@/lib/reader/landing";

type Props = { feeds: LandingFeed[]; initialItemId: string | null; now: string };

/** The example feeds of the landing page, readable without an account, then the invitation to sign up. */
export function LandingReader({ feeds, initialItemId, now }: Props) {
  useInputModality();
  const items = feeds.flatMap((f) => f.items);
  const player = usePlayer();
  const opened = useOpenItem(items, items.find((i) => i.id === initialItemId) ?? null);
  const feedOf = (feedId: string) => feeds.find((f) => f.feed.id === feedId)?.feed;

  return (
    // Solid band: no text lies over the posters.
    <div className="bg-canvas px-5 pb-[max(4rem,env(safe-area-inset-bottom))] pt-6">
      <div className="mx-auto max-w-4xl space-y-12">
        {feeds.map(({ feed, about, items }) => (
          <section key={feed.id}>
            <h2 className="text-[22px] font-bold tracking-tight text-label">{feed.title}</h2>
            <p className="text-subhead text-secondary">{about}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {items.map((item, i) => {
                const playing = player.playingId === item.id;
                return (
                  // Phones show the first two only, to keep the page short.
                  <div key={item.id} className={i >= 2 ? "max-sm:hidden" : undefined}>
                    <MediaCard
                      title={item.title}
                      meta={[age(item.publishedAt, now), item.durationSeconds && formatDuration(item.durationSeconds)].filter(Boolean).join(" · ")}
                      image={item.imageUrl}
                      fallbackIcon={kindIcon[feed.platform.kind]}
                      onClick={() => opened.open(item)}
                      actions={item.audioUrl && <IconButton variant="dark" size="sm" filled icon={playing ? Pause : Play} label={playing ? "Pause" : "Play"} onClick={() => void player.toggle(item)} />}
                    />
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        <section className="pt-4 text-center">
          <h2 className="text-[28px] font-bold tracking-tight text-label">Make it yours</h2>
          <p className="mx-auto mt-2 max-w-md text-body text-secondary">Create a free account to follow the sites you love and pick up where you left off.</p>
          {/* The button fills its container: keep it as narrow as the ones of the top panel. */}
          <div className="mx-auto mt-6 flex max-w-xs flex-col">
            <Link href="/signup" className={buttonClasses({ size: "lg" })}>
              Create Your Account
            </Link>
          </div>
        </section>
      </div>

      <ArticleSheet item={opened.item} feedOf={feedOf} player={player} now={now} onClose={opened.close} />
      <Toaster />
    </div>
  );
}
