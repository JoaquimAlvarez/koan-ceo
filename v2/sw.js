// KōAN Consumer App — Service Worker PWA v5 (V2 Espejito 3-Category Unified + Real Offline Rituals Cache)
const CACHE_NAME = 'koan-app-v2-espejito-3cat';
const OFFLINE_RITUALS_CACHE = 'koan-offline-rituals-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== OFFLINE_RITUALS_CACHE && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // 1. Check Offline Rituals Cache first for cross-origin R2 media (Airplane Mode)
  if (url.origin !== self.location.origin) {
    event.respondWith(
      caches.open(OFFLINE_RITUALS_CACHE).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request);
        })
      )
    );
    return;
  }

  // 2. Same-origin app shell: network-first so hot deploys apply immediately, with offline fallback
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then((res) => res)
      .catch(() => caches.match(event.request))
  );
});
