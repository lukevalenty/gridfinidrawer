// The time and the filament the page promises, beside what Bambu Studio says for the very same shape (sliced once, the numbers are below and in times.json).   node tests/times_test.js
'use strict';
const path = require('path'), T = require(path.join(__dirname, '..', 'timemodel.js')), { plates } = require('./times.json'); let bad = 0, n = 0;
const near = (what, is, was, off) => { n++; const d = is / was - 1; if (Math.abs(d) > off) { bad++; console.log(`WRONG: ${what}: the page says ${is.toFixed(1)}, the slicer ${was} (${(d * 100).toFixed(0)} %, allowed ${off * 100})`); } };

// A floor with lanes, as in the thin drawers for pens and pencils: w x d, h high, each lane with the same cut (x and z go from 0 to 1), a flat edge of 2 mm between them
function floor(w, d, h, lanes, deep, cut) {
  const P = [[-w / 2, h]], one = (w - 2) / lanes; for (let i = 0; i < lanes; i++) for (const [x, z] of cut) P.push([-w / 2 + 2 + i * one + x * (one - 2), h - z * deep]); P.push([w / 2, h]);
  const V = [], F = [], m = P.length; for (const y of [-d / 2, d / 2]) for (const up of [0, 1]) for (const [x, z] of P) V.push(x, y, up ? z : 0);
  const quad = (a, b, c, e) => F.push(a, b, c, a, c, e);
  for (let i = 0; i < m - 1; i++) { const j = i + 1; quad(i, j, m + j, m + i); quad(2 * m + j, 2 * m + i, 3 * m + i, 3 * m + j); quad(m + i, m + j, 3 * m + j, 3 * m + i); quad(j, i, 2 * m + i, 2 * m + j); }
  quad(0, m, 3 * m, 2 * m); quad(m - 1, 3 * m - 1, 4 * m - 1, 2 * m - 1);
  return { V: Float32Array.from(V), T: Uint32Array.from(F), size: [w, d, h], subs: [] };
}
const round = Array.from({ length: 19 }, (_, i) => [0.5 - Math.cos(Math.PI * i / 18) / 2, Math.sin(Math.PI * i / 18)]), vee = [[0, 0], [0.42, 1], [0.58, 1], [1, 0]];
const SLICED = [      // w, d, h, lanes, how deep, their cut, minutes and grams by Bambu Studio on a P1S
  ['lanes for pens', [150, 160, 9, 9, 7, round], 114.4, 81.9], ['lanes for pencils', [150, 160, 7, 14, 4.6, round], 112.1, 83.0], ['lanes with flat sides', [150, 160, 9, 8, 6.5, vee], 104.3, 84.0],
];
module.exports = { floor, SLICED };
if (require.main === module) {
  // slopes: the slicer keeps the shell beside a lane as thick as on top, so there is hardly any sparse infill between them
  for (const [what, size, min, grams] of SLICED) { const r = T.plate('p1s', [{ c: T.part(T.features(floor(...size), { lanes: 1 }), 'p1s', { body: 'GFA00', subs: [] }), q: 1, body: 'a', subs: [] }]); near(`${what}, minutes`, r.min, min, 0.12); near(`${what}, grams`, r.grams.a, grams, 0.06); }
  // the X2D: beside rubber everything else goes through its other nozzle, which is slow. Without rubber on the plate the good nozzle prints
  for (const { what, bed, min, grams, parts } of plates) {
    const plate = feet => T.plate(bed, parts.map(p => ({ c: T.part(p.feat, bed, { body: 'GFA00', subs: p.feet ? [feet ? 'GFU03' : 'GFA00'] : [] }), q: 1, body: 'a', subs: p.feet ? [feet ? 't' : 'a'] : [] }))), r = plate(true), q = plate(false);
    near(`X2D, ${what}, minutes`, r.min, min, 0.1); near(`X2D, ${what}, grams`, r.grams.a, grams, 0.06); n++; if (!(q.min < 0.62 * r.min)) { bad++; console.log(`WRONG: X2D, ${what}: all in one plastic it takes ${q.min.toFixed(0)} minutes, with rubber ${r.min.toFixed(0)}`); }
  }
  const Fit = require(path.join(__dirname, '..', 'fit.js')); for (const k in Fit.BEDS) { n++; if (!!Fit.BEDS[k].late !== !!(T._.BED[k] || {}).bowden) { bad++; console.log(`WRONG: ${k}: the choice of feet and the times do not agree on a slow nozzle`); } }
  console.log(bad ? `${bad} of ${n} wrong` : `times and filament beside the slicer: ${n} numbers, all near enough`); process.exit(bad ? 1 : 0);
}
