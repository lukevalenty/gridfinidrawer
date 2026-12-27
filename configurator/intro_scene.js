// The moving pictures of the introduction: one table with everything on it, one camera, one number that says where in the story we are (T: scene + how far through it).
// IntroScene.make(canvas, o) loads the meshes (units.json, intro.json) and gives { draw(T), resize(), ... }; intro.js owns the page, the words and the scrolling.
// Every movement is the real one: a slider goes half as far as its drawer, a drawer leaves its sliders only with both levers down, the lock bar's slope lifts and lowers the
// frame, labels go down into their fronts, and parts come together along the way they are pushed (instructions.js).
(function (root) {
'use strict';
const T3 = root.THREE, BINS = 2, CARRY = 4, SEEN = 7, WALL = 8, PRINT = 9, SNAP = 10, END = 11, LOCK = 4, PANELS = 11, SLIDE = 12, HELD = 1.845,           // the numbers of the scenes (0 the first look, 1 open, 3 pencils, 5 the stack, 6 sizes and colors)
   
   // where the page is (its parts, intro.js) and where the story is then. Three parts have clocks of their own: the drawer's stop (1), the lock (4), and the sliders (12)
   CLOCK = [[0, 0], [1, 1], [HELD, 1.2], [2, 2], [LOCK, CARRY], [LOCK + 1, CARRY], [PANELS, SNAP], [SLIDE, 10.5], [SLIDE + 0.76, 10.8], [SLIDE + 1, 11], [SLIDE + 2, 12]],
   clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const turn = (t, a, b) => { let i = 0; while (i < CLOCK.length - 2 && t >= CLOCK[i + 1][a]) i++; const p = CLOCK[i], q = CLOCK[i + 1]; return p[b] + (q[b] - p[b]) * clamp((t - p[a]) / Math.max(1e-9, q[a] - p[a])); }, told = t => turn(t, 0, 1);
const smooth = t => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10); };                       // starts and stops with weight
const span = (T, a, b, f = smooth) => f(clamp((T - a) / (b - a)));
const snap = t => { t = clamp(t); return t < 0.86 ? 0.965 * smooth(t / 0.86) : 0.965 + 0.035 * ((t - 0.86) / 0.14) ** 3; };     // a part arrives, feels its hook, and clicks home
// where the cabinets stand on the table: far enough apart that a neighbor is not in the picture, near enough that the way from one to the next is never empty
const X = { hero: 0, pencils: -780, carry: -1420, twin: -2320, first: -3120, plates: -3120, seen: -4120, end: -4370 };
const FULL = 174, STOP = 176, STAIR = 46;                                                                             // how far a drawer comes out on its sliders (176.1 at most)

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
  const twinPaint = { body: { drawer: '10503', carry_handle: '10100', lock_bar: '10300' }, text: {}, use: { slider: '10300' }, piece: {} };
  const F = root.Filaments, P = root.Paint, BED = 'h3c', plainPaint = { body: {}, text: {}, use: { slider: '10300' }, piece: {} };
  const paintOf = { t: twinPaint };                        // (and the rows of the wall: A, M, P)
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
    cabs.hero = cabinet('carry', X.hero, ''); cabs.twin = cabinet('carry', X.twin, 't'); cabs.pencils = cabinet('pencils', X.pencils, ''); W = cabs.first = cabinet('first', X.first, 'w'); await null;
    cabs.end = cabinet('first', X.end, ''); cabs.seen = cabinet('first', X.seen, ''); for (const [n, x] of Object.entries(D.wall.rows)) paintOf[n] = x.paint; paints[4] = paintOf.A;
    fillBins(); fillMade(); fillSeen(); fillPencils(); shapes(); buildWall(); buildPlates(); levers(); layOpen(cabs.hero); jointed(); ready = true;
  }
  // a cabinet as groups that move: p.top, p.left ..., and for each drawer d: { all (what slides), left, right (sliders), floor, sideL ... }
  function cabinet(name, x, set) {
    const plan = D.plans[name], m = plan.m, s = o.units.design(D.designs[name]), c = { name, m, x, all: group(world, x), d: [], lift: m.panel - m.z0 + 0 };
    c.p = {}; for (const n of ['bottom', 'back', 'left', 'right', 'top', 'frame', 'bar', 'handle', 'pins']) c.p[n] = group(c.all);
    const to = { cabinet_side_left: 'left', cabinet_side_right: 'right', cabinet_top: 'top', cabinet_bottom: 'bottom', cabinet_back: 'back', feet: 'bottom', carry_handle: 'handle', ch_dowel: 'pins' };
    for (const u of plan.units) {
      const mesh = units.get(set === 't' && u.unit === 'labels' ? D.words.carry[u.drawer] : u.key); if (!mesh) throw new Error('missing ' + u.key);
      let parent;
      if (/^(drawer_|labels|slider_)/.test(u.unit)) {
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
    // the cut face, with its windows (lib/drawer_lock.scad: lk_windows)
    const z = [m.z0 - 1, ...m.z.slice(0, 3).flatMap(z => [z - 7, z - 3.2]), m.z1 + 2.5]; for (let i = 0; i < z.length; i += 2) { const h = z[i + 1] - z[i], q = new T3.PlaneGeometry(2.9, h); q.rotateX(Math.PI / 2); q.rotateZ(Math.PI / 2); q.translate(CUT, 5.55, (z[i] + z[i + 1]) / 2); geos.set(q, 1); put(g, q, cutFace); }
    // the skin that runs past all windows on the outside: its front part stays, so that one sees that the frame is one piece
    { const h = m.z1 + 2.2 - (m.z0 - 0.4), q = new T3.BoxGeometry(0.9, 1.6, h); q.translate(CUT + 0.41, 3.3, m.z0 - 0.4 + h / 2); geos.set(q, 1); put(g, q, loud); }
    const teeth = c.d.map(d => { const t = group(d.parts.side_right); for (const q of d.parts.side_right.children.slice()) if (q.isMesh) { const s = soup(q.geometry, t => t.every(v => v[0] > 175.6) ? [t] : []); if (s.attributes.position.count) put(t, s, tooth); } return t; });
    open1 = { g, teeth, tooth };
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

  // ---- Gridfinity bins in the hero's top drawer, with washers and nuts
  let bins = null;
  function sweep(path, w, d, r, seg = 6) {                 // path: [how far in from the outline, height]; a closed ring of it round a rounded rectangle
    const P = [], I = [], n = path.length, ring = []; for (let c = 0; c < 4; c++) for (let i = 0; i <= seg; i++) { const a = (c + i / seg) * Math.PI / 2, sx = c === 0 || c === 3 ? 1 : -1, sy = c < 2 ? 1 : -1; ring.push([sx * (w / 2 - r), sy * (d / 2 - r), Math.cos(a), Math.sin(a)]); }
    const N = ring.length; for (let j = 0; j < n - 1; j++) { const b = P.length / 3; for (const q of [path[j], path[j + 1]]) for (const [cx, cy, ca, sa] of ring) { const k = Math.max(0.05, r - q[0]), e = Math.min(0, r - q[0] - 0.05); P.push(cx + ca * k + Math.sign(ca) * e * (Math.abs(ca) > 1e-6 ? 1 : 0), cy + sa * k + Math.sign(sa) * e * (Math.abs(sa) > 1e-6 ? 1 : 0), q[1]); }
      for (let i = 0; i < N; i++) { const a = b + i, c = b + (i + 1) % N; I.push(a, c, a + N, c, c + N, a + N); } }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function plate(w, d, r, z) { const s = new T3.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, 1.5 * Math.PI); s.absarc(a, -b, r, 1.5 * Math.PI, 2 * Math.PI); const g = new T3.ShapeGeometry(s, 5); g.translate(0, 0, z); return g; }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function fillBins() {
    const d = cabs.hero.d[2], z = d.parts.floor.userData.home[2] + 3; bins = group(d.all, 0, 0, z); const H = 42;
    const tint = [stuff('#f1efe9', 'matte'), stuff('#c9ced6', 'matte'), stuff('#ff8a1f', 'matte')], cells = [[0, 0, 1, 1, 0], [1, 0, 1, 1, 2], [2, 0, 1, 1, 0], [3, 0, 1, 1, 1], [0, 1, 2, 1, 1], [2, 1, 1, 1, 0], [3, 1, 1, 1, 0], [0, 2, 1, 2, 0], [1, 2, 2, 1, 0], [1, 3, 1, 1, 1], [2, 3, 1, 1, 0], [3, 2, 1, 2, 2]];
    const steel = stuff('#b9bdc4', 'basic', { metalness: 0.85, roughness: 0.34 }), brass = stuff('#c99a45', 'basic', { metalness: 0.85, roughness: 0.36 });
    const washer = (a, b, t) => { const s = new T3.Shape(); s.absarc(0, 0, a, 0, 7); const h = new T3.Path(); h.absarc(0, 0, b, 0, 7); s.holes.push(h); return new T3.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 1, curveSegments: 9 }); };
    const nut = (a, b, t) => { const s = new T3.Shape(); for (let i = 0; i < 6; i++) s[i ? 'lineTo' : 'moveTo'](a * Math.cos(i * Math.PI / 3), a * Math.sin(i * Math.PI / 3)); const h = new T3.Path(); h.absarc(0, 0, b, 0, 7); s.holes.push(h); return new T3.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 1, curveSegments: 8 }); };
    const kinds = [[washer(8, 4.2, 1.4), steel, 34], [washer(5.5, 2.8, 1), brass, 60], [nut(6.2, 3.1, 4.6), steel, 34], [washer(11, 5.4, 1.8), steel, 18], [nut(4.6, 2.3, 3.4), brass, 60]];
    cells.forEach(([cx, cy, w, l, t], n) => {
      const W = 42 * w - 0.5, L = 42 * l - 0.5, g = group(bins, 42 * cx + 21 * w, 42 * cy + 21 * l, 0);
      put(g, sweep([[0, 4.8], [0, H + 4.4], [0.25, H + 4.6], [2.1, H + 2.5], [2.1, H + 0.7], [2.8, H], [2.8, H - 1.4], [1.2, H - 3.4], [1.2, 9], [2.4, 7.4]], W, L, 3.75), tint[t]); put(g, plate(W - 2.2, L - 2.2, 2.6, 7.4), tint[t]);
      // (a floor just under the heap: nobody sees what is not there)
      const [geo, mat, many] = kinds[(n * 3 + (n >> 2)) % 5], level = 27 + 7 * (n * 5 % 3) / 2, count = Math.round(many * w * l * 1.15), heap = new T3.InstancedMesh(geo, mat, count), q = new T3.Object3D(); geo.computeBoundingSphere();
      put(g, plate(W - 2.2, L - 2.2, 2.6, level - 4), mat); const reach = geo.boundingSphere.radius + 1.4;
      for (let i = 0; i < count; i++) { q.position.set((rnd() - 0.5) * (W - 2 * reach), (rnd() - 0.5) * (L - 2 * reach), level - 3 + 6.5 * i / count); q.rotation.set((rnd() - 0.5) * 0.42, (rnd() - 0.5) * 0.42, rnd() * 6); q.updateMatrix(); heap.setMatrixAt(i, q.matrix); }
      heap.receiveShadow = true; heap.frustumCulled = false; g.add(heap);
    });
  }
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
      { add('card', () => new T3.BoxGeometry(w, th, h), tone('#23262d', 'basic')); add('cardtop', () => { const q = new T3.BoxGeometry(w - 4, th + 0.3, h * 0.42); q.translate(0, 0, h * 0.22); return q; }, tone(['#2f73e0', '#e5352b', '#ffc531', '#2aa84a'][i % 4], 'silk')); }
      return { g, at: sits ? [(b[0] + b[2]) / 2, b[3] - th / 2 * Math.cos(a) + h / 2 * Math.sin(a), z + th / 2 * Math.sin(a) + h / 2 * Math.cos(a)] : [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + h / 2 * Math.tan(a), z + h / 2], lean: -a }; }
    if (kind === 'grooves') { const [, x, y0, y1, z, d] = t, R = d / 2, L = y1 - y0, c = ['#e5352b', '#ff8a1f', '#2aa84a', '#2f73e0'][i % 4];
      add('pen', () => lathe([[0, -L / 2], [R * 0.86, -L / 2], [R * 0.92, -L / 2 + 1.5], [R * 0.92, L * 0.14], [0, L * 0.14]]), tone('#f4f2ec', 'silk')); add('penend', () => lathe([[0, -L / 2 - 0.4], [R * 0.7, -L / 2 - 0.4], [R * 0.94, -L / 2 + 1], [R * 0.94, -L / 2 + 9], [R * 0.9, -L / 2 + 9]]), tone(c, 'silk')); add('cap', () => lathe([[R * 0.9, L * 0.12], [R, L * 0.12], [R, L / 2 - 4], [R * 0.8, L / 2], [0, L / 2]]), tone(c, 'silk')); return { g, at: [x, (y0 + y1) / 2, z], r: R, half: [R, L / 2] }; }
    if (kind === 'sizes') { const [, x, y, z, d, h] = t, R = d / 2, k = Math.min(R - 1.4, size / Math.sqrt(3) + 0.1);
      add('socket' + size, () => { const o = new T3.Shape(); o.absarc(0, 0, R - 0.5, 0, 7); const hole = new T3.Path(); for (let a = 0; a < 6; a++) hole[a ? 'lineTo' : 'moveTo'](k * Math.cos(-a * Math.PI / 3), k * Math.sin(-a * Math.PI / 3)); hole.closePath(); o.holes.push(hole); const q = new T3.ExtrudeGeometry(o, { depth: h - 1, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2, curveSegments: 22 }); q.translate(0, 0, 0.5 - h / 2); return q; }, steelish());
      add('dark' + size, () => { const q = new T3.CircleGeometry(k, 6); q.translate(0, 0, h / 2 - 9); return q; }, tone('#33363c', 'matte')); return { g, at: [x, y, z + h / 2], r: h / 2, half: [R, R] }; }
    if (t[0] === 'cyl') { const [, x, y, z, d, h] = t, R = d / Math.sqrt(3), up = q => { q.rotateX(Math.PI / 2); return q; };      // a screwdriver bit, its tip up
      add('bit', () => { const q = up(new T3.CylinderGeometry(R, R, h * 0.62, 6)); q.translate(0, 0, -h * 0.19); return q; }, steelish()); add('bittip', () => { const q = up(new T3.CylinderGeometry(R * 0.42, R * 0.8, h * 0.38, 10)); q.translate(0, 0, h * 0.31); return q; }, steelish()); return { g, at: [x, y, z + h / 2] }; }
    const [, x, y0, y1, z, d] = t, R = d / 2, L = y1 - y0;
    add('cell', () => lathe([[0, -L / 2], [R - 0.6, -L / 2], [R, -L / 2 + 0.6], [R, L * 0.17]], 30), tone('#24262b', 'silk')); add('cellend', () => lathe([[R, L * 0.17], [R, L / 2 - 2.2], [R - 0.7, L / 2 - 1.4], [2.9, L / 2 - 1.4], [2.7, L / 2], [0, L / 2]], 30), tone('#d98a3d', 'basic', { metalness: 0.6, roughness: 0.34 })); return { g, at: [x, (y0 + y1) / 2, z], r: R, half: [R, L / 2] };
  }
  // the things of a bin. Two pieces of a screwdriver are one thing
  const thingsOf = b => { const l = b.kind === 'tools' ? b.things.filter((_, i) => i % 2 === 0).map((t, i) => [t, b.things[2 * i + 1]]) : b.things; return l.map((t, i) => thing(b.kind, t, i, b.sizes && b.sizes[i])); };
  function setDown(d, l, tints) {                           // the bins of a list in a drawer: [{ g, b }]
    return l.map((b, i) => { const g = group(d.all, ...b.at), body = tone(tints[i], 'matte'), ink = tone('#24262b', 'matte'); for (const m of units.get(b.key).bodies) put(g, geometry(m), m.i ? ink : body); g.userData.home = b.at; return { g, b }; });
  }
  let made = null, seen = null, desk = [];
  // another word on the top drawer: what is in it now
  const word = (d, set, k = 2) => { const g = group(d.all, ...d.parts.labels.userData.home); for (const b of units.get(D.words.mixed[k]).bodies) put(g, geometry(b), of(root.Units.tag('labels', b.i, k), set)); return g; };
  function fillMade() {
    made = setDown(cabs.hero.d[2], D.bins.made, ['#f1efe9', '#f1efe9', '#ff8a1f', '#c9ced6']);
    desk = [cabs.hero.d[2].parts.labels, word(cabs.hero.d[2], '')]; for (const { g, b } of made) for (const t of thingsOf(b)) { g.add(t.g); t.g.position.set(t.at[0], t.at[1], t.at[2] + b.floor); if (t.lean) t.g.rotation.x = t.lean; }
  }
  // ---- what an assistant sees: things on the table between printed markers, a frame round each one, and the cabinet it has worked out for them
  const LAID = { grooves: [[-34, -338, 82], [2, -330, 99], [43, -341, 77], [78, -331, 94]], rounds: [[122, -262, 24], [166, -276, -38], [186, -302, 8], [212, -258, 71], [228, -296, 84]],
    tools: [[-206, -372, 96], [-166, -384, 84], [-124, -368, 93], [-136, -380, 81], [-112, -366, 97], [-84, -384, 88]], rolls: [[264, -270], [288, -314], [259, -354], [299, -372]],
    sizes: [[112, -379], [138, -377], [162, -377], [183, -380], [213, -379], [117, -345], [143, -344], [173, -342], [202, -344], [133, -317], [189, -321]] };
  function fillSeen() {
    const c = cabs.seen; c.d[2].parts.labels.visible = false; word(c.d[2], ''); c.d[1].parts.labels.visible = false; word(c.d[1], '', 1); const bins = [...setDown(c.d[2], D.bins.seen, ['#f1efe9', '#ff8a1f']).map(b => ({ ...b, k: 2 })), ...setDown(c.d[1], D.bins.under, ['#c9ced6', '#f1efe9', '#ff8a1f']).map(b => ({ ...b, k: 1 }))], all = group(world, X.seen, 0, tableZ); seen = { all, list: [], signs: [], bins, cards: [] };
    const line = new T3.MeshBasicMaterial({ color: linear('#ff8a1f') }), paper = tone('#f7f5ef', 'matte'), ink = tone('#1b1d21', 'matte'); mats.push(line); seen.line = line;
    const frame = (w, h, t, r = 4) => { const s = new T3.Shape(), a = (p, w, h, r) => { p.moveTo(w - r, -h); p.absarc(w - r, h - r, r, 0, Math.PI / 2); p.absarc(r - w, h - r, r, Math.PI / 2, Math.PI); p.absarc(r - w, r - h, r, Math.PI, 1.5 * Math.PI); p.absarc(w - r, r - h, r, 1.5 * Math.PI, 2 * Math.PI); }; a(s, w, h, r); const q = new T3.Path(); a(q, w - t, h - t, Math.max(0.5, r - t)); s.holes.push(q); const g = new T3.ShapeGeometry(s, 6); geos.set(g, 1); return g; };
    // (four markers, as they come out of the printer: a black frame with squares in it)
    const card = new T3.BoxGeometry(38, 38, 0.6), one = new T3.BoxGeometry(5, 5, 0.3); geos.set(card, 1); geos.set(one, 1);
    [[-236, -240], [322, -240], [-236, -424], [322, -424]].forEach(([x, y], n) => { const g = group(all, x, y, 0.4); seen.cards.push(g); g.rotation.z = [0.05, -0.08, -0.04, 0.09][n]; put(g, card, paper); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (i % 5 === 0 || j % 5 === 0 || (i * 7 + j * 3 + n * 5 + i * j * n) % 3 === 0) put(g, one, ink).position.set(5 * i - 12.5, 5 * j - 12.5, 0.4); });
    for (const { b, k } of bins) thingsOf(b).forEach((t, i) => {
      const [x, y, a = 0] = LAID[b.kind][i], g = group(all), turn = (a - 90 + (t.mid < 0 ? 180 : 0)) * Math.PI / 180, w = t.half[0] + 5, h = t.half[1] + 5, f = put(all, frame(w, h, 1.7), line); g.add(t.g); f.castShadow = f.receiveShadow = false; f.rotation.z = a ? turn : 0; f.position.set(x - (t.mid || 0) * Math.sin(f.rotation.z), y + (t.mid || 0) * Math.cos(f.rotation.z), 0.7); g.rotation.order = 'ZYX';
      seen.list.push({ g, f, x, y, turn: a ? turn : 0, r: t.r, i, k, flat: t.flat || 0, lean: b.kind === 'tools' ? t.lean : 0, kind: b.kind, home: [b.at[0] + t.at[0], b.at[1] + t.at[1], b.at[2] + b.floor + t.at[2]] });
    });
    seen.list.sort((a, b) => b.y - a.y); // one kind of things after the other, so that none meets another on its way
    seen.list.forEach(q => { const [at, step, over] = { rounds: [0.37, 0.004, 46], rolls: [0.395, 0.008, 66], tools: [0.45, -0.005, 47], sizes: [0.585, -0.004, 66], grooves: [0.61, -0.007, 66] }[q.kind]; q.from = at + step * q.i; q.over = over; });
    // what it has found, in words
    const sign = (text, x, y, z) => { const k = document.createElement('canvas'), q = k.getContext('2d'), font = '700 60px Archivo, system-ui, sans-serif'; q.font = font; const w = Math.ceil(q.measureText(text).width) + 72; k.width = w; k.height = 108; q.font = font; q.fillStyle = '#ff8a1f'; q.beginPath(); q.moveTo(54, 0); q.arc(w - 54, 54, 54, -Math.PI / 2, Math.PI / 2); q.arc(54, 54, 54, Math.PI / 2, 1.5 * Math.PI); q.fill(); q.fillStyle = '#1b1d21'; q.textBaseline = 'middle'; q.fillText(text, 36, 57);
      const map = new T3.CanvasTexture(k); map.encoding = T3.sRGBEncoding; const m = new T3.SpriteMaterial({ map, depthTest: false, transparent: true }), e = new T3.Sprite(m); mats.push(m); m.addEventListener('dispose', () => map.dispose()); e.userData.size = [w / 108 * 21, 21]; e.position.set(x, y, z); e.renderOrder = 5; all.add(e); seen.signs.push(e); };
    const many = k => seen.list.filter(q => q.kind === k).length; sign(`${many('grooves')} markers`, 19, -408, 26); sign(`${many('rounds')} AA batteries`, 168, -240, 30); sign(`${many('sizes')} sockets`, 160, -408, 34); sign(`${many('tools')} screwdrivers`, -146, -418, 26); sign(`${many('rolls')} rolls of tape`, 278, -236, 34);
    // the line that runs over the table while it looks
    const bar = new T3.PlaneGeometry(590, 3); geos.set(bar, 1); seen.bar = put(all, bar, line); seen.bar.castShadow = seen.bar.receiveShadow = false; seen.bar.position.set(43, 0, 1);
  }
  function seenAt(T) {
    const t = T - SEEN, on = t > -0.24 && t < 1.05, c = cabs.seen; seen.all.visible = on; c.all.visible = on && t > 0.28; if (!on) return;
    const sweep = clamp((t - 0.04) / 0.15), y = mix(-222, -440, sweep); seen.bar.visible = sweep > 0 && sweep < 1; seen.bar.position.y = y;
    // the cabinet for them is set down behind; the middle drawer opens and is filled, then the top one, which keeps a free place. In the end both stand like stairs
    c.all.position.z = 700 * (1 - snapDown((t - 0.24) / 0.11)); const out = [0, FULL * span(t, 0.33, 0.40), FULL * span(t, 0.51, 0.57) - 76 * span(t, 0.69, 0.75)]; for (const k of [1, 2]) slide(c.d[k], out[k]);
    for (const q of seen.list) {
      const found = smooth((y - q.y) / -14), f = clamp((t - q.from) / 0.085), go = smooth(clamp((f - 0.12) / 0.62)), home = [q.home[0], q.home[1] - out[q.k], q.home[2] - tableZ + c.d[q.k].all.position.z];
      q.g.position.set(mix(q.x, home[0], go), mix(q.y, home[1], go), mix(mix(q.r + 0.4, home[2] + q.over, smooth(f / 0.38)), home[2], smooth((f - 0.62) / 0.38)));      // up, over, and straight down into its bin
      const lie = 1 - smooth(f / 0.4); q.g.rotation.z = q.turn * lie; q.g.rotation.y = q.flat * lie; q.g.rotation.x = q.lean * (1 - lie);
      const k = found * (1 - smooth(f * 6)); q.f.visible = k > 0.01; q.f.scale.setScalar(Math.max(0.01, k * (1 + 0.35 * (1 - found))));
    }
    for (const g of seen.cards) { const k = 1 - smooth((t - 0.60) / 0.07); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)); }
    seen.signs.forEach((e, i) => { const k = snapDown((t - 0.14 - 0.018 * i) / 0.05) * (1 - smooth((t - 0.34 - 0.008 * i) / 0.04)); e.visible = k > 0.01; e.scale.set(e.userData.size[0] * k, e.userData.size[1] * k, 1); });
  }

  // ---- one layer of colored pencils in every thin drawer: 22 side by side
  function fillPencils() {
    const lead = 9, cone = 20, L = 170, r = 3.5, body = new T3.CylinderGeometry(r, r, L - cone, 6, 1); body.rotateX(0); body.translate(0, (L - cone) / 2 + cone, 0);
    const flatten = g => { const f = g.toNonIndexed(); f.computeVertexNormals(); return f; };
    const wood = new T3.CylinderGeometry(r * 0.985, r * lead / cone * 0.9, cone - lead, 14, 1, true); wood.translate(0, lead + (cone - lead) / 2, 0); const tip = new T3.CylinderGeometry(r * lead / cone * 0.9, 0.35, lead, 12, 1); tip.translate(0, lead / 2, 0);
    const colored = stuff('#ffffff', 'silk'), plainWood = stuff('#e2bd8c', 'matte'), points = stuff('#ffffff', 'matte'), q = new T3.Object3D(), c = new T3.Color();
    cabs.pencils.d.forEach((d, k) => {
      if (!k) return; const home = d.parts.floor.userData.home, sets = [[flatten(body), colored], [wood, plainWood], [tip, points]].map(([g, m]) => { const i = new T3.InstancedMesh(g, m, 22); i.castShadow = i.receiveShadow = true; i.frustumCulled = false; d.all.add(i); return i; });
      for (let i = 0; i < 22; i++) {
        q.position.set(0.955 + 7.909 * i, 3 + 2 * rnd(), home[2] + 3.42); q.rotation.set(0, Math.PI / 6 * Math.floor(12 * rnd()) , 0); q.updateMatrix();
        const f = i / 21, hue = [[0.985, 1.13], [0.17, 0.42], [0.49, 0.65], [0.69, 0.81], [0.86, 0.96]][5 - k], mid = 0.5 + 0.13 * Math.sin(f * 9 + k); c.setHSL(mix(hue[0], hue[1], f), 0.78, mid).convertSRGBToLinear();
        sets.forEach((s, j) => { s.setMatrixAt(i, q.matrix); if (j !== 1) s.setColorAt(i, c); });
      }
    });
  }

  // ---- the front levers of the hero's top drawer: how their points move when pressed (lib/slide_stops.scad: ts_at, ts_put; the measures are those of a 6-unit slider)
  let press = [];
  function levers() {
    const y0 = 14, zd0 = -6.18873, l = 10.88, len = 34, n0 = 2.48493, hh = 4.28493, g0 = 0.0127445, ax = 3.38493;
    const at = (u, f) => { const g = (1 - f) * g0, v = clamp(u, 0, l), t = Math.atan(g * (v - v * v / (2 * len))); return [u, ax - (g * (v * v / 2 - v ** 3 / (6 * len)) + Math.max(0, u - l) * g * (l - l * l / (2 * len))), Math.sin(t), Math.cos(t)]; };
    for (const s of ['left', 'right']) for (const m of cabs.hero.d[2].sl[s].children) {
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
  const sizes = [{ grid_width: 3, grid_depth: 2, drawer_bin_units: [4, 4, 4] }, { grid_width: 6, grid_depth: 5, num_drawers: 4, bin_units: 6, drawer_bin_units: [8, 6, 4, 4] }];
  function shapes() {
    const U = o.units, base = D.designs.first, first = U.design(base), plan0 = U.plan(base), own = new Map(), whence = new Map();
    for (const p of [...plan0.units, { key: D.words.first[0] }]) { const e = units.get(p.key); if (!e || own.has(p.key)) continue; own.set(p.key, { unit: e.unit, set: e.set, slot: e.slot, bodies: e.bodies });
      whence.set(p.key, { unit: e.unit, set: e.set, slot: e.slot, bodies: e.bodies.map(b => { const n = b.position.length / 3, q = new Int16Array(4 * n); for (let i = 0; i < n; i++) for (let d = 0; d < 3; d++) q[4 * i + d] = Math.round(b.position[3 * i + d] * 100); return { ...b, normal: q }; }) }); }
    SH = sizes.map(z => {
      const s = { ...base, ...z }, L = (z.drawer_bin_units || []).length; s.num_drawers = L || 3; s.label_texts = ['Screws', 'Nuts', 'Washers', 'Paint'].slice(0, s.num_drawers);
      const plan = U.plan(s), g = group(world, X.first), out = { g, m: plan.m, parts: [] }; g.visible = false;
      for (const p of plan.units) {
        if (!/^(cabinet_|feet|labels|drawer_face)/.test(p.unit)) continue;                 // (its drawers stay shut: nothing else shows)
        const a = root.Stretch.make(p, plan, own, U), b = root.Stretch.make(p, plan, whence, U); if (!a) { console.warn('intro: no stretched', p.unit); continue; }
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
  const GONE = SNAP - 0.02; let wall = null, bed = null; const kit = new Map();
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
    const words = [[...D.words.carry, null, null, null, ...D.words.first], D.words.more.slice(0, 6), D.words.more.slice(6)], z0 = D.plans.first.m, face = u => o.units.measures(o.units.design(D.designs.first)).faceZ(u), base = face(6);
    names.forEach((n, r) => {
      const plan = pieceOf(n, 'cabinet_top') && kit.get(n), many = r ? 3 : 2, row = { cells: [], sets: [] }; wall.rows.push(row);
      for (const c of [0, 1, 2]) if (r || c !== 1) { const g = group(all); row.cells.push({ g, c, at: place[c][r].map((v, i) => v - home[i]) }); }
      for (const u of plan.units) {
        if (!/^(cabinet_(side|top|bottom)|feet|drawer_face)/.test(u.unit)) continue;             // (shut, and with their backs to the table's other side: nothing else shows)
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
    for (const d of cabs.first.d) { for (const [n, g] of Object.entries(d.parts)) if (n !== 'face' && n !== 'labels') g.visible = !shut; for (const g of Object.values(d.sl)) g.visible = !shut; }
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
    const orange = stuff('#ff6a13'), keys = { sbs_keys: keyGeo('sbs_keys'), sbs_tall_keys: keyGeo('sbs_tall_keys') }, words = [...D.words.first, ...D.words.carry, ...D.words.more]; let word = 0;
    plan.printers.forEach((p, i) => {
      p.plates.slice(0, 3).forEach((q, k) => {
        const g = group(all, x, FRONT + k * (p.d + GAP), tableZ); put(g, slab(p.w, p.d, 3.4), steel); g.position.z += 0.8; bed.plates.push({ g, k, i, x });
        const line = new T3.BufferGeometry(), P = []; for (let a = 1; a * 40 < p.w; a++) P.push(a * 40, 8, 4.35, a * 40, p.d - 8, 4.35); for (let a = 1; a * 40 < p.d; a++) P.push(8, a * 40, 4.35, p.w - 8, a * 40, 4.35); line.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); const lm = new T3.LineBasicMaterial({ color: linear('#5d626c'), transparent: true, opacity: 0.55 }); mats.push(lm); g.add(new T3.LineSegments(line, lm)); geos.set(line, 1);
        q.items.forEach((it, j) => {
          const h = group(all), inner = group(h), turn = new T3.Quaternion(...(turns[/^labels/.test(it.part) ? 'drawer_face' : it.part] || [0, 0, 0, 1])), box = new T3.Box3(), add = (geo, mat, x = 0, y = 0) => { const m = put(inner, geo, mat); m.position.set(x, y, 0); geo.computeBoundingBox(); return m; };
          if (keys[it.part]) for (let a = 0; a < it.many; a++) add(keys[it.part], orange, 25 * (a % 2), 18.6 * (a >> 1));
          else if (/^labels/.test(it.part)) for (let a = 0; a < rows[it.n].params.num_drawers; a++) { const e = units.get(words[word++ % words.length]); for (const b of e.bodies) put(group(inner, 0, 0, 17.1 * a), geometry(b), of(root.Units.tag('labels', b.i, 0), it.n)); }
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

  // ---------------------------------------------------------------- the story: where everything is at T
  // a drawer d, out by y mm: its sliders go half as far
  const slide = (d, y) => { d.all.position.y = -y; for (const s of ['left', 'right']) if (d.sl[s]) d.sl[s].position.y = -Math.min(y / 2, 88); };
  // The part about the drawer's stop has a clock of its own, j: the drawer is pulled out until it stops, pulled at, taken off with both levers down, put back on. open, off: how far it is out
  // on its sliders and off them; levers: how far they are pressed; push: the finger's marks; rel: where the drawer is on its sliders
  function stopAt(t) {
    const j = t - 1, c = (a, b, f) => span(j, a, b, f), pull = (a, b) => Math.sin(Math.PI * c(a, b, u => u)) ** 2, open = mix(118, STOP, c(0.08, 0.23, u => 1 - (1 - u) ** 1.6)) - 6 * (pull(0.245, 0.285) + pull(0.285, 0.325)) - 16 * pull(0.752, 0.802);
    const off = 130 * (c(0.46, 0.585) - c(0.635, 0.75, u => u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2)), rel = -Math.min(88, open / 2) - off;
    return { open, off, rel, levers: Math.max(j > 0.62 ? needs('drawer', rel) : 0, c(0.385, 0.445) - c(0.60, 0.625)), push: c(0.335, 0.365) - c(0.60, 0.625), lens: c(0.02, 0.07) - c(0.825, 0.86), click: c(0.75, 0.795, u => u) };
  }
  // ... and so has the one about the sliders: y is how far a slider is from its place. It clicks at -88, is pulled at, and goes home
  function clickAt(t) { const v = t - SLIDE, c = (a, b, f) => span(v, a, b, f); const y = -186 + 102 * c(0.09, 0.33, u => u < 0.3 ? u * u / 0.45 : u > 0.8 ? 1 - (1 - u) ** 2 / 0.3 : (u - 0.15) / 0.75) - 4 * (Math.sin(Math.PI * c(0.36, 0.42, u => u)) ** 2 + Math.sin(Math.PI * c(0.42, 0.48, u => u)) ** 2) + 84 * c(0.545, 0.62); return { y, f: needs('wall', y), lens: c(0.03, 0.08) - c(0.505, 0.545), click: c(0.303, 0.36, u => u), v }; }
  function pose(t, opening) {
    const T = told(t), k = clamp(t - LOCK), b = (t0, t1) => span(k, t0, t1);
    const h = cabs.hero, held = stopAt(t), mine = t < HELD, a = (t0, t1) => span(T, t0, t1), show = (c, on) => { c.all.visible = on; };
    const away = T > 3.5;                                  // the first cabinet stands at its second place by then, shut
    show(h, T < 3.1 || (away && T < 5.98)); show(cabs.twin, T > 4.4 && T < 5.98); show(cabs.pencils, T > 2.4 && t < LOCK + 0.08); show(W, T > 5.4 && T < GONE); show(cabs.end, T > PRINT + 0.74); wallAt(T); platesAt(T); seenAt(T);

    // 0 and 1: the top drawer comes out, all the way, and with both levers down off its sliders. There it stays, tilted a little, for its bins
    const tug = k > 0.62 && k < 0.73 ? Math.abs(Math.sin((k - 0.62) / 0.11 * Math.PI * 4)) : 0, levers = away || t < 1 ? 0 : mine ? held.levers : a(1.21, 1.30) - a(1.50, 1.58), off = away || t < 1 ? 0 : mine ? held.off : 206 * a(1.30, 1.54), up = away ? 0 : a(1.48, 1.72), open = away ? 46 * (b(0.20, 0.30) - b(0.32, 0.42)) + 0.3 * tug : t < 1 ? 118 * span(opening, 0.40, 0.92) : mine ? held.open : STOP;
    // the very first moment: the drawers greet one after the other, from the bottom up, and the top one stays open
    for (const n of [0, 1]) slide(h.d[n], away || opening >= 1 ? 0 : [44, 58][n] * Math.sin(Math.PI * clamp((opening - 0.10 - 0.16 * n) / 0.36)) ** 2);
    { const there = away || T < 2.15; for (const n of ['bottom', 'back', 'left', 'right', 'top', 'bar', 'handle', 'pins']) h.p[n].visible = there; for (const n of [0, 1]) h.d[n].all.visible = there; for (const d of h.d) for (const s of ['left', 'right']) d.sl[s].visible = there; }
    for (const m of press) m.morphTargetInfluences[0] = levers;
    { const d = h.d[2]; d.all.position.set(0, -(open + off), 66 * up); d.all.rotation.x = 0.28 * up; for (const s of ['left', 'right']) { const e = d.sl[s], q = e.userData.home; e.position.set(q[0], q[1] - Math.min(88, open / 2), q[2]); } }
    // 2: the ordinary bins go up and away, and the ones made to measure are set down, one after the other
    bins.visible = T < BINS + 0.24; bins.position.z = h.d[2].parts.floor.userData.home[2] + 3 + 760 * a(BINS, BINS + 0.22);
    made.forEach(({ g }, i) => { const f = (T - BINS - 0.15 - 0.07 * i) / 0.17, q = g.userData.home; g.visible = f > 0 && !away; g.position.set(q[0], q[1], q[2] + 620 * (1 - snapDown(f))); });
    { const q = desk[0].userData.home, z = 40 * (a(BINS + 0.02, BINS + 0.10)), n = T > BINS + 0.10 && !away; desk[0].visible = !n; desk[1].visible = n; desk[0].position.z = q[2] + (away ? 0 : z); desk[1].position.z = q[2] + 40 * (1 - snapDown((T - BINS - 0.10) / 0.12)); }
    // 4: the lock bar and its frame (lib/drawer_lock.scad: 12 mm sideways, a slope of 22 degrees after 2.8 mm, 3 mm up)
    const P = h.p, c4 = CARRY, shut = b(0.46, 0.58), s = 12 * (1 - shut), rise = clamp((s - 2.8) * Math.tan(22 * Math.PI / 180), 0, 3); P.bar.position.set(s, 0, 0); P.frame.position.z = rise;
    // the handle folds up, and off we go; on the other cabinet it folds down again
    const m = h.m, turn = Math.PI / 2 * (a(c4 + 0.38, c4 + 0.54) - a(c4 + 1.36, c4 + 1.50)), high = 2 * m.panel + m.z1 - m.z0, go = a(c4 + 0.68, c4 + 1.10), lift = a(c4 + 0.58, c4 + 0.80), down = a(c4 + 1.05, c4 + 1.30), home = away ? X.carry : X.hero;
    P.handle.position.set(...m.pivot); P.handle.rotation.x = turn; P.pins.position.copy(P.handle.position);
    h.all.position.set(home + (X.twin - X.carry) * go, 0, lift * (high + 60) * (1 - down) + high * down);
    // while the drawer gets its bins the cabinet steps back, out of the picture
    const aside = away ? 0 : 1100 * a(1.72, 2.12); h.all.position.y = aside; h.d[2].all.position.y -= aside;
    // it hangs from the hand, a little behind it
    const v = (span(T + 0.01, c4 + 0.68, c4 + 1.10) - span(T - 0.01, c4 + 0.68, c4 + 1.10)) / 0.02, lean = clamp(v * 0.026, -0.12, 0.12) * lift * (1 - a(c4 + 1.0, c4 + 1.1)), hz = m.pivot[2] + 40, hx = m.pivot[0];
    h.all.rotation.y = lean; h.all.position.x += hx - hx * Math.cos(lean) - hz * Math.sin(lean); h.all.position.z += hz - hz * Math.cos(lean) + hx * Math.sin(lean);
    const glass = away ? b(0.02, 0.12) - b(0.90, 0.99) : 0; for (const n of ['right', 'left', 'top', 'handle', 'pins']) ghosts(P[n].children, glass); for (const d of h.d) for (const n of ['left', 'right']) ghosts(d.sl[n].children, glass, 0.14);
    open1.g.visible = glass > 0.001; P.frame.visible = !open1.g.visible && (away || T < 2.15); open1.g.position.z = rise; for (const t of open1.teeth) t.visible = open1.g.visible;

    // 10: the printed parts go together: the bottom, the back and the walls, then the top; the drawers' sides, then their ends; the sliders, and the drawers onto them
    together(cabs.end, t < SLIDE ? t - PANELS : 1, clickAt(t));

    // 3: pencils: the lower a drawer, the farther it comes out, so that one sees into all of them
    cabs.pencils.d.forEach((d, k) => slide(d, k ? (34 + 27 * (5 - k)) * (span(T, 2.88 + 0.04 * (5 - k), 3.12 + 0.04 * (5 - k)) - a(3.54, 3.70)) : 0));
    // 6: another size, another color; then the drawers stand like stairs for new labels. At the very end the drawer opens that is open in the configurator
    sizesAt(T); const stairs = a(6.47, 6.56) - a(6.80, 6.89), last = a(END - 0.16, END - 0.01); W.d.forEach((d, k) => slide(d, (STAIR * (2 - k) + 22) * stairs)); if (last > 0) slide(cabs.end.d[2], 110 * last);
    labelsAt(T); wash(T);
  }
  function together(c, t, S) {
    if (t < -0.3) return; const f = (from, long) => 1 - snap((t - from) / long), P = c.p; P.back.position.y = 120 * f(0.08, 0.06); P.left.position.x = -120 * f(0.115, 0.06); P.right.position.x = 120 * f(0.15, 0.06); P.top.position.z = lid(t);
    c.d.forEach((d, k) => {
      const p = d.parts, sides = f(0.07 + 0.015 * k, 0.06), ends = f(0.135 + 0.015 * k, 0.06), word = f(0.20 + 0.015 * k, 0.05), all = 1 - snap((S.v - 0.60 - 0.02 * k) / 0.11);
      for (const [n, x, y] of [['side_left', -62, 0], ['side_right', 62, 0], ['back', 0, 62], ['face', 0, -62], ['labels', 0, -62]]) { const q = p[n].userData.home, g = x ? sides : ends; p[n].position.set(q[0] + x * g, q[1] + y * g, q[2] + (n === 'labels' ? 26 * word : 0)); }
      d.all.position.set(0, -386 * all, [-6, 64, 134][k] * smooth((all - 0.62) / 0.36));
      for (const s of ['left', 'right']) { const e = d.sl[s], q = e.userData.home; e.position.set(q[0], q[1] + S.y, q[2]); }
    });
  }
  let swap = null;
  function sizesAt(T) {
    const mid = 6.25, one = T < mid ? SH[0] : SH[1], f = T < mid ? span(T, 6.02, 6.12) - span(T, 6.19, mid) : span(T, mid, 6.32) - span(T, 6.40, 6.48);
    for (const x of SH) x.g.visible = false; const on = one && f > 0.0005 ; W.all.visible = W.all.visible && !on; if (!on) return;
    one.g.visible = true; const cx = W.m.x0 + W.m.x1, cx2 = one.m.x0 + one.m.x1; one.g.position.set(X.first + (cx - cx2) / 2 * f, 0, 0);
    for (const p of one.parts) { p.h.position.set(...p.a.map((v, i) => mix(v, p.b[i], f))); if (p.late) p.h.position.y += 26 * (1 - smooth((f - 0.45) / 0.5)); for (const m of p.h.children) m.morphTargetInfluences[0] = f; p.h.visible = !p.late || f > 0.02; }
  }
  // labels go up and out of their fronts, others come down into them
  function labelsAt(T) {
    if (!swap) { swap = [0, 1, 2].map(k => ({ own: W.d[k].parts.labels, other: (() => { const e = units.get(D.words.first[k]); if (!e) return null; const g = group(W.d[k].all, ...W.d[k].parts.labels.userData.home); for (const b of e.bodies) put(g, geometry(b), of(root.Units.tag('labels', b.i, k), 'w')); return g; })() })); }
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
  let first = 1; function aim(t0) { const T = t0, late = (1 - smooth(1 - (1 - first) ** 1.6)) * (1 - span(T, 0.1, 0.6));      // late: how much of the very first movement is still to come
    let i = 0; while (i < shots.length - 2 && T > shots[i + 1].T) i++; const a = shots[i], b = shots[i + 1], h = b.T - a.T, t = clamp((T - a.T) / h), t2 = t * t, t3 = t2 * t;
    const v = k => (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * h * a['d' + k] + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * b['d' + k];
    const rw = v('rw'), rh = v('rh'), far = Math.exp(v('far')) * (1 + 0.16 * late); look.at.set(v('x'), v('z'), -v('y')); camera.position.copy(look.at).addScaledVector(dirOf(v('az') + 30 * late, v('el') - 9 * late), far); camera.lookAt(look.at); camera.near = Math.max(8, far * 0.12); camera.far = far + 5200; camera.aspect = rw / rh;
    camera.setViewOffset(rw, rh, -v('rx'), -v('ry'), W0, H0); camera.updateMatrixWorld();
    const r = clamp(far * 0.42, 210, 620), side = span(T, END + 0.7, END + 1), kd = new T3.Vector3(mix(0.16, 0.08, side), mix(1.12, 1.25, side), mix(0.74, 0.8, side)).lerp(new T3.Vector3(1.1, 0.5, -0.1), late).normalize(); lamp(1 - late); key.target.position.copy(look.at); key.position.copy(look.at).addScaledVector(kd, 1500); const c = key.shadow.camera; c.left = c.bottom = -r * 1.25; c.right = c.top = r * 1.25; c.near = 1500 - r * 2.6; c.far = 1500 + r * 2.6; c.updateProjectionMatrix(); key.updateMatrixWorld(); key.target.updateMatrixWorld();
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
  function draw(T, opening = 1, fine = still, over = null) { if (!ready) return false; first = opening; pose(T, opening); if (over) magnify(T, fine, over); aim(T); render(fine); return true; }
  // a magnifying glass over the picture: the tooth of the top drawer and the frame that stops it; later a snap joint. over: a 2D canvas as big as the picture
  let clean = true;
  function magnify(T, fine, over) {
    const x = over.getContext('2d'); if (!clean) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, over.width, over.height); clean = true; } if (!rects) return;
    const k = T - LOCK, t = T - PANELS, f = span(k, 0.10, 0.18) - span(k, 0.89, 0.95), g = span(t, 0.235, 0.285) - span(t, 0.75, 0.81), S = clickAt(T), H = stopAt(T);
    if (f > 0.001) lens(T, fine, over, x, f, [X.carry + 180.6, 5.6, 109.2], [X.carry + 180.6, 5.6, 109.2], 62, 9, 8.6);
    if (g > 0.001) { const m = cabs.end.m; jointAt(Math.max(0, lid(t))); lens(T, fine, over, x, g, [X.end + m.x1, 55.6, m.z1 + 1 + lid(t) / 2], [0, 0, JZ + 8 * 0.2], -80, 9, 8 * 9.4, joint.g, span(t, LID[2] - 0.003, LID[2] + 0.07, u => u)); }
    if (S.lens > 0.001 && T < SLIDE + 1) { const q = cabs.end.d[2].sl.left.userData.home, s = slideAt('wall', S.y, S.f); lens(T, fine, over, x, S.lens, [X.end + q[0], q[1] + 48, q[2] + 4], [0, 42 * CUTS, JZ], 84, 7, 29 * CUTS, s.g, S.click); }
    if (H.lens > 0.001 && T < 2) { const d = cabs.hero.d[2], s = slideAt('drawer', H.rel, H.levers), at = n => { const q = d.sl[n].userData.home; return [X.hero + q[0], q[1] - Math.min(88, H.open / 2) + 38, q[2] - 5]; };
      lens(T, fine, over, x, H.lens, at('right'), [0, 37 * CUTS, JZ - 3 * CUTS], 84, 7, 22 * CUTS, s.g, H.click, H.push > 0.001 && { f: H.push, down: H.levers, at: ['left', 'right'].map(at), in: [0, 37 * CUTS, JZ + CUTS * (-6.4 - 2 * H.levers)] }); }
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
  [0, at('hero', 84, 40, 80), [104, 158, 92], 30, 21, 0.92],
  [0.42, at('hero', 84, 36, 80), [104, 160, 92], 33, 23, 0.92],
  [0.98, at('hero', 84, -8, 92), [104, 184, 80], 43, 27, 0.88],
  [1.07, at('hero', 104, -66, 74), [112, 244, 84], 50, 25, 0.94, 'main', 1],
  [1.80, at('hero', 104, -66, 74), [112, 244, 84], 50, 25, 0.94, 'main', 1],
  [1.60, at('hero', 84, -90, 116), [128, 310, 110], 46, 24, 0.90],
  [1.84, at('hero', 84, -150, 150), [104, 230, 90], 40, 30, 0.90],
  [2.24, at('hero', 84, -300, 200), [112, 104, 50], 30, 44, 0.92],
  [2.62, at('hero', 84, -300, 196), [106, 100, 44], 37, 47, 0.94],
  [2.80, at('pencils', 380, -110, 100), [450, 190, 90], 28, 38, 0.92],
  [2.98, at('pencils', 84, 10, 58), [106, 150, 62], 22, 40, 0.90],
  [3.36, at('pencils', 84, -4, 62), [106, 166, 62], 32, 47, 0.94],
  [3.62, at('pencils', 84, 20, 58), [112, 160, 66], 34, 36, 0.86],
  [3.80, at('carry', 340, 40, 66), [390, 130, 84], 38, 30, 0.92],
  // (with a 1 at the end: the page's own time, not the story's: see CLOCK)
  [4.03, at('carry', 126, 60, 72), [146, 116, 100], 42, 27, 0.94, 'main', 1],
  [4.90, at('carry', 126, 60, 72), [146, 116, 100], 44, 27, 0.94, 'main', 1],
  [4.06, at('carry', 92, 70, 104), [106, 106, 80], 40, 29, 0.88],
  [4.28, at('carry', 92, 70, 104), [106, 106, 82], 37, 28, 0.88],
  [4.58, at('carry', 84, 80, 122), [112, 104, 122], 24, 17, 0.86],
  [4.76, at('carry', 20, 80, 240), [150, 110, 240], 22, 14, 0.84],
  [4.90, at('twin', 330, 80, 215), [230, 110, 222], 22, 11, 0.84],
  [5.08, at('twin', 84, 80, 206), [122, 110, 214], 25, 9, 0.84],
  [5.22, at('twin', 84, 80, 202), [122, 110, 210], 27, 9, 0.84],
  [5.60, at('twin', 84, 80, 182), [122, 112, 188], 35, 15, 0.86],
  [5.82, at('first', 470, 75, 130), [500, 110, 150], 31, 16, 0.92],
  [6.02, at('first', 84, 70, 74), [120, 110, 88], 26, 20, 0.80],
  [6.36, at('first', 84, 70, 94), [160, 136, 106], 31, 21, 0.88],
  [6.54, at('first', 84, 40, 80), [112, 146, 92], 27, 25, 0.90],
  [6.74, at('first', 84, 40, 80), [112, 146, 92], 33, 25, 0.90],
  [6.86, at('seen', 565, -130, 50), [560, 200, 74], 18, 42, 0.92],
  [6.98, at('seen', 43, -331, 0), [288, 118, 26], 8, 56, 0.96],
  [7.20, at('seen', 43, -331, 0), [288, 118, 26], 4, 60, 0.96],
  [7.38, at('seen', 50, -190, 60), [280, 262, 92], 13, 40, 0.94],
  [7.50, at('seen', 58, -190, 60), [270, 256, 92], 16, 42, 0.94],
  [7.72, at('seen', 92, -96, 78), [138, 186, 92], 25, 44, 0.92],
  [7.78, at('seen', 92, -96, 78), [138, 186, 92], 26, 44, 0.92],
  [7.89, at('seen', 555, -20, 76), [560, 130, 90], 27, 33, 0.92],
  [8.00, at('first', 90, 40, 84), [270, 120, 100], 28, 24, 0.92],
  [8.13, at('first', 116, 60, 100), [350, 110, 106], 30, 28, 0.98],
  [8.28, at('first', 104, 60, 104), [334, 110, 106], 24, 31, 0.98],
  [8.40, at('first', 84, 60, 120), [312, 110, 110], 19, 33, 0.98],
  [8.53, at('first', 84, 70, 190), [312, 104, 170], 26, 20, 0.93],
  [8.68, at('first', 84, 70, 225), [312, 104, 190], 25, 16, 0.93],
  [8.84, at('first', 84, 70, 186), [312, 104, 204], 19, 9, 0.92],
  [8.98, at('first', 84, 70, 186), [312, 104, 204], 17, 9, 0.92],
  [9.20, at('first', 84, -625, 150), [580, 830, 220], 11, 28, 1],
  [9.70, at('first', 84, -630, 100), [572, 825, 190], 5, 38, 1],
  [9.84, at('first', -560, -300, 120), [760, 460, 190], 22, 31, 0.96],
  [10.99, at('end', 84, -90, 160), [200, 330, 190], 38, 24, 0.94, 'main', 1],
  [11.32, at('end', 104, -110, 118), [165, 330, 145], 30, 22, 0.94, 'main', 1],
  [11.58, at('end', 124, -110, 96), [176, 320, 130], 32, 22, 0.92, 'main', 1],
  [11.80, at('end', 118, -90, 92), [172, 300, 126], 33, 22, 0.92, 'main', 1],
  [12.08, at('end', 112, -96, 78), [160, 286, 124], 34, 21, 0.94, 'main', 1],
  [12.50, at('end', 112, -96, 78), [160, 286, 124], 34, 21, 0.94, 'main', 1],
  [12.74, at('end', 110, 10, 70), [150, 170, 112], 33, 22, 0.86, 'main', 1],
  [11.00, at('end', 84, 22.125, 78), [100.55, 161.025, 89.45], 31.80, 22.19, 0.86, 'last'],
  [12.00, at('end', 84, 22.125, 78), [100.55, 161.025, 89.45], 31.80, 22.19, 0.86, 'last'],
];
// the colors it tries on, in the filaments the configurator has
const PAINTS = [
  { body: { cabinet: '10100', drawer: '10501', slider: '10104', label: '10100' }, text: {}, use: {}, piece: {} },
  { body: { cabinet: '10101', drawer: '10400', slider: '10101', label: '10101' }, text: {}, use: {}, piece: {} },
  { body: { cabinet: '10100', drawer: '10204', slider: '10203', label: '10100' }, text: {}, use: {}, piece: {} },
];
for (const s of SHOTS) if (!s[7]) s[0] = turn(s[0], 1, 0);
SHOTS.sort((a, b) => a[0] - b[0]);
root.IntroScene = { make, SHOTS, PAINTS };
})(window);
