// Artwork: a person's own picture on the outside of a cabinet, as it will be printed. No page, no canvas: numbers in, shapes out. Runs in node too (tests/art_test.js).
// A picture becomes a map of few colors (raster), then outlines (trace), then a few lines of OpenSCAD that cut the finished part (scad): the part stays as the model makes it, and only its outermost layers
// are divided between filaments. Neighbors share the very same points, so nothing overlaps and no gap is left.
//   paint.art = [layer ...]  (paint.js): where a picture lies. It travels with the colors: undo, My projects and files have it. A link has not (sharecode.js never writes it)
//   layer: { id, pic, on, x, y, w, rot, mir, rep, gap, how, n, src, colors, ink, fine, calm, clear }
//     pic       the name of the picture: the hash of its file (artstore.js)
//     on        'fronts' (one picture over all of them) | 'front_2' (that drawer alone; 0 is the lowest) | 'left' | 'right' | 'top'
//     x, y, w   its middle and its width in mm, on the surface as one stands before it: x to the right from the left edge, y up from the lower edge. rot: degrees. mir: mirrored. rep: repeated on and on
//     gap       'cut': the gaps between drawers hide a strip of it. 'squeeze': it goes on on the next drawer where it stopped
//     how       'poster' | 'pixels' | 'lines' | 'relief'
//     src       the picture's own colors, [hex]; colors: the filaments for them, [code]. The first one is the front (or panel) itself: null where that keeps its color
//     fine      the smallest thing that is printed, mm; calm: how much of a photo's noise goes, 0 .. 3; clear: a color of the background that is taken out, hex; cols: pixels side by side
//     was       the filaments the parts had before the picture came, for when it goes again: { piece: code or '' }
//     ink       'color' | 'groove' (lines: a second color, or cut into the plastic); relief: 'one' | 'steps' (one color, or each step its own)
//   Art.faces(get) -> { fronts: { w, h, faces: [face] }, left ... }     what there is to put it on. face: { key, part, drawer, x, y, w, h, high, org }: where it is on its surface; high: of its outside over the plate, as it prints; org: where the surface's (0, 0) is in the picture (mm)
//   Art.raster(layer, img, face, o) -> map        img: { w, h, data: RGBA }. o: { cell, free(x, y) }
//   Art.trace(map, smooth) -> shape               shape.loops(of): closed lines round all cells whose label fits
//   Art.scad(job) -> text;  Art.cut(mesh, job, run) -> { mesh, subs }
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports;
const H = 0.2, VOID = 255;
const HOW = ['poster', 'pixels', 'lines', 'relief'], SIDES = ['left', 'right', 'top'], MOST = 5;      // MOST: colors of one picture, with that of the front
const STEP = 0.4, GROOVE = 0.6;      // mm: how high one step of a relief is (two layers), how deep a line is cut

// ---------------------------------------------------------------- colors, as the eye sees them (OKLab)
const LIN = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
function lab(r, g, b) {
  r = LIN[r]; g = LIN[g]; b = LIN[b]; const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const un = v => { v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055; return Math.max(0, Math.min(255, Math.round(v * 255))); };
function hexOf([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(v => un(v).toString(16).padStart(2, '0')).join('');
}
const labOf = h => lab(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const even = ({ w, h, data: d }, x, y) => { const i = 4 * (y * w + x); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = 4 * (Y * w + X); if (Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]) > 9) return false; } return true; };
// the colors of a picture, the most of it first: [{ lab, hex, share }]. open: how much of it is see-through
function palette(img, n, clear) {
  const { w, h, data } = img, step = Math.max(1, Math.floor(Math.sqrt(w * h / 24000))), calm = []; let P = [], all = 0; const off = clear && labOf(clear);
  for (let y = step >> 1; y < h; y += step) for (let x = step >> 1; x < w; x += step) { const i = 4 * (y * w + x); all++; if (data[i + 3] < 128) continue; const c = lab(data[i], data[i + 1], data[i + 2]); if (off && far(c, off) < CLEAR) continue; P.push(c); if (even(img, x, y)) calm.push(c); }
  // (the soft rims between two flat colors are no colors of the picture)
  const open = 1 - P.length / all, every = P; if (calm.length > 0.35 * P.length) P = calm;
  if (!P.length) return { list: [], open: 1 };
  // starts far apart from each other, so a small thing in a strong color gets one of its own; rather two colors of another hue than two shades
  const d2 = (a, b) => 0.7 * (a[0] - b[0]) ** 2 + 1.6 * ((a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2), bins = new Map();
  for (const c of P) { const k = c.map(v => Math.round(v * 24)).join(); const b = bins.get(k); if (b) { b.n++; for (let j = 0; j < 3; j++) b.c[j] += c[j]; } else bins.set(k, { n: 1, c: c.slice() }); }
  const B = [...bins.values()].map(b => ({ n: b.n, c: b.c.map(v => v / b.n) })); let C = [B.reduce((a, b) => b.n > a.n ? b : a).c.slice()];
  while (C.length < Math.min(n, B.length)) { let best = null, m = 0; for (const b of B) { if (b.n < P.length * 0.0015) continue; const q = Math.min(...C.map(c => d2(c, b.c))) * b.n ** 0.45; if (q > m) { m = q; best = b; } } if (!best || m < 1e-5) break; C.push(best.c.slice()); }
  let N = [];
  for (let t = 0; t < 14; t++) { const S = C.map(() => [0, 0, 0, 0]); for (const b of B) { let k = 0, m = 9; C.forEach((c, i) => { const q = d2(c, b.c); if (q < m) { m = q; k = i; } }); const s = S[k]; s[3] += b.n; for (let j = 0; j < 3; j++) s[j] += b.n * b.c[j]; } C = C.map((c, i) => S[i][3] ? S[i].slice(0, 3).map(v => v / S[i][3]) : c); N = S.map(s => s[3]); }
  // (thin lines are never calm: what is no mixture of two colors found so far is one more)
  if (P === calm) { const mixed = c => C.some((a, i) => C.some((b, j) => { if (j < i) return false; const d = [0, 1, 2].map(k => b[k] - a[k]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, t = l ? Math.max(0, Math.min(1, [0, 1, 2].reduce((q, k) => q + d[k] * (c[k] - a[k]), 0) / l)) : 0; return Math.hypot(...[0, 1, 2].map(k => a[k] + t * d[k] - c[k])) < 0.1; })), R = every.filter(c => !mixed(c));
    if (R.length > 0.006 * every.length) { R.sort((a, b) => a[0] - b[0]); const m = R[R.length >> 1]; // (how much there is of each counts in the whole picture, not only where it is calm)
      N = C.map(() => 0); for (const c of every) { let k = 0, q = 9; C.forEach((a, i) => { const z = d2(a, c); if (z < q) { q = z; k = i; } }); N[k]++; } P = every;
      const k = N.indexOf(Math.min(...N)); if (C.length < n) { C.push(m); N.push(R.length); } else if (n > 1 && N[k] < 0.8 * R.length) { C.splice(k, 1, m); N.splice(k, 1, R.length); } } }
  return { list: C.map((c, i) => ({ lab: c, hex: hexOf(c), share: N[i] / P.length })).filter(x => x.share > 0).sort((a, b) => b.share - a.share), open };
}
const CLEAR = 0.11;      // as far from the background's color everything still belongs to it
// the color all round the edge, if there is one: what "remove the background" takes out
function edge(img) { const { w, h, data } = img, n = new Map(); let all = 0; const see = (x, y) => { const i = 4 * (y * w + x); all++; if (data[i + 3] < 128) return; const k = [0, 1, 2].map(j => data[i + j] >> 4).join(), e = n.get(k) || [0, 0, 0, 0]; e[0]++; for (let j = 0; j < 3; j++) e[j + 1] += data[i + j]; n.set(k, e); };
  for (let x = 0; x < w; x++) { see(x, 0); see(x, h - 1); } for (let y = 0; y < h; y++) { see(0, y); see(w - 1, y); } const t = [...n.values()].sort((a, b) => b[0] - a[0])[0]; if (!t) return null; const c = hexOf(lab(...[1, 2, 3].map(j => Math.round(t[j] / t[0])))), L = labOf(c); let near = 0; for (const e of n.values()) if (far(lab(...[1, 2, 3].map(j => Math.round(e[j] / e[0]))), L) < CLEAR) near += e[0]; return near > 0.55 * all ? c : null; }
// pixel art that came blown up: how many of its points are one pixel (1: none found). Every change of color lies on one grid
function grain(img) {
  const { w, h, data } = img, same = (i, j) => Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2]) + Math.abs(data[i + 3] - data[j + 3]) < 12, gcd = (a, b) => b ? gcd(b, a % b) : a; let g = 0, jumps = 0;
  for (let y = 0; y < h; y += Math.max(1, h >> 6)) for (let x = 1; x < w; x++) if (!same(4 * (y * w + x), 4 * (y * w + x - 1))) { g = gcd(g, x); jumps++; if (g === 1) return 1; }
  for (let x = 0; x < w; x += Math.max(1, w >> 6)) for (let y = 1; y < h; y++) if (!same(4 * (y * w + x), 4 * ((y - 1) * w + x))) { g = gcd(g, y); jumps++; if (g === 1) return 1; }
  return jumps > 3 && g > 1 && w % g === 0 && h % g === 0 ? g : 1;
}
// drawn in flat colors (a pattern, a logo)? Then how many of them, up to MOST; 0 for a photo or a painting
function flats(img) { const { list } = palette(img, MOST), { w, h, data } = img, s = Math.max(1, Math.floor(Math.sqrt(w * h / 12000))); let all = 0, near = 0; for (let y = s >> 1; y < h; y += s) for (let x = s >> 1; x < w; x += s) { const i = 4 * (y * w + x); if (data[i + 3] < 128 || !even(img, x, y)) continue; all++; const c = lab(data[i], data[i + 1], data[i + 2]); if (list.some(q => far(q.lab, c) < 0.045)) near++; } return all > 0.35 * (w / s) * (h / s) && near > 0.9 * all ? Math.max(2, list.filter(c => c.share > 0.004).length) : 0; }
// what suits a picture: few pixels are pixel art; dark on light and hardly anything between is a drawing; everything else a poster
function suits(img) {
  const g = grain(img); if (Math.max(img.w, img.h) / g <= 96) return 'pixels'; const { list } = palette(img, 6); if (!list.length) return 'poster';
  const top = list[0], dark = list.filter(c => c.lab[0] < top.lab[0] - 0.3), gray = list.every(c => Math.hypot(c.lab[1], c.lab[2]) < 0.04 || c.share < 0.01); return gray && top.lab[0] > 0.8 && top.share > 0.6 && dark.length ? 'lines' : 'poster';
}

// ---------------------------------------------------------------- what there is to put a picture on
// Worked out as the model does it (units.js: measures). Drawers that print standing (in one piece, thin) have no front that lies flat: a picture there would need a change of filament on every layer, so they are left out
function faces(get, U) {
  const p = new Proxy({}, { get: (_, k) => get(k) }); if (p.only_bins) return {};
  const s = {}; for (const k of Object.keys(U.def)) s[k] = get(k); const S = U.design(s), m = U.measures(S), x0 = m.x0, W = m.x1 - m.x0, F = [], skipped = [], e = S.front_side_gap || 0, gap = S.covered_drawers ? Math.min(S.drawer_face_clearance, S.cover_gap) : S.drawer_face_clearance;
  const base = m.z0;
  S.drawers.forEach((d, k) => {
    // (a slim drawer at the very bottom reaches 3 mm lower: gridfinidrawer.scad, th_bot)
    const more = k === 0 && d.type === 'slim' ? 3 : 0, low = m.z[k] - m.drop - more, h = m.z[k + 1] - m.z[k] - gap + more;
    if (d.cover || d.type === 'thin' || d.made === 'one_piece') { skipped.push(k); return; }
    F.push({ key: 'front_' + k, part: 'drawer_face', drawer: k, x: e, y: low - base, w: W - 2 * e, h, high: m.face, org: [x0, -m.face, base] });
  });
  const out = {}; if (F.length) out.fronts = { w: W, h: m.z1 - base, faces: F, skipped }; else out.none = skipped;
  const H1 = m.z1 - m.z0 + 2 * m.panel;
  for (const on of ['left', 'right']) out[on] = { w: m.back + m.panel, h: H1, faces: [{ key: on, part: 'cabinet_side_' + on, x: 0, y: 0, w: m.back + m.panel, h: H1, high: 0, org: [on === 'left' ? m.x0 : m.x1, on === 'left' ? m.back + m.panel : 0, m.z0 - m.panel] }] };
  out.top = { w: W, h: m.y1 - m.y0, faces: [{ key: 'top', part: 'cabinet_top', x: 0, y: 0, w: W, h: m.y1 - m.y0, high: m.panel, org: [m.x0, m.y0, m.z1 + m.panel] }] };
  return out;
}
// The surfaces a theme can paint beside those: what one sees of a drawer's sides when it is out (themegeo.js: bands), its handle, and the finger scoop behind the fold-out one.
// Handle and scoop are measured on the front itself (fronts: the same x and y), so a pattern goes on over them. only: [[x, y, w, h]]: nothing beyond these
function moreFaces(get, U, Geo) {
  const s = {}; for (const k of Object.keys(U.def)) s[k] = get(k); if (s.only_bins) return []; const S = U.design(s), m = U.measures(S), F = faces(get, U).fronts, W = m.x1 - m.x0, out = [];
  S.drawers.forEach((d, k) => {
    const b = Geo.side(S, m, d, U), f = F && F.faces.find(x => x.drawer === k);
    if (b) for (const on of ['left', 'right']) out.push({ key: `side_${on}_${k}`, part: 'drawer_side_' + on, drawer: k, x: 0, y: 0, w: b.w, h: b.h, high: m.dt, org: [on === 'left' ? -m.dt : m.gw + m.dt, on === 'left' ? b.w : 0, -m.drop], only: b.bands.map(([x, y, w, h]) => [on === 'left' ? b.w - x - w : x, y, w, h]) });
    // (the floor of the groove the slider runs in: by: where it lies on that side)
    if (b && b.behind) for (const on of ['left', 'right']) out.push({ key: `behind_${on}_${k}`, part: 'drawer_side_' + on, drawer: k, x: 0, y: 0, w: b.behind.w, h: b.behind.h, high: m.dt - SLOT, sunk: SLOT, by: [on === 'left' ? b.w - b.behind.w : 0, b.groove[0]], long: b.w, org: [on === 'left' ? SLOT - m.dt : m.gw + m.dt - SLOT, on === 'left' ? b.behind.w : 0, b.groove[0] - m.drop] });
    if (!f) return; const g = Geo.grips(S, m, d, f.h), mid = f.y + f.h / 2, at = q => ({ x: W / 2 + q.x0, y: mid + q.y0, w: q.x1 - q.x0, h: q.y1 - q.y0 });
    if (g.scoop) out.push({ key: 'scoop_' + k, part: 'drawer_face', drawer: k, ...at(g.scoop), high: m.face - SCOOP, sunk: SCOOP, org: [f.org[0], f.org[1] + SCOOP, f.org[2]], of: f });
    if (g.handle && g.handle.kind === 'fold') out.push({ key: 'handle_' + k, part: 'handles', drawer: k, ...at(g.handle), high: 5.5, org: f.org, of: f });
    if (g.handle && g.handle.kind === 'bar') out.push({ key: 'handle_' + k, part: 'drawer_face_pull', drawer: k, ...at(g.handle), high: m.face + g.handle.reach, org: [f.org[0], f.org[1] - g.handle.reach, f.org[2]], of: f });
  });
  return out;
}
const SLOT = 2.8;      // how deep the floor behind a slider lies under the drawer's side
const SCOOP = 7.95;      // how deep the scoop's floor lies under the front (lib/handles.scad: fp_deep)
// the surface's (x, y) -> where that is on the part as it prints, in the part's own numbers (gridfinidrawer.scad: print_pose), before plater.js moves its middle to 0. side: 1 its outside is up, -1 it lies on the plate
const by = f => f.by || [0, 0];
const POSE = {
  drawer_face: { side: 1, to: f => (x, y) => [x, y - (f.of || f).y] },
  cabinet_side_left: { side: -1, to: f => (x, y) => [-y, f.w - x] },
  cabinet_side_right: { side: -1, to: () => (x, y) => [y, x] },
  cabinet_top: { side: 1, to: () => (x, y) => [x, y] },
  drawer_side_left: { side: 1, to: f => (x, y) => [y + by(f)[1], (f.long || f.w) - x - by(f)[0]] },
  drawer_side_right: { side: 1, to: f => (x, y) => [-y - by(f)[1], x + by(f)[0]] },
  drawer_face_pull: { side: 1, to: f => (x, y) => [x, y - f.of.y] },
  // (the fold-out handles of several drawers can lie on one plate: where this one lies says its mesh. Its upper end is that of the surface)
  handles: { side: 1, to: (f, mesh) => (x, y) => [x - f.x - f.w / 2 + mesh.centre[0], y - f.y - f.h + mesh.centre[1] + mesh.size[1] / 2] },
};
// mm of the picture that the gaps below y have taken (gap: 'squeeze')
const below = (F, y) => { let s = 0, e = 0; for (const f of F) { if (f.y > y) break; s += f.y - e; e = f.y + f.h; } return s; };
const joinedHeight = S => S.faces.reduce((a, f) => a + f.h, 0);

// Where a face is whole and flat: not in its openings (label, handle), on its chamfer or beyond it. V, T: a mesh; to(x, y, z) -> [x, y, height over the face] on the surface. -> free(x, y)
function flat(V, T, face, to) {
  const s = 0.25, w = Math.ceil(face.w / s) + 2, h = Math.ceil(face.h / s) + 2, x0 = face.x - s, y0 = face.y - s, on = new Uint8Array(w * h);
  for (let t = 0; t < T.length; t += 3) {
    const P = [0, 1, 2].map(k => { const i = 3 * T[t + k]; return to(V[i], V[i + 1], V[i + 2]); }); if (P.some(p => Math.abs(p[2]) > 0.02)) continue;
    const q = P.map(p => [(p[0] - x0) / s - 0.5, (p[1] - y0) / s - 0.5]), a = Math.max(0, Math.ceil(Math.min(q[0][1], q[1][1], q[2][1]) - 1e-6)), b = Math.min(h - 1, Math.floor(Math.max(q[0][1], q[1][1], q[2][1]) + 1e-6));
    for (let y = a; y <= b; y++) { let l = 1e9, r = -1e9; for (let k = 0; k < 3; k++) { const [X, Y] = q[k], [Z, W] = q[(k + 1) % 3]; if (Math.min(Y, W) > y + 1e-6 || Math.max(Y, W) < y - 1e-6) continue; for (const x of Math.abs(W - Y) < 1e-9 ? [X, Z] : [X + (Z - X) * (y - Y) / (W - Y)]) { if (x < l) l = x; if (x > r) r = x; } } for (let x = Math.max(0, Math.ceil(l - 1e-6)); x <= Math.min(w - 1, Math.floor(r + 1e-6)); x++) on[y * w + x] = 1; }
  }
  const only = face.only; return (x, y) => { if (only && !only.some(b => x >= b[0] && y >= b[1] && x <= b[0] + b[2] && y <= b[1] + b[3])) return false; const i = Math.round((x - x0) / s - 0.5), j = Math.round((y - y0) / s - 0.5); return i >= 0 && j >= 0 && i < w && j < h && !!on[j * w + i]; };
}
// from the part as it prints (its mesh still has the model's own numbers: mesh.centre), and from the picture's piece of it (at: where that stands in the cabinet)
const BACK = { drawer_face: f => (x, y, z) => [x, y + (f.of || f).y, z - f.high], cabinet_side_left: f => (x, y, z) => [f.w - y, -x, z], cabinet_side_right: () => (x, y, z) => [y, x, z], cabinet_top: f => (x, y, z) => [x, y, z - f.high],
  drawer_side_left: f => (x, y, z) => [(f.long || f.w) - y - by(f)[0], x - by(f)[1], z - f.high], drawer_side_right: f => (x, y, z) => [y - by(f)[0], -x - by(f)[1], z - f.high], drawer_face_pull: f => (x, y, z) => [x, y + f.of.y, z - f.high], handles: (f, m) => (x, y, z) => [x - m.centre[0] + f.x + f.w / 2, y - m.centre[1] - m.size[1] / 2 + f.y + f.h, z - f.high] };
const SEEN = { drawer_face: (f, at) => (x, y, z) => [x - f.org[0], z + at[2] - f.org[2], y - f.org[1]], cabinet_side_left: (f, at) => (x, y, z) => [f.org[1] - y, z + at[2] - f.org[2], x - f.org[0]], cabinet_side_right: (f, at) => (x, y, z) => [y, z + at[2] - f.org[2], f.org[0] - x], cabinet_top: (f, at) => (x, y, z) => [x - f.org[0], y - f.org[1], f.org[2] - z - at[2]],
  drawer_side_left: f => (x, y, z) => [f.org[1] - y, z - f.org[2], x - f.org[0]], drawer_side_right: f => (x, y, z) => [y, z - f.org[2], f.org[0] - x] };
SEEN.handles = SEEN.drawer_face_pull = SEEN.drawer_face;
const flatOf = (mesh, face) => { const c = mesh.centre || [0, 0, 0], to = BACK[face.part](face, mesh); return flat(mesh.V, mesh.T, face, (x, y, z) => to(x + c[0], y + c[1], z + c[2])); };

// ---------------------------------------------------------------- distances on a grid (Felzenszwalb): to the nearest cell that is on, and which one that is
function near(on, w, h) {
  const INF = 1e9, n = Math.max(w, h), d = new Float32Array(w * h), at = new Int32Array(w * h).fill(-1), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), a = new Int32Array(n);
  const line = (len, read, src, write) => {
    let k = -1; for (let q = 0; q < len; q++) { f[q] = read(q); if (f[q] >= INF) continue; a[q] = src(q); let s = -Infinity; while (k >= 0) { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); if (s > z[k]) break; k--; } if (k < 0) s = -Infinity; k++; v[k] = q; z[k] = s; z[k + 1] = Infinity; }
    if (k < 0) { for (let q = 0; q < len; q++) write(q, INF, -1); return; } for (let q = 0, j = 0; q < len; q++) { while (j < k && z[j + 1] < q) j++; const r = v[j]; write(q, (q - r) * (q - r) + f[r], a[r]); }
  };
  for (let x = 0; x < w; x++) line(h, y => on[y * w + x] ? 0 : INF, y => y * w + x, (y, q, s) => { d[y * w + x] = q; at[y * w + x] = s; });
  const row = new Float64Array(w), src = new Int32Array(w);
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) { row[x] = d[y * w + x]; src[x] = at[y * w + x]; } line(w, x => row[x], x => src[x], (x, q, s) => { d[y * w + x] = q; at[y * w + x] = s; }); }
  return { d, at };
}
function parts(on, w, h) {      // connected cells: [which one each cell is in (-1), [cells of each]]
  const id = new Int32Array(w * h).fill(-1), L = []; for (let i = 0; i < w * h; i++) { if (!on[i] || id[i] >= 0) continue; const c = [i], n = L.length; id[i] = n; for (let q = 0; q < c.length; q++) { const j = c[q], x = j % w; for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, j - w, j + w]) if (k >= 0 && k < w * h && on[k] && id[k] < 0) { id[k] = n; c.push(k); } } L.push(c); } return [id, L];
}

// ---------------------------------------------------------------- the picture as few colors on a grid
// LEAST: what is allowed on a face that prints on top, and on one that lies on the plate. There the part's own color goes first (plater.js: first) and the others into the places it leaves, so they are held from all sides.
// But an island of the part's own color stands alone until they come, and a narrow one comes off: a strip of 2 x 20 mm did. alone: such an island is at least so wide at its widest place
const LEAST = { top: { wide: 0.8, area: 2.2, alone: 0 }, plate: { wide: 1.6, area: 30, alone: 5 } };
const leastOf = (layer, face) => { const l = LEAST[POSE[face.part].side > 0 ? 'top' : 'plate']; return { alone: l.alone, wide: Math.max(l.wide, layer.fine || 0), area: Math.max(l.area, ((layer.fine || 0) * 1.6) ** 2) }; };
const nOf = layer => layer.how === 'lines' ? 2 : Math.max(2, Math.min(MOST, layer.n || 3));
function smallFor(img, every) {      // a copy whose points are as big as the cells it is read for (means of squares)
  if (every < 1.6) return img; const f = Math.floor(every), had = (img.less = img.less || new Map()); if (had.has(f)) return had.get(f); const w = Math.max(1, Math.round(img.w / f)), h = Math.max(1, Math.round(img.h / f)), data = new Uint8ClampedArray(4 * w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = [0, 0, 0, 0]; let n = 0; for (let b = Math.floor(y * img.h / h), e = Math.max(b + 1, Math.floor((y + 1) * img.h / h)); b < e; b++) for (let a = Math.floor(x * img.w / w), g = Math.max(a + 1, Math.floor((x + 1) * img.w / w)); a < g; a++) { const i = 4 * (b * img.w + a), q = img.data[i + 3]; s[0] += q * LIN[img.data[i]]; s[1] += q * LIN[img.data[i + 1]]; s[2] += q * LIN[img.data[i + 2]]; s[3] += q; n++; } const j = 4 * (y * w + x); for (let c = 0; c < 3; c++) data[j + c] = s[3] ? un(s[c] / s[3]) : 0; data[j + 3] = s[3] / n; }
  const o = { w, h, data }; had.set(f, o); return o;
}
// pixels side by side: as the person wants them, or as they are in the picture
const colsOf = (layer, img) => { if (layer.cols) return layer.cols; const g = grain(img), c = img.w / g; return c <= 128 ? c : 32; };
function pixelsOf(img, cols) { const g = img.w / cols; return g === 1 ? img : g % 1 === 0 && grain(img) % g === 0 ? (() => { const w = cols, h = Math.round(img.h / g), data = new Uint8ClampedArray(4 * w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) data[4 * (y * w + x) + c] = img.data[4 * (Math.min(img.h - 1, Math.floor((y + 0.5) * g)) * img.w + Math.floor((x + 0.5) * g)) + c]; return { w, h, data }; })() : mean(img, cols, Math.max(1, Math.round(cols * img.h / img.w))); }
function mean(img, w, h) { const data = new Uint8ClampedArray(4 * w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = [0, 0, 0, 0]; let n = 0; const e = Math.max(Math.floor(y * img.h / h) + 1, Math.floor((y + 1) * img.h / h)), g = Math.max(Math.floor(x * img.w / w) + 1, Math.floor((x + 1) * img.w / w)); for (let b = Math.floor(y * img.h / h); b < Math.min(img.h, e); b++) for (let a = Math.floor(x * img.w / w); a < Math.min(img.w, g); a++) { const i = 4 * (b * img.w + a), q = img.data[i + 3]; for (let c = 0; c < 3; c++) s[c] += q * LIN[img.data[i + c]]; s[3] += q; n++; } const j = 4 * (y * w + x); for (let c = 0; c < 3; c++) data[j + c] = s[3] ? un(s[c] / s[3]) : 0; data[j + 3] = s[3] / n; } return { w, h, data }; }

// The label of every cell: 0 the front itself, 1 .. the other colors. A margin of 1 mm lies round the face, so that the part's own edge cuts the picture and not a line of cells
function raster(layer, img, face, o = {}) {
  const S = o.surface || { faces: [face] }, least = leastOf(layer, face), pix = layer.how === 'pixels', cols = pix ? colsOf(layer, img) : 0, tall = img.h / img.w, size = pix ? layer.w / cols : 0, src = (layer.src || []).map(labOf), n = Math.min(nOf(layer), Math.max(1, src.length) + (layer.how === 'relief' ? MOST : 0));
  let cell = o.cell || Math.max(0.2, Math.min(0.3, least.wide / 3)); cell = Math.max(cell, Math.sqrt((face.w + 2) * (face.h + 2) / 1.5e6)); const right = (layer.rot || 0) % 90 === 0; if (pix) cell = size / Math.max(1, Math.ceil(size / cell));
  // (squares of pixel art: the grid lies on them, so they stay exact)
  const squeeze = layer.gap === 'squeeze' && face.part === 'drawer_face' ? below(S.faces, face.y + face.h / 2) : 0, lx = layer.x, ly = layer.y + squeeze, turned = Math.round((layer.rot || 0) / 90) % 2 !== 0, snap = (v, c, half) => pix && right ? c - half - Math.ceil((c - half - v) / cell - 1e-6) * cell : v, hw = layer.w / 2, hh = layer.w * tall / 2;
  const X0 = snap(face.x - 1, lx, turned ? hh : hw), Y0 = snap(face.y - 1, ly, turned ? hw : hh), w = Math.ceil((face.x + face.w + 1 - X0) / cell), h = Math.ceil((face.y + face.h + 1 - Y0) / cell), N = w * h, L = new Uint8Array(N), map = { w, h, cell, x: X0, y: Y0, L, n };
  const im = pix ? pixelsOf(img, cols) : smallFor(img, cell * img.w / layer.w), c = Math.cos((layer.rot || 0) * Math.PI / 180), s = Math.sin((layer.rot || 0) * Math.PI / 180), C = new Float32Array(3 * N), seen = new Uint8Array(N), off = layer.clear && labOf(layer.clear);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = X0 + (i + 0.5) * cell - lx, dy = Y0 + (j + 0.5) * cell - ly; let u = (dx * c + dy * s) / layer.w, v = -(-dx * s + dy * c) / (layer.w * tall); if (layer.mir) u = -u; u += 0.5; v += 0.5; if (layer.rep) { u -= Math.floor(u); v -= Math.floor(v); } if (!(u >= 0 && u < 1 && v >= 0 && v < 1)) continue;
    const k = j * w + i; let q;
    if (pix) { const a = 4 * (Math.min(im.h - 1, Math.floor(v * im.h + 1e-7)) * im.w + Math.min(im.w - 1, Math.floor(u * im.w + 1e-7))); if (im.data[a + 3] < 128) continue; q = lab(im.data[a], im.data[a + 1], im.data[a + 2]); }
    else { const fx = Math.max(0, Math.min(im.w - 1, u * im.w - 0.5)), fy = Math.max(0, Math.min(im.h - 1, v * im.h - 0.5)), a = Math.floor(fx), b = Math.floor(fy), tx = fx - a, ty = fy - b, A = 4 * (b * im.w + a), B = a + 1 < im.w ? A + 4 : A, D = b + 1 < im.h ? 4 * im.w : 0, mix = ch => (im.data[A + ch] * (1 - tx) + im.data[B + ch] * tx) * (1 - ty) + (im.data[A + D + ch] * (1 - tx) + im.data[B + D + ch] * tx) * ty; if (mix(3) < 128) continue; q = lab(Math.round(mix(0)), Math.round(mix(1)), Math.round(mix(2))); }
    if (off && far(q, off) < CLEAR) continue; seen[k] = 1; C[3 * k] = q[0]; C[3 * k + 1] = q[1]; C[3 * k + 2] = q[2];
  }
  const calm = layer.calm === undefined ? 1 : layer.calm; if (!pix && !o.rough && calm > 0 && layer.how !== 'lines') smooth(C, seen, w, h, Math.max(1, Math.round(calm * least.wide * 0.45 / cell)));
  if (layer.how === 'lines') inkOf(C, seen, L, w, h, cell, layer);
  else if (layer.how === 'relief') { const t = o.tones || [0, 1], m = nOf(layer); for (let k = 0; k < N; k++) if (seen[k]) { const q = (C[3 * k] - t[0]) / Math.max(0.05, t[1] - t[0]), f = layer.dark ? 1 - q : q; L[k] = Math.max(0, Math.min(m - 1, Math.floor(f * m * 0.9999))); } }
  else for (let k = 0; k < N; k++) if (seen[k]) { let b = 0, m = 1e9; for (let i = 0; i < src.length; i++) { if (!src[i]) continue; const a = src[i], q = 0.8 * (C[3 * k] - a[0]) ** 2 + 1.5 * ((C[3 * k + 1] - a[1]) ** 2 + (C[3 * k + 2] - a[2]) ** 2); if (q < m) { m = q; b = i; } } L[k] = b; }
  if (o.same) for (let k = 0; k < N; k++) if (o.same[L[k]]) L[k] = 0;
  // (cut into a face that lies on the plate, a line is a small bridge: a wide dark area becomes its outline, 2 mm wide)
  if (layer.ink === 'groove' && layer.how === 'lines' && POSE[face.part].side < 0) { const on = new Uint8Array(N); for (let k = 0; k < N; k++) on[k] = L[k] ? 0 : 1; const d = near(on, w, h).d, q = (2 / cell) ** 2; for (let k = 0; k < N; k++) if (d[k] > q && d[k] < 1e9) L[k] = 0; }
  const free = o.free ? cellsFree(map, o.free) : null; clean(map, least, layer.how === 'relief' ? null : src, free, layer.how === 'lines' || !pix, o.rough ? 1 : 3); return map;
}
// a map that somebody else has drawn (a theme: Themes.map), made printable for this face. Where nothing may be (free) the part's own edge ends the picture, or outside `only` its own color
// A theme is drawn exactly, so every small thing in it is meant: a star, a light, a seed. Sliced and measured with a 0.4 mm nozzle (1 January 2027): dots print from 0.6 mm across, well from 0.9; lines from 0.5. So on a face that
// prints on top a dot stays from 0.9 mm on, and a smaller one grows to 1 mm. Nothing is left out without a word
const DOT = { wide: 0.5, area: 0.5, alone: 0, grow: 1.05, from: 0.9, exact: true };
function dots(m, inside) {
  const { w, h, L, cell, n } = m, N = w * h, on = new Uint8Array(N), K = L.slice(), R = DOT.grow / 2 / cell, todo = [], kept = new Uint16Array(N); let k = 0;
  for (let l = 0; l < n; l++) { let any = false; for (let i = 0; i < N; i++) { on[i] = K[i] === l ? 1 : 0; any = any || on[i] === 1; } if (!any) continue; const C = parts(on, w, h)[1]; if (!C.some(c => c.length * cell * cell < 6)) continue; const off = on.map(v => 1 - v), d = near(off, w, h).d;
    for (const c of C) { if (c.length * cell * cell >= 6) continue; k = k % 65000 + 1; for (const i of c) kept[i] = k; let x0 = w, x1 = 0, y0 = h, y1 = 0, x = 0, y = 0, r = 0, ok = true; for (const i of c) { const a = i % w, b = (i - a) / w; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); x += a; y += b; r = Math.max(r, d[i]); if (!inside(i)) ok = false; } if (!ok || 2 * Math.sqrt(r) - 1 >= DOT.from / cell - 0.2 || Math.max(x1 - x0, y1 - y0) + 1 > 3.6 / cell) continue; todo.push([l, x / c.length, y / c.length, c.length, k]); } }
  // (nothing grows over another small thing: that one is meant as well)
  for (const [l, x, y, , own] of todo.sort((a, b) => b[3] - a[3])) for (let b = Math.floor(y - R); b <= y + R + 1; b++) for (let a = Math.floor(x - R); a <= x + R + 1; a++) if (a >= 0 && b >= 0 && a < w && b < h && (a - x) ** 2 + (b - y) ** 2 <= R * R + 0.3 && inside(b * w + a) && (!kept[b * w + a] || kept[b * w + a] === own)) L[b * w + a] = l;
}
function tidyMap(m, face, free, o = {}) {
  // (one that knows every place, m.at, goes on under label and handle and round the edge, and is tidied as if they were not there: otherwise its lines would spread along them)
  const small = o.exact && POSE[face.part].side > 0, least = small ? DOT : { ...leastOf(o, face), exact: !!o.exact }, F = free && !m.at ? cellsFree(m, free) : null; if (face.only) for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const x = m.x + (i + 0.5) * m.cell, y = m.y + (j + 0.5) * m.cell; if (!face.only.some(b => x >= b[0] - 1 && y >= b[1] - 1 && x <= b[0] + b[2] + 1 && y <= b[1] + b[3] + 1)) m.L[j * m.w + i] = 0; }
  if (small && !o.rough) dots(m, i => !F || F[i] === 1); clean(m, least, o.colors || null, F, true, o.rough ? 1 : 3); if (face.only) for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const x = m.x + (i + 0.5) * m.cell, y = m.y + (j + 0.5) * m.cell; if (!face.only.some(b => x >= b[0] && y >= b[1] && x <= b[0] + b[2] && y <= b[1] + b[3])) m.L[j * m.w + i] = 0; } return m;
}
function cellsFree(m, f) { const a = new Uint8Array(m.w * m.h); for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) a[j * m.w + i] = f(m.x + (i + 0.5) * m.cell, m.y + (j + 0.5) * m.cell) ? 1 : 0; return a; }
// evens out a photo but keeps its edges (Kuwahara): each cell takes the mean of the calmest of the four squares it is a corner of
function smooth(C, seen, w, h, r) {
  const W = w + 1, S = [0, 1, 2, 3, 4].map(() => new Float64Array(W * (h + 1)));
  for (let y = 0; y < h; y++) { const s = [0, 0, 0, 0, 0]; for (let x = 0; x < w; x++) { const k = y * w + x; if (seen[k]) { for (let c = 0; c < 3; c++) s[c] += C[3 * k + c]; s[3]++; s[4] += C[3 * k] ** 2 + C[3 * k + 1] ** 2 + C[3 * k + 2] ** 2; } for (let c = 0; c < 5; c++) S[c][(y + 1) * W + x + 1] = S[c][y * W + x + 1] + s[c]; } }
  const out = new Float32Array(C.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (!seen[k]) continue; let best = 1e9; for (const [a, b] of [[x - r, y - r], [x, y - r], [x - r, y], [x, y]]) { const x0 = Math.max(0, a), y0 = Math.max(0, b), x1 = Math.min(w, a + r + 1), y1 = Math.min(h, b + r + 1), g = c => S[c][y1 * W + x1] - S[c][y0 * W + x1] - S[c][y1 * W + x0] + S[c][y0 * W + x0], n = g(3); if (!n) continue; const m = [g(0) / n, g(1) / n, g(2) / n], v = g(4) / n - m[0] ** 2 - m[1] ** 2 - m[2] ** 2; if (v < best - 1e-9) { best = v; out[3 * k] = m[0]; out[3 * k + 1] = m[1]; out[3 * k + 2] = m[2]; } } }
  C.set(out);
}
// a drawing: what is clearly darker than what lies round it (so a shadow across a photo of a drawing does not count), and what is simply dark
function inkOf(C, seen, L, w, h, cell, layer) {
  const W = w + 1, S = new Float64Array(W * (h + 1)), n = new Float64Array(W * (h + 1)), r = Math.max(3, Math.round(6 / cell)), bias = 0.085 * (2 - Math.min(1.8, layer.ink_more || 1)); for (let y = 0; y < h; y++) { let a = 0, b = 0; for (let x = 0; x < w; x++) { const k = y * w + x; if (seen[k]) { a += C[3 * k]; b++; } S[(y + 1) * W + x + 1] = S[y * W + x + 1] + a; n[(y + 1) * W + x + 1] = n[y * W + x + 1] + b; } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (!seen[k]) continue; const x0 = Math.max(0, x - r), y0 = Math.max(0, y - r), x1 = Math.min(w, x + r + 1), y1 = Math.min(h, y + r + 1), g = A => A[y1 * W + x1] - A[y0 * W + x1] - A[y1 * W + x0] + A[y0 * W + x0]; L[k] = C[3 * k] < g(S) / g(n) - bias || C[3 * k] < 0.34 ? 1 : 0; }
}

// Makes the map printable: nothing narrower than `wide`, no crumbs. A narrow thing that is long is a line that was meant, and becomes wide enough; the thin rim that a soft edge leaves between two colors is not, and goes
function clean(m, least, colors, free, thicken, rounds) {
  const { w, h, L, cell, n } = m, N = w * h, W = Math.max(1, least.wide / cell), thr = (W + 1) / 2 - 0.02, on = new Uint8Array(N), crumbs = least.area / cell / cell, inside = i => !free || free[i];
  for (let t = 0; t < rounds; t++) {
    const bad = new Uint8Array(N), add = []; let any = false; const size = new Array(n).fill(0); for (let i = 0; i < N; i++) if (inside(i)) size[L[i]]++;
    for (const l of size.map((_, i) => i).filter(i => size[i]).sort((a, b) => size[a] - size[b])) {
      // (what lies outside the face counts as a wall for something narrow there: it would be cut to a sliver. The margin round the map does not)
      for (let i = 0; i < N; i++) on[i] = L[i] !== l || !inside(i) ? 1 : 0; const a = near(on, w, h).d; for (let i = 0; i < N; i++) on[i] = a[i] >= thr * thr ? 1 : 0; const b = near(on, w, h).d, far1 = (thr * 1.45) ** 2;
      const thin = new Uint8Array(N); let some = false; for (let i = 0; i < N; i++) if (L[i] === l && inside(i) && b[i] > far1) { thin[i] = 1; some = true; }
      if (some) for (const c of parts(thin, w, h)[1]) {
        any = true; let keep = false;
        if (thicken && t === 0 && c.length > 4) {
          const q = new Map(); let sum = 0, edge = 0; for (const i of c) { const x = i % w; for (const k of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (k >= 0 && k < N && L[k] !== l && inside(k)) { q.set(L[k], (q.get(L[k]) || 0) + 1); sum++; } edge = Math.max(edge, a[i]); }
          const two = [...q].sort((x, y) => y[1] - x[1]), rim = !least.exact && colors && two.length > 1 && two[1][1] > 0.2 * sum && colors[l] && colors[two[0][0]] && colors[two[1][0]] && far(colors[l], colors[two[0][0]]) + far(colors[l], colors[two[1][0]]) < 1.35 * far(colors[two[0][0]], colors[two[1][0]]), width = Math.max(1, 2 * Math.sqrt(edge) - 1);
          if (!rim && c.length / width * cell > Math.max(3, 3.5 * least.wide) && (least.exact || l > 0 || two.length === 1) && width * cell > 0.25) { keep = true; add.push([l, c, Math.ceil((W - width) / 2 + 0.3)]); }
        }
        if (!keep) for (const i of c) bad[i] = 1;
      }
      for (let i = 0; i < N; i++) on[i] = L[i] === l && inside(i) && !bad[i] ? 1 : 0; { const C = parts(on, w, h)[1], most = Math.max(0, ...C.map(c => c.length)), wide = ((least.alone / cell + 1) / 2) ** 2, lone = c => l === 0 && least.alone && c.length < most && !c.some(i => a[i] >= wide); for (const c of C) if (c.length < crumbs || lone(c)) { any = true; for (const i of c) bad[i] = 1; } }
    }
    if (!any) break; for (let i = 0; i < N; i++) on[i] = bad[i] || !inside(i) ? 0 : 1; const { at } = near(on, w, h); if (at[0] < 0) break; const K = L.slice(); for (let i = 0; i < N; i++) if (bad[i]) L[i] = K[at[i]];
    for (const [l, c, g] of add) { for (const i of c) { const x = i % w, y = (i - x) / w; for (let b = -g; b <= g; b++) for (let a = -g; a <= g; a++) { if (a * a + b * b > g * g + 0.5) continue; const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < h && inside(Y * w + X)) L[Y * w + X] = l; } } }
  }
  // what lies under the label, in the holes and beyond the edge goes on with what is next to it: there the part itself ends the picture
  if (free) { for (let i = 0; i < N; i++) on[i] = free[i]; const { at } = near(on, w, h); if (at[0] >= 0 || at.some(v => v >= 0)) { const K = L.slice(); for (let i = 0; i < N; i++) if (!free[i]) L[i] = K[at[i]]; } }
  // two cells of one color that touch only at a corner: one more cell joins them (or else an outline would cross itself)
  for (let again = true, t = 0; again && t < 8; t++) { again = false; for (let y = 0; y + 1 < h; y++) for (let x = 0; x + 1 < w; x++) { const i = y * w + x, a = L[i], b = L[i + 1], c = L[i + w], d = L[i + w + 1]; if (a === d && a !== b && a !== c) { L[i + 1] = a; again = true; } else if (b === c && b !== a && b !== d) { L[i] = b; again = true; } } }
}

// Heights (mm over the face, on a grid as a map) as layers: 0.2 mm is a step in any print, so slopes and round forms are stairs of outlines, one for each layer. up, down: how many at the most. What is too narrow to print goes.
// -> { shape (trace of the stairs, nested), up, down, area: [mm2 of each layer], grid }, or null: it is flat. Label l stands for l - down layers
// Heights may go to the very edge of a front, as an upright wall on its widest outline: the rounded edge under them is filled (scad: rim). RIM: how far in it reaches, mm; DEEP: and how deep, down to where the outline is at its widest
const RIM = 2.8, DEEP = 4, OPEN = 'offset(r=0.4)offset(delta=-0.4)', ROUND = 'offset(r=0.4)offset(r=-0.4)', rim = (F, f, face) => { for (let j = 0; j < f.h; j++) { const y = f.y + (j + 0.5) * f.cell; for (let i = 0; i < f.w; i++) { const x = f.x + (i + 0.5) * f.cell, d = Math.min(y - face.y, face.y + face.h - y), e = Math.min(x - face.x, face.x + face.w - x); if (d > 0 && e > 0 && (d < RIM || e < 6.2)) /* (left and right a front is rounded over nearly 6 mm) */ F[j * f.w + i] = 1; } } };
function stairs(f, face, free, o = {}) {
  const { w, h, cell } = f, N = w * h, S = new Int8Array(N), h1 = o.step || H, F = free ? cellsFree(f, free) : null; if (F && o.edge) rim(F, f, face);
  let up = 0, down = 0; for (let i = 0; i < N; i++) { const s = F && !F[i] ? 0 : Math.max(-100, Math.min(100, Math.round(f.H[i] / h1))); S[i] = s; if (s > up) up = s; if (-s > down) down = -s; } if (!up && !down) return null;
  // (beyond the edge it goes on as it is there, and is cut off later: otherwise the land would step back by a cell all along the edge)
  if (o.edge) { const c = (v, a, b) => Math.max(a, Math.min(b, v)), x0 = Math.ceil((face.x - f.x) / cell + 0.3), x1 = Math.floor((face.x + face.w - f.x) / cell - 1.3), y0 = Math.ceil((face.y - f.y) / cell + 0.3), y1 = Math.floor((face.y + face.h - f.y) / cell - 1.3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < x0 || x > x1 || y < y0 || y > y1) S[y * w + x] = S[c(y, y0, y1) * w + c(x, x0, x1)]; }
  const thr = (Math.max(1, 0.8 / cell) + 1) / 2 - 0.02, on = new Uint8Array(N), L = new Uint8Array(N).fill(down);
  // (every layer by itself: what stands at least so high, without needles; what is cut at least so deep, without slits that close)
  const open1 = test => { for (let i = 0; i < N; i++) on[i] = test(S[i]) ? 0 : 1; if (o.rough || o.block) return i => !on[i]; const a = near(on, w, h).d; for (let i = 0; i < N; i++) on[i] = a[i] >= thr * thr ? 1 : 0; const b = near(on, w, h).d; return i => b[i] < (thr * 1.3) ** 2 && test(S[i]); };
  for (let k = 1; k <= up; k++) { const t = open1(s => s >= k); for (let i = 0; i < N; i++) if (t(i) && L[i] === down + k - 1) L[i] = down + k; } for (let k = 1; k <= down; k++) { const t = open1(s => s <= -k); for (let i = 0; i < N; i++) if (t(i) && L[i] === down - k + 1) L[i] = down - k; }
  const m = { w, h, cell, x: f.x, y: f.y, L, n: up + down + 1 }, area = new Array(m.n).fill(0); for (let i = 0; i < N; i++) area[L[i]] += cell * cell; return { shape: trace(m, !o.rough), ...(h1 < H && !o.rough && !o.block ? { high: k => levelAt(f.H, m, S, k, down, h1) } : {}), up, down, area, grid: m, edge: !!o.edge, step: h1, block: !!o.block };
}

// land in fine layers: the outline of everything that is at least k layers high, drawn through the measured heights themselves. On a slope a dozen outlines lie side by side; from the squares of the map they were fine staircases, and the nozzle stopped at every corner:
// sliced, 1 January 2027, a front with its handle took 25 minutes longer. What the map has tidied away stays away
function levelAt(Z, m, S, k, down, h1) {
  const { w, h, cell, L } = m, W = w + 2, V = new Float32Array(W * (h + 2)).fill(-1); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, v = Math.round(Z[i] / h1) === S[i] ? Z[i] / h1 - k + 0.5 : S[i] - k + 0.5; V[(y + 1) * W + x + 1] = L[i] >= down + k ? Math.max(0.05, Math.min(3, v)) : Math.min(-0.05, Math.max(-3, v)); }
  const next = new Map(), at = new Map(), r3 = v => Math.round(v * 1000) / 1000, pt = (i, j, side) => { const e = 2 * i + side; if (!at.has(e)) { const t = V[i] / (V[i] - V[j]), x = i % W, y = (i - x) / W; at.set(e, [m.x + (x - 0.5 + (side ? 0 : t)) * cell, m.y + (y - 0.5 + (side ? t : 0)) * cell]); } return e; };
  // (every piece runs with the high ground on its left, so each crossing has one way in and one way out)
  for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) { const a = y * W + x, b = a + 1, c = b + W, d = a + W, n = (V[a] > 0 ? 1 : 0) | (V[b] > 0 ? 2 : 0) | (V[c] > 0 ? 4 : 0) | (V[d] > 0 ? 8 : 0); if (n === 0 || n === 15) continue;
    const s = () => pt(a, b, 0), r = () => pt(b, c, 1), t = () => pt(d, c, 0), l = () => pt(a, d, 1), go = (p, q) => next.set(p, q), mid = V[a] + V[b] + V[c] + V[d] > 0;
    if (n === 1) go(s(), l()); else if (n === 2) go(r(), s()); else if (n === 3) go(r(), l()); else if (n === 4) go(t(), r()); else if (n === 6) go(t(), s()); else if (n === 7) go(t(), l()); else if (n === 8) go(l(), t()); else if (n === 9) go(s(), t()); else if (n === 11) go(r(), t()); else if (n === 12) go(l(), r()); else if (n === 13) go(s(), r()); else if (n === 14) go(l(), s());
    else if (n === 5) { if (mid) { go(s(), r()); go(t(), l()); } else { go(s(), l()); go(t(), r()); } } else if (mid) { go(l(), s()); go(r(), t()); } else { go(r(), s()); go(l(), t()); } }
  const out = []; for (const e of [...next.keys()]) { if (!next.has(e)) continue; const p = []; let q = e; while (next.has(q)) { p.push(at.get(q)); const n = next.get(q); next.delete(q); q = n; } if (p.length < 4) continue; p.push(p[0]); const g = thinOut(p, true, 0.03).map(([x, y]) => [r3(x), r3(y)]); g.pop(); if (g.length > 2) out.push(g); } return out;
}
// ---------------------------------------------------------------- outlines. Every line between two colors is drawn once and belongs to both, so they fit each other to the last digit
function trace(m, soft = true) {
  const { w, h, L, cell } = m, W = w + 1, VN = W * (h + 1), lab_ = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? VOID : L[y * w + x], R = new Uint8Array(VN), U = new Uint8Array(VN);      // R: the edge from here to the right is a border; U: upwards
  for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) { const i = y * W + x; if (x < w && lab_(x, y - 1) !== lab_(x, y)) R[i] = 1; if (y < h && lab_(x - 1, y) !== lab_(x, y)) U[i] = 1; }
  const deg = i => { const x = i % W; return (x < w ? R[i] : 0) + (i < W * h ? U[i] : 0) + (x ? R[i - 1] : 0) + (i >= W ? U[i - W] : 0); }, arcs = [];
  const step = i => { const x = i % W; if (x < w && R[i]) { R[i] = 0; return [i + 1, 0]; } if (i < W * h && U[i]) { U[i] = 0; return [i + W, 1]; } if (x && R[i - 1]) { R[i - 1] = 0; return [i - 1, 2]; } if (i >= W && U[i - W]) { U[i - W] = 0; return [i - W, 3]; } return null; };
  const sides = (i, d) => { const x = i % W, y = (i - x) / W; return d === 0 ? [lab_(x, y), lab_(x, y - 1)] : d === 1 ? [lab_(x - 1, y), lab_(x, y)] : d === 2 ? [lab_(x - 1, y - 1), lab_(x - 1, y)] : [lab_(x, y - 1), lab_(x - 1, y - 1)]; };      // left and right of the way
  const D0 = new Uint8Array(VN); for (let i = 0; i < VN; i++) D0[i] = deg(i);
  const walk = i => { const a = step(i); if (!a) return false; const P = [i, a[0]], [l, r] = sides(i, a[1]); let k = a[0]; while (D0[k] === 2 && k !== i) { const q = step(k); if (!q) break; k = q[0]; P.push(k); } arcs.push({ l, r, P }); return true; };
  for (let i = 0; i < VN; i++) if (D0[i] > 2) while (walk(i)); for (let i = 0; i < VN; i++) if (D0[i] === 2) while (walk(i));
  const r3 = v => Math.round(v * 1000) / 1000;
  for (const a of arcs) {
    const shut = a.P[0] === a.P[a.P.length - 1]; let p = a.P.map(i => [i % W, Math.floor(i / W)]);
    if (soft && a.l !== VOID && a.r !== VOID && p.length > 4) { for (let t = 0; t < 4; t++) p = p.map((q, i) => { if (!shut && (i === 0 || i === p.length - 1)) return q; const o = p[i ? i - 1 : p.length - 2], n = p[i < p.length - 1 ? i + 1 : 1]; return [(o[0] + 2 * q[0] + n[0]) / 4, (o[1] + 2 * q[1] + n[1]) / 4]; }); }
    // (m.at: the drawing itself tells the label of any place. Then each point of the line goes to where the two really meet, at most one cell away: a great arc is round and no fine staircase. Ends, where three meet, stay; so
    // does a point whose two sides are not these two labels any more, because clean() has changed something there. The line belongs to both, so they still fit)
    const exact = soft && m.at && a.l !== VOID && a.r !== VOID && p.length > 4; if (exact) { const n = p.length - 1, at = (x, y) => m.at(m.x + x * cell, m.y + y * cell); p = p.map((q, i) => { if (!shut && (i === 0 || i === n)) return q; const o = p[i ? i - 1 : n - 1], e = p[i < n ? i + 1 : 1]; let u = e[1] - o[1], v = o[0] - e[0]; const l = Math.hypot(u, v); if (l < 1e-6) return q; u /= l; v /= l; if (at(q[0] - u, q[1] - v) !== a.l || at(q[0] + u, q[1] + v) !== a.r) return q; let lo = -1, hi = 1; for (let t = 0; t < 7; t++) { const c = (lo + hi) / 2; if (at(q[0] + c * u, q[1] + c * v) === a.l) lo = c; else hi = c; } const c = (lo + hi) / 2; return [q[0] + c * u, q[1] + c * v]; }); }
    a.p = thinOut(p, shut, exact ? 0.015 / cell : soft ? 0.05 / cell : 1e-6).map(q => [r3(m.x + q[0] * cell), r3(m.y + q[1] * cell)]); a.a = a.P[0]; a.b = a.P[a.P.length - 1]; delete a.P;
  }
  // closed lines round all cells whose label fits `of`
  const loops = of => {
    const use = [], at = new Map(); for (const a of arcs) { const l = a.l !== VOID && of(a.l), r = a.r !== VOID && of(a.r); if (l === r) continue; const e = l ? { a: a.a, b: a.b, p: a.p } : { a: a.b, b: a.a, p: a.p.slice().reverse() }; use.push(e); if (!at.has(e.a)) at.set(e.a, []); at.get(e.a).push(e); }
    const out = []; for (const e of use) { if (e.used) continue; const pts = []; let c = e; do { c.used = true; for (let i = 0; i < c.p.length - 1; i++) pts.push(c.p[i]); c = (at.get(c.b) || []).find(x => !x.used); } while (c && c !== e && pts.length); if (pts.length > 2) out.push(pts); } return out;
  };
  return { n: m.n, arcs, loops, points: arcs.reduce((a, x) => a + x.p.length, 0) };
}
function thinOut(p, shut, tol) {      // Douglas-Peucker; a closed line is opened at the two points furthest apart
  const t2 = tol * tol, keep = new Uint8Array(p.length), run = (a, b) => { const st = [[a, b]]; while (st.length) { const [i, j] = st.pop(); let m = t2, k = -1; const [x, y] = p[i], dx = p[j][0] - x, dy = p[j][1] - y, l = dx * dx + dy * dy; for (let q = i + 1; q < j; q++) { const ax = p[q][0] - x, ay = p[q][1] - y, t = l ? Math.max(0, Math.min(1, (ax * dx + ay * dy) / l)) : 0, d = (ax - t * dx) ** 2 + (ay - t * dy) ** 2; if (d > m) { m = d; k = q; } } if (k > 0) { keep[k] = 1; st.push([i, k], [k, j]); } } };
  keep[0] = keep[p.length - 1] = 1; if (shut) { let k = 0, m = -1; for (let i = 1; i < p.length - 1; i++) { const d = (p[i][0] - p[0][0]) ** 2 + (p[i][1] - p[0][1]) ** 2; if (d > m) { m = d; k = i; } } keep[k] = 1; run(0, k); run(k, p.length - 1); } else run(0, p.length - 1);
  return p.filter((_, i) => keep[i]);
}

// ---------------------------------------------------------------- how deep each color goes, in layers
// Light plastic lets what is under it shine through. Filament painters measure it: some 0.2 to 0.6 mm hide everything for black and dark ones, 3 to 5 mm and more for white and yellow. So dark goes two layers deep, others three, light over dark four.
// Never more: the solid skin of a front is five layers, and the outlines of a color have to stand on one that is whole (with five the gate found them over the infill)
const deep = (hex, under) => { const L = labOf(hex)[0], u = labOf(under)[0]; return L < 0.42 ? 2 : L > u + 0.3 && u < 0.6 ? 4 : 3; };

// ---------------------------------------------------------------- the part is cut
// job: { part, face, shape (trace), how, ink, n, depth: [layers of each label], at: [x, y, z] that plater.js took off }. One run of the engine gives all bodies, each FAR higher than the one before
const FAR = 40;
// how many layers a part so high is printed in: the slicer looks at the middle of each one, and it has to lie below the top (8.9 mm are 44 layers, sliced)
const layersOf = h => Math.ceil(h / H - 0.5 - 1e-3);
const poly = (loops, to) => { const P = [], Q = []; for (const l of loops) { Q.push(l.map((_, i) => P.length + i)); for (const q of l) { const [x, y] = to(q[0], q[1]); P.push(`[${Math.round(x * 1000) / 1000},${Math.round(y * 1000) / 1000}]`); } } return `polygon([${P.join()}],[${Q.map(q => `[${q.join()}]`).join()}]);`; };
function scad(jobs, mesh) {
  const c = mesh.centre || [0, 0, 0], out = ['module part()import("/part.stl",convexity=20);'], cuts = [], bodies = [], adds = [], digs = [], trims = []; let way = 0;
  for (const j of jobs) {
    const S = POSE[j.part], f = S.to(j.face, mesh), to = (x, y) => { const [a, b] = f(x, y); return [a - c[0], b - c[1]]; }, h = j.face.high, all = layersOf(h), m = way++, K = [];
    // heights: layers on the face and cut into it; they stand on the last whole layer of the part
    const g = j.field, rise = g ? g.up : 0, sink = g ? g.down : 0, h1 = g ? g.step : H; if (g) {      // (h1: how high one step is)
      const z0 = all * H; if (g.block) {      // (a top that stands there as a block, land_top.scad: what is over the land goes)
        const up = []; for (let n = 1; n <= rise; n++) { const L = g.high && !g.block ? g.high(n) : g.shape.loops(l => l >= sink + n); if (L.length) { out.push(`module u${m}_${n}()${poly(L, to)}`); up.push(`translate([0,0,${r4(z0 + (n - 1) * h1 - 0.1)}])linear_extrude(${r4(h1 + 0.1)})${OPEN}u${m}_${n}();`); } } trims.push(`union(){translate([-600,-600,-1])cube([1200,1200,${r4(z0 + 1)}]);${up.join('')}}`);
      } else for (let n = 1; n <= rise; n++) { const L = g.high && !g.block ? g.high(n) : g.shape.loops(l => l >= sink + n); if (L.length) { out.push(`module u${m}_${n}()${poly(L, to)}`); if (g.edge && n === 1) adds.push(`translate([0,0,${r4(z0 - DEEP)}])linear_extrude(${r4(DEEP)})intersection(){u${m}_1();rim${m}();low${m}();}`); adds.push(`translate([0,0,${r4(z0 + (n - 1) * h1 - 0.1)}])linear_extrude(${r4(h1 + 0.1)})${g.edge ? g.high ? /* (the smooth outlines of fine land meet the edge at any angle, and at a very sharp one an offset with corners shot out of the front as a spike of 40 mm: Mount Fuji, 1 January 2027. So round, and cut to the front once more) */ `intersection(){rim${m}();${ROUND}intersection(){u${m}_${n}();rim${m}();}}` : `${OPEN}intersection(){u${m}_${n}();rim${m}();}` : `u${m}_${n}();`}`); } }
      for (let n = 1; n <= sink; n++) { const L = g.shape.loops(l => l <= sink - n); if (L.length) { out.push(`module d${m}_${n}()${poly(L, to)}`); digs.push(`translate([0,0,${r4(z0 - n * h1)}])linear_extrude(${r4(n === 1 ? h1 + 0.5 : h1 + 0.01)})d${m}_${n}();`); } }
      // (rim: all that the land may stand on: the widest outline, where the front is solid from there up, and the face itself, which closes the pockets of the joints behind it)
      if (g.edge) { const at = d => `projection(cut=true)translate([0,0,${r4(d - h)}])part();`, up = s => `offset(r=0.5)offset(delta=-0.5)${s}`; /* (without slivers beside a notch) */ out.push(`module low${m}()${up(at(DEEP))}`, `module rim${m}()union(){${at(1.3)}offset(r=0.8)offset(${g.high ? 'r' : 'delta'}=-0.8)intersection(){u${m}_1();low${m}();}}`); /* (1.3 under the face the front is whole; outside of that land stands only where it is at least 1.6 mm wide: no crumbs) */ }
      out.push(`module over${m}()translate([0,0,-5])linear_extrude(${r4(h + 60)})projection(cut=true)translate([0,0,${r4(-(h + 0.15))}])part();`);
    }
    for (let k = 1; k < j.n; k++) { const L = j.shape.loops(l => j.nest ? l >= k : l === k); if (!L.length) continue; K.push(k); out.push(`module p${m}_${k}()${poly(L, to)}`); }
    if (!K.length) continue;
    // the finger scoop: a face deep in the front. Its color lies under its own floor and ends where the floor does: what stands higher round it is left alone
    if (j.face.sunk && !g) out.push(`module over${m}()translate([0,0,-5])linear_extrude(${r4(h + 20)})projection(cut=true)translate([0,0,${r4(-(h + 0.3))}])part();`);
    // (only up to the face itself: a handle or a rim that stands on it keeps the part's own color. And cut where a layer begins: a part is seldom a whole number of layers high)
    // with heights a color lies as deep under the real surface everywhere, step by step: the solid skin of the part rises and sinks with it, and below that is only infill
    const over1 = g && h1 < H ? 0.11 : 0.02;      // (a face is 8.9 mm high and its fine layers begin at 8.8: there is one more of them, and it printed the front's own color over everything level with the face)
    const skins = new Set(), skin = t => { if (!skins.has(t)) { skins.add(t); const up = []; for (let n = -sink; n <= rise; n++) { const L = g.shape.loops(l => l === sink + n); if (L.length) up.push(`translate([0,0,${r4(all * H + n * h1 - t)}])linear_extrude(${r4(t + over1)})${poly(L, to)}`); } out.push(`module s${m}_${Math.round(t * 10)}(){${up.join('')}}`); } return `s${m}_${Math.round(t * 10)}();`; };
    const slab = k => { const t = j.depth[k] * H; if (g) return `difference(){intersection(){${skin(t)}translate([0,0,-1])linear_extrude(${r4(h + 30)})p${m}_${k}();}${g.block ? '' : `over${m}();`}}`; const s = S.side > 0 ? `translate([0,0,${r4(all * H - t)}])linear_extrude(${r4(h + 0.02 - all * H + t)})p${m}_${k}();` : `translate([0,0,-1])linear_extrude(${r4(1 + t)})p${m}_${k}();`; const e = S.side < 0 && j.wrap ? /* round the front edge of a cabinet's side: there a color goes through the whole strip that one sees beside the drawers */ `union(){${s}translate([0,0,-1])linear_extrude(${r4(1 + Math.round(j.wrap / H) * H)})intersection(){p${m}_${k}();${poly([j.part === 'cabinet_side_left' ? [[j.face.w - 3, -2], [j.face.w + 2, -2], [j.face.w + 2, j.face.h + 2], [j.face.w - 3, j.face.h + 2]] : [[-2, -2], [3, -2], [3, j.face.h + 2], [-2, j.face.h + 2]]], to)}}}` : s; return j.face.sunk ? `difference(){${s}over${m}();}` : e; };
    if (j.how === 'relief') {
      // steps on the front: they stand where its outermost face is, clear of its edge and its openings
      out.push(`module face${m}()offset(delta=-0.4)projection(cut=true)translate([0,0,${r4(-(h - 0.1))}])part();`);
      const stepAt = (k, low) => `translate([0,0,${r4(k === 1 ? h - 0.05 : h + (k - 1) * STEP - low)}])linear_extrude(${r4(STEP + (k === 1 ? 0.05 : low))})intersection(){p${m}_${k}();face${m}();}`;
      if (j.ink === 'steps') K.forEach(k => bodies.push([j, k, `difference(){${stepAt(k, 0)}part();}`])); else adds.push(...K.map(k => stepAt(k, 0.01)));
    } else if (g && j.bands && !g.block && j.ink !== 'groove') {
      // color by height (bands: [[up to, mm, label]]): a layer of the land is all of one color, so the printer changes its filament only from step to step. Only where the land is flat on the face the map decides, and for letters, which stand on it
      const z0 = all * H, bandAt = z => (j.bands.find(([t]) => z <= t + 1e-6) || j.bands[j.bands.length - 1])[1], own = new Set(j.bands.map(b => b[1])), words = K.filter(k => !own.has(k) && k !== j.lakes), flat = g.shape.loops(l => l === sink); if (flat.length) out.push(`module f${m}()${poly(flat, to)}`);
      const sea = j.lakes, lake = sea !== undefined ? j.shape.loops(l => l === sea) : []; if (lake.length) { if (!sea) out.push(`module p${m}_0()${poly(lake, to)}`); } /* (lakes: water that lies higher than the front. It has its own color two steps deep, and everywhere else the band goes on. Where the front itself is the water, that is left standing) */
      const blue = lake.length ? `intersection(){${skin(2 * h1)}translate([0,0,${r4(z0 + 0.115)}])linear_extrude(${r4(h + 30)})p${m}_${sea}();}` : '', low = k => `difference(){intersection(){${skin(j.depth[k] * H)}translate([0,0,-1])linear_extrude(${r4(z0 + 1 + over1)})p${m}_${k}();}over${m}();}`;
      const body = k => { const t = j.depth[k] * H, L = []; for (let n = 1; n <= rise; n++) if (bandAt((n - 0.5) * h1) === k && g.shape.loops(l => l >= sink + n).length) L.push(`translate([0,0,${r4(z0 + (n - 1) * h1)}])linear_extrude(${r4(h1)})u${m}_${n}();`); if (flat.length && K.includes(k)) L.push(h1 < H ? `difference(){intersection(){translate([0,0,${r4(z0 - t)}])linear_extrude(${r4(t + over1)})f${m}();translate([0,0,-1])linear_extrude(${r4(h + 30)})p${m}_${k}();}over${m}();}` : `intersection(){translate([0,0,${r4(z0 - t)}])linear_extrude(${r4(t + over1)})f${m}();translate([0,0,-1])linear_extrude(${r4(h + 30)})p${m}_${k}();over${m}();}`); return L.length ? `difference(){union(){${L.join('')}}${words.map(slab).join('')}${blue}${lake.length && sea ? low(sea) : ''}}` : ''; };
      for (const k of new Set([...K, ...own])) { if (!k) continue; const s = k === sea ? (lake.length ? `union(){${low(k)}${blue}}` : '') : words.includes(k) ? slab(k) : body(k); if (!s) continue; cuts.push(s); bodies.push([j, k, `intersection(){whole();${s}}`]); }
      { const up = []; for (let n = -sink; n <= rise; n++) { const L = g.shape.loops(l => l === sink + n); const t = h1 < H ? 0.8 : 1.8; /* (land in fine layers has more of them, so less is enough) */ if (L.length) up.push(`translate([0,0,${r4(z0 + n * h1 - t)}])linear_extrude(${r4(t + 0.02)})offset(delta=0.6)${poly(L, to)}`); } bodies.push([j, 'solid', `union(){${up.join('')}}`]); }
    } else { cuts.push(...K.map(slab)); if (j.ink !== 'groove') K.forEach(k => bodies.push([j, k, `intersection(){whole();${slab(k)}}`]));
      // (and where the slicer has to fill solid, as no body of its own: under heights it leaves holes in the skin below every narrow place, and lines of another color would be printed over air)
      if (g && K.length && j.ink !== 'groove') { const q = j.face, lo = all * H - sink * h1 - 1.8, hi = Math.min(all * H + rise * h1, all * H + 1.2), c = [[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.h], [q.x, q.y + q.h]]; bodies.push([j, 'solid', `translate([0,0,${r4(lo)}])linear_extrude(${r4(hi - lo)})${poly([c], to)}`]); } /* (a plain box from 1.8 mm under the lowest place to 1.2 over the face: there lie the narrow low places; higher up the sliced lines have been sound without it) */ }
  }
  // (what stands on a face keeps clear of a handle that stands there too)
  const bulk = `${digs.length ? `difference(){${adds.length ? `union(){part();${adds.join('')}}` : 'part();'}${digs.join('')}}` : adds.length ? `union(){part();${adds.join('')}}` : 'part();'}`; out.push(`module whole()${trims.length ? `intersection(){${bulk}${trims.join('')}}` : bulk}`, `difference(){whole();${cuts.join('')}}`, ...bodies.map(([, , s], i) => `translate([0,0,${(i + 1) * FAR}])${s}`));
  return { text: out.join('\n'), bodies, some: cuts.length + adds.length + digs.length + trims.length + bodies.length > 0 };
}
const r4 = v => Math.round(v * 1e4) / 1e4;
// mesh: from Plater.parseSTL; run(stl, scad): a promise of the bytes of an STL. jobs: all pictures on this part. -> { mesh, bodies: [{ job, label, mesh }] }
async function cutAll(mesh, jobs, run, stl, parse) {
  const s = scad(jobs, mesh); if (!s.some) return { mesh, bodies: [] };
  const M = parse(await run(stl(mesh), s.text), [0, 0, 0]), V = M.V, B = Array.from({ length: s.bodies.length + 1 }, () => ({ at: new Map(), V: [], T: [] }));
  for (let t = 0; t < M.T.length; t += 3) { const q = [M.T[t], M.T[t + 1], M.T[t + 2]], k = Math.floor((V[3 * q[0] + 2] + 5) / FAR), b = B[k]; for (const v of q) { let i = b.at.get(v); if (i === undefined) { i = b.V.length / 3; b.at.set(v, i); b.V.push(V[3 * v], V[3 * v + 1], Math.round((V[3 * v + 2] - k * FAR) * 1e4) / 1e4); } b.T.push(i); } }
  // (a face 8.9 mm high ends exactly in the middle of a layer, and by chance the slicer prints one more, with every change of color once more: 0.01 mm less, and it never does. With heights it printed the front's own color over every picture wherever that is level with the face)
  for (const h of new Set(jobs.filter(j => POSE[j.part].side > 0 && j.how !== 'relief').map(j => j.face.high))) for (const b of B) for (let i = 2; i < b.V.length; i += 3) if (Math.abs(b.V[i] - h) < 0.025) b.V[i] = h - 0.01;
  const made = B.map(b => b.T.length ? { V: Float32Array.from(b.V), T: Uint32Array.from(b.T), centre: mesh.centre, size: mesh.size } : null); let top = mesh.size[2]; for (const m of made) if (m) for (let i = 2; i < m.V.length; i += 3) if (m.V[i] > top) top = m.V[i];
  made[0].size = [mesh.size[0], mesh.size[1], top]; return { mesh: made[0], bodies: s.bodies.map(([job, label], i) => ({ job, label, mesh: made[i + 1] })).filter(b => b.mesh) };
}
// one picture on a part: { mesh, subs: [for every label in labels], labels }
async function cut(mesh, j, run, stl, parse) { const r = await cutAll(mesh, [j], run, stl, parse); return { mesh: r.mesh, subs: r.bodies.map(b => b.mesh), labels: r.bodies.map(b => b.label) }; }

// What a picture or a land adds may only stand up from its face: how far a body reaches beyond the plain part, in mm (0: nowhere). up: how high the land may be. (A spike once made the front of a drawer 40 mm wider)
function beyond(plain, bodies, up = 0) {
  const box = V => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < V.length; i += 3) for (let k = 0; k < 3; k++) { const v = V[i + k]; if (v < b[k]) b[k] = v; if (v > b[k + 3]) b[k + 3] = v; } return b; }, a = box(plain.V); let most = 0;
  for (const m of bodies) { if (!m || !m.V.length) continue; const b = box(m.V); most = Math.max(most, a[0] - b[0], a[1] - b[1], a[2] - b[2], b[3] - a[3], b[4] - a[4], b[5] - a[5] - up); } return most < 0.1 ? 0 : Math.round(most * 100) / 100;
}

// ---------------------------------------------------------------- a layer from anywhere: only what makes sense
const num = (v, a, b, or) => typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : or, HEX = /^#[0-9a-f]{6}$/;
function tidy(list, known = () => true) {
  const out = [], has = new Set(); for (const l of Array.isArray(list) ? list.slice(0, 40) : []) {
    if (!l || typeof l !== 'object' || typeof l.pic !== 'string' || !/^[\w-]{1,80}$/.test(l.pic) || !/^(fronts|front_\d{1,2}|left|right|top)$/.test(l.on) || has.has(l.on)) continue; has.add(l.on);
    const o = { id: typeof l.id === 'string' ? l.id.slice(0, 20) : l.on, pic: l.pic, on: l.on, x: num(l.x, -2000, 4000, 100), y: num(l.y, -2000, 4000, 100), w: num(l.w, 3, 5000, 100), how: HOW.includes(l.how) ? l.how : 'poster', n: Math.round(num(l.n, 2, MOST, 3)) };
    if (l.rot) o.rot = num(l.rot, -360, 360, 0); for (const k of ['mir', 'rep', 'dark']) if (l[k] === true) o[k] = true; if (l.gap === 'squeeze') o.gap = 'squeeze'; if (['groove', 'steps', 'color', 'one'].includes(l.ink)) o.ink = l.ink; for (const [k, a, b] of [['fine', 0.4, 6], ['calm', 0, 4], ['ink_more', 0.3, 1.8]]) if (typeof l[k] === 'number') o[k] = num(l[k], a, b, 1); if (HEX.test(l.clear)) o.clear = l.clear; if (l.handle === 'plain') o.handle = 'plain'; if (l.scoop === 'pattern') o.scoop = 'pattern'; else if (l.scoop === 'plain' && typeof l.scoop_color === 'string' && known(l.scoop_color)) { o.scoop = 'plain'; o.scoop_color = l.scoop_color; } if (l.cols) o.cols = Math.round(num(l.cols, 4, 160, 32));
    if (l.was && typeof l.was === 'object') { const w = Object.entries(l.was).filter(([k, c]) => /^(drawer_face_\d{1,2}|handles_\d{1,2}|cabinet_(side_left|side_right|top))$/.test(k) && (c === '' || known(c))); if (w.length) o.was = Object.fromEntries(w); } o.src = (Array.isArray(l.src) ? l.src : []).slice(0, MOST).map(h => HEX.test(h) ? h : '#808080'); o.colors = (Array.isArray(l.colors) ? l.colors : []).slice(0, MOST).map(c => typeof c === 'string' && known(c) ? c : null); out.push(o);
  }
  return out;
}
// the layer that lies on a face: a drawer's own goes before the one over all fronts
// theme: of the cabinet (paint.theme). A theme that one drawer has for itself goes before a picture over all fronts, or nothing of it would be seen; a picture on that front alone goes before both
const layerOf = (art, key, theme) => { const own = (art || []).find(l => l.on === key); if (own || !/^front_/.test(key)) return own || null; const r = theme && theme.one && theme.one[key.slice(6)]; return r && r.id && r.id !== 'none' ? null : (art || []).find(l => l.on === 'fronts') || null; };
// the lightest and darkest of a picture, without the last two in a hundred
function tones(img) { const v = [], s = Math.max(1, Math.floor(Math.sqrt(img.w * img.h / 9000))); for (let y = 0; y < img.h; y += s) for (let x = 0; x < img.w; x += s) { const i = 4 * (y * img.w + x); if (img.data[i + 3] > 127) v.push(lab(img.data[i], img.data[i + 1], img.data[i + 2])[0]); } v.sort((a, b) => a - b); return v.length ? [v[Math.floor(v.length * 0.02)], v[Math.floor(v.length * 0.98)]] : [0, 1]; }

const api = { beyond, DOT, stairs, tidyMap, moreFaces, SCOOP, cutAll, flats, layersOf, flat, flatOf, SEEN, HOW, SIDES, MOST, H, STEP, GROOVE, FAR, LEAST, POSE, lab, labOf, hexOf, far, palette, edge, grain, suits, faces, below, joinedHeight, raster, trace, near, parts, deep, scad, cut, tidy, layerOf, tones, leastOf, nOf, colsOf, poly };
if (node) module.exports = api; else root.Art = api;
})(typeof self !== 'undefined' ? self : this);
