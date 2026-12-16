"use client";

import { useCallback, useEffect, useState } from "react";
import { useAccessibility } from "@/lib/accessibility-context";
import { speakMultilingualText } from "@/lib/multilingual-voice";

export type Speech = { state: "quiet" } | { state: "speaking"; word: { start: number; end: number } | null };

/** Reads text aloud, tracking the word being said. Calling again while speaking stops it. */
export function useReadAloud() {
  const { narrationLanguage, speechSpeed, wordHighlight } = useAccessibility();
  const [speech, setSpeech] = useState<Speech>({ state: "quiet" });
  const speaking = speech.state === "speaking";

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setSpeech({ state: "quiet" });
  }, []);

  const toggle = useCallback(
    (text: string) => {
      if (speaking) return stop();
      setSpeech({ state: "speaking", word: null });
      const quiet = () => setSpeech({ state: "quiet" });
      speakMultilingualText(text, narrationLanguage, speechSpeed, {
        onWordBoundary: (start, len) => {
          if (wordHighlight) setSpeech({ state: "speaking", word: { start, end: start + len } });
        },
        onEnd: quiet,
        onError: quiet,
      });
    },
    [speaking, stop, narrationLanguage, speechSpeed, wordHighlight],
  );

  // Leaving mid sentence stops the voice.
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  return { speech, toggle, stop };
}
