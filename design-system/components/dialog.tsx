"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { useRef } from "react";
import { IconButton } from "./icon-button";

/**
 * Glass dialog over a dimmed page: centred, or near the top on phones to leave room for the keyboard. Closes on the X, a click outside or Escape.
 * Base UI keeps focus inside, locks the page scroll, and gives focus back on close.
 * To start on a field, give it `data-autofocus`. React's own autoFocus runs too early: the
 * dialog would then not know where the focus was, and could not give it back.
 */
export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const popup = useRef<HTMLDivElement>(null);
  return (
    <BaseDialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="backdrop fixed inset-0 z-[60] bg-black/20" />
        <BaseDialog.Viewport className="fixed inset-0 z-[60] grid items-start justify-items-center overflow-y-auto p-4 pt-[14vh] sm:items-center sm:pt-4">
          <BaseDialog.Popup
            ref={popup}
            initialFocus={() => popup.current?.querySelector<HTMLElement>("[data-autofocus]") ?? true}
            className="dialog glass w-full max-w-sm rounded-[28px] p-5 text-label outline-none">
            <div className="flex items-center justify-between gap-4">
              <BaseDialog.Title className="text-body font-semibold">{title}</BaseDialog.Title>
              {/* Touch screen readers have no Escape key: they need a real close button. */}
              <BaseDialog.Close render={<IconButton icon={X} label="Close" variant="plain" size="sm" className="bg-fill" />} />
            </div>
            <div className="mt-3">{children}</div>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
