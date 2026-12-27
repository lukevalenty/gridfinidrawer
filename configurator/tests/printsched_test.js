// The times of the print plan (printsched.js): a plate starts only when somebody is there, a spool is in one printer at a time, and nothing is lost.   node tests/printsched_test.js
'use strict';
const S = require('../printsched.js'); let bad = 0; const ok = (n, v, m = '') => { if (!v) { bad++; console.error('BAD ', n, m); } };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
ok('minutes and dates', S.at(S.date(S.at(new Date(2026, 11, 26, 17, 50)))) === S.at(new Date(2026, 11, 26, 17, 50)));
ok('weekend', S.weekend(S.dayOf(S.at(new Date(2026, 11, 26)))) && !S.weekend(S.dayOf(S.at(new Date(2026, 11, 28)))));
const NOW = S.at(new Date(2026, 11, 28, 17, 50)), C = ['a', 'b', 'c', 'd'];
for (let n = 0; n < 400; n++) {
  const printers = Array.from({ length: int(1, 4) }, (_, i) => ({ id: 'p' + i, places: int(1, 5), loaded: rnd() < .5 ? [C[int(0, 3)]] : [], off: i > 0 && rnd() < .2 })), when = S.clean({ mode: ['ends', 'any', 'once', 'none'][n % 4] }), N = int(1, 30);
  const plates = Array.from({ length: N }, (_, i) => ({ uid: 'u' + i, step: Math.floor(i / 3), pr: 'p0', min: int(5, 900), codes: [...new Set([C[int(0, 3)], C[int(0, 3)]])] })), spools = { a: int(0, 3), b: 1 }, pins = rnd() < .4 ? { u0: { pr: 'p' + int(0, printers.length - 1), at: NOW + int(0, 5000) } } : {}, run = rnd() < .5 ? { r1: { pr: 'p0', start: NOW - 60, min: int(30, 400), codes: ['a'] } } : {}, first = rnd() < .3 ? 'u' + (N - 1) : null;
  const R = S.schedule({ plates, printers, spools, when, now: NOW, run, pins, first, fits: (x, p) => ({ min: x.min }) }), L = R.list.filter(o => o.st === 'plan'), tag = `case ${n} (${when.mode})`;
  ok(tag + ' every plate once', L.length === N && !R.stuck.length, `${L.length} of ${N}, ${R.stuck.length} stuck`);
  ok(tag + ' somebody is there', L.every(o => S.there(when, o.start) && o.start >= NOW));
  for (const p of printers) { const l = R.list.filter(o => o.pr === p.id); ok(tag + ' one at a time', l.every((o, i) => !i || o.start >= l[i - 1].end)); if (p.off) ok(tag + ' not on one that is off', !l.some(o => o.st === 'plan')); }
  for (const c of C) { const l = R.list.filter(o => (o.st === 'run' ? run[o.uid] : plates.find(x => x.uid === o.uid)).codes.includes(c)), most = Math.max(1, spools[c] ?? 1); ok(tag + ' spools', l.every(o => l.filter(q => q.pr !== o.pr && q.start <= o.start && q.end > o.start).length < most || o.st === 'run'), c); }
  ok(tag + ' same again', JSON.stringify(R) === JSON.stringify(S.schedule({ plates, printers, spools, when, now: NOW, run, pins, first, fits: (x, p) => ({ min: x.min }) })));
  const t = S.trips(R.list, when, NOW); ok(tag + ' trips have every plate', when.mode === 'none' ? !t.length : t.reduce((a, x) => a + x.uids.length, 0) === N);
}
// one printer goes step by step when it is told to; a plate nobody can print is named, not lost
{ const plates = [0, 1, 2, 3].map(i => ({ uid: 'u' + i, step: i, pr: 'p', min: 100 * (4 - i), codes: ['a'] })), base = { plates, printers: [{ id: 'p', places: 1 }], spools: {}, when: S.clean(), now: NOW }, R = S.schedule({ ...base, strict: true }); ok('strict', R.list.map(o => o.uid).join() === 'u0,u1,u2,u3'); const Q = S.schedule({ ...base, fits: x => x.uid === 'u1' ? null : { min: x.min } }); ok('stuck', Q.stuck.join() === 'u1' && Q.list.length === 3); }
ok('no hours given', S.schedule({ plates: [{ uid: 'u', step: 0, pr: 'p', min: 5, codes: [] }], printers: [{ id: 'p' }], spools: {}, when: { mode: 'ends', week: [[5, 5]], end: [[5, 5]] }, now: NOW }).list.length === 1);
console.log(bad ? `${bad} BAD` : 'print times: 400 plans, all right'); process.exitCode = bad ? 1 : 0;
