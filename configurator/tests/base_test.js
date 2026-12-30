// The base for cabinets on the floor (setting floor_base): its parts, the feet it needs, one line under a whole row, links and plain settings.
//   node configurator/tests/base_test.js
'use strict';
const path = require('path'), fs = require('fs'), dir = path.join(__dirname, '..'), at = f => require(path.join(dir, f)); let n = 0, wrong = 0;
globalThis.window = globalThis; require('vm').runInThisContext(fs.readFileSync(path.join(dir, 'customizer.js'), 'utf8'));
const Design = at('design.js'), Rules = at('rules.js'), Plater = at('plater.js'), Together = at('together.js'), ShareCode = at('sharecode.js'), Plain = at('plain.js'), Units = at('units.js'), Drawers = at('drawers.js');
const is = (what, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { wrong++; console.log(`WRONG ${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`); } };
const defs = Customizer.parse(JSON.parse(fs.readFileSync(path.join(dir, 'scad.json'))).files, 'gridfinidrawer.scad'), D = Design(defs.params);
const state = (params, bed = 'p1s') => { const s = D.read({ bed, use: 'workshop', load: 'medium', params }), told = Rules.fit(D, defs.params, s); return { s, told, get: Rules.valueOf(D, s), all: Object.fromEntries(defs.params.map(p => [p.name, Rules.valueOf(D, s)(p.name)])) }; };
const base = x => Plater.partsPlan(x.all, { bed: x.s.bed, paint: x.s.paint }).filter(e => /base/.test(e.part)).map(e => `${e.qty} ${e.part}${e.tpu ? ' soft' : ''}`), H = x => Rules.outside(x.get)[2];
is('no base by itself', base(state({})), []);
for (const [feet_style, want] of [['solid', 'base_foot'], ['push_in', 'base_foot_tpu soft']]) is('parts, feet ' + feet_style, base(state({ floor_base: 'low', feet_style })), ['1 floor_base', '4 ' + want, '4 base_shim']);
{ const t = state({ feet_style: 'solid' }), a = state({ floor_base: 'low', feet_style: 'solid' }), b = state({ floor_base: 'high', feet_style: 'solid' }); is('heights', [H(a) - H(t), H(b) - H(t)].map(v => Math.round((v + t.get('foot_protrude')) * 10) / 10), [Drawers.BASES.low, Drawers.BASES.high]); }
{ const x = state({ floor_base: 'low', feet: false }); is('no feet, no base', [x.get('floor_base'), x.told.map(c => c.k)], ['none', ['floor_base']]); }
is('only bins', base(state({ floor_base: 'low', only_bins: true })), []);
is('a drawer one has, for a small printer: nothing is said about a cabinet', state({ only_bins: true }, 'a1mini').told, []);
// the model has the same heights
{ const src = fs.readFileSync(path.join(dir, '../model/lib/floor_base.scad'), 'utf8'), m = /fb_h = floor_base == "low" \? (\d+) : (\d+);/.exec(src); is('the model\'s heights', m && [+m[1], +m[2]], [Drawers.BASES.low, Drawers.BASES.high]); }
// several cabinets: one line, only at the bottom
const none = state({}).get, low = state({ floor_base: 'low' }).get, high = state({ floor_base: 'high', grid_depth: 5 }).get, under = (B, L) => B.place.map((c, i) => Math.round((c[0][2] + Together.origin(L[i][0])[2]) * 10) / 10);
{ const L = [[none], [low], [high]], B = Together.board(L); is('a row is one line', [B.base, under(B, L)], ['low', [40, 40, 40]]); }
{ const L = [[none, low], [none]], B = Together.board(L); is('one above does not count', [B.base, B.size[2] < Together.board([[low, low], [none]]).size[2]], ['', true]); }
{ const B = Together.board([[state({ floor_base: 'low', num_drawers: 1 }).get]]); is('light ones are warned about', B.issues.map(i => i.code), ['tip']); is('and by themselves', Together.tips(state({ floor_base: 'low', num_drawers: 1 }).get), 'light, with few drawers'); is('three drawers are not', Together.tips(low), ''); }
// links and words
for (const v of ['low', 'high']) { const x = state({ floor_base: v }), l = ShareCode.encode(D.forLink(x.s, '')); is('link ' + v, D.read(ShareCode.decode(l)).params.floor_base, v); }
{ const P = Plain({ design: () => D, defs: () => defs.params, looks: () => at('looks.js'), address: () => 'x' }); for (const [t, v] of [['floor', 'low'], ['floor+high', 'high'], ['table', undefined]]) { const r = P.read('printer=P1S&stands=' + t); is('stands=' + t, [r.cabs[0].st.params.floor_base, r.told], [v, []]); } }
// the picture
{ const U = Units(defs.params, Customizer.toScad), u = p => U.plan(p).units.map(x => x.unit).filter(x => /base/.test(x)); is('units', [u({}), u({ floor_base: 'low' })], [[], ['floor_base', 'base_feet']]); }
console.log(`floor base: ${n} checks, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
