/* global version, files */
self.addEventListener('install', (event) =>
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(files))),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('shoplite-') && key !== version) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const request = event.request,
    url = new URL(request.url);
  if (request.method !== 'GET') return;
  if (request.destination === 'image' && url.origin === 'https://picsum.photos') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(version);
        const saved = await cache.match(request);
        if (saved) return saved;
        const response = await fetch(request);
        if (response.ok || response.type === 'opaque') {
          try {
            await cache.put(request, response.clone());
          } catch {
            /* Storage may be full. */
          }
        }
        return response;
      })(),
    );
    return;
  }
  if (url.origin !== self.location.origin) return;
  const file = request.mode === 'navigate' ? '/index.html' : url.pathname;
  if (files.includes(file))
    event.respondWith(
      caches.open(version).then(async (cache) => (await cache.match(file)) ?? fetch(request)),
    );
});
