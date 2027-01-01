// "Something broke?": for every printed part of a cabinet the way to get exactly that one out and the new one in, with only the parts that have to come off.
//   Repair.list(d, kit)            what can be picked: { cases: [{ id, title }], groups: [{ title, tiles: [{ id, name, more, show, ks }] }] }; a tile's ks: the drawers with this very part
//   Repair.path(d, kit, id, k)     the steps for it, in the shape Instructions.steps() gives: { steps, part, ... }. k: of which drawer
//   Repair.print(id)               the way on to the one new part. The page's own dialog for it, if it has one:   window.SparePart.open(id, all)
//                                  id: the part as partsPlan() calls it, and its drawer: "cabinet_top", "drawer_face@2", "slider_left@0", "labels@1", "tpu_feet". all: every part that has to be printed again with it, [id] or more (a slim drawer: bottom and both sides)
// (d, kit: of Instructions.design and .build, the whole design)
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
  return { ...s, kind: 'build', times: 0, parts: [], zoom: [], show: 0, marks: ['apart'], done: [...s.done, ...s.still, ...gone, ...add], still: [], move: s.move.filter(m => m.pieces.some(only)).map(({ pts, more: x, n, ...m }) => ({ ...m, path: backward(m.path), turn: last - (m.turn || 0), away: true, ...(pts ? { noArrow: true } : {}) })).map((m, i) => o.arrows && o.arrows[i] ? { ...m, noArrow: false, pts: o.arrows[i] } : m), ...more };
}
// the same step again, for a part that comes back or a new one. fresh: the new part's pieces have their picture in the step
const again = (s, o = {}) => { const { add = [], only = () => true, ...more } = o, rest = s.move.filter(m => !m.pieces.some(only)).flatMap(m => m.pieces); return { ...s, kind: 'build', times: 0, parts: [], done: [...s.done, ...rest, ...add], move: s.move.filter(m => m.pieces.some(only)), ...more }; };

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
  const S = (id, title, note, o) => ({ id, title, note, kind: 'build', times: 0, done: [], still: [], move: [], zoom: [], marks: ['apart'], cam: [30, 26], show: 0, turned: '', parts: [], ...o }), go = (pieces, path, o = {}) => ({ pieces, path, turn: 0, away: true, ...o }), home = { t: [0, 0, 0] };
  const long = Math.max(34, Math.min(70, Math.max(W, D) * 0.17)), out = Math.max(55, Math.min(110, W * 0.4)), press = low => { const [y0, x0, x1, t0, t1, y1, b0, b1] = P.press; return [[x0, low ? b0 : t0], [x1, low ? b1 : t1]].filter(q => q[1]).map(q => [q[0], low ? y1 : y0, low ? cz0 : cz1]); };
  const near = (at, span, cam, from, to, o = {}) => ({ at, span, cam, t: 0, arrow: { from, to }, ...o });

  // ---- the drawers out, and in again
  const wayOut = k => { const x = d.list[k]; return x.slides !== 'simple' ? x.type === 'thin' ? 'thin rails' : 'rails' : x.type === 'thin' ? 'thin' : 'simple'; };
  const drawersOut = (ks, more = '') => { const o = [], left = [...ks].sort((a, b) => b - a), gone = []; while (left.length) { const way = wayOut(left[0]), same = left.filter(k => wayOut(k) === way), k = same[0]; for (const s of take(k, not([...gone, k]))) o.push({ ...s, kind: 'build', times: same.length > 1 ? same.length : 0, title: s.title + more }); gone.push(...same); for (const k of same) left.splice(left.indexOf(k), 1); } return o; };
  const drawersIn = ks => { const s = put(ks, not(ks)); return [{ ...s, parts: [] }]; };

  // ---- the cabinet's back. It comes off with the drawers in: the rear of the cabinet stands over the edge of the table
  const table = () => { if (!kit.mesh.has('table')) kit.mesh.set('table', slab([px0 - 60, py0 - 40, Q.box([Q.cab('bottom'), ...Q.feet])[0][2] - 12], [px1 + 60, Q.box([Q.cab('back')])[0][1] - 9, Q.box([Q.cab('bottom'), ...Q.feet])[0][2]])); return { ...Q.make('table', 'bins'), hex: '#d9c3a0' }; };
  const backWay = () => pick(frame(), 'back').move[0].path, thumbs = () => P.hollows.map(x => near([x, py1, cz1 - 8], 70, [150, 24], [x, py1 + 6, cz1 + 24], [x, py1 + 6, cz1 - 2])).slice(0, 2);
  const open2 = no => pegs(no).length ? 'Pull the drawers without sliders open a little. ' : '', backOut = (no, at) => S('back_off', open2(no) + 'Let the rear of the cabinet stand 1 cm over the edge of the table. Thumbs in the hollows of the back, fingers on the top: push the back down until it comes off', open2(no) + 'Rear 1 cm over the edge of the table. Push the back down', { done: [table(), ...scene({ ...no, back: true }, at)], move: [go([Q.cab('back')], backward(backWay()), { corner: long })], cam: [146, 20], zoom: thumbs() });
  const backIn = (no, at) => { const empty = (no.drawers || []).length === d.n; return empty ? again(pick(frame(), 'back'), { marks: ['over'], done: scene({ ...no, back: true }, at) }) : S('back', 'Hold the back behind the cabinet, a little too low. One hand on the top, push the back up until it clicks', 'Until it clicks. It locks the cabinet', { marks: [], done: [table(), ...scene({ ...no, back: true }, at)], move: [{ pieces: [Q.cab('back')], path: backWay(), turn: 0, corner: long }], cam: [146, 20] }); };

  // ---- the lock. Its cover from below, its frame down and up, all through the open front
  const coverWay = () => pick(frame(), 'lock_cover').move[0].path, below = [22, -28], coverEnds = () => { const b = Q.box([L.cover]); return { b, y: (b[0][1] + b[1][1]) / 2, z: b[0][2] }; };
  const coverOut = no => { const { b, y, z } = coverEnds(); return S('cover_off', 'From below: a fingernail into the opening of the lock cover, over the ledge behind it, and pull down. Push the cover to the right. It stops: pull the second springy part down too and push on. Then it comes out to the front', 'Springy part down, push to the right. Then the second one', { done: scene({ ...no, cover: true }), move: [go([L.cover], backward(coverWay()), { pts: [[b[0][0] - 40, y, z], [b[0][0] - 5, y, z]], n: 1, more: [{ pts: [[P.cx, b[0][1] - 6, z - 6], [P.cx, b[0][1] - 50, z - 6]], n: 2 }] })], cam: below }); };
  const coverIn = no => S('cover_on', 'Press the lock cover flat up, a little to the right of its place, and push it to the left until both springy parts are level again', 'Until both springy parts are level', { marks: [], done: scene({ ...no, cover: true }), move: pick(frame(), 'lock_cover').move, cam: below });
  // (seat: where the bar stands when the frame goes into it: at the open padlock with a lock spring, just beside the closed one with the other lock)
  const held = () => L.frame(L.seat), lowWay = () => [{ t: L.low.at.map((v, i) => v - held().at[i]) }, home], ends = f => { if (!L) return []; const b = Q.box([held()]); return [b[0][0] + 14, b[1][0] - 14].map(x => f([x, b[0][1] - 4, b[1][2]])); };
  const pull = ends(([x, y, z]) => [[x, y, z], [x, y, z - 32]]);
  const frameDown = no => S('frame_down', `Slide the bar ${L.spring ? 'to the open padlock' : 'to the closed padlock, and 2 mm back'}. Pull the lock frame down at both ends until it holds`, `${L.spring ? '' : 'The bar 2 mm beside the closed padlock. '}Down at both ends, until it holds`, { marks: ['apart', L.spring ? 'open' : 'closed'], done: [...scene({ ...no, lock: true }), L.bar(L.seat)], move: [go([held()], backward(lowWay()), { pts: pull[0], more: [{ pts: pull[1] }] })], cam: [22, -14] });

  // ---- top, sides, bottom: they say PRESS
  const pressTop = () => press(false).map(([x, y, z]) => near([x, y, z - 6], 76, [x < P.cx ? 26 : -26, -30], [x, y, z - 34], [x, y, z - 3]));
  const topOut = no => S('top_off', 'Both thumbs on the word PRESS under the top, the fingers on its front edge: press, pull the top 6 mm to the front, and lift it off', 'Press both, pull the top forward, lift it off', { done: [...scene({ ...no, top: true, back: true, lock: true }), ...(L ? [L.low] : [])], move: [go([Q.cab('top'), ...spring('open'), ...(L ? [L.bar(L.seat)] : []), ...hat()], [home, { t: [0, -MV.top, 0], at: 0.35 }, { t: [0, -MV.top, out], at: 1 }], { corner: long })], cam: [30, 24], zoom: pressTop() });
  const sideWay = (v, over) => over ? [home, { t: [0, MV.side, 0], at: 0.35 }, { t: [v * out, MV.side, 0], at: 1 }] : backward(pick(frame(), 'walls').move[0].path);
  const pressLow = v => press(true).filter(q => !v || (q[0] < P.cx ? -1 : 1) === v).map(([x, y, z]) => near([x, y, z + 6], 76, [x < P.cx ? 26 : -26, 40], [x, y, z + 34], [x, y, z + 3]));
  const sideOut = (s, no, roof) => { const v = s === 'left' ? -1 : 1; return S('side_off', `Press where the bottom says PRESS${roof ? ', and the top on the same side' : ''}, push the side 6 mm to the rear, and take it off ${roof ? 'sideways' : 'upward'}`, `Press, push it to the rear, then ${roof ? 'sideways' : 'up'}`, { done: scene({ ...no, back: true, [s]: true, ...(roof ? {} : { top: true }) }), move: [go([Q.cab('side_' + s)], sideWay(v, roof), { corner: long })], cam: [v * 34, 26], zoom: pressLow(v) }); };
  const sideIn = (s, no, roof) => { const v = s === 'left' ? -1 : 1; return S('side_on', `Hold the side against ${roof ? 'bottom and top' : 'the bottom'}, a little too far back, and push it forward until it clicks`, 'Until it clicks', { marks: [], done: scene({ ...no, back: true, [s]: true, ...(roof ? {} : { top: true }) }), move: [{ pieces: [Q.cab('side_' + s)], path: backward(sideWay(v, roof)), turn: 0, corner: long }], cam: [v * 34, 26] }); };
  // (the bottom is on top then. Firmly: without the back it lets go at a firm pull, also where nobody can reach PRESS)
  const low = [Q.cab('bottom'), ...Q.feet], lowPath = () => [home, { t: [0, -MV.side, 0], at: 0.35 }, { t: [0, -MV.side, -out], at: 1 }];
  const bottomOut = (no, at, firm) => S('bottom_off', firm ? 'Turn the cabinet upside down. Pull the bottom firmly to the front, left and right, until it has come 6 mm. Then lift it off' : 'Turn the cabinet upside down. Through the front press where the bottom says PRESS, pull the bottom 6 mm to the front, and lift it off', firm ? 'Pull firmly to the front, then lift it off' : 'Press both, pull it to the front, lift it off', { turned: 'over', marks: ['apart', 'over'], done: scene({ ...no, back: true, bottom: true }, at), move: [go(low, lowPath(), { corner: long })], cam: [214, 26], zoom: firm ? [] : press(true).map(([x, y, z]) => near([x, y, z + 6], 76, [x < P.cx ? 206 : 154, -30], [x, y, z + 34], [x, y, z + 3])) });
  const bottomIn = (no, at) => S('bottom_on', 'Set the bottom on, a little too far to the front, and push it to the rear until it clicks', 'Until it clicks', { turned: 'over', marks: [], done: scene({ ...no, back: true, bottom: true }, at), move: [{ pieces: low, path: backward(lowPath()), turn: 0, corner: long }], cam: [214, 26] });

  return { X, Q, P, MV, L, d, kit, all, top, W, D, H, out, long, frame, make, carry, some, pick, not, take, put, rails, slidersOf, lockOf, spring, scene, rail, S, go, home, near, drawersOut, drawersIn, backOut, backIn, pegs, coverOut, coverIn, frameDown, topOut, sideOut, sideIn, bottomOut, bottomIn, table, hat };
}
// a box as a mesh (the table)
function slab(a, b) {
  const p = [], n = [], ix = []; for (let ax = 0; ax < 3; ax++) for (const s of [0, 1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, at = p.length / 3; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const q = [0, 0, 0], m = [0, 0, 0, 0]; q[ax] = s ? b[ax] : a[ax]; q[u] = i ? b[u] : a[u]; q[v] = j ? b[v] : a[v]; m[ax] = s ? 127 : -127; p.push(...q); n.push(...m); } ix.push(...(s ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map(i => i + at)); }
  return { position: Float32Array.from(p), normal: Int8Array.from(n), index: Uint16Array.from(ix), box: [[...a], [...b]] };
}

// ---------------------------------------------------------------- what can be picked
const DRAWER = /^(drawer_|cover_|front_clip|handles|labels|slider_)/, LOCK = /^lock_/, SMALL = /^(front_clip|handles|labels|tpu_feet|base_foot|base_shim|sbs_|ch_dowel|carry_handle|cover_latch)/, BIN = /^bin/;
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
  const C = /^cover_/.test(part) && Q.case(k); if (C) return C[{ cover_floor: 'floor', cover_side_left: 'left', cover_side_right: 'right', cover_front: 'front', cover_slats: 'slats', cover_latch: 'latch_left', cover_handle: 'handle' }[part] || 'slats'];
  return part === 'drawer_floor' || part === 'drawer_body' ? Q.floor(k) : /^drawer_side_/.test(part) ? Q.side(part.slice(12), k) : part === 'drawer_back' ? Q.back(k) : part === 'drawer_face' ? Q.face(k) : part === 'front_clip' ? Q.clips(k)[0] : /^slider_/.test(part) ? Q.slider(part.slice(7), k) : part === 'handles' ? Q.handle(k) : part === 'labels' ? Q.label(k) : null;
}

// ---------------------------------------------------------------- the way to one part
function path(d, kit, id, k) {
  const T = tools(d, kit), { X, Q, P, MV, L, S, go, home, near, scene, pick, all, top } = T, l = list(d, kit), kase = l.cases.find(c => c.id === id);
  const kind = id.replace(/@.*/, ''), tile = l.tiles.find(t => t.id === id) || l.tiles.find(t => t.part === kind), kk = k !== undefined ? k : /@/.test(id) ? +id.split('@')[1] : tile && tile.ks[0];
  let o = [], say = ''; const mark = { parts: [], id: '' };      // (say: what has to be known before the first step)
  const fits = (e, n) => ofDrawer(e) ? (e.ks || [e.drawer]).includes(n) : e.one !== undefined ? e.one === n : e.label !== undefined ? e.label === n : true;
  const swap = (part, n, shows, title, note, names) => { const p = (names || [part]).map((x, j) => ({ i: d.plan.findIndex(e => (e.part === x || lump(e) === x || e.part.replace(/_plate$/, '') === x) && fits(e, n)), n: 1, show: shows[j] || shows[0] })).filter(q => q.i >= 0 && q.show); mark.id = idOf(part, n); mark.parts = p; return S('new', title || 'Here is the new part', note || '', { marks: [], still: shows.filter(Boolean), parts: p, spare: mark.id, cam: [30, 30] }); };
  // (the sliders stay in the sides, wherever those are. sides: the sides that have theirs)
  const fit = (s, sides) => { const on = l => [...l, ...sides.flatMap(v => l.some(p => p.mesh === 'cabinet_side_' + v) ? all.map(k => Q.slider(v, k)).filter(Boolean) : [])]; return { ...s, done: on(s.done), still: on(s.still), move: s.move.map(m => ({ ...m, pieces: on(m.pieces) })) }; };
  // (a top that only had to come off still has its carry handle)
  const wear = s => { const on = l => l.some(p => p.mesh === 'cabinet_top') ? [...l, ...T.hat()] : l; return { ...s, done: on(s.done), still: on(s.still), move: s.move.map(m => ({ ...m, pieces: on(m.pieces) })) }; };
  const F = id => pick(T.frame(), id), from = (id, sides = SIDES) => { const f = T.frame().filter(s => s.id !== 'feet' && s.id !== 'stand_up'), i = f.findIndex(s => s.id === id); return f.slice(i < 0 ? 0 : i).map(s => fit(again(s), sides)).map(s => kind === 'cabinet_top' ? s : wear(s)); };
  const handle = T.hat(), carryOff = () => handle.length ? ['pin_right', 'pin_left', 'carry_handle'].map(i => rev(pick(T.carry(), i), i === 'carry_handle' ? { title: 'Lift the carry handle out', note: '' } : { title: 'Pinch the springy end of the pin and pull the pin toward the middle', note: 'Pinch its end, pull it to the middle' })) : [], carryOn = () => handle.length ? T.carry().map(s => again(s)) : [];
  // a drawer on the table: everything up to a bare bottom, or only as far as asked
  const M = k => T.make(k), step = (k, id) => pick(M(k), id), drawerKind = k => { const x = d.list[k]; return x.cover ? 'cover' : d.ready(x) ? 'whole' : x.made === 'body_front' ? 'body' : x.low ? 'low' : Q.back(k) ? 'five' : 'slim'; };
  const onFront = k => [Q.handle(k), Q.label(k)].filter(Boolean), isFace = p => /^(drawer_face|case_front)/.test(p.mesh), carryOver = (s, k, keep) => ({ ...s, move: s.move.map(m => m.pieces.some(isFace) ? { ...m, pieces: [...m.pieces, ...keep] } : m) });
  const clipsOff = k => { const s = step(k, 'clips'); if (!s) return []; const b = [...Q.clips(k)].map(p => Q.box([p])), y = b.map(q => (q[0][1] + q[1][1]) / 2), z = b.map(q => (q[0][2] + q[1][2]) / 2), x = [b[0][0][0], b[1] ? b[1][1][0] : 0], pull = [0, 1].map(i => [[x[i] + (i ? 3 : -3), y[i], z[i]], [x[i] + (i ? 40 : -40), y[i], z[i]]]);
    return [rev(s, { arrows: pull, zoom: [near([x[0], y[0], z[0]], 74, [-38, 20], [x[0] - 3, y[0], z[0]], [x[0] - 28, y[0], z[0]])], add: onFront(k), title: 'A fingernail into the notch at each end of the front, and pull the front clip out', note: 'Fingernail in the notch, pull' })]; }, clipsOn = k => { const s = step(k, 'clips'); return s ? [again(s, { add: onFront(k) })] : []; };
  const frontStep = k => step(k, d.list[k].cover ? 'case_front' : /^(low|slim)$/.test(drawerKind(k)) ? 'ends' : 'front');
  // (keep: what stays on the front: its handle and its label)
  const frontOff = (k, keep = onFront(k)) => {
    const s = frontStep(k), kind = drawerKind(k), face = s.move.find(m => m.pieces.some(isFace)).pieces[0], rest = [...s.done, ...s.still], z = Q.box([face]);
    if (/^(low|slim)$/.test(kind)) { const at = [-12, 2, (z[0][2] + z[1][2]) / 2]; return [carryOver(rev(s, { only: isFace, title: 'Behind the left end of the front is a tongue that says PRESS. Press it in, push the front to the right, and take it off', note: 'Press the tongue, push the front to the right', cam: [-148, 30], zoom: [near(at, 66, [-150, 26], [at[0], at[1] + 32, at[2]], [at[0], at[1] + 3, at[2]])] }), k, keep)]; }
    const zz = (d.list[k].cover ? z[1][2] - 12 : P.prop[k] - 7);
    return [...clipsOff(k), S('fins', 'Look at the front from behind. At each end stands a fin with the word OPEN. Push it away from the drawer with a fingernail and lift that end a little: it stays up. Then the other end', 'Push the fin outward and lift that end a little. Then the other end', { done: rest, move: [go([face, ...keep], [home, { t: [0, 0, 0.5] }], { noArrow: true })], cam: [148, 34], zoom: SIDES.map((_, i) => { const v = i ? 1 : -1, x = i ? P.gw + 12 : -12; return near([x, 4, zz], 62, [v * 150, 30], [x - v * 2, 12, zz], [x + v * 15, 12, zz]); }) }),
      carryOver(rev(s, { title: 'Lift the whole front and take it off', note: '' }), k, keep)];
  };
  const frontOn = (k, keep = onFront(k)) => [carryOver(again(frontStep(k), { only: isFace }), k, keep), ...clipsOn(k)];
  const bareFront = k => { const o = [], h = step(k, 'handles') || step(k, 'case_handle'), t = step(k, 'labels'); if (t) o.push(rev(t, { title: 'Push the label up and out', note: '' })); if (h) o.push(rev(h, { title: 'Swing the handle straight out, spread its arms a little and pull it off', note: 'Straight out, arms apart, pull', frame: h.frame })); return o; }, dressFront = k => [step(k, 'handles') || step(k, 'case_handle'), step(k, 'labels')].filter(Boolean).map(s => again(s));
  // the walls of a drawer in five parts, as far as the back (only: 'back') or all of them, or one side
  const wallsOff = (k, what) => [rev(step(k, 'push'), { arrows: (() => { const b = Q.box([Q.side('left', k)]), y = b[0][1] - 4, h = (b[0][2] + b[1][2]) / 2; return [[[b[0][0] + 3, y - 44, h], [b[0][0] + 3, y, h]]]; })(), cam: [28, 32], title: 'Lift the bottom a little and push back and sides 1 cm to the rear', note: 'Lift the bottom a little first' }), rev(step(k, 'back'), { title: 'Pull the back up and out', note: '' }), ...(what === 'back' ? [] : [rev(step(k, 'sides'), { only: p => what === 'all' || p.mesh.startsWith('drawer_side_' + what), title: what === 'all' ? 'Take both sides off' : 'Take the side off', note: '' })])];
  const wallsOn = (k, what) => [...(what === 'back' ? [] : [again(step(k, 'sides'), { only: p => what === 'all' || p.mesh.startsWith('drawer_side_' + what) })]), again(step(k, 'back')), again(step(k, 'push'))];
  const outAnd = (k, mid, more) => [...T.drawersOut([k], more), ...mid, ...T.drawersIn([k])], EMPTY = '. Empty it';
  const everything = { drawers: all };

  if (kase && id === 'foot') return path(d, kit, d.value('feet_style') === 'solid' || !Q.feet.length ? 'cabinet_bottom' : 'tpu_feet');
  if (kase && id === 'words') return path(d, kit, 'labels', k);
  const grip = (shut = false) => { const z = P.cab[3] + P.panel[4], [x, y] = [P.lock[6], P.lock[7]]; return S('unlock', 'Slide the bar to the open padlock. Has the grip broken off? A fingertip or a pen in the window moves the bar too', 'With a fingertip or a pen in the window', { marks: ['open'], done: [...scene({ lock: true }, 'open'), ...(L.cover ? [L.cover] : [])], move: [{ pieces: [L.bar(shut ? 0 : L.open)], path: [{ t: [shut ? L.open : -L.open, 0, 0] }, home], turn: 0, noArrow: true }], cam: [22, 30], zoom: [shut ? near([x + 4, y + 6, z], 105, [14, 44], [x + 20, y - 15, z], [x - 14, y - 15, z]) : near([x + 4, y + 6, z], 105, [14, 44], [x - 8, y - 15, z], [x + 26, y - 15, z])] }); };
  // ---- it is locked
  if (id === 'locked') {
    const low = 0, out1 = Q.drawer(low), v = Q.cab('side_left'), w = Q.cab('side_right');
    const lean = v => { const r = a => [0, 1, 0, a], c = [v < 0 ? P.cab[0] : P.cab[1], 0, P.cab[3]], a = -v * Math.atan(1.6 / T.H) * 180 / Math.PI; return [{ t: [0, 0, 0], r: r(0), c }, { t: [0, 0, 0], r: r(a), c }]; };
    o.push(grip());
    if (L.spring && !T.pegs({}).length) o.push(
      { ...T.backOut({}, 'shut'), title: 'Still locked? The back comes off all the same. Let the rear of the cabinet stand 1 cm over the edge of the table. Thumbs in the hollows, fingers on the top: push the back down until it comes off', note: 'Still locked? Push the back down, then it comes off' },
      T.bottomOut({}, 'shut', true),
      S('spread', 'Pull the two sides apart at the open end, about 2 mm each, and pull the lowest drawer out past the lock. Then the next one', 'Sides 2 mm apart, lowest drawer first', { turned: 'over', done: scene({ back: true, bottom: true, left: true, right: true, drawers: [low], sliders: [low] }, 'shut'), move: [go([v], lean(-1), { turn: 0, pts: [[P.cab[0] - 8, 20, P.cab[2] + 12], [P.cab[0] - 46, 20, P.cab[2] + 12]] }), go([w], lean(1), { turn: 0, pts: [[P.cab[1] + 8, 20, P.cab[2] + 12], [P.cab[1] + 46, 20, P.cab[2] + 12]] }), go(out1, [home, { t: [0, -2 * P.stage[low], 0] }], { turn: 1 }), ...(T.slidersOf(low).length ? [go(T.slidersOf(low), [home, { t: [0, -P.stage[low], 0] }], { turn: 1, noArrow: true })] : [])], cam: [208, 26], goto: 'lock_bar' }));
    else say = 'Try the bar first: step 1 costs nothing. If it is stuck, pliers are the last resort with this cabinet: the lock bar breaks, and you print it again'; if (say) o.push(S('break', 'Still locked? This lock lets go only when its bar is broken: break the bar in the window with pliers and push both pieces to the right', 'Pliers: break the bar in the window, push both pieces to the right', { done: [...scene({ lock: true }, 'shut')], still: [L.bar(0)], move: [], marks: ['open'], cam: [22, 30], tools: true, goto: 'lock_bar' }));
  } else if (id === 'blade') {
    // (with the lock spring LOCK is up: the broken piece falls to OPEN by itself. With the other one LOCK is down)
    o.push(L.spring ? { ...grip(), title: 'Slide the bar to the open padlock. The broken piece falls down, and the drawers open', note: 'The broken piece falls down by itself' } : S('tip', 'Slide the bar to the open padlock and turn the cabinet upside down: the broken piece falls out of the way, and the drawers open', 'Upside down the broken piece falls away', { turned: 'over', marks: ['over', 'open'], done: scene({}, 'open'), cam: [208, 24] }));
    o[o.length - 1].goto = 'lock_portal';
  } else if (id === 'stuck') {
    const j = kk === undefined ? top : kk, peg = T.pegs({}).includes(j); if (L) o.push({ ...grip(), title: 'Is the lock open? Slide the bar to the open padlock', note: '' });
    if (peg) o.push(...T.drawersOut([j])); else o.push(T.backOut({}), S('push_out', 'Push the drawer out from behind', 'From behind, with a flat hand', { done: scene({ back: true, drawers: [j] }), move: [go(Q.drawer(j), [home, { t: [0, -P.gd * 0.5, 0] }], { pts: [[P.cx, P.panel[3] + 70, Q.mid(Q.drawer(j))[2]], [P.cx, P.panel[3] + 8, Q.mid(Q.drawer(j))[2]]] })], cam: [146, 20] }), T.backIn({}));
  }
  // ---- cabinet
  else if (kind === 'cabinet_back') o = [T.backOut({}), swap(kind, undefined, [Q.cab('back')]), T.backIn({})];
  else if (kind === 'cabinet_bottom') o = [...T.drawersOut(all), ...(L && L.spring ? [{ ...grip(true), id: 'shut', title: 'Slide the bar to the closed padlock: then the lock frame is out of the way', note: 'Else the lock frame is in the way', marks: ['closed'], done: [...scene({ ...everything, lock: true }, 'shut'), ...(L.cover ? [L.cover] : [])] }] : []), T.backOut(everything, L && L.spring ? 'shut' : 'open'), T.bottomOut(everything, L && L.spring ? 'shut' : 'open'), swap(kind, undefined, [Q.cab('bottom')]), T.bottomIn(everything, L && L.spring ? 'shut' : 'open'), { ...T.backIn(everything, L && L.spring ? 'shut' : 'open'), marks: [] }, ...T.drawersIn(all)];
  else if (kind === 'cabinet_top' || kind === 'lock_portal' || kind === 'lock_bar') {      // (the lock bar reaches over the right side: it comes out only with the top)
    o = [...T.drawersOut(all), ...(kind === 'cabinet_top' ? carryOff() : [])]; if (L && L.cover) o.push(T.coverOut(everything)); if (L) o.push(T.frameDown({ ...everything, cover: true })); o.push(T.backOut({ ...everything, cover: true }, L ? 'low' : 'open'), T.topOut({ ...everything, cover: true }));
    if (kind === 'cabinet_top') o.push(swap(kind, undefined, [Q.cab('top'), ...T.spring('open')]), ...from(L ? 'lock_bar' : 'top'), ...carryOn());
    else if (kind === 'lock_bar') o.push(wear(rev(F('lock_bar'), { title: L.spring ? 'Turn the top over and take the lock bar out' : 'Turn the top over, slide the lock bar to the left and take it out', note: '', marks: ['over', 'apart'] })), swap(kind, undefined, [L.bar(0)]), ...from('lock_bar'));
    else o.push(rev(F('lock_frame'), { add: T.rail(), title: 'Pull the lock frame up and out', note: '' }), swap(kind, undefined, [L.frame(0)]), ...from('lock_frame'));
    o.push(...T.drawersIn(all));
  } else if (/^cabinet_side_/.test(kind)) {
    const s = kind.slice(13), roof = !L, no = { ...everything, sliders: all }, rails = T.rails(all, []), mine = p => p.mesh.startsWith('slider_' + s), other = all.map(k => Q.slider(s === 'left' ? 'right' : 'left', k)).filter(Boolean), piece = [Q.cab('side_' + s)];
    o = [...T.drawersOut(all), ...(rails ? [sliderOff(s, all.filter(k => Q.slider(s, k)), all)] : [])];
    const plus = x => ({ ...x, done: [...x.done, ...other] });
    if (roof) o.push(plus(T.backOut(no)), plus(T.sideOut(s, no, true)), swap(kind, undefined, piece), plus(T.sideIn(s, no, true)), plus({ ...T.backIn(no) }));
    else { if (L.cover) o.push(plus(T.coverOut(no))); o.push(plus(T.frameDown({ ...no, cover: true })), plus(T.backOut({ ...no, cover: true }, 'low')), plus(T.topOut({ ...no, cover: true })), rev(F('lock_frame'), { add: other, title: 'Pull the lock frame up and out', note: '' }), plus(T.sideOut(s, { ...no, lock: true }, false)), swap(kind, undefined, piece), plus(T.sideIn(s, { ...no, lock: true }, false)), ...from('lock_frame', [s === 'left' ? 'right' : 'left'])); }
    if (rails) o.push(again(rails, { only: mine, add: [] })); o.push(...T.drawersIn(all));
  }
  // ---- lock
  else if (kind === 'lock_cover') { const no = { drawers: [top] }; o = [...T.drawersOut([top]), T.coverOut(no), swap(kind, undefined, [L.cover]), T.coverIn(no), ...T.drawersIn([top])]; }
  // ---- sliders
  else if (/^slider_/.test(kind)) { const s = kind.slice(7), q = T.rails([kk], T.not([kk])); o = outAnd(kk, [sliderOff(s, [kk], [kk]), swap(kind, kk, [Q.slider(s, kk)]), again(q, { only: p => p.mesh.startsWith('slider_' + s) })]); }
  // ---- small parts on the cabinet
  else if (kind === 'tpu_feet') {
    const printed = Q.printed, foot = Q.feet[0], up = Math.max(26, Math.min(40, T.W * 0.16)), m = Q.mid([foot]), lowest = Q.box([foot])[0][2], rest = scene().filter(p => p !== foot && p.mesh !== foot.mesh), o1 = { turned: 'back', cam: [24, 30], done: rest }, way = [home, { t: [0, 0, -up] }], z = (from, to) => [near([m[0], m[1], lowest - up / 2], up + 40, [24, 20], [m[0], m[1], from], [m[0], m[1], to])];
    o = [S('foot_out', printed ? 'Lay the cabinet on its back. Pull the rest of the foot out of its hollow' : 'Lay the cabinet on its back and pull the foot out', '', { ...o1, move: [go([foot], way, { noArrow: true })], zoom: z(lowest - 2, lowest - up + 2) }), swap(kind, undefined, [foot], printed ? 'The new foot is one that is pushed in, of the same shape: it goes into the same hollow' : ''), S('foot_in', 'Push the new foot in', 'All the way in', { ...o1, marks: [], move: [{ pieces: [foot], path: backward(way), turn: 0, noArrow: true }], zoom: z(lowest - up + 2, lowest - 2) })];
  } else if (kind === 'carry_handle' || kind === 'ch_dowel') {
    const c = T.carry(), pin = pick(c, 'pin_right'), off = carryOff();
    o = kind === 'carry_handle' ? [...off, swap(kind, undefined, [Q.one('carry_handle', 'carry_handle')]), ...carryOn()] : [off[0], swap(kind, undefined, [Q.one('pin_right', 'ch_dowel')]), again(pin)];
  } else if (/^(floor_base|base_foot|base_shim)$/.test(kind)) {
    const r = T.some({ show: ['ring', 'base'], had: all }), lift = rev(pick(r, 'base'), { title: 'Take the drawers out if they are heavy, and lift the cabinet off its base', note: '' }), on = again(pick(r, 'base')), feet = pick(r, 'base_feet'), one = Q.base[0], only = x => ({ ...x, done: [...x.done, ...x.still, ...x.move.flatMap(m => m.pieces.slice(1))], still: [], move: x.move.map(m => ({ ...m, pieces: m.pieces.slice(0, 1) })) });
    o = kind === 'floor_base' ? [lift, rev(feet, { title: 'Turn the base over and pull its feet out', note: '', marks: ['over', 'apart'] }), swap(kind, undefined, [Q.one('floor_base', 'floor_base')]), again(feet), on] : kind === 'base_foot' ? [lift, only(rev(feet, { title: 'Turn the base over and pull the foot out', note: '', marks: ['over', 'apart'] })), swap(d.plan.find(e => lump(e) === 'base_foot').part, undefined, [one]), only(again(feet)), on] : [lift, swap(kind, undefined, [Q.one('base_shim', 'floor_base')]), again(pick(r, 'base_shims')), on];
  } else if (/^sbs_/.test(kind)) {
    const r = T.some({ show: ['keys'], had: all }), s = r.find(s => s.parts.some(p => p.i >= 0 && d.plan[p.i].part === kind)), show = s.parts.find(p => d.plan[p.i].part === kind).show;
    o = [{ ...rev(s, { title: 'Lift the key out with a small screwdriver in its notch', note: 'A small screwdriver in the notch' }), tools: true }, swap(kind, undefined, [show]), again(s)];
  }
  // ---- small parts on a drawer
  else if (kind === 'labels') o = [rev(step(kk, 'labels'), { title: 'Pull the drawer open. Push the label up and out', note: 'Up and out' }), swap(kind, kk, [Q.label(kk)], 'Here is the new label'), again(step(kk, 'labels'))];
  else if (kind === 'handles' || kind === 'cover_handle') { const s = step(kk, 'handles') || step(kk, 'case_handle'); o = [rev(s, { title: 'Pull the drawer open. Swing the handle straight out, spread its arms a little and pull it off', note: 'Straight out, arms apart, pull', add: [Q.label(kk)].filter(Boolean) }), swap(kind, kk, [Q.handle(kk) || Q.case(kk).handle]), again(s, { add: [Q.label(kk)].filter(Boolean) })]; }
  else if (kind === 'front_clip') o = [...clipsOff(kk).map(s => ({ ...s, title: 'Pull the drawer open. ' + s.title })), swap(kind, kk, [Q.clips(kk)[0]], 'Here is the new front clip. Both are alike'), ...clipsOn(kk)];
  else if (kind === 'bin' || kind === 'bin_labels') { const s = X.steps.find(s => s.id === (kind === 'bin' ? 'bins' : 'bin_labels') || bare(s) === 'bins' && kind === 'bin'), q = X.inventory.find(q => q.i >= 0 && lump(d.plan[q.i]) === kind), part = d.plan[q.i].part; o = kind === 'bin' ? [swap(part, undefined, [q.show], 'A bin is one piece: take the old one out and put the new one in')] : [rev(s, { title: 'Push the label out of the bin to the rear', note: '' }), swap(part, undefined, [q.show]), again(s)]; }
  // (the cover's latches as parts of their own: they go in and out as their step in instructions.js says, case_latch)
  else if (kind === 'cover_latch' && step(kk, 'case_latch')) { const s = step(kk, 'case_latch'), C = Q.case(kk), only = p => p.mesh === C.latch_left.mesh, add = [C.floor, C.left, C.right, C.front, ...Q.clips(kk)]; o = [rev(s, { only, add, title: 'Pull the drawer open. Lift the latch until it stands up, slanted, and pull it straight up and out of the cover', note: 'Slanted, then straight up' }), swap(kind, kk, [C.latch_left], 'Here is the new latch. Both are alike'), again(s, { only, add })]; }
  // ---- drawers
  else if (/^(drawer|cover)_/.test(kind)) {
    const t = drawerKind(kk), side = (/_side_(left|right)$/.exec(kind) || [])[1];
    if (t === 'whole') o = outAnd(kk, [...(step(kk, 'labels') ? [rev(step(kk, 'labels'), { title: 'Push the label up and out: the new drawer gets it', note: '' })] : []), ...(step(kk, 'handles') ? [rev(step(kk, 'handles'), { title: 'Swing the handle straight out, spread its arms a little and pull it off: the new drawer gets it', note: 'Straight out, arms apart, pull' })] : []), swap(kind, kk, [Q.floor(kk)], 'This drawer is one piece: the whole drawer is printed again', 'The whole drawer again'), ...dressFront(kk)], EMPTY);
    else if (kind === 'drawer_face' || kind === 'cover_front') { const s = frontStep(kk), f = s.move.find(m => m.pieces.some(isFace)).pieces.filter(isFace); o = outAnd(kk, [...bareFront(kk), ...frontOff(kk, []), swap(kind, kk, f), ...frontOn(kk, []), ...dressFront(kk)]); }
    else if (t === 'body') o = outAnd(kk, [...frontOff(kk), swap(kind, kk, [Q.floor(kk)], 'Bottom, sides and back are one piece: it is printed again as a whole', 'One piece'), ...frontOn(kk)], EMPTY);
    else if (t === 'five') { const what = kind === 'drawer_back' ? 'back' : side || 'all', props = kind === 'drawer_floor' && step(kk, 'supports'); o = outAnd(kk, [...frontOff(kk), ...wallsOff(kk, what), swap(kind, kk, [kind === 'drawer_back' ? Q.back(kk) : side ? Q.side(side, kk) : Q.floor(kk)]), ...(props ? [again(props)] : []), ...wallsOn(kk, what), ...frontOn(kk)], EMPTY); }
    else if (t === 'low') { const s = step(kk, 'sides'), only = p => !side || p.mesh.startsWith('drawer_side_' + side); o = outAnd(kk, [...frontOff(kk), rev(s, { only, title: `Push the ${side ? 'side' : 'two sides'} 2 cm to the front and take ${side ? 'it' : 'them'} off`, note: '2 cm to the front, then off' }), swap(kind, kk, [side ? Q.side(side, kk) : Q.floor(kk)]), again(s, { only }), ...frontOn(kk)], EMPTY); }
    else if (t === 'slim') o = outAnd(kk, [...frontOff(kk), swap(kind, kk, [Q.floor(kk), Q.side('left', kk), Q.side('right', kk)], 'The sides of a slim drawer do not come off its bottom. Print the bottom and both sides again. The front stays', 'Bottom and both sides again', ['drawer_floor', 'drawer_side_left', 'drawer_side_right']), again(step(kk, 'sides')), ...frontOn(kk)], EMPTY);
    else { // with a sliding cover
      const C = Q.case(kk), cov = step(kk, 'case_cover'), half = step(kk, 'case_half'), sides = step(kk, 'case_sides'), deep = !/^cover_(slats|latch)/.test(kind), only = p => !side || p.mesh === C[side].mesh, shut = { ...rev(cov, { title: 'Pull the cover out to the front', note: '' }) };
      o = outAnd(kk, [...frontOff(kk), shut, ...(deep ? [rev(sides, { only, title: `Push the ${side ? 'side' : 'two sides'} 1 cm to the rear and take ${side ? 'it' : 'them'} off`, note: 'Lift the bottom a little first' })] : []), swap(kind, kk, [deep ? side ? C[side] : C.floor : C.slats], deep ? '' : step(kk, 'case_latch') ? '' : 'The cover is one piece: the whole cover is printed again', deep ? '' : 'The whole cover again'), ...(deep ? [again(sides, { only })] : []), again(cov), again(half), ...frontOn(kk)], EMPTY);
    }
  } else throw new Error(`no way to ${id}`);
  // a slider: pulled out as far as it goes, then its rear lever, from inside. ks: of these drawers (one picture), gone: drawers that are out
  function sliderOff(s, ks, gone) {
    const j = ks[ks.length - 1], p = Q.slider(s, j), b = Q.box([p]), v = s === 'left' ? -1 : 1, st = P.stage[j], [ly, lz] = P.lever[j], y = b[1][1] - (ly - b[0][1]) - st, x = v < 0 ? b[1][0] : b[0][0], thin = d.list[j].type === 'thin', a = [x, y, lz];
    return S('slider_off', `Pull the ${s} slider out until it stops. Reach into the cabinet, ${thin ? 'press' : 'lift'} the lever at the slider's rear end, and pull the slider out`, `${thin ? 'Press' : 'Lift'} the lever at its rear end, and pull`, { times: ks.length > 1 ? ks.length : 0, done: scene({ drawers: gone, sliders: gone.filter(k => ks.includes(k)) }).concat(ks.flatMap(k => [Q.slider(s === 'left' ? 'right' : 'left', k), k === j ? null : Q.slider(s, k)]).filter(Boolean)), move: [go([p], [{ t: [0, -st, 0] }, { t: [0, -P.gd * 1.06, 0] }])], cam: [-v * 30, 22], zoom: [near(a, 76, [-v * 40, 16], [x, y, lz - 30], [x, y, lz - 5])] });
  }

  // another cabinet that stands on this one or beside it
  const many = root.Project && root.Project.now && root.Project.cabs().length > 1;
  if (!kase && many && /^(cabinet_|tpu_feet|floor_base|base_|lock_portal)/.test(kind)) o.unshift(S('alone', 'Take the cabinet out of its place: first what stands on it, then the keys to its neighbor', 'First what stands on it', { done: [], move: [go(scene(), [home, { t: [0, 0, 40] }])], cam: [30, 24] }));
  o = o.filter(Boolean).map((s, i) => ({ ...s, no: i + 1, kind: 'build', parts: s.parts || [], marks: s.marks || [], note: s.note || '' }));
  for (const s of o) for (const p of s.parts) { p.name = p.name || (lump(d.plan[p.i]) === 'labels' ? 'LABEL' : I.plain(d.plan[p.i].name)); }
  const name = kase ? kase.title : tile ? tile.name : 'FOOT';
  return { ...X, steps: o, inventory: mark.parts, tools: o.some(s => s.tools), say: say || ((o.find(s => s.id === 'new' && s.title !== 'Here is the new part') || {}).title || ''), part: mark.id, all: mark.parts.length > 1 ? mark.parts.map(q => idOf(d.plan[q.i].part, ofDrawer(d.plan[q.i]) ? kk : undefined)) : [mark.id], name, ks: id === 'stuck' ? all.slice().reverse() : tile && !kase ? tile.ks : [], k: id === 'stuck' && kk === undefined ? top : kk, title: name };
}

// ---------------------------------------------------------------- the one new part
const canPrint = () => !!(root.SparePart && root.SparePart.open), print = (id, all = [id]) => { if (canPrint()) root.SparePart.open(id, all); };
root.Repair = { list, path, print, canPrint };
})(window);
