"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { World } from "@/components/landing/stage";

const Chosen = createContext<{ world: World; setWorld: (world: World) => void }>({ world: "meadow", setWorld: () => {} });

/** The world picked in the hero. The whole page follows it, from morning at the top to night at the bottom. */
export const useLandingWorld = () => useContext(Chosen);

export function LandingWorld({ className, children }: { className: string; children: ReactNode }) {
  const [world, setWorld] = useState<World>("meadow");
  return (
    <Chosen value={{ world, setWorld }}>
      <div data-land={world} className={className}>
        {children}
      </div>
    </Chosen>
  );
}
