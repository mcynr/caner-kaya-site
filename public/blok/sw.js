/* Blok Ustası service worker: oyunu önbelleğe alır, internet yokken de açılır. */
const CACHE = 'blok-v4';
const FILES = [
  '/blok',
  '/blok/index.html',
  '/blok/manifest.webmanifest',
  '/blok/icon-180.png',
  '/blok/icon-192.png',
  '/blok/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('blok-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Önce ağ (güncel sürüm gelsin), ağ yoksa önbellek */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  /* Sıralama gibi canlı veriler önbelleğe alınmaz */
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('/blok/index.html')))
  );
});
