"use client";

import { useCallback, useEffect } from "react";
import { useAccessibility } from "@/lib/accessibility-context";
import { speak, speakWord, stop, useSpeech } from "@/lib/speak";

/** Read aloud for one screen. Calling toggle while speaking stops it. */
export function useReadAloud() {
  const { narrationLanguage, speechSpeed, wordHighlight, sayChoices } = useAccessibility();
  const speech = useSpeech();

  const reading = speech.state === "speaking" && !speech.tap;

  const toggle = useCallback(
    (lines: string | string[]) => {
      if (reading) return stop();
      void speak(lines, { language: narrationLanguage, rate: speechSpeed, follow: wordHighlight });
    },
    [reading, narrationLanguage, speechSpeed, wordHighlight],
  );

  /** A choice, as it is picked. Choices are in English in every language. */
  const sayChoice = useCallback(
    (text: string) => {
      if (sayChoices) void speak(text, { rate: speechSpeed, tapped: true });
      else stop();
    },
    [sayChoices, speechSpeed],
  );

  const sayWord = useCallback(
    (line: string, start: number) => void speakWord(line, start, { language: narrationLanguage, rate: speechSpeed }),
    [narrationLanguage, speechSpeed],
  );

  // Leaving mid sentence stops the voice.
  useEffect(() => stop, []);

  return { speech, reading, toggle, sayChoice, sayWord, stop };
}
