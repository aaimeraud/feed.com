"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useState } from "react";
import { BackButton } from "./back-button";
import { cx } from "./cx";

type Props = {
  open: boolean;
  /** Called once the sheet is gone: set your `open` state to false here. */
  onClose: () => void;
  /** Accessible name of the sheet (the article title…). */
  label: string;
  backLabel?: string;
  /** Buttons on the right of the top bar (IconButtonGroup…). */
  actions?: React.ReactNode;
  /** Width of the content: md for text, lg when a picture sits beside it. */
  size?: "md" | "lg";
  /** Element that gets the focus once closed. By default, the one that had it before. */
  finalFocus?: () => HTMLElement | null;
  children: React.ReactNode;
};

/**
 * Full-screen sheet (reader, detail view). Enters in 300ms, exits in 200ms on Back;
 * Escape closes it at once, as keyboard actions don't animate.
 * Base UI keeps focus inside, locks the page scroll, and gives focus back on close.
 */
export function Sheet({ open, onClose, label, backLabel = "Back", actions, size = "md", finalFocus, children }: Props) {
  // The parent usually clears the content in onClose, so it must run after the exit, not before.
  const [closing, setClosing] = useState(false);

  return (
    <Dialog.Root
      open={open && !closing}
      onOpenChange={(next) => !next && setClosing(true)}
      onOpenChangeComplete={(isOpen) => {
        if (isOpen || !closing) return;
        setClosing(false);
        onClose();
      }}>
      <Dialog.Portal>
        <Dialog.Popup aria-label={label} finalFocus={finalFocus} className="sheet fixed inset-0 z-50 overflow-y-auto bg-canvas text-label outline-none">
          <div className="scroll-edge sticky top-0 z-10 flex items-center gap-2 px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <Dialog.Close render={<BackButton />}>{backLabel}</Dialog.Close>
            <div className="ml-auto flex items-center gap-2">{actions}</div>
          </div>
          <div className={cx("mx-auto px-5 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-4", size === "lg" ? "max-w-5xl" : "max-w-3xl")}>{children}</div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
