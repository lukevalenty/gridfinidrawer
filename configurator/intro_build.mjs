// The meshes of the introduction (intro_scene.js) that the first picture (units.json) does not have: intro.json. Built with the page's own engine and worker, like
// prebuild.mjs, whose packing it shares: node intro_build.mjs. Only needed again when the model changes how the cabinet looks.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(HERE, f)), require = createRequire(import.meta.url);
globalThis.window = globalThis;
require('./customizer.js');
const Units = require('./units.js'), Fit = require('./fit.js'), src = JSON.parse(read('scad.json')), presets = JSON.parse(read('presets.json'));
const U = Units(Customizer.parse(src.files, 'gridfinidrawer.scad').params, Customizer.toScad);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-intro-'));
fs.mkdirSync(path.join(dir, 'wasm')); fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(dir, 'viewworker.js'), read('viewworker.js')); fs.writeFileSync(path.join(dir, 'wasm', 'openscad.js'), read('wasm/openscad.js'));
let answer = null; globalThis.self = { postMessage(m) { answer = m; } };
await import(pathToFileURL(path.join(dir, 'viewworker.js')));
const ask = async m => { await self.onmessage({ data: m }); if (answer.type === 'error') throw new Error(answer.message + '\n' + (answer.log || []).join('\n')); return answer; };
const font = n => { const b = read('fonts/' + n); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const init = async model => ask({ type: 'init', module: await WebAssembly.compile(read('wasm/openscad.wasm')), model, fonts: { 'LiberationSans-Bold.ttf': font('LiberationSans-Bold.ttf'), 'LiberationSans-Regular.ttf': font('LiberationSans-Regular.ttf') } });
await init(src.view);
const full = (params, o = {}) => { const st = { use: 'workshop', load: 'medium', bed: 'h3c', ...o, params }; return { ...Fit.auto(st, k => k in params ? params[k] : U.def[k]), ...params }; };

// the designs of the story. first: the cabinet the configurator opens with; carry: the same with a carry handle and a lock; pencils: the one that is stacked on it
const thin = 'one layer';
const designs = {
  first: full({ ...presets[0].params, drawer_open: 0 }),
  carry: full({ carry_handle: true, drawer_lock: 'blade', grid_extra_thickness: 3, closed_floor: true, low_drawers: false }),
  pencils: full({ num_drawers: 6, drawer_bin_units: [4, thin, thin, thin, thin, thin], drawer_slides_each: ['', 'simple', 'simple', 'simple', 'simple', 'simple'], label_texts: ['Paper', 'Pinks', 'Purples', 'Blues', 'Greens', 'Reds'] }),
};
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
const build = async (key, unit, slot, set) => { if (have.has(key)) return; have.add(key); const m = await ask({ type: 'unit', id: 1, unit, drawer: slot, set }); const tri = m.bodies.reduce((a, b) => a + b.index.length / 3, 0); units.push({ unit, slot, set, bodies: m.bodies.map(pack), key }); console.log(unit, slot, m.bodies.map(b => b.i).join(), tri, JSON.stringify(units.at(-1)).length); };
for (const [name, d] of Object.entries(designs)) {
  const p = U.plan(d);
  // (the mesh a piece is made of, its place, its color tag)
  plans[name] = { m: { ...p.m, slide: undefined }, units: p.units.map(u => ({ unit: u.unit, drawer: u.drawer, key: u.key, at: u.at })) };
  for (const u of p.units) await build(u.key, u.unit, u.slot, u.set);
}
// other words for the labels of these cabinets
const words = { first: [], carry: [] };
for (const [name, w] of Object.entries({ first: ['Paint', 'Crayons', 'Stickers'], carry: ['Sensors', 'Wires', 'Motors'] })) for (const u of U.plan({ ...designs[name], label_texts: w }).units.filter(u => u.unit === 'labels')) { words[name].push(u.key); await build(u.key, u.unit, u.slot, u.set); }
fs.writeFileSync(path.join(HERE, 'intro.json'), JSON.stringify({ built: src.built, plans, designs, words, units: units.map(({ key, ...u }) => u) }));
console.log(`intro.json: ${units.length} units, ${(fs.statSync(path.join(HERE, 'intro.json')).size / 1e3).toFixed(0)} kB, gzip ${(zlib.gzipSync(read('intro.json')).length / 1e3).toFixed(0)} kB`);
fs.rmSync(dir, { recursive: true, force: true });
