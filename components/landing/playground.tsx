import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { NoiseToy } from "./noise-toy";
import { ClimbToy } from "./climb-toy";
import { JarToy } from "./jar-toy";
import { Scene } from "./lands";
import { Riverside } from "./riverside";

const ROW = "mx-auto grid max-w-6xl gap-6 px-4 py-4 sm:px-6 sm:py-6";
const LAND = "transition-colors duration-300";

/**
 * Four things Moye does. Each is one idea with one gesture, and runs the app's own rules.
 * They stand along one day: morning among the trees, noon by the water, a golden afternoon, then sunset on a river.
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

      <Scene time="noon" />

      <div className={`bg-[var(--land-noon)] ${LAND}`}>
        <div className={ROW}>
          <Reveal className="min-w-0">
            <ClimbToy />
          </Reveal>
        </div>
      </div>

      <Scene time="golden" />

      <Riverside className={ROW} />

      <div className={`bg-[var(--land-sunset)] ${LAND}`}>
        <Reveal className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
          <p className="text-center text-lg text-[var(--plum-900)]">
            See what a weekly report could look like.{" "}
            <Link href="/grownups?example=1" className="inline-flex min-h-11 items-center font-semibold text-[var(--plum-700)] underline underline-offset-4">
              View a sample report
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
