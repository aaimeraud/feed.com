"use client";

import { useEffect, useEffectEvent, useRef } from "react";

/** Shown in the help dialog. Enter and Escape are the browser's own: they need no code here. */
export const SHORTCUTS: [keys: string, label: string][] = [
  ["j / k", "Next / previous article"],
  ["g g / G", "First / last article"],
  ["o / Enter", "Open"],
  ["q / Esc", "Close"],
  ["s", "Star"],
  ["m", "Mark read / unread"],
  ["A", "Mark all as read"],
  ["p", "Play / pause"],
  ["?", "Show this help"],
];

export type ShortcutActions = {
  move: (step: 1 | -1) => void;
  jump: (to: "first" | "last") => void;
  open: () => void;
  close: () => void;
  star: () => void;
  toggleRead: () => void;
  markAllRead: () => void;
  play: () => void;
  help: () => void;
};

/** Vim-style shortcuts. `enabled` is false while another dialog (a form) is open. */
export function useShortcuts(actions: ShortcutActions, enabled: () => boolean) {
  const lastG = useRef(0);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable]")) return;
    if (!enabled()) return;

    const run: Record<string, () => void> = {
      j: () => actions.move(1),
      k: () => actions.move(-1),
      g: () => {
        // "gg": two presses within half a second.
        if (e.timeStamp - lastG.current < 500) actions.jump("first");
        lastG.current = e.timeStamp;
      },
      G: () => actions.jump("last"),
      o: actions.open,
      q: actions.close,
      s: actions.star,
      m: actions.toggleRead,
      A: actions.markAllRead,
      p: actions.play,
      "?": actions.help,
    };
    // Some keyboards report "?" as Shift + "/".
    const action = run[e.key === "/" && e.shiftKey ? "?" : e.key];
    if (!action) return;
    e.preventDefault();
    action();
  });

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
