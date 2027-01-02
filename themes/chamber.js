// Cloud chamber and bubble chamber. Nothing here is drawn by hand and nothing is traced from a photograph: every track is a particle that flies step by step, in a magnetic field, and loses its energy on the way.
// What is chosen is only where an event begins, so that it lies beside the handles and the long arcs run over the whole cabinet.
(function (root) { 'use strict';
const T = root.Themes, { PI, TAU, sin, cos, abs, floor, ceil, round, min, max, sqrt, hypot, mod, mix, clamp, step, log } = T.M, add = T.add;
// the drawers that an event gives way to. Not in a wall of cabinets: there all of them have to draw the very same tracks, or these would break off at the edges
const fronts = q => q.cabinets > 1 ? [] : q.D;
const single = q => new Set(q.pal.slice(0, 5)).size === 1, sizeOf = q => clamp(sqrt(max(q.W, q.H) / 200), .85, 1.45);
const key = (q, d, ...a) => [d.id, q.seed, JSON.stringify(q.k), q.W, q.H, q.i, q.D.map(d => [d.x, d.y, d.w, d.h, d.handle && d.handle.w, d.label && d.label.w].join()).join(';'), ...a].join('|');
// masses in MeV
const MASS = { e: .511, mu: 105.7, pi: 139.6, K: 493.7, p: 938.3, alpha: 3727.4 };
// one track. o: { x, y, a: direction, m: mass, p: momentum (MeV/c), q: charge (with its sign), B: field (tesla), loss: MeV per mm for the quickest, X0: mm until a lot is scattered (0: never), most: mm, seen(x, y), r: dice,
//   open: how far the turns of a spiral stay apart at the least (mm): only the innermost ones are ever touched by it, or else they would print as a blot }
// The radius is p / (0.3 q B) mm. Lost per mm: loss q q / (beta beta) (Bethe, without the logarithm). -> [{ x, y, a, w: 1 / (beta beta), p, l }], a point every mm
T.fly = o => {
  const O = [], { m, q, B, r } = o, most = o.most || 2000, h = o.step || 1, bend = .3 * q * B; let { x, y, a, p } = o, l = 0;
  while (l < most) {
    const E = sqrt(p * p + m * m), b = p / E, w = 1 / (b * b); O.push({ x, y, a, w, p, l }); if (o.seen && !o.seen(x, y)) break;
    const t = a + .5 * h * bend / p; x += h * cos(t); y += h * sin(t); a += h * bend / p; if (o.X0) a += (r() + r() + r() - 1.5) * 2 * 13.6 / (b * p) * abs(q) * sqrt(h / o.X0);
    let lost = h * o.loss * q * q * w; if (o.open) lost = max(lost, h * bend * bend * o.open / (TAU * p) * b);
    const E2 = E - lost; l += h; if (E2 <= m * 1.0001) break; p = sqrt(E2 * E2 - m * m); if (abs(bend) > 0 && p / abs(bend) < (o.small || 1)) break;
  }
  return O;
};
const shift = (P, x, y) => { for (const t of P) { t.x += x; t.y += y; } return P; }, endOf = P => P[P.length - 1];
// a soft line along a track: pieces of one width each, that overlap. wide(point) -> mm
const ink = (X, P, c, wide) => {
  if (P.length < 3) return; const Q = []; let n = null, end = null;
  P.forEach((t, i) => { const w = round(wide(t) * 8) / 8, at = [t.x, t.y, t.a]; if (!n || n.w !== w) { if (n && end) n.P.push(end); const from = n ? endOf(n.P) : null; n = { w, P: from ? [from, at] : [at] }; Q.push(n); end = null; return; } const z = endOf(n.P); if (i < P.length - 1 && abs(t.a - z[2]) < .07 && hypot(t.x - z[0], t.y - z[1]) < 9) { end = at; return; } n.P.push(at); end = null; });
  for (const n of Q) if (n.P.length > 1) X.line(n.P, n.w, c, { cap: 'round' });
};
// the places beside the handles, where an event can be seen whole: { x, y (the middle), w, h, left, i }. Cabinets that stand together share their events, so there the places are the same for all of them and do not ask for handles
const spots = q => {
  const O = []; if (q.cabinets > 1) { const m = max(1, round(q.H / 62)), n = max(1, round(q.W / 200)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (const left of [true, false]) O.push({ x: (i + (left ? .16 : .84)) * q.W / n, y: (j + .5) * q.H / m, w: .25 * q.W / n, h: q.H / m - 6, left, i: j }); return O; }
  q.D.forEach((d, i) => { for (const b of T.beside(d, 2)) if (b.w > 10 && b.h > 8) O.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w, h: b.h, left: b.left, i, d }); }); return O;
};
const near = (S, x, y, no = [], left) => { let b = null, m = 1e18; for (const s of S) { if (no.includes(s)) continue; const v = (s.x - x) * (s.x - x) * .5 + (s.y - y) * (s.y - y) + (left === undefined || s.left === left ? 0 : 1e9); if (v < m) { m = v; b = s; } } return b; };
// the sixth color is only for the sides of the drawers where a palette has one color: they slide, so nothing stands out there
const common = { moves: false, deep: 4, main: 5, room: 'maker', effort: 'easy', handle: 'pattern', scoop: 'pattern', glow: true };
const GLOW = ' The glow palette: glow filament wears out brass nozzles, so print it with a hardened one.';
// ------------------------------------------------------------------ bubble chamber
// kinds: 1 quiet (the beam, the crosses), 2 minus, 3 plus, 4 heavy. OPEN: the least from turn to turn (mm)
const OPEN = 2.5;
add({ ...common, id: 'bubble', name: 'Bubble chamber', line: 'Particles curve in a magnet, one way or the other by their charge, and the slower they get the tighter they wind. Pairs appear out of nothing.', kind: ['science', 'math'], tags: ['dark', 'lines', 'curves', 'space', 'black and white', 'relief', 'hidden'],
  small: 'Simulated, not recorded: with the real formulas for curve and loss of energy. Only the innermost turns of a spiral are opened a little, so that they print.' + GLOW,
  pals: [{ n: 'White on black', c: ['11101', '11100', '11100', '11100', '11100', '11100'] }, { n: 'Silk gold on deep blue', c: ['11602', '13405', '13405', '13405', '13405', '13405'] }, { n: 'Plus and minus', c: ['11101', '11104', '11603', '11300', '11300', '11104'] }, { n: 'Night, one color', c: ['11602', '11602', '11602', '11602', '11602', '11601'] }, { n: 'Old plate', c: ['11401', '11803', '11802', '11802', '11802', '11803'] }, { n: 'Plum', c: ['11204', '11201', '11400', '11201', '11400', '11201'] }, { n: 'Blueprint', c: ['11602', '11600', '11100', '11100', '11100', '11600'] }, { n: 'Ivory, one color', c: ['11103', '11103', '11103', '11103', '11103', '11602'] }, { n: 'Glow', c: ['11101', '15500', '15500', '15500', '15500', '15500'] }],
  knobs: [{ id: 'show', name: 'What happens', choices: ['A great collision', 'Spirals', 'Light becomes a pair', 'A strange particle and its V', 'A particle stops and decays', 'A quiet beam'], def: 0 }, { id: 'much', name: 'How much', from: 1, to: 5, step: 1, def: 3 }, { id: 'field', name: 'Strength of the magnet', from: 1, to: 3, step: .5, def: 1.5 }, { id: 'trail', name: 'Tracks', choices: ['Lines', 'Bubbles'], def: 0 }],
  parts: { cabinet: 0, face: 0, handle: 1, scoop: 0, label: 0, ink: 2, inside: 0 },
  fly(q) { return T.once(key(q, this), () => {
    const { show, much, field: B } = q.k, O = [], N = [], r = T.rng(q.seed * 7 + 3), sz = sizeOf(q), fat = sqrt(sz), seen = (x, y) => x > -210 && x < q.W + 210 && y > -215 && y < q.H + 40, o = { B, loss: .03, X0: 30000, seen, r }, K = .3 * B, S = spots(q), used = [], least = min(q.W, q.H), ways = [], turn = q.k.trail ? 3.7 : OPEN;
    const put = (P, c, w, slow) => { if (P.length > 2) O.push({ P, c, w, slow }); return P; };
    // a beam through a point, both ways, as good as straight
    const beam = (x, y, a, to) => { const f = { ...o, x, y, m: MASS.pi, p: 5200, X0: 0 }, back = T.fly({ ...f, a: a + PI, q: -1, most: 900 }).reverse(); back.forEach(t => { t.a += PI; }); put((ways.push([x, y, a]), to === 0) ? back : [...back, ...T.fly({ ...f, a, q: 1, most: 1400 }).slice(1)], 1, .95); };
    const curl = (x, y, a, R, ch, w, e) => { const P = T.fly({ ...o, x, y, a, m: MASS.e, p: K * R, q: ch, open: turn * max(1, w / 1.2), small: 1.9, seen: null, most: 4000 }); if (e) shift(P, e[0] - endOf(P).x, e[1] - endOf(P).y); return put(P, ch < 0 ? 2 : 3, w); };
    // an electron knocked out of its atom: it starts on a beam and curls up above it. Its eye lies at the place, the beam near the foot of the drawer
    const way = (x, y) => ways.find(b => abs(b[1] + (x - b[0]) * b[2] - y) < 7), knock = (s, k) => { const R = k * min(s.h * .62, 44 * sz), P = curl(0, 0, r.of(-.5, -.15), R, -1, mix(1.05, 1.5, k) * fat), yb = s.y + s.h * .5 - r.of(2, 5) - s.h * .16 * (1 - k), e = endOf(P), x = s.x - e.x + (s.left ? -1 : 1) * r.of(-.06, .06) * s.w, on = way(x, yb); shift(P, x, on ? on[1] + (x - on[0]) * on[2] : yb); if (!on) beam(P[0].x, P[0].y, r.of(-.022, .012)); };
    const pair = (a, R, e, f, w) => { const P = curl(0, 0, a - .03, R * 2 * f, -1, w), Q = curl(0, 0, a + .03, R * 2 * (1 - f), 1, w), dx = e[0] - endOf(P).x, dy = e[1] - endOf(P).y; shift(P, dx, dy); shift(Q, dx, dy); return P[0]; };
    const arc = (x, y, a, R, ch, kind, w) => put(T.fly({ ...o, x, y, a, m: MASS[kind], p: max(K * R, kind === 'p' ? 430 : 100), q: ch }), kind === 'p' ? 4 : ch > 0 ? 3 : 2, w || (kind === 'p' ? 1.9 : 1.25) * fat, true);
    // what comes to rest: a muon, always of the same length, and from its end an electron or positron that winds up
    const decay = (z, ch, a1, a2, R) => { const mu = put(T.fly({ ...o, x: z.x, y: z.y, a: a1, m: MASS.mu, p: 29.8, q: ch, X0: 90000 }), 4, 2.1 * fat), w = endOf(mu); curl(w.x, w.y, a2, R, ch, 1.4 * fat); };
    const star = (x, y, n) => { N.push([x, y, 2.3 * sz]); const t0 = r(); for (let i = 0; i < n; i++) { const t = (i + .5 + r.of(-.28, .28)) / n * 2 - 1, a = t * mix(1.25, .55, 1 - abs(t)) + (i === 0 ? -.9 : 0), k = (i + floor(t0 * 3)) % 4; if (k === 2) arc(x, y, a, least * r.of(2.2, 5), 1, 'p'); else arc(x, y, a, least * r.of(.55, 2.6), i % 2 ? 1 : -1, 'pi'); } for (let i = 0; i < 1 + (n > 9); i++) arc(x, y, PI + r.of(-.8, .8) + (i ? .7 : 0), least * r.of(.8, 1.2), 1, 'p', 2 * fat); };
    const mid = q.H * r.of(.36, .5), one = near(S, 0, mid, [], true) || { x: q.W * .25, y: q.H * .4, w: 30, h: 40, left: true };
    if (show === 0) { used.push(one); const x = one.x - one.w * r.of(.08, .24), y = one.y + one.h * r.of(-.06, .12); beam(x, y, -.006, 0); star(x, y, 5 + round(1.6 * much));
      // one great spiral, whose eye lies on the other side, lower down: it runs over the whole cabinet
      const far = near(S, q.W, y + q.H * .27, used, false); if (far) { used.push(far); const P = curl(0, 0, r.of(-.7, .2), min(.42 * least, 110), -1, 1.7 * fat, [far.x + far.w * .04, far.y + far.h * .04]); arc(P[0].x, P[0].y, P[0].a + .24, .34 * least * 4.2, 1, 'pi'); } }
    else if (show === 2) { const e = near(S, q.W, q.H * .3, used, false) || one; used.push(e); const n = O.length; let v = null, b = null, m = -1; for (let i = 0; i < 24; i++) { const c = [r.of(-.35, .3), min(r.of(.23, .3) * least, 80), [e.x, e.y], r.of(.46, .54), 1.9 * fat], at = pair(...c), d = fronts(q).find(d => at.y > d.y && at.y < d.y + d.h), w = d && at.x > 8 && !(d.label && abs(at.x - d.label.x - d.label.w / 2) < d.label.w / 2 + 5 && at.y < d.label.y + d.label.h + 5) ? min(at.y - d.y, d.y + d.h - at.y) : 0; O.length = n; if (w > m) { m = w; b = c; } } v = pair(...b); S.forEach(s => { if (hypot(s.x - v.x, s.y - v.y) < 24) used.push(s); }); }
    else if (show === 3) { used.push(one); const x = one.x - one.w * .2, y = one.y; beam(x, y, .004, 0); N.push([x, y, 2.3 * sz]); for (const [a, R, ch, w] of [[-.95, 1.6, 1, 'pi'], [-.34, 3.4, -1, 'pi'], [.72, 1.9, 1, 'p']]) arc(x, y, a + r.of(-.1, .1), least * R, ch, w);
      const vee = (x, y, a, k) => { arc(x, y, a - .16 * k, least * r.of(3, 4), 1, 'p', 2.3 * fat); arc(x, y, a + .3 * k, least * r.of(.42, .62), -1, 'pi', 1.5 * fat); }, g = .3 * q.W; vee(x + g * cos(.16), y + g * sin(.16), .16, 1); const s = near(S, q.W * .1, y + q.H * .42, used); if (s && much > 1) { used.push(s); const a = r.of(.12, .32); arc(s.x - s.w * .3, s.y, a - .35, least * 1.3, 1, 'pi', 1.5); arc(s.x - s.w * .3, s.y, a + .35, least * 1.1, -1, 'pi', 1.5); } }
    else if (show === 4) { const stop = (s, a, p, a1, a2, R) => { used.push(s); const P = T.fly({ ...o, x: 0, y: 0, a, m: MASS.pi, p, q: 1, seen: null }); shift(P, s.x - s.w * .1 - endOf(P).x, s.y - s.h * .1 - endOf(P).y); put(P, 4, 1.5 * fat, true); decay(endOf(P), 1, a1, a2, R); }; stop(near(S, q.W, q.H * .36, used, false) || one, -.9, 92, r.of(1.1, 1.7), r.of(2.6, 3.4), min(52.8 / K, .3 * least)); const t = near(S, 0, q.H * .75, used, true); if (t) stop(t, .2, 70, r.of(-2, -1), r.of(-.6, .4), min(36 / K, .2 * least)); }
    // the rest: one thing beside most handles, large and small in turn, never two large ones together
    const many = [.95, .42, .7, .3, .85, .5], free = S.filter(s => !used.includes(s)), share = [0, .2, .38, .52, .7, .9][much] * (show === 1 ? 1.25 : show === 5 ? .5 : .75), at = r.int(6), rows = [...new Set(S.map(s => s.i))]; let k = 0;
    const quiet = i => { const d = S.find(s => s.i === i), y = d.y + r.of(-.1, .36) * d.h; if (!ways.some(w => abs(w[1] + (q.W / 2 - w[0]) * w[2] - d.y) < d.h * .5)) beam(q.W / 2, y, r.of(-.015, .01)); };
    for (const i of rows) { const row = free.filter(s => s.i === i); if (!row.length) { quiet(i); continue; } const L = row.filter(s => s.left === ((i + q.seed) % 2 === 0)), s = (L.length ? L : row)[0], two = row.length > 1 && r() < share * .8; if (r() > .35 + share && k) { if (s.h > 56) knock(s, .32); else quiet(i); continue; } knock(s, many[(k++ + at) % 6]); if (two && show !== 5) knock(row.find(x => x !== s), many[(k + at + 2) % 6] * .6); }
    const lines = show === 5 ? round(q.H / 60 * (.8 + .5 * much)) : show === 1 ? 0 : round(q.H / 400 * much); for (let i = 0; i < lines; i++) { const y = (i + r.of(.2, .8)) * q.H / lines; if (!way(q.W / 2, y)) beam(q.W / 2, y, r.of(-.02, .01)); }
    // quick ones from elsewhere: long arcs that sweep over everything
    for (let i = 0, n = show === 5 || show === 1 ? 1 : round((.2 + .45 * much) * sz); i < n; i++) { const left = r.coin(.5), y = r.of(.05, .95) * q.H; put(T.fly({ ...o, x: left ? -200 : q.W + 200, y: y + r.of(-60, 60), a: (left ? 0 : PI) + r.of(-.5, .5), m: MASS.pi, p: K * least * r.of(1.6, 4), q: y > q.H / 2 === left ? -1 : 1, X0: 0 }), 2 + i % 2, 1.1 * fat); }
    // on the top, and beyond the edges
    for (const [x, y] of [[q.W * .3, -52], [q.W * .72, -128]]) { const P = curl(x, y, -.3, r.of(16, 34) * sz, -1, 1.4); beam(P[0].x, P[0].y, r.of(-.02, .02)); }
    return { O: [...O.filter(o => o.c === 1), ...O.filter(o => o.c !== 1).sort((a, b) => a.w - b.w)], N };
  }); },
  field(X, q, v) {
    const { O, N } = this.fly(q), side = v.kind === 'side', one = single(q), r0 = q.seed * 977, col = c => one ? 1 : c, taken = new Set(), cell = (x, y) => round(x / 3) * 4096 + round(y / 3);
    const wide = (o, t) => (side ? max(2, o.w * 1.3) : one ? o.w * 1.6 : o.w) * (o.slow ? min(1.6, .86 + .2 * log(t.w)) : 1);
    O.forEach((o, n) => { if (side && o.P.length < 90) return; for (const t of o.P) taken.add(cell(t.x, t.y));
      if (q.k.trail && !side) { let d = 9; for (let i = 0; i < o.P.length; i++) { const t = o.P[i], R = max(.95, .62 * wide(o, t) * (.86 + .34 * T.hash(r0, n, i, 1))); d += i ? hypot(t.x - o.P[i - 1].x, t.y - o.P[i - 1].y) : 0; if (d < 2 * R + (o.c === 1 ? 2.6 : .75) + .5 * T.hash(r0, n, i, 2)) continue; d = 0; X.disc(t.x, t.y, R, col(o.c)); } } else ink(X, o.P, col(o.c), t => wide(o, t)); });
    if (side) return; for (const [x, y, R] of N) X.disc(x, y, R * (one ? 1.3 : 1), col(4));
    // the crosses on the glass: a fine grid, that gives way to the tracks
    const nx = max(2, round(q.W / 34)), w = one ? 1.3 : .8, cross = (x, y) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (taken.has(cell(x + 3 * a, y + 3 * b))) return; X.line([[x - 2, y], [x + 2, y]], w, 1); X.line([[x, y - 2], [x, y + 2]], w, 1); };
    for (let i = 0; i < nx; i++) { const x = (i + .5) * q.W / nx; for (const d of q.D) { const m = max(1, round(d.h / 30)); if (x < d.x || x > d.x + d.w) continue; for (let j = 0; j < m; j++) { const y = d.y + (j + .5) * d.h / m; if (![d.label, d.scoop].some(b => b && b.w > 0 && x > b.x - 4 && x < b.x + b.w + 4 && y > b.y - 4 && y < b.y + b.h + 4)) cross(x, y); } } if (v.kind === 'top') for (let y = -17; y > -200; y -= 34) cross(x, y); }
  },
  // on the sides of the drawers the tracks run on, and the last drawer has the collision
  reveal(X, q, s) {
    const b = s.b, m = b.y + b.h / 2, r = T.at(q.seed, s.i, s.low ? 1 : 2, 77), one = single(q), col = c => one ? 5 : c, o = { B: 2, loss: .03, X0: 30000, r, seen: (x, y) => x > -6 && x < s.w + 6 && y > b.y - 40 && y < b.y + b.h + 40 }; T.ground(X, s, 0);
    const line = y => ink(X, T.fly({ ...o, x: -3, y, a: r.of(-.015, .015), m: MASS.pi, p: 5200, q: 1, X0: 0 }), one ? 5 : 1, () => 1); if (!s.low) { line(b.y + b.h * .3); if (b.h > 8) line(b.y + b.h * .72); return; }
    if (s.last) { const x = s.w * .42; ink(X, T.fly({ ...o, x, y: m, a: PI, m: MASS.pi, p: 5200, q: -1, X0: 0 }), one ? 5 : 1, () => 1); for (let k = 0; k < 18; k++) { const c = k % 3 === 0 ? 4 : k % 2 ? 3 : 2, a = (k + .5) * TAU / 18; ink(X, T.fly({ ...o, x, y: m, a: a - .5 * sin(2 * a), m: c === 4 ? MASS.p : MASS.pi, p: r.of(300, 1300), q: k % 2 ? 1 : -1 }), col(c), () => c === 4 ? 1.9 : 1.2); } X.disc(x, m, 2.6, col(4)); return; }
    const R = b.h * .42; line(b.y + b.h - 2.2); for (let x = 20 + r() * 14, k = s.i; x < s.w - 14; x += r.of(34, 58), k++) ink(X, shift(T.fly({ ...o, x: 0, y: 0, a: -.25, m: MASS.e, p: .6 * R * r.of(.7, 1.15), q: -1, open: OPEN, small: 1.9, seen: null }), x, b.y + b.h - 2.2), col(k % 3 ? 2 : 3), () => 1.3);
  },
  raise: { 1: ['roof', 2], 2: ['roof', 2], 3: ['roof', 2], 4: ['roof', 2] } });
// ------------------------------------------------------------------ cloud chamber
// 1 alphas: short, fat, soft. 2 electrons: thin, wandering. 3 muons: long and straight. 4 the fog
const GAS = { loss: 2.4e-4, X0: 300000 }, ALPHA = { m: MASS.alpha, q: 2, loss: 1.02e-4, X0: 300000, step: .8 };
// energies of the alphas of radium-226 and of what it turns into, in MeV (radon-222, polonium-218, polonium-214; IAEA LiveChart, ENSDF) -> how far they come in dry air at sea level, in mm (NIST ASTAR, projected range / 1.20479 mg per cubic cm).
// Drawn at half that length. Sources: https://nds.iaea.org/relnsd/v1/data and https://physics.nist.gov/PhysRefData/Star/Text/ASTAR.html. The short formula of T.fly alone would make the quick ones too long, so each energy has its own loss
const AIR = { 4.784: 33.6, 5.489: 41.5, 6.003: 47.6, 7.687: 70.5 }, RA = [4.784, 5.489, 6.003, 7.687], pOf = E => sqrt(2 * MASS.alpha * E), far = E => AIR[E] / 2;
const ray = E => T.once('alpha' + E, () => { const t = T.fly({ ...ALPHA, x: 0, y: 0, a: 0, B: 0, X0: 0, step: .1, p: pOf(E) }); return { ...ALPHA, p: pOf(E), loss: ALPHA.loss * endOf(t).l / far(E) }; });
// fog: long wisps that drift sideways, about -1 .. 1
const fogOf = q => T.once('fog' + q.seed, () => { const A = T.noise(q.seed + 71), B = T.noise(q.seed + 72); return (x, y) => { const u = x / 92 + .9 * B(x / 130, y / 90), v = y / 34 + .8 * A(x / 120 + 9, y / 80); return .72 * A(u, v) + .34 * B(u * 2.1 + 5, v * 1.9); }; });
// drops: [x, y, radius]. Each one of the fringe either melts into its neighbors or stays clear of them, so there are no slits and no crumbs
const drops = () => { const M = new Map(), k = (i, j) => i * 4096 + j; return { body: [], wait: [], L: [], set(d) { const n = k(floor(d[0] / 7), floor(d[1] / 7)); if (!M.has(n)) M.set(n, []); M.get(n).push(d); },
  ok(x, y, R) { const i0 = floor(x / 7), j0 = floor(y / 7); for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) for (const d of M.get(k(i, j)) || []) { const t = hypot(d[0] - x, d[1] - y) - R - d[2]; if (t < .75 && t > -.95 * min(R, d[2])) return false; } return true; },
  settle() { this.body.forEach(d => this.set(d)); this.wait.sort((a, b) => b[2] - a[2]); for (const d of this.wait) if (this.ok(d[0], d[1], d[2])) { this.set(d); this.L.push(d); } return this; } }; };
// tiny holes that stay open where tracks meet, round a grain of radium: closed with a drop, for they would not print
const mend = (D, x0, y0, far = 30) => { const s = .25, n = 2 * far / s, on = new Uint8Array(n * n), X = x0 - far, Y = y0 - far; for (const [x, y, R] of [...D.body, ...D.L]) { if (abs(x - x0) > far + R || abs(y - y0) > far + R) continue; for (let j = max(0, floor((y - R - Y) / s)); j < min(n, (y + R - Y) / s); j++) for (let i = max(0, floor((x - R - X) / s)); i < min(n, (x + R - X) / s); i++) { const a = X + (i + .5) * s - x, b = Y + (j + .5) * s - y; if (a * a + b * b <= R * R) on[j * n + i] = 1; } }
  for (let k = 0; k < on.length; k++) { if (on[k]) continue; const C = [k]; on[k] = 1; for (let h = 0; h < C.length; h++) { const c = C[h], i = c % n, j = (c - i) / n; for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < n && b < n && !on[b * n + a]) { on[b * n + a] = 1; C.push(b * n + a); } } if (C.length * s * s < 1.6) for (const c of C) D.body.push([X + (c % n + .5) * s, Y + (floor(c / n) + .5) * s, .6]); } };
// one alpha as a cloud: age 0 fresh: a tight, full ridge; 1 old: wide, frayed, in pieces, carried away by the air. W: mm wide; thin: how far it grows from a fine beginning (mm)
const puff = (D, P, age, r, fog, W, thin = 0) => {
  const L = endOf(P).l || 1, drift = r.of(-5, 5) * age, sag = r.of(1, 5) * age, N = T.noise(r.int(9999)), at = (t, e) => { const u = t.l / L, k = age * 4.5 * N(t.l / 15 + 3, 7); return [t.x - (e + k) * sin(t.a) + drift * u * u, t.y + (e + k) * cos(t.a) + sag * u]; };
  const gone = t => age * .95 + .55 * fog(t.x, t.y) + .35 * N(t.l / 9, 20) > .92, grow = t => thin ? min(1, .5 + .5 * t.l / thin) : 1; let d = 9;
  for (const t of P) { const u = t.l / L, b = W * grow(t) * (.8 + .3 * N(t.l / 7, 1)) * (u > .82 ? mix(1, .62, (u - .82) / .18) : 1) * (1 - .12 * age); d += .8; if (d < .3 * b || gone(t)) continue; d = 0; D.body.push([...at(t, r.of(-.13, .13) * W), max(1, b / 2)]); }
  const lee = r.coin(.5) ? 1 : -1, n = round(L * (1.1 + 3 * age)); for (let i = 0; i < n; i++) { const t = P[r.int(P.length)], gust = .5 + .9 * N(t.l / 11, 40), side = r() < .8 ? lee : -lee, g = (r() + r()) * r() * .8 * side, w = W * grow(t) * .34, far = abs(g) * (3 + 9 * age) * (side === lee ? 1 : .4); if (r() > gust) continue; if (thin && t.l < thin) continue; D.wait.push([...at(t, (g < 0 ? -1 : 1) * (w + far)), max(.95, mix(1.75, .95, min(1, far / (1.5 + 5 * age))) * r.of(.75, 1.1))]); }
};
add({ ...common, id: 'cloud', name: 'Cloud chamber', line: 'Rays from the sky and from the ground fly through cold fog, all the time and everywhere, and each leaves a small cloud behind that drifts apart.', kind: ['science', 'nature'], tags: ['dark', 'calm', 'space', 'black and white', 'relief', 'hidden'],
  small: 'Simulated, not recorded: with the real formulas for curve and loss of energy, and alpha tracks at about half their real length in air. C. T. R. Wilson saw the first such tracks in 1911.' + GLOW,
  pals: [{ n: 'White in the dark', c: ['11101', '11100', '11100', '11100', '11101', '11100'] }, { n: 'Night fog', c: ['11101', '11100', '11601', '11601', '11602', '11100'] }, { n: 'Night, one color', c: ['11602', '11602', '11602', '11602', '11602', '11601'] }, { n: 'Embers', c: ['11101', '11400', '11300', '11300', '11802', '11400'] }, { n: 'Old plate', c: ['11401', '11802', '11803', '11803', '11401', '11802'] }, { n: 'Radium green', c: ['11101', '11502', '11500', '11500', '11501', '11502'] }, { n: 'Silk gold on deep blue', c: ['11602', '13405', '13405', '13405', '11602', '13405'] }, { n: 'Ivory, one color', c: ['11103', '11103', '11103', '11103', '11103', '11602'] }, { n: 'Glow', c: ['11101', '15500', '15500', '15500', '11101', '15500'] }],
  knobs: [{ id: 'who', name: 'What flies', choices: ['Everything at once', 'A grain of radium', 'A shower from the sky', 'The first antimatter', 'A muon stops and decays'], def: 0 }, { id: 'much', name: 'How much', from: 1, to: 5, step: 1, def: 3 }, { id: 'age', name: 'How long the tracks have drifted', from: 0, to: 4, step: 1, def: 2 }],
  parts: { cabinet: 0, face: 0, handle: 1, scoop: 0, label: 0, ink: 1, inside: 0 },
  fly(q) { return T.once(key(q, this), () => {
    const { who, much, age } = q.k, r = T.rng(q.seed * 13 + 1), fog = fogOf(q), D = drops(), L = [], sz = sizeOf(q), fat = sqrt(sz), S = spots(q), busy = [], stars = [], o = { ...GAS, B: 0, r, seen: (x, y) => x > -200 && x < q.W + 200 && y > -215 && y < q.H + 30 }, old = () => clamp(age / 4 * .85 + r.of(-.28, .22), 0, 1);
    const alpha = (x, y, a, E, g) => puff(D, T.fly({ ...o, ...ray(E), x, y, a }), g, r, fog, r.of(4.2, 6) * fat), thread = (P, c, w) => L.push({ P, c, w });
    // a grain of radium: its tracks are of four lengths, and start fine, or the middle would be one blot
    const grain = (g, n, E, W) => { busy.push([g.x, g.y, n > 11 ? 58 : 34]); stars.push(g); const t0 = r() * TAU; for (let k = 0; k < n; k++) puff(D, T.fly({ ...o, ...ray(E[k % E.length]), x: g.x, y: g.y, a: t0 + (k + r.of(-.18, .18)) * TAU / n }).slice(4), old() * .5, r, fog, W * fat, n * W * .3); D.body.push([g.x, g.y, 2.6 * sz]); };
    if (who === 1) { const s = near(S, r.coin(.5) ? 0 : q.W, q.H * r.of(.35, .6)) || { x: q.W / 2, y: q.H / 2 }; grain(s, 11 + 2 * much, [RA[0], RA[3], RA[1], RA[0], RA[2], RA[3], RA[1]], 3.6); const t = near(S, q.W - s.x, q.H * (s.y > q.H / 2 ? .15 : .85), [s]); if (t && much > 2 && abs(t.y - s.y) > 60) grain(t, 9, [RA[0]], 3.2); }
    if (who === 0) { const s = near(S, r.coin(.5) ? 0 : q.W, q.H * r.of(.25, .75)); if (s) grain(s, 10 + (much > 2), [RA[0], RA[2], RA[0], RA[3], RA[1]], 3.5); }
    if (who === 2) { const lv = 3 + (much > 1) + (much > 4), x0 = q.W * r.of(.32, .44), go = (x, y, a, p, n) => { const l = (q.H + 60) / (lv + 1.2) * r.of(.75, 1.2), P = T.fly({ ...o, x, y, a, m: MASS.e, p, q: 1, X0: 0, most: n > 0 ? l : 1400 }); thread(P, 2, mix(1.05, 2.4, n / lv) * fat); if (n > 0) { const z = endOf(P), k = .24 + .05 * (lv - n); go(z.x, z.y, z.a + r.of(.3, .6) * k, p * .5, n - 1); go(z.x, z.y, z.a - r.of(.3, .6) * k, p * .5, n - 1); } }; go(x0, -60, PI / 2 - r.of(.02, .16), 400, lv); busy.push([x0, q.H * .5, 34]); }
    // like the first positron that anybody saw: it comes from below, loses more than half of its strength in a plate of lead, and curves tighter above it
    let plate = null; if (who === 3) { const d = q.D[max(0, ceil(q.n / 2) - 1)] || { y: 0, h: q.H }, y = q.cabinets > 1 ? q.H * .5 : d.y + d.h - 10, k = clamp(q.H / 172, .55, 1.6), x = q.W * .24, f = { ...o, X0: 0, B: 1.5, m: MASS.e, q: -1, most: 1500 }, a0 = -PI / 2 + .1; plate = { y, h: 6 }; thread(T.fly({ ...f, x, y, a: a0, p: 23 * k, most: 135 * k }), 1, 3.3 * fat); thread(T.fly({ ...f, x: x - .6, y: y + 6, a: a0 + PI, q: 1, p: 63 * k }), 1, 2.9 * fat); busy.push([x + 20, y - 40, 50], [x, y + 40, 34]); }
    if (who === 4) { const s = near(S, q.W, q.H * .55, [], false) || { x: q.W * .7, y: q.H * .5 }, P = T.fly({ ...o, x: 0, y: 0, a: r.of(.9, 1.2), m: MASS.mu, p: 60, q: 1, B: .35, loss: .012, X0: 0, seen: null }); shift(P, s.x - endOf(P).x, s.y - endOf(P).y); thread(P, 1, 3 * fat); thread(T.fly({ ...o, x: s.x, y: s.y, a: r.of(2.9, 3.7), m: MASS.e, p: 45, q: 1, B: 1.5, X0: 0 }), 2, 1.5 * fat); busy.push([s.x, s.y, 40]); }
    // the alphas: always where there is most room, not under a label, and rather in one drawer than in two
    const area = (q.W + 60) * (q.H + 30) / 10000, n = round(area * [0, 1.5, 2.2, 3, 4, 5][much] * [1, .5, .4, .36, .5][who] + 1), C = [], room = (x, y) => { let m = 1e9; for (const c of C) m = min(m, hypot(c[0] - x, (c[1] - y) * 1.15)); for (const b of busy) m = min(m, hypot(b[0] - x, b[1] - y) - b[2] + 22); return m; }, under = (x, y) => fronts(q).some(d => d.label && x > d.label.x - 4 && x < d.label.x + d.label.w + 4 && y > d.label.y - 4 && y < d.label.y + d.label.h + 8);
    for (let i = 0; i < n; i++) { let b = null, m = 0; for (let t = 0; t < 16; t++) { const x = r.of(-15, q.W + 15), y = r.of(-5, q.H + 5), a = r() * TAU, e = r.pick([0, 1, 2, 3, 3, 3]), l = far(RA[e]) / 2, h = [-1, 0, 1].map(k => [x + k * l * cos(a), y + k * l * sin(a)]), v = min(...h.map(p => room(p[0], p[1]))) - 9 * h.filter(p => under(p[0], p[1])).length - 7 * fronts(q).filter(d => h[0][1] < d.y !== h[2][1] < d.y).length; if (v > m) { m = v; b = [h, a, RA[e]]; } } if (m < 7) continue; C.push(...b[0]); alpha(b[0][0][0], b[0][0][1], b[1], b[2], old()); }
    // no drawer stays empty
    for (const i of new Set(S.map(s => s.i))) { const row = S.filter(s => s.i === i), h = row[0].h / 2; if (C.some((c, k) => k % 3 === 1 && abs(c[1] - row[0].y) < h && c[0] > 5 && c[0] < q.W - 5) || busy.some(b => abs(b[1] - row[0].y) < h)) continue; let s = row[0]; for (const t of row) if (room(t.x, t.y) > room(s.x, s.y)) s = t; const a = r.of(-.35, .35); C.push([s.x, s.y], [s.x, s.y], [s.x, s.y]); alpha(s.x - 10 * cos(a), s.y - 10 * sin(a), a, RA[1], old()); }
    for (const [x, y] of [[q.W * .25, -45], [q.W * .7, -80], [q.W * .35, -140], [-70, q.H * .3], [-120, q.H * .7], [q.W + 60, q.H * .25], [q.W + 110, q.H * .7]]) alpha(x, y, r() * TAU, r.pick(RA), old());
    // threads: electrons that are thrown about by every atom, and now and then a muon
    const e = round(area * .75 * (.4 + .2 * much) * [1, .7, .5, .6, .7][who] + 1); for (let i = 0; i < e; i++) thread(T.fly({ ...o, x: (i + r()) * q.W / e, y: r() * q.H, a: r() * TAU, m: MASS.e, p: r.of(.34, .75), q: -1, most: 190 }), 2, 1.05 * fat);
    const u = who === 2 ? 0 : max(1, round(q.W / 220 * (.5 + .25 * much))); for (let i = 0; i < u; i++) { const a = PI / 2 + r.of(.16, .5) * (r.coin(.5) ? 1 : -1), x = (i + r.of(.25, .75)) * q.W / u; thread(T.fly({ ...o, x: x - (q.H * .5 + 215) * cos(a) / sin(a), y: -214, a, m: MASS.mu, p: 3000, q: 1, X0: 0, seen: (x, y) => y < q.H + 30, most: 3000 }), 3, 1.15 * fat); }
    // the fog swallows pieces of the threads; drops sit on them here and there
    for (const t of L) { t.cut = []; t.beads = []; let on = []; const N = T.noise(r.int(9999)), end = () => { if (on.length > 7) t.cut.push(on); on = []; }; t.P.forEach((p, i) => { if (t.c !== 1 && who !== 2 && fog(p.x, p.y) + .3 * N(p.l / 12, 3) > mix(.85, .36, age / 4)) end(); else { on.push(p); if (i % 2 === 0) D.set([p.x, p.y, t.w / 2]); } }); end(); for (const P of t.cut) for (let n = 5 + r.int(20); n < P.length - 3; n += 8 + r.int(t.c === 3 ? 40 : 22)) { const b = [P[n].x, P[n].y, t.w * .5 + r.of(.35, .75)]; t.beads.push(b); D.set(b); } }
    D.settle(); for (const g of stars) mend(D, g.x, g.y); return { L: [...L].sort((a, b) => b.c - a.c), body: D.body, drops: D.L, plate, D };
  }); },
  field(X, q, v) {
    const { L, body, drops, plate, D } = this.fly(q), side = v.kind === 'side', one = single(q), fog = fogOf(q), col = c => one ? 1 : c;
    // the fog itself: fine drops of a second color, larger where it is thicker; in one color it stands out like dew
    if (!side) { if (one || q.pal[4] !== q.pal[0]) T.sow(q, v, 5.6, 3, (x, y, r) => { const f = fog(x, y) + .1 * (r() - .5); if (f < .04) return; const R = .95 + min(1.25, (f - .04) * 2.6); if (D.ok(x, y, R)) X.disc(x, y, R, 4); }, .09); }
    if (plate && v.kind !== 'top') X.rect(-400, plate.y, q.W + 800, plate.h, col(2));
    for (const t of L) { if (side && t.c !== 3) continue; const w = side ? max(2, t.w * 1.4) : one ? t.w * 1.8 : t.w; for (const P of side ? [t.P] : t.cut) ink(X, P, col(t.c), () => w); if (!side) for (const [x, y, R] of t.beads) X.disc(x, y, R * (one ? 1.6 : 1), col(t.c)); }
    for (const [x, y, R] of body) X.disc(x, y, side ? max(R, 1.6) : one ? R * 1.25 : R, 1); if (!side) for (const [x, y, R] of drops) X.disc(x, y, R * (one ? 1.12 : 1), 1);
  },
  // on the sides of the drawers: a muon above, alphas below, and in the last drawer the grain they come from
  reveal(X, q, s) {
    const b = s.b, m = b.y + b.h / 2, r = T.at(q.seed, s.i, s.low ? 1 : 2, 77), one = single(q), o = { ...GAS, B: 0, r, seen: (x, y) => x > -6 && x < s.w + 6 && y > b.y - 12 && y < b.y + b.h + 12 }, D = drops(), none = () => -1; T.ground(X, s, 0);
    ink(X, T.fly({ ...o, x: -3, y: b.y + b.h * r.of(.25, .4), a: r.of(0, .03), m: MASS.mu, p: 3000, q: 1, X0: 0 }), one ? 5 : 3, () => 1.1); if (!s.low) return;
    if (s.last) { const x = s.w * .42; for (let k = 0; k < 13; k++) { const a = (k + .5) * TAU / 13; puff(D, T.fly({ ...o, ...ray(RA[k % 4]), x, y: m, a: a - .62 * sin(2 * a) }).slice(4), .1, r, none, 2.4, 14); } D.body.push([x, m, 3]); } else for (let x = 14 + r() * 12; x < s.w - 30; x += r.of(46, 64)) puff(D, T.fly({ ...o, ...ray(r.pick(RA.slice(0, 3))), x, y: m + r.of(-1, 3), a: r.of(-.12, .12) }), r.of(.1, .6), r, none, 4);
    for (const [x, y, R] of [...D.body, ...D.settle().L]) X.disc(x, y, R, one ? 5 : 1);
  },
  raise: { 1: ['roof', 2], 2: ['roof', 1.4], 3: ['roof', 1.4], 4: ['dome', .4, 1.9] } });
})(typeof self !== 'undefined' ? self : globalThis);
