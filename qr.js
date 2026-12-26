// A QR code for a short text (an address), after ISO/IEC 18004: the smallest size that fits. Digits, capitals and other characters are written in the mix of
// ways that takes the least room.
//   QR.make(text, level) -> [[bool]]   rows of modules, true is dark, without the white border (leave 4 modules of white around it)
//   QR.size(text, level) -> number     modules along one side
//   level   'M' (the default): still reads with 15 % of it damaged; 'L': 7 %, smaller
// A plain script: a global `QR` in the page, module.exports in node.
(function (root) {
'use strict';
// versions 1 to 40: error correction bytes per block, number of blocks; id: the level's number in the code
const M = { id: 0, ecc: [10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],
  blocks: [1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49] };
const L = { id: 1, ecc: [7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
  blocks: [1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25] };
const LEVELS = { M, L };
// modules left for data and error correction
function room(v) { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return n; }
const total = v => Math.floor(room(v) / 8), dataBytes = (v, l) => total(v) - l.ecc[v - 1] * l.blocks[v - 1];
// numbers modulo x^8 + x^4 + x^3 + x^2 + 1
const mul = (a, b) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 0x11d; z ^= (b >>> i & 1) * a; } return z; };
function check(data, n) {
  const g = new Array(n).fill(0); g[n - 1] = 1; let r = 1;
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { g[j] = mul(g[j], r); if (j + 1 < n) g[j] ^= g[j + 1]; } r = mul(r, 2); }
  const out = new Array(n).fill(0); for (const b of data) { const f = b ^ out.shift(); out.push(0); g.forEach((c, i) => { out[i] ^= mul(c, f); }); }
  return out;
}
const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x, y) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

// ---- three ways to write a stretch of text: digits, 45 signs (no small letters), bytes. n: how many bits its length takes, by the size of the code
const SIGNS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
const WAYS = [
  { mark: 1, n: [10, 12, 14], can: b => b >= 48 && b <= 57, bits: k => 10 * Math.floor(k / 3) + [0, 4, 7][k % 3] },
  { mark: 2, n: [9, 11, 13], can: b => b < 128 && SIGNS.includes(String.fromCharCode(b)), bits: k => 11 * (k >> 1) + 6 * (k & 1) },
  { mark: 4, n: [8, 16, 16], can: () => true, bits: k => 8 * k }];
// the cheapest split of the bytes: [{way, from, to}] and its bits. Every sign costs a sixth of a bit's multiple, so sums stay whole; group: 0 to version 9, 1 to 26, 2 to 40
const COST = [20, 33, 48];
const sixth = x => Math.ceil(x / 6) * 6;
function split(bytes, group) {
  let best = WAYS.map((w, i) => ({ c: 6 * (4 + w.n[group]), from: [i, 0, null] }));      // [way, its start, what stands before it]
  bytes.forEach((b, k) => {
    const on = WAYS.map((w, i) => w.can(b) ? { c: best[i].c + COST[i], from: best[i].from } : { c: Infinity, from: null });
    best = on.map((x, i) => { let y = x; on.forEach((o, j) => { if (j === i || o.c === Infinity) return; const c = sixth(o.c) + 6 * (4 + WAYS[i].n[group]); if (c < y.c) y = { c, from: [i, k + 1, o.from] }; }); return y; });
  });
  let e = best.reduce((a, b) => b.c < a.c ? b : a).from, to = bytes.length; const parts = [];
  while (e) { if (e[1] < to || !bytes.length) parts.unshift({ way: WAYS[e[0]], from: e[1], to }); to = e[1]; e = e[2]; }
  return { parts, bits: parts.reduce((a, p) => a + 4 + p.way.n[group] + p.way.bits(p.to - p.from), 0) };
}
const group = v => v < 10 ? 0 : v < 27 ? 1 : 2;
function fit(text, level) {
  const l = LEVELS[level || 'M'], bytes = [...new TextEncoder().encode(text)], ways = []; let v = 1;
  const at = g => ways[g] || (ways[g] = split(bytes, g)), fits = () => { const { parts, bits } = at(group(v)); return bits <= 8 * dataBytes(v, l) && parts.every(p => p.to - p.from < 1 << p.way.n[group(v)]); };
  while (v <= 40 && !fits()) v++;
  if (v > 40) throw new Error('too long');
  return { l, bytes, v, parts: at(group(v)).parts };
}
const size = (text, level) => 4 * fit(text, level).v + 17;

function make(text, level) {
  const { l, bytes, v, parts } = fit(text, level);
  // the text as bits, filled up
  const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >>> i & 1); }, cap = 8 * dataBytes(v, l);
  for (const { way, from, to } of parts) {
    const b = bytes.slice(from, to); put(way.mark, 4); put(b.length, way.n[group(v)]);
    if (way.mark === 4) for (const x of b) put(x, 8);
    else if (way.mark === 1) for (let i = 0; i < b.length; i += 3) { const t = b.slice(i, i + 3); put(t.reduce((a, x) => a * 10 + x - 48, 0), 3 * t.length + 1); }
    else for (let i = 0; i < b.length; i += 2) { const t = b.slice(i, i + 2).map(x => SIGNS.indexOf(String.fromCharCode(x))); put(t.length > 1 ? t[0] * 45 + t[1] : t[0], t.length > 1 ? 11 : 6); }
  }
  put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8); for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) put(p, 8);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  // blocks, each with its error correction; then all first bytes, all second bytes...
  const nb = l.blocks[v - 1], ne = l.ecc[v - 1], all = total(v), short = nb - all % nb, len = Math.floor(all / nb) - ne, D = [], C = []; let k = 0;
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
  const format = mask => {
    const m = l.id << 3 | mask; let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const w = (m << 10 | r) ^ 0x5412, b = i => w >>> i & 1;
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
const api = { make, size };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.QR = api;
})(typeof self !== 'undefined' ? self : this);
