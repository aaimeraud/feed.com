"use client";

import type { LucideIcon } from "lucide-react";
import { Newspaper } from "lucide-react";
import { Dot } from "./badge";
import { cx } from "./cx";

type Props = {
  title: string;
  /** Small line above the title (source, author). */
  eyebrow?: string;
  /** Line under the title (date, duration). */
  meta?: string;
  image?: string | null;
  /** Shown in place of the picture when there is none. */
  fallbackIcon?: LucideIcon;
  unread?: boolean;
  onClick?: () => void;
  /** Buttons over the picture, top right (use IconButton variant="dark" size="sm"). */
  actions?: React.ReactNode;
  /** Position in the list: plays the staggered entrance. Leave out for no entrance. */
  index?: number;
  selected?: boolean;
};

/** Card with a 4:5 picture and a fixed two-line title, so every card in a grid has the same height. */
export function MediaCard({ title, eyebrow, meta, image, fallbackIcon: Icon = Newspaper, unread = false, onClick, actions, index, selected = false }: Props) {
  return (
    <article
      style={index === undefined ? undefined : ({ "--i": index } as React.CSSProperties)}
      className={cx(
        "press-card group relative flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-[0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-none",
        index !== undefined && "enter-rise",
        // The card clips its content, so the button's own focus outline would be cut: draw it on the card.
        "has-[>button:focus-visible]:ring-2 has-[>button:focus-visible]:ring-tint has-[>button:focus-visible]:ring-offset-2 has-[>button:focus-visible]:ring-offset-canvas",
        selected && "ring-2 ring-tint ring-offset-2 ring-offset-canvas",
      )}>
      <button type="button" onClick={onClick} className="flex flex-1 flex-col text-left outline-none" aria-label={unread ? `Unread: ${title}` : title}>
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-fill">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element -- plain <img> so the kit works outside Next.js too
            <img src={image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
          ) : (
            <div className="flex size-full flex-col justify-between p-4">
              <Icon className="size-5 text-secondary" />
              <p className="line-clamp-5 text-subhead font-semibold leading-snug text-label">{title}</p>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-3">
          {eyebrow && (
            <p className="flex items-center gap-1.5 text-caption font-medium text-secondary">
              <Dot visible={unread} />
              <span className="truncate">{eyebrow}</span>
            </p>
          )}
          <h3 className={cx("mt-0.5 line-clamp-2 min-h-[2.5em] text-subhead font-semibold leading-[1.25] text-label transition-opacity duration-200", !unread && "opacity-50")}>{title}</h3>
          {meta && <p className="mt-1 text-caption text-secondary">{meta}</p>}
        </div>
      </button>
      {actions && <div className="absolute right-2 top-2 flex gap-1.5">{actions}</div>}
    </article>
  );
}

/** Responsive grid for MediaCards: 2 columns on phones up to 5 on wide screens. */
export function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{children}</div>;
}
