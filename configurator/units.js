// What the 3D view is made of. The cabinet is built in units (view_unit in gridfinidrawer.scad), each in its own frame. This file says which units a design has,
// which settings each one depends on, and where each one goes. Two designs with the same key for a unit share that unit's mesh.
// Checked by tests/units_test.py (every unit from its own few settings against the same unit from all settings; places against the model's) and tests/fresh_test.js.
(function (root) {
'use strict';
const Drawers = typeof module !== 'undefined' && module.exports ? require('./drawers.js') : root.Drawers;
const VIEW_ONLY = ['part', 'print_layout', 'export_drawer', 'carry_handle_raised', 'handle_flip_angle', 'view_piece', 'drawer_open', 'open_which', 'sbs_show_keys', 'cover_shut'];      // (cover_shut: [drawer, 0 open .. 1 shut], for the page only)
const EACH = ['grid_depth', 'covered_drawers', 'joint_marks', 'grid_extra_thickness'];                             // most parts of a drawer
const WHOLE = [...EACH, 'heights', 'safe_edges', 'drawer_lock', 'feet', 'foot_shape'];               // most parts of the cabinet
// (rubber feet look the same either way they are made: 'solid' only asks whether they are part of the bottom)
// Unit -> the everyday settings it depends on. An everyday setting that is not named does not matter to the unit; a setting that is not in EVERYDAY counts for all of them.
// u: the height of its own drawer; heights: of all drawers; kinds: which sliders there are (one kind for all drawers of 5 units and more); slides: with sliders or without
// wide: with a lock the slot in the side is a little longer in cabinets 8 wide (lk_sp_fits in lib/drawer_lock.scad: a lock with a click). With stack_any the feet stand elsewhere from 4 units on (lib/feet.scad: STACK ANY), and the wall's hooks make room for them
// (the light model of ordinary cabinets leaves out the walls' hooks and the feet's anchors; with a slim or thin drawer the picture has the full panels, and there two more things count:)
// handle_feet: large feet keep clear of the carry handle (with stack_any: of one below), and the walls' hooks of the feet. solid_back: over rubber feet the back makes room for their anchors
// low_slim: with a slim drawer at the bottom the carry handle is thicker. beside_slim: with a slim drawer in the cabinet the words on the other drawers' sides stand elsewhere
// (thin and slim drawers, drawers.js: THIN and SLIM below)
const DRAWER = {
  drawer_floor: ['grid_width', ...EACH, 'open_pockets', 'bottom'],
  drawer_side_left: [...EACH, 'u', 'beside_slim', 'drawer_lock', 'slides'],
  drawer_side_right: ['grid_width', ...EACH, 'u', 'beside_slim', 'drawer_lock', 'slides'],
  drawer_back: ['grid_width', ...EACH, 'u', 'bins'],
  drawer_face: ['grid_width', ...EACH, 'u', 'bins', 'handle_style', 'safe_edges', 'front_side_gap'],      // (bins: its name stands in front of the bottom's edge, if the bottom is thick)
  front_pin_left: ['grid_width', ...EACH, 'u', 'slides', 'safe_edges', 'front_side_gap'],      // the two pins that hold a front (lib/front_pins.scad), their backs rounded as it is; LEFT and RIGHT, or for a low front the same one twice
  front_pin_right: ['grid_width', ...EACH, 'u', 'slides', 'safe_edges', 'front_side_gap'],
  pull: ['grid_width', ...EACH, 'u', 'handle_style'],            // the standard handle on the front: a body of its own, so it can have another color
  slider_left: [...EACH, 'kinds', 'lever_marks'],
  slider_right: [...EACH, 'kinds', 'lever_marks'],
  handles: ['grid_width', ...EACH, 'u', 'handle_style'],
  labels: ['grid_width', ...EACH, 'u', 'handle_style', 'label_texts'],
};
const CABINET = {
  cabinet_side_left: ['wide', ...WHOLE, 'all_slides', 'handle_feet'],
  cabinet_side_right: ['grid_width', ...WHOLE, 'all_slides', 'handle_feet'],
  cabinet_top: ['grid_width', ...WHOLE, 'carry_handle', 'lock_marks'],
  cabinet_bottom: ['grid_width', 'ground', 'grid_depth', 'covered_drawers', 'joint_marks', 'safe_edges', 'drawer_lock', 'feet', 'foot_shape', 'solid', 'carry_handle', 'bottom_edge_closed'],
  cabinet_back: ['grid_width', ...WHOLE, 'carry_handle', 'solid_back', 'back_code', 'back_code_size'],      // (never the code itself: that changes with every setting)
  back_code: ['grid_width', ...EACH, 'heights', 'drawer_lock', 'back_code', 'back_code_size', 'back_code_ink', 'back_code_rows'],      // the QR code and the words outside on the back (backcode.js)
  carry_handle: ['grid_width', 'grid_depth', 'covered_drawers', 'carry_handle', 'low_slim'],
  ch_dowel: ['grid_width', 'grid_depth', 'covered_drawers', 'carry_handle', 'low_slim'],
  feet: ['grid_width', 'grid_depth', 'covered_drawers', 'heights', 'safe_edges', 'carry_handle', 'drawer_lock', 'feet', 'foot_shape'],
  lock: ['grid_width', ...WHOLE, 'carry_handle', 'lock_marks', 'opened'],
  joining: ['grid_width', ...WHOLE, 'carry_handle'],
  floor_base: ['grid_width', 'grid_depth', 'covered_drawers', 'heights', 'safe_edges', 'carry_handle', 'drawer_lock', 'feet', 'foot_shape', 'floor_base'],      // (its hollows are those of the cabinet's top)
  base_feet: ['grid_width', 'grid_depth', 'covered_drawers', 'heights', 'safe_edges', 'feet', 'floor_base', 'solid'],
};
// parts of a thin drawer: the drawer itself is its floor. (It lies in the same place of three alike, because the pulls take turns across the cabinet.) Those of a slim one: its front depends on what is over it
const THIN = { drawer_floor: ['grid_width', ...EACH, 'alike', 'safe_edges', 'front_side_gap'], slider_left: [...EACH, 'alike', 'lever_marks'], slider_right: [...EACH, 'alike', 'lever_marks'], labels: ['grid_width', ...EACH, 'alike', 'label_texts'] };
const SLIM = Object.fromEntries(['drawer_floor', 'drawer_side_left', 'drawer_side_right', 'drawer_face', 'front_pin_left', 'front_pin_right', 'pull', 'labels'].map(n => [n, ['grid_width', ...WHOLE, 'heights', ...(n === 'labels' ? ['label_texts'] : /^(drawer_face|front_pin)/.test(n) ? ['front_side_gap'] : [])]]));
// a simple drawer (drawers.js: made): its floor is the whole body, and in one piece also the front
const BODY_FLOOR = ['grid_width', ...EACH, 'open_pockets', 'u', 'slides', 'bottom', 'drawer_lock', 'lever_marks'], STANDING = { body_front: { drawer_floor: BODY_FLOOR, drawer_face: [...DRAWER.drawer_face, 'slides', 'drawer_lock'] }, one_piece: { drawer_floor: [...BODY_FLOOR, 'handle_style', 'safe_edges', 'front_side_gap'] } };
// a drawer with a sliding cover (drawers.js: cover) comes from a model of its own (roll_cover.scad); its sliders and its label are the ordinary ones. What its parts depend on is in cover() below
const COVER = ['drawer_floor', 'drawer_side_left', 'drawer_side_right', 'drawer_face', 'handles'];
const standing = d => STANDING[d.made], LONGER = Object.fromEntries(['handles', 'labels'].map(n => [n, [...DRAWER[n], 'slides']]));      // LONGER: a low one in one piece has a longer fold-out pull (drawers.js: deep)
SLIM.slider_left = SLIM.slider_right = DRAWER.slider_left;
const SPECIAL = ['drawer_slides', 'drawer_slides_each', 'simple_stop', 'simple_drawer_build', 'wall_takes_both', 'handle_style_each', 'one_layer_groove', 'one_layer_pull', 'one_layer_stop', 'one_layer_keys', 'feet_style'];
const BOTTOM = ['drawer_covers', 'drawer_bottom', 'drawer_bottoms', 'divider_layouts', 'divider_height', 'divider_scoops', 'drawer_things', 'bin_label_style', 'only_bins', 'own_drawer_width', 'own_drawer_depth', 'own_drawer_things', 'own_drawer_inside_width', 'own_drawer_inside_depth', 'own_drawer_inside_height', 'own_drawer_spare'];
const EVERYDAY = new Set(['num_drawers', 'bin_units', 'drawer_bin_units', ...BOTTOM, ...SPECIAL, ...VIEW_ONLY, ...[...Object.values(DRAWER), ...Object.values(CABINET)].flat()]);

// params: the model's settings (customizer.js: parse().params); lit(v): a value as OpenSCAD writes it
function Units(params, lit) {
  const def = Object.fromEntries(params.map(p => [p.name, p.value])), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // settings: {name: value}, those that differ from the model's defaults at least
  function design(settings) {
    const s = { ...def, ...settings }, L = s.drawers = Drawers.list(s);
    s.heights = L.map(d => d.v); s.special = Drawers.special(L) || L.some(standing);
    s.other = Object.entries(settings).filter(([k, v]) => !EVERYDAY.has(k) && !same(v, def[k])).sort((a, b) => a[0] < b[0] ? -1 : 1);
    return s;
  }
  // the settings of one unit, as the engine gets them, and which drawer it is there
  function own(s, unit, k) {
    let slot = 0, me = k;
    const L = s.drawers, d = L[k], o = {}, put = (name, v) => { if (!same(v, def[name])) o[name] = lit(v); };
    // only these drawers; all: ordinary ones also say how they slide
    const these = (l, all) => {
      put('num_drawers', l.length); o.drawer_bin_units = lit(l.map(x => x.v));
      const e = l.map(x => x.slides === 'simple' && (all || x.type === 'thin') ? 'simple' : ''), b = l.map(x => x.type === 'bins' ? '' : x.low && (unit !== 'drawer_floor' || x !== d) ? 'gridfinity' : x.bottom);      // (a low drawer's bottom matters to that part only)
      if (e.some(Boolean)) o.drawer_slides_each = lit(e); if (b.some(Boolean)) o.drawer_bottoms = lit(b);
      if (l.some(x => x.type === 'thin')) for (const n of ['one_layer_groove', 'one_layer_stop', ...(uses === THIN[unit] ? ['one_layer_pull', 'one_layer_keys'] : [])]) put(n, s[n]);       // (the walls have pockets for the stop)
      if (l.some(x => x.low && x.type === 'thin')) put('simple_stop', s.simple_stop);
    };
    const compartments = (k, put, at) => { const l = (s.divider_layouts || [])[k]; put('divider_layouts', l && l.length ? [...Array(at).fill([]), l] : []); put('divider_height', s.divider_height); put('divider_scoops', s.divider_scoops); };
    const uses = d && (d.type === 'thin' ? THIN : d.type === 'slim' ? SLIM : { ...DRAWER, ...standing(d), ...(d.deep ? LONGER : {}) })[unit] || CABINET[unit];
    for (const name of uses) {
      if (name === 'bins' && unit === 'drawer_face' && params.names_hidden === false) continue;      // (names_hidden in the model: with the names in their old places a front does not ask for the bottom)
      if (name === 'heights') { these(L, uses.includes('all_slides')); if (uses === SLIM[unit]) slot = me = k; }
      else if (name === 'all_slides') { if (L.some(x => x.made)) {
        put('wall_takes_both', s.wall_takes_both); const one = L.map((x, i) => s.simple_drawer_build === 'one_piece' && x.type === 'bins' && !Drawers.apart(n => s[n], i, x.u, x.wish));      // (the groove of one in one piece is lower: op_one in lib/one_piece.scad)
        put('simple_drawer_build', one.some(Boolean) ? 'one_piece' : 'body_front'); if (one.some(Boolean)) { put('handle_style', 'none'); if (!one.every(Boolean)) o.handle_style_each = lit(one.map(x => x ? '' : 'original')); } } }
      else if (name === 'wide') { if (s.drawer_lock !== 'none' && s.grid_width > 7) put('grid_width', s.grid_width); else if (s.stack_any) put('grid_width', s.grid_width < 4 ? 3 : 4); }
      else if (name === 'solid') { if (s.feet && s.feet_style === 'solid') put('feet_style', 'solid'); }
      else if (name === 'solid_back') { if (s.feet && s.feet_style === 'solid' && L.some(x => x.type !== 'bins')) put('feet_style', 'solid'); }
      else if (name === 'handle_feet') { if (s.feet && L.some(x => x.type !== 'bins') && /^(bar|L)$/.test(s.foot_shape) && (s.carry_handle || s.carry_handle_stack_slot || (s.stack_any && s.grid_width >= 4 && s.grid_depth >= 4))) { put('carry_handle', s.carry_handle); put('grid_width', s.grid_width); } }
      else if (name === 'low_slim') { if (L[0].type === 'slim') these([L[0]]); }
      else if (name === 'beside_slim') { if (L.some(x => x.type === 'slim')) { const H = L.filter(x => x.type === 'bins').map(x => x.u), low = Math.min(...H), l = [d.u, ...(low < d.u ? [low] : H.some(x => x > d.u) ? [d.u + 1] : []), 'slim']; o.num_drawers = lit(l.length); o.drawer_bin_units = lit(l); } }
      else if (name === 'ground') { if (L[0].type !== 'bins') these(L); }
      else if (name === 'alike') { slot = me = d.col; these(d.rise && /^(drawer_floor|labels)$/.test(unit) ? [...Array(d.col + 1).fill(d), { v: 6, type: 'bins', slides: 'sliders' }] : [d, d, d]); }      // (rise: a higher one, and its label with it)
      else if (name === 'u') {             // its own height, and one other: the lowest, or a higher one (parts are named by height only when heights differ)
        const H = L.filter(x => x.type === 'bins').map(x => x.u), u = d.u, low = Math.min(...H), one = H.every(x => x === u) && !L.some(x => x.type === 'slim');
        const more = low < u ? low : u + 1;
        if (d.made === 'one_piece' && (unit === 'drawer_floor' || d.deep)) { put('num_drawers', 2); o.drawer_bin_units = lit([one ? u : more, u]); slot = me = 1; }      // (the lowest drawer is never in one piece)
        else { put('num_drawers', one ? 1 : 2); o.drawer_bin_units = lit(one ? [u] : [u, more]); me = 0; }
      }
      else if (name === 'slides') { if (d.slides === 'simple') { put('drawer_slides', 'simple'); put('simple_stop', s.simple_stop); put('simple_drawer_build', d.made); } }
      else if (name === 'handle_style') put(name, d ? d.pull : s.handle_style);
      else if (name === 'kinds') {
        // (the bottom drawer's kind stays first: a few of the model's measures are those of the bottom drawer)
        const kind = x => x.type === 'slim' ? s.bin_stacking_lip ? 4 : 'slim' : x.u < 5 ? 4 : 6, own = kind(d), H = L.filter(x => x.type !== 'thin').map(kind), low = H[0], l = [low, ...[...new Set(H)].filter(x => x !== low).sort()];
        put('num_drawers', l.length); o.drawer_bin_units = lit(l); slot = l.indexOf(own);
      }
      else if (name === 'bottom' || name === 'bins') {      // the drawer's bottom; its back and front only ask whether bins stand between them
        const b = d.bottom; put('drawer_bottom', name === 'bins' && b !== 'gridfinity' ? 'flat' : b);
        if (name === 'bottom' && b === 'things') { if (!standing(d)) { put('num_drawers', 1); o.drawer_bin_units = lit([d.u]); } put('drawer_things', [...Array(slot).fill([]), d.things]); put('bin_label_style', s.bin_label_style === 'click' ? 'engraved' : s.bin_label_style); }      // (there labels are engraved)
        if (name === 'bottom' && b === 'dividers') { if (!standing(d)) { put('num_drawers', 1); o.drawer_bin_units = lit([d.u]); } compartments(k, put, slot); }
      }
      else if (name === 'label_texts') put(name, [...Array(me).fill(''), d.text]);
      else if (name === 'opened') { if (s.drawer_open > 0) o.drawer_open = '1'; }
      else put(name, s[name]);
    }
    if (unit === 'drawer_floor' && d.low && d.bottom === 'dividers') compartments(k, put, slot);
    for (const [name, v] of s.other) o[name] = lit(v);
    if (unit === 'labels' && d.cover && Drawers.coverLabel(s) < s.label_width) o.label_width = lit(Drawers.coverLabel(s));
    return { set: o, slot };
  }
  // the settings of one part of a drawer with a sliding cover: of a cabinet of one such drawer
  function cover(s, unit, k) {
    const o = Object.fromEntries(Object.entries(Drawers.coverSet(s, s.drawers[k])).map(([name, v]) => [name, lit(v)])), put = (name, v) => { if (!same(v, def[name])) o[name] = lit(v); };
    put('grid_width', s.grid_width); put('grid_depth', s.grid_depth); if (/^drawer_(floor|side|face)/.test(unit)) put('joint_marks', s.joint_marks); if (/side/.test(unit)) put('drawer_lock', s.drawer_lock); if (/^(drawer_face|front_pin)/.test(unit)) { put('front_side_gap', s.front_side_gap); put('safe_edges', s.safe_edges); put('label_holder', s.label_holder); }
    for (const [name, v] of s.other) o[name] = lit(v);
    return { set: o, slot: 0 };
  }
  // one loose bin, by itself at the front left corner: the same bin anywhere else is the same unit
  function bin(s, q) {
    const o = {}, put = (name, v) => { if (!same(v, def[name])) o[name] = lit(v); };
    put('drawer_things', [[[q[0], 0, 0, ...q.slice(3, 6), q[6].filter(x => x[0] !== 'ink' && x[0] !== 'color'), ...q.slice(7)]]]);      // (its colors do not change its shape)
    put('bin_label_style', s.bin_label_style);
    for (const [name, v] of s.other) o[name] = lit(v);
    return { set: o, slot: 0 };
  }
  // drawers' heights, and their slide grooves': pitch, the sides' upper edge as the grooves reckon with it, the groove's lower edge and height
  function heights(s) {
    const ge = s.grid_extra_thickness, cov = s.covered_drawers, gap = cov ? Math.min(s.drawer_face_clearance, s.cover_gap) : s.drawer_face_clearance, drop = Drawers.drop(s);
    const bin = u => 7 * u + (s.bin_stacking_lip ? 4.4 : 0), pitch = u => cov ? drop + ge + bin(u) + s.cover_gap : ge + bin(u) + s.bin_headroom + drop + gap / 2;
    const open = u => ge + bin(u) + s.bin_headroom + s.drawer_face_clearance / 2 - 7.5, top = u => Math.min(open(u), cov ? pitch(u) - s.cover_gap - drop : pitch(u) - 5 - 2 * drop), g0 = 4.65 + ge + 2.5;
    const w0 = u => { const w = top(Math.min(u, 5)) - 4 - g0; return s.slide_max_width > 0 ? Math.min(w, s.slide_max_width) : w; };
    return { pitch, top, g0, w0, mid: u => -drop + (ge + bin(u) + s.bin_headroom + drop - s.drawer_face_clearance / 2) / 2 };
  }
  // measures, as gridfinidrawer.scad and lib/stacking.scad work them out
  function measures(s) {
    const gu = s.grid_unit, wall = s.wall_thickness, dt = s.rail_thickness || wall - 0.2, wt = dt + 1.25, panel = s.panel_thickness || wall, face = s.face_thickness || wall + s.face_skin;
    const bt = s.drawer_back_thickness || wall, gw = s.grid_width * gu, gd = s.grid_depth * gu, ge = s.grid_extra_thickness, cov = s.covered_drawers, gap = cov ? Math.min(s.drawer_face_clearance, s.cover_gap) : s.drawer_face_clearance, drop = Drawers.drop(s);
    const { pitch, top, g0, w0, mid } = heights(s);
    // from 8 units on at the middle of the front (slide_z_of in gridfinidrawer.scad)
    const slideLow = u => g0 + (w0(u) + Math.max(0, Math.min(2.2, top(u) - g0 - w0(u) - 1.8))) / 2, slide = u => u < 8 ? slideLow(u) : Math.max(slideLow(u), mid(u));
    const L = s.drawers, z = [0]; for (const p of Drawers.pitches(s, L)) z.push(z[z.length - 1] + p);
    // the grooves of slim and thin drawers start lower; a slim one has the slider of a drawer of 4 units. ox: thin drawers' sliders stand that much further in
    const slideOf = d => d.type === 'bins' ? slide(d.u) : 1.85 - drop + (28 + 4.4 + s.bin_headroom + s.drawer_face_clearance / 2 - 18.65 + (d.type === 'slim' ? 2.2 : 0)) / 2;
    const z0 = (cov ? -drop - s.cover_gap : -drop - gap / 2) - (L[0].type === 'slim' ? 3 : 0), z1 = cov ? z[z.length - 1] - drop : -drop - gap / 2 + z[z.length - 1];
    const m = { drop, gw, gd, gu, dt, wt, bt, face, panel, z, pitch, slide, slideOf, ox: 5.6, z0, z1, slider: dt + s.slide_gap / 2, x0: -dt - s.slide_gap - wt, x1: gw + dt + s.slide_gap + wt, over: s.panel_overhang,
      y0: -face - 0.1, y1: gd + bt + s.fit + panel + s.panel_overhang, back: gd + bt + s.fit, faceZ: u => -drop + (pitch(u) - gap) / 2, faceH: u => pitch(u) - gap };
    if (s.carry_handle) {
      const T = s.carry_handle_thickness || Math.min(22, 2 * panel - s.carry_handle_floor - 1.3 - drop - z0), dowel = s.carry_handle_pin === 'printed dowel', e = dowel && (T / 2 < 7.5 || s.carry_handle_floor + 0.3 + T / 2 - panel < 1.6) ? 0.8 : 0;
      const hp = s.carry_handle_floor + 0.3 + T / 2 + e - panel;
      m.pivot = [(m.x0 + m.x1) / 2, Math.min((m.y0 + m.y1) / 2, m.back - 8.7 - (s.carry_handle_clearance + s.carry_handle_grip_w - hp + e)), z1 + panel + hp];
    }
    return m;
  }
  // How far drawer d comes out: on sliders until its back wall stands in front of all fronts and handles over it, as far as its depth allows (open_far in gridfinidrawer.scad); without them to its stop (cl_open in lib/one_piece_clips.scad,
  // wr_open in lib/one_layer_stop.scad). The same with the stop left out: then nothing holds it there, but it should not be pulled further. tests/open_far.js asks the model
  function opens(s, d) {
    const gd = s.grid_depth * s.grid_unit, L = gd + (s.drawer_back_thickness || s.wall_thickness);
    if (d.slides !== 'simple') {
      const deep = gd >= 150, short = gd < 100, want = (d.type === 'bins' ? gd : L - 1.6) + (s.face_thickness || s.wall_thickness + s.face_skin) + 23.5;
      if (d.type === 'thin') return Math.min(want, 2 * (gd - (deep ? 7.5 : 4) - 50), 2 * (gd - 53.5));
      // a drawer of 4 units and a slim one take the low slider (ts_low4 in lib/slide_stops.scad)
      const low = ((d.type === 'bins' ? heights(s).w0(d.u) : 13.75 + s.bin_headroom + s.drawer_face_clearance / 2) - 2 * s.fit - 16) / 15 < 0.5, lever = short ? (low ? 17 : 20.5) : low ? 28 : deep ? 34 : 30, end = b => deep ? 14 : short ? (b ? 3 : 5) : low ? 5 : 6;
      return Math.min(want, 2 * (gd - 9.3 - end(false) - lever), 2 * (gd - end(true) - lever - 10.5));
    }
    return Math.min(L - (d.type !== 'bins' && !d.low ? 37.5 : d.low || s.grid_depth >= 3 ? 56 : 38), Math.max(182, 0.66 * L));
  }
  // Where the pieces of drawer d's sliding cover are, in the drawer's own frame, as in roll_cover.scad (edge_at, slat_at, c_ti): [{ unit, i: 0 the front edge .. , at, turn }]. open: 0 shut .. 1 open
  function coverPoses(s, d, open) {
    const gd = s.grid_depth * s.grid_unit, R = 7.5, P = 7, zt = 2.7 + s.grid_extra_thickness + 7 * d.u - 0.6, zb = 0.7, S1 = gd - 3.1, yv = gd + 4.4, q = R * Math.PI / 2, h = zt - zb - 2 * R, n = Math.ceil((gd - 5.4) / P), deg = 180 / Math.PI, s0 = 9.5 - S1, at = s0 + (17 - s0) * open;
    // the way of the slats: back under the drawer's edge, down behind it and forward under its floor: [y, z, angle]
    const way = S => S < 0 ? [S1 + S, zt, 0] : S < q ? [yv - R + R * Math.sin(S / R), zt - R + R * Math.cos(S / R), S / R * deg] : S < q + h ? [yv, zt - R - (S - q), 90] : S < 2 * q + h ? (f => [yv - R + R * Math.cos(f), zb + R - R * Math.sin(f), 90 + f * deg])((S - q - h) / R) : [yv - R - (S - 2 * q - h), zb, 180];
    // the edge runs on two pins, 4.2 apart: the place of the one in front
    const ahead = S => { const [y, z] = way(S); let lo = 0, hi = 6.7; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2, w = way(S - m); if (Math.hypot(w[0] - y, w[1] - z) < 4.2) lo = m; else hi = m; } return way(S - lo); };
    const e = way(at), f = ahead(at), out = [{ unit: 'drawer_cover_edge', i: 0, at: [0, e[0], e[1]], turn: -Math.atan2(f[1] - e[1], e[0] - f[0]) * deg }];
    for (let i = 1; i <= n; i++) { const w = way(at + P * i); out.push({ unit: `drawer_cover_${thick(i)}`, i, at: [0, w[0], w[1]], turn: -w[2] }); }
    // tenths of a mm: as thick as its place allows while the cover is open
    function thick(i) { if (i === n) return 30; const S = 17 + P * i - q - h, f = Math.max(0, Math.min(Math.PI / 2, S / R)), l = P / 2 - 0.45, y = S > q ? 99 : (R * (1 - Math.cos(f)) + 2.8 - l * Math.sin(f)) / Math.max(0.05, Math.cos(f)), z = S < 0 ? 99 : (3.15 + R * (1 - Math.sin(f)) - l * Math.cos(f)) / Math.max(0.05, Math.sin(f)); return Math.max(30, Math.min(40, Math.floor((0.9 + Math.min(y, z)) / 0.2 + 0.01) * 2)); }
    return out;
  }
  // Everything the picture shows: [{unit, drawer, key, set, slot, at: [x, y, z], turn: degrees about x at `at`}]
  // open_which: the drawer that stands open, for the page only; without it the top one, as in the model
  function plan(settings) {
    const s = design(settings), m = measures(s), out = [], n = s.heights.length;
    const slats = (unit, k, at, turn = 0, i) => { const { set, slot } = cover(s, unit, k); out.push({ unit, drawer: k, set, slot, cover: true, key: `cover ${unit} ${JSON.stringify(set)}`, at, turn, ...(i === undefined ? {} : { bin: i }) }); };      // (bin: which slat; the picture tells its pieces apart by it)
    const add = (unit, drawer, at, turn = 0) => { const { set, slot } = own(s, unit, drawer); out.push({ unit, drawer, set, slot, key: `${unit} ${slot} ${JSON.stringify(set)}`, at, turn }); };
    // bin: which one of its drawer
    const bins = (list, k, x) => list.forEach((q, i) => { const { set, slot } = bin(s, q); out.push({ unit: 'bin', drawer: k, bin: i, set, slot, key: `bin ${slot} ${JSON.stringify(set)}`, at: [42 * q[1], 42 * q[2] + x[1], x[2]], turn: 0, ink: (q[6].find(a => a[0] === 'ink') || [])[1], color: (q[6].find(a => a[0] === 'color') || [])[1] }); });
    if (s.only_bins) { bins(s.own_drawer_things, 0, [0, 0, 0]); return { units: out, s, m }; }
    for (const unit of ['cabinet_side_left', 'cabinet_side_right', 'cabinet_top', 'cabinet_bottom', 'cabinet_back']) add(unit, 0, [0, 0, 0]);
    if (s.feet && s.feet_style !== 'solid') add('feet', 0, [0, 0, 0]);
    if (Drawers.BASES[s.floor_base]) { add('floor_base', 0, [0, 0, 0]); add('base_feet', 0, [0, 0, 0]); }
    if (s.drawer_lock !== 'none') add('lock', 0, [0, 0, 0]);
    if (s.back_code === 'code' || (s.back_code === 'link' && s.joint_marks === 'color')) add('back_code', 0, [0, 0, 0]);
    if (s.carry_handle) { add('carry_handle', 0, m.pivot, s.carry_handle_raised ? 90 : 0); add('ch_dowel', 0, m.pivot); }
    if (s.sbs_enable && s.sbs_show_keys) add('joining', 0, [0, 0, 0]);
    for (let k = 0; k < n; k++) {
      const d = s.drawers[k], o = k === Math.min(s.open_which ?? n - 1, n - 1) ? Math.min(s.drawer_open, opens(s, d)) : 0, z = m.z[k], zs = z + m.slideOf(d), ox = m.slider - (d.type === 'thin' ? m.ox : 0);
      if (d.cover) { for (const unit of COVER) slats(unit, k, [0, -o, z]); for (const p of coverPoses(s, d, s.cover_shut && s.cover_shut[0] === k ? 1 - s.cover_shut[1] : 1)) slats(p.unit, k, [0, p.at[1] - o, p.at[2] + z], p.turn, p.i); bins(d.things, k, [0, -o, z + s.grid_extra_thickness + 2.1]); }
      else for (const unit of ['drawer_floor', 'drawer_side_left', 'drawer_side_right', 'drawer_back', 'drawer_face']) if (standing(d) ? standing(d)[unit] : d.type === 'bins' || (d.type === 'thin' ? THIN : SLIM)[unit]) add(unit, k, [0, -o, z]);
      if (d.low) bins(d.things, k, [0, -o, z + Drawers.lowStand(s, d)]); else if (!d.cover && d.type === 'bins' && d.bottom === 'gridfinity') bins(d.things, k, [0, (d.made === 'body_front' ? Drawers.setBack(n => s[n]) : 0) - o, z + s.grid_extra_thickness]);
      if (Drawers.pins(d)) for (const unit of ['front_pin_left', 'front_pin_right']) if (d.cover) slats(unit, k, [0, -o, z]); else add(unit, k, [0, -o, z]);
      if (Drawers.grip(d) === 'apart') add('handles', k, [0, -o, z], s.handle_flip_angle ? -s.handle_flip_angle : 0);
      if (Drawers.grip(d) === 'front') add('pull', k, [0, -o, z]);
      if (s.label_holder && !d.mute) add('labels', k, [0, -o, z]);
      if (d.slides !== 'simple') { add('slider_left', k, [-ox, -o / 2, zs]); add('slider_right', k, [m.gw + ox, -o / 2, zs]); }
    }
    return { units: out, s, m };
  }
  // all settings that are not the default, for the model's own checks
  const all = settings => Object.fromEntries(Object.entries(settings).filter(([k, v]) => (k in def || /^back_code_(rows|size)$/.test(k)) && !VIEW_ONLY.includes(k) && !same(v, def[k])).map(([k, v]) => [k, lit(v)]));
  return { names_hidden: params.names_hidden !== false, design, own, cover, coverPoses, measures, heights, opens, plan, all, def };
}
// The color tag of a body: by it paint.js knows the piece. For the cabinet's parts the model's own (functions pc, pt and pu); every drawer's parts are pieces of their own ('drawer_back_2|text').
// body: 0 the part, 1 the text on it, 2 its symbols, 3 words on bins that are part of it; of a drawer in one piece 0 its front (where that clicks on, all of its body that has no color of its own: its bottom) and 4 its sides, 5 back, 6 bottom, 7 handle (lib/drawer_colors.scad). own: the bin's own colors { ink, color }
const TEXT = { cabinet_side_left: 'f2f2e1', cabinet_side_right: 'f2f2e2', cabinet_top: 'f2f2e3', cabinet_bottom: 'f2f2e4', cabinet_back: 'f2f2e5', back_code: 'f2f2e5' };
const BODY = { cabinet_side_left: '3a3d41', cabinet_side_right: '3a3d42', cabinet_top: '3a3d43', cabinet_bottom: '3a3d44', cabinet_back: '3a3d45',
  back_code: '3a3d45', bin: 'd9d4c9', carry_handle: 'e8a33a', ch_dowel: '9aa0a6', feet: '2c2c2c', joining: 'e0a030', floor_base: '3a3d46' };
const ONE = ['sides', 'back', 'bottom', 'pull'];
Units.tag = (unit, body, drawer, s, own) => {
  const d = DRAWER[unit] && s && s.drawers ? s.drawers[drawer] : null;
  if (unit === 'drawer_floor' && body > 3) return `${d.made === 'body_front' ? 'body' : 'one'}_${ONE[body - 4]}_${drawer}|body`;
  if (/^front_pin/.test(unit) || unit === 'drawer_face' || unit === 'drawer_floor' && (d.type === 'thin' || d.made === 'one_piece')) return Drawers.frontTag(drawer, body);
  if (/^drawer_cover/.test(unit)) return body ? BODY.feet : `drawer_cover_${drawer}|body`;
  if (unit === 'labels') return Drawers.labelTag(drawer, body);
  if (DRAWER[unit]) return `${unit === 'drawer_floor' && standing(d) ? 'drawer_body' : unit}_${drawer}|${['body', 'text', 'use', 'words'][body]}`;
  if (unit === 'bin' && s.bin_label_style === 'click') return body ? ['', 'f2f2ee', '1b1b1d'][body] : own && own.color ? 'bins|body<' + own.color : BODY.bin;
  if (unit === 'bin') { const c = own && own.color, i = own && own.ink; return body ? c ? `bins|text<${i || ''}<${c}` : i ? 'ink:' + i : '1b1b20' : c ? 'bins|body<' + c : BODY.bin; }
  if (unit === 'base_feet') return s.feet && s.feet_style !== 'solid' ? '2c2c2c' : '3a3d46';
  if (unit === 'lock') return body === 0 ? 'e2b13c' : body === 1 ? 'c0392b' : body === 3 ? BODY.cabinet_top : s.lock_marks_place === 'top' ? 'f2f2ec' : 'f2f2eb';
  return [BODY, TEXT, {}][body][unit];
};
Units.DRAWER = DRAWER; Units.CABINET = CABINET;
// the settings in a call for printing a part of a drawer with a sliding cover (['name=value' ...] with part="cover_...") as roll_cover.scad takes them; any other call stays as it is
Units.forPart = defs => {
  const m = defs.map(d => /^part="(cover_\w+)"$/.exec(d)).find(Boolean), part = m && Drawers.COVER_PARTS[m[1]]; if (!part) return defs;
  return [...defs.filter(d => { const n = d.slice(0, d.indexOf('=')); return Drawers.COVER_TAKES.includes(n) || !EVERYDAY.has(n) && n !== 'label_position'; }), `rc_part="${part}"`];
};
if (typeof module !== 'undefined' && module.exports) module.exports = Units; else root.Units = Units;
})(typeof self !== 'undefined' ? self : this);
