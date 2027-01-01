// The live 3D picture: which units a design needs (units.js), which of them are there already, and the workers (viewworker.js) that build the rest.
//   Render.load({module, bytes, model, fonts, params, lit})   starts the workers
//   Render.quick(settings, ready) a picture at once, without OpenSCAD: units built before, and others stretched to size (stretch.js); null if a unit has nothing to start from.
//                                 ready: only units built before, so the picture is the exact one
//   Render.recall(settings)       fetches what this device has kept of it from earlier (partstore.js); a promise of whether that was anything
//   Render.exact(settings)        a promise of the picture from OpenSCAD; rejects with .log, or with 'cancelled' when a newer one is asked for
//   Render.likely([settings])     designs the user may want next: built ahead while nothing else is to do
//   Render.library(text, built)   units built beforehand (prebuild.mjs)
//   Render.store(url, built)      the big store of them: taken in small helpings while it still loads, so that the page stays quick. A phone keeps less, so it stops loading when it has enough
//   Render.Pieces                 puts a picture into the three.js scene and changes only what differs
// A picture: {pieces: [{id, hex, mesh, at, turn}], box: [min, max], exact, triangles, ms, built, log}. hex: the model's color tag (paint.js: ofHex).
(function (root) {
'use strict';
const TOUCH = navigator.maxTouchPoints > 1 && matchMedia('(pointer: coarse)').matches, PHONE = TOUCH && Math.min(screen.width, screen.height) < 600;
const WORKERS = PHONE ? 2 : TOUCH ? 4 : Math.max(2, Math.min(10, (navigator.hardwareConcurrency || 4) - 2));
const AHEAD = PHONE ? 0 : TOUCH ? 1 : Math.max(1, WORKERS - 3);           // this many of them may build ahead
const KEEP = (PHONE ? 25 : TOUCH ? 60 : 250) * 1e6;           // bytes of finished units
const MOST = (PHONE ? 90 : TOUCH ? 110 : 160) * 1e6;         // bytes one worker's engine may grow to before a new one takes its place
const BUILD = PartStore.BUILD;
// the slowest first, so that the workers finish together
const COST = { drawer_floor: 9, slider_left: 10, slider_right: 10, cabinet_top: 8, cabinet_side_left: 7, cabinet_side_right: 7, cabinet_bottom: 6, carry_handle: 6, cabinet_back: 5, top_bar_left: 4, top_bar_right: 4, lock: 5, floor_base: 5 };
let U = null, base = null, pool = [], queue = [], building = new Map(), current = null, checked = new Map(), sleeping = false;
const units = new Map();         // key -> {unit, set, slot, bodies, bytes}, the least recently used first

// ---------------------------------------------------------------- finished units
function keep(key, e) {
  units.delete(key); units.set(key, e);
  let sum = 0; for (const x of units.values()) sum += x.bytes;
  if (sum > KEEP) for (const [k, x] of units) { if (x.shown || x.held) continue; units.delete(k); drop(x); if ((sum -= x.bytes) < KEEP * 0.8) break; }
}
function entry({ unit, set, slot, cover }, bodies) {
  let bytes = 0;
  for (const b of bodies) {
    const p = b.position, n = [Infinity, Infinity, Infinity], x = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < p.length; i += 3) for (let d = 0; d < 3; d++) { const v = p[i + d]; if (v < n[d]) n[d] = v; if (v > x[d]) x[d] = v; }
    b.box = [n, x]; bytes += p.byteLength + b.normal.byteLength + b.index.byteLength;
  }
  return { unit, set, slot, cover, bodies, bytes };
}
function drop(e) { for (const b of e.bodies) if (b.geo) { b.geo.dispose(); b.geo = null; } }
function find(key) { const e = units.get(key); if (e) { units.delete(key); units.set(key, e); } return e; }

// ---------------------------------------------------------------- workers
function worker() {
  const s = { w: new Worker('viewworker.js?b=' + BUILD, { type: 'module' }), job: null };
  const end = f => { const j = s.job; s.job = null; if (j) f(j); feed(); };
  s.w.onmessage = ({ data: m }) => { if (m.type !== 'ready') end(j => m.type === 'error' ? j.reject(Object.assign(new Error(m.message), { log: m.log })) : j.resolve(m)); };
  s.w.onerror = e => { s.w.terminate(); pool = pool.filter(x => x !== s); end(j => j.reject(new Error('the render worker failed: ' + (e.message || 'unknown error')))); };
  const msg = { type: 'init', model: base.model, cover: base.cover, fonts: base.fonts, most: MOST };
  // Safari may refuse to hand a compiled module to a worker: then the worker compiles the bytes
  try { s.w.postMessage({ ...msg, module: base.module }); } catch (_) { s.w.postMessage({ ...msg, bytes: base.bytes }); }
  pool.push(s);
  return s;
}
function feed() {
  while (queue.length && base) {
    queue.sort((a, b) => a.ahead - b.ahead || b.cost - a.cost);
    const j = queue[0];
    if (sleeping && (TOUCH || j.ahead)) return;
    if (j.ahead && pool.filter(s => s.job && s.job.ahead).length >= AHEAD) return;
    const s = pool.find(x => !x.job) || (pool.length < WORKERS ? worker() : null);
    if (!s) return;
    queue.shift(); s.job = j; j.running = true;
    s.w.postMessage(j.msg);
  }
}
function send(msg, cost, ahead) {
  const j = { msg, cost, ahead: ahead ? 1 : 0 };
  j.done = new Promise((resolve, reject) => { j.resolve = resolve; j.reject = reject; });
  j.done.catch(() => {});
  queue.push(j);
  return j;
}
// a unit's mesh: from the ones that are there, being built, or a new job
function unit(p, ahead) {
  const have = find(p.key);
  if (have) return { done: Promise.resolve(have), have };
  let j = building.get(p.key);
  if (j) { if (!ahead) j.ahead = 0; return j; }
  j = send({ type: 'unit', id: 1, unit: p.unit, drawer: p.slot, set: p.set, ...(p.cover ? { cover: true } : {}) }, COST[p.unit] || 1, ahead);
  building.set(p.key, j);
  const raw = j.done;
  j.done = raw.then(m => { building.delete(p.key); const e = entry(p, m.bodies); keep(p.key, e); return e; }, e => { building.delete(p.key); throw e; });
  j.done.catch(() => {});
  return j;
}
// waiting jobs that the present picture does not need go; running ones finish and are kept
function clear(needed) {
  queue = queue.filter(j => {
    if (needed && [...needed].some(k => building.get(k) === j)) return true;
    for (const [k, b] of building) if (b === j) building.delete(k);
    if (j.ck) checked.delete(j.ck);      // (asked again for the same settings right away: that one checks for itself)
    j.reject(new Error('cancelled'));
    return false;
  });
}

// ---------------------------------------------------------------- units kept from earlier visits
const ASK = p => ({ unit: p.unit, slot: p.slot, set: p.set, ...(p.cover ? { cover: true } : {}) });
async function recall(settings, part) {      // part: only these of its units, and no checks
  if (!U || !PartStore.on) return false;
  const plan = part || U.plan(settings), list = [...new Map(plan.units.map(p => [p.key, p])).values()].filter(p => !units.has(p.key) && !building.has(p.key)), all = U.all(settings), ck = JSON.stringify(all), asks = list.map(ASK);
  if (!part && !checked.has(ck)) asks.push({ check: all });
  const got = await PartStore.get('view', asks); let some = false;
  list.forEach((p, i) => { if (got[i] && !units.has(p.key)) { const e = entry(p, got[i].bodies); e.kept = some = true; keep(p.key, e); } });
  const c = got[list.length]; if (c && !checked.has(ck)) checked.set(ck, Promise.resolve({ log: c.log, kept: true }));
  return some;
}
// what the engine built for a picture is kept when the page has nothing else to do. Not what was built ahead, nor what came with the page
let toKeep = [], keeping = 0;
function keepLater(e) { if (e.kept || !PartStore.on) return; e.kept = true; toKeep.push(e); clearTimeout(keeping); keeping = setTimeout(keepNow, 1500); }
function keepNow(all) {
  clearTimeout(keeping); if (!toKeep.length) return;
  if (all !== true && (current || queue.length || sleeping)) { keeping = setTimeout(keepNow, 1500); return; }
  do { const e = toKeep.shift(); if (e.check) PartStore.put('view', { check: e.check }, { log: e.log }); else PartStore.put('view', ASK(e), { bodies: e.bodies.map(({ i, position, normal, index }) => ({ i, position, normal, index })) }); } while (all === true && toKeep.length);
  if (toKeep.length) keeping = setTimeout(keepNow, 60);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) keepNow(true); });

// ---------------------------------------------------------------- pictures
function compose(plan, entries, exact) {
  const pieces = [], min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  let triangles = 0;
  plan.units.forEach((p, n) => {
    for (const mesh of entries[n].bodies) {
      pieces.push({ id: `${p.unit} ${p.drawer} ${mesh.i}${p.bin === undefined ? '' : ' ' + p.bin}`, hex: Units.tag(p.unit, mesh.i, p.drawer, plan.s, p), mesh, at: p.at, turn: p.turn });
      triangles += mesh.index.length / 3;
      const c = Math.round(Math.cos(p.turn * Math.PI / 180) * 1e9) / 1e9, s = Math.round(Math.sin(p.turn * Math.PI / 180) * 1e9) / 1e9, [n0, x0] = mesh.box;
      for (const x of [n0[0], x0[0]]) for (const y of [n0[1], x0[1]]) for (const z of [n0[2], x0[2]]) {
        const q = [x + p.at[0], y * c - z * s + p.at[1], y * s + z * c + p.at[2]];
        for (let d = 0; d < 3; d++) { if (q[d] < min[d]) min[d] = q[d]; if (q[d] > max[d]) max[d] = q[d]; }
      }
    }
  });
  return { pieces, box: [min, max], triangles, exact, units: entries };
}
function quick(settings, ready) {
  if (!U) return null;
  const t = performance.now(), plan = U.plan(settings), made = new Map();
  if (settings.back_code !== 'link' && !settings.back_code_rows) { const n = plan.units.length; plan.units = plan.units.filter(p => p.unit !== 'back_code' || find(p.key)); if (plan.units.length < n && !ready) return null; }      // (the code on the back follows: app.js, waits)
  let exact = true;
  const entries = plan.units.map(p => {
    const e = find(p.key) || made.get(p.key); if (e) { if (e.guess) exact = false; return e; }
    if (ready) return null;
    const g = root.Stretch ? root.Stretch.make(p, plan, units, U) : null;
    if (g) { const q = entry(p, g); q.guess = true; exact = false; made.set(p.key, q); return q; }
    return null;
  });
  if (entries.some(e => !e)) return null;
  seen = plan.s; return Object.assign(compose(plan, entries, exact), { ms: performance.now() - t, log: [], built: 0 });
}
// soon(picture): all but the code on the back is there. The code is new with every change, and nobody should wait for what stands behind the cabinet
async function exact(settings, soon) {
  if (current) { current.over = true; current = null; }
  const me = current = {}, t = performance.now(), plan = U.plan(settings), needed = new Set(plan.units.map(p => p.key)), all = U.all(settings), ck = JSON.stringify(all);
  clear(needed);
  await recall(settings);
  if (me.over) throw new Error('cancelled');
  let built = 0;
  // the model's own checks: they say whether the settings go together
  let check = checked.get(ck);
  if (!check) {
    const j = send({ type: 'check', id: 1, set: all }, 99, false); j.ck = ck;
    check = j.done.then(m => ({ log: m.log }), e => { if (e.log) return { error: e }; checked.delete(ck); throw e; });
    check.catch(() => {});
    checked.set(ck, check); if (checked.size > 500) checked.delete(checked.keys().next().value);
  }
  const jobs = plan.units.map(p => { if (!units.has(p.key) && !building.has(p.key)) built++; return unit(p, false).done; });
  feed();
  const rest = Promise.all(jobs); rest.catch(() => {});
  const at = plan.units.findIndex(p => p.unit === 'back_code'); let end = false;
  if (soon && at >= 0 && !units.has(plan.units[at].key)) { const less = { ...plan, units: plan.units.filter((_, i) => i !== at) }; Promise.all([check, ...jobs.filter((_, i) => i !== at)]).then(([c, ...l]) => { if (!end && !me.over && !c.error) soon(Object.assign(compose(less, l, false), { ms: performance.now() - t, log: c.log, built })); }, () => {}); }
  const c = await check;
  if (me.over) throw new Error('cancelled');
  if (c.error) { current = null; clear(null); throw c.error; }
  const list = await rest; end = true;
  if (me.over) throw new Error('cancelled');
  current = null;
  for (const e of new Set(list)) keepLater(e); if (!c.kept) { c.kept = true; keepLater({ check: all, log: c.log }); }
  seen = plan.s; return Object.assign(compose(plan, list, true), { ms: performance.now() - t, log: c.log, built });
}
// What one sees of a closed cabinet from outside, for pictures of several (arrange.js): fewer pieces, and nothing here ends the work on another picture
const HIDDEN = /^(slider|drawer_side|drawer_back|drawer_cover|ch_dowel|bin$)/;
async function outside(settings) {
  const plan = U.plan({ ...settings, drawer_open: 0 });
  if (!plan.s.only_bins) plan.units = plan.units.filter(p => !HIDDEN.test(p.unit) && !(p.unit === 'drawer_floor' && plan.s.drawers[p.drawer].type !== 'thin' && plan.s.drawers[p.drawer].made !== 'one_piece'));
  await recall(settings, plan);
  const jobs = plan.units.map(p => unit(p, false).done); feed();
  const list = await Promise.all(jobs); for (const e of new Set(list)) keepLater(e);
  return compose(plan, list, true);
}
// units that a picture outside of Pieces shows: they are kept. one: may be asked for the geometry of a body
let holding = new Set();
function hold(entries) { const now = new Set(entries); for (const e of holding) if (!now.has(e)) e.held = false; for (const e of now) e.held = true; holding = now; }
let ahead = 0, low = false;      // low: running on a battery that is getting empty
if (navigator.getBattery) navigator.getBattery().then(b => { const f = () => { low = !b.charging && b.level < 0.3; }; f(); b.onchargingchange = b.onlevelchange = f; }).catch(() => {});
function likely(list) {
  clearTimeout(ahead);
  if (!AHEAD || !base || low) return;
  ahead = setTimeout(() => {
    if (current || sleeping || document.hidden) return;
    // (one after the other: working out what a design needs takes some ms, and nobody should feel it)
    const me = ahead, next = i => {
      if (me !== ahead || current || sleeping || i >= list.length) return;
      try { const s = typeof list[i] === 'function' ? list[i]() : list[i]; for (const p of U.plan(s).units) if (!units.has(p.key) && !building.has(p.key)) unit(p, true); } catch (_) { /* not a design */ }
      feed(); setTimeout(next, 0, i + 1);
    }; next(0);
  }, TOUCH ? 700 : 60);
}
// text of units.json; built: which model the page has. Read in a worker of its own, which needs no engine for it
function library(text, built) {
  return new Promise((resolve, reject) => {
    const w = new Worker('viewworker.js?b=' + BUILD, { type: 'module' });
    w.onerror = e => { w.terminate(); reject(new Error(e.message)); };
    w.onmessage = ({ data: m }) => {
      w.terminate();
      if (m.type === 'error') { reject(new Error(m.message)); return; }
      if (m.built === built) for (const u of m.units) { const key = `${u.unit} ${u.slot} ${JSON.stringify(u.set)}`; if (!units.has(key)) { const e = entry(u, u.bodies); e.kept = true; keep(key, e); } }
      resolve(m.built === built);
    };
    w.postMessage({ type: 'library', id: 1, text });
  });
}
const FEW = 10, ENOUGH = TOUCH ? KEEP * 0.75 : Infinity, pause = ms => new Promise(r => setTimeout(r, ms)), START = '{"unit":';
async function store(url, built) {
  const r = await fetch(url); if (!r.ok || !r.body) return; const from = r.body.getReader(), words = new TextDecoder(), full = () => { let n = 0; for (const e of units.values()) n += e.bytes; return n > ENOUGH; };
  let text = '', head = '', L = [], over = false;
  const helping = async () => { for (let i = 0; TOUCH && (current || sleeping) && i < 60; i++) await pause(500); if (full()) return false; const l = L.splice(0, FEW); return !l.length || await library(`${head}${l.join(',')}]}`, built) && !full(); };      // (what is being built for the picture goes first)
  try {
    while (!over || L.length) {
      if (!over && L.length < FEW) {
        const c = await from.read(); over = c.done; text += c.value ? words.decode(c.value, { stream: true }) : '';
        if (!head) { const i = text.indexOf('"units":['); if (i < 0) continue; head = text.slice(0, i + 9); text = text.slice(i + 9); }
        // (a unit is whole when the next one begins, or the file has ended)
        for (let i; (i = text.indexOf(START, 1)) > 0;) { L.push(text.slice(0, i).replace(/,\s*$/, '')); text = text.slice(i); }
        if (over && text.startsWith(START)) L.push(text.slice(0, text.lastIndexOf(']}'))); if (!over || !L.length) continue;
      }
      if (!await helping()) return; await pause(TOUCH ? 30 : 0);
    }
  } finally { from.cancel().catch(() => {}); }
}
function load(o) { base = o; for (let i = pool.length; i < WORKERS; i++) worker(); feed(); }
function setup(params, lit) { U = Units(params, lit); }
// while parts are built for printing: nothing is built ahead, and a touch device gives the memory of its idle workers back and lets the picture wait
function rest(on) {
  sleeping = on;
  if (on) { clearTimeout(ahead); clear(null); if (TOUCH) { for (const s of pool) if (!s.job) s.w.terminate(); pool = pool.filter(s => s.job); } } else feed();
}

// ---------------------------------------------------------------- three.js
function geometry(b) {
  if (b.geo) return b.geo;
  const g = b.geo = new root.THREE.BufferGeometry();
  g.setAttribute('position', new root.THREE.BufferAttribute(b.position, 3));
  g.setAttribute('normal', new root.THREE.InterleavedBufferAttribute(new root.THREE.InterleavedBuffer(b.normal, 4), 3, 0, true));
  g.setIndex(new root.THREE.BufferAttribute(b.index, 1));
  const [n, x] = b.box;
  g.boundingBox = new root.THREE.Box3(new root.THREE.Vector3(...n), new root.THREE.Vector3(...x));
  g.boundingSphere = g.boundingBox.getBoundingSphere(new root.THREE.Sphere());
  return g;
}
// model: the group to fill; material(hex): the material of a piece
function Pieces(model, material) {
  const by = new Map(), T = root.THREE;
  let shown = [];
  return {
    get meshes() { return [...by.values()]; },
    show(pic) {
      const seen = new Set();
      for (const p of pic.pieces) {
        seen.add(p.id);
        let m = by.get(p.id);
        if (!m) { m = new T.Mesh(geometry(p.mesh), material(p.hex)); m.castShadow = m.receiveShadow = true; m.userData.hex = p.hex; m.userData.id = p.id; by.set(p.id, m); model.add(m); }
        else {
          m.geometry = geometry(p.mesh);
          if (m.userData.hex !== p.hex) { m.material.dispose(); m.material = material(p.hex); m.userData.hex = p.hex; }
        }
        m.position.set(...p.at); m.rotation.x = p.turn * Math.PI / 180;
      }
      for (const [id, m] of by) if (!seen.has(id)) { model.remove(m); m.material.dispose(); by.delete(id); }
      const now = new Set(pic.units);
      for (const e of shown) if (!now.has(e)) { e.shown = false; if (e.guess && !e.held) drop(e); }
      for (const e of now) e.shown = true;
      shown = [...now];
      // buffers on the graphics card: only for units on screen and those seen lately
      let n = 0; for (const e of [...units.values()].reverse()) if (!e.shown && !e.held && e.bodies.some(b => b.geo) && ++n > 120) drop(e);
    },
  };
}
// where the pieces of drawer k's sliding cover stand when it is so far open (0 .. 1), in that drawer's frame
let seen = null;      // the design of the last picture
function poses(k, open) { const s = seen, d = s && s.drawers[k]; return d && d.cover ? U.coverPoses(s, d, open) : null; }
root.Render = { compose, poses, entry, get U() { return U; }, setup, load, quick, recall, exact, outside, hold, geometry, likely, library, store, rest, Pieces, get units() { return units; }, get stats() { return { units: units.size, bytes: [...units.values()].reduce((a, e) => a + e.bytes, 0), workers: pool.length, waiting: queue.length }; } };
})(self);
