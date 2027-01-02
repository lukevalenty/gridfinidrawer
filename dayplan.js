// DayPlan: which plates to print, on which printer, and when, for people who are not always there to change plates. Fewer, fuller plates: a plate lasts about as long as nobody is there anyway.
//   DayPlan.plan(input, { from })          the whole plan, blocking.   DayPlan.search(input, { from }) -> { step(ms), progress, version, result() }: a first plan at once, then better ones
//   DayPlan.whatIf(input, res, change)     what another printer, spool or time would do.   DayPlan.trade(input, res): the same with plates of its own for every step
//   DayPlan.there, next, windows, minutes, date      when somebody is there
// Input and result: at the end of this comment. The packing, the spools and the times are planner.js (T.day in there): a step is what a cabinet of a set is there, so its end is a milestone.
// All times are minutes on the person's own clock since Monday 2024-01-01 0:00; inside a plan they count from input.now. The same input always gives the same plan.
//
// WHAT A PLAN COSTS, in minutes (COST): an hour until everything is there costs an hour; so does, by its share, an hour until each step is ready, the earlier ones more; the first thing that is of use counts extra, and so does the first drawer.
// A walk to the printers, a plate and a spool to move cost minutes too, and a long plate what it loses on average when it fails. So a plate gets parts of later steps as long as the first useful thing is not much later by it.
//   input   { now, when, goal, parts, steps: [{ key, kind, title, parts: [{ id, qty }] }], printers, spools, opened, empty (spools.js), added, look, printed: [{ id, qty, step, at }], keep: [plates with state 'started' | 'file' | 'pinned'], most }
//   result  { plates, trips, milestones, first, end, stats, changed, problems, unplaced, notes, printers, spools, input }
// A plain script: a global `DayPlan` in the page and in the worker planner.js, module.exports in node.
(function (root) {
'use strict';
const WEEK = 10080, DAY = 1440, EPOCH = Date.UTC(2024, 0, 1);
const MOST = 960;                                  // no plate longer than this (16 h) unless one part needs it: a failure costs the whole plate, and one spool holds about this much
const COST = {
  steps: { end: 1, steps: 0.8, first: 1.2, drawer: 0.6, trip: 30, plate: 40, night: 150 },
  soon: { end: 1, steps: 0.05, first: 0, drawer: 0, trip: 8, plate: 6, night: 40 },
  plates: { end: 0.25, steps: 0.1, first: 0.05, drawer: 0, trip: 60, plate: 240, night: 150 },
};
const FAIL = 0.0025;                               // chance per hour that a plate fails: on average half of what is on it is lost
// What the changes of color of a plate cost on this printer, besides that the plate takes longer: minutes for each minute, for each gram purged or in the tower, and for each change, one more thing that can go wrong.
// (r.feet: minutes for the rubber feet of a floor base that stand in it. They count once, as the time of the plate, not again as something to avoid: else they get a plate and a walk of their own for 40 minutes)
const COLOR = { min: 3, gram: 6, change: 0.02 }, paint = r => r.changes ? COLOR.min * (r.color.min - (r.feet || 0)) + COLOR.gram * r.color.grams + COLOR.change * r.changes : 0;
const AFTER = 120, LATE = 5000;                    // filling plates and saving changes of color may hold up the first useful thing by so many minutes, not more: what a plan costs that does it anyway
const TOGETHER = 45;                               // what can be done within this time is one walk to the printers
// A plan somebody has seen stays. [a plate that is not as it was must save this many minutes, a plan that is not the earlier one this many in all]: with other printers, spools or times; when a plate failed or it got late.
// When all goes as planned nothing is changed at all.
const OTHER = [15, 120], UPSET = [60, 300], SHIFT = 60;
const useful = k => k === 'bins' || k === 'drawer';
const P$ = () => root.Planner, now$ = () => typeof performance !== 'undefined' ? performance.now() : Date.now();

// ---------------------------------------------------------------- the clock, and when somebody is there
const minutes = d => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()) - EPOCH) / 6e4);
const date = t => { const u = new Date(EPOCH + t * 6e4); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), u.getUTCHours(), u.getUTCMinutes()); };
function windows(when, day) {
  const d = (day % 7 + 7) % 7;
  if (when === 'ends') return d < 5 ? [[420, 540], [1020, 1320]] : [[480, 1320]];
  if (when === 'once') return [[1080, 1120]];
  if (when && Number.isFinite(when.once)) return [[when.once, Math.min(1439, when.once + 40)]];
  if (when && Array.isArray(when.days)) return (when.days[d] || []).filter(w => w[1] >= w[0]);
  return [[0, DAY]];
}
const clocks = new Map();
// for every minute of the week: how long until somebody is there, and how long that person stays
function clock(when) {
  const key = JSON.stringify(when || 'any'); if (clocks.has(key)) return clocks.get(key);
  const here = new Uint8Array(WEEK), wait = new Int32Array(WEEK), stay = new Int32Array(WEEK); let any = false;
  for (let d = 0; d < 7; d++) for (const [a, b] of windows(when, d)) for (let m = Math.max(0, a); m <= Math.min(b, DAY - 1); m++) { here[d * DAY + m] = 1; any = true; }
  if (!any) here.fill(1);                          // (nobody ever there: as if there were no schedule)
  const all = here.every(Boolean); let w = WEEK, s = 0;
  for (let i = 2 * WEEK - 1; i >= 0; i--) { const k = i % WEEK; w = here[k] ? 0 : w + 1; s = here[k] ? Math.min(WEEK, s + 1) : 0; wait[k] = w; stay[k] = Math.max(0, s - 1); }
  // the longest time from the beginning of one visit to the next one's: a plate that lasts longer keeps the printer waiting a second time
  let span = 0, first = -1, last = -1; if (!all) { for (let k = 0; k < WEEK; k++) if (here[k] && !here[(k + WEEK - 1) % WEEK]) { if (first < 0) first = k; else span = Math.max(span, k - last); last = k; } span = Math.max(span, first + WEEK - last); }
  const c = { here, wait, stay, all, span: all ? Infinity : span, long: all ? WEEK : Math.max(...stay) }; clocks.set(key, c); return c;
}
const mod = t => (t % WEEK + WEEK) % WEEK, there = (when, t) => !!clock(when).here[mod(Math.floor(t))], next = (when, t) => Math.ceil(t) + clock(when).wait[mod(Math.ceil(t))];

// ---------------------------------------------------------------- the task
const tally = l => { const o = {}; for (const e of l) o[e.id] = (o[e.id] || 0) + e.qty; return o; };
function prepare(input, opts = {}) {
  const now = input.now | 0, C = clock(input.when), goal = COST[input.goal] ? input.goal : 'steps', W = { ...COST[goal] }, known = new Map(input.parts.map(p => [p.id, p])), problems = [];
  const need = input.steps.map(s => tally(s.parts.filter(e => known.has(e.id)))), ready = input.steps.map(() => 0), by = new Map(input.steps.map((s, i) => [s.key, i]));      // ready: when what is printed or printing already is there
  // takes parts off what is needed: for the step they were printed for, else for the first one that needs them. Returns what nobody needs
  const take = (id, qty, step, at) => { for (const j of [by.get(step), ...need.keys()]) if (j !== undefined && qty > 0 && need[j][id]) { const q = Math.min(qty, need[j][id]); need[j][id] -= q; qty -= q; if (at > ready[j]) ready[j] = at; } return qty; };
  const goneStep = new Map(); for (const own of [true, false]) for (const e of input.printed || []) { if (own !== by.has(e.step)) continue; take(e.id, e.qty, e.step, Math.min(e.at || 0, now)); }
  const did = input.steps.map((s, j) => !Object.values(need[j]).some(Boolean));
  const keep = (input.keep || []).filter(k => k && k.printer), at = id => input.printers.findIndex(p => p.id === id), started = [], locked = [];
  const rows = k => k.for && k.for.length ? k.for.flatMap(f => f.parts.map(e => ({ ...e, step: f.step }))) : k.parts.map(e => ({ ...e, step: undefined }));
  for (const k of keep) if (k.state === 'started') { const end = Math.max(Math.ceil(k.end === undefined ? k.start + k.minutes : k.end), now); started.push({ ...k, start: k.start, end, late: end === now }); for (const e of rows(k)) take(e.id, e.qty, e.step, end + C.wait[mod(end)]); }
  // what sits in a printer that is printing: the spools of that plate. What it takes of them is gone already. counted: p.loaded and p.gone say all that (spools.js): a place whose spool it used up is empty.
  // Else it is reckoned here. When it takes more than is on one, that one is used up and the next goes on: another one in this printer, else one from the shelf or a new one, in the same place (as Spools.start does it)
  const empty = { ...input.empty }, opened = (input.opened || []).slice(), NONE = 3;
  const printers = input.printers.map(p => {
    const s = started.find(k => k.printer === p.id); if (!s) return p; const l = Array.from({ length: p.places + 1 }, (_, i) => (p.loaded || [])[i] || null), g = l.map((c, i) => (p.gone || [])[i] || 0);
    for (const f of s.counted ? [] : s.fils || []) {
      const c = f.code; let i = f.place - 1; if (!(i >= 0 && i < l.length)) continue; if (l[i] !== c) { l[i] = c; g[i] = 0; }
      const cap = P$().full(c); g[i] += ((s.grams || {})[c] || 0) * 1.05;
      for (let n = 0; n < 20 && g[i] > cap + NONE; n++) {
        const more = g[i] - cap; let k = l.findIndex((x, k) => k !== i && x === c && cap - g[k] >= NONE); empty[c] = (empty[c] || 0) + 1; l[i] = null; g[i] = 0;
        if (k < 0) { const o = opened.findIndex(x => x.code === c && cap - x.gone >= NONE); k = i; l[k] = c; g[k] = o < 0 ? 0 : opened.splice(o, 1)[0].gone; }
        g[k] += more; i = k;
      }
    }
    return { ...p, loaded: l, gone: g };
  });
  const sum = {}; for (const n of need) for (const id in n) sum[id] = (sum[id] || 0) + n[id];
  const open = input.steps.map((s, j) => j).filter(j => Object.values(need[j]).some(Boolean)), clean = o => Object.fromEntries(Object.entries(o).filter(e => e[1] > 0));
  const job = { parts: input.parts.filter(p => sum[p.id]).map(p => ({ ...p, qty: sum[p.id] })), sets: open.map(j => ({ name: input.steps[j].title || '', need: clean(need[j]) })), cabinets: 1, printers, spools: input.spools || {}, opened, empty, added: input.added || {}, fixed: input.fixed || [], without: input.without || [], look: input.look || {}, awake: null, start: 0, goal: '' };
  const { content, onPrinter } = P$()._, T = P$()._.prepare(job), nS = open.length, w0 = mod(now), kinds = open.map(j => input.steps[j].kind), f1 = input.steps.findIndex((s, j) => useful(s.kind) && did[j]) >= 0 ? -1 : kinds.findIndex(useful), f2 = input.steps.findIndex((s, j) => s.kind === 'drawer' && did[j]) >= 0 ? -1 : kinds.indexOf('drawer'), late = open.map(j => ready[j] ? Math.max(0, ready[j] - now) : 0);
  const share = Float64Array.from({ length: nS }, (_, j) => W.steps * 2 * (nS - j) / (nS * (nS + 1))), quiet = !!(C.all && (input.when === 'any' || !input.when)), nP = T.P.length, most = Math.min(Number.isFinite(input.most) ? input.most : MOST, C.span), lastOf = new Float64Array(nP), moments = [];
  // The shims of a floor base belong on its plate when there is room: a small thing, so it is worth no other plate and no other walk. Its rubber feet too, on a printer where they may stand in it (planner.js: onPrinter). ofBase: [shims or feet, the base]
  const ofBase = open.filter(j => input.steps[j].kind === 'base').flatMap(j => { const l = Object.keys(need[j]).map(id => T.parts.findIndex(p => p.id === id)).filter(i => i >= 0), ring = l.find(i => /^floor_base/.test(T.parts[i].id)); return ring === undefined ? [] : l.filter(i => i !== ring).map(i => [i, ring]); }), AWAY = ofBase.filter(([i]) => /^base_shim/.test(T.parts[i].id)).map(x => [...x, 15]);
  const nextT = t => { t = Math.ceil(t); return t + C.wait[(t + w0) % WEEK]; };
  const D = T.day = {
    most, stay: 0, colors: opts.colors !== false, limit: Infinity, first: 0, only: false, busy: started.map(k => ({ p: at(k.printer), end: k.end - now, uses: [] })).filter(b => b.p >= 0), next: nextT,
    // the first moment from t on at which a plate can start, when a person needs `need` minutes before it
    start(t, need) { const n = Math.min(need, C.long); let m = Math.max(0, t - n); for (let i = 0; i < 60; i++) { m = nextT(m); const s = C.stay[(m + w0) % WEEK]; if (s >= n) return m + n; m += s + 1; } return m + n; },
    cost(list, go, ends, done) {
      if (D.only) return D.first = nextT(done[f1]) || 1e6;
      let c = 0, last = 0, h = 0, trips = 0; moments.length = 0; for (let p = 0; p < nP; p++) lastOf[p] = -1; for (const b of D.busy) lastOf[b.p] = b.end;
      for (let n = 0; n < list.length; n++) { const p = list[n].p, e = ends[n], r = onPrinter(T, list[n].c, p); if (D.colors) c += paint(r); moments.push(go[n]); if (e > lastOf[p]) lastOf[p] = e; h += (r.min / 60) * (r.min / 60); if (list[n].want !== undefined) { const off = go[n] - list[n].want; if (off > 60) c += off * 20; } for (const [a, b, v] of AWAY) { let s = 0, r = false; for (const [i, q] of list[n].c.list) { if (i === a) s = q; if (i === b) r = true; } if (!r) c += v * s; } }
      for (let p = 0; p < nP; p++) if (lastOf[p] >= 0) { const o = nextT(lastOf[p]); moments.push(o); if (o > last) last = o; }
      moments.sort((a, b) => a - b); let from = -1e9; for (const m of moments) if (m > from + TOGETHER) { from = m; trips++; c += W.trip; if (quiet) { const x = (m + now) % DAY; if (x < 390 || x > 1380) c += W.night; } }
      c += W.end * last + W.plate * list.length + FAIL * 30 * h;
      for (let j = 0; j < nS; j++) { const a = Math.max(nextT(done[j]), late[j]); c += share[j] * a; if (j === f1) { D.first = a; c += W.first * a; if (a > D.limit) c += LATE * (1 + (a - D.limit) / 60); } if (j === f2) c += W.drawer * a; }
      D.trips = trips; D.last = last; return c;
    },
  };
  for (const [n, b] of D.busy.entries()) { const k = started.filter(k => at(k.printer) >= 0)[n]; for (const f of k.fils || []) { const i = T.codes.indexOf(f.code), t = i < 0 ? undefined : T.tokens.findIndex((x, t) => x.f === i && x.p === b.p && !b.uses.some(u => u[0] === t)); if (t >= 0) b.uses.push([t, 0]); } }
  // plates that stay as they are
  const idx = new Map(T.parts.map((e, i) => [e.id, i])), left = T.parts.map(e => e.all);
  for (const k of keep) {
    if (k.state !== 'file' && k.state !== 'pinned') continue; const p = at(k.printer), l = k.parts.map(e => [idx.get(e.id), e.qty]);
    if (l.some(([i, q]) => i === undefined || left[i] < q)) { problems.push({ kind: 'changed', plate: k.id, text: 'Some parts of this plate are not needed any more. It is planned again.' }); continue; }
    const c = { key: 'keep' + locked.length + ':' + k.id, list: l.slice().sort((a, b) => a[0] - b[0]), on: [], fit: [] }, m = D.most; D.most = Infinity; const r = p >= 0 && !T.P[p].off && onPrinter(T, c, p); D.most = m;
    if (!r) { problems.push({ kind: 'cannot', plate: k.id, text: p < 0 || T.P[p].off ? 'Its printer is not used any more. The plate is planned again.' : `${T.P[p].name} cannot print this plate.` }); continue; }
    l.forEach(([i, q]) => { left[i] -= q; }); locked.push({ p, c, lock: k, ...(k.state === 'pinned' ? { at: Math.max(0, k.start - now), want: Math.max(0, k.start - now) } : {}) });
  }
  // what the plan has to work with
  const sign = JSON.stringify([T.P.map(p => [p.id, p.bed, p.places, !!p.off]), job.spools, job.added, job.look, input.when || 'any', most, goal]);
  return { T, D, C, ofBase, goal, sign, now, input, open, need, ready, did, started, locked, left, problems, f1, home: null, W, quiet, opts };
}

// ---------------------------------------------------------------- a first plan: printer by printer, whoever is free first, a plate for the time that has to be filled
// how: { slack: minutes a plate may end after somebody came, visit: short plates while somebody is there, deep: how much a step further on counts, color: how much a new color does, apart: no parts of other steps, alone: none with the first useful step, pure: one color for the parts }
function build(X, list, left, how) {
  const { T, D, C, now } = X, { content, onPrinter, run } = P$()._, nP = T.P.length, l = list.slice(), w = t => (Math.ceil(t) + now) % WEEK; left = left.slice();
  const order = []; X.open.forEach((j, s) => { for (const id in T.sets[s].need) { const i = T.parts.findIndex(e => e.id === id); if (T.allowed[i].length) order.push([i, T.sets[s].need[id], s]); } });
  // what kept plates bring is not to be planned
  { const over = T.parts.map((e, i) => order.filter(o => o[0] === i).reduce((a, o) => a + o[1], 0) - left[i]); for (const o of order) { const q = Math.min(o[1], Math.max(0, over[o[0]])); o[1] -= q; over[o[0]] -= q; } }
  const size = i => root.Plater.areaOf(T.parts[i]), B = T.P.map(p => { const b = root.Fit.BEDS[p.bed]; return b.w * b.d * 0.95; });
  const dear = T.P.map((x, p) => T.cls.some(k => k !== T.cls[p]));      // (printers of several kinds: plates with many changes of color rather go to another one)
  let mem = {}; run(T, l, null, null, null, null, mem);
  const fill = (p, seed, max) => {                // [content, first step on it]
    const k = T.cls[p], F = new Set(T.classes[k].parts[seed[0]].F), q = new Map([[seed[0], 1]]); let c = content(T, [[seed[0], 1]]), r = onPrinter(T, c, p), area = size(seed[0]), fails = 0; if (!r) return null; const alone = r.min;
    if (alone > max && how.visit === 'only') return null; max = Math.max(max, alone);
    const next = order.filter(o => o[1] > 0 && T.okP[o[0]][p] && (!(how.apart || (how.alone && seed[2] === X.f1)) || o[2] === seed[2]) && (!how.pure || T.classes[k].parts[o[0]].body === T.classes[k].parts[seed[0]].body)).map((o, n) => ({ o, v: (o[2] - seed[2]) * how.deep + (T.classes[k].parts[o[0]].F.every(f => F.has(f)) ? 0 : how.color) + n * 1e-3 })).sort((a, b) => a.v - b.v);
    for (const { o } of next) {
      const i = o[0]; let room = o[1] - (o === seed ? 1 : 0);
      while (room > 0 && fails < 14) {
        if (area + size(i) > B[p]) break; const m = new Map(q); m.set(i, (m.get(i) || 0) + 1); const d = content(T, [...m]), z = onPrinter(T, d, p); if (!z || z.min > max) { fails++; break; }
        q.set(i, m.get(i)); c = d; r = z; area += size(i); room--;
      }
      if (fails >= 14 || r.min > max - 20) break;
    }
    return c;
  };
  for (let guard = 0; guard < 400 && order.some(o => o[1] > 0); guard++) {
    // the printer that is free first and can print something of what is left
    let p = -1, t = Infinity; for (let k = 0; k < nP; k++) { if (T.P[k].off || !order.some(o => o[1] > 0 && T.okP[o[0]][k])) continue; const s = D.start(mem.ready[k] < 0 ? 0 : mem.ready[k] + 5, mem.ready[k] < 0 ? 0 : 5); if (s < t - (k > p ? 0 : 1e-9)) { t = s; p = k; } }
    if (p < 0) break;
    // how long nobody will be there after this visit
    const stay = C.stay[w(t)], open = C.all ? D.most : stay + 1 + C.wait[w(t + stay + 1)], gap = Math.min(D.most, C.all ? how.slack ? D.most : 600 : open + how.slack);
    const seeds = [], seen = new Set(); for (const o of order) { if (o[1] < 1 || !T.okP[o[0]][p]) continue; const b = T.classes[T.cls[p]].parts[o[0]].F.join(); if (seen.has(b)) continue; seen.add(b); seeds.push(o); if (seeds.length === 4) break; }
    let best = null;
    for (const s of seeds) for (const max of !C.all && how.visit && stay > 100 && open > 240 ? [stay - 15, gap] : [gap]) {
      const c = fill(p, s, max), r = c && onPrinter(T, c, p); if (!r) continue; const keep = {}, x = { p, c }; l.push(x); run(T, l, null, null, null, mem, keep); l.pop();
      const e = keep.ready[p], late = keep.go[l.length] - (t - 5), lost = D.next(e) - e, v = Math.max(0, late) * 1.2 + (s[2] - seeds[0][2]) * how.deep * 6 + (keep.extra - mem.extra) * 2 + (dear[p] ? paint(r) : 0) + (C.all ? -r.min * 0.3 : (lost * 0.8 + 60) * 600 / Math.max(120, r.min + 60) * 0.5);
      if (!best || v < best.v - 1e-9) best = { v, c, keep, x };
    }
    if (!best) { for (const o of order) if (T.okP[o[0]][p]) o[1] = 0; continue; }
    l.push(best.x); mem = best.keep; for (const [i, q] of best.c.list) { let n = q; for (const o of order) if (o[0] === i && n > 0) { const k = Math.min(n, o[1]); o[1] -= k; n -= k; } }
  }
  return l;
}
const WAYS = [{ slack: 60, deep: 30, color: 45 }, { slack: 60, deep: 8, color: 60 }, { slack: 0, deep: 30, color: 15, visit: true }, { slack: 90, deep: 100, color: 30, visit: true }, { slack: 60, deep: 3, color: 200 }, { slack: 60, deep: 30, color: 45, alone: true }, { slack: 60, deep: 30, color: 45, pure: true }];

// puts parts into a plan where they cost least: beside others, or on a plate of their own
function insert(X, list, units) {
  const { T, home } = X, { content, onPrinter, run } = P$()._; let l = list.slice();
  for (const [i, q] of units) for (let n = 0; n < q; n++) {
    let best = null; const test = z => { const v = run(T, z, null, null, home); if (!best || v < best.v - 1e-9) best = { v, z }; };
    l.forEach((x, a) => { if (x.lock) return; const m = new Map(x.c.list); m.set(i, (m.get(i) || 0) + 1); const c = content(T, [...m]); if (onPrinter(T, c, x.p)) { const z = l.slice(); z[a] = { p: x.p, c }; test(z); } });
    const one = content(T, [[i, 1]]); for (const p of T.allowed[i]) if (onPrinter(T, one, p)) for (let a = 0; a <= l.length; a += Math.max(1, Math.floor(l.length / 8))) test([...l.slice(0, a), { p, c: one }, ...l.slice(a)]);
    if (best) l = best.z;
  }
  return l;
}
// the plan as it was, as far as it still goes; what is new or has lost its place is put in
function again(X, from) {
  const { T, locked, left } = X, { content, onPrinter } = P$()._, at = new Map(T.parts.map((e, i) => [e.id, i])), rest = left.slice(), list = [], home = new Set(), lost = [], ids = new Set([...X.started, ...locked.map(x => x.lock)].map(k => k.id)); let wait = locked.slice();
  // Plates that were to start before now are printed, or failed, or late: they only get what the later ones do not need, and only as a whole
  const old = from.plates.slice().sort((a, b) => (a.turn ?? -1) - (b.turn ?? -1) || a.start - b.start), own = new Map(), past = y => y.start < X.now;      // (turn: the order in which the spools were given out)
  for (const late of [false, true]) for (const y of old) {
    if (past(y) !== late || ids.has(y.id)) continue; const all = y.parts.map(e => [at.get(e.id), e.qty]), l = all.filter(e => e[0] !== undefined).map(([i, q]) => [i, Math.min(q, rest[i])]).filter(e => e[1] > 0);
    if (!l.length || (late && (l.length < all.length || l.some(([i, q]) => all.some(e => e[0] === i && e[1] > q))))) continue; l.forEach(([i, q]) => { rest[i] -= q; }); own.set(y, content(T, l));
  }
  for (const y of old) {
    const k = wait.findIndex(x => x.lock.id === y.id); if (k >= 0) { if (wait[k].at === undefined) { list.push(wait[k]); wait.splice(k, 1); } continue; }
    const c = own.get(y), p = T.P.findIndex(p => p.id === y.printer); if (!c) continue;
    if (p >= 0 && onPrinter(T, c, p)) { list.push({ p, c, was: y.start }); home.add(p + ':' + c.key); } else lost.push(c);
  }
  // one that was moved by hand goes before what its printer has at that time or later; the first of two for the same time stays first
  for (const x of wait) { let a = 0; if (x.at !== undefined) { a = list.findIndex(y => y.p === x.p && (y.at !== undefined ? y.at > x.at : (y.was === undefined ? 0 : y.was - X.now) >= x.at)); if (a < 0) a = list.length; } list.splice(a, 0, x); }
  X.home = home; let l = list; [X.D.stay, X.gain] = from.sign === X.sign ? UPSET : OTHER;
  for (const c of lost) { const { run } = P$()._; let best = null; for (let p = 0; p < T.P.length; p++) if (onPrinter(T, c, p)) for (let a = 0; a <= l.length; a++) { const z = [...l.slice(0, a), { p, c }, ...l.slice(a)], v = run(T, z, null, null, home); if (!best || v < best.v - 1e-9) best = { v, z }; } if (best) l = best.z; else c.list.forEach(([i, q]) => { rest[i] += q; }); }
  const units = rest.map((q, i) => [i, T.allowed[i].length ? q : 0]).filter(e => e[1] > 0), many = units.reduce((a, e) => a + e[1], 0);
  if (!lost.length && !many && from.settled && from.sign === X.sign) { const o = { plates: [] }; P$()._.run(T, l, null, o, home); X.calm = o.plates.every(x => { const w = l[x.turn].was; return w === undefined || Math.abs(X.now + x.start - w) <= SHIFT; }); }
  return many > 14 ? build(X, l, rest, WAYS[0]) : insert(X, l, units);
}

// ---------------------------------------------------------------- improving it: small random changes, accepted when better or, early on, a little worse
function anneal(X, start, steps, hot, seed) {
  const { T, home } = X, { content, onPrinter, run } = P$()._, rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = n => Math.floor(rnd() * n), nP = T.P.length, cold = 1.5;
  let cur = start, cost = run(T, cur, null, null, home), best = { list: cur, cost }, i = 0;
  const put = (c, i, d) => { const l = c.list.map(x => x.slice()), e = l.find(x => x[0] === i); if (e) e[1] += d; else l.push([i, d]); return l.some(x => x[1] > 0) ? content(T, l) : null; };
  function change() {
    const n = cur.length, l = cur.slice(), m = rnd(), a = pick(n), A = l[a];
    if (m < 0.12) { l.splice(a, 1); l.splice(pick(n), 0, A); return l; }                    // to another time
    if (A.lock) return null;
    if (m < 0.24) { const p = pick(nP); if (!onPrinter(T, A.c, p)) return null; l.splice(a, 1); l.splice(pick(n), 0, { p, c: A.c }); return l; }      // to another printer
    if (m < 0.32) { const b = pick(n), B = l[b]; if (B.lock || a === b || !onPrinter(T, A.c, B.p) || !onPrinter(T, B.c, A.p)) return null; l[a] = { p: B.p, c: A.c }; l[b] = { p: A.p, c: B.c }; return l; }
    if (m >= 0.97) {                                          // one color of a plate that has several goes to another plate, or to one of its own
      const P = T.classes[T.cls[A.p]].parts, f = P[A.c.list[pick(A.c.list.length)][0]].body, out = A.c.list.filter(([i]) => P[i].body === f), rest = A.c.list.filter(([i]) => P[i].body !== f); if (!rest.length) return null;
      const c = content(T, rest); if (!onPrinter(T, c, A.p)) return null; l[a] = { p: A.p, c };
      if (rnd() < 0.4) { const p = pick(nP), o = content(T, out); if (!onPrinter(T, o, p)) return null; l.splice(pick(n + 1), 0, { p, c: o }); return l; }
      const from = pick(n); for (let j = 0; j < n; j++) { const b = (from + j) % n, B = l[b]; if (b === a || B.lock || !B.c.list.some(([i]) => T.classes[T.cls[B.p]].parts[i].body === f)) continue; let o = B.c; for (const [i, q] of out) o = put(o, i, q); if (onPrinter(T, o, B.p)) { l[b] = { p: B.p, c: o }; return l; } }
      return null;
    }
    const [i, q] = A.c.list[pick(A.c.list.length)];
    if (m < 0.37) { if (A.c.list.length === 1 && q === 1) return null; const p = pick(nP), k = 1 + pick(q), c = content(T, [[i, k]]), x = put(A.c, i, -k); if (!x || !onPrinter(T, c, p) || !onPrinter(T, x, A.p)) return null; l[a] = { p: A.p, c: x }; l.splice(pick(n + 1), 0, { p, c }); return l; }
    const b = pick(n), B = l[b]; if (a === b || B.lock) return null;
    if (m < 0.45) { let c = B.c; for (const [i, q] of A.c.list) c = put(c, i, q); if (!onPrinter(T, c, B.p)) return null; l[b] = { p: B.p, c }; l.splice(a, 1); return l; }      // two plates become one
    if (m < 0.50) {                                            // a plate is given up: its parts go wherever there is room
      l.splice(a, 1); for (const [i, q] of A.c.list) for (let k = 0; k < q; k++) { let ok = false; const from = pick(l.length); for (let j = 0; j < l.length && !ok; j++) { const y = l[(from + j) % l.length]; if (y.lock) continue; const c = put(y.c, i, 1); if (onPrinter(T, c, y.p)) { l[(from + j) % l.length] = { p: y.p, c }; ok = true; } } if (!ok) return null; }
      return l;
    }
    if (m < 0.80) { const k = q > 1 && rnd() < 0.4 ? 1 + pick(q) : 1, c = put(B.c, i, k); if (!onPrinter(T, c, B.p)) return null; const x = put(A.c, i, -k); if (x && !onPrinter(T, x, A.p)) return null; l[b] = { p: B.p, c }; if (x) l[a] = { p: A.p, c: x }; else l.splice(a, 1); return l; }
    const [j] = B.c.list[pick(B.c.list.length)]; if (j === i) return null; const y = put(put(B.c, i, 1), j, -1), x = put(put(A.c, j, 1), i, -1); if (!onPrinter(T, x, A.p) || !onPrinter(T, y, B.p)) return null; l[a] = { p: A.p, c: x }; l[b] = { p: B.p, c: y }; return l;
  }
  return { best: () => best, get progress() { return steps ? i / steps : 1; }, step(until) {
    while (i < steps) {
      if (i % 16 === 0 && now$() > until) return false; const temp = hot * Math.pow(cold / hot, i / steps); i++; const l = cur.length > 1 || (cur.length && !cur[0].lock) ? change() : null; if (!l) continue;
      const v = run(T, l, null, null, home); if (v <= cost || rnd() < Math.exp((cost - v) / temp)) { cur = l; cost = v; if (v < best.cost - 1e-6) best = { list: l, cost: v }; }
    }
    return true;
  } };
}

// all feet, and all shims, of a floor base onto its plate, in case the random changes left some behind, where the plan costs less so
function gathered(X, list) {
  const { T } = X, { content, onPrinter, run } = P$()._; let l = list, cost = run(T, l, null, null, X.home) + run.miss * 1e6;
  for (const [i, ring] of X.ofBase) { const b = l.findIndex(x => !x.lock && x.c.list.some(e => e[0] === ring)); if (b < 0) continue; let q = 0; const z = l.map((x, n) => { const e = n !== b && !x.lock && x.c.list.find(e => e[0] === i); if (!e) return x; q += e[1]; const rest = x.c.list.filter(y => y !== e); return rest.length ? { p: x.p, c: content(T, rest) } : null; }); if (!q) continue;
    const m = new Map(l[b].c.list); m.set(i, (m.get(i) || 0) + q); z[b] = { p: l[b].p, c: content(T, [...m]) }; if (z.some(x => x && !onPrinter(T, x.c, x.p))) continue; const y = z.filter(Boolean), v = run(T, y, null, null, X.home) + run.miss * 1e6; if (v < cost) { l = y; cost = v; } }
  return l;
}

// how early the first useful thing can be there: only the plates for it, and nothing else counts
function earliest(X) {
  const { T, D } = X, { run } = P$()._, mine = new Set(Object.keys(T.sets[X.f1].need)), of = l => { D.first = 0; run(T, l); return !run.miss && D.first > 0 && D.first < 1e6 ? D.first : Infinity; }; let best = Infinity;
  D.only = true;
  for (const [k, w] of [WAYS[0], WAYS[2], WAYS[3]].entries()) {
    const l = build(X, X.locked, X.left, { ...w, apart: true }), own = l.filter(x => x.lock || x.c.list.some(([i]) => mine.has(T.parts[i].id))); best = Math.min(best, of(l)); if (!own.length || of(own) === Infinity) continue;
    const a = anneal(X, own, 700, 30, 11 + k); while (!a.step(now$() + 1e6)); best = Math.min(best, of(a.best().list));
  }
  D.only = false; return best;
}

function search(input, opts = {}) {
  const X = prepare(input, opts), { T } = X, { run } = P$()._, jobs = []; let best = null, version = 0, cur = null, n = 0, all = 1, ready = false;
  const units = T.parts.reduce((a, e) => a + e.all, 0), effort = opts.effort === undefined ? 1 : opts.effort, count = k => Math.round(k * effort * Math.min(1, units / 40)); let base = null;
  const take = l => { const cost = run(T, l, null, null, X.home) + run.miss * 1e6; if (!best || cost < best.cost - 1e-6) { best = { list: l, cost }; version++; } return cost; };
  if (X.f1 >= 0 && X.goal === 'steps' && T.todo.length) X.D.limit = earliest(X) + AFTER;
  const starts = []; if (T.todo.length || X.locked.length) {
    if (opts.from) jobs.push(() => { const l = again(X, opts.from); base = { list: l, cost: take(l) }; if (X.calm) { jobs.length = 0; return null; } if (X.gain === UPSET[1]) jobs.length = 0; return anneal(X, l, count(X.gain === UPSET[1] ? 12000 : 8000), 25, 5); });      // (after a mishap: small changes to the plan that is there, no new one)
    WAYS.forEach((w, k) => jobs.push(() => { const l = build(X, X.locked, X.left, { ...w, ...(opts.apart ? { apart: true } : {}) }); starts.push({ l, v: take(l), alone: w.alone }); }));
    if (!opts.apart) { for (const k of [0, 1, 2]) jobs.push(() => { starts.sort((a, b) => a.v - b.v); if (k === 2) { const a = starts.findIndex(x => x.alone); if (a > 2) starts.splice(2, 0, ...starts.splice(a, 1)); } return anneal(X, starts[k].l, count(7000), k === 1 ? 120 : 30, 7 + k); }); for (const k of [0, 1]) jobs.push(() => anneal(X, best.list, count(10000), 14, 3 + k)); }
    if (X.ofBase.length && !opts.from) jobs.push(() => { take(gathered(X, best.list)); return null; });
  }
  all = jobs.length;
  return {
    step(ms) {
      const until = now$() + ms;
      while (jobs.length || cur) { if (!cur) { cur = jobs.shift()(); if (!cur) { n++; if (now$() > until) return !jobs.length; continue; } } const end = cur.step(until); take(cur.best().list); if (!end) return false; cur = null; n++; if (now$() > until) return !jobs.length; }
      return ready = true;
    },
    get progress() { return !jobs.length && !cur ? 1 : (n + (cur ? cur.progress : 0)) / Math.max(1, all); }, get version() { return best || !all ? Math.max(1, version) : 0; },
    result: () => result(X, base && best.cost > base.cost - X.gain ? base : best || { list: X.locked, cost: 0 }, opts.from, ready), X, get best() { return best; },
  };
}

// ---------------------------------------------------------------- the result
const hash = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { a = a * 33 ^ s.charCodeAt(i); b = b * 31 ^ s.charCodeAt(i); } return ((a >>> 0) * 1e3 + (b >>> 0) % 1e3).toString(36); };
const say = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`;
const hour = t => { const m = Math.round(t % DAY / 5) * 5 % DAY, h = Math.floor(m / 60); return `${h % 12 || 12}${m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
function result(X, sol, from, settled) {
  const { T, C, now, input, open, started, locked, problems } = X, R = P$()._.describe(T, sol, true, 6), steps = input.steps, next = t => t + C.wait[mod(t)], none = input.when === 'none', used = new Map(), plates = [];
  const name = s => s.title || s.key, known = new Map(((from || {}).plates || []).map(p => [p.id, p])), taken = new Set([...started, ...locked.map(x => x.lock)].map(k => k.id));
  // an id stays with the same parts on the same printer
  const idOf = (printer, parts) => { const b = 'p' + hash(printer + '|' + parts.map(e => e.id + 'x' + e.qty).sort().join('+')); let n = used.get(b) || 0, id; do id = n++ ? `${b}-${n}` : b; while (taken.has(id)); used.set(b, n); taken.add(id); return id; };
  for (const q of R.printers) q.plates.forEach(x => {
    const lock = (sol.list[x.turn] || {}).lock, same = lock && lock.printer === q.id && lock.items && lock.items.length === x.items.length, start = now + x.start, end = now + x.end;
    Object.assign(x, { id: lock ? lock.id : idOf(q.id, x.parts), state: lock ? lock.state : 'plan', printer: q.id, start, end, minutes: end - start, out: next(end), for: [], items: (same ? lock.items : x.items).map(s => ({ ...s })), before: x.before.map(s => ({ ...s, at: Math.min(start, next(now + s.at)) })) });
    if (same) x.tower = lock.tower; delete x.cabinets; delete x.sharing; plates.push(x);
  });
  // whose parts are they? The first plate that is done serves the first step
  const sum = T.parts.map(() => 0), idx = new Map(T.parts.map((e, i) => [e.id, i])), doneAt = X.ready.slice(), on = steps.map(() => []);
  for (const k of started) for (const f of k.for || []) { const j = steps.findIndex(s => s.key === f.step); if (j >= 0) on[j].push(k.id); }
  for (const x of plates.slice().sort((a, b) => a.end - b.end || a.turn - b.turn)) {
    const own = new Map(); for (const e of x.parts) { const i = idx.get(e.id), s = sum[i]; sum[i] += e.qty; for (const m of T.marks[i]) { const q = Math.min(m.to, s + e.qty) - Math.max(m.from, s); if (q > 0) { const j = open[m.k]; (own.get(j) || own.set(j, []).get(j)).push({ id: e.id, qty: q }); } } }
    const js = [...own.keys()].sort((a, b) => a - b); x.for = js.map(j => ({ step: steps[j].key, parts: own.get(j) })); for (const j of js) { on[j].push(x.id); if (x.out > doneAt[j]) doneAt[j] = x.out; }
    const pool = {}; for (const f of x.for) for (const e of f.parts) (pool[e.id] = pool[e.id] || []).push(...Array(e.qty).fill(f.step)); for (const s of x.items) s.step = (pool[s.id] || []).shift();
  }
  const run = started.map(k => ({ ...k, state: 'started', minutes: k.end - k.start, out: next(k.end), before: [], fill: k.fill || '', why: '' })), every = [...run, ...plates].sort((a, b) => a.start - b.start || a.printer.localeCompare(b.printer) || a.end - b.end);
  // the walks to the printers: starting plates, and taking out the last one of each printer
  const events = []; for (const p of input.printers) { const l = every.filter(x => x.printer === p.id); l.forEach((x, n) => { if (x.state !== 'started') events.push({ at: x.start, x, take: n ? l[n - 1].id : null, need: x.before.filter(b => b.at > 0).length }); if (n === l.length - 1) events.push({ at: x.out, take: x.id }); }); }
  const trips = []; for (const e of events.sort((a, b) => a.at - b.at)) { let t = trips[trips.length - 1]; if (!t || e.at > t.at + TOGETHER + 5) trips.push(t = { id: 't' + (trips.length + 1), at: e.at, until: e.at, take: [], start: [], spools: 0 }); t.until = e.at; if (e.take) t.take.push(e.take); if (e.x) { t.start.push(e.x.id); e.x.trip = t.id; t.spools += e.x.before.filter(b => b.kind !== 'remove').length; } }
  const total = {}, last = {}; for (const x of every) { total[x.printer] = (total[x.printer] || 0) + x.end - Math.max(now, x.start); last[x.printer] = Math.max(last[x.printer] || 0, x.end); }
  const idle = Object.fromEntries(Object.keys(total).map(p => [p, Math.max(0, last[p] - now - total[p])])), lost = new Set(R.unplaced.flatMap(u => (u.cabinets || []).map(k => open[k - 1])));
  const milestones = steps.map((s, j) => ({ step: s.key, title: name(s), kind: s.kind, at: lost.has(j) ? null : doneAt[j] || now, done: X.did[j], plates: on[j] })), firsts = milestones.filter(m => useful(m.kind) && m.at !== null).map(m => m.at), end = Math.max(now, ...every.map(x => x.out));
  for (const x of plates) x.color = { changes: x.changes || 0, min: Math.round(((x.color || {}).min || 0) * 10) / 10, grams: Math.round(((x.color || {}).grams || 0) * 10) / 10 };
  for (const x of plates) { const y = sol.list[x.turn]; x.nozzles = P$()._.nozzlesOf(T, y.c, y.p); words(X, x, every, none, steps, quick(X, y, x) || (x.mix > 0 ? mixed(X, sol.list, x.turn) : '')); }
  // what is in the printer once this plate is in: to tell the next plan
  for (const p of input.printers) { let l = Array.from({ length: p.places }, (_, i) => (T.P.find(q => q.id === p.id).loaded || [])[i] || null); for (const x of plates.filter(x => x.printer === p.id)) { l = l.slice(); for (const f of x.fils) if (f.place > 0 && f.place <= p.places) l[f.place - 1] = f.code; x.loaded = l; } }
  for (const x of plates) if (x.state === 'pinned') { const k = locked.find(l => l.lock.id === x.id); if (k && x.start > now + k.want + 60) problems.push({ kind: 'late', plate: x.id, text: `It cannot start before ${none ? 'the plates before it are done' : hour(x.start)}.` }); }
  const min = every.reduce((a, x) => a + x.minutes, 0), changed = from ? { kept: plates.filter(x => known.has(x.id)).map(x => x.id), moved: plates.filter(x => known.has(x.id) && Math.abs(known.get(x.id).start - x.start) > 30).map(x => x.id), made: plates.filter(x => !known.has(x.id)).map(x => x.id), gone: from.plates.filter(x => !every.some(y => y.id === x.id)).map(x => x.id) } : null;
  return { plates: every, trips, milestones, first: firsts.length ? Math.min(...firsts) : null, end, stats: { plates: every.length, trips: trips.length, minutes: min, average: every.length ? Math.round(min / every.length) : 0, idle, stands: Object.values(idle).reduce((a, b) => a + b, 0), moves: plates.reduce((a, x) => a + x.before.filter(b => b.kind !== 'remove').length, 0) }, changed, problems, unplaced: R.unplaced, notes: R.notes, cost: sol.cost, sign: X.sign, settled: !!settled,
    minutes: end - now, start: now, printers: R.printers, spools: R.spools, input: T.input };
}
// the printer was the reason: on every other kind of printer that could take this plate its changes of color would cost clearly more
function quick(X, y, x) {
  const { T } = X, { onPrinter } = P$()._, mine = paint(onPrinter(T, y.c, y.p)); if (!x.color.changes) return '';
  const all = T.P.map((q, p) => p).filter(p => T.cls[p] !== T.cls[y.p] && !T.P[p].off).map(p => onPrinter(T, y.c, p)).filter(Boolean); if (!all.length || !all.every(r => paint(r) >= 1.5 * mine && paint(r) >= mine + 5)) return '';
  const n = new Set(y.c.list.map(([i]) => T.classes[T.cls[y.p]].parts[i].body)).size; return `${T.P[y.p].name} changes colors quickly, so ${n < 2 ? 'this plate is' : n === 2 ? 'both are' : `all ${['', '', '', 'three', 'four'][n] || n} are`} on it.`;
}
// why parts of different colors lie together: what it would be with a plate for each color in the same place
function mixed(X, list, n) {
  const { T, D, home } = X, { content, onPrinter, run } = P$()._, { p, c } = list[n], P = T.classes[T.cls[p]].parts, colors = [...new Set(c.list.map(([i]) => P[i].body))], own = colors.map(f => ({ p, c: content(T, c.list.filter(([i]) => P[i].body === f)) }));
  if (!own.every(x => onPrinter(T, x.c, p))) return ''; run(T, list, null, null, home); const { trips, last } = D; run(T, [...list.slice(0, n), ...own, ...list.slice(n + 1)], null, null, home);
  const many = ['', '', 'Two', 'Three', 'Four'][colors.length] || String(colors.length), more = D.trips - trips, late = D.last - last;
  return more > 0 ? `${many} colors on one plate save a trip.` : late >= 60 ? `${many} colors on one plate, so all is done sooner.` : `${many} colors on one plate save a plate change.`;
}
// what a plate's length is made for, and why it is as it is, in plain words
function words(X, x, every, none, steps, color) {
  const { C } = X, out = [], mine = every.filter(y => y.printer === x.printer), last = mine[mine.length - 1] === x, wait = x.out - x.end, big = x.items.length === 1 && x.minutes > X.D.most, s0 = mod(x.start), away = !C.all && x.minutes > C.stay[s0], night = (() => { let n = 0; for (let t = Math.ceil(x.start / 30) * 30; t < x.end; t += 30) if (t % DAY < 360 || t % DAY >= 1380) n++; return n > 3; })();
  x.fill = big ? 'part' : none ? last ? 'last' : '' : night ? 'night' : away ? 'day' : last ? 'last' : 'visit';
  if (!none) { if (night) out.push('Prints through the night.'); else if (away) out.push('Prints while nobody is there.'); if (wait > 60) out.push(`Done at ${hour(x.end)}. The printer then waits until ${hour(x.out)}.`); }
  if (color) out.splice(1, 0, color);
  if (big) out.push('One part needs this much time.');
  const more = x.for.slice(1).map(f => steps.find(s => s.key === f.step)).map(s => s.title || s.key); if (more.length) out.push(`There was room left, so parts for ${say(more.length > 3 ? [...more.slice(0, 2), `${more.length - 2} more steps`] : more)} are on it too.`);
  x.why = out.slice(0, 2).join(' ');
}

// ---------------------------------------------------------------- calls
function plan(input, opts) { const s = search(input, opts); while (!s.step(1e9)); return s.result(); }
const brief = (r, base) => ({ end: r.end, first: r.first, plates: r.stats.plates, trips: r.stats.trips, ...(base ? { sooner: base.end - r.end } : {}) });
// (with the plan itself: give it as `from` when the person says yes, then that is what comes)
function whatIf(input, res, change) { const r = plan({ ...input, ...change }, { from: res, effort: 0.35 }); return { ...brief(r, res), unplaced: r.unplaced.length, change, plan: r }; }
function trade(input, res) { return { filled: brief(res), apart: brief(plan(input, { apart: true })) }; }
const api = { plan, search, whatIf, trade, windows, there, next, minutes, date, MOST, COST, _: { prepare, build, again, anneal, result, clock, WAYS } };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DayPlan = api;
})(typeof self !== 'undefined' ? self : this);
