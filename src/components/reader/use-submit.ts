"use client";

import { useState } from "react";
import type { ActionResult } from "@/lib/reader/result";

/** Runs a form's Server Action: `pending` disables the button, `error` is shown under the fields. */
export function useSubmit() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  /** Resolves to the action's data wrapped in an object, or null if it failed. */
  async function submit<T>(action: () => Promise<ActionResult<T>>): Promise<{ data: T } | null> {
    setError(null);
    setPending(true);
    try {
      const result = await action();
      if (result.ok) return { data: result.data };
      setError(result.error);
    } catch (cause) {
      console.error("Submitting failed:", cause);
      setError("Couldn't save. Check your connection.");
    } finally {
      setPending(false);
    }
    return null;
  }

  return { error, pending, submit };
}
