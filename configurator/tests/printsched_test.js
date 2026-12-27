// The clock of the print view (printsched.js): days, hours, when somebody is there, and that DayPlan understands the same.   node tests/printsched_test.js
'use strict';
const S = require('../printsched.js'), D = require('../dayplan.js'); let bad = 0; const ok = (n, v, m = '') => { if (!v) { bad++; console.error('BAD ', n, m); } };
const d = new Date(2026, 11, 26, 17, 50), t = S.at(d); ok('there and back', S.at(S.date(t)) === t && +S.date(t) === +d); ok('DayPlan counts the same minutes', D.minutes(d) + S.SINCE === t);
ok('weekend', S.weekend(S.dayOf(t)) && !S.weekend(S.dayOf(S.at(new Date(2026, 11, 28)))));
for (const w of [null, 'x', { mode: 'never' }, { mode: 'ends', week: [[5, 9999]] }, { mode: 'once', once: ['a', 3] }, { week: [] }]) { const c = S.clean(w); ok('nonsense is not kept', ['ends', 'any', 'once', 'none'].includes(c.mode) && c.week.length === 2 && c.once[0] === 1080, JSON.stringify(w)); }
ok('usual times are not changed by what is done with a copy', (() => { S.clean().week[0][0] = 1; return S.USUAL.week[0][0] === 420; })());
for (const mode of ['ends', 'any', 'once', 'none']) for (let i = 0; i < 2000; i++) { const w = S.clean({ mode }), x = t + i * 37, y = x - S.SINCE; ok(`${mode}: the same answer as DayPlan`, S.next(w, x) - S.SINCE === D.next(S.plan(w), y), `${x}: ${S.next(w, x) - S.SINCE} ${D.next(S.plan(w), y)}`); if (bad > 5) break; }
console.log(bad ? `${bad} BAD` : 'the clock of the print view: all right'); process.exitCode = bad ? 1 : 0;
