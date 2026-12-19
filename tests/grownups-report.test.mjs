import test from "node:test";
import assert from "node:assert/strict";
import { buildReport, adviceFor, MIN_FOR_PERCENT, SITTING_GAP_MS, ADVICE_WORDS } from "../lib/grownups-report.ts";

const NOW = Date.UTC(2026, 11, 19, 12);
const DAY = 86_400_000;
let n = 0;
const log = (questionId, isCorrect, ago, extra = {}) => ({ id: `e${n++}`, questionId, skillId: "add", isCorrect, timestamp: NOW - ago, ...extra });

test("M06 only attempts inside the window count, and undated ones are reported apart", () => {
  const r = buildReport([log("q1", true, 1000), log("q2", true, 8 * DAY), { ...log("q3", true, 0), timestamp: 0 }], NOW);
  assert.equal(r.attempts, 1);
  assert.equal(r.undated, 1);
  assert.equal(r.rows[0].offered, 1);
});

test("M06 a retry in the same sitting is assisted, not a second independent attempt", () => {
  const r = buildReport([log("q1", false, 3000, { misconceptionTag: "x" }), log("q1", true, 2000)], NOW);
  const row = r.rows[0];
  assert.equal(row.offered, 1);
  assert.equal(row.independentCorrect, 0);
  assert.equal(row.assistedCorrect, 1);
  assert.equal(row.deferred, 0);
});

test("M06 a later sitting of the same question is offered again", () => {
  const r = buildReport([log("q1", true, SITTING_GAP_MS * 3), log("q1", true, 1000)], NOW);
  assert.equal(r.rows[0].offered, 2);
  assert.equal(r.rows[0].independentCorrect, 2);
});

test("M06 a question never solved is deferred", () => {
  const r = buildReport([log("q1", false, 3000), log("q1", false, 2000)], NOW);
  assert.equal(r.rows[0].deferred, 1);
  assert.equal(r.rows[0].advice, "together");
});

test("M06 no percentage below the evidence floor", () => {
  const few = buildReport(Array.from({ length: MIN_FOR_PERCENT - 1 }, (_, i) => log(`q${i}`, true, 1000 + i)), NOW);
  assert.equal(few.rows[0].percent, null);
  const enough = buildReport(Array.from({ length: MIN_FOR_PERCENT }, (_, i) => log(`q${i}`, i < 4, 1000 + i)), NOW);
  assert.equal(enough.rows[0].percent, 80);
});

test("M06 advice: nothing independent means together, repeated slip means guided, durable means unfamiliar", () => {
  assert.equal(adviceFor(3, 0, null), "together");
  assert.equal(adviceFor(6, 3, "carry"), "guided");
  assert.equal(adviceFor(5, 4, null), "unfamiliar");
  assert.equal(adviceFor(4, 3, null), "keep-going");
});

test("M06 a repeated misconception is named only when it happened twice", () => {
  const once = buildReport([log("q1", false, 3000, { misconceptionTag: "carry" })], NOW);
  assert.equal(once.rows[0].repeatedMistake, null);
  const twice = buildReport([log("q1", false, 9000, { misconceptionTag: "carry" }), log("q2", false, 5000, { misconceptionTag: "carry" })], NOW);
  assert.equal(twice.rows[0].repeatedMistake, "carry");
});

test("M06 report text never uses verdict words", () => {
  for (const words of Object.values(ADVICE_WORDS)) assert.ok(!/\b(fail|weak|poor|behind|score|grade)\b/i.test(words));
});

test("M06 an empty log gives an empty report", () => {
  const r = buildReport([], NOW);
  assert.equal(r.rows.length, 0);
  assert.equal(r.attempts, 0);
});
