// All tests, side by side.      node configurator/tests/run.js [quick | full] [name ...]
//   quick  for people who change something: only what the changed files can affect. A test that passed before with exactly the same files is not run again (it writes down itself what it reads: trace.js),
//          and of the tests in a browser the computer's size runs, not the phone's
//   full   before a release: everything, whatever passed before
//   name   only the tests whose name begins like this;      list: what there is, and how long it took;      part:quick: exactly the tests that parts.json names so (GitHub runs the parts side by side). A test
//          that cannot run is a failure then. Every test has to be in one part
//   JOBS=6: so many at once   BROWSERS=3: so many browsers at once (5 at the most, and only when the computer does nothing else)   OUT=folder: what each one says, and results.json   LIMIT=900: seconds until a test that hangs is ended   AGAIN=1: a test in a browser that fails runs once more; it says so when only the second time was good   HEAVY=, WEB=: a command that is put before each one (a queue shared with others)
// Before it: sh configurator/build.sh (the data; it runs the tests too, unless TESTS=0)
'use strict';
const { spawn } = require('child_process'), { createHash } = require('crypto'), fs = require('fs'), os = require('os'), path = require('path'), ROOT = path.resolve(__dirname, '../..'), Cache = require('../enginecache.js');
// name, command, and: web: it opens a browser; quick: false: only in full; also: folders it reads by other programs (trace.js sees only what node reads); needs: a program that has to be there
const T = (name, args, more = {}) => ({ name, cmd: ['node', `configurator/tests/${args[0]}`, ...args.slice(1)], ...more }), web = { web: true };
const TESTS = [
  // links people have sent must open forever
  T('old_links', ['old_links.js']), T('brought', ['brought_test.js']), T('theme_links', ['theme_links.js']), T('short_links', ['short_links.js']), T('link_fuzz', ['link_fuzz.js']),
  // bins: what can be picked fits, and comes back from a link
  T('things', ['things_test.js']), T('topo', ['topo_test.js']), T('land', ['land_test.js']), T('block', ['block_test.js']), T('looks', ['looks_test.js']), T('tune', ['tune_test.js']), T('old_bins', ['old_bins.js']), T('plain', ['plain_test.js']), T('organize', ['organize_test.js']), T('measure', ['measure_test.js']), { name: 'skill', cmd: ['node', 'skills/organize-from-photos/tests/run.mjs'] },
  T('guide', ['../agents.mjs', '--check']), T('sky', ['sky_test.js']),
  T('report', ['report_test.js']), T('store', ['store_test.js']), T('feet', ['feet_test.js']), T('base', ['base_test.js']), T('copy', ['copy_test.js']), T('order', ['order_test.js']), T('low', ['low_test.js'], { also: ['model'] }), T('floors', ['floors_test.js']), T('handle', ['handle_test.js']), T('edges', ['edges_test.js']), T('label_words', ['label_words_test.js']), T('drawer_colors', ['drawer_colors_test.js'], { also: ['model'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' }),
  // what the page makes of a change fits the printer, in one step
  T('limits', ['limits_test.js']),
  // what somebody chose stays so when the page is opened again and in links
  T('choices', ['choices_test.js']),
  // print plans: no part is lost, every step can be used, plates start when somebody is there
  T('together', ['together_test.js']), T('together_steps', ['together_steps_test.js']), T('set', ['set_test.js']), T('share', ['share_test.js']), T('printsched', ['printsched_test.js']), T('printed', ['printed_test.js']), T('joints_print', ['joints_print_test.js']), T('steps', ['steps_test.js', '25']), T('day', ['day_test.js', '20']), T('spools', ['spools_test.js']), T('printers', ['printers_test.js']), T('times', ['times_test.js']),
  T('open_far', ['open_far.js'], { also: ['model'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' }),
  // the model takes every design the page allows
  T('builds', ['builds_test.js'], { also: ['model'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' }),
  // designs that people have printed stay as they were, and give spare parts
  T('released', ['released_test.js'], { also: ['model'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' }),
  // ... and the switch for the places of the names, off, gives exactly those parts
  T('names_switch', ['names_switch_test.js'], { also: ['model'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' }),
  T('spare', ['spare_test.js', 'wide'], web), T('spare_phone', ['spare_test.js', 'phone'], { ...web, quick: false }),
  T('singles', ['singles_test.js'], { also: ['model'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' }),
  // the picture's pieces against the model
  ...[[], ['more'], ['simple'], ['low'], ['bins'], ['lock']].map(k => ({ name: ['units', ...k].join('_'), cmd: ['python3', '-I', 'configurator/tests/units_test.py', '14', '41', ...k], also: ['model', 'configurator/tests/units_test.py'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' })),
  // standard bins go all the way down in every square of every kind of drawer
  { name: 'bin_fit', cmd: ['python3', '-I', 'configurator/tests/bin_fit_test.py'], also: ['model', 'configurator/tests/bin_fit_test.py'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' },
  // a drawer with a sliding cover: the cover's whole way, the bins, the cabinet
  { name: 'cover_fit', cmd: ['python3', '-I', 'configurator/tests/cover_fit_test.py'], also: ['model', 'configurator/tests/cover_fit_test.py'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' },
  // room for sagging threads under every bridge over something that moves
  { name: 'clearance', cmd: ['python3', '-I', 'configurator/tests/clearance_test.py'], also: ['model', 'configurator/tests/clearance_test.py'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' },
  // the squeeze pads of drawers without sliders have room, whatever is in the drawer
  { name: 'squeeze', cmd: ['python3', '-I', 'configurator/tests/squeeze_test.py'], also: ['model', 'configurator/tests/squeeze_test.py'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' },
  // together.js has the model's sums for feet, hollows, pockets and the handle's opening: the same numbers. (Whoever changed them in the model alone once let the page put cabinets on each other that do not fit)
  { name: 'together_model', cmd: ['python3', '-I', 'configurator/tests/together_fit.py', '150', '7', 'wild', 'numbers'], also: ['model', 'configurator/tests/together_fit.py', 'configurator/together.js'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' },
  // drawers without sliders stop also when pulled at an angle, and the lock catches a drawer that is not quite in
  { name: 'hold', cmd: ['python3', '-I', 'configurator/tests/hold_test.py'], also: ['model', 'configurator/tests/hold_test.py'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' },
  // a closed floor is as thick as it should be; which handle a drawer gets, by the page and by the model
  ...[['floor_skin'], ['label_side'], ['fold', '200', '4']].map(([n, ...a]) => ({ name: n, cmd: ['python3', '-I', `configurator/tests/${n}_test.py`, ...a], also: ['model', `configurator/tests/${n}_test.py`, 'configurator/drawers.js'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' })),
  // the cabinet's top: enough plastic over every hollow and nothing in it that snaps off; and where the slicer really leaves threads in the air under the visible side
  { name: 'roof', cmd: ['python3', '-I', 'configurator/tests/roof_test.py'], also: ['model', 'configurator/tests/roof_test.py'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' },
  { name: 'threads', cmd: ['python3', '-I', 'configurator/tests/threads_test.py'], also: ['model', 'configurator/tests/threads_test.py', 'configurator/plater.js', 'configurator/profiles/h2c.json'], needs: process.env.BAMBU || '/Applications/BambuStudio.app/Contents/MacOS/BambuStudio', quick: false },
  // what would hang in the air while it prints, as Bambu Studio sees it. It only reports: look for LOOK in what it says
  { name: 'cantilever', cmd: ['python3', '-I', 'configurator/tests/cantilever_test.py'], also: ['model', 'configurator/tests/cantilever_test.py', 'configurator/tests/cantilever_known.json', 'configurator/bins.js', 'configurator/things.js'], needs: process.env.BAMBU || '/Applications/BambuStudio.app/Contents/MacOS/BambuStudio', quick: false },
  // and every part of a drawer stands in the picture where the model has it
  { name: 'places', cmd: ['python3', '-I', 'configurator/tests/places_test.py'], also: ['model', 'configurator/tests/units_test.py', 'configurator/tests/places_test.py'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' },
  // in a real browser. open_page and export start the engine as people have it; the others take pieces from the cache
  T('open_page', ['open_page.js'], web), T('intro', ['intro_test.js'], web), T('export', ['export_test.js'], web), T('cover', ['cover_test.js'], web), T('project_steps', ['project_steps_test.js'], web), ...['main', 'projects', 'heights', 'controls', 'hands', 'designing'].flatMap(p => [T('ws_wide_' + p, ['workspace_test.js', '1280', '800', p], web), T('ws_phone_' + p, ['workspace_test.js', '390', '844', p], { ...web, quick: false })]),
  ...['changes', 'all', 'ways'].flatMap(p => [T('colors_wide_' + p, ['colors_test.js', '1280', '800', p], web), T('colors_phone_' + p, ['colors_test.js', '390', '844', p], { ...web, quick: false })]), T('saving', ['saving_test.js'], web), T('kept', ['partstore_test.js', 'again', 'model', 'damaged'], web), T('kept_more', ['partstore_test.js', 'full', 'tabs', 'off'], { ...web, quick: false }), T('room_wide', ['printroom_test.js', '1440', '900'], web), T('room_phone', ['printroom_test.js', '390', '844'], { ...web, quick: false }),
  T('art', ['art_test.js'], {}), T('theme_dots', ['theme_dots_test.js']), T('themes_odd', ['themes_odd_test.js']), T('theme_colors', ['theme_colors_test.js']), T('themes', ['themes_test.js'], { quick: false }), T('themegeo', ['themegeo_test.js'], { also: ['model'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' }), T('themes_wide', ['themes_page_test.js', '1280', '800'], web), T('late_theme', ['late_theme_test.js'], web), T('theme_fault', ['theme_fault_test.js'], web), T('theme_net', ['theme_net_test.js'], web), T('one_filament', ['one_filament_test.js'], web), T('themes_follow', ['themes_follow_test.js'], web), T('ways_out', ['ways_out_test.js'], web), T('ways_out_pdf', ['ways_out_test.js', 'pdf'], { ...web, quick: false }), T('themes_phone', ['themes_page_test.js', '390', '844'], { ...web, quick: false }), T('tune_wide', ['tune_page_test.js', '1280', '800'], web), T('tune_phone', ['tune_page_test.js', '390', '844'], { ...web, quick: false }), T('art_wide', ['art_page_test.js', '1280', '800'], web), T('art_phone', ['art_page_test.js', '390', '844'], { ...web, quick: false }), T('palette_wide', ['palette_test.js', '1280', '800'], web), T('palette_phone', ['palette_test.js', '390', '844'], { ...web, quick: false }), T('phone', ['phone_test.js', '390', '844'], { ...web, quick: false }), T('phone_small', ['phone_test.js', '320', '568'], { ...web, quick: false }),
  // what only a phone does, and what only fails there
  T('sharefile', ['sharefile_test.js'], web), T('graphics', ['graphics_test.js'], web), T('words', ['words_test.js'], web),
  T('squares', ['squares_test.js', '1280', '800'], web), T('squares_phone', ['squares_test.js', '390', '844'], { ...web, quick: false }),
  T('hover', ['hover_test.js', '1280', '800'], web), T('hover_phone', ['hover_test.js', '390', '844'], { ...web, quick: false }),
  // what somebody has made stays theirs
  ...['mine', 'remove', 'printer', 'room'].map(p => T('own_work_' + p, ['own_work_test.js', p], web)),
  // the frame: My projects, Design, Print, Instructions
  T('nav_wide', ['nav_test.js', '1440', '900'], web), T('nav_phone', ['nav_test.js', '390', '844'], { ...web, quick: false }), T('live_saved', ['live_saved_test.js', '1280', '800'], web), T('live_saved_phone', ['live_saved_test.js', '390', '844'], { ...web, quick: false }), T('reach_wide', ['reach_test.js', '1440', '900'], { ...web, quick: false }), T('reach_phone', ['reach_test.js', '390', '844'], { ...web, quick: false }),
  T('instructions', ['instructions_test.js'], web), T('repair', ['repair_test.js'], web),
  // where each part goes: the words on the parts, the map, the files
  T('where', ['where_test.js'], { also: ['model'], needs: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' }), T('where_wide', ['where_page_test.js', '1280', '800'], web), T('where_phone', ['where_page_test.js', '390', '844'], { ...web, quick: false }),
  // calibrating a printer: the board, its numbers, and what they do to a print file
  T('fitboard', ['fitboard_test.js'], {}), T('fitboard_wide', ['fitboard_page_test.js', '1280', '800'], web), T('fitboard_phone', ['fitboard_page_test.js', '390', '844'], { ...web, quick: false }), T('snug_wide', ['hold_page_test.js', '1280', '800'], web), T('snug_phone', ['hold_page_test.js', '390', '844'], { ...web, quick: false }),
  T('spools_page', ['spools_page_test.js'], web), T('at_walk', ['atprinter_test.js', 'walk'], web), ...['change', 'clock1', 'clock2', 'clock3'].map(p => T('at_' + p, ['atprinter_test.js', p], { ...web, quick: false })),
];
const args = process.argv.slice(2), full = args[0] === 'full', mode = /^(quick|full|list)$/.test(args[0]) ? args.shift() : 'quick', parts = args.filter(a => a.startsWith('part:')).map(a => a.slice(5));
const wanted = new Set(); {
  const { parts: P, local } = require('./parts.json'), all = [...Object.values(P).flat(), ...Object.keys(local)], names = TESTS.map(t => t.name), wrong = [...names.filter(n => all.filter(x => x === n).length !== 1).map(n => `${n} has to be in one part`), ...all.filter(n => !names.includes(n)).map(n => `there is no test ${n}`), ...parts.filter(p => !P[p]).map(p => `there is no part ${p}`)];
  if (wrong.length) { console.error(`BAD  parts.json: ${wrong.join(', ')}`); if (full || parts.length) process.exit(1); } for (const p of parts) for (const n of P[p]) wanted.add(n);
}
const chosen = TESTS.filter(t => args.length ? wanted.has(t.name) || args.some(a => !a.startsWith('part:') && t.name.startsWith(a)) : full || mode === 'list' || t.quick !== false), hash = b => createHash('sha256').update(b).digest('hex').slice(0, 24);
// ---- what a test read, and whether it is all the same
const BOOK = path.join(Cache.DIR, 'passed'), page = t => path.join(BOOK, hash(JSON.stringify([t.cmd, process.version])) + '.json'), now = new Map();
const walk = d => !fs.statSync(path.join(ROOT, d)).isDirectory() ? [d] : fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]);
function state(f) { if (now.has(f)) return now.get(f); const p = path.join(ROOT, f.replace(/^\//, '')); let h = '-'; try { h = f[0] === '/' ? hash(fs.readdirSync(p).sort().join('\n')) : fs.statSync(p).isDirectory() ? 'folder' : hash(fs.readFileSync(p)); } catch (_) { /* not there: that counts too */ } now.set(f, h); return h; }
const book = t => { try { return JSON.parse(fs.readFileSync(page(t))); } catch (_) { return []; } }, same = r => Object.entries(r.files).every(([f, h]) => state(f) === h);
function pass(t, trace, s) { const l = [...new Set(trace.split('\n').filter(x => x && x[0] !== '@').concat(`configurator/tests/trace.js`, (t.also || []).flatMap(walk)))]; const files = Object.fromEntries(l.map(f => [f, state(f)])); fs.mkdirSync(BOOK, { recursive: true }); fs.writeFileSync(page(t), JSON.stringify([{ s, files }, ...book(t).filter(r => JSON.stringify(r.files) !== JSON.stringify(files))].slice(0, 12))); }
// ---- running
// (OpenSCAD crashes now and then while it starts: openscad_again.sh)
const SCAD = process.platform === 'win32' ? {} : { OPENSCAD: path.join(__dirname, 'openscad_again.sh'), OPENSCAD_REAL: process.env.OPENSCAD || '/opt/homebrew/bin/openscad' };
const LIMIT = +process.env.LIMIT || 900, OUT = process.env.OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-tests-')), most = { job: +process.env.JOBS || Math.max(2, Math.min(6, os.cpus().length - 2)), web: Math.min(5, +process.env.BROWSERS || 3) }, busy = { job: 0, web: 0 }, live = new Set(), result = [], t0 = Date.now(); fs.mkdirSync(OUT, { recursive: true });
const stop = () => { for (const c of live) try { c.kill('SIGTERM'); } catch (_) { /* over */ } }; for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { stop(); process.exit(1); }); process.on('exit', stop);
function start(t) {
  const kind = t.web ? 'web' : 'job', out = path.join(OUT, t.name), trace = path.join(OUT, `.${t.name}.${process.pid}.files`), before = (process.env[t.web ? 'WEB' : 'HEAVY'] || '').split(' ').filter(Boolean), at = Date.now(), fd = fs.openSync(out, 'w'), [c, ...a] = [...before, ...t.cmd.map(x => x === 'node' ? process.execPath : x)]; busy[kind]++;
  const p = spawn(c, a, { cwd: ROOT, stdio: ['ignore', fd, fd], env: { ...process.env, ...SCAD, GFD_TRACE: trace, NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --require ${JSON.stringify(path.join(__dirname, 'trace.js'))}` } }); live.add(p); fs.closeSync(fd);
  // (LIMIT, 15 minutes, from when it really began: with HEAVY and WEB it may wait in a queue before, an hour at the most)
  const began = () => { try { return Math.max(at, +(/^@(\d+)/.exec(fs.readFileSync(trace, 'utf8')) || [])[1] || 0) || 0; } catch (_) { return 0; } };
  const limit = setInterval(() => { const b = began() || (before.length ? 0 : at); if (Date.now() - (b || at) < (b ? LIMIT * 1000 : 36e5)) return; clearInterval(limit); fs.appendFileSync(out, b ? `BAD  stopped after ${LIMIT} seconds\n` : 'BAD  no place in the queue for an hour\n'); p.kill('SIGTERM'); }, 5000); let over = false;
  const done = code => { if (over) return; over = true; clearInterval(limit); const from = began() || at; live.delete(p); busy[kind]--; let l = ''; try { l = fs.readFileSync(trace, 'utf8'); fs.rmSync(trace); } catch (_) { /* it read nothing */ }
    // (the time it ran, without the time it waited in a queue)
    const s = (Date.now() - from) / 1000; fs.appendFileSync(out, `exit ${code}\n`);
    if (code && t.web && process.env.AGAIN && !t.second) { t.second = true; fs.renameSync(out, out + '.first'); console.log(`once more: ${t.name} (${s.toFixed(0)} s): ${(/^(BAD|ERR|\w*Error).*/m.exec(fs.readFileSync(out + '.first', 'utf8')) || [''])[0].slice(0, 200)}`); queue.push(t); next(); return; }
    result.push({ t, s, code });
    if (!code && (l || t.also)) pass(t, l, s); const said = fs.readFileSync(out, 'utf8').trim().split('\n'); console.log(`${code ? 'BAD ' : t.second ? 'ok 2' : 'ok  '} ${t.name.padEnd(12)} ${s.toFixed(0).padStart(4)} s   ${(code ? said.slice(-9, -1).join('\n       ') : said.at(-2) || '').slice(0, code ? 2000 : 150)}`); next(); };
  p.on('exit', (code, sig) => done(code === null ? sig : code)); p.on('error', e => { fs.appendFileSync(out, e.message + '\n'); done(1); });
}
let queue = [];
function next() {
  for (const kind of ['web', 'job']) while (busy[kind] < most[kind]) { const i = queue.findIndex(t => (t.web ? 'web' : 'job') === kind); if (i < 0) break; start(queue.splice(i, 1)[0]); }
  if (!live.size && !queue.length) { const bad = result.filter(r => r.code); fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(result.map(r => ({ name: r.t.name, ok: !r.code, s: Math.round(r.s), second: r.t.second }))));
    console.log(`${bad.length ? `BAD: ${bad.map(r => r.t.name).join(', ')}` : 'all good'}: ${result.length} tests in ${((Date.now() - t0) / 1000).toFixed(0)} s. What each one said: ${OUT}`); const twice = result.filter(r => !r.code && r.t.second); if (twice.length) console.log(`good only the second time: ${twice.map(r => r.t.name).join(', ')}`); process.exit(bad.length ? 1 : 0); }
}
const took = t => (book(t)[0] || { s: t.web ? 200 : 20 }).s;
if (mode === 'list') { for (const t of [...chosen].sort((a, b) => took(b) - took(a))) console.log(`${t.name.padEnd(12)} ${book(t).length ? took(t).toFixed(0).padStart(4) + ' s' : '     ?'}   ${t.cmd.join(' ')}${t.quick === false ? '   (only full)' : ''}`); process.exit(0); }
const old = [], none = []; for (const t of chosen) if (t.needs && !fs.existsSync(t.needs)) none.push(t); else if (t.web && process.env.BROWSER === '0') none.push(t); else if (!full && book(t).some(same)) old.push(t); else queue.push(t);
if (old.length) console.log(`the same files as when they passed: ${old.map(t => t.name).join(', ')}`); if (none.length) console.log(`NOT RUN here (no browser or no OpenSCAD): ${none.map(t => t.name).join(', ')}`);
if (parts.length && none.length) { console.error('BAD  they belong to this part and have to run'); process.exit(1); }
queue.sort((a, b) => took(b) - took(a)); next();
