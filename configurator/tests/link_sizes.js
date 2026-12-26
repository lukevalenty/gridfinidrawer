// How long the links are, version 1 and now, with the version of the QR code (level M), and how fast. Only for looking; the check is short_links.js.
//   node tests/link_sizes.js
'use strict';
const fs = require('fs'), path = require('path'), up = f => path.join(__dirname, '..', f), S = require(up('sharecode.js')), L = require(up('linkmodel.js')), QR = require(up('qr.js')), Design = require(up('design.js')), D = Design(require('./designs.js').defs.params);
const lists = JSON.parse(fs.readFileSync(path.join(__dirname, 'link_designs.json'))), PAGE = 'https://lukevalenty.github.io/gridfinidrawer/', none = () => ({ body: {}, text: {}, use: {}, piece: {} });
const entropy = steps => steps.reduce((a, [, w, all]) => a + Math.log2(all / w), 0) / Math.log2(62), qr = t => { try { return (QR.make(t).length - 17) / 4; } catch (_) { return '-'; } };
const mean = l => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1), line = (name, l) => console.log(name.padEnd(34) + l.map(x => String(x).padStart(9)).join(''));
const sizes = (d, kind = 'd') => {
  let old, now, steps;
  if (kind === 'd') { old = S.first(d); now = S.encode(d); steps = L.put(L.complete(d))[0].steps; }
  else { const D36 = '0123456789abcdefghijklmnopqrstuvwxyz', order = [...new Set(d.cols.flat())]; old = ['1', d.cols.map(c => c.map(i => D36[i]).join('')).join('_'), Buffer.from(d.name).toString('base64').replace(/=/g, ''), ...d.cabs.map(S.first), 'sum'].join('-'); now = L.encodeSet(d); steps = L.put({ ...d, plugs: false, cols: d.cols.map(c => c.map(i => order.indexOf(i))), cabs: order.map(i => L.complete(d.cabs[i])) }, true)[0].steps; }
  return [old.length, now.length, entropy(steps).toFixed(1), qr(`${PAGE}#${kind}-${old}`), qr(`${PAGE}#${kind}-${now}`), qr(PAGE + '#' + L.toDigits(now))];
};
line('', ['before', 'now', 'entropy', 'QR before', 'QR now', 'QR digits']);
for (const p of JSON.parse(fs.readFileSync(up('presets.json')))) line('example ' + p.id, sizes(D.forLink(D.read(D.write({ name: '', use: p.use, load: p.load || 'medium', bed: 'h3c', chosen: false, join: false, shelf: 0, preset: null, params: p.params, paint: p.paint || none() })), '')));
const words = 'Screws|Nuts|Bolts|Washers|Drill bits|Pliers|Zip ties|Batteries'.split('|');
for (const n of [3, 4, 5, 6, 8]) line(`${n} drawers with usual labels`, sizes(D.forLink(D.read({ v: 2, defaults: S.DEFAULTS.length - 1, bed: 'p1s', chosen: true, use: 'workshop', load: 'medium', params: { num_drawers: n, label_texts: words.slice(-n) }, paint: none() }), '')));
for (const k of ['unseen', 'opened']) { const l = lists[k].map(c => sizes(S.decode(c))); line(`${l.length} designs, ${k}, average`, [0, 1, 2, 3, 4, 5].map(i => mean(l.map(x => +x[i])))); line('  largest', [0, 1, 2, 3, 4, 5].map(i => Math.max(...l.map(x => +x[i])))); }
for (const k of ['sets', 'own']) for (const s of lists[k]) line(`${s.cols.flat().length} cabinets, ${s.cabs.length} designs (${k === 'sets' ? 'unseen' : 'own'})`, sizes({ ...s, cabs: s.cabs.map(c => S.decode(c)) }, 's'));
// ---- speed
const time = (name, n, f) => { f(); const t = performance.now(); for (let i = 0; i < n; i++) f(i); console.log(name.padEnd(48) + ((performance.now() - t) / n).toFixed(2) + ' ms'); };
const ds = lists.unseen.map(c => S.decode(c)), cs = ds.map(d => L.encode(d)), big = { ...lists.own[2], cabs: lists.own[2].cabs.map(c => S.decode(c)) }, bc = L.encodeSet(big);
time('write a design', 300, i => L.encode(ds[(i || 0) % ds.length])); time('read a design', 300, i => L.take(cs[(i || 0) % cs.length])); time('write 60 cabinets', 10, () => L.encodeSet(big)); time('read 60 cabinets', 10, () => L.take(bc));
for (const w of ['screws and nuts', 'M3x8 bolts', 'qwx zjv', '漢字']) { const cabs = Array.from({ length: 36 }, (_, i) => ({ ...ds[0], name: w + i, params: { num_drawers: 28, label_texts: Array.from({ length: 28 }, (_, j) => `${i * 28 + j} ${(w + ' ').repeat(30)}`.slice(0, 60)) } })); time(`as much odd text as possible: ${w}`, 1, () => { try { L.encodeSet({ name: w, cols: [cabs.map((_, i) => i)], cabs }); } catch (_) { /* version 1 */ } }); }
