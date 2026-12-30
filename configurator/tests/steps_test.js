// "One drawer at a time" (steps.js): every part is in exactly one step, each step can be used with what is printed by then, and no plan loses a part.   node tests/steps_test.js [designs] [seed]
// Shapes are boxes of about the right size here. tests/steps_page.js asks the instructions of the page, with the real parts.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..'), COUNT = +process.argv[2] || 200, SEED = +process.argv[3] || 5;
const g = { console, performance, setTimeout, clearTimeout, TextEncoder, Response, Blob, CompressionStream }; g.self = g.window = g.globalThis = g; vm.createContext(g);
for (const f of ['bins_layout', 'bins', 'things', 'bottoms', 'drawers', 'printers_data', 'printers', 'filaments_data', 'filaments', 'fit', 'paint', 'plater', 'facts', 'timemodel', 'planner', 'steps']) vm.runInContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8'), g, { filename: f + '.js' });
const { Steps, Planner, Plater, TimeModel, Drawers, Paint, Fit } = g, { execFileSync } = require('child_process'); let bad = 0; const check = (ok, what) => { if (!ok) { bad++; if (bad < 30) console.log('WRONG:', what); } };
// designs of every kind, as designs.js makes them: its settings are words of the model, so they are read back here
if (process.argv[2] === 'designs') { process.argv = [process.argv[0], 'x', '1', process.argv[4], process.argv[5]]; const { design, bins, U } = require('./designs.js'), kind = process.argv[4], n = +process.env.N, out = []; for (let i = 0; i < n; i++) out.push({ ...U.def, ...(kind === 'bins' ? bins(design()) : design()), ...(kind === 'base' ? { floor_base: i % 2 ? 'high' : 'low', feet: true } : {}) }); console.log(JSON.stringify(out)); return; }
const all = ['', 'more', 'low', 'simple', 'bins', 'base', 'lock'].flatMap((kind, i) => JSON.parse(execFileSync(process.execPath, [__filename, 'designs', String(SEED + i), String(SEED + i), kind], { env: { ...process.env, N: String(Math.ceil(COUNT / 7)) }, maxBuffer: 1e9 })).map(v => ({ v, kind })));
// (thin drawers with the folding handle have no place for a label at 3 wide)
all.push({ kind: 'folding handles at 3 wide', v: { ...all[0].v, grid_width: 3, grid_depth: 5, num_drawers: 3, drawer_bin_units: [6, 'one layer', 'one layer'], drawer_slides_each: ['', 'simple', 'simple'], drawer_bottoms: ['', 'pencils', 'pencils'], divider_layouts: [], drawer_things: [], only_bins: false, covered_drawers: true, one_layer_pull: 'folding', label_holder: true, label_texts: ['A', 'B', 'C'] } });
let r0 = 7; const r = n => (r0 = r0 * 48271 % 2147483647) % n, shuffle = l => l.map(x => [r(1e6), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

function box(w, d, h) { const V = [], T = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]; for (const z of [0, h]) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push(x * w / 2, y * d / 2, z); return { V: Float32Array.from(V), T: Uint32Array.from(T), size: [w, d, h], subs: [] }; }
const feat = new Map(), shape = (w, d, h, n) => { const k = [w, d, h, n].join(); if (!feat.has(k)) { const subs = Array.from({ length: n }, () => box(w / 3, d / 3, 0.6)); feat.set(k, TimeModel.features({ ...box(w, d, h), subs }, { subs })); } return feat.get(k); };
function part(v, e, bed) {
  const B = Fit.BEDS[bed], W = 42 * v.grid_width, D = 42 * v.grid_depth, u = 7 * (e.ks ? Drawers.list(v)[e.ks[0]].units || 4 : 4), s = /side_|slider/.test(e.part) ? [D, /slider/.test(e.part) ? 22 : u, 5] : /face|drawer_back/.test(e.part) ? [W, u, 5] : /label|handles|ch_dowel|sbs|lock|feet/.test(e.part) ? [Math.min(60, W), 18, 4] : /^bin/.test(e.part) ? [42, 42, 20] : [W, D, 5];
  const fil = (part, piece) => { const o = Paint.ofPart(part, piece); return Paint.filament({}, o.k, o.what, bed); }, w = Math.min(s[0], B.w - 30), d = Math.min(s[1], B.d - 30);
  return { id: [e.part, e.name, w, d, s[2], e.settings ? JSON.stringify(e.settings) : '', e.over && e.over.only_drawer].join('|'), name: e.name, qty: e.qty, w, d, body: fil(e.part, e.piece), subs: (e.subs || []).map(x => ({ fil: fil(x.part, e.piece), part: x.part, words: false })), feetIn: false, feat: shape(w, d, s[2], (e.subs || []).length), part: e.part };
}
const tally = l => { const o = {}; for (const [k, q] of l) o[k] = (o[k] || 0) + q; return JSON.stringify(Object.entries(o).filter(x => x[1]).sort()); };

const fair = require('./fair.js'), LIMIT = 12000;      // LIMIT: ms of processor time for one plan (the longest takes about 8000), as on a computer that has nothing else to do
let designs = 0, count = 0, slowest = 0, extra = [], sooner = [], came = 0;
all.forEach(({ v, kind }, no) => {
  const bed = ['p1s', 'a1mini', 'h2c', 'ender3', 'p2s', 'k2plus', 'x1c'].filter(b => Fit.know(b))[no % 6], opts = { paint: {}, bed }, at = `${kind || 'plain'} ${no}`, plan = Plater.partsPlan(v, opts), raw = Steps.cabinet(v, opts).map(s => ({ ...s, cab: 1 })), S = Steps.place(raw).steps;
  if (v.only_bins) {      // bins for a drawer that somebody has: nothing but steps with bins, and every bin in one of them
    const sum = l => tally(l.map(e => [[e.part, e.name, JSON.stringify(e.settings || 0), JSON.stringify(e.over || 0)].join('|'), e.qty])); check(S.every(s => s.kind === 'bins' && s.own && s.parts.length), `${at}: only steps with bins`); check(JSON.stringify(sum(S.flatMap(s => s.parts))) === JSON.stringify(sum(plan)), `${at}: every bin in one step`); return;
  } designs++;
  // ---- the parts: each in exactly one step
  const L = Drawers.list(v), n = L.length, set = /^(labels|handles$)/, key = (e, k) => [e.part, e.name, JSON.stringify(e.settings || 0), JSON.stringify(e.over || 0), k].join('|');
  const want = plan.filter(e => !set.test(e.part)).flatMap(e => e.ks ? e.ks.map(k => [key(e, k), e.per ? e.per[k] : 1]) : [[key(e, -1), e.qty]]), tallied = l => tally(l.flatMap(s => s.parts.filter(e => !set.test(e.part)).map(e => [key(e, e.ks ? s.k : -1), e.qty])));
  // (sliders in the cabinet's step belong to the drawers that wait for it)
  const flat = l => l.flatMap(s => s.kind !== 'frame' ? [s] : [{ ...s, parts: s.parts.filter(e => !e.ks) }, ...s.put.map(k => ({ kind: 'drawer', k, parts: raw.find(x => x.kind === 'drawer' && x.k === k).slide }))]);
  for (const s of S) if (s.kind === 'frame') check(tally(s.parts.filter(e => e.ks).map(e => [e.part, e.qty])) === tally(s.put.flatMap(k => raw.find(x => x.kind === 'drawer' && x.k === k).slide.map(e => [e.part, e.qty]))), `${at}: the sliders with the cabinet`);
  const got = flat(S);
  check(tally(want) === tallied(got), `${at}: parts lost or twice`); for (const e of plan) if (e.ks && !e.per) check(e.ks.length === e.qty, `${at}: ${e.name} is not one for each drawer`);
  const labels = S.filter(s => s.parts.some(e => /^labels/.test(e.part))).map(s => s.k), pulls = S.filter(s => s.parts.some(e => e.part === 'handles')).map(s => s.k);
  check(plan.some(e => /^labels/.test(e.part)) === labels.length > 0, `${at}: labels ${labels}`); check(plan.some(e => e.part === 'handles') === pulls.length > 0, `${at}: fold-out handles ${pulls}`);
  L.forEach((x, k) => check(!v.label_holder || labels.includes(k) === !x.mute, `${at}: drawer ${k} ${x.mute ? 'gets a label and has no place for one' : 'gets no label'}`));
  for (const s of S) for (const e of s.parts) if (set.test(e.part)) check(e.over.only_drawer === s.k && e.qty === 1, `${at}: ${e.name} is not only for its drawer`);
  // ---- the usual order: the bins of one drawer, that drawer, the cabinet, then the others from the top down, each after its bins
  const binned = k => raw.some(s => s.kind === 'bins' && s.k === k), order = L.map((_, i) => n - 1 - i), f1 = order.find(binned) === undefined ? order[0] : order.find(binned);
  check(S.filter(s => s.kind === 'drawer').map(s => s.k).join() === [f1, ...order.filter(k => k !== f1)].join(), `${at}: the drawers do not come in the usual order`);
  check(S.findIndex(s => s.kind === 'frame') === S.findIndex(s => s.kind === 'drawer') + (S.some(s => s.kind === 'base') ? 2 : 1), `${at}: the cabinet does not come after the first drawer`);
  S.forEach((s, i) => { if (s.kind === 'bins') check(S[i + 1].k === s.k && s.parts.every(e => /^bin/.test(e.part)) && s.parts.length > 0, `${at}: bins that do not come right before their drawer`); else check(!s.parts.some(e => /^bin_/.test(e.part) || e.part === 'bin'), `${at}: loose bins in another step`); });
  for (const d of L.keys()) check(plan.some(e => /^bin(_|$)/.test(e.part) && (e.ks || []).includes(d)) === binned(d), `${at}: bins of drawer ${d}`);
  // every step can be used with what is there by then, in this order and in any other that the page allows
  const usable = (l, what) => l.forEach((s, i) => {
    const before = l.slice(0, i + 1).filter(x => x.cab === s.cab), has = re => s.parts.some(e => re.test(e.part)), stands = before.some(x => x.kind === 'frame'), d = L[s.k];
    if (s.kind === 'frame') {
      for (const p of ['cabinet_bottom', 'cabinet_top', 'cabinet_back', 'cabinet_side_left', 'cabinet_side_right']) check(has(new RegExp(`^${p}$`)), `${what}: the cabinet has no ${p}`);
      for (const p of ['tpu_feet', 'lock_portal', 'lock_bar', 'lock_cover']) check(plan.some(e => e.part === p) === s.parts.some(e => e.part === p), `${what}: ${p} must come with the cabinet`);
    }
    // the base is a step of its own, with its feet and shims
    if (s.kind === 'base') for (const p of ['floor_base', 'base_foot', 'base_foot_tpu', 'base_shim']) check(plan.some(e => e.part === p) === s.parts.some(e => e.part === p), `${what}: ${p} must come with the floor base`);
    if (s.kind === 'drawer') check(has(/^drawer_(floor|body)/) || has(/^bin/), `${what}: drawer ${s.k} has no body`);
    if (/carry|keys/.test(s.kind)) check(stands, `${what}: ${s.kind} before its cabinet`);
    // as soon as the cabinet and a drawer are both there, the sliders are there too, and not before
    const slides = before.reduce((a, x) => a + x.parts.filter(e => /^slider_/.test(e.part)).reduce((b, e) => b + e.qty, 0), 0), due = stands ? before.filter(x => x.kind === 'drawer').reduce((a, x) => a + raw.find(y => y.kind === 'drawer' && y.k === x.k).slide.reduce((b, e) => b + e.qty, 0), 0) : 0;
    check(slides === due, `${what}: ${slides} sliders after step ${i + 1}, not ${due}`);
    check((s.put || []).every(k => stands && before.some(x => x.kind === 'drawer' && x.k === k)), `${what}: a drawer goes in that is not there`);
  });
  check(S.filter(s => s.kind === 'base').length === +plan.some(e => e.part === 'floor_base') && (!plan.some(e => e.part === 'floor_base') || S.findIndex(s => s.kind === 'base') < S.findIndex(s => s.kind === 'frame')), `${at}: the floor base does not come before its cabinet`);
  for (const s of raw) if (s.kind === 'drawer' && L[s.k].slides !== 'simple') check(['left', 'right'].every(x => s.slide.some(e => e.part.startsWith('slider_' + x))), `${at}: drawer ${s.k} has no sliders`);
  usable(S, at);
  // (only the first drawer may come before its lid)
  S.filter(s => s.kind === 'drawer').slice(1).forEach(s => { const lid = Steps.lidOf(v, s.k); check(lid < 0 || S.findIndex(x => x.kind === 'drawer' && x.k === lid) < S.indexOf(s), `${at}: drawer ${s.k} comes before its lid`); });
  // ---- another order, and steps left out
  const two = [1, 2].flatMap(cab => raw.map(s => ({ ...s, cab, key: cab + '/' + s.key }))), parts2 = l => tally(l.flatMap(s => s.parts.map(e => [e.part + JSON.stringify(e.over || 0) + e.name, e.qty]))), all2 = parts2([...two, ...two.flatMap(s => s.slide ? [{ parts: s.slide }] : [])]);
  for (let t = 0; t < 6; t++) {
    const keys = shuffle(two.map(s => s.key)), skip = keys.filter(() => r(4) === 0), A = Steps.arrange(two, { order: keys.slice(r(3)), skip: t % 2 ? skip : [] }), B = Steps.place(A.steps, A.left);
    check(tally([...A.steps, ...A.left].map(s => [s.key, 1])) === tally(two.map(s => [s.key, 1])), `${at}: a step is lost in another order`); check(parts2([...B.steps, ...B.left]) === all2, `${at}: parts lost in another order`); usable(B.steps, `${at}, another order`);
    A.steps.forEach((s, i) => { if (Steps.movable(A.steps, i, 1)) { const M = A.steps.slice(); [M[i], M[i + 1]] = [M[i + 1], M[i]]; usable(Steps.place(M).steps, `${at}, moved`); check(Steps.arrange(two, { order: M.map(x => x.key), skip: A.left.map(x => x.key) }).steps.map(x => x.key).join() === M.map(x => x.key).join(), `${at}: a move is undone`); } });
    // what joins cabinets comes with the second one
    const K = Steps.place(A.steps, A.left, { parts: [{ part: 'sbs_x', name: 'x', qty: 2 }] }), at2 = K.steps.findIndex(s => s.keys); check(K.steps.filter(s => s.keys).length === 1 && K.steps.slice(0, at2 + 1).filter(s => s.kind === 'frame').length === 2, `${at}: the joining keys do not come with the second cabinet`);
  }
  // ---- the plan
  const many = no % 3 === 0 ? Steps.place(two).steps : S, job = many.map(s => ({ key: s.key, kind: s.kind, cab: s.cab, parts: s.parts.map(e => part(v, e, bed)) })), printers = [...Array(1 + (no % 5 === 0))].map((_, i) => ({ id: 'p' + i, name: 'P' + i, bed, places: 4, ...(bed === 'ender3' ? { hand: true } : {}), off: false }));
  const base = { parts: [], cabinets: 1, printers, spools: {}, added: {}, fixed: [], without: [], awake: null, start: 0, goal: '', look: {} }, ids = l => tally(l.map(p => [p.id, p.qty])), printed = q => q.res.printers.flatMap(p => p.plates.flatMap(x => x.parts.map(e => ({ id: e.id, qty: e.qty }))));
  const m0 = fair.measure(() => { const run = Steps.search({ steps: job, base, few: no % 2 === 1 }); while (!run.step(12)); return run; }, LIMIT), run = m0.value, R = run.result(); slowest = Math.max(slowest, m0.fair);
  const lost = R.steps.flatMap(q => q.res.unplaced); check(ids([...R.steps.flatMap(printed), ...lost]) === ids(job.flatMap(s => s.parts)), `${at}: the plan loses parts`);
  const have = {}; R.steps.forEach((q, i) => { for (const p of [...printed(q), ...q.res.unplaced]) have[p.id] = (have[p.id] || 0) + p.qty; const need = {}; for (const s of job.slice(0, i + 1)) for (const p of s.parts) need[p.id] = (need[p.id] || 0) + p.qty; check(Object.keys(need).every(id => have[id] >= need[id]), `${at}: after step ${i + 1} a part is missing`); came += q.along.length > 0; check(!q.along.length || q.along.every(p => job[i + 1].parts.some(e => e.id === p.id)), `${at}: parts of a step that is not the next`); });
  for (const q of R.steps) for (const p of q.res.printers) for (const x of p.plates) check(!(x.fils.some(f => /^5/.test(f.code)) && x.fils.some(f => /^1/.test(f.code)) && !/FOOT|FEET|feet/.test(x.parts.map(e => e.name).join())), `${at}: rubber beside plastic`);
  // against the plan that is done soonest
  if (no % 4 === 0 && !lost.length) { const parts = Steps.together(job), P = Planner.plan({ ...base, parts }); check(ids(parts) === ids(job.flatMap(s => s.parts)), `${at}: other parts to compare`); extra.push(R.minutes / P.minutes); if (process.env.V && R.minutes / P.minutes > 1.3) console.log(at, bed, printers.length, 'printers', job.length, 'steps', R.minutes | 0, P.minutes | 0, Steps.plates(P), R.plates); const first = Math.min(...R.steps.map((q, i) => /^(bins|drawer)$/.test(job[i].kind) ? q.end : Infinity)); sooner.push(first / Steps.firstUse(job, P)); }
  count += job.length;
});
const mid = a => a.sort((x, y) => x - y)[a.length >> 1]; check(slowest < LIMIT, `a plan took ${slowest.toFixed(0)} ms of processor time`);
console.log(bad ? `${bad} wrong` : `one drawer at a time: ${designs} designs, ${count} steps, no part lost; printing takes ${mid(extra).toFixed(2)} times as long as the quickest way in the middle (${Math.max(...extra).toFixed(2)} at most), the first useful part is there after ${Math.round(100 * mid(sooner))} percent of the time; the next step came along ${came} times; slowest plan ${slowest.toFixed(0)} ms`); process.exit(bad ? 1 : 0);
