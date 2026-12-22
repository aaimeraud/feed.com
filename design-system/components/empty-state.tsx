import type { LucideIcon } from "lucide-react";

/** What a list shows when it has nothing: an icon, a title and one helpful sentence. */
export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center py-24 text-center">
      <Icon className="size-10 text-secondary" strokeWidth={1.5} />
      <p className="mt-4 text-title font-semibold text-label">{title}</p>
      <p className="mt-1 max-w-xs text-subhead text-secondary">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
