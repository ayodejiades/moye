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
import { focusLevel, levelStatus } from "@/lib/level-status";
import { worldOf } from "@/lib/theme-world";
import { SKILL_NODES } from "@/lib/levels";
import { useMoyeStore } from "@/lib/moye-store";

const TRAILS = ["Numbers", "Reading"] as const;

function LearnPath() {
  const { state } = useMoyeStore();
  const router = useRouter();
  // Energy check in shows once per browser, before the first session of the day.
  const [trailChoice, chooseTrail] = useState<(typeof TRAILS)[number] | null>(null);
  const [energyAsked, setEnergyAsked] = useState(false);

  const { completedLevels, unlockedLevels } = state;
  const activeTrail = trailChoice ?? SKILL_NODES.find(n => n.id === state.currentLevelId)?.trail ?? "Numbers";
  const focusId = focusLevel(SKILL_NODES.filter(n => n.trail === activeTrail).map((n) => n.id), completedLevels, unlockedLevels, state.currentLevelId);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader>
        <HoneyCount amount={state.honeyBalance} link />
      </AppHeader>

      <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row lg:items-start gap-6 lg:gap-10">
        <main className="min-w-0 flex-1 max-w-lg mx-auto lg:mx-0 w-full flex flex-col gap-4">
          <h1 className="break-words text-center text-3xl font-bold">{state.activeProfileName}&apos;s path</h1>

          <div role="group" aria-label="Choose a subject" className="grid grid-cols-2 gap-3">
            {TRAILS.map(trail => (
              <button key={trail} type="button" aria-pressed={activeTrail === trail}
                className={`btn-3d text-base ${activeTrail === trail ? "btn-3d-plum" : "btn-3d-card"}`}
                onClick={() => chooseTrail(trail)}>{trail}</button>
            ))}
          </div>

          <PathTrail
            title={activeTrail}
            place={activeTrail === "Reading" ? "library" : "lagoon"}
            world={worldOf(state.selectedTheme)}
            levels={SKILL_NODES.filter(n => n.trail === activeTrail)}
            statusOf={(id) => levelStatus(id, completedLevels, unlockedLevels)}
            focusId={focusId}
          />

          {/* Something worth another look, only when something is due (features.md B4) */}
          <ReviewCard onStart={(_skillId, levelId) => router.push(`/lesson?level=${levelId}`)} />

          {/* Energy check in, once per browser, then straight into the path (features.md B10) */}
          {energyAsked ? (
            <EnergyCheckIn onStart={() => setEnergyAsked(false)} />
          ) : (
            <button type="button" data-demo="energy-open" onClick={() => setEnergyAsked(true)} className="btn-3d btn-3d-card text-base">
              Check in: how is your energy?
            </button>
          )}

          <details>
            <summary className="min-h-11 cursor-pointer text-center text-base font-semibold text-[var(--plum-700)] leading-[44px]">
              More for today
            </summary>
            <div className="mt-2 flex flex-col gap-4">
              {/* Ungraded, optional, never a score (features.md B2) */}
              <FocusAndFeelings />
              {/* A button the visitor chooses, never a popup. */}
              <InstallPrompt />
            </div>
          </details>
        </main>

        <aside className="hidden lg:block w-72 min-w-0 shrink sticky top-24">
          <Link
            href="/hive"
            className="btn-3d btn-3d-card w-full flex-col gap-3 text-lg"
          >
            <ChildMoyo pose="wave" size={176} />
            <span>{state.activeProfileName}&apos;s Moyo</span>
          </Link>
        </aside>
      </div>
      <LandFoot time="noon" world={worldOf(state.selectedTheme)} />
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
