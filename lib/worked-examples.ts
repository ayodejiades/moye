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

/** By the id of the question it prepares for. The answer is never that question's right answer, and a word is never one of its choices. */
export const AUTHORED_EXAMPLES: Record<string, Question> = Object.fromEntries(
  (
    [
      ["q-math-3-7", "place-value-tens", "How many bundles of 10 are in the number 32?", "The first digit counts the tens. The first digit of 32 is 3.", "3"],
      ["q-math-3-8", "place-value-tens", "In the number 56, which digit shows the ones?", "The tens come first and the ones come last. The last digit of 56 is 6.", "6"],
      ["q-math-3-11", "place-value-tens", "Which is greater, 30 or 40?", "30 is 3 tens. 40 is 4 tens. Four tens is more than three tens.", "40"],
      ["q-math-3-13", "place-value-tens", "The number 25 is made of 2 tens and how many ones?", "2 tens make 20. Count on from 20 to 25. That is 5 more.", "5"],
      ["q-math-3-15", "place-value-tens", "What number do 7 bundles of 10 blocks make?", "Count in tens. 10, 20, 30, 40, 50, 60, 70.", "70"],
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
      ["q-read-10-2", "reading-fluency", "Read the pattern: red, blue, red, blue. What comes next?", "It goes red, then blue. After blue it starts again with red.", "red"],
      ["q-read-10-3", "reading-fluency", "Which sounds like talking: The fish swims, or Swims fish the?", "Read both out loud. The first one tells you what the fish does.", "The fish swims"],
      ["q-ng-2-1", "money-simple", "Which of these is a real naira note, ₦5 or ₦6?", "Nigeria has a note for ₦5. There is no note for ₦6.", "₦5"],
      ["q-ng-2-5", "money-simple", "What is half of 8 kobo?", "Share 8 into two equal parts. Each part is 4.", "4 kobo"],
      ["q-ng-3-1", "place-value-tens", "In the number 56, which digit shows the units?", "The tens come first and the units come last. The last digit of 56 is 6.", "6 units"],
      ["q-ng-3-2", "place-value-tens", "The number 25 is made of 2 tens and how many units?", "2 tens make 20. Count on from 20 to 25. That is 5 more.", "5 units"],
      ["q-ng-3-3", "place-value-tens", "Which number comes just before 20?", "Count up to 20. You say 17, 18, 19 and then 20. The one before it is 19.", "19"],
      ["q-ng-3-4", "place-value-tens", "Which number comes just after 59?", "59 is 5 tens and 9 units. One more makes 6 tens. That is 60.", "60"],
      ["q-ng-3-5", "place-value-tens", "What number is 1 hundred, 2 tens and 5 units?", "1 hundred and 2 tens make 120. Add 5 more to make 125.", "125"],
      ["q-ng-3-6", "place-value-tens", "There are 12 sticks and 15 more. How many sticks is that?", "Add the units. 2 and 5 make 7. Add the tens. 10 and 10 make 20. That is 27.", "27"],
      ["q-ng-4-4", "shapes-geometry", "Which shape has 3 sides, a triangle or a circle?", "A circle is round and has no straight sides. A triangle has 3.", "A triangle"],
      ["q-ng-5-1", "letter-s-sound", "Which word begins with the same sound as man?", "Say man, then say milk. Both begin with mmm.", "milk"],
      ["q-ng-5-2", "letter-s-sound", "Which animal says woof?", "It wags its tail and guards the house. It is a dog.", "dog"],
      ["q-ng-5-3", "letter-s-sound", "Which word ends with the same sound as bus?", "Listen to the end. Gas ends with sss, like bus.", "gas"],
      ["q-ng-5-4", "letter-s-sound", "Which word has the same middle sound as cat?", "Say cat slowly, then say man slowly. The middle sounds the same.", "man"],
      ["q-ng-5-5", "letter-s-sound", "Which word begins with the letters f and r?", "Look at the first two letters. Fruit begins with f and then r.", "fruit"],
      ["q-ng-5-6", "letter-s-sound", "Which word begins with the same two sounds as stop?", "Say the start of stop slowly. Star starts the same way.", "star"],
      ["q-ng-6-1", "blend-two-sounds", "Change the first letter of hen to p. Which word do you get?", "Take the h away and put p in front of en. That makes pen.", "pen"],
      ["q-ng-6-2", "blend-two-sounds", "Blend four sounds: f, l, a, g. Which word is it?", "Say f and l close together. Then add ag. That makes flag.", "flag"],
      ["q-ng-7-1", "rhyming-words", "Which word is in the same family as sat and cat?", "Sat and cat both end with at. Rat ends with at too.", "rat"],
      ["q-ng-7-2", "sight-word-the", "The dogs are big. Which word can we say in place of the dogs?", "There is more than one dog. For more than one we say they.", "they"],
      ["q-ng-8-1", "word-meaning", "Which word means more than one boy?", "We add s when there is more than one. One boy, two boys.", "boys"],
      ["q-ng-8-2", "read-a-sentence", "Do we say a goat or an goat?", "Goat does not start with a vowel sound, so we say a. A goat.", "a goat"],
      ["q-ng-8-3", "read-a-sentence", "Someone gives Moyo a biscuit. What is the polite thing to say?", "When someone gives you something, you thank them.", "Thank you."],
      ["q-ng-8-4", "word-meaning", "Which word is something you do, run or chair?", "You can run. You cannot chair. Run is a doing word.", "run"],
      ["q-ng-8-5", "syllables", "Which two small words make the word football?", "Say it in two parts. Foot, then ball.", "foot and ball"],
      ["q-ng-8-6", "alphabet-order", "Which small letter goes with the big letter B?", "Say the name of the big letter. The small one with the same name is b.", "b"],
      ["q-ng-8-7", "read-a-sentence", "What do we put at the end of the sentence: The cat is big?", "It tells you something and then it stops. It ends with a full stop.", "a full stop"],
    ] as const
  ).map(([forId, skillId, prompt, hint, answer]) => [forId, example(forId, skillId, prompt, hint, answer)]),
);

const KIND: Record<string, string> = {
  "q-ng-1-1": "take-away",
  "q-ng-1-2": "take-away",
  "q-ng-1-3": "take-away",
  "q-ng-1-4": "take-away",
  "q-ng-1-7": "take-away",
  "q-ng-1-5": "missing-number",
  "q-ng-1-6": "missing-number",
  "q-ng-2-2": "count-notes",
  "q-ng-2-3": "count-notes",
  "q-ng-2-4": "add",
  "q-ng-2-6": "take-away",
  "q-ng-4-1": "name-the-solid",
  "q-ng-4-2": "name-the-solid",
  "q-ng-4-3": "name-the-solid",
  "q-ng-4-5": "name-the-part",
  "q-ng-4-6": "name-the-part",
  "q-ng-4-7": "count-faces",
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
  if (KIND[q.id]) return KIND[q.id];
  if (q.id in AUTHORED_EXAMPLES) return q.id;
  if (q.skillId === "money-simple") return /change|left\?/i.test(q.promptTemplate ?? "") ? "take-away" : "add";
  return q.skillId;
}
