// Measures a drawer from photos of the cards in its corners (measure_sheets.js). Everything is computed here, in the browser or in node: no picture leaves the device. Loaded only when somebody measures.
//   MeasurePhoto.measure([{ w, h, d: RGB or RGBA bytes, n: 3 or 4 }], { scale }) -> { width, depth, sure, seen, outline, notes } or { problem, todo }
// How: the markers say which card is which. Then every edge between black and white on the cards is found to a fraction of a pixel, and one calculation finds the tilt and the bend of the lens and the place of
// every card together. The distance of the walls is the distance of the outer sides of the cards. How big the printer printed is read from the edges of the paper, which the paper mill has cut.
// A plain script: a global `MeasurePhoto` in the page and in a worker, module.exports in node.
(function (root) {
'use strict';
const alone = typeof importScripts === 'function'; if (alone) importScripts('measure_sheets.js?v=e1d0bd8');
const S = typeof module !== 'undefined' && module.exports ? require('./measure_sheets.js') : root.MeasureSheets, { SIDE, FIELD, CARDS, FIRST, white, CODES } = S;

// ---------------------------------------------------------------- finding the markers: the same as in skills/organize-from-photos/scripts/markers.mjs (a test compares them)
const turn = c => { let r = 0; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (c >> (y * 5 + x) & 1) r |= 1 << (x * 5 + 4 - y); return r; }, ones = v => { let n = 0; while (v) { v &= v - 1; n++; } return n; };
const TURNED = CODES.map(c => { const l = [c]; for (let i = 0; i < 3; i++) l.push(turn(l[i])); return l; });
// unit square (0 0, 1 0, 1 1, 0 1) -> four points
function square(q) {
  const [[a, b], [c, d], [e, f], [g, h]] = q, sx = a - c + e - g, sy = b - d + f - h, x1 = c - e, x2 = g - e, y1 = d - f, y2 = h - f, D = x1 * y2 - x2 * y1, u = (sx * y2 - x2 * sy) / D, v = (x1 * sy - sx * y1) / D, H = [c - a + u * c, g - a + v * g, a, d - b + u * d, h - b + v * h, b, u, v];
  return (x, y) => { const w = H[6] * x + H[7] * y + 1; return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w]; };
}
const at = (G, w, h, x, y) => { x = Math.max(0, Math.min(w - 1.001, x - 0.5)); y = Math.max(0, Math.min(h - 1.001, y - 0.5)); const i = x | 0, j = y | 0, a = x - i, b = y - j, o = j * w + i; return (G[o] * (1 - a) + G[o + 1] * a) * (1 - b) + (G[o + w] * (1 - a) + G[o + w + 1] * a) * b; };

// the number in a quadrilateral, or null. The light may change across it: each field is compared with the light there, taken from the black frame and the white edge round it
function read(G, w, h, q, most = 2) {
  const S = square(q), v = (x, y) => { let s = 0; for (const [i, j] of [[0, 0], [-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) s += at(G, w, h, ...S((x + 0.5 + i) / 7, (y + 0.5 + j) / 7)); return s / 5; };
  const F = Array.from({ length: 81 }, (_, k) => v(k % 9 - 1, (k / 9 | 0) - 1)), f = (x, y) => F[(y + 1) * 9 + x + 1]; let best = null;
  const line = (p, q) => { const n = p.length, A = [0, 0, 0, 0, 0, 0], B = [0, 0, 0]; p.forEach(([x, y], i) => { A[0] += x * x; A[1] += x * y; A[2] += x; A[3] += y * y; A[4] += y; B[0] += x * q[i]; B[1] += y * q[i]; B[2] += q[i]; }); const D = A[0] * (A[3] * n - A[4] * A[4]) - A[1] * (A[1] * n - A[4] * A[2]) + A[2] * (A[1] * A[4] - A[3] * A[2]); if (Math.abs(D) < 1e-9) return null; const a = (B[0] * (A[3] * n - A[4] * A[4]) - A[1] * (B[1] * n - A[4] * B[2]) + A[2] * (B[1] * A[4] - A[3] * B[2])) / D, b = (A[0] * (B[1] * n - A[4] * B[2]) - B[0] * (A[1] * n - A[4] * A[2]) + A[2] * (A[1] * B[2] - B[1] * A[2])) / D; return [a, b, (B[2] - a * A[2] - b * A[4]) / n]; };
  const dark = [], light = [], pd = [], pl = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (i === 0 || j === 0 || i === 6 || j === 6) { pd.push([i, j]); dark.push(f(i, j)); } for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) if (i < 0 || j < 0 || i > 6 || j > 6) { pl.push([i, j]); light.push(f(i, j)); }
  const md = [...dark].sort((a, b) => a - b)[12], ml = [...light].sort((a, b) => a - b)[16]; if (ml - md < 12 || ml < 1.2 * md) return null;
  const a = line(pd, dark), b = line(pl, light), ways = [() => (md + ml) / 2]; if (a && b) ways.push((x, y) => (a[0] * x + a[1] * y + a[2] + b[0] * x + b[1] * y + b[2]) / 2);
  // half in the shade: compare with the nearest frame and edge fields only
  ways.push((x, y) => { let s = 0, t = 0, n = 0, m = 0; pd.forEach(([i, j], k) => { const g = 1 / ((i - x) ** 2 + (j - y) ** 2 + 0.3) ** 1.5; s += g * dark[k]; n += g; }); pl.forEach(([i, j], k) => { const g = 1 / ((i - x) ** 2 + (j - y) ** 2 + 0.3) ** 1.5; t += g * light[k]; m += g; }); return (s / n + t / m) / 2; });
  // a sharp shadow: the brightest and the darkest field of the 3 x 3 round it
  ways.push((x, y) => { let lo = 1e9, hi = -1e9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const g = f(Math.max(-1, Math.min(7, x + i)), Math.max(-1, Math.min(7, y + j))); lo = Math.min(lo, g); hi = Math.max(hi, g); } return hi - lo < 0.35 * (ml - md) ? (md + ml) / 2 : (lo + hi) / 2; });
  for (const w of ways) {
    let bad = 0; for (const [i, j] of pd) if (f(i, j) > w(i, j)) bad++; if (bad > 3) continue; let c = 0; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (f(x + 1, y + 1) > w(x + 1, y + 1)) c |= 1 << (y * 5 + x);
    TURNED.forEach((T, n) => T.forEach((t, r) => { const e = ones(t ^ c); if (e <= most && (!best || e + bad < best.wrong)) best = { id: n + FIRST, turn: r, wrong: e + bad }; }));
  }
  return best;
}
// four corners round a cloud of points: the hull, with the side taken away that costs least, until four are left
function four(p) {
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = l => { const h = []; for (const q of l) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  let H = [...half(p), ...half(p.reverse())]; const area = q => Math.abs(q.reduce((s, [x, y], i) => { const [a, b] = q[(i + 1) % q.length]; return s + x * b - a * y; }, 0)) / 2, A = area(H); if (H.length < 4) return null;
  while (H.length > 4) {      // take away side i: its neighbours are drawn on until they meet
    let k = -1, m = 1e18, at2; const n = H.length;
    for (let i = 0; i < n; i++) { const a = H[(i + n - 1) % n], b = H[i], c = H[(i + 1) % n], d = H[(i + 2) % n], ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - d[0], vy = c[1] - d[1], D = ux * vy - uy * vx; if (Math.abs(D) < 1e-9) continue; const s = ((c[0] - b[0]) * vy - (c[1] - b[1]) * vx) / D; const r = ((c[0] - b[0]) * uy - (c[1] - b[1]) * ux) / D; if (s < 0 || r < 0) continue; const x = [b[0] + s * ux, b[1] + s * uy], add = Math.abs((b[0] - x[0]) * (c[1] - x[1]) - (b[1] - x[1]) * (c[0] - x[0])) / 2; if (add < m) { m = add; k = i; at2 = x; } }
    if (k < 0) return null; const j = (k + 1) % n; H[k] = at2; H.splice(j, 1);
  }
  const B = area(H); return B > 1.25 * A || B < 60 ? null : { q: H, fill: A / B };
}
// sides drawn exactly: the steepest change along each side, at many places, then lines through them
function sharpen(G, w, h, q) {
  const mid = [q.reduce((s, p) => s + p[0], 0) / 4, q.reduce((s, p) => s + p[1], 0) / 4], L = [];
  for (let i = 0; i < 4; i++) {
    const a = q[i], b = q[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; let n = [t[1], -t[0]]; if ((mid[0] - a[0]) * n[0] + (mid[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]];      // n points outward: dark -> light
    const R = Math.max(1.6, Math.min(8, len / 16)), N = Math.max(8, Math.min(60, Math.round(len / 1.5))), P = []; const step = 0.25, M = Math.round(R / step);
    for (let k = 0; k < N; k++) { const s = len * (0.08 + 0.84 * (k + 0.5) / N), x = a[0] + t[0] * s, y = a[1] + t[1] * s, v = []; for (let j = -M - 2; j <= M + 2; j++) v.push(at(G, w, h, x + n[0] * j * step, y + n[1] * j * step)); let g = 0, c = -1; for (let j = 2; j < v.length - 2; j++) { const d = v[j + 2] - v[j - 2]; if (d > g) { g = d; c = j; } } if (c < 0 || g < 6) continue; let sw = 0, sx = 0; for (let j = Math.max(2, c - 5); j <= Math.min(v.length - 3, c + 5); j++) { const d = Math.max(0, v[j + 2] - v[j - 2]); sw += d; sx += d * j; } const o = (sx / sw - M - 2) * step; P.push([s, o]); }
    if (P.length < 5) return null; let W = P.map(() => 1), k0 = 0, k1 = 0;
    for (let r = 0; r < 6; r++) { let A = 0, B = 0, C = 0, D = 0, E = 0; P.forEach(([x, y], j) => { const g = W[j]; A += g; B += g * x; C += g * x * x; D += g * y; E += g * x * y; }); const det = A * C - B * B; if (Math.abs(det) < 1e-9) return null; k1 = (A * E - B * D) / det; k0 = (D - k1 * B) / A; const e = P.map(([x, y]) => Math.abs(y - k0 - k1 * x)), s = Math.max(0.08, [...e].sort((a, b) => a - b)[e.length >> 1] * 1.5); W = e.map(v => v < 2.5 * s ? 1 : 0.02); }
    L.push([[a[0] + n[0] * k0, a[1] + n[1] * k0], [t[0] + n[0] * k1, t[1] + n[1] * k1]]);
  }
  const out = L.map((b, i) => { const a = L[(i + 3) % 4], D = a[1][0] * b[1][1] - a[1][1] * b[1][0]; if (Math.abs(D) < 1e-6) return null; const s = ((b[0][0] - a[0][0]) * b[1][1] - (b[0][1] - a[0][1]) * b[1][0]) / D; return [a[0][0] + s * a[1][0], a[0][1] + s * a[1][1]]; });
  return out.every(Boolean) && out.every((p, i) => Math.hypot(p[0] - q[i][0], p[1] - q[i][1]) < Math.max(4, 0.15 * Math.hypot(q[(i + 1) % 4][0] - q[i][0], q[(i + 1) % 4][1] - q[i][1]))) ? out : null;
}
const half = (G, w, h) => { const W = w >> 1, H = h >> 1, o = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = 2 * y * w + 2 * x; o[y * W + x] = (G[i] + G[i + 1] + G[i + w] + G[i + w + 1] + 2) >> 2; } return [o, W, H]; };

// All markers of a photo: [{ id, q: corners, from the marker's own top left clockwise, side: pixels, wrong }]
function find({ w, h, G }) {
  const found = new Map(), pass = (g, W, H, k) => {      // g: the picture, 1/k of the photo
    const I = new Float64Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += g[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + s; } }
    for (const win of [7, 17, 40]) {
      // dark pieces as runs of pixels, joined by union-find
      const runs = [], up = []; let last = 0, from = 0; const root = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
      for (let y = 0; y < H; y++) {
        const a = Math.max(0, y - win), b = Math.min(H, y + win + 1), start = runs.length; let on = -1;
        for (let x = 0; x <= W; x++) { let v = false; if (x < W) { const c = Math.max(0, x - win), e = Math.min(W, x + win + 1), n = (b - a) * (e - c), m = (I[b * (W + 1) + e] - I[a * (W + 1) + e] - I[b * (W + 1) + c] + I[a * (W + 1) + c]) / n; v = g[y * W + x] < 0.9 * m - 2; } if (v && on < 0) on = x; else if (!v && on >= 0) { runs.push([y, on, x]); up.push(runs.length - 1); on = -1; } }
        for (let i = last, j = start; i < from && j < runs.length;) { const p = runs[i], q = runs[j]; if (p[1] < q[2] && q[1] < p[2]) { const s = root(i), t = root(j); if (s !== t) up[Math.max(s, t)] = Math.min(s, t); } if (p[2] < q[2]) i++; else j++; } last = start; from = runs.length;
      }
      const C = new Map(); runs.forEach((r, i) => { const k = root(i); let c = C.get(k); if (!c) C.set(k, c = { l: [], n: 0, x0: 1e9, x1: 0 }); c.l.push(r); c.n += r[2] - r[1]; c.x0 = Math.min(c.x0, r[1]); c.x1 = Math.max(c.x1, r[2]); });
      for (const c of C.values()) {
        const wide = c.x1 - c.x0, high = c.l[c.l.length - 1][0] - c.l[0][0] + 1; if (wide < 14 || high < 9 || wide > 0.9 * W || high > 0.9 * H || c.n < 0.2 * 0.4 * wide * high || c.n < 60) continue;
        const pts = []; let y = -1; for (const [Y, a, b] of c.l) if (Y !== y) { pts.push([a, Y], [a, Y + 1], [b, Y], [b, Y + 1]); y = Y; } else { const p = pts.length; if (b > pts[p - 1][0]) { pts[p - 2][0] = b; pts[p - 1][0] = b; } }
        const f = four(pts); if (!f || f.fill < 0.84) continue; let q = f.q; const s = q.reduce((a, [x, y], i) => { const [u, v] = q[(i + 1) % 4]; return a + x * v - u * y; }, 0); if (s < 0) q = q.reverse();      // clockwise on the picture
        if (!read(g, W, H, q, 4)) continue; const big = q.map(p => [p[0] * k, p[1] * k]); let r = sharpen(G, w, h, big); if (!r) continue; r = sharpen(G, w, h, r) || r; const m = read(G, w, h, r); if (!m) continue;
        const o = r.map((_, i) => r[(i + m.turn) % 4]), side = Math.min(...o.map((p, i) => Math.hypot(p[0] - o[(i + 1) % 4][0], p[1] - o[(i + 1) % 4][1]))), old = found.get(m.id), me = { id: m.id, q: o, side, wrong: m.wrong }, far = old && Math.hypot(old.q[0][0] - o[0][0], old.q[0][1] - o[0][1]) > side / 2;
        if (!old || me.wrong < old.wrong) found.set(m.id, { ...me, twice: far || old?.twice }); else if (far) old.twice = true;
      }
    }
  };
  const [g2, w2, h2] = half(G, w, h); if (Math.max(w, h) > 1800) pass(g2, w2, h2, 2); if (Math.max(w, h) > 5200) { const [g4, w4, h4] = half(g2, w2, h2); pass(g4, w4, h4, 4); } pass(G, w, h, 1);
  return [...found.values()].sort((a, b) => a.id - b.id);
}

// ---------------------------------------------------------------- what is where on a card, in mm from its corner: middles of the edges between black and white. [x, y, towards the white: nx, ny]
function edgesOf(c) {
  if (c.edges) return c.edges; const [mx, my] = S.markerAt(c), M = [], D = [], dark = (x, y) => x >= 0 && y >= 0 && x < 7 && y < 7 && !white(c.id, x, y);
  for (let i = 0; i <= 7; i++) for (let j = 0; j < 7; j++) for (const o of [0.25, 0.5, 0.75]) {
    const a = dark(i - 1, j), b = dark(i, j); if (a !== b) M.push([mx + i * FIELD, my + (j + o) * FIELD, a ? 1 : -1, 0]); const e = dark(j, i - 1), f = dark(j, i); if (e !== f) M.push([mx + (j + o) * FIELD, my + i * FIELD, 0, e ? 1 : -1]); }
  // the small crosses: black at the top left and at the bottom right
  for (const [u, v] of c.dots) { const x = c.sx * u, y = c.sy * v; for (const q of [1.4, 3]) D.push([x, y - q, 1, 0], [x, y + q, -1, 0], [x - q, y, 0, 1], [x + q, y, 0, -1]); }
  return c.edges = { M, D };
}
// ---------------------------------------------------------------- one photo: H (floor -> picture, 8 numbers, floor in 300 mm), bend k1 k2, spill of light b. A card: x, y, turn
const U = 300;
const flat = (P, X, Y) => { X /= U; Y /= U; const w = P[6] * X + P[7] * Y + 1; if (w < 0.05) return null; const a = (P[0] * X + P[1] * Y + P[2]) / w, b = (P[3] * X + P[4] * Y + P[5]) / w, r = a * a + b * b, m = 1 + P[8] * r + P[9] * r * r; return [a * m, b * m]; };
const put = (T, x, y) => { const c = Math.cos(T[2]), s = Math.sin(T[2]); return [T[0] + c * x - s * y, T[1] + s * x + c * y]; };
function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; if (Math.abs(M[p][i]) < 1e-14) return null; [M[i], M[p]] = [M[p], M[i]]; for (let j = i + 1; j < n; j++) { const f = M[j][i] / M[i][i]; if (f) for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; } } const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let k = i + 1; k < n; k++) s -= M[i][k] * x[k]; x[i] = s / M[i][i]; } return x; }
function plane(from, to) { const A = Array.from({ length: 8 }, () => new Array(8).fill(0)), B = new Array(8).fill(0); from.forEach(([X, Y], i) => { X /= U; Y /= U; const [u, v] = to[i]; for (const [r, q] of [[[X, Y, 1, 0, 0, 0, -u * X, -u * Y], u], [[0, 0, 0, X, Y, 1, -v * X, -v * Y], v]]) for (let j = 0; j < 8; j++) { B[j] += r[j] * q; for (let k = 0; k < 8; k++) A[j][k] += r[j] * r[k]; } }); return solve(A, B); }

// all photos and cards together: least squares, single wrong edges count little. seen: [{ f: photo, c: card, x, y, nx, ny, u, v: measured, tx, ty: direction across the edge in the picture }]
function adjust(st, seen, rounds) {
  const F = st.photos.length, ids = Object.keys(st.cards).map(Number).filter(i => i !== st.first), n = 11 * F + 3 * ids.length, at = new Map(ids.map((id, i) => [id, 11 * F + 3 * i])), step = [...new Array(6).fill(1e-5), 1e-5, 1e-5, 1e-4, 1e-4, 1e-2];
  const pack = () => { const v = new Float64Array(n); st.photos.forEach((p, i) => v.set(p.P, 11 * i)); for (const id of ids) v.set(st.cards[id], at.get(id)); return v; }, zero = [0, 0, 0];
  const res = (v, s) => { const o = 11 * s.f, P = v.subarray(o, o + 11), k = at.get(s.c), T = k === undefined ? zero : v.subarray(k, k + 3), [X, Y] = put(T, s.x, s.y), q = flat(P, X, Y), p = st.photos[s.f]; if (!q) return 50; return (p.cx + p.R * q[0] - s.u) * s.tx + (p.cy + p.R * q[1] - s.v) * s.ty - P[10]; };
  // what one may expect of a phone: hardly any bend; two pictures of one size have the same
  const hold = []; for (let i = 0; i < F; i++) hold.push([[[11 * i + 8, 1]], 0.05], [[[11 * i + 9, 1]], 0.04], [[[11 * i + 10, 1]], 1]); for (let i = 1; i < F; i++) if (st.photos[i].w * st.photos[i].h === st.photos[0].w * st.photos[0].h) for (const k of [8, 9]) hold.push([[[11 * i + k, 1], [k, -1]], 0.003]);
  const K = 0.35, cost = v => { let c = 0; for (const s of seen) { const e = Math.abs(res(v, s)) / st.noise; c += e < K / st.noise * 1 ? e * e : 2 * e * K / st.noise - (K / st.noise) ** 2; } for (const [l, w] of hold) { let q = 0; for (const [i, f] of l) q += v[i] * f; c += (q / w) ** 2; } return c; };
  let v = pack(), now = cost(v), lam = 1e-3, A;
  const build = () => { A = Array.from({ length: n }, () => new Float64Array(n)); const B = new Float64Array(n); for (const s of seen) { const r = res(v, s), e = Math.abs(r), w = (e < K ? 1 : K / e) / st.noise ** 2, o = 11 * s.f, k = at.get(s.c), idx = [], J = []; for (let j = 0; j < 11; j++) { const h = step[j]; v[o + j] += h; J.push((res(v, s) - r) / h); v[o + j] -= h; idx.push(o + j); } if (k !== undefined) for (let j = 0; j < 3; j++) { const h = j < 2 ? 0.01 : 1e-5; v[k + j] += h; J.push((res(v, s) - r) / h); v[k + j] -= h; idx.push(k + j); } for (let a = 0; a < idx.length; a++) { B[idx[a]] -= w * J[a] * r; for (let b = 0; b < idx.length; b++) A[idx[a]][idx[b]] += w * J[a] * J[b]; } } for (const [l, w] of hold) { let q = 0; for (const [i, f] of l) q += v[i] * f; for (const [i, f] of l) { B[i] -= f * q / w / w; for (const [j, g] of l) A[i][j] += f * g / w / w; } } return B; };
  for (let it = 0; it < rounds; it++) { const B = build(); let ok = false, small = false; for (let t = 0; t < 8 && !ok; t++) { const x = solve(A.map((r, i) => { const q = [...r]; q[i] *= 1 + lam; return q; }), [...B]); if (x) { const w = v.map((q, i) => q + x[i]), c = cost(w); if (c <= now) { small = now - c < 1e-6 * now; v = w; now = c; ok = true; lam = Math.max(1e-9, lam / 8); break; } } lam *= 8; } if (!ok || small) break; }
  build(); const photos = st.photos.map((p, i) => ({ ...p, P: Array.from(v.subarray(11 * i, 11 * i + 11)) })), cards = { ...st.cards }; for (const id of ids) cards[id] = Array.from(v.subarray(at.get(id), at.get(id) + 3)); return { ...st, photos, cards, A, at, n, errors: seen.map(s => res(v, s)) };
}
const toPhoto = (p, X, Y) => { const q = flat(p.P, X, Y); return q && [p.cx + p.R * q[0], p.cy + p.R * q[1]]; };
// the exact place of an edge near where it is expected. null: no clear edge there
function edgeAt(p, T, e, reach, most, blur) {
  const [x, y, nx, ny] = e, a = toPhoto(p, ...put(T, x, y)), b = toPhoto(p, ...put(T, x - ny, y + nx)), c = toPhoto(p, ...put(T, x + nx, y + ny)); if (!a || !b || !c) return null; let tx = b[1] - a[1], ty = a[0] - b[0]; const l = Math.hypot(tx, ty), mm = Math.abs(((c[0] - a[0]) * tx + (c[1] - a[1]) * ty) / l); if (!(l > 0) || (c[0] - a[0]) * tx + (c[1] - a[1]) * ty < 0) { tx = -tx; ty = -ty; } tx /= l; ty /= l;
  const r = Math.min(most, reach * mm); if (r < 1.2 || a[0] < r + 3 || a[1] < r + 3 || a[0] > p.w - r - 3 || a[1] > p.h - r - 3) return null; const st = 0.25, m = Math.round(r / st), v = []; for (let j = -m - 2; j <= m + 2; j++) v.push(at(p.G, p.w, p.h, a[0] + tx * j * st, a[1] + ty * j * st));
  let g = 0, k = -1; for (let j = 2; j < v.length - 2; j++) { const d = v[j + 2] - v[j - 2]; if (d > g) { g = d; k = j; } } if (k < 0 || g < 5) return null; const from = Math.min(...v), all = Math.max(...v) - from; if (all < 14) return null; let sw = 0, sx = 0, z = 0; for (let q = Math.round(Math.min(7, r / st)), j = Math.max(2, k - q); j <= Math.min(v.length - 3, k + q); j++) { const d = Math.max(0, v[j + 2] - v[j - 2] - 0.1 * g); sw += d; sx += d * j; } for (let j = 2; j < v.length - 2; j++) z += Math.abs(v[j + 2] - v[j - 2]);
  const o = (sx / sw - m - 2) * st; if (blur) blur.push(all / g); return { u: a[0] + tx * o, v: a[1] + ty * o, tx, ty };
}
const middle = l => { const q = [...l].sort((a, b) => a - b); return q[q.length >> 1]; };

// The outer edge of the paper on one side of a card: how far from the card's corner, in printed mm. side 'x' or 'y'. The first clear step going out from the white of the paper
function paperEdge(p, T, c, side) {
  const [cw, ch] = S.cardSize(c), X = side === 'x', from = X ? 93.6 : 128.6, to = (X ? cw : ch) * 1.075 + 5, a0 = X ? 12 : 8, a1 = X ? ch - 14 : cw - 10, st = 0.15, n = Math.round((to - from) / st), L = [];
  for (let t = a0; t <= a1; t += 2.5) { const l = new Float32Array(n + 1); let out = false; for (let i = 0; i <= n; i++) { const o = from + i * st, q = toPhoto(p, ...put(T, X ? c.sx * o : c.sx * t, X ? c.sy * t : c.sy * o)); if (!q || q[0] < 1 || q[1] < 1 || q[0] > p.w - 3 || q[1] > p.h - 3) { l[i] = NaN; if (i < n * 0.6) out = true; } else l[i] = at(p.G, p.w, p.h, q[0], q[1]); } if (!out) L.push([t, l]); }
  if (L.length < 12) return null; const q0 = toPhoto(p, ...put(T, c.sx * 40, c.sy * 90)), q1 = toPhoto(p, ...put(T, c.sx * 41, c.sy * 90)), px = q0 && q1 ? Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) : 4, d = Math.max(2, Math.round(1.1 / px / st)), mid = (a0 + a1) / 2;
  // slope and place together: where most rows have a step
  let best = []; for (let s = -0.03; s <= 0.0301; s += 0.0025) for (let i = d; i <= n - d; i++) { let z = 0, k = 0; for (const [t, l] of L) { const j = i + Math.round(s * (t - mid) / st); if (j < d || j > n - d) continue; const g = l[j + d] - l[j - d]; if (g === g) { z += Math.max(-25, Math.min(25, g)); k++; } } if (k > L.length * 0.7) { const v = Math.abs(z / k); if (!best[i] || v > best[i][0]) best[i] = [v, s, Math.sign(z)]; } }
  let top = 0; best.forEach(b => { if (b) top = Math.max(top, b[0]); }); if (top < 2.5) return null; let i = best.findIndex(b => b && b[0] > 0.45 * top && b[0] > 2.5); if (i < 0) return null; for (let k = i; k < i + 2 * d + 6 && k < best.length; k++) if (best[k] && best[k][0] > best[i][0]) i = k; const [, s, sign] = best[i], P = [];
  for (const [t, l] of L) { const j0 = i + Math.round(s * (t - mid) / st); let sw = 0, sx = 0; for (let j = Math.max(d, j0 - 2 * d); j <= Math.min(n - d, j0 + 2 * d); j++) { const g = sign * (l[j + d] - l[j - d]); if (g > 1) { sw += g; sx += g * j; } } if (sw > 3) P.push([t - mid, from + sx / sw * st]); } if (P.length < 8) return null;
  let k0 = 0, k1 = 0, W = P.map(() => 1); for (let r = 0; r < 8; r++) { let A = 0, B = 0, C = 0, D = 0, E = 0; P.forEach(([x, y], j) => { const g = W[j]; A += g; B += g * x; C += g * x * x; D += g * y; E += g * x * y; }); const det = A * C - B * B; if (Math.abs(det) < 1e-9) return null; k1 = (A * E - B * D) / det; k0 = (D - k1 * B) / A; const e = P.map(([x, y]) => Math.abs(y - k0 - k1 * x)), m = Math.max(0.05, middle(e) * 2); W = e.map(q => q < 2 * m ? 1 : 0.02); }
  const e = middle(P.map(([x, y]) => Math.abs(y - k0 - k1 * x))); return e > 0.5 ? null : { at: k0 - (sign < 0 ? 1 : -1) * p.P[10] / px, slope: k1, err: e };      // light spills over the edge of the brighter side
}
// how big it was printed: { x, y, sure, paper } or null
function printed(st, ids) {
  const kind = CARDS[ids[0]].kind, by = {}, W = [], H = []; for (const p of st.photos) { const E = {}; for (const id of ids) { const c = CARDS[id], T = st.cards[id]; if (!p.ids.includes(id)) continue; E[c.n] = {}; for (const side of ['x', 'y']) { // hidden by the neighbor's card?
      const [cw, ch] = S.cardSize(c), pts = [0.2, 0.5, 0.75].map(q => put(T, side === 'x' ? c.sx * cw : c.sx * cw * q, side === 'x' ? c.sy * ch * q : c.sy * ch)), hid = ids.some(o => { if (o === id) return false; const d = CARDS[o], R = st.cards[o], [w, h] = S.cardSize(d); return pts.some(([x, y]) => { const a = x - R[0], b = y - R[1], u = (a * Math.cos(R[2]) + b * Math.sin(R[2])) * d.sx, v = (-a * Math.sin(R[2]) + b * Math.cos(R[2])) * d.sy; return u > -2 && v > -2 && u < w + 2 && v < h + 2; }); }); if (!hid) E[c.n][side] = paperEdge(p, T, c, side); } }
    for (const [a, b] of [[1, 2], [3, 4]]) if (E[a]?.x && E[b]?.x) W.push(E[a].x.at + E[b].x.at); for (const [a, b] of [[1, 3], [2, 4]]) if (E[a]?.y && E[b]?.y) H.push(E[a].y.at + E[b].y.at); (by.list ||= []).push(E); }
  let loose = false; if (!W.length || !H.length) for (const E of by.list) for (const [a, b] of [[1, 4], [2, 3]]) { if (!W.length && E[a]?.x && E[b]?.x) { W.push(E[a].x.at + E[b].x.at); loose = true; } if (!H.length && E[a]?.y && E[b]?.y) { H.push(E[a].y.at + E[b].y.at); loose = true; } }      // cards from opposite corners of the page: good if the page went straight through the printer
  const spread = l => l.length > 1 ? (Math.max(...l) - Math.min(...l)) / middle(l) : 0, mean = l => { const m = middle(l), q = l.filter(v => Math.abs(v / m - 1) < 0.004); return q.reduce((a, v) => a + v, 0) / q.length; }; if (!W.length && !H.length) return null;
  if (W.length > 1 && spread(W) > 0.012 || H.length > 1 && spread(H) > 0.012) return null; const ways = Object.entries(S.PAPER).map(([paper, [w, h]]) => ({ paper, x: W.length ? w / mean(W) : 0, y: H.length ? h / mean(H) : 0 })); if (W.length && H.length) { ways.sort((a, b) => Math.abs(a.x / a.y - 1) - Math.abs(b.x / b.y - 1)); if (Math.abs(ways[0].x / ways[0].y - 1) > 0.012) return null; const w = ways[0]; return { x: w.x, y: w.y, paper: w.paper, wrong: w.paper !== kind, sure: loose ? 0.0025 : 0.0011 }; }
  const w = ways.find(q => q.paper === kind), s = w.x || w.y; return s < 0.9 || s > 1.05 ? null : { x: s, y: s, paper: kind, sure: 0.003 };
}

const FOUR = 'All four have to be in the picture, with light on them. Hold the phone over the middle of the drawer, a little higher.', names = l => l.map(id => CARDS[id].name).join(l.length > 2 ? ', ' : ' and '), no = (problem, todo, more) => ({ problem, todo, ...more });
// photos -> the drawer. scale: how big the sheets were printed (1 = 100 %), if somebody knows
function measure(photos, o = {}) {
  const P = photos.map(q => { let G = q.G; if (!G) { const n = q.n || 3, d = q.d; G = new Uint8Array(q.w * q.h); for (let i = 0, j = 0; i < G.length; i++, j += n) G[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8; } const p = { w: q.w, h: q.h, G, cx: q.w / 2, cy: q.h / 2, R: Math.hypot(q.w, q.h) / 2 }; p.found = find(p).filter(m => m.wrong < 3 && !(o.skip || []).includes(m.id)); return p; });
  const count = {}; for (const p of P) for (const m of p.found) count[CARDS[m.id].kind] = (count[CARDS[m.id].kind] || 0) + 1; const kind = Object.keys(count).sort((a, b) => count[b] - count[a])[0], seenIn = P.map(p => p.found.map(m => ({ id: m.id, n: CARDS[m.id].n, q: m.q }))), more = { found: seenIn };
  if (!kind) return no('I can’t find the cards in this picture.', 'Take it from straight above, with light on the drawer, so that all four cards are in it.', more);
  for (const p of P) p.found = p.found.filter(m => CARDS[m.id].kind === kind); const twice = P.flatMap(p => p.found).find(m => m.twice); if (twice) return no(`The card “${CARDS[twice.id].name}” is in the picture twice.`, 'Use one set of cards for one drawer.', more);
  const use = P.filter(p => p.found.length > 1); if (!use.length) return no('I see only one card.', FOUR, more);
  const small = Math.min(...use.map(p => Math.max(...p.found.map(m => m.side)))); if (small < 70) return no('The cards are too small in this picture.', 'Go closer, so that the drawer fills the picture. Use the main camera at 1×.', more);
  // begin with the photo that shows most; the others hang on to it
  use.sort((a, b) => b.found.length - a.found.length || Math.min(...b.found.map(m => m.side)) - Math.min(...a.found.map(m => m.side))); const st = { photos: [], cards: {}, noise: 0.12 }, corner = c => { const [x, y] = S.markerAt(c); return [[x, y], [x + SIDE, y], [x + SIDE, y + SIDE], [x, y + SIDE]]; }, norm = (p, q) => [(q[0] - p.cx) / p.R, (q[1] - p.cy) / p.R];
  for (const p of use) {
    const known = p.found.filter(m => st.cards[m.id]); if (!st.photos.length) { const big = [...p.found].sort((a, b) => b.side - a.side)[0]; st.first = big.id; st.cards[big.id] = [0, 0, 0]; known.push(big); } else if (known.length < 2) continue;
    const H = plane(known.flatMap(m => corner(CARDS[m.id]).map(q => put(st.cards[m.id], ...q))), known.flatMap(m => m.q.map(q => norm(p, q)))); if (!H) continue; const me = { ...p, P: [...H, 0, 0, 0], ids: p.found.map(m => m.id) };
    const back = q => { let g = [0, 0]; const z = norm(p, q), h = H, A = [[h[0] - z[0] * h[6], h[1] - z[0] * h[7]], [h[3] - z[1] * h[6], h[4] - z[1] * h[7]]], B = [z[0] - h[2], z[1] - h[5]], D = A[0][0] * A[1][1] - A[0][1] * A[1][0]; g = [(B[0] * A[1][1] - A[0][1] * B[1]) / D * U, (A[0][0] * B[1] - B[0] * A[1][0]) / D * U]; return g; };
    for (const m of p.found) if (!st.cards[m.id]) { const f = m.q.map(back), a = Math.atan2(f[1][1] - f[0][1] + f[2][1] - f[3][1], f[1][0] - f[0][0] + f[2][0] - f[3][0]), k = corner(CARDS[m.id]), c = [0, 1].map(i => f.reduce((s, v) => s + v[i], 0) / 4), l = [0, 1].map(i => k.reduce((s, v) => s + v[i], 0) / 4), r = put([0, 0, a], ...l); st.cards[m.id] = [c[0] - r[0], c[1] - r[1], a]; }
    st.photos.push(me);
  }
  const ids = Object.keys(st.cards).map(Number); if (ids.length < 2) return no('I see only one card.', FOUR, more);
  // first the corners of the markers, then their edges, then the small crosses too, each time closer
  const corners = st.photos.flatMap((p, f) => p.found.flatMap(m => corner(CARDS[m.id]).flatMap(([x, y], i) => [[1, 0], [0, 1]].map(([tx, ty]) => ({ f, c: m.id, x, y, u: m.q[i][0], v: m.q[i][1], tx, ty }))))); let s = adjust({ ...st, noise: 0.5 }, corners, 40), seen, blur; s.noise = 0.12;
  for (const [reach, most, dots] of [[3, 9, false], [2.4, 7, true], [2, 5, true], [2, 5, true]]) { seen = []; blur = []; s.photos.forEach((p, f) => { for (const id of p.ids) { const E = edgesOf(CARDS[id]); for (const e of dots ? [...E.M, ...E.D] : E.M) { const r = edgeAt(p, s.cards[id], e, reach, most, blur); if (r) seen.push({ f, c: id, x: e[0], y: e[1], ...r }); } } }); if (seen.length < 40) return no('The picture is not sharp enough.', 'Hold the phone still and tap on a card to focus.', more); s = adjust(s, seen, 25); }
  // how well does it fit? Per card: a bent or lifted card does not
  const mm = id => { const T = s.cards[id], p = s.photos[0], a = toPhoto(p, ...put(T, 0, 0)), b = toPhoto(p, ...put(T, 0, 50)); return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) / 50 : 4; }, off = {}; for (const id of ids) { const e = s.errors.filter((_, i) => seen[i].c === id).map(Math.abs).sort((a, b) => a - b); off[id] = e.length ? e[Math.floor(e.length * 0.8)] / mm(id) : 9; } const rms = middle(s.errors.map(Math.abs)) * 1.48, soft = middle(blur), pix = Math.min(...ids.map(mm));
  Object.assign(more, { off, rms, soft, pix, bend: s.photos.map(p => p.P.slice(8, 11)) }); if (soft > 6 || rms > 1.2) return no('The picture is not sharp enough.', 'Hold the phone still and tap on a card to focus.', more);
  const bent = ids.filter(id => off[id] > 0.45); if (bent.length && ids.length > 3) return measure(photos, { ...o, skip: [...(o.skip || []), bent.sort((a, b) => off[b] - off[a])[0]] });      // three are enough
  if (bent.length) return no(`The card “${CARDS[bent[0]].name}” doesn’t lie flat.`, 'Press it flat, or lay something small on its white part, and take the picture again.', more);
  const all = ids.map(id => s.cards[id][2]).map(a => Math.atan2(Math.sin(a), Math.cos(a))), solid = kind === 'solid', turned = solid ? [] : ids.filter((id, i) => all.filter(b => Math.abs(Math.atan2(Math.sin(b - all[i]), Math.cos(b - all[i]))) > 0.2).length > all.length / 2 || ids.length === 2 && Math.abs(all[0] - all[1]) > 0.2); if (turned.length) return no(`The card “${CARDS[turned[0]].name}” is turned.`, 'You must be able to read all four cards from the front of the drawer.', more);
  // true size
  const scale = kind === 'solid' ? { x: 0.999, y: 0.999, sure: 0.0015, how: 'solid' } : o.scale ? { x: o.scale, y: o.scale, sure: 0.004, how: 'told' } : (r => r && { ...r, how: 'paper' })(printed(s, ids)); if (!scale) return no('I can’t see how big your printer made the cards: the outer edges of the paper are not clear.', 'Put something dark under the cards’ outer edges, or say how long the bank card line is.', { ...more, ask: 'scale' });
  if (scale.x < 0.85 || scale.x > 1.1) return no('The cards are printed in a very different size.', 'Print the sheets again at 100 %.', more);
  // (a card that lies a little crooked touches the wall with one tip)
  // the walls: the largest upright rectangle between the outer sides of all cards
  const walls = (cards, a) => { const c = Math.cos(a), q = Math.sin(a), B = { l: [], r: [], f: [], b: [] };
    if (solid) { // printed pieces are the same on all sides: any piece goes into any corner, however it is turned
      const h = SIDE / 2 + S.KINDS.solid.gap, t = h - S.KINDS.solid.tip, m = ids.map(id => { const k = CARDS[id], T = cards[id], [mx, my] = S.markerAt(k), f = (x, y) => { const [X, Y] = put(T, mx + SIDE / 2 + x, my + SIDE / 2 + y); return [c * X + q * Y, -q * X + c * Y]; }, P = [[h, t], [t, h], [-t, h], [-h, t], [-h, -t], [-t, -h], [t, -h], [h, -t]].map(p => f(...p)); return { at: f(0, 0), x: P.map(p => p[0]), y: P.map(p => p[1]) }; }), mid = [0, 1].map(i => (Math.min(...m.map(p => p.at[i])) + Math.max(...m.map(p => p.at[i]))) / 2);
      for (const p of m) { if (p.at[0] < mid[0]) B.l.push(Math.min(...p.x)); else B.r.push(Math.max(...p.x)); if (p.at[1] < mid[1]) B.b.push(Math.min(...p.y)); else B.f.push(Math.max(...p.y)); } for (const k of 'lrfb') B[k] = B[k].map(v => v * scale.x); return { l: Math.max(...B.l), r: Math.min(...B.r), b: Math.max(...B.b), f: Math.min(...B.f), B }; }
    for (const id of ids) { const k = CARDS[id], T = cards[id], [cw, ch] = S.cardSize(k), X = [], Y = [], p = (x, y) => { const [X, Y] = put(T, x, y), u = X * scale.x, v = Y * scale.y; return [c * u + q * v, -q * u + c * v]; }; for (const t of [[0, k.tip], [0, ch / scale.y], [k.tip, 0], [cw / scale.x, 0]]) { const q = p(k.sx * t[0], k.sy * t[1]); X.push(k.sx * q[0]); Y.push(k.sy * q[1]); } (k.sx > 0 ? B.l : B.r).push(k.sx * Math.min(...X)); (k.sy > 0 ? B.b : B.f).push(k.sy * Math.min(...Y)); } return { l: Math.max(...B.l), r: Math.min(...B.r), b: Math.max(...B.b), f: Math.min(...B.f), B }; };
  let mean = Math.atan2(all.reduce((a, v) => a + Math.sin(v), 0), all.reduce((a, v) => a + Math.cos(v), 0));
  if (solid) { const f = s.photos[0], z = put(s.cards[ids[0]], 0, 0); mean = Math.atan2(all.reduce((a, v) => a + Math.sin(4 * v), 0), all.reduce((a, v) => a + Math.cos(4 * v), 0)) / 4; const low = k => { const a = mean + k * Math.PI / 2, u = toPhoto(f, ...z), v = toPhoto(f, z[0] - Math.sin(a) * 40, z[1] + Math.cos(a) * 40); return u && v ? v[1] - u[1] : -1e9; }; mean += Math.PI / 2 * ([0, 1, 2, 3].sort((a, b) => low(b) - low(a))[0] + (o.turn || 0)); }      // the front is at the bottom of the picture, if nobody says otherwise
  // two cards alone do not show how the drawer is turned: three are the least
  if (ids.length < 3) return no(`I see only the cards ${names(ids)}.`, FOUR, more); let best = null;
  for (let a = -0.05; a <= 0.0501; a += 0.0005) { const w = walls(s.cards, mean + a), v = (w.r - w.l) + (w.f - w.b); if (!best || v > best.v) best = { v, a: mean + a, w }; } const { w, a } = best, W = w.r - w.l, D = w.f - w.b; if (W < 80 || D < 80) return no('The cards don’t lie in their corners.', 'Card 1 goes to the front left, 2 to the front right, 3 to the back left, 4 to the back right.', more);
  // how sure: the calculation's own spread, the size of the print, the lens
  const grad = f => { const g = new Array(s.n).fill(0); for (const [id, k] of s.at) for (let j = 0; j < 3; j++) { const h = j < 2 ? 0.01 : 1e-5, m = d => ({ ...s.cards, [id]: s.cards[id].map((q, i) => i === j ? q + d : q) }); g[k + j] = (f(walls(m(h), a)) - f(walls(m(-h), a))) / 2 / h; } const x = solve(s.A.map((r, i) => { const q = [...r]; q[i] += 1e-9; return q; }), g); return x ? Math.sqrt(Math.max(0, x.reduce((t, v, i) => t + v * g[i], 0))) * Math.max(1, rms / 0.12) : 9; };
  // cards that curl up look bigger and so make the drawer look wider; the misfit shows it, and it is taken off
  const wavy = solid ? 0 : Math.max(0, middle(ids.map(id => off[id])) - 0.05); if (wavy > 0.12) return no('The cards don’t lie flat enough.', 'Press them flat, or lay something small on their white parts, and take the picture again.', more);
  const gw = grad(q => q.r - q.l), gd = grad(q => q.f - q.b), sure = (L, g) => Math.hypot(3 * g, scale.sure * L, 0.25, (s.photos.length > 1 ? 0.0004 : 0.0008) * L, wavy * 28 * L / 450), uw = sure(W, gw), ud = sure(D, gd), down = v => Math.floor(v * 2 + 1e-6) / 2, notes = [];
  if (ids.length < 4) notes.push(o.skip ? `I left the ${solid ? 'piece' : 'card'} ${solid ? '' : `“${names(o.skip)}” `}out: it is partly hidden or doesn’t lie flat.` : `I see only ${ids.length} of the 4 ${solid ? 'pieces' : 'cards'}. With all four I also notice a crooked drawer.`); if (scale.how === 'paper' && Math.abs((scale.x + scale.y) / 2 - 1) > 0.008) notes.push(`Your printer made the sheets ${Math.round((scale.x + scale.y) * 500) / 10} % of their size. That is counted in.`);
  const part = l => l.length === 2 ? Math.abs(l[0] - l[1]) : 0; if (Math.max(part(w.B.l), part(w.B.r), part(w.B.f), part(w.B.b)) > 2.5) notes.push('The drawer is not quite square, or a card is not pushed into its corner. The smaller size counts.');
  if ([w.B.l, w.B.r, w.B.f, w.B.b].some(l => part(l) > 8)) return no('One card doesn’t lie in its corner.', 'Push every card against both walls and take the picture again.', more);
  const doubt = uw > Math.max(1.2, 0.003 * W) || ud > Math.max(1.2, 0.003 * D); if (wavy > 0.025) notes.push('The cards look a little wavy, or the picture is soft. So I took a little more off.'); if (doubt && s.photos.length < 2) notes.push('One more picture from another side makes it more exact.');
  const c = Math.cos(a), q = Math.sin(a), rect = [[w.l, w.b], [w.r, w.b], [w.r, w.f], [w.l, w.f]].map(([x, y]) => [(c * x - q * y) / scale.x, (q * x + c * y) / scale.y]), outline = P.map(p => { const f = s.photos.find(z => z.G === p.G); if (!f) return null; const l = []; rect.forEach((r, i) => { const e = rect[(i + 1) % 4]; for (let t = 0; t < 1; t += 0.1) l.push(toPhoto(f, r[0] + (e[0] - r[0]) * t, r[1] + (e[1] - r[1]) * t)); }); return l.every(Boolean) ? l : null; });
  return { width: down(W - uw * 0.6), depth: down(D - ud * 0.6), exact: [W, D], sure: [uw, ud], seen: ids.map(id => CARDS[id].n).sort(), kind, scale, outline, notes, doubt, again: doubt && s.photos.length < 2, ...more };
}
// the same words for the printed pieces
const told = (photos, o) => { const r = measure(photos, o); if (r.problem && r.found?.flat().some(m => CARDS[m.id].kind === 'solid')) { r.problem = r.problem.replace(/[Tt]he card “[^”]*” (is|doesn)/, 'One piece $1').replace(/^I see only the cards.*/, 'I see only two pieces.').replace(/cards/g, 'pieces').replace(/card/g, 'piece'); r.todo = r.todo.replace(/^Press it flat.*/, 'Press it flat into its corner. A high wall may hide a part of it: hold the phone more over the middle.').replace(/Card 1 goes.*/, 'Lay one piece into each corner.').replace(/cards/g, 'pieces').replace(/card/g, 'piece'); } return r; };
const api = { measure: told, find };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MeasurePhoto = api;
if (alone) root.onmessage = e => { try { root.postMessage(told(e.data.list, e.data.o)); } catch (x) { root.postMessage({ error: String(x && x.message || x) }); } };
})(typeof self !== 'undefined' ? self : this);
