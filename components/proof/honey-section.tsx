"use client";

import { useState } from "react";
import { DEFAULT_HONEY_CONFIG } from "@/lib/honey";
import { ProofSection } from "./section";

const { dailyCap: FULL, smallReward, goldenReward } = DEFAULT_HONEY_CONFIG;

export function HoneySection() {
  const [amount, setAmount] = useState(18);
  const full = amount >= FULL;
  const add = (n: number) => setAmount((a) => Math.min(FULL, a + n));

  return (
    <ProofSection
      demo="proof-honey-tab"
      title="The honey jar"
      body={`Up to ${FULL} honey a day. Stopping never takes any away.`}
      source="lib/honey.ts"
    >
      <div className="flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <p role="status" className="text-2xl font-bold">
          {amount} of {FULL} today.{full && " Done for today."}
        </p>
        <div aria-hidden="true" className="h-4 overflow-hidden rounded-md bg-[var(--plum-100)]">
          <div className="h-full origin-left bg-[var(--honey-500)] transition-transform duration-200" style={{ transform: `scaleX(${amount / FULL})` }} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={full} onClick={() => add(smallReward)} className="btn-3d btn-3d-card text-base disabled:opacity-50">
            Small drop, {smallReward}
          </button>
          <button type="button" disabled={full} onClick={() => add(goldenReward)} className="btn-3d btn-3d-card text-base disabled:opacity-50">
            Golden drop, {goldenReward}
          </button>
          <button type="button" data-demo="proof-cap" onClick={() => setAmount(FULL)} className="btn-3d btn-3d-card text-base">
            Fill the jar
          </button>
          <button type="button" onClick={() => setAmount(10)} className="min-h-11 px-2 text-base font-semibold text-[var(--plum-700)] hover:underline">
            Reset
          </button>
        </div>
      </div>
    </ProofSection>
  );
}
