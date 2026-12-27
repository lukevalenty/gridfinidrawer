// Bins: where everything in a bin goes. Only functions, no geometry (that is lib/bins.scad). Written for this project; sizes of things: docs/bin-sizes.md.
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
// configurator/bins_layout.js is made from this file by configurator/scad2js.mjs, so that the page and scripts know sizes without OpenSCAD. That small translator knows: functions, let, ? :,
// lists with for / if / each, ranges, + - * / %, comparisons, && || !, [i], and the built-in functions used here. No modules, no text(), no search().
//
//   kind      one of bn_kinds
//   P         what the person answered: [["count", 6], ["length", 190], ...]. What is missing comes from bn_defaults(kind)
//   B         the room inside: [x0, y0, x1, y1], mm from the front left corner of the bin's squares; h: from the floor to the highest the bin may be
//   a plan    [height of the block, cuts, adds, texts, things, top of the things, warnings, tips]; all z from the floor (0), where things stand
//   cuts      ["cell", box, z, corner, fillet, front]   a compartment; front: radius of the curve things slide up on
//             ["hole", x, y, d, z, sides]               sides: 0 round, 4 square, 6 hexagon (d: flat to flat)
//             ["slot", box, z, corner, lean]            leaning back by so many degrees
//             ["groove", x, y0, y1, z of the axis, d]   a round lane from front to back
//             ["ell", x, y, d, long, short, z]          a hex key: long arm to the back, short arm to the right
//             ["band", [4 points], z, fillet]           a trough to reach under things
//             ["roll", x0, x1, y, z of the axis, d]     a cradle, axis from left to right
//             ["poly", points, z]
//             ["dip", "x" or "y", from, to, middle, half, low z]    a soft dip in all walls it runs through ("x": it runs along x)
//             ["run", x, y0, y1, z of the axis, d]      like groove, its ends broken at the top too
//             ["bend", x, y, d, long, short, z]         like ell, its ends broken at the top too
//             ["trough", points, half, z0, z1, box]     a soft channel from point to point, `half` wide to each side up to z1, then opening at 45 degrees; only inside the box
//   adds      ["comb", x0, x1, y, thickness, slope, top, notches]   notches: [[x, width, bottom, 0 slot | 1 round, lean]]; slope: mm to the back per mm to the right
//             ["ledge", x0, x1, y, 1 from the front wall | -1 from the back wall, depth, top]
//             ["rail", x0, x1, y, thickness, slope, top, notches]   like comb, its teeth are waves: what is dropped on one rolls into a notch
//             ["wall", points, thickness, top]          a low wall from point to point
//             ["steps", [[x0, x1, y, top], ...], y0, depth, thickness]   a wall in steps, its back at y, with a label ledge of that depth towards the front (0: none)
//             ["rest", x, y, length, d, z, top, width, label]   two little posts for one thin thing, open between them for two fingertips; label: depth in front for its text
//             ["wave", x0, x1, y, thickness, slope, top, notches, 1: its right end is free]   a thin rail with steep teeth and pointed windows below. ["fence", steps, thickness]   steps with windows, each [x0, x1, y, top, x of the thing, window up to]
//             ["scale", points, thickness, top, [[x, window up to], ...]]   the wall behind a slot that gets wider: a round thing slides along it to its size
//             ["seat", x0, x1, y0, y1, top]   a low block a pressed end comes down on. ["ground", box]   solid floor there, for a word, when the feet are hollow
//             ["mark", points, z, 1: solid below, also with hollow feet]   a flat picture at height z, drawn like the words: raised, sunk or in the second color
//   texts     [x, y, z, room x, room y, text, turn, which]          which: number of the label it belongs to
//   things    ["box", box, z, height, lean] ["cyl", x, y, z, d, height, sides] ["ycyl", x, y0, y1, z of the axis, d] ["xcyl", x0, x1, y, z, d]
//             ["tilt", x, y0, y1, z, width, height, leaning to the right, how far up from there]
//   tips      (only of some kinds) for each thing [] or [the point it turns about, the axis, degrees, where the finger presses]
//   warnings  ["wide" | "deep" | "high" | "count", what it needs, what there is]
bn_kinds = concat(["plain", "parts", "lanes", "tools", "wrenches", "knives", "hexkeys", "grooves", "sizes", "rounds", "upright", "rolls", "trace", "drills"]);      // only ever add at the end
function bn_defaults(kind) =
    kind == "plain" ? [["nx", 1], ["ny", 1], ["xs", []], ["ys", []], ["join", []], ["curve", 14]] :
    kind == "parts" ? [["nx", 2], ["ny", 2], ["round", 14]] :
    // [name, how many, length, width, height of the first, more for each one on top]
    kind == "lanes" ? [["items", [["Knives", 6, 230, 22, 10, 4], ["Forks", 6, 205, 28, 18, 5], ["Spoons", 6, 205, 45, 22, 5]]], ["dip", 1]] :
    kind == "tools" ? [["count", 5], ["handle", 34], ["length", 220], ["shortest", 180], ["shaft", 10], ["way", "round"], ["high", 52], ["light", 1]] :
    // a number: a combination wrench of that size; or [label, length, head width, other end's width, head thickness, shank width, shank thickness]
    kind == "wrenches" ? [["sizes", [19, 17, 15, 14, 13, 12, 11, 10, 9, 8]], ["way", "edge"], ["longest", 0], ["light", 1]] :
    kind == "knives" ? [["count", 5], ["handle", 21], ["length", 310], ["blade", 50], ["shortest", 190], ["lean", 0], ["light", 1]] :
    kind == "hexkeys" ? [["sizes", [8, 6, 5, 4, 3, 2.5, 2, 1.5]], ["arm", 0], ["up", 0]] :
    // sizes: drills of these diameters; or, if it is empty, `count` things of the same size
    kind == "grooves" ? [["sizes", []], ["count", 8], ["d", 12], ["length", 150], ["unit", ""]] :
    // a number: a drill of that size, as long as those of `what` usually are; or [label, diameter, length, shank]. what: 0 metal, 1 wood, 2 masonry, 3 hexagon shank, 4 hammer drills (SDS-plus), 5 flat wood bits
    kind == "drills" ? [["sizes", [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]], ["what", 0], ["longest", 0], ["strip", 9], ["finder", 0]] :
    // [label, diameter, height]
    kind == "sizes" ? [["drive", 0.25], ["sizes", [4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13]], ["items", []]] :
    kind == "rounds" ? [["d", 14.5], ["high", 50.5], ["count", 0], ["sides", 0], ["way", "stand"], ["hold", 0], ["gap", 1.4], ["strip", 7.6]] :
    kind == "upright" ? [["wide", 64], ["high", 89], ["thick", 18], ["count", 4], ["lean", 10], ["hold", 0], ["strip", 7.6]] :
    kind == "rolls" ? [["d", 53], ["wide", 19], ["count", 3], ["strip", 7.6]] :
    // ["rect", a, b, deep] ["round", d, deep] ["profile", [[from the end, width], ...], deep], each with a label after that if wanted; ["at", x, y, turn, shape] to place one yourself
    [["shapes", [["rect", 60, 40, 12], ["round", 30, 10]]], ["fingers", 1]];
bn_common = [["strip", 11], ["labels", []], ["play", 0], ["light", 0], ["lip", 0], ["front", ""]];       // strip: depth of the label ledge, 0: none; play: added to every clearance; light: 1: hollow feet, open from above (bins of bn_can_light with a foot): less plastic, but no flat floor
bn_can_light = concat(["plain", "lanes", "tools", "wrenches", "knives", "drills"]);
function bn_find(L, k, i = 0) = i >= len(L) ? -1 : L[i][0] == k ? i : bn_find(L, k, i + 1);
function bn_get(kind, P, k) = let (i = bn_find(P, k)) i >= 0 ? P[i][1] : let (D = concat(bn_defaults(kind), bn_common), j = bn_find(D, k)) D[j][1];
function bn_sum(L, n, i = 0) = i >= n ? 0 : L[i] + bn_sum(L, n, i + 1);      // the first n of a list
function bn_most(L) = len(L) == 0 ? 0 : max(L);
function bn_clamp(v, a, b) = max(a, min(b, v));
bn_finger = 24;                         // a compartment smaller than this is no good for fingers
function bn_label(P, kind, i) = let (L = bn_get(kind, P, "labels")) i < len(L) ? L[i] : "";
function bn_text_w(t) = 2.75 * len(t) + 1.2;                                 // least width for a size on a label ledge
function bn_up(v) = ceil(v / 0.2 - 0.01) * 0.2;                              // whole layers
bn_wall = 1.2;
bn_floor = 5.8;                         // the floor over the foot's underside: five layers join the feet
function bn_div(h) = h > 60 ? 2 : h > 42 ? 1.6 : bn_wall;                      // dividing walls by their height

// ---------------------------------------------------------------- plain bin, and bowls for small parts
function bn_lines(n, own, len, t) = len(own) > 0 ? concat([-t / 2], [for (v = own) if (v > 8 && v < len - 8) v], [len + t / 2])
    : [for (i = [0 : n]) -t / 2 + i * (len + t) / n];                             // middles of the walls
function bn_joined(J, i, j, k = 0) = k >= len(J) ? -1 : i >= J[k][0] && i <= J[k][2] && j >= J[k][1] && j <= J[k][3] ? k : bn_joined(J, i, j, k + 1);
function bn_cells(kind, P, B, h) = let (t = bn_div(h), W = B[2] - B[0], D = B[3] - B[1], bowl = kind == "parts",
        X = bn_lines(bn_get(kind, P, "nx"), bowl ? [] : bn_get(kind, P, "xs"), W, t), Y = bn_lines(bn_get(kind, P, "ny"), bowl ? [] : bn_get(kind, P, "ys"), D, t), J = bowl ? [] : bn_get(kind, P, "join"))
    [for (j = [0 : len(Y) - 2], i = [0 : len(X) - 2]) let (k = bn_joined(J, i, j)) if (k < 0 || (J[k][0] == i && J[k][1] == j))
        let (a = k < 0 ? i : min(J[k][2], len(X) - 2), b = k < 0 ? j : min(J[k][3], len(Y) - 2)) [B[0] + X[i] + t / 2, B[1] + Y[j] + t / 2, B[0] + X[a + 1] - t / 2, B[1] + Y[b + 1] - t / 2]];
// the ledge is left out where the opening would get too small for fingers
function bn_ledge_of(P, kind, c, h) = let (s = bn_get(kind, P, "strip"), y = c[3] - c[1]) s <= 0 || h < s - 1 ? 0 : y >= s + 22 ? s : 0;
function bn_plan_cells(kind, P, B, h) = let (C = bn_cells(kind, P, B, h), bowl = kind == "parts", flat = !bowl && bn_get(kind, P, "light") > 0,
        L = [for (c = C) bn_ledge_of(P, kind, c, h)], small = min([for (c = C) min(c[2] - c[0], c[3] - c[1])]))
    [h, [for (c = C) let (x = c[2] - c[0], y = c[3] - c[1], r = bowl ? min(bn_get(kind, P, "round"), x / 2 - 1, y / 2 - 1, h - 1.5) : min(3, x / 4, y / 4))
            ["cell", c, 0, bowl ? min(r, 8, x / 2 - 0.5, y / 2 - 0.5) : min(3, x / 4, y / 4), flat ? min(r, 2) : r, bowl ? r : flat ? 0 : max(r, min(bn_get(kind, P, "curve"), 0.6 * h, 0.45 * y))]],
        [for (i = [0 : len(C) - 1]) if (L[i] > 0) ["ledge", C[i][0], C[i][2], C[i][3], -1, L[i], h]],
        [for (i = [0 : len(C) - 1]) if (L[i] > 0) [(C[i][0] + C[i][2]) / 2, C[i][3] - L[i] / 2, h, C[i][2] - C[i][0] - 3, L[i] - 3, bn_label(P, kind, i), 0, i]],
        [], h, small < bn_finger ? [["count", bn_finger, small]] : []];

// ---------------------------------------------------------------- lanes: cutlery, kitchen tools, scissors. Two short kinds share a lane, one behind the other
function bn_lanes(I, D, i = 0) = i >= len(I) ? [] : i + 1 < len(I) && I[i][2] + I[i + 1][2] + 10 + bn_wall <= D ? concat([[i, i + 1]], bn_lanes(I, D, i + 2)) : concat([[i]], bn_lanes(I, D, i + 1));
function bn_lane_w(I, l) = bn_most([for (k = l) I[k][3]]) + 5;
function bn_pile(I) = bn_most([for (k = I) k[4] + (max(1, k[1]) - 1) * k[5]]);
function bn_plan_lanes(P, B, h) = let (kind = "lanes", I = bn_get(kind, P, "items"), s = bn_get(kind, P, "strip"), D = B[3] - B[1] - s, N = bn_lanes(I, D), n = len(N), top = bn_pile(I),
        hb = bn_up(min(h, max(20, top + 2))), t = bn_div(hb), Q = [for (l = N) bn_lane_w(I, l)], W = B[2] - B[0], more = (W - bn_sum(Q, n) - (n - 1) * t) / n, y0 = B[1], y1 = B[3],
        X = [for (i = [0 : n - 1]) B[0] + bn_sum(Q, i) + i * (more + t)],
        C = [for (i = [0 : n - 1]) each let (a = X[i], b = X[i] + Q[i] + more, l = N[i]) len(l) == 1 ? [[a, y0, b, y1, l[0]]]
            : let (m = y0 + s + I[l[0]][2] + 5 + (D - I[l[0]][2] - I[l[1]][2] - 10 - t) / 2) [[a, y0, b, m, l[0]], [a, m + t, b, y1, l[1]]]])
    [hb, concat([for (c = C) ["cell", [c[0], c[1], c[2], c[3]], 0, bn_get("lanes", P, "light") > 0 ? 3 : 5, bn_get("lanes", P, "light") > 0 ? 2 : min(7, (c[2] - c[0]) / 4), 0]],
            bn_get(kind, P, "dip") > 0 && n > 1 ? [["dip", "x", B[0] + 1, B[2] - 1, y0 + s + D / 2, 0.3 * D, max(9, 0.45 * hb)]] : []),
        s > 0 ? [["ledge", B[0], B[2], y0, 1, s, hb]] : [],
        s > 0 ? [for (i = [0 : n - 1]) [X[i] + (Q[i] + more) / 2, y0 + s / 2, hb, Q[i] + more - 3, s - 3, len(N[i]) == 1 ? I[N[i][0]][0] : str(I[N[i][0]][0], " / ", I[N[i][1]][0]), 0, i]] : [],
        [for (c = C) let (k = I[c[4]], x = (c[0] + c[2]) / 2, y = c[1] < y0 + 1 ? y0 + max(s + 1, 2.6) : c[1] + 2.6) ["box", [x - k[3] / 2, y, x + k[3] / 2, y + k[2]], 2, k[4] + (max(1, k[1]) - 1) * k[5] - 2, 0]],
        top, concat(more < 0 ? [["wide", bn_sum(Q, n) + (n - 1) * t, W]] : [], bn_most([for (k = I) k[2]]) + (s > 0 ? 3.6 : 5.2) > D ? [["deep", bn_most([for (k = I) k[2]]) + (s > 0 ? 3.6 : 5.2) + s, D + s]] : [], top > h ? [["high", top, h]] : [])];

// a small open tray where nothing else is: the biggest of these boxes, if fingers fit into it
function bn_spare(R) = let (S = [for (b = R) let (x = b[2] - b[0], y = b[3] - b[1]) x < 20 || y < 20 ? 0 : x * y], m = bn_most(S)) m > 0 ? [for (i = [0 : len(R) - 1]) if (S[i] == m) ["cell", R[i], 0, 4, 3, 0]] : [];

// ---------------------------------------------------------------- racks: things side by side on two or three low combs, free to grab between them. n places of width w[i], spread over the room
function bn_spread(w, W) = let (n = len(w), more = (W - bn_sum(w, n)) / (n + 1)) [for (i = [0 : n - 1]) bn_sum(w, i) + w[i] / 2 + max(0, more) * (i + 1)];
function bn_plan_tools(P, B, h) = let (kind = "tools", n = bn_get(kind, P, "count"), d = bn_get(kind, P, "handle"), L = bn_get(kind, P, "length"), q = min(L, bn_get(kind, P, "shortest")), f = min(bn_get(kind, P, "shaft"), bn_get(kind, P, "handle")), pl = bn_get(kind, P, "play"),
        s = bn_get(kind, P, "strip"), edge = bn_get(kind, P, "way") == "edge", H = edge ? bn_get(kind, P, "high") : d, W = B[2] - B[0], D = B[3] - B[1], y0 = B[1] + s + (s > 0 ? 1 : 2),
        X = bn_spread([for (i = [1 : n]) d + (edge ? 3.6 : 2)], W), za = d / 2 + 0.6, zt = bn_up(min(h, edge ? bn_clamp(0.42 * H, 12, 30) : za + 1)), ya = y0 + (edge ? 0.2 * q : min(30, 0.16 * q)), yb = y0 + (edge ? 0.68 * q : max(q - 16, 0.5 * L + 6)))
    [zt, [["cell", B, 0, 3, 2, 0]],
        concat([for (k = [0, 1]) ["comb", B[0], B[2], k == 0 ? ya : yb, edge ? 6 : 8, 0, zt, [for (x = X) edge ? [B[0] + x, d + 1.4 + pl, 0, 0, 0] : k == 0 ? [B[0] + x, d + 1 + pl, za - d / 2 - 0.5, 1, 0] : [B[0] + x, f + 1 + pl, za - f / 2 - 0.5, 1, 0]]]], s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, zt]] : []),
        s > 0 ? let (own = [for (i = [0 : n - 1]) if (bn_label(P, kind, i) != "") 1]) len(own) > 1 ? [for (i = [0 : n - 1]) [B[0] + X[i], B[1] + s / 2, zt, d, s - 3, bn_label(P, kind, i), 0, i]] : [[(B[0] + B[2]) / 2, B[1] + s / 2, zt, W - 6, s - 3, bn_label(P, kind, 0), 0, 0]] : [],
        [for (x = X) each edge ? [["box", [B[0] + x - d / 2, y0, B[0] + x + d / 2, y0 + L], 0.1, H, 0]] : [["ycyl", B[0] + x, y0, y0 + 0.45 * L, za, d], ["ycyl", B[0] + x, y0 + 0.45 * L, y0 + L, za, f]]],
        edge ? H : d + 0.6, concat(n * (d + (edge ? 3.6 : 2)) > W ? [["wide", n * (d + (edge ? 3.6 : 2)), W]] : [], L + 3 + s > D ? [["deep", L + 3 + s, D]] : [], H > h ? [["high", H, h]] : [])];

// ---------------------------------------------------------------- press one end and the other rises: wrenches, hex keys, drills, pens
// The thing rests on two rails. In front of the first the floor is low: a finger on that end pushes it down, and the far end stands up over its neighbours.
bn_tp = 10;                             // half a fingertip
function bn_asin(v) = 57.2958 * (v + v * v * v / 6 + 0.075 * v * v * v * v * v + 0.0446 * v * v * v * v * v * v * v);      // good up to 0.6; asin() is not in the small language
// a fingertip is round: how far its middle has to stay from something v higher than its lowest point
function bn_tp_side(v) = v <= 0 ? 0 : v >= 6 ? bn_tp : sqrt(bn_tp * bn_tp - (bn_tp - v / 0.6) * (bn_tp - v / 0.6));
// the biggest first, by column k
function bn_down(L, k) = len(L) < 2 ? L : let (p = L[0], R = [for (i = [1 : len(L) - 1]) L[i]]) concat(bn_down([for (q = R) if (q[k] > p[k]) q], k), [p], bn_down([for (q = R) if (q[k] <= p[k]) q], k));
// free places for small things [width, length] in a room where the boxes R are taken: the furthest front, then the furthest right. A place is [x0, y0]; [] when there is none
function bn_box_free(b, R) = len([for (r = R) if (b[0] < r[2] - 0.01 && r[0] < b[2] - 0.01 && b[1] < r[3] - 0.01 && r[1] < b[3] - 0.01) 1]) == 0;
function bn_place(q, R, B) = let (C = [for (x = concat([B[2] - q[0], B[0]], [for (r = R) r[2]], [for (r = R) r[0] - q[0]]), y = concat([B[1]], [for (r = R) r[3]]))
        if (x >= B[0] - 0.01 && x + q[0] <= B[2] + 0.01 && y >= B[1] - 0.01 && y + q[1] <= B[3] + 0.01 && bn_box_free([x, y, x + q[0], y + q[1]], R)) [y * 1000 - x, x, y]], m = len(C) > 0 ? min([for (c = C) c[0]]) : 0)
    len(C) > 0 ? [for (c = C) if (c[0] == m) [c[1], c[2]]][0] : [];
function bn_places(Q, R, B, i = 0) = i >= len(Q) ? [] : let (p = bn_place(Q[i], R, B)) len(p) == 0 ? concat([p], bn_places(Q, R, B, i + 1)) : concat([p], bn_places(Q, concat(R, [[p[0], p[1], p[0] + Q[i][0], p[1] + Q[i][1]]]), B, i + 1));
function bn_missed(L) = len([for (p = L) if (len(p) == 0) 1]);

// a combination wrench by its size: [label, length, open end's width, ring, head thickness, shank width, shank thickness]. From makers' tables, 6 to 32 mm
function bn_wrench(q) = is_list(q) ? q : [str(q), 8.6 * q + 62, 2.1 * q + 2.6, 1.42 * q + 1.2, 0.52 * q + 2.4, 0.8 * q + 1, 0.36 * q + 0.8];
function bn_wrench_x(A, i, flat) = i <= 0 ? 0 : bn_wrench_x(A, i - 1, flat) + (flat ? max(A[i - 1][2] + A[i][3], A[i - 1][3] + A[i][2]) / 2 + 2 : max((A[i - 1][4] + A[i][4]) / 2 + 2, (bn_text_w(A[i - 1][0]) + bn_text_w(A[i][0])) / 2));
function bn_wrenches(P) = let (kind = "wrenches", A = [for (q = bn_get(kind, P, "sizes")) bn_wrench(q)], m = bn_most([for (a = A) a[1]]), g = bn_get(kind, P, "longest"), f = g > 0 ? g / m : 1) [for (a = A) [a[0], a[1] * f, a[2], a[3], a[4], a[5], a[6]]];
function bn_wrench_room(P) = let (A = bn_wrenches(P), n = len(A), flat = bn_get("wrenches", P, "way") == "flat", j = flat ? 2 : 4) [bn_wrench_x(A, n - 1, flat) + (A[0][j] + A[n - 1][j]) / 2 + 3, bn_most([for (a = A) a[1]]) + 3 + bn_get("wrenches", P, "strip")];
// the straight line [at x = 0, slope] that lies on two of the points and nowhere above (v = 1) or below (v = -1) any of them, as close to all of them as it can
function bn_line(X, Y, v) = let (n = len(X), F = n < 2 ? [[0, Y[0], 0]] : [for (i = [0 : n - 2], j = [i + 1 : n - 1]) let (k = (Y[j] - Y[i]) / (X[j] - X[i]), a = Y[i] - k * X[i]) if (min([for (m = [0 : n - 1]) v * (Y[m] - a - k * X[m])]) > -0.01) [bn_sum([for (m = [0 : n - 1]) v * (Y[m] - a - k * X[m])], n), a, k]], b = min([for (f = F) f[0]])) [for (f = F) if (f[0] == b) [f[1], f[2]]][0];
function bn_plan_wrenches(P, B, h) = bn_get("wrenches", P, "way") != "flat" ? bn_plan_wrench_tip(P, B, h) : let (kind = "wrenches", A = bn_wrenches(P), n = len(A), s = bn_get(kind, P, "strip"), pl = bn_get(kind, P, "play"), flat = bn_get(kind, P, "way") == "flat", j = flat ? 2 : 4, W = B[2] - B[0], D = B[3] - B[1], R = bn_wrench_room(P),
        g = max(0, (W - R[0]) / (n + 1)), X = [for (i = [0 : n - 1]) B[0] + 1.5 + g + A[0][j] / 2 + bn_wrench_x(A, i, flat) + i * g], y0 = B[1] + s + (s > 0 ? 1 : 2), 
        big = bn_most([for (k = A) k[flat ? 4 : 2]]), zc = big / 2 + 0.6, zt = bn_up(min(h, zc + (flat ? 2 : 4))), odd = [for (i = [0 : n - 1]) flat && i % 2 == 1],
        // the combs stand under the shanks, behind the heads; they run at a slant because the wrenches get shorter
        front = [for (i = [0 : n - 1]) A[i][odd[i] ? 3 : 2]], back = [for (i = [0 : n - 1]) A[i][odd[i] ? 2 : 3]], fw = [for (i = [0 : n - 1]) (flat ? front[i] : A[i][4]) / 2], bw = [for (i = [0 : n - 1]) (flat ? back[i] : A[i][4]) / 2],
        fa = bn_line([for (i = [0 : n - 1], v = [-1, 1]) X[i] + v * fw[i]], [for (i = [0 : n - 1], v = [-1, 1]) front[i] + 5], -1), fb = bn_line([for (i = [0 : n - 1], v = [-1, 1]) X[i] + v * bw[i]], [for (i = [0 : n - 1], v = [-1, 1]) min(0.8 * A[i][1], A[i][1] - back[i] - 4.5)], 1))
    [zt, [["cell", B, 0, 3, 2, 0]],
        concat([for (f = [fa, fb]) ["comb", B[0], B[2], y0 + f[0] + f[1] * B[0], 6, f[1], zt, [for (i = [0 : n - 1]) flat ? [X[i], A[i][5] + 1.6 + pl, zc - A[i][6] / 2 - 0.5, 0, 0] : [X[i], A[i][6] + 1.2 + pl, zc - A[i][5] / 2 - 0.5, 0, 0]]]],
            s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, zt]] : [], [for (i = [0 : n - 1]) let (y = y0 + A[i][1] + 2.4) if (B[3] - y > 1.5) ["wall", [[X[i] - back[i] / 2 + 1, y], [X[i] + back[i] / 2 - 1, y]], 2, zt]]),
        s > 0 ? [for (i = [0 : n - 1]) let (r = (i == 0 || i == n - 1 ? 2 * min(X[i] - B[0], B[2] - X[i]) + 0.6 : (X[min(n - 1, i + 1)] - X[i - 1]) / 2) - 0.8) [X[i], B[1] + s / 2, zt, r, s - 2, A[i][0], 0, i]] : [],
        // head, shank, ring
        [for (i = [0 : n - 1]) each let (k = A[i], x = X[i], o = odd[i] ? 3 : 2, r = odd[i] ? 2 : 3, q = flat ? 4 : 0, m = flat ? 1 : 0, wo = k[o] / 2, wr = k[r] / 2, th = k[4] / 2, ys = [y0, y0 + k[o], y0 + k[1] - k[r], y0 + k[1]])
            flat ? [["box", [x - wo, ys[0], x + wo, ys[1]], zc - th, k[4], 0], ["box", [x - k[5] / 2, ys[1], x + k[5] / 2, ys[2]], zc - k[6] / 2, k[6], 0], ["box", [x - wr, ys[2], x + wr, ys[3]], zc - th, k[4], 0]]
                 : [["box", [x - th, ys[0], x + th, ys[1]], zc - wo, k[o], 0], ["box", [x - k[6] / 2, ys[1], x + k[6] / 2, ys[2]], zc - k[5] / 2, k[5], 0], ["box", [x - th, ys[2], x + th, ys[3]], zc - wr, k[r], 0]]],
        zc + big / 2, concat(R[0] > W ? [["wide", R[0], W]] : [], R[1] > D ? [["deep", R[1], D]] : [], zc + big / 2 > h ? [["high", zc + big / 2, h]] : [])];

// on edge: the ring ends in front, in steps, each a little further back than its longer neighbour, so that a fingertip has room on every ring. The ring is lower than the open end, so there is
// air under it for nothing: press the ring, and the wrench stands up behind
bn_wr_step = 0.85;                      // the least a ring stands further back for each mm to the right
function bn_ring_x(A, i) = i <= 0 ? 0 : bn_ring_x(A, i - 1) + max(bn_tp, (A[i - 1][4] + A[i][4]) / 2 + 2, (bn_text_w(A[i - 1][0]) + bn_text_w(A[i][0])) / 2);
function bn_plan_wrench_tip(P, B, h) = let (kind = "wrenches", A = bn_down(bn_wrenches(P), 1), n = len(A), s = bn_get(kind, P, "strip") > 0 ? 9.6 : 0, pl = bn_get(kind, P, "play"), W = B[2] - B[0], D = B[3] - B[1],
        big = bn_most([for (k = A) max(k[2], k[3])]), zc = bn_up(big / 2 + 0.6), hb = bn_up(min(h, zc + 4)), edge = max(A[n - 1][4] / 2 + 1.5, 7.8), x0 = max(1.5 + A[0][4] / 2, bn_text_w(A[0][0]) / 2 + 0.5), need = x0 + bn_ring_x(A, n - 1) + edge,
        g = max(0, (W - need) / n), X = [for (i = [0 : n - 1]) B[0] + x0 + g / 2 + bn_ring_x(A, i) + i * g], y0 = B[1] + s + 2.1, 
        deep = bn_most([for (i = [0 : n - 1]) A[i][1] + bn_wr_step * (X[i] - X[0])]) + s + 3.5,
        k = n < 2 ? 0 : bn_clamp(min([for (i = [1 : n - 1]) (B[3] - 1.4 - A[i][1] - y0) / (X[i] - X[0])]), bn_wr_step, 1.15), Y = [for (x = X) y0 + k * (x - X[0])],
        fr = bn_line([for (i = [0 : n - 1], v = [-1, 1]) X[i] + v * A[i][4] / 2], [for (i = [0 : n - 1], v = [-1, 1]) Y[i] + A[i][3] + 3], -1), ra = Y[0] + 0.64 * A[0][1], rb = Y[n - 1] + 0.64 * A[n - 1][1], rk = n < 2 ? 0 : (rb - ra) / (X[n - 1] - X[0]),
        F = [for (x = X) fr[0] + fr[1] * x], zl = [for (k = A) bn_up(max(zc - 2, zc - k[3] / 2 + 5.4))],
        E = [for (i = [0 : n]) i == 0 ? B[0] : i == n ? B[2] : X[i - 1] + A[i - 1][4] / 2 + 1.1 + max(0, (X[i] - X[i - 1] - (A[i][4] + A[i - 1][4]) / 2 - 2) / 2)],
        press = [for (k = A) min(k[4] / 2 - 0.6, 3)], ang = [for (i = [0 : n - 1]) let (a = F[i] - Y[i]) min(10, bn_asin(8.8 / (76 - a)), bn_asin(min(0.5, (zc - A[i][3] / 2 - 1.2) / a)))])
    [hb, [["cell", B, 0, 3, 2, 0]],
        concat([["rail", B[0], B[2], fr[0] + fr[1] * B[0] + 3, 6, fr[1], bn_up(min(hb, zc + 1.6)), [for (i = [0 : n - 1]) [X[i], A[i][6] + 1.1 + pl, zc - A[i][5] / 2 - 0.05, 0, 0]]],
                ["rail", B[0], B[2], ra + rk * (B[0] - X[0]), 6, rk, hb, [for (i = [0 : n - 1]) [X[i], A[i][6] + 1.1 + pl, zc - A[i][5] / 2 - 0.05, 0, 0]]],
                ["steps", [for (i = [0 : n - 1]) [E[i], E[i + 1], Y[i] - 1.7, zl[i]]], B[1], s > 0 ? 8 : 0, 1.6]],
            [for (i = [0 : n - 1]) let (y = Y[i] + A[i][1] + 1.4) if (B[3] - y > 0.8) ["wall", [[X[i] - A[i][4] / 2, (y + B[3] + 0.6) / 2], [X[i] + A[i][4] / 2, (y + B[3] + 0.6) / 2]], B[3] + 0.6 - y, bn_up(min(hb, zc + 2))]]),
        s > 0 ? [for (i = [0 : n - 1]) let (r = 2 * min(X[i] - E[i], E[i + 1] - X[i]) - 0.6) [X[i], Y[i] - 1.7 - 4.6, zl[i], max(r, E[i + 1] - E[i] - 1.6), 7.4, A[i][0], 0, i]] : [],
        [for (i = [0 : n - 1]) each let (q = A[i], x = X[i], wr = q[3] / 2, wo = q[2] / 2, th = q[4] / 2, y = Y[i]) [["box", [x - th, y, x + th, y + q[3]], zc - wr, q[3], 0], ["box", [x - q[6] / 2, y + q[3], x + q[6] / 2, y + q[1] - q[2]], zc - q[5] / 2, q[5], 0], ["box", [x - th, y + q[1] - q[2], x + th, y + q[1]], zc - wo, q[2], 0]]],
        zc + big / 2, concat(need > W ? [["wide", need, W]] : [], deep > D ? [["deep", deep, D]] : [], zc + big / 2 > h ? [["high", zc + big / 2, h]] : []),
        [for (i = [0 : n - 1]) [[X[i], F[i] + 0.5 - abs(fr[1]) * A[i][6] / 2, zc - A[i][5] / 2], [1, 0, 0], ang[i], [X[i] + press[i], Y[i] + (i == n - 1 ? 3.4 : 1.6)]]]];

// ---- kitchen knives: edge down in narrow slots, handles in front
function bn_plan_knives(P, B, h) = let (kind = "knives", n = bn_get(kind, P, "count"), d = bn_get(kind, P, "handle"), L = bn_get(kind, P, "length"), e = bn_get(kind, P, "blade"), q = min(L, bn_get(kind, P, "shortest")), a = bn_get(kind, P, "lean"), s = bn_get(kind, P, "strip"), pl = bn_get(kind, P, "play"),
        W = B[2] - B[0], D = B[3] - B[1], shift = max(e, 28) * sin(a), up = max(0, (d + 1 + pl) / 2 * sin(a) - 0.6), w = (d + 3.6) / cos(a), X = bn_spread([for (i = [1 : n]) w], W - shift), top = up + 2.2 + e * cos(a) + 3 * sin(a), zt = bn_up(min(h, max(20, 0.62 * e * cos(a) + 1.4 + up))), y0 = B[1] + s + (s > 0 ? 1 : 2),
        ends = [y0 + 0.62 * q, y0 + L - 14], m = max(1, ceil((ends[1] - ends[0]) / 70)))
    [zt, [["cell", B, 0, 3, 2, 0]],
        concat([["comb", B[0], B[2], y0 + 34, 7, 0, zt, [for (x = X) [B[0] + x, d + 1 + pl, 1.4 + up, 0, a]]]], [for (k = [0 : m]) ["comb", B[0], B[2], ends[0] + k * (ends[1] - ends[0]) / m, 5, 0, zt, [for (x = X) [B[0] + x, 4.4 + pl, 1.4 + up, 0, a]]]], s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, zt]] : []),
        s > 0 ? [[(B[0] + B[2]) / 2, B[1] + s / 2, zt, W - 6, s - 3, bn_label(P, kind, 0), 0, 0]] : [],
        [for (x = X) each [["tilt", B[0] + x + 0.8 * tan(a), y0, y0 + 0.36 * L, 2.2 + up, d, 28, a, max(0, e - 28)], ["tilt", B[0] + x + 0.8 * tan(a), y0 + 0.36 * L, y0 + L, 2.2 + up, 3, e, a, 0]]],
        top, concat(n * w + shift > W ? [["wide", n * w + shift, W]] : [], L + 3 + s > D ? [["deep", L + 3 + s, D]] : [], top > h ? [["high", top, h]] : [])];

// ---------------------------------------------------------------- hex keys, flat, one inside the other's corner. ISO 2936: [size, long arm, its longer kinds, short arm]
bn_hex = [[1.5, 46.5, 63.5, 91.5, 15.5], [2, 52, 77, 102, 18], [2.5, 58.5, 87.5, 114.5, 20.5], [3, 66, 93, 129, 23], [4, 74, 104, 144, 29], [5, 85, 120, 165, 33], [6, 96, 141, 186, 38], [7, 102, 147, 197, 41], [8, 108, 158, 208, 44], [10, 122, 180, 234, 50], [12, 137, 202, 262, 57]];
function bn_look(T, x, c, i = 1) = x <= T[0][0] ? T[0][c] : i >= len(T) ? T[len(T) - 1][c] * x / T[len(T) - 1][0] : x <= T[i][0] ? T[i - 1][c] + (T[i][c] - T[i - 1][c]) * (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]) : bn_look(T, x, c, i + 1);
function bn_hexkeys(P) = [for (q = bn_get("hexkeys", P, "sizes")) [q, bn_look(bn_hex, q, 1 + bn_get("hexkeys", P, "arm")), bn_look(bn_hex, q, 4), 1.14 * q]];      // size, long, short, corner to corner
// Flat, the bends in a slanted row with a soft trough under them: press a bend, and both arms rise. A fingertip needs this much from one bend to the next, to the right and to the back:
function bn_hex_at(K, i, g) = i <= 0 ? 0 : bn_hex_at(K, i - 1, g) + 8.5 + (K[i - 1][3] > K[i][3] ? K[i - 1][3] : K[i][3]) / 2 + g;
bn_hex_thin = 2.2;                      // up to here a key is too thin and short to be pressed: it holds its short arm up, to be picked like a flower
bn_hex_half = 8.5;                      // half the trough
bn_hex_up = 10.5;                       // so far the short arm stands out
function bn_hex_label(P) = bn_get("hexkeys", P, "strip") > 0 ? 11 : 1.5;
function bn_plan_hexkeys(P, B, h) = bn_get("hexkeys", P, "up") > 0 ? bn_plan_hex_up(P, B, h) : let (kind = "hexkeys", All = bn_down(bn_hexkeys(P), 0), K = [for (q = All) if (q[0] > bn_hex_thin) q], Q = [for (q = All) if (q[0] <= bn_hex_thin) q], n = len(K), m = len(Q), W = B[2] - B[0], D = B[3] - B[1], pl = bn_get(kind, P, "play"), t = bn_hex_label(P),
        cm = bn_most([for (k = All) k[3]]), seat = [for (k = K) max(4.6, 0.62 * k[3])], low = max(4.6, 0.62 * cm), drop = bn_clamp(h - low - 0.5, 2.4, 3), hb = bn_up(n > 0 ? low + drop + 0.5 : 9),
        at = [for (i = [0 : 1 : n - 1]) bn_hex_at(K, i, 0)], c0 = n > 0 ? K[0][3] / 2 + 1.6 : 0, nx = c0 + bn_most([for (i = [0 : 1 : n - 1]) at[i] + K[i][2]]) + t, ny = c0 + bn_most([for (i = [0 : 1 : n - 1]) at[i] - K[i][3] / 2 + K[i][1]]) + 2.4,
        g = n > 1 && m == 0 ? bn_clamp(min((W - nx) / (n - 1), (D - ny) / (n - 1)), 0, 2) : 0, C = [for (i = [0 : 1 : n - 1]) [B[0] + c0 + at[i] + i * g, B[1] + c0 + at[i] + i * g]],
        // what the flat ones take, and the thin ones in what is left
        R = [for (i = [0 : 1 : n - 1]) each [[C[i][0] - K[i][3] / 2 - 2, C[i][1] - 6, C[i][0] + K[i][3] / 2 + 2, C[i][1] + K[i][1] + 2], [C[i][0], C[i][1] - K[i][3] / 2 - 2, C[i][0] + K[i][2] + t + 0.5, C[i][1] + max(K[i][3] / 2 + 2, 4)]]],
        far = n > 0 ? C[n - 1] : [0, 0], Z = bn_places([for (q = Q) [18, q[1] + 10 + (t > 5 ? 0 : -6)]], concat(R, n > 0 ? [[far[0] - 6, far[1] - 6, far[0] + 14, far[1] + 14]] : []), B), V = [for (i = [0 : 1 : m - 1]) if (len(Z[i]) > 0) [Z[i][0] + 9, Z[i][1] + (t > 5 ? 9 : 3) + Q[i][3] / 2, i]],
        dg = [for (q = Q) bn_clamp(q[2] - bn_hex_up, 5, hb - 0.8)],
        hf = [for (q = seat) bn_hex_half + low - q], ang = [for (i = [0 : 1 : n - 1]) bn_asin(min(0.5, 15.5 / (K[i][1] - 13), drop / hf[i]))])
    [hb, concat([for (i = [0 : 1 : n - 1]) ["bend", C[i][0], C[i][1], 1.1 * K[i][3] + 1 + pl, K[i][1] + 1.3 + 0.05 * K[i][3], K[i][2] + 1.3 + 0.05 * K[i][3], hb - seat[i]]],
            n > 0 ? [["trough", concat([C[0] - [6, 6]], C, [far + [3, 3]]), bn_hex_half, hb - low - drop, hb - low, [B[0], B[1], B[2], B[3]]]] : [],
            [for (v = V) let (q = Q[v[2]], z = hb - dg[v[2]]) ["run", v[0], v[1] - q[3] / 2 - 0.5, v[1] - q[3] / 2 + q[1] + 0.6, z + q[3] / 2, q[3] + 0.6 + pl]]),
        [], bn_get(kind, P, "strip") > 0 ? concat([for (i = [0 : 1 : n - 1]) [C[i][0] + K[i][2] + 6.4, C[i][1], hb, 9.6, 5.6, str(K[i][0]), 0, i]], [for (v = V) [v[0], v[1] - 6, hb, 10, 5.6, str(Q[v[2]][0]), 0, n + v[2]]]) : [],
        concat([for (i = [0 : 1 : n - 1]) each let (z = hb - seat[i] + K[i][3] / 2 + 0.05, d = K[i][3]) [["ycyl", C[i][0], C[i][1] - d / 2, C[i][1] - d / 2 + K[i][1], z, d], ["xcyl", C[i][0], C[i][0] - d / 2 + K[i][2], C[i][1], z, d]]],
            [for (v = V) each let (q = Q[v[2]], z = hb - dg[v[2]] + 0.05, d = q[3]) [["ycyl", v[0], v[1] - d / 2, v[1] - d / 2 + q[1], z + d / 2, d], ["cyl", v[0], v[1], z + d / 2, d, q[2] - d / 2, 0]]]),
        hb + max(0.4 * cm, m > 0 ? bn_hex_up : 0), concat(nx > W ? [["wide", nx, W]] : [], ny > D ? [["deep", ny, D]] : [], bn_missed(Z) > 0 ? [["wide", W + 18, W]] : []),
        concat([for (i = [0 : 1 : n - 1]) [[C[i][0] + 0.7071 * hf[i] - 0.3, C[i][1] + 0.7071 * hf[i] - 0.3, hb - seat[i]], [1, -1, 0], ang[i], [C[i][0] + 1, C[i][1] + 1]]], [for (v = V) []])];
// all short arms up, as handles: the long arms side by side, the handles in a slanted row
function bn_plan_hex_up(P, B, h) = let (kind = "hexkeys", K = bn_down(bn_hexkeys(P), 0), n = len(K), W = B[2] - B[0], D = B[3] - B[1], pl = bn_get(kind, P, "play"), t = bn_get(kind, P, "strip") > 0 ? 8.6 : 1.4, stp = 12.5,
        w = [for (i = [0 : n - 1]) i == 0 ? max(K[0][3] / 2 + 2, 5) : max((K[i][3] + K[i - 1][3]) / 2 + 3, 8)], nx = bn_sum(w, n) + 6, g = max(0, (W - nx) / (n + 1)), dy = n < 2 ? 0 : bn_clamp(min([for (i = [1 : n - 1]) (D - t - 1.6 - K[i][1]) / i]), stp, 15), ny = bn_most([for (i = [0 : n - 1]) i * stp + K[i][1]]) + t + 1.6,
        hb = bn_up(max(9.4, 0.8 * K[0][3] + 1)), z = 0.8, C = [for (i = [0 : n - 1]) [B[0] + bn_sum(w, i + 1) + (i + 1) * g, B[1] + t + i * dy + K[i][3] / 2]], top = z + bn_most([for (k = K) k[2]]))
    [hb, [for (i = [0 : n - 1]) let (zi = max(z, min(hb - 5, hb - K[i][2] + bn_hex_up))) ["run", C[i][0], C[i][1] - K[i][3] / 2 - 0.5, C[i][1] - K[i][3] / 2 + K[i][1] + 0.6, zi + K[i][3] / 2, K[i][3] + 0.6 + pl]], [],
        t > 5 ? [for (i = [0 : n - 1]) [C[i][0], C[i][1] - K[i][3] / 2 - 4.3, hb, i == 0 ? 2 * w[0] - 1 : 2 * (w[i] + g) - K[i - 1][3] - 2, 5.6, str(K[i][0]), 0, i]] : [],
        [for (i = [0 : n - 1]) each let (zi = max(z, min(hb - 5, hb - K[i][2] + bn_hex_up)) + 0.05, d = K[i][3]) [["ycyl", C[i][0], C[i][1] - d / 2, C[i][1] - d / 2 + K[i][1], zi + d / 2, d], ["cyl", C[i][0], C[i][1], zi + d / 2, d, K[i][2] - d / 2, 0]]],
        top, concat(nx > W ? [["wide", nx, W]] : [], ny > D ? [["deep", ny, D]] : [], top > h ? [["high", top, h]] : [])];

// ---------------------------------------------------------------- round lanes for drills, pens, brushes. DIN 338: diameter, length
bn_drill = [[1, 34], [1.5, 40], [2, 49], [2.5, 57], [3, 61], [3.5, 70], [4, 75], [4.5, 80], [5, 86], [5.5, 93], [6, 93], [6.5, 101], [7, 109], [7.5, 109], [8, 117], [8.5, 117], [9, 125], [9.5, 125], [10, 133], [10.6, 133], [11, 142], [11.8, 142], [12, 151], [13, 151]];
function bn_grooves(P) = let (kind = "grooves", S = bn_get(kind, P, "sizes")) len(S) > 0 ? [for (d = S) is_list(d) ? d : [str(d), d, bn_look(bn_drill, d, 1)]] : [for (i = [1 : bn_get(kind, P, "count")]) ["", bn_get(kind, P, "d"), bn_get(kind, P, "length")]];
// too thin or too short to be pressed: these lie on two little posts, with room for two fingertips between and beside them
function bn_groove_thin(g) = g[1] < 2.3 || g[2] < 52;
function bn_plan_grooves(P, B, h) = let (kind = "grooves", All = bn_down(bn_grooves(P), 2), G = [for (g = All) if (!bn_groove_thin(g)) g], Q = [for (g = All) if (bn_groove_thin(g)) g], n = len(G), m = len(Q), pl = bn_get(kind, P, "play"), named = len(bn_get(kind, P, "sizes")) > 0, W = B[2] - B[0], D = B[3] - B[1],
        dm = bn_most([for (g = All) g[1]]), L = bn_most([for (g = G) g[2]]), s0 = named || bn_label(P, kind, 0) != "" || n == 0 ? bn_get(kind, P, "strip") : 0, s = s0 > 0 && n > 0 && !named ? s0 + bn_clamp(D - L - 5 - s0, 0, 7) : s0,
        side = max(8, 0.42 * dm), z = floor(bn_clamp(h - max(side, dm), 3.4, 7) / 0.2 + 0.01) * 0.2, drop = z - 0.6, hb = bn_up(min(h, z + side)), fr = 1.8 + max(0, dm - 10) * 0.2, y0 = B[1] + s + fr,
        // the first rail: far enough for a finger in front of it, well before the balance point
        a0 = n > 0 ? bn_clamp(0.25 * G[0][2], 22, 36) : 0, a1 = n > 0 ? bn_clamp(0.25 * G[n - 1][2], 22, 36) : 0, edge = [for (g = G) max(g[1] / 2 + 1.5, bn_tp_side(side + 0.63 * drop - g[1]) + 0.4)],
        w = [for (i = [0 : 1 : n - 1]) i == 0 ? edge[0] : max(bn_tp + 0.1, 8.7 + max(G[i - 1][1], G[i][1]) / 2, (G[i - 1][1] + G[i][1]) / 2 + 2)], nx = n > 0 ? bn_sum(w, n) + edge[n - 1] : 0, sp = n > 0 ? max(0, (W - nx) / (n + 1)) : 0, X = [for (i = [0 : 1 : n - 1]) B[0] + bn_sum(w, i + 1) + (i + 1) * sp],
        k = n < 2 ? 0 : (a1 - a0) / (X[n - 1] - X[0]), aa = [for (x = X) a0 + k * (x - X[0])], r0 = n > 0 ? (named ? 0.66 * G[0][2] : G[0][2] - a0 - 5) : 0, r1 = n > 0 ? (named ? 0.66 * G[n - 1][2] : r0) : 0, rk = n < 2 ? 0 : (r1 - r0) / (X[n - 1] - X[0]),
        N = [for (i = [0 : 1 : n - 1]) [X[i], G[i][1] + 0.6 + pl, z, 1, 0]], ye = [for (g = G) y0 + g[2] + 1.2], gap = n > 0 ? B[3] - bn_most(ye) : 0, lone = n > 0 && !named,
        // the thin ones, in the room that is left behind the short ones
        lb = named && s > 0 ? 7 : 0, Z = bn_places([for (q = Q) [q[1] + 21.6, lb + q[2] + 5]], [for (i = [0 : 1 : n - 1]) [i == 0 ? B[0] : (X[i - 1] + X[i]) / 2 - 2, B[1], i == n - 1 ? B[2] : (X[i] + X[i + 1]) / 2 + 2, ye[i] + 3]], [B[0] + 9, B[1] + (n > 0 ? 0 : 1), B[2] - 9, B[3]]),
        V = [for (i = [0 : 1 : m - 1]) if (len(Z[i]) > 0) [Z[i][0] + (Q[i][1] + 21.6) / 2, Z[i][1] + lb + 2.2, i]], zp = [for (q = Q) max(4.8, 0.5 * q[1] + 0.4)], hp = 11 < hb ? 11 : hb)
    [hb, [["cell", B, 0, 3, 2, 0]],
        concat(n > 0 ? [["rail", B[0], B[2], y0 + a0 + 2.5 + k * (B[0] - X[0]), 5, k, hb, N], ["rail", B[0], B[2], y0 + r0 + 2.5 + rk * (B[0] - X[0]), 5, rk, hb, N]] : [], n > 0 && s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, hb, side - 1.2]] : [],
            lone ? (gap > 1 ? let (t = gap > 12 ? 2 : gap + 0.6) [["wall", [[B[0] - 1, ye[0] + t / 2], [B[2] + 1, ye[0] + t / 2]], t, hb]] : []) : n > 0 ? [["wall", concat([[B[0] - 2, ye[0] + 1]], [for (i = [0 : n - 1], v = [-1, 1]) [X[i] + v * (G[i][1] / 2 + 0.9), ye[i] + 1]], [[B[2] + 2, ye[n - 1] + 1]]), 2, bn_up(min(hb, z + 6.4))]] : [],
            [for (v = V) let (q = Q[v[2]]) ["rest", v[0], v[1], q[2], q[1] + 0.6 + pl, hp - zp[v[2]], hp, max(q[1] + 5, lb > 0 ? 12 : 9), lb]]),
        concat(n > 0 && s > 0 ? (named ? [for (i = [0 : n - 1]) [X[i], B[1] + s / 2, hb, 2 * min(i == 0 ? X[0] - B[0] : (X[i] - X[i - 1]) / 2, i == n - 1 ? B[2] - X[i] : (X[i + 1] - X[i]) / 2) - 1, s - 2.6, G[i][0], 0, i]] : [[(B[0] + B[2]) / 2, B[1] + s / 2, hb, W - 6, s - 3, bn_label(P, kind, 0), 0, 0]]) : [],
            lb > 0 ? [for (v = V) [v[0], v[1] - 4.4, hp, 11, 5.6, Q[v[2]][0], 0, n + v[2]]] : []),
        concat([for (i = [0 : 1 : n - 1]) ["ycyl", X[i], y0, y0 + G[i][2], z + G[i][1] / 2 + 0.05, G[i][1]]], [for (v = V) let (q = Q[v[2]]) ["ycyl", v[0], v[1], v[1] + q[2], hp - zp[v[2]] + q[1] / 2 + 0.05, q[1]]]),
        max(z + (n > 0 ? dm : 0), hp), concat(nx > W ? [["wide", nx, W]] : [], n > 0 && L + 1.2 + fr + s0 > D ? [["deep", L + 1.2 + fr + s0, D]] : [], bn_missed(Z) > 0 ? [["deep", D + 21, D]] : [], z + dm > h ? [["high", z + dm, h]] : []),
        concat([for (i = [0 : 1 : n - 1]) [[X[i], y0 + aa[i] + 0.5, z], [1, 0, 0], bn_asin(drop / (aa[i] + 0.5)), [X[i], y0 + 8.6]]], [for (v = V) []])];

// ---------------------------------------------------------------- drill bits: the shank in front, press it and the other end rises. Too thin or too short for that: across two pads, taken with two fingertips
// diameter, length. Wood: the longest of Metabo, Makita, Bosch; masonry: ISO 5468, short; hexagon shank: the longest of Bosch, Makita, King Tony, with the length of what is not shank
bn_drill_wood = [[3, 61], [4, 75], [5, 87], [6, 97], [7, 109], [8, 117], [9, 125], [10, 133], [12, 151]];
bn_drill_wall = [[4, 75], [4.5, 75], [5, 85], [5.5, 85], [6, 100], [7, 100], [8, 120], [10, 120], [11, 150], [15, 150]];
bn_drill_hex = [[2, 64, 14], [3, 82, 32], [4, 95, 46], [5, 106, 55], [6, 106, 55], [7, 111, 60], [8, 119, 70], [9, 127, 80], [10, 135, 88], [11, 142, 94], [12, 151, 101], [13, 151, 101]];
// [label, diameter, length, shank, length of the shank]
function bn_drill_of(q, v) = is_list(q) ? let (e = len(q) > 3 ? q[3] : q[1]) [q[0], q[1], q[2], e, (v == 5 ? 0.72 : e == q[1] ? 0.42 : 0.4) * q[2]] : v == 1 ? let (l = bn_look(bn_drill_wood, q, 1)) [str(q), q, l, q, 0.42 * l] : v == 2 ? let (l = bn_look(bn_drill_wall, q, 1)) [str(q), q, l, q, 0.42 * l]
    : v == 3 ? let (l = bn_look(bn_drill_hex, q, 1)) [str(q), q, l, 7.2, l - bn_look(bn_drill_hex, q, 2)] : v == 4 ? [str(q), q, q < 6 ? 115 : 165, 10, 58] : v == 5 ? [str(q), q, 152.4, 7.2, 110] : let (l = bn_look(bn_drill, q, 1)) [str(q), q, l, q, 0.42 * l];
// the shortest first; of the same length the thinnest
function bn_drills(P) = let (v = bn_get("drills", P, "what"), A = [for (q = bn_get("drills", P, "sizes")) bn_drill_of(q, v)], m = bn_most([for (a = A) a[2]]), g = bn_get("drills", P, "longest"), f = g > 0 ? max(g / m, 0.75) : 1,
        S = bn_down([for (a = A) [a[0], a[1], a[2] * f, a[3], a[4] * f, a[2] * f * 100 + a[1]]], 5), n = len(S)) [for (i = [1 : n]) S[n - i]];
function bn_drill_thin(g) = max(g[1], g[3]) < 2.3 || g[2] < 48.5;
// from the shank's end to the balance point: the cutting part is 0.63 of a rod, a flat bit's blade 3 thick
function bn_drill_cg(g, flat) = let (a = g[3] * g[3] * g[4], b = flat ? 1.27 * 3 * g[1] * (g[2] - g[4]) : 0.63 * g[1] * g[1] * (g[2] - g[4])) (a * g[4] / 2 + b * (g[2] + g[4]) / 2) / (a + b);
// the sign for "press here": a bar that leans, and a fingertip above its lower end
function bn_drill_bar(x, y, l) = let (c = 0.97 * l / 2, s = 0.24 * l / 2) [[x - c, y - s - 0.8], [x + c, y + s - 0.8], [x + c, y + s + 0.8], [x - c, y - s + 0.8]];
function bn_drill_finger(x, y) = concat([[x + 2.3, y + 6], [x - 2.3, y + 6]], [for (a = [180 : 20 : 360]) [x + 2.3 * cos(a), y + 2.3 + 2.3 * sin(a)]]);
function bn_plan_drills(P, B, h) = let (kind = "drills", what = bn_get(kind, P, "what"), flat = what == 5, All = bn_drills(P), G = [for (g = All) if (!bn_drill_thin(g)) g], Q = [for (g = All) if (bn_drill_thin(g)) g], n = len(G), m = len(Q), pl = bn_get(kind, P, "play"), lt = bn_get(kind, P, "light") > 0, W = B[2] - B[0], D = B[3] - B[1],
        // up to the drawer above, which is the lid: the thick ones lie level with the edge, the thin ones 6 deep
        dm = bn_most([for (g = G) max(g[3], flat ? 0 : (g[1] + g[3]) / 2)]), s = n > 0 ? bn_get(kind, P, "strip") : 0, hb = n == 0 ? min(h, 12.6) : max(bn_up(dm + 3.4), bn_get(kind, P, "lip") > 0 ? 14.6 : h > 99 ? 19.6 : min(h, 26.6)), Z = [for (g = G) max(3.4, floor((hb - max(g[3], flat ? 0 : (g[1] + g[3]) / 2, 6, flat ? 0 : 5.6 + (g[3] - g[1]) / 2)) / 0.2 + 0.01) * 0.2)], F = [for (i = [0 : 1 : n - 1]) min(Z[i] - 0.6, what == 3 ? 5.9 : 6.4, 4.5 + 0.28 * G[i][3])],
        // the gauge: behind each number a square hole for a loose one. Straight walls, so the printer's error is the same at every size: 0.25 more than the drill takes the right one and stops the next half size
        // (bits for stone have a tip that is up to 0.45 thicker than their name: ISO 5468)
        pg = what == 2 || what == 4 ? 0.8 : 0.25, sc = bn_get(kind, P, "finder") > 0 && s > 0 && n > 0 && !flat, u = [for (g = G) sc ? g[1] + pg : 0], ys = B[1] + s, yh = ys + 0.6,
        // from left to right: a fingertip beside every shank, the numbers beside each other, the wide ends apart
        tw = [for (g = G) s > 0 ? bn_text_w(g[0]) : 0], edge = [for (i = [0 : 1 : n - 1]) let (g = G[i]) max(g[3] / 2 + 1.5, g[1] / 2 + 1.5, tw[i] / 2, bn_tp_side(hb - Z[i] - g[3] + 0.63 * F[i]) + (what == 3 ? 0.7 : 0.25), sc ? u[i] / 2 + 1.2 : 0)],
        w = [for (i = [0 : 1 : n - 1]) i == 0 ? edge[0] : max(10.4 + 0.3 * max(G[i - 1][3], G[i][3]), (G[i - 1][1] + G[i][1]) / 2 + (flat ? 3.4 : 2), (tw[i - 1] + tw[i]) / 2, sc ? (u[i - 1] + u[i]) / 2 + 1.2 : 0)], nx = n > 0 ? bn_sum(w, n) + edge[n - 1] : 0, more = max(0, W - nx), sp = min(more / max(1, n - 1), max(1.2, more / (n + 1))), X = [for (i = [0 : 1 : n - 1]) B[0] + bn_sum(w, i + 1) + i * sp + (more - (n - 1) * sp) / 2],
        Y = [for (i = [0 : 1 : n - 1]) sc ? yh + u[i] + 1.2 + bn_clamp(0.18 * G[i][3], 0.9, 1.8) : ys + 1.3 + max(0, dm - 10) * 0.2],
        // the first wave: behind the finger, well before the balance point. The second under the cutting part, or under the flat bits' blades
        A = [for (i = [0 : 1 : n - 1]) let (g = G[i]) Y[i] + max(18.5, min(bn_clamp(0.25 * g[2], sc ? 25 : 22, 36), bn_drill_cg(g, flat) - 3.6))], R = [for (i = [0 : 1 : n - 1]) let (g = G[i]) Y[i] + (flat ? g[2] - 25 : 0.66 * g[2])],
        k = n < 2 ? 0 : (A[n - 1] - A[0]) / (X[n - 1] - X[0]), rk = n < 2 ? 0 : (R[n - 1] - R[0]) / (X[n - 1] - X[0]), aa = [for (x = X) A[0] + k * (x - X[0])], rr = [for (x = X) R[0] + rk * (x - X[0])],
        N1 = [for (i = [0 : 1 : n - 1]) [X[i], G[i][3] + 0.6 + pl, Z[i], 1]], N2 = [for (i = [0 : 1 : n - 1]) let (g = G[i], d = rr[i] - Y[i] < g[4] + 6 ? max(g[1], g[3]) : g[1]) flat ? [X[i], g[1] + 1.4 + pl, Z[i] + g[3] / 2 - 1.8, 0] : [X[i], d + (what == 2 || what == 4 ? 0.8 : 0.6) + pl, Z[i] + (g[3] - d) / 2, 1]],
        // a step behind each, for its length, with room for a maker who makes them a little longer
        ex = [for (i = [0 : 1 : n - 1]) Y[i] + G[i][2]], gap = 0.8, ye = [for (i = [0 : 1 : n - 1]) let (y = ex[i] + gap + 1.6 + 0.01 * i) y > B[3] - 0.4 ? B[3] + 0.8 : y], S = [for (i = [0 : 1 : n - 1]) [i == 0 ? B[0] - 0.4 : (X[i - 1] + G[i - 1][1] / 2 + X[i] - G[i][1] / 2) / 2, i == n - 1 ? B[2] + 0.4 : (X[i] + G[i][1] / 2 + X[i + 1] - G[i + 1][1] / 2) / 2, ye[i], ye[i] > B[3] ? hb - 1 : hb, X[i], Z[i] - 2 - max(0, (G[i][1] - G[i][3]) / 2)]],
        // the thin ones behind the short ones, across two waves with room for two fingers between
        lb = bn_get(kind, P, "strip") > 0 ? 6.4 : 0, qw = [for (q = Q) q[1] + 16.8], qx = bn_sum(qw, m) + 5.6, V = [for (i = [0 : 1 : m - 1]) B[0] + 9 + bn_sum(qw, i) + qw[i] / 2], vx = m > 0 ? V[m - 1] + max(Q[m - 1][1] / 2 + 2, lb > 0 ? min(qw[m - 1] - 3, bn_text_w(Q[m - 1][0])) / 2 + 0.6 : 0) : 0, C = [for (q = S) if (q[0] < vx) q], nc = len(C), qe = nc > 0 && m > 0 ? C[nc - 1][1] + 0.4 : B[0] + qx, y1 = nc > 0 && m > 0 ? C[nc - 1][2] : B[1], qt = hb - 5.6,
        sq = bn_get(kind, P, "finder") > 0 && m > 0 && lb > 0, uq = [for (q = Q) sq ? q[1] + pg : 0], y2 = y1 + lb + (sq ? uq[m - 1] + 1.5 : 0) + 0.6, ql = bn_most([for (q = Q) q[2]]), qs = m > 0 ? min([for (q = Q) q[2]]) : 0, SQ = [for (i = [0 : 1 : m - 1]) [i == 0 ? B[0] - 0.4 : (V[i - 1] + V[i]) / 2, i == m - 1 ? qe - 0.4 : (V[i] + V[i + 1]) / 2, let (y = y2 + Q[i][2] + 2.4) y > B[3] - 0.4 ? B[3] + 0.8 : y, y2 + Q[i][2] + 2.4 > B[3] - 0.4 ? hb - 1 : hb, V[i], qt - 2]], NQ = [for (i = [0 : 1 : m - 1]) [V[i], Q[i][1] + 0.6 + pl, qt, 1]], yq = y2 + ql + 0.8,
        // the name on the floor, where it is free
        t = let (a = bn_label(P, kind, 0)) a != "" ? a : len(bn_get(kind, P, "labels")) == 0 ? ["Metal", "Wood", "Masonry", "Hex shank", "Hammer drill", "Flat bits"][what] : "", E = [for (i = [0 : 1 : n - 1]) if (B[3] - ye[i] > 11 && S[i][1] > (m > 0 ? qe + 1 : 0)) S[i]], f0 = m > 0 ? qe + 1 : B[0] + 1, f1 = len(E) > 0 ? E[len(E) - 1][1] - 1.5 : f0, named = t != "" && f1 - f0 > 18,
        // the sign for "press here": a finger on one end, the other end rises. On the free floor
        sg = named && !lt && f1 - f0 > 46 ? 23 : 0, sx = f0 + 13, sy = B[3] - 7.4,
        // the middles between two holes, and between two shanks
        hx = [for (i = [0 : 1 : n]) i == 0 ? B[0] - 0.6 : i == n ? B[2] + 0.6 : (X[i - 1] + X[i] + (u[i - 1] - u[i]) / 2) / 2], px = [for (i = [0 : 1 : n]) i == 0 ? B[0] - 0.6 : i == n ? B[2] + 0.6 : (X[i - 1] + X[i] + (G[i - 1][3] - G[i][3]) / 2) / 2 + 0.17],
        z0 = [for (i = [0 : 1 : n - 1]) Z[i] - F[i] - 0.4])
    [hb, [["cell", B, 0, 3, 2, 0]],
        concat(n > 0 ? [["wave", B[0], B[2], aa[0] + 0.8 + k * (B[0] - X[0]), 1.6, k, hb, N1], ["wave", B[0], B[2], rr[0] + 0.8 + rk * (B[0] - X[0]), 1.6, rk, hb, N2], ["fence", S, 1.2]] : [], s > 0 && !sc ? [["ledge", B[0] + 0.03, B[2] - 0.03, B[1] + 0.07, 1, s - 0.07, hb, hb - Z[0] + 0.2]] : [],
            sc ? [["gauge", [for (i = [0 : n - 1]) [hx[i], hx[i + 1], X[i], yh, u[i], z0[i], G[i][1] < 3 ? 0 : 0.65 * G[i][1], F[i] - 0.2]], B[1] - 0.6, hb], ["rim", [for (i = [0 : n - 1]) [X[i], yh, u[i]]], hb]] : [],
            named && lt ? [["ground", [f0, B[3] - 11, f1, B[3] + 1]]] : [],
            // where the shank comes down: a seat right across the bin, in the second color, so that it shows between the shanks
            [for (i = [0 : 1 : n - 1]) ["seat", px[i], px[i + 1], sc ? yh + u[i] + 0.6 : B[1] - 0.2, Y[i] + 9, z0[i]]],
            [for (i = [0 : 1 : n - 1]) let (a = (i == 0 ? B[0] : px[i]) + 0.6, b = (i == n - 1 ? B[2] : px[i + 1]) - 0.6, y = (sc ? yh + u[i] + 1.2 : ys) + 0.4) ["mark", [[a, y], [b, y], [b, Y[i] + 8.2], [a, Y[i] + 8.2]], z0[i]]],
            sg > 0 ? [["mark", bn_drill_bar(sx, sy, 18), 0], ["mark", [[sx - 2.2, sy - 3], [sx + 0.4, sy - 3], [sx - 0.9, sy - 1.1]], 0], ["mark", bn_drill_finger(sx - 7.6, sy + 0.4), 0]] : [],
            m > 0 ? concat(lb > 0 ? (nc > 0 ? [for (q = C) ["ledge", q[0] - (q[0] == C[0][0] ? 0.4 : 0), q[2] == y1 ? qe - 0.6 : q[1], q[2] - 0.4, 1, y1 + lb - q[2] + 0.4, hb, hb - qt + 0.2]] : [["ledge", B[0], qe, B[1], 1, lb, hb, hb - qt + 0.2]]) : [], [["wave", B[0], qe - 0.6, y2 + 1.4, 1.6, 0, hb, NQ, 1], ["wave", B[0], qe - 0.6, y2 + 0.8 * qs, 1.6, 0, hb, NQ, 1], ["fence", SQ, 1.2]],
                sq ? [["gauge", [for (i = [0 : m - 1]) [i == 0 ? B[0] - 0.6 : (V[i - 1] + V[i]) / 2, i == m - 1 ? qe - 0.6 : (V[i] + V[i + 1]) / 2, V[i], y1 + lb + 0.3, uq[i], hb - 10, 0, 0]], y1 + lb - 0.8, hb], ["rim", [for (i = [0 : m - 1]) [V[i], y1 + lb + 0.3, uq[i]]], hb]] : []) : [],
            // a picture of each on the floor: covered while it is there (hollow feet: only a piece of it)
            [for (i = [0 : 1 : n - 1]) let (g = G[i], c = 0.42 * max(1.6, g[3]), a = aa[i] + 3 + abs(k) * c, b = min(flat ? Y[i] + g[4] + 1 : rr[i] - 1.4 - abs(rk) * c, lt ? a + 16 : 999)) if (b - a > 6) ["mark", [[X[i] - c, a], [X[i] + c, a], [X[i] + c, b], [X[i] - c, b]], 0, lt ? 1 : 0]],
            [for (i = [0 : 1 : lt ? -1 : n - 1]) let (g = G[i], c = 0.42 * max(1.6, g[1]), a = rr[i] + 4 + abs(rk) * c, b = ex[i] - 1, e = flat ? min(2, c) : c) if (b - a > 4) ["mark", [[X[i] - c, a], [X[i] + c, a], [X[i] + c, b - e], [X[i] + c - e, b], [X[i] - c + e, b], [X[i] - c, b - e]], 0]],
            [for (i = [0 : 1 : flat && !lt ? n - 1 : -1]) let (g = G[i], c = 0.42 * g[1], a = Y[i] + g[4] + 1) ["mark", [[X[i] - c, a], [X[i] + c, a], [X[i] + c, rr[i] - 1], [X[i] - c, rr[i] - 1]], 0]]),
        concat(s > 0 ? [for (i = [0 : n - 1]) [X[i], B[1] + s / 2, hb, 2 * min(i == 0 ? X[0] - B[0] : (X[i] - X[i - 1]) / 2, i == n - 1 ? B[2] - X[i] : (X[i + 1] - X[i]) / 2) - 1, s - 2.6, G[i][0], 0, i]] : [],
            lb > 0 ? [for (i = [0 : 1 : m - 1]) [V[i], y1 + lb / 2, hb, qw[i] - 3, 5.4, Q[i][0], 0, n + i]] : [], named ? [[(f0 + sg + f1) / 2, B[3] - 6, 0, f1 - f0 - sg - 2, 8, t, 0, n + m]] : []),
        concat([for (i = [0 : 1 : n - 1]) each let (g = G[i], c = Z[i] + g[3] / 2 + 0.05, e = Y[i] + g[4]) [["ycyl", X[i], Y[i], e, c, g[3]], flat ? ["box", [X[i] - g[1] / 2, e, X[i] + g[1] / 2, ex[i]], c - 1.5, 3, 0] : ["ycyl", X[i], e, ex[i], c, g[1]]]],
            [for (i = [0 : 1 : m - 1]) each let (q = Q[i], c = qt + q[1] / 2 + 0.05) [["ycyl", V[i], y2, y2 + 0.4 * q[2], c, q[1]], ["ycyl", V[i], y2 + 0.4 * q[2], y2 + q[2], c, q[1]]]]),
        max(bn_most([for (i = [0 : 1 : n - 1]) Z[i] + max(G[i][3], flat ? 0 : (G[i][1] + G[i][3]) / 2)]), hb), concat(nx > W ? [["wide", nx, W]] : [], qx > W ? [["wide", qx, W]] : [], n > 0 && bn_most(ex) + 1.2 > B[3] ? [["deep", bn_most(ex) - B[1] + 1.2, D]] : [], m > 0 && yq > B[3] + 0.2 ? [["deep", yq - B[1], D]] : [], hb > h + 0.05 ? [["high", hb, h]] : []),
        concat([for (i = [0 : 1 : n - 1]) let (r = aa[i] + 0.1 - Y[i]) [[X[i], aa[i] + 0.1, Z[i]], [1, 0, 0], bn_asin(F[i] / r), [X[i], Y[i] + (sc ? 11 : 9)]]], [for (q = Q) []])];

// ---------------------------------------------------------------- holes of different sizes in rows: sockets, bits, drills that stand. [size, the wider end]
bn_sock_14 = [[4, 13], [8, 13], [9, 14], [10, 14.5], [11, 16], [12, 17], [13, 18], [14, 20], [15, 21.5]];
bn_sock_38 = [[6, 18], [12, 18], [13, 20], [14, 22], [15, 24], [17, 24], [19, 26], [21, 28], [22, 32], [24, 33]];
bn_sock_12 = [[10, 24], [16, 24], [18, 26], [19, 26.5], [20, 28], [22, 30.5], [24, 33], [27, 36.5], [30, 40], [32, 42]];
function bn_sizes(P) = let (kind = "sizes", I = bn_get(kind, P, "items"), v = bn_get(kind, P, "drive")) len(I) > 0 ? I : [for (q = bn_get(kind, P, "sizes")) [str(q), bn_look(v < 0.3 ? bn_sock_14 : v < 0.45 ? bn_sock_38 : bn_sock_12, q, 1), v < 0.3 ? 23 : v < 0.45 ? 30 : 38]];
function bn_size_y(k) = k[1] * (len(k) > 3 && k[3] == 6 ? 1.155 : 1);      // front to back: a hexagon has a corner there
function bn_size_w(I, s) = [for (k = I) max(k[1] + 2.6, s > 0 ? 3.4 * len(k[0]) + 1.5 : 0)];
// rows of things of width Q in a room of W: [[first, how many], ...]
function bn_row_n(Q, W, i, x = 0) = i >= len(Q) || x + Q[i] > W ? 0 : 1 + bn_row_n(Q, W, i + 1, x + Q[i]);
function bn_rows(Q, W, i = 0) = i >= len(Q) ? [] : let (n = max(1, bn_row_n(Q, W, i))) concat([[i, n]], bn_rows(Q, W, i + n));
function bn_size_rows(P, W) = let (I = bn_sizes(P), s = bn_get("sizes", P, "strip"), R = bn_rows(bn_size_w(I, s), W)) [for (r = R) [r[0], r[1], bn_most([for (k = [r[0] : r[0] + r[1] - 1]) bn_size_y(I[k])]) + 2 + (s > 0 ? 6 : 0)]];
function bn_plan_sizes(P, B, h) = let (kind = "sizes", I = bn_sizes(P), s = bn_get(kind, P, "strip") > 0 ? 6 : 0, pl = bn_get(kind, P, "play"), W = B[2] - B[0] - 1, D = B[3] - B[1], Q = bn_size_w(I, s), R = bn_size_rows(P, W), m = len(R), need = bn_sum([for (r = R) r[2]], m), g = max(0, (D - need) / (m + 1)), ht = bn_most([for (k = I) k[2]]),
        hb = bn_up(min(h, bn_clamp(0.42 * ht, 9, 18))),
        C = [for (j = [0 : m - 1]) each let (r = R[j], q = [for (k = [r[0] : r[0] + r[1] - 1]) Q[k]], X = bn_spread(q, W), y = B[1] + g * (j + 1) + bn_sum([for (r = R) r[2]], j)) [for (k = [0 : r[1] - 1]) [B[0] + 0.5 + X[k], y + s + (r[2] - s) / 2, y, r[0] + k, q[k]]]])
    [hb, [for (c = C) ["hole", c[0], c[1], I[c[3]][1] + 0.7 + pl, 0, len(I[c[3]]) > 3 ? I[c[3]][3] : 0]], [],
        s > 0 ? [for (c = C) [c[0], c[2] + (c[1] - bn_size_y(I[c[3]]) / 2 - c[2]) / 2, hb, c[4] - 0.8, 4.4, I[c[3]][0], 0, c[3]]] : [],
        [for (c = C) let (k = I[c[3]]) ["cyl", c[0], c[1], 0.1, k[1], k[2], len(k) > 3 ? k[3] : 0]], ht, concat(need > D ? [["deep", need, D]] : [], max(Q) > W ? [["wide", max(Q), W]] : [], ht > h ? [["high", ht, h]] : [])];

// ---------------------------------------------------------------- many of one size: batteries, jars, bits, markers. Standing in holes, or lying in short lanes
function bn_round_way(P, h) = let (w = bn_get("rounds", P, "way")) w == "auto" ? (bn_get("rounds", P, "high") <= h ? "stand" : "lie") : w;
// [across, rows, every other row moved half a step] that hold the most
function bn_round_grid(P, W, D, h) = let (kind = "rounds", d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), p = d + 0.8 + bn_get(kind, P, "gap"), v = bn_get(kind, P, "sides"), lie = bn_round_way(P, h) == "lie")
    lie ? [floor((W - 0.4) / (d + 1.4)), floor((D + 1) / (H + 3)), 0]
    : let (nx = floor((W + 0.2) / p), ny = floor((D + 0.2) / p), my = 1 + floor((D + 0.2 - p) / (p * 0.8661)), half = nx * p + p / 2 <= W + 0.2, c = half ? nx * my : nx * my - floor(my / 2)) v != 4 && nx > 1 && my > ny && c > nx * ny ? [nx, my, half ? 2 : 1] : [nx, ny, 0];
function bn_round_n(g) = g[2] == 1 ? g[0] * g[1] - floor(g[1] / 2) : g[0] * g[1];
function bn_plan_rounds(P, B, h) = let (kind = "rounds", d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), v = bn_get(kind, P, "sides"), s0 = bn_get(kind, P, "strip"), g0 = bn_round_grid(P, B[2] - B[0], B[3] - B[1] - s0, h), s = s0 > 0 && g0[1] > 0 ? bn_clamp(B[3] - B[1] - g0[1] * (bn_round_way(P, h) == "lie" ? H + 3 : g0[2] > 0 ? (d + 0.8 + bn_get(kind, P, "gap")) * (0.8661 + 0.134 / g0[1]) : d + 0.8 + bn_get(kind, P, "gap")) - 0.4, s0, 11) : s0, pl = bn_get(kind, P, "play"), lie = bn_round_way(P, h) == "lie", want = bn_get(kind, P, "count"), W = B[2] - B[0], D = B[3] - B[1] - s, y0 = B[1] + s, g = bn_round_grid(P, W, D, h), n = max(1, g[0]), m = max(1, g[1]), hold = bn_get(kind, P, "hold"),
        hb = bn_up(min(h, lie ? max(5, 0.38 * d + 1) : hold > 0 ? hold : bn_clamp(0.36 * H, 8, 28))), p = d + 0.8 + bn_get(kind, P, "gap"), pm = 1.35 * p,
        px = lie ? W / n : min(pm, (W - p) / max(1, n - 1 + (g[2] == 2 ? 0.5 : 0))), py = lie ? D / m : m > 1 ? min(pm, (D - p) / (m - 1)) : 0, wx = (n - 1 + (g[2] == 2 ? 0.5 : 0)) * px, wy = (m - 1) * py,
        C = [for (j = [0 : m - 1], i = [0 : n - 1 - (g[2] == 1 && j % 2 == 1 ? 1 : 0)]) [(B[0] + B[2]) / 2 + (lie ? (i - (n - 1) / 2) * px : -wx / 2 + i * px + (g[2] > 0 && j % 2 == 1 ? px / 2 : 0)), y0 + D / 2 + (j - (m - 1) / 2) * py]], za = d / 2 + 0.6, L = H + 1.2)
    [hb, lie ? concat([for (c = C) ["groove", c[0], c[1] - L / 2, c[1] + L / 2, za, d + 0.6 + pl]], [for (j = [0 : 1 : d < 18 ? m - 1 : -1]) let (y = y0 + D / 2 + (j - (m - 1) / 2) * py, r = min(11, 0.27 * H)) ["band", [[C[0][0] - d / 2, y - r], [C[n - 1][0] + d / 2, y - r], [C[n - 1][0] + d / 2, y + r], [C[0][0] - d / 2, y + r]], 0.4, 3]])
            : [for (c = C) ["hole", c[0], c[1], d + 0.8 + pl, 0, v]], [],
        s > 0 ? [[(B[0] + B[2]) / 2, B[1] + s / 2 + 0.6, hb, W - 5, s - 3.5, bn_label(P, kind, 0), 0, 0]] : [],
        [for (c = C) lie ? ["ycyl", c[0], c[1] - H / 2, c[1] + H / 2, za, d] : ["cyl", c[0], c[1], 0.1, d, H, v]], lie ? d + 0.6 : H,
        concat(g[0] < 1 ? [["wide", p, W]] : [], g[1] < 1 ? [["deep", (lie ? H + 3 : p) + s, D + s]] : [], want > bn_round_n(g) ? [["count", want, bn_round_n(g)]] : [], (lie ? d : H) > h ? [["high", H, h]] : [])];

// ---------------------------------------------------------------- flat things standing: cards, memory cards, coin cells, tea bags, cables
function bn_up_hb(P, h) = let (H = bn_get("upright", P, "high"), v = bn_get("upright", P, "hold")) bn_up(min(h, v > 0 ? v : bn_clamp(0.42 * H, 9, 42)));
// packs (6 mm and thicker) get compartments as wide as the bin, the label ledge hangs over the first; thin things get slots of their size in a block
// [across, rows, step from row to row, wall, where the first one's foot may stand]
function bn_up_grid(P, W, D, h) = let (kind = "upright", w = bn_get(kind, P, "wide") + 1.4, t = bn_get(kind, P, "thick"), a = bn_get(kind, P, "lean"), s = bn_get(kind, P, "strip"), hb = bn_up_hb(P, h), wall = max(bn_div(hb), t < 6 ? 2.4 : 0), p = (t + max(0.8, 0.05 * t)) / cos(a) + wall, y = t < 6 ? s : max(0, s - (hb - 1.2) * tan(a) + (s > 0 ? 0.5 : 0)))
    [floor((W + wall) / (w + wall)), floor((D - y + wall - hb * tan(a)) / p), p, wall, y];
function bn_plan_upright(P, B, h) = let (kind = "upright", w = bn_get(kind, P, "wide"), H = bn_get(kind, P, "high"), t = bn_get(kind, P, "thick"), a = bn_get(kind, P, "lean"), s = bn_get(kind, P, "strip"), pl = bn_get(kind, P, "play"), want = bn_get(kind, P, "count"), pack = t >= 6, W = B[2] - B[0], hb = bn_up_hb(P, h), g = bn_up_grid(P, W, B[3] - B[1], h), y0 = B[1] + g[4], D = B[3] - y0,
        n = want > 0 ? bn_clamp(ceil(want / max(1, g[1])), 1, max(1, g[0])) : max(1, g[0]), can = max(1, g[1]), m = want > 0 ? bn_clamp(ceil(want / n), 1, can) : can,
        // packs share the room left over; thin things keep their slots and stand a little further apart
        dy = (D - hb * tan(a) + g[3]) / m, ty = pack ? dy - g[3] : g[2] - g[3], sx = (W + g[3]) / n, wx = pack ? sx - g[3] : min(sx - g[3], w + 1.4 + pl), top = H * cos(a) + (pack ? 0 : t * sin(a)),
        C = [for (j = [0 : m - 1], i = [0 : n - 1]) let (x = B[0] + (i + 0.5) * sx - g[3] / 2, y = y0 + j * dy + (pack ? 0 : (dy - g[3] - ty) / 2)) [x - wx / 2, y, x + wx / 2, y + ty]], r = bn_clamp(0.26 * w, 7, 24))
    [hb, concat([for (c = C) ["slot", c, 0, min(1.5, ty / 3), a]], pack && g[4] > 0 ? [for (i = [0 : n - 1]) ["cell", [C[i][0], B[1], C[i][2], y0 + 4], 0, 1.5, 0, 0]] : [],
            m > 1 ? [for (i = [0 : n - 1]) let (x = (C[i][0] + C[i][2]) / 2, l = C[len(C) - 1]) ["dip", "y", C[0][3] - 0.3, l[1] + (hb - 0) * tan(a) + 0.3, x, r, 0.42 * hb]] : []),
        pack && s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, hb]] : [],
        s > 0 ? [[(B[0] + B[2]) / 2, B[1] + s / 2, hb, W - 5, s - 3, bn_label(P, kind, 0), 0, 0]] : [],
        [for (c = C) ["box", [(c[0] + c[2] - w) / 2, c[1] + 0.3, (c[0] + c[2] + w) / 2, c[1] + 0.3 + t / cos(a)], 0.1, H * cos(a), a]], top,
        concat(g[0] < 1 ? [["wide", w + 1.4, W]] : [], g[1] < 1 ? [["deep", g[2] + hb * tan(a) + g[4], B[3] - B[1]]] : [], want > g[0] * g[1] ? [["count", want, g[0] * g[1]]] : [], top > h ? [["high", top, h]] : [])];

// ---------------------------------------------------------------- rolls on their edge
function bn_roll_grid(P, W, D) = let (t = bn_wall + 0.4) [floor((W + t) / (bn_get("rolls", P, "wide") + 1.5 + t)), floor((D + 0.5) / (bn_get("rolls", P, "d") + 1.5))];
function bn_plan_rolls(P, B, h) = let (kind = "rolls", d = bn_get(kind, P, "d"), w = bn_get(kind, P, "wide"), want = bn_get(kind, P, "count"), s0 = bn_get(kind, P, "strip"), s = s0 > 0 ? bn_clamp(B[3] - B[1] - max(1, bn_roll_grid(P, B[2] - B[0], B[3] - B[1] - s0)[1]) * (d + 1.5), s0, 11) : 0, t = bn_wall + 0.4, W = B[2] - B[0], D = B[3] - B[1] - s, g = bn_roll_grid(P, W, D), can = max(1, g[0]), m = want > 0 ? max(1, min(max(1, g[1]), ceil(want / can))) : max(1, g[1]), n = want > 0 ? max(1, min(can, ceil(want / m))) : can,
        hb = bn_up(min(h, bn_clamp(0.36 * d, 9, 40))), sx = (W + t) / n, za = d / 2 + 0.7)
    [hb, [for (j = [0 : m - 1], i = [0 : n - 1]) ["roll", B[0] + i * sx, B[0] + (i + 1) * sx - t, B[1] + s + (j + 0.5) * D / m, za, d + 1.4]], [],
        s > 0 ? [[(B[0] + B[2]) / 2, B[1] + s / 2 + 0.3, hb, W - 5, s - 3, bn_label(P, kind, 0), 0, 0]] : [],
        [for (j = [0 : m - 1], i = [0 : n - 1]) let (x = B[0] + (i + 0.5) * sx - t / 2, y = B[1] + s + (j + 0.5) * D / m) ["xcyl", x - w / 2, x + w / 2, y, za, d]], d + 0.7,
        concat(g[0] < 1 ? [["wide", w + 1.5, W]] : [], g[1] < 1 ? [["deep", d + 1.5 + s, D + s]] : [], want > g[0] * g[1] ? [["count", want, g[0] * g[1]]] : [], d + 0.7 > h ? [["high", d + 0.7, h]] : [])];

// ---------------------------------------------------------------- pockets in simple shapes, placed in rows by themselves or by hand
function bn_sh(q) = q[0] == "at" ? q[4] : q;
function bn_sh_size(q) = let (s = bn_sh(q)) s[0] == "rect" ? [s[1], s[2], s[3]] : s[0] == "round" ? [s[1], s[1], s[2]] : [bn_most([for (p = s[1]) p[1]]), s[1][len(s[1]) - 1][0], s[2]];
function bn_sh_text(q) = let (s = bn_sh(q), i = s[0] == "rect" ? 4 : 3) len(s) > i ? s[i] : "";
function bn_turn(p, a) = [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
function bn_sh_points(q, c, a, o) = let (s = bn_sh(q), z = bn_sh_size(q)) [for (p = s[0] == "round" ? [for (i = [0 : 47]) (z[0] / 2 + o) * [cos(i * 7.5), sin(i * 7.5)]]
    : s[0] == "rect" ? let (x = z[0] / 2 + o, y = z[1] / 2 + o, r = min(1.5, x / 2, y / 2)) [for (k = [[x - r, y - r, 0], [r - x, y - r, 90], [r - x, r - y, 180], [x - r, r - y, 270]], b = [0, 22.5, 45, 67.5, 90]) [k[0] + r * cos(k[2] + b), k[1] + r * sin(k[2] + b)]]
    : let (m = len(s[1])) concat([for (i = [0 : m - 1]) [s[1][i][1] / 2 + o, s[1][i][0] - z[1] / 2 + (i == 0 ? -o : i == m - 1 ? o : 0)]], [for (i = [m - 1 : -1 : 0]) [-s[1][i][1] / 2 - o, s[1][i][0] - z[1] / 2 + (i == 0 ? -o : i == m - 1 ? o : 0)]])) c + bn_turn(p, a)];
bn_sh_gap = 3;
function bn_trace_rows(P, W) = let (S = bn_get("trace", P, "shapes"), f = bn_get("trace", P, "fingers") > 0 ? 7 : 0, t = bn_get("trace", P, "strip") > 0 ? 6 : 0, Z = [for (q = S) if (q[0] != "at") q], Q = [for (q = Z) let (z = bn_sh_size(q)) z[0] + bn_sh_gap + (z[0] <= z[1] ? 2 * f : 0)], R = bn_rows(Q, W - bn_sh_gap))
    [for (r = R) let (K = [for (k = [r[0] : r[0] + r[1] - 1]) Z[k]]) [r[0], r[1], bn_most([for (q = K) let (z = bn_sh_size(q)) z[1] + bn_sh_gap + (z[0] <= z[1] ? 0 : 2 * f)]) + (bn_most([for (q = K) len(bn_sh_text(q))]) > 0 ? t : 0), [for (k = [r[0] : r[0] + r[1] - 1]) Q[k]]]];
function bn_plan_trace(P, B, h) = let (kind = "trace", S = bn_get(kind, P, "shapes"), own = [for (q = S) if (q[0] == "at") q], Z = [for (q = S) if (q[0] != "at") q], f = bn_get(kind, P, "fingers") > 0 ? 7 : 0, o = 0.4 + bn_get(kind, P, "play") / 2, W = B[2] - B[0], D = B[3] - B[1], R = bn_trace_rows(P, W), m = len(R), need = bn_sum([for (r = R) r[2]], m) + bn_sh_gap, g = m > 0 ? max(0, (D - need) / (m + 1)) : 0,
        hb = bn_up(max(4, min(h, bn_most([for (q = S) bn_sh_size(q)[2]])))),
        A = concat([for (j = [0 : 1 : m - 1]) each let (r = R[j], X = bn_spread(r[3], W), y = B[1] + bn_sh_gap / 2 + g * (j + 1) + bn_sum([for (r = R) r[2]], j)) [for (k = [0 : r[1] - 1]) let (q = Z[r[0] + k], t = bn_sh_text(q) != "" && bn_get(kind, P, "strip") > 0 ? 6 : 0) [q, [B[0] + X[k], y + t + (r[2] - t) / 2], 0, y + g / 2]]], [for (q = own) [q, [B[0] + q[1], B[1] + q[2]], q[3], 0]]))
    [hb, concat([for (a = A) ["poly", bn_sh_points(a[0], a[1], a[2], o), max(0, hb - bn_sh_size(a[0])[2])]],
            f > 0 ? [for (a = A) let (z = bn_sh_size(a[0]), long = z[0] <= z[1], x = long ? z[0] / 2 + f - 1 : min(11, 0.3 * z[0]), y = long ? min(11, 0.3 * z[1]) : z[1] / 2 + f - 1) ["band", [for (p = [[-x, -y], [x, -y], [x, y], [-x, y]]) a[1] + bn_turn(p, a[2])], max(0.4, hb - z[2] - 0.2), 3]] : []), [],
        bn_get(kind, P, "strip") > 0 ? [for (i = [0 : len(A) - 1]) let (a = A[i], z = bn_sh_size(a[0]), t = bn_sh_text(a[0])) if (t != "") [a[1][0], a[1][1] - z[1] / 2 - (z[0] <= z[1] ? 0 : f) - 3.4, hb, z[0] + 8, 5, t, 0, i]] : [],
        [for (a = A) let (z = bn_sh_size(a[0])) if (bn_sh(a[0])[0] != "profile" && a[2] == 0) bn_sh(a[0])[0] == "round" ? ["cyl", a[1][0], a[1][1], hb - z[2] + 0.1, z[0], z[2], 0] : ["box", [a[1][0] - z[0] / 2, a[1][1] - z[1] / 2, a[1][0] + z[0] / 2, a[1][1] + z[1] / 2], hb - z[2] + 0.1, z[2], 0]], hb,
        concat(need > D ? [["deep", need, D]] : [], bn_most([for (r = R) bn_sum(r[3], r[1]) + bn_sh_gap]) > W ? [["wide", bn_most([for (r = R) bn_sum(r[3], r[1]) + bn_sh_gap]), W]] : [])];

// ---------------------------------------------------------------- all kinds
bn_lip_in = 3.3;                        // under a stacking edge things and words stay this far inside the squares, so that they lift out past it and can be read from above
function bn_plan(kind, P, B0, h) = let (e = bn_lip_in, B = bn_get(kind, P, "lip") > 0 && kind != "plain" && kind != "parts" ? [max(B0[0], e), max(B0[1], e), min(B0[2], ceil(B0[2] / bn_gu) * bn_gu - e), min(B0[3], ceil(B0[3] / bn_gu) * bn_gu - e)] : B0) kind == "plain" || kind == "parts" ? bn_plan_cells(kind, P, B, h) : kind == "lanes" ? bn_plan_lanes(P, B, h) : kind == "tools" ? bn_plan_tools(P, B, h) : kind == "wrenches" ? bn_plan_wrenches(P, B, h) : kind == "knives" ? bn_plan_knives(P, B, h)
    : kind == "hexkeys" ? bn_plan_hexkeys(P, B, h) : kind == "drills" || kind == "grooves" && len(bn_get(kind, P, "sizes")) > 0 ? bn_plan_drills(P, B, h) : kind == "grooves" ? bn_plan_grooves(P, B, h) : kind == "sizes" ? bn_plan_sizes(P, B, h) : kind == "rounds" ? bn_plan_rounds(P, B, h) : kind == "upright" ? bn_plan_upright(P, B, h) : kind == "rolls" ? bn_plan_rolls(P, B, h) : bn_plan_trace(P, B, h);
// the room inside a bin of w x d squares. fixed: 0, or [left, front, right, back]: 0 where the next bin is, else how far the room ends from the edge of the squares at the drawer's side
bn_gu = 42; bn_half = 0.25;             // a square; from a bin to the edge of its squares
bn_edge = 1.5;                          // ... in an ordinary drawer
function bn_room(w, d, fixed = 0) = let (a = bn_half + bn_wall, q = is_list(fixed) ? [for (f = fixed) f > 0 ? f : bn_wall / 2] : [a, a, a, a]) [q[0], q[1], w * bn_gu - q[2], d * bn_gu - q[3]];
// the fewest squares that everything fits on: [width, depth]; at most mw x md. [0, 0]: it does not fit. `h`: the height there is
function bn_ok(kind, P, w, d, h) = len([for (q = bn_plan(kind, P, bn_room(w, d, [bn_edge, bn_edge, bn_edge, bn_edge]), h)[6]) if (q[0] != "high") 1]) == 0;
function bn_least(kind, P, h, mw = 8, md = 8) = let (F = [for (a = [1 : mw], b = [1 : md]) if (bn_ok(kind, P, a, b, h)) [a * b * 100 + 40 * abs(a - b) + (a > b ? 5 : 0), a, b]], m = len(F) > 0 ? min([for (f = F) f[0]]) : 0) len(F) > 0 ? [for (f = F) if (f[0] == m) [f[1], f[2]]][0] : [0, 0];
// the height a bin gets when none is asked for, over its floor
// a bin of u units under the drawer above may be 4.4 higher when no other bin stands on it
function bn_unit_h(kind, u, lip) = u * 7 - bn_floor + (kind == "drills" && !lip ? 4.4 : 0);
function bn_kind_h(kind) = kind == "plain" ? 28 - bn_floor : kind == "parts" ? 21 - bn_floor : 200;
// the drawers' click-in labels on a bin's ledge: which kinds have room for one, and how deep their ledge gets
bn_click = concat(["plain", "tools", "knives"]);       // only where there is nothing in the way behind the ledge
bn_click_s = 13.6;                      // depth of the ledge for it
function bn_has(L, v, i = 0) = i < len(L) && (L[i] == v || bn_has(L, v, i + 1));
function bn_clicks(kind, style, lip) = style == "click" && !lip && bn_has(bn_click, kind);
function bn_answers(kind, P, style, lip) = concat(lip ? [["lip", 1]] : [], bn_clicks(kind, style, lip) && bn_get(kind, P, "strip") > 0 ? [["strip", bn_click_s]] : [], P);
// where they sit (lib/bins.scad, "the drawers' click-in labels"): two widths, as on wide and on narrow drawers
function bn_label_w(x) = x >= 77 ? 72 : x >= 38 ? 33.7 : 0;
// [middle, the label's lower edge, width, text]
function bn_spots(kind, L, w, d) = kind == "plain" ? [for (t = L[3]) let (a = bn_label_w(t[3] + 3)) if (a > 0 && t[1] > d * bn_gu - 20) [t[0], d * bn_gu - bn_half - 12.2, a, t[5]]]
    : let (own = [for (t = L[3]) if (t[5] != "") t[5]]) len(L[3]) == 0 ? [] : [[w * bn_gu / 2, bn_half + 2.2, bn_label_w(w * bn_gu - 3.4), len(own) == 1 ? own[0] : ""]];
