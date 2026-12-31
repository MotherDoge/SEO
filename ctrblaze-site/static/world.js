// Shared helpers for the 3D scenes. three.min.js is three r180, trimmed to what these files use.
import * as T from './three.min.js';
export { T };
export const C = { navy: '#022386', ice: '#C1D9F0', lemon: '#FDE9AC', pink: '#E8D1DF', peach: '#EFD1C4', white: '#FFFFFF' };
export const still = matchMedia('(prefers-reduced-motion:reduce)');

export function rect(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
export function slab(w, h, r, d, color, bevel = .03) {
  const g = new T.ExtrudeGeometry(rect(w - bevel * 2, h - bevel * 2, r), { depth: d, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10 });
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: .6 }));
  m.castShadow = m.receiveShadow = true; m.userData.front = d + bevel;
  return m;
}
// Draws with a canvas and lays the result on the front of a slab
export function label(w, h, scale, draw) {
  const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true }));
  m.userData.draw = a => { const x = c.getContext('2d'); x.setTransform(scale, 0, 0, scale, 0, 0); x.clearRect(0, 0, w, h); draw(x, a); t.needsUpdate = true; };
  return m;
}
// The logo flame, extruded. Its origin is the tip, so it works as a pointer.
export function flame(size) {
  const k = size / 100, s = new T.Shape(), P = (x, y) => [x * k, -y * k];
  s.moveTo(...P(3, 3));
  for (const b of [[38, 1, 79, 9, 95, 42], [99, 50, 98, 56, 96, 61], [91, 55, 85, 53, 79, 55], [86, 61, 89, 68, 88, 77], [81, 70, 74, 70, 68, 73], [61, 77, 57, 73, 51, 73], [46, 74, 46, 79, 50, 82], [55, 86, 58, 92, 56, 99], [24, 92, 4, 56, 3, 3]])
    s.bezierCurveTo(...P(b[0], b[1]), ...P(b[2], b[3]), ...P(b[4], b[5]));
  const g = new T.ExtrudeGeometry(s, { depth: size * .16, bevelSize: size * .025, bevelThickness: size * .04, bevelSegments: 5, curveSegments: 18 });
  const a = new T.Color('#FFA51F'), b = new T.Color('#FF4B1A'), c = new T.Color('#FF1467'), p = g.attributes.position, col = [], t = new T.Color();
  for (let i = 0; i < p.count; i++) { const v = Math.min(1, Math.max(0, (p.getX(i) + p.getY(i) + size) / (size * 1.75))); v < .5 ? t.lerpColors(a, b, v * 2) : t.lerpColors(b, c, v * 2 - 1); col.push(t.r, t.g, t.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const body = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, emissive: '#FF4B1A', emissiveIntensity: .16 })); body.castShadow = true;
  const q = new T.Shape(); [[23, 23], [60, 37], [46, 43], [60, 57], [53, 64], [39, 50], [34, 63]].forEach((v, i) => q[i ? 'lineTo' : 'moveTo'](...P(...v)));
  const arrow = new T.Mesh(new T.ExtrudeGeometry(q, { depth: size * .03, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }), new T.MeshStandardMaterial({ color: '#fff', roughness: .5, emissive: '#fff', emissiveIntensity: .25 }));
  arrow.position.z = size * .2;
  const o = new T.Group(); o.add(body, arrow); return o;
}
export function stage(canvas, { fov = 30 } = {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, .1, 80);
  scene.add(new T.HemisphereLight('#ffffff', '#c4d3ea', 1.75));
  const sun = new T.DirectionalLight('#fff3e0', 1.75); sun.position.set(-5, 9, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 34 }); sun.shadow.radius = 6; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  scene.add(sun);
  return { r, scene, cam, sun };
}
// Runs only while the canvas is on screen and the tab is visible
export function run(canvas, { r, scene, cam }, resize, tick) {
  let on = false, raf = 0, last = 0, W = 0, H = 0;
  const size = () => { const b = canvas.getBoundingClientRect(); if (!b.width || (b.width === W && b.height === H)) return; W = b.width; H = b.height; r.setPixelRatio(Math.min(devicePixelRatio, W < 700 ? 2 : 1.75)); r.setSize(W, H, false); cam.aspect = W / H; resize(W, H); cam.updateProjectionMatrix(); };
  const frame = now => { raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; size(); tick(dt, now / 1000); r.render(scene, cam); if (on && !still.matches) raf = requestAnimationFrame(frame); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver(e => { on = e[0].isIntersecting && !document.hidden; if (on) kick(); }); io.observe(canvas);
  document.addEventListener('visibilitychange', () => { const b = canvas.getBoundingClientRect(); on = !document.hidden && b.bottom > 0 && b.top < innerHeight; if (on) kick(); });
  const ro = new ResizeObserver(kick); ro.observe(canvas);
  return kick;
}
