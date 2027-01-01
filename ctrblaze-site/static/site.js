// On every page: the menu, and the flame that follows your pointer.
const root = document.documentElement, btn = document.getElementById('mbtn'), menu = document.getElementById('menu');
const rest = () => [...document.body.children].filter(e => e !== menu && e !== btn && !e.contains(menu) && e.id !== 'flame' && e.id !== 'sparks');
const beside = () => [...(menu.parentElement === document.body ? [] : menu.parentElement.children)].filter(e => e !== menu && e !== btn);
function toggle(on) {
  if (on) { menu.hidden = false; menu.getBoundingClientRect(); } else setTimeout(() => { if (!root.classList.contains('open')) menu.hidden = true; }, 470);
  root.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); btn.firstElementChild.textContent = on ? 'Close' : 'Menu';
  [...rest(), ...beside()].forEach(e => { e.inert = on; });
}
btn.addEventListener('click', () => toggle(!root.classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) { toggle(false); btn.focus(); } });
menu.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });

if (root.classList.contains('can3d')) (window.requestIdleCallback || (f => setTimeout(f, 200)))(async () => { try { (await import('./cursor.js')).default(); } catch (e) { console.warn('Flame cursor off:', e); } });
