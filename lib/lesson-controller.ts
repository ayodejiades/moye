/** One state for one lesson screen: the run through its questions, the turn on the current question,
 * pause, worked examples already seen, the last mastery reading and any save problem.
 * Pure. The page commits the answer to the store first, then sends the outcome here. */
import type { MasteryUpdateResult } from "./mastery";
import type { HoneyRewardResult } from "./honey";
import { firstRun, isLastInRun, nextRun, type Run } from "./lesson-run";
import { firstTurn, nextTurn, type Turn } from "./lesson-turn";

export interface LessonControl<Q extends { id: string; skillId: string }> {
  run: Run<Q>;
  turn: Turn;
  paused: boolean;
  skillsWithExample: string[];
  mastery: MasteryUpdateResult | null;
  saveProblem: string | null;
}

export type LessonEvent<Q extends { id: string; skillId: string }> =
  | { type: "choose"; optionId: string }
  | { type: "answered"; optionId: string; correct: boolean; reward: HoneyRewardResult; mastery: MasteryUpdateResult | null }
  | { type: "notSaved"; message: string }
  | { type: "example-read" }
  | { type: "model" }
  | { type: "retryLast" }
  | { type: "advance"; queue: Q[]; hasExample: boolean }
  | { type: "pause"; value: boolean };

export function startLesson<Q extends { id: string; skillId: string }>(queue: Q[], hasExample: boolean): LessonControl<Q> {
  return {
    run: firstRun(queue),
    turn: firstTurn(hasExample),
    paused: false,
    skillsWithExample: [],
    mastery: null,
    saveProblem: null,
  };
}

/** Answers count only on a question that is asking or after a miss, and never while paused. */
export function canAnswer<Q extends { id: string; skillId: string }>(s: LessonControl<Q>): boolean {
  return !s.paused && (s.turn.phase === "asking" || s.turn.phase === "almost");
}

/** Continue moves on after a right answer, or after a miss (the miss is queued again). Never on the last question, never while paused. */
export function canAdvance<Q extends { id: string; skillId: string }>(s: LessonControl<Q>): boolean {
  return (s.turn.phase === "right" || s.turn.phase === "almost") && !isLastInRun(s.run) && !s.paused;
}

export function lessonReducer<Q extends { id: string; skillId: string }>(s: LessonControl<Q>, e: LessonEvent<Q>): LessonControl<Q> {
  switch (e.type) {
    case "choose":
      return canAnswer(s) ? { ...s, turn: nextTurn(s.turn, e) } : s;
    case "answered": {
      if (!canAnswer(s)) return s;
      return {
        ...s,
        run: nextRun(s.run, e.correct ? { type: "solved" } : { type: "missed" }),
        turn: nextTurn(s.turn, e.correct
          ? { type: "solved", optionId: e.optionId, reward: e.reward }
          : { type: "missed", optionId: e.optionId }),
        mastery: e.mastery ?? s.mastery,
        saveProblem: null,
      };
    }
    case "notSaved":
      return canAnswer(s) ? { ...s, saveProblem: e.message } : s;
    case "example-read": {
      if (s.turn.phase !== "example") return s;
      const skill = s.run.queue[s.run.index]?.skillId;
      return {
        ...s,
        turn: nextTurn(s.turn, { type: "example-read" }),
        skillsWithExample: skill && !s.skillsWithExample.includes(skill) ? [...s.skillsWithExample, skill] : s.skillsWithExample,
      };
    }
    case "model":
      return s.turn.phase === "almost" ? { ...s, turn: nextTurn(s.turn, { type: "model" }) } : s;
    case "retryLast":
      // A miss on the last question queues it again, so the child tries it once more.
      if (!isLastInRun(s.run) || s.turn.phase === "right") return s;
      return { ...s, turn: nextTurn(s.turn, { type: "next", hasExample: false }) };
    case "advance": {
      if (!canAdvance(s)) return s;
      return {
        ...s,
        run: nextRun({ ...s.run, queue: e.queue }, { type: "next" }),
        turn: nextTurn(s.turn, { type: "next", hasExample: e.hasExample }),
        mastery: null,
        saveProblem: null,
      };
    }
    case "pause":
      return { ...s, paused: e.value };
  }
}
