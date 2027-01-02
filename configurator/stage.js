// The 3D view of the workspace (workspace.js): the whole project in one picture, what is selected with a line round it and the rest calmer, short camera moves, and what stands under the pointer.
// The active cabinet is app.js's own live picture (G.view.model), moved to its place among the others. Those are pictures from outside (Render.outside), made when they change.
//   Stage.show(sel)            sel: { type: 'project' | 'cab' | 'drawer' | 'bin', id, k, i, ks }. Opens the drawer, draws the line, and looks at it if it is not in good view already
//   Stage.hover(sel | null)    a thin line round something, while the pointer is on its row in the list
//   Stage.hit(x, y, skip)      { id, unit, k, i, point } under this point of the screen, or null. skip: pieces that do not count
//   Stage.pull(mm, k), press(k), outOf(k), out   how far drawer k is out, or the selected one. One drawer at a time is open in the picture; it need not be the selected one; Stage.raise(degrees), handle: the handle on top. Only the picture: nothing of it is in the design, in links or in Undo
//   Stage.offer(places, take)  see-through boxes where a cabinet can go; null: away with them
// THE LINE is two lines: white inside, blue outside. So it shows on every filament, also on white and on blue ones, and no filament looks like it. It is drawn from a mask over the finished picture
// (no colors of the picture change); the veil makes the rest see-through towards the background of the page, so it is calmer in light and in dark.
'use strict';
{
const G = window.gfd, V3 = G.view, T = THREE, { scene, camera, controls, renderer, model } = V3, canvas = renderer.domElement, still = matchMedia('(prefers-reduced-motion: reduce)');
let on = false, sel = { type: 'project' }, over = null, alone = false, waiting = false, places = null;
const BODY = /^(drawer_|front_pin_|slider_|labels$|handles$|pull$|bin$)/, UP = new T.Vector3(0, 1, 0), world = ([x, y, z]) => new T.Vector3(x, z, -y);
let pulled = null;                         // how far the selected drawer is out, in mm (0: "Close drawer" was pressed; or pulled there by hand: grips.js). null: all the way. The next one opens again
let lift = null;                           // how far the handle on top is up, in degrees: 0 it lies in the top, 90 it stands. null: as in the design. Only in the picture, and only of the cabinet one works on
let aside = null;                          // a drawer that was opened without being selected: { id, k, mm }, mm null: all the way. The selected one is shut meanwhile
let rolled = null;                        // a drawer's sliding cover that is not all open in the picture: { id, k, v }, v 0 open .. 1 shut. Only in the picture; with a bin selected it is open, so one sees what one does
const shutOf = k => rolled && rolled.id === Project.now.active && rolled.k === k && !(sel.type === 'bin' && (sel.k || 0) === k) && (G.drawers()[k] || {}).cover ? rolled.v : 0;
const out = () => { const far = BinsUI.far(sel.k || 0); return pulled === null ? far : Math.min(pulled, far); };
// (with a cabinet on top it can only lie flat)
const under = id => Project.now.cols.some(c => c.includes(id) && c[c.length - 1] !== id); let raised = false;                        // (the handle was lifted while the whole project was in sight)
const handleUp = () => sel.type === 'project' && !raised || under(Project.now.active) ? 0 : lift === null ? G.value('carry_handle_raised') ? 90 : 0 : lift;
function tip() { for (const m of V3.meshes) if (/^carry_handle/.test(m.userData.id)) m.rotation.x = handleUp() * Math.PI / 180; }
const isOwn = id => { const i = Project.item(id); return !!i && Project.isOwn(i.state); };

// ---------------------------------------------------------------- where everything stands, in mm: the table is at z 0, the foremost front at y 0
function spots() {
  const out = new Map(), b = Project.board(), P = Project.now; let x = b.size[0] ? b.size[0] + 110 : 0;
  P.cols.forEach((c, i) => c.forEach((id, r) => { const f = Project.facts(id), at = b.place[i][r], o = Together.origin(f.get); out.set(id, { at, lo: [at[0] + o[0], at[1] + o[1] - 20, r ? at[2] + o[2] : 0], hi: [at[0] + o[0] + f.size.w, at[1] + o[1] + f.size.d, at[2] + o[2] + f.size.h], row: r }); }));
  for (const id of P.own) { const get = Project.facts(id).get, dr = Things.drawer(get, 0), w = 42 * dr.W, d = 42 * dr.D, h = Math.max(30, Rules.outside(get)[2]); out.set(id, { at: [x, 0, 0], lo: [x, 0, 0], hi: [x + w, d, h], own: true }); x += w + 60; }
  return out;
}
let spot = new Map();
const visible = id => !on || id === Project.now.active && sel.type !== 'project' ? true : sel.type === 'project' ? true : !alone && !isOwn(id) && !isOwn(Project.now.active);
const boxOf = ids => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const id of ids) { const s = spot.get(id); if (s) for (let d = 0; d < 3; d++) { lo[d] = Math.min(lo[d], s.lo[d]); hi[d] = Math.max(hi[d], s.hi[d]); } } return [lo, hi]; };

// ---------------------------------------------------------------- the others, as pictures from outside
const crowd = new T.Group(), made = new Map(); crowd.rotation.x = -Math.PI / 2; scene.add(crowd); let round = 0;        // made: id -> { key, group, pic }
function drop(id) { const m = made.get(id); if (!m) return; crowd.remove(m.group); for (const x of new Set(m.group.children.map(c => c.material))) x.dispose(); made.delete(id); }
async function gather() {
  const me = ++round, P = Project.now, b = Project.board(), solo = P.items.length < 2;
  for (const id of [...made.keys()]) if (solo || !Project.item(id)) drop(id);
  if (solo) { Render.hold(new Set()); return; }
  for (const i of P.items) {
    if (!Project.item(i.id)) return;      // (another project meanwhile)
    const s = spot.get(i.id), base = s && !s.own && !s.row ? b.base || 'none' : 'none', f = Project.facts(i.id), key = JSON.stringify([f.code, f.st.bed, base, f.st.paint]), had = made.get(i.id); if (had && had.key === key) continue;
    let pic; try { pic = await Arrange.picture({ state: i.state }, base); } catch (e) { if (e.message !== 'cancelled') console.error(e); try { pic = await Arrange.picture({ state: i.state }, base); } catch (_) { continue; } } if (me !== round || !on) return;
    drop(i.id); const g = new T.Group(), mat = Arrange.materials(f.st); g.userData.member = i.id;
    for (const q of pic.pieces) { const m = new T.Mesh(Render.geometry(q.mesh), mat(q.hex)); m.castShadow = m.receiveShadow = true; m.position.set(...q.at); m.rotation.x = q.turn * Math.PI / 180; m.userData.id = q.id; m.userData.tag = q.hex; g.add(m); }
    if (window.Artwork) Artwork.dress(g.children, i.state.paint, Project.facts(i.id).get); made.set(i.id, { key, group: g, pic }); crowd.add(g); stand(); tag(); renderer.shadowMap.needsUpdate = true; G.draw();
  }
  Render.hold(new Set([...made.values()].flatMap(m => m.pic.units))); renderer.shadowMap.needsUpdate = true; G.draw();
}
// a drawer one has already: its bottom as a thin tray, so that it is there also while it is empty
const trays = new T.Group(); trays.rotation.x = -Math.PI / 2; scene.add(trays); let trayKey = '';
function tray() {
  const P = Project.now, L = P.items.length < 2 ? [] : P.own, key = JSON.stringify(L.map(id => [id, spot.get(id)])); if (key !== trayKey) {
    trayKey = key; for (const m of trays.children.slice()) { m.geometry.dispose(); m.material.dispose(); trays.remove(m); }
    for (const id of L) { const s = spot.get(id); if (!s) continue; const w = s.hi[0] - s.lo[0], d = s.hi[1] - s.lo[1], wall = 5, h = 14, add = (x, y, z, a, b, c) => { const m = new T.Mesh(new T.BoxGeometry(a, b, c), new T.MeshStandardMaterial({ color: 0xb79a72, roughness: 0.8 })); m.position.set(s.lo[0] + x, s.lo[1] + y, z); m.userData.id = 'own_tray 0'; m.userData.member = id; m.castShadow = m.receiveShadow = true; trays.add(m); };
      add(w / 2, d / 2, -1.5, w + 2 * wall, d + 2 * wall, 3); add(w / 2, -wall / 2, h / 2, w + 2 * wall, wall, h); add(w / 2, d + wall / 2, h / 2, w + 2 * wall, wall, h); add(-wall / 2, d / 2, h / 2, wall, d, h); add(w + wall / 2, d / 2, h / 2, wall, d, h); }
  }
  for (const m of trays.children) m.visible = visible(m.userData.member);
}
// every one to its place. The active one is the live picture as soon as that is there
function stand() {
  const P = Project.now; for (const [id, m] of made) { const s = spot.get(id); if (s) m.group.position.set(...s.at); m.group.visible = visible(id) && (id !== P.active || waiting); }
  tray(); const s = spot.get(P.active); if (s) model.position.copy(world(s.at)); model.visible = !V3.guest && !(waiting && made.has(P.active));
}
let ground = '';
function light(force) { const P = Project.now, ids = P.items.map(i => i.id).filter(visible), [lo, hi] = boxOf(ids.length ? ids : [P.active]), l = [lo[0], lo[1] - (sel.type === 'project' ? 0 : Math.max(60, ...G.drawers().map((_, k) => BinsUI.far(k)))), 0], key = JSON.stringify([l, hi].map(v => v.map(Math.round))); if (key !== ground || force) { ground = key; busy = true; V3.place([l, hi], true); busy = false; } else renderer.shadowMap.needsUpdate = true; }
let busy = false, swapped = false;
Project.on(what => { if (what === 'swap' && on) { lift = null; raised = false; aside = null; waiting = Project.now.items.length > 1; swapped = true; before.clear(); for (const m of made.values()) if (m.group.userData.member === Project.now.active) m.group.visible = true; } });
// something changed: new places. The camera goes along, so that the cabinet one looks at stays where it is on the screen
function refresh() {
  if (!on) return; const was = spot.get(Project.now.active); spot = spots(); const now = spot.get(Project.now.active);
  if (was && now && !swapped && !was.own && !now.own) { const d = world(now.at).sub(world(was.at)); if (d.length() > 0.5 && sel.type !== 'project') { camera.position.add(d); controls.target.add(d); if (tween) { tween.to.target.add(d); tween.from.target.add(d); } } } swapped = false;
  stand(); light(); gather(); grown();
}

// ---------------------------------------------------------------- the picture of the active one is there: open and shut drawers move, they do not jump
const before = new Map(); let slide = 0;
function shown() {
  if (!on) return; waiting = false; tip(); const M = V3.meshes, go = [];
  for (const m of M) { const a = before.get(m.userData.id); m.userData.y = m.position.y; if (a !== undefined && Math.abs(a - m.position.y) > 2 && BODY.test(m.userData.id.split(' ')[0])) go.push([m, a, m.position.y]); }
  before.clear(); for (const m of M) before.set(m.userData.id, m.userData.y);
  stand(); tag(); cancelAnimationFrame(slide);
  if (go.length && !still.matches) { const t0 = performance.now(), f = t => { const x = Math.min(1, Math.max(0, (t - t0) / 260)), e = 1 - (1 - x) ** 3; for (const [m, a, b] of go) m.position.y = a + (b - a) * e; close(sheets[0], sel); renderer.shadowMap.needsUpdate = true; G.draw(); if (x < 1) slide = requestAnimationFrame(f); }; f(t0); }
  if (wants) { const w = wants; wants = null; look(w); } else { roomy(); grown(); }
}
// a drawer was opened without being selected: the camera stays, unless a part of that drawer would be outside the picture. Then it steps back until the drawer and what one looks at are both in it
let fresh = false;
function roomy() {
  const a = fresh && other(); fresh = false; if (!a || G.no3d || V3.guest || turning) return; const b = measure([a.k]), t = b && target(sel.type === 'project' ? sel : { type: 'cab', id: Project.now.active }); if (!t || inside(b)) return;
  look({ out: true, at: { type: 'box', t: { b: b.union(t.b), up: t.up, fill: 0.9 } } });
}
// what the picture shows open: the selected drawer, as far as it goes. Only the picture: the design does not change
function forPicture(s) {
  if (!on) return s; const P = Project.now, p = spot.get(P.active), o = { ...s };
  const a = other(); if (a) { o.open_which = a.k; o.drawer_open = a.mm; } else if (sel.type === 'drawer' || sel.type === 'bin') { o.open_which = sel.k || 0; o.drawer_open = isOwn(sel.id) ? 0 : out(); } else { delete o.open_which; o.drawer_open = 0; }
  { const v = rolled ? shutOf(rolled.k) : 0; if (v) o.cover_shut = [rolled.k, v]; else delete o.cover_shut; }
  if (P.items.length > 1 && !isOwn(P.active)) o.floor_base = p && p.row ? 'none' : Project.board().base || 'none';
  return o;
}

// ---------------------------------------------------------------- the line round what is selected
const fits = (m, s) => { const [unit, d, , b] = m.userData.id.split(' '), k = Number(d); if (!s || s.type === 'project') return false; if (s.type === 'cab') return true; const mine = b => (s.is || [s.i]).includes(Number(b)); if (isOwn(s.id)) return s.type === 'bin' && mine(b); if (!BODY.test(unit)) return false; return s.type === 'drawer' ? (s.ks || [s.k]).includes(k) : unit === 'bin' && k === s.k && mine(b); };
let marked = 0, hinted = 0, chosen = null;      // chosen: (mesh, cabinet) -> 0, 1 or 2: which line goes round it, whatever is selected (palette.js)
// the squares of a drawer's floor are holes: a sheet that only the mask sees closes them, so the line goes round the drawer and not round every hole
const sheets = [0, 1].map(i => { const m = new T.Mesh(new T.PlaneGeometry(1, 1)); m.rotation.x = -Math.PI / 2; m.layers.set(i + 1); m.visible = false; scene.add(m); return m; });
function close(m, s) { m.visible = false; if (!s || s.type !== 'drawer' || s.id !== Project.now.active) return; const b = new T.Box3(), one = new T.Box3(); model.updateMatrixWorld(true); for (const x of V3.meshes) if (/^drawer_floor /.test(x.userData.id) && fits(x, { ...s, ks: [s.k] })) { if (!x.geometry.boundingBox) x.geometry.computeBoundingBox(); b.union(one.copy(x.geometry.boundingBox).applyMatrix4(x.matrixWorld)); } if (b.isEmpty()) return; const deep = Math.min(b.max.z - b.min.z - 2, 42 * G.value('grid_depth') + 2); /* (a thin drawer's handle is part of its floor, and there is air beside it) */ m.visible = true; m.scale.set(b.max.x - b.min.x - 2, deep, 1); m.position.set((b.max.x + b.min.x) / 2, b.min.y + 1.5, b.min.z + 1 + deep / 2); }
function tag() {
  if (chosen) {
    marked = hinted = 0; const put = (m, n) => { for (const l of [1, 2]) if (n === l) m.layers.enable(l); else m.layers.disable(l); if (n === 1) marked++; else if (n) hinted++; };
    for (const m of V3.meshes) put(m, chosen(m, Project.now.active)); for (const m of trays.children) put(m, 0); for (const [id, g] of made) for (const m of g.group.children) put(m, g.group.visible ? chosen(m, id) : 0); close(sheets[0], null); close(sheets[1], null); return;
  }
  marked = hinted = 0; const P = Project.now, lone = P.items.length < 2, put = (m, s, layer) => { const y = s && fits(m, s); if (y) m.layers.enable(layer); else m.layers.disable(layer); return y ? 1 : 0; };
  const a = sel.type === 'cab' && lone ? null : sel;        // (a cabinet alone in the picture needs no line)
  for (const m of V3.meshes) { marked += put(m, a && a.id === P.active ? a : null, 1); hinted += put(m, over && over.id === P.active ? over : null, 2); }
  for (const m of trays.children) { const id = m.userData.member; marked += m.visible ? put(m, a && a.type === 'cab' && a.id === id ? a : null, 1) : 0; hinted += m.visible ? put(m, over && over.type === 'cab' && over.id === id ? over : null, 2) : 0; }
  close(sheets[0], sel); close(sheets[1], over);
  for (const [id, g] of made) for (const m of g.group.children) { const vis = g.group.visible; marked += vis ? put(m, a && a.id === id ? a : null, 1) : put(m, null, 1); hinted += vis ? put(m, over && over.id === id ? over : null, 2) : put(m, null, 2); }
}
const flat = (r, g, b, more) => new T.MeshBasicMaterial({ color: new T.Color(r, g, b), side: T.DoubleSide, ...more }), ALL = flat(0, 0, 1), ONE = flat(1, 0, 0, { transparent: true, blending: T.AdditiveBlending, depthWrite: false }), TWO = flat(0, 1, 0, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
let mask = null; const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), sheet = new T.Scene(), eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; sheet.add(quad);
const VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', uni = { m: { value: null }, px: { value: new T.Vector2() }, veil: { value: 0 }, line: { value: new T.Color() }, r: { value: 1 } };
const VEIL = new T.ShaderMaterial({ uniforms: uni, vertexShader: VS, fragmentShader: 'uniform sampler2D m; uniform float veil; varying vec2 v; void main(){ vec4 c = texture2D(m, v); gl_FragColor = vec4(0., 0., 0., veil * c.b * (1. - c.r)); }', transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
const LINE = new T.ShaderMaterial({ uniforms: uni, vertexShader: VS, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
  fragmentShader: `uniform sampler2D m; uniform vec2 px; uniform vec3 line; uniform float r; varying vec2 v;
vec2 ring(float d){ vec2 b = vec2(0.); for (int i = 0; i < 16; i++) { float a = 6.2831853 * float(i) / 16.; b = max(b, texture2D(m, v + vec2(cos(a), sin(a)) * d * r * px).rg); } return b; }
void main(){ vec2 c = texture2D(m, v).rg, a = max(ring(1.), ring(1.9)), b = max(ring(3.), ring(4.3));
  float inn = a.r * (1. - c.r), out1 = b.r * (1. - max(a.r, c.r)), h = max(a.g, 0.) * (1. - c.g) * (1. - max(inn, out1)) * (1. - c.r), h2 = ring(3.).g * (1. - max(a.g, c.g)) * (1. - max(inn, out1)) * (1. - c.r);
  vec4 o = vec4(vec3(1.) * inn, inn) + vec4(line * out1, out1); o += vec4(vec3(1.) * h, h) * .95 + vec4(line * h2, h2) * .75; gl_FragColor = o; }` });
let plain = false;                         // (while colors are chosen, nothing is dimmed: palette.js)
function paint() { paint1(); if (window.Grips) Grips.place(); }
function paint1() {
  renderer.render(scene, camera); if (!on || G.no3d || plain && !chosen || !(marked || hinted)) return;
  const size = renderer.getDrawingBufferSize(new T.Vector2()); if (!mask || mask.width !== size.x || mask.height !== size.y) { if (mask) mask.dispose(); mask = new T.WebGLRenderTarget(size.x, size.y, { samples: 4 }); }
  const auto = renderer.autoClear, layers = camera.layers.mask, hidden = scene.children.filter(o => (o.isMesh || o.userData.light) && o.visible && !sheets.includes(o)); for (const o of hidden) o.visible = false;
  renderer.setRenderTarget(mask); renderer.autoClear = false; renderer.clear(); camera.layers.set(0); scene.overrideMaterial = ALL; renderer.render(scene, camera);
  if (marked) { camera.layers.set(1); scene.overrideMaterial = ONE; renderer.render(scene, camera); } if (hinted) { camera.layers.set(2); scene.overrideMaterial = TWO; renderer.render(scene, camera); }
  scene.overrideMaterial = null; camera.layers.mask = layers; for (const o of hidden) o.visible = true; renderer.setRenderTarget(null);
  uni.m.value = mask.texture; uni.px.value.set(1 / size.x, 1 / size.y); uni.r.value = renderer.getPixelRatio() * (canvas.clientWidth < 500 ? 0.85 : 1); uni.veil.value = marked && !chosen ? sel.type === 'cab' ? 0.42 : sel.type === 'bin' ? 0.5 : 0.46 : 0; uni.line.value.set(getComputedStyle(document.documentElement).getPropertyValue('--ring').trim() || '#3346a8');
  if (marked) { quad.material = VEIL; renderer.render(sheet, eye); } quad.material = LINE; renderer.render(sheet, eye); renderer.autoClear = auto;
}

// ---------------------------------------------------------------- the camera
let tween = null, turned = false, wants = null, turning = false;           // turned: the person has moved it since; wants: look there as soon as the picture shows it
controls.addEventListener('start', () => { tween = null; turned = true; turning = true; }); controls.addEventListener('end', () => { turning = false; fit = null; });
const measure = (ks, i) => { const b = new T.Box3(), one = new T.Box3(); model.updateMatrixWorld(true); for (const m of V3.meshes) if (fits(m, i === undefined ? { type: 'drawer', id: Project.now.active, ks } : { type: 'bin', id: Project.now.active, k: ks[0], i })) { const y = m.position.y; if (m.userData.y !== undefined) m.position.y = m.userData.y; m.updateMatrixWorld(true); one.copy(m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox)).applyMatrix4(m.matrixWorld); b.union(one); m.position.y = y; m.updateMatrixWorld(true); } return b.isEmpty() ? null : b; };
function target(s) {
  if (s.type === 'box') return s.t;
  if (s.type === 'drawer' || s.type === 'bin') {
    const some = s.type === 'bin' && !isOwn(s.id) && (s.is || s.id === sel.id && s.k === sel.k && outOf(s.k) < 42), b = s.type === 'bin' && !some ? measure([s.k], s.i) : measure(s.ks || [s.k]); if (b) { if (s.type === 'bin' && !some) { const c = isOwn(s.id) ? null : measure([s.k]), z = c ? c.getSize(new T.Vector3()).length() * 0.5 : 150, t = b.getSize(new T.Vector3()).length(); return { b, up: 0.98, fill: 0.7 * Math.min(1, t / Math.max(t, z)) }; } return { b, up: 0.78, fill: 0.7 }; } return null;      // (not in the picture yet)
  }
  const [lo, hi] = boxOf(s.type === 'project' || !spot.has(s.id) ? [...spot.keys()] : [s.id]), b = new T.Box3().setFromPoints([world(lo), world(hi)]); if (s.type === 'cab' && s.inside) b.max.z += 90; if (s.type === 'cab' && s.id === Project.now.active && !waiting && handleUp()) for (const m of V3.meshes) if (/^carry_handle/.test(m.userData.id)) b.union(new T.Box3().setFromObject(m)); return { b, up: isOwn(s.id) ? 0.8 : 0.41, fill: 0.84 };
}
// the place of the camera that shows this box: from the side it looks from now if that is in front, never lower than up (radians over the table)
function goal(t, how) {
  const now = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target)), az = how.front ? 0 : turned && !how.reset && Math.abs(now.theta) < 1.35 ? now.theta : how.az ?? 0.555, el = how.front ? 0.12 : turned && !how.reset ? Math.max(t.up, Math.min(1.25, Math.PI / 2 - now.phi)) : t.up;
  const dir = new T.Vector3().setFromSphericalCoords(1, Math.PI / 2 - el, az), size = t.b.getSize(new T.Vector3()), c = t.b.getCenter(new T.Vector3()), side = UP.clone().cross(dir).normalize(), up = dir.clone().cross(side); let tv = Math.tan(camera.fov * Math.PI / 360) * t.fill, th = tv * camera.aspect, d = 0;
  if (how.crop) { const wide = camera.aspect / how.crop; if (wide > 1) th /= wide; else tv *= wide; }      // (only the middle of the picture is used: photo)
  for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) { const p = new T.Vector3(i * size.x, j * size.y, k * size.z); d = Math.max(d, p.dot(dir) + Math.max(Math.abs(p.dot(side)) / th, Math.abs(p.dot(up)) / tv)); }
  return { target: c, dir, d };
}
// is it in good view already? Then the camera stays: nothing is calmer than that
function good(t, g) {
  const v = camera.position.clone().sub(controls.target), d = camera.position.distanceTo(t.b.getCenter(new T.Vector3())), el = Math.asin(v.y / v.length()); if (el < t.up - 0.14 || !turned && el > t.up + 0.2 || Math.abs(Math.atan2(v.x, v.z)) > 1.35 || d > g.d * 1.32 || d < g.d * 0.74) return false;
  camera.updateMatrixWorld(); for (const x of [t.b.min.x, t.b.max.x]) for (const y of [t.b.min.y, t.b.max.y]) for (const z of [t.b.min.z, t.b.max.z]) { const p = new T.Vector3(x, y, z).project(camera); if (Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.86) return false; } return true;
}
// the picture asked for is the one that is there already
G.hooks.still = () => { if (!on) return; if (waiting) shown(); else if (wants) { const w = wants; wants = null; look(w); } };
// what is selected was all in the picture and has grown out of it: the camera steps back, and only then. Never while a hand is on the picture: after that
let fit = null;
const inside = b => { camera.updateMatrixWorld(); for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = new T.Vector3(x, y, z).project(camera); if (Math.abs(p.x) > 0.99 || Math.abs(p.y) > 0.99) return false; } return true; };
function grown() {
  if (!on || G.no3d || V3.guest || !spot.size || places || left || wants || tween || turning || window.Grips && Grips.held) return; const t = target(sel); if (!t || t.b.isEmpty()) return; const key = JSON.stringify(sel) + Project.now.id, ok = inside(t.b), was = fit && fit.key === key && fit.ok, one = JSON.stringify([t.b.min, t.b.max].map(v => v.toArray().map(Math.round)));
  if (!ok && was && fit.b !== one) { look({ out: true }); return; } fit = { key, ok, b: one };
}
function look(how = {}) {
  if (!on || G.no3d || V3.guest || !spot.size) return; const s = how.at || sel, t = target(s); if (!t) { wants = how; return; } const g = goal(t, how); if (how.reset) turned = false; fit = { key: JSON.stringify(sel) + Project.now.id, ok: !how.at, b: '' }; if (!how.reset && !how.now && !how.out && good(t, g)) return;
  fly(g.target, g.dir.clone().multiplyScalar(g.d), how.now);
}
// the camera to this side of this point
function fly(target, side, now) {
  G.view.rest();
  const d = side.length(), all = boxOf([...spot.keys()]), R = Math.hypot(...all[0].map((v, i) => all[1][i] - v)) / 2 + 200; camera.near = Math.max(2, Math.min(d, 400) / 20); camera.far = Math.max(R, d) * 30; camera.updateProjectionMatrix();
  const a = camera.position.clone().sub(controls.target), from = { target: controls.target.clone(), s: new T.Spherical().setFromVector3(a.length() > 1 ? a : side) }, to = { target: target.clone(), s: new T.Spherical().setFromVector3(side) };
  const put = e => { const s = new T.Spherical(from.s.radius + (to.s.radius - from.s.radius) * e, from.s.phi + (to.s.phi - from.s.phi) * e, from.s.theta + (to.s.theta - from.s.theta) * e); controls.target.lerpVectors(from.target, to.target, e); camera.position.setFromSpherical(s).add(controls.target); controls.update(); G.draw(); };
  if (now || still.matches || document.hidden) { tween = null; put(1); return; }
  const t0 = performance.now(), me = tween = { from, to }, f = t => { if (tween !== me) return; const x = Math.min(1, Math.max(0, (t - t0) / 380)); put(x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2); if (x < 1) requestAnimationFrame(f); else { tween = null; G.draw(); } }; f(t0);
}
// the whole project as a small picture, whatever one looks at now. '': it is not in the picture yet
function photo(w, h) {
  if (!on || G.no3d || V3.guest || !spot.size || waiting || wants || !canvas.clientHeight) return ''; const t = target({ type: 'project' }), g = goal(t, { reset: true, crop: w / h }), was = [camera.position.clone(), camera.quaternion.clone(), camera.near, camera.far];
  camera.position.copy(g.target).add(g.dir.clone().multiplyScalar(g.d)); camera.lookAt(g.target); camera.near = g.d / 20; camera.far = g.d * 30; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); const s = G.picture(w, h);
  camera.position.copy(was[0]); camera.quaternion.copy(was[1]); camera.near = was[2]; camera.far = was[3]; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); G.draw(); return s;
}
// a bin is held over the cabinets (grips.js): all drawers in sight, from the front. back: as it was before; back(true): something else will be looked at
let left = null;
function overview() {
  if (left) return; const v = camera.position.clone().sub(controls.target); left = { target: controls.target.clone(), v, turned }; const [lo, hi] = boxOf([...spot.keys()].filter(id => visible(id) && !isOwn(id))), t = { b: new T.Box3().setFromPoints([world(lo), world(hi)]), up: 0.3, fill: 0.8 }, g = goal(t, { reset: true, az: Math.max(-0.5, Math.min(0.5, Math.atan2(v.x, v.z))) }); fly(g.target, g.dir.multiplyScalar(g.d));
}
function back(stay) { const l = left; left = null; if (!l) return; turned = l.turned; if (!stay) fly(l.target, l.v); }
let size = ''; new ResizeObserver(() => { const s = [canvas.clientWidth, canvas.clientHeight].join(); if (s === size) return; const first = !size; size = s; if (on) requestAnimationFrame(() => { if (!turned || first) look({ now: true, reset: true }); else G.draw(); }); }).observe(document.getElementById('stage'));

// ---------------------------------------------------------------- what is under a point of the screen
function hit(x, y, skip) {
  const ray = G.aim(x, y); if (places) { ray.layers.enable(3); const p = ray.intersectObjects(boxes.children, true).find(h => h.object.isMesh); if (p) { let o = p.object; while (o && !o.userData.g) o = o.parent; if (o) return { g: o.userData.g }; } }
  const h = ray.intersectObjects([...(model.visible ? V3.meshes : []), ...[...made.values()].filter(m => m.group.visible).flatMap(m => m.group.children), ...trays.children.filter(m => m.visible)], false).find(h => !skip || !skip.has(h.object)); if (!h) return null;
  const [unit, d, , b] = h.object.userData.id.split(' '), p = h.object.parent, id = p === model ? Project.now.active : h.object.userData.member || p.userData.member; return { id, unit, tag: h.object.userData.hex || h.object.userData.tag, point: h.point, ...(BODY.test(unit) && !isOwn(id) ? { k: Number(d) } : {}), ...(unit === 'bin' ? { i: Number(b) } : {}) };
}

// ---------------------------------------------------------------- places for a cabinet: see-through boxes as large as it is, with a plus on the front
const boxes = new T.Group(); boxes.rotation.x = -Math.PI / 2; scene.add(boxes); let plus = null;
function offer(list, dims) {
  places = list; for (const o of boxes.children.slice()) { o.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); boxes.remove(o); } if (!list) { light(true); G.draw(); return; }
  if (!plus) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#3346a8'; x.fillRect(56, 28, 16, 72); x.fillRect(28, 56, 72, 16); plus = new T.CanvasTexture(c); }
  const P = Project.now, S = P.cols.map(c => c.map(id => spot.get(id))), end = Project.board().size[0], y0 = 0, gap = 26, lo = [1e9, 0, 0], hi = [-1e9, 0, 0]; for (const c of S) for (const s of c) for (let d = 0; d < 3; d++) { lo[d] = Math.min(lo[d], s.lo[d]); hi[d] = Math.max(hi[d], s.hi[d]); }
  for (const { g, ok, low } of list) {
    if (low) continue; const [w, d, h] = dims, foot = S[0][0].lo[2]; let x, z; if (g.fresh) { x = g.col ? end + gap : -w - gap; z = foot; } else { const t = S[g.col][S[g.col].length - 1]; x = (t.lo[0] + t.hi[0] - w) / 2; z = t.hi[2]; }
    const color = ok ? 0x2f9e63 : 0xd99a1c, o = new T.Group(), b = new T.BoxGeometry(w - 4, d - 4, h - 4), s = Math.min(w * 0.36, h * 0.6, 90), m = new T.Mesh(b, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, depthWrite: false })), e = new T.LineSegments(new T.EdgesGeometry(b), new T.LineBasicMaterial({ color })), p = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: plus, transparent: true, side: T.DoubleSide }));
    p.rotation.x = Math.PI / 2; p.renderOrder = 2; p.position.y = -d / 2 - 1; o.add(m, e, p); o.position.set(x + w / 2, y0 + d / 2, z + h / 2 + 2); o.userData.g = g; o.traverse(q => q.layers.set(3)); boxes.add(o); lo[0] = Math.min(lo[0], x); hi[0] = Math.max(hi[0], x + w); hi[2] = Math.max(hi[2], z + h); hi[1] = Math.max(hi[1], d);
  }
  look({ reset: true, at: { type: 'box', t: { b: new T.Box3().setFromPoints([world(lo), world(hi)]), up: 0.36, fill: 0.86 } } }); G.draw();
}

// ---------------------------------------------------------------- from outside
const open = x => x.type === 'drawer' || x.type === 'bin' ? `d${x.k}` : x.inside ? 'in' : '';
const drawerOn = () => on && (sel.type === 'drawer' || sel.type === 'bin') && !isOwn(sel.id);
// can one see into the drawer as far as the middle of this bin? (it may have been shut, or only half open)
const hides = s => { const q = !isOwn(s.id) && pulled !== null && BinsUI.list(s.k)[s.i], far = BinsUI.far(s.k); return !!q && Math.min(pulled, far) < Math.min(far, 42 * (q[2] + q[4] / 2)); };
function show(s, how = {}) {
  const was = sel; sel = s || { type: 'project' }; if (was.type !== sel.type) raised = false; if (sel.type === 'drawer' || sel.type === 'bin' || was.id && sel.id && was.id !== sel.id) { if (aside && open(was) + was.id !== open(sel) + sel.id) aside = null; } const tuned = !!(window.Tune && Tune.on); if (!how.stay && open(was) + was.id !== open(sel) + sel.id) pulled = tuned ? 0 : null;      // (while a design is tuned everything stays shut, and the camera where it is: themes_tune.js turns it)
  // a bin that is selected is in sight: its drawer opens for it. (Shut by hand after that, it stays shut)
  let opens = false; if (on && sel.type === 'bin' && !isOwn(sel.id) && (was.type !== 'bin' || was.id !== sel.id || was.k !== sel.k || was.i !== sel.i)) { if (hides(sel)) { pulled = null; opens = true; } if (aside) { aside = null; opens = true; } } if (opens) { wants = {}; G.request(); }
  if (!on) return; stand(); tip(); tag(); light(); const again = open(was) !== open(sel) || was.id !== sel.id; if (how.stay) { if (again) G.request(); G.draw(); return; }
  if (tuned) { if (again || opens) G.request(); G.draw(); return; }
  if (again || opens) { wants = { ...how }; G.request(); }      /* (the camera goes there as soon as the picture shows it: shown, still) */ else look(how); G.draw();
}
// the drawer that is open without being selected
function other() { if (!aside || aside.id !== Project.now.active || !G.drawers()[aside.k]) return null; const far = BinsUI.far(aside.k); return { k: aside.k, mm: aside.mm === null ? far : Math.min(aside.mm, far) }; }
const mine = k => drawerOn() && !sel.ks && sel.k === k, outOf = k => { const a = other(); return a ? a.k === k ? a.mm : 0 : drawerOn() && (sel.k || 0) === k ? out() : 0; };
// open or close drawer k, or the one one looks at. The selected thing stays selected
function press(k) {
  if (k !== undefined && !mine(k)) { pull(outOf(k) ? 0 : null, k); return; } if (aside) { aside = null; if (drawerOn()) pulled = 0; }
  if (!drawerOn()) return; pulled = pulled !== 0 ? 0 : null; wants = pulled === 0 ? null : {}; G.request(); }
// the hand has pulled the drawer to here, in mm; the picture goes there. null: all the way
function pull(mm, k) {
  if (k !== undefined && !mine(k)) { if (!G.drawers()[k]) return; if (drawerOn()) pulled = 0; aside = mm === 0 ? null : { id: Project.now.active, k, mm: mm === null || mm >= BinsUI.far(k) ? null : Math.round(mm) }; fresh = !!aside; G.request(); return; }
  if (!drawerOn()) return; aside = null; pulled = mm === null || mm >= BinsUI.far(sel.k || 0) ? null : Math.max(0, Math.round(mm)); G.request(); }
// the handle on top to this angle. done: it stays there, and the camera makes room for it
function raise(deg, done) { if (sel.type === 'project') raised = true; lift = Math.max(0, Math.min(90, deg)); tip(); renderer.shadowMap.needsUpdate = true; G.draw(); if (done) grown(); }
// a drawer's cover to here: 0 open, 1 shut. Every slat goes along its rails (units.js: coverPoses). live: a hand holds it, or it is on its way; the next picture has it there by itself
let rolls = 0;
function roll(v, k, live) {
  cancelAnimationFrame(rolls); rolled = v > 0 ? { id: Project.now.active, k, v: Math.min(1, v) } : null; if (!live) { G.request(); return; }
  const s = Render.poses(k, 1 - Math.max(0, Math.min(1, v))); if (!s) return; const y0 = floorOf(k), M = new Map(V3.meshes.filter(m => /^drawer_cover_/.test(m.userData.id) && Number(m.userData.id.split(' ')[1]) === k).map(m => [m.userData.id, m])); if (!y0) return;
  for (const p of s) for (const b of [0, 1]) { const m = M.get(`${p.unit} ${k} ${b} ${p.i}`); if (m) { m.position.set(p.at[0], p.at[1] + y0.y, p.at[2] + y0.z); m.rotation.x = p.turn * Math.PI / 180; m.userData.y = m.position.y; before.set(m.userData.id, m.position.y); } }
  renderer.shadowMap.needsUpdate = true; G.draw();
}
const floorOf = k => { const m = V3.meshes.find(m => m.userData.id.startsWith(`drawer_floor ${k} `)); return m ? m.position : null; };
// tapped: all the way, about as fast as a hand does it
function rollTo(v, k) { const a = shutOf(k), t0 = performance.now(), ms = still.matches ? 0 : 900 * Math.abs(v - a); const f = t => { const x = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1, e = x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2; roll(a + (v - a) * e, k, x < 1); if (x < 1) rolls = requestAnimationFrame(f); }; f(t0); }
function turn(v) {
  on = v; if (v) { G.hooks.view = forPicture; G.hooks.place = () => light(true); G.hooks.frame = front => { if (!busy) look({ reset: true, front }); return true; }; G.hooks.paint = paint; camera.layers.enable(3); spot = spots(); refresh(); look({ now: true, reset: true }); }
  else { for (const k of ['view', 'place', 'frame', 'paint']) delete G.hooks[k]; offer2(); for (const id of [...made.keys()]) drop(id); Render.hold(new Set()); model.position.set(0, 0, 0); model.visible = !V3.guest; for (const m of V3.meshes) { m.layers.disable(1); m.layers.disable(2); } if (V3.own) V3.place(V3.own); }
  G.request();
}
const offer2 = () => { places = null; for (const o of boxes.children.slice()) boxes.remove(o); };
{ const s = G.on.shown; G.on.shown = () => { shown(); s(); }; }
// meshes(s): the pieces of the picture that are this thing; forget: the next picture comes without gliding (the hand has moved the pieces there: grips.js); from: it glides from where the pieces are now; moving: the camera is on its way
window.Stage = { /* all cabinets of the project are in the picture (they come one after the other) */ get whole() { return !waiting && Project.now.items.every(i => i.id === Project.now.active || made.has(i.id)); }, choose(f) { if (chosen === f) return; chosen = f; tag(); G.draw(); }, plain(v) { if (plain !== v) { plain = v; G.draw(); } }, photo, overview, back, meshes: s => V3.meshes.filter(m => fits(m, s)), others: id => { const g = made.get(id); return g && g.group.visible ? g.group : null; }, get placing() { return !!places; }, follow() { close(sheets[0], sel); }, forget() { before.clear(); cancelAnimationFrame(slide); }, from() { cancelAnimationFrame(slide); for (const m of V3.meshes) before.set(m.userData.id, m.position.y); }, get moving() { return !!tween; }, middle() { const t = target(sel); if (!t) return null; const p = t.b.getCenter(new T.Vector3()).project(camera); return [(p.x + 1) / 2 * canvas.clientWidth, (1 - p.y) / 2 * canvas.clientHeight]; }, press, pull, raise, roll, rollTo, shutOf, under, outOf, get out() { return drawerOn() ? outOf(sel.k || 0) : 0; }, get handle() { return handleUp(); }, show, turn, refresh, look, hit, offer, hover(s) { if (JSON.stringify(s) === JSON.stringify(over)) return; over = s; tag(); G.draw(); }, get on() { return on; }, get alone() { return alone; }, set alone(v) { alone = v; stand(); tag(); light(); if (!v && sel.type === 'cab') look({ at: { type: 'project' } }); else look({ reset: true }); }, get turning() { return turning; } };
}
