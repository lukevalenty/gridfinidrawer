// Useful parts first: the bins of the first drawer, that drawer (it stands on the table as a tray), its cabinet, then the other drawers one by one. Which parts belong to which step, in which order, and a print plan for each step.
//   Steps.cabinet(p, opts)         p: all settings (as for Plater.partsPlan) -> [{ key, kind: 'bins' | 'drawer' | 'base' | 'frame' | 'carry' | 'keys', k: drawer (0 = bottom) or -1, parts: entries of partsPlan, slide: a drawer's sliders }] in the order to print them
//   Steps.arrange(steps, want)     another order, as far as it can be built: [steps]. want: { order: [keys], skip: [keys] }
//   Steps.place(steps, left, keys) gives the sliders and the joining keys to the step that needs them first
//   Steps.search(job)              { step(ms), progress, result() } like Planner.search; job and result: see there
//   Steps.firstUse(steps, plan)    minutes until something can be used, the bins of a drawer or a drawer, in any print plan
//   Steps.days(...)                the same in days, for somebody who prints now and then
// WHY THIS ORDER CAN BE BUILT (instructions.js is the reference): a drawer is put together by itself and stands on a table (checks/check_tray.py). The frame goes together first: feet, bottom, both sides, lock, top, and the back last: it locks all of them. The lock's frame and bar are caught under the top, so they cannot wait. The clips of a wide front go in from its ends when it is on, so they come with their drawer.
// Sliders and drawers go in from the front of the finished cabinet, each at its own height: checks/check_later.py moves them past their neighbors in the model. The carry handle is
// laid in from above, so it can come at any time after the top. Nothing here has to be taken apart again.
// A plain script: a global `Steps` in the page, module.exports in node.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, get = (f, n) => root[n] || (node ? require(f) : null);
const Plater = get('./plater.js', 'Plater'), Drawers = get('./drawers.js', 'Drawers'), Fit = get('./fit.js', 'Fit');
const CHANGE = 5;                                  // minutes to change a plate, as in planner.js
// A plate of the next step comes along when all of it fits beside this step's parts, in filaments that are there anyway, and this step takes at most this much longer: minutes, and share of the step
const ALONG = 30, ALONG_SHARE = 0.1;

const LATER = /^(labels|handles$|carry_handle$|ch_dowel$|sbs_)/, BASE = /^(floor_base|base_)/, SLIDE = /^slider_/, BIN = /^bin(_|$)/, ROOM = 0.7;      // ROOM: how much of a plate the bins of one step cover at most
// what the cabinet stands on when it stands on the floor (plater.js: basePlan). It comes before the cabinet: that is set on it while it is light
const base = parts => ({ key: 'base', kind: 'base', k: -1, parts });
function cabinet(p, opts) {
  const plan = Plater.partsPlan(p, opts), B = Fit && Fit.BEDS[(opts || {}).bed], most = B ? B.w * B.d * ROOM : 4e4, by = [];
  // bins for a drawer that somebody has: nothing but bins, a plate full in each step
  if (p.only_bins) { const out = binSteps(plan, [{ things: p.own_drawer_things || [] }], most).map((parts, i, a) => ({ key: 'b0' + (i ? '.' + (i + 1) : ''), kind: 'bins', k: 0, own: true, no: i + 1, lots: a.length, parts })); for (const s of out) for (const e of s.parts) e.at = { 0: e.qty }; return out; }
  const L = Drawers.list(p);
  for (let k = L.length - 1; k >= 0; k--) {
    const own = plan.filter(e => (e.ks || []).includes(k)).map(e => ({ ...e, qty: e.per ? e.per[k] : 1 }));
    // the labels and the fold-out handles are one print for all drawers: here the one for this drawer alone (as "One drawer" in the Print tab)
    const one = Plater.partsPlan({ ...p, label_texts: Array.from({ length: k + 1 }, (_, i) => i === k ? L[k].text : '') }, opts).filter(e => /^labels/.test(e.part) && !L[k].mute && (e.label ?? k) === k || (e.part === 'handles' && Drawers.grip(L[k]) === 'apart' && (e.one ?? k) === k));
    const bins = binSteps(own.filter(e => BIN.test(e.part)), L, most).map((parts, i, a) => ({ key: 'b' + k + (i ? '.' + (i + 1) : ''), kind: 'bins', k, no: i + 1, lots: a.length, parts }));
    by.push({ bins, drawer: { key: 'd' + k, kind: 'drawer', k, slide: own.filter(e => SLIDE.test(e.part)), parts: [...own.filter(e => !BIN.test(e.part) && !SLIDE.test(e.part)), ...one.map(e => ({ ...e, name: e.name.replace(/ \((one per drawer|drawer \d+)\)$/, '').replace(/, drawer \d+\)$/, ')'), over: { ...e.over, only_drawer: k } }))] } });
  }
  // the first drawer: the highest one with bins, for they are of use at once. The others come from the top down: most then have their lid (the drawer over them, or the cabinet's top)
  const f = Math.max(0, by.findIndex(x => x.bins.length)), first = by.splice(f, 1), of = l => l.flatMap(x => [...x.bins, x.drawer]);
  const under = plan.filter(e => BASE.test(e.part)), out = [...of(first), ...(under.length ? [base(under)] : []), { key: 'frame', kind: 'frame', k: -1, parts: plan.filter(e => !e.ks && !LATER.test(e.part) && !BASE.test(e.part)) }, ...of(by)];
  for (const [kind, of] of [['carry', /^(carry_handle|ch_dowel)$/], ['keys', /^sbs_/]]) { const parts = plan.filter(e => of.test(e.part)); if (parts.length) out.push({ key: kind, kind, k: -1, parts }); }
  for (const s of out) if (s.k >= 0) for (const e of [...s.parts, ...(s.slide || [])]) e.at = { [s.k]: e.qty };      // (which drawer they are for: printed.js)
  return out;
}
// the bins of a drawer (with their labels) in lots that fill about a plate each
function binSteps(l, L, most) {
  const own = l.filter(e => !/^bin_labels/.test(e.part)), out = []; let cur = null, room = 0;
  for (const e of own) {
    const q = L[e.drawer].things[e.over.bin_no], a = q[3] * q[4] * 42 * 42, all = [e, ...l.filter(x => x !== e && /^bin_labels/.test(x.part) && x.drawer === e.drawer && x.over.bin_no === e.over.bin_no)];
    for (let i = 0; i < e.qty; i++) { if (!cur || a > room) { out.push(cur = new Map()); room = most; } room -= a; for (const x of all) { const had = cur.get(x); if (had) had.qty++; else cur.set(x, { ...x, qty: 1 }); } }
  }
  return out.map(m => [...m.values()]);
}
// What depends on the order. The sliders come with whatever is second, the cabinet or their drawer. keys: what joins cabinets comes with the second cabinet.
// Every step gets put: the drawers that go into the cabinet in it. (full: the same parts as the planner needs them, where they are known)
const merge = l => { const m = new Map(); for (const e of l) { const k = [e.part, e.drawer, e.name, e.id, e.c && e.c.id, JSON.stringify(e.over || 0)].join('|'), o = m.get(k); if (o) { o.qty += e.qty; if (e.ks) o.ks = [...new Set([...(o.ks || []), ...e.ks])]; if (e.at) { o.at = { ...o.at }; for (const d in e.at) o.at[d] = (o.at[d] || 0) + e.at[d]; } } else m.set(k, { ...e }); } return [...m.values()]; };
function place(steps, left = [], keys = null) {
  const at = new Map(steps.map((s, i) => [s, i])), frames = steps.filter(s => s.kind === 'frame'), join = frames[1] || frames[0];
  const early = f => steps.filter(s => s.kind === 'drawer' && s.cab === f.cab && at.get(s) < at.get(f)), late = s => { const f = frames.find(x => x.cab === s.cab); return !at.has(s) || !f || at.get(f) < at.get(s); };
  const one = s => {
    const more = s.kind === 'frame' ? early(s) : s.kind === 'drawer' && late(s) ? [s] : [], tie = keys && s === join ? keys : null, o = { ...s, put: more.map(d => d.k), keys: !!tie };
    o.parts = merge([...s.parts, ...more.flatMap(d => d.slide || []), ...(tie ? tie.parts : [])]); if (s.full) o.full = merge([...s.full, ...more.flatMap(d => d.slideFull || []), ...(tie ? tie.full : [])]); return o;
  };
  return { steps: steps.map(one), left: left.map(one) };
}
// can this drawer be used before the one over it is there? Its lid is missing then
const lidOf = (p, k) => { const L = Drawers.list(p); return p.covered_drawers && k < L.length - 1 ? k + 1 : -1; };

// ---------------------------------------------------------------- the order
// A step: { key, cab: number of its cabinet, kind, ... }. The carry handle and the keys come after their cabinet; the rest is up to the person
const AFTER = /^(carry|keys)$/;                   // these need the cabinet
function arrange(steps, want = {}) {
  const at = new Map((want.order || []).map((k, i) => [k, i])), l = steps.map((s, i) => ({ s, i })), known = l.filter(x => at.has(x.s.key)).sort((a, b) => at.get(a.s.key) - at.get(b.s.key));
  // steps the saved order does not know (a drawer added since) stay behind the one they follow by themselves
  let out = known.length ? known.map(x => x.s) : [];
  l.forEach(({ s, i }) => { if (at.has(s.key)) return; const before = i ? out.indexOf(steps[i - 1]) : -1; out.splice(before + 1, 0, s); });
  for (const s of steps) if (AFTER.test(s.kind)) { const f = out.findIndex(x => x.cab === s.cab && x.kind === 'frame'), i = out.indexOf(s); if (i < f) { out.splice(i, 1); out.splice(f, 0, s); } }
  const skip = new Set(want.skip || []); return { steps: out.filter(s => !skip.has(s.key) || s.kind === 'frame'), left: out.filter(s => skip.has(s.key) && s.kind !== 'frame') };
}
// may step i change places with the one before it (by: -1) or after it (1)?
function movable(steps, i, by) { const a = steps[i], b = steps[i + by]; if (!a || !b || a.cab !== b.cab) return !!a && !!b; const [x, y] = by < 0 ? [b, a] : [a, b]; return !(x.kind === 'frame' && AFTER.test(y.kind)); }


// ---------------------------------------------------------------- the plan
const plates = r => r.printers.reduce((n, p) => n + p.plates.length, 0), copy = o => JSON.parse(JSON.stringify(o));
const known = new Map();                           // plans of single steps, for the life of the page: most drawers are alike
// what is in the printers at the end of a plan
const loaded = (input, res) => input.printers.map(p => { const q = res.printers.find(x => x.id === p.id), l = Array.from({ length: p.places }, (_, i) => { const x = q && q.places.find(y => y.no === i + 1 && !y.outside); return x && x.codes.length ? x.codes[x.codes.length - 1] : ((p.loaded || [])[i] || null); }); return l.some(Boolean) ? { ...p, loaded: l } : p; });
// job: { steps: [{ key, parts: [parts as the planner needs them] }], base: an input for the planner without its parts, few: few plates count more than time (somebody changes one plate a day) }
// result: { steps: [{ key, input, res, along: [parts of the next step that are printed here], gone: [its own that came with the step before], start, minutes, end }], minutes, plates, grams: { code: g } }
function search(job, P = root.Planner) {
  const n = job.steps.length, got = []; let cur = null, base = { ...job.base, cabinets: 1, sets: undefined, goal: job.few ? 'plates' : '' }, printers = base.printers, end = null;
  const input = (s, more) => ({ ...base, printers, parts: s.parts.map(p => ({ ...p })), awake: null, start: 0, ...more });
  function next() {
    const s = job.steps[got.length], I = input(s), key = JSON.stringify([I.parts.map(p => [p.id, p.qty, p.w, p.d, p.body, p.subs.map(x => x.fil), p.name, p.feat]), I.printers, I.spools, I.added, I.fixed, I.without, I.look, I.goal]);
    const take = res => { if (known.size > 200) known.clear(); known.set(key, res); got.push({ key: s.key, input: I, res, along: [], gone: [] }); printers = loaded(I, res); cur = null; };
    if (known.has(key)) { const res = known.get(key); take(res); return; }
    cur = { s: P.search(I), take };
  }
  function finish() {
    for (let i = 0; i + 1 < got.length; i++) along(P, got[i], got[i + 1]);
    // every printer goes on with the next step as soon as it is free: end is when all of a step is there
    let t = 0; const grams = {}, free = {};
    for (const g of got) {
      g.minutes = g.res.minutes; g.start = Math.min(...g.res.printers.map(p => free[p.id] || 0)); for (const p of g.res.printers) if (p.plates.length) { const e = (free[p.id] || 0) + p.minutes; t = Math.max(t, e); free[p.id] = e + CHANGE; }
      g.end = t; g.plates = plates(g.res); g.grams = {};
      for (const p of g.res.printers) for (const c in p.grams) { g.grams[c] = (g.grams[c] || 0) + p.grams[c]; grams[c] = (grams[c] || 0) + p.grams[c]; }
    }
    end = { steps: got, minutes: t, plates: got.reduce((a, g) => a + g.plates, 0), grams };
  }
  return {
    step(ms) {
      const now = () => typeof performance !== 'undefined' ? performance.now() : Date.now(), until = now() + ms;
      while (!end) { if (cur) { if (!cur.s.step(Math.max(1, until - now()))) return false; cur.take(cur.s.result()); } else if (got.length < n) next(); else finish(); if (now() > until) return !!end; }
      return true;
    },
    get progress() { return end ? 1 : (got.length + (cur ? cur.s.progress || 0 : 0)) / Math.max(1, n); }, result: () => end, get ready() { return got; },
  };
}
// Can a whole plate of the next step be printed beside this one's parts? Only then does it help: one plate less to change
function along(P, a, b) {
  let room = Math.min(ALONG, ALONG_SHARE * a.res.minutes);
  for (let guard = 0; guard < 6 && plates(b.res) > 1; guard++) {
    let best = null; const all = b.res.printers.flatMap(p => p.plates).sort((x, y) => x.minutes - y.minutes);
    for (const y of all.slice(0, 4)) for (const p of a.res.printers) for (const x of p.plates) {
      if (y.fils.some(f => !x.fils.some(g => g.code === f.code))) continue;
      const parts = a.input.parts.map(e => ({ ...e })); for (const q of y.parts) { const e = parts.find(e => e.id === q.id); if (e) e.qty += q.qty; else parts.push({ ...b.input.parts.find(e => e.id === q.id), qty: q.qty }); }
      const I = { ...a.input, parts }, R = { ...a.res, printers: a.res.printers.map(o => o !== p ? o : { ...o, plates: o.plates.map(z => { if (z !== x) return z; const l = z.parts.map(e => ({ ...e })); for (const q of y.parts) { const e = l.find(e => e.id === q.id); if (e) e.qty += q.qty; else l.push({ ...q }); } return { ...z, parts: l }; }) }) };
      const r = P.settle(I, R), more = r.minutes - a.res.minutes; if (r.unplaced.length || plates(r) !== plates(a.res) || more > room || (best && more >= best.more)) continue;
      best = { more, y, I, r };
    }
    if (!best) return;
    const rest = b.input.parts.map(e => { const q = best.y.parts.find(q => q.id === e.id); return { ...e, qty: e.qty - (q ? q.qty : 0) }; }).filter(e => e.qty > 0), I = { ...b.input, parts: rest };
    const r = P.settle(I, { ...b.res, printers: b.res.printers.map(p => ({ ...p, plates: p.plates.filter(z => z !== best.y) })) }); if (r.unplaced.length || plates(r) >= plates(b.res)) return;
    room -= Math.max(0, best.more); a.input = best.I; a.res = best.r; a.along.push(...best.y.parts.map(q => ({ ...q }))); b.input = I; b.res = r; b.gone.push(...best.y.parts.map(q => ({ ...q })));
  }
}
// all steps as one job for the ordinary planner: to compare, with the very same parts
function together(steps) { const m = new Map(); for (const s of steps) for (const p of s.parts) { const e = m.get(p.id); if (e) e.qty += p.qty; else m.set(p.id, { ...p }); } return [...m.values()]; }
// When are the bins of one step, or a whole drawer, there? steps: with the parts of the planner; res: a plan of together(steps)
function firstUse(steps, res, kinds = /^(bins|drawer)$/) {
  const have = {}, need = l => { const o = {}; for (const s of l) for (const p of s.parts) o[p.id] = (o[p.id] || 0) + p.qty; return o; }, ways = [];
  for (const d of steps) if (kinds.test(d.kind)) ways.push(need([d]));
  for (const x of res.printers.flatMap(p => p.plates).sort((a, b) => a.end - b.end)) { for (const p of x.parts) have[p.id] = (have[p.id] || 0) + p.qty; if (ways.some(w => Object.keys(w).every(id => (have[id] || 0) >= w[id]))) return x.end; }
  return res.minutes;
}
// For somebody who prints now and then: days from today until each step is done. each: how many plates a day (0.3: about two a week). Printers work side by side
function days(list, each) {
  let t = 0; const slot = 1 / each, free = {};
  return list.map(g => { for (const p of g.res.printers) if (p.plates.length) t = Math.max(t, free[p.id] = (free[p.id] || 0) + p.plates.reduce((a, x) => a + Math.max(slot, Math.ceil(x.minutes / 1200)), 0)); return Math.max(0, Math.ceil(t - 1e-6) - 1); });
}
// one 3MF with the plates of several steps for one printer: files as Planner.file makes them, one after the other. names: what stands before a plate's name
function join(files, names) {
  const o = { bed: files[0].bed, order: [], use: [], qty: [], parts: [], plates: [] };
  files.forEach((f, n) => { const at = o.use.length; for (const c of f.order) if (!o.order.includes(c)) o.order.push(c); o.use.push(...f.use.map(i => [n, i])); o.qty.push(...f.qty); o.parts.push(...f.parts); o.plates.push(...f.plates.map(p => ({ name: `${names[n]}, ${p.name}`, items: p.items.map(i => ({ ...i, ref: i.ref + at })) }))); });
  return o;
}
// what the instructions of one step show (Instructions.only). steps: all in their order, placed; s: one of them; L: the drawers of its cabinet
function howto(steps, s, L) {
  const i = steps.findIndex(x => x.key === s.key), was = steps.filter((x, j) => x.cab === s.cab && x.key !== s.key && (i < 0 || j < i)), is = kind => was.filter(x => x.kind === kind), binned = k => is('bins').some(x => x.k === k), like = k => JSON.stringify([L[k].type, L[k].slides, L[k].made]);
  const there = is('frame').length > 0, put = s.put || [], had = there ? is('drawer').map(x => x.k) : [], use = put.some(k => !had.some(q => like(q) === like(k))) ? ['use'] : [], into = put.length ? ['sliders', 'put', ...use] : [];      // how a drawer comes out again: with the first one of each kind
  const show = { base: ['ring', ...(there ? ['base'] : [])], frame: ['frame', ...(is('base').length ? ['base'] : []), ...into], carry: ['carry'], keys: ['keys'], drawer: ['make', ...(there ? into : ['stand']), ...(binned(s.k) ? ['tray'] : [])], bins: [there ? 'bins' : 'tray'] }[s.kind];
  return { show, had, put, full: put.filter(binned), carried: is('carry').length > 0, parts: s.parts.filter(e => !/^sbs_/.test(e.part)), ...(s.kind === 'drawer' ? { make: s.k } : {}), ...(s.kind === 'bins' || (s.kind === 'drawer' && binned(s.k)) ? { bins: s.k } : {}) };
}
const api = { cabinet, base, place, howto, lidOf, arrange, movable, search, together, firstUse, days, join, plates, loaded, ALONG, ALONG_SHARE, CHANGE };
if (node) module.exports = api; else root.Steps = api;
})(typeof self !== 'undefined' ? self : this);
