import Link from "next/link";
import { ResultBar } from "@/components/result-bar";
import { HoneyDropIcon } from "@/components/ui/svg-icons";
import type { Turn } from "@/lib/lesson-turn";

/** What happened after an answer, the honey it earned, and one button. */
export function FeedbackStrip({
  turn,
  sentence,
  balance,
  retryHere = false,
  finishHref,
  onContinue,
}: {
  turn: Turn;
  sentence: string;
  balance: number;
  retryHere?: boolean;
  /** Set on the last right answer of a level. */
  finishHref: string | null;
  onContinue: () => void;
}) {
  if (turn.phase !== "almost" && turn.phase !== "right") return <div role="status" />;
  const right = turn.phase === "right";
  const button = `btn-3d ${right ? "btn-3d-teal" : "btn-3d-plum"} w-full text-lg sm:w-48`;
  return (
    <ResultBar
      tone={turn.phase}
      sentence={sentence}
      reward={
        turn.phase === "right" && turn.reward.amount > 0 && (
          <span className="pop-in flex shrink-0 items-center gap-2 rounded-2xl bg-white px-3 py-2">
            <HoneyDropIcon size={28} />
            <span className="flex flex-col leading-tight">
              <span data-demo="honey-drop" className="text-lg font-bold text-[var(--honey-700)]">
                <span className="sr-only">Plus </span>
                {turn.reward.amount} honey
                {turn.reward.dropType === "golden" && <span className="sr-only">, a golden drop</span>}
              </span>
              <span data-demo="honey-counter" className="text-base">{balance} in jar</span>
            </span>
          </span>
        )
      }
      action={
        finishHref ? (
          <Link href={finishHref} data-demo="finish-lesson" className={button}>
            Continue
          </Link>
        ) : (
          <button type="button" onClick={onContinue} className={button}>
            {retryHere ? "Try again" : "Continue"}
          </button>
        )
      }
    />
  );
}
