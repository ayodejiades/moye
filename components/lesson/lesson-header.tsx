import { SettingsIcon } from "@/components/ui/svg-icons";

/** Leave, how far through, and the menu. */
export function LessonHeader({
  done,
  total,
  onLeave,
  onMenu,
}: {
  done: number;
  total: number;
  onLeave: () => void;
  onMenu: () => void;
}) {
  return (
    <header className="w-full max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
      <button
        type="button"
        onClick={onLeave}
        className="min-h-11 shrink-0 text-base font-semibold text-[var(--plum-700)] hover:underline"
      >
        Stop for now
      </button>
      <div
        role="progressbar"
        aria-label={`Mastery this level: ${done} of ${total} questions`}
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuetext={`${done} of ${total} questions answered`}
        className="h-4 flex-1 overflow-hidden rounded-md bg-[var(--plum-100)]"
      >
        <div
          className="h-full origin-left bg-[var(--teal-500)] transition-transform duration-300"
          style={{ transform: `scaleX(${total ? Math.min(1, done / total) : 0})` }}
        />
      </div>
      <button
        type="button"
        data-demo="a11y-open"
        onClick={onMenu}
        aria-label="Open menu and comfort settings"
        aria-haspopup="dialog"
        className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-[var(--plum-700)] hover:bg-[var(--plum-100)]"
      >
        <SettingsIcon size={24} />
      </button>
    </header>
  );
}
