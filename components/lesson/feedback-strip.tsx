import Link from "next/link";
import { CheckIcon, HoneyDropIcon, RetryIcon } from "@/components/ui/svg-icons";
import type { Turn } from "@/lib/lesson-turn";

/**
 * What happened, in one strip at the bottom: an icon, a sentence and one button. It stays
 * in the page flow to leave each answer visible at large text sizes.
 */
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
  const button = "btn-3d btn-3d-teal w-full sm:w-40 text-base";
  return (
    <div
      className={`panel-in mx-auto my-4 w-full max-w-2xl rounded-2xl border px-4 py-4 ${
        right
          ? "border-[var(--teal-500)] bg-[color-mix(in_srgb,var(--teal-500)_14%,var(--paper))]"
          : "border-[var(--plum-500)] bg-[var(--plum-100)]"
      }`}
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 sm:flex-row sm:gap-6">
        <div role="status" className="flex w-full min-w-0 flex-1 items-start gap-3">
          <span className={`mt-1 shrink-0 ${right ? "text-[var(--teal-700)]" : "text-[var(--plum-700)]"}`}>
            {right ? <CheckIcon size={28} /> : <RetryIcon size={28} />}
          </span>
          <div className="min-w-0">
            <p data-demo={right ? undefined : "hint"} className="text-lg font-bold">
              {sentence}
            </p>
            {turn.phase === "right" && turn.reward.amount > 0 && (
              <p className="mt-1 flex flex-wrap items-center gap-2 text-base font-bold text-[var(--honey-700)]">
                <span data-demo="honey-drop" className="inline-flex items-center gap-1">
                  <HoneyDropIcon size={18} />
                  Plus {turn.reward.amount} honey{turn.reward.dropType === "golden" ? ", a golden drop" : ""}.
                </span>
                <span data-demo="honey-counter">{balance} in your jar.</span>
              </p>
            )}
          </div>
        </div>
        {finishHref ? (
          <Link href={finishHref} data-demo="finish-lesson" className={button}>
            Continue
          </Link>
        ) : (
          <button type="button" onClick={onContinue} className={button}>
            {retryHere ? "Try again" : "Continue"}
          </button>
        )}
      </div>
    </div>
  );
}
