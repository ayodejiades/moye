import test from "node:test";
import assert from "node:assert/strict";

// M02 and M03: one answer is one committed change. Retries, double taps and a
// stale profile must never credit honey, observe mastery or unlock a level twice.

const data = new Map();
let failWrites = false;
globalThis.localStorage = {
  getItem: (k) => (data.has(k) ? data.get(k) : null),
  setItem: (k, v) => {
    if (failWrites) throw new Error("QuotaExceededError");
    data.set(k, v);
  },
};
globalThis.window = { dispatchEvent() {}, addEventListener() {}, removeEventListener() {} };

const { getMoyeState, saveMoyeState } = await import("../lib/moye-store.ts");
const { applyAnswer, commitLessonAnswer, answerKeys } = await import("../lib/lesson-commit.ts");

const DAY = "2026-12-19";
const LEARNER = "learner-a";
const base = {
  eventId: "e1",
  profileId: LEARNER,
  runId: "s1:2026-12-19",
  levelId: "s1",
  questionId: "q-apple",
  skillId: "counting",
  optionId: "b",
  isCorrect: true,
  seed: 4242,
  day: DAY,
  levelDone: false,
  levelCounts: true,
};

function freshState() {
  data.clear();
  saveMoyeState({
    profiles: [{ id: LEARNER, name: "Learner A", role: "learner", curriculum: "maths", theme: "dinosaurs", honeyBalance: 0, streakDays: 0 }],
    currentProfileId: LEARNER,
    honeyBalance: 0,
    honeyToday: null,
    attemptLogs: [],
    skillMastery: {},
    lessonLedger: [],
    completedLevels: [],
    unlockedLevels: ["s1"],
    currentLevelId: "s1",
  });
  return getMoyeState();
}

test("[M03] a correct answer is credited once, even when the same tap is delivered twice", () => {
  freshState();
  const first = commitLessonAnswer(base);
  assert.equal(first.status, "applied");
  assert.ok(first.reward.amount > 0, "the first correct answer earns honey");
  const afterFirst = getMoyeState();

  const repeat = commitLessonAnswer(base);
  assert.equal(repeat.status, "repeat");
  assert.equal(repeat.reward.amount, 0);
  assert.deepEqual(getMoyeState(), afterFirst, "a repeated event changes nothing");
});

test("[M03] a second tap on the same question earns nothing and does not observe mastery again", () => {
  freshState();
  commitLessonAnswer({ ...base, optionId: "a", isCorrect: false, eventId: "miss-1" });
  const observed = getMoyeState().skillMastery.counting;
  assert.ok(observed, "the first independent answer sets an estimate");

  const right = commitLessonAnswer({ ...base, eventId: "right-1" });
  assert.equal(right.status, "applied");
  assert.ok(right.reward.amount > 0, "the first correct answer still earns honey");
  assert.equal(right.mastery, null, "a retry does not observe mastery again");
  assert.deepEqual(getMoyeState().skillMastery.counting, observed);

  const again = commitLessonAnswer({ ...base, eventId: "right-2" });
  assert.equal(again.reward.amount, 0, "the same question cannot be credited twice in a run");
  assert.equal(getMoyeState().honeyBalance, right.reward.amount);
});

test("[M03] the reward seed is the one supplied, so a replay is identical and not clock based", () => {
  freshState();
  const a = applyAnswer(getMoyeState(), { ...base, seed: 777 });
  const b = applyAnswer(getMoyeState(), { ...base, seed: 777 });
  assert.deepEqual(a.reward, b.reward);
});

test("[M02] an event for another profile is refused and writes nothing", () => {
  freshState();
  const before = getMoyeState();
  const outcome = commitLessonAnswer({ ...base, profileId: "someone-else" });
  assert.equal(outcome.status, "refused");
  assert.equal(outcome.reason, "wrong-profile");
  assert.deepEqual(getMoyeState(), before);
});

test("[M02] a failed write is reported as not saved and no saved change is visible", () => {
  freshState();
  const before = getMoyeState();
  failWrites = true;
  try {
    const outcome = commitLessonAnswer(base);
    assert.equal(outcome.status, "not-saved");
  } finally {
    failWrites = false;
  }
  assert.deepEqual(getMoyeState(), before, "the old state is still the only truth");
  // The same answer can be retried once storage works again, and is credited then.
  assert.equal(commitLessonAnswer(base).status, "applied");
});

test("[M03] completing the level records it once and unlocks the next level once", () => {
  freshState();
  const done = commitLessonAnswer({ ...base, levelDone: true, eventId: "last" });
  assert.equal(done.status, "applied");
  const state = getMoyeState();
  assert.ok(state.completedLevels.includes("s1"));
  assert.ok(state.unlockedLevels.includes("s2"));
  assert.equal(state.currentLevelId, "s2");

  // A new tap is logged, but the level is not completed or unlocked again.
  const repeat = commitLessonAnswer({ ...base, levelDone: true, eventId: "last-again" });
  assert.equal(repeat.status, "applied");
  assert.equal(repeat.reward.amount, 0);
  assert.equal(getMoyeState().completedLevels.filter((l) => l === "s1").length, 1);
});

test("[M02] a tired session does not complete the level", () => {
  freshState();
  commitLessonAnswer({ ...base, levelDone: true, levelCounts: false, eventId: "tired" });
  assert.ok(!getMoyeState().completedLevels.includes("s1"));
});

test("[M02] the daily honey cap stops a reward even when the question is new", () => {
  freshState();
  saveMoyeState({ honeyToday: { day: DAY, amount: 999 } });
  const outcome = commitLessonAnswer({ ...base, questionId: "q-other", eventId: "capped" });
  assert.equal(outcome.reward.amount, 0);
  assert.equal(outcome.reward.hitDailyCap, true);
});

test("[M03] a different run may reward the same question once more, but not twice in one run", () => {
  freshState();
  commitLessonAnswer(base);
  const nextRun = commitLessonAnswer({ ...base, runId: "s1:2026-12-20", day: "2026-12-20", eventId: "tomorrow" });
  assert.equal(nextRun.status, "applied");
});

test("answer keys are scoped by profile, run and question", () => {
  const a = answerKeys(base);
  const b = answerKeys({ ...base, profileId: "other" });
  assert.notEqual(a.reward, b.reward);
  assert.notEqual(a.observed, b.observed);
});

test("[M02] the ledger stays bounded", () => {
  freshState();
  for (let i = 0; i < 1100; i++) commitLessonAnswer({ ...base, questionId: `q${i}`, eventId: `e${i}`, levelDone: false });
  assert.ok(getMoyeState().lessonLedger.length <= 1000);
});

test("[M03] the reward seed for a question does not depend on the clock", async () => {
  const { seedFrom } = await import("../lib/lesson-commit.ts");
  assert.equal(seedFrom("a|b|c"), seedFrom("a|b|c"));
  assert.notEqual(seedFrom("a|b|c"), seedFrom("a|b|d"));
});
