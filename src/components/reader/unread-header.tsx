"use client";

import { Button } from "@/design-system";
import { useReader } from "./reader-provider";
import { ScreenTitle } from "./screen-title";

export function UnreadHeader() {
  const { unreadTotal, markAllRead } = useReader();
  return (
    <ScreenTitle
      title="Unread"
      trailing={
        unreadTotal > 0 && (
          <Button variant="plain" onClick={() => void markAllRead({})}>
            Mark All Read
          </Button>
        )
      }
    />
  );
}
