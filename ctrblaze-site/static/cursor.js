// The logo flame as a cursor. Its tip is the hot spot. Falls back to the normal cursor without WebGL or with reduced motion.
import { T, still, flame, stage } from './world.js';
const SIZE = 150, TIP = 34, U = 62; // canvas px, tip offset px, px per world unit

export default function cursor() {
  if (still.matches) return;
  const root = document.documentElement, c = document.createElement('canvas'), s = document.createElement('canvas');
  c.id = 'flame'; s.id = 'sparks'; c.setAttribute('aria-hidden', 'true'); s.setAttribute('aria-hidden', 'true'); document.body.append(s, c);
  const { r, scene, cam } = stage(c, { fov: 20 }); r.shadowMap.enabled = false; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(SIZE, SIZE, false);
  cam.aspect = 1; cam.position.z = SIZE / U / (2 * Math.tan(Math.PI / 18)); cam.updateProjectionMatrix();
  const f = flame(.62); f.position.set((TIP - SIZE / 2) / U, (SIZE / 2 - TIP) / U, 0); scene.add(f);
  const g = s.getContext('2d'); let W = 0, H = 0, D = 1;
  const fit = () => { D = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; s.width = W * D; s.height = H * D; }; fit(); addEventListener('resize', fit);

  let x = W / 2, y = H / 2, tx = x, ty = y, vx = 0, vy = 0, lean = 0, grow = 1, hot = false, press = 0, raf = 0, last = 0, gone = 0, touch = false; const parts = [];
  const put = () => { c.style.transform = `translate3d(${x}px,${y}px,0)`; };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  function spark(n, push) { for (let i = 0; i < n && parts.length < 90; i++) parts.push({ x: x + 12 + Math.random() * 12, y: y + 16 + Math.random() * 12, vx: (Math.random() - .5) * push - vx * .08, vy: 20 + Math.random() * 50 - vy * .05, t: .35 + Math.random() * .5, r: 1.4 + Math.random() * 2.4 }); }
  function move(e) {
    tx = e.clientX; ty = e.clientY; touch = e.pointerType !== 'mouse'; gone = touch ? performance.now() + 1600 : 0;
    if (!root.classList.contains('flame-on')) { if (touch) { x = tx + 60; y = ty + 90; } root.classList.add('flame-on'); }
    if (!touch) { hot = !!e.target.closest?.('a,button,canvas,.win'); root.classList.toggle('over-text', !!e.target.closest?.('input,textarea')); }
    wake();
  }
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerdown', e => { move(e); press = 1; spark(16, 260); }, { passive: true });
  // while a finger scrolls the page the browser only reports touches
  addEventListener('touchmove', e => { const t = e.touches[0]; move({ clientX: t.clientX, clientY: t.clientY, pointerType: 'touch' }); }, { passive: true });
  document.addEventListener('mouseleave', () => root.classList.remove('flame-on'));
  document.addEventListener('mouseenter', e => move(Object.assign({ pointerType: 'mouse' }, { clientX: e.clientX, clientY: e.clientY, target: e.target })));

  function tick(now) {
    raf = 0; const dt = Math.min(.04, (now - last) / 1000 || .016); last = now; const ox = x, oy = y;
    const e = touch ? 1 - Math.pow(.0006, dt) : 1; x += (tx - x) * e; y += (ty - y) * e; // exact under a mouse, trailing under a finger
    vx += ((x - ox) / dt - vx) * .25; vy += ((y - oy) / dt - vy) * .25;
    const want = Math.max(-.7, Math.min(.7, vx / 1800)); lean += (want - lean) * Math.min(1, dt * 9);
    grow += ((hot ? 1.28 : 1) - press * .28 - grow) * Math.min(1, dt * 14); press *= Math.pow(.002, dt);
    f.rotation.set(Math.max(-.5, Math.min(.5, vy / 2600)), -.32 + lean * 1.1, lean * .5 + Math.sin(now / 480) * .035); f.scale.setScalar(grow);
    put(); r.render(scene, cam);
    const speed = Math.hypot(vx, vy); if (speed > 500 && Math.random() < speed / 2600) spark(1, 60);
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    for (let i = parts.length; i--;) { const p = parts[i]; p.t -= dt; if (p.t <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.min(1, p.t * 3); g.fillStyle = p.t > .4 ? '#FFA51F' : '#FF4B1A'; g.beginPath(); g.arc(p.x, p.y, p.r * Math.min(1, p.t * 2.4), 0, 7); g.fill(); }
    if (gone && now > gone) { gone = 0; root.classList.remove('flame-on'); }
    const busy = parts.length || gone || speed > 2 || Math.abs(lean) > .004 || press > .01 || Math.abs(grow - (hot ? 1.28 : 1)) > .004;
    if (busy && !document.hidden) raf = requestAnimationFrame(tick);
  }
  r.render(scene, cam);
  still.addEventListener('change', () => { if (still.matches) root.classList.remove('flame-on'); });
}
