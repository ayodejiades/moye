import test from "node:test";
import assert from "node:assert/strict";

// A browser stand-in whose storage can be made to fail or hold damaged text.
const data = new Map();
let failWrites = false;
globalThis.localStorage = {
  getItem: (k) => (data.has(k) ? data.get(k) : null),
  setItem: (k, v) => {
    if (failWrites) throw new DOMException("full", "QuotaExceededError");
    data.set(k, v);
  },
  removeItem: (k) => data.delete(k),
};
globalThis.window = { dispatchEvent() {}, addEventListener() {}, removeEventListener() {} };

const store = await import("../lib/moye-store.ts");

test("D-remove removing one learner leaves the others untouched and drops their data", () => {
  data.clear();
  
  const mk = (id, honey) => ({ id, name: "Same", role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: honey, streakDays: 0 });
  const a = mk("a", 10), b = mk("b", 20);
  store.saveMoyeState({ profiles: [a, b], currentProfileId: "a", activeProfileName: "Same", honeyBalance: 10 });
  store.saveMoyeState(store.removeProfilePatch(store.getMoyeState(), "b"));
  let now = store.getMoyeState();
  assert.deepEqual(now.profiles.map((p) => p.id), ["a"]);
  assert.equal(now.honeyBalance, 10);
  store.saveMoyeState(store.removeProfilePatch(now, "a"));
  now = store.getMoyeState();
  assert.equal(now.profiles.length, 0);
  assert.equal(now.honeyBalance, 0);
  assert.deepEqual(now.completedLevels, []);
});

test("D-remove removing the signed in learner hands over to a remaining one with their own honey", () => {
  data.clear();
  
  const mk = (id, honey) => ({ id, name: "Same", role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: honey, streakDays: 0 });
  store.saveMoyeState({ profiles: [mk("a", 10), mk("b", 20)], currentProfileId: "a", honeyBalance: 10 });
  store.saveMoyeState(store.removeProfilePatch(store.getMoyeState(), "a"));
  const now = store.getMoyeState();
  assert.equal(now.currentProfileId, "b");
  assert.equal(now.honeyBalance, 20);
  assert.deepEqual(now.profiles.map((p) => p.id), ["b"]);
});

test("D-export a saved copy holds one learner only, with version, date and scope", () => {
  data.clear();
  
  const mk = (id, honey) => ({ id, name: "Same", role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: honey, streakDays: 0 });
  store.saveMoyeState({ profiles: [mk("a", 10), mk("b", 20)], currentProfileId: "a", honeyBalance: 12 });
  const text = store.exportProfileCopy(store.getMoyeState(), "a", new Date("2026-12-19T10:00:00Z"));
  const copy = JSON.parse(text);
  assert.equal(copy.version, 1);
  assert.equal(copy.savedAt, "2026-12-19T10:00:00.000Z");
  assert.equal(copy.scope, "one learner");
  assert.equal(copy.learner.id, "a");
  assert.equal(copy.learner.honeyBalance, 12, "the signed in learner's live honey, not a stale copy");
  assert.ok(!text.includes('"id": "b"'));
  assert.equal(store.exportProfileCopy(store.getMoyeState(), "missing"), null);
});
