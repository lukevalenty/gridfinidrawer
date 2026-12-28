// Damaged links and nonsense: how often one opens as something else, that nothing crashes, and the slowest one.
//   node tests/link_fuzz.js [SEED [N]]
'use strict';
const fs = require('fs'), path = require('path'), up = f => path.join(__dirname, '..', f), S = require(up('sharecode.js')), L = require(up('linkmodel.js')), D = require(up('design.js'))(require('./designs.js').defs.params);
const lists = JSON.parse(fs.readFileSync(path.join(__dirname, 'link_designs.json'))), A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', N = +process.argv[3] || 20000, T = {}; let seed = +process.argv[2] || 1, worst = 0;
const r = n => (seed = seed * 48271 % 2147483647) % n, noise = n => { let s = A[2 + r(60)]; for (let j = 1; j < n; j++) s += A[r(62)]; return s; };
const go = (kind, s, was) => { if (s === was) return; const t = performance.now(); let e = 'opened'; try { const o = L.take(s); (o.design ? [o.design] : o.set.cabs).forEach(d => D.read(d)); } catch (x) { e = x.message; if (e !== 'damaged' && e !== 'newer') { console.error(s, x.stack); process.exitCode = 1; } } worst = Math.max(worst, performance.now() - t); const l = T[kind] = T[kind] || { damaged: 0, newer: 0, opened: 0 }; l[e]++; };
const one = n => (r(2) ? A[19 + r(3)] : 'N' + A[r(20)]) + n;            // (such a link begins like this: a design, an arrangement)
const pick0 = i => ['00', 'zz', '0z', 'V0', 'Az', '5U', 'mk', 'Hh'][i - 12];
const binned = JSON.parse(fs.readFileSync(path.join(__dirname, 'short_links.json'))).filter(x => /drawer_things|own_drawer_things/.test(JSON.stringify(x.opens)));
// (what version 2 cannot say, for example drawers of more than 14 squares, is written by version 1)
const short = f => { try { return [f()]; } catch (_) { return []; } };
const codes = [...lists.unseen, ...lists.opened].flatMap(c => short(() => L.encode(S.decode(c)))).concat(lists.sets.map(s => L.encodeSet({ ...s, cabs: s.cabs.map(c => S.decode(c)) })), binned.flatMap(({ link, epoch, opens: o }) => epoch === L.EPOCHS.length ? [link] : short(() => o.design ? L.encode(o.design) : L.encodeSet(o.set))));       // (as they were sent: writing them again takes longer than all the rest here)
for (let i = 0; i < N; i++) {
  const c = codes[i % codes.length], k = r(c.length), j = r(c.length - 1), x = [...c]; for (let n = 0; n < 3; n++) x[r(x.length)] = A[r(62)];
  go('one changed', c.slice(0, k) + A[r(62)] + c.slice(k + 1), c); go('two swapped', c.slice(0, j) + c[j + 1] + c[j] + c.slice(j + 2), c); go('one lost', c.slice(0, k) + c.slice(k + 1), c); go('one more', c.slice(0, k) + A[r(62)] + c.slice(k), c); go('cut off', c.slice(0, 1 + r(c.length - 1)), c); go('three changed', x.join(''), c);
  const n = noise([5, 12, 25, 60, 200][i % 5]); go('nonsense', n); go('nonsense, right checksum', L.sealed(n)); go('of epoch 1, right checksum', L.sealed(one(n)));
}
for (const c of ['0', '2', 'z']) go('very long', L.sealed('z' + c.repeat(23900))); for (let i = 0; i < 5; i++) go('very long', L.sealed(noise(23900))); for (let i = 0; i < 30; i++) go('very long, epoch 1', L.sealed(one(i < 12 ? A[i * 5].repeat(23900) : i < 20 ? noise(2 + r(60)) + pick0(i).repeat(23000 / 2) : noise(23900))));
console.table(T); console.log(`slowest ${worst.toFixed(0)} ms`); if (T['one changed'].opened || T['two swapped'].opened) { console.error('LINK FUZZ: a wrong or swapped character was not noticed'); process.exitCode = 1; }
