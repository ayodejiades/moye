"use client";

import Link from "next/link";
import { useEffect, useReducer, useRef } from "react";
import { QuestionPicture, WordPicture } from "@/components/first-steps/pictures";
import { WordTiles } from "@/components/first-steps/word-tiles";
import { LandFoot } from "@/components/land-foot";
import { ComfortButton } from "@/components/comfort-button";
import { MoyoScene } from "@/components/moyo-scene";
import { MoyoStill } from "@/components/landing/moyo-still";
import { CloseIcon, PauseIcon, PlayIcon, SpeakerIcon, SpeakerOffIcon } from "@/components/ui/svg-icons";
import { useAccessibility } from "@/lib/accessibility-context";
import { ABOUT, estimateOf, firstStepsLines, pictures, praise, RECORDED_SOUNDS, SAID, sessionSize, skills, task, type Letter, type Picture, type Task } from "@/lib/first-pack";
import { FIRST_STEPS_START, nextFirstSteps } from "@/lib/first-steps-run";
import { localDay } from "@/lib/honey";
import { localSession } from "@/lib/local-session";
import { saveForOffline, speak, stop } from "@/lib/speak";

const asked = (q: Task) => (q.sound ? [q.prompt, q.sound] : [q.prompt]);

export default function FirstSteps() {
  const [{ screen, save, silent, hushed }, send] = useReducer(nextFirstSteps, FIRST_STEPS_START);
  const mode = screen.at;
  const model = screen.at === "pictures" ? null : screen.model;
  const busy = save === "busy";
  const heading = useRef<HTMLHeadingElement>(null);
  /** Goes up with every tap, so a line that was waiting to be said is dropped once the child has moved on. */
  const turn = useRef(0);
  const { panelOpen, speechSpeed } = useAccessibility();
  const q = model ? task(model) : null;

  /** With the voice off, only a tap on the speaker beside a question makes a sound. */
  const say = async (lines: string[], requested = false) => {
    if (hushed && !requested) return;
    if (!(await speak(lines, { rate: speechSpeed }))) send({ type: "no-voice" });
  };
  const back = () => { turn.current++; stop(); send({ type: "leave" }); };
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && !panelOpen && !busy) back();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [panelOpen, busy]);
  useEffect(() => { void saveForOffline(firstStepsLines()); return stop; }, []);
  useEffect(() => { heading.current?.focus(); }, [mode, model]);

  /** The picture's name is said inside the tap, which is what lets a phone play the question after it. */
  async function open(slot: Picture) {
    if (busy) return;
    const mine = ++turn.current;
    send({ type: "saving" });
    const named = say([`${slot}.`]);
    try {
      const result = await localSession(slot);
      send({ type: "opened", model: result });
      await named;
      if (mine === turn.current) void say(asked(task(result)));
    } catch {
      send({ type: "failed" });
    }
  }
  async function act(slot: Picture, choice: string) {
    if (busy || !model || !q) return;
    turn.current++;
    stop();
    send({ type: "saving" });
    try {
      const result = await localSession(slot, { expected: model.sequence, choice, day: localDay() });
      const last = result.index % sessionSize === 0;
      send({ type: "answered", model: result, lastInSession: last });
      void say(result.needsHelp ? [SAID.almost, q.help] : [...(q.found ? [q.found] : []), praise(result.index), ...(last ? [SAID.done] : [])]);
    } catch {
      send({ type: "failed" });
    }
  }
  const carryOn = () => { turn.current++; send({ type: "carry-on" }); if (q) void say(asked(q)); };

  const primary = "btn-3d btn-3d-teal w-full gap-3 text-lg";
  const secondary = "btn-3d btn-3d-card min-w-14 text-base";
  const icon = "inline-flex h-14 w-14 items-center justify-center rounded-2xl text-[var(--plum-900)]";
  const title = !model ? "Pick your picture" : mode === "pause" ? "Take a break" : mode === "report" ? "Practice on this device"
    : mode === "done" ? "Done for today" : mode === "next" ? praise(model.index) : q?.prompt;
  const helping = Boolean(model?.needsHelp);

  return <div data-land="meadow" className="start-page flex min-h-screen flex-col items-center text-[var(--plum-900)]">
    <header className="flex min-h-16 w-full max-w-5xl items-center justify-between gap-2 px-4">
      {model ? <button type="button" aria-label="Stop for now" className={icon} disabled={busy} onClick={back}><CloseIcon size={24} /></button>
        : <Link href="/" className="inline-flex min-h-14 items-center font-semibold text-base">Home</Link>}
      <div className="flex items-center">
        {mode === "open" && <button type="button" aria-label="Pause" className={icon} onClick={() => { turn.current++; stop(); send({ type: "pause" }); void say([SAID.pause]); }}><PauseIcon /></button>}
        {!model && <button type="button" aria-label="Voice" aria-pressed={!hushed} className={icon} onClick={() => { turn.current++; stop(); send({ type: "hush" }); }}>
          {hushed ? <SpeakerOffIcon /> : <SpeakerIcon size={24} />}
        </button>}
        <ComfortButton quiet />
      </div>
    </header>
    <main className="relative z-10 w-full max-w-2xl px-4 pb-4"><div className="start-card flex w-full flex-col gap-4 rounded-3xl p-4 text-center sm:p-8">
      {mode === "done" || mode === "pause" || !model ? (
        <div className="mx-auto w-48 max-w-full">
          <MoyoScene place={!model ? "porch" : mode === "done" ? "night" : "garden"}>
            <MoyoStill pose={!model ? "wave" : "sleepy"} className="h-full w-auto" />
          </MoyoScene>
        </div>
      ) : mode === "open" ? null : <MoyoStill pose={mode === "next" ? "cheer" : "report"} eager className="mx-auto h-28 w-28" />}
      <div className="flex items-center justify-center gap-3">
        {q && mode === "open" && <button type="button" aria-label="Hear it" onClick={() => { turn.current++; void say(helping ? [q.help] : asked(q), true); }} className="btn-3d btn-3d-card h-16 w-16 shrink-0"><SpeakerIcon size={32} /></button>}
        <h1 tabIndex={-1} ref={heading} className={`outline-none font-semibold leading-snug text-balance ${mode === "open" ? "text-left text-2xl" : "text-3xl"}`}>{title}</h1>
      </div>
      {save === "failed" && <p role="alert">I could not check your save. Close other tabs, check storage, then open your picture again.</p>}
      {!model ? <>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{pictures.map((p) =>
          <button type="button" className={`${secondary} flex-col gap-1`} key={p} disabled={busy} onClick={() => open(p)}><WordPicture name={p} />{p}</button>)}</div>
        <p>Anyone on this device can open these.</p>
      </> : mode === "report" ? <>
        <p>{model.slot} has solved {model.independent} alone and {model.supported} with help on this device.</p>
        <table className="w-full text-left text-base">
          <thead><tr className="border-b border-[var(--border)]"><th className="p-2 font-semibold">Skill</th><th className="p-2 font-semibold">Solved</th><th className="p-2 font-semibold">Alone</th></tr></thead>
          <tbody>{skills.filter((k) => estimateOf(model, k).done > 0).map((k) => <tr key={k} className="border-b border-[var(--border)]"><td className="p-2">{ABOUT[k].name}</td><td className="p-2">{estimateOf(model, k).done}</td><td className="p-2">{estimateOf(model, k).alone}</td></tr>)}</tbody>
        </table>
        <p><b className="font-semibold">Try this together.</b> {ABOUT[model.at.skill].together}</p>
        <button type="button" className={primary} onClick={back}>Back to pictures</button>
      </> : mode === "done" ? <>
        <p>Rest anytime. Your picture will keep your place.</p>
        <button type="button" className={primary} onClick={back}>Back to pictures</button>
        <button type="button" className={secondary} onClick={() => { stop(); send({ type: "report" }); }}>For grown ups</button>
      </> : mode !== "open" ? <button type="button" className={primary} onClick={carryOn}>{mode === "pause" ? "Resume" : "Next"}<PlayIcon size={28} /></button> :
      q && <>
        <div className="flex min-h-24 items-center justify-center empty:hidden"><QuestionPicture show={q.show} slot={model.slot} helping={helping} /></div>
        {silent && <p role="status">This device has no voice for this. Ask someone to read with you.</p>}
        {helping && <p role="status" className="text-lg font-semibold">Almost. Let us try together.</p>}
        {q.as === "tiles"
          ? <WordTiles key={model.sequence} letters={q.choices} length={q.correct.length} model={helping ? q.correct : null} disabled={save !== "idle"} onTap={(letter) => { if (RECORDED_SOUNDS.includes(letter as Letter)) void say([`/${letter}/`]); }} onWord={(word) => act(model.slot, word)} />
          : <div role="group" aria-label="Choose one" className={`grid gap-3 ${q.choices.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>{q.choices.map((c) =>
            <button type="button" data-choice={c} aria-label={c} className={`${secondary} min-h-20 min-w-0 flex-col gap-1 ${q.as === "picture" ? "" : "text-4xl!"} ${helping ? (c === q.correct ? "selected" : "opacity-50") : ""}`} key={c} disabled={save !== "idle"} onClick={() => act(model.slot, c)}>
              {q.as === "picture" ? <><WordPicture name={c} />{q.skill === "listen" && c}</> : c}
            </button>)}</div>}
        <Steps at={model.index % sessionSize} />
      </>}
    </div></main>
    {!model && <LandFoot time="morning" />}
  </div>;
}

/** Six marks, one for each question today. No numbers to read. */
function Steps({ at }: { at: number }) {
  return (
    <div role="img" aria-label={`Question ${at + 1} of ${sessionSize}`} className="flex justify-center gap-2">
      {Array.from({ length: sessionSize }, (_, i) => <span key={i} className={`h-2 w-8 rounded-sm ${i < at ? "bg-[var(--teal-700)]" : i === at ? "bg-[var(--plum-500)]" : "bg-[var(--plum-100)]"}`} />)}
    </div>
  );
}
