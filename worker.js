// Render worker (module worker). Runs OpenSCAD (WebAssembly, Manifold backend) on the bundled .scad sources,
// reads its coloured OFF export and returns one mesh per colour, with creased normals, ready for three.js.
// A render can't be interrupted, so the page cancels one by terminating this worker and starting a new one.
//
// Messages in:
//   {type:'init', module: WebAssembly.Module, files: {path: text}, fonts: {name: ArrayBuffer}}
//   {type:'render', id, defines: ['name=value', ...], format: 'off' | 'binstl'}
//   {type:'mark', id, stl, scad}     a small text of its own (where.js) that works on a part that is there already: /part.stl. Answers with a file
//   {type:'mesh', id, mesh}           a pre-rendered mesh, parsed JSON (see prerender.py)
// Messages out:
//   {type:'mesh', id, groups: [{rgba, position, normal}], box: [min, max], triangles, ms, log}
//   {type:'file', id, bytes, ms, log}
//   {type:'error', id, message, log}

let wasmModule = null, files = null, fonts = {}, factory = null, ready = null;

self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === 'init') {
      ready = (async () => {
        wasmModule = m.module || await WebAssembly.compile(m.bytes);   // bytes: browsers that can't pass a compiled module
        files = m.files; fonts = m.fonts || {};
        factory = (await import('./wasm/openscad.js')).default;
      })();
      await ready;
      self.postMessage({ type: 'ready' });
    } else if (m.type === 'mesh') {
      const t = performance.now();
      const mesh = await readMesh(m.mesh);
      post(m.id, groupsOf(mesh), t, []);
    } else if (m.type === 'render' || m.type === 'mark') {
      if (!ready) throw new Error('engine not initialised');
      await ready;
      await render(m);
    }
  } catch (err) {
    self.postMessage({ type: 'error', id: m.id, message: String(err && err.message || err), log: [] });
  }
};

async function render({ id, defines = [], format, stl, scad }) {
  const log = [];
  const t = performance.now();
  const inst = await factory({
    noInitialRun: true,
    print: s => log.push(s),
    printErr: s => log.push(s),
    instantiateWasm(imports, done) {
      WebAssembly.instantiate(wasmModule, imports).then(i => done(i, wasmModule));
      return {};
    },
  });
  const FS = inst.FS;
  for (const d of ['/work', '/work/lib', '/fonts']) try { FS.mkdir(d); } catch (_) {}
  if (scad) { format = 'binstl'; FS.writeFile('/work/mark.scad', scad); if (stl) FS.writeFile('/part.stl', stl); } else for (const [p, text] of Object.entries(files)) FS.writeFile('/work/' + p, text);
  for (const [n, buf] of Object.entries(fonts)) FS.writeFile('/fonts/' + n, new Uint8Array(buf));
  const out = format === 'binstl' ? '/out.stl' : '/out.off';
  const args = [scad ? '/work/mark.scad' : defines.some(d => /^rc_part=/.test(d)) ? '/work/roll_cover.scad' : '/work/gridfinidrawer.scad', '--backend=manifold', '-o', out];
  if (format === 'binstl') args.push('--export-format=binstl');
  for (const d of defines) args.push('-D', d);
  let code;
  try { code = inst.callMain(args); } catch (x) { code = typeof x === 'object' && 'status' in x ? x.status : (log.push(String(x)), 1); }
  let bytes = null;
  try { bytes = FS.readFile(out); } catch (_) {}
  if (!bytes || !bytes.length) {
    self.postMessage({ type: 'error', id, message: firstError(log) || `OpenSCAD stopped (exit ${code})`, log });
    return;
  }
  if (format === 'binstl') {
    self.postMessage({ type: 'file', id, bytes, ms: performance.now() - t, log }, [bytes.buffer]);
    return;
  }
  const mesh = readOff(new TextDecoder().decode(bytes));
  post(id, groupsOf(mesh), t, log);
}

function firstError(log) {
  return log.find(l => /^(ERROR|Assertion|WARNING: Ignoring unknown)/.test(l) || /assert/i.test(l) && /fail/i.test(l)) || '';
}

function post(id, g, t, log) {
  const transfer = [];
  for (const x of g.groups) transfer.push(x.position.buffer, x.normal.buffer);
  self.postMessage({ type: 'mesh', id, groups: g.groups, box: g.box, triangles: g.triangles, ms: performance.now() - t, log }, transfer);
}

// ---------------------------------------------------------------- mesh input
function readOff(text) {
  let p = 0;
  const next = () => {            // next non-empty, non-comment line
    for (;;) {
      const e = text.indexOf('\n', p);
      const l = text.slice(p, e < 0 ? undefined : e).trim();
      p = e < 0 ? text.length : e + 1;
      if (l && l[0] !== '#') return l;
      if (e < 0) return '';
    }
  };
  if (next() !== 'OFF') throw new Error('unexpected OpenSCAD output');
  const [nv, nf] = next().split(/\s+/).map(Number);
  const V = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) {
    const s = next().split(/\s+/);
    V[3 * i] = +s[0]; V[3 * i + 1] = +s[1]; V[3 * i + 2] = +s[2];
  }
  const F = [], C = [], colours = [], key = new Map();
  for (let i = 0; i < nf; i++) {
    const s = next().split(/\s+/).map(Number);
    const n = s[0];
    const c = s.length >= n + 4 ? [s[n + 1], s[n + 2], s[n + 3], s.length > n + 4 ? s[n + 4] : 255] : [249, 215, 44, 255];
    const k = c.join(',');
    let ci = key.get(k);
    if (ci === undefined) { ci = colours.length; key.set(k, ci); colours.push(c); }
    for (let j = 2; j < n; j++) { F.push(s[1], s[j], s[j + 1]); C.push(ci); }
  }
  return { V, F: Uint32Array.from(F), C: Uint8Array.from(C), colours };
}

async function readMesh(j) {
  const bytes = async (b64, planes) => {
    const s = atob(b64); let u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    if (!j.z) return u.buffer;
    u = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    if (planes === 1) return u.buffer;
    const n = u.length / planes, o = new Uint8Array(u.length);
    for (let p = 0; p < planes; p++) for (let i = 0; i < n; i++) o[i * planes + p] = u[p * n + i];
    return o.buffer;
  };
  return { V: new Float32Array(await bytes(j.vertices, 4)), F: new Uint32Array(await bytes(j.faces, 4)), C: new Uint8Array(await bytes(j.faceColours, 1)), colours: j.colours };
}

// ---------------------------------------------------------------- normals and colour groups
// Smooth shading across gently curved faces (rounds, chamfer facets of round parts), sharp at real edges:
// each corner averages the normals of the faces round its vertex that lie within CREASE of its own face.
const CREASE = Math.cos(32 * Math.PI / 180);

function groupsOf({ V, F, C, colours }) {
  const nf = F.length / 3, nv = V.length / 3;
  const fn = new Float32Array(nf * 3), fu = new Float32Array(nf * 3);
  for (let f = 0; f < nf; f++) {
    const a = 3 * F[3 * f], b = 3 * F[3 * f + 1], c = 3 * F[3 * f + 2];
    const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2];
    const vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    const l = Math.hypot(x, y, z) || 1;
    fn[3 * f] = x; fn[3 * f + 1] = y; fn[3 * f + 2] = z;
    fu[3 * f] = x / l; fu[3 * f + 1] = y / l; fu[3 * f + 2] = z / l;
  }
  // vertex -> faces
  const start = new Uint32Array(nv + 1);
  for (let i = 0; i < F.length; i++) start[F[i] + 1]++;
  for (let v = 0; v < nv; v++) start[v + 1] += start[v];
  const fill = start.slice(0, nv), adj = new Uint32Array(F.length);
  for (let i = 0; i < F.length; i++) adj[fill[F[i]]++] = (i / 3) | 0;

  const count = new Uint32Array(colours.length);
  for (let f = 0; f < nf; f++) count[C[f]]++;
  const groups = colours.map((rgba, i) => ({ rgba, position: new Float32Array(count[i] * 9), normal: new Float32Array(count[i] * 9) }));
  const at = new Uint32Array(colours.length);
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let f = 0; f < nf; f++) {
    const g = groups[C[f]], o = at[C[f]]; at[C[f]] += 9;
    const ux = fu[3 * f], uy = fu[3 * f + 1], uz = fu[3 * f + 2];
    for (let k = 0; k < 3; k++) {
      const v = F[3 * f + k];
      let x = 0, y = 0, z = 0;
      for (let j = start[v]; j < start[v + 1]; j++) {
        const h = adj[j];
        if (fu[3 * h] * ux + fu[3 * h + 1] * uy + fu[3 * h + 2] * uz >= CREASE) { x += fn[3 * h]; y += fn[3 * h + 1]; z += fn[3 * h + 2]; }
      }
      const l = Math.hypot(x, y, z) || 1;
      const q = o + 3 * k;
      g.normal[q] = x / l; g.normal[q + 1] = y / l; g.normal[q + 2] = z / l;
      for (let d = 0; d < 3; d++) {
        const p = V[3 * v + d];
        g.position[q + d] = p;
        if (p < min[d]) min[d] = p;
        if (p > max[d]) max[d] = p;
      }
    }
  }
  return { groups, box: [min, max], triangles: nf };
}
