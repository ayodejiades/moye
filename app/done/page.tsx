"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChildMoyo } from "@/components/child-moyo";
import { ComfortButton } from "@/components/comfort-button";
import { NeedsLearner } from "@/components/needs-learner";
import { Scene } from "@/components/landing/lands";
import { HoneyDropIcon } from "@/components/ui/svg-icons";
import { SKILL_NODES } from "@/lib/levels";
import { sparkLabel } from "@/lib/streak";
import { worldOf } from "@/lib/theme-world";
import { useMoyeStore } from "@/lib/moye-store";

function DoneContent() {
  const { state } = useMoyeStore();
  const world = worldOf(state.selectedTheme);
  const levelId = useSearchParams().get("level") || "s1";
  const level = SKILL_NODES.find((n) => n.id === levelId) ?? SKILL_NODES[0];
  return (
    <div data-land={world} className="flex min-h-screen flex-col items-center bg-[#1E1440] text-white">
      <div className="w-full bg-[var(--land-sunset)]">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-end px-4">
          <ComfortButton quiet />
        </div>
      </div>

      <main data-demo="done-for-today" className="flex w-full flex-col items-center text-center">
        <div aria-hidden="true" className="relative w-full overflow-hidden">
          <Scene time="twilight" world={world} />
          <div className="absolute inset-x-0 bottom-0 flex justify-center">
            <ChildMoyo pose="sleepy" size={176} />
          </div>
        </div>
        <div className="flex w-full max-w-lg flex-col items-center gap-3 px-4 py-6">
          <h1 className="text-3xl font-bold sm:text-4xl">Done for today. Rest anytime.</h1>
          <p className="text-lg text-[var(--plum-100)]">
            {state.completedLevels.includes(level.id)
              ? `You finished ${level.title}.`
              : `${level.title} will wait for you.`}
          </p>
          <p className="flex items-center gap-2 text-lg font-bold text-[#FFCB6B]"><HoneyDropIcon size={24} />{state.honeyBalance} honey in your jar</p>
          {state.streakDays > 0 && (
            <p data-demo="spark-count" className="text-base text-[var(--plum-100)]">{sparkLabel(state.streakDays)}. Rest days are fine.</p>
          )}

          <Link href="/learn" className="btn-3d btn-3d-plum btn-3d-night w-full max-w-xs text-base">
            Back to the path
          </Link>
          <Link href="/hive" className="inline-flex min-h-11 items-center text-base font-semibold text-white underline underline-offset-4">
            See Moyo&apos;s hive
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function DoneForTodayPage() {
  return (
    <NeedsLearner>
      <Suspense fallback={<div className="min-h-screen bg-[#1E1440]" />}>
        <DoneContent />
      </Suspense>
    </NeedsLearner>
  );
}
