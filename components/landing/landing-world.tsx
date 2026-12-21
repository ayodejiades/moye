"use client";

import { createContext, useContext, useReducer, useState, type ReactNode } from "react";
import type { World } from "@/components/landing/stage";
import { growthOf, NEW_DAY, nextDay, type Day, type DayEvent } from "@/lib/landing-day";

type Page = { world: World; setWorld: (world: World) => void; day: Day; tell: (event: DayEvent) => void };
const Chosen = createContext<Page>({ world: "meadow", setWorld: () => {}, day: NEW_DAY, tell: () => {} });

/** What the whole page shares: the visitor's day so far, told by each toy, and the world picked in the hero. The whole page follows it, from morning at the top to night at the bottom. */
export const useLandingWorld = () => useContext(Chosen);

export function LandingWorld({ className, children }: { className: string; children: ReactNode }) {
  const [world, setWorld] = useState<World>("meadow");
  const [day, tell] = useReducer(nextDay, NEW_DAY);
  // Night has fallen on the island, so the sky around it turns to dusk.
  const dusk = growthOf(day).every((g) => g.grown);
  return (
    <Chosen value={{ world, setWorld, day, tell }}>
      <div data-land={world} data-dusk={dusk || undefined} className={className}>
        {children}
      </div>
    </Chosen>
  );
}
