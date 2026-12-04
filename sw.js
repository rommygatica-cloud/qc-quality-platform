// 🫘 GARBANCITO — SERVICE WORKER

const CACHE_PREFIX = "qc-platform-";
const CACHE = "qc-platform-v2";

const STATIC_ASSETS = [
  "index.html",
  "styles.css",
  "app.js",
  "manifest.json",
  "data/defects.json",
  "data/docs.json",
  "assets/placeholder-grapes.svg"
];

// 🫘 INSTALL — PREPARE STATIC ASSETS

self.addEventListener("install", event => {

  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );

});

// 🫘 ACTIVATE — REMOVE OLD CACHE VERSIONS

self.addEventListener("activate", event => {

  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            key.startsWith(CACHE_PREFIX) &&
            key !== CACHE
          )
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );

});

// 🫘 FETCH — NETWORK FIRST FOR STATIC FILES

self.addEventListener("fetch", event => {

  const request = event.request;
  const url = new URL(request.url);

  // Never cache write operations or external API requests

  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin
  ) return;

  // Only manage application static files

  const isStaticAsset =
    request.mode === "navigate" ||
    /\.(html|js|css|svg|png|jpg|jpeg|ico|woff2?)$/i
      .test(url.pathname) ||
    url.pathname.endsWith("/manifest.json");

  if (!isStaticAsset) return;

  event.respondWith(

    fetch(request, { cache: "no-cache" })

      .then(response => {

        if (!response.ok) return response;

        const copy = response.clone();

        event.waitUntil(
          caches.open(CACHE)
            .then(cache => cache.put(request, copy))
            .catch(error => {
              console.warn("Static cache update failed:", error);
            })
        );

        return response;

      })

      .catch(async () => {

        const cache = await caches.open(CACHE);

        const cached = await cache.match(request);

        if (cached) return cached;

        if (request.mode === "navigate") {
          const fallback = await cache.match("index.html");
          if (fallback) return fallback;
        }

        return Response.error();

      })

  );

});