// The meshes of the introduction (intro_scene.js) that the first picture (units.json) does not have: intro.json, what the story begins with, and intro_more.json, the rest. Built with the page's own engine and worker, like
// prebuild.mjs, whose packing it shares: node intro_build.mjs. Only needed again when the model changes how the cabinet looks.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import vm from 'node:vm'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(HERE, f)), require = createRequire(import.meta.url);
globalThis.window = globalThis;
require('./customizer.js');
const Units = require('./units.js'), Drawers = require('./drawers.js'), Fit = require('./fit.js'), Cache = require('./enginecache.js'), src = JSON.parse(read('scad.json')), presets = JSON.parse(read('presets.json'));
const U = Units(Customizer.parse(src.files, 'gridfinidrawer.scad').params, Customizer.toScad);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-intro-'));
fs.mkdirSync(path.join(dir, 'wasm')); fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(dir, 'viewworker.js'), Cache.wrap('viewworker.js')); fs.writeFileSync(path.join(dir, 'wasm', 'openscad.js'), read('wasm/openscad.js'));
let answer = null; globalThis.self = { engineStore: Cache, postMessage(m) { answer = m; } };
await import(pathToFileURL(path.join(dir, 'viewworker.js')));
const ask = async m => { await self.onmessage({ data: m }); if (answer.type === 'error') throw new Error(answer.message + '\n' + (answer.log || []).join('\n')); return answer; };
const font = n => { const b = read('fonts/' + n); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const init = async model => ask({ type: 'init', module: await WebAssembly.compile(read('wasm/openscad.wasm')), model, ...(src.cover ? { cover: src.cover } : {}), fonts: { 'LiberationSans-Bold.ttf': font('LiberationSans-Bold.ttf'), 'LiberationSans-Regular.ttf': font('LiberationSans-Regular.ttf') } });
// (the handle of the thin drawers moves in the story: the drawer without it, hf3, and its three parts, hf0 to hf2, are units of the introduction's own)
const VIEW = src.view.replace('in_drawer(k)view_unit(n);', 'in_drawer(k)if(n=="hf3")let($mp_show="body")view_unit("drawer_floor");else if(n=="hf0")fo_asm(0);else if(n=="hf1")fo_asm(1);else if(n=="hf2")fo_asm(2);else view_unit(n);'); if (VIEW === src.view) throw new Error('intro: gd_view has changed');
await init(VIEW);
const full = (params, o = {}) => { const st = { use: 'workshop', load: 'medium', bed: 'h3c', ...o, params }; return { ...Fit.auto(st, k => k in params ? params[k] : U.def[k]), ...params }; };

// the designs of the story: those of "Open this one" (intro_designs.js), and end: the cabinet the configurator opens with
const Tool = require('../tools/cabinet.js'), Said = Tool.plain(), SAYS = require('./intro_designs.js'), Bins = require('./bins.js'), Things = require('./things.js');
const designs = {}, paints = {}, bins = {};
for (const [name, says] of Object.entries(SAYS)) if (name !== 'wall') {      // (the wall: rows, below)
  const c = Tool.check(says.replace(/^d-/, '#d-')); if (c.changed.some(x => !/so they lie down/.test(x)) || c.problems.length) throw new Error(`intro: ${name}: ${[...c.changed, ...c.problems].join(' ')}`);
  const { st } = Said.open(c.link.replace(/^[^#]*/, '')).cabs[0]; designs[name] = { ...full(st.params, st), ...st.params, drawer_open: 0 }; paints[name] = st.paint;
  // what lies in the bins, as the model reckons with it. [kind, what the bin says about itself, its floor, its things]
  const lists = st.params.only_bins ? [st.params.own_drawer_things] : designs[name].drawer_things || []; bins[name] = lists.map(l => (l || []).map(q => { const k = Things.look(q); return { kind: q[0], said: Object.fromEntries(q[6].filter(x => x[0] === 'labels' || x[0] === 'sizes')), w: q[3], d: q[4], floor: Bins.FLOOR, things: k.plan[4].map(t => t.map(v => Array.isArray(v) ? v.map(c => +c.toFixed(2)) : typeof v === 'number' ? +v.toFixed(3) : v)) }; }));
}
designs.end = full({ ...presets[0].params, drawer_open: 0 }); paints.end = { body: {}, text: {}, use: {}, piece: {} };
const FIRST = ['pencils', 'first'];      // (what the story begins with. The rest comes in a second file, while people read)
const plain = (a, planes) => { const b = Buffer.from(a.buffer), n = b.length / planes, o = Buffer.alloc(b.length); for (let p = 0; p < planes; p++) for (let i = 0; i < n; i++) o[p * n + i] = b[i * planes + p]; return zlib.deflateRawSync(o, { level: 9 }).toString('base64'); };
function pack({ i, position, index }) {
  const at = new Map(), points = [], back = new Uint32Array(index.length), last = [0, 0, 0];
  index.forEach((v, c) => {
    const q = [0, 1, 2].map(d => Math.round(position[3 * v + d] * 100) * 10), k = q.join();
    let n = at.get(k);
    if (n === undefined) { n = at.size; at.set(k, n); for (let d = 0; d < 3; d++) { const s = q[d] - last[d]; points.push(s < 0 ? -2 * s - 1 : 2 * s); last[d] = q[d]; } back[c] = 0; }
    else back[c] = at.size - n;
  });
  const byAxis = new Uint32Array(points.length), n = points.length / 3; points.forEach((v, j) => { byAxis[(j % 3) * n + (j / 3 | 0)] = v; });
  return { i, p: plain(byAxis, 4), x: plain(back, 4) };
}
const have = new Set(JSON.parse(read('units.json')).units.map(u => `${u.unit} ${u.slot} ${JSON.stringify(u.set)}`)), units = [], plans = {}; let early = true;
const build = async (key, unit, slot, set) => { if (have.has(key)) return; have.add(key); const cover = /^cover /.test(key), m = await ask({ type: 'unit', id: 1, unit, drawer: slot, set, ...(cover ? { cover } : {}) }); const tri = m.bodies.reduce((a, b) => a + b.index.length / 3, 0); units.push({ unit, slot, set, ...(cover ? { cover } : {}), bodies: m.bodies.filter(b => unit !== 'lock' || b.i < 3).map(pack), key, early });      // (the lock spring and its cover: spring)
  console.log(unit, slot, m.bodies.map(b => b.i).join(), tri, JSON.stringify(units.at(-1)).length); };
// (what the story does not show: the cabinet that grows is made by stretching the first one, and of the one with four bottoms only its drawers are there)
const mine = (name, u) => u.unit !== 'back_code' && name !== 'shelf' && !(name === 'cover' && u.drawer !== 2) && !(name === 'cover' && /^slider_/.test(u.unit)) && !(name === 'bottoms' && /^(cabinet_|feet|slider_)/.test(u.unit));
for (const [name, d] of Object.entries(designs).sort((a, b) => FIRST.includes(b[0]) - FIRST.includes(a[0]))) {
  const p = U.plan(d), us = p.units.filter(u => mine(name, u)).flatMap(u => name === 'pencils' && u.unit === 'drawer_floor' ? [3, 0, 1, 2].map(i => ({ ...u, unit: 'hf' + i, key: u.key.replace('drawer_floor', 'hf' + i) })) : [u]); early = FIRST.includes(name);
  // (the mesh a piece is made of, its place, its color tag)
  plans[name] = { m: { ...p.m, slide: undefined }, high: d.only_bins ? 0 : Drawers.inside(k => d[k] ?? U.def[k], p.s.drawers), units: us.map(u => ({ unit: u.unit, drawer: u.drawer, ...(u.bin === undefined ? {} : { bin: u.bin }), key: u.key, at: u.at })) };
  for (const u of us) { early = FIRST.includes(name) && !(u.unit === 'bin' && u.drawer < 2); await build(u.key, u.unit, u.slot, u.set); }      // (bins in drawers that stay shut at first can come later)
}
early = false;
// other words for the labels: own (the same drawers, called otherwise), four (one drawer more), and the drawers of the wall: beside, rows
const words = { own: [], four: [], beside: [], rows: [] };
for (const [name, w] of Object.entries({ own: ['Power', 'Fix it', 'Pens & tape'], four: ['Cables', 'Batteries', 'Tools', 'Desk'], beside: ['Paper', 'Stickers', 'Paint', 'Yarn', 'Fabric', 'Buttons'], rows: ['Camera', 'Chargers', 'Cables', 'Knobs', 'Hooks', 'Glue', 'Games', 'Cards', 'Beads', 'Ribbon', 'Maps', 'Photos'] }))
  for (let k = 0; k < w.length; k += 3) for (const u of U.plan({ ...designs.first, drawer_things: [], label_texts: w.slice(k, k + 3) }).units.filter(u => u.unit === 'labels').slice(0, w.length - k)) { words[name].push(u.key); await build(u.key, u.unit, u.slot, u.set); }

// ---------------------------------------------------------------- the wall: nine cabinets, the keys between them, and the plan to print it all on three printers
// Its cabinets differ from the first one in their drawers only, so the page makes their pieces by stretching (stretch.js). The keys come out of the model like the other pieces
const Together = require('./together.js'), Paint = require('./paint.js'), WHITE = '11100', BLACK = '11101', ORANGE = '10300';
const paint = c => ({ body: { cabinet: '11103', drawer: c, slider: BLACK, label: WHITE }, text: { cabinet: BLACK, label: BLACK, slider: WHITE, drawer: WHITE }, use: { slider: ORANGE }, piece: {} });
const rows = { A: { drawer_bin_units: [6, 6, 6], paint: paint('11602') }, M: { drawer_bin_units: [6, 6], paint: paint('11600') }, P: { drawer_bin_units: [5, 5], paint: paint('11603') } };
for (const r of Object.values(rows)) r.params = { ...designs.first, drawer_things: [], front_side_gap: 0.5, num_drawers: r.drawer_bin_units.length, drawer_bin_units: r.drawer_bin_units };
const look = d => k => k in d ? d[k] : U.def[k], cols = [0, 1, 2].map(() => Object.keys(rows)), board = Together.board(cols.map(c => c.map(n => look(rows[n].params))));
if (board.issues.length) throw new Error('The wall does not fit together: ' + JSON.stringify(board.issues));
// (its fronts are a little narrower, so that neighbors do not rub: pieces of their own)
for (const u of U.plan(rows.A.params).units) await build(u.key, u.unit, u.slot, u.set);
// (the fold-out handle of a lower drawer has a shape of its own: not by stretching)
for (const u of U.plan(rows.P.params).units) if (/^(drawer_face|handles)$/.test(u.unit)) await build(u.key, u.unit, u.slot, u.set);
const wall = { rows: Object.fromEntries(Object.entries(rows).map(([n, r]) => [n, { params: r.params, paint: r.paint }])), cols, place: board.place, size: board.size, joints: board.joints.map(({ kind, x, y, z }) => ({ kind, x, y, z })), keys: board.keys };

const soup = m => { const o = new Float64Array(3 * m.T.length); m.T.forEach((v, i) => { for (let d = 0; d < 3; d++) o[3 * i + d] = m.V[3 * v + d]; }); return o; };
const KEYFILES = ['worker.js', 'plater.js', 'planner.js', 'timemodel.js', 'facts.js', 'fit.js', 'art.js', 'paint.js', 'filaments.js', 'drawers.js', 'things.js'], BEDS = ['h3c', 'h2c', 'h2c'];
const stamp = createHash('sha256').update(JSON.stringify([src.files, wall, BEDS, 5])).update(KEYFILES.map(f => read(f)).join('')).digest('hex').slice(0, 16);
let was = null; try { was = JSON.parse(read('intro_more.json')).wall; } catch (_) { /* the first time */ }
if (was && was.stamp === stamp) Object.assign(wall, { stamp, turns: was.turns, plan: was.plan, keyset: was.keyset }); else Object.assign(wall, { stamp }, await planned());
async function planned() {
  // every part of it, as it lies on the plate, by the engine that makes the print files (a minute and a half)
  fs.writeFileSync(path.join(dir, 'worker.js'), Cache.wrap('worker.js')); await import(pathToFileURL(path.join(dir, 'worker.js')));
  await ask({ type: 'init', module: await WebAssembly.compile(read('wasm/openscad.wasm')), files: src.files, fonts: { 'LiberationSans-Bold.ttf': font('LiberationSans-Bold.ttf'), 'LiberationSans-Regular.ttf': font('LiberationSans-Regular.ttf') } });
  for (const f of ['bins_layout', 'bins', 'things', 'printers_data', 'printers', 'filaments_data', 'filaments', 'drawers', 'bottoms', 'art', 'paint', 'fit', 'plater', 'facts', 'timemodel', 'planner']) vm.runInThisContext(String(read(f + '.js')), { filename: f + '.js' });      // as in the page, not as node modules
  const { Plater, Planner, TimeModel, PrinterFacts } = self, parts = [], info = new Map(), turns = {}, flat = new Map(units.concat(JSON.parse(read('units.json')).units.map(u => ({ ...u, key: `${u.unit} ${u.slot} ${JSON.stringify(u.set)}` }))).map(u => [u.key, u]));
  const make = async (defs, part, drawer, more = []) => (await ask({ type: 'render', id: 1, format: 'binstl', defines: [...defs, ...more, `part="${part}"`, 'print_layout=true', `export_drawer=${drawer}`] })).bytes;
  const wide = { sbs_keys: 'JOINING KEY', sbs_tall_keys: 'TALL JOINING KEY' }, need = { sbs_keys: board.keys.sbs_key, sbs_tall_keys: board.keys.sbs_tall_key }, keyset = {};
  for (const [n, r] of Object.entries(rows)) {
    const full = { ...U.def, ...r.params }, list = Plater.partsPlan(full, { paint: r.paint, bed: BEDS[0] }), defs = Object.entries(U.all(r.params)).map(([k, v]) => `${k}=${v}`);
    if (n === 'A') for (const k in wide) list.push({ part: k, drawer: 0, qty: 0, name: wide[k] });
    for (const [i, e] of list.entries()) {
      const fil = (part, piece) => { const o = Paint.ofPart(part, piece); return Paint.filament(r.paint, o.k, o.what, BEDS[0]); }, mesh = Plater.parseSTL(await make(defs, e.part, e.drawer)), subs = [], key = e.part in wide;
      for (const s of e.subs || []) subs.push(Plater.parseSTL(await make(defs, s.part, e.drawer), mesh.centre));
      const many = key ? pieces(mesh) : 1; if (key) { keyset[e.part] = pack3(split(mesh)[0]); }
      parts.push({ id: n + i, name: e.name, qty: key ? Math.ceil(need[e.part] / many) : e.qty * 3, w: mesh.size[0], d: mesh.size[1], body: key ? ORANGE : fil(e.part, e.piece), feetIn: (e.subs || []).some(s => s.part === 'cabinet_bottom_feet'), feat: TimeModel.features(mesh, { settings: e.settings, subs, lanes: e.lanes }),
        subs: (e.subs || []).map(s => ({ fil: fil(s.part, e.piece), part: s.part, ...(/_(jmarks|names)$/.test(s.part) ? { words: true } : /_lever$/.test(s.part) ? { words: false, use: 'lever' } : { words: false }) })) });
      info.set(n + i, { n, part: e.part, drawer: e.drawer, many });
      if (n === 'A' && !key && !/^labels/.test(e.part) && !turns[e.part]) turns[e.part] = turnOf(e.part, e.part === 'handles' ? Plater.parseSTL(await make(defs, e.part, e.drawer, ['only_drawer=0'])) : mesh);      // (one of the handles that lie there)
      console.log(n, e.part, e.name);
    }
  }
  // how a part turns from its place in the cabinet to the plate: the one of 24 turns after which the piece looks like the print
  function turnOf(part, mesh) {
    const u = flat.get(U.plan(rows.A.params).units.find(u => u.unit === (part === 'front_pin' ? 'front_pin_left' : part)).key); if (!u) throw new Error('no piece for ' + part);
    const inflate = (b, planes) => { const a = zlib.inflateRawSync(Buffer.from(b, 'base64')), n = a.length / planes, o = Buffer.alloc(a.length); for (let p = 0; p < planes; p++) for (let i = 0; i < n; i++) o[i * planes + p] = a[p * n + i]; return new Uint32Array(o.buffer, o.byteOffset, n); };
    const tris = []; for (const b of u.bodies) { const q = inflate(b.p, 4), x = inflate(b.x, 4), n = q.length / 3, P = [new Float64Array(n), new Float64Array(n), new Float64Array(n)]; for (let d = 0, k = 0; d < 3; d++) for (let i = 0, v = 0; i < n; i++, k++) { v += q[k] & 1 ? -(q[k] + 1) / 2 : q[k] / 2; P[d][i] = v / 1000; }
      let top = 0; const ix = new Uint32Array(x.length); for (let i = 0; i < x.length; i++) { ix[i] = x[i] ? top - x[i] : top++; } for (const i of ix) tris.push(P[0][i], P[1][i], P[2][i]); }
    const facts = t => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < t.length; i++) { lo[i % 3] = Math.min(lo[i % 3], t[i]); hi[i % 3] = Math.max(hi[i % 3], t[i]); }
      const mid = lo.map((v, d) => (v + hi[d]) / 2), c = [0, 0, 0], m = [0, 0, 0]; let A = 0; for (let i = 0; i < t.length; i += 9) { const e = [0, 1, 2].map(d => t[i + 3 + d] - t[i + d]), f = [0, 1, 2].map(d => t[i + 6 + d] - t[i + d]), a = Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]); A += a; for (let d = 0; d < 3; d++) { const g = (t[i + d] + t[i + 3 + d] + t[i + 6 + d]) / 3 - mid[d]; c[d] += a * g; m[d] += a * g ** 3; } }
      return [...hi.map((v, d) => v - lo[d]), ...c.map(v => 4 * v / A), ...m.map(v => 8 * Math.cbrt(v / A))]; };
    const want = facts(soup(mesh)), res = []; const s = Math.SQRT1_2, qs = [[0, 0, 0, 1], [s, 0, 0, s], [1, 0, 0, 0], [-s, 0, 0, s], [0, s, 0, s], [0, -s, 0, s]], zs = [[0, 0, 0, 1], [0, 0, s, s], [0, 0, 1, 0], [0, 0, -s, s]];
    const mul = ([a, b, c, w], [x, y, z, v]) => [w * x + a * v + b * z - c * y, w * y - a * z + b * v + c * x, w * z + a * y - b * x + c * v, w * v - a * x - b * y - c * z];
    for (const q of qs) for (const z of zs) { const [a, b, c, w] = mul(z, q), M = [1 - 2 * (b * b + c * c), 2 * (a * b - c * w), 2 * (a * c + b * w), 2 * (a * b + c * w), 1 - 2 * (a * a + c * c), 2 * (b * c - a * w), 2 * (a * c - b * w), 2 * (b * c + a * w), 1 - 2 * (a * a + b * b)], t = new Float64Array(tris.length);
      for (let i = 0; i < t.length; i += 3) for (let d = 0; d < 3; d++) t[i + d] = M[3 * d] * tris[i] + M[3 * d + 1] * tris[i + 1] + M[3 * d + 2] * tris[i + 2]; const f = facts(t); res.push({ q: [a, b, c, w], off: Math.sqrt(f.reduce((k, v, i) => k + ((v - want[i]) * [10, 10, 10, 4, 4, 14, 0.05, 0.05, 0.2][i]) ** 2, 0)) }); }
    res.sort((a, b) => a.off - b.off); console.log('  turn', part, res[0].q.map(v => v.toFixed(2)).join(), 'off', res[0].off.toFixed(2), 'next', res[1].off.toFixed(2)); return res[0].q.map(v => Math.round(v * 1e6) / 1e6);
  }
  const ask4 = beds => Planner.plan({ parts, cabinets: 1, printers: beds.map((bed, i) => ({ id: 'p' + i, name: `Printer ${i + 1}`, bed, places: PrinterFacts.PLACES[bed].places, off: false })), spools: {}, added: {}, fixed: [], without: [], awake: { from: 480, to: 1320 }, start: 480, look: {} });
  const r = ask4(BEDS), one = ask4(BEDS.slice(0, 1)); if (r.unplaced.length || one.unplaced.length) throw new Error('not everything finds a place: ' + JSON.stringify(r.unplaced));
  const plan = { minutes: r.minutes, start: 480, one: one.minutes, parts: parts.reduce((a, p) => a + p.qty * (info.get(p.id).many || 1), 0), spools: r.spools.reduce((a, s) => a + s.used, 0), printers: r.printers.map(p => ({ w: Fit.BEDS[p.bed].w, d: Fit.BEDS[p.bed].d, minutes: p.minutes,
    plates: p.plates.map((x, k) => ({ start: x.start, end: x.end, body: x.body, ...(k < 3 ? { items: x.items.map(s => { const { n, part, drawer, many } = info.get(s.id); return { n, part, drawer, ...(many > 1 ? { many } : {}), x: Math.round(s.x * 10) / 10, y: Math.round(s.y * 10) / 10, rot: s.rot }; }) } : {}) })) })) };
  console.log('plan:', r.minutes, 'min on three,', one.minutes, 'on one;', r.printers.map(p => p.plates.length).join('+'), 'plates');
  return { turns, plan, keyset };
}
// ---- the keys as they lie on the plate: apart from each other, and one as numbers: points in hundredths of a mm, corners
function split(mesh) {
  const t = soup(mesh), id = new Map(), at = [], up = []; const root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < t.length; i += 3) { const k = [0, 1, 2].map(d => Math.round(t[i + d] * 100)).join(); if (!id.has(k)) { id.set(k, up.length); up.push(up.length); } at.push(id.get(k)); }
  for (let i = 0; i < at.length; i += 3) { up[root(at[i])] = root(at[i + 1]); up[root(at[i + 1])] = root(at[i + 2]); }
  const l = new Map(); for (let i = 0; i < at.length; i += 3) { const r = root(at[i]); if (!l.has(r)) l.set(r, []); for (let j = 0; j < 9; j++) l.get(r).push(t[3 * i + j]); } return [...l.values()];
}
function pieces(mesh) { return split(mesh).length; }
function pack3(t) {
  const lo = [0, 1, 2].map(d => Math.min(...t.filter((_, i) => i % 3 === d))), hi = [0, 1, 2].map(d => Math.max(...t.filter((_, i) => i % 3 === d))), id = new Map(), p = [], x = [];
  for (let i = 0; i < t.length; i += 3) { const q = [0, 1, 2].map(d => Math.round((t[i + d] - (d < 2 ? (lo[d] + hi[d]) / 2 : lo[2])) * 100)), k = q.join(); if (!id.has(k)) { id.set(k, id.size); p.push(...q); } x.push(id.get(k)); } return { p, x };
}
// ---------------------------------------------------------------- the folding handle and the stop of the thin drawers in numbers (lib/one_layer_fold.scad, one_layer_stop.scad). turn: [how long a link is, from one to the other, their angle when it is folded and when it is open, the left hinge];
// squeeze: [how far the drawer opens, the arm's root, its end, the middle of the pad]
const FOLD = `
if (hf == "turn") in_drawer(num_drawers - 1) { cube(1); echo(folds = [fo_L, fo_c, fo_t0, fo_t1, fo_x0(), fo_yA - ol_ft]); echo(squeezed = [wr_open(), wr_ya(), wr_yb(), wr_py()]); }
hf = "";`;
// ---- a slider in the cabinet's wall (b) and in the drawer, cut open along its middle and seen from the right, the front at the left (lib/slide_stops.scad, lib/slider_key.scad).
// Its lever is a piece of its own here: at rest (sl_f 0) up to pressed clear (1)
const SLIDE = `
sl = ""; sl_b = false; sl_f = 0; sl_q = 3.2;
module sl_see(m = 0) { t = slider_thickness / 2; if (sl_b) translate([t - sl_q, 0, 0]) children(); else mirror(X) translate([-t + sl_q, 0, 0]) children(); }
module sl_keep(y0, y1) translate([-5, y0, -30]) cube([5, y1 - y0, 60]);
if (sl != "") in_drawer(num_drawers - 1) {
  if (sl == "slider") let ($jm_off = true) intersection() { sl_see() slider_body(); sl_keep(sl_b ? 78 : -1, sl_b ? 200 : 80); }
  if (sl == "drawer") let ($jm_off = true) intersection() { sl_see() translate([dt + slide_gap / 2, 0, -slide_z()]) drawer_side_body(); sl_keep(80, 200); }
  if (sl == "wall") let ($jm_off = true) intersection() { sl_see() translate([dt + slide_gap / 2, 0, -drawer_z(num_drawers - 1) - slide_z()]) cabinet_side(); sl_keep(-2, 95); }
  if (sl == "lever") let ($ts = ts_both()) place([sl_b ? 0.4 - sl_q : -sl_q, 0, 0], Y, Z, X) linear_extrude(sl_b ? sl_q - 0.4 : sl_q) if (sl_b) ts_back() ts_arm_2d(true, sl_f, sk); else ts_front() ts_arm_2d(false, sl_f, sk);
}`;
// ---- the lock spring of the cabinet with a lock (lib/spring_lock.scad): its slider, its three links and the cover below it, as they print; ends: where each link turns, first on the slider
const SPRING = `
ik = ""; if (ik == "cover") sl_cover(); if (ik == "slider") sl_at() { sl_ex(sl_d_sl); sl_foot(); for (p = sl_d_ps) { ik_post(p); ik_post2(p); } } if (is_num(ik)) sl_at() difference() { linear_extrude(2.6) hull() for (p = sl_ends[ik]) translate(p) circle(r = 4, $fn = 24); for (p = sl_ends[ik]) { ik_post(p, sl_play); ik_post2(p, sl_play); } }
module ik_post(p, g = 0) translate([p[0], p[1], -g]) cylinder(r1 = 2.75 + g, r2 = 2 + g, h = 1 + g, $fn = 24);
module ik_post2(p, g = 0) translate([p[0], p[1], 0.9]) cylinder(r = 2 + g, h = 2.7, $fn = 24);
if (ik == "ends") { cube(1); echo(sprung = [[for (i = [0 : 2]) let (e = sl_ends[i]) [for (p = i < 2 ? [e[1], e[0]] : e) [p[0] + sl_am, p[1]]]], [for (P = sl_d_pose) P[0]], sl_S, sl_lift, sl_level, let ($u = drawer_units(0)) lk_fz_k()[0], -sl_h, sl_z1, sl_am, cab_z1]); }`;
async function moving() {
  fs.writeFileSync(path.join(dir, 'worker.js'), Cache.wrap('worker.js')); await import(pathToFileURL(path.join(dir, 'worker.js')) + '?joint');
  await ask({ type: 'init', module: await WebAssembly.compile(read('wasm/openscad.wasm')), files: { ...src.files, 'gridfinidrawer.scad': src.files['gridfinidrawer.scad'] + FOLD + SLIDE + SPRING }, fonts: {} });
  const defs = Object.entries(U.all(designs.first)).map(([k, v]) => `${k}=${v}`), get = async n => { const b = Buffer.from((await ask({ type: 'render', id: 1, format: 'binstl', defines: [...defs, 'part="none"', ...n] })).bytes), N = b.readUInt32LE(80), o = []; for (let i = 0; i < N; i++) for (let c = 0; c < 9; c++) o.push(b.readFloatLE(84 + 50 * i + 12 + 4 * c)); return o; };
  // the outline of what is cut: the edges that only one triangle in the cut has
  const outline = t => { const m = new Map(); for (let i = 0; i < t.length; i += 9) if (Math.max(Math.abs(t[i]), Math.abs(t[i + 3]), Math.abs(t[i + 6])) < 1e-3) for (let k = 0; k < 3; k++) { const p = [t[i + 3 * k + 1], t[i + 3 * k + 2]], q = [t[i + 3 * ((k + 1) % 3) + 1], t[i + 3 * ((k + 1) % 3) + 2]], n = [p, q].map(v => v.map(x => x.toFixed(3)).join()).sort().join(' '); m.has(n) ? m.delete(n) : m.set(n, [p, q]); } return [...m.values()]; };
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), cross = (A, B, z) => A.some(([a, b]) => B.some(([p, q]) => { const c = [p[0], p[1] + z], d = [q[0], q[1] + z]; return side(a, b, c) * side(a, b, d) < -1e-9 && side(c, d, a) * side(c, d, b) < -1e-9; }));
  const mesh = t => { const id = new Map(), p = [], x = []; for (let i = 0; i < t.length; i += 3) { const q = [0, 1, 2].map(d => Math.round(t[i + d] * 100)), k = q.join(); if (!id.has(k)) { id.set(k, id.size); p.push(...q); } x.push(id.get(k)); } return { p, x }; };
  // the sliders. bent: the lever, more and more pressed; path: how far the slider is from its place in the wall (or the drawer from its place on the slider), and which of these the lever then needs at least
  const STEPS = 16, slides = {}, along = l => { const k = p => p.map(v => v.toFixed(3)).join(), at = new Map(); for (const [a, b] of l) { at.set(k(a), [...(at.get(k(a)) || []), b]); at.set(k(b), [...(at.get(k(b)) || []), a]); } const o = [], seen = new Set(); let c = l[0][0]; while (c) { seen.add(k(c)); o.push(...c.map(v => Math.round(v * 100))); c = at.get(k(c)).find(n => !seen.has(k(n))); } if (seen.size !== at.size) throw new Error('The slider: a lever in pieces');
    for (let i = 0; i < o.length && o.length > 12;) { const n = o.length, [ax, ay, bx, by, cx, cy] = [-2, -1, 0, 1, 2, 3].map(k => o[(i + k + n) % n]); if (Math.abs((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) < 1.2 * Math.hypot(cx - ax, cy - ay)) o.splice(i, 2); else i += 2; } return o; };
  const shift = (l, y) => l.map(e => e.map(([a, b]) => [a + y, b]));
  for (const [name, b, from, to, stop] of [['wall', true, -190, 0, -100.2], ['drawer', false, -190, 0, -100.2]]) {
    const part = (n, ...more) => get([`sl="${n}"`, `sl_b=${b}`, ...more]), slider = await part('slider', 'ts_hide=true'), other = await part(name), bent = []; for (let i = 0; i <= STEPS; i++) bent.push(await part('lever', `sl_f=${i / STEPS}`));
    const S = outline(slider), O = outline(other), L = bent.map(outline), way = []; if (!S.length || !O.length || L.some(l => !l.length)) throw new Error(`The slider (${name}): nothing is cut`);
    // what moves: the slider in the wall, the drawer on the slider
    const meet = (l, y) => b ? cross(shift(l, y), O, 0) : cross(l, shift(O, y), 0);
    for (let n = from * 20; n <= to * 20; n++) { const y = n / 20; if (meet(S, y)) throw new Error(`The slider (${name}) runs through its block at ${y}`); const i = L.findIndex(l => !meet(l, y)); if (i < 0) throw new Error(`The slider (${name}): its lever can't get out of the way at ${y}`); if (!way.length || way.at(-1)[1] !== i) way.push([y, i]); }
    // it has to be pressed clear on the way in, to stand free where the drawer is all the way out, and to stop what is pulled farther
    const need = y => way.filter(w => w[0] <= y + 1e-6).at(-1)[1]; if (need(stop + 0.1) || need(stop + 0.5) || need(stop - 0.1) < 2 || need(stop - 3) < STEPS - 3) throw new Error(`The slider (${name}): no stop ${JSON.stringify(way)}`);
    console.log(`slider, ${name}:`, way.map(w => w.join(':')).join(' ')); slides[name] = { slider: mesh(slider), other: mesh(other), bent: L.map(along), deep: Math.round((b ? 2.8 : 3.2) * 100), path: way };
  }
  const D2 = [...Object.entries(U.all({ ...designs.carry, grid_extra_thickness: 5 })).map(([k, v]) => `${k}=${v}`), 'part="none"'], one = async n => { const r = await ask({ type: 'render', id: 1, format: 'binstl', defines: [...D2, `ik=${n}`] }), b = Buffer.from(r.bytes), N = b.readUInt32LE(80), t = []; for (let i = 0; i < N; i++) for (let c = 0; c < 9; c++) t.push(b.readFloatLE(84 + 50 * i + 12 + 4 * c)); return { t, log: r.log }; };
  // (its floors are 5 mm here, as the lock needs them; the story's cabinet looks like the one without a lock)
  const said = (await one('"ends"')).log.find(l => /sprung/.test(l)), [ends, way, S, lift, level, finger, low, high, am, zTop] = JSON.parse(said.slice(said.indexOf('['))), m1 = plans.carry.m, spring = { ends, way, S, lift, level, fingers: m1.z.slice(0, 3).map(z => z + finger), low: m1.z1 + low, high: m1.z1 + high, up: m1.z1 - zTop, links: [] };
  for (const n of ['cover', 'slider']) spring[n] = mesh((await one(`"${n}"`)).t); for (const i of [0, 1, 2]) spring.links.push(mesh((await one(i)).t)); console.log('spring:', JSON.stringify({ ...spring, cover: 0, slider: 0, links: 0 }), zTop, m1.z1);
  const D3 = [...Object.entries(U.all(designs.pencils)).map(([k, v]) => `${k}=${v}`), 'part="none"'], log = (await ask({ type: 'render', id: 1, format: 'binstl', defines: [...D3, 'hf="turn"'] })).log, num = w => { const l = log.find(l => l.includes(w)); return JSON.parse(l.slice(l.indexOf('['))); }, fold = { turn: num('folds'), squeeze: num('squeezed') }; console.log('fold:', JSON.stringify(fold));
  return { spring, slides, fold };
}
// (a file that would differ only in its date, or in how this computer packs the numbers, stays as it is: then there is nothing to commit, and two changes that have nothing to do with it do not collide in it)
const unpacked = v => { try { return zlib.inflateRawSync(Buffer.from(v, 'base64')).toString('base64'); } catch { return v; } }, says = t => JSON.stringify(JSON.parse(t), (k, v) => k === 'built' ? 0 : typeof v === 'string' && v.length > 40 ? unpacked(v) : v);
const keep = (f, text) => { const file = path.join(HERE, f); let had = ''; try { had = says(fs.readFileSync(file, 'utf8')); } catch { /* there is none yet */ } if (had !== says(text)) fs.writeFileSync(file, text); };
const { spring, slides, fold } = await moving(), write = (f, o) => { keep(f, JSON.stringify(o)); console.log(`${f}: ${o.units.length} units, ${(fs.statSync(path.join(HERE, f)).size / 1e3).toFixed(0)} kB, gzip ${(zlib.gzipSync(read(f)).length / 1e3).toFixed(0)} kB`); };
const share = (o, on) => Object.fromEntries(Object.entries(o).filter(([k]) => FIRST.includes(k) === on)), some = on => ({ built: src.built, plans: share(plans, on), designs: share(designs, on), paints: share(paints, on), bins: share(bins, on), units: units.filter(u => u.early === on).map(({ key, early, ...u }) => u) });
write('intro.json', { ...some(true), slides, fold });
write('intro_more.json', { ...some(false), words, wall, spring });
fs.rmSync(dir, { recursive: true, force: true });
