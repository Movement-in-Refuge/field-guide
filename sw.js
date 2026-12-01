// MiR Field Guide – offline support.
// Shows the saved copy straight away (works with no signal), and fetches
// the latest version in the background, so updates appear next time it opens.
const CACHE = 'mir-guide-v3';
const FILES = ['./', 'index.html', 'contacts.txt', 'logo.png', 'icon-192.png', 'icon-512.png',
  'manifest.webmanifest', 'map-coxs-bazar.jpg', 'map-ukhiya.jpg',
  'iscg-reference-map-oct-2025.pdf', 'mir-code-of-conduct-v1.pdf'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((res) => { if (res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => cached);
    return cached || fresh;
  }));
});
