// When does which plate print, on which printer? The times of the timeline (printroom.js). The plates themselves come from the planner (steps.js, planner.js).
// A plate does not start by itself: somebody has to be there. So a plate starts only when the person is there, long ones go into the night, and a spool is in one printer at a time.
//   PrintSched.schedule(S) -> { by: { uid: entry }, list: [entry], end, ends: { printer: minute }, stuck: [uids no printer can print] }
//     S: { plates: [{ uid, step: number of its step, pr: the planner's printer, min, codes }], printers: [{ id, off, places, loaded: [codes] }], spools: { code: how many }, when, now,
//          run: { uid: { pr, start, min, codes } }, pins: { uid: { pr, at } }, first: uid, fits(plate, printer) -> { min } | null, strict: no plate of a later step comes first }
//     entry: { uid, pr, start, end, st: 'run' | 'plan', load: [{ code, from: printer it comes from, or null }] }
//   PrintSched.trips(list, when, now)    the times at the printer: [{ day, part: 'morning' | 'afternoon' | 'evening' | 'night', from, uids, load }]
// Times are minutes of the local clock since 1970 (PrintSched.at(date), PrintSched.date(minute)), so a day is always 1440 of them.
// when: { mode: 'ends' | 'any' | 'once' | 'none', week: [[from, to]], end: [[from, to]], once: [from, to] }, minutes of the day; week: Monday to Friday, end: Saturday and Sunday
// A plain script: a global `PrintSched` in the page, module.exports in node.
(function (root) {
'use strict';
const DAY = 1440, CHANGE = 5, AHEAD = 3;          // minutes to change a plate; how many steps a plate may come early
const USUAL = { mode: 'ends', week: [[420, 540], [1020, 1320]], end: [[480, 1320]], once: [1080, 1140] };
const at = d => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 6e4), date = m => { const u = new Date(m * 6e4); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), u.getUTCHours(), u.getUTCMinutes()); };
const dayOf = t => Math.floor(t / DAY), weekend = d => { const w = ((d + 4) % 7 + 7) % 7; return w === 0 || w === 6; };      // (1970 began on a Thursday; 0 is Sunday)
// the times one is there on day d
function windows(when, d) { const l = when.mode === 'ends' ? weekend(d) ? when.end : when.week : when.mode === 'once' ? [when.once] : [[0, DAY]]; return l.filter(([a, b]) => b > a).slice().sort((x, y) => x[0] - y[0]); }
const always = when => when.mode === 'any' || when.mode === 'none';
function there(when, t) { if (always(when)) return true; const d = dayOf(t), m = t - d * DAY; return windows(when, d).some(([a, b]) => m >= a && m <= b); }
function next(when, t) {
  if (always(when)) return t;
  for (let i = 0; i < 15; i++) { const d = dayOf(t) + i; for (const [a, b] of windows(when, d)) { const lo = Math.max(t, d * DAY + a); if (lo <= d * DAY + b) return lo; } }
  return t;                                       // (no time is given at all: as if one were always there)
}
function clean(w) {
  const o = JSON.parse(JSON.stringify(USUAL)), ok = l => Array.isArray(l) && l.length > 0 && l.length < 5 && l.every(x => Array.isArray(x) && x.length === 2 && x.every(v => Number.isInteger(v) && v >= 0 && v <= DAY));
  if (!w || typeof w !== 'object') return o; if (['ends', 'any', 'once', 'none'].includes(w.mode)) o.mode = w.mode; for (const k of ['week', 'end']) if (ok(w[k])) o[k] = w[k]; if (ok([w.once])) o.once = w.once; return o;
}
function schedule(S) {
  const P = S.printers.filter(p => !p.off), by = {}, left = new Map(S.plates.map((p, i) => [p.uid, { ...p, i }])), loaded = {}, free = {}, busy = [], stuck = [], fits = S.fits || ((x, p) => p.id === x.pr ? { min: x.min } : null);
  for (const p of S.printers) { free[p.id] = S.now; loaded[p.id] = (p.loaded || []).slice(); }
  for (const uid in S.run || {}) { const r = S.run[uid], end = r.start + r.min; by[uid] = { uid, pr: r.pr, start: r.start, end, st: 'run', load: [] }; if (r.pr in free) { free[r.pr] = Math.max(free[r.pr], end + CHANGE); if (end + CHANGE > S.now) busy.push({ pr: r.pr, end: end + CHANGE, codes: r.codes }); for (const c of r.codes) if (!loaded[r.pr].includes(c)) loaded[r.pr].push(c); } }
  const many = c => S.spools[c] === undefined ? 1 : Math.max(1, S.spools[c]);       // (none at home: it is bought, one of them)
  for (const x of [...left.values()]) { x.can = new Map(); for (const p of P) { const f = fits(x, p); if (f) x.can.set(p.id, f.min); } if (!x.can.size) { left.delete(x.uid); stuck.push(x.uid); } }
  const T = P.map(p => ({ p, t: next(S.when, free[p.id]) })); let guard = 0;
  while (left.size && T.length && guard++ < 20000) {
    T.sort((a, b) => a.t - b.t || P.indexOf(a.p) - P.indexOf(b.p)); const cur = T[0], { p, t } = cur, open = [...left.values()], s0 = Math.min(...open.map(x => x.step));
    const using = c => busy.filter(b => b.end > t && b.pr !== p.id && b.codes.includes(c)).length, can = x => x.can.has(p.id) && x.codes.every(c => using(c) < many(c));
    const pinned = open.filter(x => (S.pins || {})[x.uid] && S.pins[x.uid].pr === p.id && x.can.has(p.id)).sort((a, b) => S.pins[a.uid].at - S.pins[b.uid].at)[0], pin = pinned && S.pins[pinned.uid]; let best = null;
    if (pinned && pin.at <= t + 1) { if (can(pinned)) best = { x: pinned }; }
    else for (const x of open) {
      const own = (S.pins || {})[x.uid]; if (own && x.can.has(own.pr) && P.some(q => q.id === own.pr) || !can(x)) continue; const ahead = x.step - s0; if (ahead > (S.strict ? 0 : AHEAD)) continue;
      const end = t + x.can.get(p.id); if (pinned && end + CHANGE > pin.at + 30) continue;
      // what a plate costs here: minutes the printer stands still after it, a step too early, another order, another printer than the planner meant, spools to carry
      const idle = next(S.when, end + CHANGE) - end, sc = idle + ahead * 90 + (x.i - open[0].i) * 2 + (x.pr !== p.id ? 20 : 0) + x.codes.filter(c => !loaded[p.id].includes(c)).length * 8 - (S.first === x.uid ? 1e6 : 0); if (!best || sc < best.sc) best = { x, sc };
    }
    if (!best) {                                  // wait for a spool, for the time of a plate that was put there, or for the step before
      const ends = busy.filter(b => b.end > t).map(b => b.end); if (pinned && pin.at > t) ends.push(pin.at); const n = Math.min(...ends);
      if (!isFinite(n)) { T.shift(); continue; } cur.t = next(S.when, n); if (cur.t <= t) cur.t = t + 1; continue;
    }
    const x = best.x, min = x.can.get(p.id), end = t + min, o = { uid: x.uid, pr: p.id, start: t, end, st: 'plan', load: [] };
    for (const c of x.codes) if (!loaded[p.id].includes(c)) {
      const H = S.printers.filter(q => loaded[q.id].includes(c)); let from = null; if (H.length >= many(c)) { const h = H.find(q => !busy.some(b => b.pr === q.id && b.end > t && b.codes.includes(c))) || H[0]; from = h.id; loaded[h.id] = loaded[h.id].filter(y => y !== c); }
      if (loaded[p.id].length >= (p.places || 1)) { const out = loaded[p.id].find(y => !x.codes.includes(y)); loaded[p.id] = loaded[p.id].filter(y => y !== out); } loaded[p.id].push(c); o.load.push({ code: c, from });
    }
    by[x.uid] = o; left.delete(x.uid); busy.push({ pr: p.id, end: end + CHANGE, codes: x.codes }); cur.t = next(S.when, end + CHANGE); if (T.length < P.length) for (const q of P) if (!T.some(y => y.p === q)) T.push({ p: q, t: next(S.when, end + CHANGE) });
  }
  for (const u of left.keys()) stuck.push(u);
  const list = Object.values(by).sort((a, b) => a.start - b.start || a.end - b.end), ends = {}; for (const o of list) ends[o.pr] = Math.max(ends[o.pr] || 0, o.end);
  return { by, list, end: Math.max(S.now, ...list.map(o => o.end)), ends, stuck };
}
const part = m => m < 720 ? 'morning' : m < 1020 ? 'afternoon' : m < 1380 ? 'evening' : 'night';
function trips(list, when, now) {
  const out = []; if (when.mode === 'none') return out;
  for (const o of list) if (o.st === 'plan' && o.start >= now - 1) {
    const d = dayOf(o.start), m = o.start - d * DAY, w = always(when) ? null : windows(when, d).find(([a, b]) => m >= a && m <= b), k = always(when) ? part(m) : w && w[1] - w[0] > 420 ? part(m) : part(w ? (w[0] + w[1]) / 2 : m);
    const had = out.find(x => x.day === d && x.part === k); if (had) { had.uids.push(o.uid); had.load.push(...o.load); had.to = o.start; } else out.push({ day: d, part: k, from: o.start, to: o.start, uids: [o.uid], load: o.load.slice() });
  }
  return out;
}
const api = { DAY, CHANGE, USUAL, at, date, dayOf, weekend, windows, there, next, clean, schedule, trips, always };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PrintSched = api;
})(typeof self !== 'undefined' ? self : this);
