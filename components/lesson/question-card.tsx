"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MoyinStill } from "@/components/landing/moyin-still";
import { SpeakerIcon } from "@/components/ui/svg-icons";
import type { Speech } from "./use-read-aloud";

/** Moyin, the question, the read aloud button on it, and the reading ruler. */
export function QuestionCard({
  prompt,
  pose,
  speech,
  onRead,
  ruler,
  note,
  children,
}: {
  prompt: string;
  pose: "smile" | "cheer";
  speech: Speech;
  onRead: () => void;
  ruler: boolean;
  /** Lines under the question: review round, language. */
  note?: ReactNode;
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
    <div data-demo="question" className="question-card flex flex-col gap-4">
      <div
        ref={boxRef}
        onMouseMove={(e) => follow(e.clientY)}
        onTouchMove={(e) => follow(e.touches[0].clientY)}
        className="relative flex flex-wrap items-center gap-3"
      >
        {ruler && <div className="reading-ruler-guide" style={{ top: `${rulerTop}px`, height: "44px" }} aria-hidden="true" />}
        <span className="h-24 w-[72px] shrink-0">
          <MoyinStill pose={pose} eager className="h-full w-full" />
        </span>
        <h1 ref={textRef} tabIndex={-1} className="outline-none relative z-[1] min-w-0 flex-1 basis-56 text-2xl sm:text-3xl font-bold leading-relaxed">
          {highlighted(prompt, speech)}
        </h1>
      </div>

      <button
        type="button"
        data-demo="read-aloud"
        onClick={onRead}
        aria-label={speaking ? "Stop reading aloud" : "Read question aloud"}
        aria-pressed={speaking}
        className="btn-3d btn-3d-card btn-3d-header gap-2 self-start"
      >
        <SpeakerIcon size={18} />
        <span>{speaking ? "Stop" : "Hear it"}</span>
      </button>

      {note}
      {children}
    </div>
  );
}

/** The prompt, with the word being spoken marked. */
function highlighted(text: string, speech: Speech): ReactNode {
  if (speech.state !== "speaking" || !speech.word) return text;
  const { start: spoken } = speech.word;
  let offset = 0;
  return text.split(/(\s+)/).map((part, i) => {
    const start = offset;
    offset += part.length;
    const current = /\S/.test(part) && Math.abs(start - spoken) <= 5;
    return (
      <span key={i} className={current ? "karaoke-word-active" : undefined}>
        {part}
      </span>
    );
  });
}
