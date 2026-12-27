/**
 * Content of record, generated from `content/` by tools/build-content.ts.
 *
 * DO NOT EDIT BY HAND. Run `pnpm content:build` after changing anything in content/.
 *
 * This module is the client safe view of the content: it carries no fs calls, so it can
 * be imported from a client component. `tests/content-data.test.mjs` proves this file and
 * the JSON in content/ never drift apart, and that every skill renders in every
 * theme and locale with no unfilled slot.
 */

import type { Question } from "./content-schema";

export interface LevelContent {
  id: string;
  title: string;
  subject: "maths" | "reading";
  skillId: string;
  skillTitle: string;
  questions: Question[];
}

/** A course with its own list: the question ids of each level, and the questions only it has. */
export interface CourseContent {
  levels: Record<string, string[]>;
  added: Question[];
}

export interface CurriculumLens {
  id: string;
  name: string;
  region: string;
  sourceNote: string;
  stageNames: string[];
  skillOrder: string[];
}

export interface LocalePack {
  id: string;
  name: string;
  country: string;
  currencySymbol: string;
  coinName: string;
  foodName: string;
  unitDistance: string;
  unitWeight: string;
}

export interface ThemeWordBank {
  id: string;
  name: string;
  icon: string;
  items: Record<string, string>;
}

export const CONTENT_LENSES: CurriculumLens[] = [
  {
    "id": "ng-ube",
    "name": "Nigeria Universal Basic Education",
    "region": "West Africa",
    "sourceNote": "Aligned to the NERDC Basic Education Curriculum for Primary 1 and 2, September 2025. Not an official NERDC document.",
    "stageNames": [
      "Primary 1 to 2",
      "Primary 3 to 4",
      "Primary 5 to 6"
    ],
    "skillOrder": [
      "s1",
      "s2",
      "s3",
      "s4",
      "r1",
      "r2",
      "r3",
      "r4"
    ]
  },
  {
    "id": "england-nc",
    "name": "England National Curriculum",
    "region": "Europe",
    "sourceNote": "Aligned to the England national curriculum key stages. Not an official DfE document.",
    "stageNames": [
      "Key Stage 1",
      "Key Stage 2"
    ],
    "skillOrder": [
      "s1",
      "s2",
      "s3",
      "s4",
      "r1",
      "r2",
      "r3",
      "r4"
    ]
  },
  {
    "id": "common-core",
    "name": "US Common Core",
    "region": "North America",
    "sourceNote": "Aligned to the Common Core State Standards. Not an official CCSS document.",
    "stageNames": [
      "Grade K to 2",
      "Grade 3 to 5"
    ],
    "skillOrder": [
      "s1",
      "s2",
      "s3",
      "s4",
      "r1",
      "r2",
      "r3",
      "r4"
    ]
  }
];

export const CONTENT_LOCALES: LocalePack[] = [
  {
    "id": "en-NG",
    "name": "Nigeria (English)",
    "country": "Nigeria",
    "currencySymbol": "₦",
    "coinName": "kobo",
    "foodName": "plantain chips",
    "unitDistance": "metres",
    "unitWeight": "kilograms"
  },
  {
    "id": "en-GB",
    "name": "England (English)",
    "country": "United Kingdom",
    "currencySymbol": "£",
    "coinName": "pence",
    "foodName": "crisps",
    "unitDistance": "metres",
    "unitWeight": "kilograms"
  },
  {
    "id": "en-US",
    "name": "United States",
    "country": "United States",
    "currencySymbol": "$",
    "coinName": "cents",
    "foodName": "cookies",
    "unitDistance": "yards",
    "unitWeight": "pounds"
  }
];

export const CONTENT_THEMES: ThemeWordBank[] = [
  {
    "id": "meadow",
    "name": "Meadow",
    "icon": "meadow",
    "items": {
      "hero": "Clover",
      "item_plural": "acorns",
      "item_singular": "acorn",
      "collector": "gardener",
      "habitat": "sunny meadow"
    }
  },
  {
    "id": "dinosaurs",
    "name": "Dinosaurs",
    "icon": "dinosaurs",
    "items": {
      "hero": "Rex",
      "item_plural": "fossil stones",
      "item_singular": "fossil stone",
      "collector": "paleontologist",
      "habitat": "prehistoric valley"
    }
  },
  {
    "id": "space",
    "name": "Space",
    "icon": "space",
    "items": {
      "hero": "Comet Moyo",
      "item_plural": "stars",
      "item_singular": "star",
      "collector": "sky watcher",
      "habitat": "night sky"
    }
  }
];

export const CONTENT_LEVELS: Record<string, LevelContent> = {
  "s1": {
    "id": "s1",
    "title": "Counting and Stories",
    "subject": "maths",
    "skillId": "count-within-10",
    "skillTitle": "Counting to 10",
    "questions": [
      {
        "id": "q-math-1",
        "skillId": "count-within-10",
        "tier": 1,
        "promptTemplate": "{theme_hero} found 4 {theme_items} in the morning and 2 more in the afternoon. How many {theme_items} altogether?",
        "readAloudText": "{theme_hero} found 4 {theme_items} in the morning and 2 more in the afternoon. How many {theme_items} altogether?",
        "hint": "Start with 4. Count up two more, to 5 and then 6.",
        "options": [
          {
            "id": "opt-1",
            "text": "5 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2",
            "text": "6 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-3",
            "text": "7 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-2",
        "skillId": "count-within-10",
        "tier": 1,
        "promptTemplate": "{theme_hero} has 3 {theme_items} in a nest and finds 3 more on the path. How many {theme_items} now?",
        "readAloudText": "{theme_hero} has 3 {theme_items} in a nest and finds 3 more on the path. How many {theme_items} now?",
        "hint": "Start with 3. Count up three more, to 4, 5 and 6.",
        "options": [
          {
            "id": "opt-1-2a",
            "text": "6 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-2b",
            "text": "5 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-2c",
            "text": "7 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-3",
        "skillId": "count-within-10",
        "tier": 1,
        "promptTemplate": "There are 5 {theme_items} near the river and 2 {theme_items} on the grass. How many in total?",
        "readAloudText": "There are 5 {theme_items} near the river and 2 {theme_items} on the grass. How many in total?",
        "hint": "Start with 5. Count up two more, to 6 and then 7.",
        "options": [
          {
            "id": "opt-1-3a",
            "text": "6 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-3b",
            "text": "7 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-3c",
            "text": "8 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-4",
        "skillId": "count-within-10",
        "tier": 2,
        "promptTemplate": "Moyo spotted 6 {theme_items} in a row, then 3 more flew down. How many are there altogether?",
        "readAloudText": "Moyo spotted 6 {theme_items} in a row, then 3 more flew down. How many are there altogether?",
        "hint": "Start with 6. Count up three more, to 7, 8 and 9.",
        "options": [
          {
            "id": "opt-1-4a",
            "text": "8 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          },
          {
            "id": "opt-1-4b",
            "text": "9 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-4c",
            "text": "10 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-5",
        "skillId": "count-within-10",
        "tier": 1,
        "promptTemplate": "{kid} gathered 7 {theme_items} and was given 1 more. How many {theme_items} does {kid} have now?",
        "readAloudText": "{kid} gathered 7 {theme_items} and was given 1 more. How many {theme_items} does {kid} have now?",
        "hint": "Start with 7. One more makes 8.",
        "options": [
          {
            "id": "opt-1-5a",
            "text": "8 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-5b",
            "text": "7 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "identity-confusion"
          },
          {
            "id": "opt-1-5c",
            "text": "9 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-6",
        "skillId": "count-within-10",
        "tier": 2,
        "promptTemplate": "{kid} brought 2 {theme_items} and Moyo brought 5 {theme_items}. How many do they have together?",
        "readAloudText": "{kid} brought 2 {theme_items} and Moyo brought 5 {theme_items}. How many do they have together?",
        "hint": "Start with 5. Count up two more, to 6 and then 7.",
        "options": [
          {
            "id": "opt-1-6a",
            "text": "6 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-6b",
            "text": "7 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-6c",
            "text": "8 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-7",
        "skillId": "count-within-10",
        "tier": 2,
        "promptTemplate": "{kid} put 4 {theme_items} in a red box and 4 {theme_items} in a blue box. How many are there in total?",
        "readAloudText": "{kid} put 4 {theme_items} in a red box and 4 {theme_items} in a blue box. How many are there in total?",
        "hint": "Start with 4. Count up four more, to 5, 6, 7 and 8.",
        "options": [
          {
            "id": "opt-1-7a",
            "text": "8 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-7b",
            "text": "9 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-7c",
            "text": "7 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-8",
        "skillId": "count-within-10",
        "tier": 1,
        "promptTemplate": "{theme_hero} had 1 {theme_items} in a bag and found 8 more on the way home. How many is that altogether?",
        "readAloudText": "{theme_hero} had 1 {theme_items} in a bag and found 8 more on the way home. How many is that altogether?",
        "hint": "Start with 8. One more makes 9.",
        "options": [
          {
            "id": "opt-1-8a",
            "text": "9 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-8b",
            "text": "10 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-8c",
            "text": "8 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "identity-confusion"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-9",
        "skillId": "count-within-10",
        "tier": 2,
        "promptTemplate": "{kid} counted 5 {theme_items} in the morning and 4 more in the afternoon. How many altogether?",
        "readAloudText": "{kid} counted 5 {theme_items} in the morning and 4 more in the afternoon. How many altogether?",
        "hint": "5 and 5 make 10. 5 and 4 is one less, so it makes 9.",
        "options": [
          {
            "id": "opt-1-9a",
            "text": "8 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-9b",
            "text": "9 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-9c",
            "text": "10 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-10",
        "skillId": "count-within-10",
        "tier": 2,
        "promptTemplate": "There were 3 green {theme_items} and 6 gold {theme_items}. How many {theme_items} are there in all?",
        "readAloudText": "There were 3 green {theme_items} and 6 gold {theme_items}. How many {theme_items} are there in all?",
        "hint": "Start with 6. Count up three more, to 7, 8 and 9.",
        "options": [
          {
            "id": "opt-1-10a",
            "text": "9 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-10b",
            "text": "8 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-10c",
            "text": "7 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-11",
        "skillId": "count-within-10",
        "tier": 2,
        "promptTemplate": "Moyo found 2 {theme_items} in a box and 7 more in a bag. How many altogether?",
        "readAloudText": "Moyo found 2 {theme_items} in a box and 7 more in a bag. How many altogether?",
        "hint": "Start with 7. Count up two more, to 8 and then 9.",
        "options": [
          {
            "id": "opt-1-11a",
            "text": "8 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-11b",
            "text": "9 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-11c",
            "text": "10 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-12",
        "skillId": "count-within-10",
        "tier": 3,
        "promptTemplate": "There were 8 {theme_items} in a basket. Moyo added 2 more. How many {theme_items} are in the basket now?",
        "readAloudText": "There were 8 {theme_items} in a basket. Moyo added 2 more. How many {theme_items} are in the basket now?",
        "hint": "Start with 8. Count up two more, to 9 and then 10.",
        "options": [
          {
            "id": "opt-1-12a",
            "text": "9 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-12b",
            "text": "10 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-12c",
            "text": "11 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-13",
        "skillId": "count-within-10",
        "tier": 3,
        "promptTemplate": "{kid} lined up 6 {theme_items} and a friend added 4 more. How many are there altogether?",
        "readAloudText": "{kid} lined up 6 {theme_items} and a friend added 4 more. How many are there altogether?",
        "hint": "Start with 6. Count up four more, to 7, 8, 9 and 10.",
        "options": [
          {
            "id": "opt-1-13a",
            "text": "10 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-13b",
            "text": "9 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-13c",
            "text": "8 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-14",
        "skillId": "count-within-10",
        "tier": 3,
        "promptTemplate": "There are 5 {theme_items} on one shelf and 5 {theme_items} on another shelf. How many altogether?",
        "readAloudText": "There are 5 {theme_items} on one shelf and 5 {theme_items} on another shelf. How many altogether?",
        "hint": "Hold up 5 fingers and then 5 more. Count them all and you get 10.",
        "options": [
          {
            "id": "opt-1-14a",
            "text": "9 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-14b",
            "text": "10 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-14c",
            "text": "11 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-1-15",
        "skillId": "count-within-10",
        "tier": 3,
        "promptTemplate": "{kid} has 9 {theme_items} and finds 1 more. How many {theme_items} now?",
        "readAloudText": "{kid} has 9 {theme_items} and finds 1 more. How many {theme_items} now?",
        "hint": "Start with 9. One more makes 10.",
        "options": [
          {
            "id": "opt-1-15a",
            "text": "10 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "opt-1-15b",
            "text": "11 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-1-15c",
            "text": "9 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "identity-confusion"
          }
        ],
        "type": "multiple-choice"
      }
    ]
  },
  "s2": {
    "id": "s2",
    "title": "Money and Snacks",
    "subject": "maths",
    "skillId": "money-simple",
    "skillTitle": "Money and Snacks",
    "questions": [
      {
        "id": "q-math-2",
        "skillId": "money-simple",
        "tier": 1,
        "promptTemplate": "Moyo bought a snack for {currency}5 and a drink for {currency}3. How much did Moyo spend in total?",
        "readAloudText": "Moyo bought a snack for {currency}5 and a drink for {currency}3. How much did Moyo spend in total?",
        "hint": "Start with 5. Add 3 more to make 8.",
        "options": [
          {
            "id": "opt-2-1a",
            "text": "{currency}7",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          },
          {
            "id": "opt-2-1b",
            "text": "{currency}8",
            "isCorrect": true
          },
          {
            "id": "opt-2-1c",
            "text": "{currency}9",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-2",
        "skillId": "money-simple",
        "tier": 1,
        "promptTemplate": "{kid} bought fruit for {currency}4 and biscuits for {currency}4. How much was that altogether?",
        "readAloudText": "{kid} bought fruit for {currency}4 and biscuits for {currency}4. How much was that altogether?",
        "hint": "4 and 4 make 8.",
        "options": [
          {
            "id": "opt-2-2a",
            "text": "{currency}8",
            "isCorrect": true
          },
          {
            "id": "opt-2-2b",
            "text": "{currency}7",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-2c",
            "text": "{currency}9",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-3",
        "skillId": "money-simple",
        "tier": 1,
        "promptTemplate": "A notebook costs {currency}6 and a pencil costs {currency}2. How much for both?",
        "readAloudText": "A notebook costs {currency}6 and a pencil costs {currency}2. How much for both?",
        "hint": "Start with 6. Add 2 more to make 8.",
        "options": [
          {
            "id": "opt-2-3a",
            "text": "{currency}7",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-3b",
            "text": "{currency}8",
            "isCorrect": true
          },
          {
            "id": "opt-2-3c",
            "text": "{currency}10",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-4",
        "skillId": "money-simple",
        "tier": 2,
        "promptTemplate": "Moyo bought a meat pie for {currency}7 and a bottle of water for {currency}3. How much did Moyo pay?",
        "readAloudText": "Moyo bought a meat pie for {currency}7 and a bottle of water for {currency}3. How much did Moyo pay?",
        "hint": "Start with 7. Add 3 more to make 10.",
        "options": [
          {
            "id": "opt-2-4a",
            "text": "{currency}9",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-4b",
            "text": "{currency}10",
            "isCorrect": true
          },
          {
            "id": "opt-2-4c",
            "text": "{currency}11",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-5",
        "skillId": "money-simple",
        "tier": 2,
        "promptTemplate": "{kid} had a {currency}10 note and spent {currency}4 on plantain chips. How much change did {kid} get?",
        "readAloudText": "{kid} had a {currency}10 note and spent {currency}4 on plantain chips. How much change did {kid} get?",
        "hint": "Start with 10. Take away 4 and you have 6.",
        "options": [
          {
            "id": "opt-2-5a",
            "text": "{currency}6",
            "isCorrect": true
          },
          {
            "id": "opt-2-5b",
            "text": "{currency}5",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-5c",
            "text": "{currency}7",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-6",
        "skillId": "money-simple",
        "tier": 2,
        "promptTemplate": "Two snacks cost {currency}5 each. How much for both?",
        "readAloudText": "Two snacks cost {currency}5 each. How much for both?",
        "hint": "5 and 5 make 10.",
        "options": [
          {
            "id": "opt-2-6a",
            "text": "{currency}10",
            "isCorrect": true
          },
          {
            "id": "opt-2-6b",
            "text": "{currency}9",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-6c",
            "text": "{currency}12",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-7",
        "skillId": "money-simple",
        "tier": 2,
        "promptTemplate": "Moyo bought fruit for {currency}8 and honey candy for {currency}4. How much did Moyo spend in total?",
        "readAloudText": "Moyo bought fruit for {currency}8 and honey candy for {currency}4. How much did Moyo spend in total?",
        "hint": "8 and 2 make 10. Add 2 more to make 12.",
        "options": [
          {
            "id": "opt-2-7a",
            "text": "{currency}11",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-7b",
            "text": "{currency}12",
            "isCorrect": true
          },
          {
            "id": "opt-2-7c",
            "text": "{currency}13",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-8",
        "skillId": "money-simple",
        "tier": 2,
        "promptTemplate": "Lunch costs {currency}9 and juice costs {currency}6. How much is that together?",
        "readAloudText": "Lunch costs {currency}9 and juice costs {currency}6. How much is that together?",
        "hint": "9 and 1 make 10. Add 5 more to make 15.",
        "options": [
          {
            "id": "opt-2-8a",
            "text": "{currency}14",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-8b",
            "text": "{currency}15",
            "isCorrect": true
          },
          {
            "id": "opt-2-8c",
            "text": "{currency}16",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-9",
        "skillId": "money-simple",
        "tier": 2,
        "promptTemplate": "{kid} has {currency}15 and buys a toy for {currency}5. How much is left?",
        "readAloudText": "{kid} has {currency}15 and buys a toy for {currency}5. How much is left?",
        "hint": "Start with 15. Take away 5 and you have 10.",
        "options": [
          {
            "id": "opt-2-9a",
            "text": "{currency}10",
            "isCorrect": true
          },
          {
            "id": "opt-2-9b",
            "text": "{currency}8",
            "isCorrect": false,
            "misconceptionTag": "arithmetic-slip"
          },
          {
            "id": "opt-2-9c",
            "text": "{currency}9",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-10",
        "skillId": "money-simple",
        "tier": 3,
        "promptTemplate": "{kid} bought a scarf for {currency}10 and honey candy for {currency}8. How much was that in all?",
        "readAloudText": "{kid} bought a scarf for {currency}10 and honey candy for {currency}8. How much was that in all?",
        "hint": "10 and 8 make 18.",
        "options": [
          {
            "id": "opt-2-10a",
            "text": "{currency}17",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-10b",
            "text": "{currency}18",
            "isCorrect": true
          },
          {
            "id": "opt-2-10c",
            "text": "{currency}19",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-11",
        "skillId": "money-simple",
        "tier": 3,
        "promptTemplate": "{kid} has a {currency}20 note and buys a storybook for {currency}12. How much money is left?",
        "readAloudText": "{kid} has a {currency}20 note and buys a storybook for {currency}12. How much money is left?",
        "hint": "Take 10 from 20 and you have 10. Take 2 more and you have 8.",
        "options": [
          {
            "id": "opt-2-11a",
            "text": "{currency}8",
            "isCorrect": true
          },
          {
            "id": "opt-2-11b",
            "text": "{currency}7",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-11c",
            "text": "{currency}9",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-12",
        "skillId": "money-simple",
        "tier": 3,
        "promptTemplate": "Chin chin costs {currency}6 and puff puff costs {currency}7. How much do they cost together?",
        "readAloudText": "Chin chin costs {currency}6 and puff puff costs {currency}7. How much do they cost together?",
        "hint": "6 and 6 make 12. Add 1 more to make 13.",
        "options": [
          {
            "id": "opt-2-12a",
            "text": "{currency}12",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-12b",
            "text": "{currency}13",
            "isCorrect": true
          },
          {
            "id": "opt-2-12c",
            "text": "{currency}14",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-13",
        "skillId": "money-simple",
        "tier": 3,
        "promptTemplate": "A meal costs {currency}14 and a juice costs {currency}6. How much altogether?",
        "readAloudText": "A meal costs {currency}14 and a juice costs {currency}6. How much altogether?",
        "hint": "14 and 6 make 20.",
        "options": [
          {
            "id": "opt-2-13a",
            "text": "{currency}20",
            "isCorrect": true
          },
          {
            "id": "opt-2-13b",
            "text": "{currency}19",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-13c",
            "text": "{currency}21",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-14",
        "skillId": "money-simple",
        "tier": 3,
        "promptTemplate": "Moyo had a {currency}20 note and spent {currency}15 on honey bread. How much change did Moyo get?",
        "readAloudText": "Moyo had a {currency}20 note and spent {currency}15 on honey bread. How much change did Moyo get?",
        "hint": "Start with 20. Take away 15 and you have 5.",
        "options": [
          {
            "id": "opt-2-14a",
            "text": "{currency}5",
            "isCorrect": true
          },
          {
            "id": "opt-2-14b",
            "text": "{currency}4",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-14c",
            "text": "{currency}6",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-2-15",
        "skillId": "money-simple",
        "tier": 3,
        "promptTemplate": "A snack is {currency}11 and a drink is {currency}9. How much in total?",
        "readAloudText": "A snack is {currency}11 and a drink is {currency}9. How much in total?",
        "hint": "11 and 9 make 20.",
        "options": [
          {
            "id": "opt-2-15a",
            "text": "{currency}20",
            "isCorrect": true
          },
          {
            "id": "opt-2-15b",
            "text": "{currency}19",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "opt-2-15c",
            "text": "{currency}21",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      }
    ]
  },
  "s3": {
    "id": "s3",
    "title": "Bundles of Ten",
    "subject": "maths",
    "skillId": "place-value-tens",
    "skillTitle": "Bundles of Ten",
    "questions": [
      {
        "id": "q-math-3",
        "skillId": "place-value-tens",
        "tier": 1,
        "promptTemplate": "If you have 3 bundles of 10 {theme_items} and 4 single {theme_items}, what number is that?",
        "readAloudText": "If you have 3 bundles of 10 {theme_items} and 4 single {theme_items}, what number is that?",
        "hint": "3 tens make 30. Add 4 more to make 34.",
        "options": [
          {
            "id": "opt-3-1a",
            "text": "34",
            "isCorrect": true
          },
          {
            "id": "opt-3-1b",
            "text": "43",
            "isCorrect": false,
            "misconceptionTag": "reversed-digits"
          },
          {
            "id": "opt-3-1c",
            "text": "7",
            "isCorrect": false,
            "misconceptionTag": "added-digits"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-2",
        "skillId": "place-value-tens",
        "tier": 1,
        "promptTemplate": "{kid} counts 2 bundles of 10 twigs and 5 loose twigs. How many twigs is that?",
        "readAloudText": "{kid} counts 2 bundles of 10 twigs and 5 loose twigs. How many twigs is that?",
        "hint": "2 tens make 20. Add 5 more to make 25.",
        "options": [
          {
            "id": "opt-3-2a",
            "text": "25",
            "isCorrect": true
          },
          {
            "id": "opt-3-2b",
            "text": "52",
            "isCorrect": false,
            "misconceptionTag": "reversed-digits"
          },
          {
            "id": "opt-3-2c",
            "text": "20",
            "isCorrect": false,
            "misconceptionTag": "omitted-ones"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-3",
        "skillId": "place-value-tens",
        "tier": 1,
        "promptTemplate": "In a bag there are 4 bundles of 10 {theme_items} and 2 more. What number is that?",
        "readAloudText": "In a bag there are 4 bundles of 10 {theme_items} and 2 more. What number is that?",
        "hint": "4 tens make 40. Add 2 more to make 42.",
        "options": [
          {
            "id": "opt-3-3a",
            "text": "42",
            "isCorrect": true
          },
          {
            "id": "opt-3-3b",
            "text": "24",
            "isCorrect": false,
            "misconceptionTag": "reversed-digits"
          },
          {
            "id": "opt-3-3c",
            "text": "40",
            "isCorrect": false,
            "misconceptionTag": "omitted-ones"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-4",
        "skillId": "place-value-tens",
        "tier": 2,
        "promptTemplate": "There are 5 bundles of 10 {theme_items} and no single ones. What number is this?",
        "readAloudText": "There are 5 bundles of 10 {theme_items} and no single ones. What number is this?",
        "hint": "5 tens and no ones make 50.",
        "options": [
          {
            "id": "opt-3-4a",
            "text": "50",
            "isCorrect": true
          },
          {
            "id": "opt-3-4b",
            "text": "5",
            "isCorrect": false,
            "misconceptionTag": "place-value-loss"
          },
          {
            "id": "opt-3-4c",
            "text": "55",
            "isCorrect": false,
            "misconceptionTag": "digit-repetition"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-5",
        "skillId": "place-value-tens",
        "tier": 2,
        "promptTemplate": "{kid} ties 1 bundle of 10 sticks and has 9 loose sticks beside it. How many sticks is that?",
        "readAloudText": "{kid} ties 1 bundle of 10 sticks and has 9 loose sticks beside it. How many sticks is that?",
        "hint": "1 ten is 10. Add 9 more to make 19.",
        "options": [
          {
            "id": "opt-3-5a",
            "text": "19",
            "isCorrect": true
          },
          {
            "id": "opt-3-5b",
            "text": "91",
            "isCorrect": false,
            "misconceptionTag": "reversed-digits"
          },
          {
            "id": "opt-3-5c",
            "text": "10",
            "isCorrect": false,
            "misconceptionTag": "omitted-ones"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-6",
        "skillId": "place-value-tens",
        "tier": 2,
        "promptTemplate": "What number is 6 bundles of 10 {theme_items} and 3 single ones?",
        "readAloudText": "What number is 6 bundles of 10 {theme_items} and 3 single ones?",
        "hint": "6 tens make 60. Add 3 more to make 63.",
        "options": [
          {
            "id": "opt-3-6a",
            "text": "63",
            "isCorrect": true
          },
          {
            "id": "opt-3-6b",
            "text": "36",
            "isCorrect": false,
            "misconceptionTag": "reversed-digits"
          },
          {
            "id": "opt-3-6c",
            "text": "9",
            "isCorrect": false,
            "misconceptionTag": "added-digits"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-7",
        "skillId": "place-value-tens",
        "tier": 2,
        "promptTemplate": "How many bundles of 10 are in the number 47?",
        "readAloudText": "How many bundles of 10 are in the number 47?",
        "hint": "Look at the first digit of 47. It is 4.",
        "options": [
          {
            "id": "opt-3-7a",
            "text": "4 tens",
            "isCorrect": true
          },
          {
            "id": "opt-3-7b",
            "text": "7 tens",
            "isCorrect": false,
            "misconceptionTag": "ones-tens-swap"
          },
          {
            "id": "opt-3-7c",
            "text": "40 tens",
            "isCorrect": false,
            "misconceptionTag": "value-vs-count"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-8",
        "skillId": "place-value-tens",
        "tier": 2,
        "promptTemplate": "In the number 28, which digit shows the ones?",
        "readAloudText": "In the number 28, which digit shows the ones?",
        "hint": "Look at the digit on the right of 28. It is 8.",
        "options": [
          {
            "id": "opt-3-8a",
            "text": "8 ones",
            "isCorrect": true
          },
          {
            "id": "opt-3-8b",
            "text": "2 ones",
            "isCorrect": false,
            "misconceptionTag": "ones-tens-swap"
          },
          {
            "id": "opt-3-8c",
            "text": "10 ones",
            "isCorrect": false,
            "misconceptionTag": "random-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-9",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "{kid} puts 7 bundles of 10 {theme_items} and 5 single ones on a table. What number is that?",
        "readAloudText": "{kid} puts 7 bundles of 10 {theme_items} and 5 single ones on a table. What number is that?",
        "hint": "7 tens make 70. Add 5 more to make 75.",
        "options": [
          {
            "id": "opt-3-9a",
            "text": "75",
            "isCorrect": true
          },
          {
            "id": "opt-3-9b",
            "text": "57",
            "isCorrect": false,
            "misconceptionTag": "reversed-digits"
          },
          {
            "id": "opt-3-9c",
            "text": "70",
            "isCorrect": false,
            "misconceptionTag": "omitted-ones"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-10",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "{kid} packed 3 bundles of 10 blocks and 8 loose blocks. How many blocks is that?",
        "readAloudText": "{kid} packed 3 bundles of 10 blocks and 8 loose blocks. How many blocks is that?",
        "hint": "3 tens make 30. Add 8 more to make 38.",
        "options": [
          {
            "id": "opt-3-10a",
            "text": "38",
            "isCorrect": true
          },
          {
            "id": "opt-3-10b",
            "text": "83",
            "isCorrect": false,
            "misconceptionTag": "reversed-digits"
          },
          {
            "id": "opt-3-10c",
            "text": "11",
            "isCorrect": false,
            "misconceptionTag": "added-digits"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-11",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "Which is greater, 50 or 20?",
        "readAloudText": "Which is greater, 50 or 20?",
        "hint": "50 is 5 tens and 20 is 2 tens. 5 tens is more, so pick 50.",
        "options": [
          {
            "id": "opt-3-11a",
            "text": "50 is greater",
            "isCorrect": true
          },
          {
            "id": "opt-3-11b",
            "text": "20 is greater",
            "isCorrect": false,
            "misconceptionTag": "comparison-error"
          },
          {
            "id": "opt-3-11c",
            "text": "They are equal",
            "isCorrect": false,
            "misconceptionTag": "equality-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-12",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "What number is 8 bundles of 10 {theme_items} and 1 single one?",
        "readAloudText": "What number is 8 bundles of 10 {theme_items} and 1 single one?",
        "hint": "8 tens make 80. Add 1 more to make 81.",
        "options": [
          {
            "id": "opt-3-12a",
            "text": "81",
            "isCorrect": true
          },
          {
            "id": "opt-3-12b",
            "text": "18",
            "isCorrect": false,
            "misconceptionTag": "reversed-digits"
          },
          {
            "id": "opt-3-12c",
            "text": "80",
            "isCorrect": false,
            "misconceptionTag": "omitted-ones"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-13",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "The number 64 is made of 6 tens and how many ones?",
        "readAloudText": "The number 64 is made of 6 tens and how many ones?",
        "hint": "Look at the second digit of 64. It is 4.",
        "options": [
          {
            "id": "opt-3-13a",
            "text": "4 ones",
            "isCorrect": true
          },
          {
            "id": "opt-3-13b",
            "text": "6 ones",
            "isCorrect": false,
            "misconceptionTag": "tens-swap"
          },
          {
            "id": "opt-3-13c",
            "text": "10 ones",
            "isCorrect": false,
            "misconceptionTag": "random-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-14",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "{kid} stacked 9 bundles of 10 blocks and 9 loose blocks. What number is that?",
        "readAloudText": "{kid} stacked 9 bundles of 10 blocks and 9 loose blocks. What number is that?",
        "hint": "9 tens make 90. Add 9 more to make 99.",
        "options": [
          {
            "id": "opt-3-14a",
            "text": "99",
            "isCorrect": true
          },
          {
            "id": "opt-3-14b",
            "text": "90",
            "isCorrect": false,
            "misconceptionTag": "omitted-ones"
          },
          {
            "id": "opt-3-14c",
            "text": "18",
            "isCorrect": false,
            "misconceptionTag": "added-digits"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-3-15",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "What number do 10 bundles of 10 {theme_items} make?",
        "readAloudText": "What number do 10 bundles of 10 {theme_items} make?",
        "hint": "Count in tens, ten times. You get to 100.",
        "options": [
          {
            "id": "opt-3-15a",
            "text": "100",
            "isCorrect": true
          },
          {
            "id": "opt-3-15b",
            "text": "10",
            "isCorrect": false,
            "misconceptionTag": "zero-drop"
          },
          {
            "id": "opt-3-15c",
            "text": "90",
            "isCorrect": false,
            "misconceptionTag": "under-count"
          }
        ],
        "type": "multiple-choice"
      }
    ]
  },
  "s4": {
    "id": "s4",
    "title": "Shapes and Patterns",
    "subject": "maths",
    "skillId": "shapes-geometry",
    "skillTitle": "Shapes and Patterns",
    "questions": [
      {
        "id": "q-math-4-1",
        "skillId": "shapes-geometry",
        "tier": 1,
        "promptTemplate": "{kid} builds with blocks. How many straight sides does a triangle have?",
        "readAloudText": "{kid} builds with blocks. How many straight sides does a triangle have?",
        "hint": "Tri means three. A triangle has 3 sides.",
        "options": [
          {
            "id": "opt-4-1a",
            "text": "3 sides",
            "isCorrect": true
          },
          {
            "id": "opt-4-1b",
            "text": "4 sides",
            "isCorrect": false,
            "misconceptionTag": "shape-side-slip"
          },
          {
            "id": "opt-4-1c",
            "text": "2 sides",
            "isCorrect": false,
            "misconceptionTag": "under-count"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-2",
        "skillId": "shapes-geometry",
        "tier": 1,
        "promptTemplate": "How many corners does a square have?",
        "readAloudText": "How many corners does a square have?",
        "hint": "A square has 4 sides. It has 4 corners too.",
        "options": [
          {
            "id": "opt-4-2a",
            "text": "4 corners",
            "isCorrect": true
          },
          {
            "id": "opt-4-2b",
            "text": "3 corners",
            "isCorrect": false,
            "misconceptionTag": "triangle-confusion"
          },
          {
            "id": "opt-4-2c",
            "text": "5 corners",
            "isCorrect": false,
            "misconceptionTag": "over-count"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-3",
        "skillId": "shapes-geometry",
        "tier": 1,
        "promptTemplate": "Which shape has no straight sides and no corners?",
        "readAloudText": "Which shape has no straight sides and no corners?",
        "hint": "Think of a wheel. It is round all the way.",
        "options": [
          {
            "id": "opt-4-3a",
            "text": "Circle",
            "isCorrect": true
          },
          {
            "id": "opt-4-3b",
            "text": "Square",
            "isCorrect": false,
            "misconceptionTag": "straight-side-error"
          },
          {
            "id": "opt-4-3c",
            "text": "Triangle",
            "isCorrect": false,
            "misconceptionTag": "straight-side-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-4",
        "skillId": "shapes-geometry",
        "tier": 1,
        "promptTemplate": "{kid} draws a rectangle that looks like a door. How many corners does it have?",
        "readAloudText": "{kid} draws a rectangle that looks like a door. How many corners does it have?",
        "hint": "Put a finger on each corner of a door. There are 4.",
        "options": [
          {
            "id": "opt-4-4a",
            "text": "4 corners",
            "isCorrect": true
          },
          {
            "id": "opt-4-4b",
            "text": "3 corners",
            "isCorrect": false,
            "misconceptionTag": "triangle-confusion"
          },
          {
            "id": "opt-4-4c",
            "text": "6 corners",
            "isCorrect": false,
            "misconceptionTag": "over-count"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-5",
        "skillId": "shapes-geometry",
        "tier": 2,
        "promptTemplate": "How many sides does a pentagon have?",
        "readAloudText": "How many sides does a pentagon have?",
        "hint": "Penta means five.",
        "options": [
          {
            "id": "opt-4-5a",
            "text": "5 sides",
            "isCorrect": true
          },
          {
            "id": "opt-4-5b",
            "text": "6 sides",
            "isCorrect": false,
            "misconceptionTag": "hexagon-confusion"
          },
          {
            "id": "opt-4-5c",
            "text": "4 sides",
            "isCorrect": false,
            "misconceptionTag": "square-confusion"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-6",
        "skillId": "shapes-geometry",
        "tier": 2,
        "promptTemplate": "How many faces does a cube have?",
        "readAloudText": "How many faces does a cube have?",
        "hint": "Think of a dice. Its numbers go from 1 to 6.",
        "options": [
          {
            "id": "opt-4-6a",
            "text": "6 faces",
            "isCorrect": true
          },
          {
            "id": "opt-4-6b",
            "text": "4 faces",
            "isCorrect": false,
            "misconceptionTag": "under-count"
          },
          {
            "id": "opt-4-6c",
            "text": "8 faces",
            "isCorrect": false,
            "misconceptionTag": "corners-vs-faces"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-7",
        "skillId": "shapes-geometry",
        "tier": 2,
        "promptTemplate": "{kid} looks at a honeycomb cell with 6 straight sides. What shape is it?",
        "readAloudText": "{kid} looks at a honeycomb cell with 6 straight sides. What shape is it?",
        "hint": "Hex means six.",
        "options": [
          {
            "id": "opt-4-7a",
            "text": "Hexagon",
            "isCorrect": true
          },
          {
            "id": "opt-4-7b",
            "text": "Pentagon",
            "isCorrect": false,
            "misconceptionTag": "5-sides-slip"
          },
          {
            "id": "opt-4-7c",
            "text": "Octagon",
            "isCorrect": false,
            "misconceptionTag": "8-sides-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-8",
        "skillId": "shapes-geometry",
        "tier": 2,
        "promptTemplate": "Which shape looks like a stretched circle?",
        "readAloudText": "Which shape looks like a stretched circle?",
        "hint": "It is shaped like an egg.",
        "options": [
          {
            "id": "opt-4-8a",
            "text": "Oval",
            "isCorrect": true
          },
          {
            "id": "opt-4-8b",
            "text": "Cylinder",
            "isCorrect": false,
            "misconceptionTag": "3d-confusion"
          },
          {
            "id": "opt-4-8c",
            "text": "Cube",
            "isCorrect": false,
            "misconceptionTag": "flat-vs-solid"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-9",
        "skillId": "shapes-geometry",
        "tier": 2,
        "promptTemplate": "{kid} folds a paper butterfly in half and both sides match. What is that called?",
        "readAloudText": "{kid} folds a paper butterfly in half and both sides match. What is that called?",
        "hint": "The two sides are like a mirror.",
        "options": [
          {
            "id": "opt-4-9a",
            "text": "Symmetry",
            "isCorrect": true
          },
          {
            "id": "opt-4-9b",
            "text": "Angles",
            "isCorrect": false,
            "misconceptionTag": "term-slip"
          },
          {
            "id": "opt-4-9c",
            "text": "Fractions",
            "isCorrect": false,
            "misconceptionTag": "term-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-10",
        "skillId": "shapes-geometry",
        "tier": 2,
        "promptTemplate": "A stop sign has 8 straight sides. What shape is it?",
        "readAloudText": "A stop sign has 8 straight sides. What shape is it?",
        "hint": "Octo means eight, like an octopus.",
        "options": [
          {
            "id": "opt-4-10a",
            "text": "Octagon",
            "isCorrect": true
          },
          {
            "id": "opt-4-10b",
            "text": "Hexagon",
            "isCorrect": false,
            "misconceptionTag": "6-sides-slip"
          },
          {
            "id": "opt-4-10c",
            "text": "Decagon",
            "isCorrect": false,
            "misconceptionTag": "10-sides-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-11",
        "skillId": "shapes-geometry",
        "tier": 3,
        "promptTemplate": "A shape has 3 corners and 3 straight sides. What is it?",
        "readAloudText": "A shape has 3 corners and 3 straight sides. What is it?",
        "hint": "Tri means three.",
        "options": [
          {
            "id": "opt-4-11a",
            "text": "Triangle",
            "isCorrect": true
          },
          {
            "id": "opt-4-11b",
            "text": "Square",
            "isCorrect": false,
            "misconceptionTag": "4-sides-confusion"
          },
          {
            "id": "opt-4-11c",
            "text": "Circle",
            "isCorrect": false,
            "misconceptionTag": "curves-confusion"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-12",
        "skillId": "shapes-geometry",
        "tier": 3,
        "promptTemplate": "How many square corners does a rectangle have?",
        "readAloudText": "How many square corners does a rectangle have?",
        "hint": "Every corner of a rectangle is square. There are 4.",
        "options": [
          {
            "id": "opt-4-12a",
            "text": "4 square corners",
            "isCorrect": true
          },
          {
            "id": "opt-4-12b",
            "text": "2 square corners",
            "isCorrect": false,
            "misconceptionTag": "under-count"
          },
          {
            "id": "opt-4-12c",
            "text": "6 square corners",
            "isCorrect": false,
            "misconceptionTag": "over-count"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-13",
        "skillId": "shapes-geometry",
        "tier": 3,
        "promptTemplate": "How many flat round ends does a cylinder have?",
        "readAloudText": "How many flat round ends does a cylinder have?",
        "hint": "Look at a tin of milk. It has one end on top and one at the bottom.",
        "options": [
          {
            "id": "opt-4-13a",
            "text": "2 ends",
            "isCorrect": true
          },
          {
            "id": "opt-4-13b",
            "text": "1 end",
            "isCorrect": false,
            "misconceptionTag": "cone-confusion"
          },
          {
            "id": "opt-4-13c",
            "text": "3 ends",
            "isCorrect": false,
            "misconceptionTag": "over-count"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-14",
        "skillId": "shapes-geometry",
        "tier": 3,
        "promptTemplate": "How many equal sides does a rhombus have?",
        "readAloudText": "How many equal sides does a rhombus have?",
        "hint": "A rhombus looks like a diamond. All of its sides match.",
        "options": [
          {
            "id": "opt-4-14a",
            "text": "4 equal sides",
            "isCorrect": true
          },
          {
            "id": "opt-4-14b",
            "text": "3 equal sides",
            "isCorrect": false,
            "misconceptionTag": "triangle-slip"
          },
          {
            "id": "opt-4-14c",
            "text": "5 equal sides",
            "isCorrect": false,
            "misconceptionTag": "pentagon-slip"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-math-4-15",
        "skillId": "shapes-geometry",
        "tier": 3,
        "promptTemplate": "{kid} joins two matching triangles with square corners along their longest sides. Which shape can they make?",
        "readAloudText": "{kid} joins two matching triangles with square corners along their longest sides. Which shape can they make?",
        "hint": "Think of cutting a sheet of paper from corner to corner.",
        "options": [
          {
            "id": "opt-4-15a",
            "text": "A rectangle",
            "isCorrect": true
          },
          {
            "id": "opt-4-15b",
            "text": "A circle",
            "isCorrect": false,
            "misconceptionTag": "curves-confusion"
          },
          {
            "id": "opt-4-15c",
            "text": "A pentagon",
            "isCorrect": false,
            "misconceptionTag": "sides-confusion"
          }
        ],
        "type": "multiple-choice"
      }
    ]
  },
  "r1": {
    "id": "r1",
    "title": "First Sounds",
    "subject": "reading",
    "skillId": "letter-s-sound",
    "skillTitle": "First and Middle Sounds",
    "questions": [
      {
        "id": "q-read-1-1",
        "skillId": "letter-s-sound",
        "tier": 1,
        "promptTemplate": "Which word begins with the sound sss, like a snake?",
        "readAloudText": "Which word begins with the sound sss, like a snake?",
        "hint": "The snake sound is sss. Find the word that starts with s.",
        "options": [
          {
            "id": "q-read-1-1-o1",
            "text": "sun",
            "isCorrect": true
          },
          {
            "id": "q-read-1-1-o2",
            "text": "moon",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-read-1-1-o3",
            "text": "hat",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-1-2",
        "skillId": "letter-s-sound",
        "tier": 2,
        "promptTemplate": "Listen for the sh sound. Which word has sh at the start?",
        "readAloudText": "Listen for the sh sound. Which word has sh at the start?",
        "hint": "Sh is one sound made by two letters, s and h.",
        "options": [
          {
            "id": "q-read-1-2-o1",
            "text": "ship",
            "isCorrect": true
          },
          {
            "id": "q-read-1-2-o2",
            "text": "sip",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-1-2-o3",
            "text": "hip",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-1-3",
        "skillId": "letter-s-sound",
        "tier": 3,
        "promptTemplate": "Which word has the sh sound in the middle?",
        "readAloudText": "Which word has the sh sound in the middle?",
        "hint": "Look in the middle of the word, past the first sound.",
        "options": [
          {
            "id": "q-read-1-3-o1",
            "text": "fishing",
            "isCorrect": true
          },
          {
            "id": "q-read-1-3-o2",
            "text": "finsing",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-1-3-o3",
            "text": "fissing",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      }
    ]
  },
  "r2": {
    "id": "r2",
    "title": "Blending and Hearing Sounds",
    "subject": "reading",
    "skillId": "blend-two-sounds",
    "skillTitle": "Blending Sounds",
    "questions": [
      {
        "id": "q-read-2-1",
        "skillId": "blend-two-sounds",
        "tier": 1,
        "promptTemplate": "Blend the sounds a, t. Which word did you make?",
        "readAloudText": "Blend the sounds a, t. Which word did you make?",
        "hint": "Say a, then t. Now say them fast.",
        "options": [
          {
            "id": "q-read-2-1-o1",
            "text": "at",
            "isCorrect": true
          },
          {
            "id": "q-read-2-1-o2",
            "text": "ta",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-read-2-1-o3",
            "text": "it",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-2-2",
        "skillId": "blend-two-sounds",
        "tier": 2,
        "promptTemplate": "Blend the sounds sh, op. Which word did you make?",
        "readAloudText": "Blend the sounds sh, op. Which word did you make?",
        "hint": "Keep the sh sound together. Add op to the end.",
        "options": [
          {
            "id": "q-read-2-2-o1",
            "text": "shop",
            "isCorrect": true
          },
          {
            "id": "q-read-2-2-o2",
            "text": "shap",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-2-2-o3",
            "text": "sop",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-2-3",
        "skillId": "blend-two-sounds",
        "tier": 3,
        "promptTemplate": "Blend three sounds: c, a, t. Which word is it?",
        "readAloudText": "Blend three sounds: c, a, t. Which word is it?",
        "hint": "Say all three sounds close together, with no gap.",
        "options": [
          {
            "id": "q-read-2-3-o1",
            "text": "cat",
            "isCorrect": true
          },
          {
            "id": "q-read-2-3-o2",
            "text": "act",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-2-3-o3",
            "text": "cut",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-3-1",
        "skillId": "segment-a-word",
        "tier": 1,
        "promptTemplate": "How many sounds are in the word sun?",
        "readAloudText": "How many sounds are in the word sun?",
        "hint": "Stretch it slowly, sss uuu nnn. Count each sound.",
        "options": [
          {
            "id": "q-read-3-1-o1",
            "text": "3",
            "isCorrect": true
          },
          {
            "id": "q-read-3-1-o2",
            "text": "2",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-read-3-1-o3",
            "text": "4",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-3-2",
        "skillId": "segment-a-word",
        "tier": 2,
        "promptTemplate": "Which word has three sounds?",
        "readAloudText": "Which word has three sounds?",
        "hint": "Say each sound on its own and count them.",
        "options": [
          {
            "id": "q-read-3-2-o1",
            "text": "ship",
            "isCorrect": true
          },
          {
            "id": "q-read-3-2-o2",
            "text": "hi",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-3-2-o3",
            "text": "you",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-3-3",
        "skillId": "segment-a-word",
        "tier": 3,
        "promptTemplate": "How many sounds are in the word fish?",
        "readAloudText": "How many sounds are in the word fish?",
        "hint": "Remember that sh is one sound.",
        "options": [
          {
            "id": "q-read-3-3-o1",
            "text": "3",
            "isCorrect": true
          },
          {
            "id": "q-read-3-3-o2",
            "text": "4",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-3-3-o3",
            "text": "2",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      }
    ]
  },
  "r3": {
    "id": "r3",
    "title": "Sight Words and Rhyme",
    "subject": "reading",
    "skillId": "sight-word-the",
    "skillTitle": "Words to Know",
    "questions": [
      {
        "id": "q-read-4-1",
        "skillId": "sight-word-the",
        "tier": 1,
        "promptTemplate": "Which word says the?",
        "readAloudText": "Which word says the?",
        "hint": "It has three letters and starts with th.",
        "options": [
          {
            "id": "q-read-4-1-o1",
            "text": "the",
            "isCorrect": true
          },
          {
            "id": "q-read-4-1-o2",
            "text": "they",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-read-4-1-o3",
            "text": "then",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-4-2",
        "skillId": "sight-word-the",
        "tier": 2,
        "promptTemplate": "Which word says was?",
        "readAloudText": "Which word says was?",
        "hint": "Say each one. Pick the word that is spelled right.",
        "options": [
          {
            "id": "q-read-4-2-o1",
            "text": "was",
            "isCorrect": true
          },
          {
            "id": "q-read-4-2-o2",
            "text": "waz",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-4-2-o3",
            "text": "wa",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-4-3",
        "skillId": "sight-word-the",
        "tier": 3,
        "promptTemplate": "Which sentence is in the right order?",
        "readAloudText": "Which sentence is in the right order?",
        "hint": "Say each one out loud. Pick the one that sounds like talking.",
        "options": [
          {
            "id": "q-read-4-3-o1",
            "text": "I can see the bird.",
            "isCorrect": true
          },
          {
            "id": "q-read-4-3-o2",
            "text": "I can see bird the.",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-4-3-o3",
            "text": "I can the see bird.",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-5-1",
        "skillId": "rhyming-words",
        "tier": 1,
        "promptTemplate": "Which word rhymes with cat?",
        "readAloudText": "Which word rhymes with cat?",
        "hint": "The last sound is the same.",
        "options": [
          {
            "id": "q-read-5-1-o1",
            "text": "hat",
            "isCorrect": true
          },
          {
            "id": "q-read-5-1-o2",
            "text": "dog",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-read-5-1-o3",
            "text": "sun",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-5-2",
        "skillId": "rhyming-words",
        "tier": 2,
        "promptTemplate": "Which word rhymes with ship?",
        "readAloudText": "Which word rhymes with ship?",
        "hint": "It ends with the same ip sound.",
        "options": [
          {
            "id": "q-read-5-2-o1",
            "text": "lip",
            "isCorrect": true
          },
          {
            "id": "q-read-5-2-o2",
            "text": "log",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-5-2-o3",
            "text": "hat",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-5-3",
        "skillId": "rhyming-words",
        "tier": 3,
        "promptTemplate": "Which pair of words rhymes?",
        "readAloudText": "Which pair of words rhymes?",
        "hint": "Check the very end of both words.",
        "options": [
          {
            "id": "q-read-5-3-o1",
            "text": "moon and soon",
            "isCorrect": true
          },
          {
            "id": "q-read-5-3-o2",
            "text": "moon and dog",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-5-3-o3",
            "text": "moon and cat",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      }
    ]
  },
  "r4": {
    "id": "r4",
    "title": "Syllables and Sentences",
    "subject": "reading",
    "skillId": "syllables",
    "skillTitle": "Syllables",
    "questions": [
      {
        "id": "q-read-6-1",
        "skillId": "syllables",
        "tier": 1,
        "promptTemplate": "How many syllables are in cat?",
        "readAloudText": "How many syllables are in cat?",
        "hint": "Clap once for each beat.",
        "options": [
          {
            "id": "q-read-6-1-o1",
            "text": "1",
            "isCorrect": true
          },
          {
            "id": "q-read-6-1-o2",
            "text": "2",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-read-6-1-o3",
            "text": "3",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-6-2",
        "skillId": "syllables",
        "tier": 2,
        "promptTemplate": "How many syllables are in banana?",
        "readAloudText": "How many syllables are in banana?",
        "hint": "Say it slowly and clap, ba na na. Count your claps.",
        "options": [
          {
            "id": "q-read-6-2-o1",
            "text": "3",
            "isCorrect": true
          },
          {
            "id": "q-read-6-2-o2",
            "text": "2",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-6-2-o3",
            "text": "4",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-6-3",
        "skillId": "syllables",
        "tier": 3,
        "promptTemplate": "Which word has two syllables?",
        "readAloudText": "Which word has two syllables?",
        "hint": "Clap as you read it.",
        "options": [
          {
            "id": "q-read-6-3-o1",
            "text": "happy",
            "isCorrect": true
          },
          {
            "id": "q-read-6-3-o2",
            "text": "cat",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-6-3-o3",
            "text": "sun",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-7-1",
        "skillId": "word-meaning",
        "tier": 1,
        "promptTemplate": "Moyo was thirsty. What should Moyo drink?",
        "readAloudText": "Moyo was thirsty. What should Moyo drink?",
        "hint": "Thirsty means you want a drink.",
        "options": [
          {
            "id": "q-read-7-1-o1",
            "text": "water",
            "isCorrect": true
          },
          {
            "id": "q-read-7-1-o2",
            "text": "a chair",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-read-7-1-o3",
            "text": "a book",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-7-2",
        "skillId": "word-meaning",
        "tier": 2,
        "promptTemplate": "What is the opposite of fast?",
        "readAloudText": "What is the opposite of fast?",
        "hint": "Think of how a snail moves.",
        "options": [
          {
            "id": "q-read-7-2-o1",
            "text": "slow",
            "isCorrect": true
          },
          {
            "id": "q-read-7-2-o2",
            "text": "quick",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-7-2-o3",
            "text": "bouncy",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-7-3",
        "skillId": "word-meaning",
        "tier": 3,
        "promptTemplate": "Which word means something you can eat?",
        "readAloudText": "Which word means something you can eat?",
        "hint": "One of these is food.",
        "options": [
          {
            "id": "q-read-7-3-o1",
            "text": "bread",
            "isCorrect": true
          },
          {
            "id": "q-read-7-3-o2",
            "text": "stone",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-7-3-o3",
            "text": "cloud",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-8-1",
        "skillId": "read-a-sentence",
        "tier": 1,
        "promptTemplate": "Read it: The cat sat on the mat. What was sitting?",
        "readAloudText": "Read it: The cat sat on the mat. What was sitting?",
        "hint": "Look for the word that names an animal.",
        "options": [
          {
            "id": "q-read-8-1-o1",
            "text": "the cat",
            "isCorrect": true
          },
          {
            "id": "q-read-8-1-o2",
            "text": "the mat",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-read-8-1-o3",
            "text": "the sat",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-8-2",
        "skillId": "read-a-sentence",
        "tier": 2,
        "promptTemplate": "Read it: Amina has two red balls. How many balls?",
        "readAloudText": "Read it: Amina has two red balls. How many balls?",
        "hint": "The sentence tells you how many.",
        "options": [
          {
            "id": "q-read-8-2-o1",
            "text": "2",
            "isCorrect": true
          },
          {
            "id": "q-read-8-2-o2",
            "text": "1",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-8-2-o3",
            "text": "3",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-8-3",
        "skillId": "read-a-sentence",
        "tier": 3,
        "promptTemplate": "Read it: Moyo was cold, so she put on her scarf. Why did she put it on?",
        "readAloudText": "Read it: Moyo was cold, so she put on her scarf. Why did she put it on?",
        "hint": "Look at how Moyo felt before she got the scarf.",
        "options": [
          {
            "id": "q-read-8-3-o1",
            "text": "Because she was cold",
            "isCorrect": true
          },
          {
            "id": "q-read-8-3-o2",
            "text": "Because she was hungry",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-8-3-o3",
            "text": "Because it was fun",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-9-1",
        "skillId": "alphabet-order",
        "tier": 1,
        "promptTemplate": "Which letter comes after b?",
        "readAloudText": "Which letter comes after b?",
        "hint": "Say the alphabet slowly. Listen for what comes after b.",
        "options": [
          {
            "id": "q-read-9-1-o1",
            "text": "c",
            "isCorrect": true
          },
          {
            "id": "q-read-9-1-o2",
            "text": "a",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-read-9-1-o3",
            "text": "d",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-9-2",
        "skillId": "alphabet-order",
        "tier": 2,
        "promptTemplate": "Which letter comes before m?",
        "readAloudText": "Which letter comes before m?",
        "hint": "Say the alphabet. Stop just before you reach m.",
        "options": [
          {
            "id": "q-read-9-2-o1",
            "text": "l",
            "isCorrect": true
          },
          {
            "id": "q-read-9-2-o2",
            "text": "n",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-9-2-o3",
            "text": "k",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-9-3",
        "skillId": "alphabet-order",
        "tier": 3,
        "promptTemplate": "Which letter is in the middle of the word cat?",
        "readAloudText": "Which letter is in the middle of the word cat?",
        "hint": "Say c, a, t. Pick the sound in the middle.",
        "options": [
          {
            "id": "q-read-9-3-o1",
            "text": "a",
            "isCorrect": true
          },
          {
            "id": "q-read-9-3-o2",
            "text": "c",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-9-3-o3",
            "text": "t",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-10-1",
        "skillId": "reading-fluency",
        "tier": 1,
        "promptTemplate": "Read the pattern: a, a, a, a. What comes next?",
        "readAloudText": "Read the pattern: a, a, a, a. What comes next?",
        "hint": "The pattern repeats.",
        "options": [
          {
            "id": "q-read-10-1-o1",
            "text": "a",
            "isCorrect": true
          },
          {
            "id": "q-read-10-1-o2",
            "text": "b",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-read-10-1-o3",
            "text": "c",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-10-2",
        "skillId": "reading-fluency",
        "tier": 2,
        "promptTemplate": "Read the pattern: cat, cat, dog, cat, cat. What comes next?",
        "readAloudText": "Read the pattern: cat, cat, dog, cat, cat. What comes next?",
        "hint": "Two cats come first, then one dog.",
        "options": [
          {
            "id": "q-read-10-2-o1",
            "text": "dog",
            "isCorrect": true
          },
          {
            "id": "q-read-10-2-o2",
            "text": "cat",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-10-2-o3",
            "text": "sun",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-read-10-3",
        "skillId": "reading-fluency",
        "tier": 3,
        "promptTemplate": "Read it smoothly: The little bird sang a happy song.",
        "readAloudText": "Read it smoothly: The little bird sang a happy song.",
        "hint": "Read the whole sentence in one breath.",
        "options": [
          {
            "id": "q-read-10-3-o1",
            "text": "The little bird sang a happy song.",
            "isCorrect": true
          },
          {
            "id": "q-read-10-3-o2",
            "text": "Little the sang bird happy song.",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-read-10-3-o3",
            "text": "Song happy a sang bird little the.",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      }
    ]
  }
};

export const CONTENT_COURSES: Record<string, CourseContent> = {
  "ng-ube": {
    "levels": {
      "s1": [
        "q-math-1",
        "q-math-1-3",
        "q-ng-1-1",
        "q-math-1-2",
        "q-ng-1-2",
        "q-math-1-5",
        "q-ng-1-3",
        "q-ng-1-5",
        "q-math-1-4",
        "q-ng-1-4",
        "q-math-1-9",
        "q-ng-1-6",
        "q-math-1-12",
        "q-ng-1-7",
        "q-math-1-14"
      ],
      "s2": [
        "q-math-2",
        "q-ng-2-1",
        "q-ng-2-4",
        "q-math-2-3",
        "q-math-2-5",
        "q-ng-2-2",
        "q-math-2-4",
        "q-math-2-9",
        "q-ng-2-3",
        "q-math-2-7",
        "q-ng-2-5",
        "q-math-2-11",
        "q-ng-2-6",
        "q-math-2-12",
        "q-math-2-10"
      ],
      "s3": [
        "q-math-3",
        "q-math-3-2",
        "q-math-3-3",
        "q-math-3-7",
        "q-ng-3-1",
        "q-ng-3-3",
        "q-math-3-6",
        "q-math-3-11",
        "q-ng-3-2",
        "q-math-3-9",
        "q-ng-3-4",
        "q-ng-3-6",
        "q-math-3-14",
        "q-math-3-15",
        "q-ng-3-5"
      ],
      "s4": [
        "q-math-4-3",
        "q-ng-4-1",
        "q-math-4-2",
        "q-ng-4-5",
        "q-math-4-1",
        "q-ng-4-2",
        "q-math-4-4",
        "q-ng-4-4",
        "q-ng-4-3",
        "q-ng-4-6",
        "q-math-4-6",
        "q-math-4-11",
        "q-math-4-13",
        "q-math-4-12",
        "q-ng-4-7"
      ],
      "r1": [
        "q-read-1-1",
        "q-ng-5-1",
        "q-ng-5-2",
        "q-ng-5-3",
        "q-read-1-2",
        "q-ng-5-4",
        "q-ng-5-5",
        "q-ng-5-6"
      ],
      "r2": [
        "q-read-2-1",
        "q-read-3-1",
        "q-read-2-2",
        "q-ng-6-1",
        "q-read-3-2",
        "q-read-2-3",
        "q-read-3-3",
        "q-ng-6-2"
      ],
      "r3": [
        "q-read-4-1",
        "q-read-5-1",
        "q-read-4-2",
        "q-ng-7-1",
        "q-read-5-2",
        "q-ng-7-2",
        "q-read-4-3",
        "q-read-5-3"
      ],
      "r4": [
        "q-read-6-1",
        "q-ng-8-1",
        "q-read-8-1",
        "q-ng-8-3",
        "q-ng-8-6",
        "q-ng-8-2",
        "q-read-7-1",
        "q-read-6-2",
        "q-ng-8-4",
        "q-read-8-2",
        "q-read-7-2",
        "q-ng-8-5",
        "q-read-6-3",
        "q-read-8-3",
        "q-ng-8-7"
      ]
    },
    "added": [
      {
        "id": "q-ng-1-1",
        "skillId": "count-within-10",
        "tier": 1,
        "promptTemplate": "Moyo had 5 {theme_items} and gave away 2. How many {theme_items} are left?",
        "readAloudText": "Moyo had 5 {theme_items} and gave away 2. How many {theme_items} are left?",
        "hint": "Start with 5. Count back two, to 4 and then 3.",
        "options": [
          {
            "id": "q-ng-1-1-a",
            "text": "3 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "q-ng-1-1-b",
            "text": "4 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "added-instead"
          },
          {
            "id": "q-ng-1-1-c",
            "text": "7 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "added-instead"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-1-2",
        "skillId": "count-within-10",
        "tier": 1,
        "promptTemplate": "There were 7 {theme_items} on the path. {kid} picked up 3. How many are left on the path?",
        "readAloudText": "There were 7 {theme_items} on the path. {kid} picked up 3. How many are left on the path?",
        "hint": "Start with 7. Count back three, to 6, 5 and 4.",
        "options": [
          {
            "id": "q-ng-1-2-a",
            "text": "4 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "q-ng-1-2-b",
            "text": "5 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "added-instead"
          },
          {
            "id": "q-ng-1-2-c",
            "text": "10 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "added-instead"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-1-3",
        "skillId": "count-within-10",
        "tier": 2,
        "promptTemplate": "{kid} had 9 {theme_items} and lost 4. How many {theme_items} are left?",
        "readAloudText": "{kid} had 9 {theme_items} and lost 4. How many {theme_items} are left?",
        "hint": "Start with 9. Count back four, to 8, 7, 6 and 5.",
        "options": [
          {
            "id": "q-ng-1-3-a",
            "text": "5 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "q-ng-1-3-b",
            "text": "6 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "q-ng-1-3-c",
            "text": "4 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-1-4",
        "skillId": "count-within-10",
        "tier": 2,
        "promptTemplate": "There were 4 {theme_items} in a bag. Moyo took out 4. How many are left in the bag?",
        "readAloudText": "There were 4 {theme_items} in a bag. Moyo took out 4. How many are left in the bag?",
        "hint": "All of them came out. The bag is empty, and empty is 0.",
        "options": [
          {
            "id": "q-ng-1-4-a",
            "text": "0 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "q-ng-1-4-b",
            "text": "4 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "zero-confusion"
          },
          {
            "id": "q-ng-1-4-c",
            "text": "8 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "zero-confusion"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-1-5",
        "skillId": "count-within-10",
        "tier": 2,
        "promptTemplate": "Moyo has 6 {theme_items} and wants 9. How many more does she need?",
        "readAloudText": "Moyo has 6 {theme_items} and wants 9. How many more does she need?",
        "hint": "Start with 6. Count up to 9 and you say 7, 8, 9. That is 3 more.",
        "options": [
          {
            "id": "q-ng-1-5-a",
            "text": "3 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "q-ng-1-5-b",
            "text": "2 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "missing-number"
          },
          {
            "id": "q-ng-1-5-c",
            "text": "9 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "missing-number"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-1-6",
        "skillId": "count-within-10",
        "tier": 3,
        "promptTemplate": "5 and what other number make 8?",
        "readAloudText": "5 and what other number make 8?",
        "hint": "Start with 5. Count up to 8 and you say 6, 7, 8. That is 3 more.",
        "options": [
          {
            "id": "q-ng-1-6-a",
            "text": "3",
            "isCorrect": true
          },
          {
            "id": "q-ng-1-6-b",
            "text": "4",
            "isCorrect": false,
            "misconceptionTag": "missing-number"
          },
          {
            "id": "q-ng-1-6-c",
            "text": "8",
            "isCorrect": false,
            "misconceptionTag": "missing-number"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-1-7",
        "skillId": "count-within-10",
        "tier": 3,
        "promptTemplate": "{kid} had 10 {theme_items} and gave a friend 4. How many {theme_items} are left?",
        "readAloudText": "{kid} had 10 {theme_items} and gave a friend 4. How many {theme_items} are left?",
        "hint": "Start with 10. Count back four, to 9, 8, 7 and 6.",
        "options": [
          {
            "id": "q-ng-1-7-a",
            "text": "6 {theme_items}",
            "isCorrect": true
          },
          {
            "id": "q-ng-1-7-b",
            "text": "7 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          },
          {
            "id": "q-ng-1-7-c",
            "text": "5 {theme_items}",
            "isCorrect": false,
            "misconceptionTag": "off-by-one"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-2-1",
        "skillId": "money-simple",
        "tier": 1,
        "promptTemplate": "Which of these is a real naira note?",
        "readAloudText": "Which of these is a real naira note?",
        "hint": "Nigeria has notes for {currency}5, {currency}10, {currency}20 and {currency}50.",
        "options": [
          {
            "id": "q-ng-2-1-a",
            "text": "{currency}50",
            "isCorrect": true
          },
          {
            "id": "q-ng-2-1-b",
            "text": "{currency}30",
            "isCorrect": false,
            "misconceptionTag": "note-values"
          },
          {
            "id": "q-ng-2-1-c",
            "text": "{currency}40",
            "isCorrect": false,
            "misconceptionTag": "note-values"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-2-2",
        "skillId": "money-simple",
        "tier": 2,
        "promptTemplate": "How many {currency}10 notes make {currency}50?",
        "readAloudText": "How many {currency}10 notes make {currency}50?",
        "hint": "Count in tens. You say 10, 20, 30, 40, 50. That is 5 notes.",
        "options": [
          {
            "id": "q-ng-2-2-a",
            "text": "5 notes",
            "isCorrect": true
          },
          {
            "id": "q-ng-2-2-b",
            "text": "4 notes",
            "isCorrect": false,
            "misconceptionTag": "note-values"
          },
          {
            "id": "q-ng-2-2-c",
            "text": "10 notes",
            "isCorrect": false,
            "misconceptionTag": "note-values"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-2-3",
        "skillId": "money-simple",
        "tier": 2,
        "promptTemplate": "How many {currency}5 notes make {currency}20?",
        "readAloudText": "How many {currency}5 notes make {currency}20?",
        "hint": "Count in fives. You say 5, 10, 15, 20. That is 4 notes.",
        "options": [
          {
            "id": "q-ng-2-3-a",
            "text": "4 notes",
            "isCorrect": true
          },
          {
            "id": "q-ng-2-3-b",
            "text": "3 notes",
            "isCorrect": false,
            "misconceptionTag": "note-values"
          },
          {
            "id": "q-ng-2-3-c",
            "text": "5 notes",
            "isCorrect": false,
            "misconceptionTag": "note-values"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-2-4",
        "skillId": "money-simple",
        "tier": 1,
        "promptTemplate": "{kid} has 10 kobo in one hand and 5 kobo in the other. How much is that in total?",
        "readAloudText": "{kid} has 10 kobo in one hand and 5 kobo in the other. How much is that in total?",
        "hint": "Start with 10. Add 5 more to make 15.",
        "options": [
          {
            "id": "q-ng-2-4-a",
            "text": "15 kobo",
            "isCorrect": true
          },
          {
            "id": "q-ng-2-4-b",
            "text": "14 kobo",
            "isCorrect": false,
            "misconceptionTag": "added-wrong"
          },
          {
            "id": "q-ng-2-4-c",
            "text": "5 kobo",
            "isCorrect": false,
            "misconceptionTag": "added-wrong"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-2-5",
        "skillId": "money-simple",
        "tier": 3,
        "promptTemplate": "What is half of 10 kobo?",
        "readAloudText": "What is half of 10 kobo?",
        "hint": "Share 10 into two equal parts. Each part is 5.",
        "options": [
          {
            "id": "q-ng-2-5-a",
            "text": "5 kobo",
            "isCorrect": true
          },
          {
            "id": "q-ng-2-5-b",
            "text": "2 kobo",
            "isCorrect": false,
            "misconceptionTag": "half-confusion"
          },
          {
            "id": "q-ng-2-5-c",
            "text": "10 kobo",
            "isCorrect": false,
            "misconceptionTag": "half-confusion"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-2-6",
        "skillId": "money-simple",
        "tier": 3,
        "promptTemplate": "{kid} pays for puff puff with a {currency}50 note. It costs {currency}30. How much change does {kid} get?",
        "readAloudText": "{kid} pays for puff puff with a {currency}50 note. It costs {currency}30. How much change does {kid} get?",
        "hint": "50 is 5 tens and 30 is 3 tens. Take 3 tens away and 2 tens are left. That is 20.",
        "options": [
          {
            "id": "q-ng-2-6-a",
            "text": "{currency}20",
            "isCorrect": true
          },
          {
            "id": "q-ng-2-6-b",
            "text": "{currency}30",
            "isCorrect": false,
            "misconceptionTag": "change-wrong"
          },
          {
            "id": "q-ng-2-6-c",
            "text": "{currency}10",
            "isCorrect": false,
            "misconceptionTag": "change-wrong"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-3-1",
        "skillId": "place-value-tens",
        "tier": 2,
        "promptTemplate": "In the number 28, which digit shows the units?",
        "readAloudText": "In the number 28, which digit shows the units?",
        "hint": "Look at the digit on the right of 28. It is 8.",
        "options": [
          {
            "id": "q-ng-3-1-a",
            "text": "8 units",
            "isCorrect": true
          },
          {
            "id": "q-ng-3-1-b",
            "text": "2 units",
            "isCorrect": false,
            "misconceptionTag": "digit-swap"
          },
          {
            "id": "q-ng-3-1-c",
            "text": "10 units",
            "isCorrect": false,
            "misconceptionTag": "digit-swap"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-3-2",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "The number 64 is made of 6 tens and how many units?",
        "readAloudText": "The number 64 is made of 6 tens and how many units?",
        "hint": "Look at the second digit of 64. It is 4.",
        "options": [
          {
            "id": "q-ng-3-2-a",
            "text": "4 units",
            "isCorrect": true
          },
          {
            "id": "q-ng-3-2-b",
            "text": "6 units",
            "isCorrect": false,
            "misconceptionTag": "digit-swap"
          },
          {
            "id": "q-ng-3-2-c",
            "text": "10 units",
            "isCorrect": false,
            "misconceptionTag": "digit-swap"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-3-3",
        "skillId": "place-value-tens",
        "tier": 2,
        "promptTemplate": "Which number comes just before 40?",
        "readAloudText": "Which number comes just before 40?",
        "hint": "Count up to 40. You say 37, 38, 39 and then 40. The one before it is 39.",
        "options": [
          {
            "id": "q-ng-3-3-a",
            "text": "39",
            "isCorrect": true
          },
          {
            "id": "q-ng-3-3-b",
            "text": "41",
            "isCorrect": false,
            "misconceptionTag": "counting-order"
          },
          {
            "id": "q-ng-3-3-c",
            "text": "30",
            "isCorrect": false,
            "misconceptionTag": "counting-order"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-3-4",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "Which number comes just after 99?",
        "readAloudText": "Which number comes just after 99?",
        "hint": "99 is 9 tens and 9 units. One more makes 10 tens. That is 100.",
        "options": [
          {
            "id": "q-ng-3-4-a",
            "text": "100",
            "isCorrect": true
          },
          {
            "id": "q-ng-3-4-b",
            "text": "90",
            "isCorrect": false,
            "misconceptionTag": "counting-order"
          },
          {
            "id": "q-ng-3-4-c",
            "text": "98",
            "isCorrect": false,
            "misconceptionTag": "counting-order"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-3-5",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "What number is 1 hundred, 3 tens and 4 units?",
        "readAloudText": "What number is 1 hundred, 3 tens and 4 units?",
        "hint": "1 hundred and 3 tens make 130. Add 4 more to make 134.",
        "options": [
          {
            "id": "q-ng-3-5-a",
            "text": "134",
            "isCorrect": true
          },
          {
            "id": "q-ng-3-5-b",
            "text": "143",
            "isCorrect": false,
            "misconceptionTag": "digit-swap"
          },
          {
            "id": "q-ng-3-5-c",
            "text": "34",
            "isCorrect": false,
            "misconceptionTag": "digit-swap"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-3-6",
        "skillId": "place-value-tens",
        "tier": 3,
        "promptTemplate": "{kid} has 23 sticks and finds 14 more. How many sticks is that?",
        "readAloudText": "{kid} has 23 sticks and finds 14 more. How many sticks is that?",
        "hint": "Add the units. 3 and 4 make 7. Add the tens. 20 and 10 make 30. That is 37.",
        "options": [
          {
            "id": "q-ng-3-6-a",
            "text": "37",
            "isCorrect": true
          },
          {
            "id": "q-ng-3-6-b",
            "text": "36",
            "isCorrect": false,
            "misconceptionTag": "added-wrong"
          },
          {
            "id": "q-ng-3-6-c",
            "text": "47",
            "isCorrect": false,
            "misconceptionTag": "added-wrong"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-4-1",
        "skillId": "shapes-geometry",
        "tier": 1,
        "promptTemplate": "What shape is a ball?",
        "readAloudText": "What shape is a ball?",
        "hint": "A ball is round all over. A shape that is round all over is a sphere.",
        "options": [
          {
            "id": "q-ng-4-1-a",
            "text": "Sphere",
            "isCorrect": true
          },
          {
            "id": "q-ng-4-1-b",
            "text": "Cube",
            "isCorrect": false,
            "misconceptionTag": "solid-names"
          },
          {
            "id": "q-ng-4-1-c",
            "text": "Cylinder",
            "isCorrect": false,
            "misconceptionTag": "solid-names"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-4-2",
        "skillId": "shapes-geometry",
        "tier": 1,
        "promptTemplate": "What shape is a tin of milk?",
        "readAloudText": "What shape is a tin of milk?",
        "hint": "It has a flat circle at each end and it can roll. That is a cylinder.",
        "options": [
          {
            "id": "q-ng-4-2-a",
            "text": "Cylinder",
            "isCorrect": true
          },
          {
            "id": "q-ng-4-2-b",
            "text": "Sphere",
            "isCorrect": false,
            "misconceptionTag": "solid-names"
          },
          {
            "id": "q-ng-4-2-c",
            "text": "Cube",
            "isCorrect": false,
            "misconceptionTag": "solid-names"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-4-3",
        "skillId": "shapes-geometry",
        "tier": 2,
        "promptTemplate": "What shape is a box of matches?",
        "readAloudText": "What shape is a box of matches?",
        "hint": "It is a box with flat faces, and it is longer than it is wide. That is a cuboid.",
        "options": [
          {
            "id": "q-ng-4-3-a",
            "text": "Cuboid",
            "isCorrect": true
          },
          {
            "id": "q-ng-4-3-b",
            "text": "Sphere",
            "isCorrect": false,
            "misconceptionTag": "solid-names"
          },
          {
            "id": "q-ng-4-3-c",
            "text": "Cylinder",
            "isCorrect": false,
            "misconceptionTag": "solid-names"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-4-4",
        "skillId": "shapes-geometry",
        "tier": 2,
        "promptTemplate": "Which shape has 4 sides that are always the same length?",
        "readAloudText": "Which shape has 4 sides that are always the same length?",
        "hint": "A rectangle can be long and thin. A square is the same on every side.",
        "options": [
          {
            "id": "q-ng-4-4-a",
            "text": "Square",
            "isCorrect": true
          },
          {
            "id": "q-ng-4-4-b",
            "text": "Rectangle",
            "isCorrect": false,
            "misconceptionTag": "square-rectangle"
          },
          {
            "id": "q-ng-4-4-c",
            "text": "Triangle",
            "isCorrect": false,
            "misconceptionTag": "square-rectangle"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-4-5",
        "skillId": "shapes-geometry",
        "tier": 1,
        "promptTemplate": "{kid} cuts an orange into 2 equal parts. What is one part called?",
        "readAloudText": "{kid} cuts an orange into 2 equal parts. What is one part called?",
        "hint": "Two equal parts make a whole. Each one is a half.",
        "options": [
          {
            "id": "q-ng-4-5-a",
            "text": "A half",
            "isCorrect": true
          },
          {
            "id": "q-ng-4-5-b",
            "text": "A quarter",
            "isCorrect": false,
            "misconceptionTag": "fraction-names"
          },
          {
            "id": "q-ng-4-5-c",
            "text": "A whole",
            "isCorrect": false,
            "misconceptionTag": "fraction-names"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-4-6",
        "skillId": "shapes-geometry",
        "tier": 2,
        "promptTemplate": "{kid} cuts a loaf of bread into 4 equal parts. What is one part called?",
        "readAloudText": "{kid} cuts a loaf of bread into 4 equal parts. What is one part called?",
        "hint": "Four equal parts make a whole. Each one is a quarter.",
        "options": [
          {
            "id": "q-ng-4-6-a",
            "text": "A quarter",
            "isCorrect": true
          },
          {
            "id": "q-ng-4-6-b",
            "text": "A half",
            "isCorrect": false,
            "misconceptionTag": "fraction-names"
          },
          {
            "id": "q-ng-4-6-c",
            "text": "A whole",
            "isCorrect": false,
            "misconceptionTag": "fraction-names"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-4-7",
        "skillId": "shapes-geometry",
        "tier": 3,
        "promptTemplate": "How many corners does a cuboid have?",
        "readAloudText": "How many corners does a cuboid have?",
        "hint": "Think of a box. It has 4 corners on top and 4 at the bottom. That makes 8.",
        "options": [
          {
            "id": "q-ng-4-7-a",
            "text": "8 corners",
            "isCorrect": true
          },
          {
            "id": "q-ng-4-7-b",
            "text": "4 corners",
            "isCorrect": false,
            "misconceptionTag": "solid-parts"
          },
          {
            "id": "q-ng-4-7-c",
            "text": "6 corners",
            "isCorrect": false,
            "misconceptionTag": "solid-parts"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-5-1",
        "skillId": "letter-s-sound",
        "tier": 1,
        "promptTemplate": "Which word begins with the same sound as bag?",
        "readAloudText": "Which word begins with the same sound as bag?",
        "hint": "Say bag, then say each word. Bed begins like bag.",
        "options": [
          {
            "id": "q-ng-5-1-a",
            "text": "bed",
            "isCorrect": true
          },
          {
            "id": "q-ng-5-1-b",
            "text": "cup",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-ng-5-1-c",
            "text": "sun",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-5-2",
        "skillId": "letter-s-sound",
        "tier": 1,
        "promptTemplate": "Which animal says moo?",
        "readAloudText": "Which animal says moo?",
        "hint": "It lives on a farm and gives us milk. It is a cow.",
        "options": [
          {
            "id": "q-ng-5-2-a",
            "text": "cow",
            "isCorrect": true
          },
          {
            "id": "q-ng-5-2-b",
            "text": "goat",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-ng-5-2-c",
            "text": "cat",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-5-3",
        "skillId": "letter-s-sound",
        "tier": 2,
        "promptTemplate": "Which word ends with the same sound as cat?",
        "readAloudText": "Which word ends with the same sound as cat?",
        "hint": "Listen to the end of each word. Pot ends like cat.",
        "options": [
          {
            "id": "q-ng-5-3-a",
            "text": "pot",
            "isCorrect": true
          },
          {
            "id": "q-ng-5-3-b",
            "text": "cap",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-ng-5-3-c",
            "text": "sun",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-5-4",
        "skillId": "letter-s-sound",
        "tier": 2,
        "promptTemplate": "Which word has the same middle sound as pen?",
        "readAloudText": "Which word has the same middle sound as pen?",
        "hint": "Say pen slowly, then say each word slowly. Bed has the same middle sound.",
        "options": [
          {
            "id": "q-ng-5-4-a",
            "text": "bed",
            "isCorrect": true
          },
          {
            "id": "q-ng-5-4-b",
            "text": "pin",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-ng-5-4-c",
            "text": "pot",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-5-5",
        "skillId": "letter-s-sound",
        "tier": 3,
        "promptTemplate": "Which word begins with the letters b and l?",
        "readAloudText": "Which word begins with the letters b and l?",
        "hint": "Look at the first two letters of each word. Black begins with b and then l.",
        "options": [
          {
            "id": "q-ng-5-5-a",
            "text": "black",
            "isCorrect": true
          },
          {
            "id": "q-ng-5-5-b",
            "text": "back",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-ng-5-5-c",
            "text": "lack",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-5-6",
        "skillId": "letter-s-sound",
        "tier": 3,
        "promptTemplate": "Which word begins with the same two sounds as tree?",
        "readAloudText": "Which word begins with the same two sounds as tree?",
        "hint": "Say the start of tree slowly. Truck starts the same way.",
        "options": [
          {
            "id": "q-ng-5-6-a",
            "text": "truck",
            "isCorrect": true
          },
          {
            "id": "q-ng-5-6-b",
            "text": "top",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-ng-5-6-c",
            "text": "red",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-6-1",
        "skillId": "blend-two-sounds",
        "tier": 2,
        "promptTemplate": "Change the first letter of cat to b. Which word do you get?",
        "readAloudText": "Change the first letter of cat to b. Which word do you get?",
        "hint": "Take the c away and put b in front of at. That makes bat.",
        "options": [
          {
            "id": "q-ng-6-1-a",
            "text": "bat",
            "isCorrect": true
          },
          {
            "id": "q-ng-6-1-b",
            "text": "bad",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-ng-6-1-c",
            "text": "cab",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-6-2",
        "skillId": "blend-two-sounds",
        "tier": 3,
        "promptTemplate": "Blend four sounds: f, r, o, g. Which word is it?",
        "readAloudText": "Blend four sounds: f, r, o, g. Which word is it?",
        "hint": "Say f and r close together. Then add og. That makes frog.",
        "options": [
          {
            "id": "q-ng-6-2-a",
            "text": "frog",
            "isCorrect": true
          },
          {
            "id": "q-ng-6-2-b",
            "text": "fog",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          },
          {
            "id": "q-ng-6-2-c",
            "text": "from",
            "isCorrect": false,
            "misconceptionTag": "blend-error"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-7-1",
        "skillId": "rhyming-words",
        "tier": 2,
        "promptTemplate": "Which word is in the same family as pet and wet?",
        "readAloudText": "Which word is in the same family as pet and wet?",
        "hint": "Pet and wet both end with et. Net ends with et too.",
        "options": [
          {
            "id": "q-ng-7-1-a",
            "text": "net",
            "isCorrect": true
          },
          {
            "id": "q-ng-7-1-b",
            "text": "not",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          },
          {
            "id": "q-ng-7-1-c",
            "text": "ten",
            "isCorrect": false,
            "misconceptionTag": "sound-matching"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-7-2",
        "skillId": "sight-word-the",
        "tier": 2,
        "promptTemplate": "The ball is red. Which word can we say in place of the ball?",
        "readAloudText": "The ball is red. Which word can we say in place of the ball?",
        "hint": "The ball is one thing. For one thing we say it.",
        "options": [
          {
            "id": "q-ng-7-2-a",
            "text": "it",
            "isCorrect": true
          },
          {
            "id": "q-ng-7-2-b",
            "text": "he",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          },
          {
            "id": "q-ng-7-2-c",
            "text": "we",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-8-1",
        "skillId": "word-meaning",
        "tier": 1,
        "promptTemplate": "Which word means more than one ball?",
        "readAloudText": "Which word means more than one ball?",
        "hint": "We add s when there is more than one. One ball, two balls.",
        "options": [
          {
            "id": "q-ng-8-1-a",
            "text": "balls",
            "isCorrect": true
          },
          {
            "id": "q-ng-8-1-b",
            "text": "ball",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          },
          {
            "id": "q-ng-8-1-c",
            "text": "bell",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-8-2",
        "skillId": "read-a-sentence",
        "tier": 1,
        "promptTemplate": "Which one is right?",
        "readAloudText": "Which one is right?",
        "hint": "Orange starts with a vowel sound, so we say an. An orange.",
        "options": [
          {
            "id": "q-ng-8-2-a",
            "text": "an orange",
            "isCorrect": true
          },
          {
            "id": "q-ng-8-2-b",
            "text": "a orange",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          },
          {
            "id": "q-ng-8-2-c",
            "text": "an ball",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-8-3",
        "skillId": "read-a-sentence",
        "tier": 1,
        "promptTemplate": "Moyo wants some water. What is the polite way to ask?",
        "readAloudText": "Moyo wants some water. What is the polite way to ask?",
        "hint": "Please is the polite word when you ask for something.",
        "options": [
          {
            "id": "q-ng-8-3-a",
            "text": "Water, please.",
            "isCorrect": true
          },
          {
            "id": "q-ng-8-3-b",
            "text": "Give me water!",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          },
          {
            "id": "q-ng-8-3-c",
            "text": "I am thirsty!",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-8-4",
        "skillId": "word-meaning",
        "tier": 2,
        "promptTemplate": "Which word is something you do?",
        "readAloudText": "Which word is something you do?",
        "hint": "Try each one. You can jump, so jump is a doing word.",
        "options": [
          {
            "id": "q-ng-8-4-a",
            "text": "jump",
            "isCorrect": true
          },
          {
            "id": "q-ng-8-4-b",
            "text": "table",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          },
          {
            "id": "q-ng-8-4-c",
            "text": "blue",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-8-5",
        "skillId": "syllables",
        "tier": 2,
        "promptTemplate": "Which two small words make the word sunflower?",
        "readAloudText": "Which two small words make the word sunflower?",
        "hint": "Say it in two parts. Sun, then flower.",
        "options": [
          {
            "id": "q-ng-8-5-a",
            "text": "sun and flower",
            "isCorrect": true
          },
          {
            "id": "q-ng-8-5-b",
            "text": "sun and flow",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          },
          {
            "id": "q-ng-8-5-c",
            "text": "sand and flower",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-8-6",
        "skillId": "alphabet-order",
        "tier": 1,
        "promptTemplate": "Which small letter goes with the big letter G?",
        "readAloudText": "Which small letter goes with the big letter G?",
        "hint": "Say the name of the big letter. The small one with the same name is g.",
        "options": [
          {
            "id": "q-ng-8-6-a",
            "text": "g",
            "isCorrect": true
          },
          {
            "id": "q-ng-8-6-b",
            "text": "j",
            "isCorrect": false,
            "misconceptionTag": "letter-shapes"
          },
          {
            "id": "q-ng-8-6-c",
            "text": "q",
            "isCorrect": false,
            "misconceptionTag": "letter-shapes"
          }
        ],
        "type": "multiple-choice"
      },
      {
        "id": "q-ng-8-7",
        "skillId": "read-a-sentence",
        "tier": 3,
        "promptTemplate": "What do we put at the end of a question?",
        "readAloudText": "What do we put at the end of a question?",
        "hint": "A question asks something. It ends with a question mark.",
        "options": [
          {
            "id": "q-ng-8-7-a",
            "text": "a question mark",
            "isCorrect": true
          },
          {
            "id": "q-ng-8-7-b",
            "text": "a comma",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          },
          {
            "id": "q-ng-8-7-c",
            "text": "a capital letter",
            "isCorrect": false,
            "misconceptionTag": "word-choice"
          }
        ],
        "type": "multiple-choice"
      }
    ]
  }
};

/**
 * Which locale each curriculum lens speaks in, so a lens and its money always move
 * together: picking England means pounds.
 */
export const LOCALE_BY_LENS: Record<string, string> = {
  "ng-ube": "en-NG",
  "england-nc": "en-GB",
  "common-core": "en-US",
};

/** Every question in the content, in one flat list: the shared ones, then those only one course has. */
export const ALL_CONTENT_QUESTIONS: Question[] = [
  ...Object.values(CONTENT_LEVELS).flatMap((l) => l.questions),
  ...Object.values(CONTENT_COURSES).flatMap((c) => c.added),
];

/**
 * Real counts for the landing page and the README, so a number on screen comes from the
 * content rather than from marketing (AGENTS.md: every number is measured).
 */
export function curriculumStats() {
  const levels = Object.values(CONTENT_LEVELS);
  const skills = new Set<string>();
  for (const level of levels) {
    skills.add(level.skillId);
    for (const q of level.questions) skills.add(q.skillId);
  }
  return {
    levels: levels.length,
    questions: ALL_CONTENT_QUESTIONS.length,
    skills: skills.size,
    lenses: CONTENT_LENSES.length,
    locales: CONTENT_LOCALES.length,
    themes: CONTENT_THEMES.length,
    subjects: [...new Set(levels.map((l) => l.subject))].sort(),
    tiers: [...new Set(ALL_CONTENT_QUESTIONS.map((q) => q.tier))].sort((a, b) => a - b),
  };
}
