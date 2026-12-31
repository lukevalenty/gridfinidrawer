// What the OpenSCAD engine has built once is kept on this computer, for the tests and build.sh only (the page itself never uses this). The page's workers (viewworker.js, worker.js) get wrap() around them:
// they look a piece up first and start the engine only when it was never built. The name of a kept piece is the hash of everything it depends on: the engine, the fonts, the worker's code, the model and
// the settings. So a change to any of them builds again, and an old piece is never taken for a new one.
//   FRESH=1: build everything again      ENGINE_CACHE=folder (else gfd-engine in the system's folder for temporary files). What nobody asked for in a week goes.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), { createHash } = require('crypto'), read = f => fs.readFileSync(path.join(__dirname, f));
const DIR = process.env.ENGINE_CACHE || path.join(os.tmpdir(), 'gfd-engine'), WEEK = 7 * 864e5, MOST = 2e9, count = { hit: 0, built: 0 };
const file = k => { if (!/^[0-9a-f]{64}$/.test(k)) throw new Error('not a key'); return path.join(DIR, k.slice(0, 2), k); };
function get(k) { if (process.env.FRESH) return null; try { const f = file(k), b = zlib.inflateRawSync(fs.readFileSync(f)), now = new Date(); fs.utimes(f, now, now, () => {}); count.hit++; return b; } catch (_) { return null; } }
function put(k, b, packed) { count.built++; const f = file(k), t = `${f}.${process.pid}.${Math.random().toString(36).slice(2)}`; try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(t, packed ? b : zlib.deflateRawSync(b, { level: 1 })); fs.renameSync(t, f); } catch (_) { /* the disk is full: it is built again next time */ } tidy(); }
// the same beside other work: it is there a moment later
function later(k, b) { zlib.deflateRaw(b, { level: 1 }, (e, z) => { if (!e) put(k, z, true); }); }
let tidied = false; function tidy() {
  if (tidied) return; tidied = true; const mark = path.join(DIR, 'tidied'); try { if (Date.now() - fs.statSync(mark).mtimeMs < 864e5) return; } catch (_) { /* the first time */ }
  try { fs.writeFileSync(mark, ''); const all = []; for (const d of fs.readdirSync(DIR)) if (d.length === 2) for (const n of fs.readdirSync(path.join(DIR, d))) { const p = path.join(DIR, d, n), s = fs.statSync(p); all.push([s.mtimeMs, s.size, p]); }
    all.sort((a, b) => b[0] - a[0]); let sum = 0; for (const [t, s, p] of all) if ((sum += s) > MOST || Date.now() - t > WEEK) fs.rmSync(p, { force: true }); } catch (_) { /* another one is tidying */ }
}
// runs in the worker, after its own code
function inWorker(STAMP) {
  const real = self.onmessage, post = self.postMessage.bind(self), store = self.engineStore || { get: async k => { const r = await fetch('/__engine/' + k); return r.status === 200 ? r.arrayBuffer() : null; }, put: (k, b) => fetch('/__engine/' + k, { method: 'PUT', body: b }) };
  const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
  // a message with its number arrays: a line of JSON, then the arrays one after the other
  const pack = m => { const parts = []; let at = 0; const head = new TextEncoder().encode(JSON.stringify(m, (_, v) => { if (!ArrayBuffer.isView(v)) return v; const o = at; parts.push([o, v]); at += Math.ceil(v.byteLength / 8) * 8; return { array: v.constructor.name, at: o, n: v.length }; })), h = Math.ceil((head.length + 4) / 8) * 8, out = new Uint8Array(h + at); new DataView(out.buffer).setUint32(0, head.length); out.set(head, 4); for (const [o, v] of parts) out.set(new Uint8Array(v.buffer, v.byteOffset, v.byteLength), h + o); return out; };
  const unpack = b => { const u = new Uint8Array(b), n = new DataView(u.buffer, u.byteOffset).getUint32(0), h = Math.ceil((n + 4) / 8) * 8, T = { Float32Array, Uint32Array, Uint8Array, Int8Array, Int16Array, Uint16Array, Int32Array, Float64Array }, move = [], arrays = v => { if (!v || typeof v !== 'object') return v; if (v.array && 'at' in v) { const C = T[v.array], a = new C(u.slice(h + v.at, h + v.at + v.n * C.BYTES_PER_ELEMENT).buffer); move.push(a.buffer); return a; } for (const k in v) v[k] = arrays(v[k]); return v; }; return [arrays(JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n)))), move]; };
  let init = null, base = null, started = null, key = '', line = Promise.resolve();
  self.postMessage = (m, move) => { if (m.type === 'ready') return; if (key && m.type !== 'error') { const b = pack(m); Promise.resolve(store.put(key, b)).catch(() => {}); } post(m, move); };
  async function one(m) {
    if (m.type === 'init') { init = m; started = null; base = await sha(STAMP + JSON.stringify(m.model ? m.model + (m.cover || '') : m.files)); post({ type: 'ready' }); return; }
    if (m.type === 'mark') { if (!started) started = real({ data: init }); await started; return real({ data: m }); }      // (words on a part, where.js: quick, and with the whole part in the question)
    if (!base || !/^(unit|check|render)$/.test(m.type)) return real({ data: m });
    const { id, ...ask } = m, k = await sha(base + JSON.stringify(ask)); let have = null; try { have = await store.get(k); } catch (_) { /* built below */ }
    if (have) { const [a, move] = unpack(have); a.id = id; post(a, move); return; }
    if (!started) started = real({ data: init }); await started; key = k; try { await real({ data: m }); } finally { key = ''; }
  }
  self.onmessage = e => (line = line.then(() => one(e.data), () => one(e.data)));
}
const same = createHash('sha256'); for (const f of ['enginecache.js', 'wasm/openscad.js', 'wasm/openscad.wasm', 'fonts/LiberationSans-Bold.ttf', 'fonts/LiberationSans-Regular.ttf']) same.update(read(f));
const all = same.digest('hex');
// the code of a worker with the cache around it
const wrap = f => { const code = String(read(f)); return `${code}\n;(${inWorker})(${JSON.stringify(createHash('sha256').update(all + code).digest('hex'))});\n`; };
module.exports = { get, put, later, wrap, count, DIR };
