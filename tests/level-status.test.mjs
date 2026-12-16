import assert from "node:assert/strict";
import { test } from "node:test";
import { focusLevel, levelStatus } from "../lib/level-status.ts";
import { canShowIn3D, hatIn3D, HATS_IN_3D } from "../lib/outfit.ts";

const ids = ["s1", "s2", "s3", "r1"];

test("each level has one status", () => {
  assert.equal(levelStatus("s1", ["s1"], ["s1"]), "done");
  assert.equal(levelStatus("s2", ["s1"], ["s1", "s2"]), "now");
  assert.equal(levelStatus("s3", ["s1"], ["s1", "s2"]), "later");
});

test("the Start button goes to the current level, else the furthest open one", () => {
  assert.equal(focusLevel(ids, [], ["s1", "r1"], "s1"), "s1");
  assert.equal(focusLevel(ids, [], ["s1", "s2", "s3"], "s2"), "s2");
  assert.equal(focusLevel(ids, ["s1"], ["s1", "s2", "r1"], "s1"), "r1");
  assert.equal(focusLevel(ids, ids, ids, "s1"), null);
});

test("3D is used only when everything she wears can be shown", () => {
  const bare = { equippedHat: null, equippedGlasses: null, equippedScarf: null, equippedPet: null };
  assert.equal(canShowIn3D(bare), true);
  for (const hat of Object.keys(HATS_IN_3D)) assert.equal(canShowIn3D({ ...bare, equippedHat: hat }), true);
  assert.equal(canShowIn3D({ ...bare, equippedHat: "hat-acorn" }), false);
  assert.equal(canShowIn3D({ ...bare, equippedGlasses: "glasses-star" }), false);
  assert.equal(canShowIn3D({ ...bare, equippedScarf: "scarf-teal" }), false);
  assert.equal(canShowIn3D({ ...bare, equippedPet: "pet-bee" }), false);
  assert.equal(hatIn3D("hat-safari"), "none");
  assert.equal(hatIn3D("hat-honey-crown"), "crown");
});
