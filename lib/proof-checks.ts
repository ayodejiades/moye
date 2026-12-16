/** The rules shown on /proof, checked for real. Pure, so the page and the tests run the same code. */
import { computeHoneyReward, DEFAULT_HONEY_CONFIG } from "./honey";
import { LEVEL_BANKS } from "./lesson-bank";
import { updatePKnown } from "./mastery";
import { calculateStreakUpdate } from "./streak";
import { renderQuestion, THEME_ORDER } from "./theme-resolver";

export interface ProofCheck {
  id: string;
  label: string;
  passed: boolean;
}

export function runProofChecks(): ProofCheck[] {
  const priors = Array.from({ length: 21 }, (_, i) => i / 20);
  const balances = Array.from({ length: DEFAULT_HONEY_CONFIG.dailyCap + 1 }, (_, i) => i);
  const seeds = Array.from({ length: 100 }, (_, i) => i);
  const broken = calculateStreakUpdate(
    { sparkCount: 3, freezes: 0, restTokens: 0, lastActiveDate: "2026-10-01", message: "" },
    "2026-10-04",
  );
  const questions = Object.values(LEVEL_BANKS).flat();
  const correctIds = (options: { id: string; isCorrect: boolean }[]) =>
    options.filter((o) => o.isCorrect).map((o) => o.id).join();

  return [
    {
      id: "mastery",
      label: "The mastery estimate stays between 0 and 1.",
      passed: priors.every((p) =>
        [true, false].every((right) => {
          const next = updatePKnown(p, right).newPKnown;
          return next >= 0 && next <= 1;
        }),
      ),
    },
    {
      id: "honey",
      label: `Rewards never take one day past ${DEFAULT_HONEY_CONFIG.dailyCap} honey.`,
      passed: balances.every((total) =>
        seeds.every((seed) => computeHoneyReward(total, seed).newDailyTotal <= DEFAULT_HONEY_CONFIG.dailyCap),
      ),
    },
    {
      id: "spark",
      label: "A broken spark starts again at 1, with a welcome.",
      passed: broken.sparkCount === 1 && broken.message.startsWith("Welcome back"),
    },
    {
      id: "theme",
      label: "Changing the theme never changes which answer is right.",
      passed: questions.every((q) =>
        THEME_ORDER.every((theme) => correctIds(renderQuestion(q, theme).options) === correctIds(q.options)),
      ),
    },
  ];
}
