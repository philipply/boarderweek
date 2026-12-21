/* Offline-Cache für die Ski- & Boarderweek-App.
   Die Seite selbst wird zuerst frisch geladen (damit Programmänderungen sofort ankommen),
   bei schlechtem Netz am Berg kommt sie aus dem Cache. 3D-Bibliothek und Schriften vom CDN werden einmal gespeichert. */
const CACHE = 'sbw26-v33';
const CORE = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon-maskable-512.png',
  './daten/programm.csv', './daten/deals.csv', './daten/einstellungen.csv', './daten/neuigkeiten.csv', './daten/demo-2026/programm.csv', './daten/demo-2026/deals.csv', './daten/demo-2026/einstellungen.csv', './daten/demo-2026/neuigkeiten.csv',
  './img/apres.webp', './img/club.webp', './img/contest.webp', './img/fcontest.webp', './img/freestyle.webp', './img/hobby.webp', './img/huette.webp', './img/konzert.webp', './img/neon.webp', './img/snowbase.webp', './img/testarea.webp', './img/volley.webp', './img/vtday.webp', './img/vtnight.webp', './img/vtsnow.webp'];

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

  // Seite und Programm-Tabellen: erst Netz. Antwortet das Netz nicht binnen 3 Sekunden (ein Balken am Berg) oder gar nicht,
  // kommt die gespeicherte Version. Die frische Fassung wird im Hintergrund trotzdem geholt und gilt beim nächsten Öffnen.
  // Die App selbst (./ oder ./index.html) bekommt einen festen Platz im Cache. Andere Seiten wie die Team-Seite gehen immer ans Netz.
  const app = new URL('./', self.registration.scope);
  const isApp = url.origin === location.origin && (url.pathname === app.pathname || url.pathname === app.pathname + 'index.html');
  if (req.mode === 'navigate' && !isApp) return;
  const page = isApp;
  const table = url.pathname.endsWith('.csv') || url.pathname.endsWith('/daten/stand.txt') || url.searchParams.get('output') === 'csv';
  if (page || table) {
    const key = page ? app.href : url.origin + url.pathname + (url.origin === location.origin ? '' : url.search);
    const net = fetch(req, { cache:'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
      return res;
    });
    e.waitUntil(net.then(() => {}, () => {}));
    e.respondWith(new Promise(resolve => {
      let done = false;
      const give = r => { if (!done && r) { done = true; resolve(r); } };
      const cached = () => caches.match(key);
      const timer = setTimeout(() => cached().then(give), 3000);
      net.then(res => { clearTimeout(timer); if (res.ok) give(res); else cached().then(hit => give(hit || res)); })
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

// Mitteilungen vom Push-Dienst (push/ im Repository): anzeigen und beim Antippen die App an der richtigen Stelle öffnen.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch(err){ d = { body:e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Ski- & Boarderweek', { body:d.body || '', icon:'icon-192.png', badge:'icon-192.png', tag:d.tag || undefined, data:{ url:d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type:'window', includeUncontrolled:true }).then(list => {
    const c = list.find(x => x.url.startsWith(self.registration.scope));
    if (c) return c.focus().then(w => (w || c).navigate(url)).catch(() => self.clients.openWindow(url));
    return self.clients.openWindow(url);
  }));
});
