import { cva, type VariantProps } from "class-variance-authority";

const glassPanelClasses = cva("glass materialize w-full rounded-[36px]", {
  variants: {
    size: { sm: "max-w-sm px-6 py-8 sm:px-8", md: "max-w-md p-8 sm:p-10" },
  },
  defaultVariants: { size: "md" },
});

/** Large glass panel (landing, sign-in), arriving with the "materialize" entrance. */
export function GlassPanel({ children, size, className }: VariantProps<typeof glassPanelClasses> & { children: React.ReactNode; className?: string }) {
  return <section className={glassPanelClasses({ size, className })}>{children}</section>;
}
