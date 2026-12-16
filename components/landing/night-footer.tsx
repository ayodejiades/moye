"use client";

import Link from "next/link";
import { useEffect, useState, type PointerEvent } from "react";
import { useAccessibility } from "@/lib/accessibility-context";
import { playNote } from "@/lib/audio";
import { MoyinStill } from "./moyin-still";
import type { Mood } from "@/components/landing/stage/rig";
import { useScene } from "./use-scene";

const loadScene = () => import("@/components/landing/stage/night").then((m) => m.createNightScene);

const LINES: Record<Mood, string> = {
  asleep: "Shh. Moyin is asleep. Tap gently.",
  awake: "Oh, hello! Shall we learn something?",
};

const LINKS = [
  { href: "/start?mode=profiles", label: "Saved Profiles" },
  { href: "/learn", label: "Skill Map" },
  { href: "/hive", label: "Moyin's Hive" },
  { href: "/grownups", label: "For Grown Ups" },
  { href: "/proof", label: "How Moye Decides" },
  { href: "/privacy", label: "What Moye Keeps" },
];

/** The end of the page is the hero's meadow after dark. The pointer carries a firefly, and it lights what it passes. */
export function NightFooter() {
  const { soundEnabled } = useAccessibility();
  const { boxRef, canvasRef, sceneRef, status } = useScene(loadScene);
  const [mood, setMood] = useState<Mood>("asleep");

  useEffect(() => {
    if (status === "live") sceneRef.current?.setMood(mood);
  }, [status, mood, sceneRef]);

  const light = (e: PointerEvent<HTMLElement>) => {
    const box = boxRef.current?.getBoundingClientRect();
    if (box) sceneRef.current?.pointer(e.clientX - box.left, e.clientY - box.top);
  };

  const tap = () => {
    setMood(mood === "asleep" ? "awake" : "asleep");
    playNote(mood === "asleep" ? 6 : 2, soundEnabled);
  };

  return (
    <footer onPointerMove={light} onPointerDown={light} className="relative text-white">
      {/* Dusk, in flat layers of hill. */}
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="block h-24 w-full bg-[var(--forest)] sm:h-40" aria-hidden="true">
        <path d="M0 70 C240 10 420 20 700 60 S1200 90 1440 30 V200 H0Z" fill="#DCCFF3" />
        <path d="M0 110 C300 130 480 50 780 90 S1260 140 1440 80 V200 H0Z" fill="#9A7FD1" />
        <path d="M0 150 C220 110 520 150 820 130 S1280 120 1440 140 V200 H0Z" fill="#4A3391" />
        <path d="M0 180 C360 150 620 190 900 170 S1300 165 1440 182 V201 H0Z" fill="#1E1440" />
      </svg>

      <div className="relative bg-[#1E1440]">
        <div ref={boxRef} aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${status === "live" ? "" : "invisible"}`} />
          {status !== "live" && <div className="absolute inset-x-0 bottom-0 h-40 rounded-[50%_50%_0_0/64px_64px_0_0] bg-[#2F5A5A]" />}
        </div>

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-4 px-6 pt-8 text-center sm:pt-10">
          <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">Tomorrow is fine too.</h2>
          <p className="max-w-xl text-base text-[var(--plum-100)] text-balance sm:text-lg">Moye is free, has no ads, and is ready whenever your child is.</p>
          <Link href="/start" data-demo="start-footer" className="btn-3d btn-3d-plum btn-3d-night min-w-40 text-base">
            Get Started
          </Link>
        </div>

        <div className="relative flex h-[500px] flex-col items-center justify-end sm:h-[540px]">
          <button
            type="button"
            onClick={tap}
            aria-label={mood === "asleep" ? "Wake Moyin up" : "Let Moyin go back to sleep"}
            className="absolute bottom-40 flex h-60 w-52 items-end justify-center rounded-3xl focus:outline-none focus-visible:ring-4 focus-visible:ring-white sm:bottom-32 sm:h-80 sm:w-72"
          >
            {status !== "live" && (
              <span data-inview="false" className="block w-full">
                <MoyinStill pose={mood === "asleep" ? "sleepy" : "cheer"} hat="beanie" className="w-full" />
              </span>
            )}
          </button>
          <p role="status" aria-live="polite" className="relative z-10 mx-4 mb-16 rounded-2xl bg-white px-6 py-3 text-center text-lg font-bold text-[var(--plum-900)] sm:mb-10">
            {LINES[mood]}
          </p>
        </div>
      </div>

      <nav aria-label="Footer" className="relative bg-[#150D30] px-6 py-6">
        <ul className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 text-sm font-semibold text-[var(--plum-100)]">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-white">
                {l.label}
              </Link>
            </li>
          ))}
          <li className="inline-flex min-h-11 items-center font-medium">&copy; 2026 Moye</li>
        </ul>
      </nav>
    </footer>
  );
}
