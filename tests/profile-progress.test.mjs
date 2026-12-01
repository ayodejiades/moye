import test from "node:test";
import assert from "node:assert/strict";

// Minimal browser stand-ins: the store only needs localStorage and window events.
const data = new Map();
globalThis.localStorage = {
  getItem: (k) => (data.has(k) ? data.get(k) : null),
  setItem: (k, v) => data.set(k, v),
};
globalThis.window = { dispatchEvent() {}, addEventListener() {}, removeEventListener() {} };

const { getMoyeState, saveMoyeState, switchProfilePatch } = await import("../lib/moye-store.ts");

function signIn(id) {
  const current = getMoyeState();
  saveMoyeState(switchProfilePatch(current, current.profiles.find((p) => p.id === id)));
}

test("each profile keeps its own honey and progress", () => {
  const firstId = getMoyeState().currentProfileId;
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
