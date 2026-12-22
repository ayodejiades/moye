"use client";

import { useEffect, useEffectEvent, useReducer } from "react";
import { renderQuestion, LENS_LOCALES } from "@/lib/theme-resolver";
import { getPlacementQuestions, scorePlacement, placementHeadline, type PlacementResult } from "@/lib/placement";
import { arrangeOptions } from "@/lib/option-order";
import { nextPlacementRun, placementIndex } from "@/lib/placement-run";
import { useAccessibility } from "@/lib/accessibility-context";
import { MoyoStill } from "@/components/landing/moyo-still";
import { STORY_POSE } from "@/lib/story-art";
import { AnswerList } from "@/components/lesson/answer-list";
import { CheckButton, ResultBar } from "@/components/result-bar";
import { MoyoScene, type Place } from "@/components/moyo-scene";
import { SpeakerIcon } from "@/components/ui/svg-icons";
import { saveForOffline, speak, stop } from "@/lib/speak";

/** She waits in the story the child just picked. */
const PLACE_OF: Record<string, Place> = { meadow: "meadow", dinosaurs: "ridge", space: "sky" };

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
  const { speechSpeed, sayChoices } = useAccessibility();
  const questions = getPlacementQuestions();
  const [run, send] = useReducer(nextPlacementRun, { at: "asking", answers: [] });
  const index = placementIndex(run);
  const question = questions[index];

  const wasRight = run.at === "answered" && run.answers[run.answers.length - 1].isCorrect;
  const total = questions.length;
  const goOn = () => {
    if (run.answers.length < total) return send({ type: "advance" });
    onFinish(scorePlacement(run.answers));
  };
  const goOnByItself = useEffectEvent(goOn);

  // A right answer has nothing left to read, so it moves on by itself. A hint stays until the child is ready.
  useEffect(() => {
    if (!wasRight) return;
    const id = window.setTimeout(() => goOnByItself(), 900);
    return () => window.clearTimeout(id);
  }, [wasRight, index]);

  // Leaving the quiz or moving to the next question ends the line.
  useEffect(() => stop, [index]);
  useEffect(() => {
    void saveForOffline(getPlacementQuestions().flatMap((q) => {
      const r = renderQuestion(q, themeId, locale);
      return [r.prompt, ...r.options.map((o) => o.text)];
    }));
  }, [themeId, locale]);

  if (!question) return null;

  const rendered = renderQuestion(question, themeId, locale);
  const options = arrangeOptions(rendered.options, question.id, "placement");
  const choice = run.at === "asking" ? run.choice : undefined;
  const pickedId = run.at === "answered" ? run.optionId : choice ?? null;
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

      <AnswerList
        options={options}
        pickedId={pickedId}
        state={run.at !== "answered" ? "asking" : solved ? "right" : "almost"}
        reveal
        onPick={(optionId) => {
          send({ type: "choose", optionId });
          if (sayChoices) void speak(options.find((o) => o.id === optionId)?.text ?? "", { rate: speechSpeed, tapped: true });
        }}
      />

      {/* A slip gets a hint, never a buzzer */}
      {run.at === "answered" ? (
        <ResultBar
          pinned="fixed"
          tone={solved ? "right" : "almost"}
          sentence={solved ? "Nice thinking!" : `Almost. ${rendered.hint}`}
          action={
            !wasRight && (
              <button type="button" data-demo="placement-next" onClick={goOn} className="btn-3d btn-3d-plum w-full text-lg sm:w-48">
                Continue
              </button>
            )
          }
        />
      ) : (
        <>
          <div role="status" className="sr-only" />
          <CheckButton
            ready={!!choice}
            onCheck={() => {
              if (!choice) return;
              stop();
              send({
                type: "pick",
                optionId: choice,
                answer: {
                  questionId: question.id,
                  skillId: question.skillId,
                  tier: question.tier,
                  isCorrect: options.some((o) => o.id === choice && o.isCorrect),
                },
              });
            }}
          />
        </>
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
