// What lies on every outside surface of a cabinet: a picture of one's own (paint.art, art.js) or else what its theme draws there (paint.theme, theming.js). The 3D picture, the cost and the print file all ask here, so they always agree.
//   Skins.faces(get)                         [face]: every surface there is (art.js: faces, moreFaces)
//   Skins.on(paint, key, get)                who draws there: { layer } | { theme: { ref, surface, geo } } | { plain: code } | null
//   Skins.skin(paint, key, get, bed, o)      { face, own, codes, hex, depth, shape, how, ink, nest, area } or null. o: { free, of } where the face is whole (art.js: flatOf), rough
//                                            own: the part's own filament, that of label 0; codes[i]: the one of label i
//   Skins.keysOf(part, k)                    the surfaces of a part as plater.js calls it
//   Skins.sign(paint, k, what)               tells two parts with other pictures on them apart; '' if there is nothing
// Runs in node too; pictures (img) come from artstore.js.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, get0 = (f, n) => node ? require(f) : root[n];
const Art = get0('./art.js', 'Art'), Geo = get0('./themegeo.js', 'ThemeGeo'), Theming = get0('./theming.js', 'Theming'), F = get0('./filaments.js', 'Filaments'), J = JSON.stringify, Paint = () => node ? require('./paint.js') : root.Paint;
let U = null, img = id => root.ArtStore ? root.ArtStore.img(id) : null; const units = () => U || (root.Render && root.Render.U), use = o => { U = o.U || U; img = o.img || img; };
const seen = new Map();      // the faces of a design, by its settings
function design(get) { const u = units(); if (!u) return { faces: {}, all: [], at: new Map() }; const key = J(Object.keys(u.def).map(k => get(k))); let d = seen.get(key); if (!d) { const faces = Art.faces(get, u), all = [...Object.values(faces).flatMap(s => s.faces || []), ...Art.moreFaces(get, u, Geo)]; d = { faces, all, at: new Map(all.map(f => [f.key, f])) }; seen.set(key, d); if (seen.size > 14) seen.delete(seen.keys().next().value); } return d; }
const surfaceOf = key => /^(front|scoop|handle)_/.test(key) ? 'fronts' : key, hex = c => F.get(c).hex;
// the piece of paint.js a surface belongs to
const pieceOf = (f, paint) => f.part === 'handles' ? 'handles_' + f.drawer : f.part === 'drawer_face_pull' ? 'pull_' + f.drawer : f.drawer !== undefined ? `${f.part}_${f.drawer}` : f.part;
const keysOf = (part, k) => part === 'drawer_face' ? ['front_' + k, 'scoop_' + k, 'handle_' + k] : part === 'handles' ? ['handle_' + k] : part === 'drawer_side_left' ? ['side_left_' + k, 'behind_left_' + k] : part === 'drawer_side_right' ? ['side_right_' + k, 'behind_right_' + k] : { cabinet_side_left: ['left'], cabinet_side_right: ['right'], cabinet_top: ['top'] }[part] || [];
// the same, only those that this part really has: a fold-out handle is a part of its own, the standing one is on the front
const onPart = (get, part, k) => keysOf(part, k).filter(key => { if (!units()) return !/^(scoop|handle)/.test(key); const f = design(get).at.get(key); return f && (f.part === part || part === 'drawer_face' && f.part === 'drawer_face_pull'); });
function on(paint, key, get) {
  const m = /^(scoop|handle)_(\d+)$/.exec(key), l = Art.layerOf(paint.art, m ? 'front_' + m[2] : key, paint.theme);
  if (l) { if (!m) return { layer: l }; const w = m[1] === 'handle' ? l.handle === 'plain' || design(get).at.get(key).part !== 'handles' ? 'plain' : 'pattern' : l[m[1]]; if (w === 'pattern' && l.how !== 'relief') return { layer: l }; if (m[1] === 'scoop' && w === 'plain' && l.scoop_color) return { plain: l.scoop_color }; return null; }
  if (!Theming) return null; const t = Theming.surface(paint, key, get); if (!t) return null; if (t.plain) { const c = (((paint.theme || {}).c || {}).scoop || {})[+m[2]]; return c ? { plain: c } : null; } return { theme: t };
}
// labels as they come -> labels as they print: 0 is the part's own filament, and two labels of one filament are one
function merge(L, codes, own) { const out = [own], to = codes.map(c => { let i = out.indexOf(c); if (i < 0) i = out.push(c) - 1; return i; }); let same = true; to.forEach((v, i) => { if (v !== i) same = false; }); if (!same) for (let i = 0; i < L.length; i++) L[i] = to[L[i]]; out.to = to; return out; }
const done = new Map(), ids = new WeakMap(); let n = 0; const idOf = o => { if (!o) return 0; if (!ids.has(o)) ids.set(o, ++n); return ids.get(o); };
function keep(key, f, most = 260) { let v = done.get(key); if (v !== undefined) { done.delete(key); done.set(key, v); return v; } v = f(); done.set(key, v); if (done.size > most) done.delete(done.keys().next().value); return v; }
// The filament of a theme's color c on a surface. Where somebody chose a color by hand for the part (theme.hand), its ground has that one: the pattern stands on it, or the color would only be seen on the edges and be one spool more
const ground = (paint, piece) => Theming && paint.theme ? Theming.color(paint, Paint().piece(piece), 'body') : '';
function inkFor(paint, key, piece, own, bed) { const code = c => Paint().filament(paint, piece, 'art:' + c, bed), g = Theming && Theming.byHand(paint.theme, key) ? ground(paint, piece) : ''; return g && code(g) !== own ? Object.assign(c => c === g ? own : code(c), { hand: g }) : code; }
// the same for a picture of it that is not made of the cut shapes (artwork.js): [the theme's color, the one in its place], or null
function swap(paint, key, piece, bed) { const own = Paint().filament(paint, piece, 'body', bed), g = inkFor(paint, key, piece, own, bed).hand; return g ? [g, own] : null; }
// After somebody has chosen colors: the surfaces that have another color than before, and not the theme's own, are marked; what is the theme's color again loses its mark. was, now: paint
function chosen(was, now, get, bed) {
  const t = now && now.theme; if (!t || !t.c || !Theming) return now; const P = Paint(), keys = design(get).all.map(f => f.key).filter(key => { const p = pieceOf(design(get).at.get(key)), g = ground(now, p), c = P.filament(now, p, 'body', bed); return g && P.filament(now, p, 'art:' + g, bed) !== c && (Theming.byHand(t, key) || P.filament({ ...was, theme: t }, p, 'body', bed) !== c); }), hand = Theming.handFor(keys);
  if (hand === (t.hand || '')) return now; const { hand: _, ...x } = t; void _; return { ...now, theme: hand ? { ...x, hand } : x };
}
function skin(paint, key, get, bed, o = {}) {
  const D = design(get), f = D.at.get(key), w = f && on(paint, key, get); if (!w) return null; const P = Paint(), piece = pieceOf(f), own = P.filament(paint, piece, 'body', bed), code = w.layer ? c => P.filament(paint, piece, 'art:' + c, bed) : inkFor(paint, key, piece, own, bed), base = { face: f, own, key };
  const end = (m, codes, x) => { const list = merge(m.L, codes, own), raw = m.at, to = list.to; delete list.to; if (raw) m.at = x.soft && !o.rough ? (x, y) => to[raw(x, y)] : null; m.n = list.length; if (!x.cleaned) Art.tidyMap(m, f, o.free, { colors: list.map(c => Art.labOf(hex(c))), rough: o.rough, exact: x.exact }); const shape = Art.trace(m, x.soft && !o.rough), area = new Array(list.length).fill(0); for (const v of m.L) area[v] += m.cell * m.cell; return { codes: list, shape, area, n: m.n, long: shape.arcs.reduce((a, c) => a + (c.l === 255 || c.r === 255 ? 0 : c.p.reduce((q, v, i) => i ? q + Math.hypot(v[0] - c.p[i - 1][0], v[1] - c.p[i - 1][1]) : 0, 0)), 0) }; };
  const grid = (cell, fill) => { const W = Math.ceil((f.w + 2) / cell), H = Math.ceil((f.h + 2) / cell); return { w: W, h: H, cell, x: f.x - 1, y: f.y - 1, L: new Uint8Array(W * H).fill(fill), n: 2 }; }, freeKey = idOf(o.of), at = [f.key, f.x, f.y, f.w, f.h, freeKey, !!o.rough];
  let r = null;
  if (w.plain) { const c = code(w.plain); r = c === own ? null : keep(J(['plain', c, own, at]), () => end(grid(0.4, 1), [own, c], { soft: false })); if (r) r = { ...r, how: 'poster' }; }
  else if (w.layer) {
    const l = w.layer, i = img(l.pic); if (!i) return null; const S = D.faces[surfaceOf(key)] || { faces: [f], h: f.h, w: f.w }, front = f.of ? P.filament(paint, 'drawer_face_' + f.drawer, 'body', bed) : own, n = Art.nOf(l), raised = l.how === 'relief', groove = l.how === 'lines' && l.ink === 'groove', one = raised && l.ink !== 'steps', codes = Array.from({ length: n }, (_, k) => k ? (l.colors || [])[k] ? code(l.colors[k]) : own : front), { id, was, colors, handle, scoop, scoop_color, ...x } = l; void [id, was, colors, handle, scoop, scoop_color];
    r = keep(J(['art', x, at, S.h, raised || groove ? 0 : [codes, own]]), () => { const m = Art.raster(l, i, f, { surface: S, free: o.free, tones: i.tones = i.tones || Art.tones(i), ...(raised || groove ? {} : { same: codes.map((c, k) => k > 0 && c === codes[0]) }), ...(o.rough ? { rough: true, cell: 0.8 } : {}) });
      if (raised || groove) { const shape = Art.trace(m, !o.rough), area = new Array(m.n).fill(0); for (const v of m.L) area[v] += m.cell * m.cell; return { shape, area, n: m.n, long: 0 }; } return end(m, codes, { soft: l.how !== 'pixels', cleaned: true }); });
    if (raised || groove) r = { ...r, codes, nest: raised }; r = { ...r, how: l.how, ink: l.ink, none: groove || one };
  } else {
    const t = w.theme; r = keep(J(['theme', J(t.ref), t.surface, t.i, idOf(t.geo), own, bed, at, code.hand]), () => { const m = Theming.lib.map(t.ref, t.surface, t.geo, { cell: o.rough ? 0.8 : 0.25, i: t.i, box: [f.x, f.y, f.w, f.h] }); if (!m) return null; const q = m.w * m.h > 0 && crop(m, f); if (q && f.part === 'drawer_face' && !f.sunk) hem(q, f); if (!q) return null; const e = end(q, m.codes.map(code), { soft: !m.sharp, exact: true }); if (m.bands) e.bands = m.bands.map(([z, c]) => [z, Math.max(0, e.codes.indexOf(code(c)))]); if (m.lakes !== undefined) e.lakes = Math.max(0, e.codes.indexOf(code(m.lakes))); return e; }); if (r) r = { ...r, how: 'poster' };
  }
  // heights of a theme: they stand for themselves, also where it has no second color
  const g = w.theme && (f.part !== 'cabinet_top' || landTop(paint, get)) && keep(J(['high', J(w.theme.ref), w.theme.surface, idOf(w.theme.geo), at]), () => { const q = Theming.heights(w.theme, f.part === 'cabinet_top' ? o.rough ? 1.2 : 0.5 : o.rough ? 0.8 : 0.3); if (q && f.part === 'cabinet_top') return Art.stairs(lowered(cropH(q, f), f, get), f, null, { rough: o.rough, edge: true, block: true, step: o.rough ? 0.2 : 0.12 }); return q ? Art.stairs(cropH(q, f), f, o.free, { rough: o.rough, edge: f.part === 'drawer_face' && !f.sunk, step: Theming.fine(w.theme.ref) ? 0.12 : 0.2 }) : null; });
  if (g && (!r || !r.area.some((a, i) => i && a > 0))) r = { codes: [own], shape: { loops: () => [], arcs: [], n: 1 }, area: [f.w * f.h], n: 1, long: 0, how: 'poster', none: true };
  if (!r || !g && !r.none && !r.area.some((a, i) => i && a > 0)) return null; if (g) r = { ...r, field: g }; const H = r.codes.map(hex); const wrap = w.theme && /^(left|right)$/.test(String(w.theme.surface)) ? Theming.wrap(w.theme.ref) : 0; return { ...base, ...r, hex: H, ...(wrap ? { wrap } : {}), depth: r.codes.map((c, i) => i ? r.none ? 3 : Math.min(f.sunk ? 3 : 9, Art.deep(H[i], H[0])) : 0) };
}
// how high each color of a raised theme really reaches, for the estimate: code -> { up: mm (all but 1 % of its area lies lower) }
function climbs(paint, key, get, bed) {
  const D = design(get), f = D.at.get(key), w = f && on(paint, key, get); if (!w || !w.theme || w.plain) return null; const t = w.theme, piece = pieceOf(f), own = Paint().filament(paint, piece, 'body', bed), code = inkFor(paint, key, piece, own, bed);
  return keep(J(['climbs', J(t.ref), t.surface, t.i, idOf(t.geo), bed, [f.x, f.y, f.w, f.h], ...(code.hand ? [own] : [])]), () => {
    const m = Theming.lib.map(t.ref, t.surface, t.geo, { cell: 0.8, i: t.i, box: [f.x, f.y, f.w, f.h] }), h = Theming.heights(t, 0.8); if (!m || !h) return null; const a = crop(m, f), b = cropH(h, f), n = new Map();
    for (let j = 0; j < a.h; j++) for (let i = 0; i < a.w; i++) { const x = Math.floor((a.x + (i + 0.5) * a.cell - b.x) / b.cell), y = Math.floor((a.y + (j + 0.5) * a.cell - b.y) / b.cell); if (x < 0 || y < 0 || x >= b.w || y >= b.h) continue; const c = code(m.codes[a.L[j * a.w + i]]), z = Math.max(0, b.H[y * b.w + x]); let e = n.get(c); if (!e) n.set(c, e = []); e.push(z); }
    return new Map([...n].map(([c, l]) => { l.sort((p, q) => p - q); return [c, { up: l[Math.floor(l.length * 0.99)] || 0 }]; })); });
}
// the piece of a bigger map that a face needs, with 1 mm round it (a theme draws all fronts at once)
function crop(m, f) {
  const c = m.cell, i0 = Math.round((f.x - 1 - m.x) / c), j0 = Math.round((f.y - 1 - m.y) / c), w = Math.ceil((f.w + 2) / c), h = Math.ceil((f.h + 2) / c); if (!i0 && !j0 && w === m.w && h === m.h) return { ...m, L: m.L.slice() };
  const L = new Uint8Array(w * h); for (let j = 0; j < h; j++) { const J0 = Math.max(0, Math.min(m.h - 1, j + j0)) * m.w; for (let i = 0; i < w; i++) L[j * w + i] = m.L[J0 + Math.max(0, Math.min(m.w - 1, i + i0))]; } return { w, h, cell: c, x: m.x + i0 * c, y: m.y + j0 * c, L, n: m.n, at: m.at };
}
// the outermost 0.9 mm of a front take the color that lies next to them: a border that runs along just inside the edge would leave a strip too narrow to print
function hem(m, f, d = 0.9) {
  const c = m.cell, lo = (a, o) => Math.round((a + d - o) / c), x0 = lo(f.x, m.x), y0 = lo(f.y, m.y), x1 = Math.round((f.x + f.w - d - m.x) / c) - 1, y1 = Math.round((f.y + f.h - d - m.y) / c) - 1, K = m.L.slice(), at = m.at; for (let j = 0; j < m.h; j++) { const y = Math.max(y0, Math.min(y1, j)) * m.w; for (let i = 0; i < m.w; i++) m.L[j * m.w + i] = K[y + Math.max(x0, Math.min(x1, i))]; }
  if (at) m.at = (x, y) => at(Math.max(f.x + d, Math.min(f.x + f.w - d, x)), Math.max(f.y + d, Math.min(f.y + f.h - d, y)));
}
// land on a top (model/lib/land_top.scad): at least 0.6 mm everywhere, and low round the grip of the lock, for a thumb; from there it may rise as far as one goes away
// (not under another cabinet, and not with the carry handle, which is in the way: themes_ui.js says so)
const landTop = (paint, get) => !get('carry_handle') && !((paint.theme || {}).c || {}).covered;
const LOW = { half: 31.8, deep: 23, least: 0.6 };
function lowered(q, f, get) { const lock = (get('drawer_lock') || 'none') !== 'none', c = f.x + f.w / 2; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const k = j * q.w + i; let v = LOW.least + Math.max(0, q.H[k]); if (lock) { const x = Math.abs(q.x + (i + 0.5) * q.cell - c) - LOW.half, y = q.y + (j + 0.5) * q.cell - f.y - LOW.deep, d = Math.hypot(Math.max(0, x), Math.max(0, y)); v = Math.min(v, LOW.least + d); } q.H[k] = v; } return q; }
function cropH(q, f) { const c = q.cell, i0 = Math.round((f.x - 1 - q.x) / c), j0 = Math.round((f.y - 1 - q.y) / c), w = Math.ceil((f.w + 2) / c), h = Math.ceil((f.h + 2) / c), A = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i + i0, y = j + j0; if (x >= 0 && y >= 0 && x < q.w && y < q.h) A[j * w + i] = q.H[y * q.w + x]; } return { w, h, cell: c, x: q.x + i0 * c, y: q.y + j0 * c, H: A }; }
const sign = (paint, k, what) => {
  const l = Art.layerOf(paint.art, 'front_' + k, paint.theme), t = Theming && Theming.of(paint.theme, k), a = t && Theming.about(t.id), s = () => Theming.sign(paint, k); if (what === 'drawer_face') return l ? J([k, l]) : t ? s() : '';
  if (what === 'handles') return l ? l.handle !== 'plain' && l.how !== 'relief' ? J([k, l]) : '' : t && Theming.want(t, a).handle === 'pattern' ? s() : ''; return t && (a ? Theming.shows(t, a) : ((paint.theme || {}).c || {}).sides) ? s() : '';
};
const api = { use, chosen, swap, faces: get => design(get).all, groups: get => design(get).faces, face: (get, key) => design(get).at.get(key), on, skin, climbs, keysOf, onPart, pieceOf, surfaceOf, sign, merge, crop, landTop, forget() { done.clear(); } };
if (node) module.exports = api; else root.Skins = api;
})(typeof self !== 'undefined' ? self : this);
