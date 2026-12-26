// draws a phone's picture of a drawer with the cards or pieces in its corners, for measure_test.js and the tests of the photo skill
'use strict';
const S = require('../measure_sheets.js');
// a drawer W x D from above. kind: paper size or solid; scale: how big it was printed; skip: card numbers that are not there; cam: [x, y, height, look at x, y]; turns: solid pieces turned
function photo({ W, D, kind, scale = 1, skip = [], cam, bend = 0.02, w = 2000, h = 1500, turns = [0, 0, 0, 0], swap }) {
  const solid = kind === 'solid', cards = Object.values(S.CARDS).filter(c => c.kind === kind && !skip.includes(c.n)).map(c => { const [cw, ch] = solid ? [78 * scale, 78 * scale] : S.PAPER[kind].map(v => v / 2), n = swap ? 5 - c.n : c.n; return { c, cw, ch, x: n % 2 ? 0 : W, y: n > 2 ? 0 : D, sx: n % 2 ? 1 : -1, sy: n > 2 ? 1 : -1 }; });
  const E = [W / 2 + cam[0], D / 2 + cam[1], cam[2]], un = v => { const l = Math.hypot(...v); return v.map(q => q / l); }, F = un([(cam[3] || 0) + W / 2 - E[0], (cam[4] || 0) + D / 2 - E[1], -E[2]]), X = un([-F[2], 0, F[0]]), Y = [F[1] * X[2] - F[2] * X[1], F[2] * X[0] - F[0] * X[2], F[0] * X[1] - F[1] * X[0]].map(v => -v), s = Y[1] < 0 ? -1 : 1, R = Math.hypot(w, h) / 2, f = 26 / 43.27 * 2 * R, d = new Uint8Array(3 * w * h), G = S.KINDS[kind].gap;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) { let t = 0; for (let k = 0; k < 9; k++) {
    const u = px + (k % 3 + 0.5) / 3 - w / 2, v = py + ((k / 3 | 0) + 0.5) / 3 - h / 2, m = 1 + bend * (u * u + v * v) / R / R, a = u * m / f, b = s * v * m / f, dz = F[2] + a * X[2] + b * Y[2], l = -E[2] / dz, x = E[0] + l * (F[0] + a * X[0] + b * Y[0]), y = E[1] + l * (F[1] + a * X[1] + b * Y[1]); let c = x < 0 || y < 0 || x > W || y > D ? 90 : 150 + 12 * Math.sin(x / 9) * Math.sin(y / 7);
    for (const q of cards) { const i = (x - q.x) * q.sx, j = (y - q.y) * q.sy, tip = S.KINDS[kind].tip; if (i < 0 || j < 0 || i > q.cw || j > q.ch || i + j < tip) continue; const gx = (i / scale - G) / 10, gy = (j / scale - G) / 10; c = 235; if (gx >= 0 && gy >= 0 && gx < 7 && gy < 7) { let e = q.sx > 0 ? Math.floor(gx) : 6 - Math.floor(gx), o = q.sy > 0 ? Math.floor(gy) : 6 - Math.floor(gy); for (let z = 0; z < turns[q.c.n - 1]; z++) [e, o] = [o, 6 - e]; if (!S.white(q.c.id, e, o)) c = 35; } break; } t += c; }
    d.fill(Math.round(t / 9), 3 * (py * w + px), 3 * (py * w + px) + 3); }
  return { w, h, d, n: 3 }; }
module.exports = photo;
