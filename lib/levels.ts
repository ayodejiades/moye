/** The levels on the path, in order. One list, read by the path and the done screen. */
export interface Level {
  id: string;
  levelNumber: number;
  title: string;
  subtitle: string;
  trail: "Numbers" | "Reading";
}

export const SKILL_NODES: Level[] = [
  { id: "s1", levelNumber: 1, title: "Counting and Stories", subtitle: "Counting to 10", trail: "Numbers" },
  { id: "s2", levelNumber: 2, title: "Money and Snacks", subtitle: "Money and prices", trail: "Numbers" },
  { id: "s3", levelNumber: 3, title: "Bundles of Ten", subtitle: "Tens and ones", trail: "Numbers" },
  { id: "s4", levelNumber: 4, title: "Shapes and Patterns", subtitle: "Flat and solid shapes", trail: "Numbers" },
  { id: "r1", levelNumber: 5, title: "First Sounds", subtitle: "Letter sounds", trail: "Reading" },
  { id: "r2", levelNumber: 6, title: "Blending Sounds", subtitle: "Putting sounds together", trail: "Reading" },
  { id: "r3", levelNumber: 7, title: "Sight Words and Rhyme", subtitle: "Words you just know", trail: "Reading" },
  { id: "r4", levelNumber: 8, title: "Syllables and Sentences", subtitle: "Reading a short sentence", trail: "Reading" },
];
