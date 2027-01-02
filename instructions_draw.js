// Draws the steps of instructions.js: line art over the parts' own colors, what is there already faded, straight views without perspective.
// One layout for the screen and for paper: card() puts the number, the parts, the picture and the close-ups into any rectangle, through a painter
// that is either a 2D canvas or a PDF page (instructions_pdf.js).
(function (root) {
'use strict';
const I = root.Instructions, INK = '#16181c', PAPER = '#ffffff', RAD = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- pictures
// Two passes. First every visible point's color, direction (normal), piece number and depth; then lines where the piece, the direction or the depth jumps.
const VERT = `out vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG = `precision highp float; in vec3 vN; uniform vec3 uColor; uniform float uId, uNew; layout(location=0) out vec4 oColor; layout(location=1) out vec4 oInfo;
void main(){ vec3 n = normalize(vN); float l = clamp(dot(n, normalize(vec3(-0.35, 0.75, 0.55))), 0.0, 1.0), f = clamp(n.z, 0.0, 1.0), lum = dot(uColor, vec3(0.3, 0.59, 0.11));
  vec3 c = mix(uColor, vec3(1.0), 0.17 * (1.0 - lum) * (1.0 - lum)); c = c * (0.76 + 0.17 * l + 0.05 * f) + 0.05 * l * (1.0 - lum);
  if (uNew < 0.5) c = mix(vec3(0.935, 0.94, 0.95) * (0.9 + 0.1 * l + 0.02 * f), c, 0.2);
  oColor = vec4(c, 1.0); oInfo = vec4(n.xy * 0.5 + 0.5, uId, uNew < 0.5 ? 0.5 : 1.0); }`;
const POST = `precision highp float; uniform sampler2D tColor, tInfo, tDepth; uniform vec2 uTexel; uniform float uSS, uRange, uMm, uSil, uCrease; in vec2 vUv; out vec4 o;
vec3 nrm(vec4 i){ vec2 q = i.xy * 2.0 - 1.0; return vec3(q, sqrt(max(0.0, 1.0 - dot(q, q)))); }
vec4 one(vec2 uv){
  vec4 c = texture(tColor, uv), i = texture(tInfo, uv); float d = texture(tDepth, uv).r * uRange; bool bg = c.a < 0.5; vec3 n = nrm(i); if (bg) c = vec4(1.0);
  float sil = 0.0, silNew = 0.0, cr = 0.0;
  for (int k = 0; k < 4; k++) { float a = 0.7854 * float(k); vec2 v = vec2(cos(a), sin(a)) * uTexel; float dd[2];
    for (int s = 0; s < 2; s++) { vec2 w = s == 0 ? v : -v; vec4 ii = texture(tInfo, uv + w * uSil); float ca = texture(tColor, uv + w * uSil).a; bool b2 = ca < 0.5;
      if (bg != b2 || (!bg && abs(ii.z - i.z) > 0.002)) { sil = 1.0; silNew = max(silNew, max(bg ? 0.0 : i.w, b2 ? 0.0 : ii.w)); }
      vec4 i3 = texture(tInfo, uv + w * uCrease); float d3 = texture(tDepth, uv + w * uCrease).r * uRange; bool same = !bg && texture(tColor, uv + w * uCrease).a > 0.5 && abs(i3.z - i.z) < 0.002; dd[s] = same ? d3 : d;
      if (same && dot(nrm(i3), n) < 0.86) cr = 1.0; }
    if (!bg && abs(dd[0] + dd[1] - 2.0 * d) > max(0.7, 5.0 * uMm * uCrease) / max(n.z, 0.12)) cr = 1.0; }
  float lum = dot(c.rgb, vec3(0.3, 0.59, 0.11)); vec3 col = c.rgb;
  if (sil > 0.5) return vec4(mix(col, silNew > 0.75 ? vec3(0.07, 0.075, 0.09) : vec3(0.5, 0.52, 0.56), silNew > 0.75 ? 1.0 : 0.85), 1.0);
  if (cr > 0.5) { if (i.w > 0.75) col = lum < 0.42 ? mix(col, vec3(1.0), 0.42) : mix(col, vec3(0.07, 0.075, 0.09), 0.72); else col = mix(col, vec3(0.55, 0.57, 0.62), 0.62); }
  return vec4(col, 1.0); }
void main(){ vec4 s = vec4(0.0); int k = int(uSS + 0.5); for (int y = 0; y < k; y++) for (int x = 0; x < k; x++) s += one(vUv + (vec2(float(x), float(y)) - 0.5 * (uSS - 1.0)) * uTexel); o = s / (uSS * uSS); }`;

class Pictures {
  constructor(design, kit) {
    const T = root.THREE, r = this.renderer = new T.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
    r.outputEncoding = T.LinearEncoding; r.toneMapping = T.NoToneMapping; r.autoClear = false; r.setPixelRatio(1);
    this.d = design; this.kit = kit; this.geo = new Map(); this.mats = [];
    this.scene = new T.Scene(); this.scene.matrixWorldAutoUpdate = true; this.world = new T.Group(); this.scene.add(this.world);
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.cam.up.set(0, 0, 1);
    this.postMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: POST, depthTest: false, depthWrite: false,
      uniforms: { tColor: { value: null }, tInfo: { value: null }, tDepth: { value: null }, uTexel: { value: new T.Vector2() }, uSS: { value: 1 }, uRange: { value: 1 }, uMm: { value: 1 }, uSil: { value: 1 }, uCrease: { value: 1 } } });
    this.quad = new T.Scene(); this.quad.add(new T.Mesh(new T.PlaneGeometry(2, 2), this.postMat)); this.flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.maxSize = Math.min(r.capabilities.maxTextureSize, 4096);
  }
  color(piece, what) { return piece.hex || root.Filaments.get(root.Instructions.filament(this.d, piece, what)).hex; }
  geometry(id) {
    if (!this.geo.has(id)) {
      const T = root.THREE, m = this.kit.mesh.get(id), g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(m.position, 3)); g.setAttribute('normal', new T.BufferAttribute(m.normal, 4, true)); g.setIndex(new T.BufferAttribute(m.index, 1));
      this.geo.set(id, g);
    }
    return this.geo.get(id);
  }
  material(hex, id, fresh) {
    const T = root.THREE, c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
    let m = this.mats.find(x => !x.used);
    if (!m) { m = { used: false, mat: new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: { uColor: { value: new T.Vector3() }, uId: { value: 0 }, uNew: { value: 1 } } }) }; this.mats.push(m); }
    m.used = true; m.mat.uniforms.uColor.value.set(...c); m.mat.uniforms.uId.value = id / 255; m.mat.uniforms.uNew.value = fresh ? 1 : 0; m.mat.uniformsNeedUpdate = true;
    return m.mat;
  }
  // step: what to show. Returns the groups that move, so that the viewer can put them anywhere on their way.
  load(step) {
    const T = root.THREE; this.world.clear(); for (const m of this.mats) m.used = false;
    this.world.rotation.set(step.turned === 'over' ? Math.PI : step.turned === 'back' ? -Math.PI / 2 : 0, 0, 0); this.world.updateMatrixWorld(true);
    let id = 0;
    const put = (p, into, fresh) => {
      id = id % 254 + 1;
      for (const [mesh, what] of [[p.mesh, 'body'], ...p.inks.map(i => [i, root.Instructions.inkOf(i)])]) { const m = new T.Mesh(this.geometry(mesh), this.material(this.color(p, what), id, fresh)); m.position.set(...p.at); m.frustumCulled = false; into.add(m); }
    };
    for (const p of step.done || []) put(p, this.world, !!step.bright); for (const p of step.still || []) put(p, this.world, true);
    this.movers = (step.move || []).map(m => { const g = new T.Group(); g.matrixAutoUpdate = false; for (const p of m.pieces) put(p, g, !m.old); this.world.add(g); return { m, g }; });
    this.step = step; this.set(step, null); return this.movers;
  }
  // t: null: as on paper; else the time (0 to 1) of the whole movement; movers with a turn of their own go one after the other
  set(step, t) {
    const turns = Math.max(0, ...step.move.map(m => m.turn || 0)) + 1;
    for (const { m, g } of this.movers) { const show = (m.show === undefined ? step.show : m.show) || 0, from = show > 0.9 ? 0 : show, f = t === null ? show : from + (1 - from) * clamp(t * turns - (m.turn || 0), 0, 1); g.matrix.copy(this.matrix(I.pose(m.path, f))); g.matrixWorldNeedsUpdate = true; }
  }
  matrix(p) {
    const T = root.THREE, m = new T.Matrix4().makeTranslation(...p.t);
    if (p.r) m.multiply(new T.Matrix4().makeTranslation(...p.c)).multiply(new T.Matrix4().makeRotationAxis(new T.Vector3(p.r[0], p.r[1], p.r[2]).normalize(), p.r[3] * RAD)).multiply(new T.Matrix4().makeTranslation(...p.c.map(v => -v)));
    return m;
  }
  // a view: { az, el, at: the middle, px: pixels for a mm }. The corners of all that is to be seen decide size and place.
  basis(az, el) { const a = az * RAD, e = el * RAD, to = [Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)], ri = [Math.cos(a), Math.sin(a), 0], up = [-Math.sin(a) * Math.sin(e), Math.cos(a) * Math.sin(e), Math.cos(e)]; return { to, ri, up }; }
  corners(step, extra = []) {
    const T = root.THREE, out = [], v = new T.Vector3(), box = (p, M) => { const g = this.kit.mesh.get(p.mesh).box; for (let i = 0; i < 8; i++) { v.set(g[i & 1][0] + p.at[0], g[i >> 1 & 1][1] + p.at[1], g[i >> 2][2] + p.at[2]); if (M) v.applyMatrix4(M); v.applyMatrix4(this.world.matrixWorld); out.push([v.x, v.y, v.z]); } };
    for (const p of [...(step.done || []), ...(step.still || [])]) box(p);
    for (const m of step.move || []) for (const f of [m.show === undefined ? step.show || 0 : m.show, 1]) { const M = this.matrix(I.pose(m.path, f)); for (const p of m.pieces) box(p, M); }
    for (const q of extra) { v.set(...q).applyMatrix4(this.world.matrixWorld); out.push([v.x, v.y, v.z]); }
    return out;
  }
  fit(points, az, el, w, h, pad = 0.05) {
    const { ri, up, to } = this.basis(az, el), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (const p of points) [dot(p, ri), dot(p, up)].forEach((q, i) => { lo[i] = Math.min(lo[i], q); hi[i] = Math.max(hi[i], q); });
    const cx = (lo[0] + hi[0]) / 2, cy = (lo[1] + hi[1]) / 2, mid = points.reduce((a, p) => a + dot(p, to), 0) / points.length;
    return { az, el, at: [0, 1, 2].map(i => ri[i] * cx + up[i] * cy + to[i] * mid), px: Math.min(w * (1 - 2 * pad) / (hi[0] - lo[0]), h * (1 - 2 * pad) / (hi[1] - lo[1])), w, h };
  }
  look(q, span, cam, w, h) { const v = new root.THREE.Vector3(...q).applyMatrix4(this.world.matrixWorld); return { az: cam[0], el: cam[1], at: [v.x, v.y, v.z], px: Math.min(w, h) / span, w, h }; }
  // where a point of the cabinet lands in a view, in its pixels
  spot(q, view) { const v = new root.THREE.Vector3(...q).applyMatrix4(this.world.matrixWorld), { ri, up } = this.basis(view.az, view.el), e = [v.x - view.at[0], v.y - view.at[1], v.z - view.at[2]]; const d = b => e[0] * b[0] + e[1] * b[1] + e[2] * b[2]; return [view.w / 2 + d(ri) * view.px, view.h / 2 - d(up) * view.px]; }
  // draw into the canvas of this.renderer. dpr: canvas pixels for a pixel of the view; line: line width in view pixels; ss: samples each way
  draw(view, dpr, line = 1, ss = 2) {
    const T = root.THREE, r = this.renderer, W = Math.max(1, Math.round(view.w * dpr)), H = Math.max(1, Math.round(view.h * dpr)); while (ss > 1 && Math.max(W, H) * ss > this.maxSize) ss--;
    if (this.size !== W + 'x' + H) { r.setSize(W, H, false); this.size = W + 'x' + H; }
    if (!this.rt || this.rt.key !== `${W}x${H}x${ss}`) {
      if (this.rt) { this.rt.depthTexture.dispose(); this.rt.dispose(); }
      this.rt = new T.WebGLMultipleRenderTargets(W * ss, H * ss, 2); for (const t of this.rt.texture) { t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; }
      this.rt.depthTexture = new T.DepthTexture(W * ss, H * ss, T.UnsignedIntType); this.rt.key = `${W}x${H}x${ss}`;
    }
    const { to } = this.basis(view.az, view.el), R = 4000, c = this.cam, hw = view.w / view.px / 2, hh = view.h / view.px / 2;
    c.left = -hw; c.right = hw; c.top = hh; c.bottom = -hh; c.near = 0; c.far = 2 * R; c.position.set(...view.at.map((v, i) => v + to[i] * R)); c.lookAt(...view.at); c.updateProjectionMatrix();
    r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.clear(); r.render(this.scene, c);
    const u = this.postMat.uniforms, k = dpr * ss * line; u.tColor.value = this.rt.texture[0]; u.tInfo.value = this.rt.texture[1]; u.tDepth.value = this.rt.depthTexture; u.uTexel.value.set(1 / (W * ss), 1 / (H * ss)); u.uSS.value = ss; u.uRange.value = 2 * R; u.uMm.value = 1 / (view.px * dpr * ss); u.uSil.value = Math.max(1, 0.95 * k); u.uCrease.value = Math.max(0.75, 0.42 * k);
    r.setRenderTarget(null); r.render(this.quad, this.flat);
    return r.domElement;
  }
  still(view, dpr, line, ss) { const el = this.draw(view, dpr, line, ss), c = document.createElement('canvas'); c.width = el.width; c.height = el.height; c.getContext('2d').drawImage(el, 0, 0); return c; }
  // one piece on its own, for the list of parts
  thumb(piece, w, h, cam, dpr, line) { const s = { id: '', done: [], still: piece.all || [piece], move: [], show: 0, turned: '' }; this.load(s); return this.still(this.fit(this.corners(s), cam[0], cam[1], w, h, 0.04), dpr, line); }
  dispose() { for (const g of this.geo.values()) g.dispose(); for (const m of this.mats) m.mat.dispose(); if (this.rt) { this.rt.depthTexture.dispose(); this.rt.dispose(); } this.postMat.dispose(); this.renderer.dispose(); this.renderer.forceContextLoss && this.renderer.forceContextLoss(); }
}

// ---------------------------------------------------------------- arrows: [{ pts: points of the cabinet, thin }], from the ways of the movers
function arrows(step, kit) {
  const o = [], sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, f = 1) => a.map((v, i) => v + b[i] * f), len = a => Math.hypot(...a);
  const many = step.move.some(m => m.turn);
  for (const m of step.move) {
    const first = o.length, number = () => { if (m.n || many) for (let i = first; i < o.length; i++) o[i].n = m.n || (m.turn || 0) + 1; }; if (m.noArrow) continue; if (m.pts) { o.push({ pts: m.pts }); number(); o.push(...(m.more || [])); continue; }      // (drawn by hand: the points themselves)
    const box = ps => { const b = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]]; for (const p of ps) kit.mesh.get(p.mesh).box.forEach((q, j) => q.forEach((v, i) => { b[0][i] = Math.min(b[0][i], v + p.at[i]); b[1][i] = Math.max(b[1][i], v + p.at[i]); })); return b; };
    if (m.bent) {                                                // laid down, then pushed along: one arrow with a bend, just in front of the part
      const b = box(m.pieces), c = [(b[0][0] + b[1][0]) / 2, b[0][1] - 1, (b[0][2] + b[1][2]) / 2], a = m.path[0].t; const s = add(c, a);
      o.push({ pts: [add(s, sub(m.path[1].t, a), 0.22), add(c, m.path[1].t), add(c, m.path[2].t)] }); number(); continue;
    }
    if (m.corner) {                                              // put on beside its place, then pushed along: one arrow round the corner
      const b = box(m.pieces), c = b[0].map((v, i) => (v + b[1][i]) / 2), [p, q, r] = (m.away && m.path.length > 3 ? [m.path[0], ...m.path.slice(-2)] : m.path).map(x => add(c, x.t)), v = sub(r, q), L = len(v) || 1;
      if (m.away) { const u = sub(q, p), l = len(u) || 1, g = m.corner === true ? 34 : m.corner; o.push({ pts: [add(q, u, -Math.max(1, g / l)), q, add(q, v, 0.8)] }); number(); continue; }      // (backward: first along, then off)
      o.push({ pts: [add(p, sub(q, p), 0.2), q, add(q, v, Math.max(1, (m.corner === true ? 34 : m.corner) / L))] }); number(); continue;
    }
    const each = m.each ? m.pieces.map(p => [p]) : [m.pieces], f = m.show === undefined ? step.show : m.show;
    for (const ps of each) {
      const b = box(ps), c = b[0].map((v, i) => (v + b[1][i]) / 2);
      for (let i = 0; i < m.path.length - 1; i++) {
        const p = m.path[i], q = m.path[i + 1];
        if (p.r && (!q.r || q.r[3] !== p.r[3])) {              // turning: an arc, drawn along the way of the edge that swings furthest
          const e = [c[0] + (b[1][0] - b[0][0]) * 0.5 + 9, b[0][1], b[0][2]], pts = [];
          for (let s = 0; s <= 12; s++) { const a = p.r[3] * (1 - s / 12 * 0.92) * RAD, y = e[1] - p.c[1], z = e[2] - p.c[2]; pts.push([e[0], p.c[1] + y * Math.cos(a) - z * Math.sin(a), p.c[2] + y * Math.sin(a) + z * Math.cos(a)]); }
          o.push({ pts }); continue;
        }
        const from = m.path.length === 2 ? I.pose(m.path, f).t : p.t, v = sub(q.t, from), L = len(v); if (L < 0.5) continue;
        const d = v.map(x => x / L), ext = Math.abs((b[1][0] - b[0][0]) * d[0]) + Math.abs((b[1][1] - b[0][1]) * d[1]) + Math.abs((b[1][2] - b[0][2]) * d[2]), at = add(c, from);
        if (m.lead) { const s = add(m.lead, from); o.push({ pts: [add(s, d, L * 0.1), add(s, d, L * 0.86)] }); }      // from one place of the part
        else if (m.soft || m.away) { const s = add(at, d, ext / 2); o.push({ pts: [add(s, d, -L * 0.1), add(s, d, clamp(L * 0.5, 28, 80))] }); }      // pulled: it goes ahead of the part
        else if (m.behind || (ext > 1.15 * L && ext > 40)) { const s = add(at, d, -ext / 2), k = clamp(0.4 * L, 26, 70); o.push({ pts: [add(s, d, -k - 5), add(s, d, -5)] }); }              // long parts: pushed from behind
        else { const s = add(at, d, ext / 2); o.push({ pts: [add(s, d, L * 0.1), add(s, d, L * 0.86)] }); }
      }
    }
    number();
  }
  return [...o, ...(step.extra || [])];
}
// all arrows of a step in a view that stands at x, y; where some come first, they carry a small number
function allArrows(p, pic, step, v, x, y, w, alpha = 1) {
  for (const a of arrows(step, pic.kit)) {
    const pts = a.pts.map(q => { const s = pic.spot(q, v); return [x + s[0], y + s[1]]; }); arrow(p, pts, w, alpha); if (a.n) number(p, pts, w, a.n, alpha);
  }
}
// the number at the start of an arrow
function number(p, [q, r], w, n, alpha = 1) { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, c = [q[0] - (r[0] - q[0]) / l * w * 1.9, q[1] - (r[1] - q[1]) / l * w * 1.9]; p.circle(c[0], c[1], w * 1.95, { fill: INK, stroke: PAPER, lw: w * 0.4, alpha }); p.text(String(n), c[0], c[1] + w * 1.0, { size: w * 2.8, bold: true, align: 'center', color: PAPER }); }
function arrow(p, pts, w, alpha = 1) {
  const n = pts.length, h = w * 3.1, L = pts.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0); if (L < w * 2.2) return;
  const head = Math.min(h, L * 0.6), end = pts[n - 1]; let rest = head, i = n - 1; const cut = pts.slice();
  while (i > 0) { const a = cut[i - 1], b = cut[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > rest) { cut[i] = [b[0] + (a[0] - b[0]) * rest / l, b[1] + (a[1] - b[1]) * rest / l]; break; } rest -= l; cut.pop(); i--; }
  const nk = cut[cut.length - 1], dx = end[0] - nk[0], dy = end[1] - nk[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], v = [-u[1], u[0]], hw = head * 0.6, tip = [end, [nk[0] + v[0] * hw, nk[1] + v[1] * hw], [nk[0] - v[0] * hw, nk[1] - v[1] * hw]], shaft = [...cut.slice(0, -1), [nk[0] + u[0] * head * 0.15, nk[1] + u[1] * head * 0.15]];
  p.line(shaft, { stroke: PAPER, lw: w * 1.75, alpha }); p.poly(tip, { fill: PAPER, stroke: PAPER, lw: w * 0.75, alpha }); p.line(shaft, { stroke: INK, lw: w, alpha }); p.poly(tip, { fill: INK, alpha });
}

// ---------------------------------------------------------------- small signs, drawn in a square of side s at x, y. No letters and no words in any of them
const GREY = '#dfe2e6';
// a square of 100 by 100 to draw in
function grid(p, x, y, s) { const c = s / 100, T = l => l.map(q => [x + q[0] * c, y + q[1] * c]); return { line: (l, w, stroke = INK, cap) => p.line(T(l), { stroke, lw: w * c, cap }), poly: (l, fill, w) => p.poly(T(l), { fill, ...(w ? { stroke: INK, lw: w * c } : {}) }), rect: (a, b, w, h, fill, lw) => p.rect(x + a * c, y + b * c, w * c, h * c, { r: 3 * c, fill, ...(lw ? { stroke: INK, lw: lw * c } : {}) }), arrow: (l, w) => arrow(p, T(l), w * c) }; }
// a finger whose tip is at t; a: the way it points, in degrees
function finger(q, t, a) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD), T = l => l.map(([u, v]) => [t[0] + u * c - v * s, t[1] + u * s + v * c]), round = (u, r, k) => { const o = []; for (let b = -90; b <= 90; b += 15) o.push([u + Math.cos(b * RAD) * k, Math.sin(b * RAD) * r]); return o; }, o = [[-34, -13], ...round(-12, 13, 12), [-34, 13]]; q.poly(T(o), PAPER); q.line(T(o), 4.5); q.poly(T([[-17, -7], ...round(-10, 7, 6), [-17, 7]]), GREY, 2.5); }
function phone(q) { q.rect(20, 4, 60, 92, INK); q.rect(26, 14, 48, 70, PAPER); }
const SIGN = {
  over(p, x, y, s) {                    // turn it over: a plate, and an arrow round it
    const w = s * 0.055, c = [x + s / 2, y + s * 0.62], arc = []; for (let a = 200; a <= 335; a += 15) arc.push([c[0] + Math.cos(a * RAD) * s * 0.4, c[1] + Math.sin(a * RAD) * s * 0.46]);
    p.rect(x + s * 0.14, y + s * 0.62, s * 0.72, s * 0.13, { r: s * 0.03, fill: '#dfe2e6', stroke: INK, lw: w * 0.8 }); arrow(p, arc, w);
  },
  pad(p, x, y, s, open) {
    const w = s * 0.09, bw = s * 0.52, bh = s * 0.4, bx = x + (s - bw) / 2 - (open ? s * 0.1 : 0), by = y + s * 0.5, r = bw * 0.33, cx = bx + bw / 2 + (open ? 2 * r : 0), top = y + s * 0.3, pts = [];
    pts.push([cx - r, open ? by : by]); for (let a = 180; a <= 360; a += 15) pts.push([cx + Math.cos(a * RAD) * r, top + Math.sin(a * RAD) * r]); pts.push([cx + r, open ? by - s * 0.1 : by]);
    p.line(pts, { stroke: INK, lw: w }); p.rect(bx, by, bw, bh, { r: s * 0.05, fill: INK });
  },
  open(p, x, y, s) { SIGN.pad(p, x, y, s, true); }, closed(p, x, y, s) { SIGN.pad(p, x, y, s, false); },
  out(p, x, y, s) {                     // a drawer comes out
    const w = s * 0.055; p.rect(x + s * 0.08, y + s * 0.14, s * 0.84, s * 0.42, { r: s * 0.04, stroke: INK, lw: w }); p.rect(x + s * 0.17, y + s * 0.23, s * 0.66, s * 0.24, { r: s * 0.02, fill: '#dfe2e6', stroke: INK, lw: w * 0.7 }); arrow(p, [[x + s / 2, y + s * 0.5], [x + s / 2, y + s * 0.97]], w * 1.5);
  },
  apart(p, x, y, s) {                   // taking apart: two halves, each with an arrow away from the other
    const w = s * 0.055; for (const v of [-1, 1]) { const c = x + s / 2; p.rect(v < 0 ? c - s * 0.24 : c + s * 0.04, y + s * 0.14, s * 0.2, s * 0.42, { r: s * 0.03, fill: '#dfe2e6', stroke: INK, lw: w * 0.8 }); arrow(p, [[c + v * s * 0.06, y + s * 0.8], [c + v * s * 0.5, y + s * 0.8]], w * 1.3); }
  },
  // it rocks: a plate that stands crooked, and an arrow up and one down beside it
  rocks(p, x, y, s) { const q = grid(p, x, y, s), a = -9 * RAD, T = (u, v) => [50 + u * Math.cos(a) - v * Math.sin(a), 68 + u * Math.sin(a) + v * Math.cos(a)]; q.line([[6, 90], [94, 90]], 5.5); q.poly([T(-36, -8), T(36, -8), T(36, 14), T(27, 14), T(27, 3), T(-27, 3), T(-27, 14), T(-36, 14)], GREY, 4.5); q.arrow([[14, 48], [14, 14]], 6); q.arrow([[86, 10], [86, 44]], 6); },
  // it stands firmly: the same plate, level
  stands(p, x, y, s) { const q = grid(p, x, y, s); q.line([[6, 90], [94, 90]], 5.5); q.poly([[14, 62], [86, 62], [86, 87], [77, 87], [77, 73], [23, 73], [23, 87], [14, 87]], GREY, 4.5); right(p, x + s * 0.5, y + s * 0.3, s * 0.2); },
  // a thin plate goes between a foot and what stands on it
  shim(p, x, y, s) { const q = grid(p, x, y, s); q.poly([[16, 4], [72, 4], [72, 30], [52, 30], [52, 16], [36, 16], [36, 30], [16, 30]], GREY, 4.5); q.poly([[12, 46], [76, 46], [76, 56], [12, 56]], INK); q.poly([[38, 66], [50, 66], [50, 78], [72, 78], [72, 94], [16, 94], [16, 78], [38, 78]], GREY, 4.5); q.arrow([[90, 86], [90, 24]], 6); },
  // it snaps in: the barb of one part behind the shoulders of the other, and short rays round the joint
  click(p, x, y, s) {
    const q = grid(p, x, y, s); q.poly([[4, 30], [54, 30], [54, 43], [41, 43], [41, 36], [18, 36], [18, 68], [41, 68], [41, 61], [54, 61], [54, 74], [4, 74]], GREY, 4.5); q.poly([[22, 52], [37, 40], [37, 47], [60, 47], [60, 30], [96, 30], [96, 74], [60, 74], [60, 57], [37, 57], [37, 64]], INK);
    for (const v of [-1, 1]) for (const a of [-34, 0, 34]) { const c = [57, v < 0 ? 31 : 73], d = [Math.sin(a * RAD), v * Math.cos(a * RAD)]; q.line([[c[0] + d[0] * 9, c[1] + d[1] * 9], [c[0] + d[0] * 25, c[1] + d[1] * 25]], 5.5, INK, 'round'); }
  },
  // a handle that stands out comes down: seen from the side, and an arrow along its way
  fold(p, x, y, s) { const q = grid(p, x, y, s), arc = []; for (let a = 8; a <= 74; a += 6) arc.push([34 + Math.cos(a * RAD) * 54, 24 + Math.sin(a * RAD) * 54]); q.rect(8, 6, 15, 88, GREY, 4.5); q.line([[34, 24], [90, 24]], 10, '#aeb3bb', 'round'); q.line([[34, 24], [34, 84]], 11, INK, 'round'); q.line([[23, 24], [34, 24]], 8); q.arrow(arc, 6); },
  // a piece is bent until it breaks off
  snap(p, x, y, s) { const q = grid(p, x, y, s), arc = []; for (let a = -62; a <= 18; a += 8) arc.push([46 + Math.cos(a * RAD) * 47, 50 + Math.sin(a * RAD) * 47]); q.poly([[4, 34], [52, 34], [45, 42], [54, 49], [46, 58], [4, 58]], GREY, 4.5); q.poly([[61, 45], [90, 76], [74, 92], [45, 64], [56, 62], [53, 53]], INK); q.arrow(arc, 6); },
  // two fingers at once: from both sides, or down on both sides
  squeeze(p, x, y, s) { const q = grid(p, x, y, s); q.rect(37, 14, 26, 74, GREY, 4.5); finger(q, [35, 51], 0); finger(q, [65, 51], 180); },
  press(p, x, y, s) { const q = grid(p, x, y, s); q.rect(36, 26, 28, 66, GREY, 4.5); for (const X of [4, 64]) q.rect(X, 62, 32, 11, INK); finger(q, [18, 61], 90); finger(q, [82, 61], 90); },
  // a springy part that hangs down, and one that is level
  hangs(p, x, y, s) { const q = grid(p, x, y, s); q.rect(2, 26, 26, 13, GREY, 4.5); q.rect(76, 26, 22, 13, GREY, 4.5); q.poly([[28, 26], [74, 49], [69, 61], [28, 40]], INK); wrong(p, x + s * 0.34, y + s * 0.76, s * 0.19); },
  level(p, x, y, s) { const q = grid(p, x, y, s); q.rect(2, 26, 26, 13, GREY, 4.5); q.rect(76, 26, 22, 13, GREY, 4.5); q.poly([[28, 26], [72, 26], [72, 39], [28, 39]], INK); right(p, x + s * 0.5, y + s * 0.72, s * 0.19); },
  // the same springy part, pushed down
  drop(p, x, y, s) { const q = grid(p, x, y, s); q.rect(2, 26, 26, 13, GREY, 4.5); q.rect(76, 26, 22, 13, GREY, 4.5); q.poly([[28, 26], [74, 49], [69, 61], [28, 40]], INK); q.arrow([[58, 2], [58, 34]], 7); },
  // the two arms of a handle are spread apart
  spread(p, x, y, s) { const q = grid(p, x, y, s); q.line([[32, 18], [32, 82], [68, 82], [68, 18]], 11, INK, 'round'); q.arrow([[22, 24], [0, 24]], 7); q.arrow([[78, 24], [100, 24]], 7); },
  // tools, where a repair needs one: pliers that break a bar, a screwdriver that lifts a key out
  pliers(p, x, y, s) { const q = grid(p, x, y, s); for (const v of [-1, 1]) { const X = a => 50 + v * a; q.line([[X(-7), 8], [X(-15), 26], [X(0), 46], [X(20), 96]], 12, INK, 'round'); } q.rect(6, 12, 34, 11, GREY, 4); q.rect(60, 12, 34, 11, GREY, 4); },
  driver(p, x, y, s) { const q = grid(p, x, y, s); q.poly([[4, 62], [40, 62], [40, 74], [52, 74], [52, 94], [4, 94]], GREY, 4.5); q.line([[46, 68], [72, 38]], 7); q.line([[74, 36], [92, 15]], 19, INK, 'round'); q.arrow([[22, 52], [22, 16]], 7); },
  // a telephone that shows how it goes, and one that helps when a part is broken
  film(p, x, y, s) { const q = grid(p, x, y, s); phone(q); q.poly([[41, 34], [41, 62], [64, 48]], INK); },
  broke(p, x, y, s) { const q = grid(p, x, y, s); phone(q); q.poly([[32, 38], [48, 34], [44, 44], [51, 50], [46, 60], [32, 64]], GREY, 3.5); q.poly([[56, 31], [69, 28], [69, 54], [54, 58], [59, 48], [52, 42]], GREY, 3.5); },
  pair(p, x, y, s) { for (const i of [0, 1]) { const q = x + s * (0.06 + 0.45 * i); p.rect(q, y + s * 0.25, s * 0.43, s * 0.55, { r: s * 0.03, fill: '#dfe2e6', stroke: INK, lw: s * 0.05 }); for (const j of [1, 2]) p.line([[q, y + s * (0.25 + 0.183 * j)], [q + s * 0.43, y + s * (0.25 + 0.183 * j)]], { stroke: INK, lw: s * 0.035 }); } },
};
// no tools: a screwdriver and a hammer, crossed out
function noTools(p, x, y, s) {
  const c = s / 100, L = (pts, o) => p.line(pts.map(q => [x + q[0] * c, y + q[1] * c]), o), P = (pts, o) => p.poly(pts.map(q => [x + q[0] * c, y + q[1] * c]), o);
  P([[24, 16], [36, 16], [37, 44], [32, 49], [28, 49], [23, 44]], { fill: '#dfe2e6', stroke: INK, lw: 3 * c }); L([[30, 49], [30, 78]], { stroke: INK, lw: 4.5 * c }); P([[26, 76], [34, 76], [32, 86], [28, 86]], { fill: INK });
  L([[66, 34], [66, 86]], { stroke: INK, lw: 7 * c }); P([[50, 18], [76, 18], [86, 26], [86, 34], [50, 34]], { fill: '#dfe2e6', stroke: INK, lw: 3 * c });
  L([[10, 90], [92, 10]], { stroke: PAPER, lw: 11 * c }); L([[10, 90], [92, 10]], { stroke: '#c62828', lw: 6 * c });
}
// do this so many times: a loop with the number in it
function times(p, x, y, s, n) { const pts = []; for (let a = -50; a <= 235; a += 15) pts.push([x + s / 2 + Math.cos(-a * RAD) * s * 0.4, y + s / 2 + Math.sin(-a * RAD) * s * 0.4]); arrow(p, pts.reverse(), s * 0.06); p.text(`${n}×`, x + s / 2 + s * 0.02, y + s / 2 + s * 0.115, { size: s * 0.33, align: 'center', bold: true }); }

// ---------------------------------------------------------------- the layout of one step in w by h
// o: { text: smallest text, zoom: close-ups wanted }. Returns the places; nothing is drawn yet.
function layout(p, step, w, h, o) {
  const u = Math.min(w / 540, h / 385, 1.6), t = Math.max(o.text, 9.2 * u), anyMore = step.parts.some(q => q.more), m = Math.max(8, 10 * u), no = step.no ? Math.max(28, 44 * u) : 0, L = { u, t, m, w, h, no, cells: [] };
  const numW = step.no ? p.measure(String(step.no), no, true) + 14 * u : 0, signs = [...step.marks.map(k => [k])]; L.sign = Math.max(34, 46 * u);
  let right = w - m; L.signs = []; for (const [k] of signs.slice().reverse()) { right -= L.sign; L.signs.unshift({ k, x: right, y: m * 0.6 }); right -= 8 * u; }
  if (step.times) { right -= L.sign * 1.15; L.times = { x: right, y: m * 0.6, s: L.sign * 1.15 }; right -= 8 * u; }
  // the parts: thumbs with number and name, in as many rows as they need
  const wide = w > 1.85 * h && step.parts.length > 0, x0 = m + numW, room = wide ? w * 0.36 - x0 : right - x0, base = Math.max(46, 62 * u), n = step.parts.length, place = k => {
    const th = base * k, cells = [], under = 2.75 + tight + (anyMore ? 1.1 * (tight + 1) : 0); let x = x0, y = m, row = 0, rows = 1;
    for (const q of step.parts) { const name = tight ? split(q.name, tight + 1) : [q.name], more = q.more ? tight ? split(q.more, tight + 1) : [q.more] : [], nw = Math.max(...name.map(l => p.measure(l, t, true)), ...more.map(l => p.measure(l, t * 0.92, true))), cw = Math.max(th * 1.35, nw + 6, 52 * u) + 12 * u, ch = th + t * under; if (x + cw > x0 + room && x > x0) { x = row ? m : (w > h ? x0 : m); if (!row && w <= h) x = m; y += ch; rows++; row++; } cells.push({ q, name, more, x, y, w: cw - 12 * u, th, h: ch }); x += cw; }
    return { cells, rows, bottom: n ? y + th + t * under : 0 };
  };
  // (too high, or only very small: the names go in two or three lines, and more parts fit beside each other)
  const long = l => Math.max(...l.map(x => x.length)), split = (l, k) => { const W = l.split(' '); return k < 2 || W.length < 2 ? [l] : W.slice(1).map((_, i) => [W.slice(0, i + 1).join(' '), ...split(W.slice(i + 1).join(' '), k - 1)]).sort((a, b) => long(a) - long(b) || a.length - b.length)[0]; };
  const most = h * (wide ? 0.97 : w > h ? 0.36 : 0.3), shrink = () => { let f = 1, a = place(f); while (n && a.bottom > most && f > 0.55) a = place(f -= 0.08); return { ...a, f }; }; let tight = 0, a = shrink();
  if (n && (a.bottom > most * 1.15 || a.f < 0.7)) { const good = a => a.bottom > most * 1.15 ? -a.bottom : a.f - 0.13 * a.tight, all = [0, 1, 2].map(k => { tight = k; return { ...shrink(), tight: k }; }).sort((p, q) => good(q) - good(p)); a = all[0]; tight = a.tight; }
  L.cells = a.cells; L.head = Math.max(a.bottom, m + no, step.marks.length || step.times ? m + L.sign * 1.15 : 0) + 4 * u;
  const z = o.zoom ? step.zoom.length : 0; let main = { x: m, y: L.head, w: w - 2 * m, h: h - L.head - m * 0.6 };
  if (wide) { const x = Math.max(...L.cells.map(c => c.x + c.w)) + 16 * u; main = { x, y: m, w: (step.marks.length || step.times ? right : w - m) - x, h: h - 1.6 * m }; }      // a low, wide screen: the parts stand to the left of the picture
  // what tells that the step is done stands under the picture, as a row of signs (until, in instructions.js)
  const signs2 = () => { if (!(step.until || []).length) return;
    const size = t * 1.75; let S = Math.max(38, 50 * u); const row = S => { let x = 0; const l = step.until.map((q, i) => { const [k, n] = [].concat(q), arrow = i > 0 && k !== 'level' ? S * 0.85 : i ? S * 0.25 : 0, tw = n ? p.measure(`${n}×`, size, true) + S * 0.12 : 0, o = { k, n, arrow, from: x, x: x + arrow + tw, tx: x + arrow }; x = o.x + S; return o; }); return { l, w: x }; };
    let r = row(S); if (r.w > main.w) { S *= main.w / r.w; r = row(S); } const high = S + 8 * u; L.until = { ...r, S, size, x: main.x + (main.w - r.w) / 2, y: main.y + main.h - S }; main = { ...main, h: main.h - high };
  };
  L.zooms = [];
  if (z) {
    if (main.w > main.h * 1.05) {      // (beside the picture, as high as there is room; the signs stand under the picture alone)
      const s = Math.min(main.w * 0.32, (main.h - 6 * u * (z - 1)) / z, main.h * 0.72); main.w -= s + 8 * u; for (let i = 0; i < z; i++) L.zooms.push({ x: main.x + main.w + 8 * u, y: main.y + (main.h - z * s - (z - 1) * 6 * u) / 2 + i * (s + 6 * u), s }); signs2(); }
    else { signs2(); const s = Math.min(main.h * 0.3, (main.w - 8 * u * (z - 1)) / z, main.w * 0.5); main.h -= s + 6 * u; for (let i = 0; i < z; i++) L.zooms.push({ x: main.x + (main.w - z * s - (z - 1) * 8 * u) / 2 + i * (s + 8 * u), y: main.y + main.h + 6 * u, s }); }
  } else signs2();
  if (step.frame && main.h > main.w * 0.95) { const f = main.w * 0.95; main = { ...main, y: main.y + (main.h - f) * 0.35, h: f }; }
  L.main = main; return L;
}
// everything of a step but its big picture
function furniture(p, pic, step, L, x, y, dpr, stamps) {
  const { u, t } = L;
  if (step.no) p.text(String(step.no), x + L.m, y + L.m + L.no * 0.76, { size: L.no, bold: true });
  if (L.times) times(p, x + L.times.x, y + L.times.y, L.times.s, step.times);
  if (L.until) { const { S, size, l } = L.until, X = x + L.until.x, Y = y + L.until.y; for (const q of l) {
    if (q.arrow > S * 0.5) arrow(p, [[X + q.from + S * 0.14, Y + S * 0.5], [X + q.from + q.arrow - S * 0.14, Y + S * 0.5]], S * 0.075);
    if (q.n) p.text(`${q.n}×`, X + q.tx, Y + S * 0.5 + size * 0.36, { size, bold: true }); SIGN[q.k](p, X + q.x, Y, S);
  } }
  for (const s of L.signs) SIGN[s.k](p, x + s.x, y + s.y, L.sign);
  for (const c of L.cells) {
    const im = stamps(c.q, c.w, c.th, step); p.image(im, x + c.x, y + c.y, c.w, c.th);
    p.text(`${c.q.n}×`, x + c.x + c.w / 2, y + c.y + c.th + t * 1.25, { size: t * 1.3, bold: true, align: 'center' }); c.name.forEach((l, i) => p.text(l, x + c.x + c.w / 2, y + c.y + c.th + t * (2.4 + i), { size: t, bold: true, align: 'center' })); c.more.forEach((l, i) => p.text(l, x + c.x + c.w / 2, y + c.y + c.th + t * (2.45 + c.name.length + i * 1.1), { size: t * 0.92, align: 'center' }));
  }
}
function zooms(p, pic, step, L, x, y, dpr, line, atTime) {
  L.zooms.forEach((z, i) => {
    const q = step.zoom[i], own = q.step ? { done: [], still: [], move: [], show: 0, turned: step.turned, ...q.step } : step; if (own !== pic.step) pic.load(own);      // (step: another picture than that of the step, such as the wrong way)
    const v = pic.look(q.at, q.span, q.cam, z.s, z.s); pic.set(own, q.t === undefined ? atTime : q.t); for (const m of pic.movers) m.g.visible = !q.hide;      // (hide: without what moves)
    const c = pic.still(v, dpr, line), g = c.getContext('2d'); g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.arc(c.width / 2, c.height / 2, c.width / 2 - 1, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-over'; g.fillStyle = PAPER; g.fillRect(0, 0, c.width, c.height);
    p.image(c, x + z.x, y + z.y, z.s, z.s); p.circle(x + z.x + z.s / 2, y + z.y + z.s / 2, z.s / 2 - 0.6, { stroke: INK, lw: Math.max(1.2, 1.6 * L.u) }); for (const m of pic.movers) m.g.visible = true;
    if (q.arrow) { const pts = (q.arrow.pts || [q.arrow.from, q.arrow.to]).map(a => { const s = pic.spot(a, v); return [x + z.x + s[0], y + z.y + s[1]]; }), k = Math.max(3, 4.6 * L.u), edge = x + L.w - 4 - (q.arrow.n ? k * 2 : 0); if (pts[0][0] > edge && pts[1][0] < edge) { const f = (edge - pts[1][0]) / (pts[0][0] - pts[1][0]); pts[0] = [edge, pts[1][1] + (pts[0][1] - pts[1][1]) * f]; } arrow(p, pts, k);      // (it begins outside of the circle, but not outside of the page)
      if (q.arrow.n) number(p, pts, k, q.arrow.n); }
    if (q.size) {                         // how far something stands out: a line between two marks, and the measure
      const [a, b] = [q.size.from, q.size.to].map(e => { const s = pic.spot(e, v); return [x + z.x + s[0], y + z.y + s[1]]; }), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], sg = n[1] < 0 ? -1 : 1, g = z.s * 0.05, c = [(a[0] + b[0]) / 2 + n[0] * sg * z.s * 0.1, (a[1] + b[1]) / 2 + n[1] * sg * z.s * 0.1], f = z.s * 0.095, lw = Math.max(1.4, z.s * 0.014);
      for (const [k, col] of [[2.6, PAPER], [1, INK]]) { p.line([a, b], { stroke: col, lw: lw * k }); for (const e of [a, b]) p.line([[e[0] - n[0] * g, e[1] - n[1] * g], [e[0] + n[0] * g, e[1] + n[1] * g]], { stroke: col, lw: lw * k }); }
      const tw = p.measure(q.size.text, f, true); p.rect(c[0] - tw / 2 - f * 0.25, c[1] - f * 0.55, tw + f * 0.5, f * 1.25, { r: f * 0.25, fill: PAPER }); p.text(q.size.text, c[0], c[1] + f * 0.42, { size: f, bold: true, align: 'center' });
    }
    if (q.ok || q.bad) (q.ok ? right : wrong)(p, x + z.x + z.s * 0.84, y + z.y + z.s * 0.84, Math.max(9, z.s * 0.115));
  });
  if (pic.step !== step) pic.load(step);
}
// so it is wrong: a cross
function wrong(p, x, y, r) { const k = r * 0.38; p.circle(x, y, r, { fill: '#c62828', stroke: PAPER, lw: r * 0.2 }); for (const v of [-1, 1]) p.line([[x - k, y - k * v], [x + k, y + k * v]], { stroke: PAPER, lw: r * 0.28, cap: 'round' }); }
// so it is right: a tick, black and white on paper too
function right(p, x, y, r) { p.circle(x, y, r, { fill: '#1f7a45', stroke: PAPER, lw: r * 0.2 }); p.line([[x - r * 0.45, y + r * 0.04], [x - r * 0.1, y + r * 0.4], [x + r * 0.5, y - r * 0.36]], { stroke: PAPER, lw: r * 0.26, cap: 'round' }); }
function view(pic, step, w, h) {
  const A = arrows(step, pic.kit); if (step.frame) return { ...pic.look(step.frame.at, step.frame.span * Math.max(1, Math.min(w, h) / w), step.frame.cam, w, h), px: Math.min(w / step.frame.span, h / (step.frame.span * 0.62)) };
  const see = l => pic.fit(pic.corners(step, l), step.cam[0], step.cam[1], w, h), all = A, v = see(all.flatMap(a => a.pts));
  // (the number stands before the start of its arrow: that has to be in the picture too)
  return !all.some(a => a.n) ? v : see(all.flatMap(a => { if (!a.n) return a.pts; const [q, r] = a.pts, l = Math.hypot(...q.map((x, i) => x - r[i])) || 1, k = Math.min(w, h) * 0.085 / v.px / l; return [...a.pts, q.map((x, i) => x + (x - r[i]) * k)]; }));
}
// a whole step, still, as on paper
function card(p, pic, step, x, y, w, h, o) {
  const L = layout(p, step, w, h, o); furniture(p, pic, step, L, x, y, o.dpr, o.stamps); pic.load(step);
  const v = view(pic, step, L.main.w, L.main.h), im = pic.still(v, o.dpr, o.line); p.image(im, x + L.main.x, y + L.main.y, L.main.w, L.main.h); if (step.frame) p.rect(x + L.main.x, y + L.main.y, L.main.w, L.main.h, { r: 6, stroke: INK, lw: Math.max(1.2, 1.6 * L.u) });
  allArrows(p, pic, step, v, x + L.main.x, y + L.main.y, Math.max(3.4, 5.4 * L.u));
  zooms(p, pic, step, L, x, y, o.dpr, o.line, null);
}
// small pictures of parts, each made once for a size
function stamper(pic, dpr, line) { const have = new Map(); return (q, w, h, step) => { const cam = /^(slider|label|handle|lock_bar|pin)/.test(q.show.mesh) ? (/^slider_left/.test(q.show.mesh) ? [64, 24] : /^slider/.test(q.show.mesh) ? [-64, 24] : [22, 30]) : [32, 28], k = [q.show.mesh, q.show.paint, JSON.stringify(q.show.own || ''), Math.round(w), Math.round(h)].join(); if (!have.has(k)) have.set(k, pic.thumb(q.show, w, h, cam, dpr, line * (q.show.mesh === "lock_portal" ? 0.25 : /^(lock|pin|handle|foot|key|plug|tall)/.test(q.show.mesh) ? 0.55 : 0.75))); return have.get(k); }; }

// ---------------------------------------------------------------- the painter for a 2D canvas (g is scaled so that a unit is a CSS pixel)
const FONT = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif';
function canvasPainter(g) {
  const on = (o, f) => { g.save(); if (o.alpha !== undefined) g.globalAlpha = o.alpha; f(); if (o.fill) { g.fillStyle = o.fill; g.fill(); } if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.lw || 1; g.lineJoin = 'round'; g.lineCap = o.cap || 'butt'; g.stroke(); } g.restore(); }, path = pts => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); };
  const font = (s, b) => `${b ? 700 : 400} ${s}px ${FONT}`;
  return { rect: (x, y, w, h, o) => on(o, () => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, o.r || 0) : g.rect(x, y, w, h); }), line: (pts, o) => on(o, () => path(pts)), poly: (pts, o) => on(o, () => { path(pts); g.closePath(); }), circle: (x, y, r, o) => on(o, () => { g.beginPath(); g.arc(x, y, r, 0, 7); }),
    image: (c, x, y, w, h) => g.drawImage(c, x, y, w, h), measure: (t, s, b) => { g.font = font(s, b); return g.measureText(t).width; },
    text: (t, x, y, o) => { g.font = font(o.size, o.bold); g.fillStyle = o.color || INK; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic'; g.fillText(t, x, y); } };
}
root.InstructionsDraw = { Pictures, layout, furniture, zooms, view, arrows, arrow, allArrows, card, stamper, canvasPainter, noTools, SIGN, right, wrong, INK, PAPER, FONT };
})(window);
