import { ChevronLeft } from "lucide-react";
import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";

/** Glass "‹ Back" pill, top left of a detail screen. Name the screen it goes back to when you can ("Library"). */
export function BackButton({ children = "Back", className, type = "button", ...props }: ComponentPropsWithRef<"button">) {
  return (
    <button type={type} className={cx("press glass flex h-10 items-center rounded-full pl-1.5 pr-4 text-body font-medium text-label", className)} {...props}>
      <ChevronLeft className="size-6" strokeWidth={2.25} /> {children}
    </button>
  );
}
