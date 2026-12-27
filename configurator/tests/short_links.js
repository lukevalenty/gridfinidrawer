// The short links (linkmodel.js): every one in short_links.json opens as the design beside it, forever; what random designs say comes back; a next version can be added.
//   node tests/short_links.js [N [SEED]]    check, with N random designs (400)
//   node tests/short_links.js --add         after a new epoch or longer tables: add links that use them. NEVER change or delete one that is there
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), at = f => path.join(__dirname, f), up = f => path.join(__dirname, '..', f), J = JSON.stringify;
const wrong = [], has = (ok, text) => { if (!ok && wrong.length < 20) wrong.push(text); }, says = f => { try { f(); return 'opens'; } catch (e) { return e.message; } };
// a second copy of the files, with changes: what a later page would have. change: [file, old text, new text]; math: their Math. (bins_layout.js comes from the model and may change with it: no link may need it)
function page(change = [], math = Math) {
  const none = new Proxy({}, { get: (_, k) => () => { throw new Error(`bins_layout.js: ${String(k)} is used`); } }), got = { 'bins_layout.js': { exports: none } }, load = f => { if (got[f]) return got[f].exports; const m = got[f] = { exports: {} }; let t = fs.readFileSync(up(f), 'utf8'); for (const [g, a, b] of change) if (g === f) { const n = t.replace(a, b); if (n === t) throw new Error('not there: ' + a); t = n; } vm.runInThisContext(`(function (module, exports, require, Math) {${t}\n})`, { filename: up(f) })(m, m.exports, x => load(x.replace('./', '')), math); return m.exports; };
  return { S: load('sharecode.js'), L: load('linkmodel.js'), R: load('linkrefs.js'), T: load('things.js'), B: load('bins.js') };
}
const { S, L, R, T, B } = page(), LAST = L.EPOCHS.length - 1, sort = o => Array.isArray(o) ? o.map(sort) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sort(o[k])])) : o;
const text = (x, s = S) => x.design ? s.first(x.design) : J([x.set.name, x.set.plugs, x.set.cols, x.set.cabs.map(d => s.first(d))]), full = x => J(sort(x));
// ---- random designs, sensible and not
const { design, defs } = require('./designs.js'), Design = require(up('design.js')), D = Design(defs.params);
let x = +process.argv[3] || 7; const r = n => (x = (x * 48271) % 2147483647) % n, pick = l => l[r(l.length)], own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const BINS = ['drawer_things', 'own_drawer_things']; const ODD = ['Müll & Co', 'ШУРУПЫ', 'ネジ', 'M3x10', '1/4" bolts', 'nuts/bolts', 'a  b', ' x', 'Screws, nuts & Bolts', 'mcDONALD', 'İstanbul ß', '😀 toys', '\u0000\u0001', '-', '/', 'A-B-C', 'constructor', '__proto__', 'x'.repeat(60), '“quoted”', '0603 SMD', 'USB-C cables', 'usb-c', 'and and and', 'é', 'Ünter', '\ud800'];
const wordy = () => r(3) ? r(2) ? pick(ODD) : Array.from({ length: 1 + r(3) }, () => { const w = pick(S.WORDS); return pick([w, w.toUpperCase(), w[0].toUpperCase() + w.slice(1)]); }).join(pick([' ', ' & ', ', ', '-'])).slice(0, 60) : '';
const beds = [null, ...S.BRANDS[0][1]], colorful = () => { const o = { body: {}, text: {}, use: {}, piece: {} }; for (let i = r(3) ? 0 : r(12); i > 0; i--) { const [a, g, w] = pick(S.PLACES).split('.'), c = pick(S.FILAMENTS[0]); if (a === 'piece') (o.piece[g] = o.piece[g] || {})[w] = c; else o[a][g] = c; } return o; };
// bins: ready sets, with other words, with other answers, turned, side by side, over each other, one like another
const words3 = () => pick([wordy, () => `${pick(T.SIGNS)}|${wordy()}`, () => pick(['AA', 'AAA', 'M3x8', 'Löffel', 'spoon|Big', ' ', '', '1/4"', '9V', 'zz|top'])])();
const value = (v, d = 0) => { if (Array.isArray(v)) { const o = v.map(e => r(4) ? e : value(e, d + 1)); if (!r(3) && o.length > 1 && !d) o.splice(r(o.length), 1); if (!r(3) && o.length && !d) o.splice(r(o.length + 1), 0, value(pick(o), 1)); return o; } return typeof v === 'number' ? pick([v + 1, Math.max(0, v - 1), v * 2, v / 2, r(100) / 10, r(300), r(1e6) / 1000]) : pick(['edge', 'flat', 'stand', 'lie', 'round', 'at', words3()]); };
function bin(l, W, D) {
  if (l.length && !r(3)) { const q = JSON.parse(J(pick(l))); q[1] = r(W); q[2] = r(D); if (r(2)) q[6] = q[6].filter(e => e[0] !== 'labels').concat(r(3) ? [['labels', [words3()]]] : []); return T.bin(q); }
  const kind = pick(['plain', 'plain', ...T.ORDER]), all = Object.values(B.KINDS[kind].sets), P = B.pairs(pick(all)).map(e => r(4) ? e : [e[0], value(e[1])]);
  for (let i = r(3) ? 0 : r(4); i > 0; i--) { const k = pick([...T.COMMON, ...T.KEYS[kind]]), at = P.findIndex(e => e[0] === k), like = all.map(B.pairs).flatMap(e => e).filter(e => e[0] === k); if (at >= 0) P.splice(at, 1); if (r(4)) P.push([k, k === 'labels' ? Array.from({ length: r(6) }, words3) : k === 'front' ? wordy() : like.length ? value(pick(like)[1]) : r(20) / 4]); }
  return T.bin([kind, r(W), r(D), 1 + r(r(9) ? 4 : 14), 1 + r(r(9) ? 4 : 14), r(4) ? 0 : r(4), P, r(3) ? 0 : r(41)]);
}
function binsIn(W, D, from) { let l = from && r(3) ? JSON.parse(J(from)) : []; for (let i = r(r(9) ? 7 : 61); i > 0 && l.length < 60; i--) { const q = bin(l, W, D); if (!q) continue; const s = r(9) ? T.spot(q, l, W, D) : q; if (s) l.push(s); } if (from && l.length && r(2)) l.splice(r(l.length), 1); if (r(2)) l = T.fill(l, W, D, r(9)); return l.slice(0, 60); }
function withBins(p, from) {
  const W = p.grid_width > 0 && p.grid_width < 15 ? p.grid_width : 5, D = p.grid_depth > 0 && p.grid_depth < 15 ? p.grid_depth : 5, old = [(from || {}).drawer_things || [(from || {}).own_drawer_things]].flat().filter(l => Array.isArray(l) && l.every(q => Array.isArray(q) && T.bin(q))), one = i => r(4) ? binsIn(W, D, r(2) ? pick(old) || null : old[i]) : [];
  if (!r(4)) { p.only_bins = !!r(9); p.own_drawer_width = 1 + r(14); p.own_drawer_depth = 1 + r(14); p.own_drawer_things = binsIn(p.own_drawer_width, p.own_drawer_depth, pick(old)); } else { p.drawer_things = Array.from({ length: 1 + r(4) }, (_, i) => one(i)); if (r(3)) while (p.drawer_things.length && !p.drawer_things[p.drawer_things.length - 1].length) p.drawer_things.pop(); }
  if (!r(3)) p.bin_label_style = pick(S.SETTINGS.find(e => e[0] === 'bin_label_style')[1]); if (!r(4)) p.drawer_bottoms = Array.from({ length: 1 + r(5) }, () => pick(['', 'things', 'flat'])); if (!r(6)) p.drawer_bottom = 'things';
  if (!r(20)) p.drawer_things = pick([[[['plain', 0, 0, 0, 0, 0, [], 0]]], [['plain']], [5], 'x', [[['zz', 0, 0, 1, 1, 0, [], 0]]], [[null]], [[['plain', 0, 0, 1, 1, 0, [['zz', 1]], 0]]]]); return p;
}
function any() {
  const s = design(), params = {}; for (const k in s) if (J(s[k]) !== J(D.rawDefault(k))) params[k] = s[k]; if (params.label_texts && r(2)) params.label_texts = params.label_texts.map(wordy);
  const o = { v: 2, defaults: S.DEFAULTS.length - 1, name: wordy(), use: pick(S.USES), load: pick(S.LOADS), bed: pick(beds), chosen: true, join: !r(6), params, paint: colorful() };
  const d = D.forLink(D.read(o), pick(['', wordy()])); d.paint = r(2) ? d.paint : colorful();
  if (!r(3)) for (let i = r(6); i > 0; i--) { const [k, how] = pick(S.SETTINGS); d.params[k] = pick([true, false, r(300) / 10, r(9), 'x' + r(9), [], ['', 'simple'], [5, 'slim'], [[3, 2, ''], []], Array.isArray(how) ? pick(how) : 3, r(3) ? null : { a: 1 }]); }
  if (!r(8)) d.params['new_thing_' + r(5)] = pick([1.5, 'text', [1, 2], true]); if (!r(9)) d.defaults = r(S.DEFAULTS.length); if (!r(9)) d.auto = {};
  if (!r(12)) for (const k in d.auto) if (!r(4)) d.auto[k] = pick([true, false, 5, 'none', 'color']);
  if (!r(3)) withBins(d.params);
  return d;
}
// small changes to a cabinet that is there already: what the next one inherits
function alter(c, cabs) {
  const p = c.params, keys = Object.keys(p), from = pick(cabs), [k, how] = pick(S.SETTINGS), g = pick(S.PLACES).split('.');
  if (!r(3) && (from.params.drawer_things || from.params.own_drawer_things)) return void withBins(p, from.params);
  switch (r(9)) {
    case 0: if (keys.length) delete p[pick(keys)]; break; case 1: p[k] = Array.isArray(how) ? pick(how) : how === 'yesno' ? !r(2) : r(40) / 2; break; case 2: if (own(from.params, k)) p[k] = JSON.parse(J(from.params[k])); break;
    case 3: if (p.label_texts && p.label_texts.length) p.label_texts[r(p.label_texts.length)] = pick([wordy(), 'Screws 2', 'Screws 3', '', ...(from.params.label_texts || [])]); break;
    case 4: if (p.drawer_bin_units && p.drawer_bin_units.length) { if (r(2)) p.drawer_bin_units[r(p.drawer_bin_units.length)] = 4 + r(17); else { p.drawer_bin_units.push(6); p.num_drawers = p.drawer_bin_units.length; } } break;
    case 5: c.bed = pick(beds); break; case 6: c.load = pick(S.LOADS); break; case 7: c.name = pick([from.name, from.name + ' 2', '']); break;
    default: if (g[0] === 'piece') (c.paint.piece[g[1]] = c.paint.piece[g[1]] || {})[g[2]] = pick(S.FILAMENTS[0]); else if (r(2)) c.paint[g[0]][g[1]] = pick(S.FILAMENTS[0]); else delete c.paint[g[0]][Object.keys(c.paint[g[0]])[0]];
  }
}
const many = g => { const f = () => JSON.parse(J(g())), cabs = [f()]; for (let n = r(8); n > 0; n--) { const c = r(3) ? JSON.parse(J(pick(cabs))) : f(); if (r(2)) c.name = wordy(); if (r(2)) c.params.label_texts = [wordy(), wordy()]; for (let m = r(4); m > 0; m--) alter(c, cabs); cabs.push(c); } const cols = [[]]; cabs.forEach((_, i) => { if (!r(3) && cols[cols.length - 1].length) cols.push([]); cols[cols.length - 1].push(i); if (!r(3)) cols[cols.length - 1].push(r(cabs.length)); }); return { name: wordy(), plugs: !r(4), cols, cabs }; };
// cabinets as people make them, one like the other in this and that: series of labels, drawers of all kinds, the examples' colors with one more or less
const HEIGHT = [3, 4, 6, 6, 6, 8, 12, 20, 'one layer', 'one layer', 'slim'].slice(1), some1 = (l, n) => Array.from({ length: n }, () => pick(l)), series = n => { const k = r(6), a = 1 + r(9), s = 1 + r(4), w = pick(S.WORDS); return Array.from({ length: n }, (_, i) => [`M${a + i * s}`, `${w} ${a + i}`, `${a + i * 10}-${a + 9 + i * 10}`, `${w} 0${a + i}`, `${w}, ${pick(S.WORDS)}`, `${w} ${a + i * s} x ${i}`][k]); };
function usual(last) {
  const n = r(9) ? 1 + r(8) : 13 + r(15), p = { grid_width: 1 + r(6), grid_depth: 1 + r(6), num_drawers: n, label_texts: series(n) }, c = { v: 1, auto: {}, defaults: S.DEFAULTS.length - 1, name: pick([wordy(), 'Screws 1', 'Box 1-20']), use: pick(S.USES), load: pick(S.LOADS), bed: pick(beds), who: r(5) ? '' : 'Max', join: !r(6), params: p, paint: { body: {}, text: {}, use: {}, piece: {} } };
  if (r(2)) p.drawer_bin_units = some1(HEIGHT, n); if (!r(4)) p.drawer_slides = 'simple'; if (!r(4)) p.drawer_bottom = pick(['dividers', 'flat', 'gridfinity']); const part = l => { const x = some1(l, 1 + r(n)); x[x.length - 1] = l[1]; return x; }; if (!r(4)) p.drawer_bottoms = part(['', 'dividers']); if (!r(5)) p.drawer_slides_each = part(['', 'simple', 'sliders']); if (!r(5)) p.handle_style_each = part(['', 'flip_pull']);
  if ([p.drawer_bottom, ...(p.drawer_bottoms || [])].includes('dividers')) p.divider_layouts = Array.from({ length: n }, () => r(3) ? [] : [1 + r(4), 1 + r(3), '']); if (p.divider_layouts) { while (p.divider_layouts.length && !p.divider_layouts[p.divider_layouts.length - 1].length) p.divider_layouts.pop(); if (!p.divider_layouts.length) delete p.divider_layouts; }
  const paint = o => { for (const [k, v] of Object.entries(o)) { const [a, g, w] = k.split('.'); if (a === 'piece') (c.paint.piece[g] = c.paint.piece[g] || {})[w] = v; else c.paint[a][g] = v; } }, theme = { ...pick(L.model(LAST).colors) }; if (!r(3)) delete theme[pick(Object.keys(theme))]; if (r(2)) paint(theme); if (!r(4)) paint({ [`body.${pick(['cabinet', 'drawer', 'zz_part'])}`]: r(4) ? pick(S.FILAMENTS[0]) : 'my red' });
  if (r(3)) p.label_style = 'raised'; if (!r(3)) p.handle_width = 40 + r(60);
  if (last && r(5)) { const q = JSON.parse(J(last)); for (const k of Object.keys(q)) if (r(3)) c[k] = q[k]; if (r(2)) for (const k of Object.keys(q.params)) if (r(3)) c.params[k] = q.params[k]; }
  if (!r(4)) withBins(p, last && last.params);
  return D.forLink(D.read({ ...c, v: 2, chosen: true }), c.who) && c;
}
const wall = n => { const cabs = [usual()]; while (cabs.length < n) cabs.push(usual(pick(cabs))); if (n > 2 && r(2)) cabs.push(JSON.parse(J(cabs[0]))); const cols = []; for (let i = 0; i < cabs.length;) { const h = r(12) ? 1 + r(3) : 13 + r(4); cols.push([]); while (cols[cols.length - 1].length < h) cols[cols.length - 1].push(i < cabs.length && (r(3) || !i) ? i++ : r(i)); } return { name: wordy(), plugs: !r(5), cols, cabs }; };
const N = +process.argv[2] || 400, by = L.EPOCHS.map(() => [0, 0]); let own2 = 0, long = 0, sets = 0, older = 0, a1 = 0, a2 = 0, odd = 0; const some = [];
// what the first rules can say, all later ones can say too; the link that goes out is the shortest
let crammed = 0, asked = 0;      // (a very full drawer can have no room by the later rules: then the link that goes out is that of the first ones)
const each = (f, kind) => { const why = [], l = L.EPOCHS.map((_, e) => { try { return f(e); } catch (x) { why[e] = x.message; return ''; } }), best = f(); asked++; if (l[0] && why.includes("no room")) crammed++; l.forEach((c, e) => { has(c || !l[0] || why[e] === 'no room', `epoch ${e} cannot say ${kind} that epoch 0 can: ${l[0]}`); has(!c || c.length >= best.length, 'not the shortest'); if (l[0] && c) { by[e][0] += l[0].length; by[e][1] += c.length; } }); return best; };
for (let i = 0; i < N; i++) {
  const d = any(), old = S.first(d); let c; try { c = each(e => L.encode(d, e), 'a design'); } catch (e) { long++; if (e.message !== 'no room') has(false, `a design cannot be written: ${e.stack}`); continue; }
  own2++; some.push(d); has(S.first(L.take(c).design) === old, 'a design comes back different: ' + c); has(S.find('#' + L.toDigits(c)) && S.first(S.find('#' + L.toDigits(c))) === old, 'the digits open differently: ' + c);
if (c.length > old.length) older++; a1 += old.length; a2 += Math.min(old.length, c.length);
}
// (only nonsense that the first rules refuse as well may be refused)
for (let i = 0; i < N / 8; i++) { const a = i % 2 ? wall(1 + r(9)) : many(() => pick(some)); let c; try { c = each(e => L.encodeSet(a, e), 'an arrangement'); sets++; } catch (e) { has(e.message === 'no room', `an arrangement cannot be written: ${e.stack}`); continue; } has(L.findSet('x #s-' + c + ' y'), 'an arrangement does not open'); }
// ---- an earlier cabinet with nonsense where a list or a number belongs does not stop the ones after it from being like it
for (const k of [...L.parts.DRAWERS, 'handle_style', 'drawer_lock', 'carry_handle', 'drawer_things', 'own_drawer_things', 'only_bins', 'own_drawer_width', 'grid_width']) for (const v of [null, true, 7, 'x3', '', {}, { length: 3 }, [], [null], [[]], [null, [2, 1, '']], [5, 'slim'], [1, { a: 1 }], ['', 'dividers']]) {
  const [a, b, c] = [usual(), usual(), usual()]; a.params[k] = v; b.params.drawer_bottom = 'dividers'; b.params.divider_layouts = Array.from({ length: b.params.num_drawers }, () => [2, 1, '']); const s = { name: '', plugs: false, cols: [[0, 1], [2]], cabs: [a, b, c] };
  try { each(e => L.encodeSet(s, e), `an arrangement with ${k}: ${J(v)}`); odd++; } catch (e) { has(e.message === 'no room', `${k}: ${J(v)} cannot be written: ${e.stack}`); }
}
has(crammed <= Math.max(3, asked / 100), `${crammed} of ${asked} are too full for the later rules`);
has(odd > 100, 'the first rules refuse too much nonsense: ' + odd);
// ---- cabinets with bins as the page makes them are said by the last rules, and shorter than by version 1 (a very full cabinet or drawer may have no room there: then the link of version 1 has to bring back every sign of it, and that may happen to 1 in 20 at the most); a cabinet like the last one takes next to nothing for its bins
{ let n = 0, a = 0, b = 0, last = null, crowded = 0, seen = 0; for (let i = 0; i < N / 2; i++) { const d = usual(last); last = d; if (!BINS.some(k => own(d.params, k) && S.fits(S.SETTINGS.find(e => e[0] === k)[1], d.params[k])) || own(d.params, 'drawer_things') && !S.fits('things', d.params.drawer_things)) continue; seen++; let c = '', why = ''; try { c = L.encode(d, LAST); } catch (e) { why = e.message; } if (!c && why === 'no room') { crowded++; has(says(() => S.decode(S.first(d))) === 'opens' && S.first(S.decode(S.first(d))) === S.first(d), 'a very full cabinet comes back different by version 1: ' + J(d)); continue; } has(c, `bins cannot be said (${why}): ` + J(d)); if (!c) continue; n++; a += S.first(d).length; b += c.length; const two = L.encodeSet({ name: '', plugs: false, cols: [[0, 1]], cabs: [d, { ...d, name: 'Two' }] }, LAST); has(two.length < c.length + 20, `a second cabinet with the same bins takes ${two.length - c.length} signs`); }
  has(crowded <= Math.max(4, seen / 20), `${crowded} of ${seen} cabinets with bins are too full for a short link`);
  has(n > N / 20 && b < a * 0.75, `bins: ${n} designs, ${a} signs by version 1, ${b} by the last rules`); }
// ---- damage: one sign changed or two swapped is always noticed
let tried = 0; for (const d of some.slice(0, 40)) { const c = L.encode(d); for (let k = 0; k < c.length; k++) { const y = pick([...'aZ09kQ']); if (y !== c[k]) { tried++; has(says(() => L.take(c.slice(0, k) + y + c.slice(k + 1))) !== 'opens', 'a wrong sign is not noticed: ' + c); } if (k && c[k] !== c[k - 1]) { tried++; has(says(() => L.take(c.slice(0, k - 1) + c[k] + c[k - 1] + c.slice(k + 1))) !== 'opens', 'two swapped signs are not noticed: ' + c); } } }
// ---- growing. (1) tables grow, nothing is done here; (2) a new epoch. Links from before open the same and are written the same as long as the epoch is; new things travel; an older page says 'newer'
{
  const T = 'sharecode.js', more = { setting: [T, /\n\];\n(?=\/\/ where a filament)/, "\n  ['zz_new', ['a','b']],\n];\n"], pull: [T, "['original','flip_pull','none']],\n  ['covered", "['original','flip_pull','none','zz_pull']],\n  ['covered"], printer: [T, /(\['Bambu Lab', \[[^\]]*)\]/, "$1,'zz9']"], brand: [T, /\n\];\n(?=\/\/ \[setting)/, "\n  ['Other', ['zz_mk4']],\n];\n"], brand2: [T, /\n\];\n(?=\/\/ \[setting)/, "\n  ['Other', ['zz_mk4','zz_mk5']],\n];\n"],
    place: [T, /\n\];\n(?=\/\/ product codes)/, "\n  'body.zz',\n];\n"], filament: [T, "'\n).split(' ')", " 99999'\n).split(' ')"], colors2: [T, "\n).split(' ')", "\n).split(' '), ['zz-red', 'zz-blue']"], load: [T, /(const LOADS = \[[^\]]*)\]/, "$1,'zz_load']"] };
  const grow = ['setting', 'pull', 'printer', 'brand', 'place', 'filament', 'load'].map(k => more[k]);
  const M1 = L.EPOCHS.length, epoch = [...grow, ['linkmodel.js', '\n}];\n', "\n}, { settings: S.SETTINGS.length, places: S.PLACES.length, filaments: S.FILAMENTS[0].length, defaults: S.DEFAULTS.length - 1, beds: { zz_mk4: 9, zz9: 9 }, set: { zz_new: 300, handle_style: 200 }, words: { fasteners: 'zz-clips', zznew: 'gluons,zorbs' } }];\n"]];
  const A = page(grow), B = page(epoch), base = some.slice(0, 60), news = [{ bed: 'zz_mk4' }, { bed: 'zz9' }, { load: 'zz_load' }, { params: { zz_new: 'b' } }, { params: { handle_style: 'zz_pull' } }, { paint: { body: { zz: '99999' }, text: {}, use: {}, piece: {} } }].map(n => ({ ...D.forLink(D.read({ v: 2, defaults: S.DEFAULTS.length - 1, params: {} }), ''), ...n }));
  for (const d of base) { const c = L.encode(d); has(A.L.encode(d) === c, 'longer tables change what is written'); for (const p of [A, B]) has(p.S.first(p.S.decode(c)) === p.S.first(d), 'an old link opens differently after growing'); const n = B.L.encode(d); has(B.S.first(B.S.decode(n)) === B.S.first(d), 'the next epoch does not come back'); has(says(() => S.decode(n)) === 'newer' || S.first(S.decode(n)) === S.first(d), 'an old page opens a link of the next epoch as something else'); }
  // a brand of its own first, then another printer of the first brand: the places in the tables must not move
  const C = page([more.brand, more.colors2]), C2 = page([more.printer, more.brand2, more.filament, more.colors2]), c0 = { ...news[0], paint: { body: { cabinet: 'zz-red' }, text: {}, use: {}, piece: {} } };
  has(C2.S.first(C2.S.decode(C.L.encode(c0))) === C2.S.first(c0), 'another brand moves when the first one grows');
  let a = 0, b = 0; for (const d of news) { const c = A.L.encode(d), n = B.L.encode(d); a += c.length; b += n.length; has(A.S.first(A.S.decode(c)) === A.S.first(d) && B.S.first(B.S.decode(n)) === B.S.first(d), 'something new does not travel'); has(says(() => S.decode(c)) === 'newer' && says(() => S.decode(n)) === 'newer', 'an old page does not say newer: ' + J(d)); has(B.S.first(B.S.decode(c)) === B.S.first(d), 'the next epoch does not open what was sent just before it'); }
  // bins: more ready sets, signs, answers and kinds. What is out opens the same, new ones travel, an older page says 'newer'
  const G = page([['bins.js', "'Six compartments': { nx: 3, ny: 2 } } },", "'Six compartments': { nx: 3, ny: 2 }, 'Zz': { nx: 5, ny: 4, curve: 9 } } },\n  zzbox: { name: 'Zz', for: 'zz', symbol: 'star', ask: [['size', 'Zz?', '', 1, 8, 1]], sets: { 'One zz': { size: 3 }, 'Two zz': { size: 4, name: 'Zz' } } },"], ['things.js', "'star', 'heart']", "'star', 'heart', 'zz']"], ['things.js', "'lip', 'front']", "'lip', 'front', 'zzall']"], ['things.js', "'gap', 'room', 'each', 'cap']", "'gap', 'room', 'each', 'cap', 'zz']"], ['things.js', "trace: ['shapes', 'fingers'] }", "trace: ['shapes', 'fingers'], zzbox: ['size', 'zzmore'] }"], ['things.js', "'rolls', 'trace']", "'rolls', 'trace', 'zzbox']"]]);
  const full3 = d => J([d.name, d.params, d.paint, d.auto]), put = l => ({ ...D.forLink(D.read({ v: 2, defaults: S.DEFAULTS.length - 1, params: {} }), ''), params: { drawer_things: [l] } }); let grown = 0;
  for (const d of some) if (BINS.some(k => own(d.params, k))) { let c; try { c = L.encode(d, LAST); } catch (_) { continue; } grown++; has(full3(G.L.take(c).design) === full3(L.take(c).design), 'bins open differently when the lists of bins have grown'); if (grown > 150) break; }
  for (const q of [['plain', 0, 0, 2, 2, 0, [['nx', 5], ['ny', 4], ['curve', 9]], 0], ['plain', 0, 0, 2, 2, 0, [['zzall', 7], ['nx', 1], ['ny', 1]], 0], ['rounds', 0, 0, 2, 2, 0, [['labels', ['zz|A']], ['d', 14], ['zz', 3]], 0], ['zzbox', 1, 0, 2, 3, 0, [['size', 3]], 0], ['zzbox', 1, 0, 2, 3, 1, [['labels', ['Zz']], ['zzall', 2], ['size', 5], ['zzmore', 4]], 3]]) {
    has(G.S.fits('things', [[q]]), 'the test itself: ' + J(q)); const d = put([q, ['plain', 4, 4, 1, 1, 0, [], 0]]), c = G.L.encode(d, LAST); has(full3(G.L.take(c).design) === full3(d), 'a new kind of bin does not travel: ' + J(q)); const o = says(() => L.take(c)); has(o === 'newer' || o === 'opens' && full3(L.take(c).design) === full3(d), `an old page says ${o} to a new bin: ${J(q)}`); }
  has(grown > 20, 'too few designs with bins: ' + grown);
  // a ready set gets better sizes: links that are out keep theirs, and the new sizes travel
  const Z = page([['bins.js', /'fork\|Forks', 6, 205/g, "'fork|Forks', 7, 209"]]); let same3 = 0;
  for (const d of some) if (BINS.some(k => own(d.params, k)) && ++same3 < 120) for (const e of [LAST, 'one']) { let c; try { c = e === 'one' ? S.first(d) : L.encode(d, e); } catch (_) { continue; } const read = x => full3(e === 'one' ? x.S.decode(c) : x.L.take(c).design); has(read(Z) === read({ S, L }), 'a link changes when a ready set gets other sizes'); }
  console.log(`growing: ${M1} epoch${M1 > 1 ? 's' : ''} now; new things take ${(a / news.length).toFixed(1)} signs without a new epoch, ${(b / news.length).toFixed(1)} with one`);
}
// ---- the same in every browser: with all Math functions broken that may differ, everything opens and is written the same; and every number the guesses are made of is a whole one
{
  const Bare = new Proxy({}, { get: (_, k) => { if (!['floor', 'ceil', 'round', 'imul', 'abs', 'min', 'max'].includes(k)) throw new Error(`Math.${String(k)} is used`); return Math[k]; } }), P = page([], Bare);
  for (const d of some.slice(0, 40)) for (const e of [LAST, 0]) { const c = says(() => L.encode(d, e)) === 'opens' && L.encode(d, e); if (c) has(says(() => { if (P.L.encode(d, e) !== c || full(P.L.take(c)) !== full(L.take(c))) throw new Error('other links'); }) === 'opens', 'not the same without the Math functions'); }
  const a = wall(9), T = R.run(L.writer(), L.model(LAST), { ...a, cols: [a.cabs.map((_, i) => i)], cabs: a.cabs.map(L.complete) }, true), l = [T.w, T.a, T.b, T.x, T.n0, T.n1, T.votes, T.topics, ...T.sn, ...T.answers.values(), T.past.map(b => b.n), ...Object.values(R.knowledge()).filter(ArrayBuffer.isView)];
  has(l.every(l => l.every(Number.isSafeInteger)), 'a number is not a whole one');
}
// ---- a page gets the newer rules when it needs them. Without them it writes by epoch 0 and says why it cannot read
const loading = (async () => {
  const src = f => fs.readFileSync(up(f), 'utf8'), d = some.find(d => says(() => L.encode(d, 0)) === 'opens' && L.encode(d) === L.encode(d, LAST) && L.encode(d) !== L.encode(d, 0) && L.encode(d, 0).length < S.first(d).length), c = L.encode(d), asked = []; let there = false;
  const W = { setTimeout: (f, ms) => ms < 1000 && f(), document: { currentScript: { src: 'https://x.y/z/linkmodel.js?v=12ab' }, createElement: () => ({}), head: { append: x => { asked.push(x.src); if (there) run(/(\w+\.js)\?/.exec(x.src)[1]); there ? x.onload() : x.onerror(); } } } }, run = f => new Function('self', 'setTimeout', 'module', src(f))(W, W.setTimeout);
  for (const f of ['bins_layout.js', 'bins.js', 'things.js', 'bottoms.js', 'printers_data.js', 'printers.js', 'filaments_data.js', 'filaments.js', 'sharecode.js', 'linkmodel.js']) run(f); const M = W.LinkModel, told = async f => { try { return J(await f()); } catch (e) { return e.message; } }, read = () => W.ShareCode.find('see #d-' + c);
  has(W.ShareCode.encode(d) === L.encode(d, 0), 'without the rules a link is not written by epoch 0'); has(says(read) === 'rules' && await told(() => M.open(read)) === 'rules' && M.TOLD.rules, 'without the rules: no word about it'); has(W.ShareCode.same(d) === S.same(d), 'the code for comparing is not the same');
  there = true; has(await told(() => M.open(read)) === J(L.take(c).design) && W.ShareCode.encode(d) === c && await M.load(), 'the rules do not come when they are needed'); has(asked.length === 4 && asked[3] === 'https://x.y/z/linkrefs.js?v=12ab', 'the rules come from somewhere else: ' + asked);
  has(says(() => W.ShareCode.find('#d-' + c.slice(0, -1))) === 'damaged', 'a damaged link is not told');
})();
// ---- frozen: nobody changes the words and weights of an epoch that is out
// (the lists bins are said by: they may grow at their ends. How they were when epoch 1 came)
{ const known = R.BINS_KNOWN, h = require('crypto').createHash('sha256').update(J([T.COMMON.slice(0, 6), T.SIGNS.slice(0, 21), Object.entries(known).map(([k, [n, , w]]) => [k, T.ORDER.indexOf(k), T.KEYS[k].slice(0, n), T.setsOf(k).slice(0, w.length)])])).digest('hex').slice(0, 16); has(h === '36ad8503597494b6' && T.COMMON.length === 6, `a ready set, an answer or a sign of a bin was changed or moved, not added at the end (${h}). Links that are out say bins by them: give the new one a new name`); }
const FROZEN = { 'linkwords.js': 'aeb74aaf23fecb1a' };
for (const f in FROZEN) { const h = require('crypto').createHash('sha256').update(fs.readFileSync(up(f))).digest('hex').slice(0, 16); has(h === FROZEN[f], `${f} was changed (${h}). It belongs to links that are out: put new words into a new file and a new epoch`); }
// ---- a reminder, no fault: what came after the last epoch works, but takes more room
{ const m = L.model(L.EPOCHS.length - 1), n = S.SETTINGS.length - m.settings + S.PLACES.length - m.places + S.FILAMENTS[0].length - m.filaments + S.DEFAULTS.length - 1 - m.defaults; if (n) console.log(`short links: ${n} entries of the tables are newer than the last epoch in linkmodel.js`); }
// ---- the links that must open forever
const FILE = at('short_links.json'), kept = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : [];
kept.forEach(({ link, opens }, i) => { let o; try { o = L.take(link); } catch (e) { has(false, `link ${i + 1} no longer opens: ${e.message}`); return; } has(full(o) === full(opens), `link ${i + 1} opens differently: ${link}`); });
loading.then(() => {
if (process.argv.includes('--add') && !wrong.length) {
  // all of them by the last epoch: single designs, arrangements of cabinets that are like each other, usual ones from link_designs.json, all kinds of signs
  const could = f => { try { return [f()]; } catch (_) { return []; } }, usual = JSON.parse(fs.readFileSync(at('link_designs.json'))), made = new Date().toISOString().slice(0, 10), of = l => l.map(c => S.decode(c));
  // bins: every ready set as it is, the same in a second drawer with other words on it, and usual cabinets that have bins
  const sets1 = T.ORDER.flatMap(k => Object.values(B.KINDS[k].sets).map(s => [k, 0, 0, 1 + r(4), 1 + r(4), 0, T.answers(k, B.pairs(s)), 0])), rows = Array.from({ length: Math.ceil(sets1.length / 7) }, (_, i) => sets1.slice(i * 7, i * 7 + 7).reduce((l, q) => { const s = T.spot(T.bin(q), l, 14, 14); return s ? [...l, s] : l; }, [])), relabel = q => T.bin([...q.slice(0, 6), [['labels', [words3()]], ...q[6].filter(e => e[0] !== 'labels')], q[7]]);
  const binned = rows.flatMap((l, i) => [{ params: { only_bins: true, own_drawer_width: 14, own_drawer_depth: 14, own_drawer_things: l } }, { params: { grid_width: 14, grid_depth: 14, num_drawers: 2, drawer_bin_units: [8, 20], drawer_things: [l, l.map(q => r(3) ? q : relabel(q))] } }, { params: { grid_width: 14, grid_depth: 14, drawer_things: [rows[(i + 1) % rows.length], [], l.slice(0, 4)] } }]).map(x => ({ ...some[0], paint: {}, ...x }));
  const add = [...binned.map(d => () => L.encode(d, LAST)), ...rows.slice(0, 4).map((l, i) => () => L.encodeSet({ name: 'Bins ' + i, plugs: false, cols: [[0, 1], [2]], cabs: [binned[i * 3 + 1], { ...binned[i * 3 + 1], name: 'Two' }, binned[i * 3]] }, LAST)), ...some.slice(0, 120).map(d => () => L.encode(d, LAST)), ...Array.from({ length: 80 }, () => { const a = r(3) ? wall(2 + r(7)) : many(() => pick(some)); return () => L.encodeSet(a, LAST); }), ...of([...usual.opened, ...usual.unseen]).map(d => () => L.encode(d, LAST)), ...[...usual.sets, ...usual.own].map(s => () => L.encodeSet({ ...s, cabs: of(s.cabs) }, LAST)),
    ...[...(R.ABC + R.LARGE).match(/.{1,28}/gu)].map(t => () => L.encode({ ...some[0], params: { num_drawers: 28, label_texts: [...t].map((l, i) => `${l}${i}${l}${l}`) } }, LAST))].flatMap(could);
  for (const link of add) kept.push({ made, epoch: L.EPOCHS.length, link, opens: JSON.parse(J(L.take(link))) }); fs.writeFileSync(FILE, '[\n' + kept.map(k => J(k)).join(',\n') + '\n]\n'); console.log(`added ${add.length} links`);
}
for (const [e, [a, b]] of by.entries()) if (e) console.log(`epoch ${e}: ${(100 * b / a).toFixed(0)} % of the length by epoch 0 (random designs, not usual ones)`);
if (wrong.length) { console.error(`SHORT LINKS: ${wrong.length} problems\n  ` + wrong.join('\n  ')); process.exit(1); }
console.log(`short links: ${kept.length} open as they did; ${own2} random designs and ${sets} arrangements came back${long ? `, ${long} are left to version 1` : ''}; ${tried} typing errors noticed; version 1 ${(a1 / own2).toFixed(0)} signs, now ${(a2 / own2).toFixed(0)}, ${older} shorter in version 1`);
});
