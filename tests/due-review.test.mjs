import test from "node:test";
import assert from "node:assert/strict";
import { latestWrong, reviewFirst } from "../lib/due-review.ts";

// M03 (L07): a question whose latest attempt was wrong is offered first, up to two slots.
// The session length is locked, so review replaces the tail of the session, never adds to it.

const q = (id) => ({ id, skillId: "count", tier: 1 });
const log = (questionId, isCorrect, timestamp = 0) => ({ questionId, isCorrect, timestamp });

test("[L07] a question counts as due only when its latest attempt was wrong", () => {
  const wrong = latestWrong([log("a", false), log("a", true), log("b", false), log("c", true), log("c", false)]);
  assert.deepEqual([...wrong].sort(), ["b", "c"]);
});

test("[L07] due questions go first and the session length does not change", () => {
  const session = [q("s1"), q("s2"), q("s3"), q("s4")];
  const bank = [...session, q("r1"), q("r2")];
  const logs = [log("r1", false)];
  const out = reviewFirst(session, bank, logs);
  assert.equal(out.length, session.length);
  assert.equal(out[0].id, "r1");
  assert.deepEqual(out.slice(1).map((x) => x.id), ["s1", "s2", "s3"]);
});

test("[L07] at most two review items are placed first", () => {
  const session = [q("s1"), q("s2"), q("s3"), q("s4")];
  const bank = [...session, q("r1"), q("r2"), q("r3")];
  const logs = [log("r1", false), log("r2", false), log("r3", false)];
  const out = reviewFirst(session, bank, logs);
  assert.deepEqual(out.map((x) => x.id), ["r1", "r2", "s1", "s2"]);
});

test("[L07] no due review leaves the session exactly as it was", () => {
  const session = [q("s1"), q("s2")];
  assert.equal(reviewFirst(session, session, []), session);
  assert.equal(reviewFirst(session, session, [log("s1", true)]), session);
});

test("[L07] a question already in the session is not duplicated", () => {
  const session = [q("s1"), q("s2")];
  const out = reviewFirst(session, session, [log("s2", false)]);
  assert.equal(out.filter((x) => x.id === "s2").length, 1);
});

test("[L07] a question from another level in the log is ignored", () => {
  const session = [q("s1"), q("s2")];
  const bank = [...session, q("r1")];
  assert.equal(reviewFirst(session, bank, [log("other-level", false)]), session);
});
