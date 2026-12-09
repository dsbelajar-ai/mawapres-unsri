/**
 * sw.js — Service Worker PWA Portal Mawapres Unsri.
 * Aset statis: cache-first + segarkan di latar.
 * API Google Apps Script (script.google.com): TIDAK PERNAH di-cache SW.
 */
const CACHE_NAME = 'mawapres-unsri-v1.0.0';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/config.js',
  './js/ikon.js',
  './js/turbo.js',
  './js/pages-public.js',
  './js/pages-mhs.js',
  './js/pages-admin.js',
  './js/app.js',
  './assets/logo-unsri.png',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Jangan pernah cache API GAS atau Google OAuth
  if (url.origin.includes('script.google.com') || url.origin.includes('googleapis.com') || url.origin.includes('accounts.google.com')) {
    return;
  }

  // Navigasi HTML: network-first dengan fallback cache
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Aset statis: stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req).then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone));
        }
        return resp;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
