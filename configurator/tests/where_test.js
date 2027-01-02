// The words that say where a part goes (where.js): there is a free place for them on the parts of many kinds of cabinets, on the face with the part's name; cut in, the part is still one closed body, only as much less as
// the letters are deep, and nothing is cut through. And: which piece of a plate gets which place.
//   node configurator/tests/where_test.js        OPENSCAD=/path/to/openscad
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), W = require('../where.js'), Plater = require('../plater.js');
const OSCAD = process.env.OPENSCAD || '/opt/homebrew/bin/openscad', MODEL = path.join(__dirname, '../../model/gridfinidrawer.scad'), COVER = path.join(__dirname, '../../model/roll_cover.scad'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-where-'));
let bad = 0; const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } else if (process.env.ALL) console.log(`ok   ${name}  ${more}`); };
const run = args => new Promise(r => { const c = spawn(OSCAD, ['--backend=manifold', '--export-format=binstl', ...args]); let log = ''; c.stderr.on('data', d => { log += d; }); c.stdout.on('data', d => { log += d; }); c.on('error', e => r(String(e))); c.on('close', () => r(log)); });
const volume = ({ V, T }) => { let v = 0; for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [T[i], T[i + 1], T[i + 2]].map(k => 3 * k); v += (V[a] * (V[b + 1] * V[c + 2] - V[b + 2] * V[c + 1]) + V[a + 1] * (V[b + 2] * V[c] - V[b] * V[c + 2]) + V[a + 2] * (V[b] * V[c + 1] - V[b + 1] * V[c])) / 6; } return v; };
const gaps = ({ T }) => { const e = new Map(); for (let i = 0; i < T.length; i += 3) for (let k = 0; k < 3; k++) { const a = T[i + k], b = T[i + (k + 1) % 3], q = a < b ? `${a},${b}` : `${b},${a}`; e.set(q, (e.get(q) || 0) + (a < b ? 1 : -1)); } return [...e.values()].filter(Boolean).length; };

// ---- the words
ok('the words of a place', W.text({ cab: 2, drawer: 3 }) === '2-3' && W.text({ cab: 12, drawer: 0 }) === '12' && W.text(null) === '' && W.long({ cab: 2, drawer: 3 }) === 'cabinet 2, drawer 3' && W.named({ cab: 2, drawer: 0 }, 'CABINET LEFT') === '2 CABINET LEFT' && W.named(null, 'DRAWER LEFT') === 'DRAWER LEFT');
for (const [a, b] of [['DRAWER LEFT 4x5 (drawer 1, 3)', 'DRAWER LEFT 4x5'], ['CABINET BOTTOM + TPU feet (2 materials)', 'CABINET BOTTOM'], ['DRAWER FRONT 4x5 (drawer 2) + handle in its own color', 'DRAWER FRONT 4x5'], ['PENCIL DRAWER (handle left; drawer 2)', 'PENCIL DRAWER'], ['DRAWER HANDLE (one per drawer)', 'DRAWER HANDLE'], ['CABINET TOP + lock marks (2 colors)', 'CABINET TOP'], ['LOCK FRAME (100 % infill)', 'LOCK FRAME'], ['DRAWER BACK slim', 'DRAWER BACK slim']]) ok(`the name on ${a}`, W.bare(a) === b, W.bare(a));
// a list of parts for one sentence: every drawer of a part together, and none left out
ok('the drawers of a part in one', W.gather([{ name: 'DRAWER FRONT (drawer 3) + picture', qty: 1 }, { name: 'CABINET TOP + picture', qty: 1 }, { name: 'DRAWER FRONT (drawer 1, 2) + picture', qty: 2 }, { name: 'LABEL + text (2 colors, drawer 2)', qty: 1 }, { name: 'LABEL + text (2 colors)', qty: 3 }, { name: 'DRAWER BACK (drawer 4)', qty: 2 }]).join(' | ') === 'DRAWER FRONT + picture (drawers 1, 2 and 3) | CABINET TOP + picture | LABEL + text (2 colors, drawer 2) ×4 | DRAWER BACK (drawer 4) ×2', W.gather([{ name: 'DRAWER FRONT (drawer 3) + picture', qty: 1 }]).join());

// ---- which piece is for which place
{ W.at = (c, k) => ({ cab: +c.slice(1), drawer: k + 1 }); const T = l => l.map(x => x.map(W.text).join('; ')).join(' | '), P = [{ qty: 2, ks: [0, 2] }, { qty: 1 }, { qty: 3, ks: [0, 1], per: { 0: 1, 1: 2 } }];
  ok('one cabinet', T(W.toOf(P, 'c1')) === '1-1; 1-3 | 1 | 1-1; 1-2; 1-2', T(W.toOf(P, 'c1')));
  const d = W.deal([{ e: P[0], qty: 2 }], ['c1', 'c2'], [{ parts: [{ id: 'a', qty: 1 }] }], ['a']); ok('the second printer goes on where the first one stopped', T(d) === '1-3; 2-1', T(d));
  const R = [{ id: 'a', cab: 'c1', drawer: 0, left: 1 }, { id: 'a', cab: 'c2', drawer: 1, left: 2 }, { id: 'b', cab: 'c2', drawer: -1, left: 1 }], r = W.rows(['a', 'b'], [2, 1], R, []); ok('several cabinets', T(r) === '1-1; 2-2 | 2', T(r));
  const job = { use: [0], plates: [{ items: [{ ref: 0 }, { ref: 0 }] }, { items: [{ ref: 0 }] }] }, p = W.plates(job, ['a'], [R, R]); ok('no place is given twice', T(p) === '1-1; 2-2; 2-2', T(p));
  const s = { key: 'x', place: 'c3', full: [{ id: 'a', at: { 1: 1, 4: 1 } }] }, q = W.steps(job, [[[s, 'a'], [s, 'a']], [[undefined, 'a']]]); ok('a step with parts of two drawers', T(q) === '3-2; 3-5; ', T(q)); W.at = null; }

// ---- on the parts
const ALL = ['slider_left', 'slider_right', 'drawer_floor', 'drawer_side_left', 'drawer_side_right', 'drawer_back', 'drawer_face', 'cabinet_side_left', 'cabinet_side_right', 'cabinet_top', 'cabinet_bottom', 'cabinet_back'], CAB = /^cabinet/;
const SETS = {
  'the usual one, names in color, with a lock': [['num_drawers=3', 'joint_marks="color"', 'drawer_lock="blade"', 'lock_type="spring"'], [...ALL, 'lock_bar', 'lock_cover', 'lock_portal']],
  'engraved, open drawers, several heights': [['grid_width=5', 'grid_depth=5', 'num_drawers=3', 'drawer_bin_units=[4,6,9]'], ALL],
  'narrow': [['grid_width=1', 'grid_depth=2', 'num_drawers=3', 'drawer_bin_units=[4,6,4]'], ALL],
  'small': [['grid_width=2', 'grid_depth=3', 'num_drawers=2', 'covered_drawers=true'], ALL],
  'one piece': [['grid_width=3', 'num_drawers=3', 'drawer_slides="simple"', 'simple_drawer_build="one_piece"'], ['drawer_body', 'cabinet_side_left']],
  'body and front': [['grid_width=2', 'grid_depth=2', 'num_drawers=2', 'drawer_slides="simple"', 'simple_drawer_build="body_front"'], ['drawer_body', 'drawer_face']],
  'thin ones': [['grid_depth=5', 'num_drawers=4', 'covered_drawers=true', 'drawer_bin_units=[6,"one layer","one layer","one layer"]', 'drawer_bottoms=["","pencils","pencils","pencils"]'], ['drawer_floor', 'cabinet_side_left', 'cabinet_back']],
  'with a sliding cover': [['grid_width=4', 'grid_depth=4'], ['cover_floor', 'cover_side_left', 'cover_side_right', 'cover_front']],
  'low and slim ones': [['num_drawers=3', 'covered_drawers=true', 'drawer_bin_units=[6,"slim","low 3"]'], ['drawer_floor', 'drawer_side_left', 'slider_left']],
};
let before = 0; const beside = [];
(async () => {
  const jobs = Object.entries(SETS).flatMap(([name, [defs, parts]]) => parts.map(part => ({ name, defs, part }))); let next = 0;
  const one = async () => { while (next < jobs.length) {
    const n = next++, { name, defs, part } = jobs[n], a = path.join(tmp, `${n}.stl`), b = path.join(tmp, `${n}b.stl`), s = path.join(tmp, `${n}.scad`), who = `${name}: ${part}`, log = await run(['-o', a, ...[...defs, 'print_layout=true', 'export_drawer=1', /^cover/.test(part) ? `rc_part="${part.slice(6)}"` : `part="${part}"`].flatMap(d => ['-D', d]), /^cover/.test(part) ? COVER : MODEL]);
    if (!fs.existsSync(a)) { ok(`${who} is there`, false, log.slice(-200)); continue; } const m = Plater.parseSTL(fs.readFileSync(a)); m.note = W.note(log.split('\n')); if (!m.note) { ok(`${who}: the model says where`, false); continue; }
    for (const p of [{ cab: 2, drawer: 3 }, { cab: 12, drawer: 8 }]) {
      const at = CAB.test(part) || /^lock/.test(part) ? { cab: p.cab, drawer: 0 } : p, deep = W.deepOf(part, /color/.test(defs.join()) && !/^lock/.test(part)), q = W.spot(m, m.note, at, deep, W.leftOf(part)); if (!q) { ok(`${who}: room for ${W.text(at)}`, false); continue; }
      ok(`${who}: large enough to print and to read`, q.s >= 2.9 && q.t === W.text(at), `${q.t} ${q.s}`); if (p.cab === 2) { if (q.before) before++; else beside.push(who); continue; }
      fs.writeFileSync(a, W.stl(m)); fs.writeFileSync(s, W.scad(q, m, deep, 'cut').replace('"/part.stl"', JSON.stringify(a))); const l2 = await run(['-o', b, s]); if (!fs.existsSync(b)) { ok(`${who}: cut`, false, l2.slice(-200)); continue; } const c = Plater.parseSTL(fs.readFileSync(b), [0, 0, 0]);
      fs.writeFileSync(s, W.scad(q, m, deep, 'words')); const w = path.join(tmp, `${n}w.stl`); await run(['-o', w, s]); const ink = volume(Plater.parseSTL(fs.readFileSync(w))), less = volume(m) - volume(c);
      ok(`${who}: closed, and less by exactly the letters`, gaps(c) <= gaps(m) && Math.abs(less - ink) < 0.02 * ink + 0.05, `${gaps(c)} open edges, ${less.toFixed(2)} of ${ink.toFixed(2)} mm³`);
    }
  } };
  await Promise.all(Array.from({ length: Math.min(6, os.cpus().length) }, one)); fs.rmSync(tmp, { recursive: true, force: true });
  ok('nearly always it stands right before the name', beside.length < 14, beside.join(', '));
  if (bad) { console.error(`${bad} wrong`); process.exit(1); } console.log(`${jobs.length} kinds of parts have their number, ${before} of them right before the name`);
})();
