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

// Timeline fuse
const fuse = $('fuse'); let q = 0;
const burn = () => { q = 0; const b = fuse.getBoundingClientRect(); fuse.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * .62 - b.top) / b.height)).toFixed(4)); };
if (!calm.matches) { burn(); addEventListener('scroll', () => { q ||= requestAnimationFrame(burn); }, { passive: true }); addEventListener('resize', burn); }

if (root.classList.contains('can3d')) {
  const io = new IntersectionObserver(async e => { if (!e[0].isIntersecting) return; io.disconnect(); try { const { default: blitz } = await import('./blitz-scene.js'); blitz($('keys')); $('keys').addEventListener('blitz', () => { $('hint').textContent = 'That\'s the spirit. Save it for the game.'; }); root.classList.add('gl-keys'); } catch (x) { console.warn('3D keys off:', x); } }, { rootMargin: '300px' });
  io.observe($('search-blitz'));
}
