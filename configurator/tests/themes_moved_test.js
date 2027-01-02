// Themes moved, turned and enlarged by hand (knobs.at_x, at_y, at_turn, at_size): wherever one may move them, no place stays empty that the pattern itself would not leave empty. And without at_* nothing changes.
//   node configurator/tests/themes_moved_test.js [id ...]      N=40: how many positions of each theme, besides the corners
'use strict';
const T = require('../themes/load.js'), only = process.argv.slice(2), N = +process.env.N || 14, C = 2;
const cabinet = (w, H) => { let y = 1.25; const drawers = H.map((h, i) => { const fold = w > 115 && h >= 41.5, hw = min(80.5, w - 20), d = { x: 0, y, w, h, name: '', things: [], handle: fold ? { x: (w - 95.5) / 2, y: y + 3.95, w: 95.5, h: h > 50 ? 37.35 : 30.35, kind: 'fold' } : { x: (w - hw) / 2, y: y + h / 2 - 5.25, w: hw, h: 10.5, kind: 'bar' }, scoop: null, label: null }; y += h + 2.5; return d; }); return { w, h: y - 1.25, drawers, side: { w: 183, h: y + 13.75 }, top: { w, h: 192 } }; }, { min, max, floor } = Math;
const G = { usual: cabinet(201, [55, 55, 55]), ten: cabinet(159, Array(10).fill(41)), wide: cabinet(327, [48, 55, 69]) };
// the largest square of one color, in mm: how large an empty place is
const empty = m => { if (!m) return 1e9; const { w, h, L } = m; let P = new Int32Array(w), Q = new Int32Array(w), b = 0; for (let y = 1; y < h - 1; y++) { for (let x = 1; x < w - 1; x++) { const v = L[y * w + x]; Q[x] = v === L[y * w + x - 1] && v === L[(y - 1) * w + x] && v === L[(y - 1) * w + x - 1] ? min(P[x], P[x - 1], Q[x - 1]) + 1 : 1; if (Q[x] > b) b = Q[x]; } [P, Q] = [Q, P]; Q.fill(0); } return b * m.cell; };
// (one color: what one sees are the heights; flat is where they stay within 0.15 mm)
const seen = (ref, geo, cell) => { const m = T.map(ref, 'fronts', geo, { cell }); if (m) return m; const z = T.heights({ ...ref, relief: 2 }, 'fronts', geo, { cell }); return z && { w: z.w, h: z.h, cell: z.cell, L: Uint16Array.from(z.H, v => Math.round(v / .15) + 99) }; };
let bad = 0, n = 0; const say = t => { bad++; if (bad < 40) console.log('  ' + t); }, r = T.rng(5), E = [-400, 400];
for (const t of T.list) { if (!t.moves || only.length && !only.includes(t.id)) continue; const V = T.variations(t.id, 4); let worst = [0, ''];
  for (const [g, geo] of Object.entries(G)) { const ref = V[['usual', 'ten', 'wide'].indexOf(g)];
    // how empty it is by itself: the same design with other seeds
    let own = 0; for (let s = 1; s < 13; s++) own = max(own, empty(seen({ ...ref, seed: ref.seed + s * 7 }, geo, C))); own = max(own, empty(seen(ref, geo, C)));
    const P = []; for (const x of E) for (const y of E) for (const s of [50, 250]) P.push({ at_x: x, at_y: y, at_size: s, at_turn: [0, 45, 90, -135][(P.length * 3) % 4] }); for (let i = 0; i < N; i++) P.push({ at_x: r.int(801) - 400, at_y: r.int(801) - 400, at_size: 50 + r.int(201), at_turn: r.int(361) - 180 });
    for (const k of P) { n++; const e = empty(seen({ ...ref, knobs: { ...ref.knobs, ...k } }, geo, C * min(1, k.at_size / 100))), may = own * max(1, k.at_size / 100) * 1.35 + 6; if (e / may > worst[0]) worst = [e / may, `${g} ${JSON.stringify(k)}: ${e} mm, by itself ${own}`]; if (e > may) say(`${t.id} ${g} ${JSON.stringify(k)}: an empty place of ${e} mm; by itself it has none over ${own}`); } }
  if (process.env.SHOW) console.log(t.id.padEnd(10), worst[0].toFixed(2), worst[1]); }
console.log(bad ? `${bad} of ${n} positions leave an empty place` : `All ${n} positions are filled`); process.exit(bad ? 1 : 0);
