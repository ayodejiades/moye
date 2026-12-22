import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChildMoyo } from "@/components/child-moyo";
import { CheckIcon, LockIcon } from "@/components/ui/svg-icons";
import type { World } from "@/components/landing/stage";
import type { Level } from "@/lib/levels";
import type { LevelStatus } from "@/lib/level-status";

/** How tall each level's picture stands, as a share of its island's width, so flat coins and a tall bundle look the same size. */
const TALL: Record<string, number> = { s1: 0.46, s2: 0.35, s3: 0.49, s4: 0.43, r1: 0.4, r2: 0.27, r3: 0.42, r4: 0.34 };

/** Every size on an island follows its width, `--w`, so a phone and a laptop draw the same thing. */
const w = (share: number) => `calc(var(--w) * ${share})`;

/**
 * A winding trail of small islands in the child's own world. Each one carries what its level is about, and Moyo
 * stands on the one to do next. On a phone it winds down the page. On a wide screen it runs across, so the whole
 * way and the Start button are in view at once. Steps run between islands, never behind a word.
 */
export function PathTrail({ title, world, levels, statusOf, canSkip, focusId }: {
  title: string;
  world: World;
  levels: Level[];
  statusOf: (id: string) => LevelStatus;
  canSkip: (id: string) => boolean;
  focusId: string | null;
}) {
  return (
    <section aria-label={title} className="mx-auto w-full max-w-md [--w:min(9.5rem,42vw)] lg:max-w-none lg:-mt-6 lg:[--w:min(10.5rem,17vw)] xl:[--w:min(12.5rem,17vw)]">
      <ol className="flex flex-col lg:grid lg:grid-cols-4">
        {levels.map((level, i) => (
          <Stop
            key={level.id}
            level={level}
            world={world}
            status={statusOf(level.id)}
            focus={level.id === focusId}
            skippable={canSkip(level.id)}
            left={i % 2 === 0}
            last={i === levels.length - 1}
          />
        ))}
      </ol>
    </section>
  );
}

function Stop({ level, world, status, focus, skippable, left, last }: {
  level: Level;
  world: World;
  status: LevelStatus;
  focus: boolean;
  skippable: boolean;
  left: boolean;
  last: boolean;
}) {
  const href = `/lesson?level=${level.id}`;
  const later = status === "later";

  const island = (
    <span
      aria-hidden="true"
      style={{ "--h": w(focus ? 1.16 : 0.92) } as CSSProperties}
      className="relative block h-[var(--h)] w-[var(--w)] shrink-0 lg:h-[calc(var(--w)*1.2)]"
    >
      <Image src={`/trail/${world}.webp`} alt="" width={540} height={520} unoptimized className={`absolute inset-x-0 bottom-0 h-auto w-full ${left ? "" : "-scale-x-100"}`} />
      {focus ? (
        <span style={{ bottom: w(0.34) }} className="absolute inset-x-0 flex justify-center [&>span]:h-[calc(var(--w)*0.88)]! [&>span]:w-[calc(var(--w)*0.88)]!">
          <ChildMoyo pose="wave" size={208} />
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- each picture is cut to its own shape, so only the height is known
        <img src={`/trail/${level.id}.webp`} alt="" style={{ height: w(TALL[level.id] ?? 0.4), bottom: w(0.39) }} className={`absolute left-1/2 w-auto max-w-none -translate-x-1/2 ${later ? "path-later" : ""}`} />
      )}
      {!focus && status !== "now" && (
        <span style={{ bottom: w(0.1), right: w(0.08) }} className={`absolute flex h-8 w-8 items-center justify-center ${later ? "text-[var(--plum-700)]" : "text-white"}`}>
          <svg viewBox="0 0 32 32" className="absolute inset-0"><circle cx="16" cy="16" r="15" fill={later ? "#FFFFFF" : "var(--teal-700)"} /></svg>
          <span className="relative">{later ? <LockIcon size={16} /> : <CheckIcon size={20} />}</span>
        </span>
      )}
    </span>
  );

  const words = (
    <span className={`flex min-w-0 max-w-full flex-col gap-1 text-balance break-words lg:items-center lg:text-center ${left ? "text-left" : "items-end text-right"}`}>
      <span className="text-lg font-bold leading-snug xl:text-xl">{level.title}</span>
      <span className="text-base">{level.subtitle}</span>
      {skippable && <span className="text-base font-semibold text-[var(--plum-700)]">You can skip this</span>}
      {status !== "now" && <span className="sr-only">{later ? "Opens later." : "Finished. Play again."}</span>}
    </span>
  );

  const row = `flex items-center gap-2 lg:flex-col lg:gap-1 ${left ? "" : "flex-row-reverse"}`;
  const dots = {
    fill: "none",
    stroke: status === "done" ? "var(--plum-500)" : "color-mix(in srgb, var(--plum-500) 38%, white)",
    strokeWidth: 10,
    strokeLinecap: "round",
    strokeDasharray: "0.1 20",
    vectorEffect: "non-scaling-stroke",
  } as const;

  return (
    <li className={`relative ${left ? "" : "lg:pt-20"}`}>
      {focus ? (
        <div aria-current="step" className={row}>
          {island}
          <span className={`flex min-w-0 flex-col gap-3 lg:items-center ${left ? "items-start" : "items-end"}`}>
            {words}
            <Link href={href} className="btn-3d btn-3d-plum w-36 max-w-full text-lg">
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
        <Link href={href} className={`${row} rounded-3xl transition-transform duration-200 hover:-translate-y-1 active:translate-y-1`}>
          {island}
          {words}
        </Link>
      )}
      {!last && (
        <>
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="block h-10 w-full overflow-visible px-[calc(var(--w)/2)] lg:hidden">
            <path d={left ? "M0 10 C0 75 100 25 100 90" : "M100 10 C100 75 0 25 0 90"} {...dots} />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{ top: w(0.95), left: `calc(50% + ${w(0.53)})`, width: `calc(100% - ${w(1.06)})` }}
            className="absolute hidden h-20 overflow-visible lg:block"
          >
            <path d={left ? "M6 0 C50 0 50 100 94 100" : "M6 100 C50 100 50 0 94 0"} {...dots} />
          </svg>
        </>
      )}
    </li>
  );
}
