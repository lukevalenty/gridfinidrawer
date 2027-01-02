// The bins in a drawer: where they stand, what fits, and how they go into a link. What a bin can be is in bins.js; the same list is in the model as drawer_things (lib/bins_drawer.scad).
// Nothing here touches the page. Runs in node too.
//   a bin in a drawer: [kind, x, y, w, d, turn, answers, height]   x, y: the front left square; w, d: the squares it covers, turned as it stands; turn: quarter turns to the left;
//   answers: [[name, value], ...], see lib/bins_layout.scad; height: in steps of 7 mm, 0: as low as the things allow
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Bins = node ? require('./bins.js') : root.Bins, L = node ? require('./bins_layout.js') : root.BinsLayout;
const MOST = 24, MANY = 60, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), find = (P, k) => { const i = P.findIndex(x => x[0] === k); return i < 0 ? undefined : P[i][1]; };      // MOST: squares of a drawer of your own; MANY: bins in one drawer
// ---- the answers of each kind. THE ORDER IS PART OF LINKS: only ever add to the end of a list. COMMON never grows: links of version 1 count KEYS from its end. An answer for all kinds goes to the end of each list in KEYS
const COMMON = ['labels', 'strip', 'play', 'light', 'lip', 'front'];
const KEYS = { plain: ['nx', 'ny', 'curve', 'xs', 'ys', 'join', 'ledge', 'pour', 'thread', 'sizes', 'sample', 'rise'], parts: ['nx', 'ny', 'round', 'ledge', 'pour', 'waves', 'sample', 'thread', 'sizes', 'rise', 'deep', 'whole'], lanes: ['items', 'dip', 'lift', 'people', 'longest', 'handle', 'drawer'], tools: ['count', 'handle', 'length', 'shortest', 'shaft', 'way', 'high', 'items', 'outline'], wrenches: ['sizes', 'way', 'longest'],
  knives: ['count', 'handle', 'length', 'blade', 'shortest', 'lean', 'items', 'part', 'hand'], hexkeys: ['sizes', 'arm', 'up', 'sleeve', 'close'], grooves: ['sizes', 'count', 'd', 'length', 'unit'], sizes: ['drive', 'sizes', 'items', 'post', 'deep', 'bar', 'neck'], rounds: ['d', 'high', 'count', 'sides', 'way', 'hold', 'gap', 'room', 'each', 'cap'],
  upright: ['wide', 'high', 'thick', 'count', 'lean', 'hold'], rolls: ['d', 'wide', 'count', 'way', 'core', 'ends', 'narrow', 'thin'], trace: ['shapes', 'fingers'], scissors: ['items'],
  pens: ['count', 'd', 'length', 'head'], drills: ['sizes', 'what', 'longest'] };
for (const l of Object.values(KEYS)) l.push('ink');      // the filament of its words and marks, if not that of all bins
KEYS.upright.push('way', 'same'); KEYS.wrenches.push('make');
for (const l of Object.values(KEYS)) l.push('color');      // the filament of the bin, if not that of all bins
const ORDER = ['plain', 'parts', 'lanes', 'tools', 'wrenches', 'knives', 'hexkeys', 'grooves', 'sizes', 'rounds', 'upright', 'rolls', 'trace', 'scissors', 'pens', 'drills'];
const WAYS = ['round', 'edge', 'flat', 'stand', 'lie', 'auto', 'rect', 'profile', 'at', 'poly'];
const SIGNS = ['', 'spoon', 'fork', 'knife', 'scissors', 'wrench', 'screwdriver', 'hexkey', 'drill', 'socket', 'battery', 'jar', 'pen', 'card', 'tape', 'screw', 'nut', 'cable', 'brush', 'star', 'heart'];      // (the model's symbols, lib/bins_symbols.scad: only ever add at the end)
const keysOf = kind => [...COMMON, ...KEYS[kind]];
// ---- only what the model can take, whatever it is given: null, or the bin
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), round3 = v => Math.round(v * 1000) / 1000;
const words = t => String(t).normalize('NFC').replace(/[^\u0020-\u007e\u00a1-\u024f\u0370-\u03ff\u0400-\u04ff\u2010-\u2026\u20ac]/g, '').slice(0, 60);
function tidy(v, depth = 0) {
  if (typeof v === 'number') return Number.isFinite(v) ? clamp(round3(v), 0, 1000) : undefined;
  if (typeof v === 'string') return words(v);
  if (Array.isArray(v) && depth < 4 && v.length <= 60) { const o = v.map(x => tidy(x, depth + 1)); return o.includes(undefined) ? undefined : o; }
  return undefined;
}
const LISTS = { part: 2, items: 24, sizes: 40, shapes: 30, labels: 64, xs: 12, ys: 12, join: 64 }, LONG = { lanes: 6, scissors: 6, wrenches: 7, sizes: 3, drills: 3 };
const limits = {}; for (const [kind, K] of Object.entries(Bins.KINDS)) { limits[kind] = {}; for (const q of K.ask) if (q) limits[kind][q[0]] = typeof q[3] === 'object' ? Object.keys(q[3]) : [q[3], q[4]]; }
delete limits.tools.shaft;      // (it had none before it was asked for: links that say more open as they did)
function answers(kind, P) {
  if (!Array.isArray(P)) return null;
  const o = [];
  for (const k of keysOf(kind)) {
    const q = P.find(x => Array.isArray(x) && x[0] === k); if (!q) continue;
    let v = tidy(q[1]), m = limits[kind][k]; if (v === undefined) return null;
    if (k in LISTS) { if (!Array.isArray(v) || v.length > LISTS[k]) return null; }
    else if (k === 'ink' || k === 'color') { if (typeof v !== 'string') return null; if (!v) continue; }
    else if (k === 'front' || k === 'unit') { if (typeof v !== 'string') return null; }
    else if (m && typeof m[0] === 'string') { if (!m.includes(String(v))) return null; }
    else if (typeof v !== 'number') { if (!(k === 'way' && WAYS.includes(v))) return null; }
    else if (m) v = clamp(v, m[0], m[1]);
    if (k === 'labels' && !v.every(x => typeof x === 'string')) return null;
    if (k === 'part' && !(v.length === 0 || v.length === 2 && v.every(n => Number.isInteger(n) && n >= 0 && n <= MOST) && v[1] < v[0])) return null;
    if (k === 'items' && !v.every(x => Array.isArray(x) && typeof x[0] === 'string' && x.slice(1).every(n => typeof n === 'number') && (kind === 'lanes' || kind === 'scissors' ? x.length === 6 && x[1] >= 1 && x[2] >= 10 && x[3] >= 3 && x[4] >= 1 : kind === 'tools' ? x.length === 4 && x[1] >= 40 && x[2] >= 4 : kind === 'knives' ? x.length === 5 && x[1] >= 60 && x[2] >= 10 && x[3] >= 5 && x[4] >= 4 : x.length >= 3 && x[1] >= 1 && x[2] >= 1))) return null;
    if (k === 'sizes' && !v.every(x => typeof x === 'number' ? x >= 0.5 && x <= 60 : Array.isArray(x) && (kind === 'wrenches' ? x.length === 7 : kind === 'drills' ? (x.length === 3 || x.length === 4) && x[1] >= 0.5 && x[1] <= 60 && x[2] >= 20 && x[2] <= 320 && !(x[3] < 0.5) && !(x[3] > 60) : kind === 'hexkeys' && (x.length === 2 || x.length === 4)) && typeof x[0] === 'string' && x.slice(1).every(n => typeof n === 'number' && n > 0))) return null;
    if (k === 'shapes' && !v.every(shape)) return null;
    o.push([k, v]);
  }
  for (const [k, n] of [['items', 'lanes'], ['shapes', 'trace'], ['items', 'scissors']]) if (kind === n) { const v = find(o, k); if (v && !v.length) return null; }
  return o;
}
const num = (l, a, b) => l.slice(a, b).every(n => typeof n === 'number' && n > 0), text = v => v === undefined || typeof v === 'string';
const shape = q => Array.isArray(q) && (q[0] === 'rect' ? q.length >= 4 && num(q, 1, 4) && text(q[4]) : q[0] === 'round' ? q.length >= 3 && num(q, 1, 3) && text(q[3]) : q[0] === 'profile' ? Array.isArray(q[1]) && q[1].length > 1 && q[1].every(p => Array.isArray(p) && (p.length === 2 || p.length === 3 && p[2] >= 0 && p[2] <= 320) && p.every(n => typeof n === 'number')) && q[2] > 0 && text(q[3])
  : q[0] === 'at' ? q.length === 5 && q.slice(1, 4).every(n => typeof n === 'number') && q[4][0] !== 'at' && shape(q[4]) : false);
function bin(q) {
  if (!Array.isArray(q) || !Object.prototype.hasOwnProperty.call(KEYS, q[0])) return null;
  const n = q.slice(1, 6).map(v => Math.round(v)), u = Math.round(q[7] || 0), P = answers(q[0], q[6] || []); if (!P || n.some(v => !Number.isFinite(v)) || n[2] < 1 || n[3] < 1) return null;
  return [q[0], clamp(n[0], 0, MOST - 1), clamp(n[1], 0, MOST - 1), Math.min(MOST, n[2]), Math.min(MOST, n[3]), ((n[4] % 4) + 4) % 4, P, clamp(u, 0, 40)];
}
const clean = l => Array.isArray(l) ? l.slice(0, MANY).map(bin).filter(Boolean) : [];
// the lists of all drawers; empty ones at the end go
const cleanAll = (v, most) => { const o = (Array.isArray(v) ? v : []).slice(0, most).map(clean); while (o.length && !o[o.length - 1].length) o.pop(); return o; };

// ---- places. W, D: squares of the drawer
const hits = (a, b) => a[1] < b[1] + b[3] && b[1] < a[1] + a[3] && a[2] < b[2] + b[4] && b[2] < a[2] + a[4], inside = (q, W, D) => q[1] >= 0 && q[2] >= 0 && q[1] + q[3] <= W && q[2] + q[4] <= D;
const free = (q, l, W, D) => inside(q, W, D) && !l.some(o => o !== q && hits(o, q));
const at = (q, x, y) => { const o = q.slice(); o[1] = x; o[2] = y; return o; };
// one quarter turn to the left; its middle stays as well as it can
function turned(q, W, D) { const o = q.slice(); [o[3], o[4]] = [q[4], q[3]]; o[5] = (q[5] + 1) % 4; o[1] = clamp(q[1], 0, Math.max(0, W - o[3])); o[2] = clamp(q[2], 0, Math.max(0, D - o[4])); return o; }
// a free place, as it stands, else turned. near: the square somebody chose. It goes over that one, else as close to it as it can; without one, the first from the front left. null: no room
function spot(q, l, W, D, near) {
  for (const o of [q, turned(turned(turned(q, 99, 99), 99, 99), 99, 99)]) {
    let best = null, least = Infinity;
    for (let y = 0; y + o[4] <= D; y++) for (let x = 0; x + o[3] <= W; x++) {
      const p = at(o, x, y); if (!free(p, l, W, D)) continue; if (!near) return p;
      const [X, Y] = near, off = Math.max(x - X, 0, X - x - o[3] + 1) + Math.max(y - Y, 0, Y - y - o[4] + 1), far = off * 100 + Math.abs(x - X) + Math.abs(y - Y); if (far < least) { least = far; best = p; }
    }
    if (best) return best;
  }
  return null;
}
// a list for a drawer of this size: what stands outside or on another one goes to a free place. { list, moved, gone: the ones without room }
function settle(l, W, D) {
  const list = [], gone = []; let moved = 0;
  for (const q of l) { if (free(q, list, W, D)) { list.push(q); continue; } const s = spot(q, list, W, D); if (s) { list.push(s); moved++; } else gone.push(q); }
  return { list, moved, gone };
}
// puts one at x, y; bins in its way go to other free places. null: not possible
function put(l, i, x, y, W, D) {
  const q = at(l[i], clamp(x, 0, W - l[i][3]), clamp(y, 0, D - l[i][4])); if (!inside(q, W, D)) return null;
  const out = l.slice(), kept = [q]; out[i] = q; l.forEach((o, k) => { if (k !== i && !hits(o, q)) kept.push(o); });
  for (let k = 0; k < l.length; k++) if (k !== i && hits(l[k], q)) { const s = spot(l[k], kept, W, D, [l[i][1], l[i][2]]); if (!s) return null; kept.push(s); out[k] = s; }
  return out;
}
// plain bins for the squares that are left: as few as possible, none bigger than 3 x 2 or 2 x 3
function fill(l, W, D, u, most = [3, 3]) {
  const out = l.slice();
  for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
    let best = null; for (let w = 1; w <= most[0]; w++) for (let d = 1; d <= most[1]; d++) if (w * d <= 6) { const q = ['plain', x, y, w, d, 0, [], u]; if (free(q, out, W, D) && (!best || w * d > best[3] * best[4])) best = q; }
    if (best) out.push(best);
  }
  return out;
}
// how high plain bins for the rest are in a drawer that was measured. 0: as they are by themselves
const fillHigh = dr => dr.room < 1e3 ? clamp(Math.floor(dr.room / 7), 2, 6) : 0;
const squares = l => l.reduce((a, q) => a + q[3] * q[4], 0);

// ---- what a bin is like. A bin on its own (bins.js) from one in a drawer. o: { fixed, style }
const own = (q, o = {}) => ({ kind: q[0], P: Object.fromEntries(q[6].filter(x => x[0] !== 'lip')), w: q[5] % 2 ? q[4] : q[3], d: q[5] % 2 ? q[3] : q[4], u: q[7], lip: false, words: o.style || 'raised', front: find(q[6], 'front') || '' });
// the set these answers are, or null; and its name
const setOf = q => { const K = Bins.KINDS[q[0]], no = x => COMMON.includes(x[0]) || x[0] === 'ink' || x[0] === 'color' || ['rounds', 'rolls'].includes(q[0]) && x[0] === 'way';      // (batteries that lie in a low drawer are the same set)
  for (const [n, s] of Object.entries(K.sets)) { const b = answers(q[0], Bins.pairs(s)); if (same(b.filter(x => !no(x)), q[6].filter(x => !no(x)))) return n; } return ''; };
const said = q => { const l = (find(q[6], 'labels') || []).map(t => t.replace(/^[a-z]+\|/, '').trim()).filter(Boolean); return l.length === 1 ? l[0] : ''; };
const title = q => { const K = Bins.KINDS[q[0]], n = setOf(q); return said(q) || (!n || ['plain', 'parts', 'trace'].includes(q[0]) ? K.name : /^[\d.]/.test(n) ? `${K.name} ${n}` : n); };
// names of bins of which some are called the same: where their heights differ, the height goes with the name, in whole mm. sep: what stands between
const highOf = q => Math.round(Bins.look(own(q)).high), told = (names, Q, sep = ', ') => names.map((n, i) => { const H = names.map((m, j) => m === n ? highOf(Q[j]) : 0).filter(Boolean); return new Set(H).size > 1 ? `${n}${sep}${highOf(Q[i])} mm high` : n; });
// a design's drawer as bins see it: { W, D squares; fixed; u: its height; room: from the bins' underside to the highest a thing may reach; block: how high a fixed holder can be }
// (block: lib/bins_drawer.scad: bn_side_h(), the least of all ways a drawer is made)
// a drawer of your own: AIR stays free above the bins. The space beside the squares in mm, { left, right, front, back }: under LANE it is shared by both sides, else it is all on one. null: not measured, or it does not go with the squares
const AIR = 2, LANE = 20, SQ = 42;
const squaresIn = mm => clamp(Math.floor(mm / SQ + 1e-6), 1, MOST);
function edges(get) {
  const w = get('own_drawer_inside_width'), d = get('own_drawer_inside_depth'), W = get('own_drawer_width'), D = get('own_drawer_depth'), [x, y] = String(get('own_drawer_spare') || 'right front').split(' '); if (!(w >= SQ * W && d >= SQ * D)) return null;
  const share = (r, first) => { r = round3(r); return r < LANE ? [r / 2, r / 2] : first ? [r, 0] : [0, r]; }, [left, right] = share(w - SQ * W, x === 'left'), [front, back] = share(d - SQ * D, y !== 'back'); return { left, right, front, back };
}
const binUnits = d => d.u - (d.cover ? 1 : 0);      // (a sliding cover takes one unit)
function drawer(get, k, d) {
  if (get('only_bins')) { const h = get('own_drawer_inside_height'); return { W: get('own_drawer_width'), D: get('own_drawer_depth'), fixed: false, u: 0, room: h > 0 ? Math.max(0, h - AIR) : 1e3, block: 1e3, edge: edges(get) }; }
  const lip = get('bin_stacking_lip') ? 4.4 : 0; return { W: get('grid_width'), D: get('grid_depth'), fixed: d.bottom === 'things', u: binUnits(d) || d.low || 0, room: 7 * (binUnits(d) || d.low || 0) + lip, block: 7 * binUnits(d) + 0.8 + (get('covered_drawers') ? 3.6 : 0) + lip - 4.4 };
}
// everything about one: { high, top, wrong: [{ what, need, have }], plan }. In a drawer (dr) also whether it is too high for it
function look(q, dr, style) {
  const b = own(q, { fixed: dr && dr.fixed, style });
  if (!dr || !dr.fixed) { const r = Bins.look(b); if (dr && q[0] === 'knives') r.wrong = r.wrong.filter(x => x.what !== 'high'); if (dr && Math.max(r.high, r.top) > dr.room + 0.05) r.wrong = [...r.wrong.filter(x => x.what !== 'high'), { what: 'high', need: Math.max(r.high, r.top), have: dr.room }]; return r; }
  const t = q[5], room = [[q[1] === 0, 1.5], [q[2] === 0, 1.5], [q[1] + q[3] >= dr.W, 1.5], [q[2] + q[4] >= dr.D, 1.5]].map(([on, e]) => on ? e : 0), r = [0, 1, 2, 3].map(i => room[(i + t) % 4]);
  const p = L.plan(q[0], L.answers(q[0], q[6], style === 'click' ? 'raised' : style || 'raised', false), L.room(b.w, b.d, r), dr.block), top = Math.max(p[0], p[5]), w = Bins.wrong(p).filter(x => x.what !== 'high'), most = dr.room + 0.4;
  return { high: p[0], top, plan: p, wrong: top > most + 0.05 ? [...w, { what: 'high', need: top, have: most }] : w };
}
// the fewest squares for these answers, turned as the bin stands: [w, d], or null
const known = new Map();
// rolls and round things stand or lie by the height there is, knives lean over: so they need more squares in a low drawer
const tall = (q, dr) => !['rolls', 'rounds', 'knives', 'upright'].includes(q[0]) ? 200 : dr && dr.fixed ? dr.block : q[7] > 0 ? L.high(q[0], [], q[7]) : 200;
const least = (q, dr, style = 'raised') => { const key = JSON.stringify([q[0], q[5] % 2, q[6], !!(dr && dr.fixed), style, tall(q, dr), ['rolls', 'sizes'].includes(q[0]) && dr ? [dr.W, dr.D] : 0]); if (known.has(key)) return known.get(key); const v = fewest(q, dr, style); if (known.size > 2000) known.clear(); known.set(key, v); return v; };
const goesOn = (m, dr) => !dr || !dr.W || m[0] <= dr.W && m[1] <= dr.D;
const pegs = q => q[0] === 'sizes' && find(q[6], 'post') > 0;      // sockets on pegs or posts
// (sockets on pegs: one row if the drawer is wide enough. Rolls: other squares, if the fewest are too long for this drawer)
const fewest = (q, dr, style) => { const s = dr && dr.W ? (q[5] % 2 ? [dr.D, dr.W] : [dr.W, dr.D]).map(n => Math.min(n, MOST)) : null; if (pegs(q)) return fewestOf(q, dr, style, s); const m = fewestOf(q, dr, style, [MOST, MOST]); return q[0] !== 'rolls' || !m || goesOn(m, dr) ? m : fewestOf(q, dr, style, s) || m; };
const fewestOf = (q, dr, style, most) => { const m = Bins.least(q[0], Object.fromEntries(q[6]), tall(q, dr), most, dr && dr.fixed && style === 'click' ? 'raised' : style, false, !(dr && dr.fixed)); return m && (q[5] % 2 ? [m[1], m[0]] : m); };

// Round things in this drawer: do they stand or lie, on how many squares, and is there something to ask first? Bins.choose() says it. null: another kind, or nobody has said how high the drawer is
const kept = new Map();
function standing(q, dr, style) {
  if (q[0] !== 'rounds' || !dr || !(dr.room < 1e3)) return null; const free = dr.fixed ? Math.min(dr.block, dr.room - 3.6) : dr.room - 4 - Bins.FLOOR, key = JSON.stringify([q[6], free, style]); if (kept.has(key)) return kept.get(key);
  const v = Bins.choose('rounds', Object.fromEntries(q[6]), free, { words: dr.fixed && style === 'click' ? 'raised' : style, most: [MOST, MOST] }); if (kept.size > 200) kept.clear(); kept.set(key, v); return v;
}
// "Standing if there is room" for this drawer: where the model by itself would do something else (it does not know the drawer around a loose bin), the bin gets the answer that is right here.
// Things that lie down in a very low drawer also get its height: then they are pressed less far, and lie lower
function fitted(q, dr, style) {
  if (q[0] === 'rolls') {      // (too high standing: made for a drawer of this height they lie side by side, if that is low enough and there are squares enough)
    if (!dr || dr.fixed || !(dr.room < 1e3) || q[7]) return q; const at = u => { const o = q.slice(); o[7] = u; const m = least(o, dr, style); return m && goesOn(m, dr) && !look([...o.slice(0, 3), ...m, ...o.slice(5)], dr, style).wrong.length ? o : null; };
    return at(0) || at(Math.max(1, Math.floor((dr.room - Bins.LIP) / Bins.UNIT + 0.01))) || q;
  }
  if (q[0] === 'knives' && dr && !dr.fixed && dr.room < 1e3 && !q[7]) {      // (too high upright: it gets the drawer's height, and the model leans them over)
const fits = o => Bins.look(own(o, { style })).top <= dr.room + 0.05; if (fits(q)) return q;
    for (const u of [Math.ceil(dr.room / Bins.UNIT - 1e-6), Math.floor(dr.room / Bins.UNIT + 1e-6)]) { const o = q.slice(); o[7] = u; const m = u > 0 && least(o, dr, style); if (m && fits([...o.slice(0, 3), ...m, ...o.slice(5)])) return o; }
    return q;
  }
  if (q[0] === 'upright') {      // (the drawer's height decides whether packs stand or lie: the highest one that they fit under)
    if (find(q[6], 'way') !== 'auto' || !dr || dr.fixed || !(dr.room < 1e3) || q[7]) return q;
    for (const u of new Set([Math.ceil(dr.room / Bins.UNIT - 1e-6), Math.floor(dr.room / Bins.UNIT + 1e-6), Math.floor((dr.room - 4) / Bins.UNIT + 1e-6)])) { const o = q.slice(); o[7] = u; const m = u > 0 && least(o, dr, style); if (m && goesOn(m, dr) && !look([...o.slice(0, 3), ...m, ...o.slice(5)], dr, style).wrong.length) return o; }
    return q;
  }
  const way = q[0] === 'rounds' && find(q[6], 'way'); if (way !== 'auto' && way !== 'lie') return q; const c = standing(q, dr, style); if (!c || !c.squares || c.ask === 'high') return q; let o = q;
  if (way === 'auto' && L.round_way(q[6], dr.fixed ? dr.block : q[7] > 0 ? q[7] * Bins.UNIT - Bins.FLOOR : 200) !== c.way) { o = q.slice(); o[6] = q[6].map(x => x[0] === 'way' ? ['way', c.way] : x); }
  if (c.way === 'lie' && !dr.fixed && !q[7]) { const t = Bins.look(own(o, { style })); if (Math.max(t.high, t.top) > dr.room + 0.05) { o = o.slice(); o[7] = Math.floor((dr.room - 4) / Bins.UNIT + 1e-6); } }
  return o;
}

// the click-in labels of a loose bin, as in the model: [[middle, lower edge, width, text], ...]
function spots(q) { const b = own(q), P = L.answers(q[0], q[6], 'click', b.lip); if (!L.clicks(q[0], 'click', b.lip)) return []; const p = L.plan(q[0], P, L.room(b.w, b.d), L.high(q[0], P, b.u || 0)); return p[0] >= 9 ? L.spots(q[0], p, b.w, b.d).filter(s => s[2] > 0) : []; }
// is there any word on it (texts of its plan, sizes too, or on its front)?
// whether anything on it is in the second color: words, or marks (bn_signs in lib/bins.scad)
const worded = (q, fixed) => { const p = look(q, null, 'color').plan; if (!fixed && own(q).front.trim() && L.front_room(p)) return true; return p[3].some(t => String(t[5]).trim()) || !!(p[9] || []).length || p[2].some(a => a[0] === 'shadow' || a[0] === 'mark' || a[0] === 'edge' || a[0] === 'picture') || p[1].some(c => /^(lie|pegs|nuts|press)$/.test(c[0])); };
// ---- for printing: equal loose bins, however they stand. Ls: [[drawer, its bins]] => [{ q, first: [drawer, number], n, per: { drawer: how many } }]
function groups(Ls) {
  const m = new Map();
  for (const [k, l] of Ls) l.forEach((q, i) => { const b = own(q), x = JSON.stringify([q[0], b.w, b.d, q[6], q[7]]), g = m.get(x); if (g) { g.n++; g.per[k] = (g.per[k] || 0) + 1; } else m.set(x, { q, w: b.w, d: b.d, first: [k, i], n: 1, per: { [k]: 1 } }); });
  return [...m.values()];
}

// ---- in a link (sharecode.js): w its writer, r its reader. NEVER CHANGE THESE; a new way gets a new kind of value. From the general to the particular: the kind, one of its ready sets
// as they were on 2026-12-26 (SAID, frozen), then only the answers that are different; a bin like the one before it, and one right beside it, take almost nothing.
const COLS = 16, whole = v => Number.isInteger(v) && v >= 0;
// What links call the ready sets. FROZEN, also for linkrefs.js: never change or reorder one, only add at the end of a list. The sets people pick from (Bins.KINDS) are free to change:
// a set that is not here any more as it is now takes a few signs more, and links that are out keep the sizes they were made with.
const SAID = {
  plain: [[["nx",1],["ny",1]],[["nx",2],["ny",1]],[["nx",2],["ny",2]],[["nx",3],["ny",2]]],
  parts: [[["nx",2],["ny",2]],[["nx",3],["ny",2]],[["nx",1],["ny",1]]],
  lanes: [[["items",[["knife|Knives",6,230,22,10,4],["fork|Forks",6,205,28,18,5],["spoon|Spoons",6,210,45,22,5]]]],[["items",[["knife|Knives",6,230,22,10,4],["fork|Forks",6,205,28,18,5],["spoon|Spoons",6,210,45,22,5],["Tea",6,150,33,18,5],["Cake",6,152,24,16,4]]]],[["items",[["Spatulas",2,310,60,25,10],["Tongs",1,275,40,32,0],["Peelers",2,185,32,25,12]]]],[["items",[["scissors|Big",1,220,95,17,0],["Small",2,155,58,11,10]]]]],
  tools: [[["count",5],["handle",34],["length",220],["shortest",180]],[["count",6],["handle",10],["length",140],["shortest",120],["shaft",4]],[["count",4],["handle",21],["length",200],["shortest",160],["way","edge"],["high",55]]],
  wrenches: [[["sizes",[19,17,15,14,13,12,11,10,9,8]]],[["sizes",[17,14,13,12,10,8]]],[["sizes",[["3/4",230,42,27.5,11.5,16,7],["11/16",210,40,26,11.5,15,6.5],["5/8",182,35,23,10,14,6],["9/16",167,29,20,8.5,12,5.5],["1/2",160,26,19,8.5,11,5.5],["7/16",135,24.5,17,8,10,5],["3/8",125,22,15,7,9,4.5],["1/4",105,16,10,6,7,3.5]]]],[["sizes",[["10\"",258,72,30,16,26,12],["8\"",208,59,25,13.5,22,10],["6\"",158,47,20,12,18,9]]],["way","flat"]]],
  knives: [[["count",4],["handle",21],["length",310],["blade",50],["shortest",190]],[["count",5],["handle",13],["length",220],["blade",25],["shortest",185]],[["count",6],["handle",14],["length",245],["blade",27],["shortest",225]]],
  hexkeys: [[["sizes",[8,6,5,4,3,2.5,2,1.5]]],[["sizes",[10,8,6,5,4,3,2.5,2,1.5]]],[["sizes",[6,5,4,3,2.5,2]]]],
  grooves: [[["sizes",[10,9,8,7,6,5,4,3,2,1]]],[["sizes",[8,7,6,5,4,3,2]]],[["sizes",[]],["count",8],["d",11],["length",150]],[["sizes",[]],["count",8],["d",18.5],["length",142]],[["sizes",[]],["count",8],["d",9],["length",200]]],
  sizes: [[["drive",0.25],["sizes",[4,5,5.5,6,7,8,9,10,11,12,13]]],[["drive",0.375],["sizes",[8,10,11,12,13,14,15,16,17,18,19]]],[["drive",0.5],["sizes",[10,12,13,14,15,17,19,21,22,24]]]],
  rounds: [[["labels",["battery|AA"]],["d",14.5],["high",50.5],["count",12],["sides",0]],[["labels",["battery|AAA"]],["d",10.5],["high",44.5],["count",12],["sides",0]],[["labels",["screwdriver|Bits"]],["d",6.6],["high",25],["count",20],["sides",6],["gap",4]],[["labels",["jar|Spices"]],["d",45],["high",114],["count",3],["sides",0],["way","lie"]],[["d",34],["high",105],["count",6],["sides",0]],[["d",30],["high",82],["count",6],["sides",0]],[["d",25],["high",83],["count",6],["sides",0]],[["d",21.5],["high",76],["count",8],["sides",0]],[["d",20],["high",56],["count",9],["sides",0]],[["d",27],["high",95],["count",4],["sides",0]]],
  upright: [[["wide",66],["high",91],["thick",20],["count",4]],[["wide",86],["high",54],["thick",8],["count",4]],[["labels",["SD"]],["wide",24],["high",32],["thick",2.1],["count",10]],[["labels",["CR2032"]],["wide",20],["high",20],["thick",3.2],["count",10]],[["wide",73],["high",85],["thick",25],["count",4]],[["wide",76],["high",76],["thick",20],["count",4]]],
  rolls: [[["d",53],["wide",19],["count",3]],[["d",42],["wide",15],["count",8]],[["d",70],["wide",19],["count",4]]],
  trace: [[["shapes",[["rect",60,40,12],["round",30,10]]]],[["shapes",[["profile",[[0,30],[80,30],[100,12],[170,12]],14]]]]],
};
const setsOf = kind => SAID[kind] || [];
function putV(w, v, base) {
  if (base !== undefined && same(v, base)) return w.put(0, 8);
  if (whole(v)) { w.put(1, 8); return w.num(v, 32); }
  if (typeof v === 'number') { w.put(2, 8); return w.num(Math.round(v * 1000), 128); }
  if (typeof v === 'string') { const i = WAYS.indexOf(v); if (i >= 0) { w.put(3, 8); return w.num(i, 16); } const m = /^([a-z]+)\|(.*)$/.exec(v), s = m ? SIGNS.indexOf(m[1]) : 0; w.put(4, 8); w.num(s > 0 ? s : 0, 32); return w.text(s > 0 ? m[2] : v); }
  w.put(5, 8); w.num(v.length, 16); v.forEach((x, i) => putV(w, x, Array.isArray(base) ? base[i] : undefined));
}
function getV(r, base) {
  const t = r.get(8); if (t === 0) { if (base === undefined) throw new Error('damaged'); return base; }
  if (t === 1) return r.num(32); if (t === 2) return round3(r.num(128) / 1000); if (t === 3) { const v = WAYS[r.num(16)]; if (v === undefined) throw new Error('newer'); return v; }
  if (t === 4) { const s = SIGNS[r.num(32)]; if (s === undefined) throw new Error('newer'); const x = r.text(); return s ? `${s}|${x}` : x; }
  if (t === 5) return Array.from({ length: r.count(16, 64) }, (_, i) => getV(r, Array.isArray(base) ? base[i] : undefined));
  throw new Error('newer');
}
// how far answers are from a set: the least wins
const far = (P, S) => { let n = 0; for (const [k, v] of P) { const b = find(S, k); if (!same(b, v)) n += b === undefined ? 2 : 1; } for (const [k] of S) if (find(P, k) === undefined) n += 2; return n; };
function putThings(w, v) {
  w.num(v.length, 8);
  for (const l of v) {
    w.num(l.length, 8); let was = null;
    for (const q of l) {
      const like = was && same([q[0], q.slice(3)], [was[0], was.slice(3)]); if (was) w.put(like ? 1 : 0, 2);
      if (!like) {
        const [kind, , , W, D, turn, P, u] = q, S = setsOf(kind); let s = -1, n = P.length * 2; S.forEach((x, i) => { const f = far(P, x); if (f < n) { n = f; s = i; } });
        const base = s < 0 ? [] : S[s], K = keysOf(kind), diff = [...P.filter(([k, x]) => !same(find(base, k), x)), ...base.filter(([k]) => find(P, k) === undefined).map(([k]) => [k])];
        w.num(ORDER.indexOf(kind), COLS); w.num(s + 1, 16); w.num(diff.length, 4);
        for (const x of diff) { w.num(K.indexOf(x[0]), COLS); w.put(x.length === 1 ? 1 : 0, 2); if (x.length > 1) putV(w, x[1], find(base, x[0])); }
        w.num(W - 1, 8); w.num(D - 1, 8); w.put(turn, 4); w.num(u, COLS);
      }
      const b = was || [0, 0, 0, 0, 0], way = q[1] === b[1] + b[3] && q[2] === b[2] ? 1 : q[1] === b[1] && q[2] === b[2] + b[4] ? 2 : 0; w.put(way, 3); if (!way) { w.num(q[1], 8); w.num(q[2], 8); } was = q;
    }
  }
}
const getThings = r => Array.from({ length: r.count(8, 30) }, () => {
  let was = null;
  return Array.from({ length: r.count(8, MANY) }, () => {
    const like = was && r.get(2); let q;
    if (like) q = was.slice(); else {
      const kind = ORDER[r.num(COLS)]; if (!kind) throw new Error('newer');
      const s = r.num(16), S = setsOf(kind); if (s > S.length) throw new Error('newer');
      const base = s ? S[s - 1] : [], K = keysOf(kind), m = new Map(base);
      for (let n = r.count(4, 30); n > 0; n--) { const k = K[r.num(COLS)]; if (!k) throw new Error('newer'); if (r.get(2)) m.delete(k); else m.set(k, getV(r, find(base, k))); }
      const W = r.num(8) + 1, D = r.num(8) + 1, turn = r.get(4), u = r.num(COLS); q = [kind, 0, 0, W, D, turn, K.filter(k => m.has(k)).map(k => [k, m.get(k)]), u];
    }
    const b = was || [0, 0, 0, 0, 0], way = r.get(3); q[1] = way === 1 ? b[1] + b[3] : way === 2 ? b[1] : r.num(8); q[2] = way === 1 ? b[2] : way === 2 ? b[2] + b[4] : r.num(8);
    return was = q;
  });
});
const fitsThings = v => Array.isArray(v) && v.length < 30 && v.every(l => Array.isArray(l) && l.length <= MANY && l.every(q => q && same(bin(q), q)));

const api = { squaresIn, fillHigh, AIR, MOST, MANY, ORDER, KEYS, COMMON, SIGNS, find, answers, bin, clean, cleanAll, free, hits, inside, at, turned, spot, settle, put, fill, squares, own, setOf, said, title, highOf, told, setsOf, drawer, look, goesOn, least, standing, fitted, groups, spots, worded, pegs, putThings, getThings, fitsThings };
if (node) module.exports = api; else root.Things = api;
})(typeof self !== 'undefined' ? self : this);
