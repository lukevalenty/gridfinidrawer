// From pixels to millimetres: what lies on the table (spots), and where a known thing puts the camera (view).
import { shrink } from './picture.mjs';

// ---------------------------------------------------------------- small geometry
export const box = pts => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
export function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const h = []; for (const q of l) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return p.length < 3 ? p : [...half(p), ...half(p.reverse())];
}
export const area = p => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;
// the smallest rectangle round some points: { l, w, at: middle, turn: radians of the long side }
export function around(pts) {
  const h = hull(pts); let best = null;
  h.forEach(([x, y], i) => {
    const [a, b] = h[(i + 1) % h.length], t = Math.atan2(b - y, a - x), c = Math.cos(t), s = Math.sin(t), q = box(h.map(([u, v]) => [u * c + v * s, v * c - u * s])), W = q[2] - q[0], H = q[3] - q[1];
    if (!best || W * H < best.k) { const m = (q[0] + q[2]) / 2, n = (q[1] + q[3]) / 2; best = { k: W * H, l: Math.max(W, H), w: Math.min(W, H), at: [m * c - n * s, m * s + n * c], turn: W >= H ? t : t + Math.PI / 2 }; }
  });
  return best || { l: 0, w: 0, at: pts[0] || [0, 0], turn: 0 };
}
// where a closed line begins and ends along direction u, seen from C. Stray points do not count: the shape has to be `least` wide there, or a twentieth of its widest
export function ends(pts, u, C, least) {
  const P = pts.map(q => [(q[0] - C[0]) * u[0] + (q[1] - C[1]) * u[1], (q[1] - C[1]) * u[0] - (q[0] - C[0]) * u[1]]), lo = P.reduce((m, p) => Math.min(m, p[0]), 1e9), hi = P.reduce((m, p) => Math.max(m, p[0]), -1e9), N = 240, W = new Float64Array(N), step = (hi - lo) / N;
  const cuts = Array.from({ length: N }, () => []); P.forEach(([x, y], i) => { const [a, b] = P[(i + 1) % P.length], q = Math.min(x, a), r = Math.max(x, a); for (let k = Math.max(0, Math.ceil((q - lo) / step - 0.5)); k < N && lo + (k + 0.5) * step < r; k++) cuts[k].push(y + (b - y) * (lo + (k + 0.5) * step - x) / (a - x)); });
  cuts.forEach((c, k) => { c.sort((a, b) => a - b); for (let i = 0; i + 1 < c.length; i += 2) W[k] += c[i + 1] - c[i]; }); const need = Math.max(Math.min(least, 0.5 * Math.max(...W)), 0.05 * Math.max(...W)); let a = 0, b = N - 1; while (a < b && W[a] < need) a++; while (b > a && W[b] < need) b--;
  return [lo + a * step, lo + (b + 1) * step];
}
export function simpler(pts, tol) {      // Douglas-Peucker on a closed line
  if (pts.length < 8) return pts;
  const far = (a, b) => { let m = 0, k = -1; const [x, y] = pts[a], [u, v] = pts[b % pts.length], L = Math.hypot(u - x, v - y) || 1e-9; for (let i = a + 1; i < b; i++) { const [p, q] = pts[i], d = L < 1e-6 ? Math.hypot(p - x, q - y) : Math.abs((u - x) * (y - q) - (x - p) * (v - y)) / L; if (d > m) { m = d; k = i; } } return [m, k]; };
  const keep = new Set(), go = (a, b) => { const [m, k] = far(a, b); if (m > tol) { go(a, k); keep.add(k); go(k, b); } }, half = pts.reduce((b, p, i) => Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]) > Math.hypot(pts[b][0] - pts[0][0], pts[b][1] - pts[0][1]) ? i : b, 0);
  keep.add(0); keep.add(half); go(0, half); go(half, pts.length); return [...keep].sort((a, b) => a - b).map(i => pts[i]);
}
function solve(A, b) {      // least squares
  const n = A[0].length, M = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => A.reduce((s, r) => s + r[i] * r[j], 0)), A.reduce((s, r, k) => s + r[i] * b[k], 0)]);
  for (let i = 0; i < n; i++) { let p = i; for (let k = i; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; if (Math.abs(M[i][i]) < 1e-14) return null; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } }
  return M.map((r, i) => r[n] / r[i]);
}
// the plane-to-plane map that takes from[i] to to[i] (4 pairs or more; 3: without perspective; 2: only turned and scaled)
export function mapping(from, to) {
  const c = p => { const m = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length], k = p.reduce((s, q) => s + Math.hypot(q[0] - m[0], q[1] - m[1]), 0) / p.length || 1; return { m, k, p: p.map(q => [(q[0] - m[0]) / k, (q[1] - m[1]) / k]) }; }, F = c(from), T = c(to), A = [], b = [];
  if (from.length === 2) { F.p.forEach(([x, y], i) => { A.push([x, -y, 1, 0], [y, x, 0, 1]); b.push(...T.p[i]); }); const s = solve(A, b); if (!s) return null; var H = [s[0], -s[1], s[2], s[1], s[0], s[3], 0, 0, 1]; }
  else {
    const flat = from.length === 3; F.p.forEach(([x, y], i) => { const [u, v] = T.p[i], z = flat ? [] : [-u * x, -u * y], q = flat ? [] : [-v * x, -v * y]; A.push([x, y, 1, 0, 0, 0, ...z], [0, 0, 0, x, y, 1, ...q]); b.push(u, v); });
    const s = solve(A, b); if (!s) return null; H = [...s, ...(flat ? [0, 0] : []), 1];
  }
  const mul = (a, b) => Array.from({ length: 9 }, (_, i) => [0, 1, 2].reduce((s, k) => s + a[3 * (i / 3 | 0) + k] * b[3 * k + i % 3], 0));
  return mul(mul([T.k, 0, T.m[0], 0, T.k, T.m[1], 0, 0, 1], H), [1 / F.k, 0, -F.m[0] / F.k, 0, 1 / F.k, -F.m[1] / F.k, 0, 0, 1]);
}
export const put = (H, [x, y]) => { const w = H[6] * x + H[7] * y + H[8]; return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w]; };
export const back = H => { const [a, b, c, d, e, f, g, h, i] = H, D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g); return [e * i - f * h, c * h - b * i, b * f - c * e, f * g - d * i, a * i - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d].map(v => v / D); };

// ---------------------------------------------------------------- spots: everything that does not look like the table
// Needs a plain table. The table's color may change slowly across the picture; what is not like it is a spot. Returns { plain, share, spots: [{ box, area, pts: outline }] } in photo pixels
export function spots(photo, most = 1800) {
  const p = shrink(photo, most), k = photo.w / p.w, { w, h, d } = p, S = Math.max(4, Math.round(Math.max(w, h) / 220)), X = [];
  for (let y = S >> 1; y < h; y += S) for (let x = S >> 1; x < w; x += S) { const o = (y * w + x) * 3; X.push([x / w - 0.5, y / h - 0.5, d[o], d[o + 1], d[o + 2]]); }
  const bins = new Map(); for (const s of X) { const c = [s[2] >> 5, s[3] >> 5, s[4] >> 5].join(); bins.set(c, (bins.get(c) || 0) + 1); }
  const top = [...bins].sort((a, b) => b[1] - a[1])[0][0].split(',').map(v => +v * 32 + 16);
  let fit = [0, 1, 2].map(i => [top[i], 0, 0, 0, 0, 0]), lim = 60, sigma = 10, inside = [];
  const poly = (x, y) => [1, x, y, x * x, x * y, y * y], at = (x, y) => { const q = poly(x, y); return fit.map(f => f.reduce((s, c, i) => s + c * q[i], 0)); };
  for (let r = 0; r < 8; r++) {
    inside = X.filter(s => { const b = at(s[0], s[1]); return Math.hypot(s[2] - b[0], s[3] - b[1], s[4] - b[2]) < lim; }); if (inside.length < 40) break;
    const A = inside.map(s => poly(s[0], s[1])); const f = [2, 3, 4].map(c => solve(A, inside.map(s => s[c]))); if (f.every(Boolean)) fit = f;
    const e = inside.map(s => { const b = at(s[0], s[1]); return Math.hypot(s[2] - b[0], s[3] - b[1], s[4] - b[2]); }).sort((a, b) => a - b); sigma = Math.max(1.5, e[e.length >> 1] / 1.5); lim = Math.max(14, Math.min(lim * 0.8, 5 * sigma));
  }
  const t = Math.max(13, 4 * sigma), M = new Uint8Array(w * h);      // 1: surely a thing; 2: as the table but darker, a shadow or a gray thing
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 3, b = at(x / w - 0.5, y / h - 0.5), bb = b[0] ** 2 + b[1] ** 2 + b[2] ** 2, q = (d[o] * b[0] + d[o + 1] * b[1] + d[o + 2] * b[2]) / bb, L = Math.sqrt(bb), r = Math.hypot(d[o] - q * b[0], d[o + 1] - q * b[1], d[o + 2] - q * b[2]);
    M[y * w + x] = r > t || q > 1 + t / L || q < 0.42 ? 1 : q < 1 - t / L ? 2 : 0;
  }
  const share = M.reduce((s, v) => s + (v === 1), 0) / M.length;
  const grown = (src, by, val) => { const o = new Uint8Array(src.length); for (let y = by; y < h - by; y++) for (let x = by; x < w - by; x++) { let any = !val; for (let j = -by; j <= by && any !== !!val; j++) for (let i = -by; i <= by; i++) if (!!src[(y + j) * w + x + i] === !!val) { any = !!val; break; } o[y * w + x] = any ? 1 : 0; } return o; };
  const label = src => {      // connected pieces: [[index of pixels]]
    const seen = new Uint8Array(src.length), out = []; for (let i = 0; i < src.length; i++) if (src[i] && !seen[i]) { const q = [i]; seen[i] = 1; for (let n = 0; n < q.length; n++) { const c = q[n], x = c % w; for (const m of [x ? c - 1 : -1, x < w - 1 ? c + 1 : -1, c - w, c + w]) if (m >= 0 && m < src.length && src[m] && !seen[m]) { seen[m] = 1; q.push(m); } } out.push(q); } return out;
  };
  const sure = grown(grown(M.map(v => v === 1 ? 1 : 0), 1, true), 1, false), least = Math.max(12, (Math.max(w, h) / 320) ** 2), list = label(sure).filter(q => q.length >= least);
  // gray things: darker pieces on their own that touch no sure thing
  const near = grown(sure, 3, true); for (const q of label(M.map(v => v === 2 ? 1 : 0))) if (q.length >= 3 * least && !q.some(i => near[i])) list.push(q);
  const own = new Int32Array(w * h).fill(-1); list.forEach((q, i) => q.forEach(c => { own[c] = i; }));
  const out = list.map((q, i) => {      // walk round the piece
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && own[y * w + x] === i, s = q.reduce((a, b) => Math.min(a, b)), pts = []; let x = s % w, y = s / w | 0, D = 0; const x0 = x, y0 = y, step = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let n = 0; n < 40000; n++) {      // on pixel corners, the thing on the right hand
      pts.push([x * k, y * k]); const R = [[0, 0, 0, -1], [-1, 0, 0, 0], [-1, -1, -1, 0], [0, -1, -1, -1]][D], [ax, ay, bx, by] = R;
      if (on(x + bx, y + by)) D = (D + 3) % 4; else if (!on(x + ax, y + ay)) D = (D + 1) % 4;
      x += step[D][0]; y += step[D][1]; if (x === x0 && y === y0) break;
    }
    return { box: box(pts), area: q.length * k * k, pts, edge: q.some(c => c % w < 4 || c % w > w - 5 || c < 4 * w || c > (h - 4) * w) };
  });
  return { plain: share < 0.55 && inside.length > X.length * 0.3 && out.length < 600, share, table: at(0, 0).map(Math.round), spots: out };
}

// four corners of a spot that is a rectangle seen at an angle: lines through its sides, so rounded corners do not matter
export function corners(pts) {
  let h = hull(pts); while (h.length > 30) { let m = 1e18, k = 0; h.forEach((p, i) => { const a = area([h[(i + h.length - 1) % h.length], p, h[(i + 1) % h.length]]); if (a < m) { m = a; k = i; } }); h.splice(k, 1); }
  let best = null, n = h.length; for (let a = 0; a < n - 3; a++) for (let b = a + 1; b < n - 2; b++) for (let c = b + 1; c < n - 1; c++) for (let d = c + 1; d < n; d++) { const s = area([h[a], h[b], h[c], h[d]]); if (!best || s > best.s) best = { s, q: [h[a], h[b], h[c], h[d]] }; }
  if (!best) return null;
  const lines = best.q.map((A, i) => {
    const B = best.q[(i + 1) % 4], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; let P = pts.filter(p => { const t = (p[0] - A[0]) * u[0] + (p[1] - A[1]) * u[1], e = Math.abs((p[0] - A[0]) * u[1] - (p[1] - A[1]) * u[0]); return t > 0.12 * L && t < 0.88 * L && e < 0.05 * L + 3; });
    // only the outermost point of each short stretch counts: a spot can have dents (a gray rim on a gray table), but it does not reach over the edge
    const M = [best.q.reduce((t, p) => t + p[0], 0) / 4, best.q.reduce((t, p) => t + p[1], 0) / 4], out = Math.sign((M[0] - A[0]) * u[1] - (M[1] - A[1]) * u[0]) || 1, bins = new Map(); for (const p of P) { const k = Math.floor(30 * ((p[0] - A[0]) * u[0] + (p[1] - A[1]) * u[1]) / L), e = -out * ((p[0] - A[0]) * u[1] - (p[1] - A[1]) * u[0]); if (!bins.has(k) || e > bins.get(k)[0]) bins.set(k, [e, p]); } if (bins.size > 7) P = [...bins.values()].map(b => b[1]);
    for (let r = 0; r < 3 && P.length > 5; r++) { const m = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], xx = P.reduce((s, p) => s + (p[0] - m[0]) ** 2, 0), yy = P.reduce((s, p) => s + (p[1] - m[1]) ** 2, 0), xy = P.reduce((s, p) => s + (p[0] - m[0]) * (p[1] - m[1]), 0), t = Math.atan2(2 * xy, xx - yy) / 2; var N = [-Math.sin(t), Math.cos(t)], c = N[0] * m[0] + N[1] * m[1]; const e = P.map(p => Math.abs(N[0] * p[0] + N[1] * p[1] - c)), lim = Math.max(1, 2 * [...e].sort((a, b) => a - b)[e.length >> 1]); P = P.filter((_, i) => e[i] <= lim); }
    return N ? [N, c] : [[-u[1], u[0]], -u[1] * A[0] + u[0] * A[1]];
  });
  const q = lines.map(([N, c], i) => { const [M, e] = lines[(i + 3) % 4], D = N[0] * M[1] - N[1] * M[0]; return [(c * M[1] - N[1] * e) / D, (N[0] * e - c * M[0]) / D]; });
  return q.every(p => p.every(Number.isFinite)) ? { q, full: area(pts) / area(q) } : null;
}

// ---------------------------------------------------------------- the camera over the table
// H: table mm -> photo pixels. The height of the camera comes from H and the lens; a thing's upper edge is nearer to the camera and looks bigger, and height() takes that out
export function view(H, photo, f35, base = 0) {
  const f = (f35 || 26) / 43.27 * Math.hypot(photo.w, photo.h), cx = photo.w / 2, cy = photo.h / 2, K = [H[0] - cx * H[6], H[1] - cx * H[7], H[2] - cx * H[8], H[3] - cy * H[6], H[4] - cy * H[7], H[5] - cy * H[8]].map(v => v / f), c = [[K[0], K[3], H[6]], [K[1], K[4], H[7]], [K[2], K[5], H[8]]];
  const n = v => Math.hypot(...v), s = 2 / (n(c[0]) + n(c[1])), r1 = c[0].map(v => v * s), r2 = c[1].map(v => v * s), t = c[2].map(v => v * s), r3 = [r1[1] * r2[2] - r1[2] * r2[1], r1[2] * r2[0] - r1[0] * r2[2], r1[0] * r2[1] - r1[1] * r2[0]], dot = (a, b) => a.reduce((q, v, i) => q + v * b[i], 0);
  const C = [-dot(r1, t), -dot(r2, t)], up = Math.abs(dot(r3, t)), inv = back(H), tilt = Math.acos(Math.min(1, Math.abs(r3[2]) / n(r3))) * 180 / Math.PI;
  // a photo point as mm on the plane `z` above the table (base: how high the known thing's own edge lies)
  return { H, inv, up, C, base, tilt, lens: !!f35, flat: (q, z = 0) => { const p = put(inv, q), k = (up - (z - base)) / up; return [C[0] + (p[0] - C[0]) * k, C[1] + (p[1] - C[1]) * k]; } };
}
// Known things: [long side, short side, height of the edge that is seen]; one number: round
const COINS = { '1 cent us': 19.05, '5 cents us': 21.21, '10 cents us': 17.91, '25 cents us': 24.26, '1 dollar us': 26.49, '1 cent': 16.25, '2 cent': 18.75, '5 cent': 21.25, '10 cent': 19.75, '20 cent': 22.25, '50 cent': 24.25, '1 euro': 23.25, '2 euro': 25.75, '1 penny uk': 20.3, '2 pence uk': 25.9, '1 pound uk': 23.43, '2 pounds uk': 28.4, '1 yen': 20, '10 yen': 23.5, '100 yen': 22.6, '500 yen': 26.5, '1 franc ch': 23.2, '2 francs ch': 27.4, '5 francs ch': 31.45, '1 dollar au': 25, '2 dollars au': 20.5, '1 dollar ca': 26.5, '2 dollars ca': 28 };
export const DOTS = [240, 160];      // the scale sheet: between the middles of its four dots
export function known(text) {
  const s = text.trim().toLowerCase(), mm = (v, u) => +v * ({ in: 25.4, inch: 25.4, inches: 25.4, cm: 10 }[u] || 1); let m;
  if (/^(card|credit card|bank card|id card)$/.test(s)) return { size: [85.6, 53.98], base: 0.8 };
  if (/^a[3-6]$/.test(s)) return { size: { a3: [420, 297], a4: [297, 210], a5: [210, 148], a6: [148, 105] }[s], base: 0 };
  if (s === 'letter') return { size: [279.4, 215.9], base: 0 };
  if ((m = /^sheet(?:\s+([\d.]+)\s*%)?$/.exec(s))) return { size: DOTS.map(v => v * (m[1] ? m[1] / 100 : 1)), base: 0, dots: true };
  if ((m = /^(?:grid|baseplate)\s+(\d+)\s*x\s*(\d+)$/.exec(s))) return { size: [m[1] * 42, m[2] * 42].sort((a, b) => b - a), base: 4.4 };
  if ((m = /^bin\s+(\d+)\s*x\s*(\d+)\s*x\s*(\d+)$/.exec(s))) return { size: [m[1] * 42 - 0.5, m[2] * 42 - 0.5].sort((a, b) => b - a), base: m[3] * 7 };
  if ((m = /^rect\s+([\d.]+)\s*x\s*([\d.]+)(?:\s*x\s*([\d.]+))?\s*(mm|cm|in|inch|inches)?$/.exec(s))) return { size: [mm(m[1], m[4]), mm(m[2], m[4])].sort((a, b) => b - a), base: m[3] ? mm(m[3], m[4]) : 0 };
  if ((m = /^line\s+([\d.]+)\s*(mm|cm|in|inch|inches)?$/.exec(s))) return { line: mm(m[1], m[2]), base: 0 };
  if ((m = /^(?:coin|round)\s+([\d.]+)\s*(mm|cm|in)$/.exec(s))) return { round: mm(m[1], m[2]), base: 1.5 };
  if ((m = /^coin\s+(.+)$/.exec(s)) && COINS[m[1]]) return { round: COINS[m[1]], base: 1.8 };
  return null;
}
export const KNOWN = 'card | a3 | a4 | a5 | a6 | letter | sheet | sheet 98.5% | grid 3x2 | bin 2x1x3 | rect 150x100 mm | rect 6x4 in | line 100 mm | round 60 mm | coin NAME (' + Object.keys(COINS).join(', ') + ')';
