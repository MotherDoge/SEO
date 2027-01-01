// Adds the 3D scenes. Without them the page is complete: the logos are a plain grid.
const $ = i => document.getElementById(i), root = document.documentElement;
if (root.classList.contains('can3d')) {
  const soon = window.requestIdleCallback || (f => setTimeout(f, 200));
  soon(async () => { try { const { default: wall } = await import('./hero-scene.js'); await wall($('scene'), document.querySelector('.logos')); root.classList.add('gl'); } catch (e) { root.classList.remove('can3d', 'gl'); console.warn('3D scene off:', e); } });
  const io = new IntersectionObserver(async e => { if (!e[0].isIntersecting) return; io.disconnect(); try { const { default: blitz } = await import('./blitz-scene.js'); blitz($('keys')); $('keys').addEventListener('blitz', () => { $('hint').textContent = 'That\'s the spirit. Save it for the game.'; }); root.classList.add('gl-keys'); } catch (x) { console.warn('3D keys off:', x); } }, { rootMargin: '300px' });
  io.observe($('search-blitz'));
}
