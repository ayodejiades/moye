"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChildMoyo } from "@/components/child-moyo";
import { SpeakerIcon } from "@/components/ui/svg-icons";
import type { Turn } from "@/lib/lesson-turn";
import type { Speech } from "@/lib/speak";

/** Moyo, the question, the read aloud button on it, and the reading ruler. */
export function QuestionCard({
  prompt,
  phase,
  speech,
  onRead,
  ruler,
  note,
  picture,
  children,
}: {
  prompt: string;
  phase: Turn["phase"];
  speech: Speech;
  onRead: () => void;
  ruler: boolean;
  /** Lines under the question: review round, language. */
  note?: ReactNode;
  /** What the question describes, to count. */
  picture?: ReactNode;
  children?: ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const [rulerTop, setRulerTop] = useState(0);
  const speaking = speech.state === "speaking";

  // Centre the ruler over the question when it is switched on or the question changes.
  useEffect(() => {
    if (!ruler) return;
    const frame = requestAnimationFrame(() => {
      const box = boxRef.current?.getBoundingClientRect();
      const text = textRef.current?.getBoundingClientRect();
      if (box && text) setRulerTop(Math.max(0, text.top - box.top + text.height / 2 - 22));
    });
    return () => cancelAnimationFrame(frame);
  }, [ruler, prompt]);

  /** Keeps the 44px band inside the card. */
  const follow = (clientY: number) => {
    const box = boxRef.current?.getBoundingClientRect();
    if (ruler && box) setRulerTop(Math.max(0, Math.min(box.height - 44, clientY - box.top - 22)));
  };

  return (
    <div data-demo="question" className="question-card grid content-start gap-4 lg:grid-cols-2 lg:gap-x-10">
      <div className="flex min-w-0 flex-col gap-4">
      <div
        ref={boxRef}
        onMouseMove={(e) => follow(e.clientY)}
        onTouchMove={(e) => follow(e.touches[0].clientY)}
        className="relative flex flex-wrap items-center gap-3"
      >
        {ruler && <div className="reading-ruler-guide" style={{ top: `${rulerTop}px`, height: "44px" }} aria-hidden="true" />}
        <span className="question-window flex shrink-0">
          <ChildMoyo lesson={phase} />
        </span>
        <h1 ref={textRef} tabIndex={-1} className="relative z-[1] order-last w-full font-bold outline-none">
          {highlighted(prompt, speech)}
        </h1>
        <button
          type="button"
          data-demo="read-aloud"
          onClick={onRead}
          aria-label={speaking ? "Stop reading aloud" : "Read question aloud"}
          aria-pressed={speaking}
          className="btn-3d btn-3d-card btn-3d-header ml-auto gap-2"
        >
          <SpeakerIcon size={18} />
          <span>{speaking ? "Stop" : "Hear it"}</span>
        </button>
      </div>

      {note}
      {picture}
      </div>
      <div className="flex min-w-0 flex-col gap-4 lg:justify-center">{children}</div>
    </div>
  );
}

/** The prompt, with the word being spoken marked. */
function highlighted(text: string, speech: Speech): ReactNode {
  if (speech.state !== "speaking" || speech.word === null) return text;
  const spoken = speech.word;
  let offset = 0;
  return text.split(/(\s+)/).map((part, i) => {
    const start = offset;
    offset += part.length;
    const current = /\S/.test(part) && spoken >= start && spoken < offset;
    return (
      <span key={i} className={current ? "karaoke-word-active" : undefined}>
        {part}
      </span>
    );
  });
}
