// From settings to meshes: OpenSCAD (WebAssembly) in workers. The page only uses Engine.setup, load, quick, view, likely, part and stop, and never sees a worker.
// Engine.lost(error): was it the internet?
// The picture (quick, view, likely) comes from render.js; the parts for printing are made here, each by an engine that starts from nothing.
{
'use strict';
const BUILD = PartStore.BUILD;           // fresh worker script on each page load
const RECYCLE_AFTER = 6;                 // fresh worker every few renders, so old wasm heaps are freed (iPad / Safari memory)
let files = null, wasmModule = null, wasmBytes = null, fonts = {};
// Every worker holds an engine of its own; a touch device has little memory, so it gets one, and everything goes through it in turn.
const TOUCH = navigator.maxTouchPoints > 1 && matchMedia('(pointer: coarse)').matches;
// The 3MF comes in parts; each goes to the next free worker.
const PIECES = 8, POOL = TOUCH ? (Math.min(screen.width, screen.height) < 600 ? 2 : 4) : Math.max(1, Math.min(PIECES, (navigator.hardwareConcurrency || 4) - 1));
let pool = [], queue = [], turn = 0;      // turn: goes up when all is stopped
function stop() {
  for (const s of pool) { s.w.terminate(); if (s.job) s.job.reject(new Error('cancelled')); }
  for (const q of queue) q.reject(new Error('cancelled'));
  pool = []; queue = []; turn++;
  Render.rest(false);
}
// of: the model's files it works with. Those of an older design (released.js) need a worker of their own
function poolWorker(of) {
  const s = { of, w: new Worker('worker.js?b=' + BUILD, { type: 'module' }), job: null, n: 0 };
  s.w.onmessage = e => {
    const m = e.data, j = s.job;
    if (m.type === 'ready' || !j) return;
    s.job = null;
    if (m.type === 'error' || ++s.n >= RECYCLE_AFTER) { s.w.terminate(); pool = pool.filter(x => x !== s); }
    if (m.type === 'error') j.reject(Object.assign(new Error(m.message), { log: m.log })); else j.resolve(m);
    feed();
  };
  s.w.onerror = e => { const j = s.job; s.job = null; s.w.terminate(); pool = pool.filter(x => x !== s); if (j) j.reject(new Error('the render worker failed: ' + (e.message || 'unknown error'))); feed(); };
  const base = { type: 'init', files: of, fonts };
  try { s.w.postMessage({ ...base, module: wasmModule }); } catch (_) { s.w.postMessage({ ...base, bytes: wasmBytes }); }
  pool.push(s);
  return s;
}
function feed() {
  while (queue.length) {
    const of = queue[0].of || files, idle1 = pool.find(x => !x.job && x.of !== of); let s = pool.find(x => !x.job && x.of === of); if (!s && pool.length >= POOL && idle1) { idle1.w.terminate(); pool = pool.filter(x => x !== idle1); }
    s = s || (pool.length < POOL ? poolWorker(of) : null);
    if (!s) return;
    s.job = queue.shift();
    s.w.postMessage({ ...s.job.msg, id: 1 });
  }
}
function poolJob(msg, of) {
  const p = new Promise((resolve, reject) => queue.push({ msg, of, resolve, reject }));
  p.catch(() => {});                  // a cancelled job nobody waits for any more
  feed();
  return p;
}
// The picture: settings ({name: value}) in, a picture (render.js) out. quick: at once, or null; view: the one from OpenSCAD, throws with .log
// WAIT: how long (ms) to wait for that one before a stretched one shows: a computer mostly has it by then
const WAIT = TOUCH ? 0 : 40, quick = (settings, ready) => Render.quick(settings, ready), likely = list => Render.likely(list), recall = settings => Render.recall(settings);
function view(settings, soon) { idle(); return Render.exact(settings, soon); }
// after parts have been built, their workers go
let last = 0;
function idle() { if (!queue.length && pool.length && pool.every(s => !s.job)) { for (const s of pool) s.w.terminate(); pool = []; } if (!pool.length) Render.rest(false); }

// one part in its print position, as a binary STL: {bytes, log}
function part(defs) {
  defs = Units.forPart(defs);
  const ask = { type: 'render', defines: defs, format: 'binstl' }, mine = turn;
  // (from an earlier visit, or from the engine)
  const p = PartStore.get('print', [ask]).then(([have]) => {
    if (mine !== turn) throw new Error('cancelled');
    if (have) return have;
    clearTimeout(last); Render.rest(true);
    return poolJob(ask).then(m => { PartStore.put('print', ask, { bytes: m.bytes, log: m.log }); return m; });
  }), done = () => { clearTimeout(last); last = setTimeout(idle, 1500); };
  p.then(done, done);
  return p;
}

// the same for a part of an older design: its own files, and its own commands (released.js: ask). Nothing of it is kept
function partOf(files, defines) { clearTimeout(last); Render.rest(true); const p = poolJob({ type: 'render', defines, format: 'binstl' }, files), done = () => { clearTimeout(last); last = setTimeout(idle, 1500); }; p.then(done, done); return p; }

// words on a part that is there already (where.js): stl: the part, or nothing for the words alone
function mark(stl, scad) { clearTimeout(last); Render.rest(true); const p = poolJob({ type: 'mark', stl, scad }), done = () => { clearTimeout(last); last = setTimeout(idle, 1500); }; p.then(done, done); return p; }

// The engine's code is compiled while it comes in where the browser can do that, and the browser may keep the result for the next visit.
async function code(url) {
  if (WebAssembly.compileStreaming) try { return { module: await WebAssembly.compileStreaming(fetch(url)) }; } catch (_) { /* sent under another type: below */ }
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const bytes = await r.arrayBuffer();
  return { module: await WebAssembly.compile(bytes), bytes };
}
// params: the model's settings (customizer.js), src: scad.json; from here on quick() works, with the units built beforehand
function setup(params, src) { PartStore.start(src); Render.setup(params, Customizer.toScad); }
// gets the engine; sources: {path: text}, model: the live view's own source, cover: what drawers with a sliding cover add to it; say(text): progress
async function load(sources, model, cover, say) {
  say('Loading the OpenSCAD engine…');
  const font = n => fetch(`fonts/${n}`).then(r => r.arrayBuffer());
  const [c, bold, regular] = await Promise.all([code('wasm/openscad.wasm'), font('LiberationSans-Bold.ttf'), font('LiberationSans-Regular.ttf')]);
  files = sources; wasmModule = c.module; wasmBytes = c.bytes;
  fonts = { 'LiberationSans-Bold.ttf': bold, 'LiberationSans-Regular.ttf': regular };
  // Safari may not take a compiled module into a worker: then the bytes are needed after all
  if (!wasmBytes) try { const ch = new MessageChannel(); ch.port1.postMessage(wasmModule); ch.port1.close(); } catch (_) { wasmBytes = await (await fetch('wasm/openscad.wasm')).arrayBuffer(); }
  Render.load({ module: wasmModule, bytes: wasmBytes, model, cover, fonts });
}
// a part could not be made because the engine's own files did not come: no internet (they are asked for when the first part is made)
const lost = e => navigator.onLine === false || /render worker failed/.test(e && e.message || '');
window.Engine = { WAIT, setup, load, quick, recall, view, likely, part, partOf, mark, stop, lost };
}
