"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import type { World } from "@/components/landing/stage";
import { useLandingWorld } from "./landing-world";
import spots from "./stone-spots.json";

/**
 * One day, walked from the hero to Moyo's night. Every picture is a 3D scene drawn ahead of time by
 * scripts/land-stills.mjs, so the page pays for a picture and nothing else. Each one is clear at the top, where the
 * section above shows through as its sky, and fades out at the bottom into the section below. Decoration only.
 */
export type Time = "morning" | "noon" | "golden" | "sunset" | "twilight";

/** The page colour above each scene and the one below it. Set per world in app/globals.css. */
const EDGES: Record<Time, [above: string, below: string]> = {
  morning: ["var(--land-strip)", "var(--land-morning)"],
  noon: ["var(--land-morning)", "var(--land-noon)"],
  golden: ["var(--land-noon)", "var(--land-golden)"],
  sunset: ["var(--land-golden)", "var(--land-sunset)"],
  twilight: ["var(--land-sunset)", "#1E1440"],
};

/** Small things that drift while their scene is on screen: at most one to a scene, and none in space. */
const DRIFTS: Partial<Record<Time, { src: string; width: number; height: number; at: string }>> = {
  morning: { src: "/lands/butterfly.webp", width: 261, height: 190, at: "left-[58%] top-[34%] w-8 sm:w-12" },
  golden: { src: "/lands/bee.webp", width: 183, height: 177, at: "left-[34%] top-[62%] w-7 sm:left-[27%] sm:w-10" },
};

/**
 * Offline, a world that was never opened has no pictures saved. The meadow always does, and its soft edges sit on
 * any page colour, so it stands in. If even that is missing, the band stays plain, never a broken picture.
 */
function Picture({ world, name, width, height }: { world: World; name: string; width: number; height: number }) {
  const [source, setSource] = useState<World | null>(world);
  if (!source) return <div style={{ aspectRatio: `${width} / ${height}` }} />;
  return (
    <Image
      src={`/lands/${source}-${name}.webp`}
      alt=""
      width={width}
      height={height}
      unoptimized
      onError={() => setSource(source === "meadow" ? null : "meadow")}
      className="relative block h-auto w-full"
    />
  );
}

export function Scene({ time, over, world: fixed, above: sky, tucked = false }: {
  time: Time;
  over?: (shape: "wide" | "tall") => ReactNode;
  /** Pages after the landing page name their own world. */
  world?: World;
  /** The colour behind the top of the picture, when it is not the one the day gives it. */
  above?: string;
  /** Slides its clear sky up behind the card before it, so the two do not add up to a gap. */
  tucked?: boolean;
}) {
  const page = useLandingWorld();
  const world = fixed ?? page.world;
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [above, below] = EDGES[time];
  const drift = world === "space" ? undefined : DRIFTS[time];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-scene={time} data-inview={inView} aria-hidden="true" style={sky ? undefined : { backgroundColor: below }} className={`transition-colors duration-300 pointer-events-none relative w-full select-none overflow-hidden print:hidden forced-colors:hidden ${tucked ? "-mt-8 sm:-mt-16" : ""}`}>
      <div style={{ backgroundColor: sky ?? above }} className="absolute inset-x-0 top-0 h-1/2 transition-colors duration-300" />
      {sky && <div style={{ backgroundColor: below }} className="absolute inset-x-0 bottom-0 h-1/3" />}
      <div className="relative sm:hidden">
        <Picture key={world} world={world} name={`${time}-tall`} width={900} height={780} />
        {over?.("tall")}
      </div>
      {/* Never narrower than 60rem, so a tablet sees the middle of the scene and not a thin strip of it. */}
      <div className="relative left-1/2 hidden w-full min-w-[60rem] -translate-x-1/2 sm:block">
        <Picture key={world} world={world} name={`${time}-wide`} width={2400} height={800} />
        {over?.("wide")}
      </div>
      {drift && <Image src={drift.src} alt="" width={drift.width} height={drift.height} unoptimized className={`forest-hover absolute h-auto ${drift.at}`} />}
    </div>
  );
}

/**
 * The river in the reading sentence, with its five shiny stones. `shine` counts the times a child has
 * tapped one of those words above. Each tap makes the stones hop once, in turn.
 */
export function QuietRiver({ shine }: { shine: number }) {
  return (
    <Scene
      time="sunset"
      tucked
      over={(shape) =>
        spots[shape].map((s, i) => (
          <Image
            key={`${i}-${shine}`}
            src={`/lands/stone-${i + 1}.webp`}
            alt=""
            width={s.w}
            height={s.h}
            unoptimized
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.width}%`, animationDelay: `${i * 90}ms` } as CSSProperties}
            className={`absolute h-auto max-w-none ${shine ? "stone-hop" : ""}`}
          />
        ))
      }
    />
  );
}
