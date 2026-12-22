import { RRSS_PATH, RRSS_TIGHT_VIEWBOX } from "./rrss-path";

// The app icon from Icon Composer (rrss-assets): red in light mode, black in dark mode.
export function AppIcon({ className = "size-16" }: { className?: string }) {
  return (
    <picture className={`block shrink-0 drop-shadow-lg ${className}`}>
      <source srcSet="/icons/rrss-dark-256.png" media="(prefers-color-scheme: dark)" />
      <img src="/icons/rrss-light-256.png" alt="" className="size-full" />
    </picture>
  );
}

// The logotype alone, inheriting the text colour (use it as a wordmark).
export function Logotype({ className = "h-8" }: { className?: string }) {
  return (
    <svg viewBox={RRSS_TIGHT_VIEWBOX} className={className} role="img" aria-label="RRSS">
      <path d={RRSS_PATH} fill="currentColor" />
    </svg>
  );
}
