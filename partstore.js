// Finished parts stay on this device from one visit to the next: the pieces of the 3D picture (render.js) and the parts for printing (engine.js), so the engine need not build them again.
// Nothing of it leaves the device, and the page works the same without it: where the browser keeps nothing (a private window, a full or blocked store), every part is built as before, without a word.
//   PartStore.start(src)            src: scad.json. From here on it answers
//   PartStore.get(kind, [ask])      a promise of [answer or null]. kind: 'view' (viewworker.js) or 'print' (worker.js); ask: all that was said to the worker
//   PartStore.put(kind, ask, answer)      kept a little later, when nothing else is to do. Only what the engine itself has built
//   PartStore.yield()               the saved projects need room: all kept parts go, and no more are kept on this visit
// An old or damaged part is never used:
// - The name of a part is the hash of everything it depends on: FORMAT, the model's whole text, the settings, and the engine, its fonts and the worker's code, whose hashes stand in scad.json (bundle.py).
//   Before the first part is kept, the files this page really runs are compared with those hashes. If one is different (half of a new version has arrived), nothing is kept.
// - With each part lies the hash of its name and its bytes. What does not match goes and is built again.
// The same file runs in a worker, which does all the work.
(function (root) {
'use strict';
const FORMAT = 1, NAME = 'gfd-parts';      // FORMAT: goes up when what the workers answer changes its form, or the way it is packed here
if (typeof document === 'undefined') { inWorker(); return; }

const TOUCH = navigator.maxTouchPoints > 1 && matchMedia('(pointer: coarse)').matches, PHONE = TOUCH && Math.min(screen.width, screen.height) < 600;
const MOST = (PHONE ? 60 : TOUCH ? 120 : 400) * 1e6;      // bytes on the device, packed
const PATIENCE = { view: 1000, print: 5000 };             // ms; longer than this nobody waits for a kept part: it is built
const FILE = document.currentScript && document.currentScript.src, BUILD = Date.now().toString(36);      // BUILD: every visit loads the workers' code anew
let w = null, n = 0, late = 0;
const asked = new Map();
function stop() { if (w) w.terminate(); w = null; for (const f of [...asked.values()]) f(null); asked.clear(); }
function start(src) {
  if (w || !src.engine || !root.isSecureContext || !root.Worker || !FILE) return;
  try {
    if (!root.indexedDB) return;      // (Firefox without cookies: already the question is an error)
    w = new Worker(FILE); w.onerror = stop;
    w.onmessage = ({ data: m }) => { if (m.type === 'off') { stop(); return; } const f = asked.get(m.id); if (f) { late = 0; f(m.list); } };
    const code = f => `${f}?b=${BUILD}`;
    w.postMessage({ type: 'start', most: MOST, soon: PHONE ? 6e6 : 40e6, page: location.href.split('#')[0], engine: src.engine, view: src.view + (src.cover || ''), files: src.files, code: { 'viewworker.js': code('viewworker.js'), 'worker.js': code('worker.js') } });
  } catch (_) { stop(); }
}
// parts for printing are big: one after the other, so a phone never holds all of them twice
let line = Promise.resolve();
function get(kind, asks) { return kind === 'print' ? line = line.then(() => fetchThem(kind, asks)) : fetchThem(kind, asks); }
function fetchThem(kind, asks) {
  if (!w || !asks.length) return Promise.resolve(asks.map(() => null));
  return new Promise(resolve => {
    const id = ++n, end = list => { clearTimeout(t); asked.delete(id); resolve(list || asks.map(() => null)); };
    const t = setTimeout(() => { if (++late > 2) stop(); end(null); }, PATIENCE[kind]);
    asked.set(id, end); w.postMessage({ type: 'get', id, kind, asks });
  });
}
function put(kind, ask, answer) { if (w) try { w.postMessage({ type: 'put', kind, ask, answer }); } catch (_) { /* not kept */ } }
root.PartStore = { BUILD, start, get, put, yield: () => { if (w) w.postMessage({ type: 'yield' }); }, get on() { return !!w; } };

// ---------------------------------------------------------------- in the worker
function inWorker() {
  // data: name -> {bytes, sum}; about: name -> {base, at: when it was last used, size}. Both change together or not at all, also with several tabs
  const DAY = 864e5, te = new TextEncoder(), td = new TextDecoder(), now = () => Date.now();
  let o = null, db = null, base = {}, ready = null, room = 0, closed = false, used = new Set(), waiting = [], heavy = 0, timer = 0, writing = false, checked = {};
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), sha = async b => hex(await crypto.subtle.digest('SHA-256', typeof b === 'string' ? te.encode(b) : b));
  const done = r => new Promise((yes, no) => { r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error); }), over = t => new Promise((yes, no) => { t.oncomplete = () => yes(); t.onabort = t.onerror = () => no(t.error || new Error('stopped')); });
  const change = () => { try { return db.transaction(['data', 'about'], 'readwrite', { durability: 'relaxed' }); } catch (e) { if (e.name !== 'TypeError') throw e; return db.transaction(['data', 'about'], 'readwrite'); } };
  const off = () => { closed = true; waiting = []; if (db) db.close(); db = null; self.postMessage({ type: 'off' }); };
  async function open() {
    const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => { r.result.createObjectStore('data'); r.result.createObjectStore('about'); };
    db = await done(r); db.onversionchange = off; db.onclose = off;
    const same = JSON.stringify(Object.entries(o.engine).filter(([f]) => !/^(view)?worker\.js$/.test(f)).sort()), files = JSON.stringify(Object.entries(o.files).sort());
    const of = (kind, code, text) => { if (!o.engine[code]) throw new Error('no hash of ' + code); return sha(JSON.stringify([FORMAT, kind, same, o.engine[code], text])); };
    [base.view, base.print] = await Promise.all([of('view', 'viewworker.js', o.view), of('print', 'worker.js', files)]);
    delete o.view; delete o.files; setTimeout(() => tidy().catch(() => {}), 8000);
  }
  const name = (kind, ask) => sha(base[kind] + JSON.stringify(ask));

  // an answer with its number arrays: its length, a line of JSON, then the arrays one after the other
  const TYPES = { Float32Array, Uint32Array, Uint16Array, Int16Array, Uint8Array }, up = x => Math.ceil(x / 8) * 8;
  function pack(m) {
    const parts = []; let at = 0; const head = te.encode(JSON.stringify(m, (_, v) => { if (!ArrayBuffer.isView(v)) return v; const x = { array: v.constructor.name, at, n: v.length }; if (!TYPES[x.array]) throw new Error('not for keeping'); parts.push([at, v]); at = up(at + v.byteLength); return x; }));
    const h = up(head.length + 4), out = new Uint8Array(h + at); new DataView(out.buffer).setUint32(0, head.length); out.set(head, 4); for (const [x, v] of parts) out.set(new Uint8Array(v.buffer, v.byteOffset, v.byteLength), h + x); return out;
  }
  function unpack(u, move) {
    const n = new DataView(u.buffer, u.byteOffset).getUint32(0), h = up(n + 4);
    return JSON.parse(td.decode(u.subarray(4, 4 + n)), (_, v) => { if (!v || !v.array) return v; const C = TYPES[v.array], from = u.byteOffset + h + v.at, a = new C(u.buffer.slice(from, from + v.n * C.BYTES_PER_ELEMENT)); if (a.length !== v.n) throw new Error('too short'); move.push(a.buffer); return a; });
  }
  const through = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
  const small = async u => { if (typeof CompressionStream === 'undefined') return [0, u]; try { return [1, await through(u, new CompressionStream('deflate-raw'))]; } catch (_) { return [0, u]; } };
  const sum = (id, z, bytes) => { const h = te.encode(id + z), u = new Uint8Array(h.length + bytes.length); u.set(h); u.set(bytes, h.length); return sha(u); };

  async function read(id, move) {
    const e = await done(db.transaction('data').objectStore('data').get(id)); if (e === undefined) return null;
    try {
      const b = new Uint8Array(e.bytes); if (await sum(id, e.z, b) !== e.sum) throw new Error('damaged');
      const mine = [], a = unpack(e.z ? await through(b, new DecompressionStream('deflate-raw')) : b, mine); move.push(...mine); used.add(id); return a;
    } catch (_) { const t = change(); t.objectStore('data').delete(id); t.objectStore('about').delete(id); await over(t).catch(() => {}); return null; }
  }
  async function get(m) {
    const move = []; let list = m.asks.map(() => null);
    // (what still waits to be written is there too, as it came)
    const soon = new Map([...waiting, ...(at ? [at] : [])].filter(x => x.kind === m.kind).map(x => [JSON.stringify(x.ask), x.answer]));
    try { await ready; list = await Promise.all(m.asks.map(async a => { const x = soon.size && soon.get(JSON.stringify(a)); if (x) return x; try { return db ? await read(await name(m.kind, a), move) : null; } catch (_) { return null; } })); } catch (_) { /* nothing is kept here */ }
    self.postMessage({ type: 'got', id: m.id, list }, move);
  }

  // the files that built it are the ones the hashes are of. force-cache: the very copy the page has loaded, not a newer one
  const true_ = kind => checked[kind] = checked[kind] || (async () => {
    const own = kind === 'view' ? 'viewworker.js' : 'worker.js', other = kind === 'view' ? 'worker.js' : 'viewworker.js';
    for (const [f, h] of Object.entries(o.engine)) if (f !== other) { const r = await fetch(new URL(f === own ? o.code[f] : f, o.page), { cache: 'force-cache' }); if (!r.ok || await sha(await r.arrayBuffer()) !== h) return false; }
    return true;
  })();
  async function write({ kind, ask, answer }) {
    let ok = false; try { ok = await true_(kind); } catch (_) { checked[kind] = null; } if (!ok || !db) return;
    const id = await name(kind, ask), [z, bytes] = await small(pack(answer)), s = await sum(id, z, bytes); if (!room) await tidy(); if (!db || bytes.length > room / 4) return;
    const save = () => { const t = change(); t.objectStore('data').put({ z, bytes: bytes.buffer.byteLength === bytes.length ? bytes.buffer : bytes.slice().buffer, sum: s }, id); t.objectStore('about').put({ base: base[kind], at: now(), size: bytes.length }, id); return over(t); };
    try { await save(); } catch (_) { try { await tidy(0.5); await save(); } catch (_) { off(); return; } }      // (full: the older half goes. If that does not help, the store is left alone)
    left -= bytes.length; if (left < 0) await tidy();
  }
  // room for at most what this device gets, and never more than a tenth of what the browser says is free. What goes first: parts of another model or engine, then what was not used for the longest time
  let left = 0;
  async function tidy(to = 1) {
    if (!db) return; let free = Infinity; try { const e = await navigator.storage.estimate(); free = Math.max(0, e.quota - e.usage); } catch (_) { /* it does not say */ }
    const t = change(), about = t.objectStore('about'), data = t.objectStore('data'), end = over(t), [ids, list] = await Promise.all([done(about.getAllKeys()), done(about.getAll())]);
    for (const id of used) { const i = ids.indexOf(id); if (i >= 0) { list[i].at = now(); about.put(list[i], id); } } used.clear();
    const mine = new Set(Object.values(base)), all = ids.map((id, i) => ({ id, ...list[i], mine: mine.has(list[i].base) })).sort((a, b) => b.mine - a.mine || b.at - a.at), have = all.reduce((a, e) => a + e.size, 0);
    room = Math.min(o.most, have + free / 10); const most = have > room || to < 1 ? Math.min(room * 0.85, to < 1 ? have * to : Infinity) : room; let s = 0;
    for (const e of all) { s += e.size; if (s > most || !(e.size >= 0) || now() - e.at > (e.mine ? 60 : 1) * DAY) { s -= e.size || 0; about.delete(e.id); data.delete(e.id); } }
    left = room - s; await end;
  }
  // it writes when nothing was asked for a while; when much is waiting, at once
  function plan() { clearTimeout(timer); if (!writing && waiting.length) timer = setTimeout(work, heavy > o.soon ? 0 : 1000); else if (!waiting.length && used.size) timer = setTimeout(() => tidy().catch(() => {}), 5000); }
  async function work() {
    if (writing || closed) return; writing = true;
    try { await ready; const m = at = waiting.shift(); if (m && db) { heavy -= m.size; await write(m); } } catch (_) { /* not kept */ }
    at = null; writing = false; if (!waiting.length) heavy = 0; if (waiting.length && (last < now() - 900 || heavy > o.soon)) work(); else plan();
  }
  let last = 0, at = null; const weight = v => ArrayBuffer.isView(v) ? v.byteLength : v && typeof v === 'object' ? Object.values(v).reduce((a, x) => a + weight(x), 0) : 0;
  self.onmessage = async ({ data: m }) => {
    if (closed) { if (m.type === 'get') self.postMessage({ type: 'got', id: m.id, list: null }); return; } last = now();
    if (m.type === 'start') { o = m; ready = open(); ready.catch(off); }
    else if (m.type === 'get') { await get(m); plan(); }
    else if (m.type === 'put') { m.size = weight(m.answer); heavy += m.size; waiting.push(m); plan(); }
    else if (m.type === 'yield') { waiting = []; try { await ready; const t = change(); t.objectStore('data').clear(); t.objectStore('about').clear(); await over(t); } catch (_) { /* there was nothing */ } off(); }
  };
}
})(self);
