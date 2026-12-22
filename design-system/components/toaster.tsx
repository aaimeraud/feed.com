"use client";

import { Toast } from "@base-ui/react/toast";
import { X } from "lucide-react";
import { Button } from "./button";
import { IconButton } from "./icon-button";

// Outside React, so any code can show a toast: toast.error("Couldn't save").
const manager = Toast.createToastManager();

export const toast = {
  /** Something finished or changed. `action` adds a button. */
  show: (title: string, action?: { label: string; onClick: () => void }) => {
    const id: string = manager.add({
      title,
      // A toast with a button stays longer: people need time to reach it.
      timeout: action ? 10_000 : 4_000,
      actionProps: action && {
        children: action.label,
        onClick: () => {
          manager.close(id);
          action.onClick();
        },
      },
    });
  },
  /** Something failed. Screen readers announce it at once. */
  error: (title: string) => {
    // Same id for the same message: repeated failures update one toast instead of piling up.
    manager.add({ id: title, title, type: "error", priority: "high" });
  },
};

/** Where toasts appear. Render it once, near the root. */
export function Toaster() {
  return (
    <Toast.Provider toastManager={manager}>
      <Toast.Portal>
        <Toast.Viewport className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[70] mx-auto flex max-w-sm flex-col gap-2 outline-none md:bottom-6">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((item) => (
    <Toast.Root key={item.id} toast={item} swipeDirection={["down", "right"]} className="toast glass rounded-[22px] text-label data-[limited]:hidden">
      <Toast.Content className="flex items-center gap-2 py-2 pl-4 pr-2">
        <Toast.Title className={`min-w-0 flex-1 py-1 text-subhead font-medium ${item.type === "error" ? "text-destructive" : ""}`} />
        {item.actionProps && <Toast.Action render={<Button variant="plain" className="shrink-0" />} />}
        <Toast.Close render={<IconButton icon={X} label="Dismiss" variant="plain" size="sm" />} />
      </Toast.Content>
    </Toast.Root>
  ));
}
