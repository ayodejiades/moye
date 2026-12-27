import { type Question, type Skill } from "./content-schema";
import { READING_BANKS } from "./reading-bank";
import { NIGERIA_ADDED, NIGERIA_LEVELS } from "./nigeria-bank";

export const LEVEL_1_QUESTIONS: Question[] = [
  {
    id: "q-math-1",
    skillId: "count-within-10",
    tier: 1,
    promptTemplate: "{theme_hero} found 4 {theme_items} in the morning and 2 more in the afternoon. How many {theme_items} altogether?",
    readAloudText: "{theme_hero} found 4 {theme_items} in the morning and 2 more in the afternoon. How many {theme_items} altogether?",
    hint: "Start with 4. Count up two more, to 5 and then 6.",
    options: [
      { id: "opt-1", text: "5 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2", text: "6 {theme_items}", isCorrect: true },
      { id: "opt-3", text: "7 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-2",
    skillId: "count-within-10",
    tier: 1,
    promptTemplate: "{theme_hero} has 3 {theme_items} in a nest and finds 3 more on the path. How many {theme_items} now?",
    readAloudText: "{theme_hero} has 3 {theme_items} in a nest and finds 3 more on the path. How many {theme_items} now?",
    hint: "Start with 3. Count up three more, to 4, 5 and 6.",
    options: [
      { id: "opt-1-2a", text: "6 {theme_items}", isCorrect: true },
      { id: "opt-1-2b", text: "5 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-2c", text: "7 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-3",
    skillId: "count-within-10",
    tier: 1,
    promptTemplate: "There are 5 {theme_items} near the river and 2 {theme_items} on the grass. How many in total?",
    readAloudText: "There are 5 {theme_items} near the river and 2 {theme_items} on the grass. How many in total?",
    hint: "Start with 5. Count up two more, to 6 and then 7.",
    options: [
      { id: "opt-1-3a", text: "6 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-3b", text: "7 {theme_items}", isCorrect: true },
      { id: "opt-1-3c", text: "8 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-4",
    skillId: "count-within-10",
    tier: 2,
    promptTemplate: "Moyo spotted 6 {theme_items} in a row, then 3 more flew down. How many are there altogether?",
    readAloudText: "Moyo spotted 6 {theme_items} in a row, then 3 more flew down. How many are there altogether?",
    hint: "Start with 6. Count up three more, to 7, 8 and 9.",
    options: [
      { id: "opt-1-4a", text: "8 {theme_items}", isCorrect: false, misconceptionTag: "arithmetic-slip" },
      { id: "opt-1-4b", text: "9 {theme_items}", isCorrect: true },
      { id: "opt-1-4c", text: "10 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-5",
    skillId: "count-within-10",
    tier: 1,
    promptTemplate: "{kid} gathered 7 {theme_items} and was given 1 more. How many {theme_items} does {kid} have now?",
    readAloudText: "{kid} gathered 7 {theme_items} and was given 1 more. How many {theme_items} does {kid} have now?",
    hint: "Start with 7. One more makes 8.",
    options: [
      { id: "opt-1-5a", text: "8 {theme_items}", isCorrect: true },
      { id: "opt-1-5b", text: "7 {theme_items}", isCorrect: false, misconceptionTag: "identity-confusion" },
      { id: "opt-1-5c", text: "9 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-6",
    skillId: "count-within-10",
    tier: 2,
    promptTemplate: "{kid} brought 2 {theme_items} and Moyo brought 5 {theme_items}. How many do they have together?",
    readAloudText: "{kid} brought 2 {theme_items} and Moyo brought 5 {theme_items}. How many do they have together?",
    hint: "Start with 5. Count up two more, to 6 and then 7.",
    options: [
      { id: "opt-1-6a", text: "6 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-6b", text: "7 {theme_items}", isCorrect: true },
      { id: "opt-1-6c", text: "8 {theme_items}", isCorrect: false, misconceptionTag: "arithmetic-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-7",
    skillId: "count-within-10",
    tier: 2,
    promptTemplate: "{kid} put 4 {theme_items} in a red box and 4 {theme_items} in a blue box. How many are there in total?",
    readAloudText: "{kid} put 4 {theme_items} in a red box and 4 {theme_items} in a blue box. How many are there in total?",
    hint: "Start with 4. Count up four more, to 5, 6, 7 and 8.",
    options: [
      { id: "opt-1-7a", text: "8 {theme_items}", isCorrect: true },
      { id: "opt-1-7b", text: "9 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-7c", text: "7 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-8",
    skillId: "count-within-10",
    tier: 1,
    promptTemplate: "{theme_hero} had 1 {theme_items} in a bag and found 8 more on the way home. How many is that altogether?",
    readAloudText: "{theme_hero} had 1 {theme_items} in a bag and found 8 more on the way home. How many is that altogether?",
    hint: "Start with 8. One more makes 9.",
    options: [
      { id: "opt-1-8a", text: "9 {theme_items}", isCorrect: true },
      { id: "opt-1-8b", text: "10 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-8c", text: "8 {theme_items}", isCorrect: false, misconceptionTag: "identity-confusion" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-9",
    skillId: "count-within-10",
    tier: 2,
    promptTemplate: "{kid} counted 5 {theme_items} in the morning and 4 more in the afternoon. How many altogether?",
    readAloudText: "{kid} counted 5 {theme_items} in the morning and 4 more in the afternoon. How many altogether?",
    hint: "5 and 5 make 10. 5 and 4 is one less, so it makes 9.",
    options: [
      { id: "opt-1-9a", text: "8 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-9b", text: "9 {theme_items}", isCorrect: true },
      { id: "opt-1-9c", text: "10 {theme_items}", isCorrect: false, misconceptionTag: "arithmetic-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-10",
    skillId: "count-within-10",
    tier: 2,
    promptTemplate: "There were 3 green {theme_items} and 6 gold {theme_items}. How many {theme_items} are there in all?",
    readAloudText: "There were 3 green {theme_items} and 6 gold {theme_items}. How many {theme_items} are there in all?",
    hint: "Start with 6. Count up three more, to 7, 8 and 9.",
    options: [
      { id: "opt-1-10a", text: "9 {theme_items}", isCorrect: true },
      { id: "opt-1-10b", text: "8 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-10c", text: "7 {theme_items}", isCorrect: false, misconceptionTag: "arithmetic-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-11",
    skillId: "count-within-10",
    tier: 2,
    promptTemplate: "Moyo found 2 {theme_items} in a box and 7 more in a bag. How many altogether?",
    readAloudText: "Moyo found 2 {theme_items} in a box and 7 more in a bag. How many altogether?",
    hint: "Start with 7. Count up two more, to 8 and then 9.",
    options: [
      { id: "opt-1-11a", text: "8 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-11b", text: "9 {theme_items}", isCorrect: true },
      { id: "opt-1-11c", text: "10 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-12",
    skillId: "count-within-10",
    tier: 3,
    promptTemplate: "There were 8 {theme_items} in a basket. Moyo added 2 more. How many {theme_items} are in the basket now?",
    readAloudText: "There were 8 {theme_items} in a basket. Moyo added 2 more. How many {theme_items} are in the basket now?",
    hint: "Start with 8. Count up two more, to 9 and then 10.",
    options: [
      { id: "opt-1-12a", text: "9 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-12b", text: "10 {theme_items}", isCorrect: true },
      { id: "opt-1-12c", text: "11 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-13",
    skillId: "count-within-10",
    tier: 3,
    promptTemplate: "{kid} lined up 6 {theme_items} and a friend added 4 more. How many are there altogether?",
    readAloudText: "{kid} lined up 6 {theme_items} and a friend added 4 more. How many are there altogether?",
    hint: "Start with 6. Count up four more, to 7, 8, 9 and 10.",
    options: [
      { id: "opt-1-13a", text: "10 {theme_items}", isCorrect: true },
      { id: "opt-1-13b", text: "9 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-13c", text: "8 {theme_items}", isCorrect: false, misconceptionTag: "arithmetic-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-14",
    skillId: "count-within-10",
    tier: 3,
    promptTemplate: "There are 5 {theme_items} on one shelf and 5 {theme_items} on another shelf. How many altogether?",
    readAloudText: "There are 5 {theme_items} on one shelf and 5 {theme_items} on another shelf. How many altogether?",
    hint: "Hold up 5 fingers and then 5 more. Count them all and you get 10.",
    options: [
      { id: "opt-1-14a", text: "9 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-14b", text: "10 {theme_items}", isCorrect: true },
      { id: "opt-1-14c", text: "11 {theme_items}", isCorrect: false, misconceptionTag: "arithmetic-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-1-15",
    skillId: "count-within-10",
    tier: 3,
    promptTemplate: "{kid} has 9 {theme_items} and finds 1 more. How many {theme_items} now?",
    readAloudText: "{kid} has 9 {theme_items} and finds 1 more. How many {theme_items} now?",
    hint: "Start with 9. One more makes 10.",
    options: [
      { id: "opt-1-15a", text: "10 {theme_items}", isCorrect: true },
      { id: "opt-1-15b", text: "11 {theme_items}", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-1-15c", text: "9 {theme_items}", isCorrect: false, misconceptionTag: "identity-confusion" },
    ],
    type: "multiple-choice",
  },
];

export const LEVEL_2_QUESTIONS: Question[] = [
  {
    id: "q-math-2",
    skillId: "money-simple",
    tier: 1,
    promptTemplate: "Moyo bought a snack for {currency}5 and a drink for {currency}3. How much did Moyo spend in total?",
    readAloudText: "Moyo bought a snack for {currency}5 and a drink for {currency}3. How much did Moyo spend in total?",
    hint: "Start with 5. Add 3 more to make 8.",
    options: [
      { id: "opt-2-1a", text: "{currency}7", isCorrect: false, misconceptionTag: "arithmetic-slip" },
      { id: "opt-2-1b", text: "{currency}8", isCorrect: true },
      { id: "opt-2-1c", text: "{currency}9", isCorrect: false, misconceptionTag: "arithmetic-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-2",
    skillId: "money-simple",
    tier: 1,
    promptTemplate: "{kid} bought fruit for {currency}4 and biscuits for {currency}4. How much was that altogether?",
    readAloudText: "{kid} bought fruit for {currency}4 and biscuits for {currency}4. How much was that altogether?",
    hint: "4 and 4 make 8.",
    options: [
      { id: "opt-2-2a", text: "{currency}8", isCorrect: true },
      { id: "opt-2-2b", text: "{currency}7", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-2c", text: "{currency}9", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-3",
    skillId: "money-simple",
    tier: 1,
    promptTemplate: "A notebook costs {currency}6 and a pencil costs {currency}2. How much for both?",
    readAloudText: "A notebook costs {currency}6 and a pencil costs {currency}2. How much for both?",
    hint: "Start with 6. Add 2 more to make 8.",
    options: [
      { id: "opt-2-3a", text: "{currency}7", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-3b", text: "{currency}8", isCorrect: true },
      { id: "opt-2-3c", text: "{currency}10", isCorrect: false, misconceptionTag: "arithmetic-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-4",
    skillId: "money-simple",
    tier: 2,
    promptTemplate: "Moyo bought a meat pie for {currency}7 and a bottle of water for {currency}3. How much did Moyo pay?",
    readAloudText: "Moyo bought a meat pie for {currency}7 and a bottle of water for {currency}3. How much did Moyo pay?",
    hint: "Start with 7. Add 3 more to make 10.",
    options: [
      { id: "opt-2-4a", text: "{currency}9", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-4b", text: "{currency}10", isCorrect: true },
      { id: "opt-2-4c", text: "{currency}11", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-5",
    skillId: "money-simple",
    tier: 2,
    promptTemplate: "{kid} had a {currency}10 note and spent {currency}4 on plantain chips. How much change did {kid} get?",
    readAloudText: "{kid} had a {currency}10 note and spent {currency}4 on plantain chips. How much change did {kid} get?",
    hint: "Start with 10. Take away 4 and you have 6.",
    options: [
      { id: "opt-2-5a", text: "{currency}6", isCorrect: true },
      { id: "opt-2-5b", text: "{currency}5", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-5c", text: "{currency}7", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-6",
    skillId: "money-simple",
    tier: 2,
    promptTemplate: "Two snacks cost {currency}5 each. How much for both?",
    readAloudText: "Two snacks cost {currency}5 each. How much for both?",
    hint: "5 and 5 make 10.",
    options: [
      { id: "opt-2-6a", text: "{currency}10", isCorrect: true },
      { id: "opt-2-6b", text: "{currency}9", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-6c", text: "{currency}12", isCorrect: false, misconceptionTag: "arithmetic-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-7",
    skillId: "money-simple",
    tier: 2,
    promptTemplate: "Moyo bought fruit for {currency}8 and honey candy for {currency}4. How much did Moyo spend in total?",
    readAloudText: "Moyo bought fruit for {currency}8 and honey candy for {currency}4. How much did Moyo spend in total?",
    hint: "8 and 2 make 10. Add 2 more to make 12.",
    options: [
      { id: "opt-2-7a", text: "{currency}11", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-7b", text: "{currency}12", isCorrect: true },
      { id: "opt-2-7c", text: "{currency}13", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-8",
    skillId: "money-simple",
    tier: 2,
    promptTemplate: "Lunch costs {currency}9 and juice costs {currency}6. How much is that together?",
    readAloudText: "Lunch costs {currency}9 and juice costs {currency}6. How much is that together?",
    hint: "9 and 1 make 10. Add 5 more to make 15.",
    options: [
      { id: "opt-2-8a", text: "{currency}14", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-8b", text: "{currency}15", isCorrect: true },
      { id: "opt-2-8c", text: "{currency}16", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-9",
    skillId: "money-simple",
    tier: 2,
    promptTemplate: "{kid} has {currency}15 and buys a toy for {currency}5. How much is left?",
    readAloudText: "{kid} has {currency}15 and buys a toy for {currency}5. How much is left?",
    hint: "Start with 15. Take away 5 and you have 10.",
    options: [
      { id: "opt-2-9a", text: "{currency}10", isCorrect: true },
      { id: "opt-2-9b", text: "{currency}8", isCorrect: false, misconceptionTag: "arithmetic-slip" },
      { id: "opt-2-9c", text: "{currency}9", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-10",
    skillId: "money-simple",
    tier: 3,
    promptTemplate: "{kid} bought a scarf for {currency}10 and honey candy for {currency}8. How much was that in all?",
    readAloudText: "{kid} bought a scarf for {currency}10 and honey candy for {currency}8. How much was that in all?",
    hint: "10 and 8 make 18.",
    options: [
      { id: "opt-2-10a", text: "{currency}17", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-10b", text: "{currency}18", isCorrect: true },
      { id: "opt-2-10c", text: "{currency}19", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-11",
    skillId: "money-simple",
    tier: 3,
    promptTemplate: "{kid} has a {currency}20 note and buys a storybook for {currency}12. How much money is left?",
    readAloudText: "{kid} has a {currency}20 note and buys a storybook for {currency}12. How much money is left?",
    hint: "Take 10 from 20 and you have 10. Take 2 more and you have 8.",
    options: [
      { id: "opt-2-11a", text: "{currency}8", isCorrect: true },
      { id: "opt-2-11b", text: "{currency}7", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-11c", text: "{currency}9", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-12",
    skillId: "money-simple",
    tier: 3,
    promptTemplate: "Chin chin costs {currency}6 and puff puff costs {currency}7. How much do they cost together?",
    readAloudText: "Chin chin costs {currency}6 and puff puff costs {currency}7. How much do they cost together?",
    hint: "6 and 6 make 12. Add 1 more to make 13.",
    options: [
      { id: "opt-2-12a", text: "{currency}12", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-12b", text: "{currency}13", isCorrect: true },
      { id: "opt-2-12c", text: "{currency}14", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-13",
    skillId: "money-simple",
    tier: 3,
    promptTemplate: "A meal costs {currency}14 and a juice costs {currency}6. How much altogether?",
    readAloudText: "A meal costs {currency}14 and a juice costs {currency}6. How much altogether?",
    hint: "14 and 6 make 20.",
    options: [
      { id: "opt-2-13a", text: "{currency}20", isCorrect: true },
      { id: "opt-2-13b", text: "{currency}19", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-13c", text: "{currency}21", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-14",
    skillId: "money-simple",
    tier: 3,
    promptTemplate: "Moyo had a {currency}20 note and spent {currency}15 on honey bread. How much change did Moyo get?",
    readAloudText: "Moyo had a {currency}20 note and spent {currency}15 on honey bread. How much change did Moyo get?",
    hint: "Start with 20. Take away 15 and you have 5.",
    options: [
      { id: "opt-2-14a", text: "{currency}5", isCorrect: true },
      { id: "opt-2-14b", text: "{currency}4", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-14c", text: "{currency}6", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-2-15",
    skillId: "money-simple",
    tier: 3,
    promptTemplate: "A snack is {currency}11 and a drink is {currency}9. How much in total?",
    readAloudText: "A snack is {currency}11 and a drink is {currency}9. How much in total?",
    hint: "11 and 9 make 20.",
    options: [
      { id: "opt-2-15a", text: "{currency}20", isCorrect: true },
      { id: "opt-2-15b", text: "{currency}19", isCorrect: false, misconceptionTag: "off-by-one" },
      { id: "opt-2-15c", text: "{currency}21", isCorrect: false, misconceptionTag: "off-by-one" },
    ],
    type: "multiple-choice",
  },
];

export const LEVEL_3_QUESTIONS: Question[] = [
  {
    id: "q-math-3",
    skillId: "place-value-tens",
    tier: 1,
    promptTemplate: "If you have 3 bundles of 10 {theme_items} and 4 single {theme_items}, what number is that?",
    readAloudText: "If you have 3 bundles of 10 {theme_items} and 4 single {theme_items}, what number is that?",
    hint: "3 tens make 30. Add 4 more to make 34.",
    options: [
      { id: "opt-3-1a", text: "34", isCorrect: true },
      { id: "opt-3-1b", text: "43", isCorrect: false, misconceptionTag: "reversed-digits" },
      { id: "opt-3-1c", text: "7", isCorrect: false, misconceptionTag: "added-digits" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-2",
    skillId: "place-value-tens",
    tier: 1,
    promptTemplate: "{kid} counts 2 bundles of 10 twigs and 5 loose twigs. How many twigs is that?",
    readAloudText: "{kid} counts 2 bundles of 10 twigs and 5 loose twigs. How many twigs is that?",
    hint: "2 tens make 20. Add 5 more to make 25.",
    options: [
      { id: "opt-3-2a", text: "25", isCorrect: true },
      { id: "opt-3-2b", text: "52", isCorrect: false, misconceptionTag: "reversed-digits" },
      { id: "opt-3-2c", text: "20", isCorrect: false, misconceptionTag: "omitted-ones" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-3",
    skillId: "place-value-tens",
    tier: 1,
    promptTemplate: "In a bag there are 4 bundles of 10 {theme_items} and 2 more. What number is that?",
    readAloudText: "In a bag there are 4 bundles of 10 {theme_items} and 2 more. What number is that?",
    hint: "4 tens make 40. Add 2 more to make 42.",
    options: [
      { id: "opt-3-3a", text: "42", isCorrect: true },
      { id: "opt-3-3b", text: "24", isCorrect: false, misconceptionTag: "reversed-digits" },
      { id: "opt-3-3c", text: "40", isCorrect: false, misconceptionTag: "omitted-ones" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-4",
    skillId: "place-value-tens",
    tier: 2,
    promptTemplate: "There are 5 bundles of 10 {theme_items} and no single ones. What number is this?",
    readAloudText: "There are 5 bundles of 10 {theme_items} and no single ones. What number is this?",
    hint: "5 tens and no ones make 50.",
    options: [
      { id: "opt-3-4a", text: "50", isCorrect: true },
      { id: "opt-3-4b", text: "5", isCorrect: false, misconceptionTag: "place-value-loss" },
      { id: "opt-3-4c", text: "55", isCorrect: false, misconceptionTag: "digit-repetition" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-5",
    skillId: "place-value-tens",
    tier: 2,
    promptTemplate: "{kid} ties 1 bundle of 10 sticks and has 9 loose sticks beside it. How many sticks is that?",
    readAloudText: "{kid} ties 1 bundle of 10 sticks and has 9 loose sticks beside it. How many sticks is that?",
    hint: "1 ten is 10. Add 9 more to make 19.",
    options: [
      { id: "opt-3-5a", text: "19", isCorrect: true },
      { id: "opt-3-5b", text: "91", isCorrect: false, misconceptionTag: "reversed-digits" },
      { id: "opt-3-5c", text: "10", isCorrect: false, misconceptionTag: "omitted-ones" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-6",
    skillId: "place-value-tens",
    tier: 2,
    promptTemplate: "What number is 6 bundles of 10 {theme_items} and 3 single ones?",
    readAloudText: "What number is 6 bundles of 10 {theme_items} and 3 single ones?",
    hint: "6 tens make 60. Add 3 more to make 63.",
    options: [
      { id: "opt-3-6a", text: "63", isCorrect: true },
      { id: "opt-3-6b", text: "36", isCorrect: false, misconceptionTag: "reversed-digits" },
      { id: "opt-3-6c", text: "9", isCorrect: false, misconceptionTag: "added-digits" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-7",
    skillId: "place-value-tens",
    tier: 2,
    promptTemplate: "How many bundles of 10 are in the number 47?",
    readAloudText: "How many bundles of 10 are in the number 47?",
    hint: "Look at the first digit of 47. It is 4.",
    options: [
      { id: "opt-3-7a", text: "4 tens", isCorrect: true },
      { id: "opt-3-7b", text: "7 tens", isCorrect: false, misconceptionTag: "ones-tens-swap" },
      { id: "opt-3-7c", text: "40 tens", isCorrect: false, misconceptionTag: "value-vs-count" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-8",
    skillId: "place-value-tens",
    tier: 2,
    promptTemplate: "In the number 28, which digit shows the ones?",
    readAloudText: "In the number 28, which digit shows the ones?",
    hint: "Look at the digit on the right of 28. It is 8.",
    options: [
      { id: "opt-3-8a", text: "8 ones", isCorrect: true },
      { id: "opt-3-8b", text: "2 ones", isCorrect: false, misconceptionTag: "ones-tens-swap" },
      { id: "opt-3-8c", text: "10 ones", isCorrect: false, misconceptionTag: "random-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-9",
    skillId: "place-value-tens",
    tier: 3,
    promptTemplate: "{kid} puts 7 bundles of 10 {theme_items} and 5 single ones on a table. What number is that?",
    readAloudText: "{kid} puts 7 bundles of 10 {theme_items} and 5 single ones on a table. What number is that?",
    hint: "7 tens make 70. Add 5 more to make 75.",
    options: [
      { id: "opt-3-9a", text: "75", isCorrect: true },
      { id: "opt-3-9b", text: "57", isCorrect: false, misconceptionTag: "reversed-digits" },
      { id: "opt-3-9c", text: "70", isCorrect: false, misconceptionTag: "omitted-ones" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-10",
    skillId: "place-value-tens",
    tier: 3,
    promptTemplate: "{kid} packed 3 bundles of 10 blocks and 8 loose blocks. How many blocks is that?",
    readAloudText: "{kid} packed 3 bundles of 10 blocks and 8 loose blocks. How many blocks is that?",
    hint: "3 tens make 30. Add 8 more to make 38.",
    options: [
      { id: "opt-3-10a", text: "38", isCorrect: true },
      { id: "opt-3-10b", text: "83", isCorrect: false, misconceptionTag: "reversed-digits" },
      { id: "opt-3-10c", text: "11", isCorrect: false, misconceptionTag: "added-digits" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-11",
    skillId: "place-value-tens",
    tier: 3,
    promptTemplate: "Which is greater, 50 or 20?",
    readAloudText: "Which is greater, 50 or 20?",
    hint: "50 is 5 tens and 20 is 2 tens. 5 tens is more, so pick 50.",
    options: [
      { id: "opt-3-11a", text: "50 is greater", isCorrect: true },
      { id: "opt-3-11b", text: "20 is greater", isCorrect: false, misconceptionTag: "comparison-error" },
      { id: "opt-3-11c", text: "They are equal", isCorrect: false, misconceptionTag: "equality-error" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-12",
    skillId: "place-value-tens",
    tier: 3,
    promptTemplate: "What number is 8 bundles of 10 {theme_items} and 1 single one?",
    readAloudText: "What number is 8 bundles of 10 {theme_items} and 1 single one?",
    hint: "8 tens make 80. Add 1 more to make 81.",
    options: [
      { id: "opt-3-12a", text: "81", isCorrect: true },
      { id: "opt-3-12b", text: "18", isCorrect: false, misconceptionTag: "reversed-digits" },
      { id: "opt-3-12c", text: "80", isCorrect: false, misconceptionTag: "omitted-ones" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-13",
    skillId: "place-value-tens",
    tier: 3,
    promptTemplate: "The number 64 is made of 6 tens and how many ones?",
    readAloudText: "The number 64 is made of 6 tens and how many ones?",
    hint: "Look at the second digit of 64. It is 4.",
    options: [
      { id: "opt-3-13a", text: "4 ones", isCorrect: true },
      { id: "opt-3-13b", text: "6 ones", isCorrect: false, misconceptionTag: "tens-swap" },
      { id: "opt-3-13c", text: "10 ones", isCorrect: false, misconceptionTag: "random-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-14",
    skillId: "place-value-tens",
    tier: 3,
    promptTemplate: "{kid} stacked 9 bundles of 10 blocks and 9 loose blocks. What number is that?",
    readAloudText: "{kid} stacked 9 bundles of 10 blocks and 9 loose blocks. What number is that?",
    hint: "9 tens make 90. Add 9 more to make 99.",
    options: [
      { id: "opt-3-14a", text: "99", isCorrect: true },
      { id: "opt-3-14b", text: "90", isCorrect: false, misconceptionTag: "omitted-ones" },
      { id: "opt-3-14c", text: "18", isCorrect: false, misconceptionTag: "added-digits" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-3-15",
    skillId: "place-value-tens",
    tier: 3,
    promptTemplate: "What number do 10 bundles of 10 {theme_items} make?",
    readAloudText: "What number do 10 bundles of 10 {theme_items} make?",
    hint: "Count in tens, ten times. You get to 100.",
    options: [
      { id: "opt-3-15a", text: "100", isCorrect: true },
      { id: "opt-3-15b", text: "10", isCorrect: false, misconceptionTag: "zero-drop" },
      { id: "opt-3-15c", text: "90", isCorrect: false, misconceptionTag: "under-count" },
    ],
    type: "multiple-choice",
  },
];

export const LEVEL_4_QUESTIONS: Question[] = [
  {
    id: "q-math-4-1",
    skillId: "shapes-geometry",
    tier: 1,
    promptTemplate: "{kid} builds with blocks. How many straight sides does a triangle have?",
    readAloudText: "{kid} builds with blocks. How many straight sides does a triangle have?",
    hint: "Tri means three. A triangle has 3 sides.",
    options: [
      { id: "opt-4-1a", text: "3 sides", isCorrect: true },
      { id: "opt-4-1b", text: "4 sides", isCorrect: false, misconceptionTag: "shape-side-slip" },
      { id: "opt-4-1c", text: "2 sides", isCorrect: false, misconceptionTag: "under-count" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-2",
    skillId: "shapes-geometry",
    tier: 1,
    promptTemplate: "How many corners does a square have?",
    readAloudText: "How many corners does a square have?",
    hint: "A square has 4 sides. It has 4 corners too.",
    options: [
      { id: "opt-4-2a", text: "4 corners", isCorrect: true },
      { id: "opt-4-2b", text: "3 corners", isCorrect: false, misconceptionTag: "triangle-confusion" },
      { id: "opt-4-2c", text: "5 corners", isCorrect: false, misconceptionTag: "over-count" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-3",
    skillId: "shapes-geometry",
    tier: 1,
    promptTemplate: "Which shape has no straight sides and no corners?",
    readAloudText: "Which shape has no straight sides and no corners?",
    hint: "Think of a wheel. It is round all the way.",
    options: [
      { id: "opt-4-3a", text: "Circle", isCorrect: true },
      { id: "opt-4-3b", text: "Square", isCorrect: false, misconceptionTag: "straight-side-error" },
      { id: "opt-4-3c", text: "Triangle", isCorrect: false, misconceptionTag: "straight-side-error" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-4",
    skillId: "shapes-geometry",
    tier: 1,
    promptTemplate: "{kid} draws a rectangle that looks like a door. How many corners does it have?",
    readAloudText: "{kid} draws a rectangle that looks like a door. How many corners does it have?",
    hint: "Put a finger on each corner of a door. There are 4.",
    options: [
      { id: "opt-4-4a", text: "4 corners", isCorrect: true },
      { id: "opt-4-4b", text: "3 corners", isCorrect: false, misconceptionTag: "triangle-confusion" },
      { id: "opt-4-4c", text: "6 corners", isCorrect: false, misconceptionTag: "over-count" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-5",
    skillId: "shapes-geometry",
    tier: 2,
    promptTemplate: "How many sides does a pentagon have?",
    readAloudText: "How many sides does a pentagon have?",
    hint: "Penta means five.",
    options: [
      { id: "opt-4-5a", text: "5 sides", isCorrect: true },
      { id: "opt-4-5b", text: "6 sides", isCorrect: false, misconceptionTag: "hexagon-confusion" },
      { id: "opt-4-5c", text: "4 sides", isCorrect: false, misconceptionTag: "square-confusion" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-6",
    skillId: "shapes-geometry",
    tier: 2,
    promptTemplate: "How many faces does a cube have?",
    readAloudText: "How many faces does a cube have?",
    hint: "Think of a dice. Its numbers go from 1 to 6.",
    options: [
      { id: "opt-4-6a", text: "6 faces", isCorrect: true },
      { id: "opt-4-6b", text: "4 faces", isCorrect: false, misconceptionTag: "under-count" },
      { id: "opt-4-6c", text: "8 faces", isCorrect: false, misconceptionTag: "corners-vs-faces" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-7",
    skillId: "shapes-geometry",
    tier: 2,
    promptTemplate: "{kid} looks at a honeycomb cell with 6 straight sides. What shape is it?",
    readAloudText: "{kid} looks at a honeycomb cell with 6 straight sides. What shape is it?",
    hint: "Hex means six.",
    options: [
      { id: "opt-4-7a", text: "Hexagon", isCorrect: true },
      { id: "opt-4-7b", text: "Pentagon", isCorrect: false, misconceptionTag: "5-sides-slip" },
      { id: "opt-4-7c", text: "Octagon", isCorrect: false, misconceptionTag: "8-sides-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-8",
    skillId: "shapes-geometry",
    tier: 2,
    promptTemplate: "Which shape looks like a stretched circle?",
    readAloudText: "Which shape looks like a stretched circle?",
    hint: "It is shaped like an egg.",
    options: [
      { id: "opt-4-8a", text: "Oval", isCorrect: true },
      { id: "opt-4-8b", text: "Cylinder", isCorrect: false, misconceptionTag: "3d-confusion" },
      { id: "opt-4-8c", text: "Cube", isCorrect: false, misconceptionTag: "flat-vs-solid" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-9",
    skillId: "shapes-geometry",
    tier: 2,
    promptTemplate: "{kid} folds a paper butterfly in half and both sides match. What is that called?",
    readAloudText: "{kid} folds a paper butterfly in half and both sides match. What is that called?",
    hint: "The two sides are like a mirror.",
    options: [
      { id: "opt-4-9a", text: "Symmetry", isCorrect: true },
      { id: "opt-4-9b", text: "Angles", isCorrect: false, misconceptionTag: "term-slip" },
      { id: "opt-4-9c", text: "Fractions", isCorrect: false, misconceptionTag: "term-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-10",
    skillId: "shapes-geometry",
    tier: 2,
    promptTemplate: "A stop sign has 8 straight sides. What shape is it?",
    readAloudText: "A stop sign has 8 straight sides. What shape is it?",
    hint: "Octo means eight, like an octopus.",
    options: [
      { id: "opt-4-10a", text: "Octagon", isCorrect: true },
      { id: "opt-4-10b", text: "Hexagon", isCorrect: false, misconceptionTag: "6-sides-slip" },
      { id: "opt-4-10c", text: "Decagon", isCorrect: false, misconceptionTag: "10-sides-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-11",
    skillId: "shapes-geometry",
    tier: 3,
    promptTemplate: "A shape has 3 corners and 3 straight sides. What is it?",
    readAloudText: "A shape has 3 corners and 3 straight sides. What is it?",
    hint: "Tri means three.",
    options: [
      { id: "opt-4-11a", text: "Triangle", isCorrect: true },
      { id: "opt-4-11b", text: "Square", isCorrect: false, misconceptionTag: "4-sides-confusion" },
      { id: "opt-4-11c", text: "Circle", isCorrect: false, misconceptionTag: "curves-confusion" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-12",
    skillId: "shapes-geometry",
    tier: 3,
    promptTemplate: "How many square corners does a rectangle have?",
    readAloudText: "How many square corners does a rectangle have?",
    hint: "Every corner of a rectangle is square. There are 4.",
    options: [
      { id: "opt-4-12a", text: "4 square corners", isCorrect: true },
      { id: "opt-4-12b", text: "2 square corners", isCorrect: false, misconceptionTag: "under-count" },
      { id: "opt-4-12c", text: "6 square corners", isCorrect: false, misconceptionTag: "over-count" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-13",
    skillId: "shapes-geometry",
    tier: 3,
    promptTemplate: "How many flat round ends does a cylinder have?",
    readAloudText: "How many flat round ends does a cylinder have?",
    hint: "Look at a tin of milk. It has one end on top and one at the bottom.",
    options: [
      { id: "opt-4-13a", text: "2 ends", isCorrect: true },
      { id: "opt-4-13b", text: "1 end", isCorrect: false, misconceptionTag: "cone-confusion" },
      { id: "opt-4-13c", text: "3 ends", isCorrect: false, misconceptionTag: "over-count" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-14",
    skillId: "shapes-geometry",
    tier: 3,
    promptTemplate: "How many equal sides does a rhombus have?",
    readAloudText: "How many equal sides does a rhombus have?",
    hint: "A rhombus looks like a diamond. All of its sides match.",
    options: [
      { id: "opt-4-14a", text: "4 equal sides", isCorrect: true },
      { id: "opt-4-14b", text: "3 equal sides", isCorrect: false, misconceptionTag: "triangle-slip" },
      { id: "opt-4-14c", text: "5 equal sides", isCorrect: false, misconceptionTag: "pentagon-slip" },
    ],
    type: "multiple-choice",
  },
  {
    id: "q-math-4-15",
    skillId: "shapes-geometry",
    tier: 3,
    promptTemplate: "{kid} joins two matching triangles with square corners along their longest sides. Which shape can they make?",
    readAloudText: "{kid} joins two matching triangles with square corners along their longest sides. Which shape can they make?",
    hint: "Think of cutting a sheet of paper from corner to corner.",
    options: [
      { id: "opt-4-15a", text: "A rectangle", isCorrect: true },
      { id: "opt-4-15b", text: "A circle", isCorrect: false, misconceptionTag: "curves-confusion" },
      { id: "opt-4-15c", text: "A pentagon", isCorrect: false, misconceptionTag: "sides-confusion" },
    ],
    type: "multiple-choice",
  },
];

export const LEVEL_BANKS: Record<string, Question[]> = {
  s1: LEVEL_1_QUESTIONS,
  s2: LEVEL_2_QUESTIONS,
  s3: LEVEL_3_QUESTIONS,
  s4: LEVEL_4_QUESTIONS,
};

/** The questions courses share. A course with no list of its own uses these as they are. */
const SHARED: Record<string, Question[]> = { ...LEVEL_BANKS, ...READING_BANKS };

const EVERY = new Map([...Object.values(SHARED).flat(), ...NIGERIA_ADDED].map((q) => [q.id, q]));

/** Courses with their own list, level by level. A question that does not exist stops the app from building. */
export const COURSE_BANKS: Record<string, Record<string, Question[]>> = {
  "ng-ube": Object.fromEntries(
    Object.entries(NIGERIA_LEVELS).map(([level, ids]) => [
      level,
      ids.map((id) => {
        const q = EVERY.get(id);
        if (!q) throw new Error(`The Nigeria course names ${id}, which does not exist`);
        return q;
      }),
    ]),
  ),
};

const bankOf = (curriculum?: string) => COURSE_BANKS[curriculum ?? ""] ?? SHARED;

/** How many questions a child on this course can meet, maths and reading, counted from the bank. */
export const questionCount = (curriculum?: string): number =>
  Object.values(bankOf(curriculum)).reduce((n, qs) => n + qs.length, 0);

/**
 * Fingerprint of the committed lesson bank, reported by /api/health so a demo can
 * assert it is running the questions in this repo rather than a stale cache.
 * Derived from the content, so it changes whenever the bank does.
 */
export const LESSON_BANK_VERSION: string = (() => {
  const material = [...Object.entries(LEVEL_BANKS), ...Object.entries(COURSE_BANKS["ng-ube"]).map(([l, qs]) => [`ng-${l}`, qs] as const)]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([level, qs]) => `${level}:${qs.length}:${qs.map((q) => q.id).join(",")}`)
    .join("|");
  // FNV-1a: short, stable, and dependency free.
  let hash = 0x811c9dc5;
  for (let i = 0; i < material.length; i++) {
    hash ^= material.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const total = EVERY.size;
  return `${total}-${hash.toString(16).padStart(8, "0")}`;
})();

/**
 * Human titles for each level, in one place so /learn, /start and the placement
 * summary all name a level the same way.
 */


/** Skill id behind each level, so a level can seed or schedule its own mastery. */
export const LEVEL_SKILL_IDS: Record<string, string> = {
  s1: "count-within-10",
  s2: "money-simple",
  s3: "place-value-tens",
  s4: "shapes-geometry",
};

/**
 * Skill id to title, for every skill in the bank. Used wherever a skill is named in
 * front of a child, so a skill is never shown as a raw id.
 */
export const SKILL_TITLES: Record<string, string> = {
  "count-within-10": "Counting to 10",
  "money-simple": "Money and Snacks",
  "place-value-tens": "Bundles of Ten",
  "shapes-geometry": "Shapes and Patterns",
  "letter-s-sound": "First and Middle Sounds",
  "blend-two-sounds": "Blending Sounds",
  "segment-a-word": "Counting Sounds",
  "sight-word-the": "Words to Know",
  "rhyming-words": "Rhyming Words",
  syllables: "Syllables",
  "word-meaning": "What Words Mean",
  "read-a-sentence": "Reading a Sentence",
  "alphabet-order": "The Alphabet",
  "reading-fluency": "Smooth Reading",
};

/** Level id to title. Placement names a level, the learning path names the same levels. */
export const LEVEL_TITLES: Record<string, string> = {
  s1: "Counting and Stories",
  s2: "Money and Snacks",
  s3: "Bundles of Ten",
  s4: "Shapes and Patterns",
  r1: "First Sounds",
  r2: "Blending and Hearing Sounds",
  r3: "Sight Words and Rhyme",
  r4: "Syllables and Sentences",
};

/** Questions for a level, maths or reading, in the child's course. With no course, the shared ones. */
export function getQuestionsForLevel(levelId: string, curriculum?: string): Question[] {
  return bankOf(curriculum)[levelId] ?? LEVEL_1_QUESTIONS;
}

/** The level that teaches a skill, or null when no level does. */
export function levelOfSkill(skillId: string): string | null {
  for (const [level, questions] of [...Object.entries(LEVEL_BANKS), ...Object.entries(READING_BANKS)]) {
    if (questions.some((q) => q.skillId === skillId)) return level;
  }
  return null;
}

/** True when the level is a reading level rather than a maths one. */
export function isReadingLevel(levelId: string): boolean {
  return Boolean(READING_BANKS[levelId]);
}

export const SAMPLE_MATH_QUESTIONS: Question[] = LEVEL_1_QUESTIONS;

export const SAMPLE_SKILL: Skill = {
  id: "addition-foundations",
  subject: "maths",
  title: "Addition & Number Stories",
  description: "Count, combine and discover sums with friendly story themes.",
  gradeBand: "A",
  prerequisites: [],
  pInit: 0.20,
  pLearn: 0.25,
  pSlip: 0.10,
  pGuess: 0.20,
  questions: LEVEL_1_QUESTIONS,
};
