// The print plan as days: every plate that is still to print with its printer and its time, the trips to the printers, and when each drawer can be used. printroom.js shows it.
//   PrintDay.make({ goal: 'steps' | 'soon' | 'plates', when, now, pins, first, running: [{ rec, plate, printer, start }], loaded: { printer: [codes] } }) -> day | null (still being worked out)
//   day { plates: [plate], trips, ready: [{ step, title, kind, at, uids }], end, ends, stuck, minutes, count }
//   plate { uid, state: 'plan' | 'started', rec, no, printer, start, end, minutes, parts: [{ id, name, qty }], items: [{ id, x, y, rot, step }], fils: [{ code, place }], codes, grams, for: [{ step, parts }], load: [{ code, from }], trip }
//   PrintDay.spots(day, W) -> { items: { uid: [spot] }, done: [spot] }: where in the cabinets (PlatePics.cabinets) each part goes. spot { ci, k, sel, test(piece id) }
// The times come from printsched.js. All of this is one place, so that another planner with the same answer can take its place (make).
'use strict';
{
const K = PrintPlan.kit, P = PrintSched, S = () => StepPlan.state.S;
// the plates of the goal, in the order of the steps
function source(goal) {
  const s = S(); if (!s || !s.made) return null; if (!s.open.length) return []; if (goal === 'steps') return !s.plan ? null : s.plan.steps.flatMap(g => g.res.printers.flatMap(p => p.plates.map(x => ({ x, pr: p.id, key: g.key }))));
  const o = StepPlan.state.others[goal === 'plates' ? 'plates' : '']; return !o || !o.res ? null : o.res.printers.flatMap(p => p.plates.map(x => ({ x, pr: p.id, key: '' }))).sort((a, b) => a.x.start - b.x.start);
}
function make(o) {
  const src = source(o.goal); if (!src) return null; const s = S(), steps = s.open, at = new Map(steps.map((x, i) => [x.key, i])), left = new Map(steps.map(x => [x.key, new Map()])), Q = K.printers(), used = new Map();
  for (const x of steps) for (const e of x.parts) { const m = left.get(x.key); m.set(e.id, (m.get(e.id) || 0) + e.qty); }
  const plates = src.map(({ x, pr, key }) => {
    const by = new Map(), order = key ? [key, ...steps.map(q => q.key).filter(k => k !== key)] : steps.map(q => q.key), who = [];
    for (const e of x.parts) { let n = e.qty; for (const k of order) { const m = left.get(k), q = Math.min(n, m.get(e.id) || 0); if (!q) continue; m.set(e.id, m.get(e.id) - q); (by.get(k) || by.set(k, []).get(k)).push({ id: e.id, qty: q }); for (let i = 0; i < q; i++) who.push([e.id, k]); if (!(n -= q)) break; } }
    const list = [...by].map(([step, parts]) => ({ step, parts })).sort((a, b) => at.get(a.step) - at.get(b.step)), base = `${key}|${x.parts.map(e => `${e.id}*${e.qty}`).join('+')}`, n = (used.get(base) || 0) + 1; used.set(base, n);
    return { uid: n > 1 ? `${base}#${n}` : base, state: 'plan', printer: pr, bed: Q.find(q => q.id === pr).bed, minutes: x.minutes, parts: x.parts, items: x.items.map(i => { const w = who.findIndex(q => q && q[0] === i.id), k = w < 0 ? '' : who[w][1]; if (w >= 0) who[w] = null; return { ...i, step: k }; }), fils: x.fils, codes: [...new Set(x.fils.map(f => f.code))], grams: x.grams, runsOut: x.runsOut, for: list, step: list.length ? at.get(list[0].step) : 0 };
  });
  const byId = new Map(plates.map(p => [p.uid, p])), run = {}, spools = {}; for (const c of new Set(plates.flatMap(p => p.codes))) spools[c] = Planner.owned(K.me, c); const going = o.running.map(r => { const p = { ...r.plate, uid: r.rec, rec: r.rec, state: 'started', printer: r.printer, start: r.start, end: r.start + r.plate.minutes, load: [] }; run[r.rec] = { pr: r.printer, start: r.start, min: r.plate.minutes, codes: p.codes }; return p; });
  const R = P.schedule({ plates: plates.map(p => ({ uid: p.uid, step: p.step, pr: p.printer, min: p.minutes, codes: p.codes })), printers: Q.map(q => ({ ...q, loaded: o.loaded[q.id] || [] })), spools, when: o.when, now: o.now, run, pins: o.pins, first: o.first, strict: false,
    fits: (x, q) => { const p = byId.get(x.uid); return q.id === p.printer || q.bed === p.bed && q.places >= p.codes.length ? { min: x.min } : null; } });
  for (const e of R.list) { const p = byId.get(e.uid); if (p) Object.assign(p, { printer: e.pr, start: e.start, end: e.end, load: e.load }); }
  const all = [...going, ...plates.filter(p => R.by[p.uid]).sort((a, b) => a.start - b.start || a.end - b.end)], taken = new Set(o.taken || []); let n = 0; for (const p of all) if (p.state === 'plan') { while (taken.has(++n)); p.no = n; }      // (a plate that has a file keeps its number: it is in the name of the file)
  const trips = P.trips(R.list, o.when, o.now); trips.forEach((t, i) => { t.id = i; for (const u of t.uids) if (byId.has(u)) byId.get(u).trip = i; });
  // a step can be used when somebody has taken its last plate out
  const ready = steps.filter(x => /^(bins|drawer|frame)$/.test(x.kind)).map(x => { const u = all.filter(p => (p.for || []).some(f => f.step === x.key)); return { step: x.key, title: x.title, kind: x.kind, uids: u.map(p => p.uid), at: P.next(o.when, Math.max(...u.map(p => p.end))) }; }).filter(m => m.uids.length);
  return { plates: all, trips, ready, end: R.end, ends: R.ends, stuck: R.stuck.map(u => byId.get(u)).filter(Boolean), minutes: all.reduce((a, p) => a + p.minutes, 0), count: all.length };
}

// ---------------------------------------------------------------- where the parts go
function spots(day, W) {
  const s = S(), pool = new Map(), used = new Set(), out = { items: {}, done: [] }, ci = place => { const i = W.findIndex(w => w.place === place); return i >= 0 ? i : W.findIndex(w => w.id === String(place).replace(/#\d+$/, '')); };
  for (const x of s.all) for (const p of x.full) {
    const c = ci(x.place), w = W[c], k = x.k >= 0 ? x.k : 0, key = x.key + '|' + p.id, l = pool.get(key) || pool.set(key, []).get(key), kind = p.part === 'labels_plate' ? 'labels' : p.part; if (!w) continue;
    if (kind === 'bin') { const near = (a, b) => Math.abs(a - b) < 3, ids = [...new Set(w.pieces.filter(y => y.startsWith(`bin ${k} `)).map(y => y.split(' ').pop()))].filter(n => { const b = w.box(w.pieces.find(y => y.startsWith(`bin ${k} `) && y.endsWith(' ' + n))); return !used.has(`${c}/${k}/${n}`) && b && (near(b[0], p.w) && near(b[1], p.d) || near(b[0], p.d) && near(b[1], p.w)); }).slice(0, p.qty); for (const n of ids) { used.add(`${c}/${k}/${n}`); l.push({ ci: c, k, sel: { type: 'bin', id: w.id, k, i: +n }, test: id => id.startsWith(`bin ${k} `) && id.endsWith(' ' + n) }); } }
    else for (let i = 0; i < p.qty; i++) l.push({ ci: c, k, frame: x.kind === 'frame', sel: x.kind === 'bins' || x.kind === 'drawer' ? { type: 'drawer', id: w.id, k } : { type: 'cab', id: w.id }, test: id => { const [a, d] = id.split(' '); if (/^cabinet_|^feet/.test(a)) return a === kind || kind === 'cabinet_bottom' && a === 'feet'; return (a === kind || a.startsWith(kind + '_')) && (x.k < 0 || +d === k); } });
  }
  // what is printed takes the first places
  const rest = new Map([...s.order, ...s.left].flatMap(x => x.parts.map(p => [x.key + '|' + p.id, p.qty]))); for (const x of s.all) for (const p of x.full) { const key = x.key + '|' + p.id, l = pool.get(key) || [], go = day.plates.filter(q => q.state === 'started').reduce((a, q) => a + (q.for || []).filter(f => f.step === x.key).reduce((b, f) => b + f.parts.filter(e => e.id === p.id).reduce((c, e) => c + e.qty, 0), 0), 0), n = Math.max(0, p.qty - (rest.get(key) || 0) - go); out.done.push(...l.splice(0, n)); }
  for (const p of day.plates) out.items[p.uid] = p.items.map(i => (pool.get(i.step + '|' + i.id) || []).shift() || null);
  return out;
}
window.PrintDay = { make, spots };
}
