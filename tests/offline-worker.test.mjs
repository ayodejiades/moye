import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

// M07: the static worker, run against a synthetic Cache API and a fake network. No browser.
const source = readFileSync(new URL("../tools/pages-cache.js", import.meta.url), "utf8");
const ORIGIN = "https://moye.invalid";

const CORE = ["/", "/learn", "/offline", "/_next/static/app.js", "/_next/static/app.css", "/moyo/smile.webp"];
const VOICE = ["/voice/a.mp3", "/voice/b.mp3"];
const typeFor = (p) => (p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".webp") ? "image/webp" : p.endsWith(".mp3") ? "audio/mpeg" : "text/html; charset=utf-8");

function world({ cache = "moye-static-new", core = CORE, voice = VOICE, preset = {} } = {}) {
  const stores = new Map(Object.entries(preset).map(([k, files]) => [k, new Map(files)]));
  const net = { up: true, broken: new Map(), types: new Map(), calls: [] };
  const fakeCaches = {
    keys: async () => [...stores.keys()],
    delete: async (k) => stores.delete(k),
    open: async (k) => {
      if (!stores.has(k)) stores.set(k, new Map());
      const m = stores.get(k);
      return {
        put: async (p, r) => m.set(typeof p === "string" ? p : new URL(p.url).pathname, r.clone()),
        match: async (p) => m.get(typeof p === "string" ? p : new URL(p.url).pathname)?.clone(),
        keys: async () => [...m.keys()].map((p) => ({ url: ORIGIN + p })),
      };
    },
  };
  const fakeFetch = async (input) => {
    const path = typeof input === "string" ? input : new URL(input.url).pathname;
    net.calls.push(path);
    if (!net.up) throw Error("offline");
    if (net.broken.has(path)) return new Response("x", { status: net.broken.get(path) });
    return new Response("body of " + path, { headers: { "content-type": net.types.get(path) ?? typeFor(path) } });
  };
  const events = {};
  const self = { location: { origin: ORIGIN }, clients: { claim: async () => {} }, addEventListener: (n, f) => (events[n] = f) };
  const PACKS = { core: { files: core, bytes: 100 }, voice: { files: voice, bytes: 50 } };
  runInNewContext(source, { CACHE: cache, PACKS, caches: fakeCaches, self, fetch: fakeFetch, URL, Response, Request, console });
  const run = (type) => new Promise((res, rej) => events[type]({ waitUntil: (p) => p.then(res, rej) }));
  const ask = (data) => new Promise((resolve) => {
    let work;
    events.message({ data, ports: [{ postMessage: resolve }], waitUntil: (p) => (work = p) });
    work?.catch(() => {});
  });
  const get = (path, { mode = "no-cors", headers = {}, method = "GET" } = {}) => {
    let out;
    const request = new Request(ORIGIN + path, { headers, method });
    Object.defineProperty(request, "mode", { value: mode });
    events.fetch({ request, respondWith: (p) => (out = p) });
    return out;
  };
  return { stores, net, run, ask, get };
}

test("[M07] install saves the core pack and leaves the voice pack alone", async () => {
  const w = world();
  await w.run("install");
  assert.deepEqual([...w.stores.get("moye-static-new").keys()].sort(), [...CORE].sort());
});

test("[M07] a core file that fails thrown away the new release and keeps the running one", async () => {
  const w = world({ preset: { "moye-static-old": [["/", new Response("old")]] } });
  w.net.broken.set("/moyo/smile.webp", 503);
  await assert.rejects(w.run("install"));
  assert.ok(!w.stores.has("moye-static-new"));
  assert.ok(w.stores.has("moye-static-old"));
});

test("[M07] a script served with the wrong type is refused", async () => {
  const w = world();
  w.net.types.set("/_next/static/app.js", "text/html");
  await assert.rejects(w.run("install"), /Incomplete download/);
});

test("[M07] an error page served as a 200 document is refused", async () => {
  const w = world();
  w.net.types.set("/learn", "text/plain");
  await assert.rejects(w.run("install"), /Incomplete download/);
});

test("[M07] activation keeps the previous release for open tabs and never touches other apps", async () => {
  const w = world({ preset: { "other-app": [], "moye-static-ancient": [], "moye-static-old": [["/_next/static/old-only.js", new Response("o")]], "moye-meta": [["/active", new Response("moye-static-old")]] } });
  await w.run("install");
  await w.run("activate");
  const names = [...w.stores.keys()];
  assert.ok(names.includes("other-app"));
  assert.ok(names.includes("moye-static-old"));
  assert.ok(names.includes("moye-static-new"));
  assert.ok(!names.includes("moye-static-ancient"));
});

test("[M07] an old tab can still load a file only the previous release had", async () => {
  const w = world({ core: [...CORE, "/_next/static/old-only.js"], preset: { "moye-static-old": [["/_next/static/old-only.js", new Response("old chunk", { headers: { "content-type": "text/javascript" } })]], "moye-meta": [["/active", new Response("moye-static-old")]] } });
  await w.run("install");
  await w.run("activate");
  w.stores.get("moye-static-new").delete("/_next/static/old-only.js");
  w.net.up = false;
  const res = await w.get("/_next/static/old-only.js");
  assert.equal(await res.text(), "old chunk");
});

test("[M07] a page that was never saved sends an offline learner to a page with a way back", async () => {
  const w = world();
  await w.run("install");
  w.net.up = false;
  const res = await w.get("/lesson/zzz", { mode: "navigate" });
  assert.equal(res.status, 302);
  assert.match(res.headers.get("location"), /\/offline\?missing=%2Flesson%2Fzzz$/);
  assert.equal(w.get("/lesson/zzz.json"), undefined, "a data request is never answered with a page");
  assert.equal(w.get("/api/health"), undefined);
  assert.equal(w.get("/learn", { method: "POST" }), undefined);
  assert.equal(w.get("/learn", { headers: { RSC: "1" } }), undefined);
});

test("[M07] saved pages open with the network off", async () => {
  const w = world();
  await w.run("install");
  w.net.up = false;
  for (const p of ["/", "/learn", "/offline"]) assert.match(await (await w.get(p)).text(), /body of/);
});

test("[M07] status counts what is really saved, so an evicted file is noticed", async () => {
  const w = world();
  await w.run("install");
  let s = await w.ask({ type: "status" });
  assert.equal(s.packs.core.ready, true);
  assert.equal(s.packs.voice.ready, false);
  assert.equal(s.packs.voice.saved, 0);
  w.stores.get("moye-static-new").delete("/moyo/smile.webp");
  s = await w.ask({ type: "status" });
  assert.equal(s.packs.core.ready, false);
  assert.equal(s.packs.core.saved, CORE.length - 1);
});

test("[M07] repair downloads only what is missing and says how many failed", async () => {
  const w = world();
  await w.run("install");
  w.stores.get("moye-static-new").delete("/moyo/smile.webp");
  w.net.calls.length = 0;
  let s = await w.ask({ type: "fill", pack: "core" });
  assert.deepEqual(w.net.calls, ["/moyo/smile.webp"]);
  assert.equal(s.packs.core.ready, true);
  assert.equal(s.failed, 0);
  w.net.broken.set("/voice/b.mp3", 503);
  s = await w.ask({ type: "fill", pack: "voice" });
  assert.equal(s.packs.voice.saved, 1, "the good file is kept");
  assert.equal(s.failed, 1);
  assert.equal(s.packs.voice.ready, false);
});

test("[M07] a recording opened online is kept for offline, with byte ranges", async () => {
  const w = world();
  await w.run("install");
  assert.equal((await (await w.get("/voice/a.mp3")).text()), "body of /voice/a.mp3");
  w.net.up = false;
  const part = await w.get("/voice/a.mp3", { headers: { range: "bytes=0-3" } });
  assert.equal(part.status, 206);
  assert.equal(await part.text(), "body");
});

test("[M07] a recording first asked for in pieces is answered, and the whole file is kept", async () => {
  const w = world();
  await w.run("install");
  const part = await w.get("/voice/a.mp3", { headers: { range: "bytes=0-3" } });
  assert.equal(part.status, 206);
  assert.equal(await part.text(), "body");
  w.net.up = false;
  assert.equal(await (await w.get("/voice/a.mp3")).text(), "body of /voice/a.mp3");
});

test("[M07] a recording served with the wrong type is passed on but not stored", async () => {
  const w = world();
  await w.run("install");
  w.net.types.set("/voice/b.mp3", "text/html");
  await w.get("/voice/b.mp3");
  assert.ok(!w.stores.get("moye-static-new").has("/voice/b.mp3"));
});

test("[M07] a missing core file offline answers plainly instead of hanging", async () => {
  const w = world();
  await w.run("install");
  w.stores.get("moye-static-new").delete("/moyo/smile.webp");
  w.net.up = false;
  assert.equal((await w.get("/moyo/smile.webp")).status, 503);
});

const { readinessOf, formatMegabytes } = await import("../lib/offline-status.ts");

test("[M07] readiness is read from saved counts, never from being online", () => {
  const pack = (saved, files, bytes = 1) => ({ files, saved, bytes, ready: saved === files });
  assert.equal(readinessOf(null, false).kind, "unsupported");
  assert.equal(readinessOf(null, true).kind, "not-installed");
  assert.deepEqual(readinessOf({ version: "v", packs: { core: pack(3, 5) } }, true), { kind: "core-missing", saved: 3, files: 5 });
  assert.deepEqual(readinessOf({ version: "v", packs: { core: pack(5, 5), voice: pack(0, 9) } }, true), { kind: "ready", voice: "none" });
  assert.deepEqual(readinessOf({ version: "v", packs: { core: pack(5, 5), voice: pack(4, 9) } }, true), { kind: "ready", voice: "some" });
  assert.deepEqual(readinessOf({ version: "v", packs: { core: pack(5, 5), voice: pack(9, 9) } }, true), { kind: "ready", voice: "all" });
});

test("[M07] sizes read as megabytes", () => {
  assert.equal(formatMegabytes(5_186_900), "5.2 MB");
});
