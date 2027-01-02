// Hands in the 3D picture: the selected thing has a small round button with arrows, and pulling that button changes the thing. Only that button does: a drag that starts anywhere else turns the view,
// also when it starts on the thing itself, so that nothing moves by accident.
//   a bin (or several)   to another square; what is in its way moves aside, as in the plan      BinsUI.plan, BinsUI.take
//                        out of the drawer: that one shuts, all drawers come in sight, and it goes into the one it is held over       Workspace.act('into')
//   a drawer             up or down among the others                                            Workspace.act('order')
//                        its top edge for the height                                          UI.highEnds, UI.highTo
//                        out and in, anywhere between; tapped: all the way. Only in the picture         Stage.pull
//                        its sliding cover, shut and open, while the drawer is out. Only in the picture   Stage.roll
//   whatever the mouse is over, without selecting it: a drawer out and in, the handle on top up and down (see: the mouse passes by)
//   a cabinet            its right side for the width, its back for the depth                   UI.sizeEnds, UI.sizeTo
//                        the handle on top, up and down on its hinge (only in the picture), or a plus that adds it    Stage.raise, UI.extra
// And two things that are tapped, on the drawer that is selected: an empty square to put a bin there (Workspace.act('add bin')), and its label to write on it (Workspace.act('name')). They light up under the mouse,
// and under a finger as soon as it is down. Only a tap does it: whoever turns the view, uses two fingers or holds on, adds nothing.
// Nothing is decided here: what goes, what is said and what Undo takes back is that of the lists. While it is pulled only the picture moves; the design changes when it is let go. Escape or a second finger: as it was.
// The buttons are for a mouse and a finger: with the keyboard and a screen reader the same is in the list and in the settings.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, T = THREE, GU = 42, { camera, controls, model } = G.view, stage = $('stage'), still = matchMedia('(prefers-reduced-motion: reduce)');
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const layer = make('div'), said = make('div'); layer.id = 'grips'; said.id = 'gripsay'; said.hidden = true; const pic = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); layer.append(pic, said); stage.append(layer);
const ARROWS = '<path d="M4 12h16M8.500 7.500L4 12l4.500 4.500M15.500 7.500L20 12l-4.500 4.500"/>', CROSS = '<path d="M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500"/>';
const EDGE = '<path d="M12 4v16M8 12H2.500M5 9l-3 3 3 3M16 12h5.500M19 9l3 3-3 3"/>';      // (a line with an arrow on each side: the edge that moves)
const OUT = '<path d="M3.500 3.500h17v7h-17zM10 7h4M12 13.500V21M8.500 17.500L12 21l3.500-3.500"/>', IN = '<path d="M3.500 3.500h17v7h-17zM10 7h4M12 21v-7.500M8.500 17l3.500-3.500 3.500 3.500"/>';      // (a drawer's front, and the way it goes)
const GRAB = '<path d="M4 21v-5a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v5', RAISE = `${GRAB}M12 9V2.500M9 5.500l3-3 3 3"/>`, FOLD = `${GRAB}M12 2.500V9M9 6l3 3 3-3"/>`, ADD = `${GRAB}M12 1.500v7M8.500 5h7"/>`;      // (the handle from the front)
const SHUT = '<path d="M3.500 4.500h17M3.500 8h17M3.500 11.500h17M12 13.500V21M8.500 17.500L12 21l3.500-3.500"/>', ROLL = '<path d="M3.500 4.500h17M12 21V8.500M8.500 12L12 8.500l3.500 3.500M3.500 21h4M16.500 21h4"/>';      // (the slats, and the way they go)
const FACE = { bin: () => CROSS, cover: () => Stage.shutOf(Workspace.sel.k || 0) > 0.5 ? ROLL : SHUT, high: () => EDGE, open: () => Stage.out >= BinsUI.far(Workspace.sel.k || 0) ? IN : OUT, hopen: () => passed && passed.id === Project.now.active && Stage.outOf(passed.k) >= BinsUI.far(passed.k) ? IN : OUT, hhandle: () => passed && (passed.id === Project.now.active ? Stage.handle > 45 : Project.facts(passed.id).get('carry_handle_raised')) ? FOLD : RAISE, handle: () => V('carry_handle') ? Stage.handle > 45 ? FOLD : RAISE : ADD };
const v3 = (x, y, z) => new T.Vector3(x, y, z), V = n => G.value(n);

// ---------------------------------------------------------------- the picture and the screen. Points are in the model's millimeters
const spotOf = p => { const q = model.localToWorld(p.clone()).project(camera); return { x: (q.x + 1) / 2 * stage.clientWidth, y: (1 - q.y) / 2 * stage.clientHeight, far: q.z > 1 }; };
const rayAt = e => { const r = G.aim(e.clientX, e.clientY).ray.clone(); model.updateMatrixWorld(true); return r.applyMatrix4(model.matrixWorld.clone().invert()); };
const onFloor = (r, z) => { const t = (z - r.origin.z) / r.direction.z; return t > 0 ? r.at(t, v3()) : null; };
// how far along a line through p the pointer is
const along = (r, p, a) => { const w = p.clone().sub(r.origin), b = a.dot(r.direction), n = 1 - b * b; return n < 0.02 ? null : (b * w.dot(r.direction) - w.dot(a)) / n; };
const boxOf = M => { const b = new T.Box3(), one = new T.Box3(); for (const m of M) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); m.updateMatrix(); b.union(one.copy(m.geometry.boundingBox).applyMatrix4(m.matrix)); } return b; };
const poly = (cls, ...P) => { const l = P.map(spotOf); return `<path class="${cls}" d="M${l.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}${P.length > 2 ? 'Z' : ''}"/>`; };

// where bins will stand: a light on the floor of the drawer, under the bin that hangs over it. l: [[x, y, z, w, d]]
const lights = new T.Group(); lights.userData.light = true; G.view.scene.add(lights); const tint = { out: new T.MeshBasicMaterial({ color: 0xffffff }), in: new T.MeshBasicMaterial() };
function lay(l) {
  tint.in.color.set(getComputedStyle(document.documentElement).getPropertyValue('--ring').trim() || '#2f4bd8'); while (lights.children.length > l.length * 2) lights.remove(lights.children[0]); while (lights.children.length < l.length * 2) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), lights.children.length % 2 ? tint.in : tint.out); m.rotation.x = -Math.PI / 2; lights.add(m); }
  l.forEach(([x, y, z, w, d], i) => [0, 1].forEach(j => { const m = lights.children[2 * i + j]; m.material = j ? tint.in : tint.out; m.position.copy(model.localToWorld(v3(x, y, z + j * 0.4))); m.scale.set(w - 1 - j * 4, d - 1 - j * 4, 1); }));
}

// pieces of the picture on their way: each glides to where it should be
const away = new Map(); let gliding = 0;      // mesh -> { from, now, to }
function send(M, to, at) { for (const m of M) { let a = away.get(m); if (!a) away.set(m, a = { from: m.position.clone(), now: v3(), to: v3() }); a.to.copy(to); if (at || still.matches) a.now.copy(to); } if (!gliding) glide(); }
function glide() {
  let more = false; for (const [m, a] of away) { const d = a.to.clone().sub(a.now); if (d.length() > 0.3) { a.now.addScaledVector(d, 0.34); more = true; } else a.now.copy(a.to); m.position.copy(a.from).add(a.now); if (a.home && a.now.length() < 0.01) away.delete(m); }
  Stage.follow(); G.view.renderer.shadowMap.needsUpdate = true; G.draw(); gliding = more ? requestAnimationFrame(glide) : 0;
}
const home = () => { for (const a of away.values()) { a.to.set(0, 0, 0); a.home = true; } if (!gliding) glide(); };
const letGo = () => { cancelAnimationFrame(gliding); gliding = 0; away.clear(); Stage.from(); };
const landed = () => { cancelAnimationFrame(gliding); gliding = 0; for (const [m, a] of away) m.position.copy(a.from).add(a.to); away.clear(); Stage.follow(); Stage.forget(); };      // (it stays there until the new picture comes)

// ---------------------------------------------------------------- what can be pulled. -> [{ id, at, axis, hint, start(e) -> { move(e), show(), drop() } }]
function ofBin(s) {
  const own = Project.isOwn(Project.item(s.id).state), k = own ? 0 : s.k, is = s.is || [s.i], M = Stage.meshes(s); if (!M.length || !own && Stage.outOf(k) < GU) return []; const b = boxOf(M), at = v3((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z);
  return [{ id: 'bin', at, hint: s.is ? 'Drag them to other squares.' : 'Drag it to another square.', start(e) {
    const list = BinsUI.list(k), dr = BinsUI.room(k), q = list[s.i], p0 = onFloor(rayAt(e), at.z), one = boxOf(Stage.meshes({ ...s, is: undefined })), x0 = one.min.x - q[1] * GU - 0.25, y0 = one.min.y - q[2] * GU - 0.25, z = one.min.z, rest = list.map((_, i) => i).filter(i => !is.includes(i)), P = own ? [] : Workspace.places(s), mine = new Set(M), can = new Map(), out = own ? null : Stage.meshes({ type: 'drawer', id: s.id, k }).filter(m => !mine.has(m)); let to = list, into = null, since = 0, free = false; if (!p0) return null;
    const lim = (v, l, c, W) => Math.max(-GU * Math.min(...is.map(i => list[i][c])), Math.min(GU * Math.min(...is.map(i => W - list[i][c] - list[i][c + 2])), v));
    // the drawer it came from shuts, and all of them are in sight. Then it goes with the pointer in front of them
    const y0f = out && out.length ? out[0].position.y : 0, lift = () => { for (const m of out) send([m], v3(0, /^slider_/.test(m.userData.id) ? -y0f / 2 : -y0f, 0)); for (const i of rest) send(Stage.meshes({ type: 'bin', id: s.id, k, i }), v3(0, -y0f, 0)); Stage.overview(); };
    const carry = e => {
      const r = rayAt(e), Y = boxOf(out.filter(m => /^drawer_/.test(m.userData.id))).min.y - (b.max.y - b.min.y) / 2 - 15, d = (Math.min(Y, -45) - r.origin.y) / r.direction.y, q = d > 0 && r.at(d, v3()), h = Stage.hit(e.clientX, e.clientY, mine), t = h && h.k !== undefined && !Project.isOwn(Project.item(h.id).state) ? { type: 'drawer', id: h.id, k: h.k } : null;
      if (q) send(M, q.sub(at).add(v3(0, 0, (b.max.z - b.min.z) / 2)), true); Stage.hover(t); if (!t) { into = null; return; }
      const key = `${t.id} ${t.k}`; if (!can.has(key)) { const g = P.find(g => g.id === t.id && g.k === t.k), home = t.id === s.id && t.k === k; can.set(key, { g, home, room: !!g && Project.roomFor(s.id, k, is, g.id, g.k) }); } into = can.get(key);
    };
    return {
      move(e) {
        const p = onFloor(rayAt(e), at.z), dx = p ? lim(p.x - p0.x, list, 1, dr.W) : 0, dy = p ? lim(p.y - p0.y, list, 2, dr.D) : 0;
        // held half a square outside for a moment, or outside at the edge of the picture: it is on its way to another drawer
        if (!free && P.length) { const far = p ? Math.hypot(p.x - p0.x - dx, p.y - p0.y - dy) : 1e3, R = stage.getBoundingClientRect(), edge = Math.min(e.clientX - R.left, R.right - e.clientX, e.clientY - R.top, R.bottom - e.clientY) < 24; if (far < (edge ? 6 : GU / 2)) since = 0; else { const t = performance.now(); since = since || t; if (t - since > 400) { free = true; to = list; lift(); } } }
        if (free) { carry(e); return false; }
        if (!p) return true; const n = BinsUI.plan(k, s.i, s.is, q[1] + Math.round(dx / GU), q[2] + Math.round(dy / GU)); if (n) to = n;
        send(M, v3(dx, dy, 7)); for (const i of rest) send(Stage.meshes({ type: 'bin', id: s.id, k, i }), v3((to[i][1] - list[i][1]) * GU, (to[i][2] - list[i][2]) * GU, 0)); return since > 0;
      },
      point: () => at.clone().add(away.has(M[0]) ? away.get(M[0]).now : v3()),
      show() { lay(free ? [] : is.map(i => [x0 + (to[i][1] + to[i][3] / 2) * GU, y0 + (to[i][2] + to[i][4] / 2) * GU, z + 5.5, to[i][3] * GU, to[i][4] * GU])); return ''; },
      words() { if (!free) return null; if (!into) return ['Hold it over a drawer.']; if (into.home) return [`Back into ${Tree.nameOfDrawer(G.drawers()[k], k, G.drawers().length)}`]; const n = into.g ? into.g.text : ''; return into.room ? [`Into ${n}`] : into.g ? [n, is.length > 1 ? 'No room for all of them' : 'No room for it'] : ['Not here', 'Bins need a Gridfinity bottom.']; },
      drop() { if (free) { if (!into || !into.g || !Workspace.act('into', s, into.g)) return false; letGo(); Stage.back(true); return true; } if (JSON.stringify(to) === JSON.stringify(list)) return false; for (const i of is) send(Stage.meshes({ type: 'bin', id: s.id, k, i }), v3((to[i][1] - list[i][1]) * GU, (to[i][2] - list[i][2]) * GU, 0)); landed(); BinsUI.take(k, to, s.i, s.is); return true; },
    };
  } }];
}
const labelBox = k => { const M = V('label_holder') && V('label_style') !== 'blank' ? Stage.meshes({ type: 'drawer', id: Project.now.active, k }).filter(m => /^labels .* 0$/.test(m.userData.id)) : []; return M.length ? boxOf(M) : null; };
function ofDrawer(s, f = 0.5) {
  const L = G.drawers(), k = s.k; if (s.ks || !L[k]) return []; const M = Stage.meshes(s); if (!M.length) return []; const b = boxOf(M.filter(m => /^drawer_(?!cover)/.test(m.userData.id))), h = Drawers.pitches(V), tag = labelBox(k), front = v3(b.min.x + (b.max.x - b.min.x) * f, b.min.y - 20, (b.min.z + b.max.z) / 2), UP = v3(0, 0, 1),
    // (in a small picture the two at the ends of the front move outwards, clear of the one in its middle)
    aside = (x, z, way) => { const m = spotOf(front), p = v3(x, b.min.y, z); for (let i = 0; i < 10; i++) { const q = spotOf(p); if (Math.hypot(q.x - m.x, q.y - m.y) >= 56) break; p.x += way * 5; } return p; }, at = aside(b.min.x + (tag && tag.min.x < b.min.x + 45 ? -4 : 13), front.z, -1);      // (a low drawer has its label on the left)
  const place1 = { id: 'drawer', at, axis: UP, hint: 'Drag it up or down to another place.', start(e) {
    const [lo, hi] = Drawers.places(L, k), z = h.map((_, i) => h.slice(0, i).reduce((a, b) => a + b, 0)), a0 = along(rayAt(e), at, UP), top = z[hi] + h[hi] - z[k] - h[k], low = z[lo] - z[k]; let to = k, past = 0; if (a0 === null) return null;
    return {
      move(e) {
        const a = along(rayAt(e), at, UP); if (a === null) return; const far = a - a0, dz = Math.max(low - 6, Math.min(top + 6, far)); past = far > top + 14 ? 1 : far < low - 14 ? -1 : 0; to = k; send(M, v3(0, 0, dz));
        for (let j = 0; j < L.length; j++) if (j !== k) { const mid = z[j] + h[j] / 2, q = j < lo || j > hi ? 0 : j > k && z[k] + h[k] + dz > mid ? 1 : j < k && z[k] + dz < mid ? -1 : 0; to += q; send(Stage.meshes({ type: 'drawer', id: s.id, k: j }), v3(0, 0, -q * h[k])); }
      },
      point: () => at.clone().add(away.has(M[0]) ? away.get(M[0]).now : v3()), show: () => '',
      words() { const o = Drawers.moved(L, k, to), i = o.indexOf(k), n = j => Tree.nameOfDrawer(L[o[j]], o[j], L.length); return [i === o.length - 1 ? 'At the top' : i ? `Under ${n(i + 1)}` : 'At the bottom']; },
      drop() { const go = past > 0 && to === hi ? hi + 1 : past < 0 && to === lo ? lo - 1 : to; if (go === k) return false; if (to !== k) landed(); Workspace.act('order', s, go); return to !== k; },
    };
  } };
  // at the other end of the front, on its top edge
  const top = aside(b.max.x - 13, b.max.z, 1), high = { id: 'high', at: top, axis: UP, hint: 'Drag it up or down to make the drawer higher or lower.', start(e) {
    const a0 = along(rayAt(e), top, UP), E = UI.highEnds(k), all = E.list, lo = all[0].up, hi = all[all.length - 1].up, one = (p => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y))([spotOf(top), spotOf(top.clone().add(v3(0, 0, 7)))]), slow = Math.min(1, one / (e.pointerType === 'mouse' ? 11 : 14)); let v = all[E.at], d = 0; if (a0 === null) return null;
    return {
      move(e) { const a = along(rayAt(e), top, UP); if (a === null) return; const far = (a - a0) * slow; v = all.reduce((x, y) => Math.abs(y.up - far) < Math.abs(x.up - far) ? y : x); d = Math.max(lo - 4, Math.min(hi + 4, far)); this.no = far > hi + 5 ? E.most : far < lo - 5 ? E.least : null; },
      point: () => top.clone().addScaledVector(UP, d),
      show() { const z = b.max.z + v.up, P = (x, y, z) => v3(x ? b.max.x : b.min.x, y ? b.max.y : b.min.y, z); return poly('box', P(0, 0, b.min.z), P(1, 0, b.min.z), P(1, 0, z), P(0, 0, z)) + poly('box', P(0, 0, z), P(1, 0, z), P(1, 1, z), P(0, 1, z)); },
      words() { return [v.name, this.no ? this.no.no : v.mm]; },
      drop() { if (v === all[E.at]) { if (this.no) UI.tell(this.no.no, false, this.no.fix); return false; } UI.highTo(k, v.v); return true; },
    };
  } };
  // before the middle of the front, where one takes hold of the real one: out and in, as far as the real one goes
  const far = BinsUI.far(k), out = Stage.outOf(k), WAY = v3(0, -1, 0), slides = new Set(M.filter(m => /^slider_/.test(m.userData.id))), pull = { id: 'open', at: front, axis: WAY, flat: true, hint: 'Drag it to open and close the drawer.', tap: () => Stage.press(k), start(e) {
    const a0 = along(rayAt(e), front, WAY); let v = out; if (a0 === null) return null; const end = Math.min(20, far * 0.1), rest = () => v < end ? 0 : v > far - end ? far : v;
    return {
      move(e) { const a = along(rayAt(e), front, WAY); if (a === null) return; v = Math.max(0, Math.min(far, out + a - a0)); for (const m of M) send([m], v3(0, (out - v) / (slides.has(m) ? 2 : 1), 0), true); },
      point: () => front.clone().addScaledVector(WAY, v - out), show: () => '',
      words() { const r = rest(); return [r === 0 ? 'Closed' : r === far ? 'All the way open' : 'Open', r && r < far ? `${Math.round(v)} mm` : '']; },
      drop() { const r = rest(); if (r === v) landed(); else letGo(); Stage.pull(r, k); return true; },      // (near an end it glides there)
    };
  } };
  // on the front edge of its cover, right of the middle, while the drawer is out: the cover rolls back and under the drawer, and shut again
  const edge = L[k].cover && out > far * 0.5 && M.find(m => /^drawer_cover_edge .* 0 0$/.test(m.userData.id)), roll = [];
  if (edge) {
    const y1 = edge.position.y - Render.poses(k, 1 - Stage.shutOf(k))[0].at[1], z = edge.position.z, at = open => v3(b.min.x + (b.max.x - b.min.x) * 0.7, Render.poses(k, open)[0].at[1] + y1, z + 9), BACK = v3(0, 1, 0), way = Render.poses(k, 1)[0].at[1] - Render.poses(k, 0)[0].at[1];
    roll.push({ id: 'cover', at: at(1 - Stage.shutOf(k)), axis: BACK, flat: true, hint: 'Drag it to open and close the cover.', tap: () => Stage.rollTo(Stage.shutOf(k) > 0.5 ? 0 : 1, k), start(e) {
      const was = Stage.shutOf(k), a0 = along(rayAt(e), at(1 - was), BACK); let v = was; if (a0 === null) return null;
      return {
        move(e) { const a = along(rayAt(e), at(1 - was), BACK); if (a === null) return; v = Math.max(0, Math.min(1, was - (a - a0) / way)); Stage.roll(v, k, true); },
        point: () => at(1 - v), show: () => '', words: () => [v < 0.05 ? 'Open' : v > 0.95 ? 'Closed' : 'Partly open'],
        drop() { Stage.roll(v < 0.05 ? 0 : v > 0.95 ? 1 : v, k); return true; }, undo: () => Stage.roll(was, k),
      };
    } });
  }
  return L.length < 2 ? [pull, high, ...roll] : [pull, place1, high, ...roll];
}
function ofCabinet(s) {
  if (Project.isOwn(Project.item(s.id).state) || V('only_bins')) return []; const f = Project.facts(s.id).get, o = Together.origin(f), z = Together.size(f), [x0, y0, z0] = o;
  const side = (p, at, axis, wide) => ({ id: p, at, axis, hint: wide ? 'Drag it to make the cabinet wider or narrower.' : 'Drag it to make the cabinet deeper or shallower.', start(e) {
    const now = V(p), a0 = along(rayAt(e), at, axis), ends = UI.sizeEnds(p); let v = now, d = 0; if (a0 === null) return null;
    return {
      move(e) { const a = along(rayAt(e), at, axis); if (a === null) return; const want = now + Math.round((a - a0) / GU); v = Math.max(ends.lo, Math.min(ends.hi, want)); d = Math.max((ends.lo - now) * GU - 8, Math.min((ends.hi - now) * GU + 8, a - a0)); this.why = want > ends.hi ? ends.most : want < ends.lo ? ends.least : ''; },
      point: () => at.clone().addScaledVector(axis, d),
      show() {
        const w = z.w + (wide ? (v - now) * GU : 0), D = z.d + (wide ? 0 : (v - now) * GU), n = wide ? v : V('grid_width'), m = wide ? V('grid_depth') : v, h = z.h, P = (x, y, q) => v3(x0 + x, y0 + y, z0 + q), ew = (w - n * GU) / 2, ed = (D - m * GU) / 2; let t = poly('box', P(0, 0, 0), P(w, 0, 0), P(w, 0, h), P(0, 0, h)) + poly('box', P(w, 0, 0), P(w, D, 0), P(w, D, h), P(w, 0, h)) + poly('box', P(0, 0, h), P(w, 0, h), P(w, D, h), P(0, D, h));
        for (let i = 0; i <= n; i++) t += poly('g', P(ew + i * GU, ed, h), P(ew + i * GU, D - ed, h)); for (let i = 0; i <= m; i++) t += poly('g', P(ew, ed + i * GU, h), P(w - ew, ed + i * GU, h)); return t;
      },
      words() { return [`${v} ${v === 1 ? 'square' : 'squares'} ${wide ? 'wide' : 'deep'}`, this.why || `${Math.round(G.closedSize()[wide ? 0 : 1] + (v - now) * GU)} mm outside`]; },
      drop() { if (v === now) return false; UI.sizeTo(p, v); return true; },
    };
  } });
  const wide = side('grid_width', v3(x0 + z.w, y0, z0 + z.h * 0.5), v3(1, 0, 0), true), way = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), W = spotOf(wide.at), spot = f => v3(x0 + z.w * f, y0 + z.d, z0 + z.h), F = [0.5, 0.35, 0.65, 0.2, 0.8, 0.08, 0.92, 1];
  // the one for the depth stands on the back edge, in the middle; or further along it, clear of the handle's. In a small picture that one gives way too
  const free = g => { const from = [W, ...(g ? [spotOf(g.at)] : [])], clear = f => Math.min(...from.map(q => way(spotOf(spot(f)), q))), f = F.find(f => clear(f) >= 58) ?? F.reduce((a, b) => clear(b) > clear(a) ? b : a); return { f, ok: clear(f) >= 56 }; };
  let grab = null, back = free(null); if (!Stage.under(s.id)) for (const x of [0.5, 0.36, 0.24]) { grab = ofHandle(v3(x0 + z.w * x, y0 + z.d * 0.45, z0 + z.h), x); if (!grab) break; back = free(grab); if (back.ok) break; }
  return [wide, ...(grab && V('carry_handle') && Stage.handle > 20 ? [] : [side('grid_depth', spot(back.f), v3(0, 1, 0), false)]), ...(grab ? [grab] : [])];      // (a handle that stands is in front of the back edge)
}
// the handle on top: it turns on its hinge, as the real one. Without one: a plus that adds it as its switch in the settings does
let swing = 0;
function ofHandle(mid, x) {
  const m = V('carry_handle') && G.view.meshes.find(m => /^carry_handle/.test(m.userData.id)), no = m ? '' : UI.extra('carry_handle').off;
  if (V('carry_handle') && !m) return null; if (!m) return { id: 'handle', at: mid, hint: no ? `A handle on top: ${no}` : 'Tap to put a handle on top.', off: !!no, tap() { if (no) UI.tell(`No room for a handle on top. ${no}`); else UI.extra('carry_handle').set(true); }, start: () => ({ move() {}, point: () => mid, show: () => '', drop: () => false }) };
  if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, grip = v3(b.min.x + (b.max.x - b.min.x) * x, b.max.y - 14, (b.min.z + b.max.z) / 2), spot = deg => grip.clone().applyAxisAngle(v3(1, 0, 0), deg * Math.PI / 180).add(m.position), to = (deg, end) => { cancelAnimationFrame(swing); const f = () => { const d = deg - Stage.handle, last = Math.abs(d) < 1 || still.matches; Stage.raise(last ? deg : Stage.handle + d * 0.3, last); if (!last) swing = requestAnimationFrame(f); }; f(); };
  return { id: 'handle', at: spot(Stage.handle), hint: 'Drag it to lift the handle or fold it down.', tap: () => to(Stage.handle > 45 ? 0 : 90), start(e) {
    cancelAnimationFrame(swing); const R = stage.getBoundingClientRect(), was = Stage.handle, p0 = spotOf(spot(was)), dx = e.clientX - R.left - p0.x, dy = e.clientY - R.top - p0.y; let v = was;
    return {
      // (the angle at which the grip is nearest to the finger. That works from every side, also straight from the front)
      move(e) { const x = e.clientX - R.left - dx, y = e.clientY - R.top - dy; let best = 1e9; for (let d = 0; d <= 90; d++) { const p = spotOf(spot(d)), n = Math.hypot(p.x - x, p.y - y) + Math.abs(d - v) * 0.02; if (n < best) { best = n; this.d = d; } } v = this.d; Stage.raise(v); },
      point: () => spot(v), show: () => '', words: () => [v > 40 ? 'Up' : 'Folded down'],      // (let go, it stands or lies: nothing holds the real one in between)
      drop() { to(v > 40 ? 90 : 0); return true; }, undo: () => to(was),
    };
  } };
}

// ---------------------------------------------------------------- the mouse passes by: the drawer under it has its button to open and close it, and a cabinet that of its handle, without selecting anything first.
// Only these two: they change the picture and not the design. A moment later, so that nothing blinks while the mouse is on its way somewhere; and they stay a moment, also while it goes over a neighbor to the button.
// What is selected stays selected, and the camera stays if the open drawer fits into the picture. Only in another cabinet than the one one works on that one is selected first: the drawers of the others are pictures and cannot open
let passed = null, next = null, wait = 0, looked = 0; const alike = (a, b) => !a === !b && (!a || a.id === b.id && a.k === b.k);
const calm = () => Stage.on && !writing && !(window.Palette?.on || window.Artwork?.on || window.ThemesUI?.on) && !G.no3d && !G.view.guest && !Stage.placing && $('wsmenu').hidden, still0 = () => { clearTimeout(wait); wait = 0; }, forget = () => { still0(); next = null; if (passed) { passed = null; G.draw(); } };
function passing(e) {
  if (!calm()) return null; const h = Stage.hit(e.clientX, e.clientY), s = Workspace.sel, i = h && !h.g && Project.item(h.id); if (!i || Project.isOwn(i.state)) return null; const get = Project.facts(h.id).get; if (get('only_bins')) return null;
  if (h.k !== undefined) return s.type === 'drawer' && !s.ks && s.id === h.id && s.k === h.k ? null : { id: h.id, k: h.k };      // (the selected one has its own)
  return !get('carry_handle') || Stage.under(h.id) || s.type === 'cab' && s.id === h.id ? null : { id: h.id };
}
function pass(e) {
  if (performance.now() - looked < 60) return; looked = performance.now(); const t = passing(e); if (alike(t, passed)) { still0(); next = null; return; } if (wait && alike(t, next)) return;
  const b = [...buttons.values()].find(b => b.passing && b.classList.contains('on')), r = stage.getBoundingClientRect(), close = b && Math.hypot(e.clientX - r.left - b.at[0], e.clientY - r.top - b.at[1]) < 48; later(t, close ? 450 : t ? 120 : 350);
}
function later(t, ms) { still0(); next = t; wait = setTimeout(() => { wait = 0; passed = next; next = null; G.draw(); }, ms); }
// its button; f: where along the front or the handle, so that it keeps clear of those of the selected thing
function ofPassed(f) {
  const t = passed, i = t && Project.item(t.id); if (!i || !calm() || turning || Stage.moving) return null; const s = Workspace.sel, now = t.id === Project.now.active, get = Project.facts(t.id).get;
  if (t.k !== undefined ? s.type === 'drawer' && !s.ks && s.id === t.id && s.k === t.k : !get('carry_handle') || Stage.under(t.id) || s.type === 'cab' && s.id === t.id) return null; const D = Drawers.list(get)[t.k], who = D ? Tree.nameOfDrawer(D, t.k, Drawers.list(get).length) : '';
  if (now) { if (t.k !== undefined) { const g = ofDrawer({ type: 'drawer', id: t.id, k: t.k }, f)[0]; return g && { ...g, id: 'hopen', hint: `${Stage.outOf(t.k) ? 'Close' : 'Open'} ${who}` }; } const g = ofHandle(null, f); return g && { ...g, id: 'hhandle', hint: Stage.handle > 45 ? 'Fold the handle down' : 'Lift the handle' }; }
  const O = Stage.others(t.id), M = O ? O.children.filter(m => { const [u, d] = m.userData.id.split(' '); return t.k === undefined ? u === 'carry_handle' : /^drawer_/.test(u) && Number(d) === t.k; }) : []; if (!M.length) return null;
  const b = boxOf(M), at = model.worldToLocal(O.localToWorld(t.k === undefined ? v3(b.min.x + (b.max.x - b.min.x) * f, b.min.y + 14, b.max.z) : v3(b.min.x + (b.max.x - b.min.x) * f, b.min.y - 20, (b.min.z + b.max.z) / 2))), up = get('carry_handle_raised');
  return { id: t.k === undefined ? 'hhandle' : 'hopen', at, hint: t.k === undefined ? up ? 'Fold the handle down' : 'Lift the handle' : `Open ${who}`, tap() { Workspace.select({ type: 'cab', id: t.id }, { quiet: true, stayPage: true }); if (t.k === undefined) Stage.raise(up ? 0 : 90, true); else Stage.press(t.k); }, start: () => ({ move() {}, point: () => at, show: () => '', drop: () => false }) };
}
stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !held && (passed || next)) later(null, 350); }); addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) forget(); }, true); controls.addEventListener('start', () => forget());

// ---------------------------------------------------------------- the buttons. They stand where the thing is; while the view turns they are away
const buttons = new Map(); let held = null, here = false, turning = false, list = [];
controls.addEventListener('start', () => { turning = true; G.draw(); }); controls.addEventListener('end', () => { turning = false; G.draw(); });
// those of a cabinet come with the mouse or a finger on the picture and go when one works beside it: a cabinet is what is selected most of the time
const near = on => { if (here !== on) { here = on; G.draw(); } };
stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') near(true); }); stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !held) near(false); }); addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') near(stage.contains(e.target)); }, true);
function wanted() { const s = Workspace.sel; if (!Stage.on || writing || (window.Palette?.on || window.Artwork?.on || window.ThemesUI?.on) || G.no3d || G.view.guest || turning || Stage.moving || !s || s.type === 'project' || s.id !== Project.now.active || !Project.item(s.id)) return []; return s.type === 'bin' ? ofBin(s) : s.type === 'drawer' ? ofDrawer(s) : here ? ofCabinet(s) : []; }
function button(id) { const b = make('div', 'grip3'); b.setAttribute('aria-hidden', 'true'); b.dataset.grip = id; b.passing = /^h(open|handle)$/.test(id); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"></svg>`; layer.append(b); buttons.set(id, b); return b; }
// They are only drawn there. What counts is where the finger really is: browsers give a finger that comes down beside a button to the button, and then the thing would move instead of the view
const canvas = stage.querySelector('canvas'), REACH = 22;
function at(e) { const r = stage.getBoundingClientRect(); let best = null, d0 = REACH; for (const g of list) { const b = buttons.get(g.id); if (!b || !b.classList.contains('on')) continue; const d = Math.hypot(e.clientX - r.left - b.at[0], e.clientY - r.top - b.at[1]); if (d <= d0) { d0 = d; best = { b, g }; } }
  if (best && best.g.id === 'open' && d0 > 13 && e.pointerType) { const l = spotAt(e); if (l && l.kind === 'label') return null; } return best; }      // (so near above it is the label, which one can write on)
stage.addEventListener('pointerdown', e => { if (e.target !== canvas || e.button || !e.isPrimary || held || e.ctrlKey && /Mac/.test(navigator.platform || '')) return; const h = at(e); if (h) take(e, h.b, h.g); else down(e); }, true);
stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || held) return; const h = e.target === canvas && !e.buttons && at(e); for (const b of buttons.values()) b.classList.toggle('over', !!h && h.b === b); stage.classList.toggle('ongrip', !!h); const t = h ? h.g.hint : ''; if (canvas.title !== t) canvas.title = t; if (h) { light(null); e.stopPropagation(); const t = h.b.passing && passed; if (t) { still0(); next = null; } Stage.hover(t && t.k !== undefined ? { type: 'drawer', id: t.id, k: t.k } : null); } else { if (!e.buttons) { if (e.target === canvas) pass(e); else if (passed && !wait) later(null, 350); } under(e); } }, true);
// called after each picture (stage.js), so they go along with it
function place() {
  if (!held) list = wanted(); const W = stage.clientWidth, H = stage.clientHeight;
  const stand = g => {
    const b = buttons.get(g.id) || button(g.id), p = spotOf(held && held.g === g ? held.job.point() : g.at); let ok = !p.far && p.x > -40 && p.y > -40 && p.x < W + 40 && p.y < H + 40, turn = 0;
    { const f = (FACE[g.id] || (() => ARROWS))(); if (b.face !== f) { b.face = f; b.firstChild.innerHTML = f; } b.classList.toggle('off', !!g.off); }
    if (g.axis) { const q = spotOf(g.at.clone().addScaledVector(g.axis, GU)), o = spotOf(g.at); if (Math.hypot(q.x - o.x, q.y - o.y) < 7) ok = !!b.passing && ok; if (!g.flat) turn = Math.atan2(q.y - o.y, q.x - o.x); }      // (seen from its end: nothing to pull along)
    b.classList.toggle('on', ok && (!held || held.g === g)); b.at = [Math.max(24, Math.min(W - 24, p.x)), Math.max(24, Math.min(H - 24, p.y))]; b.style.transform = `translate(${b.at[0] - 22}px,${b.at[1] - 22}px)`; b.firstChild.style.transform = turn ? `rotate(${turn.toFixed(3)}rad)` : ''; return b;
  };
  for (const g of list) stand(g);
  // never so near each other that one is taken for another. Where there is no room for all, opening a drawer is the one that stays
  const kept = []; if (!held) { for (const id of ['open', 'grid_width', 'grid_depth', 'handle', 'drawer', 'high']) { const b = buttons.get(id); if (!b || !b.classList.contains('on')) continue; if (kept.some(k => Math.hypot(k.at[0] - b.at[0], k.at[1] - b.at[1]) < (id === 'high' && k === buttons.get('drawer') ? 64 : 54))) b.classList.remove('on'); else kept.push(b); }
    // the one of what the mouse passes gives way to all of them: another place on the front, or none
    for (const f of [0.5, 0.3, 0.7, 0.14, 0.86]) { const g = ofPassed(f); if (!g) break; const b = stand(g); if (!b.classList.contains('on')) continue; if (kept.every(k => Math.hypot(k.at[0] - b.at[0], k.at[1] - b.at[1]) >= 54)) { list = [...list, g]; break; } b.classList.remove('on'); }
  }
  for (const [id, b] of buttons) if (!list.some(g => g.id === id)) b.classList.remove('on');
  pic.innerHTML = held && held.on ? held.job.show() : lit ? marks(lit) : ''; if (writing) writing.stand(); const w = held && held.on && held.job.words ? held.job.words() : null; said.hidden = !w;
  if (w) { const k = w.join('|'); if (said.dataset.k !== k) { said.dataset.k = k; said.replaceChildren(make('b', '', w[0]), ...(w[1] ? [make('small', '', w[1])] : [])); } const p = spotOf(held.job.point()), a = said.offsetWidth, h = said.offsetHeight, up = p.y - 34 - h; said.style.transform = `translate(${Math.max(8, Math.min(W - a - 8, p.x - a / 2))}px,${up > 6 ? up : Math.min(H - h - 6, p.y + 34)}px)`; }
}
function take(e0, b, g) {
  const job = g.start(e0); if (!job) return; e0.preventDefault(); e0.stopPropagation(); light(null); held = { g, job, on: false }; let last = null, raf = 0;
  const step = () => { raf = 0; if (last) { const more = job.move(last); G.draw(); if ((more || Stage.moving) && held && held.job === job) raf = requestAnimationFrame(step); } };
  const go = e => { if (e.pointerId !== e0.pointerId) return; if (!held.on) { if (Math.hypot(e.clientX - e0.clientX, e.clientY - e0.clientY) < 5) return; held.on = true; stage.classList.add('pull'); b.classList.add('held'); if (g.id === 'drawer') Stage.hover(null); } e.preventDefault(); e.stopPropagation(); last = e; if (!raf) raf = requestAnimationFrame(step); };
  const end = e => {
    if (e.pointerId !== undefined && e.pointerId !== e0.pointerId) return; if (e.stopPropagation) e.stopPropagation(); for (const [n, f] of [['pointermove', go], ['pointerup', end], ['pointercancel', end]]) removeEventListener(n, f, true); removeEventListener('keydown', esc, true); removeEventListener('pointerdown', two, true); const on = held.on, ok = e.type === 'pointerup';
    if (raf) { cancelAnimationFrame(raf); job.move(last); } stage.classList.remove('pull', 'ongrip'); b.classList.remove('held'); held = null; lay([]); Stage.hover(null); if (!on) { if (ok) { if (g.tap) g.tap(); else UI.tell(g.hint); } return; } if (!ok || !job.drop()) { if (job.undo) job.undo(); home(); Stage.back(); } if (e.pointerType === 'mouse' && !stage.matches(':hover')) near(false); G.draw();
  };
  const esc = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end({ type: 'cancel' }); } }, two = e => { if (e.pointerId !== e0.pointerId) end({ type: 'cancel' }); };
  try { canvas.setPointerCapture(e0.pointerId); } catch (_) { /* it is up already */ } for (const [n, f] of [['pointermove', go], ['pointerup', end], ['pointercancel', end]]) addEventListener(n, f, true); addEventListener('keydown', esc, true); addEventListener('pointerdown', two, true);
}

// ---------------------------------------------------------------- what is tapped: an empty square and the label of the selected drawer
let lit = null, press = null, writing = null, sight = 0;
const same = (a, b) => !a === !b && (!a || a.kind === b.kind && a.k === b.k && a.x === b.x && a.y === b.y);
// where the squares of drawer k begin, and where the light lies on them
function squares(s, own) { if (own) { const b = BinsUI.list(0).length ? 5.5 : 1; return { x: 0, y: 0, z: b }; } const f = Stage.meshes(s).find(m => /^drawer_floor /.test(m.userData.id)), d = G.drawers()[s.k]; return f && d ? { x: 0, y: f.position.y, z: f.position.z + (d.low ? Drawers.lowStand(V, d) : (V('grid_extra_thickness') || 0) + (d.cover ? 2.1 : 0)) + 5.5 } : null; }
function spotAt(e, asked) {
  const s = Workspace.sel; if (!Stage.on || G.no3d || G.view.guest || turning && !press && !asked || Stage.moving || held || !s || s.id !== Project.now.active || !Project.item(s.id)) return null; const own = s.type === 'cab' && Project.isOwn(Project.item(s.id).state); if (!own && (s.type !== 'drawer' || s.ks)) return null;
  const k = own ? 0 : s.k, h = Stage.hit(e.clientX, e.clientY); if (h && h.g) return null;
  if (!own && h && h.id === s.id && h.k === k && /^(labels|drawer_face|drawer_floor|pull)$/.test(h.unit)) { const b = labelBox(k); if (b) { if (h.unit === 'labels') return { kind: 'label', k }; if (e.pointerType !== 'mouse' && model.worldToLocal(h.point.clone()).y < b.max.y + 3) { const r = stage.getBoundingClientRect(), P = corners(b).map(spotOf), X = P.map(p => p.x), Y = P.map(p => p.y), x = e.clientX - r.left, y = e.clientY - r.top, wide = (a, b) => Math.max(8, 22 - (b - a) / 2); const [x0, x1, y0, y1] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)]; if (x > x0 - wide(x0, x1) && x < x1 + wide(x0, x1) && y > y0 - wide(y0, y1) && y < y1 + wide(y0, y1)) return { kind: 'label', k }; } } }
  if (!own && !BinsUI.takes(k)) return null; const o = squares(s, own), dr = BinsUI.room(k), r = rayAt(e), p = o && onFloor(r, o.z); if (!p) return null; const x = Math.floor((p.x - o.x) / GU), y = Math.floor((p.y - o.y) / GU);
  if (x < 0 || y < 0 || x >= dr.W || y >= dr.D || BinsUI.list(k).some(q => x >= q[1] && x < q[1] + q[3] && y >= q[2] && y < q[2] + q[4])) return null;
  if (h) { const q = model.worldToLocal(h.point.clone()); if (q.distanceTo(r.origin) < p.distanceTo(r.origin) && q.z > o.z + 1.5) return null; } return { kind: 'square', k, x, y, at: v3(o.x + (x + 0.5) * GU, o.y + (y + 0.5) * GU, o.z) };      // (something stands in front of it)
}
const corners = b => [v3(b.min.x, b.min.y, b.min.z), v3(b.max.x, b.min.y, b.min.z), v3(b.max.x, b.min.y, b.max.z), v3(b.min.x, b.min.y, b.max.z)];
function marks(l) { if (l.kind === 'label') { const b = labelBox(l.k); return b ? poly('spot', ...corners(b)) : ''; } const a = l.at, r = 9; return poly('plus', a.clone().add(v3(-r, 0, 1)), a.clone().add(v3(r, 0, 1))) + poly('plus', a.clone().add(v3(0, -r, 1)), a.clone().add(v3(0, r, 1))); }
function light(l) { if (same(l, lit)) return; lit = l; stage.classList.toggle('onsquare', !!l && l.kind === 'square'); stage.classList.toggle('onlabel', !!l && l.kind === 'label'); const t = !l ? '' : l.kind === 'label' ? 'Write on the label' : 'Put something here'; if (canvas.title !== t) canvas.title = t; lay(l && l.kind === 'square' ? [[l.at.x, l.at.y, l.at.z, GU, GU]] : []); G.draw(); }
// the mouse goes over the picture
function under(e) { if (e.pointerType !== 'mouse' || e.buttons || e.target !== canvas) return; if (performance.now() - sight >= 50) { sight = performance.now(); light(spotAt(e)); } if (lit) { e.stopPropagation(); Stage.hover(null); } }
// pressed: it lights up, and stays so until it is clear that this is no tap
function down(e) { const l = spotAt(e); press = l && { l, id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; light(l); }
const no = () => { press = null; light(null); };
addEventListener('pointermove', e => { if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) no(); }, true); addEventListener('pointerdown', e => { if (press && !e.isPrimary) no(); }, true); addEventListener('pointercancel', no, true); stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') light(null); });
canvas.addEventListener('pointerup', () => setTimeout(() => { if (press) no(); }));      // (held too long)
// asked by the page when the picture was tapped (workspace.js). true: it was one of these
function tap() {
  const p = press; press = null; if (!p) return false; const s = Workspace.sel; if (p.l.kind === 'label') { light(null); write(s); return true; }
  setTimeout(() => { light(null); if (same2(Workspace.sel, s)) Workspace.act('add bin', s, [p.l.x, p.l.y]); }, Math.max(0, 170 - (performance.now() - p.t))); return true;      // (so short a tap that nobody saw the light: a moment longer)
}
const same2 = (a, b) => a && a.type === b.type && a.id === b.id && a.k === b.k;
// writing on the label: a field that lies on it in its colors. Enter or a tap elsewhere keeps it, Escape does not
function write(s) {
  if (writing) writing.end(true); const i = make('input'), was = G.labelWords()[s.k], c = w => Paint.color(G.state.paint, Paint.label(s.k), w, G.state.bed); i.id = 'griplabel'; i.type = 'text'; i.maxLength = 60; i.autocomplete = 'off'; i.enterKeyHint = 'done'; i.value = was; i.placeholder = 'Name'; i.setAttribute('aria-label', 'Name on the label'); i.style.background = c('body'); i.style.color = c('text');
  const me = writing = {
    stand() { const b = same2(Workspace.sel, s) && labelBox(s.k); if (!b) { me.end(false); return; } const P = corners(b).map(spotOf), X = P.map(p => p.x), Y = P.map(p => p.y), W = stage.clientWidth, H = stage.clientHeight, w = Math.min(W - 16, Math.max(150, Math.max(...X) - Math.min(...X) + 12, i.value.length * 10 + 40)), x = (Math.min(...X) + Math.max(...X)) / 2, y = (Math.min(...Y) + Math.max(...Y)) / 2; i.style.width = `${w}px`; i.style.transform = `translate(${Math.max(8, Math.min(W - w - 8, x - w / 2)).toFixed(1)}px,${Math.max(6, Math.min(H - 50, y - 22)).toFixed(1)}px)`; },
    end(keep) { if (writing !== me) return; writing = null; G.draw(); const v = i.value, back = document.activeElement === i; i.remove(); if (back) canvas.focus({ preventScroll: true }); if (keep && v !== was) Workspace.act('name', s, v); },
  };
  i.addEventListener('input', me.stand); i.addEventListener('blur', () => me.end(true)); i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); me.end(true); } else if (e.key === 'Escape') { e.preventDefault(); me.end(false); } }); layer.append(i); me.stand(); i.focus({ preventScroll: true }); i.select();
}
window.Grips = { write(s) { if (!labelBox(s.k)) return false; write(s); return true; }, over: e => !!at(e), quit: no, square(x, y, finger) { const l = spotAt({ clientX: x, clientY: y, pointerType: finger ? 'touch' : 'mouse' }, true); return l && l.kind === 'square' ? l : null; }, tap, place, get held() { return !!held; } };
}
