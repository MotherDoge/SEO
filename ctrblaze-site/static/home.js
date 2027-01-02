// The deck of sites, the fuse on the timeline, and the BLITZ keys.
const $ = i => document.getElementById(i), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)');

// Deck. Without this script it is a row you can swipe.
const ul = $('deck'), deck = ul.parentElement, li = [...ul.children], N = li.length, mod = (a, n) => ((a % n) + n) % n;
let pos = calm.matches ? 0 : -2.4, aim = 0, v = 0, raf = 0, last = 0, drag = null, moved = false, tilt = 0, W = 0;
deck.classList.add('on'); deck.querySelector('.ctl').hidden = false; ul.scrollLeft = 0;
const near = d => mod(d + N / 2, N) - N / 2;
function place() {
  const now = mod(Math.round(pos), N);
  li.forEach((el, i) => {
    const d = near(i - pos), a = Math.abs(d), s = Math.sign(d), one = Math.min(1, a), more = Math.max(0, a - 1);
    el.style.transform = `translate3d(${s * (one * W * .8 + more * W * .42)}px,${one * 6}px,${-one * 240 - more * 120}px) rotateY(${-s * one * 46}deg)`;
    el.firstElementChild.style.transform = `rotateY(${tilt * (1 - one) * 7}deg)`;
    el.style.zIndex = 100 - Math.round(a * 10); el.style.visibility = a > 3.3 ? 'hidden' : ''; el.style.opacity = a > 2.6 ? Math.max(0, 1 - (a - 2.6) / .7) : 1;
    el.classList.toggle('now', i === now);
    const link = el.querySelector('a'); if (link) link.tabIndex = i === now ? 0 : -1;
  });
}
function tick(t) {
  raf = 0; const dt = Math.min(.04, (t - last) / 1000 || .016); last = t;
  if (!drag) { if (calm.matches) { pos = aim; v = 0; } else { v += ((aim - pos) * 62 - v * 13) * dt; pos += v * dt; } }
  place(); if (drag || Math.abs(aim - pos) > .0008 || Math.abs(v) > .002) wake();
}
function wake() { if (!raf) raf = requestAnimationFrame(tick); }
const go = n => { aim = n; last = performance.now(); wake(); };
$('prev').onclick = () => go(Math.round(aim) - 1); $('next').onclick = () => go(Math.round(aim) + 1);
deck.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(Math.round(aim) - 1); else if (e.key === 'ArrowRight') go(Math.round(aim) + 1); else return; e.preventDefault(); });
deck.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.ctl')) return; drag = { x: e.clientX, p: pos, lx: e.clientX, lt: e.timeStamp, s: 0 }; moved = false; });
addEventListener('pointermove', e => {
  if (!drag) { if (e.pointerType === 'mouse' && !calm.matches && scrollY < innerHeight) { tilt = e.clientX / innerWidth * 2 - 1; wake(); } return; }
  const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) moved = true; if (!moved) return;
  drag.s = (e.clientX - drag.lx) / Math.max(1, e.timeStamp - drag.lt); drag.lx = e.clientX; drag.lt = e.timeStamp; pos = drag.p - dx / (W * .8); wake();
});
const drop = () => { if (!drag) return; const s = drag.s; drag = null; if (moved) go(Math.round(pos - Math.max(-1.4, Math.min(1.4, s * 1.1)))); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
ul.addEventListener('dragstart', e => e.preventDefault());
ul.addEventListener('click', e => { const i = li.indexOf(e.target.closest('li')); if (i < 0) return; const d = Math.round(near(i - pos)); if (moved || d) { e.preventDefault(); if (!moved) go(Math.round(pos) + d); } moved = false; }, true);
new ResizeObserver(() => { W = li[0].offsetWidth; place(); }).observe(deck);
W = li[0].offsetWidth; place(); go(0);

import('./scenes.js').then(m => m.default($('skills'), calm.matches)).catch(e => console.warn('Scenes off:', e));

// Timeline fuse. The left line is plain CSS; the second branch is drawn here because its curves depend on the layout.
const fuse = $('fuse'), ns = 'http://www.w3.org/2000/svg'; let q = 0, twigs = [], H = 0;
const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('class', 'twig'); svg.setAttribute('aria-hidden', 'true'); fuse.prepend(svg);
const draw = () => {
  H = fuse.offsetHeight; fuse.querySelectorAll('.wick.twin').forEach(x => x.remove()); twigs = [];
  const items = [...fuse.querySelectorAll('ol>li')], wide = innerWidth > 860, a = 9, b = wide ? fuse.offsetWidth / 2 + 29 : 31, span = wide ? 130 : 66;
  svg.innerHTML = `<defs><linearGradient id="burnt" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop stop-color="#FFA51F"/><stop offset=".45" stop-color="#FF4B1A"/><stop offset="1" stop-color="#FF1467"/></linearGradient></defs>`;
  items.forEach((el, n) => {
    if (!el.classList.contains('start')) return;
    const open = el.classList.contains('open'), y0 = open ? 8 : el.offsetTop - span - 4, y1 = items.slice(n).find(x => x.classList.contains('join')).offsetTop - 4;
    const turn = (x, y, X, Y) => `C${x} ${(y + Y) / 2} ${X} ${(y + Y) / 2} ${X} ${Y}`;
    const d = (open ? `M${b} ${y0}` : `M${a} ${y0}${turn(a, y0, b, y0 + span)}`) + `V${y1 - span}${turn(b, y1 - span, a, y1)}`;
    svg.insertAdjacentHTML('beforeend', `<path d="${d}"/><path class="lit" d="${d}"/>`);
    const lit = svg.lastElementChild, wick = fuse.querySelector('.wick').cloneNode(true); wick.classList.add('twin'); fuse.append(wick);
    twigs.push({ lit, wick, y0, y1, len: lit.getTotalLength() });
  });
};
const burn = () => {
  q = 0; const top = fuse.getBoundingClientRect().top, p = calm.matches ? 1 : Math.max(0, Math.min(1, (innerHeight * .62 - top) / H)), y = 8 + (H - 8) * p; fuse.style.setProperty('--p', p.toFixed(4));
  for (const t of twigs) {
    let lo = 0, hi = t.len; if (y <= t.y0) hi = 0; else if (y >= t.y1) lo = hi; else for (let i = 0; i < 13; i++) { const m = (lo + hi) / 2; t.lit.getPointAtLength(m).y < y ? lo = m : hi = m; }
    t.lit.style.visibility = hi ? '' : 'hidden'; t.lit.style.strokeDasharray = `${hi} ${t.len + 9}`; t.wick.hidden = y < t.y0 || y >= t.y1;
    if (!t.wick.hidden) { const at = t.lit.getPointAtLength(hi); const up = t.lit.getPointAtLength(Math.max(0, hi - 6)); t.wick.style.cssText = `left:${at.x}px;top:${at.y}px;transform:rotate(${Math.atan2(up.x - at.x, at.y - up.y)}rad)`; }
  }
};
addEventListener('scroll', () => { q ||= requestAnimationFrame(burn); }, { passive: true });
new ResizeObserver(() => { draw(); burn(); }).observe(fuse);

if (root.classList.contains('can3d')) {
  const io = new IntersectionObserver(async e => { if (!e[0].isIntersecting) return; io.disconnect(); try { const { default: blitz } = await import('./blitz-scene.js'); blitz($('keys')); $('keys').addEventListener('blitz', () => { $('hint').textContent = 'That\'s the spirit. Save it for the game.'; }); root.classList.add('gl-keys'); } catch (x) { console.warn('3D keys off:', x); } }, { rootMargin: '300px' });
  io.observe($('search-blitz'));
}
