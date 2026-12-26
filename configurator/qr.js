// A QR code for a short text (an address), after ISO/IEC 18004: bytes, error correction level M, the smallest size that fits.
//   QR.make(text) -> [[bool]]   rows of modules, true is dark, without the white border (leave 4 modules of white around it)
// A plain script: a global `QR` in the page, module.exports in node.
(function (root) {
'use strict';
// level M, versions 1 to 40: error correction bytes per block, number of blocks
const ECC = [10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28];
const BLOCKS = [1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49];
// modules left for data and error correction
function room(v) { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return n; }
const total = v => Math.floor(room(v) / 8), dataBytes = v => total(v) - ECC[v - 1] * BLOCKS[v - 1];
// numbers modulo x^8 + x^4 + x^3 + x^2 + 1
const mul = (a, b) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 0x11d; z ^= (b >>> i & 1) * a; } return z; };
function check(data, n) {
  const g = new Array(n).fill(0); g[n - 1] = 1; let r = 1;
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { g[j] = mul(g[j], r); if (j + 1 < n) g[j] ^= g[j + 1]; } r = mul(r, 2); }
  const out = new Array(n).fill(0); for (const b of data) { const f = b ^ out.shift(); out.push(0); g.forEach((c, i) => { out[i] ^= mul(c, f); }); }
  return out;
}
const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x, y) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

function make(text) {
  // a long row of digits at the end goes by threes, 10 bits each; everything before it as bytes
  const num = (/\d{12,}$/.exec(text) || [''])[0], bytes = [...new TextEncoder().encode(text.slice(0, text.length - num.length))]; let v = 1;
  const need = v => 4 + (v < 10 ? 8 : 16) + 8 * bytes.length + (num ? 4 + (v < 10 ? 10 : v < 27 ? 12 : 14) + Math.ceil(num.length * 10 / 3) : 0);
  while (v <= 40 && need(v) > 8 * dataBytes(v)) v++;
  if (v > 40) throw new Error('too long');
  // the text as bits, filled up
  const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >>> i & 1); }, cap = 8 * dataBytes(v);
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); for (const b of bytes) put(b, 8);
  if (num) { put(1, 4); put(num.length, v < 10 ? 10 : v < 27 ? 12 : 14); for (let i = 0; i < num.length; i += 3) { const g = num.slice(i, i + 3); put(+g, [0, 4, 7, 10][g.length]); } }
  put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8); for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) put(p, 8);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  // blocks, each with its error correction; then all first bytes, all second bytes...
  const nb = BLOCKS[v - 1], ne = ECC[v - 1], all = total(v), short = nb - all % nb, len = Math.floor(all / nb) - ne, D = [], C = []; let k = 0;
  for (let i = 0; i < nb; i++) { const d = data.slice(k, k += len + (i < short ? 0 : 1)); D.push(d); C.push(check(d, ne)); }
  const out = []; for (let i = 0; i <= len; i++) for (const d of D) if (i < d.length) out.push(d[i]); for (let i = 0; i < ne; i++) for (const c of C) out.push(c[i]);
  // the fixed patterns
  const N = 4 * v + 17, M = Array.from({ length: N }, () => new Array(N).fill(false)), F = Array.from({ length: N }, () => new Array(N).fill(false));
  const set = (x, y, on) => { M[y][x] = !!on; F[y][x] = true; };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const r = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < N && y >= 0 && y < N) set(x, y, r !== 2 && r !== 4); }
  if (v > 1) {
    const n = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, at = [6]; for (let p = N - 7; at.length < n; p -= step) at.splice(1, 0, p);
    at.forEach((x, i) => at.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  }
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1f25; const w = v << 12 | r; for (let i = 0; i < 18; i++) { const b = w >>> i & 1, a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, b); set(c, a, b); } }
  const format = m => {                          // level M is 0
    let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const w = (m << 10 | r) ^ 0x5412, b = i => w >>> i & 1;
    for (let i = 0; i <= 5; i++) set(8, i, b(i)); set(8, 7, b(6)); set(8, 8, b(7)); set(7, 8, b(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, b(i));
    for (let i = 0; i < 8; i++) set(N - 1 - i, 8, b(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, b(i)); set(8, N - 8, true);
  };
  format(0);
  // the data in two-wide columns, up and down
  let i = 0; for (let right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let q = 0; q < N; q++) for (let j = 0; j < 2; j++) { const x = right - j, y = (right + 1 & 2) === 0 ? N - 1 - q : q; if (!F[y][x] && i < out.length * 8) { M[y][x] = !!(out[i >>> 3] >>> 7 - (i & 7) & 1); i++; } } }
  // the mask that leaves the calmest picture
  const flip = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && MASK[m](x, y) === 0) M[y][x] = !M[y][x]; };
  let best = 0, low = Infinity; for (let m = 0; m < 8; m++) { flip(m); format(m); const p = penalty(M); if (p < low) { low = p; best = m; } flip(m); }
  flip(best); format(best);
  return M;
}
function penalty(M) {
  const N = M.length; let p = 0, dark = 0;
  const row = l => { let run = 1; const s = l.map(x => x ? 1 : 0).join(''); for (let i = 1; i <= N; i++) { if (i < N && l[i] === l[i - 1]) run++; else { if (run >= 5) p += run - 2; run = 1; } } for (const w of ['10111010000', '00001011101']) for (let k = s.indexOf(w); k >= 0; k = s.indexOf(w, k + 1)) p += 40; };
  for (let i = 0; i < N; i++) { row(M[i]); row(M.map(r => r[i])); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (M[y][x]) dark++; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) p += 3; }
  return p + Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10;
}
const api = { make };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.QR = api;
})(typeof self !== 'undefined' ? self : this);
