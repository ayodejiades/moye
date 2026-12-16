"use client";

import { useEffect, useState } from "react";
import { CheckIcon, RetryIcon } from "@/components/ui/svg-icons";
import { runProofChecks, type ProofCheck } from "@/lib/proof-checks";
import { ProofSection } from "./section";

interface Audit {
  checks: ProofCheck[];
  at: number;
  ms: number;
}

function audit(): Audit {
  const from = performance.now();
  const checks = runProofChecks();
  return { checks, at: Date.now(), ms: Math.round(performance.now() - from) };
}

export function ChecksSection() {
  // null on the server and on the first browser render so both match.
  const [run, setRun] = useState<Audit | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the checks and clock run in the browser
    setRun(audit());
  }, []);

  return (
    <ProofSection title="Checked in your browser" body="These run now, on this device." source="lib/proof-checks.ts">
      <ul className="flex flex-col gap-2">
        {run?.checks.map((check) => (
          <li key={check.id} className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-base">
            <span className={`mt-1 shrink-0 ${check.passed ? "text-[var(--teal-700)]" : "text-[var(--plum-700)]"}`}>
              {check.passed ? <CheckIcon size={20} /> : <RetryIcon size={20} />}
            </span>
            <span>
              <strong className="font-bold">{check.passed ? "Holds." : "Broken."}</strong> {check.label}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => setRun(audit())} className="btn-3d btn-3d-plum text-base">
          Run the checks again
        </button>
        <p role="status" className="text-base text-[var(--fg-muted)]">
          {run ? `Took ${run.ms} ms, at ${new Date(run.at).toLocaleTimeString()}.` : "Checking."}
        </p>
      </div>
    </ProofSection>
  );
}
