"use client";

import Image from "next/image";
import Link from "next/link";
import { CheckIcon } from "@/components/ui/svg-icons";
import { dayAdvice, growthOf } from "@/lib/landing-day";
import { useLandingWorld } from "./landing-world";
import { MoyoStill } from "./moyo-still";
import spots from "./island-spots.json";

/** Back to front, so what stands nearer is drawn over what stands behind. */
const BEHIND = ["hill", "stones"] as const;
const IN_FRONT = ["flowers", "jar"] as const;

/**
 * Everything a visitor tried above, growing on Moyo's island. It is the app's own promise in one picture: small things
 * add up, nothing is taken away. Pictures come from scripts/place-stills.mjs, the words from lib/landing-day.ts.
 */
export function Island() {
  const { world, day } = useLandingWorld();
  const growth = growthOf(day);
  const count = growth.filter((g) => g.grown).length;
  const advice = dayAdvice(day);

  const piece = (name: (typeof BEHIND)[number] | (typeof IN_FRONT)[number]) => {
    const { left, top, width, w, h } = spots[name];
    const grown = growth.find((g) => g.piece === name)?.grown;
    return (
      <div key={`${name}-${grown}`} data-piece={name} data-grown={grown} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }} className={`absolute ${grown ? "pop-in" : "opacity-25 brightness-150 grayscale"}`}>
        <Image src={`/island/${name}.webp`} alt="" width={w} height={h} unoptimized className="h-auto w-full" />
      </div>
    );
  };

  return (
    <section aria-labelledby="island-heading" data-demo="island" className="mx-auto grid max-w-6xl items-center gap-4 px-4 pb-6 sm:px-6 lg:grid-cols-12 lg:gap-8">
      <div aria-hidden="true" className="relative mx-auto aspect-[6/5] w-full max-w-xl select-none lg:col-span-7 lg:max-w-none">
        <Image key={world} src={`/island/${world}.webp`} alt="" width={1200} height={1000} unoptimized className="absolute inset-0 h-full w-full" />
        {BEHIND.map(piece)}
        <div style={{ left: `${spots.moyo.left}%`, bottom: `${spots.moyo.bottom - 1}%` }} className="absolute w-[21%] -translate-x-1/2">
          <MoyoStill pose={count === growth.length ? "cheer" : "smile"} hat={count === growth.length ? "flowers" : "none"} className="w-full" />
        </div>
        {IN_FRONT.map(piece)}
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
        <div className="space-y-1">
          <h2 id="island-heading" className="text-3xl font-bold leading-tight sm:text-4xl">
            {count === 0 ? "This island is yours to grow." : count < growth.length ? "Look what you grew." : "You grew all of it."}
          </h2>
          <p className="max-w-prose text-base leading-relaxed text-[var(--plum-900)]">
            Small things add up. Nothing is taken away.
          </p>
        </div>
        <ul className="flex flex-col">
          {growth.map((g) => (
            <li key={g.piece} className="flex min-h-12 items-center gap-3 border-t border-[color-mix(in_srgb,var(--plum-900)_22%,transparent)] text-lg">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 ${g.grown ? "border-[var(--teal-700)] bg-[var(--teal-700)] text-white" : "border-[var(--plum-700)]"}`}>
                {g.grown && <CheckIcon size={18} />}
              </span>
              {g.grown ? (
                <span className="font-semibold">{g.line}</span>
              ) : (
                <a href={`#toy-${g.toy}`} className="inline-flex min-h-12 flex-1 items-center font-semibold text-[var(--plum-700)] underline underline-offset-4">
                  {g.line}
                </a>
              )}
            </li>
          ))}
        </ul>
        {advice && (
          <p data-demo="island-advice" className="text-base">
            <strong className="font-bold">What your report would say:</strong> {advice}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/start" data-demo="start-island" className="btn-3d btn-3d-plum min-w-40 text-base">
            Start learning
          </Link>
          <p className="text-base">Nothing here was saved or sent.</p>
        </div>
      </div>
    </section>
  );
}
