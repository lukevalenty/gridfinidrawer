// Low drawers with a flat bottom or compartments: what counts as one, that it survives saving, heights and links, and (where OpenSCAD is) that bottoms.js has the model's numbers.
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), { spawnSync } = require('child_process'), up = f => path.join(__dirname, '..', f);
const D = require(up('drawers.js')), B = require(up('bottoms.js')), Fit = require(up('fit.js')), X = require(up('experimental.js')), Plater = require(up('plater.js')), Plain = require(up('plain.js')), Code = require(up('sharecode.js'));
let bad = 0, n = 0; const J = JSON.stringify, is = (what, a, b) => { n++; if (J(a) !== J(b)) { bad++; console.log(`WRONG ${what}\n  is     ${J(a)}\n  should ${J(b)}`); } };
const base = { grid_width: 4, grid_depth: 4, num_drawers: 3, bin_units: 6, drawer_bin_units: [], drawer_slides: 'sliders', drawer_slides_each: [], drawer_bottom: 'gridfinity', drawer_bottoms: [], divider_layouts: [], handle_style: 'original', handle_style_each: [], label_texts: [],
  drawer_things: [], covered_drawers: true, bin_stacking_lip: true, grid_extra_thickness: 3, cover_gap: 1, flat_floor_thickness: 0, simple_stop: true, drawer_lock: 'none', simple_drawer_build: 'body_front', only_bins: false, bin_label_style: 'raised', label_style: 'raised', label_holder: true };
const has = s => D.list({ ...base, ...s }), bottoms = s => has(s).map(d => d.bottom);
// ---- only the drawer's own entry counts
is('the cabinet\'s bottom does not count', bottoms({ drawer_bin_units: ['low 2', 'low 3', 6], drawer_bottom: 'flat' }), ['gridfinity', 'gridfinity', 'flat']);
is('its own does', bottoms({ drawer_bin_units: ['low 2', 'low 3', 6], drawer_bottoms: ['flat', 'dividers'] }), ['flat', 'dividers', 'gridfinity']);
is('no lanes, no built-in bins', bottoms({ drawer_bin_units: ['low 2', 'low 3', 6], drawer_bottoms: ['pencils', 'things'] }), ['gridfinity', 'gridfinity', 'gridfinity']);
// ---- saving: every mix comes back as it was, whatever the cabinet's bottom was
const kinds = [['low 2', 'gridfinity'], ['low 2', 'flat'], ['low 3', 'dividers'], [6, 'flat'], [6, 'gridfinity'], [5, 'dividers']];
for (const was of ['gridfinity', 'flat', 'dividers']) for (const a of kinds) for (const b of kinds) for (const c of kinds) for (const way of ['sliders', 'simple']) {
  const U = [a, b, c], L = has({ drawer_bottom: was, drawer_bin_units: U.map(x => x[0]), drawer_bottoms: U.map(x => x[1]), drawer_slides: way, divider_layouts: U.map((x, i) => x[1] === 'dividers' && i ? [2, 3, '01'] : []) }), o = { ...base, drawer_bottom: was };
  const s = D.save(L, o), M = D.list({ ...o, ...s }), f = d => [d.v, d.type, d.bottom, d.layout, d.slides]; is(`saved: ${J(U)} ${was} ${way}`, M.map(f), L.map(f));
  U.forEach((x, i) => { if (typeof x[0] !== 'number') is('a low drawer says its bottom itself', s.drawer_bottoms[i] || '', x[1] === 'gridfinity' ? '' : x[1]); });
}
// ---- the heights
for (const b of ['flat', 'dividers', 'gridfinity']) {
  let d = has({ drawer_bin_units: [6, 6, 6], drawer_bottoms: ['', b], divider_layouts: [[], b === 'dividers' ? [3, 2, ''] : []] })[1]; const way = []; while (d) { way.push(d.v); is('bottom and layout stay', [d.bottom, d.layout, d.slides], [b, b === 'dividers' ? [3, 2, ''] : [], 'sliders']); d = D.step(d, -1, 4); }
  is(`${b}: down to 2`, way, [6, 5, 4, 'low 3', 'low 2']); let u = D.resize(has({ drawer_bin_units: ['low 2'], num_drawers: 1, drawer_bottoms: [b] })[0], 'low 3'); is('up again', [D.step(u, 1, 5).v, D.step(u, 1, 5).bottom, D.step(u, 1, 5).type], [5, b, 'bins']);
}
is('a drawer with lanes becomes one with squares', D.resize(has({ drawer_bin_units: ['slim'], num_drawers: 1, drawer_bottoms: ['markers'] })[0], 'low 2').bottom, 'gridfinity');
// ---- parts, badge, weight
{ const p = { ...base, num_drawers: 6, drawer_bin_units: ['low 2', 'low 2', 'low 2', 'low 2', 'low 2', 'low 2'], drawer_bottoms: ['', 'flat', 'dividers', '', 'flat', 'dividers'], drawer_slides_each: ['', '', '', 'simple', 'simple', 'simple'], one_layer_pull: 'push_button', grid_depth: 4 }, E = Plater.partsPlan(p).filter(e => e.part === 'drawer_floor');
  is('a part for every bottom', E.map(e => e.ks.length), [1, 1, 1, 1, 1, 1]); is('every one has a name of its own', new Set(E.map(e => e.name)).size, 6); }
const used = s => X.used(k => ({ ...base, ...s })[k], false, '').map(x => x.k).filter(k => /^low/.test(k));
is('badge', [used({ drawer_bin_units: ['low 2'], num_drawers: 1 }), used({ drawer_bin_units: ['low 2'], num_drawers: 1, drawer_bottoms: ['flat'] })], [[], []]);
for (const [w, d] of [[2, 2], [3, 3], [4, 4], [6, 4], [8, 8]]) for (const way of ['sliders', 'simple']) { let last = 0; for (const kg of [1, 3, 6, 14]) { const t = B.lowThick(way, w, d, B.lowFloor(kg, way, w, d, true), 3, true); if (t < last) is('heavier is thicker', t, last); last = t; }
  const most = way === 'simple' ? 3 : 6, h = B.lowHolds(way, w, d); if (!(h > 0 && h <= most && B.sag(h, w, d, last) <= 1)) is('what it holds', [h, B.sag(h, w, d, last)], `up to ${most}`); is('the page says the same', Fit.lowMost({ type: way === 'simple' ? 'thin' : 'slim', slides: way, bottom: 'flat', low: 2 }, w, d), h); }
// ---- links: long and short
{ const p = { num_drawers: 3, drawer_bin_units: ['low 2', 'low 3', 6], drawer_bottoms: ['flat', 'dividers'], divider_layouts: [[], [3, 2, '']] }, st = { v: 1, defaults: Code.DEFAULTS.length - 1, auto: {}, params: p, paint: { body: {}, text: {}, use: {}, piece: {} }, use: 'workshop', load: 'medium', bed: 'h3c', join: false, name: '', who: '' };
  const q = Code.decode(Code.encode(st)).params; is('a link keeps them', Object.keys(p).map(k => q[k]), Object.values(p)); }
// ---- sliders: slim and low drawers take those of a drawer of 4 units, whatever the space above the bins and the gap between fronts are. (Bins without a lip: no drawer of 4 units, and the higher ones have others)
for (const [room, gap, lip, own] of [[2.35, 2.5, true, 0], [1, 2.5, true, 0], [1.1, 5, true, 0], [2.4, 2.5, true, 0], [5, 2.5, true, 0], [2.35, 6, true, 0], [20, 6, true, 0], [2.35, 2.5, false, 1]]) for (const low of ['slim', 'low 2', 'low 3']) for (const covered_drawers of [true, false]) {
  const p = { ...base, covered_drawers, bin_headroom: room, drawer_face_clearance: gap, bin_stacking_lip: lip, drawer_bin_units: [low, lip ? 4 : 5, low] }, S = Plater.partsPlan(p, { bed: 'h2c', paint: { body: {}, text: {}, use: {}, piece: {} } }).filter(e => /^slider/.test(e.part)).map(e => [e.part, e.ks, e.qty]);
  is(`sliders: ${low}, ${room}, ${gap}, ${lip}`, S.map(x => x.slice(0, 2)), own ? [['slider_left', [0, 2]], ['slider_right', [0, 2]], ['slider_left', [1]], ['slider_right', [1]]] : [['slider_left', [0, 1, 2]], ['slider_right', [0, 1, 2]]]); }
// ---- the model's numbers
const scad = process.env.OPENSCAD || '/opt/homebrew/bin/openscad';
if (!fs.existsSync(scad)) console.log('(no OpenSCAD: the model\'s numbers are not compared)'); else {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-low-')); try {
    for (const [w, d] of [[2, 3], [3, 3], [4, 4], [6, 4], [5, 6]]) for (const flat of [0, 3, 4.6, 5.6, 12]) for (const extra of [3, 5]) {
      const f = path.join(dir, 'a.scad'), o = path.join(dir, 'a.echo');
      fs.writeFileSync(f, `include <${path.resolve(up('../model/gridfinidrawer.scad'))}>\npart="none";grid_width=${w};grid_depth=${d};num_drawers=4;drawer_bin_units=["low 2","low 3","low 2","low 3"];drawer_slides_each=["","","simple","simple"];drawer_bottoms=["flat","dividers","flat","dividers"];covered_drawers=true;grid_extra_thickness=${extra};flat_floor_thickness=${flat};\n`
        + 'for(k=[0:3])in_drawer(k)echo("LOW",lf_t(),lf_H(),bt_kind());');
      spawnSync(scad, ['-o', o, f]); const got = [...fs.readFileSync(o, 'utf8').matchAll(/"LOW", ([\d.]+), ([\d.]+), "(\w+)"/g)].map(m => [+m[1], +m[2], m[3]]), g = { ...base, grid_width: w, grid_depth: d, num_drawers: 4, drawer_bin_units: ['low 2', 'low 3', 'low 2', 'low 3'], drawer_slides_each: ['', '', 'simple', 'simple'], drawer_bottoms: ['flat', 'dividers', 'flat', 'dividers'] };
      is(`model ${w}x${d}, ${flat}, ${extra}`, got, D.list(g).map(x => [B.lowThick(x.slides, w, d, flat, extra, true), Math.round(10 * D.lowHigh(g, x)) / 10, x.bottom]));
    }
    // the slider's groove: the page's number and place are the model's, it is the same in all drawers up to 4 units (else a wrong slider clicks in), and 1.8 mm of rail stay over it, whatever room the bins have
    global.window = global; require(up('customizer.js')); const C = global.Customizer, U0 = require(up('units.js'))(C.parse(JSON.parse(fs.readFileSync(up('scad.json'), 'utf8')).files, 'gridfinidrawer.scad').params, C.toScad), near = (a, b) => Math.abs(a - b) < 0.01;
    for (const [room, gap, most = 31.35] of [[2.35, 2.5], [1.05, 2.5], [2.4, 2.5], [4, 2.5], [5.5, 2.5], [20, 2.5], [2.35, 6], [20, 6], [2.35, 2.5, 16], [10, 2.5, 17], [10, 2.5, 0]]) for (const covered of [true, false]) {
      const f = path.join(dir, 'b.scad'), o = path.join(dir, 'b.echo'), U = ['slim', 4, 'low 2', 'low 3'];
      fs.writeFileSync(f, `include <${path.resolve(up('../model/gridfinidrawer.scad'))}>\npart="none";grid_width=3;grid_depth=3;num_drawers=4;grid_extra_thickness=3;drawer_bin_units=${J(U)};covered_drawers=${covered};low_drawers=${!covered};bin_headroom=${room};drawer_face_clearance=${gap};slide_max_width=${most};\n`
        + 'for(k=[0:3])in_drawer(k)echo("SLIDE",groove_width()-sk_x_of(cur_u()),slide_z(),th_()?th_z0+th_H(cur_u())-slide_z()-groove_width()/2:9,groove_width());');
      spawnSync(scad, ['-o', o, f]); const got = [...fs.readFileSync(o, 'utf8').matchAll(/"SLIDE", ([-\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+)/g)].map(m => m.slice(1, 5).map(Number)), g = { ...base, grid_width: 3, grid_depth: 3, num_drawers: 4, drawer_bin_units: U, covered_drawers: covered, low_drawers: !covered, bin_headroom: room, drawer_face_clearance: gap, slide_max_width: most };
      const m = U0.measures(U0.design({ ...U0.def, ...g })), L = D.list(g);
      is(`slides: ${room}, ${gap}, ${covered}`, got.map((x, i) => near(x[1], m.slideOf(L[i])) && near(x[0], D.slimGroove(g))), [true, true, true, true]); is(`one slider for all of them: ${room}, ${gap}, ${most}`, got.map(x => near(x[3], got[0][3])), [true, true, true, true]);
      is(`rail over a slim drawer's groove: ${room}, ${gap}`, got.filter(x => !(x[2] > 1.79)).length, 0);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
console.log(`low drawers: ${n} checks, ${bad} wrong`); process.exit(bad ? 1 : 0);
