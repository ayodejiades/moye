/**
 * Energy check in at the start of a session (features.md B10, SPEC.md 5.3).
 *
 * Three choices, no score, nothing leaves the device. A tired child gets the easiest
 * few questions, so the session still ends well rather than ending in
 * frustration. Never framed as a rating of the child: this is how the session starts,
 * not how the child is doing.
 *
 * Everything is a pure function so the same answer always produces the same plan.
 */

export type EnergyLevel = "full" | "okay" | "tired";

export const ENERGY_LEVELS: { id: EnergyLevel; label: string; blurb: string }[] = [
  { id: "full", label: "Full of energy", blurb: "Ready to go." },
  { id: "okay", label: "Okay", blurb: "Doing fine." },
  { id: "tired", label: "Tired", blurb: "A short, easy lesson." },
];

/** Questions in a tired session: the gentlest few, then rest. */
export const TIRED_QUESTIONS = 3;

/** What one lesson serves. Only tired changes it: easiest first, and fewer. */
export function sessionQuestions<Q extends { tier: number }>(energy: EnergyLevel | null, questions: readonly Q[]): Q[] {
  if (energy !== "tired") return [...questions];
  return [...questions].sort((a, b) => a.tier - b.tier).slice(0, TIRED_QUESTIONS);
}

export const ENERGY_STORAGE_KEY = "moye_energy_checkin";

/** The stored check in, if this learner gave it today. Anything else is no answer. */
export function todaysEnergy(stored: string | null, who: string, now = new Date()): EnergyLevel | null {
  try {
    const saved = JSON.parse(stored ?? "null");
    if (saved?.who !== who || new Date(saved.at).toDateString() !== now.toDateString()) return null;
    return ENERGY_LEVELS.some((l) => l.id === saved.energy) ? saved.energy : null;
  } catch {
    return null;
  }
}

/** One warm line for the start of the session. Never mentions a score or a target. */
export function energyGreeting(name: string, energy: EnergyLevel): string {
  const who = name.trim() || "friend";
  if (energy === "tired") return `No problem at all, ${who}. Rest any time you like.`;
  if (energy === "okay") return `Good to see you, ${who}.`;
  return `Great to see you, ${who}.`;
}

/**
 * Minutes of focus held, from measured attempt timestamps only (features.md B2 asks for
 * the same honesty). Returns whole minutes, or null when there is nothing measured.
 *
 * `maxGapMs` bounds what counts as one sitting. Without it a child who opens the app on
 * Monday and again on Friday would be reported as having focused for 1440 minutes, which
 * is simply untrue. Anything longer than the gap is treated as a break and not counted.
 */
export function focusMinutesHeld(timestamps: number[], maxGapMs = DEFAULT_SESSION_GAP_MS): number | null {
  const valid = timestamps.filter((t) => Number.isFinite(t)).sort((a, b) => a - b);
  if (valid.length < 2) return null;
  const spanMs = valid[valid.length - 1] - valid[0];
  const minutes = Math.round(spanMs / 60_000);
  // Under a minute of real measurement is noise, not focus. Say nothing rather than guess.
  if (minutes < 1) return null;
  const gap = Number.isFinite(maxGapMs) && maxGapMs > 0 ? maxGapMs : DEFAULT_SESSION_GAP_MS;
  return Math.min(minutes, Math.round(gap / 60_000));
}

/** A gap longer than this means the child stopped, so the span is not one sitting. */
export const DEFAULT_SESSION_GAP_MS = 90 * 60_000;

/**
 * Longest single sitting across many timestamps, for a class summary where the whole
 * history is being looked at at once. Same honesty rules as focusMinutesHeld.
 */
export function longestSessionMinutes(
  timestamps: number[],
  maxGapMs = DEFAULT_SESSION_GAP_MS,
): number | null {
  const valid = timestamps.filter((t) => Number.isFinite(t)).sort((a, b) => a - b);
  if (valid.length < 2) return null;
  const gap = Number.isFinite(maxGapMs) && maxGapMs > 0 ? maxGapMs : DEFAULT_SESSION_GAP_MS;

  let best = 0;
  let start = valid[0];
  let previous = valid[0];
  for (const t of valid.slice(1)) {
    if (t - previous > gap) {
      best = Math.max(best, previous - start);
      start = t;
    }
    previous = t;
  }
  best = Math.max(best, previous - start);

  const minutes = Math.round(best / 60_000);
  return minutes >= 1 ? minutes : null;
}
