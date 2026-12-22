"use client";

import type { LucideIcon } from "lucide-react";
import { CountBadge } from "./badge";
import { cx } from "./cx";

export type TabItem<T extends string> = { id: T; label: string; icon: LucideIcon; badge?: number; /** Fills the icon when selected. */ filled?: boolean };

/**
 * Floating glass tab bar: at the bottom on phones, at the top from md (768px).
 * Tabs have equal widths, so the selection pill slides by its own width.
 */
export function TabBar<T extends string>({ items, value, onChange, className }: { items: TabItem<T>[]; value: T; onChange: (id: T) => void; className?: string }) {
  const index = Math.max(0, items.findIndex((t) => t.id === value));
  return (
    <nav
      aria-label="Main"
      className={cx(
        "glass fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-full p-1 md:inset-x-auto md:bottom-auto md:left-1/2 md:top-4 md:-translate-x-1/2",
        className,
      )}>
      <ul className="relative flex">
        <span aria-hidden className="tab-pill absolute inset-y-0 left-0 rounded-full bg-selected" style={{ width: `${100 / items.length}%`, transform: `translateX(${index * 100}%)` }} />
        {items.map(({ id, label, icon: Icon, badge, filled }) => {
          const active = id === value;
          return (
            <li key={id} className="relative flex-1 md:w-36 md:flex-none">
              <button
                type="button"
                onClick={() => onChange(id)}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "press relative flex w-full flex-col items-center gap-0.5 rounded-full py-1.5 text-tab font-semibold md:flex-row md:justify-center md:gap-1.5 md:text-[14px]",
                  active ? "text-tint" : "text-label",
                )}>
                <Icon className="size-6 md:size-4" strokeWidth={active ? 2.25 : 1.75} fill={active && filled ? "currentColor" : "none"} />
                {label}
                {!!badge && <CountBadge count={badge} className="absolute left-1/2 top-0.5 ml-2 md:static md:ml-0" />}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
