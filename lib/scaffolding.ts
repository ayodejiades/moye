/**
 * Worked example, then fade (features.md B5, SPEC.md 6.4).
 *
 * A child meeting a new skill gets one solved example first, read aloud, with the steps
 * visible. On later tiers the steps are taken away. The scaffolding is withdrawn as the
 * child gets closer to the skill, never as a punishment for a wrong answer.
 *
 * Pure functions, so "which scaffold does this question get" has one answer that the
 * tests pin down.
 */

import { AUTHORED_EXAMPLES, kindOf } from "./worked-examples";

/** Tiers that still get the full worked steps. */
export const SUPPORTED_TIERS: readonly number[] = [1];
/** Tier that gets the steps hidden but the example prompt still read aloud. */
export const PROMPT_ONLY_TIER = 2;

/** How much help a question should carry. */
export type ScaffoldLevel = "full" | "prompt-only" | "none";

export interface WorkedStep {
  /** Short label for the step, e.g. "Start with 4". */
  label: string;
}

export interface WorkedExample {
  /** The question, already rendered through the theme and locale. */
  prompt: string;
  /** Text for read aloud, written so a child can follow it without seeing the screen. */
  readAloud: string;
  /** The steps, empty once the scaffolding is faded out. */
  steps: WorkedStep[];
  /** The answer, revealed as worked rather than as a score. */
  answer: string;
}

export interface ScaffoldPlan {
  level: ScaffoldLevel;
  example: WorkedExample | null;
}

/**
 * Picks the question to work through as the example.
 *
 * It must be a DIFFERENT question from the one the child is about to answer, or the "try one" becomes
 * copying, and it must ask for the same thing: a first sound question gets a first sound example. An
 * example written for this question comes first, then another question of the same kind, no harder if
 * there is one. Returns null when neither exists: no example is better than one that misleads.
 */
export function pickExampleSource<T extends { id: string; skillId: string; tier: number; promptTemplate?: string }>(
  questions: readonly T[],
  current: { id: string; skillId: string; tier: number; promptTemplate?: string },
): T | null {
  const authored = AUTHORED_EXAMPLES[current.id];
  if (authored) return authored as unknown as T;
  const kind = kindOf(current);
  const others = questions.filter((q) => q.skillId === current.skillId && q.id !== current.id && kindOf(q) === kind);
  if (others.length === 0) return null;
  const sameOrEasier = others.filter((q) => q.tier <= current.tier);
  const pool = sameOrEasier.length > 0 ? sameOrEasier : others;
  return pool[pool.length - 1];
}

/** True when a solved example comes before this question. */
export function needsExample<T extends { id: string; skillId: string; tier: number }>(
  questions: readonly T[],
  current: T,
  seenSkills: readonly string[],
): boolean {
  return (
    !seenSkills.includes(current.skillId) &&
    SUPPORTED_TIERS.includes(current.tier) &&
    pickExampleSource(questions, current) !== null
  );
}

/**
 * Chooses the scaffold for a question.
 *
 * The worked example is only ever shown for the first time a child meets a skill at a
 * supported tier. `alreadySeenSkill` is what makes it fade: once the child has worked
 * through the example for this skill, later questions carry no steps.
 */
export function scaffoldForQuestion(input: {
  tier: number;
  prompt: string;
  readAloud: string;
  answer: string;
  hint: string;
  /** Has this child already been shown the worked example for this skill? */
  alreadySeenSkill: boolean;
}): ScaffoldPlan {
  const steps = buildSteps(input.hint);

  if (input.alreadySeenSkill) {
    // Faded: the question stands on its own, the hint stays one tap away.
    return { level: input.tier <= PROMPT_ONLY_TIER ? "prompt-only" : "none", example: null };
  }

  if (input.tier <= SUPPORTED_TIERS[SUPPORTED_TIERS.length - 1]) {
    return {
      level: "full",
      example: {
        prompt: input.prompt,
        readAloud: input.readAloud,
        steps,
        answer: input.answer,
      },
    };
  }

  return { level: "none", example: null };
}

/**
 * Turns a hint into steps, one for each sentence. The hints in the lesson bank are written
 * as whole sentences, so a step is never a bare number or half a thought.
 */
export function buildSteps(hint: string): WorkedStep[] {
  return hint
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.replace(/[.!]$/, "").trim())
    .filter((part) => part.length > 0)
    .map((label) => ({ label }));
}

/** The last line of a worked example, on screen and read aloud. */
export function answerLine(answer: string): string {
  return `The answer is: ${answer.replace(/\.$/, "")}.`;
}

/** A worked example as it is read aloud: the question, each step, the answer. */
export function exampleLines(prompt: string, steps: WorkedStep[], answer: string): string[] {
  return [prompt, ...steps.map((s) => s.label), answerLine(answer)];
}

/**
 * One warm line introducing the example. Never says "this is easy" or implies the
 * child cannot do it alone.
 */
export function exampleIntro(skillTitle: string, isFirst: boolean): string {
  if (isFirst) return `Let us look at one together before you try. This is ${skillTitle}.`;
  return "Here is one more worked through together.";
}

/** Whether the steps panel should be visible at all. */
export function shouldShowSteps(plan: ScaffoldPlan): boolean {
  return plan.level === "full" && plan.example !== null && plan.example.steps.length > 0;
}
