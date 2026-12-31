// Home page hero: your title on a 3D search result. Words that don't fit fall off.
import { T, C, still, slab, label, flame, stage, run } from './world.js';
const PAD = .42, W = 6.84, H = 2.5, LIM = 580, FLOOR = -2.15, tones = [C.lemon, C.pink, C.peach, C.white];

export default function hero(canvas, first) {
  const st = stage(canvas), { scene, cam } = st, world = new T.Group(); scene.add(world);
  scene.fog = new T.Fog(C.ice, 14, 30);

  // your result
  const card = slab(W, H, .2, .16, C.white), rowY = H / 2 - 1.12; card.material.emissive.set('#fff'); card.material.emissiveIntensity = .17;
  const face = label(W, H, 230, (x, s) => {
    x.fillStyle = '#F1EFF7'; x.beginPath(); x.arc(PAD + .15, .46, .19, 0, 7); x.fill();
    x.save(); x.translate(PAD + .045, .355); x.scale(.0021, .0021); x.fillStyle = '#FF4B1A'; x.fill(new Path2D('M3 3C38 1 79 9 95 42C99 50 98 56 96 61C91 55 85 53 79 55C86 61 89 68 88 77C81 70 74 70 68 73C61 77 57 73 51 73C46 74 46 79 50 82C55 86 58 92 56 99C24 92 4 56 3 3Z')); x.restore();
    const f = (px, c, t, a, b) => { x.save(); x.translate(a, b); x.scale(.01, .01); x.font = `${px}px Arial, Arimo, "Liberation Sans", sans-serif`; x.fillStyle = c; x.fillText(t, 0, 0); x.restore(); };
    f(14, '#202124', 'Your site', PAD + .46, .43); f(12, '#4d5156', 'https://example.com', PAD + .46, .6);
    f(20, '#1a0dab', s.shown || 'Add a title', PAD, 1.12);
    x.fillStyle = '#D9DCE6'; for (const [y, w] of [[1.45, 5.7], [1.72, 5.35], [1.99, 2.6]]) { x.beginPath(); x.roundRect(PAD, y, w, .11, .055); x.fill(); }
  });
  face.position.z = card.userData.front + .004; card.add(face); world.add(card);

  // where Google runs out of room
  const post = slab(.045, .62, .02, .2, C.navy, .008); post.position.set(-W / 2 + PAD + LIM / 100 + .05, rowY + .07, card.userData.front); card.add(post);

  // the rest of the results page, behind you
  const lines = label(W, 1.7, 60, x => { x.fillStyle = '#C9D3E6'; for (const [y, w, h] of [[.3, 1.6, .12], [.6, 4.4, .2], [1, 5.6, .1], [1.24, 4.9, .1]]) { x.beginPath(); x.roundRect(PAD, y, w, h, h / 2); x.fill(); } }); lines.userData.draw();
  const back = []; for (let i = 0; i < 8; i++) { const b = slab(W, 1.7, .18, .12, '#F4F8FD'); b.material.emissive.set('#dfeaf8'); b.material.emissiveIntensity = .12; b.position.set(.55 + i * .34, 2.05 + i * 1.02, -2.1 - i * 1.7); const l = lines.clone(); l.position.z = b.userData.front + .01; b.add(l); world.add(b); back.push(b); }

  const floor = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShadowMaterial({ color: C.navy, opacity: .2 })); floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; floor.receiveShadow = true; world.add(floor);

  const fl = flame(1.12); world.add(fl);

  // embers, only while something is being cut
  const N = 46, pos = new Float32Array(N * 3).fill(-99), life = Array.from({ length: N }, () => ({ t: 0, v: new T.Vector3() })), eg = new T.BufferGeometry();
  eg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const embers = new T.Points(eg, new T.PointsMaterial({ color: '#FF6A1A', size: .075, transparent: true, opacity: .9 })); embers.frustumCulled = false; world.add(embers);

  let state = first, tiles = [], fx = 0, press = 0, spin = 0, px = 0, py = 0, narrow = false;
  const slots = words => { // lay fallen words out on the floor like a sentence
    const maxW = narrow ? 7.7 : 7.5; let x = 0, row = 0; const out = [];
    for (const w of words) { const tw = w.w; if (x && x + tw > maxW) { x = 0; row++; } out.push([x + tw / 2 - maxW / 2 + row * .55, row]); x += tw + .16; }
    return out;
  };
  const measure = document.createElement('canvas').getContext('2d');
  function tile(text, i) {
    measure.font = '100px Arial, Arimo, "Liberation Sans", sans-serif';
    const tw = Math.min(5.5, measure.measureText(text).width / 100 * .33 + .34), m = slab(tw, .56, .1, .13, tones[i % 4], .025);
    const l = label(tw, .56, 190, x => { x.translate(tw / 2, .39); x.scale(.01, .01); x.font = '33px Arial, Arimo, "Liberation Sans", sans-serif'; x.fillStyle = '#1a0dab'; x.textAlign = 'center'; x.fillText(text, 0, 0, tw * 100 - 20); }); l.userData.draw();
    l.position.z = m.userData.front + .004; m.add(l); world.add(m);
    return { text, w: tw, m, t: still.matches ? 9 : -i * .07, r: Math.sin(i * 7.3) * .16, k: 0 };
  }
  function set(s) {
    state = s; face.userData.draw(s);
    const next = []; s.lost.slice(0, 10).forEach((w, i) => { const old = tiles.find(t => t.text === w && !next.includes(t)); next.push(old || tile(w, i)); });
    tiles.filter(t => !next.includes(t)).forEach(t => { world.remove(t.m); t.m.geometry.dispose(); });
    tiles = next; place(); if (kick) kick();
  }
  function place() { slots(tiles).forEach(([x, row], i) => { tiles[i].x = x; tiles[i].z = 1 + row * 1.62; }); }

  const ray = new T.Raycaster(), at = new T.Vector2();
  canvas.addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); px = (e.clientX - b.left) / b.width * 2 - 1; py = (e.clientY - b.top) / b.height * 2 - 1; });
  canvas.addEventListener('click', e => { const b = canvas.getBoundingClientRect(); at.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(at, cam); if (ray.intersectObjects([card, fl], true).length) { press = 1; spin = Math.PI * 2; kick(); } });

  const kick = run(canvas, st, (w, h) => {
    narrow = w < 860; const tan = Math.tan(cam.fov * Math.PI / 360) * 2, view = narrow ? Math.max(8.7, 8.5 * w / h) : Math.max(15.2, 9 * w / h);
    cam.position.set(0, narrow ? 4.6 : 5.2, view / (tan * (w / h))); cam.lookAt(0, narrow ? .05 : .35, 0);
    world.position.x = narrow ? -.3 : view * .205; world.userData.y = narrow ? -.08 : -.24; place();
  }, (dt, now) => {
    const calm = still.matches, e = calm ? 1 : 1 - Math.pow(.002, dt);
    world.rotation.y += ((world.userData.y + (calm ? 0 : px * .09)) - world.rotation.y) * e; world.rotation.x += ((calm ? 0 : py * .035) - world.rotation.x) * e;
    press += (0 - press) * (calm ? 1 : Math.min(1, dt * 7)); spin += (0 - spin) * (calm ? 1 : Math.min(1, dt * 4));
    card.position.z = -press * .5; card.rotation.x = -press * .05;
    const target = -W / 2 + PAD + Math.min(state.px, LIM + 14) / 100; fx += (target - fx) * e;
    fl.position.set(fx + .02, rowY + .1 + (calm ? 0 : Math.sin(now * 1.7) * .035), card.userData.front + .22 - press * .45);
    fl.rotation.set(0, -.32 + spin + (calm ? 0 : px * .22), calm ? 0 : Math.sin(now * 1.3) * .03);
    for (const o of tiles) {
      o.t += dt / .95; const t = Math.max(0, Math.min(1, o.t)), y0 = rowY, y1 = FLOOR + .2;
      o.m.visible = o.t > 0; const drop = t < .62 ? 1 - (t / .62) ** 2 : .16 * Math.sin((t - .62) / .38 * Math.PI) * (1 - t) * 2;
      o.m.position.set(T.MathUtils.lerp(2.55, o.x, 1 - (1 - t) ** 2), y1 + (y0 - y1) * drop, T.MathUtils.lerp(card.userData.front + .15, o.z, t));
      o.m.rotation.set(T.MathUtils.lerp(0, -1.02, t) + Math.sin(t * Math.PI) * 1.1, 0, o.r * t + Math.sin(t * Math.PI) * .5);
    }
    const hot = !calm && state.lost.length, p = eg.attributes.position;
    for (let i = 0; i < N; i++) { const q = life[i]; q.t -= dt; if (q.t <= 0 && hot && Math.random() < .12) { q.t = .7 + Math.random() * .8; p.setXYZ(i, fx + .25 + Math.random() * .7, rowY - .3 - Math.random() * .5, card.userData.front + .45); q.v.set((Math.random() - .5) * .7, .9 + Math.random(), .3 * Math.random()); } else if (q.t <= 0) p.setY(i, -99); else p.setXYZ(i, p.getX(i) + q.v.x * dt, p.getY(i) + q.v.y * dt, p.getZ(i) + q.v.z * dt); }
    p.needsUpdate = true;
  });
  still.addEventListener('change', kick); set(first);
  return set;
}
