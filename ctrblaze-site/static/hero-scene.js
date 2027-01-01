// Home page hero: the client logos on 3D cards, with the logo flame as your pointer.
// Cards line up with the HTML logo grid underneath, so both versions share one layout.
import { T, C, still, slab, label, flame, stage, run } from './world.js';
const D = .2, UNIT = 100; // one world unit is 100 CSS pixels at the cards' depth

export default async function wall(canvas, list) {
  const items = await Promise.all([...list.children].map(async li => { const img = li.querySelector('img'); await img.decode(); return { li, img, bg: getComputedStyle(li).backgroundColor }; }));
  const st = stage(canvas, { fov: 26 }), { scene, cam } = st, world = new T.Group(); scene.add(world);
  const back = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShadowMaterial({ color: C.navy, opacity: .17 })); back.position.z = -.14; back.receiveShadow = true; world.add(back);
  st.sun.position.set(-3, 7, 14); st.sun.shadow.mapSize.set(2048, 2048);
  const fl = flame(.62); world.add(fl);
  let cards = [], W = 0, H = 0, mx = 0, my = 0, over = null, px = 0, py = 0, born = 0, kick = () => {};

  function build() {
    cards.forEach(o => { world.remove(o.m); o.m.geometry.dispose(); o.face.material.map.dispose(); });
    const c = canvas.getBoundingClientRect();
    cards = items.map(({ li, img, bg }, i) => {
      const b = li.getBoundingClientRect(), w = b.width / UNIT, h = b.height / UNIT, dark = bg !== 'rgb(255, 255, 255)', m = slab(w, h, .14, D, dark ? bg : C.white, .025);
      if (!dark) { m.material.emissive.set('#fff'); m.material.emissiveIntensity = .2; }
      const face = label(w - .04, h - .04, UNIT * Math.min(devicePixelRatio, 2) * 1.2, x => {
        const fw = w - .04, fh = h - .04; x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, fw, fh, .14); x.fill();
        const s = Math.min(fw * .74 / img.naturalWidth, fh * .62 / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
        x.imageSmoothingQuality = 'high'; x.drawImage(img, (fw - iw) / 2, (fh - ih) / 2, iw, ih);
      });
      face.userData.draw(); face.position.z = m.userData.front + .004; m.add(face); world.add(m);
      return { m, face, w, h, i, x: (b.left + b.width / 2 - c.left - W / 2) / UNIT, y: -(b.top + b.height / 2 - c.top - H / 2) / UNIT, z: 0, spin: 0, lift: 0, tx: 0, ty: 0, t: born ? 1 : -i * .09 };
    });
    if (!px) { mx = cards[0].x + cards[0].w * .36; my = cards[0].y - cards[0].h * .2; }
  }

  const ray = new T.Raycaster(), at = new T.Vector2();
  const aim = e => { const b = canvas.getBoundingClientRect(); px = (e.clientX - b.left) / b.width * 2 - 1; py = 1 - (e.clientY - b.top) / b.height * 2; mx = px * W / 2 / UNIT; my = py * H / 2 / UNIT; at.set(px, py); ray.setFromCamera(at, cam); const hit = ray.intersectObjects(cards.map(o => o.m), true)[0]; over = hit ? cards.find(o => o.m === hit.object || o.m === hit.object.parent) : null; kick(); };
  canvas.addEventListener('pointermove', aim);
  canvas.addEventListener('pointerleave', () => { over = null; kick(); });
  canvas.addEventListener('click', e => { aim(e); if (over && !still.matches) over.spin += Math.PI * 2; if (e.pointerType === 'touch') setTimeout(() => { over = null; }, 900); });

  kick = run(canvas, st, (w, h) => { W = w; H = h; cam.position.set(0, 0, h / UNIT / (2 * Math.tan(cam.fov * Math.PI / 360)) + D); cam.lookAt(0, 0, 0); build(); }, (dt, now) => {
    const calm = still.matches, e = calm ? 1 : 1 - Math.pow(.0015, dt);
    for (const o of cards) {
      o.t = calm ? 1 : Math.min(1, o.t + dt / .7); const k = Math.max(0, o.t), ease = 1 - (1 - k) ** 3, on = o === over;
      const near = calm || (!px && !py) ? 0 : Math.exp(-((o.x - mx) ** 2 + (o.y - my) ** 2) / 5);
      o.lift += ((on ? .42 : near * .14) - o.lift) * e;
      o.tx += ((on ? -(my - o.y) * .34 : 0) - o.tx) * e; o.ty += ((on ? (mx - o.x) * .34 : 0) - o.ty) * e;
      o.spin = calm ? 0 : o.spin * Math.pow(.02, dt); if (o.spin < .002) o.spin = 0;
      o.m.visible = k > 0; o.m.position.set(o.x, o.y + (1 - ease) * .9, o.lift + (1 - ease) * 2.4 + Math.abs(Math.sin(o.spin / 2)) * .9);
      o.m.rotation.set(o.tx + (1 - ease) * -.9, o.ty + o.spin, (1 - ease) * (o.i % 2 ? .25 : -.25));
    }
    born = 1;
    fl.position.x += (mx - fl.position.x) * e; fl.position.y += (my - fl.position.y) * e; fl.position.z += ((over ? 1.02 : .5) - fl.position.z) * e;
    fl.rotation.set(0, -.3 + (calm ? 0 : (mx - fl.position.x) * .5), calm ? 0 : (fl.position.x - mx) * .35);
  });
  still.addEventListener('change', () => kick());
}
