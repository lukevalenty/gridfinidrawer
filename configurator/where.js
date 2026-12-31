// WHERE A PART GOES: the one source for the numbers and names of cabinets, drawers and parts. What stands on a part, on the map, in the list, on plates and in the instructions comes from here.
//   A cabinet has its number for good (project.js: no); its own name is shown beside it. Drawers are counted from the bottom, like the floors of a house, so a drawer added on top leaves the others' numbers as they are.
//   Where.text({ cab, drawer })     'cabinet 2, drawer 3'. cab: its number, 0 where there is only one cabinet. drawer: 1 = the lowest, 0: a part of the cabinet itself
//   Where.lines(place)              the same as [line, ...] for parts that are too narrow for one line
//   Where.bare(name)                'DRAWER LEFT 4x5 (drawer 1, 3)' -> 'DRAWER LEFT 4x5': what stands on the part itself
//   Where.spot(mesh, note, place)   free places for these words on the part, or null. note: what the model said about it (model/lib/where.scad)
//   Where.scad(spot, mesh, deep, what)   the few lines of OpenSCAD that cut them in ('cut') or are the words alone ('words')
//   Where.mark(L, plan, to, run)    puts the words on every part of a print file. The shapes of the parts are worked out once, whatever number of places they are for; the words are added at the very end
// Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports;
const text = p => [p && p.cab ? `cabinet ${p.cab}` : '', p && p.drawer ? `drawer ${p.drawer}` : ''].filter(Boolean).join(', ');
const lines = p => [p && p.cab ? `cabinet ${p.cab}` : '', p && p.drawer ? `drawer ${p.drawer}` : ''].filter(Boolean);
const bare = name => String(name).replace(/ \+ (TPU feet|lock marks|text|handle in its own color).*$/, '').replace(/ \((one per drawer|100 % infill)\)$/, '').replace(/ \((?:for DRAWER BODY, |handle (?:left|middle|right)[;,]? ?|(?:no|with) sliders[;,]? ?|squares[;,]? ?|flat[;,]? ?|compartments[;,]? ?)*(?:drawer [\d, ]+)?\)$/, '').trim();
// parts that have words on them at all. The others are too small, too thin or in sight: the map says what they are, and the plate they lie on is named after its place
const WORDED = /^(slider_(left|right)|drawer_(floor|side_left|side_right|back|face|body)|cabinet_(side_left|side_right|top|bottom|back)|cover_(floor|side_left|side_right|front)|lock_(bar|cover))$/, worded = part => WORDED.test(part);

// ---------------------------------------------------------------- how wide are these words? Liberation Sans Bold, in parts of its height
const ADV = { ' ': 0.278, ',': 0.278, i: 0.278, l: 0.278, t: 0.333, r: 0.389, w: 0.778, a: 0.556, c: 0.556, e: 0.556 }, adv = t => [...t].reduce((a, c) => a + (ADV[c] || (/\d/.test(c) ? 0.556 : 0.611)), 0);
const TRACK = 1.05, PITCH = 1.36, LOW = 0.29, HIGH = 1.01, width = (t, s) => adv(t) * TRACK * s * 1.3889 + 0.2, fat = s => Math.max(0, (0.6 - 0.155 * s) / 2);      // (LOW, HIGH: how far a comma reaches down and a letter up, in sizes)
// one line or two, from the usual size of the words beside a name (wl_R in line_words.scad) down to the smallest that prints cleanly
const SHAPES = [[1, 3.8], [1, 3.4], [2, 3.6], [1, 3], [2, 3], [1, 2.7], [2, 2.7]];

// ---------------------------------------------------------------- a free place on the same face as the part's name
const STEP = 0.25, AIR = [[3, 1.4], [3, 0.9], [2.5, 0.5]], LEFT = 1, THIN = 0.45;      // the grid; how clear the words stay of every edge and of other words, sideways and up: as they like it, and at least; how much must be left behind them, and on the lock's thin cover (mm)
function note(log) { for (const l of log || []) { const m = /where (\[.*\])/.exec(l); if (m) { try { const [side, o, u, v, w] = JSON.parse(m[1]); return { side, o, u, v, w }; } catch (_) { /* not ours */ } } } return null; }
const dot = (a, x, y, z) => a[0] * x + a[1] * y + a[2] * z;
// the face as a grid: which cells are whole down to `deep` and LEFT behind that
function face(mesh, n, deep, LEFT) {
  const { V, T } = mesh, c = mesh.centre || [0, 0, 0], o = n.o.map((x, i) => x - c[i]), N = V.length / 3, U = new Float32Array(N), W = new Float32Array(N), D = new Float32Array(N); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (let i = 0; i < N; i++) { const x = V[3 * i] - o[0], y = V[3 * i + 1] - o[1], z = V[3 * i + 2] - o[2]; U[i] = dot(n.u, x, y, z); W[i] = dot(n.v, x, y, z); D[i] = -dot(n.w, x, y, z); }
  const on = i => Math.abs(D[T[i]]) < 0.03 && Math.abs(D[T[i + 1]]) < 0.03 && Math.abs(D[T[i + 2]]) < 0.03;
  for (let i = 0; i < T.length; i += 3) if (on(i)) for (let k = 0; k < 3; k++) { const p = T[i + k]; if (U[p] < a0) a0 = U[p]; if (U[p] > a1) a1 = U[p]; if (W[p] < b0) b0 = W[p]; if (W[p] > b1) b1 = W[p]; }
  if (a1 <= a0 || b1 <= b0) return null;
  const nx = Math.ceil((a1 - a0) / STEP) + 1, ny = Math.ceil((b1 - b0) / STEP) + 1, top = new Uint8Array(nx * ny), back = new Float32Array(nx * ny).fill(1e9);
  for (let i = 0; i < T.length; i += 3) {
    const p = T[i], q = T[i + 1], r = T[i + 2], flat = on(i), far = Math.max(D[p], D[q], D[r]); if (!flat && far < 0.05) continue; if (!flat && Math.min(D[p], D[q], D[r]) > deep + LEFT) continue;
    const x0 = U[p], y0 = W[p], x1 = U[q], y1 = W[q], x2 = U[r], y2 = W[r], det = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); if (Math.abs(det) < 1e-9) continue;
    const i0 = Math.max(0, Math.ceil((Math.min(x0, x1, x2) - a0) / STEP)), i1 = Math.min(nx - 1, Math.floor((Math.max(x0, x1, x2) - a0) / STEP)), j0 = Math.max(0, Math.ceil((Math.min(y0, y1, y2) - b0) / STEP)), j1 = Math.min(ny - 1, Math.floor((Math.max(y0, y1, y2) - b0) / STEP));
    for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) { const x = a0 + k * STEP, y = b0 + j * STEP, l0 = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / det, l1 = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / det, l2 = 1 - l0 - l1; if (l0 < -1e-6 || l1 < -1e-6 || l2 < -1e-6) continue;
      if (flat) top[j * nx + k] = 1; else { const d = l0 * D[p] + l1 * D[q] + l2 * D[r]; if (d > 0.05 && d < back[j * nx + k]) back[j * nx + k] = d; } }
  }
  // (sum of the cells that will not do, for rectangles)
  const S = new Int32Array((nx + 1) * (ny + 1)); for (let j = 0; j < ny; j++) for (let k = 0, row = 0; k < nx; k++) { row += top[j * nx + k] && back[j * nx + k] >= deep + LEFT ? 0 : 1; S[(j + 1) * (nx + 1) + k + 1] = S[j * (nx + 1) + k + 1] + row; }
  return { nx, ny, a0, b0, free: (k, j, w, h) => k >= 0 && j >= 0 && k + w <= nx && j + h <= ny && S[(j + h) * (nx + 1) + k + w] - S[j * (nx + 1) + k + w] - S[(j + h) * (nx + 1) + k] + S[j * (nx + 1) + k] === 0 };
}
// rows: the words, [one line] or [one, two]; taken: places that are used already, on this grid
function find(F, n, rows, taken) {
  let best = null;
  AIR.forEach(([ax, ay], tight) => SHAPES.forEach(([lines1, s], rank) => {
    if (lines1 > rows.length) return; const t = lines1 === 1 ? [rows.join(', ')] : rows, w = Math.max(...t.map(x => width(x, s))), h = (HIGH + LOW + PITCH * (lines1 - 1)) * s, cw = Math.ceil((w + 2 * ax) / STEP) + 1, ch = Math.ceil((h + 2 * ay) / STEP) + 1;
    for (let j = 0; j + ch <= F.ny; j++) for (let k = 0; k + cw <= F.nx; k++) {
      const x = F.a0 + k * STEP + ax, y = F.b0 + j * STEP + ay, off = n.side > 0 ? x : n.side < 0 ? x + w : x + w / 2, mid = y + h / 2;
      // under the name first, then beside it, then anywhere on this face, but high up only as a last way out (there an open drawer would show it); under a name in the middle it is in the middle too; smaller words only where they save a long way
      const cost = Math.abs(off) * 0.42 + Math.min(Math.abs(mid + 6), 5 + Math.abs(mid) * 1.6) + (mid > 5 ? 70 : 0) + (!n.side && mid < -4 && Math.abs(off) > 3 ? 16 : 0) + rank * 5 + tight * 12; if (best && cost >= best.cost || !F.free(k, j, cw, ch) || taken.some(b => k < b[2] && b[0] < k + cw && j < b[3] && b[1] < j + ch)) continue;
      best = { cost, x: off, y: y + LOW * s, s, t, al: n.side > 0 ? 'left' : n.side < 0 ? 'right' : 'center', w, h, n, box: [k, j, k + cw, j + ch] };
    }
  }));
  return best;
}
// [{ t: lines, s: size, x, y, ... }]: one place for all the words, or one for each of them on parts with narrow ribs; null: no room
function spot(mesh, n, place, deep = 0.4, left = LEFT) {
  const L = lines(place); if (!n || !L.length) return null;
  const kept = mesh.faces || (mesh.faces = new Map()), on = m => { const key = `${deep}${m.turned ? 't' : ''}`; if (!kept.has(key)) kept.set(key, face(mesh, m, deep, left)); return kept.get(key); };
  const turned = { side: 0, turned: true, o: n.o, u: n.v, v: n.u.map(x => -x), w: n.w }, ways = [n, turned].map(m => [m, on(m)]).filter(x => x[1]);
  for (const [m, F] of ways) { const q = find(F, m, L, []); if (q) return [q]; }
  if (L.length > 1) for (const [m, F] of ways) { const a = find(F, m, [L[0]], []), b = a && find(F, m, [L[1]], [a.box]); if (b) return [a, b]; }
  return null;
}
const leftOf = part => part === 'lock_cover' ? THIN : LEFT;
const FONT = 'Liberation Sans:style=Bold', r4 = v => Math.round(v * 1e4) / 1e4;
function scad(l, mesh, deep, what) {
  const c = mesh.centre || [0, 0, 0], one = (q, h) => { const n = q.n, M = [0, 1, 2].map(i => [n.u[i], n.v[i], n.w[i], r4(n.o[i] - c[i])]);
    return `multmatrix(${JSON.stringify([...M, [0, 0, 0, 1]])})translate([0,0,${-deep}])linear_extrude(${r4(h)}){${q.t.map((t, i) => `translate([${r4(q.x)},${r4(q.y + (q.t.length - 1 - i) * PITCH * q.s)}])offset(${r4(fat(q.s))})text("${t}",size=${q.s},font="${FONT}",spacing=${TRACK},halign="${q.al}",$fn=32);`).join('')}}`; };
  return what === 'words' ? l.map(q => one(q, deep)).join('') : `difference(){import("/part.stl");${l.map(q => one(q, deep + 1)).join('')}}`;
}
// a mesh as a binary STL, where it lies
function stl(m) {
  const n = m.T.length / 3, b = new ArrayBuffer(84 + 50 * n), d = new DataView(b), V = m.V; d.setUint32(80, n, true);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const p = 3 * m.T[3 * i + k], o = 84 + 50 * i + 12 + 12 * k; d.setFloat32(o, V[p], true); d.setFloat32(o + 4, V[p + 1], true); d.setFloat32(o + 8, V[p + 2], true); }
  return new Uint8Array(b);
}
const join = l => { const V = new Float32Array(l.reduce((a, m) => a + m.V.length, 0)), T = new Uint32Array(l.reduce((a, m) => a + m.T.length, 0)); let v = 0, t = 0; for (const m of l) { V.set(m.V, v); for (let i = 0; i < m.T.length; i++) T[t + i] = m.T[i] + v / 3; v += m.V.length; t += m.T.length; } return { V, T }; };

// L: Plater.layout(). plan: its parts (with mesh.note from the model). to[i]: for each piece of part i, in the order in which they lie on the plates, its place { cab, drawer }, or null.
// run(stl or null, scad): a promise of the bytes of an STL. ink: the names are in a second color. Returns { marked, without: [names of parts that have no room] }
async function mark(L, plan, to, run, Plater, tell) {
  const S = L.spec, nth = plan.map(() => 0), made = new Map(), jobs = [], out = { marked: 0, without: new Set() }, same = new Map();
  S.instances = S.instances.map(it => ({ ...it }));
  for (const it of S.instances) {
    const i = it.obj, e = plan[i], p = (to[i] || [])[nth[i]++], w = text(p); if (!w) continue; const o = S.objects[i], name = `${bare(e.name)}, ${w}`, k = `${i}|${w}`;
    if (!made.has(k)) {
      const at = S.objects.push({ ...o, name }) - 1; made.set(k, at); const mine = S.objects[at];
      const inkAt = (e.subs || []).findIndex(s => /_(jmarks|names)$/.test(s.part)), deep = inkAt >= 0 || /^slider/.test(e.part) ? 0.4 : 0.6, q = worded(e.part) ? spot(o.mesh, o.mesh.note, p, deep, leftOf(e.part)) : null;
      if (!q) { if (worded(e.part)) out.without.add(bare(e.name)); } else {
        // (the same mesh and the same words, in other colors: worked out once)
        const j = scad(q, o.mesh, deep, 'cut'), had = same.get(o.mesh) || same.set(o.mesh, new Map()).get(o.mesh); if (!had.has(j)) had.set(j, Promise.all([run(stl(o.mesh), j), inkAt >= 0 ? run(null, scad(q, o.mesh, deep, 'words')) : null]).then(([a, b]) => [Plater.parseSTL(a, [0, 0, 0]), b && Plater.parseSTL(b, [0, 0, 0])]));
        jobs.push(had.get(j).then(([body, ink]) => { mine.mesh = { ...body, size: o.mesh.size, centre: o.mesh.centre }; if (ink) mine.subs = o.subs.map((s, n) => n === inkAt ? { ...s, mesh: join([s.mesh, ink]) } : s); out.marked++; if (tell) tell(out.marked); }));
      }
    }
    it.obj = made.get(k);
  }
  await Promise.all(jobs); for (const o of S.objects) delete o.mesh.faces;
  // (the parts without a place stay as they were; those that nothing uses any more go)
  const use = [...new Set(S.instances.map(it => it.obj))].sort((a, b) => a - b), no = new Map(use.map((u, n) => [u, n])); S.objects = use.map(u => S.objects[u]); for (const it of S.instances) it.obj = no.get(it.obj);
  out.without = [...out.without]; return out;
}

// ---------------------------------------------------------------- which piece on the plates is for which place? Each way of planning knows it in its own way; what comes out is always the same:
// for each part of a file a list with the place of each piece, in the order in which they lie on the plates. (Pieces of one shape are all alike, so any of them can have any of the words.)
// at: (cabinet as in printed.js, drawer from 0 or -1) => { cab, drawer }: set by the page (map.js)
const A = (cab, k) => api.at ? api.at(cab, k) : null, placesOf = e => e.ks ? e.ks.flatMap(k => Array((e.per || {})[k] || 1).fill(k)) : Array(e.qty).fill(e.one ?? e.label ?? -1);
// a plan of one cabinet, every piece of it
const toOf = (plan, cab) => plan.map(e => placesOf(e).slice(0, e.qty).map(k => A(cab, k)));
const before = (plates, id) => plates.reduce((a, p) => a + (p.parts.find(e => e.id === id) || { qty: 0 }).qty, 0);
// the same cabinet several times, spread over printers. L: [{ e: its entry in the plan, qty: how many are in this file }]; first: the plates that got theirs before; ids: the parts' names there
const deal = (L, cabs, first, ids) => L.map(({ e, qty }, i) => { const n = before(first, ids[i]); return cabs.flatMap(c => placesOf(e).map(k => [c, k])).slice(n, n + qty).map(([c, k]) => A(c, k)); });
// several cabinets: rows as Printed.check gives them, what is printed is out of them already
const rows = (ids, qty, R, first) => ids.map((id, i) => { const n = before(first, id), l = R.filter(r => r.id === id).flatMap(r => Array(r.left).fill(r)); return l.slice(n, n + qty[i]).map(r => A(r.cab, r.drawer)); });
// plates whose pieces know their step (dayplan.js). S: for each plate [step, part's name] of its pieces. (A step can hold parts for another drawer too, such as the sliders that the cabinet needs first: at)
const steps = (job, S) => { const o = job.use.map(() => []), used = new Map(); job.plates.forEach((p, i) => p.items.forEach((it, j) => { const [s, id] = S[i][j], e = s && s.full.find(e => e.id === id), key = s && `${s.key} ${id}`, n = used.get(key) || 0; used.set(key, n + 1);
  const l = e && e.at ? Object.entries(e.at).flatMap(([k, q]) => Array(q).fill(+k)) : []; o[it.ref].push(s ? A(s.place, l.length ? l[Math.min(n, l.length - 1)] : -1) : null); })); return o; };
// plates that have their own order of rows: [rows, ...]; what one plate takes, the next one does not get
const plates = (job, ids, R) => { const o = job.use.map(() => []), left = new Map(); job.plates.forEach((p, i) => p.items.forEach(it => { const has = r => left.has(r) ? left.get(r) : r.left, r = R[i].find(r => r.id === ids[it.ref] && has(r) > 0); if (r) left.set(r, has(r) - 1); o[it.ref].push(r ? A(r.cab, r.drawer) : null); })); return o; };

const api = { text, lines, bare, worded, note, spot, leftOf, scad, stl, mark, width, toOf, deal, rows, steps, plates, at: null };
if (node) module.exports = api; else root.Where = api;
})(typeof self !== 'undefined' ? self : this);
