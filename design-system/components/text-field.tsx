"use client";

import { Field } from "@base-ui/react/field";
import { ChevronsUpDown } from "lucide-react";
import type { ComponentProps } from "react";

/** iOS inset group of fields: one rounded block, thin lines between fields. */
export function FieldGroup({ children }: { children: React.ReactNode }) {
  return <div className="divide-y divide-separator overflow-hidden rounded-2xl bg-card/70 dark:bg-white/10">{children}</div>;
}

/** Text field for a FieldGroup. The label is for screen readers; the placeholder shows it, so it is darker than iOS's own grey. */
export function TextField({ label, name, disabled, ...props }: Omit<ComponentProps<typeof Field.Control>, "className"> & { label: string }) {
  return (
    <Field.Root name={name} disabled={disabled}>
      <Field.Label className="sr-only">{label}</Field.Label>
      <Field.Control placeholder={label} className="w-full bg-transparent px-4 py-3.5 text-body text-label outline-none placeholder:text-label/60" {...props} />
    </Field.Root>
  );
}

/** Choice in a FieldGroup. A native <select>: phones show their own picker. The label stays visible, as the value alone would say little. */
export function SelectField({ label, name, children, ...props }: Omit<ComponentProps<"select">, "className"> & { label: string }) {
  return (
    <label className="flex items-center gap-3 px-4 py-3.5 text-body text-label">
      <span className="shrink-0">{label}</span>
      <span className="relative ml-auto flex min-w-0 items-center text-label/60">
        <select name={name} className="min-w-0 appearance-none truncate bg-transparent pr-6 text-right" {...props}>
          {children}
        </select>
        <ChevronsUpDown className="pointer-events-none absolute right-0 size-4" />
      </span>
    </label>
  );
}

/** Error message under a form, read aloud when it appears. */
export function FieldError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="px-1 text-subhead text-destructive">
      {children}
    </p>
  );
}
