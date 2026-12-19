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

test("D01 a full disk keeps the answer in memory and says the save failed", () => {
  failWrites = true;
  const after = store.saveMoyeState({ honeyBalance: 33 });
  assert.equal(after.honeyBalance, 33);
  assert.equal(store.getMoyeState().honeyBalance, 33, "the screen must not roll back");
  assert.equal(store.getSaveStatus(), "unsaved");
  failWrites = false;
  store.saveMoyeState({ honeyBalance: 34 });
  assert.equal(store.getSaveStatus(), "saved");
});

test("D05 damaged saved text is kept as a recovery copy before anything overwrites it", () => {
  data.clear();
  store.resetStoreCacheForTests();
  data.set("moye_global_state_v2", "{not json");
  const state = store.getMoyeState();
  assert.ok(state.profiles.length >= 0);
  assert.equal(store.getSaveStatus(), "recovered");
  store.saveMoyeState({ honeyBalance: 5 });
  const copies = [...data.keys()].filter((k) => k.startsWith("moye_recovery_"));
  assert.equal(copies.length, 1);
  assert.equal(data.get(copies[0]), "{not json");
});

test("D05 a recovery copy is made once, not on every save", () => {
  store.saveMoyeState({ honeyBalance: 6 });
  store.saveMoyeState({ honeyBalance: 7 });
  assert.equal([...data.keys()].filter((k) => k.startsWith("moye_recovery_")).length, 1);
});

test("A-store disabled storage never throws", () => {
  const real = globalThis.localStorage;
  globalThis.localStorage = { getItem() { throw new Error("denied"); }, setItem() { throw new Error("denied"); } };
  store.resetStoreCacheForTests();
  assert.doesNotThrow(() => store.getMoyeState());
  assert.doesNotThrow(() => store.saveMoyeState({ honeyBalance: 1 }));
  assert.equal(store.getSaveStatus(), "unsaved");
  globalThis.localStorage = real;
});

test("D-remove removing one learner leaves the others untouched and drops their data", () => {
  data.clear();
  store.resetStoreCacheForTests();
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
  store.resetStoreCacheForTests();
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
  store.resetStoreCacheForTests();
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
