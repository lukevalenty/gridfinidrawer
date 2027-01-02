// GridfiniDrawer configurator: controls from the .scad Customizer comments, OpenSCAD (wasm) in a worker, three.js view.
// Works in Safari: single-threaded wasm (no SharedArrayBuffer or cross-origin isolation), module worker, WebGL 2.
'use strict';
{
const $ = id => document.getElementById(id);
const BEDS = Fit.BEDS;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const STORE = 'gfd-config-v1';
const MAIN = 'gridfinidrawer.scad';
const { SKIP_SECTIONS, SKIP_PARAMS, ofJoints, printable, plainText } = Design;
const LINKED = p => Labels.of(p).opts.link || Labels.of(p).opts.fixed;      // set at another place, or never: shown without a control
const FINISH = {                 // how each finish of a filament (filaments.js) looks
  matte: { roughness: 0.78, clearcoat: 0, metalness: 0 },
  basic: { roughness: 0.5, clearcoat: 0.08, clearcoatRoughness: 0.6, metalness: 0 },
  silk: { roughness: 0.28, clearcoat: 0.45, clearcoatRoughness: 0.25, metalness: 0.18 },
  petg: { roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.15, metalness: 0 },
  clear: { roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.15, metalness: 0, transparent: true },
};

let D = null;                    // the design rules for this model (design.js)
let defs = null, files = null, presets = [], viewSource = '', coverSource = '', built = '';       // viewSource: the model as the live picture uses it (make_view.py)
let state = { params: {}, paint: { body: {}, text: {}, use: {}, piece: {} }, preset: 'workshop', use: 'workshop', load: 'medium', bed: 'h3c', join: false, name: '', shelf: 0, chosen: false };     // (chosen: the user has picked a printer)
const on = { changed() {}, status() {}, ready() {}, shown() {}, noFiles() {}, tab() {}, also() {} };         // what ui.js wants to hear about
let engine = 'loading';          // loading | ready | none
let busy = false;                // the exact picture is being built
let making = false;              // parts for printing are being made (one run at a time)

// ---------------------------------------------------------------- status
function status(text, kind) {
  $('statustext').textContent = text;
  on.status(kind || '', text);
}
function banner(text, undoable) {
  const b = $('banner');
  b.className = text ? 'show err' : '';
  $('bannertext').textContent = text || '';
  $('bannerundo').hidden = !undoable || !hist.length;
}

// ---------------------------------------------------------------- three.js scene
const stage = $('stage');
// No 3D in this browser (WebGL off or not there): the same page without the picture. Settings, sharing and print files don't need it.
let no3d = false;
if (!window.THREE) { $('no3d').textContent = 'This page could not load everything it needs. Check your connection, then load it again.'; $('no3d').hidden = false; $('pill').hidden = true; throw new Error('three.js did not load'); }
const renderer = (() => {
  try { return new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (_) {
    no3d = true; $('no3d').hidden = false; stage.classList.add('flat');
    return { domElement: document.createElement('canvas'), shadowMap: {}, setPixelRatio() {}, setSize() {}, render() {} };
  }
})();
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.NoToneMapping;       // colors look the way they were picked
renderer.physicallyCorrectLights = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;            // only when the cabinet changes (showMesh), not when the camera moves
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const roomLight = () => { const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(new THREE.RoomEnvironment(), 0.04).texture; p.dispose(); }; if (!no3d) roomLight();
// An iPhone takes the graphics away from an app in the background and gives them back. three.js then brings back whatever it has the numbers of. The light of the room and the shadows were made on the graphics chip: those are made again
renderer.domElement.addEventListener('webglcontextrestored', () => { roomLight(); renderer.shadowMap.needsUpdate = true; draw(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
const camera = new THREE.PerspectiveCamera(30, 1, 1, 20000);
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
// what a finger has turned goes on turning a little by itself. Before the camera is sent somewhere that has to end, or it arrives beside the place (on a slow phone far beside it)
const rest = () => { const p = camera.position.clone(), t = controls.target.clone(); controls.enableDamping = false; controls.update(); controls.enableDamping = true; camera.position.copy(p); controls.target.copy(t); controls.update(); };
controls.maxPolarAngle = Math.PI / 2;             // never from below the floor: there the cabinet is a black shape
controls.addEventListener('change', () => draw());

const key = new THREE.DirectionalLight(0xffffff, 1.1);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.6;
scene.add(key, key.target);
const fill = new THREE.HemisphereLight(0xffffff, 0x9a948a, 0.1);
scene.add(fill);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.22 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// The model: OpenSCAD is Z-up, three.js Y-up.
const model = new THREE.Group();
model.rotation.x = -Math.PI / 2;
scene.add(model);
let meshes = [], edgeLines = [], box = null, framed = false;

// hex: the model's own color of a piece; the filament chosen for that piece decides how it looks
function filamentOf(hex) { const o = Paint.ofHex(hex); return o ? Filaments.get(Paint.filament(hooks.trial || state.paint, o.k, o.what, state.bed)) : null; }      // (trial: an idea that is only looked at, palette.js)
function material(hex) {
  const f = filamentOf(hex), look = FINISH[f ? f.finish : 'basic'] || FINISH.basic;
  return new THREE.MeshPhysicalMaterial({ color: new THREE.Color(f ? f.hex : '#' + hex).convertSRGBToLinear(), ...look, ...(look.transparent ? { opacity: 0.55 + 0.4 * (f.alpha || 1) } : {}) });
}
const pieces = Render.Pieces(model, material);
// Another picture in place of the cabinet: several cabinets together (arrange.js). group: in the model's own frame (z up); b: [min, max]; null: the cabinet again
let guest = null;
function showGuest(group, b, stay) {
  if (guest && guest.group !== group) scene.remove(guest.group);
  if (!group) { if (guest) { guest = null; model.visible = true; if (own) { framed = false; place(own); } } return; }
  if (!guest || guest.group !== group) { group.rotation.x = -Math.PI / 2; scene.add(group); framed = false; }
  guest = { group }; model.visible = false; place(b, stay);
}

function showMesh(msg) {
  clearEdges();
  pieces.show(msg); meshes = pieces.meshes; paintMeshes();      // (a drawer taken out: the pieces that stay can have another drawer's color now)
  if ($('edges').checked) buildEdges();
  own = msg.box;
  if (!guest) { if (hooks.place) hooks.place(own); else place(own); }
  on.shown();
  draw();
}
// ground, light and camera for a picture of this size. stay: leave the camera where it is
let own = null;
function place([mn, mx], stay) {
  const size = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
  const old = box;
  box = { mn, mx, size };
  // ground and light follow the model; the camera only moves when the cabinet changes size a lot
  const r = Math.hypot(...size) / 2;
  ground.position.set((mn[0] + mx[0]) / 2, mn[2] - 0.05, -(mn[1] + mx[1]) / 2);
  ground.scale.set(r * 8, r * 8, 1);
  const c = new THREE.Vector3((mn[0] + mx[0]) / 2, (mn[2] + mx[2]) / 2, -(mn[1] + mx[1]) / 2);
  key.position.copy(c).add(new THREE.Vector3(-0.55, 1.25, 0.9).multiplyScalar(r * 2.2));
  key.target.position.copy(c);
  const sc = key.shadow.camera;
  sc.left = sc.bottom = -r * 1.6; sc.right = sc.top = r * 1.6; sc.near = r * 0.5; sc.far = r * 6;
  sc.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate = true;
  if (!framed || !old || !turned || size.some((s, i) => Math.abs(s - old.size[i]) > 0.3 * Math.max(old.size[i], 40))) { if (!stay || !framed) frame(frontView); }
  draw();
}

let turned = false, frontView = false;        // turned: the user has moved the camera since the last framing
controls.addEventListener('start', () => { turned = true; });
function frame(front) {
  if (!box || !guest && hooks.frame && hooks.frame(front)) return;
  const { mn, mx, size } = box, r = Math.hypot(...size) / 2;
  const c = new THREE.Vector3((mn[0] + mx[0]) / 2, (mn[2] + mx[2]) / 2, -(mn[1] + mx[1]) / 2);
  const dir = (front ? new THREE.Vector3(0, 0.12, 1) : new THREE.Vector3(0.62, 0.48, 1)).normalize();
  // the nearest distance from which all eight corners show, with some air
  const side = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(side), tv = Math.tan(camera.fov * Math.PI / 360) * 0.86, th = tv * camera.aspect;
  let d = 0;
  for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
    const p = new THREE.Vector3(i * size[0] / 2, j * size[2] / 2, k * size[1] / 2);
    d = Math.max(d, p.dot(dir) + Math.max(Math.abs(p.dot(side)) / th, Math.abs(p.dot(up)) / tv));
  }
  camera.position.copy(c).addScaledVector(dir, d);
  camera.near = r / 20; camera.far = r * 40; camera.updateProjectionMatrix();
  controls.target.copy(c);
  controls.update();
  framed = true; turned = false; frontView = !!front;
  draw();
}

function clearEdges() { for (const l of edgeLines) { l.geometry.dispose(); model.remove(l); } edgeLines = []; }
function buildEdges() {
  clearEdges();
  const mat = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 });
  for (const m of meshes) {
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), mat);
    l.position.copy(m.position); l.rotation.copy(m.rotation);
    edgeLines.push(l); model.add(l);
  }
  draw();
}

// The cabinet's outside size with its drawers shut and its handle folded, from the settings (as gridfinidrawer.scad works it out): [width, depth, height] in mm
// (one of several cabinets stands as the project says, on the floor base or on another cabinet: hooks.stands)
const closedSize = get => Rules.outside(get || (hooks.stands ? hooks.stands() : value));
// the drawers, bottom first (drawers.js), and the settings for other ones
const drawersOf = (get = value) => Drawers.list(get), settingsFor = L => Drawers.save(L, value);

let raf = 0;
function draw() {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    if (controls.update()) draw();
    if (hooks.paint && !guest) hooks.paint(); else renderer.render(scene, camera);
  });
}
const ro = new ResizeObserver(() => {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / Math.max(h, 1);
  camera.updateProjectionMatrix();
  if (framed && !turned) frame(frontView); else draw();
});
ro.observe(stage);
window.gfdDebug = () => ({ cam: camera.position.toArray().map(Math.round), target: controls.target.toArray().map(Math.round), up: camera.up.toArray(), box, rot: model.rotation.x });

// ---------------------------------------------------------------- colors: a filament per kind of part, one for all text, and any piece on its own (the controls: colors.js)
function paintMeshes() { for (const m of meshes) { const o = m.material; m.material = material(m.userData.hex); o.dispose(); } if (hooks.dress && !no3d) try { hooks.dress(meshes, hooks.trial || state.paint); } catch (e) { reportError(e); } draw(); }
function shownPieces() {              // pieces in the view, and which of them carry text or symbols in a second color
  const seen = new Map();
  for (const m of meshes) { const o = Paint.ofHex(m.userData.hex); if (o) for (const k of [o.k, Paint.piece(o.k).of]) if (k) { const own = o.what === 'words' ? 'bins' : k, q = seen.get(own) || {}; q[/^body/.test(o.what) ? 'body' : o.what === 'use' ? o.what : 'text'] = true; if (o.what === 'words') q.on = o.k; seen.set(own, q); } }
  return seen;
}
function labelWords(get = value) { const l = get('label_texts') || []; return Array.from({ length: get('num_drawers') }, (_, k) => l[k] === undefined ? '' : String(l[k])); }
function drawerName(k) { const n = value('num_drawers'), t = value('label_holder') && value('label_style') !== 'blank' ? labelWords()[k] : ''; return `Drawer ${Drawers.no(k, n)}${n > 1 ? k === 0 ? ', bottom' : k === n - 1 ? ', top' : '' : ''}${t ? `: ${t}` : ''}`; }
// where a choice is kept in state.paint; v undefined: read it, null: forget it
function slot(scope, k, what, v) {
  if (scope === 'piece') k = Paint.keep(k);
  const key = scope === 'piece' ? what : k; if (v === undefined) return ((scope === 'piece' ? state.paint.piece[k] : state.paint[what]) || {})[key];      // (looking leaves nothing behind)
  const P = state.paint, was = what === 'body' && P.theme && window.Skins ? { ...P, body: { ...P.body }, piece: { ...P.piece, ...(P.piece[k] ? { [k]: { ...P.piece[k] } } : {}) } } : null;
  const box = scope === 'piece' ? (state.paint.piece[k] = state.paint.piece[k] || {}) : (state.paint[what] = state.paint[what] || {});
  if (v === null) delete box[key]; else box[key] = v;
  if (scope === 'piece' && !Object.keys(box).length) delete state.paint.piece[k];
  if (was) P.theme = Skins.chosen(was, P, value, state.bed).theme;      // (chosen by hand under a theme: the pattern stands on it)
}
$('edges').addEventListener('change', e => { if (e.target.checked) buildEdges(); else { clearEdges(); draw(); } });
$('fit').addEventListener('click', () => frame(frontView));

// ---------------------------------------------------------------- controls
// (the automatic values are asked for thousands of times for one change. They are worked out again when something they depend on is another; on a slow phone one tap took three seconds without this)
let autoKey = '', autos = null;
function automatic() { const k = JSON.stringify([state.use, state.load, state.bed, Fit.holds(state.bed), state.params]); if (k !== autoKey || !autos) { autos = Object.freeze(Fit.auto(state, rawValue)); autoKey = k; } return autos; }
function defaultOf(name) { const a = automatic(); if (name in a) return a[name]; return rawDefault(name); }
let byName = null, byList = null;           // (asked many thousand times for a cabinet with many drawers)
function rawDefault(name) { if (byList !== defs.params) { byList = defs.params; byName = new Map(); for (const p of byList) if (!byName.has(p.name)) byName.set(p.name, p); } const p = byName.get(name); return p ? p.value : undefined; }
function rawValue(name) { return name in state.params ? state.params[name] : rawDefault(name); }   // without the automatic values
function value(name) { return name === BUILD ? madeBy(value) : name in state.params ? state.params[name] : defaultOf(name); }
// how simple drawers are made: what was chosen (rawValue), or the next way if the printer's bed is too small for it. The model, the list of parts and the picture all get this one
const BUILD = 'simple_drawer_build', madeBy = (get, st = state) => Rules.madeBy(n => n === BUILD ? (n in st.params ? st.params[n] : rawDefault(n)) : get(n), st.bed);
const valueOf = st => Rules.valueOf(D, st);      // value() of any design
function isModified(p) { return p.name in state.params && JSON.stringify(state.params[p.name]) !== JSON.stringify(defaultOf(p.name)); }
function numberStep(v) { const s = String(v); const i = s.indexOf('.'); return i < 0 ? 1 : Math.pow(10, -(s.length - i - 1)); }

const isAuto = p => D.isAuto(p), sane = (p, v, old) => D.sane(p, v, rawValue('bin_units'), old), look = (st, under) => D.look(st, under);
function say(p, v) {                  // a value in words
  const o = Labels.of(p).opts;
  if (typeof v === 'boolean') return v ? 'on' : 'off';
  if (isAuto(p) && v === 0) return 'automatic';
  if (p.options) return (o.o || {})[v] || String((p.options.find(x => x.value === v) || {}).label || v).replace(/_/g, ' ');
  return Array.isArray(v) ? v.join(', ') || 'empty' : String(v);
}
function fieldHTML(p) {
  const id = 'p-' + p.name, v = value(p.name), { label, help, opts } = Labels.of(p), rg = Labels.range(p);
  const note = help ? `<div class="note">${esc(help)}</div>` : '';
  if (opts.fixed) return `<div class="lab"><span>${esc(label)}</span></div>${note}<b>${esc(opts.fixed(v))}</b>`;
  if (opts.link) return `<div class="lab"><span>${esc(label)}</span></div>${note}<button type="button" class="golink" data-${/^[A-Z]/.test(opts.link) ? 'tab' : 'place'}="${opts.link}">${Labels.way(opts.link)}</button>`;
  const back = `<button type="button" class="back" id="${id}-back"></button>`;
  const head = `<label for="${id}"><span>${esc(label)}</span></label>${note}`;
  const lim = rg ? ` min="${rg[0]}" max="${rg[1]}"` : '';
  if (p.kind === 'bool')
    return `<label class="bool"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}><span><span class="t">${esc(label)}</span>${note}</span></label>${back}`;
  if (p.kind === 'select')
    return head + `<select id="${id}">${p.options.map(o => `<option value="${esc(o.value)}" ${o.value === v ? 'selected' : ''}>${esc(say(p, o.value))}</option>`).join('')}</select>` + back;
  const auto = isAuto(p) ? `<label class="auto"><input type="checkbox" id="${id}-a" ${v === 0 ? 'checked' : ''}> Automatic</label>` : '';
  if (p.kind === 'range' || auto) {
    const step = (rg && rg[2]) || p.step || numberStep(p.min);
    return head + auto + `<div class="row"><input type="range" id="${id}"${lim} step="${step}" value="${v}" aria-label="${esc(label)}"><input type="number" id="${id}-n"${lim} step="${step}" value="${v}" aria-label="${esc(label)} value"></div>` + back;
  }
  if (p.kind === 'number') return head + `<input type="number" id="${id}"${lim} step="${(rg && rg[2]) || numberStep(p.value)}" value="${v}">` + back;
  if (p.kind === 'text') return head + `<input type="text" id="${id}" value="${esc(v)}">` + back;
  if (p.kind === 'list') return head + `<div class="list" id="${id}"></div>` + back;
  return '';
}

// list editor: one entry per item; numbers or strings
function renderList(p) {
  const el = $('p-' + p.name);
  if (!el) return;
  el.innerHTML = value(p.name).map((x, i) => `<input type="number" id="p-${p.name}-${i}" value="${esc(x)}" step="any" aria-label="${esc(Labels.of(p).label)}, ${i + 1}">`).join('');
  value(p.name).forEach((_, i) => $(`p-${p.name}-${i}`).addEventListener('change', e => {
    const a = [...value(p.name)];
    a[i] = e.target.value === '' ? NaN : Number(e.target.value);
    set(p.name, a, true);
  }));
}

function bind(p) {
  const id = 'p-' + p.name, el = $(id), num = e => e.value === '' ? NaN : Number(e.value);
  if (!el) return;
  $(id + '-back').addEventListener('click', () => { const v = defaultOf(p.name); set(p.name, v, true); syncControls(); el.focus(); });
  const a = $(id + '-a');
  if (a) a.addEventListener('change', () => { const f = Labels.of(p).opts.auto; set(p.name, a.checked ? 0 : Math.round((typeof f === 'function' ? f(value) : f) * 100) / 100, true); syncControls(); });
  if (p.kind === 'bool') el.addEventListener('change', () => set(p.name, el.checked, true));
  else if (p.kind === 'select') el.addEventListener('change', () => {
    const o = p.options.find(o => String(o.value) === el.value);
    set(p.name, o ? o.value : el.value, true);
  });
  else if ($(id + '-n')) {
    const n = $(id + '-n');
    el.addEventListener('input', () => { n.value = el.value; set(p.name, num(el), false); });
    el.addEventListener('change', () => set(p.name, num(el), true));
    n.addEventListener('change', () => set(p.name, num(n), true));
  }
  else if (p.kind === 'number') el.addEventListener('change', () => set(p.name, num(el), true));
  else if (p.kind === 'text') el.addEventListener('change', () => set(p.name, el.value, true));
  else if (p.kind === 'list') renderList(p);
}

function buildControls() {
  const shown = defs.params.filter(p => !SKIP_SECTIONS.includes(p.section) && !SKIP_PARAMS.includes(p.name) && !ofJoints(p.name));
  const order = Object.keys(Labels.L), rank = p => { const i = order.indexOf(p.name); return i < 0 ? 1e3 : i; };
  const field = p => { const l = Labels.of(p); return `<div class="field" id="f-${p.name}" data-find="${esc([l.label, l.help, l.words, p.name, p.name.replace(/_/g, ' ')].join(' ').toLowerCase())}">${fieldHTML(p)}</div>`; };
  const of = g => shown.filter(p => Labels.of(p).group === g.k).sort((a, b) => rank(a) - rank(b));
  $('groups').innerHTML = Labels.GROUPS.filter(g => g.k !== 'view' && of(g).length).map(g =>
    `<details id="g-${g.k}" class="grp"><summary>${esc(g.name)}<span class="changed" id="g-${g.k}-n"></span></summary>${g.note ? `<p class="note">${esc(g.note)}</p>` : ''}${of(g).map(field).join('')}</details>`).join('');
  $('viewfields').innerHTML = of({ k: 'view' }).map(field).join('');
  for (const p of shown) if (!LINKED(p)) bind(p);
  marks();
}

function syncControls() {
  for (const p of defs.params) {
    const el = $('p-' + p.name);
    if (!el) continue;
    const v = value(p.name);
    if (p.kind === 'bool') el.checked = !!v;
    else if (p.kind === 'list') renderList(p);
    else {
      el.value = v;
      const n = $('p-' + p.name + '-n'), a = $('p-' + p.name + '-a');
      if (n) n.value = v;
      if (a) { a.checked = v === 0; el.disabled = n.disabled = v === 0; if (v === 0) n.value = ''; }
    }
  }
  marks();
}

function marks() {
  const n = {};
  for (const p of defs.params) {
    const f = $('f-' + p.name); if (!f) continue;
    const m = isModified(p), g = Labels.of(p).group, b = $('p-' + p.name + '-back');
    f.classList.toggle('mod', m);
    if (m && g !== 'view') n[g] = (n[g] || 0) + 1;
    if (b) b.textContent = m ? `Back to ${say(p, defaultOf(p.name))}` : '';
  }
  for (const g of Labels.GROUPS) { const c = $(`g-${g.k}-n`); if (c) c.textContent = n[g.k] ? `${n[g.k]} changed` : ''; }
}

function put(name, v) { if (JSON.stringify(v) === JSON.stringify(defaultOf(name))) delete state.params[name]; else state.params[name] = v; }
function set(name, v, commit) {
  lastSet = [name]; if (name === 'lock_type') state.sprung = undefined;
  const ok = sane(defs.params.find(p => p.name === name), v), was = others();
  if (ok === undefined) { syncControls(); return; }        // an empty box: the value from before stays
  const own = name === 'handle_style' && value('handle_style_each').some(Boolean); put(name, ok); if (own) put('handle_style_each', []);      // (for all drawers: also for the ones that had another one)
  done(commit ? undefined : 'p-' + name, !commit);
  if (commit) syncControls();
  tellOthers(was, { [name]: ok }); if (own) on.also('All drawers have this handle now.', true);
}
// several settings at once, as one step for Undo; tag: steps with the same tag soon after each other count as one
function setMany(o, tag) {
  lastSet = Object.keys(o); if ('lock_type' in o) state.sprung = undefined; const was = others();
  for (const [k, v] of Object.entries(o)) { const ok = sane(defs.params.find(p => p.name === k), v); if (ok !== undefined) put(k, ok); }
  done(tag); syncControls(); tellOthers(was, o);
}
// ---- what one change did to other things, in sentences, for the message with Undo beside it (ui.js). was: others() from before; asked: what the person set
function others() {
  const L = drawersOf(), bins = L.filter(d => d.type === 'bins');
  return { L: JSON.stringify(L.map(d => [d.type, d.u || d.low, d.lane])), drawer_lock: value('drawer_lock') || 'none', carry_handle: !!value('carry_handle'), covered_drawers: !!value('covered_drawers'), n: L.length, bins: bins.length, fell: bins.filter(d => d.fell).length, apart: L.filter(d => d.apart === 'pull').length, one: L.filter(d => d.made === 'one_piece').length,
    label_style: value('label_holder') ? value('label_style') : '', joint_marks: value('assembly_marks') ? value('joint_marks') : '', lock_marks: lockOn() ? value('lock_marks') : '', [BUILD]: L.some(d => d.made) ? value(BUILD) : '', feet_style: value('feet') ? value('feet_style') : '', grid_extra_thickness: bins.length ? value('grid_extra_thickness') : 0, high: closedSize()[2] };
}
function tellOthers(was, asked) {
  const now = others(), out = [], fit = [], name = BEDS[state.bed].name.replace('Bambu Lab ', '');
  const went = (k, from, to) => was[k] !== now[k] && (from === undefined || was[k] === from) && (to === undefined || now[k] === to) && was[k] !== '' && now[k] !== '' && !(k in asked && JSON.stringify(asked[k]) === JSON.stringify(value(k)));
  const both = (a, b, A, B, one, many) => a && b ? `The ${A} and the ${B} ${many}` : a ? `The ${A} ${one}` : b ? `The ${B} ${one}` : '', say = (t, r) => { if (t) { out.push(t); if (r) fit.push(r); } };
  const c0 = went('carry_handle', true), c1 = went('carry_handle', false), l0 = went('drawer_lock', undefined, 'none'), l1 = went('drawer_lock', 'none');
  if (c0) say('The carry handle is gone: it needs a width and a depth of 4 or more.', /^no carry handle/); if (l0) say(`The lock is gone: ${value('grid_width') < 3 ? 'it needs a width of 3 or more' : '3 wide needs the usual walls and fronts for it'}.`, /^no lock/);
  say(both(c1, l1, 'carry handle', 'lock', 'is back.', 'are back.'));
  say(went('covered_drawers', false) ? 'The drawers are covered now, because thin and low drawers need it: the drawer above is their lid.' : went('covered_drawers', true) ? 'The drawers are open at the top again.' : '');
  if (was.n === now.n) {      // the handles, and what they mean for drawers in one piece
    const few = (n, one, more) => n < 2 ? now.bins < 2 ? `The drawer ${one}` : `One drawer ${one}` : n === now.bins ? `The drawers ${more}` : `${n} drawers ${more}`, lost = now.fell - was.fell, apart = now.apart - was.apart, asks = 'handle_style' in asked || 'handle_style_each' in asked;
    say(lost > 0 ? `${few(lost, 'has', 'have')} the standard handle now: the fold-out one ${value('grid_width') < 3 ? 'needs a width of 3 or more' : 'does not fit so low a drawer'}.` : lost < 0 && !now.fell && !asks ? `${few(-lost, 'has', 'have')} the fold-out handle again.` : '');
    say(apart > 0 && now.one < was.one ? `${few(apart, 'gets', 'get')} a separate front: the standard handle needs one.` : apart < 0 && now.one > was.one ? `${few(now.one - was.one, 'is', 'are')} in one piece again.` : '');
  }
  const n = went('joint_marks'), k = went('lock_marks', 'inlay') || went('lock_marks', 'engraved', 'inlay'), ink = n && now.joint_marks === 'color' || !n && now.lock_marks === 'inlay';
  if (n || k) say(`The ${n ? 'part names' : ''}${n && k ? ' and the ' : ''}${k ? 'lock symbols' : ''} ${ink ? 'print in a second color again.' : Fit.colorFits(BEDS[state.bed], value, n ? '' : 'use') ? `are engraved now, because the ${name} would have to change the filament many times for a second color.` : 'are engraved now: at this size there is no room on the plate for a second color.'}`, /^(part names|lock symbols) engraved/);
  say(went('label_style', 'raised', 'engraved') ? `The words on the labels are engraved now, because the ${name} holds one filament.` : went('label_style', 'engraved', 'raised') ? 'The words on the labels print in a second color again.' : '');
  say(went(BUILD, 'body_front', 'one_piece') ? 'The simple drawers are made in one piece again.' : went(BUILD, 'one_piece', 'body_front') ? `The simple drawers are made of two parts now: this size is too big for the ${name} in one.` : '');
  say(went('feet_style', 'printed', 'solid') ? `The feet are solid plastic now: ${feetWhy()}.` : went('feet_style', 'solid', 'printed') ? 'The feet are printed in rubber now.' : '', /^solid feet/);
  const mm = Math.round(now.high - was.high), up = mm > 0 ? 'higher' : 'lower';
  if (went('grid_extra_thickness') && was.L === now.L && Math.abs(mm) >= 1) say('covered_drawers' in asked || 'drawer_lock' in asked ? `The cabinet is ${Math.abs(mm)} mm ${up} now.` : `The floors of the drawers are ${now.grid_extra_thickness > was.grid_extra_thickness ? 'stronger' : 'lighter'} now, so the cabinet is ${Math.abs(mm)} mm ${up}.`);
  if (!out.length) return;
  const left = [...new Set(fitted)].filter(c => !fit.some(r => r.test(c))); $('fitchange').textContent = fitChanges = [left.length ? `Changed to fit: ${left.join(', ')}.` : '', ...poor()].filter(Boolean).join(' ');
  on.also(out.join(' '));
}
function done(tag, dragging) {
  noPreset();
  applyFit();
  marks();
  save(tag);
  request();
}
// the person's printers hold more or fewer filaments now (printplan.js); was: others() from before. The words on the labels follow, on every cabinet of the project, unless somebody chose them
function respooled(was) { if (was.label_style === others().label_style) return; if (hooks.holds) hooks.holds(); save(); syncControls(); request(); tellOthers(was, {}); }
function noPreset() { state.preset = null; for (const b of document.querySelectorAll('#presets button')) b.setAttribute('aria-pressed', 'false'); }

// ---------------------------------------------------------------- presets
function buildPresets() {
  $('presets').innerHTML = presets.filter(p => p.example).map(p => `<button type="button" class="card" id="pre-${esc(p.id)}" aria-pressed="${state.preset === p.id}"><img src="example_${esc(p.id)}.webp" alt="" width="72" height="54" onerror="this.hidden=true"><span><b>${esc(p.name)}</b><small id="pre-${esc(p.id)}-t">${esc(p.note)}</small></span></button>`).join('');
  for (const p of presets.filter(p => p.example)) $('pre-' + p.id).addEventListener('click', () => applyPreset(p));
}
async function applyPreset(p) {
  const kept = hooks.keep(), step = kept || hooks.anew && hooks.anew(); if (hooks.printer && hooks.printer()) state.bed = hooks.printer();
  state.params = {}; state.sprung = undefined; state.use = p.use || 'workshop'; state.load = p.load || 'medium'; state.name = '';
  for (const [k, v] of Object.entries(p.params)) if (defs.params.some(x => x.name === k)) state.params[k] = v;
  state.paint = Paint.clean(p.paint || {}, state.bed);      // (colors that were picked here made what was there somebody's own work: it is under My projects, and the example comes as its picture shows it)
  state.preset = p.id;
  applyFit();
  for (const b of document.querySelectorAll('#presets button')) b.setAttribute('aria-pressed', String(b.id === 'pre-' + p.id));
  syncControls();
  paintMeshes();
  save(null, step);
  shownKey = null;
  request();
  if (kept) on.also(`Yours is kept under My projects: ${kept.after.name}.`);
}

// ---------------------------------------------------------------- worker
const fmtInt = n => n.toLocaleString();

function defines() {
  const d = ['part="assembly"'];
  for (const [k, v] of Object.entries(settings())) d.push(`${k}=${Customizer.toScad(v)}`);
  return d;
}

// ---------------------------------------------------------------- render requests (latest wins)
// Every change shows at once: from units built before, else from OpenSCAD, and if that takes longer than Engine.WAIT from stretched units until it is there.
let shownKey = null, shownText = '', good = null, count = 0, asked = false, late = 0, standIn = 0;        // shownKey: the settings of the exact picture on screen; good: the last picture that worked
                                 // late: since when the picture lags behind the settings; standIn: the timer that ends that with a stretched picture
// which drawer stands open in the picture: the one worked on; null: the top one, as in the model. Not part of the design
let openWhich = null, openShown = null;
function showOpen(k) { if (k === openWhich) return; openWhich = k; queueMicrotask(() => { if (defs && openShown !== openWhich) request(); }); }      // (a change of the design in the same moment asks for the picture itself)
// The code on the back is the shortest link there is, and its rules come by themselves (linkmodel.js: load). Until they are there the picture shows without the code, so the back is built once and not twice
let noRules = false, coming = null;
const waits = () => value('back_code') === 'code' && !shortest() && !noRules;
function rulesCome() { coming = coming || LinkModel.load().then(ok => !!ok, () => false).then(ok => { coming = null; noRules = !ok; request(); }); }
function request() {
  if (exporting) { asked = true; return; }                     // (exportAll asks again when it is done)
  asked = false; openShown = openWhich;
  const set = openWhich === null ? settings() : { ...settings(), open_which: openWhich }, now = hooks.view ? hooks.view(set) : set, key = JSON.stringify(now), id = ++count;
  clearTimeout(standIn);
  if (key === shownKey) { busy = false; late = 0; banner(''); status(shownText, ''); if (hooks.still) hooks.still(); return; }      // already on screen
  if (waits()) { const p = Engine.quick(now, true); if (p) { showMesh(p); shownKey = null; } rulesCome(); if (engine === 'ready') { busy = true; status('Rendering…', 'busy'); } return; }
  const q = Engine.quick(now, true), t = performance.now();
  if (q) { showMesh(q); shownKey = null; late = 0; }
  else {
    if (!late) late = t;
    standIn = setTimeout(() => { const p = id === count && Engine.quick(now); if (p) { showMesh(p); shownKey = null; late = 0; } }, engine === 'ready' ? Math.max(0, late + Engine.WAIT - t) : 0);
  }
  if (engine === 'loading' && !q) Engine.recall(now).then(some => { const p = some && id === count && engine === 'loading' && Engine.quick(now, true); if (p) { clearTimeout(standIn); showMesh(p); shownKey = null; late = 0; } });      // (kept from an earlier visit: there before the engine is)
  if (engine === 'ready') { render(now, key, id); return; }
  if (engine === 'none') banner('This browser cannot build cabinets, so your changes do not show in the picture. A current Safari, Chrome or Firefox can.');
}
async function render(now, key, id) {
  busy = true;
  status('Rendering…', 'busy');
  try {
    const m = await Engine.view(now, m => { if (id === count) { clearTimeout(standIn); late = 0; showMesh(m); shownKey = null; } });
    if (id !== count) return;
    clearTimeout(standIn); late = 0;
    showMesh(good = m);
    showLog(m.log); backSaid = m.log; backNote();
    const warn = m.log.filter(l => /^WARNING/.test(l)).length;
    shownKey = key;
    busy = false;
    status(shownText = `Rendered in ${(m.ms / 1000).toFixed(2)} s · ${fmtInt(m.triangles)} triangles${warn ? ` · ${warn} warning${warn > 1 ? 's' : ''}` : ''}`, '');
    banner('');
    Engine.likely(nextSteps());
  } catch (err) {
    if (id !== count) return;
    // parts for printing took the engine away from this picture (render.js: rest). It is no longer being built, or an export would wait for it forever; it is asked for again when the parts are there
    if (err.message === 'cancelled') { busy = false; const again = () => { if (id !== count) return; if (making) setTimeout(again, 300); else request(); }; setTimeout(again, 300); return; }
    clearTimeout(standIn); late = 0;
    busy = false;
    if (good) showMesh(good);
    shownKey = null;
    showLog([err.message, ...(err.log || [])]);
    status('Not rendered: ' + err.message, 'err');
    banner('This combination does not work. The picture still shows the last one that did.', true);
  }
}
// The designs one tap away from this one, the likeliest first: the engine builds them ahead when it has nothing else to do.
let lastSet = [];                // names of the settings changed last
function nextSteps() {
  const out = [], L0 = drawersOf(), bed = BEDS[state.bed], n = L0.length, low = lowest();
  const add = (o, st = {}) => {
    const s2 = { ...state, ...st, params: { ...state.params, ...o } }, all = { ...Fit.auto(s2, k => k in s2.params ? s2.params[k] : rawDefault(k)), ...s2.params };
    const g = k => k in all ? all[k] : rawDefault(k); all[BUILD] = madeBy(g, s2); const L = Fit.limits(bed, g);
    if (g('grid_width') > L.width || g('grid_depth') > L.depth || g('num_drawers') > L.drawers || g('grid_width') < 1 || g('grid_depth') < 2 || g('num_drawers') < 1) return;
    out.push({ first: Object.keys(o).some(k => lastSet.includes(k)) ? 0 : 1, all: () => ({ ...all, ...onBack({ ...s2, no: window.Project ? Project.numberOf(state) : 1 }) }) });      // (another design has another code on its back; it is worked out when its turn comes)
  };
  // (first what cannot be shown by stretching)
  if (value('drawer_lock') !== 'none') add({ drawer_open: value('drawer_open') ? 0 : 110 });
  if (!value('handle_style_each').length) for (const h of ['flip_pull', 'original', 'none']) if (h !== value('handle_style') && (h !== 'flip_pull' || L0.some((_, k) => Fit.flipFits(value, k, L0)))) add({ handle_style: h });
  for (const k of ['covered_drawers', 'safe_edges', 'label_holder', 'feet', 'carry_handle']) if (k !== 'carry_handle' || value(k) || value('grid_width') > 3 && value('grid_depth') > 3) add({ [k]: !value(k) });
  add({ feet: true, feet_style: value('feet_style') === 'solid' ? 'push_in' : 'solid' });
  if (value('drawer_lock') !== 'none' || value('grid_width') > 2) add({ drawer_lock: value('drawer_lock') === 'none' ? 'blade' : 'none' });
  for (const d of [1, -1]) {
    add({ grid_width: value('grid_width') + d });
    add({ grid_depth: value('grid_depth') + d });
    if (d > 0 || n > 1) add(settingsFor(d > 0 ? [...L0, { ...L0[n - 1], text: '' }] : L0.slice(0, -1)));
    for (let k = n - 1; k >= 0; k--) { const to = Drawers.step(L0[k], d, low); if (to) add(settingsFor(L0.map((x, i) => i === k ? to : x))); }
  }
  return out.sort((a, b) => a.first - b.first).map(x => x.all);
}
function showLog(log) {
  $('log').textContent = (log || []).filter(l => !/^(Geometries in cache|Geometry cache size|CGAL Polyhedrons|CGAL cache|Total rendering time|Parsing design|Compiling design|Rendering Polygon|Saving design|Font|Fontconfig)/.test(l)).join('\n') || '—';
}

// ---------------------------------------------------------------- export
// every part of the design on the screen, and at the end what can be of use besides
let single = [];
function singleList() {
  const sel = $('xpart'), had = sel.value, part = defs.params.find(p => p.name === 'part');
  single = Plater.singles(paramValues(), { joiningKeys: Fit.joins(value), bed: state.bed, names: Labels.PARTS }, part && part.options ? part.options.map(o => o.value) : []);
  const opts = more => single.filter(x => x.more === more).map(x => `<option value="${esc(x.file)}">${esc(x.name)}</option>`).join(''), html = `<optgroup label="In this design">${opts(false)}</optgroup>${single.some(x => x.more) ? `<optgroup label="More">${opts(true)}</optgroup>` : ''}`;
  if (sel.dataset.html === html) return; sel.dataset.html = html; sel.innerHTML = html; if (single.some(x => x.file === had)) sel.value = had;
}
$('xstl').addEventListener('click', async () => {
  const e = single.find(x => x.file === $('xpart').value), msg = $('xmsg'); if (!e) return;
  if (engine !== 'ready') { msg.textContent = 'Still getting ready. Try again in a moment.'; return; }
  msg.textContent = `Making ${e.name}…`;
  const base = defines().filter(d => { const k = d.slice(0, d.indexOf('=')); return k !== 'part' && !(k in e.over); }), more = Object.entries(e.over).map(([k, v]) => `${k}=${Customizer.toScad(v)}`);
  try {
    const M = await Promise.all(e.parts.map(p => Engine.part([...base, ...more, `part=${JSON.stringify(p)}`, 'print_layout=true', `export_drawer=${e.drawer}`]))), bytes = Plater.joinSTL(M.map(m => m.bytes));
    if (!Host.files) msg.textContent = 'This device cannot save files from this page.';
    else {
      const r = await Host.files.save({ filename: e.file, data: new Blob([bytes], { type: 'model/stl' }) });
      msg.textContent = Host.said(r, `Saved ${e.file} (${(bytes.length / 1e6).toFixed(1)} MB).${e.parts.length > 1 ? ' Its small supports are in the file: leave the supports of your slicer off, and break them off by hand after printing.' : ''}`);
    }
  } catch (err) {
    if (err.message !== 'cancelled') { msg.textContent = 'This part cannot be made with these settings.'; showLog([err.message, ...(err.log || [])]); status('Part not made: ' + err.message, 'err'); }
  }
});
// ---------------------------------------------------------------- all parts, plated, as one 3MF
let exporting = false, exportCancel = false;
const paramValues = () => Object.fromEntries(defs.params.map(p => [p.name, value(p.name)]));
const joined = () => state.join && Fit.joins(value);       // the keys to join cabinets are wanted, and there is room for them
const planAll = () => Plater.partsPlan(paramValues(), { joiningKeys: joined(), paint: state.paint, bed: state.bed });
// What to print. pick: {mode: 'all'}, {mode: 'drawer', drawer: 0 = bottom} or {mode: 'parts', qty: {key: how many}}
let pick = { mode: 'all' };
const partKey = e => [e.part, e.drawer, ...(e.drawers || []), ...(e.per ? ['b' + e.over.bin_no] : [])].join('.');
function planNow() {
  const plan = planAll();
  if (pick.mode === 'parts') return plan.map(e => ({ ...e, qty: Math.min(e.qty, (pick.qty || {})[partKey(e)] ?? e.qty) })).filter(e => e.qty > 0);
  if (pick.mode !== 'drawer' || value('only_bins')) return plan;
  const k = Math.min(pick.drawer || 0, value('num_drawers') - 1);
  const own = plan.filter(e => (e.ks || []).includes(k)).map(e => ({ ...e, qty: e.per ? e.per[k] : 1 }));
  // the label and the fold-out handle print as a set for all drawers: here the set for this drawer alone
  const d = drawersOf()[k], one = Plater.partsPlan({ ...paramValues(), label_texts: Array.from({ length: k + 1 }, (_, i) => i === k ? d.text : '') }, { paint: state.paint, bed: state.bed });
  return [...own, ...one.filter(e => /^labels/.test(e.part) && (e.label ?? k) === k || (e.part === 'handles' && Drawers.grip(d) === 'apart' && (e.one ?? k) === k)).map(e => ({ ...e, over: { only_drawer: k }, ks: [k] }))];
}
// the filaments a list of parts needs, the ones for the most parts first, soft ones last: [Filaments.get(code)]
function filaments(plan) {
  const n = new Map(), add = (part, piece, q) => { const o = Paint.ofPart(part, piece), c = Paint.filament(state.paint, o.k, o.what, state.bed); n.set(c, (n.get(c) || 0) + q); };
  for (const e of plan) { add(e.part, e.piece, e.qty * 100); for (const sb of e.subs || []) add(sb.part, e.piece, 1); }
  return [...n].sort((a, b) => b[1] - a[1]).map(([c]) => Filaments.get(c)).sort((a, b) => (a.family === 'TPU') - (b.family === 'TPU'));
}
function showPlan(plates, oversize) {
  const el = $('xlist');
  if (!plates) {
    const plan = planNow(), count = plan.reduce((a, e) => a + e.qty, 0);
    el.innerHTML = plan.length ? `<p class="note">${count} part${count === 1 ? '' : 's'}.</p>` + (pick.mode === 'parts' ? '' : '<ol>' +
      plan.map(e => `<li>${esc(e.name)} ×${e.qty}</li>`).join('') + '</ol>') : '<p class="note">Pick at least one part.</p>';
    $('x3mf').disabled = !plan.length || exporting || !state.chosen; if (window.FitBoardUI) FitBoardUI.show();
    return;
  }
  el.innerHTML = (oversize.length ? `<p class="note warn">Too big for this printer’s bed: ${esc(oversize.join(', '))}. Each is on a plate of its own anyway.</p>` : '') +
    '<ol>' + plates.map(p => `<li><b>Plate ${esc(p.name)}</b>: ${Object.entries(p.parts).map(([k, v]) => esc(`${k} ×${v}`)).join(', ')}${p.why ? `<br><span class="note">${esc(p.why)}</span>` : ''}</li>`).join('') + '</ol>';
}
const fileName = t => t.trim().replace(/[^\p{L}\p{N} _.-]+/gu, '').replace(/\s+/g, '_').replace(/^\.+/, '').slice(0, 60);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const designName = () => fileName(state.name) || (value('only_bins') ? 'gridfinity_bins' : '') || `gridfinidrawer_${value('grid_width')}x${value('grid_depth')}x${value('num_drawers')}`;
// may this person save files here? If not, the Print tab says so.
async function savable(say) {
  if (Host.files === undefined) { say('One moment…'); await Promise.race([Host.filesKnown, sleep(8000)]); say(''); }
  if (!Host.files) on.noFiles(true);
  return !!Host.files;
}
// A list of parts in their print position: {meshes, hardware}. over: settings that are different for this; say(i, part): it is being made. One run at a time (making).
// st: the parts of another design (a whole state), not of the one on the screen
// own: (e, part) -> a promise of the part, for a spare part, also one of an older design (spare.js). st is its design then: a picture or a pattern on it is that design's, not the one on the screen
// Patterns and maps of these designs have to be here before anything is planned: without them the fronts would come out plain and flat, and nobody would know. Waits for them, or says why there is no file
const WAIT = 60000, MAPLESS = 'The heights of the map on this design are not here, so its fronts would come out flat. No file was made. Open Themes and load the map there, or open the project file it is in.', LIBLESS = 'The patterns of this design could not be loaded, so its fronts would come out plain. No file was made. This needs the internet: try again when you are online.';
async function patterns(states = [state]) {
  for (const s of states) {
    const t = s && s.paint && s.paint.theme; if (!t || !window.Theming) continue; const get = s === state ? value : valueOf(s), geo = () => Theming.geo(get, t); if (Theming.lib && Theming.whole(t, geo())) continue;
    let ok; try { ok = await Promise.race([(async () => { await Theming.load(); return Theming.prepare(t, geo()); })(), sleep(WAIT).then(() => { throw new Error('not in time'); })]); } catch (e) { console.warn(e); throw Object.assign(new Error('the patterns are missing'), { say: LIBLESS }); }
    if (!ok || !Theming.whole(t, geo())) throw Object.assign(new Error('a map is missing'), { say: MAPLESS });
  }
}
async function makeMeshes(plan, over, say, stopped, st, own, again) {
  if (plan.some(e => e.late)) { await patterns([st || state]); throw Object.assign(new Error('planned too early'), { say: 'The pattern of this design has only just arrived. Please press once more.', late: true }); }
  if (again) over = again.over; const meshes = [], hardware = [], base = again ? again.base : own ? [] : st ? Object.entries(settingsOf(st)).map(([k, v]) => `${k}=${Customizer.toScad(v)}`) : defines().filter(x => !/^part=/.test(x));
  const render = own ? (part, e) => own(e, part) : (part, e) => { const o = { ...over, ...e.over }; return Engine.part([...base.filter(d => !(d.slice(0, d.indexOf('=')) in o)), ...Object.entries(o).map(([k, v]) => `${k}=${Customizer.toScad(v)}`), `part=${JSON.stringify(part)}`, 'print_layout=true', `export_drawer=${e.drawer}`]); };
  // (one that cannot be made says which one it is: err.part)
  const named = (p, e) => { const q = p.catch(err => { if (err.message !== 'cancelled' && !err.part) err.part = e.name; throw err; }); q.catch(() => {}); return q; };
  const todo = plan.map(e => [render(e.part, e), ...(e.subs || []).filter(sb => !sb.art).map(sb => render(sb.part, e))].map(p => named(p, e)));
  for (let i = 0; i < plan.length; i++) {
    const e = plan[i];
    say(i, e);
    const m = await todo[i][0];
    if (stopped()) throw new Error('cancelled');
    const mesh = Plater.parseSTL(m.bytes); mesh.note = Where.note(m.log);
    for (const l of m.log) { const h = /carry handle: (hinge pins are .*)"?$/.exec(l); if (h && !hardware.length) hardware.push('Hardware: ' + h[1].replace(/"$/, '') + '.'); }
    // parts printed together with this one (printed-in TPU feet): same print pose, so keep the shared origin
    mesh.subs = [];
    for (const sb of (e.subs || []).filter(sb => !sb.art)) {
      const ms = await todo[i][1 + e.subs.indexOf(sb)];
      if (stopped()) throw new Error('cancelled');
      mesh.subs.push(Plater.parseSTL(ms.bytes, mesh.centre));
    }
    // a picture on it (artwork.js): its colors are cut out of the finished part
    const whole = Plater.spread(e) ? Plater.joined(mesh) : mesh, art = e.art && await named(Artwork.cut(e, whole, st || state), e); if (stopped()) throw new Error('cancelled');
    meshes.push(art || whole);
    // (a panel of the cabinet can be wanted again for a printer whose numbers are known: see held())
    if (FitBoard.PANELS.includes(e.part)) { const d = st || { paint: JSON.parse(JSON.stringify(state.paint)), bed: state.bed, params: { ...state.params } }, had = new Map(); meshes[i].held = { design: d, make: o => { const k = JSON.stringify(o); if (!had.has(k)) { const p = makeMeshes([e], {}, () => {}, () => false, st, own ? (x, part) => own({ ...x, over: { ...x.over, ...o } }, part) : undefined, { base, over: { ...over, ...o } }).then(r => r.meshes[0]); had.set(k, p); p.catch(() => had.delete(k)); } return had.get(k); } }; }
  }
  return { meshes, hardware };
}
// Snug or easy (fitboard.js: hold)? Everything is planned and shown with the easy shape; only the print file gets the other one, which has the same size and lies the same way. So no design, link or plan knows of it,
// and a cabinet that is half printed when its printer gets its numbers goes on as it is.
async function held(plan, meshes, hold, say) {
  const todo = hold ? plan.map((e, i) => [i, meshes[i].held && hold(meshes[i].held.design)]).filter(([, h]) => h && h.hold === 'snug') : []; if (!todo.length) return meshes;
  const mine = !exporting, out = meshes.slice(); if (mine) { while (making) await sleep(100); making = true; }
  try { let n = 0; for (const [i, h] of todo) { if (say) say(`Fitting the cabinet to your printer: ${++n} of ${todo.length}`); out[i] = await meshes[i].held.make({ joint_hold: 'snug', ...(h.fit ? { joint_fit: h.fit } : {}) }); } } finally { if (mine) making = false; }
  return out;
}
// The printer's settings for a file. A file without them has no colors and no printer in it, so rather none: err.say is what to tell the person
async function presets3mf(f) {
  for (let again = false; ; again = true) try { const r = await fetch(`profiles/${f}`); if (!r.ok) throw new Error(String(r.status)); return await r.json(); } catch (e) {
    if (again) throw Object.assign(new Error(`profiles/${f}: ${e.message}`), { say: 'The settings of your printer did not load. Check your internet connection, then try again.' }); await sleep(700); }
}
// the words that say where each part goes (where.js). extra.to: for each part of the plan the places of its pieces, in the order in which they lie on the plates; extra.say(text): what it does now
const placed = async (L, plan, extra) => { if (extra.to && extra.to.some(l => l.some(Boolean))) L.placed = await Where.mark(L, plan, extra.to, (stl, scad) => Engine.mark(stl, scad).then(m => m.bytes), Plater, n => { if (extra.say) extra.say(`Putting its number on each part: ${n}`); }); };
// the 3MF for one printer, with its own Bambu Studio settings, so the file opens with the right printer, materials and colours
async function write3mf(plan, meshes, key, extra) {
  // (whose heights and maps are in a theme has to stand in the file)
  { const on1 = (extra || {}).paint || state.paint, t = window.Topo && on1 && on1.theme, l = t ? [t.id ? t : null, ...Object.values(t.one || {})].filter(Boolean).map(r => Topo.notes(r)).filter(Boolean) : []; if (l.length && !(extra || {}).description) extra = { ...extra, description: ['Every part of a GridfiniDrawer cabinet, in print orientation, plated by the configurator.', ...new Set(l.flatMap(n => [...n.lines, n.sell]).filter(Boolean))].join('\n') }; }
  meshes = await held(plan, meshes, extra.hold, extra.say);
  if (Printers.get(key)) return writeOther(plan, meshes, key, extra);
  const bed = { ...BEDS[key] }, pid = bed.profile === undefined ? key : bed.profile;
  const profile = await presets3mf(`${pid}.json`);
  let L = Plater.layout(plan, meshes, bed, { profile, paint: state.paint, bed: key, ...extra });
  if (L.filaments.some(f => f.maker)) L = Plater.layout(plan, meshes, bed, { profile: { ...profile, more: await presets3mf(`more/${pid}.json`) }, paint: state.paint, bed: key, ...extra });
  await placed(L, plan, extra); if (extra.fit) FitBoard.apply(L, extra.fit);
  if (extra.ground && L.spec.project) L.spec.project.curr_bed_type = extra.ground;      // (the plate that lies in this printer)
  return { L, profile, bytes: await Plater.zip(Plater.build3MF(L.spec), Plater.browserDeflate, extra.stream ? Plater.browserStream : null), ext: '.3mf', type: 'model/3mf', open: 'Open it in Bambu Studio' };
}
// the same for a printer of another maker (slicers.js): one 3MF, or several in a .zip
async function writeOther(plan, meshes, key, extra) {
  const slicer = MyPrinters.slicer(key), json = f => presets3mf(`${Slicers.V[slicer].from || 'orca'}/${f}.json`), own = Slicers.kind(slicer) === 'project';
  const [prof, general] = own ? await Promise.all([json(key), json('general')]) : [null, null], L = Plater.layout(plan, meshes, { ...BEDS[key] }, { profile: null, paint: state.paint, bed: key, ...extra }); await placed(L, plan, extra); if (extra.fit) FitBoard.apply(L, extra.fit);
  const F = Slicers.files(L, { bed: key, shape: BEDS[key], slicer, prof, general, unit: MyPrinters.unit(key) }), told = F.filter(f => f.note).map(f => F.length > 1 ? `${f.name}.3mf: ${f.note}` : f.note), pack = f => Plater.zip(f, Plater.browserDeflate, extra.stream ? Plater.browserStream : null);
  if (told.length) L.tip = [L.tip, ...told].filter(Boolean).join(' ');
  if (F.length === 1) return { L, profile: prof, bytes: await pack(F[0].files), ext: '.3mf', type: 'model/3mf', open: Slicers.open(key, slicer, F) };
  const all = { 'READ ME.txt': Slicers.readme(L, F, key, slicer) }; for (const f of F) { const z = await pack(f.files); all[`${f.name}.3mf`] = z instanceof Blob ? new Uint8Array(await z.arrayBuffer()) : z; }
  return { L, profile: prof, bytes: await Plater.zip(all, null, null), ext: '.zip', type: 'application/zip', open: Slicers.open(key, slicer, F) };
}
// for printplan.js; the picture has workers of its own and goes on meanwhile
async function makeParts(plan, over, say, stopped, st, own) {
  while (engine === 'loading') { if (stopped()) throw new Error('cancelled'); await sleep(200); }
  if (engine === 'none') throw new Error('no engine');
  while (making) { if (stopped()) throw new Error('cancelled'); await sleep(100); }
  making = true;
  try { return await makeMeshes(plan, over, say, stopped, st, own); } catch (e) { Engine.stop(); throw e; } finally { making = false; }
}
// just: only for this file, what to print (like pick)
async function exportAll(just) {
  const msg = $('xprog'), was = pick;
  if (!state.chosen) { msg.textContent = 'Choose your printer first.'; return; }
  if (!await savable(t => { msg.textContent = t; })) return;
  if (engine !== 'ready') { msg.textContent = 'Still getting ready. Try again in a moment.'; return; }
  if (exporting) return;
  exporting = true; exportCancel = false;
  $('x3mf').disabled = true; $('xcancel').hidden = false;
  const t0 = performance.now(); if (just && just.mode) pick = just;
  try {
    if (value('back_code') === 'code') await LinkModel.load();        // (onBack: the code must not change between two parts)
    while (busy || making) await sleep(100);        // let the view's render or the planner's parts finish
    making = true;
    if (state.paint && state.paint.theme && window.Theming) { msg.textContent = 'Waiting for the pattern …'; await patterns(); }
    const plan = planNow();
    const { meshes, hardware } = await makeMeshes(plan, {}, (i, e) => {
      msg.textContent = `Making part ${i + 1} of ${plan.length}: ${e.name}`;
      status(`Exporting: part ${i + 1} of ${plan.length}`, 'busy');
    }, () => exportCancel);
    msg.textContent = 'Placing the parts on plates…';
    const { L, bytes, ext, type, open } = await write3mf(plan, meshes, state.bed, { ...(window.PrintPlan ? PrintPlan.kit.groundOf('', state.bed) : {}), hardware, to: Where.toOf(plan, `${Project.now.active}#1`), say: t => { msg.textContent = t; } });
    const name = `${designName()}${pick.mode === 'drawer' ? `_drawer_${Drawers.no(Math.min(pick.drawer || 0, value('num_drawers') - 1), value('num_drawers'))}` : pick.mode === 'parts' ? '_parts' : ''}${ext}`;
    window.gfdExport = { bytes, name, plates: L.plates, notes: L.notes, ms: performance.now() - t0 };
    showPlan(L.plates, L.oversize);
    const count = plan.reduce((a, e) => a + e.qty, 0), nc = L.filaments.length;
    const what = `${count} part${count > 1 ? 's' : ''} on ${L.plates.length} plate${L.plates.length > 1 ? 's' : ''}, ${nc} filament${nc === 1 ? '' : 's'}, ${(bytes.length / 1e6).toFixed(1)} MB, ${((performance.now() - t0) / 1000).toFixed(0)} s`;
    const r = await Host.files.save({ filename: name, data: new Blob([bytes], { type }) });
    msg.textContent = Host.said(r, `Saved ${name}: ${what}. ${Printers.get(state.bed) ? open : 'Open it in Bambu Studio; each plate is ready to slice.'}${L.tip ? ' ' + L.tip : ''}`);
    status(r === '' ? 'Export cancelled' : 'Exported all parts', '');
  } catch (err) {
    msg.textContent = err.message === 'cancelled' ? 'Cancelled.' : err.say ? err.say : Engine.lost(err) ? 'Not exported. This needs the internet. Try again when you are online.' : err.say || (err.part ? `Not exported. ${err.part} cannot be made with these settings.` : 'Not exported. This combination of settings cannot be made.');
    if (err.message !== 'cancelled') showLog([err.message, ...(err.log || [])]);
    status(err.message === 'cancelled' ? 'Export cancelled' : 'Export failed', err.message === 'cancelled' ? '' : 'err');
    Engine.stop();
  }
  making = false; exporting = false; pick = was;
  $('x3mf').disabled = false; $('xcancel').hidden = true;
  if (asked) request();
}
// ---------------------------------------------------------------- use, printer, weight: they set starting values and limits
$('use').innerHTML = Object.entries(Fit.USES).map(([k, u]) => `<option value="${k}">${esc(u.name)}</option>`).join('');
$('xbed').innerHTML = '<option value="" disabled>Choose your printer</option>' + Object.entries(BEDS).map(([k, b]) => `<option value="${k}">${esc(b.name)}</option>`).join('');      // (what one sees of it: printer_ui.js)
const bedOption = k => { if (![...$('xbed').options].some(o => o.value === k)) $('xbed').append(new Option(BEDS[k].name, k)); };       // (a printer of one's own)
function setPrinter(k) { if (!Fit.know(k)) return; bedOption(k); $('xbed').value = k; $('xbed').dispatchEvent(new Event('change')); }
// what would have to change for another printer, in words: only what one sees of the cabinet
function wouldChange(k) {
  if (!Fit.know(k)) return []; const st = JSON.parse(JSON.stringify(state)); st.bed = k; st.chosen = true; const l = [...new Set(fitState(st).filter(c => BIG.includes(c.k)).map(c => c.t))], more = hooks.would ? hooks.would(k, BIG) : [], name = more.length && l.length ? hooks.who() + ': ' : '';
  return [...name ? [name + l.join(', ')] : l.map(t => t[0].toUpperCase() + t.slice(1)), ...more];      // (the other cabinets of the project too: project.js)
}
const BIG = ['grid_width', 'grid_depth', 'num_drawers', 'bin_units', 'drawer_bin_units', 'drawer_lock', 'carry_handle', 'drawer_things', 'own_drawer_things'];
$('load').innerHTML = Object.entries(Fit.LOADS).map(([k, l]) => `<option value="${k}">${esc(l.name)}</option>`).join('');
// every setting that differs from the .scad's own defaults: the automatic ones, then the user's
const settingsOf = st => { const raw = n => n in st.params ? st.params[n] : rawDefault(n); return { ...Fit.auto(st, raw), ...st.params, [BUILD]: valueOf(st)(BUILD), ...onBack(st) }; };
function settings() { return { ...automatic(), ...state.params, [BUILD]: value(BUILD), ...onBack(state) }; }
// the QR code outside on the back (backcode.js): the code of this very design, without its name
// what the page says about the outside of the back; backSaid: the model's messages of the last picture (what found room)
let backSaid = null;
function backNote() { $('backcode').value = value('back_code'); $('backcodenote').textContent = BackCode.hint(value, backSaid, state.paint, state.bed); Experimental.back(true); }
// the shortest link there is: a smaller code has bigger dots. Until its rules have come (linkmodel.js: load) a longer one that opens the same stands there; then the picture is made again
const shortest = () => !!(window.LinkRefs && window.LinkWords);
const numbered = (d, no) => no > 1 ? { ...d, params: { ...d.params, cabinet_number: no } } : d;      // (the code on the back of cabinet 2 opens as cabinet 2)
function onBack(st) {
  if (waits() && st === state) return BackCode.extra(n => n === 'back_code' ? 'link' : valueOf(st)(n), null, st.paint, st.bed);      // (without rows: render.js leaves the code out)
  return BackCode.extra(valueOf(st), bare => ShareCode.encode(numbered(D.forLink({ ...st, name: '', ...(bare && st.paint && st.paint.theme ? { paint: { ...st.paint, theme: undefined } } : {}) }, '', true), window.Project ? Project.numberOf(st) : 1)), st.paint, st.bed);
}
// Bring the size within the printer's reach and say what changed.
// The value of a setting if these were changed too (nothing is changed yet).
function ifSet(over) {
  return look({ ...state, params: { ...state.params, ...over } });
}
const printable3 = get => Rules.prints(get, state.bed), tooLow = Rules.tooLow, lowest = (get = value) => Rules.lowest(get);
const lockOn = () => value('drawer_lock') !== 'none';
// Bring the settings within what the model and the printer can do, and say what changed.
// values of older versions that work badly, in words
const poor = () => Object.entries(state.params).map(([k, v]) => { const p = defs.params.find(x => x.name === k); return p ? Labels.poor(p, v) : ''; }).filter(Boolean);
let fitChanges = '', fitted = [];      // fitted: the same, one by one
// why rubber feet cannot be printed into the bottom, or ''
const feetWhy = () => Rules.feetWhy(value, state.bed);
// makes a design fit its printer. -> what had to change, in words, with the drawers that go by name (sets.js)
const fitState = st => Cabs.fit(st), Cabs = Sets(() => D, () => window.Looks, () => defs.params);
// Somebody's own cabinet that is not what its printer can make (an older page could leave one like that, too high by a little): it stays as it was saved. left says what would have to change, and desk.js shows that beside it, until
// they tap Make it fit, or change something that has to do with it. own: it was just opened, as it was saved
let left = null;
function fitNow(own) {
  if (own || left) { const l = fitState(JSON.parse(JSON.stringify(state))), same = c => left.some(x => x.rule === c.rule); if (l.length && (own || l.every(same))) { left = l; return []; } }
  left = null; return fitState(state).map(c => c.t);
}
// what was wrong is made right. Of two ways the one that loses fewer drawers: floors for the weight, as a new cabinet has them, can be all that it takes
const FLOORS = ['grid_extra_thickness', 'open_pockets', 'closed_floor', 'low_drawers'], mending = () => { const way = drop => { const st = JSON.parse(JSON.stringify(state)), was = valueOf(st)('grid_extra_thickness'); if (drop) for (const k of FLOORS) delete st.params[k]; const l = fitState(st), now = valueOf(st)('grid_extra_thickness'); return { st, n: Drawers.list(valueOf(st)).length, l: [...new Set([...(drop && now !== was ? [`drawer floors ${was} to ${now} mm`] : []), ...l.map(c => c.t)])] }; }, a = way(false), b = way(true); return b.n > a.n ? b : a; };
function mend() { if (!left) return []; const m = mending(); state.params = m.st.params; state.sprung = m.st.sprung; show(); save(null); return m.l; }
function applyFit(own) {
  const bed = BEDS[state.bed], changes = fitNow(own);
  const L = Fit.limits(bed, value);
  for (const [name, max] of [['grid_width', L.width], ['grid_depth', L.depth], ['num_drawers', L.drawers], ['bin_units', L.units]])
    for (const el of [$('p-' + name), $(`p-${name}-n`)]) if (el) el.max = max;
  const cf = Fit.colorFits(bed, value), cu = Fit.colorFits(bed, value, 'use');
  const m = markings(), big = what => `This cabinet is too big for ${what} in a second color: the biggest part leaves no room beside it for the tower the printer needs when it changes colors. `;
  for (const o of $('ink').options) o.disabled = o.value === 'color' && !cf;
  for (const o of $('useink').options) o.disabled = o.value === 'engraved' && !lockOn();
  $('ink').value = m.names; $('useink').value = m.use;
  $('inknote').textContent = (cf ? '' : big('names')) + (m.names === 'color' && (bed.hand || !MyPrinters.unit(state.bed)) && Printers.get(state.bed) ? 'You would have to change the filament by hand many times: engraved is easier. ' : '') + { color: 'DRAWER LEFT, CABINET TOP and so on, in a second color. Pick it under Colors. New: a number before the name says where the part goes, 2-3 for cabinet 2, drawer 3 (experimental).', engraved: 'DRAWER LEFT, CABINET TOP and so on, cut into the surface. New: a number before the name says where the part goes, 2-3 for cabinet 2, drawer 3 (experimental).', none: 'The parts carry no names. The instructions still show which is which.' }[m.names] + (m.names === 'color' && Printers.pair(state.bed) && value('feet') && value('feet_style') === 'printed' ? ` On the bottom of the cabinet the names are cut in: the ${Printers.get(state.bed).n} has two toolheads, and the rubber feet take the second one.` : '');
  backNote();
  $('h-useink').textContent = lockOn() ? 'Lever and lock symbols' : 'Lever symbols';
  $('useinkwhy').textContent = `For everyday use. They show how to ${lockOn() ? 'open the lock and ' : ''}take a drawer out.`;
  const levers = m.lever ? 'The unlock levers print in a second color.' : 'The unlock levers stay plain.';
  $('useinknote').textContent = !lockOn() ? `${levers} Engraved is only for lock symbols, and this cabinet has no lock.`
    : m.use === 'color' && !cu ? 'The unlock levers print in a second color. Pick it under Colors. The lock symbols on top are engraved: a top this big leaves no room on the plate for changing colors.'
    : m.use === 'color' ? 'The unlock levers and the lock symbols print in a second color. Pick it under Colors.'
    : `${{ inlay: 'The lock symbols print in a second color.', engraved: 'The lock symbols are cut into the surface.', none: 'No lock symbols.' }[value('lock_marks')]} ${levers}`;
  const fin = Fit.feetIn(bed, value);
  const pf = $('p-feet_style');
  if (pf) for (const o of pf.options) if (o.value === 'printed') { o.dataset.t = o.dataset.t || o.textContent; o.disabled = !fin; o.textContent = o.dataset.t + (!fin ? ` (${feetWhy()})` : bed.late ? `. About ${bed.late} longer on the ${Rules.nameOf(state.bed)} than pushed in` : ''); }
  $('use').value = state.use; bedOption(state.bed); $('xbed').value = state.chosen ? state.bed : ''; if (window.PrinterPick) PrinterPick.show(); $('load').value = state.load;
  const small = state.use === 'carry' && (value('grid_width') < 3 ? 'The lock needs a width of 3 or more, the handle 4, so they are off.' : value('grid_width') < 4 ? 'The handle needs a width of 4 or more, so it is off.' : value('grid_depth') < 4 ? 'The handle needs a depth of 4 or more, so it is off.' : '');
  $('usenote').textContent = value('only_bins') ? 'Bins that fit the drawer you have. No cabinet.' : Fit.USES[state.use].note + (small ? ' ' + small : '');
  $('fitnote').textContent = value('only_bins') ? (state.chosen ? '' : 'Choose your printer, so every bin fits its bed.') : (state.chosen ? '' : 'Choose your printer, so the cabinet fits its bed. ') + `Makes cabinets up to ${L.width} squares wide and ${L.depth} deep. At this size: up to ${L.drawers} drawer${L.drawers > 1 ? 's' : ''} of these heights.`;
  fitted = changes; fitChanges = changes.length ? `Changed to fit: ${[...new Set(changes)].join(', ')}.` : '';
  fitChanges = [fitChanges, ...poor()].filter(Boolean).join(' ');
  if (told.length) { fitChanges = [...told, fitChanges].filter(Boolean).join(' '); told = []; }
  $('fitchange').textContent = fitChanges;
  $('loadnote').textContent = !drawersOf().some(d => d.type === 'bins' && d.bottom === 'gridfinity') ? 'The bottoms of the drawers are made for this weight.' : `Drawer floors: ${value('open_pockets') ? `${Math.round((4.65 + value('grid_extra_thickness')) * 10) / 10} mm deep${value('closed_floor') ? ', closed at the bottom' : ''}` : 'solid'}. A full 4 × 4 drawer of screws is about 3 kg (6 lb).`;
  for (const p of presets.filter(x => x.example)) {
    const b = $('pre-' + p.id); if (!b) continue;
    const get = n => n in p.params ? p.params[n] : rawDefault(n), l = Fit.limits(bed, get);
    b.disabled = get('grid_width') > l.width || get('grid_depth') > l.depth || get('num_drawers') > l.drawers;
    $(`pre-${p.id}-t`).textContent = b.disabled ? 'Too big for your printer.' : p.note;
  }
  if (changes.length) syncControls();
  return changes;
}
// (another printer alone does not make an example somebody's own work, also when the example had to become smaller for it)
function setupChanged(printer) { if (!printer) noPreset(); applyFit(); syncControls(); save(); request(); }
$('use').addEventListener('change', () => {
  state.use = $('use').value;
  for (const u of Object.values(Fit.USES)) for (const k of Object.keys(u.params)) delete state.params[k];   // the new use decides these
  setupChanged();
});
$('xbed').addEventListener('change', () => { const was = others(); state.bed = $('xbed').value; state.chosen = true; paintMeshes(); setupChanged(true); tellOthers(was, {}); });
$('load').addEventListener('change', () => {
  const was = others(); state.load = $('load').value; for (const k of ['grid_extra_thickness', 'open_pockets', 'closed_floor', 'low_drawers']) delete state.params[k];
  setupChanged(); tellOthers(was, {});
});
// The two kinds of markings: names for putting it together, and symbols for everyday use: the slider levers and the lock symbols. use '': a mix, from All settings or an old design.
function markings() {
  const lever = Paint.leverInk(value), lock = lockOn() ? value('lock_marks') : '', most = Fit.colorFits(BEDS[state.bed], value, 'use') ? 'inlay' : 'engraved';      // most: as much color as the lock symbols can have
  return { names: value('assembly_marks') ? value('joint_marks') : 'none', lever, lock: value('lock_marks'), use: lever ? (!lock || lock === 'inlay' || lock === most ? 'color' : '') : !lock ? 'none' : lock === 'inlay' ? '' : lock };
}
// keeps what is not said: names, lever (true: in color), lock
function setMarks({ names, lever, lock }) {
  const P = state.params, put = (k, v) => { if (v === defaultOf(k)) delete P[k]; else P[k] = v; };
  if (names) { delete P.assembly_marks; if (names === 'none') P.assembly_marks = false; put('joint_marks', names === 'color' ? 'color' : 'engraved'); }
  delete P.lever_marks; delete P.lock_marks;
  if (Paint.leverInk(value) !== lever) P.lever_marks = lever ? 'color' : 'none';
  put('lock_marks', lock);
  setupChanged();
}
$('ink').addEventListener('change', () => setMarks({ ...markings(), names: $('ink').value }));
$('backcode').addEventListener('change', () => set('back_code', $('backcode').value, true));
$('useink').addEventListener('change', () => { const u = $('useink').value; setMarks({ lever: u === 'color', lock: { color: Fit.colorFits(BEDS[state.bed], value, 'use') ? 'inlay' : 'engraved', engraved: 'engraved', none: 'none' }[u] }); });
$('xjoin').addEventListener('change', () => { state.join = $('xjoin').checked; save(); });
$('x3mf').addEventListener('click', () => exportAll());
$('xcancel').addEventListener('click', () => { exportCancel = true; Engine.stop(); });
$('xcopy').addEventListener('click', async () => {
  const set = {};
  for (const [k, v] of Object.entries(settings())) set[k] = typeof v === 'string' ? v : Customizer.toScad(v);
  const { json, cli } = Customizer.copyText(set, settings());
  try {
    await navigator.clipboard.writeText(`# OpenSCAD Customizer parameter set (save as gridfinidrawer.json next to the .scad)\n${json}\n\n# or on the command line:\n${cli}\n`);
    $('xmsg').textContent = 'Copied a Customizer parameter set and the matching command line.';
  } catch (_) { $('xmsg').textContent = 'The clipboard isn’t available here.'; }
});
const plain = () => applyPreset({ ...presets[0], paint: {} });      // (a new design has nothing of the one before it, also not its colors)
// the example that the design on screen still is, whatever the printer: a printer is chosen for oneself, not for a design. null: it is somebody's own work.
// A name, a color, a theme or a picture makes it their own as much as another size does (looks: everything that is painted, in one text)
const looks = (q, bed = state.bed) => JSON.stringify(sorted(Paint.clean(q || {}, bed)));
const bareOne = st => { const { bed, chosen, preset, name, shelf, sprung, ...o } = D.write(st); return JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([n]) => n !== 'drawer_open').sort()) : v); };
let exampleOf = [null, null];
function example() {
  if (!D || !presets.length) return null; const now = JSON.stringify(state); if (exampleOf[0] === now) return exampleOf[1]; let hit = null;
  const like = state.name ? [] : presets.filter(p => looks(p.paint) === looks(state.paint));
  if (state.preset) hit = like.find(p => p.id === state.preset) || null; else { const mine = bareOne(state); hit = like.find(p => { try { const t = D.read({ v: 1, defaults: ShareCode.DEFAULTS.length - 1, use: p.use || 'workshop', load: p.load || 'medium', params: p.params }, state.bed); Rules.fit(D, defs.params, t); return bareOne({ ...state, ...t, paint: state.paint, join: state.join }) === mine; } catch (_) { return false; } }) || null; }
  exampleOf = [now, hit]; return hit;
}

// ---------------------------------------------------------------- saving
// Undo: every finished change leaves a copy of the design from before it, and the saved design it changed (if any) from before it.
// Saved designs live in designs.js; hooks.design(id, d) puts one back (d null: takes it away).
const hist = [], future = [], hooks = { design() {}, keep() { return null; } };      // keep: one's own design goes into the list before another takes its place (null: nothing to keep)
// The workspace for large screens adds more of them (project.js, stage.js): at() and step(entry): which cabinet of the project a step belongs to; view(settings): the settings for the picture only; stands(): value(), with the floor base that is really under this cabinet;
// place(box), frame(front), paint(): ground and light, the camera, and drawing, when the cabinet is one of several or something in it is selected
let cur = null, lastTag = null, lastTime = 0, visit = null;
// two copies of the design that say the same: the order in which its choices were made does not count
const sorted = x => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sorted(x[k])])) : x, alike = (a, b) => a === b || a.length === b.length && JSON.stringify(sorted(JSON.parse(a))) === JSON.stringify(sorted(JSON.parse(b)));
// everything that is changed until within(null) is one step for Undo, however long it takes: one visit to the picker, with all the colors that were tried there
const within = name => { visit = name ? `${name} ${Date.now()}` : null; lastTag = null; };
function store(k, v) { try { localStorage.setItem(k, v); return true; } catch (_) { PartStore.yield(); return false; } }      // (no room: the kept parts go first)
// (with the cabinet of the project it is: project.js writes the project by itself, and without room only one of the two may arrive)
// wrote: it is in the browser. Without room the small pictures of the projects go first (project.js: hooks.room); if that does not help, what was kept last stays, and project.js says so at once
let camefrom = '', wrote = true; const keepState = () => { const t = JSON.stringify({ ...D.write(state), of: hooks.of && hooks.of() }), put = () => store(STORE, t); wrote = put() || !!hooks.room && hooks.room() && put(); };
// op: {id, before, after}, a change to the list of saved designs
function save(tag, op) {
  if (hooks.settle) try { hooks.settle(); } catch (e) { reportError(e); }      // (a theme's plain colors follow the cabinet: theming.js. Whatever goes wrong with how it looks, a change is always kept)
  const s = JSON.stringify(state), t = Date.now();
  keepState();
  if (cur === null) cur = s;
  if (!tag && !op) tag = visit;
  if (!op && s !== cur && alike(s, cur)) cur = s;              // (nothing to take back)
  if (s !== cur || op) {
    const more = !op && tag && tag === lastTag && (tag === visit || t - lastTime < 2000), last = hist[hist.length - 1];
    if (more && last && !last.op && alike(last.s, s)) { hist.pop(); tag = null; }      // (back to where it began)
    else if (!more) { hist.push({ s: cur, op, at: hooks.at && hooks.at() }); if (hist.length > 100) hist.shift(); }
    future.length = 0;
    cur = s; lastTag = tag || null; lastTime = t;
  }
  on.changed();
}
// a change of the project that comes from the step just made (another printer: project.js) belongs to that step: one Undo for both
function also(op) { const e = hist[hist.length - 1]; if (!e || e.op && e.op.id !== op.id) { save(null, op); return; } if (!e.op) e.op = op; future.length = 0; on.changed(); }
function step(from, to) {
  if (!from.length || exporting) return;
  if (hooks.step) hooks.step(from[from.length - 1]);           // (of several cabinets in a project: the one it belongs to comes first)
  const e = from.pop(), op = e.op;
  to.push({ s: cur, op: op && { id: op.id, before: op.after, after: op.before }, at: hooks.at && hooks.at() });
  if (op) hooks.design(op.id, op.before);
  if (e.s !== cur) { Object.assign(state, { sprung: undefined }, JSON.parse(e.s)); show(true); }
  cur = JSON.stringify(state); lastTag = null;
  keepState();
  on.changed();
}
const undo = () => step(hist, future), redo = () => step(future, hist);
// the page as state says. own: as it was saved
function show(own) {
  $('xjoin').checked = state.join;
  paintMeshes();
  for (const b of document.querySelectorAll('#presets button')) b.setAttribute('aria-pressed', String(b.id === 'pre-' + state.preset));
  applyFit(own); syncControls(); request();
}
// a design from a file or from the list: it becomes the present one, as one step for Undo
function open(o, op, bed, own) { const { told: t, ...st } = D.read(o, bed); Object.assign(state, st); told = t; show(own); save(null, op); }
// another cabinet of the project in place of this one (project.js): no step for Undo
function swap(o) { const { told: t, ...st } = D.read(o, state.chosen ? state.bed : undefined); Object.assign(state, st); told = t; show(true); cur = JSON.stringify(state); lastTag = null; keepState(); on.changed(); }
// take over a design of any age (design.js); told: what had to be changed for it
let told = [];
function adopt(o) { const { told: t, ...st } = D.read(o); Object.assign(state, st); told = t; }
function restore(hotData) {
  let s = hotData && hotData.state;
  if (!s) try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (_) {}
  if (!s || typeof s !== 'object') return false; if (typeof s.of === 'string') camefrom = s.of;
  // (an example that nobody has touched, from before the design of today: the example as it is now. One in colors of somebody's own is theirs: project.js keeps it)
  const p = s.preset && !s.name && !Object.keys(s.colours || {}).length && ShareCode.madeWith(s) < ShareCode.NOW && presets.find(p => p.id === s.preset && looks(p.paint, s.bed) === looks(s.paint, s.bed)); if (p) s = { v: 1, defaults: ShareCode.DEFAULTS.length - 1, preset: p.id, use: p.use || 'workshop', load: p.load || 'medium', params: p.params, paint: p.paint || {}, bed: s.bed, chosen: s.chosen };
  try { adopt(s); } catch (_) { return false; }      // (from a later version of the page)
  return true;
}

// ---------------------------------------------------------------- start
async function start(hotData) {
  try {
    // (and every script of the page has to be there: the ones after this one are what on.ready() starts)
    const here = document.readyState === 'loading' ? new Promise(r => addEventListener('DOMContentLoaded', r, { once: true })) : null;
    const [src, pre] = await Promise.all([fetch('scad.json?v=e1d0bd8').then(r => r.json()), fetch('presets.json?v=e1d0bd8').then(r => r.json()), here]);
    files = src.files; presets = pre;
    defs = Customizer.parse(files, MAIN);
    D = Design(defs.params);
    Engine.setup(defs.params, src); viewSource = src.view; coverSource = src.cover; built = src.built;
  } catch (err) {
    status('Couldn’t load the model files: ' + err.message, 'err');
    banner('The page could not load its files. Reload it to try again.');
    return;
  }
  const again = restore(hotData); if (!again) for (const [k, v] of Object.entries(presets[0].params)) state.params[k] = v;
  $('xjoin').checked = state.join;
  buildPresets();
  buildControls();
  applyFit(again);
  save();
  on.ready();
  // The first picture comes from units built beforehand (units.json), if they fit this design; the engine loads at the same time.
  const ready = f => fetch(f).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.text(); }).then(t => Render.library(t, built)).catch(e => { console.warn(`${f} did not load (${e.message}): the engine builds every piece, which takes longer`); throw e; });
  ready('units.json?v=e1d0bd8').then(() => { if (!good) request(); }).catch(() => {});
  try {
    await Engine.load(files, viewSource, coverSource, t => status(t, 'busy'));
    engine = 'ready';
    request();
    if (!(navigator.connection && navigator.connection.saveData)) setTimeout(() => Render.store('units_more.json?v=e1d0bd8', built).catch(() => {}), 1500);       // (not needed, but it saves small devices much building)
  } catch (err) {
    engine = 'none';
    status('Engine unavailable: ' + err.message, 'err');
    banner('This browser cannot build cabinets, so your changes do not show in the picture. A current Safari, Chrome or Firefox can.');
  }
}

addEventListener('claude:export', e => e.detail.setRows('#groups', defs ? defs.params.filter(p => !SKIP_PARAMS.includes(p.name) && !ofJoints(p.name) && !SKIP_SECTIONS.includes(p.section)).map(p => ({
  Section: p.section, Parameter: p.name, Value: Customizer.toScad(value(p.name)), Default: Customizer.toScad(p.value),
})) : []));


$('bannerundo').addEventListener('click', undo);
// ---------------------------------------------------------------- for ui.js
// the part of the cabinet at a point on the screen: {k: the piece (paint.js), drawer: which one (0 = bottom), for parts of a drawer}
function partAt(x, y) {
  const r = renderer.domElement.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), camera);
  const h = ray.intersectObjects(meshes)[0], o = h && Paint.ofHex(h.object.userData.hex);
  if (!o) return null;
  const up = Drawers.pitches(value), p = Paint.piece(o.k);
  if (p.of) return { k: o.k, what: o.what, drawer: p.n };
  if (!['drawer', 'slider', 'label', 'handles'].includes(p.g)) return { k: o.k, what: o.what };
  let z = h.point.y - box.mn[2] - (value('panel_thickness') || value('wall_thickness')) - (value('feet') ? value('foot_protrude') : 0), k = 0;
  while (k < up.length - 1 && z > up[k]) z -= up[k++];
  return { k: o.k, what: o.what, drawer: k };
}
function picture(w = 200, h = 150) {      // a small picture of the cabinet, for the list of designs
  if (no3d || !renderer.domElement.width || !renderer.domElement.height) return '';      // (nothing to take a picture of while another page is on the screen)
  const c = document.createElement('canvas'), el = renderer.domElement, f = Math.max(w / el.width, h / el.height);
  c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#e4e2dc'; g.fillRect(0, 0, w, h);
  renderer.render(scene, camera);
  g.drawImage(el, (w - el.width * f) / 2, (h - el.height * f) / 2, el.width * f, el.height * f);
  return c.toDataURL('image/jpeg', 0.8);
}
window.gfd = { others, respooled, plain, get plainOne() { return (example() || {}).id === presets[0].id; }, example, onBack: (st = state) => onBack(st), no3d, showGuest, draw, valueOf, settingsOf, finish: f => FINISH[f] || FINISH.basic, aim: (x, y) => { const r = renderer.domElement.getBoundingClientRect(), ray = new (THREE.Raycaster)(); ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), camera); return ray; },
   view: { scene, camera, controls, renderer, model, place, frame, rest, get box() { return box; }, get own() { return own; }, get meshes() { return meshes; }, get guest() { return !!guest; } }, request, swap,
   also, showOpen, get stamp() { return cur; }, get wrote() { return wrote; }, get camefrom() { return camefrom; }, on, hooks, get state() { return state; }, get changes() { return fitChanges; }, get fitted() { return fitted; }, get left() { return left && { words: mending().l, tall: left.some(c => c.k === 'num_drawers') }; }, mend, get canUndo() { return hist.length > 0; }, get canRedo() { return future.length > 0; },
  get exporting() { return exporting; }, get engine() { return engine; }, get files() { return files; }, rawValue, get params() { return defs.params; }, value, drawers: drawersOf, settingsFor, tooLow, labelWords, drawerName, closedSize, ifSet, fits: printable3, lowest, printable, filaments, planAll, planNow, partKey, showPlan,
  shownPieces, slot, setMany, save, within, store, undo, redo, open, look, plainText, get design() { return D; }, repaint: paintMeshes, partAt, picture, showMesh, fileName, feetWhy, joined,
  get built() { return built; }, changed: () => defs.params.filter(p => !SKIP_PARAMS.includes(p.name) && !ofJoints(p.name) && !SKIP_SECTIONS.includes(p.section) && Labels.of(p).group !== 'view' && !Array.isArray(p.value) && isModified(p)).map(p => `${Labels.of(p).label}: ${say(p, value(p.name))}`),
  singleList, get single() { return single; }, setPick(p) { pick = p; }, get pick() { return pick; }, exportAll, planNow, patterns, makeParts, write3mf, setPrinter, wouldChange, savable, designName, paramValues, markings };
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ state: D ? D.write(state) : state }));
if (hot && hot.ready) hot.ready(d => start(d)); else start(hot && hot.data);
}
