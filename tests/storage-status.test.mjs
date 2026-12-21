import test from "node:test";
import assert from "node:assert/strict";

// M02 (A01): unreadable or blocked storage is reported, never overwritten, and never claimed as saved.

const data = new Map();
let mode = "normal"; // "normal" | "blocked"
globalThis.localStorage = {
  getItem: (k) => {
    if (mode === "blocked") throw new Error("SecurityError: storage disabled");
    return data.has(k) ? data.get(k) : null;
  },
  setItem: (k, v) => {
    if (mode === "blocked") throw new Error("SecurityError: storage disabled");
    data.set(k, v);
  },
  removeItem: (k) => {
    data.delete(k);
  },
};
globalThis.window = { dispatchEvent() {}, addEventListener() {}, removeEventListener() {} };

const { getMoyeState, getStorageStatus, persistMoyeState, setAsideDamagedState } = await import("../lib/moye-store.ts");
const KEY = "moye_global_state_v2";

test("[A01] an empty device reports empty and can save", () => {
  data.clear();
  mode = "normal";
  getMoyeState();
  assert.equal(getStorageStatus(), "empty");
  assert.equal(persistMoyeState({ honeyBalance: 30 }).ok, true);
  assert.equal(getStorageStatus(), "ok");
});

test("[A01] unreadable bytes are kept byte for byte and a write is refused", () => {
  const damaged = '{"honeyBalance": 99, "profiles": [';
  data.clear();
  data.set(KEY, damaged);
  mode = "normal";
  const state = getMoyeState();
  assert.equal(getStorageStatus(), "damaged");
  assert.equal(state.profiles.length, 0, "nothing is made up to fill the gap");
  const outcome = persistMoyeState({ honeyBalance: 1 });
  assert.equal(outcome.ok, false);
  assert.equal(outcome.held, true, "the change lasts until the page closes, and is not called saved");
  assert.equal(data.get(KEY), damaged, "the damaged bytes are never overwritten");
});

test("[A01] a learner can set damaged bytes aside under a time-stamped key, then save", () => {
  const damaged = "not json at all";
  data.clear();
  data.set(KEY, damaged);
  mode = "normal";
  getMoyeState();
  assert.equal(setAsideDamagedState(1234), true);
  assert.equal(data.get(`${KEY}.damaged-1234`), damaged, "the copy is kept");
  assert.equal(data.has(KEY), false);
  assert.equal(getStorageStatus(), "empty");
  assert.equal(persistMoyeState({ honeyBalance: 30 }).ok, true);
});

test("[A01] setting aside is refused when the bytes are not damaged", () => {
  data.clear();
  data.set(KEY, JSON.stringify({ honeyBalance: 5, profiles: [] }));
  mode = "normal";
  getMoyeState();
  assert.equal(getStorageStatus(), "ok");
  assert.equal(setAsideDamagedState(5), false);
  assert.ok(data.has(KEY));
});

test("[A01] blocked storage runs the app, reports unavailable and claims no save", () => {
  data.clear();
  mode = "blocked";
  try {
    const state = getMoyeState();
    assert.equal(getStorageStatus(), "unavailable");
    assert.equal(state.profiles.length, 0);
    assert.equal(persistMoyeState({ honeyBalance: 1 }).ok, false);
  } finally {
    mode = "normal";
  }
});
