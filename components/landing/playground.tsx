import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { NoiseToy } from "./noise-toy";
import { Glade } from "./forest";
import { ClimbToy } from "./climb-toy";
import { JarToy } from "./jar-toy";
import { ReadingToy } from "./reading-toy";

const ROW = "mx-auto grid max-w-6xl gap-6 px-4 pt-6 sm:px-6";

/** Four things Moye does. Each is one idea with one gesture, and runs the app's own rules. */
export function Playground() {
  return (
    <section aria-label="Try Moye" className="bg-[var(--forest)]">
      <Glade kind="edge" />

      <div className={`${ROW} lg:grid-cols-12`}>
        <Reveal className="min-w-0 lg:col-span-7">
          <NoiseToy />
        </Reveal>
        <Reveal index={1} className="min-w-0 lg:col-span-5">
          <JarToy />
        </Reveal>
      </div>

      <Glade kind="left" />

      <div className={ROW}>
        <Reveal className="min-w-0">
          <ClimbToy />
        </Reveal>
      </div>

      <Glade kind="right" />

      <div className={ROW}>
        <Reveal className="min-w-0">
          <ReadingToy />
        </Reveal>
        <Reveal className="min-w-0">
          <p className="pt-8 text-center text-lg text-[var(--fg-muted)]">
            See what a weekly report could look like.{" "}
            <Link href="/grownups" className="inline-flex min-h-11 items-center font-semibold text-[var(--plum-700)] underline underline-offset-4">
              View a sample report
            </Link>
          </p>
          <div aria-hidden="true" className="landing-edge" data-land="desk" />
        </Reveal>
      </div>

      <Glade kind="end" />
    </section>
  );
}
