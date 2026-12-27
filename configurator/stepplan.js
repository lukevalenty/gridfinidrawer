// "One drawer at a time": the print plan for people who print now and then. First the bins of one drawer, then that drawer, then the cabinet, then the other drawers: every step is of use at once,
// and has one print file and a few instructions of its own.
// Which parts belong to a step, and the plan of each: steps.js. The printers, spools and the arrangement come from printplan.js (PrintPlan.kit).
// What is printed is kept in this browser with the design it was printed for (gfd-steps-v1), part by part with a description of its shape. So when the design changes, the page can say which
// printed parts are still right. None of this goes into a design or a link.
(function (root) {
'use strict';
const G = root.gfd, K = root.PrintPlan.kit, STORE = 'gfd-steps-v1', MOST = 30, EVERYTHING = 36;      // jobs that are kept; plates Bambu Studio takes in one file
const PV = root.PlanView, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, J1 = JSON.stringify, sleep = ms => new Promise(r => setTimeout(r, ms));
const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`, dot = c => `<i class="pv-dot" style="--c:${esc(Filaments.get(c).hex)}"></i>`;
const span = m => PV.span(m < 90 ? m : Math.round(m / 30) * 30), kilos = g => PV.kilos(g), upper = s => s[0].toUpperCase() + s.slice(1), nb = s => s.replace(/ (h|min|g|kg)\b/g, '\u00a0$1');

// ---------------------------------------------------------------- what is kept: { pace, jobs: [{ id, sign, state, order, skip, done: [{ key, title, at, parts: [{ part, name, form, body, qty, id }] }], ok }] }
let kept = { v: 1, pace: 0, jobs: [] };
try { const o = JSON.parse(localStorage.getItem(STORE) || 'null'); if (o && o.v === 1 && Array.isArray(o.jobs)) kept = { v: 1, pace: [2, 1, 0.3].includes(o.pace) ? o.pace : 0, jobs: o.jobs.filter(j => j && typeof j.id === 'string' && Array.isArray(j.done)).map(j => ({ sign: '', order: [], skip: [], ...j })) }; } catch (_) { /* a new start */ }
function keep() {
  if (job && !kept.jobs.includes(job) && (job.done.length || job.order.length || job.skip.length)) kept.jobs.unshift(job);
  if (kept.jobs.length > MOST) { const old = kept.jobs.filter(j => j !== job).sort((a, b) => (a.done.length > 0) - (b.done.length > 0) || (a.at || 0) - (b.at || 0))[0]; kept.jobs = kept.jobs.filter(j => j !== old); }
  if (job) job.at = Date.now(); saved = G.store(STORE, J1(kept));
}
let job = null, other = false, stay = false, saved = true;
const fresh = id => ({ id, sign: '', order: [], skip: [], done: [] }), newId = () => 'j' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
// the design on the page, as far as it is printed
const signNow = () => K.hash(J1([G.params.filter(p => Labels.of(p).group !== 'view').map(p => G.value(p.name)), G.state.paint, G.state.join]));
// Which job does the design on the page belong to? Changing a design does not make another cabinet of it: what is printed for it stays with it. Opening another design does
function follow() {
  if (K.J) { const id = 'set:' + (K.J.job.id === undefined ? K.J.job.name : K.J.job.id); if (!job || job.id !== id) job = kept.jobs.find(j => j.id === id) || fresh(id); return; }
  const s = signNow(); if (job && job.sign === s) return;
  const mine = kept.jobs.find(j => j.sign === s && !j.id.startsWith('set:'));
  if (mine) job = mine;
  else if (job && !job.id.startsWith('set:') && !other && !G.state.preset && (job.done.length || job.order.length || job.skip.length)) { job.sign = s; keep(); }
  else { job = fresh(newId()); job.sign = s; }
  other = false;
}
{ const open = G.open; G.open = (...a) => { other = !stay; const r = open(...a); follow(); return r; }; }
const changed = G.on.changed; G.on.changed = () => { changed(); if (!K.J && job) follow(); };

// ---------------------------------------------------------------- the cabinets of this job, and their parts
// a cabinet: { id, name, n: how many, st: its whole state, v: every setting, bed }
function cabinets() {
  if (K.J) return K.J.job.items.map((i, x, all) => { const bed = K.bedFor(i.state), st = { ...i.state, bed, join: false }, twins = all.filter(o => o.name === i.name); return { id: i.id, name: twins.length > 1 ? `${i.name} (${twins.indexOf(i) + 1})` : i.name, n: i.qty, st, v: K.valuesOf(st, {}), bed, join: false }; });
  const st = JSON.parse(J1(G.state)); return [{ id: 'c', name: '', n: K.cabinets(), st, v: { ...G.paramValues() }, bed: st.bed, join: !!G.joined() }];
}
// every step of the job: { key, cab, kind, k, c: its cabinet, copy, parts: entries of partsPlan }
function allSteps() {
  const out = [], C = cabinets(); let no = 0; const keys = [];
  // in an arrangement on the floor every cabinet of the bottom row has a base: it comes with that cabinet, and those cabinets come first
  for (const c of C) { const x = K.J && K.J.job.extras.find(x => x.id === c.id && x.part === 'floor_base'); if (x) c.base1 = { n: x.qty, over: x.over, parts: Plater.basePlan({ ...c.v, ...x.over }, Filaments.get(Paint.filament(c.st.paint || {}, 'feet', 'body', c.bed)).typeName).map(e => ({ ...e, over: x.over })) }; }
  if (C.some(c => c.base1)) C.sort((a, b) => !!b.base1 - !!a.base1);
  for (const c of C) {
    const S = Steps.cabinet(c.v, { joiningKeys: c.join, paint: c.st.paint, bed: c.bed });
    for (let copy = 1; copy <= c.n; copy++) { no++; for (const s of S) { const x = { ...s, key: `${c.id}#${copy}/${s.key}`, cab: no, c, copy }; if (s.kind === 'frame' && c.base1 && copy <= c.base1.n) { x.parts = [...x.parts, ...c.base1.parts]; x.floor = c.base1.over; } if (s.kind === 'keys' && C.reduce((a, o) => a + o.n, 0) > 1) keys.push(...s.parts.map(e => ({ ...e, c }))); else out.push(x); } }
  }
  // (the keys that join cabinets: Steps.place)
  if (K.J) for (const x of K.J.job.extras) if (!x.over) keys.push({ part: x.part, drawer: 0, qty: x.qty, name: K.NAMES[x.part] || x.part, over: { sbs_enable: true }, c: C.find(c => c.id === x.id) || C[0] });
  out.keys = keys.length ? { parts: keys.reduce((l, e) => { const o = l.find(q => q.part === e.part && q.c === e.c); if (o) o.qty += e.qty; else l.push({ ...e }); return l; }, []) } : null;
  const total = no; for (const s of out) name(s, total);
  return out;
}
const cap = t => t[0].toLowerCase() + t.slice(1), ORD = ['', 'top', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'];
function name(s, total) {
  const { c, k } = s, n = c.v.num_drawers, words = c.v.label_holder && c.v.label_style !== 'blank' ? G.labelWords(x => c.v[x]).map(t => t.trim()) : [], from = n - k, where = n === 1 ? 'only' : k === n - 1 ? 'top' : k === 0 ? 'bottom' : n === 3 ? 'middle' : `${ORD[from] || 'number ' + from}`, whole = where === 'only' ? 'The drawer' : /^(top|bottom|middle)$/.test(where) ? `The ${where} drawer` : where.startsWith('number') ? `Drawer ${from} from the top` : `The ${where} drawer from the top`;
  const cab = K.J ? `${c.name}${c.n > 1 ? ` ${s.copy} of ${c.n}` : ''}` : total > 1 ? `Cabinet ${s.cab}` : '', word = k >= 0 && words[k] || '';
  s.of = cab; s.where = whole; s.word = word;
  s.title = s.kind === 'frame' ? cab ? K.J ? `Cabinet: ${cab}` : cab : 'The cabinet' : s.kind === 'drawer' ? word ? `Drawer: ${word}` : whole : s.kind === 'bins' ? `Bins for ${word ? `“${word}”` : cap(whole)}` : s.kind === 'carry' ? 'The carry handle' : 'The keys that join cabinets';
  if (k >= 0 && word && words.filter(w => w === word).length > 1) s.title += ` (${whole.replace(/^The | drawer/g, '')})`;
  if (s.lots > 1) s.title += `, ${s.no} of ${s.lots}`;
  s.file = { frame: 'cabinet', bins: `bins_${word ? G.fileName(word) || from : from}${s.lots > 1 ? '_' + s.no : ''}`, drawer: `drawer_${word ? G.fileName(word) || from : from}`, carry: 'carry_handle', keys: 'joining_keys' }[s.kind];
}

// The parts as the planner needs them. Each is made once by the model and measured: size, print time, and a description of its shape
const bits = new Map(), hardware = new Map();     // key -> { w, d, feat, form, tri }; the same for a cabinet's metal parts
const keyOf = (c, e) => (c.base || (c.base = K.hash(J1([c.bed, G.params.filter(p => Labels.of(p).group !== 'view').map(p => c.v[p.name]), G.onBack(c.st) || ''])))) + K.partId(e) + (e.over ? J1(e.over) : '') + (e.subs || []).map(s => s.part).join();
const entry = (c, e) => ({ ...e, c: undefined });
async function make(raw, say, stopped) {
  const todo = new Map(); for (const { c, e } of entries(raw)) { const k = keyOf(c, e); if (!bits.has(k) && !todo.has(k)) todo.set(k, { c, e }); }
  let n = 0; const all = todo.size, by = new Map(); for (const [k, x] of todo) (by.get(x.c) || by.set(x.c, []).get(x.c)).push({ k, ...x });
  for (const [c, l] of by) for (let a = 0; a < l.length; a += 12) {
    const some = l.slice(a, a + 12), m = await G.makeParts(some.map(x => entry(c, x.e)), {}, i => say(n + i, all), stopped, c.st); if (m.hardware.length) hardware.set(c.base, m.hardware);
    for (let i = 0; i < some.length; i++) { const x = m.meshes[i], e = some[i].e; bits.set(some[i].k, { w: x.size[0], d: x.size[1], tri: K.weight(x), form: [x, ...x.subs].flatMap(K.form).map(v => +v.toPrecision(7)), feat: TimeModel.features(x, { settings: e.settings, subs: x.subs, lanes: e.lanes, bin: /^bin(?!_labels)/.test(e.part) }) }); K.stow(some[i].k, x); await sleep(0); if (stopped()) throw new Error('cancelled'); }
    n += some.length;
  }
}
// (ids as in the plan for an arrangement, printplan.js: what was printed by that plan is known here too)
function part(c, e) {
  const b = bits.get(keyOf(c, e)), fil = (part, piece) => { const o = Paint.ofPart(part, piece); return Paint.filament(c.st.paint, o.k, o.what, c.bed); };
  const x = { name: e.name, w: b.w, d: b.d, body: fil(e.part, e.piece), subs: (e.subs || []).map(s => ({ fil: fil(s.part, e.piece), part: s.part, ...K.markOf(s) })), feetIn: (e.subs || []).some(s => s.part === 'cabinet_bottom_feet') };
  const id = K.partId(e) + '-' + K.hash(J1([e.part, e.name, e.settings, x.body, x.subs, ...(e.part === 'cabinet_back' ? [J1(G.onBack(c.st) || '')] : [])]) + b.form.slice(0, 5).map(v => Math.round(v)).join()) + (e.over && e.over.only_drawer !== undefined ? '-' + K.hash(J1(b.form)) : '');
  return { id, ...x, qty: e.qty, feat: b.feat, tri: b.tri, part: e.part, form: b.form, from: { c, e } };
}

// ---------------------------------------------------------------- the plan
// S: { all: every step, steps: in order, left: skipped, open: with what is still to print, plan: Steps.search result, spare: printed parts nothing needs }
let S = null, turn = 0, on = false, state = '', part01 = 0, others = {}, error = '', noPlan = [], open = {}, said = {}, sure = '', offer = null;
const pace = () => kept.pace, planner = p => ({ id: p.id, name: p.name, qty: p.qty, w: p.w, d: p.d, body: p.body, subs: p.subs, feetIn: p.feetIn, feat: p.feat, tri: p.tri });
const same = (a, b) => a.part === b.part && (a.form ? K.alike(a.form, b.form) : a.id === b.id || (/^(labels|handles)/.test(a.part) && a.any));
const entries = raw => [...raw.flatMap(s => [...s.parts, ...(s.slide || [])].map(e => ({ c: e.c || s.c, e }))), ...(raw.keys ? raw.keys.parts.map(e => ({ c: e.c, e })) : [])];
function sort() {                                    // what is printed, and what is not
  const a = Steps.arrange(S.raw, job), P = Steps.place(a.steps, a.left, S.raw.keys), pool = job.done.flatMap(d => d.parts.map(p => ({ ...p, key: p.key || d.key })));
  S.order = P.steps; S.left = P.left; S.all = [...P.steps, ...P.left]; if (!S.made) { S.open = S.order.filter(s => !job.done.some(d => d.key === s.key)); return; }
  // (parts another plan for this arrangement has printed: only their ids are known)
  if (K.J) for (const [id, qty] of Object.entries(K.J.mem.made || {})) pool.push({ id, part: id.replace(/-[^-]*$/, '').replace(/(_\d+)+$/, ''), qty, key: '', any: true, old: true });
  const l = Steps.less(S.all.map(s => ({ ...s, parts: s.full })), pool, same), byKey = new Map(l.steps.map(s => [s.key, s]));
  S.spare = l.spare.filter(p => !p.old); S.order = S.order.map(s => byKey.get(s.key)); S.left = S.left.map(s => byKey.get(s.key)).filter(s => s.parts.length);
  S.open = S.order.filter(s => s.parts.length); S.tint = pool.filter(p => p.body && !S.spare.some(q => q.id === p.id) && S.all.some(s => s.full.some(e => same(p, e))) && !S.all.some(s => s.full.some(e => same(p, e) && e.body === p.body)));
}
async function show() {
  on = true; follow(); const mine = ++turn, all = allSteps(), was = S; error = ''; others = {}; offer = null; noPlan = [];
  const stop = () => mine !== turn || !on;
  S = { raw: all, made: false, plan: null, spare: [], tint: [] }; sort(); state = 'making'; part01 = 0; draw(); if (making) { Engine.stop(); while (making) { await sleep(50); if (stop()) return; } }
  while (G.engine === 'loading') { await sleep(200); if (stop()) return; }
  try {
    if (entries(all).some(({ c, e }) => !bits.has(keyOf(c, e)))) { making = true; try { await make(all, (i, n) => { part01 = i / n; if (!stop()) { status(); K.tell('making', 'Making the parts to see how long they take', part01); } }, stop); } finally { making = false; } }
    if (stop()) return;
    for (const s of all) { s.full = s.parts.map(e => part(s.c, e)); if (s.slide) s.slideFull = s.slide.map(e => part(s.c, e)); } if (all.keys) all.keys.full = all.keys.parts.map(e => part(e.c, e)); S.made = true; sort();
  } catch (e) { if (stop() || e.message === 'cancelled') return; root.console.error(e); state = ''; error = 'These parts cannot be made here with these settings.'; draw(); K.tell('error', error); return; }
  K.side(); look(); plan();
}
let making = false;
// parts printed for another design that would be right here too
function look() {
  if (K.J || job.done.length) return; const L = S.all.flatMap(s => s.full);
  offer = kept.jobs.filter(j => j !== job && j.done.length && !(job.no || []).includes(j.id)).map(j => ({ j, n: j.done.reduce((a, d) => a + d.parts.filter(p => L.some(e => same(p, e))).reduce((b, p) => b + p.qty, 0), 0), of: j.done.reduce((a, d) => a + d.parts.reduce((b, p) => b + p.qty, 0), 0) })).filter(o => o.n * 2 >= o.of).sort((a, b) => b.n - a.n)[0] || null;
}
const base = parts => { const i = K.input(parts); return { ...i, fixed: [], without: [], added: {}, awake: null, start: 0 }; };
function plan() {
  const mine = ++turn; sort(); others = {}; said = {}; if (!S.open.length) { S.plan = null; state = ''; draw(); K.tell('ready'); return; }
  const steps = S.open.map(s => ({ key: s.key, kind: s.kind, cab: s.cab, parts: s.parts.map(planner) })), B = base(steps.flatMap(s => s.parts)), run = Steps.search({ steps, base: B, few: pace() > 0 }); state = 'planning'; S.plan = null; part01 = 0; draw();
  const go = () => {
    if (mine !== turn || !on) return; let end; try { end = run.step(12); } catch (e) { root.console.error(e); state = ''; error = 'The plan could not be made.'; draw(); return; }
    if (!end) { part01 = run.progress; status(); setTimeout(go, 0); return; }
    S.plan = run.result(); S.by = new Map(S.plan.steps.map(g => [g.key, g])); state = ''; draw(); K.tell('ready'); compare(mine, S.open, B);
  };
  setTimeout(go, 0);
}
// what the other ways to print would take, with the very same parts
function compare(mine, open, B) {
  const parts = Steps.together(open.map(s => ({ ...s, parts: s.parts.map(planner) }))), first = open.some(s => /^(bins|drawer)$/.test(s.kind)), G1 = ['', 'plates'];
  S.first = first ? Math.min(...open.filter(s => /^(bins|drawer)$/.test(s.kind)).map(s => S.by.get(s.key).end)) : 0;
  const next = () => {
    if (mine !== turn || !on || !G1.length) return; const g = G1.shift(), r = K.search({ ...B, parts: parts.map(p => ({ ...p })), cabinets: 1, goal: g }), t0 = Date.now();
    const go = () => { if (mine !== turn || !on) { r.stop(); return; } let end; try { end = r.step(12); } catch (e) { return; } if (!end) { if (Date.now() - t0 > 30000) r.take(); setTimeout(go, 100); return; } const x = r.result(); others[g] = { minutes: x.minutes, plates: Steps.plates(x), grams: gramsOf(x), first: first ? Steps.firstUse(open, x) : 0 };
      const a = others[''], b = others.plates; if (a && b && b.minutes < a.minutes) others[''] = b; draw(); next(); };
    go();
  };
  next();
}
const gramsOf = r => r.printers.reduce((a, p) => a + Object.values(p.grams).reduce((b, g) => b + g, 0), 0), sum = o => Object.values(o).reduce((a, g) => a + g, 0);
// a step is printed: its parts, and those of the next one that were on its plates
function printed(key, yes) {
  if (!yes) { job.done = job.done.filter(d => d.key !== key); }
  else {
    // (printed before others that were to come first: then it is the first)
    if (S.open[0].key !== key) { const l = [...S.order, ...S.left].map(x => x.key).filter(k => k !== key); l.splice(l.indexOf(S.open[0].key), 0, key); job.order = l; }
    const s = S.open.find(s => s.key === key), g = S.by.get(key), all = S.all.flatMap(x => x.full.map(p => ({ p, key: x.key })));
    const parts = g.input.parts.map(q => { const p = (s.parts.find(e => e.id === q.id) || all.find(x => x.p.id === q.id).p); return { id: p.id, part: p.part, name: p.name, form: p.form, body: p.body, qty: q.qty }; });
    // what is of the next step belongs to that one
    const i = S.open.indexOf(s), nx = S.open[i + 1], out = []; for (const p of parts) { const own = s.parts.filter(e => e.id === p.id).reduce((a, e) => a + e.qty, 0), here = Math.min(p.qty, own); if (here) out.push({ ...p, qty: here }); if (p.qty > here) out.push({ ...p, qty: p.qty - here, key: nx ? nx.key : key }); }
    const had = job.done.find(d => d.key === key); if (had) { had.parts.push(...out); had.at = Date.now(); } else job.done.push({ key, title: s.title, at: Date.now(), parts: out });
    if (!K.J) job.state = JSON.parse(J1({ ...G.state }));
  }
  keep(); plan();
}

// ---------------------------------------------------------------- words
const PACE = [[0, 'One plate after another'], [2, '2 plates a day'], [1, '1 plate a day'], [0.3, 'Now and then']];
function dates() { if (!pace() || !S.plan) return new Map(); const d = Steps.days(S.plan.steps, pace()); return new Map(S.plan.steps.map((g, i) => [g.key, d[i]])); }
const day = d => { if (d < 1) return 'today'; if (d < 2) return 'tomorrow'; const t = new Date(); t.setDate(t.getDate() + d); return d < 7 ? `around ${t.toLocaleDateString('en-US', { weekday: 'long' })}` : d < 45 ? `around ${t.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}` : `in ${t.toLocaleDateString('en-US', { month: 'long' })}`; };
const before = (x, s) => { const at = y => { const i = S.order.findIndex(z => z.key === y.key); return i < 0 ? 1e9 : i; }; return x.cab === s.cab && x.key !== s.key && at(x) < at(s); };
const filled = (s, k = s.k) => S.all.some(x => x.kind === 'bins' && x.k === k && before(x, s)), stood = s => S.all.some(x => x.kind === 'frame' && before(x, s));      // are bins for this drawer there, is the cabinet there, when this step comes?
function after(s, i) {
  const c = s.c.v, L = Drawers.list(c), d = L[s.k], rest = S.open.slice(i + 1), there = stood(s), ins = S.all.filter(x => x.kind === 'drawer' && before(x, s)).length, t = [], cab = s.of ? K.J ? `the cabinet “${s.of}”` : s.of : 'the cabinet', light = 'With one drawer in it the cabinet is still light. Hold it when you pull out a heavy drawer.';
  if (s.kind === 'bins') {
    const own = S.all.some(x => x.kind === 'drawer' && x.k === s.k && before(x, s)), what = s.lots < 2 ? 'the' : s.no === 1 ? 'the first' : s.no < s.lots ? 'more' : 'all';
    t.push(`After this, ${what} things for ${s.word ? `“${s.word}”` : cap(s.where)} have a place.`); if (!own) t.push('The bins can stand on the table or in any Gridfinity drawer until their drawer is there.');
    if (!there && !own && s.no === 1) t.push('Settle how wide and deep the cabinet gets before you print its first drawer. The bins do not depend on it.');
  }
  if (s.kind === 'drawer' && !there) {
    t.push(`After this, the drawer stands on the table as a tray${filled(s) ? ' and holds its bins' : ''}. Later it goes into the cabinet with everything in it.`);
    if (d.made === 'body_front') t.push('On the table it leans back a little. That is all right.');
    t.push('You can still change its height in the design, but only before you print it. The same goes for the width and depth of the cabinet.');
  }
  if (s.kind === 'drawer' && there) {
    t.push(`After this, you can use ${s.word ? `the drawer for ${s.word}` : cap(s.where)}${filled(s) ? ', with its bins in it' : ''}.`); if (!ins) t.push(light);
    const lid = Steps.lidOf(c, s.k), up = S.all.find(x => x.cab === s.cab && x.kind === 'drawer' && x.k === lid); if (lid >= 0 && (d.type === 'thin' || d.low) && !(up && before(up, s))) t.push('The drawer over it is its lid. Until that one is there, this drawer is open at the top.');
  }
  if (s.kind === 'frame') {
    const p = s.put.length, more = L.length > p;
    if (s.had) t.push('These are the parts of this step that are not printed yet.');
    t.push(`After this, ${cab} stands${p ? `, and the ${p > 1 ? `${p} drawers go` : 'drawer goes'} in with everything in ${p > 1 ? 'them' : 'it'}` : ''}.${more ? ` The ${p ? 'other ' : ''}drawers go in from the front, one by one, whenever they are ready. Nothing has to come apart again.` : ''}`);
    if (more) t.push('Settle the heights of all drawers first: the cabinet is made for them.'); if (p === 1 && more) t.push(light);
    if (s.parts.some(e => e.part === 'floor_base')) t.push('Its base for the floor is part of this step.');
  }
  if (s.keys) t.push('The keys that join the cabinets are part of this step.');
  if (s.kind === 'carry') t.push('After this, you can carry the cabinet.');
  if (s.kind === 'keys') t.push('You need them once there is a second cabinet. Until then you can skip this.');
  if (!rest.length) t.push('Then everything is printed.');
  return t.join(' ');
}
// is there anything to put together in this step?
const builds = s => s.kind !== 'keys' && (s.kind !== 'bins' || S.all.some(x => x.kind === 'drawer' && x.k === s.k && before(x, s)));
const fils = g => Object.entries(g.grams).map(([c, n]) => `<span>${dot(c)}${esc(Filaments.get(c).label)}, ${kilos(n)}</span>`).join('');
const facts = g => g ? nb(`${many(g.plates, 'plate')}, about ${span(g.minutes)}, ${kilos(sum(g.grams))}`) : '';
const partsOf = l => l.map(e => `${esc(e.name)}${e.qty > 1 ? ` ×${e.qty}` : ''}`).join(', ');
function platesOf(s, g) {
  if (!g) return `<p class="note">${partsOf(s.parts)}</p>`;
  const P = g.res.printers.filter(p => p.plates.length), along = new Set(g.along.map(e => e.id)), own = new Set(s.parts.map(e => e.id));
  return P.map(p => `${P.length > 1 ? `<h4>${esc(p.name)}</h4>` : ''}<ol class="sp-plates">${p.plates.map((x, i) => { const extra = x.parts.filter(e => along.has(e.id) && !own.has(e.id));
    return `<li><b>Plate ${x.no}</b> <span class="note">about ${nb(span(x.minutes))}</span><br>${partsOf(x.parts.filter(e => !extra.includes(e)))}${extra.length ? `<br><span class="note">Also here, for the next step: ${partsOf(extra)}. There was room, so that step needs one plate less.</span>` : ''}${x.runsOut ? `<br><span class="note">${esc(PV.runsOut(p, x))}</span>` : ''}${p.hand ? spools(p, i) : (x.before || []).filter(b => b.kind === 'load' && !b.spare && x.no > 1).map(b => `<br><span class="note">Put in ${esc(Filaments.get(b.code).label)} first.</span>`).join('')}</li>`; }).join('')}</ol>`).join('');
}
// a printer that takes one filament: what to have at hand for a plate
const spools = (p, i) => { const f = p.plates[i].fils.map(x => x.code), was = i ? p.plates[i - 1].fils.map(x => x.code) : []; return f.length > 1 ? `<br><span class="note">Have these spools ready: ${esc(list(f.map(c => Filaments.get(c).label)))}. The printer stops for every change of color.</span>` : f[0] === was[was.length - 1] ? '' : `<br><span class="note">Put in ${esc(Filaments.get(f[0]).label)} first.</span>`; };
// the spool that will be empty some time in this step, counted from the first one that is still to print
function runsLow(key) { const n = {}, out = []; for (const g of S.plan.steps) { for (const c in g.grams) { const a = n[c] || 0, b = n[c] = a + g.grams[c] * 1.05; if (g.key === key && Math.floor(a / 950) < Math.floor(b / 950)) out.push(c); } if (g.key === key) break; } return out.length ? `<p class="note">A new spool of ${esc(list(out.map(c => Filaments.get(c).label)))} may run empty in this step. Have another one ready.</p>` : ''; }
function buttons(s, g, big) {
  const P = g ? g.res.printers.filter(p => p.plates.length) : [], no = Host.files === null, busy = K.writing;
  return `<div class="sp-do">${no ? '' : g ? P.map((p, i) => `<button type="button"${big && !i ? ' class="primary"' : ''} data-do="file" data-k="${esc(s.key)}" data-p="${esc(p.id)}">${P.length > 1 ? `Get print file for ${esc(p.name)}` : 'Get print file'}</button>`).join('') : `<button type="button"${big ? ' class="primary"' : ''} disabled>Get print file</button>`}
    ${!builds(s) ? '' : `<button type="button" data-do="how" data-k="${esc(s.key)}">How to put it together</button>`}
    <label class="pv-tickbox"><input type="checkbox" data-do="done" data-k="${esc(s.key)}"${g ? '' : ' disabled'}><span>Printed<span class="sr">: ${esc(s.title)}</span></span></label></div>${g && g.res.unplaced.length ? `<div class="notice calm"><b>Not in this file</b>${g.res.unplaced.map(u => `<p>${esc(u.name)} ×${u.qty}: ${esc(u.why)}.</p>`).join('')}</div>` : ''}<p class="note sp-say" role="status">${esc(said[s.key] || '')}</p>`;
}
const UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>', DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6"/></svg>', CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.500 4.500L19 7"/></svg>';

// ---------------------------------------------------------------- drawing
let el = null;
const doing = () => state === 'making' ? 'Making the parts to see how long they take…' : state === 'planning' ? 'Working out the plates…' : '';
function status() { const p = el && el.querySelector('.sp-busy progress'); if (p) p.value = part01; }
function draw() {
  if (!on) return; const host = K.host; if (!el || el.parentNode !== host) { el = document.createElement('div'); el.className = 'pv bysteps'; el.addEventListener('click', click); el.addEventListener('toggle', e => { if (e.target.dataset.open) open[e.target.dataset.open] = e.target.open; }, true); host.append(el); }
  const had = el.contains(document.activeElement) ? document.activeElement.dataset : null, a = S.open, D = dates(), s = a[0], g = s && S.by && S.plan ? S.by.get(s.key) : null, off = K.printers().filter(p => p.off), total = S.order.length, no = x => S.order.findIndex(y => y.key === x.key) + 1, date = x => D.has(x.key) ? ` Ready ${day(D.get(x.key))}.` : '';
  let h = notes();
  if (error) h += `<p class="notice">${esc(error)}</p>`;
  else if (!s) h += `<section class="sp-next"><h2 tabindex="-1">Everything is printed</h2><p>${S.left.length ? 'Some steps are left out. You find them below.' : 'Enjoy your cabinet.'}</p></section>`;
  else h += `<section class="sp-next" data-key="${esc(s.key)}"><p class="sp-kick">${job.done.length ? 'Next' : 'Start here'}: step ${no(s)} of ${total}${s.of && s.kind !== 'frame' ? `, ${esc(s.of)}` : ''}</p><h2 tabindex="-1">${esc(s.title)}</h2>
    ${g ? `<p class="sp-facts">${facts(g)}.${date(s)}</p><p class="pv-fils">${fils(g)}</p>` : ''}${doing() ? `<div class="sp-busy" role="status"><span>${doing()}</span><progress max="1" value="${part01}"></progress></div>` : ''}
    <p class="sp-then">${esc(after(s, 0))}</p>${g ? runsLow(s.key) : ''}
    ${buttons(s, g, true)}<details data-open="next"${open.next ? ' open' : ''}><summary>What is on ${g && g.plates === 1 ? 'the plate' : 'the plates'}</summary>${platesOf(s, g)}</details>
    ${a.length > 1 && s.kind !== 'frame' ? `<p><button type="button" class="linkish" data-do="later" data-k="${esc(s.key)}">Print another step first</button> <button type="button" class="linkish" data-do="skip" data-k="${esc(s.key)}">Leave this one out</button></p>` : ''}</section>`;
  if (a.length > 1) h += `<section><h3>After that, when you like</h3><p class="note">${why()}</p>${other1()}<ol class="sp-list">${a.slice(1).map((x, j) => { const q = S.plan && S.by.get(x.key), i = j + 1, b = (by, icon, t) => `<button type="button" data-do="move" data-k="${esc(x.key)}" data-by="${by}" aria-label="${t}: ${esc(x.title)}"${Steps.movable(a, i, by) ? '' : ' disabled'}>${icon}</button>`;
    return `<li data-key="${esc(x.key)}"><details data-open="${esc(x.key)}"${open[x.key] ? ' open' : ''}><summary><span class="sp-no">${no(x)}</span><span><b>${esc(x.title)}</b>${x.of && x.kind !== 'frame' ? ` <span class="note">${K.J ? 'in ' : ''}${esc(x.of)}</span>` : ''}<small>${q ? facts(q) + '.' + date(x) : '…'}</small></span></summary><p>${esc(after(x, i))}</p>${buttons(x, q, false)}${platesOf(x, q)}${x.kind === 'frame' ? '' : `<button type="button" class="linkish" data-do="skip" data-k="${esc(x.key)}">Leave this one out</button>`}</details><span class="sp-move">${b(-1, UP, 'Earlier')}${b(1, DOWN, 'Later')}</span></li>`; }).join('')}</ol></section>`;
  if (S.left.length) h += `<section><h3>Left out</h3><ul class="sp-rows">${S.left.map(x => `<li><span>${esc(x.title)}${x.of ? ` <span class="note">${esc(x.of)}</span>` : ''}</span><button type="button" data-do="back" data-k="${esc(x.key)}">Print it after all</button></li>`).join('')}</ul></section>`;
  if (job.done.length) h += `<section><h3>Printed</h3><ul class="sp-rows">${job.done.map(d => { const x = S.all.find(y => y.key === d.key); return `<li><span class="sp-ok">${CHECK}${esc(x ? x.title : d.title)}${x && S.open.some(y => y.key === d.key) && S.made ? '<span class="note"> (some parts of it)</span>' : ''}</span>${x && builds(x) ? `<button type="button" data-do="how" data-k="${esc(d.key)}">How to put it together</button>` : ''}<button type="button" class="linkish" data-do="undo" data-k="${esc(d.key)}">Not printed</button></li>`; }).join('')}</ul></section>`;
  if (s) h += `<section><h3 id="sp-pace">How often do you print?</h3><div class="seg sp-pace" role="group" aria-labelledby="sp-pace">${PACE.map(([v, t]) => `<button type="button" data-do="pace" data-v="${v}" aria-pressed="${v === pace()}">${t}</button>`).join('')}</div>${pace() ? `<p class="note">The dates are only a rough idea. Nothing goes wrong if it takes longer.${K.printers().filter(p => !p.off).length > 1 ? ' Counted for each printer.' : ''}</p>` : ''}</section>`;
  if (S.plan) h += total1(S.plan, a.length) + ways();
  if (off.length) h += `<p class="note">Not used for this: ${esc(list(off.map(p => p.name)))}. <button type="button" class="linkish" data-do="allon">Use every printer</button></p>`;
  if (!saved) h += '<p class="note warn">This browser does not remember what is printed.</p>';
  el.innerHTML = h;
  if (had && had.do) { const q = [...el.querySelectorAll('[data-do]')], b = q.find(b => b.dataset.do === had.do && b.dataset.k === had.k && b.dataset.by === had.by && b.dataset.v === had.v && !b.disabled) || el.querySelector('.sp-next h2'); if (b) b.focus({ preventScroll: true }); }
}
const why = () => S.open.some(s => s.kind === 'frame') && S.open[0].kind !== 'frame' ? 'Bins and a drawer are of use right away, also without the cabinet. So they come first, then the cabinet, then the other drawers from the top down.' : 'The other drawers come from the top down. They can go in one by one in any order, so change it as you like.';
// the other order, one tap away
const other1 = () => { const i = S.open.findIndex(s => s.kind === 'frame'), a = i > 0 && S.open[i].cab === S.open[0].cab, b = job.order.length > 0; return a || b ? `<p>${a ? '<button type="button" data-do="cabinet">Print the cabinet first</button> ' : ''}${b ? '<button type="button" class="linkish" data-do="usual">Back to the usual order</button>' : ''}</p>` : ''; };
const numberOf = c => { const f = Filaments.get(c); return f.brand === undefined ? f.code : f.sku || ''; };      // the maker's own number
function total1(p, n) {
  const have = Object.entries(p.grams).map(([c, g]) => `<li>${dot(c)}<div>${esc(Filaments.get(c).label)}${numberOf(c) ? ` <small class="note">${esc(numberOf(c))}</small>` : ''}</div><span class="pv-n"><b>${many(Math.max(1, Math.ceil(g * 1.05 / 950)), 'spool')}</b><span class="note">${kilos(g)}</span></span></li>`).join(''), solo = K.printers().filter(p => !p.off), big = Math.max(...solo.map(q => p.steps.reduce((a, g) => a + g.res.printers.find(x => x.id === q.id).plates.length, 0))) > EVERYTHING;
  return `<section><h3>${job.done.length ? 'Everything that is left' : 'All of it'}</h3><p>${nb(`${many(p.plates, 'plate')}, about ${span(p.minutes)} of printing, ${kilos(sum(p.grams))} of filament.`)}</p><ul class="pv-readylist">${have}</ul>${Host.files === null || n < 2 ? '' : big ? `<p class="note">That is too much for one file. Get it step by step.</p>` : `<div class="sp-do">${solo.map(q => `<button type="button" data-do="all" data-p="${esc(q.id)}">Get all steps in one file${solo.length > 1 ? ` for ${esc(q.name)}` : ''}</button>`).join('')}</div>`}<p class="note sp-all" role="status">${esc(said.all || '')}</p><p class="note">Times are estimates, about 15 percent either way.</p></section>`;
}
// the honest comparison with the other ways
function ways() {
  const p = S.plan, o = others[''], f = others.plates, line = x => x ? `${nb(`${many(x.plates, 'plate')}, ${span(x.minutes)}`)}${x.first ? `. ${nb(`First part of use after ${span(x.first)}`)}` : ''}` : 'Working it out…', card = (g, t, x) => `<button type="button" class="card" data-do="aim" data-g="${g}" aria-pressed="false"><span><b>${t}</b><small>${line(x)}</small></span></button>`;
  let say = ''; if (o) { const m = p.minutes - o.minutes, n = p.plates - o.plates, g = sum(p.grams) - o.grams, more = [m > 7 ? `${nb(span(m))} more printing` : '', n > 0 ? many(n, 'more plate') : '', g > 7 ? `${nb(kilos(g))} more filament` : ''].filter(Boolean);
    say = `<p>${more.length ? `One drawer at a time takes ${list(more)} than the quickest way.` : 'One drawer at a time costs no more than the quickest way.'}${S.first && o.first - S.first > 15 ? ` But the first part is of use after ${nb(span(S.first))} of printing instead of ${nb(span(o.first))}.` : ''}</p>`; }
  return `<section><h3>Other ways to print it</h3>${say}<div class="cards pv-goals many" role="group" aria-label="Other ways to print it">${card('', 'Done soonest', o)}${card('plates', 'Fewest plates', f)}</div>${job.done.length && !K.J ? '<p class="note">These plan everything from the start, also what you have printed already.</p>' : ''}</section>`;
}
// what somebody has to know before anything else: the design changed, or there are printed parts from another one
function notes() {
  if (!S.made) return ''; let h = '';
  if (offer) h += `<div class="notice calm"><b>You have parts that fit here.</b><p>${offer.n} of the ${many(offer.of, 'part')} you printed for another design (${esc(list(offer.j.done.map(d => d.title)))}) are the same in this one.</p><div class="sp-do"><button type="button" data-do="use">Use them for this cabinet</button><button type="button" data-do="no">No, start with nothing</button></div></div>`;
  const mark = S.spare.map(p => p.id + p.qty).join() + '|' + (S.tint || []).map(p => p.id).join(), told = job.state && !K.J && J1([job.state.params, job.state.paint]) !== J1([G.state.params, G.state.paint]);
  if (job.done.length && job.ok !== mark && (S.spare.length || (S.tint || []).length || told)) {
    const bad = S.spare, all = job.done.flatMap(d => d.parts), good = all.map(p => ({ ...p, qty: p.qty - bad.filter(q => q.id === p.id).reduce((a, q) => a + q.qty, 0) })).filter(p => p.qty > 0);
    h += `<div class="notice${bad.length ? '' : ' calm'}"><b>The design changed after you printed some parts.</b>${bad.length ? `<p><b>These no longer fit:</b> ${partsOf(merge(bad))}. New ones are in the steps below.</p>` : '<p>Everything you printed still fits.</p>'}${bad.length && good.length ? `<p><b>These still fit:</b> ${partsOf(merge(good))}.</p>` : bad.length ? '<p>None of the printed parts fits the new design.</p>' : ''}${(S.tint || []).length ? `<p>In the old color: ${partsOf(merge(S.tint))}.</p>` : ''}<div class="sp-do"><button type="button" data-do="ok" data-v="${esc(mark)}">OK</button>${job.state && !K.J ? '<button type="button" data-do="old">Back to the design I printed</button>' : ''}${K.J ? '' : '<button type="button" data-do="anew">This is another cabinet</button>'}</div></div>`;
  }
  return h;
}
const merge = l => { const m = new Map(); for (const p of l) m.set(p.name, { name: p.name, qty: ((m.get(p.name) || {}).qty || 0) + p.qty }); return [...m.values()]; };

// ---------------------------------------------------------------- what buttons do
const act = {
  done(b) { printed(b.dataset.k, true); const t = el.querySelector('.sp-next h2'); if (t) t.focus({ preventScroll: true }); }, undo(b) { printed(b.dataset.k, false); },
  cabinet() { const f = S.open.find(x => x.kind === 'frame'), l = [...S.order, ...S.left].map(x => x.key).filter(k => k !== f.key); l.splice(l.indexOf(S.open[0].key), 0, f.key); job.order = l; keep(); plan(); }, usual() { job.order = []; keep(); plan(); },
  pace(b) { kept.pace = +b.dataset.v; keep(); plan(); }, allon() { K.allOn(); }, aim(b) { K.aim(b.dataset.g); },
  move(b) { const i = S.open.findIndex(s => s.key === b.dataset.k); swap(i, +b.dataset.by); }, later() { swap(0, 1); },
  skip(b) { job.skip = [...new Set([...job.skip, b.dataset.k])]; keep(); plan(); }, back(b) { job.skip = job.skip.filter(k => k !== b.dataset.k); keep(); plan(); },
  file(b) { file(b.dataset.k, b.dataset.p); }, all(b) { file('all', b.dataset.p); }, how(b) { how(b.dataset.k); },
  ok(b) { job.ok = b.dataset.v; keep(); draw(); }, old() { stay = true; try { G.open({ ...job.state, name: G.state.name }); } finally { stay = false; } },
  anew() { const s = job.sign; job.sign = ''; keep(); job = fresh(newId()); job.sign = s; keep(); show(); },
  use() { job.done = JSON.parse(J1(offer.j.done)); job.state = offer.j.state; offer = null; keep(); plan(); }, no() { job.no = [...(job.no || []), offer.j.id]; offer = null; keep(); draw(); },
};
function swap(i, by) {
  if (!Steps.movable(S.open, i, by)) return; const a = S.open[i].key, b = S.open[i + by].key, l = [...S.order, ...S.left].map(s => s.key), x = l.indexOf(a), y = l.indexOf(b); l.splice(x, 1); l.splice(y, 0, a); job.order = l; keep(); plan();
}
function click(e) { const b = e.target.closest('[data-do]'); if (b && !b.disabled && act[b.dataset.do]) act[b.dataset.do](b); }

// ---------------------------------------------------------------- the print files
async function file(key, printer) {
  const slot = key === 'all' ? 'all' : key, say = t => { said[slot] = t; if (!on) return; draw(); const p = el.querySelector(key === 'all' ? '.sp-all' : `[data-key="${CSS.escape(key)}"] .sp-say`); if (p) p.scrollIntoView({ block: 'nearest' }); }; if (K.writing) { say('One file at a time. Try again in a moment.'); return; }
  const P = S.plan, steps = (key === 'all' ? P.steps : [S.by.get(key)]).filter(g => g.res.printers.find(p => p.id === printer).plates.length), at = k => S.open.find(s => s.key === k), no = k => S.order.findIndex(s => s.key === k) + 1, p = K.printers().find(q => q.id === printer);
  if (!steps.length) { say(`${p.name} has nothing to print here.`); return; }
  K.writing = true;
  try {
    if (!await G.savable(say)) { say('This device cannot save files.'); return; }
    const full = new Map(S.all.flatMap(s => s.full.map(x => [x.id, x]))), pad = n => String(n).padStart(S.order.length > 9 ? 2 : 1, '0');
    const F = steps.map(g => Planner.file(g.input, g.res, printer)), job1 = Steps.join(F, steps.map(g => `Step ${no(g.key)}: ${at(g.key).title}`)), uses = job1.use.map(([n, i]) => full.get(steps[n].input.parts[i].id));
    // parts whose meshes are not kept any more are made again
    const need = new Map(); for (const u of uses) { const k = keyOf(u.from.c, u.from.e); if (!K.meshes.has(k)) need.set(k, u); } const M = new Map(uses.map(u => { const k = keyOf(u.from.c, u.from.e); return [k, K.meshes.get(k)]; })); let n = 0;
    for (const [k, u] of need) { say(`Making the parts: ${++n} of ${need.size}`); const m = await G.makeParts([entry(u.from.c, u.from.e)], {}, () => {}, () => false, u.from.c.st); M.set(k, m.meshes[0]); K.stow(k, m.meshes[0]); }
    say('Making the file…'); await sleep(30);
    const hw = steps.some(g => ['carry', 'frame'].includes(at(g.key).kind)) || key === 'all' ? [...new Set(uses.flatMap(u => u.part === 'carry_handle' ? hardware.get(u.from.c.base) || [] : []))] : [], title = K.J ? K.J.job.name : G.state.name || 'GridfiniDrawer';
    const { L, bytes, ext, type, open: next } = await G.write3mf(uses.map((u, i) => ({ ...entry(u.from.c, u.from.e), qty: job1.qty[i] })), uses.map(u => M.get(keyOf(u.from.c, u.from.e))), p.bed, { hardware: hw, job: job1, stream: job1.plates.length > 12, title, description: key === 'all' ? `All steps of the print plan, in order.` : `Step ${no(key)} of ${S.order.length}: ${at(key).title}.` });
    const s = key === 'all' ? null : at(key), own = K.J ? G.fileName(K.J.job.name) || 'cabinets' : G.designName(), name = `${own}_${s ? `step_${pad(no(key))}_${s.of ? (G.fileName(s.of) || s.cab) + (s.kind === 'frame' && !K.J ? '' : '_' + s.file) : s.file}` : 'all_steps'}${K.printers().length > 1 ? '_' + (G.fileName(p.name) || 'printer') : ''}${ext}`;
    await Host.files.save({ filename: name, data: new Blob([bytes], { type }) });
    K.writing = false; say(`Saved ${name} with ${many(L.plates.length, 'plate')}. ${next.replace(/\.$/, '')}.${L.tip ? ' ' + L.tip : ''}`);
  } catch (e) { root.console.error(e); K.writing = false; say('The file could not be saved. Try again.'); }
  finally { K.writing = false; }
}

// ---------------------------------------------------------------- the instructions for one step
// a design as instructions.js asks for it: the one on the page, or a cabinet of the arrangement
function gfdOf(c) {
  if (!K.J) return G; const value = G.valueOf(c.st), plan = () => Plater.partsPlan(c.v, { paint: c.st.paint, bed: c.bed });
  return { params: G.params, value, state: c.st, drawers: () => Drawers.list(value), planAll: plan, labelWords: () => G.labelWords(value), closedSize: () => G.closedSize(value),
    filaments: l => [...new Set(l.flatMap(e => [[e.part, e.piece], ...(e.subs || []).map(s => [s.part, e.piece])]).map(([p, q]) => { const o = Paint.ofPart(p, q); return Paint.filament(c.st.paint, o.k, o.what, c.bed); }))].map(x => Filaments.get(x)) };
}
const onFloor = (c, over) => { const st = { ...c.st, params: { ...c.st.params, ...over } }; return { ...c, st, v: K.valuesOf(st, {}) }; };
function how(key) {
  const s = S.all.find(x => x.key === key), what = Steps.howto(S.order, s, Drawers.list(s.c.v));
  root.InstructionsView.open({ title: s.title, file: s.file, link: K.J ? '' : root.Designs.stepsLink(), design: () => { const g = gfdOf(s.floor ? onFloor(s.c, s.floor) : s.c), d = Instructions.design(g), o = Instructions.only(d, what); return { ...o, filaments: g.filaments(what.parts) }; } });
}

function close() { if (!on) return; on = false; turn++; if (making) Engine.stop(); if (el) el.remove(); el = null; }
Host.filesKnown.then(() => { if (on) draw(); });
root.StepPlan = { show, close, get codes() { return S && S.made ? [...new Set(S.all.flatMap(s => s.full.flatMap(p => [p.body, ...p.subs.map(x => x.fil)])))] : []; }, get state() { return { on, state, S, job, kept, others }; } };
})(window);
