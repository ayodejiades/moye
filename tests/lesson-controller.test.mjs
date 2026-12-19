import test from "node:test";
import assert from "node:assert/strict";
import { startLesson, lessonReducer, canAnswer, canAdvance } from "../lib/lesson-controller.ts";

// M03: one state for the lesson screen. Each transition has a guard, and a guarded event changes nothing.

const reward = { amount: 5, dropType: "small", capped: false, newDailyTotal: 5, hitDailyCap: false };
const none = { amount: 0, dropType: "small", capped: false, newDailyTotal: 5, hitDailyCap: false };
const q = (id, skillId = "count") => ({ id, skillId, tier: 1 });
const right = (s) => lessonReducer(s, { type: "answered", optionId: "b", correct: true, reward, mastery: null });
const wrong = (s) => lessonReducer(s, { type: "answered", optionId: "a", correct: false, reward: none, mastery: null });

test("[M03] no answer is accepted during the worked example", () => {
  const s = startLesson([q("a")], true);
  assert.equal(s.turn.phase, "example");
  assert.equal(canAnswer(s), false);
  assert.equal(right(s), s);
});

test("[M03] a right answer ends the question; a second answer changes nothing", () => {
  const asking = startLesson([q("a")], false);
  const solved = right(asking);
  assert.equal(solved.turn.phase, "right");
  assert.equal(solved.run.mastered.includes("a"), true);
  assert.equal(right(solved), solved);
  assert.equal(wrong(solved), solved, "a wrong tap after a right answer is ignored");
});

test("[M03] a miss keeps the child on the question and allows a retry", () => {
  const s = wrong(startLesson([q("a"), q("b")], false));
  assert.equal(s.turn.phase, "almost");
  assert.equal(canAnswer(s), true);
  assert.equal(s.run.index, 0);
});

test("[M03] Continue moves on after a right answer or a miss, never while still asking", () => {
  const asking = startLesson([q("a"), q("b")], false);
  const queue = [q("a"), q("b")];
  assert.equal(lessonReducer(asking, { type: "advance", queue, hasExample: false }), asking);
  const moved = lessonReducer(right(asking), { type: "advance", queue, hasExample: false });
  assert.equal(moved.run.index, 1);
  assert.equal(moved.turn.phase, "asking");
  assert.equal(moved.mastery, null);
  const skipped = lessonReducer(wrong(asking), { type: "advance", queue: [q("a"), q("b"), q("a")], hasExample: false });
  assert.equal(skipped.run.index, 1, "a miss can move on; the question is queued again");
});

test("[M03] pause blocks answers and advancing until resumed", () => {
  const paused = lessonReducer(startLesson([q("a"), q("b")], false), { type: "pause", value: true });
  assert.equal(canAnswer(paused), false);
  assert.equal(right(paused), paused);
  const resumed = lessonReducer(paused, { type: "pause", value: false });
  assert.equal(canAnswer(resumed), true);
});

test("[M03] a worked example is recorded once per skill", () => {
  let s = startLesson([q("a", "count"), q("b", "count")], true);
  s = lessonReducer(s, { type: "example-read" });
  assert.equal(s.turn.phase, "asking");
  assert.deepEqual(s.skillsWithExample, ["count"]);
  s = right(s);
  s = lessonReducer(s, { type: "advance", queue: [q("a", "count"), q("b", "count")], hasExample: false });
  assert.deepEqual(s.skillsWithExample, ["count"]);
});

test("[M03] a model is offered only from a miss", () => {
  const asking = startLesson([q("a")], false);
  assert.equal(lessonReducer(asking, { type: "model" }), asking);
  const modelled = lessonReducer(wrong(asking), { type: "model" });
  assert.equal(modelled.turn.phase, "example");
});

test("[M03] a failed save is shown and the question stays open", () => {
  const s = lessonReducer(startLesson([q("a")], false), { type: "notSaved", message: "Not saved" });
  assert.equal(s.saveProblem, "Not saved");
  assert.equal(canAnswer(s), true);
  assert.equal(right(s).saveProblem, null, "a later saved answer clears the problem");
});

test("[M03] the last question's miss is retried, not advanced", () => {
  let s = wrong(startLesson([q("a")], false));
  s = lessonReducer(s, { type: "advance", queue: s.run.queue, hasExample: false });
  assert.equal(s.run.index, 1, "the requeued copy is the last question");
  assert.equal(s.turn.phase, "asking");
  s = wrong(s);
  assert.equal(s.turn.phase, "almost");
  const retried = lessonReducer(s, { type: "retryLast" });
  assert.equal(retried.turn.phase, "asking");
  assert.equal(canAdvance(right(startLesson([q("a")], false))), false, "no next question after the last");
});
