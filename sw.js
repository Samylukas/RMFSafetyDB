/**
 * RMF Safety System - Full Offline-Ready Service Worker (V20 Modular)
 */
const CACHE_NAME = 'rmf-safety-offline-v22';
const CORE_ASSETS = [
  './',
  './index.html',
  './script.js?v=2026.22',
  './style.css?v=2026.22',
  './osh.html',
  './osh.js?v=2026.22',
  './env.html',
  './env.js?v=2026.22',
  './general-report.html',
  './general-report.js?v=2026.22',
  './directory.html',
  './directory.js?v=2026.22',
  './manifest.json?v=2026.22',
  './wmremove-transformed-removebg-preview.png',
  './LOGO-removebg-preview (1).png',
  './app-icon-192.png',
  './app-icon-512.png',
  'https://cdn.jsdelivr.net/npm/chart.js',
  'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',
  'https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of CORE_ASSETS) {
        try { await cache.add(url); } catch (e) {}
      }
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = req.url;
  if (url.includes('script.google.com') || url.includes('googleusercontent.com') || url.includes('google.com/favicon.ico')) {
    return;
  }
  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && (networkRes.status === 200 || networkRes.type === 'opaque')) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return networkRes;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: false }).then((cachedExact) => {
          if (cachedExact) return cachedExact;
          return caches.match(req, { ignoreSearch: true });
        })
      )
  );
});
