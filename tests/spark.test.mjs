import test from "node:test";
import assert from "node:assert/strict";
import { sparkAfterPractice, sparkLabel } from "../lib/streak.ts";
import { rewardDay } from "../lib/honey.ts";
import { applyAnswer } from "../lib/lesson-commit.ts";
import { readSaved } from "../lib/moye-store.ts";

test("a day of practice is one spark however many answers it holds, and a rest day costs nothing", () => {
  const one = sparkAfterPractice(null, "2027-01-04");
  assert.equal(one.sparkCount, 1);
  assert.equal(sparkAfterPractice(one, "2027-01-04"), one);
  const two = sparkAfterPractice(one, "2027-01-05");
  assert.equal(two.sparkCount, 2);
  const rested = sparkAfterPractice(two, "2027-01-07");
  assert.equal(rested.sparkCount, 3);
  assert.equal(rested.restTokens, two.restTokens - 1);
  assert.equal(sparkLabel(1), "1 spark");
});

test("a clock that steps back over midnight keeps the day's cap, a clock that was far wrong does not block", () => {
  assert.equal(rewardDay({ day: "2027-01-05", amount: 50 }, "2027-01-04"), "2027-01-05");
  assert.equal(rewardDay({ day: "2099-01-05", amount: 50 }, "2027-01-04"), "2027-01-04");
  assert.equal(rewardDay({ day: "2027-01-03", amount: 50 }, "2027-01-04"), "2027-01-04");
  assert.equal(rewardDay(null, "2027-01-04"), "2027-01-04");
});

test("a real answer in a lesson moves the spark, once per day", () => {
  const state = readSaved(JSON.stringify({ profiles: [{ id: "p1", name: "Ada", role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: 0, streakDays: 0 }], currentProfileId: "p1" }));
  const ev = { eventId: "1", profileId: "p1", runId: "r", levelId: "s1", questionId: "q1", skillId: "count-within-10", optionId: "a", isCorrect: false, seed: 1, day: "2027-01-04", levelDone: false, levelCounts: true, at: 1 };
  const first = applyAnswer(state, ev).patch;
  assert.equal(first.streakDays, 1);
  const next = { ...state, ...first };
  assert.equal(applyAnswer(next, { ...ev, eventId: "2", questionId: "q2" }).patch.streakDays, undefined);
});
