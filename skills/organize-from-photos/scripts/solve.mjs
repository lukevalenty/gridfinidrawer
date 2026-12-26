// Where was the camera? From the markers in all pictures of one floor: the place of every marker, the place and lens of every camera, solved together (a bundle adjustment).
// Floor: mm, x to the right and y down as seen from above. z points into the floor, so a point `up` mm above it has z = -up.
// Lens: focal length in pixels, and two numbers for the bend (k1, k2); pictures of one size and focal length share them.
// Pictures from a video: the phone cuts each one a little differently out of what the camera saw, to calm the shaking. So there the middle of the lens may lie a bit beside the middle of the picture (cx, cy)
import { mapping } from './measure.mjs';
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a), unit = a => { const l = len(a); return a.map(v => v / l); };
const spin = ([x, y, z]) => { const t = Math.hypot(x, y, z); if (t < 1e-12) return [1, -z, y, z, 1, -x, -y, x, 1]; const c = Math.cos(t), s = Math.sin(t) / t, k = (1 - c) / t / t; return [c + k * x * x, k * x * y - s * z, k * x * z + s * y, k * x * y + s * z, c + k * y * y, k * y * z - s * x, k * x * z - s * y, k * y * z + s * x, c + k * z * z]; };
const times = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]; return o; };

// floor point -> picture
export function project(cam, x, y, up = 0) {
  const { R, t, lens: L } = cam, z = -up, X = R[0] * x + R[1] * y + R[2] * z + t[0], Y = R[3] * x + R[4] * y + R[5] * z + t[1], Z = R[6] * x + R[7] * y + R[8] * z + t[2]; if (Z < 1) return null;
  const a = X / Z, b = Y / Z, r = a * a + b * b, m = 1 + L.k1 * r + L.k2 * r * r; if (1 + 3 * L.k1 * r + 5 * L.k2 * r * r < 0.3 || r > 6) return null; return [cam.w / 2 + (cam.cx || 0) + L.f * a * m, cam.h / 2 + (cam.cy || 0) + L.f * b * m];      // (far outside the picture the lens formula turns back)
}
// picture -> floor (or the level `up` mm above it)
export function ground(cam, [u, v], up = 0) {
  const { R, t, lens: L } = cam, d = [(u - cam.w / 2 - (cam.cx || 0)) / L.f, (v - cam.h / 2 - (cam.cy || 0)) / L.f]; let a = d[0], b = d[1]; for (let i = 0; i < 12; i++) { const r = a * a + b * b, m = 1 + L.k1 * r + L.k2 * r * r; a = d[0] / m; b = d[1] / m; }
  const D = [R[0] * a + R[3] * b + R[6], R[1] * a + R[4] * b + R[7], R[2] * a + R[5] * b + R[8]], C = eye(cam); if (D[2] < 1e-3) return null; const s = (-up - C[2]) / D[2]; return s > 0 ? [C[0] + s * D[0], C[1] + s * D[1]] : null;
}
export const eye = ({ R, t }) => [0, 1, 2].map(i => -(R[i] * t[0] + R[3 + i] * t[1] + R[6 + i] * t[2]));      // the camera; eye[2] is negative: above the floor
export const cornersOf = (m, side) => { const c = Math.cos(m.a), s = Math.sin(m.a), h = side / 2; return [[-h, -h], [h, -h], [h, h], [-h, h]].map(([x, y]) => [m.x + c * x - s * y, m.y + s * x + c * y]); };

function pose(from, to, w, h, f) {      // floor points and where they are in the picture (4 or more) -> camera
  const H = mapping(from, to.map(([u, v]) => [(u - w / 2) / f, (v - h / 2) / f])); if (!H) return null; const s0 = H[6] * from[0][0] + H[7] * from[0][1] + H[8] < 0 ? -1 : 1;
  let a = [H[0], H[3], H[6]], b = [H[1], H[4], H[7]]; const k = s0 * 2 / (len(a) + len(b)); a = a.map(v => v * k); b = b.map(v => v * k); const t = [H[2] * k, H[5] * k, H[8] * k];
  const r3 = unit(cross(a, b)), m = unit(a.map((v, i) => v / len(a) + b[i] / len(b))), n = unit(cross(r3, m)), q = Math.SQRT1_2, r1 = m.map((v, i) => q * (v - n[i])), r2 = m.map((v, i) => q * (v + n[i])); return { R: [r1[0], r2[0], r3[0], r1[1], r2[1], r3[1], r1[2], r2[2], r3[2]], t };
}
function linear(A, b, n) {      // A symmetric, positive: Cholesky
  for (let j = 0; j < n; j++) { let d = A[j * n + j]; for (let k = 0; k < j; k++) d -= A[j * n + k] ** 2; if (!(d > 0)) return null; d = Math.sqrt(d); A[j * n + j] = d; for (let i = j + 1; i < n; i++) { let s = A[i * n + j]; const I = i * n, J = j * n; for (let k = 0; k < j; k++) s -= A[I + k] * A[J + k]; A[I + j] = s / d; } }
  const x = Float64Array.from(b); for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) x[i] -= A[i * n + k] * x[k]; x[i] /= A[i * n + i]; } for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) x[i] -= A[k * n + i] * x[k]; x[i] /= A[i * n + i]; } return x;
}
// all together. S: { cams: {id: {R, t, lens, w, h}}, marks: {id: {x, y, a}} }, seen: [{ cam, id, q }]
function adjust(S, seen, side, rounds = 12, loss = 1.2) {
  const cams = Object.keys(S.cams), marks = Object.keys(S.marks), lenses = [...new Set(cams.map(c => S.cams[c].lens))], ci = new Map(cams.map((c, i) => [c, 8 * i])), mi = new Map(marks.map((m, i) => [+m, 8 * cams.length + 3 * i])), li = new Map(lenses.map((l, i) => [l, 8 * cams.length + 3 * marks.length + 3 * i])), n = 8 * cams.length + 3 * marks.length + 3 * lenses.length, use = seen.filter(s => ci.has(s.cam) && mi.has(s.id));
  const moved = (cam, L, d) => ({ ...cam, lens: L, R: times(spin(d), cam.R), t: cam.t.map((v, i) => v + d[3 + i]), cx: (cam.cx || 0) + (d[6] || 0), cy: (cam.cy || 0) + (d[7] || 0) }), beside = c => c.lens.clip ? 0.012 * Math.max(c.w, c.h) : 1e-3, res = (cam, m, s) => { const P = cornersOf(m, side(s.id)), o = new Float64Array(8); for (let i = 0; i < 4; i++) { const p = project(cam, ...P[i]); if (!p) return null; o[2 * i] = p[0] - s.q[i][0]; o[2 * i + 1] = p[1] - s.q[i][1]; } return o; };
  const cost = T => { let c = 0; for (const s of use) { const r = res(T.cams[s.cam], T.marks[s.id], s); if (!r) return 1e18; for (let i = 0; i < 4; i++) { const e = Math.hypot(r[2 * i], r[2 * i + 1]) / loss; c += e < 1 ? e * e : 2 * e - 1; } } for (const c0 of cams) { const L = T.cams[c0].lens; c += ((Math.log(L.f / L.f0) / L.soft) ** 2 + (L.k1 / 0.12) ** 2 + (L.k2 / 0.12) ** 2) / cams.length + ((T.cams[c0].cx || 0) ** 2 + (T.cams[c0].cy || 0) ** 2) / beside(T.cams[c0]) ** 2; } return c; };
  let lam = 1e-3, now = cost(S); const D = [1e-5, 1e-5, 1e-5, 0.05, 0.05, 0.05, 0.05, 0.05];
  for (let it = 0; it < rounds; it++) {
    const A = new Float64Array(n * n), b = new Float64Array(n);
    for (const s of use) {
      const cam = S.cams[s.cam], m = S.marks[s.id], L = cam.lens, r = res(cam, m, s); if (!r) continue; const J = [], at = [ci.get(s.cam), mi.get(s.id), li.get(L)], idx = [];
      for (let k = 0; k < 8; k++) { const d = [0, 0, 0, 0, 0, 0, 0, 0]; d[k] = D[k]; const q = res(moved(cam, L, d), m, s); J.push(q.map((v, i) => (v - r[i]) / D[k])); idx.push(at[0] + k); }
      for (const [k, e] of [['x', 0.05], ['y', 0.05], ['a', 1e-4]]) { const q = res(cam, { ...m, [k]: m[k] + e }, s); J.push(q.map((v, i) => (v - r[i]) / e)); idx.push(at[1] + 'xya'.indexOf(k)); }
      for (const [k, e] of [['f', L.f * 1e-4], ['k1', 1e-4], ['k2', 1e-4]]) { const q = res({ ...cam, lens: { ...L, [k]: L[k] + e } }, m, s); J.push(q.map((v, i) => (v - r[i]) / e * (k === 'f' ? L.f : 1))); idx.push(at[2] + ['f', 'k1', 'k2'].indexOf(k)); }      // f as its logarithm
      const w = [0, 1, 2, 3].map(i => { const e = Math.hypot(r[2 * i], r[2 * i + 1]) / loss; return (e < 1 ? 1 : 1 / e) / loss / loss; });
      for (let i = 0; i < 14; i++) { let g = 0; for (let k = 0; k < 8; k++) g += w[k >> 1] * J[i][k] * r[k]; b[idx[i]] -= g; for (let j = 0; j <= i; j++) { let h = 0; for (let k = 0; k < 8; k++) h += w[k >> 1] * J[i][k] * J[j][k]; const [p, q] = idx[i] > idx[j] ? [idx[i], idx[j]] : [idx[j], idx[i]]; A[p * n + q] += h; } }
    }
    for (const c of cams) { const o = ci.get(c) + 6, q = S.cams[c], w = 1 / beside(q) ** 2; A[o * n + o] += w; A[(o + 1) * n + o + 1] += w; b[o] -= w * (q.cx || 0); b[o + 1] -= w * (q.cy || 0); }
    for (const L of lenses) { const o = li.get(L); A[o * n + o] += 1 / L.soft ** 2; b[o] -= Math.log(L.f / L.f0) / L.soft ** 2; for (const [i, k] of [[1, 'k1'], [2, 'k2']]) { A[(o + i) * n + o + i] += 1 / 0.0144; b[o + i] -= L[k] / 0.0144; } }
    const g0 = mi.get(+S.first); for (let k = 0; k < 3; k++) A[(g0 + k) * n + g0 + k] += 1e9;      // the first marker stays where it is
    let done = false;
    for (let t = 0; t < 8; t++) {
      const B = Float64Array.from(A); for (let i = 0; i < n; i++) B[i * n + i] += lam * (A[i * n + i] + 1e-6); const x = linear(B, b, n); if (!x) { lam *= 10; continue; }
      const nl = new Map(lenses.map(L => { const o = li.get(L); return [L, { ...L, f: L.f * Math.exp(Math.max(-0.3, Math.min(0.3, x[o]))), k1: L.k1 + x[o + 1], k2: L.k2 + x[o + 2] }]; })), T = { ...S, cams: Object.fromEntries(cams.map(c => [c, moved(S.cams[c], nl.get(S.cams[c].lens), [...x.subarray(ci.get(c), ci.get(c) + 8)])])), marks: Object.fromEntries(marks.map(m => { const o = mi.get(+m), q = S.marks[m]; return [m, { x: q.x + x[o], y: q.y + x[o + 1], a: q.a + x[o + 2] }]; })) }, c = cost(T);
      if (c < now) { done = now - c < 1e-4 * now; S = T; now = c; lam = Math.max(1e-7, lam / 5); break; } lam *= 6; if (t === 7) done = true;
    } if (done) break;
    const nw = [...new Set(cams.map(c => S.cams[c].lens))]; nw.forEach((L, i) => { li.set(L, 8 * cams.length + 3 * marks.length + 3 * i); lenses[i] = L; });
  }
  return S;
}
// one more picture on a map that is known already
export function locate(marks, p, lens, side) {
  const K = p.marks.filter(m => !m.twice && marks[m.id]); if (!K.length) return null; const from = K.flatMap(m => cornersOf(marks[m.id], side(m.id))), to = K.flatMap(m => m.q), q = pose(from, to, p.w, p.h, lens.f); if (!q) return null; const cam = { ...q, w: p.w, h: p.h, lens, cx: 0, cy: 0 }; return -eye(cam)[2] > 50 ? cam : null;
}
const wrong = (S, s, side) => { const P = cornersOf(S.marks[s.id], side(s.id)); return Math.max(...P.map((p, i) => { const q = project(S.cams[s.cam], ...p); return q ? Math.hypot(q[0] - s.q[i][0], q[1] - s.q[i][1]) : 1e3; })); };

// photos: [{ id, w, h, f35, clip, marks: [{ id, q }] }]; side(id): mm. -> floors: [{ cams, marks, first, error, dropped }], lost: photos without a place
export function solve(photos, side, old) {
  const seen = photos.flatMap(p => p.marks.filter(m => !m.twice).map(m => ({ cam: p.id, id: m.id, q: m.q, size: m.side }))), by = Object.fromEntries(photos.map(p => [p.id, p])), lens = new Map(), lensOf = p => { const k = [p.clip || '', Math.min(p.w, p.h), Math.max(p.w, p.h), p.f35 || 0].join(); if (!lens.has(k)) { const f = (p.f35 || 27) / 43.27 * Math.hypot(p.w, p.h); lens.set(k, { f, f0: f, k1: 0, k2: 0, clip: !!p.clip, soft: p.f35 && !p.clip ? 0.04 : 0.35 }); } return lens.get(k); };
  const left = new Set(photos.filter(p => p.marks.length).map(p => p.id)), floors = [], dropped = [];
  while (left.size) {
    // begin with the photo that shows most, and in it with the biggest marker
    const start = [...left].sort((a, b) => by[b].marks.length - by[a].marks.length || a.localeCompare(b))[0], p0 = by[start], m0 = [...p0.marks].filter(m => !m.twice).sort((a, b) => b.side - a.side)[0]; if (!m0) { left.delete(start); continue; }
    let S = { cams: {}, marks: { [m0.id]: { x: 0, y: 0, a: 0 } }, first: m0.id }; const add = id => {
      const p = by[id], L = Object.values(S.cams).find(c => c.key === lensOf(p))?.lens || lensOf(p), K = p.marks.filter(m => !m.twice && S.marks[m.id]), from = K.flatMap(m => cornersOf(S.marks[m.id], side(m.id))), to = K.flatMap(m => m.q); let best = null;
      const tries = Object.values(S.cams).some(c => c.key === lensOf(p)) || L.soft < 0.1 ? [1] : [0.8, 0.9, 1, 1.12, 1.25, 1.45, 1.7]; for (const k of tries) { const l = { ...L, f: L.f * k }, q = pose(from, to, p.w, p.h, l.f); if (!q) continue; const c = { ...q, w: p.w, h: p.h, lens: k === 1 ? L : l, key: lensOf(p) }, e = K.reduce((s, m) => s + cornersOf(S.marks[m.id], side(m.id)).reduce((a, P, i) => { const z = project(c, ...P); return a + (z ? Math.hypot(z[0] - m.q[i][0], z[1] - m.q[i][1]) : 1e3); }, 0), 0); if (!best || e < best.e) best = { c, e }; }
      if (!best || -eye(best.c)[2] < 0) return false; S = { ...S, cams: { ...S.cams, [id]: best.c }, marks: { ...S.marks } }; left.delete(id);
      for (const m of p.marks) if (!m.twice && !S.marks[m.id]) { const q = m.q.map(v => ground(best.c, v)); if (q.some(v => !v)) continue; const c = [0, 1].map(i => q.reduce((s, v) => s + v[i], 0) / 4); S.marks[m.id] = { x: c[0], y: c[1], a: Math.atan2(q[1][1] - q[0][1] + q[2][1] - q[3][1], q[1][0] - q[0][0] + q[2][0] - q[3][0]) }; } return true; };
    if (!add(start)) { left.delete(start); continue; } S = adjust(S, seen, side, 25, 3);
    for (;;) { const next = [...left].map(id => [id, by[id].marks.filter(m => !m.twice && S.marks[m.id]).reduce((s, m) => s + Math.min(m.side, 150), 0)]).filter(q => q[1] > 0).sort((a, b) => b[1] - a[1])[0]; if (!next) break; if (!add(next[0])) { left.delete(next[0]); continue; } S = adjust(S, seen, side, 6, 3); }
    S = adjust(S, seen, side, 40);
    // a marker that does not fit was moved, or two have one number: without it in that photo
    for (let r = 0; r < 12; r++) { const L = seen.filter(s => S.cams[s.cam] && S.marks[s.id] && !s.off).map(s => [wrong(S, s, side), s]).sort((a, b) => b[0] - a[0]), mid = L[L.length >> 1][0]; if (!L.length || L[0][0] < Math.max(4, 6 * mid)) break; L[0][1].off = true; dropped.push({ photo: L[0][1].cam, id: L[0][1].id, by: Math.round(L[0][0]) }); const on = seen.filter(s => !s.off); for (const m of Object.keys(S.marks)) if (!on.some(s => s.id === +m && S.cams[s.cam]) && +m !== S.first) { S.marks = { ...S.marks }; delete S.marks[m]; } S = adjust(S, on, side, 15); }
    const on = seen.filter(s => !s.off && S.cams[s.cam] && S.marks[s.id]), e = on.map(s => wrong(S, s, side)).sort((a, b) => a - b); for (const c of Object.keys(S.cams)) S.cams[c].n = on.filter(s => s.cam === c).length; floors.push(turned(S, side, old, e));
  }
  return { floors: floors.sort((a, b) => Object.keys(b.cams).length - Object.keys(a.cams).length), lost: photos.filter(p => !floors.some(f => f.cams[p.id])).map(p => p.id), dropped };
}
// The map gets its place: as the last time, if markers are known; else the long side of the marker field lies across and the left top corner is 0 0
function turned(S, side, old, e) {
  const ids = Object.keys(S.marks), P = ids.map(i => [S.marks[i].x, S.marks[i].y]); let a = 0, d = [0, 0]; const known = old ? ids.filter(i => old[i]) : [];
  if (known.length) { const A = known.flatMap(i => cornersOf(S.marks[i], side(+i))), B = known.flatMap(i => cornersOf(old[i], side(+i))), ma = [0, 1].map(k => A.reduce((s, p) => s + p[k], 0) / A.length), mb = [0, 1].map(k => B.reduce((s, p) => s + p[k], 0) / B.length); let c = 0, s = 0; A.forEach((p, i) => { const [x, y, u, v] = [p[0] - ma[0], p[1] - ma[1], B[i][0] - mb[0], B[i][1] - mb[1]]; c += x * u + y * v; s += x * v - y * u; }); a = Math.atan2(s, c); d = [mb[0] - Math.cos(a) * ma[0] + Math.sin(a) * ma[1], mb[1] - Math.sin(a) * ma[0] - Math.cos(a) * ma[1]]; }
  else {
    let best = null; for (let k = 0; k < 180; k++) { const t = k * Math.PI / 180, q = P.map(([x, y]) => [Math.cos(t) * x - Math.sin(t) * y, Math.sin(t) * x + Math.cos(t) * y]), X = q.map(v => v[0]), Y = q.map(v => v[1]), w = Math.max(...X) - Math.min(...X), h = Math.max(...Y) - Math.min(...Y); if (w >= h - 1e-6 && (!best || (w + 100) * (h + 100) < best.k)) best = { k: (w + 100) * (h + 100), t }; }
    a = best ? best.t : 0; const up = Object.values(S.cams).map(c => c.R).reduce((s, R) => s + Math.cos(Math.atan2(R[3], R[0]) - a), 0); if (up < 0) a += Math.PI; const q = P.map(([x, y]) => [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y]); d = [-Math.min(...q.map(v => v[0])), -Math.min(...q.map(v => v[1]))];
  }
  const c = Math.cos(a), s = Math.sin(a), T = [c, s, 0, -s, c, 0, 0, 0, 1];
  const marks = Object.fromEntries(ids.map(i => { const m = S.marks[i]; return [i, { x: c * m.x - s * m.y + d[0], y: s * m.x + c * m.y + d[1], a: m.a + a }]; })), cams = Object.fromEntries(Object.entries(S.cams).map(([k, m]) => { const R = times(m.R, T); return [k, { w: m.w, h: m.h, n: m.n, lens: m.lens, cx: m.cx || 0, cy: m.cy || 0, R, t: m.t.map((v, i) => v - R[3 * i] * d[0] - R[3 * i + 1] * d[1]) }]; }));
  return { cams, marks, error: e.length ? e[e.length >> 1] : 0, worst: e.length ? e[e.length * 0.95 | 0] : 0 };
}
