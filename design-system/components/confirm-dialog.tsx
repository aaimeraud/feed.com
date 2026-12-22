"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Button } from "./button";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** What will be lost, and what will not. */
  text: string;
  /** The verb itself ("Delete", "Unsubscribe"), never "OK". */
  confirmLabel: string;
  onConfirm: () => void;
};

/**
 * Asks before something that can't be undone. Unlike Dialog, a click outside does not
 * close it: the user must choose. Can open over a Dialog.
 */
export function ConfirmDialog({ open, onClose, title, text, confirmLabel, onConfirm }: Props) {
  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop forceRender className="backdrop fixed inset-0 z-[60] bg-black/20" />
        <AlertDialog.Viewport className="fixed inset-0 z-[60] grid place-items-center p-4">
          <AlertDialog.Popup className="dialog glass w-full max-w-xs rounded-[28px] p-5 text-center text-label outline-none">
            <AlertDialog.Title className="text-body font-semibold">{title}</AlertDialog.Title>
            <AlertDialog.Description className="mt-1 text-subhead text-label/70">{text}</AlertDialog.Description>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <AlertDialog.Close render={<Button variant="glass" className="px-3" />}>Cancel</AlertDialog.Close>
              <Button variant="destructive" className="px-3" onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
