import type { CSSProperties } from "react";
import { answerMark } from "@/lib/fixture-mode";

/** Short answers, such as numbers and amounts, stand side by side as big tiles. Longer ones keep a line each. */
const isShort = (text: string) => text.length <= 9 && text.split(" ").every((word) => word.length <= 6);

/** Tapping a choice picks it, and the page says it out loud. Check marks it. */
export function AnswerList({
  options,
  pickedId,
  state,
  reveal = false,
  onPick,
}: {
  options: { id: string; text: string; isCorrect: boolean }[];
  pickedId: string | null;
  state: "asking" | "almost" | "right";
  /** Shows the right answer after a miss, and takes no more taps. */
  reveal?: boolean;
  onPick: (optionId: string) => void;
}) {
  const tiles = options.every((o) => isShort(o.text));
  const longest = Math.max(...options.flatMap((o) => o.text.split(" ").map((word) => word.length)));
  const locked = state === "right" || (reveal && state === "almost");
  return (
    <div
      role="group"
      aria-label="Choose one answer"
      data-long={longest > 3 || undefined}
      style={{ "--letters": longest } as CSSProperties}
      className={`grid w-full gap-3 ${tiles ? (options.length === 3 ? "answer-tiles" : "answer-tiles answer-tiles-wide") : ""}`}
    >
      {options.map((option, i) => {
        const picked = pickedId === option.id;
        const right = option.isCorrect && locked;
        return (
            <button
              key={option.id}
              type="button"
              data-answer
              data-tile={tiles || undefined}
              data-demo={answerMark(option.isCorrect)}
              aria-pressed={picked}
              aria-disabled={locked}
              aria-keyshortcuts={String(i + 1)}
              onClick={() => { if (!locked) onPick(option.id); }}
              className={`btn-3d min-h-16 min-w-0 gap-3 ${tiles ? "" : "justify-start!"} ${right ? "btn-3d-teal" : "btn-3d-card"} ${picked && !right ? "selected" : ""}`}
            >
              <span className={tiles ? "min-w-0" : "min-w-0 flex-1"}>{option.text}</span>
            </button>
        );
      })}
    </div>
  );
}
