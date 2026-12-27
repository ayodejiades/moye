/**
 * The Nigeria course: which shared questions it keeps, and the ones written for it.
 *
 * Matched to the NERDC curriculum for Primary 1 and Primary 2 (September 2025). The topic and page behind every
 * question are in content/curricula/ng-ube.json, and docs/CURRICULUM_MAP.md lists them for a teacher to check.
 * A kept question keeps its id, so its recording, picture and saved answers still belong to it.
 * No teacher has reviewed these questions yet.
 */
import type { Question } from "./content-schema";

type Seed = [id: string, skillId: string, tier: 1 | 2 | 3, prompt: string, hint: string, right: string, others: [string, string], slip: string];

const COUNT = "count-within-10";
const MONEY = "money-simple";
const TENS = "place-value-tens";
const SHAPES = "shapes-geometry";

const SEEDS: Seed[] = [
  // Taking away and missing numbers
  ["q-ng-1-1", COUNT, 1, "Moyo had 5 {theme_items} and gave away 2. How many {theme_items} are left?", "Start with 5. Count back two, to 4 and then 3.", "3 {theme_items}", ["4 {theme_items}", "7 {theme_items}"], "added-instead"],
  ["q-ng-1-2", COUNT, 1, "There were 7 {theme_items} on the path. {kid} picked up 3. How many are left on the path?", "Start with 7. Count back three, to 6, 5 and 4.", "4 {theme_items}", ["5 {theme_items}", "10 {theme_items}"], "added-instead"],
  ["q-ng-1-3", COUNT, 2, "{kid} had 9 {theme_items} and lost 4. How many {theme_items} are left?", "Start with 9. Count back four, to 8, 7, 6 and 5.", "5 {theme_items}", ["6 {theme_items}", "4 {theme_items}"], "off-by-one"],
  ["q-ng-1-4", COUNT, 2, "There were 4 {theme_items} in a bag. Moyo took out 4. How many are left in the bag?", "All of them came out. The bag is empty, and empty is 0.", "0 {theme_items}", ["4 {theme_items}", "8 {theme_items}"], "zero-confusion"],
  ["q-ng-1-5", COUNT, 2, "Moyo has 6 {theme_items} and wants 9. How many more does she need?", "Start with 6. Count up to 9 and you say 7, 8, 9. That is 3 more.", "3 {theme_items}", ["2 {theme_items}", "9 {theme_items}"], "missing-number"],
  ["q-ng-1-6", COUNT, 3, "5 and what other number make 8?", "Start with 5. Count up to 8 and you say 6, 7, 8. That is 3 more.", "3", ["4", "8"], "missing-number"],
  ["q-ng-1-7", COUNT, 3, "{kid} had 10 {theme_items} and gave a friend 4. How many {theme_items} are left?", "Start with 10. Count back four, to 9, 8, 7 and 6.", "6 {theme_items}", ["7 {theme_items}", "5 {theme_items}"], "off-by-one"],

  // Naira and kobo
  ["q-ng-2-1", MONEY, 1, "Which of these is a real naira note?", "Nigeria has notes for {currency}5, {currency}10, {currency}20 and {currency}50.", "{currency}50", ["{currency}30", "{currency}40"], "note-values"],
  ["q-ng-2-2", MONEY, 2, "How many {currency}10 notes make {currency}50?", "Count in tens. You say 10, 20, 30, 40, 50. That is 5 notes.", "5 notes", ["4 notes", "10 notes"], "note-values"],
  ["q-ng-2-3", MONEY, 2, "How many {currency}5 notes make {currency}20?", "Count in fives. You say 5, 10, 15, 20. That is 4 notes.", "4 notes", ["3 notes", "5 notes"], "note-values"],
  ["q-ng-2-4", MONEY, 1, "{kid} has 10 kobo in one hand and 5 kobo in the other. How much is that in total?", "Start with 10. Add 5 more to make 15.", "15 kobo", ["14 kobo", "5 kobo"], "added-wrong"],
  ["q-ng-2-5", MONEY, 3, "What is half of 10 kobo?", "Share 10 into two equal parts. Each part is 5.", "5 kobo", ["2 kobo", "10 kobo"], "half-confusion"],
  ["q-ng-2-6", MONEY, 3, "{kid} pays for puff puff with a {currency}50 note. It costs {currency}30. How much change does {kid} get?", "50 is 5 tens and 30 is 3 tens. Take 3 tens away and 2 tens are left. That is 20.", "{currency}20", ["{currency}30", "{currency}10"], "change-wrong"],

  // Tens and units
  ["q-ng-3-1", TENS, 2, "In the number 28, which digit shows the units?", "Look at the digit on the right of 28. It is 8.", "8 units", ["2 units", "10 units"], "digit-swap"],
  ["q-ng-3-2", TENS, 3, "The number 64 is made of 6 tens and how many units?", "Look at the second digit of 64. It is 4.", "4 units", ["6 units", "10 units"], "digit-swap"],
  ["q-ng-3-3", TENS, 2, "Which number comes just before 40?", "Count up to 40. You say 37, 38, 39 and then 40. The one before it is 39.", "39", ["41", "30"], "counting-order"],
  ["q-ng-3-4", TENS, 3, "Which number comes just after 99?", "99 is 9 tens and 9 units. One more makes 10 tens. That is 100.", "100", ["90", "98"], "counting-order"],
  ["q-ng-3-5", TENS, 3, "What number is 1 hundred, 3 tens and 4 units?", "1 hundred and 3 tens make 130. Add 4 more to make 134.", "134", ["143", "34"], "digit-swap"],
  ["q-ng-3-6", TENS, 3, "{kid} has 23 sticks and finds 14 more. How many sticks is that?", "Add the units. 3 and 4 make 7. Add the tens. 20 and 10 make 30. That is 37.", "37", ["36", "47"], "added-wrong"],

  // Solid shapes, halves and quarters
  ["q-ng-4-1", SHAPES, 1, "What shape is a ball?", "A ball is round all over. A shape that is round all over is a sphere.", "Sphere", ["Cube", "Cylinder"], "solid-names"],
  ["q-ng-4-2", SHAPES, 1, "What shape is a tin of milk?", "It has a flat circle at each end and it can roll. That is a cylinder.", "Cylinder", ["Sphere", "Cube"], "solid-names"],
  ["q-ng-4-3", SHAPES, 2, "What shape is a box of matches?", "It is a box with flat faces, and it is longer than it is wide. That is a cuboid.", "Cuboid", ["Sphere", "Cylinder"], "solid-names"],
  ["q-ng-4-4", SHAPES, 2, "Which shape has 4 sides that are always the same length?", "A rectangle can be long and thin. A square is the same on every side.", "Square", ["Rectangle", "Triangle"], "square-rectangle"],
  ["q-ng-4-5", SHAPES, 1, "{kid} cuts an orange into 2 equal parts. What is one part called?", "Two equal parts make a whole. Each one is a half.", "A half", ["A quarter", "A whole"], "fraction-names"],
  ["q-ng-4-6", SHAPES, 2, "{kid} cuts a loaf of bread into 4 equal parts. What is one part called?", "Four equal parts make a whole. Each one is a quarter.", "A quarter", ["A half", "A whole"], "fraction-names"],
  ["q-ng-4-7", SHAPES, 3, "How many corners does a cuboid have?", "Think of a box. It has 4 corners on top and 4 at the bottom. That makes 8.", "8 corners", ["4 corners", "6 corners"], "solid-parts"],

  // Letter sounds and sound clusters
  ["q-ng-5-1", "letter-s-sound", 1, "Which word begins with the same sound as bag?", "Say bag, then say each word. Bed begins like bag.", "bed", ["cup", "sun"], "sound-matching"],
  ["q-ng-5-2", "letter-s-sound", 1, "Which animal says moo?", "It lives on a farm and gives us milk. It is a cow.", "cow", ["goat", "cat"], "sound-matching"],
  ["q-ng-5-3", "letter-s-sound", 2, "Which word ends with the same sound as cat?", "Listen to the end of each word. Pot ends like cat.", "pot", ["cap", "sun"], "sound-matching"],
  ["q-ng-5-4", "letter-s-sound", 2, "Which word has the same middle sound as pen?", "Say pen slowly, then say each word slowly. Bed has the same middle sound.", "bed", ["pin", "pot"], "sound-matching"],
  ["q-ng-5-5", "letter-s-sound", 3, "Which word begins with the letters b and l?", "Look at the first two letters of each word. Black begins with b and then l.", "black", ["back", "lack"], "blend-error"],
  ["q-ng-5-6", "letter-s-sound", 3, "Which word begins with the same two sounds as tree?", "Say the start of tree slowly. Truck starts the same way.", "truck", ["top", "red"], "blend-error"],

  // Building words
  ["q-ng-6-1", "blend-two-sounds", 2, "Change the first letter of cat to b. Which word do you get?", "Take the c away and put b in front of at. That makes bat.", "bat", ["bad", "cab"], "blend-error"],
  ["q-ng-6-2", "blend-two-sounds", 3, "Blend four sounds: f, r, o, g. Which word is it?", "Say f and r close together. Then add og. That makes frog.", "frog", ["fog", "from"], "blend-error"],

  // Word families and words that stand for a name
  ["q-ng-7-1", "rhyming-words", 2, "Which word is in the same family as pet and wet?", "Pet and wet both end with et. Net ends with et too.", "net", ["not", "ten"], "sound-matching"],
  ["q-ng-7-2", "sight-word-the", 2, "The ball is red. Which word can we say in place of the ball?", "The ball is one thing. For one thing we say it.", "it", ["he", "we"], "word-choice"],

  // Words and sentences
  ["q-ng-8-1", "word-meaning", 1, "Which word means more than one ball?", "We add s when there is more than one. One ball, two balls.", "balls", ["ball", "bell"], "word-choice"],
  ["q-ng-8-2", "read-a-sentence", 1, "Which one is right?", "Orange starts with a vowel sound, so we say an. An orange.", "an orange", ["a orange", "an ball"], "word-choice"],
  ["q-ng-8-3", "read-a-sentence", 1, "Moyo wants some water. What is the polite way to ask?", "Please is the polite word when you ask for something.", "Water, please.", ["Give me water!", "I am thirsty!"], "word-choice"],
  ["q-ng-8-4", "word-meaning", 2, "Which word is something you do?", "Try each one. You can jump, so jump is a doing word.", "jump", ["table", "blue"], "word-choice"],
  ["q-ng-8-5", "syllables", 2, "Which two small words make the word sunflower?", "Say it in two parts. Sun, then flower.", "sun and flower", ["sun and flow", "sand and flower"], "word-choice"],
  ["q-ng-8-6", "alphabet-order", 1, "Which small letter goes with the big letter G?", "Say the name of the big letter. The small one with the same name is g.", "g", ["j", "q"], "letter-shapes"],
  ["q-ng-8-7", "read-a-sentence", 3, "What do we put at the end of a question?", "A question asks something. It ends with a question mark.", "a question mark", ["a comma", "a capital letter"], "word-choice"],
];

export const NIGERIA_ADDED: Question[] = SEEDS.map(([id, skillId, tier, prompt, hint, right, others, slip]) => ({
  id,
  skillId,
  tier,
  promptTemplate: prompt,
  // Read aloud says what is on screen, so the two can never disagree.
  readAloudText: prompt,
  hint,
  options: [
    { id: `${id}-a`, text: right, isCorrect: true },
    ...others.map((text, i) => ({ id: `${id}-${"bc"[i]}`, text, isCorrect: false, misconceptionTag: slip })),
  ],
  type: "multiple-choice" as const,
}));

/** Every level of the Nigeria course, in the order its questions are asked. */
export const NIGERIA_LEVELS: Record<string, string[]> = {
  s1: ["q-math-1", "q-math-1-3", "q-ng-1-1", "q-math-1-2", "q-ng-1-2", "q-math-1-5", "q-ng-1-3", "q-ng-1-5", "q-math-1-4", "q-ng-1-4", "q-math-1-9", "q-ng-1-6", "q-math-1-12", "q-ng-1-7", "q-math-1-14"],
  s2: ["q-math-2", "q-ng-2-1", "q-ng-2-4", "q-math-2-3", "q-math-2-5", "q-ng-2-2", "q-math-2-4", "q-math-2-9", "q-ng-2-3", "q-math-2-7", "q-ng-2-5", "q-math-2-11", "q-ng-2-6", "q-math-2-12", "q-math-2-10"],
  s3: ["q-math-3", "q-math-3-2", "q-math-3-3", "q-math-3-7", "q-ng-3-1", "q-ng-3-3", "q-math-3-6", "q-math-3-11", "q-ng-3-2", "q-math-3-9", "q-ng-3-4", "q-ng-3-6", "q-math-3-14", "q-math-3-15", "q-ng-3-5"],
  s4: ["q-math-4-3", "q-ng-4-1", "q-math-4-2", "q-ng-4-5", "q-math-4-1", "q-ng-4-2", "q-math-4-4", "q-ng-4-4", "q-ng-4-3", "q-ng-4-6", "q-math-4-6", "q-math-4-11", "q-math-4-13", "q-math-4-12", "q-ng-4-7"],
  r1: ["q-read-1-1", "q-ng-5-1", "q-ng-5-2", "q-ng-5-3", "q-read-1-2", "q-ng-5-4", "q-ng-5-5", "q-ng-5-6"],
  r2: ["q-read-2-1", "q-read-3-1", "q-read-2-2", "q-ng-6-1", "q-read-3-2", "q-read-2-3", "q-read-3-3", "q-ng-6-2"],
  r3: ["q-read-4-1", "q-read-5-1", "q-read-4-2", "q-ng-7-1", "q-read-5-2", "q-ng-7-2", "q-read-4-3", "q-read-5-3"],
  r4: ["q-read-6-1", "q-ng-8-1", "q-read-8-1", "q-ng-8-3", "q-ng-8-6", "q-ng-8-2", "q-read-7-1", "q-read-6-2", "q-ng-8-4", "q-read-8-2", "q-read-7-2", "q-ng-8-5", "q-read-6-3", "q-read-8-3", "q-ng-8-7"],
};
