// How the weights in linkwords.js were made (linkrefs.js: choose()). Only for a new epoch with words of its own: those of an epoch that is out are frozen.
//   node tests/learn_links.js [PASSES [FILE...]]      prints the weights as JSON. FILE: more designs to learn from, a list of { design } or { set } as LinkModel.take() gives them
// Every cabinet of the word list is guessed by the others (a tenth is left out at a time), alone or with others of its subject; after each link the weights move a little to where they were at its end.
'use strict';
const fs = require('fs'), path = require('path'), up = f => path.join(__dirname, '..', f), S = require(up('sharecode.js')), L = require(up('linkmodel.js')), R = require(up('linkrefs.js')), Data = require(up('linkwords.js')), E = L.EPOCHS.length - 1, M = L.model(E), FOLDS = 10, PASSES = +process.argv[2] || 3;
let seed = 12345, topic = -1; const r = n => (seed = seed * 48271 % 2147483647) % n, cabs = [], lists = JSON.parse(fs.readFileSync(path.join(__dirname, 'link_designs.json')));
for (const l of Data.labels.split('\n')) if (l[0] === '#') topic++; else if (l) { const i = l.indexOf(':'); cabs.push({ row: cabs.length, topic, name: l.slice(0, i), labels: l.slice(i + 1).split(';') }); }
const design = c => L.complete({ v: 1, name: c.name, use: 'workshop', load: 'medium', auto: {}, params: { grid_width: 3, num_drawers: c.labels.length, label_texts: c.labels } }), set = l => ({ name: '', plugs: false, cols: l.map((_, i) => [i]), cabs: l }), order = s => { const o = [...new Set(s.cols.flat())]; return { ...s, plugs: !!s.plugs, cols: s.cols.map(c => c.map(i => o.indexOf(i))), cabs: o.map(i => L.complete(S.decode(s.cabs[i]))) }; };
const more = [...lists.opened.map(c => ({ design: L.complete(S.decode(c)) })), ...lists.sets.map(s => ({ set: order(s) })), ...process.argv.slice(3).flatMap(f => JSON.parse(fs.readFileSync(f)))];       // (not the unseen ones: they are for judging)
Data.weights = {}; let W = null, by = 0; const known = skip => { Data.skip = skip; R.forget(); const K = R.knowledge(); if (W) for (const k in W) K[k].set(W[k]); W = { w: K.w, a: K.a, b: K.b }; };
const step = x => { const c = L.writer(), T = R.run(c, M, x.design || x.set, !!x.set); for (const k in W) W[k].forEach((v, i) => { W[k][i] = v + Math.round((T[k][i] - v) * by); }); return c.steps.reduce((n, [, w, all]) => n + Math.log2(all / w), 0); };
for (let p = 0; p < PASSES; p++) {
  by = 0.2 * (1 - 0.8 * p / Math.max(1, PASSES - 1)); const mixed = cabs.map(c => [r(1e9), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]); let bits = 0;
  for (let f = 0; f < FOLDS; f++) {
    const mine = mixed.filter((_, i) => i % FOLDS === f), out = new Set(mine.map(c => c.row)); known(i => out.has(i));
    while (mine.length) { const l = [mine.shift()]; if (r(5) < 2) for (let n = 1 + r(3); n > 0; n--) { const j = mine.findIndex(c => c.topic === l[0].topic); if (j >= 0) l.push(...mine.splice(j, 1)); } bits += step(l.length > 1 ? { set: set(l.map(design)) } : { design: design(l[0]) }); }
    known(null); for (const x of more) if (r(FOLDS) < 3) step(x);
  }
  console.error(`pass ${p + 1}: ${(bits / cabs.length / 5.954).toFixed(1)} signs for a cabinet`);
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(W).map(([k, l]) => [k, Array.from(l, x => Math.round(x / 1024))]))));
