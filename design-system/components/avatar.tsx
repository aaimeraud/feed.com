import { cx } from "./cx";

/** Letter avatar: first letter or digit of the name, so "@keith" shows "K". Fills its parent. */
export function Monogram({ name }: { name: string }) {
  const letter = name.match(/[\p{L}\p{N}]/u)?.[0]?.toUpperCase() ?? "?";
  return (
    // @container lets .monogram size the letter from this circle's width (see styles.css).
    <span aria-hidden className="@container grid size-full place-items-center rounded-full bg-fill text-secondary">
      <span className="monogram">{letter}</span>
    </span>
  );
}

type AvatarProps = {
  name: string;
  src?: string | null;
  /** Tailwind size class: size-6 … size-40. */
  size?: string;
  /** Small glyph in the corner (an icon), sized to about a third of the avatar. */
  badge?: React.ReactNode;
  className?: string;
};

export function Avatar({ name, src, size = "size-14", badge, className }: AvatarProps) {
  return (
    <span className={cx("relative block shrink-0 rounded-full", size, className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> so the kit works outside Next.js too */}
      {src ? <img src={src} alt="" loading="lazy" className="size-full rounded-full object-cover" /> : <Monogram name={name} />}
      {badge && (
        <span className="absolute bottom-0 right-0 grid size-[32%] max-h-8 max-w-8 place-items-center rounded-full bg-card text-secondary ring-2 ring-canvas [&>svg]:size-[58%]">
          {badge}
        </span>
      )}
    </span>
  );
}
