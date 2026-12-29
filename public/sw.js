/*
 * Moye service worker.
 *
 * Purpose: make the app work with the network switched off after one visit, which is
 * the product promise in docs/SPEC.md section 5. Strategy is deliberately simple:
 * built files carry a hash in their name, so a saved one is always right and comes first.
 * Pages and pictures keep their names when they change, so the network comes first and the
 * saved copy steps in when it is off or slow.
 *
 * There is no background sync and no push. Nothing leaves the device.
 */

const VERSION = "moye-v9";
const CACHE = `${VERSION}`;
/** Recordings, saved a level at a time by lib/speak.ts. Their names change when they do. */
const VOICE = "moye-voice";

/** How long a page or picture waits for the network before the saved copy is shown. */
const SLOW_MS = 2000;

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
  "/voice/manifest.json",
  "/manifest.webmanifest",
  "/island/meadow.webp",
  "/island/meadow-night.webp",
  "/island/hill.webp",
  "/island/hill-night.webp",
  "/island/stones.webp",
  "/island/stones-night.webp",
  "/island/flowers.webp",
  "/island/flowers-night.webp",
  "/island/jar.webp",
  "/island/jar-night.webp",
  "/lands/stone-1.webp",
  "/lands/stone-2.webp",
  "/lands/stone-3.webp",
  "/lands/stone-4.webp",
  "/lands/stone-5.webp",
  "/lands/bee.webp",
  "/lands/butterfly.webp",
  "/moyo/meadow.webp",
  "/moyo/flower-rose.webp",
  "/moyo/flower-lilac.webp",
  "/moyo/flower-cream.webp",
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
  "/moyo-192.png",
  "/moyo-512.png",
  "/moyo-maskable-512.png",
  "/fonts/OpenDyslexic-Regular.otf",
  "/fonts/OpenDyslexic-Bold.otf",
  "/scenes/meadow.webp",
  "/scenes/ridge.webp",
  "/scenes/sky.webp",
  "/scenes/hive.webp",
  "/scenes/night.webp",
  "/first-steps",
  "/offline",
  "/moyo/think.webp",
  "/moyo/wave.webp",
  // First Steps is played by children who cannot read, so every picture it can ask about is saved.
  "/counters/football.webp",
  "/counters/rocket.webp",
  "/counters/dinosaur.webp",
  "/counters/star.webp",
  "/shelf/pet-bee.webp",
  "/shelf/pet-snail.webp",
  "/words/ant.webp",
  "/words/apple.webp",
  "/words/mango.webp",
  "/words/mat.webp",
  "/words/moon.webp",
  "/words/stool.webp",
  "/words/sun.webp",
  "/words/table.webp",
  "/words/tent.webp",
  "/words/tomato.webp",
  "/scenes/porch.webp",
  "/scenes/garden.webp",
  "/lands/meadow-morning-tall.webp",
  "/lands/meadow-morning-wide.webp",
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
            // An unread reply keeps its connection, and six of those stop the whole install.
            else await res.body?.cancel();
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

      if (hit && (url.pathname.startsWith("/_next/static/") || !navigator.onLine)) return hit;

      const fresh = fetch(request).then(async (res) => {
        if (res.ok && res.type === "basic") await cache.put(request, res.clone());
        return res;
      });
      if (hit) {
        event.waitUntil(fresh.catch(() => undefined));
        const slow = new Promise((resolve) => setTimeout(resolve, SLOW_MS, hit));
        return Promise.race([fresh.then((res) => (res.ok ? res : hit)).catch(() => hit), slow]);
      }

      try {
        return await fresh;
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
