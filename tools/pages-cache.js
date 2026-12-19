/* global CACHE, FILES */
// Public Next export only. A failed install must leave the active release intact.
const assets = new Set(FILES);
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      for (let i=0; i<FILES.length; i+=8) {
        await Promise.all(FILES.slice(i,i+8).map(async key => {
          const res = await fetch(key, {cache:"reload", redirect:"error"});
          if (!res.ok || (key.endsWith(".js") && !res.headers.get("content-type")?.includes("javascript"))) {
            throw Error("Incomplete download: " + key);
          }
          await cache.put(key, res);
        }));
      }
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
// No skipWaiting. Existing lessons finish on their current release.
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith("moye-static-") && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  let key = url.pathname;
  if (!assets.has(key) && !/%2f|%5c/i.test(key)) {
    try { key = decodeURI(key); } catch { return; }
  }
  // Only public documents and build artifacts can ignore the query. Never return
  // an HTML document to a component or data request.
  if (!assets.has(key) || (req.headers.has("RSC") && !key.endsWith(".txt"))) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const res = await cache.match(key);
    if (!res) {
      try { return await fetch(req); }
      catch { return new Response("Reconnect to restore this lesson.",{status:503}); }
    }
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
