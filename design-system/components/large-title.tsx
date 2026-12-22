/** Screen title, iOS "large title" style, with an optional line above and actions on the right. */
export function LargeTitle({ eyebrow, title, trailing }: { eyebrow?: string; title: string; trailing?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 pb-4 pt-6">
      <div className="min-w-0">
        {eyebrow && <p className="text-footnote font-semibold uppercase text-secondary">{eyebrow}</p>}
        <h1 className="truncate text-large-title font-bold text-label">{title}</h1>
      </div>
      {trailing && <div className="flex shrink-0 items-center gap-2 pb-1">{trailing}</div>}
    </div>
  );
}

/** Section heading that stays on top while its section scrolls (blurred like iOS, see .scroll-edge). */
export function StickyHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="scroll-edge sticky top-0 z-10 -mx-4 px-4 pb-3 pt-2.5 text-title font-bold tracking-tight text-label sm:-mx-6 sm:px-6">{children}</h2>;
}
