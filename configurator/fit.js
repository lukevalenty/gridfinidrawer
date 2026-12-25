// What each use, printer and drawer weight means for the settings: automatic values, and the largest sizes that fit.
(function (root) {
'use strict';
// Beds from Bambu Studio's printer profiles (printable_area, extruder_printable_area, bed_exclude_area), mm.
// reach / both: the x range one nozzle (the left) / both nozzles can print. corner: front-left area the printer can't use.
// mixes: prints TPU and PLA in one job, so the feet can be printed into the bottom panel. auto: settings it starts with.
const BEDS = {
  h3c: { name: 'Bambu Lab H3C', w: 330, d: 320, mixes: true, auto: { feet_style: 'printed', foot_shape: 'L', joint_marks: 'color' } },
  h2d: { name: 'Bambu Lab H2D', w: 350, d: 320, reach: [0, 325], both: [25, 325], mixes: true, auto: { joint_marks: 'color' } },
  h2dp: { name: 'Bambu Lab H2D Pro', w: 350, d: 320, reach: [0, 325], both: [25, 325], mixes: true, auto: { joint_marks: 'color' } },
  h2c: { name: 'Bambu Lab H2C', w: 330, d: 320, reach: [0, 325], both: [25, 325], mixes: true, auto: { joint_marks: 'color' } },
  h2s: { name: 'Bambu Lab H2S', w: 340, d: 320 },
  a2l: { name: 'Bambu Lab A2L', w: 330, d: 320 },
  a1: { name: 'Bambu Lab A1', w: 256, d: 256 },
  p2s: { name: 'Bambu Lab P2S', w: 256, d: 256 },
  p3c: { name: 'Bambu Lab P3C', w: 256, d: 256 },
  x2d: { name: 'Bambu Lab X2D', w: 256, d: 256, reach: [0, 256], both: [20.5, 256], mixes: true },
  p1s: { name: 'Bambu Lab P1S', w: 256, d: 256, corner: [18, 28] },
  p1p: { name: 'Bambu Lab P1P', w: 256, d: 256, corner: [18, 28], profile: null },
  x1: { name: 'Bambu Lab X1 / X1 Carbon', w: 256, d: 256, corner: [18, 28], profile: 'x1c' },
  x1e: { name: 'Bambu Lab X1E', w: 256, d: 256, corner: [18, 28] },
  a1mini: { name: 'Bambu Lab A1 mini', w: 180, d: 180 },
};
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
function flipFits(get) { return get('grid_width') >= 3 && Math.min(get('bin_units'), ...(get('drawer_bin_units') || []).filter(x => typeof x === 'number')) >= 5; }
// The settings chosen for the user; state: {use, bed, load}; get(name): a parameter's value before these.
function auto(state, get) {
  const use = { ...USES[state.use].params }, list = get('drawer_bin_units') || [];
  // what small cabinets have no room for (as in makerworld/make_mw.py)
  if (get('grid_width') < 4) delete use.drawer_lock;
  if (get('grid_width') < 4 || get('grid_depth') < 4) { delete use.carry_handle; delete use.carry_handle_raised; }
  if (!flipFits(get)) delete use.handle_style;
  // the lock's tooth on the drawer side needs a floor of 5
  const lock = (state.params || {}).drawer_lock ?? use.drawer_lock ?? get('drawer_lock');
  const covered = (state.params || {}).covered_drawers ?? use.covered_drawers ?? get('covered_drawers');
  const floor = floorPick(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), covered, lock !== undefined && lock !== 'none');
  const bed = { ...BEDS[state.bed].auto };
  const P = state.params || {}, all = n => P[n] ?? use[n] ?? floor[n] ?? get(n);
  // too big for names in a second color: they are engraved, but the levers on the sliders, which are small, keep theirs
  if (bed.joint_marks && !colorFits(BEDS[state.bed], all)) { delete bed.joint_marks; if (P.joint_marks === undefined && all('assembly_marks') !== false) bed.lever_marks = 'color'; }
  // the lock symbols go with the levers, and those with the names until the user decides (Start tab)
  const lever = P.lever_marks ?? bed.lever_marks ?? 'follow';
  if (lever === 'color' || (lever === 'follow' && (P.joint_marks ?? bed.joint_marks ?? get('joint_marks')) === 'color')) if (colorFits(BEDS[state.bed], all, 'use')) bed.lock_marks = 'inlay';
  return { ...bed, ...use, ...floor };
}
// Print sizes of the big parts, clips included, from the parameters (as gridfinidrawer.scad works them out).
function sizes(get, w, d, n, u) {
  const wt = get('wall_thickness'), rail = get('rail_thickness') || wt - 0.2, panel = get('panel_thickness') || wt, back = get('drawer_back_thickness') || wt;
  const face = get('face_thickness') || wt + get('face_skin'), gu = get('grid_unit'), cov = get('covered_drawers'), list = get('drawer_bin_units') || [];
  const pitch = k => 7 * (typeof list[k] === 'number' ? list[k] : u) + (get('bin_stacking_lip') ? 4.4 : 0) + get('grid_extra_thickness') - 5 +
    7.5 + (cov ? get('cover_gap') : get('bin_headroom') + get('drawer_face_clearance') / 2);
  let h = cov ? get('cover_gap') : 0;
  for (let k = 0; k < n; k++) h += pitch(k);
  const W = gu * w + 33.1 + 4 * (rail - 7.3), D = gu * d + face + back + panel + 1.5;
  return { panel: [W, D], back: [W, h + 12.3], side: [h + 12.3, gu * d + back + 6.35] };
}
// Names in a second color: every big part has to leave room for the prime tower, where all the nozzles reach.
// what 'use', the lock symbols: only the top does, and only if the lock symbols are on it (a slider always leaves room).
function colorFits(bed, get, what) {
  if (what === 'use' && (get('drawer_lock') === 'none' || get('lock_marks_place') === 'front')) return true;
  const w = (bed.both ? bed.both[1] - bed.both[0] : bed.w) - 0.4, d = bed.d - 0.4, T = 66;
  const s = sizes(get, get('grid_width'), get('grid_depth'), get('num_drawers'), get('bin_units'));
  const ok = (x, y) => x <= w && y <= d && (x + T <= w || y + T <= d);
  return (what === 'use' ? [s.panel] : [s.panel, s.back, s.side]).every(([a, b]) => ok(a, b) || ok(b, a));
}
function fits(bed, [a, b]) {
  const w = (bed.reach ? bed.reach[1] - bed.reach[0] : bed.w) - 0.4, d = bed.d - 0.4;
  const ok = (x, y) => x <= w && y <= d && (!bed.corner || x <= w - bed.corner[0] || y <= d - bed.corner[1]);
  return ok(a, b) || ok(b, a);
}
// The largest width, depth, drawer count and bin height that still print, each with the other settings as they are.
function limits(bed, get) {
  const w = get('grid_width'), d = get('grid_depth'), n = get('num_drawers'), u = get('bin_units');
  const max = (hi, lo, f) => { let v = hi; while (v > lo && !f(v)) v--; return v; };
  const width = max(8, 1, x => fits(bed, sizes(get, x, 1, 1, 4).panel)), ww = Math.min(w, width);
  const depth = max(8, 1, x => fits(bed, sizes(get, ww, x, 1, 4).panel)), dd = Math.min(d, depth);
  const tall = (nn, uu) => { const s = sizes(get, ww, dd, nn, uu); return fits(bed, s.side) && fits(bed, s.back); };
  const drawers = max(8, 1, x => tall(x, u));
  return { width, depth, drawers, units: max(20, 4, x => tall(Math.min(n, drawers), x)) };
}
const api = { BEDS, USES, LOADS, floorFor, floorPick, flipFits, auto, sizes, fits, colorFits, limits };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Fit = api;
})(typeof self !== 'undefined' ? self : this);
