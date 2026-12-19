const version = 'BUILD_ID';
const shell = 'study-shell-' + version;
const art = 'study-art-' + version;
const assets = ['/', '/manifest.webmanifest', '/icons/180.png', '/icons/192.png', '/icons/512.png', '/icons/maskable.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(shell).then(cache => cache.addAll(
    assets.map(path => new Request(path, { cache: 'reload' }))
  )));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const previous = (await caches.keys()).filter(key =>
      (key.startsWith('study-shell-') || key.startsWith('study-art-')) && key !== shell && key !== art);
    // Keep previously downloaded artwork available across app updates.
    for (const key of previous) {
      if (key.startsWith('study-art-')) {
        const old = await caches.open(key);
        const current = await caches.open(art);
        for (const request of await old.keys()) {
          if (!await current.match(request)) await current.put(request, await old.match(request));
        }
      }
      await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const path = url.pathname === '/index.html' ? '/' : url.pathname;
  if (assets.includes(path)) {
    event.respondWith(caches.open(shell).then(async cache => (await cache.match(path)) || fetch(request)));
  } else if (path.startsWith('/backgrounds/')) {
    event.respondWith((async () => {
      const cache = await caches.open(art);
      const cached = await cache.match(path);
      if (cached && request.cache !== 'reload') return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.headers.get('content-type')?.startsWith('image/')) {
          await cache.put(path, response.clone()).catch(() => {});
        }
        return response.ok ? response : cached || response;
      } catch (error) {
        if (cached) return cached;
        throw error;
      }
    })());
  }
});
