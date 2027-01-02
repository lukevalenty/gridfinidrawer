// Themes on a design: which one it has, which colors its parts get from it, and what is drawn where. The drawings are the library's (themes/, loaded when first needed); how somebody looks for one and puts it on is themes_ui.js.
//   paint.theme = { id, v, pal, seed, knobs, handle, scoop, deep, wall, one, c }
//     handle 'plain' | 'pattern', scoop 'plain' | 'front' | 'pattern': left out as the theme has it.  round 'none': only the fronts are drawn, not the cabinet's sides and top.  sides 'things' | 'none': what the drawers' sides show, left out as the theme has it.  relief: 1 raised, 2 deep (heights); left out: flat
//     wall: [x, y, w, h, i, n] where this cabinet stands in a picture over several (themegeo.js: wall)
//     one: { k: ref }   a drawer with a theme of its own (k from below); without an id there is none for the cabinet
//     c: the plain color of every part, worked out from the rest (settle). It is kept with it, so the page has the colors before the library is there, but never goes into a link
//     knobs.around 'no': the cabinet's two sides stay plain, its top does not (a block cut out of the earth is cheaper that way)
//     most: with how many filaments it was drawn, where the printer held fewer than the theme has. Part of the reference, so a spare part made on another printer looks the same
//   What somebody sets by hand afterwards stands in paint.body, text, piece and art, as always, and goes before the theme (paint.js: filament).
//   Theming.load()                       a promise of the library (window.Themes)
//   Theming.geo(get, paint, k)           themegeo.js, for the theme this drawer (or the cabinet, k undefined) has
//   Theming.settle(paint, get)           works out c anew; true if it has changed
//   Theming.surface(paint, key, get)     { ref, surface, geo } for 'front_2', 'left', 'side_left_0', 'handle_1', 'scoop_1' ..., or null: nothing is drawn there
//   Theming.pack(theme), unpack(text)    the few letters that stand for it in a link
//   Theming.sign(paint, k)               what tells parts of drawer k with different pictures apart
// Runs in node too (the library is given to use(lib) there).
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Geo = node ? require('./themegeo.js') : root.ThemeGeo, J = JSON.stringify;
let lib = null, U = null, coming = null; const FILES = ['num', 'letters', 'pen', 'raster', 'themes', 'kit', 'grow', 'collapse', 'things', 'living', 'closet', 'maker', 'kid', 'wild', 'grown', 'tiles', 'stone', 'automata', 'rules_waves', 'rules_rows', 'rules_life', 'rules_growth', 'chamber', 'sky_data', 'sky', 'topo', 'letters_more', 'land', 'block', 'looks_letters', 'looks', 'worlds'].map(f => `themes/${f}.js`);      // (the same list as in themes/load.js)
// A theme that fails on a cabinet (a fault in its drawing) never stops the page: that cabinet is drawn without it, and the page says so (api.failed, themes_ui.js). It counts only when all of it is there: its big files may still be on their way. In node a fault stays a fault, so the tests see it
let careful = !node; const falls = new WeakMap(), bare1 = r => J({ ...core(r), handle: 0, scoop: 0 }), fell = (r, g) => { const m = g && falls.get(g); return !!m && m.has(bare1(r)); };
const safe = (r, g, f, no) => { if (fell(r, g)) return no; try { return f(); } catch (e) { if (!r || !g || !whole(r, g)) throw e; if (!falls.has(g)) falls.set(g, new Set()); falls.get(g).add(bare1(r)); if (root.reportError) root.reportError(e); else console.error(e); if (api.failed) api.failed(r); return no; } };
const guard = l => l && careful ? Object.assign(Object.create(l), { map: (r, s, g, o) => safe(r, g, () => l.map(r, s, g, o), null), parts: (r, g) => safe(r, g, () => l.parts(r, g), null), draw: (c, r, s, g) => safe(r, g, () => l.draw(c, r, s, g), false), ...(l.heights ? { heights: (r, s, g, o) => safe(r, g, () => l.heights(r, s, g, o), null) } : {}) }) : l;
const use = (l, units, page) => { if (page) careful = true; lib = l ? guard(l) : lib; U = units || U; }, units = () => U || (root.Render && root.Render.U), L = () => lib;      // (only when all of its files are there: a half one has no list yet)
const now1 = (/\?v=[\w.-]+$/.exec((!node && root.document && root.document.currentScript || {}).src || '') || [''])[0];      // (the page's version, as on its own files)
const script = f => new Promise((y, n) => { const s = root.document.createElement('script'); s.src = f + now1; s.onload = y; s.onerror = () => n(new Error(f)); root.document.head.append(s); });
function load() {
  if (L()) return Promise.resolve(lib); if (coming) return coming;
  return coming = (async () => { try { for (const f of root.THEME_FILES || FILES) await script(f); if (root.Themes.ready) await root.Themes.ready; return lib = guard(root.Themes); } catch (e) { coming = null; throw e; } })();
}
// a drawer that the theme of its cabinet leaves out: theme.one[k] = { id: 'none' }, so links, files and moved drawers carry it like a theme of its own
const BARE = 'none', NONE = { id: BARE, v: 1, pal: 0, seed: 0, knobs: {} };
const about = id => (L() ? lib.list : []).find(t => t.id === id) || null, of = (theme, k) => !theme ? null : k !== undefined && theme.one && theme.one[k] ? theme.one[k] : theme.id ? theme : null, core = r => r && (({ one, c, wall, open, ...x }) => x)(r);

// The pattern runs on over a handle that lies flush in the front (the fold-out one); one that stands out is always one color, and so is a flush one if somebody wants it cheaper. The finger scoop has the theme's accent, so that one sees where to pull; where a theme has only one color it is like the front
const want = r => ({ handle: r.handle || 'pattern', scoop: r.scoop || 'plain' }), full = r => r && { ...core(r), ...want(r) };

// ---------------------------------------------------------------- measures, once for each design
const geos = new Map(), named = q => root.BinsUI && root.BinsUI.name ? root.BinsUI.name(q) : '';
function geo(get, theme, k) {
  const u = units(); if (!u) return null; const key = J(Object.keys(u.def).map(n => get(n))); let g = geos.get(key); if (!g) { g = Geo.of(get, u, { named }); geos.set(key, g); if (geos.size > 40) geos.delete(geos.keys().next().value); } if (!g) return g; const r = of(theme, k) || {}, w = k !== undefined && theme && theme.one && theme.one[k] ? null : theme && theme.wall, most = r.most || 0; if (!w && !most) return g;
  const kw = key + J([w || 0, most]); let h = geos.get(kw); if (!h) geos.set(kw, h = { ...g, ...(w ? { wall: { x: w[0], y: w[1], w: w[2], h: w[3], i: w[4], n: w[5] } } : {}), ...(most ? { colors: most } : {}) }); return h;
}
// do its drawers show something on their sides?
// and something behind the sliders? Where its sides show something, unless somebody wants it plain there (it is a picture more to print)
const SLIDERS = { on: false };      // the one switch for all of it: false, and no drawer's side is cut there, and nobody is asked about it (until somebody has printed one)
const hides = (r, a = about(r.id)) => SLIDERS.on && !!(a && a.behind) && r.behind !== 'none' && shows(r, a);
const shows = (r, a = about(r.id)) => r.sides === 'things' || r.sides !== 'none' && !!(a && a.reveal);
const top = (g, k) => g.drawers.findIndex(d => d.k === k);      // the library counts from the top

// ---------------------------------------------------------------- plain colors
const ran = new Map(), runs = (r, i, g) => { const k = J([full(r), i, g.w, g.h, g.colors, g.wall || 0, g.drawers[i].handle]); if (!ran.has(k)) { if (ran.size > 600) ran.clear(); let m = null; try { m = lib.map(full(r), { drawer: i, part: 'handle' }, g, { cell: 0.8 }); } catch (_) { /* its big files are not there yet */ } ran.set(k, !!m && m.n > 1 || !!m && !!lib.guestOf); } return ran.get(k); };
// A scoop in a color of its own has to be seen: round it (2 mm of the front on all sides) at least SEEN of what is there must look different (CIE Lab, 20 apart). Where the theme's own accent does not, the color of this front that stands out most takes its place, and at last the color of the words: so no spool is added. A front of one color stays so, for it prints without a change
const SEEN = 0.8, labs = new Map(), lab = c => { let v = labs.get(c); if (!v) { const h = lib.hexOf(c), q = [1, 3, 5].map(i => { const x = parseInt(h.slice(i, i + 2), 16) / 255; return x > 0.04045 ? ((x + 0.055) / 1.055) ** 2.4 : x / 12.92; }), f = x => x > 0.008856 ? Math.cbrt(x) : 7.787 * x + 16 / 116, [x, y, z] = [(0.4124 * q[0] + 0.3576 * q[1] + 0.1805 * q[2]) / 0.9505, 0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2], (0.0193 * q[0] + 0.1192 * q[1] + 0.9505 * q[2]) / 1.089].map(f); labs.set(c, v = [116 * y - 16, 500 * (x - y), 200 * (y - z)]); } return v; }, apart = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
// -> [[color, share of the ring]]
function ring(r, i, g, face) {
  const s = g.drawers[i].scoop, d = g.drawers[i]; if (!s || !(s.w > 0)) return null; let m = null; try { m = lib.map(full(r), { drawer: i, part: 'front' }, g, { cell: 0.8 }); } catch (_) { /* its big files are not there yet */ } if (!m) return [[face, 1]]; const n = new Map(); let all = 0;
  for (let y = s.y - 2; y <= s.y + s.h + 2; y += 0.8) for (let x = s.x - 2; x <= s.x + s.w + 2; x += 0.8) { if (x > s.x - 0.4 && x < s.x + s.w + 0.4 && y > s.y - 0.4 && y < s.y + s.h + 0.4 || y < d.y || y > d.y + d.h) continue; const a = Math.floor((x - m.x) / m.cell), b = Math.floor((g.h - y - m.y) / m.cell), c = a < 0 || b < 0 || a >= m.w || b >= m.h ? face : m.codes[m.L[b * m.w + a]] || face; n.set(c, (n.get(c) || 0) + 1); all++; }
  return [...n].map(([c, v]) => [c, v / all]);
}
const seen = (c, R) => R.reduce((a, [q, v]) => a + (apart(c, q) >= 20 ? v : 0), 0), eyes = new Map();
function scoops(r, g, p) {
  return (p.scoop || []).map((own, i) => { const k = J([full(r), i, g.w, g.h, g.colors, g.wall || 0, g.drawers[i], own, p.face[i], p.handle[i], (p.ink || [])[i]]); if (!eyes.has(k)) { if (eyes.size > 600) eyes.clear(); const R = own && ring(r, i, g, p.face[i]); let best = own; if (R && seen(own, R) < SEEN) { let v = -1; for (const c of new Set([own, p.face[i], p.handle[i], ...R.map(q => q[0]), ...(lib.map(full(r), { drawer: i, part: 'front' }, g, { cell: 0.8 }) || { codes: [] }).codes].filter(Boolean))) { const w = Math.min(SEEN, seen(c, R)) * 1000 + R.reduce((a, [q, x]) => a + x * Math.min(60, apart(c, q)), 0); if (w > v + 1e-6) { v = w; best = c; } } if (R.length > 1 && seen(best, R) < SEEN && p.ink && p.ink[i] && seen(p.ink[i], R) >= SEEN) best = p.ink[i]; } eyes.set(k, best); } return eyes.get(k); });
}
const partsOf = (r, g) => { const p = lib.parts(full(r), g); return p && p.scoop && want(r).scoop === 'plain' ? { ...p, scoop: scoops(r, g, p) } : p; };
function settle(paint, get) {
  const t = paint && paint.theme; if (!t || !L()) return false; const c = { face: {}, handle: {}, scoop: {}, label: {}, ink: {}, inside: {} }, g = geo(get, t); if (!g) return false; const both = (r, geo1) => { const p = partsOf(r, geo1); if (!p || want(r).handle !== 'pattern') return p; const on = geo1.drawers.map((d, i) => (d.handle || {}).kind === 'fold' ? i : -1).filter(i => i >= 0), any = on.some(i => runs(r, i, geo1)); if (any && on.length === geo1.drawers.length) return p; const q = lib.parts({ ...full(r), handle: 'plain' }, geo1); return q && { ...p, handle: p.handle.map((v, i) => any && on.includes(i) ? v : q.handle[i]) }; };      // (where no pattern comes near any handle there is nothing that could run on: they keep the theme's accent)
 
  const all = t.id && about(t.id) ? both(t, g) : null, was = J(t.c);
  if (all) { c.cabinet = all.cabinet; c.slider = all.slider; if (all.sliderInk) c.sliderInk = all.sliderInk; if (all.top) c.top = all.top; if (all.bottom) c.bottom = all.bottom; } for (const [i, d] of g.drawers.entries()) { const own = t.one && t.one[d.k] && t.one[d.k].id === BARE ? null : t.one && t.one[d.k] && about(t.one[d.k].id) ? both(t.one[d.k], geo(get, t, d.k)) : all; if (own) for (const w of ['face', 'handle', 'scoop', 'label', 'ink', 'inside']) { const v = (own[w] || [])[i]; if (v) c[w][d.k] = v; } }
  // (the part's name on a side with a picture: the color of that picture that reads best on it, so it lies in layers that change anyway)
  for (const [i, d] of g.drawers.entries()) { const r = of(t, d.k), a = r && about(r.id), on = c.inside[d.k]; if (!on || !a || !d.side || !shows(r, a)) continue; const C = new Set(); for (const s of [{ drawer: i, side: 'left' }, ...(hides(r, a) && d.groove ? [{ drawer: i, part: 'behind', side: 'left' }] : [])]) { let m = null; try { m = lib.map(full(r), s, geo(get, t, d.k), { cell: 1 }); } catch (_) { /* its big files are not there yet */ } if (m) for (const x of m.codes.slice(1)) C.add(x); } let b = '', v = 3; for (const x of C) { const q = lib.reads(x, on); if (q > v) { v = q; b = x; } } if (b) (c.sideInk = c.sideInk || {})[d.k] = b; }
  c.sides = !!t.id && !fell(t, g) && shows(t); if (t.c && t.c.covered) c.covered = true;      // (another cabinet stands on this one: themes_ui.js)
  if (J(c) === was) return false; t.c = c; return true;
}
// the theme's color for a part, as paint.js calls it, or ''
const PART = { drawer_face: 'face', handles: 'handle', pull: 'handle', drawer_side_left: 'inside', drawer_side_right: 'inside', drawer_back: 'inside', drawer_floor: 'inside', drawer_body: 'inside', one_pull: 'handle', one_sides: 'inside', one_back: 'inside', one_bottom: 'inside', labels: 'label' };
function color(paint, p, what) {
  const c = paint.theme && paint.theme.c; if (!c) return ''; const k = p.of || p.k, n = p.n;
  if (k === 'labels') return n === undefined ? '' : (what === 'body' ? c.label[n] : c.ink[n]) || ''; if (what !== 'body') return p.g === 'slider' ? c.sliderInk || '' : what === 'text' && /^drawer_side/.test(k) && n !== undefined ? (c.sideInk || {})[n] || '' : '';
  if (p.g === 'slider') return c.slider || ''; if (c.top && p.k === 'cabinet_top') return c.top; if (c.bottom && p.k === 'cabinet_bottom') return c.bottom; if (p.g === 'cabinet' || ['lock_bar', 'carry_handle', 'ch_dowel'].includes(p.k)) return c.cabinet || ''; return n !== undefined && PART[k] ? c[PART[k]][n] || '' : '';
}

// ---------------------------------------------------------------- drawings
function surface(paint, key, get) {
  const t = paint && paint.theme; if (!t || !L()) return null; const m = /^(front|handle|scoop|side_left|side_right|behind_left|behind_right)_(\d+)$/.exec(key), k = m ? +m[2] : undefined, r = of(t, k), a = r && about(r.id); if (!a) return null; const g = geo(get, t, k); if (!g || fell(r, g)) return null; const i = m ? top(g, k) : 0; if (i < 0) return null;
  if (!m) return r.round === 'none' || key !== 'top' && (r.knobs || {}).around === 'no' ? null : { ref: full(r), surface: key, geo: g }; const w = m[1]; if (w === 'front') return { ref: full(r), surface: { drawer: i, part: 'front' }, geo: g, i };
  if (w === 'handle') return want(r, a).handle === 'pattern' && (g.drawers[i].handle || {}).kind === 'fold' ? { ref: full(r), surface: { drawer: i, part: 'handle' }, geo: g, i } : null;
  if (w === 'scoop') { const s = want(r, a).scoop; return s === 'pattern' ? { ref: full(r), surface: { drawer: i, part: 'scoop' }, geo: g, i } : s === 'plain' ? { ref: full(r), plain: 'scoop', geo: g, i } : null; }
  if (/^behind/.test(w)) return hides(r, a) && g.drawers[i].groove ? { ref: full(r), surface: { drawer: i, part: 'behind', side: w.slice(7) }, geo: g, i } : null;
  return shows(r, a) && g.drawers[i].side ? { ref: full(r), surface: { drawer: i, side: w.slice(5) }, geo: g, i } : null;
}
// how high: as chosen, or as the theme starts (rise), and never flat where it lives by its shape
const high1 = (r, a) => r.relief || (a.always || one(r, a) ? 2 : r.relief === undefined ? a.rise || 0 : 0);
// mountains of real places print in layers of 0.12 mm where a plate holds nothing else (plater.js: fine), and are drawn in steps as fine
// whatever a theme says: no land over the flush handle, and none 3.5 mm beside its hinge, where its arms spread when it is fitted (handles.scad: 15 round outside, arms 7 wide, the bar 9 or 7)
function clear1(q, geo, h) {
  if (!h || h.kind !== 'fold' || !(h.w > 0)) return q; const bar = h.h >= 32 + 3.8 ? 9 : 7, D = (x, y, x0, x1, y1, r) => { if (x < x0 || x > x1 || y > y1) return false; const a = Math.max(x0 + r - x, x - x1 + r, 0), b = Math.max(y - y1 + r, 0); return !(a > 0 && b > 0) || a * a + b * b <= r * r; }, e = 0.3;
  for (let j = 0; j < q.h; j++) { const y = geo.h - (q.y + (j + 0.5) * q.cell); if (y < h.y - 1 || y > h.y + h.h + 1) continue; for (let i = 0; i < q.w; i++) { const k = j * q.w + i; if (!(q.H[k] > 0)) continue; const x = q.x + (i + 0.5) * q.cell; if (y > h.y - e && D(x, y, h.x - e, h.x + h.w + e, h.y + h.h + e, 15) && !D(x, y, h.x + 7 + e, h.x + h.w - 7 - e, h.y + h.h - bar - e, 8) || Math.abs(y - h.y - 3.8) < 4.5 && x > h.x - 3.5 && x < h.x + h.w + 3.5 && (x < h.x + 7 || x > h.x + h.w - 7)) q.H[k] = 0; } } return q;
}
// how much of a raised theme a handle carries, mm: nothing. It is what the hand holds, and at 0.5 mm the forms only look like scratches (pictures of both, 1 January 2027)
const GRIP = { mm: 0 };
const fine = r => r.id === 'topo' && ((r.knobs || {}).look ? r.knobs.look === 'plaster' || r.knobs.look === 'earth' : /^terrain/.test((r.knobs || {}).style || ''));
const one = (r, a) => { const f = L() && lib.full && lib.full(r), c = f ? f.pal.slice(0, f.d.main || 99) : Array.isArray(r.pal) ? r.pal : a.pals[(r.pal || 0) % a.pals.length].c; return new Set(c).size < 2; };      // (one of a single color lives by its shape: never flat. Its set may name that color several times)
// heights on a surface (front, handle), or null where it is flat: the theme has to have them, and somebody has to want them (relief: 1 raised, 2 more of it)
// given(t, cell, q): heights that a worker has worked out already (themes_tune.js); each is used once or twice, so only some are kept
const gifts = new Map(), giftKey = (t, cell) => J([t.ref, t.surface, cell]), given = (t, cell, q) => { const k = giftKey(t, cell); if (q) { gifts.set(k, { q, geo: t.geo }); while (gifts.size > 24) gifts.delete(gifts.keys().next().value); } const had = gifts.get(k); return had && had.geo === t.geo ? had.q : null; };
function heights(t, cell) { const a = t && t.ref && about(t.ref.id); if (!a || !a.relief || !high1(t.ref, a) || !lib.heights || !t.surface || !(t.surface === 'top' || /^(front|handle)$/.test(t.surface.part || ''))) return null; if (t.surface.part === 'handle' && !GRIP.mm) return null; const got = given(t, cell), q = got ? { ...got, H: got.H.slice() } : lib.heights(t.ref, t.surface, t.geo, { cell }); if (!q) return q; if (t.surface.part === 'front') return clear1(q, t.geo, (t.geo.drawers[t.surface.drawer] || {}).handle); if (t.surface.part !== 'handle') return q; if (!GRIP.mm) return null; let top1 = 0; for (const v of q.H) if (v > top1) top1 = v; if (top1 > GRIP.mm) { const s = GRIP.mm / Math.max(top1, t.ref.id === 'topo' ? 2.8 : 0); for (let i = 0; i < q.H.length; i++) q.H[i] *= s; } return q; }
// how far the colors of a side reach round its front edge (a theme may say so), mm
const wrap = r => r && lib && lib.wrap ? lib.wrap(r) || 0 : 0;
const sign = (paint, k) => { const t = paint.theme, r = of(t, k); return r ? J([full(r), t.wall || 0, k]) : ''; };

// ---------------------------------------------------------------- in a link: id.version.palette.seed.knobs ... in letters, digits and dots. Only ever add at the end
const b36 = n => Math.round(n).toString(36), un = s => parseInt(s, 36), HOW = { handle: ['plain', 'pattern'], scoop: ['plain', 'front', 'pattern'], relief: [1, 2, 0], round: ['none'], sides: ['things', 'none'], most: [2, 3, 4, 5, 6, 7, 8], open: [1, 2], behind: ['none'] };
const esc = v => encodeURIComponent(String(v).slice(0, 40)).replace(/%20/g, ' ').replace(/[.!~*'()]/g, c => '%' + c.charCodeAt(0).toString(16)), unesc = s => { try { return decodeURIComponent(s); } catch (_) { return ''; } };      // (a name somebody wrote: any letters)
const packOne = r => { const K = Object.entries(r.knobs || {}).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, v]) => `${k}~${typeof v === 'number' ? 'n' + String(v).replace('.', '_') : 's' + esc(v)}`).join('*'), h = Object.keys(HOW).map(k => r[k] === undefined ? 0 : HOW[k].indexOf(r[k]) + 1).join(''); return [r.id, b36(r.v || 1), Array.isArray(r.pal) ? '_' + r.pal.join('-') : b36(r.pal || 0), typeof r.seed === 'string' ? '_' + r.seed : b36(r.seed || 0), K, +h ? h : ''].join('.').replace(/\.+$/, ''); };
const unpackOne = s => { const [id, v, pal, seed, K, h = ''] = s.split('.'); if (!/^[a-z][\w-]{0,30}$/.test(id)) return null; const r = { id, v: un(v) || 1, pal: /^_/.test(pal || '') ? pal.slice(1).split('-').slice(0, 8) : un(pal || '0') || 0, seed: /^_[\w-]{1,120}$/.test(seed || '') ? seed.slice(1) : un(seed || '0') || 0, knobs: {} }; for (const q of (K || '').split('*').filter(Boolean)) { const m = /^(\w{1,20})~([ns])([\w %-]{1,300})$/.exec(q); if (m) r.knobs[m[1]] = m[2] === 'n' ? +m[3].replace('_', '.') : unesc(m[3]); } Object.keys(HOW).forEach((k, i) => { const x = HOW[k][+h[i] - 1]; if (x !== undefined) r[k] = x; }); return r; };
// What goes out in a link or stands on the cabinet's back must not tell anybody where and when somebody was born. A theme that is made from a moment or a place of the person's own (private in the library's list) goes out
// without it, unless they have said that it may (open: 1 in links, 2 also in the code that is printed on the back: a print cannot be taken back). While the library is not there nobody knows which those are: then no seed that is a text goes out. The project file and this device have all of it
// A map of a place of their own goes into links (a map is there to be shown), but into the printed code only when they say so; famous places may be in both
// (on the Earth, as Topo.own; asked here because links are also made before topo.js is there)
const mapOf = s => s.split('__').some(x => { const q = x.split('_'); return q[0] === '0' && ['t', 'm', 'w', 'g'].includes(q[12]); }), kind = r => !r || typeof r.seed !== 'string' ? '' : r.id === 'topo' ? mapOf(r.seed) ? 'code' : '' : !about(r.id) || about(r.id).private ? 'both' : '';
const secret = (r, back) => { const k = kind(r); return k === 'both' ? !(r.open === 2 || r.open === 1 && !back) : k === 'code' ? !!back && r.open !== 2 : false; };
const shared = (r, back) => secret(r, back) ? (({ seed, place, data, coarse, knobs, ...x }) => { void [seed, place, data, coarse, knobs]; return { ...x, seed: 1, knobs: {} }; })(r) : r;
const sharedAll = (t, back) => { if (!t) return t; const { seed, place, data, coarse, knobs, ...bare } = t; void [seed, place, data, coarse, knobs]; return { ...(t.id ? { ...(secret(t, back) ? bare : t), ...shared(t, back) } : t), ...(t.one ? { one: Object.fromEntries(Object.entries(t.one).map(([k, r]) => [k, shared(r, back)])) } : {}) }; };
const hidden = (t, back) => !!t && [t.id ? t : null, ...Object.values(t.one || {})].some(r => secret(r, back)), personal = t => !!t && [t.id ? t : null, ...Object.values(t.one || {})].some(r => kind(r) === 'both');
const opened = (t, n) => { const f = r => r && typeof r.seed === 'string' && (about(r.id) || {}).private ? (({ open, ...x }) => { void open; return n ? { ...x, open: n } : x; })(r) : r, o = t.id ? f(t) : { ...t }; if (t.one) o.one = Object.fromEntries(Object.entries(t.one).map(([k, r]) => [k, f(r)])); return o; };
// the choosers of some themes, loaded when one is on
// The maps and globes bring big files of measured heights: each is loaded when somebody first looks at it (a tile comes in sight), and only then can it be drawn or cut
const first1 = new Map(), once = f => { if (!first1.has(f)) { const p = script(`themes/${f}.js`); p.catch(() => first1.delete(f)); first1.set(f, p.then(() => { first1.get(f).done = true; })); first1.get(f).catch(() => {}); } return first1.get(f); };
const files = (ref, geo) => node || !ref ? [] : (ref.id === 'topo' ? ['topo_places'] : ref.id === 'worlds' && root.Worlds ? root.Worlds.need(ref, geo).filter(w => w !== 'sky').map(w => 'topo_globes/' + w) : []).filter(f => !(first1.get(f) || {}).done);
const all1 = t => !t ? [] : [t.id ? t : null, ...Object.values(t.one || {})].filter(r => r && r.id !== BARE), lacks = (t, geo) => !!lib && all1(t).some(r => files(r, geo).length > 0);
// -> is everything there now? A map in a project file brings its heights with it (ref.data, artstore.js); one from a link has to be loaded by somebody's own choice
// is everything of it here at this moment: the library, its big files, the heights of its maps? (A plan made before that would have plain, flat fronts: plater.js marks its parts as late)
const whole = (t, geo) => !t || !!lib && !!geo && !lacks(t, geo) && all1(t).every(r => r.id !== 'topo' || !!root.Topo && root.Topo.ready(r, geo));
async function prepare(t, geo) { await load(); for (const r of all1(t)) { for (const f of files(r, geo)) await once(f); if (r.id === 'topo' && r.data && root.ArtStore && !root.Topo.ready(r, geo)) { const s = await root.ArtStore.loadData(r.data); if (s) root.Topo.unpack(r, s); } } return all1(t).every(r => r.id !== 'topo' || root.Topo.ready(r, geo)); }
const CHOOSE = { sky: ['sky_places', 'sky_ui'], topo: ['sky_places', 'sky_ui', 'topo_names', 'topo_ui'], worlds: ['topo_ui'] }, got = new Set(); async function chooser(id) { if (!CHOOSE[id]) return null; if (!got.has(id)) { for (const f of CHOOSE[id]) await once(f); got.add(id); } return (about(id) || {}).chooser || null; }
const OWN = /^[\w-]{1,500}$/;      // (a small drawing of one's own that a pattern grows from: Themes.packSample)
// back: for the code on the cabinet's back, where room is short: without the rough grid of a landscape
function pack(t, { share = false, back = false } = {}) { if (!t) return ''; if (share) t = sharedAll(t, back); const C = t.coarse && !back && /^[\w-]{1,240}$/.test(t.coarse) ? t.coarse : '', O = OWN.test(t.own || '') ? t.own : '', out = [t.id ? packOne(t) : '', t.wall ? t.wall.map((v, i) => b36(i < 4 ? v * 10 : v)).join('.') : '', ...Object.entries(t.one || {}).map(([k, r]) => `${b36(k)}.${packOne(r)}`)]; return out.join('!').replace(/!+$/, '') + (C || O ? '$' + C : '') + (O ? '$' + O : ''); }
function unpack(s) { if (typeof s !== 'string' || !s || s.length > 900) return null; const [s1, C, O] = s.split('$'), [a, w, ...one] = s1.split('!'), t = a ? unpackOne(a) : {}; if (!t) return null; if (C && /^[\w-]{1,240}$/.test(C)) t.coarse = C; if (OWN.test(O || '')) t.own = O; if (w) { const q = w.split('.').map(un); if (q.length === 6 && q.every(Number.isFinite)) t.wall = q.map((v, i) => i < 4 ? v / 10 : v); } for (const x of one) { const i = x.indexOf('.'), r = unpackOne(x.slice(i + 1)); if (r) (t.one = t.one || {})[un(x.slice(0, i))] = r; } return t.id || t.one ? t : null; }
// one from anywhere (a file, another tab): only what makes sense
function tidy(t, known = () => true) {
  if (!t || typeof t !== 'object') return null; const plain = r => { if (!r || typeof r !== 'object' || typeof r.id !== 'string') return null; try { const q = unpackOne(packOne({ ...r, knobs: r.knobs && typeof r.knobs === 'object' ? r.knobs : {} })); if (q && typeof r.data === 'string' && /^[\w-]{1,80}$/.test(r.data)) q.data = r.data; if (q && typeof r.coarse === 'string' && /^[\w-]{1,240}$/.test(r.coarse)) q.coarse = r.coarse; if (q && OWN.test(r.own || '')) q.own = r.own; if (q && r.place && typeof r.place === 'object') q.place = JSON.parse(J(r.place).slice(0, 300)); return q; } catch (_) { return null; } };
  const o = plain(t) || {}, one = {}; if (o.id && Array.isArray(t.wall) && t.wall.length === 6 && t.wall.every(Number.isFinite)) o.wall = t.wall.slice(); for (const [k, r] of Object.entries(t.one && typeof t.one === 'object' ? t.one : {})) { const q = /^\d{1,2}$/.test(k) && plain(r); if (q) one[k] = q; } if (Object.keys(one).length) o.one = one; if (!o.id && !o.one) return null;
  if (t.c && typeof t.c === 'object') { const c = {}, ok = v => typeof v === 'string' && known(v) ? v : ''; for (const k of ['cabinet', 'slider', 'sliderInk', 'top', 'bottom']) if (ok(t.c[k])) c[k] = t.c[k]; for (const k of ['face', 'handle', 'scoop', 'label', 'ink', 'inside']) c[k] = Object.fromEntries(Object.entries(t.c[k] || {}).filter(([n, v]) => /^\d{1,2}$/.test(n) && ok(v))); if (t.c.sideInk && typeof t.c.sideInk === 'object') c.sideInk = Object.fromEntries(Object.entries(t.c.sideInk).filter(([n, v]) => /^\d{1,2}$/.test(n) && ok(v))); c.sides = !!t.c.sides; if (t.c.covered === true) c.covered = true; o.c = c; } return o;
}
const api = { load, use, FILES, failed: null, fails: (t, get) => !t || !L() ? null : ([[t, undefined], ...Object.entries(t.one || {}).map(([k, r]) => [r, +k])].find(([r, k]) => r.id && r.id !== BARE && fell(r, geo(get, t, k))) || [null])[0], given, get lib() { return L(); }, about, of, core, geo, top, wrap, settle, color, surface, whole, hides, shows, scooped: (r, get) => { const g = L() && geo(get, null), p = g && partsOf({ ...r, scoop: 'plain' }, g); return !p || !p.scoop || p.scoop.some((c, i) => c !== p.face[i]); }, ring: (r, get, i) => { const g = geo(get, null), p = partsOf({ ...r, scoop: 'plain' }, g), R = ring(r, i, g, p.face[i]); return { scoop: p.scoop[i], ring: R, seen: R ? seen(p.scoop[i], R) : 1, most: R ? Math.max(...R.map(([c]) => seen(c, R))) : 0 }; }, over: (r, get) => { const g = L() && geo(get, null); return !!g && g.drawers.some((d, i) => (d.handle || {}).kind === 'fold' && runs({ ...r, handle: 'pattern' }, i, g)); }, heights, fine, GRIP, NONE, SLIDERS, high: r => high1(r, about(r.id) || { pals: [{ c: [] }] }), hides, shaped: r => { const a = about(r.id); return !!a && !!a.relief && (a.always || one(r, a)); }, sign, pack, unpack, hidden, kind, want, lacks, prepare, personal, opened, chooser, chooses: id => !!CHOOSE[id], tidy };
if (node) module.exports = api; else root.Theming = api;
})(typeof self !== 'undefined' ? self : this);
