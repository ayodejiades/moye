/**
 * Evening, between the forest and Moyo's night. The same green hills, each one nearer and darker,
 * from grass to teal to the colour of the night sky below. Decoration only, and it never moves.
 */
interface Ridge {
  fill: string;
  /** Height of the hill's middle, in % from the top. */
  y: number;
  /** How far it rises and falls, and where its wave starts. */
  swell: number;
  phase: number;
  /** Width of its trees in px on a wide screen. Nearer trees are bigger. */
  tree: number;
  /** Where they stand, in % across. Every second one is left out on a phone. */
  at: number[];
}

const RIDGES: Ridge[] = [
  // The colour of the last meadow, and tucked under it, so the two are one hill.
  { fill: "#B4DFB6", y: 6, swell: 2, phase: 0.4, tree: 0, at: [] },
  { fill: "#8ECBA3", y: 27, swell: 5, phase: 2.6, tree: 46, at: [9, 14, 63, 68, 91] },
  { fill: "#5FAA92", y: 41, swell: 5, phase: 5.1, tree: 62, at: [4, 27, 33, 54, 79, 85] },
  { fill: "#3F8086", y: 55, swell: 6, phase: 1.3, tree: 80, at: [16, 45, 72, 95] },
  { fill: "#345B7A", y: 69, swell: 5, phase: 3.9, tree: 100, at: [7, 36, 61, 88] },
  { fill: "#2B3661", y: 83, swell: 5, phase: 0.2, tree: 124, at: [22, 50, 77] },
  // The night sky's own colour, so there is no line where the footer starts.
  { fill: "#1E1440", y: 95, swell: 3, phase: 2.2, tree: 0, at: [] },
];

/** Two waves of different lengths, so no two hills run side by side. */
const heightAt = (r: Ridge, x: number) =>
  Number((r.y + r.swell * (0.7 * Math.sin(x * 0.055 + r.phase) + 0.3 * Math.sin(x * 0.13 + r.phase * 2))).toFixed(2));

const STEPS = Array.from({ length: 51 }, (_, i) => i * 2);
const hill = (r: Ridge) => `M0 101 ${STEPS.map((x) => `L${x} ${heightAt(r, x)}`).join(" ")} L100 101Z`;

export function Dusk() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-72 -mt-12 overflow-hidden sm:h-96">
      {RIDGES.map((r) => (
        <div key={r.fill} className="absolute inset-0">
          {r.at.map((x, i) => (
            <svg
              key={x}
              viewBox="0 0 100 130"
              fill={r.fill}
              style={{ left: `${x}%`, top: `${heightAt(r, x) + 1}%`, width: `clamp(${r.tree * 0.6}px, ${r.tree / 12}vw, ${r.tree}px)` }}
              className={`absolute -translate-x-1/2 -translate-y-full ${i % 2 ? "hidden sm:block" : ""}`}
            >
              <path d="M45 70 H55 L58 130 H42Z" />
              <circle cx="50" cy="32" r="30" />
              <circle cx="25" cy="54" r="23" />
              <circle cx="75" cy="53" r="24" />
              <circle cx="50" cy="60" r="24" />
            </svg>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d={hill(r)} fill={r.fill} />
          </svg>
        </div>
      ))}
    </div>
  );
}
