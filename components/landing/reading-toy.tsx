"use client";

import { useEffect, useState } from "react";
import { useAccessibility } from "@/lib/accessibility-context";
import { retainUtterance } from "@/lib/multilingual-voice";
import { ToyCard } from "./toy-card";

const WORDS = "Moyin found five shiny stones by the quiet river.".split(" ");

/** One switch, this card only. Each setting has its own control in Comfort settings. */
export function ReadingToy() {
  const { speechSpeed } = useAccessibility();
  const [style, setStyle] = useState<"standard" | "easier">("standard");
  const [spoken, setSpoken] = useState<number | null>(null);
  const easier = style === "easier";

  useEffect(() => () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  /** Tapping a word is asking to hear it, so this speaks even while taps are silent. */
  const speak = (i: number) => {
    setSpoken(i);
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(WORDS[i]);
    retainUtterance(u);
    u.rate = speechSpeed;
    window.speechSynthesis.speak(u);
  };

  return (
    <ToyCard
      tone="teal"
      title="Words that sit still."
      body="Made with dyslexia in mind. Tap a word to hear it."
      action={
        <button
          type="button"
          aria-pressed={easier}
          onClick={() => setStyle(easier ? "standard" : "easier")}
          className="btn-3d btn-3d-card min-w-40 text-base"
        >
          {easier ? "Back to standard" : "Make it easier"}
        </button>
      }
    >
      <div className={`flex min-h-56 flex-1 flex-wrap content-center items-center gap-x-1 rounded-2xl p-4 sm:p-8 transition-colors duration-200 ${easier ? "font-opendyslexic bg-[#FAF1D8]" : "bg-white"}`}>
        {WORDS.map((w, i) => (
          <button
            key={w}
            type="button"
            onClick={() => speak(i)}
            aria-label={`Hear the word ${w.replace(".", "")}`}
            style={easier ? { letterSpacing: "0.08em", marginRight: "0.35em", lineHeight: 1.9 } : undefined}
            className={`min-h-12 min-w-11 rounded-lg px-1 text-3xl sm:text-5xl font-semibold text-[var(--plum-900)] transition-colors duration-200 ${spoken === i ? "bg-[var(--plum-900)] !text-white" : "hover:bg-[var(--plum-100)]"}`}
          >
            {w}
          </button>
        ))}
      </div>
    </ToyCard>
  );
}
