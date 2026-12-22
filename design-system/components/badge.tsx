import { cx } from "./cx";

/** Red count bubble. Shows 99+ above 99, nothing at 0. */
export function CountBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return <span className={cx("min-w-4 rounded-full bg-[#ff3b30] px-1 text-center text-[11px] font-semibold leading-4 text-white", className)}>{count > 99 ? "99+" : count}</span>;
}

/** Keyboard key. */
export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded-md bg-fill px-1.5 py-0.5 font-sans text-footnote text-secondary">{children}</kbd>;
}

/** Small round dot that fades out instead of disappearing (keep it mounted, toggle `visible`). */
export function Dot({ visible = true, className }: { visible?: boolean; className?: string }) {
  return <span aria-hidden className={cx("size-2 shrink-0 rounded-full bg-tint transition-[opacity,transform] duration-200 ease-out", !visible && "scale-50 opacity-0", className)} />;
}
