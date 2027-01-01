// Every link in old_links.json must open as the design written beside it, with every later version of the page. build.sh runs this.
//   node tests/old_links.js          check; stops with a message if something is wrong
//   node tests/old_links.js --add    after a new version of the tables or the code: add new links and take over the longer tables
// NEVER delete or change a link or its design in old_links.json, and never edit old_tables.json by hand.
'use strict';
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f), up = f => path.join(__dirname, '..', f);
globalThis.window = globalThis;
require('vm').runInThisContext(fs.readFileSync(up('customizer.js'), 'utf8'));
const S = require(up('sharecode.js')), Design = require(up('design.js')), Paint = require(up('paint.js')), F = require(up('filaments.js')), Fit = require(up('fit.js')), Labels = require(up('labels.js'));
const defs = Customizer.parse(JSON.parse(fs.readFileSync(up('scad.json'))).files, 'gridfinidrawer.scad').params, D = Design(defs);
const mine = defs.filter(p => !Design.SKIP_PARAMS.includes(p.name) && !Design.ofJoints(p.name) && !Design.SKIP_SECTIONS.includes(p.section)), group = p => Labels.of(p).group;
const wrong = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b), sorted = o => Object.fromEntries(Object.entries(o).sort((a, b) => a[0] < b[0] ? -1 : 1));
const json = o => JSON.parse(JSON.stringify(o)), load = f => fs.existsSync(at(f)) ? JSON.parse(fs.readFileSync(at(f))) : null;
const last = S.DEFAULTS[S.DEFAULTS.length - 1], visible = [...Object.keys(last.settings), ...S.AUTO.slice(0, last.auto)];

// what a link shows: every visible setting and filament, and the hidden settings its maker had changed
function shows(code) {
  const d = S.decode(code), st = D.read(d), get = D.look(st), hidden = Object.keys(st.params).filter(k => !visible.includes(k)), fil = {};
  for (const p of Paint.PIECES) { fil[p.k] = Paint.filament(st.paint, p.k, 'body', st.bed); if (Paint.group(p.g).t !== false) fil[p.k + '.text'] = Paint.filament(st.paint, p.k, 'text', st.bed); if (p.use) fil[p.k + '.use'] = Paint.filament(st.paint, p.k, 'use', st.bed); }
  return json({ name: st.name, who: d.who, use: st.use, load: st.load, bed: st.chosen ? st.bed : null, join: st.join, shows: sorted(Object.fromEntries(visible.map(k => [k, get(k)]))), hidden: sorted(Object.fromEntries(hidden.map(k => [k, get(k)]))), filaments: fil });
}
// ---- the tables only grow
const tables = json({ USES: S.USES, LOADS: S.LOADS, BRANDS: S.BRANDS, SETTINGS: S.SETTINGS, PLACES: S.PLACES, FILAMENTS: S.FILAMENTS, WORDS: S.WORDS, AUTO: S.AUTO, DEFAULTS: S.DEFAULTS });
const grown = (was, now, where) => {
  if (Array.isArray(was)) { if (!Array.isArray(now) || now.length < was.length) wrong.push(`${where}: an entry was removed`); else was.forEach((x, i) => grown(x, now[i], `${where}[${i}]`)); }
  else if (was && typeof was === 'object' && now && typeof now === 'object' && (was.each || was.units)) { const k = was.each ? 'each' : 'units'; grown(was[k], now[k] || null, `${where}.${k}`); }
  else if (!same(was, now)) wrong.push(`${where} was ${JSON.stringify(was).slice(0, 80)}, is ${JSON.stringify(now).slice(0, 80)}`);
};
const was = load('old_tables.json'); if (was) grown([was.USES, was.LOADS, was.BRANDS, was.SETTINGS, was.PLACES, was.FILAMENTS, was.WORDS, was.AUTO, was.DEFAULTS], [tables.USES, tables.LOADS, tables.BRANDS, tables.SETTINGS, tables.PLACES, tables.FILAMENTS, tables.WORDS, tables.AUTO, tables.DEFAULTS], 'sharecode.js tables');
// ---- and know everything there is today; what is gone has a stand-in
const has = (ok, text) => { if (!ok) wrong.push(text); }, names = S.SETTINGS.map(s => s[0]), codes = S.FILAMENTS.flat(), beds = S.BRANDS.flatMap(b => b[1]);
for (const p of mine) if (!['view', 'size'].includes(group(p)) || names.includes(p.name) || group(p) === 'size') {
  if (Labels.of(p).opts.fixed) continue;
  has(names.includes(p.name), `the setting ${p.name} is not in SETTINGS of sharecode.js: add it at the end`);
  const how = (S.SETTINGS.find(s => s[0] === p.name) || [])[1];
  if (Design.EACH[p.name]) for (const o of defs.find(q => q.name === Design.EACH[p.name]).options) has(how.each.includes(o.value), `the option ${p.name}: ${o.value} is not in SETTINGS of sharecode.js: add it at the end of its list`);
  if (p.options && Array.isArray(how)) for (const o of p.options) has(how.includes(o.value), `the option ${p.name} = ${o.value} is not in SETTINGS of sharecode.js: add it at the end of its list`);
}
for (const k of Object.keys(Fit.USES)) has(S.USES.includes(k), `the use ${k} is not in USES`);
for (const [u, U] of Object.entries(Fit.USES)) for (const [k, v] of Object.entries(U.params || {})) { const p = defs.find(q => q.name === k); has(p && (!p.options || p.options.some(o => o.value === v)), `the use ${u} in fit.js sets ${k} = ${v}, which the model does not have`); }
for (const k of Object.keys(Fit.LOADS)) has(S.LOADS.includes(k), `the weight ${k} is not in LOADS`);
for (const k of Object.keys(Fit.BEDS)) has(beds.includes(k), `the printer ${k} is not in BRANDS`);
for (const k of beds) has(Fit.BEDS[k] || Design.GONE.printers[k], `the printer ${k} is gone: add what replaces it to GONE.printers in design.js`);
const listed = new Set(codes); for (const c of [...Object.keys(F.COLORS), ...F.LINES.flatMap(t => t.codes)]) has(listed.has(c), `the filament ${c} is not in FILAMENTS`);
for (const c of codes) has(F.known(c) || Design.GONE.filaments[c], `the filament ${c} is gone: add its color to GONE.filaments in design.js`);
for (const p of Paint.PIECES) has(S.PLACES.includes(`piece.${Paint.keep(p.k)}.body`), `the piece ${p.k} is not in PLACES`);
// ---- the newest table of defaults is today's
for (const [k, v] of Object.entries(last.settings)) if (D.rawDefault(k) !== undefined) has(same(v, D.rawDefault(k)), `the default of ${k} is now ${JSON.stringify(D.rawDefault(k))}, not ${JSON.stringify(v)}: add a new table to DEFAULTS in sharecode.js`);
for (const g of Paint.GROUPS) has((g.body || undefined) === last.body[g.k], `the first color of ${g.k} has changed: add a new table to DEFAULTS in sharecode.js`);
has(Paint.TEXT === last.text, 'the first text color has changed: add a new table to DEFAULTS in sharecode.js');
// ---- the links
const links = load('old_links.json') || [];
// The stop of thin drawers without sliders is there by default since DEFAULTS[15]. A link from before that has such a drawer opens without it, unless it says so. One without such a drawer shows no
// difference: there the setting follows today's (design.js: OLD_STOP), and only there it may differ from the notes
// The same for what holds the lock's bar, since DEFAULTS[18] (design.js: OLD_LOCK): a link from before that has a lock keeps the click, one without a lock follows today's
const locked = code => D.look(D.read(S.decode(code)))('drawer_lock') !== 'none'; let clicks = 0;
const Drawers = require(up('drawers.js')), slidOut = code => Drawers.list(D.look(D.read(S.decode(code)))).some(d => d.type === 'thin' && !d.low && d.slides === 'simple'); let stops = 0;
links.forEach(({ link, opens }, i) => {
  let now; try { now = shows(link); } catch (e) { wrong.push(`link ${i + 1} no longer opens: ${e.message}`); return; }
  const d0 = S.decode(link), free = !slidOut(link); if (!free && d0.defaults < 15) { stops++; if (now.shows.one_layer_stop !== (d0.params.one_layer_stop === true)) wrong.push(`link ${i + 1}: its thin drawers ${now.shows.one_layer_stop ? 'have a stop now' : 'lost their stop'}`); }
  const loose = !locked(link); if (!loose && d0.defaults < 18) { clicks++; if (now.shows.lock_type !== (d0.params.lock_type || 'click')) wrong.push(`link ${i + 1}: its lock is ${now.shows.lock_type} now`); }
  // (a setting that came later is not in the old notes; one that is gone shows its stand-in from GONE, or nothing)
  const standIn = (k, v) => (Design.GONE.options[k] || {})[v] ?? Design.GONE.printers[v] ?? v;
  // (the project's address is on every back since DEFAULTS[20], ATTRIBUTION.md: where nothing was said there is the QR code too, where somebody had chosen nothing only the address)
  const back = (b, k) => k === 'back_code' && b === 'none' ? 'back_code' in d0.params ? 'link' : 'code' : undefined;
  const diff = (a, b, w) => { for (const k of Object.keys(a)) { if (Design.GONE.settings[k] || Design.ofJoints(k) || (free && k === 'one_layer_stop') || (loose && d0.defaults < 18 && k === 'lock_type')) continue; if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) diff(a[k], (b || {})[k], w + k + '.'); else if (!same(back(a[k], k) ?? standIn(k, a[k]), (b || {})[k]) && !Design.GONE.filaments[a[k]]) wrong.push(`link ${i + 1} opens differently: ${w}${k} was ${JSON.stringify(a[k])}, is ${JSON.stringify((b || {})[k])}`); } };
  diff(opens, { ...now, hidden: { ...now.shows, ...now.hidden } }, '');      // (a hidden setting may belong to the visible ones by now)
  // (links from before the symbols had a color of their own: they look like the text. A piece that came later than the link is no matter)
  if (!Object.keys(opens.filaments).some(k => /\.use$/.test(k))) for (const p of Paint.PIECES) if (p.use && !((p.k + '.use') in opens.filaments) && now.filaments[p.k + '.use'] !== now.filaments[p.k + '.text']) wrong.push(`link ${i + 1}: the symbols of ${p.k} no longer have the color of its text`);
});

if (process.argv.includes('--add') && !wrong.length) {
  // links that together use every entry of every table once
  const N = 28, day = new Date().toISOString().slice(0, 10), set = mine.filter(p => names.includes(p.name) && !['view'].includes(group(p)) && !Labels.of(p).opts.fixed), places = S.PLACES, all = codes.filter(c => F.known(c));
  const soft = c => F.get(c).family === 'TPU', hard = all.filter(c => !soft(c)), tpu = all.filter(soft), words = [...S.WORDS]; let h = 0, t = 0;
  const word = i => { const w = words.shift(); return w === undefined ? ['', 'Müll & Co', 'ШУРУПЫ', 'A/B: 50%', 'M3 x 12'][i % 5] : i % 4 === 0 ? w.toUpperCase() : i % 4 === 1 ? w : i % 4 === 2 ? w.replace(/(^| )[a-z]/g, c => c.toUpperCase()) : w[0].toUpperCase() + w.slice(1); };
  for (let i = 0; i < N; i++) {
    const params = {}, paint = { body: {}, text: {}, use: {}, piece: {} };
    for (let j = i; j < set.length; j += N) {
      const p = set[j], r = Labels.range(p), v = p.value;
      if (['num_drawers', 'drawer_bin_units', 'label_texts'].includes(p.name)) continue;
      params[p.name] = p.options ? p.options[(i + j) % p.options.length].value : typeof v === 'boolean' ? !v : typeof v === 'number' ? D.sane(p, +(r ? r[0] + Math.round((r[1] - r[0]) / (r[2] || 0.1) * (0.2 + (i % 7) / 10)) * (r[2] || 0.1) : v * 1.25 + 0.05).toFixed(4)) : Array.isArray(v) ? v.map(x => typeof x === 'number' ? x + 1 : x) : v + ' ';
    }
    const n = i % 7 === 3 ? 28 : 8 - i % 3;      // (some with many thin drawers)
     params.num_drawers = n; params.label_texts = Array.from({ length: n }, (_, k) => word(i + k)); params.drawer_bin_units = Array.from({ length: n }, (_, k) => n > 8 && k % 7 ? 'one layer' : 4 + (i + k * 3) % 17);
    for (let k = 0; k < Math.ceil(places.length / 6); k++) {
      const [a, g, w] = places[(i * 5 + k) % places.length].split('.'), feet = g === 'feet', c = feet ? tpu[t++ % tpu.length] : hard[h++ % hard.length];
      if (a === 'piece') (paint.piece[g] = paint.piece[g] || {})[w] = c; else paint[a][g] = c;
    }
    const st = D.read({ v: 1, name: i % 5 ? word(i) : 'Größe №' + i, use: S.USES[i % S.USES.length], load: S.LOADS[i % S.LOADS.length], bed: i < beds.length ? beds[i] : null, chosen: i < beds.length, join: i % 3 === 1, params, paint });
    const d = D.forLink(st, ['', 'Emma', 'max', 'Zoë'][i % 4]), link = S.encode(d);
    links.push({ made: day, version: 1, defaults: S.DEFAULTS.length - 1, link, opens: shows(link) });
  }
  // and links with every choice of single drawers: heights that are words, how each slides, its bottom, its compartments, its handle
  const opts2 = n => S.SETTINGS.find(s => s[0] === n)[1], opts = n => S.SETTINGS.find(s => s[0] === n)[1].each, Bottoms = require(up('bottoms.js')), M = 10;
  for (let i = 0; i < M; i++) {
    const n = 8 - i % 4, row = f => Array.from({ length: n }, (_, k) => f(i + k, k)), B = opts('drawer_bottoms'), H = ['one layer', 6, 'slim', 'one layer', 5, 12];
    const params = { num_drawers: n, grid_width: 3 + i % 4, grid_depth: 3 + i % 5, covered_drawers: true, label_texts: row(j => word(j)), drawer_bin_units: row(j => H[j % H.length]), drawer_slides: opts('drawer_slides_each')[i % 2], drawer_bottom: B[i % B.length],
      drawer_slides_each: row(j => ['', ...opts('drawer_slides_each')][j % 3]), drawer_bottoms: row((j, k) => ['', ...B][(j + 3 * k) % (B.length + 1)]), handle_style_each: row(j => ['', ...opts('handle_style_each')][j % 4]), one_layer_groove: i % 3 ? 'round' : 'ridges', simple_stop: i % 4 !== 1 };
    params.divider_layouts = row((j, k) => j % 2 ? Bottoms.usual(params.grid_width, params.grid_depth) : k % 4 ? [] : Bottoms.parts(Bottoms.usual(params.grid_width, params.grid_depth), 0, 3, params.grid_width * 42, params.grid_depth * 42));
    const st = D.read({ v: 2, name: 'Drawers ' + (i + 1), use: S.USES[i % S.USES.length], load: S.LOADS[i % S.LOADS.length], bed: beds[i % beds.length], chosen: true, params, paint: {} }), link = S.encode(D.forLink(st, ''));
    links.push({ made: day, version: 2, defaults: S.DEFAULTS.length - 1, link, opens: shows(link) });
  }
  // and covered cabinets with drawers in one piece, with thin and slim drawers and all their choices between them
  const Q = 8;
  for (let i = 0; i < Q; i++) {
    const n = 4 + i % 4, row = f => Array.from({ length: n }, (_, k) => f(i + k, k)), H = [[6, 5, 6, 8], [6, 'one layer', 6, 'one layer', 4], [6, 'slim', 6, 'one layer', 5, 4], ['one layer', 6, 6, 'one layer', 6, 'slim', 8]][i % 4];
    const params = { num_drawers: n, grid_width: 3 + i % 3, grid_depth: 3 + (i + 1) % 3, covered_drawers: true, simple_drawer_build: 'one_piece', simple_stop: i !== 5, drawer_slides: i % 3 ? 'simple' : 'sliders', label_texts: row(j => word(j)), drawer_bin_units: row((j, k) => H[k % H.length]),
      drawer_slides_each: row((j, k) => i % 3 ? k % 4 === 3 && i > 3 ? 'sliders' : '' : k ? 'simple' : ''), drawer_bottoms: row(j => ['', 'pencils', 'flat', 'markers'][j % 4]), one_layer_stop: i % 2 > 0, one_layer_keys: i % 4 > 1, one_layer_pull: i > 5 ? 'folding' : i > 3 ? 'push_button' : 'columns' };
    if (params.grid_width > 3 && i % 2) params.drawer_lock = 'blade';
    const st = D.read({ v: 2, name: 'One piece ' + (i + 1), use: S.USES[i % S.USES.length], load: S.LOADS[i % S.LOADS.length], bed: beds[(i + 3) % beds.length], chosen: true, params, paint: {} }), link = S.encode(D.forLink(st, ''));
    links.push({ made: day, version: 2, defaults: S.DEFAULTS.length - 1, link, opens: shows(link) });
  }
  // and low drawers for bins of 2 and 3 units, with sliders and without, bins in them
  const LO = 4;
  for (let i = 0; i < LO; i++) {
    const n = 4 + i, H = [6, 'low 3', 'low 2', 'one layer', 'slim', 'low 2'], T = require(up('things.js')), q = T.bin(['plain', i, 0, 1, 1, 0, [], 2]);
    const params = { num_drawers: n, grid_width: 4, grid_depth: 3 + i % 2, covered_drawers: true, label_texts: Array.from({ length: n }, (_, k) => word(i + k)), drawer_bin_units: Array.from({ length: n }, (_, k) => H[(k + i) % H.length]), drawer_slides_each: Array.from({ length: n }, (_, k) => k > 1 && k % 2 ? 'simple' : ''), drawer_things: [[], [q], [q]], simple_stop: i !== 3 };
    const st = D.read({ v: 2, name: 'Low ' + (i + 1), use: S.USES[i % S.USES.length], load: 'light', bed: beds[i], chosen: true, params, paint: {} }), link = S.encode(D.forLink(st, ''));
    links.push({ made: day, version: 2, defaults: S.DEFAULTS.length - 1, link, opens: shows(link) });
  }
  // and drawers with a sliding cover, one of them in a color of its own
  const CO = 3;
  for (let i = 0; i < CO; i++) {
    const params = { num_drawers: 3, grid_width: 4 + i, grid_depth: 4, label_texts: [word(i), word(i + 1), word(i + 2)], drawer_bin_units: [[6, 7, 6], [8, 7, 5], [7, 7, 9]][i], drawer_covers: [['', 'sliding'], ['sliding', 'sliding'], ['', '', 'sliding']][i] };
    const st = D.read({ v: 2, name: 'Cover ' + (i + 1), use: S.USES[i], load: S.LOADS[i % S.LOADS.length], bed: 'h3c', chosen: true, params, paint: i ? {} : { piece: { drawer_cover_1: { body: hard[0] } } } }), link = S.encode(D.forLink(st, ''));
    links.push({ made: day, version: 2, defaults: S.DEFAULTS.length - 1, link, opens: shows(link) });
  }
  // and bins: every ready set once, loose and as part of the bottom, and without a cabinet
  const Bins = require(up('bins.js')), T = require(up('things.js')), all53 = T.ORDER.flatMap(k => Object.keys(Bins.KINDS[k].sets).map(s => [k, s])), Z = Math.ceil(all53.length / 6);
  for (let i = 0; i < Z; i++) {
    const L = [[], [], []]; all53.slice(6 * i, 6 * i + 6).forEach(([k, s], j) => { const q = T.bin([k, 0, 0, 1, 1, 0, Bins.pairs(Bins.KINDS[k].sets[s]), j % 5 ? 0 : 4]), m = T.least(q); q[3] = m[0]; q[4] = m[1]; if (j === 1) q[6] = T.answers(k, [...q[6].filter(a => a[0] !== 'labels'), ['labels', [word(i)]], ['play', 0.4]]); for (const l of L) { const o = T.spot(j % 2 ? T.turned(q, 8, 8) : q, l, 8, 8); if (o) { l.push(o); break; } } });
    const params = i % 3 === 2 ? { only_bins: true, own_drawer_width: 8, own_drawer_depth: 8, own_drawer_things: T.fill(L[0], 8, 8, 6), bin_label_style: opts2('bin_label_style')[i % 5] } : { num_drawers: 3, grid_width: 8, grid_depth: 8, drawer_things: L, drawer_bottoms: L.map((l, k) => l.length && (i + k) % 2 ? 'things' : ''), bin_label_style: opts2('bin_label_style')[i % 5] };
    const st = D.read({ v: 2, name: 'Bins ' + (i + 1), use: 'workshop', load: 'light', bed: 'h2c', chosen: true, params, paint: { body: { bins: hard[i] } } }), link = S.encode(D.forLink(st, ''));
    links.push({ made: day, version: 2, defaults: S.DEFAULTS.length - 1, link, opens: shows(link) });
  }
  fs.writeFileSync(at('old_links.json'), '[\n' + links.map(l => JSON.stringify(l)).join(',\n') + '\n]\n');
  fs.writeFileSync(at('old_tables.json'), JSON.stringify(tables, null, 1) + '\n');
  console.log(`added ${N + M + Q + LO + CO + Z} links; words left over ${words.length}, filaments used ${h} of ${hard.length} and ${t} of ${tpu.length} soft`);
}
if (wrong.length) { console.error(`OLD LINKS: ${wrong.length} problem${wrong.length > 1 ? 's' : ''}\n  ` + wrong.slice(0, 20).join('\n  ')); process.exit(1); }
console.log(`old links: ${links.length} open as they did, tables only grew; ${stops} with thin drawers from before their stop was usual`);
