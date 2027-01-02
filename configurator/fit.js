// What each use, printer and drawer weight means for the settings: automatic values, and the largest sizes that fit.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Drawers = node ? require('./drawers.js') : root.Drawers, Bottoms = node ? require('./bottoms.js') : root.Bottoms, Printers = node ? require('./printers.js') : root.Printers;
// Beds from Bambu Studio's printer profiles (printable_area, extruder_printable_area, bed_exclude_area), mm.
// reach / both: the x range one nozzle (the left) / both nozzles can print. corner: front-left area the printer can't use.
// mixes: prints TPU and PLA in one part without changing the filament in a nozzle (two nozzles, or a hotend for each place), so the feet can be printed
// into the bottom panel: see feetIn(). soft: of two nozzles the one that gets the TPU then, 1 the left one, 2 the right one (X2D: only the left one can). 'flush': Bambu Studio decides, by what it purges (H2C: its command line stops working when the file names the nozzles there, and the hotends that take turns keep all filaments apart anyway). auto: settings it starts with (feet_style here: of several printers, this one makes that part). late: beside rubber all the rest goes through a slow nozzle there (timemodel.js: bowden), so a bottom with its feet printed in takes this much longer.
const BEDS = {
  h3c: { name: 'Bambu Lab H3C', w: 330, d: 320, mixes: true, auto: { feet_style: 'printed', joint_marks: 'color' } },
  h2d: { name: 'Bambu Lab H2D', w: 350, d: 320, reach: [0, 325], both: [25, 325], mixes: true, soft: 2, auto: { joint_marks: 'color' } },
  h2dp: { name: 'Bambu Lab H2D Pro', w: 350, d: 320, reach: [0, 325], both: [25, 325], mixes: true, soft: 2, auto: { joint_marks: 'color' } },
  h2c: { name: 'Bambu Lab H2C', w: 330, d: 320, reach: [0, 325], both: [25, 325], mixes: true, soft: 'flush', auto: { joint_marks: 'color' } },
  h2s: { name: 'Bambu Lab H2S', w: 340, d: 320 },
  a2l: { name: 'Bambu Lab A2L', w: 330, d: 320 },
  a1: { name: 'Bambu Lab A1', w: 256, d: 256 },
  p2s: { name: 'Bambu Lab P2S', w: 256, d: 256 },
  p3c: { name: 'Bambu Lab P3C', w: 256, d: 256, mixes: true },
  x2d: { name: 'Bambu Lab X2D', w: 256, d: 256, reach: [0, 256], both: [20.5, 256], mixes: true, soft: 1, late: '2 hours' },
  p1s: { name: 'Bambu Lab P1S', w: 256, d: 256, corner: [18, 28] },
  p1p: { name: 'Bambu Lab P1P', w: 256, d: 256, corner: [18, 28] },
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
  carry: { name: 'Carry case', note: 'Adds a carry handle, a drawer lock and covered drawers.',
    params: { carry_handle: true, carry_handle_raised: true, covered_drawers: true, drawer_lock: 'blade' } },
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
// depthFor: how deep the ribs have to be, in mm, if the floor may sag that much in months
function depthFor(kg, w, d, sag = 1) {
  const a = Math.min(w, d) * 42, r = Math.max(w, d) / Math.min(w, d), q = kg * 9.81 / (w * d * 42 * 42);
  const s = lookup(r, [[1, 0.00406], [1.2, 0.00564], [1.5, 0.00772], [2, 0.01013], [3, 0.01223], [4, 0.0128]]);
  const m = lookup(r, [[1, 0.048], [1.2, 0.0627], [1.5, 0.0812], [2, 0.1017], [3, 0.1189], [4, 0.1235]]);
  return Math.max(Math.cbrt(0.1523 * q * a ** 4 * s / sag), Math.sqrt(q * a * a * m / 0.1009 / 0.5));
}
function floorFor(kg, w, d, least = 3) {
  const t = depthFor(kg, w, d); for (const e of [3, 4, 5, 7, 9, 12]) if (e >= least && 4.65 + e >= t - 1e-9) return e;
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
// Simple drawers whose front clicks on (made: 'body_front') start higher: their floor has less depth, but more room to sag over what lies below. So it may sag 2 mm, not 1, and this looks for the
// lowest cabinet floor that holds the weight for them too. What a floor is worth, as the depth of an open one with sliders, compared by the sections of the ribs.
// With low bottom edges a skin has room from a floor of 4 on. others: there are drawers that need what floorPick() chose; fixed: what the user has set
const START = { open: 1.25, low: 2.65, covered: 1.5 }, closes = (e, start) => e - 0.4 - start >= 0.8 - 1e-6;      // (lib/one_piece.scad: op_z0, op_skin)
const worth = (e, start, skin) => skin ? e - start + 1 : e - start - 0.5 - 0.2 * (e - 3);
function simpleFloor(kg, w, d, covered, lock, floor, others, fixed) {
  if (!floor.open_pockets || fixed.open_pockets === false) return floor;
  const need = depthFor(kg, w, d, 2) - 4.65, all = [], has = (k, v) => fixed[k] === undefined || fixed[k] === v;
  for (let e = 3; e <= 12; e++) for (const low of covered || lock ? [false] : [true, false]) for (const skin of covered ? [true] : [false, true]) {
    const start = START[covered ? 'covered' : low ? 'low' : 'open'];
    if (e < (lock ? 5 : 3) || others && (e < floor.grid_extra_thickness || floor.closed_floor && !skin) || skin && !closes(e, start)) continue;
    if (!has('grid_extra_thickness', e) || !covered && (!lock && !has('low_drawers', low) || !has('closed_floor', skin))) continue;
    all.push({ set: { grid_extra_thickness: e, closed_floor: !covered && skin, low_drawers: low }, high: e + (low ? 1.1 : 2.5), worth: worth(e, start, skin) });
  }
  const best = all.filter(x => x.worth >= need - 1e-9).sort((a, b) => a.high - b.high || a.set.closed_floor - b.set.closed_floor)[0] || all.sort((a, b) => b.worth - a.worth || a.high - b.high)[0];
  return best ? { ...floor, ...best.set } : floor;
}
// Does the fold-out handle fit drawer k (thin, slim and low ones never take it)? One that is or would be in one piece takes it from 4 units, others from 5 (drawers.js: folds)
function flipFits(get, k, L = Drawers.list(get)) { const d = L[k]; return !!d && d.type === 'bins' && !!Drawers.folds(get, d.u, !!d.made && k > 0 && get('simple_drawer_build') === 'one_piece'); }
// The settings chosen for the user; state: {use, bed, load}; get(name): a parameter's value before these.
function auto(state, get) {
  const use = { ...USES[state.use].params }, L = Drawers.list(get);
  // what small cabinets have no room for (as in makerworld/make_mw.py)
  if (get('grid_width') < 3) delete use.drawer_lock;
  if (get('grid_width') < 4 || get('grid_depth') < 4) { delete use.carry_handle; delete use.carry_handle_raised; }
  // the lock's tooth on the drawer side needs a floor of 5
  const lock = (state.params || {}).drawer_lock ?? use.drawer_lock ?? get('drawer_lock');
  if (Drawers.thin(L) || L.some(d => d.low)) use.covered_drawers = true;                // the drawer above is the lid of a thin or low drawer
  // a drawer with a sliding cover brings its own lid, and the cover needs the room over it (drawers.js: COVERS)
  const slats = Drawers.covering(get, L); if (slats && !Drawers.thin(L) && !L.some(d => d.low)) delete use.covered_drawers;
  const covered = (state.params || {}).covered_drawers ?? use.covered_drawers ?? get('covered_drawers');
  const floor = floorPick(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), covered, lock !== undefined && lock !== 'none');
  const known = k => k === 'covered_drawers' ? covered : get(k), bodies = Drawers.list(k => k === 'simple_drawer_build' ? Drawers.build(known, s => fits(BEDS[state.bed], s)) : known(k)).map(d => d.made === 'body_front' && d.bottom === 'gridfinity');
  if (bodies.some(Boolean)) {      // (what is automatic for a setting never hangs on that setting's own value: one that equals it is forgotten, and must not change then)
    const was = { ...floor }, others = L.some((d, k) => d.type === 'bins' && d.bottom === 'gridfinity' && !bodies[k]);
    for (const k of ['grid_extra_thickness', 'closed_floor', 'low_drawers']) floor[k] = simpleFloor(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), covered, lock !== undefined && lock !== 'none', was, others, { ...state.params, [k]: undefined })[k];
  }
  // no drawer for bins: a flat plate carries the things
  const own = L.filter(d => d.type === 'bins');
  if (own.length && own.every(d => d.bottom !== 'gridfinity')) Object.assign(floor, Bottoms.floorFor(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), covered, lock !== undefined && lock !== 'none'));
  // beside drawers for bins: their floor stays, and the plate is as thick as the weight needs all the same
  else if (own.some(d => d.bottom !== 'gridfinity')) {
    const f = Bottoms.floorFor(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), covered, lock !== undefined && lock !== 'none');
    floor.flat_floor_thickness = f.flat_floor_thickness; floor.grid_extra_thickness = Math.max(floor.grid_extra_thickness, f.grid_extra_thickness);
  }
  // without sliders a flat bottom may be thinner than 3.8 (lib/one_piece.scad: op_plate), if that holds the weight
  if (!floor.flat_floor_thickness && own.some(d => d.slides === 'simple' && d.bottom !== 'gridfinity') && Bottoms.sag(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), Math.max(get('grid_width'), get('grid_depth')) > 3 ? 3 : 2.4) > 1.5) floor.flat_floor_thickness = 3.8;
  // flat bottoms and compartments of low drawers: as thick as the weight needs there, if that is more
  const thick = Math.max(0, ...L.filter(d => d.low && d.bottom !== 'gridfinity').map(d => Bottoms.lowFloor(LOADS[state.load].kg, d.slides, get('grid_width'), get('grid_depth'), covered)));
  if (thick) floor.flat_floor_thickness = Math.max(thick, floor.flat_floor_thickness || 0);
  if (slats) { if (!covered) { floor.grid_extra_thickness = Math.max(floor.grid_extra_thickness, Drawers.COVERS.floor); floor.low_drawers = false; } }
  const bed = { ...BEDS[state.bed].auto }; if (api.holds(state.bed) < 2) bed.label_style = 'engraved';      // (a label with words in a second color needs two filaments at once)
  const P = state.params || {}, all = n => P[n] ?? use[n] ?? floor[n] ?? get(n);
  // too big for names in a second color: they are engraved, but the levers on the sliders, which are small, keep theirs
  if (bed.joint_marks && !colorFits(BEDS[state.bed], all)) { delete bed.joint_marks; if (P.joint_marks === undefined && all('assembly_marks') !== false) bed.lever_marks = 'color'; }
  // the lock symbols go with the levers, and those with the names until the person decides
  const lever = P.lever_marks ?? bed.lever_marks ?? 'follow';
  if (lever === 'color' || (lever === 'follow' && (P.joint_marks ?? bed.joint_marks ?? get('joint_marks')) === 'color')) if (colorFits(BEDS[state.bed], all, 'use')) bed.lock_marks = 'inlay';
  // rubber feet printed into the bottom where the printer can do that, else feet of the cabinet's own plastic
  bed.feet_style = feetIn(BEDS[state.bed], all) ? 'printed' : 'solid';
  return { ...bed, ...use, ...floor };
}
// a cover prints as one flat piece with two plastics: [width, depth] in mm. What is in the way on this printer: '' | 'big' | 'mix' (TPU in PLA at this size) | 'tower' (no room for the prime tower beside it): coverNo
const coverSize = (w, d) => [w * 42 + 5.8, d * 42 + 15.6]
// can this printer print TPU into a part of this size? With two nozzles both have to reach all of it
const mixFits = (bed, a, b) => { const w = (bed.both ? bed.both[1] - bed.both[0] : bed.w) - 0.4, d = bed.d - 0.4; return !!bed.mixes && (a <= w && b <= d || b <= w && a <= d) && (!bed.no || fits(bed, [a, b])); };
// is there room for the keys that join cabinets side by side? (2 deep, the lock or the feet are where the only ones would be: lib/side_by_side.scad, sbs_free)
const joins = get => get('grid_depth') > 2 || !(get('drawer_lock') === 'blade' || get('stack_any') && get('grid_width') >= 4);
const feetIn = (bed, get) => mixFits(bed, ...sizes(get, get('grid_width'), get('grid_depth'), get('num_drawers'), get('bin_units')).panel);
// Print sizes of the big parts, clips included, from the parameters (as gridfinidrawer.scad works them out).
// tests/size_test.py compares them with the real parts: run it after any change to the panels, walls or joints.
// What the carry handle's two sizes can be in this cabinet: [least, most] (lib/stacking.scad: ch_W_most, dw_room, ch_T_least, ch_T_max)
function handleRoom(get) {
  const rail = get('rail_thickness') || get('wall_thickness') - 0.2, panel = get('panel_thickness') || get('wall_thickness'), floor = get('carry_handle_floor'), dowel = get('carry_handle_pin') === 'printed dowel', L = Drawers.list(get);
  const low = get('covered_drawers') ? get('cover_gap') : get('drawer_face_clearance') / 2, z0 = -2.5 - low - (L[0].type === 'slim' ? 3 : 0);
  const most = Math.min(22, 2 * panel - floor - 1.3 - 2.5 - z0), out = dowel ? 9.9 : /screw/.test(get('carry_handle_pin')) ? 12 : 8;
  // (with the lock, or feet for any stack, nothing can stand at the very front: a hinge as far out as the feet would leave the cabinet with two of four)
  const wide = get('grid_unit') * get('grid_width') + 2 * rail + 2 * get('slide_gap'), shy = get('feet') && (get('drawer_lock') === 'blade' || (get('stack_any') && get('grid_width') >= 4));
  return { carry_handle_thickness: [dowel ? Math.min(most, 2 * (0.5 + panel - floor)) : 5, most], carry_handle_width: [dowel ? 102.4 : 80, wide - 2 * out - (shy ? Math.max(9.4, get('foot_d') + 5.3) : 9.4)] };
}
function sizes(get, w, d, n, u) {
  const wt = get('wall_thickness'), rail = get('rail_thickness') || wt - 0.2, panel = get('panel_thickness') || wt, back = get('drawer_back_thickness') || wt, out = get('panel_overhang') || 0;
  const face = get('face_thickness') || wt + get('face_skin'), gu = get('grid_unit'), h = Drawers.inside(k => k === 'num_drawers' ? n : k === 'bin_units' ? u : get(k)) + 2 * panel;
  const W = gu * w + 4 * rail + 2.5 + 2 * get('slide_gap') + 2 * out, D = gu * d + face + back + panel + 0.25 + out;
  const L = Drawers.list(get).filter(x => x.type === 'thin'), one = L.length ? { one: [W - 2 * out, gu * d + face - 8.9 + back - 7.5 + Math.max(...L.map(Drawers.long))] } : {};      // (a thin drawer prints in one piece)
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
function coverNo(bed, w, d) {
  const [a, b] = coverSize(w, d), W = (bed.both ? bed.both[1] - bed.both[0] : bed.w) - 0.4, D = bed.d - 0.4, T = 66, ok = (x, y) => x <= W && y <= D && (x + T <= W || y + T <= D) && (!bed.no || beside(bed, x + T, y) || beside(bed, x, y + T));
  return !fits(bed, [a, b]) ? 'big' : !mixFits(bed, a, b) ? 'mix' : ok(a, b) || ok(b, a) ? '' : 'tower';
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
// The widest round or square foot that has room between the edge of the bottom and the first joint of the walls, at the front, and between the last joint and the back (lib/feet.scad: ft_front_band, ft_back_band, ft_r)
function footMost(get) {
  const back = get('drawer_back_thickness') || get('wall_thickness'), panel = get('panel_thickness') || get('wall_thickness'), face = get('face_thickness') || get('wall_thickness') + get('face_skin'), any = get('stack_any') && get('grid_width') >= 4;
  const round = get('safe_edges') || any ? Math.max(get('panel_edge_round'), Math.min(get('safe_edge_r'), panel / 2 - 0.5)) : get('panel_edge_round');
  return Math.floor((8.55 + Math.min(face + 0.1 - Math.max(round, get('panel_edge_chamfer')) - 0.5, back + get('fit') - 1.5) - 1.6 - 2 * Math.max(0, 0.8 - get('foot_snap'))) * 2 + 1e-6) / 2;
}
// holds(printer): how many filaments the person's printers take at once. Here as they are usually sold; the page knows what somebody has (printplan.js)
const api = { holds: k => (Printers.places(k) || { places: 4 }).places, coverSize, coverNo, BEDS, know, beside, USES, LOADS, floorFor, floorPick, lowMost, flipFits, auto, joins, mixFits, feetIn, sizes, handleRoom, footMost, fits, colorFits, limits, depthFor, worth, closes, START };
if (node) module.exports = api; else root.Fit = api;
})(typeof self !== 'undefined' ? self : this);
