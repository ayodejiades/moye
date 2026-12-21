import test from "node:test";
import assert from "node:assert/strict";

// Honey is spent in one place. These cover the ways a shop can go wrong: a second tap, a second tab, a
// different child, a full device, and a screen that asks for the wrong price.

const data = new Map();
let failWrites = false;
globalThis.localStorage = {
  getItem: (k) => (data.has(k) ? data.get(k) : null),
  setItem: (k, v) => {
    if (failWrites) throw new Error("QuotaExceededError");
    data.set(k, v);
  },
  removeItem: (k) => data.delete(k),
};
globalThis.window = { dispatchEvent() {}, addEventListener() {}, removeEventListener() {} };

const { getMoyeState, saveMoyeState } = await import("../lib/moye-store.ts");
const { commitWardrobe } = await import("../lib/wardrobe.ts");
const { quote } = await import("../lib/try-on.ts");
const KEY = "moye_global_state_v2";
const learner = (id, honey) => ({ id, name: id, role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: honey, streakDays: 0 });

function open(honey) {
  data.clear();
  failWrites = false;
  saveMoyeState({ profiles: [learner("a", honey), learner("b", 90)], currentProfileId: "a", activeProfileName: "a", honeyBalance: honey, ownedCosmetics: [], equippedHat: null });
}
const intend = (itemId, profileId = "a") => {
  const q = quote(getMoyeState(), itemId, profileId);
  return { profileId, itemId, action: q.action, after: q.after };
};

test("buying takes the catalogue price once and puts the item on", () => {
  open(40);
  const intent = intend("hat-cozy-beanie");
  const first = commitWardrobe(intent);
  assert.equal(first.status, "done");
  const after = getMoyeState();
  assert.equal(after.honeyBalance, first.balance);
  assert.ok(after.honeyBalance < 40);
  assert.deepEqual(after.ownedCosmetics, ["hat-cozy-beanie"]);
  assert.equal(after.equippedHat, "hat-cozy-beanie");

  assert.equal(commitWardrobe(intent).status, "changed", "a second tap on the same button does nothing");
  assert.deepEqual(getMoyeState(), after);
});

test("a balance changed by another tab stops the purchase the child agreed to", () => {
  open(40);
  const intent = intend("hat-cozy-beanie");
  const other = JSON.parse(data.get(KEY));
  data.set(KEY, JSON.stringify({ ...other, honeyBalance: 30 }));
  assert.equal(commitWardrobe(intent).status, "changed");
  assert.equal(getMoyeState().honeyBalance, 30);
  assert.deepEqual(getMoyeState().ownedCosmetics, []);
});

test("another child's screen cannot spend this child's honey", () => {
  open(40);
  const intent = intend("hat-cozy-beanie");
  assert.equal(commitWardrobe({ ...intent, profileId: "b" }).status, "changed");
  assert.equal(getMoyeState().honeyBalance, 40);
});

test("too little honey is refused, and so is a made up item or a made up balance", () => {
  open(1);
  const short = commitWardrobe({ profileId: "a", itemId: "hat-cozy-beanie", action: "buy", after: 1 });
  assert.equal(short.status, "short");
  assert.ok(short.need > 0);
  assert.equal(commitWardrobe({ profileId: "a", itemId: "hat-free", action: "buy", after: 1 }).status, "changed");
  open(40);
  assert.equal(commitWardrobe({ profileId: "a", itemId: "hat-cozy-beanie", action: "buy", after: 40 }).status, "changed");
  assert.equal(getMoyeState().honeyBalance, 40);
});

test("a full device keeps the honey and the old outfit, and says it was not saved", () => {
  open(40);
  const intent = intend("hat-cozy-beanie");
  const before = data.get(KEY);
  failWrites = true;
  assert.equal(commitWardrobe(intent).status, "not-saved");
  failWrites = false;
  assert.equal(data.get(KEY), before);
  assert.equal(getMoyeState().honeyBalance, 40);
});

test("putting away and wearing again are free", () => {
  open(40);
  const { balance } = commitWardrobe(intend("hat-cozy-beanie"));
  assert.equal(commitWardrobe(intend("hat-cozy-beanie")).action, "remove");
  assert.equal(getMoyeState().equippedHat, null);
  assert.equal(commitWardrobe(intend("hat-cozy-beanie")).action, "wear");
  assert.equal(getMoyeState().honeyBalance, balance);
});
