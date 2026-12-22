"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";
import { useAccessibility } from "@/lib/accessibility-context";
import { playNote } from "@/lib/audio";
import { CheckIcon, RetryIcon } from "@/components/ui/svg-icons";
import { FlowerPatches } from "./flower-patches";
import { useLandingWorld } from "./landing-world";
import { MoyoStill } from "./moyo-still";
import { ToyCard } from "./toy-card";

/** left and top are percentages of the play area. Together the tiles almost hide the question. */
const NOISE = [
  { text: "Hurry up", left: 3, top: 5, turn: -7, look: "bg-[var(--plum-700)] text-white" },
  { text: "Tick tock", left: 35, top: 3, turn: 5, look: "bg-white text-[var(--plum-900)]" },
  { text: "Buy now", left: 69, top: 5, turn: 8, look: "bg-[var(--rose-400)] text-[var(--plum-900)]" },
  { text: "Beep beep", left: 8, top: 29, turn: 6, look: "bg-[var(--rose-400)] text-[var(--plum-900)]" },
  { text: "You are late", left: 48, top: 29, turn: -5, look: "bg-[var(--plum-900)] text-white" },
  { text: "Level lost", left: 2, top: 53, turn: 4, look: "bg-white text-[var(--plum-900)]" },
  { text: "Ping ping", left: 38, top: 55, turn: -5, look: "bg-[var(--plum-700)] text-white" },
  { text: "Five unread", left: 10, top: 79, turn: 5, look: "bg-[var(--rose-400)] text-[var(--plum-900)]" },
  { text: "Sale ends", left: 55, top: 80, turn: 4, look: "bg-[var(--plum-900)] text-white" },
  { text: "Faster", left: 75, top: 52, turn: -8, look: "bg-white text-[var(--plum-900)]" },
] as const;

const ANSWER = 8;

/** The question can only be answered once the noise is gone, so a pick exists only in the quiet. */
type Room = { at: "noisy"; gone: number[] } | { at: "quiet"; pick: number | null };

export function NoiseToy() {
  const { soundEnabled } = useAccessibility();
  const { tell } = useLandingWorld();
  const [room, setRoom] = useState<Room>({ at: "noisy", gone: [] });
  const area = useRef<HTMLDivElement>(null);
  const quiet = room.at === "quiet";
  const pick = quiet ? room.pick : null;
  const left = quiet ? 0 : NOISE.length - room.gone.length;
  const right = pick === ANSWER;

  const clear = (i: number, e: MouseEvent) => {
    if (room.at === "quiet") return;
    const next = [...room.gone, i];
    setRoom(next.length === NOISE.length ? { at: "quiet", pick: null } : { at: "noisy", gone: next });
    playNote(NOISE.length - next.length, soundEnabled);
    // Keyboard users keep their place: focus moves to the next noisy tile.
    if (e.detail === 0) {
      const after = NOISE.findIndex((_, n) => !next.includes(n));
      area.current?.querySelector<HTMLElement>(`[data-noise="${after}"]`)?.focus();
    }
  };

  const answer = (n: number) => {
    setRoom({ at: "quiet", pick: n });
    if (n === ANSWER) tell({ type: "found-eight" });
    playNote(n === ANSWER ? 7 : 1, soundEnabled);
  };

  return (
    <ToyCard
      id="toy-noise"
      tone="plum"
      title="Tap the noise away."
      body="One question is hiding underneath."
    >
      <div ref={area} className={`relative min-h-[370px] sm:min-h-[400px] flex-1 overflow-hidden rounded-2xl transition-colors duration-300 ${quiet ? "bg-[#DDF1F3]" : "bg-white"}`}>
        {quiet && (
          <div aria-hidden="true" className="pop-in absolute inset-0">
            <Image src="/moyo/meadow.webp" alt="" width={1400} height={640} unoptimized className="absolute bottom-0 left-0 h-60 w-full object-cover object-bottom sm:h-64" />
            <div className="absolute inset-x-0 bottom-4 flex items-end justify-center gap-1 px-2 sm:gap-6">
              <FlowerPatches last={pick === null ? "empty" : right ? "grown" : "hint"} />
              <MoyoStill pose={right ? "cheer" : "smile"} hat={right ? "flowers" : "none"} className="aspect-square w-20 shrink-0 min-[360px]:w-28 sm:w-44" />
            </div>
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex flex-col items-center gap-3 px-4 pt-6 text-center sm:pt-8">
          <p className="text-2xl sm:text-3xl font-bold text-[var(--plum-900)]">2, 4, 6, what comes next?</p>
          <div className={`flex flex-wrap gap-3 ${quiet ? "pop-in" : "invisible"}`}>
            {[7, 8, 9].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => answer(n)}
                aria-pressed={pick === n}
                className={`btn-3d min-w-16 sm:min-w-20 text-2xl ${pick === n && right ? "btn-3d-teal" : "btn-3d-card"} ${pick === n && !right ? "selected" : ""}`}
              >
                {n}
              </button>
            ))}
          </div>
          <p role="status" aria-live="polite" className="flex min-h-8 items-center gap-2 text-balance text-base font-semibold text-[var(--plum-900)]">
            {!quiet && <span className="sr-only">{`${left} noisy things left`}</span>}
            {quiet && pick === null && "Ah. Quiet. Take your time."}
            {quiet && right && (
              <>
                <CheckIcon size={20} />
                Nice thinking! Two more.
              </>
            )}
            {quiet && pick !== null && !right && (
              <>
                <RetryIcon size={20} />
                Almost. Grow two more.
              </>
            )}
          </p>
        </div>

        {NOISE.map((n, i) => {
          const cleared = room.at === "quiet" || room.gone.includes(i);
          return (
            <button
              key={n.text}
              type="button"
              data-noise={i}
              onClick={(e) => clear(i, e)}
              disabled={cleared}
              aria-hidden={cleared || undefined}
              aria-label={`Clear away: ${n.text}`}
              style={{
                left: `${n.left}%`,
                top: `${n.top}%`,
                transform: cleared ? "scale(0.4) rotate(0deg)" : `rotate(${n.turn * 0.7}deg)`,
              }}
              className={`absolute min-h-16 whitespace-nowrap rounded-xl border-2 border-[var(--plum-900)] px-1 text-sm sm:min-h-16 sm:px-8 sm:text-lg font-bold transition duration-200 ${n.look} ${cleared ? "pointer-events-none opacity-0" : "hover:brightness-105"}`}
            >
              {n.text}
            </button>
          );
        })}
      </div>
    </ToyCard>
  );
}
