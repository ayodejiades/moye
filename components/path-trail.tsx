import Link from "next/link";
import { ChildMoyo } from "@/components/child-moyo";
import { CheckIcon, LockIcon } from "@/components/ui/svg-icons";
import { MoyoScene, type Place } from "@/components/moyo-scene";
import type { Level } from "@/lib/levels";
import type { LevelStatus } from "@/lib/level-status";

/** A winding trail of stepping stones. Stones sit 22% in from each side in turn. */
export function PathTrail({
  title,
  place,
  levels,
  statusOf,
  focusId,
}: {
  title: string;
  place: Place;
  levels: Level[];
  statusOf: (id: string) => LevelStatus;
  focusId: string | null;
}) {
  return (
    <section aria-label={title} className="rounded-3xl overflow-hidden bg-[var(--trail)] pb-6">
      <MoyoScene place={place} />
      <h2 className="px-2 py-6 text-center text-2xl font-bold">{title}</h2>
      <ol className="flex flex-col px-2">
        {levels.map((level, i) => (
          <Stone
            key={level.id}
            level={level}
            status={statusOf(level.id)}
            focus={level.id === focusId}
            left={i % 2 === 0}
            last={i === levels.length - 1}
          />
        ))}
      </ol>
    </section>
  );
}

function Stone({ level, status, focus, left, last }: {
  level: Level;
  status: LevelStatus;
  focus: boolean;
  left: boolean;
  last: boolean;
}) {
  const href = `/lesson?level=${level.id}`;
  const later = status === "later";

  const stone = (
    <span className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <StoneShape status={status} focus={focus} />
      <span className={`relative text-2xl font-bold ${status === "done" ? "text-white" : later ? "text-[var(--fg-muted)]" : ""}`}>
        {focus ? null : status === "done" ? <CheckIcon size={36} /> : later ? <LockIcon size={28} /> : level.levelNumber}
      </span>
      {focus && (
        <span className="absolute inset-x-0 -top-3 flex justify-center">
          <ChildMoyo pose="smile" size={104} />
        </span>
      )}
    </span>
  );

  const words = (
    <span className={`flex min-w-0 flex-col gap-1 bg-[var(--trail)] py-1 ${left ? "text-left" : "items-end text-right"}`}>
      <span className={`text-lg font-bold ${later ? "text-[var(--fg-muted)]" : ""}`}>{level.title}</span>
      <span className="text-base text-[var(--fg-muted)]">{later ? "Later" : level.subtitle}</span>
    </span>
  );

  // The words sit on the trail colour, so the dotted path passes behind them and never through a word.
  const row = `relative flex items-center gap-2 ${left ? "" : "flex-row-reverse"}`;
  const inset = left ? { paddingLeft: "calc(22% - 56px)" } : { paddingRight: "calc(22% - 56px)" };

  return (
    <li className={`relative ${last ? "" : "pb-8"}`}>
      {!last && (
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 top-14 h-full w-full overflow-visible">
          <path
            d={left ? "M22 0 C22 60 78 40 78 100" : "M78 0 C78 60 22 40 22 100"}
            fill="none"
            stroke="var(--plum-500)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="0.1 16"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {focus ? (
        <div aria-current="step" className={row} style={inset}>
          {stone}
          <span className={`flex min-w-0 flex-col gap-3 bg-[var(--trail)] py-2 ${left ? "items-start" : "items-end"}`}>
            {words}
            <Link href={href} className="btn-3d btn-3d-plum w-32 max-w-full text-base">
              Start
            </Link>
          </span>
        </div>
      ) : later ? (
        <div className={row} style={inset}>
          {stone}
          {words}
        </div>
      ) : (
        <Link href={href} className={`${row} rounded-3xl transition-transform active:translate-y-1`} style={inset}>
          {stone}
          {words}
          {status === "done" && <span className="sr-only">Finished. Play again.</span>}
        </Link>
      )}
    </li>
  );
}

function StoneShape({ status, focus }: { status: LevelStatus; focus: boolean }) {
  const [face, edge] =
    status === "done"
      ? ["var(--teal-700)", "var(--plum-900)"]
      : status === "later"
        ? ["var(--plum-100)", "var(--border)"]
        : ["#FFFFFF", "var(--plum-700)"];
  const r = focus ? 52 : 44;
  return (
    <svg aria-hidden="true" viewBox="0 0 112 112" className="absolute inset-0 overflow-visible">
      <circle cx="56" cy="62" r={r} fill={edge} />
      <circle cx="56" cy="56" r={r} fill={face} stroke={status === "now" ? "var(--plum-700)" : "none"} strokeWidth="3" />
    </svg>
  );
}
