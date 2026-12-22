import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { NoiseToy } from "./noise-toy";
import { Island } from "./island";
import { ClimbToy } from "./climb-toy";
import { JarToy } from "./jar-toy";
import { Scene } from "./lands";
import { Riverside } from "./riverside";

// The cards sit up into the faded foot of the picture above them, and stand in front of the clear sky of the one below.
const ROW = "relative z-10 mx-auto -mt-8 grid max-w-6xl gap-4 px-4 sm:-mt-16 sm:px-6";
const LAND = "flow-root transition-colors duration-300";

/**
 * Four things Moye does. Each is one idea with one gesture, and runs the app's own rules.
 * They stand along one day: morning among the trees, noon by the water, a golden afternoon, then sunset on a river.
 * What the visitor did in each one grows on the island at the end.
 */
export function Playground() {
  return (
    <section aria-label="Try Moye">
      <Scene time="morning" />

      <div className={`bg-[var(--land-morning)] ${LAND}`}>
        <div className={`${ROW} lg:grid-cols-12`}>
          <Reveal className="min-w-0 lg:col-span-7">
            <NoiseToy />
          </Reveal>
          <Reveal index={1} className="min-w-0 lg:col-span-5">
            <JarToy />
          </Reveal>
        </div>
      </div>

      <Scene time="noon" tucked />

      <div className={`bg-[var(--land-noon)] ${LAND}`}>
        <div className={ROW}>
          <Reveal className="min-w-0">
            <ClimbToy />
          </Reveal>
        </div>
      </div>

      <Scene time="golden" tucked />

      <Riverside className={ROW} />

      <div className={`bg-[var(--land-sunset)] ${LAND}`}>
        <Island />
        <Reveal className="relative z-10 mx-auto max-w-6xl px-4 pt-3 sm:px-6 lg:pt-0">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-center">
            <p className="text-lg text-[var(--plum-900)]">See what a weekly report could look like.</p>
            <Link href="/grownups?example=1" className="btn-3d btn-3d-card text-base">
              View a sample report
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
