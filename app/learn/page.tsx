"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppHeader, HoneyCount } from "@/components/app-header";
import { MoyoScene } from "@/components/moyo-scene";
import { ChildMoyo } from "@/components/child-moyo";
import { EnergyCheckIn } from "@/components/energy-checkin";
import { FocusAndFeelings } from "@/components/focus-and-feelings";
import { InstallPrompt } from "@/components/install-prompt";
import { PathTrail } from "@/components/path-trail";
import { ReviewCard } from "@/components/review-card";
import { focusLevel, levelStatus } from "@/lib/level-status";
import { SKILL_NODES } from "@/lib/levels";
import { useMoyeStore } from "@/lib/moye-store";

const TRAILS = ["Numbers", "Reading"] as const;

export default function LearnPathPage() {
  const { state } = useMoyeStore();
  const router = useRouter();
  // Energy check in shows once per browser, before the first session of the day.
  const [trailChoice, chooseTrail] = useState<(typeof TRAILS)[number] | null>(null);
  const [sideView, turn] = useState(false);
  const [energyAsked, setEnergyAsked] = useState(false);

  const { completedLevels, unlockedLevels } = state;
  const activeTrail = trailChoice ?? SKILL_NODES.find(n => n.id === state.currentLevelId)?.trail ?? "Numbers";
  const focusId = focusLevel(SKILL_NODES.filter(n => n.trail === activeTrail).map((n) => n.id), completedLevels, unlockedLevels, state.currentLevelId);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader>
        <HoneyCount amount={state.honeyBalance} link />
      </AppHeader>

      <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col lg:flex-row lg:items-start gap-8 lg:gap-12">
        <main className="flex-1 max-w-lg mx-auto lg:mx-0 w-full flex flex-col gap-6">
          <h1 className="text-3xl font-bold text-center">{state.activeProfileName}&apos;s path</h1>

          <div role="group" aria-label="Choose a subject" className="grid grid-cols-2 gap-3">
            {TRAILS.map(trail => (
              <button key={trail} type="button" aria-pressed={activeTrail === trail}
                className={`btn-3d text-base ${activeTrail === trail ? "btn-3d-plum" : "btn-3d-card"}`}
                onClick={() => {chooseTrail(trail);turn(false);}}>{trail}</button>
            ))}
          </div>

          <details className="w-full">
            <summary className="min-h-14 cursor-pointer py-3 text-base font-semibold">Explore this place</summary>
            <div className="mx-auto grid max-w-xs gap-3">
              <MoyoScene place={activeTrail==="Reading"?"library":"lagoon"} turned={sideView}>
                <ChildMoyo pose="smile" size={104} />
              </MoyoScene>
              <button type="button" aria-pressed={sideView} className="btn-3d btn-3d-card min-h-14 text-base"
                onClick={()=>turn(s=>!s)}>{sideView?"Front view":"Side view"}</button>
            </div>
          </details>
          <PathTrail
            title={activeTrail}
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
            <div className="mt-4 flex flex-col gap-4">
              {/* Ungraded, optional, never a score (features.md B2) */}
              <FocusAndFeelings />
              {/* A button the visitor chooses, never a popup. */}
              <InstallPrompt />
            </div>
          </details>
        </main>

        <aside className="hidden lg:block w-72 shrink-0 sticky top-24">
          <Link
            href="/hive"
            className="btn-3d btn-3d-card w-full flex-col gap-3 text-lg"
          >
            <ChildMoyo pose="smile" size={160} />
            <span>{state.activeProfileName}&apos;s Moyo</span>
          </Link>
        </aside>
      </div>
    </div>
  );
}
