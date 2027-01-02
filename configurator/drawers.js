// What each drawer is: its height, how it slides, its bottom and its handle. Four choices that do not depend on each other, each with a value for the whole
// cabinet and a list for single drawers ('' or nothing there: the cabinet's). The same rules as lib/one_layer_sizes.scad and lib/slim_sizes.scad; tests/units_test.py compares
// the measures with the model's. Nothing here touches the page. Runs in node too.
// A drawer: { v: its height as the setting has it, type: 'bins' | 'thin' | 'slim', u: units (bins only), slides: 'sliders' | 'simple', made: how a simple one is made (BUILDS) or '', bottom, lane: what lies in its lanes or '', layout, things: the bins in it (things.js), pull, wish: the pull in the settings, which is another one where the fold-out one does not fit (fell), deep: it has the longer fold-out pull of low drawers in one piece, text }
//   cover: it has a sliding cover (model/roll_cover.scad): a drawer of its own kind that takes the place of an ordinary one. The bins in it are one unit lower than the drawer. wants: it should have one, and why not if it cannot (COVERS)
//   thin  as high as one layer of pencils: one piece, with a lid that is the drawer above. drawer_bin_units has 'one layer'
//   slim  24.2 mm, four pieces, always with sliders: 'slim'
//   low   for bins of 2 or 3 units: 'low 2', 'low 3' (lib/low_drawer.scad). Without sliders it is a kind of thin drawer (type 'thin'), with sliders a kind of slim one (type 'slim'): the walls,
//         the pull and the stop are theirs. low: 2 or 3, 0 on every other drawer. Its bottom is 'gridfinity' unless its own entry in drawer_bottoms says 'flat' or 'dividers' (LOW_BOTTOMS):
//         drawer_bottom, for the whole cabinet, does not count. Links from before these bottoms have low drawers with squares in cabinets whose drawer_bottom is another
(function (root) {
'use strict';
const Bottoms = typeof module !== 'undefined' && module.exports ? require('./bottoms.js') : root.Bottoms, NO_THINGS = [];
const ONE = 'one layer', SLIM = 'slim', LOW = ['low 2', 'low 3'], WORDS = [ONE, SLIM, ...LOW];                                   // (go into links: only ever add at the end)
// thin drawers: height, room for one, name on the part, lanes lost at the sides without and with sliders (mm of the drawer's width)
const THIN = {
  pencils: { h: 10, pitch: 7.7, part: 'PENCIL DRAWER', name: 'pencils' }, thin_markers: { h: 13, pitch: 10.7, part: 'THIN MARKER DRAWER', name: 'thin markers' },
  markers: { h: 20.8, pitch: 18.6, part: 'MARKER DRAWER', name: 'markers' }, pens: { h: 14.4, pitch: 12.8, part: 'PEN DRAWER', name: 'pens' } };
const SLIMS = ['pencils', 'thin_markers', 'markers'];
const EDGE = { simple: -3, sliders: 12.3 }, SLIM_ROWS = { pencils: [7.7, 8.5, 48], thin_markers: [10.6, 8.5, 72], markers: [18.5, 6, 0] };      // lanes: from a drawer's edge to the first; slim: room for one, edge, a divider about every
// low drawers: units of the bins from a height in the settings, 0 for others; the family of any height
const lowOf = v => v === LOW[0] ? 2 : v === LOW[1] ? 3 : 0, typeOf = (v, slides) => lowOf(v) ? slides === 'simple' ? 'thin' : 'slim' : v === ONE ? 'thin' : v === SLIM ? 'slim' : 'bins';
const LOW_BOTTOMS = ['gridfinity', 'flat', 'dividers'], lowBottom = b => LOW_BOTTOMS.includes(b) ? b : 'gridfinity';
const LOW_SLIDE = 18.9;                                                   // with sliders: how far a side slides back on its hooks (lib/low_drawer.scad: ls_shift)
const LOW_WIDTH = 2;                                                      // least width of slim ones and of low ones with sliders (in one cell the front could not be told from that of the highest drawer, and beside the label there is no room for the handle)
const MOST = 28;                                                          // drawers in a cabinet: as many thin ones as the highest cabinet that a printer here can print (sharecode.js: a list in a link has room for 29)
const BASES = { low: 40, high: 60 };                                    // the floor base (setting floor_base): from the floor to the cabinet, mm (lib/floor_base.scad: fb_h)
const NEEDS = { depth: 3, width: 2, most: 6, height: 45 };                 // thin drawers: least depth, width from and to, and the cabinet higher than this
const LONG = { simple: 43.3, sliders: 38.4 };                              // a thin drawer with its pull is this much longer than its units
const FOLD_WIDTH = 3, FOLD_LESS = 18.3, FOLD_DEEP = 1.8;                   // the folding handle: from this width on; so much shorter is the drawer on the bed; the room inside is this much longer than the squares
const long = d => LONG[d.slides] - (d.fold ? FOLD_LESS : 0);
// How an ordinary drawer without sliders is made (simple_drawer_build). What the bed must take, mm more than its units: width, depth. A body and its front are always smaller than the cabinet's own bottom
const BUILDS = { body_front: null, one_piece: [33.1, 36.4] };
// the way that is used: the one asked for if the bed takes it (fits: [w, d] => yes or no), else with a front of its own. '': the model does not have this choice
const makes = (get, fits, b) => !BUILDS[b] || fits([get('grid_width') * 42 + BUILDS[b][0], get('grid_depth') * 42 + BUILDS[b][1]]);
const build = (get, fits, want = get('simple_drawer_build')) => want === undefined ? '' : want === 'one_piece' && makes(get, fits, want) ? want : 'body_front';
// the Gridfinity squares of a body stand this much further back than those of other drawers, in mm: the joint with its front lies before the bins' feet (lib/one_piece.scad: op_sy)
const setBack = get => Math.min(3.4, (get('drawer_back_thickness') || get('wall_thickness')) - 2.1);
const STOP_ROOM = 2.2, STOP_PITCH = { pencils: 7.68 };                      // the stop of a thin drawer without sliders takes this much beside its lanes, on each side (lib/one_layer_stop.scad: wr_zone), and its pencil lanes may be a little narrower (wr_pitch)
const isLane = b => b in THIN, getter = g => typeof g === 'function' ? g : k => g[k];
// bins stand only on a bottom with squares: the Gridfinity one, or the one they are part of. An ordinary or a low drawer can have it
const grid = d => (d.type === 'bins' || !!d.low) && (d.bottom === 'gridfinity' || d.bottom === 'things');
const at = (l, k) => (Array.isArray(l) ? l[k] : '') || '';

// Does the fold-out handle fit a drawer for bins of u units? The sums of lib/handles.scad (fp_ok, fp_ok1); tests/fold_test.py compares them. one: in one piece with its front there are no pins under
// the handle, so it may reach further down: from 4 units, not 5.
// 0: no, 1: yes, 2: yes, with that longer pull. foldLong: how long the pull is, from its hinge down, or 0
const PLAIN = { grid_width: 4, bin_stacking_lip: true, grid_extra_thickness: 3, low_drawers: false, covered_drawers: false, cover_gap: 1, bin_headroom: 2.35, drawer_face_clearance: 2.5, face_chamfer: 2, handle_width: 0 };
const folds = (g, u, one) => fold(g, u, one)[0], foldLong = (g, u, one) => fold(g, u, one)[1];
function fold(g, u, one) {
  const raw = getter(g), get = k => raw(k) ?? PLAIN[k], half = Math.max(40.4, get('handle_width') / 2 - 7) + 11.25, cover = get('covered_drawers'); if (half > 21 * get('grid_width') - 3) return [0, 0];
  const high = binPitch(get, u) - (cover ? Math.min(get('drawer_face_clearance'), get('cover_gap')) : get('drawer_face_clearance')) - get('face_chamfer'), room = l => l - (l >= 32 ? 9 : 7) - 3.8 >= 14.499;
  const a = Math.min(37, high - (get('low_drawers') && !cover ? 1.1 : 2.5) - 4.65 - get('grid_extra_thickness') - 7.3), b = Math.min(37, Math.max(high - 11.1, Math.min(high - 10, 25.3)));
  return room(a) ? [1, a] : one && room(b) ? [2, b] : [0, 0];
}
// Why an ordinary drawer without sliders gets a front of its own although all in one piece was chosen: 'lowest' (in one piece its groove would cut the joint at the walls' lower edge), 'pull' (the standard handle
// can only print on a front that lies flat), 'fold' (the fold-out one does not fit, so it is the standard one); '' : it is in one piece. The same as op_one() in lib/one_piece.scad
const apart = (get, k, u, wish) => !k ? 'lowest' : wish === 'none' ? '' : wish !== 'flip_pull' ? 'pull' : folds(get, u, true) ? '' : 'fold';
// the handle to keep in the settings: where the fold-out one does not fit, the standard one is shown, but it comes back when the drawer has room for it. (Whoever sets a pull sets wish too)
const kept = d => d.cover ? d.wish : d.fell && d.pull === 'original' && d.wish ? d.wish : d.pull;

function list(g) {
  const get = getter(g), U = get('drawer_bin_units') || [], T = get('label_texts') || [], n = get('num_drawers');
  const L = Array.from({ length: n }, (_, k) => {
    const v = typeof U[k] === 'number' || WORDS.includes(U[k]) ? U[k] : get('bin_units'), way = at(get('drawer_slides_each'), k) || get('drawer_slides') || 'sliders', type = typeOf(v, way), low = lowOf(v);
    let bottom = at(get('drawer_bottoms'), k) || get('drawer_bottom') || 'gridfinity';
    if (low) bottom = lowBottom(at(get('drawer_bottoms'), k));
    else if (type === 'thin' && !isLane(bottom) || type === 'slim' && !SLIMS.includes(bottom)) bottom = type === 'slim' && bottom === 'pens' ? 'markers' : 'pencils';
    const lay = (get('divider_layouts') || [])[k], slides = type === 'slim' ? 'sliders' : way, wish = at(get('handle_style_each'), k) || get('handle_style'), thin = type === 'thin', stands = type === 'bins' && slides === 'simple', why = stands && get('simple_drawer_build') === 'one_piece' ? apart(get, k, v, wish) : '';
    const made = !stands ? '' : get('simple_drawer_build') === 'one_piece' && !why ? 'one_piece' : 'body_front', room = type === 'bins' && wish === 'flip_pull' ? folds(get, v, made === 'one_piece') : 1, fell = !room;
    const way1 = get('one_layer_pull'), fold = thin && !low && way1 === 'folding' && get('grid_width') >= FOLD_WIDTH;
    const raw = (get('drawer_things') || NO_THINGS)[k];      // (waiting: bins that a saved design has for a drawer without squares. They are not shown, and they are there again when it gets squares)
    return { v, type, low, u: type === 'bins' ? v : 0, slides, made, bottom, lane: isLane(bottom) ? bottom : '',
      layout: Array.isArray(lay) && lay.length ? lay : [], things: grid({ type, low, bottom }) && raw || NO_THINGS, ...(raw && raw.length && !grid({ type, low, bottom }) ? { waiting: raw } : {}), pull: fell ? 'original' : wish, wish, fell, deep: room > 1, apart: why,
      // of thin drawers: where the pull stands (0 left, 1 middle, 2 right by turns; the push button and the folding handle are at one place on all of them), and the stop.
      // fold: it has the handle that folds flat; mute: and no room for a label (lib/one_layer_fold.scad)
      col: thin && way1 !== 'push_button' && !fold ? k % 3 : 0, ...(fold ? { fold: true, mute: get('grid_width') < 4 } : {}), stop: thin && slides === 'simple' && !!get(low ? 'simple_stop' : 'one_layer_stop'), text: T[k] === undefined ? '' : String(T[k]) };
  });
  { const C = get('drawer_covers'); L.forEach((d, k) => { d.wants = at(C, k) === 'sliding'; d.cover = d.wants && !coverNo(get, d); if (d.cover) { d.pull = 'flip_pull'; d.fell = false; d.deep = false; if (!coverLabel(get)) d.mute = true; } }); }      // (its handle is one of its own, for carrying)
  L.forEach((d, k) => { d.rise = rise(get, L, k); });       // (mm: it stands under a drawer of another kind)
  return L;
}
// how a drawer's handle is made: 'apart' (the fold-out one: a part of its own), 'front' (printed on the front, as a body of its own), 'one' (part of a thin drawer, so it has that drawer's color), '' (none)
const grip = d => d.cover ? 'case' : d.type === 'thin' ? 'one' : d.type === 'slim' ? 'front' : { flip_pull: 'apart', original: 'front' }[d.pull] || '';
// it is printed in one piece, so its parts can have other colors than its front or its body: 'one' with its front, 'body' where that clicks on, '' (panels, each printed alone: with sliders, or with a sliding cover)
const whole = d => d.cover ? '' : d.type === 'thin' || d.made === 'one_piece' ? 'one' : d.made === 'body_front' ? 'body' : '';
// ... and its handle, where that is printed on it (not the push button and the folding one of thin drawers: they move)
const held = (g, d) => !d.cover && d.type === 'thin' && !d.fold && getter(g)('one_layer_pull') !== 'push_button';
// ... and in how many layers of 0.2 its parts are (lib/drawer_colors.scad): all of it, its bottom, where sides and back start, and the handle on it. For the time that other colors take; near enough
const DEEP = { pencils: 2.6, thin_markers: 3.8, markers: 6, pens: 4.4 };
function tiers(g, d) {
  const get = getter(g), n = v => Math.round(v / 0.2), ge = get('grid_extra_thickness') ?? 3, h = DEEP[d.bottom] || 0, wide = Math.max(get('grid_width'), get('grid_depth')) * 42;
  if (d.type === 'thin') { const all = n(thinHigh(g, d) + (d.rise || 0)); return { all, bottom: d.low ? d.bottom === 'gridfinity' ? 28 : 16 : n(2.2 + h), wall: d.slides === 'simple' ? 16 : 4, handle: Math.min(50, all) }; }
  const up = d.made === 'body_front' ? 4 : 0, plate = Math.max(get('flat_floor_thickness') || 0, wide > 150 ? 3 : 2.4);      // (up: a body starts higher, over the hooks at the walls' lower edge)
  return { all: n(binPitch(g, d.u) - get('cover_gap') - (up ? 4 : 0)), bottom: Math.max(16, d.bottom === 'gridfinity' ? n(4.65 + ge + 2.5 - up) : n(plate + h)), wall: 16, handle: 0 };
}
// the settings for these drawers; g: today's. A choice that all drawers share becomes the cabinet's.
function save(L, g) {
  const get = getter(g), trim = l => { while (l.length && (l[l.length - 1] === '' || (Array.isArray(l[l.length - 1]) && !l[l.length - 1].length))) l.pop(); return l; }, all = f => L.every(d => f(d) === f(L[0]));
  const o = { num_drawers: L.length, label_texts: L.map(d => d.text) };
  if (all(d => d.v) && typeof L[0].v === 'number') Object.assign(o, { bin_units: L[0].v, drawer_bin_units: [] }); else o.drawer_bin_units = L.map(d => d.v);
  const each = (one, many, f, own = () => true) => { const M = L.filter(own), same = M.length && M.every(d => f(d) === f(M[0])); if (same) o[one] = f(M[0]); const base = o[one] ?? get(one); o[many] = same && M.length === L.length ? [] : trim(L.map(d => own(d) && f(d) !== base ? f(d) : '')); };
  each('drawer_slides', 'drawer_slides_each', d => d.slides, d => d.v !== SLIM);
  each('drawer_bottom', 'drawer_bottoms', d => d.bottom, d => !d.low);
  // (a low drawer says its bottom itself, always)
  if (L.some(d => d.low && d.bottom !== 'gridfinity')) o.drawer_bottoms = trim(L.map((d, k) => d.low ? d.bottom === 'gridfinity' ? '' : d.bottom : o.drawer_bottoms[k] || ''));
  each('handle_style', 'handle_style_each', kept, d => d.type === 'bins');
  // (one that is low, slim or thin has a pull of its own; the one it had before waits for the day it is higher again)
  { const base = o.handle_style ?? get('handle_style'); if (L.some(d => d.type !== 'bins' && kept(d) !== base)) o.handle_style_each = trim(L.map(d => kept(d) === base ? '' : kept(d))); }
  if (L.some(d => d.wants) || (get('drawer_covers') || []).length) o.drawer_covers = trim(L.map(d => d.wants ? 'sliding' : ''));
  o.drawer_things = trim(L.map(d => (grid(d) && d.things && d.things.length ? d.things : d.waiting) || NO_THINGS));
  o.divider_layouts = trim(L.map(d => d.bottom === 'dividers' ? d.layout : []));
  return o;
}
// ---- sliding covers (setting drawer_covers). The cover goes over the bins and, while it is open, under the floor: that takes one unit of the drawer's height
// how wide the label of a drawer with a cover is: between the places for the thumbs. 0: no room for one
const coverLabel = g => { const get = getter(g), w = get('grid_width'); return w < 3 ? 0 : Math.min(get('label_width'), 42 * w - 70); };
const COVERS = { least: 5, width: 2, depth: 2, floor: 5 };                // units of the drawer; of the cabinet; the floor (grid_extra_thickness) that the cabinet needs at least
// (3 wide the handle's ears stand where the thumbs go, up to 6 units. And the way under the floor has to be as long as the cover: a shallow drawer cannot be very high)
const coverLeast = w => w === 3 ? 7 : COVERS.least, coverMost = d => 6 * d - 1;
// why drawer d cannot have one: '' or a key: 'kind', 'slides', 'bottom', 'height', 'tall', 'size', 'covered' (the cabinet has covered drawers), 'made' (settings it was not made for)
const coverNo = (g, d) => { const get = getter(g); return d.type !== 'bins' ? 'kind' : d.slides === 'simple' ? 'slides' : d.bottom !== 'gridfinity' ? 'bottom' : d.u < coverLeast(get('grid_width')) ? 'height' : d.u > coverMost(get('grid_depth')) ? 'tall' : get('grid_width') < COVERS.width || get('grid_depth') < COVERS.depth ? 'size'
  : get('covered_drawers') ? 'covered' : !get('bin_stacking_lip') || get('grid_extra_thickness') < COVERS.floor || get('low_drawers') || Math.abs(get('bin_headroom') - 2.35) > 1e-6 || Math.abs(get('drawer_face_clearance') - 2.5) > 1e-6 ? 'made' : ''; };
// some drawer should have one: then the settings that are automatic make room for it (fit.js). It does not ask for those settings, so nothing goes round in circles
const covering = (g, L) => L.some(d => d.wants && !['kind', 'slides', 'bottom', 'height', 'tall', 'size'].includes(coverNo(g, d)));
// ---- measures
const thin = L => L.some(d => d.type === 'thin'), special = L => L.some(d => d.type !== 'bins');
// how far the walls and the front of a drawer reach below the model's zero, the underside of an ordinary floor (gridfinidrawer.scad: side_drop)
const drop = g => getter(g)('low_drawers') && !getter(g)('covered_drawers') ? 1.1 : 2.5;
const binPitch = (g, u) => { const get = getter(g); return 7 * u + (get('bin_stacking_lip') ? 4.4 : 0) + get('grid_extra_thickness') + drop(g) + (get('covered_drawers') ? get('cover_gap') : get('bin_headroom') + get('drawer_face_clearance') / 2); };
// A slim drawer's groove for its slider (lib/slim_sizes.scad: th_w0), and that slider's kind: 4, the slider of a drawer of 4 units, or 'slim', a part of its own. The groove of a drawer of 4 units grows with the
// space above the bins and with the gap between fronts; a slim one's does not, its sides stay as low as they are
const SLIM_GROOVE = 17.35, slimGroove = g => Math.min(SLIM_GROOVE, 13.75 + getter(g)('bin_headroom') + getter(g)('drawer_face_clearance') / 2);
const slimSlider = g => getter(g)('bin_stacking_lip') && 13.75 + getter(g)('bin_headroom') + getter(g)('drawer_face_clearance') / 2 < SLIM_GROOVE + 1e-6 ? 4 : 'slim';
// low drawers: how high one is, and where its bins stand over the model's zero (lib/low_drawer.scad: lw_bin_z)
const lowHigh = (g, d) => { const b = 7 * d.low + (getter(g)('bin_stacking_lip') ? 4.4 : 0); return d.type === 'thin' ? Math.ceil((0.8 + b) / 0.2 - 0.01) / 5 : Math.max(23.2, 4.8 + b); };
const lowStand = (g, d) => d.type === 'thin' ? -1.5 : 4.8 - drop(g);
const thinHigh = (g, d) => d.low ? lowHigh(g, d) : THIN[d.lane].h;
// a slim front is 3 mm higher on the highest drawer
const highFront = (L, k) => k === L.length - 1;
// a thin drawer with sliders under one of another kind: the roof of its sliders' groove needs room beside that drawer's sides, so a pencil drawer is this much higher there (lib/one_layer_sizes.scad: ol_h)
const rise = (g, L, k) => { const d = L[k], a = L[k + 1]; return d.type === 'thin' && d.slides === 'sliders' && a && a.type !== 'thin' ? Math.max(0, 12.4 - getter(g)('cover_gap') - THIN[d.lane].h) : 0; };
// how much of the cabinet's height drawer k takes
function pitch(g, L, k) {
  const get = getter(g), d = L[k], a = L[k + 1], gap = get('cover_gap');
  if (d.type === 'thin') return Math.max(thinHigh(g, d) + rise(g, L, k) + gap + (a && a.type !== 'thin' ? 0.8 : a && d.slides === 'sliders' && a.slides === 'simple' ? 1.6 : 0), a ? 0 : 11.2);
  if (d.type === 'slim') return (d.low ? lowHigh(g, d) : 23.2) + (get('covered_drawers') ? gap : get('drawer_face_clearance')) + (highFront(L, k) ? 3 : 0);
  return binPitch(get, d.u);
}
const pitches = (g, L = list(g)) => L.map((_, k) => pitch(g, L, k));
// the height of all drawers with the room under the lowest and over the highest: the inside of the cabinet
const inside = (g, L = list(g)) => pitches(g, L).reduce((a, b) => a + b, 0) + (getter(g)('covered_drawers') ? getter(g)('cover_gap') : 0) + (L[0].type === 'slim' ? 3 : 0);
const lanes = (d, w) => {
  if (!d.lane) return 0;
  if (d.type === 'thin') { const stop = d.stop && d.slides === 'simple'; return Math.floor((w * 42 - 2 * EDGE[d.slides] - (stop ? 2 * STOP_ROOM : 0)) / (stop && STOP_PITCH[d.lane] || THIN[d.lane].pitch) + 0.001); }
  if (d.type !== 'slim') return Bottoms.lanes(d.lane, w);
  const [p, e, by] = SLIM_ROWS[d.lane], W = w * 42 - 6.6 - 2 * e, g = by ? Math.max(1, Math.round(W / by)) : 1; return g * Math.max(1, Math.floor((W - (g - 1) * 2) / g / p + 0.001));
};
const mm = d => d.low ? 7 * (d.low - 2) + (d.type === 'thin' ? 20.2 : 24.2) : d.type === 'thin' ? THIN[d.lane].h + (d.rise || 0) : d.type === 'slim' ? 24.2 : 7 * d.u;
// drawers of one kind above each other that the page shows as one line: [{ at: the lowest, n }]
function groups(L) {
  const out = [];
  L.forEach((d, k) => { const g = out[out.length - 1], a = L[k - 1]; if (g && g.at + g.n === k && d.type === 'thin' && a.type === 'thin' && !d.low && !a.low && a.lane === d.lane && a.slides === d.slides) g.n++; else out.push({ at: k, n: 1 }); });
  return out.filter(g => g.n > 1);
}
// ---- one step lower or higher. Under 4 units a drawer with lanes can be slim, then thin; one for bins, with a flat bottom or with compartments 3 and 2 units (low)
// the heights under that which its bottom allows, the higher one first
const lows = d => d.low || LOW_BOTTOMS.includes(d.bottom) ? [LOW[1], LOW[0]] : isLane(d.bottom) ? [...(SLIMS.includes(d.bottom) ? [SLIM] : []), ONE] : [];
const ladder = (d, low) => { const l = lows(d).reverse(); for (let u = low; u <= 20; u++) l.push(u); return l; };
function step(d, by, low) { const l = ladder(d, low), i = l.indexOf(d.v), to = l[(i < 0 ? l.findIndex(x => typeof x === 'number') : i) + by]; return to === undefined ? null : resize(d, to); }
// the same drawer with sliders or without: a low one changes its family with that
const slid = (d, slides) => ({ ...d, slides, type: typeOf(d.v, slides) });
// a thin drawer starts without sliders, every other one with them; between low and higher ones that stays as it is, and so do bottom and compartments
const resize = (d, v) => { const low = lowOf(v); if (low || d.low && typeof v === 'number') return { ...d, v, type: typeOf(v, d.slides), low, u: low ? 0 : v, bottom: lowBottom(d.bottom), lane: '', layout: d.bottom === 'dividers' ? d.layout : [], made: '' };
  const type = typeOf(v, ''); return { ...d, v, type, low, u: type === 'bins' ? v : 0, slides: type === 'slim' ? 'sliders' : type === d.type ? d.slides : type === 'thin' ? 'simple' : 'sliders' }; };
// thin drawers go over the others: an ordinary drawer's floor does not close their lanes as well as another thin one's. Returns the new order: [old places]
const order = L => { const i = L.map((_, k) => k); return [...i.filter(k => L[k].type !== 'thin'), ...i.filter(k => L[k].type === 'thin')]; };
const ORDER_WHY = 'Thin drawers stay on top, and low ones without sliders: the drawer above is their lid.';      // (what the page says when somebody tries another order)
// moving drawers. The new order once the n drawers from place `at` on start at place `to`: [old places]
const moved = (L, at, to, n = 1) => { const i = L.map((_, k) => k), m = i.splice(at, n); i.splice(to, 0, ...m); return i; };
// where they can go: [lowest, highest] place, as far as order() leaves the drawers alone. order() is the only place with a rule about it
function places(L, at, n = 1) {
  const ok = to => { const M = moved(L, at, to, n).map(k => L[k]); return order(M).every((k, i) => k === i); };
  let lo = at, hi = at; while (lo > 0 && ok(lo - 1)) lo--; while (hi < L.length - n && ok(hi + 1)) hi++;
  return [lo, hi];
}
// what heavy things in a drawer without sliders mean: '' | 'hint' (gets stiff) | 'warn' (too heavy). load: a key of Fit.LOADS. Drawers for one layer: never
const strain = (d, load) => d.type !== 'bins' && !d.low || d.slides !== 'simple' ? '' : { medium: 'hint', heavy: 'warn', very_heavy: 'warn' }[load] || '';

// the model's color tag of a drawer's front (0), of the text on it (1; gridfinidrawer.scad: pc, pt), and of the symbols on a drawer in one piece (2; only the page tells them apart)
const frontTag = (n, body) => (body === 3 ? n < 10 ? 'f2f40' : 'f2f4' : body === 2 ? n < 10 ? 'f2f30' : 'f2f3' : body ? n < 10 ? 'f2f1e' : 'f2f0' : n < 10 ? '4a5fd' : '4a61') + n;
// a thin drawer that does better than a bin for `count` round things: { lane, holds, h, covers }, or null. covers: the drawers are open today, and a thin one makes each close the one below it (fit.js does it). squares: what the bin takes. Less than half a drawer: then the bin shares it with other things, and that is what it is for
function instead(o, get) {
  const W = get('grid_width'), D = get('grid_depth'); if (W < NEEDS.width || W > NEEDS.most || D < NEEDS.depth || o.length > D * 42 - 8 || 2 * o.squares < W * D) return null;
  const lane = ['pencils', 'thin_markers', 'pens', 'markers'].find(k => o.d <= Bottoms.LANES[k].d); if (!lane) return null;
  const holds = lanes({ type: 'thin', lane, slides: 'simple', stop: !!get('one_layer_stop') }, W); return holds < o.count ? null : { lane, holds, h: THIN[lane].h, covers: !get('covered_drawers') };
}
// the same for the label of drawer n: 0 the label, 1 the words on it
const labelTag = (n, body) => (body ? '1b1c' : 'f2f5') + String(n).padStart(2, '0');
// what roll_cover.scad gets for drawer d: { setting: value }. Its floor is 1 mm thinner than the others', the cover runs in that room
const coverSet = (g, d) => { const get = getter(g), E = get('grid_extra_thickness'); return { bin_units: d.u, grid_extra_thickness: E - 1, groove_z0: Math.round((E + 7.15) * 100) / 100 }; };
// its parts for printing (plater.js: part names) -> the model's; and the settings of the design that count for them, beside the less usual ones (units.js: other)
const COVER_PARTS = { cover_floor: 'floor', cover_side_left: 'side_left', cover_side_right: 'side_right', cover_front: 'front', cover_handle: 'handle', cover_slats: 'cover', cover_latch: 'latch', cover_pin_left: 'pin_left', cover_pin_right: 'pin_right', cover_band: 'cover_band',
  cover_floor_names: 'floor_names', cover_side_left_names: 'side_left_names', cover_side_right_names: 'side_right_names', cover_front_names: 'front_names' };
const COVER_TAKES = ['grid_width', 'grid_depth', 'drawer_lock', 'front_side_gap', 'safe_edges', 'label_holder', 'joint_marks', 'print_layout', 'bin_units', 'grid_extra_thickness', 'groove_z0'];
// THE NUMBER OF A DRAWER, as people see it: 1 is the top one. Everywhere inside, in settings and in links drawers are listed from the lowest (0) up; n: how many there are
const no = (k, n) => n - k, nos = (ks, n) => ks.map(k => n - k).sort((a, b) => a - b);
// Which drawers have the two FRONT PINS (model/lib/front_pins.scad: pn_on): every one with a front of its own. Those in one piece with their front have none
const pins = d => !!d.cover || d.type === 'slim' || d.type === 'bins' && d.made !== 'one_piece';
// Drawers of one cabinet whose pins are the same parts have the same word here. A pin is as long as the cabinet is wide. 'small': a low front has the small pin, one part for both ends. All others have a fork
// as high as their side, LEFT and RIGHT (front_pins.scad: pn_tall)
const pinKind = d => d.cover ? 'cover ' + d.u : d.type === 'slim' && d.v !== 'low 3' ? 'small' : String(d.v);
// what stands on a fork beside LEFT or RIGHT (pn_name)
const pinSays = d => d.cover ? 'COVER ' + d.u : String(d.low || d.u);
const api = { no, nos, pins, pinKind, pinSays, coverSet, COVER_PARTS, COVER_TAKES, COVERS, coverLabel, coverLeast, coverMost, coverNo, covering, grid, setBack, grip, whole, held, tiers, frontTag, labelTag, MOST, groups, ONE, SLIM, LOW, LOW_BOTTOMS, lowBottom, WORDS, LOW_WIDTH, LOW_SLIDE, BASES, lowOf, typeOf, lowHigh, lowStand, THIN, SLIMS, NEEDS, list, save, thin, special, drop, binPitch, slimGroove, slimSlider, highFront, pitch, pitches, inside, LONG, long, FOLD_WIDTH, FOLD_DEEP, lanes, instead, mm, folds, foldLong, apart, ladder, lows, step, resize, slid, order, ORDER_WHY, moved, places, strain, isLane, BUILDS, makes, build };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Drawers = api;
})(typeof self !== 'undefined' ? self : this);
