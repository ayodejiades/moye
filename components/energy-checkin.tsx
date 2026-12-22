"use client";

import { useState } from "react";
import { useMoyeStore } from "@/lib/moye-store";
import { ENERGY_LEVELS, energyGreeting, storeEnergy, storedEnergy, type EnergyLevel } from "@/lib/energy";

/**
 * How is your energy right now? (features.md B10)
 *
 * Three buttons, no score, no timer, and the button above closes it again. Nothing leaves the device.
 * A tap keeps the answer, and opening this again the same day shows it.
 * The answer sets today's lesson length (sessionQuestions in lib/energy.ts).
 */
export function EnergyCheckIn({ onDone }: { onDone: () => void }) {
  const { state } = useMoyeStore();
  const [chosen, setChosen] = useState<EnergyLevel | null>(() => storedEnergy(state.currentProfileId));

  function choose(energy: EnergyLevel) {
    setChosen(energy);
    storeEnergy(state.currentProfileId, energy);
  }

  return (
    <section
      aria-label="How is your energy?"
      data-demo="energy-checkin"
      className="w-full max-w-2xl bg-white rounded-3xl p-4 sm:p-6 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        {ENERGY_LEVELS.map((level) => {
          const selected = chosen === level.id;
          return (
            <button
              key={level.id}
              type="button"
              data-demo={`energy-${level.id}`}
              aria-pressed={selected}
              onClick={() => choose(level.id)}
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

      <p role="status" className="text-base font-semibold text-[var(--plum-900)]">
        {chosen ? energyGreeting(state.activeProfileName, chosen) : "Stays on this device."}
      </p>
      {chosen && (
        <button type="button" data-demo="energy-continue" onClick={onDone} className="btn-3d btn-3d-plum self-start text-base">
          Done
        </button>
      )}
    </section>
  );
}
