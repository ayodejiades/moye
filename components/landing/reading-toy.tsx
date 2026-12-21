"use client";

import { useEffect, useState } from "react";
import { useAccessibility } from "@/lib/accessibility-context";
import { TOY_SENTENCE } from "@/lib/moyo-lines";
import { speak, stop } from "@/lib/speak";
import { useLandingWorld } from "./landing-world";
import { ToyCard } from "./toy-card";

const WORDS = TOY_SENTENCE.split(" ");

/** One switch, this card only. Each setting has its own control in Comfort settings. */
export function ReadingToy({ onHear }: { onHear?: (word: string) => void }) {
  const { speechSpeed } = useAccessibility();
  const { tell } = useLandingWorld();
  const [style, setStyle] = useState<"standard" | "easier">("standard");
  const [spoken, setSpoken] = useState<number | null>(null);
  const easier = style === "easier";

  useEffect(() => () => stop(), []);

  /** Tapping a word is asking to hear it, so this speaks even while taps are silent. */
  const hear = (i: number) => {
    setSpoken(i);
    onHear?.(WORDS[i]);
    tell({ type: "heard", word: WORDS[i] });
    void speak(WORDS[i], { rate: speechSpeed });
  };

  return (
    <ToyCard
      id="toy-reading"
      tone="teal"
      title="Words that sit still."
      body="Tap a word to hear it."
      action={
        <button
          type="button"
          aria-pressed={easier}
          onClick={() => setStyle(easier ? "standard" : "easier")}
          className="btn-3d btn-3d-card min-w-40 max-w-full text-base"
        >
          {easier ? "Back to standard" : "Make it easier"}
        </button>
      }
    >
      <div className={`flex min-h-40 flex-1 flex-wrap content-center items-center gap-x-1 rounded-2xl p-4 sm:px-8 sm:py-6 transition-colors duration-200 ${easier ? "font-opendyslexic bg-[#FAF1D8]" : "bg-white"}`}>
        {WORDS.map((w, i) => (
          <button
            key={w}
            type="button"
            onClick={() => hear(i)}
            aria-label={`Hear the word ${w.replace(".", "")}`}
            style={easier ? { letterSpacing: "0.08em", marginRight: "0.35em", lineHeight: 1.9 } : undefined}
            className={`min-h-12 min-w-11 rounded-lg px-1 text-3xl sm:text-5xl lg:text-[2.6rem] font-semibold text-[var(--plum-900)] transition-colors duration-200 ${spoken === i ? "bg-[var(--plum-900)] !text-white" : "hover:bg-[var(--plum-100)]"}`}
          >
            {w}
          </button>
        ))}
      </div>
    </ToyCard>
  );
}
