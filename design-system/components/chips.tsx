"use client";

import { cx } from "./cx";

/** Row of filter pills (folders, categories). Scrolls sideways on small screens. */
export function Chips<T extends string>({ items, value, onChange, label }: { items: { id: T; label: string }[]; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="glass inline-flex max-w-full gap-1 overflow-x-auto rounded-full p-1 [scrollbar-width:none]">
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={cx("press shrink-0 rounded-full px-4 py-1.5 text-footnote font-semibold", active ? "bg-selected text-tint" : "text-label")}>
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
