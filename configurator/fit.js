// What each use, printer and drawer weight means for the settings: automatic values, and the largest sizes that fit.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Drawers = node ? require('./drawers.js') : root.Drawers, Bottoms = node ? require('./bottoms.js') : root.Bottoms, Printers = node ? require('./printers.js') : root.Printers;
// Beds from Bambu Studio's printer profiles (printable_area, extruder_printable_area, bed_exclude_area), mm.
// reach / both: the x range one nozzle (the left) / both nozzles can print. corner: front-left area the printer can't use.
// mixes: prints TPU and PLA in one part without changing the filament in a nozzle (two nozzles, or a hotend for each place), so the feet can be printed
// into the bottom panel: see feetIn(). auto: settings it starts with (feet_style here: of several printers, this one makes that part).
const BEDS = {
  h3c: { name: 'Bambu Lab H3C', w: 330, d: 320, mixes: true, auto: { feet_style: 'printed', joint_marks: 'color' } },
  h2d: { name: 'Bambu Lab H2D', w: 350, d: 320, reach: [0, 325], both: [25, 325], mixes: true, auto: { joint_marks: 'color' } },
  h2dp: { name: 'Bambu Lab H2D Pro', w: 350, d: 320, reach: [0, 325], both: [25, 325], mixes: true, auto: { joint_marks: 'color' } },
  h2c: { name: 'Bambu Lab H2C', w: 330, d: 320, reach: [0, 325], both: [25, 325], mixes: true, auto: { joint_marks: 'color' } },
  h2s: { name: 'Bambu Lab H2S', w: 340, d: 320 },
  a2l: { name: 'Bambu Lab A2L', w: 330, d: 320 },
  a1: { name: 'Bambu Lab A1', w: 256, d: 256 },
  p2s: { name: 'Bambu Lab P2S', w: 256, d: 256 },
  p3c: { name: 'Bambu Lab P3C', w: 256, d: 256, mixes: true },
  x2d: { name: 'Bambu Lab X2D', w: 256, d: 256, reach: [0, 256], both: [20.5, 256], mixes: true },
  p1s: { name: 'Bambu Lab P1S', w: 256, d: 256, corner: [18, 28] },
  p1p: { name: 'Bambu Lab P1P', w: 256, d: 256, corner: [18, 28], profile: null },
  x1: { name: 'Bambu Lab X1 / X1 Carbon', w: 256, d: 256, corner: [18, 28], profile: 'x1c' },
  x1e: { name: 'Bambu Lab X1E', w: 256, d: 256, corner: [18, 28] },
  a1mini: { name: 'Bambu Lab A1 mini', w: 180, d: 180 },
};
// Other makers' (printers.js). w, d: the area that can be used, h: how high; no: rectangles in it that must stay free (purge lines, clips), plate and at: the slicer's own plate and where this area starts on it.
for (const p of Printers.LIST) BEDS[p.k] = Printers.bed(p);
// A printer that is not in the list (printers.js: own-...) is known from the moment somebody asks for it. true: there is such a printer
function know(k) { if (Object.prototype.hasOwnProperty.call(BEDS, k)) return true; const p = Printers.parse(k); if (p) Object.defineProperty(BEDS, k, { value: Printers.bed(p), enumerable: false }); return !!p; }
const USES = {
  workshop: { name: 'Workshop', note: 'Stands on a bench or shelf.', params: {} },
  carry: { name: 'Carry case', note: 'Adds a carry handle, a drawer lock, covered drawers and rounded edges.',
    params: { carry_handle: true, carry_handle_raised: true, handle_style: 'flip_pull', covered_drawers: true, safe_edges: true, drawer_lock: 'blade' } },
};
const LOADS = {
  light: { name: 'Up to 1 kg (2 lb): pencils and craft supplies', kg: 1 },
  medium: { name: '1 to 3 kg (2 to 7 lb): electronics and small tools', kg: 3 },
  heavy: { name: '3 to 6 kg (7 to 13 lb): screws and bolts', kg: 6 },
  very_heavy: { name: '6 to 14 kg (13 to 31 lb): magnets and solid metal', kg: 14 },
};
const lookup = (x, t) => { for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[t.length - 1][1]; };
// Drawer floor: the smallest rib depth that holds kg for months (the same sum as makerworld/header.scad). null: solid floor.
// least: what other parts need (auto() below).
function floorFor(kg, w, d, least = 3) {
  const a = Math.min(w, d) * 42, r = Math.max(w, d) / Math.min(w, d), q = kg * 9.81 / (w * d * 42 * 42);
  const s = lookup(r, [[1, 0.00406], [1.2, 0.00564], [1.5, 0.00772], [2, 0.01013], [3, 0.01223], [4, 0.0128]]);
  const m = lookup(r, [[1, 0.048], [1.2, 0.0627], [1.5, 0.0812], [2, 0.1017], [3, 0.1189], [4, 0.1235]]);
  for (const e of [3, 4, 5, 7, 9, 12]) if (e >= least && 0.1523 * q * a ** 4 * s / (4.65 + e) ** 3 <= 1 && q * a * a * m / (4.65 + e) ** 2 / 0.1009 <= 0.5) return e;
  return null;
}
// What the floor of a low drawer (drawers.js: low) holds for months, in kg. A flat one gets thicker with the weight (Bottoms.lowThick); one with squares always has the same thickness. The sum of floorFor(), solved for the weight; how far it may sag: 1 mm, the room over the
// bins below. Without sliders the bins stand on a skin of 0.8 mm under the ribs, with them 4.8 mm over the underside. Never more than what drawers of their kind are made for. Not measured yet
function lowMost(low, w, d) {
  if (low.bottom && low.bottom !== 'gridfinity') return Bottoms.lowHolds(low.slides, w, d);
  const a = Math.min(w, d) * 42, r = Math.max(w, d) / Math.min(w, d), e = low.type === 'thin' ? 2 : 5, area = w * d * 42 * 42 / 9.81;
  const s = lookup(r, [[1, 0.00406], [1.2, 0.00564], [1.5, 0.00772], [2, 0.01013], [3, 0.01223], [4, 0.0128]]), m = lookup(r, [[1, 0.048], [1.2, 0.0627], [1.5, 0.0812], [2, 0.1017], [3, 0.1189], [4, 0.1235]]);
  const kg = Math.min(area * (4.65 + e) ** 3 / (0.1523 * a ** 4 * s), area * 0.5 * 0.1009 * (4.65 + e) ** 2 / (a * a * m), low.type === 'thin' ? 3 : 6);
  return Math.floor(kg * 2) / 2;
}
// The drawer floor chosen from the weight, as stiff as the open floor of floorFor() but lower (all compared with one finite element model of the ribs):
// a closed 0.6 mm skin under the ribs is worth 2 mm of depth. Covered drawers always have a skin and 1.4 mm more under it.
//   open:    3 -> 3;  4 -> 3 closed;  5 -> 3 closed (over 3 kg: 4 closed, for full-height hooks);  7 -> 5;  9 -> 7;  12 -> 9 closed
//   covered: up to 5 -> 3;  7 -> 4;  9 -> 5;  12 -> 7.   With the lock: never below 5.   Solid floors stay as they were.
// low: the walls' bottom edges reach 1.1 mm below the floor, not 2.5 (open drawers without the lock).
function floorPick(kg, w, d, covered, lock) {
  const old = floorFor(kg, w, d), least = lock ? 5 : 3, low = !covered && !lock;
  if (old === null) return { grid_extra_thickness: 12, open_pockets: false, closed_floor: false, low_drawers: low };
  const e = Math.max(least, covered ? { 7: 4, 9: 5, 12: 7 }[old] || 3 : { 3: 3, 4: 3, 5: kg > 3 ? 4 : 3, 7: 5, 9: 7, 12: 9 }[old]);
  return { grid_extra_thickness: e, open_pockets: true, closed_floor: !covered && old > e, low_drawers: low };
}
// The fold-out pull (and the carry case's label lip) needs drawers for bins of 5 units or taller.
// k: only this drawer; without it all ordinary ones (thin and slim drawers do not take it)
function flipFits(get, k) { const u = Drawers.list(get).filter((d, i) => k === undefined ? d.type === 'bins' : i === k).map(d => d.u); return get('grid_width') >= 3 && Math.min(...u, ...(k === undefined ? [get('bin_units')] : [])) >= 5; }
// The settings chosen for the user; state: {use, bed, load}; get(name): a parameter's value before these.
function auto(state, get) {
  const use = { ...USES[state.use].params }, L = Drawers.list(get);
  // what small cabinets have no room for (as in makerworld/make_mw.py)
  if (get('grid_width') < 4) delete use.drawer_lock;
  if (get('grid_width') < 4 || get('grid_depth') < 4) { delete use.carry_handle; delete use.carry_handle_raised; }
  if (!flipFits(get)) delete use.handle_style;
  // the lock's tooth on the drawer side needs a floor of 5
  const lock = (state.params || {}).drawer_lock ?? use.drawer_lock ?? get('drawer_lock');
  if (Drawers.thin(L) || L.some(d => d.low)) use.covered_drawers = true;                // the drawer above is the lid of a thin or low drawer
  const covered = (state.params || {}).covered_drawers ?? use.covered_drawers ?? get('covered_drawers');
  const floor = floorPick(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), covered, lock !== undefined && lock !== 'none');
  // no drawer for bins: a flat plate carries the things
  const own = L.filter(d => d.type === 'bins');
  if (own.length && own.every(d => d.bottom !== 'gridfinity')) Object.assign(floor, Bottoms.floorFor(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), covered, lock !== undefined && lock !== 'none'));
  // beside drawers for bins: their floor stays, and the plate is as thick as the weight needs all the same
  else if (own.some(d => d.bottom !== 'gridfinity')) {
    const f = Bottoms.floorFor(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), covered, lock !== undefined && lock !== 'none');
    floor.flat_floor_thickness = f.flat_floor_thickness; floor.grid_extra_thickness = Math.max(floor.grid_extra_thickness, f.grid_extra_thickness);
  }
  // flat bottoms and compartments of low drawers: as thick as the weight needs there, if that is more
  const thick = Math.max(0, ...L.filter(d => d.low && d.bottom !== 'gridfinity').map(d => Bottoms.lowFloor(LOADS[state.load].kg, d.slides, get('grid_width'), get('grid_depth'), covered)));
  if (thick) floor.flat_floor_thickness = Math.max(thick, floor.flat_floor_thickness || 0);
  const bed = { ...BEDS[state.bed].auto };
  const P = state.params || {}, all = n => P[n] ?? use[n] ?? floor[n] ?? get(n);
  // too big for names in a second color: they are engraved, but the levers on the sliders, which are small, keep theirs
  if (bed.joint_marks && !colorFits(BEDS[state.bed], all)) { delete bed.joint_marks; if (P.joint_marks === undefined && all('assembly_marks') !== false) bed.lever_marks = 'color'; }
  // the lock symbols go with the levers, and those with the names until the user decides (Start tab)
  const lever = P.lever_marks ?? bed.lever_marks ?? 'follow';
  if (lever === 'color' || (lever === 'follow' && (P.joint_marks ?? bed.joint_marks ?? get('joint_marks')) === 'color')) if (colorFits(BEDS[state.bed], all, 'use')) bed.lock_marks = 'inlay';
  // rubber feet printed into the bottom where the printer can do that, else feet of the cabinet's own plastic
  bed.feet_style = feetIn(BEDS[state.bed], all) ? 'printed' : 'solid';
  return { ...bed, ...use, ...floor };
}
// can this printer print TPU into a part of this size? With two nozzles both have to reach all of it
const mixFits = (bed, a, b) => { const w = (bed.both ? bed.both[1] - bed.both[0] : bed.w) - 0.4, d = bed.d - 0.4; return !!bed.mixes && (a <= w && b <= d || b <= w && a <= d) && (!bed.no || fits(bed, [a, b])); };
// is there room for the keys that join cabinets side by side? (2 deep, the feet stand where the only ones would be)
const joins = get => !(get('grid_width') >= 4 && get('grid_depth') < 3 && (get('stack_any') || get('drawer_lock') === 'blade'));
const feetIn = (bed, get) => mixFits(bed, ...sizes(get, get('grid_width'), get('grid_depth'), get('num_drawers'), get('bin_units')).panel);
// Print sizes of the big parts, clips included, from the parameters (as gridfinidrawer.scad works them out).
// tests/size_test.py compares them with the real parts: run it after any change to the panels, walls or joints.
// What the carry handle's two sizes can be in this cabinet: [least, most] (lib/stacking.scad: ch_W_most, dw_room, ch_T_least, ch_T_max)
function handleRoom(get) {
  const rail = get('rail_thickness') || get('wall_thickness') - 0.2, panel = get('panel_thickness') || get('wall_thickness'), floor = get('carry_handle_floor'), dowel = get('carry_handle_pin') === 'printed dowel', L = Drawers.list(get);
  const low = get('covered_drawers') ? get('cover_gap') : get('drawer_face_clearance') / 2, z0 = -2.5 - low - (L[0].type === 'slim' ? 3 : 0);
  const most = Math.min(22, 2 * panel - floor - 1.3 - 2.5 - z0), out = dowel ? 9.9 : /screw/.test(get('carry_handle_pin')) ? 12 : 8;
  return { carry_handle_thickness: [dowel ? Math.min(most, 2 * (0.5 + panel - floor)) : 5, most], carry_handle_width: [dowel ? 102.4 : 80, get('grid_unit') * get('grid_width') + 2 * rail + 2 * get('slide_gap') - 5.6 - 2 * (1.9 + out)] };
}
function sizes(get, w, d, n, u) {
  const wt = get('wall_thickness'), rail = get('rail_thickness') || wt - 0.2, panel = get('panel_thickness') || wt, back = get('drawer_back_thickness') || wt, out = get('panel_overhang') || 0;
  const face = get('face_thickness') || wt + get('face_skin'), gu = get('grid_unit'), h = Drawers.inside(k => k === 'num_drawers' ? n : k === 'bin_units' ? u : get(k)) + 2 * panel;
  const W = gu * w + 4 * rail + 2.5 + 2 * get('slide_gap') + 2 * out, D = gu * d + face + back + panel + 0.25 + out;
  const L = Drawers.list(get).filter(x => x.type === 'thin'), one = L.length ? { one: [W - 2 * out, gu * d + face - 8.9 + back - 7.5 + Math.max(...L.map(x => Drawers.LONG[x.slides]))] } : {};      // (a thin drawer prints in one piece)
  return { ...one, panel: [W, D], back: [W, h], side: [h - 0.6, gu * d + back + panel + 0.15] };
}
// Names in a second color: every big part has to leave room for the prime tower, where all the nozzles reach.
// what 'use', the lock symbols: only the top does, and only if the lock symbols are on it (a slider always leaves room).
function colorFits(bed, get, what) {
  if (bed.hand) return true;      // (no tower: it stops, and somebody changes the filament)
  if (what === 'use' && (get('drawer_lock') === 'none' || get('lock_marks_place') === 'front')) return true;
  const w = (bed.both ? bed.both[1] - bed.both[0] : bed.w) - 0.4, d = bed.d - 0.4, T = 66;
  const s = sizes(get, get('grid_width'), get('grid_depth'), get('num_drawers'), get('bin_units'));
  const ok = (x, y) => x <= w && y <= d && (x + T <= w || y + T <= d) && (!bed.no || beside(bed, x + T, y) || beside(bed, x, y + T));
  return (what === 'use' ? [s.panel] : [s.panel, s.back, s.side]).every(([a, b]) => ok(a, b) || ok(b, a));
}
// is there a spot for a x b beside the areas that must stay free? The corners of the bed and of those areas decide
function beside(bed, a, b) {
  const w = bed.w - 0.2, d = bed.d - 0.2, X = [0.2, w - a], Y = [0.2, d - b]; for (const [x0, y0, x1, y1] of bed.no) { X.push(x1 + 0.2, x0 - 0.2 - a); Y.push(y1 + 0.2, y0 - 0.2 - b); }
  return X.some(x => x >= 0.19 && x + a <= w + 0.01 && Y.some(y => y >= 0.19 && y + b <= d + 0.01 && bed.no.every(([x0, y0, x1, y1]) => x + a <= x0 || x >= x1 || y + b <= y0 || y >= y1)));
}
function fits(bed, [a, b]) {
  const w = (bed.reach ? bed.reach[1] - bed.reach[0] : bed.w) - 0.4, d = bed.d - 0.4;
  const ok = (x, y) => x <= w && y <= d && (!bed.corner || x <= w - bed.corner[0] || y <= d - bed.corner[1]) && (!bed.no || beside(bed, x, y));
  return ok(a, b) || ok(b, a);
}
// The largest width, depth, drawer count and bin height that still print, each with the other settings as they are.
function limits(bed, get) {
  const w = get('grid_width'), d = get('grid_depth'), n = get('num_drawers'), u = get('bin_units');
  const flat = s => fits(bed, s.panel) && (!s.one || fits(bed, s.one));
  const max = (hi, lo, f) => { let v = hi; while (v > lo && !f(v)) v--; return v; };
  const width = max(8, 1, x => flat(sizes(get, x, 1, 1, 4))), ww = Math.min(w, width);
  const depth = max(8, 1, x => flat(sizes(get, ww, x, 1, 4))), dd = Math.min(d, depth);
  const tall = (nn, uu) => { const s = sizes(get, ww, dd, nn, uu); return fits(bed, s.side) && fits(bed, s.back); };
  const drawers = max(Drawers.MOST, 1, x => tall(x, u));
  // (bins and drawers in one piece stand on the bed)
  return { width, depth, drawers, units: max(20, 4, x => tall(Math.min(n, drawers), x) && (!bed.h || 7 * x + 8 <= bed.h)) };
}
const api = { BEDS, know, beside, USES, LOADS, floorFor, floorPick, lowMost, flipFits, auto, joins, mixFits, feetIn, sizes, handleRoom, fits, colorFits, limits };
if (node) module.exports = api; else root.Fit = api;
})(typeof self !== 'undefined' ? self : this);
