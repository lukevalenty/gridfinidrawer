// A home for every thing: things -> compartments and holders -> bins -> drawers -> cabinets. What is there already stays where it is; only new things are placed.
// The project's own tool (tools/cabinet.js) says what a cabinet can be, checks it and makes the links. Nothing about cabinets is decided here a second time.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { Oops, mm } from './job.mjs'; import { drawerG, binsG, costOf, sum } from './cost.mjs'; import { pack, lanes } from './pack.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), GU = 42;

// ---------------------------------------------------------------- the project's tool: beside this skill, in GRIDFINIDRAWER, or a copy in a usual place
export function project() {
  const up = [HERE]; while (path.dirname(up[0]) !== up[0]) up.unshift(path.dirname(up[0]));
  const home = process.env.HOME || process.env.USERPROFILE || '', dirs = [process.env.GRIDFINIDRAWER, ...up.reverse(), path.join(HERE, '../gridfinidrawer'), ...[process.cwd(), home].map(d => path.join(d, 'gridfinidrawer'))].filter(Boolean);
  for (const d of dirs) for (const f of [d, path.join(d, 'tools/cabinet.js'), path.join(d, 'cabinet.js'), path.join(d, 'configurator/cabinet.js')]) if (/cabinet\.js$/.test(f) && fs.existsSync(f)) return { tool: f, root: fs.existsSync(path.join(d, 'configurator/plater.js')) ? d : '' };
  return { tool: '', root: '' };
}
export const NO_TOOL = 'The GridfiniDrawer tool was not found. Get a copy of the project (git clone --depth 1 https://github.com/lukevalenty/gridfinidrawer) into this folder, or set GRIDFINIDRAWER to where it is.';
export function cabinet(args, input) {
  const { tool } = project(); if (!tool) throw new Oops(NO_TOOL);
  const conf = path.join(path.dirname(tool), '../configurator'); if (!fs.existsSync(path.join(conf, 'bins_layout.js')) && fs.existsSync(path.join(conf, 'scad2js.mjs'))) spawnSync(process.execPath, [path.join(conf, 'scad2js.mjs')]);      // a fresh copy from GitHub does not have this file yet: it is made from the model
  const r = spawnSync(process.execPath, [tool, ...args, '--json'], { input, encoding: 'utf8', maxBuffer: 1 << 26 }); let j; try { j = JSON.parse(r.stdout); } catch { throw new Oops('cabinet.js gave no answer: ' + (r.stderr || r.stdout || r.error || '').toString().slice(0, 400)); } if (j.error) throw new Oops(j.error); return j;
}

// ---------------------------------------------------------------- measures of a bin (the same in bin.scad)
export const WALL = 1.2, FLOOR = 6, LIP = 4.4;                       // floor: 6 mm over the underside of the feet
let TOP = Infinity, HEIGHTS = Array.from({ length: 17 }, (_, i) => i + 4);
export const room = (w, d, nx, ny, u) => ({ x: (w * GU - 0.5 - WALL * (nx + 1)) / nx, y: (d * GU - 0.5 - WALL * (ny + 1)) / ny, z: Math.min(u * 7 - FLOOR + LIP - 1, TOP - FLOOR) });       // (bins have no stacking rim, but the drawer keeps the room for one)
// the same for a drawer that is there already (own.mjs): nothing may stand higher than top, in mm over the bins' underside, and bins can be low
export function under(top, f) { const was = [TOP, HEIGHTS]; TOP = top; HEIGHTS = Array.from({ length: 19 }, (_, i) => i + 2); try { return f(HEIGHTS); } finally { [TOP, HEIGHTS] = was; } }
export const lying = t => { const w = way(t); return w === 'loose' || w === 'soft' ? w : 'lie'; };
// things to write and paint with lie in lanes, if there are three or more: said so ("how": "lanes"), or long, thin, round and called like it
export const pen = t => t.how === 'lanes' || !t.how && !t.metal && (t.round || t.size[1] < 1.4 * t.size[2] && t.size[2] < 1.4 * t.size[1]) && t.size[0] >= 100 && t.size[0] / t.size[1] > 6 && /pen|marker|brush|crayon|highlighter|chalk|stift|pinsel|kreide|crayon|feutre|stylo|pinceau|lápiz|rotulador|pincel|matita|pennarell/i.test(`${t.name} ${t.what || ''}`);
export const real = t => t.size.map((v, i) => v + Math.min(t.off[i] || 0, i === 2 ? 1e9 : 0.12 * v + 1.5));          // as big as it may be
// room for more of the same: from 4 pieces on, or for small things. (Two pairs of scissors do not need room for a third)
// What came out of a box that is no longer full gets room for a full one
export const wanted = (t, about) => Math.max(t.full || 0, t.n === 1 || t.n < 4 && t.grow == null && t.size[0] > 40 ? t.n : Math.ceil(t.n * (1 + (t.grow ?? about.grow ?? 25) / 100) - 1e-9));
// how many fit into one compartment. how: loose (a heap), lie (side by side)
// only what is alike lies on each other: flat things in a pile that one grip takes, about four, and never higher than it is wide. Different things that share a place lie side by side
const alike = t => !(t.parts && new Set(t.parts.map(p => p.size.join())).size > 1), flatOne = t => !t.round && t.size[1] >= 2.5 * t.size[2];
const most1 = t => { const [, w, h] = t.size; if (t.n < 2 || !alike(t)) return 1; return flatOne(t) ? Math.max(1, Math.min(h < 2 ? 10 : h < 10 ? 5 : h < 24 ? 4 : 3, Math.floor(w / h))) : h < 5 ? 5 : h < 16 ? 3 : 2; };
// thin things that are alike stand on their long edge, one behind the other like files: from four on, and only if they fill at least half of the place, or they fall over
export const files = (t, c) => { const [l, w, h] = real(t), long = Math.max(c.x, c.y), short = Math.min(c.x, c.y); if (t.n < 4 || t.nest > 0 || t.how || !alike(t) || !flatOne(t) || h > 16 || w > c.z) return 0; return Math.max(0, ...[[long, short], [short, long]].map(([a, b]) => l + 3 <= a && t.n * (h + 1) >= 0.5 * b ? Math.floor((b - 4) / (h + 1)) : 0)); };
// how they lie, in words: '' = side by side
export const manner = (t, c) => { const f = files(t, c), [l, w, h] = real(t), side = (a, b) => l + 3 > a || w + 2 > b ? 0 : Math.max(1, Math.floor((b - 2) / (w + 1.5))) * Math.floor(a / (l + 3)), n = Math.max(side(c.x, c.y), side(c.y, c.x)), k = Math.min(Math.floor(c.z / h), most1(t)); return !n && !f ? '' : f > n * k ? 'standing one behind the other, like files,' : t.n > n && !t.nest && flatOne(t) ? n > 1 ? 'in small piles' : 'in a pile' : ''; };
const across4 = new WeakMap();
export function holds(t, how, c) {
  const [l, w, h] = real(t), long = Math.max(c.x, c.y), short = Math.min(c.x, c.y); if (h > c.z) return 0;
  if (how === 'soft') return 0.55 * l > long || (h > 8 ? 0.8 : 0.4) * w > short ? 0 : Math.floor(0.7 * c.x * c.y * c.z / (l * w * h * 0.7));      // cloth, rubber bands, cables: they give way
  if (how === 'loose') return l + 2 > long || w + 2 > short ? 0 : Math.floor(0.4 * c.x * c.y * c.z / (l * w * h * (t.round ? 0.785 : 1)));
  const layers = t.nest > 0 && t.nest < h ? Math.min(12, 1 + Math.floor((c.z - h) / t.nest)) : Math.min(Math.floor(c.z / h), most1(t)), side = (a, b) => l + 3 > a ? 0 : Math.max(1, Math.floor((b - 2) / (w + 1.5))) * Math.floor(a / (l + 3)) * (w + 2 <= b ? 1 : 0), n = Math.max(side(c.x, c.y), side(c.y, c.x));
  const f = files(t, c); if (n || f) return Math.max(n * layers, f); if (l * 0.7 + 2 > long || l + w > long + short) return 0; const seen = across4.get(t) || across4.set(t, new Map()).get(t), k0 = Math.round(long * 100) * 1e5 + Math.round(short * 100); if (seen.has(k0)) return seen.get(k0) * layers; let most = 0; for (let a = 4; a <= 45; a++) { const q = a * Math.PI / 180, fits = n => { const b = n * (w + 1.5) - 1.5; return l * Math.cos(q) + b * Math.sin(q) + 2 <= long && l * Math.sin(q) + b * Math.cos(q) + 2 <= short; }; let k = 0; while (k < 30 && fits(k + 1)) k++; most = Math.max(most, k); } seen.set(k0, most); return most * layers;      // a little across, side by side
}
export const way = t => ['loose', 'soft', 'lie', 'stand', 'shape', 'lanes', 'outside'].includes(t.how) ? t.how : t.size[0] <= 35 && t.n >= 6 ? 'loose' : t.hint.includes('battery') && t.round && t.size[0] > 1.5 * t.size[1] && t.size[0] <= 95 && t.n >= 4 ? 'stand' : 'lie';

// Things with a main size and a second one: screws, nuts, washers and inserts by thread first, then screws by length and head. A family stands together in one drawer, in this order; each length has a bin or a compartment of its own, whichever needs less room.
// Threads are read from the name ("M3 x 8 screw", "M3 nut", "#8-32 x 1/2 in"); for others the list says so: "beside": "1/4 inch drive", "order": 8
export function family(t) {
  if (t.beside) return { fam: String(t.beside).trim(), size: 1e6, rank: 0, second: Number.isFinite(t.order) ? t.order : 1e6, rest: t.name }; const s = t.name, m = /(?:^|[^\w.])(?:M(\d+(?:\.\d+)?)|(#\d+|\d+\/\d+)-\d+)(?:\s*[x×]\s*((?:\d+\s+)?\d*\.?\d+(?:\/\d+)?\s*(?:mm|cm|in(?:ch)?\b|")?))?(?![\w.])/i.exec(s); if (!m || /drill|\btaps?\b|\bkeys?\b|wrench|driver|socket(?! (cap|head))/i.test(s)) return null;
  const kinds = [/screw|bolt|stud|standoff|spacer|schraube|vis\b|tornillo/i, /\bnuts?\b|mutter|écrou|tuerca/i, /washer|scheibe|rondelle|arandela/i, /insert|einsatz/i], k = [1, 2, 3, 0].find(i => kinds[i].test(s)); if (k === undefined && !m[3]) return null;
  const long = m[3] ? mm(m[1] || /[a-z"]/i.test(m[3]) ? m[3] : m[3] + ' in') : 0, name = m[1] ? 'M' + m[1] : m[0].trim().split(/\s*[x×]\s*/)[0], left = s.replace(m[0].trim(), ' ').replace(/\b(screws?|bolts?)\b/gi, ' ').replace(/\s+/g, ' ').trim();
  return { fam: name, size: m[1] ? +m[1] : m[2][0] === '#' ? 25.4 * (0.06 + 0.013 * +m[2].slice(1)) : mm(m[2] + ' in'), rank: k ?? 0, second: long || 0, rest: left, short: m[3] ? `${name}x${m[3].replace(/mm/i, '').trim()}${left ? ' ' + left : ''}` : '' };
}
export const inOrder = (a, b) => a.size - b.size || a.fam.localeCompare(b.fam, 'en', { numeric: true }) || a.rank - b.rank || a.second - b.second || a.rest.localeCompare(b.rest, 'en', { numeric: true });
export const threads = L => { const n = new Map(); for (const t of L) { const f = family(t); if (f) n.set(f.fam, (n.get(f.fam) || 0) + 1); } return n; };
// things with the same "with" share one place (hex keys of all sizes): planned as one thing with several pieces, as big as the biggest
export function families(inv) {
  const F = new Map(), out = []; for (const t of inv) { if (!t.with || t.size.some(v => v == null)) { out.push(t); continue; } const k = 'with ' + t.with.trim().toLowerCase(); if (!F.has(k)) { const f = { ...t, key: k, name: t.with, label: t.with, parts: [], n: 0, full: 0, hint: [], places: [], grams: 0 }; F.set(k, f); out.push(f); } const f = F.get(k), sum = f.n + t.n; t.home = k; f.parts.push(t);
    f.size = [Math.max(f.size[0], t.size[0]), f.n ? (f.size[1] * f.n + t.size[1] * t.n) / sum : t.size[1], Math.max(f.size[2], t.size[2])]; f.off = f.off.map((v, i) => Math.max(v || 0, t.off[i] || 0)); f.grams = (f.grams * f.n + grams(t) * t.n) / sum; f.n = sum; f.full += t.full || t.n; f.hint = [...new Set([...f.hint, ...t.hint])]; f.round = f.round && t.round; f.about = f.about || t.about; f.use = f.use === 'often' || t.use === 'often' ? 'often' : f.use; f.metal = false; }
  return out;
}

// deep and narrow: no hand gets in to something low
const blind = (c, t) => (c.z > 14 + 1.2 * Math.min(c.x, c.y) || c.z > 70) && (lying(t) === 'lie' && flatOne(t) ? Math.min(t.n, most1(t)) : 1) * t.size[2] + 14 < c.z;      // (a pile is as high as all of it)
// ---------------------------------------------------------------- things -> bins
// what one bin costs: the space it takes in the cabinets
const cost = (w, d, u) => w * d * (100 + u);      // the squares count; the height of the drawer is chosen for all of a group together, see house()
function* menu(W, D, most) { for (let w = 1; w <= W; w++) for (let d = 1; d <= D; d++) for (const u of HEIGHTS) if (u <= most) for (let nx = 1; nx <= 4; nx++) for (let ny = 1; ny <= 4; ny++) { const c = room(w, d, nx, ny, u); if (nx * ny > 1 && (Math.min(c.x, c.y) < 18 || nx * ny > 12)) continue; yield { w, d, u, nx, ny, c }; } }
// A family in its order: cut into runs, each run one bin with as many equal compartments as it needs. All bins equally deep, so that they stand in straight rows; the depth and the cuts that take the fewest squares win
function rowsOfBins(L, W, D, most) {
  let win = null; for (let d = 1; d <= D; d++) {
    const best = Array(L.length + 1).fill(null); best[L.length] = { cost: 0, squares: 0, bins: [] };
    for (let i = L.length - 1; i >= 0; i--) for (let w = 1; w <= W; w++) for (let nx = 1; nx <= 4; nx++) for (let ny = 1; ny <= 4; ny++) {
      const c = room(w, d, nx, ny, most); if (nx * ny > 1 && Math.min(c.x, c.y) < 18 || nx * ny > 12) continue; const cells = []; let apart = 0;
      for (let j = i; j < L.length; j++) { const [t, want] = L[j]; if (blind(c, t)) break; const cap = holds(t, lying(t), c), k = cap ? Math.ceil(want / cap) : 99; if (cells.length + k > nx * ny) break; apart += k - 1; for (let q = 0; q < k; q++) cells.push({ item: t.key, n: Math.min(cap, want - q * cap), cap }); const r = best[j + 1]; if (!r) continue; const cost = r.cost + 100 * w * d + 10 + nx * ny + 5 * (nx * ny - cells.length) + 40 * apart; if (!best[i] || cost < best[i].cost) best[i] = { cost, squares: r.squares + w * d, bins: [{ kind: 'open', w, d, u: most, nx, ny, group: t.group, cells: [...cells], row: true }, ...r.bins] }; }
    }
    if (best[0] && (!win || best[0].cost < win.cost)) win = best[0];
  } return win && win.bins;
}
export function open(things, W, D, about, most = 20) {
  const many = about.threads || threads(things.map(q => q[0])), tag = t => { const f = family(t); return !f ? '' : many.get(f.fam) > 1 ? f.fam : 'one of a thread'; };      // one bin with several threads: only if each has a single kind of thing
  let loose = 0; const bins = [], sets = new Map(); for (const q of things) if (tag(q[0]) && !q[0].bin) { const k = q[0].group + '|' + tag(q[0]); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(q); } for (const L of sets.values()) { L.sort((a, b) => inOrder(family(a[0]), family(b[0]))); const make = Q => { for (let u = most; u >= 4; u--) { const b = rowsOfBins(Q, W, D, u); if (b) return b; } return null; }, one = b => { let x = 0, y = b[0].d; for (const q of b) { if (x + q.w > W) { x = 0; y += q.d; } x += q.w; } return y <= D; };      /* (very high and narrow bins are refused: then lower ones) */ let B = make(L); if (B && !one(B)) { const C = make(L.map(([t]) => [t, Math.max(t.n, t.full || 0)])); if (C && one(C)) B = C; }      /* all of a thread in one drawer is worth more than room for a quarter more */ if (!B) loose += L.length; if (B) { bins.push(...B); things = things.filter(q => !L.includes(q)); } }
  const M = [...menu(W, D, most)], no = [], pick = [], part = b => b.w * b.d / (b.nx * b.ny);
  for (const [t, want] of things) {
    const how = lying(t); let best = null;
    if (t.bin) { const m = /^(\d+)x(\d+)x(\d+)$/.exec(t.bin); if (m) { const [w, d, u] = m.slice(1).map(Number); if (u > most || !(w <= W && d <= D || w <= D && d <= W)) { no.push(t); continue; } bins.push({ kind: 'open', w, d, u, nx: 1, ny: 1, cells: [{ item: t.key, n: want, cap: Math.max(1, holds(t, how, room(w, d, 1, 1, u))) }], group: t.group, asked: true }); continue; } }
    for (const m of M) { if (blind(m.c, t)) continue; const cap = holds(t, how, m.c); if (!cap) continue; const least = Math.max(t.n, t.full || 0), area = m.w * m.d / (m.nx * m.ny); let k = Math.ceil(want / cap); if (want > least) { const k0 = Math.ceil(least / cap); if ((k - k0) * area >= 2) k = k0; } if (k > 6) continue; const part = cost(m.w, m.d, m.u) / (m.nx * m.ny), price = k * part + (TOP < Infinity ? 60 : 10) * (k - 1) + (m.nx * m.ny > k ? 0.02 * cost(m.w, m.d, m.u) : 0) + m.w * m.d * 0.5; if (!best || price < best.price - 1e-9) best = { ...m, cap, k, price }; }
    if (best) pick.push({ t, want, how, ...best }); else no.push(t);
  }
  // things with the same kind of compartment share bins; what would sit alone in a bin of many compartments looks for a free one or a smaller bin
  const cells = p => Array.from({ length: p.k }, (_, i) => ({ item: p.t.key, n: Math.max(0, Math.min(p.cap, p.want - i * p.cap)), cap: p.cap })), kinds = new Map();
  for (const p of pick) { const k = [p.t.group, p.w, p.d, p.u, p.nx, p.ny].join(); if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(p); }
  for (const L of kinds.values()) { const { w, d, u, nx, ny, t } = L[0], all = L.flatMap(cells), per = nx * ny; for (let i = 0; i < all.length; i += per) bins.push({ kind: 'open', w, d, u, nx, ny, group: t.group, cells: all.slice(i, i + per) }); }
  const find = k => things.find(([t]) => t.key === k)[0], free = b => b.nx * b.ny - b.cells.length;
  for (const b of [...bins].sort((a, c) => c.nx * c.ny - a.nx * a.ny)) {
    if (b.asked || b.row || free(b) < 1 || b.cells.length > (b.nx * b.ny) / 2) continue; const moves = [];
    for (const c of b.cells) { const t = find(c.item), o = bins.find(q => q !== b && !q.asked && !q.row && q.group === b.group && !blind(room(q.w, q.d, q.nx, q.ny, q.u), t) && part(q) <= 3 * part(b) && free(q) - moves.filter(m => m === q).length > 0 && holds(t, lying(t), room(q.w, q.d, q.nx, q.ny, q.u)) >= c.n); if (!o) { moves.length = 0; break; } moves.push(o); }
    if (moves.length) { b.cells.forEach((c, i) => { const t = find(c.item); moves[i].cells.push({ ...c, cap: holds(t, lying(t), room(moves[i].w, moves[i].d, moves[i].nx, moves[i].ny, moves[i].u)) }); }); bins.splice(bins.indexOf(b), 1); continue; }
    let best = null; const now = cost(b.w, b.d, b.u); for (const m of M) { if (m.nx * m.ny < b.cells.length || m.nx * m.ny > b.cells.length + 1) continue; const p = cost(m.w, m.d, m.u) + 0.5 * m.nx * m.ny; if (p < now && (!best || p < best.p) && b.cells.every(c => { const t = find(c.item); return !blind(m.c, t) && holds(t, lying(t), m.c) >= c.n; })) best = { ...m, p }; }
    if (best) { Object.assign(b, { w: best.w, d: best.d, u: best.u, nx: best.nx, ny: best.ny }); for (const c of b.cells) { const t = find(c.item); c.cap = holds(t, lying(t), best.c); } }
  }
  return { bins, no, loose };
}
// holders: a block with a hole for each piece that stands in it (batteries, drill bits), or a pocket in the shape of one thing
const CLEAR = 0.6, BETWEEN = 1.8, spread = (list, W, D) => {      // rows of holes, from the front
  const out = []; let x = 0, y = 0, row = 0; for (const p of list) { if (x + p.a > W + 1e-6) { x = 0; y += row + BETWEEN; row = 0; } if (p.a > W || y + p.b > D + 1e-6) return null; out.push({ ...p, x: x + p.a / 2, y: y + p.b / 2 }); x += p.a + BETWEEN; row = Math.max(row, p.b); }
  const wide = Math.max(...out.map(p => p.x + p.a / 2)), deep = y + row; return out.map(p => ({ ...p, x: +(p.x + (W - wide) / 2).toFixed(2), y: +(p.y + (D - deep) / 2).toFixed(2) }));
};
export function holders(things, W, D, most = 20) {
  const bins = [], no = [], groups = new Map(); for (const [t, want] of things) { const g = t.group; if (!groups.has(g)) groups.set(g, []); groups.get(g).push([t, want]); }
  for (const [group, L] of groups) {
    let list = L.filter(([t, want]) => { const ok = real(t)[0] <= room(1, 1, 1, 1, TOP < Infinity ? most : Math.min(12, most)).z;      /* (standing higher than 12 steps would make a very high drawer: those lie) */ if (!ok) no.push(t); return ok; }).flatMap(([t, want]) => { const [l, w, h] = real(t), c = CLEAR + (t.from[1] === 'photo' ? Math.min(1.5, t.off[1]) : 0); return Array.from({ length: want }, () => ({ item: t.key, round: !!t.round, a: +(w + c).toFixed(1), b: +((t.round ? w : h) + c).toFixed(1), depth: +Math.min(l * 0.55, 40).toFixed(1), l })); }).sort((p, q) => q.a - p.a || q.l - p.l || (p.item < q.item ? -1 : 1));
    while (list.length) {
      let best = null, all = null; for (let w = 1; w <= Math.min(W, 4); w++) for (let d = 1; d <= Math.min(D, 4); d++) { const inX = w * GU - 0.5 - 4, inY = d * GU - 0.5 - 4; let k = list.length, at = null; while (k && !(at = spread(list.slice(0, k), inX, inY))) k = k > 40 ? k - 8 : k - 1; if (!k) continue; const u = HEIGHTS.find(v => Math.max(...at.map(p => p.l)) <= v * 7 - FLOOR + LIP - 1), price = cost(w, d, u) / k + (w !== d ? 0.01 : 0) + w * d * 0.3; if (!best || price < best.price) best = { w, d, u, at, k, price }; if (k === list.length && (!all || price < all.price)) all = { w, d, u, at, k, price }; }
      if (all && all.price < 1.35 * best.price) best = all;      // all together beats a second small holder
      if (!best) { no.push(L.find(([t]) => t.key === list[0].item)[0]); list = list.filter(p => p.item !== list[0].item); continue; }
      const cells = []; for (const p of best.at) { const c = cells.find(q => q.item === p.item); if (c) { c.n++; c.cap++; } else cells.push({ item: p.item, n: 1, cap: 1 }); }
      bins.push({ kind: 'holder', w: best.w, d: best.d, u: best.u, group, cells, pockets: best.at.map(({ x, y, a, b, depth, round }) => ({ x: +(x + 2).toFixed(2), y: +(y + 2).toFixed(2), a, b, depth, round })) }); list = list.slice(best.k);
    }
  }
  return { bins, no };
}
export function shaped(t, want, W, D) {
  const [l, w, h] = real(t), depth = Math.min(Math.max(h * 0.6, 4), 25), u = HEIGHTS.find(v => FLOOR + h + 1 <= v * 7 + LIP), need = [l + 5, w + 5].map(v => Math.ceil((v + 0.5) / GU)); if (!u) return null; const [a, b] = need[0] <= W && need[1] <= D ? need : need[1] <= W && need[0] <= D ? [need[1], need[0]] : [0, 0]; if (!a) return null;
  const turn = a === need[0] && need[0] <= W ? 0 : 90, out = t.outline && t.from[0] !== '' && t.outline.length > 4 ? t.outline : null;
  return Array.from({ length: want }, () => ({ kind: 'shape', w: a, d: b, u, group: t.group, cells: [{ item: t.key, n: 1, cap: 1 }], pockets: [{ x: (a * GU - 0.5) / 2, y: (b * GU - 0.5) / 2, a: +(l + 1).toFixed(1), b: +(w + 1).toFixed(1), depth: +depth.toFixed(1), turn, ...(out ? { outline: out } : {}), finger: true }] }));
}
// one layer of pencils, pens or markers in a drawer of its own: which kind of lanes
const LANE = [[7.6, 'pencils'], [10.5, 'thin markers'], [18.3, 'markers']], PITCH = { pencils: 7.7, 'thin markers': 12, markers: 18.5 }, laneOf = t => (LANE.find(([d]) => Math.max(real(t)[1], real(t)[2]) - 0.4 <= d) || [])[1];

// ---------------------------------------------------------------- bins -> drawers
const grid = (d, W, D) => { const g = Array.from({ length: D }, () => Array(W).fill(0)); for (const b of d.bins) for (let j = 0; j < b.d; j++) for (let i = 0; i < b.w; i++) g[b.y + j][b.x + i] = 1; return g; };
export function spot(d, b, W, D) {      // the place that leaves the biggest whole piece free: along walls and other bins. Turned if it only fits so
  const g = grid(d, W, D); for (const t of [0, 1]) { const w = t ? b.d : b.w, h = t ? b.w : b.d; if (t && (w === h || !['open', 'space'].includes(b.kind))) continue; let best = null;
    for (let y = 0; y + h <= D; y++) for (let x = 0; x + w <= W; x++) { let ok = true, touch = 0; for (let j = -1; j <= h && ok; j++) for (let i = -1; i <= w; i++) { const X = x + i, Y = y + j, inb = i >= 0 && j >= 0 && i < w && j < h, wall = X < 0 || Y < 0 || X >= W || Y >= D; if (inb) { if (g[Y][X]) { ok = false; break; } } else if ((i === -1 || i === w) !== (j === -1 || j === h) && (wall || g[Y][X])) touch++; } if (ok && (!best || touch / (w + h) > best.touch + 1e-9)) best = { x, y, touch: touch / (w + h), t }; } if (best) return best; }
  return null;
}
export const used = d => d.bins.reduce((a, b) => a + b.w * b.d, 0);
export function grams(t) { return t.grams ?? (t.size.every(v => v) ? t.size[0] * t.size[1] * t.size[2] / 1000 * (t.round ? 0.785 : 1) * (t.hint.includes('heavy') || t.metal ? (t.size[0] * t.size[1] * t.size[2] < 8000 ? 3 : 1.5) : 0.9) : 20); }
export const load = (d, by) => d.bins.reduce((a, b) => a + (['flat', 'walls', 'space'].includes(b.kind) ? 0 : 30 * b.w * b.d) + b.cells.reduce((s, c) => s + (c.item && by[c.item] ? Math.max(c.n, 0) * grams(by[c.item]) : 0), 0), (d.lanes || []).reduce((s, c) => s + c.n * 8, 0)) / 1000;
export const onTop = t => /^top$/i.test(String(t.at || '').trim());      // the person wants it as high as it can be

// threads (and other families) that lie in more than one drawer, counted for each drawer more
const twice = (trays, by) => { const F = trays.flatMap(d => [...new Set(d.bins.flatMap(b => b.cells).filter(c => by[c.item] && family(by[c.item])).map(c => family(by[c.item]).fam))]); return F.length - new Set(F).size; };
// One drawer, one group. For each group: the height at which its drawers take the least room in the cabinet. Low and half empty beats mixed: the free squares are for what comes
const flatRoom = (W, D, nx, ny, u) => ({ x: (W * GU - 1 - 1.6 * (nx - 1)) / nx, y: (D * GU - 1 - 1.6 * (ny - 1)) / ny, z: u * 7 + 1 });      // the drawer's own floor and walls, without bins
export function house(group, L, S, about, by) {
  const { W, D, max } = S, keep = Math.floor(W * D * Math.min(0.5, (about.room ?? 0) / 100)), own = (about.fixed || []).some(g => g.trim().toLowerCase() === group.trim().toLowerCase()); let best = null; const low = Math.min(...L.map(([t]) => t.size[2]));
  for (const U of HEIGHTS) {
    if (U * 7 < low) continue; const stand = L.filter(([t]) => way(t) === 'stand'), shape = L.filter(([t]) => way(t) === 'shape'), H = holders(stand, W, D, U), again = H.no.filter(t => t.how !== 'stand'), lost = H.no.filter(t => t.how === 'stand'), C = []; for (const [t, want] of shape) { const q = shaped(t, want, W, D); if (q && q[0].u <= U) C.push(...q); else lost.push(t); }
    let rest = [...L.filter(([t]) => !['stand', 'shape'].includes(way(t))), ...again.map(t => L.find(([q]) => q === t))], bins = [...H.bins, ...C], fixed = null;
    if (own && !bins.length) for (let n = L.length; n <= 24 && !fixed; n++) for (let ny = 1; ny <= 3 && !fixed; ny++) { if (n % ny || W * GU / (n / ny) < 21) continue; const c = flatRoom(W, D, n / ny, ny, U), cells = rest.flatMap(([t, want]) => { const cap = holds(t, lying(t), c); return cap ? Array.from({ length: Math.ceil(want / cap) }, (_, i) => ({ item: t.key, n: Math.min(cap, want - i * cap), cap })) : [null]; }); if (cells.every(Boolean) && cells.length <= n) fixed = { kind: 'walls', w: W, d: D, u: U, nx: n / ny, ny, group, cells }; }
    if (fixed) { bins.push(fixed); rest = []; }
    const O = open(rest, W, D, about, U), famOf = b => b.row && b.cells[0]?.item ? family(by[b.cells[0].item]) : null; bins.push(...O.bins);
    for (const t of O.no) {      // too long for a bin, or a bin as big as the drawer: the drawer itself, with a flat bottom
      const c = flatRoom(W, D, 1, 1, U), want = L.find(([q]) => q === t)[1], cap = about.flat === false || t.bin ? 0 : holds(t, lying(t), c); if (cap) for (let n = want; n > 0; n -= cap) bins.push({ kind: 'flat', w: W, d: D, u: HEIGHTS.find(u => u === U || holds(t, lying(t), flatRoom(W, D, 1, 1, u)) >= Math.min(n, cap)), nx: 1, ny: 1, group, cells: [{ item: t.key, n: Math.min(n, cap), cap }] }); else lost.push(t); }
    if (about.flat !== false) for (const b of bins) if (b.kind === 'open' && !b.asked && b.w === W && b.d === D && b.nx * b.ny === 1) b.kind = 'flat';
    for (const leave of keep ? [keep, 0] : [0]) {
      const trays = [], fams = new Map(); let ok = true; for (const b of bins) { const f = famOf(b); if (f) { if (!fams.has(f.fam)) fams.set(f.fam, []); fams.get(f.fam).push([b, f]); } }
      // families first: row by row from the front left, nothing between them; the next thread behind it if all of it fits
      for (const L of [...fams.values()].map(l => l.sort((a, b) => inOrder(a[1], b[1]))).sort((a, b) => inOrder(a[0][1], b[0][1]))) {
        const rows = (d, l) => { const at = []; let { x, y, deep } = d.row || { x: 0, y: 0, deep: 0 }; for (const [b] of l) { if (x + b.w > W) { x = 0; y += deep; deep = 0; } if (y + b.d > D) return null; at.push([b, x, y]); x += b.w; deep = Math.max(deep, b.d); } return { at, row: { x, y, deep } }; }, set = (d, r) => { d.row = r.row; for (const [b, x, y] of r.at) d.bins.push({ ...b, x, y }); };
        const heavy = (d, l) => load({ bins: [...d.bins, ...l.map(q => q[0])] }, by) > max, last = trays[trays.length - 1], r = last && !heavy(last, L) && W * D - used(last) - L.reduce((a, [b]) => a + b.w * b.d, 0) >= leave && rows(last, L); if (r) { set(last, r); continue; }
        let left = L; while (left.length) { const d = { bins: [] }; let n = left.length; while (n > 1 && (!rows(d, left.slice(0, n)) || heavy(d, left.slice(0, n)))) n--; set(d, rows(d, left.slice(0, n))); trays.push(d); left = left.slice(n); }
      }
      for (const b of bins.filter(b => !famOf(b)).sort((p, q) => q.w * q.d - p.w * p.d || q.u - p.u)) { let at = null, tray = null; for (const d of trays) { if (d.bins.some(q => q.w * q.d === W * D) || b.w * b.d === W * D || W * D - used(d) - b.w * b.d < leave || load({ bins: [...d.bins, b] }, by) > max) continue; at = spot(d, b, W, D); if (at) { tray = d; break; } } if (!tray) { tray = { bins: [] }; trays.push(tray); at = spot(tray, b, W, D); if (!at) { ok = false; break; } } tray.bins.push({ ...b, cells: b.cells, x: at.x, y: at.y, w: at.t ? b.d : b.w, d: at.t ? b.w : b.d, nx: at.t ? b.ny : b.nx, ny: at.t ? b.nx : b.ny, turned: at.t }); }
      if (!ok) continue; for (const d of trays) for (const b of d.bins) if (b.kind === 'flat') { const c = b.cells[0], t = c && by[c.item]; if (t) b.u = HEIGHTS.find(u => u === b.u || holds(t, lying(t), flatRoom(W, D, 1, 1, u)) >= c.n) || b.u; c && t && (c.cap = Math.max(c.n, holds(t, lying(t), flatRoom(W, D, 1, 1, b.u)))); }
      const price = trays.reduce((q, d) => q + drawerG(W, D, Math.max(...d.bins.map(b => b.u))) + binsG(d.bins), 0) + (leave < keep ? 60 : 0) + 5000 * lost.length + 1000 * O.loose + 750 * twice(trays, by); if (!best || price < best.price - 1e-9) best = { price, trays, lost };
    }
  }
  if (!best) return { trays: [], lost: L.map(([t]) => t) };
  for (const d of best.trays) for (const b of d.bins) if (b.turned) { delete b.turned; if (b.cells.length > 1 && b.nx > 1 && b.ny > 1) b.cells = Array.from({ length: b.nx * b.ny }, (_, i) => b.cells[(i % b.nx) * b.ny + (i / b.nx | 0)] || { item: null, n: 0, cap: 0 }); }
  return best;
}
// What a set costs in a drawer of W x D squares: in its own box, or taken out into bins. squares: of the drawer's floor; high: how high the drawer must be, mm; drawers: all of it together, 1 = one full drawer
export function takes(L, W, D, about) {
  if (L.some(t => t.size.some(v => v == null))) return null; const T = families(L.map(t => ({ ...t, group: 'x' }))).map(t => [t, wanted(t, about)]), by = Object.fromEntries(T.map(([t]) => [t.key, t])), lanes = T.filter(([t]) => pen(t) && laneOf(t) && real(t)[0] + 2 <= D * GU), n = lanes.reduce((a, [, k]) => a + k, 0), slim = n >= 3 ? lanes : [], rest = T.filter(q => !slim.includes(q)); let squares = 0, high = 0;
  if (slim.length) { const kind = LANE[Math.max(...slim.map(([t]) => LANE.findIndex(q => q[1] === laneOf(t))))][1]; squares += n / Math.max(1, Math.floor((W * GU - 23.6) / PITCH[kind])) * W * D; high = 24; }
  if (rest.length) { const h = house('x', rest, { W, D, max: 1e9 }, { ...about, room: 0, fixed: [] }, by); if (h.lost.length) return { lost: h.lost.map(t => t.name) }; squares += h.trays.reduce((a, d) => a + used(d), 0); high = Math.max(high, ...h.trays.flatMap(d => d.bins.map(b => b.u * 7))); }
  return { squares: +squares.toFixed(1), high, drawers: +(squares / (W * D)).toFixed(2), room: squares * high };
}
// ---------------------------------------------------------------- later: what is there stays, and the new comes in beside it
export const live = b => b.cells.some(c => c.item);
const cross = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d;
// a place for bin b in drawer d; if there is none, bins that hold nothing any more may come out. { at, gone: the bins that have to }
export function makeRoom(d, b, W, D) { const at = spot(d, b, W, D); if (at) return { at, gone: [] }; if (d.bins.every(live)) return null; const q = spot({ bins: d.bins.filter(live) }, b, W, D); if (!q) return null; const me = { x: q.x, y: q.y, w: q.t ? b.d : b.w, d: q.t ? b.w : b.d }; return { at: q, gone: d.bins.filter(o => !live(o) && cross(o, me)) }; }
// More of a thing than its bin holds: one bigger bin in the same drawer, where the old one stands and beside it. Only if the bin holds nothing else. most: the biggest bin that can be printed, in squares
export function bigger(t, want, d, W, D, most = 99) {
  const mine = d.bins.filter(b => b.cells.some(c => c.item === t.key)), b = mine[0]; if (mine.length !== 1 || b.kind !== 'open' || !b.cells.every(c => !c.item || c.item === t.key) || !['loose', 'soft', 'lie'].includes(way(t))) return null;
  const rest = { bins: d.bins.filter(q => q !== b && live(q)) }; for (const n of [...new Set([want, t.n])]) {
    let best = null; for (const m of menu(Math.min(W, most), Math.min(D, most), d.u)) { if (m.nx * m.ny > 4 || blind(m.c, t)) continue; const cap = holds(t, lying(t), m.c); if (cap * m.nx * m.ny < n) continue; const price = m.w * m.d * 100 + m.u + 15 * (m.nx * m.ny - 1); if (best && price >= best.price) continue; const at = spot(rest, { ...m, kind: 'open' }, W, D); if (at) best = { ...m, cap, at, price }; }
    if (!best) continue; const { w, d: e, u, nx, ny, cap, at } = best, bin = { kind: 'open', w: at.t ? e : w, d: at.t ? w : e, u, nx: at.t ? ny : nx, ny: at.t ? nx : ny, group: t.group, x: at.x, y: at.y, cells: Array.from({ length: nx * ny }, (_, i) => ({ item: t.key, n: Math.max(0, Math.min(cap, t.n - i * cap)), cap })) }; return { bin, old: b, gone: d.bins.filter(q => q !== b && !live(q) && cross(q, bin)) }; }
  return null;
}
// What nobody would look for in one drawer, read from the names: toys beside anything else. Pairs of names, or null
const WORLDS = [['toys', /\b(lego|duplo|playmobil|toys?|dolls?|puzzles?|marbles?|play(ing)? cards?|dice|board games?|action figures?|stuffed animals?|toy bricks?)\b/i]];
export const world = t => (WORLDS.find(([, r]) => r.test(t.name)) || [''])[0];
export function strangers(things) { const W = things.map(t => [t, world(t)]); for (const [a, x] of W) if (x) for (const [b, y] of W) if (x !== y && !(a.group === b.group && /games?|toys?|play/i.test(a.group))) return [a, b]; return null; }
export const mayMeet = (about, a, b) => (about.together || []).map(l => Array.isArray(l) ? l : l.groups || []).some(l => [a, b].every(g => l.some(q => q.trim().toLowerCase() === g.trim().toLowerCase())));
// for two groups that would share a drawer: may they? "together" in items.json says yes
export const apart = (about, L) => { for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) if (L[i].group !== L[j].group && !mayMeet(about, L[i].group, L[j].group) && strangers([L[i], L[j]])) return [L[i], L[j]]; return null; };
// new bins into drawers that are there: of the same group, or a free one
function place(bins, drawers, S, by, about, make, leftover) {
  const { W, D, max } = S, upper = b => b.cells.some(c => by[c.item] && onTop(by[c.item]));
  for (const b of [...bins].sort((a, c) => c.u - a.u || c.w * c.d - a.w * a.d)) {
    const kg = load({ bins: [b] }, by); let best = null;
    for (const d of drawers) {
      if (d.kind !== 'bins' || d.bottom || d.u < b.u || load(d, by) + kg > max || upper(b) && d.old && d.rank < 0.5) continue; const empty = !d.bins.some(live); if (!empty && !d.bins.some(q => live(q) && (q.group === b.group || mayMeet(about, q.group, b.group)))) continue;
      const room = makeRoom(d, b, W, D), at = room?.at; if (!at) continue; const mine = b.cells[0]?.item && family(by[b.cells[0].item]), kin = mine && d.bins.some(q => q.cells.some(c => by[c.item] && family(by[c.item])?.fam === mine.fam)), score = (empty ? 1 : d.bins.some(q => live(q) && q.group === b.group) ? 0 : 0.6) - (kin ? 0.5 : 0) + 0.05 * (d.u - b.u) + 0.3 * room.gone.length; if (!best || score < best.score) best = { d, at, score, gone: room.gone };
    }
    if (!best) { const d = make(b.u); best = { d, at: spot(d, b, W, D) }; if (!best.at) throw new Oops('A bin does not fit an empty drawer'); }
    if (best.at.t) { [b.w, b.d] = [b.d, b.w]; [b.nx, b.ny] = [b.ny, b.nx]; if (b.cells.length > 1 && b.nx > 1 && b.ny > 1) b.cells = Array.from({ length: b.nx * b.ny }, (_, i) => b.cells[(i % b.nx) * b.ny + (i / b.nx | 0)] || { item: null, n: 0, cap: 0 }); }
    for (const o of best.gone || []) { best.d.bins.splice(best.d.bins.indexOf(o), 1); leftover.push(o); } for (const o of best.d.bins) if (!live(o)) o.group = b.group; if (best.d.old && !best.d.bins.some(live)) best.d.label = '';
    b.x = best.at.x; b.y = best.at.y; best.d.bins.push(b);
  }
}
const shortText = (s, n) => s.length <= n ? s : s.slice(0, n + 1).replace(/[\s+,&-]+\S*$/, '').slice(0, n);
// The name on a drawer is its group. If a group has several drawers, the biggest keeps the name, a drawer with one or two kinds is called after them, the rest is "Cables 2" until somebody thinks of a better name
export const contents = (d, by) => [...new Set([...(d.lanes || []), ...d.bins.flatMap(b => b.cells)].filter(c => c.item && by[c.item]).map(c => c.item))].map(k => by[k]), groupsOf = (d, by) => [...new Set(contents(d, by).map(t => t.group).filter(Boolean))];
export function titles(drawers, by, own = {}, about = {}) {
  const decide = [], second = {}, names = new Set(drawers.map(d => d.label).filter(Boolean)), room = d => d.kind === 'bins' ? used(d) : 1000 + d.lanes.length, main = g => { const old = drawers.find(d => d.label === g); return old || drawers.filter(d => !d.label && groupsOf(d, by)[0] === g).sort((a, b) => room(b) - room(a))[0]; };
  for (const d of drawers) if (own[d.id]) { d.label = own[d.id]; names.add(d.label); }
  // several groups that may lie together: "Tape + Glue"; more than fit on a label: the name the list gives them, else the two biggest
  for (const d of drawers) { const G = groupsOf(d, by); if (d.label || G.length < 2 || !G.every(g => G.every(q => q === g || mayMeet(about, g, q)))) continue; const big = [...G].sort((a, b) => d.bins.filter(q => q.group === b).reduce((s, q) => s + q.w * q.d, 0) - d.bins.filter(q => q.group === a).reduce((s, q) => s + q.w * q.d, 0)), all = big.join(' + '), z = (about.together || []).find(l => l.name && G.every(g => l.groups.some(q => q.toLowerCase() === g.toLowerCase()))), n = [all.length <= 24 ? all : '', z?.name, big.slice(0, 2).join(' + '), big[0]].find(t => t && t.length <= 24 && !names.has(t)) || shortText(all, 24); d.label = n; names.add(n); }
  const plain = d => { const F = contents(d, by).map(family), all = F.length > 0 && F.every(Boolean), T = [...new Set(all ? F.map(f => f.fam) : contents(d, by).map(t => t.label))], n = T.join(' + '); return (all || T.length < 3) && n.length <= 22 ? n : ''; };      // (drawers of threads: "M3", "M4 + M5")
  for (const g of new Set(drawers.flatMap(d => groupsOf(d, by)))) { const L = drawers.filter(d => groupsOf(d, by)[0] === g); if (L.length > 1 && L.every(d => !d.label && plain(d)) && new Set(L.map(plain)).size === L.length && !L.some(d => names.has(plain(d)))) { for (const d of L) { d.label = plain(d); names.add(d.label); } continue; } const m = main(g); if (m && !m.label && !names.has(g)) { m.label = shortText(g, 24); names.add(g); } }
  for (const d of drawers) { if (d.label || !contents(d, by).length) continue; const T = [...new Set(contents(d, by).map(t => t.label))], n = plain(d); if (n && !names.has(n)) { d.label = n; names.add(n); continue; } const g = groupsOf(d, by)[0]; { let k = 2; while (names.has(`${shortText(g || T[0], 21)} ${k}`)) k++; d.label = `${shortText(g || T[0], 21)} ${k}`; names.add(d.label); } (second[g] ||= []).push([d, T, `Drawer ${d.id} ("${d.label}") has the second part of "${groupsOf(d, by)[0]}" and no good name: ${T.join(', ')}. ${d.kind === 'bins' && drawers.some(q => q.lanes && groupsOf(q, by).includes(groupsOf(d, by)[0])) ? 'The lanes hold only pens and the like. Move these things into a group where people would look for them too, or put "how": "lie" on the pens to have all in one drawer. Or give' : 'Give'} these things a group of their own in items.json, with the word you would write on the drawer.`]); }
  for (const [g, L] of Object.entries(second)) if (L.length === 1) decide.push(L[0][2]); else decide.push(`"${g}" needs ${L.length + 1} drawers. These have no good name yet: ${L.map(([d, T]) => `${d.id} (${T.slice(0, 5).join(', ')}${T.length > 5 ? ' ...' : ''})`).join('; ')}. Split the group in items.json into groups with the words you would write on the drawers.`);
  for (const d of drawers) { const g = groupsOf(d, by), s = strangers(contents(d, by)); if (g.length > 1 && !g.every(x => g.every(y => x === y || mayMeet(about, x, y)))) decide.push(`Drawer ${d.id} is mixed: ${g.join(', ')}.`); if (s) decide.push(`Drawer ${d.id} has ${s[0].name} beside ${s[1].name}. Nobody would look for them in one place. Give them groups of their own, or ask if one belongs in another room.`); }
  return decide;
}
// one thread in several groups: thread first
export const scattered = by => { const G = {}; for (const t of Object.values(by)) { const f = !t.beside && family(t); if (f) (G[f.fam] ||= new Set()).add(t.group); } return Object.entries(G).filter(([, g]) => g.size > 1).map(([f, g]) => `${f} things are in ${g.size} groups (${[...g].join(', ')}). Thread first: put the screws, nuts, washers and inserts of ${f} into one group.`); };
const torn = P => { const F = {}; for (const d of P.drawers) for (const c of d.bins.flatMap(b => b.cells)) { const f = c.item && P.by[c.item] && family(P.by[c.item]); if (f) (F[f.fam] ||= new Set()).add(d.id); } return Object.entries(F).filter(([, s]) => s.size > 1).map(([f, s]) => `${f} is too much for one drawer: no. ${[...s].join(', ')}. Wider cabinets ("width", "depth") may hold it in one.`); };
// the lowest drawer of a stack is the least handy one
const atBottom = P => P.stacks.map(s => P.cabinets.find(c => c.name === s[0])).filter(c => c && P.stacks.length + c.drawers.length > 2).map(c => P.drawers.find(d => d.id === c.drawers[0])).filter(d => d && contents(d, P.by).some(t => t.use === 'often')).map(d => `Drawer ${d.id} ("${d.label}") is used often and is the lowest one. If that is a nuisance: more stacks side by side ("columns"), or other groups.`);
// drawers that hold almost nothing: worth a second look, not wrong
export const nearlyEmpty = (drawers, by, squares) => drawers.filter(d => d.kind === 'bins' && d.bins.length && (!d.bottom && used(d) <= squares / 8 || contents(d, by).length === 1 && contents(d, by)[0].n === 1 && drawers.length > 2)).map(d => { const g = groupsOf(d, by)[0], other = drawers.find(q => q !== d && groupsOf(q, by).includes(g)), what = [...new Set(contents(d, by).map(t => t.name))].join(', '); return other ? `Drawer ${d.id} holds only ${what}, because drawer ${other.id} ("${other.label}") has no room for it. Could something else move out of there, or would people look for it in another drawer?` : `Drawer ${d.id} ("${d.label}") holds only ${what}. Would somebody look for it in another drawer? If yes, change its group.`; });

// ---------------------------------------------------------------- one try with cabinets of W x D
function attempt(inv, S, about, prior) {
  about = { ...about, threads: threads(inv) };
  const { W, D, row } = S, by = Object.fromEntries(inv.map(t => [t.key, t])), rank = id => { const c = prior.cabinets.find(q => q.drawers.includes(id)); return c && c.drawers.length > 1 ? c.drawers.indexOf(id) / (c.drawers.length - 1) : 1; }, drawers = prior ? prior.drawers.map(d => ({ ...d, old: true, rank: rank(d.id), bins: d.bins.map(b => ({ ...b, cells: b.cells.map(c => by[c.item] || !c.item ? { ...c } : { item: null, n: 0, cap: 0, was: c.item }) })), lanes: d.lanes ? d.lanes.map(c => ({ ...c })) : undefined })) : [], out = [], wait = [], changes = [], leftover = [];
  // a bin that holds nothing any more: gone if it was never printed (about.printed: the numbers of those that are), else it stays where it is, free. A bin whose things have another group now goes with them
  if (prior) for (const d of drawers) { if (about.printed && !d.bottom) d.bins = d.bins.filter(b => live(b) || about.printed.has(b.id)); for (const b of d.bins) { const g = [...new Set(b.cells.map(c => by[c.item]?.group).filter(Boolean))]; if (g.length === 1) b.group = g[0]; } if (d.lanes) d.lanes = d.lanes.filter(c => by[c.item]); }
  let next = drawers.reduce((m, d) => Math.max(m, d.id), 0) + 1, nextBin = drawers.flatMap(d => d.bins).reduce((m, b) => Math.max(m, b.id), about.first_bin || 0) + 1; const make = u => { const d = { id: next++, kind: 'bins', u, bins: [] }; drawers.push(d); return d; }, todo = { loose: [], stand: [], shape: [], lanes: [] };
  const roomNow = (t, want) => drawers.some(d => { if (d.kind !== 'bins' || d.bottom || d.bins.some(live) && !d.bins.some(b => live(b) && b.group === t.group)) return false; const O = open([[t, want]], W, D, about, d.u); return !O.no.length && O.bins.length === 1 && makeRoom(d, O.bins[0], W, D); });      // pens later on: rather a bin in a drawer that is there than one more drawer with lanes
  for (const t of inv) {
    if (t.how === 'outside') { out.push([t.key, t.note || 'you said so']); continue; } if (t.size.some(v => v == null)) { wait.push([t.key, t.size[0] == null ? 'its size is not known' : 'its height is not known']); continue; }
    // what has a home already
    const homes = drawers.flatMap(d => [...d.bins.flatMap(b => b.cells), ...(d.lanes || [])]).filter(c => c.item === t.key), cap = homes.reduce((a, c) => a + c.cap, 0); let n = t.n; for (const c of homes) { c.n = Math.min(n, c.cap); n -= c.n; } if (homes.length && n <= 0) continue; if (homes.length) {
      changes.push(`${t.name}: ${n} more than its place holds.`); const d = drawers.find(d => d.kind === 'bins' && !d.bottom && d.bins.some(b => b.cells.some(c => c.item === t.key))), g = d && homes.length === d.bins.flatMap(b => b.cells).filter(c => c.item === t.key).length && (t.beside || !family(t)) ? bigger(t, wanted(t, about), d, W, D, Math.floor((Math.max(S.info.bed_mm.width, S.info.bed_mm.depth) - 4) / GU)) : null;
      if (g && load({ bins: [...d.bins.filter(b => b !== g.old), g.bin] }, by) <= S.max) { g.bin.id = nextBin++; d.bins = [...d.bins.filter(b => b !== g.old && !g.gone.includes(b)), g.bin]; leftover.push(g.old, ...g.gone); changes.push(`${t.name}: a bigger bin, ${g.bin.id}, instead of bin ${g.old.id}, drawer ${d.id}.`); continue; }
      const l = drawers.find(d => d.lanes && d.lanes.some(c => c.item === t.key)), c = l && l.lanes.find(c => c.item === t.key), k = c ? Math.min(n, l.rows - l.lanes.reduce((a, q) => a + q.n, 0)) : 0; if (k > 0) { c.n += k; c.cap = Math.max(c.cap, c.n); n -= k; let more = l.lanes.reduce((a, q) => a + q.cap, 0) - l.rows; for (const q of l.lanes) { const z = Math.min(more, q.cap - q.n); if (z > 0) { q.cap -= z; more -= z; } } changes.push(`${t.name}: ${k} more into free lanes of drawer ${l.id}.`); if (n <= 0) continue; }
    }
    let want = homes.length ? n : wanted(t, about); const how = way(t);
    if (prior) {      // a free compartment of the same group, or a free lane
      const c = drawers.flatMap(d => d.bins.filter(b => b.kind === 'open' && b.group === t.group && (!family(t) || !b.cells.some(c => by[c.item]) || b.cells.some(c => by[c.item] && family(by[c.item])?.fam === family(t).fam))).flatMap(b => { b.cells = Array.from({ length: b.nx * b.ny }, (_, i) => b.cells[i] || { item: null, n: 0, cap: 0 }); return b.cells.map(c => [d, b, c]); })).find(([, b, c]) => !c.item && holds(t, lying(t), room(b.w, b.d, b.nx, b.ny, b.u)) >= n);
      if (c && ['loose', 'soft', 'lie'].includes(how)) { Object.assign(c[2], { item: t.key, n, cap: holds(t, lying(t), room(c[1].w, c[1].d, c[1].nx, c[1].ny, c[1].u)) }); changes.push(`${t.name}: into the free compartment of bin ${c[1].id}, drawer ${c[0].id}.`); continue; }
      // or two to four free ones in one bin
      if (['loose', 'soft', 'lie'].includes(how) && !family(t)) { const q = drawers.flatMap(d => d.bins.filter(b => b.kind === 'open' && b.group === t.group && live(b)).map(b => { const cap = holds(t, lying(t), room(b.w, b.d, b.nx, b.ny, b.u)); return [d, b, cap, b.cells.filter(c => !c.item).slice(0, cap ? Math.ceil(n / cap) : 0)]; })).find(([, , cap, C]) => cap && C.length <= 4 && C.length * cap >= n); if (q) { let left = n; for (const c of q[3]) { Object.assign(c, { item: t.key, n: Math.min(left, q[2]), cap: q[2] }); left -= c.n; } changes.push(`${t.name}: into ${q[3].length} free compartments of bin ${q[1].id}, drawer ${q[0].id}.`); continue; } }
      const k = LANE.findIndex(q => q[1] === laneOf(t)), dl = k >= 0 && pen(t) && drawers.find(d => d.lanes && LANE.findIndex(q => q[1] === d.lane) >= k && groupsOf(d, by).includes(t.group) && d.rows - d.lanes.reduce((a, c) => a + c.n, 0) >= n); if (dl) { dl.lanes.push({ item: t.key, n, cap: n }); let more = dl.lanes.reduce((a, c) => a + c.cap, 0) - dl.rows; for (const c of dl.lanes) { const k = Math.min(more, c.cap - c.n); if (k > 0) { c.cap -= k; more -= k; } } changes.push(`${t.name}: into free lanes of drawer ${dl.id}.`); continue; }
    }
    if (how === 'stand') todo.stand.push([t, want]); else if (how === 'shape') todo.shape.push([t, want]); else if (pen(t) && !(prior && t.how !== 'lanes' && roomNow(t, want))) todo.lanes.push([t, want]); else todo.loose.push([t, want]);
  }
  // lanes: a slim drawer is lower than any other, so three pieces of a group are enough. All of a group in one drawer, in lanes for the thickest, if they fit
  const byGroup = l => { const m = new Map(); for (const q of l) { if (!m.has(q[0].group)) m.set(q[0].group, []); m.get(q[0].group).push(q); } return m; };
  for (const [, G] of byGroup(todo.lanes)) {
    const fit = G.filter(([t]) => laneOf(t) && real(t)[0] + 2 <= D * GU), n = fit.reduce((a, [, k]) => a + k, 0); todo.loose.push(...G.filter(q => !fit.includes(q))); if (!fit.length) continue; if (n < 3 && !fit.some(([t]) => t.how === 'lanes')) { todo.loose.push(...fit); continue; }
    const rowsOf = kind => Math.max(1, Math.floor((W * GU - (kind === 'pencils' && row.thin_drawers ? -6 : 23.6)) / PITCH[kind])), order = LANE.map(q => q[1]), top = order[Math.max(...fit.map(([t]) => order.indexOf(laneOf(t))))], full = prior ? null : lanes(fit, k => k === 'pencils' && !row.thin_drawers ? Math.min(rowsOf(k), 25) : k === 'pencils' ? Math.min(rowsOf(k), { 2: 7, 3: 12, 4: 18, 5: 20 }[W] || 25) : rowsOf(k), order, laneOf), sets = prior ? [[top, fit]] : full.sets; if (full) todo.loose.push(...full.left);
    for (const [kind, L] of sets) { const thin = kind === 'pencils' && row.thin_drawers && n > 12, rows = kind === 'pencils' && !thin ? Math.min(rowsOf(kind), { 2: 7, 3: 12, 4: 18, 5: 20 }[W] || 25) : rowsOf(kind); let left = L.map(([t, k]) => ({ t, k, real: t.n })); while (left.some(q => q.k > 0)) { const d = { id: next++, kind: thin ? 'thin' : 'slim', lane: kind, rows, bins: [], lanes: [] }; let r = rows; for (const q of left) { const k = Math.min(q.k, r); if (k > 0) { d.lanes.push({ item: q.t.key, n: Math.min(k, q.real), cap: k }); q.k -= k; q.real -= Math.min(k, q.real); r -= k; } } if (d.lanes.some(q => q.n) || d.lanes.length && L.some(([t]) => t.full > drawers.flatMap(q => q.lanes || []).filter(c => c.item === t.key).reduce((a, c) => a + c.cap, 0))) drawers.push(d); else break; } }
  }
  const B = { no: [] }, all = [...todo.stand, ...todo.shape, ...todo.loose];
  if (!prior) { const h = pack(byGroup(all), S, about, by); B.no.push(...h.lost); for (const t of h.trays) { const b = t.bins[0], d = make(Math.max(4, ...t.bins.map(q => q.u))); d.bins = t.bins; t.bins.forEach(q => { q.id = nextBin++; }); if (b.kind === 'flat' || b.kind === 'walls') d.bottom = b.kind === 'flat' ? 'flat' : `${b.nx}x${b.ny}`; } }
  else { const known = g => drawers.some(d => d.bins.some(b => live(b) && b.group === g)), G = byGroup(all), names = bins => [...new Set(bins.flatMap(b => b.cells).filter(c => c.item).map(c => by[c.item].name))].join(', '), h = pack([...G].filter(([g]) => !known(g)), S, about, by); B.no.push(...h.lost); const all0 = [...G].filter(([g]) => known(g));
    // groups that are new here are laid out as in a new plan: beside groups they may share a drawer with if there is room, into free drawers, and new ones for the rest
    for (const t of h.trays) {
      const b = t.bins[0], u = Math.max(...t.bins.map(q => q.u)), flat = b.kind === 'flat' || b.kind === 'walls', T = t.bins.flatMap(b => b.cells).filter(c => c.item).map(c => by[c.item]), up = T.some(onTop), kg = load(t, by), ok = d => d.kind === 'bins' && !d.bottom && d.u >= u && !(up && d.old && d.rank < 0.5); t.bins.forEach(q => { q.id = nextBin++; });
      const kin = flat ? null : drawers.filter(d => d.bins.some(live) && ok(d) && load(d, by) + kg <= S.max && d.bins.filter(live).every(q => t.bins.every(b => mayMeet(about, q.group, b.group))) && new Set([...d.bins.filter(live), ...t.bins].map(q => q.group)).size <= 4).sort((a, b) => a.u - b.u).find(d => { const box = { bins: d.bins.filter(live) }, put = []; for (const q of [...t.bins].sort((a, b) => b.w * b.d - a.w * a.d)) { const at = spot(box, { ...q, kind: 'space' }, W, D); if (!at || at.t) return false; const n = { ...q, x: at.x, y: at.y }; box.bins.push(n); put.push(n); } leftover.push(...d.bins.filter(b => !live(b))); d.bins = [...box.bins.filter(b => !put.includes(b)), ...put]; return true; });
      if (kin) { changes.push(`${names(t.bins)}: new bin${t.bins.length > 1 ? 's' : ''} ${t.bins.map(q => q.id).join(', ')}, drawer ${kin.id}.`); continue; }
      const free = flat ? null : drawers.filter(d => ok(d) && !d.bins.some(live)).sort((a, b) => a.u - b.u || a.id - b.id)[0], d = free || make(Math.max(4, u)); leftover.push(...d.bins); d.bins = t.bins; if (d.old) d.label = ''; if (flat) d.bottom = b.kind === 'flat' ? 'flat' : `${b.nx}x${b.ny}`;
      changes.push(`${names(t.bins)}: ${flat ? '' : `new bin${t.bins.length > 1 ? 's' : ''} ${t.bins.map(q => q.id).join(', ')}, `}${d.old ? 'the free' : 'a new'} drawer ${d.id}.`); }
    for (const [g, L] of all0) {
    // as high as the drawer of the group is, if that will do
    const mine = drawers.filter(d => d.kind === 'bins' && !d.bottom && d.bins.some(b => b.group === g)).map(d => d.u), spare = drawers.filter(d => d.kind === 'bins' && !d.bottom && !d.bins.length).map(d => d.u); let done = null; for (const U of [...new Set([...mine.sort((a, b) => b - a), ...spare.sort((a, b) => a - b), ...house(g, L, S, about, by).trays.map(t => Math.max(...t.bins.map(b => b.u))).sort((a, b) => b - a), 20])]) { const A = holders(L.filter(([t]) => way(t) === 'stand'), W, D, U), C = [], no = []; for (const [t, want] of L.filter(([t]) => way(t) === 'shape')) { const q = shaped(t, want, W, D); if (q && q[0].u <= U) C.push(...q); else no.push(t); } const O = open([...L.filter(([t]) => !['stand', 'shape'].includes(way(t))), ...A.no.map(t => L.find(([q]) => q === t))], W, D, about, U); no.push(...O.no); const bins = [...A.bins, ...C, ...O.bins]; if (!done || no.length < done.no.length) done = { bins, no }; if (!no.length) break; }
    B.no.push(...done.no); done.bins.forEach(b => { b.id = nextBin++; }); place(done.bins, drawers, S, by, about, make, leftover); for (const b of done.bins) changes.push(`${[...new Set(b.cells.filter(c => c.item).map(c => by[c.item].name))].join(', ')}: new bin ${b.id}, drawer ${drawers.find(d => d.bins.includes(b)).id}.`);
  } }
  for (const t of B.no) out.push([t.key, `${Math.round(t.size[0])} mm long and ${Math.round(t.size[2])} mm high: too big for a drawer of ${W} x ${D} (${W * GU - 3} x ${D * GU - 3} mm inside)`]);
  return { W, D, drawers, out, wait, by, changes, leftover };
}
// ---------------------------------------------------------------- drawers -> cabinets -> stacks
const adds = (d, S) => d.kind === 'thin' ? S.info.drawers.thin.takes[d.lane].adds_mm : d.kind === 'slim' ? S.info.drawers.slim.adds_mm[S.cov] : 7 * d.u + S.row.ordinary_adds_mm[S.cov];
const across = (about, out) => about.walls_mm ? about.walls_mm.map(w => Math.floor(w[0] / out)) : [about.space_mm ? Math.max(1, Math.floor(about.space_mm[0] / out)) : 12], SET = 36;      // stacks side by side on each wall; so many different cabinets go into one link
const stacksOf = (heights, S, about) => { const sp = about.space_mm, tall = Math.max(...heights), rows = Math.max(1, Math.floor((sp ? sp[2] : 520) / tall)), cols = across(about, S.row.size_mm.width + 1).reduce((a, b) => a + b, 0); return { rows, cols, want: Math.min(cols, Math.max(Math.ceil(heights.length / rows), about.columns || 0)) }; };
// Which drawer goes into which cabinet. C: the cabinets, n stacks, row by row from below. Tries swaps, and one more free drawer if that makes the tops level. What counts:
// - things used often in the upper cabinets, rare ones in the lower; much weight below; what the person wants up high ("at": "top") at the very top
// - each row ends at one height: that needs the same number of ordinary and of slim drawers in each of its cabinets, the rest is steps of 7 mm
function deal(C, n, most, h, weight, upper, use, free, daily) {
  let seed = 7, best = null; const rnd = k => (seed = seed * 16807 % 2147483647) % k, sum = (L, f) => L.reduce((a, d) => a + f(d), 0), kinds = L => ['bins', 'slim', 'thin'].map(k => L.filter(d => d.kind === k).length).join();
  const cost = X => { let c = 0; if (X.some(L => !L.length || sum(L, h) > most || L.some(d => d.kind === 'thin') && L.every(d => d.kind === 'thin') && L.length < 4)) return 1e6; for (let r = 0; n > 1 && r < X.length; r += n) { const R = X.slice(r, r + n), H = R.map(L => sum(L, h)), top = Math.max(...H); if (new Set(R.map(kinds)).size > 1 || top + 1 > most && Math.min(...H) < top - 1) c += 100 + (top - Math.min(...H)) / 7; else c += sum(H, q => (top - q) / 7); }
    X.forEach((L, i) => { const up = i + n < X.length, on = i >= n; for (const d of L) { if (up && upper(d)) c += 1000; if (up && use(d) > 0) c += 5; if (on && use(d) < 0) c += 5; if (on && weight(d) > 2) c += 8; } if (on && sum(L, weight) > sum(X[i - n], weight) + 3) c += 10; if (!on && L.every(d => use(d) > 0)) c += 6; });
    // what is used daily in as few cabinets as can be: they are printed first
    X.map(L => L.reduce((a, d) => a + daily(d), 0)).sort((a, b) => b - a).forEach((v, i) => { c += 12 * i * v; }); return c; };
  const base = cost(C); for (const extra of [null, n > 1 && C.length % n === 0 ? free() : null]) { if (extra === null && best) break; let X = C.map(L => [...L]); if (extra) X.reduce((a, b) => b.length < a.length ? b : a).push(extra); let now = cost(X); if (!extra) best = { C: X, extra, total: now }; for (let t = 0; t < 6000; t++) { const i = rnd(X.length), j = rnd(X.length); if (i === j || !X[i].length) continue; const Y = X.map(L => [...L]), a = Y[i].splice(rnd(Y[i].length), 1)[0]; if (Y[j].length && rnd(3)) Y[i].push(Y[j].splice(rnd(Y[j].length), 1)[0]); Y[j].push(a); const c = cost(Y); if (c <= now || rnd(1000) < 15 && c < 1e6) { X = Y; now = c; } const total = c + (extra ? 12 : 0); if (total < best.total) best = { C: Y, extra, total }; } }
  return best;
}
function build(P, S, about, by) {      // new drawers into new cabinets; cabinets that exist stay
  const old = P.cabinets || [], has = new Set(old.flatMap(c => c.drawers)), fresh = P.drawers.filter(d => !has.has(d.id)); let cabs = [];
  if (fresh.length) {
    const count = o => { const m = new Map(); o.filter(d => d.kind === 'bins').forEach(d => m.set(d.u, (m.get(d.u) || 0) + 1)); return +([...m].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0] || [6])[0]; };
    const spare = about.spare ?? 0; let id = P.drawers.reduce((m, d) => Math.max(m, d.id), 0) + 1; for (let i = 0; i < spare; i++) { const d = { id: id++, kind: 'bins', u: count(fresh), bins: [], spare: true }; fresh.push(d); P.drawers.push(d); }
    S.cov = fresh.some(d => d.kind === 'thin') || about.covered ? 'covered' : 'open'; const most = Math.min(S.row.most_height_mm, S.limit || 1e9) - S.row.fixed_mm[S.cov] - 4, h = d => adds(d, S), total = fresh.reduce((a, d) => a + h(d), 0);
    const upper = d => d.bins.some(b => b.cells.some(c => by[c.item] && onTop(by[c.item]))), weight = d => load(d, by);
    for (let k = Math.max(1, Math.ceil(total / most)); ; k++) {      // as few cabinets as will do, about equally high
      if (k > 240) throw new Oops('These drawers do not fit into cabinets of this size');
      // heavy ones first and into the first cabinets (they come to stand below); what is wanted up high goes into the last one. If that needs a cabinet more than it should, other orders
      const list = [...fresh].sort((a, b) => !!upper(a) - !!upper(b) || h(b) - h(a) || weight(b) - weight(a)); let C, ok, seed = 5; for (let t = 0; t < 500; t++) { ok = true; C = Array.from({ length: k }, () => ({ L: [], h: 0 })); for (const d of list) { const f = C.filter(c => c.h + h(d) <= most), c = upper(d) && f.includes(C[k - 1]) ? C[k - 1] : f.sort((a, b) => a.h - b.h)[t ? (seed = seed * 16807 % 2147483647) % f.length : 0]; if (!c) { ok = false; break; } c.L.push(d); c.h += h(d); } if (ok || k * most < total) break; }
      if (!ok || C.some(c => c.L.length && c.L.every(d => d.kind === 'thin') && c.L.length < 4)) continue; cabs = C.filter(c => c.L.length); break;
    }
    const rank = d => d.kind === 'thin' ? 3 : d.kind === 'slim' ? 2 : upper(d) ? 1 : 0, often = d => d.bins.flatMap(b => b.cells).filter(c => by[c.item]?.use === 'often').length;
    const rare = d => d.bins.length > 0 && contents(d, by).every(t => t.use === 'rarely'), dress = l => l.map(c => ({ drawers: c.L.sort((a, b) => rank(a) - rank(b) || (weight(b) > 2) - (weight(a) > 2) || !!often(a) - !!often(b) || rare(b) - rare(a) || b.u - a.u || often(a) - often(b) || weight(b) - weight(a)), kg: c.L.reduce((a, d) => a + weight(d), 0), high: c.h, upper: c.L.some(upper) })).sort((a, b) => a.upper - b.upper || b.kg - a.kg); cabs = dress(cabs);
    if (!old.length && cabs.length > 1) {
      const free = () => about.spare && ({ id: Math.max(...P.drawers.map(d => d.id)) + 1, kind: 'bins', u: 4, bins: [], spare: true }), n = stacksOf(cabs.map(c => c.high + S.row.fixed_mm.open), S, about).want, use = d => { const T = contents(d, by); return T.some(t => t.use === 'often') ? 1 : !T.length || T.every(t => t.use === 'rarely') ? -1 : 0; }, q = deal(cabs.map(c => c.drawers), n, most, h, weight, upper, use, free, d => contents(d, by).filter(t => t.use === 'often').length); if (q.extra) P.drawers.push(q.extra);
      const row = i => i / n | 0; cabs = q.C.map(L => dress([{ L, h: L.reduce((a, d) => a + h(d), 0) }])[0]); for (let i = 0; n > 1 && i < cabs.length; i++) { const up = Math.round((Math.max(...cabs.filter((_, j) => row(j) === row(i)).map(c => c.high)) - cabs[i].high) / 7), d = cabs[i].drawers.find(x => x.spare); if (d && up > 0 && up <= 4) { d.u += up; cabs[i].high += 7 * up; } } }
  }
  const base = old.length, taken = new Set(old.map(c => c.name)); let nr = 0; const name = () => { do nr++; while (taken.has(`Cabinet ${nr}`)); return `Cabinet ${nr}`; }; P.cabinets = [...old, ...cabs.map(c => ({ name: name(), drawers: c.drawers.map(d => d.id), covered: S.cov === 'covered' }))];
  // stacks: as the space allows, else up to about half a metre high and not wider than needed
  const out = S.row.size_mm.width + 1, high = c => S.row.fixed_mm.open + c.drawers.reduce((a, i) => a + adds(P.drawers.find(d => d.id === i), S), 0), sp = about.space_mm, n = P.cabinets.length, tall = Math.max(...P.cabinets.map(high)), rows = Math.max(1, Math.floor((sp ? sp[2] : 520) / tall)), cols = across(about, out).reduce((a, b) => a + b, 0);
  if (!P.stacks || cabs.length) { const kept = P.stacks || [], free = P.cabinets.slice(base).map(c => c.name), want = Math.max(kept.length, Math.min(cols, Math.max(Math.ceil(n / rows), about.columns || 0))), T = Array.from({ length: want }, (_, i) => [...(kept[i] || [])]); for (const c of free) T.reduce((a, b) => b.length < a.length ? b : a).push(c); P.stacks = T.filter(t => t.length); P.tight = Math.ceil(n / want) > rows; }
  if (cabs.length && P.stacks.length > 1) for (const c of P.cabinets.slice(base)) c.gap = 0.5;      // narrower fronts, so that neighbors do not rub
  return P;
}
const plastic = (P, S) => P.cabinets.reduce((a, c) => a + costOf.frame(P.W, P.D, c.drawers.reduce((s, i) => s + adds(P.drawers.find(d => d.id === i), S), 20)).g, 0) + P.drawers.reduce((a, d) => a + costOf.drawer(P.W, P.D, d.kind === 'bins' ? d.u : 3).g + binsG(d.bins), 0);

// ---------------------------------------------------------------- the plan
export function plan(inv, about, prior) {
  const maxKg = 6, sp = about.space_mm, bed = /^\s*(\d+)\s*x\s*(\d+)/i.exec(about.printer || ''), sizes = p => cabinet(['sizes', '--printer', p, '--weight', 'heavy']); let best = null, printer = about.printer || 'P1S', info = sizes(printer), all = info.sizes;
  const lost = !bed && (info.changed || []).find(q => /not in the list|no printer/i.test(q)); if (lost) throw new Oops(`${lost}\nWrite the bed size into items.json: "printer": "220x220" (mm).`);
  if (bed) {      // Another maker's printer: the page knows only its own list. So take one of the list that is big enough, and only cabinets whose parts lie on the real bed (4 mm free)
    const [A, B] = [+bed[1], +bed[2]], fits = (w, d) => w + 4 <= A && d + 4 <= B || d + 4 <= A && w + 4 <= B, high = w => Math.max(w + 4 <= A ? B - 4 : 0, w + 4 <= B ? A - 4 : 0);
    if ((info.bed_mm.width < A - 5 || info.bed_mm.depth < B - 5) && A <= 256 && B <= 256) { printer = 'P1S'; info = sizes(printer); }
    all = info.sizes.filter(r => fits(r.size_mm.width, r.size_mm.depth_without_handles)).map(r => ({ ...r, most_height_mm: Math.min(r.most_height_mm, high(r.size_mm.width), high(r.size_mm.depth_without_handles)) })); if (!all.length) throw new Oops(`No cabinet fits on a bed of ${A} x ${B} mm.`); info = { ...info, bed_mm: { width: A, depth: B } };
  }
  let last = null, bad = 0; const rows = all.filter(r => prior ? r.width === prior.W && r.depth === prior.D : about.width ? r.width === +about.width && (!about.depth || r.depth === +about.depth) : r.width >= 2 && r.depth >= 2 && (!about.depth || r.depth === +about.depth) && (!sp || r.size_mm.width <= sp[0] && r.size_mm.depth <= sp[1]));
  if (!rows.length) { const list = L => L.length ? L.map(r => `${r.width}x${r.depth}`).join(', ') : 'none', room = sp ? all.filter(r => r.size_mm.width <= sp[0] && r.size_mm.depth <= sp[1]) : all; throw new Oops(`No cabinet of ${about.width || '2 or more'} x ${about.depth || '2 or more'} squares. This printer can make: ${list(all)}.${sp ? ` Of these fit into the space (${sp.slice(0, 2).map(Math.round).join(' x ')} mm): ${list(room)}.` : ''}`); }
  // the big ones first: they leave the least outside, which saves trying many small ones. For hundreds of things only the biggest are tried: they need the least plastic there, and all would take many minutes
  for (const row of [...rows].sort((a, b) => b.width * b.depth - a.width * a.depth).slice(0, inv.length > 600 ? 3 : inv.length > 250 ? 5 : 99)) {
    const never = inv.filter(t => t.how !== 'outside' && t.size.every(v => v != null) && (t.size[0] > Math.hypot(row.width, row.depth) * GU || Math.min(t.size[0], t.size[1]) > Math.max(row.width, row.depth) * GU)).length; if (best && !prior && never * 1.5e6 > best.score || bad > 3) continue; bad++;
    const S = { W: row.width, D: row.depth, row, info, max: maxKg, cov: 'open' }, P = attempt(inv, S, about, prior); if (prior) { P.cabinets = prior.cabinets.map(c => ({ ...c })); P.stacks = prior.stacks.map(s => [...s]); } if (!P.drawers.length) { if (!best) best = { P, S, score: 1e12 }; continue; } if (best && P.out.length * 1.5e6 > best.score) continue;
    const on = info.bed_mm, lies = b => [[b.w, b.d], [b.d, b.w]].some(([w, d]) => w * GU <= on.width - 4 && d * GU <= on.depth - 4); if (P.drawers.some(d => d.bins.some(b => b.kind !== 'space' && !lies(b)))) continue;
    // cabinets as high as they can be, or lower ones so that two or three on top of each other fill the space
    const limits = [...new Set((prior || !sp ? [1] : [1, 2, 3]).map(n => sp ? Math.min(row.most_height_mm, sp[2] / n - 1) : row.most_height_mm))].filter((v, i) => !i || v > 90);
    for (const [i, limit] of limits.entries()) { const P1 = i < limits.length - 1 ? structuredClone(P) : P, S1 = { ...S, limit }; try { build(P1, S1, about, P1.by); } catch (e) { last = e; if (prior || rows.length === 1 && limits.length === 1) throw e; continue; }
      // little plastic, but groups in one piece; things that stay outside and more than the space holds count much
      const G = {}; let split = 0; for (const d of P1.drawers) if (d.kind === 'bins') for (const g of groupsOf(d, P1.by)) if (G[g]) split++; else G[g] = 1; split += 3 * twice(P1.drawers, P1.by) + 2 * Object.values(P1.by).filter(t => pen(t) && t.n > 2 && P1.drawers.some(d => d.bins.some(b => b.cells.some(c => c.item === t.key)))).length;      // a group in two drawers, pens that lie in no lanes: worse than a bit more plastic
      const score = (1000 * plastic(P1, S1) + 2e5 * split) * (1 + 0.04 * Math.abs(row.width - row.depth)) + P1.out.reduce((a, o) => a + ({ often: 3e6, rarely: 1.5e6 })[P1.by[o[0]]?.use] || 2.5e6, 0) + (P1.tight ? 5e6 : 0); if (score < 1.12 * (best?.score ?? score + 1)) bad = 0; if (!best || score < best.score) best = { P: P1, S: S1, score }; }
  }
  if (last && (!best || !best.P.drawers.length)) throw last; if (!best || !best.P.drawers.length) throw new Oops('Nothing to place yet: no thing has all its sizes.');
  const { P, S } = best; P.decide = titles(P.drawers, P.by, about.labels, about); const top = Math.max(...P.drawers.map(d => load(d, P.by))) * 1.2, weight = about.weight || prior?.weight || (top <= 1 ? 'light' : top <= 3 ? 'medium' : top <= 6 ? 'heavy' : 'very heavy');
  const spec = c => ({ width: P.W, depth: P.D, ...(c.covered ? { covered: true } : {}), ...(c.gap ? { front_side_gap: c.gap } : {}), drawers: c.drawers.map(i => { const d = P.drawers.find(q => q.id === i); return { height: d.kind === 'bins' ? d.u : d.kind, label: d.label || '', ...(d.kind === 'bins' ? d.bottom ? { bottom: d.bottom } : {} : { bottom: d.lane }) }; }) });
  const set = { name: about.name || 'My storage', printer, weight, ...(about.cabinet || {}), ...(sp ? { space: sp.map(v => Math.round(v)).join(' x ') + ' mm' } : {}), cabinets: Object.fromEntries(P.cabinets.map(c => [c.name, spec(c)])), stacks: P.stacks };
  // one arrangement for each wall; without walls one for every SET cabinets
  const seats = about.walls_mm ? across(about, S.row.size_mm.width + 1) : [], walls = []; { let L = [...P.stacks]; const parts = (name, space, T) => { const out = [[]]; for (const t of T) { const q = out[out.length - 1]; if (q.length && (q.flat().length + t.length > SET || q.length === 12)) out.push([t]); else q.push(t); } out.forEach((stacks, i) => stacks.length && walls.push({ name: out.length > 1 ? `${name}part ${i + 1}` : name.replace(/, $/, ''), space, stacks })); }; seats.forEach((n, i) => { const T = L.splice(0, i === seats.length - 1 ? L.length : n); if (T.length) parts(`Wall ${i + 1}, `, about.walls_mm[i], T); }); if (L.length) parts(L.flat().length > SET || L.length > 12 ? '' : 'All', sp, L); for (const w of walls) w.name = w.name[0].toUpperCase() + w.name.slice(1); }
  const many = walls.length > 1, checks = walls.map(w => { const s = many ? { ...set, name: `${set.name}, ${w.name}`, space: w.space ? w.space.map(v => Math.round(v)).join(' x ') + ' mm' : undefined, cabinets: Object.fromEntries(P.cabinets.filter(c => w.stacks.flat().includes(c.name)).map(c => [c.name, spec(c)])), stacks: w.stacks } : set, q = cabinet(['check', '-', ...(P.cabinets.length > 1 && !prior ? ['--match'] : [])], JSON.stringify(s)); w.link = q.link; w.size_mm = q.size_mm; return q; });
  const r = many ? { link: checks[0].link, size_mm: checks[0].size_mm, cabinets: checks.flatMap(q => q.cabinets), ...Object.fromEntries(['changed', 'problems', 'warnings', 'notes'].map(k => [k, checks.flatMap((q, i) => (q[k] || []).map(t => `${walls[i].name}: ${t}`))])) } : checks[0]; P.walls = walls.map(({ name, stacks, link, size_mm }) => ({ name, stacks, link, size_mm }));
  // the answer may have other heights or another order: take them over, they are what the link holds
  P.checked = r; for (const c of P.cabinets) { const a = r.cabinets.find(q => q.name === c.name); if (!a) continue; c.link = a.link; c.size_mm = a.size_mm; c.experimental = a.experimental; c.prints = a.prints; const L = c.drawers.map(i => P.drawers.find(d => d.id === i)); if (a.drawers.length !== L.length) continue; const left = [...L]; c.drawers = a.drawers.map(q => { const i = Math.max(0, left.findIndex(d => (d.label || '') === (q.label || '') && (d.kind === 'bins' ? 'ordinary' : d.kind) === q.kind)), d = left.splice(i, 1)[0]; if (q.kind === 'ordinary') { d.u = q.units; d.inside = q.inside_mm.height; } else d.rows = q.lanes || d.rows; d.max_kg = q.max_kg; return d.id; }); }
  P.cabinets.forEach(c => { const s = about.stands_on, v = typeof s === 'string' ? s : s?.[c.name]; if (v) c.stands_on = v; }); P.drawers.forEach(d => { d.kg_full = +load(d, P.by).toFixed(2); });
  for (const t of inv) { let n = t.n; for (const c of P.drawers.flatMap(d => [...d.bins.flatMap(b => b.cells), ...(d.lanes || [])])) if (c.item === t.key) { c.n = Math.min(n, c.cap); n -= c.n; } }      // so far: with room for more. From here on: what is there
  P.drawers.forEach(d => { d.kg = +load(d, P.by).toFixed(2); d.high = +adds(d, S).toFixed(1); }); P.weight = weight; P.set = set;
  P.drawers.forEach(d => { if (d.kind !== 'bins' || !d.bins.length) return; const top = Math.max(...d.bins.flatMap(b => b.cells.filter(c => c.item && P.by[c.item]).map(c => { const t = P.by[c.item]; return way(t) === 'loose' && b.kind !== 'holder' ? b.u * 7 : FLOOR + real(t)[b.kind === 'holder' ? 0 : 2] * (b.kind === 'open' && way(t) !== 'soft' ? Math.max(1, Math.ceil(c.n / Math.max(1, holds({ ...t, n: 1 }, 'lie', { ...room(b.w, b.d, b.nx, b.ny, b.u), z: real(t)[2] })))) : 1); }))); d.above = Math.max(0, Math.round(d.u * 7 + LIP - top)); }); const problems = audit(P, S);
  const { by, tight, ...keep } = P; return { ...keep, link: r.link, size_mm: r.size_mm, problems, notes: [...(bed ? [`The page knows Bambu Lab printers only, so the link says ${info.printer}. The cabinet parts of this plan are small enough for your bed of ${bed[1]} x ${bed[2]} mm. Open the print file in your own slicer, spread the parts over plates again, and use your own printer and filament settings.`] : []), ...(r.changed || []).filter(q => !/knows Bambu Lab printers only/.test(q)), ...scattered(P.by), ...torn(P), ...nearlyEmpty(P.drawers, P.by, P.W * P.D), ...atBottom(P), ...Object.values(P.by).filter(t => t.how === 'lanes' && !P.drawers.some(d => (d.lanes || []).some(c => c.item === t.key)) && !P.wait.some(w => w[0] === t.key)).map(t => `${t.name}: no lanes, ${t.size[0] + 2 > P.D * GU ? `longer than the drawer is deep (${P.D * GU} mm)` : t.size[1] > 18.3 ? 'thicker than 18.3 mm' : 'there are fewer than three'}. A bin or the drawer itself holds them.`), ...r.problems, ...r.warnings, ...r.notes], experimental: [...new Set(P.cabinets.flatMap(c => c.experimental || []))], checked: undefined };
}
// One layer: with the drawer open you see and reach everything. No bin or tray over another, and in one compartment only one kind of thing ("with" makes a family one kind)
export function covered(d, by, where) {
  const bad = [], B = [...d.bins.map(b => ({ n: b.kind === 'space' ? by[b.cells[0]?.item]?.name || 'a thing' : `bin ${b.id}`, r: [b.x * GU, b.y * GU, (b.x + b.w) * GU, (b.y + b.d) * GU], z: b.z }))]; if (d.margin) for (const t of d.trays || []) B.push({ n: `tray ${t.id}`, r: [t.x - d.margin.left, t.y - d.margin.front, t.x + t.w - d.margin.left, t.y + t.d - d.margin.front], z: t.z });
  B.forEach((a, i) => { if (a.z > 0) bad.push(`${a.n} would stand on something in ${where}: one layer only.`); B.slice(0, i).forEach(b => { if (a.r[0] < b.r[2] - 0.05 && b.r[0] < a.r[2] - 0.05 && a.r[1] < b.r[3] - 0.05 && b.r[1] < a.r[3] - 0.05) bad.push(`${b.n} and ${a.n} lie over each other in ${where}: one layer only.`); }); });
  for (const b of d.bins) if (b.kind !== 'holder' && b.cells.length > Math.max(1, b.nx * b.ny)) bad.push(`Different things lie on top of each other in bin ${b.id}, ${where}.`); return bad;
}
// every thing has a place, nothing lies on anything else, everything is under the drawer above
export function audit(P, S) {
  const bad = [], by = P.by; for (const d of P.drawers) { bad.push(...covered(d, by, `drawer ${d.id}`));
    const g = Array.from({ length: P.D }, () => Array(P.W).fill(0)); const kg = Math.max(d.kg, d.kg_full || 0); if (d.max_kg && kg > d.max_kg) bad.push(`Drawer ${d.id} is too heavy: ${kg} kg when full, it holds ${d.max_kg} kg.`);
    for (const b of d.bins) { if (b.u > d.u) bad.push(`Bin ${b.id} is higher than drawer ${d.id}.`); for (let j = 0; j < b.d; j++) for (let i = 0; i < b.w; i++) { if (g[b.y + j]?.[b.x + i] !== 0) bad.push(`Bin ${b.id} does not fit in drawer ${d.id}.`); else g[b.y + j][b.x + i] = 1; }
      for (const c of b.cells) if (c.item && by[c.item]) { if (c.n > c.cap) bad.push(`${by[c.item].name}: bin ${b.id} is too small.`); const h = b.kind === 'holder' ? by[c.item].size[0] : by[c.item].size[2]; if (d.bottom ? h > (d.inside ?? d.u * 7 + 1) + 0.5 : FLOOR + h > d.u * 7 + LIP) bad.push(`${by[c.item].name} is too high for drawer ${d.id}.`); } }
    if (d.lanes && d.lanes.reduce((a, c) => a + c.n, 0) > d.rows) bad.push(`Drawer ${d.id} has only ${d.rows} lanes.`);
  }
  for (const c of P.cabinets) if (c.size_mm && c.size_mm.height > S.row.most_height_mm + 8) bad.push(`${c.name} is ${Math.round(c.size_mm.height)} mm high: too high for this printer.`);
  for (const t of Object.values(by)) { const n = P.drawers.flatMap(d => [...d.bins.flatMap(b => b.cells), ...(d.lanes || [])]).filter(c => c.item === t.key).reduce((a, c) => a + c.cap, 0); if (n < t.n && !P.out.some(o => o[0] === t.key) && !P.wait.some(o => o[0] === t.key)) bad.push(`${t.name}: ${t.n} pieces, but room for only ${n}.`); }
  return [...new Set(bad)];
}
// one line per thing about why it is where it is
export function why(t, P) {
  const has = L => L.some(c => c.item === t.key), d = [...(P.own || []), ...P.drawers].find(q => q.bins.some(b => has(b.cells)) || has(q.lanes || []) || (q.trays || []).some(r => has(r.cells))); if (!d) return '';
  const tray = !d.bins.some(b => has(b.cells)) && (d.trays || []).find(r => has(r.cells)); if (tray) return `in tray ${tray.id}, in the space at the edge.`; const b = d.bins.find(q => q.cells.some(c => c.item === t.key)), cap = d.bins.flatMap(q => q.cells).concat(d.lanes || []).filter(c => c.item === t.key).reduce((a, c) => a + c.cap, 0), more = cap - t.n;
  const how = !b ? 'one lane each, easy to see' : b.kind === 'space' ? t.n > 1 ? 'side by side on the grid, with no bin to print' : 'lies in its own place between the bins, with no bin to print' : b.kind === 'holder' ? 'stand in a holder: easy to count and to pick' : b.kind === 'shape' ? 'a pocket in its own shape: you see at once if it is missing' : way(t) === 'loose' ? 'loose in a bin: small and many' : b.kind === 'open' && t.n > 1 && lying(t) === 'lie' && manner(t, room(b.w, b.d, b.nx, b.ny, b.u)) ? `${manner(t, room(b.w, b.d, b.nx, b.ny, b.u))} in a bin` : t.n > 1 ? `side by side in ${b.kind === 'flat' ? 'the drawer itself' : b.kind === 'walls' ? 'a compartment' : 'a bin'}` : `lies in ${b.kind === 'flat' ? 'the drawer itself' : b.kind === 'walls' ? 'a compartment' : 'a bin'}`; return how + (more > 0 && t.n > 1 ? more > 2 * t.n + 5 ? ', plenty of room for more' : `, room for ${more} more` : '') + '.';
}
