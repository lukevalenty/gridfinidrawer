// The plan for the print view (printroom.js): what the steps, the record of what is printed and the person's hours make of DayPlan, and its answer in the words of that view.
//   PrintDay.make({ goal, when, now, pins, running: [{ rec, plate, printer, start }], spools: Spools.plan(...) }) -> day, or null while the first one is being worked out. It asks a worker and says
//     PrintDay.heard() when there is a better answer, so call it again then. The same question gives the same answer without work, and a plan only changes where it has to (DayPlan: from)
//   day { plates: [plate], trips: [{ from, day, part, uids, take }], ready: [{ step, title, kind, at, uids }], end, trouble: [texts], missing: [{ why, parts, fix }], count, final }
//   plate { uid, state: 'plan' | 'pinned' | 'started', rec, no, bed, printer, start, end, minutes, parts, items: [{ id, x, y, rot, step }], fils, codes, grams, for: [{ step, parts }], load: [{ code, from, place, fresh, left, spare }], takeOut: [{ code, place }], why, trip }
//   PrintDay.spots(day, W) -> { items: { uid: [spot] }, done: [spot] }: where in the cabinets (PlatePics.cabinets) each part goes. spot { ci, k, sel, test(piece id) }
// pins: { uid: { pr, at, plate } }: moved by hand. Times: minutes since 1970 (printsched.js); DayPlan counts from 2024.
'use strict';
{
const K = PrintPlan.kit, P = PrintSched, S = () => StepPlan.state.S, STORE = 'gfd-day-v1', J1 = JSON.stringify;
let worker = null, serial = 0, asked = '', answer = null, job = null, project = '', question = null;      // question: what the answer is for, as DayPlan wants it
// the last plan, so that the one after a reload is the same: { project: { at, plates } }
const read = () => { try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (_) { return {}; } };
function stow(r) { const o = read(); o[project] = { at: Date.now(), plates: r.plates.filter(x => x.state !== 'started').map(x => ({ id: x.id, printer: x.printer, start: x.start, end: x.end, minutes: x.minutes, state: x.state, parts: x.parts, items: x.items, tower: x.tower, turn: x.turn, key: x.key })), sign: r.sign, settled: r.settled }; const l = Object.entries(o).sort((a, b) => b[1].at - a[1].at).slice(0, 8); window.gfd.store(STORE, J1(Object.fromEntries(l))); }
function input(o) {
  const s = S(), parts = new Map(), steps = [], printed = [], there = [];      // there: what is printed or printing already for each step, as the record has it (printed.js)
  for (const x of s.order) {
    const need = new Map(), left = new Map(); for (const p of x.full) { need.set(p.id, (need.get(p.id) || 0) + p.qty); if (!parts.has(p.id)) parts.set(p.id, { id: p.id, name: p.name, qty: p.qty, w: p.w, d: p.d, solid: p.solid, body: p.body, subs: p.subs, feetIn: p.feetIn, feat: p.feat, tri: p.tri }); } for (const p of x.parts) left.set(p.id, (left.get(p.id) || 0) + p.qty);
    steps.push({ key: x.key, kind: x.kind, cab: x.cab, title: x.title, parts: [...need].map(([id, qty]) => ({ id, qty })) }); for (const [id, n] of need) { const q = n - (left.get(id) || 0); if (q > 0) there.push({ id, qty: q, step: x.key }); }
  }
  // A part that is printing counts once: for the step it is for, or, when that is gone (its cabinet was taken out), for the one it counts for now. What counts for none is no help to the plan
  const going = o.running.map(() => new Map()), rows = o.running.flatMap((r, i) => ((r.plate.for || []).length ? r.plate.for : [{ step: '', parts: r.plate.parts || [] }]).flatMap(f => f.parts.map(e => ({ i, id: e.id, qty: e.qty, step: f.step }))));
  for (const own of [true, false]) for (const e of rows) for (const t of there) if (e.qty > 0 && t.qty > 0 && t.id === e.id && (!own || t.step === e.step)) { const q = Math.min(e.qty, t.qty), m = going[e.i]; e.qty -= q; t.qty -= q; (m.get(t.step) || m.set(t.step, []).get(t.step)).push({ id: e.id, qty: q }); }
  printed.push(...there.filter(t => t.qty > 0)); const forNow = i => going[i].size ? [...going[i]].map(([step, parts]) => ({ step, parts })) : [{ step: '', parts: [] }];
  const codes = [...new Set([...parts.values()].flatMap(p => [p.body, ...p.subs.map(x => x.fil)]))], base = K.input([...parts.values()]), without = base.printers.flatMap(p => K.barred(p.id, codes).map(code => ({ printer: p.id, code }))), wrong = base.printers.filter(p => !p.off && (K.unitOf(p.id).nozzle || K.NOZZLE) !== K.NOZZLE);
  const printers = base.printers.map(p => { const x = o.spools.at[p.id] || { codes: [], gone: [] }, l = Array.from({ length: p.places + 1 }, (_, i) => x.codes[i] || null); return { ...p, off: p.off || wrong.includes(p), loaded: l, gone: l.map((c, i) => c ? x.gone[i] || 0 : 0) }; });
  // plates in a file follow one another in their order, without times. One that is moved by hand among them takes its place in that order
  const row = new Set(Object.values(o.pins).filter(p => p.file).map(p => p.pr));
  // (several whose time has passed all come now: then still one after the other as planned)
  const keep = [...o.running.map((r, i) => ({ ...r.plate, counted: r.counted, for: forNow(i), id: r.rec, printer: r.printer, state: 'started', start: r.start - P.SINCE })), ...Object.entries(o.pins).sort(([, a], [, b]) => a.at - b.at || a.plate.no - b.plate.no).map(([id, p]) => ({ ...p.plate, id, printer: p.pr, state: row.has(p.pr) ? 'file' : 'pinned', start: Math.max(o.now, p.at) - P.SINCE, asked: p.n || 0 })).sort((a, b) => a.start - b.start || b.asked - a.asked)];
  return { when: P.plan(o.when), goal: o.goal, parts: [...parts.values()], steps, printers, spools: base.spools, opened: o.spools.shelf, empty: o.spools.empty, added: {}, look: {}, without, printed, keep };
}
function take(r, final) { answer = { r, final }; if (final) stow(r); if (PrintDay.heard) PrintDay.heard(); }
function ask(q, from) {
  const id = ++serial; if (job && job.stop) job.stop();
  try {
    if (!worker) { worker = new Worker(document.querySelector('script[src*="planner.js"]').src); worker.onmessage = ({ data: m }) => { if (m.id !== serial) return; if (m.error) { console.error(m.error); answer = { error: true }; if (PrintDay.heard) PrintDay.heard(); } else if (m.done) take(m.done, true); else if (m.first && !from) take(m.first, false); }; worker.onerror = e => { console.error(e.message || 'the planner did not start'); worker = 'none'; here(id, q, from); }; }
    if (worker !== 'none') { worker.postMessage({ id, kind: 'day', input: q, from }); job = { stop: () => worker !== 'none' && worker.postMessage({ stop: id }) }; return; }
  } catch (e) { worker = 'none'; }
  here(id, q, from);
}
// (no worker: in the page, in small steps)
function here(id, q, from) { const s = DayPlan.search(q, { from }); let first = !from; job = null; const go = () => { if (id !== serial) return; try { if (s.step(12)) { take(s.result(), true); return; } if (first) { first = false; take(s.result(), false); } } catch (e) { console.error(e); answer = { error: true }; if (PrintDay.heard) PrintDay.heard(); return; } setTimeout(go, 0); }; go(); }
// DayPlan takes plates in a file in the order they had in the plan before (turn): one that was moved by hand gets its new place there
function inOrder(from, keep) {
  if (!from || !from.plates) return from; const l = from.plates.map(p => ({ ...p })), by = new Map(); for (const k of keep) if (k.state === 'file') { const p = l.find(x => x.id === k.id); if (p) (by.get(k.printer) || by.set(k.printer, []).get(k.printer)).push(p); }
  l.forEach((p, i) => { if (p.turn === undefined) p.turn = i; }); for (const m of by.values()) { const turns = m.map(p => p.turn).sort((a, b) => a - b); m.forEach((p, i) => { p.turn = turns[i]; }); } return { ...from, plates: l };
}
function make(o) {
  const s = S(); if (!s || !s.made || !s.check) return null; const id = window.Project.now.id; if (id !== project) { project = id; asked = ''; answer = null; }
  const q = input(o), t = Math.ceil(o.now / 5) * 5 - P.SINCE, key = J1({ ...q, keep: q.keep.map(k => [k.id, k.printer, k.state, k.state === 'started' ? k.start : k.asked]) });
  // asked again when something is different, or when the time for a plate has passed
  const late = answer && answer.final && answer.r && answer.r.plates.some(x => x.state !== 'started' && x.start < o.now - P.SINCE - 15); if (key !== asked || late) { asked = key; question = { ...q, now: t }; const from = inOrder(answer && answer.r ? answer.r : read()[id], q.keep); if (from && from.seeded) { from.sign = DayPlan.search({ ...q, now: t }, { from }).X.sign; from.settled = true; } ask({ ...q, now: t }, from && from.plates.length ? from : undefined); if (answer) answer = { ...answer, final: false }; }
  return answer && answer.r ? tell(answer.r, o, answer.final) : answer && answer.error ? { plates: [], trips: [], ready: [], end: o.now, trouble: ['The plan could not be made.'], missing: [], count: 0, final: true } : null;
}
// parts that no printer can print as things are, those with one reason together, and what helps at once. fix: { kind: 'off' | 'nozzle' | 'spool' | 'never' | 'plate', id: printer, code }, a look that needs fewer filaments ({ kind: 'theme' | 'label' ..: planner.js, WAYS }) or null
function missing(r) {
  const by = new Map(); for (const u of r.unplaced) { const f = helps(u.fix && u.fix.change || {}) || (u.way ? { kind: u.way } : null), k = u.why + J1(f); (by.get(k) || by.set(k, { why: u.why, fix: f, parts: [] }).get(k)); const l = by.get(k).parts, same = l.find(e => e.name === u.name); if (same) same.qty += u.qty; else l.push({ name: u.name, qty: u.qty }); } return [...by.values()];
}
function helps(c) {
  const Q = question, nozzle = id => (K.unitOf(id).nozzle || K.NOZZLE) !== K.NOZZLE;
  if (c.printers) { const p = c.printers.find((p, i) => !p.off && Q.printers.some(q => q.id === p.id && q.off)); if (p) return { kind: nozzle(p.id) ? 'nozzle' : 'off', id: p.id }; }
  if (c.spools) { const code = Object.keys(c.spools).find(k => c.spools[k] && !(Q.spools[k] > 0)); if (code) return { kind: 'spool', code }; }
  if (c.without) { const w = Q.without.find(w => !c.without.some(x => x.printer === w.printer && x.code === w.code)); if (w) return { kind: (K.unitOf(w.printer).never || []).includes(w.code) ? 'never' : 'plate', id: w.printer, code: w.code }; }
  return null;
}
function tell(r, o, final) {
  const Q = K.printers(), here = t => t + P.SINCE, taken = new Set(o.taken || []), run = new Map(o.running.map(x => [x.rec, x])); let n = 0;
  const plates = r.plates.filter(x => x.state !== 'started' || run.has(x.id)).map(x => { const q = Q.find(p => p.id === x.printer), k = run.get(x.id); if (!q && !k) return null; const f = k ? k.plate : x;
    return { ...f, uid: x.id, rec: k ? x.id : undefined, state: x.state, printer: x.printer, bed: k ? k.plate.bed : q.bed, start: here(x.start), end: here(x.end), minutes: x.minutes, codes: [...new Set(f.fils.map(c => c.code))], load: k ? [] : x.before.filter(b => b.kind !== 'remove').map(b => ({ code: b.code, from: b.from || null, place: b.place, ...(b.fresh ? { fresh: true } : {}), ...(b.left ? { left: b.left } : {}), ...(b.spare ? { spare: true } : {}) })), takeOut: x.before.filter(b => b.kind === 'remove').map(b => ({ code: b.code, place: b.place })), trip: x.trip, why: x.why }; }).filter(Boolean);
  for (const x of o.running) if (!plates.some(p => p.uid === x.rec)) plates.unshift({ ...x.plate, uid: x.rec, rec: x.rec, state: 'started', printer: x.printer, start: x.start, end: x.start + x.plate.minutes, load: [], takeOut: [] });
  // a plate that has a file keeps its number: it stands in the file
  for (const p of plates) { const k = o.pins[p.uid], no = p.state !== 'started' && k && (k.file || k.held) && k.plate.no; if (no && !taken.has(no)) { p.no = no; p.title = k.plate.title; p.filed = true; } }
  if (plates.some(p => p.filed)) { for (const no of o.filed || []) taken.add(no); for (const p of plates) if (p.filed) taken.add(p.no); }      // (nor is the number of a plate in a file given to another one)
  for (const p of plates) if (p.state !== 'started' && !p.filed) { while (taken.has(++n)); p.no = n; }
  const had = new Set(plates.map(p => p.uid)), trips = o.when.mode === 'none' ? [] : r.trips.map(t => { const from = here(t.at), m = from % P.DAY; return { id: t.id, from, day: P.dayOf(from), part: m < 720 ? 'morning' : m < 1020 ? 'afternoon' : m < 1380 ? 'evening' : 'night', uids: t.start.filter(u => had.has(u)), take: t.take.filter(u => had.has(u)) }; });
  return { plates, trips, ready: r.milestones.filter(m => !m.done && m.at !== null && /^(bins|drawer|frame)$/.test(m.kind)).map(m => ({ ...m, at: here(m.at), uids: m.plates.filter(u => had.has(u)) })).filter(m => m.uids.length), end: here(r.end), trouble: [...new Set([...r.problems.filter(p => p.kind !== 'changed' && !/not used any more/.test(p.text)).map(p => p.text)])], missing: missing(r), count: plates.length, final, raw: r };
}

// ---------------------------------------------------------------- where the parts go
// (parts of a drawer with a sliding cover: the pieces of the picture they are)
const COVERS = { cover_floor: 'drawer_floor', cover_side_left: 'drawer_side_left', cover_side_right: 'drawer_side_right', cover_front: 'drawer_face', cover_handle: 'handles', cover_slats: 'drawer_cover', cover_latch: 'drawer_cover_edge', cover_pin_left: 'front_pin_left', cover_pin_right: 'front_pin_right' };
function spots(day, W) {
  const s = S(), pool = new Map(), used = new Set(), out = { items: {}, done: [] }, ci = place => { const i = W.findIndex(w => w.place === place); return i >= 0 ? i : W.findIndex(w => w.id === String(place).replace(/#\d+$/, '')); };
  for (const x of s.all) for (const p of x.full) {
    const c = ci(x.place), w = W[c], k = x.k >= 0 ? x.k : 0, key = x.key + '|' + p.id, l = pool.get(key) || pool.set(key, []).get(key), kind = p.part === 'labels_plate' ? 'labels' : COVERS[p.part] || p.part; if (!w) continue;
    if (kind === 'bin') { const near = (a, b) => Math.abs(a - b) < 3, ids = [...new Set(w.pieces.filter(y => y.startsWith(`bin ${k} `)).map(y => y.split(' ').pop()))].filter(n => { const b = w.box(w.pieces.find(y => y.startsWith(`bin ${k} `) && y.endsWith(' ' + n))); return !used.has(`${c}/${k}/${n}`) && b && (near(b[0], p.w) && near(b[1], p.d) || near(b[0], p.d) && near(b[1], p.w)); }).slice(0, p.qty); for (const n of ids) { used.add(`${c}/${k}/${n}`); l.push({ ci: c, k, sel: { type: 'bin', id: w.id, k, i: +n }, test: id => id.startsWith(`bin ${k} `) && id.endsWith(' ' + n) }); } }
    else for (let i = 0; i < p.qty; i++) l.push({ ci: c, k, frame: x.k < 0, sel: x.kind === 'base' ? { type: 'base', id: w.id } : x.kind === 'bins' || x.kind === 'drawer' ? { type: 'drawer', id: w.id, k } : { type: 'cab', id: w.id }, test: id => { const [a, d] = id.split(' '); if (/^(floor_base|base_)/.test(kind)) return a === (kind === 'floor_base' ? kind : 'base_feet'); if (/^cabinet_|^feet/.test(a)) return a === kind || kind === 'cabinet_bottom' && a === 'feet'; return (a === kind || a.startsWith(kind + '_') || kind === 'drawer_face' && a === 'pull') && (x.k < 0 || +d === k); } });
  }
  // what is printed takes the first places
  const rest = new Map([...s.order, ...s.left].flatMap(x => x.parts.map(p => [x.key + '|' + p.id, p.qty]))); for (const x of s.all) for (const p of x.full) { const key = x.key + '|' + p.id, l = pool.get(key) || [], go = day.plates.filter(q => q.state === 'started').reduce((a, q) => a + (q.for || []).filter(f => f.step === x.key).reduce((b, f) => b + f.parts.filter(e => e.id === p.id).reduce((c, e) => c + e.qty, 0), 0), 0), n = Math.max(0, p.qty - (rest.get(key) || 0) - go); out.done.push(...l.splice(0, n)); }
  for (const p of day.plates) out.items[p.uid] = p.items.map(i => (pool.get(i.step + '|' + i.id) || []).shift() || null);
  return out;
}
// ---- what if: { goal }, { printers }, { spools }, { when }, { look } instead -> what DayPlan.whatIf says, or null. One after the other, in a worker of its own
let wIf = null, line = [], nIf = 0;
function whatIf(change) {
  const a = answer; if (!a || !a.r || !a.final) return Promise.resolve(null); // (as if no plate had a file yet: a file must not hide a better plan)
  const q = { input: { ...question, keep: question.keep.filter(k => k.state !== 'file') }, res: a.r, change, r: a.r };
  return new Promise(ok => { line.push({ ...q, ok, id: ++nIf }); if (line.length === 1) run(); });
}
function run() {
  const j = line[0]; if (!j) return; const end = v => { line.shift(); j.ok(v); setTimeout(run, 0); }; if (!answer || answer.r !== j.r) { end(null); return; }
  try {
    if (!wIf) { wIf = new Worker(document.querySelector('script[src*="planner.js"]').src); wIf.onerror = e => { console.error(e.message || 'the planner did not start'); wIf = 'none'; const l = line; line = []; l.forEach(x => x.ok(null)); }; }
    if (wIf === 'none') { end(null); return; } wIf.onmessage = ({ data: m }) => { if (m.id !== j.id || m.progress !== undefined) return; if (m.error) console.error(m.error); end(m.done || null); }; wIf.postMessage({ id: j.id, kind: 'whatif', input: j.input, res: j.res, change: j.change });
  } catch (e) { wIf = 'none'; end(null); }
}
// yes to one of them: its plan is the one to go on from
const adopt = plan => { if (plan) { answer = { r: plan, final: true }; asked = ''; } };
// a new plan from the beginning, not from the one before
const fresh = () => { answer = null; asked = ''; const o = read(); delete o[project]; window.gfd.store(STORE, J1(o)); };
// a plan that came from another device: the plates in the order in which they were there (printroom.js holds what is on them)
function seed(l) { project = window.Project.now.id; const o = read(); o[project] = { at: Date.now(), plates: l.map((p, i) => ({ id: p.id, printer: p.printer, start: p.start - P.SINCE, end: p.start - P.SINCE, minutes: 0, state: 'plan', parts: p.parts, items: [], tower: null, turn: i })), seeded: true }; window.gfd.store(STORE, J1(o)); answer = null; asked = ''; }
window.PrintDay = { seed, make, fresh, spots, whatIf, adopt, heard: null, get question() { return question; }, get asked() { return asked; }, get answer() { return answer; } };
}
