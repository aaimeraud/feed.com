"use client";

import { Field } from "@base-ui/react/field";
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

/** Error message under a form, read aloud when it appears. */
export function FieldError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="px-1 text-subhead text-destructive">
      {children}
    </p>
  );
}
