// "One drawer at a time" (steps.js): every part is in exactly one step, each step can be used with what is printed by then, and no plan loses a part.   node tests/steps_test.js [designs] [seed]
// Shapes are boxes of about the right size here. tests/steps_page.js asks the instructions of the page, with the real parts.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..'), COUNT = +process.argv[2] || 200, SEED = +process.argv[3] || 5;
const g = { console, performance, setTimeout, clearTimeout, TextEncoder, Response, Blob, CompressionStream }; g.self = g.window = g.globalThis = g; vm.createContext(g);
for (const f of ['bins_layout', 'bins', 'things', 'bottoms', 'drawers', 'filaments', 'fit', 'paint', 'plater', 'facts', 'timemodel', 'planner', 'steps']) vm.runInContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8'), g, { filename: f + '.js' });
const { Steps, Planner, Plater, TimeModel, Drawers, Paint, Fit } = g, { execFileSync } = require('child_process'); let bad = 0; const check = (ok, what) => { if (!ok) { bad++; if (bad < 30) console.log('WRONG:', what); } };
// designs of every kind, as designs.js makes them: its settings are words of the model, so they are read back here
if (process.argv[2] === 'designs') { process.argv = [process.argv[0], 'x', '1', process.argv[4], process.argv[5]]; const { design, bins, U } = require('./designs.js'), kind = process.argv[4], n = +process.env.N, out = []; for (let i = 0; i < n; i++) out.push({ ...U.def, ...(kind === 'bins' ? bins(design()) : design()), ...(kind === 'base' ? { floor_base: i % 2 ? 'high' : 'low', feet: true } : {}) }); console.log(JSON.stringify(out)); return; }
const all = ['', 'more', 'low', 'simple', 'bins', 'base'].flatMap((kind, i) => JSON.parse(execFileSync(process.execPath, [__filename, 'designs', String(SEED + i), String(SEED + i), kind], { env: { ...process.env, N: String(Math.ceil(COUNT / 6)) }, maxBuffer: 1e9 })).map(v => ({ v, kind })));
let r0 = 7; const r = n => (r0 = r0 * 48271 % 2147483647) % n, shuffle = l => l.map(x => [r(1e6), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

function box(w, d, h) { const V = [], T = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]; for (const z of [0, h]) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push(x * w / 2, y * d / 2, z); return { V: Float32Array.from(V), T: Uint32Array.from(T), size: [w, d, h], subs: [] }; }
const feat = new Map(), shape = (w, d, h, n) => { const k = [w, d, h, n].join(); if (!feat.has(k)) { const subs = Array.from({ length: n }, () => box(w / 3, d / 3, 0.6)); feat.set(k, TimeModel.features({ ...box(w, d, h), subs }, { subs })); } return feat.get(k); };
function part(v, e, bed) {
  const B = Fit.BEDS[bed], W = 42 * v.grid_width, D = 42 * v.grid_depth, u = 7 * (e.ks ? Drawers.list(v)[e.ks[0]].units || 4 : 4), s = /side_|slider/.test(e.part) ? [D, /slider/.test(e.part) ? 22 : u, 5] : /face|drawer_back/.test(e.part) ? [W, u, 5] : /label|handles|ch_dowel|sbs|lock|feet/.test(e.part) ? [Math.min(60, W), 18, 4] : /^bin/.test(e.part) ? [42, 42, 20] : [W, D, 5];
  const fil = (part, piece) => { const o = Paint.ofPart(part, piece); return Paint.filament({}, o.k, o.what, bed); }, w = Math.min(s[0], B.w - 30), d = Math.min(s[1], B.d - 30);
  return { id: [e.part, e.name, w, d, s[2], e.settings ? JSON.stringify(e.settings) : '', e.over && e.over.only_drawer].join('|'), name: e.name, qty: e.qty, w, d, body: fil(e.part, e.piece), subs: (e.subs || []).map(x => ({ fil: fil(x.part, e.piece), part: x.part, words: false })), feetIn: false, feat: shape(w, d, s[2], (e.subs || []).length), part: e.part };
}
const tally = l => { const o = {}; for (const [k, q] of l) o[k] = (o[k] || 0) + q; return JSON.stringify(Object.entries(o).filter(x => x[1]).sort()); };

let designs = 0, count = 0, slowest = 0, extra = [], sooner = [], came = 0;
all.forEach(({ v, kind }, no) => {
  const bed = ['p1s', 'a1mini', 'h2c', 'p2s', 'x1c'].filter(b => Fit.BEDS[b])[no % 4], opts = { paint: {}, bed }, at = `${kind || 'plain'} ${no}`, plan = Plater.partsPlan(v, opts), S = Steps.cabinet(v, opts);
  if (v.only_bins) { check(!S.length, `${at}: bins without a cabinet have no steps`); return; } designs++;
  // ---- the parts: each in exactly one step
  const L = Drawers.list(v), n = L.length, set = /^(labels|handles$)/, key = (e, k) => [e.part, e.name, JSON.stringify(e.settings || 0), JSON.stringify(e.over || 0), k].join('|');
  const want = plan.filter(e => !set.test(e.part)).flatMap(e => e.ks ? e.ks.map(k => [key(e, k), e.per ? e.per[k] : 1]) : [[key(e, -1), e.qty]]), got = S.flatMap(s => s.parts.filter(e => !set.test(e.part)).map(e => [key(e, e.ks ? s.k : -1), e.qty]));
  check(tally(want) === tally(got), `${at}: parts lost or twice`); for (const e of plan) if (e.ks && !e.per) check(e.ks.length === e.qty, `${at}: ${e.name} is not one for each drawer`);
  const labels = S.filter(s => s.parts.some(e => /^labels/.test(e.part))).map(s => s.k), pulls = S.filter(s => s.parts.some(e => e.part === 'handles')).map(s => s.k);
  check(plan.some(e => /^labels/.test(e.part)) === labels.length > 0, `${at}: labels ${labels}`); check(plan.some(e => e.part === 'handles') === pulls.length > 0, `${at}: fold-out handles ${pulls}`);
  for (const s of S) for (const e of s.parts) if (set.test(e.part)) check(e.over.only_drawer === s.k && e.qty === 1, `${at}: ${e.name} is not only for its drawer`);
  // ---- each step can be used: the frame is whole, a drawer has everything that is its own, and nothing in a step waits for a later one
  const f = S[0]; check(f.kind === 'frame', `${at}: the cabinet does not come first`);
  for (const p of ['cabinet_bottom', 'cabinet_top', 'cabinet_back', 'cabinet_side_left', 'cabinet_side_right']) check(f.parts.some(e => e.part === p), `${at}: the frame has no ${p}`);
  for (const p of ['tpu_feet', 'lock_portal', 'lock_bar', 'floor_base', 'base_foot', 'base_foot_tpu', 'base_shim']) check(plan.some(e => e.part === p) === f.parts.some(e => e.part === p), `${at}: ${p} must come with the frame`);
  check(S.filter(s => s.kind === 'drawer').map(s => s.k).join() === L.map((_, i) => n - 1 - i).join(), `${at}: the drawers do not come from the top down`);
  S.filter(s => s.kind === 'drawer').forEach(s => { const d = L[s.k], has = re => s.parts.some(e => re.test(e.part)); check(has(/^drawer_(floor|body)/) || has(/^bin/) , `${at}: drawer ${s.k} has no body`); if (d.slides !== 'simple') check(has(/slider_left/) && has(/slider_right/), `${at}: drawer ${s.k} has no sliders (${d.slides})`); });
  for (const s of S.filter(s => s.kind === 'drawer')) { const lid = Steps.lidOf(v, s.k), i = S.indexOf(s); check(lid < 0 || S.findIndex(x => x.k === lid) < i, `${at}: drawer ${s.k} comes before its lid`); }
  // ---- another order, and steps left out
  const two = [1, 2].flatMap(cab => S.map(s => ({ ...s, cab, key: cab + '/' + s.key }))), keys = shuffle(two.map(s => s.key)), skip = keys.filter(() => r(4) === 0), A = Steps.arrange(two, { order: keys.slice(r(3)), skip });
  check(tally([...A.steps, ...A.left].map(s => [s.key, 1])) === tally(two.map(s => [s.key, 1])), `${at}: a step is lost in another order`);
  A.steps.forEach((s, i) => { check(A.steps.findIndex(x => x.cab === s.cab && x.kind === 'frame') <= i, `${at}: a drawer before its cabinet`); if (Steps.movable(A.steps, i, 1)) { const B = A.steps.slice(); [B[i], B[i + 1]] = [B[i + 1], B[i]]; check(B.every((x, j) => B.findIndex(y => y.cab === x.cab && y.kind === 'frame') <= j), `${at}: a move puts a drawer before its cabinet`); } });
  // ---- the plan
  const many = no % 3 === 0 ? two : S.map(s => ({ ...s, cab: 1 })), job = many.map(s => ({ key: s.key, kind: s.kind, cab: s.cab, parts: s.parts.map(e => part(v, e, bed)) })), printers = [...Array(1 + (no % 5 === 0))].map((_, i) => ({ id: 'p' + i, name: 'P' + i, bed, places: 4, off: false }));
  const base = { parts: [], cabinets: 1, printers, spools: {}, added: {}, fixed: [], without: [], awake: null, start: 0, goal: '', look: {} }, ids = l => tally(l.map(p => [p.id, p.qty])), printed = q => q.res.printers.flatMap(p => p.plates.flatMap(x => x.parts.map(e => ({ id: e.id, qty: e.qty }))));
  const run = Steps.search({ steps: job, base, few: no % 2 === 1 }), t0 = performance.now(); let long = 0; for (let end = false; !end;) { const a = performance.now(); end = run.step(12); long = Math.max(long, performance.now() - a); } const ms = performance.now() - t0, R = run.result(); slowest = Math.max(slowest, ms);
  const lost = R.steps.flatMap(q => q.res.unplaced); check(ids([...R.steps.flatMap(printed), ...lost]) === ids(job.flatMap(s => s.parts)), `${at}: the plan loses parts`);
  const have = {}; R.steps.forEach((q, i) => { for (const p of [...printed(q), ...q.res.unplaced]) have[p.id] = (have[p.id] || 0) + p.qty; const need = {}; for (const s of job.slice(0, i + 1)) for (const p of s.parts) need[p.id] = (need[p.id] || 0) + p.qty; check(Object.keys(need).every(id => have[id] >= need[id]), `${at}: after step ${i + 1} a part is missing`); came += q.along.length > 0; check(!q.along.length || q.along.every(p => job[i + 1].parts.some(e => e.id === p.id)), `${at}: parts of a step that is not the next`); });
  for (const q of R.steps) for (const p of q.res.printers) for (const x of p.plates) check(!(x.fils.some(f => /^5/.test(f.code)) && x.fils.some(f => /^1/.test(f.code)) && !/FOOT|FEET|feet/.test(x.parts.map(e => e.name).join())), `${at}: rubber beside plastic`);
  // against the plan that is done soonest
  if (no % 4 === 0 && !lost.length) { const parts = Steps.together(job), P = Planner.plan({ ...base, parts }); check(ids(parts) === ids(job.flatMap(s => s.parts)), `${at}: other parts to compare`); extra.push(R.minutes / P.minutes); if (process.env.V && R.minutes / P.minutes > 1.3) console.log(at, bed, printers.length, 'printers', job.length, 'steps', R.minutes | 0, P.minutes | 0, Steps.plates(P), R.plates); const first = Math.min(...R.steps.map((q, i) => job[i].kind === 'drawer' ? q.end : Infinity)); sooner.push(first / Steps.firstUse(job, P)); }
  // ---- printed already
  const same = (a, b) => a.id === b.id, i = r(job.length), done = job.slice(0, i).flatMap(s => s.parts.map(p => ({ ...p, key: s.key }))), l = Steps.less(job, [...done, { id: 'old', qty: 2, key: 'x' }], same); check(l.spare.length === 1 && l.spare[0].id === 'old', `${at}: a printed part that no longer fits goes unsaid`); check(l.steps.slice(0, i).every(s => !s.parts.length) && ids(l.steps.flatMap(s => s.parts)) === ids(job.slice(i).flatMap(s => s.parts)), `${at}: printed parts are counted wrong`);
  count += job.length;
});
const mid = a => a.sort((x, y) => x - y)[a.length >> 1]; check(slowest < 20000, `a plan took ${slowest.toFixed(0)} ms`);
console.log(bad ? `${bad} wrong` : `one drawer at a time: ${designs} designs, ${count} steps, no part lost; printing takes ${mid(extra).toFixed(2)} times as long as the quickest way in the middle (${Math.max(...extra).toFixed(2)} at most), the first drawer is ready after ${Math.round(100 * mid(sooner))} percent of the time; the next step came along ${came} times; slowest plan ${slowest.toFixed(0)} ms`); process.exit(bad ? 1 : 0);
