// The introduction for people who are here for the first time: a page that one scrolls through, with one moving picture (intro_scene.js) behind it.
// It shows itself on a first visit only, never when the address opens a design, and always at #intro. Everything else goes on behind it: the configurator loads as usual.
//   Intro.open()    shows it (again)        Intro.close()   goes to the configurator
(function (root) {
'use strict';
const html = document.documentElement, SEEN = 'gfd-intro-seen', recall = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const keep = () => { try { localStorage.setItem(SEEN, '1'); } catch (_) { /* a browser that keeps nothing */ } };
const hash = () => location.hash, asked = () => /^#intro$/i.test(hash());
// a first visit: nothing kept from an earlier one, no design in the address, and not a page that a host has just refreshed with somebody's work in it
const hot = root.claude && root.claude.hot, fresh = () => !hash() && !recall(SEEN) && !recall('gfd-config-v1') && !(hot && hot.data && hot.data.state);
const mq = q => matchMedia(q), calm = mq('(prefers-reduced-motion: reduce)');

// ---------------------------------------------------------------- the words. [how many screens long, title, text, where in it the still picture is taken]
const STORY = [
  [1.7, 'Drawers for your Gridfinity bins', 'A cabinet you print at home. You choose the size, the drawers and the colors.', 0.2],
  [2.4, 'Drawers that open all the way', 'On sliders, you can reach the bins at the very back. Press the two orange levers and the whole drawer comes out.', 1.6],
  [3.3, 'It snaps together', 'No screws, no glue, no supports to cut away. The panels go on in any order, and the big parts have their names on them.', 2.27],
  [2.7, 'Lock it and take it with you', 'One small bar locks every drawer. The handle folds up to carry, and lies flat when you are done.', 3.57],
  [1.8, 'Stack them', 'Soft feet settle into the top of the cabinet below, so the stack stays put.', 4.6],
  [2.0, 'Thin drawers for pencils', 'Each one holds a single layer, so you see every color at once.', 5.36],
  [4.2, 'Your size, your colors', 'Small or big, in the colors you like, with your own words on the drawers.', 6.68],
  [4.8, 'Build a wall of drawers', 'Put cabinets side by side and on top of each other. The page shows you what fits, and small keys hold them together.', 7.88],
  [3.8, 'Plan the printing', 'Say which printers and spools you have. The page shares the parts between them and makes one file for each printer.', 8.7],
  [1.35, 'Now design your own', 'Change anything you like. Then get a file with all the parts, ready to print.', 9.2],
];
const WALL = 7, PLAN = 8;
const el = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(o)) if (k in e) e[k] = v; else e.setAttribute(k, v); e.append(...kids); return e; };
let box = null, bar = null, scene = null, canvas = null, raf = 0, T = 0, goal = 0, before = 0, born = 0, edges = [], says = [], isStill = false, slow = 0, ratio = 1, quiet = 0, words = null;

function build() {
  const start = () => el('button', { type: 'button', className: 'primary', textContent: 'Start designing', onclick: close });
  box = el('div', { id: 'intro', tabIndex: -1, role: 'region', 'aria-label': 'Introduction' });
  canvas = el('canvas', { id: 'in3-canvas', 'aria-hidden': 'true' });
  box.append(el('div', { id: 'in3-back' }), canvas);
  // beside the page that scrolls, not in it: on a phone a tap in a page that still glides only stops it
  bar = el('div', { id: 'in3-top' }, el('b', { textContent: 'GridfiniDrawer' }), start());
  STORY.forEach(([long, title, text], n) => {
    const say = el('div', {}, el(n ? 'h2' : 'h1', { textContent: title }), el('p', { textContent: text })), s = el('section', { className: 'in3' }, say); s.style.setProperty('--long', long);
    if (!n) say.append(el('div', { className: 'do' }, el('button', { type: 'button', innerHTML: 'Scroll to look inside<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v11M3.5 8.5 8 13l4.5-4.5"/></svg>', onclick: () => box.scrollTo({ top: edges[1] ? edges[1].from : box.clientHeight, behavior: calm.matches ? 'auto' : 'smooth' }) })));
    if (n === WALL) say.append(el('p', { className: 'in3-note', textContent: 'The keys and the narrower fronts are experimental: not test-printed yet.' }));
    if (n === STORY.length - 1) say.append(el('div', { className: 'do' }, start(), el('button', { type: 'button', textContent: 'Arrange several cabinets', onclick() { close(); if (root.UI) root.UI.show('Arrange'); } })));
    box.append(s);
  });
  says = [...box.querySelectorAll('.in3>div')];
}
// ---- the plan of the wall as bars: every plate of three printers in the color of its filament, over the days (made by the page's own planner: intro_build.mjs)
let plan = null;
function bars(data) {
  const say = says[PLAN]; if (plan || !say || !data || !data.wall) return; const { minutes, one, start, printers } = data.wall.plan, day = m => Math.floor((start + m) / 1440) + 1, pct = m => `${(100 * m / minutes).toFixed(2)}%`, at = (e, o) => { Object.assign(e.style, o); return e; };
  const rows = printers.map((p, i) => el('div', { className: 'in3-row' }, el('span', { textContent: `Printer ${i + 1}` }), el('div', {}, el('b', {}, ...p.plates.map(x => at(el('i'), { left: pct(x.start), width: `calc(${pct(x.end - x.start)} - 1px)`, background: root.Filaments.get(x.body).hex }))))));
  const days = el('div', { className: 'in3-row in3-days' }, el('span'), el('div', {}, ...Array.from({ length: day(minutes) }, (_, d) => at(el('span', { textContent: `Day ${d + 1}` }), { left: pct(Math.max(0, d * 1440 - start)) }))));
  plan = el('div', { className: 'in3-plan' }, el('div', { 'aria-hidden': 'true' }, ...rows, days), el('p', { textContent: `This wall is ${printers.reduce((a, p) => a + p.plates.length, 0)} plates. Three printers are done on day ${day(minutes)}, one printer alone on day ${day(one)}.` })); say.append(plan); filled(isStill ? 1 : 0);
}
const filled = f => { if (plan) plan.style.setProperty('--left', `${(100 - 100 * f).toFixed(2)}%`); };
// ---------------------------------------------------------------- open and close
const behind = () => [...document.querySelectorAll('body>header,body>main')], still = () => { if (box) for (const b of behind()) b.inert = true; };      // on a first visit they are not there yet
function open() {
  if (box) return; build(); html.classList.add('intro-on'); keep(); document.body.append(bar, box); still(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', still, { once: true }); if (calm.matches) stillPage(); else { measure(); words(); }
  box.focus({ preventScroll: true }); box.addEventListener('scroll', scrolled, { passive: true }); addEventListener('resize', resized); addEventListener('keydown', keys);
  // the picture needs what the configurator loads anyway (three.js, the filaments, the pieces of the first picture)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', picture, { once: true }); else picture();
}
function close() {
  if (!box) return; const b = box, top = bar; box = bar = null; cancelAnimationFrame(raf); raf = 0; removeEventListener('resize', resized); removeEventListener('keydown', keys);
  html.classList.remove('intro-on'); for (const x of behind()) x.inert = false; if (asked()) history.replaceState(null, '', location.pathname + location.search);
  b.classList.add('leaving'); top.classList.add('leaving'); const s = scene; scene = null; setTimeout(() => { b.remove(); top.remove(); plan = null; if (s) s.dispose(); }, calm.matches ? 0 : 520);
  const tab = document.querySelector('#tabs [aria-selected=true]'); if (tab) tab.focus({ preventScroll: true });
}

// Escape goes to the configurator. The page scrolls with the keys by itself while the keyboard is in it; from the button at the top, or from nowhere, they scroll it too
function keys(e) {
  if (!box || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return; if (e.key === 'Escape') { e.preventDefault(); close(); return; }
  if (box.contains(document.activeElement)) return; const h = box.clientHeight, on = document.activeElement !== document.body, by = { ArrowDown: 60, ArrowUp: -60, PageDown: 0.85 * h, PageUp: -0.85 * h, Home: -1e6, End: 1e6, ...(on ? {} : { ' ': (e.shiftKey ? -0.85 : 0.85) * h }) }[e.key];
  if (by) { e.preventDefault(); box.scrollBy({ top: by, behavior: calm.matches || e.repeat ? 'auto' : 'smooth' }); }
}

// ---------------------------------------------------------------- the picture
const script = src => new Promise((ok, no) => { const s = el('script', { src }); s.onload = ok; s.onerror = no; document.head.append(s); });
const gl = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'); if (g && g.getExtension('WEBGL_lose_context')) g.getExtension('WEBGL_lose_context').loseContext(); return !!g; } catch (_) { return false; } };
const dark = () => { const t = html.dataset.theme; return t ? t === 'dark' : mq('(prefers-color-scheme: dark)').matches; };
async function options() {
  if (!root.IntroScene) await script('intro_scene.js?v=af869c1');
  // the model's settings are read by the configurator; the introduction waits for them
  for (let i = 0; i < 600 && !(root.Render && root.Render.U); i++) await new Promise(r => setTimeout(r, 50));
  return { units: root.Render.U, light: () => !dark(), paints: root.IntroScene.PAINTS };
}
async function picture() {
  const mine = box; if (!mine) return; if (root.Experimental && !root.Experimental.is('join')) box.querySelector('.in3-note').remove();
  if (!root.THREE || !gl()) { stillPage(true); return; }
  try {
    const o = await options(); if (box !== mine) return; if (isStill) { await stills(o); return; }
    const s = root.IntroScene.make(canvas, o); await s.load(); if (box !== mine) { s.dispose(); return; }
    scene = s; root.IntroScene.now = s; bars(s.data); ratio = Math.min(devicePixelRatio || 1, 2); measure(); T = goal; born = 0; canvas.classList.add('on'); wake();
  } catch (e) { console.error(e); root.Intro.error = String(e && e.stack || e); if (box === mine) stillPage(true); }
}
function measure() {
  if (!box || isStill) return; const h = box.clientHeight, w = box.clientWidth; let y = 0;
  edges = [...box.querySelectorAll('.in3')].map(s => { const from = y, len = s.offsetHeight; y += len; return { from, len }; });
  if (scene) {
    const up = mq('(max-aspect-ratio:1/1)').matches, stage = document.getElementById('stage').getBoundingClientRect(), top = 61;
    const main = up ? { x: 0, y: top - 6, w, h: h * 0.61 - top + 8 } : { x: 0, y: top * 0.6, w: w * (w > 1100 ? 0.62 : 0.60), h: h - top * 0.6 };
    box.style.setProperty('--under', `${Math.round(stage.bottom + 26)}px`);
    scene.resize(w, h, ratio); scene.plan(root.IntroScene.SHOTS, { main, last: up || stage.right < w * 0.66 || w > 1100 ? { x: stage.x, y: stage.y, w: stage.width, h: stage.height } : main });      // (where the configurator's own picture would be under the words it stays beside them)
  }
  scrolled();
}
// another window: stay at the same place in the story
function resized() {
  if (isStill || !edges.length) return; const was = goal, len = edges.map(e => e.len).join(); measure();
  if (edges.map(e => e.len).join() !== len) { const i = Math.min(edges.length - 1, Math.floor(was)), e = edges[i]; box.scrollTop = e.from + (was - i) * e.len; scrolled(); }
  T = goal; wake();
}
// where in the story the page stands, and how clearly each text shows: words come when their scene is there and go before the next one moves in
function scrolled() {
  if (!box || isStill || !edges.length) return; const y = box.scrollTop; let i = 0; while (i < edges.length - 1 && y >= edges[i + 1].from) i++;
  goal = i + Math.min(1, (y - edges[i].from) / edges[i].len); words(); wake();
}
words = () => {
  const y = box.scrollTop, h = box.clientHeight, late = box.clientWidth > h ? 0.24 : 0.07;                 // (upright the words would rise into the picture: they go before that)
  says.forEach((d, i) => { const e = edges[i]; if (!e) return; const a = i ? (y - e.from + 0.22 * h) / (0.20 * h) : 1, b = i < edges.length - 1 ? (e.from + e.len - h - y + late * h) / (0.20 * h) : 1, o = Math.max(0, Math.min(1, a, b)); d.style.opacity = o; d.style.visibility = o < 0.01 ? 'hidden' : ''; });
};
function wake() { if (!raf && scene) { before = 0; raf = requestAnimationFrame(tick); } }
function tick(now) {
  raf = 0; if (!scene || !box) return; const dt = before ? Math.min(100, now - before) : 16; before = now; if (!born) born = now;
  T += (goal - T) * (1 - Math.exp(-dt / 95)); if (Math.abs(goal - T) < 0.00004) T = goal;
  const opening = Math.min(1, (now - born - 350) / 1900), o = opening <= 0 ? 0 : 1 - (1 - opening) ** 3 * (1 + 3 * opening * 0.6), busy = T !== goal || opening < 1;
  scene.draw(T, Math.max(0, Math.min(1, o))); filled(Math.max(0, Math.min(1, (T - PLAN - 0.14) / 0.52)));
  // too slow for this device: fewer points while it moves
  if (busy) { clearTimeout(quiet); quiet = 0; slow = slow * 0.92 + dt * 0.08; if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - 0.25); slow = 14; const r = T; measure(); T = r; } raf = requestAnimationFrame(tick); }
  // at rest: once more, finely
  else if (!quiet) quiet = setTimeout(() => { if (scene && !raf) scene.draw(T, 1, true); }, 140);
}

// ---------------------------------------------------------------- still pictures: for people who want less movement, and for browsers without 3D (those get pictures made beforehand)
function stillPage(ready) {
  isStill = true; box.classList.add('still'); bar.classList.add('still'); canvas.remove(); for (const d of says) { d.style.opacity = d.style.visibility = ''; }
  [...box.querySelectorAll('.in3')].forEach((s, n) => { if (!s.querySelector('img')) s.append(el('img', { alt: '', loading: 'lazy', ...(ready ? { src: `intro_${n + 1}.webp` } : {}) })); else if (ready) s.querySelector('img').src = `intro_${n + 1}.webp`; });
}
async function stills(o) {
  const c = document.createElement('canvas'), s = root.IntroScene.make(c, { ...o, still: true }), mine = box; await s.load(); if (box !== mine) { s.dispose(); return; } bars(s.data);
  const w = 1120, h = 840; s.resize(w, h, 1); s.plan(root.IntroScene.SHOTS, { main: { x: 0, y: 0, w, h }, last: { x: 0, y: 0, w, h } });
  for (const [n, img] of [...box.querySelectorAll('.in3 img')].entries()) { if (box !== mine) break; s.draw(STORY[n][3], 1); const b = await new Promise(r => c.toBlob(r, 'image/png')); img.src = URL.createObjectURL(b); await new Promise(r => setTimeout(r)); }
  s.dispose();
}

root.Intro = { open, close, get state() { return { open: !!box, still: isStill, T, goal, ratio, slow, ready: !!scene }; } };
addEventListener('hashchange', () => { if (asked()) open(); else if (box && hash()) close(); });
if (asked() || fresh()) open();
})(window);
