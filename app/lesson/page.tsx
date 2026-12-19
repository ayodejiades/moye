"use client";

import { Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AccessibilitySheet } from "@/components/accessibility-sheet";
import { AnswerList } from "@/components/lesson/answer-list";
import { FeedbackStrip } from "@/components/lesson/feedback-strip";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { QuestionCard } from "@/components/lesson/question-card";
import { useReadAloud } from "@/components/lesson/use-read-aloud";
import { ChildMoyo } from "@/components/child-moyo";
import { WorkedExamplePanel } from "@/components/worked-example";
import { useAccessibility } from "@/lib/accessibility-context";
import { admitPick, type LastTap } from "@/lib/answer-guard";
import { playChime } from "@/lib/audio";
import { ENERGY_KEY, sessionQuestions, todaysEnergy, type EnergyLevel } from "@/lib/energy";
import { LOCALE_BY_LENS } from "@/lib/content.generated";
import { getQuestionsForLevel, SKILL_TITLES, TOTAL_QUESTION_COUNT } from "@/lib/lesson-bank";
import { SKILL_NODES } from "@/lib/levels";
import { firstRun, isLastInRun, nextRun, type Run, type RunEvent } from "@/lib/lesson-run";
import { firstTurn, nextTurn } from "@/lib/lesson-turn";
import { selectAt, observeSkill } from "@/lib/next-item";
import { type MasteryUpdateResult } from "@/lib/mastery";
import { useMoyeStore } from "@/lib/moye-store";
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

function LessonPlayerContent() {
  const router = useRouter();
  const route = useParams<{id?: string}>();
  const query = useSearchParams();
  const candidate = route?.id || query.get("level") || "s1";
  const levelId = SKILL_NODES.some(n => n.id === candidate) ? candidate : "s1";
  const { panelOpen, setPanelOpen, readingRuler, setReadingRuler, soundEnabled, narrationLanguage } = useAccessibility();
  const { state, saveStatus, earnHoney, logAttempt, updateSkillMastery, completeLevelAndUnlockNext } = useMoyeStore();
  const { speech, toggle: toggleSpeech, stop: stopSpeech } = useReadAloud();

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
  const [session] = useState(() => sessionQuestions(levelQuestions, energy));
  // A tired child's three questions end kindly, but the level waits for a fuller day.
  const coversLevel = energy !== "tired";
  const [run, sendRun] = useReducer(
    (current: Run<Question>, event: RunEvent | { type: "advance"; queue: Question[] }) =>
      event.type === "advance" ? nextRun({ ...current, queue: event.queue }, { type: "next" }) : nextRun(current, event),
    session,
    (initial) => firstRun(selectAt(initial, 0, initial.length, state.skillMastery)),
  );
  // Skills this child has already worked through together (features.md B5).
  const [skillsWithExample, setSkillsWithExample] = useState<string[]>([]);
  const [turn, sendTurn] = useReducer(nextTurn, undefined, () =>
    firstTurn(needsExample(levelQuestions, run.queue[0], [])),
  );
  const [mastery, setMastery] = useState<MasteryUpdateResult | null>(null);
  const [paused, setPaused] = useState(false);
  // Updated in the same tick as a tap, so a second tap before the next render sees the new phase.
  const phaseRef = useRef(turn.phase);
  const lastTapRef = useRef<LastTap | null>(null);
  useEffect(() => {
    phaseRef.current = turn.phase;
  }, [turn.phase]);

  const question = run.queue[run.index] ?? session[0];
  const theme = state.selectedTheme;
  const locale = LOCALE_BY_LENS[state.selectedCurriculum] ?? "en-NG";
  const rendered = useMemo(() => renderQuestion(question, theme, locale), [question, theme, locale]);
  const content = getLocalizedQuestionContent(question.id, narrationLanguage, rendered, theme);
  const readText = content.readAloud || content.prompt;
  const language = SUPPORTED_VOICE_LANGUAGES.find((l) => l.id === narrationLanguage)?.label ?? narrationLanguage;
  const voiceNote = languageVoiceNote(narrationLanguage, deviceVoices);

  // The worked example is a DIFFERENT question of the same skill, never the one the child is
  // about to answer (that would show them the answer). No second question, no example.
  const exampleSource = pickExampleSource(levelQuestions, question);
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
  const example = turn.phase === "example" ? scaffold.example : null;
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
        return exampleLines(r.prompt, buildSteps(r.hint), answer);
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
  const finished = turn.phase === "right" && isLast;
  const doneHref = `/done?level=${levelId}`;

  const pick = useCallback(
    (optionId: string) => {
      // No answers during the example. After a right answer only Continue moves on.
      // After a miss, another answer is a retry.
      if (paused) return;
      const tapKey = `${run.index}:${question.id}:${optionId}`;
      const now = Date.now();
      if (!admitPick(phaseRef.current, lastTapRef.current, tapKey, now)) return;
      const option = rendered.options.find((o) => o.id === optionId);
      if (!option) return;
      lastTapRef.current = { key: tapKey, at: now };
      playChime("tap", soundEnabled);

      // Retry taps are useful practice. Only the first independent answer updates the estimate.
      const independent = phaseRef.current === "asking" && run.index < session.length;
      const next = independent ? observeSkill(state.skillMastery, question.skillId, option.isCorrect) : null;
      setMastery(next);
      logAttempt({
        questionId: question.id,
        skillId: question.skillId,
        isCorrect: option.isCorrect,
        misconceptionTag: option.isCorrect ? undefined : option.misconceptionTag,
      });
      if (next) updateSkillMastery(question.skillId, next.newPKnown, next.recommendedTier);
      sendRun({ type: option.isCorrect ? "solved" : "missed" });

      if (!option.isCorrect) {
        phaseRef.current = "almost";
        sendTurn({ type: "missed", optionId });
        playChime("retry", soundEnabled);
        return;
      }
      const reward = run.mastered.includes(question.id)
        ? { amount: 0, dropType: "small" as const, capped: false, newDailyTotal: state.honeyToday?.amount ?? 0, hitDailyCap: false }
        : earnHoney(Date.now());
      phaseRef.current = "right";
      sendTurn({ type: "solved", optionId, reward });
      if (isLast && coversLevel && new Set([...run.mastered, question.id]).size === session.length) completeLevelAndUnlockNext(levelId);
      playChime(isLast ? "complete" : "correct", soundEnabled);
    },
    [paused, rendered.options, soundEnabled, state.skillMastery, state.honeyToday, run, session.length, logAttempt, question, updateSkillMastery,
      earnHoney, isLast, coversLevel, completeLevelAndUnlockNext, levelId],
  );

  // Every answer is already written to the store, so leaving has nothing to save.
  const leave = useCallback(() => { stopSpeech(); router.push("/learn"); }, [router, stopSpeech]);

  const goOn = useCallback(() => {
    stopSpeech();
    // A miss on the last question queues it again, so "last" here means a right answer.
    if (isLast && turn.phase !== "right") {
      sendTurn({type:"next",hasExample:false});
      mainRef.current?.querySelector("h1")?.focus();
      return;
    }
    if (isLast) return router.push(doneHref);
    const queue = selectAt(run.queue, run.index + 1, session.length, state.skillMastery);
    sendTurn({ type: "next", hasExample: needsExample(levelQuestions, queue[run.index + 1], skillsWithExample) });
    setMastery(null);
    sendRun({ type: "advance", queue });
  }, [isLast, turn.phase, router, doneHref, stopSpeech, levelQuestions, run, skillsWithExample, session.length, state.skillMastery]);

  const pause = useCallback(
    (value: boolean) => {
      if (value) stopSpeech();
      setPaused(value);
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
        const option = rendered.options[index];
        if (option) pick(option.id);
      } else if (key === "enter" || key === " ") {
        const control = (e.target as Element).closest?.("button, a");
        // A focused button does what a tap does. Only an answer already chosen moves on instead.
        if (control && !control.hasAttribute("data-answer")) return;
        if (control && turn.phase !== "right" && control.getAttribute("aria-pressed") !== "true") return;
        e.preventDefault();
        if (turn.phase === "right" || turn.phase === "almost") goOn();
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
  }, [paused, rendered.options, pick, turn.phase, goOn, toggleSpeech, heardText, pause, panelOpen, leave]);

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
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AccessibilitySheet lessonControls={menu} />
      <LessonHeader done={run.mastered.length} total={session.length} onLeave={leave} paused={paused} onPause={() => pause(!paused)} onMenu={() => setPanelOpen(true)} />

      {saveStatus === "unsaved" && (
        <p role="status" className="mx-auto w-full max-w-2xl px-4 pt-3 text-base font-semibold text-[var(--plum-700)]">
          This device is not keeping your progress right now. You can carry on, but it will be lost if you close this page.
        </p>
      )}
      <main ref={mainRef} data-lesson-place={levelId.startsWith("r")?"library":"lagoon"} className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-6">
        {paused ? (
          <section className="rest-panel">
          <div className="flex flex-col items-center gap-4 text-center">
            <ChildMoyo lesson="paused" />
            <h1 className="text-2xl font-bold">Lesson Paused</h1>
            <p className="text-lg text-[var(--fg-muted)]">Take a break. Come back when you are ready.</p>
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
            speaking={speech.state === "speaking"}
            onRead={() => toggleSpeech(heardText)}
            onContinue={() => {
              stopSpeech();
              setSkillsWithExample((seen) => [...seen, question.skillId]);
              sendTurn({ type: "example-read" });
            }}
          />
        ) : (
            <QuestionCard
              prompt={content.prompt}
              phase={turn.phase}
              speech={speech}
              onRead={() => toggleSpeech(readText)}
              ruler={readingRuler}
              note={
                <>
                  {run.retakes.includes(question.id) && (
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
              <AnswerList onHear={toggleSpeech} options={rendered.options} turn={turn} onPick={pick} />
              <p data-demo="difficulty-indicator" className="text-center text-base text-[var(--fg-muted)]">
                {mastery ? ZONE_WORDS[mastery.zone] : "Take your time."}
              </p>
            </QuestionCard>
        )}
      </main>

      {!paused && (
        <FeedbackStrip retryHere={isLast && turn.phase === "almost"} turn={turn} sentence={sentence} balance={state.honeyBalance} finishHref={finished ? doneHref : null} onContinue={goOn} />
      )}
    </div>
  );
}

export default function LessonPlayerPage() {
  const { mounted } = useMoyeStore();
  if (!mounted) return <p role="status">Opening your lesson…</p>;
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--paper)]" />}>
      <LessonPlayerContent />
    </Suspense>
  );
}
