"use client";

import { useCallback, useEffect, useReducer } from "react";
import { renderQuestion, LENS_LOCALES } from "@/lib/theme-resolver";
import { getPlacementQuestions, scorePlacement, placementHeadline, type PlacementResult } from "@/lib/placement";
import { answerMark } from "@/lib/fixture-mode";
import { arrangeOptions } from "@/lib/option-order";
import { nextPlacementRun, placementIndex } from "@/lib/placement-run";
import { useAccessibility } from "@/lib/accessibility-context";
import { MoyoStill } from "@/components/landing/moyo-still";
import { STORY_POSE } from "@/lib/story-art";
import { MoyoScene, type Place } from "@/components/moyo-scene";
import { CheckIcon, RetryIcon, SpeakerIcon } from "@/components/ui/svg-icons";
import { saveForOffline, speak, stop } from "@/lib/speak";

/** She waits in the story the child just picked. */
const PLACE_OF: Record<string, Place> = { dinosaurs: "ridge", football: "pitch", space: "sky" };

/**
 * Six questions to find a real starting point (features.md A2, SPEC.md 6.2).
 *
 * One question at a time, no timer, a gentle hint on a slip, and a skip that starts the
 * child at the beginning. The result seeds the same mastery estimator the lesson uses.
 */
export function PlacementQuiz({
  lens,
  themeId,
  onFinish,
  onSkip,
}: {
  lens: string;
  themeId: string;
  onFinish: (result: PlacementResult) => void;
  onSkip: () => void;
}) {
  const locale = LENS_LOCALES[lens] ?? "en-NG";
  const { speechSpeed } = useAccessibility();
  const questions = getPlacementQuestions();
  const [run, send] = useReducer(nextPlacementRun, { at: "asking", answers: [] });
  const index = placementIndex(run);
  const question = questions[index];

  const wasRight = run.at === "answered" && run.answers[run.answers.length - 1].isCorrect;
  const total = questions.length;
  const { answers } = run;
  const goOn = useCallback(() => {
    if (answers.length < total) return send({ type: "advance" });
    onFinish(scorePlacement(answers));
  }, [answers, total, onFinish]);

  // A right answer has nothing left to read, so it moves on by itself. A hint stays until the child is ready.
  useEffect(() => {
    if (!wasRight) return;
    const id = window.setTimeout(goOn, 900);
    return () => window.clearTimeout(id);
  }, [wasRight, goOn]);

  // Leaving the quiz or moving to the next question ends the line.
  useEffect(() => stop, [index]);
  useEffect(() => {
    void saveForOffline(getPlacementQuestions().map((q) => renderQuestion(q, themeId, locale).prompt));
  }, [themeId, locale]);

  if (!question) return null;

  const rendered = renderQuestion(question, themeId, locale);
  const options = arrangeOptions(rendered.options, question.id, "placement");
  const pickedId = run.at === "answered" ? run.optionId : null;
  const solved = rendered.options.some((o) => o.id === pickedId && o.isCorrect);

  return (
    <section aria-labelledby="placement-heading" data-demo="placement-quiz" className="flex w-full flex-col items-center gap-4">
      {/* She cheers the theme the child just picked, then every right answer. */}
      <div className="w-full max-w-sm">
        <MoyoScene place={PLACE_OF[themeId] ?? "meadow"}>
          <MoyoStill pose={solved ? "cheer" : "think"} eager className="h-full w-auto" />
        </MoyoScene>
      </div>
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

      <div className="grid w-full gap-3">
        {options.map((option) => {
          const isPicked = pickedId === option.id;
          const showRight = run.at === "answered" && option.isCorrect;
          const showMiss = isPicked && !option.isCorrect;
          return (
            <div key={option.id} className="flex gap-2">
            <button
              type="button"
              data-demo={answerMark(option.isCorrect)}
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
              className={`btn-3d min-h-16 min-w-0 flex-1 justify-start gap-3 text-left text-lg ${showRight ? "btn-3d-teal" : "btn-3d-card"} ${showMiss ? "selected" : ""}`}
            >
              <span className="flex-1">{option.text}</span>
              {showRight && <CheckIcon size={20} />}
              {showMiss && <RetryIcon size={20} />}
            </button>
            <button type="button" aria-label={`Hear choice: ${option.text}`} onClick={() => void speak(option.text, { rate: speechSpeed })} className="btn-3d btn-3d-card min-w-14 shrink-0">
              <SpeakerIcon size={22} />
            </button>
            </div>
          );
        })}
      </div>

      {/* A slip gets a hint, never a buzzer */}
      <p role="status" className="min-h-8 text-center text-lg font-semibold">
        {run.at === "answered" && (solved ? "Nice thinking!" : `Almost. ${rendered.hint}`)}
      </p>

      {run.at === "answered" && !wasRight && (
        <button type="button" data-demo="placement-next" onClick={goOn} className="btn-3d btn-3d-plum w-full max-w-xs text-base">
          Next
        </button>
      )}

      <button type="button" onClick={onSkip} className="inline-flex min-h-11 items-center text-base font-semibold text-[var(--plum-700)] hover:underline">
        Skip, start from the beginning
      </button>
    </section>
  );
}

/** Warm summary shown once placement is done. */
export function PlacementSummary({ result, themeId, onContinue }: { result: PlacementResult; themeId: string; onContinue: () => void }) {
  return (
    <section aria-labelledby="placement-result-heading" data-demo="placement-result" className="flex w-full flex-col items-center gap-4 text-center">
      <div className="w-full max-w-sm">
        <MoyoScene place={PLACE_OF[themeId] ?? "meadow"}>
          <MoyoStill pose={STORY_POSE[themeId] ?? "cheer"} eager className="h-full w-auto" />
        </MoyoScene>
      </div>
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
