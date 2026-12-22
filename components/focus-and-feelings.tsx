"use client";

import { useEffect, useRef, useState } from "react";
import { useMoyeStore } from "@/lib/moye-store";
import { useAccessibility } from "@/lib/accessibility-context";
import {
  BREATHING_ROUNDS,
  breathPhaseAt,
  breathPhasePrompt,
  breathScale,
  breathingTotalSeconds,
  buildBreakPlan,
  FEELINGS,
  feelingById,
  focusOpeningLine,
} from "@/lib/focus-feelings";
import { ChildMoyo } from "@/components/child-moyo";

/** What the panel shows. Each view carries its own choice, so a feeling cannot linger behind a break. */
type View =
  | { at: "choose" }
  | { at: "breathe" }
  | { at: "feelings"; feeling: string | null }
  | { at: "break"; minutes: number };

const CHOOSE: View = { at: "choose" };
const OPTIONS: { label: string; view: View }[] = [
  { label: "Breathe with Moyo", view: { at: "breathe" } },
  { label: "What am I feeling?", view: { at: "feelings", feeling: null } },
  { label: "Plan a break", view: { at: "break", minutes: 15 } },
];

/**
 * Focus and feelings (features.md B2). Ungraded and optional: there is no score, no
 * timer and no right answer here. A child can breathe, name a feeling, or plan a break.
 */
export function FocusAndFeelings() {
  const { state } = useMoyeStore();
  const { reducedMotion } = useAccessibility();
  const [view, show] = useState<View>(CHOOSE);

  const cycle = breathingTotalSeconds();

  return (
    <section
      aria-label="Need a moment?"
      data-demo="focus-feelings"
      className="w-full max-w-2xl bg-white border-2 border-[var(--border)] rounded-2xl p-4 flex flex-col gap-4"
    >
      {view.at === "choose" && (
        <>
          <p className="text-base text-[var(--fg-muted)]">{focusOpeningLine(state.activeProfileName)}</p>
          <div className="flex flex-col gap-2">
            {OPTIONS.map((option) => (
              <button
                key={option.view.at}
                type="button"
                data-demo={`focus-${option.view.at}`}
                onClick={() => show(option.view)}
                className="text-left rounded-xl border-2 border-[var(--border)] bg-white p-3 transition-colors hover:bg-[var(--paper)]"
              >
                <span className="block text-base font-bold text-[var(--plum-900)]">{option.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {view.at === "breathe" && (
        <BreathingView
          cycleSeconds={cycle}
          reducedMotion={reducedMotion}
          onDone={() => show(CHOOSE)}
        />
      )}

      {view.at === "feelings" && (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-[var(--plum-900)]">What am I feeling?</h2>
          <div className="flex flex-wrap gap-2">
            {FEELINGS.map((option) => (
              <button
                key={option.id}
                type="button"
                data-demo={`feeling-${option.id}`}
                aria-pressed={view.feeling === option.id}
                onClick={() => show({ at: "feelings", feeling: option.id })}
                className={`text-base font-semibold px-3 min-h-11 inline-flex items-center rounded-lg border transition-colors ${
                  view.feeling === option.id
                    ? "bg-[var(--plum-700)] text-white border-[var(--plum-700)]"
                    : "bg-[var(--paper)] text-[var(--plum-900)] border-[var(--border)]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          {/* Announced, and never a verdict. */}
          <p aria-live="polite" className="text-base text-[var(--plum-900)] font-semibold min-h-12">
            {view.feeling ? feelingById(view.feeling)?.suggestion : "Pick the closest word."}
          </p>
          <BackButton onClick={() => show(CHOOSE)} />
        </div>
      )}

      {view.at === "break" && (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-[var(--plum-900)]">Plan a break</h2>
          <p className="text-base text-[var(--fg-muted)]">How much is there to do?</p>
          <div className="flex flex-wrap gap-2">
            {[5, 10, 15, 20, 30].map((value) => (
              <button
                key={value}
                type="button"
                data-demo={`break-${value}`}
                aria-pressed={view.minutes === value}
                onClick={() => show({ at: "break", minutes: value })}
                className={`text-base font-semibold px-3 min-h-11 inline-flex items-center rounded-lg border transition-colors ${
                  view.minutes === value
                    ? "bg-[var(--plum-700)] text-white border-[var(--plum-700)]"
                    : "bg-[var(--paper)] text-[var(--plum-900)] border-[var(--border)]"
                }`}
              >
                {value} minutes
              </button>
            ))}
          </div>
          <ol className="flex flex-col gap-1">
            {buildBreakPlan(view.minutes, 5).map((step, i) => (
              <li
                key={`${step.label}-${i}`}
                className={`text-base px-3 py-2 rounded-lg border ${
                  step.label.startsWith("Rest")
                    ? "bg-[var(--plum-100)] border-[var(--border)] text-[var(--fg-muted)]"
                    : "bg-white border-[var(--border)] text-[var(--plum-900)] font-semibold"
                }`}
              >
                {step.label}
              </li>
            ))}
          </ol>
          <BackButton onClick={() => show(CHOOSE)} />
        </div>
      )}
    </section>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-base font-semibold text-[var(--plum-700)] hover:underline min-h-11 inline-flex items-center self-start"
    >
      Back
    </button>
  );
}

/**
 * The breathing ring. The animation is driven by a class rather than a keyframe, and it
 * is switched off entirely under Calm Motion or the OS reduced motion setting, where the
 * phase text alone carries the pattern.
 */
function BreathingView({
  cycleSeconds,
  reducedMotion,
  onDone,
}: {
  cycleSeconds: number;
  reducedMotion: boolean;
  onDone: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const still = reducedMotion;
  const phase = breathPhaseAt(elapsed);
  // The round is worked out from the clock, so the two can never disagree.
  const round = Math.floor(elapsed / cycleSeconds) + 1;

  // Pure updater (Strict Mode runs these twice). The clock wraps after the last round.
  function advance() {
    setElapsed((e) => (e + 1 >= cycleSeconds * BREATHING_ROUNDS ? 0 : e + 1));
  }

  // With reduced motion nothing ticks, so the child steps through the pattern by hand.
  function nextPhase() {
    setElapsed((e) => {
      const here = breathPhaseAt(e);
      let next = e;
      do {
        next = next + 1 >= cycleSeconds * BREATHING_ROUNDS ? 0 : next + 1;
      } while (next !== e && breathPhaseAt(next) === here);
      return next;
    });
  }

  // One step per second. Only started when the motion is welcome, and always cleared.
  const [running, setRunning] = useState(true);
  useTicker(running && !still, advance);

  const pose = phase.phase === "rest" ? "sleepy" : "smile";

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-bold text-[var(--plum-900)]">Breathe with Moyo</h2>

      <div className="flex items-center gap-4">
        <ChildMoyo pose={pose} size={88} />
        <div
          aria-hidden="true"
          className="w-20 h-20 rounded-full border-2 border-[var(--plum-500)] bg-[var(--plum-100)] shrink-0"
          style={{
            transform: `scale(${still ? 1 : breathScale(phase.phase)})`,
            transition: still ? "none" : "transform 900ms ease-in-out",
          }}
        />
        <div className="flex-1">
          {/* Announced each phase, so the pattern works without seeing the ring. */}
          <p aria-live="polite" className="text-base font-bold text-[var(--plum-900)]">
            {breathPhasePrompt(phase.phase)}
          </p>
          <p className="text-base text-[var(--fg-muted)] mt-1">
            Round {round} of {BREATHING_ROUNDS}. Stop whenever.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {still ? (
          <button type="button" onClick={nextPhase} className="btn-3d btn-3d-card text-base">
            Next step
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="btn-3d btn-3d-card text-base"
          >
            {running ? "Pause" : "Continue"}
          </button>
        )}
        <BackButton onClick={onDone} />
      </div>
    </div>
  );
}

/**
 * Advances the breathing pattern once per second while enabled. The interval is always
 * cleared on unmount and whenever the pattern is paused.
 */
function useTicker(enabled: boolean, tick: () => void) {
  // Keep the latest callback in an effect rather than writing the ref during render.
  const savedTick = useRef(tick);
  useEffect(() => {
    savedTick.current = tick;
  });
  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => savedTick.current(), 1000);
    return () => window.clearInterval(id);
  }, [enabled]);
}
