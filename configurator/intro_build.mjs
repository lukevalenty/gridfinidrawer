// The meshes of the introduction (intro_scene.js) that the first picture (units.json) does not have: intro.json. Built with the page's own engine and worker, like
// prebuild.mjs, whose packing it shares: node intro_build.mjs. Only needed again when the model changes how the cabinet looks.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import vm from 'node:vm'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(HERE, f)), require = createRequire(import.meta.url);
globalThis.window = globalThis;
require('./customizer.js');
const Units = require('./units.js'), Fit = require('./fit.js'), Cache = require('./enginecache.js'), src = JSON.parse(read('scad.json')), presets = JSON.parse(read('presets.json'));
const U = Units(Customizer.parse(src.files, 'gridfinidrawer.scad').params, Customizer.toScad);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-intro-'));
fs.mkdirSync(path.join(dir, 'wasm')); fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(dir, 'viewworker.js'), Cache.wrap('viewworker.js')); fs.writeFileSync(path.join(dir, 'wasm', 'openscad.js'), read('wasm/openscad.js'));
let answer = null; globalThis.self = { engineStore: Cache, postMessage(m) { answer = m; } };
await import(pathToFileURL(path.join(dir, 'viewworker.js')));
const ask = async m => { await self.onmessage({ data: m }); if (answer.type === 'error') throw new Error(answer.message + '\n' + (answer.log || []).join('\n')); return answer; };
const font = n => { const b = read('fonts/' + n); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const init = async model => ask({ type: 'init', module: await WebAssembly.compile(read('wasm/openscad.wasm')), model, fonts: { 'LiberationSans-Bold.ttf': font('LiberationSans-Bold.ttf'), 'LiberationSans-Regular.ttf': font('LiberationSans-Regular.ttf') } });
await init(src.view);
const full = (params, o = {}) => { const st = { use: 'workshop', load: 'medium', bed: 'h3c', ...o, params }; return { ...Fit.auto(st, k => k in params ? params[k] : U.def[k]), ...params }; };

// the designs of the story. first: the cabinet the configurator opens with, with the words of the story; carry: the same with a carry handle and a lock
const label_texts = ['Batteries', 'Tools', 'Desk'];
const designs = {
  first: full({ ...presets[0].params, drawer_open: 0, label_texts }),
  carry: full({ carry_handle: true, drawer_lock: 'blade', grid_extra_thickness: 3, closed_floor: true, low_drawers: false, label_texts }),
};
// what is in the drawers, in bins of the model's own (bins.js). desk: the top drawer, the one of the story. Its last bin is the one that comes later; until then its place is free
const Bins = require('./bins.js'), Things = require('./things.js');
const boxes = {
  desk: [['grooves', { sizes: [], count: 6, d: 9.8, length: 142 }, 0, 0, 2, 4, 'pen|Markers'], ['rolls', { d: 38, wide: 15, count: 4 }, 2, 0, 2, 2, 'tape|Tape'], ['upright', 'SD cards', 2, 2, 1, 2, 'SD'], ['upright', { wide: 22, high: 40, thick: 11, count: 4 }, 3, 2, 1, 2, 'Erasers']],
  tools: [['tools', { items: [['PH1', 145, 16, 0], ['PH2', 145, 16, 0], ['Slot 4', 135, 16, 0]] }, 0, 0, 2, 4, 'screwdriver|Drivers'], ['sizes', { ...Bins.KINDS.sizes.sets['1/4 inch, 4 to 13'], sizes: [6, 7, 8, 9, 10, 11, 12, 13] }, 2, 2, 2, 2, 'socket|Sockets'], ['rounds', { d: 6.4, high: 25, sides: 6, count: 15 }, 2, 0, 1, 2, 'Bits']],
  power: [['rounds', { d: 14.5, high: 50.5, count: 8, way: 'lie' }, 0, 0, 2, 4, 'battery|AA'], ['rounds', { d: 10.5, high: 44.5, count: 5, way: 'lie' }, 2, 2, 2, 2, 'battery|AAA'], ['rounds', { d: 33, high: 60, count: 2, way: 'lie' }, 2, 0, 2, 2, 'battery|D']],
};
const binsets = {};
for (const [name, l] of Object.entries(boxes)) {
  const all = l.map(([kind, P, x, y, w, d, word]) => { const { name: _, ...a } = typeof P === 'string' ? Bins.KINDS[kind].sets[P] : P, b = Bins.make(kind, { ...a, labels: [word] }, { w, d }), k = Bins.look(b); if (k.wrong.length || k.top > 48) throw new Error(`intro: ${kind} does not fit: ${JSON.stringify(k.wrong)} ${k.top}`);
    return { kind, sizes: a.sizes, q: [kind, x, y, w, d, 0, Things.answers(kind, Bins.pairs(b.P)), 0], things: k.plan[4].map(t => t.map(v => Array.isArray(v) ? v.map(c => +c.toFixed(2)) : typeof v === 'number' ? +v.toFixed(2) : v)) }; });
  const p = U.plan({ ...designs.first, bin_label_style: 'color', drawer_things: ['power', 'tools', 'desk'].map(n => n === name ? all.map(b => b.q) : []) }), us = p.units.filter(u => u.unit === 'bin'); if (us.length !== all.length) throw new Error('intro: bins ' + us.length);
  binsets[name] = all.map((b, i) => ({ kind: b.kind, sizes: b.sizes, things: b.things, floor: Bins.FLOOR, key: us[i].key, at: us[i].at }));
  binsets[name].units = us;
}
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
const have = new Set(JSON.parse(read('units.json')).units.map(u => `${u.unit} ${u.slot} ${JSON.stringify(u.set)}`)), units = [], plans = {};
const build = async (key, unit, slot, set) => { if (have.has(key)) return; have.add(key); const m = await ask({ type: 'unit', id: 1, unit, drawer: slot, set }); const tri = m.bodies.reduce((a, b) => a + b.index.length / 3, 0); units.push({ unit, slot, set, bodies: m.bodies.filter(b => unit !== 'lock' || b.i < 3).map(pack), key });      // (the lock spring and its cover: spring)
  console.log(unit, slot, m.bodies.map(b => b.i).join(), tri, JSON.stringify(units.at(-1)).length); };
for (const [name, d] of Object.entries(designs)) {
  const p = U.plan(d);
  // (the mesh a piece is made of, its place, its color tag)
  plans[name] = { m: { ...p.m, slide: undefined }, units: p.units.map(u => ({ unit: u.unit, drawer: u.drawer, key: u.key, at: u.at })) };
  for (const u of p.units) await build(u.key, u.unit, u.slot, u.set);
}
for (const l of Object.values(binsets)) for (const u of l.units) await build(u.key, u.unit, u.slot, u.set);
// other words for the labels: own (the same drawers, called otherwise), four (one drawer more), and the drawers of the wall: beside, rows
const words = { own: [], four: [], beside: [], rows: [] };
for (const [name, w] of Object.entries({ own: ['Power', 'Fix it', 'Pens & tape'], four: ['Cables', 'Batteries', 'Tools', 'Desk'], beside: ['Paper', 'Stickers', 'Paint', 'Yarn', 'Fabric', 'Buttons'], rows: ['Camera', 'Chargers', 'Cables', 'Knobs', 'Hooks', 'Glue', 'Games', 'Cards', 'Beads', 'Ribbon', 'Maps', 'Photos'] }))
  for (let k = 0; k < w.length; k += 3) for (const u of U.plan({ ...designs.first, label_texts: w.slice(k, k + 3) }).units.filter(u => u.unit === 'labels').slice(0, w.length - k)) { words[name].push(u.key); await build(u.key, u.unit, u.slot, u.set); }

// ---------------------------------------------------------------- the wall: nine cabinets, the keys between them, and the plan to print it all on three printers
// Its cabinets differ from the first one in their drawers only, so the page makes their pieces by stretching (stretch.js). The keys come out of the model like the other pieces
const Together = require('./together.js'), Paint = require('./paint.js'), WHITE = '11100', BLACK = '11101', ORANGE = '10300';
const paint = c => ({ body: { cabinet: '11103', drawer: c, slider: BLACK, label: WHITE }, text: { cabinet: BLACK, label: BLACK, slider: WHITE, drawer: WHITE }, use: { slider: ORANGE }, piece: {} });
const rows = { A: { drawer_bin_units: [6, 6, 6], paint: paint('11602') }, M: { drawer_bin_units: [6, 6], paint: paint('11600') }, P: { drawer_bin_units: [5, 5], paint: paint('11603') } };
for (const r of Object.values(rows)) r.params = { ...designs.first, front_side_gap: 0.5, num_drawers: r.drawer_bin_units.length, drawer_bin_units: r.drawer_bin_units };
const look = d => k => k in d ? d[k] : U.def[k], cols = [0, 1, 2].map(() => Object.keys(rows)), board = Together.board(cols.map(c => c.map(n => look(rows[n].params))));
if (board.issues.length) throw new Error('The wall does not fit together: ' + JSON.stringify(board.issues));
// (its fronts are a little narrower, so that neighbors do not rub: pieces of their own)
for (const u of U.plan(rows.A.params).units) await build(u.key, u.unit, u.slot, u.set);
// (the fold-out handle of a lower drawer has a shape of its own: not by stretching)
for (const u of U.plan(rows.P.params).units) if (/^(drawer_face|handles)$/.test(u.unit)) await build(u.key, u.unit, u.slot, u.set);
const wall = { rows: Object.fromEntries(Object.entries(rows).map(([n, r]) => [n, { params: r.params, paint: r.paint }])), cols, place: board.place, size: board.size, joints: board.joints.map(({ kind, x, y, z }) => ({ kind, x, y, z })), keys: board.keys };

const soup = m => { const o = new Float64Array(3 * m.T.length); m.T.forEach((v, i) => { for (let d = 0; d < 3; d++) o[3 * i + d] = m.V[3 * v + d]; }); return o; };
const KEYFILES = ['worker.js', 'plater.js', 'planner.js', 'timemodel.js', 'facts.js', 'fit.js', 'paint.js', 'filaments.js', 'drawers.js', 'things.js'], BEDS = ['h3c', 'h2c', 'h2c'];
const stamp = createHash('sha256').update(JSON.stringify([src.files, wall, BEDS, 5])).update(KEYFILES.map(f => read(f)).join('')).digest('hex').slice(0, 16);
let was = null; try { was = JSON.parse(read('intro.json')).wall; } catch (_) { /* the first time */ }
if (was && was.stamp === stamp) Object.assign(wall, { stamp, turns: was.turns, plan: was.plan, keyset: was.keyset }); else Object.assign(wall, { stamp }, await planned());
async function planned() {
  // every part of it, as it lies on the plate, by the engine that makes the print files (a minute and a half)
  fs.writeFileSync(path.join(dir, 'worker.js'), Cache.wrap('worker.js')); await import(pathToFileURL(path.join(dir, 'worker.js')));
  await ask({ type: 'init', module: await WebAssembly.compile(read('wasm/openscad.wasm')), files: src.files, fonts: { 'LiberationSans-Bold.ttf': font('LiberationSans-Bold.ttf'), 'LiberationSans-Regular.ttf': font('LiberationSans-Regular.ttf') } });
  for (const f of ['bins_layout', 'bins', 'things', 'printers_data', 'printers', 'filaments_data', 'filaments', 'drawers', 'bottoms', 'paint', 'fit', 'plater', 'facts', 'timemodel', 'planner']) vm.runInThisContext(String(read(f + '.js')), { filename: f + '.js' });      // as in the page, not as node modules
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
    const u = flat.get(U.plan(rows.A.params).units.find(u => u.unit === part).key); if (!u) throw new Error('no piece for ' + part);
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
// ---------------------------------------------------------------- one snap joint between the right wall and the top (lib/xany.scad), cut open through its hooks, seen from inside the cabinet.
// wall: without its hooks; bent: the hooks, pressed together by 0, 0.1, 0.2 ... mm; path: how far the top is above its place, and which of these the hooks then need to get out of its way
const JOINT = `
hk = ""; hk_t = 0; hk_q = xj_wt[1][1]; hk_x = cab_x1 - wt; hk_c = 3;
module hk_box() translate([hk_x + hk_c, hk_q - 12, cab_z1 - 13]) cube([12, 24, 26]);
translate([-hk_x - hk_c, -hk_q, -cab_z1]) {
  if (hk == "wall") intersection() { let ($xt = 1) cabinet_side(right = true); hk_box(); }
  if (hk == "top") intersection() { cabinet_top(); hk_box(); }
  if (hk == "bent") xe_wall(hk_x, cab_z1, 1) translate([hk_q, 0, 0]) xe_swap() xa_sides() translate([0, 0, hk_c]) linear_extrude(xc_w[5] - hk_c) xa_2d(xc_w, hk_t / xa_pin);
}`;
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
async function jointed() {
  fs.writeFileSync(path.join(dir, 'worker.js'), Cache.wrap('worker.js')); await import(pathToFileURL(path.join(dir, 'worker.js')) + '?joint');
  await ask({ type: 'init', module: await WebAssembly.compile(read('wasm/openscad.wasm')), files: { ...src.files, 'gridfinidrawer.scad': src.files['gridfinidrawer.scad'] + JOINT + SLIDE + SPRING }, fonts: {} });
  const defs = Object.entries(U.all(designs.first)).map(([k, v]) => `${k}=${v}`), get = async (n, t = 0) => { const b = Buffer.from((await ask({ type: 'render', id: 1, format: 'binstl', defines: [...defs, 'part="none"', ...(Array.isArray(n) ? n : [`hk="${n}"`, `hk_t=${t}`])] })).bytes), N = b.readUInt32LE(80), o = []; for (let i = 0; i < N; i++) for (let c = 0; c < 9; c++) o.push(b.readFloatLE(84 + 50 * i + 12 + 4 * c)); return o; };
  // the outline of what is cut: the edges that only one triangle in the cut has
  const outline = t => { const m = new Map(); for (let i = 0; i < t.length; i += 9) if (Math.max(Math.abs(t[i]), Math.abs(t[i + 3]), Math.abs(t[i + 6])) < 1e-3) for (let k = 0; k < 3; k++) { const p = [t[i + 3 * k + 1], t[i + 3 * k + 2]], q = [t[i + 3 * ((k + 1) % 3) + 1], t[i + 3 * ((k + 1) % 3) + 2]], n = [p, q].map(v => v.map(x => x.toFixed(3)).join()).sort().join(' '); m.has(n) ? m.delete(n) : m.set(n, [p, q]); } return [...m.values()]; };
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), cross = (A, B, z) => A.some(([a, b]) => B.some(([p, q]) => { const c = [p[0], p[1] + z], d = [q[0], q[1] + z]; return side(a, b, c) * side(a, b, d) < -1e-9 && side(c, d, a) * side(c, d, b) < -1e-9; }));
  const wall = await get('wall'), top = await get('top'), bent = []; for (let i = 0; i <= 15; i++) bent.push(await get('bent', i / 10));
  const T = outline(top), H = bent.map(outline), path1 = []; if (!T.length || H.some(h => !h.length)) throw new Error('The joint: nothing is cut');
  for (let z = 7; z > -0.001; z -= 0.05) { const i = H.findIndex(h => !cross(h, T, z)); if (i < 0) throw new Error(`The joint: the hooks can't get out of the way ${z.toFixed(2)} above`); path1.push([+z.toFixed(2), i / 10]); }
  if (path1.at(-1)[1] || !path1.some(p => p[1] > 1)) throw new Error('The joint: no snap ' + JSON.stringify(path1));
  console.log('joint:', path1.filter((p, i) => !i || p[1] !== path1[i - 1][1]).map(p => p.join(':')).join(' ')); 
  const mesh = t => { const id = new Map(), p = [], x = []; for (let i = 0; i < t.length; i += 3) { const q = [0, 1, 2].map(d => Math.round(t[i + d] * 100)), k = q.join(); if (!id.has(k)) { id.set(k, id.size); p.push(...q); } x.push(id.get(k)); } return { p, x }; };
  // one of the two hooks (the other one is its mirror image) as a closed line, [along the edge, up]; how far it reaches behind the cut
  const loop = l => { const k = p => p.map(v => v.toFixed(3)).join(), at = new Map(); for (const [a, b] of l) if (a[0] > 0 && b[0] > 0) at.set(k(a), [...(at.get(k(a)) || []), b]), at.set(k(b), [...(at.get(k(b)) || []), a]); const o = [], seen = new Set(); let c = l.find(([a, b]) => a[0] > 0 && b[0] > 0)[0]; while (c) { seen.add(k(c)); o.push(...c.map(v => Math.round(v * 100))); c = (at.get(k(c)) || []).find(n => !seen.has(k(n))); } if (seen.size !== at.size) throw new Error('The joint: a hook in pieces'); return o; };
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
  return { spring, slides, wall: mesh(wall), top: mesh(top), bent: H.map(loop), deep: Math.round(Math.max(...bent[0].filter((_, i) => i % 3 === 0)) * 100), path: path1 };
}
const joint = await jointed(), spring = joint.spring; delete joint.spring;
// (a file that would differ only in its date, or in how this computer packs the numbers, stays as it is: then there is nothing to commit, and two changes that have nothing to do with it do not collide in it)
const file = path.join(HERE, 'intro.json'), text = JSON.stringify({ built: src.built, plans, designs, words, wall, joint, spring, bins: binsets, units: units.map(({ key, ...u }) => u) });
const unpacked = v => { try { return zlib.inflateRawSync(Buffer.from(v, 'base64')).toString('base64'); } catch { return v; } }, says = t => JSON.stringify(JSON.parse(t), (k, v) => k === 'built' ? 0 : typeof v === 'string' && v.length > 40 ? unpacked(v) : v);
let had = ''; try { had = says(fs.readFileSync(file, 'utf8')); } catch { /* there is none yet */ }
if (had !== says(text)) fs.writeFileSync(file, text);
console.log(`intro.json: ${units.length} units, ${(fs.statSync(path.join(HERE, 'intro.json')).size / 1e3).toFixed(0)} kB, gzip ${(zlib.gzipSync(read('intro.json')).length / 1e3).toFixed(0)} kB`);
fs.rmSync(dir, { recursive: true, force: true });
