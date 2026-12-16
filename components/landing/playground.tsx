import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { NoiseToy } from "./noise-toy";
import { ClimbToy } from "./climb-toy";
import { JarToy } from "./jar-toy";
import { ReadingToy } from "./reading-toy";

/** Four things Moye does. Each is one idea with one gesture, and runs the app's own rules. */
export function Playground() {
  return (
    <section aria-label="Try Moye" className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 py-16 sm:py-24 lg:grid-cols-12">
      <Reveal className="lg:col-span-7">
        <NoiseToy />
      </Reveal>
      <Reveal index={1} className="lg:col-span-5">
        <JarToy />
      </Reveal>
      <Reveal className="lg:col-span-12">
        <ClimbToy />
      </Reveal>
      <Reveal className="lg:col-span-12">
        <ReadingToy />
      </Reveal>
      <Reveal className="lg:col-span-12">
        <p className="pt-8 text-center text-lg text-[var(--fg-muted)]">
          Parents and teachers get a weekly report in plain words.{" "}
          <Link href="/grownups" className="inline-flex min-h-11 items-center font-semibold text-[var(--plum-700)] underline underline-offset-4">
            See one
          </Link>
        </p>
      </Reveal>
    </section>
  );
}
