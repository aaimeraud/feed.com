import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";

const iconButtonClasses = cva("press grid shrink-0 place-items-center rounded-full", {
  variants: {
    /** glass: on the page · dark: on a picture · plain: inside a glass capsule (group several). */
    variant: { glass: "glass", dark: "glass-dark", plain: "" },
    size: { sm: "size-8", md: "size-10" },
    active: { true: "", false: "" },
  },
  // On a picture the icon stays white, active or not.
  compoundVariants: [
    { variant: ["glass", "plain"], active: true, className: "text-tint" },
    { variant: ["glass", "plain"], active: false, className: "text-label" },
  ],
  defaultVariants: { variant: "glass", size: "md", active: false },
});

type Props = Omit<ComponentPropsWithRef<"button">, "children"> &
  VariantProps<typeof iconButtonClasses> & {
    icon: LucideIcon;
    /** Required: an icon alone has no text, so this is what screen readers say (and the tooltip). */
    label: string;
    /** Fills the icon (a starred star). */
    filled?: boolean;
    /** Number of times the icon became active by a click: it pops each time this changes. 0 = no pop. */
    pop?: number;
  };

export function IconButton({ icon: Icon, label, variant, size, active, filled = false, pop = 0, className, type = "button", ...props }: Props) {
  return (
    <button type={type} aria-label={label} title={label} className={iconButtonClasses({ variant, size, active, className })} {...props}>
      {/* key on the icon only: remounting the button itself would lose keyboard focus. */}
      <Icon key={pop} className={cx(size === "sm" ? "size-4" : "size-[18px]", pop > 0 && "pop")} strokeWidth={2} fill={filled ? "currentColor" : "none"} />
    </button>
  );
}

/** Groups related icon buttons in one glass capsule, as in iOS toolbars. Use variant="plain" inside. */
export function IconButtonGroup({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("glass flex items-center rounded-full", className)}>{children}</div>;
}
