import test from "node:test";
import assert from "node:assert/strict";
import { selectAt, lastSeenByQuestion } from "../lib/next-item.ts";

// M03 (L02, L06): when two items are equally close to the wanted tier, prefer the easier tier,
// then the least recently seen, then the stable ID. Never a random or input-order accident.

const q = (id, tier, skillId = "count") => ({ id, tier, skillId });

test("[L06] the easier tier wins a tie, even when it appears later", () => {
  // Wanted tier 2: tier 1 and tier 3 are equally close, and the harder one comes first.
  const queue = [q("slot", 5), q("hard", 3), q("easy", 1)];
  const picked = selectAt(queue, 0, queue.length, { count: { pKnown: 0.5, tier: 2 } }, {});
  assert.equal(picked[0].id, "easy");
});

test("[L06] among equal tiers, the least recently seen question comes first", () => {
  const queue = [q("slot", 9), q("seenYesterday", 2), q("neverSeen", 2)];
  const picked = selectAt(queue, 0, queue.length, { count: { pKnown: 0.5, tier: 2 } }, { seenYesterday: 1000 });
  assert.equal(picked[0].id, "neverSeen");
});

test("[L06] with equal tier and equal recency, the stable ID decides", () => {
  const queue = [q("slot", 9), q("b-item", 2), q("a-item", 2)];
  const picked = selectAt(queue, 0, queue.length, { count: { pKnown: 0.5, tier: 2 } }, {});
  assert.equal(picked[0].id, "a-item");
  const again = selectAt(queue, 0, queue.length, { count: { pKnown: 0.5, tier: 2 } }, {});
  assert.deepEqual(again, picked, "the same input gives the same order");
});

test("[L02] an item from another skill is never moved into the slot", () => {
  const queue = [q("slot", 9), q("other", 2, "addition")];
  assert.equal(selectAt(queue, 0, 2, {}, {})[0].id, "slot");
});

test("[L02] nothing beyond the session end is moved", () => {
  const queue = [q("slot", 9), q("late", 2)];
  assert.equal(selectAt(queue, 0, 1, {}, {})[0].id, "slot");
});

test("[L06] last seen times come from the attempt log, newest per question", () => {
  const map = lastSeenByQuestion([
    { questionId: "a", timestamp: 10 },
    { questionId: "a", timestamp: 40 },
    { questionId: "b", timestamp: 25 },
  ]);
  assert.deepEqual(map, { a: 40, b: 25 });
  assert.deepEqual(lastSeenByQuestion([]), {});
});
