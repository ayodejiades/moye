import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CONTENT_COURSES, CONTENT_LENSES, ALL_CONTENT_QUESTIONS } from "../lib/content.generated.ts";
import { QuestionSchema } from "../lib/content-schema.ts";
import { COURSE_BANKS, getQuestionsForLevel, LEVEL_BANKS, levelOfSkill, questionCount } from "../lib/lesson-bank.ts";
import { SKILL_NODES } from "../lib/levels.ts";
import { NIGERIA_ADDED, NIGERIA_LEVELS } from "../lib/nigeria-bank.ts";
import { PLACEMENT_QUESTION_IDS } from "../lib/placement.ts";
import { renderQuestion, THEMES } from "../lib/theme-resolver.ts";
import { curriculumMap, readCurriculum, topicOf } from "../tools/curriculum-map.ts";

const NG = "ng-ube";
const all = SKILL_NODES.flatMap((n) => getQuestionsForLevel(n.id, NG).map((q) => ({ level: n.id, q })));
const curriculum = readCurriculum();

test("Nigeria has its own questions, and the other courses keep the shared ones", () => {
  assert.equal(all.length, questionCount(NG));
  assert.deepEqual(new Set(Object.keys(NIGERIA_LEVELS)), new Set(SKILL_NODES.map((n) => n.id)));
  assert.equal(new Set(all.map(({ q }) => q.id)).size, all.length, "no question is asked in two levels");
  for (const course of [undefined, "england-nc", "common-core"]) assert.equal(getQuestionsForLevel("s1", course), LEVEL_BANKS.s1);
  assert.notDeepEqual(getQuestionsForLevel("s1", NG), LEVEL_BANKS.s1);
});

test("a lesson is never longer than fifteen questions, and starts gently", () => {
  for (const n of SKILL_NODES) {
    const questions = getQuestionsForLevel(n.id, NG);
    assert.ok(questions.length >= 8 && questions.length <= 15, `${n.id}: ${questions.length}`);
    assert.equal(questions[0].tier, 1, n.id);
    assert.deepEqual([...new Set(questions.map((q) => q.tier))].sort(), [1, 2, 3], n.id);
  }
});

test("every question is matched to a topic and a page, and the map on disk says so", () => {
  for (const { q } of all) assert.ok(topicOf(curriculum, q.id), `${q.id} has no topic`);
  assert.deepEqual(new Set(Object.keys(curriculum.questions)), new Set(all.map(({ q }) => q.id)), "no topic is kept for a question that left");
  assert.equal(readFileSync("docs/CURRICULUM_MAP.md", "utf8"), curriculumMap(), "run pnpm content:sync");
});

test("nothing outside Primary 1 and 2 is asked, and units are called units", () => {
  for (const { q } of all) for (const theme of Object.keys(THEMES)) {
    const r = renderQuestion(q, theme, "en-NG");
    const words = [r.prompt, r.hint, ...r.options.map((o) => o.text)].join(" ");
    assert.doesNotMatch(words, /pentagon|hexagon|octagon|rhombus|symmetry/i, q.id);
    assert.doesNotMatch(words, /(?<!single )\bones\b/i, q.id);
    assert.doesNotMatch(words, /[{}]/, q.id);
    for (const [, amount] of words.matchAll(/₦(\d+)/g)) assert.ok(Number(amount) <= 50, `${q.id}: ₦${amount}`);
  }
});

test("each new question is whole: one right answer, no repeated choice, a skill its level teaches", () => {
  for (const q of NIGERIA_ADDED) {
    assert.ok(QuestionSchema.safeParse(q).success, q.id);
    assert.equal(q.options.filter((o) => o.isCorrect).length, 1, q.id);
    assert.equal(new Set(q.options.map((o) => o.text)).size, 3, q.id);
    const at = all.find((a) => a.q.id === q.id);
    assert.ok(at, `${q.id} is written but never asked`);
    assert.equal(levelOfSkill(q.skillId), at.level, `${q.id}: review would open another level`);
  }
});

test("the starting check only asks what the Nigeria course teaches", () => {
  const ids = new Set(all.map(({ q }) => q.id));
  for (const id of PLACEMENT_QUESTION_IDS) assert.ok(ids.has(id), id);
});

test("the shipped content holds the course, so a saved copy with its answers can be restored", () => {
  assert.deepEqual(CONTENT_COURSES[NG], { levels: NIGERIA_LEVELS, added: NIGERIA_ADDED });
  const known = new Set(ALL_CONTENT_QUESTIONS.map((q) => q.id));
  for (const { q } of all) assert.ok(known.has(q.id), q.id);
  assert.match(CONTENT_LENSES.find((l) => l.id === NG).sourceNote, /Not an official NERDC document/);
  assert.equal(Object.keys(COURSE_BANKS).length, Object.keys(CONTENT_COURSES).length);
});
