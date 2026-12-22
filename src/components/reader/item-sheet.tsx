"use client";

import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { IconButton, IconButtonGroup } from "@/design-system";
import type { ReaderItem } from "@/lib/reader/view";
import { ArticleSheet } from "./article-sheet";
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

export function ItemSheet({ item, now, onClose, onMove, finalFocus }: Props) {
  const reader = useReader();

  return (
    <ArticleSheet
      item={item}
      feedOf={reader.feed}
      feedHref={(feedId) => `/feeds/${feedId}`}
      player={reader.player}
      now={now}
      onClose={onClose}
      finalFocus={finalFocus}
      actions={(shown) => {
        const read = reader.isRead(shown);
        return (
          <>
            <IconButtonGroup>
              <IconButton variant="plain" icon={ChevronUp} label="Previous (k)" onClick={() => onMove(-1)} />
              <IconButton variant="plain" icon={ChevronDown} label="Next (j)" onClick={() => onMove(1)} />
            </IconButtonGroup>
            <IconButtonGroup>
              {/* key: the pop belongs to one article, not to the next one opened */}
              <StarButton key={shown.id} item={shown} variant="plain" />
              <IconButton variant="plain" icon={Check} label={read ? "Mark unread (m)" : "Mark read (m)"} active={read} onClick={() => void reader.setRead(shown, !read)} />
            </IconButtonGroup>
          </>
        );
      }}
    />
  );
}
