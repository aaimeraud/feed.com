"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { Button, cx, FieldError, toast } from "@/design-system";
import { followSuggestionsAction } from "@/lib/reader/actions";
import { SUGGESTED_FEEDS } from "@/lib/reader/suggestions";
import { AddFeedDialog } from "./feed-dialogs";
import { kindIcon } from "./feed-avatar";
import { ScreenTitle } from "./screen-title";
import { useSubmit } from "./use-submit";

/** First screen of an account that follows nothing yet. */
export function Welcome() {
  const [chosen, setChosen] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const { error, pending, submit } = useSubmit();

  const toggle = (url: string) => setChosen((all) => (all.includes(url) ? all.filter((u) => u !== url) : [...all, url]));

  async function follow() {
    // Once it works, the server sends the Today screen in place of this one.
    const followed = await submit(() => followSuggestionsAction({ urls: chosen }));
    if (followed && followed.data.failed > 0) toast.error("Some feeds couldn't be reached. Add them later from the Library.");
  }

  return (
    <div className="mx-auto max-w-2xl">
      <ScreenTitle title="Welcome" />
      <p className="text-body text-secondary">Choose a few feeds to start with, or add the sites you already read.</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {SUGGESTED_FEEDS.map((feed) => {
          const Icon = kindIcon[feed.kind];
          const selected = chosen.includes(feed.url);
          return (
            <li key={feed.url}>
              <button
                type="button"
                aria-pressed={selected}
                disabled={pending}
                onClick={() => toggle(feed.url)}
                className={cx("press-card flex w-full items-center gap-3 rounded-2xl bg-card p-4 text-left ring-2 ring-inset transition-shadow duration-200", selected ? "ring-tint" : "ring-transparent")}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-fill text-secondary">
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-semibold text-label">{feed.title}</span>
                  <span className="block truncate text-footnote text-secondary">{feed.about}</span>
                </span>
                {selected ? <Check className="size-5 text-tint" strokeWidth={2.5} /> : <Plus className="size-5 text-secondary" />}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mx-auto mt-6 flex max-w-sm flex-col items-center gap-3">
        <FieldError>{error}</FieldError>
        <Button size="lg" disabled={pending || chosen.length === 0} onClick={() => void follow()}>
          {pending ? "Getting the articles…" : chosen.length === 0 ? "Follow" : `Follow ${chosen.length} ${chosen.length === 1 ? "Feed" : "Feeds"}`}
        </Button>
        <Button variant="plain" disabled={pending} onClick={() => setAdding(true)}>
          Add Another Site
        </Button>
      </div>
      <AddFeedDialog open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
