// Drawer bottoms: what there is to choose, what each needs, and the layout of compartments. The same rules as lib/bottoms.scad. Nothing here touches the page. Runs in node too.
// A layout: [x, y, out]. x: how many equal parts across the width, or the walls' places in mm from the left; y: the same from the front.
//   out: a text of 0 and 1, 1 = that piece of wall is taken out. First the walls from front to back (wall by wall from the left, each from the front), then those across
//   (wall by wall from the front, each from the left). Zeros at the end are left off.
(function (root) {
'use strict';
const KINDS = ['gridfinity', 'flat', 'pencils', 'thin_markers', 'markers', 'pens', 'dividers', 'things'];      // things: bins as part of the bottom (things.js). (sharecode.js has them too: only ever add at the end)
const LANES = {                         // thickest thing, room for one, usual length
  pencils: { name: 'Pencils', d: 7.6, pitch: 7.7, long: 178 }, pens: { name: 'Pens', d: 12, pitch: 12.8, long: 150 },
  thin_markers: { name: 'Thin markers', d: 10.5, pitch: 10.7, long: 165 }, markers: { name: 'Markers', d: 18.3, pitch: 18.6, long: 142 } };
const MIN = 20, RIM = 2.15, GU = 42;
const lanes = (kind, w) => Math.floor((w * GU - 2 * RIM) / LANES[kind].pitch + 0.001);
const longEnough = (kind, d) => d * GU >= LANES[kind].long;
// thinnest plate that sags 1.5 mm at most after months under kg (creep: months = now / 0.3), as two skins with infill between
const PLATES = [3.8, 4.6, 5.6, 6.6, 7.6, 8.6, 9.6, 10.6, 12.6];
const look = (x, t) => { for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[t.length - 1][1]; };
function sag(kg, w, d, t) {
  const a = Math.min(w, d) * GU, s = look(Math.max(w, d) / Math.min(w, d), [[1, 0.00406], [1.2, 0.00564], [1.5, 0.00772], [2, 0.01013], [3, 0.01223], [4, 0.0128]]);
  const p = 0.6, q = 1.0, y = (p * p / 2 + q * (t - q / 2)) / (p + q), I = p ** 3 / 12 + p * (y - p / 2) ** 2 + q ** 3 / 12 + q * (t - q / 2 - y) ** 2;
  return s * kg * 9.81 / (w * d * GU * GU) * a ** 4 * 0.91 / (2580 * 0.3 * I);
}
const plate = (kg, w, d) => PLATES.find(t => sag(kg, w, d, t) <= 1.5) || PLATES[PLATES.length - 1];
// the settings for a cabinet whose drawers all have another bottom than Gridfinity; with a Gridfinity drawer among them the floors stay as Fit.floorPick() says
function floorFor(kg, w, d, covered, lock) {
  const t = plate(kg, w, d), skirt = covered ? 1.4 : 0;
  return { flat_floor_thickness: t <= 3.8 ? 0 : t, grid_extra_thickness: Math.max(lock ? 5 : 3, Math.ceil(t - skirt + 1.2 - 4.65 - 1e-6)) };
}

// Low drawers (drawers.js: low) with a flat bottom or compartments: the same numbers as lf_t() in lib/low_drawer.scad, tests/low_test.js compares them. Their floor may sag 1 mm in months, the room
// over what lies below it. It is never thinner than 1 kg needs and never thicker than most needs: more these drawers are not made for
const LOW_PLATES = [1.6, 1.8, 2, 2.4, 2.8, 3.2, 3.8, 4.6, 5.6, 6.6, 7.6, 8.2], lowMost = slides => slides === 'simple' ? 3 : 6;
const lowPlate = (kg, w, d) => LOW_PLATES.find(t => sag(kg, w, d, t) <= 1) || LOW_PLATES[LOW_PLATES.length - 1];
// how thick the floor is. least: what the front's hooks need under it, with sliders only (lib/bottoms.scad: bt_least). flat: flat_floor_thickness
function lowThick(slides, w, d, flat, extra, covered) {
  const room = Math.floor((extra - 0.4 + (covered ? 1.4 : 0)) / 0.2 + 0.01) * 0.2, least = slides === 'simple' ? 0 : Math.min(3.2, room - 0.2) + 1.4, a = Math.max(least, lowPlate(1, w, d));
  return Math.round(10 * Math.min(Math.max(a, lowPlate(lowMost(slides), w, d)), Math.max(a, Math.ceil(flat / 0.2 - 0.01) * 0.2))) / 10;
}
// flat_floor_thickness for low drawers that carry kg. 0: the least is enough
const lowFloor = (kg, slides, w, d, covered) => { const t = lowPlate(Math.min(kg, lowMost(slides)), w, d); return t > Math.max(lowPlate(1, w, d), slides === 'simple' ? 0 : covered ? 4.6 : 3.8) ? t : 0; };
// what the thickest one holds, kg
const lowHolds = (slides, w, d) => Math.floor(2 * Math.min(lowMost(slides), 1 / sag(1, w, d, lowPlate(lowMost(slides), w, d)))) / 2;

// ---- layouts
const most = len => Math.floor(len / MIN);
const places = (q, len) => typeof q === 'number' ? Array.from({ length: Math.max(1, Math.min(q, most(len))) - 1 }, (_, i, n = Math.max(1, Math.min(q, most(len)))) => Math.round((i + 1) * len / n)) : q;
const usual = (w, d) => [w, Math.max(1, Math.round(d / 2)), ''];
// any layout as one that can be built in a drawer of W x D mm: whole mm, in order, at least MIN apart. null: not a layout
function clean(L, W, D) {
  if (!Array.isArray(L) || L.length < 2) return null;
  const axis = (q, len) => {
    if (typeof q === 'number') return Number.isFinite(q) ? Math.max(1, Math.min(most(len), Math.round(q))) : null;
    if (!Array.isArray(q) || !q.every(v => typeof v === 'number' && Number.isFinite(v))) return null;
    const o = []; for (const v of q.map(Math.round).sort((a, b) => a - b)) if (v >= (o.length ? o[o.length - 1] : 0) + MIN && v <= len - MIN) o.push(v);
    return o.length === q.length ? o : o.length ? o : 1;
  };
  const x = axis(L[0], W), y = axis(L[1], D); if (x === null || y === null) return null;
  const nx = places(x, W).length + 1, ny = places(y, D).length + 1, same = (q, n) => typeof q === 'number' ? q === n : Array.isArray(q) && q.length === n - 1;
  const out = typeof L[2] === 'string' && /^[01]*$/.test(L[2]) && same(L[0], nx) && same(L[1], ny) ? L[2].slice(0, (nx - 1) * ny + (ny - 1) * nx) : '';      // (another number of walls: all of them stay)
  return [x, y, out.replace(/0+$/, '')];
}
// for drawing and tapping: { X, Y (with both ends), walls: [{i, x0, y0, x1, y1, out}], rooms: number of compartments, room: which one a cell is in }
function shape(L, W, D) {
  const X = [0, ...places(L[0], W), W], Y = [0, ...places(L[1], D), D], nx = X.length - 1, ny = Y.length - 1, walls = [], up = Array.from({ length: nx * ny }, (_, i) => i);
  const top = c => up[c] === c ? c : (up[c] = top(up[c])), join = (a, b) => { up[top(a)] = top(b); }, isOut = i => L[2][i] === '1';
  for (let i = 1; i < nx; i++) for (let j = 0; j < ny; j++) { const n = (i - 1) * ny + j; walls.push({ i: n, x0: X[i], y0: Y[j], x1: X[i], y1: Y[j + 1], out: isOut(n) }); if (isOut(n)) join(j * nx + i - 1, j * nx + i); }
  for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const n = (nx - 1) * ny + (j - 1) * nx + i; walls.push({ i: n, x0: X[i], y0: Y[j], x1: X[i + 1], y1: Y[j], out: isOut(n) }); if (isOut(n)) join((j - 1) * nx + i, j * nx + i); }
  const room = up.map((_, c) => top(c));
  return { X, Y, nx, ny, walls, room, rooms: new Set(room).size };
}
const flip = (L, i) => { const s = L[2].padEnd(i + 1, '0'); return [L[0], L[1], (s.slice(0, i) + (s[i] === '1' ? '0' : '1') + s.slice(i + 1)).replace(/0+$/, '')]; };
// wall k (from 0) of axis a (0: across the width) to mm, as far as its neighbors let it; close to an equal part it goes there
function move(L, a, k, mm, W, D) {
  const len = a ? D : W, q = [0, ...places(L[a], len), len], even = Math.round((k + 1) * len / (q.length - 1));
  let v = Math.round(mm); if (Math.abs(v - even) <= 2) v = even;
  q[k + 1] = Math.max(q[k] + MIN, Math.min(q[k + 2] - MIN, v));
  const o = q.slice(1, -1), n = o.length + 1, e = o.every((p, i) => p === Math.round((i + 1) * len / n)), M = [...L]; M[a] = e ? n : o; return M;
}
// another number of parts: equal again, all walls there
const parts = (L, a, n, W, D) => { const M = [L[0], L[1], '']; M[a] = Math.max(1, Math.min(most(a ? D : W), n)); if (typeof M[1 - a] !== 'number') M[1 - a] = [...M[1 - a]]; return M; };

// ---- in a link (sharecode.js): w = its writer, r = its reader. Never change these two; a new way gets a new kind of value.
function putLayouts(w, v) {
  w.num(v.length, 8);
  for (const L of v) {
    if (!L.length) { w.put(0, 2); continue; }
    w.put(1, 2);
    for (const q of [L[0], L[1]]) if (typeof q === 'number') { w.put(0, 2); w.num(q - 1, 8); } else { w.put(1, 2); w.num(q.length, 8); q.forEach((p, i) => w.num(p - (i ? q[i - 1] : 0) - MIN, 128)); }
    const n = L[2].length; w.num(n, 16); for (let i = 0; i < n - 1; i++) w.put(+L[2][i], 2);          // (the last one is always a 1)
  }
}
const getLayouts = r => Array.from({ length: r.count(8, 30) }, () => {
  if (!r.get(2)) return [];
  const q = [0, 1].map(() => { if (!r.get(2)) return r.num(8) + 1; let p = 0; return Array.from({ length: r.count(8, 60) }, () => (p += r.num(128) + MIN)); });
  const n = r.count(16, 500); return [...q, n ? Array.from({ length: n - 1 }, () => r.get(2)).join('') + '1' : ''];
});
const whole = v => Number.isInteger(v) && v < 1e5, axisFits = q => typeof q === 'number' ? whole(q) && q >= 1 : Array.isArray(q) && q.length < 60 && q.every((p, i) => whole(p) && p - (i ? q[i - 1] : 0) >= MIN);
const fitsLayouts = v => Array.isArray(v) && v.length < 30 && v.every(L => Array.isArray(L) && (L.length === 0 || (L.length === 3 && axisFits(L[0]) && axisFits(L[1]) && typeof L[2] === 'string' && L[2].length < 500 && /^([01]*1)?$/.test(L[2]))));

const api = { KINDS, LANES, MIN, GU, lanes, longEnough, sag, plate, floorFor, lowPlate, lowThick, lowFloor, lowHolds, places, usual, clean, shape, flip, move, parts, most, putLayouts, getLayouts, fitsLayouts };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Bottoms = api;
})(typeof self !== 'undefined' ? self : this);
