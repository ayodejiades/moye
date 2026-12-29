import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

// public/sw.js is the worker on the Vercel site. tools/pages-cache.js, tested in offline-worker.test.mjs, is the static one.
const source = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
const ORIGIN = "https://moye.invalid";

/** `net` is "up", "down", "slow" or "broken". Every path starts out saved as "old". */
function world(net, onLine = true) {
  const saved = new Map(), calls = [];
  const pathOf = (r) => (typeof r === "string" ? r : new URL(r.url).pathname);
  const cache = {
    match: async (r) => (saved.has(pathOf(r)) ? new Response(saved.get(pathOf(r))) : undefined),
    put: async (r, res) => void saved.set(pathOf(r), await res.text()),
  };
  const fetch = async (r) => {
    calls.push(pathOf(r));
    if (net === "down") throw Error("offline");
    if (net === "slow") return new Promise(() => {});
    const res = new Response("new", { status: net === "broken" ? 500 : 200 });
    Object.defineProperty(res, "type", { value: "basic" });
    return res;
  };
  const events = {};
  const self = { location: { origin: ORIGIN }, addEventListener: (n, f) => (events[n] = f) };
  runInNewContext(source, { self, caches: { open: async () => cache }, fetch, navigator: { onLine }, URL, Response, Promise, setTimeout: (f, _ms, v) => setTimeout(f, 5, v) });
  const get = async (path) => {
    let out;
    events.fetch({ request: new Request(ORIGIN + path), respondWith: (p) => (out = p), waitUntil: () => {} });
    return (await out).text();
  };
  return { saved, calls, get };
}

test("a changed picture or page shows on the very next visit, and is saved", async () => {
  for (const path of ["/scenes/ridge.webp", "/learn"]) {
    const w = world("up");
    w.saved.set(path, "old");
    assert.equal(await w.get(path), "new", path);
    assert.equal(w.saved.get(path), "new", path);
  }
});

test("the saved copy steps in when the network is off, slow or broken", async () => {
  for (const net of ["down", "slow", "broken"]) {
    const w = world(net);
    w.saved.set("/scenes/ridge.webp", "old");
    assert.equal(await w.get("/scenes/ridge.webp"), "old", net);
    assert.equal(w.saved.get("/scenes/ridge.webp"), "old", net);
  }
});

test("built files and a device with no connection never wait for the network", async () => {
  const w = world("up");
  w.saved.set("/_next/static/app.js", "old");
  assert.equal(await w.get("/_next/static/app.js"), "old");
  const off = world("down", false);
  off.saved.set("/learn", "old");
  assert.equal(await off.get("/learn"), "old");
  assert.deepEqual([w.calls, off.calls], [[], []]);
});

test("every file the live worker saves up front exists", async () => {
  const { existsSync, readFileSync } = await import("node:fs");
  const list = readFileSync("public/sw.js", "utf8").match(/const PRECACHE = \[([\s\S]*?)\];/)[1];
  const paths = [...list.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(paths.length > 10);
  const known = new Set(["/manifest.webmanifest"]);
  const missing = paths.filter((p) => !known.has(p) && !existsSync(p.includes(".") ? `public${p}` : `app${p === "/" ? "" : p}/page.tsx`));
  assert.deepEqual(missing, []);
});

test("every picture First Steps can show is saved up front", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const list = readFileSync("public/sw.js", "utf8").match(/const PRECACHE = \[([\s\S]*?)\];/)[1];
  const drawn = readFileSync("components/first-steps/pictures.tsx", "utf8").match(/"\/[a-z-]+\/[a-z-]+\.(webp)"/g);
  const words = readdirSync("public/words").map((f) => `"/words/${f}"`);
  assert.deepEqual([...drawn, ...words].filter((p) => !list.includes(p)), []);
});
