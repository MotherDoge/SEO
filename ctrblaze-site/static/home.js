// Works without WebGL: the status text and the plain preview carry the same information as the 3D scene.
const $ = i => document.getElementById(i), t = $('title'), KEY = 'ctrblaze-title', LIM = 580, start = t.defaultValue;
const cx = document.createElement('canvas').getContext('2d'), wide = s => { cx.font = '20px Arial, Arimo, "Liberation Sans", sans-serif'; return Math.round(cx.measureText(s).width); };
let paint = null, say = 0;
function read() {
  const words = t.value.trim().split(/\s+/).filter(Boolean), full = words.join(' '), px = wide(full), keep = [...words];
  if (px > LIM) while (keep.length > 1 && wide(keep.join(' ') + ' ...') > LIM) keep.pop();
  const lost = words.slice(keep.length);
  return { px, lost, shown: keep.join(' ') + (px > LIM ? ' ...' : ''), over: px > LIM };
}
function draw() {
  const s = read(), n = s.lost.length;
  $('flat').textContent = s.shown || 'Add a title';
  $('fit').textContent = !s.px ? 'Type a title to test it.' : s.over ? `${s.px - LIM} px too wide.` : `Fits, with ${LIM - s.px} px to spare.`;
  $('lost').textContent = !s.px ? '' : n ? `Google would likely cut ${n} ${n === 1 ? 'word' : 'words'}: ${s.lost.join(' ')}` : s.over ? 'One long word fills the whole line, so it may be cut mid-word.' : 'Every word shows.';
  $('swap').textContent = s.over ? 'Show one that fits' : 'Show one that\'s too long';
  $('meter').className = s.over ? 'over' : ''; $('meter').firstElementChild.style.width = Math.min(100, s.px / 11) + '%';
  clearTimeout(say); say = setTimeout(() => { $('live').textContent = $('fit').textContent + ' ' + $('lost').textContent; }, 700);
  t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px';
  paint?.(s);
}
try { const v = localStorage.getItem(KEY); if (v) t.value = v; } catch (e) {}
t.addEventListener('input', () => { draw(); try { localStorage.setItem(KEY, t.value); } catch (e) {} });
$('swap').addEventListener('click', () => { t.value = read().over ? 'Best Running Shoes for Flat Feet, Tested by Runners' : start; draw(); try { localStorage.removeItem(KEY); } catch (e) {} });
draw(); addEventListener('resize', () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; });

const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })();
if (gl && !navigator.connection?.saveData) {
  const soon = window.requestIdleCallback || (f => setTimeout(f, 200));
  soon(async () => { try { const { default: hero } = await import('./hero-scene.js'); paint = hero($('scene'), read()); document.documentElement.classList.add('gl'); } catch (e) { console.warn('3D scene off:', e); } });
  const io = new IntersectionObserver(async e => { if (!e[0].isIntersecting) return; io.disconnect(); try { const { default: blitz } = await import('./blitz-scene.js'); blitz($('keys')); $('keys').addEventListener('blitz', () => { $('hint').textContent = 'That\'s the spirit. Save it for the game.'; }); document.documentElement.classList.add('gl-keys'); } catch (x) { console.warn('3D keys off:', x); } }, { rootMargin: '300px' });
  io.observe($('search-blitz'));
}
