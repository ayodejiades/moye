import { test } from "node:test";
import assert from "node:assert/strict";
import { admitPick, REPEAT_WINDOW_MS } from "../lib/answer-guard.ts";

test("L-guard no answer counts during the example or after a right answer", () => {
  assert.equal(admitPick("example", null, "q1:a", 1000), false);
  assert.equal(admitPick("right", null, "q1:a", 1000), false);
});

test("L-guard a repeated tap on the same answer inside the window is dropped", () => {
  const last = { key: "q1:a", at: 1000 };
  assert.equal(admitPick("asking", last, "q1:a", 1000 + REPEAT_WINDOW_MS - 1), false);
  assert.equal(admitPick("asking", last, "q1:a", 1000 + REPEAT_WINDOW_MS), true);
});

test("L-guard a different answer, or the same answer on another question, still counts", () => {
  const last = { key: "q1:a", at: 1000 };
  assert.equal(admitPick("almost", last, "q1:b", 1001), true);
  assert.equal(admitPick("asking", last, "q2:a", 1001), true);
});

test("L-guard a clock that moved backwards does not lock the child out", () => {
  assert.equal(admitPick("asking", { key: "q1:a", at: 5000 }, "q1:a", 1000), true);
});
