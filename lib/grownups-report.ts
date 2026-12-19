/**
 * The grown ups report, built only from one learner's own saved attempts.
 *
 * Pure: no storage, no clock (the caller passes `now`). A learner's attempts are filtered
 * to the date window first, then grouped by skill. Nothing here ranks learners or turns an
 * estimate into a grade, and a percentage appears only when there is enough evidence for it.
 */
import type { AttemptLog } from "./moye-store";

export const WINDOW_DAYS = 7;
/** The same question answered again inside this gap is a retry of that sitting, not a new first answer. */
export const SITTING_GAP_MS = 10 * 60_000;
/** Fewer first answers than this and no percentage is shown. */
export const MIN_FOR_PERCENT = 5;
const DAY_MS = 86_400_000;

export type Advice = "together" | "guided" | "keep-going" | "unfamiliar";

export interface SkillRow {
  skillId: string;
  /** Questions answered for the first time in a sitting. */
  offered: number;
  /** First answers that were right with no help. */
  independentCorrect: number;
  /** Questions missed first and then solved in the same sitting. */
  assistedCorrect: number;
  /** Questions never solved in the window. */
  deferred: number;
  /** Whole percent of first answers that were right, or null when there is too little evidence. */
  percent: number | null;
  /** Most common misconception tag among first misses, when one repeats. */
  repeatedMistake: string | null;
  advice: Advice;
}

export interface Report {
  from: number;
  to: number;
  /** Attempts with no date. They are left out of the window and counted here instead. */
  undated: number;
  attempts: number;
  rows: SkillRow[];
}

export function buildReport(logs: readonly AttemptLog[], now: number, days: number = WINDOW_DAYS): Report {
  const from = now - days * DAY_MS;
  const undated = logs.filter((l) => !l.timestamp).length;
  const inWindow = logs
    .filter((l) => l.timestamp > 0 && l.timestamp >= from && l.timestamp <= now)
    .slice()
    .sort((a, b) => a.timestamp - b.timestamp || a.id.localeCompare(b.id));

  // Sittings per question: a new one starts when the gap since that question's previous attempt is long.
  type Sitting = { skillId: string; first: AttemptLog; solved: boolean; lastAt: number };
  const open = new Map<string, Sitting>();
  const sittings: Sitting[] = [];
  for (const log of inWindow) {
    const current = open.get(log.questionId);
    if (!current || log.timestamp - current.lastAt > SITTING_GAP_MS) {
      const created: Sitting = { skillId: log.skillId, first: log, solved: log.isCorrect, lastAt: log.timestamp };
      open.set(log.questionId, created);
      sittings.push(created);
    } else {
      current.lastAt = log.timestamp;
      if (log.isCorrect) current.solved = true;
    }
  }

  const bySkill = new Map<string, Sitting[]>();
  for (const s of sittings) bySkill.set(s.skillId, [...(bySkill.get(s.skillId) ?? []), s]);

  const rows: SkillRow[] = [...bySkill.entries()]
    .map(([skillId, list]) => {
      const independentCorrect = list.filter((s) => s.first.isCorrect).length;
      const assistedCorrect = list.filter((s) => !s.first.isCorrect && s.solved).length;
      const deferred = list.filter((s) => !s.solved).length;
      const offered = list.length;
      const misses = new Map<string, number>();
      for (const s of list) {
        const tag = s.first.misconceptionTag;
        if (!s.first.isCorrect && tag) misses.set(tag, (misses.get(tag) ?? 0) + 1);
      }
      const top = [...misses.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
      const repeatedMistake = top && top[1] >= 2 ? top[0] : null;
      const percent = offered >= MIN_FOR_PERCENT ? Math.round((independentCorrect / offered) * 100) : null;
      return { skillId, offered, independentCorrect, assistedCorrect, deferred, percent, repeatedMistake,
        advice: adviceFor(offered, independentCorrect, repeatedMistake) };
    })
    .sort((a, b) => a.skillId.localeCompare(b.skillId));

  return { from, to: now, undated, attempts: inWindow.length, rows };
}

/** Plain next steps. None of them is a verdict on the child. */
export function adviceFor(offered: number, independentCorrect: number, repeatedMistake: string | null): Advice {
  if (independentCorrect === 0) return "together";
  if (repeatedMistake) return "guided";
  if (offered >= MIN_FOR_PERCENT && independentCorrect / offered >= 0.8) return "unfamiliar";
  return "keep-going";
}

export const ADVICE_WORDS: Record<Advice, string> = {
  together: "Try this together. Sit beside them and talk it through.",
  guided: "The same slip came up more than once. Practise a few of these slowly with them.",
  "keep-going": "Keep practising a little at a time.",
  unfamiliar: "Going well. Ask them to try something new with this away from the screen.",
};
