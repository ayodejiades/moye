"use client";

import { useEffect, useReducer } from "react";
import { renderQuestion } from "@/lib/theme-resolver";
import { getPlacementQuestions, scorePlacement, placementHeadline, type PlacementResult } from "@/lib/placement";
import { nextPlacementRun, placementIndex } from "@/lib/placement-run";
import { useMoyeStore } from "@/lib/moye-store";
import { useAccessibility } from "@/lib/accessibility-context";
import { MeadowMoyin } from "@/components/meadow-moyin";
import { CheckIcon, RetryIcon, SpeakerIcon } from "@/components/ui/svg-icons";
import { saveForOffline, speak, stop } from "@/lib/speak";

/**
 * Six questions to find a real starting point (features.md A2, SPEC.md 6.2).
 *
 * One question at a time, no timer, a gentle hint on a slip, and a skip that starts the
 * child at the beginning. The result seeds the same mastery estimator the lesson uses.
 */
export function PlacementQuiz({
  themeId,
  onFinish,
  onSkip,
}: {
  themeId: string;
  onFinish: (result: PlacementResult) => void;
  onSkip: () => void;
}) {
  const { state, updateSkillMastery } = useMoyeStore();
  const { speechSpeed } = useAccessibility();
  const questions = getPlacementQuestions();
  const [run, send] = useReducer(nextPlacementRun, { at: "asking", answers: [] });
  const index = placementIndex(run);
  const question = questions[index];

  // The pause after an answer. Skip and leaving unmount the quiz, which cancels it.
  useEffect(() => {
    if (run.at !== "answered") return;
    const wasRight = run.answers[run.answers.length - 1].isCorrect;
    const id = window.setTimeout(() => {
      if (run.answers.length < questions.length) return send({ type: "advance" });
      const result = scorePlacement(run.answers);
      for (const [skillId, value] of Object.entries(result.masterySeed)) {
        updateSkillMastery(skillId, value.pKnown, value.tier);
      }
      onFinish(result);
    }, wasRight ? 900 : 1600);
    return () => window.clearTimeout(id);
  }, [run, questions.length, updateSkillMastery, onFinish]);

  // Leaving the quiz or moving to the next question ends the line.
  useEffect(() => stop, [index]);
  useEffect(() => {
    void saveForOffline(getPlacementQuestions().map((q) => renderQuestion(q, themeId, state.selectedCurriculum).prompt));
  }, [themeId, state.selectedCurriculum]);

  if (!question) return null;

  const rendered = renderQuestion(question, themeId, state.selectedCurriculum);
  const pickedId = run.at === "answered" ? run.optionId : null;
  const solved = rendered.options.some((o) => o.id === pickedId && o.isCorrect);

  return (
    <section aria-labelledby="placement-heading" data-demo="placement-quiz" className="flex w-full flex-col items-center gap-6">
      {/* She cheers the theme the child just picked, then every right answer. */}
      <MeadowMoyin pose={solved || (index === 0 && run.at === "asking") ? "cheer" : "smile"} />
      <div className="text-center">
        <h1 id="placement-heading" tabIndex={-1} className="text-2xl font-bold outline-none">
          {rendered.prompt}
        </h1>
        <p className="mt-2 text-base text-[var(--fg-muted)]">
          Question {index + 1} of {questions.length}
        </p>
      </div>

      <button type="button" data-demo="read-aloud" onClick={() => void speak(rendered.readAloud, { rate: speechSpeed })} aria-label="Read this question aloud" className="btn-3d btn-3d-card btn-3d-header gap-2">
        <SpeakerIcon size={18} />
        <span>Hear it</span>
      </button>

      <div className="grid w-full gap-4 sm:grid-cols-2">
        {rendered.options.map((option, i) => {
          const isPicked = pickedId === option.id;
          const showRight = run.at === "answered" && option.isCorrect;
          const showMiss = isPicked && !option.isCorrect;
          return (
            <button
              key={option.id}
              type="button"
              data-demo={option.isCorrect ? "answer-right" : "answer-wrong"}
              aria-pressed={isPicked}
              // aria-disabled, not disabled: the buttons keep their colour and focus while a second tap does nothing.
              aria-disabled={run.at === "answered"}
              onClick={() =>
                send({
                  type: "pick",
                  optionId: option.id,
                  answer: { questionId: question.id, skillId: question.skillId, tier: question.tier, isCorrect: option.isCorrect },
                })
              }
              className={`btn-3d min-h-16 justify-start gap-3 text-left text-lg ${showRight ? "btn-3d-teal" : "btn-3d-card"} ${showMiss ? "selected" : ""}`}
            >
              <span aria-hidden="true" className="text-base">{i + 1}</span>
              <span className="flex-1">{option.text}</span>
              {showRight && <CheckIcon size={20} />}
              {showMiss && <RetryIcon size={20} />}
            </button>
          );
        })}
      </div>

      {/* A slip gets a hint, never a buzzer */}
      <p role="status" className="min-h-8 text-center text-lg font-semibold">
        {run.at === "answered" && (solved ? "Nice thinking!" : `Almost. ${rendered.hint}`)}
      </p>

      <button type="button" onClick={onSkip} className="inline-flex min-h-11 items-center text-base font-semibold text-[var(--plum-700)] hover:underline">
        Skip, start from the beginning
      </button>
    </section>
  );
}

/** Warm summary shown once placement is done. */
export function PlacementSummary({ result, onContinue }: { result: PlacementResult; onContinue: () => void }) {
  return (
    <section aria-labelledby="placement-result-heading" data-demo="placement-result" className="flex w-full flex-col items-center gap-6 text-center">
      <MeadowMoyin pose="cheer" />
      <h1 id="placement-result-heading" tabIndex={-1} className="text-2xl font-bold outline-none">
        {placementHeadline(result.startingLevelTitle)}
      </h1>
      <p className="text-lg text-[var(--fg-muted)]">It moves as you learn.</p>
      <button type="button" data-demo="placement-continue" onClick={onContinue} className="btn-3d btn-3d-plum w-full max-w-xs text-base">
        Start learning
      </button>
    </section>
  );
}
