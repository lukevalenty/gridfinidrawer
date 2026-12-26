// Several cabinets together: on top of each other and side by side. The page "Arrange": a front view to place them in, the same in 3D, what fits
// and what does not (together.js), and the print plan for all of them (printplan.js).
// An arrangement: {v: 1, id, name, at, cabs: [{id, name, who, state, from}], cols: [[number in cabs, bottom first]]}. A cabinet in it is a copy of the
// design it came from (from: its id under My designs), so changing one does not change the other. Two of the same share one entry in cabs.
// Kept in this browser. A link holds the whole arrangement: #s-1-..., see encode().
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, STORE = 'gfd-sets-v1', OPENED = 'gfd-opened-v1', MOST = { cols: 12, high: 12, cabs: 60, designs: 36 };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, click) => { const b = make('button', cls, text); b.type = 'button'; if (click) b.addEventListener('click', click); return b; };
const recall = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), copy = o => JSON.parse(JSON.stringify(o)), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const plain = t => Design.plainText(String(t || '')), bare = st => { const { preset, name, ...o } = G.design.write(st); return o; };
const read = o => { try { return G.design.read(o); } catch (_) { return null; } };

// ---------------------------------------------------------------- what is kept
const goodCab = c => c && typeof c === 'object' && c.state && typeof c.state === 'object';
const tidyCab = c => ({ id: /^[\w-]{1,60}$/.test(c.id) ? c.id : newId(), name: plain(c.name) || 'Cabinet', who: plain(c.who).slice(0, 40), state: c.state, from: /^[\w-]{1,60}$/.test(c.from) ? c.from : '', at: Number(c.at) || 0 });      // at: when it was taken from there or changed here
function tidy(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.cabs) || !Array.isArray(s.cols) || !s.cabs.every(goodCab)) return null;
  const cabs = s.cabs.slice(0, MOST.designs).map(tidyCab); let n = 0;
  const cols = s.cols.filter(Array.isArray).slice(0, MOST.cols).map(c => c.filter(i => Number.isInteger(i) && i >= 0 && i < cabs.length && ++n <= MOST.cabs).slice(0, MOST.high)).filter(c => c.length);
  return prune({ v: 1, id: /^[\w-]{1,60}$/.test(s.id) ? s.id : newId(), name: plain(s.name), at: Number(s.at) || 0, ...(s.plugs === true ? { plugs: true } : {}), cabs, cols });
}
// designs that stand nowhere go; the numbers follow
function prune(s) { const used = [...new Set(s.cols.flat())].sort((a, b) => a - b); return { ...s, cabs: used.map(i => s.cabs[i]), cols: s.cols.filter(c => c.length).map(c => c.map(i => used.indexOf(i))) }; }
const fresh = name => ({ v: 1, id: newId(), name, at: Date.now(), cabs: [], cols: [] });
let sets = [], cur = null, kept = true, opened = [];
{
  const o = recall(STORE); sets = (o && Array.isArray(o.sets) ? o.sets : []).map(tidy).filter(Boolean);
  cur = sets.find(s => s.id === (o || {}).cur) || sets[0] || null;
  opened = (recall(OPENED) || []); opened = (Array.isArray(opened) ? opened : []).filter(goodCab).slice(0, 40).map(d => ({ ...tidyCab(d), at: Number(d.at) || 0, pic: typeof d.pic === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(d.pic) && d.pic.length < 20000 ? d.pic : '' }));
}
function keep() { kept = G.store(STORE, JSON.stringify({ v: 1, cur: cur && cur.id, sets: sets.filter(s => s.cols.length || s.name) })); }
const hist = [], future = [];
const snap = () => JSON.stringify({ sets, cur: cur && cur.id });
let last = snap(), lastTag = '';
function back(from, to) { if (!from.length) return; to.push(last); last = from.pop(); const o = JSON.parse(last); sets = o.sets; cur = sets.find(s => s.id === o.cur) || null; sel = target = placing = null; lastTag = ''; keep(); draw(); }
// every change of the arrangement goes through here
function change(f, tag) {
  if (!cur) { cur = fresh(''); sets.unshift(cur); }
  const i = sets.indexOf(cur), n = copy(cur); f(n); cur = prune(n); cur.at = Date.now(); sets[i] = cur; done(tag);
}
function done(tag) { const now = snap(); if (now !== last) { if (!(tag && tag === lastTag)) { hist.push(last); if (hist.length > 60) hist.shift(); } future.length = 0; last = now; lastTag = tag || ''; } keep(); draw(); }

// designs of others that were opened here, the last one first
function remember(d, pic) {
  const o = tidyCab({ id: '', name: d.name, who: d.who, state: d.state }), key = codeOf(o); if (!key) return;
  o.id = 'o' + key.slice(0, 40); opened = [{ ...o, at: Date.now(), pic: pic || (opened.find(x => x.id === o.id) || {}).pic || '' }, ...opened.filter(x => x.id !== o.id)].slice(0, 40);
  if (!G.store(OPENED, JSON.stringify(opened))) { opened = opened.map((x, i) => i < 8 ? x : { ...x, pic: '' }); G.store(OPENED, JSON.stringify(opened)); }
}
const codeOf = c => { const st = read({ ...c.state, name: '' }); return st ? ShareCode.encode(G.design.forLink(st, '')) : ''; };

// ---------------------------------------------------------------- the cabinets as settings
const known = new Map();             // a state's text -> {st, get, size, code}
function facts(c) {
  const key = JSON.stringify(c.state); let k = known.get(key);
  if (!k) { const st = read(c.state); k = st ? { st, get: G.valueOf(st), code: codeOf(c) } : null; if (k) k.size = Together.size(k.get); known.set(key, k); if (known.size > 200) known.delete(known.keys().next().value); }
  return k;
}
const cabAt = ([c, r], s = cur) => s.cabs[s.cols[c][r]], total = s => s.cols.reduce((a, c) => a + c.length, 0);
const board = s => { try { return Together.board(s.cols.map(c => c.map(i => facts(s.cabs[i]).get))); } catch (e) { console.error(e); return { issues: [], keys: {}, from: {}, joints: [], place: s.cols.map(() => []), size: [0, 0, 0] }; } };
const nth = n => ['1st', '2nd', '3rd'][n - 1] || n + 'th';
// how to say which one is meant: by its name, and where it stands if there are several
function call(at) { const n = cabAt(at).name, twin = cur.cols.flat().filter(i => cur.cabs[i].name === n).length > 1; return twin ? `${n} (${where(at)})` : n; }
const where = ([c, r]) => [cur.cols.length > 1 ? `${nth(c + 1)} stack` : '', cur.cols[c].length > 1 ? r === 0 ? 'at the bottom' : r === cur.cols[c].length - 1 ? 'on top' : `${nth(r + 1)} from below` : ''].filter(Boolean).join(', ') || 'alone';
const words = get => `${get('grid_width')} wide, ${get('grid_depth')} deep, ${many(get('num_drawers'), 'drawer')}`;

// ---------------------------------------------------------------- changing the arrangement
let sel = null, target = null, placing = null, view = 'build', judged = { issues: [], keys: {}, joints: [], size: [0, 0, 0] };       // sel: [column, row]; target: {col, row, fresh: a new column there}
const sameCab = (a, b) => a.name === b.name && a.who === b.who && JSON.stringify(a.state) === JSON.stringify(b.state);
// does it go together with its neighbours there?
function fitsAt(c, g) {
  const get = facts(c).get, at = (col, row) => { const x = cur.cols[col] && cur.cols[col][row]; return x === undefined ? null : facts(cur.cabs[x]).get; }, bad = l => l.some(i => i.level === 'bad'); if (g.fresh) return true;
  let l = g.row - 1, u = g.row; if (placing && placing.at && placing.at[0] === g.col) { if (placing.at[1] === l) l--; if (placing.at[1] === u) u++; } const low = at(g.col, l), up = at(g.col, u); return !(low && bad(Together.on(get, low))) && !(up && bad(Together.on(up, get)));
}
const full = () => cur && (total(cur) >= MOST.cabs ? `An arrangement holds up to ${MOST.cabs} cabinets.` : '');
function put(s, i, g) { if (g.fresh) { s.cols.splice(g.col, 0, [i]); return [g.col, 0]; } s.cols[g.col].splice(g.row, 0, i); return [g.col, g.row]; }
// The person always says where one goes: a place first (target) and then a cabinet, or a cabinet first and then a place (placing). Only the very first one needs no place.
function add(c, g = target) {
  if (!g && !(cur && cur.cols.length)) g = { col: 0, row: 0, fresh: true };
  if (!g) { const no = full(); if (no) say(no); else place({ cab: c }); return; }
  const no = full() || (g.fresh ? cur && cur.cols.length >= MOST.cols && 'There is no room for one more stack.' : cur.cols[g.col].length >= MOST.high && 'This stack is as high as it can get here.') ||
    (cur && cur.cabs.length >= MOST.designs && !cur.cabs.some(x => sameCab(x, c)) && `An arrangement holds up to ${MOST.designs} different cabinets.`);
  if (no) { say(no); return; }
  let at; change(s => { let i = s.cabs.findIndex(x => sameCab(x, c)); if (i < 0) { s.cabs.push(tidyCab({ ...c, id: '', at: Date.now() })); i = s.cabs.length - 1; } at = put(s, i, g); sel = at; target = placing = null; });
  say(`${c.name} added${total(cur) > 1 ? `: ${where(sel)}` : ''}.`);
}
// at: [column, row]; g: the place it goes to, counted before it is taken away
function move(at, g) {
  const [c, r] = at, alone = cur.cols[c].length === 1;
  if (!g.fresh && g.col === c && (g.row === r || g.row === r + 1)) return;
  if (g.fresh && alone && (g.col === c || g.col === c + 1)) return;
  if (!g.fresh && g.col !== c && cur.cols[g.col].length >= MOST.high || g.fresh && !alone && cur.cols.length >= MOST.cols) { say('There is no room there.'); return; }
  change(s => {
    const i = s.cols[c][r]; g = { ...g }; s.cols[c][r] = -1; let to = put(s, i, g);
    const at0 = s.cols.findIndex(x => x.includes(-1)), r0 = s.cols[at0].indexOf(-1); s.cols[at0].splice(r0, 1);
    if (!s.cols[at0].length) { s.cols.splice(at0, 1); if (to[0] > at0) to = [to[0] - 1, to[1]]; } else if (to[0] === at0 && to[1] > r0) to = [to[0], to[1] - 1];
    sel = to; target = null;
  });
}
// what: {cab: a new one} or {at: one of the arrangement}. All places light up, in the front view and in 3D
function place(what) { placing = what; target = null; if (what && what.cab) sel = null; draw('sel'); if (what) { $('ar-h').scrollIntoView({ block: 'start', behavior: 'smooth' }); $('ar-cancelplace').focus({ preventScroll: true }); } }
function drop(g) { const p = placing; if (!p) return; if (p.at) { placing = null; const was = JSON.stringify(cur.cols); move(p.at, g); if (JSON.stringify(cur.cols) === was) draw('sel'); else say(`${cabAt(sel).name}: ${where(sel)}.`); } else add(p.cab, g); }
const placed = () => placing && (placing.cab || cabAt(placing.at));
// (a place right beside the one that is moved changes nothing)
const noMove = g => { if (!placing || !placing.at) return false; const [c, r] = placing.at; return g.fresh ? cur.cols[c].length === 1 && (g.col === c || g.col === c + 1) : g.col === c && (g.row === r || g.row === r + 1); };
// one step with a button: through the stacks, and between them as a stack of its own
function step(d) {
  const [c, r] = sel, alone = cur.cols[c].length === 1;
  if (d === 'up') { if (r < cur.cols[c].length - 1) move(sel, { col: c, row: r + 2 }); return; }
  if (d === 'down') { if (r > 0) move(sel, { col: c, row: r - 1 }); return; }
  if (!alone) move(sel, { col: d === 'left' ? c : c + 1, row: 0, fresh: true });
  else { const to = d === 'left' ? c - 1 : c + 1; if (cur.cols[to]) move(sel, { col: to, row: Math.min(r, cur.cols[to].length) || cur.cols[to].length }); }
}
const canStep = d => { const [c, r] = sel, col = cur.cols[c]; return d === 'up' ? r < col.length - 1 : d === 'down' ? r > 0 : col.length > 1 ? cur.cols.length < MOST.cols : !!cur.cols[d === 'left' ? c - 1 : c + 1]; };
function remove(at) { const n = cabAt(at).name; change(s => { s.cols[at[0]].splice(at[1], 1); sel = target = null; }); say(`${n} taken out. Undo brings it back.`); }
// new settings for the cabinets at these places. Others of the same design stay as they are. changes: [[cells, f], ...], one step for Undo
function alter(cells, f) { alterAll([[cells, f]]); }
function alterAll(changes) { change(s => { const n = altered(s, changes); s.cabs = n.cabs; s.cols = n.cols; }); }
function altered(s0, changes) {
  const s = copy(s0);
  for (const [cells, f] of changes) {
    const by = new Map(); for (const [c, r] of cells) { const i = s.cols[c][r]; if (!by.has(i)) by.set(i, []); by.get(i).push([c, r]); }
    for (const [i, at] of by) {
      const all = s.cols.flat().filter(x => x === i).length === at.length, now = tidyCab({ ...f(copy(s.cabs[i])), id: all ? s.cabs[i].id : '' });
      let to = s.cabs.findIndex((x, k) => k !== i && sameCab(x, now)); if (to < 0) { if (all) { s.cabs[i] = now; continue; } s.cabs.push(now); to = s.cabs.length - 1; }
      for (const [c, r] of at) s.cols[c][r] = to;
    }
  }
  return prune(s);
}
// everything that can be made to fit, in one step: the first way that is offered for each thing
const byFix = f => f.changes.map(x => [x.cells, c => withParams(c, x.params)]), badOf = b => b.issues.filter(i => i.level === 'bad').length;
function fitAll() {
  let s = cur, b = judged;
  for (let k = 0; k < 30 && badOf(b); k++) { let next = null; for (const i of b.issues) if (i.level === 'bad' && i.fixes.length) { const n = altered(s, byFix(i.fixes[0])), m = board(n); if (badOf(m) < badOf(b)) { next = [n, m]; break; } } if (!next) break; [s, b] = next; }
  return s === cur ? null : { set: s, left: badOf(b) };
}
function fixAll(code) { let s = cur; for (let k = 0; k < 80; k++) { const i = board(s).issues.find(x => x.code === code && x.fixes && x.fixes.length); if (!i) break; const n = altered(s, byFix(i.fixes[0])); if (board(n).issues.filter(x => x.code === code).length >= board(s).issues.filter(x => x.code === code).length) break; s = n; } return s === cur ? null : s; }
const lookOffers = s => Looks.offers(s, facts, board, altered, sel);
function lookAll() { let s = cur; for (let k = 0; k < 8; k++) { const o = lookOffers(s).find(x => !x.ask); if (!o) break; const n = altered(s, o.changes); if (JSON.stringify([n.cols, n.cabs.map(c => c.state)]) === JSON.stringify([s.cols, s.cabs.map(c => c.state)])) break; s = n; } return s; }
const adopt = (n, more) => change(s => { sel = null; s.cabs = copy(n.cabs); s.cols = copy(n.cols); if (more) Object.assign(s, more); });
const withParams = (c, params) => { const st = read(c.state); Object.assign(st.params, params); return { ...c, state: bare(read({ ...G.design.write(st) })) }; };

// ---------------------------------------------------------------- changing one of its cabinets with the ordinary page
let editing = null;       // {cells, name, back: the design that was on the screen}
function edit(cells) {
  const c = cabAt(cells[0]); editing = { set: cur.id, cells, name: c.name, back: { ...bare(G.state), name: G.state.name, preset: G.state.preset } };
  G.open({ ...c.state, name: c.name }); UI.show('Drawers'); bar();
}
function bar() {
  $('ar-bar').hidden = !editing; if (!editing) return;
  $('ar-barname').textContent = `${editing.name}${editing.cells.length > 1 ? `, all ${editing.cells.length}` : ''}`;
}
function leave(save) {
  const e = editing, name = plain(G.state.name) || e.name, state = bare(G.state); editing = null; bar();
  if (save && cur && cur.id === e.set) { alter(e.cells, c => ({ ...c, name, state, at: Date.now() })); sel = e.cells[0]; }
  G.open(e.back); UI.show('Arrange'); say(save ? `${name} is changed in the arrangement.` : 'Nothing was changed.');
}

// ---------------------------------------------------------------- the picture in 3D
const pictures = new Map(), COLORS = { pick: 0x4a5fc1, bad: 0xd0382c }; let group = null, drawing = 0, shownBox = '';
async function picture(c) { const f = facts(c), key = f.code + f.st.bed; let p = pictures.get(key); if (!p) { p = await Render.outside(G.settingsOf(f.st)); pictures.set(key, p); if (pictures.size > 60) pictures.delete(pictures.keys().next().value); } return p; }
function materials(st) {
  const by = new Map();
  return hex => {
    if (by.has(hex)) return by.get(hex);
    const o = Paint.ofHex(hex), f = o ? Filaments.get(Paint.filament(st.paint, o.k, o.what, st.bed)) : null, look = G.finish(f ? f.finish : 'basic');
    const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(f ? f.hex : '#' + hex).convertSRGBToLinear(), ...look, ...(look.transparent ? { opacity: 0.55 + 0.4 * (f.alpha || 1) } : {}) }); by.set(hex, m); return m;
  };
}
// where every cabinet stands: [{col, row, i, x, z, size}], x and z the low corner of its panels
function places(s) {
  const out = []; let x = 0;
  s.cols.forEach((c, col) => { let z = 0; const w = Math.max(...c.map(i => facts(s.cabs[i]).size.w)); c.forEach((i, row) => { const { size } = facts(s.cabs[i]); out.push({ col, row, i, left: x, x: x + (w - size.w) / 2, z, size }); z += size.h; }); x += w; });
  return out;
}
function clearScene() { if (!group) return; group.traverse(o => { if (o.userData.mine) o.geometry.dispose(); }); for (const m of group.userData.materials || []) m.dispose(); }
async function scene() {
  const id = ++drawing; if (G.no3d || UI.tab !== 'Arrange') return;
  if (!cur || !cur.cols.length) { $('ar-empty').hidden = false; clearScene(); group = new THREE.Group(); group.userData.empty = true; shownBox = ''; G.showGuest(group, [[0, 0, 0], [400, 250, 300]]); return; }
  $('ar-empty').hidden = true;
  const s = cur, P = places(s), where3 = judged.place, pics = new Array(s.cabs.length); let waiting = s.cabs.length;
  const wait = setTimeout(() => { if (id === drawing) pillText('Building the cabinets…'); }, 250);
  await Promise.all(s.cabs.map(async (c, i) => { try { pics[i] = await picture(c); } catch (e) { if (e.message === 'cancelled') try { pics[i] = await picture(c); } catch (_) { /* a box stands for it */ } else console.error(e); } waiting--; if (id === drawing && waiting) pillText(`Building the cabinets: ${s.cabs.length - waiting} of ${s.cabs.length}`); }));
  clearTimeout(wait); if (id !== drawing || UI.tab !== 'Arrange') return; pillText('');
  clearScene();
  const g = new THREE.Group(), mats = s.cabs.map(c => materials(facts(c).st)), all = []; g.userData.materials = all;
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const p of P) {
    const o = Together.origin(facts(s.cabs[p.i]).get), at = where3[p.col][p.row], cab = new THREE.Group(), pic = pics[p.i];
    p.box = [at[0] + o[0], at[1] + o[1], at[2] + o[2]]; cab.position.set(...at); cab.userData.at = [p.col, p.row]; g.add(cab);
    if (pic) for (const q of pic.pieces) { const m = new THREE.Mesh(Render.geometry(q.mesh), mats[p.i](q.hex)); m.castShadow = m.receiveShadow = true; m.position.set(...q.at); m.rotation.x = q.turn * Math.PI / 180; cab.add(m); }
    else { const b = new THREE.Mesh(new THREE.BoxGeometry(p.size.w, p.size.d, p.size.h), new THREE.MeshStandardMaterial({ color: 0x999999 })); b.position.set(o[0] + p.size.w / 2, o[1] + p.size.d / 2, o[2] + p.size.h / 2); b.userData.mine = true; all.push(b.material); cab.add(b); }
    const box = pic ? pic.box : [o, [o[0] + p.size.w, o[1] + p.size.d, o[2] + p.size.h]];
    for (let d = 0; d < 3; d++) { lo[d] = Math.min(lo[d], box[0][d] + at[d]); hi[d] = Math.max(hi[d], box[1][d] + at[d]); }
  }
  g.traverse(o => { if (o.isMesh && !all.includes(o.material)) all.push(o.material); });
  g.userData.places = P; group = g; lastBox = [lo, hi]; Render.hold(new Set(pics.filter(Boolean).flatMap(p => p.units))); const b = [lo, hi], key = JSON.stringify(b.map(v => v.map(Math.round))); G.showGuest(g, b, key === shownBox); shownBox = key; outlines(); ghosts();
}
// a frame round the selected cabinet, and red ones round those that do not go together
function outlines() {
  if (!group || !group.userData.places) return; const P = group.userData.places;
  for (const l of group.children.filter(x => x.userData.frame)) { l.geometry.dispose(); l.material.dispose(); group.remove(l); }
  const bad = new Set(judged.issues.filter(i => i.level === 'bad').flatMap(i => i.cells.map(String)));
  for (const p of P) {
    const on = sel && sel[0] === p.col && sel[1] === p.row, no = bad.has(String([p.col, p.row])); if (!on && !no) continue;
    for (const [color, e] of [...(no ? [[COLORS.bad, 1]] : []), ...(on ? [[COLORS.pick, 4], [COLORS.pick, 5]] : [])]) {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(p.size.w + 2 * e, p.size.d + 2 * e + 24, p.size.h + 2 * e)), new THREE.LineBasicMaterial({ color, depthTest: true }));
      l.position.set(p.box[0] + p.size.w / 2, p.box[1] + p.size.d / 2 - 12, p.box[2] + p.size.h / 2); l.userData.frame = true; group.add(l);
    }
  }
  G.draw();
}
// the places in 3D while one is being placed (or a place is marked): see-through boxes as large as the cabinet, with a plus on the front
let plusMap = null;
function ghosts() {
  if (!group || !group.userData.places) return; for (const m of group.children.filter(x => x.userData.g)) { m.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); group.remove(m); }
  const what = placed(), P = group.userData.places, end = judged.size[0], y0 = Math.min(...P.map(p => p.box[1])), foot = P.length ? Math.min(...P.filter(p => !p.row).map(p => p.box[2])) : 0; if (!what && !target) { if (shownBox === 'places') { G.showGuest(group, lastBox); shownBox = ''; } G.draw(); return; }
  const size = what ? facts(what).size : { w: 0, d: 0, h: 60 }, list = [];
  cur.cols.forEach((c, col) => { const t = P.find(p => p.col === col && p.row === c.length - 1), w = size.w || t.size.w, d = size.d || t.size.d; if (c.length < MOST.high) list.push([{ col, row: c.length }, t.box[0] + (t.size.w - w) / 2, t.box[2] + t.size.h, w, d]); });
  const w = size.w || P[0].size.w, d = size.d || P[0].size.d, h = what ? size.h : P[0].size.h, gap = 25; if (cur.cols.length < MOST.cols) list.push([{ col: 0, row: 0, fresh: true }, -w - gap, foot, w, d, h], [{ col: cur.cols.length, row: 0, fresh: true }, end + gap, foot, w, d, h]);
  if (!plusMap) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#3346a8'; x.fillRect(56, 28, 16, 72); x.fillRect(28, 56, 72, 16); plusMap = new THREE.CanvasTexture(c); }
  for (const [g, x, z, w, d, h = size.h] of list) {
    if (what ? noMove(g) : JSON.stringify(g) !== JSON.stringify(target)) continue;
    const ok = !what || fitsAt(what, g), color = what ? ok ? 0x2f9e63 : 0xd99a1c : COLORS.pick, o = new THREE.Group(), box = new THREE.BoxGeometry(w - 4, d - 4, h - 4), s = Math.min(judged.size[2] * 0.2, w * 0.36, h * 0.6);
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.28, depthWrite: false })), e = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color })), p = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: plusMap, transparent: true, side: THREE.DoubleSide }));
    p.rotation.x = Math.PI / 2; p.renderOrder = 2; p.position.y = -d / 2 - 1; o.add(m, e, p); o.position.set(x + w / 2, y0 + d / 2, z + h / 2 + 2); o.userData.g = g; group.add(o);
  }
  if (list.length && what) { const b = [Infinity, Infinity, Infinity], t = [-Infinity, -Infinity, -Infinity], grow = (o, z) => { for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], o[i]); t[i] = Math.max(t[i], z[i]); } }; for (const p of P) grow(p.box, [p.box[0] + p.size.w, p.box[1] + p.size.d, p.box[2] + p.size.h]); for (const [, x, z, w, d, h = size.h] of list) grow([x, y0, z], [x + w, y0 + d, z + h]); G.showGuest(group, [b, t]); shownBox = 'places'; } else if (shownBox === 'places') { G.showGuest(group, lastBox); shownBox = ''; }
  G.draw();
}
let lastBox = null;
const pillText = t => { $('pill').hidden = !t; if (t) $('pilltext').textContent = t; };
{
  const canvas = $('stage').querySelector('canvas'); let down = null;
  canvas.addEventListener('pointerdown', e => { down = e.isPrimary ? [e.clientX, e.clientY, Date.now()] : null; });
  // (before the page's own listener, which looks for a part of the one cabinet)
  $('stage').addEventListener('pointerup', e => {
    if (UI.tab !== 'Arrange' || e.target !== canvas) return; e.stopPropagation();
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || Date.now() - down[2] > 600 || !group) return;
    const h = G.aim(e.clientX, e.clientY).intersectObjects(group.children, true).find(x => x.object.isMesh); let o = h && h.object; while (o && !o.userData.at && !o.userData.g) o = o.parent;
    if (o && o.userData.g) { if (placing) drop(o.userData.g); return; } if (placing) return;
    pick(o ? o.userData.at : null, true);
  }, true);
}

// ---------------------------------------------------------------- the front view, to place them in
const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
function pick(at, show) { placing = null; sel = at && !(same(sel, at) && !show) ? at : null; target = null; draw('sel'); if (at && show) { const el = document.querySelector('.ar-cab.sel'); if (el) el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }
let scale = 1, spots = [];           // spots: where one can be dropped: {g, x, y, w, h}, px in the board
const EDGE = 34, PLUS = 40;
function drawBoard() {
  const el = $('ar-board'), room = el.parentNode.clientWidth || 360, had = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.k : null, x0 = $('ar-scroll').scrollLeft;
  el.replaceChildren(); spots = [];
  const P = cur ? places(cur) : [], W = Math.max(1, ...P.map(p => p.x + p.size.w)), H = Math.max(1, ...P.map(p => p.z + p.size.h)), least = Math.min(...P.map(p => p.size.w), 999);
  scale = P.length ? Math.max(Math.min((room - 2 * EDGE) / W, 330 / H, 0.62), 62 / least) : 1;
  const high = P.length ? H * scale : 0, width = Math.max(room, W * scale + 2 * EDGE), left = P.length ? (width - W * scale) / 2 : 0, height = high + PLUS + 14;
  el.style.width = width + 'px'; el.style.height = (P.length ? height : 0) + 'px'; $('ar-scroll').hidden = !P.length;
  if (!P.length) return;
  const base = height - 8, bad = new Map(); for (const i of judged.issues) if (i.level !== 'info') for (const c of i.cells) if (bad.get(String(c)) !== 'bad') bad.set(String(c), i.level);
  const what = placed(), key = g => JSON.stringify(g);
  const plus = (g, x, y, w, h, label, small) => {
    if (noMove(g)) return; const ok = !what || fitsAt(what, g);
    const b = button(`ar-plus${small ? ' small' : ''}${what ? ok ? ' ok' : ' hard' : ''}`, '+', () => { if (placing) { drop(g); return; } target = target && key(target) === key(g) ? null : g; draw('sel'); if (target) $('ar-add').scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    b.dataset.k = 'p' + key(g); b.setAttribute('aria-label', `${what ? `Put ${what.name} ` : 'Add one '}${label}${ok ? '' : ', needs a change to fit'}`); if (!what) b.setAttribute('aria-pressed', String(!!target && key(target) === key(g))); Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); el.append(b);
  };
  el.classList.toggle('placing', !!what); const late = [];
  const by = (c, r) => what || sel && sel[0] === c && (sel[1] === r || sel[1] === r - 1) || target && !target.fresh && target.col === c && target.row === r;      // between two of a stack: shown when it matters
  cur.cols.forEach((c, col) => {
    const own = P.filter(p => p.col === col), x = left + own[0].left * scale, w = Math.max(...own.map(p => p.size.w)) * scale, top = base - own.reduce((a, p) => a + p.size.h, 0) * scale;
    if (c.length < MOST.high) plus({ col, row: c.length }, x + w / 2 - 22, top - PLUS, 44, 36, `on top of the ${nth(col + 1)} stack`);
    spots.push({ g: { col, row: c.length }, x, y: top - 6, w, h: 0 });
    for (const p of own) {
      const cab = cur.cabs[p.i], f = facts(cab), b = button('ar-cab'), at = [col, p.row], y = base - (p.z + p.size.h) * scale, h = p.size.h * scale, L = Drawers.list(f.get), up = Drawers.pitches(f.get, L), sum = up.reduce((a, v) => a + v, 0), paint = f.st.paint, col2 = (k, what) => Paint.color(paint, k, what || 'body', f.st.bed);
      Object.assign(b.style, { left: left + p.x * scale + 'px', top: y + 'px', width: p.size.w * scale + 'px', height: h + 'px', background: col2('cabinet_side_left') });
      const face = make('span', 'ar-face'); L.forEach((d, k) => { const i = make('i'); i.style.background = col2(Paint.front(k)); i.style.flex = String(up[k] / sum); face.prepend(i); }); b.append(face);
      const t = make('span', 'ar-name', cab.name); b.append(t); const mark = bad.get(String(at));
      if (mark) { b.classList.add(mark); b.append(make('span', 'ar-mark', '!')); } if (same(sel, at)) b.classList.add('sel');
      b.dataset.k = 'c' + at; b.setAttribute('aria-label', `${cab.name}, ${where(at)}${mark === 'bad' ? ', does not fit' : ''}`); b.setAttribute('aria-pressed', String(same(sel, at)));
      b.addEventListener('click', () => { if (!held) pick(at); }); drag(b, () => ({ at, name: cab.name, el: b })); el.append(b);
      spots.push({ g: { col, row: p.row }, x, y: y + h, w, h: 0 });
      if (by(col, p.row) && c.length < MOST.high) late.push([{ col, row: p.row }, x + w / 2 - 14, y + h - (p.row ? 14 : 27), 28, 28, p.row ? `between the ${nth(p.row)} and the ${nth(p.row + 1)} in the ${nth(col + 1)} stack` : `at the bottom of the ${nth(col + 1)} stack`, true]);
    }
  });
  for (const a of late) plus(...a);
  // new stacks: left, right, and between two
  let x = left; if (cur.cols.length < MOST.cols) for (let k = 0; k <= cur.cols.length; k++) {
    const g = { col: k, row: 0, fresh: true }; spots.push({ g, x, y: base - high, w: 0, h: high });
    if (k === 0) plus(g, x - EDGE, base - 48, EDGE - 4, 44, 'on the left'); if (k === cur.cols.length) plus(g, x + 4, base - 48, EDGE - 4, 44, 'on the right');
    else if (k > 0 && (what || sel && (sel[0] === k || sel[0] === k - 1) || target && target.fresh && target.col === k)) plus(g, x - 14, base - 30, 28, 28, `between the ${nth(k)} and the ${nth(k + 1)} stack`, true);
    if (k < cur.cols.length) x += Math.max(...P.filter(p => p.col === k).map(p => p.size.w)) * scale;
  }
  const floor = make('div', 'ar-floor'); floor.style.top = base + 'px'; el.append(floor);
  $('ar-scroll').scrollLeft = x0; if (had) { const f = [...el.children].find(e => e.dataset.k === had); if (f) f.focus({ preventScroll: true }); }
}
// dragging: a cabinet of the board, or a card from the list below. what(): {at} or {cab}, name, el
let held = null;
function drag(el, what, handle = el) {
  handle.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary || held) return;
    // a finger scrolls the page; it drags only the cabinet that is selected
    if (e.pointerType !== 'mouse' && !el.classList.contains('sel')) return;
    const x = e.clientX, y = e.clientY; let ghost = null, spot = null, line = null, timer = 0;
    const go = v => {
      if (!ghost) {
        if (Math.hypot(v.clientX - x, v.clientY - y) < 7) return;
        held = what(); ghost = make('div', 'ar-ghost', held.name); document.body.append(ghost); line = make('div', 'ar-line'); $('ar-board').append(line); document.body.classList.add('dragging'); if (held.at) held.el.classList.add('gone');
        timer = setInterval(() => { const s = $('ar-scroll').getBoundingClientRect(); if (last && last.clientX > s.right - 30) $('ar-scroll').scrollLeft += 12; if (last && last.clientX < s.left + 30) $('ar-scroll').scrollLeft -= 12; const p = $('panes').getBoundingClientRect(); if (last && last.clientY < p.top + 40) $('panes').scrollTop -= 14; else if (last && last.clientY > p.bottom - 40) $('panes').scrollTop += 14; }, 30);
      }
      last = v; v.preventDefault(); ghost.style.transform = `translate(${v.clientX + 12}px,${v.clientY + 12}px)`;
      const b = $('ar-board').getBoundingClientRect(), px = v.clientX - b.left, py = v.clientY - b.top, inside = px > -50 && px < b.width + 50 && py > -50 && py < b.height + 50;
      const far = s => { const dx = Math.max(s.x - px, 0, px - s.x - s.w), dy = Math.max(s.y - py, 0, py - s.y - s.h); return s.w ? Math.hypot(dx * 3, dy) : Math.hypot(dx, dy) + 6; };      // beside a stack means a new one there
      spot = inside ? spots.reduce((a, s) => !a || far(s) < far(a) ? s : a, null) : null; line.hidden = !spot;
      if (spot) Object.assign(line.style, spot.w ? { left: spot.x + 'px', top: spot.y - 2 + 'px', width: spot.w + 'px', height: '5px' } : { left: spot.x - 2 + 'px', top: spot.y + 'px', width: '5px', height: spot.h + 'px' });
    };
    let last = null;
    const end = drop => {
      removeEventListener('pointermove', go); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop); removeEventListener('keydown', esc, true); clearInterval(timer);
      const h = held; if (ghost) { ghost.remove(); line.remove(); document.body.classList.remove('dragging'); if (h.at) h.el.classList.remove('gone'); }
      setTimeout(() => { held = null; });
      if (ghost && drop && spot) { if (h.at) move(h.at, spot.g); else add(h.cab, spot.g); } else if (ghost && drop && !h.at && !(cur && cur.cols.length)) { const b = $('stage').getBoundingClientRect(); if (last.clientX > b.left && last.clientX < b.right && last.clientY > b.top && last.clientY < b.bottom) add(h.cab); }
    };
    const up = () => end(true), stop = () => end(false), esc = k => { if (k.key === 'Escape') { k.stopPropagation(); end(false); } };
    addEventListener('pointermove', go, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', stop); addEventListener('keydown', esc, true);
  });
}

// ---------------------------------------------------------------- the rest of the page
const ARROW = { left: 'M19 12H5M11 6l-6 6 6 6', right: 'M5 12h14M13 6l6 6-6 6', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6' };
function tools() {
  const el = $('ar-tools'), had = el.contains(document.activeElement) ? document.activeElement.dataset.k : ''; el.replaceChildren(); el.hidden = !sel || !!placing; if (el.hidden) return;
  const c = cabAt(sel), f = facts(c), n = cur.cols.flat().filter(i => i === cur.cols[sel[0]][sel[1]]).length, r = make('div', 'ar-moves'), acts = make('div', 'actions');
  const t = make('div', 'ar-what'); t.append(make('b', '', c.name), make('span', 'note', `${words(f.get)}. ${where(sel)[0].toUpperCase() + where(sel).slice(1)}.${c.who ? ` By ${c.who}.` : ''}`)); el.append(t);
  for (const d of ['left', 'right', 'up', 'down']) { const b = button('', '', () => step(d)); b.dataset.k = d; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ARROW[d]}"/></svg>`; b.setAttribute('aria-label', { left: 'Move left', right: 'Move right', up: 'Move up', down: 'Move down' }[d]); b.disabled = !canStep(d); r.append(b); }
  const act = (k, text, f2) => { const b = button('', text, f2); b.dataset.k = k; acts.append(b); };
  act('move', 'Move it', () => place({ at: sel })); act('more', 'One more', () => place({ cab: c }));
  const all = []; cur.cols.forEach((x, col) => x.forEach((i, row) => { if (i === cur.cols[sel[0]][sel[1]]) all.push([col, row]); }));
  act('edit', n > 1 ? 'Change only this one' : 'Change it', () => edit([sel])); if (n > 1) act('editall', `Change all ${n}`, () => edit([sel, ...all.filter(a => !same(a, sel))]));
  act('out', 'Remove', () => remove(sel));
  el.append(r, acts);
  const newer = c.from && Designs.list.find(d => d.id === c.from && d.at > c.at); if (newer && facts(newer) && facts(newer).code !== f.code) { const d = make('div', 'notice calm'), a = make('div', 'actions'); a.append(button('', 'Use the one from My designs', () => alter(all, x => ({ ...x, name: newer.name, state: copy(newer.state) })))); d.append(make('span', '', `${newer.name} under My designs was changed after you put it here.`), a); el.append(d); }
  if (had) { const b = el.querySelector(`[data-k=${had}]`); if (b && !b.disabled) b.focus({ preventScroll: true }); else { const o = [...el.querySelectorAll('button')].find(x => !x.disabled); if (o) o.focus({ preventScroll: true }); } }
}
const told = (t, cells) => t.replace(/\{(\d)\}/g, (_, i) => cells[i] ? call(cells[i]) : '');
function check() {
  const el = $('ar-check'), n = cur ? total(cur) : 0; el.replaceChildren(); $('ar-checkbox').hidden = !n; if (!n) return;
  const I = judged.issues, bad = I.filter(i => i.level === 'bad'), warn = I.filter(i => i.level === 'warn'), sum = $('ar-sum');
  sum.className = bad.length ? 'warn' : 'good'; sum.textContent = n === 1 ? 'Add another cabinet to see if they go together.' : bad.length ? `${bad.length === 1 ? 'One thing does' : `${bad.length} things do`} not fit yet.` : 'They all go together.'; if (n === 1) sum.className = 'note';
  if (bad.length > 1) { const f = fitAll(); if (f) el.append(button('primary wide', f.left ? 'Fix what can be fixed' : 'Make them all fit', () => { adopt(f.set); say(f.left ? 'Some things still need you.' : 'They all go together now. Undo brings it back.'); })); }
  // the same thing at many places: said once for touching fronts, twice for the rest
  const seen = new Map(), all = [...bad, ...warn, ...I.filter(x => x.level === 'info')], same = c => all.filter(i => i.code === c);
  for (const i of all) {
    const k = (seen.get(i.code) || 0) + 1, many = same(i.code).length; seen.set(i.code, k);
    if (i.code === 'fronts' && many > 1) {
      if (k > 1) continue; const f = fixAll('fronts'), d = make('div', 'notice calm'), a = make('div', 'actions'); d.append(make('div', '', 'The drawer fronts of cabinets side by side touch. They can rub if the prints come out a little wide.'));
      if (f) { a.append(button('primary', 'Make the fronts of all neighbors a little narrower', () => { adopt(f); say('Changed. Undo brings it back.'); })); d.append(a); } el.append(d); continue;
    }
    const top = i.level === 'warn' ? 1 : 2; if (i.level !== 'bad' && k > top) { if (k === top + 1) el.append(make('div', 'note ar-info', `The same at ${many - top} more ${many === top + 1 ? 'place' : 'places'}.`)); continue; }
    const d = make('div', i.level === 'bad' ? 'notice' : i.level === 'warn' ? 'notice calm' : 'note ar-info'); d.append(make('div', '', told(i.text, i.cells)));
    const a = make('div', 'actions'); if (i.level !== 'info') a.append(button('', 'Show me', () => { sel = i.cells[0]; target = null; draw('sel'); $('ar-h').scrollIntoView({ block: 'start', behavior: 'smooth' }); }));
    for (const f of i.fixes || []) a.append(button(a.querySelector('.primary') ? '' : 'primary', told(f.text, i.cells).replace(/\.$/, ''), () => { alterAll(byFix(f)); say('Changed. Undo brings it back.'); }));
    if (a.children.length) d.append(a); el.append(d);
  }
}
function looks() {
  const n = cur ? total(cur) : 0, el = $('ar-looks'), K = judged.keys || {}; $('ar-lookbox').hidden = n < 2; el.replaceChildren(); if (n < 2) return;
  const O = lookOffers(cur), plugs = K.sbs_plug && !cur.plugs, easy = O.filter(o => !o.ask).length + (plugs ? 1 : 0); $('ar-looksum').textContent = O.length || plugs ? 'These make it look like one piece:' : 'It looks like one piece.'; $('ar-looksum').className = O.length || plugs ? 'note' : 'good';
  if (easy > 1) el.append(button('primary wide', easy < O.length + (plugs ? 1 : 0) ? 'Do the simple ones' : 'Do all of these', () => { adopt(lookAll(), K.sbs_plug ? { plugs: true } : null); say('Done. Undo brings it back.'); }));
  for (const o of O) el.append(button('wide ar-look', o.text, () => { alterAll(o.changes); sel = null; draw('sel'); say('Changed. Undo brings it back.'); }));
  if (plugs) el.append(button('wide ar-look', 'Close the open key holes with small plugs', () => { change(s => { s.plugs = true; }); say('The plugs are in the print plan now.'); }));
}
function numbers() {
  const n = cur ? total(cur) : 0; $('ar-facts').hidden = !n; if (!n) { $('dims').replaceChildren(); return; }
  const [w, d, h] = judged.size, K = judged.keys || {}, keys = (K.sbs_key || 0) + (K.sbs_tall_key || 0), t = `${[w, d, h].map(Math.round).join(' × ')} mm`;
  $('ar-size').replaceChildren(t, make('small', '', `${[w, d, h].map(v => (v / 25.4).toFixed(1)).join(' × ')} in. Width, depth, height`));
  $('ar-count').textContent = `${many(n, 'cabinet')}, ${many(cur.cols.flat().reduce((a, i) => a + facts(cur.cabs[i]).get('num_drawers'), 0), 'drawer')}`;
  $('ar-keys').textContent = keys ? [K.sbs_key ? many(K.sbs_key, 'key') : '', K.sbs_tall_key ? many(K.sbs_tall_key, 'tall key') : ''].filter(Boolean).join(' and ') : 'None needed';
  $('ar-keysnote').textContent = keys ? `Small keys hold neighbors together.${K.sbs_tall_key ? ' Tall keys hold four cabinets where they meet.' : ''} They are in the print plan.` : '';
  $('ar-plugsbox').hidden = !K.sbs_plug; $('ar-plugsnote').textContent = K.sbs_plug ? `${many(K.sbs_plug, 'small plug')} for the key holes that stay open on the outside.` : ''; $('ar-plugs').checked = !!cur.plugs;
  $('dims').replaceChildren(t);
}
let nowPic = '';                    // the cabinet of the ordinary page, for the list
let paletteKey = '';
function palette() {
  const el = $('ar-list'), mine = { id: 'now', name: plain(G.state.name) || 'My cabinet', who: '', state: bare(G.state), from: '', pic: nowPic }, code = codeOf(mine), stand = !!(cur && cur.cols.length);
  $('ar-goal').textContent = !stand ? 'Take the first one.' : target ? 'Choose the cabinet for the place you marked.' : 'Press Add, then choose its place. Or tap a + above first.';
  const groups = [['The cabinet you are making', Designs.list.some(d => codeOf(d) === code) ? [] : [mine]], ['My designs', Designs.list.map(d => ({ id: d.id, name: d.name, who: d.who, state: d.state, from: d.id, pic: d.pic }))], ['Designs of others you opened', opened]];
  const key = JSON.stringify([target, sel, cur && cur.cols, cur && cur.cabs.map(c => c.state), groups.map(x => x[1].map(d => [d.id, d.name, d.state]))]); if (key === paletteKey) return; paletteKey = key;
  el.replaceChildren(...groups.filter(x => x[1].length).flatMap(([title, list]) => [make('h3', '', title), ...list.map(d => {
    const r = make('div', 'ar-card'), img = make('img'), t = make('div'), f = facts(d); img.alt = ''; img.draggable = false; if (d.pic) img.src = d.pic; else img.style.visibility = 'hidden';
    t.append(make('b', '', d.name), make('span', 'note', (f ? words(f.get) : 'Made with a newer version of this page. Reload the page to use it') + (d.who ? `. By ${d.who}` : '')));
    if (f && stand && target) { const ok = fitsAt(d, target); t.append(make('span', ok ? 'ar-yes' : 'ar-no', ok ? 'Fits there' : 'Needs a change to fit there')); }
    const b = button('', 'Add', () => add(d)); b.setAttribute('aria-label', `Add ${d.name}`); b.disabled = !f; r.append(img, t, b); if (f) drag(r, () => ({ cab: d, name: d.name })); return r;
  })]));
}
function head() {
  const what = placed(); $('ar-placebar').hidden = !what; if (what) $('ar-placename').textContent = what.name;
  const s = $('ar-which'); $('ar-more').hidden = sets.length < 2 && !(cur && cur.cols.length); s.hidden = sets.length < 2;
  s.replaceChildren(...sets.map((x, i) => new Option(x.name || `Arrangement ${i + 1}`, x.id))); if (cur) s.value = cur.id;
  if (document.activeElement !== $('ar-name')) $('ar-name').value = cur ? cur.name : ''; $('ar-named').hidden = !cur || !cur.cols.length;
  $('ar-undo').disabled = !hist.length; $('ar-redo').disabled = !future.length; $('ar-notkept').hidden = kept;
}
function say(t) { $('ar-say').textContent = ''; setTimeout(() => { $('ar-say').textContent = t; }, 30); clearTimeout(say.t); say.t = setTimeout(() => { $('ar-say').textContent = ''; }, 8000); }
// what: 'sel': only the selection changed
function draw(what) {
  if (UI.tab !== 'Arrange') return;
  if (what !== 'sel' && placing && placing.at && !(cur && cur.cols[placing.at[0]] && cur.cols[placing.at[0]][placing.at[1]] !== undefined)) placing = null;
  if (sel && !(cur && cur.cols[sel[0]] && cur.cols[sel[0]][sel[1]] !== undefined)) sel = null;
  if (what !== 'sel') judged = cur && cur.cols.length ? board(cur) : { issues: [], keys: {}, joints: [], size: [0, 0, 0] };
  head(); drawBoard(); tools(); check(); if (what !== 'sel') looks(); numbers(); palette(); $('ar-next').disabled = !(cur && cur.cols.length);
  if (what === 'sel') { outlines(); ghosts(); } else scene();
}

// ---------------------------------------------------------------- the print plan for all of it
function job() {
  if (!cur || !cur.cols.length) return null;
  const flat = cur.cols.flat(), K = judged.keys || {}, items = cur.cabs.map((c, i) => ({ id: c.id, name: c.name, state: { ...facts(c).st, name: c.name }, qty: flat.filter(x => x === i).length }));
  const extras = ['sbs_key', 'sbs_tall_key', ...(cur.plugs ? ['sbs_plug'] : [])].filter(k => K[k]).map(part => ({ part, qty: K[part], id: items[cur.cols[(judged.from[part] || [0, 0])[0]][(judged.from[part] || [0, 0])[1]]].id }));
  return { id: cur.id, name: cur.name || 'My arrangement', items, extras };
}
function mode(v) {
  view = v; $('ar-build').hidden = v !== 'build'; $('ar-plan').hidden = v !== 'plan'; for (const b of $('ar-seg').children) b.setAttribute('aria-pressed', String(b.dataset.v === v));
  const plan = v === 'plan'; document.body.classList.toggle('arplan', plan); $('ar-planroom').hidden = !plan;
  if (plan) { head(); const n = judged.issues.filter(i => i.level === 'bad').length; $('ar-planwarn').hidden = !n; PrintPlan.set(job()); PrintPlan.show(true, { setup: $('ar-planset'), plan: $('ar-planroom') }); } else { PrintPlan.show(false); PrintPlan.set(null); draw(); }
  $('panes').scrollTop = 0;
}

// ---------------------------------------------------------------- a link with the whole arrangement: #s-1-<stacks>-<name>-<design>-<design>...-<checksum>
// stacks: one character per cabinet (its number among the designs), bottom first, _ between stacks. name: UTF-8 as base64url. RULE: links with 1 must open forever.
const D36 = '0123456789abcdefghijklmnopqrstuvwxyz', sumOf = s => { let h = 7; for (const c of s) h = (h * 131 + c.charCodeAt(0)) % 46656; return h.toString(36).padStart(3, '0'); };
const b64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '.').replace(/\//g, '~').replace(/=/g, ''), un64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\./g, '+').replace(/~/g, '/')), c => c.charCodeAt(0)));
// Version 2 (linkmodel.js): #s-<code>, one code for all of it. Version 1 stays for what it cannot say
function encode(s) {
  try { return LinkModel.encodeSet({ name: s.name, plugs: s.plugs === true, cols: s.cols, cabs: s.cabs.map(c => G.design.forLink(read({ ...c.state, name: c.name }), c.who)) }); } catch (_) { /* version 1 */ }
  const body = [s.cols.map(c => c.map(i => D36[i]).join('')).join('_'), b64(s.name), ...s.cabs.map(c => ShareCode.encode(G.design.forLink(read({ ...c.state, name: c.name }), c.who)))].join('-');
  return `1-${body}-${sumOf(body)}`;
}
function decode(t) {
  const short = LinkModel.findSet(t); if (short) return checked(short, short.cabs);
  const m = /#?\bs-(\d+)-([0-9A-Za-z._~-]+)/.exec(String(t).slice(0, 60000)); if (!m) return null; if (m[1] !== '1') throw new Error('newer');
  const p = m[2].replace(/\.$/, '').split('-'), sum = p.pop(); if (p.length < 3 || sumOf(p.join('-')) !== sum) throw new Error('damaged');
  const designs = p.slice(2).map(c => ShareCode.decode(c)); let name = ''; try { name = un64(p[1]); } catch (_) { /* without a name */ }
  return checked({ name, cols: p[0].split('_').map(c => [...c].map(x => D36.indexOf(x))) }, designs);
}
function checked(a, designs) {
  const s = tidy({ ...a, at: Date.now(), cabs: designs.map(d => ({ name: d.name, who: d.who, state: (({ name: n, who, ...o }) => o)(d) })) });
  if (!s || !s.cols.length || s.cabs.some(c => !read(c.state))) throw new Error('damaged'); return s;
}
// open one that came as a link: as an arrangement of its own, beside those that are here
function take(s) {
  if (cur && cur.cols.length && encode(cur) === encode({ ...s, name: cur.name })) { UI.show('Arrange'); say('This arrangement is already open.'); return; }
  sets.unshift(s); cur = s; sel = target = null; for (const c of s.cabs) remember(c); done(); UI.show('Arrange'); mode('build'); say(`${s.name || 'The arrangement'} is open. Your own ones are still here.`);
}
function paste() {
  const n = $('ar-pastenote'), t = $('ar-paste').value; n.textContent = '';
  try {
    const s = decode(t); if (s) { $('ar-paste').value = ''; take(s); return; }
    const d = ShareCode.find(t); if (!d) { n.textContent = 'There is no design in this text. Copy the whole message and paste it here.'; return; }
    const st = G.design.read(d); $('ar-paste').value = ''; remember({ name: st.name || 'Shared design', who: d.who, state: bare(st) }); paletteKey = ''; add(opened[0]);
  } catch (e) { n.textContent = e.message === 'newer' ? 'This was made with a newer version. Reload the page.' : 'This link is damaged or not complete. Ask for it to be sent again.'; }
}

// ---------------------------------------------------------------- buttons
$('ar-undo').addEventListener('click', () => back(hist, future)); $('ar-redo').addEventListener('click', () => back(future, hist));
addEventListener('keydown', e => {
  if (UI.tab !== 'Arrange' || document.querySelector('dialog[open]')) return; const typing = /^(text|search|number|time)$/.test(e.target.type || '') || e.target.tagName === 'SELECT';
  if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'z' && !typing && view === 'build') { e.preventDefault(); e.stopImmediatePropagation(); if (e.shiftKey) back(future, hist); else back(hist, future); return; }
  if (e.key === 'Escape' && placing) { e.preventDefault(); place(null); return; }
  if (typing || !sel || placing || view !== 'build' || e.metaKey || e.ctrlKey || e.altKey || !(document.activeElement === document.body || $('ar-board').contains(document.activeElement))) return;
  const d = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
  if (d) { e.preventDefault(); if (canStep(d)) step(d); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(sel); } else if (e.key === 'Escape') pick(null);
}, true);
$('ar-name').addEventListener('input', () => { const v = plain($('ar-name').value); change(s => { s.name = v; }, 'name'); });
$('ar-which').addEventListener('change', () => { cur = sets.find(s => s.id === $('ar-which').value); sel = target = null; done(); });
$('ar-cancelplace').addEventListener('click', () => { place(null); });
$('ar-new').addEventListener('click', () => { const e = sets.find(s => !s.cols.length); if (e) cur = e; else { cur = fresh(''); sets.unshift(cur); } sel = target = null; done(); say('A new, empty arrangement.'); });
$('ar-copy').addEventListener('click', () => { cur = { ...copy(cur), id: newId(), name: `${cur.name || 'Arrangement'} copy`.slice(0, 60), at: Date.now() }; sets.unshift(cur); done(); say('This is the copy.'); });
$('ar-del').addEventListener('click', () => { sets = sets.filter(s => s !== cur); cur = sets[0] || null; sel = target = null; done(); say('Deleted. Undo brings it back.'); });
$('ar-plugs').addEventListener('change', () => { const v = $('ar-plugs').checked; change(s => { if (v) s.plugs = true; else delete s.plugs; }); });
$('ar-openpaste').addEventListener('click', paste); $('ar-paste').addEventListener('keydown', e => { if (e.key === 'Enter') paste(); });
$('ar-next').addEventListener('click', () => mode('plan')); for (const b of $('ar-seg').children) b.addEventListener('click', () => mode(b.dataset.v));
$('ar-done').addEventListener('click', () => leave(true)); $('ar-cancel').addEventListener('click', () => leave(false));
for (const b of document.querySelectorAll('.arrange')) b.addEventListener('click', () => { if (editing) leave(true); else UI.show('Arrange'); });
addEventListener('resize', () => { if (UI.tab === 'Arrange' && view === 'build') { drawBoard(); } });
// the page came here or left. (hooked in after printplan.js)
const tab = G.on.tab; let here = false;
G.on.tab = n => {
  const now = n === 'Arrange'; document.body.classList.toggle('arranging', now); $('arrange').setAttribute('aria-pressed', String(now)); $('ar-empty').hidden = true;
  if (here && !now) { here = false; drawing++; PrintPlan.show(false); PrintPlan.set(null); document.body.classList.remove('arplan'); $('ar-planroom').hidden = true; pillText(''); clearScene(); group = null; shownBox = ''; Render.hold(new Set()); G.showGuest(null); UI.refresh(); }
  tab(n);
  if (now && !here) nowPic = G.picture(208, 156);
  if (now) { here = true; paletteKey = ''; mode(cur && cur.cols.length ? view : 'build'); }
};
window.Arrange = { remember, decode, encode, take, places, get set() { return cur; }, get sets() { return sets; }, get opened() { return opened; }, get judged() { return judged; }, get editing() { return editing; }, rename(n) { if (cur && n !== cur.name) change(s => { s.name = n; }, 'name'); }, link: () => `${Host.address}#s-${encode(cur)}`, get title() { return (cur && cur.name) || 'My cabinets'; }, words: s => `${many(total(s), 'cabinet')} in ${many(s.cols.length, 'stack')}`, draw, job };
}
