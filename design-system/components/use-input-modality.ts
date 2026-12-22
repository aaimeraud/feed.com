"use client";

import { useEffect } from "react";

/**
 * Writes how the last action was made on <html data-input="keyboard|pointer">.
 * styles.css uses it to skip motion on keyboard-triggered changes: keyboard users act fast and often.
 * Call it once, in your root client component.
 */
export function useInputModality() {
  useEffect(() => {
    const root = document.documentElement;
    const onKey = () => (root.dataset.input = "keyboard");
    const onPointer = () => (root.dataset.input = "pointer");
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointer, true);
      delete root.dataset.input;
    };
  }, []);
}
