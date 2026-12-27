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
//             ["light", box]                            hollow feet are only wanted here
//             ["low", z]                                the block itself is only this high; adds may stand up to the plan's height
//             ["trough", box, z, corner, fillet, back]  a compartment whose floor runs up in a curve at the back
//             ["pocket", points, z, ears]               a pocket with a wide mouth; ears: [x, y] where a square corner of a thing gets room
//             ["bay", [x, y], half the length, reach on both sides, z, turn]    a round trough for thumb and finger across a thing
//   adds      ["comb", x0, x1, y, thickness, slope, top, notches]   notches: [[x, width, bottom, 0 slot | 1 round, lean]]; slope: mm to the back per mm to the right
//             ["cradle", x0, x1, y, depth, x, width, z of its bottom at y, rise for each mm to the back, top, 1 round | 0 flat]    a pad with a place for one tool
//             ["tip", x0, x1, y0, y where its slope begins, y1, x, width, z of its bottom there, rise for each mm to the back, top, y of the wall behind the slope]    a pad for a tool's thin end. Its bottom goes up at the end (the end is y1, in front of or behind y0)
//             ["shadow", points]                        a thin raised line on the floor in the shape of the thing: an empty place shows what is missing
//             ["ledge", x0, x1, y, 1 from the front wall | -1 from the back wall, depth, top]
//             ["sheath", x, y of the cup for the handle's end, y where the slot starts, y of its end, slot, handle, top, lean]    two walls that hide a blade from heel to point
//             ["seat", x, y, handle, z where the handle lies, top of its back, lean]    where the end of a knife's handle lies
//             ["bar", x0, x1, y, z]                     a smooth bump across the floor: press one end of what lies on it and the other end comes up
//   texts     [x, y, z, room x, room y, text, turn, which, 1: on one line with its neighbors]          which: number of the label it belongs to
//   things    ["box", box, z, height, lean] ["cyl", x, y, z, d, height, sides] ["ycyl", x, y0, y1, z of the axis, d] ["xcyl", x0, x1, y, z, d]
//             ["tilt", x, y0, y1, z, width, height, leaning to the right, how far up from there]
//             ["rod", x, y0, z of the axis there, y1, z of the axis there, d]    a round one that lies at a slant
//   warnings  ["wide" | "deep" | "high" | "count", what it needs, what there is]
bn_kinds = concat(["plain", "parts", "lanes", "tools", "wrenches", "knives", "hexkeys", "grooves", "sizes", "rounds", "upright", "rolls", "trace"]);      // only ever add at the end
function bn_defaults(kind) =
    kind == "plain" ? [["nx", 1], ["ny", 1], ["xs", []], ["ys", []], ["join", []], ["curve", 14]] :
    kind == "parts" ? [["nx", 2], ["ny", 2], ["round", 14]] :
    // [name, how many, length, width, height of the first, more for each one on top]
    kind == "lanes" ? [["items", [["Knives", 6, 230, 22, 10, 4], ["Forks", 6, 205, 28, 18, 5], ["Spoons", 6, 205, 45, 22, 5]]], ["dip", 1], ["lift", 1]] :
    kind == "tools" ? [["count", 5], ["handle", 34], ["length", 220], ["shortest", 180], ["shaft", 10], ["way", "round"], ["high", 52], ["items", []], ["outline", 0]] :
    // a number: a combination wrench of that size; or [label, length, head width, other end's width, head thickness, shank width, shank thickness]
    kind == "wrenches" ? [["sizes", [19, 17, 15, 14, 13, 12, 11, 10, 9, 8]], ["way", "edge"], ["longest", 0], ["light", 1]] :
    // items: [name, whole length, length of the blade, its height, thickness of the handle]; if it is empty, `count` knives
    kind == "knives" ? [["count", 5], ["handle", 21], ["length", 310], ["blade", 50], ["shortest", 190], ["lean", 0], ["items", []], ["light", 1]] :
    kind == "hexkeys" ? [["sizes", [8, 6, 5, 4, 3, 2.5, 2, 1.5]], ["arm", 0]] :
    // sizes: drills of these diameters; or, if it is empty, `count` things of the same size
    kind == "grooves" ? [["sizes", []], ["count", 8], ["d", 12], ["length", 150], ["unit", ""]] :
    // [label, diameter, height]
    kind == "sizes" ? [["drive", 0.25], ["sizes", [4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13]], ["items", []]] :
    kind == "rounds" ? [["d", 14.5], ["high", 50.5], ["count", 0], ["sides", 0], ["way", "stand"], ["hold", 0], ["gap", 1.4], ["strip", 7.6]] :
    kind == "upright" ? [["wide", 64], ["high", 89], ["thick", 18], ["count", 4], ["lean", 10], ["hold", 0], ["strip", 7.6]] :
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
// The walls dip where the handles are. A smooth bar under the handles: press the end of the last fork and it comes up. The floor runs up at the back, so that nothing slides far and a cloth gets everything out
function bn_lanes(I, D, i = 0) = i >= len(I) ? [] : i + 1 < len(I) && I[i][2] + I[i + 1][2] + 10 + bn_wall <= D ? concat([[i, i + 1]], bn_lanes(I, D, i + 2)) : concat([[i]], bn_lanes(I, D, i + 1));
// piles beside each other in one lane: as few as the height allows
function bn_piles(k, h, m = 1) = m >= k[1] || m >= 4 || bn_pile_h(k, m) <= h ? m : bn_piles(k, h, m + 1);
function bn_pile_h(k, m) = k[4] + (ceil(max(1, k[1]) / m) - 1) * k[5];
function bn_lane_w(I, M, l) = bn_most([for (k = l) I[k][3] * M[k] + 3 * (M[k] - 1)]) + 5;
// what is left over goes to the narrow lanes first: the level that they are filled up to
function bn_level(Q, S, a, b, i = 24) = i <= 0 ? a : let (m = (a + b) / 2) bn_sum([for (q = Q) max(q, m)], len(Q)) > S ? bn_level(Q, S, a, m, i - 1) : bn_level(Q, S, m, b, i - 1);
function bn_same(E, i) = i + 1 < len(E) && E[i + 1] == E[i] ? bn_same(E, i + 1) : i;      // the last one of a run of equal ones
function bn_plan_lanes(P, B, h) = let (kind = "lanes", I = bn_get(kind, P, "items"), s = bn_get(kind, P, "strip"), D = B[3] - B[1] - s, N = bn_lanes(I, D), n = len(N), M = [for (k = I) bn_piles(k, h)], top = bn_most([for (i = [0 : len(I) - 1]) bn_pile_h(I[i], M[i])]),
        many = bn_most([for (i = [0 : len(I) - 1]) (ceil(I[i][1] / M[i]) - 1) * I[i][5]]), lift = bn_get(kind, P, "lift") > 0 && min([for (l = N) I[l[0]][2]]) >= 120, hb = bn_up(min(h, max(16, min(top, many + (lift ? 13 : 6))))), t = bn_div(hb), Qm = [for (l = N) bn_lane_w(I, M, l)], W = B[2] - B[0], room = W - (n - 1) * t,
        // the two outer lanes: wide enough for a finger beside a handle, also when a bin as high stands next to this one
        Qw = [for (i = [0 : n - 1]) i == 0 || i == n - 1 ? max(Qm[i], 2 * bn_reach + 13) : Qm[i]], Q0 = bn_sum(Qw, n) <= room ? Qw : Qm, need = bn_sum(Q0, n), y0 = B[1], y1 = B[3],
        v = bn_level(Q0, room, 0, room), Q = need > room ? Q0 : [for (q = Q0) max(q, v)], X = [for (i = [0 : n - 1]) B[0] + bn_sum(Q, i) + i * t],
        // where a lane ends at a wall because its things are much shorter: behind it is one long compartment for small things. 0: the lane goes to the back
        E0 = [for (l = N) let (e = y0 + s + I[l[0]][2] + 8) len(l) == 1 && y1 - e - t >= 18 ? e : 0], E = [for (e = E0) e > 0 ? bn_most([for (g = E0) if (abs(g - e) < 14 && y1 - g - t >= 18) g]) : 0],
        // [x0, y0, x1, y1, which, how far the floor runs up at the back]
        C = [for (i = [0 : n - 1]) each let (a = X[i], b = i == n - 1 ? B[2] : X[i] + Q[i], l = N[i]) len(l) == 1 ? (E[i] > 0 ? concat([[a, y0, b, E[i], l[0], 5]], i > 0 && E[max(0, i - 1)] == E[i] ? [] : [[a, E[i] + t, let (j = bn_same(E, i)) j == n - 1 ? B[2] : X[j] + Q[j], y1, -1, 5]]) : [[a, y0, b, y1, l[0], bn_clamp(y1 - y0 - s - I[l[0]][2], 5, 0.7 * hb)]])
            : let (m = y0 + s + I[l[0]][2] + 5 + (D - I[l[0]][2] - I[l[1]][2] - 10 - t) / 2) [[a, y0, b, m, l[0], 5], [a, m + t, b, y1, l[1], 5]]],
        far = bn_most([for (l = N) I[l[0]][2]]), near = min([for (l = N) I[l[0]][2]]), bar = y0 + s + 0.34 * near, dy = y0 + s + 0.3 * far, open = bn_get(kind, P, "lip") > 0 || bn_get(kind, P, "front") != "" ? 1 : -2)
    [hb, concat([for (c = C) ["trough", [c[0], c[1], c[2], c[3]], 0, 5, min(6, (c[2] - c[0]) / 4), c[5]]],
            bn_get(kind, P, "dip") > 0 ? [["dip", "x", B[0] + open, B[2] - open, dy, 0.3 * far - 4, min(0.6 * hb, 12)]] : []),
        concat(s > 0 ? [["ledge", B[0], B[2], y0, 1, s, hb]] : [], lift ? [for (c = C) if (c[1] < y0 + 1) ["bar", c[0], c[2], bar, 7]] : []),
        s > 0 ? [for (i = [0 : n - 1]) [X[i] + Q[i] / 2, y0 + s / 2, hb, Q[i] - 3, s - 3, len(N[i]) == 1 ? I[N[i][0]][0] : str(I[N[i][0]][0], " / ", I[N[i][1]][0]), 0, i]] : [],
        [for (c = C) if (c[4] >= 0) each let (k = I[c[4]], m = M[c[4]], w = m * k[3] + 3 * (m - 1), y = c[1] < y0 + 1 ? y0 + max(s + 1, 2.6) : c[1] + 2.6) [for (j = [0 : m - 1]) let (x = (c[0] + c[2]) / 2 - w / 2 + (j + 0.5) * k[3] + 3 * j) ["box", [x - k[3] / 2, y, x + k[3] / 2, y + k[2]], 2, bn_pile_h(k, m) - 2, 0]]],
        top, concat(need > room ? [["wide", need + (n - 1) * t, W]] : [], far + (s > 0 ? 3.6 : 5.2) > D ? [["deep", far + (s > 0 ? 3.6 : 5.2) + s, D + s]] : [], top > h ? [["high", top, h]] : [])];

// a small open tray where nothing else is: the biggest of these boxes, if fingers fit into it
function bn_spare(R) = let (S = [for (b = R) let (x = b[2] - b[0], y = b[3] - b[1]) x < 20 || y < 20 ? 0 : x * y], m = bn_most(S)) m > 0 ? [for (i = [0 : len(R) - 1]) if (S[i] == m) ["cell", R[i], 0, 4, 3, 0]] : [];

// ---------------------------------------------------------------- racks: things side by side on two or three low combs, free to grab between them. n places of width w[i], spread over the room
function bn_spread(w, W) = let (n = len(w), more = (W - bn_sum(w, n)) / (n + 1)) [for (i = [0 : n - 1]) bn_sum(w, i) + w[i] / 2 + max(0, more) * (i + 1)];
bn_reach = 14.8;                        // room for one finger beside a thing, the least
// ---- screwdrivers and pliers: head to tail, each in two cradles of its own size. A screwdriver's thin end lies low beside the neighbours' handles, so there is room for fingers. A place for each word in front
// [name, whole length, how thick the handle is (pliers: how thick they are), screwdrivers: length of the handle, 0: usual; pliers: how wide]
function bn_tools(P) = let (kind = "tools", I = bn_get(kind, P, "items"), n = max(1, bn_get(kind, P, "count")), L = bn_get(kind, P, "length"), q = min(L, bn_get(kind, P, "shortest")), w = bn_get(kind, P, "way") == "round" ? 0 : bn_get(kind, P, "high"))
    len(I) > 0 ? [for (i = [0 : len(I) - 1]) let (k = I[i]) [k[0] != "" ? k[0] : bn_label(P, kind, i), k[1], k[2], len(k) > 3 && k[3] > 0 ? k[3] : w]] : [for (i = [0 : n - 1]) [bn_label(P, kind, i), n > 1 ? L - (L - q) * i / (n - 1) : L, bn_get(kind, P, "handle"), w]];
// how long a handle is: 83 longer than it is thick. Makers' tables: 101 at 18, 104 at 23, 111 at 30, 118 at 36, 124 at 41
function bn_grip(k) = k[3] > 0 ? min(k[3], k[1] - 20) : min(83 + k[2], 0.7 * k[1]);
function bn_plan_tools(P, B, h) = let (way = bn_get("tools", P, "way")) way == "edge" ? bn_plan_tools_edge(P, B, h) : way == "flat" ? bn_plan_tools_flat(P, B, h) : bn_plan_tools_round(P, B, h);
// where they lie: M: how far each is from the one before it, V: how wide they are at the handles. Between two that lie the same way there is room for a finger
function bn_tool_x(M, V, X = []) = let (i = len(X)) i >= len(V) ? X : bn_tool_x(M, V, concat(X, [i == 0 ? 0 : max(X[i - 1] + M[i - 1], i > 1 ? X[i - 2] + (V[i - 2] + V[i]) / 2 + bn_reach : 0)]));
// a row X (from its first middle) in the room between a and b: what is left over goes between them; if there is too little, they come closer
function bn_tool_row(X, a, b) = let (n = len(X), w = X[n - 1], more = b - a - w) [for (i = [0 : n - 1]) more >= 0 ? a + X[i] + more * (i + 1) / (n + 1) : a + (n > 1 ? X[i] * max(0, b - a) / max(1, w) : 0)];
// a pad under one thing: w: how wide the thing's place is, z: its bottom at y, k: how much it rises for each mm to the back, sides up to top. Beside the bin's wall it joins the wall
bn_side = 3;                          // how thick a pad's sides are
function bn_cradle(B, x, y, w, z, k, top, round, side = bn_side) = let (a = x - w / 2 - side, b = x + w / 2 + side) ["cradle", a < B[0] + 3 ? B[0] - 0.6 : a, b > B[2] - 3 ? B[2] + 0.6 : b, y, 12, x, w, z, k, top, round];
// the pad for a thin end. The end lies on a slope that begins under tools 2 shorter and runs on to tools `more` longer; behind it stands a low wall. So a tool leans with its handle against the bin's wall, whatever maker it is from.
// (A thick handle nearly lies on the floor, so its tip cannot go lower for a shorter tool, only higher for a longer one)
// e: where the handle ends, u: 1 it lies in front, -1 at the back; L: how long the tool is, z: its underside there
bn_slope = 0.5;                         // how steep
function bn_tip(B, x, e, u, L, more, w, z, k, top, side, front) = let (d = min(1.2, z - 0.6), a = x - w / 2 - side, b = x + w / 2 + side, y = e + u * (L - d / bn_slope + 0.2), y1 = e + u * (L + more), y2 = y1 + 2.4 * u) ["tip", a < B[0] + 3 ? B[0] - 0.6 : a, b > B[2] - 3 ? B[2] + 0.6 : b, y - 8 * u, y, u > 0 ? min(y2, B[3] + 0.6) : max(y2, front), x, w, z - d - 0.1, -u * k, top, y1];
// words for n places at X (from the left), each as wide as its place
function bn_place_words(kind, P, B, s, z, X, N = []) = let (n = len(X), Q = [for (i = [0 : 1 : n - 1]) len(N) > i ? N[i] : bn_label(P, kind, i)], l = [for (q = Q) 2 + len(q)],
        // two words share the room between their things by how long they are; no word goes further than 3 from the middle of its thing
        E = [for (i = [0 : n]) i == 0 ? 0 : i == n ? B[2] - B[0] : X[i - 1] + (X[i] - X[i - 1]) * l[i - 1] / (l[i - 1] + l[i])]) s <= 0 ? [] : [for (i = [0 : n - 1]) let (a = max(E[i], 2 * X[i] - E[i + 1] - 6), b = min(E[i + 1], 2 * X[i] - E[i] + 6)) [B[0] + (a + b) / 2, B[1] + s / 2, z, b - a - 3, s - 3, Q[i], 0, i, 1]];
// the two outer walls are lower between the pads in front and at the back. Not too low in a deep bin: between two feet the floor is only 1 thick, so these walls alone keep it from bending when it is lifted out full
function bn_side_dips(kind, P, B, hb, ya, yb) = let (half = (yb - ya) / 2, low = bn_clamp(6 + (B[3] - B[1] - 170) / 14, 6, 13)) bn_get(kind, P, "lip") > 0 || bn_get(kind, P, "front") != "" || hb < 9 || half < 26 || hb < low + 2 ? [] : [for (x = [[B[0] - 3, B[0] + 1], [B[2] - 1, B[2] + 3]]) ["dip", "x", x[0], x[1], (ya + yb) / 2, 24, low, half - 24]];
// the drawer above shuts 1 mm over a bin of the drawer's full height. How high that is over the floor, in the lowest drawer that takes things up to top
function bn_lid(top) = 7 * ceil((top + bn_floor - 4.4) / 7 - 0.01) + 5.4 - bn_floor;
// a pad is wider than the number says: a handle 3 thicker still lies down in it. Less for thin ones, which would roll
function bn_tool_room(v) = min(4, 1 + v / 9);
// how far the handle a has to be from the thin end (f thick) of b beside it: past b's pad, or, where b reaches as far as a's own pad, one wall between the two
function bn_tool_gap(a, b, f, D) = (a[2] + f) / 2 + max(bn_tool_side(b[2]) + (1 + bn_tool_room(b[2])) / 4 + 0.28, b[1] > D - 34 ? bn_tool_side(a[2]) + bn_tool_room(a[2]) / 2 + (1 + bn_tool_room(b[2])) / 4 + 0.15 : 0);
function bn_tip_more(v) = v < 20 ? 5 : 11;      // so much longer than planned a tool may be
function bn_tool_side(v) = v < 20 ? 2.4 : bn_side;
function bn_plan_tools_round(P, B, h) = let (kind = "tools", T = bn_tools(P), n = len(T), pl = bn_get(kind, P, "play"), s = bn_get(kind, P, "strip"), D = B[3] - B[1], y0 = B[1] + s + 1, y1 = B[3] - 1, L = bn_most([for (k = T) k[1]]), V = [for (k = T) k[2]], G = [for (k = T) bn_grip(k)], F = [for (k = T) min(bn_get(kind, P, "shaft"), max(3, 0.28 * k[2]))], fm = bn_most(F),
        // two neighbours: a handle beside a thin end, or beside a handle where the bin is short
        M = [for (i = [0 : 1 : n - 2]) max(G[i] + G[i + 1] > y1 - y0 - 2 ? (V[i] + V[i + 1]) / 2 + 2 : 0, bn_tool_gap(T[i], T[i + 1], F[i + 1], y1 - y0), bn_tool_gap(T[i + 1], T[i], F[i], y1 - y0))],
        at = [for (g = G) min(0.45 * g, 40)], keep = [for (d = V) min(6, 0.4 * d)],
        // slant: so much that a finger beside a handle is over the neighbour's thin end
        A = [for (i = [0 : n - 1]) bn_clamp((fm / 2 + 5 - V[i] / 2 + keep[i]) / max(20, T[i][1] - 2 * at[i]), 0, 0.12)], zt = [for (i = [0 : n - 1]) max(F[i] / 2 + 2.6, V[i] / 2 + 0.6 - (T[i][1] - G[i]) * A[i])], zb = [for (i = [0 : n - 1]) zt[i] + T[i][1] * A[i]],
        top = bn_most([for (i = [0 : n - 1]) zb[i] + V[i] / 2]),
        // a pad's sides reach so high that nothing gets out under the drawer above
        keepin = [for (i = [0 : n - 1]) bn_lid(top) - V[i] - 14 * A[i] + 1.2], hb = bn_up(min(h, bn_most([for (i = [0 : n - 1]) max(zb[i], zb[i] - V[i] / 2 + 6, keepin[i], zt[i] - F[i] / 2 + bn_slope * bn_tip_more(V[i]) + 2)]))),
        // the outer ones: over the edge, if they are thick enough, else with a finger's room inside
        out = [for (i = [0, n - 1]) V[i] / 2 + (zb[i] - at[i] * A[i] + V[i] / 2 - keep[i] - 3 >= hb ? 1.5 : V[i] < 14 ? bn_reach : 11.4)], X0 = bn_tool_x(M, V), need = X0[n - 1] + out[0] + out[1], X = bn_tool_row(X0, B[0] + out[0], B[2] - out[1]))
    [hb, concat([["cell", B, 0, 3, 2, 0]], bn_side_dips(kind, P, B, hb, y0 + 24, y1 - 24)),
        concat([for (i = [0 : n - 1]) each let (b = i % 2 == 1, u = b ? -1 : 1, e = b ? y1 : y0, z = zb[i] - 14 * A[i], m = bn_tool_side(V[i])) [
                bn_cradle(B, X[i], e + u * 14, V[i] + bn_tool_room(V[i]) + pl, z - V[i] / 2 - 0.1, -u * A[i], min(hb, bn_up(z + max(3, 0.05 * V[i] + 1, keepin[i] - z))), 1, m),
                bn_tip(B, X[i], e, u, T[i][1], bn_tip_more(V[i]), F[i] + (1 + bn_tool_room(V[i])) / 2 + pl, zt[i] - F[i] / 2, A[i], min(hb, bn_up(max(zt[i] - F[i] / 2 + bn_slope * bn_tip_more(V[i]) + 2, keepin[i] + (14 - G[i]) * A[i]))), m, y0 - 1.4)]], bn_get(kind, P, "outline") == 0 || bn_get(kind, P, "light") > 0 ? [] : [for (i = [0 : n - 1]) let (x = X[i], b = i % 2 == 1 ? y1 : y0, u = i % 2 == 1 ? -1 : 1, v = V[i] / 2, f = F[i] / 2, g = b + u * G[i], e = b + u * T[i][1]) ["shadow", [[x - v, b], [x + v, b], [x + v, g], [x + f, g], [x + f, e], [x - f, e], [x - f, g], [x - v, g]]]], s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, hb]] : []),
        bn_place_words(kind, P, B, s, hb, [for (x = X) x - B[0]], [for (k = T) k[0]]),
        [for (i = [0 : n - 1]) each let (x = X[i], b = i % 2 == 1 ? y1 : y0, u = i % 2 == 1 ? -1 : 1, g = G[i], z = zb[i]) [["rod", x, b, z, b + u * g, z - g * A[i], V[i]], ["rod", x, b + u * g, z - g * A[i], b + u * T[i][1], zt[i], F[i]]]],
        top, concat(need > B[2] - B[0] ? [["wide", need, B[2] - B[0]]] : [], L + 2.5 + s > D ? [["deep", L + 2.5 + s, D]] : [], top > h ? [["high", top, h]] : [])];
// ---- pliers, flat, taking turns: the narrow head of one lies beside the wide handles of the next. The handles lie between two posts that keep them closed
// how wide pliers are, by the way from their nose: [share of the length, share of the width]
bn_plier = [[0, 0.2], [0.24, 0.52], [0.34, 0.52], [0.58, 0.9], [0.72, 1], [1, 0.86]];
// how far apart two must be that lie head to tail in a room D deep
function bn_plier_apart(a, b, D) = bn_most([for (i = [0 : 25]) let (y = i / 25 * a[1], v = (y - D + b[1]) / b[1]) (bn_look(bn_plier, 1 - y / a[1], 1) * a[3] + (v < 0 || v > 1 ? 0 : bn_look(bn_plier, v, 1) * b[3])) / 2]) + 3.6;
// thin ones are taken between two fingers, not from above: somewhere between the joint and the end they need 20 beside them, where the neighbor is narrow or ends
function bn_plier_reach(a, b, D) = a[2] >= 16 ? 0 : min([for (i = [0 : 12]) let (t = 0.4 + 0.04 * i, y = D - t * a[1]) (bn_look(bn_plier, t, 1) * a[3] + bn_most([for (o = [-9, 0, 9]) let (v = (y + o) / b[1]) v > 1 ? -99 : bn_look(bn_plier, max(0, v), 1) * b[3]])) / 2]) + 21;
// the outline of pliers that lie at x with the handles in front, or at the back (b)
function bn_plier_at(k, x, b, y0, y1) = let (C = [for (q = bn_plier) [(b ? 0.5 : -0.5) * q[1] * k[3], b ? y1 - k[1] + q[0] * k[1] : y0 + k[1] - q[0] * k[1]]]) concat([for (q = C) [x + q[0], q[1]]], [for (j = [len(C) - 1 : -1 : 0]) [x - C[j][0], C[j][1]]]);
function bn_plan_tools_flat(P, B, h) = let (kind = "tools", T = bn_tools(P), n = len(T), pl = bn_get(kind, P, "play"), s = bn_get(kind, P, "strip"), D = B[3] - B[1], y0 = B[1] + s + 1, y1 = B[3] - 1, L = bn_most([for (k = T) k[1]]), V = [for (k = T) k[3]],
        M = [for (i = [0 : 1 : n - 2]) max(bn_plier_apart(T[i], T[i + 1], y1 - y0), bn_plier_apart(T[i + 1], T[i], y1 - y0), bn_plier_reach(T[i], T[i + 1], y1 - y0), bn_plier_reach(T[i + 1], T[i], y1 - y0))], X0 = bn_tool_x(M, V), need = X0[n - 1] + (V[0] + V[n - 1]) / 2 + 6, X = bn_tool_row(X0, B[0] + V[0] / 2 + 3, B[2] - V[n - 1] / 2 - 3),
        // fingers go under them
        z = 5.2, thick = bn_most([for (k = T) k[2]]), post = min(h, max(z + 0.5 * thick, bn_lid(z + thick) - min([for (k = T) k[2]]) + 1)), hb = bn_up(post))
    [hb, concat([["cell", B, 0, 3, 2, 0]], bn_side_dips(kind, P, B, hb, y0 + 0.13 * L + 10, y1 - 0.13 * L - 10)),
        concat([for (i = [0 : n - 1], j = [0, 1]) let (k = T[i], a = j == 0 ? 0.13 * k[1] : 0.66 * k[1] + 4, w = j == 0 ? k[3] + 2 : bn_look(bn_plier, 1 - (a - 4) / k[1], 1) * k[3] + 2.4) bn_cradle(B, X[i], i % 2 == 1 ? y1 - a : y0 + a, w + pl, z - 0.1, 0, hb, 0)], bn_get(kind, P, "outline") == 0 || bn_get(kind, P, "light") > 0 ? [] : [for (i = [0 : n - 1]) ["shadow", bn_plier_at(T[i], X[i], i % 2 == 1, y0, y1)]], s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, hb]] : []),
        bn_place_words(kind, P, B, s, hb, [for (x = X) x - B[0]], [for (k = T) k[0]]),
        [for (i = [0 : n - 1]) ["poly", bn_plier_at(T[i], X[i], i % 2 == 1, y0, y1), z, T[i][2]]],
        z + thick, concat(need > B[2] - B[0] ? [["wide", need, B[2] - B[0]]] : [], L + 2.5 + s > D ? [["deep", L + 2.5 + s, D]] : [], z + thick > h ? [["high", z + thick, h]] : [])];
function bn_plan_tools_edge(P, B, h) = let (kind = "tools", T = bn_tools(P), n = len(T), pl = bn_get(kind, P, "play"), s = bn_get(kind, P, "strip"), L = bn_most([for (k = T) k[1]]), H = bn_most([for (k = T) k[3]]), W = B[2] - B[0], D = B[3] - B[1], y0 = B[1] + s + (s > 0 ? 1 : 2), sum = bn_sum([for (k = T) k[2]], n),
        X = bn_spread([for (k = T) k[2] + 3.6], W), zt = bn_up(min(h, bn_clamp(0.42 * H, 12, 30))), need = sum + (n + 1) * bn_reach, q = min([for (k = T) k[1]]))
    [zt, [["cell", B, 0, 3, 2, 0]],
        concat([for (y = [y0 + 0.2 * q, y0 + 0.68 * q]) ["comb", B[0], B[2], y, 6, 0, zt, [for (i = [0 : n - 1]) [B[0] + X[i], T[i][2] + 1.4 + pl, 0, 0, 0]]]], s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, zt]] : []),
        bn_place_words(kind, P, B, s, zt, X, [for (k = T) k[0]]), [for (i = [0 : n - 1]) ["box", [B[0] + X[i] - T[i][2] / 2, y0, B[0] + X[i] + T[i][2] / 2, y0 + T[i][1]], 0.1, T[i][3], 0]],
        H, concat(need > W ? [["wide", need, W]] : [], L + 3 + s > D ? [["deep", L + 3 + s, D]] : [], H > h ? [["high", H, h]] : [])];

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

// ---- kitchen knives: every blade stands in a sheath of its own, from heel to point and up to its back, whether the others are there or not. Only handles can be touched.
// The edge hangs free: the knife lies with the end of its handle in a seat and with the start of its blade on one narrow round bar. In a low drawer they lean over
// what the handle and the neck take up, if only the whole length is known. Makers' tables: 109 of 189, 116 of 220, 135 of 335, 144 of 344
function bn_neck(L) = min(0.6 * L, 67 + 0.22 * L);
function bn_knives(P) = let (kind = "knives", I = bn_get(kind, P, "items"), n = bn_get(kind, P, "count"), L = bn_get(kind, P, "length"), q = min(L, bn_get(kind, P, "shortest"))) len(I) > 0 ? [for (k = I) [k[0], k[1], len(k) > 2 ? min(k[2], k[1] - 40) : k[1] - bn_neck(k[1]), len(k) > 3 ? k[3] : 50, len(k) > 4 ? k[4] : 21]]
    : [for (i = [0 : n - 1]) let (l = n > 1 ? L - (L - q) * i / (n - 1) : L) ["", l, l - bn_neck(l), bn_get(kind, P, "blade"), bn_get(kind, P, "handle")]];
function bn_haft(d) = 1.1 * d + 6;      // how high a handle is, by its thickness
bn_edge_z = 2.6;                        // the bar that carries a blade; between it and the point the edge hangs over the floor
function bn_knife_z(k) = max(bn_edge_z, bn_haft(k[4]) + 2 - k[3]);
function bn_knife_top(k, a) = (bn_knife_z(k) + max(k[3], bn_haft(k[4])) + 1.2) * cos(a) + k[4] / 2 * sin(a);
function bn_plan_knives(P, B, h) = let (kind = "knives", K = bn_knives(P), n = len(K), pl = bn_get(kind, P, "play"), s = bn_get(kind, P, "strip"), W = B[2] - B[0], D = B[3] - B[1], y0 = B[1] + s + (s > 0 ? 0.6 : 0.4), least = bn_get(kind, P, "lean"),
        // as upright as the height allows
        G = [for (a = [least : 5 : 40]) if (bn_most([for (k = K) bn_knife_top(k, a)]) <= h) a], a = len(G) > 0 ? G[0] : max(least, 40), top = bn_most([for (k = K) bn_knife_top(k, a)]), zt = bn_up(min(h, top)), shift = bn_knife_top(K[n - 1], a) * tan(a), Q = [for (k = K) k[4] / cos(a)], sum = bn_sum(Q, n), need = sum + (n + 1) * bn_reach + shift,
        g = max(0, (W - sum - shift) / (n + 1)), X = [for (i = [0 : n - 1]) B[0] + g * (i + 1) + bn_sum(Q, i) + Q[i] / 2], w = 5 + pl, L = bn_most([for (k = K) k[1]]), low = bn_get(kind, P, "lip") > 0 || bn_get(kind, P, "front") != "" ? zt : min(zt, 13))
    [zt, [["low", low], ["cell", B, 0, 3, 2, 0], ["light", [B[0] + 1, min([for (k = K) y0 + k[1] - k[2]]) + 20, B[2] - 1, B[3] - 1]]],
        concat([for (i = [0 : n - 1]) each let (k = K[i], x = X[i], z = bn_knife_z(k), b = y0 + 3.2 + k[1] - k[2], u = z + k[3] - bn_haft(k[4]) - 1.4) [["sheath", x, b - 19, b - 5, y0 + 3.2 + k[1] + 3, w, k[4] + 2.6 + pl, bn_knife_top(k, a) - k[4] / 2 * sin(a), a], ["seat", x, y0, k[4] + 2.6 + pl, u * cos(a), min(zt, (u + 15) * cos(a)), a], ["bar", x - w / cos(a) / 2 - 0.5, x + w / cos(a) / 2 + 0.5, b + 24, z * cos(a)]]], s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, low]] : []),
        s > 0 ? [for (i = [0 : n - 1]) let (l = i == 0 ? B[0] : (X[i - 1] + X[i]) / 2, r = i == n - 1 ? B[2] : (X[i] + X[i + 1]) / 2) [X[i], B[1] + s / 2, low, 2 * min(X[i] - l, r - X[i]) - 1.4, s - 3, K[i][0] != "" ? K[i][0] : bn_label(P, kind, i), 0, i]] : [],
        [for (i = [0 : n - 1]) each let (k = K[i], z = bn_knife_z(k), y = y0 + 3.2, m = y + k[1] - k[2], x = X[i] + 0.1 * tan(a)) [["tilt", x, y, m - 8, 0.1, k[4], bn_haft(k[4]), a, z + k[3] - bn_haft(k[4])], ["tilt", x, m - 9, y + k[1], 0.1, 2.6, k[3], a, z]]],
        top, concat(need > W ? [["wide", need, W]] : [], L + 9 + s > D ? [["deep", L + 9 + s, D]] : [], top > h ? [["high", top, h]] : [])];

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
// Every thing stands out of the block by a third, thumb and finger reach down beside it in two round bays at its balance point, and square corners get room of their own
bn_sh_gap = 4;
bn_bay = 17;                            // how far the bays reach out beside a thing. Two neighbours share the room between them: only one hand is there at a time
// the sharp corners of a shape: [x, y]. p: its outline, against the clock
function bn_corners(p) = let (n = len(p)) [for (i = [0 : n - 1]) let (a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], u = b - a, v = c - b, l = sqrt(u[0] * u[0] + u[1] * u[1]), m = sqrt(v[0] * v[0] + v[1] * v[1])) if (l > 0.01 && m > 0.01 && (u[0] * v[1] - u[1] * v[0]) / l / m > 0.7) b];
function bn_sh_outline(q, o) = let (s = bn_sh(q), z = bn_sh_size(q), x = z[0] / 2 + o, y = z[1] / 2 + o) s[0] == "rect" ? [[x, -y], [x, y], [-x, y], [-x, -y]] : bn_sh_points(q, [0, 0], 0, o);
// the balance point of a long tool, from its near end: its area's middle; and how wide it is there
function bn_sh_mid(q) = let (s = bn_sh(q), z = bn_sh_size(q)) s[0] != "profile" ? z[1] / 2 : let (p = s[1], n = len(p), A = [for (i = [0 : n - 2]) let (l = p[i + 1][0] - p[i][0], a = p[i][1], b = p[i + 1][1]) [l * (a + b) / 2, l * (a + b) / 2 * (p[i][0] + (a + b > 0 ? l * (a + 2 * b) / (3 * (a + b)) : 0))]], t = bn_sum([for (a = A) a[0]], n - 1)) t > 0 ? bn_sum([for (a = A) a[1]], n - 1) / t : z[1] / 2;
function bn_sh_wide(q, y) = let (s = bn_sh(q), z = bn_sh_size(q)) s[0] != "profile" ? z[0] : bn_most([for (d = [-9, 0, 9]) bn_look(s[1], bn_clamp(y + d, s[1][0][0] + 0.01, z[1]), 1)]);
function bn_trace_rows(P, W) = let (S = bn_get("trace", P, "shapes"), f = bn_get("trace", P, "fingers") > 0, t = bn_get("trace", P, "strip") > 0 ? 6 : 0, Z = [for (q = S) if (q[0] != "at") q], g = f ? bn_bay : bn_sh_gap, T = [for (q = Z) let (z = bn_sh_size(q)) z[0] <= z[1] ? g : bn_sh_gap], n = len(Z), Q = [for (i = [0 : 1 : n - 1]) bn_sh_size(Z[i])[0] + max(T[i], i + 1 < n ? T[i + 1] : 0)], R = bn_rows(Q, W - (n > 0 ? bn_most(T) : 0)))
    [for (r = R) let (K = [for (k = [r[0] : r[0] + r[1] - 1]) Z[k]]) [r[0], r[1], bn_most([for (q = K) let (z = bn_sh_size(q)) z[1] + (f && z[0] > z[1] ? 2 * bn_bay - bn_sh_gap : bn_sh_gap)]) + (bn_most([for (q = K) len(bn_sh_text(q))]) > 0 ? t : 0), [for (k = [r[0] : r[0] + r[1] - 1]) Q[k]]]];
function bn_plan_trace(P, B, h) = let (kind = "trace", S = bn_get(kind, P, "shapes"), own = [for (q = S) if (q[0] == "at") q], Z = [for (q = S) if (q[0] != "at") q], f = bn_get(kind, P, "fingers") > 0, o = 0.8 + bn_get(kind, P, "play") / 2, W = B[2] - B[0], D = B[3] - B[1], R = bn_trace_rows(P, W), m = len(R), need = bn_sum([for (r = R) r[2]], m) + bn_sh_gap, g = m > 0 ? max(0, (D - need) / (m + 1)) : 0, 
        tall = bn_most([for (q = S) bn_sh_size(q)[2]]), hb = bn_up(max(4, min(h, 0.65 * tall))),
        A = concat([for (j = [0 : 1 : m - 1]) each let (r = R[j], a = bn_sh_size(Z[r[0]]), l = bn_sh_size(Z[r[0] + r[1] - 1]), e = f && a[0] <= a[1] ? bn_bay : bn_sh_gap, w = bn_sum(r[3], r[1] - 1) + l[0] + e + (f && l[0] <= l[1] ? bn_bay : bn_sh_gap), x = (W - w) / (r[1] + 1), y = B[1] + bn_sh_gap / 2 + g * (j + 1) + bn_sum([for (r = R) r[2]], j)) [for (k = [0 : r[1] - 1]) let (q = Z[r[0] + k], z = bn_sh_size(q), t = bn_sh_text(q) != "" && bn_get(kind, P, "strip") > 0 ? 6 : 0) [q, [B[0] + max(0, x) * (k + 1) + e + bn_sum(r[3], k) + z[0] / 2, y + t + (r[2] - t) / 2], 0, bn_clamp(z[0] <= z[1] ? x : g / 2, 0, 4)]]], [for (q = own) [q, [B[0] + q[1], B[1] + q[2]], q[3], 0]]),
        // the floor of a pocket: a third of the thing stands out
        floor_of = [for (a = A) max(0, bn_up(hb - 0.65 * bn_sh_size(a[0])[2]))], top = bn_most([for (i = [0 : len(A) - 1]) floor_of[i] + bn_sh_size(A[i][0])[2]]))
    [hb, concat([for (i = [0 : len(A) - 1]) let (a = A[i]) ["pocket", [for (p = bn_sh_outline(a[0], o)) a[1] + bn_turn(p, a[2])], floor_of[i], [for (p = bn_corners(bn_sh_outline(a[0], o - 0.9))) a[1] + bn_turn(p, a[2])]]],
            f ? [for (i = [0 : len(A) - 1]) let (a = A[i], q = a[0], z = bn_sh_size(q), long = z[0] <= z[1], mid = long ? bn_sh_mid(q) : 0, w = long ? bn_sh_wide(q, mid) : z[1], l = long ? z[1] : z[0], r = bn_clamp(0.37 * l, 9, 15), c = long ? [0, bn_clamp(mid, r + 2, max(r + 2, l - r - 2)) - z[1] / 2] : [0, 0]) ["bay", a[1] + bn_turn(c, a[2]), r, w / 2 + bn_bay - 0.4 + a[3], floor_of[i], a[2] + (long ? 0 : 90)]] : []), [],
        bn_get(kind, P, "strip") > 0 ? [for (i = [0 : len(A) - 1]) let (a = A[i], z = bn_sh_size(a[0]), t = bn_sh_text(a[0])) if (t != "") [a[1][0], a[1][1] - z[1] / 2 - (z[0] <= z[1] || !f ? 0 : bn_bay) - 4, hb, z[0] + 8, 5, t, 0, i]] : [],
        [for (i = [0 : len(A) - 1]) let (a = A[i], z = bn_sh_size(a[0]), y = floor_of[i] + 0.1) bn_sh(a[0])[0] == "round" ? ["cyl", a[1][0], a[1][1], y, z[0], z[2], 0] : ["poly", [for (p = bn_sh_outline(a[0], 0)) a[1] + bn_turn(p, a[2])], y, z[2]]], top,
        concat(need > D ? [["deep", need, D]] : [], let (w = bn_most([for (r = R) let (a = bn_sh_size(Z[r[0]])) bn_sum(r[3], r[1]) + (f && a[0] <= a[1] ? bn_bay : bn_sh_gap)])) w > W ? [["wide", w, W]] : [], top > h ? [["high", top, h]] : [])];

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
function bn_least(kind, P, h, mw = 8, md = 8) = let (F = [for (a = [1 : mw], b = [1 : md]) if (bn_ok(kind, P, a, b, h)) [a * b * 100 + 40 * abs(a - b) + (a > b ? 5 : 0), a, b]], m = len(F) > 0 ? min([for (f = F) f[0]]) : 0) len(F) > 0 ? [for (f = F) if (f[0] == m) [f[1], f[2]]][0] : [0, 0];
// the height a bin gets when none is asked for, over its floor
function bn_kind_h(kind) = kind == "plain" ? 28 - bn_floor : kind == "parts" ? 21 - bn_floor : 200;
// the drawers' click-in labels on a bin's ledge: which kinds have room for one, and how deep their ledge gets
bn_click = concat(["plain"]);       // only where there is nothing in the way behind the ledge
bn_click_s = 13.6;                      // depth of the ledge for it
function bn_has(L, v, i = 0) = i < len(L) && (L[i] == v || bn_has(L, v, i + 1));
function bn_clicks(kind, style, lip) = style == "click" && !lip && bn_has(bn_click, kind);
function bn_answers(kind, P, style, lip) = concat(lip ? [["lip", 1]] : [], bn_clicks(kind, style, lip) && bn_get(kind, P, "strip") > 0 ? [["strip", bn_click_s]] : [], P);
// where they sit (lib/bins.scad, "the drawers' click-in labels"): two widths, as on wide and on narrow drawers
function bn_label_w(x) = x >= 77 ? 72 : x >= 38 ? 33.7 : 0;
// [middle, the label's lower edge, width, text]
function bn_spots(kind, L, w, d) = kind == "plain" ? [for (t = L[3]) let (a = bn_label_w(t[3] + 3)) if (a > 0 && t[1] > d * bn_gu - 20) [t[0], d * bn_gu - bn_half - 12.2, a, t[5]]]
    : let (own = [for (t = L[3]) if (t[5] != "") t[5]]) len(L[3]) == 0 ? [] : [[w * bn_gu / 2, bn_half + 2.2, bn_label_w(w * bn_gu - 3.4), len(own) == 1 ? own[0] : ""]];
