"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChildMoyo } from "@/components/child-moyo";
import { SpeakerIcon } from "@/components/ui/svg-icons";
import type { Turn } from "@/lib/lesson-turn";
import type { Speech } from "@/lib/speak";

/** Moyo says the question in a bubble. What to count and the answers follow. */
export function QuestionCard({
  prompt,
  phase,
  speech,
  onRead,
  onWord,
  ruler,
  note,
  pace,
  picture,
  children,
}: {
  prompt: string;
  phase: Turn["phase"];
  speech: Speech;
  onRead: () => void;
  /** A word was tapped, by where it starts. Everything it says is in read aloud too, so it needs no keyboard stop. */
  onWord: (start: number) => void;
  ruler: boolean;
  /** Lines under the question: review round, language. */
  note?: ReactNode;
  /** A few quiet words beside Moyo about how this skill is going. */
  pace: string;
  /** What the question describes, to count. */
  picture?: ReactNode;
  children?: ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const [rulerTop, setRulerTop] = useState(0);
  const speaking = speech.state === "speaking" && !speech.tap;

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
    <div data-demo="question" className="question-card lesson-stage">
      <div className="lesson-moyo">
        <ChildMoyo lesson={phase} />
        <p data-demo="difficulty-indicator" className="min-w-0 text-lg font-semibold leading-snug">{pace}</p>
      </div>

      <div
        ref={boxRef}
        onMouseMove={(e) => follow(e.clientY)}
        onTouchMove={(e) => follow(e.touches[0].clientY)}
        className="lesson-bubble"
      >
        {ruler && <div className="reading-ruler-guide" style={{ top: `${rulerTop}px`, height: "44px" }} aria-hidden="true" />}
        <button
          type="button"
          data-demo="read-aloud"
          onClick={onRead}
          aria-label={speaking ? "Stop reading aloud" : "Read question aloud"}
          aria-pressed={speaking}
          className={`btn-3d lesson-hear ${speaking ? "btn-3d-plum" : "btn-3d-card"}`}
        >
          <SpeakerIcon size={26} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 ref={textRef} tabIndex={-1} className="relative z-[1] font-bold outline-none">
            {highlighted(prompt, speech, onWord)}
          </h1>
          {note}
        </div>
      </div>

      <div className="lesson-work flex min-w-0 flex-col gap-4">
        {picture}
        {children}
      </div>
    </div>
  );
}

/** The prompt, with the word being spoken marked. */
function highlighted(text: string, speech: Speech, onWord: (start: number) => void): ReactNode {
  const spoken = speech.state === "speaking" ? speech.word : null;
  let offset = 0;
  return text.split(/(\s+)/).map((part, i) => {
    const start = offset;
    offset += part.length;
    const current = /\S/.test(part) && spoken !== null && spoken >= start && spoken < offset;
    return (
      <span key={i} onClick={/\S/.test(part) ? () => onWord(start) : undefined} className={current ? "karaoke-word-active" : "cursor-pointer"}>
        {part}
      </span>
    );
  });
}
