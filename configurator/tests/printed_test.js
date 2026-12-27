// The record of what is printed (printed.js), without the page: which printed part counts for which drawer, what failed or changed, and where the drawers went.   node tests/printed_test.js
'use strict';
const P = require('../printed.js'), alike = (a, b) => a.join() === b.join(); let bad = 0, n = 0;
const is = (say, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log(`BAD ${say}\n  got  ${JSON.stringify(got)}\n  want ${JSON.stringify(want)}`); } };
const need = (id, part, qty, color, form, at, more) => ({ id, part, name: part, qty, colors: [color], form, cab: 'A#1', ...(at ? { at } : {}), ...more }), got = (id, part, qty, color, form, drawer, more) => ({ id, part, name: part, qty, colors: [color], form, cab: 'A#1', drawer, ...more });
const plate = (parts, state = 'printed', id = 'x') => ({ id, key: '', step: '', title: '', printer: '', state, parts }), look = r => r.rows.map(x => [x.drawer, x.printed, x.left]);
// ---- the same shape in two drawers: a part is for its own drawer, and in another one only in the same color
const front = [100, 5, 40], two = [need('f-red', 'drawer_face', 1, 'red', front, { 1: 1 }), need('f-blue', 'drawer_face', 1, 'blue', front, { 2: 1 })];
is('blue is for the blue drawer, not for the red one before it', look(P.check([plate([got('f-old', 'drawer_face', 1, 'blue', front, 2)])], two, alike)), [[1, 0, 1], [2, 1, 0]]);
is('blue does not count for red', look(P.check([plate([got('f-old', 'drawer_face', 1, 'blue', front, 5)])], [two[0]], alike)), [[1, 0, 1]]);
is('blue that its own drawer needs no more serves another blue one', look(P.check([plate([got('f-old', 'drawer_face', 2, 'blue', front, 5)])], two, alike)), [[1, 0, 1], [2, 1, 0]]);
is('of its own drawer it counts in the old color, and that is said', (r => [look(r), r.needs[0].recolored])(P.check([plate([got('f-old', 'drawer_face', 1, 'blue', front, 1)])], [two[0]], alike)), [[[1, 1, 0]], 1]);
is('two drawers, one entry: each gets its own', look(P.check([plate([got('b', 'drawer_body', 1, 'grey', [1], 2)])], [need('b', 'drawer_body', 2, 'grey', [1], { 1: 1, 2: 1 })], alike)), [[1, 0, 1], [2, 1, 0]]);
is('another cabinet can use what is left', P.check([plate([got('b', 'drawer_body', 3, 'grey', [1], 0)])], [need('b', 'drawer_body', 1, 'grey', [1], { 0: 1 }), { ...need('b', 'drawer_body', 1, 'grey', [1], { 0: 1 }), cab: 'B#1' }], alike).spare.map(p => p.qty), [1]);
// ---- failed, printing, changed
const side = need('s', 'drawer_side_left', 2, 'grey', [2], { 0: 2 }), of = r => ['printed', 'printing', 'failed', 'changed', 'left'].map(k => r.needs[0][k]);
is('one of two failed', of(P.check([plate([got('s', 'drawer_side_left', 2, 'grey', [2], 0, { failed: 1 })], 'failed')], [side], alike)), [1, 0, 1, 0, 1]);
is('printing now: not printed, and not to be planned again', of(P.check([plate([got('s', 'drawer_side_left', 2, 'grey', [2], 0)], 'started')], [side], alike)), [0, 2, 0, 0, 0]);
is('planned is nothing yet', of(P.check([plate([got('s', 'drawer_side_left', 2, 'grey', [2], 0)], 'planned')], [side], alike)), [0, 0, 0, 0, 2]);
{ const r = P.check([plate([got('t', 'drawer_side_left', 2, 'grey', [3], 0)])], [side], alike); is('another shape since', [of(r), r.plates[0].changed.length, r.spare.length], [[0, 0, 0, 2, 2], 1, 1]); }
is('without: a plate that does not count', of(P.check([plate([got('s', 'drawer_side_left', 2, 'grey', [2], 0)])], [side], alike, { without: ['x'] })), [0, 0, 0, 0, 2]);
// ---- labels: one print for all drawers, or one for each
const all = need('l', 'labels_plate', 1, 'white', [9], null, { covers: [[0, 'Nuts'], [1, 'Bolts']] }), l1 = (k, t) => got('l' + k, 'labels_plate', 1, 'white', [k], k, { covers: [[k, t]] });
is('a label for every drawer is the whole print', of(P.check([plate([l1(0, 'Nuts')]), plate([l1(1, 'Bolts')], 'printed', 'y')], [all], alike)), [1, 0, 0, 0, 0]);
is('one is missing', of(P.check([plate([l1(0, 'Nuts')])], [all], alike)), [0, 0, 0, 0, 1]);
const each = (k, t) => need('m' + k, 'labels_plate', 1, 'white', [20 + k], { [k]: 1 }, { covers: [[k, t]] }), whole = plate([got('l', 'labels_plate', 1, 'white', [9], -1, { covers: all.covers })]);
is('the whole print has the label of each drawer, but not of one that is new or says something else', look(P.check([whole], [each(0, 'Nuts'), each(1, 'Screws'), each(2, 'Tape')], alike)), [[0, 1, 0], [1, 0, 1], [2, 0, 1]]);
// ---- the parts of a plate get the places that need them
{ const rows = P.check([], [need('b', 'drawer_body', 3, 'grey', [1], { 0: 1, 2: 2 })], alike).rows; is('shared out', [P.share([{ id: 'b', qty: 2 }], rows), P.share([{ id: 'b', qty: 2 }], rows)].map(l => l.map(p => [p.drawer, p.qty])), [[[0, 1], [2, 1]], [[2, 1], [-1, 1]]]); }
// ---- where the drawers went
const D = t => [...t].map(c => [c, /[a-z]/.test(c) ? '' : c]);
for (const [a, b, want] of [['ABC', 'ATBC', [0, 2, 3]], ['ABC', 'ABCT', [0, 1, 2]], ['ABC', 'AC', [0, -1, 1]], ['ABC', 'CAB', [1, 2, 0]], ['ABC', 'BAC', [1, 0, 2]], ['xxx', 'xxxx', [0, 1, 2]], ['ABC', 'AbC', [0, 1, 2]], ['ABC', 'TABC', [1, 2, 3]], ['', 'A', []]]) is(`${a} to ${b}`, P.moved(D(a), D(b)), want);
is('a drawer in another color is the same drawer', P.moved([['1', 'Nuts'], ['2', 'Tape']], [['1', 'Nuts'], ['9', 'Tape']]), [0, 1]);
// ---- the old record, and what makes no sense
{ const r = P.fromSteps({ id: 'jx', sign: 's', order: [], skip: [], done: [{ key: 'c#1/d2', title: 'Drawer', at: 5, parts: [{ id: 'a-1', part: 'drawer_body', name: 'B', form: [1, 2], body: '10', qty: 1 }, { id: 'l-1', part: 'slider_left', name: 'S', form: [1], body: '10', qty: 1, key: 'c#1/frame' }] }] }); is('from the old record', [r.projects, r.plates[0].ended, r.plates[0].parts.map(p => [p.cab, p.drawer, p.colors[0]])], [[], 5, [['c#1', 2, '10'], ['c#1', -1, '10']]]); }
is('rubbish', [P.tidy(null), P.tidy({ id: 'a', plates: [null, {}, { parts: [{ id: 1 }] }, { parts: [{ id: 'q-1', qty: 2, failed: 9 }] }] }).plates.map(x => [x.state, x.parts[0].part, x.parts[0].failed])], [null, [['failed', 'q', 2]]]);
console.log(bad ? `${bad} wrong` : `what is printed: ${n} cases right`); process.exit(bad ? 1 : 0);
