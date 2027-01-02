// Whatever is changed, the page is done with it in one step: every part fits the printer, nothing more changes at the next, unrelated change, and what it says are the numbers one gets.   node tests/limits_test.js [N] [SEED]
// (One rule can undo what another one did: when thin drawers go, the others are no longer covered and get higher. rules.js: fit goes round until nothing changes)
'use strict';
const path = require('path'), up = f => require(path.join(__dirname, '..', f)), { defs } = require('./designs.js'), Rules = up('rules.js'), Fit = up('fit.js'), Drawers = up('drawers.js'), D = up('design.js')(defs.params), J = JSON.stringify;
let x = +process.argv[3] || 9, n = 0, cut = 0; const N = +process.argv[2] || 1200, wrong = [], r = () => (x = (x * 48271) % 2147483647) / 2147483647, pick = a => a[Math.floor(r() * a.length)]; for (let i = 0; i < 5; i++) r();
const state = o => ({ use: 'workshop', load: 'medium', bed: 'h3c', join: false, chosen: true, paint: null, ...o, params: { ...o.params } }), copy = o => JSON.parse(J(o)), fit = s => Rules.fit(D, defs.params, s);
// what: how it came about, in words
function done(s, what) {
  n++; const before = Drawers.list(Rules.valueOf(D, s)).length, said = fit(s).map(c => c.t), get = Rules.valueOf(D, s), bad = [], again = copy(s), more = fit(again), then = Rules.valueOf(D, again), L = Drawers.list(get);
  if (!Rules.prints(get, s.bed)) bad.push(`too big for the ${Fit.BEDS[s.bed].name}: ${Rules.outside(get).map(v => v.toFixed(1)).join(' x ')} mm`); if (more.length) bad.push(`at the next change also: ${more.map(c => c.t).join('; ')}`);
  for (const p of defs.params) { const a = get(p.name), b = then(p.name); if (J(a) !== J(b)) { bad.push(`at the next change ${p.name} is ${J(b)} instead of ${J(a)}`); break; } }
  const count = said.filter(t => /^drawers \d/.test(t)); if (before !== L.length) { cut++; if (count.join() !== `drawers ${before} to ${L.length}`) bad.push(`${before} drawers became ${L.length}`); } else if (count.length) bad.push('no drawer went');
  const of = said.map(t => t.replace(/ [\d.]+ to [\d.]+$/, '')); if (new Set(of).size !== of.length) bad.push('the same thing twice'); if (bad.length) wrong.push(`${what}: ${bad.join(', ')}. It says: ${said.join('; ') || 'nothing'}`);
}
// as it was found: the cabinet was 258 to 264 mm high for a bed of 256, 182.9 for 180, and 327 mm wide where two nozzles reach 325
const KNOWN = [['p1s', { num_drawers: 7, drawer_bin_units: [5, 'slim', 5, 8, 4, 8, 'one layer'], drawer_covers: ['', '', '', 'sliding'] }], ['p1s', { num_drawers: 8, drawer_bin_units: [6, 4, 6, 4, 6, 4, 'low 3', 'low 2'], drawer_slides: 'simple' }], ['p1s', { grid_width: 3, grid_depth: 3, num_drawers: 5, drawer_bin_units: [6, 6, 8, 8, 'one layer'] }],
  ['a1mini', { grid_width: 3, grid_depth: 3, num_drawers: 6, drawer_bin_units: [6, 6, 4, 'low 3', 'low 2', 'one layer'], drawer_slides: 'simple', simple_drawer_build: 'body_front' }, 'very_heavy'], ['h2c', { num_drawers: 1, grid_width: 7, wall_thickness: 6.8, drawer_lock: 'blade' }]];
for (const [bed, params, load = 'medium'] of KNOWN) done(state({ bed, load, params }), J(params));
// a design that is fine, and then another printer, or one setting
const KINDS = [[4, 5, 6, 8, 'low 2', 'low 3', 'slim', 'one layer'], [5, 6, 8], [4, 5, 6, 8, 12, 20]], BEDS = ['h3c', 'h2c', 'h2s', 'p1s', 'x2d', 'a1mini'];
for (let i = 0; i < N; i++) {
  const c = 1 + Math.floor(r() * 7), H = pick(KINDS), thin = v => v === 'one layer', l = Array.from({ length: c }, () => pick(H)), params = { grid_width: pick([1, 2, 3, 3, 4, 5, 6, 7]), grid_depth: pick([2, 3, 3, 4, 5, 6]), num_drawers: c, drawer_bin_units: [...l.filter(v => !thin(v)), ...l.filter(thin)] };
  const some = (odds, k, ...v) => { if (r() < odds) params[k] = pick(v); }; some(.3, 'drawer_slides', 'simple'); some(.3, 'simple_drawer_build', 'one_piece', 'body_front'); some(.3, 'covered_drawers', true, false); some(.3, 'drawer_lock', 'blade'); some(.2, 'wall_thickness', 6.8, 7, 8, 9); some(.2, 'drawer_bottom', 'flat', 'pencils'); some(.2, 'floor_base', 'low'); if (r() < .15) params.drawer_covers = l.map(() => pick(['', 'sliding']));
  const from = pick(BEDS), s = state({ use: pick(['workshop', 'workshop', 'carry']), load: pick(['light', 'medium', 'heavy', 'very_heavy']), bed: from, params }), asked = J([s.use, s.load, from, params]); done(s, `opened ${asked}`);
  const next = (what, change) => { const q = copy(s); change(q); done(q, `${what} ${J([s.use, s.load, s.bed, s.params])}`); };
  for (const bed of ['h2s', 'p1s', 'a1mini']) if (bed !== from) next(`now the ${bed},`, q => { q.bed = bed; });
  for (const [k, v] of [['drawer_lock', 'blade'], ['covered_drawers', false], ['covered_drawers', true], ['bin_headroom', 10]]) next(`${k} ${v},`, q => { q.params[k] = v; });
}
console.log(wrong.slice(0, 12).join('\n')); console.log(wrong.length ? `limits: ${wrong.length} of ${n} WRONG` : `limits: ${n} changes, ${cut} of them with fewer drawers, all done in one step`); process.exit(wrong.length ? 1 : 0);
