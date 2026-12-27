import test from "node:test";
import assert from "node:assert/strict";
import { arrangeOptions } from "../lib/option-order.ts";
import { answerMark } from "../lib/fixture-mode.ts";
import { COURSE_BANKS, getQuestionsForLevel } from "../lib/lesson-bank.ts";
import { SKILL_NODES } from "../lib/levels.ts";
import { updatePKnown, DEFAULT_BKT_PARAMS } from "../lib/mastery.ts";
import { getPlacementQuestions } from "../lib/placement.ts";
import { AUTHORED_EXAMPLES, kindOf } from "../lib/worked-examples.ts";
import { pickExampleSource } from "../lib/scaffolding.ts";
import { renderQuestion } from "../lib/theme-resolver.ts";

const courses = [undefined, ...Object.keys(COURSE_BANKS)];
const all = courses.flatMap((course) => SKILL_NODES.flatMap((n) => getQuestionsForLevel(n.id, course).map((q) => ({ level: n.id, course, q }))));
const placeOf = (q, run) => arrangeOptions(q.options, q.id, run).findIndex((o) => o.isCorrect);

test("the right answer has no favourite place in any level, on any day", () => {
  const days = Array.from({ length: 60 }, (_, i) => `2027-01-${i}`);
  for (const course of courses) for (const { id } of SKILL_NODES) {
    const places = getQuestionsForLevel(id, course).flatMap((q) => days.map((d) => placeOf(q, `${id}:${d}`) / 1));
    const n = Math.max(...getQuestionsForLevel(id, course).map((q) => q.options.length));
    for (let place = 0; place < n; place++) {
      const share = places.filter((p) => p === place).length / places.length;
      assert.ok(share > 0.2 && share < 0.55, `${id} place ${place}: ${share.toFixed(2)}`);
    }
  }
  assert.ok(new Set(getPlacementQuestions().map((q) => placeOf(q, "placement"))).size > 1, "placement mixes places too");
});

test("always tapping the top answer does not look like knowing", () => {
  for (const course of courses) for (const level of ["s3", "s4", "r4"]) {
    const run = `${level}:2027-01-05`;
    const right = getQuestionsForLevel(level, course).filter((q) => placeOf(q, run) === 0).length;
    assert.ok(right / getQuestionsForLevel(level, course).length < 0.7, `${level}: ${right}`);
  }
  assert.ok(updatePKnown(DEFAULT_BKT_PARAMS.pInit, false).newPKnown < 0.5);
});

test("the order holds still for one question in one run and loses no choice", () => {
  for (const { q } of all) {
    const once = arrangeOptions(q.options, q.id, "run");
    assert.deepEqual(arrangeOptions([...q.options].reverse(), q.id, "run"), once);
    assert.deepEqual(new Set(once), new Set(q.options));
  }
});

test("a child's page never says which button is right", () => {
  assert.equal(answerMark(true), "answer");
  assert.equal(answerMark(false), "answer");
});

test("every worked example does the same kind of thing and gives nothing away", () => {
  for (const { level, course, q } of all) {
    const source = pickExampleSource(getQuestionsForLevel(level, course), q);
    assert.ok(source, `${q.id} has an example`);
    assert.notEqual(source.id, q.id);
    assert.equal(source.skillId, q.skillId);
    if (source === AUTHORED_EXAMPLES[q.id]) {
      assert.notEqual(source.promptTemplate, q.promptTemplate);
      const same = q.options.filter((o) => o.text.toLowerCase() === source.options[0].text.toLowerCase());
      assert.ok(!same.some((o) => o.isCorrect), `${q.id}: the example shows the right answer`);
      // Counting up to 4 cannot avoid the other small numbers. Words can.
      if (!/^\d$/.test(source.options[0].text)) assert.deepEqual(same, [], `${q.id}: the example repeats a choice`);
      const words = `${source.promptTemplate} ${source.hint} ${source.options[0].text}`;
      assert.doesNotMatch(words, /-|—|[{}]/, q.id);
      assert.ok(renderQuestion(source, "space", "en-NG").prompt.length > 0);
    } else {
      assert.equal(kindOf(source), kindOf(q), `${q.id} after ${source.id}`);
    }
  }
});

test("a first sound question is never preceded by a middle sound example, nor change by a total", () => {
  const r1 = getQuestionsForLevel("r1");
  assert.match(pickExampleSource(r1, r1[0]).promptTemplate, /begins/);
  const s2 = getQuestionsForLevel("s2");
  for (const q of s2.filter((q) => /left\?|change/.test(q.promptTemplate)))
    assert.match(pickExampleSource(s2, q).promptTemplate, /left\?|change/, q.id);
});
