"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { countingSteps, tokenFor, type Picture } from "@/lib/counters";

const NAMES = { coin: "coins", "fossil-stone": "fossil stones", acorn: "acorns", star: "stars" } as const;
const SHAPE_WORDS = { sides: "sides", corners: "corners" } as const;

function Tag({ children }: { children: ReactNode }) {
  return <span className="absolute left-1/2 top-1/2 flex h-7 min-w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-md bg-[var(--plum-900)] px-1 text-base font-bold leading-none whitespace-nowrap text-white">{children}</span>;
}

const Art = ({ name, tall = false }: { name: string; tall?: boolean }) => (
  <Image src={`/counters/${name}.webp`} alt="" width={tall ? 100 : 130} height={tall ? 720 : 130} unoptimized draggable={false} className="h-full w-full object-contain" />
);

/**
 * The question as things to count. The whole tray is one big button, so a small hand cannot miss: every tap marks the
 * next thing and says its number. Counting is the child's own working, so it is never scored and never marked as help.
 */
export function CountingTray({ picture, theme, tier, solved = false }: { picture: Picture; theme: string; tier: number; /** In a worked example it is already counted and takes no taps. */ solved?: boolean }) {
  // New ideas come with their picture. Once a child knows them, it waits behind a button.
  const steps = countingSteps(picture);
  /** How many are counted, or null while the picture is still put away. */
  const [lit, setLit] = useState<number | null>(solved ? steps.length : tier === 1 ? 0 : null);
  const token = picture.kind === "join" || picture.kind === "take" ? tokenFor(picture.token, theme) : null;
  const things = token ? NAMES[token] : picture.kind === "shape" ? SHAPE_WORDS[picture.count] : "blocks";

  if (lit === null) {
    return (
      <button type="button" data-demo="count-open" onClick={() => setLit(0)} className="btn-3d btn-3d-card btn-3d-header self-start">
        {picture.kind === "shape" ? "Show me the shape" : `Show me with ${things}`}
      </button>
    );
  }

  const cell = (i: number, kind: string, faded = false) => (
    <span key={i} data-counter className={`relative h-8 w-8 sm:h-12 sm:w-12 ${faded ? "opacity-30 grayscale" : ""}`}>
      <Art name={kind} />
      {!faded && i < lit && <Tag>{steps[i]}</Tag>}
    </span>
  );
  /** Rows of five, so a group can be seen at a glance as well as counted. */
  const group = (from: number, count: number, kind: string, faded = 0) => (
    <span className="grid gap-1 rounded-2xl bg-white p-2" style={{ gridTemplateColumns: `repeat(${Math.min(5, count)}, auto)` }}>
      {Array.from({ length: count }, (_, i) => cell(from + i, kind, i >= count - faded))}
    </span>
  );

  const total = steps.length;
  const said = lit === 0 ? null : steps[lit - 1];
  const drawing = (
    <span aria-hidden="true" className="flex flex-wrap items-end justify-center gap-3">
      {picture.kind === "join" && (
        <>
          {group(0, picture.groups[0], token!)}
          {group(picture.groups[0], picture.groups[1], token!)}
        </>
      )}
      {picture.kind === "take" && group(0, picture.start, token!, picture.gone)}
      {picture.kind === "tens" && (
        <>
          <span className="flex flex-wrap justify-center gap-1 rounded-2xl bg-white p-2">
            {Array.from({ length: picture.tens }, (_, i) => (
              <span key={i} data-counter className="relative h-40 w-7">
                <Art name="rod" tall />
                {i < lit && <Tag>{steps[i]}</Tag>}
              </span>
            ))}
          </span>
          {picture.ones > 0 && (
            <span className="grid grid-cols-3 gap-1 rounded-2xl bg-white p-2">
              {Array.from({ length: picture.ones }, (_, i) => (
                <span key={i} data-counter className="relative h-8 w-8">
                  <Art name="block" />
                  {picture.tens + i < lit && <Tag>{steps[picture.tens + i]}</Tag>}
                </span>
              ))}
            </span>
          )}
        </>
      )}
      {picture.kind === "shape" && <ShapeDrawing points={picture.points} count={picture.count} lit={lit} />}
    </span>
  );
  if (solved) return <div className="counting-tray rounded-3xl bg-[var(--plum-100)] p-3">{drawing}</div>;
  return (
    <button
      type="button"
      data-demo="counting-tray"
      onClick={() => setLit(lit === total ? 0 : lit + 1)}
      aria-label={lit === total ? `${said} ${things} counted. Start counting again` : `Count the ${things}`}
      className="counting-tray flex w-full flex-col items-center gap-3 rounded-3xl p-3 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--plum-700)]"
    >
      {drawing}
      <span role="status" className="text-lg font-semibold text-[var(--plum-900)]">
        {said === null ? (picture.kind === "take" ? `The pale ${things} are gone. Tap to count the rest.` : "Tap to count.") : lit === total ? `${said}. That is all of them.` : said}
      </span>
    </button>
  );
}

function ShapeDrawing({ points, count, lit }: { points: readonly (readonly [number, number])[]; count: "sides" | "corners"; lit: number }) {
  const marks = points.map(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return count === "corners" ? { x, y } : { x: (x + nx) / 2, y: (y + ny) / 2 };
  });
  return (
    <svg viewBox="-12 -12 124 124" className="h-52 w-52 rounded-2xl bg-white">
      <polygon points={points.map((p) => p.join(",")).join(" ")} fill="#E3D8F8" stroke="var(--plum-500)" strokeWidth="5" strokeLinejoin="round" />
      {count === "sides" &&
        points.slice(0, lit).map(([x, y], i) => {
          const [nx, ny] = points[(i + 1) % points.length];
          return <line key={i} x1={x} y1={y} x2={nx} y2={ny} stroke="var(--teal-700)" strokeWidth="7" strokeLinecap="round" />;
        })}
      {marks.slice(0, lit).map((m, i) => (
        <g key={i} data-counter>
          <rect x={m.x - 8} y={m.y - 8} width="16" height="16" rx="4" fill="var(--plum-900)" />
          <text x={m.x} y={m.y + 3.8} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}
