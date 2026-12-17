/** Everything Moyin says on the landing page, in one place so each line can be recorded. */
import type { Hat, World, Zone } from "@/components/landing/stage";

export const COUNT_WORDS = ["One", "Two", "Three", "Four", "Five"];

export const WORLD_WORDS: Record<World, { one: string; many: string }> = {
  meadow: { one: "bee", many: "bees" },
  dinosaurs: { one: "egg", many: "eggs" },
  space: { one: "star", many: "stars" },
};

/** Counting to five wins the next one, so there is nothing to choose and no extra button. */
export const PRIZES: { hat: Hat; line: string }[] = [
  { hat: "flowers", line: "a flower crown" },
  { hat: "wizard", line: "a wizard hat" },
  { hat: "beanie", line: "a warm beanie" },
  { hat: "crown", line: "a golden crown" },
];

export const ZONE_LINES: Record<Zone, string[]> = {
  nose: ["Boop! You found my nose.", "Achoo! That tickles."],
  ear: ["Wiggle wiggle. I heard that!", "My ears say hello."],
  tummy: ["Hee hee! That is my tummy.", "Careful, I am full of honey."],
  head: ["Hi! I'm Moyin the honey badger.", "Take all the time you need. I'm in no hurry."],
  foot: ["Hop! My feet are ticklish.", "Boing!"],
};

export const SPIN_LINE = "Whee! Round I go.";
export const countLine = (i: number) => `${COUNT_WORDS[i]}!`;
export const winLine = (world: World, prize: string) => `Five ${WORLD_WORDS[world].many}! You won me ${prize}.`;
export const findLine = (world: World) => `Can you find five ${WORLD_WORDS[world].many}?`;

export const TOY_SENTENCE = "Moyin found five shiny stones by the quiet river.";

/** Every line above that is spoken. */
export function landingLines(): string[] {
  const worlds = Object.keys(WORLD_WORDS) as World[];
  return [
    ...Object.values(ZONE_LINES).flat(),
    SPIN_LINE,
    ...COUNT_WORDS.slice(0, 4).map((_, i) => countLine(i)),
    ...worlds.flatMap((w) => [findLine(w), ...PRIZES.map((p) => winLine(w, p.line))]),
    ...TOY_SENTENCE.split(" "),
  ];
}
