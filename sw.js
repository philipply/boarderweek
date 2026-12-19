/* Offline-Cache für den Boarderweek-Dorfplan.
   Die Seite selbst wird zuerst frisch geladen (damit Programmänderungen sofort ankommen),
   bei schlechtem Netz am Berg kommt sie aus dem Cache. 3D-Bibliothek und Schriften vom CDN werden einmal gespeichert. */
const CACHE = 'sbw26-v24';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Kalenderdateien gehen direkt ans Netz, damit das Handy sie als Termin öffnet
  if (url.origin === location.origin && url.pathname.includes('/cal/')) return;

  // Seite: erst Netz, bei Funkloch der Cache
  if (req.mode === 'navigate' || (url.origin === location.origin && url.pathname.endsWith('.html'))) {
    e.respondWith(
      fetch(req, { cache:'no-cache' }).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Eigene Dateien, three.js und Schriften: aus dem Cache, im Hintergrund aktualisieren
  if (url.origin === location.origin || url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(
      caches.match(req).then(hit => {
        const net = fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; }).catch(() => hit);
        return hit || net;
      })
    );
  }
});
