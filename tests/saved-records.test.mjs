import test from "node:test";
import assert from "node:assert/strict";
import { readSaved } from "../lib/moye-store.ts";

// What earlier versions left on a device. Nothing a child did may be lost, and nothing may be made up.

const child = (id, name, extra = {}) => ({ id, name, role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: 0, streakDays: 0, ...extra });
const answer = { questionId: "q-math-1", skillId: "count-within-10", isCorrect: true, timestamp: 1 };

test("sample children nobody used are gone, and so are their honey and streak", () => {
  const state = readSaved(JSON.stringify({
    profiles: [child("profile-ayodeji", "Ayodeji", { honeyBalance: 24, streakDays: 6 }), child("profile-anjola", "Anjola")],
    currentProfileId: "profile-ayodeji", activeProfileName: "Ayodeji", honeyBalance: 24, streakDays: 6,
  }));
  assert.deepEqual(state.profiles, []);
  assert.equal(state.currentProfileId, "");
  assert.equal(state.honeyBalance, 0);
  assert.equal(state.streakDays, 0);
});

test("a sample profile a real child practised with is kept, answers and all", () => {
  const state = readSaved(JSON.stringify({
    profiles: [child("profile-ayodeji", "Ayodeji", { honeyBalance: 31 })],
    currentProfileId: "profile-ayodeji", honeyBalance: 31, attemptLogs: [answer], completedLevels: ["s1"],
  }));
  assert.equal(state.profiles.length, 1);
  assert.equal(state.honeyBalance, 31);
  assert.deepEqual(state.completedLevels, ["s1"]);
});

test("when an unused sample was active, the real child gets their own record and never the sample's", () => {
  const state = readSaved(JSON.stringify({
    profiles: [child("profile-ayodeji", "Ayodeji"), child("p9", "Tolu", { honeyBalance: 7, progress: { completedLevels: ["r1"], unlockedLevels: ["s1", "r1", "r2"] } })],
    currentProfileId: "profile-ayodeji", honeyBalance: 24,
  }));
  assert.equal(state.currentProfileId, "p9");
  assert.equal(state.activeProfileName, "Tolu");
  assert.equal(state.honeyBalance, 7);
  assert.deepEqual(state.completedLevels, ["r1"]);
});

test("older sample ids are renamed without making a second copy", () => {
  const state = readSaved(JSON.stringify({
    profiles: [child("profile-chidi", "Chidi", { progress: { attemptLogs: [answer] } }), child("p1", "Ada")],
    currentProfileId: "p1", attemptLogs: [answer],
  }));
  assert.deepEqual(state.profiles.map((p) => p.id), ["profile-ayodeji", "p1"]);
});

test("two children with one nickname stay two children", () => {
  const state = readSaved(JSON.stringify({ profiles: [child("p1", "Ada"), child("p2", "Ada")], currentProfileId: "p2" }));
  assert.deepEqual(state.profiles.map((p) => p.id), ["p1", "p2"]);
  assert.equal(state.currentProfileId, "p2");
});

test("a record with wrong types is refused, not repaired", () => {
  for (const bad of [
    "null", "[]", "7", "{",
    JSON.stringify({ honeyBalance: "lots" }),
    JSON.stringify({ honeyBalance: -4 }),
    JSON.stringify({ profiles: {} }),
    JSON.stringify({ profiles: [{ name: "no id" }] }),
    JSON.stringify({ profiles: [], attemptLogs: [{ questionId: 5 }] }),
    JSON.stringify({ profiles: [], skillMastery: { counting: { pKnown: "high", tier: 1 } } }),
    JSON.stringify({ profiles: [child("p1", "Ada", { progress: { completedLevels: "s1" } })] }),
  ]) assert.equal(readSaved(bad), null, bad);
});

test("fields this version does not know survive a read", () => {
  assert.equal(readSaved(JSON.stringify({ profiles: [child("p1", "Ada")], currentProfileId: "p1", later: { a: 1 } })).later.a, 1);
});

test("a learner who had chosen Football carries on in Meadow with everything they earned", () => {
  const state = readSaved(JSON.stringify({
    profiles: [{ ...child("p1", "Ada"), theme: "football", honeyBalance: 7 }, { ...child("p2", "Obi"), theme: "space" }],
    currentProfileId: "p1", selectedTheme: "football", honeyBalance: 30, completedLevels: ["s1"],
  }));
  assert.equal(state.selectedTheme, "meadow");
  assert.deepEqual(state.profiles.map((p) => p.theme), ["meadow", "space"]);
  assert.deepEqual([state.honeyBalance, state.completedLevels, state.profiles[0].honeyBalance], [30, ["s1"], 7]);
});
