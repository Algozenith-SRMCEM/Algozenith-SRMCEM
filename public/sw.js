// Cache only a generic, static fallback. Never intercept API data, actions or RSC responses.
const version = "chapter-offline-v1";
self.addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache => cache.add("/offline.html")));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("chapter-offline-") && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || req.mode !== "navigate" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(fetch(req).catch(async () => (await caches.match("/offline.html")) || Response.error()));
});
