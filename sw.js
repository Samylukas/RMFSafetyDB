/**
 * RMF Safety System - Full Offline-Ready Service Worker (V18)
 * Caches App Shell, Styles, Scripts, Icons, Fonts & PDF.js/Chart.js CDNs for Offline Use
 */
const CACHE_NAME = 'rmf-safety-offline-v20';
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css?v=2026.20',
  './script.js?v=2026.20',
  './manifest.json?v=2026.20',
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
  // لا نخزن استدعاءات Google Apps Script الحية في الكاش الثابت (بياناتها تُحفظ في IndexedDB و localStorage)
  if (url.includes('script.google.com') || url.includes('googleusercontent.com') || url.includes('google.com/favicon.ico')) {
    return;
  }

  // استراتيجية Network-First للصفحات والملفات المحلية مع العودة الفورية للكاش عند انقطاع الإنترنت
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
