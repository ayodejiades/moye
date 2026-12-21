"use client";

import { useEffect, useState } from "react";
import { useAccessibility } from "@/lib/accessibility-context";
import { playNote } from "@/lib/audio";
import { computeHoneyReward, DEFAULT_HONEY_CONFIG, type HoneyRewardResult } from "@/lib/honey";
import { useLandingWorld } from "./landing-world";
import { MoyoStill } from "./moyo-still";
import { ToyCard } from "./toy-card";
import { useScene } from "./use-scene";

const CAP = DEFAULT_HONEY_CONFIG.dailyCap;
const loadScene = () => import("@/components/landing/stage/jar").then((m) => m.createJarScene);

/** Tap to fill the jar. Uses the real reward rule (lib/honey.ts), daily cap included. */
export function JarToy() {
  const { soundEnabled } = useAccessibility();
  const { tell } = useLandingWorld();
  const { boxRef, canvasRef, sceneRef, status } = useScene(loadScene);
  const [taps, setTaps] = useState(0);
  /** null is an empty jar. Full or not is read from the reward, never stored beside it. */
  const [reward, setReward] = useState<HoneyRewardResult | null>(null);
  const total = reward?.newDailyTotal ?? 0;
  const full = reward?.hitDailyCap ?? false;

  useEffect(() => {
    if (status === "live") sceneRef.current?.setLevel(total / CAP);
  }, [status, total, sceneRef]);

  const tap = () => {
    if (full) return setReward(null);
    const next = computeHoneyReward(total, taps + 1);
    setReward(next);
    setTaps(taps + 1);
    if (next.hitDailyCap) tell({ type: "jar-full" });
    playNote(next.hitDailyCap ? 9 : Math.floor((next.newDailyTotal / CAP) * 8), soundEnabled);
  };

  return (
    <ToyCard id="toy-jar" tone={full ? "night" : "honey"} title="Enough is enough." body="The jar fills up, then Moyo goes to bed.">
      <button
        type="button"
        onClick={tap}
        aria-label={full ? "Empty the jar for a new day" : "Add honey to the jar"}
        className="relative -mx-6 -mb-6 min-h-80 flex-1 rounded-b-3xl focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--plum-700)] sm:-mx-8 sm:-mb-8"
      >
        <div ref={boxRef} aria-hidden="true" data-inview="false" className="absolute inset-0 overflow-hidden rounded-b-3xl">
          <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${status === "live" ? "" : "invisible"}`} />
          {status !== "live" && <JarDrawing level={total / CAP} full={full} />}
        </div>
        <span
          role="status"
          aria-live="polite"
          className="absolute bottom-6 left-1/2 w-max max-w-[90%] -translate-x-1/2 rounded-2xl bg-white px-6 py-3 text-lg font-bold text-[var(--plum-900)] shadow-[0_4px_0_rgba(42,27,77,0.16)]"
        >
          {full ? "Done for today. Sleep well." : reward ? `Plus ${reward.amount} honey` : "Tap to fill the jar"}
        </span>
      </button>
    </ToyCard>
  );
}

/** The flat version, for devices without 3D. Moyo sleeps beside the jar. */
function JarDrawing({ level, full }: { level: number; full: boolean }) {
  return (
    <div className="absolute inset-x-0 bottom-24 flex items-end justify-center gap-2">
      <MoyoStill pose={full ? "sleepy" : "smile"} className="aspect-square w-44" />
      <svg viewBox="0 0 192 224" className="h-44">
        <clipPath id="jar-inside">
          <rect x="16" y="46" width="160" height="170" rx="40" />
        </clipPath>
        <rect x="16" y="46" width="160" height="170" rx="40" fill="#FFFDF7" />
        <g clipPath="url(#jar-inside)">
          <g className="transition-transform duration-300 ease-out" style={{ transform: `translateY(${(1 - level) * 150}px)` }}>
            <path d="M0 62 Q24 52 48 62 T96 62 T144 62 T192 62 V230 H0Z" fill="var(--honey-500)" />
          </g>
        </g>
        <rect x="16" y="46" width="160" height="170" rx="40" fill="none" stroke="var(--plum-900)" strokeWidth="5" />
        <rect x="30" y="20" width="132" height="32" rx="11" fill="var(--plum-700)" stroke="var(--plum-900)" strokeWidth="5" />
      </svg>
    </div>
  );
}
