import test from "node:test";
import assert from "node:assert/strict";

const data = new Map();
globalThis.localStorage = { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
globalThis.window = { dispatchEvent() {}, addEventListener() {}, removeEventListener() {} };

const { exportProfileCopy } = await import("../lib/moye-store.ts");
const { planRestore, restorePatch, freshId, MAX_COPY_BYTES } = await import("../lib/learner-restore.ts");
const { ALL_CONTENT_QUESTIONS } = await import("../lib/content.generated.ts");

const q = ALL_CONTENT_QUESTIONS[0];
const progress = (extra = {}) => ({
  unlockedLevels: ["s1", "s2", "r1"], completedLevels: ["s1"], currentLevelId: "s2",
  equippedHat: "hat-acorn", equippedGlasses: null, equippedScarf: null, equippedPet: null, equippedDecor: null,
  ownedCosmetics: ["hat-acorn"], skillMastery: { [q.skillId]: { pKnown: 0.7, tier: 2 } },
  attemptLogs: [{ id: "e1", questionId: q.id, skillId: q.skillId, isCorrect: true, timestamp: 1000 }],
  honeyToday: { day: "2026-12-19", amount: 6 }, ...extra,
});
const learner = (id = "kid-1", extra = {}) => ({ id, name: "Kemi", role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: 12, streakDays: 3, progress: progress(), ...extra });
const state = (profiles, currentProfileId = profiles[0]?.id ?? "") => ({
  profiles, currentProfileId, honeyBalance: 99, streakDays: 1, unlockedLevels: ["s1", "r1"], completedLevels: [], currentLevelId: "s1",
  equippedHat: null, equippedGlasses: null, equippedScarf: null, equippedPet: null, equippedDecor: null, ownedCosmetics: [], skillMastery: {}, attemptLogs: [], honeyToday: null,
});
const file = (l, extra = {}) => JSON.stringify({ format: "moye-learner-copy", version: 1, savedAt: "2026-12-19T10:00:00.000Z", scope: "one learner", learner: l, ...extra });
const refused = (text, pattern) => {
  const r = planRestore(state([]), text);
  assert.equal(r.ok, false, "should be refused");
  if (pattern) assert.match(r.reason, pattern);
};

test("[restore] a saved copy round trips", () => {
  const live = { ...state([learner("a")], "a"), ...learner("a").progress, honeyBalance: 12, streakDays: 3 };
  const text = exportProfileCopy(live, "a");
  const plan = planRestore(state([]), text);
  assert.equal(plan.ok, true);
  assert.equal(plan.learner.name, "Kemi");
  assert.equal(plan.summary.levelsDone, 1);
  assert.equal(plan.conflict, null);
});

test("[restore] bad text, wrong format, wrong version and size are refused with a reason", () => {
  refused("{nope", /could not be read/);
  refused(JSON.stringify({ hello: 1 }), /not a saved Moye copy/);
  refused(file(learner(), { version: 2 }), /cannot read/);
  refused(file(learner(), { scope: "everyone" }), /exactly one learner/);
  refused(file(learner(), { savedAt: "yesterday" }), /valid date/);
  refused("x".repeat(MAX_COPY_BYTES + 1), /too large/);
});

test("[restore] ids this version does not know are refused, not repaired", () => {
  refused(file(learner("k", { curriculum: "mars" })), /course/);
  refused(file(learner("k", { theme: "pirates" })), /story/);
  refused(file(learner("k", { progress: progress({ unlockedLevels: ["s1", "zz"] }) })), /does not know/);
  refused(file(learner("k", { progress: progress({ ownedCosmetics: ["hat-nope"], equippedHat: null }) })), /does not know/);
  refused(file(learner("k", { progress: progress({ skillMastery: { "made-up-skill": { pKnown: 0.5, tier: 1 } } }) })), /skill/);
  refused(file(learner("k", { progress: progress({ attemptLogs: [{ id: "e", questionId: "nope", skillId: q.skillId, isCorrect: true, timestamp: 1 }] }) })), /question/);
});

test("[restore] impossible combinations are refused", () => {
  refused(file(learner("k", { progress: progress({ equippedHat: "hat-honey-crown" }) })), /owned outfit/);
  refused(file(learner("k", { progress: progress({ ownedCosmetics: ["glasses-star"], equippedHat: "glasses-star" }) })), /right kind/);
  refused(file(learner("k", { progress: progress({ completedLevels: ["s3"] }) })), /not unlocked/);
  refused(file(learner("k", { honeyBalance: -1 })), /out of range/);
  refused(file(learner("k", { honeyBalance: 1.5 })), /out of range/);
  refused(file(learner("k", { role: "teacher" })), /Only a learner/);
  refused(file(learner("k", { name: "" })), /name/);
  refused(file(learner("k", { progress: progress({ skillMastery: { [q.skillId]: { pKnown: 1.4, tier: 2 } } }) })), /out of range/);
  const dup = progress().attemptLogs[0];
  refused(file(learner("k", { progress: progress({ attemptLogs: [dup, dup] }) })), /repeated/);
});

test("[restore] a learner with a new id is added and no one else changes", () => {
  const cur = state([learner("a", { honeyBalance: 5 })], "a");
  const plan = planRestore(cur, file(learner("b")));
  const patch = restorePatch(cur, plan, "add");
  assert.deepEqual(patch.profiles.map((p) => p.id), ["a", "b"]);
  assert.equal(patch.profiles[0].honeyBalance, 5);
  assert.equal(patch.currentProfileId, undefined, "adding never switches the signed in learner");
});

test("[restore] the same id is a conflict and 'add' becomes keep both", () => {
  const cur = state([learner("a", { honeyBalance: 5 })], "a");
  const plan = planRestore(cur, file(learner("a", { honeyBalance: 40 })));
  assert.equal(plan.conflict.id, "a");
  const patch = restorePatch(cur, plan, "add");
  assert.equal(patch.profiles.length, 2);
  assert.equal(patch.profiles[0].honeyBalance, 5, "the existing learner is untouched");
  assert.equal(patch.profiles[1].id, "a-restored-2");
});

test("[restore] replace overwrites only that learner", () => {
  const cur = state([learner("a", { honeyBalance: 5 }), learner("b", { honeyBalance: 7 })], "b");
  const plan = planRestore(cur, file(learner("a", { honeyBalance: 40 })));
  const patch = restorePatch(cur, plan, "replace");
  assert.equal(patch.profiles.find((p) => p.id === "a").honeyBalance, 40);
  assert.equal(patch.profiles.find((p) => p.id === "b").honeyBalance, 7);
  assert.equal(patch.currentProfileId, undefined, "b stays signed in with b's own live state");
  assert.equal(patch.honeyBalance, undefined);
});

test("[restore] replacing the signed in learner loads the copy's progress, not the old one's", () => {
  const cur = state([learner("a", { honeyBalance: 5 })], "a");
  const plan = planRestore(cur, file(learner("a", { honeyBalance: 40 })));
  const patch = restorePatch(cur, plan, "replace");
  assert.equal(patch.currentProfileId, "a");
  assert.equal(patch.honeyBalance, 40);
  assert.deepEqual(patch.completedLevels, ["s1"]);
  assert.equal(patch.equippedHat, "hat-acorn");
});

test("[restore] fresh ids never collide", () => {
  const cur = state([learner("a"), learner("a-restored-2")]);
  assert.equal(freshId(cur, "a"), "a-restored-3");
});

test("[restore] restoring into an empty device works", () => {
  const cur = state([]);
  const plan = planRestore(cur, file(learner("a")));
  assert.equal(restorePatch(cur, plan, "add").profiles.length, 1);
});

test("[restore] a copy saved with the old Football story opens in Meadow", () => {
  const plan = planRestore(state([]), file(learner("k", { theme: "football" })));
  assert.equal(plan.ok, true);
  assert.equal(plan.learner.theme, "meadow");
  assert.equal(plan.learner.honeyBalance, 12);
});
