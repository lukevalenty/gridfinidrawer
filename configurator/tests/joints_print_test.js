// The parts of the solid joints in the print files: both bars are there with six walls, the cabinet's panels have four, only bottoms that are covers bring supports (a body of their own), and no slicer adds any.
'use strict';
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..'), P = require('../plater.js'), S = require('../slicers.js'), { BEDS } = require('../fit.js'), { U } = require('./designs.js');
let bad = 0; const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } else if (process.env.ALL) console.log(`ok   ${name}`); }, json = f => JSON.parse(fs.readFileSync(path.join(dir, 'profiles', f)));
const box = (w, d, h) => { const V = [], T = []; for (const z of [0, h]) for (const y of [-d / 2, d / 2]) for (const x of [-w / 2, w / 2]) V.push(x, y, z); T.push(0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5); return { V: new Float32Array(V), T: new Uint32Array(T), size: [w, d, h], centre: [0, 0, 0] }; };
const plan = o => P.partsPlan({ ...U.def, ...o }, {}), text = o => Object.values(o).map(v => Array.isArray(v) ? v.join('') : String(v)).join('\n'), combs = l => l.filter(e => (e.subs || []).some(s => s.part === 'drawer_floor_supports'));
const base = { grid_width: 3, grid_depth: 3, num_drawers: 2, drawer_bin_units: [6, 5], feet_style: 'solid' };
for (const [name, o] of [['usual', base], ['lock and handle', { ...base, grid_width: 4, grid_depth: 4, drawer_lock: 'blade', carry_handle: true }], ['covers', { ...base, covered_drawers: true }], ['feet printed in', { ...base, feet_style: 'printed' }]]) {
  const l = plan(o), of = n => l.filter(e => e.part === n);
  for (const b of ['top_bar_left', 'top_bar_right']) ok(`${name}: one ${b} with six walls`, of(b).length === 1 && of(b)[0].qty === 1 && of(b)[0].settings.wall_loops === '6');
  for (const c of ['cabinet_top', 'cabinet_bottom', 'cabinet_side_left', 'cabinet_side_right', 'cabinet_back']) ok(`${name}: ${c} with four walls`, of(c).length === 1 && of(c)[0].settings.wall_loops === '4', JSON.stringify(of(c)[0]));
  ok(`${name}: supports only where a bottom is a cover`, combs(l).length === (name === 'covers' ? l.filter(e => e.part === 'drawer_floor').length : 0) && combs(l).every(e => e.part === 'drawer_floor'));
  ok(`${name}: nothing of the old joints`, !l.some(e => /release_|cover_key/.test(e.part)));
}
for (const [u, more] of [[[6, 'low 3', 'low 2'], {}], [[6, 'slim'], {}], [[7, 6], { grid_depth: 4, drawer_covers: ['sliding', ''] }], [[6, 5, 6], { drawer_slides_each: ['', 'simple', 'simple'], simple_drawer_build: 'one_piece' }]]) {
  const l = plan({ ...base, covered_drawers: true, num_drawers: u.length, drawer_bin_units: u, ...more }), f = l.filter(e => e.part === 'drawer_floor' && typeof u[e.drawer] === 'number'); ok(`covers, ${u.join()}: every bottom of a drawer in five parts has its supports, nothing else has`, f.length > 0 && combs(l).length === f.length && f.every(e => combs(l).includes(e)), JSON.stringify(l.filter(e => /floor|body/.test(e.part)).map(e => [e.part, e.name, e.subs])));
}
// in the files of every kind of program
const l = plan({ ...base, grid_width: 4, grid_depth: 4, num_drawers: 3, drawer_bin_units: [7, 6, 'slim'], drawer_lock: 'blade', covered_drawers: true }), mesh = () => l.map(e => { const m = box(60, 40, 8); m.subs = (e.subs || []).map(() => box(66, 46, 2)); return P.spread(e) ? P.joined(m) : m; });
for (const [bed, how] of [['h2c', ''], ['h2s', ''], ['h3c', ''], ['mk4s', 'prusa'], ['mk4s', 'orca'], ['mk4s', 'plain']]) {
  const L = P.layout(l, mesh(), { ...BEDS[bed] }, { profile: how ? null : json(`${bed}.json`), paint: {}, bed, title: 'x' }), F = how ? S.files(L, { bed, shape: BEDS[bed], slicer: how === 'plain' ? 'other' : how, prof: how === 'orca' ? json('orca/mk4s.json') : null, general: how === 'orca' ? json('orca/general.json') : null, unit: false }) : [{ files: P.build3MF(L.spec) }], t = F.map(f => text(f.files)).join('\n'), n = `${bed} ${how}`;
  ok(`${n}: a word about the supports`, /four combs/.test(L.notes) && /four combs/.test(L.tip) && L.combs); ok(`${n}: the size of a bottom is with its supports`, l.every((e, i) => !combs(l).includes(e) || L.spec.objects[i].mesh.size[0] === 66));
  ok(`${n}: no supports of the slicer's own`, !/enable_support"?(?: value=|:\s*)"1"|support_material = 1/.test(t));
  if (how !== 'plain') ok(`${n}: the walls are in the file`, how === 'prusa' ? /perimeters" value="6"/.test(t) && /perimeters" value="4"/.test(t) : /wall_loops" value="6"/.test(t) && /wall_loops" value="4"/.test(t));
  else { const w = S.open(bed, 'other', F); ok(`${n}: every part with settings of its own is said, with its number`, L.spec.objects.every(o => { const q = (o.settings || {}).wall_loops, m = o.name.replace(/ ×\d+$/, '').replace(/ \+ .*$/, ''); return !q || new RegExp(`${q} for [^;]*${m}`).test(w); }) && /2 for everything else/.test(w), w); ok(`${n}: no number before the files are made`, !/walls?:? \d|\d walls/i.test(S.how(bed, 'other'))); }
  if (how) ok(`${n}: the readme too`, /four combs/.test(S.readme(L, F, bed, how === 'plain' ? 'other' : how)));
}
ok('the defaults are there', U.def && Object.keys(U.def).length > 50 && l.length > 20, String(l.length));
{ const c = plan({ ...base, grid_width: 4, grid_depth: 4, num_drawers: 2, drawer_bin_units: [7, 6], drawer_covers: ['sliding', ''], drawer_lock: 'blade' }), w = P.byHand(c), at = (n, t) => new RegExp(`${n} for [^;]*${t}`).test(w); ok('the lock and the sliding cover are said too', at(4, 'LOCK COVER') && at(4, 'LOCK BAR') && at(4, 'DRAWER FRONT[^;]*for the cover') && at(6, 'DRAWER CARRY HANDLE') && at('100 %', 'LOCK FRAME') && at('100 %', 'DRAWER COVER'), w); }
{ const t = P.combsOf(l); ok('only the bottoms that have supports are named', /^DRAWER BOTTOM: small supports/.test(t) && /DRAWER BOTTOM slim[^.]*: no supports/.test(t), t); }
console.log(bad ? `${bad} BAD` : 'the solid joints in the print files: bars, walls and supports are right'); process.exit(bad ? 1 : 0);
