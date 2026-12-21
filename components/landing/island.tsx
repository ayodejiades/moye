"use client";

import Image from "next/image";
import Link from "next/link";
import { growthOf, type Piece } from "@/lib/landing-day";
import { useLandingWorld } from "./landing-world";
import { MoyoStill } from "./moyo-still";
import spots from "./island-spots.json";

/** Back to front, so what stands nearer is drawn over what stands behind. */
const BEHIND = ["hill", "stones"] as const;
const IN_FRONT = ["flowers", "jar"] as const;

/**
 * Everything a visitor tried above, growing on Moyo's island. It is the app's own promise in one picture: small things
 * add up, nothing is taken away. It stands where the page's day ends: the sun goes down behind it while it grows, and
 * when everything has grown the lanterns light and the moon comes up. Pictures come from scripts/place-stills.mjs, the words from lib/landing-day.ts.
 */
export function Island() {
  const { world, day } = useLandingWorld();
  const growth = growthOf(day);
  const count = growth.filter((g) => g.grown).length;
  const all = count === growth.length;

  const piece = (name: Piece) => {
    const grown = growth.some((g) => g.piece === name && g.grown);
    const file = all ? (`${name}-night` as const) : name;
    const { left, top, width, w, h } = spots[file];
    return (
      <div key={`${file}-${grown}`} data-piece={name} data-grown={grown} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }} className={`absolute ${grown ? "pop-in" : "opacity-25 brightness-150 grayscale"}`}>
        <Image src={`/island/${file}.webp`} alt="" width={w} height={h} unoptimized className="h-auto w-full" />
      </div>
    );
  };

  return (
    <section aria-labelledby="island-heading" data-demo="island" className="relative z-10 mx-auto grid max-w-6xl items-center gap-4 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
      <div aria-hidden="true" className="relative mx-auto aspect-[4/3] w-full max-w-xl select-none lg:col-span-7 lg:max-w-none">
        <Image key={world} src={`/island/${world}.webp`} alt="" width={1200} height={900} unoptimized className="absolute inset-0 h-full w-full" />
        {all && <Image key={`${world}-night`} src={`/island/${world}-night.webp`} alt="" width={1200} height={900} unoptimized className="absolute inset-0 h-full w-full transition-opacity duration-300 starting:opacity-0" />}
        {BEHIND.map(piece)}
        <div style={{ left: `${spots.moyo.left}%`, bottom: `${spots.moyo.bottom - 1}%` }} className="absolute w-[24%] -translate-x-1/2">
          <MoyoStill pose={all ? "cheer" : "smile"} hat={all ? "flowers" : "none"} className={`w-full ${all ? "brightness-90" : ""}`} />
        </div>
        {IN_FRONT.map(piece)}
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
        <div className="space-y-1">
          <h2 id="island-heading" className="text-3xl font-bold leading-tight sm:text-4xl">
            {count === 0 ? "This island is yours to grow." : all ? "You grew all of it." : "Look what you grew."}
          </h2>
          <p className="text-base leading-relaxed">Small things add up.</p>
        </div>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(8.5rem,34%)),1fr))] gap-2">
          {growth.map((g) => {
            const row = "flex h-full min-h-16 items-center gap-2 rounded-2xl p-2 text-lg font-semibold leading-snug transition-colors duration-200";
            const picture = (
              <span className="flex h-14 w-14 shrink-0 items-center justify-center">
                <Image src={`/island/${g.piece}.webp`} alt="" width={spots[g.piece].w} height={spots[g.piece].h} unoptimized className={`${g.piece === "jar" ? "h-full w-full object-cover object-right" : "max-h-full w-auto max-w-full object-contain"} ${g.grown ? "" : "opacity-50 grayscale"}`} />
              </span>
            );
            return (
              <li key={g.piece}>
                {g.grown ? (
                  <span className={`${row} bg-white`}>
                    {picture}
                    <span className="text-balance">{g.line}</span>
                  </span>
                ) : (
                  <a href={`#toy-${g.toy}`} className={`${row} bg-white/50 text-[var(--plum-700)] hover:bg-white`}>
                    {picture}
                    <span className="text-balance">{g.line}</span>
                  </a>
                )}
              </li>
            );
          })}
        </ul>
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
