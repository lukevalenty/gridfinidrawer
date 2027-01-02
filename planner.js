// Print planner: splits the parts of one or more cabinets over several printers so that the last printer is done as early as possible.
// Input, result and calls: README.md. A plain script: a global `Planner` in the page (load plater.js, fit.js, filaments.js, timemodel.js and
// facts.js first), module.exports in node. The same input always gives the same plan: fixed random seed, fixed number of steps.
// As a worker (new Worker('planner.js')) it plans arrangements of many cabinets, see the end of this file.
if (typeof importScripts === 'function') importScripts(...['printers_data', 'printers', 'filaments_data', 'bins_layout', 'bins', 'things', 'bottoms', 'drawers', 'filaments', 'fit', 'paint', 'plater', 'facts', 'timemodel', 'dayplan'].map(f => f + '.js' + self.location.search));
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, get = (f, n) => node ? require(f) : root[n];
const Plater = get('./page/plater.js', 'Plater'), Fit = get('./page/fit.js', 'Fit'), Filaments = get('./page/filaments.js', 'Filaments');
const TimeModel = get('./time/timemodel.js', 'TimeModel'), Facts = get('./facts/facts.js', 'PrinterFacts');

// Minutes a person needs. Not measured: Bambu Lab gives no numbers.
const CHANGE = 5, LOAD = 2, CARRY = 5;
const USABLE = 950, USED_LESS = 50, MARGIN = 1.05;             // grams counted on per 1 kg spool; estimates are taken 5 % higher here
const LEAST = 15, SHARE = 0.03;                // a suggestion must save this many minutes and this share of the time
// what a plan costs besides its length, in minutes: a spool changed later on, one loaded at the start, a plate, a minute of uneven finishing, a minute a printer stands waiting
const W = { wait: 0.02, spool: 3, first: 0.3, plate: 1, uneven: 0.01, cabinet: 0.08, stay: 1.5, wander: 6, short: 60 };
const WHOLE = 1.5;                             // instead of W.cabinet when the goal is to finish one cabinet after the other (input.goal: 'whole')
const FEWEST = 180;                            // the same for a plate when the goal is few plates (input.goal: 'plates'): one plate less may cost this many minutes

const label = c => Filaments.get(c).label, clone = o => JSON.parse(JSON.stringify(o));
const owned = (input, c) => { const n = (input.spools || {})[c]; return n === undefined ? (/^#(000000|ffffff)$/i.test(Filaments.get(c).hex) && Filaments.get(c).family !== 'TPU' ? 2 : 1) : n; };
// what sits in a printer is owned too
const having = (input, c) => Math.max(owned(input, c) - ((input.empty || {})[c] || 0), input.printers.reduce((a, p) => a + (p.loaded || []).filter(x => x === c).length, 0) + (input.opened || []).filter(x => x.code === c).length);
// how many spools this many grams take, the fullest first. left: what is on those there are, cap: on a new one. more: so many of them have to be bought
function spoolsFor(grams, left, cap) { let g = grams * MARGIN, n = 0; for (const x of left.slice().sort((a, b) => b - a)) { if (g < 1e-6 && n || x <= 0) break; g -= x; n++; } const more = g > 1e-6 ? Math.ceil(g / cap - 1e-9) : 0; return { need: n + more, more }; }
const random = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const grams1 = t => (Facts.SPOOL_GRAMS[t] || 1000) - 50;      // what is counted on in a new spool of this type
const ordinal = n => ['', 'one', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][n] || `${n}th`;

// ---------------------------------------------------------------- one plate: do these parts fit on this printer together?
// Only sizes matter here, so the answers are kept for the life of the page. sizes: [[w, d, how many, solid]] in a fixed order (solid: plater.js, for parts with openings).
// strict: always the same number of tries, so an answer does not depend on what was asked before (dayplan.js)
const packed = new Map();
function pack(bed, sizes, multi, tries, strict) {
  const key = `${bed}|${multi ? 1 : 0}${strict ? '!' : ''}|${sizes.join(';')}`, had = packed.get(key);
  if (had && (had.plate || had.tries >= tries)) return had.plate;
  const B = Fit.BEDS[bed], items = [];
  sizes.forEach(([w, d, q, solid], ref) => { for (let k = 0; k < q; k++) items.push({ w, d, solid, ref }); });
  if (sizes.some(s => s[3])) tries = Math.max(tries, 20);      // (what goes into an opening is worth more looking)
  let plate = null;
  if (items.reduce((a, it) => a + Plater.areaOf(it), 0) < B.w * B.d * (items.length > 1 ? 0.97 : 1.1)) {
    const modes = items.length < 2 ? [{ tries: 1 }] : multi ? [{ tries: 1 }, { tries, reserve: true }, { tries }] : [{ tries }];
    for (const o of modes) {
      const r = Plater.packFor(items, B, o);
      if (r.oversize.length || r.plates.length !== 1 || r.plates[0].length !== items.length) continue;
      const tower = Plater.towerBy(r.plates[0].map(s => [s, { w: sizes[s.ref][0], d: sizes[s.ref][1], solid: sizes[s.ref][3] }]), B);
      if (multi && !tower && items.length > 1) continue;
      plate = { items: r.plates[0].map(s => ({ ref: s.ref, x: s.x, y: s.y, rot: s.rot })), tower: multi ? tower : null };
      break;
    }
  }
  if (packed.size > 60000) packed.clear();
  packed.set(key, { plate, tries });
  return plate;
}

// ---------------------------------------------------------------- the task in numbers
function prepare(input) {
  // sets: different cabinets instead of `cabinets` times the same one, in the order they are wanted: [{ name, need: { part id: how many } }]; a part's qty is then the number for all of them
  const sets = input.sets && input.sets.length ? input.sets : null, N = sets ? sets.length : Math.max(1, input.cabinets | 0 || 1), look = input.look || {}, same = look.same || {}, P = input.printers, codes = [], codeNo = new Map();
  const no = c => { if (!codeNo.has(c)) { codeNo.set(c, codes.length); codes.push(c); } return codeNo.get(c); };
  const parts = input.parts.map(p => ({ ...p, all: sets ? p.qty : p.qty * N }));
  // printers of one model with the same text colors work alike: a class
  const classes = [], cls = P.map(p => {
    const swap = (look.textAs || {})[p.id] || {}, key = p.bed + JSON.stringify(swap);
    let k = classes.findIndex(x => x.key === key);
    if (k < 0) {
      k = classes.length;
      classes.push({ key, bed: p.bed, parts: parts.map(e => {
        const body = same[e.body] || e.body, subs = e.subs.map(s => { if ((s.words && look.names) || (s.use && look.symbols)) return null; const c = same[s.fil] || s.fil; return s.words && swap[c] && swap[c] !== body ? swap[c] : c; });
        const type = c => Filaments.get(c).type, has = [body, ...subs.filter(Boolean)].every(c => Filaments.has(p.bed, type(c)));
        const fits = !!pack(p.bed, [[e.w, e.d, 1, e.solid]], subs.some(s => s && s !== body), 1), mixes = !e.feetIn || Fit.mixFits(Fit.BEDS[p.bed], e.w, e.d);
        const F = [...new Set([body, ...subs.filter(Boolean)])].map(no);
        return { body, subs, F, has, fits, mixes, c: fits ? TimeModel.part(e.feat, p.bed, { body: type(body), subs: subs.map(s => s && type(s)), cut: e.subs.map(s => (s.words && look.names === 'engraved') || (s.use === 'lock' && look.symbols === 'engraved')) }) : null };
      }) });
    }
    return k;
  });
  // the spools: fixed ones first, then what is loaded now, then those on the shelf
  const places = P.map(p => p.places), holderOf = P.map(p => p.places + 1);          // the outside holder: one place more
  const type = codes.map(c => Filaments.get(c).type);
  const goes = P.map(p => codes.map((c, f) => {
    const only = (Facts.PLACES[p.bed] || {}).only || {}, feed = Facts.feed(p.bed, type[f]), all = [...Array(p.places).keys()].map(k => k + 1);
    if (feed === 'outside') return p.places > 1 ? [p.places + 1] : [1];
    return (feed === 'any' ? all : feed.filter(k => k <= p.places)).filter(k => !only[k] || only[k].includes(type[f]));
  }));
  const pi = id => P.findIndex(p => p.id === id), without = P.map(() => new Set());
  for (const w of input.without || []) if (pi(w.printer) >= 0 && codeNo.has(w.code)) without[pi(w.printer)].add(codeNo.get(w.code));
  // grams in all, so that enough spools are counted
  const grams = codes.map(() => 0);
  parts.forEach((e, i) => {
    const k = cls.findIndex((c, p) => !P[p].off && classes[c].parts[i].fits), x = classes[cls[Math.max(0, k)]].parts[i];
    if (!x.c) return;
    const g = plateOf(classes[cls[Math.max(0, k)]], [[i, 1]]).grams;
    for (const c in g) grams[no(c)] += g[c] * e.all;
  });
  // what has left the spools (spools.js): printers[].gone, beside loaded; opened: [{ code, gone }], those on the shelf; empty: { code: how many were used up }. Without these all are full
  const have = codes.map(c => having(input, c)), cap = type.map(grams1), part = codes.map(() => []), opened = (input.opened || []).filter(x => codeNo.has(x.code)).map(x => ({ f: codeNo.get(x.code), gone: x.gone }));
  P.forEach(p => (p.loaded || []).forEach((c, k) => { const f = codeNo.get(c); if (c && f !== undefined) part[f].push(Math.max(0, cap[f] - ((p.gone || [])[k] || 0))); })); for (const x of opened) part[x.f].push(Math.max(0, cap[x.f] - x.gone));
  const wants = codes.map((c, f) => grams[f] ? spoolsFor(grams[f], [...part[f], ...Array(Math.max(0, have[f] - part[f].length)).fill(cap[f])], cap[f]) : { need: 0, more: 0 }), need = wants.map(x => x.need);
  const plus = codes.map(c => (input.added || {})[c] || 0), tokens = [], count = codes.map((c, f) => have[f] + plus[f] > 0 || (input.empty || {})[c] ? have[f] + wants[f].more + plus[f] : 0), left = count.slice();
  const taken = P.map(() => new Set());
  for (const x of input.fixed || []) {
    const p = pi(x.printer), f = codeNo.get(x.code);
    if (p < 0 || f === undefined || !left[f] || P[p].off || x.place > places[p] + 1 || taken[p].has(x.place)) continue;
    left[f]--; taken[p].add(x.place); tokens.push({ f, p, k: x.place, fix: true });
  }
  P.forEach((p, i) => { if (!p.off) (p.loaded || []).forEach((c, k) => {
    const f = codeNo.get(c);
    const gone = (p.gone || [])[k] || 0; if (!c || f === undefined || !left[f]) return;
    if (!taken[i].has(k + 1) && !without[i].has(f) && goes[i][f].includes(k + 1)) { left[f]--; taken[i].add(k + 1); tokens.push({ f, p: i, k: k + 1, fix: false, gone }); } else if (gone) opened.push({ f, gone });
  }); else (p.loaded || []).forEach((c, k) => { const f = codeNo.get(c), gone = (p.gone || [])[k] || 0; if (c && f !== undefined && gone) opened.push({ f, gone }); }); });
  for (const x of opened) if (left[x.f]) { left[x.f]--; tokens.push({ f: x.f, p: -1, k: 0, fix: false, gone: x.gone }); }
  left.forEach((n, f) => { for (let k = 0; k < Math.min(n, P.length + need[f]); k++) tokens.push({ f, p: -1, k: 0, fix: false }); });
  // spools nobody has counted, for when what is left sits in printers where it cannot be used; each one used has to be bought
  grams.forEach((g, f) => { if (count[f] && g * MARGIN > 0.5 * cap[f]) for (let k = 0; k < P.length; k++) tokens.push({ f, p: -1, k: 0, fix: false, buy: true }); });
  const byCode = codes.map((c, f) => tokens.map((t, i) => i).filter(i => tokens[i].f === f));
  const fixedAt = P.map((x, p) => new Map(tokens.filter(t => t.fix && t.p === p).map(t => [t.k, t.f])));
  // can this printer hold these filaments together?
  const holds = (p, F) => {
    const free = new Set(), miss = [];
    for (let k = 1; k <= places[p] + 1; k++) if (!fixedAt[p].has(k)) free.add(k);
    for (const f of F) { if ([...fixedAt[p].values()].includes(f)) continue; miss.push(goes[p][f].filter(k => free.has(k))); }
    miss.sort((a, b) => a.length - b.length);
    for (const m of miss) { const k = m.find(k => free.has(k)); if (k === undefined) return false; free.delete(k); }
    return true;
  };
  const why = (p, i) => {                // null: this printer can print this part
    const x = classes[cls[p]].parts[i];
    if (!x.fits) return { kind: 'size' };
    if (!x.has) return { kind: 'type' };
    if (!x.mixes) return { kind: 'mix' };
    if (P[p].off) return { kind: 'off', p };
    for (const f of x.F) {
      if (!count[f]) return { kind: 'none', f };
      if (without[p].has(f)) return { kind: 'without', p, f };
      if (!byCode[f].some(t => !tokens[t].fix || tokens[t].p === p)) return { kind: 'fixed', p, f };
    }
    return holds(p, x.F) ? null : { kind: 'places', p };
  };
  const allowed = parts.map((e, i) => P.map((p, k) => k).filter(p => !why(p, i)));
  // printed-in TPU feet: on the printer that starts with them (H3C) when there is one that can
  parts.forEach((e, i) => { if (e.feetIn) { const best = allowed[i].filter(p => (Fit.BEDS[P[p].bed].auto || {}).feet_style === 'printed'); if (best.length) allowed[i] = best; } });
  const T = { input, N, P, parts, classes, cls, codes, type, places, goes, tokens, byCode, have, need, more: wants.map(x => x.more), plus, cap, allowed, why, holds, contents: new Map(), okP: allowed.map(a => P.map((p, k) => a.includes(k))), nT: tokens.length, sets,
    marks: sets && parts.map(e => { let n = 0; return sets.flatMap((s, k) => s.need[e.id] ? [{ k, from: n, to: n += s.need[e.id] }] : []); }) };
  T.todo = parts.map((e, i) => i).filter(i => allowed[i].length);
  // parts of different colors may share a plate if they are of one kind of plastic and none is or holds rubber
  T.solid = classes.map(c => c.parts.map((x, i) => parts[i].feetIn || [x.body, ...x.subs.filter(Boolean)].some(q => Filaments.get(q).family === 'TPU') ? '' : Filaments.get(x.body).family));
  return T;
}
function plateOf(cl, list) { return TimeModel.plate(cl.bed, list.map(([i, q]) => ({ c: cl.parts[i].c, q, body: cl.parts[i].body, subs: cl.parts[i].subs }))); }

// what lies on a plate: {list: [[part, how many]], key, on: per class}
function content(T, list) {
  list = list.filter(x => x[1] > 0).sort((a, b) => a[0] - b[0]);
  const key = list.map(x => x[0] + 'x' + x[1]).join('+');
  let c = T.contents.get(key);
  if (!c && T.sets && T.contents.size > 40000) T.contents.clear();
  if (!c) T.contents.set(key, c = { key, list, on: [], fit: [] });
  return c;
}
// a plate of these parts on printer p: {min, F: filaments, G: grams} or null. T.most: no plate longer than this, unless one part needs it
function onPrinter(T, c, p, tries = 6) {
  if (T.day) tries = 6;
  if (c.fit[p] === undefined) c.fit[p] = c.list.every(([i]) => T.okP[i][p]);
  if (!c.fit[p]) return null;
  const k = T.cls[p];
  let r = c.on[k];
  if (r === undefined || (r === null && tries > 6)) {
    const cl = T.classes[k];
    r = null;
    // the feet of a floor base may stand in it where the page prints feet into the bottom panel too: a printer that changes to TPU and back quickly. They are low, so all changes are in the first layers; what they cost is counted
    const soft = i => Filaments.get(cl.parts[i].body).family === 'TPU', ring = !!T.day && (Fit.BEDS[cl.bed].auto || {}).feet_style === 'printed' && c.list.some(([i]) => /^floor_base/.test(T.parts[i].id)), guest = i => ring && soft(i) && /^base_foot/.test(T.parts[i].id), rest = ring ? c.list.filter(([i]) => !guest(i)) : c.list;
    const first = cl.parts[rest[0][0]].body, lone = rest.some(([i]) => T.parts[i].feetIn) && rest.some(([i]) => cl.parts[i].body !== first) || (!!T.day && new Set(rest.map(([i]) => !!T.parts[i].feetIn)).size > 1) || c.list.some(([i]) => /^cover_slats/.test(T.parts[i].id)) && (c.list.length > 1 || c.list[0][1] > 1);      // (rubber: only with parts of the same color; in dayplan.js only with its like. A sliding cover: alone)
    if (!lone && rest.every(([i]) => cl.parts[i].body === first || (T.solid[k][i] && T.solid[k][i] === T.solid[k][rest[0][0]]))) {
      const F = [...new Set(c.list.flatMap(([i]) => cl.parts[i].F))];
      if (pack(cl.bed, c.list.map(([i, q]) => [T.parts[i].w, T.parts[i].d, q, T.parts[i].solid]), F.length > 1, tries, !!T.day)) {
        const m = plateOf(cl, c.list), b = T.codes.indexOf(first);
        r = { min: m.min, F: [b, ...F.filter(f => f !== b)], G: null, changes: m.changes, color: m.color, mix: 0 };
        r.G = r.F.map(f => m.grams[T.codes[f]] || 0);
        // (mix: the changes there are only because parts of different colors lie together)
        if (T.day && m.changes) { const bodies = [...new Set(c.list.map(([i]) => cl.parts[i].body))]; if (bodies.length > 1) r.mix = Math.max(0, m.changes - bodies.reduce((a, f) => a + plateOf(cl, c.list.filter(([i]) => cl.parts[i].body === f)).changes, 0)); }
        if (T.day && m.changes && rest.length < c.list.length) r.feet = m.color.min - plateOf(cl, rest).color.min;
        if (T.day) { r.min = Math.ceil(r.min); if (r.min > T.day.most && (c.list.length > 1 || c.list[0][1] > 1)) r = null; }
      }
    }
    c.on[k] = r;
  }
  if (r && c.list.length > 1 && r.F.length > 1) { const h = c.hold || (c.hold = []); if (h[p] === undefined) h[p] = T.holds(p, r.F); if (!h[p]) return null; }
  return r;
}

// ---------------------------------------------------------------- when each plate prints and where each spool is
const awakeAt = (input, t) => {
  const a = input.awake; if (!a) return t;
  const m = (((input.start || 0) + t) % 1440 + 1440) % 1440, { from, to } = a;
  if (from === to) return t;
  const inside = from < to ? m >= from && m <= to : m >= from || m <= to;
  return inside ? t : t + ((from - m) % 1440 + 1440) % 1440;
};
// list: [{p: printer, c: content}] in the order of deciding; every printer takes its plates in this order. skip: spools set by hand that stay unused.
// Returns the cost; with `out` also the times and steps.
// mem: go on from where an earlier call with the same beginning of the list stopped ({ n, ... }); keep: an empty object that takes that state
function run(T, list, skip, out, home, mem, keep) {
  const { P, tokens, byCode, places, goes, cap, input, N, day } = T, awake = day ? day.next : t => awakeAt(input, t), nP = P.length, nT = T.nT, MAX = 32, nC = T.codes.length;
  const loc = new Int16Array(nT), plc = new Int16Array(nT), free = new Float64Array(nT), used = new Uint8Array(nT), left = new Float64Array(nT);
  const occ = new Int16Array(nP * MAX).fill(-1), was = new Uint8Array(nP * MAX), place = new Int16Array(nP * nC), ready = new Float64Array(nP).fill(-1);
  for (let t = 0; t < nT; t++) { const x = tokens[t]; loc[t] = x.p; plc[t] = x.k; left[t] = Math.max(0, cap[x.f] - (x.gone || 0)); if (x.p >= 0) { occ[x.p * MAX + x.k] = t; was[x.p * MAX + x.k] = 1; if (!place[x.p * nC + x.f]) place[x.p * nC + x.f] = x.k; } }
  if (day) for (const b of day.busy) { ready[b.p] = b.end; for (const [t, g] of b.uses) { free[t] = b.end; used[t] = 1; left[t] = Math.max(0, left[t] - g); } }      // plates that are printing now
  let extra = 0, moved = 0, miss = 0;
  const ends = N > 1 || day ? new Float64Array(list.length) : null, go = day ? new Float64Array(list.length) : null, now = [], all = { loc, plc, free, used, left, occ, was, place, ready };
  if (mem) { for (const k in all) all[k].set(mem[k]); if (ends) ends.set(mem.ends); if (go) go.set(mem.go); ({ extra, moved, miss } = mem); }
  for (let n = mem ? mem.n : 0; n < list.length; n++) {
    const p = list[n].p, r = onPrinter(T, list[n].c, p), first = ready[p] < 0, base = first ? 0 : ready[p] + CHANGE;
    let start = base, loads = 0, dry = null; now.length = 0;
    const put = (f, g, second) => {
      // the spool that is here, else the one that can be here first
      let best = -1, bs = Infinity, shelf = false, shop = false;
      for (const t of byCode[f]) {
        if (loc[t] < 0 && !used[t] && !tokens[t].fix && !tokens[t].gone && !(skip && skip.has(t))) { if (tokens[t].buy ? shop : shelf) continue; if (tokens[t].buy) shop = true; else shelf = true; }      // new spools are all alike: the first one will do
        if (left[t] < 3 || now.includes(t) || (skip && skip.has(t))) continue;
        let s;
        if (loc[t] === p) s = base - 1; else { if (tokens[t].fix) continue; s = Math.max(base, used[t] ? awake(free[t]) + CARRY : 0) + (loc[t] < 0 ? 0.5 : 0.7); }
        if (left[t] < g) s += 8;
        if (tokens[t].buy && !used[t]) s += 1e6;
        s += left[t] * 1e-4;
        if (s < bs) { bs = s; best = t; }
      }
      if (best < 0) return -1;
      const t = best;
      now.push(t);
      if (loc[t] === p) return t;
      const come = used[t] ? awake(free[t]) + CARRY : 0; if (come > start) start = come;
      // its place: where this filament was before, a place never used, an empty one, or instead of the spool needed last
      let k = 0; const o = p * MAX, able = q => { const x = occ[o + q]; return x < 0 || !(tokens[x].fix && loc[x] === p && left[x] >= 3) && !now.includes(x); }, old = place[o / MAX * nC + f];
      const gs = goes[p][f];
      if (old && !second && able(old)) k = old;
      if (!k) for (const q of gs) if (!was[o + q]) { k = q; break; }
      if (!k) for (const q of gs) if (occ[o + q] < 0) { k = q; break; }
      if (!k) {
        if (second) { now.pop(); return -2 - t; }
        let far = -1;
        for (const q of gs) if (able(q)) {
          const x = tokens[occ[o + q]].f; let d = left[occ[o + q]] < 3 ? 1e6 : 1e5;
          if (r.F.includes(x)) d = left[occ[o + q]] < 3 ? 1e6 : 0;
          else for (let j = n + 1; j < list.length; j++) if (list[j].p === p && onPrinter(T, list[j].c, p).F.includes(x)) { d = j; break; }
          if (d > far) { far = d; k = q; }
        }
        if (!k) { now.pop(); for (const h of byCode[f]) if (loc[h] === p && left[h] >= 3 && !now.includes(h)) { now.push(h); return h; } return -1; }      // no room for a fuller spool: go on with the one that is here
      }
      const x = occ[o + k], fresh = !was[o + k] && !used[t];
      if (x >= 0) { loc[x] = -1; occ[o + k] = -1; }
      if (old && old !== k && !second) extra += W.wander;
      if (loc[t] >= 0) occ[loc[t] * MAX + plc[t]] = -1;
      if (tokens[t].buy && !used[t]) extra += W.short;
      if (fresh) extra += W.first; else { extra += W.spool; loads++; moved++; }
      loc[t] = p; plc[t] = k; occ[o + k] = t; was[o + k] = 1; place[p * nC + f] = place[p * nC + f] || k;
      return t;
    };
    let min = r.min;
    const pay = [];
    for (let j = 0; j < r.F.length; j++) {
      const f = r.F[j], g = r.G[j] * MARGIN, t = put(f, g, false);
      if (t < 0) { extra += W.short * 10; miss++; continue; }
      if (left[t] >= g) { pay.push(t, g); continue; }
      // it runs out on this plate: a second spool in another place, or a person puts one in
      const rest = g - left[t], u = put(f, rest, true), had = left[t];
      if (u >= 0) { pay.push(t, had, u, rest); dry = { f, place: plc[t], next: plc[u], auto: !!Facts.REFILL[P[p].bed] }; if (!dry.auto) min += CHANGE; extra += 1; }
      else {
        min += CHANGE; dry = { f, place: plc[t], next: null, auto: false }; pay.push(t, had); extra += W.spool;
        if (u < -1) { const v = -2 - u, come = used[v] ? awake(free[v]) + CARRY : 0; if (come > start) start = come;       // put in by hand, in the same place
          const o = p * MAX + plc[t]; if (loc[v] >= 0) occ[loc[v] * MAX + plc[v]] = -1;
          dry.swap = v;
          if (tokens[v].buy && !used[v]) extra += W.short; loc[t] = -1; loc[v] = p; plc[v] = plc[t]; occ[o] = v; now.push(v); pay.push(v, rest);
        } else extra += W.short;
        if (u === -1) dry.short = true;
      }
    }
    if (loads && start < base + LOAD * loads) start = base + LOAD * loads;
    if (day) { const need = (first ? 0 : CHANGE) + LOAD * loads; if (list[n].at > start) start = list[n].at; start = day.start(start, need); go[n] = start - need; }      // (list[n].at: not before this)
    else if (!first || start > 0) start = awakeAt(input, start - CHANGE) + CHANGE;
    extra += W.wait * (start - base);
    const end = start + min;
    for (let j = 0; j < pay.length; j += 2) { left[pay[j]] -= pay[j + 1]; used[pay[j]] = 1; free[pay[j]] = end; }
    if (ends) ends[n] = end;
    if (out) {
      const uses = []; for (let j = 0; j < pay.length; j += 2) { const t = pay[j]; uses.push({ t, place: loc[t] === p ? plc[t] : dry.place, spare: !!dry && dry.swap === t, left: left[t] + pay[j + 1] }); }
      out.plates.push({ p, c: list[n].c, r, start, end, dry, uses, turn: n, at: first ? 0 : Math.max(ready[p], start - CHANGE - LOAD * loads), before: first ? 0 : ready[p], steps: [] });
    }
    ready[p] = end;
    if (home && !home.has(p + ':' + list[n].c.key)) extra += day ? day.stay : W.stay;
  }
  if (keep) Object.assign(keep, all, { ends, go, extra, moved, miss, n: list.length });
  let M = 0, un = 0;
  for (let p = 0; p < nP; p++) if (ready[p] > M) M = ready[p];
  for (let p = 0; p < nP; p++) if (!P[p].off) un += M - Math.max(0, ready[p]);
  if (day) { run.M = M; run.miss = miss; const d = finished(T, list, ends); if (out) { out.M = M; out.moved = moved; out.ready = ready; out.left = left; out.done = d; out.go = go; } return extra + day.cost(list, go, ends, d); }
  let cost = M + extra + (input.goal === 'plates' ? FEWEST : W.plate) * list.length + W.uneven * un;
  if (N > 1) { const d = finished(T, list, ends); if (out) out.done = d; let s = 0; for (const x of d) s += x; cost += (input.goal === 'whole' ? WHOLE : W.cabinet) * s / N; }
  run.M = M; run.miss = miss;       // miss: filaments that found no place; such a plan cannot be printed
  if (out) { out.M = M; out.moved = moved; out.ready = ready; out.left = left; if (N === 1) out.done = [M]; }
  return cost;
}
// when the first, second, ... cabinet has all its parts
function finished(T, list, ends) {
  const n = T.parts.length, sum = new Int32Array(n), done = new Float64Array(T.N), order = [...ends.keys()].sort((a, b) => ends[a] - ends[b]);
  if (T.sets) { for (const j of order) for (const [i, q] of list[j].c.list) { const a = sum[i], b = sum[i] += q; for (const m of T.marks[i]) if (m.to > a && m.to <= b && ends[j] > done[m.k]) done[m.k] = ends[j]; } return done; }
  for (const j of order) for (const [i, q] of list[j].c.list) {
    const e = T.parts[i].qty; let k = Math.floor(sum[i] / e); sum[i] += q;
    for (const to = Math.floor(sum[i] / e); k < to; k++) if (ends[j] > done[k]) done[k] = ends[j];
  }
  return done;
}

// ---------------------------------------------------------------- a first plan
// parts [[part, how many]] of one body color onto as few plates as a printer needs: [content]
function platesFor(T, todo, p, tries) {
  const out = [], cl = T.classes[T.cls[p]], B = Fit.BEDS[cl.bed];
  let rest = todo.flatMap(([i, q]) => Array(q).fill(i));
  const items = l => l.map(i => ({ w: T.parts[i].w, d: T.parts[i].d, solid: T.parts[i].solid, ref: i })), count = l => { const m = new Map(); for (const i of l) m.set(i, (m.get(i) || 0) + 1); return content(T, [...m]); };
  let guard = 0;
  while (rest.length && guard++ < 200) {
    const multi = rest.some(i => cl.parts[i].F.length > 1), r = Plater.packFor(items(rest), B, { tries, reserve: multi }), all = r.plates.length ? r : Plater.packFor(items(rest), B);
    const use = r.plates.flat().length === rest.length ? r : Plater.packFor(items(rest), B);
    let bad = null;
    const good = [];
    for (const pl of use.plates.length ? use.plates : all.plates) { const c = count(pl.map(s => s.ref)); if (onPrinter(T, c, p, 7)) good.push(c); else bad = bad || pl; }
    if (!bad) { out.push(...good); return out; }
    const alone = bad.map(s => s.ref).sort((a, b) => T.parts[b].w * T.parts[b].d - T.parts[a].w * T.parts[a].d)[0];
    out.push(count([alone])); rest.splice(rest.indexOf(alone), 1);
  }
  for (const i of rest) out.push(count([i]));
  return out;
}
// the same for hundreds of parts: plates that work stay, and only what is left over is packed again
function platesMany(T, todo, p, tries) {
  const out = [], cl = T.classes[T.cls[p]], B = Fit.BEDS[cl.bed], item = i => ({ w: T.parts[i].w, d: T.parts[i].d, solid: T.parts[i].solid, ref: i }), multi = i => cl.parts[i].F.length > 1;
  const count = l => { const m = new Map(); for (const i of l) m.set(i, (m.get(i) || 0) + 1); return content(T, [...m]); };
  const wide = new Map(todo.map(([i]) => [i, !Plater.packFor([item(i)], B, { tries: 1, reserve: true }).plates.length]));      // no room for the prime tower beside it where it usually stands
  for (const big of [true, false]) {
    let rest = todo.flatMap(([i, q]) => wide.get(i) === big ? Array(q).fill(i) : []);
    while (rest.length) {
      const next = [], had = rest.length;
      for (const pl of Plater.packFor(rest.map(item), B, { tries, reserve: !big && rest.some(multi) }).plates) {
        const l = pl.map(s => s.ref).sort((a, b) => T.parts[b].w * T.parts[b].d - T.parts[a].w * T.parts[a].d);
        while (l.length > 1 && !onPrinter(T, count(l), p, 7)) next.push(l.pop());
        out.push(count(l));
      }
      rest = next.length < had ? next : [];
    }
  }
  return out;
}
function groups(T, todo) {
  const m = new Map();
  for (const [i, q] of todo) if (q > 0) { const k = T.allowed[i].map(p => p + ':' + T.classes[T.cls[p]].parts[i].body).join(); (m.get(k) || m.set(k, []).get(k)).push([i, q]); }
  return [...m.values()];
}
const area = (T, p) => { const b = Fit.BEDS[T.P[p].bed]; return (b.both ? b.both[1] - b.both[0] : b.w) * b.d; };
// put plates down one by one, each on the printer where the plan costs least
function greedy(T, list, todo, skip, home) {
  const l = list.slice();
  if (T.sets) {                         // hundreds of plates: go on from the state so far instead of going through all of them again
    let mem = {}; run(T, l, skip, null, home, null, mem);
    const put = c => { let best = null; for (let p = 0; p < T.P.length; p++) { if (!onPrinter(T, c, p)) continue; l.push({ p, c }); const v = run(T, l, skip, null, home, mem); l.pop(); if (!best || v < best.v - 1e-9) best = { v, p }; } if (!best) return false; l.push({ p: best.p, c }); const next = {}; run(T, l, skip, null, home, mem, next); mem = next; return true; };
    for (const c of todo) if (!put(c)) for (const [i, q] of c.list) for (let k = 0; k < q; k++) put(content(T, [[i, 1]]));
    return l;
  }
  for (const c of todo) {
    let best = null;
    for (let p = 0; p < T.P.length; p++) { if (!onPrinter(T, c, p)) continue; l.push({ p, c }); const v = run(T, l, skip, null, home); l.pop(); if (!best || v < best.v - 1e-9) best = { v, p }; }
    if (best) l.push({ p: best.p, c });
    else for (const [i, q] of c.list) for (let k = 0; k < q; k++) { const one = content(T, [[i, 1]]), p = T.allowed[i][0]; if (p !== undefined && c.list.length + q > 2) l.push(...greedyOne(T, l, one, skip)); }
  }
  return l;
}
function greedyOne(T, l, c, skip) { let best = null; for (const p of T.allowed[c.list[0][0]]) { const v = run(T, [...l, { p, c }], skip); if (!best || v < best.v) best = { v, p }; } return best ? [{ p: best.p, c }] : []; }
const longest = T => (a, b) => time(T, b) - time(T, a) || (a.key < b.key ? -1 : 1), time = (T, c) => { for (let p = 0; p < T.P.length; p++) { const r = onPrinter(T, c, p); if (r) return r.min; } return 0; };
function firstPlans(T, tries) {
  const all = n => T.todo.map(i => [i, T.parts[i].qty * n]), out = [];
  if (T.sets) tries = Math.max(4, Math.round(tries * Math.min(1, 60 / size(T))));
  const build = (n, pick) => groups(T, T.sets ? T.sets[n] ? T.todo.map(i => [i, T.sets[n].need[T.parts[i].id] || 0]) : T.todo.map(i => [i, T.parts[i].all]) : all(n)).flatMap(g => { const ps = T.allowed[g[0][0]].slice().sort((a, b) => pick * (area(T, a) - area(T, b)) || a - b); return (T.sets ? platesMany : platesFor)(T, g, ps[0], tries); }).sort(longest(T));
  const big = build(T.N, 1); out.push(greedy(T, [], big));
  // plates of one color together
  out.push(greedy(T, [], big.slice().sort((a, b) => T.parts[a.list[0][0]].body < T.parts[b.list[0][0]].body ? -1 : T.parts[a.list[0][0]].body > T.parts[b.list[0][0]].body ? 1 : longest(T)(a, b))));
  if (new Set(T.P.filter(p => !p.off).map(p => p.bed)).size > 1) out.push(greedy(T, [], build(T.N, -1)));
  if (T.sets) { if (T.N > 1) { let l = []; for (let n = 0; n < T.N; n++) l = greedy(T, l, build(n, 1)); out.push(l); } }
  else if (T.N > 1) { const one = build(1, 1); let l = []; for (let n = 0; n < T.N; n++) l = greedy(T, l, one); out.push(l); }
  return out;
}
// an earlier result as a start: the same plates where they still go, the rest put down again
function fromResult(T, res) {
  const at = new Map(T.parts.map((e, i) => [e.id, i])), left = T.parts.map((e, i) => T.allowed[i].length ? e.all : 0), list = [], later = [];
  const old = res.printers.flatMap(q => q.plates.map(x => ({ x, p: T.P.findIndex(p => p.id === q.id) }))).sort((a, b) => (a.x.turn === undefined ? a.x.start - b.x.start : a.x.turn - b.x.turn) || a.p - b.p);
  for (const { x, p } of old) {
    const l = x.parts.map(e => [at.get(e.id), e.qty]).filter(([i]) => i !== undefined).map(([i, q]) => [i, Math.min(q, left[i])]).filter(e => e[1] > 0);
    if (!l.length) continue;
    const c = content(T, l); l.forEach(([i, q]) => { left[i] -= q; });
    if (p >= 0 && onPrinter(T, c, p, 40)) list.push({ p, c });
    else if (T.P.some((_, q) => onPrinter(T, c, q, 40))) later.push(c);
    else l.forEach(([i, q]) => { left[i] += q; });
  }
  const rest = groups(T, left.map((q, i) => [i, q])).flatMap(g => (T.sets ? platesMany : platesFor)(T, g, T.allowed[g[0][0]].slice().sort((a, b) => area(T, a) - area(T, b))[0], 30));
  return greedy(T, list, [...later, ...rest].sort(longest(T)));
}

// ---------------------------------------------------------------- improving it: small random changes, accepted when better or, early on, a little worse
function anneal(T, start, opts) {
  const rnd = random(opts.seed || 7), home = opts.home || null, pick = n => Math.floor(rnd() * n), nP = T.P.length, body = c => T.classes[0].parts[c.list[0][0]].body;
  let cur = start.list, skip = start.skip || null, cost = run(T, cur, skip, null, home), best = { list: cur, skip, cost }, i = 0;
  const cap = opts.keep && !run.miss ? run.M + 0.5 : Infinity;          // never longer than the plan it starts from
  const total = opts.steps, hot = opts.hot * Math.max(60, cost - (T.input.goal === 'plates' ? FEWEST * 0.8 * cur.length : 0)), cold = 0.4, extras = T.tokens.map((t, k) => k).filter(k => T.tokens[k].fix);
  const add = (c, i, d) => { const l = c.list.map(x => x.slice()), e = l.find(x => x[0] === i); if (e) e[1] += d; else l.push([i, d]); return l.some(x => x[1] > 0) ? content(T, l) : null; };
  function change() {
    const n = cur.length, l = cur.slice(), m = rnd(), a = pick(n), A = l[a];
    if (m < 0.22) {                                            // a plate to another printer and time
      const p = pick(nP); if (!onPrinter(T, A.c, p)) return null;
      l.splice(a, 1); l.splice(pick(n), 0, { p, c: A.c }); return l;
    }
    if (m < 0.36) { l.splice(a, 1); l.splice(pick(n), 0, A); return l; }      // to another time
    if (m < 0.46) {                                            // two plates change printers
      const b = pick(n), B = l[b]; if (A.p === B.p || !onPrinter(T, A.c, B.p) || !onPrinter(T, B.c, A.p)) return null;
      l[a] = { p: B.p, c: A.c }; l[b] = { p: A.p, c: B.c }; return l;
    }
    if (m < 0.50) {                                            // all plates of a color to one printer
      const p = pick(nP), b = body(A.c); let hit = 0;
      for (let j = 0; j < n; j++) if (body(l[j].c) === b && l[j].p === A.p && onPrinter(T, l[j].c, p)) { l[j] = { p, c: l[j].c }; hit++; }
      return hit && p !== A.p ? l : null;
    }
    if (extras.length && m < 0.51) { const s = new Set(skip || []), k = extras[pick(extras.length)]; if (!s.delete(k)) s.add(k); nextSkip = s.size ? s : null; return l; }
    const [i, q] = A.c.list[pick(A.c.list.length)];
    if (m < 0.57) {                                            // a part to a plate of its own
      if (A.c.list.length === 1 && q === 1) return null;
      const p = pick(nP), c = content(T, [[i, 1]]); if (!onPrinter(T, c, p)) return null;
      const x = add(A.c, i, -1); if (!onPrinter(T, x, A.p)) return null;
      l[a] = { p: A.p, c: x }; l.splice(pick(n + 1), 0, { p, c }); return l;
    }
    // a part, or several of it, to another plate, mostly one of its color, or two parts change plates
    const any = rnd() < (T.input.goal === 'plates' ? 0.6 : 0.25), mates = []; for (let j = 0; j < n; j++) if (j !== a && (any || body(l[j].c) === body(A.c))) mates.push(j);
    if (!mates.length) return null;
    const b = mates[pick(mates.length)], B = l[b];
    if (m < 0.80) {
      if (m > 0.76) {                                          // the whole plate
        let c = B.c; for (const [i, q] of A.c.list) c = add(c, i, q);
        if (!onPrinter(T, c, B.p)) return null; l[b] = { p: B.p, c }; l.splice(a, 1); return l;
      }
      const k = q > 1 && rnd() < 0.3 ? 1 + pick(q) : 1, c = add(B.c, i, k); if (!onPrinter(T, c, B.p)) return null;
      const x = add(A.c, i, -k); if (x && !onPrinter(T, x, A.p)) return null;
      l[b] = { p: B.p, c }; if (x) l[a] = { p: A.p, c: x }; else l.splice(a, 1); return l;
    }
    const [j] = B.c.list[pick(B.c.list.length)]; if (j === i) return null;
    const x = add(add(A.c, j, 1), i, -1), y = add(add(B.c, i, 1), j, -1);
    if (!onPrinter(T, x, A.p) || !onPrinter(T, y, B.p)) return null;
    l[a] = { p: A.p, c: x }; l[b] = { p: B.p, c: y }; return l;
  }
  let nextSkip = null;
  return {
    get progress() { return total ? i / total : 1; }, best: () => best,
    step(until) {
      while (i < total) {
        if (i % 32 === 0 && now() > until) return false;
        const temp = hot * Math.pow(cold / hot, i / total); i++;
        nextSkip = skip;
        const l = cur.length ? change() : null; if (!l) continue;
        const v = run(T, l, nextSkip, null, home);
        if (v <= cost || rnd() < Math.exp((cost - v) / temp)) { cur = l; cost = v; skip = nextSkip; if (v < best.cost - 1e-6 && run.M <= cap) best = { list: l, skip, cost: v }; }
      }
      return true;
    },
  };
}
const now = () => typeof performance !== 'undefined' ? performance.now() : Date.now();

// the best way to divide a plate over two on this printer, by the layers its filament changes fall on (timemodel.js): [content, content] or null
function halves(T, c, p) {
  const k = T.cls[p], had = c.half || (c.half = []); if (had[k] !== undefined) return had[k];
  const cl = T.classes[k], s = c.list.length < 2 || c.list.some(([i]) => T.parts[i].feetIn) ? null : TimeModel.apart(cl.bed, c.list.map(([i, q]) => ({ c: cl.parts[i].c, q, body: cl.parts[i].body, subs: cl.parts[i].subs })));
  return had[k] = s && { two: [s.a, s.b].map(l => content(T, l.map(j => c.list[j]))), changes: s.changes, whole: s.whole, min: s.min };
}
// Chance moves parts one by one, but often a plate only gets better once all parts of the first color are off it. So at the end every plate is divided the best way there is,
// and the half that leaves goes on a plate of its own or beside other parts, if the plan gets better by it
function divide(T, sol, home) {
  let list = sol.list, cost = run(T, list, sol.skip, null, home); const miss = run.miss, last = list.length > 60 ? 4 : 12;
  for (let round = 0; round < last; round++) {
    let best = null; const test = l => { const v = run(T, l, sol.skip, null, home); if (run.miss <= miss && v < cost - 1 && (!best || v < best.v - 1e-6)) best = { v, l }; };
    list.forEach(({ p, c }, n) => {
      const h = halves(T, c, p); if (!h) return;
      for (const [x, y] of [h.two, h.two.slice().reverse()]) {
        if (!onPrinter(T, x, p)) continue; const l = list.slice(); l[n] = { p, c: x };
        for (let q = 0; q < T.P.length; q++) if (onPrinter(T, y, q)) { test([...l.slice(0, n + 1), { p: q, c: y }, ...l.slice(n + 1)]); test([...l, { p: q, c: y }]); }
        l.forEach((m, j) => { if (j === n) return; const was = onPrinter(T, m.c, m.p), sum = new Map(m.c.list); for (const [i, q] of y.list) sum.set(i, (sum.get(i) || 0) + q); const u = content(T, [...sum]), z = onPrinter(T, u, m.p);
          if (z && z.min - was.min < h.whole.min - onPrinter(T, x, p).min + (T.input.goal === 'plates' ? FEWEST : 0)) { const o = l.slice(); o[j] = { p: m.p, c: u }; test(o); } });
      }
    });
    if (!best) break; list = best.l; cost = best.v;
  }
  return list === sol.list ? null : { list, skip: sol.skip, cost };
}

// what the filament changes have to do with this plate, in words, where it matters: '' or a sentence
function sharing(T, all, { p, c, r }) {
  const h = halves(T, c, p), saved = h ? h.whole.min - h.min : 0, cl = T.classes[T.cls[p]], body = l => cl.parts[l.list[0][0]].body;
  if (saved >= LEAST) return `All on one plate means ${Plater.changes(h.whole.changes)}. On two plates it would print ${Plater.hours(saved)} faster.`;
  if (r.F.length < 2 || all.length > 60 || c.list.some(([i]) => T.parts[i].feetIn)) return '';
  // beside parts of the same color that have fewer colors: would there be room, and what would it take?
  const mine = plateOf(cl, c.list); let most = null;
  for (const y of all) {
    if (y.c === c || body(y.c) !== body(c) || !onPrinter(T, y.c, p) || onPrinter(T, y.c, p).F.length >= r.F.length) continue;
    const sum = new Map(c.list); for (const [i, q] of y.c.list) sum.set(i, (sum.get(i) || 0) + q);
    const l = [...sum].sort((a, b) => a[0] - b[0]), one = plateOf(cl, l), less = one.min - mine.min - onPrinter(T, y.c, p).min; if (less >= LEAST && (!most || less > most.less) && onPrinter(T, content(T, l), p)) most = { less, n: one.changes };
  }
  return most ? `Kept apart from other parts of this color: ${Plater.changes(mine.changes)} instead of ${most.n}, ${Plater.hours(most.less)} less.` : '';
}

// ---------------------------------------------------------------- the least any plan can take
function bound(T, more) {
  const nK = T.classes.length, on = T.P.map((p, k) => k).filter(k => !T.P[k].off), M = T.parts.map((e, i) => T.classes.map((cl, k) => {
    if (!cl.parts[i].c || !on.some(p => T.cls[p] === k && T.okP[i][p])) return Infinity;
    const one = q => plateOf(cl, [[i, q]]).min, more = Math.min(one(6) - one(5), one(2) - one(1)), B = Fit.BEDS[cl.bed];
    return more + Math.max(0, one(1) - (one(2) - one(1)) + CHANGE) * 0.8 * e.w * e.d / (B.w * B.d);
  }));
  const share = (sel, weight) => T.parts.reduce((a, e, i) => a + (T.allowed[i].length && sel(i) ? e.all * Math.min(...M[i].map((m, k) => m === Infinity ? m : m * weight[k])) : 0), 0);
  // at most `most` plates run at a time. For any weights over the printers, the weighted work divided by the weight of the `most` heaviest printers is a lower bound; look for good weights
  const work = (sel, most) => {
    if (!on.length || !most) return 0;
    const bed = on.map(p => T.cls[p]), ks = [...new Set(bed)], w = T.classes.map(() => 1); let best = 0;
    const test = () => { const top = bed.map(k => w[k]).sort((a, b) => b - a).slice(0, most).reduce((a, x) => a + x, 0); best = Math.max(best, share(sel, w) / top - CHANGE); };
    const walk = j => { if (j === ks.length) return test(); for (const x of ks.length > 3 ? [1e-6, 1] : [1e-6, 0.5, 0.7, 0.8, 0.85, 0.9, 0.95, 1, 1.05, 1.1, 1.18, 1.25, 1.4, 2, 1e6]) { w[ks[j]] = x; walk(j + 1); } };
    walk(ks.length > 3 ? 0 : (w[ks[0]] = 1, 1)); return best;
  };
  const long = Math.max(0, ...T.todo.map(i => Math.min(...T.allowed[i].map(p => onPrinter(T, content(T, [[i, 1]]), p)).filter(Boolean).map(r => r.min))));
  const count = T.codes.map((c, f) => T.byCode[f].filter(t => !T.tokens[t].buy).length + (more ? more[f] : 0));
  const spools = T.codes.map((c, f) => work(i => T.classes.every(cl => cl.parts[i].F.includes(f)), Math.min(count[f], on.length)));
  return { printers: Math.max(work(() => true, on.length), long), spools: Math.max(0, long, ...spools), each: Object.fromEntries(T.codes.map((c, f) => [c, spools[f]])) };
}

// ---------------------------------------------------------------- the result people and plater.js read
function describe(T, sol, plain, tries = 40) {      // plain: without words about the filament changes
  const out = { plates: [] }; run(T, sol.list, sol.skip, out);
  const { P, codes, tokens, parts } = T, r1 = Math.round, more = codes.map(() => 0);
  const printers = P.map((p, k) => ({ id: p.id, name: p.name, bed: p.bed, ...(p.hand ? { hand: true } : {}), off: !!p.off, minutes: 0, idle: 0, places: [...Array(p.places).keys()].map(i => ({ no: i + 1, fixed: false, codes: [] })), grams: {}, plates: [] }));
  const spot = (k, no) => { let x = printers[k].places.find(q => q.no === no); if (!x) printers[k].places.push(x = { no, outside: true, fixed: false, codes: [] }); return x; }, note = (k, no, f) => { const x = spot(k, no); if (x.codes[x.codes.length - 1] !== codes[f]) x.codes.push(codes[f]); };
  for (const t of tokens) if (t.p >= 0) { note(t.p, t.k, t.f); if (t.fix) spot(t.p, t.k).fixed = true; }
  spoolSteps(T, out.plates);
  for (const x of out.plates) for (const u of x.uses) note(x.p, u.place, tokens[u.t].f);
  tokens.forEach((t, i) => { if (t.buy && out.plates.some(x => x.uses.some(u => u.t === i))) more[t.f]++; });
  const seen = {}, sum = new Map(), ordered = out.plates.slice().sort((a, b) => a.end - b.end);
  for (const x of ordered) { x.cab = new Set(); for (const [i, q] of x.c.list) { const s = sum.get(i) || 0; if (T.sets) { for (const m of T.marks[i]) if (m.from < s + q && m.to > s) x.cab.add(m.k + 1); } else for (let j = s; j < s + q; j++) x.cab.add(Math.floor(j / parts[i].qty) + 1); sum.set(i, s + q); } }
  for (const x of out.plates) {
    const q = printers[x.p], cl = T.classes[T.cls[x.p]], g = {}, base = q.id + ':' + x.c.list.map(([i, n]) => parts[i].id + '×' + n).join('+');
    x.r.F.forEach((f, j) => { g[codes[f]] = Math.round(x.r.G[j] * 10) / 10; q.grams[codes[f]] = Math.round(((q.grams[codes[f]] || 0) + x.r.G[j]) * 10) / 10; });
    const lay = pack(cl.bed, x.c.list.map(([i, n]) => [parts[i].w, parts[i].d, n, parts[i].solid]), x.r.F.length > 1, tries, !!T.day);
    seen[base] = (seen[base] || 0) + 1;
    
    q.idle += Math.max(0, x.start - (q.plates.length ? x.before + CHANGE : 0)); q.minutes = r1(x.end);
    q.plates.push({ no: 0, of: 0, name: '', key: base + (seen[base] > 1 ? '#' + seen[base] : ''), body: codes[x.r.F[0]], colors: [...new Set(x.c.list.map(([i]) => cl.parts[i].body))], start: r1(x.start), end: r1(x.end), minutes: r1(x.end - x.start), grams: g,
      fils: x.r.F.map(f => ({ code: codes[f], place: (x.uses.find(u => tokens[u.t].f === f) || { place: 0 }).place })), parts: x.c.list.map(([i, n]) => ({ id: parts[i].id, name: parts[i].name, qty: n })),
      items: lay.items.map(s => ({ id: parts[x.c.list[s.ref][0]].id, x: s.x, y: s.y, rot: s.rot })), tower: lay.tower, changes: x.r.changes, color: x.r.color, mix: x.r.mix, turn: x.turn, sharing: plain ? '' : sharing(T, out.plates, x), cabinets: [...x.cab].sort((a, b) => a - b), before: x.steps,
      runsOut: x.dry ? { code: codes[x.dry.f], place: x.dry.place, next: x.dry.next, auto: x.dry.auto } : null });
  }
  for (const q of printers) { q.idle = r1(q.idle); q.places.sort((a, b) => a.no - b.no); q.plates.forEach((x, i) => { x.no = i + 1; x.of = q.plates.length; x.name = `${i + 1} of ${q.plates.length}`; }); }
  // spools that were loaded early belong to the first plate's steps
  const spools = codes.map((c, f) => { const grams = r1(printers.reduce((a, q) => a + (q.grams[c] || 0), 0)), need = more[f] ? Math.max(T.need[f], T.have[f]) + more[f] : T.need[f]; return { code: c, grams, have: T.have[f], need, buy: T.more[f] + more[f], added: T.plus[f], used: tokens.filter((t, i) => t.f === f && out.plates.some(x => x.uses.some(u => u.t === i))).length }; }).filter(s => s.used > 0);
  const b = T.day ? { printers: 0, spools: 0, each: {} } : bound(T, more), notes = [];
  for (const q of printers) if (q.plates.length && !TimeModel.sure(q.bed)) notes.push(printers.some(x => x.plates.length && TimeModel.sure(x.bed)) ? `Times for the ${Fit.BEDS[q.bed].name} are less certain than for the other printers.` : `Times for the ${Fit.BEDS[q.bed].name} are estimates from its speed settings. A print can take a good deal longer.`);
  return { minutes: r1(out.M), start: T.input.start || 0, cabinets: [...out.done].map((d, i) => ({ n: i + 1, done: r1(d), ...(T.sets ? { name: T.sets[i].name } : {}) })), bound: { printers: r1(b.printers), spools: r1(b.spools), each: b.each }, printers, spools, unplaced: unplaced(T), notes: [...new Set(notes)], cost: sol.cost };
}
const full = c => grams1(Filaments.get(c).type);
// what is on a spool still, for people: in steps of 10 g. left: of the grams that are counted on
const onSpool = (c, left) => Math.max(10, Math.round((full(c) + USED_LESS - (full(c) - left) / MARGIN) / 10) * 10);
// The steps for a person: load, move, take out. Every spool stays in a place from its first to its last use there; from these stays follows
// who has to be done when. A spool goes straight from printer to printer when the first one stands still then, else it is taken out at a plate change before.
function spoolSteps(T, plates) {
  const { P, tokens, codes } = T, stays = tokens.map(() => []), spots = new Map(), spot = (p, k) => { const y = p * 100 + k; return spots.get(y) || spots.set(y, []).get(y); };
  const stay = (t, p, k, x, spare) => { const s = { t, p, k, first: x, last: x, spare }; stays[t].push(s); spot(p, k).push(s); };
  tokens.forEach((t, i) => { if (t.p >= 0 && (P[t.p].loaded || [])[t.k - 1] === codes[t.f]) stay(i, t.p, t.k, null, false); });      // set by hand but not in the printer yet: a load step at its first use
  for (const x of plates) for (const u of x.uses) {
    const l = stays[u.t], s = l[l.length - 1], o = spot(x.p, u.place);
    if (s && s.p === x.p && s.k === u.place && o[o.length - 1] === s) s.last = x; else stay(u.t, x.p, u.place, x, u.spare);
  }
  const step = (x, s, front) => { s.at = Math.round(s.at); if (front) x.steps.unshift(s); else x.steps.push(s); }, name = t => codes[tokens[t].f];
  // a spool of this job that sits where another one was set by hand: it comes out before the first plate, so it is free for its new place
  const early = new Set();
  P.forEach((q, p) => (q.loaded || []).forEach((c, i) => {
    if (!c || q.off || !codes.includes(c) || spot(p, i + 1).some(s => s.first === null)) return;
    const x = plates.filter(x => x.p === p).sort((a, b) => a.start - b.start)[0]; if (x) { early.add(p * 100 + i + 1); step(x, { kind: 'remove', code: c, place: i + 1, at: x.at }); }
  }));
  for (const x of plates.slice().sort((a, b) => a.at - b.at || a.turn - b.turn)) for (const u of x.uses) {
    const l = stays[u.t], i = l.findIndex(s => s.first === x && s.p === x.p && s.k === u.place); if (i < 0) continue;
    const s = l[i], old = l[i - 1], line = spot(s.p, s.k), j = line.indexOf(s), here = line[j - 1];
    // what is still in the place
    if (here && !s.spare && !here.out) { here.out = true; step(x, { kind: 'remove', code: name(here.t), place: s.k, at: x.at }); }
    if (!here && !s.spare) { const c = (P[s.p].loaded || [])[s.k - 1]; if (c && !P[s.p].off && !early.has(s.p * 100 + s.k)) step(x, { kind: 'remove', code: c, place: s.k, at: x.at }); }
    const more = s.spare ? { spare: true } : {};
    // (fresh: a new spool, and there is one that was opened before, so it has to be said. left: one of several that were opened, known by what is on it still)
    const opened = (i, t = tokens[i]) => t.p >= 0 || t.gone > 0 || stays[i].some(z => z.first && z.first.start < x.start), others = tokens.some((o, i) => i !== u.t && o.f === tokens[u.t].f && opened(i)), which = others && opened(u.t) && !s.spare ? { left: onSpool(codes[tokens[u.t].f], u.left) } : {};
    if (!old) { const t = tokens[u.t], fresh = !t.gone && t.p < 0 && others; step(x, { kind: 'load', code: name(u.t), place: s.k, at: here || s.spare || (P[s.p].loaded || [])[s.k - 1] ? x.at : 0, ...more, ...(fresh ? { fresh: true } : which) }); continue; }
    const at = Math.max(x.at, old.last ? old.last.end : 0);
    if (old.out) { step(x, { kind: 'load', code: name(u.t), place: s.k, at, ...more, ...which }); continue; }
    old.out = true;
    const after = spot(old.p, old.k)[spot(old.p, old.k).indexOf(old) + 1], busy = plates.find(y => y.p === old.p && y.start < at && y.end > at);
    let y = busy && busy !== x ? busy : null;
    if (after && after.first && !after.spare && Math.round(after.first.at) <= Math.round(at) && (!y || after.first.at <= y.at)) y = after.first;
    if (y) { step(y, { kind: 'remove', code: name(u.t), place: old.k, at: Math.max(y.at, y.before), to: P[s.p].id }, true); step(x, { kind: 'load', code: name(u.t), place: s.k, at, ...more, ...which }); }
    else step(x, { kind: 'move', code: name(u.t), place: s.k, from: P[old.p].id, fromPlace: old.k, at, ...more });
  }
}
// What its second filaments are for. Where a part alone takes more of them than the printer holds, a look with fewer helps: the first of these without which it takes less (way: printplan.js, wayOut)
const WAYS = [['theme', /^art:/], ['label', /^labels_text$/], ['bins', /^bin_(words|labels_text)$/], ['names', /_(jmarks|names)$/], ['lever', /_lever$/], ['lock', /^lock_(top|bar)_marks$/]];
function unplaced(T) {
  const { P, parts, codes, input } = T, rank = ['without', 'fixed', 'none', 'off', 'places', 'type', 'mix', 'size'], over = [], room = w => w.kind === 'places' ? P[w.k].places : 0;
  const out = parts.map((e, i) => i).filter(i => !T.allowed[i].length).map(i => {
    const w = P.map((p, k) => ({ ...T.why(k, i), k })).sort((a, b) => rank.indexOf(a.kind) - rank.indexOf(b.kind) || room(b) - room(a))[0] || { kind: 'off' }, f = w.f === undefined ? '' : label(codes[w.f]), name = w.p === undefined ? '' : P[w.p].name;
    const x = { id: parts[i].id, name: parts[i].name, qty: parts[i].all, why: '', fix: null, ...(T.sets ? { cabinets: T.marks[i].map(m => m.k + 1) } : {}) };
    if (w.kind === 'without') { x.why = `needs ${f}, which is kept out of ${name}`; x.fix = { text: `Allow ${f} in ${name} again`, change: { without: (input.without || []).filter(q => !(q.printer === P[w.p].id && q.code === codes[w.f])) } }; }
    if (w.kind === 'fixed') { x.why = `needs ${f}, which is set to stay in another printer`; x.fix = { text: `Let the planner decide where ${f} goes`, change: { fixed: (input.fixed || []).filter(q => q.code !== codes[w.f]) } }; }
    if (w.kind === 'off') { x.why = 'no printer that can print it is part of this job'; if (w.p !== undefined) x.fix = { text: `Use ${name} for this job`, change: { printers: P.map(p => p.id === P[w.p].id ? { ...p, off: false } : p) } }; }
    if (w.kind === 'none') { x.why = `needs ${f}, and no spool of it is listed`; x.fix = { text: `Add a spool of ${f}`, change: { spools: { ...input.spools, [codes[w.f]]: 1 } } }; }
    // a filament that goes only into certain places, and this printer is set up with fewer (H3C: TPU 75A goes into place 8)
    const inside = (p, i) => T.classes[T.cls[p]].parts[i].F.filter(f => T.goes[p][f].some(k => k <= P[p].places)), lone = w.kind === 'places' ? T.classes[T.cls[w.p]].parts[i].F.find(q => !T.goes[w.p][q].length) : undefined, at = lone === undefined ? [] : [].concat(Facts.feed(P[w.p].bed, T.type[lone])).filter(Number.isInteger);
    if (at.length) { x.why = `needs ${label(codes[lone])}. That goes into place ${at.length > 1 ? `${at.slice().sort((a, b) => a - b).slice(0, -1).join(', ')} or ${Math.max(...at)}` : at[0]}, and ${name} is set up with ${P[w.p].places === 1 ? 'one spool place' : `${P[w.p].places} spool places`}`; }
    else if (w.kind === 'places' && inside(w.p, i).length > P[w.p].places) { const e = T.classes[T.cls[w.p]].parts[i], n = f => new Set([e.body, ...e.subs.filter((c, k) => c && !f(parts[i].subs[k].part || ''))]).size, q = WAYS.find(([, re]) => n(s => re.test(s)) < n(() => false)); if (q) x.way = q[0]; over.push({ x, p: w.p, n: inside(w.p, i).length }); }
    else if (w.kind === 'places') { x.why = `needs more free spool places than ${name} has left`; const mine = (input.fixed || []).filter(q => q.printer === P[w.p].id); if (mine.length) x.fix = { text: `Let the planner decide the spools in ${name}`, change: { fixed: (input.fixed || []).filter(q => q.printer !== P[w.p].id) } }; }
    if (w.kind === 'type') x.why = `Bambu Studio has no settings for ${[...new Set(T.classes.flatMap(c => [c.parts[i].body, ...c.parts[i].subs.filter(Boolean)]))].filter(c => !P.some(p => Filaments.has(p.bed, Filaments.get(c).type))).map(label).join(' and ') || 'its filaments together'} on these printers`;
    if (w.kind === 'mix') x.why = 'has rubber feet printed into it, and none of these printers can do that at this size';
    if (w.kind === 'size') x.why = 'is too big for these printers';
    return x;
  });
  // (one sentence for all that one change of the look helps)
  for (const { x, p } of over) { const l = over.filter(o => o.p === p && o.x.way === x.way).map(o => o.n), n = Math.max(...l); x.why = `needs ${Math.min(...l) < n ? 'up to ' : ''}${n} filaments at once, and ${P[p].name} holds ${P[p].places}`; }
  return out;
}

// ---------------------------------------------------------------- calls
const EMPTY = { list: [], skip: null, cost: 0 };
const homeOf = (T, res) => { const at = new Map(T.parts.map((e, i) => [e.id, i])); return new Set(res.printers.flatMap(q => { const p = T.P.findIndex(x => x.id === q.id); return q.plates.map(x => p + ':' + x.parts.map(e => [at.get(e.id), e.qty]).sort((a, b) => a[0] - b[0]).map(e => e.join('x')).join('+')); })); };
// the better of: spools set by hand in use, or left idle
function variants(T, list, before = Infinity) {      // before: minutes of the plan it comes from; not longer than that if there is a way
  const fix = T.tokens.map((t, k) => k).filter(k => T.tokens[k].fix), sets = [null, ...fix.map(k => new Set([k])), ...(fix.length > 1 ? [new Set(fix)] : [])];
  return sets.filter(s => !s || T.todo.every(i => T.allowed[i].some(p => T.classes[T.cls[p]].parts[i].F.every(f => T.byCode[f].some(t => !s.has(t) && (!T.tokens[t].fix || T.tokens[t].p === p))))))
    .map(skip => ({ list, skip, cost: run(T, list, skip), late: Math.max(0, run.M - before - 1), miss: run.miss })).filter(x => Number.isFinite(x.cost)).sort((a, b) => a.miss - b.miss || a.late - b.late || a.cost - b.cost)[0];
}
const size = T => T.todo.reduce((a, i) => a + T.parts[i].all, 0);
const steps = (T, k) => Math.round(k * Math.min(1, 60 / Math.max(20, size(T))) );
function search(input, opts) {
  const o = opts || {}, T = prepare(input), rounds = []; let best = null, k = 0, done = !T.todo.length, starts = null, total = 1;
  let limit = Infinity;
  const home = o.from ? homeOf(T, o.from) : null, take = s => {
    if (home) s = { ...s, cost: run(T, s.list, s.skip, null, home) };      // as found, or counted without the plates that stay
    if (best && !(s.cost < best.cost - 1e-6)) return;
    if (limit < Infinity) { run(T, s.list, s.skip); if (run.miss || run.M > limit) return; }      // cheaper but longer than the plan on the screen: no
    best = s;
  };
  const open = () => {
    if (o.from) { best = variants(T, fromResult(T, o.from), o.from.minutes); best.cost = run(T, best.list, best.skip, null, home); if (!run.miss) limit = Math.max(o.from.minutes, run.M) + 0.5; rounds.push(() => anneal(T, best, { steps: steps(T, 60000), hot: 0.01, seed: 11, home, keep: true })); if (!o.gentle) for (const i of [0, 1]) rounds.push(() => anneal(T, variants(T, (starts = starts || starts1())[Math.min(i, starts.length - 1)]), { steps: steps(T, 110000), hot: 0.05, seed: 7 + i })); }
    else { starts = starts1(); starts.slice(0, 2).forEach((l, i) => rounds.push(() => anneal(T, variants(T, l), { steps: steps(T, 110000), hot: 0.05, seed: 7 + i }))); rounds.push(() => anneal(T, best, { steps: steps(T, 60000), hot: 0.01, seed: 3 })); best = variants(T, starts[0]); }
    total = rounds.length;
  };
  const starts1 = () => firstPlans(T, 60).map(l => ({ l, v: run(T, l) })).sort((a, b) => a.v - b.v).map(x => x.l);
  let cur = null;
  return {
    step(ms) {
      const until = now() + ms;
      if (done) return true;
      if (!total || !best) { open(); if (now() > until) return false; }
      while (rounds.length || cur) {
        if (!cur) cur = rounds.shift()();
        const end = cur.step(until); take(cur.best());
        if (!end) return false;
        cur = null; k++;
      }
      const d = divide(T, best, home); if (d) take(d);
      return done = true;
    },
    result: () => describe(T, best || EMPTY), get progress() { return done ? 1 : (k + (cur ? cur.progress : 0)) / total; },
  };
}
function plan(input, opts) { const s = search(input, opts); while (!s.step(1e9)); return s.result(); }
// the answer right after a tap: start from the plan on the screen
function quickSol(T, res, n) {
  if (!T.todo.length) return EMPTY;
  const v = variants(T, fromResult(T, res), res.minutes), home = homeOf(T, res), a = anneal(T, v, { keep: true, steps: Math.round(n * Math.min(1, 40 / Math.max(20, size(T)))), hot: 0.012, seed: 9, home });
  a.step(Infinity); const b = a.best(); b.cost = run(T, b.list, b.skip); return b.cost < v.cost ? b : v;
}
const QUICK = 12000, SHORT = 1500;
function quickBest(T, res) {      // also the short search effects() uses, so its promise is kept
  const len = s => { run(T, s.list, s.skip); return run.M + run.miss * 1e6; }, a = quickSol(T, res, QUICK), b = quickSol(T, res, SHORT);
  return a !== EMPTY && len(b) < len(a) ? b : a;
}
function quick(input, res, plain) { return res ? describe(prepareOnce(input), quickBest(prepareOnce(input), res), plain) : (T => describe(T, T.todo.length ? firstPlans(T, 20).map(l => variants(T, l)).sort((a, b) => a.cost - b.cost)[0] : EMPTY))(prepare(input)); }
// the same plates once more, for an input that changed a little (a part more on one, another start): nothing is moved that still goes where it is. For steps.js
function settle(input, res) { const T = prepare(input); return describe(T, T.todo.length ? variants(T, fromResult(T, res)) : EMPTY); }
let last = null;
function prepareOnce(input) { if (!last || last.input !== input) last = prepare(input); return last; }

const byHand = {
  add(input, printer, place, code) { return { ...input, added: { ...input.added, [code]: ((input.added || {})[code] || 0) + 1 }, without: (input.without || []).filter(w => !(w.printer === printer && w.code === code)), fixed: [...(input.fixed || []).filter(f => !(f.printer === printer && f.place === place)), { printer, place, code }] }; },
  move(input, from, to, place, code) { const out = p => { const i = (p.loaded || []).indexOf(code); return p.id === from && from !== to && i >= 0 ? { ...p, loaded: p.loaded.map((c, k) => k === i ? null : c) } : p; };
    return { ...input, printers: input.printers.map(out), without: (input.without || []).filter(w => !(w.printer === to && w.code === code)), fixed: [...(input.fixed || []).filter(f => !(f.printer === to && f.place === place) && !(f.printer === from && f.code === code)), { printer: to, place, code }] }; },
  keep(input, printer, place, code) { return byHand.move(input, printer, printer, place, code); },
  remove(input, printer, code) { return { ...input, printers: input.printers.map(p => p.id === printer && (p.loaded || []).includes(code) ? { ...p, loaded: p.loaded.map(c => c === code ? null : c) } : p), fixed: (input.fixed || []).filter(f => !(f.printer === printer && f.code === code)), without: [...(input.without || []).filter(w => !(w.printer === printer && w.code === code)), { printer, code }] }; },
  release(input, printer, code) { const hit = f => (!printer || f.printer === printer) && (!code || f.code === code); return { ...input, fixed: (input.fixed || []).filter(f => !hit(f)), without: (input.without || []).filter(f => !hit(f)) }; },
};
const KEYS = ['spools', 'added', 'fixed', 'without', 'printers', 'look', 'awake'];
const apply = (input, change) => change.parts ? change : { ...input, ...change };
const diff = (a, b) => Object.fromEntries(KEYS.filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map(k => [k, clone(b[k] === undefined ? null : b[k])]));

function compare(a, b) {
  return { sooner: a.minutes - b.minutes, printers: b.printers.map(q => {
    const o = a.printers.find(x => x.id === q.id), had = new Set(o ? o.plates.map(x => x.key) : []), plates = q.plates.filter(x => !had.has(x.key)).map(x => x.no);
    return { id: q.id, changed: plates.length > 0 || !o || o.plates.length !== q.plates.length || o.off !== q.off, plates };
  }) };
}
// a free place of this printer for this filament, not used in the plan if there is one
function freePlace(input, res, printer, code) {
  const p = input.printers.find(x => x.id === printer), q = res.printers.find(x => x.id === printer), only = (Facts.PLACES[p.bed] || {}).only || {}, type = Filaments.get(code).type, feed = Facts.feed(p.bed, type);
  const ok = q.places.filter(x => (feed === 'outside' ? x.outside : !x.outside) && (!Array.isArray(feed) || feed.includes(x.no)) && (!only[x.no] || only[x.no].includes(type)) && !x.fixed);
  const e = ok.find(x => !x.codes.length); if (e) return e.no;
  if (feed === 'outside' && p.places > 1) return p.places + 1;
  return ok.length ? ok.slice().sort((a, b) => a.codes.length - b.codes.length || b.no - a.no)[0].no : 0;
}
const enough = (res, saves) => saves >= LEAST && saves >= SHARE * res.minutes;
function suggest(input, res) {
  if (input.sets && res.printers.reduce((a, q) => a + q.plates.length, 0) > 40) return suggestMany(input, res);
  const todo = [], found = [], look = input.look || {}, on = input.printers.filter(p => !p.off), T = prepare(input);
  const tryOut = (s, next) => { const r = quick(next, res, true), saves = res.minutes - r.minutes; return { ...s, minutes: r.minutes, saves, change: diff(input, next), r }; };
  const keep = s => { if (enough(res, s.saves) && s.r.unplaced.length <= res.unplaced.length) { delete s.r; found.push(s); } return s; };
  // free: what was set by hand, a printer that is left out, a plate changed a little later in the evening
  for (const p of input.printers) if (p.off) todo.push(() => keep(tryOut({ kind: 'free', text: `Use ${p.name} for this job too`, looks: null }, { ...input, printers: input.printers.map(x => x.id === p.id ? { ...x, off: false } : x) })));
  for (const f of input.fixed || []) if (on.some(p => p.id === f.printer)) todo.push(() => keep(tryOut({ kind: 'free', text: `Let the planner move the ${label(f.code)} spool out of ${on.find(p => p.id === f.printer).name}`, looks: null }, byHand.release(input, f.printer, f.code))));
  for (const f of input.without || []) if (on.some(p => p.id === f.printer)) todo.push(() => keep(tryOut({ kind: 'free', text: `Allow ${label(f.code)} in ${on.find(p => p.id === f.printer).name} again`, looks: null }, byHand.release(input, f.printer, f.code))));
  if (input.awake && input.awake.from < input.awake.to) for (const late of [30, 60, 120]) todo.push(() => {
    if (found.some(s => s.late)) return; const to = Math.min(1430, input.awake.to + late); if (to <= input.awake.to) return;
    const s = tryOut({ kind: 'free', looks: null, late }, { ...input, awake: { ...input.awake, to } });
    const t = s.r.printers.flatMap(q => q.plates.map(x => ({ q, x, m: (s.r.start + x.start) % 1440 }))).filter(e => e.x.no > 1 && e.m > input.awake.to && e.m <= to)[0];
    if (t) { s.text = `Change a plate on ${t.q.name} at about ${clock(t.m)} instead of the next morning`; keep(s); }
  });
  // one more spool: of the filaments that hold the plan up most
  const each = Object.entries(res.bound.each || {}).filter(([c]) => T.byCode[T.codes.indexOf(c)].filter(t => !T.tokens[t].buy).length < on.length && res.spools.some(s => s.code === c)).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]);
  const more = (inp, r0, code) => {
    // where the plan would use it most
    const r = quick({ ...inp, added: { ...inp.added, [code]: ((inp.added || {})[code] || 0) + 1 } }, r0);
    const use = q => (q.grams[code] || 0), old = id => r0.printers.find(q => q.id === id), at = r.printers.filter(q => !q.off && use(q) > 0).sort((a, b) => (use(b) - use(old(b.id))) - (use(a) - use(old(a.id))))[0];
    if (!at) return null;
    const place = freePlace(inp, r0, at.id, code); if (!place) return null;
    const next = byHand.add(inp, at.id, place, code);
    return { next, printer: at, grams: Math.round(use(at) - 0) };
  };
  const nth = code => { const s = res.spools.find(s => s.code === code); return ordinal(Math.max(s.have, s.need) + s.added + 1); };
  const single = {};
  if (on.length > 1) for (const code of each) todo.push(() => { const m = more(input, res, code); if (!m) return; const s = tryOut({ kind: 'spool', text: `Add a ${nth(code)} spool of ${label(code)} to ${m.printer.name}`, looks: null, codes: [code] }, m.next); s.grams = gramsAt(s.r, m.printer.id, code); single[code] = s.saves; keep(s); });
  if (on.length > 1) for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) if (each[b]) todo.push(() => {
    const A = each[a], B = each[b], m = more(input, res, A); if (!m) return; const mid = quick(m.next, res), n = more(m.next, mid, B); if (!n) return;
    const s = tryOut({ kind: 'spool', text: `Add a ${nth(A)} spool of ${label(A)} to ${m.printer.name} and a ${nth(B)} spool of ${label(B)} to ${n.printer.name}`, looks: null, codes: [A, B] }, n.next);
    s.grams = gramsAt(s.r, m.printer.id, A) + gramsAt(s.r, n.printer.id, B);
    if (s.saves > 1.25 * Math.max(0, single[A] || 0, single[B] || 0) + LEAST) keep(s);
  });
  // the look: engraved names, another text color on a printer, one type of filament for two nearly equal colors
  const words = T.parts.some(e => e.subs.some(s => s.words)) && !look.names, uses = new Set(look.symbols ? [] : T.parts.flatMap(e => e.subs.map(s => s.use).filter(Boolean)));
  const stays = uses.size ? ` The unlock levers${uses.has('lock') ? ' and the lock symbols' : ''} keep their second color.` : '', CUT = `The part names${T.parts.some(e => /^CABINET BACK/.test(e.name) && e.subs.some(s => s.words)) ? ' and what is on the outside of the back' : ''} are cut into the parts, in the color of the part.${stays}`;
  if (uses.size) todo.push(() => {
    const lock = uses.has('lock'), a = lock && tryOut({ kind: 'look', text: 'Engrave the lock symbols and leave the unlock levers plain', looks: `The lock symbols are cut into the surface, and the levers are in the color of the slider.${words ? ' The part names keep their second color.' : ''}`, codes: ['symbols'] }, { ...input, look: { ...look, symbols: 'engraved' } });
    const b = tryOut({ kind: 'look', text: lock ? 'Leave out the lock symbols and leave the unlock levers plain' : 'Leave the unlock levers plain', looks: `${lock ? 'The cabinet has no lock symbols, and the' : 'The'} levers are in the color of the slider.${words ? ' The part names keep their second color.' : ''}`, codes: ['symbols'] }, { ...input, look: { ...look, symbols: 'none' } });
    if (a) keep(a); if (!a || b.saves - a.saves >= Math.max(LEAST, SHARE * res.minutes)) keep(b);
  });
  if (words) {
    todo.push(() => {
      const cut = tryOut({ kind: 'look', text: 'Engrave the part names instead of printing them in a second color', looks: CUT, codes: ['names'] }, { ...input, look: { ...look, names: 'engraved' } }), no = tryOut({ kind: 'look', text: 'Leave out the part names', looks: `The parts carry no names. The instructions still show which is which.${stays}`, codes: ['names'] }, { ...input, look: { ...look, names: 'none' } });
      keep(cut); if (no.saves - cut.saves >= Math.max(LEAST, SHARE * res.minutes)) keep(no);
    });
    if (on.length > 1) for (const p of on) todo.push(() => {
      const cl = T.classes[T.cls[input.printers.indexOf(p)]], inks = [...new Set(cl.parts.flatMap((e, i) => T.parts[i].subs.map((s, k) => s.words ? e.subs[k] : null)).filter(Boolean))], main = inks.sort((a, b) => count(T, cl, b) - count(T, cl, a))[0]; if (!main) return;
      const bodies = [...new Set(cl.parts.filter((e, i) => T.parts[i].subs.some((s, k) => s.words && e.subs[k] === main)).map(e => e.body))], fam = Filaments.get(main).family;
      const can = T.codes.filter(c => c !== main && Filaments.get(c).family === fam && !bodies.includes(c) && bodies.every(b => contrast(Filaments.get(b).hex, Filaments.get(c).hex) >= 1.8));
      let best = null;
      for (const c of can.slice(0, 3)) { const s = tryOut({ kind: 'look', text: `Print the part names in ${label(c)} instead of ${label(main)} on ${p.name}`, looks: `Names on the parts from ${p.name} are ${Filaments.get(c).name} instead of ${Filaments.get(main).name}. They are hard to see once the cabinet is together.`, text1: true }, { ...input, look: { ...look, textAs: { ...look.textAs, [p.id]: { ...(look.textAs || {})[p.id], [main]: c } } } }); if (!best || s.saves > best.saves) best = s; }
      if (best) keep(best);
    });
  }
  if (words && on.length > 1) for (const code of each.filter(c => T.parts.some(e => e.body === c)).slice(0, 1)) todo.push(() => {
    const cut = { ...input, look: { ...look, names: 'engraved' } }, r0 = quick(cut, res), m = more(cut, r0, code); if (!m) return;
    const s = tryOut({ kind: 'look', text: `Engrave the part names and add a ${nth(code)} spool of ${label(code)} to ${m.printer.name}`, looks: CUT, two: true, codes: [code, 'names'] }, m.next);
    s.grams = gramsAt(s.r, m.printer.id, code);
    if (s.saves > 1.25 * Math.max(0, single[code] || 0, res.minutes - r0.minutes) + LEAST) keep(s);
  });
  const F = T.codes.map(c => Filaments.get(c));
  F.forEach((a, i) => F.forEach((b, j) => {
    if (i === j || a.family !== b.family || a.type === b.type || contrast(a.hex, b.hex) > 1.25 || far(a.hex, b.hex) > 60 || use(res, b.code) < use(res, a.code)) return;
    todo.push(() => keep(tryOut({ kind: 'look', text: `Use ${b.label} for the parts in ${a.label} too, so one spool does both`, looks: `Parts in ${a.label} are printed in ${b.label}: nearly the same color, another surface.` }, { ...input, look: { ...look, same: { ...look.same, [a.code]: b.code } } })));
  }));
  const worth = s => s.saves * (s.kind === 'free' ? 1.15 : 1);
  return {
    step(ms) { const until = now() + ms; while (todo.length) { todo.shift()(); if (now() > until) return !todo.length; } return true; },
    list() {
      const out = [], texts = new Set();
      for (const s of found.slice().sort((a, b) => worth(b) - worth(a))) {
        if (s.text1 && texts.has('ink')) continue; if (s.text1) texts.add('ink');             // one printer with another text color is enough at a time
        if (s.codes && s.codes.length === 1 && out.some(o => o.codes && o.codes.length === 1 && o.codes[0] === s.codes[0])) continue;      // names: engraved or none, not both
        if (s.codes && s.codes.length > 1 && out.some(o => o.kind === s.kind && o.codes && o.saves > 0.85 * s.saves)) continue;
        out.push(s); if (out.length === 4) break;
      }
      return out.map(({ kind, text, saves, minutes, grams, looks, change }) => ({ kind, text, saves, minutes, ...(grams === undefined ? {} : { grams: Math.round(grams) }), looks, change }));
    },
  };
}
// the same for many cabinets, where trying a change means planning all of it again: only the few changes that can save days
function suggestMany(input, res) {
  const T = prepare(input), look = input.look || {}, on = input.printers.filter(p => !p.off), found = [], todo = []; let cur = null, at = null, n = 0;
  const add = (s, next) => todo.push([s, next]);
  // one spool in every printer, of the filaments that nearly all of it needs
  const users = f => input.printers.filter((p, k) => !p.off && T.parts.some((e, i) => T.okP[i][k] && T.classes[T.cls[k]].parts[i].F.includes(f))).length;
  const lack = T.codes.map((c, f) => ({ c, all: users(f) === on.length, more: users(f) - T.byCode[f].filter(t => !T.tokens[t].buy).length, hold: (res.bound.each || {})[c] || 0 })).filter(x => x.more > 0 && x.hold > 0.4 * res.bound.printers && res.spools.some(s => s.code === x.c));
  if (lack.length) add({ kind: 'spool', text: `Have ${lack.length > 1 ? 'spools' : 'a spool'} of ${lack.map(x => label(x.c)).join(' and ')} for every printer${lack.every(x => x.all) ? '' : ' that needs it'}`, looks: null }, { ...input, added: { ...input.added, ...Object.fromEntries(lack.map(x => [x.c, ((input.added || {})[x.c] || 0) + x.more])) } });
  for (const p of input.printers) if (p.off) add({ kind: 'free', text: `Use ${p.name} for this job too`, looks: null }, { ...input, printers: input.printers.map(x => x.id === p.id ? { ...x, off: false } : x) });
  if (T.parts.some(e => e.subs.some(s => s.words)) && !look.names) add({ kind: 'look', text: 'Engrave the part names instead of printing them in a second color', looks: 'The part names are cut into the parts, in the color of the part.' }, { ...input, look: { ...look, names: 'engraved' } });
  const all = todo.length;
  return {
    get progress() { return all ? (n + (cur ? cur.progress : 0)) / all : 1; },
    step(ms) {
      const until = now() + ms;
      while (cur || todo.length) {
        if (!cur) { at = todo.shift(); cur = search(at[1]); }
        if (!cur.step(Math.max(1, until - now()))) return false;
        const r = cur.result(), saves = res.minutes - r.minutes; cur = null; n++;
        if (enough(res, saves) && r.unplaced.length <= res.unplaced.length) found.push({ ...at[0], minutes: r.minutes, saves, change: diff(input, at[1]) });
        if (now() > until) return !todo.length;
      }
      return true;
    },
    list: () => found.slice().sort((a, b) => b.saves - a.saves),
  };
}
const count = (T, cl, c) => cl.parts.reduce((a, e, i) => a + (e.subs.includes(c) ? T.parts[i].all : 0), 0);
const gramsAt = (r, id, code) => (r.printers.find(q => q.id === id).grams[code] || 0), use = (res, c) => (res.spools.find(s => s.code === c) || { grams: 0 }).grams;
const clock = m => { const r = Math.round(m / 5) * 5, h = Math.floor(r / 60) % 24; return `${h % 12 || 12}:${String(r % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lum = h => rgb(h).map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, far = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(...x.map((v, i) => v - y[i])); };
// what one more spool in this place of this printer would do
function effects(input, res, { printer, place }) {
  const p = input.printers.find(x => x.id === printer), q = res.printers.find(x => x.id === printer), only = ((Facts.PLACES[p.bed] || {}).only || {})[place], out = [];
  for (const s of res.spools) {
    const type = Filaments.get(s.code).type, feed = Facts.feed(p.bed, type);
    if ((only && !only.includes(type)) || (Array.isArray(feed) && !feed.includes(place)) || (feed === 'outside') !== (place > p.places) || (q.places.some(x => x.fixed && x.codes.includes(s.code)))) continue;
    const next = byHand.add(input, printer, place, s.code), T = prepare(next), sol = quickSol(T, res, SHORT), o = { plates: [] }; run(T, sol.list, sol.skip, o); if (run.miss) continue;
    const saves = Math.round(res.minutes - o.M); if (saves >= 5) out.push({ code: s.code, saves, minutes: Math.round(o.M), change: diff(input, next) });
  }
  return out.sort((a, b) => b.saves - a.saves).slice(0, 3);
}

// what plater.js needs for the 3MF of one printer. partIds: input.parts ids in the order of the plan given to Plater.layout; parts that are not in this file stay out of `use`.
// range: [first, end] of its plates, for a file with only some of them.
function file(input, res, printerId, range) {
  const all = res.printers.find(x => x.id === printerId), q = range ? { ...all, plates: all.plates.slice(range[0], range[1]) } : all, T = prepare(input), cl = T.classes[T.cls[input.printers.findIndex(p => p.id === printerId)]];
  const use = [...new Set(q.plates.flatMap(x => x.parts.map(e => e.id)))].map(id => input.parts.findIndex(p => p.id === id)).sort((a, b) => a - b), ref = new Map(use.map((i, k) => [input.parts[i].id, k]));
  const order = []; for (const x of q.places) for (const c of x.codes) if (!order.includes(c) && q.plates.some(y => y.fils.some(f => f.code === c))) order.push(c);
  return { bed: q.bed, order, use, qty: use.map(i => q.plates.reduce((a, x) => a + ((x.parts.find(e => e.id === input.parts[i].id) || {}).qty || 0), 0)),
    parts: use.map(i => ({ body: cl.parts[i].body, subs: cl.parts[i].subs })),
    plates: q.plates.map(x => ({ name: x.name, items: x.items.map(s => ({ ref: ref.get(s.id), x: s.x, y: s.y, rot: s.rot })) })) };
}

const api = { plan, quick, settle, file, search, suggest, effects, apply, compare, change: byHand, owned, having, spoolsFor, full, onSpool, freePlace, CHANGE, LOAD, CARRY };
api._ = { nozzlesOf: (T, c, p) => { const cl = T.classes[T.cls[p]]; return TimeModel.nozzles(cl.bed, c.list.map(([i, q]) => ({ c: cl.parts[i].c, q, body: cl.parts[i].body, subs: cl.parts[i].subs }))); }, prepare, onPrinter, content, run, bound, awakeAt, packed, describe, pack };
if (node) module.exports = api; else root.Planner = api;

// ---------------------------------------------------------------- as a worker: one job at a time, a new one takes the place of the old
// in: { id, kind: 'search' | 'suggest' | 'effects', input, from, res, at }, { take: id } (stop looking, the best so far will do) or { stop: id }
// kind 'day' (dayplan.js): { input, from } gives { id, first: result }, { id, better: result } now and then and { id, done: result }; 'whatif': { input, res, change } and 'trade': { input, res } give { id, done }
// out: { id, progress }, { id, first: result }, { id, done: result or list } or { id, error }
if (typeof importScripts === 'function') {
  let cur = null, told = 0;
  const say = m => root.postMessage(m), go = me => {
    if (cur !== me) return;
    try {
      const end = me.job.step(50) || me.take;
      if (end) { cur = null; say({ id: me.id, done: /^(search|day)$/.test(me.kind) ? me.job.result() : me.job.list() }); return; }
      if (me.kind === 'search' && !me.shown) { me.shown = true; say({ id: me.id, first: me.job.result() }); }
      if (me.kind === 'day') { const v = me.job.version; if (v && v !== me.shown && (!me.shown || now() - me.at > 700)) { say({ id: me.id, [me.shown ? 'better' : 'first']: me.job.result() }); me.shown = v; me.at = now(); } }
      if (now() - told > 200) { told = now(); say({ id: me.id, progress: me.job.progress || 0 }); }
    } catch (e) { cur = null; say({ id: me.id, error: String(e && e.stack || e) }); return; }
    setTimeout(go, 0, me);
  };
  root.onmessage = ({ data: m }) => {
    if (m.take || m.stop) { if (cur && cur.id === (m.take || m.stop)) { if (m.take) cur.take = true; else cur = null; } return; }
    try {
      const D = root.DayPlan, job = m.kind === 'day' ? D.search(m.input, { from: m.from }) : m.kind === 'whatif' || m.kind === 'trade' ? { step: () => true, list: () => m.kind === 'trade' ? D.trade(m.input, m.res) : D.whatIf(m.input, m.res, m.change) } : m.kind === 'search' ? search(m.input, m.from ? { from: m.from } : {}) : m.kind === 'suggest' ? suggest(m.input, m.res) : { step: () => true, list: () => effects(m.input, m.res, m.at) };
      cur = { id: m.id, kind: m.kind, job }; go(cur);
    } catch (e) { say({ id: m.id, error: String(e && e.stack || e) }); }
  };
}
})(typeof self !== 'undefined' ? self : this);
