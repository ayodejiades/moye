/**
 * The picture that goes with a number question, so a child can count what the words describe. Every entry holds the
 * same amounts as its question. tests/counters.test.mjs checks each one against the bank's own right answer.
 * No entry means no picture: the picture would give the answer away, or there is nothing to count.
 */
export type Token = "coin" | "fossil-stone" | "acorn" | "star";
export type Picture =
  | { kind: "join"; token: Token | "theme"; groups: readonly [number, number] }
  | { kind: "take"; token: Token | "theme"; start: number; gone: number }
  | { kind: "tens"; tens: number; ones: number }
  | { kind: "shape"; points: readonly (readonly [number, number])[]; count: "sides" | "corners" };

const join = (a: number, b: number): Picture => ({ kind: "join", token: "theme", groups: [a, b] });
const pay = (a: number, b: number): Picture => ({ kind: "join", token: "coin", groups: [a, b] });
const change = (start: number, gone: number): Picture => ({ kind: "take", token: "coin", start, gone });
const lose = (start: number, gone: number): Picture => ({ kind: "take", token: "theme", start, gone });
const tens = (t: number, o: number): Picture => ({ kind: "tens", tens: t, ones: o });
const shape = (points: [number, number][], count: "sides" | "corners"): Picture => ({ kind: "shape", points, count });
/** Points of an even sided shape in a 100 by 100 box, sitting flat on its base. */
const even = (n: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 2 + Math.PI / n + (i * 2 * Math.PI) / n;
    return [+(50 + 42 * Math.cos(a)).toFixed(2), +(50 + 42 * Math.sin(a)).toFixed(2)];
  });
const TRIANGLE: [number, number][] = [[10, 86], [50, 14], [90, 86]];
const SQUARE: [number, number][] = [[16, 84], [16, 16], [84, 16], [84, 84]];
const DOOR: [number, number][] = [[26, 92], [26, 8], [74, 8], [74, 92]];

const PICTURES: Record<string, Picture> = {
  "q-math-1": join(4, 2), "q-math-1-2": join(3, 3), "q-math-1-3": join(5, 2), "q-math-1-4": join(6, 3), "q-math-1-5": join(7, 1),
  "q-math-1-6": join(2, 5), "q-math-1-7": join(4, 4), "q-math-1-8": join(1, 8), "q-math-1-9": join(5, 4), "q-math-1-10": join(3, 6),
  "q-math-1-11": join(2, 7), "q-math-1-12": join(8, 2), "q-math-1-13": join(6, 4), "q-math-1-14": join(5, 5), "q-math-1-15": join(9, 1),
  "q-ng-1-1": lose(5, 2), "q-ng-1-2": lose(7, 3), "q-ng-1-3": lose(9, 4), "q-ng-1-7": lose(10, 4),
  "q-math-2": pay(5, 3), "q-math-2-2": pay(4, 4), "q-math-2-3": pay(6, 2), "q-math-2-4": pay(7, 3), "q-math-2-5": change(10, 4),
  "q-math-2-6": pay(5, 5), "q-math-2-7": pay(8, 4), "q-math-2-8": pay(9, 6), "q-math-2-9": change(15, 5), "q-math-2-10": pay(10, 8),
  "q-math-2-11": change(20, 12), "q-math-2-12": pay(6, 7), "q-math-2-13": pay(14, 6), "q-math-2-14": change(20, 15), "q-math-2-15": pay(11, 9), "q-ng-2-4": pay(10, 5),
  "q-math-3": tens(3, 4), "q-math-3-2": tens(2, 5), "q-math-3-3": tens(4, 2), "q-math-3-4": tens(5, 0), "q-math-3-5": tens(1, 9),
  "q-math-3-6": tens(6, 3), "q-math-3-9": tens(7, 5), "q-math-3-10": tens(3, 8), "q-math-3-12": tens(8, 1), "q-math-3-14": tens(9, 9), "q-math-3-15": tens(10, 0),
  "q-math-4-1": shape(TRIANGLE, "sides"), "q-math-4-2": shape(SQUARE, "corners"), "q-math-4-4": shape(DOOR, "corners"),
  "q-math-4-5": shape(even(5), "sides"), "q-math-4-12": shape(DOOR, "corners"), "q-math-4-14": shape([[50, 6], [88, 50], [50, 94], [12, 50]], "sides"),
};

export const pictureFor = (questionId: string): Picture | null => PICTURES[questionId] ?? null;

/** The number a child says at each tap: 1, 2, 3 for things, 10, 20, 21 for tens and ones. */
export function countingSteps(p: Picture): number[] {
  const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
  switch (p.kind) {
    case "join": return upTo(p.groups[0] + p.groups[1]);
    case "take": return upTo(p.start - p.gone);
    case "tens": return [...upTo(p.tens).map((n) => n * 10), ...upTo(p.ones).map((n) => p.tens * 10 + n)];
    case "shape": return upTo(p.points.length);
  }
}

const TOKENS: Record<string, Token> = { meadow: "acorn", dinosaurs: "fossil-stone", space: "star" };
export const tokenFor = (token: Token | "theme", theme: string): Token => (token === "theme" ? TOKENS[theme] ?? "star" : token);
