/**
 * Days of practice (SPEC.md §5.4)
 *
 * - Every new day with practice adds one. Practising again on the same day changes nothing.
 * - A day off costs nothing and the count never goes back down, so there is nothing to lose by resting.
 * - Days are the learner's own local date (YYYY-MM-DD).
 *
 * `freezes` and `restTokens` are left from an older rule. They are kept so saved progress still opens.
 */

export interface SparkStreakState {
  sparkCount: number;
  freezes: number;
  restTokens: number;
  lastActiveDate: string; // YYYY-MM-DD
  message: string;
}

export function calculateStreakUpdate(
  current: SparkStreakState,
  todayDate: string // YYYY-MM-DD
): SparkStreakState {
  // Counts are whole drops and tokens from a zero floor; sanitize once so a
  // negative or fractional stored value cannot leak into the next state.
  const state: SparkStreakState = {
    sparkCount: validCount(current.sparkCount),
    freezes: validCount(current.freezes),
    restTokens: validCount(current.restTokens),
    lastActiveDate: current.lastActiveDate,
    message: current.message,
  };

  if (!state.lastActiveDate) {
    return {
      sparkCount: 1,
      freezes: state.freezes,
      restTokens: state.restTokens,
      lastActiveDate: todayDate,
      message: "1 day of practice. Great start.",
    };
  }

  if (state.lastActiveDate === todayDate) {
    return {
      ...state,
      message: "Today is already counted.",
    };
  }

  // Calculate day difference
  const lastDate = new Date(state.lastActiveDate + "T00:00:00Z");
  const thisDate = new Date(todayDate + "T00:00:00Z");
  if (!isCalendarDate(state.lastActiveDate) || !isCalendarDate(todayDate)) {
    // An unreadable date is reported, never stored: writing it would poison
    // every future calculation, and resetting on it would punish the learner.
    return {
      ...state,
      message: "Moyo could not read that date, so nothing changed.",
    };
  }
  const diffDays = Math.round((thisDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 1) {
    // A date before the last active day is stale input (clock skew, replayed
    // request), not a missed day: counting it would inflate the spark and move
    // lastActiveDate backwards in time.
    return {
      ...state,
      message: "That day is already behind you, so nothing changed.",
    };
  }

  const sparkCount = state.sparkCount + 1;
  return {
    ...state,
    sparkCount,
    lastActiveDate: todayDate,
    message: diffDays === 1 ? `${sparkLabel(sparkCount)}.` : `Welcome back! ${sparkLabel(sparkCount)}.`,
  };
}

/** A learner's record after practising today. */
export function sparkAfterPractice(current: SparkStreakState | null | undefined, day: string): SparkStreakState {
  const before = current ?? { sparkCount: 0, freezes: 0, restTokens: 0, lastActiveDate: "", message: "" };
  const next = calculateStreakUpdate(before, day);
  return next.lastActiveDate === before.lastActiveDate ? before : next;
}

/** How a learner sees it. */
export function sparkLabel(count: number): string {
  return count === 1 ? "1 day of practice" : `${count} days of practice`;
}

/** A count of sparks, freezes, or tokens is a finite, non-negative whole number. */
function validCount(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

/** Strict YYYY-MM-DD naming a real calendar day (rejects 2026-02-30, junk, etc.). */
function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(`${value}T00:00:00Z`);
  return (
    Number.isFinite(dt.getTime()) &&
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() + 1 === m &&
    dt.getUTCDate() === d
  );
}
