// Several cabinets together: columns side by side, each a stack. Do they fit, what joins them, and what makes them fit.
//   layout = [[get, get, ...], [get, ...]]: columns from left to right, each from the bottom up; get(name): a setting of that cabinet (design.js: look)
// Everything is worked out from the settings, with the model's own rules (lib/feet.scad, side_by_side.scad, stacking.scad, drawer_lock.scad: the names here are
// theirs). tests/together_fit.py compares it with the real parts: run it after any change to feet, panels, lock, handle or keys.
//
// PLACES. In the model's own frame every cabinet has the first corner of its drawers' grid at x 0, y 0. All cabinets of a layout keep those grid lines in one row, front to
// back, because feet, hollows and keys go by them. So their fronts are flush, except when the panels are of different thickness (issue 'front').
//   board(layout).place[col][row] = [x, y, z]: add it to the model's coordinates of that cabinet. The table is at z 0, the left end and the foremost front at x 0, y 0.
//   board(layout).issues[i].fixes[j] = { text, cells, params, changes }: apply `changes` ([{ cells, params }]), because two cabinets can need different settings. (params: all of them together, only to look at)
//   board(layout).from = { sbs_key: [col, row], ... }: the cabinet from whose settings that key is made (the flattest one, so that it fits everywhere)
//   board(layout).joints = [{ kind: 'key' | 'tall', x, y, z: the plane of the pocket it lies in, cells }], .plugs = [{ cell, side: 1 on the right, face: 'top' | 'bottom', x, y }]: where they are
//   board(layout).base = 'low' | 'high' | '': the floor base (lib/floor_base.scad) under the bottom row. One for the whole row, so that it is one line: the first that a bottom cabinet asks for.
//     What the cabinets above say about it does not count. Every bottom cabinet gets a base of its own size.
//   origin(get) = [x, y, z]: the low corner of the panel box (left, front, underside of the bottom panel; the feet reach further down) in the model's coordinates.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Drawers = node ? require('./drawers.js') : root.Drawers, Units = node ? require('./units.js') : root.Units;
// settings that a page may not know are fixed numbers in the model
const FIXED = { grid_unit: 42, face_skin: 1.4, rail_thickness: 0, panel_thickness: 0, face_thickness: 0, drawer_back_thickness: 0, panel_overhang: 0, slide_gap: 0.7, fit: 0.15, socket_fit: 0.6, lighten_panels: true, safe_corner_r: 6, safe_edge_r: 2.5,
  panel_edge_round: 1, panel_edge_chamfer: 0.75, foot_d: 11, foot_w: 0, foot_len: 40, foot_protrude: 1.6, foot_dimples: true, foot_snap: 0.2, stack_any: false, carry_handle_stack_slot: false, bottom_edge_closed: false, front_side_gap: 0, sbs_enable: true, sbs_top_keys: true, sbs_bottom_keys: true, sbs_mid_keys: false,
  sbs_key_len: 20, sbs_key_neck: 8, sbs_key_end: 14, sbs_key_t: 4, sbs_fit: 0.1, sbs_recess: 0.3, joint_fit: 0 };
const E = 1e-6, model = Units([], String), sum = l => l.reduce((a, b) => a + b, 0), near = (a, b, e = 0.25) => Math.abs(a - b) <= e;

// ---------------------------------------------------------------- one cabinet: its box, feet, hollows, pockets, and what stands on its top or is open in its bottom
function shape(get) {
  const g = k => { const v = get(k); return v === undefined ? FIXED[k] : v; };
  const s = new Proxy({}, { get: (_, k) => k === 'drawers' ? L : g(k) }), L = Drawers.list(g), m = model.measures(s);
  const gu = m.gu, W = g('grid_width'), D = g('grid_depth'), panel = m.panel, wt = m.wt, cx = (m.x0 + m.x1) / 2, cy1 = m.gd + m.bt, back = m.back, x0 = m.x0 - m.over, x1 = m.x1 + m.over, y0 = m.y0, y1 = m.y1;
  const ls = W === 3 ? -6.4 : 0;      // (cabinets 3 wide have the lock's window a little aside: sl_shift in lib/spring_lock.scad)
  const lock = g('drawer_lock') === 'blade', any = !!g('stack_any') && W >= 4 && D >= 2, shy = lock || any, closed = shy && !!g('bottom_edge_closed'), feet = !!g('feet'), form = g('foot_shape'), big = form === 'bar' || form === 'L', fd = g('foot_d'), snap = g('foot_snap');
  const safe = !!g('safe_edges'), round = Math.max(g('panel_edge_round'), Math.min(g('safe_edge_r'), panel / 2 - 0.5)), corner = Math.min(g('safe_corner_r'), panel - 0.5), pc = safe || any ? corner : 0, pe = safe || any ? round : g('panel_edge_round');
  // the carry handle, folded, and the opening it needs over it (lib/stacking.scad: ch_*)
  const pin = g('carry_handle_pin') || 'printed dowel', dowel = pin === 'printed dowel', floor = g('carry_handle_floor') ?? 2, clear = g('carry_handle_clearance') ?? 50, gripW = g('carry_handle_grip_w') ?? 32, room = panel - m.drop - m.z0;
  const T = g('carry_handle_thickness') || Math.min(22, panel - floor - 1.3 + room), R = T / 2, e = dowel && (R < 7.5 || floor + 0.3 + R - panel < 1.6) ? 0.8 : 0, hp = floor + 0.3 + R + e - panel, P = hp - e + R;
  const pd = /M4/.test(pin) ? 4 : /M3|^3 mm/.test(pin) ? 3 : /^2 mm/.test(pin) ? 2 : 1.75, bo = dowel ? 9.9 : /screw/.test(pin) ? 12 : 8, Rp = dowel ? 6 : Math.min(pd / 2 + 4.5, P - hp), side = 0.4 + bo;
  const lim = Math.min(m.x1 - wt - cx - 1, feet || any ? m.x1 - wt + 0.3 - cx - fd / 2 - 1 : 1e9), hw = (g('carry_handle_width') || Math.min(148, 2 * (lim - 1.5 - side))) / 2 + side, yo = clear + gripW - hp + e, yp = Math.min((y0 + y1) / 2, back - 8.7 - yo);
  const hy0 = Math.min(yp - R - e - 0.5, yp - Rp - 6), open = [cx - hw - 1.5, cx + hw + 1.5, hy0 - 1.5, yp + yo + 2.1], slot = !!g('carry_handle') || !!g('carry_handle_stack_slot') || any && D >= 4;

  // ---- feet: where they stand (ft_ys)
  const edge = Math.max(pe, g('panel_edge_chamfer')) + 0.5, fb = [y0 + edge, gu / 2 - 12.45], bb = [(D - 0.5) * gu + 12.45, back - 1.5], r = Math.max(fd / 2, fd / 2 - snap + 0.8) + 0.8;
  const front = shy && D >= 2 ? gu : Math.min(fb[1] - r, Math.max(fb[0] + r, fd / 2 - 2)), rear = Math.max(bb[0] + r, Math.min(bb[1] - r, cy1)), base = D >= 6 ? [front, Math.floor(D / 2) * gu, rear] : [front, rear];
  const hinge = (g('carry_handle') || g('carry_handle_stack_slot')) && open[1] + 1 > m.x1 - wt + 0.3 - fd / 2 + (D < 6 ? 1e-6 : 0), free = y => !hinge || y < open[2] - fd / 2 - 1 || y > open[3] + fd / 2 + 1, ys = base.filter(free);
  const spots = [...[fb, bb].filter(b => b[1] - b[0] >= fd).map(b => (b[0] + b[1]) / 2), ...Array.from({ length: D - 1 }, (_, k) => (k + 1) * gu)], ok0 = [...ys];
  for (const y of base) if (!free(y)) { const c = spots.filter(q => free(q) && !ok0.some(t => Math.abs(t - q) < fd)); if (c.length) ys.push(c.reduce((a, b) => Math.abs(b - y) < Math.abs(a - y) ? b : a)); }
  // ---- large feet, on the left wall (the right ones are their mirror image). u runs inward from the wall's inner face
  const K = Math.max(0, 0.8 - snap) + 0.8, M = K + 0.5, sf = g('socket_fit') / 2, xw = m.x0 + wt, umax = 10 - M, us = sf + M + 1.8, uo0 = -(wt + m.over) + edge + K;
  const obst = [];
  if (big) {
    for (let k = 0; k < D; k++) obst.push([m.x0 - sf, xw + sf, (k + 0.5) * gu - 11.95, (k + 0.5) * gu + 11.95]);
    for (let k = 0; k < W; k++) obst.push([(k + 0.5) * gu - 10.95, (k + 0.5) * gu + 10.95, back - sf, back + panel + sf]);
    if (g('lighten_panels')) obst.push([xw + 10, m.x1 - wt - 10, 10, cy1 - 10]);
    if (slot) obst.push([open[0], open[1], any ? Math.floor(open[2] * 2 - 0.2) / 2 : open[2], any ? Math.ceil(open[3] * 2 + 0.4) / 2 : open[3]]);
    if (shy) obst.push([x0 - 1, x1 + 1, y0 - 1, 9.1]);
  }
  const stem = y => {
    const kind = y <= fb[1] + E ? 'front' : y >= bb[0] - E ? 'back' : 'gap', q = gu / 2 - 12.45, at = kind === 'front' ? [fb[0] + K, fb[1] - K] : kind === 'back' ? [bb[0] + K, bb[1] - K] : [y - q + K, y + q - K], len = at[1] - at[0], w = g('foot_w') > 0 ? Math.min(g('foot_w'), len) : len;
    const c = kind === 'front' ? at[1] - w / 2 : kind === 'back' ? Math.min(at[1] - w / 2, Math.max(at[0] + w / 2, cy1)) : y, rho = pc - edge - K, cor = kind !== 'gap' && rho > 2, Rr = cor ? Math.min(rho, w / 2, (umax - uo0) / 2) : 2;
    const ex = uo0 + wt + m.over + Rr - pc, ey = (kind === 'front' ? c - w / 2 - y0 : y1 - (c + w / 2)) + Rr - pc, need = rho - Rr, uo = uo0 + (cor && ex < 0 && ey < 0 && ex * ex + ey * ey > need * need ? (-ey >= need ? -ex : -ex - Math.sqrt(need * need - ey * ey)) : 0);
    let u1 = umax; for (const o of obst) if (o[2] < c + w / 2 + M - E && o[3] > c - w / 2 - M + E && o[1] - xw + M > uo + E) u1 = Math.min(u1, o[0] - xw - M);
    return { kind, y0: c - w / 2, y1: c + w / 2, u0: uo, u1, R: Rr };
  };
  const stems = big ? ys.map(stem) : [];
  // ---- pockets for the keys side by side (sbs_free, sbs_key_y)
  const blocked = b => feet && (big ? stems.some(t => t.y0 < b[1] + 0.5 && t.y1 > b[0] - 0.5) : ys.some(y => y > b[0] - fd / 2 - 0.5 && y < b[1] + fd / 2 + 0.5)), lines = [];
  for (let k = 1; k < D; k++) if (!(shy && k === 1) && !(any && ys.some(y => Math.abs(y - k * gu) < 1)) && !blocked([k * gu - 8.55, k * gu + 8.55])) lines.push(k * gu);
  const n = lines.length, mid = n ? (lines[0] + lines[n - 1]) / 2 : 0, best = lines.findIndex(y => Math.abs(y - mid) === Math.min(...lines.map(q => Math.abs(q - mid)))), keyY = n <= 2 || g('sbs_mid_keys') ? lines : lines.filter((_, i) => i === 0 || i === n - 1 || D >= 6 && i === best);
  const has = !!g('sbs_enable'), keyT = Math.min(g('sbs_key_t'), panel - 2 - g('sbs_recess'));
  // ---- the feet's outlines: rounded boxes [x0, x1, y0, y1, [corners: front left, front right, back right, back left]]
  const pads = [];
  if (feet && big) {
    const hx = g('sbs_key_len') / 2 + g('sbs_fit'), hy = g('sbs_key_end') / 2 + g('sbs_fit'), stop = has && (g('sbs_top_keys') || g('sbs_bottom_keys')) ? [...obst, ...keyY.map(y => [x0, x0 + hx, y - hy, y + hy])] : obst;
    for (const t of stems) {
      if (t.u1 - t.u0 < 6 - E || t.y1 - t.y0 < 6 - E) continue;
      const leg = dir => {
        if (t.u1 < umax - E) return 0; const from = dir > 0 ? t.y1 : t.y0; let v = t.kind === 'gap' ? (any && dir < 0 && t.y0 < gu ? 99 : g('foot_len') / 2 - (t.y1 - t.y0) / 2) : g('foot_len') - (t.y1 - t.y0);
        for (const o of stop) if (o[0] - xw < umax + M - E && o[1] - xw > us - M + E && (dir > 0 ? o[3] + M > from + E : o[2] - M < from - E)) v = Math.min(v, dir > 0 ? o[2] - M - from : from - o[3] - M);
        for (const o of stems) if (dir > 0 ? o.y0 > t.y1 + E : o.y1 < t.y0 - E) v = Math.min(v, ((dir > 0 ? o.y0 - from : from - o.y1) - M) / 2);
        return v >= 6 - E ? v : 0;
      };
      const f = form === 'L' && t.kind !== 'front' ? leg(-1) : 0, b = form === 'L' && t.kind !== 'back' ? leg(1) : 0, ym = (t.y0 + t.y1) / 2;
      const P = [[xw + t.u0, xw + t.u1, t.y0, t.y1, [t.kind === 'front' ? t.R : 2, f ? 0 : 2, b ? 0 : 2, t.kind === 'back' ? t.R : 2]]]; if (f || b) P.push([xw + us, xw + umax, f ? t.y0 - f : ym, b ? t.y1 + b : ym, [f ? 2 : 0, f ? 2 : 0, b ? 2 : 0, b ? 2 : 0]]);
      pads.push(P, P.map(([a, z, p, q, c]) => [2 * cx - z, 2 * cx - a, p, q, [c[1], c[0], c[3], c[2]]]));
    }
  } else if (feet) for (const y of ys) for (const x of [xw - 0.3, m.x1 - wt + 0.3]) pads.push([[x - fd / 2, x + fd / 2, y - fd / 2, y + fd / 2, Array(4).fill(form === 'square' ? 2 : fd / 2)]]);
  const solid = g('feet_style') === 'solid', deep = g('foot_protrude');
  // what the model refuses to build (its asserts about the things that change here): no fix may lead there
  const refused = feet && !big && (fb[1] - fb[0] < 2 * r || bb[1] - bb[0] < 2 * r) || g('carry_handle') && (T > panel - floor - 1.3 + room + E || (g('carry_handle_width') || 0) > 2 * (m.x1 - wt - cx - 4.3 - side) + E) || slot && (open[3] > back - 3 || open[2] < y0 + 10) || lock && (panel < 7.2 || m.dt < 7.3 - E);
  return { W, D, gu, L, panel, cx, refused: !!refused, thick: panel - floor - 1.3 + room, wall: g('wall_thickness'), x0, x1, y0, y1, z0: m.z0 - panel, z1: m.z1 + panel, w: x1 - x0, d: y1 - y0, h: m.z1 - m.z0 + 2 * panel, foot: feet && pads.length ? deep : 0, deep, snap, solid, form, feet: feet && pads.length > 0, pads, hollows: g('foot_dimples') ? pads : [], any, safe,
    grip: lock ? [cx + ls - 16.2, cx + ls + 19, -6.4, 1.6, 4] : null, closed, notch: shy && !closed ? [cx + ls - 21.5, cx + ls + 21.5, -1e3, 4.2] : null,
    handle: g('carry_handle') ? [cx - hw, cx + hw, hy0, yp + yo, Math.max(P, hp + Rp)] : null, open: slot ? open : null, panel0: floor, lock,
    fronts: L.map((_, k) => [m.z[k] - 2.5, m.z[k + 1] - 5]), ends: [m.x0 + g('front_side_gap'), m.x1 - g('front_side_gap')],        // (the drawers' fronts: heights, and from where to where)
    room: room + (L[0].type === 'bins' && L[0].slides === 'simple' ? 3.5 : 0),        // over a folded handle below: up to the lowest drawer. Without sliders its floor and back stand higher (measured: 4)
    base: Drawers.BASES[g('floor_base')] ? g('floor_base') : '', stand: y0 + Math.max(1, safe ? round : g('panel_edge_round')) + 2.6,        // (stand: the front end of the base's feet)
    top: has && g('sbs_top_keys') ? keyY : [], bottom: has && g('sbs_bottom_keys') ? keyY : [], keyY, lines, key: [g('sbs_key_len'), g('sbs_key_neck'), g('sbs_key_end'), g('sbs_fit')], keyT, keyDepth: keyT + g('sbs_recess'), back, side: wt, travel: Math.max(...L.map(d => model.opens(s, d))) };
}
// how deep a point lies inside a rounded box (below 0: outside)
function inside([x, y], [x0, x1, y0, y1, c], dx = 0, dy = 0) {
  x += dx; y += dy; const left = x < (x0 + x1) / 2, front = y < (y0 + y1) / 2, r = c[front ? left ? 0 : 1 : left ? 3 : 2], a = left ? x - x0 : x1 - x, b = front ? y - y0 : y1 - y;
  return a < r && b < r ? r - Math.hypot(r - a, r - b) : a < 0 && b < 0 ? -Math.hypot(a, b) : Math.min(a, b);
}
const rim = ([x0, x1, y0, y1, c]) => { const p = [], at = [[x0, y0, 1, 1, 180], [x1, y0, -1, 1, 270], [x1, y1, -1, -1, 0], [x0, y1, 1, -1, 90]];
  at.forEach(([x, y, sx, sy, a0], i) => { for (let k = 0; k <= 4; k++) { const a = (a0 + k * 22.5) * Math.PI / 180; p.push([x + sx * c[i] + c[i] * Math.cos(a), y + sy * c[i] + c[i] * Math.sin(a)]); } });
  for (let k = 1; k < 8; k++) { const f = (a, b, r0, r1) => a + r0 + (b - a - r0 - r1) * k / 8; p.push([x0, f(y0, y1, c[0], c[3])], [x1, f(y0, y1, c[1], c[2])], [f(x0, x1, c[0], c[1]), y0], [f(x0, x1, c[3], c[2]), y1]); } return p; };
// how far the feet of u stay inside the hollows of l (the worst point); u is moved by dx, dy
function sits(u, l, dx, dy) { let v = 99; const H = l.hollows.flat(); for (const p of u.pads) for (const c of p) for (const q of rim(c)) { let b = -99; for (const h of H) { const i = inside(q, h, dx, dy); if (i > b) b = i; } if (b < v) v = b; } return v; }
const TIGHT = 0.3, PLAY = 0.35;            // rubber gives this much more than it does in its own hollow; solid feet are this much smaller (lib/feet.scad: fs_play)

const cache = new WeakMap(), of = get => { let s = cache.get(get); if (!s) cache.set(get, s = shape(get)); return s; };
const say = (level, code, text, extra) => ({ level, code, text, ...extra });

// ---------------------------------------------------------------- one on top of another. {0}: the upper cabinet, {1}: the lower one
const pairs = new WeakMap(), kept = (kind, a, b, f) => { let m = pairs.get(a); if (!m) pairs.set(a, m = { on: new WeakMap(), by: new WeakMap() }); let r = m[kind].get(b); if (!r) m[kind].set(b, r = f(a, b)); return r; };
function on(upper, lower) { return onS(of(upper), of(lower)); }
const onS = (u, l) => kept('on', u, l, onF), besideS = (a, b) => kept('by', a, b, besideF);
function onF(u, l) {
  const out = [], bad = (code, text) => out.push(say('bad', code, text)), dx = l.cx - u.cx;
  if (Math.abs(u.w - l.w) > 5 || Math.abs(u.d - l.d) > 5) {
    const wide = u.w - l.w > 5 ? 'wider' : l.w - u.w > 5 ? 'narrower' : '', deep = u.d - l.d > 5 ? 'deeper' : l.d - u.d > 5 ? 'less deep' : '';
    bad('size', `{0} is ${[wide, deep].filter(Boolean).join(' and ')}${wide && deep && wide === 'wider' && deep === 'deeper' ? '' : ''} than {1}, so its feet miss the hollows. Stacked cabinets need the same width and depth.`); return out;
  }
  const within = (a, o, c) => a[0] + 0 >= o[0] + dx + c && a[1] <= o[1] + dx - c && a[2] >= o[2] + c && a[3] <= o[3] - c;
  if (l.grip && !(u.notch && within(l.grip, u.notch, 0.3) && u.panel >= l.grip[4])) bad('grip', u.closed ? 'The lock of {1} has a grip on top. The front edge of {0} is closed, so there is no notch for it.' : 'The lock of {1} has a grip on top. {0} has no notch for it, so it cannot sit flat.');
  if (l.handle && !(u.open && within(l.handle, u.open, 0.3))) bad('handle', `The carry handle of {1} lies on its top. {0} has no ${u.open ? 'big enough ' : ''}opening for it, so it cannot sit flat.`);
  else if (l.handle && u.room - l.handle[4] < 0.3) bad('handle_high', 'The folded carry handle of {1} is too thick to fit under {0}.');
  if (u.feet) {
    if (!l.hollows.length) bad('no_hollows', 'The top of {1} is flat. The feet of {0} have no hollows to sit in.');
    else {
      const tol = u.solid ? u.snap + PLAY - l.snap - 0.15 : TIGHT; let v = sits(u, l, dx, 0);
      for (const q of [0.1, -0.1, 0.2, -0.2, 0.3, -0.3]) if (v < -tol) v = Math.max(v, sits(u, l, dx, q));        // (it finds its place: a little to the front or the back)
      if (v < -tol - 0.02) bad('feet', u.form !== l.form ? 'The feet of {0} have another shape than the hollows in {1}.' : 'The feet of {0} stand at other places than the hollows in {1}.');
      else if (u.deep > l.deep + 0.25) bad('feet_long', 'The feet of {0} are longer than the hollows in {1} are deep.');
      else {
        const loose = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => sits(u, l, dx + 1.8 * a, 1.8 * b) >= -tol - 0.1 && sits(u, l, dx + 0.9 * a, 0.9 * b) >= -tol - 0.1);
        if (loose) out.push(say('warn', 'loose', 'The feet of {0} are smaller than the hollows in {1}. It stands there, but it can slide a little.'));
      }
    }
  } else if (!out.length) out.push(say('warn', 'no_feet', '{0} has no feet, so nothing keeps it in place on {1}.'));
  if (l.handle) out.push(say('info', 'handle_covered', 'The carry handle of {1} stays folded under {0}. You cannot carry {1} by it now.'));
  return out;
}

// ---------------------------------------------------------------- side by side. {0}: the left cabinet, {1}: the right one
const sameKey = (a, b) => near(a.key[0], b.key[0], 0.15) && near(a.key[1], b.key[1], 0.1) && near(a.key[2], b.key[2], 0.1);
const both = (A, B) => A.filter(y => B.some(q => near(y, q, 0.15)));
function beside(left, right) { return besideS(of(left), of(right)); }
function besideF(a, b) {
  const ok = sameKey(a, b), bottom = ok ? both(a.bottom, b.bottom) : [], top = ok ? both(a.top, b.top) : [], out = [], n = bottom.length;
  if (!n) out.push(!a.bottom.length || !b.bottom.length ? say('warn', 'no_pockets', `${!a.bottom.length && !b.bottom.length ? '{0} and {1} have' : a.bottom.length ? '{1} has' : '{0} has'} no pockets for the keys that join cabinets. They only stand beside each other.`)
    : say('warn', ok ? 'keys_apart' : 'key_size', ok ? 'The pockets for the joining keys of {0} and {1} do not line up. They only stand beside each other.' : 'The joining keys of {0} and {1} have different sizes. They only stand beside each other.'));
  else if (n === 1 && Math.min(a.D, b.D) > 3) out.push(say('info', 'one_key', 'Only one key fits between {0} and {1} at the bottom. That holds them together, but not as firmly as two.'));
  return { issues: out, bottom, top };
}

// can it fall over? c: the shapes of a stack from the bottom up. '' or why
function tipping(c, base) {
  const H = sum(c.map(s => s.h)), n = sum(c.map(s => s.L.length)), b = c[0], under = Drawers.BASES[base] || 0, toe = under ? b.stand : b.feet ? Math.min(...b.pads.flat().map(p => p[2])) : b.y0, arm = (b.y0 + b.y1) / 2 - toe - b.travel / n;
  return H + under >= 686 ? 'tall' : arm / (under + H / 2) < Math.tan(Math.PI / 18) ? n < 3 ? 'light, with few drawers' : 'tall for its depth' : '';
}
// the same for a cabinet by itself on its floor base
const tips = get => { const s = of(get); return s.base ? tipping([s], s.base) : ''; };

// ---------------------------------------------------------------- the whole arrangement
function board(layout, plain) {
  const S = layout.map(c => c.map(of)), issues = [], add = (list, cells) => { for (const i of list) issues.push({ ...i, cells, fixes: [] }); }, cols = S.map((c, i) => [c, i]).filter(([c]) => c.length);
  if (!cols.length) return { issues, keys: { sbs_key: 0, sbs_tall_key: 0, sbs_plug: 0 }, from: {}, joints: [], plugs: [], place: layout.map(() => []), size: [0, 0, 0], base: '' };
  // places. x: the columns one after the other, each as wide as its widest cabinet
  const y0 = Math.min(...S.flat().map(s => s.y0)), place = layout.map(() => []), left = [], base = cols.map(([c]) => c[0].base).find(Boolean) || '', up = s => Drawers.BASES[base] || s.foot; let x = 0;
  for (const [c, i] of cols) { const w = Math.max(...c.map(s => s.w)); left[i] = x; let z = up(c[0]); for (const s of c) { place[i].push([x + w / 2 - s.cx, -y0, z - s.z0]); z += s.h; } x += w; }
  const size = [x, Math.max(...S.flat().map(s => s.y1)) - y0, Math.max(...cols.map(([c]) => up(c[0]) + sum(c.map(s => s.h))))];
  const under = (c, r) => place[c][r][2] + S[c][r].z0, over = (c, r) => under(c, r) + S[c][r].h;
  for (const [c, i] of cols) for (let r = 1; r < c.length; r++) add(onS(c[r], c[r - 1]), [[i, r], [i, r - 1]]);
  // seams: which pockets meet at the same height
  const joints = [], used = new Set(), use = (c, r, side, face, y) => used.add([c, r, side, face, Math.round(y)].join()), touch = (a, r, b, q) => near(place[a][r][0] + S[a][r].x1, place[b][q][0] + S[b][q].x0, 0.3);
  const from = {}, take = (kind, cells) => { const c = cells.reduce((a, b) => S[b[0]][b[1]].keyT < S[a[0]][a[1]].keyT ? b : a); if (!from[kind] || S[c[0]][c[1]].keyT < S[from[kind][0]][from[kind][1]].keyT) from[kind] = c; };
  for (let k = 1; k < cols.length; k++) {
    const [A, a] = cols[k - 1], [B, b] = cols[k], X = place[a][0][0] + A[0].x1, held = new Set(), J = (kind, y, z, cells) => { joints.push({ kind, x: X, y: y - y0, z, cells }); take(kind, cells); cells.forEach(c => held.add(c.join())); };
    const planes = []; A.forEach((s, r) => B.forEach((t, q) => { if (touch(a, r, b, q) && sameKey(s, t)) { if (near(under(a, r), under(b, q))) planes.push(['bottom', r, q, under(a, r)]); if (near(over(a, r), over(b, q))) planes.push(['top', r, q, over(a, r)]); } }));
    for (const [face, r, q, z] of planes) if (face === 'top') {
      const up = planes.find(p => p[0] === 'bottom' && p[1] === r + 1 && p[2] === q + 1), s = A[r], t = B[q], U = up && sameKey(s, A[r + 1]) ? both(A[r + 1].bottom, B[q + 1].bottom) : [];
      for (const y of both(s.top, t.top)) {
        const tall = U.some(v => near(v, y, 0.15)); use(a, r, 1, 'top', y); use(b, q, 0, 'top', y);
        if (tall) { use(a, r + 1, 1, 'bottom', y); use(b, q + 1, 0, 'bottom', y); J('tall', y, z, [[a, r], [b, q], [a, r + 1], [b, q + 1]]); } else J('key', y, z, [[a, r], [b, q]]);
      }
    }
    for (const [face, r, q, z] of planes) if (face === 'bottom') for (const y of both(A[r].bottom, B[q].bottom)) if (!used.has([a, r, 1, 'bottom', Math.round(y)].join())) { use(a, r, 1, 'bottom', y); use(b, q, 0, 'bottom', y); J('key', y, z, [[a, r], [b, q]]); }
    // what stands beside each other and is not held
    A.forEach((s, r) => B.forEach((t, q) => {
      const near2 = Math.min(over(a, r), over(b, q)) - Math.max(under(a, r), under(b, q)); if (near2 < 1) return; const cells = [[a, r], [b, q]];
      if (r === 0 && q === 0) { if (!near(under(a, 0), under(b, 0))) add([say('warn', 'ground', '{0} and {1} stand at different heights, because their feet are different. Their joining keys do not line up.')], cells); else add(besideS(s, t).issues, cells); }
      else if (r === q && !joints.some(j => cells.every(c => j.cells.some(o => o[0] === c[0] && o[1] === c[1])))) add([near(under(a, r), under(b, q)) || near(over(a, r), over(b, q)) ? { ...besideS(s, t).issues[0] || say('info', 'level_loose', 'No key joins {0} and {1} up there.') } : say('info', 'level_loose', '{0} and {1} are not level with each other, so no key joins them up there. Their feet hold them in place.')], cells);
      const zs = place[a][r][2], zt = place[b][q][2]; if (place[b][q][0] + t.ends[0] - place[a][r][0] - s.ends[1] < 0.3 && s.fronts.some(f => t.fronts.some(e => Math.min(f[1] + zs, e[1] + zt) - Math.max(f[0] + zs, e[0] + zt) > 0.5)))
        add([say('warn', 'fronts', 'The drawer fronts of {0} and {1} touch. They can rub if the prints come out a little wide.')], cells);
      if (r === 0 && q === 0 && Math.abs(s.y0 - t.y0) > 0.6) add([say('info', 'front', `The front of {${s.y0 < t.y0 ? 0 : 1}} stands out ${Math.abs(s.y0 - t.y0).toFixed(1)} mm more, because its walls are thicker.`)], cells);
    }));
  }
  // pockets that one can still see: at a free side, or open at the top
  let plugFrom; const plugs = []; const beside2 = (c, r, side, z) => { const k = cols.findIndex(q => q[1] === c), n = cols[k + (side ? 1 : -1)]; return !!n && n[0].some((_, q) => under(n[1], q) - 0.3 <= z && over(n[1], q) + 0.3 >= z && (side ? touch(c, r, n[1], q) : touch(n[1], q, c, r))); };
  for (const [c, i] of cols) c.forEach((s, r) => { for (const face of ['top', 'bottom']) for (const y of s[face]) for (const side of [0, 1]) { const z = face === 'top' ? over(i, r) - 2 : under(i, r) + 2; if (used.has([i, r, side, face, Math.round(y)].join())) continue; if (!beside2(i, r, side, z) || face === 'top' && r === c.length - 1) { plugs.push({ cell: [i, r], side, face, x: place[i][r][0] + (side ? s.x1 : s.x0), y: y - y0 }); if (!plugFrom || s.keyT < S[plugFrom[0]][plugFrom[1]].keyT) plugFrom = [i, r]; } } });
  if (plugFrom) from.plug = plugFrom;
  // Falling over. All drawers equally heavy and one of them open all the way: if a slope of 10 degrees is then enough (the test for equipment that stands on a floor, IEC 60950-1 4.1), say so;
  // also from 27 inches (686 mm) on, the height from which the US rule against tipping chests of drawers applies (16 CFR 1261)
  for (const [c, i] of cols) if (c.length > 1 || base) {
    const t = tipping(c, base), cells = c.map((_, r) => [i, r]);
    if (t) add([say('warn', 'tip', `${c.length > 1 ? 'This stack' : '{0}'} is ${t}. It can fall forward when drawers are open. Fix it to the wall.`)], cells);
    if (base && !c[0].feet) add([say('warn', 'base_feet', '{0} has no feet, so nothing holds it on its floor base.')], [[i, 0]]);
    if (c[c.length - 1].handle) add([say('info', 'lift', c.length > 1 ? 'The handle on {0} lifts only {0}. The cabinets below stay where they are.' : 'The handle on {0} lifts only {0}. Its floor base stays where it is.')], [[i, c.length - 1]]);
  }
  const count = k => joints.filter(j => j.kind === k).length, B = { issues, keys: { sbs_key: count('key'), sbs_tall_key: count('tall'), sbs_plug: plugs.length }, plugs, from: { sbs_key: from.key, sbs_tall_key: from.tall, sbs_plug: from.plug }, joints, place, size, base };
  if (!plain) fixes(layout, B);
  return B;
}

// ---------------------------------------------------------------- what makes it fit: every offer has been tried out on the whole arrangement
const RANK = { bad: 2, warn: 1, info: 0 }, FEET = ['foot_shape', 'foot_d', 'foot_w', 'foot_len', 'foot_protrude', 'foot_snap', 'foot_dimples'], HANDLE = ['carry_handle_width', 'carry_handle_thickness', 'carry_handle_clearance', 'carry_handle_grip_w', 'carry_handle_pin', 'carry_handle_floor'],
  EDGES = ['safe_edges', 'safe_corner_r', 'safe_edge_r', 'panel_edge_round', 'panel_edge_chamfer', 'lighten_panels'], WALLS = ['wall_thickness', 'panel_thickness', 'rail_thickness', 'face_thickness', 'face_skin', 'drawer_back_thickness', 'fit', 'slide_gap', 'panel_overhang'],
  KEY = ['sbs_key_len', 'sbs_key_neck', 'sbs_key_end', 'sbs_key_t', 'sbs_fit', 'sbs_recess'];
const sets = new WeakMap(), withSet = (get, p) => { let m = sets.get(get); if (!m) sets.set(get, m = new Map()); const k = JSON.stringify(p); let f = m.get(k); if (!f) m.set(k, f = n => n in p ? p[n] : get(n)); return f; }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), id = i => i.code + ':' + i.cells.join('/');
function apply(layout, changes) { return layout.map((c, i) => c.map((g, r) => { const p = Object.assign({}, ...changes.filter(x => x.cells.some(q => q[0] === i && q[1] === r)).map(x => x.params)); return Object.keys(p).length ? withSet(g, p) : g; })); }
function offers(layout, issue) {
  const [A, B] = issue.cells, get = c => layout[c[0]][c[1]], val = (g, k) => { const v = g(k); return v === undefined ? FIXED[k] : v; }, out = [];
  const offer = (text, ...changes) => { changes = changes.map(([cell, p]) => { const g = get(cell), q = {}; for (const k in p) if (p[k] !== undefined && !same(val(g, k), p[k])) q[k] = p[k]; return { cells: [cell], params: q }; }).filter(c => Object.keys(c.params).length); if (changes.length) out.push({ text, changes }); };
  const like = (keys, c) => Object.fromEntries(keys.map(k => [k, val(get(c), k)]));
  const meet = c => ({ ...like([...FEET, ...EDGES, ...WALLS, 'stack_any'], c), feet: true, foot_dimples: true });
  if (['ground', 'keys_apart', 'no_pockets', 'key_size'].includes(issue.code)) {
    const on = { sbs_enable: true, sbs_bottom_keys: true, sbs_top_keys: true }, more = { ...on, sbs_mid_keys: true };
    offer('Give {0} and {1} pockets for joining keys.', [A, on], [B, on]);
    offer('Give {0} more pockets for joining keys.', [A, more], [B, on]); offer('Give {1} more pockets for joining keys.', [B, more], [A, on]); offer('Give {0} and {1} more pockets for joining keys.', [A, more], [B, more]);
    offer('Give {1} the same joining keys as {0}.', [B, { ...like(KEY, A), ...on }], [A, on]); offer('Give {0} the same joining keys as {1}.', [A, { ...like(KEY, B), ...on }], [B, on]);
    offer('Let {0} and {1} stack on any cabinet of their size. That puts their joining keys at the same places.', [A, { stack_any: true, ...on }], [B, { stack_any: true, ...on }]);
    offer('Give {1} the same feet as {0}.', [B, { ...like([...FEET, 'feet'], A), ...on }], [A, on]); offer('Give {0} the same feet as {1}.', [A, { ...like([...FEET, 'feet'], B), ...on }], [B, on]);
    return out;
  }
  if (issue.level === 'info' || issue.code === 'tip') return out;
  if (issue.code === 'base_feet') { offer('Give {0} feet.', [A, { feet: true }]); return out; }
  if (issue.code === 'size') {
    // another size: the last way out, because it changes what fits into the drawers. Only sizes that this cabinet can have with all it has now
    const col = layout[A[0]].map((_, r) => [A[0], r]), dims = c => [val(get(c), 'grid_width'), val(get(c), 'grid_depth')], can = (c, [w, d]) => { const g = get(c), v = k => val(g, k), L = Drawers.list(g), N = Drawers.NEEDS; return w >= 1 && w <= 8 && d >= 2 && d <= 8
      && !(v('drawer_lock') === 'blade' && (w < (v('lock_type') === 'spring' ? 3 : 4) || w > 7 && v('lock_type') === 'spring')) && !(v('carry_handle') && (w < 4 || d < 4)) && !(L.some(x => x.type !== 'bins') && (d < N.depth || w < N.width || w > N.most)) && !(w < 3 && dims(c)[0] >= 3 && L.some(x => x.pull === 'flip_pull')); };
    for (const [from, to, a, b] of [[A, B, 0, 1], [B, A, 1, 0]]) for (const many of [false, true]) {
      const [w, d] = dims(to), who = many ? col.filter(c => !same(dims(c), [w, d])) : [from], p = { grid_width: w, grid_depth: d }; if (many && who.length < 2 || same(dims(from), [w, d]) || !who.every(c => can(c, [w, d]))) continue;
      const text = many ? `Make every cabinet in this stack ${w} wide and ${d} deep, like {${b}}. All their drawers change their size.` : `Make {${a}} ${w} wide and ${d} deep, like {${b}}. All its drawers change their size.`, group = [many ? 'all' + b : 'one' + a];
      offer(text, ...who.map(c => [c, p])); offer(text + ` ${many ? 'They get' : 'It gets'} the same feet too.`, ...who.map(c => [c, { ...p, feet: true, ...like(FEET, to) }]));
      offer(text + ` ${many ? 'They get' : 'It gets'} the same feet, edges and walls too.`, ...who.map(c => [c, { ...p, ...meet(to) }]));
      offer(text + ' All cabinets in the stack get the same feet, and a notch in the front edge.', ...col.map(c => [c, { ...(who.some(q => same(q, c)) ? p : {}), stack_any: true, bottom_edge_closed: false }]));
      offer(text + ' All cabinets in the stack get the same feet, edges and walls, and a notch in the front edge.', ...col.map(c => [c, { ...(who.some(q => same(q, c)) ? p : {}), ...meet(to), stack_any: true, bottom_edge_closed: false }]));
      for (const o of out) if (!o.group) o.group = group[0];
    }
    return out;
  }
  if (issue.code === 'fronts') {
    const narrow = { front_side_gap: 0.5 }, every = layout.flatMap((c, i) => c.map((_, r) => [i, r]));
    if (every.length > 2) offer('Make the drawer fronts of all cabinets a little narrower.', ...every.map(c => [c, narrow]));
    offer('Make the drawer fronts of {0} and {1} a little narrower.', [A, narrow], [B, narrow]); return out;
  }
  const slot = { carry_handle_stack_slot: true, ...like(HANDLE, B) }, feetB = { feet: true, ...like(FEET, B) }, feetA = { feet: true, ...like(FEET, A) };
  if (issue.code === 'no_feet') { offer('Give {0} feet.', [A, { feet: true }]); offer('Give {0} the same feet as {1}.', [A, feetB]); offer('Give {0} and {1} feet.', [A, { feet: true }], [B, { feet: true }]); }
  if (issue.code === 'grip') offer('Open the front edge of {0}. It gets a notch for the lock.', [A, { bottom_edge_closed: false }]);
  if (/^handle/.test(issue.code)) offer('Give {0} an opening underneath for the handle.', [A, slot]);
  if (issue.code === 'handle_high') {
    const u = of(get(A)), l = of(get(B)), T = Math.floor(Math.min(u.room - 0.3 + l.panel - l.panel0 - 0.3, l.thick) * 2 + E) / 2, p = { carry_handle_thickness: T };
    if (T >= 2 * (0.5 + l.panel - l.panel0)) { offer('Make the carry handle of {1} a little thinner.', [B, p]); offer('Make the carry handle of {1} a little thinner, with an opening for it in {0}.', [B, p], [A, { ...slot, ...p }]); }
  }
  offer('Give {1} hollows in its top for the feet.', [B, { foot_dimples: true }]); if (!val(get(B), 'feet')) { offer('Give {1} feet too. Then its top gets hollows.', [B, { feet: true }]); offer('Give {1} the same feet as {0}. Then its top gets hollows.', [B, feetA]); }
  offer('Give {0} the same feet as {1}.', [A, feetB]); offer('Give {1} the same feet as {0}.', [B, feetA]);
  offer('Let {0} and {1} stack on any cabinet of their size. Both get the same feet, and a notch in the front edge.', [A, { stack_any: true, bottom_edge_closed: false }], [B, { stack_any: true }]);
  offer('Let {0} and {1} stack on any cabinet of their size, with the same feet.', [A, { stack_any: true, bottom_edge_closed: false, ...feetB, foot_dimples: true }], [B, { stack_any: true, feet: true, foot_dimples: true }]);
  offer('Give {0} the same feet as {1}, and an opening for the handle.', [A, { ...feetB, ...slot }]);
  const col = layout[A[0]].map((_, r) => [A[0], r]), low = [...col].reverse().find(c => val(get(c), 'carry_handle')) || B, all = { stack_any: true, bottom_edge_closed: false }, whole = 'Let all cabinets in this stack stand on any cabinet of their size';
  if (/^handle/.test(issue.code)) offer('Let {0} and {1} stack on any cabinet of their size. {0} gets an opening for this handle.', [A, { ...all, ...slot }], [B, all]);
  if (col.length > 2) offer(whole + '. They get the same feet, and a notch in the front edge.', ...col.map(c => [c, all]));
  offer(whole + '. They get the same feet, and room for the handle and the lock.', ...col.map(c => [c, { ...all, feet: true, ...like(FEET, B), foot_dimples: true, ...(same(c, low) ? {} : like(HANDLE, low)) }]));
  offer(`${val(get(B), 'safe_edges') ? 'Round' : 'Do not round'} the edges of {0}, like those of {1}.`, [A, { safe_edges: !!val(get(B), 'safe_edges'), ...(val(get(A), 'feet') ? feetB : {}) }]); offer(`${val(get(A), 'safe_edges') ? 'Round' : 'Do not round'} the edges of {1}, like those of {0}.`, [B, { safe_edges: !!val(get(A), 'safe_edges'), ...(val(get(B), 'feet') ? feetA : {}) }]);
  offer('Give {0} walls as thick as those of {1}.', [A, like(WALLS, B)]);
  // several things at once
  offer('Give {0} the same feet and edges as {1}.', [A, { ...feetB, ...like(EDGES, B) }]); offer('Give {1} the same feet and edges as {0}.', [B, { ...feetA, ...like(EDGES, A) }]);
  offer('Give {0} the same feet, edges and walls as {1}.', [A, meet(B)]); offer('Give {1} the same feet, edges and walls as {0}.', [B, meet(A)]);
  offer('Give {0} the same feet, edges and walls as {1}, and let both stack on any cabinet of their size.', [A, { ...meet(B), ...all, ...like(HANDLE, low) }], [B, { ...all, feet: true, foot_dimples: true }]);
  if (col.length > 2) offer(whole + '. They get the same feet, edges and walls.', ...col.map(c => [c, { ...meet(B), ...all, ...(same(c, low) ? {} : like(HANDLE, low)) }]));
  return out;
}
function fixes(layout, B) {
  const weigh = b => b.issues.reduce((a, i) => a + (i.level === 'bad' ? 1000 : i.level === 'warn' ? 1 : 0), 0), before = weigh(B), tried = new Map();
  const tryOut = ch => { const k = JSON.stringify(ch); if (!tried.has(k)) tried.set(k, board(apply(layout, ch), true)); return tried.get(k); };
  for (const i of B.issues) {
    const have = new Set();
    for (const o of offers(layout, i)) {
      if (i.fixes.length >= 3) break; if (o.group && have.has(o.group)) continue; if (o.changes.some(c => c.cells.some(q => { const g = layout[q[0]][q[1]]; return of(withSet(g, c.params)).refused && !of(g).refused; }))) continue; const after = tryOut(o.changes), gone = !after.issues.some(x => x.level !== 'info' && RANK[x.level] >= 1 && x.cells.join() === i.cells.join() && (x.code === i.code || x.level === 'bad'));
      if (gone && weigh(after) < before && !i.fixes.some(f => same(f.changes, o.changes))) have.add(o.group), i.fixes.push({ text: o.text, cells: o.changes.flatMap(c => c.cells), params: Object.assign({}, ...o.changes.map(c => c.params)), changes: o.changes });
    }
  }
}
const size = get => { const s = of(get); return { w: s.w, d: s.d, h: s.h, foot: s.foot, y0: s.y0 }; }, origin = get => { const s = of(get); return [s.x0, s.y0, s.z0]; };
// How many feet of a side wall find room in the bottom and in the top, beside the click, the cabinet's feet and the pockets for keys: the model wants two in each (lib/joints_solid.scad: sd_bottom, sd_top;
// lib/joints_cabinet.scad: xj_foot, xj_side). null without such pockets: then there always is. That includes the lock on a cabinet 2 deep, so its channel is not in here
function wallFeet(get) {
  const s = of(get); if (!s.top.length && !s.bottom.length || s.lock) return null;
  const f = -(get('joint_fit') || 0), gap = (w, n = 1) => Math.max(0.05, w + n * f), fat = Math.max(0, f - 0.1), use = 13.5 + gap(0.15, 2) + gap(0.1, 2), [len, neck, end, play] = s.key, half = neck / 2 + play + (end - neck) / len * s.side + 0.6, big = s.form === 'bar' || s.form === 'L';
  const count = (rows, to) => { let at = 2, n = 0; for (const [a, b] of [[9.2, 19.2 - 7 * fat + gap(0.35, 2)], ...rows].sort((p, q) => p[0] - q[0]).concat([[to, to]])) { n += Math.max(0, Math.floor((Math.min(a, to) - at + 1.4) / (use + 1.4))); at = Math.max(at, b); } return n; }, pads = l => l.map(p => [p[0][2], p[0][3]]);
  return [count([...pads(s.feet ? s.pads : []).map(([a, b]) => big ? [a - 0.7, b + 0.7] : [a - 0.9, b + 0.9]), ...s.bottom.map(y => [y - half, y + half])], s.back - 2.5), count([...pads(s.hollows).map(([a, b]) => [a - 0.9, b + 0.9]), ...s.top.map(y => [y - half - 0.5, y + half + 0.5])], s.back - 1)];
}
const api = { size, tips, origin, on, beside, board, shape, wallFeet, apply };
if (node) module.exports = api; else root.Together = api;
})(typeof self !== 'undefined' ? self : this);
