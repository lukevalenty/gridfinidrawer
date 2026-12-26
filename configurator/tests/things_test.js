// Bins (bins.js, things.js): what can be picked is there and fits, bins stay in their drawer when they are moved, and lists of bins come back from a link as they were.  node tests/things_test.js [N [SEED]]
'use strict';
const path = require('path'), up = f => path.join(__dirname, '..', f), B = require(up('bins.js')), T = require(up('things.js')), S = require(up('sharecode.js')), J = JSON.stringify, wrong = [], has = (ok, t) => { if (!ok && wrong.length < 20) wrong.push(t); };
let x = +process.argv[3] || 5; const r = n => (x = (x * 48271) % 2147483647) % n, pick = l => l[r(l.length)], N = +process.argv[2] || 300;
has(J(Object.keys(B.KINDS).sort()) === J([...T.ORDER].sort()), 'things.js: ORDER does not have every kind of bins.js'); let sets = 0;
const made = (kind, set) => { const q = T.bin([kind, 0, 0, 1, 1, 0, B.pairs(B.KINDS[kind].sets[set]), 0]), m = q && T.least(q); if (m) { q[3] = m[0]; q[4] = m[1]; } return m && q; };
for (const [k, K] of Object.entries(B.KINDS)) for (const s of Object.keys(K.sets)) { sets++; const q = made(k, s); has(q, `${k}, ${s}: no size`); if (q) { has(!T.look(q).wrong.length, `${k}, ${s}: does not fit at its own size: ${J(T.look(q).wrong)}`); has(T.setOf(q) === s, `${k}, ${s}: taken for ${T.setOf(q)}`); has(J(T.bin(q)) === J(q), `${k}, ${s}: not clean`); } }
for (const [g, l] of B.SHELF) for (const [k, s, n] of l) has(B.KINDS[k] && B.KINDS[k].sets[s] && n, `${g}: ${k}, ${s} is not in KINDS`);
// tools: none, one, two and the most, in every stance, with one size for all or a size for each, at their own size, in a tiny bin and in a usual one
for (const way of ['round', 'flat', 'edge']) for (const count of [0, 1, 2, 16]) for (const own of [false, true]) for (const light of [0, 1]) for (const size of [null, [1, 1], [4, 6]]) {
  const what = `tools, ${way}, ${count}${own ? ', each its own size' : ''}, ${size || 'as small as it can be'}`, P = [['count', count], ['way', way], ['light', light], ...(own ? [['items', Array.from({ length: count }, () => way === 'round' ? ['a', 218, 36, 0] : ['a', 180, 22, 53])]] : [])];
  try { const q = ['tools', 0, 0, ...(size || [1, 1]), 0, P, 0], m = size || T.least(q); if (!m) { has(count > 2, what + ': no size'); continue; } q[3] = m[0]; q[4] = m[1]; const see = T.look(q); has(!/null|NaN/.test(J(see)), what + ': a number is missing'); has(see.plan[4].length >= Math.max(1, count), what + ': a tool is missing'); if (!size) has(!see.wrong.length, what + ': does not fit at its own size'); } catch (e) { has(false, `${what}: ${e.message}`); }
}
// tools typed in one line: names with numbers, usual sizes, what was measured before stays; and an order that needs fewer squares has the same tools and fits
{ const t = B.typedTools('PH2 218, PH1 191 mm; 6.5 268 x 34, 5.5, Torx 20 200', 'round', [['PH2', 218, 33, 90]]); has(J(t) === J([['PH2', 218, 33, 90], ['PH1', 191, 30, 0], ['6.5', 268, 34, 0], ['5.5', 218, 36, 0], ['Torx 20', 200, 30, 0]]), 'typed tools: ' + J(t));
  has(J(B.typedTools('Side cutters 160, Cobra 250 x 14 x 44', 'flat')) === J([['Side cutters', 160, 28, 54], ['Cobra', 250, 14, 44]]), 'typed pliers'); has(!B.typedTools(' , ;', 'round').length, 'nothing typed');
  const P = { items: [['PH2', 218, 36, 0], ['PH1', 191, 30, 0], ['6.5', 268, 36, 0], ['5.5', 243, 36, 0], ['4', 211, 30, 0], ['2.5', 179, 23, 0]] }, b = B.make('tools', P), o = B.shorter(P, [b.w, b.d]); has(o && o.w * o.d < b.w * b.d && J(o.items.slice().sort()) === J(P.items.slice().sort()) && !B.look(B.make('tools', { items: o.items }, { w: o.w, d: o.d })).wrong.length, 'no shorter order: ' + J(o)); }
const apart = (l, W, D) => l.every((q, i) => T.inside(q, W, D) && l.every((o, j) => j === i || !T.hits(o, q)));
let bins = 0;
for (let n = 0; n < N; n++) {
  const W = 1 + r(8), D = 1 + r(10); let l = [];
  for (let i = r(8); i > 0; i--) { const k = pick(T.ORDER), q = made(k, pick(Object.keys(B.KINDS[k].sets))); if (r(3) === 0) q[6] = T.answers(k, [...q[6].filter(a => a[0] !== 'labels'), ['labels', [pick(['Screws', 'Müll & Co', 'spoon|Big', '', 'M3 x 10', '1/4"'])]], ['play', r(20) / 10]]); q[7] = r(3) ? 0 : r(12); const o = T.spot(r(2) ? q : T.turned(q, 14, 14), l, W, D); if (o) l.push(o); }
  if (r(2)) l = T.fill(l, W, D, r(9)); bins += l.length; has(apart(l, W, D), 'on top of each other: ' + J(l)); has(J(T.clean(l)) === J(l), 'cleaning changes it: ' + J(l));
  if (l.length) { const p = T.put(l, r(l.length), r(W), r(D), W, D); has(!p || p.length === l.length && apart(p, W, D), 'moved wrong: ' + J(p)); }
  const s = T.settle(l, 1 + r(6), 1 + r(6)); has(s.list.length + s.gone.length === l.length, 'one is lost');
  const d = { v: 2, defaults: S.DEFAULTS.length - 1, auto: {}, name: '', use: 'workshop', load: 'medium', bed: 'h2c', join: false, who: '', params: r(2) ? { drawer_things: [[], l] } : { only_bins: true, own_drawer_things: l }, paint: { body: {}, text: {}, use: {}, piece: {} } }, back = S.decode(S.encode(d));
  has(J(back.params) === J(d.params), `link: ${J(d.params)} came back as ${J(back.params)}`);
}
// a new bin goes over the square that was tapped, if it can
for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (const [w, d] of [[1, 1], [2, 2], [2, 3], [4, 1]]) { const s = T.spot(['plain', 0, 0, w, d, 0, [], 0], [], 4, 4, [x, y]); has(s && s[1] <= x && x < s[1] + w && s[2] <= y && y < s[2] + d && T.inside(s, 4, 4), `a ${w} x ${d} bin is not at the square ${x}, ${y}: ${J(s)}`); }
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
console.log(`bins: ${sets} ready sets fit; ${N} drawers with ${bins} bins, moved, made smaller, and back from their links`);
