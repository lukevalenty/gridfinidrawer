// Drawers that are there already: a kitchen, a desk, a tool chest. How the 42 mm squares lie in them, the light grid that keeps the bins from sliding, trays for what is left over at the edge, and which things go into which drawer.
// Bins are made as for cabinets (plan.mjs). Only sizes that were measured (with the cards and a photo, or by the person) count here: nothing is ever planned with a guessed drawer.
import { costOf, sum, printable } from './cost.mjs';
import { Oops, mm, key } from './job.mjs';
import { covered, apart, plan, project, cabinet, room, under, open, holders, shaped, spot, used, load, onTop, pen, real, lying, way, holds, wanted, family, threads, inOrder, contents, FLOOR, LIP } from './plan.mjs';
const GU = 42;
export const HOW = `For the person, no tape measure needed:
  1. Print assets/measure-a-drawer-a4.pdf (or -letter.pdf) at 100 %. Cut page 1 along its two lines: four cards. With a 3D printer: storage.mjs pieces FOLDER P1S.
  2. Empty the drawer. Lay card 1 to the front left, 2 front right, 3 back left, 4 back right, each pushed against both walls, flat. (3D printed pieces: any piece into any corner.)
  3. One photo from above the middle of the drawer, the phone held flat, all four in the picture, 1x lens. Every drawer: its own photo, the same cards. Save it as FOLDER/drawers/NAME OF THE DRAWER.jpg.
  4. Free height: fold the ramp of page 2, push it under the furniture until its slope touches the lowest edge, and read the number there.
Then: storage.mjs drawer FOLDER. The same is on the page, on the phone itself: https://lukevalenty.github.io/gridfinidrawer/?measure

Or typed in: measure the EMPTY drawer inside, in mm, each at its narrowest place, and round down:
  width: left to right, at the front, in the middle and at the back; at the floor and at the top edge. The smallest counts.
  depth: front to back, behind a lip or lock at the front, up to anything that sticks out at the back.
  free height: from the drawer's floor up to the lowest thing that passes over it when it shuts: the front edge of the furniture, a cross bar, the drawer above, a rail. Usually less than the drawer's own wall. Quick test: stand a book or a block in the drawer; the highest one that still goes in without touching is the free height.
1 mm too small does no harm. 1 mm too big does.`;
// "412 x 471 x 62 mm", "16 1/4 x 18 1/2 x 2 7/16 in", [412, 471, 62]
export function three(v) { if (Array.isArray(v)) { const l = v.map(mm); return l.length === 3 && l.every(Boolean) ? l : null; } const u = /(mm|cm|in|inch|inches|")\s*$/i.exec(String(v ?? '')), l = String(v ?? '').split(/\s*[x×]\s*/).map(q => mm(/(mm|cm|in|inch|inches|")\s*$/i.test(q) ? q : `${q} ${u ? u[1] : 'mm'}`)); return l.length === 3 && l.every(Boolean) ? l : null; }

// ---------------------------------------------------------------- the squares and the edges
// AIR: free over everything. PLAY: the grid is so much smaller than the drawer. RAIL: the bar along the wall. A strip of LANE or more on one side is worth a tray, less is shared by both sides
const AIR = 2, PLAY = 1, RAIL = 2.4, HALF = 2.15, LANE = 20, SLIT = 0.2; export const GRID = 2.4;
const side = (left, words, a, b) => left < LANE ? { [a]: left / 2, [b]: left / 2 } : (words || '').toLowerCase().includes(a) ? { [a]: left, [b]: 0 } : { [a]: 0, [b]: left };
// a drawer from items.json: squares, margins, the highest a thing or a bin may reach
export function drawerOf(d, i, about = {}) {
  const name = String(d.name || '').trim(), who = `Own drawer ${i + 1}${name ? ` ("${name}")` : ''}`; if (!name) throw new Oops(`${who} needs a "name" that says where it is: "Kitchen, left of the stove, top".`);
  const s = three(d.inside); if (!s) throw new Oops(`${who}: its inside is not known. Write "inside": "412 x 471 x 62 mm" (width x depth x free height). Do not guess it: a photo with the four cards in it (storage.mjs drawer FOLDER), or numbers the person gives you.\n${HOW}`);
  const [w, dd, h] = s.map(v => Math.floor(v * 10 + 1e-6) / 10), W = Math.min(24, Math.floor(w / GU + 1e-6)), D = Math.min(24, Math.floor(dd / GU + 1e-6)), hold = ['grid', 'mat', 'none'].includes(d.hold) ? d.hold : 'mat', mat = hold === 'mat' ? mm(d.mat) || 2 : 0, top = h - AIR - mat, u = Math.min(20, Math.floor(top / 7));
  if (!W || !D) throw new Oops(`${who} is smaller than one square of 42 mm.`); if (u < 2) throw new Oops(`${who}: ${h} mm of free height is too low for bins (the lowest needs 16 mm). Leave it out here, and lay flat things into it as they are.`); if (w > 1100 || dd > 1100) throw new Oops(`${who}: ${w} x ${dd} mm is more than a drawer has. Are the numbers in mm?`);
  const m = { ...side(w - W * GU, d.spare, 'left', 'right'), ...side(dd - D * GU, d.spare, 'back', 'front') };
  return { id: letter(i), name, kind: 'own', at: d.at || '', for: [].concat(d.for || []).map(key), reach: ['easy', 'low', 'high'].includes(d.reach) ? d.reach : '', inside: [w, dd, h], hold, mat, W, D, top: +top.toFixed(1), u, holds_kg: d.kg || 10, margin: Object.fromEntries(Object.entries(m).map(([k, v]) => [k, +v.toFixed(2)])), bins: [], trays: [], label: name };
}
const letter = i => i < 26 ? String.fromCharCode(65 + i) : letter(Math.floor(i / 26) - 1) + letter(i % 26);
// n squares with an edge before and behind, into as few pieces of at most `most` mm as will do, about equally long: where the cuts are, in squares
function cuts(n, before, behind, most) { for (let k = 1; k <= n; k++) { const long = (n * GU + before + behind) / k, at = [0]; for (let i = 1; i < k; i++) at.push(Math.max(at[i - 1] + 1, Math.min(n - (k - i), Math.round((i * long - before) / GU)))); at.push(n); if (at.slice(1).every((b, i) => (b - at[i]) * GU + (i ? 1.2 : before) + (i === k - 1 ? behind : 2.2) <= most)) return at; } return null; }
const nameOf = (i, n, W3) => n === 1 ? '' : n === 2 ? W3[i ? 2 : 0] : n === 3 ? W3[i] : `${W3[3]}${i + 1}`, words3 = [['left', 'middle', 'right', ''], ['front', 'middle', 'back', 'row ']];
// The grid in pieces for this bed, and the trays. Everything in mm from the front left inside corner of the drawer. The left (front) piece of two has the whole bar between them, the other piece hooks into it with tabs
export function gridOf(dr, bed) {
  const [w, d] = dr.inside, { W, D, margin: m } = dr, gx = m.left, gy = m.front, X = i => gx + i * GU, Y = i => gy + i * GU, E = [PLAY / 2, PLAY / 2, w - PLAY / 2, d - PLAY / 2], big = Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v >= LANE])), ways = [[bed[0], bed[1]], [bed[1], bed[0]]].map(([a, b]) => [cuts(W, m.left, m.right, a - 4), cuts(D, m.front, m.back, b - 4)]).filter(q => q[0] && q[1]).sort((p, q) => p[0].length * p[1].length - q[0].length * q[1].length || p[0].length - q[0].length);
  if (!ways.length) throw new Oops(`The grid for "${dr.name}" does not fit on a bed of ${bed.join(' x ')} mm.`); const [cx, cy] = ways[0], trays = [], pieces = [], grid = dr.hold === 'grid';
  const tall = Math.min(22, dr.top), slot = (sideName, a, b, c, e) => trays.push({ side: sideName, x: +(a + (grid ? 0.3 : 0.5)).toFixed(2), y: +(c + (grid ? 0.3 : 0.5)).toFixed(2), w: +(b - a - (grid ? 0.6 : 1)).toFixed(2), d: +(e - c - (grid ? 0.6 : 1)).toFixed(2), h: tall, cells: [] });
  // strips along the walls: [left, front, right, back] of every opening. A wide one is one long opening for a tray in each piece; a narrow one has a tie at every line, or is solid
  const holes = []; for (let i = 0; i < W; i++) for (let k = 0; k < D; k++) holes.push([X(i) + HALF, Y(k) + HALF, X(i + 1) - HALF, Y(k + 1) - HALF, 1.85]);
  const strip = (lo, hi, along, at, n, isBig, put) => { const a = lo, b = hi; if (b - a < 3) return; if (isBig) for (let i = 0; i + 1 < at.length; i++) put(a, b, i ? along(at[i]) + HALF : null, i + 2 < at.length ? along(at[i + 1]) - HALF : null, true); else for (let i = 0; i < n; i++) put(a, b, along(i) + RAIL / 2, along(i + 1) - RAIL / 2, false); };
  const r = 1.5, lx = [E[0] + RAIL, E[2] - RAIL], ly = [E[1] + RAIL, E[3] - RAIL];
  for (const [s, lo, hi] of [['front', ly[0], gy], ['back', Y(D), ly[1]]]) strip(lo, hi, X, cx, W, big[s], (a, b, p, q, lane) => { const h = [p ?? lx[0], a, q ?? lx[1], b, r]; holes.push(h); if (lane) slot(s, h[0], h[2], h[1], h[3]); });
  for (const [s, lo, hi] of [['left', lx[0], gx], ['right', X(W), lx[1]]]) strip(lo, hi, Y, cy, D, big[s], (a, b, p, q, lane) => { const h = [a, p ?? (big.front ? gy + RAIL : ly[0]), b, q ?? (big.back ? Y(D) - RAIL : ly[1]), r]; holes.push(h); if (lane) slot(s, h[0], h[2], h[1], h[3]); });
  if (grid) for (let k = 0; k + 1 < cy.length; k++) for (let i = 0; i + 1 < cx.length; i++) {
    const last = [i + 2 === cx.length, k + 2 === cy.length], q = [i ? X(cx[i]) + HALF + SLIT : E[0], k ? Y(cy[k]) + HALF + SLIT : E[1], last[0] ? E[2] : X(cx[i + 1]) + HALF, last[1] ? E[3] : Y(cy[k + 1]) + HALF], inner = (a, b) => Array.from({ length: Math.max(0, b - a - 1) }, (_, j) => a + 1 + j), ys = inner(cy[k], cy[k + 1]), xs = inner(cx[i], cx[i + 1]);
    const tabs = [...(i ? ys.map(j => [X(cx[i]) + HALF, Y(j), 0]) : []), ...(k ? xs.map(j => [X(j), Y(cy[k]) + HALF, 1]) : [])], sockets = [...(last[0] ? [] : ys.map(j => [X(cx[i + 1]) + HALF, Y(j), 0])), ...(last[1] ? [] : xs.map(j => [X(j), Y(cy[k + 1]) + HALF, 1]))], mine = holes.filter(h => h[0] < q[2] && h[2] > q[0] && h[1] < q[3] && h[3] > q[1]).map(h => [h[0] < q[0] ? h[0] - 2 : h[0], h[1] < q[1] ? h[1] - 2 : h[1], ...h.slice(2)]);      // (an opening on the cut goes on beyond it: its round corners would leave a crumb)
    const n = [nameOf(k, cy.length - 1, words3[1]), nameOf(i, cx.length - 1, words3[0])].filter(Boolean).map((t, j, l) => l.length > 1 && l.every(v => v === 'middle') ? (j ? '' : 'middle') : t).filter(Boolean).join(' '), area = (q[2] - q[0]) * (q[3] - q[1]) - mine.reduce((a, h) => a + (Math.min(h[2], q[2]) - Math.max(h[0], q[0])) * (Math.min(h[3], q[3]) - Math.max(h[1], q[1])) - 0.86 * h[4] ** 2, 0), line = ys.length ? ys[0] : null, room = (cx[i + 1] - cx[i]) * GU - 14, short = s => `${s}${n ? `: ${n}` : ''}`.toUpperCase(), text = [dr.name, dr.name.split(/[,(]/)[0].trim(), `Drawer ${dr.id}`].map(short).find(t => t.length * 2.45 <= room) || (n || dr.id).toUpperCase();
    pieces.push({ name: n || 'one piece', region: q.map(v => +v.toFixed(3)), tabs, sockets, holes: mine, words: line === null || text.length * 2.45 > room ? [] : [[text, (X(cx[i]) + X(cx[i + 1])) / 2, Y(line), 2.9]], size: [q[2] - q[0] + (i ? 3.2 : 0), q[3] - q[1] + (k ? 3.2 : 0)].map(v => +v.toFixed(1)), grams: +(area * GRID * 0.00124).toFixed(1) });
  }
  if (!grid) { for (const t of trays) { const wide = t.side === 'left' || t.side === 'right'; if (wide) { t.x -= t.side === 'left' ? RAIL : 0; t.w += RAIL; } else { t.y -= t.side === 'front' ? RAIL : 0; t.d += RAIL; } } }
  trays.forEach((t, i) => { t.id = `${dr.id}${i + 1}`; t.grams = +(((t.w * t.d) * 1.2 + 2 * (t.w + t.d) * 1.2 * (t.h - 1.2)) * 0.00124).toFixed(1); });
  return { frame: [...E, 3], pieces, trays };
}

// ---------------------------------------------------------------- things into the drawers
const LONG = t => (pen(t) || t.size[0] / Math.max(t.size[1], t.size[2]) >= 5 && t.size[0] >= 90);
// into the trays at the edge: pens, chopsticks, a ruler. Side by side, one kind behind the other
function intoTrays(L, trays, lean) {
  const left = trays.map(t => ({ t, across: Math.min(t.w, t.d) - 2.4, long: Math.max(t.w, t.d) - 2.4 })), taken = [];
  for (const [t, want] of L.filter(([t]) => LONG(t) && !t.bin && !t.with && !['stand', 'shape', 'bare', 'loose'].includes(t.how)).sort((a, b) => pen(b[0]) - pen(a[0]) || b[0].size[0] - a[0].size[0])) {
    const [l, w, h] = real(t), fit = want => { const rows = q => Math.floor((q.across - 1 + 0.5) / (w + 0.5)) * Math.max(1, Math.min(2, Math.floor((q.t.h + 3 - 1.2) / h))), at = []; let n = want; for (const q of left) { if (rows(q) < 1 || h + 1.2 > q.t.h + 6 || l + 3 > q.long) continue; const k = Math.min(Math.ceil(n / rows(q)), Math.floor(q.long / (l + 3))); if (k > 0) { at.push([q, k, Math.min(n, k * rows(q))]); n -= k * rows(q); } if (n <= 0) break; } return n > 0 ? null : at.map(([q, k, m]) => [q, k, m, k * rows(q)]); }, at = fit(want) || fit(Math.max(t.n, t.full || 0));
    for (const [q, k, m, cap] of at || []) { q.long -= k * (l + 3); taken.push({ tray: q.t, item: t.key, cap, n: m, rows: k }); }
  }
  // no room to spare: a tray can also hold one kind of small things
  if (lean) for (const [t, want] of L.filter(([t]) => t.size[0] <= 90 && !t.bin && !t.with && !family(t) && !t.hint.length && ['loose', 'lie'].includes(way(t)) && !taken.some(q => q.item === t.key)).sort((a, b) => b[0].n * b[0].size[0] - a[0].n * a[0].size[0])) {
    let best = null; for (const q of left) { if (taken.some(c => c.tray === q.t)) continue; const cap = holds(t, lying(t), { x: q.across, y: q.long, z: q.t.h - 1.2 }); if (cap >= want && (!best || q.long < best.q.long)) best = { q, cap }; } if (best) taken.push({ tray: best.q.t, item: t.key, cap: best.cap, n: want, rows: 1 });
  } return taken;
}
// the bins of one group for a drawer of this kind, not yet placed
export function binsOf(L, dr, bed, about) {
  const most = Math.max(1, Math.floor((Math.max(...bed) - 4) / GU)), small = Math.floor((Math.min(...bed) - 4) / GU), W = Math.min(dr.W, most), D = Math.min(dr.D, most), one = t => L.find(q => q[0] === t), bare = L.filter(([t]) => t.how === 'bare');
  return under(dr.top, H => {
    // too long for a bin that can be printed, or a bin would need far more squares than the thing itself: a place on the grid, between its neighbors
    const place = new Map(), bare = L.filter(([t]) => t.how === 'bare'); for (const [t, want] of L) { if (['stand', 'shape'].includes(way(t)) || t.bin) continue; let s = null; for (let w = 1; w <= dr.W; w++) for (let d = 1; d <= dr.D; d++) { if (s && w * d >= s.w * s.d) continue; const cap = holds(t, 'lie', { x: w * GU - 2, y: d * GU - 2, z: dr.top - (dr.over ?? (dr.hold === 'grid' ? GRID : 0)) }); if (cap >= (t.how === 'bare' ? t.n : Math.max(t.n, want))) s = { kind: 'space', w, d, u: 0, nx: 1, ny: 1, group: t.group, cells: [{ item: t.key, n: Math.min(want, cap), cap }] }; } if (!s) continue; const b = t.how === 'bare' ? { bins: [] } : open([[t, want]], W, D, about, dr.u); if (!b.bins.length || b.bins.some(b => Math.min(b.w, b.d) > small) || t.size[0] > 150 && b.bins.reduce((a, b) => a + b.w * b.d, 0) > 1.4 * s.w * s.d) place.set(t, s); }
    let best = null, worse = 0; for (const U of H) {
      if (U > dr.u) break; const lost = [], bins = [], use = L.filter(([t]) => t.how !== 'bare'), S = holders(use.filter(([t]) => way(t) === 'stand'), W, D, U); bins.push(...S.bins);
      const again = S.no.filter(t => t.how !== 'stand').map(one); lost.push(...S.no.filter(t => t.how === 'stand')); for (const [t, want] of use.filter(([t]) => way(t) === 'shape')) { const q = FLOOR + t.size[2] + 1 <= dr.top && shaped(t, want, W, D); if (q && q[0].u <= U) bins.push(...q); else lost.push(t); }
      const O = open([...use.filter(([t]) => !['stand', 'shape'].includes(way(t))), ...again].filter(([t]) => !place.has(t)), W, D, about, U); bins.push(...O.bins); lost.push(...O.no);
      for (const [t] of [...use, ...bare]) if (place.has(t) && !['stand', 'shape'].includes(way(t))) bins.push(structuredClone(place.get(t))); else if (t.how === 'bare') lost.push(t);
      const plain = bins.filter(b => b.kind === 'open' && !b.asked), tall = Math.max(0, ...plain.map(b => b.u)); for (const b of plain) if (tall - b.u <= 2 && !b.cells.some(c => c.item && one2(L, c.item).size[2] + 14 < 7 * tall - 2.6 && 7 * tall - 2.6 > 14 + 1.2 * Math.min(b.w * GU / b.nx, b.d * GU / b.ny))) b.u = tall;      // about the same height: then quite the same, it looks calmer
      const price = bins.reduce((a, b) => a + b.w * b.d * (100 + b.u), 0) + 1e5 * (lost.length + bins.filter(b => b.kind !== 'space' && Math.min(b.w, b.d) > small).length) + 0.1 * bins.length; if (!best || price < best.price - 1e-9) { best = { price, bins, lost, squares: bins.reduce((a, b) => a + b.w * b.d, 0), high: Math.max(0, ...bins.map(b => b.kind === 'space' ? GRID + Math.max(...b.cells.map(c => one2(L, c.item).size[2])) : b.u * 7)) }; worse = 0; } else if (!best.lost.length && ++worse > 9) break;
    } return best || { bins: [], lost: L.map(q => q[0]), squares: 0, high: 0 };
  });
}
const one2 = (L, k) => L.find(q => q[0].key === k)[0];
// a bin turned a quarter: the compartments go with it
const put = (b, at) => { const t = at.t && b.w !== b.d; if (!t) return { ...b, x: at.x, y: at.y }; const nx = b.ny, ny = b.nx, C = b.cells.length > 1 && b.nx > 1 && b.ny > 1 ? Array.from({ length: nx * ny }, (_, i) => b.cells[(i % nx) * b.nx + (i / nx | 0)] || { item: null, n: 0, cap: 0 }) : b.cells; return { ...b, x: at.x, y: at.y, w: b.d, d: b.w, nx, ny, cells: C }; };
// bins of one group into a field of w x d squares: threads first, row by row, then the others from big to small
function arrange(bins, w, d, by) {
  const tray = { bins: [] }, fam = b => b.row && b.cells[0]?.item ? family(by[b.cells[0].item]) : null, F = bins.filter(fam).sort((a, b) => inOrder(fam(a), fam(b))); let x = 0, y = 0, deep = 0, was = '';
  for (const b of F) { if (x + b.w > w || deep && was !== fam(b).fam && deep !== b.d) { x = 0; y += deep; deep = 0; } if (x + b.w > w || y + b.d > d) return null; tray.bins.push({ ...b, x, y }); x += b.w; deep = Math.max(deep, b.d); was = fam(b).fam; }
  for (const b of bins.filter(b => !fam(b)).sort((p, q) => q.w * q.d - p.w * p.d || q.w - p.w)) { const at = spot(tray, b, w, d); if (!at) return null; tray.bins.push(put(b, at)); } return tray.bins;
}
// the fields a group can fill: as small as can be, wide or deep
function fields(bins, W, D, by) { const A = bins.reduce((a, b) => a + b.w * b.d, 0), out = []; for (let w = 1; w <= W; w++) for (let d = Math.max(1, Math.ceil(A / w)); d <= D; d++) { if (w * d - A > Math.max(3, 0.3 * A)) break; const r = arrange(bins, w, d, by); if (r) { out.push({ w, d, bins: r, waste: w * d - A, odd: Math.abs(Math.log(w / d)) }); break; } } return out.sort((a, b) => a.waste - b.waste || a.odd - b.odd).slice(0, 10); }
const often = L => L.some(([t]) => t.use === 'often') ? 1 : L.every(([t]) => t.use === 'rarely') ? -1 : 0;
// all groups of one drawer: each in a field of its own; daily things to the front. sets: [{ L, B }]. null: no room
export function lay(sets, dr, by) {
  const { W, D } = dr; if (sets.reduce((a, s) => a + s.B.squares, 0) > W * D) return null; let best = null, seed = 11, good = 0; const rnd = k => (seed = seed * 16807 % 2147483647) % k, S = sets.filter(s => s.B.bins.length).map(s => ({ ...s, F: s.F || fields(s.B.bins, W, D, by), o: often(s.L) }));
  if (S.every(s => s.F.length)) for (let t = 0; t < 240 && good < 40; t++) {
    const order = [...S].sort((a, b) => b.B.squares - a.B.squares); if (t) for (let k = rnd(3) + (t > 40 ? 2 : 0); k > 0 && order.length > 1; k--) { const i = rnd(order.length - 1); [order[i], order[i + 1]] = [order[i + 1], order[i]]; }
    const box = { bins: [] }, out = []; let cost = 0; for (const s of order) { const f = s.F[t < 4 ? 0 : rnd(Math.min(s.F.length, 1 + (t >> 3)))], at = spot(box, { w: f.w, d: f.d, kind: 'field' }, W, D); if (!at) { cost = -1; break; } box.bins.push({ x: at.x, y: at.y, w: f.w, d: f.d }); out.push(...f.bins.map(b => ({ ...b, x: b.x + at.x, y: b.y + at.y }))); cost += f.waste + 0.4 * f.odd + 0.5 * s.o * (at.y + f.d / 2) + 0.05 * (at.x + at.y); }
    if (cost === -1) continue; good++; if (!best || cost < best.cost) best = { cost, bins: out };
  }
  if (!best) { const r = arrange(S.flatMap(s => s.B.bins), W, D, by); if (r) best = { cost: 20, bins: r };
    // the groups do not stay together, but everything has a place
    else { const all = S.flatMap(s => s.B.bins); for (let t = 0; t < 60 && !best; t++) { const order = [...all].sort((a, b) => b.w * b.d - a.w * a.d); for (let k = 1 + rnd(4); k > 0 && order.length > 1; k--) { const i = rnd(order.length - 1); [order[i], order[i + 1]] = [order[i + 1], order[i]]; } const box = { bins: [] }; if (order.every(b => { const at = spot(box, b, W, D); if (at) box.bins.push(put(b, at)); return at; })) best = { cost: 25, bins: box.bins }; } } } return best || (S.length ? null : { cost: 0, bins: [] });
}
// things of a group in the order in which they may be parted
const inLine = L => [...L].sort((a, b) => { const f = family(a[0]), g = family(b[0]); return f && g ? inOrder(f, g) : !!f - !!g || b[0].size[0] - a[0].size[0]; });

// The plan for the drawers that are there. prior: their plan so far; what has a place there keeps it. Gives { own, rest: what needs another place, waits, changes, notes }
export function planOwn(inv, about, prior, bed, keepOut = new Set()) {
  about = { ...about, threads: threads(inv) }; const by = Object.fromEntries(inv.map(t => [t.key, t])), own = about.own.map((d, i) => drawerOf(d, i, about)), notes = [], changes = [], wait = [], rest = [], why = new Map(), low = t => t.more || Math.max(t.n, t.full || 0); { const n = own.map(d => key(d.name)), two = n.find((v, i) => n.indexOf(v) !== i); if (two) throw new Oops(`Two own drawers are called "${two}". Every drawer needs a name of its own.`); }
  for (const d of own) { const g = gridOf(d, bed); d.trays = g.trays; d.grid = d.hold === 'grid' ? { frame: g.frame, pieces: g.pieces } : null; }
  // what is there already
  for (const p of prior || []) { const d = own.find(q => key(q.name) === key(p.name)); if (!d || d.id !== p.id) throw new Oops(`The drawer "${p.name}" is planned already, but ${d ? 'its place in the list' : 'it'} ${d ? 'has changed. New drawers go to the end' : 'is not in items.json any more'}. Put it back, or start over with --fresh.`); if (d.inside.join() !== p.inside.join() || d.hold !== p.hold || JSON.stringify(d.margin) !== JSON.stringify(p.margin)) throw new Oops(`The drawer "${p.name}" is planned with ${p.inside.join(' x ')} mm (${p.hold}). To change that, start over with --fresh.`);
    d.old = true; d.clean = !p.grid && !p.trays.length && p.bins.every(b => b.kind === 'space');      // nothing is printed for it yet: a grid may still come
    if (!d.clean) d.grid = p.grid; const keep = c => by[c.item] || !c.item ? { ...c } : { item: null, n: 0, cap: 0, was: c.item }; d.bins = p.bins.map(b => ({ ...b, cells: b.cells.map(keep) })); if (!d.clean) d.trays = p.trays.map(t => ({ ...t, cells: t.cells.filter(c => by[c.item]).map(c => ({ ...c })) })); }
  let next = Math.max(about.first_bin || 0, ...own.flatMap(d => d.bins.map(b => b.id))) + 1; const L = [], cells = d => [...d.bins.flatMap(b => b.cells), ...d.trays.flatMap(t => t.cells)];
  for (const t of inv) {
    if (t.how === 'outside' || keepOut.has(t.key)) { rest.push(t); continue; } if (t.size.some(v => v == null)) { wait.push([t.key, t.size[0] == null ? 'its size is not known' : 'its height is not known']); continue; }
    const homes = own.flatMap(d => cells(d).filter(c => c.item === t.key)); let n = t.n; for (const c of homes) { c.n = Math.min(n, c.cap); n -= c.n; } if (homes.length && n <= 0) continue;
    if (homes.length) { changes.push(`${t.name}: ${n} more than its place holds.`); L.push([{ ...t, more: n }, n]); } else { const free = prior && own.filter(d => d.old && fits(d, t)).flatMap(d => d.bins.filter(b => b.kind === 'open' && b.group === t.group && !family(t)).flatMap(b => { b.cells = Array.from({ length: b.nx * b.ny }, (_, i) => b.cells[i] || { item: null, n: 0, cap: 0 }); return b.cells.map(c => [d, b, c]); })).find(([d, b, c]) => !c.item && under(d.top, () => holds(t, lying(t), room(b.w, b.d, b.nx, b.ny, b.u))) >= n); if (free && ['loose', 'soft', 'lie'].includes(way(t))) { Object.assign(free[2], { item: t.key, n, cap: under(free[0].top, () => holds(t, lying(t), room(free[1].w, free[1].d, free[1].nx, free[1].ny, free[1].u))) }); changes.push(`${t.name}: into the free compartment of bin ${free[1].id}, ${free[0].name}.`); } else L.push([t, wanted(t, about)]); }
  }
  // may this thing go into this drawer at all?
  function fits(d, t) { if (t.at && d.at && key(t.at) !== key(d.at)) return false; if (onTop(t) && key(d.at) !== 'top') return false; return true; }
  // groups; a bin of the same group in an old drawer draws the new ones there
  const groups = new Map(); for (const q of L) { const g = q[0].group; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(q); } let sets = [...groups].map(([g, L]) => ({ g, L })), nr = 0; for (const s of sets) s.id = nr++;
  const memo = new Map(), make = (s, d, lean, less) => { const L = s.L.filter(q => !less.includes(q[0].key)), k = [s.id, lean, d.W, d.D, d.top, d.hold, less.join('|')].join(); if (!memo.has(k)) { const B = binsOf(lean ? L.map(([t]) => [t, low(t)]) : L, d, bed, about); memo.set(k, { ...s, L, B, F: B.lost.length ? [] : fields(B.bins, d.W, d.D, by) }); } return memo.get(k); };
  const tried = new Map(), into = (d, S, lean) => {      // these groups in this drawer: { cost, bins, trays } or null
    const k = d.id + ':' + S.map(s => s.id).sort((a, b) => a - b).join() + (lean ? 'l' : ''); if (tried.has(k)) return tried.get(k); let r = null; tried.set(k, null); if (!S.every(s => s.L.every(([t]) => fits(d, t))) || apart(about, [...S.flatMap(s => s.L.map(([t]) => t)), ...cells(d).map(c => by[c.item]).filter(Boolean)])) return null;
    const T = intoTrays(S.flatMap(s => s.L.map(([t, w]) => [t, lean ? low(t) : w])), d.trays.filter(t => !t.cells.length), lean), less = [...new Set(T.map(q => q.item))].sort(), M = S.map(s => make(s, d, lean, less)); if (M.some(m => m.B.lost.length)) return null;
    if (load({ bins: [...d.bins, ...M.flatMap(m => m.B.bins)] }, by) + T.reduce((a, q) => a + q.n * 8, 0) / 1000 > d.holds_kg) return null;
    let P = null; if (d.bins.length) { const box = { bins: [...d.bins] }; let ok = true; const mine = []; for (const b of M.flatMap(m => m.B.bins).sort((a, c) => c.w * c.d - a.w * a.d)) { const at = spot(box, b, d.W, d.D); if (!at) { ok = false; break; } const q = put(b, at); box.bins.push(q); mine.push(q); } if (ok) P = { cost: 0, bins: mine }; } else P = lay(M, d, by); if (!P) return null;
    const share = (used(d) + P.bins.reduce((a, b) => a + b.w * b.d, 0)) / (d.W * d.D), free = Math.min(0.5, (about.room ?? 15) / 100), have = new Set(d.bins.map(b => b.group)); let cost = 0.02 * P.cost + 2 * Math.max(0, S.length - 1) + (share > 1 - free ? 4 : 0);
    for (const m of M) { const o = often(m.L), heavy = load({ bins: m.B.bins }, by); cost += (d.top - m.B.high) / 7 * 0.35; if (o > 0) cost += { low: 6, high: 6, '': 1, easy: 0 }[d.reach]; if (o < 0) cost += { low: 0, high: 0, '': 0.5, easy: 2 }[d.reach]; if (heavy > 3) cost += { low: 0, high: 10, '': 0, easy: 1 }[d.reach]; if (d.for.length ? !d.for.includes(key(m.g)) : own.some(q => q !== d && q.for.includes(key(m.g)))) cost += d.for.length ? 12 : 30; else if (d.for.length) cost -= 30; if (have.has(m.g)) cost -= 15; if (d.at && m.L.some(([t]) => t.at)) cost -= 1; }
    r = { cost, bins: P.bins, T }; tried.set(k, r); return r;
  };
  // a group that no drawer can take whole is parted, in its own order; what still finds no place is left for later
  const alone = (s, lean) => own.some(d => into(d, [s], lean)), part = s => { if (alone(s, false) || alone(s, true)) return [s]; if (s.L.length === 1) { const [t] = s.L[0]; why.set(t.key, reason(t)); return []; } const l = inLine(s.L), h = Math.ceil(l.length / 2); return [l.slice(0, h), l.slice(h)].flatMap(L => part({ g: s.g, L, id: nr++ })); };
  function reason(t) { const ok = own.filter(d => fits(d, t)); if (!ok.length) return `none of your drawers is in "${t.at}"`; const h = Math.max(...ok.map(d => d.top - GRID)); return t.size[2] > h ? `${Math.round(t.size[2])} mm high: the highest of these drawers has room for ${Math.round(h)} mm` : `${t.size.map(Math.round).join(' x ')} mm: no room in these drawers`; }
  sets = sets.flatMap(part);
  const daily = L => L.filter(([t]) => t.use === 'often').length, weigh = L => L.length + 2 * daily(L) + 6 * L.filter(([t]) => about.must?.has(t.key)).length, solve = (sets, lean) => {
    const cost = A => { let c = 0; const D = own.map(() => []); sets.forEach((s, i) => { if (A[i] < 0) c += 60 + 60 * daily(s.L) + 5 * s.L.length + (s.L.some(([t]) => about.must?.has(t.key)) ? 400 : 0); else D[A[i]].push(s); }); for (let i = 0; i < own.length; i++) if (D[i].length) { const r = into(own[i], D[i], lean); if (!r) return Infinity; c += r.cost; } return c; }; let seed = 5; const rnd = k => (seed = seed * 16807 % 2147483647) % k;
    let A = sets.map(() => -1), now = cost(A); const size = s => (s.L.some(([t]) => about.must?.has(t.key)) ? 1e6 : 0) + Math.max(...s.L.map(([t]) => t.size[2])) * 10 + s.L.length; for (const i of sets.map((_, i) => i).sort((a, b) => size(sets[b]) - size(sets[a]))) { let best = null; own.forEach((_, d) => { const B = [...A]; B[i] = d; const c = cost(B); if (c < now && (!best || c < best.c)) best = { B, c }; }); if (best) { A = best.B; now = best.c; } }
    let top = { A, c: now }; const till = Date.now() + 15000; for (let t = 0; t < 900 * Math.min(4, own.length) && sets.length && Date.now() < till; t++) { const B = [...A], i = rnd(sets.length); if (rnd(3) || sets.length < 2) B[i] = rnd(own.length + 1) - 1; else { const j = rnd(sets.length); [B[i], B[j]] = [B[j], B[i]]; } const c = cost(B); if (c <= now || c < now + 3 && rnd(20) === 0) { A = B; now = c; if (c < top.c - 1e-9) top = { A: B, c }; } } return top;
  };
  const settle = (sets, lean, r = solve(sets, lean)) => { const left = []; own.forEach((d, k) => { const S = sets.filter((_, i) => r.A[i] === k); if (!S.length) return; const q = into(d, S, lean); for (const b of q.bins) { b.id = next++; d.bins.push(b); if (d.old || prior) changes.push(`${[...new Set(b.cells.filter(c => c.item).map(c => by[c.item].name))].join(', ')}: ${b.kind === 'space' ? 'a free place' : `new bin ${b.id}`}, ${d.name}.`); } for (const c of q.T) { d.trays.find(t => t.id === c.tray.id).cells.push({ item: c.item, n: c.n, cap: c.cap, rows: c.rows }); if (d.old || prior) changes.push(`${by[c.item].name}: into the tray at the ${c.tray.side}, ${d.name}.`); } }); tried.clear(); sets.forEach((s, i) => { if (r.A[i] < 0) left.push(s); }); return left; };
  // room for more, but not at the price of something that stays outside
  const without = r => sets.reduce((a, s, i) => a + (r.A[i] < 0 ? weigh(s.L) : 0), 0), r1 = solve(sets, false), r2 = without(r1) ? solve(sets, true) : null; let lean = !about.easy && !!r2 && without(r2) < without(r1), first = lean ? r2 : r1;
  // a group that stays outside whole goes in kind by kind, together with all the others
  const out0 = without(first), ones = out0 ? sets.flatMap((s, i) => first.A[i] < 0 && s.L.length > 1 ? inLine(s.L).map(q => ({ g: s.g, L: [q], id: nr++ })) : [s]) : sets;
  if (out0 && !about.easy) { const every = sets.flatMap(s => s.L.length > 1 ? inLine(s.L).map(q => ({ g: s.g, L: [q], id: nr++ })) : [s]); for (const S of [ones, every]) { const r = solve(S, true), w = S.reduce((a, s, i) => a + (r.A[i] < 0 ? weigh(s.L) : 0), 0); if (w < without(first)) { sets = S; first = r; lean = true; } } }
  if (lean) notes.push('Your drawers are so full that the plan has little room for more of the same.');
  let left = settle(sets, lean, first); if (left.length && !lean) left = settle(left, true);
  // still left: one kind of thing at a time, the most used first
  if (left.length) left = settle(left.flatMap(s => s.L.length > 1 ? inLine(s.L).map(q => ({ g: s.g, L: [q], id: nr++ })) : [s]), true);
  for (const s of left) for (const [t] of s.L) why.set(t.key, 'your drawers are full'); for (const [k] of why) rest.push(L.find(q => q[0].key === k)[0].more ? { ...by[k], n: L.find(q => q[0].key === k)[0].more, full: 0 } : by[k]);
  for (const d of own) for (const c of cells(d)) if (c.item) c.n = 0; for (const t of inv) { let n = t.n - (rest.find(r => r.key === t.key && r !== t)?.n || 0); if (rest.includes(t)) continue; for (const c of own.flatMap(cells)) if (c.item === t.key) { c.n = Math.min(n, c.cap); n -= c.n; } }
  for (const d of own) { d.kg = +(load(d, by) + d.trays.reduce((a, t) => a + t.cells.reduce((s, c) => s + c.n * 8, 0), 0) / 1000).toFixed(2); const B = d.bins.filter(b => b.kind !== 'space'); if ((!d.old || d.clean) && !B.length && !d.trays.some(t => t.cells.length)) { d.trays = []; d.grid = null; if (d.bins.length) d.bare = true; } }
  const G = {}; for (const d of own) for (const c of cells(d)) if (c.item) (G[by[c.item].group] ||= new Set()).add(d.name); for (const [g, s] of Object.entries(G)) if (s.size > 1) notes.push(`"${g}" is in ${s.size} of your drawers: ${[...s].join('; ')}.`);
  for (const d of own) { if (!d.bins.length && !d.trays.some(t => t.cells.length)) notes.push(`"${d.name}" stays free. Nothing has to be printed for it.`); else if (d.bare) notes.push(`"${d.name}": everything lies in it as it is. Nothing has to be printed for it.`); const high = Math.max(0, ...d.bins.map(b => heightOf(b, by))); if (high && d.top - high > 40) notes.push(`"${d.name}" has ${Math.round(d.top - high)} mm of air over the highest thing. It stays free: bins never stand on each other. High things, or flat ones that stand like files, would use it.`); if (d.bins.some(b => b.cells.some(c => by[c.item]?.use === 'often')) && ['low', 'high'].includes(d.reach) && own.some(q => !['low', 'high'].includes(q.reach))) notes.push(`"${d.name}" holds things used often, but is not easy to reach.`); }
  for (const d of own) if (!d.old && d.hold === 'grid' && d.bins.filter(b => b.kind !== 'space').length < 3) notes.push(`"${d.name}" has only ${d.bins.filter(b => b.kind !== 'space').length === 1 ? 'one bin' : 'a few bins'}. A piece of non-slip mat under ${d.bins.filter(b => b.kind !== 'space').length === 1 ? 'it' : 'them'} would do there ("hold": "mat"), and saves the grid.`);
  const problems = auditOwn(own, by); return { own, rest, wait, changes, notes, problems, why, by };
}
// how high something in this place reaches, mm over the drawer's floor or the mat
export function heightOf(b, by) { const T = b.cells.filter(c => c.item && by[c.item]); return Math.max(b.u * 7, ...T.map(c => { const t = by[c.item]; return b.kind === 'space' ? GRID + t.size[2] : FLOOR + t.size[b.kind === 'holder' ? 0 : 2]; })); }
// nothing over anything else, nothing over the edge, nothing higher than the drawer lets through, nothing without room
export function auditOwn(own, by) {
  const bad = []; for (const d of own) { bad.push(...covered(d, by, `"${d.name}"`)); const g = Array.from({ length: d.D }, () => Array(d.W).fill(0)), m = d.margin; if (Math.abs(m.left + m.right + d.W * GU - d.inside[0]) > 0.1 || Math.abs(m.front + m.back + d.D * GU - d.inside[1]) > 0.1) bad.push(`"${d.name}": the edges do not add up.`); if (d.kg > d.holds_kg) bad.push(`"${d.name}" is too heavy: ${d.kg} kg.`);
    for (const b of d.bins) { for (let j = 0; j < b.d; j++) for (let i = 0; i < b.w; i++) if (g[b.y + j]?.[b.x + i] !== 0) bad.push(`Bin ${b.id} has no free place in "${d.name}".`); else g[b.y + j][b.x + i] = 1; if (heightOf(b, by) > d.top + 0.05) bad.push(`Bin ${b.id} is too high for "${d.name}": ${heightOf(b, by)} mm, it has ${d.top}.`); for (const c of b.cells) if (c.n > c.cap) bad.push(`${by[c.item]?.name}: bin ${b.id} is too small.`); }
    const box = q => [q.x, q.y, q.x + q.w, q.y + q.d], cross = (a, b) => a[0] < b[2] - 0.01 && b[0] < a[2] - 0.01 && a[1] < b[3] - 0.01 && b[1] < a[3] - 0.01, field = [m.left, m.front, m.left + d.W * GU, m.front + d.D * GU]; d.trays.forEach((t, i) => { const q = box(t); if (q[0] < 0 || q[1] < 0 || q[2] > d.inside[0] || q[3] > d.inside[1] || cross(q, field) || d.trays.some((o, k) => k > i && cross(q, box(o)))) bad.push(`The tray at the ${t.side} does not fit in "${d.name}".`); if (t.h > d.top) bad.push(`The tray at the ${t.side} is too high for "${d.name}".`); }); }
  return [...new Set(bad)];
}

// ---------------------------------------------------------------- everything together: first the drawers that are there, then cabinets for the rest if they are wanted
// the bed as the parts can use it (some printers cannot reach a corner, or not with both nozzles)
export function bedOf(about) {
  const m = /^\s*(\d+)\s*x\s*(\d+)/i.exec(about.printer || ''); if (m) return [+m[1], +m[2]]; const i = cabinet(['sizes', '--printer', about.printer || 'P1S']), lost = (i.changed || []).find(q => /not in the list|no printer/i.test(q)); if (lost) throw new Oops(`${lost}\nWrite the bed size into items.json: "printer": "220x220x250" (width x depth x height in mm).`);
  const p = String(about.printer || 'P1S'), b = i.bed_mm; return /\b(P1|X1)/i.test(p) ? [b.width, b.depth - 28] : /H2D|H2C/i.test(p) ? [Math.min(b.width, 325), b.depth] : [b.width, b.depth];
}
const NOTHING = { W: 0, D: 0, drawers: [], cabinets: [], stacks: [], walls: [], out: [], wait: [], changes: [], decide: [], problems: [], notes: [], experimental: [], link: '' };
// the drawer on the project's page: its real inside, every bin at its place. Holders and shaped pockets are plain bins there
export function linkOf(d, by, about) {
  const words = t => t && !t.raw?.private && !t.private ? String(t.label || '').slice(0, 24) : '', bins = d.bins.filter(b => b.kind !== 'space').map(b => { const l = b.kind === 'open' ? Array.from({ length: b.nx * b.ny }, (_, i) => words(by[b.cells[i]?.item])) : [[...new Set(b.cells.map(c => words(by[c.item])))].join(', ').slice(0, 24)], P = b.kind === 'open' ? [...(l.some(Boolean) ? [['labels', l]] : []), ['nx', b.nx], ['ny', b.ny]] : [['labels', l]]; return ['plain', b.x, b.y, b.w, b.d, 0, P, b.u]; });
  const named = about.printer ? { printer: about.printer } : {}, r = cabinet(['check', '-'], JSON.stringify({ ...named, own_drawer: d.inside.join('x') + 'mm', ...(d.spare ? { own_drawer_space: d.spare } : {}), bins })); return { link: r.link, told: [...r.changed, ...r.problems].filter(t => !/Cabinets for the/.test(t)) };      // (what it says about a cabinet that is not made)
}
// with new cabinets: what is too big for them has to go into the drawers that are there, so these are planned once more for it
export function planAll(inv, about, old) {
  if (!about.own?.length || about.storage !== 'both' || old) return planOnce(inv, about, old);
  // a few ways to share the things between the drawers that are there and new cabinets; the one with the least plastic wins. A thing without a place counts like 500 g: a shelf or a hook does for it
  const lost = p => p.out.filter(o => !inv.some(t => t.key === o[0] && t.how === 'outside')), grams = p => sum([...p.cabinets.map(c => costOf.frame(p.W, p.D, c.size_mm?.height || 200)), ...p.drawers.map(d => costOf.drawer(p.W, p.D, d.kind === 'bins' ? d.u : 3)), ...[...p.own, ...p.drawers].flatMap(d => d.bins).filter(printable).map(costOf.bin)]).g, price = p => grams(p) + 500 * lost(p).length, way = must => planOnce(inv, { ...about, easy: true, ...(must ? { must: new Set(must) } : {}) });
  let best = way(); const A = lost(best), in2 = new Map(); for (const d of best.drawers) for (const c of cellsOf(d)) if (c.item) { const g = inv.find(t => t.key === c.item)?.group || ''; in2.set(g, (in2.get(g) || new Set()).add(d.id)); }
  const G = [...in2].sort((a, b) => b[1].size - a[1].size).slice(0, 2).map(([g]) => inv.filter(t => (t.group || '') === g).map(t => t.key)); for (const must of [A.map(o => o[0]), ...G]) if (must.length) { const p = way(must); if (price(p) < price(best) - 1) best = p; }
  return best;
}
function planOnce(inv, about, old) {
  if (!about.own?.length) { if (old?.own?.length) throw new Oops('The plan has drawers of your own, but items.json has no "own_drawers" any more. Put them back, or start over with --fresh.'); return plan(inv, about, old || undefined); }
  const ids = old ? old.drawers.flatMap(d => d.bins.map(b => b.id)) : [], home = new Set(old ? old.drawers.flatMap(d => [...d.bins.flatMap(b => b.cells), ...(d.lanes || [])]).map(c => c.item).filter(Boolean) : []), O = planOwn(inv, { ...about, first_bin: Math.max(0, ...ids) }, old?.own, bedOf(about), home), cabs = old?.cabinets?.length ? old : undefined, want = about.storage === 'both' || !!cabs;
  const outside = O.rest.filter(t => t.how === 'outside'), left = O.rest.filter(t => t.how !== 'outside'), first = Math.max(0, ...ids, ...O.own.flatMap(d => d.bins.map(b => b.id))); let C = NOTHING, offer = null;
  if (want && (left.length || cabs)) C = plan(O.rest, { ...about, first_bin: first }, cabs);
  else { C = { ...NOTHING, out: [...outside.map(t => [t.key, t.note || 'you said so']), ...left.map(t => [t.key, O.why.get(t.key)])] }; if (left.length) try { const p = plan(left, { ...about, first_bin: first }); if (p.cabinets.length && p.out.length < left.length) offer = { cabinets: p.cabinets.length, drawers: p.drawers.length, size_mm: p.size_mm, things: left.length - p.out.length, link: p.link }; } catch (e) { if (!(e instanceof Oops)) throw e; } }
  const by = O.by; for (const d of O.own) { if (!d.bins.some(b => b.kind !== 'space')) continue; const s = about.own_drawers?.[O.own.indexOf(d)]?.spare; const l = linkOf({ ...d, spare: s }, by, about); d.link = l.link; if (l.told.length) O.notes.push(...l.told.map(t => `The page says about "${d.name}": ${t}`)); }
  const sized = inv.filter(t => t.size.every(v => v != null) && t.how !== 'outside'), held = sized.filter(t => !left.includes(t) && !left.some(r => r.key === t.key)), used2 = O.own.filter(d => d.bins.length || d.trays.some(t => t.cells.length)), share = Math.round(100 * held.length / Math.max(1, sized.length));
  const seen = new Set(C.wait.map(w => w[0])); return { ...C, own: O.own, own_says: { drawers: O.own.length, used: used2.length, kinds: held.length, of: sized.length, share }, offer, wait: [...O.wait.filter(w => !seen.has(w[0])), ...C.wait], changes: [...O.changes, ...C.changes], problems: [...O.problems, ...C.problems], notes: [...O.notes, ...C.notes], experimental: [...new Set([...(used2.some(d => d.grid) ? ['the grid and the trays for your own drawers'] : []), ...C.experimental])], by: undefined };
}
export const cellsOf = d => [...d.bins.flatMap(b => b.cells), ...(d.lanes || []), ...(d.trays || []).flatMap(t => t.cells)];
// about how much plastic and time the grid of a drawer takes (worked out from the measures; the minutes are what the project's time model says for a P1S)
export const gridCost = d => { const g = d.grid ? d.grid.pieces.reduce((a, p) => a + p.grams, 0) : 0, t = d.trays.reduce((a, q) => a + q.grams, 0); return { grid: Math.round(0.9 * g), trays: Math.round(0.9 * t), min: Math.round(g * 2.1 + t * 1.5) }; };
