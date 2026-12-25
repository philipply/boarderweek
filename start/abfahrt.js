/* Start-Animation (Entwurf, ?start=clip): Blick von der Piste bergauf. Ein Skifahrer kommt über die Kuppe, carvt auf einen zu,
   stellt quer und bremst. Der aufgewirbelte Schnee fliegt in die Kamera und füllt das Bild, danach übernimmt die App.
   Alles ist gezeichnet (Canvas 2D), ohne Bild- oder Filmdateien. Jedes Bild hängt nur von der Zeit ab, so lässt sich die Szene
   an jeder Stelle starten und im Test Bild für Bild prüfen.
   Maße in Metern: x quer zur Piste, y nach oben, d Abstand zur Kamera. */
const DC = 40, HC = 1.1;                 // Kuppe, Augenhöhe der Kamera
const YV = .45, FL = .82;                // Fluchtpunkt und Brennweite, beides als Anteil der Bildhöhe
const D0 = 43.5, DP = 6.4, DS = 3.1;     // Abstand am Start (noch hinter der Kuppe), beim Querstellen und im Stand
const V0 = 22, V1 = 15.5, T1 = 1.2;      // in der Ferne schneller, sonst wirkt der Anfang zäh: Tempo fällt in T1 Sekunden von V0 auf V1
export const TP = T1 + (D0 - DP - (V0 + V1) / 2 * T1) / V1;   // Sekunde, in der er querstellt
export const TW = TP + .56;              // ab hier ist das Bild weiß
const SK = 2 * (DP - DS) / V1;           // so lange rutscht er bis zum Stand
const OM = 4.6, PSI = -.5;               // Schwungfrequenz und Phase beim Querstellen
const drop = d => d > DC - 5 ? -.035 * (d - DC + 5) ** 2 : 0;   // hinter der Kuppe fällt das Gelände ab: Der Fahrer taucht von unten auf
const INK = '#131A2A', RIM = '#FFF1CF';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

/* Weg des Fahrers: bis zum Querstellen zügig, dann bremst er gleichmäßig bis zum Stand */
const speed = t => t < TP ? V1 + (V0 - V1) * (1 - ss(0, T1, t)) : V1 * (1 - clamp((t - TP) / SK, 0, 1));
const dist = t => { if (t >= TP) { const u = clamp((t - TP) / SK, 0, 1); return DP - V1 * SK * (u - u * u / 2); }
  const u = Math.min(t / T1, 1); return D0 - V0 * t + (V0 - V1) * (T1 * (u * u * u - u ** 4 / 2) + Math.max(t - T1, 0)); };
const amp = t => lerp(3.3, .9, ss(0, TP, t));
const swing = t => amp(t) * Math.sin(OM * (t - TP) + PSI);
const VXP = (swing(TP) - swing(TP - .01)) / .01;
const lat = t => t < TP ? swing(t) : swing(TP) + VXP * (1 - Math.exp(-6 * (t - TP))) / 6;

function pose(t){
  const tau = t - TP, ph = OM * (t - TP) + PSI, d = dist(t), x = lat(t);
  if (tau < 0) { const vx = (lat(t + .01) - lat(t - .01)) / .02;
    return { x, d, lean:-.6 * Math.sin(ph) * ss(0, .35, t), head:Math.atan2(vx, speed(t)) * .85, crouch:.3 + .2 * Math.abs(Math.sin(ph)), q:0, sit:0 }; }
  const k = ss(0, .2, tau), vx = (lat(TP) - lat(TP - .02)) / .02;
  return { x, d, lean:lerp(-.6 * Math.sin(PSI), .06, ss(0, .26, tau)), head:lerp(Math.atan2(vx, V1) * .85, 1.42, k), crouch:lerp(.36, .62, k) - .2 * ss(.3, .55, tau), q:k, sit:k };
}

/* Eine Spur im Schnee als ein Stück gefüllt: Punkte [x, d] auf der Piste, hw halbe Breite in Metern. Einzelne Striche würden sich an den Nähten doppelt abdunkeln. */
function ribbon(g, pts, hw, P){ if (pts.length < 2) return; g.beginPath();
  pts.forEach((q, i) => { const s = P(q[0] - hw, q[1]); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); });
  for (let i = pts.length - 1; i >= 0; i--) { const s = P(pts[i][0] + hw, pts[i][1]); g.lineTo(s[0], s[1]); }
  g.closePath(); g.fill(); }

/* Hintergrund, einmal gemalt: Himmel, Sonne, zwei Bergketten, Piste mit Rillen, Schattenbändern und Stangen */
const FAR = [[-2.2,.03],[-1.4,.1],[-1,.04],[-.78,.13],[-.66,.07],[-.5,.19],[-.4,.11],[-.27,.24],[-.17,.14],[-.06,.3],[.05,.17],[.13,.22],[.22,.12],[.33,.2],[.45,.1],[.58,.16],[.75,.06],[.95,.12],[1.2,.04],[1.6,.1],[2.2,.03]];
const BACK = [[-2.2,.1],[-1.2,.12],[-.7,.24],[-.52,.17],[-.36,.3],[-.24,.2],[.2,.22],[.36,.34],[.5,.24],[.7,.29],[1,.16],[1.5,.2],[2.2,.1]];
const MID = [[-2.2,.02],[-1.3,.03],[-.8,.07],[-.6,.04],[-.42,.09],[-.3,.05],[-.16,.075],[-.02,.035],[.14,.065],[.27,.03],[.42,.085],[.58,.045],[.85,.07],[1.3,.03],[2.2,.02]];

function ridge(g, pts, cx, yb, H, light, shade){
  const X = p => cx + p[0] * H, Y = p => yb - p[1] * H;
  g.beginPath(); g.moveTo(X(pts[0]), yb); for (const p of pts) g.lineTo(X(p), Y(p)); g.lineTo(X(pts[pts.length - 1]), yb); g.closePath(); g.fillStyle = light; g.fill();
  if (!shade) return;
  // Schattenflanken: Die Sonne steht rechts, die linke Seite jedes Gipfels liegt im Schatten. Die Kante läuft vom Gipfel als gezackter Grat schräg nach rechts unten.
  g.fillStyle = shade;
  for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], a = pts[i - 1], b = pts[i + 1]; if (p[1] <= a[1] || p[1] < b[1]) continue;
    let j = i - 1; while (j > 0 && pts[j - 1][1] < pts[j][1]) j--;
    g.beginPath(); g.moveTo(X(p), Y(p)); for (let n = i - 1; n >= j; n--) g.lineTo(X(pts[n]), Y(pts[n])); g.lineTo(X(pts[j]), yb);
    const run = p[1] * H * .46; g.lineTo(X(p) + run, yb);
    for (let n = 5; n > 0; n--) { const fr = n / 6; g.lineTo(X(p) + run * fr + (n % 2 ? 1 : -1) * p[1] * H * (.035 + .05 * fr), Y(p) + (yb - Y(p)) * fr); }
    g.closePath(); g.fill(); }
}

function paintBg(g, W, H, px){
  const f = FL * H, yv = YV * H, cx = W / 2, yc = yv + f * HC / DC, bow = .012 * H, yb = yc + bow + 2;
  const P = (x, d) => [cx + f * x / d, yv + f * HC / d];
  let s = g.createLinearGradient(0, 0, 0, yb); s.addColorStop(0, '#1A5CC0'); s.addColorStop(.5, '#4F94E2'); s.addColorStop(1, '#C3DEF7'); g.fillStyle = s; g.fillRect(0, 0, W, yb);
  const sx = cx + .15 * H, sy = yc - .3 * H;
  s = g.createRadialGradient(sx, sy, 0, sx, sy, .62 * H); s.addColorStop(0, 'rgba(255,252,240,1)'); s.addColorStop(.042, 'rgba(255,250,232,.98)'); s.addColorStop(.1, 'rgba(255,245,214,.5)'); s.addColorStop(.32, 'rgba(255,244,214,.16)'); s.addColorStop(1, 'rgba(255,244,214,0)');
  g.fillStyle = s; g.fillRect(0, 0, W, yb);
  ridge(g, BACK, cx, yb, H, '#A9C6EC'); ridge(g, FAR, cx, yb, H, '#E3EDF9', '#9DB9E2'); ridge(g, MID, cx, yb, H, '#F3F7FC', '#B5CBEA');
  // Dunst am Fuß der Berge
  s = g.createLinearGradient(0, yc - .2 * H, 0, yb); s.addColorStop(0, 'rgba(226,238,251,0)'); s.addColorStop(1, 'rgba(226,238,251,.7)'); g.fillStyle = s; g.fillRect(0, yc - .2 * H, W, .2 * H + bow + 2);
  // Piste: an der Kuppe leicht gewölbt und am hellsten, zum Betrachter hin kühler
  g.beginPath(); g.moveTo(-2, yc + bow); g.quadraticCurveTo(cx, yc - bow, W + 2, yc + bow); g.lineTo(W + 2, H); g.lineTo(-2, H); g.closePath();
  s = g.createLinearGradient(0, yc, 0, H); s.addColorStop(0, '#FFFFFF'); s.addColorStop(.2, '#F3F7FD'); s.addColorStop(1, '#D7E4F4'); g.fillStyle = s; g.fill();
  g.save(); g.clip();
  // Neben der Piste liegt der Schnee etwas dunkler
  for (const sd of [-1, 1]) { const a = P(sd * 7.5, DC), b = P(sd * 7.5, 1.2); g.beginPath(); g.moveTo(a[0], a[1] - bow); g.lineTo(b[0], b[1]); g.lineTo(sd < 0 ? -W : 2 * W, b[1]); g.lineTo(sd < 0 ? -W : 2 * W, a[1] - bow); g.closePath(); g.fillStyle = 'rgba(150,180,222,.26)'; g.fill(); }
  // Schattenbänder quer über die Piste geben Tiefe
  for (const [d1, d2, al] of [[29, 22, .11], [14.5, 10.5, .1], [5.4, 3.5, .09], [2.3, 1.75, .08]]) { const y1 = P(0, d1)[1], y2 = P(0, d2)[1]; s = g.createLinearGradient(0, y1, 0, y2); s.addColorStop(0, 'rgba(110,152,212,0)'); s.addColorStop(.5, `rgba(110,152,212,${al})`); s.addColorStop(1, 'rgba(110,152,212,0)'); g.fillStyle = s; g.fillRect(0, y1, W, y2 - y1); }
  // Rillen der Pistenraupe laufen auf den Fluchtpunkt zu
  g.lineWidth = px;
  for (let x = -7.44; x < 7.5; x += .08) { const a = P(x, DC), b = P(x, 1.25), al = .1 + .12 * rnd(Math.round(x * 100), 7); s = g.createLinearGradient(0, a[1], 0, b[1]); s.addColorStop(0, 'rgba(105,146,204,0)'); s.addColorStop(.3, `rgba(105,146,204,${al * .12})`); s.addColorStop(1, `rgba(105,146,204,${al})`); g.strokeStyle = s; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  // Spuren von früheren Fahrern
  g.fillStyle = 'rgba(118,156,208,.24)';
  for (const [x0, am, la, ph] of [[-2.8, 1.5, 5.6, 1], [3, 1.3, 4.6, 3.4], [.3, 1.9, 7, 5.2]]) for (const o of [-.14, .14]) { const pts = [];
    for (let d = DC - 7; d > 1.25; d *= .97) pts.push([x0 + o + am * Math.sin(d / la + ph), d]); ribbon(g, pts, .032, P); }
  // Sonnenlicht, das über die Kuppe auf die Piste fällt
  s = g.createRadialGradient(sx, yc, 0, sx, yc, .55 * H); s.addColorStop(0, 'rgba(255,248,226,.85)'); s.addColorStop(.3, 'rgba(255,248,226,.28)'); s.addColorStop(1, 'rgba(255,248,226,0)'); g.fillStyle = s; g.fillRect(0, yc - bow, W, H);
  g.restore();
  // Pistenstangen: blau, vom Fahrer aus rechts mit orangem Kopf
  for (const d of [39, 30, 23.5, 18.5, 14.5]) for (const sd of [-1, 1]) { const a = P(sd * 7.5, d), k = f / d, w = Math.max(px * 1.4, .055 * k);
    const sh = P(sd * 7.5 - .45, Math.max(d - 1.8, 1.2)); g.strokeStyle = 'rgba(110,150,210,.4)'; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(sh[0], sh[1]); g.stroke();
    g.fillStyle = '#1F6FD1'; g.fillRect(a[0] - w / 2, a[1] - 1.7 * k, w, 1.7 * k);
    if (sd < 0) { g.fillStyle = '#FF7A1A'; g.fillRect(a[0] - w / 2, a[1] - 1.7 * k, w, .38 * k); } }
  // Ränder leicht abdunkeln, das hält den Blick in der Mitte
  s = g.createRadialGradient(cx, .58 * H, .3 * H, cx, .58 * H, .95 * H); s.addColorStop(0, 'rgba(20,60,130,0)'); s.addColorStop(1, 'rgba(20,60,130,.22)'); g.fillStyle = s; g.fillRect(0, 0, W, H);
}

/* Schneeballen als vorgemalte weiche Scheiben */
function puff(col){ const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), s = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  s.addColorStop(0, `rgba(${col},1)`); s.addColorStop(.4, `rgba(${col},.86)`); s.addColorStop(.72, `rgba(${col},.3)`); s.addColorStop(1, `rgba(${col},0)`); g.fillStyle = s; g.fillRect(0, 0, 128, 128); return c; }

export function abfahrt(canvas){
  const g = canvas.getContext('2d', { alpha:false }), bg = document.createElement('canvas'), fog = document.createElement('canvas'), c2 = fog.getContext('2d'), white = puff('255,255,255'), blue = puff('206,222,243');
  const FS = .4;   // Die weiche Wolke wird klein gemalt und vergrößert aufgelegt: Das spart den größten Teil der Füllarbeit, ohne dass man es sieht
  let W = 0, H = 0, f = 0, yv = 0, cx = 0, px = 1;
  const size = () => { const cw = canvas.clientWidth, ch = canvas.clientHeight; px = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.3e6 / (cw * ch || 1)));   // höchstens 1,3 Megapixel, damit auch große Wolken flüssig bleiben
    const w = Math.round(cw * px), h = Math.round(ch * px); if (!w || !h || (w === W && h === H)) return;
    W = canvas.width = bg.width = w; H = canvas.height = bg.height = h; fog.width = Math.ceil(w * FS); fog.height = Math.ceil(h * FS); f = FL * H; yv = YV * H; cx = W / 2; paintBg(bg.getContext('2d'), W, H, px); };
  const P = (x, y, d) => { const k = f / Math.max(d, .2); return [cx + x * k, yv + (HC - y) * k, k]; };

  /* Figur aus einem kleinen Skelett: Punkte in (quer, hoch) relativ zu den Füßen. M bildet sie auf den Bildschirm ab,
     einmal aufrecht für den Körper und einmal flach auf den Schnee gelegt für den Schatten. */
  function figure(M, k, p, col, jacket, helmet){
    const dir = 1, q = p.q, L = .86 * (1 - .3 * p.crouch) * (1 - .1 * p.sit), T = .52 * (1 - .1 * p.crouch), sl = Math.sin(p.lean), cl = Math.cos(p.lean);
    const wq = 1 - .6 * q, hip = [sl * L - dir * .1 * p.sit, cl * L], sh = [hip[0] + Math.sin(p.lean * .35) * T + dir * .13 * q, hip[1] + Math.cos(p.lean * .35) * T], hd = [sh[0] + Math.sin(p.lean * .3) * .2 + dir * .04 * q, sh[1] + .2];
    const line = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = Math.max(1, w * k); g.beginPath(); pts.forEach((m, i) => { const s = M(m[0], m[1]); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.stroke(); };
    g.lineCap = g.lineJoin = 'round';
    // Stöcke hinter dem Körper
    const hands = [-1, 1].map(sd => q < .5 ? [sh[0] + sd * (.2 * wq + .25) + sl * .05, sh[1] - .33 + sd * sl * .16] : [sh[0] + dir * (.36 + sd * .06), sh[1] - .24 - sd * .05]);
    hands.forEach((h, i) => { const sd = i ? 1 : -1; line([h, q < .5 ? [h[0] + sd * .3, h[1] - .58] : [h[0] - dir * .62, h[1] - .34 + sd * .05]], .028, col); });
    // Beine und Schuhe
    for (const sd of [-1, 1]) { const ft = [sd * .2 * wq, .13], hj = [hip[0] + sd * .1 * wq, hip[1]], kn = [(ft[0] + hj[0]) / 2 + sl * .15 + sd * .05 * (1 - q) + dir * .2 * q, (ft[1] + hj[1]) / 2 + .02];
      line([hj, kn], .2, col); line([kn, ft], .16, col); line([ft, [ft[0], .04]], .21, col); }
    // Rumpf als abgerundetes Trapez, an den Schultern breiter
    const tr = [[hip[0] - .1 * wq, hip[1]], [hip[0] + .1 * wq, hip[1]], [sh[0] + .17 * wq, sh[1] - .03], [sh[0] - .17 * wq, sh[1] - .03]];
    g.fillStyle = g.strokeStyle = jacket; g.lineWidth = .17 * k; g.beginPath(); tr.forEach((m, i) => { const s = M(m[0], m[1]); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.closePath(); g.fill(); g.stroke();
    // Arme
    hands.forEach((h, i) => { const sd = i ? 1 : -1, s0 = [sh[0] + sd * .2 * wq, sh[1] - .03], el = [(s0[0] + h[0]) / 2 + sd * .05 * (1 - q), (s0[1] + h[1]) / 2 - .05]; line([s0, el, h], .115, jacket); line([h, h], .13, col); });
    // Kopf mit Helm
    const c = M(hd[0], hd[1]); g.fillStyle = helmet; g.beginPath(); g.arc(c[0], c[1], .128 * k, 0, 7); g.fill();
    return { hd, c };
  }

  function draw(t){
    size(); if (!W) return;
    const p = pose(t), tau = t - TP, gy = drop(p.d), yc = yv + f * HC / DC;
    // Kamera: ganz leichter Zug nach vorn, beim Querstellen ein kurzer Ruck
    const wa = ss(.3, TW - TP, tau); if (wa >= 1) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); return; }
    const zoom = 1 + .035 * ss(0, TW, t), shake = tau > 0 ? Math.exp(-tau * 7) * 5 * px : 0, cam = [zoom, cx * (1 - zoom) + shake * Math.sin(t * 71), .5 * H * (1 - zoom) + shake * Math.cos(t * 53)];
    g.setTransform(cam[0], 0, 0, cam[0], cam[1], cam[2]);
    g.globalAlpha = 1; g.drawImage(bg, 0, 0);

    // Spur: zwei Linien dort, wo er gefahren ist
    g.fillStyle = 'rgba(104,144,202,.5)';
    for (const o of [-.15, .15]) { const pts = []; for (let i = 0, n = 90, te = Math.min(t, TP + .04); i <= n; i++) { const a = te * i / n, d = dist(a); if (d < DC - 5) pts.push([lat(a) + o, d]); } ribbon(g, pts, .034, (x, d) => P(x, 0, d)); }

    // Schneefahnen aus den Schwüngen: kleine Wolken, die hinter ihm stehen bleiben
    for (let j = Math.max(0, Math.ceil((t - .6) / .009)); j * .009 < Math.min(t, TP); j++) { const b = j * .009, age = t - b, db = dist(b); if (db > DC - 4) continue;
      const sn = Math.sin(OM * (b - TP) + PSI), str = Math.abs(sn) ** .7, sgn = sn > 0 ? 1 : -1;
      const x = lat(b) + sgn * (.25 + 3 * age * rnd(j, 1)) * str + (rnd(j, 2) - .5) * .3, y = .1 + (1.3 + 2 * rnd(j, 3)) * age * str - 1.7 * age * age, q = P(x, Math.max(y, .05), db + 1.5 * age);
      const r = (.14 + 1.05 * age + .25 * rnd(j, 4)) * q[2] * (.45 + .55 * str); g.globalAlpha = .8 * (1 - age / .6) * (.3 + .7 * str); g.drawImage(rnd(j, 5) < .28 ? blue : white, q[0] - r, q[1] - r, 2 * r, 2 * r); }
    g.globalAlpha = 1;

    if (p.d < DC + 4) {
      const k = f / p.d, sunX = -.3, sunD = 1.05, sa = 1 - ss(0, .16, tau);
      g.save(); if (gy < 0) { g.beginPath(); g.rect(-W, -H, 3 * W, H + yc - .004 * H); g.clip(); }   // hinter der Kuppe verdeckt ihn die Piste
      // Schatten fällt zum Betrachter hin, die Sonne steht hinter dem Fahrer. Einfarbig, damit sich überlappende Glieder nicht doppelt abdunkeln.
      if (sa > 0 && gy === 0) { const MS = (l, h) => P(p.x + l + sunX * h, 0, Math.max(p.d - sunD * h, .5)), kS = f / Math.max(p.d - sunD * .9, .7), sc = '#B9CCEA';
        g.globalAlpha = sa; ski(p, sc, 0, true); figure(MS, kS, p, sc, sc, sc); g.globalAlpha = 1; }
      ski(p, INK, gy, false);
      const MB = (l, h) => P(p.x + l, h + gy, p.d);
      // Erst ein heller Umriss, leicht zur Sonne versetzt, dann die Figur selbst: so bleibt eine schmale Lichtkante stehen
      g.save(); g.translate(.028 * k, -.014 * k); figure(MB, k, p, RIM, RIM, RIM); g.restore();
      const r = figure(MB, k, p, INK, '#D7261C', '#FFC20E');
      // Skibrille: dunkles Band mit Glanzlicht, beim Querstellen zur Seite gedreht
      const bx = r.c[0] + p.q * .055 * k, by = r.c[1] + .012 * k, bw = .1 * k * (1 - .4 * p.q);
      g.strokeStyle = INK; g.lineWidth = .078 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx - bw + p.q * .06 * k, by); g.lineTo(bx + bw, by); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = .018 * k; g.beginPath(); g.moveTo(bx + bw * .1, by - .017 * k); g.lineTo(bx + bw * .75, by - .017 * k); g.stroke();
      g.restore();
    }

    // Schneekristalle in der Luft, die im Gegenlicht aufblitzen
    g.fillStyle = '#fff';
    for (let i = 0; i < 34; i++) { const tw = .5 + .5 * Math.sin(t * (2.2 + 3 * rnd(i, 44)) + 6.3 * rnd(i, 45)); if (tw < .15) continue;
      const x = ((rnd(i, 41) + t * (.012 + .02 * rnd(i, 43))) % 1) * W, y = ((rnd(i, 42) * .8 + t * (.02 + .03 * rnd(i, 46))) % .8) * H;
      g.globalAlpha = tw * (.35 + .5 * rnd(i, 47)); g.beginPath(); g.arc(x, y, px * (.7 + 1.1 * rnd(i, 48)), 0, 7); g.fill(); }
    g.globalAlpha = 1;

    if (tau > 0) spray(tau, p, cam, wa);
    // Zum Schluss wird alles weiß
    if (wa > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = wa; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }

  /* Ski liegen auf dem Schnee: als Vierecke in der Pistenebene, die Spitzen leicht aufgebogen */
  function ski(p, col, gy, shadow){
    const hx = Math.sin(p.head), hd = -Math.cos(p.head), nx = -hd, nd = hx, wq = 1 - .6 * p.q;
    for (const sd of [-1, 1]) { const fx = p.x + sd * .2 * wq + nx * sd * .12 * p.q, fd = p.d + nd * sd * .16 * p.q;
      const pt = (a, w, y) => P(fx + hx * a + nx * w, (shadow ? 0 : y) + gy, Math.max(fd + hd * a + nd * w, .5));
      const pts = [pt(-.78, -.05, 0), pt(.72, -.055, 0), pt(.95, -.03, .05), pt(.99, 0, .07), pt(.95, .03, .05), pt(.72, .055, 0), pt(-.78, .05, 0)];
      g.fillStyle = col; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); }
  }

  /* Die Bremswolke: Schnee löst sich an der Kante der quergestellten Ski und fliegt auf die Kamera zu.
     Ballen mit festem Kern und schattierter Unterseite bilden die Wolke, weicher Dunst liegt darum, kleine Körner ziehen als kurze Striche voraus.
     Was die Linse erreicht, wird bildfüllend. */
  const LOBES = Array.from({ length:150 }, (_, i) => ({ i, b:.32 * rnd(i, 11) ** 1.5, u:rnd(i, 12) * 2 - 1 }));
  function spray(tau, p, cam, wa){
    // Gischt direkt an der Skikante, solange er rutscht
    const on = ss(0, .07, tau) * (1 - ss(SK, SK + .2, tau));
    if (on > 0) for (let i = 0; i < 16; i++) { const u = i / 7.5 - 1, q = P(p.x + u * .95 * Math.sin(p.head) + .1 * Math.sin(tau * 40 + i), .1 + .06 * Math.sin(tau * 31 + i * 2), p.d - u * .95 * Math.cos(p.head) - .12), r = (.2 + .09 * Math.sin(tau * 23 + i * 1.7)) * q[2];
      g.globalAlpha = .9 * on; g.drawImage(white, q[0] - r, q[1] - r, 2 * r, 2 * r); }
    g.globalAlpha = 1;
    // Die Wolke selbst entsteht auf der kleinen Fläche. Ballen, die größer als das Bild geworden sind, lässt der Schleier am Ende aufgehen.
    const big = 1.1 * Math.max(W, H);
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, fog.width, fog.height); c2.setTransform(cam[0] * FS, 0, 0, cam[0] * FS, cam[1] * FS, cam[2] * FS);
    // Dunst
    for (let i = 0; i < 46; i++) { const b = .34 * rnd(i, 31), age = tau - b; if (age <= 0) continue; const pb = pose(TP + b), u = rnd(i, 32) * 2 - 1, e = (1 - Math.exp(-2 * age)) / 2;
      const q = P(pb.x + u * .9 + (u * 3 + rnd(i, 33) * 2 - 1) * e, .25 + (2 + 4 * rnd(i, 34)) * e, Math.max(pb.d - .2 - (4 + 8 * rnd(i, 35)) * e, .3)), r = (.5 + 2.4 * age) * q[2]; if (r > big) continue;
      c2.globalAlpha = .4 * ss(0, .08, age); c2.drawImage(white, q[0] - r, q[1] - r, 2 * r, 2 * r); }
    // Ballen, die fernen zuerst. Jeder vierte ist bläulich und sitzt etwas tiefer: das gibt der Wolke eine schattige Unterseite.
    const L = [];
    for (const o of LOBES) { const age = tau - o.b; if (age <= 0) continue; const i = o.i, pb = pose(TP + o.b), e = (1 - Math.exp(-2.1 * age)) / 2.1, up = rnd(i, 14), sh = i % 4 === 0;
      const x = pb.x + o.u * .85 + (o.u * 2.9 + (rnd(i, 13) - .5) * 2.4) * e, y = .08 + (1.4 + 6.6 * up * up) * (sh ? .6 : 1) * e - 2.4 * age * age, d = pb.d - .25 - (6.5 + 10.5 * rnd(i, 15)) * (.5 + .5 * ss(0, .1, o.b)) * e;
      L.push([Math.max(d, .26), x, Math.max(y, .04), .13 + .95 * age + .2 * rnd(i, 16), age, sh]); }
    L.sort((a, b) => b[0] - a[0]);
    for (const [d, x, y, rw, age, sh] of L) { const q = P(x, y, d), r = rw * q[2]; if (r > big) continue; c2.globalAlpha = ss(0, .05, age) * (sh ? .8 : 1); c2.drawImage(sh ? blue : white, q[0] - r, q[1] - r, 2 * r, 2 * r); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fog, 0, 0, fog.width, fog.height, 0, 0, fog.width / FS, fog.height / FS); g.setTransform(cam[0], 0, 0, cam[0], cam[1], cam[2]);
    if (wa > .9) return;
    // Körner als feine Striche in Flugrichtung
    g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (let i = 0; i < 380; i++) { const b = rnd(i, 21) * .34, age = tau - b; if (age <= .03 || age > .8) continue; const pb = pose(TP + b), u = rnd(i, 22) * 2 - 1;
      const at = a => { const e = (1 - Math.exp(-1.2 * a)) / 1.2; return [pb.x + u * .9 + (u * 3.8 + (rnd(i, 23) - .5) * 4.6) * e, .1 + (3 + 9.5 * rnd(i, 24)) * e - 4.9 * a * a, pb.d - .3 - (9 + 16 * rnd(i, 25)) * e]; };
      const A = at(age), B = at(age - .03); if (A[1] < 0 || A[2] < .35) continue; const q = P(A[0], A[1], A[2]), o = P(B[0], B[1], B[2]);
      g.globalAlpha = .55 + .4 * rnd(i, 27); g.lineWidth = Math.max(px * .7, (.006 + .014 * rnd(i, 26) ** 2) * q[2]); g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(q[0], q[1]); g.stroke(); }
    g.globalAlpha = 1;
  }
  return { draw, size };
}

/* Abspielen ab der Sekunde from. white meldet einmal, wenn das Bild weiß ist; alive() beendet die Schleife, sobald die Bühne weg ist. */
export function run(canvas, { from = 0, white, alive = () => true } = {}){
  const a = abfahrt(canvas), t0 = performance.now() - from * 1000; let done = false;
  const end = tell => { if (done) return; done = true; removeEventListener('resize', a.size); clearTimeout(timer); if (tell && white) white(); };
  const frame = now => { if (done) return; if (!alive() || !canvas.isConnected) return end(false); const t = (now - t0) / 1000; a.draw(Math.min(t, TW)); if (t >= TW) return end(true); requestAnimationFrame(frame); };
  const timer = setTimeout(() => end(alive()), (TW - from) * 1000 + 900);   // falls der Browser keine Bilder zeichnet (Tab im Hintergrund)
  addEventListener('resize', a.size); a.draw(from); requestAnimationFrame(frame);
}
