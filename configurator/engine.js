// From settings to meshes: OpenSCAD (WebAssembly) in workers. The page only uses Engine.load, prebuilt, view, part and stop, and never sees a worker.
{
'use strict';
const BUILD = Date.now().toString(36);   // fresh worker script on each page load
const RECYCLE_AFTER = 6;                 // fresh worker every few renders, so old wasm heaps are freed (iPad / Safari memory)
let files = null, wasmModule = null, wasmBytes = null, fonts = {};
// Every worker holds an engine of its own; a touch device has little memory, so it gets one, and everything goes through it in turn.
const TOUCH = navigator.maxTouchPoints > 1 && matchMedia('(pointer: coarse)').matches;
// a pre-rendered mesh needs no engine: a worker of its own reads it and stops
function prebuilt(mesh) {
  return new Promise((resolve, reject) => {
    const w = new Worker('worker.js?b=' + BUILD, { type: 'module' });
    w.onmessage = e => { w.terminate(); if (e.data.type === 'error') reject(new Error(e.data.message)); else resolve(e.data); };
    w.onerror = e => { w.terminate(); reject(new Error(e.message || 'the worker failed')); };
    w.postMessage({ type: 'mesh', id: 1, mesh });
  });
}

// The assembled view comes in PIECES (view_piece in gridfinidrawer.scad), the 3MF in parts; each goes to the next free worker.
const PIECES = 8, POOL = TOUCH ? (Math.min(screen.width, screen.height) < 600 ? 2 : 4) : Math.max(1, Math.min(PIECES, (navigator.hardwareConcurrency || 4) - 1));
let pool = [], queue = [];
function stop() {
  for (const s of pool) { s.w.terminate(); if (s.job) s.job.reject(new Error('cancelled')); }
  for (const q of queue) q.reject(new Error('cancelled'));
  pool = []; queue = [];
}
function poolWorker() {
  const s = { w: new Worker('worker.js?b=' + BUILD, { type: 'module' }), job: null, n: 0 };
  s.w.onmessage = e => {
    const m = e.data, j = s.job;
    if (m.type === 'ready' || !j) return;
    s.job = null;
    if (m.type === 'error' || ++s.n >= RECYCLE_AFTER) { s.w.terminate(); pool = pool.filter(x => x !== s); }
    if (m.type === 'error') j.reject(Object.assign(new Error(m.message), { log: m.log })); else j.resolve(m);
    feed();
  };
  s.w.onerror = e => { const j = s.job; s.job = null; s.w.terminate(); pool = pool.filter(x => x !== s); if (j) j.reject(new Error('the render worker failed: ' + (e.message || 'unknown error'))); feed(); };
  const base = { type: 'init', files, fonts };
  try { s.w.postMessage({ ...base, module: wasmModule }); } catch (_) { s.w.postMessage({ ...base, bytes: wasmBytes }); }
  pool.push(s);
  return s;
}
function feed() {
  while (queue.length) {
    const s = pool.find(x => !x.job) || (pool.length < POOL ? poolWorker() : null);
    if (!s) return;
    s.job = queue.shift();
    s.w.postMessage({ ...s.job.msg, id: 1 });
  }
}
function poolJob(msg) {
  const p = new Promise((resolve, reject) => queue.push({ msg, resolve, reject }));
  p.catch(() => {});                  // a cancelled job nobody waits for any more
  feed();
  return p;
}
// The picture: defines (['name=value', ...]) in, {groups: [{rgba, position, normal}], box: [min, max], triangles, ms, log} out. A group is one color
// tag of the model (paint.js: ofHex), so the page knows the pieces. quality: 'full' or 'fast' (a coarse one while dragging). Throws with .log.
async function view(defs, quality) {
  const t0 = performance.now();
  let ms;
  try { ms = await Promise.all(Array.from({ length: PIECES }, (_, i) => poolJob({ type: 'render', defines: [...defs, `view_piece=${i}`], format: 'off' }))); }
  catch (e) { stop(); throw e; }
  const box = [[0, 1, 2].map(d => Math.min(...ms.map(m => m.box[0][d]))), [0, 1, 2].map(d => Math.max(...ms.map(m => m.box[1][d])))];
  const by = new Map();               // one mesh per color, as the view expects
  for (const m of ms) for (const g of m.groups) { const k = g.rgba.join(); by.has(k) ? by.get(k).push(g) : by.set(k, [g]); }
  const join = (gs, f) => { const o = new Float32Array(gs.reduce((a, g) => a + g[f].length, 0)); let p = 0; for (const g of gs) { o.set(g[f], p); p += g[f].length; } return o; };
  const groups = [...by.values()].map(gs => gs.length === 1 ? gs[0] : { rgba: gs[0].rgba, position: join(gs, 'position'), normal: join(gs, 'normal') });
  return { groups, box, triangles: ms.reduce((a, m) => a + m.triangles, 0), ms: performance.now() - t0, log: [...new Set(ms.flatMap(m => m.log))] };
}

// one part in its print position, as a binary STL: {bytes, log}
const part = defs => poolJob({ type: 'render', defines: defs, format: 'binstl' });

async function fetchProgress(url, label, say) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const total = Number(r.headers.get('content-length')) || 0;
  if (!r.body || !r.body.getReader) return new Uint8Array(await r.arrayBuffer());
  const reader = r.body.getReader();
  const parts = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    say(`${label} ${(got / 1e6).toFixed(1)}${total ? ' of ' + (total / 1e6).toFixed(1) : ''} MB`);
  }
  const out = new Uint8Array(got); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

// gets the engine; sources: {path: text}; say(text): progress
async function load(sources, say) {
  const [bytes, bold, regular] = await Promise.all([
    fetchProgress('wasm/openscad.wasm', 'Loading the OpenSCAD engine', say),
    fetch('fonts/LiberationSans-Bold.ttf').then(r => r.arrayBuffer()),
    fetch('fonts/LiberationSans-Regular.ttf').then(r => r.arrayBuffer()),
  ]);
  say('Starting the OpenSCAD engine…');
  files = sources; wasmBytes = bytes.buffer;
  wasmModule = await WebAssembly.compile(bytes);
  fonts = { 'LiberationSans-Bold.ttf': bold, 'LiberationSans-Regular.ttf': regular };
}
window.Engine = { load, prebuilt, view, part, stop };
}
