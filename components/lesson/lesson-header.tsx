import { CloseIcon, PauseIcon, SettingsIcon } from "@/components/ui/svg-icons";

const ICON = "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-[var(--plum-900)] hover:bg-white";

/** One slim row: leave, how far along, rest, comfort. While resting, the panel below has the way on and the way out. */
export function LessonHeader({
  onPause,
  paused,
  done,
  total,
  onLeave,
  onMenu,
}: {
  paused: boolean;
  onPause: () => void;
  done: number;
  total: number;
  onLeave: () => void;
  onMenu: () => void;
}) {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center gap-1 px-2 pt-2 sm:gap-2 sm:px-4">
      <button type="button" className={`${ICON} ${paused ? "invisible" : ""}`} aria-label="Stop for now" title="Stop for now" onClick={onLeave}>
        <CloseIcon size={28} />
      </button>
      <div
        role="progressbar"
        aria-label={`Questions completed: ${done} of ${total} questions`}
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuetext={`${done} of ${total} questions answered`}
        className="lesson-track h-5 min-w-0 flex-1 overflow-hidden rounded-lg"
      >
        <div
          className="h-full origin-left rounded-lg bg-[var(--teal-500)] transition-[width] duration-300"
          style={{ width: `${total ? Math.min(1, done / total) * 100 : 0}%` }}
        />
      </div>
      <button type="button" className={`${ICON} ${paused ? "invisible" : ""}`} aria-label="Pause" title="Pause" onClick={onPause}>
        <PauseIcon size={26} />
      </button>
      <button type="button" className={ICON} data-demo="a11y-open" aria-haspopup="dialog" aria-label="Open menu and comfort settings" title="Comfort" onClick={onMenu}>
        <SettingsIcon size={26} />
      </button>
    </header>
  );
}
