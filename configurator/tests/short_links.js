// The short links (linkmodel.js): every one in short_links.json opens as the design beside it, forever; what random designs say comes back; a next version can be added.
//   node tests/short_links.js [N [SEED]]    check, with N random designs (400)
//   node tests/short_links.js --add         after a new epoch or longer tables: add links that use them. NEVER change or delete one that is there
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), at = f => path.join(__dirname, f), up = f => path.join(__dirname, '..', f), J = JSON.stringify;
const wrong = [], has = (ok, text) => { if (!ok && wrong.length < 20) wrong.push(text); }, says = f => { try { f(); return 'opens'; } catch (e) { return e.message; } };
// a second copy of the two files, with changes: what a later page would have. change: [file, old text, new text]
function page(change = []) {
  const got = {}, load = f => { if (got[f]) return got[f].exports; const m = got[f] = { exports: {} }; let t = fs.readFileSync(up(f), 'utf8'); for (const [g, a, b] of change) if (g === f) { const n = t.replace(a, b); if (n === t) throw new Error('not there: ' + a); t = n; } vm.runInThisContext(`(function (module, exports, require) {${t}\n})`)(m, m.exports, x => load(x.replace('./', ''))); return m.exports; };
  return { S: load('sharecode.js'), L: load('linkmodel.js') };
}
const { S, L } = page(), sort = o => Array.isArray(o) ? o.map(sort) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sort(o[k])])) : o;
const text = (x, s = S) => x.design ? s.first(x.design) : J([x.set.name, x.set.plugs, x.set.cols, x.set.cabs.map(d => s.first(d))]), full = x => J(sort(x));
// ---- random designs, sensible and not
const { design, defs } = require('./designs.js'), Design = require(up('design.js')), D = Design(defs.params);
let x = +process.argv[3] || 7; const r = n => (x = (x * 48271) % 2147483647) % n, pick = l => l[r(l.length)], own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const ODD = ['Müll & Co', 'ШУРУПЫ', 'ネジ', 'M3x10', '1/4" bolts', 'nuts/bolts', 'a  b', ' x', 'Screws, nuts & Bolts', 'mcDONALD', 'İstanbul ß', '😀 toys', '\u0000\u0001', '-', '/', 'A-B-C', 'constructor', '__proto__', 'x'.repeat(60), '“quoted”', '0603 SMD', 'USB-C cables', 'usb-c', 'and and and', 'é', 'Ünter', '\ud800'];
const wordy = () => r(3) ? r(2) ? pick(ODD) : Array.from({ length: 1 + r(3) }, () => { const w = pick(S.WORDS); return pick([w, w.toUpperCase(), w[0].toUpperCase() + w.slice(1)]); }).join(pick([' ', ' & ', ', ', '-'])).slice(0, 60) : '';
const beds = [null, ...S.BRANDS[0][1]], colorful = () => { const o = { body: {}, text: {}, use: {}, piece: {} }; for (let i = r(3) ? 0 : r(12); i > 0; i--) { const [a, g, w] = pick(S.PLACES).split('.'), c = pick(S.FILAMENTS[0]); if (a === 'piece') (o.piece[g] = o.piece[g] || {})[w] = c; else o[a][g] = c; } return o; };
function any() {
  const s = design(), params = {}; for (const k in s) if (J(s[k]) !== J(D.rawDefault(k))) params[k] = s[k]; if (params.label_texts && r(2)) params.label_texts = params.label_texts.map(wordy);
  const o = { v: 2, defaults: S.DEFAULTS.length - 1, name: wordy(), use: pick(S.USES), load: pick(S.LOADS), bed: pick(beds), chosen: true, join: !r(6), params, paint: colorful() };
  const d = D.forLink(D.read(o), pick(['', wordy()])); d.paint = r(2) ? d.paint : colorful();
  if (!r(3)) for (let i = r(6); i > 0; i--) { const [k, how] = pick(S.SETTINGS); d.params[k] = pick([true, false, r(300) / 10, r(9), 'x' + r(9), [], ['', 'simple'], [5, 'slim'], [[3, 2, ''], []], Array.isArray(how) ? pick(how) : 3, r(3) ? null : { a: 1 }]); }
  if (!r(8)) d.params['new_thing_' + r(5)] = pick([1.5, 'text', [1, 2], true]); if (!r(9)) d.defaults = r(S.DEFAULTS.length); if (!r(9)) d.auto = {};
  if (!r(12)) for (const k in d.auto) if (!r(4)) d.auto[k] = pick([true, false, 5, 'none', 'color']);
  return d;
}
const many = g => { const f = () => JSON.parse(J(g())), cabs = [f()]; for (let n = r(8); n > 0; n--) { const c = r(3) ? JSON.parse(J(pick(cabs))) : f(); if (r(2)) c.name = wordy(); if (r(2)) c.params.label_texts = [wordy(), wordy()]; cabs.push(c); } const cols = [[]]; cabs.forEach((_, i) => { if (!r(3) && cols[cols.length - 1].length) cols.push([]); cols[cols.length - 1].push(i); if (!r(3)) cols[cols.length - 1].push(r(cabs.length)); }); return { name: wordy(), plugs: !r(4), cols, cabs }; };
const N = +process.argv[2] || 400; let own2 = 0, long = 0, sets = 0, older = 0, a1 = 0, a2 = 0; const some = [];
for (let i = 0; i < N; i++) {
  const d = any(), old = S.first(d); let c; try { c = L.encode(d); } catch (e) { long++; if (e.message !== 'no room') has(false, `a design cannot be written: ${e.stack}`); continue; }
  own2++; some.push(d); has(S.first(L.take(c).design) === old, 'a design comes back different: ' + c); has(S.find('#' + L.toDigits(c)) && S.first(S.find('#' + L.toDigits(c))) === old, 'the digits open differently: ' + c);
if (c.length > old.length) older++; a1 += old.length; a2 += Math.min(old.length, c.length);
}
for (let i = 0; i < N / 8; i++) { const a = many(() => pick(some)); let c; try { c = L.encodeSet(a); sets++; } catch (e) { has(false, `an arrangement cannot be written: ${e.stack}`); continue; } has(L.findSet('x #s-' + c + ' y'), 'an arrangement does not open'); }
// ---- damage: one sign changed or two swapped is always noticed
let tried = 0; for (const d of some.slice(0, 40)) { const c = L.encode(d); for (let k = 0; k < c.length; k++) { const y = pick([...'aZ09kQ']); if (y !== c[k]) { tried++; has(says(() => L.take(c.slice(0, k) + y + c.slice(k + 1))) !== 'opens', 'a wrong sign is not noticed: ' + c); } if (k && c[k] !== c[k - 1]) { tried++; has(says(() => L.take(c.slice(0, k - 1) + c[k] + c[k - 1] + c.slice(k + 1))) !== 'opens', 'two swapped signs are not noticed: ' + c); } } }
// ---- growing. (1) tables grow, nothing is done here; (2) a new epoch. Links from before open the same and are written the same as long as the epoch is; new things travel; an older page says 'newer'
{
  const T = 'sharecode.js', more = { setting: [T, /\n\];\n(?=\/\/ where a filament)/, "\n  ['zz_new', ['a','b']],\n];\n"], pull: [T, "['original','flip_pull','none']],\n  ['covered", "['original','flip_pull','none','zz_pull']],\n  ['covered"], printer: [T, /(\['Bambu Lab', \[[^\]]*)\]/, "$1,'zz9']"], brand: [T, /\n\];\n(?=\/\/ \[setting)/, "\n  ['Other', ['zz_mk4']],\n];\n"], brand2: [T, /\n\];\n(?=\/\/ \[setting)/, "\n  ['Other', ['zz_mk4','zz_mk5']],\n];\n"],
    place: [T, /\n\];\n(?=\/\/ product codes)/, "\n  'body.zz',\n];\n"], filament: [T, "'\n).split(' ')", " 99999'\n).split(' ')"], colors2: [T, "\n).split(' ')", "\n).split(' '), ['zz-red', 'zz-blue']"], load: [T, /(const LOADS = \[[^\]]*)\]/, "$1,'zz_load']"] };
  const grow = ['setting', 'pull', 'printer', 'brand', 'place', 'filament', 'load'].map(k => more[k]);
  const M1 = L.EPOCHS.length, epoch = [...grow, ['linkmodel.js', '\n}];\n', "\n}, { settings: S.SETTINGS.length, places: S.PLACES.length, filaments: S.FILAMENTS[0].length, defaults: S.DEFAULTS.length - 1, beds: { zz_mk4: 9, zz9: 9 }, set: { zz_new: 300, handle_style: 200 }, words: { fasteners: 'zz-clips', zznew: 'gluons,zorbs' } }];\n"]];
  const A = page(grow), B = page(epoch), base = some.slice(0, 60), news = [{ bed: 'zz_mk4' }, { bed: 'zz9' }, { load: 'zz_load' }, { params: { zz_new: 'b' } }, { params: { handle_style: 'zz_pull' } }, { paint: { body: { zz: '99999' }, text: {}, use: {}, piece: {} } }].map(n => ({ ...D.forLink(D.read({ v: 2, defaults: S.DEFAULTS.length - 1, params: {} }), ''), ...n }));
  for (const d of base) { const c = L.encode(d); has(A.L.encode(d) === c, 'longer tables change what is written'); for (const p of [A, B]) has(p.S.first(p.S.decode(c)) === p.S.first(d), 'an old link opens differently after growing'); const n = B.L.encode(d); has(B.S.first(B.S.decode(n)) === B.S.first(d), 'the next epoch does not come back'); has(says(() => S.decode(n)) === 'newer', 'an old page opens a link of the next epoch'); }
  // a brand of its own first, then another printer of the first brand: the places in the tables must not move
  const C = page([more.brand, more.colors2]), C2 = page([more.printer, more.brand2, more.filament, more.colors2]), c0 = { ...news[0], paint: { body: { cabinet: 'zz-red' }, text: {}, use: {}, piece: {} } };
  has(C2.S.first(C2.S.decode(C.L.encode(c0))) === C2.S.first(c0), 'another brand moves when the first one grows');
  let a = 0, b = 0; for (const d of news) { const c = A.L.encode(d), n = B.L.encode(d); a += c.length; b += n.length; has(A.S.first(A.S.decode(c)) === A.S.first(d) && B.S.first(B.S.decode(n)) === B.S.first(d), 'something new does not travel'); has(says(() => S.decode(c)) === 'newer' && says(() => S.decode(n)) === 'newer', 'an old page does not say newer: ' + J(d)); has(B.S.first(B.S.decode(c)) === B.S.first(d), 'the next epoch does not open what was sent just before it'); }
  console.log(`growing: ${M1} epoch${M1 > 1 ? 's' : ''} now; new things take ${(a / news.length).toFixed(1)} signs without a new epoch, ${(b / news.length).toFixed(1)} with one`);
}
// ---- a reminder, no fault: what came after the last epoch works, but takes more room
{ const m = L.model(L.EPOCHS.length - 1), n = S.SETTINGS.length - m.settings + S.PLACES.length - m.places + S.FILAMENTS[0].length - m.filaments + S.DEFAULTS.length - 1 - m.defaults; if (n) console.log(`short links: ${n} entries of the tables are newer than the last epoch in linkmodel.js`); }
// ---- the links that must open forever
const FILE = at('short_links.json'), kept = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : [];
kept.forEach(({ link, opens }, i) => { let o; try { o = L.take(link); } catch (e) { has(false, `link ${i + 1} no longer opens: ${e.message}`); return; } has(full(o) === full(opens), `link ${i + 1} opens differently: ${link}`); });
if (process.argv.includes('--add') && !wrong.length) {
  const add = [...some.slice(0, 160).map(d => L.encode(d)), ...Array.from({ length: 12 }, () => L.encodeSet(many(() => pick(some))))], made = new Date().toISOString().slice(0, 10);
  const words = [...L.model(L.EPOCHS.length - 1).natural]; while (words.length) add.push(L.encode({ ...some[0], params: { label_texts: words.splice(0, 28) } }));      // (every word once)
  for (const link of add) kept.push({ made, epoch: L.EPOCHS.length, link, opens: JSON.parse(J(L.take(link))) }); fs.writeFileSync(FILE, '[\n' + kept.map(k => J(k)).join(',\n') + '\n]\n'); console.log(`added ${add.length} links`);
}
if (wrong.length) { console.error(`SHORT LINKS: ${wrong.length} problems\n  ` + wrong.join('\n  ')); process.exit(1); }
console.log(`short links: ${kept.length} open as they did; ${own2} random designs and ${sets} arrangements came back${long ? `, ${long} are left to version 1` : ''}; ${tried} typing errors noticed; version 1 ${(a1 / own2).toFixed(0)} signs, now ${(a2 / own2).toFixed(0)}, ${older} shorter in version 1`);
