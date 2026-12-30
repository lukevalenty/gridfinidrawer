// The moving pictures of the introduction: one table with everything on it, one camera, one number that says where in the story we are (T: scene + how far through it).
// IntroScene.make(canvas, o) loads the meshes (units.json, intro.json) and gives { draw(T), resize(), ... }; intro.js owns the page, the words and the scrolling.
// Every movement is the real one: a slider goes half as far as its drawer, a drawer leaves its sliders only with both levers down, the lock bar's slope lifts and lowers the
// frame, labels go down into their fronts, and parts come together along the way they are pushed (instructions.js).
(function (root) {
'use strict';
const T3 = root.THREE, SMALL = 2, BINS = 3, SEE = 4, TRAY = 5, SNAP = 6, OPEN = 7, ADD = 8, SIZE = 9, LOCK = 10, WALL = 11, PRINT = 12, END = 13,      // the parts of the page (intro.js), and the clock of everything here: 6.5 is the middle of the seventh
   clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
// The page's time and the story's. In the last screen of every part the words leave and the next ones come (intro.js), so what a part tells has to be over by then: [where the button stops on the page, where the story is then]
const STOPS = [[0.29, 0.29], [0.548, 0.74], [0.565, 0.82], [0.7175, 0.96], [0.647, 0.92], [0.647, 0.88], [0.829, 0.985], [0.798, 0.84], [0.731, 0.89], [0.703, 0.7], [0.743, 0.95], [0.694, 0.92], [0.647, 0.7], [0.2, 0.2]];
const turn = (t, a) => { const n = Math.max(0, Math.min(STOPS.length - 1, Math.floor(t))), f = t - n, p = STOPS[n][a], q = STOPS[n][1 - a]; return n + (f < p ? f / p * q : q + (f - p) / (1 - p) * (1 - q)); }, told = t => turn(t, 0), paged = t => turn(t, 1);
const smooth = t => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10); };                       // starts and stops with weight
const span = (T, a, b, f = smooth) => f(clamp((T - a) / (b - a)));
const snap = t => { t = clamp(t); return t < 0.86 ? 0.965 * smooth(t / 0.86) : 0.965 + 0.035 * ((t - 0.86) / 0.14) ** 3; };     // a part arrives, feels its hook, and clicks home
// where the cabinets stand on the table: far enough apart that a neighbor is not in the picture, near enough that the way from one to the next is never empty
const X = { old: 0, first: -1000, plates: -1000, hero: -1660, end: -2250 };
const STOP = 200, STAIR = 46;                                                                             // how far a drawer comes out on its sliders (200.4 at most)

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
  const studio = new T3.Scene(), pm = new T3.PMREMGenerator(R), box = (w, h, d, x, y, z, c, side = T3.FrontSide) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), new T3.MeshBasicMaterial({ color: new T3.Color(c, c, c), side })); m.position.set(x, y, z); studio.add(m); return m; };
  box(20, 12, 20, 0, 4, 0, 0.34, T3.BackSide); box(8, 0.1, 6, -2, 9.6, 1, 5.2); box(0.1, 6, 7, -9.6, 4, 2, 3.6); box(0.1, 5, 3, 9.6, 3, -2, 1.1); box(9, 3.5, 0.1, 0, 4.5, 9.6, 1.5); box(20, 0.1, 20, 0, -1.8, 0, 0.30);
  scene.environment = pm.fromScene(studio, 0.05).texture; studio.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); pm.dispose();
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
  let D = null, units = null, ready = false, cabs = {}, W = null;
  const geos = new Map();
  function geometry(b) {
    if (b.geo) return b.geo;
    const g = b.geo = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(b.position, 3)); g.setAttribute('normal', new T3.InterleavedBufferAttribute(new T3.InterleavedBuffer(b.normal, 4), 3, 0, true)); g.setIndex(new T3.BufferAttribute(b.index, 1)); g.computeBoundingSphere(); geos.set(g, 1); return g;
  }
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new T3.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  function put(parent, geo, mat) { const m = new T3.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; }
  const library = text => new Promise((ok, no) => { const w = new Worker('viewworker.js?intro', { type: 'module' }); w.onerror = e => { w.terminate(); no(new Error(e.message)); }; w.onmessage = ({ data: m }) => { w.terminate(); m.type === 'error' ? no(new Error(m.message)) : ok(m.units); }; w.postMessage({ type: 'library', id: 1, text }); });
  async function load() {
    const get = f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.text(); });
    const [a, b] = await Promise.all([get('intro.json'), get('units.json')]);
    const la = library(a), lb = library(b); D = JSON.parse(a); D.units = null;
    units = new Map(); for (const u of [...await la, ...await lb]) { const k = `${u.unit} ${u.slot} ${JSON.stringify(u.set)}`; if (!units.has(k)) units.set(k, u); }
    for (const [n, x] of Object.entries(D.wall.rows)) paintOf[n] = x.paint; paints[4] = paintOf.A;
    cabs.hero = cabinet('carry', X.hero, 'A'); W = cabs.first = cabinet('first', X.first, 'w'); cabs.end = cabinet('first', X.end, ''); await null;
    fillKit(); shapes(); buildWall(); buildPlates(); levers(); layOpen(cabs.hero); jointed();
    { const box = new T3.Box3(), v = new T3.Vector3(), d = W.d[2]; for (const g of Object.values(d.parts)) for (const m of g.children) { m.geometry.computeBoundingBox(); box.expandByPoint(v.copy(m.geometry.boundingBox.min).add(g.position)); } trayZ = tableZ + 0.2 - box.min.z; }
    ready = true;
  }
  // a cabinet as groups that move: p.top, p.left ..., and for each drawer d: { all (what slides), left, right (sliders), floor, sideL ... }
  function cabinet(name, x, set) {
    const plan = D.plans[name], m = plan.m, s = o.units.design(D.designs[name]), c = { name, m, x, all: group(world, x), d: [], lift: m.panel - m.z0 + 0 };
    c.p = {}; for (const n of ['bottom', 'back', 'left', 'right', 'top', 'frame', 'bar', 'handle', 'pins']) c.p[n] = group(c.all);
    const to = { cabinet_side_left: 'left', cabinet_side_right: 'right', cabinet_top: 'top', cabinet_bottom: 'bottom', cabinet_back: 'back', feet: 'bottom', carry_handle: 'handle', ch_dowel: 'pins' };
    for (const u of plan.units) {
      const mesh = units.get(u.key); if (!mesh) throw new Error('missing ' + u.key);
      let parent;
      if (/^(drawer_|labels|handles|slider_)/.test(u.unit)) {
        const d = c.d[u.drawer] || (c.d[u.drawer] = { all: group(c.all), parts: {}, sl: {} });
        if (/^slider/.test(u.unit)) { parent = d.sl[u.unit.slice(7)] = group(c.all, ...u.at); parent.userData.home = u.at; } else { const short = u.unit.replace('drawer_', ''); parent = d.parts[short] = group(d.all, ...u.at); parent.userData.home = u.at; }
      } else parent = c.p[to[u.unit]];
      for (const b of mesh.bodies) {
        let g = parent; if (u.unit === 'lock') g = c.p[['frame', 'bar', 'top'][b.i]];
        const q = put(g, geometry(b), of(root.Units.tag(u.unit, b.i, u.drawer, s), set)); q.userData = { unit: u.unit, i: b.i, key: u.key };
        if (u.unit === 'carry_handle' || u.unit === 'ch_dowel') g.position.set(...u.at);
      }
    }
    return c;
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
  // ---- one snap joint cut open, eight times as big, far above everything else: only the magnifying glass sees it (intro_build.mjs). The wall with its two hooks is orange, the top grey
  let joint = null; const JZ = 5000;
  function jointed() {
    const J = D.joint, g = group(world, 0, 0, JZ), top = group(g), loud = [stuff('#ffa51f', 'matte', { emissive: linear('#6b3a00') }), stuff('#c8690a', 'matte')], calm = [stuff('#8f9bb0', 'matte', { emissive: linear('#3a4150') }), stuff('#566074', 'matte')]; g.scale.setScalar(8); g.visible = false;
    const flat3 = (parent, { p, x }, [cut, body]) => { const A = [], B = []; for (let i = 0; i < x.length; i += 3) { const t = [0, 1, 2].map(k => p.slice(3 * x[i + k], 3 * x[i + k] + 3).map(v => v / 100)); (t.every(v => Math.abs(v[0]) < 0.006) ? A : B).push(...t.flat()); }
      for (const [l, mat] of [[A, cut], [B, body]]) { const q = new T3.BufferGeometry(); q.setAttribute('position', new T3.Float32BufferAttribute(l, 3)); q.computeVertexNormals(); geos.set(q, 1); put(parent, q, mat); } };
    flat3(g, J.wall, loud); flat3(top, J.top, calm);
    const hooks = J.bent.map(l => { const h = group(g), P = []; for (let i = 0; i < l.length; i += 2) P.push([l[i] / 100, l[i + 1] / 100]); for (const m of [1, -1]) { const q = new T3.ExtrudeGeometry(new T3.Shape(P.map(([a, b]) => new T3.Vector2(m * a, b))), { depth: J.deep / 100, bevelEnabled: false }), at = q.attributes.position; for (let i = 0; i < at.count; i++) at.setXYZ(i, at.getZ(i), at.getX(i), at.getY(i)); q.computeVertexNormals(); geos.set(q, 1); put(h, q, loud); } return h; });
    joint = { g, top, hooks };
    // the sliders, cut open the same way: one in the cabinet's wall, one with a drawer on it. A lever is a piece of its slider, so its orange fades into the slider's color where it grows out of it
    const bar = [stuff('#eef0f3', 'matte', { emissive: linear('#777b82') }), stuff('#a9b0bb', 'matte')], parts = { wall: [stuff('#6f7885', 'matte', { emissive: linear('#4b535f') }), stuff('#565e6a', 'matte')], drawer: [stuff('#4f8dff', 'matte', { emissive: linear('#2f62d0') }), stuff('#1d4796', 'matte')] };
    const fade = (from, to) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 128; c.height = 4; const q = x.createLinearGradient(0, 0, 128, 0); q.addColorStop(0, from); q.addColorStop(1, to); x.fillStyle = q; x.fillRect(0, 0, 128, 4); const m = new T3.CanvasTexture(c); m.encoding = T3.sRGBEncoding; return m; };
    const lever = [['#eef0f3', '#ff9a1c', '#8a8a8a', 0.30], ['#a9b0bb', '#cf6d0c', '#000000', 0]].map(([a, b, e]) => { const map = fade(a, b), m = stuff('#ffffff', 'matte', { map, emissive: linear(e), emissiveMap: map, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); m.customProgramCacheKey = () => 'introlever'; m.addEventListener('dispose', () => map.dispose()); return m; });
    for (const [n, b, root0, root1] of [['wall', 1, 154, 146], ['drawer', 0, 14, 22]]) {
      const S = J.slides[n], all = group(world, 0, 0, JZ), slider = group(all), other = group(all), deep = S.deep / 100; all.scale.setScalar(CUTS); all.visible = false; flat3(slider, S.slider, bar); flat3(other, S.other, parts[n]);
      const bent = S.bent.map(l => { const P = []; for (let i = 0; i < l.length; i += 2) P.push(new T3.Vector2(l[i] / 100, l[i + 1] / 100)); const q = new T3.ExtrudeGeometry(new T3.Shape(P), { depth: deep, bevelEnabled: false }), at = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < at.count; i++) { const y = at.getX(i); uv.setXY(i, clamp((y - root0) / (root1 - root0), 0.01, 0.99), 0.5); at.setXYZ(i, at.getZ(i) - deep, y, at.getY(i)); } q.computeVertexNormals(); geos.set(q, 1); return put(slider, q, lever); });
      slides[n] = { g: all, slider, other, bent, path: S.path };
    }
  }
  const CUTS = 6, slides = {};
  // the slider y mm from its place in the wall, or the drawer y mm from its place on the slider: how far the lever is pressed aside there (0 .. 1, worked out from the shapes by intro_build.mjs)
  function needs(n, y) { const l = D.joint.slides[n].path; let i = 0; while (i < l.length - 1 && l[i + 1][0] <= y) i++; return l[i][1] / (D.joint.slides[n].bent.length - 1); }
  function slideAt(n, y, f) { const s = slides[n]; (n === 'wall' ? s.slider : s.other).position.y = y; const k = Math.round(f * (s.bent.length - 1)); s.bent.forEach((m, i) => { m.visible = i === k; }); return s; }
  // the top, z mm above its place: the hooks give way as far as they must there, and spring back when the top is home
  function jointAt(z) { const l = D.joint.path; let b = 0; if (z < l[0][0]) { let i = 0; while (i < l.length - 1 && l[i + 1][0] >= z) i++; b = l[i][1]; } const n = Math.round(b * 10); joint.top.position.z = z; joint.hooks.forEach((h, i) => { h.visible = i === n; }); }
  // how far the last cabinet's top is above its place, t: how far into that part of the story
  const LID = [0.23, 0.33, 0.56]; const lid = t => { if (t < LID[1]) return mix(222, 9, smooth((t - LID[0]) / (LID[1] - LID[0]))); const u = clamp((t - LID[1]) / (LID[2] - LID[1])); return u < 0.92 ? mix(9, 0.35, smooth(u / 0.92)) : 0.35 * (1 - ((u - 0.92) / 0.08) ** 2); };
  // meshes that turn to glass
  const ghosts = (list, f, least = 0.09) => { for (const q of list) { if (!q.isMesh) continue; const u = q.userData; if (!u.solid) { u.solid = q.material; u.glass = Object.assign(q.material.clone(), { transparent: true, depthWrite: false, onBeforeCompile: q.material.onBeforeCompile, customProgramCacheKey: q.material.customProgramCacheKey }); mats.push(u.glass); } u.glass.opacity = mix(1, least, f); q.material = f > 0.001 ? u.glass : u.solid; q.castShadow = f < 0.5; } };

  // ---- bins for household things, the model's own (intro_build.mjs), with the things in them. A thing is drawn round its middle, lying along y or standing, so that it can also lie on the table
  const lathe = (l, seg = 26) => new T3.LatheGeometry(l.map(([x, y]) => new T3.Vector2(x, y)), seg), part = {};
  function shared1(id, f) { const g = part[id] || (part[id] = f()); geos.set(g, 1); return g; }
  const paintbox = {}, tone = (hex, finish, more) => paintbox[hex + finish] || (paintbox[hex + finish] = stuff(hex, finish, more));
  const steelish = () => tone('#d3d6dc', 'basic', { metalness: 0.4, roughness: 0.32 });
  function thing(kind, t, i, size) {                      // t: [shape, ...] as in bins_layout.js. Gives { g, at: its middle in the bin, lean, r: half its height when it lies on the table, half: half its size there }
    const g = new T3.Group(), add = (id, f, m) => put(g, shared1(id, f), m);
    if (kind === 'tools') { const [, x, y0, z0, y1, z1, d] = t[0], R = d / 2, L = Math.abs(y1 - y0), tip = Math.abs(t[1][4] - y1), way = y1 > y0 ? 1 : -1, c = ['#e5352b', '#ff8a1f', '#ffc531', '#2aa84a', '#2f73e0', '#8b46c9'][i % 6];
      add('grip', () => lathe([[0, -L / 2], [R * 0.7, -L / 2], [R, -L / 2 + 3], [R, 6], [R * 0.72, 13], [R * 0.72, 20], [R * 0.95, L / 2 - 4], [R * 0.5, L / 2], [0, L / 2]], 12), tone(c, 'silk')); add('shaft', () => { const q = lathe([[0, 0], [1.5, 0], [1.5, tip - 5], [0.7, tip], [0, tip]], 12); q.translate(0, L / 2, 0); return q; }, steelish()); for (const m of g.children) m.rotation.z = way < 0 ? Math.PI : 0; return { g, at: [x, (y0 + y1) / 2, (z0 + z1) / 2], lean: Math.atan((z1 - z0) / (y1 - y0)), r: R, half: [R, (L + tip) / 2], mid: way * tip / 2 }; }      // (every second one points to the front)
    if (kind === 'rolls') { const [, x0, x1, y, z, d] = t, w = x1 - x0, R = d / 2, c = ['#ff5c8a', '#35b8b0', '#ffc531', '#7a5cd6'][i % 4]; const ring = (a, b, w) => { const q = lathe([[a, -w / 2], [b, -w / 2], [b, w / 2], [a, w / 2], [a, -w / 2]], 44).toNonIndexed(); q.computeVertexNormals(); q.rotateZ(Math.PI / 2); return q; };
      add('tape', () => ring(R - 4.5, R, w), tone(c, 'silk')); add('core', () => ring(R - 6, R - 4.4, w + 0.3), tone('#d9b98c', 'matte')); return { g, at: [(x0 + x1) / 2, y, z], r: w / 2, half: [R, R], flat: Math.PI / 2 }; }
    if (kind === 'upright') { const [, b, z, h, lean, sits] = t, w = b[2] - b[0], th = b[3] - b[1], a = lean * Math.PI / 180;
      if (th > 6) { add('rubber', () => { const s = new T3.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new T3.Vector2(x * (w / 2 - 1.2), y * (th / 2 - 1.2)))), q = new T3.ExtrudeGeometry(s, { depth: h - 2.4, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1.2, bevelSegments: 3 }); q.translate(0, 0, 1.2 - h / 2); return q; }, tone('#fbfaf6', 'matte')); add('sleeve', () => { const q = new T3.BoxGeometry(w + 0.4, th + 0.4, h * 0.62); q.translate(0, 0, -h * 0.17); return q; }, tone(['#35b8b0', '#ff5c8a', '#2f73e0', '#ffc531'][i % 4], 'silk')); }
      else { add('card', () => new T3.BoxGeometry(w, th, h), tone('#23262d', 'basic')); add('cardtop', () => { const q = new T3.BoxGeometry(w - 4, th + 0.3, h * 0.42); q.translate(0, 0, h * 0.22); return q; }, tone(['#2f73e0', '#e5352b', '#ffc531', '#2aa84a'][i % 4], 'silk')); }
      return { g, at: sits ? [(b[0] + b[2]) / 2, b[3] - th / 2 * Math.cos(a) + h / 2 * Math.sin(a), z + th / 2 * Math.sin(a) + h / 2 * Math.cos(a)] : [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + h / 2 * Math.tan(a), z + h / 2], lean: -a, half: [w / 2, h / 2], r: th / 2, lay: Math.PI / 2 }; }
    if (kind === 'grooves') { const [, x, y0, y1, z, d] = t, R = d / 2, L = y1 - y0, c = ['#e5352b', '#ff8a1f', '#ffc531', '#2aa84a', '#2f73e0', '#8b46c9'][i % 6];
      add('pen', () => lathe([[0, -L / 2], [R * 0.86, -L / 2], [R * 0.92, -L / 2 + 1.5], [R * 0.92, L * 0.14], [0, L * 0.14]]), tone('#f4f2ec', 'silk')); add('penend', () => lathe([[0, -L / 2 - 0.4], [R * 0.7, -L / 2 - 0.4], [R * 0.94, -L / 2 + 1], [R * 0.94, -L / 2 + 9], [R * 0.9, -L / 2 + 9]]), tone(c, 'silk')); add('cap', () => lathe([[R * 0.9, L * 0.12], [R, L * 0.12], [R, L / 2 - 4], [R * 0.8, L / 2], [0, L / 2]]), tone(c, 'silk')); return { g, at: [x, (y0 + y1) / 2, z], r: R, half: [R, L / 2] }; }
    if (kind === 'sizes') { const [, x, y, z, d, h] = t, R = d / 2, k = Math.min(R - 1.4, size / Math.sqrt(3) + 0.1);
      add('socket' + size, () => { const o = new T3.Shape(); o.absarc(0, 0, R - 0.5, 0, 7); const hole = new T3.Path(); for (let a = 0; a < 6; a++) hole[a ? 'lineTo' : 'moveTo'](k * Math.cos(-a * Math.PI / 3), k * Math.sin(-a * Math.PI / 3)); hole.closePath(); o.holes.push(hole); const q = new T3.ExtrudeGeometry(o, { depth: h - 1, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2, curveSegments: 22 }); q.translate(0, 0, 0.5 - h / 2); return q; }, steelish());
      add('dark' + size, () => { const q = new T3.CircleGeometry(k, 6); q.translate(0, 0, h / 2 - 9); return q; }, tone('#33363c', 'matte')); return { g, at: [x, y, z + h / 2], r: h / 2, half: [R, R] }; }
    if (t[0] === 'cyl') { const [, x, y, z, d, h] = t, R = d / Math.sqrt(3), up = q => { q.rotateX(Math.PI / 2); return q; };      // a screwdriver bit, its tip up
      add('bit', () => { const q = up(new T3.CylinderGeometry(R, R, h * 0.62, 6)); q.translate(0, 0, -h * 0.19); return q; }, steelish()); add('bittip', () => { const q = up(new T3.CylinderGeometry(R * 0.42, R * 0.8, h * 0.38, 10)); q.translate(0, 0, h * 0.31); return q; }, steelish()); return { g, at: [x, y, z + h / 2] }; }
    const [, x, y0, y1, z, d] = t, R = d / 2, L = y1 - y0;
    add('cell' + d, () => lathe([[0, -L / 2], [R - 0.6, -L / 2], [R, -L / 2 + 0.6], [R, L * 0.17]], 30), tone('#24262b', 'silk')); add('cellend' + d, () => lathe([[R, L * 0.17], [R, L / 2 - 2.2], [R - 0.7, L / 2 - 1.4], [R * 0.4, L / 2 - 1.4], [R * 0.38, L / 2], [0, L / 2]], 30), tone('#d98a3d', 'basic', { metalness: 0.6, roughness: 0.34 })); return { g, at: [x, (y0 + y1) / 2, z], r: R, half: [R, L / 2] };
  }
  // the things of a bin. Two pieces of a screwdriver are one thing
  const thingsOf = b => { const l = b.kind === 'tools' ? b.things.filter((_, i) => i % 2 === 0).map((t, i) => [t, b.things[2 * i + 1]]) : b.things; return l.map((t, i) => thing(b.kind, t, i, b.sizes && b.sizes[i])); };
  function setDown(d, l, tints) {                           // the bins of a list in a drawer: [{ g, b }]
    return l.map((b, i) => { const g = group(d.all, ...b.at), body = tone(tints[i], 'matte'), ink = tone('#24262b', 'matte'); for (const m of units.get(b.key).bodies) put(g, geometry(m), m.i ? ink : body); g.userData.home = b.at; return { g, b }; });
  }
  // ---- the furniture somebody has: a small chest with two drawers, drawn by hand. The upper one holds the jumble, and later the bins: 4 x 4 squares fill it from side to side, behind them it goes on
  const OLD = { floor: 127.15, back: 232, far: 196 }, old = {};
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
  function furnish() {
    const all = old.all = group(world, X.old), F = OLD.floor, z0 = tableZ, oak = wood('#cf9f68', 1), pale = wood('#dcb886', 2), dark = tone('#2b2e35', 'matte'), brass = tone('#c9a35a', 'basic', { metalness: 0.75, roughness: 0.32 });
    for (const x of [-40, 194]) board(all, [x, -26, z0], [x + 14, 250, F + 73], oak);
    board(all, [-26, -14, z0], [194, 0, z0 + 15], oak); board(all, [-26, -26, z0 + 15], [194, 246, z0 + 26], oak); board(all, [-26, -26, F - 26], [194, 246, F - 16], oak); board(all, [-26, 238, z0 + 26], [194, 246, F + 73], pale); board(all, [-49, -36, F + 73], [217, 256, F + 90], oak, 2.2);
    const knob = lathe([[0, 0], [5, 0], [4.4, 5], [4.2, 9], [9.5, 14], [11, 19], [8.6, 24], [0, 25.6]], 40), front = (g, z) => { board(g, [-24, -27, z], [192, -11, z + 86], oak, 1.6); const k = put(g, knob, brass); k.rotation.x = Math.PI; k.position.set(84, -26.8, z + 43); geos.set(knob, 1); };
    front(group(all), z0 + 28);
    const d = old.drawer = group(all); front(d, F - 14); for (const x of [-11, 170]) board(d, [x, -11, F - 6], [x + 9, OLD.back + 8, F + 60], pale); board(d, [-2, OLD.back, F - 6], [170, OLD.back + 8, F + 60], pale); board(d, [-2, -11, F - 6], [170, -2, F + 60], pale);
    board(d, [-2, -2, F - 6], [170, OLD.back, F - 2], pale, 0.2); board(d, [-1.6, -1.6, F - 2], [169.6, OLD.back - 0.4, F], dark, 0.2);      // a mat that grips
    // a box for what doesn't belong here
    const kraft = tone('#c79a66', 'matte'), inside = tone('#b48655', 'matte'), b = old.box = group(all), [w, l, h] = [176, 132, 92]; b.userData.size = [w, l, h];
    const wall = (a, c, m = kraft) => board(b, a, c, m, 0.3); wall([0, 0, 0], [w, l, 2.4], inside); wall([0, 0, 2.4], [2.4, l, h]); wall([w - 2.4, 0, 2.4], [w, l, h]); wall([2.4, 0, 2.4], [w - 2.4, 2.4, h]); wall([2.4, l - 2.4, 2.4], [w - 2.4, l, h]);
    for (const [x, y, wide, turn, side] of [[0, 0, l, 0.6, 'x-'], [w, 0, l, 0.75, 'x+'], [0, 0, w, 0.95, 'y-'], [0, l, w, 0.7, 'y+']]) { const f = group(b, x, y, h), q = board(f, side[0] === 'x' ? [side[1] === '+' ? 0 : -58, 1, -2.4] : [1, side[1] === '+' ? 0 : -58, -2.4], side[0] === 'x' ? [side[1] === '+' ? 58 : 0, wide - 1, 0] : [wide - 1, side[1] === '+' ? 58 : 0, 0], kraft, 0.3); f.rotation[side[0] === 'x' ? 'y' : 'x'] = turn * (side === 'x+' || side === 'y-' ? 1 : -1); }
    // the big tape measure
    const m = old.tape = group(all), y = tone('#ffc22e', 'silk'), k = tone('#24262b', 'matte'), s = new T3.Shape(); s.moveTo(-33, -27); s.lineTo(33, -27); s.lineTo(33, 2); s.absarc(3, 2, 30, 0, Math.PI * 0.5); s.lineTo(-10, 32); s.absarc(-10, 9, 23, Math.PI * 0.5, Math.PI); s.closePath();
    const ex = (sh, depth, bevel) => { const g = new T3.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, -depth / 2); geos.set(g, 1); return g; }, disc = r => { const o = new T3.Shape(); o.absarc(0, 0, r, 0, 7); return o; };
    put(m, ex(s, 28, 3), y); put(m, ex(disc(20), 35.4, 0.5), k); put(m, ex(disc(13), 36.4, 0.4), y); const slab = (a, b, m2) => board(m, a, b, m2, 0.4); slab([33, -29.6, -9], [47, -28.2, 9], tone('#f3e3a0', 'silk')); slab([46.4, -36, -10], [48, -27.6, 10], steelish()); slab([-20, -31.6, -12], [30, -29.6, 12], k); slab([14, 30.5, -6], [27, 33.4, 6], k);
  }
  // what lies in it: every thing comes to rest on what is below it, over a map of heights
  function jumble(list, w, l, seed3, floor = 0) {
    const C = 4, nx = Math.ceil(w / C), ny = Math.ceil(l / C), H = new Float32Array(nx * ny).fill(floor); let s = seed3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const q of list) {
      const [hx, hy] = [q.half[0] + 0.8, q.half[1] + 0.8], mid = q.mid || 0; let best = null;
      for (let k = 0; k < (150); k++) {
        const a = q.fix ? q.fix[2] : r() * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a), ex = Math.abs(c) * hx + Math.abs(n) * hy + 1, ey = Math.abs(n) * hx + Math.abs(c) * hy + 1; if (2 * ex > w || 2 * ey > l) continue; const x = q.fix ? q.fix[0] : ex + r() * (w - 2 * ex), y = q.fix ? q.fix[1] : ey + r() * (l - 2 * ey), under = []; let top = 0;
        for (let i = Math.max(0, Math.floor((x - ex) / C)); i <= Math.min(nx - 1, (x + ex) / C); i++) for (let j = Math.max(0, Math.floor((y - ey) / C)); j <= Math.min(ny - 1, (y + ey) / C); j++) { const u = (i + 0.5) * C - x, v = (j + 0.5) * C - y; if (Math.abs(u * c + v * n) < hx + 2 && Math.abs(v * c - u * n) < hy + 2) { under.push(i * ny + j); top = Math.max(top, H[i * ny + j]); } }
        if (!best || top < best.top) best = { x, y, a, top, under };
      }
      if (!best) { console.warn('intro: no place for', q); continue; } for (const i of best.under) H[i] = best.top + 2 * q.r;
      q.pile = { p: [best.x + mid * Math.sin(best.a), best.y - mid * Math.cos(best.a), best.top + q.r], a: best.a };
    }
    return Math.max(...H);
  }
  const E3 = new T3.Euler(), quat = (x, y, z) => new T3.Quaternion().setFromEuler(E3.set(x, y, z, 'ZYX'));      // (first about x, then y, then z)
  // the bins of the story's drawer with their things: one set, that goes from the old drawer into the printed one and on
  let goods = null, rest = [];
  function fillKit() {
    furnish(); const z0 = D.plans.first.m.z[2]; goods = { all: group(world), bins: [], things: [], far: [] };
    setDown({ all: goods.all }, D.bins.desk, ['#f1efe9', '#c9ced6', '#f1efe9', '#ff8a1f']).forEach(({ g, b }, i) => { g.position.z = b.at[2] - z0; const own = { g, b, late: i === 3, home: g.position.clone(), i }; goods.bins.push(own); thingsOf(b).forEach((t, n) => { goods.all.add(t.g); goods.things.push({ ...t, bin: own, n, home: new T3.Vector3(b.at[0] + t.at[0], b.at[1] + t.at[1], b.at[2] - z0 + b.floor + t.at[2]), hq: quat(t.lean || 0, 0, 0) }); }); });
    for (const [name, k, tint] of [['tools', 1, ['#c9ced6', '#ff8a1f', '#f1efe9']], ['power', 0, ['#f1efe9', '#c9ced6', '#ff8a1f']]]) {
      const g = group(cabs.first.d[k].all); goods.far[k] = g; setDown({ all: g }, D.bins[name], tint).forEach(({ g: h, b }) => { for (const t of thingsOf(b)) { h.add(t.g); t.g.position.set(t.at[0], t.at[1], t.at[2] + b.floor); if (t.lean) t.g.rotation.x = t.lean; } if (b.kind !== 'rounds' || b.things[0][0] !== 'cyl') for (const t of thingsOf(b)) { old.all.add(t.g); rest.push({ ...t, kind: b.kind }); } });
    }
    { const g = group(old.all), m = tone('#3a3d45', 'silk'); [[23, 2.2, 0], [20, 2.2, 3.6], [24, 2.2, 6.2]].forEach(([r, w, z], i) => { const q = new T3.TorusGeometry(r, w, 8, 60); q.scale(1, 0.72, 1); q.rotateZ(i * 0.35); q.translate(i - 1, 1 - i, z - 3); geos.set(q, 1); put(g, q, m); }); rest.push({ g, half: [27, 20], r: 6, kind: 'cord' }); }
    const mess = [...goods.things.filter(t => !t.bin.late), ...rest]; let s = 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; mess.forEach(q => { q.key = r() - (q.r > 10 ? 0.5 : 0); }); mess.sort((a, b) => a.key - b.key);
    const high = jumble(mess, 171, 214, 5); old.high = high; const tape = { half: [48, 36], r: 17, fix: [70, 62, 0.42] }; jumble([tape], 171, 214, 3, high - 9); old.tapeAt = tape.pile;
    for (const q of mess) { q.pq = quat(q.lay || 0, q.flat || 0, q.pile.a + (r() < 0.5 && !q.mid ? Math.PI : 0)); }
    goods.things[2].pick = true; old.found = [old.tape, ...mess.slice().sort((a, b) => b.pile.p[2] - a.pile.p[2]).filter((q, i, l) => l.slice(0, i).every(o => Math.hypot(o.pile.p[0] - q.pile.p[0], o.pile.p[1] - q.pile.p[1]) > 46) && q.pile.p[1] < 165 && Math.hypot(q.pile.p[0] - 70, q.pile.p[1] - 62) > 44).slice(0, 6).map(q => q.g)];
    // and in the box
    const [w, l] = old.box.userData.size, inBox = rest.slice().sort((a, b) => b.half[1] - a.half[1]); old.boxHigh = jumble(inBox.map(q => (q.first = q.pile, q)), w - 8, l - 8, 11); rest.forEach((q, i) => { q.box = q.pile; q.pile = q.first; q.bq = quat(q.lay || 0, q.flat || 0, q.box.a); q.late = i / rest.length; });
    // what comes later lies on the table first
    goods.things.filter(t => t.bin.late).forEach((t, i) => { t.table = [232 + 34 * (i % 2) + 3 * i, -28 - 52 * (i >> 1), t.r + 0.4]; t.tq = quat(t.lay || 0, 0, [0.35, -0.2, -0.5, 0.15][i]); });
  }
  // where a drawer's floor is in the world, and the goods with it
  const floorOf = (c, k) => [c.all.position.x + c.d[k].all.position.x, c.all.position.y + c.d[k].all.position.y, c.all.position.z + c.d[k].all.position.z + c.m.z[k]];
  function storyAt(t, lift0) {
    const s = (a, b, f) => span(t, a, b, f), on = t < TRAY + 0.03; old.all.visible = on; const F = OLD.floor;
    const out = mix(40, 172, smooth(lift0)) * (1 - s(SMALL + 0.52, SMALL + 0.74)) + OLD.far * s(BINS + 0.02, BINS + 0.18); if (on) { old.drawer.position.y = -out; }
    // the tape measure goes up and onto the chest
    if (on) { const f = s(SMALL + 0.10, SMALL + 0.46), [x, y, z] = old.tapeAt.p; old.tape.position.set(mix(x, 128, f), mix(y - (t < SMALL + 0.4 ? out : 0), 118, f), mix(F + z, F + 90 + 17.6, f) + 78 * Math.sin(Math.PI * f) ** 0.8); old.tape.rotation.z = mix(old.tapeAt.a, -0.5, f); }
    if (on) { const b = s(BINS - 0.06, BINS + 0.10) - s(BINS + 0.47, BINS + 0.60); old.box.visible = b > 0.005; old.box.position.set(-262 - 460 * (1 - b), -186, tableZ + 0.2);
      for (const q of rest) { const f = clamp((t - BINS - 0.20 - 0.16 * q.late) / 0.13), go = smooth(f), a = q.pile.p, c = q.box.p, B = old.box.position; q.g.visible = f < 1 || old.box.visible; q.g.position.set(mix(a[0], B.x + 4 + c[0], go), mix(a[1] - out, B.y + 4 + c[1], go), mix(F + a[2], B.z + 2.6 + c[2], go) + 150 * Math.sin(Math.PI * go) * (1 - 0.25 * go)); q.g.quaternion.copy(q.pq).slerp(q.bq, go); } }
    // the bins and their things. Whose drawer they stand in
    const away = s(TRAY - 0.075, TRAY + 0.03), down = s(TRAY + 0.46, TRAY + 0.62), host = t < TRAY + 0.62 ? null : t < LOCK - 0.02 ? [cabs.first, 2] : t < WALL - 0.02 ? [cabs.hero, 2] : t < WALL + 0.05 ? [cabs.first, 2] : [cabs.end, 2];
    const oldAt = [X.old, -out, F - 3], at = host ? floorOf(...host) : (() => { const to = floorOf(cabs.first, 2); return [mix(oldAt[0], to[0], away), mix(oldAt[1], to[1], away), mix(oldAt[2], to[2], away) + 96 * (s(TRAY - 0.085, TRAY - 0.03) - down)]; })();
    goods.all.position.set(...at); goods.all.visible = !(host && Math.abs(floorOf(...host)[1] - host[0].all.position.y) < 0.6 && t > SNAP + 0.9 && !open1.g.visible) && !(t > WALL && t < END - 0.2);
    goods.bins.forEach(q => {
      const f = q.late ? (t - ADD - 0.60) / 0.13 : (t - BINS - 0.50 - 0.085 * q.i) / 0.16, h = 640 * (1 - snapDown(f)); q.high = h; q.g.visible = f > 0; q.g.position.set(q.home.x, q.home.y, q.home.z + h);
    });
    const one = s(SEE + 0.36, SEE + 0.54) - s(SEE + 0.70, SEE + 0.88);
    for (const q of goods.things) {
      if (q.bin.late) { const f = clamp((t - ADD - 0.69 - 0.02 * q.n) / 0.125), go = smooth((f - 0.16) / 0.52), W3 = [X.first - at[0], -at[1], tableZ - at[2]], a = q.table; q.g.visible = t > ADD + 0.30; const grow = snapDown((t - ADD - 0.40 - 0.02 * q.n) / 0.07); q.g.scale.setScalar(Math.max(0.01, grow));
        q.g.position.set(mix(a[0] + W3[0], q.home.x, go), mix(a[1] + W3[1], q.home.y, go), mix(mix(a[2] + W3[2], q.home.z + 74, smooth(f / 0.34)), q.home.z, smooth((f - 0.62) / 0.38))); q.g.quaternion.copy(q.tq).slerp(q.hq, smooth(f * 1.4)); continue; }
      // from the jumble up into the air, and down again in its bin
      const f = smooth((t - BINS - 0.38 - 0.05 * q.key) / 0.15), h = f < 1 ? 640 * f : q.bin.high, [x, y, z] = q.pile.p; q.g.position.set(mix(x, q.home.x, f), mix(y, q.home.y, f), mix(z + 3, q.home.z, f) + h); q.g.quaternion.copy(q.pq).slerp(q.hq, smooth(f * 1.5));
      if (q.pick) { q.g.position.y -= 26 * one; q.g.position.z += 104 * one; q.g.position.x -= 6 * one; q.g.quaternion.multiply(quat(-0.5 * one, 0, 0)); }
    }
  }

  // ---- the front levers of the top drawer: how their points move when pressed (lib/slide_stops.scad: ts_at, ts_put; the measures are those of a 6-unit slider)
  let press = [];
  function levers() {
    const y0 = 14, zd0 = -6.18873, l = 10.88, len = 34, n0 = 2.48493, hh = 4.28493, g0 = 0.0127445, ax = 3.38493;
    const at = (u, f) => { const g = (1 - f) * g0, v = clamp(u, 0, l), t = Math.atan(g * (v - v * v / (2 * len))); return [u, ax - (g * (v * v / 2 - v ** 3 / (6 * len)) + Math.max(0, u - l) * g * (l - l * l / (2 * len))), Math.sin(t), Math.cos(t)]; };
    for (const s of ['left', 'right']) for (const m of W.d[2].sl[s].children) {
      const p = m.geometry.attributes.position.array, to = p.slice(); let n = 0;
      for (let i = 0; i < p.length; i += 3) {
        const y = p[i + 1] - y0, h = zd0 - p[i + 2]; let u = y, k = 0; for (let j = 0; j < 6; j++) { const a = at(u, 0); k = (h - a[1]) / a[3] + ax; u = y - (k - ax) * a[2]; }
        if (u < 0.05 || u > len + 0.4 || k > hh + 0.25 || k < (u < l - 0.5 ? n0 - 0.25 : -0.9)) continue;
        const b = at(u, 1); to[i + 1] = y0 + b[0] + (k - ax) * b[2]; to[i + 2] = zd0 - (b[1] + (k - ax) * b[3]); n++;
      }
      if (!n) continue; const g = m.geometry.clone(); g.morphAttributes.position = [new T3.BufferAttribute(to, 3)]; m.geometry = g; m.updateMorphTargets(); geos.set(g, 1); press.push(m);
    }
  }

  // ---- other sizes of the last cabinet, by the configurator's own stretching (stretch.js). A trick tells where each point comes from: its place travels along as if it were the normal
  let SH = [];
  const sizes = [{ grid_width: 3, grid_depth: 2, drawer_bin_units: [6, 6, 6] }, { grid_width: 6, grid_depth: 5, num_drawers: 4, bin_units: 6, drawer_bin_units: [8, 6, 6, 6] }];      // (none under 6: their fold-out handles have another shape)
  function shapes() {
    const U = o.units, base = D.designs.first, first = U.design(base), plan0 = U.plan(base), own = new Map(), whence = new Map();
    for (const p of [...plan0.units, ...D.words.four.map(key => ({ key }))]) { const e = units.get(p.key); if (!e || own.has(p.key)) continue; own.set(p.key, { unit: e.unit, set: e.set, slot: e.slot, bodies: e.bodies });
      whence.set(p.key, { unit: e.unit, set: e.set, slot: e.slot, bodies: e.bodies.map(b => { const n = b.position.length / 3, q = new Int16Array(4 * n); for (let i = 0; i < n; i++) for (let d = 0; d < 3; d++) q[4 * i + d] = Math.round(b.position[3 * i + d] * 100); return { ...b, normal: q }; }) }); }
    SH = sizes.map(z => {
      const s = { ...base, ...z }, L = (z.drawer_bin_units || []).length; s.num_drawers = L || 3; s.label_texts = ['Cables', 'Batteries', 'Tools', 'Desk'].slice(-s.num_drawers);
      const plan = U.plan(s), g = group(world, X.first), out = { g, m: plan.m, parts: [] }; g.visible = false;
      for (const p of plan.units) {
        if (!/^(cabinet_|feet|labels|drawer_face|handles)/.test(p.unit)) continue;         // (its drawers stay shut: nothing else shows)
        const a = root.Stretch.make(p, plan, own, U, true), b = root.Stretch.make(p, plan, whence, U, true); if (!a) { console.warn('intro: no stretched', p.unit); continue; }
        const k0 = Math.min(p.drawer, 2), was = plan0.units.find(q => q.unit === p.unit && q.drawer === k0).at, h = group(g);
        a.forEach((body, n) => { const geo = new T3.BufferGeometry(), N = body.position.length / 3, from = new Float32Array(3 * N); for (let i = 0; i < N; i++) for (let d = 0; d < 3; d++) from[3 * i + d] = b[n].normal[4 * i + d] / 100;
          geo.setAttribute('position', new T3.BufferAttribute(from, 3)); geo.setAttribute('normal', new T3.InterleavedBufferAttribute(new T3.InterleavedBuffer(body.normal, 4), 3, 0, true)); geo.setIndex(new T3.BufferAttribute(body.index, 1)); geo.morphAttributes.position = [new T3.BufferAttribute(body.position, 3)]; geo.computeBoundingSphere(); geos.set(geo, 1);
          const e = put(h, geo, of(root.Units.tag(p.unit, body.i, Math.min(p.drawer, 2), first), 'w')); e.updateMorphTargets(); });
        out.parts.push({ h, a: was, b: p.at, late: p.drawer > 2 });
      }
      return out;
    });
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
    const { place, rows, joints } = D.wall, names = Object.keys(rows), home = place[1][0], all = group(world, X.first); wall = { all, rows: [], keys: [] };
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
    wall.fronts = cabs.first.d.map((d, k) => { const g = group(d.all, ...d.parts.face.userData.home); for (const [geo, tag] of pieceOf('A', 'drawer_face', k)) put(g, geo, of(tag, 'w')); return [d.parts.face, g]; });
    // the keys: in the middle of a joint, from the bottom of the upper key hole
    const orange = stuff('#ff6a13'), g = { key: keyGeo('sbs_keys'), tall: keyGeo('sbs_tall_keys') };
    for (const j of joints) if (j.z > 10) { const m = put(all, g[j.kind], orange), at = [j.x - home[0], j.y - home[1], j.z - home[2] - 4.3]; m.position.set(...at); wall.keys.push({ m, at, row: j.z < 200 ? 0 : j.z < 330 ? 1 : 2 }); }
    wall.keys.sort((a, b) => a.row - b.row || b.at[0] - a.at[0] || a.at[1] - b.at[1]);
  }
  const still4 = new T3.Matrix4();
  function wallAt(T) {
    const on = T > WALL - 0.05 && T < GONE; wall.all.visible = on; const shut = T > WALL + 0.02;
    for (const d of W.d) { for (const [n, g] of Object.entries(d.parts)) if (n !== 'face' && n !== 'labels' && n !== 'handles') g.visible = !shut; if (shut) for (const g of Object.values(d.sl)) g.visible = false; }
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
          else { for (const [geo, tag] of pieceOf(it.n, it.part, it.drawer)) add(geo, of(tag, it.n)); if (it.part === 'cabinet_bottom') for (const [geo, tag] of pieceOf(it.n, 'feet')) add(geo, of(tag, it.n)); }
          // turned as it prints, then moved so that its middle is where the planner has it, and its lowest point on the plate
          const end = new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0, 0, 1), it.rot * Math.PI / 180).multiply(turn), v = new T3.Vector3();
          inner.updateMatrixWorld(true); const back = h.matrixWorld.clone().invert(), local = new T3.Matrix4(); const mid = new T3.Box3(); inner.traverse(m => { if (m.isMesh) { local.multiplyMatrices(back, m.matrixWorld); const a = m.geometry.attributes.position; for (let c = 0; c < a.count; c += 3) mid.expandByPoint(v.fromBufferAttribute(a, c).applyMatrix4(local)); } });
          const c = mid.getCenter(new T3.Vector3()); inner.position.copy(c).negate(); inner.updateMatrixWorld(true);
          inner.traverse(m => { if (m.isMesh) { local.multiplyMatrices(back, m.matrixWorld); const a = m.geometry.attributes.position; for (let e = 0; e < a.count; e++) box.expandByPoint(v.fromBufferAttribute(a, e).applyMatrix4(local).applyQuaternion(end)); } });
          bed.parts.push({ h, end, start: q.start + j * 9 + i, to: [g.position.x + it.x - (box.min.x + box.max.x) / 2, g.position.y + it.y - (box.min.y + box.max.y) / 2, g.position.z + 4.2 - box.min.z] });
        });
      }); x += p.w + GAP;
    });
    bed.parts.sort((a, b) => a.start - b.start); bed.parts.forEach((p, i) => { p.n = i; p.from = [X.first - X.plates + 84 + 105 * ((i * 2) % 5 - 2), 330 + 60 * (i % 3), 60 + 40 * (i % 2)]; });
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

  // ---------------------------------------------------------------- colors of the last cabinet: from one set to the next, as a line that runs over it
  const paints = [plainPaint, o.paints && o.paints[0] || plainPaint, o.paints && o.paints[1] || plainPaint, o.paints && o.paints[2] || plainPaint, { body: {}, text: {}, use: {}, piece: {} }];
  function wash(T) {
    const steps = [[6.02, 6.13, 0, 1], [6.20, 6.33, 1, 2], [6.42, 6.54, 2, 3], [6.78, 6.90, 3, 4]]; let now = steps[0]; for (const s of steps) if (T >= s[0] - 0.02) now = s;
    const f = clamp((T - now[0]) / (now[1] - now[0])), dir = new T3.Vector3(0.80, -0.36, -0.48) , mid = new T3.Vector3(X.first + 84, 80, -90), far = 330; dir.normalize();
    shared.uWash.value.set(dir.x, dir.y, dir.z, dir.dot(mid) - far + 2 * far * f);
    if (wash.at !== now[2]) { wash.at = now[2]; for (const m of tags.values()) if (m.userData.group === 'w') { const a = filament(paints[now[2]], m.userData.k, m.userData.what), b = filament(paints[now[3]], m.userData.k, m.userData.what); m.color.copy(linear(a.hex)); m.userData.next.copy(linear(b.hex)); m.roughness = ((LOOK[a.finish] || 0.5) + (LOOK[b.finish] || 0.5)) / 2; } }
  }

  // ---------------------------------------------------------------- the story: where everything is at t
  // a drawer d, out by y mm: its sliders go half as far
  const slide = (d, y) => { d.all.position.set(0, -y, 0); for (const s of ['left', 'right']) if (d.sl[s]) d.sl[s].position.y = -Math.min(y / 2, 100); };
  // The part about the drawer's stop, j: the drawer is pulled out until it stops, pulled at, taken off with both levers down, put back on. open, off: how far it is out
  // on its sliders and off them; levers: how far they are pressed; push: the finger's marks; rel: where the drawer is on its sliders
  function stopAt(t) {
    const j = t - OPEN, c = (a, b, f) => span(j, a, b, f), pull = (a, b) => Math.sin(Math.PI * c(a, b, u => u)) ** 2, open = 118 * c(-0.10, 0.07) + (STOP - 118) * c(0.08, 0.23, u => 1 - (1 - u) ** 1.6) - 6 * (pull(0.245, 0.285) + pull(0.285, 0.325)) - 16 * pull(0.752, 0.802);
    const off = 130 * (c(0.46, 0.585) - c(0.635, 0.75, u => u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2)), rel = -Math.min(100, open / 2) - off;
    return { open: open * (1 - c(0.87, 0.97)), off, rel, levers: Math.max(j > 0.62 ? needs('drawer', rel) : 0, c(0.385, 0.445) - c(0.60, 0.625)), push: c(0.335, 0.365) - c(0.60, 0.625), lens: c(0.02, 0.07) - c(0.825, 0.86), click: c(0.75, 0.795, u => u) };
  }
  // The cabinet goes together: u, the clock of its panels; v, the one of the sliders. y is how far a slider is from its place. It clicks at -100, is pulled at, and goes home
  const panelsAt = t => (t - SNAP) * 1.62, slidersAt = t => (t - SNAP - 0.50) * 1.50;
  function clickAt(t) { const v = slidersAt(t), c = (a, b, f) => span(v, a, b, f); const y = -186 + 90 * c(0.09, 0.33, u => u < 0.3 ? u * u / 0.45 : u > 0.8 ? 1 - (1 - u) ** 2 / 0.3 : (u - 0.15) / 0.75) - 4 * (Math.sin(Math.PI * c(0.36, 0.42, u => u)) ** 2 + Math.sin(Math.PI * c(0.42, 0.48, u => u)) ** 2) + 96 * c(0.49, 0.56); return { y, f: needs('wall', y), lens: c(0.03, 0.08) - c(0.455, 0.49), click: c(0.303, 0.36, u => u), v }; }
  function pose(t, opening) {
    const h = cabs.hero, b = (t0, t1) => span((t - LOCK) / 0.76, t0, t1), s = (t0, t1, f) => span(t, t0, t1, f), show = (c, on) => { c.all.visible = on; };
    show(W, t > TRAY - 0.1 && t < GONE); show(h, t > SIZE + 0.80 && t < WALL + 0.12); show(cabs.end, t > PRINT + 0.70);
    // the story's cabinet: its first drawer is a tray on the table, then the panels, the sliders and the drawer; later the other two drawers
    if (W.all.visible) {
      const T0 = TRAY, f = (from, long) => 1 - snap((t - from) / long), u = panelsAt(t), g = (from, long) => 1 - snap((u - from) / long), P = W.p, S = clickAt(t), H = stopAt(t);
      const c = snapDown((t - SNAP + 0.10) / 0.16); P.bottom.position.y = 1500 * (1 - c); P.back.position.set(0, 1500 * (1 - snapDown((u - 0.00) / 0.09)) + 90 * g(0.09, 0.05) * (u < 0.09 ? 0 : 1), 0); P.back.position.y = 1300 * (1 - snapDown((u - 0.0) / 0.085)) + 60 * g(0.085, 0.045);
      P.left.position.x = -120 * g(0.12, 0.06); P.left.position.y = 1300 * (1 - snapDown((u - 0.035) / 0.085)); P.right.position.x = 120 * g(0.155, 0.06); P.right.position.y = 1300 * (1 - snapDown((u - 0.07) / 0.085)); P.top.position.z = lid(u);
      for (const n of ['bottom', 'back', 'left', 'right', 'top']) P[n].visible = u > -0.17; P.top.visible = u > 0.16;
      const stairs = s(ADD + 0.30, ADD + 0.42) - s(ADD + 0.46, ADD + 0.54), show9 = s(SIZE + 0.47, SIZE + 0.56) - s(SIZE + 0.80, SIZE + 0.89), top2 = s(ADD + 0.48, ADD + 0.58) - s(ADD + 0.90, ADD + 0.98);
      W.d.forEach((d, k) => {
        const p = d.parts, first = k === 2; for (const x of ['left', 'right']) { const q = d.sl[x].userData.home; d.sl[x].visible = S.v > -0.1; d.sl[x].position.set(q[0], q[1] + S.y, q[2]); }
        if (first) for (const [n, x, y] of [['side_left', -62, 0], ['side_right', 62, 0], ['back', 0, 62], ['face', 0, -62], ['labels', 0, -62], ['handles', 0, -62]]) { if (!p[n]) continue; const q = p[n].userData.home, e = x ? f(T0 + 0.10, 0.09) : f(T0 + 0.20, 0.09); p[n].position.set(q[0] + x * e, q[1] + y * e - (n === 'handles' ? 26 * f(T0 + 0.29, 0.08) : 0), q[2] + (n === 'labels' ? 26 * f(T0 + 0.29, 0.08) : 0)); }
        const steps = (STAIR * (2 - k) + 22) * (stairs + show9);
        if (first && t < SNAP + 0.98) { const up = s(SNAP + 0.855, SNAP + 0.915), on = s(SNAP + 0.90, SNAP + 0.978, z => 1 - (1 - z) ** 2 * (1 - z * 0.2)); d.all.position.set(0, -TRAYAT * (1 - on), (1 - up) * trayZ); }
        else if (first && t < ADD) { slide(d, H.open); d.all.position.y -= H.off; }
        else if (!first && t < ADD + 0.30) { const a = 1 - snap((t - ADD - (k ? 0.02 : 0.13)) / 0.16); d.all.visible = a < 0.999; d.all.position.set(0, -430 * a, [-6, 40][k] * smooth((a - 0.62) / 0.36)); }
        else { d.all.visible = true; slide(d, Math.max(steps, first ? 150 * top2 : 0)); }
        if (goods.far[k]) goods.far[k].visible = d.all.position.y < -0.6;
      });
      for (const m of press) m.morphTargetInfluences[0] = t < ADD ? H.levers : 0;
    }
    wallAt(t); platesAt(t); sizesAt(6 + (t - SIZE)); labelsAt(6 + (t - SIZE)); wash(6 + (t - SIZE));

    // the lock bar, its frame and the lock spring (lib/spring_lock.scad: 12 mm sideways, a slope of 22 degrees after 2.8 mm; the spring snaps the bar over from its middle on)
    if (h.all.visible) {
      const k = (t - LOCK) / 0.76, tug = k > 0.62 && k < 0.73 ? Math.abs(Math.sin((k - 0.62) / 0.11 * Math.PI * 4)) : 0, P = h.p, shut = b(0.46, 0.58), V = D.spring, x = V.S * (1 - shut), rise = -clamp((x - V.level) * Math.tan(22 * Math.PI / 180), 0, V.lift); P.bar.position.set(x, 0, 0); P.frame.position.z = rise;
      for (const n of [0, 1]) slide(h.d[n], 0); slide(h.d[2], 46 * (b(0.20, 0.30) - b(0.32, 0.42)) + 0.3 * tug);
      // then the handle folds up, and off it goes
      const m = h.m, turn = Math.PI / 2 * s(LOCK + 0.72, LOCK + 0.82), lift = s(LOCK + 0.83, LOCK + 0.96), go = s(LOCK + 0.90, LOCK + 1.12); P.handle.position.set(...m.pivot); P.handle.rotation.x = turn; P.pins.position.copy(P.handle.position);
      h.all.position.set(X.hero - 260 * go, 0, 74 * lift + 420 * s(LOCK + 0.97, LOCK + 1.12)); const lean = 0.09 * (s(LOCK + 0.92, LOCK + 1.0)), hz = m.pivot[2] + 40, hx = m.pivot[0]; h.all.rotation.y = -lean; h.all.position.x += hx - hx * Math.cos(lean) + hz * Math.sin(lean); h.all.position.z += hz - hz * Math.cos(lean) - hx * Math.sin(lean);
      const glass = b(0.02, 0.12) - b(0.86, 0.94); for (const n of ['right', 'left', 'top', 'handle', 'pins']) ghosts(P[n].children, glass); for (const d of h.d) for (const n of ['left', 'right']) ghosts(d.sl[n].children, glass, 0.14);
      springAt(x); open1.spring.visible = glass > 0.001; open1.g.visible = glass > 0.001; P.frame.visible = !open1.g.visible; open1.g.position.z = rise; for (const q of open1.teeth) q.visible = open1.g.visible;
    }
    // at the end the drawer stands open once more
    if (cabs.end.all.visible) cabs.end.d.forEach((d, k) => slide(d, k === 2 ? 110 * s(END - 0.02, END + 0.16) : 0));
    storyAt(t, opening);
  }
  const TRAYAT = 330; let trayZ = 0;
  let swap = null;
  function sizesAt(T) {
    const mid = 6.25, one = T < mid ? SH[0] : SH[1], f = T < mid ? span(T, 6.02, 6.12) - span(T, 6.19, mid) : span(T, mid, 6.32) - span(T, 6.40, 6.48);
    for (const x of SH) x.g.visible = false; const on = one && f > 0.0005 ; W.all.visible = W.all.visible && !on; if (!on) return;
    one.g.visible = true; const cx = W.m.x0 + W.m.x1, cx2 = one.m.x0 + one.m.x1; one.g.position.set(X.first + (cx - cx2) / 2 * f, 0, 0);
    for (const p of one.parts) { p.h.position.set(...p.a.map((v, i) => mix(v, p.b[i], f))); if (p.late) p.h.position.y += 26 * (1 - smooth((f - 0.45) / 0.5)); for (const m of p.h.children) m.morphTargetInfluences[0] = f; p.h.visible = !p.late || f > 0.02; }
  }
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
    rects = r; shots = list.map(([T, at, half, az, el, fill = 0.86, where = 'main']) => ({ T, x: at[0], y: at[1], z: at[2], az, el, far: Math.log(fit(half, az, el, fill, r[where].w / r[where].h)), rx: r[where].x, ry: r[where].y, rw: r[where].w, rh: r[where].h }));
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
  function draw(T, opening = 1, fine = still, over = null) { if (!ready) return false; first = opening; page = T; T = told(T); pose(T, opening); if (over) magnify(T, fine, over); aim(T); render(fine); return true; }
  // a magnifying glass over the picture: the tooth of the top drawer and the frame that stops it; later a snap joint. over: a 2D canvas as big as the picture
  let clean = true;
  function magnify(T, fine, over) {
    const x = over.getContext('2d'); if (!clean) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, over.width, over.height); clean = true; } if (!rects) return;
    const k = (T - LOCK) / 0.76, u = panelsAt(T), near = T > SNAP && T < OPEN, f = span(k, 0.10, 0.18) - span(k, 0.85, 0.91), g = near ? span(u, 0.235, 0.285) - span(u, 0.72, 0.77) : 0, S = clickAt(T), H = stopAt(T); if (T > 1 && T < SMALL) phone(T - 1, over, x);
    if (f > 0.001) lens(T, fine, over, x, f, [X.hero + 180.6, 5.6, 115.2], [X.hero + 180.6, 5.6, 115.2], 62, 9, 8.6);
    if (g > 0.001) { const m = W.m; jointAt(Math.max(0, lid(u))); lens(T, fine, over, x, g, [X.first + m.x1, 55.6, m.z1 + 1 + lid(u) / 2], [0, 0, JZ + 8 * 0.2], -80, 9, 8 * 9.4, joint.g, span(u, LID[2] - 0.003, LID[2] + 0.07, a => a)); }
    if (S.lens > 0.001 && near) { const q = W.d[2].sl.left.userData.home, s = slideAt('wall', S.y, S.f); lens(T, fine, over, x, S.lens, [X.first + q[0], q[1] + 48, q[2] + 4], [0, 42 * CUTS, JZ], 84, 7, 29 * CUTS, s.g, S.click); }
    if (H.lens > 0.001 && T > OPEN && T < ADD) { const d = W.d[2], s = slideAt('drawer', H.rel, H.levers), at = n => { const q = d.sl[n].userData.home; return [X.first + q[0], q[1] - Math.min(88, H.open / 2) + 38, q[2] - 5]; };
      lens(T, fine, over, x, H.lens, at('right'), [0, 37 * CUTS, JZ - 3 * CUTS], 84, 7, 22 * CUTS, s.g, H.click, H.push > 0.001 && { f: H.push, down: H.levers, at: ['left', 'right'].map(at), in: [0, 37 * CUTS, JZ + CUTS * (-6.4 - 2 * H.levers)] }); }
  }
  // somebody takes a picture: a phone round the drawer, a flash, and what it has found
  function phone(k, over, x) {
    const f = span(k, 0.10, 0.28) - span(k, 0.84, 0.97); if (f < 0.002) return; aim(k + 1); clean = false; const q = over.width / W0; x.setTransform(q, 0, 0, q, 0, 0);
    const m = rects.main, on = (a, b, c) => { const p = new T3.Vector3(a, c, -b).project(camera); return [(p.x + 1) / 2 * W0, (1 - p.y) / 2 * H0]; }, y0 = old.drawer.position.y, F = OLD.floor + 40, C = [[-14, -30, F], [182, -30, F], [84, -54, F - 14], [-14, 150, F], [182, 150, F]].map(([a, b, c]) => on(a, b + y0, c)), xs = C.map(p => p[0]), ys = C.map(p => p[1]);
    const wide = m.w > m.h, cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2 + (1 - f) * H0 * 0.9, need = Math.max(...xs) - Math.min(...xs) + 34, tall = Math.max(...ys) - Math.min(...ys) + 34, h = wide ? tall : Math.max(tall, need * 0.98), w = wide ? Math.max(need, tall * 1.46) : need, edge = 11, foot = wide ? [54, 0] : [0, 50], rr = (a, b, c, d, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + c, b, a + c, b + d, r); x.arcTo(a + c, b + d, a, b + d, r); x.arcTo(a, b + d, a, b, r); x.arcTo(a, b, a + c, b, r); x.closePath(); };
    const a = cx - w / 2, b = cy - h / 2; x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 34 * q; x.shadowOffsetY = 12 * q; x.fillStyle = '#15171c'; rr(a - edge, b - edge, w + 2 * edge + foot[0], h + 2 * edge + foot[1], 30); rr2(); x.fill('evenodd'); x.restore();
    function rr2() { x.moveTo(a + 18, b); x.arcTo(a, b, a, b + h, 18); x.arcTo(a, b + h, a + w, b + h, 18); x.arcTo(a + w, b + h, a + w, b, 18); x.arcTo(a + w, b, a, b, 18); x.closePath(); }
    x.strokeStyle = '#4a4e58'; x.lineWidth = 1.5; rr(a - edge, b - edge, w + 2 * edge + foot[0], h + 2 * edge + foot[1], 30); x.stroke();
    const [sx, sy] = wide ? [a + w + edge / 2 + 27, cy] : [cx, b + h + edge / 2 + 25], push = span(k, 0.36, 0.40) - span(k, 0.41, 0.45); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(sx, sy, 18, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(sx, sy, 13.5 - 3 * push, 0, 7); x.fill();
    // the corners of the picture before it is taken, then a flash, then a frame round each thing that lies on top
    const aimf = f * (1 - span(k, 0.36, 0.41)); if (aimf > 0.01) { x.globalAlpha = aimf; x.lineWidth = 3; x.beginPath(); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const u = a + 16 + i * (w - 32), v = b + 16 + j * (h - 32), e = 22; x.moveTo(u + (i ? -e : e), v); x.lineTo(u, v); x.lineTo(u, v + (j ? -e : e)); } x.stroke(); }
    const flash = clamp((k - 0.40) / 0.012) * (1 - span(k, 0.42, 0.52)); if (flash > 0.004) { x.globalAlpha = 0.92 * flash; x.fillStyle = '#fff'; x.beginPath(); rr2(); x.fill(); }
    x.save(); x.beginPath(); rr2(); x.clip(); x.lineWidth = 2.5; x.lineJoin = 'round';
    old.found.forEach((g, i) => { const e = span(k, 0.50 + 0.022 * i, 0.55 + 0.022 * i); if (e < 0.01) return; const box = new T3.Box3().setFromObject(g), P = []; for (const u of [box.min.x, box.max.x]) for (const v of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { const p = new T3.Vector3(u, v, z).project(camera); P.push([(p.x + 1) / 2 * W0, (1 - p.y) / 2 * H0]); }
      const l = Math.min(...P.map(p => p[0])) - 3, r2 = Math.max(...P.map(p => p[0])) + 3, t2 = Math.min(...P.map(p => p[1])) - 3, d2 = Math.max(...P.map(p => p[1])) + 3, z = 1 + 0.3 * (1 - e), hw = (r2 - l) / 2 * z, hh = (d2 - t2) / 2 * z; x.globalAlpha = e * f; x.strokeStyle = i ? '#ffffff' : '#ff8a1f'; x.lineWidth = i ? 2 : 4; rr((l + r2) / 2 - hw, (t2 + d2) / 2 - hh, 2 * hw, 2 * hh, 7); x.stroke(); });
    x.restore(); x.globalAlpha = 1;
  }
  // cut: shapes that are cut open, which nothing else shows; without them the glass shows the scene itself. push: a finger presses: where in the picture, and where in the glass.
  // spot: what the ring in the picture goes round. look at: what the glass shows, from the turn az and the height el, half: half as much as it shows.
  function lens(T, fine, over, x, f, spot, to, az, el, half, cut, click = 0, push = null) {
    const m = rects.main, wide = m.w < W0 - 1, D = clamp(Math.min(m.w, m.h) * (wide ? 0.43 : 0.5), 150, 400) * mix(0.6, 1, f), R1 = clamp(D * 0.045, 7, 15), cx = m.x + m.w - D / 2 - (wide ? 12 : 10), cy = m.y + m.h - D / 2 - (wide ? 86 : 4);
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
  function dispose() { for (const g of geos.keys()) g.dispose(); for (const m of mats) m.dispose(); for (const x of [dt, ra, rb]) if (x) x.dispose(); scene.environment.dispose(); R.dispose(); R.forceContextLoss(); units = D = null; ready = false; }
  return { load, plan, resize, draw, dispose, X, get cabs() { return cabs; }, get bed() { return bed; }, get ready() { return ready; }, get triangles() { return tris; }, renderer: R, scene, camera, get data() { return D; } };
}
// ---------------------------------------------------------------- where the camera is. [T, looks at, half the size it must show, turn, height, how much of the room that fills, which room]
const at = (n, x, y, z) => [X[n] + x, y, z];
const SHOTS = [
  [0, at('old', 84, -120, 150), [130, 130, 70], 24, 44, 0.90],
  [0.55, at('old', 84, -90, 150), [130, 130, 70], 20, 48, 0.92],
  [1.25, at('old', 84, -84, 150), [150, 140, 60], 0, 58, 0.80],
  [1.85, at('old', 84, -84, 150), [150, 140, 60], 0, 58, 0.80],
  [2.20, at('old', 84, 0, 170), [140, 200, 80], 16, 38, 0.92],
  [2.90, at('old', 84, 40, 150), [150, 190, 120], 26, 28, 0.92],
  [3.10, at('old', -36, -100, 90), [250, 180, 130], 14, 42, 0.94],
  [3.38, at('old', -36, -100, 90), [250, 180, 130], 14, 45, 0.94],
  [3.64, at('old', 84, -100, 150), [126, 120, 60], 22, 48, 0.90],
  [3.96, at('old', 84, -106, 146), [118, 104, 46], 18, 54, 0.92],
  [4.16, at('old', 84, -108, 146), [104, 100, 34], 0, 72, 0.88],
  [4.34, at('old', 84, -108, 146), [104, 100, 34], 0, 72, 0.88],
  [4.52, at('old', 84, -112, 168), [112, 112, 76], 16, 50, 0.90],
  [4.92, at('old', 84, -112, 168), [112, 112, 76], 20, 48, 0.90],
  [4.97, at('first', 480, -180, 90), [560, 160, 110], 24, 40, 0.92],
  [5.03, at('first', 84, -246, 66), [140, 130, 96], 28, 34, 0.90],
  [5.44, at('first', 84, -246, 66), [140, 130, 96], 33, 34, 0.90],
  [5.88, at('first', 84, -246, 34), [124, 116, 50], 36, 38, 0.90],
  [6.10, at('first', 84, -120, 130), [190, 330, 170], 34, 26, 0.92],
  [6.24, at('first', 104, -104, 100), [150, 290, 122], 32, 24, 0.98],
  [6.44, at('first', 108, -100, 90), [150, 285, 112], 33, 23, 0.98],
  [6.70, at('first', 106, -106, 84), [146, 285, 108], 34, 23, 0.98],
  [6.86, at('first', 106, -106, 84), [146, 285, 108], 34, 23, 0.98],
  [6.99, at('first', 96, 0, 76), [120, 170, 96], 38, 25, 0.90],
  [7.09, at('first', 104, -66, 74), [112, 244, 84], 50, 25, 0.94],
  [7.84, at('first', 104, -66, 74), [112, 244, 84], 50, 25, 0.94],
  [8.10, at('first', 100, -110, 74), [126, 290, 94], 36, 29, 0.92],
  [8.42, at('first', 84, -20, 80), [120, 180, 90], 30, 38, 0.92],
  [8.64, at('first', 130, -70, 100), [170, 190, 80], 24, 48, 0.92],
  [8.90, at('first', 130, -70, 100), [170, 190, 80], 24, 48, 0.92],
  [9.02, at('first', 84, 70, 74), [120, 110, 88], 26, 20, 0.80],
  [9.36, at('first', 84, 70, 94), [160, 136, 106], 31, 21, 0.88],
  [9.54, at('first', 84, 40, 80), [112, 146, 92], 27, 27, 0.90],
  [9.74, at('first', 84, 40, 80), [112, 146, 92], 33, 27, 0.90],
  [9.88, at('hero', 330, 60, 90), [420, 120, 100], 38, 26, 0.92],
  [10.0, at('hero', 126, 60, 72), [146, 116, 100], 42, 27, 0.94],
  [10.68, at('hero', 126, 60, 72), [146, 116, 100], 44, 27, 0.94],
  [10.82, at('hero', 84, 76, 116), [116, 108, 128], 30, 18, 0.90],
  [10.94, at('hero', 84, 76, 150), [122, 110, 156], 26, 15, 0.90],
  [11.02, at('first', 90, 40, 84), [270, 120, 100], 28, 24, 0.92],
  [11.13, at('first', 116, 60, 100), [350, 110, 106], 30, 28, 0.98],
  [11.28, at('first', 104, 60, 104), [334, 110, 106], 24, 31, 0.98],
  [11.40, at('first', 84, 60, 120), [312, 110, 110], 19, 33, 0.98],
  [11.53, at('first', 84, 70, 190), [312, 104, 170], 26, 20, 0.93],
  [11.68, at('first', 84, 70, 225), [312, 104, 190], 25, 16, 0.93],
  [11.84, at('first', 84, 70, 186), [312, 104, 204], 19, 9, 0.92],
  [11.98, at('first', 84, 70, 186), [312, 104, 204], 17, 9, 0.92],
  [12.20, at('first', 84, -625, 150), [580, 830, 220], 11, 28, 1],
  [12.70, at('first', 84, -630, 100), [572, 825, 190], 5, 38, 1],
  [12.84, at('first', -560, -300, 120), [760, 460, 190], 22, 31, 0.96],
  [13.00, at('end', 84, 22.125, 78), [100.55, 161.025, 89.45], 31.80, 22.19, 0.86, 'last'],
  [14.00, at('end', 84, 22.125, 78), [100.55, 161.025, 89.45], 31.80, 22.19, 0.86, 'last'],
];
// the colors it tries on, in the filaments the configurator has
const PAINTS = [
  { body: { cabinet: '10100', drawer: '10501', slider: '10104', label: '10100' }, text: {}, use: {}, piece: {} },
  { body: { cabinet: '10101', drawer: '10400', slider: '10101', label: '10101' }, text: {}, use: {}, piece: {} },
  { body: { cabinet: '10100', drawer: '10204', slider: '10203', label: '10100' }, text: {}, use: {}, piece: {} },
];
for (const s of SHOTS) s[0] = paged(s[0]);
root.IntroScene = { make, SHOTS, PAINTS, paged };
})(window);
