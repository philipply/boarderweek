/* Offline-Cache für die Ski- & Boarderweek-App.
   Die Seite selbst und die Tabellen werden zuerst frisch geladen (damit Programmänderungen sofort ankommen),
   bei schlechtem Netz am Berg kommen sie aus dem Cache. Karte, Schriften und Bilder liegen fest im Cache.
   Bei jeder Änderung an der App die Nummer in CACHE hochzählen, sonst bleiben alte Karten- und Schriftdateien liegen. */
const CACHE = 'sbw26-v51';
/* CORE muss da sein, sonst gilt die neue Fassung nicht. EXTRA darf bei wackligem Netz fehlen und kommt dann beim Benutzen nach. */
const CORE = ['./', './manifest.webmanifest', './icon-192.png', './img/logo.webp',
  './schrift/barlow-condensed-latin-800-italic.woff2', './schrift/barlow-condensed-latin-700-italic.woff2', './schrift/barlow-latin-500-normal.woff2', './schrift/barlow-latin-600-normal.woff2', './schrift/barlow-latin-700-normal.woff2',
  './daten/programm.csv', './daten/deals.csv', './daten/einstellungen.csv', './daten/neuigkeiten.csv', './daten/lifte.csv'];
const EXTRA = ['./karte/three.min.js', './karte/daten.js', './img/karte-tag.webp', './img/karte-nacht.webp', './img/ep-reisen.webp', './img/schirm-tag.webp', './icon-512.png', './apple-touch-icon.png', './icon-maskable-512.png',
  './daten/demo-2026/programm.csv', './daten/demo-2026/deals.csv', './daten/demo-2026/einstellungen.csv', './daten/demo-2026/neuigkeiten.csv',
  ...['apres', 'club', 'contest', 'fcontest', 'freestyle', 'hobby', 'huette', 'konzert', 'neon', 'snowbase', 'testarea', 'volley', 'vtday', 'vtnight', 'vtsnow', 'warten-tag', 'warten-nacht'].map(n => `./img/${n}.webp`)];
const WAIT = 2500;   // so lange darf das Netz brauchen, dann kommt die gespeicherte Fassung
let slowUntil = 0;   // war das Netz gerade zu langsam, wartet die App bei den nächsten Dateien kaum noch
const fresh = u => new Request(u, { cache:'reload' });

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(fresh)).then(() => Promise.allSettled(EXTRA.map(u => c.add(fresh(u)))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* Kam die Antwort aus dem Cache und das Netz liefert danach etwas anderes, bekommt die offene App Bescheid und bietet „Laden“ an. */
async function tellIfNew(id, was, res, app){
  if (!was || !id) return; const [a, b] = await Promise.all([was.text(), res.text()]); if (a === b) return;
  const c = await self.clients.get(id); if (c) c.postMessage({ type:'frisch', app });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), own = url.origin === location.origin;

  // Der Tagesstand der Lifte geht immer ans Netz. Fürs Funkloch merkt sich die App selbst den letzten Stand.
  if (own && url.pathname.includes('/api/')) return;

  // Die App selbst (./ oder ./index.html) bekommt einen festen Platz im Cache. Andere Seiten wie die Team-Seite gehen immer ans Netz.
  const app = new URL('./', self.registration.scope);
  const page = own && (url.pathname === app.pathname || url.pathname === app.pathname + 'index.html');
  if (req.mode === 'navigate' && !page) return;
  const table = url.pathname.endsWith('.csv') || url.pathname.endsWith('/daten/stand.txt') || url.searchParams.get('output') === 'csv';
  if (page || table) {
    const key = page ? app.href : url.origin + url.pathname + (own ? '' : url.search), id = e.resultingClientId || e.clientId;
    let given = null;   // Kopie der Fassung, die schon aus dem Cache herausgegeben wurde
    const net = fetch(req, { cache:'no-cache' });
    e.waitUntil(net.then(async res => {
      if (!res.ok) return; const copy = res.clone(), cmp = res.clone(), c = await caches.open(CACHE); await c.put(key, copy);
      if (given) await tellIfNew(id, given, cmp, page);
    }).catch(() => {}));
    e.respondWith(new Promise(resolve => {
      let done = false;
      const give = (r, old) => { if (!done && r) { done = true; if (old) given = r.clone(); resolve(r); } };
      const cached = () => caches.match(key);
      const timer = setTimeout(() => cached().then(hit => { if (hit) slowUntil = Date.now() + 30000; give(hit, true); }), Date.now() < slowUntil ? 250 : WAIT);
      net.then(res => { clearTimeout(timer); if (res.ok) give(res.clone()); else cached().then(hit => give(hit || res)); })
         .catch(() => { clearTimeout(timer); cached().then(hit => give(hit || Response.error())); });
    }));
    return;
  }
  if (!own) return;

  // Karte und Schriften ändern sich nur mit einer neuen Cache-Nummer: direkt aus dem Cache
  const fixed = /\/(karte|schrift)\//.test(url.pathname);
  e.respondWith(
    caches.match(req, { ignoreSearch:fixed }).then(hit => {
      if (hit && fixed) return hit;
      const net = fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(fixed ? url.origin + url.pathname : req, copy)); } return res; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })
  );
});

// Mitteilungen vom Push-Dienst (push/ im Repository): anzeigen und beim Antippen die App an der richtigen Stelle öffnen.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch(err){ d = { body:e.data ? e.data.text() : '' }; }
  const zeigen = self.registration.showNotification(d.title || 'Ski- & Boarderweek', { body:d.body || '', icon:'icon-192.png', badge:'icon-192.png', tag:d.tag || undefined, data:{ url:d.url || './' } });
  // Ist die App offen, lädt sie die Meldung sofort nach und ändert das Programm
  const sagen = self.clients.matchAll({ type:'window', includeUncontrolled:true }).then(l => l.forEach(c => c.postMessage({ type:'meldung' }))).catch(() => {});
  e.waitUntil(Promise.all([zeigen, sagen]));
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
