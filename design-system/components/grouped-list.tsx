import { cx } from "./cx";

/** iOS "inset grouped" list: a rounded card of rows with an optional small header, and a button beside it (`action`). */
export function GroupedList({ header, action, footer, children }: { header?: string; action?: React.ReactNode; footer?: string; children: React.ReactNode }) {
  return (
    <section className="pt-6">
      {header && (
        <div className="flex items-end justify-between gap-4 px-4 pb-1.5 text-footnote">
          <h2 className="truncate uppercase text-secondary">{header}</h2>
          {action}
        </div>
      )}
      <ul className="divide-y divide-separator overflow-hidden rounded-xl bg-card">{children}</ul>
      {footer && <p className="px-4 pt-1.5 text-footnote text-secondary">{footer}</p>}
    </section>
  );
}

type RowProps = {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: () => void;
  /** Blue title, for actions ("Add a feed"). */
  tint?: boolean;
  destructive?: boolean;
  /** Grey title, for a row that only says the list is empty. */
  muted?: boolean;
};

/** One row of a GroupedList. Clickable when onClick is set. */
export function ListRow({ title, subtitle, leading, trailing, onClick, tint = false, destructive = false, muted = false }: RowProps) {
  const content = (
    <>
      {leading}
      <span className="min-w-0 flex-1">
        <span className={cx("block truncate text-body", destructive ? "text-destructive" : tint ? "text-tint" : muted ? "text-secondary" : "text-label")}>{title}</span>
        {subtitle && <span className="block truncate text-footnote text-secondary">{subtitle}</span>}
      </span>
      {trailing}
    </>
  );
  const layout = "flex w-full items-center gap-3 px-4 py-2.5 text-left";
  return (
    <li>
      {onClick ? (
        <button type="button" onClick={onClick} className={cx(layout, "transition-colors duration-200 -outline-offset-2 active:bg-highlight")}>
          {content}
        </button>
      ) : (
        <div className={layout}>{content}</div>
      )}
    </li>
  );
}
