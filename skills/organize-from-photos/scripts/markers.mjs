// The numbered floor markers: a black square with 5 x 5 black or white fields in it, on white paper. Drawn here, and found here in a photo, at any turn, tilted, small or half in the shade.
// A marker is 7 fields wide: 84 mm. Every two differ in 8 fields or more, however they are turned, so two misread fields still give the right number.
export const SIDE = 84, SMALL = 70, CARD = 100, CODES = [19609118, 14786512, 4938205, 2373514, 17099702, 14271519, 28017831, 23560719, 30838115, 11407931, 2887641, 26295899, 146165, 3463020, 33522770, 9295089, 14037709, 16692485, 18232735, 21653361, 19662095, 16969277, 12226432, 21028040, 26127406, 8792434, 21480482, 23720229, 15033475, 27595470, 4675261, 18075965, 17639018, 27714765, 9606694, 15599302, 11269844, 23211799, 32485024, 25069998, 11612722, 19087856, 4580855, 29348361, 18995909, 13672775, 7820224, 22995133,
  9440937, 20499484, 16718056, 30643868, 30102656, 2010964, 17411280, 13538160, 3217788, 13770212, 12003133, 21442808];      // 49 to 60 are smaller: the cards and pieces that measure a drawer (configurator/measure_sheets.js). 57 to 60, the 3D printed ones, can lie on the floor or table like any marker
export const white = (n, x, y) => x > 0 && y > 0 && x < 6 && y < 6 && !!(CODES[n - 1] >> ((y - 1) * 5 + x - 1) & 1);      // field x from the left, y from the top, of 7 x 7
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
    TURNED.forEach((T, n) => T.forEach((t, r) => { const e = ones(t ^ c); if (e <= most && (!best || e + bad < best.wrong)) best = { id: n + 1, turn: r, wrong: e + bad }; }));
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
export function find(photo) {
  const { w, h, d } = photo, G = new Uint8Array(w * h); for (let i = 0, j = 0; i < G.length; i++, j += 3) G[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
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

// ---------------------------------------------------------------- the marker as a drawing, for paper: 84 mm black square in a 100 mm card, with its number
export const svg = n => { let s = ''; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (white(n, x, y)) { let e = x; while (white(n, e + 1, y)) e++; s += `<rect x="${x * 12}" y="${y * 12}" width="${(e - x + 1) * 12}" height="12"/>`; x = e; } for (let y = 1; y < 5; y++) for (let x = 1; x < 6; x++) if (white(n, x, y) && white(n, x, y + 1)) s += `<rect x="${x * 12}" y="${y * 12 + 11}" width="12" height="2"/>`; return `<rect width="84" height="84"/><g fill="#fff">${s}</g>`; };
// four markers on a page, to be cut in four. size: 'a4' or 'letter'
export function pages(size, from = 1, to = 24) {
  const [W, H] = size === 'a4' ? [210, 297] : [215.9, 279.4], w = W / 2, h = H / 2, card = n => `<g transform="translate(${(w - 84) / 2} ${size === 'a4' ? 14 : 12})">${svg(n)}</g><text x="${w / 2}" y="${size === 'a4' ? 125 : 121}" font-size="25" font-weight="700">${n}</text><text x="${w / 2}" y="${size === 'a4' ? 134 : 130}" font-size="3.6">The black square must be 84 mm (3 5/16 in) wide</text>`, out = [];
  for (let n = from; n <= to; n += 4) out.push(`<svg viewBox="0 0 ${W} ${H}">${[0, 1, 2, 3].filter(i => n + i <= to).map(i => `<g transform="translate(${i % 2 * w} ${(i >> 1) * h})">${card(n + i)}</g>`).join('')}<path d="M${w} 0V${H}M0 ${h}H${W}" stroke="#999" stroke-width=".25" stroke-dasharray="3 3" fill="none"/></svg>`);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Floor markers ${from} to ${to}</title><style>@page{size:${W}mm ${H}mm;margin:0}body{margin:0;background:#fff}svg{display:block;width:${W}mm;height:${H}mm;break-after:page}svg:last-child{break-after:auto}text{font-family:Arial,Helvetica,sans-serif;text-anchor:middle;fill:#000}</style></head><body>${out.join('\n')}</body></html>\n`;
}
// the marker to print in plastic: a white plate (0.6 mm) with black fields on it (0.4 mm). part: 'white', 'black', or both
export function scad(n, part = 'both') {
  const sq = []; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (!white(n, x, y)) sq.push([x, 6 - y]); const font = ['0e11131519110e', '040c040404040e', '0e11010204081f', '1f02040201110e', '02060a121f0202', '1f101e0101110e', '0608101e11110e', '1f010204080808', '0e11110e11110e', '0e11110f01020c'], S = String(n), num = []; [...S].forEach((c, i) => font[+c].match(/../g).forEach((r, y) => { for (let b = 0; b < 5; b++) if (parseInt(r, 16) >> (4 - b) & 1) num.push([i * 6 + b, 6 - y]); }));
  return `// Floor marker ${n}. White plate 0.6 mm, black fields 0.4 mm: with one color change at 0.6 mm, also by hand (a pause). Matte filament is best.\npart = "${part}"; // [both, white, black]\nmodule fields(l, s) for (q = l) translate(q * s - [0.01, 0.01]) square(s + 0.02);\nif (part != "black") translate([-10, -26, 0]) cube([104, 120, 0.6]);\nif (part != "white") translate([0, 0, 0.6]) linear_extrude(0.4) { fields(${JSON.stringify(sq)}, 12); translate([42 - ${(S.length * 6 - 1)}, -23]) fields(${JSON.stringify(num)}, 2); }\n`;
}
