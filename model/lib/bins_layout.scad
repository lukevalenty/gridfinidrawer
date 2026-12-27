// Bins: where everything in a bin goes. Only functions, no geometry (that is lib/bins.scad). Written for this project; sizes of things: docs/bin-sizes.md.
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
// configurator/bins_layout.js is made from this file by configurator/scad2js.mjs, so that the page and scripts know sizes without OpenSCAD. That small translator knows: functions, let, ? :,
// lists with for / if / each, ranges, + - * / %, comparisons, && || !, [i], and the built-in functions used here. No modules, no text(), no search().
//
//   kind      one of bn_kinds
//   P         what the person answered: [["count", 6], ["length", 190], ...]. What is missing comes from bn_defaults(kind)
//   B         the room inside: [x0, y0, x1, y1], mm from the front left corner of the bin's squares; h: from the floor to the highest the bin may be
//   a plan    [height of the block, cuts, adds, texts, things, top of the things, warnings]; all z from the floor (0), where things stand
//   cuts      ["cell", box, z, corner, fillet, front]   a compartment; front: radius of the curve things slide up on
//             ["hole", x, y, d, z, sides]               sides: 0 round, 4 square, 6 hexagon (d: flat to flat)
//             ["slot", box, z, corner, lean]            leaning back by so many degrees
//             ["groove", x, y0, y1, z of the axis, d]   a round lane from front to back
//             ["ell", x, y, d, long, short, z]          a hex key: long arm to the back, short arm to the right
//             ["band", [4 points], z, fillet]           a trough to reach under things
//             ["roll", x0, x1, y, z of the axis, d]     a cradle, axis from left to right
//             ["poly", points, z]
//             ["dip", "x" or "y", from, to, middle, half, low z]    a soft dip in all walls it runs through ("x": it runs along x)
//             ["cup", x, y, d, z, sides, mouth]         a hole with a wide mouth: `mouth` mm at 45 degrees
//             ["pegs", box, 1: walls stay around it | 0, [[x, y, side, width of what stands there], ...]]      everything over the floor goes, but for square posts; a ring round each shows the size
//             ["cradle", box, [middle and thickness of each wall that runs across it, ...], [x, ...], width of a rest, its lowest z, 0 round | 1 flat]      a compartment with soft waves for round things to lie in
//             ["lap", box, wider on the left, wider on the right, up to z, lean, mouth]      a leaning slot whose sides get wider to the top, so that a pack slides to its middle
//             ["seat", ... as "lap"]                    ... and its floor is at a right angle to the lean: what stands in it sits as in a chair
//             ["quarter", X, cut or add]                a quarter turn to the right: what was at x, y is at y, X - x
//             ["prof", x0, x1, points [y, z]]           what is behind a leaning wall
//   adds      ["comb", x0, x1, y, thickness, slope, top, notches]   notches: [[x, width, bottom, 0 slot | 1 round, lean]]; slope: mm to the back per mm to the right
//             ["rest", x0, x1, y, thickness, lean, top]     a narrow back rest from the floor up, higher than the block; y: its front at the floor
//             ["ledge", x0, x1, y, 1 from the front wall | -1 from the back wall, depth, top]
//   texts     [x, y, z, room x, room y, text, turn, which]          which: number of the label it belongs to
//   things    ["box", box, z, height, lean] (with a 1 behind the lean: turned about its lower back edge, not only pushed over) ["cyl", x, y, z, d, height, sides] ["ycyl", x, y0, y1, z of the axis, d] ["xcyl", x0, x1, y, z, d]
//             ["tilt", x, y0, y1, z, width, height, leaning to the right, how far up from there]
//   tips      (only in some plans, after the warnings) for each thing that comes up when its front end is pressed: [x, y, z of the edge it turns on, degrees, x and y of the finger]
//   warnings  ["wide" | "deep" | "high" | "count", what it needs, what there is]
bn_kinds = concat(["plain", "parts", "lanes", "tools", "wrenches", "knives", "hexkeys", "grooves", "sizes", "rounds", "upright", "rolls", "trace"]);      // only ever add at the end
function bn_defaults(kind) =
    kind == "plain" ? [["nx", 1], ["ny", 1], ["xs", []], ["ys", []], ["join", []], ["curve", 14]] :
    kind == "parts" ? [["nx", 2], ["ny", 2], ["round", 14]] :
    // [name, how many, length, width, height of the first, more for each one on top]
    kind == "lanes" ? [["items", [["Knives", 6, 230, 22, 10, 4], ["Forks", 6, 205, 28, 18, 5], ["Spoons", 6, 205, 45, 22, 5]]], ["dip", 1]] :
    kind == "tools" ? [["count", 5], ["handle", 34], ["length", 220], ["shortest", 180], ["shaft", 10], ["way", "round"], ["high", 52], ["light", 1]] :
    // a number: a combination wrench of that size; or [label, length, head width, other end's width, head thickness, shank width, shank thickness]
    kind == "wrenches" ? [["sizes", [19, 17, 15, 14, 13, 12, 11, 10, 9, 8]], ["way", "edge"], ["longest", 0], ["light", 1]] :
    kind == "knives" ? [["count", 5], ["handle", 21], ["length", 310], ["blade", 50], ["shortest", 190], ["lean", 0], ["light", 1]] :
    kind == "hexkeys" ? [["sizes", [8, 6, 5, 4, 3, 2.5, 2, 1.5]], ["arm", 0]] :
    // sizes: drills of these diameters; or, if it is empty, `count` things of the same size
    kind == "grooves" ? [["sizes", []], ["count", 8], ["d", 12], ["length", 150], ["unit", ""]] :
    // [label, diameter, height]
    kind == "sizes" ? [["drive", 0.25], ["sizes", [4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13]], ["items", []], ["post", 0], ["deep", 0]] :
    kind == "rounds" ? [["d", 14.5], ["high", 50.5], ["count", 0], ["sides", 0], ["way", "stand"], ["hold", 0], ["gap", 1.4], ["strip", 7.6], ["room", 0], ["each", 0]] :
    kind == "upright" ? [["wide", 64], ["high", 89], ["thick", 18], ["count", 4], ["lean", 10], ["hold", 0], ["strip", 7.6], ["way", "stand"], ["most", 0]] :
    kind == "rolls" ? [["d", 53], ["wide", 19], ["count", 3], ["strip", 7.6]] :
    // ["rect", a, b, deep] ["round", d, deep] ["profile", [[from the end, width], ...], deep], each with a label after that if wanted; ["at", x, y, turn, shape] to place one yourself
    [["shapes", [["rect", 60, 40, 12], ["round", 30, 10]]], ["fingers", 1]];
bn_common = [["strip", 11], ["labels", []], ["play", 0], ["light", 0], ["lip", 0], ["front", ""]];       // strip: depth of the label ledge, 0: none; play: added to every clearance; light: 1: hollow feet, open from above (bins of bn_can_light with a foot): less plastic, but no flat floor
bn_can_light = concat(["plain", "lanes", "tools", "wrenches", "knives"]);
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

// a combination wrench by its size: [label, length, open end's width, ring, head thickness, shank width, shank thickness]. From makers' tables, 6 to 32 mm
function bn_wrench(q) = is_list(q) ? q : [str(q), 8.6 * q + 62, 2.1 * q + 2.6, 1.42 * q + 1.2, 0.52 * q + 2.4, 0.8 * q + 1, 0.36 * q + 0.8];
function bn_wrench_x(A, i, flat) = i <= 0 ? 0 : bn_wrench_x(A, i - 1, flat) + (flat ? max(A[i - 1][2] + A[i][3], A[i - 1][3] + A[i][2]) / 2 + 2 : max((A[i - 1][4] + A[i][4]) / 2 + 2, (bn_text_w(A[i - 1][0]) + bn_text_w(A[i][0])) / 2));
function bn_wrenches(P) = let (kind = "wrenches", A = [for (q = bn_get(kind, P, "sizes")) bn_wrench(q)], m = bn_most([for (a = A) a[1]]), g = bn_get(kind, P, "longest"), f = g > 0 ? g / m : 1) [for (a = A) [a[0], a[1] * f, a[2], a[3], a[4], a[5], a[6]]];
function bn_wrench_room(P) = let (A = bn_wrenches(P), n = len(A), flat = bn_get("wrenches", P, "way") == "flat", j = flat ? 2 : 4) [bn_wrench_x(A, n - 1, flat) + (A[0][j] + A[n - 1][j]) / 2 + 3, bn_most([for (a = A) a[1]]) + 3 + bn_get("wrenches", P, "strip")];
// the straight line [at x = 0, slope] that lies on two of the points and nowhere above (v = 1) or below (v = -1) any of them, as close to all of them as it can
function bn_line(X, Y, v) = let (n = len(X), F = n < 2 ? [[0, Y[0], 0]] : [for (i = [0 : n - 2], j = [i + 1 : n - 1]) let (k = (Y[j] - Y[i]) / (X[j] - X[i]), a = Y[i] - k * X[i]) if (min([for (m = [0 : n - 1]) v * (Y[m] - a - k * X[m])]) > -0.01) [bn_sum([for (m = [0 : n - 1]) v * (Y[m] - a - k * X[m])], n), a, k]], b = min([for (f = F) f[0]])) [for (f = F) if (f[0] == b) [f[1], f[2]]][0];
function bn_plan_wrenches(P, B, h) = let (kind = "wrenches", A = bn_wrenches(P), n = len(A), s = bn_get(kind, P, "strip"), pl = bn_get(kind, P, "play"), flat = bn_get(kind, P, "way") == "flat", j = flat ? 2 : 4, W = B[2] - B[0], D = B[3] - B[1], R = bn_wrench_room(P),
        g = max(0, (W - R[0]) / (n + 1)), X = [for (i = [0 : n - 1]) B[0] + 1.5 + g + A[0][j] / 2 + bn_wrench_x(A, i, flat) + i * g], y0 = B[1] + s + (s > 0 ? 1 : 2), 
        big = bn_most([for (k = A) k[flat ? 4 : 2]]), zc = big / 2 + 0.6, zt = bn_up(min(h, zc + (flat ? 2 : 4))), odd = [for (i = [0 : n - 1]) flat && i % 2 == 1],
        // the combs stand under the shanks, behind the heads; they run at a slant because the wrenches get shorter
        front = [for (i = [0 : n - 1]) A[i][odd[i] ? 3 : 2]], back = [for (i = [0 : n - 1]) A[i][odd[i] ? 2 : 3]], fw = [for (i = [0 : n - 1]) (flat ? front[i] : A[i][4]) / 2], bw = [for (i = [0 : n - 1]) (flat ? back[i] : A[i][4]) / 2],
        fa = bn_line([for (i = [0 : n - 1], v = [-1, 1]) X[i] + v * fw[i]], [for (i = [0 : n - 1], v = [-1, 1]) front[i] + 5], -1), fb = bn_line([for (i = [0 : n - 1], v = [-1, 1]) X[i] + v * bw[i]], [for (i = [0 : n - 1], v = [-1, 1]) min(0.8 * A[i][1], A[i][1] - back[i] - 4.5)], 1))
    [zt, [["cell", B, 0, 3, 2, 0]],
        concat([for (f = [fa, fb]) ["comb", B[0], B[2], y0 + f[0] + f[1] * B[0], 6, f[1], zt, [for (i = [0 : n - 1]) flat ? [X[i], A[i][5] + 1.6 + pl, zc - A[i][6] / 2 - 0.5, 0, 0] : [X[i], A[i][6] + 1.2 + pl, zc - A[i][5] / 2 - 0.5, 0, 0]]]],
            s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, zt]] : []),
        s > 0 ? [for (i = [0 : n - 1]) let (r = (i == 0 || i == n - 1 ? 2 * min(X[i] - B[0], B[2] - X[i]) + 0.6 : (X[min(n - 1, i + 1)] - X[i - 1]) / 2) - 0.8) [X[i], B[1] + s / 2, zt, r, s - 2, A[i][0], 0, i]] : [],
        // head, shank, ring
        [for (i = [0 : n - 1]) each let (k = A[i], x = X[i], o = odd[i] ? 3 : 2, r = odd[i] ? 2 : 3, q = flat ? 4 : 0, m = flat ? 1 : 0, wo = k[o] / 2, wr = k[r] / 2, th = k[4] / 2, ys = [y0, y0 + k[o], y0 + k[1] - k[r], y0 + k[1]])
            flat ? [["box", [x - wo, ys[0], x + wo, ys[1]], zc - th, k[4], 0], ["box", [x - k[5] / 2, ys[1], x + k[5] / 2, ys[2]], zc - k[6] / 2, k[6], 0], ["box", [x - wr, ys[2], x + wr, ys[3]], zc - th, k[4], 0]]
                 : [["box", [x - th, ys[0], x + th, ys[1]], zc - wo, k[o], 0], ["box", [x - k[6] / 2, ys[1], x + k[6] / 2, ys[2]], zc - k[5] / 2, k[5], 0], ["box", [x - th, ys[2], x + th, ys[3]], zc - wr, k[r], 0]]],
        zc + big / 2, concat(R[0] > W ? [["wide", R[0], W]] : [], R[1] > D ? [["deep", R[1], D]] : [], zc + big / 2 > h ? [["high", zc + big / 2, h]] : [])];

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
function bn_hex_at(K, i, g) = i <= 0 ? 0 : bn_hex_at(K, i - 1, g) + (K[i - 1][3] + K[i][3]) / 2 + g;
function bn_hex_room(P, g) = let (K = bn_hexkeys(P), n = len(K), c = K[0][3] / 2 + 2) [bn_most([for (i = [0 : n - 1]) c + bn_hex_at(K, i, g) + K[i][2]]) + 13, bn_most([for (i = [0 : n - 1]) c + bn_hex_at(K, i, g) - K[i][3] / 2 + K[i][1]]) + 2.5];
function bn_plan_hexkeys(P, B, h) = let (kind = "hexkeys", K = bn_hexkeys(P), n = len(K), W = B[2] - B[0], D = B[3] - B[1], R = bn_hex_room(P, 3), g = n > 1 ? 3 + bn_clamp(min((W - R[0]) / (n - 1), (D - R[1]) / (n - 1)), 0, 3) : 3, Q = bn_hex_room(P, g), pl = bn_get(kind, P, "play"),
        hb = bn_up(max(5, 0.6 * K[0][3] + 1)), ex = max(0, (W - Q[0]) / 2), ey = max(0, (D - Q[1]) / 2), C = [for (i = [0 : n - 1]) [B[0] + ex + 2 + K[0][3] / 2 + bn_hex_at(K, i, g), B[1] + ey + 2 + K[0][3] / 2 + bn_hex_at(K, i, g)]],
        last = C[n - 1][1] + 3, y1 = min([for (i = [0 : n - 1]) C[i][1] + K[i][1]]), m = (last + y1) / 2 + 3, r = min(11, (y1 - last) / 2 - 3))
    [hb, concat([for (i = [0 : n - 1]) ["ell", C[i][0], C[i][1], K[i][3] + 0.7 + pl, K[i][1] + 0.8, K[i][2] + 0.8, hb - 0.62 * K[i][3]]],
            [["band", [[C[0][0] - K[0][3] / 2 - 0.5, m - r], [C[n - 1][0] + K[n - 1][3] / 2 + 4, m - r], [C[n - 1][0] + K[n - 1][3] / 2 + 4, m + r], [C[0][0] - K[0][3] / 2 - 0.5, m + r]], max(0.4, hb - 0.62 * K[0][3] - 1), 3]],
            bn_spare(concat([for (i = [0 : 1 : n - 2]) [bn_most([for (j = [0 : i]) C[j][0] + K[j][2]]) + (bn_get(kind, P, "strip") > 0 ? 14 : 3), B[1] + 1, B[2] - 1, C[i + 1][1] - max(3.2, K[i + 1][3] / 2 + 2)]], [[bn_most([for (j = [0 : n - 1]) C[j][0] + K[j][2]]) + (bn_get(kind, P, "strip") > 0 ? 14 : 3), B[1] + 1, B[2] - 1, B[3] - 1]]))),
        [], bn_get(kind, P, "strip") > 0 ? [for (i = [0 : n - 1]) [C[i][0] + K[i][2] + 7, C[i][1], hb, 10, max(4.4, min(6, K[i][3] + g - 1.4)), str(K[i][0]), 0, i]] : [],
        [for (i = [0 : n - 1]) each let (z = hb - 0.62 * K[i][3] + K[i][3] / 2 + 0.05, d = K[i][3]) [["ycyl", C[i][0], C[i][1], C[i][1] - d / 2 + K[i][1], z, d], ["xcyl", C[i][0], C[i][0] - d / 2 + K[i][2], C[i][1], z, d]]],
        hb + 0.4 * K[0][3], concat(R[0] > W ? [["wide", R[0], W]] : [], R[1] > D ? [["deep", R[1], D]] : [])];

// ---------------------------------------------------------------- round lanes for drills, pens, brushes. DIN 338: diameter, length
bn_drill = [[1, 34], [1.5, 40], [2, 49], [2.5, 57], [3, 61], [3.5, 70], [4, 75], [4.5, 80], [5, 86], [5.5, 93], [6, 93], [6.5, 101], [7, 109], [8, 117], [9, 125], [10, 133], [11, 142], [12, 151], [13, 151]];
function bn_grooves(P) = let (kind = "grooves", S = bn_get(kind, P, "sizes")) len(S) > 0 ? [for (d = S) is_list(d) ? d : [str(d), d, bn_look(bn_drill, d, 1)]] : [for (i = [1 : bn_get(kind, P, "count")]) ["", bn_get(kind, P, "d"), bn_get(kind, P, "length")]];
function bn_groove_w(P) = let (named = len(bn_get("grooves", P, "sizes")) > 0) [for (g = bn_grooves(P)) max(g[1] + (named ? 3 : 1.6), named ? bn_text_w(g[0]) : 0)];
function bn_plan_grooves(P, B, h) = let (kind = "grooves", G = bn_grooves(P), n = len(G), Q = bn_groove_w(P), s = bn_get(kind, P, "strip"), pl = bn_get(kind, P, "play"), named = len(bn_get(kind, P, "sizes")) > 0, W = B[2] - B[0], D = B[3] - B[1], X = bn_spread(Q, W), dm = bn_most([for (g = G) g[1]]), L = bn_most([for (g = G) g[2]]),
        hb = bn_up(max(4, 0.55 * dm + 1)), y0 = B[1] + s + (s > 0 ? 0 : 1.5), a = G[0], b = G[n - 1], r = min(11, 0.3 * min(a[2], b[2])), mid = [y0 + 0.5 * a[2], y0 + 0.5 * b[2]], xa = B[0] + X[0] - a[1] / 2 - 0.6, xb = B[0] + X[n - 1] + b[1] / 2 + 0.6)
    [hb, concat([for (i = [0 : n - 1]) ["groove", B[0] + X[i], y0, y0 + G[i][2] + 1.5, hb - 0.05 * G[i][1], G[i][1] + 0.5 + pl]], [["band", [[xa, mid[0] - r], [xb, mid[1] - r], [xb, mid[1] + r], [xa, mid[0] + r]], max(0.4, hb - 0.55 * dm - 1.5), 3]], bn_spare([for (i = [1 : 1 : n - 1]) [B[0] + X[i] - Q[i] / 2, y0 + G[i][2] + 4.5, B[2] - 1, B[3] - 1]])),
        [], s > 0 ? (named ? [for (i = [0 : n - 1]) let (q = Q[i] + max(0, (W - bn_sum(Q, n)) / (n + 1)) - 1) [B[0] + X[i], B[1] + s / 2, hb, q, s - 1.5, G[i][0], 0, i]] : [[(B[0] + B[2]) / 2, B[1] + s / 2, hb, W - 6, s - 3, bn_label(P, kind, 0), 0, 0]]) : [],
        [for (i = [0 : n - 1]) ["ycyl", B[0] + X[i], y0 + 0.7, y0 + 0.7 + G[i][2], hb - 0.05 * G[i][1], G[i][1]]],
        hb + 0.5 * dm, concat(bn_sum(Q, n) > W ? [["wide", bn_sum(Q, n), W]] : [], L + 3 + s > D ? [["deep", L + 3 + s, D]] : [])];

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
// ---- the drawer's height decides how high things stand
bn_over = 4;                            // things may reach this much over a bin of the drawer's height: into the room of the edge another bin would stand in
function bn_stands(H, h) = H <= (h >= 200 ? 8 * 7 - bn_floor : h) + bn_over;      // 200: nobody has said how high the drawer is. Then it is made for usual ones, of 8 steps at the most

// ---- rows in which every other one is moved by half a step, so that fingers find room between things. Q: [[width, width of its label], ...] in their order; s: depth of the labels in front of each, 0: none
// how thick two fingers can be that take number i, in the best of six directions
function bn_beside(C, Q, i, a) = let (u = [cos(a), sin(a)], r = Q[i][0] / 2 + 0.6) min([24, for (j = [0 : len(C) - 1]) if (j != i) let (x = C[j][0] - C[i][0], y = C[j][1] - C[i][1]) if (abs(x) < 80 && abs(y) < 80) let (q = abs(x * u[0] + y * u[1]), e = Q[j][0] / 2, k = q + e - r) if (k > 0.01) (x * x + y * y + r * r - 2 * r * q - e * e) / k]);
function bn_grip(C, Q, i) = max([for (a = [0, 45, 60, 90, 120, 135]) bn_beside(C, Q, i, a)]);
// with k in a row, every other row moved by `half` of a step: [room for fingers, [[x, y], ...], depth it needs]; room -1: it does not go in. hi: how high things stand over the labels, which are seen from 30 degrees in front
function bn_lat_x(Q, W, k, half, j) = let (n = len(Q), a = j * k, R = [for (i = [a : min(n, a + k) - 1]) max(Q[i][0], Q[i][1] - 1)], m = len(R), w = bn_sum(R, m) / m, c = k - 1 + half, g = c > 0 ? (W - 2.6 - w * (k + half)) / c : 0, x0 = 1.3 + (j % 2) * half * (w + g))
    g < 1.6 && c > 0 || 2.6 + R[0] > W ? [] : c > 0 ? [for (i = [0 : m - 1]) x0 + bn_sum(R, i) + R[i] / 2 + i * g] : [W / 2];
// how far the front line of a row stays behind that of a row before it
function bn_lat_gap(A, X, B, Y, s, hi) = max([for (a = [0 : len(A) - 1], b = [0 : len(B) - 1]) let (e = A[a][0], d = B[b][0], x = abs(X[a] - Y[b]), t = (d + e) / 2 + 2, g = x - B[b][1] / 2 - 0.5, r = e / 2 + 0.6)
    max(sqrt(max(0, t * t - x * x)) + (e - d) / 2, s <= 0 ? 0 : max(g >= r ? 0 : e / 2 + sqrt(r * r - max(0, g) * max(0, g)) + 0.8 + s, x < e / 2 + B[b][1] / 4 ? e + 0.8 + s / 2 + 0.58 * hi : 0))]);
function bn_lat_f(Q, X, k, s, hi, j) = let (r = bn_lat_row(Q, k, j)) j == 0 ? [1 + s + (s > 0 ? 0.8 : 0)] : let (F = bn_lat_f(Q, X, k, s, hi, j - 1)) concat(F, [max([for (i = [max(0, j - 3) : j - 1]) F[i] + max(bn_lat_gap(bn_lat_row(Q, k, i), X[i], r, X[j], s, hi), i == j - 1 ? 0.45 * r[0][0] + s : 0)])]);
function bn_lat_row(Q, k, j) = [for (i = [j * k : min(len(Q), j * k + k) - 1]) Q[i]];
function bn_lat_k(Q, W, D, s, hi, k, half) = let (n = len(Q), m = ceil(n / k), X = [for (j = [0 : m - 1]) bn_lat_x(Q, W, k, m > 1 ? half : 0, j)]) min([for (x = X) len(x)]) < 1 ? [-1, [], 999] : let (F = bn_lat_f(Q, X, k, s, hi, m - 1), need = max([for (i = [0 : n - 1]) F[floor(i / k)] + Q[i][0]]) + 1)
    need > D ? [-1, [], need] : let (g = (D - need) / (m + 1), C = [for (i = [0 : n - 1]) let (j = floor(i / k)) [X[j][i % k], F[j] + g * (j + 1) + Q[i][0] / 2]]) [min([for (i = [0 : n - 1]) bn_grip(C, Q, i)]), C, need];
bn_lat_good = 16.6; bn_lat_least = 14.6;       // good room for two fingers, and the least
function bn_lat(Q, W, D, s, hi, k = 1, half = 0.5, best = [-1, [], 999]) = best[0] >= bn_lat_good || k > min(len(Q), 12) ? best : let (a = bn_lat_k(Q, W, D, s, hi, k, half)) bn_lat(Q, W, D, s, hi, half > 0 ? k : k + 1, half > 0 ? 0 : 0.5, a[0] > best[0] || best[0] < 0 && a[2] < best[2] ? a : best);

// as well as it goes in too little room, for the picture: labels may be hidden, fingers may have no room
function bn_lat_any(Q, W, D, s, hi) = let (n0 = len(Q), small = W * D < 100 * n0 || n0 > 3 && W * D < 0.5 * n0 * (14 + Q[0][0]) * (14 + Q[0][0] / 2), a = small ? [-1, [], 999] : bn_lat(Q, W, D, s, hi), b = small || a[0] >= 0 ? a : bn_lat(Q, W, D, s, 0), n = len(Q), k = ceil(sqrt(n * W / D))) b[0] >= 0 ? b : [-1, [for (i = [0 : n - 1]) [(i % k + 0.5) * W / k, (floor(i / k) + 0.5) * D / ceil(n / k)]], b[2] < 999 ? b[2] : D + 42];
// sockets on square posts, drive hole down: it does not matter how thick a maker makes them, and nothing is in the way of the fingers. [side of the post, its height]
bn_post = [[6, 7.4], [9.1, 10.6], [12.3, 14.8]];
bn_sock_long = [50, 63, 83];
function bn_drive(P) = let (v = bn_get("sizes", P, "drive")) v < 0.3 ? 0 : v < 0.45 ? 1 : 2;
function bn_plan_posts(P, B, h) = let (kind = "sizes", I = bn_sizes(P), n = len(I), v = bn_drive(P), s = bn_get(kind, P, "strip") > 0 ? 5.8 : 0, W = B[2] - B[0], D = B[3] - B[1], hb = bn_up(min(h, bn_post[v][1])), Q = [for (k = I) [k[1], s > 0 ? 3.7 * len(k[0]) + 1 : 0]], H = [for (k = I) bn_get(kind, P, "deep") > 0 ? bn_sock_long[v] : k[2]], A = bn_lat_any(Q, floor(W + 0.01), floor(D + 0.01), s, min(40, bn_most(H))), C = A[1])
    [hb, [["pegs", B, bn_get(kind, P, "lip") > 0 ? 1 : 0, [for (i = [0 : n - 1]) [B[0] + C[i][0], B[1] + C[i][1], bn_post[v][0], I[i][1]]]]], [],
        s > 0 ? [for (i = [0 : n - 1]) [B[0] + C[i][0], B[1] + C[i][1] - I[i][1] / 2 - 0.8 - s / 2, 0, Q[i][1] + 1, s - 0.4, I[i][0], 0, i]] : [],
        [for (i = [0 : n - 1]) ["cyl", B[0] + C[i][0], B[1] + C[i][1], 0.1, I[i][1], H[i], 0]], bn_most(H), concat(A[0] < bn_lat_least ? [["deep", max(A[2], D + 1), D]] : [], bn_most(H) > h + bn_over ? [["high", bn_most(H), h]] : [])];
function bn_plan_sizes(P, B, h) = bn_get("sizes", P, "post") > 0 ? bn_plan_posts(P, B, h) : let (kind = "sizes", I = bn_sizes(P), s = bn_get(kind, P, "strip") > 0 ? 6 : 0, pl = bn_get(kind, P, "play"), W = B[2] - B[0] - 1, D = B[3] - B[1], Q = bn_size_w(I, s), R = bn_size_rows(P, W), m = len(R), need = bn_sum([for (r = R) r[2]], m), g = max(0, (D - need) / (m + 1)), ht = bn_most([for (k = I) k[2]]),
        hb = bn_up(min(h, bn_clamp(0.42 * ht, 9, 18))),
        C = [for (j = [0 : m - 1]) each let (r = R[j], q = [for (k = [r[0] : r[0] + r[1] - 1]) Q[k]], X = bn_spread(q, W), y = B[1] + g * (j + 1) + bn_sum([for (r = R) r[2]], j)) [for (k = [0 : r[1] - 1]) [B[0] + 0.5 + X[k], y + s + (r[2] - s) / 2, y, r[0] + k, q[k]]]])
    [hb, [for (c = C) ["hole", c[0], c[1], I[c[3]][1] + 0.7 + pl, 0, len(I[c[3]]) > 3 ? I[c[3]][3] : 0]], [],
        s > 0 ? [for (c = C) [c[0], c[2] + (c[1] - bn_size_y(I[c[3]]) / 2 - c[2]) / 2, hb, c[4] - 0.8, 4.4, I[c[3]][0], 0, c[3]]] : [],
        [for (c = C) let (k = I[c[3]]) ["cyl", c[0], c[1], 0.1, k[1], k[2], len(k) > 3 ? k[3] : 0]], ht, concat(need > D ? [["deep", need, D]] : [], max(Q) > W ? [["wide", max(Q), W]] : [], ht > h ? [["high", ht, h]] : [])];

// ---------------------------------------------------------------- many of one size: batteries, jars, bits, markers. Standing in holes, or lying in short lanes
function bn_round_way(P, h) = let (w = bn_get("rounds", P, "way")) w == "auto" ? (bn_stands(bn_get("rounds", P, "high"), h) ? "stand" : "lie") : w;
// [across, rows, every other row moved half a step] that hold the most
function bn_round_grid(P, W, D, h) = let (kind = "rounds", d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), p = d + 0.8 + bn_get(kind, P, "gap"), v = bn_get(kind, P, "sides"), lie = bn_round_way(P, h) == "lie")
    lie ? [floor((W - 0.4) / (d + 1.4)), floor((D + 1) / (H + 3)), 0]
    : let (nx = floor((W + 0.2) / p), ny = floor((D + 0.2) / p), my = 1 + floor((D + 0.2 - p) / (p * 0.8661)), half = nx * p + p / 2 <= W + 0.2, c = half ? nx * my : nx * my - floor(my / 2)) v != 4 && nx > 1 && my > ny && c > nx * ny ? [nx, my, half ? 2 : 1] : [nx, ny, 0];
function bn_round_n(g) = g[2] == 1 ? g[0] * g[1] - floor(g[1] / 2) : g[0] * g[1];
function bn_angle(x) = 57.2958 * x * (1 + x * x / 6 + 0.075 * x * x * x * x);      // degrees of a sine up to 0.5
// lying in soft combs, front end free: press it and the other end comes up into the hand. The front comb is the edge they turn on, `a` behind the front end
function bn_lie(P, W, D, h) = let (kind = "rounds", d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), a = max(0.28 * H, min(16, 0.38 * H)), t = bn_angle(min(0.5, 12 / (H - a))), low = bn_up(a * sin(t) + 0.8), T = bn_up(low + max(6, 0.4 * d)),
        front = max(0.8, (T - low + a * sin(t)) * tan(t) - a * (1 - cos(t)) + 0.35), l = front + H + 0.7, p = bn_get(kind, P, "room") > 0 ? max(d + 2, 10.5 + d / 2) : d + 1.4, wall = bn_div(T) + 0.2, own = bn_get(kind, P, "each") > 0, s0 = bn_get(kind, P, "strip"),
        m = floor((D + wall - (own ? 0 : s0)) / (l + wall + (own ? s0 : 0))), n = floor((W - d - 2) / p + 0.001) + 1)
    [max(0, n), max(0, m), a, t, low, T, front, l, p, wall, l + (n < 1 || m < 1 ? s0 : 0)];
function bn_plan_lie(P, B, h) = let (kind = "rounds", W = B[2] - B[0], D = B[3] - B[1], d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), v = bn_get(kind, P, "sides"), pl = bn_get(kind, P, "play"), want = bn_get(kind, P, "count"), s0 = bn_get(kind, P, "strip"), own = bn_get(kind, P, "each") > 0, G = bn_lie(P, W, D, h),
        m = max(1, want > 0 ? min(G[1], ceil(want / max(1, G[0]))) : G[1]), n = max(1, G[0]), k = own ? m : 1, wall = G[9], left = max(0, D - m * (G[7] + wall) + wall - k * s0), s = s0 > 0 ? s0 + min(left / k, 4) : 0, rest = left - k * (s - s0), tray = rest >= 11,
        X = [for (i = [0 : n - 1]) n > 1 ? B[0] + d / 2 + 1 + i * (W - d - 2) / (n - 1) : (B[0] + B[2]) / 2], T = min(G[5], bn_up(h)), low = G[4], a = G[2],
        Y = [for (j = [0 : m - 1]) B[1] + j * (G[7] + wall) + (own ? j : min(j, 1)) * s], C = [for (j = [0 : m - 1], i = [0 : n - 1]) [X[i], Y[j] + (own || j == 0 ? s : 0) + G[6]]])
    [T, concat([for (j = [0 : m - 1]) let (y = C[j * n][1]) ["cradle", [B[0], Y[j], B[2], Y[j] + (own || j == 0 ? s : 0) + G[7]], [[y + a + 3, 6], [y + min(0.84 * H, H - 6), 5]], X, d + 1 + pl, low, v == 4 ? 1 : 0]], tray ? [["cell", [B[0], B[3] - rest + wall, B[2], B[3]], 0, 3, 3, 0]] : []),
        s > 0 ? [for (j = [0 : k - 1]) ["ledge", B[0], B[2], Y[j], 1, s, T]] : [],
        s > 0 ? (own ? [for (i = [0 : n * m - 1]) let (c = C[i]) [c[0], Y[floor(i / n)] + s / 2, T, (n > 1 ? X[1] - X[0] : W) - 2, s - 2.6, bn_label(P, kind, i), 0, i]] : [[(B[0] + B[2]) / 2, B[1] + s / 2, T, W - 5, s - 2.6, bn_label(P, kind, 0), 0, 0]]) : [],
        [for (c = C) v == 4 ? ["box", [c[0] - d / 2, c[1], c[0] + d / 2, c[1] + H], low + 0.1, d, 0] : ["ycyl", c[0], c[1], c[1] + H, low + d / 2 + 0.1, d]], low + d + 0.1,
        concat(G[0] < 1 ? [["wide", d + 2, W]] : [], G[1] < 1 ? [["deep", G[10], D]] : [], want > G[0] * G[1] ? [["count", want, G[0] * G[1]]] : [], low + d > h + bn_over ? [["high", low + d, h]] : []),
        [for (c = C) [c[0], c[1] + a, low + 0.1, G[3], c[0], c[1] + min(10, a / 2)]]];
// standing in a square grid that leaves room for two fingers across the corners, or in moved rows with a label in front of each
function bn_plan_stand(P, B, h) = let (kind = "rounds", W = B[2] - B[0], d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), v = bn_get(kind, P, "sides"), pl = bn_get(kind, P, "play"), want = bn_get(kind, P, "count"), hold = bn_get(kind, P, "hold"), own = bn_get(kind, P, "each") > 0, s0 = bn_get(kind, P, "strip"),
        w = d + (v == 6 ? 0.6 : 0.8) + pl, e = w / 2 * (v == 6 ? 1.155 : 1) + 1, T = bn_up(min(h, hold > 0 ? hold : bn_clamp(0.26 * H, 12, 22))), p = max(v == 4 ? d + 14.8 : 1.4143 * (d / 2 + 7.7), d + 2 + bn_get(kind, P, "gap")), D0 = B[3] - B[1], nx = floor((W - 2 * e) / p + 0.001) + 1, my = floor((D0 - s0 - 2 * e) / p + 0.001) + 1,
        full = max(0, nx) * max(0, my), n = max(1, nx), m = max(1, want > 0 ? min(my, ceil(want / n)) : my), left = D0 - s0 - 2 * e - (m - 1) * p, s = s0 > 0 ? s0 + bn_clamp(left / 3, 0, 4) : 0, D = D0 - s, px = n > 1 ? min(1.7 * p, (W - 2 * e) / (n - 1)) : 0, py = m > 1 ? min(1.7 * p, (D - 2 * e) / (m - 1)) : 0,
        L = [for (i = [0 : max(1, want) - 1]) bn_label(P, kind, i)], lw = bn_most([for (t = L) 3.7 * len(t) + 1]), Q = [for (t = L) [v == 6 ? 1.1 * d : d, s0 > 0 ? max(9, lw) : 0]], sl = s0 > 0 ? 5.6 : 0, A = own ? bn_lat_any(Q, floor(W + 0.01), floor(D0 + 0.01), sl, min(40, H - T)) : [],
        C = own ? [for (c = A[1]) [B[0] + c[0], B[1] + c[1]]] : [for (j = [0 : m - 1], i = [0 : n - 1]) [(B[0] + B[2]) / 2 + (i - (n - 1) / 2) * px, B[1] + s + D / 2 + (j - (m - 1) / 2) * py]], gap = own ? 5 : (n > 1 ? min(px, m > 1 ? py : px) : m > 1 ? py : 9) - w)
    [T, [for (c = C) ["cup", c[0], c[1], w, 0, v, bn_clamp(gap / 2 - 0.6, 0.4, 1.2)]], [],
        s0 <= 0 ? [] : own ? [for (i = [0 : len(C) - 1]) [C[i][0], C[i][1] - Q[i][0] / 2 - 1 - sl / 2, T, Q[i][1] + 1, sl - 0.4, L[i], 0, i]] : [[(B[0] + B[2]) / 2, B[1] + s / 2 + 0.6, T, W - 5, s - 3, bn_label(P, kind, 0), 0, 0]],
        [for (c = C) ["cyl", c[0], c[1], 0.1, d, H, v]], H,
        concat(!own && nx < 1 ? [["wide", 2 * e, W]] : [], !own && my < 1 ? [["deep", 2 * e + s0, D0]] : [], !own && want > full ? [["count", want, full]] : [], own && A[0] < bn_lat_least ? [["deep", max(A[2], D0 + 1), D0]] : D0 < 0.62 * H && D0 < 60 ? [["deep", 0.62 * H, D0]] : [], H > h + bn_over ? [["high", H, h]] : [])];
function bn_plan_rounds(P, B, h) = bn_round_way(P, h) == "lie" ? bn_plan_lie(P, B, h) : bn_get("rounds", P, "room") > 0 || bn_get("rounds", P, "each") > 0 ? bn_plan_stand(P, B, h) : let (kind = "rounds", d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), v = bn_get(kind, P, "sides"), s0 = bn_get(kind, P, "strip"), g0 = bn_round_grid(P, B[2] - B[0], B[3] - B[1] - s0, h), s = s0 > 0 && g0[1] > 0 ? bn_clamp(B[3] - B[1] - g0[1] * (bn_round_way(P, h) == "lie" ? H + 3 : g0[2] > 0 ? (d + 0.8 + bn_get(kind, P, "gap")) * (0.8661 + 0.134 / g0[1]) : d + 0.8 + bn_get(kind, P, "gap")) - 0.4, s0, 11) : s0, pl = bn_get(kind, P, "play"), lie = bn_round_way(P, h) == "lie", want = bn_get(kind, P, "count"), W = B[2] - B[0], D = B[3] - B[1] - s, y0 = B[1] + s, g = bn_round_grid(P, W, D, h), n = max(1, g[0]), m = max(1, g[1]), hold = bn_get(kind, P, "hold"),
        hb = bn_up(min(h, lie ? max(5, 0.38 * d + 1) : hold > 0 ? hold : bn_clamp(0.36 * H, 8, 28))), p = d + 0.8 + bn_get(kind, P, "gap"), pm = 1.35 * p,
        px = lie ? W / n : min(pm, (W - p) / max(1, n - 1 + (g[2] == 2 ? 0.5 : 0))), py = lie ? D / m : m > 1 ? min(pm, (D - p) / (m - 1)) : 0, wx = (n - 1 + (g[2] == 2 ? 0.5 : 0)) * px, wy = (m - 1) * py,
        C = [for (j = [0 : m - 1], i = [0 : n - 1 - (g[2] == 1 && j % 2 == 1 ? 1 : 0)]) [(B[0] + B[2]) / 2 + (lie ? (i - (n - 1) / 2) * px : -wx / 2 + i * px + (g[2] > 0 && j % 2 == 1 ? px / 2 : 0)), y0 + D / 2 + (j - (m - 1) / 2) * py]], za = d / 2 + 0.6, L = H + 1.2)
    [hb, lie ? concat([for (c = C) ["groove", c[0], c[1] - L / 2, c[1] + L / 2, za, d + 0.6 + pl]], [for (j = [0 : 1 : d < 18 ? m - 1 : -1]) let (y = y0 + D / 2 + (j - (m - 1) / 2) * py, r = min(11, 0.27 * H)) ["band", [[C[0][0] - d / 2, y - r], [C[n - 1][0] + d / 2, y - r], [C[n - 1][0] + d / 2, y + r], [C[0][0] - d / 2, y + r]], 0.4, 3]])
            : [for (c = C) ["hole", c[0], c[1], d + 0.8 + pl, 0, v]], [],
        s > 0 ? [[(B[0] + B[2]) / 2, B[1] + s / 2 + 0.6, hb, W - 5, s - 3.5, bn_label(P, kind, 0), 0, 0]] : [],
        [for (c = C) lie ? ["ycyl", c[0], c[1] - H / 2, c[1] + H / 2, za, d] : ["cyl", c[0], c[1], 0.1, d, H, v]], lie ? d + 0.6 : H,
        concat(g[0] < 1 ? [["wide", p, W]] : [], g[1] < 1 ? [["deep", (lie ? H + 3 : p) + s, D + s]] : [], want > bn_round_n(g) ? [["count", want, bn_round_n(g)]] : [], (lie ? d : H) > h ? [["high", H, h]] : [])];

// ---------------------------------------------------------------- flat things standing: cards, memory cards, coin cells, tea bags, cables
function bn_up_hb(P, h) = let (H = bn_get("upright", P, bn_up_turn(P, h) ? "wide" : "high"), v = bn_get("upright", P, "hold")) bn_up(min(h, v > 0 ? v : bn_clamp(0.36 * H, H < 30 ? 9 : 12.6, 42)));
// packs (6 mm and thicker) get compartments as wide as the bin, the label ledge hangs over the first; thin things get slots of their size in a block
// [across, rows, step from row to row, wall, where the first one's foot may stand]
function bn_up_grid(P, W, D, h, lean = -1) = let (kind = "upright", w = bn_get(kind, P, bn_up_turn(P, h) ? "high" : "wide") + 1.4, t = bn_get(kind, P, "thick"), a = lean < 0 ? bn_get(kind, P, "lean") : lean, s = bn_get(kind, P, "strip"), hb = bn_up_hb(P, h), wall = max(bn_div(hb), t < 6 ? 2.4 : 0), p = (t + max(0.8, 0.05 * t)) / cos(a) + wall, y = t < 6 ? s : max(0, s - (hb - 1.2) * tan(a) + (s > 0 ? 0.5 : 0)))
    [floor((W + wall) / (w + wall)), floor((D - y + wall - (t < 6 ? max(hb * tan(a), bn_get(kind, P, bn_up_turn(P, h) ? "wide" : "high") * sin(a) - 0.6) : hb * tan(a))) / p), p, wall, y];
// the lean of thin things: what is asked for, or less when there is no room for so many
function bn_thin_lean(P, W, D, h, a) = let (g = bn_up_grid(P, W, D, h, a), want = max(1, bn_get("upright", P, "count"))) g[0] * g[1] >= want || a <= 0 || g[0] < 1 ? a : bn_thin_lean(P, W, D, h, max(0, a - 1));
// packs: leaning seats behind each other. How they go in: "stand", "lie" (on their other side) or "flat" (in low piles). "auto": the first of these that the drawer is high enough for
function bn_up_top(H, t, a) = H * cos(a) + t * sin(a) + 0.1;
// free: from the bin's floor to what is over it, less 0.9 of air: a bin of u steps has u x 7 - 5.8, and bn_up_over more up to the bottom of the drawer above
// One rule for all kinds, the page (Bins.over) and checks: a bin with nothing on it may reach so much over u x 7. stack: there is room for bins with a stacking lip (4.4); gap: from there to the drawer above. 0.9 stays free
function bn_air_over(stack = true, gap = 1) = (stack ? 4.4 : 0) + gap - 0.9;
bn_up_over = bn_air_over();
// sooner lean less than lie down, and sooner on the other side than in piles
function bn_up_less(H, t, a, free) = let (F = [for (b = [a, min(a, 5), 0]) if (bn_up_top(H, t, b) <= free) b]) len(F) > 0 ? F[0] : -1;
function bn_up_way_free(P, free) = let (v = bn_get("upright", P, "way"), w = bn_get("upright", P, "wide"), H = bn_get("upright", P, "high"), t = bn_get("upright", P, "thick"), a = bn_get("upright", P, "lean"))
    v != "auto" ? (v == "flat" && t < 6 ? "stand" : v) : bn_up_less(H, t, a, free) >= 0 ? "stand" : w < H && bn_up_less(w, t, a, free) >= 0 ? "lie" : t >= 6 ? "flat" : "stand";
function bn_up_tilt(P, h) = let (a = bn_get("upright", P, "lean"), b = bn_up_less(bn_get("upright", P, bn_up_turn(P, h) ? "wide" : "high"), bn_get("upright", P, "thick"), a, h + bn_up_over)) bn_get("upright", P, "way") == "auto" && b >= 0 ? b : a;
// 200: nobody has said how high the drawer is. Then usual ones, of 8 steps, decide
function bn_up_way(P, h) = bn_up_way_free(P, (h >= 200 ? 8 * 7 - bn_floor : h) + bn_up_over);
function bn_up_turn(P, h) = bn_up_way(P, h) == "lie";
// names for each place, not only one for the bin
function bn_up_many(P) = len(bn_get("upright", P, "labels")) > 1 && bn_get("upright", P, "strip") > 0;
// low piles: each in its place over a channel that runs under it from front to back, so that a finger gets under the lowest one too. The name stands beside the channel, in the finger's room in front of each pile.
// Between two piles a finger needs 20; before the first and behind the last less, because it reaches out over the bin's low wall. Thin packs hardly stand over the wall: 11 there. [across, rows]
function bn_pile_ends(t) = t > 12 ? 7 : 11;
function bn_pile_deep(H, t, m) = m * (H + 2) + (m - 1) * 20 + 2 * bn_pile_ends(t);
function bn_pile_grid(w, H, t, W, D) = [max(0, floor((W + bn_wall) / (w + 2 + bn_wall))), max(0, floor((D + 20 - 2 * bn_pile_ends(t)) / (H + 22)))];
function bn_plan_piles(P, B, h) = let (kind = "upright", w0 = bn_get(kind, P, "wide"), H0 = bn_get(kind, P, "high"), t = bn_get(kind, P, "thick"), pl = bn_get(kind, P, "play"), want = bn_get(kind, P, "count"), s0 = bn_get(kind, P, "strip"), W = B[2] - B[0], D = B[3] - B[1], many = bn_up_many(P),
        g0 = bn_pile_grid(w0 + pl, H0 + pl, t, W, D), g1 = bn_pile_grid(H0 + pl, w0 + pl, t, W, D), turn = g1[0] * g1[1] > g0[0] * g0[1], g = turn ? g1 : g0, w = turn ? H0 : w0, H = turn ? w0 : H0, mo = bn_get(kind, P, "most"), k1 = min(mo > 0 ? mo : 9, h >= 200 ? (want > g[0] * g[1] ? 2 : 1) : bn_clamp(floor((h + bn_up_over - 1.2) / t + 0.01), 1, t > 12 ? 2 : 3)), k2 = k1 > 1 && h - 1 - (k1 - 1) * t < min(6, 0.75 * t) ? k1 - 1 : k1, k = want > 0 ? min(k2, ceil(want / ceil(want / k2))) : k2, z = bn_clamp(min(h + bn_up_over - k * t - 0.2, k == 1 ? 9 : h - (k - 1) * t - 6), 1, k == 1 ? 1.8 : 3),      // 1.8 + 10.8: a single layer makes a bin of 18.4, as high as a drawer for 2 steps
       
        most = g[0] * g[1] * k, up = ceil(max(1, want) / k), m = want > 0 ? bn_clamp(ceil(up / max(1, g[0])), 1, max(1, g[1])) : max(1, g[1]), n = want > 0 ? bn_clamp(ceil(up / m), 1, max(1, g[0])) : max(1, g[0]),
        T = bn_up(min(h, z + (k - 1) * t + (k == 1 ? 10.8 : t > 12 ? min(11, t - 8.6) : bn_clamp(t - 1, 7, 11)))), dx = W / n, more = max(0, D - bn_pile_deep(H + pl, t, m)), e0 = m > 1 ? bn_pile_ends(t) + min(more / 2, 16 - bn_pile_ends(t)) : (D - H - 2 - pl) / 2, dy = m > 1 ? (D - 2 * e0 - H - 2 - pl) / (m - 1) : 0, r = min(15, 0.24 * w), pair = many && k == 2 && min(e0, 11) < 10.6, e = s0 > 0 && !pair ? min(6, w / 2 - r - 2) : 0, // two high: the walls at the ends dip in the middle, or nobody gets at the lower one when it is alone
        open = bn_get(kind, P, "lip") <= 0, rd = open ? min(r + 5, w / 2 + 1 - e) : r, room = w / 2 + 1 + e - rd - 1.5,
        C = [for (j = [0 : m - 1], i = [0 : n - 1]) [B[0] + (i + 0.5) * dx, B[1] + e0 + H / 2 + 1 + pl / 2 + j * dy]], top = z + k * t + 0.1)
    [T, concat([for (c = C) ["cell", [c[0] - w / 2 - 1 - pl / 2, c[1] - H / 2 - 1 - pl / 2, c[0] + w / 2 + 1 + pl / 2, c[1] + H / 2 + 1 + pl / 2], z, min(1.5, z), 0, 0]], [for (i = [0 : n - 1]) let (x = C[i][0] + e) ["cell", [x - r, B[1], x + r, B[3]], 0, 4, 3, 0]], open ? [for (i = [0 : n - 1]) ["dip", "y", B[1] - 9, B[3] + 9, C[i][0] + e, rd, z + min(3, t / 4)]] : []), [],
        // two names one over the other, as the packs lie
        s0 <= 0 || room < 13 ? [] : let (x = C[0][0] - w / 2 - 1 + room / 2 - C[0][0], y = -H / 2 - 1 - pl / 2 - min(e0, 11) / 2, l = min(e0, 11) - 2.6) !many ? [[C[0][0] + x, C[0][1] + y, T, room, l, bn_label(P, kind, 0), 0, 0]]
            // ... or beside each other where that is too narrow
            : pair ? [for (i = [0 : len(C) - 1], q = [0, 1]) [C[i][0] + (q == 0 ? x : -x), C[i][1] + y, T, room, l, bn_label(P, kind, 2 * i + q), 0, 2 * i + q]]
            : k == 2 ? [for (i = [0 : len(C) - 1], q = [0, 1]) [C[i][0] + x, C[i][1] + y + (q - 0.5) * (l + 0.6) / 2, T, room, (l - 0.6) / 2, let (n = bn_label(P, kind, 2 * i + 1 - q)) n == "" ? "" : str(q == 1 ? "Top: " : "Below: ", n), 0, 2 * i + 1 - q]]
            : [for (i = [0 : len(C) - 1]) [C[i][0] + x, C[i][1] + y, T, room, l, bn_name_list([for (q = [0 : k - 1]) let (n = bn_label(P, kind, k * i + q)) if (n != "") n]), 0, i]],
        [for (c = C, q = [0 : k - 1]) ["box", [c[0] - w / 2, c[1] - H / 2, c[0] + w / 2, c[1] + H / 2], z + q * t + 0.05, t - 0.05, 0]], top,
        concat(g[0] < 1 ? [["wide", w + 2, W]] : [], g[1] < 1 ? [["deep", bn_pile_deep(H + pl, t, 1), D]] : [], want > most ? [["count", want, most]] : [], top > h + bn_up_over ? [["high", top, h]] : []), [], 0];
// how deep m seats behind each other get. With little room they lean less and are a little tighter: better than one place fewer
bn_pack_least = 0;
function bn_pack_t(t, a) = (t + (a < 5 ? 1 : 1.6)) / cos(a);
function bn_pack_need(H, t, a, T, m, s) = max(1.2, s - T * tan(a)) + m * bn_pack_t(t, a) + (m - 1) * bn_div(T) + max(T * tan(a) + (a < 5 ? 0.8 : 2), H * sin(a) - 1.1);
// the lean that lets m of them stand behind each other: what is asked for, or less when there is little room
function bn_pack_lean(H, t, a, T, m, s, D) = a <= bn_pack_least || bn_pack_need(H, t, a, T, m, s) <= D ? a : bn_pack_lean(H, t, max(bn_pack_least, a - 1), T, m, s, D);
function bn_pack_m(H, t, a, T, s, D, m = 1) = m < 60 && bn_pack_need(H, t, min(a, bn_pack_least), T, m + 1, s) <= D ? bn_pack_m(H, t, a, T, s, D, m + 1) : m;
// "Poker, Red"
function bn_name_list(L, i = 0) = i >= len(L) ? "" : i == len(L) - 1 ? L[i] : str(L[i], ", ", bn_name_list(L, i + 1));
// seats behind each other, each with a narrow rest behind it that reaches over the middle of the pack: so a half used one stays up as well.
// Packs too wide for a hand's span stand by turns to the left and to the right, like the tabs of a card index: the free end of each has room for finger and thumb.
// The names stand in one column at the right, each beside its pack: nothing ever leans over them
// front: this plan is going to be given a quarter turn (bn_plan_sideways), and the column of names becomes the front of the bin
function bn_plan_packs(P, B, h, front = false) = let (kind = "upright", turn = bn_up_turn(P, h), w = bn_get(kind, P, turn ? "high" : "wide"), H = bn_get(kind, P, turn ? "wide" : "high"), t = bn_get(kind, P, "thick"), a0 = bn_up_tilt(P, h), pl = bn_get(kind, P, "play"), want = bn_get(kind, P, "count"), hold = bn_get(kind, P, "hold"),
        W = B[2] - B[0], D = B[3] - B[1], T = bn_up(min(h, hold > 0 ? hold : bn_clamp(0.3 * H, 12, 28))), wall = bn_div(T), more1 = bn_up_many(P), many = front ? bn_get(kind, P, "strip") > 0 && len(bn_get(kind, P, "labels")) > 0 : more1, can2 = floor((W + wall) / (w + 2 + wall)), can1 = floor((W + wall) / (w + 1.4 + wall)), slim = can1 > can2 && (can2 < 1 || want > can2 * bn_pack_m(H, t, a0, T, bn_get(kind, P, "strip"), D)), can = min(slim ? can1 : can2, front && more1 ? 1 : 99), q = w + (slim ? 1.4 : 2) + pl,
        // shift: how far every second one stands to the right
        free = W - q - wall, shift = can != 1 || w <= 78 || free < 21 ? 0 : many && free >= 25.5 ? min(22, free - 5) : free, spine = many && (can == 1 ? free - shift >= 4.6 : can > 1 && want > can && (W + wall) / can - wall - q >= 4.6),
        s1 = bn_get(kind, P, "strip"), s0 = spine || front ? 0 : s1 > 7 && want > can * bn_pack_m(H, t, a0, T, s1, D) ? 7 : s1,      // too little room: smaller words before one place fewer
        most = bn_pack_need(H, t, min(a0, bn_pack_least), T, 1, s0) > D ? 0 : bn_pack_m(H, t, a0, T, s0, D), n = want > 0 ? bn_clamp(ceil(want / max(1, most)), 1, max(1, can)) : max(1, can), m = want > 0 ? bn_clamp(ceil(want / n), 1, max(1, most)) : max(1, most), far = shift > 0 && n == 1 && m > 1,
        // more: what the seats are deeper than their packs, so that fingers get between them
        a = bn_pack_lean(H, t, a0, T, m, s0, D), left = max(0, D - bn_pack_need(H, t, a, T, m, s0)), more = min(far ? max(1.4, 12 - t / cos(a) / 2 - wall) : w > 78 ? 13 : spine ? 2.4 : 1.4, left / (far || spine ? m : m + 1)), s = s0 > 0 ? s0 + bn_clamp(left - m * more, 0, 4) : 0, y0 = B[1] + max(1.2, s - T * tan(a)), ty = bn_pack_t(t, a) + more, dy = ty + wall, tt = T * tan(a),
        // room beside them: names, and a small open tray if fingers fit in, else the sides get wider to the top
        side = W - n * q - (n - 1) * wall, tray = !far && (spine ? n == 1 && side >= 40 : side >= 26), tight = tray || spine || far, col = spine && n > 1 || !tight ? (W + wall) / n : q + wall, g = tight ? 0 : min((col - wall - q) / 2, 0.4 * T), end = y0 + m * dy - wall, back = end + tt + (a < 5 ? 0.8 : 2), x1 = B[0] + n * col + (spine && tray ? 14 : 0), r = bn_clamp(0.26 * w, 9, 22),
        C = [for (j = [0 : m - 1], i = [0 : n - 1]) let (x = B[0] + (tight ? i * col : (i + 0.5) * col - wall / 2 - q / 2) + (far && j % 2 == 1 ? shift : 0), y = y0 + j * dy) [x, y, x + q, y + ty]], edge = back - 0.4,
        room = far ? 2 * dy - t / cos(a) : dy - t / cos(a), rest = 0.55 * H * cos(a), rw = bn_clamp(0.36 * w, 14, 30) / 2, rests = rest > T + 3)
    [T, concat([for (c = C) ["seat", c, g, g, 0.8 * T, a, min(0.7, wall / 2 - 0.21)]], tray ? [["cell", [x1, B[1], B[2], B[3]], 0, 3, 3, 0]] : [],
            bn_get(kind, P, "lip") > 0 || B[3] - back < 1 ? [] : [["prof", B[0] - 9, tray ? x1 - wall : B[2] + 9, [[edge, T + 3], [edge, T], [back, T - 0.4], [back - (T - 2) * tan(a), 2], [back - (T - 2) * tan(a) + 2, 0], [B[3] + 9, 0], [B[3] + 9, T + 3]]]],
            // ... and the edge of the wall that is left beside the tray is broken
            !tray || bn_get(kind, P, "lip") > 0 || B[3] - back < 1 ? [] : [for (e = [0.2, 0.4]) ["prof", x1 - wall - 1, x1 - wall + e, [[edge, T + 3], [edge, T - 0.6 + e], [B[3] + 9, T - 0.6 + e], [B[3] + 9, T + 3]]]],
            m > 1 && !far && !rests ? [for (i = [0 : n - 1]) ["dip", "y", C[0][3] - 0.3, C[len(C) - 1][1] + tt + 0.3, (C[i][0] + C[i][2]) / 2, r, 0.36 * T]] : []),
        // (they take half of what a seat is deeper than its pack.) One more before the first, against falling to the front when the drawer is pulled open
        rests ? concat([for (c = C) let (x = far ? B[0] + (shift + q) / 2 : (c[0] + c[2]) / 2) ["rest", x - rw, x + rw, c[3], bn_clamp(wall + 0.4 + more / 2, 1.6, 4), a, rest]],
            front ? [] : [for (i = [0 : n - 1]) let (c = C[i], x = far ? B[0] + (shift + q) / 2 : (c[0] + c[2]) / 2) ["rest", x - rw, x + rw, c[1] - 2 + more / 2, 2, a, rest]]) : [],
        front && spine && !more1 ? let (x0 = C[len(C) - 1][2] + (far && m % 2 == 1 ? shift : 0), x2 = tray ? x1 : B[2] + 0.9, l = x2 - x0 - 1.4) [[(x0 + x2) / 2 + 0.2, (B[1] + end + tt) / 2, T, min(9, l), min(D, end + tt - B[1]) - 5, bn_label(P, kind, 0), 90, 0]]
            : spine ? [for (j = [0 : m - 1], i = [0 : n - 1]) let (x0 = C[j * n + i][2] + (far && j % 2 == 0 ? shift : 0), x2 = tray ? x1 : i == n - 1 ? B[2] + 0.9 : C[i + 1][0], l = x2 - x0 - 1.4) [(x0 + x2) / 2 + 0.2, C[j * n][1] + tt + ty / 2, T, front ? min(9, l) : l, l >= 21 && !front ? min(8, dy - 2.2) : dy - 2.2, bn_label(P, kind, j * n + i), l >= 21 && !front ? 0 : 90, j * n + i]]
            : concat(s <= 0 ? [] : far && many ? [[B[0] + free / 2, B[1] + (s - 1.2) / 2 + 0.4, T, free - 2, s - 3, bn_label(P, kind, 0), 0, 0]]
                    : many && m == 1 ? [for (i = [0 : n - 1]) [(C[i][0] + C[i][2]) / 2, B[1] + (s - 1.2) / 2 + 0.4, T, q - 3, s - 3, bn_label(P, kind, i), 0, i]]
                    : [[tray ? (B[0] + x1 - wall) / 2 : (B[0] + B[2]) / 2, B[1] + (s - 1.2) / 2 + 0.4, T, (tray ? x1 - B[0] : W) - 5, s - 3, bn_label(P, kind, 0), 0, 0]],
                // no room for a column: in the free corner before a pack, not covered by the one that leans over it from the front
                far && many ? [for (j = [1 : 1 : m - 1]) let (v = C[j - 1][1] + max(tt + 0.6, j > 1 ? H * sin(a) - wall : 0), e = C[j][1] + tt - 0.6) if (e - v > 4) [j % 2 == 1 ? B[2] - free / 2 : B[0] + free / 2, (v + e) / 2, T, free - 2, min(8, e - v), bn_label(P, kind, j), 0, j]] : []),
        [for (c = C) ["box", [(c[0] + c[2] - w) / 2, c[3] - 0.3 - t, (c[0] + c[2] + w) / 2, c[3] - 0.3], 0.15, H, a, 1]], bn_up_top(H, t, a),
        concat(can < 1 ? [["wide", w + 2, W]] : [], most < 1 ? [["deep", bn_pack_need(H, t, bn_pack_least, T, 1, s0), D]] : [], want > can * most ? [["count", want, can * most]] : [], a < min(a0, 5) || !spine && s0 < s1 || slim || m > 1 && w > 78 && room < 20 || front && many && !spine || !front && more1 && m > 1 ? [["tight", 1, 0]] : [], bn_up_top(H, t, a) > h + bn_up_over ? [["high", bn_up_top(H, t, a), h]] : []), [], a];
// the same with a quarter turn: the packs stand side by side and lean to the right, their edges to the front, like books. All names are on the front of the bin, each right before its pack: no pack can hide one,
// wherever a person stands. And a drawer that stops pushes the packs along their width, where they cannot fall over. X: from the bin's front to where the back of its last squares is
function bn_quarter(c, X) = c[0] == "cell" ? ["cell", [c[1][1], X - c[1][2], c[1][3], X - c[1][0]], c[2], c[3], c[4], c[5]] : ["quarter", X, c];
function bn_plan_sideways(P, B, h) = let (X = ceil(B[3] / bn_gu - 0.01) * bn_gu, L = bn_plan_packs(P, [X - B[3], B[0], X - B[1], B[2]], h, true))
    [L[0], [for (c = L[1]) bn_quarter(c, X)], [for (c = L[2]) bn_quarter(c, X)], [for (t = L[3]) [t[1], X - t[0], t[2], t[4], t[3], t[5], 0, t[7]]],
        [for (q = L[4]) let (b = q[1], t = b[3] - b[1], a = q[4]) ["tilt", b[3] - t / 2 * cos(a), X - b[2], X - b[0], q[2] + t / 2 * sin(a), t, q[3], a, 0]], L[5], L[6], [], L[8]];
// what is wrong beside the height and what is only uncomfortable
function bn_up_bad(L) = len([for (q = L[6]) if (q[0] != "high" && q[0] != "tight") 1]);
function bn_up_easy(L) = len([for (q = L[6]) if (q[0] != "high") 1]) == 0;
// names in front if that is comfortable, else the other way round if more goes in
function bn_plan_books(P, B, h) = let (F = bn_plan_sideways(P, B, h)) bn_up_easy(F) ? F : let (O = bn_plan_packs(P, B, h)) bn_up_bad(O) == 0 && (bn_up_bad(F) > 0 || bn_up_easy(O)) ? O : bn_up_bad(F) == 0 ? F : O;
// nobody has said how high the drawer is: lying, unless this bin holds them only standing
function bn_plan_thick(P, B, h) = bn_up_way(P, h) != "flat" ? bn_plan_books(P, B, h) : let (F = bn_plan_piles(P, B, h)) h < 200 || bn_get("upright", P, "way") != "auto" || bn_up_bad(F) == 0 ? F : let (S = bn_plan_books(P, B, h)) bn_up_bad(S) == 0 ? S : F;
function bn_plan_upright(P, B, h) = bn_get("upright", P, "thick") >= 6 ? bn_plan_thick(P, B, h) : let (kind = "upright", turn = bn_up_turn(P, h), w = bn_get(kind, P, turn ? "high" : "wide"), H = bn_get(kind, P, turn ? "wide" : "high"), t = bn_get(kind, P, "thick"), W = B[2] - B[0], a1 = bn_get(kind, P, "lean"), a2 = bn_thin_lean(P, W, B[3] - B[1], h, a1), full = bn_up_grid(P, W, B[3] - B[1], h, a2), a = full[0] * full[1] >= max(1, bn_get(kind, P, "count")) ? a2 : a1, s = bn_get(kind, P, "strip"), pl = bn_get(kind, P, "play"), want = bn_get(kind, P, "count"), pack = t >= 6, hb = bn_up_hb(P, h), g = bn_up_grid(P, W, B[3] - B[1], h, a), y0 = B[1] + g[4], D = B[3] - y0,
        n = want > 0 ? bn_clamp(ceil(want / max(1, g[1])), 1, max(1, g[0])) : max(1, g[0]), can = max(1, g[1]), m = want > 0 ? bn_clamp(ceil(want / n), 1, can) : can,
        // packs share the room left over; thin things keep their slots and stand a little further apart
        dy = pack ? (D - hb * tan(a) + g[3]) / m : max(g[2], (D - max(hb * tan(a), H * sin(a) - 0.6) + g[3]) / m), ty = pack ? dy - g[3] : g[2] - g[3], sx = (W + g[3]) / n, wx = pack ? sx - g[3] : min(sx - g[3], w + 1.4 + pl), top = H * cos(a) + (pack ? 0 : t * sin(a)),
        C = [for (j = [0 : m - 1], i = [0 : n - 1]) let (x = B[0] + (i + 0.5) * sx - g[3] / 2, y = y0 + j * dy + (pack ? 0 : (dy - g[3] - ty) / 2)) [x - wx / 2, y, x + wx / 2, y + ty]], r = bn_clamp(0.26 * w, 7, 24))
    [hb, concat([for (c = C) t < 6 ? ["lap", c, 0, 0, 0.8 * hb, a, 0.8] : ["slot", c, 0, min(1.5, ty / 3), a]], pack && g[4] > 0 ? [for (i = [0 : n - 1]) ["cell", [C[i][0], B[1], C[i][2], y0 + 4], 0, 1.5, 0, 0]] : [],
            m > 1 ? [for (i = [0 : n - 1]) let (x = (C[i][0] + C[i][2]) / 2, l = C[len(C) - 1]) ["dip", "y", C[0][3] - 0.3, l[1] + (hb - 0) * tan(a) + 0.3, x, r, 0.42 * hb]] : []),
        pack && s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, hb]] : [],
        s > 0 ? [[(B[0] + B[2]) / 2, B[1] + s / 2, hb, W - 5, s - 3, bn_label(P, kind, 0), 0, 0]] : [],
        [for (c = C) ["box", [(c[0] + c[2] - w) / 2, c[1] + 0.3, (c[0] + c[2] + w) / 2, c[1] + 0.3 + t / cos(a)], 0.1, H * cos(a), a]], top,
        concat(g[0] < 1 ? [["wide", w + 1.4, W]] : [], g[1] < 1 ? [["deep", g[2] + hb * tan(a) + g[4], B[3] - B[1]]] : [], want > g[0] * g[1] ? [["count", want, g[0] * g[1]]] : [], a < min(a1, 5) ? [["tight", 1, 0]] : [], top > h + bn_up_over ? [["high", top, h]] : []), [], a];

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
    : kind == "hexkeys" ? bn_plan_hexkeys(P, B, h) : kind == "grooves" ? bn_plan_grooves(P, B, h) : kind == "sizes" ? bn_plan_sizes(P, B, h) : kind == "rounds" ? bn_plan_rounds(P, B, h) : kind == "upright" ? bn_plan_upright(P, B, h) : kind == "rolls" ? bn_plan_rolls(P, B, h) : bn_plan_trace(P, B, h);
// the room inside a bin of w x d squares. fixed: 0, or [left, front, right, back]: 0 where the next bin is, else how far the room ends from the edge of the squares at the drawer's side
bn_gu = 42; bn_half = 0.25;             // a square; from a bin to the edge of its squares
bn_edge = 1.5;                          // ... in an ordinary drawer
function bn_room(w, d, fixed = 0) = let (a = bn_half + bn_wall, q = is_list(fixed) ? [for (f = fixed) f > 0 ? f : bn_wall / 2] : [a, a, a, a]) [q[0], q[1], w * bn_gu - q[2], d * bn_gu - q[3]];
// the fewest squares that everything fits on: [width, depth]; at most mw x md. [0, 0]: it does not fit. `h`: the height there is
function bn_ok(kind, P, w, d, h) = len([for (q = bn_plan(kind, P, bn_room(w, d, [bn_edge, bn_edge, bn_edge, bn_edge]), h)[6]) if (q[0] != "high") 1]) == 0;
// (packs whose drawer nobody has named are offered lying, for a drawer of 6 units or less: few people have drawers for standing ones. "bn_up_low": the room there)
bn_up_low = 6 * 7 - bn_floor;
function bn_least(kind, P, h, mw = 8, md = 8) = let (low = kind == "upright" && h >= 200 && bn_get(kind, P, "way") == "auto" && bn_get(kind, P, "thick") >= 6 && bn_up_way(P, h) == "flat" ? bn_least_at(kind, P, bn_up_low, mw, md) : [0, 0]) low[0] > 0 ? low : bn_least_at(kind, P, h, mw, md);
function bn_least_at(kind, P, h, mw, md) = let (F = [for (a = [1 : mw], b = [1 : md]) if (bn_ok(kind, P, a, b, h)) [a * b * 100 + 40 * abs(a - b) + (a > b ? 5 : 0), a, b]], m = len(F) > 0 ? min([for (f = F) f[0]]) : 0) len(F) > 0 ? [for (f = F) if (f[0] == m) [f[1], f[2]]][0] : [0, 0];
// the height a bin gets when none is asked for, over its floor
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
