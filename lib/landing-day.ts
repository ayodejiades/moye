/** What a visitor has done on the landing page. Held in memory only, and gone when the page closes. */
import { adviceFor, ADVICE_WORDS } from "./grownups-report";

export type Day = { foundEight: boolean; jarFull: boolean; asked: number; right: number; words: readonly string[] };
export type DayEvent =
  | { type: "found-eight" }
  | { type: "jar-full" }
  | { type: "sum"; right: boolean }
  | { type: "heard"; word: string };

export const NEW_DAY: Day = { foundEight: false, jarFull: false, asked: 0, right: 0, words: [] };

/** Nothing here ever goes back down: a visitor cannot lose a piece of the island. */
export function nextDay(day: Day, event: DayEvent): Day {
  switch (event.type) {
    case "found-eight":
      return day.foundEight ? day : { ...day, foundEight: true };
    case "jar-full":
      return day.jarFull ? day : { ...day, jarFull: true };
    case "sum":
      return { ...day, asked: day.asked + 1, right: day.right + (event.right ? 1 : 0) };
    case "heard":
      return day.words.includes(event.word) ? day : { ...day, words: [...day.words, event.word] };
  }
}

export type Piece = "flowers" | "jar" | "hill" | "stones";
export type Growth = { piece: Piece; grown: boolean; line: string; toy: string };

const some = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The four things that grow, in page order, each with what earned it or how to earn it. */
export function growthOf(day: Day): Growth[] {
  return [
    { piece: "flowers", toy: "noise", grown: day.foundEight, line: day.foundEight ? "You cleared the noise and found the 8." : "Clear the noise to grow flowers" },
    { piece: "jar", toy: "jar", grown: day.jarFull, line: day.jarFull ? "You filled the jar, and then it was enough." : "Fill the honey jar" },
    { piece: "hill", toy: "climb", grown: day.right > 0, line: day.right > 0 ? `You worked out ${some(day.right, "sum", "sums")}.` : "Work out a sum to raise a hill" },
    { piece: "stones", toy: "reading", grown: day.words.length > 0, line: day.words.length > 0 ? `You listened to ${some(day.words.length, "word", "words")}.` : "Hear a word to fill the pond" },
  ];
}

/** The line the real report would give for these sums, or null when there is nothing to go on. */
export const dayAdvice = (day: Day) => (day.asked > 0 ? ADVICE_WORDS[adviceFor(day.asked, day.right, null)] : null);
