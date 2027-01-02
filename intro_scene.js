// The moving pictures of the introduction: one long table with everything on it, one camera, one number that says where in the story we are (T: act + how far through it).
// IntroScene.make(canvas, o) loads the meshes (units.json, intro.json, and then intro_more.json) and gives { draw(T), resize(), ... }; intro.js owns the page, the words and the scrolling.
// Every movement is the real one, with the model's own shapes and numbers (intro_build.mjs): a slider goes half as far as its drawer, a drawer leaves its sliders only with both levers down,
// one without sliders stops until its two arms are squeezed, the folding handle turns on its four hinges, the lock bar's slope lifts and lowers the frame, labels go down into their fronts.
(function (root) {
'use strict';
const T3 = root.THREE, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
// the acts in their order; intro.js has a part of the page for each. T = 3.5 is the middle of the fourth
const ACTS = ['pencils', 'thin', 'open', 'size', 'bottoms', 'shop', 'craft', 'kitchen', 'cover', 'carry', 'look', 'wall', 'print', 'build', 'end'], N = Object.fromEntries(ACTS.map((k, i) => [k, i]));
const HUES = N.look, WALL = N.wall, PRINT = N.print, END = N.end, OPEN = N.open, CARRY = N.carry, EARLY = N.size;      // (EARLY: from here on intro_more.json is needed)
const smooth = t => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10); };                       // starts and stops with weight
const span = (T, a, b, f = smooth) => f(clamp((T - a) / (b - a)));
const snap = t => { t = clamp(t); return t < 0.86 ? 0.965 * smooth(t / 0.86) : 0.965 + 0.035 * ((t - 0.86) / 0.14) ** 3; };     // a part arrives, feels its hook, and clicks home
// where things stand on the table: far enough apart that a neighbor is not in the picture, near enough that the way from one to the next is never empty
const X = { pencils: 0, first: -950, size: -1900, bottoms: -2900, shop: -3850, craft: -4700, kitchen: -5600, cover: -6500, carry: -7400, look: -8400, end: -9900 }; X.plates = X.look;
const STOP = 200;                                                                             // how far a drawer comes out on its sliders (200.4 at most)

// ---------------------------------------------------------------- light and material
const NOISE = 'float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }';
// shadows that are sharp where things touch and soft farther away (percentage closer soft shadows on the one shadow map)
const SHADOW = T3.ShaderChunk.shadowmap_pars_fragment.replace(/float getShadow\([\s\S]*?\n\t}\n/, `
  ${NOISE}
  uniform float uSpread, uFrame; uniform int uTaps;
  vec2 disc(int i, float n, float a){ float r = sqrt((float(i) + 0.5) / n), t = float(i) * 2.39996323 + a; return r * vec2(cos(t), sin(t)); }
  float getShadow(sampler2D map, vec2 size, float bias, float radius, vec4 c){
    vec3 p = c.xyz / c.w; p.z += bias;
    if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0) return 1.0;
    float a = 6.2831853 * fract(ign(gl_FragCoord.xy) + uFrame * 0.61803399), sum = 0.0, n = 0.0;
    int nb = uTaps / 2 + 2;
    for (int i = 0; i < 40; i++) { if (i >= nb) break; float d = unpackRGBAToDepth(texture2D(map, p.xy + disc(i, float(nb), a) * uSpread)); if (d < p.z) { sum += d; n += 1.0; } }
    if (n < 0.5) return 1.0;
    float w = clamp((p.z - sum / n) * uSpread * 9.0, 0.9 / size.x, uSpread), lit = 0.0;
    for (int i = 0; i < 72; i++) { if (i >= uTaps) break; lit += step(p.z - w * 0.02, unpackRGBAToDepth(texture2D(map, p.xy + disc(i, float(uTaps), a) * w))); }
    return lit / float(uTaps);
  }
`);
if (!/uTaps/.test(SHADOW)) console.warn('intro: plain shadows');
const LOOK = { matte: 0.74, basic: 0.52, silk: 0.36, petg: 0.34, clear: 0.34 };
const linear = hex => new T3.Color(hex).convertSRGBToLinear();

function make(canvas, o = {}) {
  const light = o.light || (() => true), still = !!o.still;
  const touch = matchMedia('(pointer: coarse)').matches, R = new T3.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
  R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.NoToneMapping; R.physicallyCorrectLights = true; R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.setClearColor(0, 0);
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(30, 1, 20, 6000), world = new T3.Group(); world.rotation.x = -Math.PI / 2; scene.add(world);
  const shared = { uAO: { value: null }, uRes: { value: new T3.Vector2(1, 1) }, uFrame: { value: 0 }, uTaps: { value: 16 }, uSpread: { value: 0.03 }, uWash: { value: new T3.Vector4(1, 0, 0, 1e6) }, uDim: { value: 1 } };

  // a studio: a wide soft light overhead, a tall one at the left, a weak one at the right, a dark floor
  const studio = new T3.Scene(), box = (w, h, d, x, y, z, c, side = T3.FrontSide) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), new T3.MeshBasicMaterial({ color: new T3.Color(c, c, c), side })); m.position.set(x, y, z); studio.add(m); return m; };
  box(20, 12, 20, 0, 4, 0, 0.34, T3.BackSide); box(8, 0.1, 6, -2, 9.6, 1, 5.2); box(0.1, 6, 7, -9.6, 4, 2, 3.6); box(0.1, 5, 3, 9.6, 3, -2, 1.1); box(9, 3.5, 0.1, 0, 4.5, 9.6, 1.5); box(20, 0.1, 20, 0, -1.8, 0, 0.30);
  const room = () => { const pm = new T3.PMREMGenerator(R); scene.environment = pm.fromScene(studio, 0.05).texture; studio.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); pm.dispose(); }; room();
  canvas.addEventListener('webglcontextrestored', () => { room(); if (ready) draw(page, first); });      // (given back after it was taken away: app.js)
  const key = new T3.DirectionalLight(0xffffff, 1.75); key.castShadow = true; const SM = touch ? 1536 : 2560; key.shadow.mapSize.set(SM, SM); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.5; scene.add(key, key.target);

  function patch(m, extra = {}) {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, shared, extra);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          q = instanceMatrix * q;
        #endif
        vAt = (modelMatrix * q).xyz; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', SHADOW).replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform sampler2D uAO; uniform vec2 uRes; uniform vec4 uWash; uniform vec3 uNext;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef WASHED\n diffuseColor.rgb = mix(diffuseColor.rgb, uNext, smoothstep(-26.0, 26.0, uWash.w - dot(vAt, uWash.xyz)));\n#endif')
        .replace('#include <aomap_fragment>', 'float ao = texture2D(uAO, gl_FragCoord.xy / uRes).r; reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao; reflectedLight.directDiffuse *= mix(1.0, ao, 0.45); reflectedLight.directSpecular *= ao;');
    };
    return m;
  }
  const mats = [];
  function stuff(hex, finish = 'basic', more = {}) { const m = patch(new T3.MeshStandardMaterial({ color: linear(hex), roughness: LOOK[finish] || 0.5, envMapIntensity: 1, ...more })); m.customProgramCacheKey = () => 'intro'; mats.push(m); return m; }

  // ---------------------------------------------------------------- colors: the configurator's own filaments. The last cabinet has two sets of materials' colors: now and next
  const F = root.Filaments, P = root.Paint, BED = 'h3c', plainPaint = { body: {}, text: {}, use: { slider: '10300' }, piece: {} };
  const paintOf = {};                                      // (the rows of the wall: A, M, P)
  const filament = (paint, k, what) => F.get(P.filament(paint, k, what, BED));
  const tags = new Map(), of = (hex, group) => {             // group: '' everything but the last cabinet
    const id = group + hex; if (tags.has(id)) return tags.get(id);
    const q = P.ofHex(hex) || { k: 'cabinet_top', what: 'body' }, f = filament(paintOf[group] || plainPaint, q.k, q.what), m = stuff(f.hex, f.finish); m.userData = { k: q.k, what: q.what, group };
    if (group === 'w') { const next = { uNext: { value: new T3.Color() } }; m.defines = { ...m.defines, WASHED: '' }; patch(m, next); m.customProgramCacheKey = () => 'introwash'; m.userData.next = next.uNext.value; }
    tags.set(id, m); return m;
  };

  // ---------------------------------------------------------------- the table: only what falls on it shows
  const ground = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.ShadowMaterial({ opacity: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const gm = ground.material; gm.onBeforeCompile = s => { Object.assign(s.uniforms, shared); s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', SHADOW).replace('#include <common>', '#include <common>\nuniform sampler2D uAO; uniform vec2 uRes; uniform float uDim;')
    .replace(/gl_FragColor = [^;]+;/, 'float ao = texture2D(uAO, gl_FragCoord.xy / uRes).r; gl_FragColor = vec4(color, 1.0 - (1.0 - 0.42 * uDim * (1.0 - getShadowMask())) * mix(1.0, ao, 0.62 * uDim));'); };

  // ---------------------------------------------------------------- shade in corners (screen space, half size)
  const quad = new T3.Mesh(new T3.PlaneGeometry(2, 2)), flat = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), screen = new T3.Scene(); quad.frustumCulled = false; screen.add(quad);
  const depthOnly = new T3.MeshBasicMaterial({ colorWrite: false }), VS = 'varying vec2 uvs; void main(){ uvs = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  let dt = null, ra = null, rb = null;
  const aoU = { map: { value: null }, inv: { value: new T3.Matrix4() }, size: { value: new T3.Vector2() }, scale: { value: 1 }, uFrame: shared.uFrame, N: { value: 12 } };
  const aoMat = new T3.ShaderMaterial({ uniforms: aoU, vertexShader: VS, depthTest: false, depthWrite: false,  fragmentShader: `
    varying vec2 uvs; uniform sampler2D map; uniform mat4 inv; uniform vec2 size; uniform float scale, uFrame; uniform int N; ${NOISE}
    vec3 at(vec2 u){ vec4 p = inv * vec4(vec3(u, texture2D(map, u).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
    void main(){
      float d = texture2D(map, uvs).r; if (d >= 1.0) { gl_FragColor = vec4(1.0, 1.0, 0.0, 1.0); return; }
      vec3 p = at(uvs); vec2 e = 1.0 / size;
      vec3 l = p - at(uvs - vec2(e.x, 0.0)), r = at(uvs + vec2(e.x, 0.0)) - p, b = p - at(uvs - vec2(0.0, e.y)), t = at(uvs + vec2(0.0, e.y)) - p;
      vec3 n = normalize(cross(uvs.x < e.x * 1.5 || (uvs.x < 1.0 - e.x * 1.5 && abs(r.z) < abs(l.z)) ? r : l, uvs.y < e.y * 1.5 || (uvs.y < 1.0 - e.y * 1.5 && abs(t.z) < abs(b.z)) ? t : b));
      float a = 6.2831853 * fract(ign(gl_FragCoord.xy) + uFrame * 0.61803399), sum = 0.0;
      for (int k = 0; k < 2; k++) { float R = k == 0 ? 14.0 : 62.0, rad = R * scale / -p.z, s = 0.0;
        for (int i = 0; i < 48; i++) { if (i >= N) break; float f = (float(i) + 0.5) / float(N), q = float(i) * 2.39996323 + a + float(k); vec2 w = uvs + sqrt(f) * rad * vec2(cos(q), sin(q)) * vec2(size.y / size.x, 1.0); if (w.x < 0.0 || w.y < 0.0 || w.x > 1.0 || w.y > 1.0) continue; vec3 v = at(w) - p;
          float vv = dot(v, v), g = max(0.0, 1.0 - vv / (R * R * 1.6)); s += g * max(0.0, dot(v, n) - 0.012 * -p.z * 0.06) / sqrt(vv + 0.01); }
        sum += s / float(N) * (k == 0 ? 1.15 : 1.75); }
      sum *= 1.0 - smoothstep(2800.0, 4600.0, -p.z);
      gl_FragColor = vec4(clamp(1.0 - sum, 0.06, 1.0), clamp(-p.z / 6000.0, 0.0, 1.0), 0.0, 1.0);
    }` });
  const blurU = { map: { value: null }, step: { value: new T3.Vector2() } };
  const blurMat = new T3.ShaderMaterial({ uniforms: blurU, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 uvs; uniform sampler2D map; uniform vec2 step;
    void main(){ vec4 c = texture2D(map, uvs); float s = c.r, w = 1.0, g1 = texture2D(map, uvs + step).g - c.g, g0 = c.g - texture2D(map, uvs - step).g, gr = abs(g1) < abs(g0) ? g1 : g0; for (int i = -4; i <= 4; i++) { if (i == 0) continue; vec4 q = texture2D(map, uvs + float(i) * step); float k = exp(-float(i * i) / 9.0) * max(0.0, 1.0 - abs(q.g - c.g - float(i) * gr) * 900.0); s += q.r * k; w += k; } gl_FragColor = vec4(s / w, c.g, 0.0, 1.0); }` });

  // ---------------------------------------------------------------- the meshes
  let D = null, units = null, ready = false, cabs = {}, W = null;      // W: the cabinet that changes its colors, and gets the wall round it
  const geos = new Map();
  function geometry(b) {
    if (b.geo) return b.geo;
    const g = b.geo = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(b.position, 3)); g.setAttribute('normal', new T3.InterleavedBufferAttribute(new T3.InterleavedBuffer(b.normal, 4), 3, 0, true)); g.setIndex(new T3.BufferAttribute(b.index, 1)); g.computeBoundingSphere(); geos.set(g, 1); return g;
  }
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new T3.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  function put(parent, geo, mat) { const m = new T3.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; }
  const library = text => new Promise((ok, no) => { const w = new Worker('viewworker.js?intro', { type: 'module' }); w.onerror = e => { w.terminate(); no(new Error(e.message)); }; w.onmessage = ({ data: m }) => { w.terminate(); m.type === 'error' ? no(new Error(m.message)) : ok(m.units); }; w.postMessage({ type: 'library', id: 1, text }); });
  const E3 = new T3.Euler(), quat = (x, y, z) => new T3.Quaternion().setFromEuler(E3.set(x, y, z, 'ZYX'));      // (first about x, then y, then z)
  const absorb = async text => { const l = library(text), j = JSON.parse(text); delete j.units; for (const u of await l) { const k = u.cover ? `cover ${u.unit} ${JSON.stringify(u.set)}` : `${u.unit} ${u.slot} ${JSON.stringify(u.set)}`; if (!units.has(k)) units.set(k, u); } return j; };
  const rest = () => new Promise(r => setTimeout(r)), get = f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.text(); });
  // what the story begins with. The rest is fetched at once, but set up a piece at a time, while people read
  let more = null, whole = false, gone = false;
  async function load() {
    const [a, b] = await Promise.all([get('intro.json?v=e1d0bd8'), get('units.json?v=e1d0bd8')]); more = get('intro_more.json?v=e1d0bd8'); more.catch(() => {}); units = new Map();
    const [d] = await Promise.all([absorb(a), absorb(b)]); if (gone) return; D = d; for (const [n, p] of Object.entries(D.paints)) paintOf[n] = p;
    cabs.first = cabinet('first', X.first, 'first'); buildPencils(); slidesOpen(); levers(); ready = true;
  }
  async function loadMore(step = () => {}) {
    const d = await absorb(await more); if (gone) return; for (const k of ['plans', 'designs', 'paints', 'bins']) Object.assign(D[k], d[k]); for (const k of ['words', 'wall', 'spring']) D[k] = d[k]; for (const [n, p] of Object.entries(d.paints)) paintOf[n] = p;
    for (const [n, x] of Object.entries(D.wall.rows)) paintOf[n] = x.paint; paints[4] = paintOf.A;
    for (const f of [() => { shapes(); buildSpace(); }, buildBottoms, buildShop, buildCraft, buildKitchen, buildCover, () => { cabs.carry = cabinet('carry', X.carry, 'carry'); layOpen(cabs.carry); stock(cabs.carry, 2, 'first'); }, () => { W = cabs.look = cabinet('first', X.look, 'w'); }, buildWall, buildPlates, () => { cabs.end = cabinet('end', X.end, 'end'); }]) { await rest(); if (gone) return; f(); step(); }
    whole = true;
  }
  // a cabinet as groups that move: p.top, p.left ..., and for each drawer d: { all (what slides), left, right (sliders), parts }. full: with its bins and what lies in them
  function cabinet(name, x, set, full = true, only = () => true) {
    const plan = D.plans[name], m = plan.m, s = o.units.design(D.designs[name]), c = { name, m, s, x, all: group(world, x), d: [], bins: [] };
    c.p = {}; for (const n of ['bottom', 'back', 'left', 'right', 'top', 'frame', 'bar', 'handle', 'pins']) c.p[n] = group(c.all);
    const to = { cabinet_side_left: 'left', cabinet_side_right: 'right', cabinet_top: 'top', cabinet_bottom: 'bottom', cabinet_back: 'back', feet: 'bottom', carry_handle: 'handle', ch_dowel: 'pins' };
    for (const u of plan.units) {
      if (!only(u) || u.unit === 'bin' && !full) continue; const mesh = units.get(u.key); if (!mesh) { if (u.unit === 'bin') continue; throw new Error('missing ' + u.key); }      // (a bin that is not here yet lies in a drawer that stays shut)
      let parent;
      if (/^(drawer_|front_pin_|labels|handles|slider_|pull|bin|hf)/.test(u.unit)) {
        const d = c.d[u.drawer] || (c.d[u.drawer] = { all: group(c.all), parts: {}, sl: {} });
        if (/^slider/.test(u.unit)) { parent = d.sl[u.unit.slice(7)] = group(c.all, ...u.at); parent.userData.home = u.at; } else { const short = u.unit === 'bin' ? 'bin' + u.bin : /^drawer_cover/.test(u.unit) ? 'slat' + u.bin : u.unit.replace('drawer_', ''); parent = d.parts[short] = group(d.all, ...u.at); parent.userData.home = u.at; }
        if (u.unit === 'bin') { const b = D.bins[name][u.drawer][u.bin], own = { g: parent, b, drawer: u.drawer, home: u.at }; c.bins.push(own); own.things = thingsOf(b); for (const t of own.things) { parent.add(t.g); t.g.position.set(t.at[0], t.at[1], t.at[2] + b.floor); t.g.quaternion.copy(t.q); } }
      } else parent = c.p[to[u.unit]];
      for (const b of mesh.bodies) {
        let g = parent; if (u.unit === 'lock') g = c.p[['frame', 'bar', 'top'][b.i]];
        const mat = u.unit === 'bin' ? tone(b.i ? '#24262b' : (TINTS[name] || ['#f1efe9'])[u.bin % (TINTS[name] || [0]).length], 'matte') : of(/^hf/.test(u.unit) ? root.Units.tag('drawer_floor', b.i, u.drawer, s) : root.Units.tag(u.unit, b.i, u.drawer, s), set);
        const q = put(g, geometry(b), mat); q.userData = { unit: u.unit, i: b.i, key: u.key };
        if (u.unit === 'carry_handle' || u.unit === 'ch_dowel') g.position.set(...u.at);
      }
    }
    return c;
  }
  const TINTS = { first: ['#f1efe9', '#c9ced6', '#f1efe9'], bottoms: ['#ff8a1f', '#f1efe9', '#c9ced6', '#35b8b0'], shop: ['#d3d6dc'], craft: ['#ffffff'], kitchen: ['#f1efe9', '#c9ced6', '#f1efe9'] };
  // the lowest point of a group, in the frame of its parent
  function lowest(g) { const box = new T3.Box3(), v = new T3.Vector3(); let low = 1e9; g.updateMatrixWorld(true); const back = g.parent.matrixWorld.clone().invert(), m2 = new T3.Matrix4(); g.traverse(m => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); m2.multiplyMatrices(back, m.matrixWorld); box.copy(m.geometry.boundingBox).applyMatrix4(m2); low = Math.min(low, box.min.z); }); return low; }
  // how high the surface of a mesh is at a place, seen from above (from is its highest point that counts)
  function floorAt(geo, x, y, from = 1e9) {
    const p = geo.attributes.position, ix = geo.index, n = ix ? ix.count : p.count; let best = -1e9;
    for (let i = 0; i < n; i += 3) { const [a, b, c] = ix ? [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)] : [i, i + 1, i + 2], ax = p.getX(a), ay = p.getY(a), bx = p.getX(b), by = p.getY(b), cx = p.getX(c), cy = p.getY(c), d = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(d) < 1e-9) continue;
      const u = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / d, v = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / d; if (u < 0 || v < 0 || u + v > 1) continue; const z = p.getZ(a) + u * (p.getZ(b) - p.getZ(a)) + v * (p.getZ(c) - p.getZ(a)); if (z > best && z < from) best = z; }
    return best;
  }
  // ---- the lock, laid open: its frame in a loud color, the right leg cut off where its windows begin, and the teeth of the drawers that go through them
  let open1 = null;
  function layOpen(c) {
    const loud = stuff('#ffa51f', 'silk'), cutFace = stuff('#ffb340', 'matte', { emissive: linear('#a35a00') }), tooth = stuff('#ffffff', 'silk', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), g = group(c.all), CUT = 181.45, m = c.m;
    const soup = (geo, keep) => { const p = geo.attributes.position, ix = geo.index, P = [], n = ix ? ix.count : p.count, v = i => { const k = ix ? ix.getX(i) : i; return [p.getX(k), p.getY(k), p.getZ(k)]; };
      for (let i = 0; i < n; i += 3) for (const t of keep([v(i), v(i + 1), v(i + 2)])) P.push(...t.flat()); const q = new T3.BufferGeometry(); q.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); q.computeVertexNormals(); geos.set(q, 1); return q; };
    // what is left of a triangle on this side of the cut
    const cut = t => { const o = []; t.forEach((a, i) => { const b = t[(i + 1) % 3], ia = a[0] <= CUT, ib = b[0] <= CUT; if (ia) o.push(a); if (ia !== ib) { const f = (CUT - a[0]) / (b[0] - a[0]); o.push(a.map((v, k) => v + f * (b[k] - v))); } }); return o.slice(2).map((_, i) => [o[0], o[i + 1], o[i + 2]]); };
    for (const q of c.p.frame.children) put(g, soup(q.geometry, cut), loud);
    // the cut face, with its windows (lib/spring_lock.scad: sl_windows)
    const V = D.spring, z = [V.low, ...V.fingers.flatMap(z => [z - 0.8, z + 2.1]), V.high].map(z => z + V.lift);      // (everything here is at LOCK, where the frame is up)
    for (let i = 0; i < z.length; i += 2) { const h = z[i + 1] - z[i], q = new T3.PlaneGeometry(2.9, h); q.rotateX(Math.PI / 2); q.rotateZ(Math.PI / 2); q.translate(CUT, 5.55, (z[i] + z[i + 1]) / 2); geos.set(q, 1); put(g, q, cutFace); }
    // the skin that runs past all windows on the outside: its front part stays, so that one sees that the frame is one piece
    { const h = V.high - V.low - 0.8, q = new T3.BoxGeometry(0.9, 1.6, h); q.translate(CUT + 0.41, 3.3, V.low + V.lift + 0.8 + h / 2); geos.set(q, 1); put(g, q, loud); }
    const teeth = c.d.map(d => { const t = group(d.parts.side_right); for (const q of d.parts.side_right.children.slice()) if (q.isMesh) { const s = soup(q.geometry, t => t.every(v => v[0] > 175.6) ? [t] : []); if (s.attributes.position.count) put(t, s, tooth); } return t; });
    // the lock spring in the top (lib/spring_lock.scad): a slider on three links, and the cover below it
    const calm = stuff('#8fb4ff', 'silk'), solid = ({ p, x }) => { const l = new Float32Array(3 * x.length); x.forEach((i, k) => { for (let d = 0; d < 3; d++) l[3 * k + d] = p[3 * i + d] / 100; }); const q = new T3.BufferGeometry(); q.setAttribute('position', new T3.Float32BufferAttribute(l, 3)); q.computeVertexNormals(); geos.set(q, 1); return q; };
    put(c.p.top, solid(V.cover), c.p.top.children[0].material).position.z = V.up; const spring = group(c.all, 0, 0, V.up), slider = group(spring); put(slider, solid(V.slider), calm);
    const links = V.links.map((l, i) => { const [, p] = V.ends[i], turn = group(spring, p[0], p[1], 0), q = solid(l); q.translate(-p[0], -p[1], 0); put(turn, q, calm); return turn; });
    open1 = { g, teeth, tooth, spring, slider, links };
  }
  // the slider x mm from LOCK: it goes across with the bar, and as its first two links turn about their posts in the top, it dips a little; the third one hangs on the springy arm
  function springAt(x) {
    const V = D.spring, [q, p] = V.ends[0], dx = mix(V.way[0][0], V.way[1][0], x / V.S), long = Math.hypot(q[0] - p[0], q[1] - p[1]), a = q[0] + dx - p[0], dy = Math.sign(q[1] - p[1]) * Math.sqrt(long * long - a * a) - (q[1] - p[1]);
    open1.slider.position.set(dx, dy, 0); V.ends.forEach(([q, p], i) => { open1.links[i].rotation.z = Math.atan2(q[1] + dy - p[1], q[0] + dx - p[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]); });
  }
  // ---- the sliders, cut open, far above everything else: only the magnifying glass sees them
  const JZ = 5000;
  function slidesOpen() {
    const flat3 = (parent, { p, x }, [cut, body]) => { const A = [], B = []; for (let i = 0; i < x.length; i += 3) { const t = [0, 1, 2].map(k => p.slice(3 * x[i + k], 3 * x[i + k] + 3).map(v => v / 100)); (t.every(v => Math.abs(v[0]) < 0.006) ? A : B).push(...t.flat()); }
      for (const [l, mat] of [[A, cut], [B, body]]) { const q = new T3.BufferGeometry(); q.setAttribute('position', new T3.Float32BufferAttribute(l, 3)); q.computeVertexNormals(); geos.set(q, 1); put(parent, q, mat); } };
    // a lever is a piece of its slider, so its orange fades into the slider's color where it grows out of it
    const bar = [stuff('#eef0f3', 'matte', { emissive: linear('#777b82') }), stuff('#a9b0bb', 'matte')], parts = { wall: [stuff('#6f7885', 'matte', { emissive: linear('#4b535f') }), stuff('#565e6a', 'matte')], drawer: [stuff('#4f8dff', 'matte', { emissive: linear('#2f62d0') }), stuff('#1d4796', 'matte')] };
    const fade = (from, to) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 128; c.height = 4; const q = x.createLinearGradient(0, 0, 128, 0); q.addColorStop(0, from); q.addColorStop(1, to); x.fillStyle = q; x.fillRect(0, 0, 128, 4); const m = new T3.CanvasTexture(c); m.encoding = T3.sRGBEncoding; return m; };
    const lever = [['#eef0f3', '#ff9a1c', '#8a8a8a', 0.30], ['#a9b0bb', '#cf6d0c', '#000000', 0]].map(([a, b, e]) => { const map = fade(a, b), m = stuff('#ffffff', 'matte', { map, emissive: linear(e), emissiveMap: map, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); m.customProgramCacheKey = () => 'introlever'; m.addEventListener('dispose', () => map.dispose()); return m; });
    for (const [n, b, root0, root1] of [['wall', 1, 154, 146], ['drawer', 0, 14, 22]]) {
      const S = D.slides[n], all = group(world, 0, 0, JZ), slider = group(all), other = group(all), deep = S.deep / 100; all.scale.setScalar(CUTS); all.visible = false; flat3(slider, S.slider, bar); flat3(other, S.other, parts[n]);
      const bent = S.bent.map(l => { const P = []; for (let i = 0; i < l.length; i += 2) P.push(new T3.Vector2(l[i] / 100, l[i + 1] / 100)); const q = new T3.ExtrudeGeometry(new T3.Shape(P), { depth: deep, bevelEnabled: false }), at = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < at.count; i++) { const y = at.getX(i); uv.setXY(i, clamp((y - root0) / (root1 - root0), 0.01, 0.99), 0.5); at.setXYZ(i, at.getZ(i) - deep, y, at.getY(i)); } q.computeVertexNormals(); geos.set(q, 1); return put(slider, q, lever); });
      slides[n] = { g: all, slider, other, bent, path: S.path };
    }
  }
  const CUTS = 6, slides = {};
  // the slider y mm from its place in the wall, or the drawer y mm from its place on the slider: how far the lever is pressed aside there (0 .. 1, worked out from the shapes by intro_build.mjs)
  function needs(n, y) { const l = D.slides[n].path; let i = 0; while (i < l.length - 1 && l[i + 1][0] <= y) i++; return l[i][1] / (D.slides[n].bent.length - 1); }
  function slideAt(n, y, f) { const s = slides[n]; (n === 'wall' ? s.slider : s.other).position.y = y; const k = Math.round(f * (s.bent.length - 1)); s.bent.forEach((m, i) => { m.visible = i === k; }); return s; }
  // meshes that turn to glass
  const ghosts = (list, f, least = 0.09) => { for (const q of list) { if (!q.isMesh) continue; const u = q.userData; if (!u.solid) { u.solid = q.material; u.glass = Object.assign(q.material.clone(), { transparent: true, depthWrite: false, onBeforeCompile: q.material.onBeforeCompile, customProgramCacheKey: q.material.customProgramCacheKey }); mats.push(u.glass); } u.glass.opacity = mix(1, least, f); q.material = f > 0.001 ? u.glass : u.solid; q.castShadow = f < 0.5; } };


  // ---------------------------------------------------------------- the things. A thing of a bin is drawn round its middle; at and q: where that is and how it is turned in its bin (bins_layout.js says where each one lies)
  const lathe = (l, seg = 26) => new T3.LatheGeometry(l.map(([x, y]) => new T3.Vector2(x, y)), seg), part = {};
  function shared1(id, f) { const g = part[id] || (part[id] = f()); geos.set(g, 1); return g; }
  const paintbox = {}, tone = (hex, finish, more) => paintbox[hex + finish] || (paintbox[hex + finish] = stuff(hex, finish, more));
  const steelish = () => tone('#d3d6dc', 'basic', { metalness: 0.4, roughness: 0.32 }), RAIN = ['#e5352b', '#ff8a1f', '#ffc531', '#2aa84a', '#2f73e0', '#8b46c9'];
  // several geometries as one
  function merged(l) { const P = [], n = []; for (const g of l) { const q = g.index ? g.toNonIndexed() : g; P.push(...q.attributes.position.array); n.push(...q.attributes.normal.array); } const o = new T3.BufferGeometry(); o.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T3.Float32BufferAttribute(n, 3)); return o; }
  function thing(kind, t, i, size) {
    const g = new T3.Group(), add = (id, f, m) => put(g, shared1(id, f), m), UP = quat(Math.PI / 2, 0, 0);
    if (kind === 'pens') { const [, x, y0, y1, z, d, k] = t, R = d / 2, L = y1 - y0, c = RAIN[i % 6];      // a marker, its cap to the back
      add('pen' + d, () => lathe([[0, -L / 2], [R * 0.86, -L / 2], [R * 0.92, -L / 2 + 1.5], [R * 0.92, L * 0.14], [0, L * 0.14]]), tone('#f4f2ec', 'silk')); add('penend' + d, () => lathe([[0, -L / 2 - 0.4], [R * 0.7, -L / 2 - 0.4], [R * 0.94, -L / 2 + 1], [R * 0.94, -L / 2 + 9], [R * 0.9, -L / 2 + 9]]), tone(c, 'silk')); add('cap' + d, () => lathe([[R * 0.9, L * 0.12], [R, L * 0.12], [R, L / 2 - 4], [R * 0.8, L / 2], [0, L / 2]]), tone(c, 'silk'));
      return { g, at: [x, (y0 + y1) / 2, z + R * 0 + k * 0], q: quat(Math.atan(k), 0, 0) }; }
    if (kind === 'tools') { const [, tx, y0, z0, y1, z1, td] = t[0], R = td / 2, L = Math.abs(y1 - y0), tip = Math.abs(t[1][4] - y1), way = y1 > y0 ? 1 : -1, id = `${R} ${L} ${tip}`, c = RAIN[i % 6];      // a screwdriver: grip and shaft
      add('grip' + id, () => lathe([[0, -L / 2], [R * 0.7, -L / 2], [R, -L / 2 + 3], [R, 6], [R * 0.72, 13], [R * 0.72, 20], [R * 0.95, L / 2 - 4], [R * 0.5, L / 2], [0, L / 2]], 12), tone(c, 'silk')); add('shaft' + id, () => { const q = lathe([[0, 0], [R / 6, 0], [R / 6, tip - 5], [0.7, tip], [0, tip]], 12); q.translate(0, L / 2, 0); return q; }, steelish()); return { g, at: [tx, (y0 + y1) / 2, (z0 + z1) / 2], q: quat(Math.atan((z1 - z0) / (y1 - y0)), 0, way < 0 ? Math.PI : 0) }; }
    if (kind === 'upright') { const [, b, z, h, lean, sits] = t, w = b[2] - b[0], th = b[3] - b[1], a = lean * Math.PI / 180;
      if (th > 6) { add('rubber', () => { const s = new T3.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new T3.Vector2(x * (w / 2 - 1.2), y * (th / 2 - 1.2)))), q = new T3.ExtrudeGeometry(s, { depth: h - 2.4, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1.2, bevelSegments: 3 }); q.translate(0, 0, 1.2 - h / 2); return q; }, tone('#fbfaf6', 'matte')); add('sleeve', () => { const q = new T3.BoxGeometry(w + 0.4, th + 0.4, h * 0.62); q.translate(0, 0, -h * 0.17); return q; }, tone(['#35b8b0', '#ff5c8a', '#2f73e0', '#ffc531'][i % 4], 'silk')); }
      else { add('card', () => new T3.BoxGeometry(w, th, h), tone('#23262d', 'basic')); add('cardtop', () => { const q = new T3.BoxGeometry(w - 4, th + 0.3, h * 0.42); q.translate(0, 0, h * 0.22); return q; }, tone(['#2f73e0', '#e5352b', '#ffc531', '#2aa84a'][i % 4], 'silk')); }
      return { g, at: sits ? [(b[0] + b[2]) / 2, b[3] - th / 2 * Math.cos(a) + h / 2 * Math.sin(a), z + th / 2 * Math.sin(a) + h / 2 * Math.cos(a)] : [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + h / 2 * Math.tan(a), z + h / 2], q: quat(-a, 0, 0) }; }
    // a roll of tape: in a rack (xcyl) or lying flat (cyl)
    const roll = (R, w) => { const c = ['#ff5c8a', '#35b8b0', '#ffc531', '#7a5cd6', '#ff8a1f', '#2f73e0', '#2aa84a'][i % 7], ring = (a, b, w) => { const q = lathe([[a, -w / 2], [b, -w / 2], [b, w / 2], [a, w / 2], [a, -w / 2]], 44).toNonIndexed(); q.computeVertexNormals(); return q; }, id = `${R} ${w}`, r = R > 20 ? 12.6 : R - 6; add('tape' + id, () => ring(r + 1.6, R, w), tone(c, 'silk')); add('core' + id, () => ring(r, r + 1.7, w + 0.3), tone('#d9b98c', 'matte')); };
    if (kind === 'rolls') { const [, x0, x1, y, z, d] = t; roll(d / 2, x1 - x0); return { g, at: [(x0 + x1) / 2, y, z], q: quat(0, 0, Math.PI / 2) }; }
    if (kind === 'sizes') { const [, x, y, z, d, h] = t, R = d / 2, k = Math.min(R - 1.4, size / Math.sqrt(3) + 0.1);
      add('socket' + size, () => { const o = new T3.Shape(); o.absarc(0, 0, R - 0.5, 0, 7); const hole = new T3.Path(); for (let a = 0; a < 6; a++) hole[a ? 'lineTo' : 'moveTo'](k * Math.cos(-a * Math.PI / 3), k * Math.sin(-a * Math.PI / 3)); hole.closePath(); o.holes.push(hole); const q = new T3.ExtrudeGeometry(o, { depth: h - 1, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2, curveSegments: 22 }); q.translate(0, 0, 0.5 - h / 2); return q; }, steelish());
      add('dark' + size, () => { const q = new T3.CircleGeometry(k, 6); q.translate(0, 0, h / 2 - 9); return q; }, tone('#33363c', 'matte')); return { g, at: [x, y, z + h / 2], q: quat(0, 0, 0) }; }
    const lies = t[0] === 'ycyl', [, x, y, z, d, h, sides] = lies ? [0, t[1], (t[2] + t[3]) / 2, t[4], t[5], t[3] - t[2], 0] : t, R = d / 2;
    if (d > 30) { roll(R, h); return { g, at: [x, y, z + h / 2], q: UP }; }
    if (sides === 6) { const r = d / Math.sqrt(3), up = q => { q.rotateX(Math.PI / 2); return q; };      // a screwdriver bit, its tip up
      add('bit', () => { const q = up(new T3.CylinderGeometry(r, r, h * 0.62, 6)); q.translate(0, 0, -h * 0.19); return q; }, steelish()); add('bittip', () => { const q = up(new T3.CylinderGeometry(r * 0.42, r * 0.8, h * 0.38, 10)); q.translate(0, 0, h * 0.31); return q; }, steelish()); return { g, at: [x, y, z + h / 2], q: quat(0, 0, 0) }; }
    const L = h; add('cell' + d, () => lathe([[0, -L / 2], [R - 0.6, -L / 2], [R, -L / 2 + 0.6], [R, L * 0.17]], 30), tone('#24262b', 'silk')); add('cellend' + d, () => lathe([[R, L * 0.17], [R, L / 2 - 2.2], [R - 0.7, L / 2 - 1.4], [R * 0.4, L / 2 - 1.4], [R * 0.38, L / 2], [0, L / 2]], 30), tone('#d98a3d', 'basic', { metalness: 0.6, roughness: 0.34 })); return lies ? { g, at: [x, y, z], q: quat(0, 0, 0) } : { g, at: [x, y, z + h / 2], q: UP };
  }
  const thingsOf = b => ['pens', 'upright', 'rolls', 'sizes', 'rounds', 'tools'].includes(b.kind) ? (b.kind === 'tools' ? b.things.filter((_, i) => i % 2 === 0).map((t, i) => [t, b.things[2 * i + 1]]) : b.things).map((t, i) => thing(b.kind, t, i, (b.said.sizes || [])[i])) : [];
  function wood(tint, seed2 = 1) {      // grain that runs along u, 256 mm for one picture
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 512; x.fillStyle = tint; x.fillRect(0, 0, 512, 512); let s = seed2 * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 150; i++) { const y = r() * 512, a = 2 + r() * 5, f = 1 + Math.floor(r() * 2), p = r() * 6.3; x.strokeStyle = r() < 0.62 ? `rgba(92,52,18,${0.03 + r() * 0.10})` : `rgba(255,226,178,${0.04 + r() * 0.10})`; x.lineWidth = 0.6 + r() * 2.6; for (const o of [-512, 0, 512]) { x.beginPath(); for (let u = 0; u <= 512; u += 16) x.lineTo(u, y + o + a * Math.sin(u / 512 * 2 * Math.PI * f + p)); x.stroke(); } }
    const m = new T3.CanvasTexture(c); m.encoding = T3.sRGBEncoding; m.wrapS = m.wrapT = T3.RepeatWrapping; m.repeat.set(1 / 256, 1 / 256); m.anisotropy = 8; const q = stuff('#ffffff', 'matte', { map: m, roughness: 0.62 }); q.customProgramCacheKey = () => 'introwood'; q.addEventListener('dispose', () => m.dispose()); return q;
  }
  // a board from corner a to corner b, its edges a little round, the grain along its longest side
  function board(parent, a, b, mat, e = 1.1) {
    const d = [0, 1, 2].map(i => b[i] - a[i]), k = [0, 1, 2].sort((i, j) => d[j] - d[i]), [u, v, w] = k, s = new T3.Shape(), g0 = 0.4; s.moveTo(e, e); s.lineTo(d[u] - e, e); s.lineTo(d[u] - e, d[v] - e); s.lineTo(e, d[v] - e);
    const g = new T3.ExtrudeGeometry(s, { depth: Math.max(g0, d[w] - 2 * e), bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 2 }), p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal, odd = (v - u + 3) % 3 !== 1;
    for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i) + e], z = Math.abs(n.getZ(i)) > 0.7; uv.setXY(i, q[0] + a[u] * 3.1 + a[w] * 1.7, (z ? q[1] : q[1] + q[2]) + a[v] * 2.3 + a[w] * 5.1); const o = [0, 0, 0]; o[u] = q[0] + a[u]; o[v] = q[1] + a[v]; o[w] = q[2] + a[w]; p.setXYZ(i, ...o); }
    if (odd) for (const t of [p, uv]) { const m = t.itemSize, A = t.array; for (let i = 0; i < p.count; i += 3) for (let j = 0; j < m; j++) { const y = A[m * (i + 1) + j]; A[m * (i + 1) + j] = A[m * (i + 2) + j]; A[m * (i + 2) + j] = y; } }
    g.computeVertexNormals(); geos.set(g, 1); return put(parent, g, mat);
  }
  // small things come to rest on what is below them, over a map of heights: the lowest of some places tried. They sink in a little between each other, as round things do
  function settle(list, w, l, r) {
    const C = 1.5, nx = Math.ceil(w / C), ny = Math.ceil(l / C), H = new Float32Array(nx * ny);
    for (const q of list) {
      const [hx, hy] = q.half; let best = null;
      for (let k = 0; k < 14; k++) {
        const a = r() * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a), ex = Math.min(w / 2, Math.abs(c) * hx + Math.abs(n) * hy), ey = Math.min(l / 2, Math.abs(n) * hx + Math.abs(c) * hy), x = ex + r() * (w - 2 * ex), y = ey + r() * (l - 2 * ey); let sum = 0, top = 0, m = 0;
        for (let i = Math.max(0, Math.floor((x - ex) / C)); i <= Math.min(nx - 1, (x + ex) / C); i++) for (let j = Math.max(0, Math.floor((y - ey) / C)); j <= Math.min(ny - 1, (y + ey) / C); j++) { const u = (i + 0.5) * C - x, v = (j + 0.5) * C - y; if (Math.abs(u * c + v * n) < hx * 0.8 && Math.abs(v * c - u * n) < hy * 0.85) { const h = H[i * ny + j]; sum += h; m++; top = Math.max(top, h); } }
        const z = m ? 0.45 * top + 0.55 * sum / m : 0; if (!best || z < best.z) best = { x, y, a, z, ex, ey, c, n };
      }
      const { x, y, a, z, ex, ey, c, n } = best; q.pile = { p: [x, y, z + q.r], a };
      for (let i = Math.max(0, Math.floor((x - ex) / C)); i <= Math.min(nx - 1, (x + ex) / C); i++) for (let j = Math.max(0, Math.floor((y - ey) / C)); j <= Math.min(ny - 1, (y + ey) / C); j++) { const u = (i + 0.5) * C - x, v = (j + 0.5) * C - y; if (Math.abs(u * c + v * n) < hx && Math.abs(v * c - u * n) < hy) H[i * ny + j] = Math.max(H[i * ny + j], z + 1.75 * q.r); }
    }
  }
  // small things poured into a space of a bin: [x, y, z, width, depth] in the frame of parent. kinds: [{ geo, mat, half, r, colors }]
  const one4 = new T3.Matrix4(), one3 = new T3.Vector3(1, 1, 1);
  function pour(parent, [x, y, z, w, l], kinds, n, seed) {
    let s = seed * 7717 + 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, list = Array.from({ length: n }, () => { const k = kinds[Math.floor(r() * kinds.length)]; return { k, half: k.half, r: k.r }; }); settle(list, w, l, r);
    for (const k of kinds) { const L = list.filter(q => q.k === k && q.pile); if (!L.length) continue; const m = new T3.InstancedMesh(shared1(k.id, k.geo), k.mat(), L.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); const at = new T3.Vector3(), c = new T3.Color();
      L.forEach((q, i) => { at.set(x + q.pile.p[0], y + q.pile.p[1], z + q.pile.p[2]); m.setMatrixAt(i, one4.compose(at, quat(k.lie ? (r() - 0.5) * k.lie : 0, k.lie ? (r() - 0.5) * k.lie : 0, q.pile.a), one3)); if (k.colors) m.setColorAt(i, c.copy(linear(k.colors[Math.floor(r() * k.colors.length)]))); }); }
  }
  const zinc = () => tone('#c3c7cd', 'basic', { metalness: 0.45, roughness: 0.36 }), brass = () => tone('#d9a441', 'basic', { metalness: 0.5, roughness: 0.36 }), black = () => tone('#2b2d33', 'basic', { metalness: 0.3, roughness: 0.4 });
  // screws and what goes with them; they lie along y, their heads in front
  const screw = (d, L, head = 'cap') => ({ id: `screw${d}${L}${head}`, mat: head === 'wood' ? brass : head === 'black' ? black : zinc, half: [d * 0.9, L / 2 + d * 0.6], r: d * 0.8, geo: () => { const R = d / 2, h = head === 'cap' ? d : d * 0.55, hr = head === 'cap' ? d * 0.8 : d * 0.95, y = -L / 2;
    return head === 'cap' ? merged([lathe([[0, y - h], [hr * 0.5, y - h], [hr * 0.5, y - h * 0.4], [0, y - h * 0.4]], 6), lathe([[hr * 0.55, y - h], [hr, y - h + 0.3], [hr, y], [R, y], [R, L / 2 - 0.4], [0, L / 2]], 12)]) : lathe([[0, y - h], [hr, y - h], [R * 0.85, y + 0.6], [R * 0.85, L * 0.3], [0, L / 2]], 10); } });
  const ringed = (id, r0, r1, h, seg, mat) => ({ id, mat, half: [r1, r1], r: h / 2, lie: 0.3, geo: () => { const s = new T3.Shape(), o = new T3.Path(); for (let i = 0; i < seg; i++) { const a = i / seg * 2 * Math.PI; s[i ? 'lineTo' : 'moveTo'](r1 * Math.cos(a), r1 * Math.sin(a)); } for (let i = 0; i < 14; i++) { const a = -i / 14 * 2 * Math.PI; o[i ? 'lineTo' : 'moveTo'](r0 * Math.cos(a), r0 * Math.sin(a)); } s.closePath(); o.closePath(); s.holes.push(o); const q = new T3.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); q.translate(0, 0, -h / 2); return q; } });

  // ================================================================ the acts: what each one needs
  // ---- a cabinet of thin drawers without sliders: ten of them, one mesh. The handle's three parts turn on their own hinges; the stop's two arms bend (lib/one_layer_fold.scad, one_layer_stop.scad)
  const SHADES = [['#f5547c', '#ff8fb0', '#d92a66', '#ec008c', '#f7a8c4'], ['#5e43b7', '#8b46c9', '#a77be0', '#482960', '#7a5cd6'], ['#0056b8', '#2f73e0', '#0a2989', '#4f9bea', '#1c3f8f'], ['#00b1b7', '#0e8f95', '#56d0d3', '#0086a6', '#2bbfa8'], ['#00ae42', '#0b7a34', '#4cc26b', '#01651f', '#2aa84a'], ['#becf00', '#9fbf1f', '#d7e34a', '#7fa61a', '#a8d13a'], ['#f4ee2a', '#ffe45c', '#fff08a', '#e8d400', '#fbe94b'], ['#fec600', '#ffb000', '#ffd44d', '#e09a00', '#f7bd24'], ['#ff6a13', '#ff8a1f', '#e2571e', '#ffa04d', '#d9480f'], ['#c12e1f', '#e5352b', '#9d1c1c', '#f0564a', '#b3122d']];
  let arms = null;
  function buildPencils() {
    const c = cabs.pencils = cabinet('pencils', X.pencils, 'pencils'), [L] = [175], W2 = tone('#e2bd8a', 'matte');
    const body = shared1('pencil', () => { const a = new T3.CylinderGeometry(3.6, 3.6, L - 22, 6).toNonIndexed(); a.computeVertexNormals(); a.translate(0, 11, 0); const b = new T3.CylinderGeometry(1.15, 0.25, 6, 8); b.translate(0, -L / 2 + 3, 0); return merged([a, b]); }), cone = shared1('pencilwood', () => { const q = new T3.CylinderGeometry(3.45, 1.15, 16, 12); q.translate(0, -L / 2 + 14, 0); return q; });
    c.d.forEach((d, k) => { const col = SHADES[k], z = d.parts.hf3.userData.home[2] + 3.55, n = 22, a = new T3.InstancedMesh(body, tone('#ffffff', 'silk'), n), b = new T3.InstancedMesh(cone, W2, n), cc = new T3.Color(); d.pencils = [a, b];
      for (let i = 0; i < n; i++) { const y = 101 + ((i * 7 + k * 5) % 9) * 1.4 - 5; one4.compose(new T3.Vector3(84 + (i - 10.5) * 7.68, y, z), quat(0, ((i * 13 + k) % 6) * 0.35, 0), one3); a.setMatrixAt(i, one4); b.setMatrixAt(i, one4); a.setColorAt(i, cc.copy(linear(col[(i * 3 + (i >> 2)) % 5]))); }
      for (const m of d.pencils) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; d.all.add(m); } });
    // the arms of the drawer that is taken out: fixed at their roots in front, pressed at their pads, free at their teeth. The tooth has to come 1.9 in
    const [, ya, yb, py] = D.fold.squeeze, m = c.d[9].parts.hf3.children[0], g = m.geometry.clone(), p = g.attributes.position.array, to = p.slice(), a = py - ya, bend = y => { const v = y - ya; return v <= a ? v * v * (3 * a - v) / (2 * a ** 3) : 1 + 1.5 * (v - a) / a; }, full = 1.9 / bend(yb - 4);
    for (let i = 0; i < p.length; i += 3) { const y = p[i + 1], right = p[i] > 84, x = right ? 168 - p[i] : p[i]; if (y < ya + 0.4 || y > yb - 0.4 || x < -6.45 || x > -1.3 || x < -4.5 && p[i + 2] < 2.9) continue; to[i] += (right ? -1 : 1) * full * bend(y); }
    g.morphAttributes.position = [new T3.BufferAttribute(to, 3)]; m.geometry = g; m.updateMorphTargets(); geos.set(g, 1); arms = m;
  }
  // the folding handle at angle t (degrees): two links turn about their hinges in the drawer, the grip stays level with the front
  function foldAt(d, t) {
    const [L, c, t0, , x0, y0] = D.fold.turn, r = Math.PI / 180, a = (t0 - t) * r;
    [0, 1].forEach(i => { const g = d.parts['hf' + i], h = g.userData.home, x = x0 + i * c; g.rotation.z = a; g.position.set(h[0] + x - (x * Math.cos(a) - y0 * Math.sin(a)), h[1] + y0 - (x * Math.sin(a) + y0 * Math.cos(a)), h[2]); });
    const g = d.parts.hf2, h = g.userData.home; g.position.set(h[0] + L * (Math.cos(t * r) - Math.cos(t0 * r)), h[1] + L * (Math.sin(t0 * r) - Math.sin(t * r)), h[2]);
  }
  // ---- a place in a shelf, 300 mm wide, 270 high and 250 deep inside, for the cabinet that grows into it
  const SPACE = { w: 300, h: 270, d: 250, z: 18 }; let space = null;
  function buildSpace() {
    const g = space = group(world, X.size), a = wood('#dfc096', 3), b = wood('#cfa877', 4), z0 = tableZ, { w, h, d, z } = SPACE, x0 = 84 - w / 2, x1 = 84 + w / 2, y0 = -14, y1 = y0 + d;
    board(g, [x0 - 90, y0, z0], [x1 + 90, y1, z0 + z], a); board(g, [x0 - 90, y0, z0 + z + h], [x1 + 90, y1, z0 + 2 * z + h], a); for (const x of [x0 - 18, x1]) board(g, [x, y0 + 0.5, z0 + z], [x + 18, y1, z0 + z + h], a); board(g, [x0 - 88, y1, z0 + 2], [x1 + 88, y1 + 5, z0 + 2 * z + h - 2], b, 0.4);
    for (const s of SH) s.lift = z;
  }
  // ---- four drawers beside each other on the table, each with another bottom
  const flat4 = u => !/^(cabinet_|feet|slider_)/.test(u.unit); let trays = null;
  const inside = d => { const f = d.parts.floor, h = f.userData.home, m = f.children.find(q => q.userData.i === 0); return (x, y, from) => h[2] + floorAt(m.geometry, x, y, from); };
  // the middles of a floor's lanes: [x, z]
  function lanes(d, y) { const z = inside(d), l = []; let a = z(0.2, y), b = z(0.6, y); for (let x = 1; x < 168; x += 0.4) { const c = z(x, y); if (b < a && b <= c) l.push([x - 0.4, b]); a = b; b = c; } return l; }
  const button = (hex, r) => ({ id: 'button' + r, mat: () => tone('#ffffff', 'silk'), colors: hex, half: [r, r], r: 1.3, lie: 0.35, geo: () => { const s = new T3.Shape(); s.absarc(0, 0, r - 0.5, 0, 2 * Math.PI, false); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const h = new T3.Path(); h.absarc(x * r * 0.22, y * r * 0.22, r * 0.12, 0, 2 * Math.PI, true); s.holes.push(h); } const q = new T3.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.6, bevelSegments: 2, curveSegments: 9 }); q.translate(0, 0, -0.7); return q; } });
  const CANDY = [['#e5352b', '#c12e1f', '#ff7b6e'], ['#ff8a1f', '#ffb066', '#e2571e'], ['#ffc531', '#ffe08a', '#f4b400'], ['#2aa84a', '#8fd19e', '#0b7a34'], ['#35b8b0', '#9fe0dc', '#0e8f95'], ['#2f73e0', '#9fc3f7', '#1c3f8f'], ['#8b46c9', '#c9a6ea', '#5e2f91'], ['#ff5c8a', '#ffb3c9', '#d92a66'], ['#fbfaf6', '#e9e4d6', '#d9d2bf'], ['#7a5cd6', '#b9a8f0', '#4a35a0'], ['#9d6b43', '#c99a6c', '#6b4424'], ['#33363c', '#8a8f98', '#55595f']];
  // small things in every compartment of a drawer's floor: nx across, ny deep
  function fillAll(d, nx, ny, deep, kinds, n, edge) { const z = inside(d), w = 168 / nx, l = deep / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i), x = i * w + edge, y = j * l + edge; pour(d.all, [x, y, z((i + 0.5) * w, (j + 0.5) * l), w - 2 * edge, l - 2 * edge], kinds(k), n[k % n.length], k + 3 * nx); } }
  function buildBottoms() {
    trays = cabinet('bottoms', X.bottoms, 'bottoms', true, flat4); const [notes, pens, buttons, mix] = trays.d;
    trays.at = [[228, 236], [0, 236], [228, 0], [0, 0]]; trays.d.forEach((d, k) => { d.z = tableZ + 0.2 - lowest(d.all); });
    { const z = inside(notes)(84, 84), book = (x, y, z1, w, l, h, hex, turn) => { const g = group(notes.all, x, y, z1); g.rotation.z = turn; board(g, [-w / 2, -l / 2, 0], [w / 2, l / 2, h], tone(hex, 'matte'), 0.8); board(g, [-w / 2 + 3, -l / 2 - 0.05, 1.4], [w / 2 + 0.05, l / 2 + 0.05, h - 1.4], tone('#fbf8ee', 'matte'), 0.2); board(g, [-w / 2 + 12, -l / 2 - 0.1, h - 0.2], [-w / 2 + 16, l / 2 + 0.1, h + 0.5], tone('#24262b', 'matte'), 0.1); };
      book(58, 84, z, 105, 148, 14, '#35506b', 0); book(60, 82, z + 14.6, 90, 140, 10, '#c9573d', 0.05); for (const [i, c] of ['#ffd84d', '#ff8fb0', '#7fd0c4'].entries()) { const g = group(notes.all, 139, 34 + 52 * i, z); g.rotation.z = [0.06, -0.04, 0.02][i]; board(g, [-22, -22, 0], [22, 22, 12], tone(c, 'matte'), 0.3); } }
    lanes(pens, 84).forEach(([x, z], i) => { const t = thing('pens', ['ycyl', x, 12, 154, z + 4.95, 9.9, 0], i); pens.all.add(t.g); t.g.position.set(...t.at); });
    fillAll(buttons, 4, 3, 168, k => [button(CANDY[k], [8, 6.5, 9, 7][k % 4])], [15, 22, 12, 19], 4);
  }
  // ---- the workshop: a wide cabinet full of screws, bits and batteries
  function buildShop() {
    const c = cabs.shop = cabinet('shop', X.shop, 'shop'), of1 = c.bins.filter(b => b.drawer === 1), S = [[screw(3, 10), 130], [screw(4, 16), 84], [screw(6, 20), 44], [screw(4, 30, 'wood'), 52], [screw(3.6, 38, 'black'), 48]];
    of1.forEach((b, i) => { const g = b.g.children[0].geometry; pour(b.g, [5, 9, floorAt(g, 21, 84), 31.5, 148], [S[i][0]], S[i][1], i + 3); });
    // cables in coils, and chargers
    c.bins.filter(b => b.drawer === 0 && b.b.kind === 'plain').forEach((b, i) => { const z = floorAt(b.g.children[0].geometry, 42, 40), cable = (x, y, z1, hex, turn) => { const g = group(b.g, x, y, z + z1 + 2.4), m = tone(hex, 'silk'); [[20, 0, 0], [17.5, 0.6, 3.2], [21, -0.6, 5.6]].forEach(([r, o2, up], j) => { const q = put(g, shared1('coil' + r, () => new T3.TorusGeometry(r, 1.9, 7, 40)), m); q.position.set(o2, -o2, up); q.scale.y = 0.8; q.rotation.z = turn + j * 0.4; }); };
      if (i) { cable(28, 30, 0, '#24262b', 0.2); cable(54, 48, 7.5, '#f4f2ec', 1.1); cable(34, 56, 15, '#e5352b', 0.6); } else { [[24, 30, 0.1, '#f7f6f2'], [58, 34, -0.15, '#24262b'], [42, 60, 1.5, '#f7f6f2']].forEach(([x, y, a, hex]) => { const g = group(b.g, x, y, z); g.rotation.z = a; board(g, [-13, -13, 0], [13, 13, 26], tone(hex, 'silk'), 2.4); for (const u of [-5, 5]) board(g, [u - 0.8, 13, 9], [u + 0.8, 27, 16], steelish(), 0.2); }); } });
    const bowls = c.bins.find(b => b.b.kind === 'parts'), g = bowls.g.children[0].geometry; [[3, 0], [4, 0], [5, 0], [3, 1], [4, 1], [5, 1]].forEach(([d, w], i) => { const x = 21 + 42 * (i % 3), y = 22 + 40 * (i / 3 | 0), z = floorAt(g, x, y); pour(bowls.g, [x - 10, y - 10, z, 20, 20], [w ? ringed('w' + d, d * 0.55, d * 1.1, 0.9, 14, zinc) : ringed('n' + d, d * 0.5, d * 0.95, d * 0.8, 6, i % 2 ? brass : zinc)], w ? 16 : 14, i + 40); });
  }
  // ---- beads and buttons in low drawers, tape in a high one
  const bead = hex => ({ id: 'bead', mat: () => tone('#ffffff', 'silk'), colors: hex, half: [2.9, 2.9], r: 2.9, lie: 2, geo: () => lathe([[0.9, -2.3], [2.2, -2.1], [2.95, -1], [2.95, 1], [2.2, 2.1], [0.9, 2.3], [0.9, -2.3]], 10) });
  function buildCraft() { const c = cabs.craft = cabinet('craft', X.craft, 'craft'); fillAll(c.d[2], 4, 3, 126, k => [bead(CANDY[k])], [46], 4.5); fillAll(c.d[1], 3, 2, 126, k => [button(CANDY[(k * 2 + 1) % 12], 8), button(CANDY[(k * 2 + 1) % 12], 6)], [26], 4.5); }
  // ---- a drawer in a kitchen: drawn by hand, 262 x 262 x 80 mm inside. Bins of the model's own go in
  const OLD = { floor: 127.15, w: 262, d: 262, far: 214 }, old = {};
  function strip(L, wide, up, thick, nu = 34, nv = 6) {      // a long flat thing along y: half as wide as wide(u), its top at up(u, v), u from 0 to 1, v from -1 to 1
    const P = [], I = [], at = (i, j) => i * (nv + 1) + j, n = (nu + 1) * (nv + 1); for (const low of [0, 1]) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = 2 * j / nv - 1; P.push(v * wide(u), (u - 0.5) * L, up(u, v) - low * thick); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const [a, b, c, d] = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]; I.push(a, b, c, a, c, d, n + a, n + c, n + b, n + a, n + d, n + c); }
    for (let i = 0; i < nu; i++) for (const j of [0, nv]) { const a = at(i, j), d = at(i + 1, j); I.push(...(j ? [a, n + a, n + d, a, n + d, d] : [a, n + d, n + a, a, d, n + d])); } for (let j = 0; j < nv; j++) for (const i of [0, nu]) { const a = at(i, j), b = at(i, j + 1); I.push(...(i ? [a, b, n + b, a, n + b, n + a] : [a, n + b, b, a, n + a, n + b])); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); const q = g.toNonIndexed(); q.computeVertexNormals(); g.computeVertexNormals(); return g;
  }
  const between = (u, l) => { let i = 0; while (i < l.length - 2 && u > l[i + 1][0]) i++; const [a, p] = l[i], [b, q] = l[i + 1], t = clamp((u - a) / (b - a)); return mix(p, q, t * t * (3 - 2 * t)); };
  const CUTLERY = {
    spoon: () => strip(212, u => u > 0.72 ? 21 * Math.sqrt(Math.max(0.001, 1 - ((u - 0.86) / 0.145) ** 2)) : between(u, [[0, 5], [0.05, 9.5], [0.3, 6.5], [0.62, 3.8], [0.72, 6]]), (u, v) => 2 + between(u, [[0, 2], [0.45, 5], [0.72, 1.5], [1, 5]]) - (u > 0.72 ? 7 * (1 - v * v) * Math.max(0, 1 - ((u - 0.86) / 0.145) ** 2) : 0), 1.6),
    knife: () => strip(235, u => between(u, [[0, 6], [0.04, 9], [0.42, 7.5], [0.47, 8], [0.52, 9.5], [0.9, 9], [0.97, 5], [1, 0.6]]), (u, v) => u < 0.46 ? 4.5 - 2 * v * v : 2.4 - 0.8 * v, 2.2),
    fork: () => { const z = u => 2 + between(u, [[0, 2], [0.45, 5], [0.75, 1.2], [1, 6]]), w = [[0, 5], [0.05, 9.5], [0.3, 6.5], [0.6, 3.6], [0.72, 9], [0.78, 13]], neck = strip(212 * 0.79, u => between(u * 0.79, w), u => z(u * 0.79), 1.8); neck.translate(0, -106 + 212 * 0.395, 0); const l = [neck]; for (const i of [-1.5, -0.5, 0.5, 1.5]) { const t = strip(212 * 0.215, u => u > 0.93 ? 1.2 : 2.1, u => z(0.785 + 0.215 * u), 1.8, 8, 2); t.translate(i * 7, 106 - 212 * 0.1075, 0); l.push(t); } return merged(l); },
  };
  const cork = { id: 'cork', mat: () => tone('#d0a271', 'matte'), half: [11, 21], r: 11, geo: () => lathe([[0, -21], [10.4, -21], [11, -20], [11, 20], [10.4, 21], [0, 21]], 18) };
  const clip = { id: 'clip', mat: () => tone('#ffffff', 'silk'), colors: ['#e5352b', '#ffc531', '#2aa84a', '#2f73e0', '#ff8a1f'], half: [5.5, 30], r: 4, geo: () => { const a = new T3.BoxGeometry(10, 60, 3); a.translate(0, 0, 2.2); const b = new T3.BoxGeometry(10, 57, 3); b.translate(0, -1, -2.2); const c = new T3.CylinderGeometry(4, 4, 11, 12); c.rotateZ(Math.PI / 2); c.translate(0, 27, 0); return merged([a, b, c]); } };
  function buildKitchen() {
    const all = old.all = group(world, X.kitchen), F = OLD.floor, z0 = tableZ, { w, d } = OLD, top = wood('#c08a55', 1), pale = wood('#e2c79c', 2), paint = tone('#5f8279', 'matte'), side = tone('#54746c', 'matte'), mat = tone('#3a3d45', 'matte');
    for (const x of [-24, w + 10]) board(all, [x, -10, z0], [x + 14, d + 40, F + 78], side); board(all, [-10, d + 26, z0], [w + 10, d + 38, F + 78], side); board(all, [-10, -10, z0], [w + 10, d + 26, z0 + 12], side); board(all, [-10, -10, F - 24], [w + 10, 30, F - 14], side); board(all, [-34, -40, F + 78], [w + 34, d + 44, F + 104], top, 2.4);
    const front = (g, z, h) => { board(g, [-22, -28, z], [w + 22, -12, z + h], paint, 1.4); const bar = put(g, shared1('bar', () => { const q = new T3.CylinderGeometry(5, 5, 170, 20); q.rotateZ(Math.PI / 2); return q; }), steelish()); bar.position.set(w / 2, -56, z + h - 26); for (const x of [-64, 64]) { const p = put(g, shared1('post', () => new T3.CylinderGeometry(3.6, 3.6, 28, 14)), steelish()); p.position.set(w / 2 + x, -42, z + h - 26); } };
    front(group(all), z0 + 14, F - 34 - z0); const g = old.drawer = group(all); front(g, F - 16, 90);
    for (const x of [-9, w]) board(g, [x, -12, F - 8], [x + 9, d + 9, F + 62], pale); board(g, [0, d, F - 8], [w, d + 9, F + 62], pale); board(g, [0, -12, F - 8], [w, 0, F + 62], pale); board(g, [0, 0, F - 8], [w, d, F - 2], pale, 0.2); board(g, [0.4, 0.4, F - 2], [w - 0.4, d - 0.4, F], mat, 0.2);
    const c = cabs.kitchen = cabinet('kitchen', 0, 'kitchen'); all.add(c.all); g.add(c.all); c.all.position.set(0, d - 252, F);
    old.stacks = []; const tray = c.bins[0]; ['fork', 'knife', 'knife', 'spoon'].forEach((k, i) => { const [, b, z] = tray.b.things[i], h = group(tray.g), n = k === 'knife' ? 3 : 6; for (let j = 0; j < n; j++) { const m = put(h, shared1(k, CUTLERY[k]), steelish()); m.position.set((b[0] + b[2]) / 2 + ((j * 7) % 3 - 1) * 0.7, (b[1] + b[3]) / 2 + ((j * 5) % 4 - 1.5) * 1.5, z + tray.b.floor + 1.5 + j * 3.1); m.rotation.z = ((j * 3) % 5 - 2) * 0.006; } old.stacks.push(h); });
    [[c.bins[1], cork, 7], [c.bins[2], clip, 6]].forEach(([b, k, n], i) => pour(b.g, [5, 9, floorAt(b.g.children[0].geometry, 21, 60), 32, 108], [k], n, 5 + i));
  }
  // ---- a drawer with a sliding cover: it rolls shut over the bins, the handle in front folds out, and the drawer is a case. held: the drawer round the hinge of its handle; case: that, turned and lifted
  let kase = null;
  function buildCover() {
    const c = cabs.cover = cabinet('cover', X.cover, 'cover'), d = c.d[2], z = c.m.z[2], spin = group(c.all, 84, 84, 0), tilt = group(spin), zh = 41.6; tilt.add(d.all); kase = { d, z, spin, tilt, s: c.s.drawers[2], low: tableZ + 0.2 - lowest(d.all), hinge: [-c.m.face - 3.8, zh] };
    const u = 7, top = 3.1 + 4 + 7 * (u - 1) + 4.4 + 6.25 - 0.25; kase.hinge[1] = Math.min(top - 9.8, Math.max((top - 2.5) / 2, 41.6));
  }
  // shut: 0 .. 1; fold: the handle, 0 .. 1; up: 0 the drawer stands on the table, 1 it hangs from its handle
  function coverAt(j) {
    const c = (a, b, f) => span(j, a, b, f), shut = c(0.08, 0.36), fold = c(0.44, 0.52), up = c(0.55, 0.72), away = c(0.90, 1.08), K = kase, [hy, hz] = K.hinge, p = K.d.parts, r = Math.PI / 180;
    for (const q of o.units.coverPoses(cabs.cover.s, K.s, 1 - shut)) { const g = p['slat' + q.i]; g.position.set(q.at[0], q.at[1], q.at[2] + K.z); g.rotation.x = q.turn * r; }
    // (the side is glass for as long as the cover moves: one sees it run in its rails, round the back and under the floor)
    ghosts(p.side_right.children, c(0.0, 0.07) - c(0.36, 0.43), 0.16);
    const h = p.handles, home = h.userData.home, a = -fold * 90 * r; h.rotation.x = a; h.position.set(home[0], home[1] + hy - (hy * Math.cos(a) - hz * Math.sin(a)), home[2] + hz - (hy * Math.sin(a) + hz * Math.cos(a)));
    // turned round the hinge until the front is on top, and round itself, so that one sees the cover
    const t = -up * 90 * r, H = [hy, hz + K.z]; K.d.all.position.set(-84, -H[0], -H[1]); K.tilt.rotation.x = t; K.tilt.position.set(0, H[0] - 84, H[1] + K.low + 190 * up + 26 * c(0.62, 0.78) + 430 * away); K.spin.rotation.z = -150 * r * c(0.56, 0.78);
  }
  // the bins of one drawer once more in a drawer of the same size of another cabinet
  function stock(c, k, from) { const a = cabs[from], z = c.m.z[k] + c.s.grid_extra_thickness - a.m.z[2] - a.s.grid_extra_thickness; for (const b of a.bins.filter(b => b.drawer === 2)) { const g = b.g.clone(); g.position.set(b.home[0], b.home[1], b.home[2] + z); c.d[k].all.add(g); c.d[k].parts['stock' + b.home] = g; } }
  // ---- the front levers of the top drawer: how their points move when pressed (lib/slide_stops.scad: ts_at, ts_put; the measures are those of a 6-unit slider)
  let press = [];
  function levers() {
    const y0 = 14, zd0 = -6.18873, l = 10.88, len = 34, n0 = 2.48493, hh = 4.28493, g0 = 0.0127445, ax = 3.38493;
    const at = (u, f) => { const g = (1 - f) * g0, v = clamp(u, 0, l), t = Math.atan(g * (v - v * v / (2 * len))); return [u, ax - (g * (v * v / 2 - v ** 3 / (6 * len)) + Math.max(0, u - l) * g * (l - l * l / (2 * len))), Math.sin(t), Math.cos(t)]; };
    for (const s of ['left', 'right']) for (const m of cabs.first.d[2].sl[s].children) {
      const p = m.geometry.attributes.position.array, to = p.slice(); let n = 0;
      for (let i = 0; i < p.length; i += 3) {
        const y = p[i + 1] - y0, h = zd0 - p[i + 2]; let u = y, k = 0; for (let j = 0; j < 6; j++) { const a = at(u, 0); k = (h - a[1]) / a[3] + ax; u = y - (k - ax) * a[2]; }
        if (u < 0.05 || u > len + 0.4 || k > hh + 0.25 || k < (u < l - 0.5 ? n0 - 0.25 : -0.9)) continue;
        const b = at(u, 1); to[i + 1] = y0 + b[0] + (k - ax) * b[2]; to[i + 2] = zd0 - (b[1] + (k - ax) * b[3]); n++;
      }
      if (!n) continue; const g = m.geometry.clone(); g.morphAttributes.position = [new T3.BufferAttribute(to, 3)]; m.geometry = g; m.updateMorphTargets(); geos.set(g, 1); press.push(m);
    }
  }

  // ---- other sizes of the first cabinet, by the configurator's own stretching (stretch.js). A trick tells where each point comes from: its place travels along as if it were the normal
  let SH = [];
  const sizes = [{ grid_width: 3, grid_depth: 2, drawer_bin_units: [6, 6, 6] }, { grid_width: 6, grid_depth: 5, num_drawers: 4, bin_units: 6, drawer_bin_units: [8, 6, 6, 6] }];      // (none under 6: their fold-out handles have another shape)
  function shapes() {
    const U = o.units, base = D.designs.first, first = U.design(base), plan0 = U.plan(base), own = new Map(), whence = new Map();
    for (const p of [...plan0.units, ...D.words.four.map(key => ({ key }))]) { const e = units.get(p.key); if (!e || own.has(p.key)) continue; own.set(p.key, { unit: e.unit, set: e.set, slot: e.slot, bodies: e.bodies });
      whence.set(p.key, { unit: e.unit, set: e.set, slot: e.slot, bodies: e.bodies.map(b => { const n = b.position.length / 3, q = new Int16Array(4 * n); for (let i = 0; i < n; i++) for (let d = 0; d < 3; d++) q[4 * i + d] = Math.round(b.position[3 * i + d] * 100); return { ...b, normal: q }; }) }); }
    SH = sizes.map(z => {
      const s = { ...base, ...z }, L = (z.drawer_bin_units || []).length; s.num_drawers = L || 3; s.label_texts = ['Cables', 'Batteries', 'Tools', 'Desk'].slice(-s.num_drawers);
      const plan = U.plan(s), g = group(world, X.size), out = { g, m: plan.m, parts: [] }; g.visible = false;
      for (const p of plan.units) {
        if (!/^(cabinet_|feet|labels|drawer_face|handles)/.test(p.unit)) continue;         // (its drawers stay shut: nothing else shows)
        const a = root.Stretch.make(p, plan, own, U, true), b = root.Stretch.make(p, plan, whence, U, true); if (!a) { console.warn('intro: no stretched', p.unit); continue; }
        const k0 = Math.min(p.drawer, 2), was = plan0.units.find(q => q.unit === p.unit && q.drawer === k0).at, h = group(g);
        a.forEach((body, n) => { const geo = new T3.BufferGeometry(), N = body.position.length / 3, from = new Float32Array(3 * N); for (let i = 0; i < N; i++) for (let d = 0; d < 3; d++) from[3 * i + d] = b[n].normal[4 * i + d] / 100;
          geo.setAttribute('position', new T3.BufferAttribute(from, 3)); geo.setAttribute('normal', new T3.InterleavedBufferAttribute(new T3.InterleavedBuffer(body.normal, 4), 3, 0, true)); geo.setIndex(new T3.BufferAttribute(body.index, 1)); geo.morphAttributes.position = [new T3.BufferAttribute(body.position, 3)]; geo.computeBoundingSphere(); geos.set(geo, 1);
          const e = put(h, geo, of(root.Units.tag(p.unit, body.i, Math.min(p.drawer, 2), first), '')); e.updateMorphTargets(); });
        out.parts.push({ h, a: was, b: p.at, late: p.drawer > 2 });
      }
      return out;
    });
  }

  // j: how far into that act. First the smallest, then as wide, deep and high as the place allows
  function sizesAt(j, on) {
    const a = 1 - span(j, 0.12, 0.30), b = span(j, 0.36, 0.62), k = j < 0.33 ? 0 : 1, f = k ? b : a; SH.forEach((x, i) => { x.g.visible = on && i === k; }); if (!on) return;
    const one = SH[k], M0 = D.plans.first.m; one.g.position.set(X.size + (M0.x0 + M0.x1 - one.m.x0 - one.m.x1) / 2 * f, 0, SPACE.z);
    for (const p of one.parts) { p.h.position.set(...p.a.map((v, i) => mix(v, p.b[i], f))); if (p.late) p.h.position.y += 26 * (1 - smooth((f - 0.45) / 0.5)); for (const m of p.h.children) m.morphTargetInfluences[0] = f; p.h.visible = !p.late || f > 0.02; }
  }
  // ---- the wall: the last cabinet gets eight more round it. Their pieces are its own, stretched; a row's three cabinets are drawn at once
  const GONE = END - 0.02; let wall = null, bed = null; const kit = new Map();
  // the geometries of a piece of a row's cabinet: [[geometry, color tag]]
  function pieceOf(n, unit, drawer = 0) {
    if (!pieceOf.A) pieceOf.A = o.units.plan(D.wall.rows.A.params);
    const id = `${n} ${unit} ${drawer}`; if (kit.has(id)) return kit.get(id);
    const U = o.units, params = D.wall.rows[n].params, plan = kit.get(n) || U.plan(params); kit.set(n, plan); const s = U.design(params), p = plan.units.find(u => u.unit === unit && u.drawer === drawer), e = units.get(p.key);
    if (!buildWall.own) buildWall.own = new Map([...D.plans.first.units, ...pieceOf.A.units].map(u => [u.key, units.get(u.key)]).map(([k, u]) => [k, { unit: u.unit, set: u.set, slot: u.slot, bodies: u.bodies }]));
    const bodies = e ? e.bodies : root.Stretch.make(p, plan, buildWall.own, U); if (!bodies) throw new Error('no piece ' + id);
    const l = bodies.map(b => [geometry(b), root.Units.tag(unit, b.i, drawer, s)]); l.at = p.at; kit.set(id, l); return l;
  }
  function keyGeo(k) { const { p, x } = D.wall.keyset[k], P = new Float32Array(3 * x.length); x.forEach((v, i) => { for (let d = 0; d < 3; d++) P[3 * i + d] = p[3 * v + d] / 100; }); const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.computeVertexNormals(); geos.set(g, 1); return g; }
  function buildWall() {
    const { place, rows, joints } = D.wall, names = Object.keys(rows), home = place[1][0], all = group(world, X.look); wall = { all, rows: [], keys: [] };
    const words = [[...D.words.beside.slice(0, 3), null, null, null, ...D.words.beside.slice(3)], D.words.rows.slice(0, 6), D.words.rows.slice(6)], z0 = D.plans.first.m, face = u => o.units.measures(o.units.design(D.designs.first)).faceZ(u), base = face(6);
    names.forEach((n, r) => {
      const plan = pieceOf(n, 'cabinet_top') && kit.get(n), many = r ? 3 : 2, row = { cells: [], sets: [] }; wall.rows.push(row);
      for (const c of [0, 1, 2]) if (r || c !== 1) { const g = group(all); row.cells.push({ g, c, at: place[c][r].map((v, i) => v - home[i]) }); }
      for (const u of plan.units) {
        if (!/^(cabinet_(side|top|bottom)|feet|drawer_face|handles)/.test(u.unit)) continue;     // (shut, and with their backs to the table's other side: nothing else shows)
        for (const [geo, tag] of pieceOf(n, u.unit, u.drawer)) { const i = new T3.InstancedMesh(geo, of(tag, n), many); i.castShadow = i.receiveShadow = true; i.frustumCulled = false; i.position.set(...u.at); all.add(i); row.sets.push(i); }
      }
      const L = plan.units.filter(u => u.unit === 'labels'), k = L.length;
      row.cells.forEach(({ g, c }) => L.forEach((u, d) => { const e = units.get(words[r][k * c + d]), up = face(rows[n].params.drawer_bin_units[d]) - base; for (const b of e.bodies) put(group(g, u.at[0], u.at[1], u.at[2] + up), geometry(b), of(root.Units.tag('labels', b.i, d), n)); }));
    });
    // the first cabinet's own fronts, as narrow as those of its neighbors
    wall.fronts = W.d.map((d, k) => { const g = group(d.all, ...d.parts.face.userData.home); for (const [geo, tag] of pieceOf('A', 'drawer_face', k)) put(g, geo, of(tag, 'w')); return [d.parts.face, g]; });
    // the keys: in the middle of a joint, from the bottom of the upper key hole
    const orange = stuff('#ff6a13'), g = { key: keyGeo('sbs_keys'), tall: keyGeo('sbs_tall_keys') };
    for (const j of joints) if (j.z > 10) { const m = put(all, g[j.kind], orange), at = [j.x - home[0], j.y - home[1], j.z - home[2] - 4.3]; m.position.set(...at); wall.keys.push({ m, at, row: j.z < 200 ? 0 : j.z < 330 ? 1 : 2 }); }
    wall.keys.sort((a, b) => a.row - b.row || b.at[0] - a.at[0] || a.at[1] - b.at[1]);
  }
  const still4 = new T3.Matrix4();
  function wallAt(T) {
    const on = T > WALL - 0.05 && T < GONE; wall.all.visible = on; const shut = T > WALL + 0.02;
    for (const d of W.d) { for (const [n, g] of Object.entries(d.parts)) if (n !== 'face' && n !== 'labels' && n !== 'handles' && !/^bin/.test(n)) g.visible = !shut; if (shut) for (const g of Object.values(d.sl)) g.visible = false; }
    for (const [wide, narrow] of wall.fronts) { wide.visible = T < WALL; narrow.visible = !wide.visible; }
    if (!on) return; const t = (T - WALL) / 0.86;
    // one neighbour comes along the table from behind, the other is set down (behind it would cross the words); both close the last gap sideways; the rows above come straight down onto the keys
    const side = [0.01, 0, 0.17], put3 = (row, r) => { row.cells.forEach((q, i) => {
      const c = q.c, f = r ? snapDown((t - [0.49, 0.72][r - 1] - [0.035, 0, 0.07][c]) / 0.12) : clamp((t - side[c]) / 0.22), away = 1 - f;
      if (r) q.g.position.set(q.at[0], q.at[1], q.at[2] + 480 * away); else q.g.position.set(q.at[0] + (c - 1) * 34 * (1 - smooth((f - 0.72) / 0.28)), c ? 0 : 1500 * (1 - snapDown(f / 0.8)), c ? 620 * (1 - snapDown(f / 0.7)) : 0); q.g.visible = f > 0;
      for (const s of row.sets) { s.setMatrixAt(i, still4.makeTranslation(q.g.position.x, q.g.position.y, q.g.visible ? q.g.position.z : -9000)); } }); for (const s of row.sets) { s.instanceMatrix.needsUpdate = true; s.visible = row.cells.some(q => q.g.visible); } };
    wall.rows.forEach(put3); const n = [0, 0, 0];
    for (const k of wall.keys) { const i = n[k.row]++, f = snap((t - [0.40, 0.66, 0.915][k.row] - 0.014 * i) / 0.07); k.m.visible = f > 0; k.m.position.set(k.at[0], k.at[1], k.at[2] + 90 * (1 - f)); k.m.scale.setScalar(Math.max(0.01, smooth(f / 0.3))); }
  }
  const snapDown = t => { t = clamp(t); return 1 - (1 - t) ** 3 * (1 + 0.6 * t); };            // comes down fast, sets itself down softly

  // ---- the plates of three printers, one printer beside the other, its first plate in front. The parts lie as the planner puts them (intro_build.mjs)
  function buildPlates() {
    const { plan, turns, rows } = D.wall, all = group(world, X.plates), steel = stuff('#3a3d43', 'matte', { roughness: 0.62 }), rim = stuff('#6d727b', 'matte', { roughness: 0.55 }); bed = { all, parts: [], plates: [] };
    const GAP = 46, FRONT = -1420, wide = plan.printers.reduce((a, p) => a + p.w + GAP, -GAP); let x = 84 - wide / 2;
    const slab = (w, d, h) => { const s = new T3.Shape(), a = 9; s.moveTo(a, 0); s.lineTo(w / 2 - 46, 0); s.lineTo(w / 2 - 38, -13); s.lineTo(w / 2 + 38, -13); s.lineTo(w / 2 + 46, 0); s.lineTo(w - a, 0); s.absarc(w - a, a, a, -Math.PI / 2, 0); s.lineTo(w, d - a); s.absarc(w - a, d - a, a, 0, Math.PI / 2); s.lineTo(a, d); s.absarc(a, d - a, a, Math.PI / 2, Math.PI); s.lineTo(0, a); s.absarc(a, a, a, Math.PI, 1.5 * Math.PI); return new T3.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 2, curveSegments: 8 }); };
    const orange = stuff('#ff6a13'), keys = { sbs_keys: keyGeo('sbs_keys'), sbs_tall_keys: keyGeo('sbs_tall_keys') }, words = [...D.words.beside, ...D.words.rows]; let word = 0;
    plan.printers.forEach((p, i) => {
      p.plates.slice(0, 3).forEach((q, k) => {
        const g = group(all, x, FRONT + k * (p.d + GAP), tableZ); put(g, slab(p.w, p.d, 3.4), steel); g.position.z += 0.8; bed.plates.push({ g, k, i, x });
        const line = new T3.BufferGeometry(), P = []; for (let a = 1; a * 40 < p.w; a++) P.push(a * 40, 8, 4.35, a * 40, p.d - 8, 4.35); for (let a = 1; a * 40 < p.d; a++) P.push(8, a * 40, 4.35, p.w - 8, a * 40, 4.35); line.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); const lm = new T3.LineBasicMaterial({ color: linear('#5d626c'), transparent: true, opacity: 0.55 }); mats.push(lm); g.add(new T3.LineSegments(line, lm)); geos.set(line, 1);
        q.items.forEach((it, j) => {
          const h = group(all), inner = group(h), turn = new T3.Quaternion(...(turns[/^labels/.test(it.part) ? 'drawer_face' : it.part] || [0, 0, 0, 1])), box = new T3.Box3(), add = (geo, mat, x = 0, y = 0) => { const m = put(inner, geo, mat); m.position.set(x, y, 0); geo.computeBoundingBox(); return m; };
          if (keys[it.part]) for (let a = 0; a < it.many; a++) add(keys[it.part], orange, 25 * (a % 2), 18.6 * (a >> 1));
          else if (/^labels/.test(it.part)) for (let a = 0; a < rows[it.n].params.num_drawers; a++) { const e = units.get(words[word++ % words.length]); for (const b of e.bodies) put(group(inner, 0, 0, 17.1 * a), geometry(b), of(root.Units.tag('labels', b.i, 0), it.n)); }
          else if (it.part === 'handles') kit.get(it.n).units.filter(u => u.unit === 'handles').forEach((u, a) => { for (const [geo, tag] of pieceOf(it.n, 'handles', u.drawer)) put(group(inner, 0, 0, HANDLES * a), geo, of(tag, it.n)); });
          else { for (const [geo, tag] of pieceOf(it.n, it.part === 'front_pin' ? 'front_pin_left' : it.part, it.drawer)) add(geo, of(tag, it.n)); if (it.part === 'cabinet_bottom') for (const [geo, tag] of pieceOf(it.n, 'feet')) add(geo, of(tag, it.n)); }
          // turned as it prints, then moved so that its middle is where the planner has it, and its lowest point on the plate
          const end = new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0, 0, 1), it.rot * Math.PI / 180).multiply(turn), v = new T3.Vector3();
          inner.updateMatrixWorld(true); const back = h.matrixWorld.clone().invert(), local = new T3.Matrix4(); const mid = new T3.Box3(); inner.traverse(m => { if (m.isMesh) { local.multiplyMatrices(back, m.matrixWorld); const a = m.geometry.attributes.position; for (let c = 0; c < a.count; c += 3) mid.expandByPoint(v.fromBufferAttribute(a, c).applyMatrix4(local)); } });
          const c = mid.getCenter(new T3.Vector3()); inner.position.copy(c).negate(); inner.updateMatrixWorld(true);
          inner.traverse(m => { if (m.isMesh) { local.multiplyMatrices(back, m.matrixWorld); const a = m.geometry.attributes.position; for (let e = 0; e < a.count; e++) box.expandByPoint(v.fromBufferAttribute(a, e).applyMatrix4(local).applyQuaternion(end)); } });
          bed.parts.push({ h, end, start: q.start + j * 9 + i, to: [g.position.x + it.x - (box.min.x + box.max.x) / 2, g.position.y + it.y - (box.min.y + box.max.y) / 2, g.position.z + 4.2 - box.min.z] });
        });
      }); x += p.w + GAP;
    });
    bed.parts.sort((a, b) => a.start - b.start); bed.parts.forEach((p, i) => { p.n = i; p.from = [X.look - X.plates + 84 + 105 * ((i * 2) % 5 - 2), 330 + 60 * (i % 3), 60 + 40 * (i % 2)]; });
  }
  const HANDLES = 45.8;            // from one fold-out handle to the next on the plate (lib/handles.scad: fp_step)
  const i3 = [2, 1, 0], upright = new T3.Quaternion();
  function platesAt(T) {
    const t = T - PRINT, on = t > -0.02 && T < GONE; bed.all.visible = on; if (!on) return; const N = bed.parts.length;
    for (const p of bed.plates) { const f = clamp((t - 0.09 - 0.02 * (2 - p.k) - 0.008 * i3[p.i]) / 0.13); p.g.visible = f > 0; p.g.position.x = p.x - 2600 * (1 - snapDown(f)); }
    for (const p of bed.parts) {
      const f = clamp((t - 0.13 - 0.40 * p.n / N) / 0.17); p.h.visible = f > 0; if (!p.h.visible) continue;
      const go = smooth((f - 0.16) / 0.72), down = f < 0.5 ? 1 : 1 - smooth((f - 0.52) / 0.48), up = smooth(f / 0.36), high = 560 + 75 * (p.n % 3);       // up behind the wall, over it, and down
      p.h.position.set(mix(p.from[0], p.to[0], go), mix(p.from[1], p.to[1], go), f < 0.5 ? mix(p.from[2], high, up) : mix(p.to[2], high, down)); p.h.quaternion.copy(upright).slerp(p.end, smooth((f - 0.1) / 0.62));
    }
  }

  // ---------------------------------------------------------------- colors of the cabinet that changes them: from one set to the next, as a line that runs over it
  const paints = [plainPaint, o.paints && o.paints[0] || plainPaint, o.paints && o.paints[1] || plainPaint, o.paints && o.paints[2] || plainPaint, { body: {}, text: {}, use: {}, piece: {} }];
  function wash(T) {
    const steps = [[6.02, 6.13, 0, 1], [6.20, 6.33, 1, 2], [6.42, 6.54, 2, 3], [6.78, 6.90, 3, 4]]; let now = steps[0]; for (const s of steps) if (T >= s[0] - 0.02) now = s;
    const f = clamp((T - now[0]) / (now[1] - now[0])), dir = new T3.Vector3(0.80, -0.36, -0.48) , mid = new T3.Vector3(X.look + 84, 80, -90), far = 330; dir.normalize();
    shared.uWash.value.set(dir.x, dir.y, dir.z, dir.dot(mid) - far + 2 * far * f);
    if (wash.at !== now[2]) { wash.at = now[2]; for (const m of tags.values()) if (m.userData.group === 'w') { const a = filament(paints[now[2]], m.userData.k, m.userData.what), b = filament(paints[now[3]], m.userData.k, m.userData.what); m.color.copy(linear(a.hex)); m.userData.next.copy(linear(b.hex)); m.roughness = ((LOOK[a.finish] || 0.5) + (LOOK[b.finish] || 0.5)) / 2; } }
  }

  // ================================================================ the story: where everything is at t
  // a drawer d, out by y mm: its sliders go half as far
  const slide = (d, y) => { d.all.position.set(0, -y, 0); for (const s of ['left', 'right']) if (d.sl[s]) d.sl[s].position.y = -Math.min(y / 2, 100); };
  // The part about the drawer's stop, j: the drawer is pulled out until it stops, pulled at, taken off with both levers down, put back on. open, off: how far it is out
  // on its sliders and off them; levers: how far they are pressed; push: the finger's marks; rel: where the drawer is on its sliders
  function stopAt(t) {
    const j = t - OPEN, c = (a, b, f) => span(j, a, b, f), pull = (a, b) => Math.sin(Math.PI * c(a, b, u => u)) ** 2, open = 118 * c(-0.10, 0.07) + (STOP - 118) * c(0.08, 0.23, u => 1 - (1 - u) ** 1.6) - 6 * (pull(0.245, 0.285) + pull(0.285, 0.325)) - 16 * pull(0.752, 0.802);
    const off = 130 * (c(0.46, 0.585) - c(0.635, 0.75, u => u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2)), rel = -Math.min(100, open / 2) - off;
    return { open: open * (1 - c(0.87, 0.97)), off, rel, levers: Math.max(j > 0.62 ? needs('drawer', rel) : 0, c(0.385, 0.445) - c(0.60, 0.625)), push: c(0.335, 0.365) - c(0.60, 0.625), lens: c(0.02, 0.07) - c(0.825, 0.86), click: c(0.75, 0.795, u => u) };
  }
  // the thin drawer that is taken out: how far it is out; fold: the handle's angle, 0 .. 1; squeeze: how far the arms are pressed, 0 .. 1; lift: up from its grooves, once it is free
  function thinAt(t) {
    const j = t - N.thin, c = (a, b, f) => span(j, a, b, f), far = D.fold.squeeze[0], pull = (a, b) => Math.sin(Math.PI * c(a, b, u => u)) ** 2, open = far * c(0.20, 0.38, u => 1 - (1 - u) ** 1.7) - 5 * (pull(0.40, 0.44) + pull(0.44, 0.48)), off = 96 * c(0.575, 0.68);
    return { fold: c(0.06, 0.17), y: open + off, squeeze: c(0.52, 0.56) - c(0.66, 0.69), marks: c(0.495, 0.525) - c(0.60, 0.63), lift: 34 * c(0.66, 0.78) };
  }
  function pose(t, opening) {
    const s = (t0, t1, f) => span(t, t0, t1, f), show = (c, on) => { if (c) c.all.visible = on; return !!c && on; }, near = (n, a = 0.3, b = 0.3) => t > n - a && t < n + 1 + b;
    // ---- the pencils: ten colors, the lowest three drawers open. They close; then the highest drawer alone
    if (show(cabs.pencils, t < N.thin + 1.3)) { const H = thinAt(t); cabs.pencils.d.forEach((d, k) => {
      const i = 9 - k, late = clamp(opening * 1.5 - 0.2 * (9 - i)), up = smooth(late), y = t < N.thin ? (i < 7 ? 0 : [58, 116, 174][i - 7]) * up * (1 - s(0.50 + 0.07 * (i - 7), 0.68 + 0.07 * (i - 7))) : 0, one = k === 9 && t >= N.thin;
      d.all.position.set(0, -(one ? H.y : y), one ? H.lift : 0); foldAt(d, one ? mix(D.fold.turn[2], D.fold.turn[3], H.fold) : D.fold.turn[2]); for (const m of d.pencils) m.visible = d.all.position.y < -3;
    }); arms.morphTargetInfluences[0] = t >= N.thin ? H.squeeze : 0; }
    // ---- all the way open, stopped, taken off, put back
    if (show(cabs.first, near(N.open))) { const H = stopAt(t); cabs.first.d.forEach((d, k) => { slide(d, k === 2 ? H.open : 0); if (k === 2) d.all.position.y -= H.off; for (const b in d.parts) if (/^bin/.test(b)) d.parts[b].visible = d.all.position.y < -0.6; }); for (const m of press) m.morphTargetInfluences[0] = H.levers; }
    // ---- it grows into its place
    if (space) { space.visible = near(N.size, 0.16); sizesAt(t - N.size, space.visible); }
    if (show(trays, near(N.bottoms))) { const j = t - N.bottoms; trays.d.forEach((d, k) => {
      const [x, y] = trays.at[k], i = [3, 1, 2, 0][k], f = i ? snapDown((j - 0.36 - 0.055 * i) / 0.16) : 1; d.all.visible = f > 0; d.all.position.set(x + (i ? [0, -520, 620, 620][i] * (1 - f) : 0), y, d.z + (i ? 0 : 0)); });
      trays.bins.forEach((b, i) => { const f = (j - 0.05 - 0.055 * i) / 0.15; b.g.visible = f > 0; b.g.position.z = b.home[2] + 520 * (1 - snapDown(f)); }); }
    if (show(cabs.shop, near(N.shop))) { const j = N.shop, shut = 1 - s(j + 0.86, j + 1.0); [[186, 0.02], [118, 0.09], [56, 0.16]].forEach(([y, a], k) => slide(cabs.shop.d[k], y * s(j + a, j + a + 0.2) * shut)); }
    if (show(cabs.craft, near(N.craft))) { const j = N.craft, shut = 1 - s(j + 0.86, j + 1.0), D3 = cabs.craft.d, m = s(j + 0.40, j + 0.58); slide(D3[2], (122 * s(j + 0.03, j + 0.20) - 78 * m) * shut); slide(D3[1], 88 * s(j + 0.44, j + 0.60) * shut); slide(D3[0], 130 * s(j + 0.48, j + 0.66) * shut); }
    if (old.all) { old.all.visible = near(N.kitchen); if (old.all.visible) { const j = t - N.kitchen, out = OLD.far * (s(N.kitchen - 0.06, N.kitchen + 0.10) - s(N.kitchen + 0.85, N.kitchen + 1.0)); old.drawer.position.y = -out;
      cabs.kitchen.bins.forEach((b, i) => { const f = (j - 0.12 - 0.13 * i - (i ? 0.17 : 0)) / 0.16; b.g.visible = f > 0; b.g.position.z = b.home[2] + 560 * (1 - snapDown(f)); }); old.stacks.forEach((g, i) => { const f = (j - 0.27 - 0.045 * i) / 0.13; g.visible = f > 0; g.position.z = 420 * (1 - snapDown(f)); }); } }
    if (show(cabs.cover, near(N.cover, 0.3, 0.12))) coverAt(t - N.cover);
    // ---- the lock bar, its frame and the lock spring (lib/spring_lock.scad: 12 mm sideways, a slope of 22 degrees after 2.8 mm; the spring snaps the bar over from its middle on)
    if (show(cabs.carry, near(CARRY, 0.25, 0.12))) {
      const h = cabs.carry, k = (t - CARRY) / 0.76, b = (t0, t1) => span(k, t0, t1), tug = k > 0.62 && k < 0.73 ? Math.abs(Math.sin((k - 0.62) / 0.11 * Math.PI * 4)) : 0, P = h.p, shut = b(0.46, 0.58), V = D.spring, x = V.S * (1 - shut), rise = -clamp((x - V.level) * Math.tan(22 * Math.PI / 180), 0, V.lift); P.bar.position.set(x, 0, 0); P.frame.position.z = rise;
      for (const n of [0, 1]) slide(h.d[n], 0); slide(h.d[2], 46 * (b(0.20, 0.30) - b(0.32, 0.42)) + 0.3 * tug);
      // then the handle folds up, and off it goes
      const m = h.m, turn = Math.PI / 2 * s(CARRY + 0.72, CARRY + 0.82), lift = s(CARRY + 0.83, CARRY + 0.96), go = s(CARRY + 0.90, CARRY + 1.12); P.handle.position.set(...m.pivot); P.handle.rotation.x = turn; P.pins.position.copy(P.handle.position);
      h.all.position.set(X.carry - 260 * go, 0, 74 * lift + 420 * s(CARRY + 0.97, CARRY + 1.12)); const lean = 0.09 * (s(CARRY + 0.92, CARRY + 1.0)), hz = m.pivot[2] + 40, hx = m.pivot[0]; h.all.rotation.y = -lean; h.all.position.x += hx - hx * Math.cos(lean) + hz * Math.sin(lean); h.all.position.z += hz - hz * Math.cos(lean) - hx * Math.sin(lean);
      const glass = b(0.02, 0.12) - b(0.86, 0.94); for (const n of ['right', 'left', 'top', 'handle', 'pins']) ghosts(P[n].children, glass); for (const d of h.d) for (const n of ['left', 'right']) ghosts(d.sl[n].children, glass, 0.14);
      springAt(x); open1.spring.visible = glass > 0.001; open1.g.visible = glass > 0.001; P.frame.visible = !open1.g.visible; open1.g.position.z = rise; for (const q of open1.teeth) q.visible = open1.g.visible;
    }
    // ---- colors and words; then the wall goes round it
    if (show(W, t > HUES - 0.3 && t < GONE)) { const j = HUES, stairs = s(j + 0.47, j + 0.56) - s(j + 0.80, j + 0.89); W.d.forEach((d, k) => { d.all.visible = true; slide(d, (STAIR * (2 - k) + 22) * stairs); for (const n in d.parts) if (/^bin/.test(n)) d.parts[n].visible = d.all.position.y < -0.6; }); }
    if (wall && bed) { wallAt(t); platesAt(t); if (W) { labelsAt(6 + t - HUES); wash(6 + t - HUES); } }
    // ---- put together, as the instructions do it: the sides go down into the bottom, a little too far back, and forward; the top onto them, a little too far forward, and to the rear; the back from behind, a little too low, and up.
    // Then the highest drawer on the table in front: sides, back, one push, the front from above. It goes in last, and at the end it opens once more
    if (show(cabs.end, t > N.build - 0.12)) {
      const u = t - N.build, P = cabs.end.p, g = (a, b) => 1 - snap((u - a) / b), far = (a, b) => 1 - snapDown((u - a) / b);
      P.bottom.position.z = 700 * far(-0.10, 0.12);
      for (const [n, a] of [['left', 0.03], ['right', 0.08]]) { P[n].position.set(0, 6 * g(a + 0.10, 0.03), 900 * far(a, 0.10)); P[n].visible = u > a; }
      // (the top: down onto the sides, a little too far forward, then to the rear. The back comes last: from behind, a little too low, then up into the top)
      P.top.position.set(0, -6 * g(0.215, 0.025), 900 * far(0.12, 0.10)); P.top.visible = u > 0.12; P.back.position.set(0, 420 * far(0.22, 0.09), -6 * g(0.305, 0.025)); P.back.visible = u > 0.22;
      cabs.end.d.forEach((d, k) => {
        for (const x of ['left', 'right']) { const q = d.sl[x].userData.home; d.sl[x].visible = u > 0.33; d.sl[x].position.set(q[0], q[1] - 420 * (1 - snap((u - 0.33 - 0.012 * k) / 0.09)), q[2]); }
        if (k < 2) { const a = 0.375 + 0.04 * k, f = snap((u - a) / 0.10); d.all.visible = u > a; if (f < 1) d.all.position.set(0, -520 * (1 - f), 0); else slide(d, 0); } else own(d, u);
      });
    }
  }
  // the drawer that goes together on the table, u: how far in its part of the story
  const AWAY = 250;
  function own(d, u) {
    const p = d.parts, a = 0.47, g = (x, b) => 1 - snap((u - a - x) / b), down = (x, b) => 1 - snapDown((u - a - x) / b), at = (q, x, y, z) => { if (q) q.position.set(q.userData.home[0] + x, q.userData.home[1] + y, q.userData.home[2] + z); }, see = (q, on) => { if (q) q.visible = on; };
    if (d.floor === undefined) d.floor = tableZ - Math.min(...['floor', 'side_left', 'face'].map(n => lowest(p[n])));
    const push = 10 * g(0.17, 0.035), low = 0.8 * g(0.20, 0.012); d.all.visible = u > a;
    at(p.floor, 0, 0, 420 * down(0, 0.07)); for (const [n, x, o] of [['side_left', 0.05, -1], ['side_right', 0.075, 1]]) { at(p[n], o * 190 * g(x, 0.06), push, -low); see(p[n], u > a + x); }
    at(p.back, 0, push, 260 * down(0.11, 0.06) - low); see(p.back, u > a + 0.11); const on = u > a + 0.20; for (const n of ['face', 'labels', 'handles', 'pull']) { at(p[n], 0, -170 * g(0.20, 0.06), 0); see(p[n], on); }
    for (const [n, o] of [['front_pin_left', -1], ['front_pin_right', 1]]) { at(p[n], o * 120 * g(0.262, 0.05), 0, 0); see(p[n], u > a + 0.262); }      // (the two pins that hold it: into its ends)
    for (const n in p) if (/^bin/.test(n)) { at(p[n], 0, 0, 0); see(p[n], u > a + 0.30); }
    const up = smooth((u - 0.757) / 0.05), f = snap((u - 0.79) / 0.12); if (u < 0.91) d.all.position.set(0, -AWAY - 60 * smooth((u - 0.757) / 0.045) * (1 - f) + AWAY * f, d.floor * (1 - up)); else slide(d, 110 * span(END + (u - 1), END + 0.02, END + 0.2));
  }
  const STAIR = 46; let swap = null;
  // labels go up and out of their fronts, others come down into them
  function labelsAt(T) {
    if (!swap) { swap = [0, 1, 2].map(k => ({ own: W.d[k].parts.labels, other: (() => { const e = units.get(D.words.own[k]); if (!e) return null; const g = group(W.d[k].all, ...W.d[k].parts.labels.userData.home); for (const b of e.bodies) put(g, geometry(b), of(root.Units.tag('labels', b.i, k), 'w')); return g; })() })); }
    swap.forEach(({ own, other }, k) => { if (!other) return; const t = 0.010 * (2 - k), out1 = span(T, 6.55 + t, 6.59 + t), in1 = 1 - snap((T - 6.59 - t) / 0.05), out2 = span(T, 6.72 + t, 6.75 + t), in2 = 1 - snap((T - 6.75 - t) / 0.04), z = own.userData.home[2], first = T < 6.59 + t || T >= 6.75 + t;
      own.visible = first; other.visible = !first; own.position.z = z + 30 * (T < 6.68 ? out1 : in2); other.position.z = z + 30 * (T < 6.68 ? in1 : out2); });
  }

  // ---------------------------------------------------------------- the camera. A shot: [T, what it looks at (x, y, z), half its size, turn, height (degrees), room around it]
  const dirOf = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return new T3.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };
  let shots = [], rects = null, W0 = 1, H0 = 1, dpr = 1;
  function fit(half, az, el, fill, aspect) {
    const d = dirOf(az, el), side = new T3.Vector3(0, 1, 0).cross(d).normalize(), up = d.clone().cross(side), tv = Math.tan(15 * Math.PI / 180) * fill, th = tv * aspect; let far = 0; const p = new T3.Vector3();
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) { p.set(i * half[0], j * half[2], k * half[1]); far = Math.max(far, p.dot(d) + Math.max(Math.abs(p.dot(side)) / th, Math.abs(p.dot(up)) / tv)); }
    return far;
  }
  function plan(list, r) {               // r: { main, last }: the part of the page that is free for the picture, and the configurator's stage
    rects = r; shots = list.map(([T, at, half, az, el, fill = 0.86, where = 'main']) => ({ T: o.paged(T), x: at[0], y: at[1], z: at[2], az, el, far: Math.log(fit(half, az, el, fill, r[where].w / r[where].h)), rx: r[where].x, ry: r[where].y, rw: r[where].w, rh: r[where].h }));
    for (const k of ['x', 'y', 'z', 'az', 'el', 'far', 'rx', 'ry', 'rw', 'rh']) {      // a curve through all shots that never swings past one (monotone cubic)
      const n = shots.length, m = []; for (let i = 0; i < n - 1; i++) m.push((shots[i + 1][k] - shots[i][k]) / (shots[i + 1].T - shots[i].T));
      shots.forEach((s, i) => { const a = m[i - 1], b = m[i]; if (a === undefined || b === undefined || a * b <= 0) s['d' + k] = 0; else { const h0 = s.T - shots[i - 1].T, h1 = shots[i + 1].T - s.T, w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; s['d' + k] = (w1 + w2) / (w1 / a + w2 / b); } });
    }
  }
  const look = { at: new T3.Vector3() };
  // the light in the studio, 0 .. 1
  let lit = 1; function lamp(f) { if (f === lit) return; lit = f; key.intensity = 1.75 * mix(0.35, 1, f); for (const m of mats) if (m.isMeshStandardMaterial) m.envMapIntensity = mix(0.22, 1, f); }
  let first = 1, page = 0; function aim(t0) { const T = page, late = (1 - smooth(1 - (1 - first) ** 1.6)) * (1 - span(T, 0.1, 0.6));      // late: how much of the very first movement is still to come
    let i = 0; while (i < shots.length - 2 && T > shots[i + 1].T) i++; const a = shots[i], b = shots[i + 1], h = b.T - a.T, t = clamp((T - a.T) / h), t2 = t * t, t3 = t2 * t;
    const v = k => (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * h * a['d' + k] + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * b['d' + k];
    const rw = v('rw'), rh = v('rh'), far = Math.exp(v('far')) * (1 + 0.16 * late); look.at.set(v('x'), v('z'), -v('y')); camera.position.copy(look.at).addScaledVector(dirOf(v('az') + 30 * late, v('el') - 9 * late), far); camera.lookAt(look.at); camera.near = Math.max(8, far * 0.12); camera.far = far + 5200; camera.aspect = rw / rh;
    camera.setViewOffset(rw, rh, -v('rx'), -v('ry'), W0, H0); camera.updateMatrixWorld();
    const r = clamp(far * 0.42, 210, 620), side = span(T, END, END + 0.2), kd = new T3.Vector3(mix(0.16, 0.08, side), mix(1.12, 1.25, side), mix(0.74, 0.8, side)).lerp(new T3.Vector3(1.1, 0.5, -0.1), late).normalize(); lamp(1 - late); key.target.position.copy(look.at); key.position.copy(look.at).addScaledVector(kd, 1500); const c = key.shadow.camera; c.left = c.bottom = -r * 1.25; c.right = c.top = r * 1.25; c.near = 1500 - r * 2.6; c.far = 1500 + r * 2.6; c.updateProjectionMatrix(); key.updateMatrixWorld(); key.target.updateMatrixWorld();
    shared.uSpread.value = 17 / r; ground.position.set(look.at.x, tableZ, look.at.z); ground.scale.set(far * 9, far * 9, 1);
  }
  const tableZ = -12.85;                 // under the feet of cabinets with a lock (they stand on the same table as the others)

  function resize(w, h, ratio) {
    W0 = w; H0 = h; dpr = ratio; R.setPixelRatio(ratio); R.setSize(w, h, false); const W2 = Math.max(1, Math.round(w * ratio / 2)), H2 = Math.max(1, Math.round(h * ratio / 2));
    for (const x of [dt, ra, rb]) if (x) x.dispose(); const opt = { minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false };
    dt = new T3.WebGLRenderTarget(W2, H2, { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter }); dt.depthTexture = new T3.DepthTexture(W2, H2, T3.UnsignedIntType); ra = new T3.WebGLRenderTarget(W2, H2, opt); rb = new T3.WebGLRenderTarget(W2, H2, opt);
    shared.uRes.value.set(Math.floor(w * ratio), Math.floor(h * ratio)); aoU.size.value.set(W2, H2);
  }
  function pass(mat, to) { quad.material = mat; R.setRenderTarget(to); R.render(screen, flat); }
  let tris = 0;
  function render(fine) {
    shared.uTaps.value = fine ? 72 : touch ? 10 : 18; aoU.N.value = fine ? 48 : touch ? 8 : 13;
    shared.uDim.value = light() ? 1 : 1.25; const glass = []; tris = 0;
    R.shadowMap.needsUpdate = true;
    // depth first, at half size: glass and everything unlit stays out
    scene.traverseVisible(m => { if ((m.isMesh && m.material.transparent && m !== ground) || m.isSprite) glass.push(m); }); for (const m of glass) m.visible = false;
    const auto = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false; scene.overrideMaterial = depthOnly; R.setRenderTarget(dt); R.clear(); R.render(scene, camera); tris += R.info.render.triangles; scene.overrideMaterial = null; for (const m of glass) m.visible = true;
    aoU.map.value = dt.depthTexture; aoU.inv.value.copy(camera.projectionMatrixInverse); aoU.scale.value = camera.projectionMatrix.elements[5] / 2; pass(aoMat, ra);
    blurU.map.value = ra.texture; blurU.step.value.set(1 / ra.width, 0); pass(blurMat, rb); blurU.map.value = rb.texture; blurU.step.value.set(0, 1 / ra.height); pass(blurMat, ra);
    shared.uAO.value = ra.texture; R.setRenderTarget(null); R.shadowMap.needsUpdate = auto; R.render(scene, camera); tris += R.info.render.triangles;
  }
  // fine: for a picture that stands still, with much finer light
  function draw(T, opening = 1, fine = still, over = null) { if (!ready) return false; first = opening; page = T; T = o.told(T); pose(T, opening); if (over) magnify(T, fine, over); aim(T); render(fine); return true; }
  // over the picture: a magnifying glass (the lever that stops a drawer, the frame that locks it), a finger's push, and how big a place is. over: a 2D canvas as big as the picture
  let clean = true, glass = null;      // glass: where the magnifying glass is, for the tests
  function magnify(T, fine, over) {
    glass = null;
    const x = over.getContext('2d'); if (!clean) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, over.width, over.height); clean = true; } if (!rects) return;
    const k = (T - CARRY) / 0.76, f = whole ? span(k, 0.10, 0.18) - span(k, 0.85, 0.91) : 0, spot = [X.carry + 180.6, 5.6, whole ? D.spring.fingers[2] - 1.8 : 0];
    if (f > 0.001 && f <= 1) lens(T, fine, over, x, f, spot, spot, 62, 9, 8.6);
    if (T > OPEN && T < OPEN + 1) { const H = stopAt(T); if (H.lens > 0.001) { const d = cabs.first.d[2], s = slideAt('drawer', H.rel, H.levers), at = n => { const q = d.sl[n].userData.home; return [X.first + q[0], q[1] - Math.min(88, H.open / 2) + 38, q[2] - 5]; };
      lens(T, fine, over, x, H.lens, at('right'), [0, 37 * CUTS, JZ - 3 * CUTS], 84, 7, 22 * CUTS, s.g, H.click, H.push > 0.001 && { f: H.push, down: H.levers, at: ['left', 'right'].map(at), in: [0, 37 * CUTS, JZ + CUTS * (-6.4 - 2 * H.levers)] }); } }
    const place = () => { aim(T); const q = over.width / W0; x.setTransform(q, 0, 0, q, 0, 0); clean = false; return (a, b, c) => { const p = new T3.Vector3(a, c, -b).project(camera); return [(p.x + 1) / 2 * W0, (1 - p.y) / 2 * H0]; }; }, line = light() ? '#1c1f26' : '#f4f2ec';
    // two fingers squeeze the drawer: a mark with an arrow on each side, at the pads
    if (T > N.thin && T < N.thin + 1) { const H = thinAt(T); if (H.marks > 0.001) { const on = place(), y = D.fold.squeeze[3] - H.y, z = cabs.pencils.m.z[9] + 3 + H.lift, mid = on(84, y, z); for (const v of [-4, 172]) { const a = on(v, y, z), l = Math.hypot(mid[0] - a[0], mid[1] - a[1]), u = [(mid[0] - a[0]) / l, (mid[1] - a[1]) / l], r = clamp(l * 0.16, 11, 20), c = [a[0] - u[0] * r * (1.7 - 0.7 * H.squeeze), a[1] - u[1] * r * (1.7 - 0.7 * H.squeeze)];
      x.globalAlpha = H.marks; x.fillStyle = '#ffffff'; x.strokeStyle = '#1c1f26'; x.lineWidth = Math.max(2, r * 0.14); x.beginPath(); x.arc(c[0], c[1], r, 0, 7); x.fill(); x.stroke(); x.lineWidth = Math.max(2, r * 0.2); x.lineCap = x.lineJoin = 'round'; const n = [-u[1], u[0]], P = (a, b) => [c[0] + r * (a * u[0] + b * n[0]), c[1] + r * (a * u[1] + b * n[1])]; x.beginPath(); x.moveTo(...P(-0.5, 0)); x.lineTo(...P(0.5, 0)); x.moveTo(...P(0.08, -0.42)); x.lineTo(...P(0.5, 0)); x.lineTo(...P(0.08, 0.42)); x.stroke(); } x.globalAlpha = 1; } }
    // the size of the place in the shelf
    if (space && T > N.size && T < N.size + 1) { const a = span(T, N.size + 0.05, N.size + 0.13) - span(T, N.size + 0.88, N.size + 0.95); if (a > 0.001) { const on = place(), { w, h, z } = SPACE, l = X.size + 84 - w / 2, r = l + w, b = tableZ + z, y = -16, z1 = clamp(Math.min(rects.main.w, rects.main.h) * 0.035, 14, 19);
      const measure = (p, q, say, [dx, dy]) => { const A = [p[0] + dx, p[1] + dy], B = [q[0] + dx, q[1] + dy], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-u[1] * 6, u[0] * 6]; x.globalAlpha = a; x.strokeStyle = line; x.lineWidth = 2; x.beginPath(); x.moveTo(...A); x.lineTo(...B); for (const e of [A, B]) { x.moveTo(e[0] - n[0], e[1] - n[1]); x.lineTo(e[0] + n[0], e[1] + n[1]); } x.stroke();
        x.font = `650 ${z1}px Inter, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], wide = x.measureText(say).width / 2 + 9; x.fillStyle = line; x.beginPath(); x.rect(m[0] - wide, m[1] - z1 * 0.8, 2 * wide, z1 * 1.6); x.fill(); x.fillStyle = light() ? '#ffffff' : '#1c1f26'; x.fillText(say, m[0], m[1] + 0.5); x.globalAlpha = 1; };
      measure(on(l, y, b), on(r, y, b), `${w} mm`, [0, Math.min(34, z1 * 1.7)]); measure(on(l, y, b), on(l, y, b + h), `${h} mm`, [-Math.min(34, z1 * 1.9), 0]); } }
  }
  // cut: shapes that are cut open, which nothing else shows; without them the glass shows the scene itself. push: a finger presses: where in the picture, and where in the glass.
  // spot: what the ring in the picture goes round. look at: what the glass shows, from the turn az and the height el, half: half as much as it shows.
  function lens(T, fine, over, x, f, spot, to, az, el, half, cut, click = 0, push = null) {
    const m = rects.main, wide = m.w < W0 - 1, D = clamp(Math.min(m.w, m.h) * (wide ? 0.43 : 0.5), 150, 400) * mix(0.6, 1, f), R1 = clamp(D * 0.045, 7, 15), cx = m.x + m.w - D / 2 - (wide ? 36 : 10), cy = m.y + m.h - D / 2 - (wide ? 86 : W0 < 700 ? 12 : 36); glass = { x: cx, y: cy, r: D / 2 + 4 };      // (the words begin where the picture's room ends: clear of the glass by 24 px and more)
    aim(T); const p = new T3.Vector3(spot[0], spot[2], -spot[1]).project(camera), px = (p.x + 1) / 2 * W0, py = (1 - p.y) / 2 * H0;
    const off = cut && scene.children.concat(world.children).filter(c => c.visible && c !== world && !c.isLight && c !== cut && c !== key.target);
    const on = (q, w, h) => { const p = new T3.Vector3(q[0], q[2], -q[1]).project(camera); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h]; }, marks = push ? push.at.map(q => on([q[0], q[1], q[2] + 3 - 3 * push.down], W0, H0)) : [];
    const d = dirOf(az, el), n = Math.ceil(D), far = half / Math.tan(15 * Math.PI / 180); look.at.set(to[0], to[2], -to[1]); camera.position.copy(look.at).addScaledVector(d, far); camera.lookAt(look.at); camera.near = 8; camera.far = 5000; camera.aspect = 1; camera.setViewOffset(n, n, 0, 0, W0, H0); camera.updateMatrixWorld();
    const inner = push && (() => { const p = new T3.Vector3(push.in[0], push.in[2], -push.in[1]).applyMatrix4(camera.matrixWorldInverse), k = 1 / Math.tan(15 * Math.PI / 180) / -p.z; return [cx + p.x * k * D / 2, cy - p.y * k * D / 2]; })();
    if (off) { for (const c of off) c.visible = false; cut.visible = true; const c = key.shadow.camera; key.target.position.copy(look.at); key.position.copy(look.at).add(new T3.Vector3(-700, 1150, 420)); c.left = c.bottom = -190; c.right = c.top = 190; c.near = 900; c.far = 1900; c.updateProjectionMatrix(); key.updateMatrixWorld(); key.target.updateMatrixWorld(); shared.uSpread.value = 0.03; }
    R.setScissor(0, H0 - n, n, n); R.setScissorTest(true); render(fine); R.setScissorTest(false); if (off) { for (const c of off) c.visible = true; cut.visible = false; }
    const q = over.width / W0, u = R.domElement.width / W0; x.setTransform(q, 0, 0, q, 0, 0); clean = false; x.globalAlpha = f; const a = Math.atan2(cy - py, cx - px), line = light() ? '#1c1f26' : '#f4f2ec'; x.lineWidth = 2.5; x.strokeStyle = line;
    x.beginPath(); x.arc(px, py, R1, 0, 7); x.moveTo(px + R1 * Math.cos(a), py + R1 * Math.sin(a)); x.lineTo(cx - D / 2 * Math.cos(a), cy - D / 2 * Math.sin(a)); x.stroke();
    // the moment it clicks: a ring goes out from there, once
    if (click > 0 && click < 1) { x.globalAlpha = f * (1 - click); x.lineWidth = 3; x.beginPath(); x.arc(px, py, R1 * (1 + 2.2 * click), 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, D / 2 + 16 * click, 0, 7); x.stroke(); x.globalAlpha = f; }
    x.save(); x.beginPath(); x.arc(cx, cy, D / 2, 0, 7); x.fillStyle = light() ? '#e9e7e1' : '#23262d'; x.fill(); x.clip(); x.drawImage(R.domElement, 0, 0, n * u, n * u, cx - D / 2, cy - D / 2, D, D); x.restore();
    x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, D / 2, 0, 7); x.stroke();
    // it says that the parts are cut here: real ones have no slot that one can see through
    { const say = 'Cut open', z = clamp(D * 0.046, 13, 17), r = z * 0.95, y = cy + D / 2 - r * 0.7; x.font = `650 ${z}px Inter, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(say).width / 2 + z * 0.8; x.fillStyle = line; x.beginPath(); x.arc(cx - w + r, y, r, Math.PI / 2, 1.5 * Math.PI); x.arc(cx + w - r, y, r, -Math.PI / 2, Math.PI / 2); x.closePath(); x.fill(); x.fillStyle = light() ? '#ffffff' : '#1c1f26'; x.fillText(say, cx, y + 0.5); }
    // a finger's push: a round mark with an arrow down, on the lever in the glass and on both levers in the picture
    if (push) { const dot = (px, py, r) => { x.globalAlpha = f * push.f; x.fillStyle = '#ffffff'; x.strokeStyle = '#1c1f26'; x.lineWidth = Math.max(2, r * 0.14); x.beginPath(); x.arc(px, py - r, r, 0, 7); x.fill(); x.stroke(); x.lineWidth = Math.max(2, r * 0.2); x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(px, py - r * 1.5); x.lineTo(px, py - r * 0.5); x.moveTo(px - r * 0.42, py - r * 0.92); x.lineTo(px, py - r * 0.5); x.lineTo(px + r * 0.42, py - r * 0.92); x.stroke(); };
      { const r = clamp(D * 0.05, 8, 20); dot(inner[0], inner[1] + r, r); }      // (on the lever, beside the block's way, where the hollow for the thumb is)
       for (const [a, b] of marks) dot(a, b - R1 * 0.9, clamp(D * 0.045, 9, 16)); }
    x.globalAlpha = 1;
  }
  function dispose() { gone = true; for (const g of geos.keys()) g.dispose(); for (const m of mats) m.dispose(); for (const x of [dt, ra, rb]) if (x) x.dispose(); scene.environment.dispose(); R.dispose(); R.forceContextLoss(); units = D = null; ready = false; }
  return { load, loadMore, plan, resize, draw, dispose, X, get cabs() { return cabs; }, get bed() { return bed; }, get ready() { return ready; }, get whole() { return whole; }, get triangles() { return tris; }, get glass() { return glass; }, renderer: R, scene, camera, get data() { return D; } };
}
// ---------------------------------------------------------------- where the camera is. [T, looks at, half the size it must show, turn, height, how much of the room that fills, which room]
const at = (n, x, y, z) => [X[n] + x, y, z];
const SHOTS = [
  [0, at('pencils', 84, 20, 50), [105, 166, 60], 34, 32, 0.92],
  [0.45, at('pencils', 84, 20, 50), [105, 166, 60], 30, 34, 0.92],
  [0.88, at('pencils', 84, 90, 62), [105, 120, 62], 30, 24, 0.90],
  [1.06, at('pencils', 100, 20, 84), [104, 90, 40], 26, 26, 0.90],
  [1.18, at('pencils', 100, -20, 86), [100, 90, 36], 24, 30, 0.90],
  [1.40, at('pencils', 84, -60, 84), [108, 150, 44], 32, 36, 0.92],
  [1.62, at('pencils', 84, -80, 90), [108, 160, 50], 34, 36, 0.92],
  [1.82, at('pencils', 84, -110, 104), [108, 170, 50], 24, 48, 0.92],
  [1.93, at('first', 420, -40, 80), [520, 180, 110], 30, 34, 0.92],
  [2.04, at('first', 104, -66, 74), [112, 244, 84], 46, 25, 0.94],
  [2.84, at('first', 104, -66, 74), [112, 244, 84], 50, 25, 0.94],
  [3.02, at('size', 84, 90, 136), [210, 130, 150], 24, 13, 0.92],
  [3.45, at('size', 84, 90, 136), [205, 130, 150], 16, 12, 0.92],
  [3.86, at('size', 84, 90, 136), [205, 130, 150], 10, 11, 0.92],
  [4.04, at('bottoms', 84, 70, 20), [118, 118, 46], 24, 46, 0.90],
  [4.32, at('bottoms', 84, 70, 20), [116, 116, 40], 20, 50, 0.90],
  [4.62, at('bottoms', 198, 190, 10), [220, 226, 36], 8, 64, 0.92],
  [4.86, at('bottoms', 198, 190, 10), [220, 226, 36], 4, 68, 0.92],
  [5.03, at('shop', 105, -20, 80), [140, 200, 104], 32, 30, 0.92],
  [5.40, at('shop', 105, -30, 84), [136, 196, 100], 26, 40, 0.94],
  [5.62, at('shop', 105, -80, 84), [126, 112, 54], 10, 56, 0.88],
  [5.86, at('shop', 105, -80, 84), [126, 112, 54], 4, 58, 0.88],
  [6.03, at('craft', 84, -20, 76), [112, 130, 70], 28, 40, 0.92],
  [6.26, at('craft', 84, -60, 92), [104, 90, 40], 14, 58, 0.90],
  [6.40, at('craft', 84, -60, 92), [104, 90, 40], 10, 58, 0.90],
  [6.68, at('craft', 84, -24, 70), [112, 140, 70], 24, 42, 0.92],
  [6.86, at('craft', 84, -24, 70), [112, 140, 70], 28, 40, 0.92],
  [7.04, at('kitchen', 131, -60, 130), [176, 176, 86], 24, 40, 0.90],
  [7.40, at('kitchen', 131, -72, 140), [160, 160, 60], 16, 50, 0.92],
  [7.84, at('kitchen', 131, -84, 136), [160, 160, 46], 6, 60, 0.92],
  [8.03, at('cover', 84, 60, 26), [120, 140, 46], 46, 26, 0.90],
  [8.36, at('cover', 84, 60, 26), [120, 140, 46], 40, 27, 0.90],
  [8.52, at('cover', 84, 30, 50), [124, 170, 70], 24, 28, 0.90],
  [8.72, at('cover', 84, 84, 106), [130, 90, 136], 16, 14, 0.88],
  [8.86, at('cover', 84, 84, 112), [130, 90, 140], 12, 13, 0.88],
  [9.02, at('carry', 126, 60, 72), [146, 116, 100], 42, 27, 0.94],
  [9.68, at('carry', 126, 60, 72), [146, 116, 100], 44, 27, 0.94],
  [9.82, at('carry', 84, 76, 116), [116, 108, 128], 30, 18, 0.90],
  [9.94, at('carry', 84, 76, 150), [122, 110, 156], 26, 15, 0.90],
  [10.04, at('look', 84, 50, 76), [118, 130, 90], 26, 24, 0.86],
  [10.40, at('look', 84, 40, 78), [118, 140, 92], 32, 25, 0.88],
  [10.74, at('look', 84, 40, 80), [112, 146, 92], 30, 28, 0.90],
  [10.90, at('look', 84, 60, 84), [130, 120, 96], 28, 25, 0.90],
  [11.13, at('look', 116, 60, 100), [350, 110, 106], 30, 28, 0.98],
  [11.28, at('look', 104, 60, 104), [334, 110, 106], 24, 31, 0.98],
  [11.40, at('look', 84, 60, 120), [312, 110, 110], 19, 33, 0.98],
  [11.53, at('look', 84, 70, 190), [312, 104, 170], 26, 20, 0.93],
  [11.68, at('look', 84, 70, 225), [312, 104, 190], 25, 16, 0.93],
  [11.84, at('look', 84, 70, 186), [312, 104, 204], 19, 9, 0.92],
  [11.98, at('look', 84, 70, 186), [312, 104, 204], 17, 9, 0.92],
  [12.20, at('look', 84, -625, 150), [580, 830, 220], 11, 28, 1],
  [12.80, at('look', 84, -630, 100), [572, 825, 190], 5, 38, 1],
  [13.03, at('end', 84, 40, 90), [150, 150, 110], 34, 26, 0.90],
  [13.34, at('end', 84, 20, 88), [140, 160, 108], 36, 27, 0.90],
  [13.50, at('end', 84, -110, 66), [150, 260, 104], 34, 31, 0.92],
  [13.74, at('end', 84, -110, 66), [150, 260, 104], 30, 30, 0.92],
  [13.90, at('end', 84, 0, 86), [150, 190, 106], 33, 24, 0.90],
  [14.00, at('end', 84, 22.125, 78), [100.55, 161.025, 89.45], 31.80, 22.19, 0.86, 'last'],
  [15.00, at('end', 84, 22.125, 78), [100.55, 161.025, 89.45], 31.80, 22.19, 0.86, 'last'],
];
// the colors it tries on, in the filaments the configurator has
const PAINTS = [
  { body: { cabinet: '10100', drawer: '10501', slider: '10104', label: '10100' }, text: {}, use: {}, piece: {} },
  { body: { cabinet: '10101', drawer: '10400', slider: '10101', label: '10101' }, text: {}, use: {}, piece: {} },
  { body: { cabinet: '10100', drawer: '10204', slider: '10203', label: '10100' }, text: {}, use: {}, piece: {} },
];
root.IntroScene = { make, SHOTS, PAINTS, ACTS };
})(window);
