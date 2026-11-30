// RMF Safety PWA Service Worker (Network-First, Icon & Install Support)
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Always pass through to network to ensure fresh live data
  return;
});
