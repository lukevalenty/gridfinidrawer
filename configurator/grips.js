// Hands in the 3D picture: the selected thing has a small round button with arrows, and pulling that button changes the thing. Only that button does: a drag that starts anywhere else turns the view,
// also when it starts on the thing itself, so that nothing moves by accident.
//   a bin (or several)   to another square; what is in its way moves aside, as in the plan      BinsUI.plan, BinsUI.take
//   a drawer             up or down among the others                                            Workspace.act('order')
//   a cabinet            its right side for the width, its back for the depth                   UI.sizeEnds, UI.sizeTo
// Nothing is decided here: what goes, what is said and what Undo takes back is that of the lists. While it is pulled only the picture moves; the design changes when it is let go. Escape or a second finger: as it was.
// The buttons are for a mouse and a finger: with the keyboard and a screen reader the same is in the list and in the settings.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, T = THREE, GU = 42, { camera, controls, model } = G.view, stage = $('stage'), still = matchMedia('(prefers-reduced-motion: reduce)');
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const layer = make('div'), said = make('div'); layer.id = 'grips'; said.id = 'gripsay'; said.hidden = true; const pic = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); layer.append(pic, said); stage.append(layer);
const ARROWS = '<path d="M4 12h16M8.500 7.500L4 12l4.500 4.500M15.500 7.500L20 12l-4.500 4.500"/>', CROSS = '<path d="M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500"/>';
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
const landed = () => { cancelAnimationFrame(gliding); gliding = 0; for (const [m, a] of away) m.position.copy(a.from).add(a.to); away.clear(); Stage.follow(); Stage.forget(); };      // (it stays there until the new picture comes)

// ---------------------------------------------------------------- what can be pulled. -> [{ id, at, axis, hint, start(e) -> { move(e), show(), drop() } }]
function ofBin(s) {
  const own = Project.isOwn(Project.item(s.id).state), k = own ? 0 : s.k, is = s.is || [s.i], M = Stage.meshes(s); if (!M.length) return []; const b = boxOf(M), at = v3((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z);
  return [{ id: 'bin', at, hint: s.is ? 'Drag them to other squares.' : 'Drag it to another square.', start(e) {
    const list = BinsUI.list(k), dr = BinsUI.room(k), q = list[s.i], p0 = onFloor(rayAt(e), at.z), one = boxOf(Stage.meshes({ ...s, is: undefined })), x0 = one.min.x - q[1] * GU - 0.25, y0 = one.min.y - q[2] * GU - 0.25, z = one.min.z, rest = list.map((_, i) => i).filter(i => !is.includes(i)); let to = list; if (!p0) return null;
    const lim = (v, l, c, W) => Math.max(-GU * Math.min(...is.map(i => list[i][c])), Math.min(GU * Math.min(...is.map(i => W - list[i][c] - list[i][c + 2])), v));
    return {
      move(e) {
        const p = onFloor(rayAt(e), at.z); if (!p) return; const dx = lim(p.x - p0.x, list, 1, dr.W), dy = lim(p.y - p0.y, list, 2, dr.D), n = BinsUI.plan(k, s.i, s.is, q[1] + Math.round(dx / GU), q[2] + Math.round(dy / GU)); if (n) to = n;
        send(M, v3(dx, dy, 7)); for (const i of rest) send(Stage.meshes({ type: 'bin', id: s.id, k, i }), v3((to[i][1] - list[i][1]) * GU, (to[i][2] - list[i][2]) * GU, 0));
      },
      point: () => at.clone().add(away.has(M[0]) ? away.get(M[0]).now : v3()),
      show() { lay(is.map(i => [x0 + (to[i][1] + to[i][3] / 2) * GU, y0 + (to[i][2] + to[i][4] / 2) * GU, z + 5.5, to[i][3] * GU, to[i][4] * GU])); return ''; },
      drop() { if (JSON.stringify(to) === JSON.stringify(list)) return false; for (const i of is) send(Stage.meshes({ type: 'bin', id: s.id, k, i }), v3((to[i][1] - list[i][1]) * GU, (to[i][2] - list[i][2]) * GU, 0)); landed(); BinsUI.take(k, to, s.i, s.is); return true; },
    };
  } }];
}
function ofDrawer(s) {
  const L = G.drawers(), k = s.k; if (s.ks || L.length < 2 || !L[k]) return []; const M = Stage.meshes(s); if (!M.length) return []; const b = boxOf(M.filter(m => /^drawer_/.test(m.userData.id))), h = Drawers.pitches(V), at = v3(b.min.x + 13, b.min.y, (b.min.z + b.max.z) / 2), UP = v3(0, 0, 1);
  return [{ id: 'drawer', at, axis: UP, hint: 'Drag it up or down to another place.', start(e) {
    const [lo, hi] = Drawers.places(L, k), z = h.map((_, i) => h.slice(0, i).reduce((a, b) => a + b, 0)), a0 = along(rayAt(e), at, UP), top = z[hi] + h[hi] - z[k] - h[k], low = z[lo] - z[k]; let to = k, past = 0; if (a0 === null) return null;
    return {
      move(e) {
        const a = along(rayAt(e), at, UP); if (a === null) return; const far = a - a0, dz = Math.max(low - 6, Math.min(top + 6, far)); past = far > top + 14 ? 1 : far < low - 14 ? -1 : 0; to = k; send(M, v3(0, 0, dz));
        for (let j = 0; j < L.length; j++) if (j !== k) { const mid = z[j] + h[j] / 2, q = j < lo || j > hi ? 0 : j > k && z[k] + h[k] + dz > mid ? 1 : j < k && z[k] + dz < mid ? -1 : 0; to += q; send(Stage.meshes({ type: 'drawer', id: s.id, k: j }), v3(0, 0, -q * h[k])); }
      },
      point: () => at.clone().add(away.has(M[0]) ? away.get(M[0]).now : v3()), show: () => '',
      words() { const o = Drawers.moved(L, k, to), i = o.indexOf(k), n = j => Tree.nameOfDrawer(L[o[j]], o[j]); return [i === o.length - 1 ? 'At the top' : i ? `Under ${n(i + 1)}` : 'At the bottom']; },
      drop() { const go = past > 0 && to === hi ? hi + 1 : past < 0 && to === lo ? lo - 1 : to; if (go === k) return false; if (to !== k) landed(); Workspace.act('order', s, go); return to !== k; },
    };
  } }];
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
  return [side('grid_width', v3(x0 + z.w, y0, z0 + z.h * 0.5), v3(1, 0, 0), true), side('grid_depth', v3(x0 + z.w * 0.5, y0 + z.d, z0 + z.h), v3(0, 1, 0), false)];
}

// ---------------------------------------------------------------- the buttons. They stand where the thing is; while the view turns they are away
const buttons = new Map(); let held = null, here = false, turning = false, list = [];
controls.addEventListener('start', () => { turning = true; G.draw(); }); controls.addEventListener('end', () => { turning = false; G.draw(); });
// those of a cabinet come with the mouse or a finger on the picture and go when one works beside it: a cabinet is what is selected most of the time
const near = on => { if (here !== on) { here = on; G.draw(); } };
stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') near(true); }); stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !held) near(false); }); addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') near(stage.contains(e.target)); }, true);
function wanted() { const s = Workspace.sel; if (!Stage.on || G.no3d || G.view.guest || turning || Stage.moving || !s || s.type === 'project' || s.id !== Project.now.active || !Project.item(s.id)) return []; return s.type === 'bin' ? ofBin(s) : s.type === 'drawer' ? ofDrawer(s) : here ? ofCabinet(s) : []; }
function button(id) { const b = make('div', 'grip3'); b.setAttribute('aria-hidden', 'true'); b.dataset.grip = id; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${id === 'bin' ? CROSS : ARROWS}</svg>`; layer.append(b); buttons.set(id, b); return b; }
// They are only drawn there. What counts is where the finger really is: browsers give a finger that comes down beside a button to the button, and then the thing would move instead of the view
const canvas = stage.querySelector('canvas'), REACH = 22;
function at(e) { const r = stage.getBoundingClientRect(); let best = null, d0 = REACH; for (const g of list) { const b = buttons.get(g.id); if (!b || !b.classList.contains('on')) continue; const d = Math.hypot(e.clientX - r.left - b.at[0], e.clientY - r.top - b.at[1]); if (d <= d0) { d0 = d; best = { b, g }; } } return best; }
stage.addEventListener('pointerdown', e => { if (e.target !== canvas || e.button || !e.isPrimary || held) return; const h = at(e); if (h) take(e, h.b, h.g); }, true);
stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || held) return; const h = e.target === canvas && !e.buttons && at(e); for (const b of buttons.values()) b.classList.toggle('over', !!h && h.b === b); stage.classList.toggle('ongrip', !!h); const t = h ? h.g.hint : ''; if (canvas.title !== t) canvas.title = t; if (h) { e.stopPropagation(); Stage.hover(null); } }, true);
// called after each picture (stage.js), so they go along with it
function place() {
  if (!held) list = wanted(); const W = stage.clientWidth, H = stage.clientHeight;
  for (const [id, b] of buttons) if (!list.some(g => g.id === id)) b.classList.remove('on');
  for (const g of list) {
    const b = buttons.get(g.id) || button(g.id), p = spotOf(held && held.g === g ? held.job.point() : g.at); let ok = !p.far && p.x > -40 && p.y > -40 && p.x < W + 40 && p.y < H + 40, turn = 0;
    if (g.axis) { const q = spotOf(g.at.clone().addScaledVector(g.axis, GU)), o = spotOf(g.at); if (Math.hypot(q.x - o.x, q.y - o.y) < 7) ok = false; turn = Math.atan2(q.y - o.y, q.x - o.x); }      // (seen from its end: nothing to pull along)
    b.classList.toggle('on', ok && (!held || held.g === g)); b.at = [Math.max(24, Math.min(W - 24, p.x)), Math.max(24, Math.min(H - 24, p.y))]; b.style.transform = `translate(${b.at[0] - 22}px,${b.at[1] - 22}px)`; b.firstChild.style.transform = turn ? `rotate(${turn.toFixed(3)}rad)` : '';
  }
  pic.innerHTML = held && held.on ? held.job.show() : ''; const w = held && held.on && held.job.words ? held.job.words() : null; said.hidden = !w;
  if (w) { const k = w.join('|'); if (said.dataset.k !== k) { said.dataset.k = k; said.replaceChildren(make('b', '', w[0]), ...(w[1] ? [make('small', '', w[1])] : [])); } const p = spotOf(held.job.point()), a = said.offsetWidth, h = said.offsetHeight, up = p.y - 34 - h; said.style.transform = `translate(${Math.max(8, Math.min(W - a - 8, p.x - a / 2))}px,${up > 6 ? up : Math.min(H - h - 6, p.y + 34)}px)`; }
}
function take(e0, b, g) {
  const job = g.start(e0); if (!job) return; e0.preventDefault(); e0.stopPropagation(); held = { g, job, on: false }; let last = null, raf = 0;
  const step = () => { raf = 0; if (last) { job.move(last); G.draw(); } };
  const go = e => { if (e.pointerId !== e0.pointerId) return; if (!held.on) { if (Math.hypot(e.clientX - e0.clientX, e.clientY - e0.clientY) < 5) return; held.on = true; stage.classList.add('pull'); b.classList.add('held'); if (g.id === 'drawer') Stage.hover(null); } e.preventDefault(); e.stopPropagation(); last = e; if (!raf) raf = requestAnimationFrame(step); };
  const end = e => {
    if (e.pointerId !== undefined && e.pointerId !== e0.pointerId) return; if (e.stopPropagation) e.stopPropagation(); for (const [n, f] of [['pointermove', go], ['pointerup', end], ['pointercancel', end]]) removeEventListener(n, f, true); removeEventListener('keydown', esc, true); removeEventListener('pointerdown', two, true); const on = held.on, ok = e.type === 'pointerup';
    if (raf) { cancelAnimationFrame(raf); step(); } stage.classList.remove('pull', 'ongrip'); b.classList.remove('held'); held = null; lay([]); if (!on) { if (ok) UI.tell(g.hint); return; } if (!ok || !job.drop()) home(); if (e.pointerType === 'mouse' && !stage.matches(':hover')) near(false); G.draw();
  };
  const esc = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end({ type: 'cancel' }); } }, two = e => { if (e.pointerId !== e0.pointerId) end({ type: 'cancel' }); };
  try { canvas.setPointerCapture(e0.pointerId); } catch (_) { /* it is up already */ } for (const [n, f] of [['pointermove', go], ['pointerup', end], ['pointercancel', end]]) addEventListener(n, f, true); addEventListener('keydown', esc, true); addEventListener('pointerdown', two, true);
}
window.Grips = { place, get held() { return !!held; } };
}
