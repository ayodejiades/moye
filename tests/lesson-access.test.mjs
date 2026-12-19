import test from "node:test";
import assert from "node:assert/strict";
import { lessonAccess } from "../lib/lesson-access.ts";

const known = ["s1", "s2", "r1"];

test("[L01] an unlocked level with questions opens", () => {
  assert.deepEqual(lessonAccess("s1", ["s1"], known, 5), { kind: "open", levelId: "s1" });
});

test("[L01] a forged or locked level does not open", () => {
  assert.equal(lessonAccess("s2", ["s1"], known, 5).kind, "locked");
});

test("[L01] an unknown level id is refused, not replaced with another level", () => {
  assert.deepEqual(lessonAccess("../../x", ["s1"], known, 5), { kind: "unknown" });
  assert.deepEqual(lessonAccess("s9", ["s1", "s9"], known, 5), { kind: "unknown" });
});

test("[L01] an empty bank does not open a lesson", () => {
  assert.equal(lessonAccess("s1", ["s1"], known, 0).kind, "empty");
  assert.equal(lessonAccess("s1", ["s1"], known, Number.NaN).kind, "empty");
});

test("[L01] a missing id falls back to the first level, which must still be unlocked", () => {
  assert.deepEqual(lessonAccess(undefined, ["s1"], known, 3), { kind: "open", levelId: "s1" });
  assert.equal(lessonAccess("", [], known, 3).kind, "locked");
});
