/**
 * Worked examples that do the same thing as the question they come before.
 *
 * "Same skill" was not enough: a first sound question was preceded by a middle sound example, and "how much
 * is left" by an adding one. Each question here has a kind. An example comes from another question of that
 * kind in the bank, or from the short list below when the bank has none. These lines are Moye's own drafts.
 * They have not been reviewed by a teacher or a speech specialist.
 */
import type { Question } from "./content-schema";

function example(id: string, skillId: string, prompt: string, hint: string, answer: string): Question {
  return {
    id: `ex-${id}`,
    skillId,
    tier: 1,
    promptTemplate: prompt,
    readAloudText: prompt,
    hint,
    options: [
      { id: "right", text: answer, isCorrect: true },
      { id: "other", text: "", isCorrect: false },
    ],
    type: "multiple-choice",
  };
}

/** By the id of the question it prepares for. The answer is never one of that question's own choices. */
export const AUTHORED_EXAMPLES: Record<string, Question> = Object.fromEntries(
  (
    [
      ["q-math-3-7", "place-value-tens", "How many bundles of 10 are in the number 32?", "The first digit counts the tens. The first digit of 32 is 3.", "3"],
      ["q-math-3-8", "place-value-tens", "In the number 56, which digit shows the ones?", "The tens come first and the ones come last. The last digit of 56 is 6.", "6"],
      ["q-math-3-11", "place-value-tens", "Which is greater, 30 or 40?", "30 is 3 tens. 40 is 4 tens. Four tens is more than three tens.", "40"],
      ["q-math-3-13", "place-value-tens", "The number 25 is made of 2 tens and how many ones?", "2 tens make 20. Count on from 20 to 25. That is 5 more.", "5"],
      ["q-math-3-15", "place-value-tens", "What number do 9 bundles of 10 blocks make?", "Count in tens. 10, 20, 30, 40, 50, 60, 70, 80, 90.", "90"],
      ["q-math-4-9", "shapes-geometry", "Fold a paper heart down the middle. Do both sides match?", "Look at the left side. Look at the right side. They are the same shape, so the fold is a line of symmetry.", "Yes, both sides match"],
      ["q-math-4-15", "shapes-geometry", "Two matching squares are pushed together side by side. What shape do they make?", "The new shape is twice as long as it is tall. It still has 4 square corners.", "A long rectangle"],
      ["q-read-1-1", "letter-s-sound", "Which word begins with the sound mmm?", "Say each word slowly. Man starts with mmm. Top starts with t.", "man"],
      ["q-read-1-2", "letter-s-sound", "Listen for the ch sound. Which word has ch at the start?", "Ch is one sound made by two letters, c and h. Chin starts with ch.", "chin"],
      ["q-read-1-3", "letter-s-sound", "Which word has the ch sound in the middle?", "Say teacher slowly, tea ch er. The ch sound is in the middle.", "teacher"],
      ["q-read-2-1", "blend-two-sounds", "Blend the sounds u, p. Which word did you make?", "Say u, then p. Say them closer together. Up.", "up"],
      ["q-read-2-2", "blend-two-sounds", "Blend the sounds ch, in. Which word did you make?", "Keep ch together as one sound. Add in to the end. Chin.", "chin"],
      ["q-read-2-3", "blend-two-sounds", "Blend three sounds: d, o, g. Which word is it?", "Say d, o, g. Say them again with no gap. Dog.", "dog"],
      ["q-read-3-1", "segment-a-word", "How many sounds are in the word go?", "Stretch it slowly, g oh. Count each sound. One, two.", "2"],
      ["q-read-3-2", "segment-a-word", "Which word has two sounds, me or map?", "Say me slowly, m ee. That is two sounds. Map has three.", "me"],
      ["q-read-3-3", "segment-a-word", "How many sounds are in the word she?", "Sh is one sound. Say sh, ee. That is two sounds.", "2"],
      ["q-read-4-1", "sight-word-the", "Which word says and?", "Look at the letters in order. A, n, d. That spells and.", "and"],
      ["q-read-4-2", "sight-word-the", "Which word says said?", "Said is spelled s, a, i, d. Check every letter.", "said"],
      ["q-read-4-3", "sight-word-the", "Put these words in order: big, a, dog. What do they say?", "Start with the small word a. Say what kind of dog. Then say dog.", "a big dog"],
      ["q-read-5-1", "rhyming-words", "Which word rhymes with pig?", "Pig ends with ig. Big ends with ig too.", "big"],
      ["q-read-5-2", "rhyming-words", "Which word rhymes with fun?", "Fun ends with un. Run ends with un too.", "run"],
      ["q-read-5-3", "rhyming-words", "Do pen and ten rhyme?", "Pen ends with en. Ten ends with en. The ends sound the same.", "Yes, pen and ten rhyme"],
      ["q-read-6-1", "syllables", "How many syllables are in water?", "Say it and clap, wa ter. That is two claps.", "2"],
      ["q-read-6-2", "syllables", "How many syllables are in pencil?", "Say it slowly and clap, pen cil. That is two claps.", "2"],
      ["q-read-6-3", "syllables", "Which word has one syllable, dog or tiger?", "Clap dog. That is one clap. Clap ti ger. That is two.", "dog"],
      ["q-read-7-1", "word-meaning", "Moyo was sleepy. Where should Moyo go?", "Sleepy means you want to sleep. People sleep in a bed.", "to bed"],
      ["q-read-7-2", "word-meaning", "What is the opposite of hot?", "Opposite means as different as can be. Ice is not hot. Ice is cold.", "cold"],
      ["q-read-7-3", "word-meaning", "Which word means something you can wear?", "Think of getting dressed. You put on a shirt.", "shirt"],
      ["q-read-8-1", "read-a-sentence", "Read it: The dog ran to the gate. What ran?", "Find the word for what ran. The sentence starts with the dog.", "the dog"],
      ["q-read-8-2", "read-a-sentence", "Read it: Tunde has four blue pens. How many pens?", "Find the number word. The word four is before blue pens.", "4"],
      ["q-read-8-3", "read-a-sentence", "Read it: It was raining, so Ada took an umbrella. Why did she take it?", "Read the part before the word so. It says it was raining.", "Because it was raining"],
      ["q-read-9-1", "alphabet-order", "Which letter comes after e?", "Say the alphabet. A, b, c, d, e, f. F comes next.", "f"],
      ["q-read-9-2", "alphabet-order", "Which letter comes before h?", "Say the alphabet. E, f, g, h. G is just before h.", "g"],
      ["q-read-9-3", "alphabet-order", "Which letter is in the middle of the word sun?", "Say the letters in order. S, u, n. U is between the other two.", "u"],
      ["q-read-10-1", "reading-fluency", "Read the pattern: m, m, m. What comes next?", "Every one is m. The pattern stays the same.", "m"],
      ["q-read-10-2", "reading-fluency", "Read the pattern: sun, moon, sun, moon. What comes next?", "It goes sun, then moon. After moon it starts again with sun.", "sun"],
      ["q-read-10-3", "reading-fluency", "Which sounds like talking: The fish swims, or Swims fish the?", "Read both out loud. The first one tells you what the fish does.", "The fish swims"],
    ] as const
  ).map(([forId, skillId, prompt, hint, answer]) => [forId, example(forId, skillId, prompt, hint, answer)]),
);

const SHAPE_KIND: Record<string, string> = {
  "q-math-4-1": "count-parts",
  "q-math-4-2": "count-parts",
  "q-math-4-4": "count-parts",
  "q-math-4-5": "count-parts",
  "q-math-4-12": "count-parts",
  "q-math-4-14": "count-parts",
  "q-math-4-6": "count-faces",
  "q-math-4-13": "count-faces",
  "q-math-4-3": "name-the-shape",
  "q-math-4-7": "name-the-shape",
  "q-math-4-8": "name-the-shape",
  "q-math-4-10": "name-the-shape",
  "q-math-4-11": "name-the-shape",
};

/** What the child has to do, not only what it is about. */
export function kindOf(q: { id: string; skillId: string; promptTemplate?: string }): string {
  if (SHAPE_KIND[q.id]) return SHAPE_KIND[q.id];
  if (q.id in AUTHORED_EXAMPLES) return q.id;
  if (q.skillId === "money-simple") return /change|left\?/i.test(q.promptTemplate ?? "") ? "take-away" : "add";
  return q.skillId;
}
