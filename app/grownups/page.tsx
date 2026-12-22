"use client";

import { LandFoot } from "@/components/land-foot";
import { MoyoStill } from "@/components/landing/moyo-still";
import { AppHeader } from "@/components/app-header";
import { CopySummaryButton } from "@/components/copy-summary-button";
import {
  whoNeedsHelp,
  joinCodeFor,
  buildClassroomReport,
  classSize,
  type ClassChild,
} from "@/lib/classroom";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CONTENT_LENSES } from "@/lib/content.generated";
import { ADVICE_WORDS, buildReport, WINDOW_DAYS } from "@/lib/grownups-report";
import { SKILL_TITLES } from "@/lib/lesson-bank";
import { getStorageStatus, useMoyeStore, type UserProfile } from "@/lib/moye-store";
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
    childName: `${child.name} (example, not a real child)`,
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

function ExampleReport() {
  const [childId, setChildId] = useState(SAMPLE_CHILDREN[0].id);
  const child = SAMPLE_CHILDREN.find((c) => c.id === childId) ?? SAMPLE_CHILDREN[0];
  const summary = summaryOf(child);
  // The first line of the summary is its title, which the heading already says.
  const sentences = buildParentSummary({ ...summary, childName: child.name }).split("\n\n").slice(1);
  const helpList = whoNeedsHelp(CLASS);

  return (
    <>
        <section data-demo="weekly-report" className="flex flex-col gap-4">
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

          <div className="flex flex-wrap items-center gap-4">
            <MoyoStill pose="report" eager className="h-28 w-28 shrink-0 print:hidden" />
            <div className="min-w-0 flex-1 basis-56">
            <h1 className="text-3xl font-bold">{child.name} (example)</h1>
            </div>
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

          <div role="region" aria-label="Example practice by skill" tabIndex={0} className="overflow-x-auto">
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
                  <td className="py-3 pr-3 font-bold">
                    {s.pKnown >= SOLID ? "Solid" : "Getting there"}
                    <span aria-hidden="true" className="mt-1 block h-3 max-w-48 overflow-hidden rounded-md bg-[var(--plum-100)]">
                      <span className={`block h-full rounded-md ${s.pKnown >= SOLID ? "bg-[var(--teal-500)]" : "bg-[var(--plum-500)]"}`} style={{ width: `${s.pKnown * 100}%` }} />
                    </span>
                  </td>
                  <td className="py-3 text-right text-[var(--fg-muted)]">{s.pKnown.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </section>

        {/* Classroom mode: the class list and who needs a hand today (features.md B6) */}
        <section aria-labelledby="classroom-heading" data-demo="classroom" className="flex flex-col gap-4">
          <h2 id="classroom-heading" className="text-2xl font-bold">
            Class list
          </h2>
          <p className="text-base text-[var(--fg-muted)]">
            {classSize(CLASS)} sample children. Class code {joinCodeFor("Year 4")}.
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
                    <strong className="font-bold">{entry.childName}</strong>: {entry.skillId.replace(/-/g, " ")}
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
            <span>Print class</span>
          </button>

          {/* Plain text version, so the printed page is the same words as the screen. */}
          <details className="text-base">
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-[var(--plum-700)]">
              Printed text
            </summary>
            <pre data-demo="classroom-report-text" className="mt-2 whitespace-pre-wrap rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 font-sans">
              {buildClassroomReport("Year 4", CLASS)}
            </pre>
          </details>
        </section>
    </>
  );
}

function nameOf(skillId: string): string {
  return SKILL_TITLES[skillId] ?? skillId.replace(/-/g, " ");
}

function RealReport() {
  const { state, mounted } = useMoyeStore();
  const [now] = useState(() => Date.now());
  const [chosen, setChosen] = useState<string | null>(null);
  if (!mounted) return <p role="status">Opening the report…</p>;

  const learners = state.profiles.filter((p) => p.role === "learner");
  const child: UserProfile | undefined = learners.find((p) => p.id === chosen) ?? learners.find((p) => p.id === state.currentProfileId) ?? learners[0];
  const storage = getStorageStatus();
  const unreadable = storage === "damaged" || storage === "unavailable";

  if (!child) {
    return (
      <section data-demo="weekly-report" className="flex flex-col gap-4">
        <MoyoStill pose="report" eager className="h-28 w-28 shrink-0" />
        <h1 className="text-3xl font-bold">No learners on this device yet</h1>
        {unreadable && <p role="alert" className="text-lg">Saved profiles cannot be read. Leave private browsing or free some space, then reload.</p>}
        <p className="text-lg">A week appears here after a lesson.</p>
        <Link href="/start" className="btn-3d btn-3d-plum self-start text-base">Create a profile</Link>
      </section>
    );
  }

  const logs = child.id === state.currentProfileId ? state.attemptLogs : child.progress?.attemptLogs ?? [];
  const report = buildReport(logs, now);
  const lens = CONTENT_LENSES.find((l) => l.id === child.curriculum)?.name ?? child.curriculum;
  const strong = report.rows.filter((r) => r.advice === "unfamiliar").map((r) => nameOf(r.skillId));
  const growing = report.rows.filter((r) => r.advice !== "unfamiliar").map((r) => nameOf(r.skillId));
  const summary: SummaryInput = {
    childName: child.name,
    strongSkills: strong,
    growingSkills: growing,
    focusMinutes: null,
    sparks: child.id === state.currentProfileId ? state.streakDays : child.streakDays,
    curriculum: lens,
  };
  const dateWords = new Date(now).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <section data-demo="weekly-report" className="flex flex-col gap-4">
      {learners.length > 1 && (
        <div className="flex flex-wrap gap-2 print:hidden">
          {learners.map((p, i) => (
            <button key={p.id} type="button" aria-pressed={p.id === child.id} onClick={() => setChosen(p.id)}
              className={`btn-3d btn-3d-card text-base ${p.id === child.id ? "selected" : ""}`}>
              {learners.filter((q) => q.name === p.name).length > 1 ? `${p.name}, profile ${i + 1}` : p.name}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <MoyoStill pose="report" eager className="h-28 w-28 shrink-0 print:hidden" />
        <div className="min-w-0 flex-1 basis-56">
        <h1 className="text-3xl font-bold break-words">{child.name}</h1>
        <p className="text-base text-[var(--fg-muted)]">
          {WINDOW_DAYS} days to {dateWords}, from this device.
        </p>
        </div>
      </div>

      {unreadable && <p role="alert" className="text-base font-semibold">Some saved data cannot be read. This report may be missing days.</p>}

      {report.rows.length === 0 ? (
        <div className="flex flex-col gap-3 text-lg">
          <p>No answers in the last {WINDOW_DAYS} days.</p>
          {report.undated > 0 && <p className="text-base">{report.undated} older answers have no date, so they are left out.</p>}
          <Link href="/learn" className="btn-3d btn-3d-plum self-start text-base print:hidden">Start a lesson together</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-start gap-3 print:hidden">
            <CopySummaryButton key={child.id} summary={summary} />
            <button type="button" onClick={() => window.print()} className="btn-3d btn-3d-card text-base gap-2">
              <PrinterIcon size={16} />
              <span>Print</span>
            </button>
          </div>
          {/* Five columns do not fit a phone, so a phone gets the same counts as a short list. */}
          <ul data-demo="report-cards" className="flex flex-col gap-3 sm:hidden print:hidden">
            {report.rows.map((r) => (
              <li key={r.skillId} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <h2 className="text-lg font-bold first-letter:uppercase">{nameOf(r.skillId)}</h2>
                <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-base">
                  <dt>Asked</dt><dd className="text-right font-bold">{r.offered}</dd>
                  <dt>On their own</dt><dd className="text-right font-bold">{r.independentCorrect}{r.percent !== null && ` (${r.percent} percent)`}</dd>
                  <dt>With help</dt><dd className="text-right font-bold">{r.assistedCorrect}</dd>
                  <dt>Come back to</dt><dd className="text-right font-bold">{r.deferred}</dd>
                </dl>
              </li>
            ))}
          </ul>
          <div className="hidden sm:block print:block">
            <table className="w-full border-collapse text-left text-base">
              <caption className="sr-only">Practice by skill for {child.name}</caption>
              <thead>
                <tr className="border-b-2 border-[var(--border)]">
                  <th scope="col" className="py-2 pr-3 font-bold">Skill</th>
                  <th scope="col" className="py-2 pr-3 font-bold">Asked</th>
                  <th scope="col" className="py-2 pr-3 font-bold">On their own</th>
                  <th scope="col" className="py-2 pr-3 font-bold">With help</th>
                  <th scope="col" className="py-2 pr-3 font-bold">Come back to</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((r) => (
                  <tr key={r.skillId} className="border-b border-[var(--border)] align-top">
                    <th scope="row" className="py-3 pr-3 font-normal first-letter:uppercase">{nameOf(r.skillId)}</th>
                    <td className="py-3 pr-3">{r.offered}</td>
                    <td className="py-3 pr-3">{r.independentCorrect}{r.percent !== null && ` (${r.percent} percent)`}</td>
                    <td className="py-3 pr-3">{r.assistedCorrect}</td>
                    <td className="py-3 pr-3">{r.deferred}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3">
            <h2 className="text-2xl font-bold">What to try</h2>
            <ul className="flex flex-col gap-2">
              {report.rows.map((r) => (
                <li key={r.skillId} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-base">
                  <strong className="font-bold first-letter:uppercase">{nameOf(r.skillId)}.</strong> {ADVICE_WORDS[r.advice]}
                  {r.repeatedMistake && <span className="block text-[var(--fg-muted)]">The slip that repeated: {r.repeatedMistake.replace(/[-_]/g, " ")}.</span>}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--fg-muted)]">
              Short practice on one device. This is not a grade or a test result.
            </p>
          </div>
        </>
      )}
    </section>
  );
}

function Report() {
  // The landing page promises a sample, so it opens on one. Everyone else starts on this device's own report.
  const asked = useSearchParams().get("example") === "1";
  const [choice, setExample] = useState<boolean | null>(null);
  const example = choice ?? asked;
  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader home="/" />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 sm:px-6 py-6">
        {example ? (
          <>
            <p role="status" className="rounded-2xl bg-[var(--plum-100)] p-4 text-base font-semibold">
              Example. Not a real child.
            </p>
            <ExampleReport />
          </>
        ) : (
          <RealReport />
        )}
        <div className="flex flex-wrap gap-3 print:hidden">
          <button type="button" onClick={() => setExample(!example)} aria-pressed={example} className="btn-3d btn-3d-card text-base">
            {example ? "Back to your report" : "See an example"}
          </button>
          <Link href="/offline" className="btn-3d btn-3d-card text-base">Works offline?</Link>
        </div>
      </main>
      <LandFoot time="golden" />
    </div>
  );
}

export default function GrownupsReportPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--paper)]" />}>
      <Report />
    </Suspense>
  );
}
