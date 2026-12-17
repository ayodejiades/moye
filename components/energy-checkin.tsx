"use client";

import { useState } from "react";
import { useMoyeStore } from "@/lib/moye-store";
import {
  ENERGY_LEVELS,
  energyGreeting,
  ENERGY_STORAGE_KEY,
  type EnergyLevel,
} from "@/lib/energy";
import { ChildMoyin } from "@/components/child-moyin";

/**
 * How is your energy right now? (features.md B10)
 *
 * Three buttons, no score, no timer, and it can be skipped. Nothing leaves the device.
 * The lesson reads today's answer: tired serves a short, easy one (lib/energy.ts).
 */
export function EnergyCheckIn({ onStart }: { onStart: (energy: EnergyLevel) => void }) {
  const { state } = useMoyeStore();
  const [chosen, setChosen] = useState<EnergyLevel | null>(null);

  function begin() {
    if (!chosen) return;
    try {
      window.localStorage.setItem(ENERGY_STORAGE_KEY, JSON.stringify({ energy: chosen, at: Date.now(), who: state.activeProfileName }));
    } catch {
      // Storage is a bonus here: the session works without remembering the answer.
    }
    onStart(chosen);
  }

  return (
    <section
      aria-labelledby="energy-heading"
      data-demo="energy-checkin"
      className="w-full max-w-2xl bg-white rounded-3xl p-6 flex flex-col gap-4"
    >
      <div className="flex items-center gap-4">
        <ChildMoyin pose={chosen === "tired" ? "sleepy" : "smile"} size={72} />
        <div>
          <h2 id="energy-heading" className="text-lg font-bold text-[var(--plum-900)]">
            How is your energy right now?
          </h2>
          <p className="text-base text-[var(--fg-muted)] mt-1">
            Your answer stays on this device.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {ENERGY_LEVELS.map((level) => {
          const selected = chosen === level.id;
          return (
            <button
              key={level.id}
              type="button"
              data-demo={`energy-${level.id}`}
              aria-pressed={selected}
              onClick={() => setChosen(level.id)}
              className={`text-left rounded-xl border-2 p-3 transition-colors ${
                selected
                  ? "bg-[var(--plum-100)] border-[var(--plum-700)]"
                  : "bg-white border-[var(--border)] hover:bg-[var(--paper)]"
              }`}
            >
              <span className="block text-base font-bold text-[var(--plum-900)]">{level.label}</span>
              <span className="block text-base text-[var(--fg-muted)] mt-0.5">{level.blurb}</span>
            </button>
          );
        })}
      </div>

      {chosen && (
        <p className="text-base text-[var(--plum-900)] font-semibold">
          {energyGreeting(state.activeProfileName, chosen)}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-demo="energy-continue"
          disabled={!chosen}
          onClick={begin}
          className={`btn-3d btn-3d-plum text-base ${chosen ? "" : "opacity-50 cursor-not-allowed"}`}
        >
          Done
        </button>
        <button
          type="button"
          onClick={() => onStart("okay")}
          className="text-base font-semibold text-[var(--plum-700)] hover:underline min-h-11 inline-flex items-center"
        >
          Not now
        </button>
      </div>
    </section>
  );
}
