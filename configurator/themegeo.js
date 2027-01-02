// The measures of a cabinet as a theme needs them (configurator/themes/): what there is to paint on, in mm, where handle, finger scoop and label sit, and which parts of a drawer's sides one sees when it is out.
// y runs DOWN from the upper left corner, and the drawers are counted from the TOP. (Everywhere else on this page, and in art.js, y runs up and the drawers are counted from the bottom: `k`.)
//   ThemeGeo.of(get, U, { named })          -> geo, or null (bins only);  get(setting), U: units.js, named(bin): what is in it, in words
//   ThemeGeo.wall([{ get, at: [x, z] }], U) -> [geo]  the same for cabinets that stand together: each knows where it is on the whole front. at: the lower left corner of its front
//   ThemeGeo.side(S, m, d, U), grips(...)   -> where things are, y UP, as art.js wants it
// Measured on the finished parts; tests/themegeo_test.js compares it with the model. Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Art = node ? require('./art.js') : root.Art;
const r2 = v => Math.round(v * 100) / 100, box = (x, y, w, h) => ({ x: r2(x), y: r2(y), w: r2(w), h: r2(h) });
const FOLD = { rim: 1.6, gap: 0.35, axis: 3.8, arm: 7, scoop: 15 }, BAR = { w: 80, reach: 20, h: 10.5 }, NOTCH = 4, TOP = 0.2, CATCH = 10;
// where the things on a front are, from its middle, y up, as lib/handles.scad and lib/labels.scad work it out. null: it has none
function grips(s, m, d, h) {
  const label = s.label_holder ? h / 2 - s.label_height - NOTCH - TOP : h / 2 - 14, slim = d.type === 'slim', out = { handle: null, scoop: null, label: null }, low = 4.65 + s.grid_extra_thickness - (h / 2 - m.drop) + 1.2, plain = d.type === 'bins' && !d.cover;
  const fold = plain && d.pull === 'flip_pull', wi = Math.max(40.4, s.handle_width / 2 - FOLD.arm);
  if (fold) {
    const axis = h / 2 - s.face_chamfer - FOLD.rim - FOLD.gap - FOLD.axis, len = Math.min(37, axis - low - FOLD.gap), bar = len >= 32 ? 9 : 7, wo = wi + FOLD.gap + FOLD.arm;
    out.handle = { kind: 'fold', x0: -wo, x1: wo, y0: axis - len, y1: axis + FOLD.axis, bar, arm: FOLD.arm, axis }; out.scoop = { x0: -FOLD.scoop, x1: FOLD.scoop, y0: axis - len + bar - 4.5, y1: axis + Math.min(-len + bar + 15, label - axis - 1.5) };
  } else if (plain && d.pull === 'original') {
    const w = Math.min(s.handle_width > 0 ? s.handle_width : BAR.w, 2 * Math.min((m.x1 - m.x0) / 2 - 10, m.gw / 2 - 3)), hi = s.label_holder ? label - 1 : h / 2 - s.face_chamfer - 1.5, yc = Math.min(0, hi - BAR.h / 2 - 0.8), reach = s.handle_projection > 0 ? s.handle_projection : BAR.reach, f = Math.max(3, w / 2 - 0.5 * reach);
    out.handle = { kind: 'bar', x0: -f, x1: f, y0: yc - BAR.h / 2, y1: yc + BAR.h / 2, reach };
  }
  if (s.label_holder && !d.mute) { const most = m.gw - 2 * s.fit - 8, w = Math.min(most, s.label_width, fold ? 2 * (wi - 2.4) : 1e9), cx = slim ? -(most - w) / 2 : 0; out.label = { x0: cx - w / 2, x1: cx + w / 2, y0: h / 2 - TOP - s.label_height, y1: h / 2 - TOP }; }
  return out;
}
// A drawer's side from outside, x from the front end, y up. Along its middle runs the slider's groove; what is over and under it is one flat face, and that prints on top. At the very back the groove's mouth widens and the
// catch sits: nothing there. null: it has no such side (no sliders, slim, thin, with a cover), bands under 6 mm are left out
function side(s, m, d, U) {
  if (d.type !== 'bins' || d.cover || d.made) return null; const H = U.heights(s), u = d.u, h = H.top(u) + m.drop, w = m.gd + m.bt, wide = H.w0(u) + 0.25, mid = m.slide(u) + m.drop, g0 = mid - wide / 2, g1 = mid + wide / 2;
  return { w, h, groove: [g0, g1], behind: U.names_hidden === false ? null : groove(m.gd - 2.8, g1 - g0, h - g1, U.opens(s, d) / 2), bands: [[0, 0, w - CATCH, g0], [0, g1, w - CATCH, h - g1]].filter(b => b[3] >= 6) };
}
// (names_hidden = false in the model: the drawer's name stands in the picture's place, so there is none, whatever the theme wants)
// What hides behind the slider: the floor of that groove. x from the front end, y DOWN from its upper lip, which lies `y` under the side's upper edge. w ends before the catch. The slider frees it up to `shown`, half of how far the
// drawer comes out (the slider goes the other half with it), and always covers the rest: there stands the part's name (model/lib/line_words.scad: wl_side), and under it is room for something that one sees when the drawer is taken out
function groove(w, h, y, shown) {
  const two = w - shown < 57, top = two ? 12.6 : h < 20 ? 7 : 8, long = Math.min(45, w - shown - 20);      // (two lines for the name in short drawers; the last 18 mm have the rail that stops the drawer)
  return { w: r2(w), h: r2(h), y: r2(y), shown: r2(shown), secret: long >= 20 && h - top >= 9 ? [shown + 2.3, top, long, h - top].map(r2) : null, name: [shown + 2, 0, w - shown - 2, top - 1].map(r2) };
}
function of(get, U, o = {}) {
  const s = {}; for (const k of Object.keys(U.def)) s[k] = get(k); if (s.only_bins) return null;
  const S = U.design(s), m = U.measures(S), F = Art.faces(get, U), W = m.x1 - m.x0, H = m.z1 - m.z0, gap = S.covered_drawers ? Math.min(S.drawer_face_clearance, S.cover_gap) : S.drawer_face_clearance, out = [];
  S.drawers.forEach((d, k) => {
    const more = k === 0 && d.type === 'slim' ? 3 : 0, y = m.z[k] - m.drop - more - m.z0, h = m.z[k + 1] - m.z[k] - gap + more, g = grips(S, m, d, h), at = q => q && { ...box(W / 2 + q.x0, H - y - h / 2 - q.y1, q.x1 - q.x0, q.y1 - q.y0), ...(q.kind ? { kind: q.kind } : {}), ...(q.reach ? { reach: q.reach } : {}) }, b = side(S, m, d, U);
    out.push({ ...box(0, H - y - h, W, h), k, takes: !!(F.fronts && F.fronts.faces.some(f => f.drawer === k)), handle: at(g.handle) || { ...box(W / 2, H - y - h / 2, 0, 0), kind: 'none' }, scoop: at(g.scoop), label: at(g.label), name: String((S.label_texts || [])[k] ?? ''), things: [...new Set((d.things || []).map(q => o.named ? o.named(q) : '').filter(Boolean))],
      // (the left side, from outside: the front end is at the right)
      ...(b ? { side: { w: r2(b.w), h: r2(b.h), free: b.bands.map(([x, v, w, q]) => [b.w - x - w, b.h - v - q, w, q].map(r2)).sort((p, q) => q[2] * q[3] - p[2] * p[3]), out: r2(Math.min(U.opens(S, d), b.w)) }, groove: b.behind } : {}) });
  });
  return { w: r2(W), h: r2(H), side: { w: r2(F.left.w), h: r2(F.left.h) }, top: { w: r2(F.top.w), h: r2(F.top.h) }, drawers: out.reverse() };
}
function wall(list, U, o) {
  const G = list.map(c => of(c.get, U, o && o(c))), P = G.map((g, i) => g && [...list[i].at, g.w, g.h]), A = P.filter(Boolean); if (A.length < 2) return G;
  const x0 = Math.min(...A.map(p => p[0])), y0 = Math.min(...A.map(p => p[1])), x1 = Math.max(...A.map(p => p[0] + p[2])), y1 = Math.max(...A.map(p => p[1] + p[3]));
  return G.map((g, i) => g && { ...g, wall: { x: r2(P[i][0] - x0), y: r2(y1 - P[i][1] - P[i][3]), w: r2(x1 - x0), h: r2(y1 - y0), i: A.indexOf(P[i]), n: A.length } });
}
const api = { of, wall, side, grips };
if (node) module.exports = api; else root.ThemeGeo = api;
})(typeof self !== 'undefined' ? self : this);
