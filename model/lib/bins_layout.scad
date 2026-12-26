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
//             ["tub", box, z, corner, [left, front, right, back], swell]   a compartment whose sides all slope: small things come to its middle. A side: [how far it reaches in, height it has for it, degrees at its foot];
//                                                       height 0: straight up at those degrees, else a curve that starts at them. swell: how much rounder its corners get further down. z below 0: it goes down into the foot
//             ["spout", x, y, turn, half, depth]        the rim is lower at a corner of the bin, to pour. x, y: the corner of the compartment; turn: where it looks
//             ["clear", box, corner]                    no walls: only what stands on the floor. box: the bin's outline
//   adds      ["comb", x0, x1, y, thickness, slope, top, notches]   notches: [[x, width, bottom, 0 slot | 1 round, lean]]; slope: mm to the back per mm to the right
//             ["ledge", x0, x1, y, 1 from the front wall | -1 from the back wall, depth, top]
//             ["fin", "x" or "y", from, to, middle, thickness, top, low, top at the end]     a thin wall that runs along x or y; low: its height in the middle, where it dips. The last may be missing: as high as top
//             ["ring", x, y, d inside, thickness, top]
//             ["arcs", x, y, d inside, thickness, top]        a ring that is open for fingers at its four corners
//             ["post", x, y, d, top]
//             ["hub", x, y, d, top, step, d of the step, 0 or d of a wider foot of the step]      an open tube with a narrower, round top, that goes through the middle of a roll; a low step round it carries the roll
//             ["shelf", x0, x1, y, 1 | -1, depth, top, places]        a ledge as above, with the same slits in its front edge
//             ["rail", x0, x1, y, thickness, top, places]     a thin wall along x with a narrowing slit at each of these x: it holds the end of a ribbon or a wire
//   texts     [x, y, z, room x, room y, text, turn, which]          which: number of the label it belongs to
//   things    ["box", box, z, height, lean] ["cyl", x, y, z, d, height, sides, core] ["ycyl", x, y0, y1, z of the axis, d] ["xcyl", x0, x1, y, z, d, core]      core: a hole through it, if there is one
//             ["tilt", x, y0, y1, z, width, height, leaning to the right, how far up from there]
//   warnings  ["wide" | "deep" | "high" | "count", what it needs, what there is]
bn_kinds = concat(["plain", "parts", "lanes", "tools", "wrenches", "knives", "hexkeys", "grooves", "sizes", "rounds", "upright", "rolls", "trace"]);      // only ever add at the end
function bn_defaults(kind) =
    kind == "plain" ? [["nx", 1], ["ny", 1], ["xs", []], ["ys", []], ["join", []], ["curve", 14], ["strip", 8], ["ledge", 0], ["pour", 0]] :
    kind == "parts" ? [["nx", 2], ["ny", 2], ["round", 14], ["strip", 8], ["ledge", 0], ["pour", 1]] :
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
    kind == "sizes" ? [["drive", 0.25], ["sizes", [4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13]], ["items", []]] :
    kind == "rounds" ? [["d", 14.5], ["high", 50.5], ["count", 0], ["sides", 0], ["way", "stand"], ["hold", 0], ["gap", 1.4], ["strip", 7.6]] :
    kind == "upright" ? [["wide", 64], ["high", 89], ["thick", 18], ["count", 4], ["lean", 10], ["hold", 0], ["strip", 7.6]] :
    kind == "rolls" ? [["d", 53], ["wide", 19], ["count", 3], ["strip", 7.6], ["way", "auto"], ["core", 0], ["ends", 0], ["narrow", 0], ["thin", 0]] :
    // ["rect", a, b, deep] ["round", d, deep] ["profile", [[from the end, width], ...], deep], each with a label after that if wanted; ["at", x, y, turn, shape] to place one yourself
    [["shapes", [["rect", 60, 40, 12], ["round", 30, 10]]], ["fingers", 1]];
bn_common = [["strip", 11], ["labels", []], ["play", 0], ["light", 0], ["lip", 0], ["front", ""]];       // strip: depth of the label ledge, 0: none; play: added to every clearance; light: 1: hollow feet, open from above (bins of bn_can_light with a foot): less plastic, but no flat floor
bn_can_light = concat(["plain", "lanes", "tools", "wrenches", "knives", "rolls"]);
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
// A bin that stands on its own feet (not grown into a drawer): then its floor may go down into them. Its room says so (bn_room)
function bn_loose(B) = abs(B[0] - bn_half - bn_wall) < 0.01;
bn_sink = 4.8;                          // how far a compartment that stands over one foot alone goes down into it: 1.0 of floor stays under it
bn_sink_side = 5;                       // its sides start this far in, at 45 degrees: 0.85 or more of wall is left inside the foot
function bn_sinks(c, B) = bn_loose(B) && floor(c[0] / bn_gu) == floor((c[2] - 0.01) / bn_gu) && floor(c[1] / bn_gu) == floor((c[3] - 0.01) / bn_gu) && c[2] - c[0] >= 18 && c[3] - c[1] >= 24;
// A ledge only where there are words on it, where one was asked for, or a click-in label goes; not where the opening would get too small for fingers
function bn_ledge_of(P, kind, B, c, h, i) = let (s = bn_get(kind, P, "strip"), y = c[3] - c[1]) s <= 0 || h < s - 1 || y < s + 22 ? 0 : bn_label(P, kind, i) != "" || bn_get(kind, P, "ledge") > 0 || s > 12 && c[3] > B[3] - 1 ? s : 0;
// The sides of a compartment. Nothing flatter than 30 degrees but the floor itself: no wide terraces that hold a washer. Under a ledge the floor rises, so that nothing stays there
function bn_plan_cells(kind, P, B, h) = let (C = bn_cells(kind, P, B, h), bowl = kind == "parts", n = len(C), flat = !bowl && bn_get(kind, P, "light") > 0, r = bn_get(kind, P, bowl ? "round" : "curve"), pour = bn_get(kind, P, "pour") > 0 && bn_get(kind, P, "lip") <= 0 && bn_loose(B) && h >= 12,
        L = [for (i = [0 : n - 1]) bn_ledge_of(P, kind, B, C[i], h, i)], small = min([for (c = C) min(c[2] - c[0], c[3] - c[1])]))
    [h, concat([for (i = [0 : n - 1]) let (c = C[i], x = c[2] - c[0], y = c[3] - c[1], low = bn_sinks(c, B), z = low ? -bn_sink : 0, H = h - z, most = H / 0.75, side = low ? [bn_sink_side, 0, 45] : [min(3.5, x / 5, y / 5), H, 30], gx = max(low ? bn_sink_side : 2, min(r, x / 2 - 5.5, most)), gy = max(low ? bn_sink_side : 2, min(r, y / 2 - 5.5, most)), f = min(r, 0.42 * (y - L[i]), most))
                bowl ? ["tub", c, z, min(8, x / 3, y / 3), [[gx, H, 30], [gy, H, 30], [gx, H, 30], [max(gy, L[i] > 0 ? min(L[i] + 2, 0.42 * y) : 0), H, 30]], 0.6]
                : flat && !low ? ["cell", c, 0, min(3, x / 4, y / 4), min(3, x / 4, y / 4, 2), 0]
                : ["tub", c, z, min(4, x / 4, y / 4), [side, f > side[0] + 2 ? [f, H, 32] : side, side, L[i] > 0 ? [L[i] + 1.5, 0, 38] : side], 0.3]],
            pour ? [for (i = [0 : n - 1], q = [[0, 1, 225], [2, 1, 315], [2, 3, 45], [0, 3, 135]]) if (abs(C[i][q[0]] - B[q[0]]) < 0.1 && abs(C[i][q[1]] - B[q[1]]) < 0.1 && (q[1] == 1 || L[i] == 0)) ["spout", C[i][q[0]], C[i][q[1]], q[2], 10, 4]] : []),
        [for (i = [0 : n - 1]) if (L[i] > 0) ["ledge", C[i][0], C[i][2], C[i][3], -1, L[i], h]],
        let (s = bn_get(kind, P, "strip")) s > 0 ? [for (i = [0 : n - 1]) if (C[i][3] - C[i][1] >= s + 22 && h >= s - 1) [(C[i][0] + C[i][2]) / 2, C[i][3] - s / 2, h, C[i][2] - C[i][0] - 3, s - 3, bn_label(P, kind, i), 0, i]] : [],
        [], h, concat(small < bn_finger ? [["count", bn_finger, small]] : [],
            // words that were asked for and have no room behind the opening: say so, do not just leave them out
            let (s = bn_get(kind, P, "strip"), Y = [for (i = [0 : n - 1]) if (s > 0 && bn_label(P, kind, i) != "" && C[i][3] - C[i][1] < s + 22) C[i][3] - C[i][1]]) len(Y) > 0 ? [["deep", s + 22, min(Y)]] : [])];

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

// ---------------------------------------------------------------- rolls: standing between thin walls, or, where the drawer is too low for that, flat, each on a hub that goes through its middle
bn_roll_sink = 0.4;                     // standing: a shallow groove under each roll, two layers; it lies still there, and washi tape fits a drawer of 7
bn_roll_slack = 0.05;
function bn_roll_open(P) = bn_get("rolls", P, "lip") <= 0;
function bn_roll_deep(P, o) = o ? bn_roll_sink : 0;
bn_roll_most = 56;                      // nobody said how high the drawer is: bigger ones lie flat, so that the bin suits usual drawers
// how they stay: "stand", "flat" (one layer, every color in view) or "pile" (two on a post). `h`: the room over the floor, so a drawer's room less bn_floor; 200: nobody knows
function bn_roll_way(P, h, o = true) = let (w = bn_get("rolls", P, "way"), d = bn_get("rolls", P, "d")) w != "auto" ? w : (h > 150 ? d <= bn_roll_most || bn_get("rolls", P, "ends") > 0 : d - bn_roll_deep(P, o && bn_roll_open(P)) <= h + bn_roll_slack) ? "stand" : bn_roll_layer(P) ? "flat" : "pile";
// one layer, if that is no more than 4 x 4 squares. (Two rows go in without a strip for words in front: these stand between the rows then)
function bn_roll_layer(P) = let (p = bn_roll_big(P) + 2.4, n = floor(166.6 / p)) bn_get("rolls", P, "count") <= max(1, n * max(floor(159 / p), min(2, n)));
// flat without a post: rings that are made for 80, so that every spool of 60 to 80 goes in; a low ring inside holds the size that was said
function bn_roll_big(P) = let (d = bn_get("rolls", P, "d")) bn_roll_hub(P) == 0 && d >= 62 && d <= 80 ? 80 : d;
// there the narrower ones may lie two on top of each other, if they were asked to ("pile", also by itself when one layer is too big)
function bn_roll_thin(P) = let (t = bn_get("rolls", P, "thin"), w = bn_get("rolls", P, "wide")) t > 0 ? min(t, w) : w / 2;
function bn_roll_pairs(P, h, o = true) = bn_roll_way(P, h, o) == "pile" && bn_roll_hub(P) == 0 && 2 * bn_roll_thin(P) + 0.3 <= h ? floor(min(bn_get("rolls", P, "narrow"), bn_get("rolls", P, "count")) / 2) : 0;
bn_fin = 1.2;                           // the thin walls between rolls; the outermost ones may stand where a bin's own wall would be
function bn_roll_lane(P) = bn_get("rolls", P, "wide") + 1 + bn_get("rolls", P, "play");
function bn_roll_core(P) = let (c = bn_get("rolls", P, "core"), d = bn_get("rolls", P, "d")) c > 0 ? min(c, d - 4) : d >= 95 ? 76 : min(25, 0.6 * d);      // the hole in the middle. Usual ones: 25 to 26, 28 to 30 (washi), 76
function bn_roll_hub(P) = let (c = bn_roll_core(P)) c < 18 ? 0 : c - (c > 50 ? 3.4 : 2.6) - bn_get("rolls", P, "play");           // too small a hole for a hub (ribbon, wire): a ring around the roll instead
bn_roll_step = 3;                       // flat, rolls of 62 and more: tape of that size is sold with holes of 25 and of 38 (1 1/2 inch). The post is made for 25; a step round its foot holds those with 38, and the others lie on it. Only if the drawer has the room
bn_roll_foot = 0.4;                     // flat: a low step round the hub carries the roll by its core; its sticky side stays off the floor
// two on top of each other, if the room allows it. Nobody said how much room: if the two are not over 45, or were asked for
function bn_roll_pile(P, h, o = true) = let (w = bn_get("rolls", P, "wide")) bn_roll_way(P, h, o) == "pile" && bn_roll_hub(P) > 0 && bn_roll_hub(P) < 40 && w >= 9 && bn_get("rolls", P, "d") >= 34 && 2 * w + bn_roll_foot + 0.2 <= (h > 150 && bn_get("rolls", P, "way") == "auto" ? 39.2 : h) ? 2 : 1;
function bn_roll_strip(P, h, o = true) = bn_roll_way(P, h, o) != "stand" && bn_roll_hub(P) >= 40 ? 0 : bn_get("rolls", P, "strip");      // words stand in the middle of a big hub
bn_roll_up = 1.03;                      // the cradle also takes rolls that are a little bigger than was said
bn_roll_end = 0.45;                     // free room before the end walls
bn_roll_side = 2.1;                     // the walls between rolls are higher at the back, by this for every mm that a roll a third as wide as its lane has beside it: it leans then, but cannot fall over. In front they stay low, before the words
bn_roll_gap = 11;                       // the least between two rows, for the fingers; what is left over goes there, and a little less than half as much behind the last row
// standing: some lanes may be narrower. Rows as [first roll, how many]
function bn_roll_wide(P, i, num) = let (w = bn_get("rolls", P, "wide"), k = bn_get("rolls", P, "narrow")) i < num - k ? w : bn_roll_thin(P);
function bn_roll_rows(P, W, num, n, m) = bn_get("rolls", P, "narrow") > 0 ? bn_rows([for (i = [0 : 1 : num - 1]) bn_roll_wide(P, i, num) + 1 + bn_get("rolls", P, "play") + bn_fin], W + bn_fin) : [for (j = [0 : m - 1]) [j * n, bn_clamp(num - j * n, 0, n)]];
// the most that go in: [side by side, front to back, every other row moved half a step]
function bn_roll_grid(P, W, D, h, o = true) = let (d = bn_get("rolls", P, "d")) bn_roll_way(P, h, o) != "stand" ? bn_round_grid([["d", bn_roll_big(P)], ["high", bn_get("rolls", P, "wide")], ["gap", 1.6 + bn_get("rolls", P, "play")]], W + 1, D + 1, 999) : [floor((W + bn_fin) / (bn_roll_lane(P) + bn_fin)), max(D + 0.5 >= d + 1.5 ? 1 : 0, floor((D + 4.5) / (d + bn_roll_gap))), 0];
function bn_plan_rolls(P, B, h) = let (kind = "rolls", d = bn_get(kind, P, "d"), w = bn_get(kind, P, "wide"), want = bn_get(kind, P, "count"), o = bn_loose(B) && bn_roll_open(P), s0 = bn_roll_strip(P, h, o), pl = bn_get(kind, P, "play"), flat = bn_roll_way(P, h, o) != "stand", open = o, W = B[2] - B[0], D0 = B[3] - B[1], dd = flat ? bn_roll_big(P) : d, q = bn_roll_pile(P, h, o), two = bn_roll_pairs(P, h, o), piles = ceil(want / q) - two,
        g0 = bn_roll_grid(P, W, D0, h, o), n0 = want > 0 ? ceil(piles / 2) : g0[0], mid = flat && open && s0 > 0 && g0[2] == 0 && g0[1] == 2 && (want == 0 || piles > g0[0]) && (n0 % 2 == 0 || D0 - 2 * dd >= 10),      // two rows: the words lie between them
        s = mid ? 0 : s0, D = D0 - s, g = bn_roll_grid(P, W, D, h, o), can = max(1, g[0]), all = q * bn_round_n(g),
        m = want > 0 ? min(concat([max(1, g[1])], [for (k = [1 : 1 : g[1]]) if (k * can - (g[2] == 1 ? floor(k / 2) : 0) >= piles) k])) : max(1, g[1]), n = want > 0 && g[2] == 0 ? bn_clamp(ceil(piles / m), 1, can) : can, num = want > 0 ? piles : max(1, all / q),
        base = [open ? [["clear", [B[0] - bn_wall, B[1] - bn_wall, B[2] + bn_wall, B[3] + bn_wall], 3.75]] : [["cell", B, 0, 3, 0.4, 0]], !open && s > 0 && (s > 12 || bn_label(P, kind, 0) != "")], wrong = concat(g[0] < 1 ? [["wide", flat ? dd + 2.4 : bn_roll_lane(P), W]] : [], g[1] < 1 ? [["deep", (flat ? dd + 2.4 : d + 1.5) + s, D + s]] : [], q * piles > all && all > 0 && (flat || bn_get(kind, P, "narrow") <= 0) ? [["count", want, all + two]] : []))
    flat ? let (hub = bn_roll_hub(P), big = hub >= 40, more = hub > 0 && !big && d >= 62 && bn_get(kind, P, "core") <= 0 ? floor(5 * min(bn_roll_step, h + 0.05 - q * (w + 0.1))) / 5 : 0, step = more >= 1.6 ? more : hub > 0 ? bn_roll_foot : 0, zh = bn_up(min(h, step + (big ? bn_clamp(0.25 * w + 1, 4, 13) : q > 1 ? 1.7 * w : bn_clamp(0.75 * w, 4, 18)))), zr = bn_up(min(h, bn_clamp(0.55 * w, 2.4, 13))), zt = hub > 0 ? max(zh, base[1] ? 8 : 0) : zr, p = dd + 2.4 + pl, half = g[2] == 2 ? 0.5 : 0, arcs = hub == 0 && d >= 40,
            px1 = n + half > 1 ? min(1.25 * p, (W + 1.2 - p) / (n - 1 + half)) : 0, py1 = m > 1 ? min(g[2] > 0 ? 1.1 * p : (mid ? 1.16 : 1.25) * p, (D + 1.2 - p) / (m - 1)) : 0, px = arcs && px1 > 0 && px1 < p + 2.5 ? p - 0.3 : px1, py = arcs && py1 > 0 && py1 < p + 2.5 ? p - 0.3 : py1,      // (rings that nearly touch share their walls)
            A = [for (j = [0 : m - 1], i = [0 : n - 1 - (g[2] == 1 && j % 2 == 1 ? 1 : 0)]) [(B[0] + B[2]) / 2 + (i - (n - 1 + half) / 2) * px + (g[2] > 0 && j % 2 == 1 ? px / 2 : 0), B[1] + s + D / 2 + (j - (m - 1) / 2) * py]], C = [for (k = [0 : min(len(A), num) - 1]) A[k]],
            nw = hub == 0 && want > 0 ? want - min(want, bn_get(kind, P, "narrow")) : 0, K = hub == 0 && want > 0 ? [for (k = [0 : len(C) - 1]) k < nw ? [w] : k < nw + two ? [bn_roll_thin(P), bn_roll_thin(P)] : [bn_roll_thin(P)]] : [for (c = C) [for (k = [1 : q]) w]], H = [for (l = K) step + len(l) * (l[0] + 0.1)], top = bn_most(H),
            Z = [for (k = [0 : len(C) - 1]) bn_up(min(h, max(4, H[k] - 0.6), (len(K[k]) - 1) * K[k][0] + (d < bn_roll_big(P) - 4.6 ? 16.4 : 13.4)))])
        [arcs ? bn_most(Z) : zt, base[0], concat([for (k = [0 : len(C) - 1]) let (c = C[k]) each hub > 0 ? [["hub", c[0], c[1], hub, zh, step, hub + (big ? 9 : 8), step > bn_roll_foot ? 35.4 - pl : 0]] : arcs ? concat([["arcs", c[0], c[1], dd + 1.2 + pl, bn_fin, Z[k]]], d < dd - 4.6 ? [["arcs", c[0], c[1], d + 1.2 + pl, bn_fin, min(3, Z[k])]] : []) : [["ring", c[0], c[1], d + 1.2 + pl, bn_fin, zr]]], base[1] ? [["ledge", B[0], B[2], B[1], 1, s, zt]] : []),
            big ? (bn_get(kind, P, "strip") > 0 ? [[C[0][0], C[0][1] + 9, 0, hub - 22, 10, bn_label(P, kind, 0), 0, 0]] : []) : mid ? [[(B[0] + B[2]) / 2, B[1] + D / 2, 0, n % 2 == 0 ? 38 : W - 5, 5, bn_label(P, kind, 0), 0, 0]] : s > 0 ? [[(B[0] + B[2]) / 2, open ? (B[1] + min([for (c = C) c[1]]) - dd / 2 - 1.8) / 2 : B[1] + s / 2 + 0.3, open ? 0 : zt, W - 5, s - 2.6, bn_label(P, kind, 0), 0, 0]] : [],
            [for (k = [0 : q + (two > 0 ? 1 : 0) - 1], i = [0 : len(C) - 1]) if (k < len(K[i]) && (hub == 0 || k * len(C) + i < max(1, want))) ["cyl", C[i][0], C[i][1], step + 0.1 + k * (K[i][0] + 0.1), d, K[i][0], 0, bn_roll_core(P)]], top, concat(wrong, top > h + bn_roll_slack ? [["high", top, h]] : [])]
    : let (R0 = bn_roll_rows(P, W, num, n, m), mr0 = len(R0), big = d >= 62 && d <= 76 ? 76 : bn_roll_up * d, sink = open ? bn_roll_sink : 0, p = bn_roll_lane(P) + bn_fin, zt = bn_up(min(h, bn_clamp(min(0.36 * d, 14 + 0.11 * d), 9, 32))), zb = bn_up(min(h, max(zt, min(0.58 * d, bn_roll_side * (0.67 * w + 1))))), zp = bn_up(min(zt, bn_clamp(0.27 * d + 0.6, min(0.36 * d, 12), 16))), r = d / 2, zq = min(sink + zp, big / 2), c = min(sqrt(zq * (big - zq)) + bn_roll_end + pl / 2, mr0 > 1 ? 99 : D / 2 - bn_fin - 0.4),
            R = R0, mr = mr0, I = [for (j = [0 : mr - 1]) [for (k = [0 : 1 : R[j][1] - 1]) R[j][0] + k]], F = [for (i = [0 : 1 : num - 1]) bn_roll_wide(P, i, num) + 1 + pl + bn_fin], E = [for (a = I) [for (k = [0 : len(a)]) len(a) == 0 ? 0 : bn_sum([for (i = a) F[i]], k)]], xm = (B[0] + B[2]) / 2, S = [for (e = E) xm - (bn_get(kind, P, "narrow") > 0 ? e[len(e) - 1] : bn_most([for (o = E) o[len(o) - 1]])) / 2], x0 = S[0],
            lead = max(r + 1, c + bn_fin + 0.5), gap = mr > 1 ? max(0, D - lead - (mr - 1) * d - r + bn_wall + bn_half) / (mr - 0.57) : 0, Y = [for (j = [0 : mr - 1]) B[1] + s + (mr > 1 ? lead + j * (d + gap) : D / 2)], sign = open && s > 0 && len([for (q = bn_get(kind, P, "labels")) if (q != "") 1]) > 0, yf = Y[0] - c - bn_fin, out = sign ? bn_clamp(r - c - bn_fin, 0, max(0, yf - B[1] - s)) : 0, ends = bn_get(kind, P, "ends") > 0, shelf = ends && (sign || base[1]) && F[0] >= 26, grv = 0.6 + sqrt(max(0, sink * (d + 2 - sink))),
            X = [for (j = [0 : mr - 1]) [for (k = [0 : 1 : len(I[j]) - 1]) S[j] + (E[j][k] + E[j][k + 1]) / 2]], slit = [for (k = [0 : 1 : len(I[0]) - 1]) X[0][k] + (shelf ? F[I[0][k]] / 2 - 4 : 0)], xe = [for (j = [0 : mr - 1]) S[j] + E[j][len(E[j]) - 1]])
        [max(zt, zb), concat(base[0], [for (j = [0 : mr - 1]) for (k = [0 : 1 : (sink > 0 ? len(I[j]) : 0) - 1]) ["cell", [S[j] + E[j][k] + bn_fin / 2, Y[j] - grv, S[j] + E[j][k + 1] - bn_fin / 2, Y[j] + grv], -sink, 0.6, 0, 0]]), concat([for (j = [0 : mr - 1]) if (len(I[j]) > 0) each concat([for (e = E[j]) ["fin", "y", Y[j] - c - (sign && j == 0 ? bn_fin : 3), Y[j] + c + 3, S[j] + e, bn_fin, zt, min(zt, max(4, 0.12 * d)), zb]], [for (v = [-1, 1]) ends && v == ((sign || base[1]) && j == 0 ? 1 : -1) && !(shelf && j == 0) ? ["rail", S[j], xe[j], Y[j] + v * (c + bn_fin / 2), bn_fin, zp, X[j]] : ["fin", "x", S[j], xe[j], Y[j] + v * (c + bn_fin / 2), bn_fin, zp, zp]])], base[1] ? [shelf ? ["shelf", B[0], B[2], B[1], 1, s, zt, slit] : ["ledge", B[0], B[2], B[1], 1, s, zt]] : sign ? [shelf ? ["shelf", x0, xe[0], yf + 0.3, -1, s + out + 0.3, zp, slit] : ["ledge", x0, xe[0], yf + 0.3, -1, s + out + 0.3, zp]] : []),
            s > 0 && shelf ? [for (k = [0 : 1 : len(slit) - 1]) let (a = k > 0 ? slit[k - 1] + 3 : x0 + 0.6, e = slit[k] - 3) [(a + e) / 2, open ? yf - out - s / 2 - 0.4 : B[1] + s / 2 + 0.3, open ? zp : zt, e - a, s - 2.6, bn_label(P, kind, k), 0, k]]
            : s > 0 ? [[open ? (x0 + xe[0]) / 2 : xm, open ? yf - out - s / 2 - 0.4 : B[1] + s / 2 + 0.3, open ? zp : zt, open ? xe[0] - x0 - 4 : W - 5, s - 2.6, bn_label(P, kind, 0), 0, 0]] : [],
            [for (j = [0 : mr - 1]) for (k = [0 : 1 : len(I[j]) - 1]) let (u = bn_roll_wide(P, I[j][k], num)) ["xcyl", X[j][k] - u / 2, X[j][k] + u / 2, Y[j], r - sink + 0.1, d, bn_roll_core(P)]], d - sink, concat(wrong, mr > max(1, g[1]) ? [["count", want, mr]] : [], d - sink > h + bn_roll_slack ? [["high", d - sink, h]] : [])];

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
function bn_ok(kind, P, w, d, h, o = 0) = len([for (q = bn_plan(kind, P, o > 0 && kind == "rolls" ? bn_room(w, d) : bn_room(w, d, [bn_edge, bn_edge, bn_edge, bn_edge]), h)[6]) if (q[0] != "high") 1]) == 0;
function bn_least(kind, P, h, mw = 8, md = 8, o = 0) = let (F = [for (a = [1 : mw], b = [1 : md]) if (bn_ok(kind, P, a, b, h, o)) [a * b * 100 + 40 * abs(a - b) + (a > b ? 5 : 0), a, b]], m = len(F) > 0 ? min([for (f = F) f[0]]) : 0) len(F) > 0 ? [for (f = F) if (f[0] == m) [f[1], f[2]]][0] : [0, 0];
// the height a bin gets when none is asked for, over its floor
function bn_kind_h(kind) = kind == "plain" ? 21 - bn_floor : kind == "parts" ? 19 - bn_floor : 200;
// the room over the floor of a bin that is u steps of 7 high; 0: as low as it can be. Rolls may also use the 4.4 of the drawer's edge, if no bin stands on this one
function bn_high(kind, P, u) = u > 0 ? u * 7 - bn_floor + (kind == "rolls" && bn_roll_open(P) ? 4.4 : 0) : bn_kind_h(kind);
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
