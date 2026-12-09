/* ==========================================================================
   Fusion CRM Offline-First Service Worker
   Caches the full app shell so installed apps on macOS, Windows, Linux,
   Android, and iOS open instantaneously — even offline.
   ========================================================================== */

const CACHE_NAME = 'fusion-crm-v1';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/tokens.css',
  './styles/main.css',
  './styles/animations.css',
  './styles/mobile.css',
  './src/app.js',
  './src/charts.js',
  './src/data.js',
  './src/icons.js',
  './src/overlays.js',
  './src/pwa.js',
  './src/store.js',
  './src/views/dashboard.js',
  './src/views/pipeline.js',
  './src/views/projects.js',
  './src/views/clients.js',
  './src/views/quotes.js',
  './src/views/tasks.js',
  './src/views/meetings.js',
  './src/views/reports.js',
  './src/views/notes.js',
  './src/views/settings.js',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only cache same-origin app assets & Google Fonts
  const isSameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!isSameOrigin && !isFont) return;

  // Stale-while-revalidate: serve instantly from cache, refresh in background
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(req);
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && (res.type === 'basic' || res.type === 'cors')) {
            cache.put(req, res.clone());
          }
          return res;
        })
        .catch(() => cached || cache.match('./index.html'));

      return cached || networkFetch;
    })
  );
});
