/** A child's own week, read from their saved answers. It never compares children and never counts a day off. */
import type { AttemptLog } from "./moye-store";
import { localDay } from "./honey";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export interface PracticeDay {
  name: (typeof DAYS)[number];
  practised: boolean;
}

/** Midnight at the start of this Monday, on the child's own clock. */
function weekStart(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
}

export function practiceWeek(logs: Pick<AttemptLog, "timestamp">[], now: Date): PracticeDay[] {
  const practised = new Set(logs.map((log) => localDay(new Date(log.timestamp))));
  const monday = weekStart(now);
  return DAYS.map((name, i) => ({
    name,
    practised: practised.has(localDay(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i))),
  }));
}

/** Skills the child got right for the first time since Monday. */
export function newSkillsThisWeek(logs: Pick<AttemptLog, "timestamp" | "skillId" | "isCorrect">[], now: Date): number {
  const first = new Map<string, number>();
  for (const log of logs) {
    if (log.isCorrect) first.set(log.skillId, Math.min(log.timestamp, first.get(log.skillId) ?? Infinity));
  }
  const monday = weekStart(now).getTime();
  return [...first.values()].filter((at) => at >= monday).length;
}
