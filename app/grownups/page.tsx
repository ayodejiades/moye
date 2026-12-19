"use client";

import { AppHeader } from "@/components/app-header";
import { CopySummaryButton } from "@/components/copy-summary-button";
import {
  whoNeedsHelp,
  joinCodeFor,
  buildClassroomReport,
  classSize,
  type ClassChild,
} from "@/lib/classroom";

import { useState } from "react";
import { PrinterIcon } from "@/components/ui/svg-icons";
import { buildParentSummary, type SummaryInput } from "@/lib/parent-summary";

interface SampleSkill {
  id: string;
  name: string;
  pKnown: number;
}

interface SampleChild {
  id: string;
  name: string;
  curriculum: string;
  skills: SampleSkill[];
  focusMinutes: number;
  days: number;
}

const SAMPLE_CHILDREN: SampleChild[] = [
  {
    id: "anjola",
    name: "Anjola",
    curriculum: "Nigeria UBE",
    skills: [
      { id: "counting-to-ten", name: "counting objects to 10", pKnown: 0.92 },
      { id: "number-bonds", name: "spotting number bonds", pKnown: 0.85 },
      { id: "carrying-in-sums", name: "carrying in sums with two digit numbers", pKnown: 0.35 },
    ],
    focusMinutes: 9,
    days: 4,
  },
  {
    id: "ayodeji",
    name: "Ayodeji",
    curriculum: "England National Curriculum",
    skills: [
      { id: "number-line-jumps", name: "number line jumps", pKnown: 0.9 },
      { id: "adding-single-digits", name: "adding single digits", pKnown: 0.83 },
      { id: "taking-away", name: "taking away", pKnown: 0.6 },
    ],
    focusMinutes: 12,
    days: 6,
  },
];

const SOLID = 0.8;

function summaryOf(child: SampleChild): SummaryInput {
  return {
    childName: child.name,
    strongSkills: child.skills.filter((s) => s.pKnown >= SOLID).map((s) => s.name),
    growingSkills: child.skills.filter((s) => s.pKnown < SOLID).map((s) => s.name),
    focusMinutes: child.focusMinutes,
    sparks: child.days,
    curriculum: child.curriculum,
  };
}

// The classroom list uses the same children as the report above, so the two never disagree.
const CLASS: ClassChild[] = SAMPLE_CHILDREN.map((c) => ({
  id: c.id,
  name: c.name,
  mastery: Object.fromEntries(c.skills.map((s) => [s.id, { pKnown: s.pKnown, tier: s.pKnown >= SOLID ? 2 : 1 }])),
  attempts: [0, c.focusMinutes * 60_000],
  streakDays: c.days,
  honeyBalance: 0,
}));

export default function GrownupsReportPage() {
  const [childId, setChildId] = useState(SAMPLE_CHILDREN[0].id);
  const child = SAMPLE_CHILDREN.find((c) => c.id === childId) ?? SAMPLE_CHILDREN[0];
  const summary = summaryOf(child);
  // The first line of the summary is its title, which the heading already says.
  const sentences = buildParentSummary(summary).split("\n\n").slice(1);
  const helpList = whoNeedsHelp(CLASS);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader home="/" />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-4 sm:px-6 py-8">
        <div aria-hidden="true" className="landing-edge" data-land="desk" />
        <section data-demo="weekly-report" className="flex flex-col gap-5">
          {SAMPLE_CHILDREN.length > 1 && (
            <div className="flex flex-wrap gap-2 print:hidden">
              {SAMPLE_CHILDREN.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={c.id === child.id}
                  onClick={() => setChildId(c.id)}
                  className={`btn-3d btn-3d-card text-base ${c.id === child.id ? "selected" : ""}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}

          <div>
            <h1 className="text-3xl font-bold">{child.name}</h1>
            <p className="text-base text-[var(--fg-muted)]">This week. Sample data, not a real child.</p>
          </div>

          <div className="flex flex-col gap-3 text-lg leading-relaxed">
            {sentences.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          <div className="flex flex-wrap items-start gap-3 print:hidden">
            {/* Copy only: no email, no send, nothing leaves the device (features.md B9) */}
            <CopySummaryButton key={child.id} summary={summary} />
            <button type="button" onClick={() => window.print()} className="btn-3d btn-3d-card text-base gap-2">
              <PrinterIcon size={16} />
              <span>Print</span>
            </button>
          </div>

          <table className="w-full border-collapse text-left text-base">
            <thead>
              <tr className="border-b-2 border-[var(--border)]">
                <th scope="col" className="py-2 pr-3 font-bold">Skill</th>
                <th scope="col" className="py-2 pr-3 font-bold">How it is going</th>
                <th scope="col" className="py-2 text-right font-normal text-[var(--fg-muted)]">For teachers</th>
              </tr>
            </thead>
            <tbody>
              {child.skills.map((s) => (
                <tr key={s.id} className="border-b border-[var(--border)] align-top">
                  <th scope="row" className="py-3 pr-3 font-normal first-letter:uppercase">{s.name}</th>
                  <td className="py-3 pr-3 font-bold">{s.pKnown >= SOLID ? "Solid" : "Getting there"}</td>
                  <td className="py-3 text-right text-[var(--fg-muted)]">{s.pKnown.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Classroom mode: the class list and who needs a hand today (features.md B6) */}
        <section aria-labelledby="classroom-heading" data-demo="classroom" className="flex flex-col gap-4">
          <h2 id="classroom-heading" className="text-2xl font-bold">
            Class list
          </h2>
          <p className="text-base text-[var(--fg-muted)]">
            {classSize(CLASS)} sample children. Everything stays on this device. Class code {joinCodeFor("Year 4")}.
          </p>

          {helpList.length > 0 ? (
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-bold">Worth a look together today</h3>
              <ul className="flex flex-col gap-2">
                {helpList.map((entry) => (
                  <li
                    key={`${entry.childId}-${entry.skillId}`}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-base"
                  >
                    <strong className="font-bold">{entry.childName}</strong> could practise{" "}
                    {entry.skillId.replace(/-/g, " ")} together, slowly.
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-base text-[var(--fg-muted)]">Nothing needs extra attention right now.</p>
          )}

          <button
            type="button"
            data-demo="classroom-print"
            onClick={() => window.print()}
            className="btn-3d btn-3d-card gap-2 self-start text-base print:hidden"
          >
            <PrinterIcon size={16} />
            <span>Print class summary</span>
          </button>

          {/* Plain text version, so the printed page is the same words as the screen. */}
          <details className="text-base">
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-[var(--plum-700)]">
              Show the printed text
            </summary>
            <pre data-demo="classroom-report-text" className="mt-2 whitespace-pre-wrap rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-sans">
              {buildClassroomReport("Year 4", CLASS)}
            </pre>
          </details>
        </section>
      </main>
    </div>
  );
}
