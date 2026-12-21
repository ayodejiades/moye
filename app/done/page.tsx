"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChildMoyo } from "@/components/child-moyo";
import { ComfortButton } from "@/components/comfort-button";
import { NeedsLearner } from "@/components/needs-learner";
import { MoyoScene } from "@/components/moyo-scene";
import { HoneyDropIcon } from "@/components/ui/svg-icons";
import { SKILL_NODES } from "@/lib/levels";
import { sparkLabel } from "@/lib/streak";
import { useMoyeStore } from "@/lib/moye-store";

function DoneContent() {
  const { state } = useMoyeStore();
  const levelId = useSearchParams().get("level") || "s1";
  const level = SKILL_NODES.find((n) => n.id === levelId) ?? SKILL_NODES[0];
  return (
    <div className="flex min-h-screen flex-col items-center bg-[var(--paper)] px-4 pb-16 text-[var(--plum-900)]">
      <div className="flex h-16 w-full max-w-lg items-center justify-end">
        <ComfortButton quiet />
      </div>

      <main data-demo="done-for-today" className="flex w-full max-w-lg flex-col items-center gap-6 text-center">
        <div className="w-full max-w-xs">
          <MoyoScene place="night">
            <ChildMoyo pose="sleepy" size={120} />
          </MoyoScene>
        </div>
        <h1 className="text-3xl font-bold">Done for today. Rest anytime.</h1>
        <p className="text-lg text-[var(--fg-muted)]">
          {state.completedLevels.includes(level.id)
            ? `You finished ${level.title}.`
            : `${level.title} will wait for you.`}
        </p>
        <p className="flex items-center gap-2 text-lg font-bold text-[var(--honey-700)]"><HoneyDropIcon size={24} />{state.honeyBalance} honey in your jar</p>
        {state.streakDays > 0 && (
          <p data-demo="spark-count" className="text-base text-[var(--fg-muted)]">{sparkLabel(state.streakDays)}. Rest days are fine.</p>
        )}

        <Link href="/learn" className="btn-3d btn-3d-plum w-full max-w-xs text-base">
          Back to the path
        </Link>
        <Link href="/hive" className="inline-flex min-h-11 items-center text-base font-semibold text-[var(--plum-700)] hover:underline">
          See Moyo&apos;s hive
        </Link>
      </main>
    </div>
  );
}

export default function DoneForTodayPage() {
  return (
    <NeedsLearner>
      <Suspense fallback={<div className="min-h-screen bg-[var(--paper)]" />}>
        <DoneContent />
      </Suspense>
    </NeedsLearner>
  );
}
