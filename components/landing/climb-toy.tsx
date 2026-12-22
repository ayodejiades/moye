"use client";

import { useEffect, useState } from "react";
import { useAccessibility } from "@/lib/accessibility-context";
import { playNote } from "@/lib/audio";
import { DEFAULT_BKT_PARAMS, updatePKnown } from "@/lib/mastery";
import { useLandingWorld } from "./landing-world";
import { MoyoStill } from "./moyo-still";
import type { Ledge } from "@/components/landing/stage/climb";
import { ToyCard } from "./toy-card";
import { useScene } from "./use-scene";

type Tier = 1 | 2 | 3;
type Sum = { a: number; b: number; options: [number, number, number] };

const SUMS: Record<Tier, Sum[]> = {
  1: [
    { a: 3, b: 4, options: [6, 7, 9] },
    { a: 5, b: 3, options: [8, 7, 10] },
    { a: 2, b: 6, options: [9, 6, 8] },
  ],
  2: [
    { a: 14, b: 8, options: [22, 21, 12] },
    { a: 17, b: 6, options: [13, 23, 24] },
    { a: 25, b: 7, options: [31, 22, 32] },
  ],
  3: [
    { a: 27, b: 36, options: [53, 63, 64] },
    { a: 48, b: 25, options: [73, 63, 74] },
    { a: 39, b: 44, options: [73, 85, 83] },
  ],
};

const LEDGE: Record<Tier, string> = { 1: "Gentle start", 2: "Just right", 3: "Fresh challenge" };

const loadScene = () => import("@/components/landing/stage/climb").then((m) => m.createClimbScene);

/** One value holds the whole game. The note and Moyo's face are read from `last`. */
type Climb = { p: number; tier: Tier; turn: number; last: { kind: "none" } | { kind: "right"; moved: boolean } | { kind: "almost"; was: string; moved: boolean } };

function noteFor({ last }: Climb) {
  if (last.kind === "none") return "Pick an answer and watch Moyo.";
  if (last.kind === "right") return last.moved ? "Nice thinking! Up you go, to something new." : "Nice thinking! Here is another.";
  return `Almost. ${last.was}. ${last.moved ? "Here is a gentler one." : "Here is another."}`;
}

/** A real question, scored by the real mastery function the lessons use (lib/mastery.ts). */
export function ClimbToy() {
  const { soundEnabled } = useAccessibility();
  const { tell } = useLandingWorld();
  const { boxRef, canvasRef, sceneRef, status } = useScene(loadScene);
  const [climb, setClimb] = useState<Climb>({ p: DEFAULT_BKT_PARAMS.pInit, tier: 1, turn: 0, last: { kind: "none" } });
  const { tier, turn, last } = climb;
  const sum = SUMS[tier][turn % SUMS[tier].length];

  // The scene follows the game. It never keeps a score of its own.
  useEffect(() => {
    if (status === "live" && climb.last.kind !== "none") sceneRef.current?.goTo((climb.tier - 1) as Ledge, climb.last.kind === "right");
  }, [status, climb, sceneRef]);

  const answer = (n: number) => {
    const total = sum.a + sum.b;
    const right = n === total;
    const { newPKnown, recommendedTier } = updatePKnown(climb.p, right);
    const moved = recommendedTier !== tier;
    setClimb({ p: newPKnown, tier: recommendedTier, turn: turn + 1, last: right ? { kind: "right", moved } : { kind: "almost", was: `${sum.a} + ${sum.b} = ${total}`, moved } });
    tell({ type: "sum", right });
    playNote(right ? 3 + recommendedTier * 2 : 1, soundEnabled);
  };

  return (
    <ToyCard
      id="toy-climb"
      tone="night"
      title="It moves to meet you."
      body="Miss one, and the next is kinder."
    >
      <div className="grid items-center gap-4 lg:grid-cols-5 lg:gap-10">
        <div className="-mx-4 sm:mx-0 lg:col-span-3">
          <div ref={boxRef} aria-hidden="true" data-inview="false" className="relative aspect-[4/3] sm:aspect-[7/4]">
            <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${status === "live" ? "" : "invisible"}`} />
            {status !== "live" && <ClimbDrawing tier={tier} happy={last.kind === "right"} />}
          </div>
          <ol className="grid grid-cols-3 gap-2 px-2 text-center text-sm font-bold sm:text-base">
            {([1, 2, 3] as Tier[]).map((t) => (
              <li key={t} aria-current={tier === t ? "step" : undefined} className={tier === t ? "mx-auto border-b-4 border-white pb-1 text-white" : "text-[var(--plum-100)]"}>
                {LEDGE[t]}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl bg-white p-4 sm:p-6 text-center text-[var(--plum-900)] lg:col-span-2">
          <p className="text-3xl sm:text-4xl font-bold" aria-live="polite">
            {sum.a} + {sum.b} = ?
          </p>
          <div className="grid grid-cols-3 gap-3">
            {sum.options.map((n) => (
              <button key={`${turn}-${n}`} type="button" onClick={() => answer(n)} className="btn-3d btn-3d-card text-2xl">
                {n}
              </button>
            ))}
          </div>
          <p role="status" aria-live="polite" className="flex min-h-12 items-center justify-center text-balance text-base font-semibold">
            {noteFor(climb)}
          </p>
        </div>
      </div>
    </ToyCard>
  );
}

/** The flat version, for devices without 3D. */
function ClimbDrawing({ tier, happy }: { tier: Tier; happy: boolean }) {
  const [x, y] = ([[6, 57], [42, 39], [74, 20]] as const)[tier - 1];
  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl">
      <svg viewBox="0 0 500 375" className="absolute inset-0 h-full w-full">
        <path d="M0 281 H160 Q172 281 172 269 V225 Q172 213 184 213 H326 Q338 213 338 201 V154 Q338 142 350 142 H500 V375 H0Z" fill="var(--teal-500)" />
        <path d="M474 142 V86 M474 86 L440 98 L474 112" stroke="#FFFDF7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="var(--rose-400)" />
      </svg>
      <div style={{ transform: `translate(${x}%, ${y}%)` }} className="absolute inset-0 transition-transform duration-300 ease-out">
        <MoyoStill pose={happy ? "cheer" : "smile"} className="aspect-square w-[20%]" />
      </div>
    </div>
  );
}
