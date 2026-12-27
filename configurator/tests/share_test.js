// Which parts share a plate: the filament changes of all parts together decide (timemodel.js: apart, plater.js: share, planner.js: divide).   node tests/share_test.js
'use strict';
const fair = require('./fair.js');
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..');
const g = { console, performance, setTimeout, clearTimeout, TextEncoder, Response, Blob, CompressionStream }; g.self = g.window = g.globalThis = g; vm.createContext(g);
for (const f of ['bins_layout', 'bins', 'things', 'bottoms', 'drawers', 'printers_data', 'printers', 'filaments_data', 'filaments', 'fit', 'paint', 'plater', 'facts', 'timemodel', 'planner']) if (fs.existsSync(path.join(dir, f + '.js'))) vm.runInContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8'), g, { filename: f + '.js' });
const { Planner, Plater, TimeModel, Filaments, Fit, Paint } = g; let bad = 0; const check = (ok, what) => { if (!ok) { bad++; console.log('WRONG:', what); } };

function box(w, d, z0, z1) {
  const V = [], T = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7];
  for (const z of [z0, z1]) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push(x * w / 2, y * d / 2, z);
  return { V: Float32Array.from(V), T: Uint32Array.from(T), size: [w, d, z1 - z0], subs: [] };
}
// kinds of parts: a socket bin (base in one color, pegs above it in the other), a plain bin, a panel with flush names, a slider, rubber feet
const peg = (h = 16) => { const m = box(120, 80, 0, 6); m.subs = [box(60, 40, 6, h)]; return [{ part: 'bin_body', drawer: 0, qty: 1, name: 'SOCKETS ' + h, subs: [{ part: 'bin_words' }] }, m]; }, plain = (w = 84, h = 28) => [{ part: 'bin', drawer: 0, qty: 1, name: `PLAIN ${w}x${h}` }, box(w, 84, 0, h)];
const panel = (part, w, d) => { const m = box(w, d, 0, 5); m.subs = [box(60, 8, 0, 0.6)]; return [{ part, drawer: 0, qty: 1, name: part, subs: [{ part: part + '_jmarks' }] }, m]; }, feet = () => [{ part: 'tpu_feet', drawer: 0, qty: 1, name: 'FEET' }, box(60, 60, 0, 5)];
const times = (n, [e, m]) => [{ ...e, qty: n }, m], lay = (list, bed, on = true) => { const plan = list.map(x => x[0]), meshes = list.map(x => x[1]), L = (g.TimeModel = on ? TimeModel : undefined, Plater.layout(plan, meshes, Fit.BEDS[bed], { paint: {}, bed })); g.TimeModel = TimeModel; return { L, plan, meshes, of: L.plates.map((_, i) => L.spec.instances.filter(s => s.plate === i)) }; };
const count = ({ L, plan, meshes, of }, bed) => of.map(l => { const refs = [...new Set(l.map(s => s.obj))], o = L.spec.objects, type = f => L.filaments[f - 1].type; return TimeModel.plate(bed, refs.map(r => ({ c: TimeModel.part(TimeModel.features(meshes[r], { settings: plan[r].settings, subs: meshes[r].subs }), bed, { body: type(o[r].extruder), subs: o[r].subs.map(s => type(s.extruder)) }), q: l.filter(s => s.obj === r).length, body: o[r].extruder, subs: o[r].subs.map(s => s.extruder) }))); });
const minutes = l => l.reduce((a, r) => a + r.min + 6, 0), fils = (x, l) => new Set(l.flatMap(s => [x.L.spec.objects[s.obj].extruder, ...x.L.spec.objects[s.obj].subs.map(q => q.extruder)]));

// a socket bin and a plain one: 50 changes together, 1 apart
{ const was = lay([peg(), plain()], 'p1s', false), x = lay([peg(), plain()], 'p1s'), n = count(x, 'p1s'); check(was.L.plates.length === 1 && count(was, 'p1s')[0].changes === 50, 'the two bins should lie on one plate by room alone, with 50 changes');
  check(x.L.plates.length === 2 && n.map(r => r.changes).join() === '1,0', `a socket bin beside a plain one: ${n.map(r => r.changes)}`); check(/gets a plate of its own: 1 filament change instead of 50, about .* less\./.test(x.L.plates[0].why || ''), `said: ${x.L.plates[0].why}`); check(!x.L.plates[1].why, 'the plain bin has nothing to say'); check(x.L.notes.includes(x.L.plates[0].why), 'the list of parts in the file does not say why'); }
// two socket bins share their one change
{ const x = lay([peg(), peg(18), plain(60)], 'h2s'), n = count(x, 'h2s'); check(x.L.plates.length === 2 && n[0].changes === 1 && Object.keys(x.L.plates[0].parts).length === 2, `two socket bins and a plain one: ${JSON.stringify(x.L.plates.map(p => p.parts))}`); }
// nothing to gain: the very same plates and places. Names in the first layers cost the same few changes for one part or ten
for (const bed of ['p1s', 'h2c', 'h3c', 'a1mini']) for (const list of [[times(2, panel('drawer_back', 100, 60)), panel('drawer_floor', 90, 90), feet()], [times(5, plain()), feet()], [times(3, peg())]]) { const a = lay(list, bed, false), b = lay(list, bed); check(JSON.stringify(a.L.spec.instances) === JSON.stringify(b.L.spec.instances), `${bed}: plates changed that were best`); }
// two parts of one color each are two colors: every layer both have is a change
{ const e = (h, body, w = 80) => ({ c: TimeModel.part(TimeModel.features(box(w, 80, 0, h)), 'p1s', { body: 'GFA00', subs: [] }), q: 1, body, subs: [] }); check(TimeModel.plate('p1s', [e(10, 'a'), e(20, 'b', 60)]).changes === 50 && TimeModel.plate('p1s', [e(10, 'a', 60), e(20, 'b')]).changes === 51, 'two plain parts of different colors (the smaller one is printed first)'); check(TimeModel.plate('p1s', [e(10, 'a'), e(20, 'a')]).changes === 0, 'two plain parts of one color');
  check(TimeModel.apart('p1s', [e(10, 'a'), e(20, 'a')]) === null, 'one color has no reason to be apart'); }
// only the layers: the same changes as with the whole shape
for (const [e, m] of [peg(), peg(21), panel('drawer_back', 100, 60)]) { const a = TimeModel.colors(m, { subs: m.subs }), b = TimeModel.features(m, { subs: m.subs }); check(a.own === b.own && JSON.stringify(a.layers) === JSON.stringify(b.at), `${e.name}: the quick look sees other layers`); }
// chance: nothing lost, nothing slower, no overlap, rubber alone, and no filaments together that were not together before
let seed = 11; const r = n => (seed = seed * 48271 % 2147483647) % n; let gained = 0, worst = 0; const all = [];
for (let k = 0; k < 60; k++) {
  const bed = ['p1s', 'h2c', 'h3c', 'p2s', 'a1mini', 'h2s'][r(6)], list = [...Array(1 + r(3))].map(() => times(1 + r(3), peg(10 + r(20)))).concat([...Array(r(4))].map(() => times(1 + r(4), plain(42 * (1 + r(3)), 14 + 7 * r(4))))).concat(r(2) ? [panel('cabinet_back', 160, 120), times(2, panel('drawer_back', 120, 40)), feet()] : []);
  const a = lay(list, bed, false), m = fair.measure(() => lay(list, bed), 1500), b = m.value, ms = m.fair, A = count(a, bed), N = count(b, bed), B = Fit.BEDS[bed], tally = x => JSON.stringify(x.plan.map((_, i) => x.L.spec.instances.filter(s => s.obj === i).length)); worst = Math.max(worst, ms); all.push(ms);
  check(tally(a) === tally(b) && tally(b) === JSON.stringify(b.plan.map(e => e.qty)), `${k}: parts lost or twice`); check(minutes(N) <= minutes(A) + 0.01, `${k} ${bed}: slower, ${minutes(A).toFixed(0)} to ${minutes(N).toFixed(0)}`); if (minutes(N) < minutes(A) - 1) gained++;
  const sets = a.of.map(l => fils(a, l)); for (const l of b.of) { check(sets.some(s => [...fils(b, l)].every(f => s.has(f))), `${k}: new filaments together`); const soft = l.filter(s => b.plan[s.obj].part === 'tpu_feet').length; check(!soft || soft === l.length, `${k}: rubber beside other parts`);
    const R = l.map(s => { const [w, d] = b.meshes[s.obj].size, q = s.rot === 90; return [s.x, s.y, q ? d : w, q ? w : d]; }); R.forEach((p, i) => { check(p[0] - p[2] / 2 >= 0 && p[1] - p[3] / 2 >= 0 && p[0] + p[2] / 2 <= B.w && p[1] + p[3] / 2 <= B.d, `${k}: off the plate`); R.slice(i + 1).forEach(q => check(Math.abs(p[0] - q[0]) >= (p[2] + q[2]) / 2 || Math.abs(p[1] - q[1]) >= (p[3] + q[3]) / 2, `${k}: parts on each other`)); }); }
}
if (process.env.V) console.log('all', all.sort((a, b) => a - b).map(v => v.toFixed(0)).join()); check(gained > 10, `only ${gained} of 60 got better`); check(worst < 1500, `took ${worst.toFixed(0)} ms of processor time (a calm computer's)`);

// the planner for several printers: apart when soonest, and with few plates it says what sharing costs
const WHITE = '10100', BLACK = '10101', item = ([e, m], id) => ({ id, name: e.name, qty: e.qty, w: m.size[0], d: m.size[1], body: WHITE, subs: m.subs.map(() => ({ fil: BLACK, part: 'bin_words', words: false })), feetIn: false, feat: TimeModel.features(m, { subs: m.subs }) });
const job = (list, more) => ({ parts: list.map((x, i) => item(x, 'p' + i)), cabinets: 1, printers: [{ id: 'a', name: 'A', bed: 'p1s', places: 4, off: false }], spools: { [WHITE]: 9, [BLACK]: 9 }, added: {}, fixed: [], without: [], awake: null, start: 480, look: {}, ...more });
{ const P = Planner.plan(job([peg(), plain()])).printers[0].plates, F = Planner.plan(job([peg(), plain()], { goal: 'plates' })).printers[0].plates; check(P.length === 2 && P.some(x => /1 filament change instead of 50/.test(x.sharing)), `the planner: ${P.length} plates, ${P.map(x => x.sharing)}`); check(F.length === 1 && /50 filament changes.*faster/.test(F[0].sharing), `few plates: ${F.map(x => x.sharing)}`); }
{ const list = [times(4, peg()), times(2, peg(20)), times(12, plain()), times(6, plain(126))], P = Planner.plan(job(list)), n = P.printers[0].plates.reduce((a, x) => a + x.items.length, 0); check(n === 24, 'the planner lost parts'); check(P.printers[0].plates.every(x => !/All on one plate/.test(x.sharing)), 'the planner left a plate that is better divided'); }
console.log(bad ? `${bad} wrong` : `plates by filament changes: ${gained} of 60 sets of parts got better, none worse, at most ${worst.toFixed(0)} ms`); process.exit(bad ? 1 : 0);
