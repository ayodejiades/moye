import { CheckIcon, RetryIcon, SpeakerIcon } from "@/components/ui/svg-icons";
import { answerMark } from "@/lib/fixture-mode";
import type { Turn } from "@/lib/lesson-turn";

export function AnswerList({
  options,
  turn,
  onHear,
  onPick,
}: {
  options: { id: string; text: string; isCorrect: boolean }[];
  turn: Turn;
  onHear: (text: string) => void;
  onPick: (optionId: string) => void;
}) {
  const pickedId = turn.phase === "almost" || turn.phase === "right" ? turn.optionId : null;
  return (
    <div role="group" aria-label="Choose one answer" className="grid gap-3">
      {options.map((option, i) => {
        const picked = pickedId === option.id;
        const right = turn.phase === "right" && option.isCorrect;
        const missed = turn.phase === "almost" && picked;
        return (
          <div key={option.id} className="flex gap-2">
          <button
            type="button"
            data-answer
            data-demo={answerMark(option.isCorrect)}
            aria-pressed={picked}
            aria-disabled={turn.phase === "right"}
            aria-keyshortcuts={String(i + 1)}
            onClick={() => { if (turn.phase !== "right") onPick(option.id); }}
            className={`btn-3d flex-1 min-w-0 min-h-16 justify-start gap-3 text-left text-xl ${right ? "btn-3d-teal" : "btn-3d-card"} ${missed ? "selected" : ""}`}
          >
            <span className="min-w-0 flex-1">{option.text}</span>
            {right && <CheckIcon size={24} />}
            {missed && <RetryIcon size={24} />}
          </button>
          <button type="button" className="btn-3d btn-3d-card min-h-14 min-w-14 shrink-0 text-base" aria-label={`Hear choice ${i + 1}: ${option.text}`}
            onClick={() => onHear(option.text)}><SpeakerIcon size={22} /></button>
          </div>
        );
      })}
    </div>
  );
}
