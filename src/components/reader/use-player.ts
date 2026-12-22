"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "@/design-system";
import type { ReaderItem } from "@/lib/reader/view";

/** One shared <audio> element: starting a track stops the previous one. */
export function usePlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => () => audio.current?.pause(), []);

  const toggle = async (item: ReaderItem) => {
    if (!item.audioUrl) return;
    audio.current ??= new Audio();
    const element = audio.current;
    if (playingId === item.id) {
      element.pause();
      setPlayingId(null);
      return;
    }
    // Same track as before: resume where it stopped instead of starting again.
    if (element.src !== item.audioUrl) element.src = item.audioUrl;
    element.onended = () => setPlayingId(null);
    setPlayingId(item.id);
    try {
      await element.play();
    } catch (error) {
      // Another track was started before this one loaded: nothing went wrong.
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Playback failed:", error);
      setPlayingId(null);
      toast.error("This track can't be played.");
    }
  };

  return { playingId, toggle };
}
