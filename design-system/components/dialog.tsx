"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { IconButton } from "./icon-button";

/**
 * Centred glass dialog over a dimmed page. Closes on the X, a click outside or Escape.
 * Base UI keeps focus inside, locks the page scroll, and gives focus back on close.
 */
export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  return (
    <BaseDialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="backdrop fixed inset-0 z-[60] bg-black/20" />
        <BaseDialog.Viewport className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto p-4">
          <BaseDialog.Popup className="dialog glass w-full max-w-sm rounded-[28px] p-5 text-label outline-none">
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
