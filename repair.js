// "Something broke?": for every printed part of a cabinet the way to get exactly that one out and the new one in, with only the parts that have to come off.
//   Repair.list(d, kit)            what can be picked: { cases: [{ id, title }], groups: [{ title, tiles: [{ id, name, more, show, ks }] }] }; a tile's ks: the drawers with this very part
//   Repair.path(d, kit, id, k)     the steps for it, in the shape Instructions.steps() gives: { steps, part, ... }. k: of which drawer
//   Repair.print(id)               the way on to the one new part. The page's own dialog for it, if it has one:   window.SparePart.open(id, all)
//                                  id: the part as partsPlan() calls it, and its drawer: "cabinet_top", "drawer_face@2", "slider_left@0", "labels@1", "tpu_feet". all: every part that has to be printed again with it, [id] or more (a slim drawer: bottom and both sides)
// (d, kit: of Instructions.design and .build, the whole design)
// The steps have no words either (instructions.js): what the pictures cannot show is said by signs, close-ups and the numbers at the arrows. Title and say are for the list, and for people who do not see the pictures.
//
// Nothing here knows a shape or a distance of a joint: the steps are those of Instructions.steps(), run backward (rev) to take something off and forward to put it on again. Where a part comes off another way
// than it goes on, the distances are still those of instructions.js (X.MV). When a joint changes, instructions.js changes, and this follows.
(function (root) {
'use strict';
const I = root.Instructions, SIDES = ['left', 'right'], bare = s => s.id.replace(/@.*/, '');
// a step backward: what moves starts in its place and ends where it came from. o: what is different in it
const backward = path => { const n = path.length - 1, time = path.map((p, i) => p.at === undefined ? i / n : p.at); return path.map((p, i) => ({ ...p, at: 1 - time[i] })).reverse(); };
function rev(s, o = {}) {
  const last = Math.max(0, ...s.move.map(m => m.turn || 0)), { add = [], only = () => true, ...more } = o;
  const gone = s.move.filter(m => !m.pieces.some(only)).flatMap(m => m.pieces);
  return { ...s, kind: 'build', times: 0, parts: [], zoom: [], show: 0, marks: ['apart'], until: [], done: [...s.done, ...s.still, ...gone, ...add], still: [], move: s.move.filter(m => m.pieces.some(only)).map(({ pts, more: x, n, ...m }) => ({ ...m, path: backward(m.path), turn: last - (m.turn || 0), away: true, ...(pts ? { noArrow: true } : {}) })).map((m, i) => o.arrows && o.arrows[i] ? { ...m, noArrow: false, pts: o.arrows[i] } : m), ...more };
}
// the same step again, for a part that comes back or a new one. fresh: the new part's pieces have their picture in the step
const again = (s, o = {}) => { const { add = [], only = () => true, ...more } = o, count = l => l.flatMap(m => m.pieces).length, kept = s.move.filter(m => m.pieces.some(only)), clicks = (s.until || []).map(q => Array.isArray(q) && q[0] === 'click' && q[1] === count(s.move) && kept.length < s.move.length ? ['click', count(kept)] : q).map(q => q[1] === 1 ? q[0] : q), rest = s.move.filter(m => !m.pieces.some(only)).flatMap(m => m.pieces); return { ...s, kind: 'build', times: 0, parts: [], until: clicks, done: [...s.done, ...rest, ...add], move: kept, ...more }; };      // (fewer parts than in the step: fewer clicks)

// meshes of our own, for pictures only: triangles [[a, b, c], ...] with flat sides
function flat(T) {
  const p = [], n = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const [a, b, c] of T) { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m); if (l < 1e-6) continue; for (const q of [a, b, c]) { p.push(...q); n.push(...m.map(v => Math.round(v / l * 127)), 0); q.forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); }); } }
  return { position: Float32Array.from(p), normal: Int8Array.from(n), index: Uint32Array.from({ length: p.length / 3 }, (_, i) => i), box: [lo, hi] };
}
// rings of points, one on top of the other, closed at both ends: a pen
const skin = R => { const T = [], n = R[0].length, mid = r => r[0].map((_, i) => r.reduce((s, q) => s + q[i], 0) / n); for (let k = 1; k < R.length; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, [a, b] = [R[k - 1], R[k]]; T.push([a[i], a[j], b[j]], [a[i], b[j], b[i]]); } for (const [r, v] of [[R[0], 1], [R[R.length - 1], 0]]) { const c = mid(r); for (let i = 0; i < n; i++) T.push(v ? [c, r[(i + 1) % n], r[i]] : [c, r[i], r[(i + 1) % n]]); } return flat(T); };
// the key between two cabinets: narrow in the middle
const bow = (l, n, e, h) => { const o = [[-l, -e], [0, -n], [l, -e], [l, e], [0, n], [-l, e]], at = (i, z) => [...o[i], z], T = []; for (const q of [[0, 1, 4, 5], [1, 2, 3, 4]]) { const [a, b, c, d] = q; T.push([at(a, h), at(b, h), at(c, h)], [at(a, h), at(c, h), at(d, h)], [at(c, 0), at(b, 0), at(a, 0)], [at(d, 0), at(c, 0), at(a, 0)]); } o.forEach((_, i) => { const j = (i + 1) % 6; T.push([at(i, 0), at(j, 0), at(j, h)], [at(i, 0), at(j, h), at(i, h)]); }); return flat(T); };
// a pen that stands aslant with its tip at 0
const pen = () => { const lean = [0.34, -0.3], ring = (r, z) => Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8) * r + lean[0] * z, Math.sin(i * Math.PI / 8) * r + lean[1] * z, z]); return skin([ring(0.5, 0), ring(1.1, 3), ring(4, 11), ring(4, 70)]); };
// a mesh whose upper part has broken off, a little aslant: above(x) is as high as it goes
const stub = (g, above) => { const q = i => { const [x, y, z] = [0, 1, 2].map(j => g.position[g.index[i] * 3 + j]); return [x, y, Math.min(z, above(x, y))]; }, T = []; for (let i = 0; i < g.index.length; i += 3) T.push([q(i), q(i + 1), q(i + 2)]); return flat(T); };
function tools(d, kit) {
  const X = I.steps(d, kit), Q = X.pieces, P = kit.P, MV = X.MV, L = X.lock, all = [...Array(d.n).keys()], top = d.n - 1, [cx0, cx1, cz0, cz1] = P.cab, [px0, px1, py0, py1, pt] = P.panel, W = px1 - px0, D = py1 - py0, H = cz1 - cz0;
  const some = what => I.steps(I.only(d, { parts: d.plan, ...what }), kit).steps, memo = new Map(), once = (key, f) => { if (!memo.has(key)) memo.set(key, f()); return memo.get(key); };
  const pick = (l, id) => l.find(s => bare(s) === id);
  const frame = () => once('frame', () => some({ show: ['frame'] })), make = k => once('make' + k, () => some({ show: ['make'], make: k })), carry = () => once('carry', () => some({ show: ['carry'], had: all, carried: true }));
  const not = ks => all.filter(k => !ks.includes(k)), take = (k, had) => some({ show: ['use'], had, put: [k] }).filter(s => /^out_/.test(s.id)), put = (ks, had) => pick(some({ show: ['put'], had, put: ks }), 'drawers'), rails = (ks, had) => pick(some({ show: ['sliders'], had, put: ks }), 'sliders');
  // the finished cabinet without some of it. no: { back, top, left, right, bottom, lock, cover: true, drawers: [..], sliders: [..] }; at: the lock's bar: 'open' (unless said), 'shut', 'low' (open, and its frame waits below)
  const slidersOf = k => SIDES.map(s => Q.slider(s, k)).filter(Boolean), one = (id, paint) => Q.one(id, paint), hat = () => [one('carry_handle', 'carry_handle'), one('pin_left', 'ch_dowel'), one('pin_right', 'ch_dowel')].filter(Boolean);
  const lockOf = (at, cover = true) => !L ? [] : [L.bar(at === 'shut' ? 0 : at === 'low' ? L.seat : L.open), at === 'low' ? L.low : L.frame(at === 'shut' ? 0 : L.open), ...(cover && L.cover ? [L.cover] : [])], spring = at => L ? L.snap(at !== 'shut') : [];
  // (thin and low drawers without sliders reach into the back with a peg: while the back goes on or off they stand a little open)
  const pegs = no => all.filter(k => !(no.drawers || []).includes(k) && d.list[k].type === 'thin' && d.list[k].slides === 'simple'), ajar = (k, no) => no.back && pegs(no).includes(k) ? Q.drawer(k).map(p => Q.moved(p, [0, -20, 0])) : Q.drawer(k);
  const scene = (no = {}, at = 'open') => [...(no.bottom ? [] : [Q.cab('bottom'), ...Q.feet]), ...(no.back ? [] : [Q.cab('back')]), ...(no.left ? [] : [Q.cab('side_left')]), ...(no.right ? [] : [Q.cab('side_right')]), ...(no.top ? [] : [Q.cab('top'), ...spring(at), ...hat()]), ...(no.lock ? [] : lockOf(at, !no.cover)),
    ...all.flatMap(k => [...((no.drawers || []).includes(k) ? [] : ajar(k, no)), ...((no.sliders || []).includes(k) ? [] : slidersOf(k))])];
  const rail = (no = []) => not(no).flatMap(slidersOf);
  const S = (id, title, until, o) => ({ id, title, until, kind: 'build', times: 0, done: [], still: [], move: [], zoom: [], marks: ['apart'], cam: [30, 26], show: 0, turned: '', parts: [], ...o }), go = (pieces, path, o = {}) => ({ pieces, path, turn: 0, away: true, ...o }), home = { t: [0, 0, 0] };
  const long = Math.max(34, Math.min(70, Math.max(W, D) * 0.17)), out = Math.max(55, Math.min(110, W * 0.4)), press = low => { const [y0, x0, x1, t0, t1, y1, b0, b1] = P.press; return [[x0, low ? b0 : t0], [x1, low ? b1 : t1]].filter(q => q[1]).map(q => [q[0], low ? y1 : y0, low ? cz0 : cz1]); };
  const near = (at, span, cam, from, to, o = {}) => ({ at, span, cam, t: 0, arrow: { from, to, ...o } });

  // ---- the drawers out, and in again
  const wayOut = k => { const x = d.list[k]; return x.slides !== 'simple' ? x.type === 'thin' ? 'thin rails' : 'rails' : x.type === 'thin' ? 'thin' : 'simple'; };
  const drawersOut = (ks, more = '') => { const o = [], left = [...ks].sort((a, b) => b - a), gone = []; while (left.length) { const way = wayOut(left[0]), same = left.filter(k => wayOut(k) === way), k = same[0]; for (const s of take(k, not([...gone, k]))) o.push({ ...s, kind: 'build', times: same.length > 1 ? same.length : 0, title: s.title + more }); gone.push(...same); for (const k of same) left.splice(left.indexOf(k), 1); } return o; };
  const drawersIn = ks => { const s = put(ks, not(ks)); return [{ ...s, parts: [] }]; };

  // ---- the cabinet's back. It comes off with the drawers in: the rear of the cabinet stands over the edge of the table
  const table = () => { if (!kit.mesh.has('table')) kit.mesh.set('table', I.slab([px0 - 60, py0 - 40, Q.box([Q.cab('bottom'), ...Q.feet])[0][2] - 12], [px1 + 60, Q.box([Q.cab('back')])[0][1] - 9, Q.box([Q.cab('bottom'), ...Q.feet])[0][2]])); return { ...Q.make('table', 'bins'), hex: '#d9c3a0' }; };
  const backWay = () => pick(frame(), 'back').move[0].path, thumb = () => P.hollows.map(x => near([x, py1, cz1 - 8], 70, [150, 24], [x, py1 + 6, cz1 + 24], [x, py1 + 6, cz1 - 2], { n: 1 })).slice(0, 1),
    edge = () => { const z = Q.box([Q.cab('bottom'), ...Q.feet])[0][2], y = Q.box([Q.cab('back')])[0][1]; return { at: [px1, y - 4, z + 4], span: 70, cam: [118, 14], t: 0, size: { from: [px1 + 3, y - 9, z - 2], to: [px1 + 3, y + 1, z - 2], text: '1 cm' } }; };
  // (drawers that hook into the back: 1 they come out a little, 2 the back goes down)
  const backOut = (no, at) => { const p = pegs(no), z = no.drawers || [], on = [...new Set([...z, ...p])]; return S('back_off', `${p.length ? 'Pull the drawers without sliders open a little. ' : ''}Let the rear of the cabinet stand 1 cm over the edge of the table. Thumbs in the hollows of the back, fingers on the top: push the back down until it comes off`, ['press'], { done: [table(), ...scene({ ...no, back: true, drawers: on }, at)],
    move: [...p.map(k => go(ajar(k, { ...no, back: true }), [{ t: [0, 20, 0] }, home], { soft: true, n: 1 })), go([Q.cab('back')], backward(backWay()), { corner: long, ...(p.length ? { turn: 1, n: 2 } : {}) })], cam: [146, 20], zoom: [...thumb().map(q => ({ ...q, arrow: { ...q.arrow, n: p.length ? 2 : 0 } })), edge()] }); };
  const backIn = (no, at) => { const empty = (no.drawers || []).length === d.n; return empty ? again(pick(frame(), 'back'), { marks: ['over'], done: scene({ ...no, back: true }, at) }) : S('back', 'Hold the back behind the cabinet, a little too low. One hand on the top, push the back up until it clicks', ['click'], { marks: [], done: [table(), ...scene({ ...no, back: true }, at)], move: [{ pieces: [Q.cab('back')], path: backWay(), turn: 0, corner: long }], cam: [146, 20] }); };

  // ---- the lock. Its cover from below, its frame down and up, all through the open front
  const coverWay = () => pick(frame(), 'lock_cover').move[0].path, below = [22, -28], coverEnds = () => { const b = Q.box([L.cover]); return { b, y: (b[0][1] + b[1][1]) / 2, z: b[0][2] }; };
  const coverOut = no => { const { b, y, z } = coverEnds(); return S('cover_off', 'From below: a fingernail into the opening of the lock cover, over the ledge behind it, and pull down. Push the cover to the right. It stops: pull the second springy part down too and push on. Then it comes out to the front', [['drop', 2]], { done: scene({ ...no, cover: true }), move: [go([L.cover], backward(coverWay()), { pts: [[b[0][0] - 40, y, z], [b[0][0] - 5, y, z]], n: 1, more: [{ pts: [[P.cx, b[0][1] - 6, z - 6], [P.cx, b[0][1] - 50, z - 6]], n: 2 }] })], cam: below }); };
  const coverIn = no => S('cover_on', 'Press the lock cover flat up, a little to the right of its place, and push it to the left until both springy parts are level again', ['hangs', ['level', 2]], { marks: [], done: scene({ ...no, cover: true }), move: pick(frame(), 'lock_cover').move, cam: below });
  // (seat: where the bar stands when the frame goes into it: at the open padlock with a lock spring, just beside the closed one with the other lock)
  const held = () => L.frame(L.seat), lowWay = () => [{ t: L.low.at.map((v, i) => v - held().at[i]) }, home], ends = f => { if (!L) return []; const b = Q.box([held()]); return [b[0][0] + 14, b[1][0] - 14].map(x => f([x, b[0][1] - 4, b[1][2]])); };
  const pull = ends(([x, y, z]) => [[x, y, z], [x, y, z - 32]]);
  // (the bar's left end, a little off the left end of its window)
  const beside = done => { const x = P.lock[6] - 15, y = P.lock[7], z = cz1 + pt; return [{ at: [x + 6, y + 2, z], span: 46, cam: [14, 48], step: { done, still: [L.bar(L.seat)], move: [] }, size: { from: [x, y - 3, z], to: [x + L.seat, y - 3, z], text: '2 mm' } }]; };
  const frameDown = no => S('frame_down', `Slide the bar ${L.spring ? 'to the open padlock' : 'to the closed padlock, and 2 mm back'}. Pull the lock frame down at both ends until it holds`, [['click', 2]], { marks: ['apart', L.spring ? 'open' : 'closed'], done: [...scene({ ...no, lock: true }), L.bar(L.seat)], move: [go([held()], backward(lowWay()), { pts: pull[0], more: [{ pts: pull[1] }] })], cam: [22, -14], zoom: L.spring ? [] : beside(scene({ ...no, lock: true })) });

  // ---- top, sides, bottom: they say PRESS
  const pressTop = () => press(false).map(([x, y, z]) => near([x, y, z - 6], 76, [x < P.cx ? 26 : -26, -30], [x, y, z - 34], [x, y, z - 3], { n: 1 }));
  const topOut = no => S('top_off', 'Both thumbs on the word PRESS under the top, the fingers on its front edge: press, pull the top 6 mm to the front, and lift it off', [], { done: [...scene({ ...no, top: true, back: true, lock: true }), ...(L ? [L.low] : [])], move: [go([Q.cab('top'), ...spring('open'), ...(L ? [L.bar(L.seat)] : []), ...hat()], [home, { t: [0, -MV.top, 0], at: 0.35 }, { t: [0, -MV.top, out], at: 1 }], { corner: long, n: 2 })], cam: [30, 24], zoom: pressTop() });
  const sideWay = (v, over) => over ? [home, { t: [0, MV.side, 0], at: 0.35 }, { t: [v * out, MV.side, 0], at: 1 }] : backward(pick(frame(), 'walls').move[0].path);
  const pressLow = v => press(true).filter(q => !v || (q[0] < P.cx ? -1 : 1) === v).map(([x, y, z]) => near([x, y, z + 6], 76, [x < P.cx ? 26 : -26, 40], [x, y, z + 34], [x, y, z + 3], { n: 1 }));
  const sideOut = (s, no, roof) => { const v = s === 'left' ? -1 : 1; return S('side_off', `Press where the bottom says PRESS${roof ? ', and the top on the same side' : ''}, push the side 6 mm to the rear, and take it off ${roof ? 'sideways' : 'upward'}`, [], { done: scene({ ...no, back: true, [s]: true, ...(roof ? {} : { top: true }) }), move: [go([Q.cab('side_' + s)], sideWay(v, roof), { corner: long, n: 2 })], cam: [v * 34, 26], zoom: pressLow(v) }); };
  const sideIn = (s, no, roof) => { const v = s === 'left' ? -1 : 1; return S('side_on', `Hold the side against ${roof ? 'bottom and top' : 'the bottom'}, a little too far back, and push it forward until it clicks`, ['click'], { marks: [], done: scene({ ...no, back: true, [s]: true, ...(roof ? {} : { top: true }) }), move: [{ pieces: [Q.cab('side_' + s)], path: backward(sideWay(v, roof)), turn: 0, corner: long }], cam: [v * 34, 26] }); };
  // (the bottom is on top then. Firmly: without the back it lets go at a firm pull, also where nobody can reach PRESS)
  const low = [Q.cab('bottom'), ...Q.feet], lowPath = () => [home, { t: [0, -MV.side, 0], at: 0.35 }, { t: [0, -MV.side, -out], at: 1 }];
  const bottomOut = (no, at, firm) => S('bottom_off', firm ? 'Turn the cabinet upside down. Pull the bottom firmly to the front, left and right, until it has come 6 mm. Then lift it off' : 'Turn the cabinet upside down. Through the front press where the bottom says PRESS, pull the bottom 6 mm to the front, and lift it off', [], { turned: 'over', marks: ['apart', 'over'], done: scene({ ...no, back: true, bottom: true }, at), move: [go(low, lowPath(), { corner: long, ...(firm ? {} : { n: 2 }) })], cam: [214, 26], zoom: firm ? [] : press(true).map(([x, y, z]) => near([x, y, z + 6], 76, [x < P.cx ? 206 : 154, -30], [x, y, z + 34], [x, y, z + 3], { n: 1 })) });
  const bottomIn = (no, at) => S('bottom_on', 'Set the bottom on, a little too far to the front, and push it to the rear until it clicks', ['click'], { turned: 'over', marks: [], done: scene({ ...no, back: true, bottom: true }, at), move: [{ pieces: low, path: backward(lowPath()), turn: 0, corner: long }], cam: [214, 26] });

  // the cabinet out of its place among others: 1 what stands on it, 2 the keys to what stands beside it, 3 the cabinet. The others are plain blocks of their real size, with their drawers
  const block = (id, a, b, hex, at) => { const m = `block ${[...a, ...b].map(v => Math.round(v * 10))}`; if (!kit.mesh.has(m)) kit.mesh.set(m, I.slab(a, b)); return { ...Q.make(m, 'bins'), hex, at }; };
  const alone = () => {
    const p = root.Project, cols = p.now.cols, b = p.board(), me = p.spot(p.now.active), up = { t: [0, 0, 60] }; if (!me) return []; const [c0, r0] = me, at = (c, r) => b.place[c][r].map((v, i) => v - b.place[c0][r0][i]), full = cols.map((c, i) => i).filter(i => cols[i].length), by = full.indexOf(c0), near2 = [by - 1, by + 1].map(i => full[i]).filter(c => c !== undefined), mine = j => j.cells.some(q => q[0] === c0 && q[1] === r0);
    const cab = (c, r) => { const s = root.Together.shape(p.facts(cols[c][r]).get), o = at(c, r); return [block('', [s.x0, s.y0, s.z0], [s.x1, s.y1, s.z1], '#c3c8cf', o), ...s.fronts.map(f => block('', [s.ends[0], s.y0 - 4, f[0]], [s.ends[1], s.y0 - 0.2, f[1]], '#e4e7eb', o))]; };
    const own = root.Together.shape(p.facts(cols[c0][r0]).get), high = own.z0 + own.h, joins = b.joints.filter(j => mine(j) && Math.abs(j.z - b.place[c0][r0][2] - high) < 1);
    // (a tall key holds four: what stands on its other lower cabinet has to go too)
    const off = new Map([[c0, r0 + 1]]); for (const j of joins) if (j.kind === 'tall') for (const [c, r] of j.cells) if (r > r0 && c !== c0) off.set(c, Math.min(off.get(c) ?? 99, r));
    const above = [], rest = []; for (const c of [c0, ...near2]) cols[c].forEach((_, r) => { if (c !== c0 || r !== r0) (r >= (off.get(c) ?? 99) ? above : rest).push(...cab(c, r)); });
    const key = j => { const [len, neck, end] = own.key, o = [j.x, j.y, j.z].map((v, i) => v - b.place[c0][r0][i]), h = own.keyT, m = `key ${[len, neck, end, h]}`; if (!kit.mesh.has(m)) kit.mesh.set(m, bow(len / 2, neck / 2, end / 2, h)); return { ...Q.make(m, 'joining'), at: [o[0], o[1], o[2] - h - 0.3] }; }, keys = joins.map(key), d1 = 30;
    return [above.length ? S('above', 'Lift off what stands on the cabinet', [], { done: [...scene(), ...rest], move: [go(above, [home, up])], cam: [30, 22] }) : null,
      keys.length ? S('keys_out', 'Lift the keys between the cabinets out with a small screwdriver in the notch', ['driver'], { tools: true, done: [...scene(), ...rest], move: [go(keys, [home, { t: [0, 0, d1] }], { each: true })], cam: [28, 42], zoom: [{ ...near(keys[0].at.map((v, i) => v + (i > 1 ? d1 / 2 : 0)), d1 + 40, [28, 42], keys[0].at.map((v, i) => v + (i > 1 ? 6 : 0)), keys[0].at.map((v, i) => v + (i > 1 ? d1 - 4 : 0))), t: 1 }] }) : null,
      S('alone', 'Lift the cabinet out of its place', [], { done: rest, move: [go(scene(), [home, up])], cam: [30, 22] })];
  };
  return { X, Q, P, MV, L, d, kit, all, top, W, D, H, out, long, frame, make, carry, some, pick, not, take, put, rails, slidersOf, lockOf, spring, scene, rail, S, go, home, near, drawersOut, drawersIn, backOut, backIn, pegs, coverOut, coverIn, frameDown, topOut, sideOut, sideIn, bottomOut, bottomIn, table, hat, alone };
}
// ---------------------------------------------------------------- what can be picked
const DRAWER = /^(drawer_|cover_|front_pin|handles|labels|slider_)/, LOCK = /^lock_/, SMALL = /^(front_pin|cover_pin|handles|labels|tpu_feet|base_foot|base_shim|sbs_|ch_dowel|carry_handle|cover_latch)/, BIN = /^bin/;
// parts that are one tile, however many entries of the list they are
const lump = e => /^labels/.test(e.part) ? 'labels' : /^tpu_feet/.test(e.part) ? 'tpu_feet' : /^base_foot/.test(e.part) ? 'base_foot' : BIN.test(e.part) ? e.part.replace(/^bin_body/, 'bin').replace(/^bin_labels.*/, 'bin_labels') : null;
const ofDrawer = e => DRAWER.test(e.part) && !/^(labels|handles)/.test(e.part);
const idOf = (part, k) => k === undefined || k < 0 ? part : `${part}@${k}`;
function list(d, kit) {
  const X = I.steps(d, kit), tiles = [], words = d.list.map((_, k) => k).filter(k => X.pieces.label(k)), pulls = d.list.map((_, k) => k).filter(k => X.pieces.handle(k));
  d.plan.forEach((e, i) => {
    const q = X.inventory.find(q => q.i === i) || null, one = lump(e), ks = /^labels/.test(e.part) ? words : /^handles/.test(e.part) ? e.one !== undefined ? [e.one] : pulls : ofDrawer(e) ? [...(e.ks || [e.drawer])] : [], old = one && tiles.find(t => t.part === one); if (old) { old.plan.push(i); return; }
    const part = one || e.part.replace(/_plate$/, ''); tiles.push({ part, plan: [i], ks: ks.sort((a, b) => b - a), id: idOf(part, ks[0]), name: one === 'labels' ? 'LABEL' : one === 'bin' ? 'BIN' : one === 'bin_labels' ? 'BIN LABEL' : I.plain(e.name), more: one || !q ? '' : q.more || '', show: q ? q.show : ofDrawer(e) ? null : X.pieces.cab('bottom') });
  });
  for (const t of tiles) if (!t.show) t.show = pieceOf(X.pieces, d, t.part, t.ks[0]);
  const in3 = f => tiles.filter(f), groups = [['Cabinet', t => /^(cabinet_|floor_base)/.test(t.part)], ['Lock', t => LOCK.test(t.part)], ['Drawers', t => DRAWER.test(t.part) && !SMALL.test(t.part)], ['Small parts', t => SMALL.test(t.part)], ['Bins', t => BIN.test(t.part)]].map(([title, f]) => ({ title, tiles: in3(f) })).filter(g => g.tiles.length);
  const cases = [], feet = d.value('feet') && !d.own;
  if (X.lock) { cases.push({ id: 'locked', title: 'It is locked and will not open' }); cases.push({ id: 'blade', title: 'A blade of the lock broke' }); }
  if (!d.own) cases.push({ id: 'stuck', title: 'A drawer is stuck' }); if (feet) cases.push({ id: 'foot', title: 'A foot is worn' }); if (words.length) cases.push({ id: 'words', title: 'New words on a label' });
  return { cases, groups, tiles };
}
function pieceOf(Q, d, part, k) {
  const C = /^cover_/.test(part) && Q.case(k); if (C) return C[{ cover_floor: 'floor', cover_side_left: 'left', cover_side_right: 'right', cover_front: 'front', cover_slats: 'slats', cover_latch: 'latch_left', cover_pin_left: 'pin_left', cover_pin_right: 'pin_right', cover_handle: 'handle' }[part] || 'slats'];
  return part === 'drawer_floor' || part === 'drawer_body' ? Q.floor(k) : /^drawer_side_/.test(part) ? Q.side(part.slice(12), k) : part === 'drawer_back' ? Q.back(k) : part === 'drawer_face' ? Q.face(k) : /^front_pin/.test(part) ? Q.pins(k)[/right$/.test(part) ? 1 : 0] : /^slider_/.test(part) ? Q.slider(part.slice(7), k) : part === 'handles' ? Q.handle(k) : part === 'labels' ? Q.label(k) : null;
}

// ---------------------------------------------------------------- the way to one part
function path(d, kit, id, k) {
  const T = tools(d, kit), { X, Q, P, MV, L, S, go, home, near, scene, pick, all, top } = T, l = list(d, kit), kase = l.cases.find(c => c.id === id);
  const kind = id.replace(/@.*/, ''), tile = l.tiles.find(t => t.id === id) || l.tiles.find(t => t.part === kind), kk = k !== undefined ? k : /@/.test(id) ? +id.split('@')[1] : tile && tile.ks[0];
  let o = [], say = ''; const mark = { parts: [], id: '' };      // (say: what has to be known before the first step)
  const fits = (e, n) => ofDrawer(e) ? (e.ks || [e.drawer]).includes(n) : e.one !== undefined ? e.one === n : e.label !== undefined ? e.label === n : true;
  const swap = (part, n, shows, title, names) => { const p = (names || [part]).map((x, j) => ({ i: d.plan.findIndex(e => (e.part === x || lump(e) === x || e.part.replace(/_plate$/, '') === x) && fits(e, n)), n: 1, show: shows[j] || shows[0] })).filter(q => q.i >= 0 && q.show); mark.id = idOf(part, n); mark.parts = p; return S('new', title || 'Here is the new part', [], { marks: [], still: shows.filter(Boolean), parts: p, spare: mark.id, cam: [30, 30] }); };
  // (the sliders stay in the sides, wherever those are. sides: the sides that have theirs)
  const fit = (s, sides) => { const on = l => [...l, ...sides.flatMap(v => l.some(p => p.mesh === 'cabinet_side_' + v) ? all.map(k => Q.slider(v, k)).filter(Boolean) : [])]; return { ...s, done: on(s.done), still: on(s.still), move: s.move.map(m => ({ ...m, pieces: on(m.pieces) })) }; };
  // (a top that only had to come off still has its carry handle)
  const wear = s => { const on = l => l.some(p => p.mesh === 'cabinet_top') ? [...l, ...T.hat()] : l; return { ...s, done: on(s.done), still: on(s.still), move: s.move.map(m => ({ ...m, pieces: on(m.pieces) })) }; };
  const F = id => pick(T.frame(), id), from = (id, sides = SIDES) => { const f = T.frame().filter(s => s.id !== 'feet' && s.id !== 'stand_up'), i = f.findIndex(s => s.id === id); return f.slice(i < 0 ? 0 : i).map(s => fit(again(s), sides)).map(s => kind === 'cabinet_top' ? s : wear(s)); };
  const handle = T.hat(), carryOff = () => handle.length ? ['pin_right', 'pin_left', 'carry_handle'].map(i => rev(pick(T.carry(), i), i === 'carry_handle' ? { title: 'Lift the carry handle out' } : { title: 'Pinch the springy end of the pin and pull the pin toward the middle', until: ['squeeze'] })) : [], carryOn = () => handle.length ? T.carry().map(s => again(s)) : [];
  // a drawer on the table: everything up to a bare bottom, or only as far as asked
  const M = k => T.make(k), step = (k, id) => pick(M(k), id), drawerKind = k => { const x = d.list[k]; return x.cover ? 'cover' : d.ready(x) ? 'whole' : x.made === 'body_front' ? 'body' : x.low ? 'low' : Q.back(k) ? 'five' : 'slim'; };
  const onFront = k => [Q.handle(k), Q.label(k)].filter(Boolean), isFace = p => /^(drawer_face|case_front)/.test(p.mesh), carryOver = (s, k, keep) => ({ ...s, move: s.move.map(m => m.pieces.some(isFace) ? { ...m, pieces: [...m.pieces, ...keep] } : m) });
  // (only: 0 or 1, the left or the right one alone)
  const pinsOff = (k, only) => { const Drawers = root.Drawers, s = step(k, 'pins'); if (!s) return []; const C = Q.pins(k), b = C.map(p => Q.box([p])), on = [0, 1].filter(i => only === undefined || i === only), tall = Drawers.pinKind(d.list[k]) !== 'small', x = b.map((q, i) => i ? q[1][0] : q[0][0]), v = [-1, 1], h = b.map(q => q[0][2] + P.nail[k]), one = only !== undefined;
    // (from behind: beside the wall is the hollow in the fork's back, or the gap in the small pin's end)
    return [rev(s, { only: p => on.some(i => C[i].mesh === p.mesh), arrows: on.map(i => [[x[i] + 3 * v[i], (b[i][0][1] + b[i][1][1]) / 2, h[i]], [x[i] + 40 * v[i], (b[i][0][1] + b[i][1][1]) / 2, h[i]]]), cam: [148, 30], zoom: on.map(i => near([x[i] - 6 * v[i], 2, h[i]], 62, [v[i] * 150, 24], [x[i] - 3 * v[i], 6, h[i]], [x[i] + 22 * v[i], 6, h[i]])), add: onFront(k),
      title: `Look at the front from behind. Beside ${one ? `the ${SIDES[only]} side` : 'each side'} there is a ${tall ? 'hollow in the back' : 'gap in the end'} of the front pin: put a fingernail in and pull the pin outward`})]; },
    pinsOn = (k, only) => { const s = step(k, 'pins'), C = Q.pins(k); return !s ? [] : [only === undefined ? again(s, { add: onFront(k) }) : again(s, { only: p => p.mesh === C[only].mesh, add: onFront(k), title: `Push the new front pin into the ${SIDES[only]} end, the long prong ${/on top/.test(s.title) ? 'on top' : 'below'} and first, until it clicks`, zoom: only ? s.right : s.zoom })]; };
  const frontStep = k => step(k, d.list[k].cover ? 'case_front' : /^(low|slim)$/.test(drawerKind(k)) ? 'ends' : 'front');
  // (keep: what stays on the front: its handle and its label)
  const frontOff = (k, keep = onFront(k)) => {
    return [...pinsOff(k), carryOver(rev(frontStep(k), { only: isFace, title: 'Pull the front straight off' }), k, keep)];
  };
  const frontOn = (k, keep = onFront(k)) => [carryOver(again(frontStep(k), { only: isFace }), k, keep), ...pinsOn(k)];
  const bareFront = k => { const o = [], h = step(k, 'handles') || step(k, 'case_handle'), t = step(k, 'labels'); if (t) o.push(rev(t, { title: 'Push the label up and out' })); if (h) o.push(rev(h, { title: 'Swing the handle straight out, spread its arms a little and pull it off', until: ['spread'], frame: h.frame })); return o; }, dressFront = k => [step(k, 'handles') || step(k, 'case_handle'), step(k, 'labels')].filter(Boolean).map(s => again(s));
  // (1 the bottom is lifted a little, then 2 what hangs on it goes to the rear)
  const lift = k => { const b = Q.box([Q.case(k) ? Q.case(k).floor : Q.floor(k)]), x = (b[0][0] + b[1][0]) / 2, y = (b[0][1] + b[1][1]) / 2, z = b[1][2]; return [{ pts: [[x, y, z + 4], [x, y, z + 40]], n: 1 }]; }, second = s => ({ ...s, move: s.move.map(m => ({ ...m, n: 2 })) });
  // the walls of a drawer in five parts, as far as the back (only: 'back') or all of them, or one side
  const wallsOff = (k, what) => [second(rev(step(k, 'push'), { arrows: (() => { const b = Q.box([Q.side('left', k)]), y = b[0][1] - 4, h = (b[0][2] + b[1][2]) / 2; return [[[b[0][0] + 3, y - 44, h], [b[0][0] + 3, y, h]]]; })(), cam: [28, 32], title: 'Lift the bottom a little and push back and sides 1 cm to the rear', extra: lift(k) })), rev(step(k, 'back'), { title: 'Pull the back up and out' }), ...(what === 'back' ? [] : [rev(step(k, 'sides'), { only: p => what === 'all' || p.mesh.startsWith('drawer_side_' + what), title: what === 'all' ? 'Take both sides off' : 'Take the side off' })])];
  const wallsOn = (k, what) => [...(what === 'back' ? [] : [again(step(k, 'sides'), { only: p => what === 'all' || p.mesh.startsWith('drawer_side_' + what) })]), again(step(k, 'back')), again(step(k, 'push'))];
  const outAnd = (k, mid, more) => [...T.drawersOut([k], more), ...mid, ...T.drawersIn([k])], EMPTY = '. Empty it';
  const everything = { drawers: all };

  if (kase && id === 'foot') return path(d, kit, d.value('feet_style') === 'solid' || !Q.feet.length ? 'cabinet_bottom' : 'tpu_feet');
  if (kase && id === 'words') return path(d, kit, 'labels', k);
  // (its grip has broken off: a pen in the window moves what is left of the bar)
  const broken = (x, y, z) => { const b = L.bar(0), m = b.mesh + ' broken', top = P.cab[3] + 5.6 - b.at[2]; if (!kit.mesh.has(m)) { kit.mesh.set(m, stub(kit.mesh.get(b.mesh), (u, v) => Math.abs(u + b.at[0] - x) < 15 ? top + 0.06 * (u + b.at[0] - x) + 0.15 * (v - y - 4) : 1e9)); kit.mesh.set('pen', pen()); } return { step: { done: [...scene({ lock: true }, 'shut'), ...(L.cover ? [L.cover] : [])], still: [{ ...b, mesh: m }, { ...Q.make('pen', 'bins'), hex: '#4a515b', at: [x - 2, y + 4, P.cab[3] + 5.4] }], move: [] } }; };
  const grip = (shut = false) => { const z = P.cab[3] + P.panel[4], [x, y] = [P.lock[6], P.lock[7]]; return S('unlock', 'Slide the bar to the open padlock. Has the grip broken off? A fingertip or a pen in the window moves the bar too', [], { marks: ['open'], done: [...scene({ lock: true }, 'open'), ...(L.cover ? [L.cover] : [])], move: [{ pieces: [L.bar(shut ? 0 : L.open)], path: [{ t: [shut ? L.open : -L.open, 0, 0] }, home], turn: 0, noArrow: true }], cam: [22, 30], zoom: [shut ? near([x + 4, y + 6, z], 105, [14, 44], [x + 20, y - 15, z], [x - 14, y - 15, z]) : near([x + 4, y + 6, z], 105, [14, 44], [x - 8, y - 15, z], [x + 26, y - 15, z]), ...(shut ? [] : [{ at: [x + 4, y + 6, z + 8], span: 90, cam: [14, 44], ...broken(x, y, z), arrow: { from: [x - 8, y - 15, z], to: [x + 26, y - 15, z] } }])] }); };
  // ---- it is locked
  if (id === 'locked') {
    const low = 0, out1 = Q.drawer(low), v = Q.cab('side_left'), w = Q.cab('side_right');
    const lean = v => { const r = a => [0, 1, 0, a], c = [v < 0 ? P.cab[0] : P.cab[1], 0, P.cab[3]], a = -v * Math.atan(1.6 / T.H) * 180 / Math.PI; return [{ t: [0, 0, 0], r: r(0), c }, { t: [0, 0, 0], r: r(a), c }]; };
    o.push(grip());
    if (L.spring && !T.pegs({}).length) o.push(
      { ...T.backOut({}, 'shut'), title: 'Still locked? The back comes off all the same. Let the rear of the cabinet stand 1 cm over the edge of the table. Thumbs in the hollows, fingers on the top: push the back down until it comes off' },
      T.bottomOut({}, 'shut', true),
      S('spread', 'Pull the two sides apart at the open end, about 2 mm each, and pull the lowest drawer out past the lock. Then the next one', [], { turned: 'over', done: scene({ back: true, bottom: true, left: true, right: true, drawers: [low], sliders: [low] }, 'shut'), move: [go([v], lean(-1), { turn: 0, n: 1, pts: [[P.cab[0] - 8, 20, P.cab[2] + 12], [P.cab[0] - 46, 20, P.cab[2] + 12]] }), go([w], lean(1), { turn: 0, n: 1, pts: [[P.cab[1] + 8, 20, P.cab[2] + 12], [P.cab[1] + 46, 20, P.cab[2] + 12]] }), go(out1, [home, { t: [0, -2 * P.stage[low], 0] }], { turn: 1, n: 2 }), ...(T.slidersOf(low).length ? [go(T.slidersOf(low), [home, { t: [0, -P.stage[low], 0] }], { turn: 1, noArrow: true })] : [])], cam: [208, 26], goto: 'lock_bar' }));
    else say = 'Try the bar first: step 1 costs nothing. If it is stuck, pliers are the last resort with this cabinet: the lock bar breaks, and you print it again'; if (say) o.push(S('break', 'Still locked? This lock lets go only when its bar is broken: break the bar in the window with pliers and push both pieces to the right', ['pliers'], { done: [...scene({ lock: true }, 'shut')], still: [L.bar(0)], move: [], marks: ['open'], cam: [22, 30], zoom: [near([P.lock[6] + 4, P.lock[7] + 6, P.cab[3] + P.panel[4]], 105, [14, 44], [P.lock[6] - 8, P.lock[7] - 15, P.cab[3] + P.panel[4]], [P.lock[6] + 26, P.lock[7] - 15, P.cab[3] + P.panel[4]])], tools: true, goto: 'lock_bar' }));
  } else if (id === 'blade') {
    // (with the lock spring LOCK is up: the broken piece falls to OPEN by itself. With the other one LOCK is down)
    o.push(L.spring ? { ...grip(), title: 'Slide the bar to the open padlock. The broken piece falls down, and the drawers open' } : S('tip', 'Slide the bar to the open padlock and turn the cabinet upside down: the broken piece falls out of the way, and the drawers open', [], { turned: 'over', marks: ['over', 'open'], done: scene({}, 'open'), cam: [208, 24] }));
    o[o.length - 1].goto = 'lock_portal';
  } else if (id === 'stuck') {
    const j = kk === undefined ? top : kk, peg = T.pegs({}).includes(j); if (L) o.push({ ...grip(), title: 'Is the lock open? Slide the bar to the open padlock' });
    if (peg) o.push(...T.drawersOut([j])); else o.push(T.backOut({}), S('push_out', 'Push the drawer out from behind', [], { done: scene({ back: true, drawers: [j] }), move: [go(Q.drawer(j), [home, { t: [0, -P.gd * 0.5, 0] }], { pts: [[P.cx, P.panel[3] + 70, Q.mid(Q.drawer(j))[2]], [P.cx, P.panel[3] + 8, Q.mid(Q.drawer(j))[2]]] })], cam: [146, 20] }), T.backIn({}));
  }
  // ---- cabinet
  else if (kind === 'cabinet_back') o = [T.backOut({}), swap(kind, undefined, [Q.cab('back')]), T.backIn({})];
  else if (kind === 'cabinet_bottom') o = [...T.drawersOut(all), ...(L && L.spring ? [{ ...grip(true), id: 'shut', title: 'Slide the bar to the closed padlock: then the lock frame is out of the way', marks: ['closed'], done: [...scene({ ...everything, lock: true }, 'shut'), ...(L.cover ? [L.cover] : [])] }] : []), T.backOut(everything, L && L.spring ? 'shut' : 'open'), T.bottomOut(everything, L && L.spring ? 'shut' : 'open'), swap(kind, undefined, [Q.cab('bottom')]), T.bottomIn(everything, L && L.spring ? 'shut' : 'open'), { ...T.backIn(everything, L && L.spring ? 'shut' : 'open'), marks: [] }, ...T.drawersIn(all)];
  else if (kind === 'cabinet_top' || kind === 'lock_portal' || kind === 'lock_bar') {      // (the lock bar reaches over the right side: it comes out only with the top)
    o = [...T.drawersOut(all), ...(kind === 'cabinet_top' ? carryOff() : [])]; if (L && L.cover) o.push(T.coverOut(everything)); if (L) o.push(T.frameDown({ ...everything, cover: true })); o.push(T.backOut({ ...everything, cover: true }, L ? 'low' : 'open'), T.topOut({ ...everything, cover: true }));
    if (kind === 'cabinet_top') o.push(swap(kind, undefined, [Q.cab('top'), ...T.spring('open')]), ...from(L ? 'lock_bar' : 'top'), ...carryOn());
    else if (kind === 'lock_bar') o.push(wear(rev(F('lock_bar'), { title: L.spring ? 'Turn the top over and take the lock bar out' : 'Turn the top over, slide the lock bar to the left and take it out', marks: ['over', 'apart'] })), swap(kind, undefined, [L.bar(0)]), ...from('lock_bar'));
    else o.push(rev(F('lock_frame'), { add: T.rail(), title: 'Pull the lock frame up and out' }), swap(kind, undefined, [L.frame(0)]), ...from('lock_frame'));
    o.push(...T.drawersIn(all));
  } else if (/^cabinet_side_/.test(kind)) {
    const s = kind.slice(13), roof = !L, no = { ...everything, sliders: all }, rails = T.rails(all, []), mine = p => p.mesh.startsWith('slider_' + s), other = all.map(k => Q.slider(s === 'left' ? 'right' : 'left', k)).filter(Boolean), piece = [Q.cab('side_' + s)];
    o = [...T.drawersOut(all), ...(rails ? [sliderOff(s, all.filter(k => Q.slider(s, k)), all)] : [])];
    const plus = x => ({ ...x, done: [...x.done, ...other] });
    if (roof) o.push(plus(T.backOut(no)), plus(T.sideOut(s, no, true)), swap(kind, undefined, piece), plus(T.sideIn(s, no, true)), plus({ ...T.backIn(no) }));
    else { if (L.cover) o.push(plus(T.coverOut(no))); o.push(plus(T.frameDown({ ...no, cover: true })), plus(T.backOut({ ...no, cover: true }, 'low')), plus(T.topOut({ ...no, cover: true })), rev(F('lock_frame'), { add: other, title: 'Pull the lock frame up and out' }), plus(T.sideOut(s, { ...no, lock: true }, false)), swap(kind, undefined, piece), plus(T.sideIn(s, { ...no, lock: true }, false)), ...from('lock_frame', [s === 'left' ? 'right' : 'left'])); }
    if (rails) o.push(again(rails, { only: mine, add: [] })); o.push(...T.drawersIn(all));
  }
  // ---- lock
  else if (kind === 'lock_cover') { const no = { drawers: [top] }; o = [...T.drawersOut([top]), T.coverOut(no), swap(kind, undefined, [L.cover]), T.coverIn(no), ...T.drawersIn([top])]; }
  // ---- sliders
  else if (/^slider_/.test(kind)) { const s = kind.slice(7), q = T.rails([kk], T.not([kk])); o = outAnd(kk, [sliderOff(s, [kk], [kk]), swap(kind, kk, [Q.slider(s, kk)]), again(q, { only: p => p.mesh.startsWith('slider_' + s) })]); }
  // ---- small parts on the cabinet
  else if (kind === 'tpu_feet') {
    const printed = Q.printed, foot = Q.feet[0], up = Math.max(26, Math.min(40, T.W * 0.16)), m = Q.mid([foot]), lowest = Q.box([foot])[0][2], rest = scene().filter(p => p !== foot && p.mesh !== foot.mesh), o1 = { turned: 'back', cam: [24, 30], done: rest }, way = [home, { t: [0, 0, -up] }], z = (from, to) => [near([m[0], m[1], lowest - up / 2], up + 40, [24, 20], [m[0], m[1], from], [m[0], m[1], to])];
    o = [S('foot_out', printed ? 'Lay the cabinet on its back. Pull the rest of the foot out of its hollow' : 'Lay the cabinet on its back and pull the foot out', [], { ...o1, move: [go([foot], way, { noArrow: true })], zoom: z(lowest - 2, lowest - up + 2) }), swap(kind, undefined, [foot], printed ? 'The new foot is one that is pushed in, of the same shape: it goes into the same hollow' : ''), S('foot_in', 'Push the new foot in', [], { ...o1, marks: [], move: [{ pieces: [foot], path: backward(way), turn: 0, noArrow: true }], zoom: z(lowest - up + 2, lowest - 2).flatMap(q => [q, { ...q, t: 1, arrow: undefined, ok: true }]) })];
  } else if (kind === 'carry_handle' || kind === 'ch_dowel') {
    const c = T.carry(), pin = pick(c, 'pin_right'), off = carryOff();
    o = kind === 'carry_handle' ? [...off, swap(kind, undefined, [Q.one('carry_handle', 'carry_handle')]), ...carryOn()] : [off[0], swap(kind, undefined, [Q.one('pin_right', 'ch_dowel')]), again(pin)];
  } else if (/^(floor_base|base_foot|base_shim)$/.test(kind)) {
    const r = T.some({ show: ['ring', 'base'], had: all }), lift = rev(pick(r, 'base'), { title: 'Take the drawers out if they are heavy, and lift the cabinet off its base' }), on = again(pick(r, 'base')), feet = pick(r, 'base_feet'), one = Q.base[0], only = x => ({ ...x, done: [...x.done, ...x.still, ...x.move.flatMap(m => m.pieces.slice(1))], still: [], move: x.move.map(m => ({ ...m, pieces: m.pieces.slice(0, 1) })) });
    o = kind === 'floor_base' ? [lift, rev(feet, { title: 'Turn the base over and pull its feet out', marks: ['over', 'apart'] }), swap(kind, undefined, [Q.one('floor_base', 'floor_base')]), again(feet), on] : kind === 'base_foot' ? [lift, only(rev(feet, { title: 'Turn the base over and pull the foot out', marks: ['over', 'apart'] })), swap(d.plan.find(e => lump(e) === 'base_foot').part, undefined, [one]), only(again(feet)), on] : [lift, swap(kind, undefined, [Q.one('base_shim', 'floor_base')]), again(pick(r, 'base_shims')), on];
  } else if (/^sbs_/.test(kind)) {
    const r = T.some({ show: ['keys'], had: all }), s = r.find(s => s.parts.some(p => p.i >= 0 && d.plan[p.i].part === kind)), show = s.parts.find(p => d.plan[p.i].part === kind).show;
    o = [{ ...rev(s, { title: 'Lift the key out with a small screwdriver in its notch', until: ['driver'] }), tools: true }, swap(kind, undefined, [show]), again(s)];
  }
  // ---- small parts on a drawer
  else if (kind === 'labels') o = [rev(step(kk, 'labels'), { title: 'Pull the drawer open. Push the label up and out' }), swap(kind, kk, [Q.label(kk)], 'Here is the new label'), again(step(kk, 'labels'))];
  else if (kind === 'handles' || kind === 'cover_handle') { const s = step(kk, 'handles') || step(kk, 'case_handle'); o = [rev(s, { title: 'Pull the drawer open. Swing the handle straight out, spread its arms a little and pull it off', until: ['spread'], add: [Q.label(kk)].filter(Boolean) }), swap(kind, kk, [Q.handle(kk) || Q.case(kk).handle]), again(s, { add: [Q.label(kk)].filter(Boolean) })]; }
  else if (/^(front|cover)_pin/.test(kind)) { const i = /right$/.test(kind) ? 1 : 0; o = [...pinsOff(kk, i).map(s => ({ ...s, title: 'Pull the drawer open. ' + s.title })), swap(kind, kk, [Q.pins(kk)[i]], kind === 'front_pin' ? 'Here is the new front pin. It fits both ends' : ''), ...pinsOn(kk, i)]; }
  else if (kind === 'bin' || kind === 'bin_labels') { const s = X.steps.find(s => s.id === (kind === 'bin' ? 'bins' : 'bin_labels') || bare(s) === 'bins' && kind === 'bin'), q = X.inventory.find(q => q.i >= 0 && lump(d.plan[q.i]) === kind), part = d.plan[q.i].part; o = kind === 'bin' ? [swap(part, undefined, [q.show], 'A bin is one piece: take the old one out and put the new one in')] : [rev(s, { title: 'Push the label out of the bin to the rear' }), swap(part, undefined, [q.show]), again(s)]; }
  // (the cover's latches as parts of their own: they go in and out as their step in instructions.js says, case_latch)
  else if (kind === 'cover_latch' && step(kk, 'case_latch')) { const s = step(kk, 'case_latch'), C = Q.case(kk), only = p => p.mesh === C.latch_left.mesh, add = [C.floor, C.left, C.right, C.front, ...Q.pins(kk)]; o = [rev(s, { only, add, title: 'Pull the drawer open. Lift the latch until it stands up, slanted, and pull it straight up and out of the cover', zoom: s.zoom.slice(0, 1).map(q => ({ ...q, t: 0.8, arrow: { from: q.arrow.to, to: q.arrow.from } })) }), swap(kind, kk, [C.latch_left], 'Here is the new latch. Both are alike'), again(s, { only, add })]; }
  // ---- drawers
  else if (/^(drawer|cover)_/.test(kind)) {
    const t = drawerKind(kk), side = (/_side_(left|right)$/.exec(kind) || [])[1];
    if (t === 'whole') o = outAnd(kk, [...(step(kk, 'labels') ? [rev(step(kk, 'labels'), { title: 'Push the label up and out: the new drawer gets it' })] : []), ...(step(kk, 'handles') ? [rev(step(kk, 'handles'), { title: 'Swing the handle straight out, spread its arms a little and pull it off: the new drawer gets it', until: ['spread'] })] : []), swap(kind, kk, [Q.floor(kk)], 'This drawer is one piece: the whole drawer is printed again'), ...dressFront(kk)], EMPTY);
    else if (kind === 'drawer_face' || kind === 'cover_front') { const s = frontStep(kk), f = s.move.find(m => m.pieces.some(isFace)).pieces.filter(isFace); o = outAnd(kk, [...bareFront(kk), ...frontOff(kk, []), swap(kind, kk, f), ...frontOn(kk, []), ...dressFront(kk)]); }
    else if (t === 'body') o = outAnd(kk, [...frontOff(kk), swap(kind, kk, [Q.floor(kk)], 'Bottom, sides and back are one piece: it is printed again as a whole'), ...frontOn(kk)], EMPTY);
    else if (t === 'five') { const what = kind === 'drawer_back' ? 'back' : side || 'all', props = kind === 'drawer_floor' && step(kk, 'supports'); o = outAnd(kk, [...frontOff(kk), ...wallsOff(kk, what), swap(kind, kk, [kind === 'drawer_back' ? Q.back(kk) : side ? Q.side(side, kk) : Q.floor(kk)]), ...(props ? [again(props)] : []), ...wallsOn(kk, what), ...frontOn(kk)], EMPTY); }
    else if (t === 'low') { const s = step(kk, 'sides'), only = p => !side || p.mesh.startsWith('drawer_side_' + side); o = outAnd(kk, [...frontOff(kk), rev(s, { only, title: `Push the ${side ? 'side' : 'two sides'} 2 cm to the front and take ${side ? 'it' : 'them'} off`, zoom: s.zoom.slice(0, 1).map(q => ({ ...q, t: 0.4, arrow: undefined })) }), swap(kind, kk, [side ? Q.side(side, kk) : Q.floor(kk)]), again(s, { only }), ...frontOn(kk)], EMPTY); }
    else if (t === 'slim') o = outAnd(kk, [...frontOff(kk), swap(kind, kk, [Q.floor(kk), Q.side('left', kk), Q.side('right', kk)], 'The sides of a slim drawer do not come off its bottom. Print the bottom and both sides again. The front stays', ['drawer_floor', 'drawer_side_left', 'drawer_side_right']), again(step(kk, 'sides')), ...frontOn(kk)], EMPTY);
    else { // with a sliding cover
      const C = Q.case(kk), cov = step(kk, 'case_cover'), half = step(kk, 'case_half'), sides = step(kk, 'case_sides'), deep = !/^cover_(slats|latch)/.test(kind), only = p => !side || p.mesh === C[side].mesh, shut = { ...rev(cov, { title: 'Pull the cover out to the front' }) };
      o = outAnd(kk, [...frontOff(kk), shut, ...(deep ? [second(rev(sides, { only, title: `Lift the bottom a little, push the ${side ? 'side' : 'two sides'} 1 cm to the rear and take ${side ? 'it' : 'them'} off`, extra: lift(kk) }))] : []), swap(kind, kk, [deep ? side ? C[side] : C.floor : C.slats], deep ? '' : step(kk, 'case_latch') ? '' : 'The cover is one piece: the whole cover is printed again'), ...(deep ? [again(sides, { only })] : []), again(cov), again(half), ...frontOn(kk)], EMPTY);
    }
  } else throw new Error(`no way to ${id}`);
  // a slider: pulled out as far as it goes, then its rear lever, from inside. ks: of these drawers (one picture), gone: drawers that are out
  function sliderOff(s, ks, gone) {
    const j = ks[ks.length - 1], p = Q.slider(s, j), b = Q.box([p]), v = s === 'left' ? -1 : 1, st = P.stage[j], [ly, lz] = P.lever[j], y = b[1][1] - (ly - b[0][1]) - st, x = v < 0 ? b[1][0] : b[0][0], thin = d.list[j].type === 'thin', a = [x, y, lz];
    return S('slider_off', `Pull the ${s} slider out until it stops. Reach into the cabinet, ${thin ? 'press' : 'lift'} the lever at the slider's rear end, and pull the slider out`, [], { times: ks.length > 1 ? ks.length : 0, done: scene({ drawers: gone, sliders: gone.filter(k => ks.includes(k)) }).concat(ks.flatMap(k => [Q.slider(s === 'left' ? 'right' : 'left', k), k === j ? null : Q.slider(s, k)]).filter(Boolean)), move: [go([p], [{ t: [0, -st, 0] }, { t: [0, -P.gd * 1.06, 0] }])], cam: [-v * 30, 22], zoom: [near(a, 76, [-v * 40, 16], [x, y, lz - 30], [x, y, lz - 5])] });
  }

  // another cabinet that stands on this one or beside it
  const many = root.Project && root.Project.now && root.Project.cabs().length > 1;
  if (!kase && many && /^(cabinet_|tpu_feet|floor_base|base_|lock_portal)/.test(kind)) o.unshift(...T.alone());
  const from0 = l => { const t = Math.min(...l.map(m => m.turn || 0)); return t > 0 ? l.map(m => ({ ...m, turn: (m.turn || 0) - t })) : l; };      // (one of two is left: it is the first now)
  o = o.filter(Boolean).map((s, i) => ({ ...s, move: from0(s.move), no: i + 1, kind: 'build', parts: s.parts || [], marks: s.marks || [] }));
  for (const s of o) for (const p of s.parts) { p.name = p.name || (lump(d.plan[p.i]) === 'labels' ? 'LABEL' : I.plain(d.plan[p.i].name)); }
  const name = kase ? kase.title : tile ? tile.name : 'FOOT';
  return { ...X, steps: o, inventory: mark.parts, tools: o.some(s => s.tools), say: say || ((o.find(s => s.id === 'new' && s.title !== 'Here is the new part') || {}).title || ''), part: mark.id, all: mark.parts.length > 1 ? mark.parts.map(q => idOf(d.plan[q.i].part, ofDrawer(d.plan[q.i]) ? kk : undefined)) : [mark.id], name, ks: id === 'stuck' ? all.slice().reverse() : tile && !kase ? tile.ks : [], k: id === 'stuck' && kk === undefined ? top : kk, title: name };
}

// ---------------------------------------------------------------- the one new part
const canPrint = () => !!(root.SparePart && root.SparePart.open), print = (id, all = [id]) => { if (canPrint()) root.SparePart.open(id, all); };
root.Repair = { list, path, print, canPrint };
})(window);
