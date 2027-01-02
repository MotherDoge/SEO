// Three animated scenes behind "What I'm good at", drawn on 2D canvas.
// found: search bots cross a city of web pages at night, find one client, and it grows 30%.
// build: 25 bots (5 agents, 20 sub-agents) build a capybara out of blocks.
// lead: one person presents the route, runs in front of a team of 5 and takes them up a mountain.
// Every scene is a function of time, so a still frame for reduced motion is just one call.
const TAU = Math.PI * 2, { sin, cos, min, max, abs, floor, hypot, atan2, PI } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const rnd = n => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - floor(x); };
const C = { stone: '#F0EEE9', lemon: '#FDE9AC', pink: '#E8D1DF', peach: '#EFD1C4', ice: '#C1D9F0', navy: '#022386', deep: '#011552', orange: '#FF8800' };
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } };
const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.fillStyle = f; c.fill(); };
const line = (c, pts, w, s) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.lineWidth = w; c.strokeStyle = s; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
const [FLAME, ARROW] = [...document.querySelectorAll('#mark path')].map(p => new Path2D(p.getAttribute('d')));
const flame = (c, x, y, s, rot = PI / 4) => {   // tip of the flame sits at x, y
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s / 100, s / 100); c.translate(-3, -3);
  const g = c.createLinearGradient(0, 100, 100, 0); g.addColorStop(.15, '#FFA51F'); g.addColorStop(.55, '#FF4B1A'); g.addColorStop(1, '#FF1467');
  c.fillStyle = g; c.fill(FLAME); c.fillStyle = '#fff'; c.fill(ARROW); c.restore();
};

/* ---------- Get found ---------- */
function found() {
  let B = [], far = [], S, gy, me, lit = [];
  const size = e => {
    S = e.wide ? clamp(e.H / 640, .8, 1.25) * 1.12 : clamp(e.W / 390, .8, 1.5) * .84; gy = e.H - 58 * S;
    const cx = e.st.x + e.st.w * (e.wide ? .52 : .5), w0 = 112 * S; me = { x: cx - w0 / 2, w: w0, h: 196 * S, me: true };
    B = [me]; far = [];
    const fill = (from, dir) => { let x = from, n = 0; while (dir > 0 ? x < e.W + 20 : x > -20) { const k = ++n * 2 + (dir > 0), w = lerp(52, 92, rnd(k)) * S, X = dir > 0 ? x : x - w, under = e.wide && X + w / 2 < e.st.x - 10; B.push({ x: X, w, h: (under ? lerp(46, 86, rnd(k + 50)) : n < 3 ? lerp(104, 168, rnd(k + 50)) : lerp(96, 214, rnd(k + 50))) * S, k }); x += dir * (w + 9 * S); } };
    fill(me.x + w0 + 9 * S, 1); fill(me.x - 9 * S, -1); lit = B.map(() => 0);
    for (let x = -10, n = 0; x < e.W; n++) { const w = lerp(40, 84, rnd(n + 300)) * S; far.push([x, w, (e.wide && x < e.st.x - 40 ? lerp(70, 110, rnd(n + 400)) : lerp(150, 262, rnd(n + 400))) * S]); x += w + 4; }
  };
  const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), Z = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, Z[i], k)))})`; };
  const page = (c, b, L, on) => {     // a building that is a browser window
    const y = gy - b.H, r = 9 * S, p = 9 * S, body = on ? mix('#1A379F', '#FFFFFF', on) : mix('#122C8C', '#4A6AD8', L), ink = on ? mix('#3350BE', '#C9D3EE', on) : mix('#26419F', '#A9BEFF', L);
    c.beginPath(); c.roundRect(b.x, y, b.w, b.H + 4, [r, r, 0, 0]); c.fillStyle = body; c.fill();
    c.beginPath(); c.roundRect(b.x, y, b.w, 17 * S, [r, r, 0, 0]); c.fillStyle = on ? mix('#26419F', '#FF8800', on) : ink; c.globalAlpha = on ? 1 : .55; c.fill(); c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) dot(c, b.x + p + i * 8 * S, y + 8.5 * S, 2.3 * S, on > .5 ? '#fff' : body);
    c.save(); c.beginPath(); c.rect(b.x, y + 17 * S, b.w, b.H); c.clip();
    let yy = y + 28 * S; const k = b.k || 7, w = b.w - p * 2;
    for (let i = 0; yy < gy - 12 * S; i++) {
      const kind = (i + floor(rnd(k) * 3)) % 4;
      if (kind === 1) { const h = 25 * S; rr(c, b.x + p, yy, w * .44, h, 3 * S, on ? mix('#3350BE', i % 8 > 3 ? '#FDE9AC' : '#FFC9A3', on) : ink); rr(c, b.x + p + w * .54, yy + 3 * S, w * .46, 5 * S, 2.5 * S, ink); rr(c, b.x + p + w * .54, yy + 13 * S, w * .34, 5 * S, 2.5 * S, ink); yy += h + 11 * S; }
      else { rr(c, b.x + p, yy, w * (kind ? .62 + .36 * rnd(k + i) : .8), (kind ? 5 : 8) * S, 3 * S, kind || !on ? ink : mix('#3350BE', '#022386', on)); yy += (kind ? 12 : 18) * S; }
    }
    c.restore();
  };
  const hover = (c, x, y, t, look, i) => {
    c.save(); c.translate(x, y); c.rotate(sin(t * 1.7 + i) * .05); const s = S * 1.12; c.scale(s, s);
    line(c, [[0, -17], [0, -27]], 2.6, '#9FB4F2'); dot(c, 0, -29, 3.6, sin(t * 6 + i * 2) > 0 ? '#FF8800' : '#FFC98A');
    rr(c, -33, -7, 9, 15, 4, '#9FB4F2'); rr(c, 24, -7, 9, 15, 4, '#9FB4F2');
    rr(c, -26, -18, 52, 36, 13, C.stone); rr(c, -19, -11, 38, 21, 8, C.deep);
    const blink = (t * .6 + i * .37) % 1 > .95 ? .15 : 1, lx = clamp(look[0], -1, 1) * 4, ly = clamp(look[1], -1, 1) * 2.5;
    for (const q of [-8, 8]) { c.beginPath(); c.ellipse(q + lx, ly - .5, 3.5, 4.6 * blink, 0, 0, TAU); c.fillStyle = '#FDE9AC'; c.fill(); }
    rr(c, -9, 16, 18, 7, 3, '#9FB4F2'); c.restore();
  };
  const spider = (c, x, t, dir, go, i) => {
    const s = S * .95, y = gy + 22 * S; c.save(); c.translate(x, y); c.scale(s * dir, s);
    for (const [q, far] of [[0, 1], [1, 1], [2, 1], [0, 0], [1, 0], [2, 0]]) {
      const ph = t * 9 + q * 2.1 + far * PI, up = go * max(0, sin(ph)) * 6, fx = (q - 1) * 17 + (q - 1) * 5 - go * cos(ph) * 6, hx = (q - 1) * 9;
      line(c, [[hx, -15], [(hx + fx) / 2 + (q - 1) * 6, -25 - up * .4], [fx, -up]], 3.2, far ? '#6F86D6' : '#C1D9F0');
    }
    const by = -19 - abs(sin(t * 9)) * 1.6 * go; c.beginPath(); c.moveTo(-17, by + 5); c.arc(0, by + 2, 17, PI, 0); c.lineTo(17, by + 5); c.closePath(); c.fillStyle = '#FF8800'; c.fill();
    rr(c, -18, by + 2, 36, 6, 3, '#FFB45E'); dot(c, 9, by - 5, 4.2, '#fff'); dot(c, 10.4, by - 5, 2, C.deep); c.restore();
  };
  return {
    T: 15, still: 10.4, size,
    draw(c, t, e, dt) {
      const g = c.createLinearGradient(0, 0, 0, e.H); g.addColorStop(0, '#010F3F'); g.addColorStop(.62, '#02207A'); g.addColorStop(1, '#0A3BB5'); c.fillStyle = g; c.fillRect(0, 0, e.W, e.H);
      for (let i = 0; i < (e.wide ? 90 : 46); i++) { const x = rnd(i) * e.W, y = rnd(i + 90) * e.H * .7; if (y < e.low && x < e.right) continue; c.globalAlpha = .25 + .55 * abs(sin(t * .8 + i * 1.9)); dot(c, x, y, .7 + rnd(i + 180) * 1.1, '#DCE6FA'); } c.globalAlpha = 1;
      for (const [x, w, h] of far) { c.beginPath(); c.roundRect(x, gy - h, w, h + 4, [6, 6, 0, 0]); c.fillStyle = '#0B2580'; c.fill(); }
      const hit = ss(5, 5.6, t) * (1 - ss(13.6, 14.6, t)), grow = back((t - 6.3) / 1.1) * (1 - ss(13.6, 14.6, t)), cx = me.x + me.w / 2;
      for (const b of B) b.H = b.h * (b.me ? 1 + .3 * grow : 1);
      // hovering bots: patrol, then all turn to the client
      const n = e.wide ? 3 : 2, span = e.st.w, bots = [];
      for (let i = 0; i < n; i++) {
        const q = i - (n - 1) / 2, px = e.st.x + span * (.5 + (i + .5) / n - .5) + sin(t * .55 + i * 2.2) * span * .085, py = e.st.y + (e.wide ? 92 : 46) * S + (i % 2) * 34 * S + sin(t * 1.3 + i) * 6;
        const k = ss(5 + i * .18, 6.3 + i * .18, t) * (1 - ss(13.4, 14.8, t)), tx = n === 3 ? cx + q * 205 * S : cx + q * 250 * S, ty = e.st.y + (e.wide ? 96 : 50) * S + abs(q) * (n === 3 ? 44 : 20) * S + sin(t * 1.3 + i) * 6;
        const x = lerp(px, clamp(tx, 40 * S, e.W - 40 * S), k), y = lerp(py, ty, k), aim = atan2(cx - x, gy - me.h * .62 - y), a = lerp(sin(t * 1.15 + i * 2.4) * .46, aim, k); bots.push({ x, y, a, k });
      }
      c.globalCompositeOperation = 'lighter';
      for (const b of bots) {
        const L = (gy - b.y) / max(.35, cos(b.a)), w = .15; c.beginPath(); c.moveTo(b.x - 6, b.y + 18 * S); c.lineTo(b.x + sin(b.a - w) * L, b.y + cos(b.a - w) * L); c.lineTo(b.x + sin(b.a + w) * L, b.y + cos(b.a + w) * L); c.lineTo(b.x + 6, b.y + 18 * S); c.closePath();
        const q = c.createRadialGradient(b.x, b.y, 10, b.x, b.y, L); q.addColorStop(0, 'rgba(253,233,172,.5)'); q.addColorStop(1, 'rgba(253,233,172,.05)'); c.fillStyle = q; c.fill();
      }
      c.globalCompositeOperation = 'source-over';
      if (hit) { const r = 250 * S, q = c.createRadialGradient(cx, gy - me.H * .6, 20, cx, gy - me.H * .6, r); q.addColorStop(0, `rgba(255,136,0,${.5 * hit})`); q.addColorStop(1, 'rgba(255,136,0,0)'); c.fillStyle = q; c.fillRect(cx - r, gy - me.H * .6 - r, r * 2, r * 2); }
      B.forEach((b, i) => {
        const m = b.x + b.w / 2, y = gy - b.H * .7; let L = 0; for (const s of bots) L = max(L, 1 - clamp((abs(s.x + Math.tan(s.a) * (y - s.y) - m) - b.w * .2) / (b.w * .6)));
        if (e.px !== null) L = max(L, 1 - clamp(abs(e.px - m) / (80 * S))); if (!b.me) L *= 1 - hit * .65;
        lit[i] = dt ? max(L, lit[i] - dt * .9) : L; page(c, b, lit[i], b.me ? hit : 0);
      });
      const top = gy - me.H;
      for (let i = 0; i < 2; i++) { const k = clamp((t - 5.2 - i * .3) / 1.1); if (k > 0 && k < 1) { c.beginPath(); c.arc(cx, gy - me.h * .6, 40 * S + k * 190 * S, 0, TAU); c.lineWidth = 5 * S * (1 - k); c.strokeStyle = `rgba(255,201,138,${1 - k})`; c.stroke(); } }
      if (hit) { const k = back(clamp((t - 7.1) / .6)) * hit; if (k > 0) flame(c, cx, top - 52 * S * k - sin(t * 3) * 2, 44 * S * k); }
      const gk = ss(7.2, 7.9, t) * hit;       // how much taller: a bracket next to the client
      if (gk) {
        const x = me.x + me.w + 15 * S, y0 = gy - me.h, y1 = top; c.globalAlpha = gk; line(c, [[x - 6 * S, y0], [x + 6 * S, y0]], 3 * S, '#fff'); line(c, [[x - 6 * S, y1], [x + 6 * S, y1]], 3 * S, '#fff'); line(c, [[x, y0], [x, y1]], 3 * S, '#fff');
        c.fillStyle = C.deep; rr(c, x + 11 * S, (y0 + y1) / 2 - 18 * S, 78 * S, 36 * S, 18 * S, '#fff'); c.fillStyle = C.navy; c.font = `700 ${24 * S}px Barlow, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+30%', x + 50 * S, (y0 + y1) / 2 + 1.5 * S); c.globalAlpha = 1;
      }
      c.fillStyle = '#010F3F'; c.fillRect(0, gy, e.W, e.H - gy); c.fillStyle = '#16349D'; c.fillRect(0, gy, e.W, 3 * S);
      for (let i = 0; i < 16; i++) {          // clicks: cursors that fly in once the site is found
        const a = 8 + i * .27, k = clamp((t - a) / 1.5); if (k <= 0 || k >= 1) { const z = clamp((t - a - 1.5) / .4); if (z > 0 && z < 1) { c.beginPath(); c.arc(cx + (rnd(i) - .5) * me.w * .6, gy - me.H * (.25 + .5 * rnd(i + 9)), z * 20 * S, 0, TAU); c.lineWidth = 3 * (1 - z); c.strokeStyle = `rgba(255,136,0,${1 - z})`; c.stroke(); } continue; }
        const side = i % 2 ? 1 : -1, x1 = cx + (rnd(i) - .5) * me.w * .6, y1 = gy - me.H * (.25 + .5 * rnd(i + 9)), x0 = cx + side * (e.wide ? 420 : 230) * S, y0 = gy - lerp(-10, 210, rnd(i + 30)) * S, q = k * k * (3 - 2 * k);
        c.save(); c.globalAlpha = min(1, k * 5, (1 - k) * 8); c.translate(lerp(x0, x1, q), lerp(y0, y1, q) - sin(q * PI) * 60 * S); c.scale(.44 * S, .44 * S); c.translate(-23, -23); c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = C.navy; c.stroke(ARROW); c.fillStyle = '#fff'; c.fill(ARROW); c.restore();
      }
      const ns = e.wide ? 5 : 3;
      for (let i = 0; i < ns; i++) {
        const dir = i % 2 ? -1 : 1, v = (26 + i * 7) * S, W = e.W + 120, pat = ((dir * v * t + rnd(i + 5) * W) % W + W) % W - 60, k = ss(5.4, 7.6, t) * (1 - ss(13.2, 14.9, t)), goal = cx + (i - (ns - 1) / 2) * 62 * S, x = lerp(pat, goal, k), d = k > 0 && k < 1 ? Math.sign(t < 9 ? goal - pat : pat - goal) || 1 : k === 1 ? Math.sign(cx - goal) || 1 : dir;
        spider(c, x, t, d, k === 1 ? .15 : 1, i);
      }
      bots.forEach((b, i) => hover(c, b.x, b.y, t, [sin(b.a) * 2, cos(b.a)], i));
    },
  };
}

/* ---------- Build ---------- */
const CAPY = [
  '............DD..D.',
  '............BBBBBB',
  '...LLLLLLL.BBBBKBBB',
  '..LLLLLLLLLBBBBBBBD',
  '.LBBBBBBBBBBBBBBBDD',
  '.BBBBBBBBBBBBBBBBBB',
  '.BBBBBBBBBBBBBBB...',
  '.BBBBBBBBBBBBBB....',
  '.DBBBBBBBBBBBBD....',
  '..DD.DD...DD.DD....',
  '..DD.DD...DD.DD....',
];
function build() {
  const hue = { B: '#B8704A', L: '#CE8A61', D: '#7D432B', K: '#2A1710' }, team = ['#022386', '#FF7A00', '#E3145F', '#2F74D0', '#7D432B'];
  const cells = []; for (let r = CAPY.length - 1; r >= 0; r--) { const row = [...CAPY[r]].map((h, x) => [x, r, h]).filter(q => q[2] !== '.'); cells.push(...row); }
  const N = 20, P = 1.75, trips = Math.ceil(cells.length / N), done = .5 + trips * P; let s, gy, ox, oy, S;
  const size = e => { s = min(e.st.w * (e.wide ? .78 : .84) / 19, e.st.h * (e.wide ? .56 : .5) / 12); S = s / 24; gy = e.H - (e.wide ? 92 : 78) * clamp(S * 1.2, .8, 1.3); ox = e.st.x + (e.st.w - s * 19) / 2; oy = gy - s * CAPY.length; };
  const art = {}, block = (c, x, y, h, k = 1) => {       // each block color is drawn once, then stamped
    const im = art[h] ||= (() => { const a = document.createElement('canvas'); a.width = a.height = 96; const q = a.getContext('2d'); rr(q, 2, 2, 92, 92, 19, hue[h]); rr(q, 15, 13, 65, 16, 8, 'rgba(255,255,255,.2)'); return a; })(), q = s * k;
    c.drawImage(im, x + (s - q) / 2, y + (s - q) / 2, q, q);
  };
  const drone = (c, x, y, t, col, tilt, i) => {
    const k = clamp(S * 1.12, .6, 1.25); c.save(); c.translate(x, y); c.rotate(tilt); c.scale(k, k);
    for (const q of [-15, 15]) { line(c, [[q * .6, -7], [q, -11]], 2.4, col); c.globalAlpha = .55; c.beginPath(); c.ellipse(q, -13, 9 * (.55 + .45 * abs(sin(t * 40 + i + q))), 2, 0, 0, TAU); c.fillStyle = col; c.fill(); c.globalAlpha = 1; }
    rr(c, -12, -9, 24, 17, 7, col); rr(c, -8, -5, 16, 9, 4, '#fff'); const b = (t * .7 + i * .13) % 1 > .94 ? .2 : 1; for (const q of [-3.4, 3.4]) { c.beginPath(); c.ellipse(q, -.5, 1.6, 2.3 * b, 0, 0, TAU); c.fillStyle = C.deep; c.fill(); }
    line(c, [[-5, 8], [-6, 12]], 2, col); line(c, [[5, 8], [6, 12]], 2, col); c.restore();
  };
  const agent = (c, x, y, t, col, i, joy) => {
    const k = clamp(S * 1.25, .72, 1.45), up = joy ? abs(sin(t * 7 + i)) * 9 : abs(sin(t * 2.4 + i)) * 1.5; c.save(); c.translate(x, y); c.scale(k, k);
    c.globalAlpha = .16; c.beginPath(); c.ellipse(0, 1, 19, 4, 0, 0, TAU); c.fillStyle = C.navy; c.fill(); c.globalAlpha = 1; c.translate(0, -up);
    line(c, [[-7, -12], [-7, -2]], 6, C.deep); line(c, [[7, -12], [7, -2]], 6, C.deep);
    const a = joy ? -2.3 + sin(t * 9 + i) * .25 : -1.15 + sin(t * 3.4 + i * 1.7) * .75, b = joy ? -.85 - sin(t * 9 + i) * .25 : .9;
    line(c, [[-15, -28], [-15 + cos(b + PI * (joy ? 0 : .5)) * (joy ? -12 : 4), -28 + (joy ? -14 : 13)]], 5, col);
    const hx = 15 + cos(a) * 14 * (joy ? -1 : 1), hy = -28 + sin(a) * 14; line(c, [[15, -28], [hx, hy]], 5, col); if (!joy) { line(c, [[hx, hy], [hx + cos(a) * 15, hy + sin(a) * 15]], 2.6, C.deep); dot(c, hx + cos(a) * 16, hy + sin(a) * 16, 3.6, C.orange); }
    rr(c, -15, -36, 30, 26, 8, col); rr(c, -5, -28, 10, 9, 3, 'rgba(255,255,255,.45)');
    line(c, [[0, -62], [0, -70]], 2.6, C.deep); dot(c, 0, -72, 3.8, col);
    rr(c, -19, -63, 38, 26, 10, '#fff'); c.lineWidth = 2.4; c.strokeStyle = C.deep; c.stroke(); const bl = (t * .5 + i * .21) % 1 > .95 ? .15 : 1, lx = sin(t * .9 + i) * 3; for (const q of [-7, 7]) { c.beginPath(); c.ellipse(q + lx, -51, 2.8, 3.8 * bl, 0, 0, TAU); c.fillStyle = C.deep; c.fill(); }
    c.restore();
  };
  return {
    T: done + 5.2, still: 13.9, size,
    draw(c, t, e) {
      c.fillStyle = C.lemon; c.fillRect(0, 0, e.W, e.H); const mx = ox + s * 9.5;
      dot(c, mx, gy - s * 4.5, s * 11.5, '#FFF3CC'); c.fillStyle = '#F6CF73'; c.fillRect(0, gy, e.W, e.H - gy); c.fillStyle = '#EDBE55'; c.fillRect(0, gy, e.W, 3);
      c.fillStyle = 'rgba(2,35,134,.07)'; for (let x = 0; x < 19; x++) for (let y = 0; y < CAPY.length; y++) if ((CAPY[y][x] || '.') !== '.') c.fillRect(ox + x * s + s * .42, oy + y * s + s * .42, s * .16, s * .16);   // the plan, as dots
      const end = done + 4.2, pile = [ox - s * 2.3, ox + s * 21.3].map(x => clamp(x, s * 1.9, e.W - s * 1.9)), left = clamp(1 - t / done);
      pile.forEach((x, p) => { let n = 0; for (let r = 0; r < 4; r++) for (let q = 0; q < 4 - r; q++) if (n++ < 10 * left + .5) block(c, x - (4 - r) * s / 2 + q * s, gy - (r + 1) * s, 'BLDB'[(q + r + p) % 4]); });
      const joy = t > done && t < end;
      const aY = gy + (e.H - gy) * .62, aX = i => e.wide ? e.st.x + e.st.w * (.06 + .22 * i) : e.W * (.1 + .2 * i), D = [];
      cells.forEach(([x, r, h], i) => {                      // placed blocks
        const k = floor(i / N), j = i % N, land = .2 + k * P + j * .035 + P * .66; if (t < land - .07) return; const z = t - land, f = z < 0 ? -z / .07 : 0, out = ss(end + x * .03, end + .45 + x * .03, t); if (out >= 1) return;
        const sq = 1 + (z > 0 && z < .22 ? sin(z / .22 * PI) * .16 : 0), X = ox + x * s, Y = oy + r * s - f * s * .5; block(c, X, Y + out * s * 2, h, sq * (1 - out));
      });
      const full = t > done && t < end;
      if (full) {                                             // it blinks, and the last block lands on its head
        const [x, r] = cells.find(q => q[2] === 'K'); if ((t * .55) % 1 > .86) { block(c, ox + x * s, oy + r * s, 'B'); c.fillStyle = hue.K; c.fillRect(ox + x * s, oy + (r + .55) * s, s, s * .16); }
      }
      const fk = clamp((t - done - .1) / .5); if (fk > 0) { const out = ss(end, end + .4, t), q = s * 2.1 * (1 - out), X = ox + 14.6 * s, Y = lerp(oy - s * 7, oy - q * .46, fk * fk); if (out < 1) { dot(c, X, Y, q / 2, C.orange); dot(c, X - q * .14, Y - q * .16, q * .11, '#FFC27A'); c.beginPath(); c.ellipse(X + q * .16, Y - q * .52, q * .2, q * .1, -.5, 0, TAU); c.fillStyle = '#3E8E4E'; c.fill(); } }
      for (let j = 0; j < N; j++) {
        const u = t - .2 - j * .035, k = floor(u / P), f = u / P - k, i = k * N + j, pl = pile[j % 2], home = [pl + (rnd(j) - .5) * s * 3, gy - s * (4.4 + rnd(j + 20) * 2)]; let x, y, load = null, tilt = 0;
        const tgt = n => { const q = cells[n]; return q ? [ox + (q[0] + .5) * s, oy + q[1] * s - s * 1.15, q[2]] : null; }, z = (j * 7 % N) / (N - 1), orb = [mx + cos(PI * (1 + z)) * s * 10.6, gy - s * 7.6 + sin(PI * (1 + z)) * s * (e.wide ? 7 : 8.4) - abs(sin(t * 5 + j * .9)) * s * .5];
        const g = k >= 0 ? tgt(i) : null, prev = k > 0 ? tgt(i - N) : null;
        if (!g) { [x, y] = orb; const w = ss(0, .8, u - Math.ceil((cells.length - j) / N) * P); x = lerp(home[0], x, w); y = lerp(home[1], y, w); }
        else if (f < .66) { const q = ss(.08, .6, f); x = lerp(home[0], g[0], q); y = lerp(home[1], g[1], q) - sin(q * PI) * s * 2.6; load = f > .05 ? g[2] : null; tilt = sin(q * PI) * .22 * Math.sign(g[0] - home[0]); if (f < .05) load = null; }
        else { const q = ss(.68, 1, f); x = lerp(g[0], home[0], q); y = lerp(g[1], home[1], q) - sin(q * PI) * s * 3.6; tilt = -sin(q * PI) * .22 * Math.sign(g[0] - home[0]); }
        if (t > end) { const w = ss(end, done + 5.2, t); x = lerp(x, home[0], w); y = lerp(y, home[1], w); }
        x = clamp(x, 16, e.W - 16); y += sin(t * 5 + j) * 2;
        if (e.px !== null) { const dx = x - e.px, dy = y - e.py, d = hypot(dx, dy), w = clamp(1 - d / 90); x += dx / (d || 1) * w * 46; y += dy / (d || 1) * w * 46; }   // they dodge the cursor
        D.push([x, y, tilt, load, j]);
      }
      D.forEach(([x, y, , , j]) => {                          // orders going from each agent to its sub-agents
        const a = floor(j / 4), X = aX(a), Y = aY - 66 * clamp(S * 1.25, .72, 1.45); c.beginPath(); c.moveTo(X, Y - 12); c.quadraticCurveTo(X, (y + Y) / 2, x, y + 6); c.lineWidth = 1.4; c.strokeStyle = team[a]; c.globalAlpha = .2; c.stroke(); c.globalAlpha = 1;
        const k = (t * .9 + j * .27) % 1, q = 1 - k; dot(c, q * q * X + 2 * q * k * X + k * k * x, q * q * (Y - 12) + 2 * q * k * (y + Y) / 2 + k * k * (y + 6), 2.5, team[a]);
      });
      for (const [x, y, tilt, load, j] of D) { if (load) block(c, x - s / 2, y + s * .42, load, .94); drone(c, x, y, t, team[floor(j / 4)], tilt, j); }
      for (let i = 0; i < 5; i++) agent(c, aX(i), aY, t, team[i], i, joy);
    },
  };
}

/* ---------- Lead ---------- */
function lead() {
  const A = 5.2, RUN = 9.6, TOP = 16.2, T = 21.5, x1 = 760, x2 = 1290, rise = 430; let S;
  const ground = x => { const h = sin(x / 74) * 7 + sin(x / 31) * 2.4; if (x < x1) return h * ss(60, 200, x); if (x > x2 + 290) return -rise + (x - x2 - 290) * 1.1; if (x > x2) return -rise - sin((x - x2) / 290 * PI) * 9; const k = (x - x1) / (x2 - x1); return lerp(h, 0, ss(0, .1, k)) - rise * (k * .82 + .18 * k * k) - sin(k * 40) * 5 * (1 - k); };
  const route = t => t < A ? 0 : t < RUN ? lerp(0, x1, ((t - A) / (RUN - A)) ** 1.25) : t < TOP ? lerp(x1, x2 + 236, (k => k < .86 ? k * .9 / .86 : .9 + .1 * ss(.86, 1, k))((t - RUN) / (TOP - RUN))) : x2 + 236;
  const crew = [   // shirt, trousers, skin, hair, hair style
    ['#022386', '#3A3F52', '#8D5A3B', '#1B1210', 1], ['#2F74D0', '#011552', '#E2B08A', '#5A3320', 2], ['#FDE9AC', '#7D432B', '#5E3A26', '#120C0A', 0], ['#E3145F', '#011552', '#F0C8A8', '#B5562A', 1], ['#C1D9F0', '#3A3F52', '#B97C52', '#1B1210', 2],
  ], boss = ['#FF7A00', '#011552', '#A66E48', '#140D0B', 0];
  const bone = (ax, ay, bx, by, l1, l2, bend) => { const d = clamp(hypot(bx - ax, by - ay), 1, l1 + l2 - .01), a = atan2(by - ay, bx - ax), q = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return [[ax, ay], [ax + cos(a + q * bend) * l1, ay + sin(a + q * bend) * l1], [ax + cos(a) * d, ay + sin(a) * d]]; };
  const shade = { }, dark = h => shade[h] ||= '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .78).toString(16).padStart(2, '0')).join('');
  // one person, feet on the ground. go = 0 standing to 1 running, up = climbing, arms = [front hand, back hand] from the shoulder, weight
  const person = (c, x, look, { ph = 0, go = 0, up = 0, dir = 1, arms = null, aw = 0, t = 0, i = 0, hop = 0, nod = 0 }) => {
    const [top, legs, skin, hair, style] = look, g = ground(x), stride = lerp(17, 12, up) * go, lift = lerp(13, 11, up) * go, bob = go * abs(sin(ph)) * 4 * (1 - up), lean = dir * (go * .17 + up * .3), hipY = g - lerp(36.9, 34, go) - bob - hop + up * 2 + (1 - go) * sin(t * 2 + i) * .4, hip = [x, hipY];
    const sh = [x + sin(lean) * 27, hipY - cos(lean) * 27], foot = p => { const fx = x + dir * (-cos(p) * stride + (go < .05 ? 0 : up * 5)), y = ground(fx) - max(0, sin(p)) * lift - 2.5 - hop; return [fx, y]; }, sp = (1 - go) * 5.5;
    const leg = (p, off, col, sole) => { const f = foot(p); f[0] += off; const k = bone(hip[0], hip[1], f[0], f[1], 17.5, 17.5, -dir); line(c, k, 8, col); const q = k[2]; line(c, [[q[0] - dir * 1.5, q[1] + .5], [q[0] + dir * 5.5, q[1] + .5]], 5.4, sole); };
    const arm = (s, col, tone, n) => { let hx = dir * (3 + 13 * s * go + (1 - go) * (n ? -5 : 4)), hy = lerp(23, 13 - max(0, s) * 9, go); if (up) { hx = lerp(hx, dir * (15 + s * 6), up); hy = lerp(hy, -2 - s * 12, up); } if (arms) { hx = lerp(hx, arms[n][0] * dir, aw); hy = lerp(hy, arms[n][1], aw); } const k = bone(sh[0], sh[1] + 3, sh[0] + hx, sh[1] + 3 + hy, 12.5, 12.5, (arms && aw > .5 && arms[n][1] < -6 ? Math.sign(-hx) || 1 : dir)); line(c, k, 6.6, col); dot(c, k[2][0], k[2][1], 3.5, tone); return k[2]; };
    const s = -cos(ph); arm(-s, dark(top), dark(skin), 1); leg(ph + PI, -sp * dir, dark(legs), '#DCE6FA'); leg(ph, sp * dir, legs, '#fff');
    line(c, [[hip[0], hip[1] - 2], [sh[0], sh[1] + 4]], 15, top);
    const nk = [sh[0] + sin(lean) * 7, sh[1] - 7], hd = [sh[0] + sin(lean * .6) * 13 + dir * 1.2, sh[1] - 14.5 + nod]; line(c, [[sh[0], sh[1] - 2], nk], 6, dark(skin));
    if (style === 2) { c.beginPath(); c.ellipse(hd[0] - dir * 5, hd[1] + 5, 6, 10, dir * .25 + go * dir * .5, 0, TAU); c.fillStyle = hair; c.fill(); }
    dot(c, hd[0], hd[1], 9.2, skin); c.beginPath(); c.arc(hd[0] - dir * .6, hd[1] - 1, 9.9, dir > 0 ? PI * .78 : PI * 1.08, dir > 0 ? PI * 1.92 : PI * 2.22); c.closePath(); c.fillStyle = hair; c.fill(); if (style === 1) dot(c, hd[0] - dir * 7, hd[1] - 8, 4.6, hair);
    dot(c, hd[0] + dir * 5, hd[1] + .8, 1.25, '#1B1210'); return { hand: arm(s, top, skin, 0), hip, head: hd };
  };
  const hills = (c, e, cam, par, base, amp, col, seed, snow) => { c.beginPath(); c.moveTo(0, e.H); const pts = []; for (let x = -20; x <= e.W + 20; x += 6) { const q = (x / S + cam * par) / 150 + seed, v = .5 + sin(q) * .32 + sin(q * 2.3 + seed) * .14 + sin(q * 5.1) * .04; pts.push([x, base - v * amp]); } pts.forEach(p => c.lineTo(...p)); c.lineTo(e.W, e.H); c.closePath(); c.fillStyle = col; c.fill(); };
  return {
    T, still: 18.5, size(e) { S = e.wide ? clamp(e.H / 640, .85, 1.3) * 1.72 : clamp(e.W / 390, .8, 1.6) * .97; },
    draw(c, t, e) {
      const L = route(t), sun = ss(RUN, TOP, t), g = c.createLinearGradient(0, 0, 0, e.H); g.addColorStop(0, '#E8D1DF'); g.addColorStop(.55, '#F6D3BE'); g.addColorStop(1, '#FDE0A6'); c.fillStyle = g; c.fillRect(0, 0, e.W, e.H);
      const fx = e.wide ? e.st.x + e.st.w * .72 : e.W * lerp(.615, .74, ss(A, RUN, t)), climb = ss(RUN - .6, RUN + 1.4, t), fy = lerp(e.H - (e.wide ? 120 : 92), e.st.y + e.st.h * .62, climb), cam = L - 0, camY = ground(L) * climb, X = x => fx + (x - cam) * S;
      const sr = (e.wide ? 120 : 74) * clamp(e.H / 640, .8, 1.3), sx = fx - (e.wide ? 40 : 30) - sun * 20, sy = lerp(e.st.y + e.st.h * .62, e.st.y + e.st.h * .27, sun); dot(c, sx, sy, sr * 1.5, 'rgba(255,165,31,.16)'); dot(c, sx, sy, sr * 1.22, 'rgba(255,165,31,.22)'); dot(c, sx, sy, sr, '#FFB347');
      const dy = camY * -S; hills(c, e, cam, .12, e.H * (e.wide ? .84 : .9) + dy * .1, e.H * .3, '#DDB9CF', 2.1); hills(c, e, cam, .28, e.H * (e.wide ? .93 : .96) + dy * .22, e.H * .26, '#B9A3D0', 5.3); hills(c, e, cam, .5, e.H * 1.02 + dy * .4, e.H * .24, '#7F86C6', .7);
      c.save(); c.translate(fx, fy); c.scale(S, S); c.translate(-cam, -camY);
      const wl = cam - fx / S - 20, wr = cam + (e.W - fx) / S + 20, bt = camY + (e.H - fy) / S + 20;
      c.beginPath(); c.moveTo(wl, bt); for (let x = wl; x <= wr; x += 4) c.lineTo(x, ground(x)); c.lineTo(wr, bt); c.closePath(); c.fillStyle = C.navy; c.fill();
      for (const [o, col, a] of [[62, '#0A2C95', 26], [150, '#1638A6', 40]]) { c.beginPath(); c.moveTo(wl, bt + 9); for (let n = floor(wl / 34) - 1; n * 34 < wr + 40; n++) { const x = n * 34; c.lineTo(x, ground(x) + o + rnd(n + o) * a + (n % 2 ? a * .7 : 0)); } c.lineTo(wr, bt + 9); c.closePath(); c.fillStyle = col; c.fill(); }   // rock
      if (wr > x1 + 250) { c.beginPath(); const a = x1 + 250, b = x2 + 420; for (let x = a; x <= b; x += 4) c.lineTo(x, ground(x)); for (let x = b, n = 0; x >= a; x -= 16, n++) c.lineTo(x, ground(x) + (14 + (n % 3) * 9 + rnd(n) * 12) * ss(a, a + 180, x) * (1 - ss(b - 120, b, x))); c.closePath(); c.fillStyle = '#F7F5F1'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#F7F5F1'; c.stroke(); }
      for (const [x, h] of [[210, 34], [248, 46], [420, 40], [600, 30], [632, 44]]) { const y = ground(x); c.beginPath(); c.moveTo(x - h * .32, y + 2); c.lineTo(x, y - h); c.lineTo(x + h * .32, y + 2); c.closePath(); c.fillStyle = '#4357B2'; c.fill(); }
      // the board: where we are going
      if (wl < 120) {
        const bx = 34, by = -92, w = 84, h = 58; line(c, [[bx + 14, by + h], [bx + 6, 1]], 3.4, '#7D432B'); line(c, [[bx + w - 14, by + h], [bx + w - 6, 1]], 3.4, '#7D432B'); rr(c, bx, by, w, h, 5, '#fff'); c.lineWidth = 2.6; c.strokeStyle = C.deep; c.stroke();
        c.beginPath(); c.moveTo(bx + 10, by + h - 9); c.lineTo(bx + 32, by + 32); c.lineTo(bx + 42, by + 40); c.lineTo(bx + 63, by + 14); c.lineTo(bx + 77, by + h - 9); c.closePath(); c.fillStyle = C.ice; c.fill();
        const P = [[bx + 10, by + h - 9], [bx + 24, by + 45], [bx + 36, by + 45], [bx + 48, by + 34], [bx + 63, by + 14]], k = ss(.6, 3.6, t) * 4; const q = P.slice(0, floor(k) + 1); if (k % 1) { const a = P[floor(k)], b = P[floor(k) + 1]; q.push([lerp(a[0], b[0], k % 1), lerp(a[1], b[1], k % 1)]); } if (q.length > 1) line(c, q, 3, '#FF4B1A'); if (k > 3.9) flame(c, bx + 63, by + 1, 13);
      }
      const joy = ss(TOP + .7, TOP + 1.2, t), moving = (f) => { const v = (route(f + .05) - route(f - .05)) / .1; return clamp(v / 60); };
      const team = crew.map((look, i) => {
        const d = .22 + i * .13, gap = 62 + i * 41, f = t - d, x = route(f) - gap + (1 - ss(A - .2, A + .8, t)) * 0, go = moving(f), up = ss(x1 - 10, x1 + 50, x) * (1 - ss(x2 - 30, x2 + 10, x)) * go, ph = route(f) / lerp(11.5, 8, up) + i * 1.3, hand = t < A && i === 2 ? ss(2.6, 3, t) * (1 - ss(4, 4.4, t)) : 0, hop = joy * abs(sin(t * 6.5 + i * 1.1)) * 7;
        return { look, x, o: { ph, go, up, t, i, hop, nod: t < A ? max(0, sin(t * 3 + i * 1.4)) * 1.6 : 0, arms: joy ? [[14 + sin(t * 8 + i) * 2, -20], [-14 + sin(t * 8 + i) * 2, -20]] : [[9, -23], [0, 22]], aw: joy || hand } };
      });
      const gL = moving(t), uL = ss(x1 - 10, x1 + 50, L) * (1 - ss(x2 - 30, x2 + 10, L)) * gL, wave = ss(A + .5, A + .9, t) * (1 - ss(RUN - 1, RUN - .5, t)), plant = ss(TOP, TOP + .35, t), talk = t < A + .1;
      const pts = [];
      for (const m of [...team].reverse()) pts.push(person(c, m.x, m.look, m.o));
      const face = t < .5 || t > A - .45 || (t > 2.5 && t < 3.3) ? 1 : -1;       // faces the team, glances at the board
      const bossArms = talk ? [[face > 0 ? 20 : 15 + sin(t * 4.5) * 3, face > 0 ? -12 : 7 + sin(t * 6) * 5], [face > 0 ? 2 : -19, face > 0 ? 22 : -8 - ss(.6, 3.6, t) * 6]] : plant ? [[21, -4], [joy ? -14 : 2, joy ? -20 : 20]] : [[3, 14], [-15 + sin(t * 9) * 4, -23]];
      const b = person(c, L, boss, { ph: L / lerp(12, 8.5, uL), go: gL, up: uL, dir: talk ? face : 1, t, i: 9, arms: bossArms, aw: talk ? 1 : plant || wave });
      if (uL > .05 || pts.some((p, i) => team[4 - i].o.up > .05)) { const k = max(uL, ...team.map(m => m.o.up)); c.globalAlpha = k; const all = [...pts, b].map(p => p.hip); for (let i = 1; i < all.length; i++) { const [p, q] = [all[i - 1], all[i]]; c.beginPath(); c.moveTo(p[0], p[1] - 3); c.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 13, q[0], q[1] - 3); c.lineWidth = 2; c.strokeStyle = '#FF4B1A'; c.stroke(); } c.globalAlpha = 1; }
      if (plant) { const x = L + 22, y = ground(x), h = 92 * back(plant); line(c, [[x, y + 4], [x, y - h]], 3.6, C.deep); if (plant > .5) { const w = 46 * ss(.5, 1, plant), n = 10; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(x + w * i / n, y - h + 2 + sin(t * 7 - i * .7) * i * .32); for (let i = n; i >= 0; i--) c.lineTo(x + w * i / n, y - h + 31 + sin(t * 7 - i * .7) * i * .32); c.closePath(); c.fillStyle = '#fff'; c.fill(); flame(c, x + w * .5, y - h + 5 + sin(t * 7 - 3.5) * 1.6, 20 * ss(.5, 1, plant)); } }
      c.restore();
      const out = ss(T - .7, T, t) + 1 - ss(0, .5, t); if (out > 0) { c.globalAlpha = min(1, out); c.fillStyle = '#F6D3BE'; c.fillRect(0, 0, e.W, e.H); c.globalAlpha = 1; }
    },
  };
}

export default function scenes(root, calm) {
  const kinds = { found, build, lead }, list = [...root.querySelectorAll('canvas[data-scene]')].map(cv => {
    const band = cv.parentElement, s = { cv, c: cv.getContext('2d'), band, say: band.querySelector('.say'), on: false, t: 0, e: { px: null, py: null }, run: kinds[cv.dataset.scene]() };
    const size = () => {
      const W = band.clientWidth, H = band.clientHeight, d = min(devicePixelRatio || 1, W > 900 ? 1.75 : 2), wide = innerWidth > 860, b = band.getBoundingClientRect(), q = s.say.getBoundingClientRect(), right = q.right - b.left, low = s.say.lastElementChild.getBoundingClientRect().bottom - b.top;
      cv.width = W * d; cv.height = H * d; s.c.setTransform(d, 0, 0, d, 0, 0); Object.assign(s.e, { W, H, wide, low: low + 10, right: right + 10, st: wide ? { x: right + 20, y: 0, w: W - right - 20 - max(20, (W - 1240) / 2), h: H } : { x: 0, y: low + 14, w: W, h: H - low - 14 } }); s.run.size(s.e); paint(s, 0);
    };
    new ResizeObserver(size).observe(band); document.fonts?.ready.then(size);
    band.addEventListener('pointermove', v => { if (v.pointerType === 'mouse') { const b = band.getBoundingClientRect(); s.e.px = v.clientX - b.left; s.e.py = v.clientY - b.top; } }); band.addEventListener('pointerleave', () => { s.e.px = s.e.py = null; });
    return s;
  });
  function paint(s, dt) { s.run.draw(s.c, calm ? s.run.still : s.t % s.run.T, s.e, dt); }
  const force = new URLSearchParams(location.search).get('at'); if (force !== null) list.forEach(s => { s.t = +force; });   // ?at=8 freezes the scenes, for checking a frame
  if (calm || force !== null) return;
  let last = 0, id = 0, paused = false;
  const tick = n => { const dt = min(.05, (n - last) / 1000); last = n; id = 0; let any = false; for (const s of list) if (s.on) { any = true; s.t += dt; paint(s, dt); } if (any && !paused) id = requestAnimationFrame(tick); };
  const go = () => { if (!id && !paused) { last = performance.now(); id = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver(x => { for (const q of x) { const s = list.find(s => s.band === q.target); s.on = q.isIntersecting; } go(); }, { threshold: .12 }); list.forEach(s => io.observe(s.band));
  const btns = [...root.querySelectorAll('.hold')]; btns.forEach(b => { b.hidden = false; b.addEventListener('click', () => { paused = !paused; btns.forEach(q => { q.setAttribute('aria-label', paused ? 'Play animations' : 'Pause animations'); q.classList.toggle('off', paused); }); if (paused) { cancelAnimationFrame(id); id = 0; } else go(); }); });
}
