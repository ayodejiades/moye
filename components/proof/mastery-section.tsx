"use client";

import { useState } from "react";
import { CheckIcon, RetryIcon } from "@/components/ui/svg-icons";
import { DEFAULT_BKT_PARAMS, simulateStudentTrace, updatePKnown, type MasteryUpdateResult } from "@/lib/mastery";
import { ProofSection } from "./section";

const ZONES = { remedial: "Still new", "just-right": "Just right", mastered: "Solid" } as const;

const TRACES: { title: string; answer: string; steps: MasteryUpdateResult[] }[] = [
  { title: "Five right answers, from 0.20", answer: "Right", steps: simulateStudentTrace(0.2, [true, true, true, true, true]) },
  { title: "Four not yet answers, from 0.80", answer: "Not yet", steps: simulateStudentTrace(0.8, [false, false, false, false]) },
];

export function MasterySection() {
  const [prior, setPrior] = useState(0.25);
  const [right, setRight] = useState(true);
  const result = updatePKnown(prior, right);
  const percent = Math.round(result.newPKnown * 100);

  return (
    <ProofSection
      title="Try one step"
      body="Set how sure Moye is that a child knows a skill, then answer."
      source="lib/mastery.ts"
    >
      <div className="flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <label htmlFor="proof-prior" className="flex flex-col gap-2 text-base font-bold">
          Before the answer: {prior.toFixed(2)}
          <input
            id="proof-prior"
            type="range"
            min="0.05"
            max="0.95"
            step="0.05"
            value={prior}
            onChange={(e) => setPrior(parseFloat(e.target.value))}
            className="h-11 w-full cursor-pointer accent-[var(--plum-700)]"
          />
        </label>

        <div className="flex flex-wrap gap-3">
          <button type="button" aria-pressed={right} onClick={() => setRight(true)} className={`btn-3d btn-3d-card gap-2 text-base ${right ? "selected" : ""}`}>
            <CheckIcon size={16} />
            Right
          </button>
          <button
            type="button"
            data-demo="proof-not-yet"
            aria-pressed={!right}
            onClick={() => setRight(false)}
            className={`btn-3d btn-3d-card gap-2 text-base ${right ? "" : "selected"}`}
          >
            <RetryIcon size={16} />
            Not yet
          </button>
        </div>

        <div role="status" className="flex flex-col gap-2">
          <p className="text-2xl font-bold">
            {percent}% sure. {ZONES[result.zone]}, so level {result.recommendedTier} comes next.
          </p>
          <div aria-hidden="true" className="h-4 overflow-hidden rounded-md bg-[var(--plum-100)]">
            <div className="h-full origin-left bg-[var(--plum-700)] transition-transform duration-200" style={{ transform: `scaleX(${result.newPKnown})` }} />
          </div>
        </div>

        <p className="text-base text-[var(--fg-muted)]">
          p_learn {DEFAULT_BKT_PARAMS.pLearn}, p_guess {DEFAULT_BKT_PARAMS.pGuess}, p_slip {DEFAULT_BKT_PARAMS.pSlip}. Just right is 0.60 to 0.85.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {TRACES.map((trace) => (
          <table key={trace.title} className="w-full border-collapse text-left text-base">
            <caption className="pb-2 text-left font-bold">{trace.title}</caption>
            <tbody>
              {trace.steps.map((step, i) => (
                <tr key={i} className="border-b border-[var(--border)]">
                  <th scope="row" className="py-2 font-normal">{trace.answer}</th>
                  <td className="py-2">{step.newPKnown.toFixed(2)}</td>
                  <td className="py-2 text-right text-[var(--fg-muted)]">level {step.recommendedTier}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
    </ProofSection>
  );
}
