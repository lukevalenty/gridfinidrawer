// How the cabinets of a project go together, once each of them is put together: keys between neighbors, plugs, floor bases, and one stack after the other from the bottom up.
//   InstructionsTogether.can()      is there something to say? Two cabinets or more that go together (together.js says so)
//   InstructionsTogether.make(say)  a promise of { d, kit, plan }, the same as for a cabinet (instructions.js): the viewer and the PDF take it as it is
//   InstructionsTogether.link()     the link on paper: it opens the project at these steps. '' if the project is too large for one
// The cabinets are the pictures the project view has already (Arrange.picture), so nothing is built twice. Only the small parts come from the model.
//
// WHY THIS ORDER CAN BE DONE (tests/together_steps_test.js: the order, for any arrangement. The ways were tried with the real parts, too)
//   - A key that lies under two cabinets goes in from below. On a table: while both lie on their backs, fronts level. Over floor bases, or on top of other cabinets, one half of it goes into the
//     cabinet on the left, and the next cabinet comes down onto the other half: what stands below keeps the key in.
//   - Keys and plugs in a top go in from above, before anything is set on it. Tall keys hold four cabinets: the upper two come straight down onto them.
//   - Every cabinet comes straight down, so its feet, the lock's grip and a folded carry handle find their places.
(function (root) {
'use strict';
const I = root.Instructions, DEG = Math.PI / 180, NAMES = { sbs_key: 'JOINING KEY', sbs_tall_key: 'TALL JOINING KEY', sbs_plug: 'JOINING PLUG', floor_base: 'FLOOR BASE', base_foot: 'FLOOR BASE FOOT', base_shim: 'LEVELING SHIM' };
const P = () => root.Project, near = (a, b, e = 0.4) => Math.abs(a - b) <= e, add3 = (a, b) => a.map((v, i) => v + b[i]), many = (l, f) => [...new Set(l.map(f))];
const can = () => !!P() && P().now && P().cabs().length > 1 && !P().board().issues.some(i => i.level === 'bad');
function link() { try { const p = P(); if (!p.whole()) return ''; const code = p.S.encode(p.asSet(true, true, undefined, true)), t = `${root.Host.open}#s-${code}-steps`, q = /^[0-9A-Za-z]+$/.test(code) && code[0] !== '1' ? `${root.Host.open}#i${root.LinkModel.toDigits(code)}` : t; return root.QR.size(q) <= 89 ? q : ''; } catch (_) { return ''; } }

// ---------------------------------------------------------------- where everything is: [{ id, c: stack, r: from below, at, S: its shape (together.js), name, look: which are alike }]
function cells() {
  const p = P(), b = p.board(); return p.now.cols.flatMap((col, c) => col.map((id, r) => { const f = p.facts(id), S = root.Together.shape(f.get), at = b.place[c][r]; return { id, c, r, at, S, st: f.st, state: p.item(id).state, name: p.call(id), look: f.code + f.st.bed + p.call(id), low: at[2] + S.z0, high: at[2] + S.z1, x0: at[0] + S.x0, x1: at[0] + S.x1, y0: at[1] + S.y0, y1: at[1] + S.y1 }; }));
}

// ---------------------------------------------------------------- the meshes
async function make(say = () => {}) {
  const p = P(), G = root.gfd, b = p.board(), C = cells(), base = b.base, plugs = p.now.plugs ? b.plugs : [], floor = C.filter(c => !c.r), kit = { mesh: new Map(), P: null }, plan = [], color = (st, k, what = 'body') => root.Paint.filament(st.paint, k, what, st.bed);
  const all = C.length + 2; let done = 0; const tick = () => say(++done, all); say(0, all);
  // a picture's pieces, in the place of the cabinet. Carry handles lie folded, else nothing could stand on them
  const lay = async (c, base) => {
    let pic; for (let i = 0; !pic; i++) try { pic = await root.Arrange.picture({ state: c.state }, base); } catch (e) { if (e.message !== 'cancelled' || i > 2) throw e; }
    return pic.pieces.map((q, j) => { const id = `${c.look}|${base}|${j}`; if (!kit.mesh.has(id)) kit.mesh.set(id, turned(q.mesh, /^carry_handle/.test(q.id) ? 0 : q.turn)); const o = root.Paint.ofHex(q.hex); return { mesh: id, inks: [], paint: '', at: add3(c.at, q.at), unit: q.id.split(' ')[0], home: c.id, ...(o ? { fil: color(c.st, o.k, o.what) } : { hex: '#' + q.hex }) }; });
  };
  for (const c of C) { c.pieces = await lay(c, 'none'); tick(); }
  for (const c of base ? floor : []) c.base = (await lay(c, base)).filter(q => q.unit === 'floor_base');
  // the small parts. The keys are those of the cabinet that together.js names, as they are printed
  const cell = q => q && C.find(c => c.c === q[0] && c.r === q[1]), parts = {}, piece = (mesh, c, paint, at = [0, 0, 0]) => ({ mesh, inks: [], paint, fil: color(c.st, paint), at });
  const get = async (c, over, items) => { const m = await I.meshes(I.defsOf(G.params, n => n in over ? over[n] : G.valueOf(c.st)(n)), items); for (const [id, g] of m) kit.mesh.set(id, g); };
  const k1 = cell(b.from.sbs_key), k2 = cell(b.from.sbs_tall_key), k3 = plugs.length ? cell(b.from.sbs_plug) : null, on = { sbs_enable: true };
  await Promise.all([k1 && get(k1, on, [['sbs_key', 'sbs_key();']]), k2 && get(k2, on, [['sbs_tall_key', 'sbs_tall_key();']]), k3 && get(k3, on, [0, 1, 2, 3].map(i => [`sbs_plug${i}`, `scale([${i & 1 ? -1 : 1},1,${i & 2 ? -1 : 1}])sbs_plug();`])),
    base && Promise.all(many(floor, c => c.look).map(l => { const c = floor.find(c => c.look === l); return get(c, { floor_base: base }, [['feet ' + l, 'fb_feet();'], ['shim ' + l, 'fb_shim_at();']]); }))].filter(Boolean)); tick();
  if (k1) parts.sbs_key = piece('sbs_key', k1, 'joining'); if (k2) parts.sbs_tall_key = piece('sbs_tall_key', k2, 'joining'); if (k3) parts.sbs_plug = piece('sbs_plug0', k3, 'joining');
  if (base) for (const c of floor) {
    const l = kit.mesh.get('feet ' + c.look), ids = []; if (!kit.mesh.has(`foot ${c.look}#0`)) I.apart(l).forEach((g, i) => kit.mesh.set(`foot ${c.look}#${i}`, g)); for (let i = 0; kit.mesh.has(`foot ${c.look}#${i}`); i++) ids.push(`foot ${c.look}#${i}`);
    c.feet = ids.map(id => piece(id, c, 'feet', c.at)); if (c.S.solid) for (const f of c.feet) f.fil = color(c.st, 'floor_base'); c.shim = piece('shim ' + c.look, c, 'floor_base', c.at);
  }
  const bits = bitsOf(b, plugs, C, parts);
  tick();
  const d = { name: p.title, n: 1, words: {}, plan, paint: G.state.paint, bed: G.state.bed, closed: p.size(), light: false };
  const S = steps({ C, bits, base, parts, kit, plan });
  d.filaments = many(S.steps.flatMap(s => s.parts).filter(q => q.i >= 0 && q.show.fil), q => q.show.fil).map(c => root.Filaments.get(c));
  return { d, kit, plan: S };
}
// every key and plug in its place: { kind, z: the plane it belongs to, top: it goes in from above, cells: the cabinets it touches, piece }. b: what together.js says; parts: { kind: its piece }
function bitsOf(b, plugs, C, parts) {
  const cell = q => C.find(c => c.c === q[0] && c.r === q[1]), depth = k => cell(b.from[k]).S.keyDepth, rec = k => depth(k) - cell(b.from[k]).S.keyT;
  return [...b.joints.map(j => { const l = j.cells.map(cell), top = j.kind === 'tall' || near(j.z, l[0].high), kind = j.kind === 'tall' ? 'sbs_tall_key' : 'sbs_key'; return { kind, z: j.z, top, cells: l, piece: { ...parts[kind], at: [j.x, j.y, top ? j.z - depth(kind) : j.z + rec(kind)] } }; }),
    ...plugs.map(q => { const c = cell(q.cell), top = q.face === 'top', z = top ? c.high : c.low, e = depth('sbs_plug'); return { kind: 'sbs_plug', z, top, cells: [c], piece: { ...parts.sbs_plug, mesh: `sbs_plug${q.side + (top ? 0 : 2)}`, at: [q.x, q.y, top ? z - e : z + e] } }; })];
}
// a mesh turned about x as the picture has it (a handle that is up, a front): the drawings only shift
function turned(m, turn) {
  if (!turn) return m; const c = Math.cos(turn * DEG), s = Math.sin(turn * DEG), n = m.position.length / 3, position = new Float32Array(3 * n), normal = new Int8Array(4 * n), box = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]], T = (a, i, o, w) => { o[w * i] = a[w * i]; o[w * i + 1] = a[w * i + 1] * c - a[w * i + 2] * s; o[w * i + 2] = a[w * i + 1] * s + a[w * i + 2] * c; };
  for (let i = 0; i < n; i++) { T(m.position, i, position, 3); T(m.normal, i, normal, 4); for (let j = 0; j < 3; j++) { box[0][j] = Math.min(box[0][j], position[3 * i + j]); box[1][j] = Math.max(box[1][j], position[3 * i + j]); } }
  return { position, normal, index: m.index, box };
}

// ---------------------------------------------------------------- the steps
function steps({ C, bits, base, parts, kit, plan }) {
  // own: the plugs in the bottom of a cabinet. They go where it goes
  const S = [], cols = Math.max(...C.map(c => c.c)) + 1, floor = C.filter(c => !c.r), W = Math.max(...C.map(c => c.x1 - c.x0)), H = Math.min(...C.map(c => c.high - c.low)), up = Math.max(50, Math.min(110, H * 0.5)), out = Math.max(26, Math.min(40, W * 0.16)), own = new Map(C.map(c => [c, []])), body = c => [...c.pieces, ...own.get(c)], all = l => l.flatMap(body), under = c => base && !c.r ? [...c.base, ...c.feet] : [];
  const add = s => S.push({ until: [], kind: 'build', times: 0, done: [], still: [], move: [], zoom: [], marks: [], cam: [30, 24], show: 0, turned: '', ...s, parts: s.parts || [] }), go = (pieces, t, more) => ({ pieces, path: [{ t }, { t: [0, 0, 0] }], turn: 0, ...more });
  const entry = (key, name) => { let i = plan.findIndex(e => e.key === key); if (i < 0) i = plan.push({ key, part: key, name }) - 1; return i; };
  // a part of the list: small ones by kind, cabinets by name. One cabinet is one picture of all its pieces, seen as it stands
  const small = (kind, n, show = parts[kind]) => ({ i: entry(kind, NAMES[kind]), n, show, name: NAMES[kind] }), whole = l => many(l, c => c.look).map(k => { const c = l.find(c => c.look === k); return { i: -1, n: l.filter(c => c.look === k).length, show: { mesh: c.pieces[0].mesh, all: c.pieces, inks: [], paint: 'cab ' + k, at: [0, 0, 0] }, name: c.name }; });
  const kinds = l => many(l, x => x.kind), count = l => kinds(l).map(k => small(k, l.filter(x => x.kind === k).length)), mid = p => { const b = kit.mesh.get(p.mesh).box; return [0, 1, 2].map(i => (b[0][i] + b[1][i]) / 2 + p.at[i]); };
  // close-ups of one key of each kind. v: 1 it goes up, -1 it goes down
  const close = (l, v, cam) => kinds(l).slice(0, 2).map(k => { const m = mid(l.find(x => x.kind === k).piece); return { at: add3(m, [0, 0, -v * out / 2]), span: out + 40, cam, arrow: { from: add3(m, [0, 0, -v * (out - 9)]), to: add3(m, [0, 0, -v * 4]) } }; });
  const inn = (l, v) => ({ ...go(l.map(x => x.piece), [0, 0, -v * out]), each: true }), word = l => ({ sbs_key: 'keys', sbs_tall_key: 'tall keys', sbs_plug: 'plugs' }[l]), words = l => { const w = kinds(l).map(word); return w.length > 1 ? `${w.slice(0, -1).join(', ')} and the ${w[w.length - 1]}` : w[0]; }, names = l => { const w = many(l, c => c.name); return w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}` : w[0]; };
  const rows = C.filter(c => c.r).map(c => c.low).sort((a, b) => a - b).filter((z, i, l) => !i || z - l[i - 1] > 0.4), below = c => C.find(q => q.c === c.c && q.r === c.r - 1);
  const used = new Set(), take = f => bits.filter(x => !used.has(x) && f(x) && used.add(x)); let there = [], held = [], shown = false; const stand = () => [...floor.flatMap(under), ...all(there), ...held.map(x => x.piece)];
  // the cabinets of a row come down from the left to the right when keys lie between them: each one onto the half of the key that is there
  const order = (l, keys) => { const s = [...l].sort((a, b) => a.c - b.c); let n = 0; return s.map((c, i) => { if (i && keys.some(k => k.cells.includes(c) && k.cells.includes(s[i - 1]))) n++; return [c, n]; }); }, down = (l, keys) => order(l, keys).map(([c, turn]) => ({ ...go([...body(c), ...keys.filter(k => k.cells[0] === c).map(k => k.piece)], [0, 0, up]), turn }));

  // cabinets on their backs, seen from the side: fronts level, with something under the one that is less deep, and a cross for lying there without it
  const even = (l, short, prop, far) => { const low = new Set(short), z = Math.min(...l.map(c => c.low)), zs = Math.max(...l.map(c => c.high)), x0 = Math.min(...l.map(c => c.x0)), x1 = Math.max(...l.map(c => c.x1)), y0 = Math.min(...l.map(c => c.y0)), q = { at: [(x0 + x1) / 2, (y0 + far) / 2, z], span: Math.hypot(x1 - x0, far - y0) * 1.12, cam: [0, 8] };
    const lie = drop => ({ still: [...l.flatMap(c => body(c).map(p => drop && low.has(c) ? { ...p, at: add3(p.at, [0, far - c.y1, 0]) } : p)), ...(drop ? [] : prop)] }); return [{ ...q, step: lie(false), ok: true }, { ...q, step: lie(true), bad: true }]; };

  // plugs in the bottoms: before anything stands. The rows are drawn apart and seen from below
  const low = take(x => x.kind === 'sbs_plug' && !x.top);
  if (low.length) { const lift = c => [0, 0, c.r * out * 2.6], l = low.map(x => ({ ...x, piece: { ...x.piece, at: add3(x.piece.at, lift(x.cells[0])) } })); add({ id: 'plugs', title: 'Push the plugs into these pockets in the bottoms of the cabinets', done: C.flatMap(c => c.pieces.map(q => ({ ...q, at: add3(q.at, lift(c)) }))), move: [inn(l, 1)], parts: count(l), zoom: close(l, 1, [32, -30]), cam: [28, -24] }); for (const x of low) own.get(x.cells[0]).push(x.piece); }

  const keys = take(x => !x.top && x.cells.every(c => !c.r)), row = [...floor];
  if (base) {
    const f = floor[0], ring = f.base, F = f.feet, m = mid(F[0]), z = Math.min(...ring.map(q => kit.mesh.get(q.mesh).box[0][2] + q.at[2])), lift = Math.max(26, Math.min(40, W * 0.16)), zoom = [{ at: [m[0], m[1], z - lift / 2], span: lift + 44, cam: [32, 30], arrow: { from: [m[0], m[1], z - lift + 9], to: [m[0], m[1], z - 1] } }], n = floor.length;
    const same = many(floor, c => c.look), rings = same.map(k => { const c = floor.find(c => c.look === k); return { i: entry('floor_base', NAMES.floor_base), n: floor.filter(c => c.look === k).length, show: { ...c.base[0] }, name: NAMES.floor_base }; });
    add({ id: 'base_feet', title: `Turn ${n > 1 ? 'each' : 'the'} floor base over and push its feet in until they click`, turned: 'over', times: n > 1 ? n : 0, still: ring, move: [{ ...go(F, [0, 0, -lift]), each: true }], marks: ['over'], until: [['click', F.length]], parts: [...rings, small('base_foot', floor.reduce((a, c) => a + c.feet.length, 0), F[0])], cam: [32, 38], zoom });
    if (n > 1) add({ id: 'bases', title: 'Stand the bases side by side where the cabinets will stand, word “front” to the front', move: floor.map((c, i) => ({ ...go(under(c), [(i - (n - 1) / 2) * 60, 0, 0]) })), cam: [28, 34] });
    add({ id: 'base_shims', title: 'Only if a base rocks: pull that foot out, put a shim over it, and push it back in', until: ['stands', 'next'], turned: 'over', done: [...ring, ...F.slice(1)], move: [{ ...go([f.shim], [0, 0, -lift * 0.6]), noArrow: true }, { ...go([F[0]], [0, 0, -lift * 1.5]), turn: 1, noArrow: true }], marks: ['rocks', 'over'], parts: [small('base_shim', 4 * n, f.shim)], cam: [32, 38], zoom });
    if (keys.length) add({ id: 'half_keys', title: 'Push each key halfway into the bottom of the cabinet on its left. The other half stays outside', turned: 'back', done: all(row.filter(c => keys.some(k => k.cells[0] === c))), move: [inn(keys, 1)], parts: count(keys), zoom: close(keys, 1, [24, 34]), cam: [24, 34] });
    held.push(...keys); there = row;
    add({ id: 'base', title: `Set the ${n > 1 ? 'cabinets on their bases' : 'cabinet on its base'}${keys.length ? ', from left to right: each one goes down onto the keys of the one before' : ''}`, done: floor.flatMap(under), move: down(row, keys), parts: whole(row), cam: [30, 20] });
    shown = true;
  } else {
    if (keys.length) {
      // laid on their backs, fronts level: what is less deep needs something under it
      const l = row.filter(c => keys.some(k => k.cells.includes(c))), far = Math.max(...l.map(c => c.y1)), short = l.filter(c => far - c.y1 > 3), prop = short.map(c => { const id = `prop ${c.c}`; kit.mesh.set(id, block([c.x0 + 14, c.y1, c.low + 8], [c.x1 - 14, far, Math.min(c.high - 8, c.low + 170)])); return { mesh: id, inks: [], paint: '', hex: '#d9c7a3', at: [0, 0, 0] }; });
      add({ id: 'keys_bottom', title: `Lay the ${l.length > 2 ? 'lowest cabinets' : 'two cabinets'} on their backs, side by side, fronts level${short.length ? ' (put something under the one that is less deep)' : ''}, and push the keys into their bottoms`, turned: 'back', done: [...all(l), ...prop], move: [inn(keys, 1)], parts: [...whole(l), ...count(keys)], zoom: [...close(keys, 1, [24, 34]), ...(short.length ? even(l, short, prop, far) : [])], cam: [24, 34], marks: ['pair'] });
      held.push(...keys); there = l; shown = true;
      const c = [0, far, Math.min(...l.map(c => c.low))], r = [1, 0, 0, -90]; add({ id: 'stand', title: 'Stand them up together', move: [{ pieces: [...all(l), ...keys.map(x => x.piece)], path: [{ t: [0, 0, 0], r, c }, { t: [0, 0, 0] }], turn: 0 }], cam: [30, 22], marks: ['pair'] });
    }
    const rest = row.filter(c => !there.includes(c)), n = cols;
    if (rest.length && n > 1) { const was = stand(), l = there.length ? rest : row; add({ id: 'row', title: there.length ? `Stand ${names(rest)} beside ${there.length > 1 ? 'them' : 'it'}` : 'Stand the lowest cabinets side by side, in this order', done: was, move: l.map(c => { const s = there.length ? Math.sign(c.c - there[0].c) : c.c - (n - 1) / 2; return go(body(c), [s * (there.length ? 70 : 60), 0, 0]); }), parts: whole(l), cam: [28, 24] }); shown = true; }
    there = row;
  }
  // from the bottom up: what goes into the tops, then what is set on them
  const tops = z => { const l = take(x => x.top && (z === null || x.z <= z + 0.4)); if (!l.length) return; const tall = l.some(x => x.kind === 'sbs_tall_key'), k = Math.round(l[0].z); add({ id: `tops@${k}`, title: `Drop the ${words(l)} into the pockets in the tops${tall ? '. The tall ones stick out: they hold the next cabinets, too' : ''}`, done: stand(), move: [inn(l, -1)], parts: count(l), zoom: close(l, -1, [28, 42]), cam: [28, 38] }); held.push(...l); };
  for (const z of rows) {
    const l = C.filter(c => c.r && !there.includes(c) && c.low < z + 1), k = take(x => !x.top && x.kind === 'sbs_key' && x.cells.some(c => l.includes(c))), fold = l.map(below).filter(c => c.S.handle); tops(z);
    if (k.length) add({ id: `half_keys@${Math.round(z)}`, title: 'Push each key halfway into the bottom of the cabinet on its left. The other half stays outside', turned: 'back', done: all(l.filter(c => k.some(q => q.cells[0] === c))), move: [inn(k, 1)], parts: count(k), zoom: close(k, 1, [24, 34]), cam: [24, 34] });
    add({ id: `set@${Math.round(z)}`, title: `${fold.length ? 'Fold the carry handle down. ' : ''}Set ${names(l)} on top${l.some(c => c.S.feet) ? ': the feet go into the hollows' : ''}${k.length ? '. Go from left to right: each one goes down onto the keys of the one before' : ''}`, done: stand(), move: down(l, k), parts: [...(shown ? [] : whole(floor)), ...whole(l)], cam: [30, 20] });
    shown = true; held.push(...k); there = [...there, ...l];
  }
  tops(null);
  I.numbered(S); const whole1 = [...C.flatMap(c => [...under(c), ...c.pieces]), ...bits.map(x => x.piece)], inv = [];
  for (const s of S) for (const q of s.parts) { const e = inv.find(x => x.name === q.name && x.i === q.i && x.show.paint === q.show.paint && (q.i < 0 || x.show.mesh === q.show.mesh)); if (e) e.n += q.n; else inv.push({ ...q }); }
  inv.sort((a, b) => (a.i < 0 ? 0 : 1) - (b.i < 0 ? 0 : 1));
  return { steps: S, whole: whole1, pieces: { printed: false, feet: [] }, inventory: inv, tools: false };
}
// a plain block, for the picture
function block([x0, y0, z0], [x1, y1, z1]) {
  const V = [], N = [], F = [], f = (a, b, c, d, n) => { const i = V.length / 3; for (const p of [a, b, c, d]) { V.push(...p); N.push(...n, 0); } F.push(i, i + 1, i + 2, i, i + 2, i + 3); }, p = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0];
  f(p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), p(1, 0, 0), [0, 0, -127]); f(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), [0, 0, 127]); f(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1), [0, -127, 0]); f(p(1, 1, 0), p(0, 1, 0), p(0, 1, 1), p(1, 1, 1), [0, 127, 0]); f(p(0, 1, 0), p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), [-127, 0, 0]); f(p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1), [127, 0, 0]);
  return { position: Float32Array.from(V), normal: Int8Array.from(N), index: Uint16Array.from(F), box: [[x0, y0, z0], [x1, y1, z1]] };
}
root.InstructionsTogether = { can, make, link, cells, bitsOf, steps };
})(window);
