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
    <header className="w-full max-w-2xl mx-auto px-4 pt-2 grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className="min-h-14 min-w-14 text-base font-semibold" onClick={onLeave}>Stop for now</button>
        <button type="button" className="btn-3d btn-3d-card text-base" onClick={onPause}>{paused ? "Resume" : "Pause"}</button>
        <button type="button" className="min-h-14 min-w-14 text-base font-semibold" data-demo="a11y-open"
          aria-haspopup="dialog" aria-label="Open menu and comfort settings" onClick={onMenu}>Comfort</button>
      </div>
      <div
        role="progressbar"
        aria-label={`Questions completed: ${done} of ${total} questions`}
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
    </header>
  );
}
