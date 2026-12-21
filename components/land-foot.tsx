import type { World } from "@/components/landing/stage";
import { Scene, type Time } from "@/components/landing/lands";

/**
 * The land a page stands on. The landing page is one day from morning to night, and every other page has its hour:
 * morning to begin, noon to learn, a golden afternoon for grown ups, sunset for the reading pages, night when done.
 */
export function LandFoot({ time, world = "meadow", className = "" }: { time: Time; world?: World; className?: string }) {
  return (
    <div data-land={world} className={`mt-auto w-full pt-3 print:hidden ${className}`}>
      <Scene time={time} world={world} above="transparent" />
    </div>
  );
}
