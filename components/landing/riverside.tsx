"use client";

import { useState } from "react";
import { Reveal } from "@/components/reveal";
import { QuietRiver } from "./lands";
import { ReadingToy } from "./reading-toy";

const STONE_WORDS = ["five", "shiny", "stones."];

/** The reading card on the river bank it describes. Tap "five", "shiny" or "stones" and the stones answer. */
export function Riverside({ className }: { className: string }) {
  const [shine, setShine] = useState(0);
  return (
    <>
      <div className="bg-[var(--land-golden)] flow-root transition-colors duration-300">
        <div className={className}>
          <Reveal className="min-w-0">
            <ReadingToy onHear={(word) => STONE_WORDS.includes(word) && setShine((n) => n + 1)} />
          </Reveal>
        </div>
      </div>
      <QuietRiver shine={shine} />
    </>
  );
}
