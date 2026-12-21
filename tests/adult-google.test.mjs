import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { adultGoogle, readGoogleConfig, SESSION_KEY, googleIsOn, liveGoogle } from "../lib/adult-google.ts";

// A stand in for the account service. No live provider is contacted or claimed here.

const CONFIG = { url: "https://demo.supabase.co", key: "sb_publishable_x" };

function setup(over = {}) {
  const data = new Map();
  const seen = { left: [], loads: 0, exchanges: [], signOuts: 0, address: "", cleaned: [] };
  const world = {
    now: 1_000_000,
    online: true,
    user: { id: "adult-1" },
    authorize: "https://demo.supabase.co/auth/v1/authorize?provider=google",
    exchangeError: null,
    signOutError: null,
    ...over,
  };
  const client = {
    async signInWithOAuth(input) { seen.asked = input; return { data: { url: world.authorize }, error: null }; },
    async exchangeCodeForSession(code) { seen.exchanges.push(code); data.set(SESSION_KEY, "session"); return { error: world.exchangeError }; },
    async getUser() { return { data: { user: world.user }, error: null }; },
    async signOut() { seen.signOuts++; return { error: world.signOutError }; },
  };
  const google = adultGoogle(CONFIG, {
    async load() { seen.loads++; return client; },
    storage: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) },
    online: () => world.online,
    now: () => world.now,
    origin: "http://localhost:3000",
    address: () => seen.address,
    cleanAddress: (p) => seen.cleaned.push(p),
    leave: (u) => seen.left.push(u),
  });
  const back = (query) => { seen.address = `http://localhost:3000/account-return${query}`; };
  return { google, world, seen, data, back };
}

test("the shipped build has Google off and loads nothing", () => {
  assert.equal(googleIsOn, false);
  assert.equal(liveGoogle(), null);
  assert.doesNotMatch(readFileSync("lib/adult-google.ts", "utf8"), /^import .*supabase-js/m, "the library is only ever loaded on request");
});

test("a missing, half filled, secret or foreign setup stays off", () => {
  const url = "https://demo.supabase.co", key = "sb_publishable_x";
  assert.ok(readGoogleConfig("1", url, key));
  for (const bad of [[undefined, url, key], ["0", url, key], ["true", url, key], ["1", undefined, key], ["1", url, undefined], ["1", url, "sb_secret_x"], ["1", "http://demo.supabase.co", key], ["1", "https://supabase.co.evil.test", key], ["1", "nonsense", key]])
    assert.equal(readGoogleConfig(...bad), null, JSON.stringify(bad));
});

test("starting asks which account, returns to one fixed address and leaves once", async () => {
  const { google, seen } = setup();
  await google.begin("signup");
  assert.equal(seen.asked.options.redirectTo, "http://localhost:3000/account-return");
  assert.equal(seen.asked.options.queryParams.prompt, "select_account");
  assert.equal(seen.left.length, 1);
});

test("offline, or a provider address on another host, never leaves the page", async () => {
  const off = setup({ online: false });
  await assert.rejects(off.google.begin("signin"));
  assert.equal(off.seen.loads, 0);
  const wrong = setup({ authorize: "https://demo.supabase.co.evil.test/authorize" });
  await assert.rejects(wrong.google.begin("signin"));
  assert.deepEqual(wrong.seen.left, []);
  assert.equal(wrong.data.size, 0);
});

test("a good return is checked once even when asked twice, and the code leaves the address", async () => {
  const { google, seen, back } = setup();
  await google.begin("signin");
  back("?code=abc");
  const [a, b] = await Promise.all([google.finish(), google.finish()]);
  assert.equal(a, "adult-1");
  assert.equal(b, "adult-1");
  assert.deepEqual(seen.exchanges, ["abc"]);
  assert.deepEqual(seen.cleaned, ["/account-return"]);
});

test("cancelled, codeless, unasked for and late returns all start again without an exchange", async () => {
  for (const [query, begun, wait] of [["?error=access_denied", true, 0], ["", true, 0], ["?code=abc", false, 0], ["?code=abc", true, 11 * 60_000], ["?code=abc", true, -5000]]) {
    const { google, seen, back, world } = setup();
    if (begun) await google.begin("signin");
    world.now += wait;
    back(query);
    await assert.rejects(google.finish(), (e) => !/abc|access_denied/.test(e.message));
    assert.deepEqual(seen.exchanges, [], query);
    assert.deepEqual(seen.cleaned, ["/account-return"]);
  }
});

test("a failed exchange or an unverified user is not signed in", async () => {
  const bad = setup({ exchangeError: new Error("no") });
  await bad.google.begin("signin");
  bad.back("?code=abc");
  await assert.rejects(bad.google.finish());
  const nobody = setup({ user: null });
  await nobody.google.begin("signin");
  nobody.back("?code=abc");
  await assert.rejects(nobody.google.finish());
  assert.equal(nobody.data.size, 0, "the half session is cleared");
});

test("signing out clears the tab even when the service does not answer, and says so", async () => {
  const { google, data, back } = setup({ signOutError: new Error("down") });
  data.set("moye_global_state_v2", "a child's work");
  await google.begin("signin");
  back("?code=abc");
  await google.finish();
  await assert.rejects(google.end());
  assert.deepEqual([...data.keys()], ["moye_global_state_v2"], "only the account's own keys go");
});
