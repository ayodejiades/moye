/*
 * Moye service worker.
 *
 * Purpose: make the app work with the network switched off after one visit, which is
 * the product promise in docs/SPEC.md section 5. Strategy is deliberately simple:
 * cache first for our own GET requests, network only to fill the cache.
 *
 * There is no background sync and no push. Nothing leaves the device.
 */

const VERSION = "moye-v6";
const CACHE = `${VERSION}`;
/** Recordings, saved a level at a time by lib/speak.ts. Their names change when they do. */
const VOICE = "moye-voice";

/** The demo path and every screen a child or a teacher can reach. */
const PRECACHE = [
  "/",
  "/start",
  "/learn",
  "/lesson",
  "/done",
  "/hive",
  "/grownups",
  "/proof",
  "/manifest.webmanifest",
  "/voice/manifest.json",
  "/moyo/face.webp",
  "/moyo/meadow.webp",
  "/moyo/flower-rose.webp",
  "/moyo/flower-lilac.webp",
  "/moyo/flower-cream.webp",
  "/forest/tree-deep.webp",
  "/forest/tree-pale.webp",
  "/forest/bush.webp",
  "/forest/toadstools.webp",
  "/forest/flowers.webp",
  "/forest/tuft.webp",
  "/forest/butterfly.webp",
  "/moyo/smile.webp",
  "/moyo/smile-beanie.webp",
  "/moyo/smile-crown.webp",
  "/moyo/smile-flowers.webp",
  "/moyo/smile-wizard.webp",
  "/moyo/cheer.webp",
  "/moyo/cheer-beanie.webp",
  "/moyo/cheer-crown.webp",
  "/moyo/cheer-flowers.webp",
  "/moyo/cheer-wizard.webp",
  "/moyo/sleepy.webp",
  "/moyo/sleepy-beanie.webp",
  "/moyo/sleepy-crown.webp",
  "/moyo/sleepy-flowers.webp",
  "/moyo/sleepy-wizard.webp",
  "/moyo-192.png",
  "/moyo-512.png",
  "/moyo-maskable-512.png",
  "/fonts/OpenDyslexic-Regular.otf",
  "/fonts/OpenDyslexic-Bold.otf",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Add one at a time: a single 404 must not fail the whole install.
      await Promise.all(
        PRECACHE.map(async (path) => {
          try {
            const res = await fetch(path, { cache: "reload" });
            if (res.ok) await cache.put(path, res);
          } catch {
            /* offline during install is fine, the runtime handler will fill it */
          }
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n !== CACHE && n !== VOICE).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Only handle our own GET requests. Never touch POST, never touch another origin.
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/voice/") && url.pathname.endsWith(".mp3")) {
    event.respondWith(recording(request, url.pathname));
    return;
  }

  // Never cache the dev health probe or API responses: they must stay truthful.
  if (url.pathname.startsWith("/api/")) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(request, { ignoreSearch: true });

      if (hit) {
        // Refresh in the background so a redeploy is picked up on the next visit.
        event.waitUntil(
          fetch(request)
            .then((res) => (res.ok ? cache.put(request, res.clone()) : undefined))
            .catch(() => undefined),
        );
        return hit;
      }

      try {
        const res = await fetch(request);
        if (res.ok && res.type === "basic") {
          await cache.put(request, res.clone());
        }
        return res;
      } catch {
        // Offline and not cached: for a navigation, hand back the cached shell.
        if (request.mode === "navigate") {
          const shell = await cache.match("/");
          if (shell) return shell;
        }
        return new Response("Offline and not saved yet. Open Moye once with internet to save it.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    })(),
  );
});

/** A saved recording or a fetched one. Phones ask for audio in pieces, so ranges are honoured. */
async function recording(request, path) {
  const cache = await caches.open(VOICE);
  let res = await cache.match(path);
  if (!res) {
    res = await fetch(path).catch(() => new Response(null, { status: 504 }));
    if (res.status !== 200) return res;
    await cache.put(path, res.clone());
  }
  const range = /bytes=(\d+)-(\d*)/.exec(request.headers.get("range") || "");
  if (!range) return res;
  const body = await res.arrayBuffer();
  const start = Number(range[1]);
  const end = Math.min(body.byteLength - 1, range[2] ? Number(range[2]) : body.byteLength - 1);
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Range": `bytes ${start}-${end}/${body.byteLength}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}
