/**
 * First Steps: the pack for a child who cannot read yet. Every question can be answered by listening and looking.
 * Two paths take turns, one of numbers and one of words. A skill opens when the one before it is known.
 */
import { z } from "zod";
import { observeSkill } from "./next-item";
import { computeHoneyReward, earnedToday, type HoneyDay } from "./honey";
import { calculateStreakUpdate, type SparkStreakState } from "./streak";

export const pictures = ["Football", "Rocket", "Bee", "Dinosaur"] as const;
export type Picture = (typeof pictures)[number];

export const LETTERS = ["a", "m", "s", "t"] as const;
export type Letter = (typeof LETTERS)[number];
/**
 * Letters a person has recorded, as public/voice/sounds/<letter>.mp3. A computer voice says a letter's name, or "muh"
 * for m, so a letter with no recording is never asked by its sound. The sound questions open when all four are here.
 */
export const RECORDED_SOUNDS: readonly Letter[] = [];

const NUMBERS = ["count", "add", "take"] as const;
const WORDS = ["listen", "letter", "sound", "build", "read"] as const;
export const skills = [...NUMBERS, ...WORDS] as const;
export type Skill = (typeof skills)[number];
type Tier = 1 | 2 | 3;

/** Pictures by the sound they start with. The names are plain words a small child in Lagos knows. */
export const STARTS: Record<Letter, readonly string[]> = {
  a: ["apple", "ant"],
  m: ["moon", "mango", "mat"],
  s: ["sun", "star", "snail"],
  t: ["tomato", "table"],
};
/** Words made only of a, m, s and t. The last two can be shown in a picture. */
const SHORT = ["at", "am"] as const;
const PICTURED = ["mat", "sat"] as const;

/** A question as it is stored: which skill, how hard, and which one in that skill's list. It stays until it is solved. */
const At = z.object({ skill: z.enum(skills), tier: z.number().int().min(1).max(3), n: z.number().int().nonnegative() });
const Estimate = z.object({
  pKnown: z.number().min(0).max(1),
  tier: z.number().int().min(1).max(3),
  /** Solved in this skill, and how many of those with no help. */
  done: z.number().int().nonnegative(),
  alone: z.number().int().nonnegative(),
});
export type Estimate = z.infer<typeof Estimate>;

const shared = {
  slot: z.enum(pictures), sequence: z.number().int().nonnegative(), index: z.number().int().nonnegative(),
  needsHelp: z.boolean(), balance: z.number().int().nonnegative(),
  today: z.object({ day: z.iso.date(), amount: z.number().int().nonnegative() }).nullable(),
  spark: z.object({
    sparkCount: z.number().int().nonnegative(), restTokens: z.number().int().nonnegative(), freezes: z.number().int().nonnegative(),
    lastActiveDate: z.union([z.literal(""), z.iso.date()]), message: z.string(),
  }),
  independent: z.number().int().nonnegative(), supported: z.number().int().nonnegative(),
};
export const Snapshot = z.object({ version: z.literal("g1-en-v2"), ...shared, at: At, estimates: z.partialRecord(z.enum(skills), Estimate) }).strict();
export type Snapshot = z.infer<typeof Snapshot>;

const Older = z.object({
  version: z.literal("g1-en-v1"), ...shared,
  estimates: z.object({ count: Estimate.pick({ pKnown: true, tier: true }), listen: Estimate.pick({ pKnown: true, tier: true }) }),
}).strict();

export const sessionSize = 6;
const NEW: Estimate = { pKnown: 0.15, tier: 1, done: 0, alone: 0 };
export const estimateOf = (s: Pick<Snapshot, "estimates">, skill: Skill): Estimate => s.estimates[skill] ?? NEW;

/** Two lucky taps can lift the estimate, so a skill also needs four solved with no help. */
const known = (e: Estimate) => e.pKnown >= 0.85 && e.alone >= 4;

/** The skills on a path, in order. Sounds wait for a person's voice. */
const open = (path: readonly Skill[]) => path.filter((k) => k !== "sound" || RECORDED_SOUNDS.length === LETTERS.length);

/** What comes next: the first skill not known yet, with every third turn on a path given to one already known. */
function choose(index: number, estimates: Snapshot["estimates"]): z.infer<typeof At> {
  const path = open(index % 2 ? WORDS : NUMBERS);
  const turn = Math.floor(index / 2);
  const done = path.filter((k) => known(estimateOf({ estimates }, k)));
  const next = path.find((k) => !done.includes(k));
  const skill = !next || (turn % 3 === 2 && done.length) ? done[Math.floor(turn / 3) % done.length] : next;
  const { tier, done: n } = estimateOf({ estimates }, skill);
  return { skill, tier, n };
}

export function initial(slot: Picture): Snapshot {
  const spark: SparkStreakState = { sparkCount: 0, restTokens: 0, freezes: 0, lastActiveDate: "", message: "" };
  const today: HoneyDay | null = null;
  return { version: "g1-en-v2", slot, sequence: 0, index: 0, needsHelp: false, balance: 0, today, spark, at: choose(0, {}), estimates: {}, independent: 0, supported: 0 };
}

/** Reads a saved place. One saved by the first version, which only counted and listened, keeps everything it earned. */
export function revive(saved: unknown): Snapshot {
  const old = Older.safeParse(saved);
  if (!old.success) return Snapshot.parse(saved);
  const { estimates: was, index, ...rest } = old.data;
  // It did not keep which answers were alone, so four are asked again before the next skill opens.
  const estimates = { count: { ...was.count, done: Math.ceil(index / 2), alone: 0 }, listen: { ...was.listen, done: Math.floor(index / 2), alone: 0 } };
  return Snapshot.parse({ ...rest, version: "g1-en-v2", index, needsHelp: false, estimates, at: choose(index, estimates) });
}

const ADD: Record<Tier, readonly [number, number][]> = {
  1: [[2, 1], [3, 1], [2, 2], [3, 2], [4, 1]],
  2: [[4, 2], [3, 3], [5, 1], [4, 3], [5, 2], [6, 1]],
  3: [[5, 4], [7, 2], [6, 3], [5, 5], [8, 2], [6, 4]],
};
const TAKE: Record<Tier, readonly [number, number][]> = {
  1: [[3, 1], [4, 1], [4, 2], [5, 1], [5, 2]],
  2: [[6, 2], [6, 3], [7, 2], [7, 3], [8, 2]],
  3: [[8, 5], [9, 4], [10, 3], [9, 6], [10, 5]],
};
const letterPictures = ([1, 2, 3] as const).flatMap((i) => LETTERS.flatMap((l) => STARTS[l][i - 1] ?? []));

/** Puts the right one in a different place from question to question, and in the same place each time it is shown. */
const place = <T,>(right: T, others: T[], n: number): T[] => {
  const out = [...others];
  const spots = others.length + 1;
  out.splice((n + Math.floor(n / spots)) % spots, 0, right);
  return out;
};
/** Numbers close to the right one, never below zero. */
const near = (n: number, turn: number) => place(String(n), n === 10 ? ["9", "8"] : [String(n - 1), String(n + 1)], turn);

export type Show =
  | { kind: "count"; count: number }
  | { kind: "add"; from: number; more: number }
  | { kind: "take"; from: number; gone: number }
  | { kind: "picture"; word: string }
  | { kind: "word"; word: string }
  | { kind: "nothing" };

export interface Task {
  skill: Skill;
  /** Shown and said. */
  prompt: string;
  /** Said after the prompt: a letter's sound, written /m/. */
  sound?: string;
  show: Show;
  correct: string;
  /** What can be tapped. In "build" these are letters, tapped in order to spell the word. */
  choices: string[];
  /** How the choices look. */
  as: "number" | "letter" | "picture" | "tiles";
  /** Said when a child has missed, with the right answer lit up. */
  help: string;
  /** Said when it is right, before the praise, so the child hears the word they found. */
  found?: string;
}

export function taskAt({ skill, tier: t, n }: z.infer<typeof At>): Task {
  const tier = t as Tier;
  switch (skill) {
    case "count": {
      const count = 1 + ((n * 7 + 1) % [3, 6, 10][tier - 1]);
      return { skill, prompt: "How many are there?", show: { kind: "count", count }, correct: String(count), choices: near(count, n), as: "number", help: countingLine(count) };
    }
    case "add": {
      const [from, more] = ADD[tier][n % ADD[tier].length];
      return {
        skill, prompt: `There are ${from}. Here ${more === 1 ? "comes" : "come"} ${more} more. How many now?`, show: { kind: "add", from, more },
        correct: String(from + more), choices: near(from + more, n), as: "number", help: countingLine(from + more),
      };
    }
    case "take": {
      const [from, gone] = TAKE[tier][n % TAKE[tier].length];
      return {
        skill, prompt: `There are ${from}. Now ${gone} ${gone === 1 ? "goes" : "go"} away. How many are left?`, show: { kind: "take", from, gone },
        correct: String(from - gone), choices: near(from - gone, n), as: "number", help: countingLine(from - gone),
      };
    }
    case "listen": {
      const all = pictures.map((_, i) => pictures[(n * 3 + 1 + i) % pictures.length] as string);
      return { skill, prompt: `Find the ${all[0].toLowerCase()}.`, show: { kind: "nothing" }, correct: all[0], choices: place(all[0], all.slice(1, tier + 1), n), as: "picture", help: `This is the ${all[0].toLowerCase()}.`, found: `${all[0]}.` };
    }
    case "letter": {
      const word = letterPictures[n % letterPictures.length];
      const correct = word[0];
      const start = LETTERS.indexOf(correct as Letter);
      const others = [1, 2, 3].map((i) => LETTERS[(start + i) % 4] as string).slice(0, tier);
      return { skill, prompt: `Which letter does ${word} start with?`, show: { kind: "picture", word }, correct, choices: place(correct, others, n), as: "letter", help: `Look, ${word} starts with this letter.` };
    }
    case "sound": {
      const correct = LETTERS[(n * 3 + 1) % 4];
      const others = LETTERS.filter((l) => l !== correct).slice(0, tier);
      return { skill, prompt: "Which letter makes this sound?", sound: `/${correct}/`, show: { kind: "nothing" }, correct, choices: place<string>(correct, others, n), as: "letter", help: "This letter makes that sound." };
    }
    case "build": {
      const word = tier === 1 ? SHORT[n % 2] : PICTURED[n % 2];
      // The last level adds a letter that is not needed.
      const spare = tier === 3 ? LETTERS.filter((l) => !word.includes(l)) : [];
      return {
        skill, prompt: `Make the word ${word}.`, show: tier === 1 ? { kind: "nothing" } : { kind: "picture", word }, correct: word,
        choices: [...spare, ...(Math.floor(n / 2) % 2 ? [...word.slice(1), word[0]] : [...word].reverse())], as: "tiles", help: `The word is ${word}.`, found: `The word is ${word}.`,
      };
    }
    case "read": {
      const word = PICTURED[n % 2];
      // Harder pictures start with the same letter, so the first letter is not enough.
      const others = { mat: ["sun", "apple", "moon", "mango"], sat: ["mat", "tent", "sun", "star"] }[word];
      return {
        skill, prompt: "Read the word. Which picture is it?", show: { kind: "word", word }, correct: word,
        choices: place(word, tier === 1 ? others.slice(0, 1) : tier === 2 ? others.slice(0, 2) : others.slice(1), n), as: "picture", help: `The word is ${word}.`, found: `The word is ${word}.`,
      };
    }
  }
}

export const task = (s: Pick<Snapshot, "at">): Task => taskAt(s.at);

/** "1, 2, 3." Said while the child looks at the things again. */
export const countingLine = (n: number) => (n === 0 ? "None are left." : `${Array.from({ length: n }, (_, i) => i + 1).join(", ")}.`);

/** True for something the child could really have tapped. */
function possible(q: Task, choice: string): boolean {
  if (q.as !== "tiles") return q.choices.includes(choice);
  const left = [...q.choices];
  return choice.length === q.correct.length && [...choice].every((letter) => {
    const at = left.indexOf(letter);
    return at !== -1 && left.splice(at, 1).length === 1;
  });
}

// A wrong response brings back a model. The next action is supported practice,
// never a second independent observation. The same item stays visible until solved.
export function answer(s: Snapshot, choice: string, day: string): Snapshot {
  const q = task(s);
  if (!z.iso.date().safeParse(day).success || !possible(q, choice)) throw Error("Invalid answer or date");
  const right = choice === q.correct;
  const was = estimateOf(s, q.skill);
  const seen = s.needsHelp ? null : observeSkill({ [q.skill]: was }, q.skill, right);
  const estimates = {
    ...s.estimates,
    [q.skill]: {
      pKnown: seen?.newPKnown ?? was.pKnown, tier: seen?.recommendedTier ?? was.tier,
      done: was.done + Number(right), alone: was.alone + Number(right && !s.needsHelp),
    },
  };
  const index = s.index + Number(right);
  const safeDay = s.spark.lastActiveDate > day ? s.spark.lastActiveDate : day;
  const reward = computeHoneyReward(earnedToday(s.today, safeDay), s.index + 1);
  return Snapshot.parse({
    ...s, sequence: s.sequence + 1, needsHelp: !right, estimates, index, at: right ? choose(index, estimates) : s.at,
    spark: calculateStreakUpdate(s.spark, safeDay),
    independent: s.independent + Number(right && !s.needsHelp), supported: s.supported + Number(right && s.needsHelp),
    today: right ? { day: safeDay, amount: reward.newDailyTotal } : s.today, balance: s.balance + (right ? reward.amount : 0),
  });
}

/** What the page says between questions. */
export const SAID = {
  pick: "Pick your picture.",
  right: ["Yes!", "Nice thinking!", "You did it!"],
  almost: "Almost. Let us try together.",
  pause: "Take a break. Tap the green button when you are ready.",
  done: "That is all for today. Well done.",
} as const;
export const praise = (index: number) => SAID.right[index % SAID.right.length];

/** For the grown up: what a skill is called, and something to do together away from the screen. */
export const ABOUT: Record<Skill, { name: string; together: string }> = {
  count: { name: "Counting", together: "Put some spoons on a table. Ask how many there are. Move them and count again." },
  add: { name: "Adding", together: "Hold up 3 fingers, then 2 more. Ask how many fingers are up now." },
  take: { name: "Taking away", together: "Put 5 bottle tops in a row. Take 2 away and ask how many are left." },
  listen: { name: "Listening", together: "Name something in the room and ask your child to point to it." },
  letter: { name: "First letters", together: "Say sun, star and snail slowly. Ask what they all start with." },
  sound: { name: "Letter sounds", together: "Make the sound mmm. Ask your child to find something that starts with it." },
  build: { name: "Making words", together: "Write a, m, s and t on four bits of paper. Make mat together, then sat." },
  read: { name: "Reading words", together: "Write mat on paper. Ask your child to read it, then put it on a real mat." },
};

const everyTask = () => skills.flatMap((skill) => ([1, 2, 3] as const).flatMap((tier) => Array.from({ length: 24 }, (_, n) => taskAt({ skill, tier, n }))));

/** Every line First Steps can say, for the recorder and for saving offline. */
export function firstStepsLines(): string[] {
  const lines = everyTask().filter((q) => q.skill !== "sound" || RECORDED_SOUNDS.length === LETTERS.length)
    .flatMap((q) => [q.prompt, q.help, ...(q.found ? [q.found] : [])]);
  return [...new Set([SAID.pick, ...SAID.right, SAID.almost, SAID.pause, SAID.done, ...pictures.map((p) => `${p}.`), ...lines])];
}
