/* Boarderweek Push: Anmeldungen, Erinnerungen und Nachrichten an alle.
   Läuft als Cloudflare Worker mit D1 (Datenbank), einer Queue (Versand in kleinen Paketen) und einem Cron (jede Minute fällige Erinnerungen).
   Web Push nach RFC 8291 (Verschlüsselung aes128gcm) und RFC 8292 (VAPID), nur mit WebCrypto, ohne Fremdpakete.
   Die VAPID-Schlüssel erzeugt der Worker beim ersten Aufruf selbst und legt sie in D1 ab; der private Schlüssel verlässt Cloudflare nie.
   Senden an alle geht nur mit dem Team-Passwort (Secret ADMIN_TOKEN, im Cloudflare-Dashboard zu setzen). */

const ORIGINS = ['https://boarderweek-app.pages.dev', 'https://philipply.github.io', 'http://localhost:8766', 'http://localhost:8767', 'http://localhost:8768'];
const CONTACT = 'https://boarderweek-app.pages.dev/';
const PUSH_HOSTS = [/(^|\.)push\.apple\.com$/, /^fcm\.googleapis\.com$/, /^jmt\d*\.google\.com$/, /^android\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
const CHUNK = 8;            // Geräte pro Queue-Nachricht: bleibt unter 10 ms CPU und 50 Subrequests im Gratis-Tarif
const MAX_REMINDERS = 80;   // pro Gerät

const enc = new TextEncoder();
const b64u = buf => { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = str => { const s = atob(String(str).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(str).length + 3) % 4)); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
const cat = (...parts) => { const n = parts.reduce((a, p) => a + p.length, 0), out = new Uint8Array(n); let o = 0; for (const p of parts){ out.set(p, o); o += p.length; } return out; };

/* ---------------- Schlüssel ---------------- */
let KEYS = null;
async function vapidKeys(env){
  if (KEYS) return KEYS;
  let row = await env.DB.prepare("SELECT v FROM config WHERE k = 'vapid'").first();
  if (!row){
    const kp = await crypto.subtle.generateKey({ name:'ECDSA', namedCurve:'P-256' }, true, ['sign', 'verify']);
    const v = JSON.stringify({ priv:await crypto.subtle.exportKey('jwk', kp.privateKey), pub:b64u(await crypto.subtle.exportKey('raw', kp.publicKey)) });
    await env.DB.prepare("INSERT OR IGNORE INTO config (k, v) VALUES ('vapid', ?)").bind(v).run();
    row = await env.DB.prepare("SELECT v FROM config WHERE k = 'vapid'").first();
  }
  const v = JSON.parse(row.v);
  KEYS = { pub:v.pub, priv:await crypto.subtle.importKey('jwk', v.priv, { name:'ECDSA', namedCurve:'P-256' }, false, ['sign']) };
  return KEYS;
}
const JWTS = new Map();
async function vapidAuth(keys, endpoint){
  const aud = new URL(endpoint).origin, now = Math.floor(Date.now() / 1000), hit = JWTS.get(aud);
  if (hit && hit.exp - now > 3600) return hit.h;
  const exp = now + 12 * 3600;
  const data = `${b64u(enc.encode(JSON.stringify({ typ:'JWT', alg:'ES256' })))}.${b64u(enc.encode(JSON.stringify({ aud, exp, sub:CONTACT })))}`;
  const sig = await crypto.subtle.sign({ name:'ECDSA', hash:'SHA-256' }, keys.priv, enc.encode(data));
  const h = `vapid t=${data}.${b64u(sig)}, k=${keys.pub}`;
  JWTS.set(aud, { h, exp });
  return h;
}

/* ---------------- Verschlüsselung (RFC 8291, aes128gcm) ---------------- */
async function hkdf(salt, ikm, info, bytes){
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name:'HKDF', hash:'SHA-256', salt, info }, k, bytes * 8));
}
async function encryptPayload(p256dh, authSecret, plain){
  const uaPub = unb64u(p256dh), auth = unb64u(authSecret);
  const eph = await crypto.subtle.generateKey({ name:'ECDH', namedCurve:'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name:'ECDH', namedCurve:'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name:'ECDH', public:uaKey }, eph.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(enc.encode('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name:'AES-GCM', iv:nonce }, key, cat(plain, new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);   // Datensatzgröße 4096
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}
async function sendPush(env, sub, payload, ttl){
  const keys = await vapidKeys(env);
  const body = await encryptPayload(sub.p256dh, sub.auth, enc.encode(JSON.stringify(payload)));
  const res = await fetch(sub.endpoint, { method:'POST', body, headers:{
    'Content-Encoding':'aes128gcm', 'Content-Type':'application/octet-stream', TTL:String(ttl), Urgency:'high', Authorization:await vapidAuth(keys, sub.endpoint) } });
  return res.status;
}

/* ---------------- Hilfen ---------------- */
const cors = req => { const o = req.headers.get('Origin'); return ORIGINS.includes(o) ? { 'Access-Control-Allow-Origin':o, 'Vary':'Origin', 'Access-Control-Allow-Methods':'GET, POST, OPTIONS', 'Access-Control-Allow-Headers':'Content-Type, Authorization', 'Access-Control-Max-Age':'86400' } : {}; };
const json = (req, data, status = 200) => new Response(JSON.stringify(data), { status, headers:{ 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', ...cors(req) } });
const okEndpoint = e => { try { const u = new URL(e); return u.protocol === 'https:' && PUSH_HOSTS.some(r => r.test(u.hostname)) && e.length < 1000; } catch(err){ return false; } };
const clip = (s, n) => String(s ?? '').slice(0, n);
const safeUrl = u => { u = clip(u || './', 300); return /^(\.\/|#|\?)/.test(u) || u.startsWith(CONTACT) ? u : './'; };
async function body(req){ const t = await req.text(); if (t.length > 40000) throw new Error('zu groß'); return t ? JSON.parse(t) : {}; }
function isAdmin(req, env){
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''), a = env.ADMIN_TOKEN || '';
  if (!a || a.length < 8 || t.length !== a.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ t.charCodeAt(i); return d === 0;
}
async function enqueue(env, items, bid = null){
  const msgs = []; for (let i = 0; i < items.length; i += CHUNK) msgs.push({ body:{ items:items.slice(i, i + CHUNK), bid } });
  for (let i = 0; i < msgs.length; i += 100) await env.PUSHQ.sendBatch(msgs.slice(i, i + 100));
  return msgs.length;
}

/* Ändert das Team eine Uhrzeit oder sagt etwas ab, sollen schon geplante Erinnerungen nicht zur alten Zeit kommen, auch wenn die App zu bleibt.
   Die Team-Seite rechnet aus, was sich verschiebt: drop = Schlüssel, die wegfallen, put = Erinnerungen, die neu oder anders kommen.
   Betroffen sind alle Geräte, die für diese Woche (start) Erinnerungen haben. Öffnet jemand die App, gleicht sie ihre Liste ohnehin ab. */
async function moveReminders(env, m){
  const start = Math.round(+(m && m.start)) || 0, t = Date.now(); if (!start) return;
  const list = v => (Array.isArray(v) ? v : []).slice(0, 12), key = k => `${start}|${clip(k, 20)}`, st = [];
  for (const r of list(m.put)) if (r && r.k && +r.at > t && +r.at < t + 400 * 864e5) st.push(env.DB.prepare('INSERT INTO reminders (endpoint, k, at, title, body, url, sent) SELECT DISTINCT endpoint, ?, ?, ?, ?, ?, 0 FROM reminders WHERE k LIKE ? ON CONFLICT(endpoint, k) DO UPDATE SET title = excluded.title, body = excluded.body, url = excluded.url, sent = CASE WHEN reminders.at = excluded.at THEN reminders.sent ELSE 0 END, at = excluded.at')
    .bind(key(r.k), Math.round(+r.at), clip(r.title, 120), clip(r.body, 240), safeUrl(r.url), `${start}|%`));
  const drop = list(m.drop); if (drop.length) st.push(env.DB.prepare(`DELETE FROM reminders WHERE sent = 0 AND k IN (${drop.map(() => '?').join(',')})`).bind(...drop.map(key)));
  if (st.length) await env.DB.batch(st);
}

/* ---------------- HTTP ---------------- */
async function handle(req, env, ctx){
  const url = new URL(req.url), p = url.pathname;
  if (req.method === 'OPTIONS') return new Response(null, { status:204, headers:cors(req) });
  if (p === '/' ) return json(req, { ok:true, name:'Boarderweek Push' });
  if (p === '/key') return json(req, { key:(await vapidKeys(env)).pub });
  if (p === '/news'){
    const r = await env.DB.prepare('SELECT id, created, title, body, url FROM broadcasts WHERE news = 1 ORDER BY id DESC LIMIT 80').all();
    return new Response(JSON.stringify({ ok:true, items:r.results }), { headers:{ 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'public, max-age=60', ...cors(req) } });
  }

  if (p === '/subscribe' && req.method === 'POST'){
    const b = await body(req), s = b.sub || {}, k = s.keys || {};
    if (!okEndpoint(s.endpoint) || !k.p256dh || !k.auth || k.p256dh.length > 120 || k.auth.length > 40) return json(req, { ok:false, error:'Ungültige Anmeldung' }, 400);
    const t = Date.now();
    await env.DB.prepare('INSERT INTO subs (endpoint, p256dh, auth, created, seen, fails) VALUES (?, ?, ?, ?, ?, 0) ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, seen = excluded.seen, fails = 0')
      .bind(s.endpoint, k.p256dh, k.auth, t, t).run();
    const hello = b.hello ? await sendPush(env, { endpoint:s.endpoint, p256dh:k.p256dh, auth:k.auth }, { title:'Mitteilungen sind an', body:'Du bekommst Erinnerungen und wichtige Änderungen zur Boarderweek, auch wenn die App zu ist.', url:'./', tag:'hallo' }, 600).catch(() => 0) : null;
    return json(req, { ok:true, hello });
  }
  if (p === '/unsubscribe' && req.method === 'POST'){
    const b = await body(req); if (!okEndpoint(b.endpoint)) return json(req, { ok:false }, 400);
    await env.DB.batch([env.DB.prepare('DELETE FROM reminders WHERE endpoint = ?').bind(b.endpoint), env.DB.prepare('DELETE FROM subs WHERE endpoint = ?').bind(b.endpoint)]);
    return json(req, { ok:true });
  }
  if (p === '/reminders' && req.method === 'POST'){
    const b = await body(req); if (!okEndpoint(b.endpoint)) return json(req, { ok:false }, 400);
    const known = await env.DB.prepare('SELECT 1 FROM subs WHERE endpoint = ?').bind(b.endpoint).first(); if (!known) return json(req, { ok:false, error:'Nicht angemeldet' }, 404);
    const t = Date.now(), items = (Array.isArray(b.items) ? b.items : []).filter(r => r && r.k && +r.at > t - 60e3 && +r.at < t + 400 * 864e5).slice(0, MAX_REMINDERS);
    const st = [env.DB.prepare(`DELETE FROM reminders WHERE endpoint = ? AND sent = 0 AND k NOT IN (${items.map(() => '?').join(',') || "''"})`).bind(b.endpoint, ...items.map(r => clip(r.k, 120)))];
    for (const r of items) st.push(env.DB.prepare('INSERT INTO reminders (endpoint, k, at, title, body, url, sent) VALUES (?, ?, ?, ?, ?, ?, 0) ON CONFLICT(endpoint, k) DO UPDATE SET title = excluded.title, body = excluded.body, url = excluded.url, sent = CASE WHEN reminders.at = excluded.at THEN reminders.sent ELSE 0 END, at = excluded.at')
      .bind(b.endpoint, clip(r.k, 120), Math.round(+r.at), clip(r.title, 120), clip(r.body, 240), safeUrl(r.url)));
    await env.DB.batch(st);
    return json(req, { ok:true, count:items.length });
  }
  if (p === '/status'){
    if (!isAdmin(req, env)) return json(req, { ok:false, error:env.ADMIN_TOKEN ? 'Falsches Passwort' : 'Team-Passwort noch nicht eingerichtet' }, 403);
    const [s, r, b] = await env.DB.batch([env.DB.prepare('SELECT count(*) AS n FROM subs'), env.DB.prepare('SELECT count(*) AS n FROM reminders WHERE sent = 0'), env.DB.prepare('SELECT id, created, title, body, url, targets, delivered, failed, news, push FROM broadcasts ORDER BY id DESC LIMIT 15')]);
    return json(req, { ok:true, subs:s.results[0].n, reminders:r.results[0].n, broadcasts:b.results });
  }
  if (p === '/send' && req.method === 'POST'){
    if (!isAdmin(req, env)) return json(req, { ok:false, error:env.ADMIN_TOKEN ? 'Falsches Passwort' : 'Team-Passwort noch nicht eingerichtet' }, 403);
    const b = await body(req), title = clip(b.title, 80).trim(), text = clip(b.body, 240).trim(), push = b.push !== false, news = b.news !== false;
    if (!title || !text) return json(req, { ok:false, error:'Titel und Text fehlen' }, 400);
    if (!push && !news && !b.test) return json(req, { ok:false, error:'Bitte „Mitteilung“ oder „In der App zeigen“ wählen' }, 400);
    const payload = { title, body:text, url:safeUrl(b.url), tag:'team-' + Date.now() };
    if (b.test){
      const s = okEndpoint(b.test) && await env.DB.prepare('SELECT endpoint, p256dh, auth FROM subs WHERE endpoint = ?').bind(b.test).first();
      if (!s) return json(req, { ok:false, error:'Dieses Gerät ist nicht für Mitteilungen angemeldet' }, 404);
      const status = await sendPush(env, s, { ...payload, title:'Test: ' + title }, 600);
      return json(req, { ok:status >= 200 && status < 300, status });
    }
    const subs = push ? (await env.DB.prepare('SELECT endpoint, p256dh, auth FROM subs WHERE fails < 5').all()).results : [];
    const r = await env.DB.prepare('INSERT INTO broadcasts (created, title, body, url, targets, news, push) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id').bind(Date.now(), payload.title, payload.body, payload.url, subs.length, news ? 1 : 0, push ? 1 : 0).first();
    if (subs.length) await enqueue(env, subs.map(s => ({ sub:s, payload, ttl:12 * 3600 })), r.id);
    if (news && b.rem) await moveReminders(env, b.rem).catch(() => {});   // die Nachricht ist schon draußen, ein Fehler hier darf kein zweites Senden auslösen
    return json(req, { ok:true, id:r.id, targets:subs.length, news, push });
  }
  if (p === '/news/remove' && req.method === 'POST'){
    if (!isAdmin(req, env)) return json(req, { ok:false, error:env.ADMIN_TOKEN ? 'Falsches Passwort' : 'Team-Passwort noch nicht eingerichtet' }, 403);
    const b = await body(req); await env.DB.prepare('UPDATE broadcasts SET news = 0 WHERE id = ?').bind(Math.round(+b.id) || 0).run();
    if (b.rem) await moveReminders(env, b.rem).catch(() => {});
    return json(req, { ok:true });
  }
  return json(req, { ok:false, error:'Nicht gefunden' }, 404);
}

/* ---------------- Queue: Versand ---------------- */
async function consume(batch, env){
  for (const m of batch.messages){
    const { items = [], bid = null } = m.body || {}, gone = [], failed = []; let ok = 0;
    for (const it of items){
      let st = 0; try { st = await sendPush(env, it.sub, it.payload, it.ttl || 3600); } catch(err){ st = 0; }
      if (st >= 200 && st < 300) ok++; else if (st === 404 || st === 410) gone.push(it.sub.endpoint); else failed.push(it.sub.endpoint);
    }
    const st = [];
    for (const e of gone) st.push(env.DB.prepare('DELETE FROM subs WHERE endpoint = ?').bind(e), env.DB.prepare('DELETE FROM reminders WHERE endpoint = ?').bind(e));
    for (const e of failed) st.push(env.DB.prepare('UPDATE subs SET fails = fails + 1 WHERE endpoint = ?').bind(e));
    if (bid) st.push(env.DB.prepare('UPDATE broadcasts SET delivered = delivered + ?, failed = failed + ? WHERE id = ?').bind(ok, gone.length + failed.length, bid));
    if (st.length) await env.DB.batch(st);
    m.ack();
  }
}

/* ---------------- Cron: fällige Erinnerungen ---------------- */
async function due(env){
  const t = Date.now();
  const rows = (await env.DB.prepare('SELECT r.endpoint, r.k, r.title, r.body, r.url, s.p256dh, s.auth FROM reminders r JOIN subs s ON s.endpoint = r.endpoint WHERE r.sent = 0 AND r.at <= ? AND r.at > ? LIMIT 400').bind(t, t - 30 * 60e3).all()).results;
  const st = [env.DB.prepare('DELETE FROM reminders WHERE at < ?').bind(t - 2 * 864e5), env.DB.prepare('UPDATE reminders SET sent = 1 WHERE sent = 0 AND at <= ?').bind(t), env.DB.prepare('DELETE FROM subs WHERE fails >= 5')];
  await env.DB.batch(st);
  if (rows.length) await enqueue(env, rows.map(r => ({ sub:{ endpoint:r.endpoint, p256dh:r.p256dh, auth:r.auth }, payload:{ title:r.title, body:r.body, url:r.url, tag:'rem-' + r.k }, ttl:15 * 60 })));
}

export default {
  async fetch(req, env, ctx){ try { return await handle(req, env, ctx); } catch(err){ return json(req, { ok:false, error:'Fehler: ' + String(err && err.message || err).slice(0, 200) }, 500); } },
  async queue(batch, env){ await consume(batch, env); },
  async scheduled(ev, env, ctx){ ctx.waitUntil(due(env)); },
};
