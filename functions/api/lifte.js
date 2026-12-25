/* Liftzeiten für die App, Adresse /api/lifte (läuft nur bei Cloudflare Pages).

   Liest das offizielle Bulletin des Skigebiets (Lumiplan) und gibt für jeden Lift Name, Art, erste und letzte Fahrt
   und den Status zurück. Die App fragt höchstens alle 10 Minuten, und so lange hält auch Cloudflare die Antwort vor.
   Wenn das Bulletin nicht erreichbar ist oder anders aussieht als erwartet, kommt 502 und die App nimmt daten/lifte.csv.

   Antwort: { ok, stand, quelle, lifte:[{ name, art, auf, zu, status }] }
   stand   Zeitpunkt, zu dem das Bulletin gelesen wurde (Millisekunden)
   art     Seilbahn, Funitel, Gondel, Sessellift, Schlepplift oder Förderband (wie in daten/lifte.csv)
   status  open, closed oder leer (leer heißt: nur geplante Zeiten, zum Beispiel nachts) */

const QUELLE = 'https://bulletinv3.lumiplan.pro/bulletin.php?station=val-thorens&lang=en';
const HALTEN = 600;   // Sekunden

/* Das Bulletin zeigt die Art nur als Bild, zum Beispiel DETACHABLE_CHAIRLIFT.svg. Pisten und Rodelbahnen haben andere Bilder und fallen hier durch. */
const ARTEN = [
  [/FUNITEL/, 'Funitel'],
  [/TRAM|CABLE_?CAR|FUNICULAR/, 'Seilbahn'],
  [/GONDOLA|CABRIOLET|TELECABIN/, 'Gondel'],
  [/CHAIR|TELEMIX/, 'Sessellift'],
  [/CARPET|CONVEYOR/, 'Förderband'],
  [/SURFACE|ROPE|TOW|T_?BAR|PLATTER|DRAG|SKI_?LIFT/, 'Schlepplift']
];
const artVon = bild => { const b = bild.toUpperCase(); for (const [re, art] of ARTEN) if (re.test(b)) return art; return ''; };
const STATUS = { opened:'open', open:'open', closed:'closed', on_hold:'closed', out_period:'closed' };   // scheduled und delayed: nur die Zeiten zählen

const ZEICHEN = { amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:' ', eacute:'é', egrave:'è', ecirc:'ê', agrave:'à', acirc:'â', ccedil:'ç', ocirc:'ô', ucirc:'û', icirc:'î', euml:'ë', iuml:'ï', rsquo:'’', lsquo:'‘', ndash:'–', mdash:'—' };
const klartext = s => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, c) => {
  if (c[0] !== '#') return ZEICHEN[c.toLowerCase()] ?? m;
  const n = /^#x/i.test(c) ? parseInt(c.slice(2), 16) : parseInt(c.slice(1), 10);
  return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
}).replace(/\s+/g, ' ').trim();

const ZEIT = /(?<!\d)(\d{1,2})\s?[:hH]\s?(\d{2})(?!\d)\s*([AaPp])?\.?\s?([Mm])?\.?/g;
function uhr(h, m, ap){
  h = +h; m = +m;
  if (ap){ if (h < 1 || h > 12) return ''; h = h % 12 + (/p/i.test(ap) ? 12 : 0); }
  return h < 24 && m < 60 ? String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') : '';
}
const minuten = t => +t.slice(0, 2) * 60 + +t.slice(3);
const KLEIN = new Set(['de', 'des', 'du', 'la', 'le', 'les', 'et', 'en', 'aux', 'au']);
/* Nur für den Fall, dass das Bulletin einen Namen einmal in Großbuchstaben liefert */
const schoen = n => /\p{Ll}/u.test(n) ? n : n.toLowerCase().replace(/[\p{L}\d]+/gu, (w, i) => i && KLEIN.has(w) ? w : w.length === 1 && i ? w : w[0].toUpperCase() + w.slice(1));

/* Jeder Lift und jede Piste steht im Bulletin in einem eigenen Kasten (Klasse POI_info): Bild der Art, Name, Zeiten, Bild des Status.
   Gelesen wird der Reihe nach, ohne auf die genaue Verschachtelung zu bauen. */
function lesen(html){
  const lifte = [], gesehen = new Set();
  const start = /class\s*=\s*["'][^"']*(?<![\w-])POI_info(?![\w-])[^"']*["'][^>]*>/g, an = [];
  for (let m; (m = start.exec(html));) an.push(m.index + m[0].length);
  for (let i = 0; i < an.length; i++){
    const kasten = html.slice(an[i], i + 1 < an.length ? an[i + 1] : Math.min(html.length, an[i] + 6000));
    let bild = '', name = '', status = '';
    const zeiten = [];
    for (const teil of kasten.split(/(<[^>]*>)/)){
      if (!teil) continue;
      if (teil[0] === '<'){
        const svg = /([\w-]+)\.svg/i.exec(teil);
        if (!svg) continue;
        const st = /^lp_runway_trail_(\w+)$/i.exec(svg[1]);
        if (st){ if (!status) status = st[1].toLowerCase(); }
        else if (!zeiten.length && !bild && !/^(default|lp_)/i.test(svg[1])) bild = svg[1];
        continue;
      }
      if (zeiten.length >= 2) continue;
      const text = klartext(teil);
      if (!text) continue;
      ZEIT.lastIndex = 0;
      let erste = -1;
      for (let z; zeiten.length < 2 && (z = ZEIT.exec(text));){
        const t = uhr(z[1], z[2], z[4] ? z[3] : '');
        if (t){ if (erste < 0) erste = z.index; zeiten.push(t); }
      }
      if (!name){   // der Name steht vor den Zeiten, im selben Textstück oder in einem davor
        const vor = (erste > 0 ? text.slice(0, erste) : erste < 0 && !zeiten.length ? text : '').replace(/[\s.:,;|–—-]+$/, '').trim();
        if (/\p{L}/u.test(vor)) name = vor;
      }
    }
    const art = artVon(bild);
    if (!art || !name || zeiten.length < 2 || minuten(zeiten[1]) <= minuten(zeiten[0])) continue;
    name = schoen(name).slice(0, 40);
    const key = name.toLowerCase() + '|' + art;
    if (gesehen.has(key)) continue;
    gesehen.add(key);
    lifte.push({ name, art, auf:zeiten[0], zu:zeiten[1], status:STATUS[status] || '' });
  }
  return lifte;
}

const json = (obj, status, halten) => new Response(JSON.stringify(obj), { status, headers:{ 'content-type':'application/json; charset=utf-8', 'cache-control':halten ? `public, max-age=${halten}` : 'no-store', 'x-robots-tag':'noindex' } });

export async function onRequestGet({ request, waitUntil }){
  const cache = typeof caches !== 'undefined' && caches.default, key = new Request(new URL('/api/lifte', request.url).toString());
  if (cache){ try { const hit = await cache.match(key); if (hit) return hit; } catch(err){} }
  let lifte = [];
  try {
    const r = await fetch(QUELLE, { headers:{ 'accept':'text/html', 'accept-language':'en', 'user-agent':'Mozilla/5.0 (compatible; Liftzeiten/1.0)' }, signal:AbortSignal.timeout(8000) });
    if (!r.ok) return json({ ok:false, fehler:'Bulletin antwortet mit ' + r.status }, 502);
    lifte = lesen(await r.text());
  } catch(err){
    return json({ ok:false, fehler:'Bulletin nicht erreichbar' }, 502);
  }
  if (lifte.length < 8) return json({ ok:false, fehler:'Bulletin nicht lesbar' }, 502);
  const res = json({ ok:true, stand:Date.now(), quelle:'Bulletin Val Thorens (Lumiplan)', lifte }, 200, HALTEN);
  if (cache){ try { waitUntil(cache.put(key, res.clone())); } catch(err){} }
  return res;
}
