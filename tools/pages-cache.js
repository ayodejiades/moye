/* global CACHE, PACKS */
// Public Next export only. PACKS is {core,voice,scenery}, each {files,bytes}, injected by tools/build-pages.mjs.
//
// core  : the app and every lesson. Installed all at once. If any file is wrong, the new
//         release is thrown away and the release already running stays untouched.
// voice : recordings. Optional. Saved on request or as a lesson opens. Never blocks an install.
// scenery: the landing page's dinosaur and space pictures. Optional. Saved as they are seen.
//
// Nothing here deletes a cache it did not create (names start with "moye-static-").
const META = "moye-meta";
const PACK_IDS = Object.keys(PACKS);
const FILES = PACK_IDS.flatMap(id => PACKS[id].files);
const assets = new Set(FILES);
const packOf = key => PACK_IDS.find(id => PACKS[id].files.includes(key));

const TYPES = [
  [/\.js$/, /javascript/], [/\.css$/, /text\/css/], [/\.webp$/, /image\/webp/],
  [/\.png$/, /image\/png/], [/\.mp3$/, /audio\/mpeg/], [/\.woff2$/, /font\/woff2|application\/font-woff2|octet-stream/],
  [/\.json$/, /json/], [/\.webmanifest$/, /json|manifest/],
];
/** A wrong type means a host rewrote the file or served an error page as a 200. */
function typeIsRight(key, type) {
  type = type || "";
  for (const [ext, want] of TYPES) if (ext.test(key)) return want.test(type);
  // Pages with no extension are documents.
  if (!/\.[a-z0-9]+$/i.test(key)) return /text\/html/.test(type);
  return true;
}

async function download(cache, key) {
  const res = await fetch(key, {cache:"reload", redirect:"error"});
  if (!res.ok || !typeIsRight(key, res.headers.get("content-type"))) throw Error("Incomplete download: " + key);
  await cache.put(key, res);
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const core = PACKS.core.files;
    try {
      for (let i=0; i<core.length; i+=8) await Promise.all(core.slice(i,i+8).map(key => download(cache, key)));
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
// No skipWaiting. Existing lessons finish on their current release.
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    // Keep the release that was running, so a tab opened before the update can still load its own files.
    const meta = await caches.open(META);
    const before = await meta.match("/active");
    const previous = before ? await before.text() : "";
    await meta.put("/active", new Response(CACHE));
    await meta.put("/previous", new Response(previous && previous !== CACHE ? previous : ""));
    const keep = new Set([CACHE, previous]);
    for (const name of await caches.keys()) {
      if (name.startsWith("moye-static-") && !keep.has(name)) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function previousCache() {
  const meta = await caches.open(META);
  const res = await meta.match("/previous");
  const name = res ? await res.text() : "";
  return name ? caches.open(name) : null;
}

/** What is really saved, counted from the cache itself. navigator.onLine proves nothing about this. */
async function status() {
  const cache = await caches.open(CACHE);
  const have = new Set((await cache.keys()).map(r => new URL(r.url).pathname));
  const packs = {};
  for (const id of PACK_IDS) {
    const files = PACKS[id].files;
    const saved = files.filter(f => have.has(f)).length;
    packs[id] = {files: files.length, saved, bytes: PACKS[id].bytes, ready: saved === files.length};
  }
  return {version: CACHE, packs};
}

/** Saves what is missing from one pack. Keeps going past a failure and reports how many it could not get. */
async function fillPack(id) {
  const cache = await caches.open(CACHE);
  const files = PACKS[id]?.files ?? [];
  let failed = 0;
  const missing = [];
  for (const key of files) if (!(await cache.match(key))) missing.push(key);
  for (let i=0; i<missing.length; i+=4) {
    await Promise.all(missing.slice(i,i+4).map(key => download(cache, key).catch(() => { failed++; })));
  }
  return {...(await status()), failed};
}

self.addEventListener("message", event => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];
  if (!port) return;
  if (data.type === "status") event.waitUntil(status().then(s => port.postMessage(s)));
  else if (data.type === "fill" && PACKS[data.pack]) event.waitUntil(fillPack(data.pack).then(s => port.postMessage(s)));
});

self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  // The app router asks with HEAD whether a page moved before it opens it. Answering from the saved copy keeps
  // links instant with no network.
  if (!["GET", "HEAD"].includes(req.method) || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  // Sign in returns with a one time code in the address. Leave it entirely to the browser.
  if (url.pathname.startsWith("/account-return")) return;
  let key = url.pathname;
  if (!assets.has(key) && !/%2f|%5c/i.test(key)) {
    try { key = decodeURI(key); } catch { return; }
  }
  if (!assets.has(key)) {
    // A page that is not saved. Offline, send the learner to a page that says so and links to practice.
    if (req.mode === "navigate" && !/\.[a-z0-9]+$/i.test(key)) {
      event.respondWith(fetch(req).catch(() =>
        Response.redirect(url.origin + "/offline?missing=" + encodeURIComponent(url.pathname), 302)));
    }
    return;
  }
  // Only public documents and build artifacts can ignore the query. Never return
  // an HTML document to a component or data request.
  if (req.headers.has("RSC") && !key.endsWith(".txt")) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let res = await cache.match(key);
    if (!res) {
      // An old tab asking for a file only the previous release had.
      const old = await previousCache();
      res = old ? await old.match(key) : undefined;
    }
    if (!res) {
      try {
        // A player asks for audio in pieces, and a cache refuses a piece. Fetch the whole file, then cut it below.
        const piece = req.method === "GET" && req.headers.has("range") && key.endsWith(".mp3");
        const live = await fetch(piece ? key : req);
        // Optional files fill the cache as they are used. A wrong type or error is passed on, never stored.
        if (live.ok && req.method === "GET" && packOf(key) !== "core" && typeIsRight(key, live.headers.get("content-type"))) {
          await cache.put(key, live.clone());
        }
        if (!piece || !live.ok) return live;
        res = live;
      } catch { return new Response("Reconnect to restore this lesson.",{status:503}); }
    }
    if (req.method === "HEAD") return res;
    const range = req.headers.get("range");
    if (!range || !key.endsWith(".mp3")) return res;
    const bytes = await res.arrayBuffer();
    const match = /^bytes=(\d+)-(\d*)$/.exec(range);
    if (!match) return res;
    const start = Number(match[1]);
    const end = Math.min(match[2] ? Number(match[2]) : bytes.byteLength-1, bytes.byteLength-1);
    if (start>end) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+bytes.byteLength}});
    return new Response(bytes.slice(start,end+1),{status:206,headers:{
      "Content-Type":"audio/mpeg", "Accept-Ranges":"bytes",
      "Content-Length":String(end-start+1), "Content-Range": "bytes "+start+"-"+end+"/"+bytes.byteLength
    }});
  })());
});
