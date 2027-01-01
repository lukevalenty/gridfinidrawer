// A unit in a new size, made from a finished one of another size in a millisecond or two: cells of the 42 mm grid and whole drawers are repeated or taken out,
// plain stretches of wall are made longer or shorter, everything else keeps its shape. It only fills the moment until OpenSCAD's own mesh is there (render.js),
// and is never kept or printed. make() gives null where the finished units differ in more than size.
(function (root) {
'use strict';
const FULL = 8;      // from this height on every fold-out pull has its full length (lib/handles.scad: fp_len_max)
const SIZES = new Set(['grid_width', 'grid_depth', 'grid_extra_thickness', 'num_drawers', 'drawer_bin_units']);
const PER_DRAWER = /^(drawer_|front_pin|slider_|handles|pull|labels)/;
const read = v => { try { return JSON.parse(v); } catch (_) { return undefined; } };

// steps: [at, by]: everything beyond `at` moves by `by`; steps add up. Where room is taken away, points stop at the cut instead of passing it.
function shift(b, axis, steps) {
  steps = steps.filter(s => Math.abs(s[1]) > 1e-6).sort((a, c) => a[0] - c[0]);
  if (!steps.length) return b;
  const p = b.position === b.from ? b.position.slice() : b.position;
  for (let i = axis; i < p.length; i += 3) {
    const v = p[i]; let o = v, floor = -Infinity, sum = 0;
    for (const [at, by] of steps) { if (v <= at) break; floor = Math.max(floor, at + sum); sum += by; }
    if (sum) { o = v + sum; if (o < floor) o = floor; p[i] = o; }
  }
  return { ...b, position: p };
}
// triangles that cross the plane `at` are cut there, so that every triangle lies on one side of it
function split(b, axis, at) {
  const P = b.position, X = b.index, e = 0.004, side = v => { const q = P[3 * v + axis] - at; return q < -e ? -1 : q > e ? 1 : 0; }, N = P.length / 3;
  const pos = [], nor = [], ix = [], keep = [];
  const cut = (u, v) => {
    const f = (at - P[3 * u + axis]) / (P[3 * v + axis] - P[3 * u + axis]);
    for (let d = 0; d < 3; d++) pos.push(d === axis ? at : P[3 * u + d] + f * (P[3 * v + d] - P[3 * u + d]));
    for (let d = 0; d < 4; d++) nor.push(Math.round(b.normal[4 * u + d] + f * (b.normal[4 * v + d] - b.normal[4 * u + d])));
    return N + pos.length / 3 - 1;
  };
  for (let i = 0; i < X.length; i += 3) {
    const t = [X[i], X[i + 1], X[i + 2]], s = t.map(side);
    if (Math.min(...s) >= 0 || Math.max(...s) <= 0) { keep.push(t[0], t[1], t[2]); continue; }
    let k = s.indexOf(0);
    if (k >= 0) { const [p, q, r] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]], m = cut(q, r); ix.push(p, q, m, p, m, r); continue; }
    k = s.findIndex((v, j) => v !== s[(j + 1) % 3] && v !== s[(j + 2) % 3]);                   // the corner that is alone on its side
    const [p, q, r] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]], m = cut(p, q), n = cut(p, r);
    ix.push(p, m, n, m, q, r, m, r, n);
  }
  if (!ix.length) return b;
  const position = new Float32Array(3 * N + pos.length), normal = new Int16Array(4 * N + nor.length), index = new Uint32Array(keep.length + ix.length);
  position.set(P); position.set(pos, 3 * N); normal.set(b.normal); normal.set(nor, 4 * N); index.set(keep); index.set(ix, keep.length);
  return { ...b, position, normal, index };
}
// the cell from a to b (along the axis) n times more, or -n times fewer (those before b go)
function cells(b, axis, from, to, n) {
  if (!n) return b;
  const size = to - from, low = n < 0 ? to + n * size : from;
  b = split(split(b, axis, low), axis, to);
  const P = b.position, X = b.index, N = P.length / 3, part = [[], [], []];
  for (let i = 0; i < X.length; i += 3) {
    const u = P[3 * X[i] + axis], v = P[3 * X[i + 1] + axis], w = P[3 * X[i + 2] + axis], m = (u + v + w) / 3;           // (faces in the planes themselves stay with the ends)
    part[m < low + 0.002 ? 0 : m > to - 0.002 ? 2 : 1].push(X[i], X[i + 1], X[i + 2]);
  }
  const put = [[0, 0]];                    // [which part, moved by]
  for (let k = 0; k <= n; k++) put.push([1, k * size]);
  put.push([2, n * size]);
  const used = part.map(l => { const m = new Int32Array(N).fill(-1), v = []; const ix = l.map(q => { if (m[q] < 0) { m[q] = v.length; v.push(q); } return m[q]; }); return { v, ix }; });
  const nv = put.reduce((a, [k]) => a + used[k].v.length, 0), ni = put.reduce((a, [k]) => a + used[k].ix.length, 0);
  const position = new Float32Array(3 * nv), normal = new Int16Array(4 * nv), index = new Uint32Array(ni);
  let o = 0, w = 0;
  for (const [k, by] of put) {
    const { v, ix } = used[k], first = o;
    for (const q of v) { for (let d = 0; d < 3; d++) position[3 * o + d] = P[3 * q + d]; position[3 * o + axis] += by; for (let d = 0; d < 4; d++) normal[4 * o + d] = b.normal[4 * q + d]; o++; }
    for (const i of ix) index[w++] = first + i;
  }
  return { ...b, position, normal, index };
}

// rough: for the introduction, where a taller drawer may keep the pull of a lower one
function make(p, plan, units, U, rough) {
  if (p.cover) return null;
  if (p.unit === 'back_code') return code(p, units, U);
  const T = parse(p, U); if (T.s.special) return null;                 // (thin and slim drawers, and a cabinet for them: OpenSCAD has to make those)
  let best = null, least = Infinity;
  for (const e of units.values()) {
    if (e.unit !== p.unit || e.cover || !e.bodies.length) continue;
    const S = e.parsed || (e.parsed = parse(e, U));
    if (S.rest !== T.rest || S.s.special) continue;
    // the fold-out pull has another shape in a low drawer: no stretching between two heights unless both have the longest one
    if (T.s.handle_style === 'flip_pull' && (p.unit === 'handles' || p.unit === 'drawer_face') && S.s.heights[S.slot] !== T.s.heights[T.slot] && !(S.s.heights[S.slot] >= FULL && T.s.heights[T.slot] >= FULL) && !(rough && T.s.heights[T.slot] > S.s.heights[S.slot])) continue;
    const d = 3 * Math.abs(S.s.grid_width - T.s.grid_width) + 3 * Math.abs(S.s.grid_depth - T.s.grid_depth) + Math.abs(S.s.grid_extra_thickness - T.s.grid_extra_thickness)
      + (PER_DRAWER.test(p.unit) ? Math.abs(S.s.heights[S.slot] - T.s.heights[T.slot]) + 0.1 * Math.abs(S.s.heights.length - T.s.heights.length)
        : 4 * Math.abs(S.s.heights.length - T.s.heights.length) + S.s.heights.reduce((a, u, k) => a + (k < T.s.heights.length && u !== T.s.heights[k] ? 1 : 0), 0));
    if (d < least) { least = d; best = e; }
  }
  if (!best) return null;
  const S = best.parsed, a = S.m, b = T.m, s = S.s, t = T.s;
  return best.bodies.map(x => { const r = STEP(p.unit, { ...x, from: x.position, box: undefined, geo: null }, s, t, a, b); return { i: x.i, position: r.position, normal: r.normal, index: r.index }; });
}
// the QR code on the back differs with every setting: until the new one is there the last one stands in, or none. It keeps to its corner: low x, low z
function code(p, units, U) {
  const like = e => ['joint_marks', 'back_code', 'back_code_ink'].map(k => e.set[k]).join(), mine = like(p), last = [...units.values()].reverse().find(e => e.unit === p.unit && e.bodies.length && like(e) === mine);
  if (!last) return [];
  const a = (last.parsed || (last.parsed = parse(last, U))).m, b = parse(p, U).m;
  return last.bodies.map(x => { let r = { ...x, from: x.position, box: undefined, geo: null }; r = shift(shift(shift(r, 0, [[-1e3, b.x0 - a.x0]]), 1, [[-1e3, b.back - a.back]]), 2, [[-1e3, b.z0 - a.z0]]); return { i: x.i, position: r.position, normal: r.normal, index: r.index }; });
}
function parse(e, U) {
  const o = {}; for (const [k, v] of Object.entries(e.set)) o[k] = read(v);
  const s = U.design(o);
  return { s, m: Object.assign(U.measures(s), { slot: e.slot }), slot: e.slot, rest: JSON.stringify(Object.entries(e.set).filter(([k]) => !SIZES.has(k)).sort((a, b) => a[0] < b[0] ? -1 : 1)) };
}

// s, a: settings and measures of the unit that is there; t, b: of the one wanted
function STEP(unit, x, s, t, a, b) {
  const dx = b.gw - a.gw, dy = b.gd - a.gd, u = s.heights[a.slot], v = t.heights[b.slot], dg = t.grid_extra_thickness - s.grid_extra_thickness, dh = b.faceH(v) - a.faceH(u), gu = a.gu;
  const mid = (half) => [[a.gw / 2 - half, dx / 2], [a.gw / 2 + half, dx / 2]];
  const half = h => Math.max(4, Math.min(h, a.gw / 2 - 6)), nx = Math.round(dx / gu), ny = Math.round(dy / gu);
  const W = () => { x = shift(x, 0, mid(half(46))); }, D = () => { x = shift(x, 1, [[a.gd / 2, dy]]); };
  // the joints of top, bottom and back (teeth, tabs, slots) stand alike in every square: a wide panel grows at the lines between squares, where none of them is
  const seams = () => { if (s.grid_width < 4) return mid(half(46)); const l = gu * Math.max(1, Math.round((a.gw / 2 - 46) / gu)); return [[l, dx / 2], [a.gw - l, dx / 2]]; };
  const floor = 2.4;                                                // a height inside the drawer's floor, under every groove, hook and pocket's edge
  if (unit === 'drawer_floor') {
    if (x.i === 0 && s.grid_width > 1 && s.grid_depth > 1) {
      const c = (n, k) => { const q = Math.max(0, Math.min(k - 2, 1)) * gu; return [q, q + gu, n]; };
      x = nx < 0 ? cells(x, 0, a.gw - 2 * gu, a.gw - gu, nx) : cells(x, 0, ...c(nx, s.grid_width));
      x = ny < 0 ? cells(x, 1, a.gd - 2 * gu, a.gd - gu, ny) : cells(x, 1, ...c(ny, s.grid_depth));
    } else { x = shift(x, 0, mid(half(60))); x = shift(x, 1, [[a.gd / 2 - 20, dy / 2], [a.gd / 2 + 20, dy / 2]]); }
    return shift(x, 2, [[floor, dg]]);
  }
  if (unit === 'drawer_side_left' || unit === 'drawer_side_right') {
    if (unit === 'drawer_side_right') x = shift(x, 0, [[-1e3, dx]]);
    D(); const z = a.slide(u), dz = b.slide(v) - z;
    return shift(x, 2, [[floor, dg], [z, 2 * (dz - dg)], [z + 18 > a.faceH(u) - 12 ? a.faceH(u) - 13 : z + 18, dh - dg - 2 * (dz - dg)]]);
  }
  if (unit === 'drawer_back') { W(); x = shift(x, 1, [[-1e3, dy]]); return shift(x, 2, [[floor, dg], [Math.max(22, a.faceH(u) / 2), dh - dg]]); }
  if (unit === 'drawer_face') { x = shift(x, 0, mid(half(s.handle_style === 'flip_pull' ? 75 : 46))); const c = a.faceZ(u); return shift(x, 2, s.handle_style === 'flip_pull' ? [[c + Math.max(a.faceH(u) / 2 - 54, 2 - a.faceH(u) / 2), dh]] : [[c - 9, dh / 2], [c + 7, dh / 2]]); }      // (the fold-out pull goes with the upper edge: there is room under it)
  // a pin reaches from the front's end to its middle: it grows between its catch and the spring near its tip
  // (and a fork's upper prong goes up with the front's edge, the hollow in its back half as far)
  if (unit === 'front_pin_left' || unit === 'front_pin_right') { x = shift(x, 0, unit === 'front_pin_left' ? [[Math.max(11.5, a.gw / 2 - 27.5), dx / 2]] : [[-1e3, dx / 2], [Math.min(a.gw - 11.5, a.gw / 2 + 27.5), dx / 2]]); return shift(x, 2, [[12, dh / 2], [a.faceH(u) - 14, dh / 2]]); }
  if (unit === 'pull') return shift(shift(x, 0, [[-1e3, dx / 2]]), 2, [[-1e3, dh / 2]]);
  if (unit === 'labels') return shift(shift(x, 0, [[-1e3, dx / 2]]), 2, [[-1e3, dh]]);
  if (unit === 'handles') return shift(shift(x, 0, [[-1e3, dx / 2]]), 2, [[-1e3, dh]]);
  if (unit === 'slider_left' || unit === 'slider_right') { D(); const g = 2 * ((b.slide(v) - dg) - a.slide(u)); return shift(x, 2, [[-1e3, -g / 2], [0, g]]); }
  if (unit === 'carry_handle' || unit === 'ch_dowel') return x;
  // ---- the cabinet
  const dz = b.z1 - a.z1, pivot = a.pivot && b.pivot;
  if (unit === 'cabinet_side_left' || unit === 'cabinet_side_right') {
    if (unit === 'cabinet_side_right') x = shift(x, 0, [[-1e3, dx]]);
    D(); return walls(x, s, t, a, b);
  }
  if (unit === 'cabinet_top' || unit === 'cabinet_bottom') {
    x = shift(x, 0, pivot ? mid(Math.min(86, a.gw / 2 + 4)) : seams());            // (the handle's hinges keep their distance)
    if (pivot) { const e = b.pivot[1] - a.pivot[1], f = Math.max(10, a.pivot[1] - 28); x = shift(x, 1, [[f, e], [a.gd - 6, dy - e]]); }
    else x = shift(x, 1, [[a.gd / 2 - 8, dy / 2], [a.gd / 2 + 8, dy / 2]]);
    return unit === 'cabinet_top' ? shift(x, 2, [[-1e3, dz]]) : x;
  }
  if (unit === 'cabinet_back') { x = shift(x, 0, seams()); x = shift(x, 1, [[-1e3, dy]]); const c = (a.z0 + a.z1) / 2; return shift(x, 2, [[c - 8, dz / 2], [c + 8, dz / 2]]); }
  if (unit === 'floor_base') return shift(shift(x, 0, mid(half(46))), 1, [[a.gd / 2, dy]]);
  if (unit === 'feet' || unit === 'base_feet') { x = shift(x, 0, [[a.gw / 2, dx]]); return shift(x, 1, [[a.gd / 2, dy]]); }
  if (unit === 'lock') { x = shift(x, 0, mid(half(60))); return x.i === 0 ? walls(x, s, t, a, b) : shift(x, 2, [[-1e3, dz]]); }
  return x;
}
// upright parts of the cabinet, drawer by drawer: more or fewer of the top drawer's length, then every drawer's own height
function walls(x, s, t, a, b) {
  const h = [...s.heights], n = t.heights.length - h.length, under = a.z0, z = [...a.z];
  const last = h.length - 1, size = a.pitch(h[last]);
  if (n > 0) { x = cells(x, 2, z[last] + under, z[last] + under + size, n); for (let k = 0; k < n; k++) { h.push(h[last]); z.push(z[z.length - 1] + size); } }
  if (n < 0) { const from = z[h.length + n] + under, to = z[h.length] + under; x = cells(x, 2, from, to, -1); h.length += n; z.length += n; }
  const steps = [];
  h.forEach((u, k) => {
    const v = t.heights[k], g = t.grid_extra_thickness - s.grid_extra_thickness, c = a.slide(u), w = 2 * (b.slide(v) - c - g);
    steps.push([z[k] + 2, g], [z[k] + c, w], [z[k] + c + 18.5, b.pitch(v) - a.pitch(u) - g - w]);
  });
  return shift(x, 2, steps);
}
root.Stretch = { make, shift, cells };
if (typeof module !== 'undefined' && module.exports) module.exports = root.Stretch;
})(typeof self !== 'undefined' ? self : this);
