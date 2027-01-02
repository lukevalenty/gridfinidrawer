// The spools: where each one is, and how much has left it. A spool is one thing: when it goes into another printer it is gone from the first. What a plate took stays taken when the plan is made again, when the
// page is loaded again, and when the plate fails. Only what somebody does changes it: a plate is started or printed, one that was started is not printing after all, a spool is put in by hand (printroom.js).
//   state  { v, n, list: [{ id, c: filament, g: grams that left it, p: printer, k: place }], empty: { filament: how many were used up }, log: [what each plate did] }.  p: '' it lies on the shelf. A new one is in no list: how many there are, people say
//   start(S, rec, plate, o)   this plate is on its printer now, or was. plate { printer, fils: [{ code, place }], grams, load: [{ code, place, from, fresh, left, spare }], takeOut: [{ code, place }] }. What the plan said (load, takeOut) goes first. If it is not as the plan thought
//                             (another plate was started first, on another printer), then: the one that is in, one from the shelf, a new one if there is one, one from a printer that stands still, and else this person has one more than we knew
//                             o { cap(code): grams to count on in a new one, owned(code): how many people say they have, busy: Set of plates that print now }
//   undo(S, rec)  it did not start: grams and spools go back, if nobody took the spool away meanwhile      fail(S, rec, share, o)  only this share of it was printed
//   put(S, printer, [codes], o)   by hand: what is in it now.   fresh(S, printer, place)  a new one of the same is in this place   count(S, code, n)  so many there are now, the one in the printer too   only(S, [{ id, places }])  these are all the printers
//   plan(S)       for the planner: { at: { printer: { codes, gone } }, shelf: [{ code, gone }], empty }.   have(S, code, o)  how many there are, used up ones not counted
//   old(l, units, o)   from a time when only the plates were known: [{ rec, at, plate, share }], { printer: [codes] }
// A plain script: a global `Spools` in the page, with .now and .change(f) for what this browser keeps (gfd-spools-v1); module.exports in node.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, EXTRA = 1.05, NONE = 3, REST = 20, LOG = 60, STORE = 'gfd-spools-v1';      // EXTRA, NONE: as the planner counts: 5 % more than the estimate, and with less than 3 g a spool is empty. REST: nobody keeps a spool with less than that when another one goes in its place
const empty = () => ({ v: 1, n: 1, list: [], empty: {}, log: [] }), round = g => Math.round(g * 10) / 10;
const at = (S, p, k) => S.list.find(s => s.p === p && s.k === k), known = (S, c) => S.list.filter(s => s.c === c).length, have = (S, c, o) => Math.max(o.owned(c) - (S.empty[c] || 0), known(S, c));
const make = (S, c) => { const s = { id: S.n++, c, g: 0, p: '', k: 0 }; S.list.push(s); return s; };
function move(S, L, s, p, k) { if (s.p === p && s.k === k) return; if (L) L.move.push([s.id, s.p, s.k, p, k]); s.p = p; s.k = k; }
// puts it there; what was there lies on the shelf then
function set(S, L, s, p, k) { const was = at(S, p, k); if (was && was !== s) move(S, L, was, '', 0); move(S, L, s, p, k); }
// one of this color for printer p, when nobody said which: see start
function find(S, c, p, need, o, busy, not) {
  const ok = s => s.c === c && !not.has(s.id), left = s => o.cap(c) - s.g, shelf = S.list.filter(s => ok(s) && !s.p && left(s) >= NONE).sort((a, b) => (left(b) >= need) - (left(a) >= need) || left(a) - left(b))[0];
  return shelf || (have(S, c, o) > known(S, c) ? make(S, c) : S.list.filter(s => ok(s) && s.p && s.p !== p && !busy.has(s.id) && left(s) >= NONE).sort((a, b) => a.g - b.g)[0] || make(S, c));
}
const inUse = (S, o) => new Set(S.log.filter(l => o.busy && o.busy.has(l.rec)).flatMap(l => l.use.map(u => u[0])));
function start(S, rec, x, o) {
  if (S.log.some(l => l.rec === rec)) return; const L = { rec, use: [], move: [], made: [], gone: [] }, n0 = S.n, p = x.printer, busy = inUse(S, o), not = new Set(), fils = (x.fils || []).filter(f => f && f.code), load = (x.load || []).filter(l => !l.spare), grams = c => ((x.grams || {})[c] || 0) * EXTRA;
  const goes = new Set((x.takeOut || []).map(t => at(S, p, t.place)).filter((s, i) => s && s.c === x.takeOut[i].code).map(s => s.id)), there = s => o.cap(s.c) + 50 - s.g / EXTRA;      // (taken out first, so it is not the one that is meant, when the plan puts another one of its color in)
  const mine = fils.map(f => {
    const c = f.code, l = load.find(l => l.code === c), ok = s => s.c === c && !not.has(s.id), here = S.list.filter(s => ok(s) && s.p === p && !(l && goes.has(s.id))); let s;
    if (l && l.fresh) s = make(S, c); else s = here.find(s => s.k === f.place) || here[0] || l && l.from && S.list.find(s => ok(s) && s.p === l.from && !busy.has(s.id)) || l && l.left && S.list.filter(s => ok(s) && !s.p).sort((a, b) => Math.abs(there(a) - l.left) - Math.abs(there(b) - l.left))[0] || find(S, c, p, grams(c), o, busy, not);
    not.add(s.id); return [f, s];
  });
  for (const t of x.takeOut || []) { const s = at(S, p, t.place); if (s && s.c === t.code && !not.has(s.id)) move(S, L, s, '', 0); }
  for (const [f, s] of mine) set(S, L, s, p, f.place || 1);
  // a second one of a color, that goes on when the first is empty
  for (const l of load) { const f = fils.find(f => f.code === l.code); if (!f || l.place === (f.place || 1) || at(S, p, l.place) && at(S, p, l.place).c === l.code) continue; const s = l.fresh ? make(S, l.code) : l.from && S.list.find(s => s.c === l.code && !not.has(s.id) && s.p === l.from && !busy.has(s.id)) || find(S, l.code, p, 0, o, busy, not); set(S, L, s, p, l.place); }
  for (const [f, s0] of mine) {
    let s = s0, g = grams(f.code);
    for (let i = 0; i < 20; i++) {
      const left = Math.max(0, o.cap(f.code) - s.g); if (g <= left + NONE) { s.g = round(Math.min(o.cap(f.code), s.g + g)); L.use.push([s.id, round(Math.min(g, left))]); break; }
      // it runs empty on this plate. The next one goes on: one that is in the printer too, else one from the shelf or a new one, in the same place
      L.use.push([s.id, round(left)]); g -= left; const { p: p1, k } = s, next = S.list.find(y => y.c === f.code && !not.has(y.id) && y.p === p && o.cap(f.code) - y.g >= NONE) || find(S, f.code, p, g, o, busy, not);
      S.list.splice(S.list.indexOf(s), 1); L.gone.push({ ...s, g: o.cap(f.code), i: L.move.length }); S.empty[f.code] = (S.empty[f.code] || 0) + 1; not.add(next.id); if (next.p !== p) set(S, L, next, p1, k); s = next;
    }
  }
  for (const s of S.list.filter(s => !s.p && L.move.some(m => m[0] === s.id) && o.cap(s.c) - s.g < REST)) { S.list.splice(S.list.indexOf(s), 1); L.gone.push({ ...s, i: L.move.length }); S.empty[s.c] = (S.empty[s.c] || 0) + 1; }
  L.made = S.list.filter(s => s.id >= n0).map(s => s.id); S.log.push(L); S.log = S.log.slice(-LOG);
}
// one that was used up is not, after all. In its place, if that is free
function again(S, { i, ...s }) { if (S.empty[s.c] > 0 && !--S.empty[s.c]) delete S.empty[s.c]; if (at(S, s.p, s.k)) { s.p = ''; s.k = 0; } S.list.push(s); return s; }
const logOf = (S, rec) => S.log.find(l => l.rec === rec), drop = (S, s) => S.list.splice(S.list.indexOf(s), 1);
// the last of what it took comes back first
function fail(S, rec, share) {
  const L = logOf(S, rec); if (!L) return; const all = L.use.map(u => S.list.find(s => s.id === u[0]) || L.gone.find(s => s.id === u[0]) || {}), sum = {}; L.use.forEach((u, i) => { sum[all[i].c] = (sum[all[i].c] || 0) + u[1]; }); for (const c in sum) sum[c] *= 1 - Math.max(0, Math.min(1, share));
  for (let i = L.use.length; i--;) {
    const u = L.use[i], c = all[i].c, b = Math.min(u[1], sum[c] || 0); if (b <= 0) continue; sum[c] -= b; u[1] = round(u[1] - b); let s = S.list.find(s => s.id === u[0]); const g = L.gone.findIndex(s => s.id === u[0]);
    // (the one that was to go on is not needed yet: it lies on the shelf, and if it was new it is a new one again)
    if (!s) { if (g < 0) continue; const z = L.gone.splice(g, 1)[0], y = at(S, z.p, z.k); if (y) { if (y.g < 0.5 && L.made.includes(y.id)) drop(S, y); else move(S, null, y, '', 0); } s = again(S, z); }
    s.g = round(Math.max(0, s.g - b));
  }
  L.use = L.use.filter(u => u[1] > 0);
}
function undo(S, rec) {
  const L = logOf(S, rec); if (!L) return; S.log.splice(S.log.indexOf(L), 1); for (const [id, g] of L.use) { const s = S.list.find(s => s.id === id) || L.gone.find(s => s.id === id); if (s) s.g = round(Math.max(0, s.g - g)); }
  // backwards, step by step. What somebody else has moved since then stays where it is
  for (let j = L.move.length; j >= 0; j--) { for (const s of L.gone.filter(s => s.i === j)) again(S, s); if (!j) break; const [id, p0, k0, p1, k1] = L.move[j - 1], s = S.list.find(s => s.id === id); if (!s || s.p !== p1 || s.k !== k1) continue; const free = p0 && !at(S, p0, k0); s.p = free ? p0 : ''; s.k = free ? k0 : 0; }
  for (const id of L.made) { const s = S.list.find(s => s.id === id); if (s && s.g < 0.5 && !S.log.some(l => l.use.some(u => u[0] === id))) drop(S, s); }
}
function put(S, p, codes, o) {
  const now = S.list.filter(s => s.p === p), busy = inUse(S, o), not = new Set(now.filter(s => codes[s.k - 1] === s.c).map(s => s.id)), want = codes.map((c, i) => [c, i + 1]).filter(([c, k]) => c && !(at(S, p, k) && at(S, p, k).c === c));
  const from = want.map(([c, k]) => { const s = now.find(s => s.c === c && !not.has(s.id)) || find(S, c, p, 0, o, busy, not); not.add(s.id); return [s, k]; });
  for (const s of now) if (!not.has(s.id) && s.k <= codes.length) { move(S, null, s, '', 0); if (o.cap(s.c) - s.g < REST) { S.list.splice(S.list.indexOf(s), 1); S.empty[s.c] = (S.empty[s.c] || 0) + 1; } } for (const [s, k] of from) set(S, null, s, p, k);
}
function fresh(S, p, k) { const s = at(S, p, k); if (!s) return; if (s.g > 0) S.empty[s.c] = (S.empty[s.c] || 0) + 1; S.list.splice(S.list.indexOf(s), 1); const n = make(S, s.c); n.p = p; n.k = k; }
// (said to be fewer than we know: those on the shelf are gone first, and of them the emptiest)
function count(S, c, n) { delete S.empty[c]; const l = S.list.filter(s => s.c === c).sort((a, b) => !!a.p - !!b.p || b.g - a.g); for (const s of l.slice(0, Math.max(0, l.length - n))) S.list.splice(S.list.indexOf(s), 1); }
function only(S, printers) { let n = 0; for (const s of S.list) if (s.p) { const p = printers.find(p => p.id === s.p); if (!p || s.k > p.places + 1) { s.p = ''; s.k = 0; n++; } } return n; }
function plan(S) {
  const o = { at: {}, shelf: [], empty: { ...S.empty } };
  for (const s of S.list) { if (!s.p) { o.shelf.push({ code: s.c, gone: s.g }); continue; } const x = o.at[s.p] || (o.at[s.p] = { codes: [], gone: [] }); while (x.codes.length < s.k) { x.codes.push(null); x.gone.push(0); } x.codes[s.k - 1] = s.c; x.gone[s.k - 1] = s.g; }
  o.shelf.sort((a, b) => a.code < b.code ? -1 : a.code > b.code ? 1 : b.gone - a.gone); return o;
}
function old(l, units, o) {
  const S = empty(); for (const x of l.slice().sort((a, b) => a.at - b.at)) { start(S, x.rec, x.plate, { ...o, busy: new Set() }); if (x.share < 1) fail(S, x.rec, x.share); }
  // What the page had written down for a printer. A spool that went to another one stood in both lists: so a color counts only if there are enough spools of it
  for (const [p, codes] of Object.entries(units)) codes.forEach((c, i) => { const s = c && at(S, p, i + 1); if (!c || s && s.c === c || S.list.some(s => s.p === p && s.c === c)) return; if (s || have(S, c, o) > known(S, c)) set(S, null, find(S, c, p, 0, o, new Set(), new Set()), p, i + 1); });
  return S;
}
// whatever is in the storage
function clean(x) {
  if (!x || x.v !== 1 || !Array.isArray(x.list)) return null; const num = (v, hi) => Number.isFinite(v) && v >= 0 ? Math.min(v, hi) : 0, str = v => typeof v === 'string' ? v.slice(0, 60) : '', S = empty(), seen = new Set(), pair = l => Array.isArray(l) ? l : [];
  for (const s of x.list.slice(0, 400)) if (s && typeof s.c === 'string' && Number.isInteger(s.id) && !seen.has(s.id)) { seen.add(s.id); const p = str(s.p), k = p ? num(s.k, 32) | 0 : 0, free = p && k && !at(S, p, k); S.list.push({ id: s.id, c: str(s.c), g: num(s.g, 1e4), p: free ? p : '', k: free ? k : 0 }); }
  S.n = Math.max(num(x.n, 1e9) | 0, 1, ...S.list.map(s => s.id + 1)); for (const [c, n] of Object.entries(x.empty || {})) if (num(n, 999)) S.empty[c.slice(0, 60)] = num(n, 999) | 0;
  S.log = pair(x.log).filter(l => l && typeof l.rec === 'string').slice(-LOG).map(l => ({ rec: l.rec, use: pair(l.use).filter(u => Array.isArray(u) && Number.isFinite(u[1])), move: pair(l.move).filter(m => Array.isArray(m) && m.length === 5), made: pair(l.made).filter(Number.isInteger), gone: pair(l.gone).filter(s => s && typeof s.c === 'string') })); return S;
}
const api = { EXTRA, empty, start, undo, fail, put, fresh, count, only, plan, have, known, old, clean };
if (node) { module.exports = api; return; }

// ---------------------------------------------------------------- in the page. Another tab may have written meanwhile, so it is read each time
let text = null, now = null;
const read = () => { let t = null; try { t = localStorage.getItem(STORE); } catch (_) { /* as if there were none */ } if (now && (t === null || t === text)) return now; text = t; try { now = clean(JSON.parse(t || 'null')); } catch (_) { now = null; } return now || (now = empty()); };
root.Spools = { ...api, get there() { try { return localStorage.getItem(STORE) !== null; } catch (_) { return false; } }, get now() { return read(); },
  change(f) { const S = read(), r = f(S); const t = JSON.stringify(now = S); if (root.gfd.store(STORE, t)) text = t; return r; },
  set(S) { read(); now = S; root.Spools.change(() => {}); } };
})(typeof self !== 'undefined' ? self : this);
