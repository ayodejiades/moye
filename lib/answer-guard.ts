/** Decides whether a tap on an answer counts. Pure, so the lesson player and its tests share it.
 *
 * A fast double tap can reach the player twice before React renders the first result. Both
 * taps would then see the old phase and the second one could pay honey a second time. The
 * player keeps the phase and the last tap in refs, updates them in the same tick, and asks
 * here before committing anything. STATES L01 to L11: one committed answer, one reward. */
export type GuardPhase = "example" | "asking" | "almost" | "right";
export interface LastTap {
  key: string;
  at: number;
}

export const REPEAT_WINDOW_MS = 400;

export function admitPick(phase: GuardPhase, last: LastTap | null, key: string, now: number): boolean {
  if (phase === "example" || phase === "right") return false;
  if (last && last.key === key && now - last.at >= 0 && now - last.at < REPEAT_WINDOW_MS) return false;
  return true;
}
