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
is('badge', [used({ drawer_bin_units: ['low 2'], num_drawers: 1 }), used({ drawer_bin_units: ['low 2'], num_drawers: 1, drawer_bottoms: ['flat'] })], [[], ['low_flat']]);
for (const [w, d] of [[2, 2], [3, 3], [4, 4], [6, 4], [8, 8]]) for (const way of ['sliders', 'simple']) { let last = 0; for (const kg of [1, 3, 6, 14]) { const t = B.lowThick(way, w, d, B.lowFloor(kg, way, w, d, true), 3, true); if (t < last) is('heavier is thicker', t, last); last = t; }
  const most = way === 'simple' ? 3 : 6, h = B.lowHolds(way, w, d); if (!(h > 0 && h <= most && B.sag(h, w, d, last) <= 1)) is('what it holds', [h, B.sag(h, w, d, last)], `up to ${most}`); is('the page says the same', Fit.lowMost({ type: way === 'simple' ? 'thin' : 'slim', slides: way, bottom: 'flat', low: 2 }, w, d), h); }
// ---- links: long and short
{ const p = { num_drawers: 3, drawer_bin_units: ['low 2', 'low 3', 6], drawer_bottoms: ['flat', 'dividers'], divider_layouts: [[], [3, 2, '']] }, st = { v: 1, defaults: Code.DEFAULTS.length - 1, auto: {}, params: p, paint: { body: {}, text: {}, use: {}, piece: {} }, use: 'workshop', load: 'medium', bed: 'h3c', join: false, name: '', who: '' };
  const q = Code.decode(Code.encode(st)).params; is('a link keeps them', Object.keys(p).map(k => q[k]), Object.values(p)); }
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
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
console.log(`low drawers: ${n} checks, ${bad} wrong`); process.exit(bad ? 1 : 0);
