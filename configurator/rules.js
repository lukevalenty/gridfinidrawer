// What a design needs so that it works and can be printed. fit() brings a state (design.js: read) within that and says what it changed; the rest are measures and
// questions about a design. The page (app.js), the plain settings (plain.js) and the command line (tools/cabinet.js) all use these. Nothing here touches the page. Runs in node too.
//   get: a setting's value by its name, everything automatic worked out: valueOf()
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, from = (f, n) => node ? require(f) : root[n];
const Together = () => from('./together.js', 'Together'), Fit = from('./fit.js', 'Fit'), Drawers = from('./drawers.js', 'Drawers'), Bottoms = from('./bottoms.js', 'Bottoms'), Paint = from('./paint.js', 'Paint'), Things = from('./things.js', 'Things');
const BUILD = 'simple_drawer_build', nameOf = bed => Fit.BEDS[bed].name.replace('Bambu Lab ', '');
// how simple drawers are made: what was chosen, or the next way if the printer's bed is too small for it
const madeBy = (get, bed) => Drawers.build(get, s => Fit.fits(Fit.BEDS[bed], s));
// D: design.js for this model. The value of any setting of a state
function valueOf(D, st) { const get = D.look(st); return n => n === BUILD ? madeBy(get, st.bed) : get(n); }
// The cabinet's outside size with its drawers shut and its handle folded, from the settings (as gridfinidrawer.scad works it out): [width, depth, height] in mm
function outside(get) {
  if (get('only_bins')) { const dr = Things.drawer(get, 0); return [42 * dr.W, 42 * dr.D, Math.max(0, ...(get('own_drawer_things') || []).map(q => Things.look(q, dr, get('bin_label_style')).high))]; }      // (a drawer of your own: its squares, and the highest bin)
  const wt = get('wall_thickness'), rail = get('rail_thickness') || wt - 0.2, panel = get('panel_thickness') || wt, over = get('panel_overhang');
  const face = get('face_thickness') || wt + get('face_skin'), back = get('drawer_back_thickness') || wt, L = Drawers.list(get);
  return [42 * get('grid_width') + 4 * rail + 2 * get('slide_gap') + 2.5 + 2 * over, 42 * get('grid_depth') + back + get('fit') + panel + over + face + pull(get, L),
    Drawers.inside(get, L) + 2 * panel + (Drawers.BASES[get('floor_base')] || (get('feet') ? get('foot_protrude') : 0))];
}
// how far the handles stand out in front, mm
const pull = (get, L = Drawers.list(get)) => Math.max(0.1, ...L.map(d => d.type === 'thin' ? d.fold ? 0 : 22 : d.pull === 'original' ? get('handle_projection') || 20 : 0));
// every big part fits the printer's bed
function prints(get, bed) {
  const s = Fit.sizes(get, get('grid_width'), get('grid_depth'), get('num_drawers'), get('bin_units')), B = Fit.BEDS[bed];
  return Fit.fits(B, s.panel) && (!s.one || Fit.fits(B, s.one)) && Fit.fits(B, s.back) && Fit.fits(B, s.side);
}
// the lock spring fits widths 3 to 7 with the usual walls (lib/drawer_lock.scad: lk_sp_fits; lib/spring_lock.scad: the first asserts)
const springFits = get => {
  const wt = get('wall_thickness'), near = (a, b) => Math.abs(a - b) < 0.01, rail = get('rail_thickness') || wt - 0.2;
  return get('grid_width') >= 3 && get('grid_width') <= 7 && near((get('panel_thickness') || wt), 7.5) && near((get('face_thickness') || wt + get('face_skin')), 8.9) && near(2 * rail + get('slide_gap'), 15.3) && near(get('panel_overhang'), 0);
};
const tooLow = get => { const L = Drawers.list(get); return Drawers.thin(L) && Drawers.inside(get, L) + 2 * (get('panel_thickness') || get('wall_thickness')) <= Drawers.NEEDS.height; };
const lowest = get => get('bin_stacking_lip') ? 4 : 5;           // the slides need this much
// why rubber feet cannot be printed into the bottom, or ''
const feetWhy = (get, bed) => { const b = Fit.BEDS[bed], n = nameOf(bed); return Fit.feetIn(b, get) ? '' : b.mixes ? `the two nozzles of the ${n} cannot both reach all of a bottom this big` : `the ${n} cannot print rubber and hard plastic in one part`; };

// Bring the settings of a state within what the model and the printer can do. Returns what was changed: [{ k: the setting, t: in words }]
// One rule can undo what another one did: without the thin drawers on top the others are no longer covered and get higher, and the lock makes thin walls thicker. So all of them are gone through again
// until nothing changes, and what is said is what came of it: "drawers 5 to 3", not each step
const ROUNDS = 6;
function fit(D, defs, state) {
  const all = new Map(), now = () => JSON.stringify([Object.entries(state.params).sort(([a], [b]) => a < b ? -1 : 1), state.sprung]);
  for (let was = '', i = 0; i < ROUNDS && was !== now(); i++) {
    was = now();
    for (const c of once(D, defs, state)) { const id = c.what || c.bins ? c.k : c.k + c.t, old = all.get(id); all.set(id, !old ? c : c.what ? { ...c, from: old.from } : c.bins ? { ...c, bins: old.bins + c.bins } : old); }
  }
  return [...all.values()].filter(c => !c.what || c.from !== c.to).map(c => ({ k: c.k, t: c.what ? `${c.what} ${c.from} to ${c.to}` : c.bins ? `${c.bins === 1 ? 'one bin' : c.bins + ' bins'} less (no room ${c.k === 'drawer_things' ? `for ${c.bins === 1 ? 'it' : 'them'} ` : ''}at this size)` : c.t }));
}
function once(D, defs, state) {
  const bed = Fit.BEDS[state.bed], changes = [], P = state.params, note = (k, t) => { changes.push({ k, t }); };
  // values are asked many thousand times: they are kept until a setting changes, so change settings only with set, del and put
  let kept = new Map(), autos = null; const set = (n, v) => { P[n] = v; kept = new Map(); autos = null; }, del = n => { delete P[n]; kept = new Map(); autos = null; };
  const raws = new Map(), rawDefault = n => { if (!raws.has(n)) raws.set(n, D.rawDefault(n)); return raws.get(n); }, rawValue = n => n in P ? P[n] : rawDefault(n), defaultOf = n => { autos = autos || Fit.auto(state, rawValue); return n in autos ? autos[n] : rawDefault(n); };
  const value = n => { if (!kept.has(n)) { const v = n === BUILD ? madeBy(m => m === BUILD ? rawValue(m) : value(m), state.bed) : n in P ? P[n] : defaultOf(n); kept.set(n, v); } return kept.get(n); };
  const put = (n, v) => { if (JSON.stringify(v) === JSON.stringify(defaultOf(n))) del(n); else set(n, v); }, lockOn = () => value('drawer_lock') !== 'none', drawers = () => Drawers.list(value);
  for (const [k, v] of Object.entries(P)) { const p = defs.find(x => x.name === k), ok = p && D.sane(p, v, rawValue('bin_units'), true); if (ok === undefined) del(k); else if (ok !== v) set(k, ok); }
  const move = (name, v, what) => { const old = value(name); if (old === v) return; changes.push({ k: name, what, from: old, to: v }); put(name, v); };
  if (Drawers.thin(drawers()) && Fit.limits(bed, value).depth < Drawers.NEEDS.depth) {      // (a printer too small for their long parts)
    const was = drawers(), L = was.map(d => d.type === 'thin' ? Drawers.resize(d, lowest(value)) : d); for (const [k, v] of Object.entries(Drawers.save(L, value))) if (!['label_texts', 'num_drawers'].includes(k)) put(k, v);
    note('drawer_bin_units', `no thin drawers (their parts are too long for the ${nameOf(state.bed)})`);
  }
  move('grid_width', Math.min(value('grid_width'), Fit.limits(bed, value).width), 'width');
  move('grid_depth', Math.max(2, Math.min(value('grid_depth'), Fit.limits(bed, value).depth)), 'depth');   // (the sliders' levers need 2)
  const lo = lowest(value);
  if (value('bin_units') < lo) move('bin_units', lo, 'drawer height');
  if (value('drawer_bin_units').some(u => u < lo)) { put('drawer_bin_units', value('drawer_bin_units').map(u => typeof u === 'number' ? Math.max(u, lo) : u)); note('drawer_bin_units', `drawers at least ${lo} high`); }
  if (Drawers.thin(drawers())) {       // what thin drawers need
    const N = Drawers.NEEDS;
    if (P.covered_drawers === false) { del('covered_drawers'); note('covered_drawers', 'covered drawers (the drawer above is the lid)'); }
    if (value('grid_depth') < N.depth) move('grid_depth', N.depth, 'depth');
    if (value('grid_width') < N.width) move('grid_width', N.width, 'width');
    if (value('grid_width') > N.most) move('grid_width', N.most, 'width');
  }
  if (drawers().some(d => d.low || d.type === 'slim') && value('grid_width') < Drawers.LOW_WIDTH) move('grid_width', Drawers.LOW_WIDTH, 'width');
  if (drawers().some(d => d.low && d.type === 'slim')) {      // (their sides have hooks behind the slide groove)
    if (value('rail_thickness') && value('rail_thickness') < 7.3) { del('rail_thickness'); note('rail_thickness', 'walls 7.5 mm, for the low drawers'); }
    if (!value('rail_thickness') && value('wall_thickness') < 7.5) { put('wall_thickness', 7.5); note('wall_thickness', 'walls 7.5 mm, for the low drawers'); }
  }
  // The pockets for the front's pins and tongues are 7.2 deep (lib/front_pins.scad: pn_r). Over them 0.8 mm stay, on the side one sees. And near the lower edge, which slopes, 0.3 of slope and front, as the usual ones have: with low edges the pockets start
  // 0.75 over it, else 2.15. A longer slope gets a thicker front; only where somebody chose the thickness, or the lock spring needs the usual one, the slope gets shorter
  { const wt = value('wall_thickness'), up = v => Math.ceil(v * 10 - 1e-6) / 10, under = value('low_drawers') ? 6.9 : 5.5, auto = () => !value('face_thickness');
    if (auto() && wt + value('face_skin') < 8 - 1e-6) move('face_skin', up(8 - wt), 'solid layer on the drawer fronts');
    const need = up(value('face_chamfer') + under);
    if (auto() && !(lockOn() && value('lock_type') === 'spring') && wt + value('face_skin') < need - 1e-6) { if (need - wt > 3 + 1e-6) { put('face_thickness', need); note('face_thickness', `drawer fronts ${need} mm, for their slope`); } else move('face_skin', up(need - wt), 'solid layer on the drawer fronts'); }
    move('face_chamfer', Math.min(value('face_chamfer'), Math.floor(((value('face_thickness') || wt + value('face_skin')) - under) * 4 + 1e-6) / 4), 'slope on the front edges of the fronts'); }
  // what the walls, the fronts and the slides need of each other ("All settings"). The same sums as the model's asserts, so that rounding is the same too
  { const lower = (k, n, step, ok, low = 0) => { let v = value(k), i = Math.ceil(v / step - 1e-6); while (!ok(v) && v > low) v = +Math.max(low, --i * step).toFixed(3); move(k, v, n); }, rail = value('rail_thickness') || value('wall_thickness') - 0.2, face = value('face_thickness') || value('wall_thickness') + value('face_skin');
    lower('face_back_round', 'rounding on the back edges of the fronts', 0.25, v => face >= value('face_chamfer') + v + 1); lower('face_chamfer', 'slope on the front edges of the fronts', 0.25, v => face >= v + value('face_back_round') + 1);      // (gridfinidrawer.scad: face_t)
    if (drawers().some(d => d.low && d.type === 'slim')) lower('groove_depth', 'depth of the slide grooves', 0.05, v => rail - v - 3.4 >= 0.9, 2.7);      // (lib/low_drawer.scad: ls_pd)
    lower('slider_thickness', 'slider thickness', 0.2, v => value('groove_depth') - (v - value('slide_gap')) / 2 >= 0.2, 5);      // (slider_floor_clear)
    if (value('slide_max_width') > 0 && value('slide_max_width') < 16) move('slide_max_width', 16, 'tallest slider'); }
  move('num_drawers', Math.max(1, Math.min(value('num_drawers'), Fit.limits(bed, value).drawers)), 'drawers');
  move('bin_units', Math.max(lo, Math.min(value('bin_units'), Fit.limits(bed, value).units)), 'drawer height');
  while (value('num_drawers') === 1 && drawers()[0].u > lo && !prints(value, state.bed)) put('drawer_bin_units', [drawers()[0].u - 1]);
  { // thin drawers alone can make a cabinet too low for its joints; and what only suits other sizes goes
    let L = drawers(), other = false;
    const redo = f => { L = L.map((d, k) => { const x = f(d, k); if (x !== d) other = true; return x; }); };
    if (tooLow(value)) { redo((d, k) => k ? d : Drawers.resize(d, lo)); note('drawer_bin_units', 'an ordinary drawer at the bottom (a cabinet of so few thin or low drawers is too low for its joints)'); }
    const W = value('grid_width') * 42, H = value('grid_depth') * 42;
    redo(d => { if (!d.layout.length) return d; const l = Bottoms.clean(d.layout, W, H) || []; return JSON.stringify(l) === JSON.stringify(d.layout) ? d : { ...d, layout: l }; });
    redo(d => d.bottom === 'things' && !d.things.length ? { ...d, bottom: 'gridfinity' } : d);
    let lost = 0; redo(d => { if (!d.things.length) return d; const s = Things.settle(d.things, value('grid_width'), value('grid_depth')); lost += s.gone.length; return s.moved || s.gone.length ? { ...d, things: s.list } : d; });      // (bins of a drawer that is smaller now)
    if (lost) changes.push({ k: 'drawer_things', bins: lost });
    if (other) for (const [k, v] of Object.entries(Drawers.save(L, value))) if (!['label_texts', 'num_drawers'].includes(k)) put(k, v);
  }
  // the sliders of 4 units, which slim drawers have too, need a groove of 16 mm (gridfinidrawer.scad: groove_w0_of)
  if (drawers().some(d => d.type !== 'bins' || d.u < 5)) { const least = Math.round((2.25 - value('drawer_face_clearance') / 2) * 100) / 100; if (value('bin_headroom') < least - 1e-9) move('bin_headroom', least, 'space above the bins'); }
  { const s = Things.settle(value('own_drawer_things') || [], value('own_drawer_width'), value('own_drawer_depth')); if (s.moved || s.gone.length) put('own_drawer_things', s.list); if (s.gone.length) changes.push({ k: 'own_drawer_things', bins: s.gone.length }); }
  // what the lock and the carry handle need
  if (lockOn() && value('grid_width') === 3 && value('lock_type') === 'click') { put('lock_type', 'spring'); note('lock_type', 'the lock with a lock spring (3 wide has no room for the click)'); }
  if (lockOn() && value('grid_width') < 3) { del('drawer_lock'); if (lockOn()) put('drawer_lock', 'none'); note('drawer_lock', 'no lock (a cabinet this narrow has no room for it: 3 wide or more)'); }
  if ((value('grid_width') < 4 || value('grid_depth') < 4) && value('carry_handle_stack_slot')) { del('carry_handle_stack_slot'); note('carry_handle_stack_slot', 'no room below for a carry handle (a cabinet of this size has none)'); }
  if ((value('grid_width') < 4 || value('grid_depth') < 4) && value('carry_handle')) { del('carry_handle'); del('carry_handle_raised'); note('carry_handle', 'no carry handle (it needs a width and depth of 4 or more)'); }
  if (lockOn()) {
    if (value('grid_extra_thickness') < 5) { del('grid_extra_thickness'); note('grid_extra_thickness', 'drawer floors 5 mm, for the lock'); }
    if (P.low_drawers && value('grid_extra_thickness') < 6) { del('low_drawers'); note('low_drawers', 'normal bottom edges, for the lock'); }
    if (value('wall_thickness') < 7.5) { put('wall_thickness', 7.5); note('wall_thickness', 'walls 7.5 mm, for the lock'); }
    for (const [n, least] of [['rail_thickness', 7.3], ['panel_thickness', 7.2], ['face_thickness', 8]]) if (value(n) && value(n) < least) { del(n); note(n, 'walls 7.5 mm, for the lock'); }
    // (sprung: the click is only there because the lock spring did not fit. It comes back as soon as it fits again)
    if (state.sprung && (value('lock_type') !== 'click' || springFits(value))) { state.sprung = undefined; if (value('lock_type') === 'click') { put('lock_type', 'spring'); note('lock_type', 'the lock with the lock spring again'); } }
    if (value('lock_type') === 'spring' && !springFits(value)) {
      if (value('grid_width') > 3) { put('lock_type', 'click'); state.sprung = true; note('lock_type', value('grid_width') > 7 ? 'the lock with a click (the lock spring is for widths up to 7)' : 'the lock with a click (the lock spring needs the usual walls)'); }
      else { del('drawer_lock'); if (lockOn()) put('drawer_lock', 'none'); note('drawer_lock', 'no lock (3 wide needs the usual walls for it)'); }
    }
    if (lockOn() && value('lock_type') === 'spring' && value('lock_slot_floor_gap') !== 0.4) { del('lock_slot_floor_gap'); note('lock_slot_floor_gap', 'room below the lock blades 0.4 mm, for the lock spring'); }
  }
  // a closed bottom under the bins needs room: the lowest floor that has it (fit.js: simpleFloor; a drawer whose front clicks on starts higher with low bottom edges)
  if (!value('covered_drawers') && value('closed_floor') && value('open_pockets') && value('low_drawers') && !Fit.closes(value('grid_extra_thickness'), Fit.START.low) && drawers().some(d => d.made === 'body_front' && d.bottom === 'gridfinity')) put('grid_extra_thickness', 4);
  if (value('drawer_back_thickness') || value('rail_thickness')) {      // (the drawer's floor reaches under its back as far as its sides are thick: a thinner back lets it touch the cabinet's)
    const need = Math.round(((value('rail_thickness') || value('wall_thickness') - 0.2) - 1.7) * 10) / 10;
    if ((value('drawer_back_thickness') || value('wall_thickness')) < need) { put('drawer_back_thickness', need); note('drawer_back_thickness', `drawer backs ${need} mm`); }
  }
  if (value('feet') && ['bar', 'L'].includes(value('foot_shape')) && value('foot_w') && value('foot_w') < 6) move('foot_w', 6, 'foot width under the wall');      // (the model leaves narrower ones out: ft_stem_min in lib/feet.scad)
  // (the hollows for the legs of L feet lie over the click of the sides: lib/feet.scad: ft_hollow. A top under 5.9, from an old link, has no room for both and stays as it was)
  if (value('feet') && value('foot_dimples') && value('foot_shape') === 'L') { const most = Math.floor(((value('panel_thickness') || value('wall_thickness')) - 4.9) * 10 + 1e-6) / 10; if (most >= 1 && value('foot_protrude') > most) move('foot_protrude', most, 'height of the feet'); }
  if (value('feet') && ['round', 'square'].includes(value('foot_shape')) && value('foot_d') > Fit.footMost(value)) move('foot_d', Math.max(8, Fit.footMost(value)), 'foot width');
  if (value('grid_depth') === 2) {      // (the pockets for joining keys take room from the feet of the walls: a longer key has narrower ones)
    const room = n => Math.min(...Together().wallFeet(k => k === 'sbs_key_len' ? n : value(k)) || [2]) > 1; let n = value('sbs_key_len'); while (n < 28 && !room(n)) n++; if (room(n)) move('sbs_key_len', n, 'key length');
  }
  if (value('carry_handle') || value('carry_handle_stack_slot')) for (const [k, [a, b]] of Object.entries(Fit.handleRoom(value))) {
    const v = value(k); if (!v || (v >= a && v <= b)) continue;
    if (a > b) { del(k); note(k, 'carry handle: automatic size'); } else move(k, Math.min(v < a ? Math.ceil(a * 10 - 1e-6) / 10 : 1e9, Math.floor(b * 10 + 1e-6) / 10), k === 'carry_handle_width' ? 'carry handle width' : 'carry handle thickness');
  }
  // second colors and rubber feet, where they are possible. (Where the fold-out handle does not fit, a drawer shows the standard one, and the setting stays: drawers.js)
  if (!Fit.colorFits(bed, value) && value('joint_marks') === 'color') { const lever = Paint.leverInk(value); del('joint_marks'); if (lever && !Paint.leverInk(value)) set('lever_marks', 'color'); note('joint_marks', 'part names engraved'); }
  if (!Fit.colorFits(bed, value, 'use') && value('lock_marks') === 'inlay') { del('lock_marks'); note('lock_marks', 'lock symbols engraved'); }
  if (!Fit.feetIn(bed, value) && value('feet') && value('feet_style') === 'printed') { del('feet_style'); note('feet_style', `solid feet (${feetWhy(value, state.bed)})`); }
  if (!value('feet') && P.floor_base && P.floor_base !== 'none') { del('floor_base'); note('floor_base', 'no floor base (it needs the feet)'); }
  return value('only_bins') ? changes.filter(c => c.k === 'own_drawer_things') : changes;      // (a drawer one has already has no cabinet: nobody wants to hear what became of its settings)
}
const api = { fit, valueOf, madeBy, outside, pull, prints, tooLow, lowest, feetWhy, nameOf };
if (node) module.exports = api; else root.Rules = api;
})(typeof self !== 'undefined' ? self : this);
