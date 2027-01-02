// What somebody chose is still so when the page is opened again, and for whoever gets the link.   node tests/choices_test.js [N] [SEED]
// (A choice that is the same as the automatic value is not kept. That may never change anything else: design.js: unchosen)
'use strict';
const path = require('path'), up = f => require(path.join(__dirname, '..', f)), { defs } = require('./designs.js'), Rules = up('rules.js'), Fit = up('fit.js'), S = up('sharecode.js'), D = up('design.js')(defs.params), J = JSON.stringify, same = (a, b) => J(a) === J(b);
let x = +process.argv[3] || 5, n = 0; const N = +process.argv[2] || 1500, wrong = [], r = () => (x = (x * 48271) % 2147483647) / 2147483647, pick = a => a[Math.floor(r() * a.length)]; for (let i = 0; i < 5; i++) r();
const state = o => ({ use: 'workshop', load: 'medium', bed: 'h3c', join: false, chosen: true, paint: up('paint.js').clean({}, o.bed || 'h3c'), name: '', ...o, params: {} }), fit = s => { Rules.fit(D, defs.params, s); return s; };
// as the page does it: a value that is automatic anyway is not written down
const set = (s, o) => { for (const [k, v] of Object.entries(o)) if (same(v, D.look(s, true)(k))) delete s.params[k]; else s.params[k] = v; return fit(s); };
// (lists with a choice for single drawers can be written in two ways that mean the same)
const WAYS = ['drawer_slides_each', 'handle_style_each', 'drawer_bottoms', 'drawer_bin_units', 'label_texts', 'bin_units'], KEYS = defs.params.map(p => p.name).filter(k => !WAYS.includes(k));
const again = { 'opened again': s => D.read(JSON.parse(J(D.write(s)))), 'from its link': s => D.read(S.decode(S.encode(D.forLink(s, '')))) };
function kept(s, what) {
  const was = Rules.valueOf(D, s);
  for (const [way, f] of Object.entries(again)) { n++; const o = f(s); delete o.told; const now = Rules.valueOf(D, fit(o)), l = KEYS.filter(k => !same(was(k), now(k))); if (l.length) wrong.push(`${what}, ${way}: ${l.map(k => `${k} ${J(now(k))} instead of ${J(was(k))}`).join(', ')}`); }
}
// names and symbols engraved on a small cabinet; then it grows so large that names in color would not fit. The levers and lock symbols came back in a second color
for (const bed of ['h2c', 'h3c', 'h2d', 'h2dp', 'p1s']) for (const names of ['engraved', 'color']) for (const lock of ['none', 'blade']) { const s = set(state({ bed }), { grid_width: 4, grid_depth: 4, num_drawers: 1, drawer_lock: lock }); set(s, { joint_marks: names }); kept(s, `${bed} ${names} ${lock}, 4 x 4`); set(s, { grid_width: 6, grid_depth: 6, drawer_bin_units: [8] }); kept(s, `${bed} ${names} ${lock}, 6 x 6`); }
// what the page picks for the weight is within what it offers: the thickest flat bottom, on the largest beds, became thinner
for (const load of Object.keys(Fit.LOADS)) for (const size of [3, 5, 6, 7, 8]) for (const drawer_bottom of ['gridfinity', 'flat', 'dividers']) for (const covered_drawers of [true, false]) { const s = state({ bed: 'sv08max', load }); set(s, { grid_width: size, grid_depth: size, num_drawers: 2, drawer_bin_units: [8, 8], drawer_bottom, covered_drawers }); kept(s, `${load} ${size} x ${size} ${drawer_bottom}`); }
// any design, one choice after the other
const ANY = [['grid_width', 1, 2, 3, 4, 5, 6, 7, 8], ['grid_depth', 2, 3, 4, 5, 6, 7, 8], ['num_drawers', 1, 2, 3, 4], ['drawer_bin_units', [6, 6, 6], [8, 5, 4], [8, 'one layer'], ['slim', 8, 8], [12]], ['drawer_slides', 'simple', 'sliders'], ['drawer_bottom', 'gridfinity', 'flat', 'pencils'], ['covered_drawers', true, false], ['drawer_lock', 'blade', 'none'], ['lock_type', 'spring', 'click'], ['carry_handle', true, false],
  ['joint_marks', 'color', 'engraved'], ['joint_marks', 'engraved'], ['lever_marks', 'follow', 'color', 'none'], ['lock_marks', 'inlay', 'engraved', 'none'], ['assembly_marks', true, false], ['safe_edges', true, false], ['feet_style', 'solid', 'push_in', 'printed'], ['foot_shape', 'round', 'L'], ['handle_style', 'original', 'flip_pull', 'none'], ['grid_extra_thickness', 3, 5, 7], ['closed_floor', true, false], ['low_drawers', true, false], ['open_pockets', true, false], ['flat_floor_thickness', 2, 5]];
const BEDS = ['h2c', 'h3c', 'h2d', 'h2s', 'p1s', 'x2d', 'sv08max'];
for (let i = 0; i < N; i++) {
  const s = state({ use: pick(['workshop', 'workshop', 'carry']), load: pick(Object.keys(Fit.LOADS)), bed: pick(BEDS) }), done = [s.use, s.load, s.bed]; fit(s);
  for (let k = 2 + Math.floor(r() * 7); k > 0; k--) { const [name, ...v] = pick(ANY), o = { [name]: pick(v) }; done.push(J(o)); set(s, o); } kept(s, done.join(' '));
}
console.log(wrong.slice(0, 10).join('\n')); console.log(wrong.length ? `choices: ${wrong.length} of ${n} WRONG` : `choices: ${n} designs opened again or from a link, all as they were`); process.exit(wrong.length ? 1 : 0);
