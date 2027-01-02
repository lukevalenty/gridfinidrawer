// Print time and filament of a plate from the part meshes alone (no slicer), calibrated on plates sliced with Bambu Studio.
//   TimeModel.features(mesh, { settings, subs: [mesh], lanes, bin }) -> feat        plain JSON, once per part
//   TimeModel.part(feat, bed, { body: typeId, subs: [typeId | null], cut: [bool] }) -> c   once per part and printer model; null: without that body, cut: engraved instead
//   TimeModel.plate(bed, [{ c, q, body: code, subs: [code | null] }]) -> { min, grams: { code: g }, changes }
//   TimeModel.lastUse(bed, entries) -> { code: minutes into the plate at which this filament is used for the last time }
//   TimeModel.colors(mesh, { subs: [mesh] }) -> c   only which color is on which layer, in a few ms: plate() then gives the changes, and the minutes of the start, the changes and the tower
//   TimeModel.apart(bed, entries) -> { a, b, min, changes, whole } | null   the best way to divide them over two plates (a, b: numbers of entries), and what one plate takes; null: one plate, whatever a plate change costs
//   TimeModel.sure(bed) -> bool   false: not checked on sliced plates, only worked out from the printer's profile
// The time is a sum over what the printer does: walls, solid layers, sparse infill, bridges, first layer, travel, each with the
// speed and acceleration of the printer's own profile; plus the start, the filament changes and the prime tower.
// calibrate.js prints how well it does. A plain script: a global `TimeModel` in the page, module.exports in node.
(function (root) {
'use strict';
const H = 0.2;                                   // layer height
const pop = v => { v -= v >>> 1 & 0x55555555; v = (v & 0x33333333) + (v >>> 2 & 0x33333333); return (v + (v >>> 4) & 0x0f0f0f0f) * 0x01010101 >>> 24; };
// toggles, in every grid column a triangle covers, the bits of all layers above it: what is left set is solid
function fill(M, W, nx, ny, x0, y0, g, m) {
  const V = m.V, T = m.T;
  for (let t = 0; t < T.length; t += 3) {
    const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3;
    const ax = V[a], ay = V[a + 1], az = V[a + 2], ux = V[b] - ax, uy = V[b + 1] - ay, uz = V[b + 2] - az, vx = V[c] - ax, vy = V[c + 1] - ay, vz = V[c + 2] - az;
    const nz = ux * vy - uy * vx; if (nz === 0) continue;
    const zx = -(uy * vz - uz * vy) / nz, zy = -(uz * vx - ux * vz) / nz;
    const lo = Math.min(ay, V[b + 1], V[c + 1]), hi = Math.max(ay, V[b + 1], V[c + 1]), zl = Math.min(az, V[b + 2], V[c + 2]), zh = Math.max(az, V[b + 2], V[c + 2]);
    for (let j = Math.max(0, Math.ceil((lo - y0) / g)), je = Math.min(ny, Math.ceil((hi - y0) / g)); j < je; j++) {
      const y = y0 + j * g; let l = Infinity, r = -Infinity;
      for (let e = 0; e < 3; e++) {
        let p = e === 0 ? a : e === 1 ? b : c, q = e === 0 ? b : e === 1 ? c : a;
        if (V[p + 1] > V[q + 1] || (V[p + 1] === V[q + 1] && V[p] > V[q])) { const s = p; p = q; q = s; }
        if (V[p + 1] < y && V[q + 1] >= y) { const x = V[p] + (y - V[p + 1]) * (V[q] - V[p]) / (V[q + 1] - V[p + 1]); if (x < l) l = x; if (x > r) r = x; }
      }
      if (r <= l) continue;
      for (let i = Math.max(0, Math.ceil((l - x0) / g)), ie = Math.min(nx, Math.ceil((r - x0) / g)); i < ie; i++) {
        let z = az + zx * (x0 + i * g - ax) + zy * (y - ay); z = z < zl ? zl : z > zh ? zh : z;
        const k = Math.max(0, Math.ceil(z / H - 0.5 - 1e-4)), w = k >> 5; if (w >= W) continue;
        const o = (j * nx + i) * W; M[o + w] ^= -1 << (k & 31); for (let n = w + 1; n < W; n++) M[o + n] ^= -1;
      }
    }
  }
}
// length of the outline on every layer, from the upright share of each face
function outline(m, out, on) {
  const V = m.V, T = m.T, n = out.length; let vol = 0;
  for (let t = 0; t < T.length; t += 3) {
    const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, ax = V[a], ay = V[a + 1], az = V[a + 2];
    const ux = V[b] - ax, uy = V[b + 1] - ay, uz = V[b + 2] - az, vx = V[c] - ax, vy = V[c + 1] - ay, vz = V[c + 2] - az;
    const kx = uy * vz - uz * vy, ky = uz * vx - ux * vz, kz = ux * vy - uy * vx, s = Math.sqrt(kx * kx + ky * ky) / 2;
    vol += (az + (uz + vz) / 3) * kz / 2;
    if (s < 1e-9) continue;
    if (on) for (let k = Math.max(0, Math.ceil(Math.min(az, V[b + 2], V[c + 2]) / H - 0.5)), e = Math.min(n, Math.max(az, V[b + 2], V[c + 2]) / H - 0.5); k < e; k++) on[k] = 1;
    const z0 = Math.min(az, V[b + 2], V[c + 2]) / H, z1 = Math.max(az, V[b + 2], V[c + 2]) / H, d = s / H / (z1 - z0);
    for (let k = Math.max(0, Math.floor(z0)); k < z1 && k < n; k++) out[k] += d * (Math.min(z1, k + 1) - Math.max(z0, k));
  }
  return vol;
}
// corners of the outlines (turns of more than 30 degrees), summed over all layers: upright edges between two faces that differ in direction. And how far the rest of the outline turns, in radians: round holes and corners
function corners(m) {
  const V = m.V, T = m.T, n = T.length, B = 32 - Math.clz32(n * 2), mask = (1 << B) - 1, key = new Int32Array(1 << B).fill(-1), nn = new Float32Array(n / 3 * 2); let out = 0, arc = 0;
  for (let t = 0; t < n; t += 3) {
    const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2];
    const kx = uy * vz - uz * vy, ky = uz * vx - ux * vz, s = Math.sqrt(kx * kx + ky * ky), i = t / 3 * 2; if (s < 1e-9) continue; nn[i] = kx / s; nn[i + 1] = ky / s;
    for (let e = 0; e < 3; e++) {
      const p = T[t + e], q = T[t + (e + 1) % 3], dz = Math.abs(V[p * 3 + 2] - V[q * 3 + 2]); if (dz < 0.05) continue;
      const u = Math.min(p, q), v = Math.max(p, q); let h = Math.imul(Math.imul(u, 0x9E3779B1) ^ v, 0x85EBCA6B) >>> 32 - B;
      for (;;) { const f = key[h]; if (f < 0) { key[h] = t + e; break; }
        const f0 = f - f % 3, p2 = T[f], q2 = T[f0 + (f - f0 + 1) % 3]; if (Math.min(p2, q2) === u && Math.max(p2, q2) === v) { const j = f0 / 3 * 2; const c = nn[i] * nn[j] + nn[i + 1] * nn[j + 1]; if (c < 0.866) out += dz / H; else if (c < 0.99999) arc += Math.acos(c) * dz / H; break; }
        h = h + 1 & mask; }
    }
  }
  return [out, arc];
}
function features(mesh, opts) {
  const st = (opts || {}).settings || {}, subs = ((opts || {}).subs || []).map(m => m || { V: [], T: [] }), all = [mesh, ...subs];
  let lo = [1e9, 1e9], hi = [-1e9, -1e9, 0];
  for (const m of all) for (let i = 0; i < m.V.length; i += 3) { const x = m.V[i], y = m.V[i + 1], z = m.V[i + 2]; if (x < lo[0]) lo[0] = x; if (x > hi[0]) hi[0] = x; if (y < lo[1]) lo[1] = y; if (y > hi[1]) hi[1] = y; if (z > hi[2]) hi[2] = z; }
  const L = Math.max(1, Math.round(hi[2] / H)), W = (L + 31) >> 5, w = hi[0] - lo[0], d = hi[1] - lo[1];
  const N0 = w * d / 0.757, slopes = !!(opts || {}).lanes, g = N0 * 4 < 60000 || slopes ? 0.435 : N0 * W < 450000 ? 0.87 : 1.74, nx = Math.ceil(w / g) + 3, ny = Math.ceil(d / g) + 3, x0 = lo[0] - 0.4137 * g - g, y0 = lo[1] - 0.4371 * g - g;
  const M = new Int32Array(nx * ny * W), bodies = all.map((m, i) => {
    const P = new Float64Array(L), on = new Uint8Array(L), vol = outline(m, P, on), layers = [];      // layers: where the body is cut at half height
    on.forEach((v, k) => { if (v) layers.push(k); });
    fill(M, W, nx, ny, x0, y0, g, m); return { vol, P, layers };
  });
  const top = +(st.top_shell_layers || 5), bot = 3, e = g > 1 ? 1 : Math.round(0.87 / g), e2 = g > 1 ? 0 : e;      // the two walls are 0.87 mm wide
  const n = nx * ny, I = new Int32Array(n * W);          // inside the walls
  for (let j = e; j < ny - e; j++) for (let i = e; i < nx - e; i++) { const o = (j * nx + i) * W; for (let k = 0; k < W; k++) { const p = o + k; I[p] = M[p] && M[p] & M[p - e * W] & M[p + e2 * W] & M[p - e * nx * W] & M[p + e2 * nx * W]; } }
  // classes: 0 top surface, 1 bridge (over air), 2 inner solid, 3 sparse, 4 first layer, 5 all of the material, 6 solid just above sparse (Bambu Studio prints it as a bridge)
  const area = new Float64Array(7), edge = new Float64Array(7), C = [0, 1, 2, 3, 4, 5, 6].map(() => new Int32Array(n * W));
  for (let c = 0; c < n; c++) {
    const o = c * W; let any = 0; for (let k = 0; k < W; k++) any |= I[o + k]; for (let k = 0; k < W; k++) C[5][o + k] = M[o + k];
    if (!any) continue;
    for (let k = 0; k < W; k++) {
      const m = M[o + k], up = k + 1 < W ? M[o + k + 1] : 0, dn = k ? M[o + k - 1] : 0, i = I[o + k];
      let A = m >>> 1 | up << 31, B = m << 1 | (k ? dn >>> 31 : 0); const T0 = i & ~A, B0 = i & ~B & (k ? -1 : ~1), F = k ? 0 : i & 1;
      if (slopes) { const u = k + 1 < W ? I[o + k + 1] : 0, d = k ? I[o + k - 1] : 0; for (let s = 1; s < top; s++) A &= i >>> s | u << 32 - s; for (let s = 1; s < bot; s++) B &= i << s | (k ? d >>> 32 - s : 0); }
      for (let s = 2; s <= top; s++) A &= m >>> s | up << 32 - s;
      for (let s = 2; s <= bot; s++) B &= m << s | (k ? dn >>> 32 - s : 0);
      C[4][o + k] = F; C[0][o + k] = T0 & ~F; C[1][o + k] = B0 & ~T0; C[3][o + k] = i & A & B; C[2][o + k] = i & ~(A & B) & ~T0 & ~B0 & ~F;
    }
  }
  // Round and V-shaped lanes are slopes. The slicer keeps the shell beside a slope as thick as on top (ensure vertical shell thickness), so sparse infill is only where there is plastic in all the layers counted above and below,
  // and nowhere in a strip as narrow as one line. Upright walls do not change by it, so the other parts are counted without (their numbers K have it in them)
  if (slopes) { const S = C[3].slice(), dy = nx * W; for (let p = dy; p < S.length - dy; p++) { const v = S[p] && S[p] & (~S[p - W] & ~S[p + W] | ~S[p - dy] & ~S[p + dy]); if (v) { C[3][p] &= ~v; C[2][p] |= v; } } }
  for (let c = 0; c < n; c++) { const o = c * W; for (let k = 0; k < W; k++) { const v = C[2][o + k] & (C[3][o + k] << 1 | (k ? C[3][o + k - 1] >>> 31 : 0)); C[6][o + k] = v; C[2][o + k] &= ~v; } }
  for (let q = 0; q < 7; q++) { const X = C[q], dn = nx * W; let a = 0, b = 0;
    for (let p = 0; p < X.length - dn; p++) { const v = X[p]; if (v) a += pop(v); const h = v ^ X[p + W], u = v ^ X[p + dn]; if (h) b += pop(h); if (u) b += pop(u); }
    area[q] = a * g * g; edge[q] = b * g; }
  const P = bodies[0].P, al = new Float64Array(L), so = new Float64Array(L);       // material and solid infill per layer, from every third column
  for (let j = 1; j < ny; j += 3) for (let i = 1; i < nx; i += 3) { const o = (j * nx + i) * W; for (let k = 0; k < L; k++) if (M[o + (k >> 5)] >>> (k & 31) & 1) { const p = o + (k >> 5); al[k] += 9 * g * g; if ((C[0][p] | C[1][p] | C[2][p] | C[6][p]) >>> (k & 31) & 1) so[k] += 9 * g * g; } }
  const r = v => Math.round(v * 10) / 10, sum = a => a.reduce((x, y) => x + y, 0);
  const turns = all.map(corners);
  return { ...((opts || {}).lanes ? { lanes: 1 } : {}), ...((opts || {}).bin ? { bin: 1 } : {}), layers: L, dens: parseFloat(st.sparse_infill_density || 15) / 100, ...(+st.wall_loops > 2 ? { loops: +st.wall_loops } : {}), vol: bodies.map(b => r(b.vol)), wall: bodies.map(b => r(sum(b.P))), wall1: bodies.map(b => r(b.P[0])),
    turn: turns.map(t => Math.round(t[0])), arc: turns.map(t => Math.round(t[1])), area: [...area].map(r), edge: [...edge].map(r), own: (bodies[0].layers.at(-1) || 0) + 1, at: bodies.slice(1).map(b => b.layers), P: [...P].map(Math.round), A: [...al].map(Math.round), S: [...so].map(Math.round) };
}

// ---------------------------------------------------------------- printers and filaments
// <table>
// (made by mktable.js)
const BED = {
  h3c: {outer:[200,7000,0.42],inner:[300,12000,0.45],solid:[250,20000,0.42],sparse:[350,20000,0.45],top:[200,2000,0.42],first:[105,500,0.6],bridge:[50,20000,0.4],gap:[250,20000,0.42],wall1:50,arcs:0,load:15,unload:28,swap:4,two:0},
  h2d: {outer:[200,5000,0.42],inner:[300,8000,0.45],solid:[250,8000,0.42],sparse:[350,8000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,8000,0.4],gap:[250,8000,0.42],wall1:50,arcs:0,load:26,unload:26,swap:5.6,two:1},
  h2dp: {outer:[200,5000,0.42],inner:[300,8000,0.45],solid:[250,8000,0.42],sparse:[350,8000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,8000,0.4],gap:[250,8000,0.42],wall1:50,arcs:0,load:30,unload:30,swap:5.6,two:1},
  h2c: {outer:[200,5000,0.42],inner:[300,8000,0.45],solid:[250,8000,0.42],sparse:[350,8000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,8000,0.4],gap:[250,8000,0.42],wall1:50,arcs:0,load:15,unload:15,swap:5,two:1},
  h2s: {outer:[200,5000,0.42],inner:[300,10000,0.45],solid:[250,10000,0.42],sparse:[350,10000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,10000,0.4],gap:[250,10000,0.42],wall1:50,arcs:0,load:29,unload:28,swap:0,two:0},
  a2l: {outer:[200,5000,0.42],inner:[300,6000,0.45],solid:[250,6000,0.42],sparse:[270,6000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,6000,0.4],gap:[250,6000,0.42],wall1:50,arcs:0,load:11,unload:12,swap:0,two:0},
  a1: {outer:[200,5000,0.42],inner:[300,6000,0.45],solid:[250,6000,0.42],sparse:[270,6000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,6000,0.4],gap:[250,6000,0.42],wall1:50,arcs:1,load:25,unload:29,swap:0,two:0},
  p2s: {outer:[200,6000,0.42],inner:[300,10000,0.45],solid:[250,10000,0.42],sparse:[270,10000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,10000,0.4],gap:[250,10000,0.42],wall1:50,arcs:0,load:26,unload:31,swap:0,two:0},
  p3c: {outer:[200,7000,0.42],inner:[300,12000,0.45],solid:[250,20000,0.42],sparse:[350,20000,0.45],top:[200,2000,0.42],first:[105,500,0.6],bridge:[50,20000,0.4],gap:[250,20000,0.42],wall1:50,arcs:0,load:15,unload:28,swap:4,two:0},
  x2d: {outer:[200,5000,0.42],inner:[300,10000,0.45],solid:[250,10000,0.42],sparse:[270,10000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,10000,0.4],gap:[250,10000,0.42],wall1:50,arcs:0,load:29,unload:29,swap:5,two:1,
    bowden:{outer:[50,1000,0.42],inner:[200,1000,0.45],solid:[200,1000,0.42],sparse:[200,1000,0.45],top:[200,1000,0.42],first:[105,500,0.5],bridge:[50,1000,0.4],gap:[250,1000,0.42],wall1:50,arcs:0,So:1.19,Gs:0.42}},
  p1s: {outer:[200,5000,0.42],inner:[300,10000,0.45],solid:[250,10000,0.42],sparse:[270,10000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,10000,0.4],gap:[250,10000,0.42],wall1:50,arcs:1,load:29,unload:28,swap:0,two:0},
  p1p: {outer:[200,5000,0.42],inner:[300,10000,0.45],solid:[250,10000,0.42],sparse:[270,10000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,10000,0.4],gap:[250,10000,0.42],wall1:50,arcs:1,load:29,unload:28,swap:0,two:0},
  x1: {outer:[200,5000,0.42],inner:[300,10000,0.45],solid:[250,10000,0.42],sparse:[270,10000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,10000,0.4],gap:[250,10000,0.42],wall1:50,arcs:1,load:29,unload:28,swap:0,two:0},
  x1e: {outer:[200,5000,0.42],inner:[300,10000,0.45],solid:[250,10000,0.42],sparse:[270,10000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,10000,0.4],gap:[250,10000,0.42],wall1:50,arcs:1,load:29,unload:28,swap:0,two:0},
  a1mini: {outer:[200,5000,0.42],inner:[300,6000,0.45],solid:[250,6000,0.42],sparse:[270,6000,0.45],top:[200,2000,0.42],first:[105,500,0.5],bridge:[50,6000,0.4],gap:[250,6000,0.42],wall1:50,arcs:1,load:28,unload:34,swap:0,two:0},
};
// bowden: the other nozzle of the X2D, by its own profile. Bambu Studio prints through it whatever lies on a plate with rubber: a cabinet bottom with its feet took 288 minutes instead of the 178 that the first row gives.
// So, Gs (in place of K.So, and a share of the gaps): at 50 mm/s there is nothing left to slow down at holes and overhangs, and the gaps are so short that the nozzle never gets fast. Both measured by feature on two sliced plates
const TYPE = {
  GFA00: [[21,1.235,4,20],{h3c:[25,1.235,4,20],h2d:[25,1.235,4,20],h2dp:[25,1.235,4,20],h2s:[25,1.235,4,20],p3c:[25,1.235,4,20],a1:[21,1.235,6,20],a1mini:[21,1.235,6,20],h2c:[25,1.247,4,20],a2l:[23,1.235,6,20]}],
  GFA01: [[25,1.294,4,20],{p1s:[22,1.294,4,20],p1p:[22,1.294,4,20],x1:[22,1.294,4,20],x1e:[22,1.294,4,20],a1:[22,1.294,6,20],a1mini:[22,1.294,6,20],h2c:[25,1.32,4,20],a2l:[24,1.294,6,20],p2s:[22,1.333,4,20],x2d:[22,1.328,4,20]}],
  GFA10: [[21,1.186,8,20],{a1:[18,1.186,8,20],p1s:[18,1.186,8,20],p1p:[18,1.186,8,20],x1:[18,1.186,8,20],x1e:[18,1.186,8,20],a1mini:[18,1.186,8,20],h2c:[21,1.21,8,20],x2d:[21,1.22,8,20]}],
  GFA06: [[12,1.245,6,20],{p1s:[12,1.245,4,20],p1p:[12,1.245,4,20],x1:[12,1.245,4,20],x1e:[12,1.245,4,20],h3c:[12,1.245,10,20],h2s:[12,1.245,10,20],p3c:[12,1.245,10,20],a2l:[12,1.245,8,20],a1:[12,1.245,8,20],a1mini:[12,1.245,8,20],h2c:[12,1.257,6,10]}],
  GFG02: [[21,1.216,10,20],{h3c:[25,1.216,10,20],h2d:[25,1.216,10,20],h2dp:[25,1.216,10,20],h2s:[25,1.216,10,20],p3c:[25,1.216,10,20],a2l:[18,1.203,7,10],a1:[18,1.203,7,10],a1mini:[18,1.203,7,10],h2c:[25,1.242,10,20]}],
  GFG03: [[15,1.302,12,10],{h2d:[18,1.302,12,10],h2dp:[18,1.302,12,10],h2s:[18,1.302,12,10],h3c:[18,1.188,12,10],p3c:[18,1.188,12,10],a1:[13,1.288,12,10],a1mini:[13,1.288,12,10],p2s:[13,1.302,12,10],x2d:[13,1.302,12,10],h2c:[15,1.315,12,10],a2l:[13,1.274,12,10]}],
  GFG00: [[15,1.188,12,10],{h3c:[18,1.188,12,10],h2d:[18,1.188,12,10],h2dp:[18,1.188,12,10],h2s:[18,1.188,12,10],p3c:[18,1.188,12,10],a2l:[13,1.175,12,10],a1:[13,1.175,12,10],a1mini:[13,1.175,12,10],h2c:[18,1.212,12,10]}],
  GFA18: [[16,1.372,4,20],{a2l:[16,1.372,6,20],a1:[16,1.372,6,20],a1mini:[16,1.372,6,20],h2d:[20,1.294,4,20],h2dp:[20,1.294,4,20],h3c:[20,1.414,6,20],h2c:[20,1.333,4,20],h2s:[20,1.372,6,20],p2s:[16,1.414,4,20],p3c:[20,1.4,6,20],x2d:[16,1.441,4,20]}],
  GFA19: [[12,1.215,8,20],{a2l:[12,1.215,10,20],a1:[12,1.215,10,20],a1mini:[12,1.215,10,20]}],
  GFA20: [[15,1.235,8,20],{a2l:[12,1.235,4,20],a1:[12,1.235,4,20],a1mini:[12,1.235,4,20],p2s:[18,1.235,8,20],x2d:[18,1.235,8,20],h2c:[15,1.247,8,20],p3c:[15,1.235,10,20]}],
  GFA17: [[12,1.196,8,20],{h2c:[12,1.208,8,20]}],
  GFA02: [[21,1.225,4,20],{h3c:[21,1.225,6,20],h2s:[21,1.225,6,20],a2l:[21,1.225,6,20],a1:[21,1.225,6,20],p2s:[21,1.225,6,20],a1mini:[21,1.225,6,20],h2c:[21,1.25,4,20],p3c:[21,1.225,8,20]}],
  GFA07: [[12,1.196,4,20],{h3c:[12,1.196,6,20],h2s:[12,1.196,6,20],a1:[12,1.196,6,20],p2s:[12,1.196,6,20],p3c:[12,1.196,6,20],a1mini:[12,1.196,6,20],h2c:[12,1.208,4,20],a2l:[18,1.196,6,20]}],
  GFA08: [[12,1.235,6,20],{h2d:[12,1.235,4,20],h2dp:[12,1.235,4,20],x2d:[12,1.235,4,20],p1s:[12,1.235,4,20],p1p:[12,1.235,4,20],x1:[12,1.235,4,20],x1e:[12,1.235,4,20],h2c:[12,1.26,4,20]}],
  GFA15: [[21,1.166,4,20],{h3c:[21,1.166,6,20],h2s:[21,1.166,6,20],a2l:[21,1.166,6,20],a1:[21,1.166,6,20],p3c:[21,1.166,6,20],a1mini:[21,1.166,6,20],h2c:[21,1.19,4,20]}],
  GFA12: [[18,1.235,4,20],{h3c:[18,1.235,6,20],h2s:[18,1.235,6,20],p3c:[18,1.235,6,20],a2l:[18,1.235,8,20],a1:[18,1.235,8,20],a1mini:[18,1.235,8,20],h2c:[18,1.247,4,20]}],
  GFA16: [[18,1.186,4,20],{a1:[18,1.186,6,20],a1mini:[18,1.186,6,20],h2c:[18,1.198,4,20],a2l:[21,1.186,6,20]}],
  GFA05: [[12,1.294,6,20],{p1s:[12,1.294,4,20],p1p:[12,1.294,4,20],x1:[12,1.294,4,20],x1e:[12,1.294,4,20],h3c:[12,1.294,10,20],h2s:[12,1.294,10,20],p3c:[12,1.294,10,20],a2l:[12,1.294,8,20],a1:[12,1.294,8,20],a1mini:[12,1.294,8,20],h2c:[12,1.307,6,20]}],
  GFG01: [[6,1.188,8,10],{h2c:[6,1.212,8,10]}],
  GFB00: [[16,0.988,12,20],{h3c:[20,0.988,12,20],h2d:[20,0.988,12,20],h2dp:[20,0.988,12,20],h2s:[20,0.988,12,20],p3c:[20,0.988,12,20],h2c:[20,1.019,12,20]}],
  GFB01: [[18,0.997,12,20],{h3c:[20,0.997,12,20],h2d:[20,0.997,12,20],h2dp:[20,0.997,12,20],h2s:[20,0.997,12,20],p3c:[20,0.997,12,20],h2c:[20,1.008,12,20]}],
  GFC00: [[18,1.114,12,20],{h3c:[20,1.114,12,20],h2d:[20,1.114,12,20],h2dp:[20,1.114,12,20],h2s:[20,1.114,12,20],p3c:[20,1.114,12,20],h2c:[20,1.149,12,20]}],
  GFU06: [[10,1.428,14,70],{p3c:[10,1.357,14,60]}],
  GFU04: [[3,1.18,20,30],{h2d:[2.5,1.342,14,30],h2dp:[2.5,1.342,14,30]}],
  GFU03: [[2.8,1.276,0,10],{h3c:[5.6,1.24,14,30],h2s:[5.6,1.24,14,30],p3c:[5.6,1.24,14,30],h2d:[2.8,1.24,14,25],h2dp:[2.8,1.24,14,25],a1:[2.8,1.22,14,10],a1mini:[2.8,1.22,14,10],p2s:[2.8,1.24,14,10],x2d:[2.8,1.24,14,10],h2c:[2.8,1.22,14,30],a2l:[2.8,1.22,14,35]}],
  GFU02: [[18,1.222,10,10],{h3c:[12,1.222,10,20],h2c:[12,1.222,10,20],h2s:[12,1.222,10,20],p3c:[12,1.222,10,20],h2d:[12,1.222,10,10],h2dp:[12,1.222,10,10],a2l:[18,1.222,12,35]}],
  GFU00: [[12,1.22,8,10],{h3c:[12,1.22,8,20],h2c:[12,1.22,8,20],h2s:[12,1.22,8,20],p3c:[12,1.22,8,20],a2l:[12,1.22,8,50]}],
  GFA09: [[21,1.235,4,20],{a2l:[21,1.235,6,20],a1:[21,1.235,6,20],a1mini:[21,1.235,6,20],h2c:[21,1.26,4,20]}],
  GFU01: [[3.6,1.22,8,10],{h2c:[3.6,1.22,8,20],h2s:[3.6,1.22,8,20]}],
};
// </table>
// ---- printers of other makers (printers_data.js, t): the speeds, accelerations and line widths of their 0.2 mm profile in OrcaSlicer, and what a change of color takes. By hand: about five minutes until somebody has
// done it. Nobody has checked them on a stopwatch. Beside OrcaSlicer's own estimate (13 printers, 80 plates) they are 10 to 20 % longer as a rule, from 10 % shorter (Prusa MK3.5S) to 30 % longer (Creality K2 Pro)
const Printers = typeof module !== 'undefined' && module.exports ? require('./printers.js') : root.Printers, MADE = {};
const LIKE = { hand: 'ender3v3se', changer: 'k1', heads: 'u1' };      // a printer without a profile: speeds of an ordinary one
function rowOf(bed) {
  if (BED[bed]) return BED[bed]; if (MADE[bed]) return MADE[bed]; const p = Printers.get(bed); if (!p) return BED.p1s;
  const t = p.t || Printers.get(LIKE[p.way]).t, slow = t.load + t.unload >= 30 && t.load + t.unload <= 240;
  return MADE[bed] = { ...t, arcs: 0, two: 0, ...(p.way === 'heads' ? { load: 20, unload: 0, swap: Math.max(6, t.swap || 12) } : p.way === 'hand' ? { load: 150, unload: 130, swap: 0 } : { load: slow ? t.load : 45, unload: slow ? t.unload : 45, swap: 0 }) };
}
const KIN = { PLA: 'GFA00', PETG: 'GFG02', ABS: 'GFB00', TPU: 'GFU04' };
// [flow, density, shortest layer, slowest speed] of a filament on a printer. Other makers' filaments count as Bambu Lab's of the same material, and no printer goes over what its profile allows for PLA
function flowOf(id, bed) {
  const t = TYPE[id] || TYPE[KIN[String(id).split(':')[0]]] || TYPE.GFA00, f = t[1][bed] || t[0], own = BED[bed] ? 0 : (rowOf(bed).flow || 0); return own ? [Math.min(f[0], f[0] < 15 ? Math.max(own * f[0] / 21, Math.min(f[0], 3)) : own), ...f.slice(1)] : f;
}
// Fitted on sliced plates, the same for all printers (fit.js). M..: path length per mm (walls) or mm2 (areas); N..: stops; S..: slower than the plain sum
const K = {Mi1: 0.4028, Mi2: 0.6109, Mso: 2.408, Msb: 7.745, Msp: 1.206, Mbr: 2.475, Mba: 2.448, Mto: 2.493, Mte: 2.119, Mfi: 0.9949, No: 0.3914, So: 1.552, Ni: 0.2686, Si: 1.326, Nso: 0.4738, Sso: 1.245, Nsp: 1.231, Ssp: 0.9541, Sbr: 1.031, Nto: 0.3386, Sto: 1.002, Arc: 1.28, Nfi: 0.3756, Sfi: 1.161, Ga: 0.1286, Gb: 0.1866, Ta: 0.07292, Tb: 0.5494, Tc: 0.7174, Td: 1.609, W1: 2.344, Gf: 0.9357, Gs: 1.374, Gw: 0.02673};
// Per printer, read off its sliced plates (start.js): seconds before the first layer (heating, bed levelling, loading one filament), seconds per travel move
const START = { h3c: 440, h2c: 322, p1s: 404, a1: 400, a1mini: 386, p2s: 448, p3c: 445, x1: 465, x1e: 476, h2d: 344, h2dp: 352, h2s: 354, a2l: 425, x2d: 338 }, TRAVEL = { h3c: 0.0304, h2c: 0.0406, p1s: 0.0353, a1: 0.0343, a1mini: 0.0315, p2s: 0.0286, p3c: 0.0293, x1: 0.0337, x1e: 0.0337, h2d: 0.0406, h2dp: 0.0404, h2s: 0.0393, a2l: 0.0533, x2d: 0.0399 };
// Thin drawers for pencils (features: lanes): the edges in them are long straight strips, so a mm of edge takes far fewer stops and far less travel. The shares of the edges of all
// infill and of the solid layers just above sparse infill; fitted on 11 sliced plates (4 of them not used for the rule about slopes in features). No other part uses them.
const LANES = [0.25, 0];
// Bins (features: bin): thin walls with nothing between them, and round pockets that are printed slowly. With the numbers for cabinet parts, plain bins came out 20 % too long and battery bins 25 % too short.
// Shares of walls, solid layers, bridges, top and first layer, sparse infill and travel, and seconds per radian the outline turns at an acceleration of 1000. Fitted on 87 sliced plates with 21 kinds of bins
// on four printers (H3C, H2C, P1S, A1): 5 % off on average instead of 14 %, 6 % for a kind that was left out of the fit, 20 % at most
const BINS = { wall: 0.716, flat: 0.313, bridge: 1.25, top: 2.08, sparse: 1.415, travel: 0.454, arc: 0.6 };
const CUT = [6.61, 0.0403];      // engraving instead of a second color: times the outline, seconds per mm of it
const CHECKED = ['h3c', 'h2c', 'p1s', 'a1', 'a1mini', 'p2s', 'p3c', 'x1', 'x1e', 'h2d', 'h2dp', 'h2s', 'a2l'];
// Two nozzles, one of which takes turns with several hotends: a change on that side is unload and load, nothing is purged into the chute
const HOTENDS = { h2c: true };
const at = (T, k, d) => k in T ? T[k] : d;
// n lines of together L mm, each from standstill to standstill
function lines(L, n, v, a) { if (!(L > 0)) return 0; const l = L / Math.max(n, L / 1e4); return L / l * (l >= v * v / a ? l / v + v / a : 2 * Math.sqrt(l / a)); }

// more walls than two: where the infill is sparse they take the place of some of it. In solid layers it makes no difference. [mm more to draw, mm2 of sparse infill less], of the whole part. (On seven sliced plates of cabinets: 2 % off on average, 9 % without it)
function moreWalls(feat) {
  const n = (feat.loops || 2) - 2; if (n < 1 || !(feat.area[3] > 0)) return [0, 0]; const [Ato, Abr, Aso, Asp, , , Ain] = feat.area, w = feat.wall[0] - feat.wall1[0], L = Math.min(n * w * Asp / (Asp + Ato + Abr + Aso + Ain), 0.8 * Asp / 0.45); return [L, L * 0.45];
}
// seconds of one body (0: the part, 1..: second colors) by what is printed; share: its share of the areas
function times(feat, bed, i, f, share, B = rowOf(bed)) {
  const [la, lb] = feat.lanes ? LANES : [1, 1], [Ato, Abr, Aso, Asp, A1, , Ain] = feat.area.map(v => v * share), [Eto, , Eso, Esp, E1, , Ein] = feat.edge.map((v, i) => v * share * (i === 6 ? lb : i === 4 ? 1 : la));
  const v = k => Math.min(B[k][0], f[0] / (B[k][2] * H)), Z = feat.bin && i === 0 ? BINS : null, wall = feat.wall[i] - feat.wall1[i], more = i ? [0, 0] : moreWalls(feat), w1 = feat.wall1[i], turn = feat.turn[i], solid = feat.dens >= 0.999;
  const o = {
    outer: lines(wall, K.No * turn, v('outer'), B.outer[1]) * (B.So || K.So),
    inner: (lines(K.Mi1 * wall + K.Mi2 * Esp, K.Ni * turn, v('inner'), B.inner[1]) + lines(more[0], (feat.loops || 2) * K.Ni * turn / 2, v('inner'), B.inner[1])) * K.Si,
    solid: lines(K.Mso * Aso + K.Msb * Ein, K.Nso * Eso, v('solid'), B.solid[1]) * K.Sso,
    sparse: lines(Math.max(0, Asp - more[1]) * feat.dens * (solid ? 1 : K.Msp) / B.sparse[2], K.Nsp * Esp * Math.min(feat.dens, 0.3), v('sparse'), B.sparse[1]) * K.Ssp,
    bridge: (K.Mbr * Ain + K.Mba * Abr) / v('bridge') * K.Sbr,
    top: lines(K.Mto * Ato + K.Mte * Eto, K.Nto * Eto, v('top'), B.top[1]) * K.Sto * (B.arcs ? K.Arc : 1),
    first: lines(K.Mfi * A1 / B.first[2], K.Nfi * E1 * 0.5 / B.first[2], v('first'), B.first[1]) * K.Sfi, first1: K.W1 * w1 / B.wall1,
    gap: (K.Ga * wall + K.Gb * Eso) / Math.sqrt(B.gap[1]) * (B.Gs || 1),
    travel: (K.Ta * wall + K.Tb * turn + K.Tc * Eto + K.Td * Ein) * at(TRAVEL, bed, 0.034),
  };
  if (Z) { for (const [k, z] of [['outer', Z.wall], ['inner', Z.wall], ['gap', Z.wall], ['solid', Z.flat], ['bridge', Z.bridge], ['top', Z.top], ['first', Z.top], ['first1', Z.top], ['sparse', Z.sparse], ['travel', Z.travel]]) o[k] *= z; o.outer += Z.arc * 1000 * ((feat.arc || [0])[0]) / B.outer[1]; }
  return o;
}
function part(feat, bed, fil) {
  const ty = id => flowOf(id, bed), f0 = ty(fil.body), sub = (fil.subs || []).map(t => t == null ? null : ty(t));
  const B = rowOf(bed), volAll = feat.vol.reduce((a, b) => a + b, 0), one = (i, f, share, row = B) => { const t = times(feat, bed, i, f, share, row); return [t.outer + t.inner + t.gap + t.travel, t.solid + t.bridge + t.top, t.first + t.first1, t.sparse]; };
  const L = feat.layers, s0 = 1 - sub.reduce((a, f, i) => a + (f ? feat.vol[i + 1] : 0), 0) / volAll, { P, A, S } = feat;
  let sP = 1e-9, sA = 1e-9, sS = 1e-9; for (let k = 1; k < L; k++) { sP += P[k]; sA += A[k] - S[k]; sS += S[k]; }
  // seconds per layer; row: the nozzle the hard plastic goes through. Rubber always has the good one (fit.js: soft)
  const layers = [], secs = row => {
    const hard = f0[0] > 12 ? row : B, [t, a, f, m] = one(0, f0, s0, hard), lt = new Float64Array(L); lt[0] = f; for (let k = 1; k < L; k++) lt[k] = t * P[k] / sP + a * S[k] / sS + m * (A[k] - S[k]) / sA;
    sub.forEach((q, i) => {
      if (!q) {
        // engraved: the outline once more, and solid layers under every letter. Measured on 36 pairs of sliced plates, engraved against none (tools/cutfit.js)
        if (fil.cut && fil.cut[i]) { const on = feat.at[i].filter(k => k < L), s = CUT[0] * one(i + 1, f0, feat.vol[i + 1] / volAll, hard)[0] + CUT[1] * feat.wall[i + 1]; for (const k of on) lt[k] += s / on.length; }
        return;
      }
      const on = feat.at[i], r = one(i + 1, q, feat.vol[i + 1] / volAll, q[0] > 12 ? row : B), x = q[0] <= 12 ? one(i + 1, f0, feat.vol[i + 1] / volAll, hard) : [0, 0, 0, 0], s = r[0] + r[1] + r[3] + 1.5 * (x[0] + x[1] + x[3]),      // (TPU also cuts up the layers of the part around it)
        up = on.filter(k => k > 0);
      if (on[0] === 0) lt[0] += r[2] + (up.length ? 0 : s); for (const k of up) if (k < L) lt[k] += s / up.length;
    });
    return lt;
  }, lt = secs(B);
  // grams: walls and solid layers full, sparse infill by its density
  const Asp = Math.max(0, feat.area[3] - moreWalls(feat)[1]), grams = [f0[1] / 1000 * (K.Gf * (feat.vol[0] - Asp * H * s0) + Asp * H * s0 * Math.min(1, feat.dens * K.Gs) + K.Gw * feat.wall[0])];
  sub.forEach((q, i) => { grams.push(q ? feat.vol[i + 1] / 1000 * q[1] : 0); layers.push(q ? feat.at[i] : []); });
  let min = 0; for (const x of lt) min += x;
  return { min: min / 60, own: feat.own, edge: feat.wall1[0], grams, lt, ...(B.bowden ? { beside: secs(B.bowden) } : {}), layers, least: f0[2], slow: Math.max(1, Math.min(200, f0[0] / 0.084) / f0[3]), rubber: f0[0] <= 12, soft: sub.map(q => !!q && q[0] <= 12) };
}

const LT = new Float64Array(2000), ON = new Int32Array(2000);
// lays the entries together: LT the seconds of every layer, ON the filaments of every layer (bits); returns the sums
function lay(bed, entries) {
  const rub = entries.some(e => e.c.rubber || e.c.soft.some((s, i) => s && (e.subs || [])[i] != null));      // beside rubber everything else goes through the other nozzle, and that one is slow on some printers (X2D)
  let L = 0, least = 0, slow = 1; for (const { c } of entries) { if (c.lt.length > L) L = c.lt.length; if (c.least > least) least = c.least; if (c.slow > slow) slow = c.slow; }
  for (let k = 0; k < L; k++) { LT[k] = 0; ON[k] = 0; }
  const edge = [], codes = [], grams = {}, no = c => { let i = codes.indexOf(c); if (i < 0) { i = codes.push(c) - 1; grams[c] = 0; } return i; }; let soft = 0;
  for (const e of entries) {
    const c = e.c, q = e.q, l = rub && c.beside || c.lt, b = 1 << no(e.body); grams[e.body] += q * c.grams[0]; if (c.rubber) soft |= b;
    for (let k = 0; k < l.length; k++) LT[k] += q * l[k];
    for (let k = 0; k < c.own; k++) ON[k] |= b; const i = codes.indexOf(e.body); edge[i] = Math.min(edge[i] || Infinity, c.edge || Infinity);
    for (let i = 0; i < c.layers.length; i++) { const s = (e.subs || [])[i]; if (s == null || !c.layers[i].length) continue; const m = 1 << no(s); grams[s] += q * c.grams[i + 1]; if (c.soft[i]) soft |= m; if (m !== b) for (const k of c.layers[i]) if (k < L) ON[k] |= m; }
  }
  let sum = 0; for (let k = 0; k < L; k++) { if (LT[k] < least) LT[k] = Math.min(least, LT[k] * slow); sum += LT[k]; }      // short layers are printed slower, to cool
  // the order of the filaments on each layer: go on with the one in the nozzle, end with one the next layer needs
  let changes = 0, last = 0, softs = 0, purge = null, pairs = null;      // pairs: changes between two filaments, both ways; softs: changes to or from TPU; purge: how often each filament comes new into the nozzle
  if (codes.length > 1) {      // (two parts of one color each are two colors too)
    // the color Bambu Studio starts with is the one of the smallest thing on layer 1: that is a second color, or else the smallest part
    let first = ON[0] & (ON[0] - 1); if (first && !entries.some(e => e.c.layers.some((l, i) => l[0] === 0 && (e.subs || [])[i] != null && e.subs[i] !== e.body))) { let m = -1; for (let i = 0; i < codes.length; i++) if (ON[0] >> i & 1 && edge[i] < Infinity && (m < 0 || edge[i] < edge[m])) m = i; if (m >= 0) first = 1 << m; }
    let cur = 0; purge = codes.map(() => 0); pairs = new Uint16Array(codes.length * codes.length);
    const go = (to, k) => { if (cur && cur !== to) { changes++; last = k + 1; if ((cur | to) & soft) softs++; const a = 31 - Math.clz32(cur), b = 31 - Math.clz32(to); purge[b]++; pairs[Math.min(a, b) * codes.length + Math.max(a, b)]++; } cur = to; };
    for (let k = 0; k < L; k++) {
      let s = ON[k]; if (s === cur || !s) continue;
      const next = k + 1 < L ? ON[k + 1] : s, start = cur & s ? cur : !cur && first ? first & -first : s & -s;
      go(start, k); s &= ~start;
      while (s) { const rest = s & (s - 1) ? s & ~(next & -next) || s : s, to = rest & -rest; go(to, k); s &= ~to; }
    }
  }
  return { L, sum, changes, last, softs, purge, pairs, soft, grams, codes };
}
// Two nozzles: the changes between filaments that share one. TPU has its own; the others are spread so that as few changes as possible stay on one side, as the slicer does to purge less.
// Hotends purge nothing, so there it does not look: with 4 and more filaments about half of the changes stay on one side (5 of 9 sliced H2C plates; the other 4 had 3 filaments and 0 to 2 such changes)
function sameSide(bed, r) {
  const n = r.codes.length; if (n < 3) return 0; if (r.soft) return r.changes - r.softs; if (HOTENDS[bed] && n > 3) return Math.round(r.changes / 2); let best = Infinity;
  for (let m = 0; m < 1 << (n - 1); m++) { let s = 0; for (let a = 0; a < n && s < best; a++) for (let b = a + 1; b < n; b++) if ((m >> a & 1) === (m >> b & 1)) s += r.pairs[a * n + b]; if (s < best) best = s; }
  return best;
}
// Two nozzles without hotends that take turns (H2D, X2D): which filaments belong in one nozzle, so that few changes purge: [codes, codes], or null on other printers
function nozzles(bed, entries) {
  const B = rowOf(bed); if (!B.two || HOTENDS[bed]) return null; const r = lay(bed, entries), n = r.codes.length; if (n < 2) return null; let best = Infinity, at = 1;
  if (r.soft) at = r.soft; else for (let m = 1; m < (1 << n) - 1; m++) { let s = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if ((m >> a & 1) === (m >> b & 1)) s += r.pairs[a * n + b]; if (s < best) { best = s; at = m; } }
  const g = [r.codes.filter((c, i) => at >> i & 1), r.codes.filter((c, i) => !(at >> i & 1))]; return g[0].includes(r.codes[0]) ? g : g.reverse();
}
// seconds besides the printing itself: the start, filament changes, prime tower
function extra(bed, r) {
  const B = rowOf(bed), n = r.codes.length, c = r.changes, start = at(START, bed, Printers.get(bed) ? 300 : 420); if (!c) return start;
  const one = B.load + B.unload + 23, fast = B.swap && !B.two;          // one: unload, load and purge in the same nozzle
  // hotends or nozzles that take turns: each further filament is loaded once. Two nozzles and three filaments: the two that are not TPU share one
  const t = B.swap ? (n - 1) * (B.two ? B.load : B.load + B.unload) + c * B.swap + (B.two && n > 2 ? sameSide(bed, r) * (HOTENDS[bed] ? B.load + B.unload : one) : 0) : c * one + r.softs * 20;
  return start + t + (fast ? 20 + 1.3 * c + 1.6 * r.last + 12 * r.softs : 18 + 3.5 * c + 2.9 * r.last + 20 * r.softs);
}
function plate(bed, entries) {
  const r = lay(bed, entries), grams = r.grams, c = r.changes; if (!c) return { min: (r.sum + extra(bed, r)) / 60, grams, changes: 0, color: { min: 0, grams: 0 } };
  // purged into the chute: all changes in one nozzle; with two nozzles those that share one; with hotends or heads none
  const B = rowOf(bed), x = extra(bed, r), w = 0.42 * (!B.swap ? 1 : B.two && !HOTENDS[bed] ? sameSide(bed, r) / c : 0), body = entries[0].body, tower = 0.15 + 0.02 * r.last; let g = tower;
  r.codes.forEach((f, i) => { const a = r.purge[i] * (0.04 + w); grams[f] += a; g += a; }); grams[body] += tower;
  return { min: (r.sum + x) / 60, grams, changes: c, color: { min: (x - at(START, bed, Printers.get(bed) ? 300 : 420)) / 60, grams: g } };      // (color: what changing filaments takes on this plate, with the tower)
}
// (the names sit low in a part: another printer can have that spool soon after)
function lastUse(bed, entries) {
  const r = lay(bed, entries), s0 = at(START, bed, Printers.get(bed) ? 300 : 420), more = r.changes ? (extra(bed, r) - s0) / r.last : 0, out = {};
  for (let k = 0, t = s0; k < r.L; k++) { t += LT[k] + (k < r.last ? more : 0); for (let i = 0; i < r.codes.length; i++) if (ON[k] >> i & 1) out[r.codes[i]] = t / 60; }
  return out;
}
// What a part does to the filament changes of a plate, and nothing else: its layers take no time and it weighs nothing
function colors(mesh, opts) {
  const all = [mesh, ...((opts || {}).subs || []).map(m => m || { V: [], T: [] })]; let top = 0; for (const m of all) for (let i = 2; i < m.V.length; i += 3) if (m.V[i] > top) top = m.V[i];
  const L = Math.max(1, Math.round(top / H)), at = all.map(m => { const V = m.V, T = m.T, on = new Uint8Array(L), out = [];
    for (let t = 0; t < T.length; t += 3) { const a = V[T[t] * 3 + 2], b = V[T[t + 1] * 3 + 2], c = V[T[t + 2] * 3 + 2]; for (let k = Math.max(0, Math.ceil(Math.min(a, b, c) / H - 0.5)), e = Math.min(L, Math.max(a, b, c) / H - 0.5); k < e; k++) on[k] = 1; }
    for (let k = 0; k < L; k++) if (on[k]) out.push(k); return out; });
  return { min: 0, own: at[0].length ? at[0][at[0].length - 1] + 1 : 0, grams: all.map(() => 0), lt: new Float64Array(L), layers: at.slice(1), least: 0, slow: 1, soft: all.slice(1).map(() => false), rough: true };
}
// Entries leave the plate one after the other, always the one after which both plates together take least; the best moment on the way counts. So two bins of the first color can leave
// although it saves nothing until the second one is gone
function apart(bed, entries) {
  if (entries.length < 2) return null;
  const whole = plate(bed, entries); if (!whole.changes) return null;
  if (extra(bed, lay(bed, entries)) <= 2 * at(START, bed, Printers.get(bed) ? 300 : 420)) return null;      // (all changes together are cheaper than one more start)
  const a = entries.map((_, i) => i), b = []; let best = null;
  while (a.length > 1) {
    let one = null;
    for (const i of a) { const x = plate(bed, a.filter(j => j !== i).map(j => entries[j])), y = plate(bed, [...b, i].map(j => entries[j])), min = x.min + y.min; if (!one || min < one.min - 1e-9) one = { i, min, changes: [x.changes, y.changes] }; }
    a.splice(a.indexOf(one.i), 1); b.push(one.i); if (!best || one.min < best.min - 1e-9) best = { a: a.slice(), b: b.slice(), min: one.min, changes: one.changes };
  }
  return best.min < whole.min ? { ...best, whole } : null;
}
// What it costs to print one thing in several colors, from its layers alone. main: the layers of its first color, from the bed; subs: [[from, to] ...] of the others. -> { min, grams, changes }
// The factor: beside the changes a layer in two colors has more walls, and the slicer does not always find the shortest way. From 60 sliced drawers on four printers: within a quarter, seldom a third
function tinted(bed, { all, main, subs, body, colors }) {
  const c = { min: 0, own: main, edge: 1, grams: [0, ...subs.map(() => 0)], lt: new Float64Array(all), layers: subs.map(([a, b]) => Array.from({ length: b - a }, (_, i) => a + i)), least: 0, slow: 1, soft: subs.map(() => false) }, B = rowOf(bed);
  const n = new Set([body, ...colors]).size, r = plate(bed, [{ c, q: 1, body, subs: colors }]), k = !B.swap ? 1.3 : B.two && !HOTENDS[bed] && n > 3 ? 4.5 : 1.7; return { min: r.color.min * k, grams: r.color.grams * (k > 4 ? 3.5 : B.swap ? 1.2 : 0.9), changes: r.changes };
}
const sure = bed => CHECKED.includes(bed);

const api = { features, colors, tinted, part, plate, apart, lastUse, nozzles, sure };
if (typeof module !== 'undefined' && module.exports) { module.exports = api; api._ = { LANES, BINS, K, START, TRAVEL, BED, TYPE, rowOf, flowOf, extra, lay, times, sameSide }; } else root.TimeModel = api;
})(typeof self !== 'undefined' ? self : this);
