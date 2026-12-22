"use client";

import { useState } from "react";
import { calculateStreakUpdate } from "@/lib/streak";
import { ProofSection } from "./section";

const start = { sparkCount: 3, freezes: 0, restTokens: 0, lastActiveDate: "2026-10-01", message: "" };

const SCENARIOS = [
  { id: "same", label: "Same day again", result: calculateStreakUpdate(start, "2026-10-01") },
  { id: "next", label: "Back the next day", result: calculateStreakUpdate(start, "2026-10-02") },
  { id: "break", label: "Back after a month", result: calculateStreakUpdate(start, "2026-11-01") },
];

export function SparkSection() {
  const [chosen, setChosen] = useState(SCENARIOS[0].id);
  const { result } = SCENARIOS.find((s) => s.id === chosen) ?? SCENARIOS[0];

  return (
    <ProofSection
      title="Days of practice"
      body="Starts at 3 here. A day off never takes one away."
      source="lib/streak.ts"
    >
      <div className="flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-wrap gap-3">
          {SCENARIOS.map((s) => (
            <button key={s.id} type="button" aria-pressed={chosen === s.id} onClick={() => setChosen(s.id)} className={`btn-3d btn-3d-card text-base ${chosen === s.id ? "selected" : ""}`}>
              {s.label}
            </button>
          ))}
        </div>
        <div role="status" className="flex flex-col gap-1">
          <p className="text-2xl font-bold">{result.message}</p>
          <p className="text-base text-[var(--fg-muted)]">
            Days practised: {result.sparkCount}
          </p>
        </div>
      </div>
    </ProofSection>
  );
}
