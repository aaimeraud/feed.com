"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "@/design-system";

/** Same delay as on the server, which ignores feeds fetched more recently (STALE_AFTER_MS). */
const EVERY_MS = 15 * 60 * 1000;
const ACTIVITY = ["pointerdown", "keydown", "wheel", "touchmove"];

/**
 * Looks for new articles when the app opens, and when the user comes back to it later.
 * The stored articles show at once; new ones join the list if the user has not touched
 * anything yet. Otherwise a toast offers them: a list must not move under someone's finger.
 */
export function useAutoRefresh(enabled: boolean) {
  const router = useRouter();

  useEffect(() => {
    if (!enabled) return;
    let lastCheck = 0;
    let stopped = false;

    async function check() {
      if (document.visibilityState === "hidden" || Date.now() - lastCheck < EVERY_MS) return;
      lastCheck = Date.now();
      let touched = window.scrollY > 0;
      const onActivity = () => (touched = true);
      ACTIVITY.forEach((type) => window.addEventListener(type, onActivity, { passive: true }));
      try {
        const response = await fetch("/api/refresh", { method: "POST" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const { newItems }: { newItems: number } = await response.json();
        if (stopped || newItems === 0) return;
        if (!touched) return router.refresh();
        toast.show(newItems === 1 ? "1 new article" : `${newItems} new articles`, {
          label: "Show",
          onClick: () => {
            window.scrollTo({ top: 0, behavior: "instant" });
            router.refresh();
          },
        });
      } catch (error) {
        // Not worth a message: the stored articles are still there, and it runs again later.
        console.warn("Looking for new articles failed:", error);
      } finally {
        ACTIVITY.forEach((type) => window.removeEventListener(type, onActivity));
      }
    }

    void check();
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", check);
    };
  }, [enabled, router]);
}
