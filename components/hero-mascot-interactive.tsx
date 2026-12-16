"use client";

import { useCallback, useEffect, useReducer, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { MoyinStill } from "@/components/landing/moyin-still";
import { useAccessibility } from "@/lib/accessibility-context";
import { playNote } from "@/lib/audio";
import { retainUtterance } from "@/lib/multilingual-voice";
import { BeeIcon, DinosaurIcon, DinoShapesIcon, RocketIcon, SpeakerIcon, StarIcon } from "@/components/ui/svg-icons";
import { canRun3D } from "@/components/landing/can-run-3d";
import type { Hat, MoyinStage, World, Zone } from "@/components/landing/stage";

const WORDS = ["One", "Two", "Three", "Four", "Five"];

const WORLDS: { id: World; label: string; one: string; many: string; Icon: typeof BeeIcon; Item: typeof BeeIcon }[] = [
  { id: "meadow", label: "Meadow", one: "bee", many: "bees", Icon: BeeIcon, Item: BeeIcon },
  { id: "dinosaurs", label: "Dinosaurs", one: "egg", many: "eggs", Icon: DinosaurIcon, Item: DinoShapesIcon },
  { id: "space", label: "Space", one: "star", many: "stars", Icon: RocketIcon, Item: StarIcon },
];

/** Counting to five wins the next one, so there is nothing to choose and no extra button. */
const PRIZES: { hat: Hat; line: string }[] = [
  { hat: "flowers", line: "a flower crown" },
  { hat: "wizard", line: "a wizard hat" },
  { hat: "beanie", line: "a warm beanie" },
  { hat: "crown", line: "a golden crown" },
];

/** The stage is in exactly one of these. "drawn" is the flat Moyin, for phones that cannot run 3D. */
type StageStatus = "loading" | "live" | "drawn";

/** The game is in exactly one of these. Everything on screen is worked out from it. */
type Game =
  | { phase: "counting"; tapped: number[]; wins: number }
  | { phase: "won"; tapped: number[]; wins: number };

type GameEvent = { type: "count"; item: number } | { type: "again" };

function play(game: Game, event: GameEvent): Game {
  if (event.type === "again") return { phase: "counting", tapped: [], wins: game.wins };
  if (game.phase === "won" || game.tapped.includes(event.item)) return game;
  const tapped = [...game.tapped, event.item];
  return tapped.length === 5 ? { phase: "won", tapped, wins: game.wins + 1 } : { phase: "counting", tapped, wins: game.wins };
}

const ZONE_LINES: Record<Zone, string[]> = {
  nose: ["Boop! You found my nose.", "Achoo! That tickles."],
  ear: ["Wiggle wiggle. I heard that!", "My ears say hello."],
  tummy: ["Hee hee! That is my tummy.", "Careful, I am full of honey."],
  head: ["Hi! I'm Moyin the honey badger.", "Take all the time you need. I'm in no hurry."],
  foot: ["Hop! My feet are ticklish.", "Boing!"],
};
const KEYBOARD_ZONES: Zone[] = ["head", "nose", "ear", "tummy", "foot"];

/** Where things sit, in CSS pixels. `ground` must match the h-[330px] sm:h-[420px] play area. Measured from the point between Moyin's feet. */
function layoutFor(width: number) {
  if (width < 640) {
    const x = Math.min(width / 2 - 42, 190);
    return {
      ground: 330,
      scale: 66,
      target: 76,
      spots: [[-x, -225], [-x, -85], [x, -245], [x, -138], [x, -38]],
    };
  }
  return {
    ground: 420,
    scale: 84,
    target: 92,
    spots: [[-230, -305], [-345, -115], [235, -315], [365, -205], [275, -60]],
  };
}

export function HeroMascotInteractive({ children }: { children: ReactNode }) {
  const { soundEnabled, setSoundEnabled, speechSpeed, reducedMotion } = useAccessibility();
  const [world, setWorld] = useState<World>("meadow");
  const [game, send] = useReducer(play, { phase: "counting", tapped: [], wins: 0 });
  const [line, setLine] = useState<string | null>(null);
  const [inView, setInView] = useState(true);
  const [status, setStatus] = useState<StageStatus>("loading");
  // null until measured. Sizes that matter before then are in CSS, so nothing jumps as the page loads.
  const [width, setWidth] = useState<number | null>(null);

  const rootRef = useRef<HTMLElement>(null);
  const playRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<MoyinStage | null>(null);
  const drag = useRef<{ x: number; moved: number } | null>(null);
  const taps = useRef(0);
  const nudges = useRef(0);

  const layout = layoutFor(width ?? 1280);
  const current = WORLDS.find((w) => w.id === world) ?? WORLDS[0];
  const ready = status === "live";
  const hat: Hat = game.wins > 0 ? PRIZES[(game.wins - 1) % PRIZES.length].hat : "none";

  const say = useCallback(
    (text: string) => {
      setLine(text);
      if (!soundEnabled || !("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        retainUtterance(utterance);
        utterance.rate = speechSpeed;
        window.speechSynthesis.speak(utterance);
      } catch {
        // The words are on screen, so a missing voice costs nothing.
      }
    },
    [soundEnabled, speechSpeed],
  );

  // Stop speech when the visitor leaves the page.
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  // Load the 3D stage once the page is idle. If it cannot load, the drawn Moyin stays and every button still works.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!canRun3D()) return; // "loading" already shows the drawn Moyin.
    let gone = false;
    const start = async () => {
      try {
        const { createMoyinStage } = await import("@/components/landing/stage");
        if (gone) return;
        stage.current = createMoyinStage(canvas, "meadow", () => setStatus("drawn"));
        setStatus("live");
      } catch {
        setStatus("drawn");
      }
    };
    const idle = "requestIdleCallback" in window;
    const id = idle ? window.requestIdleCallback(start, { timeout: 1200 }) : 0;
    if (!idle) void start();
    return () => {
      gone = true;
      if (idle) window.cancelIdleCallback(id);
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  // Match the stage to the page, and again whenever the page changes size.
  useEffect(() => {
    const el = rootRef.current;
    const play = playRef.current;
    if (!el || !play) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const l = layoutFor(w);
      setWidth(w);
      stage.current?.setLayout({
        width: w,
        height: h,
        feetX: w / 2,
        feetY: play.offsetTop + l.ground,
        scale: l.scale,
        items: l.spots.map(([x, y]) => ({ x: w / 2 + x, y: play.offsetTop + l.ground + y })),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready]);

  // Calm Motion and the system setting both stop the loop.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => stage.current?.setCalm(reducedMotion || query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [reducedMotion, ready]);

  // Draw nothing while the hero is off screen or the tab is hidden.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    let seen = true;
    const apply = () => {
      setInView(seen);
      stage.current?.setActive(seen && !document.hidden);
    };
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      apply();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", apply);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", apply);
    };
  }, [ready]);

  // A quiet hint after seven seconds without a tap, three times at most, then Moyin leaves the child alone.
  useEffect(() => {
    if (!ready || game.phase === "won") return;
    const next = [0, 1, 2, 3, 4].find((i) => !game.tapped.includes(i)) ?? 0;
    const id = window.setInterval(() => {
      if (nudges.current >= 3) return;
      nudges.current += 1;
      stage.current?.nudgeItem(next);
    }, 7000);
    return () => window.clearInterval(id);
  }, [ready, game]);

  // After a win the next round sets itself up. Changing world in between cancels the wait.
  useEffect(() => {
    if (game.phase !== "won") return;
    const id = window.setTimeout(() => {
      stage.current?.resetItems();
      send({ type: "again" });
      setLine(`Five more ${current.many} for another hat?`);
    }, 5000);
    return () => window.clearTimeout(id);
  }, [game, current.many]);

  const lookAt = (e: PointerEvent<HTMLElement>) => {
    const box = rootRef.current?.getBoundingClientRect();
    if (!box || drag.current) return;
    stage.current?.look((e.clientX - box.left - box.width / 2) / 420, (e.clientY - box.top - box.height * 0.55) / 320);
  };

  const react = (zone: Zone) => {
    const lines = ZONE_LINES[zone];
    say(lines[taps.current % lines.length]);
    taps.current += 1;
    playNote(zone === "nose" ? 7 : zone === "ear" ? 5 : 2, soundEnabled);
    stage.current?.react(zone);
  };

  const onMoyinUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    stage.current?.release();
    if (!d) return;
    if (d.moved > 8) {
      say("Whee! Round I go.");
      return;
    }
    const box = rootRef.current?.getBoundingClientRect();
    react(box && stage.current ? stage.current.zoneAt(e.clientX - box.left, e.clientY - box.top) : "head");
  };

  const count = (i: number) => {
    const next = play(game, { type: "count", item: i });
    if (next === game) return;
    send({ type: "count", item: i });
    stage.current?.countItem(i);
    playNote(next.tapped.length - 1, soundEnabled);
    if (next.phase === "won") {
      const prize = PRIZES[(next.wins - 1) % PRIZES.length];
      stage.current?.celebrate();
      stage.current?.setHat(prize.hat);
      say(`Five ${current.many}! You won me ${prize.line}.`);
    } else {
      say(`${WORDS[next.tapped.length - 1]}!`);
    }
  };

  const pickWorld = (next: (typeof WORLDS)[number]) => {
    if (next.id === world) return;
    setWorld(next.id);
    send({ type: "again" });
    stage.current?.setWorld(next.id);
    playNote(WORLDS.indexOf(next) * 2, soundEnabled);
    say(`Can you find five ${next.many}?`);
  };

  return (
    <section ref={rootRef} data-world={world} data-inview={inView ? "true" : "false"} onPointerMove={lookAt} className="hero-world relative overflow-hidden pt-8 sm:pt-10">
      {/* Behind the words too, so the sky runs up past them. */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full pointer-events-none transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}
      />
      {children}

      <div
        ref={playRef}
        style={{ "--i": 3 } as CSSProperties}
        className="hero-enter relative w-full select-none"
      >
        {/* The hill, drawn in CSS until the 3D hill covers it. */}
        {!ready && (
          <div
            aria-hidden="true"
            className="absolute top-[306px] sm:top-[396px] left-0 right-0 bottom-0 bg-[var(--hero-ground)] rounded-[50%_50%_0_0/64px_64px_0_0]"
          />
        )}

        <div className="relative h-[330px] sm:h-[420px]">
          <button
            type="button"
            aria-label="Play with Moyin. Tap to tickle, drag to spin."
            onPointerDown={(e) => {
              drag.current = { x: e.clientX, moved: 0 };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              const dx = e.clientX - d.x;
              d.x = e.clientX;
              d.moved += Math.abs(dx);
              if (d.moved > 8) stage.current?.spin(dx);
            }}
            onPointerUp={onMoyinUp}
            onPointerCancel={() => {
              drag.current = null;
              stage.current?.release();
            }}
            onClick={(e) => {
              // detail is 0 for Enter, Space and screen readers. Pointer taps were handled above.
              if (e.detail === 0) react(KEYBOARD_ZONES[taps.current % KEYBOARD_ZONES.length]);
            }}
            className="h-[250px] w-[200px] sm:h-[320px] sm:w-[280px] absolute bottom-0 left-1/2 -translate-x-1/2 flex items-end justify-center cursor-grab active:cursor-grabbing touch-pan-y rounded-3xl focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--plum-700)]"
          >
            {!ready && <MoyinStill eager pose={game.phase === "won" ? "cheer" : "smile"} hat={hat} className="w-[253px] max-w-none shrink-0 sm:w-[335px]" />}
          </button>

          {width !== null && layout.spots.map(([x, y], i) => {
            const order = game.tapped.indexOf(i);
            const isCounted = order >= 0;
            return (
              <button
                key={i}
                type="button"
                data-count-item={i}
                onClick={() => count(i)}
                aria-label={isCounted ? `${current.one} counted, number ${order + 1}` : `Count this ${current.one}`}
                style={{
                  width: layout.target,
                  height: layout.target,
                  left: `calc(50% + ${x - layout.target / 2}px)`,
                  top: layout.ground + y - layout.target / 2,
                }}
                className="absolute z-10 flex items-center justify-center rounded-3xl focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--plum-700)]"
              >
                {!ready && <current.Item size={52} />}
                {isCounted && (
                  <span className={`pop-in absolute -top-1 ${x < 0 ? "-right-1" : "-left-1"} flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--plum-900)] bg-white text-2xl font-bold leading-none text-[var(--plum-900)]`}>
                    {order + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative z-10 mx-auto flex max-w-md flex-col items-center gap-4 px-4 pt-6 pb-10">
          <div className="flex min-h-16 w-full items-center gap-2 rounded-2xl bg-white py-2 pl-6 pr-2 shadow-[0_4px_0_rgba(42,27,77,0.16)]">
            <p
              key={line ?? "hint"}
              role="status"
              aria-live="polite"
              className="duo-speech-bubble flex-1 text-lg font-bold leading-snug text-[var(--plum-900)]"
            >
              {line ?? "Find five bees to win me a hat."}
            </p>
            {/* Sound is off until it is asked for. */}
            <button
              type="button"
              data-demo="sound-toggle"
              onClick={() => setSoundEnabled(!soundEnabled)}
              aria-pressed={soundEnabled}
              aria-label="Sound"
              title={soundEnabled ? "Sound on" : "Sound off"}
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${soundEnabled ? "bg-[var(--plum-700)] text-white" : "bg-[var(--plum-100)] text-[var(--plum-900)]"}`}
            >
              {soundEnabled ? (
                <SpeakerIcon size={22} />
              ) : (
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" fill="currentColor" />
                  <path d="M16.5 9.5l5 5M21.5 9.5l-5 5" />
                </svg>
              )}
            </button>
          </div>

          <div role="group" aria-label="Pick a world" className="flex gap-3">
            {WORLDS.map((w) => (
              <button
                key={w.id}
                type="button"
                aria-pressed={world === w.id}
                onClick={() => pickWorld(w)}
                className={`flex min-h-20 w-24 flex-col items-center justify-center gap-1 rounded-2xl text-sm font-semibold text-[var(--plum-900)] transition-transform duration-200 active:translate-y-1 ${world === w.id ? "bg-white" : "bg-[rgba(255,255,255,0.55)] hover:bg-white"}`}
              >
                <w.Icon size={36} />
                <span>{w.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* The page's own meadow rises over the hero, so every world meets the woods as one land meets the next. */}
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="pointer-events-none relative block h-8 w-full sm:h-12" aria-hidden="true">
        <path d="M0 38 C240 6 480 6 720 28 S1200 58 1440 18 V61 H0Z" fill="var(--meadow)" />
      </svg>
    </section>
  );
}
