// Many things on a floor, with numbered markers between them (assets/markers-*.pdf). From all photos together: one map in mm, each thing once, its size and height, and the map cut into parts that are looked at one by one.
//   work/floor.json   the photos, the markers, the things with their numbers, the parts. Numbers and parts stay when photos are added
//   floor/A3.txt      what the things in part A3 are, written by whoever looks at it. One file for each part, so several can work at the same time
import fs from 'node:fs'; import path from 'node:path';
import * as P from './picture.mjs'; import * as Q from './measure.mjs'; import { SIDE, SMALL } from './markers.mjs'; import { solve, project, ground, eye, cornersOf } from './solve.mjs'; import { pieces, link, outline } from './things.mjs'; import { choose } from './video.mjs';
const MOST = 40, BIG = 900, EDGE = 45, r1 = v => Math.round(v * 10) / 10, sum = (l, f) => l.reduce((s, x) => s + f(x), 0), median = l => [...l].sort((a, b) => a - b)[l.length >> 1];
export const sideOf = J => { const m = J.about.marker, paper = +m > 40 && +m < 200 ? +m : SIDE; return id => id > 56 ? SMALL : id > 48 ? SMALL * paper / SIDE : id > 24 ? SIDE : paper; };      // the printed ones (25 and up) always come out right; paper may not
const letter = i => i < 26 ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i] : letter(i / 26 - 1 | 0) + letter(i % 26);
const photoOf = (J, p) => { let q = P.readPhoto(p.path ? J.f(p.path) : path.join(J.f('photos'), p.file)); if (Math.max(q.w, q.h) > 4600) q = P.shrink(q, 4600); return q; };

// ---------------------------------------------------------------- photos -> map
// the paper markers have another size than we thought: the whole map grows or shrinks, and with it the boxes that were written down
function resize(J, f, r) {
  for (const m of Object.values(f.marks)) { m.x *= r; m.y *= r; } if (f.base) f.base = f.base.map(v => v * r); for (const p of f.parts) { for (const k of ['x0', 'y0', 'x1', 'y1']) p[k] *= r; fs.rmSync(J.f(`work/${p.id}.png`), { force: true }); fs.rmSync(J.f(`work/${p.id}.raw.png`), { force: true }); }
  for (const t of f.things) { t.x *= r; t.y *= r; t.size = t.size.map(v => r1(v * r)); t.v = t.v.map((v, i) => i === 2 ? v : v * r); }
  for (const p of f.parts) { const n = J.f(`floor/${p.id}.txt`); if (fs.existsSync(n)) fs.writeFileSync(n, fs.readFileSync(n, 'utf8').replace(/^(\s*box\s)([^|]*)/gim, (_, a, b) => a + b.replace(/-?\d+(\.\d+)?/g, v => String(Math.round(v * r))))); }
}
export function build(J, say, now) {      // now: { id: photo just read }, to save time
  const F = J.floor, side = sideOf(J), key = JSON.stringify([F.photos.map(p => p.id), J.about.marker || 0, 2]); if (F.key === key) return false; const old = F.floors || []; F.floors = []; const paper = side(1), r = paper / (F.paper || paper); F.paper = paper; if (Math.abs(r - 1) > 1e-4) for (const f of old) if (Object.keys(f.marks).some(id => id < 25)) resize(J, f, r);
  for (const load of [...new Set(F.photos.map(p => p.load))]) {
    const both = F.photos.filter(p => p.load === load); if (both.some(p => p.clip)) { const v = choose(both, side); if (v) (F.videos ||= {})[load] = v; } const mine = both.filter(p => !p.skip), was = old.filter(f => f.load === load), before = Object.assign({}, ...was.slice(0, 1).map(f => f.marks)), S = solve(mine, side, was.length ? before : null); for (const p of mine) { delete p.lost; if (S.lost.includes(p.id)) p.lost = true; } F.dropped = [...(F.dropped || []).filter(d => !mine.some(p => p.id === d.photo)), ...S.dropped];
    S.floors.forEach((f, i) => {
      const o = i ? was.find(q => q !== was[0] && Object.keys(q.marks).some(m => f.marks[m])) : was[0], name = o?.name || (() => { let k = 0; while ([...old, ...F.floors].some(q => q.name === letter(k))) k++; return letter(k); })();
      const marks = Object.entries(f.marks).map(([id, m]) => ({ id: +id, ...m })), found = {};
      for (const id of Object.keys(f.cams)) { const p = mine.find(q => q.id === id), cam = f.cams[id], file = J.f(`work/${id}.pieces.json`); let L = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; if (!L) { L = pieces(now[id] || photoOf(J, p), cam, marks, side).list; for (const b of L) { b.pts = b.pts.map(q => q.map(r1)); b.hull = b.hull.map(q => q.map(r1)); } fs.writeFileSync(file, JSON.stringify(L)); say?.(`  ${p.file}: ${L.length} spots`); } const C = eye(cam); found[id] = L.filter(b => { const h = b.hull.map(q => ground(cam, q)); if (h.some(q => !q)) return false; b.mm = Q.around(h); const d = Math.hypot(C[0] - b.mm.at[0], C[1] - b.mm.at[1], C[2]); b.px = cam.lens.f / d; b.tilt = Math.acos(Math.min(1, -C[2] / d)); return true; }); }
      const all = link(found, f.cams), things = all.map(o => ({ x: o.at[0], y: o.at[1], turn: +o.fit.v[2].toFixed(3), size: [o.fit.v[3], o.fit.v[4], o.fit.high].map(r1), pm: o.fit.pm.map(v => r1(Math.min(999, v))), kind: o.fit.kind, v: o.fit.v.slice(0, 6).map(v => +v.toFixed(3)), n: o.views.length, of: o.of, alone: !!o.fit.alone, maybe: o.maybe, tint: o.views[0].grain ? +(o.views[0].tint || 0).toFixed(2) : 1, rgb: o.views[0].rgb.map(Math.round), light: Math.round(o.views[0].light), px: r1(Math.max(...o.views.map(b => b.px))), seen: o.fit.used.slice(0, 5).map(b => ({ photo: b.photo, box: b.box.map(Math.round), pts: b.pts })) }));
      // the markers go round the things: what lies further out is the rest of the room
      const ring = Q.hull(marks.map(m => [m.x, m.y])), far = marks.length > 2 ? 300 : 900; for (const t of things) if (!t.maybe && away(ring, [t.x, t.y]) > far) t.maybe = 'outside';
      F.floors.push({ name, load, marks: f.marks, cams: f.cams, error: +f.error.toFixed(2), worst: +f.worst.toFixed(2), things, parts: o?.parts || [], old: o?.things || [], base: o?.base });
    });
  }
  // numbers: a thing that was there keeps its number. A named one stays even if the program does not find it again
  let no = Math.max(0, ...old.flatMap(f => f.things.map(t => t.no || 0)), F.last || 0); const named = namedNumbers(J);
  for (const f of F.floors) {
    const c = []; f.old.forEach((a, i) => a.no && f.things.forEach((b, j) => { const d = Math.hypot(a.x - b.x, a.y - b.y), k = Math.abs(Math.log(Math.max(3, a.size[0]) / Math.max(3, b.size[0]))); if (d < 8 + 0.2 * a.size[0] && k < 0.5) c.push([d + 20 * k + (b.maybe ? 10 : 0), i, j]); })); const u = new Set(), w = new Set(); for (const [, i, j] of c.sort((a, b) => a[0] - b[0])) if (!u.has(i) && !w.has(j)) { u.add(i); w.add(j); f.things[j].no = f.old[i].no; if (named.has(f.old[i].no)) f.things[j].maybe = ''; }
    f.old.forEach((a, i) => { if (a.no && !u.has(i) && named.has(a.no)) f.things.push(a); }); delete f.old; cut(f); for (const t of f.things.filter(t => !t.maybe && !t.no).sort((a, b) => partIndex(f, a) - partIndex(f, b) || Math.round((a.y - b.y) / 60) || a.x - b.x)) t.no = ++no;
  }
  F.last = no; F.key = key; return true;
}
const away = (ring, [x, y]) => { let m = 1e9, r = false; ring.forEach(([a, b], i) => { const [c, d] = ring[(i + 1) % ring.length], u = c - a, v = d - b, k = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(a + k * u - x, b + k * v - y)); if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) r = !r; }); return r ? 0 : m; };
const partIndex = (f, t) => { const L = f.parts; let best = -1, k = -1e-6; for (let i = 0; i < L.length; i++) { const p = L[i], d = Math.min(t.x - p.x0, p.x1 - t.x, t.y - p.y0, p.y1 - t.y); if (d > k) { k = d; best = i; } } return best; };
const partIndexIn = (p, t) => Math.min(t.x - p.x0, p.x1 - t.x, t.y - p.y0, p.y1 - t.y);
export const partOf = (f, t) => f.parts[partIndex(f, t)];
// parts of the map: as big as one picture can show well, with at most MOST things
function cut(f) {
  const T = f.things.filter(t => !t.maybe && partIndex(f, t) < 0); if (!T.length) return; f.base ||= [Math.min(...T.map(t => t.x)) - 30, Math.min(...T.map(t => t.y)) - 30];
  const add = (L, lo, hi) => {      // the parts touch each other: nothing can lie between two of them
    const near = median(L.map(t => t.px)), most = Math.max(200, Math.min(BIG, 1400 / (0.62 * near) - 2 * EDGE)), k = hi[1] - lo[1] > hi[0] - lo[0] ? 1 : 0, len = hi[k] - lo[k], n = Math.max(Math.ceil(len / most - 0.05), Math.ceil(L.length / MOST));
    if (L.length < 2 && n > 1) { const c = k ? L[0].y : L[0].x, r = Math.max(most / 2, 0.7 * L[0].size[0]); lo = [...lo]; hi = [...hi]; lo[k] = Math.max(lo[k], c - r); hi[k] = Math.min(hi[k], c + r); }      // one thing on a long empty stretch
    if (n < 2 || L.length < 2) { f.parts.push({ id: f.name + (1 + f.parts.reduce((m, p) => Math.max(m, +p.id.replace(/\D+/, '')), 0)), x0: lo[0], y0: lo[1], x1: hi[0], y1: hi[1], near }); return; }
    // cut where there is a gap, near the place that makes even pictures
    const S = [...L].sort((a, b) => k ? a.y - b.y : a.x - b.x), at = t => k ? t.y : t.x, m = n >> 1, goal = Math.ceil(len / most - 0.05) >= 2 ? lo[k] + len * m / n : at(S[Math.floor(S.length * m / n)]); let best = null; for (let i = 1; i < S.length; i++) { const a = at(S[i - 1]) + 0.35 * S[i - 1].size[1], b = at(S[i]) - 0.35 * S[i].size[1], c = (at(S[i - 1]) + at(S[i])) / 2, v = Math.min(60, b - a) - Math.abs(c - goal) * 60 / (0.25 * len); if (!best || v > best.v) best = { v, i }; } const c = (at(S[best.i - 1]) + at(S[best.i])) / 2, h1 = [...hi], l2 = [...lo]; h1[k] = l2[k] = c; add(S.slice(0, best.i), lo, h1); add(S.slice(best.i), l2, hi); };
  add(T, [0, 1].map(k => Math.min(...T.map(t => (k ? t.y : t.x) - 0.5 * t.size[1])) - 15), [0, 1].map(k => Math.max(...T.map(t => (k ? t.y : t.x) + 0.5 * t.size[1])) + 15));
}

// ---------------------------------------------------------------- pictures of the parts: the floor from straight above, a ruler in mm, numbered things
export function draw(J, only) {      // only: part ids; else all that have no picture yet
  const F = J.floor, side = sideOf(J), cache = new Map(), get = id => { if (!cache.has(id)) { if (cache.size > 5) cache.delete(cache.keys().next().value); cache.set(id, photoOf(J, F.photos.find(p => p.id === id))); } return cache.get(id); }, made = [];
  for (const f of F.floors) {
    const cams = Object.entries(f.cams).map(([id, c]) => ({ id, c, C: eye(c) })), jobs = [];
    for (const p of f.parts) { const sig = JSON.stringify([f.things.filter(t => t.no && partOf(f, t) === p).map(t => [t.no, Math.round(t.x)]), Object.keys(f.cams).length > 0]); if (only ? !only.includes(p.id) : p.sig === sig && fs.existsSync(J.f(`work/${p.id}.png`))) continue; p.sig = sig; const cx = (p.x0 + p.x1) / 2, cy = (p.y0 + p.y1) / 2, a = p.x0 - EDGE, b = p.y0 - EDGE, s = p.x1 - p.x0 + 2 * EDGE, s2 = p.y1 - p.y0 + 2 * EDGE;
      const good = cams.map(q => { const cs = [[a, b], [a + s, b], [a + s, b + s2], [a, b + s2], [cx, cy]].map(v => project(q.c, ...v)), n = cs.filter(v => v && v[0] > 0 && v[1] > 0 && v[0] < q.c.w && v[1] < q.c.h).length, d = Math.hypot(q.C[0] - cx, q.C[1] - cy, q.C[2]); return { q, k: q.c.lens.f / d * (-q.C[2] / d) ** 1.5 * (n / 5) ** 2 }; }).filter(g => g.k > 0).sort((x, y) => y.k - x.k); jobs.push({ p, a, b, s, s2, good: good.map(g => g.q) }); }
    for (const { p, a, b, s, s2, good } of jobs.sort((x, y) => (x.good[0]?.id || '').localeCompare(y.good[0]?.id || ''))) {
      const z = Math.min(1400 / Math.max(s, s2), 1.6 * p.near), N = Math.round(s * z), N2 = Math.round(s2 * z), pic = P.blank(N, N2, [128, 128, 128]), B = 20, from = new Map(); p.z = z; p.a = a; p.b = b; p.W = N; p.H = N2;
      for (let v = 0; v < N2; v += B) for (let u = 0; u < N; u += B) { const mid = [[0, 0], [B, 0], [B, B], [0, B]].map(([i, j]) => [a + (u + i) / z, b + (v + j) / z]), g = good.find(q => mid.every(m => { const w = project(q.c, ...m); return w && w[0] > 3 && w[1] > 3 && w[0] < q.c.w - 4 && w[1] < q.c.h - 4; })); if (g) { if (!from.has(g)) from.set(g, []); from.get(g).push([u, v]); } }
      for (const [g, L] of from) { const ph = get(g.id), k = ph.w / g.c.w; for (const [u, v] of L) for (let j = v; j < Math.min(N2, v + B); j++) for (let i = u; i < Math.min(N, u + B); i++) { const w = project(g.c, a + (i + 0.5) / z, b + (j + 0.5) / z); if (!w) continue; const X = w[0] * k - 0.5, Y = w[1] * k - 0.5, x = X | 0, y = Y | 0, e = X - x, h = Y - y, o = (y * ph.w + x) * 3, t = (j * N + i) * 3; if (x < 0 || y < 0 || x > ph.w - 2 || y > ph.h - 2) continue; for (let c = 0; c < 3; c++) pic.d[t + c] = (ph.d[o + c] * (1 - e) + ph.d[o + 3 + c] * e) * (1 - h) + (ph.d[o + ph.w * 3 + c] * (1 - e) + ph.d[o + ph.w * 3 + 3 + c] * e) * h; } }
      // how the things look in this picture: their outline as one of the photos sees it, on the floor
      p.box = {}; for (const t of f.things) { if (!t.no) continue; const g = good.find(q => { const w = project(q.c, t.x, t.y); return from.has(q) && w && w[0] > 3 && w[1] > 3 && w[0] < q.c.w - 4 && w[1] < q.c.h - 4; }); if (!g) continue; const h = outline(g.c, t.kind, t.v); if (!h) continue; const bx = Q.box(h.map(q => ground(g.c, q)).filter(Boolean).map(([x, y]) => [(x - a) * z, (y - b) * z])); if (partOf(f, t) === p) p.box[t.no] = bx.map(Math.round); else if (bx[2] > 0 && bx[3] > 0 && bx[0] < N && bx[1] < N2) (p.other ||= {})[t.no] = bx.map(Math.round); }
      const raw = J.f(`work/${p.id}.raw.png`); P.writePNG(raw, pic, 3); paint(J, f, p, pic, null, side); made.push(p);
    }
    if (jobs.length && !only) overview(J, f, cams, get, side);
  }
  return made;
}
// numbers beside the things; `names`: which are named already (check), the others then get a yellow frame
function paint(J, f, p, pic, names, side) {
  const out = names ? `work/${p.id}-check.png` : `work/${p.id}.png`, taken = Object.values(p.box), hit = b => sum(taken, q => Math.max(0, Math.min(b[2], q[2]) - Math.max(b[0], q[0])) * Math.max(0, Math.min(b[3], q[3]) - Math.max(b[1], q[1]))); const { z, a, b, W: N, H: N2 } = p;
  for (const c of [[p.x0, p.y0, p.x0, p.y1], [p.x1, p.y0, p.x1, p.y1], [p.x0, p.y0, p.x1, p.y0], [p.x0, p.y1, p.x1, p.y1]]) P.fill(pic, (c[0] - a) * z, (c[1] - b) * z, (c[2] - a) * z + 1, (c[3] - b) * z + 1, [0, 130, 255], 0.7);
  for (const [id, m] of Object.entries(f.marks)) { const x = (m.x - a) * z, y = (m.y - b) * z; if (x > 0 && y > 0 && x < N && y < N2) P.letters(pic, 'M' + id, x - 12, y - 9, 2, [255, 255, 255], [0, 110, 40]); }
  for (const [no, q] of Object.entries(p.box)) { const s = String(no), w = s.length * 12 + 2, h = 18, open = names && !names.has(+no), col = open ? [255, 210, 0] : [230, 0, 76]; P.frame(pic, q[0] - 2, q[1] - 2, q[2] + 2, q[3] + 2, col, open ? 3 : 1); let best = null; for (const [x, y] of [[q[0] - 3, q[1] - h - 3], [q[2] + 4, q[1]], [q[0] - w - 4, q[1]], [q[0] - 3, q[3] + 4], [q[2] - w + 3, q[1] - h - 3], [q[2] - w + 3, q[3] + 4], [q[0], q[1]]]) { if (x < 0 || y < 0 || x + w > N || y + h > N2) continue; const c = hit([x, y, x + w, y + h]); if (!best || c < best.c) best = { c, x, y }; } best ||= { x: q[0], y: q[1] }; taken.push([best.x, best.y, best.x + w, best.y + h]); P.letters(pic, s, best.x, best.y, 2, open ? [0, 0, 0] : [255, 255, 255], open ? [255, 210, 0] : [200, 0, 60]); }
  P.writePNG(J.f(out), ruledMm(pic, a - f.base[0], b - f.base[1], 1 / z), 4);
}
function ruledMm(p, x0, y0, k) {      // like the ruler on the photos, in mm of the map
  const L = 46, T = 20, q = P.blank(p.w + L, p.h + T); P.paste(q, p, L, T); const step = [10, 20, 50, 100, 200, 500, 1000].find(s => s / k >= 90) || 2000; for (let v = Math.ceil(x0 / step) * step; v < x0 + p.w * k; v += step) { const x = L + (v - x0) / k; P.fill(q, x, T - 6, x + 2, T, [0, 0, 0]); P.letters(q, v, x - 14, 1, 1, [0, 0, 0], null); } for (let v = Math.ceil(y0 / step) * step; v < y0 + p.h * k; v += step) { const y = T + (v - y0) / k; P.fill(q, L - 6, y, L, y + 2, [0, 0, 0]); P.letters(q, v, 8, y - 4, 1, [0, 0, 0], null); }
  for (let v = Math.ceil(x0 / step) * step; v < x0 + p.w * k; v += step) for (let u = Math.ceil(y0 / step) * step; u < y0 + p.h * k; u += step) { const x = L + (v - x0) / k, y = T + (u - y0) / k; for (const [c, d] of [[[255, 255, 255], 1], [[0, 0, 0], 0]]) { P.fill(q, x - 5 + d, y + d, x + 6 + d, y + 1 + d, c, 0.55); P.fill(q, x + d, y - 5 + d, x + 1 + d, y + 6 + d, c, 0.55); } } return q;
}
// the whole floor in one small picture: markers, parts, and what no photo shows
function overview(J, f, cams, get, side) {
  const X = [...Object.values(f.marks).map(m => m.x), ...f.parts.flatMap(p => [p.x0, p.x1])], Y = [...Object.values(f.marks).map(m => m.y), ...f.parts.flatMap(p => [p.y0, p.y1])], x0 = Math.min(...X) - 80, y0 = Math.min(...Y) - 80, w = Math.max(...X) + 80 - x0, h = Math.max(...Y) + 80 - y0, z = 1500 / Math.max(w, h), W = Math.round(w * z), H = Math.round(h * z), pic = P.blank(W, H, [90, 90, 90]), B = 12, from = new Map();
  for (let v = 0; v < H; v += B) for (let u = 0; u < W; u += B) { const c = [x0 + (u + B / 2) / z, y0 + (v + B / 2) / z]; let best = null; for (const q of cams) { const p = project(q.c, ...c); if (!p || p[0] < 80 || p[1] < 80 || p[0] > q.c.w - 80 || p[1] > q.c.h - 80) continue; const d = Math.hypot(q.C[0] - c[0], q.C[1] - c[1], q.C[2]), k = (-q.C[2] / d) ** 2 / d; if (!best || k > best.k) best = { k, q }; } if (best) { if (!from.has(best.q)) from.set(best.q, []); from.get(best.q).push([u, v]); } }
  for (const [g, L] of from) { const ph = get(g.id); for (const [u, v] of L) for (let j = v; j < Math.min(H, v + B); j++) for (let i = u; i < Math.min(W, u + B); i++) { const q = project(g.c, x0 + i / z, y0 + j / z); if (!q || q[0] < 0 || q[1] < 0 || q[0] > ph.w - 1 || q[1] > ph.h - 1) continue; const o = ((q[1] | 0) * ph.w + (q[0] | 0)) * 3, t = (j * W + i) * 3; pic.d[t] = ph.d[o]; pic.d[t + 1] = ph.d[o + 1]; pic.d[t + 2] = ph.d[o + 2]; } }
  for (const p of f.parts) { P.frame(pic, (p.x0 - x0) * z, (p.y0 - y0) * z, (p.x1 - x0) * z, (p.y1 - y0) * z, [0, 130, 255], 1); P.letters(pic, p.id, (p.x0 - x0) * z + 4, (p.y0 - y0) * z + 4, 3, [255, 255, 255], [0, 100, 200]); } for (const [id, m] of Object.entries(f.marks)) P.letters(pic, 'M' + id, (m.x - x0) * z - 14, (m.y - y0) * z - 10, 2, [255, 255, 255], [0, 110, 40]); P.writePNG(J.f(`work/${f.name}-all.png`), pic, 4);
}
export function redraw(J, names) { for (const f of J.floor.floors) for (const p of f.parts) if (fs.existsSync(J.f(`work/${p.id}.raw.png`))) paint(J, f, p, P.readPNG(fs.readFileSync(J.f(`work/${p.id}.raw.png`))), names, sideOf(J)); }
// things close up, from the photo that shows each one best: for reading labels and telling screws apart
export function close(J, numbers, all) {      // all: one thing from up to six photos
  const view = (f, t) => t.seen.map(s => { const c = f.cams[s.photo], C = c && eye(c), d = c && Math.hypot(C[0] - t.x, C[1] - t.y, C[2]); return { ...s, k: c ? c.lens.f / d : 0, edge: c && Math.min(s.box[0], s.box[1], c.w - s.box[2], c.h - s.box[3]) < 12 }; }).sort((a, b) => a.edge - b.edge || b.k - a.k);
  const L = all ? J.floor.floors.flatMap(f => f.things.filter(t => t.no === numbers[0]).flatMap(t => view(f, t).map(s => ({ t, s })))) : J.floor.floors.flatMap(f => f.things.filter(t => numbers.includes(t.no)).map(t => ({ t, s: view(f, t)[0] }))).filter(q => q.s).slice(0, 12), S = 340, cols = Math.min(4, L.length), pic = P.blank(cols * (S + 8), Math.ceil(L.length / Math.max(1, cols)) * (S + 8)), cache = {};
  L.sort((a, b) => a.s.photo.localeCompare(b.s.photo)); L.forEach(({ t, s }, i) => { const ph = cache[s.photo] ||= photoOf(J, J.floor.photos.find(p => p.id === s.photo)), [x0, y0, x1, y1] = s.box, m = Math.max(x1 - x0, y1 - y0) * 1.25 + 16, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = S / m, X = (i % cols) * (S + 8), Y = (i / cols | 0) * (S + 8); for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) { const x = cx + (u + 0.5) / k - m / 2 - 0.5, y = cy + (v + 0.5) / k - m / 2 - 0.5, a = x | 0, b = y | 0, e = x - a, h = y - b; if (x < 0 || y < 0 || a > ph.w - 2 || b > ph.h - 2) continue; const o = (b * ph.w + a) * 3, q = ((v + Y) * pic.w + u + X) * 3; for (let c = 0; c < 3; c++) pic.d[q + c] = k < 1 ? ph.d[o + c] : (ph.d[o + c] * (1 - e) + ph.d[o + 3 + c] * e) * (1 - h) + (ph.d[o + ph.w * 3 + c] * (1 - e) + ph.d[o + ph.w * 3 + 3 + c] * e) * h; } P.letters(pic, t.no, X, Y, 3); });
  const file = J.f(`work/close-${numbers.slice(0, 12).join('-')}${all ? '-all' : ''}.png`); P.writePNG(file, pic, 4); return { file, n: L.length, missing: numbers.filter(n => !L.some(q => q.t.no === n)) };
}

// ---------------------------------------------------------------- floor/A3.txt
//   12 14 15 | M8 nut                     things with these numbers, each one piece
//   18 + 19 | Hammer                      two numbers, but one thing
//   20 | M3 x 8 screw | ~40               a heap
//   23 24 | nothing                       a shadow, a joint
//   box 120 340 160 400 | White cap       a thing without a number: left top right bottom on the ruler (mm)
//   rest nothing                          whatever has no line here is not a thing
export function read(J) {
  const out = { parts: {}, lines: [], bad: [] }, dir = J.f('floor'); if (!J.floor.floors) return out; const ids = new Set(J.floor.floors.flatMap(f => f.parts.map(p => p.id)));
  for (const n of fs.existsSync(dir) ? fs.readdirSync(dir).filter(n => /\.txt$/i.test(n)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : []) {
    const id = n.replace(/\.txt$/i, '').toUpperCase(); if (!ids.has(id)) { out.bad.push(`floor/${n}: there is no part ${id}`); continue; } const part = out.parts[id] = { rest: false };
    fs.readFileSync(path.join(dir, n), 'utf8').split(/\r?\n/).forEach((line, i) => {
      const raw = line.replace(/^\s*#.*|\s#\s.*$/, '').trim(); if (!raw) return; const where = `floor/${n} line ${i + 1}`, bad = why => out.bad.push(`${where}: ${why}: ${raw}`); if (/^(the )?rest( is| \|)? nothing\.?$/i.test(raw)) { part.rest = true; return; } const c = raw.split('|').map(s => s.trim()); if (c.length < 2 || !c[1]) return bad('needs numbers | name'); const k = /^(~?)\s*(\d+)$/.exec(c[2] || '1'); if (!k) return bad('the number of pieces is not a number');
      const e = { part: id, where, line: i + 1, name: c[1], n: +k[2], about: !!k[1], nothing: /^nothing$/i.test(c[1]) }; if (/^box\s/i.test(c[0])) { const b = c[0].slice(3).match(/-?\d+(\.\d+)?/g)?.map(Number) || []; if (b.length !== 4 || b[2] <= b[0] || b[3] <= b[1]) return bad('box needs left top right bottom in mm'); return out.lines.push({ ...e, box: b }); }
      if (!/^[\d\s,+-]+$/.test(c[0])) return bad('needs numbers of things'); for (const g of c[0].replace(/\s*\+\s*/g, '+').replace(/(\d)\s*-\s*(\d)/g, '$1-$2').split(/[\s,]+/).filter(Boolean)) { const r = /^(\d+)-(\d+)$/.exec(g); if (r) { if (+r[2] < +r[1] || r[2] - r[1] > 300) return bad('strange numbers'); for (let v = +r[1]; v <= +r[2]; v++) out.lines.push({ ...e, nos: [v] }); } else out.lines.push({ ...e, nos: g.split('+').map(Number) }); }
    });
  }
  return out;
}
const namedNumbers = J => new Set(read(J).lines.filter(l => l.nos && !l.nothing).flatMap(l => l.nos));

// ---------------------------------------------------------------- the things with their names, in the form that the list wants
const TAN = Math.tan;
export function list(J, key) {
  const F = J.floor, R = read(J), out = [], notes = [...R.bad], left = [], used = new Map(), views = {}; if (!F.floors?.length) return { list: out, notes, left, parts: [], unsure: [] };
  const one = (f, t, l) => { const p = partOf(f, t) || f.parts.find(q => q.id === l.part), lying = t.kind === 'lying', c = Math.cos(t.turn), s = Math.sin(t.turn); let lw = [t.size[0], t.size[1]], pm = [t.pm[0], t.pm[1]], h = { h: t.size[2], e: t.pm[2] }; const tilt = t.alone ? 1 : 0; if (t.alone) { pm = lw.map(v => 3 + 0.1 * v + 0.25 * lw[1] * tilt); h = null; }
    const best = t.seen[0], cam = best && f.cams[best.photo], up = t.size[2] * (lying ? 0.5 : 1), flat = cam && t.kind !== 'round' && t.n > 0 && t.size[2] < 0.35 * t.size[1] ? best.pts.map(q => ground(cam, q, up)) : null; let o = null; if (flat && flat.every(Boolean)) { const a = Q.around(flat), C = Math.cos(-a.turn), S = Math.sin(-a.turn), k = Math.max(0.8, Math.min(1.25, t.size[0] / a.l)); o = Q.simpler(flat, 0.35).map(([x, y]) => { x -= a.at[0]; y -= a.at[1]; return [+((x * C - y * S) * k).toFixed(1), +((x * S + y * C) * k).toFixed(1)]; }); }
    return { part: p, x: [t.x, t.y], lw, pm, h, lying, outline: o, box: p?.box?.[t.no] || p?.other?.[t.no] || [(t.x - p.a - lw[0] / 2) * p.z, (t.y - p.b - lw[0] / 2) * p.z, (t.x - p.a + lw[0] / 2) * p.z, (t.y - p.b + lw[0] / 2) * p.z].map(Math.round) }; };
  const all = new Map(F.floors.flatMap(f => f.things.filter(t => t.no).map(t => [t.no, { f, t }]))); let extra = F.last || 0;
  for (const l of R.lines) {
    if (l.nos) {
      const G = l.nos.map(n => all.get(n)); if (G.some(g => !g)) { notes.push(`${l.where}: there is no thing ${l.nos.filter(n => !all.has(n)).join(', ')} (any more).`); continue; } for (const n of l.nos) { if (used.has(n) && !(l.nothing && used.get(n).nothing)) notes.push(`Thing ${n} has two lines: "${used.get(n).name}" (${used.get(n).where}) and "${l.name}" (${l.where}).`); } if (l.nos.some(n => used.has(n))) continue; for (const n of l.nos) used.set(n, l); if (l.nothing) continue;
      const M = G.map(g => one(g.f, g.t, l)), m = M[0]; if (M.length > 1) { const pts = G.flatMap(({ t }) => { const c = Math.cos(t.turn), s = Math.sin(t.turn), [a, b] = [t.size[0] / 2, t.size[1] / 2]; return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([x, y]) => [t.x + c * x - s * y, t.y + s * x + c * y]); }), a = Q.around(pts); m.lw = [a.l, a.w].map(r1); m.x = a.at; m.pm = [0, 1].map(i => Math.max(4, ...M.map(q => q.pm[i]))); m.outline = null; const H = M.map(q => q.h).filter(Boolean).sort((a, b) => b.h - a.h)[0]; m.h = H || null; m.box = M.map(q => q.box).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]); }
      out.push(entry(l, m, G[0].f, l.nos[0], key));
    } else {
      const f = F.floors.find(q => q.parts.some(p => p.id === l.part)), p = f.parts.find(q => q.id === l.part), b = [l.box[0] + f.base[0], l.box[1] + f.base[1], l.box[2] + f.base[0], l.box[3] + f.base[1]], px = [(b[0] - p.a) * p.z, (b[1] - p.b) * p.z, (b[2] - p.a) * p.z, (b[3] - p.b) * p.z].map(Math.round); if (l.nothing) continue;
      // perhaps the program saw it, but was not sure
      const c = f.things.filter(t => t.maybe && !t.no && t.x > b[0] && t.x < b[2] && t.y > b[1] && t.y < b[3] && t.size[0] < 1.4 * Math.hypot(b[2] - b[0], b[3] - b[1]) && t.size[0] > 0.6 * Math.max(b[2] - b[0], b[3] - b[1])).sort((s, t) => t.size[0] - s.size[0])[0]; const m = c ? { ...one(f, c, l), box: px } : { part: p, x: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], lw: [b[2] - b[0], b[3] - b[1]].sort((s, t) => t - s), pm: [0, 1].map(() => 6 + 0.12 * Math.max(b[2] - b[0], b[3] - b[1])), h: null, box: px }; out.push(entry(l, m, f, ++extra, key));
    }
  }
  function entry(l, m, f, no, key) { const heap = l.n > 1 || l.about; return { key: key(l.name), name: l.name, n: l.n, about: l.about, no, x: m.x, table: 'floor ' + f.name, high: heap ? null : m.h, seen: [{ photo: m.part.id, name: l.name, key: key(l.name), n: l.n, about: l.about, box: m.box, lw: heap ? undefined : m.lw, pm: m.pm, outline: m.outline, lying: m.lying, cut: false, where: l.where, line: l.where }] }; }
  const parts = F.floors.flatMap(f => f.parts.map(p => { const L = f.things.filter(t => t.no && partOf(f, t) === p), open = R.parts[p.id]?.rest ? [] : L.filter(t => !used.has(t.no)); return { p, f, things: L, begun: !!R.parts[p.id], open: open.map(t => t.no) }; })).filter(q => q.things.length); for (const q of parts) for (const n of q.open) left.push({ photo: q.p.id, no: n, box: q.p.box?.[n] || [0, 0, 1, 1], edge: false });
  // seen once or half, and nobody wrote anything there: worth a look
  const unsure = []; for (const f of F.floors) { const sure = f.things.filter(t => t.no), taken = R.lines.filter(l => l.box && f.parts.some(p => p.id === l.part)).map(l => [l.box[0] + f.base[0], l.box[1] + f.base[1], l.box[2] + f.base[0], l.box[3] + f.base[1]]), done = []; for (const t of f.things.filter(t => /once|part|shade/.test(t.maybe) && !t.no && t.size[0] > 14 && t.size[1] > 4 && t.size[0] < 500 && t.tint > 0.5).sort((a, b) => b.size[0] * b.size[1] - a.size[0] * a.size[1])) { const p = partOf(f, t); if (!p || partIndexIn(p, t) < 0) continue; if ([...sure, ...done].some(q => Math.hypot(q.x - t.x, q.y - t.y) < 0.5 * q.size[0] + 0.3 * t.size[0] + 6) || taken.some(b => t.x > b[0] - 10 && t.x < b[2] + 10 && t.y > b[1] - 10 && t.y < b[3] + 10) || Object.values(f.marks).some(m => Math.hypot(m.x - t.x, m.y - t.y) < 90)) continue; done.push(t); unsure.push({ part: p.id, at: [t.x - f.base[0], t.y - f.base[1]].map(v => Math.round(v)), size: t.size.slice(0, 2).map(Math.round) }); } }
  // one thing in two lines (a box where a number is; the same name nearly at the same place)
  for (let i = 0; i < out.length; i++) for (let j = 0; j < i; j++) { const a = out[i], b = out[j], d = Math.hypot(a.x[0] - b.x[0], a.x[1] - b.x[1]), w = Math.min(...[a, b].map(q => q.seen[0].lw?.[1] ?? 30)); if (a.table === b.table && a.key === b.key && d < Math.max(5, 0.5 * w)) notes.push(`"${a.name}" no. ${b.no} and ${a.no} lie on the same place. One thing? Then join them: ${b.no} + ${a.no} | ${a.name}`); }
  return { list: out, notes, left, parts, unsure };
}
// what looks alike, so that forty equal screws need one line
export function alike(L) {
  const out = []; for (const t of [...L].sort((a, b) => a.no - b.no)) { const f = q => { const s = q.rgb[0] + q.rgb[1] + q.rgb[2] + 30; return [q.rgb[0] / s, q.rgb[1] / s, 0.12 * Math.log2(s / 3 / q.light)]; }, c = f(t), g = out.find(g => { const o = g[0], e = f(o); return !o.alone && !t.alone && Math.hypot(c[0] - e[0], c[1] - e[1], c[2] - e[2]) < 0.05 && [0, 1].every(i => Math.abs(t.size[i] - o.size[i]) < 2.5 + 0.06 * o.size[i]) && Math.abs(t.size[2] - o.size[2]) < 4 + 0.1 * o.size[2]; }); g ? g.push(t) : out.push([t]); } return out;
}

// ---------------------------------------------------------------- what the person should know: bad photos, places not seen, too small things
export const nearMarks = (f, x, y, n = 1) => Object.entries(f.marks).map(([id, m]) => [Math.hypot(m.x - x, m.y - y), id]).sort((a, b) => a[0] - b[0]).slice(0, n).map(q => q[1]);
export function report(J, say) {
  const F = J.floor; for (const [load, v] of Object.entries(F.videos || {})) say(`Video${load ? ` (${load})` : ''}: ${v.kept} of ${v.read} pictures are used. ${v.blurred} were blurred${v.blurred > 0.3 * v.read ? ' (walk slower, hold the phone still at each step, more light)' : ''}, ${v.without} show no marker.`);
  for (const p of F.photos.filter(p => p.lost && !p.clip)) say(`  ${p.file}: ${p.marks.length ? `sees only marker ${p.marks.map(m => m.id).join(', ')} and cannot be joined to the others` : 'no marker found'}. Not used.`); const lost = {}; for (const d of F.dropped || []) (lost[d.id] ||= []).push(d.photo); for (const [id, l] of Object.entries(lost)) if (l.length > 1) say(`  Marker ${id} does not lie where it should in ${l.length} photos. Was it moved, or is its number there twice?`);
  for (const f of F.floors) {
    const cams = Object.values(f.cams).map(c => ({ c, C: eye(c) })), M = Object.values(f.marks), X = M.map(m => m.x), Y = M.map(m => m.y), T = f.things.filter(t => t.no), hull = Q.hull([...M.map(m => [m.x, m.y]), ...T.map(t => [t.x, t.y])]), inside = q => { let r = false; for (let i = 0, j = hull.length - 1; i < hull.length; j = i++) if (hull[i][1] > q[1] !== hull[j][1] > q[1] && q[0] < (hull[j][0] - hull[i][0]) * (q[1] - hull[i][1]) / (hull[j][1] - hull[i][1]) + hull[i][0]) r = !r; return r; }, B = Q.box(hull), none = [], weak = [], best = [];
    for (let y = B[1] + 50; y < B[3]; y += 100) for (let x = B[0] + 50; x < B[2]; x += 100) { if (!inside([x, y])) continue; let k = 0, n = 0; for (const { c, C } of cams) { const q = project(c, x, y); if (!q || q[0] < 40 || q[1] < 40 || q[0] > c.w - 40 || q[1] > c.h - 40) continue; const d = Math.hypot(C[0] - x, C[1] - y, C[2]); n++; k = Math.max(k, c.lens.f / d * (-C[2] / d)); } if (!n) none.push([x, y]); else { best.push(k); if (n < 2) weak.push([x, y]); } }
    const spots = L => { const out = []; for (const q of L) { const g = out.find(o => o.some(v => Math.hypot(v[0] - q[0], v[1] - q[1]) < 150)); g ? g.push(q) : out.push([q]); } return out.filter(o => o.length > 1).map(o => { const c = [0, 1].map(i => sum(o, v => v[i]) / o.length); return `${(o.length / 100).toFixed(2)} square m near marker ${nearMarks(f, ...c, 2).join(' and ')}`; }); }, mid = best.length ? median(best) : 1;
    say(`Floor ${f.name}${f.load ? ` (${f.load})` : ''}: ${cams.length} photos, markers ${Object.keys(f.marks).join(' ')}, about ${((Math.max(...X) - Math.min(...X)) / 1000).toFixed(1)} x ${((Math.max(...Y) - Math.min(...Y)) / 1000).toFixed(1)} m between them. The markers fit within ${f.error.toFixed(1)} pixels. ${T.length} things found, in ${f.parts.length} parts. Whole floor: work/${f.name}-all.png`);
    const out = f.things.filter(t => t.maybe === 'outside' && t.size[1] > 12).length; if (out > 3) say(`  ${out} spots lie more than 30 cm outside the markers and are left out. If things lie there, put a marker round them too.`);
    if (f.worst > 3) say('  The markers do not fit well. Did one of them move or bend, or was the floor laid out anew? A new layout needs its own folder in photos/.'); say(`  Smallest thing that can be named here: about ${Math.max(3, Math.round(14 / mid))} mm. Smaller things: photos from nearer, or say what they are.`);
    if (none.length > 1) say(`  Not in any photo: ${spots(none).join('; ') || 'small places'}. Please take pictures there.`); if (weak.length > 3) say(`  In only one photo (no heights): ${spots(weak).slice(0, 6).join('; ')}.`);
  }
  if (F.floors.filter(f => !f.load).length > 1) say('  These markers were never seen together, so there are several maps. If it is one floor, take a photo that shows markers of both.');
}
