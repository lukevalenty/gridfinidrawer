// The print plan for an arrangement of different cabinets (planner.js with `sets`, plater.js): no part may get lost or come twice,
// whatever the number of cabinets, designs and printers; rubber never shares a plate; every cabinet has a time when it is complete.
//   node tests/set_test.js          node tests/set_test.js all: every combination, about two minutes
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..');
const g = { console, performance, setTimeout, clearTimeout, TextEncoder, Response, Blob, CompressionStream }; g.self = g.window = g.globalThis = g; vm.createContext(g);
for (const f of ['bottoms', 'drawers', 'printers_data', 'printers', 'filaments_data', 'filaments', 'fit', 'paint', 'plater', 'facts', 'timemodel', 'planner']) vm.runInContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8'), g, { filename: f + '.js' });
const { Planner, Plater, TimeModel, Filaments } = g; let bad = 0; const check = (ok, what) => { if (!ok) { bad++; console.log('WRONG:', what); } };

// a box as a part: enough for the planner, which only knows sizes, times and colors
function box(w, d, h) {
  const V = [], T = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7];
  for (const z of [0, h]) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push(x * w / 2, y * d / 2, z);
  return { V: Float32Array.from(V), T: Uint32Array.from(T), size: [w, d, h], subs: [] };
}
const WHITE = '10100', BLUE = '10604', GRAY = '10105', RUBBER = '56100', part = (id, name, w, d, h, body, subs = []) => { const m = box(w, d, h); m.subs = subs.map(() => box(20, 6, 0.6)); return { mesh: m, e: { id, name, w, d, body, subs: subs.map(fil => ({ fil, part: fil === RUBBER ? 'cabinet_bottom_feet' : 'x_jmarks', words: fil !== RUBBER })), feetIn: subs.includes(RUBBER), feat: TimeModel.features(m, { subs: m.subs }) } }; };
const meshes = new Map(), design = n => { const u = 2 + n % 4, W = 42 * u + 12, D = 42 * (2 + (n >> 1) % 4) + 14, H = 60 + 20 * n, c = n % 2 ? GRAY : BLUE, out = [
  [part(`side${n}`, `CABINET LEFT (${n})`, H, D, 4, c, [WHITE]), 1], [part(`top${n}`, `CABINET TOP (${n})`, W, D, 4, c), 1], [part(`bottom${n}`, `CABINET BOTTOM (${n})`, W, D, 5, c, [RUBBER]), 1],
  [part(`floor${n}`, `DRAWER BOTTOM (${n})`, W - 14, D - 14, 6, c), 1 + n % 3], [part('slider', 'LEFT SLIDER', 150, 24, 5, GRAY, [WHITE]), 2 + n % 3]];
  return out.map(([p, q]) => { if (!meshes.has(p.e.id)) meshes.set(p.e.id, p); return [meshes.get(p.e.id).e, q]; }); };
const PRINTERS = [['h3c', 9], ['h2c', 4], ['p1s', 4], ['h2c', 4], ['a1', 4]];
function job(cabinets, designs, printers, more) {
  const parts = new Map(), sets = [], all = Array.from({ length: designs }, (_, n) => design(n));
  for (let c = 0; c < cabinets; c++) { const need = {}; for (const [e, q] of all[c % designs]) { need[e.id] = (need[e.id] || 0) + q; const p = parts.get(e.id) || parts.set(e.id, { ...e, qty: 0 }).get(e.id); p.qty += q; } sets.push({ item: `c${c % designs}`, name: `Cabinet ${c % designs}`, copy: 1 + Math.floor(c / designs), of: Math.ceil((cabinets - c % designs) / designs), need }); }
  return { parts: [...parts.values()], sets, cabinets: 1, printers: PRINTERS.slice(0, printers).map(([bed, places], i) => ({ id: `p${i}`, name: `Printer ${i + 1}`, bed, places, off: false })), spools: {}, added: {}, fixed: [], without: [], awake: null, start: 480, look: {}, ...more };
}
const tally = (into, id, q) => { into[id] = (into[id] || 0) + q; };
function verify(input, res, name) {
  const got = {}, files = {}; for (const u of res.unplaced) { tally(got, u.id, u.qty); tally(files, u.id, u.qty); check(u.cabinets && u.cabinets.length, `${name}: ${u.name} does not say of which cabinet it is`); }
  for (const p of res.printers) {
    for (const x of p.plates) {
      for (const e of x.parts) tally(got, e.id, e.qty); check(x.cabinets.length > 0, `${name}: a plate for no cabinet`); check(x.items.length === x.parts.reduce((a, e) => a + e.qty, 0), `${name}: a plate without all its parts`);
      const rubber = x.parts.some(e => input.parts.find(q => q.id === e.id).feetIn), kinds = new Set(x.parts.map(e => e.id)); check(!rubber || kinds.size === 1 || x.parts.every(e => input.parts.find(q => q.id === e.id).body === x.body), `${name}: rubber and another color on one plate`);
    }
    for (let a = 0; a < p.plates.length; a += 12) { const f = Planner.file(input, res, p.id, [a, a + 12]); f.qty.forEach((q, k) => tally(files, input.parts[f.use[k]].id, q)); check(f.plates.reduce((s, x) => s + x.items.length, 0) === f.qty.reduce((s, q) => s + q, 0), `${name}: a file whose list and plates differ`); }
  }
  check(input.parts.every(e => got[e.id] === e.qty), `${name}: the plan has not exactly the parts of the job`); check(input.parts.every(e => files[e.id] === e.qty), `${name}: the files have not exactly the parts of the job`);
  check(res.cabinets.length === input.sets.length && res.cabinets.every(c => c.done > 0 && c.done <= res.minutes), `${name}: when a cabinet is complete`);
}
(async () => {
  const some = [[4, 1, 1], [4, 4, 3], [12, 1, 1], [12, 8, 3], [30, 8, 5]], all = [4, 12, 30].flatMap(c => [1, 4, 8].flatMap(d => [1, 3, 5].map(p => [c, d, p])));
  for (const [c, d, p] of process.argv[2] === 'all' ? all : some) { const i = job(c, d, p), t = Date.now(), r = Planner.plan(i); verify(i, r, `${c} cabinets, ${d} designs, ${p} printers`); check(Date.now() - t < 60000, `${c}/${d}/${p} took ${Date.now() - t} ms`); }
  const mean = r => r.cabinets.reduce((a, c) => a + c.done, 0) / r.cabinets.length, soon = Planner.plan(job(12, 4, 3)), whole = job(12, 4, 3, { goal: 'whole' }), few = job(12, 4, 3, { goal: 'plates' }), W = Planner.plan(whole), F = Planner.plan(few), n = r => r.printers.reduce((a, p) => a + p.plates.length, 0);
  verify(whole, W, 'one cabinet after the other'); verify(few, F, 'fewest plates'); check(mean(W) <= mean(soon) + 1, 'one cabinet after the other does not complete them earlier'); check(n(F) <= n(soon), 'fewest plates has more plates');
  const again = Planner.plan(job(12, 4, 3)); check(JSON.stringify(again) === JSON.stringify(soon), 'the same job gives another plan');
  const less = job(12, 4, 3); less.printers[0].off = true; verify(less, Planner.quick(less, soon), 'one printer fewer');      // (its rubber feet have no printer then)
  // the archive that is written in pieces holds the same as the ordinary one
  const files = { 'a.txt': ['one ', '', 'two ', 'ü'.repeat(5000)], 'b.txt': 'short' }, blob = await Plater.zip(files, Plater.browserDeflate, Plater.browserStream), one = new Uint8Array(await blob.arrayBuffer()), two = await Plater.zip(files, Plater.browserDeflate), view = u => new DataView(u.buffer, u.byteOffset);
  check(view(one).getUint32(14, true) === view(two).getUint32(14, true) && view(one).getUint32(22, true) === view(two).getUint32(22, true), 'the archive in pieces differs');
  console.log(bad ? `${bad} wrong` : 'arrangements: every part is planned exactly once'); process.exit(bad ? 1 : 0);
})();
