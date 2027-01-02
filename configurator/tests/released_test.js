// The designs that people have printed (sharecode.js: DESIGNS, released.js, tools/freeze.mjs). Needs the desktop OpenSCAD (OPENSCAD=/path/to/openscad) and build.sh.
//   1. Every design but the newest is kept in released/, byte for byte as it was on the day it was frozen, and every part of some cabinets can still be made from it.
//   2. A link, a code and a saved design say which design they are from, and go on saying it. What is written today says today's.
//   3. When the newest design is released (it has its file), its parts do not change any more in a way that a new one may not fit an older cabinet. If they do, this test says what to do: a new table of DEFAULTS and a new design;
//      or, if somebody has checked that the two fit, a line in released/index.json.
//   node configurator/tests/released_test.js
'use strict';
const { spawn } = require('child_process'), { createHash } = require('crypto'), fs = require('fs'), os = require('os'), path = require('path'), up = f => require(path.join(__dirname, '..', f)), at = f => path.join(__dirname, '../released', f);
require('vm').runInThisContext(fs.readFileSync(path.join(__dirname, '../customizer.js'), 'utf8'));
const S = up('sharecode.js'), R = up('released.js'), Fit = up('fit.js'), W = up('where.js'), Plater = up('plater.js'), Design = up('design.js'), M = { Customizer, Design, Plater, Fit, Rules: up('rules.js'), Units: up('units.js'), Drawers: up('drawers.js'), BackCode: up('backcode.js') };
const files = JSON.parse(fs.readFileSync(path.join(__dirname, '../scad.json'), 'utf8')).files; M.params = Customizer.parse(files, 'gridfinidrawer.scad').params; const D = Design(M.params), today = { n: S.NOW, files, M };
let bad = 0; const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } }, index = JSON.parse(fs.readFileSync(at('index.json'), 'utf8')), HOW = 'See "New joints" in CONTRIBUTING.md.';

// ---- the table
S.DESIGNS.forEach((d, i) => { ok(`design ${d.n} has its own first table`, d.n === i + 1 && d.from < S.DEFAULTS.length && (!i ? d.from === 0 : d.from > S.DESIGNS[i - 1].from), JSON.stringify(d)); if (d.n !== S.NOW) ok(`design ${d.n} is kept`, !!index[d.n], `Nobody can print a spare part for it any more: freeze it from the last version that had it. ${HOW}`); });
for (const [n, x] of Object.entries(index)) ok(`design ${n} is as it was`, fs.existsSync(at(`${n}.gz`)) && createHash('sha256').update(fs.readFileSync(at(`${n}.gz`))).digest('hex') === x.sha256, 'A released design never changes: take the file back.');

// ---- who is from when
const links = JSON.parse(fs.readFileSync(path.join(__dirname, 'old_links.json'), 'utf8')).map(x => S.decode(x.link)); let old = 0;
for (const o of links) { const n = S.madeWith(o), again = S.decode(S.encode(D.asMade(o, o.who, 2))), now = S.decode(S.encode(D.forLink(D.read(o), ''))); if (n < S.NOW) old++; ok('an older design stays one in a link', S.madeWith(again) === n && again.defaults === o.defaults && again.params.cabinet_number === 2, JSON.stringify(o).slice(0, 200)); ok('opened today it is one of today', S.madeWith(now) === S.NOW, JSON.stringify(o).slice(0, 200)); }
ok('there are older ones among the links', old > 100, old); ok('what is saved today says so', S.madeWith(D.write(D.read({}))) === S.NOW); ok('a design from before there were numbers is the first', S.madeWith({ params: {} }) === 1); ok('bins for a drawer have no joints', S.madeWith({ defaults: 11, params: { only_bins: true } }) === S.NOW);

// ---- parts
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-released-')), place = (r, name) => { const f = path.join(dir, name); fs.mkdirSync(path.join(f, 'lib'), { recursive: true }); for (const [k, t] of Object.entries(r.files)) fs.writeFileSync(path.join(f, k), t); return f; };
// (OpenSCAD now and then dies on a busy computer: ended by a signal, without an exit code and without an error of its own. Then it gets ONE more try, and the test says so. A part that is wrong or refused never does)
const crashed = (code, signal, t) => code === null && !!signal && !/^(ERROR|TRACE)/m.test(t);
const once = args => new Promise(r => { const c = spawn(process.env.OPENSCAD || '/opt/homebrew/bin/openscad', ['--backend=manifold', '--export-format=binstl', ...args]); let t = ''; c.stderr.on('data', b => { t += b; }); c.on('error', e => r({ t: String(e) })); c.on('close', (code, signal) => r({ t, signal: crashed(code, signal, t) && signal })); });
const run = async args => { let a = await once(args); if (a.signal) { console.log(`OpenSCAD died (${a.signal}), one more try: ${args.filter(x => /^(part|rc_part|slide_part)=/.test(x)).join(' ') || args[1]}`); fs.rmSync(args[1], { force: true }); a = await once(args); } return a.t; };
let no = 0; async function make(from, defs) { const out = path.join(dir, `${no++}.stl`), t = await run(['-o', out, ...defs.flatMap(d => ['-D', d]), path.join(from, defs.some(d => /^rc_part=/.test(d)) ? 'roll_cover.scad' : 'gridfinidrawer.scad')]); if (!fs.existsSync(out)) return { t }; const b = fs.readFileSync(out); fs.rmSync(out); return { b, t }; }
const queue = async (L, f) => { let i = 0; await Promise.all(Array.from({ length: +process.env.JOBS || 3 }, async () => { while (i < L.length) await f(L[i++]); })); };
const x = { beds: Fit.BEDS, colorFits: Fit.colorFits, feetIn: Fit.feetIn, bare: W.bare, worded: W.worded }, o = (n, params, more = {}) => ({ v: 1, defaults: n === S.NOW ? S.DEFAULTS.length - 1 : S.DESIGNS.find(d => d.n === n + 1).from - 1, auto: {}, use: 'workshop', load: 'medium', bed: 'h3c', join: false, name: '', who: '', params, paint: {}, ...more });
const CABINETS = [{ grid_width: 2, grid_depth: 2, num_drawers: 2, bin_units: 5 }, { grid_width: 4, grid_depth: 4, num_drawers: 3, drawer_bin_units: [7, 5, 6], drawer_covers: ['sliding'], drawer_lock: 'blade', carry_handle: true, covered_drawers: false }, { grid_width: 3, grid_depth: 4, num_drawers: 4, drawer_bin_units: [6, 'slim', 5, 'one layer'], drawer_bottoms: ['', '', '', 'pencils'], drawer_slides_each: ['', '', 'simple', 'simple'], covered_drawers: true }];
const all = (r, params, bed, no) => { const d = o(r.n, params), c = R.cabinet(r, d, bed, { ...x, no, code: () => S.encode(D.asMade(d, '', no)) }); return { c, d, parts: c.places.flatMap(p => p.parts.map(q => ({ ...q, k: p.k, no: p.no }))) }; };
(async () => {
  let made = 0;
  for (const n of Object.keys(index).map(Number)) {
    const r = await R.load(n, async f => fs.readFileSync(at(f))), from = place(r, `d${n}`), jobs = [];
    ok(`design ${n}: a part that is newer than the design says so, and why`, JSON.stringify(r.note.map(x => [x.part, x.why])) === JSON.stringify((index[n].better || []).map(x => [x.part, x.why])) && r.note.every(x => x.part && x.why && r.files[x.file]));
    for (const [i, params] of CABINETS.entries()) {
      const { c, parts } = all(r, params, i ? 'h3c' : 'ender3v3se', 2); ok(`design ${n}: all drawers and the cabinet are there`, c.places.length === params.num_drawers + 1, c.places.map(p => p.no).join()); ok(`design ${n}: the names say the place`, parts.some(p => p.words === '2-1 DRAWER LEFT' || /^2-1 (DRAWER|PENCIL DRAWER)/.test(p.words)) && parts.some(p => p.words === '2 CABINET BACK'), parts.map(p => p.words).join(', '));
      ok(`design ${n}: no name twice in one place`, c.places.every(p => new Set(p.parts.map(q => q.name)).size === p.parts.length)); ok(`design ${n}: the address is on the back`, !/^back_code="none"/m.test(c.base.join('\n')));
      if (i < 2) { const rows = (/back_code_rows=(.*)/.exec(c.base.join('\n')) || [])[1]; if (c.get('back_code') === 'code') ok('the code on the back is there', !!rows); }
      for (const p of parts) for (const part of [p.e.part, ...(p.e.subs || []).map(s => s.part)]) { const defs = R.ask(r, c, p.e, part), key = JSON.stringify(defs.filter(d => !/^(back_code|label_texts)/.test(d) || /back|label/.test(part))); if (!jobs.some(j => j.key === key)) jobs.push({ key, defs, who: `design ${n}, cabinet ${i + 1}: ${p.words} (${part})` }); }
    }
    // (an unknown printer, and one with a single color: the same part, only the words are cut in)
    const a = all(r, CABINETS[0], 'h3c', 1), b = all(r, CABINETS[0], 'a1mini', 1); ok(`design ${n}: another printer, the same feet`, a.c.get('foot_shape') === b.c.get('foot_shape'));
    await queue(jobs, async j => { const m = await make(from, j.defs); ok(`${j.who} can be made`, m.b && m.b.length > 134, m.t.slice(-200)); ok(`${j.who}: nothing unknown`, !/Ignoring unknown/.test(m.t)); made++; });
  }
  // ---- the newest one, once it is released: do its parts still have the shape they had?
  if (index[S.NOW]) {
    const was = await R.load(S.NOW, async f => fs.readFileSync(at(f))), A = place(was, 'was'), B = place(today, 'now'), fits = index[S.NOW].fits || {}, changed = [], points = b => { const s = new Set(), n = b.readUInt32LE(80); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) s.add([0, 4, 8].map(d => Math.round(b.readFloatLE(84 + 50 * i + 12 + 12 * k + d) * 50)).join()); return s; }, jobs = [];
    CABINETS.forEach((params, i) => { const a = all(was, params, 'h3c', 1), b = all(today, params, 'h3c', 1); for (const q of b.parts) if (!/^(labels|bin)/.test(q.e.part)) { const p = a.parts.find(p => p.e.part === q.e.part && p.k === q.k); if (p) jobs.push({ i, p, q, a, b }); } });
    await queue(jobs, async ({ i, p, q, a, b }) => { const [m, n] = await Promise.all([make(A, R.ask(was, a.c, p.e, p.e.part)), make(B, R.ask(today, b.c, q.e, q.e.part))]); if (!m.b && !n.b) return; if (!m.b || !n.b) { changed.push([`${i + 1}:${q.words}`, 'not there']); return; } const s = points(m.b), t = points(n.b), odd = [...t].filter(v => !s.has(v)).length + [...s].filter(v => !t.has(v)).length; if (odd > 0.002 * (s.size + t.size)) changed.push([`${i + 1}:${q.words}`, createHash('sha256').update([...t].sort().join(';')).digest('hex').slice(0, 12)]); });
    const open = changed.filter(([k, h]) => fits[k] !== h);
    ok(`the parts of design ${S.NOW} are as they were released`, !open.length, `Changed: ${open.map(c => c[0]).join(', ')}.\n     Does a new one still fit a cabinet that was printed before, and an old one a new cabinet?\n     No, or nobody knows: this is a new design. ${HOW}\n     Yes, it was checked: add to ${S.NOW} in configurator/released/index.json  "fits": ${JSON.stringify(Object.fromEntries(open))}`);
  }
  fs.rmSync(dir, { recursive: true, force: true }); if (bad) { console.error(`${bad} wrong`); process.exit(1); }
  console.log(`designs: ${S.DESIGNS.length}, ${Object.keys(index).length} kept for spare parts, ${made} parts made from them; ${links.length} links say which one they are from${index[S.NOW] ? '' : `. Design ${S.NOW} is not released yet`}`);
})();
