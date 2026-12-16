import assert from "node:assert/strict";
import { test } from "node:test";
import { firstTurn, nextTurn } from "../lib/lesson-turn.ts";
import { firstRun, isLastInRun, nextRun } from "../lib/lesson-run.ts";

const reward = { amount: 3 };
const turns = {
  example: { phase: "example" },
  asking: { phase: "asking" },
  almost: { phase: "almost", optionId: "a" },
  right: { phase: "right", optionId: "a", reward },
};
const events = {
  "example-read": { type: "example-read" },
  missed: { type: "missed", optionId: "b" },
  solved: { type: "solved", optionId: "c", reward },
  next: { type: "next", hasExample: false },
};
// The phase each event leads to. Null means the same object comes back.
const table = {
  example: { "example-read": "asking", missed: null, solved: null, next: null },
  asking: { "example-read": null, missed: "almost", solved: "right", next: "asking" },
  almost: { "example-read": null, missed: "almost", solved: "right", next: "asking" },
  right: { "example-read": null, missed: null, solved: null, next: "asking" },
};

test("every turn event in every phase", () => {
  for (const [phase, row] of Object.entries(table)) {
    for (const [type, to] of Object.entries(row)) {
      const got = nextTurn(turns[phase], events[type]);
      if (to === null) assert.equal(got, turns[phase], `${phase} ignores ${type}`);
      else assert.equal(got.phase, to, `${phase} ${type}`);
    }
  }
});

test("a question with a worked example opens on the example", () => {
  assert.equal(firstTurn(true).phase, "example");
  assert.equal(firstTurn(false).phase, "asking");
  assert.equal(nextTurn(turns.right, { type: "next", hasExample: true }).phase, "example");
});

const questions = [{ id: "q1" }, { id: "q2" }];

test("a missed question joins the end once", () => {
  const once = nextRun(firstRun(questions), { type: "missed" });
  assert.deepEqual(once.queue.map((q) => q.id), ["q1", "q2", "q1"]);
  assert.deepEqual(once.retakes, ["q1"]);
  assert.equal(nextRun(once, { type: "missed" }), once);
});

test("mastered counts each question once", () => {
  const solved = nextRun(firstRun(questions), { type: "solved" });
  assert.deepEqual(solved.mastered, ["q1"]);
  assert.equal(nextRun(solved, { type: "solved" }), solved);
});

test("next stops at the last question, and a miss there opens one more", () => {
  const last = nextRun(firstRun(questions), { type: "next" });
  assert.equal(isLastInRun(last), true);
  assert.equal(nextRun(last, { type: "next" }), last);
  const again = nextRun(last, { type: "missed" });
  assert.equal(isLastInRun(again), false);
  assert.equal(nextRun(again, { type: "next" }).index, 2);
});
