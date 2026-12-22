import assert from "node:assert/strict";
import { test } from "node:test";
import { focusLevel, isSkippable, levelStatus } from "../lib/level-status.ts";
import { hatIn3D } from "../lib/outfit.ts";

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

test("the hero's hats are named by what the hive calls them", () => {
  assert.equal(hatIn3D("hat-safari"), "none");
  assert.equal(hatIn3D("hat-honey-crown"), "crown");
});

test("only an open level before the Start button can be skipped", () => {
  const maths = ["s1", "s2", "s3"];
  assert.equal(isSkippable("s1", maths, [], ["s1", "s2"], "s2"), true);
  assert.equal(isSkippable("s2", maths, [], ["s1", "s2"], "s2"), false);
  assert.equal(isSkippable("s1", maths, ["s1"], ["s1", "s2"], "s2"), false);
  assert.equal(isSkippable("s3", maths, [], ["s1", "s2"], "s2"), false);
  assert.equal(isSkippable("s1", maths, [], ["s1"], null), false);
});
