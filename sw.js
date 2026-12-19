/* Offline-Cache für die Boarderweek-App.
   Die Seite selbst wird zuerst frisch geladen (damit Programmänderungen sofort ankommen),
   bei schlechtem Netz am Berg kommt sie aus dem Cache. 3D-Bibliothek und Schriften vom CDN werden einmal gespeichert. */
const CACHE = 'sbw26-v27';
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

  // Seite: erst Netz. Antwortet das Netz nicht binnen 3 Sekunden (ein Balken am Berg) oder gar nicht, kommt die gespeicherte
  // Version. Die frische Seite wird im Hintergrund trotzdem geholt und gilt beim nächsten Öffnen.
  if (req.mode === 'navigate' || (url.origin === location.origin && url.pathname.endsWith('.html'))) {
    const net = fetch(req, { cache:'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
      return res;
    });
    e.waitUntil(net.then(() => {}, () => {}));
    e.respondWith(new Promise(resolve => {
      let done = false;
      const give = r => { if (!done && r) { done = true; resolve(r); } };
      const cached = () => caches.match('./index.html');
      const timer = setTimeout(() => cached().then(give), 3000);
      net.then(res => { clearTimeout(timer); give(res); })
         .catch(() => { clearTimeout(timer); cached().then(hit => give(hit || Response.error())); });
    }));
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
