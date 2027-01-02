// Draws the pictures for tuning a theme (themes_tune.js) beside the page, so that the page never waits: all fronts of a cabinet in one picture, as rough or as fine as asked.
//   in:  { files }                                 the library's files, once
//        { geo, g }                                the measures of a cabinet, kept under the number g
//        { map, ref }                              the heights of a place of the person's own, packed (Topo.pack)
//        { job, ref, g, high, hex, px, cut }       hex: colors that the library does not know by itself; high: with heights (Theming.high)
//            px: the whole front at once, with so many points for each mm (left out: not asked for), for the cabinet while a finger moves something; fine: for the moment after it
//            cut: { box: [x, y, w, h], W, H, on }  a small picture of W x H points: this piece of the front, in mm, with handles and labels; on: of another surface (a drawer's side), all of it
//        { job, ref, g, field: { surface, cell } } the heights of one surface. out: { job, field }
//   out: { job, ms, color, bump, pic, hash, look, parts }
//        color, bump: the whole front, plain, and how steep it is, as artwork.js wants it (null: flat). pic: the small picture, with light and shadow. hash: the same number means the same picture
//        look: { busy, big, dark, warm }: how much goes on, how large the forms are, and the colors, in numbers that can be compared (what is calmer, what is larger: nobody has to write that down for every theme)
'use strict';
let hexes = {}; const geos = new Map(), had = new Set(); self.Filaments = { get: c => ({ hex: hexes[c] || '#888888' }) };
const script = f => { if (!had.has(f)) { importScripts(f); had.add(f); } };
// maps and globes need their measured heights; what is not there is drawn by the page itself
function lacks(ref, geo) { const at = [...had].find(f => /themes\/topo\.js/.test(f)); if (!at) return false; const file = n => at.replace('themes/topo.js', `themes/${n}.js`); if (ref.id === 'topo') { script(file('topo_places')); Topo.ensure(ref, geo); return !Topo.ready(ref, geo); } if (ref.id === 'worlds') for (const w of Worlds.need(ref, geo)) if (w !== 'sky') script(file('topo_globes/' + w)); return false; }
const lin = new Float32Array(256).map((_, v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), cbrt = Math.cbrt;
// [light, green to red, blue to yellow], as the eye has it (OKLab)
const lab = (r, g, b) => { r = lin[r]; g = lin[g]; b = lin[b]; const l = cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b), m = cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = cbrt(0.0883 * r + 0.2817 * g + 0.63 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
function looked(D, W, H, step) {
  const w = Math.floor(W / step), h = Math.floor(H / step), A = new Float32Array(w * h), known = new Map(); let hash = 2166136261, dark = 0, warm = 0, n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = 4 * (Math.floor((y + 0.5) * step) * W + Math.floor((x + 0.5) * step)), k = D[i] << 16 | D[i + 1] << 8 | D[i + 2]; let q = known.get(k); if (!q) known.set(k, q = lab(D[i], D[i + 1], D[i + 2])); A[y * w + x] = q[0] + 0.5 * q[1] + 0.5 * q[2]; dark += q[0]; warm += q[1] + q[2]; n++; hash = Math.imul(hash ^ (k >> 2), 16777619); }
  const e = []; let B = A, bw = w, bh = h; for (let s = 0; s < 4; s++) { let t = 0; for (let y = 1; y < bh - 1; y++) for (let x = 1; x < bw - 1; x++) t += Math.abs(B[y * bw + x + 1] - B[y * bw + x - 1]) + Math.abs(B[(y + 1) * bw + x] - B[(y - 1) * bw + x]); e.push(t / Math.max(1, (bw - 2) * (bh - 2))); const cw = bw >> 1, ch = bh >> 1, C = new Float32Array(cw * ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) C[y * cw + x] = (B[2 * y * bw + 2 * x] + B[2 * y * bw + 2 * x + 1] + B[(2 * y + 1) * bw + 2 * x] + B[(2 * y + 1) * bw + 2 * x + 1]) / 4; B = C; bw = cw; bh = ch; }
  return { hash: hash >>> 0, look: { busy: e[0], big: (e[2] + e[3]) / (e[0] + e[1] + 1e-6), dark: 1 - dark / n, warm: warm / n } };
}
const SLOPE = 2.5, steep = (q, cell) => { const at = (i, j) => q.H[Math.max(0, Math.min(q.h - 1, j)) * q.w + Math.max(0, Math.min(q.w - 1, i))]; return (i, j) => [(at(i + 1, j) - at(i - 1, j)) / 2 / cell, (at(i, j + 1) - at(i, j - 1)) / 2 / cell]; };      // (as in artwork.js)
const light = (dx, dy) => dx || dy ? Math.max(0.45, Math.min(1.32, 0.42 + 0.58 * (dx * 0.5 - dy * 0.5 + 0.7) / Math.sqrt(dx * dx + dy * dy + 1) / 0.7)) : 1;      // (from the upper left)
const sheet = (w, h) => { const c = new OffscreenCanvas(w, h); return [c, c.getContext('2d', { willReadFrequently: true })]; };
// all fronts: each in its own color, the pattern over them
function fronts(x, ref, geo, P) { geo.drawers.forEach((d, i) => { x.fillStyle = Themes.hexOf(P.face[i]); x.fillRect(d.x, d.y - 0.5, d.w, d.h + 1); }); x.save(); x.beginPath(); for (const d of geo.drawers) x.rect(d.x, d.y - 0.5, d.w, d.h + 1); x.clip(); Themes.draw(x, ref, 'fronts', geo); x.restore(); }
function whole(ref, geo, P, px, high, fine) {
  const W = Math.max(8, Math.round(geo.w * px)), H = Math.max(8, Math.round(geo.h * px)), [c, x] = sheet(W, H); x.fillStyle = Themes.hexOf(P.cabinet); x.fillRect(0, 0, W, H); x.setTransform(W / geo.w, 0, 0, H / geo.h, 0, 0); fronts(x, ref, geo, P); let bump = null, q = null, cell = 0;
  if (high) { cell = fine ? 0.35 : Math.max(1 / px, 0.5); q = Themes.heights(ref, 'fronts', geo, { cell }); if (q) { const w = Math.round(geo.w / cell), h = Math.round(geo.h / cell), i0 = Math.round(-q.x / cell), j0 = Math.round(-q.y / cell), B = new ImageData(w, h), f = steep(q, cell); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = 4 * ((h - 1 - j) * w + i), [dx, dy] = f(i + i0, j + j0); B.data[k] = 127.5 + 127.5 * Math.max(-1, Math.min(1, dx / SLOPE)); B.data[k + 1] = 127.5 + 127.5 * Math.max(-1, Math.min(1, dy / SLOPE)); B.data[k + 2] = B.data[k + 3] = 255; } const [o, g] = sheet(w, h); g.putImageData(B, 0, 0); bump = o.transferToImageBitmap(); } }
  const I = x.getImageData(0, 0, W, H); if (q) shade(I, W, H, q, cell, (u, v) => [(u + 0.5) * geo.w / W, geo.h - (v + 0.5) * geo.h / H]); return { bump, ...looked(I.data, W, H, Math.max(1, px)), color: c.transferToImageBitmap() };
}
// light and shadow over a picture. at: where a point of it lies in the field of heights, in mm from its lower left corner
function shade(I, W, H, q, cell, at) { const D = I.data, f = steep(q, cell); for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { const [X, Y] = at(u, v), i = Math.floor((X - q.x) / cell), j = Math.floor((Y - q.y) / cell); if (i < 1 || j < 1 || i >= q.w - 1 || j >= q.h - 1) continue; const [dx, dy] = f(i, j); if (!dx && !dy) continue; const s = light(dx, dy), k = 4 * (v * W + u); D[k] *= s; D[k + 1] *= s; D[k + 2] *= s; } }
// the outline of a fold-out handle: a D
function dee(x, h) { const b = h.h > 33 ? 9 : 7, r = h.x + h.w, l = h.y + h.h; x.beginPath(); x.moveTo(h.x, h.y); x.lineTo(h.x + 7, h.y); x.lineTo(h.x + 7, l - b - 8); x.arcTo(h.x + 7, l - b, h.x + 15, l - b, 8); x.lineTo(r - 15, l - b); x.arcTo(r - 7, l - b, r - 7, l - b - 8, 8); x.lineTo(r - 7, h.y); x.lineTo(r, h.y); x.lineTo(r, l - 15); x.arcTo(r, l, r - 15, l, 15); x.lineTo(h.x + 15, l); x.arcTo(h.x, l, h.x, l - 15, 15); x.closePath(); }
function part(ref, geo, P, { box, W, H, on }, high) {
  const [c, x] = sheet(W, H), s = on ? (on.part === 'behind' ? geo.drawers[on.drawer].groove : on.side ? geo.drawers[on.drawer].side : on === 'top' ? geo.top : geo.side) : null, b = on ? [0, 0, s.w, s.h] : box, k = Math.max(W / b[2], H / b[3]), ox = (W - b[2] * k) / 2 - b[0] * k, oy = (H - b[3] * k) / 2 - b[1] * k; x.fillStyle = Themes.hexOf(on && on.side ? P.inside[on.drawer] : P.cabinet); x.fillRect(0, 0, W, H); x.setTransform(k, 0, 0, k, ox, oy); if (on) { if (on.part !== 'behind' || ref.behind !== 'none') Themes.draw(x, ref, on, geo); return c; } fronts(x, ref, geo, P);
  if (high) { const d = geo.drawers.findIndex(d => b[1] >= d.y - 1 && b[1] + b[3] <= d.y + d.h + 1), cell = Math.max(d >= 0 ? 0.3 : 0.5, 1 / k), q = Themes.heights(ref, d >= 0 ? { drawer: d, part: 'front' } : 'fronts', geo, { cell }); if (q) { const I = x.getImageData(0, 0, W, H); shade(I, W, H, q, cell, (u, v) => [(u + 0.5 - ox) / k, geo.h - (v + 0.5 - oy) / k]); x.putImageData(I, 0, 0); } }
  geo.drawers.forEach((d, i) => { const h = d.handle, z = d.scoop, l = d.label; x.lineWidth = 0.9; x.strokeStyle = 'rgba(0,0,0,.4)'; if (z && z.w > 0) { x.fillStyle = Themes.hexOf(P.scoop[i]); x.beginPath(); x.roundRect(z.x, z.y, z.w, z.h, 5); if (ref.scoop !== 'pattern') x.fill(); x.fillStyle = 'rgba(0,0,0,.26)'; x.fill(); }
    if (h && h.w > 0) { if (h.kind === 'fold') dee(x, h); else { x.beginPath(); x.roundRect(h.x, h.y, h.w, h.h, 2); } if (h.kind !== 'fold' || ref.handle === 'plain') { x.fillStyle = Themes.hexOf(P.handle[i]); x.fill(); } x.stroke(); }
    if (l && l.w > 0) { x.fillStyle = Themes.hexOf(P.label[i]); x.beginPath(); x.roundRect(l.x, l.y, l.w, l.h, 1.5); x.fill(); x.fillStyle = Themes.hexOf(P.ink[i]); x.beginPath(); x.roundRect(l.x + l.w / 2 - 13, l.y + l.h / 2 - 1.6, 26, 3.2, 1.6); x.fill(); } });
  return c;
}
function paint({ ref, g, px, high, cut, fine }) {
  const geo = geos.get(g); if (!geo || lacks(ref, geo)) return null; const P = Themes.parts(ref, geo); if (!P) return null; const o = { parts: P, color: null, bump: null }; if (px) Object.assign(o, whole(ref, geo, P, px, high, fine));
  if (cut) { const c = part(ref, geo, P, cut, high); if (!px) Object.assign(o, looked(c.getContext('2d').getImageData(0, 0, cut.W, cut.H).data, cut.W, cut.H, Math.max(1, cut.W / 120))); o.pic = c.transferToImageBitmap(); } return o;
}
// the heights of one surface as the library gives them, for the page's own painting
function field({ ref, g, field: f }) { const geo = geos.get(g); if (!geo || lacks(ref, geo)) return null; return Themes.heights(ref, f.surface, geo, { cell: f.cell }); }
onmessage = e => { const m = e.data; if (m.files) { try { for (const f of m.files) script(f); } catch (x) { postMessage({ failed: String(x) }); } return; } if (m.geo) { geos.set(m.g, m.geo); return; } if (m.map) { Topo.unpack(m.ref, m.map); return; } if (m.hex) hexes = { ...hexes, ...m.hex }; if (m.field) { let q = null; try { q = field(m); } catch (x) { console.warn(x); } postMessage({ job: m.job, field: q, none: true }, q ? [q.H.buffer] : []); return; } const t = performance.now(); let r = null, error; try { r = paint(m); } catch (x) { error = String(x && x.stack || x); } postMessage({ job: m.job, ms: performance.now() - t, error, ...(r || { none: true }) }, r ? [r.color, r.bump, r.pic].filter(Boolean) : []); };
