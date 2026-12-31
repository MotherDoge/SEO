// Search Blitz: five keys you can press or type.
import { T, C, still, slab, label, stage, run } from './world.js';
export default function blitz(canvas) {
  const st = stage(canvas, { fov: 28 }), { scene, cam } = st, all = new T.Group(); scene.add(all);
  const tone = [C.lemon, C.pink, C.ice, C.peach, '#FF8800'], keys = [...'BLITZ'].map((ch, i) => {
    const g = new T.Group(), base = slab(1.5, 1.5, .24, .2, '#0B2FA0', .05), cap = slab(1.3, 1.3, .26, .5, tone[i], .1);
    base.position.z = -.35; const l = label(1.3, 1.3, 220, x => { x.translate(.65, .97); x.scale(.01, .01); x.font = '700 90px Barlow, "Arial Narrow", sans-serif'; x.fillStyle = C.navy; x.textAlign = 'center'; x.fillText(ch, 0, 0); });
    l.position.z = cap.userData.front + .005; cap.add(l); g.add(base, cap); g.position.set((i - 2) * 1.66, Math.sin(i * 2.1) * .12, 0); g.rotation.z = Math.sin(i * 3.7) * .06; all.add(g);
    document.fonts.load('700 40px Barlow').finally(() => { l.userData.draw(); kick(); });
    return { ch: ch.toLowerCase(), g, cap, l, down: 0, v: 0, z: 0, hop: 0 };
  });
  all.rotation.set(-.62, .12, .04);
  let typed = '', px = 0; const ray = new T.Raycaster(), at = new T.Vector2();
  const hit = k => { if (!k) return; k.down = 1; setTimeout(() => { k.down = 0; kick(); }, 130); typed = (typed + k.ch).slice(-5); if (typed === 'blitz') { keys.forEach((q, i) => q.hop = -i * .09 - .12); canvas.dispatchEvent(new CustomEvent('blitz')); } kick(); };
  const under = e => { const b = canvas.getBoundingClientRect(); at.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(at, cam); const h = ray.intersectObjects(keys.map(k => k.cap), false)[0]; return h && keys.find(k => k.cap === h.object); };
  canvas.addEventListener('pointerdown', e => hit(under(e)));
  canvas.addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); px = (e.clientX - b.left) / b.width * 2 - 1; canvas.style.cursor = under(e) ? 'pointer' : ''; });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return; const b = canvas.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; hit(keys.find(k => k.ch === e.key.toLowerCase())); });
  const kick = run(canvas, st, (w, h) => { const view = 8.9; cam.position.set(0, 0, view / (2 * Math.tan(cam.fov * Math.PI / 360) * (w / h))); cam.lookAt(0, 0, 0); }, (dt) => {
    all.rotation.y += ((still.matches ? .12 : .12 + px * .16) - all.rotation.y) * Math.min(1, dt * 5);
    for (const k of keys) {
      if (still.matches) { k.z = 0; } else { k.v += ((k.down ? -.42 : 0) - k.z) * 260 * dt; k.v *= Math.pow(.0009, dt); k.z += k.v * dt; }
      if (k.hop !== 0) { k.hop += dt; if (k.hop > .55) k.hop = 0; }
      k.cap.position.z = k.z + (k.hop > 0 && !still.matches ? Math.sin(k.hop / .55 * Math.PI) * 1.1 : 0);
    }
  });
}
