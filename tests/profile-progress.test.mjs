import test from "node:test";
import assert from "node:assert/strict";

// Minimal browser stand-ins: the store only needs localStorage and window events.
const data = new Map();
globalThis.localStorage = {
  getItem: (k) => (data.has(k) ? data.get(k) : null),
  setItem: (k, v) => data.set(k, v),
};
globalThis.window = { dispatchEvent() {}, addEventListener() {}, removeEventListener() {} };

const { commitLessonAnswer } = await import("../lib/lesson-commit.ts");
const { getMoyeState, saveMoyeState, switchProfilePatch } = await import("../lib/moye-store.ts");

function signIn(id) {
  const current = getMoyeState();
  saveMoyeState(switchProfilePatch(current, current.profiles.find((p) => p.id === id)));
}

test("each profile keeps its own honey and progress", () => {
  const firstId = "p1";
  saveMoyeState({
    profiles: [{ id: firstId, name: "First", role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: 0, streakDays: 0 }],
    currentProfileId: firstId,
    activeProfileName: "First",
  });
  saveMoyeState({ honeyBalance: 40, completedLevels: ["s1"], unlockedLevels: ["s1", "s2", "r1"] });

  const second = { id: "p2", name: "Second", role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: 15, streakDays: 4 };
  const patch = switchProfilePatch(getMoyeState(), second);
  saveMoyeState({ ...patch, profiles: [...patch.profiles, second] });

  let now = getMoyeState();
  assert.equal(now.currentProfileId, "p2");
  assert.deepEqual(now.completedLevels, []);
  assert.deepEqual(now.unlockedLevels, ["s1", "r1"]);
  assert.equal(now.honeyBalance, 15);

  saveMoyeState({ honeyBalance: 20, completedLevels: ["r1"] });
  signIn(firstId);
  now = getMoyeState();
  assert.equal(now.honeyBalance, 40);
  assert.deepEqual(now.completedLevels, ["s1"]);

  signIn("p2");
  now = getMoyeState();
  assert.equal(now.honeyBalance, 20);
  assert.deepEqual(now.completedLevels, ["r1"]);
});

let tap = 0;
/** One right answer through the real lesson path, so the cap is tested where children meet it. */
function earnHoney(seed, day) {
  tap += 1;
  return commitLessonAnswer({
    eventId: `tap-${tap}`, profileId: getMoyeState().currentProfileId, runId: `s1:${day}:${tap}`, levelId: "s1", questionId: `q-${tap}`,
    skillId: "count-within-10", optionId: "a", isCorrect: true, seed, day, levelDone: false, levelCounts: true, at: Date.parse(`${day}T09:00:00Z`),
  }).reward;
}

test("the daily cap counts today's honey, not the jar, and each child has their own", () => {
  saveMoyeState({ honeyBalance: 200, honeyToday: null });
  const first = earnHoney(1, "2026-12-16");
  assert.ok(first.amount > 0, "a full jar still earns");

  for (let seed = 2; seed < 40; seed++) earnHoney(seed, "2026-12-16");
  assert.equal(getMoyeState().honeyBalance, 250);
  assert.equal(earnHoney(99, "2026-12-16").amount, 0);
  assert.ok(earnHoney(99, "2026-12-17").amount > 0, "a new day earns again");

  saveMoyeState({ honeyToday: { day: "2026-12-16", amount: 50 } });
  const older = { id: "p3", name: "Third", role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: 0, streakDays: 0, progress: { completedLevels: [] } };
  const patch = switchProfilePatch(getMoyeState(), older);
  assert.equal(patch.honeyToday, null);
});
