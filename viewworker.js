// Builds one unit of the 3D view (view/view.scad: gd_view) with OpenSCAD (WebAssembly) and hands it back as indexed triangles with creased normals.
// One engine is kept and used again and again: it keeps the parsed model, so a unit takes only its own time. Parts for printing are not made here (worker.js).
//
// In:  {type:'init', module: WebAssembly.Module | bytes, model: text of view.scad, cover: what drawers with a sliding cover add to it, fonts: {name: ArrayBuffer}, most: bytes an engine may grow to}
//      {type:'unit', id, unit, drawer, set: {setting: 'OpenSCAD value'}, cover: a part of a drawer with a sliding cover}      {type:'check', id, set}      {type:'library', id, text}: units.json
// Out: {type:'unit', id, bodies: [{i, position, normal, index}], ms}          {type:'check', id, log}
//      {type:'library', id, built, units: [{unit, slot, set, bodies}]}
//      {type:'error', id, message, log}
// i: which color of the unit: 0 = its body, 1 = its second color (labels: 1 = the text; lock: 0 = frame, 1 = bar, 2 = marks)
'use strict';
const APART = 1000;              // how far the bodies of a unit stand apart in the STL (view_apart in gridfinidrawer.scad)
let memory = null, base = null, factory = null, inst = null, starting = null, log = [], runs = 0, stack = null;
const RUNS = 150;                // without stack below, an engine is replaced after this many runs

// Every callMain leaves something on the engine's stack (it is made to run once), and after some 300 runs the stack is full. So it is put back after each run.
// Its two functions have short names in the engine, which change from build to build: they are read from the engine's own code.
function stackOf(exports) {
  const code = String(factory), name = f => (new RegExp(`\\b_+${f}=wasmExports\\["(\\w+)"\\]`).exec(code) || [])[1], get = exports[name('emscripten_stack_get_current')], put = exports[name('emscripten_stack_restore')];
  return get && put ? { get, put } : null;
}
async function start() {
  const module = base.module;
  inst = await factory({
    noInitialRun: true, noExitRuntime: true, print: s => log.push(s), printErr: s => log.push(s),
    instantiateWasm(imports, done) { WebAssembly.instantiate(module, imports).then(i => { memory = Object.values(i.exports).find(x => x instanceof WebAssembly.Memory); stack = stackOf(i.exports); done(i, module); }); return {}; },
  });
  runs = 0;
  for (const d of ['/v', '/fonts']) try { inst.FS.mkdir(d); } catch (_) {}
  inst.FS.writeFile('/v/view.scad', base.model); if (base.cover) inst.FS.writeFile('/v/cover.scad', base.model + base.cover);
  for (const [n, buf] of Object.entries(base.fonts)) inst.FS.writeFile('/fonts/' + n, new Uint8Array(buf));
}
function call(set, what, cover) {
  log = [];
  try { inst.FS.unlink('/v/o.stl'); } catch (_) {}
  inst.FS.writeFile('/v/run.scad', `use <${cover ? 'cover' : 'view'}.scad>\n${Object.entries(set).map(([k, v]) => `$s_${k}=${v};`).join('')}\n${what}`);
  let code;
  const top = stack && stack.get();
  try { code = inst.callMain(['/v/run.scad', '--backend=manifold', '--export-format', 'binstl', '-o', '/v/o.stl']); }
  catch (x) { code = x && typeof x === 'object' && 'status' in x ? x.status : -1; if (code === -1) log.push(String(x)); }
  if (stack && code !== -1) stack.put(top);
  runs++;
  let bytes = null;
  try { bytes = inst.FS.readFile('/v/o.stl'); } catch (_) {}
  const bad = log.find(l => /^ERROR/.test(l) && !/top level object is empty/.test(l)) || (code === -1 ? log[log.length - 1] : '');
  if (code === -1) inst = null;                      // broken: a new one next time
  if (bad) throw Object.assign(new Error(bad), { log, broken: code === -1 });
  return bytes;
}
// an engine that broke down says nothing about the settings: once more with a new one
async function run(set, what, cover) {
  if (!inst) await start();
  try { return call(set, what, cover); } catch (e) { if (!e.broken) throw e; }
  await start();
  return call(set, what, cover);
}

self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.type === 'init') {
      base = m;
      starting = (async () => {
        if (!base.module) base.module = await WebAssembly.compile(base.bytes);
        factory = (await import('./wasm/openscad.js')).default;
        await start();
        call({}, 'gd_checks();');                 // reads the model, so the first unit need not
      })();
      await starting;
      self.postMessage({ type: 'ready' });
      return;
    }
    if (m.type === 'library') { self.postMessage({ type: 'library', id: m.id, ...await unpack(m.text) }); return; }
    const t = performance.now();
    await starting;
    if (m.type === 'check') { await run(m.set, 'gd_checks();'); self.postMessage({ type: 'check', id: m.id, log }); return; }
    const bytes = await run(m.set, m.cover ? `gd_cover(${JSON.stringify(m.unit)});` : `$view_apart=${APART};gd_view(${JSON.stringify(m.unit)},${m.drawer | 0});`, m.cover), t1 = performance.now();
    const bodies = bytes && bytes.length > 84 ? split(bytes).map(([i, soup]) => ({ i, ...indexed(soup) })) : [];
    self.postMessage({ type: 'unit', id: m.id, bodies, log, ms: performance.now() - t, engine: t1 - t }, bodies.flatMap(b => [b.position.buffer, b.normal.buffer, b.index.buffer]));
    if (inst && ((memory && memory.buffer.byteLength > base.most) || (!stack && runs > RUNS))) { inst = null; starting = start().then(() => { call({}, 'gd_checks();'); }); await starting; }      // grown too big: a new one, now rather than when it is needed
  } catch (err) { self.postMessage({ type: 'error', id: m.id, message: String(err && err.message || err), log: err && err.log || log }); }
};

// units built beforehand (prebuild.mjs: pack)
async function unpack(text) {
  const j = JSON.parse(text), nums = async b64 => {
    const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), z = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    const n = z.length / 4, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) o[i] = z[i] | z[n + i] << 8 | z[2 * n + i] << 16 | z[3 * n + i] << 24;
    return o;
  };
  const units = await Promise.all(j.units.map(async u => ({ ...u, bodies: await Promise.all(u.bodies.map(async b => {
    const [q, back] = await Promise.all([nums(b.p), nums(b.x)]), n = q.length / 3, P = new Float32Array(q.length), soup = new Float32Array(3 * back.length);
    for (let d = 0; d < 3; d++) for (let i = 0, v = 0; i < n; i++) { const s = q[d * n + i]; v += s & 1 ? -(s + 1) / 2 : s / 2; P[3 * i + d] = v / 1000; }
    let have = 0;
    for (let c = 0; c < back.length; c++) { const v = back[c] ? have - back[c] : have++; soup.set(P.subarray(3 * v, 3 * v + 3), 3 * c); }
    return { i: b.i, ...indexed(soup) };
  })) })));
  return { built: j.built, units };
}

// binary STL -> [[color number, corner positions]]
function split(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), n = v.getUint32(80, true), at = new Uint8Array(n), count = [];
  for (let f = 0; f < n; f++) { const i = Math.max(0, Math.round(v.getFloat32(84 + 50 * f + 20, true) / APART)); at[f] = i; count[i] = (count[i] || 0) + 1; }
  const out = count.map(c => new Float32Array(9 * c)), p = count.map(() => 0);
  for (let f = 0; f < n; f++) {
    const o = 84 + 50 * f + 12, i = at[f], a = out[i], dx = APART * Math.round(v.getFloat32(o, true) / APART), dz = APART * i;
    let q = p[i]; p[i] += 9;
    for (let c = 0; c < 36; c += 12) { a[q++] = v.getFloat32(o + c, true) - dx; a[q++] = v.getFloat32(o + c + 4, true); a[q++] = v.getFloat32(o + c + 8, true) - dz; }
  }
  return out.map((s, i) => [i, s]).filter(x => x[1]);
}

// Corners at one point become one; smooth shading over gentle curves, sharp at real edges: each corner averages the faces round its point within CREASE of its own.
const CREASE = Math.cos(32 * Math.PI / 180);
function indexed(P) {
  const nc = P.length / 3, nf = nc / 3, bits = new Int32Array(P.buffer, P.byteOffset, P.length);
  let size = 1024; while (size < nc) size *= 2;
  const table = new Int32Array(size).fill(-1), vert = new Uint32Array(nc), first = new Uint32Array(nc);
  let nv = 0;
  for (let i = 0; i < nc; i++) {
    if (P[3 * i] === 0) P[3 * i] = 0; if (P[3 * i + 1] === 0) P[3 * i + 1] = 0; if (P[3 * i + 2] === 0) P[3 * i + 2] = 0;       // -0
    const a = bits[3 * i], b = bits[3 * i + 1], c = bits[3 * i + 2];
    let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)); h = (h ^ (h >>> 15)) & (size - 1);
    for (;;) {
      const v = table[h];
      if (v < 0) { table[h] = nv; first[nv] = i; vert[i] = nv++; break; }
      const j = 3 * first[v];
      if (bits[j] === a && bits[j + 1] === b && bits[j + 2] === c) { vert[i] = v; break; }
      h = (h + 1) & (size - 1);
    }
  }
  const fn = new Float32Array(nc), fu = new Float32Array(nc);
  for (let f = 0; f < nf; f++) {
    const o = 9 * f, ux = P[o + 3] - P[o], uy = P[o + 4] - P[o + 1], uz = P[o + 5] - P[o + 2], vx = P[o + 6] - P[o], vy = P[o + 7] - P[o + 1], vz = P[o + 8] - P[o + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z) || 1, q = 3 * f;
    fn[q] = x; fn[q + 1] = y; fn[q + 2] = z; fu[q] = x / l; fu[q + 1] = y / l; fu[q + 2] = z / l;
  }
  const start = new Uint32Array(nv + 1);
  for (let i = 0; i < nc; i++) start[vert[i] + 1]++;
  for (let v = 0; v < nv; v++) start[v + 1] += start[v];
  const fill = start.slice(0, nv), adj = new Uint32Array(nc);
  for (let i = 0; i < nc; i++) adj[fill[vert[i]]++] = i;
  const position = new Float32Array(3 * nc), normal = new Int16Array(4 * nc), index = nc > 65535 ? new Uint32Array(nc) : new Uint16Array(nc);
  let n = 0;
  for (let v = 0; v < nv; v++) {
    const n0 = n, a = start[v], b = start[v + 1], p = 3 * first[v];
    for (let i = a; i < b; i++) {
      const c = adj[i], f = 3 * ((c / 3) | 0), ux = fu[f], uy = fu[f + 1], uz = fu[f + 2];
      let x = 0, y = 0, z = 0;
      for (let j = a; j < b; j++) { const h = 3 * ((adj[j] / 3) | 0); if (fu[h] * ux + fu[h + 1] * uy + fu[h + 2] * uz >= CREASE) { x += fn[h]; y += fn[h + 1]; z += fn[h + 2]; } }
      const l = 32767 / (Math.sqrt(x * x + y * y + z * z) || 1), X = Math.round(x * l), Y = Math.round(y * l), Z = Math.round(z * l);
      let k = n0;
      while (k < n && (normal[4 * k] !== X || normal[4 * k + 1] !== Y || normal[4 * k + 2] !== Z)) k++;
      if (k === n) { position[3 * n] = P[p]; position[3 * n + 1] = P[p + 1]; position[3 * n + 2] = P[p + 2]; normal[4 * n] = X; normal[4 * n + 1] = Y; normal[4 * n + 2] = Z; n++; }
      index[c] = k;
    }
  }
  return { position: position.slice(0, 3 * n), normal: normal.slice(0, 4 * n), index };
}
