// Pictures of the plates of a print plan, and of the cabinets with the parts of a plate lit up (printroom.js). The same shapes that go into the print files, made once (PrintPlan.kit.meshes).
//   PlatePics.thumb(plate, bed) -> promise of an address of a small picture from above, or '' when a part is not in the design any more
//   const v = PlatePics.view(canvas)    a picture that turns with a finger or the mouse
//     await v.plate(plate, bed)         v.world(state)   state(cabinet number, id of a piece) -> 'on' | 'lit' | 'ghost' | 'none'; open: { ci, k }
//     v.light(set of item numbers)      v.spots() -> [{ i, x, y, box: [x0, y0, x1, y1] }] where each part is in the picture (0..1)
//     v.at(x, y) -> number of the part there, or for the cabinets { ci, id }; v.draw(); v.on = () => {} after every new picture
//   PlatePics.cabinets() -> promise of [{ place: "<cabinet>#1", pieces: [ids], box: id => size }]
// One WebGL context for all of them: it draws, and the picture is copied. A phone has room for few contexts.
'use strict';
{
const T = window.THREE, G = window.gfd, K = PrintPlan.kit, wait = ms => new Promise(r => setTimeout(r, ms));
let R = null, env = null; const views = new Set(), mats = new Map(), geos = new WeakMap(), edges = new WeakMap();
function renderer() {
  if (R) return R; R = new T.WebGLRenderer({ antialias: true, alpha: true }); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setPixelRatio(1);
  const room = () => { const p = new T.PMREMGenerator(R); env = p.fromScene(new T.RoomEnvironment(), 0.04).texture; p.dispose(); }; room(); R.domElement.addEventListener('webglcontextrestored', () => { room(); thumbs.clear(); for (const f of views) f(); }); return R;      // (given back after it was taken away: app.js)
}
const paint = (code, low) => { const k = code + (low ? '-' : ''); if (!mats.has(k)) { const f = Filaments.get(code); mats.set(k, new T.MeshPhysicalMaterial({ color: new T.Color(f.hex).convertSRGBToLinear(), ...G.finish(f.finish), envMapIntensity: 0.6, flatShading: true, ...(low ? { transparent: true, opacity: 0.28 } : {}) })); } return mats.get(k); };
const geo = m => { let g = geos.get(m); if (!g) { g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(m.V, 3)); g.setIndex(new T.BufferAttribute(m.T, 1)); g.computeBoundingBox(); geos.set(m, g); } return g; };
function scene() { renderer(); const s = new T.Scene(), k = new T.DirectionalLight(0xffffff, 0.75); s.environment = env; k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.6; s.add(k, k.target, new T.HemisphereLight(0xffffff, 0x9a948a, 0.1)); s.userData.key = k; return s; }
function light(s, lo, hi) {
  const k = s.userData.key, c = new T.Vector3((lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2, -(lo[1] + hi[1]) / 2), r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, h = k.shadow.camera;
  k.target.position.copy(c); k.position.copy(c).add(new T.Vector3(-0.55, 1.25, 0.9).multiplyScalar(r * 2.2)); h.left = h.bottom = -r * 1.15; h.right = h.top = r * 1.15; h.near = 1; h.far = r * 7; h.updateProjectionMatrix();
}
// a camera from this side that has the whole box in the picture
function camera(w, h, lo, hi, dir, pad = 0.94, all) {      // all: the corners of every single thing, for a picture that is as big as it can be and in the middle
  const cam = new T.PerspectiveCamera(26, w / h, 1, 20000), off = new T.Vector3((lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2, -(lo[1] + hi[1]) / 2), P = []; for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) P.push(new T.Vector3(x, z, -y)); if (all) P.splice(0, 8, ...all);
  let d = 3000; for (let n = 0; n < 24; n++) {
    cam.position.copy(off).addScaledVector(dir, d); cam.lookAt(off); cam.updateMatrixWorld(); const a = [9, 9, -9, -9]; for (const p of P) { const q = p.clone().project(cam); a[0] = Math.min(a[0], q.x); a[1] = Math.min(a[1], q.y); a[2] = Math.max(a[2], q.x); a[3] = Math.max(a[3], q.y); }
    const t = Math.tan(13 * Math.PI / 180) * d; off.addScaledVector(new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), (a[0] + a[2]) / 2 * t * cam.aspect).addScaledVector(new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), (a[1] + a[3]) / 2 * t); d *= Math.max((a[2] - a[0]) / 2, (a[3] - a[1]) / 2) / pad;
  }
  cam.position.copy(off).addScaledVector(dir, d); cam.near = d / 50; cam.far = d * 6; cam.lookAt(off); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam;
}

// ---------------------------------------------------------------- the shapes. Those that did not stay in memory are made again
const parts = () => StepPlan.kit.parts(); let line = Promise.resolve();
const meshOf = id => { const p = parts().get(id); if (!p) return Promise.resolve(null); const k = StepPlan.kit.keyOf(p.from.c, p.from.e), had = K.meshes.get(k); if (had) return Promise.resolve(had);
  return line = line.catch(() => {}).then(async () => { const now = K.meshes.get(k); if (now) return now; const m = (await G.makeParts([StepPlan.kit.entry(p.from.c, p.from.e)], {}, () => {}, () => false, p.from.c.st)).meshes[0]; K.stow(k, m); return m; }); };
async function bedScene(pl, bed) {
  const B = Fit.BEDS[bed], W = B.w, D = B.d, all = parts(), M = []; for (const it of pl.items) { const m = await meshOf(it.id).catch(() => null); if (!m) return null; M.push(m); }
  const s = scene(), g = new T.Group(), items = []; g.rotation.x = -Math.PI / 2; s.add(g); let hi = 30;
  const top = new T.MeshBasicMaterial({ color: new T.Color('#d5d1c7').convertSRGBToLinear() }), rim = new T.MeshBasicMaterial({ color: new T.Color('#a7a298').convertSRGBToLinear() }), slab = new T.Mesh(new T.BoxGeometry(W + 8, D + 8, 5), [rim, rim, rim, rim, top, rim]); slab.position.set(W / 2, D / 2, -2.6); g.add(slab);
  const sh = new T.Mesh(new T.PlaneGeometry(W, D), new T.ShadowMaterial({ opacity: 0.32 })); sh.position.set(W / 2, D / 2, 0.02); sh.receiveShadow = true; g.add(sh);
  const L = [], nx = Math.max(1, Math.round(W / 42)), ny = Math.max(1, Math.round(D / 42)); for (let i = 0; i <= nx; i++) L.push(i * W / nx, 0, 0.05, i * W / nx, D, 0.05); for (let i = 0; i <= ny; i++) L.push(0, i * D / ny, 0.05, W, i * D / ny, 0.05);
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(L, 3)); g.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x8a867c, transparent: true, opacity: 0.5 })));
  pl.items.forEach((it, i) => {
    const p = all.get(it.id), m = M[i], o = new T.Group(), add = (x, code) => { const q = new T.Mesh(geo(x), paint(code)); q.castShadow = q.receiveShadow = true; q.userData = { i, code }; o.add(q); }; add(m, p.body); (m.subs || []).forEach((x, n) => add(x, (p.subs[n] || p.subs[0]).fil));
    const b = new T.Box3().setFromObject(o), piv = new T.Group(); o.position.set(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -b.min.z); piv.add(o); piv.rotation.z = it.rot * Math.PI / 180; piv.position.set(it.x, it.y, 0.1); g.add(piv); hi = Math.max(hi, b.max.z - b.min.z); items.push(piv);
  });
  s.updateMatrixWorld(true); light(s, [0, 0, 0], [W, D, hi]); return { s, items, W, D, hi, lo: [-4, -4, -6], up: [W + 4, D + 4, Math.min(hi, 70)] };
}
const drop = o => { if (o) o.s.traverse(n => { if (!(n.isMesh || n.isLineSegments) || n.userData.keep) return; n.geometry.dispose(); if (n.userData.i === undefined) [].concat(n.material).forEach(m => m.dispose()); }); };      // (the shape itself stays: only its room on the graphics card is given back)

// ---------------------------------------------------------------- small pictures, one after the other
const thumbs = new Map(); let shots = Promise.resolve();
const signOf = (pl, bed) => bed + pl.items.map(i => `${i.id}@${Math.round(i.x)},${Math.round(i.y)},${i.rot}`).join();
function thumb(pl, bed) {
  const k = signOf(pl, bed); if (thumbs.has(k)) return thumbs.get(k);
  const p = shots = shots.catch(() => {}).then(async () => {
    const o = await bedScene(pl, bed); if (!o) { thumbs.delete(k); return ''; } const c = new T.OrthographicCamera(-o.W / 2 - 4, o.W / 2 + 4, o.D / 2 + 4, -o.D / 2 - 4, 1, 2000), w = 300, h = Math.round(w * (o.D + 8) / (o.W + 8)); c.position.set(o.W / 2, 900, -o.D / 2); c.up.set(0, 0, -1); c.lookAt(o.W / 2, 0, -o.D / 2);
    R.setSize(w, h, false); R.setClearColor(0, 0); R.render(o.s, c); const b = await new Promise(r => R.domElement.toBlob(r, 'image/webp', 0.86)); drop(o); await wait(0); return b ? URL.createObjectURL(b) : '';
  });
  thumbs.set(k, p); if (thumbs.size > 160) { const [a, q] = thumbs.entries().next().value; thumbs.delete(a); q.then(u => u && setTimeout(() => URL.revokeObjectURL(u), 5000)); } return p;
}

// ---------------------------------------------------------------- all cabinets
let world = null, wsign = '';
async function cabinets() {
  const C = StepPlan.kit.cabinets(), sign = JSON.stringify([C.map(c => [c.id, c.places, G.settingsOf(c.st), c.floor]), Project.board().place]); if (world && sign === wsign) return world; const out = [], b = Project.board();
  for (const c of C) for (const place of c.places) {
    const id = place.replace(/#\d+$/, ''); let at = [0, 0, 0]; Project.now.cols.forEach((l, i) => l.forEach((x, r) => { if (C.length > 1 && x === id && b.place[i]) at = b.place[i][r]; })); if (out.some(o => o.place.replace(/#\d+$/, '') === id)) continue;
    let pic = null; const set = { ...G.settingsOf(c.st), ...(c.floor[place] || {}), drawer_open: 0 }; for (let n = 0; n < 5 && !pic; n++) try { pic = await Render.exact(set); } catch (e) { await wait(400); } if (!pic) return null;
    const m0 = Arrange.materials(c.st), ghosts = new Map(), mat = h => { const m = m0(h); m.envMapIntensity = 0.6; return m; }; mat.ghost = h => { if (!ghosts.has(h)) ghosts.set(h, new T.MeshStandardMaterial({ color: m0(h).color, transparent: true, opacity: 0.18, depthWrite: false, roughness: 1, envMapIntensity: 0.6 })); return ghosts.get(h); };
    out.push({ place, id, at, pic, mat, pieces: pic.pieces.map(p => p.id), box: q => { const p = pic.pieces.find(x => x.id === q); return p && [p.mesh.box[1][0] - p.mesh.box[0][0], p.mesh.box[1][1] - p.mesh.box[0][1]]; } });
  }
  // a drawer somebody has does not stand in the project: beside the cabinets
  { const ends = o => { let a = 1e9, b = -1e9; for (const p of o.pic.pieces) { a = Math.min(a, p.at[0] + p.mesh.box[0][0]); b = Math.max(b, p.at[0] + p.mesh.box[1][0]); } return a < b ? [a, b] : [0, 0]; }, own = o => Project.now.own.includes(o.id); let x = null; for (const o of out) if (!own(o)) x = Math.max(x === null ? -1e9 : x, o.at[0] + ends(o)[1]); for (const o of out) if (own(o)) { const [a, b] = ends(o); o.at = [x === null ? 0 : x + 90 - a, 0, 0]; x = o.at[0] + b; } }
  wsign = sign; return world = out;
}
function worldScene(W, state, open, only) {      // only: nothing but the cabinets whose parts have a state other than 'none', and all of them in the picture
  const s = scene(), g = new T.Group(), lit = [], all = [], lo = [1e9, 1e9, 0], hi = [-1e9, -1e9, 0], lines = new T.LineBasicMaterial({ color: 0x7d8496, transparent: true, opacity: 0.45 }); g.rotation.x = -Math.PI / 2; s.add(g);
  W.forEach((x, ci) => { for (const q of x.pic.pieces) {
    const [a, d] = q.id.split(' '), st = state(ci, q.id), dy = open && open.ci === ci && +d === open.k && /^(drawer_|front_pin|bin|labels|handles|pull|lever)/.test(a) ? -110 : 0, b = q.mesh.box;
    if (q.turn === 0) { lo[0] = Math.min(lo[0], x.at[0] + q.at[0] + b[0][0]); hi[0] = Math.max(hi[0], x.at[0] + q.at[0] + b[1][0]); lo[1] = Math.min(lo[1], x.at[1] + q.at[1] + b[0][1] + dy); hi[1] = Math.max(hi[1], x.at[1] + q.at[1] + b[1][1]); hi[2] = Math.max(hi[2], x.at[2] + q.at[2] + b[1][2]); } if (st === 'none') continue;
    const m = new T.Mesh(Render.geometry(q.mesh), st === 'ghost' ? x.mat.ghost(q.hex) : x.mat(q.hex)); m.position.set(x.at[0] + q.at[0], x.at[1] + q.at[1] + dy, x.at[2] + q.at[2]); m.rotation.x = q.turn * Math.PI / 180; m.userData = { keep: true, ci, id: q.id }; g.add(m); all.push(m);
    if (st === 'ghost') { m.renderOrder = 2; if (/^(cabinet_|drawer_face)/.test(a)) { let e = edges.get(q.mesh); if (!e) edges.set(q.mesh, e = new T.EdgesGeometry(Render.geometry(q.mesh), 40)); const l = new T.LineSegments(e, lines); l.position.copy(m.position); l.rotation.copy(m.rotation); l.userData.keep = true; g.add(l); } } else m.castShadow = m.receiveShadow = true; if (st === 'lit') lit.push(m);
  } });
  const f = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.ShadowMaterial({ opacity: 0.16 })); f.position.z = -0.5; f.receiveShadow = true; g.add(f); s.updateMatrixWorld(true); light(s, lo, hi); // (of several cabinets: the one with the parts, big, and what is beside it as far as there is room)
  if (only) { const b = new T.Box3(), pts = []; for (const m of all) { const c = new T.Box3().setFromObject(m); b.union(c); for (const x of [c.min.x, c.max.x]) for (const y of [c.min.y, c.max.y]) for (const z of [c.min.z, c.max.z]) pts.push(new T.Vector3(x, y, z)); } return { s, lit, all, pts, lo: [b.min.x, -b.max.z, b.min.y], up: [b.max.x, -b.min.z, b.max.y] }; }
  const who = [...new Set(lit.map(m => m.userData.ci))]; if (who.length === 1 && W.length > 1) { const b = new T.Box3(); for (const m of all) if (m.userData.ci === who[0]) b.expandByObject(m); return { s, lit, all, lo: [b.min.x - 60, -b.max.z, b.min.y], up: [b.max.x + 60, -b.min.z, b.max.y] }; }
  return { s, lit, all, lo, up: hi };
}

// ---------------------------------------------------------------- a picture that turns
function view(cv) {
  let o = null, cam = null, turn = [0, 0], base = [0, 0], lit = new Set(), raf = 0, job = 0, kind = ''; const ctx = cv.getContext('2d'), v = { on() {}, tap() {} }, white = new T.MeshBasicMaterial({ color: 0x3a55e0 });
  const dir = () => { const a = base[0] + turn[0], e = Math.max(0.12, Math.min(1.5, base[1] + turn[1])); return new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };
  function draw() {
    raf = 0; const b = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), w = Math.round(b.width * q), h = Math.round(b.height * q); if (!o || w < 20 || h < 20) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    o.s.environment = env; cam = camera(w, h, o.lo, o.up, dir(), kind === 'plate' ? 0.95 : 0.9, o.pts); R.setSize(w, h, false); R.setClearColor(0, 0); R.render(o.s, cam); ctx.clearRect(0, 0, w, h); ctx.drawImage(R.domElement, 0, 0);
    // a line around what is lit
    const L = kind === 'plate' ? [...lit].flatMap(i => { const l = []; if (o.items[i]) o.items[i].traverse(n => { if (n.isMesh) l.push(n); }); return l; }) : o.lit;
    if (L.length) {
      const was = [], set = new Set(L); o.s.traverse(n => { if (!(n.isMesh || n.isLineSegments)) return; if (set.has(n)) { was.push([n, n.material, true]); n.material = white; } else if (n.visible) { was.push([n, n.material, true]); n.visible = false; } }); R.shadowMap.autoUpdate = false; R.render(o.s, cam); R.shadowMap.autoUpdate = true; for (const [n, m, x] of was) { n.material = m; n.visible = x; }
      const mk = new OffscreenCanvas(w, h), ln = new OffscreenCanvas(w, h), y = ln.getContext('2d'), r = Math.max(2, 2.4 * q); mk.getContext('2d').drawImage(R.domElement, 0, 0); for (let i = 0; i < 16; i++) y.drawImage(mk, Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r); y.globalCompositeOperation = 'destination-out'; y.drawImage(mk, 0, 0); ctx.drawImage(ln, 0, 0);
    }
    v.on();
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(draw); }; new ResizeObserver(ask).observe(cv); views.add(ask);
  const ray = (x, y, l) => { const b = cv.getBoundingClientRect(), r = new T.Raycaster(); r.setFromCamera({ x: (x - b.left) / b.width * 2 - 1, y: 1 - (y - b.top) / b.height * 2 }, cam); return r.intersectObjects(l, true)[0]; };
  // turning: sideways always; up and down with the mouse. A finger that moves up or down scrolls the page
  cv.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return; const x = e.clientX, y = e.clientY, t = turn.slice(); let far = false; const go = f => { if (f.pointerId !== e.pointerId) return; if (Math.hypot(f.clientX - x, f.clientY - y) > 5) far = true; if (far) { turn = [t[0] - (f.clientX - x) / 160, t[1] + (e.pointerType === 'mouse' ? (f.clientY - y) / 200 : 0)]; ask(); } };
    const end = f => { if (f.pointerId !== e.pointerId) return; for (const [n, h] of [['pointermove', go], ['pointerup', end], ['pointercancel', end]]) removeEventListener(n, h); if (!far && f.type === 'pointerup') v.tap(v.at(f.clientX, f.clientY), f); }; addEventListener('pointermove', go); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  });
  return Object.assign(v, { draw: ask, get kind() { return kind; }, get ready() { return !!o; },
    async plate(pl, bed) { const mine = ++job, n = await bedScene(pl, bed); if (mine !== job) return drop(n); drop(o); o = n; kind = 'plate'; base = [-0.32, 0.78]; turn = [0, 0]; lit = new Set(); if (!n) { cam = null; ctx.clearRect(0, 0, cv.width, cv.height); v.on(); return false; } ask(); return true; },
    async world(state, open, only) { const mine = ++job, W = await cabinets(); if (mine !== job || !W) return !!W; drop(o); o = worldScene(W, state, open, only); kind = 'world'; base = [-0.46, 0.44]; ask(); return true; },
    light(s) { lit = new Set(s); ask(); }, at(x, y) { if (!o || !cam) return null; const h = ray(x, y, kind === 'plate' ? o.items : o.all); return !h ? null : kind === 'plate' ? h.object.userData.i : { ci: h.object.userData.ci, id: h.object.userData.id }; },
    spots() { if (!o || !cam || kind !== 'plate') return []; const p = new T.Vector3(); return o.items.map((g, i) => { const b = new T.Box3().setFromObject(g), X = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { p.set(x, y, z).project(cam); X.push([(p.x + 1) / 2, (1 - p.y) / 2]); } b.getCenter(p); p.y = b.max.y; p.project(cam); return { i, x: (p.x + 1) / 2, y: (1 - p.y) / 2, box: [Math.min(...X.map(q => q[0])), Math.min(...X.map(q => q[1])), Math.max(...X.map(q => q[0])), Math.max(...X.map(q => q[1]))] }; }); },
  });
}
window.PlatePics = { thumb, view, cabinets, signOf, get now() { return world; } };
}
