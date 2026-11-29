const CACHE_NAME = 'my-games-public-v2';
const OFFLINE_URL = '/offline.html';
const publicFiles = [OFFLINE_URL, '/manifest.webmanifest?v=20261129', '/icons/icon-192x192.png?v=20261129', '/icons/icon-512x512.png?v=20261129'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(publicFiles)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key !== CACHE_NAME && (key.startsWith('boardgamecrew-') || key.startsWith('my-games-web-') || key.startsWith('my-games-public-'))
  ).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.match(OFFLINE_URL)) || Response.error()));
  } else if (publicFiles.includes(url.pathname + url.search)) {
    event.respondWith(caches.match(request).then(hit => hit || fetch(request)));
  }
});
