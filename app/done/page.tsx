"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChildMoyin } from "@/components/child-moyin";
import { ComfortButton } from "@/components/comfort-button";
import { DoneJar } from "@/components/done-jar";
import { DEFAULT_HONEY_CONFIG, earnedToday, localDay } from "@/lib/honey";
import { SKILL_NODES } from "@/lib/levels";
import { useMoyeStore } from "@/lib/moye-store";

function DoneContent() {
  const { state, mounted } = useMoyeStore();
  const levelId = useSearchParams().get("level") || "s1";
  const level = SKILL_NODES.find((n) => n.id === levelId) ?? SKILL_NODES[0];
  // The jar scene shows Moyin bare, so a dressed child keeps their own Moyin instead.
  const dressed = Boolean(state.equippedHat || state.equippedGlasses || state.equippedScarf || state.equippedPet);

  return (
    <div className="flex min-h-screen flex-col items-center bg-[var(--paper)] px-4 pb-16 text-[var(--plum-900)]">
      <div className="flex h-16 w-full max-w-lg items-center justify-end">
        <ComfortButton quiet />
      </div>

      <main data-demo="done-for-today" className="flex w-full max-w-lg flex-col items-center gap-6 text-center">
        <div className="flex min-h-96 w-full max-w-sm items-end justify-center overflow-hidden rounded-3xl bg-[var(--plum-900)]">
          {!mounted ? null : dressed ? (
            <span className="pb-6">
              <ChildMoyin pose="sleepy" size={256} />
            </span>
          ) : (
            <DoneJar level={Math.min(1, earnedToday(state.honeyToday, localDay()) / DEFAULT_HONEY_CONFIG.dailyCap)} />
          )}
        </div>

        <h1 className="text-3xl font-bold">Done for today. Rest anytime.</h1>
        <p className="text-lg text-[var(--fg-muted)]">
          {state.completedLevels.includes(level.id)
            ? `You finished ${level.title}.`
            : `${level.title} will wait for you.`}
        </p>
        <p className="text-lg font-bold text-[var(--honey-700)]">{state.honeyBalance} honey in your jar</p>

        <Link href="/learn" className="btn-3d btn-3d-plum w-full max-w-xs text-base">
          Back to the path
        </Link>
        <Link href="/hive" className="inline-flex min-h-11 items-center text-base font-semibold text-[var(--plum-700)] hover:underline">
          See Moyin&apos;s hive
        </Link>
      </main>
    </div>
  );
}

export default function DoneForTodayPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--paper)]" />}>
      <DoneContent />
    </Suspense>
  );
}
