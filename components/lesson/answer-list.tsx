import { CheckIcon, RetryIcon } from "@/components/ui/svg-icons";
import type { Turn } from "@/lib/lesson-turn";

export function AnswerList({
  options,
  turn,
  onPick,
}: {
  options: { id: string; text: string; isCorrect: boolean }[];
  turn: Turn;
  onPick: (optionId: string) => void;
}) {
  const pickedId = turn.phase === "almost" || turn.phase === "right" ? turn.optionId : null;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {options.map((option, i) => {
        const picked = pickedId === option.id;
        const right = turn.phase === "right" && option.isCorrect;
        const missed = turn.phase === "almost" && picked;
        return (
          <button
            key={option.id}
            type="button"
            data-answer
            data-demo={option.isCorrect ? "answer-right" : "answer-wrong"}
            aria-pressed={picked}
            onClick={() => onPick(option.id)}
            className={`btn-3d min-h-16 justify-start gap-3 text-left text-xl ${right ? "btn-3d-teal" : "btn-3d-card"} ${missed ? "selected" : ""}`}
          >
            <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--plum-100)] text-base text-[var(--plum-900)]">
              {i + 1}
            </span>
            <span className="min-w-0 flex-1">{option.text}</span>
            {right && <CheckIcon size={24} />}
            {missed && <RetryIcon size={24} />}
          </button>
        );
      })}
    </div>
  );
}
