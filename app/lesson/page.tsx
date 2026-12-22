"use client";

import { Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AccessibilitySheet } from "@/components/accessibility-sheet";
import { CountingTray } from "@/components/lesson/counting-tray";
import { AnswerList } from "@/components/lesson/answer-list";
import { FeedbackStrip } from "@/components/lesson/feedback-strip";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { QuestionCard } from "@/components/lesson/question-card";
import { useReadAloud } from "@/components/lesson/use-read-aloud";
import { ChildMoyo } from "@/components/child-moyo";
import { NeedsLearner } from "@/components/needs-learner";
import { LandFoot } from "@/components/land-foot";
import { MoyoStill } from "@/components/landing/moyo-still";
import { CheckButton } from "@/components/result-bar";
import { WorkedExamplePanel } from "@/components/worked-example";
import { useAccessibility } from "@/lib/accessibility-context";
import { playChime } from "@/lib/audio";
import { ENERGY_KEY, sessionQuestions, todaysEnergy, type EnergyLevel } from "@/lib/energy";
import { LOCALE_BY_LENS } from "@/lib/content.generated";
import { getQuestionsForLevel, SKILL_TITLES, TOTAL_QUESTION_COUNT } from "@/lib/lesson-bank";
import { pictureFor } from "@/lib/counters";
import { worldOf } from "@/lib/theme-world";
import { SKILL_NODES } from "@/lib/levels";
import { arrangeOptions } from "@/lib/option-order";
import { isLastInRun, isRetakeCopy } from "@/lib/lesson-run";
import { canAnswer, lessonReducer, startLesson, type LessonControl, type LessonEvent } from "@/lib/lesson-controller";
import { commitLessonAnswer, seedFrom } from "@/lib/lesson-commit";
import { lastSeenByQuestion, selectAt } from "@/lib/next-item";
import { reviewFirst } from "@/lib/due-review";
import { localDay } from "@/lib/honey";
import { getStorageStatus, setAsideDamagedState, useMoyeStore } from "@/lib/moye-store";
import { lessonAccess, type LessonAccess } from "@/lib/lesson-access";
import {
  getEncouragementPhrase,
  getLocalizedQuestionContent,
  getVoicesReady,
  hasQuestionTranslation,
  languageVoiceNote,
  SUPPORTED_VOICE_LANGUAGES,
  translatedQuestionCount,
} from "@/lib/multilingual-voice";
import { buildSteps, exampleLines, needsExample, pickExampleSource, scaffoldForQuestion } from "@/lib/scaffolding";
import { saveForOffline } from "@/lib/speak";
import { renderQuestion } from "@/lib/theme-resolver";

type Question = ReturnType<typeof getQuestionsForLevel>[number];

/** What the estimate says, in words. */
const ZONE_WORDS = { remedial: "Still new", "just-right": "Getting there", mastered: "Solid" } as const;

/** Today's check in, read once as the lesson opens so it cannot change halfway. */
function storedEnergy(): EnergyLevel | null {
  try {
    return todaysEnergy(window.localStorage.getItem(ENERGY_KEY));
  } catch {
    return null;
  }
}

function LessonPlayerContent({ levelId }: { levelId: string }) {
  const router = useRouter();
  const { panelOpen, setPanelOpen, readingRuler, setReadingRuler, soundEnabled, narrationLanguage } = useAccessibility();
  const { state } = useMoyeStore();
  // The learner this lesson opened for. A different active profile refuses every answer.
  const [openedProfile] = useState(() => state.currentProfileId);
  // Least recently seen breaks ties between equally suitable questions (see lib/next-item.ts).
  const lastSeen = useMemo(() => lastSeenByQuestion(state.attemptLogs), [state.attemptLogs]);
  // One run per level per local day, so reloading does not start a new run and credit again.
  const [runId] = useState(() => `${levelId}:${localDay()}`);
  const tapSeq = useRef(0);
  // Known before the first question: a blocked or unreadable device must say so before any answer.
  const [storage] = useState(getStorageStatus);
  const { speech, reading, toggle: toggleSpeech, sayChoice, sayWord, stop: stopSpeech } = useReadAloud();

  // The voices this device has, so the language note can say what the child will hear.
  const [deviceVoices, setDeviceVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    let live = true;
    getVoicesReady().then((list) => live && setDeviceVoices(list));
    return () => {
      live = false;
    };
  }, []);

  const levelQuestions = getQuestionsForLevel(levelId);
  const [energy] = useState(storedEnergy);
  // Questions answered wrong last time come first (lib/due-review.ts). The session length does not change.
  const [session] = useState(() => reviewFirst(sessionQuestions(levelQuestions, energy), levelQuestions, state.attemptLogs));
  // A tired child's three questions end kindly, but the level waits for a fuller day.
  const coversLevel = energy !== "tired";
  // The lesson screen's one state: run, turn, pause, examples seen, mastery reading and save problem.
  const [firstQueue] = useState(() => selectAt(session, 0, session.length, state.skillMastery, lastSeen));
  const [control, send] = useReducer(
    (current: LessonControl<Question>, event: LessonEvent<Question>) => lessonReducer(current, event),
    undefined,
    () => startLesson(firstQueue, needsExample(levelQuestions, firstQueue[0], [])),
  );
  const { run, turn, paused, skillsWithExample, mastery, saveProblem } = control;
  // The question index this child answered right on. Stale taps after it are ignored and never logged.
  const solvedIndex = useRef<number | null>(null);

  const question = run.queue[run.index] ?? session[0];
  const theme = state.selectedTheme;
  const locale = LOCALE_BY_LENS[state.selectedCurriculum] ?? "en-NG";
  const rendered = useMemo(() => renderQuestion(question, theme, locale), [question, theme, locale]);
  const picture = pictureFor(question.id);
  const options = useMemo(() => arrangeOptions(rendered.options, question.id, runId), [rendered.options, question.id, runId]);
  const content = getLocalizedQuestionContent(question.id, narrationLanguage, rendered, theme);
  const readText = content.readAloud || content.prompt;
  const language = SUPPORTED_VOICE_LANGUAGES.find((l) => l.id === narrationLanguage)?.label ?? narrationLanguage;
  const voiceNote = languageVoiceNote(narrationLanguage, deviceVoices);

  // The worked example is a DIFFERENT question of the same skill, never the one the child is
  // about to answer (that would show them the answer). No second question, no example.
  const exampleSource = pickExampleSource(levelQuestions, question);
  // An example written by hand borrows the id of the question it is for, so it has no picture of its own.
  const examplePicture = exampleSource && levelQuestions.includes(exampleSource) ? pictureFor(exampleSource.id) : null;
  const exampleRendered = exampleSource ? renderQuestion(exampleSource, theme, locale) : null;
  const exampleContent =
    exampleSource && exampleRendered
      ? getLocalizedQuestionContent(exampleSource.id, narrationLanguage, exampleRendered, theme)
      : null;
  const scaffold = scaffoldForQuestion({
    tier: question.tier,
    prompt: exampleContent?.prompt ?? "",
    readAloud: exampleContent ? exampleContent.readAloud || exampleContent.prompt : "",
    answer: exampleRendered?.options.find((o) => o.isCorrect)?.text ?? "",
    hint: exampleContent?.hint ?? "",
    alreadySeenSkill: skillsWithExample.includes(question.skillId) || !exampleContent,
  });
  // A model is available even when the child has seen this skill\'s example before, so a second miss can show it.
  const modelExample =
    exampleContent && exampleRendered
      ? scaffoldForQuestion({
          tier: question.tier,
          prompt: exampleContent.prompt,
          readAloud: exampleContent.readAloud || exampleContent.prompt,
          answer: exampleRendered.options.find((o) => o.isCorrect)?.text ?? "",
          hint: exampleContent.hint ?? "",
          alreadySeenSkill: false,
        }).example
      : null;
  const example = turn.phase === "example" ? scaffold.example ?? modelExample : null;
  const heardText = useMemo(
    () => (example ? exampleLines(example.prompt, example.steps, example.answer) : readText),
    [example, readText],
  );

  // Opening a level saves its recordings, so it can be read aloud again with no network.
  useEffect(() => {
    void saveForOffline(
      levelQuestions.flatMap((q) => {
        const r = renderQuestion(q, theme, locale);
        const answer = r.options.find((o) => o.isCorrect)?.text ?? "";
        return [...exampleLines(r.prompt, buildSteps(r.hint), answer), ...r.options.map((o) => o.text)];
      }),
    );
  }, [levelQuestions, theme, locale]);

  // A new question or example takes the keyboard and the screen reader with it.
  const mainRef = useRef<HTMLElement>(null);
  const view = `${run.index} ${turn.phase === "example" ? "example" : "question"}`;
  const shownView = useRef(view);
  useEffect(() => {
    if (shownView.current === view) return;
    shownView.current = view;
    mainRef.current?.querySelector("h1")?.focus();
  }, [view]);

  const isLast = isLastInRun(run);
  // The second miss on the same question: it is not requeued again, so the child chooses what next.
  const stuck = turn.phase === "almost" && isRetakeCopy(run, question.id);
  const finished = turn.phase === "right" && isLast;
  const doneHref = `/done?level=${levelId}`;

  // Picked and heard, not checked. After a miss, picking again is how a retry starts.
  const choice = turn.phase === "asking" || turn.phase === "almost" ? turn.choice : undefined;
  const choose = useCallback(
    (optionId: string) => {
      const option = options.find((o) => o.id === optionId);
      if (!option || !canAnswer(control)) return;
      send({ type: "choose", optionId });
      sayChoice(option.text);
    },
    [control, options, sayChoice],
  );

  const check = useCallback(
    (optionId: string) => {
      // No answers during the example. After a right answer only Continue moves on.
      // After a miss, another answer is a retry.
      if (!canAnswer(control) || solvedIndex.current === run.index) return;
      const option = options.find((o) => o.id === optionId);
      if (!option) return;
      stopSpeech();
      playChime("tap", soundEnabled);

      // One committed change per tap. The store decides credit, mastery and completion from what is saved,
      // so a double tap or a stale handler cannot count twice.
      tapSeq.current += 1;
      const outcome = commitLessonAnswer({
        eventId: `${runId}|${question.id}|${tapSeq.current}|${Date.now()}`,
        profileId: openedProfile,
        runId,
        levelId,
        questionId: question.id,
        skillId: question.skillId,
        optionId,
        isCorrect: option.isCorrect,
        misconceptionTag: option.misconceptionTag,
        seed: seedFrom(`${openedProfile}|${runId}|${question.id}`),
        day: localDay(),
        levelDone: isLast && new Set([...run.mastered, question.id]).size === session.length,
        levelCounts: coversLevel,
        at: Date.now(),
      });

      if (outcome.status === "not-saved") {
        send({ type: "notSaved", message: "Not saved yet. Free some space, then choose again." });
        return;
      }
      if (outcome.status === "refused") {
        send({ type: "notSaved", message: "Another learner is open now. Go back and open this lesson again." });
        return;
      }
      send({ type: "answered", optionId, correct: option.isCorrect, reward: outcome.reward, mastery: outcome.mastery });

      if (!option.isCorrect) {
        playChime("retry", soundEnabled);
        return;
      }
      solvedIndex.current = run.index;
      playChime(isLast ? "complete" : "correct", soundEnabled);
    },
    [control, options, soundEnabled, run, session.length, question, isLast, coversLevel, levelId, runId, openedProfile, stopSpeech],
  );

  // Every answer is already written to the store, so leaving has nothing to save.
  const leave = useCallback(() => { stopSpeech(); router.push("/learn"); }, [router, stopSpeech]);

  const goOn = useCallback(() => {
    stopSpeech();
    // A miss on the last question queues it again, so "last" here means a right answer.
    if (isLast && turn.phase !== "right") {
      send({ type: "retryLast" });
      mainRef.current?.querySelector("h1")?.focus();
      return;
    }
    if (isLast) return router.push(doneHref);
    const queue = selectAt(run.queue, run.index + 1, session.length, state.skillMastery, lastSeen);
    send({ type: "advance", queue, hasExample: needsExample(levelQuestions, queue[run.index + 1], skillsWithExample) });
  }, [isLast, turn.phase, router, doneHref, stopSpeech, levelQuestions, run, skillsWithExample, session.length, state.skillMastery, lastSeen]);

  const pause = useCallback(
    (value: boolean) => {
      if (value) stopSpeech();
      send({ type: "pause", value });
    },
    [stopSpeech],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (panelOpen || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      // While paused only Resume (P) and the way out (Escape) work: the question is hidden.
      if (paused && !["p", "escape"].includes(key)) return;

      // Answer keys 1 to 4, plus the letter in the same position for muscle memory.
      const index = Math.max(["1", "2", "3", "4"].indexOf(key), ["a", "b", "c", "d"].indexOf(key));
      if (index !== -1) {
        const option = options[index];
        if (option) choose(option.id);
      } else if (key === "enter" || key === " ") {
        const control = (e.target as Element).closest?.("button, a");
        // A focused button does what a tap does. Only an answer already picked is checked, or moves on, instead.
        if (control && !control.hasAttribute("data-answer")) return;
        if (control && turn.phase !== "right" && control.getAttribute("aria-pressed") !== "true") return;
        e.preventDefault();
        if (choice) check(choice);
        else if (turn.phase === "right" || turn.phase === "almost") goOn();
      } else if (key === "r") {
        e.preventDefault();
        toggleSpeech(heardText);
      } else if (key === "p") {
        e.preventDefault();
        pause(!paused);
      } else if (key === "escape" && !panelOpen) {
        // With the sheet open, Escape belongs to the sheet, which closes it.
        e.preventDefault();
        leave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paused, options, choose, check, choice, turn.phase, goOn, toggleSpeech, heardText, pause, panelOpen, leave]);

  const sentence =
    turn.phase === "right"
      ? finished
        ? coversLevel ? "Level finished." : "All done for now."
        : getEncouragementPhrase("correct", narrationLanguage, run.index)
      : `${narrationLanguage === "en" ? "Almost." : getEncouragementPhrase("retry", narrationLanguage, run.index)} ${content.hint}`;

  const menu = (
    <div className="flex flex-col gap-3 sm:flex-row">
      <button type="button" onClick={() => setReadingRuler(!readingRuler)} aria-pressed={readingRuler} className={`btn-3d btn-3d-card flex-1 text-base ${readingRuler ? "selected" : ""}`}>
        {readingRuler ? "Reading ruler on" : "Reading ruler off"}
      </button>
    </div>
  );

  return (
    <div data-land={worldOf(theme)} className="lesson-page flex min-h-dvh flex-col text-[var(--plum-900)]">
      <AccessibilitySheet lessonControls={menu} />
      <LessonHeader done={run.mastered.length} total={session.length} onLeave={leave} paused={paused} onPause={() => pause(!paused)} onMenu={() => setPanelOpen(true)} />

      {storage === "unavailable" && (
        <p role="alert" className="mx-auto w-full max-w-2xl px-4 pt-4 text-base text-[var(--plum-700)]">
          This browser will not keep progress, so answers here are not saved. Practice still works.
        </p>
      )}
      {storage === "damaged" && (
        <div role="alert" className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 pt-4 text-base text-[var(--plum-700)]">
          <p>Saved progress cannot be read, so nothing new is saved. The old copy is still here.</p>
          <button
            type="button"
            className="btn-3d btn-3d-card text-base"
            onClick={() => {
              if (setAsideDamagedState()) window.location.reload();
            }}
          >
            Keep the old copy and start again on this device
          </button>
        </div>
      )}

      <main ref={mainRef} className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-4 sm:justify-center">
        {paused ? (
          <section className="lesson-sheet rest-panel">
          <div className="flex flex-col items-center gap-4 text-center">
            <ChildMoyo lesson="paused" />
            <h1 className="text-2xl font-bold">Lesson Paused</h1>
            <p className="text-lg text-[var(--fg-muted)]">Come back when you are ready.</p>
            <button type="button" onClick={() => pause(false)} className="btn-3d btn-3d-plum w-full max-w-xs text-base">
              Resume
            </button>
            <button type="button" onClick={leave} className="min-h-11 text-base font-semibold text-[var(--plum-700)] hover:underline">
              Stop for now
            </button>
          </div>
          </section>
        ) : example ? (
          <WorkedExamplePanel
            example={example}
            skillTitle={SKILL_TITLES[question.skillId] ?? SKILL_NODES.find((n) => n.id === levelId)?.title ?? "new work"}
            speaking={reading}
            picture={examplePicture && <CountingTray picture={examplePicture} theme={theme} tier={1} solved />}
            onRead={() => toggleSpeech(heardText)}
          />
        ) : (
            <QuestionCard
              prompt={content.prompt}
              phase={turn.phase}
              speech={speech}
              onRead={() => toggleSpeech(readText)}
              onWord={(start) => sayWord(content.prompt, start)}
              ruler={readingRuler}
              pace={mastery ? ZONE_WORDS[mastery.zone] : "Tap a word to hear it."}
              picture={picture && <CountingTray key={`${run.index}-${question.id}`} picture={picture} theme={theme} tier={question.tier} />}
              note={
                <>
                  {isRetakeCopy(run, question.id) && turn.phase !== "right" && !stuck && (
                    <p className="text-base font-bold text-[var(--plum-700)]">One more go at this one.</p>
                  )}
                  {narrationLanguage !== "en" && (
                    <div data-demo="language-note" className="space-y-1 text-base text-[var(--fg-muted)]">
                      {hasQuestionTranslation(question.id, narrationLanguage, theme) ? (
                        <p>English: {rendered.prompt}</p>
                      ) : (
                        <p>
                          Not yet written in {language}, so this question is in English. {language} covers{" "}
                          {translatedQuestionCount(narrationLanguage)} of {TOTAL_QUESTION_COUNT} questions so far, all in the
                          Dinosaurs theme.
                        </p>
                      )}
                      {voiceNote && <p>{voiceNote}</p>}
                    </div>
                  )}
                </>
              }
            >
              <AnswerList
                options={options}
                pickedId={choice ?? (turn.phase === "almost" || turn.phase === "right" ? turn.optionId : null)}
                state={choice || turn.phase === "example" ? "asking" : turn.phase}
                onPick={choose}
              />
              {stuck && (
                <div role="group" aria-label="What next" className="flex flex-col gap-3">
                  <p className="text-base">This one is tricky. See how it works, or come back later.</p>
                  {modelExample && (
                    <button type="button" onClick={() => { stopSpeech(); send({ type: "model" }); }} className="btn-3d btn-3d-plum w-full text-base">
                      Show me how
                    </button>
                  )}
                  <button type="button" onClick={leave} className="btn-3d btn-3d-card w-full text-base">
                    Come back later
                  </button>
                </div>
              )}
            </QuestionCard>
        )}
      </main>

      {saveProblem && !paused && (
        <p role="alert" className="mx-auto w-full max-w-2xl px-4 text-center text-base font-bold text-[var(--plum-700)]">{saveProblem}</p>
      )}
      {!paused && example && (
        <div className="lesson-next">
          <button
            type="button"
            data-demo="worked-example-continue"
            onClick={() => {
              stopSpeech();
              send({ type: "example-read" });
            }}
            className="btn-3d btn-3d-plum mx-auto w-full max-w-sm text-lg"
          >
            Now I will try one
          </button>
        </div>
      )}
      {!paused && (turn.phase === "asking" || choice) && (
        <div className="lesson-next">
          <CheckButton ready={!!choice} onCheck={() => choice && check(choice)} />
        </div>
      )}
      {!paused && !choice && (
        <FeedbackStrip retryHere={isLast && turn.phase === "almost"} turn={turn} sentence={sentence} balance={state.honeyBalance} finishHref={finished ? doneHref : null} onContinue={goOn} />
      )}
    </div>
  );
}

function LockedLesson({ access }: { access: Exclude<LessonAccess, { kind: "open" }> }) {
  const text =
    access.kind === "locked"
      ? "This lesson opens after the one before it."
      : access.kind === "empty"
        ? "No questions are ready for this lesson yet."
        : "This lesson is not in Moye.";
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--paper)]">
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-4 py-6 text-center">
      <MoyoStill pose="lost" eager className="h-40 w-40" />
      <h1 className="text-2xl font-bold text-[var(--plum-900)]">{text}</h1>
      <a href="/learn" className="btn-3d btn-3d-plum w-full max-w-xs text-base">
        Back to the learning map
      </a>
    </main>
    <LandFoot time="noon" />
    </div>
  );
}

/** Opens a lesson only when the stored unlocks and the bank allow it. Nothing else is mounted otherwise. */
function LessonGate() {
  const route = useParams<{ id?: string }>();
  const query = useSearchParams();
  const { state } = useMoyeStore();
  const candidate = route?.id || query.get("level");
  const known = SKILL_NODES.some((n) => n.id === (candidate || "s1"));
  const bank = known ? getQuestionsForLevel(candidate || "s1").length : 0;
  const access = lessonAccess(candidate, state.unlockedLevels, SKILL_NODES.map((n) => n.id), bank);
  if (access.kind !== "open") return <LockedLesson access={access} />;
  return <LessonPlayerContent levelId={access.levelId} />;
}

export default function LessonPlayerPage() {
  return (
    <NeedsLearner>
    <Suspense fallback={<div className="min-h-screen bg-[var(--paper)]" />}>
      <LessonGate />
    </Suspense>
    </NeedsLearner>
  );
}
