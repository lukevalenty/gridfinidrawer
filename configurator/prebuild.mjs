// The units of the first picture and of the usual designs, built once with the page's own engine and worker: units.json (the first picture),
// units_more.json (the examples, then every switch turned the other way; sizes come from these by stretching. A phone takes only the beginning: render.js, store). Run by build.sh after prerender.py: node prebuild.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(HERE, f)), require = createRequire(import.meta.url);
globalThis.window = globalThis;
require('./customizer.js');
const Units = require('./units.js'), Fit = require('./fit.js'), Cache = require('./enginecache.js'), src = JSON.parse(read('scad.json')), presets = JSON.parse(read('presets.json'));
const U = Units(Customizer.parse(src.files, 'gridfinidrawer.scad').params, Customizer.toScad);
// the worker's code, in a folder where node takes it for a module
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-units-'));
fs.mkdirSync(path.join(dir, 'wasm')); fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(dir, 'viewworker.js'), Cache.wrap('viewworker.js')); fs.writeFileSync(path.join(dir, 'wasm', 'openscad.js'), read('wasm/openscad.js'));
let answer = null;
globalThis.self = { engineStore: Cache, postMessage(m) { answer = m; } };
await import(pathToFileURL(path.join(dir, 'viewworker.js')));
const ask = async m => { await self.onmessage({ data: m }); if (answer.type === 'error') throw new Error(answer.message); return answer; };
const font = n => { const b = read('fonts/' + n); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
await ask({ type: 'init', module: await WebAssembly.compile(read('wasm/openscad.wasm')), model: src.view, fonts: { 'LiberationSans-Bold.ttf': font('LiberationSans-Bold.ttf'), 'LiberationSans-Regular.ttf': font('LiberationSans-Regular.ttf') } });

const full = (params, o = {}) => { const st = { use: 'workshop', load: 'medium', bed: 'h3c', ...o, params }; return { ...Fit.auto(st, k => k in params ? params[k] : U.def[k]), ...params }; };
const first = presets.map(p => full(p.params, { use: p.use || 'workshop', load: p.load || 'medium' }));
const more = [];
for (const base of [full({}), full({}, { use: 'carry' })]) {
  const flip = (k, v) => more.push({ ...base, [k]: v });
  more.push(base);
  for (const h of ['original', 'flip_pull', 'none']) flip('handle_style', h);
  for (const k of ['covered_drawers', 'safe_edges', 'carry_handle', 'label_holder', 'feet']) flip(k, !{ ...U.def, ...base }[k]);
  flip('drawer_lock', base.drawer_lock === 'blade' ? 'none' : 'blade');
  more.push({ ...base, label_texts: [] }, { ...base, joint_marks: 'engraved', lock_marks: 'engraved' });
  if (!base.carry_handle) more.push({ ...base, bin_units: 4 });
}
// A body, small: its points in thousandths of a mm (each as the step from the one before), numbered as they are first used; its triangles as how far back each
// corner's point is (0: a new one). render.js: library() reads it, and the worker makes the normals again.
const plain = (a, planes) => { const b = Buffer.from(a.buffer), n = b.length / planes, o = Buffer.alloc(b.length); for (let p = 0; p < planes; p++) for (let i = 0; i < n; i++) o[p * n + i] = b[i * planes + p]; return zlib.deflateRawSync(o, { level: 9 }).toString('base64'); };
function pack({ i, position, index }) {
  const at = new Map(), points = [], back = new Uint32Array(index.length), last = [0, 0, 0];
  index.forEach((v, c) => {
    const q = [0, 1, 2].map(d => Math.round(position[3 * v + d] * 1000)), k = q.join();
    let n = at.get(k);
    if (n === undefined) { n = at.size; at.set(k, n); for (let d = 0; d < 3; d++) { const s = q[d] - last[d]; points.push(s < 0 ? -2 * s - 1 : 2 * s); last[d] = q[d]; } back[c] = 0; }
    else back[c] = at.size - n;
  });
  const byAxis = new Uint32Array(points.length), n = points.length / 3; points.forEach((v, j) => { byAxis[(j % 3) * n + (j / 3 | 0)] = v; });
  return { i, p: plain(byAxis, 4), x: plain(back, 4) };
}
const seen = new Set();
async function write(file, designs) {
  const units = [];
  for (const d of designs) for (const p of U.plan(d).units) {
    if (seen.has(p.key)) continue;
    seen.add(p.key);
    const m = await ask({ type: 'unit', id: 1, unit: p.unit, drawer: p.slot, set: p.set });
    units.push({ unit: p.unit, slot: p.slot, set: p.set, bodies: m.bodies.map(pack) });
  }
  fs.writeFileSync(path.join(HERE, file), JSON.stringify({ built: src.built, units }));
  console.log(`${file}: ${units.length} units, ${(fs.statSync(path.join(HERE, file)).size / 1e6).toFixed(2)} MB`);
}
await write('units.json', first.slice(0, 1));                       // the first picture
await write('units_more.json', [...first, ...more]);                  // (the examples first: a phone takes only the beginning)
fs.rmSync(dir, { recursive: true, force: true });
