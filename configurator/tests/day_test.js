// The print plan by days (dayplan.js), for invented projects: every part exactly once, everything fits and nothing overlaps, no spool in two printers at a time, rubber alone, plates start only when
// somebody is there and the printer is free, parts stand in the openings of others (a floor base, a lock frame) without touching, only the feet of a floor base stand in it as rubber and only where that is quick, milestones are right, the same input gives the same plan, and a plan that goes on leaves alone what need not change.
//   node tests/day_test.js [projects] [seed]
'use strict'; let duals = 0;
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..'), COUNT = +process.argv[2] || 120; let r0 = +process.argv[3] || 11;
const g = { console, performance, setTimeout, clearTimeout, TextEncoder, Response, Blob, CompressionStream }; g.self = g.window = g.globalThis = g; vm.createContext(g);
const fair = require('./fair.js');
for (const f of ['bins_layout', 'bins', 'things', 'bottoms', 'drawers', 'printers_data', 'printers', 'filaments_data', 'filaments', 'fit', 'paint', 'plater', 'facts', 'timemodel', 'planner', 'dayplan']) vm.runInContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8'), g, { filename: f + '.js' });
const { DayPlan, Planner, TimeModel, Filaments, Fit, Plater } = g; let bad = 0, count = 0; const check = (ok, what) => { count++; if (!ok) { bad++; if (bad < 30) console.log('WRONG:', what); } };
const r = n => (r0 = r0 * 48271 % 2147483647) % n, any = l => l[r(l.length)], RUBBER = '56100', COLORS = ['10100', '10101', '10604', '10105', '10104', '10200'], BEDS = ['h3c', 'h2c', 'p1s', 'a1', 'a1mini', 'p2s', 'x1c', 'h2d', 'x2d', 'h2s', 'u1', 'xl5'].filter(b => Fit.know(b));
function box(w, d, h) { const V = [], T = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]; for (const z of [0, h]) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push(x * w / 2, y * d / 2, z); return { V: Float32Array.from(V), T: Uint32Array.from(T), size: [w, d, h], subs: [] }; }
const feats = new Map(), feat = (w, d, h, n) => { const k = [w, d, h, n].join(); if (!feats.has(k)) { const subs = Array.from({ length: n }, () => box(Math.min(20, w / 2), 6, 0.6)); feats.set(k, TimeModel.features({ ...box(w, d, h), subs }, { subs })); } return feats.get(k); };
const part = (name, w, d, h, body, subs = []) => ({ id: [name, w, d, h, body, subs].join('|'), name, w, d, body, subs: subs.map(fil => ({ fil, part: fil === RUBBER ? 'cabinet_bottom_feet' : 'x_names', words: fil !== RUBBER })), feetIn: subs.includes(RUBBER), feat: feat(w, d, h, subs.length) });
// parts with openings: a ring, and a U that is open at the back
const many = l => { const V = [], T = []; for (const [x, y, w, d, h] of l) { const b = box(w, d, h), o = V.length / 3; for (let i = 0; i < b.V.length; i += 3) V.push(b.V[i] + x, b.V[i + 1] + y, b.V[i + 2]); for (const t of b.T) T.push(t + o); } return { V: Float32Array.from(V), T: Uint32Array.from(T), subs: [] }; };
const open = (name, w, d, h, t, body, ring) => { const m = { ...many([[0, t / 2 - d / 2, w, t, h], [t / 2 - w / 2, 0, t, d, h], [w / 2 - t / 2, 0, t, d, h], ...(ring ? [[0, d / 2 - t / 2, w, t, h]] : [])]), size: [w, d, h] }, k = [name, w, d, h].join(); if (!feats.has(k)) feats.set(k, TimeModel.features(m, {})); return { id: [name, w, d, h, body].join('|'), name, w, d, solid: Plater.solidOf(m), body, subs: [], feetIn: false, feat: feats.get(k) }; };
function project() {
  const parts = new Map(), steps = [], P = Array.from({ length: 1 + r(4) }, (_, i) => { const bed = any(BEDS), places = any([1, 4, 4, 9]); return { id: 'p' + i, name: 'Printer ' + (i + 1), bed, places, off: r(12) === 0 }; }); if (P.every(p => p.off)) P[0].off = false;
  const W = Math.min(...P.map(p => Fit.BEDS[p.bed].w)), text = any(COLORS), need = l => { const m = new Map(); for (const [p, q] of l) { if (!parts.has(p.id)) parts.set(p.id, p); m.set(p.id, (m.get(p.id) || 0) + q); } return [...m].map(([id, qty]) => ({ id, qty })); }, one = r(4) === 0 ? any(COLORS) : null, pick = () => one || any(COLORS);
  for (let c = 1; c <= any([1, 1, 2, 3]); c++) {
    const u = 2 + r(4), w = Math.min(42 * u + 12, W - 30), d = Math.min(42 * (2 + r(4)) + 14, W - 30), body = pick(), dr = pick(), bin = pick(), t = x => one || text === x ? [] : [text], n = 1 + r(3), L = [];
    for (let k = 0; k < n; k++) {
      if (r(3)) L.push({ key: `${c}/b${k}`, kind: 'bins', parts: need(Array.from({ length: 1 + r(3) }, () => [part('BIN', 42 * (1 + r(2)), 42 * (1 + r(3)), any([28, 42, 60]), bin), 1 + r(4)])) });
      L.push({ key: `${c}/d${k}`, kind: 'drawer', parts: need([[part('FLOOR', w - 14, d - 14, 8, dr, t(dr)), 1], [part('SIDE', d - 14, 48, 8, dr, t(dr)), 2], [part('FRONT', w, 50, 28, dr, t(dr)), 1], [part('SLIDER', d - 20, 24, 8, body, t(body)), 2]]) });
    }
    L.splice(1 + r(2), 0, { key: `${c}/f`, kind: 'frame', parts: need([[part('PANEL', w, d, 8, body, t(body)), 2], [part('WALL', 120, d, 10, body, t(body)), 2], [part('BOTTOM', w, d, 9, body, r(4) || !P.some(p => Fit.BEDS[p.bed].mixes) ? t(body) : [RUBBER]), 1]]) });
    if (r(2)) L.find(s => s.kind === 'frame').parts.push(...need([[open('LOCK FRAME', w - 4, d - 8, 4, 6, any(COLORS), false), 1]]));
    if (r(2)) L.splice(L.findIndex(s => s.kind === 'frame'), 0, { key: `${c}/base`, kind: 'base', parts: need([[open('floor_base', w, d - 4, 40, 18, body, true), 1], ...(P.some(p => !p.off && Filaments.has(p.bed, Filaments.get(RUBBER).type)) ? [[part('base_foot', 16, 8, 15, RUBBER), 4]] : []), [part('base_shim', 34, 8, 0.6, body), 4]]) });
    steps.push(...L.map(s => ({ ...s, title: s.key, cab: c })));
  }
  const days = Array.from({ length: 7 }, () => r(5) ? [[any([300, 420, 600]), any([600, 700])], ...(r(2) ? [[1000, 1000 + r(300)]] : [])] : []); if (!days.flat().length) days[2] = [[600, 660]];
  return { now: 1100000 + r(10080), when: any(['any', 'ends', 'ends', 'once', 'none', { once: r(1400) }, { days }]), goal: any(['steps', 'steps', 'steps', 'soon', 'plates']), parts: [...parts.values()], steps, printers: P, spools: Object.fromEntries(COLORS.filter(() => r(3) === 0).map(c => [c, 1 + r(3)])), look: {} };
}
const tally = l => { const o = {}; for (const e of l) if (e.qty) o[e.id] = (o[e.id] || 0) + e.qty; return JSON.stringify(Object.entries(o).sort()); };
function verify(I, R, at) {
  const by = new Map(I.parts.map(p => [p.id, p])), out = new Set(R.unplaced.map(u => u.id)), plan = R.plates.filter(x => x.state !== 'started'), here = t => DayPlan.there(I.when, t);
  const want = I.steps.flatMap(s => s.parts), got = [...(I.printed || []), ...R.plates.flatMap(x => x.parts)];
  check(tally(want.filter(e => !out.has(e.id))) === tally(got.filter(e => !out.has(e.id))), `${at}: parts lost or twice`); check(new Set(R.plates.map(x => x.id)).size === R.plates.length, `${at}: an id twice`);
  const uses = new Map();
  for (const p of I.printers) {
    const l = R.plates.filter(x => x.printer === p.id), B = Fit.BEDS[p.bed]; check(!l.length || !p.off || l.every(x => x.state === 'started'), `${at}: a printer that is off prints`);
    l.forEach((x, i) => {
      check(x.end === x.start + x.minutes && Number.isInteger(x.start), `${at}: end of ${x.id}`); if (i) check(x.start >= l[i - 1].end + 5, `${at}: ${x.id} starts while the printer is busy`);
      check(here(x.out) && x.out >= x.end && DayPlan.next(I.when, x.end) === x.out, `${at}: when it is taken out`);
      for (const f of x.fils) { (uses.get(f.code) || uses.set(f.code, []).get(f.code)).push({ p: p.id, a: x.start, b: x.end }); }
      if (x.state === 'started') return;
      check(x.start >= I.now && here(x.start) && here(x.start - (i ? 5 : 0)), `${at}: ${x.id} starts when nobody is there`); check(x.minutes <= Math.min(I.most || DayPlan.MOST, 1e9) + 10 || x.items.length === 1 || x.state !== 'plan' || x.runsOut, `${at}: ${x.id} takes ${x.minutes} minutes`);
      // the bed
      const n = x.parts.reduce((a, e) => a + e.qty, 0); check(n === x.items.length && tally(x.parts) === tally(x.items.map(s => ({ id: s.id, qty: 1 }))), `${at}: items of ${x.id}`); check(tally(x.for.flatMap(f => f.parts)) === tally(x.parts), `${at}: whose parts are on ${x.id}`); check(x.items.every(s => x.for.some(f => f.step === s.step)), `${at}: steps of the items`);
      const R4 = x.items.map(s => Plater.barsOf(s, by.get(s.id)).map(b => [b.x - b.w / 2, b.y - b.d / 2, b.x + b.w / 2, b.y + b.d / 2])), hit = (a, b, m) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m, lone = x.items.length === 1; if (x.tower) R4.push([[x.tower[0], x.tower[1], x.tower[0] + 40, x.tower[1] + 40]]);
      for (const a of R4.flat()) check(a[0] > -0.01 && a[1] > -0.01 && a[2] < B.w + 0.01 && a[3] < B.d + 0.01, `${at}: off the bed of ${p.bed}: ${a.map(Math.round)}`); if (B.corner && n > 1) for (const [i, l] of R4.entries()) if (!(x.items[i] && by.get(x.items[i].id).solid)) for (const a of l) check(!hit(a, [0, 0, ...B.corner], -0.01), `${at}: in the corner that cannot be used`);
      for (let a = 0; a < R4.length; a++) for (let b = 0; b < a; b++) check(!R4[a].some(p => R4[b].some(q => hit(p, q, -0.01))), `${at}: parts overlap on ${x.id}`);
      if (x.items.some((s, i) => x.items.some((o, k) => k !== i && by.get(o.id).solid && Math.abs(s.x - o.x) < by.get(o.id).w / 2 && Math.abs(s.y - o.y) < by.get(o.id).d / 2 && !by.get(s.id).solid))) nested++;
      const F = new Set(x.parts.flatMap(e => { const q = by.get(e.id); return [q.body, ...q.subs.map(s => s.fil)]; })); check([...F].every(c => x.fils.some(f => f.code === c)) && x.fils.length === F.size, `${at}: filaments of ${x.id}`); check(x.fils.length <= p.places + 1, `${at}: more filaments than places`);
      const soft = x.parts.filter(e => by.get(e.id).body === RUBBER); if (soft.length && soft.length < x.parts.length) { shared++; check(soft.every(e => /^base_foot/.test(e.id)) && x.parts.some(e => /^floor_base/.test(e.id)) && (B.auto || {}).feet_style === 'printed', `${at}: rubber beside other parts on ${p.bed}`); }
      const rub = x.parts.filter(e => by.get(e.id).feetIn); if (rub.length) check(rub.length === x.parts.length && new Set(x.parts.map(e => by.get(e.id).body)).size === 1, `${at}: rubber beside other parts`);
    });
  }
  for (const [c, l] of uses) { const z = R.spools.find(s => s.code === c), have = z ? Math.max(z.used, z.have, z.need) : 9; for (const x of l) check(new Set(l.filter(y => y.a <= x.a && y.b > x.a).map(y => y.p)).size <= have, `${at}: ${c} in more printers than there are spools`); }
  for (const m of R.milestones) {
    const s = I.steps.find(s => s.key === m.step), un = s.parts.some(e => out.has(e.id)); if (un) { check(m.at === null, `${at}: a step that lacks parts is ready`); continue; }
    const mine = R.plates.filter(x => (x.for || []).some(f => f.step === m.step)); check(m.done === !mine.length && mine.every(x => m.plates.includes(x.id)), `${at}: plates of ${m.step}`); if (mine.length) check(m.at === Math.max(...mine.map(x => x.out)), `${at}: ${m.step} is ready at ${m.at}`);
    const has = tally([...mine.flatMap(x => x.for.filter(f => f.step === m.step).flatMap(f => f.parts)), ...(I.printed || []).filter(e => e.step === m.step)]); check(has === tally(s.parts), `${at}: parts of ${m.step}`);
  }
  for (const x of plan) { const c = x.color; check(c && Object.keys(c).join() === 'changes,min,grams' && c.changes === x.changes && c.min >= 0 && c.min < x.minutes && (c.changes > 0) === (c.min > 0) && (c.changes > 0) === (c.grams > 0), `${at}: color of ${x.id}`); check(/colors on one plate/.test(x.why) <= (x.mix > 0), `${at}: says mixed and is not`); }
  for (const x of plan) { const bed = I.printers.find(p => p.id === x.printer).bed, two = /^(h2d|h2dp|x2d)$/.test(bed) && x.fils.length > 1; check(two ? x.nozzles && x.nozzles.every(l => l.length) && x.nozzles.flat().sort().join() === x.fils.map(f => f.code).sort().join() : x.nozzles === null, `${at}: nozzles of ${x.id} on ${bed}`); if (two) duals++; check(!/changes colors quickly/.test(x.why) || (x.color.changes > 0 && I.printers.length > 1), `${at}: says quick`); }
  for (const x of plan) { const t = R.trips.find(t => t.id === x.trip); check(t && t.start.includes(x.id) && x.start >= t.at && x.start <= t.until, `${at}: the walk of ${x.id}`); }
  check(R.end === Math.max(I.now, ...R.plates.map(x => x.out)), `${at}: the end`); for (const x of plan) check(x.before.every(b => b.at >= I.now - 1), `${at}: a step before now`);
}
// ms of processor time on a calm computer: until there is something to see, and for all of it (these projects are at most as large as three cabinets, with a third of the usual search)
const FIRST = 500, ALL = 4000; let firsts = 0, latest = 0;
const show = R => JSON.stringify(R.plates.map(x => [x.id, x.printer, x.start, x.end, x.items]));
let nested = 0, shared = 0, plates = 0, stayed = 0, after = 0, most = 0; const slow = [];
for (let n = 0; n < COUNT; n++) {
  const I = project(), at = `project ${n} (${typeof I.when === 'string' ? I.when : 'own'}, ${I.goal})`; let S; const m1 = fair.measure(() => { S = DayPlan.search(I, { effort: 0.3 }); S.step(0); }, FIRST), m2 = fair.measure(() => { while (!S.step(50)); return S.result(); }), A = m2.value; slow.push(m1.fair); most = Math.max(most, m1.fair + m2.fair); check(m1.fair < FIRST, `${at}: the first plan took ${Math.round(m1.fair)} ms`); check(m1.fair + m2.fair < ALL, `${at}: the plan took ${Math.round(m1.fair + m2.fair)} ms`); verify(I, A, at); plates += A.plates.length; if (!A.plates.length) continue;
  if (n % 5 === 0) check(show(A) === show(DayPlan.plan(JSON.parse(JSON.stringify(I)), { effort: 0.3 })), `${at}: the same input, another plan`);
  // saving changes of color never holds up the first useful thing by more than two hours
  if (I.goal === 'steps' && A.first !== null) { const Z = DayPlan.plan(I, { colors: false, effort: 0.3 }), late = A.first - Z.first; if (Z.first !== null && Z.unplaced.length === A.unplaced.length) { firsts++; latest = Math.max(latest, late); check(late <= 120, `${at}: the first useful thing comes ${late} minutes later for the colors`); } }
  // the same again
  const B = DayPlan.plan(I, { from: A, effort: 0.3 }); check(B.end <= A.end || B.cost <= A.cost + 1, `${at}: worse when asked again`); stayed += B.changed.kept.length; after += A.plates.length;
  // it goes on: the first plates are done, one is printing, one has a file, one is moved by hand, one has failed
  const l = A.plates.slice(), done = l.splice(0, r(3)), run = l.length ? l.splice(0, 1) : [], file = l.length > 1 ? l.splice(r(l.length), 1) : [], pin = l.length > 1 ? l.splice(r(l.length), 1) : [], lost = r(2) ? done.pop() : null, now = Math.max(I.now, ...run.map(x => x.start + 30));
  const ok = done.filter(x => x.end <= now && !run.some(y => y.printer === x.printer && y.start < x.end)), printed = ok.flatMap(x => x.for.flatMap(f => f.parts.map(e => ({ ...e, step: f.step, at: x.end }))));
  const J = { ...I, now, printed, keep: [...run.map(x => ({ ...x, state: 'started' })), ...file.map(x => ({ ...x, state: 'file' })), ...pin.map(x => ({ ...x, state: 'pinned', start: x.start + 300 }))] }, C = DayPlan.plan(J, { from: A, effort: 0.3 }); verify(J, C, at + ' later');
  for (const x of [...run, ...file, ...pin]) { const y = C.plates.find(y => y.id === x.id), gone = C.problems.some(p => p.plate === x.id); check(gone || (y && y.printer === x.printer && tally(y.parts) === tally(x.parts)), `${at}: a plate that was to stay changed`); if (y && x === run[0]) check(y.start === x.start, `${at}: a started plate moved`); if (y && x === pin[0]) check(y.start >= x.start + 300 - 1, `${at}: a pinned plate comes too early`); if (y && x === file[0]) check(JSON.stringify(y.items.map(s => [s.id, s.x, s.y])) === JSON.stringify(x.items.map(s => [s.id, s.x, s.y])), `${at}: the file is not right any more`); }
  // the print file of every printer
  for (const p of C.printers.filter(p => p.plates.length)) { const f = Planner.file(C.input, C, p.id); check(f.plates.length === p.plates.length && f.qty.reduce((a, b) => a + b, 0) === p.plates.reduce((a, x) => a + x.items.length, 0) && f.plates.every(x => x.items.every(s => s.ref !== undefined)), `${at}: the print file`); }
  if (n % 6 === 0) { const w = DayPlan.whatIf(I, A, { printers: [...I.printers, { id: 'new', name: 'New', bed: 'h2c', places: 4, off: false }] }); check(Number.isFinite(w.end) && (w.end <= A.end + 1440 * 2 || w.unplaced < A.unplaced.length), `${at}: one more printer: ${w.end - A.end}`); const K = { ...I, printers: I.printers.map((p, i) => i ? p : { ...p, off: true }) }; if (K.printers.some(p => !p.off)) verify(K, DayPlan.plan(K, { from: A, effort: 0.1 }), at + ' without the first printer'); }
}
// a filament that has its own place in a printer that is set up with fewer: it says which place, and other rubber is planned
for (const [places, tpu, want] of [[4, RUBBER, /place 8, and P is set up with 4 spool places/], [1, RUBBER, /place 8, and P is set up with one spool place/], [9, RUBBER, null], [4, '51103', null]]) { const u = Planner.quick({ parts: [{ ...part('BOTTOM', 200, 200, 9, '10105', [tpu]), qty: 1, feetIn: true }], cabinets: 1, printers: [{ id: 'p', name: 'P', bed: 'h3c', places, off: false }], spools: {}, added: {}, fixed: [], without: [], look: {}, awake: null, start: 0 }).unplaced.map(u => u.why).join(); check(want ? want.test(u) : !u, `feet of ${tpu} on an H3C with ${places} places: ${u}`); }
slow.sort((a, b) => a - b);
console.log(`${COUNT} projects, ${plates} plates, ${count} checks (${duals} plates for two nozzles, ${nested} with parts inside others, ${shared} with feet in their base), ${bad} wrong. Asked again, ${Math.round(100 * stayed / after)} % of the plates stay. The first useful thing at most ${latest} minutes later for the colors (${firsts} compared). First plan: ${Math.round(slow[slow.length >> 1])} ms, slowest ${Math.round(slow[slow.length - 1])} ms; all of it at most ${Math.round(most)} ms.`);
process.exit(bad ? 1 : 0);
