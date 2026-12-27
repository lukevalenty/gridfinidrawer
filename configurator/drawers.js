// What each drawer is: its height, how it slides, its bottom and its handle. Four choices that do not depend on each other, each with a value for the whole
// cabinet and a list for single drawers ('' or nothing there: the cabinet's). The same rules as lib/one_layer_sizes.scad and lib/slim_sizes.scad; tests/units_test.py compares
// the measures with the model's. Nothing here touches the page. Runs in node too.
// A drawer: { v: its height as the setting has it, type: 'bins' | 'thin' | 'slim', u: units (bins only), slides: 'sliders' | 'simple', made: how a simple one is made (BUILDS) or '', bottom, lane: what lies in its lanes or '', layout, things: the bins in it (things.js), pull, wish: the pull in the settings, text }
//   thin  as high as one layer of pencils: one piece, with a lid that is the drawer above. drawer_bin_units has 'one layer'
//   slim  24.2 mm, four pieces, always with sliders: 'slim'
//   low   for bins of 2 or 3 units: 'low 2', 'low 3' (lib/low_drawer.scad). Without sliders it is a kind of thin drawer (type 'thin'), with sliders a kind of slim one (type 'slim'): the walls,
//         the pull and the stop are theirs. low: 2 or 3, 0 on every other drawer. Its bottom is always 'gridfinity'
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
const LOW_SLIDE = 18.9;                                                   // with sliders: how far a side slides back on its hooks (lib/low_drawer.scad: ls_shift)
const LOW_WIDTH = 2;                                                      // least width with sliders (in one cell the front could not be told from that of the highest drawer)
const MOST = 28;                                                          // drawers in a cabinet: as many thin ones as the highest cabinet that a printer here can print (sharecode.js: a list in a link has room for 29)
const BASES = { low: 40, high: 60 };                                    // the floor base (setting floor_base): from the floor to the cabinet, mm (lib/floor_base.scad: fb_h)
const NEEDS = { depth: 3, width: 2, most: 6, height: 45 };                 // thin drawers: least depth, width from and to, and the cabinet higher than this
const LONG = { simple: 43.3, sliders: 38.4 };                              // a thin drawer with its pull is this much longer than its units
// How an ordinary drawer without sliders is made (simple_drawer_build). What the bed must take, mm more than its units: width, depth. The front lies on its own for body_front
const BUILDS = { body_front: [[21.3, 14.5], [33, 0]], one_piece: [[33.1, 36.4]], parts: [] };
// the way that is used: the one asked for if the bed takes it (fits: [w, d] => yes or no), else the next one; five parts always do. '': the model does not have this choice
function build(get, fits, want = get('simple_drawer_build')) {
  if (want === undefined) return '';
  if (want === 'one_piece' && get('covered_drawers') && !mixed(n => n === 'simple_drawer_build' ? want : get(n))) want = 'body_front';       // (none of them can be)
  const w = get('grid_width') * 42, d = get('grid_depth') * 42, ok = b => BUILDS[b].every(([x, y], i) => fits(i ? [w + x, 60] : [w + x, d + y]));
  return [want, 'body_front'].find(b => BUILDS[b] && ok(b)) || 'parts';
}
const STOP_ROOM = 2.2, STOP_PITCH = { pencils: 7.68 };                      // the stop of a thin drawer without sliders takes this much beside its lanes, on each side (lib/one_layer_stop.scad: wr_zone), and its pencil lanes may be a little narrower (wr_pitch)
const isLane = b => b in THIN, getter = g => typeof g === 'function' ? g : k => g[k];
const at = (l, k) => (Array.isArray(l) ? l[k] : '') || '';

// WHAT MAY BE IN ONE PIECE: the one place with the rule (the same as op_one and op_over in lib/one_piece.scad). '' or the reason why drawer k may not:
//   'lowest'  its groove would cut the joint at the walls' lower edge
//   'over'    covered drawers: right over a slim drawer or a thin one with sliders, whose sides have no room for the levers
// Asked about the drawers in the settings (get), whatever drawer k is now
const typeAt = (get, k) => typeOf((get('drawer_bin_units') || [])[k], slidesAt(get, k)), slidesAt = (get, k) => at(get('drawer_slides_each'), k) || get('drawer_slides') || 'sliders';
const notWhole = (get, k) => { if (!k) return 'lowest'; if (!get('covered_drawers')) return ''; const t = typeAt(get, k - 1); return t === 'slim' || t === 'thin' && slidesAt(get, k - 1) !== 'simple' ? 'over' : ''; };
// a covered cabinet that has drawers in one piece: a few of its other parts are different too (op_mix)
const mixed = get => !!get('covered_drawers') && get('simple_drawer_build') === 'one_piece' && Array.from({ length: get('num_drawers') }, (_, k) => k).some(k => typeAt(get, k) === 'bins' && slidesAt(get, k) === 'simple' && !notWhole(get, k));
// what an ordinary drawer without sliders is made of (lib/one_piece.scad: op): 'parts' | 'body_front' | 'one_piece'
const madeAs = (get, k) => { const b = get('simple_drawer_build') || 'parts'; return b === 'one_piece' && notWhole(get, k) ? 'body_front' : b; };
// the handle to keep in the settings: a drawer in one piece shows the standard one, but the one chosen for it comes back when it gets a front again
const kept = d => d.made === 'one_piece' && d.pull === 'original' && d.wish ? d.wish : d.pull;

function list(g) {
  const get = getter(g), U = get('drawer_bin_units') || [], T = get('label_texts') || [], n = get('num_drawers');
  const L = Array.from({ length: n }, (_, k) => {
    const v = typeof U[k] === 'number' || WORDS.includes(U[k]) ? U[k] : get('bin_units'), way = at(get('drawer_slides_each'), k) || get('drawer_slides') || 'sliders', type = typeOf(v, way), low = lowOf(v);
    let bottom = at(get('drawer_bottoms'), k) || get('drawer_bottom') || 'gridfinity';
    if (low) bottom = 'gridfinity';
    else if (type === 'thin' && !isLane(bottom) || type === 'slim' && !SLIMS.includes(bottom)) bottom = type === 'slim' && bottom === 'pens' ? 'markers' : 'pencils';
    const lay = (get('divider_layouts') || [])[k], slides = type === 'slim' ? 'sliders' : way, made = type === 'bins' && slides === 'simple' ? madeAs(get, k) : '', wish = at(get('handle_style_each'), k) || get('handle_style'), thin = type === 'thin';
    return { v, type, low, u: type === 'bins' ? v : 0, slides, made, bottom, lane: isLane(bottom) ? bottom : '',
      layout: Array.isArray(lay) && lay.length ? lay : [], things: (type === 'bins' || low) && (bottom === 'gridfinity' || bottom === 'things') && (get('drawer_things') || NO_THINGS)[k] || NO_THINGS, pull: made === 'one_piece' ? 'original' : wish, wish,
      // of thin drawers: where the pull stands (0 left, 1 middle, 2 right by turns; the push button is at one place on all of them), and the stop
      col: thin && get('one_layer_pull') !== 'push_button' ? k % 3 : 0, stop: thin && slides === 'simple' && !!get(low ? 'simple_stop' : 'one_layer_stop'), text: T[k] === undefined ? '' : String(T[k]) };
  });
  L.forEach((d, k) => { d.rise = rise(get, L, k); });       // (mm: it stands under a drawer of another kind)
  return L;
}
// the settings for these drawers; g: today's. A choice that all drawers share becomes the cabinet's.
function save(L, g) {
  const get = getter(g), trim = l => { while (l.length && (l[l.length - 1] === '' || (Array.isArray(l[l.length - 1]) && !l[l.length - 1].length))) l.pop(); return l; }, all = f => L.every(d => f(d) === f(L[0]));
  const o = { num_drawers: L.length, label_texts: L.map(d => d.text) };
  if (all(d => d.v) && typeof L[0].v === 'number') Object.assign(o, { bin_units: L[0].v, drawer_bin_units: [] }); else o.drawer_bin_units = L.map(d => d.v);
  const each = (one, many, f, own = () => true) => { const M = L.filter(own), same = M.length && M.every(d => f(d) === f(M[0])); if (same) o[one] = f(M[0]); const base = o[one] ?? get(one); o[many] = same && M.length === L.length ? [] : trim(L.map(d => own(d) && f(d) !== base ? f(d) : '')); };
  each('drawer_slides', 'drawer_slides_each', d => d.slides, d => d.v !== SLIM);
  each('drawer_bottom', 'drawer_bottoms', d => d.bottom, d => !d.low);
  each('handle_style', 'handle_style_each', kept, d => d.type === 'bins');
  o.drawer_things = trim(L.map(d => (d.type === 'bins' || d.low) && (d.bottom === 'gridfinity' || d.bottom === 'things') && d.things || NO_THINGS));
  o.divider_layouts = trim(L.map(d => d.bottom === 'dividers' ? d.layout : []));
  return o;
}
// ---- measures
const thin = L => L.some(d => d.type === 'thin'), special = L => L.some(d => d.type !== 'bins');
const binPitch = (g, u) => { const get = getter(g); return 7 * u + (get('bin_stacking_lip') ? 4.4 : 0) + get('grid_extra_thickness') + (get('low_drawers') && !get('covered_drawers') ? 1.1 : 2.5) + (get('covered_drawers') ? get('cover_gap') : get('bin_headroom') + get('drawer_face_clearance') / 2); };
const locked = get => (get('drawer_lock') || 'none') !== 'none';
// low drawers: how high one is, and where its bins stand over the model's zero (lib/low_drawer.scad: lw_bin_z)
const lowHigh = (g, d) => { const b = 7 * d.low + (getter(g)('bin_stacking_lip') ? 4.4 : 0); return d.type === 'thin' ? Math.ceil((0.8 + b) / 0.2 - 0.01) / 5 : Math.max(23.2, 4.8 + b); };
const lowStand = d => d.type === 'thin' ? -1.5 : 2.3;
const thinHigh = (g, d) => d.low ? lowHigh(g, d) : THIN[d.lane].h;
// a slim front is 3 mm higher: the highest drawer, and with the lock right under an ordinary one or a thin one without sliders
const highFront = (g, L, k) => { const a = L[k + 1]; return !a || locked(getter(g)) && (a.type === 'bins' || a.type === 'thin' && a.slides === 'simple'); };
// a thin drawer with sliders under one of another kind: the roof of its sliders' groove needs room beside that drawer's sides, so a pencil drawer is this much higher there (lib/one_layer_sizes.scad: ol_h)
const rise = (g, L, k) => { const d = L[k], a = L[k + 1]; return d.type === 'thin' && d.slides === 'sliders' && a && a.type !== 'thin' ? Math.max(0, 12.4 - getter(g)('cover_gap') - THIN[d.lane].h) : 0; };
// how much of the cabinet's height drawer k takes
function pitch(g, L, k) {
  const get = getter(g), d = L[k], a = L[k + 1], gap = get('cover_gap');
  if (d.type === 'thin') return Math.max(thinHigh(g, d) + rise(g, L, k) + gap + (a && a.type !== 'thin' ? 0.8 : a && d.slides === 'sliders' && a.slides === 'simple' ? 1.6 : 0), a ? 0 : 11.2);
  if (d.type === 'slim') return (d.low ? lowHigh(g, d) : 23.2) + (get('covered_drawers') ? gap : get('drawer_face_clearance')) + (highFront(g, L, k) ? 3 : 0);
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
// ---- one step lower or higher. Under 4 units a drawer with lanes can be slim, then thin; one for bins 3 and 2 units (low)
const ladder = (d, low) => { const l = d.low || d.bottom === 'gridfinity' ? [...LOW] : isLane(d.bottom) ? [ONE, ...(SLIMS.includes(d.bottom) ? [SLIM] : [])] : []; for (let u = low; u <= 20; u++) l.push(u); return l; };
function step(d, by, low) { const l = ladder(d, low), i = l.indexOf(d.v), to = l[(i < 0 ? l.indexOf(low) : i) + by]; return to === undefined ? null : resize(d, to); }
// the same drawer with sliders or without: a low one changes its family with that
const slid = (d, slides) => ({ ...d, slides, type: typeOf(d.v, slides) });
// a thin drawer starts without sliders, every other one with them; between low and higher ones for bins that stays as it is
const resize = (d, v) => { const low = lowOf(v); if (low || d.low && typeof v === 'number') return { ...d, v, type: typeOf(v, d.slides), low, u: low ? 0 : v, bottom: 'gridfinity', lane: '', layout: [], made: '' };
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
const api = { frontTag, MOST, groups, ONE, SLIM, LOW, WORDS, LOW_WIDTH, LOW_SLIDE, BASES, lowOf, typeOf, lowHigh, lowStand, THIN, SLIMS, NEEDS, list, save, thin, special, binPitch, highFront, pitch, pitches, inside, LONG, lanes, instead, mm, ladder, step, resize, slid, order, ORDER_WHY, moved, places, strain, isLane, BUILDS, build, notWhole, mixed };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Drawers = api;
})(typeof self !== 'undefined' ? self : this);
