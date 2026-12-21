import Image from "next/image";
import Link from "next/link";
import { ChildMoyo } from "@/components/child-moyo";
import { CheckIcon, LockIcon } from "@/components/ui/svg-icons";
import type { World } from "@/components/landing/stage";
import { MoyoScene, type Place } from "@/components/moyo-scene";
import type { Level } from "@/lib/levels";
import type { LevelStatus } from "@/lib/level-status";

/** How tall each level's picture stands on its island, so a flat stack of coins and a tall bundle look the same size. */
const TALL: Record<string, number> = { s1: 66, s2: 50, s3: 70, s4: 62, r1: 58, r2: 38, r3: 60, r4: 48 };

/**
 * A winding trail of small islands in the child's own world. Each one carries what its level is about, and Moyo
 * stands on the one to do next. Islands sit in from each side in turn, joined by steps that run between the rows,
 * so nothing ever passes behind a word.
 */
export function PathTrail({ title, place, world, levels, statusOf, focusId }: {
  title: string;
  place: Place;
  world: World;
  levels: Level[];
  statusOf: (id: string) => LevelStatus;
  focusId: string | null;
}) {
  return (
    <section aria-label={title} data-land={world} className="path-trail overflow-hidden rounded-3xl pb-6">
      <MoyoScene place={place} />
      <h2 className="px-2 pb-6 pt-4 text-center text-2xl font-bold">{title}</h2>
      <ol className="flex flex-col">
        {levels.map((level, i) => (
          <Stop
            key={level.id}
            level={level}
            world={world}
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

function Stop({ level, world, status, focus, left, last }: {
  level: Level;
  world: World;
  status: LevelStatus;
  focus: boolean;
  left: boolean;
  last: boolean;
}) {
  const href = `/lesson?level=${level.id}`;
  const later = status === "later";
  const height = TALL[level.id] ?? 56;

  const island = (
    <span aria-hidden="true" className={`relative block w-36 shrink-0 ${focus ? "h-40" : "h-32"}`}>
      <Image src={`/trail/${world}.webp`} alt="" width={360} height={250} className="absolute inset-x-0 bottom-0 h-auto w-full" />
      {focus ? (
        <span className="absolute inset-x-0 bottom-12 flex justify-center">
          <ChildMoyo pose="wave" size={124} />
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- each picture is cut to its own shape, so only the height is known
        <img src={`/trail/${level.id}.webp`} alt="" style={{ height }} className={`absolute bottom-14 left-1/2 w-auto max-w-none -translate-x-1/2 ${later ? "path-later" : ""}`} />
      )}
      {!focus && status !== "now" && (
        <span className={`absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center ${later ? "text-[var(--plum-700)]" : "text-white"}`}>
          <svg viewBox="0 0 32 32" className="absolute inset-0"><circle cx="16" cy="16" r="15" fill={later ? "#FFFFFF" : "var(--teal-700)"} /></svg>
          <span className="relative">{later ? <LockIcon size={16} /> : <CheckIcon size={20} />}</span>
        </span>
      )}
    </span>
  );

  const words = (
    <span className={`flex min-w-0 flex-col gap-1 ${left ? "text-left" : "items-end text-right"}`}>
      <span className="text-lg font-bold leading-snug">{level.title}</span>
      <span className="text-base text-[var(--fg-muted)]">{later ? "Later" : level.subtitle}</span>
    </span>
  );

  const row = `flex items-center gap-2 px-2 sm:px-6 ${left ? "" : "flex-row-reverse"}`;

  return (
    <li>
      {focus ? (
        <div aria-current="step" className={row}>
          {island}
          <span className={`flex min-w-0 flex-col gap-3 ${left ? "items-start" : "items-end"}`}>
            {words}
            <Link href={href} className="btn-3d btn-3d-plum w-32 max-w-full text-base">
              Start
            </Link>
          </span>
        </div>
      ) : later ? (
        <div className={row}>
          {island}
          {words}
        </div>
      ) : (
        <Link href={href} className={`${row} rounded-3xl transition-transform active:translate-y-1`}>
          {island}
          {words}
          {status === "done" && <span className="sr-only">Finished. Play again.</span>}
        </Link>
      )}
      {!last && (
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="block h-12 w-full overflow-visible px-20 sm:px-24">
          <path
            d={left ? "M0 10 C0 75 100 25 100 90" : "M100 10 C100 75 0 25 0 90"}
            fill="none"
            stroke={status === "done" ? "var(--plum-500)" : "#FFFFFF"}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="0.1 20"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
    </li>
  );
}
