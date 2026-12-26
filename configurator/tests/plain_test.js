// Settings in plain words (plain.js, rules.js, sets.js), the command line tool (tools/cabinet.js) and the guide for AI assistants (llms.txt).
//   node configurator/tests/plain_test.js [N] [SEED]
'use strict';
const path = require('path'), fs = require('fs'), { execFileSync, spawnSync } = require('child_process'), at = f => path.join(__dirname, '..', f);
const T = require('../../tools/cabinet.js'), P = T.plain(), Rules = require('../rules.js'), Drawers = require('../drawers.js'), Design = require('../design.js'), Fit = require('../fit.js'), Paint = require('../paint.js'), Sets = require('../sets.js');
const [N = 300, SEED = 1] = process.argv.slice(2).map(Number), defs = T.definitions(), D = Design(defs), J = JSON.stringify, bad = [], no = (...a) => bad.push(a.map(x => typeof x === 'string' ? x : J(x)).join(' ')); let n = 0;
const is = (what, a, b) => { n++; if (J(a) !== J(b)) no(what, '\n    is    ', a, '\n    wanted', b); };

// ---- the guide is up to date, and everything in it works as it is written there
try { execFileSync('node', [at('agents.mjs'), '--check'], { stdio: 'pipe' }); } catch (e) { no(String(e.stderr || e).trim()); }
const guide = fs.readFileSync(at('llms.txt'), 'utf8'), links = guide.match(/https:\/\/\S+\/#\S+/g) || [], json = (guide.match(/^ {4}\{.*\}$/m) || [])[0].trim(), typed = (guide.match(/cabinet\.js check "([^"]+)"/) || [])[1], drawers = (guide.match(/^ {4}(drawers=.*)$/m) || [])[1];
if (links.length < 5 || !json || !typed || !drawers) no('The guide has lost its examples.');
for (const t of [...links, json, encodeURIComponent(json), typed, 'printer=H2S&width=5&depth=5&weight=light&' + drawers]) { n++; const a = T.check(t); if (!a.ok) no('Example in the guide:', t, a.changed, a.problems); }
const words = guide.split(/\s+/).length; if (words > 2000) no(`The guide has ${words} words. It has to stay short enough to read whole.`);

// ---- what people write, and what it means: [text, width, depth, 'height:label:bottom' of the drawers, words that have to be in what is said]
const W = (t, w, d, L, ...says) => {
  n++; let a; try { a = T.check(t); } catch (e) { no(t, e.plain ? e.message : e.stack); return; } const c = a.cabinets[0], told = a.changed.join(' '), got = [c.width, c.depth, c.drawers.map(x => `${x.units || x.kind}:${x.label}:${x.bottom}`).join()];
  if (J(got) !== J([w, d, L])) no(t, '\n    is    ', got, '\n    wanted', [w, d, L]); for (const s of says) if (!told.includes(s)) no(t, `\n    does not say “${s}”:`, told); if (!says.length && !a.ok) no(t, '\n    says', a.changed, a.problems);
};
const A = '6:A:gridfinity', E = '6::gridfinity', p = 'printer=P1S&';
W(p + 'width=4&depth=4&drawers=6:A', 4, 4, A); W('#' + p + 'grid_width=4&grid_depth=4&num_drawers=2', 4, 4, `${E},${E}`); W('?' + p + 'size=3x4&drawers=1', 3, 4, E); W(`https://example.org/x/#${p}width=4&amp;depth=4&amp;drawers=6%3AA`, 4, 4, A);
W(encodeURIComponent(p + 'width=4&drawers=6:A'), 4, 4, A); W(p + 'drawers=[6,"4:B"]', 4, 4, `${E},4:B:gridfinity`); W(p + 'drawers=[6, 5]&labels=[a, b]', 4, 4, '6:a:gridfinity,5:b:gridfinity'); W(p + 'drawers=2&labels=a,b', 4, 4, '6:a:gridfinity,6:b:gridfinity');
W(p + 'drawers=6:A+%26+B,6:a%2Cb,6:1%3A2', 4, 4, '6:A & B:gridfinity,6:a,b:gridfinity,6:1:2:gridfinity'); W(p + 'drawers=38mm:A,2*4:B:3x2', 4, 4, '6:A:gridfinity,4:B:compartments,4:B:compartments'); W(p + 'width=210mm&depth=9in&drawers=6:A', 4, 4, A);
W(p + 'drawers=6,thin:Pencils,thin:Pens,slim:Markers', 4, 4, `${E},slim:Markers:markers,thin:Pencils:pencils,thin:Pens:pens`, 'Thin drawers stay on top'); W(p + 'drawers=6:A:flat:no+sliders:handle=none:color=red', 4, 4, '6:A:flat'); W(p + 'drawers=6:d-ring,6:x', 4, 4, '6:d-ring:gridfinity,6:x:gridfinity');
W('printer=A1+mini&width=5&drawers=6:A,6:B,6:C,6:D', 3, 3, '6:A:gridfinity,6:B:gridfinity,6:C:gridfinity', 'width 5 to 3', 'Left out: “D”'); W('printer=Foo&drawers=6:A', 4, 4, A, 'is not in the list'); W('printer=260x260&drawers=6:A', 4, 4, A, 'stands in');
W(p + 'drwers=6:A&foo=1&lables=B', 4, 4, '6:B:gridfinity', '“drwers” was read as “drawers”', '“foo” is not a setting', '“lables” was read as “labels”'); W(p + 'drawers=99:A,x:B', 4, 4, '20:A:gridfinity,6:B:gridfinity', '20 instead of 99', 'is not possible');
W(p + 'handle_width=30&wall+thickness=8&drawers=6:A&lock=maybe', 4, 4, A, 'Drawer lock: “maybe” is not possible'); W(`https://example.org/#${p}drawers=6:M3 screws,4:B`, 4, 4, '6:M3 screws:gridfinity,4:B:gridfinity', 'spaces'); W(p + 'drawers=6:日本', 4, 4, E, 'cannot be printed');
W(p + 'width=3&drawers=6:A&lock=yes', 3, 4, A, 'no lock'); W(p + 'drawers=6:A&colors=cabinet:Blue,nose:Red,feet:nothing', 4, 4, A, '“nose” is not a part', 'no filament “nothing”'); W(p + 'drawers=6:A&weight=99kg', 4, 4, A, 'too much'); W(p + 'drawers=6:A&width=2m', 5, 4, A, 'more than the P1S can print');
W({ printer: 'P1S', width: 4, depth: 4, drawers: [{ height: 6, label: 'A', compartments: { across: 3, deep: 2 } }, { height: 'thin', label: 'Pencils', count: 2 }] }, 4, 4, '6:A:compartments,thin:Pencils:pencils,thin:Pencils:pencils');
// arrangements: text, stacks, words that have to be in what is said
const G = (t, stacks, ...says) => { n++; const a = T.check(t), told = [...a.changed, ...a.problems].join(' '); is(typeof t === 'string' ? t : J(t), a.stacks, stacks); for (const s of says) if (!told.includes(s)) no(t, `\n    does not say “${s}”:`, told); if (!says.length && !a.ok) no(t, a.changed, a.problems); };
const two = p + 'cabinet=A&drawers=6,6&cabinet=B&drawers=4&'; G(two + 'stacks=A,B;A', [['A', 'B'], ['A']]); G(two + 'stacks=3*A;B', [['A', 'A', 'A'], ['B']]); G(two, [['A'], ['B']]); G(two + 'stacks=A,C', [['A'], ['B']], 'no cabinet called “C”', '“B” stands in no stack'); G(two + 'stacks=B,A&space=300x300x100mm', [['B', 'A']], 'The height is');
G(p + 'cabinet=A&width=4&drawers=6&cabinet=B&width=3&drawers=6&stacks=A,B', [['A', 'B']], 'So that they go together'); G({ printer: 'P1S', cabinets: [{ name: 'A', drawers: 2 }, { name: 'B', drawers: 1 }], stacks: [['A', 'B'], 'A'] }, [['A', 'B'], ['A']]);

// ---- a design as plain settings and back is the same design. eff: what it is, not how it is stored
let x = SEED; const R = () => (x = (x * 48271) % 2147483647) / 2147483647, pick = a => a[Math.floor(R() * a.length)], int = (a, b) => a + Math.floor(R() * (b - a + 1));
const OWN = ['num_drawers', 'bin_units', 'drawer_bin_units', 'label_texts', 'drawer_bottom', 'drawer_bottoms', 'divider_layouts', 'drawer_slides', 'drawer_slides_each', 'handle_style', 'handle_style_each'];
const eff = c => { const get = Rules.valueOf(D, c.st), o = { name: c.name, who: c.who, bed: c.st.bed, use: c.st.use, load: c.st.load, join: c.st.join, paint: { ...c.st.paint, piece: Object.fromEntries(Object.entries(c.st.paint.piece).filter(e => Object.keys(e[1]).length)) }, L: Drawers.list(get).map(d => [d.v, d.slides, d.bottom, d.bottom === 'dividers' ? d.layout : [], d.type === 'bins' ? d.pull : '', d.text]) }; for (const q of defs) if (!OWN.includes(q.name)) o[q.name] = get(q.name); return o; };
function random() {
  const k = int(1, 9), S = { grid_width: int(1, 8), grid_depth: int(2, 8), num_drawers: k, bin_units: int(4, 14), label_texts: Array.from({ length: k }, () => pick(['', 'M3 screws', 'a, b; c: d', '50% & more', 'Ä+ß', 'x=1', '7', 'thin', 'Pens'])) }, each = l => Array.from({ length: k }, () => pick(l));
  if (R() < .6) S.drawer_bin_units = each([4, 5, 6, 7, 9, 16, Drawers.SLIM, Drawers.ONE, Drawers.ONE]);
  for (const [q, v] of Object.entries({ drawer_lock: ['blade', 'none'], carry_handle: [true, false], covered_drawers: [true, false], safe_edges: [true, false], grid_extra_thickness: [3, 4, 5, 6], low_drawers: [true, false], wall_thickness: [7, 7.5, 8], drawer_back_thickness: [6, 7], joint_marks: ['color', 'engraved'], lock_marks: ['inlay', 'none'], lever_marks: ['color', 'none'], feet: [true, false], feet_style: ['printed', 'solid', 'push_in'], handle_style: ['original', 'flip_pull', 'none'], bin_stacking_lip: [true, false], drawer_slides: ['sliders', 'simple'], simple_drawer_build: ['one_piece', 'parts'], drawer_bottom: ['gridfinity', 'flat', 'dividers', 'markers'], label_holder: [false], stack_any: [true], handle_style_each: [each(['original', 'flip_pull', 'none'])], drawer_slides_each: [each(['sliders', 'simple'])] })) if (R() < .25) S[q] = pick(v);
  const st = { params: S, paint: { body: R() < .4 ? { cabinet: '10300', drawer: '10700' } : {}, text: R() < .2 ? { all: '10101' } : {}, use: {}, piece: R() < .2 ? { [Paint.front(0)]: { body: '10400' } } : {} }, preset: null, use: pick(['workshop', 'carry']), load: pick(Object.keys(Fit.LOADS)), bed: pick(Object.keys(Fit.BEDS)), join: R() < .2, name: pick(['', 'My shelf', 'A&B: "x"']), shelf: 0, chosen: true };
  Rules.fit(D, defs, st); const g = Rules.valueOf(D, st), L = Drawers.list(g); Object.assign(st.params, Drawers.save(Drawers.order(L).map(i => L[i]), g)); Rules.fit(D, defs, st); return st;
}
const made = [];
for (let i = 0; i < N; i++) {
  const st = random(), c = P.open('#' + P.hash({ set: null, cabs: [{ st, who: pick(['', 'Kim']), name: st.name }] })), o = P.write(c), want = eff(c.cabs[0]); made.push(c);
  if (Rules.fit(D, defs, JSON.parse(J(c.cabs[0].st))).length) no('The rules change a design that they have changed already:', o);
  for (const t of [o, J(o), encodeURIComponent(J(o)), 'https://example.org/#' + P.text(o)]) { n++; let r; try { r = P.read(t); } catch (e) { no('Does not read', t, e.message); break; } const got = eff(r.cabs[0]); if (J(got) !== J(want) || r.told.length) { no(t, r.told, Object.keys(want).filter(k => J(want[k]) !== J(got[k])).map(k => [k, want[k], got[k]])); break; } }
}
for (let i = 0; i < N / 10; i++) {          // the same with several cabinets that go together
  const f = Array.from({ length: 3 }, () => pick(made)), s = Sets.tidy({ name: 'All; of, them', cabs: f.map((c, k) => ({ name: 'Cab, ' + (k % 2), who: '', state: P.sets.bare(c.cabs[0].st) })), cols: [...f.map((_, k) => [k]), [0]] }), a = P.sets.fitAll(s), c = P.open('#s-' + P.sets.encode(a ? a.set : s)), t = P.text(P.write(c)); if (Sets.badOf(P.sets.board(c.set))) continue;
  n++; let r; try { r = P.read('#' + t, { address: true }); } catch (e) { no('Does not read', t.slice(0, 3000), e.message); break; } if (J(r.cabs.map(eff)) !== J(c.cabs.map(eff)) || J(r.set.cols) !== J(c.set.cols) || r.set.name !== c.set.name || r.told.length) no('An arrangement is another one after a round trip:', t, r.told);
}
// ---- a link is written by anybody: nothing in it may throw, take long or get anywhere it should not
const nasty = ['__proto__=1&constructor=2&toString=3&drawers=constructor:x&colors=__proto__:red&bottom=constructor&printer=toString', '{"__proto__":{"x":1},"drawers":[{"__proto__":1,"constructor":2}],"cabinets":{"__proto__":{"drawers":1}}}', '%', '%%%', '%E0%A4%A=1&width=%zz', 'width=1e999&depth=-1&drawers=NaN', 'drawers=' + '999*'.repeat(50) + '6', 'drawers=999*999*6', '{"a":', '['.repeat(20000), `{"drawers":${'['.repeat(9000)}${']'.repeat(9000)}}`, 'width=' + '9'.repeat(25000), 'x'.repeat(31000) + '=1', 'a=1&'.repeat(5000), 'printer=p1s&drawers=' + Array(9000).fill('6').join(), p + 'cabinet=A&stacks=' + Array(5000).fill('A').join(';'), p + Array.from({ length: 80 }, (_, i) => 'cabinet=' + i).join('&'), 'stacks=;;,,;&cabinet=&cabinet=', 'cabinet={"a":1}&drawers={}', '=&=&&&', 'null', '[]', '{}', '[null]', '{"drawers":null}'];
for (const t of nasty) for (const f of [() => T.check(t), () => P.compact('#' + t, true), () => P.compact('https://example.org/#' + t)]) { n++; const t0 = Date.now(); try { f(); } catch (e) { if (!e.plain && !/damaged|newer/.test(e.message)) no('Throws:', t.slice(0, 80), e.stack); } if (Date.now() - t0 > 3000) no('Slow:', t.slice(0, 80)); }
if (({}).x !== undefined || Object.keys(Object.prototype).length) no('Object.prototype has changed');
for (const t of ['', '#', '#intro', '#hello', '#d-1abc', '#s-1-0-x', '#d-1abc-steps', '#d-Zabc', '#1234567890']) is(`${t} is not plain settings`, P.compact(t, true), null);
is('words are not settings', P.compact('Here is x=1, and a & b'), null); is('nor is an ordinary link', P.compact(T.check(p + 'drawers=2').link), null);
// ---- the command line
const run = (...a) => { const r = spawnSync('node', [path.join(__dirname, '../../tools/cabinet.js'), ...a], { encoding: 'utf8', input: '{"printer":"P1S","drawers":2}' }); return [r.status, r.stdout, r.stderr]; };
is('exit 0', run('check', typed)[0], 0); is('exit 1', run('check', 'printer=P1S&foo=1')[0], 1); is('exit 2', run('check', 'nothing here')[0], 2); is('stdin', JSON.parse(run('check', '-', '--json')[1]).cabinets[0].drawers.length, 2); is('sizes', JSON.parse(run('sizes', '--printer', 'P1S', '--json')[1]).sizes.length > 10, true); is('read', JSON.parse(run('read', T.check(typed).link, '--json')[1]).printer, 'P1S');

if (bad.length) { console.error(`${bad.length} of ${n} checks failed:\n\n${bad.slice(0, 12).join('\n\n').slice(0, 9000)}`); process.exit(1); }
console.log(`plain settings: ${n} checks, all good`);
