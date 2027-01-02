// When is somebody at the printers? The clock of the print view (printroom.js); the plan for it is dayplan.js.
// Times are minutes of the local clock since 1970 (PrintSched.at(date), PrintSched.date(minute)), so a day is always 1440 of them.
// when: { mode: 'ends' | 'any' | 'once' | 'none', week: [[from, to]], end: [[from, to]], once: [from, to] }, minutes of the day; week: Monday to Friday, end: Saturday and Sunday. to before from: past midnight
//   PrintSched.clean(when)      with nothing in it that cannot be       PrintSched.windows(when, day)   the times somebody is there on that day      PrintSched.plan(when)   the same for DayPlan
//   PrintSched.there(when, t), .next(when, t)      is somebody there; when is somebody there next
// A plain script: a global `PrintSched` in the page, module.exports in node.
(function (root) {
'use strict';
const DAY = 1440, CHANGE = 5, SINCE = Date.UTC(2024, 0, 1) / 6e4;      // minutes to change a plate; where DayPlan begins to count
const USUAL = { mode: 'ends', week: [[420, 540], [1020, 1320]], end: [[480, 1320]], once: [1080, 1140] };
const at = d => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 6e4), date = m => { const u = new Date(m * 6e4); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), u.getUTCHours(), u.getUTCMinutes()); };
const dayOf = t => Math.floor(t / DAY), weekend = d => { const w = ((d + 4) % 7 + 7) % 7; return w === 0 || w === 6; };      // (1970 began on a Thursday; 0 is Sunday)
// the times one is there on day d. One that ends before it begins goes past midnight: until then on that day, and the rest in the morning of the next
const hours = (when, d) => when.mode === 'ends' ? weekend(d) ? when.end : when.week : when.mode === 'once' ? [when.once] : [[0, DAY]], today = l => l.filter(([a, b]) => b !== a).map(([a, b]) => [a, b > a ? b : DAY]), rest = l => l.filter(([a, b]) => b > 0 && b < a).map(([, b]) => [0, b]);
const windows = (when, d) => [...today(hours(when, d)), ...rest(hours(when, d - 1))].sort((x, y) => x[0] - y[0]);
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
const plan = w => w.mode === 'any' || w.mode === 'none' ? w.mode : { days: [0, 1, 2, 3, 4, 5, 6].map(d => windows(w, d + 4)) };      // (Monday is 0 there; the day 4 of 1970 was one)
const api = { DAY, CHANGE, SINCE, USUAL, at, date, dayOf, weekend, windows, there, next, clean, always, plan };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PrintSched = api;
})(typeof self !== 'undefined' ? self : this);
