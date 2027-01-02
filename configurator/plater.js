// Plater: turns print-oriented part meshes into one Bambu Studio multi-plate 3MF.
//   parseSTL(bytes)                   binary STL -> indexed mesh, recentred (bbox centre at x = y = 0, bottom at z = 0)
//   pack(items, bed, opts)            MaxRects plating with 90° turns about Z; returns plates of placements
//   build3MF(spec)                    the 3MF package files (model, Bambu plate metadata, parts list)
//   zip(files, deflateRaw)            a ZIP archive (deflate where it helps)
// A plain script: a global `Plater` in the page, and module.exports for the Node test harness.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports;

// ---------------------------------------------------------------- STL
// centre: recentre by this [x, y, z0] instead of the mesh's own bbox (parts that must keep a shared origin)
function parseSTL(bytes, centre) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const n = dv.getUint32(80, true);
  if (84 + 50 * n !== u8.byteLength) throw new Error('not a binary STL');
  const key = new Map(), V = [], T = new Uint32Array(3 * n);
  let t = 0;
  for (let i = 0; i < n; i++) {
    const o = 84 + 50 * i + 12;
    for (let j = 0; j < 3; j++) {
      const x = dv.getFloat32(o + 12 * j, true), y = dv.getFloat32(o + 12 * j + 4, true), z = dv.getFloat32(o + 12 * j + 8, true);
      const k = Math.round(x * 1e4) + ',' + Math.round(y * 1e4) + ',' + Math.round(z * 1e4);
      let vi = key.get(k);
      if (vi === undefined) { vi = V.length / 3; key.set(k, vi); V.push(x, y, z); }
      T[t++] = vi;
    }
  }
  // drop triangles that collapsed in the merge
  const keep = [];
  for (let i = 0; i < T.length; i += 3) if (T[i] !== T[i + 1] && T[i + 1] !== T[i + 2] && T[i] !== T[i + 2]) keep.push(T[i], T[i + 1], T[i + 2]);
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < V.length; i += 3) for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], V[i + a]); max[a] = Math.max(max[a], V[i + a]); }
  const c = centre || [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, min[2]];
  const Vf = new Float32Array(V.length);
  for (let i = 0; i < V.length; i += 3) { Vf[i] = V[i] - c[0]; Vf[i + 1] = V[i + 1] - c[1]; Vf[i + 2] = V[i + 2] - c[2]; }
  return { V: Vf, T: Uint32Array.from(keep), size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]], centre: c };
}

// a drawer that was cut into bodies (partsPlan: cut): its size and its middle are those of all of them together, not of the one that is left
function joined(mesh) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity], all = [mesh, ...mesh.subs]; for (const { V } of all) for (let i = 0; i < V.length; i++) { const a = i % 3; if (V[i] < min[a]) min[a] = V[i]; if (V[i] > max[a]) max[a] = V[i]; }
  const c = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, min[2]], size = max.map((v, a) => v - min[a]), centre = mesh.centre.map((v, a) => v + c[a]); for (const m of all) { for (let i = 0; i < m.V.length; i++) m.V[i] -= c[i % 3]; m.centre = centre; } mesh.size = size; return mesh;
}
// a part whose bodies reach further than its first one: a drawer in several colors, a bottom with its supports
const spread = e => !!(e.over && e.over.drawer_apart) || (e.subs || []).some(s => /_supports$/.test(s.part));
// ---------------------------------------------------------------- plating (MaxRects, best short side fit)
function Bin(W, H) { this.free = [{ x: 0, y: 0, w: W, h: H }]; }
Bin.prototype.find = function (w, h) {
  let best = null;
  for (const r of this.free) for (const [ww, hh, rot] of [[w, h, 0], [h, w, 90]]) {
    if (ww > r.w + 1e-9 || hh > r.h + 1e-9) continue;
    const s = Math.min(r.w - ww, r.h - hh), l = Math.max(r.w - ww, r.h - hh);
    if (!best || s < best.s || (s === best.s && l < best.l)) best = { x: r.x, y: r.y, w: ww, h: hh, rot, s, l };
  }
  return best;
};
Bin.prototype.place = function (n) {
  const out = [];
  for (const r of this.free) {
    if (n.x >= r.x + r.w || n.x + n.w <= r.x || n.y >= r.y + r.h || n.y + n.h <= r.y) { out.push(r); continue; }
    if (n.x > r.x) out.push({ x: r.x, y: r.y, w: n.x - r.x, h: r.h });
    if (n.x + n.w < r.x + r.w) out.push({ x: n.x + n.w, y: r.y, w: r.x + r.w - n.x - n.w, h: r.h });
    if (n.y > r.y) out.push({ x: r.x, y: r.y, w: r.w, h: n.y - r.y });
    if (n.y + n.h < r.y + r.h) out.push({ x: r.x, y: n.y + n.h, w: r.w, h: r.y + r.h - n.y - n.h });
  }
  // drop free rects contained in others
  this.free = out.filter((a, i) => !out.some((b, j) => j !== i && a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w &&
                                                  a.y + a.h <= b.y + b.h && (j < i || a.x !== b.x || a.y !== b.y || a.w !== b.w || a.h !== b.h)));
};

// Open parts: a floor base is a ring, a lock frame a U. solid: what such a part really covers of its box, as rectangles [x, y, w, d] from the box's lower left corner; undefined where nearly all of it is covered.
// Other parts and the prime tower may stand in the openings. Everything on a plate prints layer by layer, so what is taller beside them does not matter. The outline is that of all layers together
const OPEN = 24, C = 2;      // mm: an opening has at least this on each side; and the raster
// marks what a mesh covers of a raster of C mm; move: from the mesh to the raster (mm)
function cover(full, nx, ny, mesh, move) {
  for (const m of [mesh, ...(mesh.subs || [])]) for (let i = 0; i < m.T.length; i += 3) {
    const p = [0, 1, 2].map(j => move(m.V[3 * m.T[i + j]], m.V[3 * m.T[i + j] + 1]));
    const lo = Math.max(0, Math.floor(Math.min(p[0][1], p[1][1], p[2][1]) / C)), hi = Math.min(ny - 1, Math.floor(Math.max(p[0][1], p[1][1], p[2][1]) / C));
    for (let r = lo; r <= hi; r++) {      // what the triangle covers of each strip of the plate
      let l = Infinity, h = -Infinity; const see = v => { if (v < l) l = v; if (v > h) h = v; };
      for (let j = 0; j < 3; j++) {
        const [ax, ay] = p[j], [bx, by] = p[(j + 1) % 3];
        if (ay >= r * C && ay <= (r + 1) * C) see(ax);
        for (const e of [r * C, (r + 1) * C]) if ((ay - e) * (by - e) < 0) see(ax + (bx - ax) * (e - ay) / (by - ay));
      }
      for (let c = Math.max(0, Math.floor(l / C)); c <= Math.min(nx - 1, Math.floor(h / C)); c++) full[r * nx + c] = 1;
    }
  }
}
function solidOf(mesh) {
  const [w, d] = mesh.size; if (w < 60 || d < 60) return undefined; const nx = Math.ceil(w / C), ny = Math.ceil(d / C), full = new Uint8Array(nx * ny), holes = []; cover(full, nx, ny, mesh, (a, b) => [a + w / 2, b + d / 2]);
  while (holes.length < 4) {      // the biggest empty rectangle, then the next one
    let best = null; const up = new Int32Array(nx + 1);
    for (let r = 0; r < ny; r++) {
      const st = []; for (let c = 0; c <= nx; c++) { up[c] = c < nx && !full[r * nx + c] ? up[c] + 1 : 0; let from = c; while (st.length && st[st.length - 1][1] >= up[c]) { const [a, h] = st.pop(); from = a; if (h * C >= OPEN && (c - a) * C >= OPEN && (!best || h * (c - a) > best.n)) best = { n: h * (c - a), c: a, r: r - h + 1, w: c - a, h }; } st.push([from, up[c]]); }
    }
    if (!best || best.n * C * C < 1200) break; for (let r = best.r; r < best.r + best.h; r++) full.fill(1, r * nx + best.c, r * nx + best.c + best.w);
    holes.push([best.c * C, best.r * C, Math.min(w, (best.c + best.w) * C), Math.min(d, (best.r + best.h) * C)]);
  }
  if (holes.reduce((a, h) => a + (h[2] - h[0]) * (h[3] - h[1]), 0) < 0.1 * w * d) return undefined;
  const ys = [...new Set([0, d, ...holes.flatMap(h => [h[1], h[3]])])].sort((a, b) => a - b), out = []; let open = [];
  for (let i = 0; i + 1 < ys.length; i++) {
    const row = []; let x = 0; for (const h of holes.filter(h => h[1] <= ys[i] && h[3] >= ys[i + 1]).sort((a, b) => a[0] - b[0])) { if (h[0] > x) row.push([x, h[0]]); x = Math.max(x, h[2]); } if (x < w) row.push([x, w]);
    open = row.map(([a, b]) => { const o = open.find(o => o[0] === a && o[0] + o[2] === b); if (o) { o[3] = ys[i + 1] - o[1]; return o; } const n = [a, ys[i], b - a, ys[i + 1] - ys[i]]; out.push(n); return n; });
  }
  return out.map(r => r.map(v => Math.round(v * 100) / 100));
}
// the same rectangles where the part lies: { x, y, rot } its center, { w, d, solid } the part; [{ x, y, w, d }], centers too
const barsOf = (s, it) => {
  const r = s.rot === 90, W = r ? it.d : it.w, D = r ? it.w : it.d; if (!it.solid) return [{ x: s.x, y: s.y, w: W, d: D }];
  return it.solid.map(([x, y, w, d]) => r ? [it.d - y - d, x, d, w] : [x, y, w, d]).map(([x, y, w, d]) => ({ x: s.x - W / 2 + x + w / 2, y: s.y - D / 2 + y + d / 2, w, d }));
};
const areaOf = it => it.solid ? it.solid.reduce((a, r) => a + r[2] * r[3], 0) : it.w * it.d;
// takes the place n (found with bin.find) for a part that starts there; m: the edge the bin leaves free
const settle = (bin, n, it, gap) => { if (!it.solid) return bin.place(n); for (const b of barsOf({ rot: n.rot, x: n.x + (n.w - gap) / 2, y: n.y + (n.h - gap) / 2 }, it)) bin.place({ x: b.x - b.w / 2, y: b.y - b.d / 2, w: b.w + gap, h: b.d + gap }); };

// items: [{w, d, ref, solid}] footprints (x by y, mm). bed: {w, d}. Returns {plates: [[{ref, x, y, rot}]], oversize: [ref]}
// with x, y the footprint centre in plate coordinates (0..bed.w, 0..bed.d). Parts that only fit inside the normal
// edge margin get plates of their own packed with a 0.2 mm margin (a 7×7 panel is 327 mm on a 330 mm bed); parts bigger
// than the bed itself get a plate each, centred, and are reported in `oversize`.
function pack(items, bed, opts) {
  const margin = (opts && opts.margin) || 5, gap = (opts && opts.gap) || 4, tight = 0.2;
  const fits = (it, m) => { const W = bed.w - 2 * m, H = bed.d - 2 * m; return (it.w <= W && it.d <= H) || (it.d <= W && it.w <= H); };
  // opts.tries: also try that many shuffled orders and keep the one with the fewest plates; opts.reserve: keep a corner
  // of every plate free for the prime tower
  const group = (list, m) => {
    let best = null, seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const least = Math.ceil(list.reduce((a, it) => a + (it.solid ? areaOf(it) : (it.w + gap) * (it.d + gap)), 0) / ((bed.w - 2 * m + gap) * (bed.d - 2 * m + gap)));
    for (let t = 0; t < ((opts && opts.tries) || 1); t++) {
      const p = group1(list, m, t ? () => rnd() * 0.9 + 0.1 : null); if (p && (!best || p.length < best.length)) best = p;
      if (best && best.length <= least) break;
    }
    return best || [];
  };
  const group1 = (list, m, noise) => {
    const W = bed.w - 2 * m + gap, H = bed.d - 2 * m + gap, plates = [];
    const key = new Map(list.map(it => [it, noise ? Math.max(it.w, it.d) * noise() : 0]));
    let rest = list.slice().sort((a, b) => noise ? key.get(b) - key.get(a) : Math.max(b.w, b.d) - Math.max(a.w, a.d) || b.w * b.d - a.w * a.d);
    while (rest.length) {
      const bin = new Bin(W, H), here = [], left = [];
      if (opts && opts.no) for (const [x0, y0, x1, y1] of opts.no) bin.place({ x: x0 - m, y: y0 - m, w: x1 - x0 + gap, h: y1 - y0 + gap });      // (areas that must stay free)
      if (opts && opts.reserve) bin.place({ x: W - gap - 62, y: 0, w: 62 + gap, h: 62 + gap });
      for (const it of rest) {
        const n = bin.find(it.w + gap, it.d + gap);
        if (!n) { left.push(it); continue; }
        settle(bin, n, it, gap);
        here.push({ ref: it.ref, rot: n.rot, x: m + n.x + (n.w - gap) / 2, y: m + n.y + (n.h - gap) / 2 });
      }
      if (!here.length) return null;   // an item that doesn't fit beside the reserved corner
      plates.push(here);
      rest = left;
    }
    return plates;
  };
  const normal = items.filter(it => fits(it, margin)), close = items.filter(it => !fits(it, margin) && fits(it, tight));
  const over = items.filter(it => !fits(it, tight));
  // What takes the whole plate and is open: smaller parts go into it first, with the usual edge around them. opts.fill: more of these, for a part of the bed only (opts.out: [x0, x1] of it); what finds no room comes back as `left`
  const fill = (opts && opts.fill) || [], hosts = [...close, ...(fill.length || (opts && opts.reserve) ? normal : [])].filter(it => it.solid), inside = [], gone = new Set();
  for (const h of hosts) {
    const l = [...normal.filter(it => !hosts.includes(it)), ...fill].filter(it => !gone.has(it)); if (!l.length) break;
    const m = close.includes(h) ? tight : margin, W = bed.w - 2 * m + gap, H = bed.d - 2 * m + gap, e = margin - m, [x0, x1] = (opts && opts.out) || [0, bed.w], empty = new Bin(W, H), block = (x, y, x2, y2) => { if (x2 > x && y2 > y) empty.place({ x, y, w: x2 - x, h: y2 - y }); };
    for (const [a, b, c, d] of (opts && opts.no) || []) block(a - m, b - m, c - m + gap, d - m + gap); const n = empty.find(h.w + gap, h.d + gap); if (!n) continue; settle(empty, n, h, gap);
    block(0, 0, Math.max(e, x0 - m + (x0 && margin)), H); block(Math.min(W - e, x1 - m + gap - (x1 < bed.w ? margin : 0)), 0, W, H); block(0, 0, W, e); block(0, H - e, W, H);
    if (opts && opts.reserve) { const t = empty.find(INNER + gap, INNER + gap); if (t) empty.place(t); }
    let best = null, seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let t = 0; t < Math.min(20, (opts && opts.tries) || 1); t++) {
      const bin = new Bin(W, H), key = new Map(l.map(it => [it, Math.max(it.w, it.d) * (t ? rnd() * 0.9 + 0.1 : 1)])), here = []; bin.free = empty.free.slice(); let sum = 0;
      for (const it of l.slice().sort((a, b) => key.get(b) - key.get(a) || b.w * b.d - a.w * a.d)) { const q = bin.find(it.w + gap, it.d + gap); if (!q) continue; settle(bin, q, it, gap); sum += areaOf(it); here.push([it, { ref: it.ref, rot: q.rot, x: m + q.x + (q.w - gap) / 2, y: m + q.y + (q.h - gap) / 2 }]); }
      if (!best || sum > best.sum) best = { sum, here }; if (here.length === l.length) break;
    }
    if (!best.here.length) continue; gone.add(h); best.here.forEach(x => gone.add(x[0])); inside.push([{ ref: h.ref, rot: n.rot, x: m + n.x + (n.w - gap) / 2, y: m + n.y + (n.h - gap) / 2 }, ...best.here.map(x => x[1])]);
  }
  const still = l => l.filter(it => !gone.has(it)), plates = [...group(still(normal), margin), ...group(still(close), tight), ...inside];
  for (const it of over) plates.push([{ ref: it.ref, rot: it.w > bed.w && it.d <= bed.w ? 90 : 0, x: bed.w / 2, y: bed.d / 2 }]);
  return { plates, oversize: over.map(it => it.ref), left: still(fill) };
}

// Bambu Studio lays plates out in a grid: columns from the plate count, each plate the bed size plus a fifth apart.
function plateColumns(n) { const v = Math.sqrt(n), r = Math.round(v); return v > r ? r + 1 : r; }
function plateOrigin(i, n, bed) {
  const cols = plateColumns(n);
  return [(i % cols) * bed.w * 1.2, -Math.floor(i / cols) * bed.d * 1.2];
}

// ---------------------------------------------------------------- 3MF
const xmlEsc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
const TRIES = 1500;      // packing orders tried per colour (layout's repack)
// Pack for a printer (fit.js BEDS). bed.both / bed.reach: the x range both nozzles, or one nozzle, can print (H2D, H2C):
// parts go where both reach if they fit there, else within one nozzle's reach. bed.corner: [w, d] at the front left that
// the printer can't use (P1, X1): plates are mirrored or moved clear of it.
function packFor(items, bed, opts) {
  const part = {}; items.forEach(it => { part[it.ref] = it; });
  let res;
  if (bed.no) return packAround(items, bed, opts);
  if (bed.both) {
    const [a, b] = bed.both, [r0, r1] = bed.reach, inner = { w: b - a, d: bed.d }, one = { w: r1 - r0, d: bed.d };
    const ok = it => (it.w <= inner.w - 0.4 && it.d <= bed.d - 0.4) || (it.d <= inner.w - 0.4 && it.w <= bed.d - 0.4);
    const q = pack(items.filter(it => !ok(it)), one, { ...opts, fill: items.filter(ok), out: [a - r0, b - r0] }), p = pack(q.left, inner, opts);
    const move = (r, dx) => r.plates.map(pl => pl.map(s => ({ ...s, x: s.x + dx })));
    res = { plates: [...move(p, a), ...move(q, r0)], oversize: [...p.oversize, ...q.oversize] };
  } else res = pack(items, bed, opts);
  if (!bed.corner) return res;
  const [cw, cd] = bed.corner, size = s => s.rot === 90 ? [part[s.ref].d, part[s.ref].w] : [part[s.ref].w, part[s.ref].d];
  // (0.1: Bambu Studio does not slice a plate with a part that touches this corner, "too close to exclusion area". 0.05 is enough for it)
  const blocked = s => { const [w, d] = size(s); return s.x - w / 2 < cw + 0.1 && s.y - d / 2 < cd + 0.1; };
  // (an open part is not the same in a mirror: what stands in it may not touch it there)
  const apart = pl => { const l = pl.map(s => barsOf(s, part[s.ref])); return !pl.some(s => part[s.ref].solid) || l.every((a, i) => l.every((b, j) => j <= i || a.every(p => b.every(q => Math.abs(p.x - q.x) >= (p.w + q.w) / 2 + 3.9 || Math.abs(p.y - q.y) >= (p.d + q.d) / 2 + 3.9)))); };
  const clear = pl => {
    const lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
    for (const s of pl) { const [w, d] = size(s); lo[0] = Math.min(lo[0], s.x - w / 2); lo[1] = Math.min(lo[1], s.y - d / 2); hi[0] = Math.max(hi[0], s.x + w / 2); hi[1] = Math.max(hi[1], s.y + d / 2); }
    const dx = Math.max(0, bed.w - 0.2 - hi[0]), dy = Math.max(0, bed.d - 0.2 - hi[1]);
    const tries = [];
    for (const fx of [0, 1]) for (const fy of [0, 1]) tries.push(pl.map(s => ({ ...s, x: fx ? bed.w - s.x : s.x, y: fy ? bed.d - s.y : s.y })));
    tries.push(pl.map(s => ({ ...s, x: s.x + dx })), pl.map(s => ({ ...s, y: s.y + dy })), pl.map(s => ({ ...s, x: s.x + dx, y: s.y + dy })));
    if (pl.length === 1) { const [w, d] = size(pl[0]); if (d <= bed.w - 0.4 && w <= bed.d - 0.4) tries.push([{ ...pl[0], rot: pl[0].rot === 90 ? 0 : 90, x: bed.w - 0.2 - d / 2, y: bed.d - 0.2 - w / 2 }]); }
    return tries.find(t => !t.some(blocked) && apart(t));
  };
  const plates = [], moved = [];
  for (const pl of res.plates) {
    const c = clear(pl);
    if (c) { plates.push(c); continue; }
    if (pl.length === 1 || (pl.some(s => part[s.ref].solid) && pl.filter(blocked).every(s => !clear([s])))) { plates.push(pl); continue; }     // (a part that can't avoid the corner at all)
    const rest = pl.filter(s => !blocked(s)); moved.push(...pl.filter(blocked)); if (rest.length) plates.push(rest);
  }
  for (const s of moved) { const [w, d] = size(s), pl = [{ ...s, x: bed.w - Math.min(5, (bed.w - w) / 2) - w / 2, y: bed.d - Math.min(5, (bed.d - d) / 2) - d / 2 }]; plates.push(clear(pl) || pl); }
  return { plates, oversize: res.oversize };
}

// Printers with areas that must stay free (bed.no). A gap of 4 mm is kept to them as to other parts; a part that only fits closer gets a plate of its own there
function packAround(items, bed, opts) {
  const close = no => ({ ...opts, no }), size = new Map(items.map(it => [it.ref, it])), m = (opts && opts.margin) || 5, roomy = [], tight = [], over = [], room = (it, e, g) => {
    const W = bed.w - e, D = bed.d - e;
    for (const [a, b, rot] of [[it.w, it.d, 0], [it.d, it.w, 90]]) { const X = [e, W - a], Y = [e, D - b]; for (const [x0, y0, x1, y1] of bed.no) { X.push(x1 + g, x0 - g - a); Y.push(y1 + g, y0 - g - b); }
      for (const x of X) for (const y of Y) if (x >= e - 1e-6 && y >= e - 1e-6 && x + a <= W + 1e-6 && y + b <= D + 1e-6 && bed.no.every(([x0, y0, x1, y1]) => x + a <= x0 - g + 1e-6 || x >= x1 + g - 1e-6 || y + b <= y0 - g + 1e-6 || y >= y1 + g - 1e-6)) return { ref: it.ref, rot, x: x + a / 2, y: y + b / 2 }; }
    return null; };
  for (const it of items) { if (room(it, m, 4)) roomy.push(it); else { const s = room(it, 0.2, 0.2); if (s) tight.push([s]); else over.push([{ ref: it.ref, rot: it.w > bed.w && it.d <= bed.w ? 90 : 0, x: bed.w / 2, y: bed.d / 2 }]); } }
  const p = pack(roomy, bed, close(bed.no));
  return { plates: [...p.plates, ...tight, ...over], oversize: [...p.oversize, ...over.map(s => s[0].ref)] };
}

const num = v => { const r = Math.round(v * 1e4) / 1e4; return Object.is(r, -0) ? '0' : String(r); };

// more: profiles/more/<id>.json; the name of the preset for a filament of another maker, or undefined (A1 mini and A2L: none for ABS and ASA)
const presetOf = (more, f) => more.lines[String(f.orca || '').replace(/\s*@.*/, '')] || more.families[f.material] || more.families[f.family];
// Bambu Studio project settings for a printer's own profiles (configurator/profiles/<id>.json, made by tools/make_filaments.py):
// without them a 3MF only names filament numbers, and the parts take whatever colours the open project has.
// fils: [Filaments.get(code)], filament 1 first; prof.filaments: Bambu's type id -> preset (all but GFA00: only what differs from it, null = not there); prof.more: the same for filaments of other makers (profiles/more/<id>.json), where one of them is used; towers: [[x, y]] per plate (the prime tower).
function projectSettings(prof, fils, towers) {
  const others = f => { const m = prof.more; return m ? m.filaments[presetOf(m, f) || m.families.PLA] : {}; };
  const preset = (id, f) => Object.fromEntries(Object.entries({ ...prof.filaments.GFA00, ...(id === 'GFA00' ? {} : prof.filaments[id] || (f.maker ? others(f) : {})) }).filter(([, v]) => v !== null));
  const F = fils.map(f => preset(f.type, f)), n = F.length, col = fils.map(f => f.hex.toUpperCase()), out = { ...prof.base };
  for (const k of new Set(F.flatMap(f => Object.keys(f)))) {
    if (k === 'name' || k === 'filament_id') continue;
    const v = F.map(f => k in f ? f[k] : F.find(g => k in g)[k]);
    out[k] = v.every(Array.isArray) ? v.flat() : v[0];
  }
  const L = c => 0.3 * parseInt(c.slice(1, 3), 16) / 255 + 0.59 * parseInt(c.slice(3, 5), 16) / 255 + 0.11 * parseInt(c.slice(5, 7), 16) / 255;
  const purge = (a, b) => a === b ? 0 : Math.round(180 + 380 * Math.max(0, L(b) - L(a)) + 60 * Math.abs(L(a) - L(b)));   // more into a light colour from a dark one
  const nz = prof.base.nozzle_diameter.length, S = (v, k) => Array(k).fill(v);
  return Object.assign(out, {
    from: 'project', name: 'project_settings', version: '02.09.02.60', printer_settings_id: prof.machine, print_settings_id: prof.process,
    filament_settings_id: F.map(f => f.name), filament_ids: F.map(f => f.filament_id || ''), filament_colour: col, filament_multi_colour: col, filament_colour_type: S('1', n),
    filament_self_index: F.flatMap((f, i) => S(String(i + 1), (f.filament_extruder_variant || ['']).length)),
    filament_map: S('1', n), filament_map_mode: 'Auto For Flush', curr_bed_type: 'Textured PEI Plate',
    flush_volumes_matrix: S(0, nz).flatMap(() => col.flatMap(a => col.map(b => String(purge(a, b))))), flush_volumes_vector: S('140', 2 * n), flush_multiplier: S('1', nz),
    different_settings_to_system: S('', n + 2), inherits_group: S('', n + 2),
    ...(towers ? { wipe_tower_x: towers.map(t => num(t[0])), wipe_tower_y: towers.map(t => num(t[1])) } : {}),
  });
}

// A free spot for the prime tower on a plate: rects [{x, y, w, d}] (centres), returns its lower-left corner or null.
const TOWER = 50;
function towerSpot(rects, bed, near = 3, size = TOWER) {      // near: the gap to the parts; size: with 60, what it returns is the corner of the tower itself
  const x1 = (bed.both ? bed.both[1] : bed.w) - 8, x0 = (bed.both ? bed.both[0] : 0) + 8;
  for (let x = x1 - size; x >= x0; x -= 4) for (let y = 8; y <= bed.d - 8 - size; y += 4) {
    if (bed.corner && x < bed.corner[0] && y < bed.corner[1]) continue;
    if (bed.no && bed.no.some(([x0, y0, x1, y1]) => x < x1 && x + TOWER + 10 > x0 && y < y1 && y + TOWER + 10 > y0)) continue;
    if (rects.every(r => r.x + r.w / 2 + near <= x || r.x - r.w / 2 - near >= x + size || r.y + r.d / 2 + near <= y || r.y - r.d / 2 - near >= y + size)) return size === TOWER ? [x + 3, y + 3] : [x, y];
  }
  return null;
}

// The same for parts with openings: beside all of them if it can be, or else in an opening, with more room around it (it has a brim there and parts on all sides). l: [[place, part]]
const INNER = 74, towerBy = (l, bed) => towerSpot(l.map(([s, it]) => barsOf(s, { ...it, solid: null })[0]), bed) || (l.some(x => x[1].solid) ? towerSpot(l.flatMap(([s, it]) => barsOf(s, it)), bed, 6, 60) : null);

// A spot for the tower inside an opening of a part that takes the whole plate: item {x, y, rot, mesh}; the middle of the roomiest opening, or null.
const HOLE = 74;      // the tower is 60 wide; around it its brim and a gap to the part
function towerInside(items, bed) {
  const nx = Math.ceil(bed.w / C), ny = Math.ceil(bed.d / C), full = new Uint8Array(nx * ny); for (const { x, y, rot, mesh } of items) cover(full, nx, ny, mesh, (a, b) => rot === 90 ? [x - b, y + a] : [x + a, y + b]);
  const sum = new Uint32Array((nx + 1) * (ny + 1));
  for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) sum[(r + 1) * (nx + 1) + c + 1] = full[r * nx + c] + sum[r * (nx + 1) + c + 1] + sum[(r + 1) * (nx + 1) + c] - sum[r * (nx + 1) + c];
  const x0 = Math.ceil(((bed.both ? bed.both[0] : 0) + 8) / C), x1 = Math.floor(((bed.both ? bed.both[1] : bed.w) - 8) / C), y0 = 4, y1 = Math.floor((bed.d - 8) / C);
  let best = null;
  for (let n = Math.ceil(HOLE / C); n <= 60; n++) {
    const spots = [];
    for (let r = y0; r + n <= y1; r++) for (let c = x0; c + n <= x1; c++) {
      if (bed.corner && c * C < bed.corner[0] && r * C < bed.corner[1]) continue;
      if (bed.no && bed.no.some(([x0, y0, x1, y1]) => c * C < x1 && (c + n) * C > x0 && r * C < y1 && (r + n) * C > y0)) continue;
      if (!(sum[(r + n) * (nx + 1) + c + n] - sum[r * (nx + 1) + c + n] - sum[(r + n) * (nx + 1) + c] + sum[r * (nx + 1) + c])) spots.push([c, r]);
    }
    if (!spots.length) break;
    const [c, r] = spots[spots.length >> 1]; best = [(c + n / 2) * C - 30, (r + n / 2) * C - 30];
  }
  return best;
}

// spec: {objects: [{name, mesh, subs, settings (Bambu per-object print settings)}], instances: [{obj, plate, x, y, rot}], plates: [{name}], bed: {w, d}, title, description,
//        project (projectSettings() output: printer, filaments and colours), notes (text for Metadata/parts_list.txt)}
// Bambu Studio gives each build item its own object, so every instance is written as an object of its own (a mesh object
// plus a component object that holds it, the layout Bambu Studio writes itself; copies reuse the mesh text), one build
// item each, and Metadata/model_settings.config assigns them to plates by position in Bambu's plate grid.
function build3MF(spec) {
  const { objects, instances, plates, bed } = spec;
  const xmlOf = m => {
    const V = m.V, T = m.T, vs = new Array(V.length / 3), ts = new Array(T.length / 3);
    for (let i = 0, j = 0; i < V.length; i += 3, j++) vs[j] = `<vertex x="${num(V[i])}" y="${num(V[i + 1])}" z="${num(V[i + 2])}"/>`;
    for (let i = 0, j = 0; i < T.length; i += 3, j++) ts[j] = `<triangle v1="${T[i]}" v2="${T[i + 1]}" v3="${T[i + 2]}"/>`;
    return '<mesh><vertices>' + vs.join('') + '</vertices><triangles>' + ts.join('') + '</triangles></mesh>';
  };
  // each object's parts: [{xml, name, extruder}]; the first is the object's own mesh (its own filament), then any sub-meshes
  // that share its origin (e.g. printed-in TPU feet, filament 2)
  const partsOf = objects.map(o => [{ xml: xmlOf(o.mesh), name: o.name, extruder: o.extruder || 1 },
    ...(o.subs || []).map(sb => ({ xml: xmlOf(sb.mesh), name: sb.name, extruder: sb.extruder || 2, settings: sb.settings })),
    // (no plastic of their own: inside them the part is filled solid. Under heights the slicer leaves holes in the skin below every narrow place, and lines of another color would be printed over air)
    ...((o.mesh || {}).solid || []).map(m => ({ xml: xmlOf(m), name: 'Solid under the relief', extruder: 0, type: 'modifier_part', settings: { sparse_infill_density: '100%', sparse_infill_pattern: 'zig-zag' } }))]);
  const nfil = Math.max(1, ((spec.project || {}).filament_colour || []).length, ...partsOf.flat().map(pt => pt.extruder));      // (all of the project: a file for toolheads can hold some that no part of it uses)
  const total = objects.map(() => 0), nth = instances.map(it => ++total[it.obj]);
  const label = (it, j) => total[it.obj] > 1 ? `${objects[it.obj].name} (${nth[j]} of ${total[it.obj]})` : objects[it.obj].name;
  let next = 1;
  const ids = instances.map(it => ({ parts: partsOf[it.obj].map(() => next++), holder: next++ }));
  const parts = [];
  parts.push('<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021">\n');
  parts.push(` <metadata name="Title">${xmlEsc(spec.title || 'GridfiniDrawer')}</metadata>\n <metadata name="Application">${spec.project ? spec.app || 'BambuStudio-02.09.02.60' : 'GridfiniDrawer configurator'}</metadata>\n${spec.project ? ' <metadata name="BambuStudio:3mfVersion">1</metadata>\n' : ''}`);
  if (spec.description) parts.push(` <metadata name="Description">${xmlEsc(spec.description)}</metadata>\n`);
  parts.push(' <resources>\n');
  // spec.plain: for slicers that know nothing of Bambu Studio's layout: every part one object, and no plates
  if (spec.plain) { instances.forEach((it, j) => { ids[j].holder = j + 1; parts.push(`  <object id="${j + 1}" type="model" name="${xmlEsc(label(it, j))}">`, partsOf[it.obj][0].xml, '</object>\n'); }); }
  else instances.forEach((it, j) => {
    partsOf[it.obj].forEach((pt, k) => parts.push(`  <object id="${ids[j].parts[k]}" type="model">`, pt.xml, '</object>\n'));
    parts.push(`  <object id="${ids[j].holder}" type="model"><components>`,
               ids[j].parts.map(id => `<component objectid="${id}" transform="1 0 0 0 1 0 0 0 1 0 0 0"/>`).join(''), '</components></object>\n');
  });
  parts.push(' </resources>\n <build>\n');
  instances.forEach((it, j) => {
    const [ox, oy] = plateOrigin(it.plate, plates.length, bed);
    const k = num(it.sy || 1), r = it.rot === 90 ? `0 ${k} 0 -1 0 0 0 0 1` : `1 0 0 0 ${k} 0 0 0 1`;      // (sy: a stretch along the plate's Y, fitboard.js)
    parts.push(`  <item objectid="${ids[j].holder}" transform="${r} ${num(ox + it.x)} ${num(oy + it.y)} 0" printable="1"/>\n`);
  });
  parts.push(' </build>\n</model>\n');

  const cfg = ['<?xml version="1.0" encoding="UTF-8"?>\n<config>\n'];
  instances.forEach((it, j) => {
    cfg.push(`  <object id="${ids[j].holder}">\n    <metadata key="name" value="${xmlEsc(label(it, j))}"/>\n    <metadata key="extruder" value="${objects[it.obj].extruder || 1}"/>\n`,
      ...Object.entries(objects[it.obj].settings || {}).map(([k, v]) => `    <metadata key="${k}" value="${xmlEsc(v)}"/>\n`));   // per-object print settings
    partsOf[it.obj].forEach((pt, k) => cfg.push(
      `    <part id="${ids[j].parts[k]}" subtype="${pt.type || 'normal_part'}">\n      <metadata key="name" value="${xmlEsc(k ? pt.name : label(it, j))}"/>\n`,
      '      <metadata key="matrix" value="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1"/>\n',
      `      <metadata key="extruder" value="${pt.extruder}"/>\n`, ...Object.entries(pt.settings || {}).map(([k, v]) => `      <metadata key="${k}" value="${xmlEsc(v)}"/>\n`), '    </part>\n'));
    cfg.push('  </object>\n');
  });
  plates.forEach((p, i) => {
    cfg.push(`  <plate>\n    <metadata key="plater_id" value="${i + 1}"/>\n    <metadata key="plater_name" value="${xmlEsc(p.name || '')}"/>\n    <metadata key="locked" value="false"/>\n`);
    // two filaments in the file (a two-material part): let Bambu Studio match filaments to nozzles, as its own files do
    // p.nozzles: which nozzle each filament gets (1 left, 2 right), or 'flush', where that must not be left to chance (layout)
    if (nfil > 1) cfg.push(`    <metadata key="filament_map_mode" value="${!p.nozzles ? 'Auto For Match' : p.nozzles === 'flush' ? 'Auto For Flush' : 'Manual'}"/>\n`,
                           `    <metadata key="filament_maps" value="${(Array.isArray(p.nozzles) ? p.nozzles : Array(nfil).fill(1)).join(' ')}"/>\n`);
    if (p.first) cfg.push(`    <metadata key="first_layer_print_sequence" value="${p.first.join(' ')}"/>\n`);
    instances.forEach((it, j) => {
      if (it.plate !== i) return;
      cfg.push(`    <model_instance>\n      <metadata key="object_id" value="${ids[j].holder}"/>\n      <metadata key="instance_id" value="0"/>\n      <metadata key="identify_id" value="${1000 + j}"/>\n    </model_instance>\n`);
    });
    cfg.push('  </plate>\n');
  });
  cfg.push('  <assemble>\n  </assemble>\n</config>\n');

  const files = {
    '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
      ' <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
      ' <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n' +
      ' <Default Extension="txt" ContentType="text/plain"/>\n</Types>\n',
    '_rels/.rels': '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
      ' <Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n</Relationships>\n',
    '3D/3dmodel.model': parts,
    'Metadata/model_settings.config': cfg.join(''),
  };
  if (!spec.plain && instances.some(it => it.fine)) files['Metadata/layer_config_ranges.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<objects>\n${instances.map((it, j) => it.fine ? ` <object id="${j + 1}">\n${[[0, it.fine[0], 0.2], [it.fine[0], 60, it.fine[1]]].map(([a, b, h]) => `  <range min_z="${a}" max_z="${b}">\n   <option opt_key="extruder">0</option>\n   <option opt_key="layer_height">${h}</option>\n  </range>\n`).join('')} </object>\n` : '').join('')}</objects>\n`;
  if (spec.plain) delete files['Metadata/model_settings.config'];
  if (spec.project) files['Metadata/project_settings.config'] = JSON.stringify(spec.project, null, 1);
  if (spec.notes) files['Metadata/parts_list.txt'] = spec.notes;
  return files;
}

// ---------------------------------------------------------------- ZIP
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8, c) { c = (c ^ -1) >>> 0; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }

// files: {name: string | string[] | Uint8Array}. deflateRaw: async (Uint8Array) => Uint8Array, or null to store.
// stream (for very big files): what is in pieces is packed piece by piece and never lies in memory as a whole; the result is a Blob then
async function zip(files, deflateRaw, stream) {
  const enc = new TextEncoder(), chunks = [], central = [];
  let off = 0;
  for (const [name, content] of Object.entries(files)) {
    let data, packed = null;
    if (stream && Array.isArray(content)) { packed = await stream(content.length, i => enc.encode(content[i]), crc32); data = { length: packed.size }; }
    else if (content instanceof Uint8Array) data = content;
    else if (Array.isArray(content)) {             // big text in pieces: encode piecewise, then concatenate
      const bufs = content.map(s => enc.encode(s));
      data = new Uint8Array(bufs.reduce((a, b) => a + b.length, 0));
      let o = 0; for (const b of bufs) { data.set(b, o); o += b.length; }
    } else data = enc.encode(content);
    const crc = packed ? packed.crc : crc32(data);
    let body = packed ? { length: packed.length } : data, method = packed ? 8 : 0;
    if (!packed && deflateRaw && data.length > 256) {
      try { const d = await deflateRaw(data); if (d.length < data.length) { body = d; method = 8; } } catch (_) {}
    }
    const nb = enc.encode(name);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, method, true);
    lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true);
    lh.setUint32(18, body.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nb.length, true); lh.setUint16(28, 0, true);
    chunks.push(new Uint8Array(lh.buffer), nb, ...(packed ? packed.chunks : [body]));
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint16(10, method, true); ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true);
    ch.setUint32(20, body.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nb.length, true);
    ch.setUint32(42, off, true);
    central.push(new Uint8Array(ch.buffer), nb);
    off += 30 + nb.length + body.length;
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, Object.keys(files).length, true); end.setUint16(10, Object.keys(files).length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, off, true);
  const all = [...chunks, ...central, new Uint8Array(end.buffer)];
  if (stream) return new Blob(all);
  const out = new Uint8Array(all.reduce((a, b) => a + b.length, 0));
  let o = 0; for (const b of all) { out.set(b, o); o += b.length; }
  return out;
}

// Browser deflate (CompressionStream 'deflate-raw'; Safari 16.4+, Chrome 103+); null where missing, so zip() stores.
const browserDeflate = typeof CompressionStream === 'undefined' ? null : async u8 =>
  new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());

// n pieces, piece(i) -> bytes: deflated one after the other, with the checksum of all of them
const browserStream = typeof CompressionStream === 'undefined' ? null : async (n, piece, crc32) => {
  const s = new CompressionStream('deflate-raw'), w = s.writable.getWriter(), r = s.readable.getReader(), chunks = []; let crc = 0, size = 0, length = 0;
  const read = (async () => { for (;;) { const { done, value } = await r.read(); if (done) return; chunks.push(value); length += value.length; } })();
  for (let i = 0; i < n; i++) { const b = piece(i); if (!b.length) continue; crc = crc32(b, crc); size += b.length; await w.write(b); }
  await w.close(); await read;
  return { crc, size, length, chunks };
};

// Colors: paint.js. Every part and every second-color body takes the color of the piece it belongs to.
const Drawers = typeof module !== 'undefined' && module.exports ? require('./drawers.js') : self.Drawers;
const Printers = typeof module !== 'undefined' && module.exports ? require('./printers.js') : self.Printers, Paint = typeof module !== 'undefined' && module.exports ? require('./paint.js') : self.Paint, Filaments = typeof module !== 'undefined' && module.exports ? require('./filaments.js') : self.Filaments;

// ---------------------------------------------------------------- what to print
// p: every parameter's value (settings over defaults). Returns the renders, each one object in the 3MF:
// [{part, drawer, qty, name, tpu}], drawer = export_drawer (the first drawer of that height).
const Things = typeof module !== 'undefined' && module.exports ? require('./things.js') : self.Things;
// loose bins: equal ones are one entry, wherever they stand. Ls: [[drawer, its bins]]; per: how many of them each drawer has
function binsPlan(p, Ls) {
  const G = Things.groups(Ls), plain = G.map(g => { const t = Things.title(g.q); return `${/bin$/i.test(t) ? t.toUpperCase() : 'BIN ' + t} ${g.w}x${g.d}`; }), out = [], style = p.bin_label_style;
  // (the same name and squares, but another height: the name says the height. What is left gets a number)
  const names = Things.told(plain, G.map(g => g.q));
  G.forEach((g, i) => {
    const twin = names.filter(n => n === names[i]).length > 1, words = /raised|engraved|none/.test(style) ? 0 : style === 'click' ? 2 : Things.worded(g.q) ? 1 : 0;
    const e = { part: words === 1 ? 'bin_body' : 'bin', drawer: g.first[0], qty: g.n, name: names[i] + (twin ? ` (${names.slice(0, i + 1).filter(n => n === names[i]).length})` : ''), tpu: false, ks: Object.keys(g.per).map(Number), per: g.per, over: { bin_no: g.first[1] } };
    const ink = Things.find(g.q[6], 'ink') || '', color = Things.find(g.q[6], 'color'); if (color) e.piece = `bin<${color}<${ink}`; else if (words === 1 && ink) e.piece = 'ink:' + ink;
    if (words === 1) e.subs = [{ part: 'bin_words', name: 'Words' }];
    out.push(e);
    const spots = words === 2 ? Things.spots(g.q) : [], said = p.label_style === 'raised' && spots.some(s => String(s[3]).replace(/^[a-z]+\|/, '').trim());
    if (spots.length) out.push({ ...e, part: said ? 'bin_labels_plate' : 'bin_labels', name: `${spots.length > 1 ? 'LABELS' : 'LABEL'} of ${e.name}${said ? ' (2 colors)' : ''}`, ...(said ? { subs: [{ part: 'bin_labels_text', name: 'Label text' }] } : {}) });
  });
  return out;
}
// the base for a cabinet that stands on the floor (lib/floor_base.scad). Its feet are rubber when the cabinet's own are
function basePlan(p, soft) {
  if (!Drawers.BASES[p.floor_base]) return [];
  const e = (part, qty, name, tpu = false, more) => ({ part, drawer: 0, qty, name, tpu, ...more }), rubber = p.feet && p.feet_style !== 'solid';
  return [e('floor_base', 1, 'FLOOR BASE', false, { settings: { sparse_infill_density: '10%' } }), rubber ? e('base_foot_tpu', 4, 'FLOOR BASE FOOT - ' + soft, true) : e('base_foot', 4, 'FLOOR BASE FOOT'), e('base_shim', 4, 'LEVELING SHIM')];
}
const softOf = opts => Filaments.get(Paint.filament((opts || {}).paint || {}, 'feet', 'body', (opts || {}).bed)).typeName;      // the feet's TPU
// the bodies that a drawer in one piece can come apart into: [name in the model, in the print file]
const CUTS = { sides: ['sides', 'Sides'], back: ['back', 'Back'], bottom: ['bottom', 'Bottom'], pull: ['handle', 'Handle'] };
// Covers under the drawers (gridfinidrawer.scad: floor_flush): the bottom of a drawer in five parts lies level with its sides, the only part that prints with supports. These are a body of their own in the file, with
// their gap drawn in, so every slicer prints the same ones and its own supports stay off
const flush = p => !!p.covered_drawers;
const and = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`, once = l => [...new Set(l)];
// in words: which parts have supports in the file, and which bottoms have none
function combsOf(plan) {
  const has = e => (e.subs || []).some(s => /_supports$/.test(s.part)), own = once(plan.filter(has).map(e => e.name)), none = once(plan.filter(e => e.part === 'drawer_floor' && !has(e)).map(e => e.name)); if (!own.length) return '';
  return `${and(own)}: small supports come along in the file, four combs at the edges. Break them off by hand before you put the drawer together. Your slicer's supports stay off.${none.length ? ` ${and(none)}: no supports.` : ''}`;
}
// in words, for programs that do not read the settings of single parts: what is not as the rest. Made from the settings themselves. objects: those of layout()
function byHand(objects) {
  const by = (k, f) => { const m = new Map(); for (const o of objects) { const v = (o.settings || {})[k]; if (v !== undefined && f(v)) m.set(v, [...(m.get(v) || []), o.name.replace(/ ×\d+$/, '').replace(/ \+ .*$| \(100 % infill\)$/, '')]); } return [...m].sort((a, b) => parseFloat(a[0]) - parseFloat(b[0])); };
  const walls = by('wall_loops', v => +v !== 2), full = by('sparse_infill_density', v => parseFloat(v) > 15);
  return [walls.length ? `Walls: ${walls.map(([v, l]) => `${v} for ${and(once(l))}`).join('; ')}; 2 for everything else.` : '', full.length ? `Infill: ${full.map(([v, l]) => `${v.replace('%', ' %')} for ${and(once(l))}`).join('; ')}; 15 % is enough for everything else.` : ''].filter(Boolean).join(' ');
}
// What lies on the outside of a part, a picture or what its theme draws (skins.js): each color on it is a body of its own, cut out of the finished part (artwork.js). Its name holds all it depends on, so a part with another
// picture is another part. Where a picture has no color of its own (cut lines, a relief in the color of the front) its one body stays empty and is only there for that name
const artOn = (out, paint, bed, p) => {
  const S = node ? require('./skins.js') : root.Skins, hash = s => { let a = 7, b = 11; for (let i = 0; i < s.length; i++) { a = (a * 31 + s.charCodeAt(i)) % 2147483647; b = (b * 131 + s.charCodeAt(i)) % 2147483629; } return a.toString(36) + b.toString(36); }, get = k => p[k]; let land = 0; if (!S) return; if (!node && paint.theme && root.Theming && !root.Theming.whole(paint.theme, root.Theming.geo(get, paint.theme))) for (const e of out) if (S.onPart(get, e.part, e.one !== undefined ? e.one : (e.ks || [0])[0]).length) Object.defineProperty(e, 'late', { value: true, enumerable: true });      // (its pattern or its map is not there yet: app.js makes no such part)
  for (const e of out) {
    const k = e.one !== undefined ? e.one : (e.ks || [0])[0], keys = S.onPart(get, e.part, k); if (!keys.length) continue; const art = [], subs = [];
    for (const key of keys) {
      const w = S.on(paint, key, get); if (!w) continue; const s = S.skin(paint, key, get, bed), A = node ? require('./art.js') : root.Art, l = w.layer; if (!s && !l) continue;
      // (a picture that is not on this device, or in node: its colors are known all the same)
      const piece = e.piece || e.part, codes = s ? s.none ? [] : s.codes.filter((c, i) => i && (s.area[i] > 0 || s.nest)) : l.ink === 'groove' || l.how === 'relief' && l.ink !== 'steps' ? [] : (l.colors || []).slice(1, A.nOf(l)).filter(Boolean).map(c => Paint.filament(paint, piece, 'art:' + c, bed)), h = hash(JSON.stringify([key, l || [S.sign(paint, k, 'drawer_face'), w.plain || 0]]));
      if (w.theme && s && s.field && s.field.step < 0.2 && /^(drawer_face|cabinet_top)$/.test(e.part)) e.fine = [e.part === 'cabinet_top' ? A.layersOf(s.face.high) * 0.2 : 8.8, s.field.step]; if (e.part === 'handles' && !e.fine && w.theme && /^handle_/.test(key)) { const q = S.skin(paint, key.replace('handle', 'front'), get, bed, { rough: true }); if (q && q.field && !q.none && Theming.fine(w.theme.ref)) e.fine = [8.8, 0.12]; }      /* (a colored handle is lower than that, so nothing changes for it, but it may lie beside its front and share its tower) */ if (s && s.field && s.field.block) land = Math.ceil(s.field.up * s.field.step + 0.3); art.push(key); for (const c of codes.length ? [...new Set(codes)] : [Paint.filament(paint, piece, 'body', bed)]) subs.push({ part: `art:${e.part}:${key}:${h}:${c}`, name: 'Picture', art: key, code: codes.length ? c : '' });
    }
    if (!art.length) continue; if (subs.some(s => s.code)) e.name += ' + picture'; e.subs = [...(e.subs || []), ...subs]; e.art = Object.defineProperty({ keys: art }, 'p', { value: p });
  }
  // a top with land on it is made as a block, and the sides under it have an upright upper edge
  if (land) for (const e of out) if (/^cabinet_(top|side_left|side_right|back)$/.test(e.part)) e.over = { ...e.over, top_land: land };
};
function partsPlan(p, opts) {
  if (p.only_bins) return binsPlan(p, [[0, p.own_drawer_things || []]]);
  const L = Drawers.list(p), n = L.length;
  const soft = softOf(opts);
  // drawers that share a part: groups of their numbers (0 = bottom), in drawer order
  const groups = (ks, f) => { const m = new Map(); for (const k of ks) { const x = JSON.stringify(f(L[k], k)); if (m.has(x)) m.get(x).push(k); else m.set(x, [k]); } return [...m.values()]; };
  const ALL = L.map((_, k) => k), kind = t => ALL.filter(k => L[k].type === t && !L[k].cover), covered = ALL.filter(k => L[k].cover), bins = kind('bins'), slim = kind('slim'), low = kind('thin');
  // names as on the parts: a size (depth x height) on drawer parts only in cabinets with several drawer heights; sliders from 5 units up are one part
  const gd = p.grid_depth | 0, sizes = new Set([...bins.map(k => L[k].u), ...covered.map(k => 'cover' + L[k].u), ...slim.map(k => L[k].low ? 'low' + L[k].low : 'slim')]), tag = d => sizes.size <= 1 ? '' : d.low ? ` ${gd}x${d.low}` : d.type === 'slim' ? ' slim' : ` ${gd}x${d.u}`;
  const which = (g, all) => all.length > 1 ? ` (drawer ${Drawers.nos(g, n).join(', ')})` : '';
  // (first: the drawer whose mesh is made; the same shape in other colors needs only one)
  const P0 = opts && opts.paint, fil = (k, w) => Paint.filament(P0, k, w, opts.bed), stood = k => Drawers.grip(L[k]) === 'front';
  const colors = g => (P0 ? Paint.sameFronts(P0, g, opts.bed, stood) : [g]).map(x => Object.assign(x, { first: g[0] }));
  // the same for the other parts of a drawer: each drawer's can have its own color. twin: names and levers count only where they are a second color
  const inked = p.joint_marks === 'color' && p.assembly_marks, lit = Paint.leverInk(k => p[k]);
  const alike = (G, ...ps) => G.flatMap(g => (P0 ? Paint.alike(P0, g, opts.bed, k => ps.flatMap(q => [[Paint.each(q, k), 'body'], ...(/^drawer_side/.test(q) && (P0.theme || P0.art) ? [[Paint.each(q, k), 'art']] : []), ...(inked && q !== 'drawer_body' ? [[Paint.each(q, k), 'text']] : []), ...(lit && /^slider/.test(q) ? [[Paint.each(q, k), 'use']] : [])])) : [g]).map((x, i, a) => Object.assign(x, { first: g[0], split: a.length > 1 })));
  const its = (part, g) => ({ piece: Paint.each(part, g[0]), ...(g.split ? { drawers: g } : {}) });
  // a front whose handle has another color: the handle is a body of its own in the same file (one change of filament, where it starts)
  const handled = g => P0 && stood(g[0]) && fil('pull_' + g[0], 'body') !== fil(Paint.front(g[0]), 'body') ? { subs: [{ part: 'drawer_face_pull', name: 'Handle' }], over: { pull_apart: true } } : {}, both = g => handled(g).subs ? ' + handle in its own color' : '';
  // a drawer in one piece whose handle, sides, back or bottom have another color than its front (or its body): each a body of its own in the same file. The model cuts them out of it (lib/drawer_colors.scad)
  const cut = (g, part) => { if (!P0) return {}; const d = L[g[0]], w = Drawers.whole(d), main = fil(w === 'body' ? Paint.each('drawer_body', g[0]) : Paint.front(g[0]), 'body'), l = Paint.partsOf(g[0], w === 'body', Drawers.held(p, d)).filter(k => fil(k, 'body') !== main).map(k => CUTS[k.split('_')[1]]); return l.length ? { subs: l.map(([k, name]) => ({ part: `${part}_${k}`, name })), over: { drawer_apart: l.map(x => x[0]) } } : {}; };
  // drawers of one shape in other colors
  const tinted = g => P0 ? Paint.alike(P0, g, opts.bed, k => { const w = Drawers.whole(L[k]); return [w === 'body' ? [Paint.each('drawer_body', k), 'body'] : [Paint.front(k), 'body'], ...(w === 'body' ? [] : [[Paint.front(k), 'text']]), ...Paint.partsOf(k, w === 'body', Drawers.held(p, L[k])).map(x => [x, 'body'])]; }) : [g];
  const whole = g => tinted(g).map(x => Object.assign(x, { first: g[0] }));
  const out = [];
  // ks: the drawers it is for
  const add = (part, qty, name, drawer = 0, tpu = false) => out.push({ part, drawer, qty, name, tpu });
  const own = (part, g, name, more) => { add(part, g.length, name, g.first === undefined ? g[0] : g.first); Object.assign(out[out.length - 1], { ks: g }, more); };
  // simple drawers stand: bottom, sides and back are one part, the DRAWER BODY, or with the front all of it is one, the DRAWER. Those with sliders are five parts
  const stands = d => !!d.made, flat = bins.filter(k => !stands(L[k]));
  { const G = groups(flat, d => [d.bottom, d.bottom === 'dividers' ? [d.u, d.layout] : d.bottom === 'things' ? [d.u, d.things] : 0]), C = alike(G, 'drawer_floor'); for (const g of C) own('drawer_floor', g, 'DRAWER BOTTOM' + which(g, C), { ...its('drawer_floor', g), ...(flush(p) ? { subs: [{ part: 'drawer_floor_supports', name: 'SUPPORTS, take them off' }] } : {}) }); }
  for (const h of groups(bins, d => d.u)) {
    // (a drawer without sliders has other sides, one without bins a back without windows)
    const t = tag(L[h[0]]), f5 = h.filter(k => !stands(L[k])), S = groups(f5, d => d.slides), B = alike(groups(f5, d => d.bottom === 'gridfinity'), 'drawer_back'), way = m => h.filter(k => L[k].made === m), inside = d => [d.bottom, d.bottom === 'dividers' ? d.layout : d.bottom === 'things' ? d.things : 0];
    { const G = groups(way('body_front'), inside).flatMap(g => tinted(g).map((x, i, a) => Object.assign(x, { first: g[0], split: a.length > 1 }))); for (const g of G) own('drawer_body', g, 'DRAWER BODY' + t + which(g, G), { ...its('drawer_body', g), ...cut(g, 'drawer_body') }); }
    { const G = groups(way('one_piece'), d => [d.pull, ...inside(d)]).flatMap(whole); for (const g of G) own('drawer_body', g, 'DRAWER' + t + which(g, G), { piece: Paint.front(g[0]), drawers: g, ...cut(g, 'drawer_body') }); }
    for (const [part, name] of [['drawer_side_left', 'DRAWER LEFT'], ['drawer_side_right', 'DRAWER RIGHT']]) { const C = alike(S, part); for (const g of C) own(part, g, name + t + which(g, C), its(part, g)); }
    for (const g of B) own('drawer_back', g, 'DRAWER BACK' + t + which(g, B), its('drawer_back', g));
    // fronts of the same height but another color or handle are a part of their own; which: which of these drawers (0 = bottom) are in it
    // (a body's front has other joints than that of five parts)
    const F = groups(h.filter(k => L[k].made !== 'one_piece'), d => [d.pull, stands(d)]).flatMap(colors), two = f5.length && way('body_front').length;
    for (const g of F) own('drawer_face', g, 'DRAWER FRONT' + t + (two && stands(L[g[0]]) ? which(g, F).replace('(', '(for DRAWER BODY, ') : which(g, F)) + both(g), { piece: Paint.front(g[0]), drawers: g, ...handled(g) });
  }
  // drawers with a sliding cover: parts of their own (model/roll_cover.scad), each named by the size of its drawer
  for (const h of groups(covered, d => d.u)) {
    const t = ` ${gd}x${L[h[0]].u}`, over = Drawers.coverSet(p, L[h[0]]), strong = { wall_loops: '4' };
    const one = (part, piece, name, more) => { for (const g of piece === 'drawer_face' ? colors(h) : alike([h], piece)) { own(part, g, name + which(g, covered), { ...(piece === 'drawer_face' ? { piece: Paint.front(g[0]), drawers: g } : its(part, g)), over, ...more }); if (piece !== 'drawer_face') out[out.length - 1].piece = Paint.each(piece, g[0]); } };
    for (const [part, piece, name, more] of [['cover_floor', 'drawer_floor', 'DRAWER BOTTOM'], ['cover_side_left', 'drawer_side_left', 'DRAWER LEFT'], ['cover_side_right', 'drawer_side_right', 'DRAWER RIGHT'], ['cover_front', 'drawer_face', 'DRAWER FRONT', { settings: strong }]]) one(part, piece, name + t + ' for the cover', more);
    one('cover_handle', 'handles', 'DRAWER CARRY HANDLE', { settings: { wall_loops: '6' } });
    // the slats lie flat on the bed, the soft tracks that hold them together run through them: one object of two plastics, slats without holes inside. (alone: project: what the whole file needs then)
    one('cover_slats', 'drawer_cover', 'DRAWER COVER' + t, { settings: { sparse_infill_density: '100%', sparse_infill_pattern: 'zig-zag' }, project: { top_one_wall_type: 'not apply' }, subs: [{ part: 'cover_band', name: 'Soft tracks - ' + soft, settings: { wall_loops: '2' } }] });
  }
  // the two latches of each cover (model/lib/cover_latch.scad): the same part for covers of every size, in the color of the cover's slats. Four walls and no room inside: the pins and the spring arms are thin
  // (per, over: as the front pins)
  { const C = covered.length ? alike([covered], 'drawer_cover') : [];
    for (const g of C) { own('cover_latch', g, 'COVER LATCH' + which(g, C), { ...its('drawer_cover', g), over: Drawers.coverSet(p, L[g[0]]), per: Object.fromEntries(g.map(k => [k, 2])), settings: { wall_loops: '4', sparse_infill_density: '100%', sparse_infill_pattern: 'zig-zag' } }); out[out.length - 1].qty = 2 * g.length; } }
  // every front is held by two pins (model/lib/front_pins.scad), in the color of the front: a fork LEFT and a fork RIGHT for each height, or two small ones that are the same part. Called as it stands on them
  // (over: empty, because what has a number for each drawer has one)
  for (const h of groups(ALL.filter(k => Drawers.pins(L[k])), d => Drawers.pinKind(d))) {
    const d = L[h[0]], small = Drawers.pinKind(d) === 'small', C = P0 ? Paint.alike(P0, h, opts.bed, k => [[Paint.front(k), 'body']]) : [h], most = small ? 2 : 1;
    for (const g of C) for (const [part, name] of small ? [['front_pin', 'FRONT PIN']] : ['left', 'right'].map(s => [`${d.cover ? 'cover' : 'front'}_pin_${s}`, `FRONT PIN ${s.toUpperCase()} ${Drawers.pinSays(d)}`])) {
      own(part, g, name + which(g, C), { piece: Paint.front(g[0]), drawers: g, per: Object.fromEntries(g.map(k => [k, most])), over: d.cover ? Drawers.coverSet(p, d) : {}, settings: { wall_loops: '5' } }); out[out.length - 1].qty = most * g.length; }
  }
  // a low drawer's bottom, with its compartments
  const floorOf = d => d.bottom === 'dividers' ? [d.bottom, d.layout] : [d.bottom];
  // slim drawers: floor and back in one piece; the front hangs on what is over it
  // (low ones with sliders are made the same way, each height for itself; the bottom of the lowest and the highest one has other keys for the front)
  for (const slim of groups(kind('slim'), d => d.v)) {
    const G = groups(slim, (d, k) => d.low ? [k === 0, Drawers.highFront(L, k), ...floorOf(d)] : d.bottom), F = groups(slim, (d, k) => [k === 0, Drawers.highFront(L, k)]).flatMap(colors), t = tag(L[slim[0]]);
    for (const [part, name, G1] of [['drawer_floor', 'DRAWER BOTTOM', G], ['drawer_side_left', 'DRAWER LEFT', [slim]], ['drawer_side_right', 'DRAWER RIGHT', [slim]]]) { const C = alike(G1, part); for (const g of C) own(part, g, name + t + which(g, C), its(part, g)); }
    for (const g of F) own('drawer_face', g, 'DRAWER FRONT' + t + which(g, F) + both(g), { piece: Paint.front(g[0]), drawers: g, ...handled(g) });
  }
  // thin drawers are one piece in the color of their front. Their pulls stand left, in the middle and right by turns, or are the same on all (drawers.js: col)
  for (const h of groups(low, d => [d.low, d.bottom, ...(d.low ? floorOf(d) : [])])) {
    // named by what one can see: where the pull stands, and without sliders if there are both kinds; only drawers that then still have the same name also get their numbers
    const F = groups(h, (d, k) => [d.slides, d.col, d.rise]).flatMap(whole), both = new Set(h.map(k => L[k].slides)).size > 1, many = new Set(h.map(k => L[k].col)).size > 1;
    // (low ones with another bottom than others of their height say which)
    const like = d => d.low ? low.filter(k => L[k].low === d.low) : [], bottoms = new Set(like(L[h[0]]).map(k => L[k].bottom)).size > 1, same = like(L[h[0]]).some(k => L[k].bottom === L[h[0]].bottom && !h.includes(k)), inside = { gridfinity: 'squares', flat: 'flat', dividers: 'compartments' }[L[h[0]].bottom];
    const said = g => [bottoms ? inside : '', many ? 'handle ' + ['left', 'middle', 'right'][L[g[0]].col] : '', both ? L[g[0]].slides === 'simple' ? 'no sliders' : 'with sliders' : ''].filter(Boolean).join(', ');
    const name = g => { const s = said(g), twin = same || F.filter(x => said(x) === s).length > 1, w = [s, twin ? 'drawer ' + Drawers.nos(g, n).join(', ') : ''].filter(Boolean).join('; '); return w ? ` (${w})` : ''; };
    for (const g of F) own('drawer_floor', g, (L[h[0]].low ? L[h[0]].low + ' UNIT DRAWER' : Drawers.THIN[L[h[0]].lane].part) + name(g), { piece: Paint.front(g[0]), drawers: g, lanes: 1, ...cut(g, 'drawer_floor') });
  }
  out.push(...binsPlan(p, ALL.filter(k => (L[k].type === 'bins' || L[k].low) && L[k].bottom === 'gridfinity').map(k => [k, L[k].things])));
  // sliders: one entry for each real part
  const run = ALL.filter(k => L[k].slides !== 'simple'), size = d => d.type === 'thin' ? 'thin' : d.type === 'slim' ? (p.bin_stacking_lip ? 4 : 'slim') : Math.min(d.u, 5);
  for (const g of groups(run, size)) { const z = size(L[g[0]]), t = z === 'thin' ? (run.length > g.length ? ' (thin drawers)' : '') : z === 'slim' ? ' slim' : ` ${gd}x${z}`; for (const [part, name] of [['slider_left', 'LEFT SLIDER'], ['slider_right', 'RIGHT SLIDER']]) { const C = alike([g], part); for (const h of C) own(part, h, name + t + which(h, C), its(part, h)); } }
  add('cabinet_side_left', 1, 'CABINET LEFT');
  add('cabinet_side_right', 1, 'CABINET RIGHT');
  add('cabinet_top', 1, 'CABINET TOP');
  add('cabinet_bottom', 1, 'CABINET BOTTOM');
  add('cabinet_back', 1, 'CABINET BACK');
  // the joints (lib/joints_solid.scad): thicker walls round feet, teeth and pockets
  for (const e of out) if (/^cabinet_/.test(e.part)) e.settings = { wall_loops: '4' };
  // fold-out handles in different colors: one print for each drawer (one: which)
  { const H = bins.filter(k => Drawers.grip(L[k]) === 'apart'), c = k => fil('handles_' + k, 'body'), one = (!P0 || new Set(H.map(c)).size < 2 && !H.some(k => fil('handles_' + k, 'art'))) && !covered.length;      // (one print would hold one for a drawer with a cover too)
    if (H.length && one) { add('handles', 1, 'DRAWER HANDLE (one per drawer)'); out[out.length - 1].piece = 'handles_' + H[0]; }
    else for (const k of H) { add('handles', 1, `DRAWER HANDLE (drawer ${Drawers.no(k, n)})`, k); Object.assign(out[out.length - 1], { piece: 'handles_' + k, one: k, over: { only_drawer: k } }); } }
  if (p.carry_handle) add('carry_handle', 1, 'CARRY HANDLE');
  if (p.carry_handle && p.carry_handle_pin === 'printed dowel') add('ch_dowel', 2, 'HANDLE PIN');
  if (p.drawer_lock === 'blade') {
    // the portal carries its load in thin beams: solid (written as a per-object setting in the 3MF, and in its name)
    add('lock_portal', 1, 'LOCK FRAME (100 % infill)');
    out[out.length - 1].settings = { sparse_infill_density: '100%', sparse_infill_pattern: 'zig-zag' };   // (Bambu Studio refuses 100 % with the default grid pattern)
    add('lock_bar', 1, 'LOCK BAR');
    if (p.lock_type === 'spring') {      // (more walls round the small moving parts, a firmer top round the spring: as it was test-printed)
      out[out.length - 1].settings = { wall_loops: '4' };
      add('lock_cover', 1, 'LOCK COVER'); out[out.length - 1].settings = { wall_loops: '4' };
      out.find(e => e.part === 'cabinet_top').settings = { wall_loops: '4', sparse_infill_density: '25%', bottom_shell_layers: '4' };
    }
  }
  if (opts && opts.joiningKeys && p.sbs_enable && (p.sbs_top_keys || p.sbs_bottom_keys)) { add('sbs_keys', 1, 'JOINING KEY'); add('sbs_plugs', 1, 'JOINING PLUG'); }
  // tall joining keys (2 x 2 blocks): only when asked for (sbs_tall, off by default), and only where the top and bottom
  // pockets line up and stacked panels sit face to face, i.e. with the TPU feet (lib/side_by_side.scad). 2 deep there may be no pockets (fit.js: joins)
  const pockets = p.grid_depth > 2 || !(p.drawer_lock === 'blade' || p.stack_any && p.grid_width >= 4);
  if (pockets && p.sbs_enable && p.sbs_tall && p.feet && p.sbs_top_keys && p.sbs_bottom_keys) add('sbs_tall_keys', 1, 'TALL JOINING KEY (2 x 2 blocks)');
  if (p.feet && p.feet_style === 'printed') {
    // the feet print with the bottom panel, in TPU (filament 2), in the panel's own coordinates
    const b = out.find(e => e.part === 'cabinet_bottom');
    b.name = 'CABINET BOTTOM + TPU feet (2 materials)';
    (b.subs = b.subs || []).push({ part: 'cabinet_bottom_feet', name: 'Feet - ' + soft });
  } else if (p.feet && p.feet_style !== 'solid') {
    add('tpu_feet', 1, 'FOOT - ' + soft, 0, true);
    // large pads (lib/feet.scad: foot_shape bar / L) print pad down, and each one fits only its own seat
    if (['bar', 'L'].includes(p.foot_shape)) out[out.length - 1].bigFeet = true;
  }
  out.push(...basePlan(p, soft));
  const LAB = ALL.filter(k => !L[k].mute);      // (a thin drawer with the folding handle has no label at 3 wide)
  if (p.label_holder && LAB.length) {
    // raised text prints in a second colour: the plates in filament 1, the text in the next free filament
    const two = p.label_style === 'raised' && LAB.some(k => String((p.label_texts || [])[k] ?? '').trim() !== '');
    // labels in different colors: one print for each drawer (label: which one)
    const inks = k => [Paint.filament(opts.paint, Paint.label(k), 'body', opts.bed), said(k) ? Paint.filament(opts.paint, Paint.label(k), 'text', opts.bed) : ''], said = k => p.label_style === 'raised' && String((p.label_texts || [])[k] ?? '').trim() !== '';
    const I = opts && opts.paint ? LAB.map(inks) : [], alike = l => new Set(l).size < 2, short = k => L[k].cover && Drawers.coverLabel(p) < p.label_width, one = !LAB.some(short) && alike(I.map(i => i[0])) && alike(I.map(i => i[1]).filter(Boolean)), sub = [{ part: 'labels_text', name: 'Label text' }];
    if (one) { add(two ? 'labels_plate' : 'labels', 1, two ? 'LABEL + text (2 colors)' : 'LABEL (one per drawer)'); const e = out[out.length - 1], k = LAB.find(said); if (I.length) e.piece = Paint.label(k === undefined ? LAB[0] : k); if (two) e.subs = sub; }
    else for (const k of LAB) { add(said(k) ? 'labels_plate' : 'labels', 1, said(k) ? `LABEL + text (2 colors, drawer ${Drawers.no(k, n)})` : `LABEL (drawer ${Drawers.no(k, n)})`, k); Object.assign(out[out.length - 1], { piece: Paint.label(k), label: k, over: { only_drawer: k, ...(short(k) ? { label_width: Drawers.coverLabel(p) } : {}) }, ...(said(k) ? { subs: sub.map(x => ({ ...x })) } : {}) }); }
  }
  if (p.drawer_lock === 'blade' && p.lock_marks === 'inlay') {
    // the lock / unlock marks inlaid in the cabinet's top (or the lock bar's front), in a second colour (the next free filament)
    const top = p.lock_marks_place !== 'front', t = out.find(e => e.part === (top ? 'cabinet_top' : 'lock_bar'));
    t.name += ' + lock marks (2 colors)';
    (t.subs = t.subs || []).push({ part: top ? 'lock_top_marks' : 'lock_bar_marks', name: 'Lock marks' });
  }
  // the slider levers, for everyday use: a body of their own, so they can have another color than the names
  if (Paint.leverInk(k => p[k])) for (const e of out) if (/^slider_/.test(e.part)) (e.subs = e.subs || []).push({ part: e.part + '_lever', name: 'Lever' });
  if (p.joint_marks === 'color' && p.assembly_marks)
    // the names on the parts, in the next free filament; the TPU feet stay last
    for (const e of out) if (/^(slider_(left|right)|drawer_(floor|side_left|side_right|back|face)|cabinet_(side_left|side_right|top|bottom|back))$/.test(e.part))
      (e.subs = e.subs || []).unshift({ part: e.part + (/^slider/.test(e.part) ? '_names' : '_jmarks'), name: 'Words' });
    else if (/^cover_(floor|side_left|side_right|front)$/.test(e.part)) (e.subs = e.subs || []).unshift({ part: e.part + '_names', name: 'Words' });
  // the rubber feet in the bottom take the second of two toolheads: its names are cut in then, which costs nobody anything; feet to push in would have to be printed by themselves and pushed in
  if (p.joint_marks === 'color' && p.assembly_marks && opts && Printers.pair(opts.bed)) for (const e of out) if ((e.subs || []).some(s => s.part === 'cabinet_bottom_feet')) { e.subs = e.subs.filter(s => !/_jmarks$/.test(s.part)); e.over = { ...e.over, joint_marks: 'engraved' }; }
  // words and marks on bins that are part of the drawer
  if (p.bin_label_style === 'color') for (const e of out) if (/^drawer_(floor|body)$/.test(e.part)) { const d = L[(e.ks || [e.drawer])[0]]; if (d.bottom === 'things' && d.things.some(q => Things.worded(q, true))) (e.subs = e.subs || []).push({ part: e.part + '_things', name: 'Words on the bins' }); }
  // the code or words on the outside of the back (lib/back_code.scad), without names on the parts
  if (p.joint_marks === 'color' && !p.assembly_marks && ['code', 'link'].includes(p.back_code)) for (const e of out) if (e.part === 'cabinet_back') (e.subs = e.subs || []).unshift({ part: 'cabinet_back_jmarks', name: 'Words' });
  if (opts && opts.paint && ((opts.paint.art || []).length || opts.paint.theme)) artOn(out, opts.paint, opts.bed, p);
  // less filament where it carries little: drawer faces, the backs, and a cabinet top without a handle or lock in it
  const light = { sparse_infill_density: '10%' }, thin = { ...light, top_shell_layers: '4', top_shell_thickness: '0.8' };
  for (const e of out) {
    const st = /^(cabinet|drawer)_back$/.test(e.part) ? thin
      : e.part === 'drawer_face' || (e.part === 'cabinet_top' && !p.carry_handle && p.drawer_lock !== 'blade') ? light : null;
    if (st) e.settings = { ...st, ...(e.settings || {}) };
  }
  return out;
}

// ---------------------------------------------------------------- which parts share a plate
// A filament change takes a minute or two and holds up the whole plate. A part with a second color only near its top needs one change by itself, but one on every layer beside a part
// that goes on in the first color. So the layers of the parts decide (timemodel.js), not only the room. The plates stay as they were packed unless others take less time.
const PLATE = 6, WORTH = 10;      // minutes: what one more plate costs a person (as in planner.js: CHANGE and W.plate), and what other plates must save
const changes = n => `${n} filament change${n === 1 ? '' : 's'}`, hours = m => m < 57 ? `about ${Math.max(5, Math.round(m / 5) * 5)} minutes` : (h => `about ${h} hour${h === 1 ? '' : 's'}`)(Math.round(m / 30) / 2);
// plates: [[{ ref, x, y, rot }]]; o: { T: TimeModel, bed: the printer's key (fit.js), shape, size(ref), solid(ref), body(ref), subs(ref), type(filament), family(filament), part(ref): its name in the model, light(ref), full(ref): what timemodel.js knows of the part }
// Returns { plates: [{ items, why }] } in the order they had, or null: they are best as they are.
function share(plates, o) {
  const T = o.T, B = o.shape, norm = l => l.filter(e => e[1] > 0).sort((a, b) => a[0] - b[0]), key = l => l.map(e => e.join('x')).join('+');      // what lies on a plate: [[ref, how many]]
  const add = (a, b, k = 1) => { const m = new Map(a); for (const [r, q] of b) m.set(r, (m.get(r) || 0) + k * q); return norm([...m]); }, list = pl => add([], pl.map(s => [s.ref, 1]));
  const fam = r => { if (o.still && o.still(r)) return ''; const l = [o.body(r), ...o.subs(r)].map(o.family); return l.includes('TPU') ? '' : l[0]; }, free = l => l.every(([r]) => fam(r));      // '': rubber. Such a plate stays as it is
  const fils = l => new Set(l.flatMap(([r]) => [o.body(r), ...o.subs(r)])), start = plates.map(list), sets = start.map(fils), usual = f => sets.some(s => [...f].every(x => s.has(x)));      // no plate asks for filaments together that none asked for before: somebody may change spools by hand
  const area = r => areaOf({ w: o.size(r)[0], d: o.size(r)[1], solid: o.solid(r) }), count = l => l.reduce((a, e) => a + e[1], 0), items = l => l.flatMap(([ref, q]) => Array.from({ length: q }, () => ({ w: o.size(ref)[0], d: o.size(ref)[1], solid: o.solid(ref), ref })));
  const known = new Map(), parts = new Map(), costs = new Map(), spots = new Map(plates.map((pl, i) => [key(start[i]), pl]));
  const c = r => { if (!parts.has(r)) parts.set(r, known.has(r) ? T.part(known.get(r), o.bed, { body: o.type(o.body(r)), subs: o.subs(r).map(o.type) }) : o.light(r)); return parts.get(r); };
  const entries = l => l.map(([r, q]) => ({ c: c(r), q, body: o.body(r), subs: o.subs(r) })), time = l => { const k = key(l); if (!costs.has(k)) costs.set(k, l.length ? T.plate(o.bed, entries(l)) : { min: 0, changes: 0 }); return costs.get(k); };
  const roomy = pl => pl.length < 2 || !!towerBy(pl.map(s => [s, { w: o.size(s.ref)[0], d: o.size(s.ref)[1], solid: o.solid(s.ref) }]), B);
  const fit = l => {
    const k = key(l); if (spots.has(k)) return spots.get(k);
    const several = fils(l).size > 1, its = items(l), one = l.every(([r]) => fam(r) && fam(r) === fam(l[0][0])); let out = null;
    if (one && usual(fils(l)) && l.reduce((a, [r, q]) => a + q * area(r), 0) < B.w * B.d * (its.length > 1 ? 0.97 : 1.1))
      for (const w of several ? [{ tries: 1 }, { tries: 8, reserve: true }, { tries: 8 }] : [{ tries: 8 }]) { const r = packFor(its, B, w); if (r.oversize.length || r.plates.length !== 1 || r.plates[0].length !== its.length || (several && !roomy(r.plates[0]))) continue; out = r.plates[0]; break; }
    spots.set(k, out); return out;
  };
  const sum = P => P.reduce((a, l) => a + time(l).min + PLATE, 0);
  // everything of plate i spread over the others, the biggest part first, each where it takes least; null: no room, or it takes longer
  const spread = (P, i) => {
    const Q = P.filter((_, j) => j !== i), full = l => l.reduce((s, [r, q]) => s + q * area(r), 0), least = Math.min(...P[i].map(([r]) => area(r))), left = new Map(Q.map(l => [l, free(l) ? B.w * B.d - full(l) : 0]));
    if (full(P[i]) > [...left.values()].reduce((a, v) => a + (v > least ? v : 0), 0)) return null;
    const top = time(P[i]).min + PLATE; let more = 0;
    for (const [r, q] of P[i].slice().sort((a, b) => area(b[0]) - area(a[0]))) for (let n = 0; n < q; n++) {
      const to = Q.map((l, j) => ({ j, l, u: add(l, [[r, 1]]) })).filter(x => free(x.l)).map(x => ({ ...x, more: time(x.u).min - time(x.l).min })).sort((a, b) => a.more - b.more || a.j - b.j).find(x => more + x.more < top && fit(x.u)); if (!to) return null;
      more += to.more; Q[to.j] = to.u;
    }
    return Q;
  };
  const better = P => {
    for (let n = 0; n < 60; n++) {
      const now = sum(P); let best = null; const look = Q => { if (!Q) return; const gain = now - sum(Q); if (gain >= (Q.length > P.length ? WORTH : 1) && (!best || gain > best.gain + 1e-6)) best = { gain, Q }; };
      P.forEach((l, i) => {
        if (!free(l)) return; const others = P.filter((_, j) => j !== i), s = T.apart(o.bed, entries(l));
        if (s) for (const [x, y] of [[s.a, s.b], [s.b, s.a]].map(p => p.map(q => q.map(k => l[k])))) { look([...others, x, y]); others.forEach((m, j) => { const u = add(m, y); if (free(m) && time(u).min - time(m).min < time(y).min + PLATE && fit(u)) look([...others.map((v, k) => k === j ? u : v), x]); }); }
        look(spread(P, i));
      });
      if (!best) break; P = best.Q;
    }
    return P;
  };
  // another start: the parts of one filament and those of several packed for themselves, color by color
  const sorted = () => {
    const out = start.filter(l => !free(l)), left = start.filter(free).reduce((a, l) => add(a, l), []);
    for (const b of new Set(left.map(([r]) => o.body(r)))) for (const two of [true, false]) {
      const its = items(left.filter(([r]) => o.body(r) === b && o.subs(r).some(x => x !== b) === two)); if (!its.length) continue;
      for (const pl of packFor(its, B, { tries: 60 }).plates) { const l = list(pl); if (!spots.get(key(l))) { if (two && !roomy(pl)) return null; spots.set(key(l), pl); } out.push(l); }
    }
    return count(out.flat()) === count(start.flat()) ? out : null;
  };
  // First only the changes count, which takes a few ms. Before anything moves, the parts it is about are looked at in full: a plate with little on it takes longer, to cool
  let end = start;
  for (let round = 0; round < 5; round++) {
    end = better(start); if (end !== start) { const s = sorted(), q = s && better(s); if (q && sum(q) < sum(end) - 1) end = q; }
    const had = new Set(start.map(key)), has = new Set(end.map(key)), about = new Set([...start.filter(l => !has.has(key(l))), ...end.filter(l => !had.has(key(l)))].flatMap(l => l.map(e => e[0])).filter(r => !known.has(r)));
    if (!about.size) break; for (const r of about) { known.set(r, o.full(r)); parts.delete(r); } costs.clear();
  }
  if (sum(start) - sum(end) < WORTH) return null;
  // a plate comes where most of its parts were
  const from = l => { let b = 0, n = -1; start.forEach((s, i) => { const m = new Map(s), k = l.reduce((a, [r, q]) => a + Math.min(q, m.get(r) || 0) * area(r), 0); if (k > n) { n = k; b = i; } }); return b; };
  const why = (l, was) => {
    if (start.some(s => key(s) === key(l))) return '';
    const n = count(l), thing = (l.every(([r]) => /^bin/.test(o.part(r))) ? 'bin' : 'part') + (n > 1 ? 's' : ''), t = time(l), w = time(was), m = new Map(was), rest = add(was, l, -1);
    if (!t.changes) return '';
    if (rest.length && l.every(([r, q]) => (m.get(r) || 0) >= q) && t.changes < w.changes) { const less = w.min - t.min - time(rest).min; if (less >= WORTH) return `${n > 1 ? `These ${n} ${thing} get a plate of their own` : `This ${thing} gets a plate of its own`}: ${changes(t.changes)} instead of ${w.changes}, ${hours(less)} less.`; }
    // whole parts of several plates, now together
    const mine = new Map(l), before = start.map(s => norm(s.map(([r, q]) => [r, Math.min(q, mine.get(r) || 0)]))).filter(s => s.length), less = before.reduce((a, s) => a + time(s).min, 0) - t.min;
    return before.length > 1 && count(before.flat()) === n && less >= WORTH ? `These ${n} ${thing} share a plate: ${changes(t.changes)} in all, ${hours(less)} less than on ${before.length} plates.` : '';
  };
  return { plates: end.map(l => ({ l, at: from(l) })).sort((a, b) => a.at - b.at || time(b.l).changes - time(a.l).changes).map(({ l, at }) => ({ items: fit(l), why: why(l, start[at]) })) };
}

// What to say when the prime tower is off: it is one switch for the whole file. no: the plates without room for it, want: those that would have it (their numbers, as the slicer shows them), way: where the switch is
const several = l => l.join(', ').replace(/, ([^,]+)$/, ' and $1');
const towerNote = (no, want, way = 'Process, Others, Prime tower') => !no.length ? '' : `Plate${no.length > 1 ? 's' : ''} ${several(no)} ${no.length > 1 ? 'have' : 'has'} no room for the prime tower, the little tower that cleans the nozzle between two filaments. So it is off in this file.${want.length ? ` For cleaner colors on plate${want.length > 1 ? 's' : ''} ${several(want)}, turn it on before slicing (${way}), and off again for plate${no.length > 1 ? 's' : ''} ${several(no)}.` : ''}`;
// plan: partsPlan() output; meshes: parseSTL() of each render, same order; bed: {w, d, name}; extra: {hardware: [text],
// profile: the printer's artifact/profiles JSON, paint: the chosen filaments (paint.js), bed: the printer's key (fit.js),
// order: product codes that must come first, in this order (several files that share spools)}. One filament per product code.
// Packs the parts onto plates, one main filament per plate, then TPU parts onto plates of their own; where fewer filament changes
// save time, other plates (share; needs extra.bed), and then plates[i].why says so in words. Returns {spec (for
// build3MF), plates (summary), oversize (part names), notes}.
function layout(plan, meshes, bed, extra) {
  extra = extra || {};
  // filaments, in order of first use: [Filaments.get(code)]
  // extra.job (Planner.file): plates already packed for this printer, and which filament each part takes there
  const job = extra.job, fils = ((job || extra).order || []).map(Filaments.get);
  const fil = (part, piece, at, sub) => {
    const o = job ? null : Paint.ofPart(part, piece), code = job ? (sub === undefined ? job.parts[at].body : job.parts[at].subs[sub]) : Paint.filament(extra.paint || {}, o.k, o.what, extra.bed);
    let i = fils.findIndex(f => f.code === code);
    if (i < 0) i = fils.push(Filaments.get(code)) - 1;
    return i + 1;
  };
  const ext = plan.map((e, i) => fil(e.part, e.piece, i)), subExt = plan.map((e, i) => (e.subs || []).map((sb, k) => fil(sb.part, e.piece, i, k)));
  const flat = meshes.map((m, i) => ({ w: m.size[0], d: m.size[1], solid: solidOf(m), ref: i })), tower = pl => towerBy(pl.map(s => [s, flat[s.ref]]), bed);
  const plates = [], instances = [], towers = [], noTower = [], twoColors = [], over = [];
  const put = (pl, f, why) => {
    const i = plates.length, multi = pl.some(s => ext[s.ref] !== f || subExt[s.ref].some(x => x !== f)), t = tower(pl) || (multi && towerInside(pl.map(s => ({ ...s, mesh: meshes[s.ref] })), bed));
    const used = new Set([f]);
    plates.push({ fil: f, parts: {}, ...(why ? { why } : {}) }); towers.push(t || [15, 15]);
    if (multi && !t) noTower.push(i);
    twoColors.push(multi);
    for (const s of pl) {
      used.add(ext[s.ref]);
      instances.push({ obj: s.ref, plate: i, x: s.x, y: s.y, rot: s.rot });
      const nm = plan[s.ref].name;
      plates[i].parts[nm] = (plates[i].parts[nm] || 0) + 1;
      subExt[s.ref].forEach(x => used.add(x));
    }
    plates[i].material = [...used].map(x => fils[x - 1].label).join(' + ');
  };
  const down = [];      // [a plate, its main filament]
  // the plates of an order with fewer of them than the plain one gives, put down at once ([]: nothing left), or the items as they were
  const repack = (items, f) => {
    const isMulti = s => subExt[s.ref].some(x => x !== f), cramped = pl => pl.length > 1 && pl.some(isMulti) && !tower(pl);
    if (items.length < 2) return items;
    let plain = 0, its = items.slice();
    while (its.length) {
      const r = packFor(its, bed), bad = r.plates.find(cramped);
      if (!bad) { plain += r.plates.length; break; }
      its.splice(its.findIndex(it => it.ref === bad.find(isMulti).ref), 1); plain++;
    }
    const alt = [false, true].map(reserve => packFor(items, bed, { tries: TRIES, reserve }))
      .filter(r => r.plates.flat().length === items.length && !r.oversize.length && !r.plates.some(cramped)).sort((a, b) => a.plates.length - b.plates.length)[0];
    if (!alt || alt.plates.length >= plain) return items;
    alt.plates.forEach(pl => down.push([pl, f]));
    return [];
  };
  if (job) job.plates.forEach(p => put(p.items, ext[p.items[0].ref]));
  else fils.slice().forEach((fl, k) => {
    const f = k + 1;
    let items = [], later = [];
    plan.forEach((e, i) => { if (ext[i] === f) for (let q = 0; q < e.qty; q++) (e.fine ? later : items).push({ ...flat[i] }); });
    for (const some of [items, later]) { items = some;
    // a sliding cover prints alone: a plate where one of two plastics fails takes nothing else with it
    for (const it of items.filter(it => /^cover_slats$/.test(plan[it.ref].part))) { const r = packFor([it], bed); r.plates.forEach(pl => down.push([pl, f])); over.push(...r.oversize); items.splice(items.indexOf(it), 1); }
    // look for an order that needs fewer plates
    items = repack(items, f);
    // a plate with a two-material part needs room for the prime tower: if it is short of it, that part goes on its own
    while (items.length) {
      const r = packFor(items, bed), isMulti = s => subExt[s.ref].some(x => x !== f);
      const bad = r.plates.find(pl => pl.length > 1 && pl.some(isMulti) && !tower(pl));
      if (!bad) { r.plates.forEach(pl => down.push([pl, f])); over.push(...r.oversize); break; }
      const ref = bad.find(isMulti).ref, one = packFor([items.find(it => it.ref === ref)], bed);
      one.plates.forEach(pl => down.push([pl, f])); over.push(...one.oversize);
      items.splice(items.findIndex(it => it.ref === ref), 1);
    } }      // (later: what prints in finer layers has plates of its own: on one plate all parts go up together)
  });
  // packed for room so far; now for the filament changes too
  const T = !job && extra.bed && down.length ? node ? require('./timemodel.js') : root.TimeModel : null;
  const shared = T && share(down.map(d => d[0]), { T, bed: extra.bed, shape: bed, size: r => meshes[r].size, solid: r => flat[r].solid, body: r => ext[r], subs: r => subExt[r], type: f => fils[f - 1].type, family: f => fils[f - 1].family, still: r => !!plan[r].fine, part: r => plan[r].part,
    light: r => T.colors(meshes[r], { subs: meshes[r].subs }), full: r => T.features(meshes[r], { settings: plan[r].settings, subs: meshes[r].subs, lanes: plan[r].lanes }) });
  // the main filament: the one most of the plate is printed in
  const main = pl => { const a = new Map(); for (const { ref } of pl) a.set(ext[ref], (a.get(ext[ref]) || 0) + meshes[ref].size[0] * meshes[ref].size[1]); return [...a].sort((x, y) => y[1] - x[1] || x[0] - y[0])[0][0]; };
  if (shared) shared.plates.forEach(p => put(p.items, main(p.items), p.why)); else down.forEach(d => put(...d));
  plates.forEach((p, i) => { p.name = job ? job.plates[i].name : `${i + 1} · ${p.material}${fils[p.fil - 1].family === 'TPU' ? ' feet' : ''}`; });
  const oversize = over.map(i => plan[i].name);
  const subNo = (part, sub, i) => subExt[i][plan[i].subs.findIndex(sb => sb.part === sub)];
  // the bottom panels with feet printed into them. (Of several cabinets one can have them and another not)
  const footed = plan.map((e, i) => i).filter(i => (plan[i].subs || []).some(sb => sb.part === 'cabinet_bottom_feet')), both = l => [...new Set(l)].join(' or ');
  const filsOf = re => [...new Set(plan.flatMap((e, i) => (e.subs || []).flatMap((sb, k) => re.test(sb.part) ? [subExt[i][k]] : [])))].sort((x, y) => x - y), inkFils = filsOf(/_(jmarks|names)$/), leverFils = filsOf(/_lever$/);
  // Two nozzles and rubber in a part: the rubber gets a nozzle of its own, everything else the other one. Left alone, Bambu Studio now and then puts both into one nozzle (it counts what it purges, not that TPU
  // comes from the outside holder and cannot take turns in there), and the time model (sameSide) counts on it too. Not where a part is out of reach for one of the nozzles
  const isTPU = fils.map(f => f.family === 'TPU'), used = plates.map((_, i) => new Set(instances.filter(it => it.plate === i).flatMap(it => [ext[it.obj], ...subExt[it.obj]])));
  const reached = i => instances.every(it => { if (it.plate !== i) return true; const w = meshes[it.obj].size[it.rot === 90 ? 1 : 0] / 2; return it.x - w >= bed.both[0] - 0.01 && it.x + w <= bed.both[1] + 0.01; });
  const soft = bed.soft && !Printers.get(extra.bed) ? plates.map((_, i) => i).filter(i => [...used[i]].some(f => isTPU[f - 1]) && [...used[i]].some(f => !isTPU[f - 1]) && reached(i)) : [];
  for (const i of soft) plates[i].nozzles = bed.soft > 0 ? isTPU.map(t => t ? bed.soft : 3 - bed.soft) : bed.soft;
  // a picture on a side lies on the plate. There the side itself goes first and its colors into the places it leaves for them: a small spot of color printed first would stand all alone on the plate, and could come off
  plates.forEach((p, i) => { if (!instances.some(it => it.plate === i && /^cabinet_side/.test(plan[it.obj].part) && (plan[it.obj].subs || []).some(s => s.art))) return; const own = [...new Set(instances.filter(it => it.plate === i).map(it => ext[it.obj]))]; p.first = [...own, ...fils.map((_, k) => k + 1).filter(f => !own.includes(f))]; });
  const project = extra.profile ? projectSettings(extra.profile, fils, towers) : null;
  if (project && noTower.length) project.enable_prime_tower = '0';
  const whole = Object.assign({}, ...plan.map(e => e.project)); if (project) Object.assign(project, whole);      // (settings that a part needs and that a slicer has only for the whole file)
  const tpu = fils.find(f => f.family === 'TPU'), soft75 = !extra.bed || Filaments.has(extra.bed, 'GFU06'), other = Filaments.other(extra.bed);
  const list = parts => Object.entries(parts).map(([k, v]) => `${k} ×${v}`).join(', ');
  // the tower is one switch for the whole file: say where it is missed
  const want = plates.map((p, i) => i).filter(i => !noTower.includes(i) && towers[i] && twoColors[i]), no1 = i => (job && /^\d+(?= )/.exec(job.plates[i].name) || [i + 1])[0], nums = l => several(l.map(no1));
  const tip = project ? towerNote(noTower.map(no1), want.map(no1)) : '';
  const heads = other ? [] : fils.map(f => Paint.hotendNote(f.code, extra.bed)).filter(Boolean);
  const side = soft.length && bed.soft > 0 ? `Plate ${nums(soft)}: the ${bed.soft === 2 ? 'right' : 'left'} nozzle prints the ${tpu.typeName}, the ${bed.soft === 2 ? 'left' : 'right'} one everything else.` : '';
  const none = extra.profile && extra.profile.more ? fils.filter(f => f.maker && !presetOf(extra.profile.more, f)).map(f => f.label) : [], odd = none.length ? `Bambu Studio has no settings for ${both(none).replace(/ or /g, ' and ')} on this printer, so the file has those of PLA. Choose the right ones there before you print.` : '';
  const cutIn = footed.some(i => (plan[i].over || {}).joint_marks === 'engraved') ? `The names on the CABINET BOTTOM are cut in: the ${Printers.get(extra.bed).n} has two toolheads, and the rubber feet take the second one.` : '';
  const combs = combsOf(plan);
  const notes = [
    'GridfiniDrawer: every part, plated, from the configurator.',
    `Printer: ${bed.name || ''}, ${bed.w} × ${bed.d} mm.${bed.both ? ' Parts lie where both nozzles reach; any wider than 300 mm sit within the left nozzle’s reach.' : ''} Parts are already in their print orientation; print them as placed, supports off.${combs ? ' ' + combs : ''}`,
    '',
    ...plates.map((p, i) => `Plate ${i + 1} (filament ${p.fil}, ${p.material}): ${list(p.parts)}${p.why ? `. ${p.why}` : ''}`),
    '',
    fils.every(f => f.brand === undefined) ? 'Filaments (Bambu Lab, with product code):' : 'Filaments:',
    ...fils.map((f, i) => `${i + 1}: ${f.brand === undefined && fils.some(x => x.brand !== undefined) ? 'Bambu Lab ' : ''}${f.label}${f.brand === undefined ? ` (${f.code})` : f.sku ? ` (${f.sku})` : ''}`),
    ...(tpu && other ? ['The softer the TPU of the feet, the better they grip.'] : tpu && tpu.type !== 'GFU06' ? [soft75 ? `The feet are set to ${tpu.typeName}. TPU 75A is softer and grips best. It needs the hotend for 2.85 mm filament.` : `Bambu Studio has no TPU 75A preset for this printer, so the feet are set to ${tpu.typeName}. For TPU 75A, check the filament maker's settings before printing them.`] : []),
    ...(tip ? [tip] : []), ...(odd ? [odd] : []), ...heads,
    ...(plates.some(p => fils[p.fil - 1].family === 'TPU') ? [plan.some(e => e.bigFeet)
      ? `The feet print in ${tpu.typeName}, pad down. Each large pad fits only its own seat in the bottom panel (left / right, front / back): lay it in, push each anchor plug home by thumb, then press the pad flat into its seat.`
      : `The feet print in ${tpu.typeName}. Push them into the bottom panel’s sockets by thumb.`] : []),
    ...(footed.length ? [`Printed-in feet: the bottom panel is one object of two parts: the panel in filament ${both(footed.map(i => ext[i]))} and the feet in filament ${both(footed.map(i => subNo('cabinet_bottom', 'cabinet_bottom_feet', i)))} (${tpu.typeName}), locked into undercut cavities. ${side || `Print it on a TPU-capable setup${extra.bed === 'h3c' ? ` (the H3C's TPU hotend)` : ''}.`}`] : []),
    ...plan.flatMap((e, i) => (e.subs || []).some(sb => sb.part === 'cover_band') ? [`Drawer cover: ${e.name} is one object of two parts: the slats in filament ${ext[i]} and the soft tracks that hold them together in filament ${subNo(e.part, 'cover_band', i)}. The tracks need TPU 75A${tpu && tpu.type !== 'GFU06' ? `; this file has ${tpu.typeName}, which is stiffer` : ''}. Print it as it lies, and keep "Only one wall on top surfaces" at "Not applied": then the soft lines run through in one go.`] : []),
    ...plan.flatMap((e, i) => (e.subs || []).filter(sb => /^lock_(top|bar)_marks$/.test(sb.part)).map(sb => `Inlaid lock marks: ${e.name.split(' + ')[0]} is one object of two parts: the part itself in filament ${ext[i]} and the marks in filament ${subNo(e.part, sb.part, i)} (${fils[subNo(e.part, sb.part, i) - 1].label}).`)),
    ...(inkFils.length ? [`The names on the parts are in a second color, flush with the part: filament ${inkFils.join(', ')}.${cutIn ? ' ' + cutIn : ''}`] : []),
    ...(leverFils.length ? [`The unlock levers are in a second color: filament ${leverFils.join(', ')}.`] : []),
    ...(plan.some(e => e.part === 'lock_portal') ? ['Lock frame: print it solid, 100 % infill. The 3MF sets this for that object; check it if you import the parts another way.'] : []),
    ...((extra && extra.hardware) || []),
    ...(oversize.length ? ['', 'TOO BIG FOR THIS BED: ' + oversize.join(', ') + ' (each on its own plate; pick a bigger printer or change the size).'] : []),
  ].join('\n') + '\n';
  // finer layers over the face of the fronts, on plates where every part has them
  plates.forEach((_, i) => { const l = instances.filter(it => it.plate === i); if (l.length && l.every(it => plan[it.obj].fine)) for (const it of l) it.fine = plan[it.obj].fine; });
  const spec = {
    objects: plan.map((e, i) => ({ name: e.qty > 1 ? `${e.name} ×${e.qty}` : e.name, mesh: meshes[i], part: e.part, settings: e.settings, extruder: ext[i],
                                   subs: (e.subs || []).map((sb, k) => ({ name: sb.name, mesh: meshes[i].subs[k], extruder: subExt[i][k], ...(sb.settings ? { settings: sb.settings } : {}) })).filter(s => s.mesh.T.length) })),
    project, whole,
    instances, plates: plates.map(p => ({ name: p.name, ...(p.nozzles ? { nozzles: p.nozzles } : {}), ...(p.first ? { first: p.first } : {}) })), bed, notes,
    title: extra.title || 'GridfiniDrawer', description: extra.description || 'Every part of a GridfiniDrawer cabinet, in print orientation, plated by the configurator.',
  };
  return { spec, plates, oversize, notes, combs, tip: [...heads, side, cutIn, odd, tip, combs].filter(Boolean).join(' '), filaments: fils, towers, noTower, twoColors, no1 };
}

// Every part of a design as an STL of its own: [{ name, parts: what goes into the file, drawer, over, file }]. An STL has no colors, so what prints in a second filament is an entry of its own, in the same place;
// but the small supports of a bottom belong to it: without them its joints hang in the air. options: all values of the model's `part`; those that are not in the plan and can be of use alone come last (more: true)
function singles(p, o = {}, options = []) {
  const out = [], seen = new Set(), put = (name, parts, e, more) => {
    const k = JSON.stringify([parts, e.drawer, e.over || {}]); if (seen.has(k)) return; seen.add(k); let n = name; for (let i = 2; out.some(x => x.name === n); i++) n = `${name} (${i})`;
    out.push({ name: n, parts, drawer: e.drawer || 0, over: e.over || {}, more: !!more, file: 'gridfinidrawer_' + n.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') + '.stl' }); };
  for (const e of partsPlan(p, { ...o, paint: undefined })) {
    const of = / \((?:[^()]*, )?(drawer [^()]*)\)$/.exec(e.name), name = / \+ /.test(e.name) ? e.name.replace(/ \+ .*$/, '') + (of ? ` (${of[1]})` : '') : e.name, S = e.subs || [], comb = s => /_supports$/.test(s.part);
    put(name, [e.part, ...S.filter(comb).map(s => s.part)], e);
    for (const s of S) if (!comb(s)) put(`${name}: only ${s.name.charAt(0).toLowerCase() + s.name.slice(1)}`, [s.part], e);
  }
  const used = new Set(out.flatMap(x => x.parts)), names = o.names || {};
  const like_ = { labels: 'labels_plate', handle: 'handles', ch_dowels: 'ch_dowel' };      // (another form of something in the plan)
  for (const v of options) if (!used.has(v) && (used.has(like_[v]) || used.has('sbs_keys') && /^sbs_/.test(v))) put(names[v] || v, [v], {}, true);
  return out;
}
// binary STLs that lie in the same place, as one
function joinSTL(L) {
  if (L.length < 2) return L[0]; const U = L.map(b => b instanceof Uint8Array ? b : new Uint8Array(b)), n = U.map(b => new DataView(b.buffer, b.byteOffset).getUint32(80, true)), out = new Uint8Array(84 + 50 * n.reduce((a, x) => a + x, 0)); out.set(U[0].subarray(0, 80));
  new DataView(out.buffer).setUint32(80, n.reduce((a, x) => a + x, 0), true); let at = 84; U.forEach((b, i) => { out.set(b.subarray(84, 84 + 50 * n[i]), at); at += 50 * n[i]; }); return out;
}

const api = { singles, joinSTL, parseSTL, joined, spread, flush, combsOf, byHand, pack, packFor, xmlEsc, plateColumns, plateOrigin, build3MF, zip, browserDeflate, browserStream, crc32, partsPlan, basePlan, softOf, layout, projectSettings, towerSpot, towerInside, towerBy, towerNote, solidOf, areaOf, barsOf, changes, hours };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.Plater = api;
})(typeof self !== 'undefined' ? self : this);
