"use client";

import { useState } from "react";
import { DEFAULT_HONEY_CONFIG } from "@/lib/honey";
import { ProofSection } from "./section";

const { dailyCap: FULL, smallReward, goldenReward } = DEFAULT_HONEY_CONFIG;

export function HoneySection() {
  const [jar, setJar] = useState({ amount: 18, last: "none yet" });
  const full = jar.amount >= FULL;
  const add = (n: number, last: string) => setJar((j) => ({ amount: Math.min(FULL, j.amount + n), last }));

  return (
    <ProofSection
      demo="proof-honey-tab"
      title="The honey jar"
      body={`Lessons add up to ${FULL} honey a day. Saved honey has no limit and is never taken away for stopping.`}
      source="lib/honey.ts"
    >
      <div className="flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p role="status" className="text-2xl font-bold">
          {jar.amount} of {FULL} today. {full ? "Done for today." : `Last drop: ${jar.last}.`}
        </p>
        <div aria-hidden="true" className="h-4 overflow-hidden rounded-md bg-[var(--plum-100)]">
          <div className="h-full origin-left bg-[var(--honey-500)] transition-transform duration-200" style={{ transform: `scaleX(${jar.amount / FULL})` }} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={full} onClick={() => add(smallReward, "small")} className="btn-3d btn-3d-card text-base disabled:opacity-50">
            Small drop, {smallReward}
          </button>
          <button type="button" disabled={full} onClick={() => add(goldenReward, "golden")} className="btn-3d btn-3d-card text-base disabled:opacity-50">
            Golden drop, {goldenReward}
          </button>
          <button type="button" data-demo="proof-cap" onClick={() => setJar({ amount: FULL, last: "golden" })} className="btn-3d btn-3d-card text-base">
            Fill the jar
          </button>
          <button type="button" onClick={() => setJar({ amount: 10, last: "none yet" })} className="min-h-11 px-2 text-base font-semibold text-[var(--plum-700)] hover:underline">
            Reset
          </button>
        </div>
      </div>
    </ProofSection>
  );
}
