"use client";

import { useCallback, useEffect } from "react";
import { useAccessibility } from "@/lib/accessibility-context";
import { speak, stop, useSpeech } from "@/lib/speak";

/** Read aloud for one screen. Calling toggle while speaking stops it. */
export function useReadAloud() {
  const { narrationLanguage, speechSpeed, wordHighlight } = useAccessibility();
  const speech = useSpeech();

  const toggle = useCallback(
    (lines: string | string[]) => {
      if (speech.state === "speaking") return stop();
      void speak(lines, { language: narrationLanguage, rate: speechSpeed, follow: wordHighlight });
    },
    [speech.state, narrationLanguage, speechSpeed, wordHighlight],
  );

  // Leaving mid sentence stops the voice.
  useEffect(() => stop, []);

  return { speech, toggle, stop };
}
