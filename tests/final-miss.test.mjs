import test from "node:test";
import assert from "node:assert/strict";
import { firstRun, isRetakeCopy, nextRun } from "../lib/lesson-run.ts";
import { nextTurn } from "../lib/lesson-turn.ts";

// M03 (L05): a second miss on the same question must offer a way out, never loop silently.

test("[L05] a model request from a miss shows the worked example, and only from a miss", () => {
  assert.deepEqual(nextTurn({ phase: "almost", optionId: "a" }, { type: "model" }), { phase: "example" });
  assert.deepEqual(nextTurn({ phase: "asking" }, { type: "model" }), { phase: "asking" });
  assert.deepEqual(nextTurn({ phase: "example" }, { type: "model" }), { phase: "example" });
  const right = { phase: "right", optionId: "b", reward: { amount: 0, dropType: "small", capped: false, newDailyTotal: 0, hitDailyCap: false } };
  assert.deepEqual(nextTurn(right, { type: "model" }), right);
});

test("[L05] the first miss is not a retake, so no choice is offered yet", () => {
  const run = firstRun([{ id: "a" }, { id: "b" }]);
  assert.equal(isRetakeCopy(run, run.queue[run.index].id), false);
  const missed = nextRun(run, { type: "missed" });
  assert.equal(isRetakeCopy(missed, missed.queue[missed.index].id), false, "still on the first copy");
});

test("[L05] the retake copy is recognised, and a second miss does not requeue it again", () => {
  let run = firstRun([{ id: "a" }, { id: "b" }]);
  run = nextRun(run, { type: "missed" });
  run = nextRun(run, { type: "next" }); // on b
  run = nextRun(run, { type: "next" }); // on the retake copy of a
  assert.equal(run.queue[run.index].id, "a");
  assert.equal(isRetakeCopy(run, "a"), true);

  const again = nextRun(run, { type: "missed" });
  assert.equal(again.queue.length, run.queue.length, "no third copy is queued");
  assert.equal(again.index, run.index, "the learner stays on the question with a choice");
  assert.equal(isRetakeCopy(again, "a"), true);
});

test("[L05] an empty or single item run never reports a retake", () => {
  assert.equal(isRetakeCopy(firstRun([]), "a"), false);
  assert.equal(isRetakeCopy(firstRun([{ id: "a" }]), "a"), false);
});

test("[L05] a retake answered right leaves the choice behind", () => {
  const reward = { amount: 0, dropType: "small", capped: false, newDailyTotal: 0, hitDailyCap: false };
  const turn = nextTurn({ phase: "almost", optionId: "a" }, { type: "solved", optionId: "b", reward });
  assert.equal(turn.phase, "right");
});
