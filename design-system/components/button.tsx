import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

/**
 * Classes of a button, to style something that is not a <button> (a Next <Link>, an <a>):
 * <Link href="/signup" className={buttonClasses({ variant: "primary", size: "lg" })}>Get Started</Link>
 */
export const buttonClasses = cva(
  "press inline-flex items-center justify-center gap-2 rounded-full font-semibold disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "glass-tint",
        glass: "glass text-tint",
        plain: "text-tint",
        destructive: "glass text-destructive",
        "plain-destructive": "text-destructive",
      },
      size: {
        md: "px-5 py-2.5 text-subhead",
        lg: "w-full px-6 py-3.5 text-body",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Variants = VariantProps<typeof buttonClasses>;
export type ButtonVariant = NonNullable<Variants["variant"]>;
export type ButtonSize = NonNullable<Variants["size"]>;

export function Button({ variant, size, className, type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & Variants) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}
