import { Rss } from "lucide-react";

// Same artwork as the generated home-screen icon (src/app/app-icon), with the iOS squircle-ish radius.
export function AppIcon({ className = "size-16" }: { className?: string }) {
  return (
    <span className={`grid place-items-center rounded-[22%] bg-[#1c1c1e] text-white shadow-lg ring-1 ring-white/10 ${className}`}>
      <Rss className="size-1/2" strokeWidth={2.4} />
    </span>
  );
}
