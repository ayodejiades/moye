"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppHeader, HoneyCount } from "@/components/app-header";
import { NeedsLearner } from "@/components/needs-learner";
import { ChildMoyo } from "@/components/child-moyo";
import { EnergyCheckIn } from "@/components/energy-checkin";
import { FocusAndFeelings } from "@/components/focus-and-feelings";
import { LandFoot } from "@/components/land-foot";
import { InstallPrompt } from "@/components/install-prompt";
import { PathTrail } from "@/components/path-trail";
import { ReviewCard } from "@/components/review-card";
import { focusLevel, isSkippable, levelStatus } from "@/lib/level-status";
import { worldOf } from "@/lib/theme-world";
import { SKILL_NODES } from "@/lib/levels";
import { sparkLabel } from "@/lib/streak";
import { useMoyeStore } from "@/lib/moye-store";

const TRAILS = ["Numbers", "Reading"] as const;

/** The three quiet things under the path. Two open in place, and one at a time. */
const TILE = "btn-3d btn-3d-card min-h-24 justify-start! gap-3 px-4 text-left text-lg";
/** Opens right under its tile on a phone, and under the row on a wide screen. */
const PANEL = "flex justify-center lg:order-last lg:col-span-3";

function LearnPath() {
  const { state } = useMoyeStore();
  const router = useRouter();
  const [trailChoice, chooseTrail] = useState<(typeof TRAILS)[number] | null>(null);
  const [open, setOpen] = useState<"energy" | "moment" | null>(null);
  const toggle = (id: "energy" | "moment") => setOpen((now) => (now === id ? null : id));

  const { completedLevels, unlockedLevels } = state;
  const activeTrail = trailChoice ?? SKILL_NODES.find((n) => n.id === state.currentLevelId)?.trail ?? "Numbers";
  const levels = SKILL_NODES.filter((n) => n.trail === activeTrail);
  const focusId = focusLevel(levels.map((n) => n.id), completedLevels, unlockedLevels, state.currentLevelId);
  const world = worldOf(state.selectedTheme);

  return (
    <div data-land={world} className="learn-page flex min-h-screen flex-col text-[var(--plum-900)]">
      <AppHeader>
        <HoneyCount amount={state.honeyBalance} link />
      </AppHeader>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        <div className="flex flex-col items-center gap-4 lg:flex-row lg:justify-between">
          <div className="min-w-0 max-w-full text-center lg:text-left">
            <h1 className="break-words text-3xl font-bold lg:text-4xl">{state.activeProfileName}&apos;s path</h1>
            {state.streakDays > 0 && <p className="mt-1 text-lg">{sparkLabel(state.streakDays)}</p>}
            {levels.every((n) => completedLevels.includes(n.id)) && <p className="mt-1 text-lg">All done here. Play any island again.</p>}
          </div>
          <div role="group" aria-label="Choose a subject" className="grid w-full max-w-md grid-cols-2 gap-3 lg:w-80">
            {TRAILS.map((trail) => (
              <button
                key={trail}
                type="button"
                aria-pressed={activeTrail === trail}
                className={`btn-3d text-base ${activeTrail === trail ? "btn-3d-plum" : "btn-3d-card"}`}
                onClick={() => chooseTrail(trail)}
              >
                {trail}
              </button>
            ))}
          </div>
        </div>

        <PathTrail
          title={activeTrail}
          world={world}
          levels={levels}
          statusOf={(id) => levelStatus(id, completedLevels, unlockedLevels)}
          canSkip={(id) => isSkippable(id, levels.map((n) => n.id), completedLevels, unlockedLevels, focusId)}
          focusId={focusId}
        />

        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 lg:max-w-4xl">
          {/* Something worth another look, only when something is due (features.md B4) */}
          <ReviewCard onStart={(_skillId, levelId) => router.push(`/lesson?level=${levelId}`)} />

          <div className="grid w-full gap-3 lg:grid-cols-3">
            {/* Energy check in, before a session when the child wants it (features.md B10) */}
            <button type="button" data-demo="energy-open" aria-expanded={open === "energy"} onClick={() => toggle("energy")} className={`${TILE} ${open === "energy" ? "selected" : ""}`}>
              <ChildMoyo pose="think" size={72} />
              How is your energy?
            </button>
            {open === "energy" && (
              <div className={PANEL}>
                <EnergyCheckIn onStart={() => setOpen(null)} />
              </div>
            )}
            {/* Ungraded, optional, never a score (features.md B2) */}
            <button type="button" data-demo="moment-open" aria-expanded={open === "moment"} onClick={() => toggle("moment")} className={`${TILE} ${open === "moment" ? "selected" : ""}`}>
              <ChildMoyo pose="sleepy" size={72} />
              Need a moment?
            </button>
            {open === "moment" && (
              <div className={PANEL}>
                <FocusAndFeelings />
              </div>
            )}
            <Link href="/hive" className={TILE}>
              <ChildMoyo pose="cheer" size={72} />
              Dress up Moyo
            </Link>
          </div>

          {/* A button the visitor chooses, never a popup. */}
          <InstallPrompt />
        </div>
      </main>
      <LandFoot time="noon" world={world} />
    </div>
  );
}

export default function LearnPathPage() {
  return (
    <NeedsLearner>
      <LearnPath />
    </NeedsLearner>
  );
}
