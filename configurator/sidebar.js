// The list of the project comes from the left: one button for it is always in sight.
//   wide (iPad, computer): the list stands beside the picture; the button with three lines at the top left folds it away and brings it back.
//   phone: My project in the bar at the bottom; it slides in over the page and keeps its place. A choice closes it. Beside it, a swipe to the left, Back, Escape or a tap on a thing closes it. The keyboard and the screen reader stay inside while it is open.
//   Sidebar.open(by), close(), form(wide), shown
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, side = $('side'), dim = $('sideback'), burger = $('burger'), tab = $('t-list'), main = document.querySelector('main'), FOLD = 'gfd-list-folded', still = matchMedia('(prefers-reduced-motion: reduce)');
let wide = true, shown = false, by = null, marked = false, folded = (() => { try { return localStorage.getItem(FOLD) === '1'; } catch (_) { return false; } })();
const others = () => [document.querySelector('header'), ...[...main.children].filter(e => e !== side && e !== dim && e.id !== 'wsmenu')], say = $('dsay'), home = document.createComment('dsay');
function state() { burger.setAttribute('aria-expanded', String(!folded)); tab.setAttribute('aria-expanded', String(shown)); burger.setAttribute('aria-label', folded ? 'Show the list of your project' : 'Hide the list of your project'); burger.title = burger.getAttribute('aria-label'); document.body.classList.toggle('foldleft', wide && folded); }
function form(v) { if (shown) close(true); wide = v; side.classList.toggle('slides', !v); if (v) { for (const a of ['role', 'aria-modal']) side.removeAttribute(a); side.inert = false; } else { side.setAttribute('role', 'dialog'); side.inert = true; } state(); }
function open(from) {
  if (wide) { if (folded) burger.click(); Tree.focus(); return; } if (shown) return; shown = true; by = from && from.isConnected ? from : tab; side.inert = false; side.setAttribute('aria-modal', 'true'); dim.hidden = false; void side.offsetWidth; document.body.classList.add('sideopen'); for (const e of others()) e.inert = true;
  $('dsay').replaceWith(home); side.append(say); state(); Tree.near(); Tree.focus();
  try { history.pushState({ ...(history.state || {}), side: 1 }, ''); marked = true; } catch (_) { marked = false; }
}
// back: the browser went back already
function close(back) {
  if (!shown) return; shown = false; document.body.classList.remove('sideopen'); side.style.transform = dim.style.opacity = ''; side.inert = true; side.removeAttribute('aria-modal'); for (const e of others()) e.inert = false; home.replaceWith(say); state();
  if (marked && !back) try { const { side: _, ...s } = history.state || {}; history.replaceState(s, ''); } catch (_) { /* a frame that keeps no history */ } marked = false;      // (what is left is a step to the same page: ui.js goes over it)
  setTimeout(() => { if (!shown) dim.hidden = true; }, still.matches ? 0 : 240); if (by && by.isConnected && (document.activeElement === document.body || side.contains(document.activeElement) || !document.activeElement)) by.focus({ preventScroll: true, focusVisible: false }); by = null;
}
G.hooks.back = () => { if (!shown) return false; close(true); return true; };      // (the browser's Back, ui.js)
burger.addEventListener('click', () => { folded = !folded; G.store(FOLD, folded ? '1' : ''); state(); });
tab.addEventListener('click', () => open(tab)); $('sideclose').addEventListener('click', () => close()); dim.addEventListener('click', () => close());
side.addEventListener('click', e => { const b = e.target.closest('[data-go],[data-report]'); if (!b) return; const to = b.dataset.go; close(); if (to === 'How') $('howtoopen').click(); else if (to === 'Broke') InstructionsView.repair(); else if (to === 'Intro') Intro.open(); else if (to) { UI.show(to); const h = document.querySelector(`#pane-${to} h2`); if (h) { h.tabIndex = -1; UI.focusOn(h); } } }, true);
side.addEventListener('keydown', e => {
  if (!shown) return; if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); close(); return; } if (e.key !== 'Tab') return;
  const l = [...side.querySelectorAll('button,[tabindex="0"],input')].filter(x => x.offsetParent && x.tabIndex >= 0 && !x.disabled), i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1 || i < 0) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); }
});
// a swipe to the left takes it along. Up and down stays scrolling
{
  let x0 = 0, y0 = 0, way = '', dx = 0, t0 = 0; const w = () => side.offsetWidth;
  addEventListener('touchstart', e => { way = !shown || e.touches.length > 1 || document.body.classList.contains('dragging') || e.target.closest('.tgrip,input') ? 'no' : ''; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; t0 = Date.now(); }, { passive: true });
  addEventListener('touchmove', e => {
    if (!way && document.body.classList.contains('dragging')) way = 'no'; if (way === 'no') return; const x = e.touches[0].clientX - x0, y = e.touches[0].clientY - y0; if (!way) { if (Math.hypot(x, y) < 9) return; way = Math.abs(x) > Math.abs(y) * 1.2 && x < 0 ? 'left' : 'no'; if (way === 'no') return; side.classList.add('held'); }
    if (e.cancelable) e.preventDefault(); dx = Math.min(0, x); side.style.transform = `translateX(${dx}px)`; dim.style.opacity = String(Math.max(0, 1 + dx / w()));
  }, { passive: false });
  const end = () => { if (way !== 'left') return; way = 'no'; side.classList.remove('held'); if (dx < -w() * 0.35 || dx < -40 && Date.now() - t0 < 300) close(); else side.style.transform = dim.style.opacity = ''; }; addEventListener('touchend', end); addEventListener('touchcancel', end);
}
window.Sidebar = { open, close, form, get shown() { return shown; } };
}
