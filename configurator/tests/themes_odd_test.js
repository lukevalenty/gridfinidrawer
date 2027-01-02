// Every theme on odd cabinets: one drawer, drawers of one layer, slim and low ones at every place, narrow and wide ones, every kind of handle. None may fail anywhere, and none may leave a thin front empty that it has a picture for.
//   node configurator/tests/themes_odd_test.js [theme ...]
'use strict';
const T = require('../themes/load.js'), Geo = require('../themegeo.js'), D = require('../drawers.js'), { U } = require('./designs.js'), J = JSON.stringify, only = process.argv.slice(2); let bad = 0, n = 0; const say = t => { bad++; console.log('  ' + t); };
const THIN = Object.keys(D.THIN)[0], mk = (units, o = {}) => { const s = { grid_width: 4, grid_depth: 4, num_drawers: units.length, drawer_bin_units: units, drawer_bottoms: units.map(v => v === 'slim' ? D.SLIMS[0] : v === 'one layer' ? THIN : ''), covered_drawers: true, ...(units.some(v => /^low/.test(v)) ? { low_drawers: true } : {}), ...o }; return [J([units, o]), Geo.of(k => k in s ? s[k] : U.def[k], U)]; }, a = 'one layer';
const few = [mk([a]), mk([6, a]), mk([6, a, 6]), mk([6, 6, a, 6], { grid_width: 1 }), mk([a, a, a, a, a], { grid_width: 2 }), mk(['slim', 'low 2', 6, 'low 3', 'slim', 14], { grid_width: 7, grid_depth: 7 }), mk([6, 4], { grid_width: 1, handle_style: 'original' }), mk([6, 6, 6], { handle_style: 'none', label_holder: false })], all = [...few, mk([a], { grid_width: 1 }), mk([a, 6]), mk([a, 6, 6]), mk([6, 6, a]), mk([6, 6, 6, a]), mk([6, a, 6, 6]), mk([6, a, 6, 6, 6]), mk([6, 6, 6, a, 6, 6], { grid_width: 2, handle_style: 'original' })];
for (const [name, g] of all) if (!g || !g.drawers.length) say(`${name}: no measures`);
for (const t of T.list) {
  if (['topo', 'worlds'].includes(t.id) || only.length && !only.includes(t.id)) continue; const V = T.variations(t.id, 6);
  for (const [i, [name, g]] of (t.id === 'arcade' ? all : few).entries()) for (const r0 of t.id === 'arcade' ? [0, 1, 2].map(game => ({ ...V[i % V.length], knobs: { game, px: [1.8, 2.2, 3.4][i % 3] } })) : [V[i % V.length]]) {
    const r = { ...r0, handle: 'pattern', scoop: 'pattern' }; n++; for (const [what, f] of [['colors', () => T.parts(r, g)], ['fronts', () => T.map(r, 'fronts', g, { cell: 2 })], ['heights', () => t.relief && T.heights({ ...r, relief: 2 }, 'fronts', g, { cell: 2 })], ...g.drawers.flatMap((d, k) => k && k < g.drawers.length - 1 && t.id !== 'arcade' ? [] : [[`front ${k + 1}`, () => T.map(r, { drawer: k, part: 'front' }, g, { cell: 1 })], [`handle ${k + 1}`, () => T.map(r, { drawer: k, part: 'handle' }, g, { cell: 1 })]])]) {
      try { const m = f(); if (t.id === 'arcade' && /^front \d/.test(what) && (!m || new Set(m.L).size < 3) && !(g.drawers[what.slice(6) - 1].h < 20 && g.w < 50)) say(`arcade on ${name}, ${what}: an empty front`); } catch (e) { say(`${t.id} on ${name}, ${what}: ${e.message} ${J(r.knobs)}`); }
    }
  }
}
console.log(bad ? `${bad} faults` : `Every theme on odd cabinets: ${n} looks, none fails`); process.exitCode = bad ? 1 : 0;
