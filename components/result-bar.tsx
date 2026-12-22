import type { ReactNode } from "react";
import { CheckIcon, RetryIcon } from "@/components/ui/svg-icons";

/** "Well done! You solved it calmly." reads as a headline and a line under it. */
function split(sentence: string): [string, string] {
  const at = /^(.+?[.!?])\s+([\s\S]+)$/.exec(sentence);
  return at ? [at[1], at[2]] : [sentence, ""];
}

/**
 * What happened after an answer. It joins the bottom edge of the screen, so the news and the next step are in view
 * without scrolling. Every page that answers a child uses this one. On a very short screen it stays in the page flow.
 */
export function ResultBar({ tone, sentence, reward, action, pinned = "sticky" }: {
  tone: "right" | "almost";
  sentence: string;
  reward?: ReactNode;
  action?: ReactNode;
  /** `fixed` for a card in the middle of a page, `sticky` when the bar is the last thing on it. */
  pinned?: "sticky" | "fixed";
}) {
  const right = tone === "right";
  const [title, more] = split(sentence);
  return (
    <div data-tone={tone} className={`result-bar panel-in z-20 w-full px-4 py-4 text-[var(--plum-900)] sm:py-6 ${pinned === "fixed" ? "result-bar-fixed" : ""}`}>
      <div className="mx-auto flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div role="status" className="flex min-w-0 flex-1 items-center gap-4">
          <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white ${right ? "bg-[var(--teal-700)]" : "bg-[var(--plum-700)]"}`}>
            {right ? <CheckIcon size={32} /> : <RetryIcon size={32} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className={`text-2xl font-bold leading-snug ${right ? "text-[var(--teal-900)]" : "text-[var(--plum-700)]"}`}>{title}</p>
            {more && <p data-demo={right ? undefined : "hint"} className="text-lg font-semibold leading-snug text-pretty">{more}</p>}
          </div>
          {reward}
        </div>
        {action}
      </div>
    </div>
  );
}

/** Marks the choice that is picked. It waits, pale, until there is one. */
export function CheckButton({ ready, onCheck }: { ready: boolean; onCheck: () => void }) {
  return (
    <button type="button" data-demo="check-answer" disabled={!ready} onClick={onCheck} className={`btn-3d ${ready ? "btn-3d-plum" : "btn-3d-card"} mx-auto w-full max-w-sm text-lg`}>
      Check
    </button>
  );
}
