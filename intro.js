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

// ---------------------------------------------------------------- the words. One part for each act of the picture (intro_scene.js), in the same order: what it is, what goes in, whose it is, how it gets there
// [act, how many screens long, name on the button that leads here, title, text, { stop: how far into the act the button goes (the still picture is taken there too, or at still), open: a design of intro_designs.js, new: what in it is experimental (experimental.js), and in which words }]
const STORY = [
  ['pencils', 2.2, 'Start', 'Every\u00a0little thing gets its\u00a0drawer.', 'Storage for your things. You design it here, in your size and your colors, and print it at home.', { stop: 0.3, open: 'pencils' }],
  ['thin', 4.6, 'Slim drawers', 'As slim as a\u00a0pencil.', 'The handle folds out of the front. The drawer stops before it falls out. Squeeze both sides, and it comes off.', { stop: 0.8, still: 0.82, open: 'pencils', new: ['thin_fold', 'the folding handle'] }],
  ['open', 5.6, 'Sliders', 'It opens all the\u00a0way.', 'You reach the very back. Press both orange levers down, and the drawer comes off. Push it back on, and it clicks.', { stop: 0.84, still: 0.45, open: 'first' }],
  ['size', 3.4, 'Any size', 'As big as your\u00a0space.', 'A small box or a wide cabinet: change width, depth and drawers until it fits. The page shows the size in millimeters.', { stop: 0.78, open: 'shelf' }],
  ['bottoms', 3.8, 'What goes in', 'Made for what goes\u00a0in.', 'Bins for batteries, tape or cards, with their names in color. Or lanes, compartments, a flat floor. Any Gridfinity bin fits, too.', { stop: 0.8, open: 'bottoms', new: ['bins', 'the bins, lanes and compartments'] }],
  ['shop', 3.6, 'A workshop', 'Every screw in its\u00a0place.', 'One look into the drawer, and you see what you have.', { stop: 0.8, open: 'shop', new: ['bins', 'the bins'] }],
  ['craft', 3.4, 'Beads', 'Nothing rolls\u00a0away.', 'In low drawers the one above is the lid. Beads and buttons stay in their compartments.', { stop: 0.8, still: 0.3, open: 'craft' }],
  ['kitchen', 3.4, 'Your drawers', 'You have a\u00a0drawer\u00a0already?', 'Then print only the bins for it. Type in how big it is inside, and pick what goes in.', { stop: 0.8, open: 'kitchen', new: ['bins', 'the bins'] }],
  ['cover', 4.4, 'A cover', 'A cover that rolls\u00a0away.', 'Open, it lies under the drawer. Pull it shut until it clicks, fold the handle out, and the drawer is a case.', { stop: 0.82, still: 0.3, open: 'cover', new: ['sliding_cover', 'the cover'] }],
  ['carry', 4.4, 'Carry it', 'Lock it. Take it with\u00a0you.', 'One slide of the orange bar locks every drawer. The handle folds up, and off you go.', { stop: 0.9, still: 0.36, open: 'carry', new: ['spring_lock', 'the lock at this width'] }],
  ['look', 3.6, 'Your colors', 'Your colors, your\u00a0words.', 'Every part in the color you like, down to a single drawer. Your own words on the labels.', { stop: 0.7, open: 'first' }],
  ['wall', 3.7, 'A whole wall', 'Start small. Add\u00a0to it.', 'Cabinets stand on each other and side by side. Small keys hold them together.', { stop: 0.9, open: 'wall', new: ['join', 'the keys'] }],
  ['print', 3.2, 'Print it', 'One file, ready to\u00a0print.', 'For your printer, or shared out over several. Every plate is laid out for you.', { stop: 0.74 }],
  ['build', 4.4, 'Put together', 'No screws. No\u00a0glue.', 'Each part holds the one before it. Your hands are all you need. Pictures show every step, for exactly your design.', { stop: 0.90, still: 0.715, new: ['solid_joints', 'the new joints'] }],
  ['end', 1.35, 'Your turn', 'What will be in\u00a0yours?', 'It is free, and it all happens in your browser. Your design fits in a link: send it to a friend, or keep it for later.', { stop: 0.2 }],
];
const at = k => STORY.findIndex(s => s[0] === k), PLAN = at('print'), CHAPTERS = [['The drawers', 0], ['Your things', at('bottoms')], ['Your way', at('look')]], LONG = { open: 12000, build: 10000, carry: 10000, thin: 9000 };
// The page's time and the story's, both: part + how far through it. In the last screen of a part its words leave and the next ones come, so by then the story there is told
const TOLD = 0.84, knee = n => n === STORY.length - 1 ? [0.2, 0.2] : [(STORY[n][1] - 1) / STORY[n][1], TOLD], bend = (t, a) => { const n = Math.max(0, Math.min(STORY.length - 1, Math.floor(t))), f = t - n, k = knee(n), p = k[a], q = k[1 - a]; return n + (f < p ? f / p * q : q + (f - p) / (1 - p) * (1 - q)); }, told = t => bend(t, 0), paged = t => bend(t, 1);
const stopOf = n => paged(n + STORY[n][5].stop) - n;
// the ways on. The configurator has a first step for each (home.js: gfdStart)
const go = (way, says) => { close(); const wait = i => typeof root.gfdStart === 'function' ? root.gfdStart(way, says) : i < 300 && setTimeout(wait, 50, i + 1); wait(0); };
const el = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(o)) if (k in e) e[k] = v; else e.setAttribute(k, v); e.append(...kids); return e; };
let box = null, bar = null, foot = null, next = null, take = null, chapters = [], glide = 0, aim = 0, scene = null, canvas = null, over = null, raf = 0, T = 0, goal = 0, before = 0, born = 0, edges = [], says = [], isStill = false, slow = 0, ratio = 1, quiet = 0, words = null;

const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v11M3.5 8.5 8 13l4.5-4.5"/></svg>';
function build() {
  const skip = el('button', { type: 'button', textContent: 'Skip', title: 'Go to the configurator', onclick: close });
  box = el('div', { id: 'intro', tabIndex: -1, role: 'region', 'aria-label': 'Introduction' });
  canvas = el('canvas', { id: 'in3-canvas', 'aria-hidden': 'true' }); over = el('canvas', { id: 'in3-over', 'aria-hidden': 'true' });
  box.append(el('div', { id: 'in3-back' }), canvas, over);
  // beside the page that scrolls, not in it: on a phone a tap in a page that still glides only stops it
  bar = el('div', { id: 'in3-top' }, el('b', { textContent: 'GridfiniDrawer' }), chapters = el('nav', { 'aria-label': 'Chapters' }, ...CHAPTERS.map(([name, n]) => el('button', { type: 'button', onclick: () => play(n) }, el('span', { textContent: name }), el('i')))), skip);
  // the way on: a button that plays the next part of the story. On the first screen it also says that one can scroll
  next = el('button', { type: 'button', id: 'in3-next', className: 'primary', onclick: () => play(here() + 1) }, el('span'), el('em', { innerHTML: ARROW })); chapters = [...chapters.children];
  // the design in the picture, to open it: beside the way on, so that it is always at the same place
  take = el('button', { type: 'button', id: 'in3-take', textContent: 'Open this one', onclick: () => { const d = STORY[here()][5].open; if (d) go('open', root.IntroDesigns[d]); } }); foot = el('div', { id: 'in3-foot' }, take, next);
  STORY.forEach(([, long, , title, text, more], n) => {
    const say = el('div', {}, el(n ? 'h2' : 'h1', { textContent: title }), el('p', { textContent: text })), s = el('section', { className: 'in3' }, say); s.style.setProperty('--long', long);
    if (more.new) say.append(el('p', { className: 'in3-note', 'data-what': more.new[0] }, el('small', { className: 'xp', textContent: 'Experimental' }), ` ${more.new[1]}`));
    if (n === STORY.length - 1) say.append(el('div', { className: 'do' }, el('button', { type: 'button', className: 'primary', textContent: 'Design your own', onclick: () => go('design') }), el('button', { type: 'button', textContent: 'See examples', onclick: () => go('examples') })));
    box.append(s);
  });
  says = [...box.querySelectorAll('.in3>div')];
}
// ---- the way through the story: where a part stands best, and the way there as if somebody scrolled at an easy pace
const here = () => { if (!box) return 0; if (!isStill) return Math.min(STORY.length - 1, Math.floor(goal + 0.0001)); const y = box.scrollTop + 0.45 * box.clientHeight; let i = 0; [...box.querySelectorAll('.in3')].forEach((s, n) => { if (s.offsetTop <= y) i = n; }); return i; };
let to = 0; const hasty = () => { stop(); box.scrollTop = to; };      // (for the tests: there at once)
function stop() { if (glide) cancelAnimationFrame(glide); glide = 0; }
function play(n) {
  if (!box) return; stop(); const last = STORY.length - 1; n = Math.max(0, Math.min(last, n)); const s = box.querySelectorAll('.in3')[n], most = box.scrollHeight - box.clientHeight;
  if (isStill) { box.scrollTo({ top: s.offsetTop, behavior: calm.matches ? 'auto' : 'smooth' }); return; }
  if (!edges.length) return; aim = n; const e = edges[n], from = box.scrollTop; to = Math.min(most, n ? e.from + stopOf(n) * e.len : 0); const long = Math.max(900, Math.min(LONG[STORY[n][0]] || 7000, Math.abs(to - from) / box.clientHeight * (LONG[STORY[n][0]] ? 1900 : 1400))); let t0 = 0;
  const step = now => { if (!box) return; if (!t0) t0 = now; const t = Math.min(1, (now - t0) / long), k = 0.12, f = t < k ? t * t / (2 * k * (1 - k)) : t > 1 - k ? 1 - (1 - t) ** 2 / (2 * k * (1 - k)) : (t - k / 2) / (1 - k); box.scrollTop = from + (to - from) * f; glide = t < 1 ? requestAnimationFrame(step) : 0; };
  glide = requestAnimationFrame(step);
}
// what the button at the bottom says, and how far each chapter has been seen
function guide() {
  if (!next || !box) return; const i = here(), last = STORY.length - 1, at = isStill ? i + 0.5 : goal, first = isStill ? !i && box.scrollTop < 40 : goal < 0.12, say = first ? 'Scroll down to begin' : i < last ? `Next: ${STORY[i + 1][2]}` : ''; next.classList.toggle('first', first); next.classList.toggle('gone', i >= last); take.classList.toggle('gone', first || !STORY[i][5].open);
  if (next.firstChild.textContent !== say && say) next.firstChild.textContent = say;
  chapters.forEach((c, n) => { const a = CHAPTERS[n][1], b = n < CHAPTERS.length - 1 ? CHAPTERS[n + 1][1] : last + 0.2, f = Math.max(0, Math.min(1, (at - a) / (b - a))); c.style.setProperty('--seen', f.toFixed(4)); if (at >= a && (at < b || n === CHAPTERS.length - 1)) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current'); });
}
// ---- the plan of the wall as bars: every plate of three printers in the color of its filament, over the days (made by the page's own planner: intro_build.mjs)
let plan = null;
function bars(data) {
  const say = says[PLAN]; if (plan || !say || !data || !data.wall) return; const { minutes, one, start, printers } = data.wall.plan, day = m => Math.floor((start + m) / 1440) + 1, pct = m => `${(100 * m / minutes).toFixed(2)}%`, at = (e, o) => { Object.assign(e.style, o); return e; };
  const rows = printers.map((p, i) => el('div', { className: 'in3-row' }, el('span', { textContent: `Printer ${i + 1}` }), el('div', {}, el('b', {}, ...p.plates.map(x => at(el('i'), { left: pct(x.start), width: `calc(${pct(x.end - x.start)} - 1px)`, background: root.Filaments.get(x.body).hex }))))));
  const days = el('div', { className: 'in3-row in3-days' }, el('span'), el('div', {}, ...Array.from({ length: day(minutes) }, (_, d) => at(el('span', { textContent: `Day ${d + 1}` }), { left: pct(Math.max(0, d * 1440 - start)) }))));
  plan = el('div', { className: 'in3-plan' }, el('div', { 'aria-hidden': 'true' }, ...rows, days), el('p', { textContent: `The whole wall: ${printers.reduce((a, p) => a + p.plates.length, 0)} plates, done on day ${day(minutes)}. One printer: day ${day(one)}.` })); say.append(plan); filled(isStill ? 1 : 0);
}
const filled = f => { if (plan) plan.style.setProperty('--left', `${(100 - 100 * f).toFixed(2)}%`); };
// ---------------------------------------------------------------- open and close
const behind = () => [...document.querySelectorAll('body>header,body>main')], still = () => { if (box) for (const b of behind()) b.inert = true; };      // on a first visit they are not there yet
function open() {
  if (box) return; build(); html.classList.add('intro-on'); keep(); document.body.append(bar, box, foot); still(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', still, { once: true }); if (calm.matches) stillPage(); else { measure(); words(); } guide();
  box.focus({ preventScroll: true }); box.addEventListener('scroll', scrolled, { passive: true }); for (const k of ['wheel', 'touchstart', 'pointerdown']) box.addEventListener(k, stop, { passive: true }); addEventListener('resize', resized); addEventListener('keydown', keys);
  // the picture needs what the configurator loads anyway (three.js, the filaments, the pieces of the first picture)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', picture, { once: true }); else picture();
}
function close() {
  if (!box) return; if (step) { step = false; const { intro: _, ...s } = history.state || {}; history.replaceState(s, ''); }      // (what is left is a step to the same page: ui.js goes over it)
  const b = box, top = bar, end = foot; stop(); box = bar = foot = next = take = null; cancelAnimationFrame(raf); raf = 0; removeEventListener('resize', resized); removeEventListener('keydown', keys);
  html.classList.remove('intro-on'); for (const x of behind()) x.inert = false; if (asked()) history.replaceState(null, '', location.pathname + location.search);
  b.classList.add('leaving'); top.classList.add('leaving'); end.classList.add('leaving'); const s = scene; scene = null; setTimeout(() => { b.remove(); top.remove(); end.remove(); plan = null; if (s) s.dispose(); }, calm.matches ? 0 : 520);
  const tab = document.querySelector('#tabs [aria-current]'); if (tab) tab.focus({ preventScroll: true });
}

// Escape goes to the configurator. The page scrolls with the keys by itself while the keyboard is in it; from the button at the top, or from nowhere, they scroll it too
function keys(e) {
  if (!box || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return; if (e.key === 'Escape') { e.preventDefault(); close(); return; }
  if (/^(Arrow|Page|Home|End)| /.test(e.key)) stop(); if (box.contains(document.activeElement)) return; const h = box.clientHeight, on = document.activeElement !== document.body, by = { ArrowDown: 60, ArrowUp: -60, PageDown: 0.85 * h, PageUp: -0.85 * h, Home: -1e6, End: 1e6, ...(on ? {} : { ' ': (e.shiftKey ? -0.85 : 0.85) * h }) }[e.key];
  if (by) { e.preventDefault(); box.scrollBy({ top: by, behavior: calm.matches || e.repeat ? 'auto' : 'smooth' }); }
}

// ---------------------------------------------------------------- the picture
const script = src => new Promise((ok, no) => { const s = el('script', { src }); s.onload = ok; s.onerror = no; document.head.append(s); });
const gl = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'); if (g && g.getExtension('WEBGL_lose_context')) g.getExtension('WEBGL_lose_context').loseContext(); return !!g; } catch (_) { return false; } };
const dark = () => { const t = html.dataset.theme; return t ? t === 'dark' : mq('(prefers-color-scheme: dark)').matches; };
async function options() {
  if (!root.IntroScene) await script('intro_scene.js?v=e1d0bd8');
  // the model's settings are read by the configurator; the introduction waits for them
  for (let i = 0; i < 600 && !(root.Render && root.Render.U); i++) await new Promise(r => setTimeout(r, 50));
  return { units: root.Render.U, light: () => !dark(), paints: root.IntroScene.PAINTS, told, paged };
}
async function picture() {
  const mine = box; if (!mine) return; if (root.Experimental) for (const p of box.querySelectorAll('.in3-note')) if (p.dataset.what && !root.Experimental.is(p.dataset.what)) p.remove();
  if (!root.THREE || !gl()) { stillPage(true); return; }
  try {
    const o = await options(); if (box !== mine) return; if (isStill) { await stills(o); return; }
    const s = root.IntroScene.make(canvas, o); await s.load(); if (box !== mine) { s.dispose(); return; }
    scene = s; root.IntroScene.now = s; ratio = Math.min(devicePixelRatio || 1, 2); measure(); T = goal; born = 0; canvas.classList.add('on'); wake(); s.loadMore(() => wake()).then(() => { if (box === mine) { bars(s.data); wake(); } }).catch(e => { if (box === mine) throw e; });
  } catch (e) { console.error(e); root.Intro.error = String(e && e.stack || e); if (box === mine) stillPage(true); }
}
function measure() {
  if (!box || isStill) return; const h = box.clientHeight, w = box.clientWidth; let y = 0;
  edges = [...box.querySelectorAll('.in3')].map(s => { const from = y, len = s.offsetHeight; y += len; return { from, len }; });
  if (scene) {
    const up = mq('(max-aspect-ratio:1/1)').matches, stage = (b => { const was = b.dataset.pane; b.dataset.pane = 'Item'; const r = document.getElementById('stage').getBoundingClientRect(); b.dataset.pane = was; return r; })(document.body), top = 61;      // (the picture as it stands in Design, where the introduction leads to)
    const main = up ? { x: 0, y: top - 6, w, h: h * (h < 640 ? 0.51 : 0.57) - top + 8 } : { x: 0, y: top * 0.6, w: w * (w > 1100 ? 0.62 : 0.60), h: h - top * 0.6 - 50 };
    box.style.setProperty('--under', `${Math.round(stage.bottom + 26)}px`);
    over.width = w * ratio; over.height = h * ratio; scene.resize(w, h, ratio); scene.plan(root.IntroScene.SHOTS, { main, last: up || stage.right < w * 0.64 ? { x: stage.x, y: stage.y, w: stage.width, h: stage.height } : main });      // (where the configurator's own picture would be under the words it stays beside them)
  }
  scrolled();
}
// another window: stay at the same place in the story. (The page behind may take a moment to find its new shape, and the last picture stands where its own does: once more then)
let settle = 0; function resized(again) {
  if (again !== true) { clearTimeout(settle); settle = setTimeout(resized, 450, true); }
  if (isStill || !edges.length) return; const was = goal, len = edges.map(e => e.len).join(); measure();
  if (edges.map(e => e.len).join() !== len) { const i = Math.min(edges.length - 1, Math.floor(was)), e = edges[i]; box.scrollTop = e.from + (was - i) * e.len; scrolled(); if (glide) play(aim); }      // (a phone that is turned while the story plays: on to the same place, which is somewhere else now)
  T = goal; wake();
}
// where in the story the page stands, and how clearly each text shows: words come when their scene is there and go before the next one moves in
function scrolled() {
  if (box && isStill) guide(); if (!box || isStill || !edges.length) return; const y = box.scrollTop; let i = 0; while (i < edges.length - 1 && y >= edges[i + 1].from) i++;
  goal = i + Math.min(1, (y - edges[i].from) / edges[i].len); words(); guide(); wake();
}
words = () => {
  const y = box.scrollTop, h = box.clientHeight, late = box.clientWidth > h ? 0.24 : 0.07;                 // (upright the words would rise into the picture: they go before that)
  says.forEach((d, i) => { const e = edges[i]; if (!e) return; const a = i ? (y - e.from + 0.12 * h) / (0.20 * h) : 1, b = i < edges.length - 1 ? (e.from + e.len - h - y + late * h) / (0.20 * h) : 1, o = Math.max(0, Math.min(1, a, b)); d.style.opacity = o; d.style.visibility = o < 0.01 ? 'hidden' : ''; });
};
function wake() { if (!raf && scene) { before = 0; raf = requestAnimationFrame(tick); } }
function tick(now) {
  raf = 0; if (!scene || !box) return; const dt = before ? Math.min(100, now - before) : 16; before = now; if (!born) born = now;
  T += (goal - T) * (1 - Math.exp(-dt / 95)); if (Math.abs(goal - T) < 0.00004) T = goal;
  const opening = Math.max(0, Math.min(1, (now - born - 200) / 2600)), busy = T !== goal || opening < 1;
  scene.draw(T, opening, false, over); filled(Math.max(0, Math.min(1, (told(T) - PLAN - 0.12) / 0.6)));
  // too slow for this device: fewer points while it moves
  if (busy) { clearTimeout(quiet); quiet = 0; slow = slow * 0.92 + dt * 0.08; if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - 0.25); slow = 14; const r = T; measure(); T = r; } raf = requestAnimationFrame(tick); }
  // at rest: once more, finely
  else if (!quiet) quiet = setTimeout(() => { if (scene && !raf) scene.draw(T, 1, true, over); }, 140);
}

// ---------------------------------------------------------------- still pictures: for people who want less movement, and for browsers without 3D (those get pictures made beforehand)
function stillPage(ready) {
  isStill = true; box.classList.add('still'); bar.classList.add('still'); canvas.remove(); over.remove(); for (const d of says) { d.style.opacity = d.style.visibility = ''; }
  [...box.querySelectorAll('.in3')].forEach((s, n) => { if (!s.querySelector('img')) s.append(el('img', { alt: '', loading: 'lazy', ...(ready ? { src: `intro_${n + 1}.webp` } : {}) })); else if (ready) s.querySelector('img').src = `intro_${n + 1}.webp`; });
}
async function stills(o) {
  const c = document.createElement('canvas'), s = root.IntroScene.make(c, { ...o, still: true }), mine = box; await s.load(); await s.loadMore(); if (box !== mine) { s.dispose(); return; } bars(s.data);
  const w = 1120, h = 840, lens = document.createElement('canvas'), sum = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d'); s.resize(w, h, 1); s.plan(root.IntroScene.SHOTS, { main: { x: 0, y: 0, w, h }, last: { x: 0, y: 0, w, h } });
  for (const [n, img] of [...box.querySelectorAll('.in3 img')].entries()) { if (box !== mine) break; lens.width = w; lens.height = h; s.draw(paged(n + (STORY[n][5].still || STORY[n][5].stop)), 1, true, lens); sum.globalCompositeOperation = 'copy'; sum.drawImage(c, 0, 0); sum.globalCompositeOperation = 'source-over'; sum.drawImage(lens, 0, 0); const b = await new Promise(r => sum.canvas.toBlob(r, 'image/png')); img.src = URL.createObjectURL(b); await new Promise(r => setTimeout(r)); }
  s.dispose();
}

// from inside the page: the phone's Back leads back there (ui.js), and not away from the page
let step = false; const again = () => { if (box) return; open(); try { history.pushState({ ...(history.state || {}), intro: 1 }, ''); step = true; } catch (_) { /* a frame that keeps no history */ } };
const back = () => { if (!box || !step) return false; step = false; close(); return true; };
root.Intro = { open: again, back, close, play, hurry: () => { if (glide) hasty(); }, STORY, get state() { return { open: !!box, still: isStill, T, goal, ratio, slow, ready: !!scene }; } };
addEventListener('hashchange', () => { if (asked()) open(); else if (box && hash()) close(); });
if (asked() || fresh() && !/[?&]measure\b/.test(location.search)) open();
})(window);
