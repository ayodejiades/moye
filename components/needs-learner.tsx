"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { LandFoot } from "@/components/land-foot";
import { AppHeader } from "@/components/app-header";
import { MoyoStill } from "@/components/landing/moyo-still";
import { MoyoScene } from "@/components/moyo-scene";
import { useMoyeStore } from "@/lib/moye-store";

/**
 * Screens that show or change one child's things need a child. On a device nobody has used, one tap
 * starts without a name, so nobody has to fill anything in before the first question.
 */
export function NeedsLearner({ children }: { children: ReactNode }) {
  const { state, mounted, createProfile } = useMoyeStore();
  if (!mounted) return <p role="status" className="p-6 text-lg">Opening Moye…</p>;
  if (state.currentProfileId && state.profiles.length > 0) return <>{children}</>;
  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader home="/" />
      <main data-demo="needs-learner" className="mx-auto flex w-full max-w-sm flex-col items-center gap-4 px-4 py-8 text-center">
        <div className="w-full">
          <MoyoScene place="meadow">
            <MoyoStill pose="wave" eager className="h-full w-auto" />
          </MoyoScene>
        </div>
        <h1 className="text-3xl font-bold">Ready when you are</h1>
        <p className="text-lg text-[var(--fg-muted)]">No name, email or account needed. Everything stays on this device.</p>
        <button type="button" data-demo="start-now" onClick={() => createProfile({ name: "" })} className="btn-3d btn-3d-plum w-full text-base">
          Start now
        </button>
        <Link href={state.profiles.length ? "/start?mode=profiles" : "/start"} className="btn-3d btn-3d-card w-full text-base">
          {state.profiles.length ? "Choose a profile" : "Choose a name and a story"}
        </Link>
      </main>
      <LandFoot time="morning" />
    </div>
  );
}
