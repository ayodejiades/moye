import type { CSSProperties } from "react";
import Image from "next/image";

/**
 * The hero's forest, carried down the page. Every picture is a photograph of the same 3D model
 * the hero draws (scripts/forest-stills.mjs), so the page below costs no second WebGL scene.
 * All of it is decoration: hidden from screen readers, never in the way of a tap.
 */
const PIECES = {
  "tree-deep": [340, 441],
  "tree-pale": [340, 441],
  bush: [260, 156],
  toadstools: [261, 179],
  flowers: [261, 187],
  tuft: [261, 113],
  bee: [215, 234],
} as const;

type Prop = {
  piece: keyof typeof PIECES;
  /** Where it stands, and how wide it is. Tailwind classes. */
  at: string;
  /** Seconds to start into the loop, so neighbours never move in step. */
  delay?: number;
};

function Piece({ piece, at, delay = 0 }: Prop) {
  const [width, height] = PIECES[piece];
  const motion = piece === "bee" ? "forest-hover" : piece === "toadstools" ? "" : "forest-sway";
  return (
    <Image
      src={`/forest/${piece}.webp`}
      alt=""
      width={width}
      height={height}
      unoptimized
      style={{ "--d": `${-delay}s` } as CSSProperties}
      className={`absolute h-auto max-w-none ${motion} ${at}`}
    />
  );
}

const GLADES: Record<"edge" | "left" | "right" | "end", Prop[]> = {
  // Where the hero's grass ends and the woods begin.
  edge: [
    { piece: "tree-pale", at: "bottom-4 -left-6 w-24 sm:left-[4%] sm:w-36" },
    { piece: "bush", at: "bottom-2 left-[14%] w-20 sm:left-[15%] sm:w-32", delay: 2 },
    { piece: "flowers", at: "bottom-6 left-[42%] w-14 sm:w-20", delay: 4 },
    { piece: "bee", at: "top-6 left-[58%] w-10 sm:w-14", delay: 1 },
    { piece: "toadstools", at: "bottom-3 right-[22%] w-16 sm:w-24" },
    { piece: "tree-deep", at: "bottom-4 -right-6 w-28 sm:right-[5%] sm:w-40", delay: 3 },
  ],
  left: [
    { piece: "tree-deep", at: "bottom-4 left-[3%] w-24 sm:w-36", delay: 1 },
    { piece: "toadstools", at: "bottom-2 left-[24%] w-16 sm:left-[17%] sm:w-24" },
    { piece: "tuft", at: "bottom-4 left-[46%] w-16 sm:w-24", delay: 3 },
    { piece: "bee", at: "top-4 right-[30%] w-10 sm:w-14", delay: 2 },
    { piece: "flowers", at: "bottom-6 right-[8%] w-16 sm:w-24", delay: 5 },
  ],
  right: [
    { piece: "bush", at: "bottom-4 left-[6%] w-24 sm:w-36", delay: 4 },
    { piece: "bee", at: "top-4 left-[28%] w-10 sm:w-14", delay: 3 },
    { piece: "tuft", at: "bottom-3 left-[52%] w-16 sm:w-24", delay: 1 },
    { piece: "flowers", at: "bottom-5 right-[26%] w-14 sm:w-20", delay: 2 },
    { piece: "tree-pale", at: "bottom-4 right-[4%] w-24 sm:w-36", delay: 5 },
  ],
  end: [
    { piece: "tree-pale", at: "bottom-6 left-[2%] w-20 sm:w-32", delay: 2 },
    { piece: "toadstools", at: "bottom-3 left-[18%] w-16 sm:w-24" },
    { piece: "flowers", at: "bottom-2 left-[47%] w-14 sm:w-20" },
    { piece: "bush", at: "bottom-4 right-[18%] w-20 sm:w-32", delay: 3 },
    { piece: "tree-deep", at: "bottom-6 right-[1%] w-20 sm:w-32", delay: 4 },
  ],
};

/** Far trees, small and faded, so the wood has a back as well as a front. Positions in % across. */
const FAR = {
  edge: [20, 28, 33, 68, 74, 90],
  left: [12, 30, 36, 63, 78, 84],
  right: [2, 19, 38, 44, 66, 86],
  end: [13, 27, 34, 61, 70, 90],
};

/** On a wide screen the cards leave bare margins, so the wood grows up both sides of them too. Put inside a relative row. */
export function Sides({ flip = false }: { flip?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden min-[1380px]:block">
      {/* Trees stand on a mound at the foot of each row. Only bees hang higher up, since only they can. */}
      <span className="absolute -bottom-2 -left-28 h-5 w-36 rounded-[50%] bg-[#C4E7C3]" />
      <span className="absolute -bottom-2 -right-28 h-5 w-36 rounded-[50%] bg-[#C4E7C3]" />
      <Piece piece={flip ? "tree-deep" : "tree-pale"} at="bottom-0 -left-24 w-28" delay={2} />
      <Piece piece={flip ? "tree-pale" : "tree-deep"} at="bottom-0 -right-24 w-28" delay={5} />
      <Piece piece="bee" at={flip ? "top-[20%] -right-20 w-12" : "top-[30%] -left-20 w-12"} delay={3} />
    </div>
  );
}

/** A strip of woodland between two parts of the page: a ridge of darker green with things growing on it. */
export function Glade({ kind }: { kind: keyof typeof GLADES }) {
  return (
    <div aria-hidden="true" className="forest-glade pointer-events-none relative h-44 w-full overflow-hidden sm:h-56">
      <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-20 w-full">
        <path d="M0 42 C220 4 430 20 700 40 S1200 52 1440 18 V74 C1180 100 920 70 660 82 S200 100 0 78Z" fill="#C4E7C3" />
        <path d="M0 66 C260 44 520 76 800 62 S1220 48 1440 60 V82 C1160 96 900 84 640 92 S220 82 0 90Z" fill="#B4DFB6" />
      </svg>
      {FAR[kind].map((left, i) => (
        <Image
          key={left}
          src="/forest/tree-pale.webp"
          alt=""
          width={340}
          height={441}
          unoptimized
          style={{ left: `${left}%` }}
          className={`absolute h-auto max-w-none opacity-40 ${i % 3 === 1 ? "bottom-12 w-14 sm:w-24" : "bottom-11 w-10 sm:w-16"} ${i % 2 ? "hidden sm:block" : ""}`}
        />
      ))}
      {GLADES[kind].map((p, i) => (
        <Piece key={i} {...p} />
      ))}
    </div>
  );
}
