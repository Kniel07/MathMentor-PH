/*
 * MathMentor PH service worker — makes the installed app work offline.
 *
 * Strategy
 *  - install:   precache every app page listed by /offline-routes.json
 *  - pages:     network first (fresh content when online), cache fallback,
 *               then the /offline page
 *  - RSC data:  network first, cache fallback (client-side navigation)
 *  - /_next/static and /icons: cache first (file names are content-hashed)
 *
 * Bump VERSION when this file's logic changes or when a release adds pages
 * (lessons, problems) that already-installed devices should download for
 * offline use; old caches are removed on activate. Learner data lives in
 * localStorage and is never touched here.
 */
const VERSION = "v4";
const PAGES = `mathmentor-pages-${VERSION}`;
const ASSETS = `mathmentor-assets-${VERSION}`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGES);
      try {
        const res = await fetch("/offline-routes.json", { cache: "no-store" });
        const routes = await res.json();
        // Cache pages one by one so a single failure doesn't abort install,
        // and collect the JS/CSS each page references so it renders offline.
        const assetUrls = new Set();
        await Promise.all(
          routes.map(async (url) => {
            try {
              const r = await fetch(url, { cache: "no-store" });
              if (!r.ok) return;
              const html = await r.clone().text();
              for (const m of html.matchAll(/\/_next\/static\/[^"'\s)\\]+/g)) assetUrls.add(m[0]);
              await cache.put(url, r);
            } catch {
              /* skip this page */
            }
          }),
        );
        const assets = await caches.open(ASSETS);
        await Promise.all(
          [...assetUrls, "/icons/icon-192.png"].map((u) => assets.add(u).catch(() => undefined)),
        );
      } catch {
        await cache.add("/offline").catch(() => undefined);
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([PAGES, ASSETS]);
      for (const key of await caches.keys()) if (!keep.has(key)) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

function isStaticAsset(url) {
  return url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/");
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res.ok) (await caches.open(ASSETS)).put(request, res.clone());
  return res;
}

async function networkFirst(request, cacheKey, fallbackUrl) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(cacheKey, res.clone());
    return res;
  } catch {
    const cached = (await cache.match(cacheKey)) || (await caches.match(cacheKey, { ignoreSearch: true }));
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request));
  } else if (request.mode === "navigate") {
    // Key pages by path so "/dashboard?x" still finds the cached page.
    event.respondWith(networkFirst(request, url.pathname, "/offline"));
  } else if (request.headers.get("RSC") === "1") {
    event.respondWith(networkFirst(request, request, null));
  }
});
