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
//             ["key", x, y, z, d, size, long, short, lean, 1 to the right | -1 to the left]    a place for a hex key turned about its long arm; x, y: the middle of both arms at the bend
//             ["ridge", x0, y0, x1, y1, z]             everything over z goes: the ridge between two lanes of hex keys
//             ["band", [4 points], z, fillet]           a trough to reach under things
//             ["roll", x0, x1, y, z of the axis, d]     a cradle, axis from left to right
//             ["poly", points, z]
//             ["low", box, corner radius, right, back, z]                 everything free from z up along the right side and along the back
//             ["grip", middle x, front of the ledge y, its top z, half width]   a finger hold under the front of a ledge
//             ["dip", "x" or "y", from, to, middle, half, low z]    a soft dip in all walls it runs through ("x": it runs along x)
//             ["cup", x, y, d, z, sides, mouth]         a hole with a wide mouth: `mouth` mm at 45 degrees
//             ["pegs", box, 1: walls stay around it | 0, [[x, y, side, width of what stands there], ...]]      everything over the floor goes, but for square posts; a ring round each shows the size
//             ["nuts", box, 1: walls stay around it | 0, [[x, y, thickness of the peg, up to z, thickness of its thinner upper part, 0 | thickness of the narrow end of what stands there, of its wide end], ...]]      round pegs; with a narrow end given, a cup stands around the peg
//             ["cradle", box, [middle and thickness of each wall that runs across it, ...], [x, ...], width of a rest, its lowest z, 0 round | 1 flat]      a compartment with soft waves for round things to lie in
//             ["bars", box, y, [[x0, x1], ...], low, 1: walls stay]      everything lower by `low`, but for bars that run from y to the back
//             ["drain", x, from, to, half]    an opening in a low front wall, down to the floor, its sides at 45 degrees: what stands beside it stays whole
//             ["tunnel", x, y0, y1, width, z, height of its sides, width of its mouth, how deep the funnel before it is]    a lane with a roof, along y, closed at y1: hides points
//             ["light", box]                            hollow feet are only wanted here
//             ["top", z]                                the block itself is only this high; adds may stand up to the plan's height
//             ["lap", box, wider on the left, wider on the right, up to z, lean, mouth]      a leaning slot whose sides get wider to the top, so that a pack slides to its middle
//             ["seat", ... as "lap"]                    ... and its floor is at a right angle to the lean: what stands in it sits as in a chair
//             ["quarter", X, cut or add]                a quarter turn to the right: what was at x, y is at y, X - x
//             ["prof", x0, x1, points [y, z]]           what is behind a leaning wall
//             ["tub", box, z, corner, [left, front, right, back], swell]   a compartment whose sides all slope: small things come to its middle. A side: [how far it reaches in, height it has for it, degrees at its foot];
//                                                       height 0: straight up at those degrees, else a curve that starts at them. swell: how much rounder its corners get further down. z below 0: it goes down into the foot
//             ["shell", box, z, [left, front, right, back], round, waves, apart]     a bowl: how far each side reaches in; round: radius where floor and sides meet; waves: height of the ridges that run
//                                                       from the floor up the front, so many mm apart (0: smooth). z below 0: it goes down into the foot
//             ["spout", x, y, turn, half, depth]        the rim is lower at a corner of the bin, to pour. x, y: the corner of the compartment; turn: where it looks
//             ["trim", box, z]                          the walls around that room end at z already; what is added stands over them
//             ["press", x, y, z, width, x0, x1]         half a dish for the pressing fingertip, 2.6 deep, in front of y in a step from x0 to x1 that ends at z; its floor is a mark
//             ["clear", box, corner]                    no walls: only what stands on the floor. box: the bin's outline
//   adds      ["comb", x0, x1, y, thickness, slope, top, notches]   notches: [[x, width, bottom, 0 slot | 1 round, lean]]; slope: mm to the back per mm to the right
//             ["rest", x0, x1, y, thickness, lean, top]     a narrow back rest from the floor up, higher than the block; y: its front at the floor
//             ["ledge", x0, x1, y, 1 from the front wall | -1 from the back wall, depth, top]
//             ["sheath", x, y, turn, lean, start of the blade, end, slot, handle, top, underside of the handle, bar, its height]    two walls that hide a blade from heel to point. x, y: the end of the
//                                                        handle; from there on all is measured along the knife, which is turned to the left by `turn` and leans to the right by `lean`
//             ["seat", x, y, turn, lean, handle, z where the handle lies, top of its stop]    where the end of a knife's handle lies
//             ["flag", x, y, turn, across, along, wide, deep, top, lean]    a small shelf for a word beside a sheath, held at 45 degrees; wide: less than 0: to the right
//             ["bar", x0, x1, y, z]                     a smooth bump across the floor: press one end of what lies on it and the other end comes up
//             ["fin", "x" or "y", from, to, middle, thickness, top, low, top at the end]     a thin wall that runs along x or y; low: its height in the middle, where it dips. The last may be missing: as high as top
//             ["ring", x, y, d inside, thickness, top]
//             ["arcs", x, y, d inside, thickness, top]        a ring that is open for fingers at its four corners
//             ["post", x, y, d, top]
//             ["hub", x, y, d, top, step, d of the step, 0 or d of a wider foot of the step]      an open tube with a narrower, round top, that goes through the middle of a roll; a low step round it carries the roll
//             ["shelf", x0, x1, y, 1 | -1, depth, top, places]        a ledge as above, with the same slits in its front edge
//             ["rail", x0, x1, y, thickness, top, places]     a thin wall along x with a narrowing slit at each of these x: it holds the end of a ribbon or a wire
//             ["cradle", x0, x1, y, depth, x, width, z of its bottom at y, rise for each mm to the back, top, 1 round | 0 flat]    a pad with a place for one tool
//             ["tip", x0, x1, y0, y where its slope begins, y1, x, width, z of its bottom there, rise for each mm to the back, top, y of the wall behind the slope]    a pad for a tool's thin end. Its bottom goes up at the end (the end is y1, in front of or behind y0)
//             ["rack", x0, x1, y, thickness, slope, top, notches]    a comb with waves for teeth: 45 degrees down from each crest into the notches
//             ["steps", [[x0, x1, y, top], ...], y0, depth of the ledges, thickness]   a stair of low walls with a label ledge in front of each
//             ["wall", points, thickness, top]          a low wall along these points
//             ["pad", points]                           nothing stands there, but the feet under it stay solid: a smooth floor
//             ["mark", x, y, z, width, depth, slope]    a flush stripe in the second color, where something hides it: it shows what is missing. Only with words in a second color
//             ["nest", [[outline, bed, top], ...], [[middle, half of what opens, reach to both sides, turn], ...], room]    low walls that follow things, open where a hand takes them
//             ["wave", x0, x1, y, thickness, slope, top, notches, 1: its right end is free]   a thin rail with steep teeth and pointed windows below. ["fence", steps, thickness]   steps with windows, each [x0, x1, y, top, x of the thing, window up to]
//             ["landing", x0, x1, y0, y1, top]   a low block a pressed end comes down on
//             ["picture", points, z, 1: solid below, also with hollow feet]   a flat picture at height z, drawn like the words: raised, sunk or in the second color
//             ["shadow", points]                        a thin raised line on the floor in the shape of the thing: an empty place shows what is missing
//   texts     [x, y, z, room x, room y, text, turn, which, 0 | angle of the slope it lies on, 1: on one line with its neighbors]          which: number of the label it belongs to
//   things    ["box", box, z, height, lean] (with a 1 behind the lean: turned about its lower back edge, not only pushed over) ["cyl", x, y, z, d, height, sides, core] ["ycyl", x, y0, y1, z of the axis, d] (a sixth number: how far it goes down for each mm to the back; z is that of the near end) ["xcyl", x0, x1, y, z, d, core]      core: a hole through it, if there is one
//             ["lkey", x, y, z of the long arm's axis, d, size, long, short, lean, side]   a hex key with its round bend; see the cut "key"
//             ["poly", points, z, height]
//             ["rod", x, y0, z of the axis there, y1, z of the axis there, d]    a round one that lies at a slant
//             ["tilt", x, y0, y1, z, width, height, leaning to the right, how far up from there, turned to the left]
//   warnings  ["wide" | "deep" | "high" | "count", what it needs, what there is]
//   and only in some plans, always at these places:
//   7 tips     for each thing that comes up when its front end is pressed: [x, y, z of the edge it turns on, degrees, x and y of the finger]
//   8 lean     degrees, if not the one that was asked for
//   9 measures lines as long as a screw: [x, y, z, length]
bn_kinds = concat(["plain", "parts", "lanes", "tools", "wrenches", "knives", "hexkeys", "grooves", "sizes", "rounds", "upright", "rolls", "trace", "scissors", "pens", "drills"]);      // only ever add at the end
function bn_defaults(kind) =
    kind == "plain" ? [["nx", 1], ["ny", 1], ["xs", []], ["ys", []], ["join", []], ["curve", 17], ["strip", 8], ["ledge", 0], ["pour", 0], ["thread", 0], ["sizes", []], ["sample", 0], ["rise", 0]] :
    kind == "parts" ? [["nx", 2], ["ny", 2], ["round", 14], ["strip", 8], ["ledge", 0], ["pour", 1], ["waves", 0], ["sample", 0], ["thread", 0], ["sizes", []], ["rise", 0], ["deep", 0], ["whole", 0]] :
    // [name, how many, length, width, height of the first, more for each one on top]
    kind == "lanes" ? [["items", [["Knives", 6, 230, 22, 10, 4], ["Forks", 6, 205, 28, 18, 5], ["Spoons", 6, 205, 45, 22, 5]]], ["dip", 1], ["lift", 1], ["people", 0], ["longest", 0], ["handle", 0], ["drawer", 0]] :
    kind == "scissors" ? [["items", [["Big", 1, 222, 95, 17, 0], ["Small", 1, 155, 58, 11, 0]]]] :
    kind == "tools" ? [["count", 5], ["handle", 34], ["length", 220], ["shortest", 180], ["shaft", 10], ["way", "round"], ["high", 52], ["items", []], ["outline", 0]] :
    // a number: a combination wrench of that size; or [label, length, head width, other end's width, head thickness, shank width, shank thickness]
    // a number: a drill of that size, as long as those of `what` usually are; or [label, diameter, length, shank]. what: 0 metal, 1 wood, 2 masonry, 3 hexagon shank, 4 hammer drills (SDS-plus), 5 flat wood bits
    kind == "drills" ? [["sizes", [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]], ["what", 0], ["longest", 0], ["strip", 9]] :
    // head: the widest hair, if wider than the handle
    kind == "pens" ? [["count", 7], ["d", 11.5], ["length", 150], ["head", 0]] :
    kind == "wrenches" ? [["sizes", [19, 17, 15, 14, 13, 12, 11, 10, 9, 8]], ["way", "edge"], ["longest", 0], ["make", "usual"]] :
    // items: [name, whole length, length of the blade, its height, thickness of the handle]; if it is empty, `count` knives
    kind == "knives" ? [["count", 5], ["handle", 21], ["length", 310], ["blade", 50], ["shortest", 190], ["lean", 0], ["items", []], ["part", []], ["hand", 0]] :
    kind == "hexkeys" ? [["sizes", [8, 6, 5, 4, 3, 2.5, 2, 1.5]], ["arm", 0], ["up", 0], ["sleeve", 0], ["close", 0]] :
    // sizes: drills of these diameters; or, if it is empty, `count` things of the same size
    kind == "grooves" ? [["sizes", []], ["count", 8], ["d", 12], ["length", 150], ["unit", ""]] :
    // [label, diameter, height]
    kind == "sizes" ? [["drive", 0.25], ["sizes", [4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13]], ["items", []], ["post", 0], ["deep", 0], ["bar", 0], ["neck", 0]] :
    kind == "rounds" ? [["d", 14.5], ["high", 50.5], ["count", 0], ["sides", 0], ["way", "stand"], ["hold", 0], ["gap", 1.4], ["strip", 7.6], ["room", 0], ["each", 0], ["cap", 0]] :
    kind == "upright" ? [["wide", 64], ["high", 89], ["thick", 18], ["count", 4], ["lean", 10], ["hold", 0], ["strip", 7.6], ["way", "stand"], ["same", 0]] :
    kind == "rolls" ? [["d", 53], ["wide", 19], ["count", 3], ["strip", 7.6], ["way", "auto"], ["core", 0], ["ends", 0], ["narrow", 0], ["thin", 0]] :
    // ["rect", a, b, high] ["round", d, high] ["profile", [[from the end, width], ...], high] (or [from the end, width, where it ends on the right, counted from a straight line along the thing]), each with a label after that if wanted; ["at", x, y, turn, shape] to place one yourself
    [["shapes", [["rect", 60, 40, 12], ["round", 30, 10]]], ["fingers", 1], ["strip", 0]];
bn_common = [["strip", 11], ["labels", []], ["play", 0], ["light", 0], ["lip", 0], ["front", ""]];       // strip: depth of the label ledge, 0: none; play: added to every clearance; light: 1: hollow feet, open from above (bins of bn_can_light with a foot): less plastic, but no flat floor
bn_can_light = concat(["plain", "lanes", "tools", "wrenches", "knives", "rolls", "scissors", "drills"]);
function bn_find(L, k, i = 0) = i >= len(L) ? -1 : L[i][0] == k ? i : bn_find(L, k, i + 1);
function bn_get(kind, P, k) = let (i = bn_find(P, k)) i >= 0 ? P[i][1] : let (D = concat(bn_defaults(kind), bn_common), j = bn_find(D, k)) D[j][1];
function bn_sum(L, n, i = 0) = i >= n ? 0 : L[i] + bn_sum(L, n, i + 1);      // the first n of a list
function bn_most(L) = len(L) == 0 ? 0 : max(L);
function bn_clamp(v, a, b) = max(a, min(b, v));
bn_finger = 24;                         // a compartment smaller than this is no good for fingers
function bn_label(P, kind, i) = let (L = bn_get(kind, P, "labels")) i < len(L) && L[i] != "" ? L[i] : kind == "plain" || kind == "parts" ? bn_thread_word(P, i) : "";
// Screws of one thread in a plain bin ("thread" in mm): a place for each length, then nuts, then washers. The words follow
bn_usual = [[2, [4, 5, 6, 8, 10, 12]], [2.5, [4, 5, 6, 8, 10, 12]], [3, [6, 8, 10, 12, 16, 20]], [4, [8, 10, 12, 16, 20, 25]], [5, [8, 10, 12, 16, 20, 25]], [6, [10, 12, 16, 20, 25, 30]], [8, [10, 12, 16, 20, 25, 30]]];
function bn_lengths(P) = let (d = bn_get("plain", P, "thread"), L = bn_get("plain", P, "sizes")) d <= 0 ? [] : len(L) > 0 ? L : [for (q = bn_usual) if (q[0] == d) q[1]][0];
function bn_thread_word(P, i) = let (d = bn_get("plain", P, "thread"), L = bn_lengths(P), n = len(L)) d <= 0 || i > n + 1 ? "" : i < n ? str("M", d, "x", L[i]) : !bn_with_nuts(P) ? "" : i == n ? "Nuts" : "Washers";
function bn_with_nuts(P) = bn_get("plain", P, "nx") * bn_get("plain", P, "ny") > 1;             // (one place alone: one length alone)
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
// With a stacking rim the words, ledges and dividing walls stay 1.0 under it: the feet of the bin above come down to 0.35 under it, raised words are 0.4 high
function bn_under_lip(P, kind, h) = bn_get(kind, P, "lip") <= 0 ? h : min(h, 7 * ceil((h + bn_floor - 0.01) / 7) - bn_floor - 1);
// Compartments in a plain grid all have the same floor: they go down into the feet all or none. With own walls or joined ones each does what it can
function bn_even(C, B) = len([for (c = C) if (bn_sinks(c, B)) 1]);
function bn_grid_own(kind, P) = kind == "plain" && len(bn_get(kind, P, "xs")) + len(bn_get(kind, P, "ys")) + len(bn_get(kind, P, "join")) > 0;
// The sides of a compartment. The curve in front starts at 15 degrees: a flat washer bends the finger's push only a little there (from 32 degrees on it sticks). All other slopes are 30 or more. Under a ledge the floor rises until 4 in front of it: what lies on the floor lies where a finger gets
// ---- one screw to look at (made for plain bins and bowls alike). It can stand in a hole, or lie in a groove with a mark every 5 mm.
// thread, the widest usual head (a hexagon, over its corners), the highest usual head (a socket head)
bn_heads = [[2, 4.4, 2], [2.5, 5.5, 2.5], [3, 6.1, 3], [4, 7.8, 4], [5, 9, 5], [6, 11.1, 6], [8, 14.4, 8]];
function bn_head(d) = let (F = [for (q = bn_heads) if (q[0] == d) q]) len(F) > 0 ? F[0] : [0, 0, 0];
function bn_show_down(d) = bn_head(d)[2] + 0.2;                       // the ledge stays this far under the rim: a standing or lying screw then does not reach over it
function bn_lie_w(d) = bn_head(d)[1] + 1.9;                           // how wide the ledge for a lying screw is
function bn_lie_l(d, L) = L + bn_head(d)[2] + 1.2 + 2.6;              // how much length it needs: in front 1.8 of wall for the round corner of the bin, behind 0.8
function bn_lie_t(d) = bn_head(d)[1] / 2 + 3.1;                       // how thick that ledge has to be
// A lying screw along a wall on its right. x: that wall, y: the front end of the ledge, top: the ledge's surface. The head is in front, over a hole that is 2 deeper than it: press the head, and the tail comes up.
// (A screw shorter than 2.5 times its thread would tip by itself: its head lies on the ground of the hole.) ["lie", middle of the shaft x, where the shaft starts y, top, d, L, head, its height, room under the head]
function bn_lie(x, y, top, d, L) = ["lie", x - bn_head(d)[1] / 2 - 0.5, y + 1.8 + bn_head(d)[2] + 0.6, top, d, L, bn_head(d)[1], bn_head(d)[2], L >= 2.5 * d ? 2 : 0.2];
// A standing screw in the corner of two walls. x: the left wall, y: the back wall. low: how deep it can go. ["stand", x, y, d, bottom, top]
function bn_stand(x, y, top, d, low) = let (a = bn_head(d)[1] / 2 + 0.4) ["stand", x + a, y - a, d, low, top];
function bn_stand_w(d) = bn_head(d)[1] + 1.2;
// the thread in a word like M3, M4x10 or M5 x 20, or 0
function bn_word_is(t, a, i = 0) = i >= len(a) || i < len(t) && t[i] == a[i] && bn_word_is(t, a, i + 1);
function bn_word_thread(t) = bn_most([for (q = bn_heads) let (a = str("M", q[0]), n = len(a)) if (bn_word_is(t, a) && (len(t) == n || t[n] == "x" || bn_word_is(t, str(a, " x")))) q[0]]);
// what place i of a plain bin shows: [thread, length or 0], thread 0: nothing
function bn_shows(P, kind, i, s) = kind != "plain" || bn_get(kind, P, "sample") <= 0 || s <= 0 || s > 12 ? [0, 0] : let (d = bn_get(kind, P, "thread"), L = bn_lengths(P)) d > 0 ? (i < len(L) ? [d, L[i]] : [0, 0]) : [bn_word_thread(bn_label(P, kind, i)), 0];

// ---- plain bins, screws of one thread: places as wide as what goes in, in rows, short to long
// thread, the widest usual head (countersunk, pan or hexagon) with a bit of room, how many screws a place is made for
bn_wide = [[2, 4.8, 50], [2.5, 6, 50], [3, 7, 50], [4, 9.2, 25], [5, 10.8, 25], [6, 12.8, 15], [8, 16.8, 10]];
function bn_wide_of(d) = let (F = [for (q = bn_wide) if (q[0] == d) q]) len(F) > 0 ? F[0] : [0, 0, 0];
// one screw stands in the back left corner of its place. Its head reaches over the front of its column: a fingertip under it lifts it out. All of it stays under the rim. The hole only holds it, it measures nothing
bn_hold_r = 0.3;                                                       // room round the shaft
function bn_hold_front(d) = sqrt((d / 2 + bn_hold_r) * (d / 2 + bn_hold_r) - (d / 2 - 0.4) * (d / 2 - 0.4));      // the hole is open in front, by 0.8 less than the shaft: it is seen and cannot fall out
function bn_hold_x(d) = max(bn_wide_of(d)[1] / 2 + 0.3, d / 2 + 3.4);  // its middle from the left wall
function bn_hold_w(d) = bn_hold_x(d) + bn_wide_of(d)[1] / 2 + 0.3;      // the width it takes from the words
function bn_hold_y(d, s) = max(s, bn_wide_of(d)[1] / 2 + 0.4 + bn_hold_front(d));      // from the back wall to the front of its column
function bn_hold_down(d) = d + 0.2;                                    // its head lies this far under the rim
function bn_hold_longest(d, h, low) = h - low - bn_hold_down(d) - 0.2;
// in front of the shaft the column ends lower: a fingertip goes under the front half of the head, the thumb on top
function bn_hold_step(top, low) = min(3.6, max(0, (top - low) * 0.45));
bn_hold_low = -4.8;                                                    // the ground of a foot
// how much there is to put in, in ml: the screws, half of the room between them empty
function bn_screws_ml(d, L) = let (q = bn_wide_of(d)) q[2] * 3.1416 / 4 * (d * d * L + 2.9 * d * d * d) / 1000 / 0.5;
function bn_letters_w(t, size) = size * bn_sum([for (i = [0 : 1 : len(t) - 1]) t[i] == "M" || t[i] == "W" ? 1.2 : t[i] == "." ? 0.4 : t[i] == "x" ? 0.72 : 0.78], len(t));
// the least width of each place
// share: how much of the bag has to go in
function bn_flow_w(P, h, H, deep, share = 1) = let (d = bn_get("plain", P, "thread"), T = bn_lengths(P), s = 8, per = 0.001 * (deep * (H - 1) - 216), reach = deep - s)
    concat([for (i = [0 : len(T) - 1]) let (L = T[i], hold = bn_get("plain", P, "sample") > 0 && L <= bn_hold_longest(d, h, h - H) ? bn_hold_w(d) : 0, lie = L + 2 * d + 0.55 * bn_wide_of(d)[1])
            max(26, hold + bn_letters_w(bn_thread_word(P, i), 4.4) + 2, (0.92 * share * bn_screws_ml(d, L) + 1 + hold * 0.18) / per, lie > reach ? sqrt(lie * lie - reach * reach) : 0)], bn_with_nuts(P) ? [27, 29] : []);
// Every place has one flat floor and takes whole squares. In one square it goes down into its foot; that is enough for 85 percent of a bag (M8: 75, it saves two squares), or the place gets two squares or more, with its floor over the feet
function bn_flow_squares(P, h) = let (q = bn_get("plain", P, "thread") >= 8 ? 0.75 : 0.85, one = bn_flow_w(P, h, h + bn_sink, 40, q), more = bn_flow_w(P, h, h, 40, q)) [for (i = [0 : len(one) - 1]) one[i] <= 40.3 ? 1 : max(2, ceil((more[i] + bn_wall + 0.5) / bn_gu))];
function bn_flow_end(w, W, i, sum = 0) = i >= len(w) || sum + w[i] > W ? i : bn_flow_end(w, W, i + 1, sum + w[i]);
function bn_flow_rows(w, W, i = 0) = i >= len(w) ? [] : let (e = max(i + 1, bn_flow_end(w, W, i))) concat([[i, e - 1]], bn_flow_rows(w, W, e));
// [the places, how many rows, the most squares of one place, how many there are]. The last place of a row takes what is left of it. A row is a square deep, or more if the bin is
function bn_flow(P, B, h0) = let (t = bn_wall, w = bn_flow_squares(P, h0 > 100 ? bn_kind_h("plain", P) : h0), a = round((B[2] - B[0]) / bn_gu), R = bn_flow_rows(w, a), m = len(R), u = (B[2] - B[0] + t) / a, v = (B[3] - B[1] + t) / m)
    [[for (j = [0 : m - 1]) let (r = R[j]) for (i = [r[0] : r[1]]) let (x = bn_sum([for (k = [r[0] : r[1]]) w[k]], i - r[0])) [B[0] + x * u, B[1] + j * v, i == r[1] ? B[2] : B[0] + (x + w[i]) * u - t, B[1] + (j + 1) * v - t]], m, bn_most(w), a];
function bn_is_flow(kind, P) = kind == "plain" && bn_get(kind, P, "thread") > 0;
function bn_over_foot(x, y, r) = let (a = x - bn_gu * floor(x / bn_gu), b = y - bn_gu * floor(y / bn_gu), e = r + 3.2) min(a, b) >= e && max(a, b) <= bn_gu - e;

function bn_plan_cells(kind, P, B, h0) = kind == "plain" ? bn_plan_plain(P, B, h0) : let (h = bn_under_lip(P, kind, kind == "plain" && bn_get(kind, P, "rise") > 0 && bn_get(kind, P, "lip") <= 0 && bn_loose(B) ? h0 + 4.4 : h0), own = bn_get(kind, P, "lip") > 0 ? 1.4 : 0,      // (own: the rim is thicker than the wall; the front wall is as thick, so that nothing is slid up against its underside)
        C = [for (c = bn_cells(kind, P, B, h)) c[1] - B[1] < 0.01 ? [c[0], c[1] + own, c[2], c[3]] : c], sink = bn_grid_own(kind, P) || kind == "parts" || bn_even(C, B) == len(C), bowl = kind == "parts", n = len(C), r = bn_get(kind, P, bowl ? "round" : "curve"), pour = bn_get(kind, P, "pour") > 0 && (kind == "parts" || bn_get(kind, P, "sample") <= 0) && bn_get(kind, P, "lip") <= 0 && bn_loose(B) && h >= 12,
        L = [for (i = [0 : n - 1]) bn_ledge_of(P, kind, B, C[i], h, i)],
        S = [for (i = [0 : n - 1]) let (q = bn_shows(P, kind, i, L[i])) q[0] > 0 && h >= bn_show_down(q[0]) + 5 ? q : [0, 0]],                                         // what each place shows
        Z = [for (i = [0 : n - 1]) S[i][0] > 0 ? h - bn_show_down(S[i][0]) : h],                                                                                       // the height of its ledge
        E = [for (i = [0 : n - 1]) let (d = S[i][0], c = C[i]) d > 0 && S[i][1] > 0 && c[2] - c[0] - bn_lie_w(d) >= 22 && c[3] - c[1] >= bn_lie_l(d, S[i][1]) && Z[i] >= bn_lie_t(d) - 1 ? bn_lie_w(d) : 0],      // the ledge along its right wall
        low_at = [for (i = [0 : n - 1]) sink && bn_sinks(C[i], B) ? -1 : 0.4],                             // how deep a standing screw may go: the feet get narrower below
        G = [for (i = [0 : n - 1]) let (d = S[i][0]) d > 0 && (S[i][1] == 0 || Z[i] - S[i][1] - 0.3 >= low_at[i]) ? bn_stand_w(d) : 0], small = min([for (c = C) min(c[2] - c[0], c[3] - c[1])]))
    [h, concat([for (i = [0 : n - 1]) let (c = C[i], x = c[2] - c[0], y = c[3] - c[1], low = sink && bn_sinks(c, B), z = low ? -bn_sink : 0, H = h - z, most = H / 0.75, side = low ? [bn_sink_side, 0, 45] : bowl ? [min(3.5, x / 5, y / 5), H, 30] : [min(5, x / 5, y / 5), 0, 45], gx = max(low ? bn_sink_side : 2, min(r, x / 2 - 5.5, most)), gy = max(low ? bn_sink_side : 2, min(r, y / 2 - 5.5, most)), back = L[i] > 0 ? L[i] + 4 : side[0], f = min(r, y - back - 9, most))
                bowl ? ["tub", c, z, min(8, x / 3, y / 3), [[gx, H, 30], [gy, H, 30], [gx, H, 30], [max(gy, L[i] > 0 ? min(L[i] + 2, 0.42 * y) : 0), H, 30]], 0.6]
                : ["tub", c, z, min(4, x / 4, y / 4), [side, f > side[0] + 2 ? [f, H, 15] : side, E[i] > 0 ? [E[i] + 4, 0, 45] : side, L[i] > 0 ? [back, 0, 38] : side], 0.3]],
            pour ? [for (i = [0 : n - 1], q = [[0, 1, 225], [2, 1, 315], [2, 3, 45], [0, 3, 135]]) if (abs(C[i][q[0]] - B[q[0]]) < 0.1 && abs(C[i][q[1]] - B[q[1]]) < 0.1 && (q[1] == 1 || L[i] == 0)) ["spout", C[i][q[0]], C[i][q[1]], q[2], 10, 4]] : [],
            // over a lowered ledge everything is open, also where the back slope would come up higher
            [for (i = [0 : n - 1]) if (S[i][0] > 0) ["open", C[i], min(4, (C[i][2] - C[i][0]) / 4, (C[i][3] - C[i][1]) / 4), E[i], L[i], Z[i]]],
            [for (i = [0 : n - 1]) if (E[i] > 0) bn_lie(C[i][2], C[i][1], Z[i], S[i][0], S[i][1])], [for (i = [0 : n - 1]) if (G[i] > 0) bn_stand(C[i][0], C[i][3], Z[i], S[i][0], S[i][1] > 0 ? Z[i] - S[i][1] - 0.3 : max(low_at[i], Z[i] - 10))]),
        concat([for (i = [0 : n - 1]) if (L[i] > 0) ["ledge", C[i][0], C[i][2], C[i][3], -1, L[i], Z[i]]], [for (i = [0 : n - 1]) if (E[i] > 0) let (t = bn_lie_t(S[i][0])) Z[i] - t < 3 ? ["block", C[i][2] - E[i], C[i][1] - 0.6, C[i][2] + 0.6, C[i][3] + 0.6, Z[i]] : ["side", C[i][1], C[i][3], C[i][2], E[i], Z[i], t]],
            [for (i = [0 : n - 1]) if (G[i] > 0) let (w = bn_head(S[i][0])[1] / 2 + 0.4 + S[i][0] / 2 + 1.5) ["block", C[i][0] - 0.6, C[i][3] - w, C[i][0] + w, C[i][3] + 0.6, Z[i]]]),
        let (s = bn_get(kind, P, "strip")) s > 0 ? [for (i = [0 : n - 1]) if (C[i][3] - C[i][1] >= s + 22 && h >= s - 1) [(C[i][0] + G[i] + C[i][2] - E[i]) / 2, C[i][3] - s / 2, Z[i], C[i][2] - E[i] - C[i][0] - G[i] - 3, s - 3, bn_label(P, kind, i), 0, i]] : [],
        [], h, concat(small < bn_finger ? [["count", bn_finger, small]] : [],
            // screws of one thread: the longest has to lie flat in its place, at a slant if need be
            kind == "plain" && bn_get(kind, P, "thread") > 0 ? let (T = bn_lengths(P), d = bn_get(kind, P, "thread"), Q = [for (i = [0 : 1 : min(n, len(T)) - 1]) let (c = C[i], x = c[2] - c[0] - E[i], y = c[3] - c[1] - L[i], v = sqrt(x * x + y * y) - 1.1 * bn_head(d)[1] - T[i] - bn_head(d)[2]) if (v < 0) -v]) len(Q) > 0 ? [["wide", B[2] - B[0] + max(Q), B[2] - B[0]]] : [] : [],
            // words that were asked for and have no room behind the opening: say so, do not just leave them out
            let (s = bn_get(kind, P, "strip"), Y = [for (i = [0 : n - 1]) if (s > 0 && bn_label(P, kind, i) != "" && C[i][3] - C[i][1] < s + 22) C[i][3] - C[i][1]]) len(Y) > 0 ? [["deep", s + 22, min(Y)]] : [])];

// ---------------------------------------------------------------- bowls. One finger pulls a thing over the floor and up the long front slope to the rim, where the thumb waits. The floor is round from front to back
// and has soft waves from back to front: a washer never lies flat, so a nail gets under it. Words stand on a ledge at the back. The bowl goes on under it and slopes to the front, so that things roll out from there; a finger under the ledge lifts a small bin.
bn_bowl_under = 6.2;                                      // the back slope begins this far in front of the ledge: nothing comes to rest under it, and a finger 16 thick has room behind the last piece
bn_bowl_side = 0.5;                                       // how far its sides reach in, for its roundness: steep, that is room. A finger comes up the front
bn_wave = 1.2; bn_wave_wide = 2; bn_wave_gap = 4;         // height: whole layers. Every flat ring from 5 mm across (M2 washers) lies on one of them, or on two, never on the floor between them
// Only bowls that show a screw have solid ledges: the one for the words behind them, and the one for a lying screw on their right, just stay there.
// the length in words like M3x12 or M4 x 16, or 0
function bn_digit(c) = let (D = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"], F = [for (i = [0 : 9]) if (D[i] == c) i]) len(F) > 0 ? F[0] : -1;
function bn_number(t, i, v = 0) = i >= len(t) || bn_digit(t[i]) < 0 ? v : bn_number(t, i + 1, 10 * v + bn_digit(t[i]));
function bn_word_length(t) = let (d = bn_word_thread(t), a = str("M", d), n = len(a)) d <= 0 || len(t) < n + 2 ? 0 : t[n] == "x" ? bn_number(t, n + (t[n + 1] == " " ? 2 : 1)) : bn_number(t, n + 2 + (len(t) > n + 2 && t[n + 2] == " " ? 1 : 0));
// what bowl i shows: [thread, length or 0]
function bn_bowl_shows(P, i) = bn_get("parts", P, "sample") <= 0 ? [0, 0] : let (t = bn_label(P, "parts", i)) [bn_word_thread(t), bn_word_length(t)];
// the bowls: in so many front rows one bowl as wide as the bin
function bn_bowl_cells(P, B, h) = let (C = bn_cells("parts", P, B, h), x = max(1, floor(bn_get("parts", P, "nx"))), y = max(1, floor(bn_get("parts", P, "ny"))), m = min(y, bn_get("parts", P, "whole"))) m <= 0 || x < 2 || len(C) != x * y ? C :
    concat([for (j = [0 : m - 1]) [C[j * x][0], C[j * x][1], C[j * x + x - 1][2], C[j * x][3]]], [for (i = [m * x : 1 : x * y - 1]) C[i]]);
function bn_plan_bowls(P, B, h0) = let (kind = "parts", lip = bn_get(kind, P, "lip") > 0, h = bn_under_lip(P, kind, bn_get(kind, P, "rise") > 0 && !lip && bn_loose(B) ? h0 + 4.4 : h0), C = bn_bowl_cells(P, B, h), n = len(C), s = bn_get(kind, P, "strip"), r = bn_clamp(bn_get(kind, P, "round"), 4, 30), wave = bn_get(kind, P, "waves") > 0 ? bn_wave : 0,
        K = [for (i = [0 : n - 1]) bn_ledge_of(P, kind, B, C[i], h, i)], Q = [for (i = [0 : n - 1]) let (q = bn_bowl_shows(P, i)) K[i] > 0 && q[0] > 0 && h >= bn_show_down(q[0]) + 5 ? q : [0, 0]],
        down = bn_most([for (q = Q) if (q[0] > 0) bn_show_down(q[0])]), Z = h - down,                                    // all ledges of a bin are equally high: so low that no screw's head comes over the rim
        low_at = [for (c = C) bn_sinks(c, B) ? -bn_sink : 0.4],                                                            // how deep a standing screw may go (1 further in, the foot has room for thin ones)
        E = [for (i = [0 : n - 1]) let (q = Q[i], c = C[i]) q[0] > 0 && q[1] > 0 && c[2] - c[0] - bn_lie_w(q[0]) >= 24.3 && c[3] - c[1] >= bn_lie_l(q[0], q[1]) && Z >= bn_lie_t(q[0]) - 1 ? bn_lie_w(q[0]) + 0.3 : 0],
        G = [for (i = [0 : n - 1]) let (q = Q[i]) q[0] > 0 && C[i][2] - C[i][0] - E[i] - bn_stand_w(q[0]) >= 20 && C[i][3] - C[i][1] >= max(K[i], bn_stand_w(q[0])) + 21 && (q[1] == 0 || Z - q[1] - 0.3 >= low_at[i]) ? bn_stand_w(q[0]) + (q[0] < 4 ? 1 : 0) : 0],
        L = [for (i = [0 : n - 1]) K[i] > 0 ? max(K[i], G[i]) : 0],
        small = min([for (c = C) min(c[2] - c[0], c[3] - c[1])]), pour = n == 1 && bn_get(kind, P, "pour") > 0 && !lip && bn_loose(B) && h >= 12)
    [h, concat([for (i = [0 : n - 1]) let (c = C[i], x = c[2] - c[0] - E[i], back = down > 0 ? L[i] : 0, y = c[3] - c[1] - back, low = bn_sinks(c, B), z = low ? -bn_sink : 0, H = h - z, a = low ? 7 : 3, gx = bn_clamp(bn_bowl_side * r, a, min(max(a, x / 2 - 8), H)), gf = bn_clamp(1.23 * r, a, min(0.53 * y, 1.15 * H)), gb = bn_clamp(max(0.8 * r, L[i] > back ? L[i] + bn_bowl_under : 0), a, min(0.42 * y, H)))
                each concat([["shell", [c[0], c[1], c[2] - E[i], c[3] - back], z, [gx, gf, gx, gb], min(0.56 * r, 0.65 * H), wave, bn_wave_gap]],
                    down > 0 && L[i] > 0 ? [["low", [c[0], c[1], c[2], c[3]], 3, E[i] > 0 ? E[i] + 0.2 * gx : 0, L[i] + 0.5 * gb, Z]] : [],
                    n == 1 && down > 0 && L[i] > 0 && low && Z >= 7 ? [["grip", (c[0] + c[2] - E[i]) / 2, c[3] - L[i], Z, 10]] : [])],
            [for (i = [0 : n - 1]) if (E[i] > 0) bn_lie(C[i][2] - 0.3, C[i][1], Z, Q[i][0], Q[i][1])], [for (i = [0 : n - 1]) if (G[i] > 0) bn_stand(C[i][0] + (Q[i][0] < 4 ? 1 : 0), C[i][3] - (Q[i][0] < 4 ? 1 : 0), Z, Q[i][0], Q[i][1] > 0 ? Z - Q[i][1] - 0.3 : max(low_at[i], Z - 10))],
            pour ? [for (q = [[0, 1, 225], [2, 1, 315], [2, 3, 45], [0, 3, 135]]) if ((q[1] == 1 || L[0] == 0) && (q[0] == 0 || E[0] == 0)) ["spout", C[0][q[0]], C[0][q[1]], q[2], 10, 4]] : []),
        down > 0 ? [] : [for (i = [0 : n - 1]) if (L[i] > 0) ["ledge", C[i][0], C[i][2], C[i][3], -1, L[i], h]], [for (i = [0 : n - 1]) if (L[i] > 0) [(C[i][0] + G[i] + C[i][2] - E[i]) / 2, C[i][3] - L[i] / 2, Z, C[i][2] - E[i] - C[i][0] - G[i] - 3, s - 3, bn_label(P, kind, i), 0, i]],
        [], h, concat(small < bn_finger ? [["count", bn_finger, small]] : [],
            // a wide bowl is there for a whole pack: two squares or more
            n < floor(bn_get(kind, P, "nx")) * floor(bn_get(kind, P, "ny")) && B[2] - B[0] < 70 ? [["wide", 2 * bn_gu, B[2] - B[0]]] : [],
            // screws of one thread: the longest has to lie flat in its place, and beside the one to look at a bowl has to be 24 wide
            bn_get(kind, P, "thread") > 0 ? let (T = bn_lengths(P), d = bn_get(kind, P, "thread"), F = [for (i = [0 : 1 : min(n, len(T)) - 1]) let (c = C[i], v = min(max(c[2] - c[0] - E[i], c[3] - c[1] - L[i]) - 1.5 - T[i] - bn_head(d)[2], bn_get(kind, P, "sample") > 0 ? c[2] - c[0] - bn_lie_w(d) - 24.3 : 99)) if (v < 0) -v]) len(F) > 0 ? [["wide", B[2] - B[0] + max(F), B[2] - B[0]]] : [] : [],
            let (Y = [for (i = [0 : n - 1]) if (s > 0 && bn_label(P, kind, i) != "" && L[i] == 0) C[i][3] - C[i][1]]) len(Y) > 0 ? [["deep", s + 22, min(Y)]] : [])];
// the curve in front, l long, for a place H deep: round from 15 degrees, then a straight slope of 68 up to the rim, where the finger needs no grip to bring a small thing up. In deep places there is no room for that: there it ends upright
function bn_front(l, H) = (l - H / tan(68)) / (sin(68) - sin(15) - (cos(15) - cos(68)) / tan(68)) >= 12 ? [l, H, 15, 68] : [l, H, 15];
// the plain bin's own plan. Its tenth entry: the lengths as printed lines, [x, y, z, length]
function bn_plan_plain(P, B, h0) = let (kind = "plain", lip = bn_get(kind, P, "lip") > 0, h = bn_under_lip(P, kind, bn_get(kind, P, "rise") > 0 && !lip && bn_loose(B) ? h0 + 4.4 : h0), own = lip ? 1.4 : 0,      // (own: the rim is thicker than the wall; the front wall is as thick, so that nothing is slid up against its underside)
        flow = bn_is_flow(kind, P), F = flow ? bn_flow(P, B, h) : [bn_cells(kind, P, B, h), 0], C = [for (c = F[0]) c[1] - B[1] < 0.01 ? [c[0], c[1] + own, c[2], c[3]] : c], n = len(C),
        sink = flow || bn_grid_own(kind, P) || bn_even(C, B) == n, low = [for (c = C) sink && bn_sinks(c, B)], feet = bn_loose(B) && bn_get(kind, P, "light") <= 0, r = bn_get(kind, P, "curve"), s = bn_get(kind, P, "strip"), show = bn_get(kind, P, "sample") > 0 && s > 0 && s <= 12, T = bn_lengths(P), ribs = [for (i = [0 : n - 1]) !low[i] && bn_get(kind, P, "light") > 0 ? 0 : flow ? (i >= len(T) ? 1 : 0) : show && (bn_word_is(bn_label(P, kind, i), "Nuts") || bn_word_is(bn_label(P, kind, i), "Washers")) ? 1 : 0],      // (nuts and washers lie flat: in their places the floor has soft ridges, 1.2 high, 2 wide, 4 apart, found and tested for the bowls: a nail gets under, or a press on one side lifts the other. Not over hollow feet: they would hang)
        pour = bn_get(kind, P, "pour") > 0 && !show && !lip && bn_loose(B) && h >= 12, L = [for (i = [0 : n - 1]) bn_ledge_of(P, kind, B, C[i], h, i)],
        // what stands in each place: [thread, length, bottom of the hole], thread 0: nothing (too long, or M2 x 4: too short for a finger under its head and enough hole). A place named M3, without a length, takes any that goes in
        S = [for (i = [0 : n - 1]) let (d = !show || L[i] == 0 ? 0 : flow ? (i < len(T) ? bn_get(kind, P, "thread") : 0) : bn_word_thread(bn_label(P, kind, i)), foot = (low[i] || feet) && bn_over_foot(C[i][0] + bn_hold_x(d), C[i][3] - bn_hold_y(d, L[i]) + bn_hold_front(d), d / 2 + bn_hold_r), g = foot ? bn_hold_low : 0.4, most = bn_hold_longest(d, h, g))
            d == 0 || C[i][2] - C[i][0] < bn_hold_w(d) + 14 || most < 2 * d ? [0, 0, 0] : !flow ? [d, 0, g] : T[i] <= most + 0.01 && T[i] >= 5 - (d > 2 ? 1 : 0) ? [d, T[i], max(g, h - bn_hold_down(d) - T[i] - 0.2)] : [0, 0, 0]],
        G = [for (q = S) q[0] > 0 ? bn_hold_w(q[0]) : 0], small = min([for (c = C) min(c[2] - c[0], c[3] - c[1])]))
    [h, concat([for (i = [0 : n - 1]) let (c = C[i], x = c[2] - c[0], y = c[3] - c[1], z = low[i] ? -bn_sink : 0, H = h - z, side = low[i] ? [bn_sink_side, 0, 45] : [min(5, x / 5, y / 5), 0, 45], back = L[i] > 0 ? L[i] + 4 : side[0], f = min(r, y - back - 9, H / 0.75))
                ["tub", c, z, min(4, x / 4, y / 4), [side, f > side[0] + 2 ? bn_front(f, H) : side, side, L[i] > 0 ? [back, 0, 38] : side], 0.3, ribs[i]]],
            pour ? [for (i = [0 : n - 1], q = [[0, 1, 225], [2, 1, 315], [2, 3, 45], [0, 3, 135]]) if (abs(C[i][q[0]] - B[q[0]]) < 0.1 && abs(C[i][q[1]] - B[q[1]]) < 0.1 && (q[1] == 1 || L[i] == 0)) ["spout", C[i][q[0]], C[i][q[1]], q[2], 10, 4]] : [],
            [for (i = [0 : n - 1]) let (d = S[i][0]) if (d > 0) ["hold", C[i][0] + bn_hold_x(d), C[i][3] - bn_hold_y(d, L[i]) + bn_hold_front(d), d / 2 + bn_hold_r, S[i][2], h - bn_hold_down(d), d, S[i][1], C[i][0], C[i][0] + bn_hold_w(d), C[i][3] - bn_hold_y(d, L[i]), h, C[i][3]]]),
        concat([for (i = [0 : n - 1]) if (L[i] > 0) ["ledge", C[i][0] + G[i] + (G[i] > 0 ? 0.6 : 0), C[i][2], C[i][3], -1, L[i], h]],
            [for (i = [0 : n - 1]) let (d = S[i][0]) if (d > 0) each [["ledge", C[i][0], C[i][0] + G[i], C[i][3], -1, L[i] - 0.3, h - bn_hold_down(d)], ["block", C[i][0] - 0.6, C[i][3] - bn_hold_y(d, L[i]), C[i][0] + bn_hold_x(d) + d / 2 + bn_hold_r + 1.2, C[i][3] + 0.6, h - bn_hold_down(d)]]]),
        s > 0 ? [for (i = [0 : n - 1]) if (C[i][3] - C[i][1] >= s + 22 && h >= s - 1) let (line = flow && i < len(T)) [(C[i][0] + G[i] + C[i][2]) / 2, C[i][3] - (line ? 2.95 : s / 2), h, C[i][2] - C[i][0] - G[i] - (flow ? 2 : 3), line ? 4.8 : s - 3, bn_label(P, kind, i), 0, i]] : [],
        [], h, concat(small < bn_finger ? [["count", bn_finger, small]] : [], flow && F[1] * bn_gu > B[3] - B[1] + 6 ? [["deep", F[1] * bn_gu, B[3] - B[1]]] : [],
            flow && F[2] > F[3] ? [["wide", bn_gu * F[2], B[2] - B[0]]] : [],
            // words that were asked for and have no room behind the opening: say so, do not just leave them out
            let (Y = [for (i = [0 : n - 1]) if (s > 0 && bn_label(P, kind, i) != "" && C[i][3] - C[i][1] < s + 22) C[i][3] - C[i][1]]) len(Y) > 0 ? [["deep", s + 22, min(Y)]] : []),
        [], 0, flow ? [for (i = [0 : 1 : min(n, len(T)) - 1]) if (L[i] > 0 && s <= 12 && T[i] <= C[i][2] - C[i][0] - G[i] - 1.6) [C[i][0] + G[i] + 0.8 + max(0, (C[i][2] - C[i][0] - G[i] - 1.6 - T[i]) / 2), C[i][3] - L[i] + 0.5, h, T[i]]] : []];

// ---------------------------------------------------------------- lanes: cutlery, kitchen tools, scissors. Two short kinds share a lane, one behind the other
// The handles lie on a smooth bar, above walls that go almost down to the floor there: one open valley for the hand across the whole bin, the same for the first and for the last piece. A flat handle is
// so high above the floor that fingers get hold of it from both sides, without pressing anything. Arched forks and spoons bridge the bar. Thick handles need none. The front is solid under the words, so all handles end in one line and nothing hides under a ledge
// the lanes as they are made. people: so many of each. longest: a cutlery set grows and shrinks as one, so the longest piece tells the others. handle: how thick a knife's handle is: knives do not go into each other
function bn_has_sign(t, w, i = 0) = i >= len(w) ? len(t) > i && t[i] == "|" : i < len(t) && t[i] == w[i] && bn_has_sign(t, w, i + 1);
function bn_items(P) = let (I = bn_get("lanes", P, "items"), n = bn_get("lanes", P, "people"), g = bn_get("lanes", P, "longest"), t = bn_get("lanes", P, "handle"), f = g > 0 ? g / bn_most([for (k = I) k[2]]) : 1)
    [for (k = I) let (z = t > 0 && bn_has_sign(k[0], "knife")) [k[0], n > 0 ? n : k[1], ceil(k[2] * f - 0.01), k[3], z ? t : k[4], z ? t : k[5]]];
function bn_lanes(I, D, i = 0) = i >= len(I) ? [] : i + 1 < len(I) && I[i][2] + I[i + 1][2] + 12.4 + bn_wall <= D ? concat([[i, i + 1]], bn_lanes(I, D, i + 2)) : concat([[i]], bn_lanes(I, D, i + 1));
// piles beside each other in one lane: as few as the height allows. What does not go into the next one (knives) slides off a pile of more than 6, forks and spoons off one of more than 8
function bn_nests(k) = k[5] < 0.7 * k[4];
function bn_piles(k, h, b, m = 1) = m >= k[1] || m >= 4 || bn_pile_h(k, m, b) <= min(h, 60) && ceil(k[1] / m) <= (bn_nests(k) ? 8 : 6) ? m : bn_piles(k, h, b, m + 1);
function bn_thick(k) = k[4] >= 11 && (k[5] >= 8 || k[5] == 0) || k[5] >= 8 && bn_nests(k);      // thick enough for fingers as it lies there
// what an arch leaves free below it at the bar (0 more for each: nothing is known, so it counts as flat). b: height of the bar, 0: there is none. What does not bridge it lies at a slant: so much higher is its handle's end
function bn_arch(k) = k[5] > 0 ? 0.75 * bn_clamp(k[4] - k[5], 0, 15) : 0;
function bn_rise(k, b) = b <= 0 || bn_thick(k) ? 0 : 1.5 * max(0, b - bn_arch(k));
function bn_pile_h(k, m, b) = k[4] + (ceil(max(1, k[1]) / m) - 1) * k[5] + bn_rise(k, b);
function bn_hand(k) = min(k[3], k[5] >= 8 ? 24 : 18);                             // how wide a handle is; the width given is that of the widest place
bn_lane_beside = 18;                                                                 // room for a finger beside each handle; at the outer walls a little less, they are low there
function bn_pile_gap(k) = max(3, bn_lane_beside + bn_hand(k) - k[3]);
function bn_pile_w(k, m) = k[3] * m + bn_pile_gap(k) * (m - 1);
function bn_lane_w(I, M, l, o) = bn_most([for (k = l) let (w = bn_pile_w(I[k], M[k])) max(w + 5, w - I[k][3] + bn_hand(I[k]) + o)]);      // o: room beside the handles in this lane, both sides together
// what is left over goes to the narrow lanes first: the level that they are filled up to
function bn_level(Q, S, a, b, i = 24) = i <= 0 ? a : let (m = (a + b) / 2) bn_sum([for (q = Q) max(q, m)], len(Q)) > S ? bn_level(Q, S, a, m, i - 1) : bn_level(Q, S, m, b, i - 1);
function bn_same(E, i) = i + 1 < len(E) && E[i + 1] == E[i] ? bn_same(E, i + 1) : i;      // the last one of a run of equal ones
bn_bar_h = 6;                           // the bar, and the walls between the handles: lower than that
bn_low = 3;
bn_give = 3.6;                          // how far the front goes back at the floor
function bn_plan_lanes(P, B, h0) = let (kind = "lanes", us = bn_get(kind, P, "drawer"), h = us > 0 ? min(h0, 7 * us + 4.4 - bn_floor) : h0, I = bn_items(P), s = bn_get(kind, P, "strip"), yf = B[1] + s, y1 = B[3], D = y1 - yf, N = bn_lanes(I, D), n = len(N), give = s >= 8 ? bn_give : 0, ga = give > 0 ? 1 : 2.6, gb = 3,      // ga, gb: before and behind a thing, where the floor curves up
        lift = bn_get(kind, P, "lift") > 0 && min([for (l = N) I[l[0]][2]]) >= 120, low = lift ? bn_bar_h : 0, M = [for (k = I) bn_piles(k, h, low)], top = bn_most([for (i = [0 : len(I) - 1]) bn_pile_h(I[i], M[i], low)]),
        many = bn_most([for (i = [0 : len(I) - 1]) (ceil(I[i][1] / M[i]) - 1) * I[i][5]]), 
        // the drawer above is the lid, us units high or as low as it can be: the walls go so far up to it that no handle gets over them. What is bulky needs walls as high as its pile
        lid = 7 * ceil((top + bn_floor - 4.5) / 7) + 4.4 - bn_floor, bulky = bn_most([for (k = I) k[5]]) > 9 || !bn_nests(I[0]) && len(I) == 1, high = bulky ? top : max(min(top + (top > 45 ? 5 : 0), many + 12), min(lid - 5.6, bn_most([top, 42])), bn_most([for (i = [0 : len(I) - 1]) if (!bn_nests(I[i]) || bn_rise(I[i], low) > 0) bn_pile_h(I[i], M[i], low)])), hb = bn_up(min(h, max(16, high))), t = bn_div(hb - 0.1), Q0 = [for (i = [0 : n - 1]) bn_lane_w(I, M, N[i], i == 0 || i == n - 1 ? 31.5 : n > 3 ? bn_lane_beside : 5)], W = B[2] - B[0], room = W - (n - 1) * t,
        need = bn_sum(Q0, n),
        v = bn_level(Q0, room, 0, room), Q = need > room ? Q0 : [for (q = Q0) max(q, v)], X = [for (i = [0 : n - 1]) B[0] + bn_sum(Q, i) + i * t],
        // where a lane ends at a wall because its things are much shorter: behind it is a compartment for small things. 0: the lane goes to the back, where its floor runs up
        E0 = [for (l = N) let (e = yf + I[l[0]][2] + ga + gb) len(l) == 1 && y1 - e - t >= 17 ? e : 0], E = [for (e = E0) e > 0 ? bn_most([for (g = E0) if (abs(g - e) < 6 && y1 - g - t >= 17) g]) : 0],
        // [x0, y0, x1, y1, which, how far the floor runs up at the back]
        C = [for (i = [0 : n - 1]) each let (a = X[i], b = i == n - 1 ? B[2] : X[i] + Q[i], l = N[i]) len(l) == 1 ? (E[i] > 0 ? concat([[a, yf, b, E[i], l[0], 5]], i > 0 && E[max(0, i - 1)] == E[i] ? [] : [[a, E[i] + t, let (j = bn_same(E, i)) j == n - 1 ? B[2] : X[j] + Q[j], y1, -1, 6]]) : [[a, yf, b, y1, l[0], bn_clamp(y1 - yf - I[l[0]][2] - ga + 0.9, 3, 0.8 * hb)]])
            : let (m = yf + I[l[0]][2] + 6.2 + (D - I[l[0]][2] - I[l[1]][2] - 12.4 - t) / 2) [[a, yf, b, m, l[0], 5], [a, m + t, b, y1, l[1], 5]]],
        far = bn_most([for (l = N) I[l[0]][2]]), near = min([for (l = N) I[l[0]][2]]), bar = yf + 0.34 * near, dy = yf + 0.35 * far, half = 0.35 * far - 1.5, open = bn_get(kind, P, "front") != "" ? 1 : -2)
    [hb, concat([for (c = C) ["trough", [c[0], c[1] - (c[1] < yf + 1 ? give : 0), c[2], c[3]], 0, 5, min(6, (c[2] - c[0]) / 4), c[5]]],
            bn_get(kind, P, "dip") > 0 ? [["dip", "x", B[0] + open, B[2] - open, dy, half, min(0.6 * hb, bn_low)]] : []),
        concat(give > 0 ? [["ledge", B[0], B[2], yf - give, 1, give, hb]] : [], lift ? [for (c = C) if (c[1] < yf + 1 && !bn_thick(I[c[4]])) ["bar", c[0], c[2], bar, bn_bar_h]] : []),
        s > 0 ? [for (i = [0 : n - 1]) [X[i] + Q[i] / 2, B[1] + s / 2, hb, Q[i] - 3, s - 2, len(N[i]) == 1 ? I[N[i][0]][0] : str(I[N[i][0]][0], " / ", I[N[i][1]][0]), 0, i]] : [],
        [for (c = C) if (c[4] >= 0) each let (k = I[c[4]], m = M[c[4]], w = bn_pile_w(k, m), y = c[1] + (c[1] < yf + 1 ? ga : 2.6), z = lift && c[1] < yf + 1 && !bn_thick(k) ? bn_bar_h + 0.2 : 2) [for (j = [0 : m - 1]) let (x = (c[0] + c[2]) / 2 - w / 2 + (j + 0.5) * k[3] + bn_pile_gap(k) * j) ["box", [x - k[3] / 2, y, x + k[3] / 2, y + k[2]], z, bn_pile_h(k, m, low) - z, 0]]],
        top, concat(need > room ? [["wide", need + (n - 1) * t, W]] : [], far + ga + 1.6 > D ? [["deep", far + ga + 1.6 + s, D + s]] : [], top > h ? [["high", top, h]] : [])];
// ---------------------------------------------------------------- scissors, a kind of its own. Each pair has its place: its rings in front in an open bay, the blades in a narrow lane, the points under a roof.
// The front wall stops the rings, so nothing comes out from under the roof by itself: lift the rings, then pull. The lane's floor is higher than the bay's: the rings stand free for thumb and finger.
// Beside and behind the blades: small compartments. [name, how many, length, width over the rings, height, not used]
bn_snip = 4;                            // the blades' lane is so much higher than the bay
function bn_hood(k) = bn_clamp(0.145 * k[2], 18, 32);      // so much of the points is under the roof: a short pair has to be lifted steeper, so less
function bn_funnel(k) = bn_clamp(0.07 * k[2], 8, 16);                             // so deep is the funnel before the roof
function bn_plan_scissors(P, B, h) = let (kind = "scissors", I = [for (k = bn_get(kind, P, "items"), j = [1 : max(1, min(12, k[1]))]) k], s = bn_get(kind, P, "strip"), n = len(I), yf = B[1] + s, y1 = B[3], D = y1 - yf, t = bn_wall, top = bn_most([for (k = I) k[4]]) + 0.4,
        S = [for (k = I) bn_clamp(0.5 * k[3], 28, 46)], T = [for (k = I) bn_clamp(0.28 * k[3], 18, 25)],      // the lane for the blades; the roof over the points
        roof = bn_most([for (w = T) bn_snip + 6 + w / 3 + 1.2]), up = max(top, roof), hb = bn_up(min(h, up <= 19.6 ? 19.6 : up)),      // 25.4 with the foot: a drawer of 3 units is shut by the one above
        W = B[2] - B[0], Y = [for (k = I) k[3] + (up - k[4] > 9.5 ? 29 : 5)],      // a flat pair lies deep in a bin for thick ones: more room beside it for fingers
        need = bn_sum(Y, n) + (n - 1) * t, more = max(0, W - need) / n, X = [for (i = [0 : n - 1]) B[0] + bn_sum([for (y = Y) y + more + t], i)], E = [for (i = [0 : n - 1]) i == n - 1 ? B[2] : X[i] + Y[i] + more],
        far = bn_most([for (k = I) k[2]]), near = min([for (k = I) k[2]]), open = bn_get(kind, P, "front") != "" ? 1 : -2)
    [hb, concat([for (i = [0 : n - 1]) each let (k = I[i], a = X[i], b = E[i], m = (a + b) / 2, r = S[i] / 2, yc = yf + 0.5 * k[2] + 2, e0 = yf + k[2] + 5, e = y1 - e0 - t >= 26 ? e0 : y1, yh = yf + k[2] + 2 - bn_hood(k), side = m - r - t - a)
                concat([["trough", [a, yf, b, yc], 0, 5, 2, 3], ["trough", [m - r, yc - 9, m + r, yh - bn_funnel(k)], bn_snip, 4, 3, 1], ["tunnel", m, yh, yf + k[2] + 4, T[i], bn_snip, 6, S[i] - 1, bn_funnel(k) + 3]],
                    side >= 15 ? [["trough", [a, yc + t, a + side, e], 0, 4, 4, 5], ["trough", [b - side, yc + t, b, e], 0, 4, 4, 5]] : [], e < y1 ? [["trough", [a, e + t, b, y1], 0, 5, 5, 5]] : y1 - e0 - t >= 9 ? [["trough", [m - r, e0 + t, m + r, y1], 0, 3, 3, 3]] : [])],
            [["dip", "x", B[0] + open, B[2] - open, yf + 0.25 * near + 1, 0.25 * near - 2, 6]]), [],
        s > 0 ? [for (i = [0 : n - 1]) [(X[i] + E[i]) / 2, B[1] + s / 2, hb, E[i] - X[i] - 3, s - 2, I[i][0], 0, i]] : [],
        [for (i = [0 : n - 1]) each let (k = I[i], m = (X[i] + E[i]) / 2, y = yf + 2, w = 0.28 * bn_clamp(0.4 * k[3], 22, 38)) [["box", [m - k[3] / 2, y, m + k[3] / 2, y + 0.42 * k[2]], 0.2, k[4], 0], ["box", [m - w, y + 0.42 * k[2] - 0.5, m + w, y + k[2] - bn_hood(k) - 8], bn_snip + 0.2, min(k[4], 8), 0], ["box", [m - w * 0.8, y + k[2] - bn_hood(k) - 8.5, m + w * 0.8, y + k[2]], bn_snip + 0.2, 5, 0]]],
        top, concat(need > W ? [["wide", need, W]] : [], far + 5.2 > D ? [["deep", far + 5.2 + s, D + s]] : [], up > h ? [["high", up, h]] : [])];

// a small open tray where nothing else is: the biggest of these boxes, if fingers fit into it
function bn_spare(R) = let (S = [for (b = R) let (x = b[2] - b[0], y = b[3] - b[1]) x < 20 || y < 20 ? 0 : x * y], m = bn_most(S)) m > 0 ? [for (i = [0 : len(R) - 1]) if (S[i] == m) ["cell", R[i], 0, 4, 3, 0]] : [];

// ---------------------------------------------------------------- racks: things side by side on two or three low combs, free to grab between them. n places of width w[i], spread over the room
function bn_spread(w, W) = let (n = len(w), more = (W - bn_sum(w, n)) / (n + 1)) [for (i = [0 : n - 1]) bn_sum(w, i) + w[i] / 2 + max(0, more) * (i + 1)];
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
bn_pad_side = 3;                          // how thick a pad's sides are
function bn_tool_pad(B, x, y, w, z, k, top, round, side = bn_pad_side) = let (a = x - w / 2 - side, b = x + w / 2 + side) ["cradle", a < B[0] + 3 ? B[0] - 0.6 : a, b > B[2] - 3 ? B[2] + 0.6 : b, y, 12, x, w, z, k, top, round];
// the pad for a thin end. The end lies on a slope that begins under tools 2 shorter and runs on to tools `more` longer; behind it stands a low wall. So a tool leans with its handle against the bin's wall, whatever maker it is from.
// (A thick handle nearly lies on the floor, so its tip cannot go lower for a shorter tool, only higher for a longer one)
// e: where the handle ends, u: 1 it lies in front, -1 at the back; L: how long the tool is, z: its underside there
bn_slope = 0.5;                         // how steep
function bn_tool_tip(B, x, e, u, L, more, w, z, k, top, side, front) = let (d = min(1.2, z - 0.6), a = x - w / 2 - side, b = x + w / 2 + side, y = e + u * (L - d / bn_slope + 0.2), y1 = e + u * (L + more), y2 = y1 + 2.4 * u) ["tip", a < B[0] + 3 ? B[0] - 0.6 : a, b > B[2] - 3 ? B[2] + 0.6 : b, y - 8 * u, y, u > 0 ? min(y2, B[3] + 0.6) : max(y2, front), x, w, z - d - 0.1, -u * k, top, y1];
// words for n places at X (from the left), each as wide as its place
function bn_place_words(kind, P, B, s, z, X, N = []) = let (n = len(X), Q = [for (i = [0 : 1 : n - 1]) len(N) > i ? N[i] : bn_label(P, kind, i)], l = [for (q = Q) 2 + len(q)],
        // two words share the room between their things by how long they are; no word goes further than 3 from the middle of its thing
        E = [for (i = [0 : n]) i == 0 ? 0 : i == n ? B[2] - B[0] : X[i - 1] + (X[i] - X[i - 1]) * l[i - 1] / (l[i - 1] + l[i])]) s <= 0 ? [] : [for (i = [0 : n - 1]) let (a = max(E[i], 2 * X[i] - E[i + 1] - 6), b = min(E[i + 1], 2 * X[i] - E[i] + 6)) [B[0] + (a + b) / 2, B[1] + s / 2, z, b - a - 3, s - 3, Q[i], 0, i, 0, 1]];
// the two outer walls are lower between the pads in front and at the back. Not too low in a deep bin: between two feet the floor is only 1 thick, so these walls alone keep it from bending when it is lifted out full
function bn_side_dips(kind, P, B, hb, ya, yb) = let (half = (yb - ya) / 2, low = bn_clamp(6 + (B[3] - B[1] - 170) / 14, 6, 13)) bn_get(kind, P, "lip") > 0 || bn_get(kind, P, "front") != "" || hb < 9 || half < 26 || hb < low + 2 ? [] : [for (x = [[B[0] - 3, B[0] + 1], [B[2] - 1, B[2] + 3]]) ["dip", "x", x[0], x[1], (ya + yb) / 2, 24, low, half - 24]];
// the drawer above shuts 1 mm over a bin of the drawer's full height. How high that is over the floor, in the lowest drawer that takes things up to top
function bn_lid(top) = 7 * ceil((top + bn_floor - 4.4) / 7 - 0.01) + 5.4 - bn_floor;
// a pad is wider than the number says: a handle 3 thicker still lies down in it. Less for thin ones, which would roll
function bn_tool_room(v) = min(4, 1 + v / 9);
// how far the handle a has to be from the thin end (f thick) of b beside it: past b's pad, or, where b reaches as far as a's own pad, one wall between the two
function bn_tool_gap(a, b, f, D) = (a[2] + f) / 2 + max(bn_tool_side(b[2]) + (1 + bn_tool_room(b[2])) / 4 + 0.28, b[1] > D - 34 ? bn_tool_side(a[2]) + bn_tool_room(a[2]) / 2 + (1 + bn_tool_room(b[2])) / 4 + 0.15 : 0);
function bn_tip_more(v) = v < 20 ? 5 : 11;      // so much longer than planned a tool may be
function bn_tool_side(v) = v < 20 ? 2.4 : bn_pad_side;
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
                bn_tool_pad(B, X[i], e + u * 14, V[i] + bn_tool_room(V[i]) + pl, z - V[i] / 2 - 0.1, -u * A[i], min(hb, bn_up(z + max(3, 0.05 * V[i] + 1, keepin[i] - z))), 1, m),
                bn_tool_tip(B, X[i], e, u, T[i][1], bn_tip_more(V[i]), F[i] + (1 + bn_tool_room(V[i])) / 2 + pl, zt[i] - F[i] / 2, A[i], min(hb, bn_up(max(zt[i] - F[i] / 2 + bn_slope * bn_tip_more(V[i]) + 2, keepin[i] + (14 - G[i]) * A[i]))), m, y0 - 1.4)]], bn_get(kind, P, "outline") == 0 || bn_get(kind, P, "light") > 0 ? [] : [for (i = [0 : n - 1]) let (x = X[i], b = i % 2 == 1 ? y1 : y0, u = i % 2 == 1 ? -1 : 1, v = V[i] / 2, f = F[i] / 2, g = b + u * G[i], e = b + u * T[i][1]) ["shadow", [[x - v, b], [x + v, b], [x + v, g], [x + f, g], [x + f, e], [x - f, e], [x - f, g], [x - v, g]]]], s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, hb]] : []),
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
        concat([for (i = [0 : n - 1], j = [0, 1]) let (k = T[i], a = j == 0 ? 0.13 * k[1] : 0.66 * k[1] + 4, w = j == 0 ? k[3] + 2 : bn_look(bn_plier, 1 - (a - 4) / k[1], 1) * k[3] + 2.4) bn_tool_pad(B, X[i], i % 2 == 1 ? y1 - a : y0 + a, w + pl, z - 0.1, 0, hb, 0)], bn_get(kind, P, "outline") == 0 || bn_get(kind, P, "light") > 0 ? [] : [for (i = [0 : n - 1]) ["shadow", bn_plier_at(T[i], X[i], i % 2 == 1, y0, y1)]], s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, hb]] : []),
        bn_place_words(kind, P, B, s, hb, [for (x = X) x - B[0]], [for (k = T) k[0]]),
        [for (i = [0 : n - 1]) ["poly", bn_plier_at(T[i], X[i], i % 2 == 1, y0, y1), z, T[i][2]]],
        z + thick, concat(need > B[2] - B[0] ? [["wide", need, B[2] - B[0]]] : [], L + 2.5 + s > D ? [["deep", L + 2.5 + s, D]] : [], z + thick > h ? [["high", z + thick, h]] : [])];
function bn_plan_tools_edge(P, B, h) = let (kind = "tools", T = bn_tools(P), n = len(T), pl = bn_get(kind, P, "play"), s = bn_get(kind, P, "strip"), L = bn_most([for (k = T) k[1]]), H = bn_most([for (k = T) k[3]]), W = B[2] - B[0], D = B[3] - B[1], y0 = B[1] + s + (s > 0 ? 1 : 2), sum = bn_sum([for (k = T) k[2]], n),
        X = bn_spread([for (k = T) k[2] + 3.6], W), zt = bn_up(min(h, bn_clamp(0.42 * H, 12, 30))), need = sum + (n + 1) * bn_reach, q = min([for (k = T) k[1]]))
    [zt, [["cell", B, 0, 3, 2, 0]],
        concat([for (y = [y0 + 0.2 * q, y0 + 0.68 * q]) ["comb", B[0], B[2], y, 6, 0, zt, [for (i = [0 : n - 1]) [B[0] + X[i], T[i][2] + 1.4 + pl, 0, 0, 0]]]], s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, zt]] : []),
        bn_place_words(kind, P, B, s, zt, X, [for (k = T) k[0]]), [for (i = [0 : n - 1]) ["box", [B[0] + X[i] - T[i][2] / 2, y0, B[0] + X[i] + T[i][2] / 2, y0 + T[i][1]], 0.1, T[i][3], 0]],
        H, concat(need > W ? [["wide", need, W]] : [], L + 3 + s > D ? [["deep", L + 3 + s, D]] : [], H > h ? [["high", H, h]] : [])];

// a combination wrench by its size and make: [label, length, open end's width, ring, head thickness, shank width, shank thickness]. From makers' tables, 6 to 32 mm (docs/bin-sizes.md); a ratchet's ring is wider and thicker
bn_wr_long = [["usual", 8.6, 62], ["ratchet", 10, 60], ["long", 12, 50], ["longratchet", 13.3, 48], ["short", 4.9, 45]];
function bn_wrench(q, m = "usual") = is_list(q) ? q : let (l = [for (k = bn_wr_long) if (k[0] == m) k][0], r = m == "ratchet" || m == "longratchet" || m == "short") [str(q), l[1] * q + l[2], 2.1 * q + 2.6, r ? 1.55 * q + 4.4 : 1.42 * q + 1.2, max(r ? 0.43 * q + 3.1 : 0, 0.52 * q + 2.4), 0.8 * q + 1, 0.36 * q + 0.8];
function bn_wrench_x(A, i, flat) = i <= 0 ? 0 : bn_wrench_x(A, i - 1, flat) + (flat ? max(max(A[i - 1][2] + A[i][3], A[i - 1][3] + A[i][2]) / 2 + 1.6, min(A[i - 1][5], A[i][5]) < 9.3 ? bn_wr_pinch + (A[i - 1][5] + A[i][5]) / 2 : 0) : max((A[i - 1][4] + A[i][4]) / 2 + 2, (bn_text_w(A[i - 1][0]) + bn_text_w(A[i][0])) / 2));
function bn_wrenches(P) = let (kind = "wrenches", A = [for (q = bn_get(kind, P, "sizes")) bn_wrench(q, bn_get(kind, P, "make"))], m = bn_most([for (a = A) a[1]]), g = bn_get(kind, P, "longest"), f = g > 0 ? g / m : 1) [for (a = A) [a[0], a[1] * f, a[2], a[3], a[4], a[5], a[6]]];
function bn_wrench_room(P) = let (A = bn_wrenches(P), n = len(A), flat = bn_get("wrenches", P, "way") == "flat", j = flat ? 2 : 4) [bn_wrench_x(A, n - 1, flat) + (A[0][j] + A[n - 1][j]) / 2 + 3 + (flat && A[n - 1][5] < 9.3 ? max(0, bn_wr_pinch + (A[n - 1][5] - A[n - 1][j]) / 2 - 1.5) : 0), bn_most([for (a = A) a[1]]) + 3 + bn_get("wrenches", P, "strip")];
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

// on edge: the ring ends in front, in steps, each a little further back than its longer neighbour, so that a fingertip has room on every ring. A ring sits between its step and the front rail and
// nothing holds the open end, so a wrench may be longer or shorter than the table says. Press the ring, and the other end stands up behind. Big rings lie a little higher than their open ends: more way down
bn_tp = 10;                             // half a fingertip
bn_wr_step = 0.72;                      // the least a ring stands further back for each mm to the right, when they are as close as they can be
bn_wr_rise = 11.5;                       // how far a wrench comes up 76 mm behind its front end, where the other fingers are
bn_wr_wall = 12;                        // the walls around: low, the rails and steps stand over them
// The ring of an ordinary combination wrench is turned 15 degrees and set off to one side (Facom 440, Stahlwille 13): it reaches further than its thickness, at its back to one side, at its front to the
// other. Ratchets and double open-end wrenches are straight. [reach at the back, reach at the front], from the ring's diameter
function bn_wr_turned(q, m) = m != "ratchet" && m != "longratchet" && q[3] < 0.85 * q[2];
function bn_wr_d(q, m) = m == "short" ? 0.916 * q[3] - 2.8 : q[3];      // short ones are drawn with a ratchet's wide ring, but those are straight: a turned ring is an ordinary one
function bn_wr_reach(q, m) = bn_wr_turned(q, m) ? [max(q[4] / 2, 0.36 * bn_wr_d(q, m) + 0.8), max(q[4] / 2, 0.2 * bn_wr_d(q, m) + 2)] : [q[4] / 2, q[4] / 2];
bn_wr_pinch = 13;                      // room for a fingertip on both sides of a small one, whose shank is all there is to take
// from one wrench to the next: rings turned either way pass each other, also when two neighbours lie different ways round.
function bn_ring_p(a, b, m) = max(bn_tp, (a[4] + b[4]) / 2 + 2, (bn_text_w(a[0]) + bn_text_w(b[0])) / 2, !bn_wr_turned(a, m) ? 0 : 0.3135 * (bn_wr_d(a, m) + bn_wr_d(b, m)) + (m == "short" ? 1.6 : 2.2),
    m == "short" ? 12.5 : 14, min(a[5], b[5]) < 9.3 ? bn_wr_pinch + (m == "short" ? 1 : 0) + (a[6] + b[6]) / 2 : 0);
function bn_ring_x(A, i, m) = i <= 0 ? 0 : bn_ring_x(A, i - 1, m) + bn_ring_p(A[i - 1], A[i], m);
// the same without any room to spare: how far the rings must step back does not grow with the room between them
function bn_wr_dense(A, i) = i <= 0 ? 0 : bn_wr_dense(A, i - 1) + max(bn_tp, (A[i - 1][4] + A[i][4]) / 2 + 2);
function bn_plan_wrench_tip(P, B, h) = let (kind = "wrenches", A = bn_down(bn_wrenches(P), 1), n = len(A), s = bn_get(kind, P, "strip") > 0 ? 12.6 : 0, s0 = s > 0 ? s : 3, m = bn_get(kind, P, "make"), R = [for (q = A) bn_wr_reach(q, m)], pl = bn_get(kind, P, "play"), W = B[2] - B[0], D = B[3] - B[1],
        big = bn_most([for (k = A) max(k[2], k[3])]),
        // the open ends' middle: they just clear the floor; higher only if a front end is as wide as the back ones (double open-end wrenches) and would have no way down
        zc = bn_up(big / 2 + 0.6 + max(0, bn_most([for (k = A) 1.13 * k[3] + 1.2 - big]))), x0 = max(0.5 + R[0][0], 1.5 + A[0][4] / 2, bn_text_w(A[0][0]) / 2 + 0.5), rx = bn_ring_x(A, n - 1, m), low = bn_get(kind, P, "lip") == 0 && bn_get(kind, P, "front") == "",
        edge = 12.5, need = x0 + rx + edge,      // beside the last ring a finger needs as much as between two
        g = max(0, (W - x0 - rx - edge) / n), X = [for (i = [0 : n - 1]) B[0] + x0 + g / 2 + bn_ring_x(A, i, m) + i * g], y0 = B[1] + s0 + 0.9 + 0.12 * A[0][5],
        // the rings' backs are in line, so that all sit equally close to the straight rail; ex: how much further back a ring starts than the line alone says
        bh = [for (q = A) q[4] < q[6] + 1.6 + pl ? 1.4 : 0], e = [for (q = A) q[3] + 0.35 * q[4]], ex = [for (v = e) e[0] - v], tight = n < 2 ? 1 : bn_wr_dense(A, n - 1) / (X[n - 1] - X[0]),
        step = n < 2 ? 0 : max(0, bn_most([for (i = [1 : n - 1]) (bn_wr_step * (X[i] - X[i - 1]) * tight - ex[i] + ex[i - 1]) / (X[i] - X[i - 1])])),
        deep = bn_most([for (i = [0 : n - 1]) A[i][1] + step * (X[i] - X[0]) + ex[i] + bh[i]]) + s0 + 2.3 + 0.12 * A[0][5],
        k = n < 2 ? 0 : bn_clamp(min([for (i = [1 : n - 1]) (B[3] - 5.4 - bh[i] - A[i][1] - y0 - ex[i]) / (X[i] - X[0])]), step, 1.05), Y = [for (i = [0 : n - 1]) y0 + ex[i] + k * (X[i] - X[0])],
        fr = [y0 + e[0] + 2 - k * X[0], k],
        // the back rail: under the shanks, in front of all open ends; stubby ones have little length to spare, so there it leaves a tenth of the length free
        gt = [for (i = [0 : n - 1]) Y[i] + min(0.64 * A[i][1], (m == "short" ? 0.9 : 1) * A[i][1] - A[i][2] - 8)], rk = n < 2 ? 0 : (gt[n - 1] - gt[0]) / (X[n - 1] - X[0]), ra = gt[0] + min([for (i = [0 : n - 1]) gt[i] - gt[0] - rk * (X[i] - X[0])]),
        F = [for (x = X) fr[0] + fr[1] * x], G = [for (x = X) ra + rk * (x - X[0])],
        // how far each turns; the lowest that its ring may lie for that; then all shanks rest at one height on the front rail (zn), so that their marks need only two layers of the second color
        sn = [for (i = [0 : n - 1]) let (a = F[i] - Y[i]) min(A[i][1] < 6 * A[i][3] ? 0.17 : 0.5, bn_wr_rise / max(30, 76 - a))], zq = [for (i = [0 : n - 1]) zc + bn_clamp(A[i][3] / 2 + 1.2 + (F[i] - Y[i]) * sn[i] - zc, min(0, A[i][3] / 2 + 1.2 + (F[i] - Y[i]) * sn[i] - zc), max(0, (big - A[i][3]) / 2))],
        la = [for (i = [0 : n - 1]) let (q = A[i]) (F[i] + 3 - Y[i] - q[3] / 2) / (q[1] - (q[2] + q[3]) / 2)],
        zn = bn_up(bn_most([for (i = [0 : n - 1]) zq[i] + (zc - zq[i]) * la[i] - A[i][5] / 2])), zr = [for (i = [0 : n - 1]) (zn + A[i][5] / 2 - zc * la[i]) / (1 - la[i])],
        tn = [for (i = [0 : n - 1]) max(0.02, min(sn[i], (zr[i] - A[i][3] / 2 - 1.2) / (F[i] - Y[i])))],
        zs = [for (i = [0 : n - 1]) let (q = A[i], c = Y[i] + q[3] / 2, l = q[1] - (q[2] + q[3]) / 2) [for (y = [F[i] + 3, G[i]]) zr[i] + (zc - zr[i]) * (y - c) / l]],
        // the back rail: so high that no wrench can leave its place under the drawer above, whose floor closes 1 mm over a full bin (7 mm steps). The front one is lower: there the finger presses
        top = max(zc + big / 2, bn_most([for (i = [0 : n - 1]) zr[i] + A[i][3] / 2])), lid = 7 * ceil((top + bn_floor - 4.4) / 7 - 0.001) + 5.4 - bn_floor,
        hb = bn_up(min(h, top - 2, max(zc + 4, bn_most([for (i = [0 : n - 1]) zs[i][1] - A[i][5] / 2 + lid - max(zc + A[i][2] / 2, zr[i] + A[i][3] / 2) + 1])))),
        hf = min(hb, bn_up(zc + 4)),
        // the steps: each begins where the front of the ring before it has passed
        E = [for (i = [0 : n]) i == 0 ? B[0] : i == n ? B[2] : let (a = X[i - 1] + R[i - 1][1] + 0.9) a + max(0, X[i] - A[i][4] / 2 - 1 - a) / 2],
        dish = [for (i = [0 : n - 1]) min(14, 2 * min(X[i] - E[i], E[i + 1] - X[i]) - 1.6)],
        // the labels at one height too: as high in front of the rings as the pressing finger allows
        zl0 = bn_up(min([for (i = [0 : n - 1]) min(hf, zr[i] - A[i][3] / 2 + 14, zr[i] + 0.36 * A[i][3] - 0.84 * (F[i] - Y[i]) * tn[i] - 1.2 + (s > 0 ? bn_clamp((dish[i] - 10) / 2, 0, 2) : 0))])), zl = [for (q = A) zl0],
        gf = [for (i = [0 : n - 1]) 0.6 + A[i][5] / 2 * tn[i]],      // turning, a ring comes a little to the front
        press = [for (i = [0 : n - 1]) min(A[i][4] / 2 - 0.6, 3)])
    [hb, concat([["cell", B, 0, 3, 2, 0]], low ? [["trim", B, bn_wr_wall]] : [], s > 0 ? [for (i = [0 : n - 1]) ["press", X[i], Y[i] - gf[i], zl[i], dish[i], E[i], E[i + 1]]] : []),
        concat([["rack", B[0] + 2.7, B[2] - 2.7, F[0] - fr[1] * (X[0] - B[0] - 2.7) + 3, 6, fr[1], hf, [for (i = [0 : n - 1]) [X[i], A[i][6] + 1.1 + pl, zs[i][0] - A[i][5] / 2 - 0.05, 0, 0]]],
                ["rack", B[0] + 2.7, B[2] - 2.7, ra + rk * (B[0] + 2.7 - X[0]), 6, rk, hb, [for (i = [0 : n - 1]) [X[i], A[i][6] + 1.1 + pl, zs[i][1] - A[i][5] / 2 - 0.05, 0, 0]]],
                ["steps", [for (i = [0 : n - 1]) [E[i], E[i + 1], Y[i] - gf[i], zl[i]]], B[1], s > 0 ? s - 1.6 : 0, 1.6]],
            // an open end so thin that it could slip through its own notch gets a wall behind it
            [for (i = [0 : n - 1]) let (q = A[i], y = min(Y[i] + q[1] + 3.2, B[3] - 0.9)) if (bh[i] > 0) ["wall", [[X[i] - q[4] / 2 - 1, y], [X[i] + q[4] / 2 + 1, y]], 2, bn_up(min(hb, zc + 1))]],
            [for (i = [0 : n - 1]) ["mark", X[i], F[i] + 3, zn - 0.05, A[i][6] + 0.1, 4.4, k]],
            n > 3 && Y[n - 1] - B[1] > 40 ? [["pad", concat([[X[0], B[1] + 1]], [for (i = [0 : n - 1]) [X[i], Y[i] - 2]], [[B[2] - 1, Y[n - 1] - 2], [B[2] - 1, B[1] + 1]])]] : []),
        s > 0 ? [for (i = [0 : n - 1]) [(E[i] + E[i + 1]) / 2, Y[i] - gf[i] - 9.2, zl[i], E[i + 1] - E[i] - 1.6, 6.6, A[i][0], 0, i]] : [],
        // ring, shank on the front rail, on the back rail, open end
        [for (i = [0 : n - 1]) each let (q = A[i], x = X[i], wr = q[3] / 2, wo = q[2] / 2, th = q[4] / 2, y = Y[i], m = (F[i] + G[i]) / 2) [["xcyl", x - th, x + th, y + wr, zr[i], q[3]], ["box", [x - q[6] / 2, y + q[3], x + q[6] / 2, m], zs[i][0] - q[5] / 2, q[5], 0],
            ["box", [x - q[6] / 2, m, x + q[6] / 2, y + q[1] - q[2]], zs[i][1] - q[5] / 2, q[5], 0], ["box", [x - th, y + q[1] - q[2], x + th, y + q[1]], zc - wo, q[2], 0]]],
        top, concat(need > W ? [["wide", need, W]] : [], deep > D ? [["deep", deep, D]] : [], top > h ? [["high", top, h]] : []),
        [for (i = [0 : n - 1]) [[X[i], F[i] + 0.5 - abs(fr[1]) * A[i][6] / 2, zs[i][0] - A[i][5] / 2], [1, 0, 0], bn_asin(tn[i]), [X[i] + press[i], Y[i] + 0.14 * A[i][3]]]]];

// ---- kitchen knives: every blade hangs in a sheath of its own, from heel to point and up to its back, whether the others are there or not. Only handles can be touched.
// The edge hangs free: the knife lies with the end of its handle in a seat and with the first third of its blade on one narrow round bar; the rest touches nothing. It is lifted straight up, never pulled
// along its edge. In a low drawer they lean over; knives a little too long for the drawer lie at a slant, points away from the hand's side.
// part: [] all in one piece, or [how many squares deep the whole is, the first row of this piece]: long knives need a long bin and most printers cannot make one. Row 0: the rail with the seats, one
// square deep; the other piece: the sheaths. Between them the drawer's floor stays free
// what the handle and the neck take up, if only the whole length is known. Makers' tables: 109 of 189, 116 of 220, 135 of 335, 144 of 344
function bn_neck(L) = min(0.6 * L, 67 + 0.22 * L);
function bn_knives_as_said(P) = let (kind = "knives", I = bn_get(kind, P, "items"), n = bn_get(kind, P, "count"), L = bn_get(kind, P, "length"), q = min(L, bn_get(kind, P, "shortest"))) len(I) > 0 ? [for (k = I) [k[0], k[1], len(k) > 2 ? min(k[2], k[1] - 40) : k[1] - bn_neck(k[1]), len(k) > 3 ? k[3] : 50, len(k) > 4 ? k[4] : 21]]
    : [for (i = [0 : n - 1]) let (l = n > 1 ? L - (L - q) * i / (n - 1) : L) [bn_label(P, kind, i), l, l - bn_neck(l), bn_get(kind, P, "blade"), bn_get(kind, P, "handle")]];
// in the order they stand: the shortest at the left, the longest at the right
function bn_knives(P) = let (K = bn_knives_as_said(P), n = len(K)) [for (r = [0 : 1 : n - 1], i = [0 : 1 : n - 1]) if (len([for (j = [0 : 1 : n - 1]) if (K[j][1] < K[i][1] || K[j][1] == K[i][1] && j < i) 1]) == r) K[i]];
// the same, each with one more number: the longest knife whose handle goes into its cup. Its sheath is made for that one, so that two knives that changed places are covered as well
function bn_knives_in(P) = let (K = bn_knives(P), pl = bn_get("knives", P, "play")) [for (k = K) [k[0], k[1], k[2], k[3], k[4], bn_most([for (q = K) if (q[4] <= k[4] + 2.6 + pl) q[1]])]];
function bn_haft(d) = 1.1 * d + 6;      // how high a handle is, by its thickness
bn_reach = 14.8;                        // room for one finger beside a thing, the least
bn_edge_z = 2.8;                        // the bar that carries a blade; between it and the point the edge hangs over the floor
bn_knife_cup = 25;                            // the sheath starts so far before the blade and goes round the front of the handle: many heels begin earlier than people measure
bn_knife_tip = 6;                             // room before the point, the least; up to 20 where the bin has it: a knife longer than entered must not show its point
bn_knife_gap = 18;                      // for fingers between two handles, the least
function bn_knife_z(k, a) = max(bn_edge_z, bn_haft(k[4]) + 2 - k[3], bn_haft(k[4]) - k[3] + 1.4 + (0.6 + (k[4] / 2 + 1.4) * sin(a)) / cos(a));      // (leaning, one side of the handle comes down)
// put in upside down, its handle lies in the same seat and the edge is up: so much higher than the back should be. Up to 10 the sheath covers that too; a chef's blade is too high for it
function bn_knife_up(k) = k[3] - bn_haft(k[4]);
function bn_knife_high(k, a) = bn_knife_z(k, a) + max(k[3], bn_haft(k[4])) + (bn_knife_up(k) > 0 && bn_knife_up(k) <= 10 ? bn_knife_up(k) : 0) + 3;            // of its sheath, along the blade: a finger over the slot does not get down to the back, nor to a point that turns up
function bn_knife_top(k, a) = max(bn_knife_high(k, a) * cos(a), (bn_knife_z(k, a) + max(k[3], bn_haft(k[4]))) * cos(a) + k[4] / 2 * sin(a));
function bn_knife_y(k, g, pl) = 1.9 + (k[4] + 2.6 + pl) / 2 * sin(g);                // from the room's front edge to the end of the handle
// in a bin more than 6 squares deep, which most printers make in two parts: short handles lie up to 14 further back, so that no sheath starts before the third row. D: how deep the room is
function bn_knife_back(k, g, pl, D) = D <= 6 * bn_gu ? 0 : let (s = 2 * bn_gu + 1.6 - bn_half - bn_wall - bn_knife_y(k, g, pl) - (k[1] - k[2] - bn_knife_cup) * cos(g)) s > 0 && s <= 14 && k[1] + s < D - 40 ? s : 0;
function bn_knife_deep(k, g, pl, a, tip = bn_knife_tip) = bn_knife_y(k, g, pl) + (k[5] + tip) * cos(g) + (3 + bn_knife_high(k, a) * sin(a)) * sin(g);
// places from left to right: A[i]: from the one before, B[i]: at least from the left side
function bn_knife_x(A, B, i = 0, o = []) = i >= len(A) ? o : bn_knife_x(A, B, i + 1, concat(o, [max(B[i], (i > 0 ? o[i - 1] : 0) + A[i])]));
// where its sheath ends, from the handle's end on. x: from the left side to the knife
function bn_knife_end(k, g, pl, a, D, x) = k[5] + max(bn_knife_tip, min(20, (D - bn_knife_y(k, g, pl) - bn_knife_back(k, g, pl, D) - (3 + bn_knife_high(k, a) * sin(a)) * sin(g)) / cos(g) - k[5], g > 0 ? (x - pl / 2 - 4.7) / sin(g) - k[5] : 20));
// how it is cut in two for a printer: [first row of the sheaths, how many rows they take], or [] if there is nothing to gain. d: squares of the whole
function bn_knife_cut(P, d) = let (K = bn_knives_in(P), pl = bn_get("knives", P, "play"), D = d * bn_gu - 2 * (bn_half + bn_wall), g = bn_knife_slant(K, D, pl, bn_get("knives", P, "lean")), r = floor((bn_half + bn_wall + min([for (k = K) bn_knife_y(k, g, pl) + bn_knife_back(k, g, pl, D) + (k[1] - k[2] - bn_knife_cup) * cos(g)])) / bn_gu)) r >= 1 && d - r >= 1 ? [r, d - r] : [];
// straight if they go in straight; else as little to the side as leaves 11 behind every point, or 6
function bn_knife_slant(K, D, pl, a) = let (G = [for (t = [bn_knife_tip, 11]) [for (g = [0 : 1.5 : 24]) if (bn_most([for (k = K) bn_knife_deep(k, g, pl, a, t)]) <= D) g]]) len(G[0]) == 0 ? 0 : G[0][0] == 0 || len(G[1]) == 0 ? G[0][0] : G[1][0];
function bn_plan_knives(P, B0, h) = let (kind = "knives", K = bn_knives_in(P), n = len(K), pl = bn_get(kind, P, "play"), s = bn_get(kind, P, "strip"), part = bn_get(kind, P, "part"), cut = len(part) > 1, left = bn_get(kind, P, "hand") > 0,
        own = round((B0[3] + 0.5) / bn_gu), all = cut ? part[0] : own, off = cut ? part[1] * bn_gu : 0, e = bn_half + bn_wall, B = cut ? [B0[0], e - off, B0[2], all * bn_gu - e - off] : B0, W = B[2] - B[0], D = B[3] - B[1], rail = cut && part[1] == 0,
        // as upright as the height allows
        least = min(35, bn_get(kind, P, "lean")), H = [for (a = [least : 5 : 35]) if (bn_most([for (k = K) bn_knife_top(k, a)]) <= h) a], a = len(H) > 0 ? H[0] : 35, top = bn_most([for (k = K) bn_knife_top(k, a)]), g = bn_knife_slant(K, D, pl, a), c = cos(g), w = 5 + pl,
        bk = [for (k = K) bn_knife_back(k, g, pl, D)], F = 10.4, V = [for (k = K) k[0] == "" ? 0 : min(6 + 4.4 * max(4, len(k[0])), k[2] - 14)],
        // "edge down": beside every blade that has room for it after its name; beside the last one always
        S = [for (i = [0 : n - 1]) (V[i] > 0 || i == n - 1) && K[i][2] - 14 >= V[i] + 44 ? 44 : 0],
        E = [for (k = K) k[4] / 2 / cos(a) / c], far = bn_knife_high(K[n - 1], a) * sin(a),
        X0 = bn_knife_x([for (i = [0 : n - 1]) i == 0 ? E[0] + bn_reach - 1 + 40 * sin(g) : E[i - 1] + E[i] + bn_knife_gap / c + (bk[i - 1] - bk[i]) * tan(g)], [for (i = [0 : n - 1]) max((K[i][5] + bn_knife_tip) * sin(g) + w / 2 + 2.2, s > 0 && !rail && V[i] + S[i] > 0 ? (K[i][1] - K[i][2] + 11 + V[i] + S[i]) * sin(g) + (w / 2 / cos(a) + 1.2 + F) * c + 0.6 : 0)]), need = max(X0[n - 1] + E[n - 1] + bn_reach - 1 - 70 * sin(g), X0[n - 1] + (K[n - 1][4] / 2 + 2.7) / c / cos(a)) + far, spare = max(0, W - need) / (g > 0 ? n : n + 1),
        X = [for (i = [0 : n - 1]) X0[i] + spare * (i + 1)], m = left ? -1 : 1, wx = [for (x = X) left ? B[2] - x : B[0] + x], low = bn_clamp(floor(5 * (min([for (k = K) (bn_knife_z(k, a) + k[3] - bn_haft(k[4])) * cos(a)]) - 1)) / 5, 1.6, 8),      // (handles pass over the rim where it is cut in two)
        zt = rail ? bn_up(bn_most([for (k = K) let (u = bn_knife_z(k, a) + k[3] - bn_haft(k[4])) (u + 15) * cos(a)])) : bn_up(top),
        // at each knife: its axis from the handle's end on
        Y = [for (i = [0 : n - 1]) B[1] + bn_knife_y(K[i], g, pl) + bk[i]], U = [for (k = K) bn_knife_z(k, a) + k[3] - bn_haft(k[4])], b = [for (k = K) k[1] - k[2]], start = min([for (i = [0 : n - 1]) Y[i] + (b[i] - bn_knife_cup) * c]),
        // the word lies along the blade, on a shelf F wide and V long at the left of its sheath (for the left hand: at the right)
        Q = [for (k = K) m * (bn_knife_high(k, a) * sin(a) - w / cos(a) / 2 - 1.2)], tz = [for (k = K) bn_up(bn_knife_high(k, a) * cos(a)) - 0.6], named = s > 0 && !rail)
    [zt, concat(bn_get(kind, P, "lip") > 0 ? [] : [["top", low]], [["cell", [B0[0], B0[1], B0[2], B0[3]], 0, 3, 2, 0], ["light", [B0[0] + 1, max(B0[1] + 1, start + 24), B0[2] - 1, B0[3] - 1]]],
            // openings in the low front, down to the floor, between the knives: after rinsing the water runs out there
            n < 2 || bn_get(kind, P, "lip") > 0 || bn_get(kind, P, "front") != "" ? [] : [for (i = [1 : n - 1]) ["drain", (wx[i - 1] + wx[i] - m * tan(g) * (2 * B0[1] - Y[i - 1] - Y[i])) / 2, B0[1] - 3, B0[1] + 1, 4]]),
        concat(rail ? [] : [for (i = [0 : n - 1]) ["sheath", wx[i], Y[i], m * g, m * a, b[i], bn_knife_end(K[i], g, pl, a, D, X[i]), w, K[i][4] + 2.6 + pl, bn_knife_high(K[i], a), U[i], b[i] + bn_clamp(0.22 * K[i][2], 14, 45), bn_knife_z(K[i], a)]],
            named ? [for (i = [0 : n - 1]) if (V[i] + S[i] > 0) ["flag", wx[i], Y[i], m * g, Q[i], b[i] + 11, m * F, V[i] + S[i], tz[i], a]] : [],
            cut && !rail ? [] : [for (i = [0 : n - 1]) ["seat", wx[i], Y[i], m * g, m * a, K[i][4] + 2.6 + pl, U[i] - 1.2, U[i] + 14]]),
        concat(named ? [for (i = [0 : n - 1], j = [0, 1]) if ([V[i], S[i]][j] > 0) let (q = Q[i] - m * (F / 2 + 0.3), v = [V[i], S[i]][j], y = b[i] + 11 + (j == 0 ? v / 2 : V[i] + v / 2)) [wx[i] + q * c - m * y * sin(g), Y[i] + m * q * sin(g) + y * c, tz[i], F - 3.6, v - 4, j == 0 ? K[i][0] : "edge down", 90 + m * g, j == 0 ? i : -1]] : [],
            // the two parts: how they belong together, on the free floor of the rail
            s > 0 && rail ? let (r = bn_knife_cut([for (q = P) if (q[0] != "part") q], all)) len(r) > 0 && r[0] > 0 ? [[(B0[0] + B0[2]) / 2, 32, 0, min(W - 12, 130), 6.4, r[0] == 1 ? "blades right behind" : r[0] == 2 ? "leave 1 square free, then the blades" : str("leave ", r[0] - 1, " squares free, then the blades"), 0, -1]] : [] : []),
        rail ? [] : [for (i = [0 : n - 1]) each let (k = K[i], z = bn_knife_z(k, a), sg = m * sin(g)) [["tilt", wx[i], Y[i], Y[i] + b[i] - 8, 0.1, k[4], bn_haft(k[4]), m * a, U[i], m * g], let (f = b[i] - 9) ["tilt", wx[i] - f * sg, Y[i] + f * c, Y[i] + f * c + 10, 0.1, 2.6, max(4, min(bn_haft(k[4]), k[3]) - 6), m * a, z + k[3] - min(bn_haft(k[4]), k[3]) + 6, m * g],
            ["tilt", wx[i] - b[i] * sg, Y[i] + b[i] * c, Y[i] + b[i] * c + k[2], 0.1, 2.6, k[3], m * a, z, m * g]]],
        top, concat(need > W ? [["wide", need, W]] : [], bn_most([for (k = K) bn_knife_deep(k, g, pl, a)]) > D ? [["deep", bn_most([for (k = K) bn_knife_deep(k, g, pl, a)]), D]] : cut && own != (rail ? 1 : all - part[1]) ? [["deep", rail ? 1 : all - part[1], own]] : cut && !rail && start < e ? [["deep", all * bn_gu, own * bn_gu]] : [], top > h ? [["high", top, h]] : [])];

// ---------------------------------------------------------------- hex keys. ISO 2936: [size, long arm, its longer kinds, short arm]; the small long ones as Bondhus makes them, longer than the standard
bn_hex = [[1.5, 46.5, 77, 91.5, 15.5], [2, 52, 82, 102, 18], [2.5, 58.5, 88, 114.5, 20.5], [3, 66, 98, 129, 23], [4, 74, 104, 144, 29], [5, 85, 120, 165, 33], [6, 96, 141, 186, 38], [7, 102, 147, 197, 41], [8, 108, 158, 208, 44], [10, 122, 180, 234, 50], [12, 137, 202, 262, 57]];
function bn_look(T, x, c, i = 1) = x <= T[0][0] ? T[0][c] : i >= len(T) ? T[len(T) - 1][c] * x / T[len(T) - 1][0] : x <= T[i][0] ? T[i - 1][c] + (T[i][c] - T[i - 1][c]) * (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]) : bn_look(T, x, c, i + 1);
// a size is a number in mm, or a key with a name of its own: ["3/16", 4.76], or ["T25", its thickness, long arm, short arm]
function bn_hexkeys(P) = let (e = bn_get("hexkeys", P, "sleeve"), a = bn_get("hexkeys", P, "arm")) [for (k = bn_get("hexkeys", P, "sizes")) let (q = is_list(k) ? k[1] : k, own = is_list(k) && len(k) > 3)
    [q, own ? k[2] : bn_look(bn_hex, q, 1 + a), own ? k[3] : bn_look(bn_hex, q, 4), (own ? q : 1.14 * q) + e, is_list(k) ? k[0] : str(k)]];      // size, long, short, across the corners, name
// Every key lies with its long arm in a lane from front to back, and turned about that arm: its short arm leans up, to the right or to the left, and is the handle. All handles end at one height.
// The biggest lanes are in the middle, so that no arm crosses a lane. Only keys of the same side need room for fingers between them.
bn_hk_cap = 50; bn_hk_steep = 62;       // no steeper: then its own weight keeps the arm down on its slope. Only a very short arm stands steeper, as far as its handle needs it
bn_hk_out = 8.4;                        // so far a handle stands over the block, at the least
bn_hk_deep = 17.4; bn_hk_deeper = 18; bn_hk_low = 4.9;   // height of the block, with high handles; and how deep the thinnest keys lie. So high that under the next drawer no arm has room to turn over to the other side
bn_hk_gap = 17.9; bn_hk_tight = 15.8;  // between two handles, one behind the other: a finger of nearly 18, or of nearly 16 if a small bin matters more
bn_hk_best = 21.4;                      // ... and one of 20
bn_hk_rib = 1.2; bn_hk_ribs = 2.6;      // between two lanes at their narrowest place: at the least, and what two mouths need
bn_hk_mouth = 1; bn_hk_land = 0.6;      // each lane is a funnel over its whole length: so far it opens to each side, at 45 degrees. Where two of them meet, a ridge so wide stays, a little lower than the block
function bn_asin(v) = 57.2958 * (v + v * v * v / 6 + 0.075 * v * v * v * v * v + 0.0446 * v * v * v * v * v * v * v);      // good up to 0.6; asin() is not in the small language
function bn_sin(v) = let (r = v / 57.2958) r - r * r * r / 6 + r * r * r * r * r / 120;      // sine, for small angles
function bn_tp_side(v) = v <= 0 ? 0 : v >= 6 ? bn_tp : sqrt(bn_tp * bn_tp - (bn_tp - v / 0.6) * (bn_tp - v / 0.6));
function bn_down(L, k) = len(L) < 2 ? L : let (p = L[0], R = [for (i = [1 : len(L) - 1]) L[i]]) concat(bn_down([for (q = R) if (q[k] > p[k]) q], k), [p], bn_down([for (q = R) if (q[k] <= p[k]) q], k));
function bn_hk_asin(v) = v < 0.55 ? bn_asin(v) : 90 - 2 * bn_asin(sqrt((1 - min(v, 1)) / 2));
// how high the handles may end. The answer `up`: 0 a drawer of 4, 1 a high drawer, 2 a drawer of 3
function bn_hk_top(P, h) = let (u = bn_get("hexkeys", P, "up")) min(u == 1 ? 33 : u == 2 ? 19 : 26, h);
// one key: [lean, how deep it lies: z of its lowest point, how far its handle reaches out, z of its highest point]
function bn_hk_lean(k, top, hb) = let (r = k[3] / 2, s = max(1, k[2] - r), t = min(top, hb + bn_hk_out) - hb + bn_hk_low, n = bn_hk_asin(bn_clamp((t - 1.6 * r) / s, 0.02, 0.999)), m = sin(bn_clamp(n, bn_hk_cap, bn_hk_steep)), a = bn_hk_asin(bn_clamp((top - 1.85 * r) / s, 0.02, m)), b = bn_hk_asin(bn_clamp((top - r - r * cos(a)) / s, 0.02, m)), c = bn_hk_asin(bn_clamp((top - r - r * cos(b)) / s, 0.02, m)),
        up = r + s * sin(c) + r * cos(c), z = bn_clamp(top - up, 0, max(0, hb - bn_clamp(up - bn_hk_out, bn_hk_low, max(7, 0.62 * k[3]))))) [c, z, s * cos(c) + r * sin(c), z + up];
// ways to share the keys out, 0 right, 1 left. Best to follow: the big ones to the right, the small ones to the left, each side from the front to the back. Then in rows of two, always the bigger one on the right.
// If neither fits: in turns with the last two changed, or some to the right and then in turns
function bn_hk_ways(n) = concat([for (k = [1 : n]) [for (i = [0 : n - 1]) i < k ? 0 : 1]], [[for (i = [0 : n - 1]) i % 2], [for (i = [0 : n - 1]) i < n - 2 ? i % 2 : 1 - i % 2]], [for (k = [2 : 1 : n - 1]) [for (i = [0 : n - 1]) i < k ? 0 : (i - k + 1) % 2]]);
function bn_hk_on(w, v) = [for (i = [0 : len(w) - 1]) if (w[i] == v) i];
// height of the letters: 6, or 5 with long names like 5/64
function bn_hk_abc(K) = bn_most([for (k = K) len(k[4])]) > 3 ? 5 : 6;
// room a size needs: a point or a stroke is half as wide as a figure
function bn_hk_word(t, abc) = 0.78 * abc * (len(t) - 0.5 * len([for (i = [0 : 1 : len(t) - 1]) if (t[i] == "." || t[i] == "/") i])) + 0.6;
// lanes of one side, from the middle out: x of each
function bn_hk_x(I, K, j, rib) = j <= 0 ? rib / 2 + (K[I[0]][3] + 0.7) / 2 : bn_hk_x(I, K, j - 1, rib) + (K[I[j - 1]][3] + K[I[j]][3]) / 2 + 0.7 + rib;
function bn_hk_side(I, K, A, rib) = let (abc = bn_hk_abc(K)) bn_most([for (j = [0 : 1 : len(I) - 1]) bn_hk_x(I, K, j, rib) + max(A[I[j]][2] + 0.5, K[I[j]][3] / 2 + 1, bn_hk_word(K[I[j]][4], abc) - 0.6 - K[I[j]][3] / 2)]);
// what a way needs. even: the bends of both sides stand in rows; else each side is as close as it can be. [to the right, to the left, how thick each row is on each side, room there is between two rows, depth it needs with the least room, way, even, rib]
function bn_hk_try(w, even, K, A, W, D, front, gap) = let (S = [bn_hk_on(w, 0), bn_hk_on(w, 1)], m = max(len(S[0]), len(S[1])), row = [for (j = [0 : m - 1]) bn_most([for (s = S) if (j < len(s)) K[s[j]][3]])], R = [for (s = S) [for (j = [0 : 1 : len(s) - 1]) even ? row[j] : K[s[j]][3]]],
        E = [for (v = [0, 1]) each let (s = S[v]) [for (j = [0 : 1 : len(s) - 1]) [j, front + bn_sum(R[v], j) + (R[v][j] - K[s[j]][3]) / 2 + K[s[j]][1] + 0.7]]], g = [for (e = E) e[0] > 0 ? (D - e[1]) / e[0] : D - e[1] >= -0.01 ? 99 : -99],
        // width that is left over goes into the mouths
        a = bn_hk_side(S[0], K, A, bn_hk_rib) + bn_hk_side(S[1], K, A, bn_hk_rib), b = bn_hk_side(S[0], K, A, bn_hk_ribs) + bn_hk_side(S[1], K, A, bn_hk_ribs), rib = bn_hk_rib + (bn_hk_ribs - bn_hk_rib) * bn_clamp((W - a) / max(0.1, b - a), 0, 1))
    [bn_hk_side(S[0], K, A, rib), bn_hk_side(S[1], K, A, rib), R, min(g), bn_most([for (e = E) e[1] + e[0] * gap]), w, even, rib];
// the ridge between two lanes, cut to its width: [.., from the left, front, right, back, z]
function bn_hk_ridge(a, b, K, hb, rib) = let (p = K[a[0]], q = K[b[0]], v = b[2] > a[2] ? 1 : -1, x = b[2] - v * (q[3] + 0.7 + rib) / 2, w = bn_hk_land / 2 + 0.05) ["ridge", x - w, max(a[3] - p[3] / 2, b[3] - q[3] / 2) - 0.4, x + w, min(a[3] - p[3] / 2 + p[1], b[3] - q[3] / 2 + q[1]) + 0.75, hb - bn_hk_mouth + (rib - bn_hk_land) / 2];
function bn_plan_hexkeys(P, B, h) = let (kind = "hexkeys", K = bn_down(bn_hexkeys(P), 0), n = len(K), W = B[2] - B[0], D = B[3] - B[1], pl = bn_get(kind, P, "play"), named = bn_get(kind, P, "strip") > 0, abc = bn_hk_abc(K), front = named ? abc + 1.9 : 1.2, 
        // (three squares and wider: 16 will do, so that the 3 x 3 bins people already have on their links stay right)
        gap = bn_get(kind, P, "close") > 0 || W > 100 ? bn_hk_tight : bn_hk_gap,
        top = bn_hk_top(P, h), hb = bn_up(bn_clamp(top - bn_hk_out - 0.2, 5, (top > 30 ? bn_hk_deeper : bn_hk_deep))), A = [for (k = K) bn_hk_lean(k, top, hb)], ways = n < 2 ? [[0]] : bn_hk_ways(n), Q = [for (v = [true, false], w = ways) bn_hk_try(w, v, K, A, W, D, front, gap)],
        // the first that fits with room for a whole finger, else the one with the most room
        mark = [for (i = [0 : len(Q) - 1]) let (q = Q[i], over = q[0] + q[1] - W) (over > 0.01 ? -1000 - over : 0) + (q[3] < gap - 0.001 ? -300 : 0) + 10 * bn_clamp(q[3], -20, bn_hk_best) - (q[6] ? 0 : 8) - (i % len(ways) < n ? 0 : i % len(ways) == n ? 30 : 60) - i / 100], m = max(mark), b = [for (i = [0 : len(Q) - 1]) if (mark[i] == m) i][0],
        q = Q[b], w = q[5], g = bn_clamp(q[3], 5, bn_hk_best), x0 = B[0] + q[1] + max(0, W - q[0] - q[1]) / 2, S = [bn_hk_on(w, 0), bn_hk_on(w, 1)],
        // [key, 1 right | -1 left, x, y of the bend]
        C = [for (v = [0, 1], j = [0 : 1 : len(S[v]) - 1]) [S[v][j], 1 - 2 * v, x0 + (1 - 2 * v) * bn_hk_x(S[v], K, j, q[7]), B[1] + front + bn_sum(q[2][v], j) + q[2][v][j] / 2 + j * g]],
        // depth that is left over: a small open tray at the back, for the odd key
        end = bn_most([for (c = C) c[3] - K[c[0]][3] / 2 + K[c[0]][1] + 0.7]), spare = B[3] - end - bn_wall >= 18 ? [["cell", [B[0], end + bn_wall, B[2], B[3]], 0, 4, 3, 0]] : [],
        wide = min([for (e = Q) e[0] + e[1]]), deep = min([for (e = Q) if (e[0] + e[1] <= max(W, wide) + 0.01) e[4]]), high = bn_most([for (a = A) a[3]]))
    [hb, concat([for (c = C) let (k = K[c[0]], a = A[c[0]]) ["key", c[2], c[3], a[1], k[3] + pl, k[0], k[1], k[2], a[0], c[1], bn_hk_mouth]], q[7] < 2 * bn_hk_mouth + bn_hk_land - 0.05 ? [for (i = [0 : 1 : n - 1], j = [i + 1 : 1 : n - 1]) if (C[i][1] == C[j][1] ? j == i + 1 : i == 0 && C[j - 1][1] != C[j][1]) bn_hk_ridge(C[i], C[j], K, hb, q[7])] : [], spare), [],
        named ? [for (c = C) let (k = K[c[0]], own = bn_hk_word(k[4], abc)) [c[1] > 0 ? min(c[2] + own / 2 + 0.6, B[2] + 0.6 - own / 2) : max(c[2] - own / 2 - 0.6, B[0] - 0.6 + own / 2), c[3] - k[3] / 2 - abc / 2 - 1.7, hb, own, abc, k[4], 0, c[0]]] : [],
        [for (c = C) let (k = K[c[0]], a = A[c[0]]) ["lkey", c[2], c[3], a[1] + k[3] / 2 + 0.05, k[3], k[0], k[1], k[2], a[0], c[1]]], high,
        concat(wide > W + 0.01 ? [["wide", wide, W]] : [], deep > D ? [["deep", deep, D]] : [], high - hb < 6 ? [["high", hb + bn_hk_out, h]] : [])];

// ---------------------------------------------------------------- round lanes for drills, pens, brushes. DIN 338: diameter, length
bn_drill = [[1, 34], [1.5, 40], [2, 49], [2.5, 57], [3, 61], [3.5, 70], [4, 75], [4.5, 80], [5, 86], [5.5, 93], [6, 93], [6.5, 101], [7, 109], [7.5, 109], [8, 117], [8.5, 117], [9, 125], [9.5, 125], [10, 133], [10.6, 133], [11, 142], [11.8, 142], [12, 151], [13, 151]];


// ---------------------------------------------------------------- holes of different sizes in rows: sockets, bits, drills that stand. [size, the wider end]
bn_sock_14 = [[4, 13], [8, 13], [9, 14], [10, 14.5], [11, 16], [12, 17], [13, 18], [14, 20], [15, 21.5]];
bn_sock_38 = [[6, 20], [13, 20], [14, 24], [17, 24], [18, 24.7], [19, 26], [21, 28.8], [22, 32], [24, 33]];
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
function bn_lat_grip(C, Q, i) = max([for (a = [0, 45, 60, 90, 120, 135]) bn_beside(C, Q, i, a)]);
// with k in a row, every other row moved by `half` of a step: [room for fingers, [[x, y], ...], depth it needs]; room -1: it does not go in. hi: how high things stand over the labels, which are seen from 30 degrees in front
function bn_lat_x(Q, W, k, half, j) = let (n = len(Q), a = j * k, R = [for (i = [a : min(n, a + k) - 1]) max(Q[i][0], Q[i][1] - 1)], m = len(R), w = bn_sum(R, m) / m, c = k - 1 + half, g = c > 0 ? (W - 1.6 - w * (k + half)) / c : 0, x0 = 0.8 + (j % 2) * half * (w + g))
    g < 1.6 && c > 0 || 1.6 + R[0] > W ? [] : c > 0 ? [for (i = [0 : m - 1]) x0 + bn_sum(R, i) + R[i] / 2 + i * g] : [W / 2];
// how far the front line of a row stays behind that of a row before it
function bn_lat_gap(A, X, B, Y, s, hi) = max([for (a = [0 : len(A) - 1], b = [0 : len(B) - 1]) let (e = A[a][0], d = B[b][0], x = abs(X[a] - Y[b]), t = (d + e) / 2 + 2, g = x - B[b][1] / 2 - 0.5, r = e / 2 + 0.6)
    max(sqrt(max(0, t * t - x * x)) + (e - d) / 2, s <= 0 ? 0 : max(g >= r ? 0 : e / 2 + sqrt(r * r - max(0, g) * max(0, g)) + 0.8 + s, x < e / 2 + B[b][1] / 4 ? e + 0.8 + s / 2 + 0.58 * hi : 0))]);
function bn_lat_f(Q, X, k, s, hi, j) = let (r = bn_lat_row(Q, k, j)) j == 0 ? [1 + s + (s > 0 ? 0.8 : 0)] : let (F = bn_lat_f(Q, X, k, s, hi, j - 1)) concat(F, [max([for (i = [max(0, j - 3) : j - 1]) F[i] + max(bn_lat_gap(bn_lat_row(Q, k, i), X[i], r, X[j], s, hi), i == j - 1 ? 0.45 * r[0][0] + s : 0)])]);
function bn_lat_row(Q, k, j) = [for (i = [j * k : min(len(Q), j * k + k) - 1]) Q[i]];
function bn_lat_k(Q, W, D, s, hi, k, half) = let (n = len(Q), m = ceil(n / k), X = [for (j = [0 : m - 1]) bn_lat_x(Q, W, k, m > 1 ? half : 0, j)]) min([for (x = X) len(x)]) < 1 ? [-1, [], 999] : let (F = bn_lat_f(Q, X, k, s, hi, m - 1), need = max([for (i = [0 : n - 1]) F[floor(i / k)] + Q[i][0]]) + 1)
    need > D ? [-1, [], need] : let (g = (D - need) / (m + 1), C = [for (i = [0 : n - 1]) let (j = floor(i / k)) [X[j][i % k], F[j] + g * (j + 1) + Q[i][0] / 2]]) [min([for (i = [0 : n - 1]) bn_lat_grip(C, Q, i)]), C, need];
bn_lat_good = 16.6; bn_lat_least = 14.6;       // good room for two fingers, and the least
function bn_lat(Q, W, D, s, hi, k = 1, half = 0.5, best = [-1, [], 999]) = best[0] >= bn_lat_good || k > min(len(Q), 12) ? best : let (a = bn_lat_k(Q, W, D, s, hi, k, half)) bn_lat(Q, W, D, s, hi, half > 0 ? k : k + 1, half > 0 ? 0 : 0.5, a[0] > best[0] || best[0] < 0 && a[2] < best[2] ? a : best);

// as well as it goes in too little room, for the picture: labels may be hidden, fingers may have no room
function bn_lat_any(Q, W, D, s, hi) = let (n0 = len(Q), small = W * D < 100 * n0 || n0 > 3 && W * D < 0.5 * n0 * (14 + Q[0][0]) * (14 + Q[0][0] / 2), a = small ? [-1, [], 999] : bn_lat(Q, W, D, s, hi), b = small || a[0] >= 0 ? a : bn_lat(Q, W, D, s, 0), n = len(Q), k = ceil(sqrt(n * W / D))) b[0] >= 0 ? b : [-1, [for (i = [0 : n - 1]) [(i % k + 0.5) * W / k, (floor(i / k) + 0.5) * D / ceil(n / k)]], b[2] < 999 ? b[2] : D + 42];
// sockets on square posts, drive hole down: it does not matter how thick a maker makes them, and nothing is in the way of the fingers. [side of the post, its height]
bn_post = [[6, 7.4], [9.1, 10.6], [12.3, 14.8]];
bn_sock_long = [50, 63, 83];
function bn_drive(P) = let (v = bn_get("sizes", P, "drive")) v < 0.3 ? 0 : v < 0.45 ? 1 : 2;
// sockets are read in lines: as few straight rows as there is room for fingers, all from left to right; only if that does not go, rows that are moved by half a step
function bn_lat_lines(Q, W, D, s, hi, k) = k < 1 ? [-1, [], 999] : let (a = bn_lat_k(Q, W, D, s, hi, k, 0)) a[0] >= bn_lat_good ? a : bn_lat_lines(Q, W, D, s, hi, k - 1);
// Numbers stand on a slope of 45 degrees BEHIND their sockets, high enough that one sees them over the sockets, and over the drawer's front, looking 50 degrees down. With two rows the slope is between them: the lower line
// belongs to the row in front, the upper line to the row behind. No slope is so high that fingers do not get 13 of a socket, or higher than 12 at its foot.
bn_sl_top = 0.8; bn_sl_gap = 0.6; bn_sl_max = 12;       // the slope's flat top; between two lines of numbers
function bn_sl_deep(s, m) = 0.7072 * (m * s + (m - 1) * bn_sl_gap) + bn_sl_top;
// sockets in m rows, front edges in one line. hi: how high they stand, lo: the least foot of the slope. [room for fingers, places, depth it needs, 1, the slope's front edge, its foot's height, lines]
function bn_lat_slope(Q, W, D, s, hi, m, lo = 2) = let (n = len(Q), k = ceil(n / m), c = [for (i = [0 : k - 1]) max([for (q = concat([Q[i]], k + i < n ? [Q[k + i]] : [])) max(q[0], q[1])])], g = k > 1 ? (W - 1.6 - bn_sum(c, k)) / (k - 1) : 0,
        a = bn_most([for (i = [0 : k - 1]) Q[i][0]]), b = m > 1 ? bn_most([for (i = [k : n - 1]) Q[i][0]]) + 0.6 : 0, r = bn_sl_deep(s, m), z1 = min(bn_sl_max, max(lo, hi - 13 - r)), d1 = max(12.5, (hi - z1) / 1.192 - 4.5), fix = 0.8 + a + r + b + (m > 1 ? 0.6 : 0), need = fix + d1)
    s <= 0 || m > 1 && n < 4 || g < 0.8 || need > D ? [-1, [], need] : let (e = D - fix, d = min(e, max(18, (hi - lo) / 1.192)), y0 = 0.8 + (e - d) / 2, y = y0 + a + d, C = [for (i = [0 : n - 1]) [0.8 + bn_sum(c, i % k) + c[i % k] / 2 + (i % k) * g, i < k ? y0 + Q[i][0] / 2 : y + r + 0.6 + Q[i][0] / 2]])
        [min([for (i = [0 : n - 1]) bn_lat_grip(C, Q, i)]), C, need, 1, y, max(lo, min(z1, hi - 1.192 * d)), m];
// [room for fingers, places, depth it needs, 0: no numbers, 1: numbers on a slope, 2: flat numbers in front of each row, for drawers too narrow for the slope]
function bn_lat_sock(Q, W, D, s, hi, lo = 2) = let (n = min(len(Q), 16), a = bn_lat_slope(Q, W, D, s, hi, 1, lo)) a[0] >= 0 ? a : let (t = bn_lat_slope(Q, W, D, s, hi, 2, lo)) t[0] >= bn_lat_least ? t : let (b = bn_lat(Q, W, D, s, hi)) b[0] >= bn_lat_good ? [b[0], b[1], b[2], s > 0 ? 2 : 0] : let (c = bn_lat_lines(Q, W, D, s, 0, n), d = c[0] >= 0 ? c : bn_lat_any(Q, W, D, s, hi)) [d[0], d[1], d[2], s > 0 ? 2 : 0];
// inch sizes are kept in mm; this is how they are written
bn_inches = [[3.97, "5/32"], [4.76, "3/16"], [5.56, "7/32"], [6.35, "1/4"], [7.14, "9/32"], [7.94, "5/16"], [8.73, "11/32"], [9.53, "3/8"], [11.11, "7/16"], [12.7, "1/2"], [14.29, "9/16"], [15.88, "5/8"], [17.46, "11/16"], [19.05, "3/4"], [20.64, "13/16"], [22.23, "7/8"], [23.81, "15/16"], [25.4, "1 in"], [26.99, "1 1/16"], [28.58, "1 1/8"], [31.75, "1 1/4"]];
// (27 mm is not 1 1/16 inch, which is 26.99: a size somebody typed in mm stays in mm)
function bn_size_name(q) = let (T = [for (k = bn_inches) if (abs(k[0] - q) < 0.004) k[1]]) len(T) > 0 ? T[0] : str(q);
// how thick a socket is at its thickest: the standard for hand sockets (ISO 2725-1) or the thickest maker; for impact sockets from Hazet's sizes
function bn_sock_wide(P, q) = let (v = bn_drive(P), u = bn_look(v == 0 ? bn_sock_14 : v == 1 ? bn_sock_38 : bn_sock_12, q, 1)) bn_get("sizes", P, "deep") < 2 ? u : v == 0 ? max(u, 1.3 * q + 2.4) : v == 1 ? max(22, 1.35 * q + 3) : max(q < 14.5 ? 25 : 30, 1.3 * q + 4);
// [label, thickness, height, size]
function bn_sockets(P) = let (I = bn_get("sizes", P, "items"), v = bn_drive(P), long = bn_get("sizes", P, "deep") % 2 > 0) len(I) > 0 ? [for (i = [0 : len(I) - 1]) [bn_label(P, "sizes", i) != "" ? bn_label(P, "sizes", i) : I[i][0], I[i][1], I[i][2], 0]] : [for (q = bn_get("sizes", P, "sizes")) [bn_size_name(q), bn_sock_wide(P, q), long ? bn_sock_long[v] : v == 0 ? 26 : v == 1 ? (q > 20 ? 38 : q > 15.5 ? 33 : 32) : 40 + 0.76 * max(0, q - 16), q]];
// the hexagon's depth and the free hole behind it, at the least (the least of ISO 2725-1:2007 and :2017): [size, depth, hole]
bn_nut = [[3, 1.4, 1.6], [4, 1.7, 2.1], [5, 2.1, 2.6], [5.5, 2.5, 3.2], [6, 2.9, 3.7], [7, 3.3, 4.8], [8, 4.8, 6], [9, 5.1, 6.3], [10, 5.3, 7.2], [11, 5.8, 8.4], [12, 6.4, 8.4], [13, 6.9, 9.6], [14, 7.4, 10.5], [15, 8, 11.3], [16, 8.5, 12.3], [17, 9.7, 12.6], [18, 10.9, 14.4], [20, 12.4, 14.7], [21, 12.9, 16.8], [24, 14.9, 16.8], [27, 15.9, 21], [32, 18.8, 25.2]];
// inch sizes with a thinner bolt than a metric one of their size has (hole: 1.2 x the bolt, as in the standard of 2007)
bn_nut_inch = [[7.94, 5], [8.73, 5], [9.53, 5.8], [11.11, 7.6]];
function bn_bolt_hole(q) = min(concat([bn_look(bn_nut, q, 2)], [for (k = bn_nut_inch) if (abs(k[0] - q) < 0.02) k[1]]));
bn_nut_play = 0.35;                     // a peg is this much thinner than its nut
function bn_sock_neck(q, v) = q <= 4 ? 6.9 : q <= 5 ? 6.9 + 1.3 * (q - 4) : 8.2 + 1.2 * (q - 5) + (v > 0 ? 0.7 : 0);      // the working end of the smallest ones, at the most
// a peg: [x, y, thickness, up to, thickness above, neck, wide end]. The smallest ones are too thin to hold anything: they get a cup
function bn_nut_peg(x, y, k, v, straight = false) = let (q = k[3], small = q < 6.9) [x, y, q - bn_nut_play, small ? bn_look(bn_nut, q, 1) - 0.1 : min(6, bn_look(bn_nut, q, 1) - 0.2), small ? 0 : min(q - 1.4, bn_bolt_hole(q) - 0.5), small ? (straight ? k[1] : bn_sock_neck(q, v)) : 0, k[1]];
bn_nut_high = [7.4, 9.2, 10.6];        // a peg's height: lower breaks later, higher holds better
bn_cup_wall = 1.2; bn_cup_play = 0.7;
// sockets, each on something of its own: 1 a square post for the drive, 2 a round peg as thick as its nut. A long place for a ratchet in front, if wanted
bn_bar_deep = [33, 38, 46];
function bn_plan_posts(P, B0, h) = let (kind = "sizes", I = bn_sockets(P), n = len(I), v = bn_drive(P), nuts = bn_get(kind, P, "post") > 1 && len(bn_get(kind, P, "items")) == 0, bar = bn_get(kind, P, "bar"), lip = bn_get(kind, P, "lip") > 0 || bar > 0, B = bar > 0 ? [B0[0], B0[1] + bn_bar_deep[v], B0[2], B0[3]] : B0,
        s = bn_get(kind, P, "strip") > 0 ? 7.4 : 0, W = B[2] - B[0], D = B[3] - B[1], hb = bn_up(min(h, nuts ? bn_nut_high[v] : bn_post[v][1])),
        Z = [for (k = I) nuts && k[3] < 6.9 ? max(k[1], v == 0 ? 13 : 0) + bn_cup_play + 2 * bn_cup_wall : k[1]], Q = [for (i = [0 : n - 1]) [Z[i], s > 0 ? 5 * len(I[i][0]) + 1 : 0]], A = bn_lat_sock(Q, floor(W + 0.01), floor(D + 0.01), s, bn_most([for (k = I) k[2]]), bar > 0 ? 6 : 2), C = A[1], both = A[3] == 1, half = both ? ceil(n / A[6]) : n, ys = both ? B[1] + A[4] : 0, ext = both && bar > 0 && bn_most([for (i = [0 : 1 : min(half, len(C)) - 1]) C[i][1] + Q[i][0] / 2]) <= A[4] - 17.4 ? [ys - 8, min(150, W - 50)] : [], top = bn_most([for (k = I) k[2]]))
    [hb, concat([nuts ? ["nuts", B, lip ? 1 : 0, [for (i = [0 : n - 1]) bn_nut_peg(B[0] + C[i][0], B[1] + C[i][1], I[i], v, bn_get(kind, P, "neck") > 0)]] : ["pegs", B, lip ? 1 : 0, [for (i = [0 : n - 1]) [B[0] + C[i][0], B[1] + C[i][1], bn_post[v][0], I[i][1]]]]],
            bar > 0 ? [["cell", [B0[0], B0[1], B0[2], B[1] - bn_wall], 0, 3, 2, 0]] : [], let (f = len(ext) > 0 ? ext[0] - bn_gu * floor(ext[0] / bn_gu) : 0) f > 11 && f < 31 ? [["under", [B[2] - 38, ext[0] - 7.5, B[2] - 5, ext[0] + 7.5]]] : []),
        concat(both ? [["slope", B[0] - 0.7, B[2] + 0.7, ys, A[5], bn_sl_deep(s, A[6])]] : [], len(ext) > 0 ? [["kerb", B[0] - 0.7, B[2] + 0.7, ys - 16.4, 2.5]] : []),
        concat(s > 0 ? [for (i = [0 : n - 1]) [B[0] + C[i][0], both ? ys + 0.7072 * (i < half ? 0.5 * s : 1.5 * s + bn_sl_gap) : B[1] + C[i][1] - Z[i] / 2 - 0.8 - s / 2, both ? A[5] + 0.7072 * (i < half ? 0.5 * s : 1.5 * s + bn_sl_gap) : 0, Q[i][1] + 1, s - (both ? 0.9 : 0.4), I[i][0], 0, i, both ? 45 : 0]] : [], bar > 0 && s > 0 && B0[2] - B0[0] >= bar + 30 ? [[B0[2] - 14, (B0[1] + B[1]) / 2, 0, 22, s - 0.4, v == 0 ? "1/4 in" : v == 1 ? "3/8 in" : "1/2 in", 0, n]] : [], len(ext) > 0 ? [[(B[0] + B[2]) / 2, ext[0], 0, 60, s - 0.4, "Extensions", 0, n + 1]] : []),
        concat([for (i = [0 : n - 1]) ["cyl", B[0] + C[i][0], B[1] + C[i][1], 0.1, I[i][1], I[i][2], 0]], bar > 0 ? [["xcyl", B0[0] + 2, B0[0] + 2 + bar, (B0[1] + B[1]) / 2, 10.1, 20]] : []), max(top, bar > 0 ? [28, 33, 40][v] : 0),
        concat(A[0] < (A[3] == 1 ? bn_lat_least : bn_lat_good) ? [["deep", max(A[2], D + 1) + B[1] - B0[1], B0[3] - B0[1]]] : [], bar + 4 > W && bar > 0 ? [["wide", bar + 4, W]] : [], max(top, bar > 0 ? [28, 33, 40][v] : 0) > h + bn_over ? [["high", max(top, bar > 0 ? [28, 33, 40][v] : 0), h]] : []), [], 0, [], s > 0 && A[3] == 2 ? 1 : 0];
function bn_plan_sizes(P, B, h) = bn_get("sizes", P, "post") > 0 ? bn_plan_posts(P, B, h) : let (kind = "sizes", I = bn_sizes(P), s = bn_get(kind, P, "strip") > 0 ? 6 : 0, pl = bn_get(kind, P, "play"), W = B[2] - B[0] - 1, D = B[3] - B[1], Q = bn_size_w(I, s), R = bn_size_rows(P, W), m = len(R), need = bn_sum([for (r = R) r[2]], m), g = max(0, (D - need) / (m + 1)), ht = bn_most([for (k = I) k[2]]),
        hb = bn_up(min(h, bn_clamp(0.42 * ht, 9, 18))),
        C = [for (j = [0 : m - 1]) each let (r = R[j], q = [for (k = [r[0] : r[0] + r[1] - 1]) Q[k]], X = bn_spread(q, W), y = B[1] + g * (j + 1) + bn_sum([for (r = R) r[2]], j)) [for (k = [0 : r[1] - 1]) [B[0] + 0.5 + X[k], y + s + (r[2] - s) / 2, y, r[0] + k, q[k]]]])
    [hb, [for (c = C) ["hole", c[0], c[1], I[c[3]][1] + 0.7 + pl, 0, len(I[c[3]]) > 3 ? I[c[3]][3] : 0]], [],
        s > 0 ? [for (c = C) [c[0], c[2] + (c[1] - bn_size_y(I[c[3]]) / 2 - c[2]) / 2, hb, c[4] - 0.8, 4.4, I[c[3]][0], 0, c[3]]] : [],
        [for (c = C) let (k = I[c[3]]) ["cyl", c[0], c[1], 0.1, k[1], k[2], len(k) > 3 ? k[3] : 0]], ht, concat(need > D ? [["deep", need, D]] : [], max(Q) > W ? [["wide", max(Q), W]] : [], ht > h ? [["high", ht, h]] : [])];

// ---------------------------------------------------------------- many of one size: batteries, jars, bits, markers. Standing in holes, or lying in short lanes
// (what is less than one and a half times as long as thick would tip up by itself when lying, and what is shorter than 22 has no end to press, and what is thinner than 9 lies too close to its neighbors for one finger: they stand)
function bn_round_way(P, h) = let (w = bn_get("rounds", P, "way")) bn_get("rounds", P, "d") < 9 || bn_get("rounds", P, "high") < max(22, 1.5 * bn_get("rounds", P, "d")) ? "stand" : w == "auto" ? (bn_stands(bn_get("rounds", P, "high"), h) ? "stand" : "lie") : w;
function bn_round_p(P) = let (d = bn_get("rounds", P, "d")) max(d + 0.8 + bn_get("rounds", P, "gap"), bn_get("rounds", P, "sides") == 6 ? 1.155 * d + 1.8 : 0);      // from one to the next; thick hexagons need room for their corners
function bn_angle(x) = 57.2958 * x * (1 + x * x / 6 + 0.075 * x * x * x * x);      // degrees of a sine up to 0.5
// lying in soft combs. Up to 30 thick with the front end free: press it, or lift it from below, and it comes into the hand; the front comb is the edge they turn on, `a` behind the front end. Thicker or square ones are simply taken from both sides and lie lower
function bn_round_lie(P, W, D, h) = let (kind = "rounds", d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), a = max(0.28 * H, min(16, 0.38 * H)), tip = d <= 30 && bn_get(kind, P, "sides") != 4, t = tip ? bn_angle(min(0.5, bn_clamp(((h >= 200 ? 26.6 : h + bn_over) - d - 1.1) * (H - a) / a, d > 22 ? 11.6 : 7, 12) / (H - a))) : 0, low = tip ? bn_up(a * sin(t) + 0.8) : 1, T = bn_up(low + max(6, 0.4 * d)),
        front = !tip ? (bn_get(kind, P, "sides") == 4 ? 0.9 : 0.35) : max(0.8, (T - low + a * sin(t)) * tan(t) - a * (1 - cos(t)) + 0.35), l = front + H + (bn_get(kind, P, "sides") == 4 ? 0.9 : 0.7), p = tip ? max(d + 2, 10.5 + d / 2) : bn_get(kind, P, "sides") == 4 ? d + 14.2 : d + 7.5, wall = bn_div(T) + 0.2, own = bn_get(kind, P, "each") > 0, s0 = bn_get(kind, P, "strip"),
        m = floor((D + wall - (own ? 0 : s0)) / (l + wall + (own ? s0 : 0))), n = floor((W - d - 2) / p + 0.001) + 1)
    [max(0, n), max(0, m), a, t, low, T, front, l, p, wall, l + (n < 1 || m < 1 ? s0 : 0)];
function bn_plan_lie(P, B, h) = let (kind = "rounds", W = B[2] - B[0], D = B[3] - B[1], d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), v = bn_get(kind, P, "sides"), pl = bn_get(kind, P, "play"), want = bn_get(kind, P, "count"), s0 = bn_get(kind, P, "strip"), own = bn_get(kind, P, "each") > 0, G = bn_round_lie(P, W, D, h),
        m = max(1, want > 0 ? min(G[1], ceil(want / max(1, G[0]))) : G[1]), n = max(1, G[0]), k = own ? m : 1, wall = G[9], left0 = max(0, D - m * (G[7] + wall) + wall - k * s0), well = G[3] > 0 ? bn_clamp(left0 / m, 0, max(0, 15 - G[6])) : 0, left = left0 - m * well, s = s0 > 0 ? s0 + min(left / k, 4) : 0, rest = left - k * (s - s0), tray = rest >= 11,
        X = [for (i = [0 : n - 1]) n > 1 ? B[0] + d / 2 + 1 + i * (W - d - 2) / (n - 1) : (B[0] + B[2]) / 2], T = min(G[5], bn_up(h)), low = G[4], a = G[2],
        Y = [for (j = [0 : m - 1]) B[1] + j * (G[7] + well + wall) + (own ? j : min(j, 1)) * s], C = [for (j = [0 : m - 1], i = [0 : n - 1]) [X[i], Y[j] + (own || j == 0 ? s : 0) + well + G[6]]])
    [T, concat([for (j = [0 : m - 1]) let (y = C[j * n][1]) ["cradle", [B[0], Y[j], B[2], Y[j] + (own || j == 0 ? s : 0) + well + G[7]], [[y + a + 3, 6], [y + min(0.84 * H, H - 6), 5]], X, d + 1 + pl, low, v == 4 ? 1 : 0]], tray ? [["cell", [B[0], B[3] - rest + wall, B[2], B[3]], 0, 3, 3, 0]] : [], s <= 0 && G[3] > 0 ? [for (i = [0 : n - 1]) ["dip", "y", B[1] - 9, B[1] + 0.3, X[i], min(9, d / 2 - 1.5), 0.5 * T]] : []),
        s > 0 ? [for (j = [0 : k - 1]) ["ledge", B[0], B[2], Y[j], 1, s, T]] : [],
        s > 0 ? (own ? [for (i = [0 : n * m - 1]) let (c = C[i]) [c[0], Y[floor(i / n)] + s / 2, T, (n > 1 ? min(X[1] - X[0], 2 * (X[0] - B[0])) : W) - 2, s - 2.6, bn_label(P, kind, i), 0, i]] : [[(B[0] + B[2]) / 2, B[1] + s / 2, T, W - 5, s - 2.6, bn_label(P, kind, 0), 0, 0]]) : [],
        [for (c = C) v == 4 ? ["box", [c[0] - d / 2, c[1], c[0] + d / 2, c[1] + H], low + 0.1, d, 0] : ["ycyl", c[0], c[1], c[1] + H, low + d / 2 + 0.1, d]], low + d + 0.1,
        concat(G[0] < 1 ? [["wide", d + 2, W]] : [], G[1] < 1 ? [["deep", G[10], D]] : [], want > G[0] * G[1] ? [["count", want, G[0] * G[1]]] : [], low + d > h + bn_over ? [["high", low + d, h]] : []),
        G[3] <= 0 ? [] : [for (c = C) [c[0], c[1] + a, low + 0.1, G[3], c[0], c[1] + min(10, a / 2)]]];
// standing in a square grid that leaves room for two fingers across the corners, or in moved rows with a label in front of each
function bn_plan_stand(P, B, h) = let (kind = "rounds", W = B[2] - B[0], d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), v = bn_get(kind, P, "sides"), pl = bn_get(kind, P, "play"), want = bn_get(kind, P, "count"), hold = bn_get(kind, P, "hold"), own = bn_get(kind, P, "each") > 0, s0 = bn_get(kind, P, "strip"),
        w = d + (v == 6 ? 0.6 : v == 4 ? 1.4 : 0.8) + pl, e = w / 2 * (v == 6 ? 1.155 : 1) + 1, T = bn_up(min(h, hold > 0 ? hold : min(bn_clamp(0.21 * H, 12, 19), max(min(5, 0.5 * H), H - 11)))), cap = H >= 40 ? bn_get(kind, P, "cap") : 0, dg = cap > 0 ? min(cap, d) : d, p = max(v == 4 && cap <= 0 ? d + 14.8 : v == 4 ? max(cap + 14.8, d + 4) : 1.4143 * (dg / 2 + 7.7), d + 2 + (v == 4 ? 0 : bn_get(kind, P, "gap"))), D0 = B[3] - B[1], q = v == 4 ? d + 3 : p, nx = floor((W - 2 * e) / p + 0.001) + 1, my = floor((D0 - s0 - 2 * e) / q + 0.001) + 1,
        full = max(0, nx) * max(0, my), n = max(1, nx), m = max(1, want > 0 ? min(my, ceil(want / n)) : my), left = D0 - s0 - 2 * e - (m - 1) * q, s = s0 > 0 ? s0 + bn_clamp(left / 3, 0, 4) : 0, D = D0 - s, px = n > 1 ? min(1.7 * p, (W - 2 * e) / (n - 1), max(p, (W + 2.9) / n)) : 0, py = m > 1 ? min(1.7 * q, (D - 2 * e) / (m - 1)) : 0,
        L = [for (i = [0 : max(1, want) - 1]) bn_label(P, kind, i)], lw = bn_most([for (t = L) 3.7 * len(t) + 1]), Q = [for (t = L) [v == 6 ? 1.1 * d : v == 4 ? d + 4 : d + 1, s0 > 0 ? max(9, lw) : 0]], sl = s0 > 0 ? 5.6 : 0, A = own ? bn_lat_any(Q, floor(W + 0.01), floor(D0 + 0.01), sl, min(40, H - T)) : [],
        C = own ? [for (c = A[1]) [B[0] + c[0], B[1] + c[1]]] : [for (j = [0 : m - 1], i = [0 : n - 1]) [(B[0] + B[2]) / 2 + (i - (n - 1) / 2) * px, B[1] + s + D / 2 + (j - (m - 1) / 2) * py]], gap = own ? 5 : (n > 1 ? min(px, m > 1 ? py : px) : m > 1 ? py : 9) - w)
    [T, [for (c = C) ["cup", c[0], c[1], w, 0, v, bn_clamp(gap / 2 - 0.6, 0.4, 1.2)]], [],
        s0 <= 0 ? [] : own ? [for (i = [0 : len(C) - 1]) [C[i][0], C[i][1] - Q[i][0] / 2 - 1 - sl / 2, T, Q[i][1] + 1, sl - 0.4, L[i], 0, i]] : [[(B[0] + B[2]) / 2, B[1] + s / 2 + 0.6, T, W - 5, s - 3, bn_label(P, kind, 0), 0, 0]],
        [for (c = C) ["cyl", c[0], c[1], 0.1, d, H, v]], H,
        concat(!own && nx < 1 ? [["wide", 2 * e, W]] : [], !own && my < 1 ? [["deep", 2 * e + s0, D0]] : [], !own && want > full ? [["count", want, full]] : [], own && A[0] < bn_lat_least ? [["deep", max(A[2], D0 + 1), D0]] : D0 < 0.62 * H && D0 < 60 ? [["deep", 0.62 * H, D0]] : [], H > h + bn_over ? [["high", H, h]] : [])];
// Identical things: nobody wants one from the middle. They stand close behind each other in columns, two columns to a bar, with a lane for fingers beside every pair and a shelf in front: the front one is taken, then there is a gap in front of the next.
// Two fingertips 16 wide take it at opposite sides, at most 15 degrees before its middle, with full bins of the same all round: lane and row have to make a wide enough diagonal; inside a pair a finger comes in from the front. Square ones are taken by their flat sides: a lane beside every column
bn_tip = 16;
function bn_plan_same(P, B, h) = let (kind = "rounds", W = B[2] - B[0], D = B[3] - B[1], d = bn_get(kind, P, "d"), H = bn_get(kind, P, "high"), v = bn_get(kind, P, "sides"), pl = bn_get(kind, P, "play"), want = bn_get(kind, P, "count"), hold = bn_get(kind, P, "hold"), s0 = 5,
        w = d + (v == 6 ? 0.6 : v == 4 ? 1.4 : 0.8) + pl, e = w / 2 * (v == 6 ? 1.155 : 1) + 1, T = bn_up(min(h, hold > 0 ? hold : min(bn_clamp(0.36 * H, 8, 28), max(min(5, 0.5 * H), H - 11)))), cap = H >= 40 ? bn_get(kind, P, "cap") : 0, q = max(w + 1.2, bn_round_p(P) - 0.2), R = (cap > 0 ? min(cap, d) : v == 6 ? 1.06 * d : d) + bn_tip,
        my = floor((D - s0 - 2 * e) / q + 0.001) + 1, room = max(0, D - s0 - 2 * e), step = my > 1 ? min(1.35 * q, room / (my - 1)) : 1.35 * q, c = my > 1 ? min(1, step / R) : 1,
        i0 = v == 4 ? max(q, R - 1.4) : max(q, R * (0.866 * sqrt(1 - c * c) - 0.5 * c)), l0 = v == 4 ? i0 : max(q, R * sqrt(1 - c * c)), k = floor((W + 3.1) / (i0 + l0)), nx = W < 2 * e ? 0 : max(1, 2 * k + (W + 3.1 - k * (i0 + l0) >= l0 ? 1 : 0)),
        n = max(1, nx), m = max(1, want > 0 ? min(my, ceil(want / n)) : my), a = floor(n / 2), b = ceil(n / 2), more = max(0, W + 2.9 - a * i0 - b * l0), pi = i0 + (a > 0 ? min(0.3 * q, more / 2 / a) : 0), pw = (W + 2.9 - a * pi) / b, long = a * pi + (n - 1 - a) * pw, x0 = (B[0] + B[2]) / 2 - long / 2,
        py = m > 1 ? min(1.35 * q, room / (m - 1)) : 0, s = D - 2 * e - (m - 1) * py, y0 = B[1] + s + e, X = [for (i = [0 : n - 1]) x0 + floor(i / 2) * (pi + pw) + (i % 2) * pi], C = [for (j = [0 : m - 1], i = [0 : n - 1]) [X[i], y0 + j * py]],
        f = e + 1, f0 = e + 0.4, alone = v == 4, low = bn_up(0.4 * T), bars = pw - 2 * f < 5 ? [[X[0] - f, X[n - 1] + f]] : alone ? [for (x = X) [x - f, x + f]] : [for (i = [0 : 2 : n - 1]) [X[i] - f, X[min(n - 1, i + 1)] + f]])
    [T, concat([["bars", B, y0 - f0, bars, low, bn_get(kind, P, "lip") > 0 ? 1 : 0]], [for (c = C) ["cup", c[0], c[1], w, 0, v, bn_clamp((q - w) / 2 - 0.3, 0.3, 0.8)]]), [],
        bn_get(kind, P, "strip") > 0 ? [[(B[0] + B[2]) / 2, B[1] + (s - 0.8) / 2, T - low, W - 5, min(s - 0.8, 10) - 0.4, bn_label(P, kind, 0), 0, 0]] : [],
        [for (c = C) ["cyl", c[0], c[1], 0.1, d, H, v]], H,
        concat(nx < 1 ? [["wide", 2 * e, W]] : [], my < 1 ? [["deep", 2 * e + s0, D]] : [], want > max(0, nx) * max(0, my) ? [["count", want, max(0, nx) * max(0, my)]] : [], D < 0.62 * H && D < 60 ? [["deep", 0.62 * H, D]] : [], H > h + bn_over ? [["high", H, h]] : [])];
function bn_plan_rounds(P, B, h) = bn_round_way(P, h) == "lie" ? bn_plan_lie(P, B, h) : bn_get("rounds", P, "room") > 0 || bn_get("rounds", P, "each") > 0 ? bn_plan_stand(P, B, h) : bn_plan_same(P, B, h);

// ---------------------------------------------------------------- flat things standing: cards, memory cards, coin cells, tea bags, cables
function bn_up_hb(P, h) = let (H = bn_get("upright", P, bn_up_turn(P, h) ? "wide" : "high"), v = bn_get("upright", P, "hold")) bn_up(min(h, v > 0 ? v : bn_clamp(0.36 * H, H < 30 ? 9 : 12.6, 42)));
// packs (6 mm and thicker) get compartments as wide as the bin, the label ledge hangs over the first; thin things get slots of their size in a block
// [across, rows, step from row to row, wall, where the first one's foot may stand]
// small thick things (button batteries, LR44) are taken by their sides, low, at their middle: 14 between the columns, and lower ground there
function bn_up_small(P) = bn_get("upright", P, "wide") < 14 && bn_get("upright", P, "high") < 14 && bn_get("upright", P, "thick") >= 4 && bn_get("upright", P, "thick") < 6;
function bn_up_grid(P, W, D, h, lean = -1) = let (kind = "upright", w = bn_get(kind, P, bn_up_turn(P, h) ? "high" : "wide") + 1.4, t = bn_get(kind, P, "thick"), a = lean < 0 ? bn_get(kind, P, "lean") : lean, s = bn_get(kind, P, "strip"), hb = bn_up_hb(P, h), wall = max(bn_div(hb), t < 6 ? 2.4 : 0), p = (t + max(0.8, 0.05 * t)) / cos(a) + wall, y = t < 6 ? s : max(0, s - (hb - 1.2) * tan(a) + (s > 0 ? 0.5 : 0)))
    [bn_up_small(P) ? floor((W + 14) / (w + 14)) : floor((W + wall) / (w + wall)), floor((D - y + wall - (t < 6 ? max(hb * tan(a), bn_get(kind, P, bn_up_turn(P, h) ? "wide" : "high") * sin(a) - 0.6) : hb * tan(a))) / p), p, wall, y];
// the lean of thin things: what is asked for, or less when there is no room for so many
function bn_thin_lean(P, W, D, h, a) = let (g = bn_up_grid(P, W, D, h, a), want = max(1, bn_get("upright", P, "count"))) g[0] * g[1] >= want || a <= 0 || g[0] < 1 ? a : bn_thin_lean(P, W, D, h, max(0, a - 1));
// packs: leaning seats behind each other. How they go in: "stand", "lie" (on their other side) or "flat" (in low piles). "auto": the first of these that the drawer is high enough for
function bn_up_top(H, t, a) = H * cos(a) + t * sin(a) + 0.1;
// free: from the bin's floor to what is over it: bn_over more than the bin's own height, as for all kinds
// sooner lean less than lie down, and sooner on the other side than in piles
function bn_up_less(H, t, a, free) = let (F = [for (b = [a, min(a, 5), 0]) if (bn_up_top(H, t, b) <= free) b]) len(F) > 0 ? F[0] : -1;
function bn_up_way_free(P, free) = let (v = bn_get("upright", P, "way"), w = bn_get("upright", P, "wide"), H = bn_get("upright", P, "high"), t = bn_get("upright", P, "thick"), a = bn_get("upright", P, "lean"))
    v != "auto" ? (v == "flat" && t < 6 ? "stand" : v) : bn_up_less(H, t, a, free) >= 0 ? "stand" : w < H && bn_up_less(w, t, a, free) >= 0 ? "lie" : t >= 6 ? "flat" : "stand";
function bn_up_tilt(P, h) = let (a = bn_get("upright", P, "lean"), b = bn_up_less(bn_get("upright", P, bn_up_turn(P, h) ? "wide" : "high"), bn_get("upright", P, "thick"), a, h + bn_over)) bn_get("upright", P, "way") == "auto" && b >= 0 ? b : a;
// 200: nobody has said how high the drawer is. Then usual ones, of 8 steps, decide
function bn_up_way(P, h) = bn_up_way_free(P, (h >= 200 ? 8 * 7 - bn_floor : h) + bn_over);
function bn_up_turn(P, h) = bn_up_way(P, h) == "lie";
// names for each place, not only one for the bin
function bn_up_many(P) = len(bn_get("upright", P, "labels")) > 1 && bn_get("upright", P, "strip") > 0;
// low piles: each in its place over a channel that runs under it from front to back, so that a finger gets under the lowest one too. The name stands beside the channel, in the finger's room in front of each pile.
// Between two piles a finger needs 20; before the first and behind the last less, because it reaches out over the bin's low wall. Thin packs hardly stand over the wall: 11 there. [across, rows]
function bn_pile_ends(t) = t > 12 ? 7 : 11;
function bn_pile_deep(H, t, m) = m * (H + 2) + (m - 1) * 20 + 2 * bn_pile_ends(t);
function bn_pile_grid(w, H, t, W, D) = [max(0, floor((W + bn_wall) / (w + 2 + bn_wall))), max(0, floor((D + 20 - 2 * bn_pile_ends(t)) / (H + 22)))];
function bn_plan_piles(P, B, h) = let (kind = "upright", w0 = bn_get(kind, P, "wide"), H0 = bn_get(kind, P, "high"), t = bn_get(kind, P, "thick"), pl = bn_get(kind, P, "play"), want = bn_get(kind, P, "count"), s0 = bn_get(kind, P, "strip"), W = B[2] - B[0], D = B[3] - B[1], many = bn_up_many(P),
        g0 = bn_pile_grid(w0 + pl, H0 + pl, t, W, D), g1 = bn_pile_grid(H0 + pl, w0 + pl, t, W, D), turn = g1[0] * g1[1] > g0[0] * g0[1], g = turn ? g1 : g0, w = turn ? H0 : w0, H = turn ? w0 : H0, k1 = bn_get(kind, P, "same") < 1 ? 1 : (h >= 200 ? (want > g[0] * g[1] ? 2 : 1) : bn_clamp(floor((h + bn_over - 1.2) / t + 0.01), 1, t > 12 ? 2 : 3)), k2 = k1 > 1 && h - 1 - (k1 - 1) * t < min(6, 0.75 * t) ? k1 - 1 : k1, k = want > 0 ? min(k2, ceil(want / ceil(want / k2))) : k2, z = bn_clamp(min(h + bn_over - k * t - 0.2, k == 1 ? 9 : h - (k - 1) * t - 6), 1, k == 1 ? 1.8 : 3),      // 1.8 + 10.8: a single layer makes a bin of 18.4, as high as a drawer for 2 steps
       
        most = g[0] * g[1] * k, up = ceil(max(1, want) / k), m = want > 0 ? bn_clamp(ceil(up / max(1, g[0])), 1, max(1, g[1])) : max(1, g[1]), n = want > 0 ? bn_clamp(ceil(up / m), 1, max(1, g[0])) : max(1, g[0]),
        T = bn_up(min(h, z + (k - 1) * t + (k == 1 ? 10.8 : t > 12 ? min(11, t - 8.6) : bn_clamp(t - 1, 7, 11)))), dx = W / n, more = max(0, D - bn_pile_deep(H + pl, t, m)), e0 = m > 1 ? bn_pile_ends(t) + min(more / 2, 16 - bn_pile_ends(t)) : (D - H - 2 - pl) / 2, dy = m > 1 ? (D - 2 * e0 - H - 2 - pl) / (m - 1) : 0, r = min(15, 0.24 * w), e = s0 > 0 ? min(6, w / 2 - r - 2) : 0, // two high: the walls at the ends dip in the middle, or nobody gets at the lower one when it is alone
        open = bn_get(kind, P, "lip") <= 0, rd = open ? min(r + 5, w / 2 + 1 - e) : r, room = w / 2 + 1 + e - rd - 1.5,
        C = [for (j = [0 : m - 1], i = [0 : n - 1]) [B[0] + (i + 0.5) * dx, B[1] + e0 + H / 2 + 1 + pl / 2 + j * dy]], top = z + k * t + 0.1)
    [T, concat([for (c = C) ["cell", [c[0] - w / 2 - 1 - pl / 2, c[1] - H / 2 - 1 - pl / 2, c[0] + w / 2 + 1 + pl / 2, c[1] + H / 2 + 1 + pl / 2], z, min(1.5, z), 0, 0]], [for (i = [0 : n - 1]) let (x = C[i][0] + e) ["cell", [x - r, B[1], x + r, B[3]], 0, 4, 3, 0]], open ? [for (i = [0 : n - 1]) ["dip", "y", B[1] - 9, B[3] + 9, C[i][0] + e, rd, z + min(3, t / 4)]] : []), [],
        // one name for each pile: what lies on each other is the same
        s0 <= 0 || room < 13 ? [] : let (x = room / 2 - w / 2 - 1, y = -H / 2 - 1 - pl / 2 - min(e0, 11) / 2, l = min(e0, 11) - 2.6) [for (i = [0 : (many ? len(C) - 1 : 0)]) [C[i][0] + x, C[i][1] + y, T, room, l, bn_label(P, kind, i), 0, k * i]],
        [for (c = C, q = [0 : k - 1]) ["box", [c[0] - w / 2, c[1] - H / 2, c[0] + w / 2, c[1] + H / 2], z + q * t + 0.05, t - 0.05, 0]], top,
        concat(g[0] < 1 ? [["wide", w + 2, W]] : [], g[1] < 1 ? [["deep", bn_pile_deep(H + pl, t, 1), D]] : [], want > most ? [["count", want, most]] : [], top > h + bn_over ? [["high", top, h]] : []), [], 0];
// how deep m seats behind each other get. With little room they lean less and are a little tighter: better than one place fewer
bn_pack_least = 0;
function bn_pack_t(t, a) = (t + (a < 5 ? 1 : 1.6)) / cos(a);
function bn_pack_need(H, t, a, T, m, s) = max(1.2, s - T * tan(a)) + m * bn_pack_t(t, a) + (m - 1) * bn_div(T) + max(T * tan(a) + (a < 5 ? 0.8 : 2), H * sin(a) - 1.1);
// the lean that lets m of them stand behind each other: what is asked for, or less when there is little room
function bn_pack_lean(H, t, a, T, m, s, D) = a <= bn_pack_least || bn_pack_need(H, t, a, T, m, s) <= D ? a : bn_pack_lean(H, t, max(bn_pack_least, a - 1), T, m, s, D);
function bn_pack_m(H, t, a, T, s, D, m = 1) = m < 60 && bn_pack_need(H, t, min(a, bn_pack_least), T, m + 1, s) <= D ? bn_pack_m(H, t, a, T, s, D, m + 1) : m;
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
        concat(can < 1 ? [["wide", w + 2, W]] : [], most < 1 ? [["deep", bn_pack_need(H, t, bn_pack_least, T, 1, s0), D]] : [], want > can * most ? [["count", want, can * most]] : [], a < min(a0, 5) || !spine && s0 < s1 || slim || m > 1 && w > 78 && room < 20 || front && many && !spine || !front && more1 && m > 1 ? [["tight", 1, 0]] : [], bn_up_top(H, t, a) > h + bn_over ? [["high", bn_up_top(H, t, a), h]] : []), [], a];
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
    [hb, concat([for (c = C) t < 6 ? bn_up_small(P) ? ["lap", c, 1.2, 1.2, 1.2, a, 0.8] : ["lap", c, 0, 0, 0.8 * hb, a, 0.8] : ["slot", c, 0, min(1.5, ty / 3), a]], pack && g[4] > 0 ? [for (i = [0 : n - 1]) ["cell", [C[i][0], B[1], C[i][2], y0 + 4], 0, 1.5, 0, 0]] : [],
            m > 1 && !bn_up_small(P) ? [for (i = [0 : n - 1]) let (x = (C[i][0] + C[i][2]) / 2, l = C[len(C) - 1]) ["dip", "y", C[0][3] - 0.3, l[1] + (hb - 0) * tan(a) + 0.3, x, r, 0.42 * hb]] : [],
            bn_up_small(P) ? [for (i = [0 : n]) ["cell", [i == 0 ? B[0] : C[i - 1][2] - 1, y0, i == n ? B[2] : C[i][0] + 1, B[3]], 1.2, 3, 0.8, 0]] : []),        // low beside every column
        pack && s > 0 ? [["ledge", B[0], B[2], B[1], 1, s, hb]] : [],
        s > 0 ? [[(B[0] + B[2]) / 2, B[1] + s / 2, hb, W - 5, s - 3, bn_label(P, kind, 0), 0, 0]] : [],
        [for (c = C) ["box", [(c[0] + c[2] - w) / 2, c[1] + 0.3, (c[0] + c[2] + w) / 2, c[1] + 0.3 + t / cos(a)], 0.1, H * cos(a), a]], top,
        concat(g[0] < 1 ? [["wide", w + 1.4, W]] : [], g[1] < 1 ? [["deep", g[2] + hb * tan(a) + g[4], B[3] - B[1]]] : [], want > g[0] * g[1] ? [["count", want, g[0] * g[1]]] : [], a < min(a1, 5) ? [["tight", 1, 0]] : [], top > h + bn_over ? [["high", top, h]] : []), [], a];

// (packs whose drawer nobody has named are offered lying, for a drawer of 6 units or less: few people have drawers for standing ones. "bn_up_low": the room there)
bn_up_low = 6 * 7 - bn_floor;

// ---------------------------------------------------------------- rolls: standing between thin walls, or, where the drawer is too low for that, flat, each on a hub that goes through its middle
bn_roll_sink = 0.4;                     // standing: a shallow groove under each roll, two layers; it lies still there, and washi tape fits a drawer of 7
bn_roll_slack = 0.05;
function bn_roll_open(P) = bn_get("rolls", P, "lip") <= 0;
function bn_roll_deep(P, o) = o ? bn_roll_sink : 0;
bn_roll_most = 56;                      // nobody said how high the drawer is: bigger ones lie flat, so that the bin suits usual drawers
// how they stay: "stand", "flat" (one layer, every color in view) or "pile" (two on a post; only if somebody asks for it, for the same tape twice: nothing else lies under another thing). `h`: the room over the floor, so a drawer's room less bn_floor; 200: nobody knows
function bn_roll_way(P, h, o = true) = let (w = bn_get("rolls", P, "way"), d = bn_get("rolls", P, "d")) w != "auto" ? w : (h > 150 ? d <= bn_roll_most || bn_get("rolls", P, "ends") > 0 : d - bn_roll_deep(P, o && bn_roll_open(P)) <= h + bn_roll_slack) ? "stand" : "flat";
// flat without a post: rings that are made for 80, so that every spool of 60 to 80 goes in; a low ring inside holds the size that was said
function bn_roll_big(P) = let (d = bn_get("rolls", P, "d")) bn_roll_hub(P) == 0 && d >= 62 && d <= 80 ? 80 : d;
function bn_roll_thin(P) = let (t = bn_get("rolls", P, "thin"), w = bn_get("rolls", P, "wide")) t > 0 ? min(t, w) : w / 2;
bn_fin = 1.2;                           // the thin walls between rolls; the outermost ones may stand where a bin's own wall would be
function bn_roll_lane(P) = bn_get("rolls", P, "wide") + 1 + bn_get("rolls", P, "play");
function bn_roll_core(P) = let (c = bn_get("rolls", P, "core"), d = bn_get("rolls", P, "d")) c > 0 ? min(c, d - 4) : d >= 95 ? 76 : min(25, 0.6 * d);      // the hole in the middle. Usual ones: 25 to 26, 28 to 30 (washi), 76
function bn_roll_hub(P) = let (c = bn_roll_core(P)) c < 18 ? 0 : c - (c > 50 ? 3.4 : 2.6) - bn_get("rolls", P, "play");           // too small a hole for a hub (ribbon, wire): a ring around the roll instead
bn_roll_step = 3;                       // flat, rolls of 62 and more: tape of that size is sold with holes of 25 and of 38 (1 1/2 inch). The post is made for 25; a step round its foot holds those with 38, and the others lie on it. Only if the drawer has the room
bn_roll_foot = 0.4;                     // flat: a low step round the hub carries the roll by its core; its sticky side stays off the floor
// two on top of each other, if they were asked for and the room allows it
function bn_roll_pile(P, h, o = true) = let (w = bn_get("rolls", P, "wide")) bn_roll_way(P, h, o) == "pile" && bn_roll_hub(P) > 0 && bn_roll_hub(P) < 40 && w >= 9 && bn_get("rolls", P, "d") >= 34 && 2 * w + bn_roll_foot + 0.2 <= h ? 2 : 1;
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
// round ones flat on the floor or upright, side by side: [across, rows, every other row moved half a step] that hold the most
function bn_round_grid(P, W, D, h) = let (kind = "rounds", d = bn_get(kind, P, "d"), p = d + 0.8 + bn_get(kind, P, "gap"), v = bn_get(kind, P, "sides"), nx = floor((W + 0.2) / p), ny = floor((D + 0.2) / p), my = 1 + floor((D + 0.2 - p) / (p * 0.8661)), half = nx * p + p / 2 <= W + 0.2, c = half ? nx * my : nx * my - floor(my / 2)) v != 4 && nx > 1 && my > ny && c > nx * ny ? [nx, my, half ? 2 : 1] : [nx, ny, 0];
// how many places a grid has: [across, rows, 0 | 1: every other row has one less | 2: moved, but as many]
function bn_round_n(g) = g[2] == 1 ? g[0] * g[1] - floor(g[1] / 2) : g[0] * g[1];
function bn_plan_rolls(P, B, h) = let (kind = "rolls", d = bn_get(kind, P, "d"), w = bn_get(kind, P, "wide"), want = bn_get(kind, P, "count"), o = bn_loose(B) && bn_roll_open(P), s0 = bn_roll_strip(P, h, o), pl = bn_get(kind, P, "play"), flat = bn_roll_way(P, h, o) != "stand", open = o, W = B[2] - B[0], D0 = B[3] - B[1], dd = flat ? bn_roll_big(P) : d, q = bn_roll_pile(P, h, o), piles = ceil(want / q),
        g0 = bn_roll_grid(P, W, D0, h, o), n0 = want > 0 ? ceil(piles / 2) : g0[0], mid = flat && open && s0 > 0 && g0[2] == 0 && g0[1] == 2 && (want == 0 || piles > g0[0]) && (n0 % 2 == 0 || D0 - 2 * dd >= 10),      // two rows: the words lie between them
        s = mid ? 0 : s0, D = D0 - s, g = bn_roll_grid(P, W, D, h, o), can = max(1, g[0]), all = q * bn_round_n(g),
        m = want > 0 ? min(concat([max(1, g[1])], [for (k = [1 : 1 : g[1]]) if (k * can - (g[2] == 1 ? floor(k / 2) : 0) >= piles) k])) : max(1, g[1]), n = want > 0 && g[2] == 0 ? bn_clamp(ceil(piles / m), 1, can) : can, num = want > 0 ? piles : max(1, all / q),
        base = [open ? [["clear", [B[0] - bn_wall, B[1] - bn_wall, B[2] + bn_wall, B[3] + bn_wall], 3.75]] : [["cell", B, 0, 3, 0.4, 0]], !open && s > 0 && (s > 12 || bn_label(P, kind, 0) != "")], wrong = concat(g[0] < 1 ? [["wide", flat ? dd + 2.4 : bn_roll_lane(P), W]] : [], g[1] < 1 ? [["deep", (flat ? dd + 2.4 : d + 1.5) + s, D + s]] : [], q * piles > all && all > 0 && (flat || bn_get(kind, P, "narrow") <= 0) ? [["count", want, all]] : []))
    flat ? let (hub = bn_roll_hub(P), big = hub >= 40, more = hub > 0 && !big && d >= 62 && bn_get(kind, P, "core") <= 0 ? floor(5 * min(bn_roll_step, h + 0.05 - q * (w + 0.1))) / 5 : 0, step = more >= 1.6 ? more : hub > 0 ? bn_roll_foot : 0, zh = bn_up(min(h, step + (big ? bn_clamp(0.25 * w + 1, 4, 13) : q > 1 ? 1.7 * w : bn_clamp(0.75 * w, 4, 18)))), zr = bn_up(min(h, bn_clamp(0.55 * w, 2.4, 13))), zt = hub > 0 ? max(zh, base[1] ? 8 : 0) : zr, p = dd + 2.4 + pl, half = g[2] == 2 ? 0.5 : 0, arcs = hub == 0 && d >= 40,
            px1 = n + half > 1 ? min(1.25 * p, (W + 1.2 - p) / (n - 1 + half)) : 0, py1 = m > 1 ? min(g[2] > 0 ? 1.1 * p : (mid ? 1.16 : 1.25) * p, (D + 1.2 - p) / (m - 1)) : 0, px = arcs && px1 > 0 && px1 < p + 2.5 ? p - 0.3 : px1, py = arcs && g[2] == 0 && py1 > 0 && py1 < p + 2.5 ? p - 0.3 : py1,      // (rings that nearly touch share their walls)
            A = [for (j = [0 : m - 1], i = [0 : n - 1 - (g[2] == 1 && j % 2 == 1 ? 1 : 0)]) [(B[0] + B[2]) / 2 + (i - (n - 1 + half) / 2) * px + (g[2] > 0 && j % 2 == 1 ? px / 2 : 0), B[1] + s + D / 2 + (j - (m - 1) / 2) * py]], C = [for (k = [0 : min(len(A), num) - 1]) A[k]],
            nw = hub == 0 && want > 0 ? want - min(want, bn_get(kind, P, "narrow")) : 0, K = hub == 0 && want > 0 ? [for (k = [0 : len(C) - 1]) k < nw ? [w] : [bn_roll_thin(P)]] : [for (c = C) [for (k = [1 : q]) w]], H = [for (l = K) step + len(l) * (l[0] + 0.1)], top = bn_most(H),
            Z = [for (k = [0 : len(C) - 1]) bn_up(min(h, max(4, H[k] - 0.6), (len(K[k]) - 1) * K[k][0] + (d < bn_roll_big(P) - 4.6 ? 16.4 : 13.4)))])
        [arcs ? bn_most(Z) : zt, base[0], concat([for (k = [0 : len(C) - 1]) let (c = C[k]) each hub > 0 ? [["hub", c[0], c[1], hub, zh, step, hub + (big ? 9 : 8), step > bn_roll_foot ? 35.4 - pl : 0]] : arcs ? concat([["arcs", c[0], c[1], dd + 1.2 + pl, bn_fin, Z[k]]], d < dd - 4.6 ? [["arcs", c[0], c[1], d + 1.2 + pl, bn_fin, min(3, Z[k])]] : []) : [["ring", c[0], c[1], d + 1.2 + pl, bn_fin, zr]]], base[1] ? [["ledge", B[0], B[2], B[1], 1, s, zt]] : []),
            big ? (bn_get(kind, P, "strip") > 0 ? [[C[0][0], C[0][1] + 9, 0, hub - 22, 10, bn_label(P, kind, 0), 0, 0]] : []) : mid ? [[(B[0] + B[2]) / 2, B[1] + D / 2, 0, n % 2 == 0 ? 38 : W - 5, 5, bn_label(P, kind, 0), 0, 0]] : s > 0 ? [[(B[0] + B[2]) / 2, open ? (B[1] + min([for (c = C) c[1]]) - dd / 2 - 1.8) / 2 : B[1] + s / 2 + 0.3, open ? 0 : zt, W - 5, s - 2.6, bn_label(P, kind, 0), 0, 0]] : [],
            [for (k = [0 : q - 1], i = [0 : len(C) - 1]) if (k < len(K[i]) && (hub == 0 || k * len(C) + i < max(1, want))) ["cyl", C[i][0], C[i][1], step + 0.1 + k * (K[i][0] + 0.1), d, K[i][0], 0, bn_roll_core(P)]], top, concat(wrong, top > h + bn_roll_slack ? [["high", top, h]] : [])]
    : let (R0 = bn_roll_rows(P, W, num, n, m), mr0 = len(R0), big = d >= 62 && d <= 76 ? 76 : bn_roll_up * d, sink = open ? bn_roll_sink : 0, p = bn_roll_lane(P) + bn_fin, zt = bn_up(min(h, bn_clamp(min(0.36 * d, 14 + 0.11 * d), 9, 32))), zb = bn_up(min(h, max(zt, min(0.58 * d, bn_roll_side * (0.67 * w + 1))))), zp = bn_up(min(zt, bn_clamp(0.27 * d + 0.6, min(0.36 * d, 12), 16))), r = d / 2, zq = min(sink + zp, big / 2), c = min(sqrt(zq * (big - zq)) + bn_roll_end + pl / 2, mr0 > 1 ? 99 : D / 2 - bn_fin - 0.4),
            R = R0, mr = mr0, I = [for (j = [0 : mr - 1]) [for (k = [0 : 1 : R[j][1] - 1]) R[j][0] + k]], F = [for (i = [0 : 1 : num - 1]) bn_roll_wide(P, i, num) + 1 + pl + bn_fin], E = [for (a = I) [for (k = [0 : len(a)]) len(a) == 0 ? 0 : bn_sum([for (i = a) F[i]], k)]], xm = (B[0] + B[2]) / 2, S = [for (e = E) xm - (bn_get(kind, P, "narrow") > 0 ? e[len(e) - 1] : bn_most([for (o = E) o[len(o) - 1]])) / 2], x0 = S[0],
            lead = max(r + 1, c + bn_fin + 0.5), gap = mr > 1 ? max(0, D - lead - (mr - 1) * d - r + bn_wall + bn_half) / (mr - 0.57) : 0, Y = [for (j = [0 : mr - 1]) B[1] + s + (mr > 1 ? lead + j * (d + gap) : D / 2)], sign = open && s > 0 && len([for (q = bn_get(kind, P, "labels")) if (q != "") 1]) > 0, yf = Y[0] - c - bn_fin, out = sign ? bn_clamp(r - c - bn_fin, 0, max(0, yf - B[1] - s)) : 0, ends = bn_get(kind, P, "ends") > 0, shelf = ends && (sign || base[1]) && F[0] >= 26, grv = 0.6 + sqrt(max(0, sink * (d + 2 - sink))),
            X = [for (j = [0 : mr - 1]) [for (k = [0 : 1 : len(I[j]) - 1]) S[j] + (E[j][k] + E[j][k + 1]) / 2]], slit = [for (k = [0 : 1 : len(I[0]) - 1]) X[0][k] + (shelf ? F[I[0][k]] / 2 - 4 : 0)], xe = [for (j = [0 : mr - 1]) S[j] + E[j][len(E[j]) - 1]])
        [max(zt, zb), concat(base[0], [for (j = [0 : mr - 1]) for (k = [0 : 1 : (sink > 0 ? len(I[j]) : 0) - 1]) ["cell", [S[j] + E[j][k] + bn_fin / 2, Y[j] - grv, S[j] + E[j][k + 1] - bn_fin / 2, Y[j] + grv], -sink, 0.6, 0, 0]]), concat([for (j = [0 : mr - 1]) if (len(I[j]) > 0) each concat([for (e = E[j]) ["fin", "y", Y[j] - c - (sign && j == 0 ? bn_fin : 3), Y[j] + c + 3, S[j] + e, bn_fin, zt, min(zt, max(4, 0.12 * d)), zb]], [for (v = [-1, 1]) ends && v == ((sign || base[1]) && j == 0 ? 1 : -1) && !(shelf && j == 0) ? ["rail", S[j], xe[j], Y[j] + v * (c + bn_fin / 2), bn_fin, zp, X[j]] : ["fin", "x", S[j], xe[j], Y[j] + v * (c + bn_fin / 2), bn_fin, zp, zp]])], base[1] ? [shelf ? ["shelf", B[0], B[2], B[1], 1, s, zt, slit] : ["ledge", B[0], B[2], B[1], 1, s, zt]] : sign ? [shelf ? ["shelf", x0, xe[0], yf + 0.3, -1, s + out + 0.3, zp, slit] : ["ledge", x0, xe[0], yf + 0.3, -1, s + out + 0.3, zp]] : []),
            s > 0 && shelf ? [for (k = [0 : 1 : len(slit) - 1]) let (a = k > 0 ? slit[k - 1] + 3 : x0 + 0.6, e = slit[k] - 3) [(a + e) / 2, open ? yf - out - s / 2 - 0.4 : B[1] + s / 2 + 0.3, open ? zp : zt, e - a, s - 2.6, bn_label(P, kind, k), 0, k]]
            : s > 0 ? [[open ? (x0 + xe[0]) / 2 : xm, open ? yf - out - s / 2 - 0.4 : B[1] + s / 2 + 0.3, open ? zp : zt, open ? xe[0] - x0 - 4 : W - 5, s - 2.6, bn_label(P, kind, 0), 0, 0]] : [],
            [for (j = [0 : mr - 1]) for (k = [0 : 1 : len(I[j]) - 1]) let (u = bn_roll_wide(P, I[j][k], num)) ["xcyl", X[j][k] - u / 2, X[j][k] + u / 2, Y[j], r - sink + 0.1, d, bn_roll_core(P)]], d - sink, concat(wrong, mr > max(1, g[1]) ? [["count", want, mr]] : [], d - sink > h + bn_roll_slack ? [["high", d - sink, h]] : [])];

// ---------------------------------------------------------------- things in their own shape, placed in rows by themselves or by hand
function bn_sh(q) = q[0] == "at" ? q[4] : q;
// a long tool's outline is measured from a straight line along it: how far it goes to the left and to the right of it (less than 0: it lies all on the other side)
function bn_sh_r(p) = len(p) > 2 ? p[2] : p[1] / 2;
function bn_sh_l(p) = p[1] - bn_sh_r(p);
function bn_sh_lr(s) = [bn_most([for (p = s[1]) bn_sh_l(p)]), bn_most([for (p = s[1]) bn_sh_r(p)])];
function bn_sh_size(q) = let (s = bn_sh(q)) s[0] == "rect" ? [s[1], s[2], s[3]] : s[0] == "round" ? [s[1], s[1], s[2]] : let (m = bn_sh_lr(s)) [m[0] + m[1], s[1][len(s[1]) - 1][0] - s[1][0][0], s[2]];
function bn_sh_text(q) = let (s = bn_sh(q), i = s[0] == "rect" ? 4 : 3) len(s) > i ? s[i] : "";
function bn_turn(p, a) = [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
// its outline around the middle of its room, o bigger all round, against the clock
function bn_sh_outline(q, o) = let (s = bn_sh(q), z = bn_sh_size(q), x = z[0] / 2 + o, y = z[1] / 2 + o) s[0] == "rect" ? [[x, -y], [x, y], [-x, y], [-x, -y]] : s[0] == "round" ? [for (i = [0 : 71]) [x * cos(i * 5), x * sin(i * 5)]]
    : let (m = len(s[1]), M = bn_sh_lr(s), c = (M[1] - M[0]) / 2, y0 = s[1][0][0] + z[1] / 2) concat([for (i = [0 : m - 1]) [bn_sh_r(s[1][i]) - c + o, s[1][i][0] - y0 + (i == 0 ? -o : i == m - 1 ? o : 0)]], [for (i = [m - 1 : -1 : 0]) [-bn_sh_l(s[1][i]) - c - o, s[1][i][0] - y0 + (i == 0 ? -o : i == m - 1 ? o : 0)]]);
// Every thing lies on a low bed of its own shape, inside a low wall that follows its outline. All around is open floor: that is the room for the hand. At the balance point wall and bed open down to the floor,
// so that thumb and finger get beside and under the thing
function bn_sh_gap(o) = 2 * o + 5;                          // between two things that share one wall (its top is what two mouths leave of it). o: play on each side
function bn_sh_end(o) = o + bn_nest_w + 0.2;                 // the same at the front and back of the bin
bn_bays = [19, 18, 17];                 // beside a thing where it is taken. Two neighbors share the room between them: only one hand is there at a time. The most is taken that needs no more squares than the least; always 19 with things shorter than 45, whose neighbors' walls are close to the fingers
bn_nest_w = 3.2;                        // how thick the wall is
bn_nest_mouth = 2;                      // its top edge opens as much as this, on every side, so that a thing finds its place
bn_nest_low = 4;                        // the bin's own sides: as low as this
function bn_nest_flat(r) = max(0.45 * r, r - 8, min(6, r - 2));                  // half of an opening is this wide on the floor; to its ends wall and bed rise in a soft slope
function bn_sh_play(P) = 1 + bn_get("trace", P, "play") / 2;       // on each side: sizes are taken with a ruler
function bn_sh_lift(z) = z >= 20 ? 1 : bn_up(bn_clamp(12 - z, 2, 5));             // the bed: higher under thin things
// the lowest drawer for a bin that is t high over its floor, in steps of 7: inside it is 4 higher than its steps, and its cover (the next drawer) 1.4 higher still
function bn_units(t) = max(1, ceil((t + bn_floor - 4) / 7 - 0.001));
function bn_drawer(L) = bn_units(max(L[0], L[5]));                // L: a plan
// the wall over the bed: 0.85 of the thing, and more than the air over it in that drawer, so that it keeps its place when the cabinet is tipped. air: that air
function bn_sh_wall(z, air) = bn_up(bn_clamp(max(0.85 * z, min(z, air + 0.6)), 6, max(14, z / 3)));
// where a thing is taken: [how far from its near end, half as much as opens, left and right of the middle of its room there]
function bn_sh_grip(q) = let (s = bn_sh(q), z = bn_sh_size(q), l = max(z[0], z[1]), r = bn_clamp(0.36 * l, bn_clamp(l / 2, 8, s[0] == "round" ? 11.5 : 10), 19)) s[0] != "profile" ? [z[1] / 2, r, z[0] / 2, z[0] / 2]
    : let (p = s[1], n = len(p), A = [for (i = [0 : n - 2]) let (d = p[i + 1][0] - p[i][0], a = p[i][1], b = p[i + 1][1]) [d * (a + b) / 2, d * (a + b) / 2 * (p[i][0] - p[0][0] + (a + b > 0 ? d * (a + 2 * b) / (3 * (a + b)) : 0))]], t = bn_sum([for (a = A) a[0]], n - 1),
        y = bn_clamp(t > 0 ? bn_sum([for (a = A) a[1]], n - 1) / t : z[1] / 2, min(r + 3, z[1] / 2), max(z[1] - r - 3, z[1] / 2)), M = bn_sh_lr(s), c = (M[1] - M[0]) / 2, L = [for (e = p) [e[0] - p[0][0], bn_sh_l(e), bn_sh_r(e)]], Y = [for (d = [-0.55, 0, 0.55]) bn_clamp(y + d * r, 0.01, z[1])])
        [y, r, bn_most([for (d = Y) bn_look(L, d, 1)]) + c, bn_most([for (d = Y) bn_look(L, d, 2)]) - c];
// how high an opening's floor is: 0, but a small round thing would roll out through it, so a low sill stays, under the fingertips. lift: its bed
function bn_sh_sill(q, lift) = bn_sh(q)[0] == "round" && bn_sh_size(q)[0] < 18 ? lift + min(1.3, 0.21 * bn_sh_size(q)[2]) : 0;
// free room a thing needs on its [left, right]: where it is narrow at the grip, some of it is inside its own room
function bn_sh_side(q, f, o, bay) = let (z = bn_sh_size(q), g = bn_sh_grip(q)) f && z[0] <= z[1] ? [max(bn_sh_gap(o), bay - z[0] / 2 + g[2]), max(bn_sh_gap(o), bay - z[0] / 2 + g[3])] : [bn_sh_gap(o), bn_sh_gap(o)];
// two things of the same size: with both in their places nobody could tell which is which, so their names must be seen then
function bn_sh_twin(q, Z) = let (a = bn_sh_size(q)) len([for (p = Z) let (b = bn_sh_size(p)) if (max([for (i = [0 : 2]) abs(a[i] - b[i])]) <= 3) 1]) > 1;
// its name stands in front of it: if wanted (t), or if the letters would get smaller than 4 under it
function bn_sh_before(q, f, t) = let (e = bn_sh_name(q, f)) bn_sh_text(q) != "" && (t || bn_sh_est(len(bn_sh_text(q)), e[3], e[4]) < 4.2);
function bn_sh_front(q, f, t, gap, bay) = let (z = bn_sh_size(q)) max(f && z[0] > z[1] ? bay : gap, bn_sh_before(q, f, t) ? 11.2 : 0);
function bn_sh_more(q, f, t) = bn_sh_before(q, f, t) ? 6.4 : 0;                 // and behind another thing, whose wall must not hide them
function bn_sh_back(q, f, gap, bay) = let (z = bn_sh_size(q)) f && z[0] > z[1] ? bay : gap;
// Things stand side by side; short ones share a column, one behind the other, as long as the longest thing's squares have room for them.
// a column: [first, how many, width, room on the left, on the right, front to back, [middle of each thing from its front], its shortest thing (beside one, a neighbor's wall may be closed: a little more room)]
function bn_sh_cols(Z, f, t, o, bay) = let (n = len(Z), S = [for (q = Z) bn_sh_size(q)], N = [for (q = Z) t || bn_sh_twin(q, Z)], gap = bn_sh_gap(o), end = bn_sh_end(o), F = [for (i = [0 : 1 : n - 1]) bn_sh_front(Z[i], f, N[i], gap, bay)], K = [for (q = Z) bn_sh_back(q, f, gap, bay)], F0 = [for (i = [0 : 1 : n - 1]) bn_sh_front(Z[i], f, N[i], end, bay)], K0 = [for (q = Z) bn_sh_back(q, f, end, bay)], E = [for (q = Z) bn_sh_side(q, f, o, bay)], U = [for (i = [0 : 1 : n - 1]) S[i][1] + (i + 1 < n ? max(max(K[i], F[i + 1]) + (K[i] >= bay || F[i + 1] >= bay ? bn_nest_w + 1 : 0), F[i + 1] + bn_sh_more(Z[i + 1], f, N[i + 1])) : K0[i])], most = bn_most([for (i = [0 : 1 : n - 1]) F0[i] + S[i][1] + K0[i]]))
    [for (r = bn_rows(U, ceil((most + 0.9) / 42) * 42 - 0.9 - bn_most(F0) + 0.01)) let (a = r[0], b = a + r[1] - 1, w = bn_most([for (i = [a : b]) S[i][0]])) [a, r[1], w, bn_most([for (i = [a : b]) E[i][0] + S[i][0] / 2]) - w / 2, bn_most([for (i = [a : b]) E[i][1] + S[i][0] / 2]) - w / 2,
        F0[a] + bn_sum([for (i = [a : b]) U[i]], r[1] - 1) + S[b][1] + K0[b], [for (i = [a : b]) F0[a] + bn_sum([for (k = [a : b]) U[k]], i - a) + S[i][1] / 2], min([for (i = [a : b]) S[i][1]])]];
// rows of columns: [first, how many, front to back, [from one column's left edge to the next one's], room on the left, all that is needed from left to right]
function bn_trace_rows(C, W, bay) = let (n = len(C), Q = [for (i = [0 : 1 : n - 1]) C[i][2] + (i + 1 < n ? let (a = max(C[i][4], C[i + 1][3])) a >= bay - 1 && min(C[i][7], C[i + 1][7]) < 45 ? a + 0.9 : a : C[i][4])], R = bn_rows(Q, W - bn_most([for (c = C) c[3]])))
    [for (r = R) let (a = r[0], b = a + r[1] - 1) [a, r[1], bn_most([for (i = [a : b]) C[i][5]]), [for (i = [a : b]) Q[i]], C[a][3], C[a][3] + bn_sum([for (i = [a : b]) Q[i]], r[1] - 1) + C[b][2] + C[b][4]]];
// Where a name lies under its thing, read when the thing is gone: [middle x, y (from the middle of its room), 0: on the floor of the opening, 1: in a sunken field of the bed, room along the name, across it, turn]
// (raised letters are 0.4 high: on the bed they would lift the thing.) Upright if its letters get 4.5 high, else along the thing where there is most room
function bn_sh_est(n, l, b) = min(7, b, l / (0.8 * max(n, 1)));             // about how high n letters get
function bn_sh_spot(m, y0, y1, l, r, n) = let (a = y1 - y0 - 5, w = l + r - 5, x = (r - l) / 2, y = (y0 + y1) / 2 - m) [[x, y, 1, w, a, 0], [x, y, 1, a, w, 90]];
function bn_sh_name(q, f) = let (s = bn_sh(q), z = bn_sh_size(q), k = bn_sh_grip(q), long = z[0] <= z[1], n = len(bn_sh_text(q)), m = z[1] / 2, r = k[1], p = s[0] == "profile", M = p ? bn_sh_lr(s) : [], c = p ? (M[1] - M[0]) / 2 : 0,
        open = !f ? [] : [long ? [(k[3] - k[2]) / 2, k[0] - m, 0, k[2] + k[3] - 2, 2 * bn_nest_flat(r) - 3, 0] : [0, 0, 0, 2 * bn_nest_flat(r) - 3, z[1] - 2, 0]],
        Y = !f ? [[0, z[1]]] : long ? [[0, k[0] - r], [k[0] + r, z[1]]] : [],
        // (over a stretch of a long tool: as narrow as it gets there)
        bed = s[0] == "round" ? (f ? [] : bn_sh_spot(m, 0.15 * z[1], 0.85 * z[1], 0.35 * z[0], 0.35 * z[0], n)) : [for (e = Y) if (e[1] - e[0] > 9) each let (T = p ? concat([for (v = e) let (L = [for (g = s[1]) [g[0] - s[1][0][0], bn_sh_l(g), bn_sh_r(g)]], v1 = bn_clamp(v, 0.01, z[1])) [bn_look(L, v1, 1) + c, bn_look(L, v1, 2) - c]], [for (g = s[1]) if (g[0] - s[1][0][0] > e[0] && g[0] - s[1][0][0] < e[1]) [bn_sh_l(g) + c, bn_sh_r(g) - c]]) : [[z[0] / 2, z[0] / 2]])
            bn_sh_spot(m, e[0], e[1], min([for (t = T) t[0]]), min([for (t = T) t[1]]), n)],
        wide = f && !long && s[0] == "rect" ? [for (v = [-1, 1]) let (x = v * (z[0] / 2 + r) / 2, w = z[0] / 2 - r - 5) each [[x, 0, 1, w, z[1] - 5, 0], [x, 0, 1, z[1] - 5, w, 90]]] : [],
        C = [for (e = concat(open, bed, wide)) if (e[3] > 0 && e[4] > 0) e], up = [for (e = C) if (e[5] == 0 && bn_sh_est(n, e[3], e[4]) >= 4.5) e], A = len(up) > 0 ? up : C, E = [for (e = A) bn_sh_est(n, e[3], e[4])], t = bn_most(E))
    len(A) == 0 ? [0, 0, 0, z[0], z[1], 0] : [for (i = [0 : len(A) - 1]) if (E[i] == t) A[i]][0];
// its sunken field, as big as the letters want: [along, across]
function bn_sh_field(e, n) = let (s = bn_sh_est(n, e[3], e[4])) [min(e[3], 0.85 * n * s + 3) + 1.6, min(e[4], s + 2.4) + 1];
// (front and back need 1 less at the bin's own sides, where a wall is already)
bn_plate = 0.6;                         // a name on the floor stands on a plate this high: letters can then go 1 deep, even where the bin is thin between two feet
// a name in front of its thing: its middle, and how long it may get
function bn_sh_fore(a, o) = [a[1][0], a[1][1] - bn_sh_size(a[0])[1] / 2 - o - bn_nest_w - 3.6];
function bn_sh_long(q, f) = let (z = bn_sh_size(q)) z[0] + (f && z[0] <= z[1] ? 16 : 8);
function bn_plan_trace(P, B, h) = let (kind = "trace", S = bn_get(kind, P, "shapes"), own = [for (q = S) if (q[0] == "at") q], Z = [for (q = S) if (q[0] != "at") q], f = bn_get(kind, P, "fingers") > 0, words = bn_get(kind, P, "strip") > 0, o = bn_sh_play(P), W = B[2] - B[0], D = B[3] - B[1] + 2, V = [for (b = f && len([for (q = Z) if (max(bn_sh_size(q)[0], bn_sh_size(q)[1]) < 45) 1]) == 0 ? bn_bays : [bn_bays[0]]) let (C = bn_sh_cols(Z, f, words, o, b), R = bn_trace_rows(C, W, b)) [C, R, bn_sum([for (r = R) r[2]], len(R)), bn_most([for (r = R) r[5]])]], fit = [for (v = V) if (v[2] <= D && v[3] <= W) v], best = len(fit) > 0 ? fit[0] : V[len(V) - 1], C = best[0], R = best[1], m = len(R), need = best[2], g = m > 0 ? max(0, (D - need) / (m + 1)) : 0,
        // names in front of the first row: what is free behind the last one goes to them, so that the bin's own side does not hide them
        ahead = m > 0 && len([for (k = [0 : R[0][1] - 1]) if (bn_sh_before(Z[C[k][0]], f, words || bn_sh_twin(Z[C[k][0]], S))) 1]) > 0 ? min(g, 3) : 0,
        A = concat([for (j = [0 : 1 : m - 1]) each let (r = R[j], x = max(0, W - r[5]) / (r[1] + 1), y = B[1] - 1 + g * (j + 1) + ahead + bn_sum([for (r = R) r[2]], j)) [for (k = [0 : r[1] - 1]) each let (c = C[r[0] + k]) [for (i = [0 : c[1] - 1]) [Z[c[0] + i], [B[0] + x * (k + 1) + r[4] + bn_sum(r[3], k) + c[2] / 2, y + (r[2] - c[5]) / 2 + c[6][i]], 0]]]], [for (q = own) [q, [B[0] + q[1], B[1] + q[2]], q[3]]]),
        // the farthest that things placed by hand reach
        far = [for (i = [0, 1]) bn_most([for (q = own) each [for (p = bn_sh_outline(q, o + bn_nest_w)) q[i + 1] + bn_turn(p, q[3])[i]]])],
        n = len(A), front = [for (a = A) bn_sh_before(a[0], f, words || bn_sh_twin(a[0], S))], lift = [for (a = A) bn_sh_lift(bn_sh_size(a[0])[2])], high = bn_most([for (i = [0 : n - 1]) lift[i] + bn_sh_size(A[i][0])[2]]) + 0.1, over = 7 * bn_units(high) + 5.4 - bn_floor,
        tops = [for (i = [0 : n - 1]) let (z = bn_sh_size(A[i][0])[2]) bn_up(min(h, lift[i] + bn_sh_wall(z, over - lift[i] - z)))], hb = max(bn_nest_low, bn_most(tops)),
        names = [for (i = [0 : n - 1]) if (bn_sh_text(A[i][0]) != "" && !front[i]) let (a = A[i], e = bn_sh_name(a[0], f)) [i, e, a[1] + bn_turn([e[0], e[1]], a[2]), a[2] + e[5], lift[i] - 0.6]],
        side = bn_get(kind, P, "lip") > 0 || bn_get(kind, P, "front") != "" ? hb : min(hb, bn_nest_low))
    [hb, concat([["cell", B, 0, 2.6, 1.2, 0]], side < hb ? [["top", side]] : []),
        [["nest", [for (i = [0 : n - 1]) [[for (p = bn_sh_outline(A[i][0], o)) A[i][1] + bn_turn(p, A[i][2])], min(lift[i], tops[i]), tops[i]]],
            f ? [for (i = [0 : n - 1]) let (a = A[i], z = bn_sh_size(a[0]), k = bn_sh_grip(a[0]), long = z[0] <= z[1], c = long ? [(k[3] - k[2]) / 2, k[0] - z[1] / 2] : [0, 0]) [a[1] + bn_turn(c, a[2]), k[1], (long ? (k[2] + k[3]) / 2 : z[1] / 2) + o + bn_nest_w + 1, a[2] + (long ? 0 : 90), bn_sh_sill(a[0], lift[i])]] : [], B, concat([for (v = names) let (g = bn_sh_field(v[1], len(bn_sh_text(A[v[0]][0])))) [v[2], g[0], g[1], v[3], v[1][2] == 1 ? v[4] : 0]],
                [for (i = [0 : n - 1]) if (front[i]) let (g = bn_sh_field([0, 0, 0, bn_sh_long(A[i][0], f), 5], len(bn_sh_text(A[i][0])))) [bn_sh_fore(A[i], o), g[0], 6.4, 0, 0]]), side]],
        concat([for (i = [0 : n - 1]) let (a = A[i], z = bn_sh_size(a[0]), t = bn_sh_text(a[0])) if (front[i]) let (c = bn_sh_fore(a, o)) [c[0], c[1], bn_plate, bn_sh_long(a[0], f), 5, t, 0, i]],
            [for (v = names) let (e = v[1], t = bn_sh_text(A[v[0]][0]), g = bn_sh_field(e, len(t)) - [1.6, 1]) [v[2][0], v[2][1], e[2] == 1 ? v[4] : bn_plate, v[3] == 0 ? g[0] : g[1], v[3] == 0 ? g[1] : g[0], t, v[3], v[0]]]),
        [for (i = [0 : n - 1]) let (a = A[i], z = bn_sh_size(a[0]), y = min(lift[i], tops[i]) + 0.1) bn_sh(a[0])[0] == "round" ? ["cyl", a[1][0], a[1][1], y, z[0], z[2], 0] : ["poly", [for (p = bn_sh_outline(a[0], 0)) a[1] + bn_turn(p, a[2])], y, z[2]]], high,
        concat(max(need, far[1] + 2) > D ? [["deep", max(need, far[1] + 2), D]] : [], let (w = max(far[0], best[3])) w > W ? [["wide", w, W]] : [], high > h ? [["high", high, h]] : [])];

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
        ys = B[1] + s,
        // from left to right: a fingertip beside every shank, the numbers beside each other, the wide ends apart
        tw = [for (g = G) s > 0 ? bn_text_w(g[0]) : 0], edge = [for (i = [0 : 1 : n - 1]) let (g = G[i]) max(g[3] / 2 + 1.5, g[1] / 2 + 1.5, tw[i] / 2, bn_tp_side(hb - Z[i] - g[3] + 0.63 * F[i]) + (what == 3 ? 0.7 : 0.25))],
        w = [for (i = [0 : 1 : n - 1]) i == 0 ? edge[0] : max(10.4 + 0.3 * max(G[i - 1][3], G[i][3]), (G[i - 1][1] + G[i][1]) / 2 + (flat ? 3.4 : 2), (tw[i - 1] + tw[i]) / 2)], nx = n > 0 ? bn_sum(w, n) + edge[n - 1] : 0, more = max(0, W - nx), sp = min(more / max(1, n - 1), max(1.2, more / (n + 1))), X = [for (i = [0 : 1 : n - 1]) B[0] + bn_sum(w, i + 1) + i * sp + (more - (n - 1) * sp) / 2],
        Y = [for (i = [0 : 1 : n - 1]) ys + 1.3 + max(0, dm - 10) * 0.2],
        // the first wave: behind the finger, well before the balance point. The second under the cutting part, or under the flat bits' blades
        A = [for (i = [0 : 1 : n - 1]) let (g = G[i]) Y[i] + max(18.5, min(bn_clamp(0.25 * g[2], 25, 36), bn_drill_cg(g, flat) - 3.6))], R = [for (i = [0 : 1 : n - 1]) let (g = G[i]) Y[i] + (flat ? g[2] - 25 : 0.66 * g[2])],
        k = n < 2 ? 0 : (A[n - 1] - A[0]) / (X[n - 1] - X[0]), rk = n < 2 ? 0 : (R[n - 1] - R[0]) / (X[n - 1] - X[0]), aa = [for (x = X) A[0] + k * (x - X[0])], rr = [for (x = X) R[0] + rk * (x - X[0])],
        N1 = [for (i = [0 : 1 : n - 1]) [X[i], G[i][3] + 0.6 + pl, Z[i], 1]], N2 = [for (i = [0 : 1 : n - 1]) let (g = G[i], d = rr[i] - Y[i] < g[4] + 6 ? max(g[1], g[3]) : g[1]) flat ? [X[i], g[1] + 1.4 + pl, Z[i] + g[3] / 2 - 1.8, 0] : [X[i], d + (what == 2 || what == 4 ? 0.8 : 0.6) + pl, Z[i] + (g[3] - d) / 2, 1]],
        // a step behind each, for its length, with room for a maker who makes them a little longer
        ex = [for (i = [0 : 1 : n - 1]) Y[i] + G[i][2]], gap = 0.8, ye = [for (i = [0 : 1 : n - 1]) let (y = ex[i] + gap + 1.6 + 0.01 * i) y > B[3] - 0.4 ? B[3] + 0.8 : y], S = [for (i = [0 : 1 : n - 1]) [i == 0 ? B[0] - 0.4 : (X[i - 1] + G[i - 1][1] / 2 + X[i] - G[i][1] / 2) / 2, i == n - 1 ? B[2] + 0.4 : (X[i] + G[i][1] / 2 + X[i + 1] - G[i + 1][1] / 2) / 2, ye[i], ye[i] > B[3] ? hb - 1 : hb, X[i], Z[i] - 2 - max(0, (G[i][1] - G[i][3]) / 2)]],
        // the thin ones behind the short ones, across two waves with room for two fingers between
        lb = bn_get(kind, P, "strip") > 0 ? 6.4 : 0, qw = [for (q = Q) q[1] + 16.8], qx = bn_sum(qw, m) + 5.6, V = [for (i = [0 : 1 : m - 1]) B[0] + 9 + bn_sum(qw, i) + qw[i] / 2], vx = m > 0 ? V[m - 1] + max(Q[m - 1][1] / 2 + 2, lb > 0 ? min(qw[m - 1] - 3, bn_text_w(Q[m - 1][0])) / 2 + 0.6 : 0) : 0, C = [for (q = S) if (q[0] < vx) q], nc = len(C), qe = nc > 0 && m > 0 ? C[nc - 1][1] + 0.4 : B[0] + qx, y1 = nc > 0 && m > 0 ? C[nc - 1][2] : B[1], qt = hb - 5.6,
        y2 = y1 + lb + 0.6, ql = bn_most([for (q = Q) q[2]]), qs = m > 0 ? min([for (q = Q) q[2]]) : 0, SQ = [for (i = [0 : 1 : m - 1]) [i == 0 ? B[0] - 0.4 : (V[i - 1] + V[i]) / 2, i == m - 1 ? qe - 0.4 : (V[i] + V[i + 1]) / 2, let (y = y2 + Q[i][2] + 2.4) y > B[3] - 0.4 ? B[3] + 0.8 : y, y2 + Q[i][2] + 2.4 > B[3] - 0.4 ? hb - 1 : hb, V[i], qt - 2]], NQ = [for (i = [0 : 1 : m - 1]) [V[i], Q[i][1] + 0.6 + pl, qt, 1]], yq = y2 + ql + 0.8,
        // the name on the floor, where it is free
        t = let (a = bn_label(P, kind, 0)) a != "" ? a : len(bn_get(kind, P, "labels")) == 0 ? ["Metal", "Wood", "Masonry", "Hex shank", "Hammer drill", "Flat bits"][what] : "", E = [for (i = [0 : 1 : n - 1]) if (B[3] - ye[i] > 11 && S[i][1] > (m > 0 ? qe + 1 : 0)) S[i]], f0 = m > 0 ? qe + 1 : B[0] + 1, f1 = len(E) > 0 ? E[len(E) - 1][1] - 1.5 : f0, named = t != "" && f1 - f0 > 18,
        // the sign for "press here": a finger on one end, the other end rises. On the free floor
        sg = named && !lt && f1 - f0 > 46 ? 23 : 0, sx = f0 + 13, sy = B[3] - 7.4,
        // the middles between two shanks
        px = [for (i = [0 : 1 : n]) i == 0 ? B[0] - 0.6 : i == n ? B[2] + 0.6 : (X[i - 1] + X[i] + (G[i - 1][3] - G[i][3]) / 2) / 2 + 0.17],
        z0 = [for (i = [0 : 1 : n - 1]) Z[i] - F[i] - 0.4])
    [hb, [["cell", B, 0, 3, 2, 0]],
        concat(n > 0 ? [["wave", B[0], B[2], aa[0] + 0.8 + k * (B[0] - X[0]), 1.6, k, hb, N1], ["wave", B[0], B[2], rr[0] + 0.8 + rk * (B[0] - X[0]), 1.6, rk, hb, N2], ["fence", S, 1.2]] : [], s > 0 ? [["ledge", B[0] + 0.03, B[2] - 0.03, B[1] + 0.07, 1, s - 0.07, hb, hb - Z[0] + 0.2]] : [],
            named && lt ? [["pad", [[f0, B[3] - 11], [f1, B[3] - 11], [f1, B[3] + 1], [f0, B[3] + 1]]]] : [],
            // where the shank comes down: a seat right across the bin, in the second color, so that it shows between the shanks
            [for (i = [0 : 1 : n - 1]) ["landing", px[i], px[i + 1] + (i < n - 1 ? 0.5 : 0), B[1] - 0.2, Y[i] + 9, z0[i]]],
            [for (i = [0 : 1 : n - 1]) let (a = (i == 0 ? B[0] : px[i]) + 0.6, b = (i == n - 1 ? B[2] : px[i + 1]) - 0.6, y = ys + 0.4) ["picture", [[a, y], [b, y], [b, Y[i] + 8.2], [a, Y[i] + 8.2]], z0[i]]],
            sg > 0 ? [["picture", bn_drill_bar(sx, sy, 18), 0], ["picture", [[sx - 2.2, sy - 3], [sx + 0.4, sy - 3], [sx - 0.9, sy - 1.1]], 0], ["picture", bn_drill_finger(sx - 7.6, sy + 0.4), 0]] : [],
            m > 0 ? concat(lb > 0 ? (nc > 0 ? [for (q = C) ["ledge", q[0] - (q[0] == C[0][0] ? 0.4 : 0), q[2] == y1 ? qe - 0.6 : q[1], q[2] - 0.4, 1, y1 + lb - q[2] + 0.4, hb, hb - qt + 0.2]] : [["ledge", B[0], qe, B[1], 1, lb, hb, hb - qt + 0.2]]) : [], [["wave", B[0], qe - 0.6, y2 + 1.4, 1.6, 0, hb, NQ, 1], ["wave", B[0], qe - 0.6, y2 + 0.8 * qs, 1.6, 0, hb, NQ, 1], ["fence", SQ, 1.2]]) : [],
            // a picture of each on the floor: covered while it is there (hollow feet: only a piece of it)
            [for (i = [0 : 1 : n - 1]) let (g = G[i], c = 0.42 * max(1.6, g[3]), a = aa[i] + 3 + abs(k) * c, b = min(flat ? Y[i] + g[4] + 1 : rr[i] - 1.4 - abs(rk) * c, lt ? a + 16 : 999)) if (b - a > 6) ["picture", [[X[i] - c, a], [X[i] + c, a], [X[i] + c, b], [X[i] - c, b]], 0, lt ? 1 : 0]],
            [for (i = [0 : 1 : lt ? -1 : n - 1]) let (g = G[i], c = 0.42 * max(1.6, g[1]), a = rr[i] + 4 + abs(rk) * c, b = ex[i] - 1, e = flat ? min(2, c) : c) if (b - a > 4) ["picture", [[X[i] - c, a], [X[i] + c, a], [X[i] + c, b - e], [X[i] + c - e, b], [X[i] - c + e, b], [X[i] - c, b - e]], 0]],
            [for (i = [0 : 1 : flat && !lt ? n - 1 : -1]) let (g = G[i], c = 0.42 * g[1], a = Y[i] + g[4] + 1) ["picture", [[X[i] - c, a], [X[i] + c, a], [X[i] + c, rr[i] - 1], [X[i] - c, rr[i] - 1]], 0]]),
        concat(s > 0 ? [for (i = [0 : n - 1]) [X[i], B[1] + s / 2, hb, 2 * min(i == 0 ? X[0] - B[0] : (X[i] - X[i - 1]) / 2, i == n - 1 ? B[2] - X[i] : (X[i + 1] - X[i]) / 2) - 1, s - 2.6, G[i][0], 0, i]] : [],
            lb > 0 ? [for (i = [0 : 1 : m - 1]) [V[i], y1 + lb / 2, hb, qw[i] - 3, 5.4, Q[i][0], 0, n + i]] : [], named ? [[(f0 + sg + f1) / 2, B[3] - 6, 0, f1 - f0 - sg - 2, 8, t, 0, n + m]] : []),
        concat([for (i = [0 : 1 : n - 1]) each let (g = G[i], c = Z[i] + g[3] / 2 + 0.05, e = Y[i] + g[4]) [["ycyl", X[i], Y[i], e, c, g[3]], flat ? ["box", [X[i] - g[1] / 2, e, X[i] + g[1] / 2, ex[i]], c - 1.5, 3, 0] : ["ycyl", X[i], e, ex[i], c, g[1]]]],
            [for (i = [0 : 1 : m - 1]) each let (q = Q[i], c = qt + q[1] / 2 + 0.05) [["ycyl", V[i], y2, y2 + 0.4 * q[2], c, q[1]], ["ycyl", V[i], y2 + 0.4 * q[2], y2 + q[2], c, q[1]]]]),
        max(bn_most([for (i = [0 : 1 : n - 1]) Z[i] + max(G[i][3], flat ? 0 : (G[i][1] + G[i][3]) / 2)]), hb), concat(nx > W ? [["wide", nx, W]] : [], qx > W ? [["wide", qx, W]] : [], n > 0 && bn_most(ex) + 1.2 > B[3] ? [["deep", bn_most(ex) - B[1] + 1.2, D]] : [], m > 0 && yq > B[3] + 0.2 ? [["deep", yq - B[1], D]] : [], hb > h + 0.05 ? [["high", hb, h]] : []),
        concat([for (i = [0 : 1 : n - 1]) let (r = aa[i] + 0.1 - Y[i]) [X[i], aa[i] + 0.1, Z[i], bn_asin(F[i] / r), X[i], Y[i] + 11]], [for (q = Q) []])];

// ---------------------------------------------------------------- pens, markers, brushes: a few that are not alike, each in its own place
// One notched rack in front carries them, the far end lies on the floor. A press on the near end, and the far end comes up. Behind the rail a slope goes down to the floor: a stub that has slid
// back is pushed up again with a finger. The front edge gives way to the end that goes down, so nothing needs room to slide. Things with hair lie on a second rail as well: the hair touches nothing.
// The bin is as high as its drawer, so that they stay in their places when the cabinet falls over: the drawer above is the lid
function bn_pen_label(P, i) = bn_label(P, "pens", i);
bn_pen_clip = 2;                        // room over each one, for its clip
// the height of a bin that fills a drawer (18.4, 25.4, 32.4 ... with its foot), over the floor
function bn_pen_full(v) = 18.4 + 7 * max(0, ceil((v + bn_floor - 18.4) / 7 - 0.001)) - bn_floor;
// wide: apart enough that a finger also presses a thin one between two thick ones. Otherwise (old links) as close as they always were
function bn_plan_pens(P, B, h, wide = true) = let (n = bn_get("pens", P, "count"), d = bn_get("pens", P, "d"), L = bn_get("pens", P, "length"), m = max(d, bn_get("pens", P, "head")), hair = m > d, N = [for (i = [0 : n - 1]) i], own = [for (i = N) if (bn_pen_label(P, i) != "") 1], pl = bn_get("pens", P, "play"), W = B[2] - B[0], D = B[3] - B[1],
        a = min(19, 0.32 * L), low = max(5.6, (m - d) / 2 + 1.6), run = L - a - 5, up = hair ? 0 : bn_pen_clip + low * (a + 5) / run,
        hb = min(h, bn_pen_full(max(low + 12, low + (d + m) / 2 + up - 1))), z = floor(max(hair ? low : 3.4, min(7.6, hb + (hair ? 0 : 0.4) - (d + m) / 2 - up)) / 0.2 + (hair ? 0.99 : 0.01)) * 0.2, k = hair ? 0 : z / run,
        // short thick ones slope more: their far ends lean out by 2 t, and they are thicker from above than across
        t = max(0, d / 2 * k - 0.3), v = d / 2 * sqrt(1 + k * k),
        // pressed: the near end goes down to 0.7 over the floor; its upper edge comes forward by e
        an = min(20, bn_asin(min(0.34, (z - 0.7) / a))), si = bn_sin(an), co = sqrt(1 - si * si), e0 = max(0, d * si - a * (1 - co)) + 0.4, zb = min(hb - 2, z + a * k + 1.6), g0 = max(1, a * co + (zb - z + a * si) * si / co - a + 0.3),
        named = bn_get("pens", P, "strip") > 0 && len(own) > 0, bk = wide ? (hair ? 0.8 : 1 + 2 * t) : bn_clamp(D - L - 0.71 - (named ? 8.4 : 1.6), 0.4 + 2 * t, 1 + 2 * t),
        // bins from old links keep their size: where it is short, the end goes down less far
        lack = wide ? 0 : max(0, 0.01 + L + bk + e0 + g0 + (named ? 8.4 : 1.6) - D), e = max(0.4, e0 - lack), g = max(0.3, g0 - lack + e0 - e), free = D - L - e - g - bk, s = named ? bn_clamp(free, 8.4, bn_get("pens", P, "strip") + 5) : bn_clamp(free, 1.6, 7), reach = named ? bn_clamp(s - 6.8, 2.2, 5) : bn_clamp(s - 0.7, 1.2, 5), y0 = B[1] + s + e + g, ra = y0 + a, back = B[3] - y0 - L - bk,
        near = max(8.7 + d / 2, d + 1.3, (d + m) / 2 + 1.5, hair ? m + 1 : 0), p = wide ? max(near, 11 + d / 2, d + 2) : near, edge1 = max(m / 2 + 1.5, bn_tp_side(hb - z - d + 0.6 * a * si) + 0.4), edge = wide ? edge1 : bn_clamp((W - (n - 1) * p) / 2, m / 2 + 1.5, edge1),
        nx = (n - 1) * p + 2 * edge, sp = max(0, (W - nx) / (n + 1)), X = [for (i = N) B[0] + edge + sp + i * (p + sp)], q = p + sp, notch = [for (x = X) [x, d + 0.6 + pl, z, 1, 0]], rail = bn_up(min(hb, z + max(8, 0.42 * d))),
        thick = min(4, q - d - 1.4), fy = y0 + 0.45 * L, long = min(24, 0.2 * L), side = X[0] - B[0] - q / 2 + thick / 2, ax = z + (a + 5) * k + v + 0.05, hl = hair ? min(0.27 * L, 1.2 * m + 6) : 0)
    [hb, [["cell", B, 0, wide ? 3 : 1.5, wide ? 1 : 0.4, 0]],
        concat([["edge", B[0], B[2], B[1], s, e, y0 - g - B[1], zb, z - a * si + d * co, hb, [for (x = X) [x, reach]]], ["rack", B[0], B[2], ra + 2.5, 5, 0, rail, notch]],
            hair ? [["rack", B[0], B[2], y0 + 0.6 * L, 5, 0, rail, notch]] : concat([["ramp", B[0], B[2], ra + 4.6, ra + 5 + min(48, 0.5 * run), z - 0.4]],
                thick >= 1 && n > 1 ? concat([for (i = [1 : n - 1]) ["wall", [[X[i] - q / 2, fy], [X[i] - q / 2, fy + long]], thick, min(hb, 14)]],
                    // at the sides the same, grown into the bin's wall
                    side > 1 ? [for (x = [B[0] + side / 2 - 1, B[2] - side / 2 + 1]) ["wall", [[x, fy], [x, fy + long]], side + 2, min(hb, 14)]] : []) : []),
            back > 1.4 ? [["wall", [[B[0] - 1, y0 + L + 1 + bk], [B[2] + 1, y0 + L + 1 + bk]], 2, min(hb, z + 12)]] : []),
        // one label for all, or a name for each place
        named ? (len(own) > 1 ? [for (i = N) [X[i], B[1] + (s - reach - 0.9) / 2, hb, 2 * min(i == 0 ? X[0] - B[0] : q / 2, i == n - 1 ? B[2] - X[i] : q / 2) - 1, s - reach - 2.1, bn_pen_label(P, i), 0, i]] : [[(B[0] + B[2]) / 2, B[1] + (s - reach - 0.9) / 2, hb, W - 6, s - reach - 2.1, bn_pen_label(P, 0), 0, 0]]) : [],
        // (the last number of a sloping one: how far it goes down for each mm to the back. Its height is that of its near end)
        [for (x = X) each hair ? [["ycyl", x, y0, y0 + L - hl, ax, d], ["ycyl", x, y0 + L - hl, y0 + L, ax, m]] : [["ycyl", x, y0, y0 + L, ax, d, k]]],
        ax + m / 2, concat(nx > W ? [["wide", nx, W]] : [], L + bk + e + g + (named ? 8.4 : 1.6) > D ? [["deep", L + bk + e + g + (named ? 8.4 : 1.6), D]] : [], ax + m / 2 > h + 1 ? [["high", ax + m / 2, h]] : []),
        [for (x = X) [[x, ra + 0.5, z], [1, 0, 0], an * e / e0 + bn_asin(k), [x, y0 + 9]]]];

// ---------------------------------------------------------------- all kinds
bn_lip_in = 3.3;                        // under a stacking edge things and words stay this far inside the squares, so that they lift out past it and can be read from above
// ("top": the block ends lower than what stands in it)
// (how high the front wall is: 0, if there is none)
function bn_front_top(L) = len([for (c = L[1]) if (c[0] == "clear" || (c[0] == "pegs" || c[0] == "nuts") && c[2] == 0) 1]) > 0 ? 0 : bn_top_of(L);
function bn_top_of(L) = let (A = [for (c = L[1]) if (c[0] == "top") c[1]]) len(A) > 0 ? min(A[0], L[0]) : L[0];
// can words stand on its front side? (lib/bins.scad: sign)
function bn_front_room(L) = bn_front_top(L) + bn_floor - 7.75 > 3.4;
function bn_plan(kind, P, B0, h) = let (e = bn_lip_in, B = bn_get(kind, P, "lip") > 0 && kind != "plain" && kind != "parts" ? [max(B0[0], e), max(B0[1], e), min(B0[2], ceil(B0[2] / bn_gu) * bn_gu - e), min(B0[3], ceil(B0[3] / bn_gu) * bn_gu - e)] : B0) kind == "plain" ? bn_plan_cells(kind, P, B, h) : kind == "parts" ? bn_plan_bowls(P, B, h) : kind == "scissors" ? bn_plan_scissors(P, B, h) : kind == "lanes" ? bn_plan_lanes(P, B, h) : kind == "tools" ? bn_plan_tools(P, B, h) : kind == "wrenches" ? bn_plan_wrenches(P, B, h) : kind == "knives" ? bn_plan_knives(P, B, h)
    : kind == "hexkeys" ? bn_plan_hexkeys(P, B, h) : kind == "drills" || kind == "grooves" && len(bn_get(kind, P, "sizes")) > 0 ? bn_plan_drills(P, B, h) : kind == "pens" || kind == "grooves" ? bn_plan_pens(P, B, h, kind == "pens") : kind == "sizes" ? bn_plan_sizes(P, B, h) : kind == "rounds" ? bn_plan_rounds(P, B, h) : kind == "upright" ? bn_plan_upright(P, B, h) : kind == "rolls" ? bn_plan_rolls(P, B, h) : bn_plan_trace(P, B, h);
// the room inside a bin of w x d squares. fixed: 0, or [left, front, right, back]: 0 where the next bin is, else how far the room ends from the edge of the squares at the drawer's side
bn_gu = 42; bn_half = 0.25;             // a square; from a bin to the edge of its squares
bn_edge = 1.5;                          // ... in an ordinary drawer
function bn_room(w, d, fixed = 0) = let (a = bn_half + bn_wall, q = is_list(fixed) ? [for (f = fixed) f > 0 ? f : bn_wall / 2] : [a, a, a, a]) [q[0], q[1], w * bn_gu - q[2], d * bn_gu - q[3]];
// the fewest squares that everything fits on: [width, depth]; at most mw x md. [0, 0]: it does not fit. `h`: the height there is
function bn_ok(kind, P, w, d, h, o = 0) = len([for (q = bn_plan(kind, P, o > 0 && kind == "rolls" ? bn_room(w, d) : bn_room(w, d, [bn_edge, bn_edge, bn_edge, bn_edge]), h)[6]) if (q[0] != "high") 1]) == 0;
// a grid whose compartments cannot all go down into the feet: two more squares are better, if that is all it takes (six: 39 wide, not 26)
function bn_uneven(kind, P, w, d, h) = kind != "plain" && kind != "parts" || bn_grid_own(kind, P) ? 0 : let (B = bn_room(w, d), C = bn_cells(kind, P, B, h), k = bn_even(C, B)) len(C) > 1 && k < len(C) ? 250 : 0;
// (sockets are read in lines from left to right: rather wide than deep. mw, md: the drawer's squares)
function bn_sock_hides(P, w, d, h) = bn_plan("sizes", P, bn_room(w, d, [bn_edge, bn_edge, bn_edge, bn_edge]), h)[10];
function bn_least(kind, P, h, mw = 8, md = 8, o = 0) = let (low = kind == "upright" && h >= 200 && bn_get(kind, P, "way") == "auto" && bn_get(kind, P, "thick") >= 6 && bn_up_way(P, h) == "flat" ? bn_least_at(kind, P, bn_up_low, mw, md, o) : [0, 0]) low[0] > 0 ? low : bn_least_at(kind, P, h, mw, md, o);
function bn_least_at(kind, P, h, mw, md, o) = let (F = [for (a = [1 : mw], b = [1 : md]) if (bn_ok(kind, P, a, b, h, o)) [a * b * 100 + (kind == "sizes" && bn_get(kind, P, "post") > 0 ? 450 * bn_sock_hides(P, a, b, h) + 80 * max(0, b - a) + 10 * max(0, a - b) : 40 * abs(a - b) + (a > b ? 5 : 0) + bn_uneven(kind, P, a, b, h)), a, b]], m = len(F) > 0 ? min([for (f = F) f[0]]) : 0) len(F) > 0 ? [for (f = F) if (f[0] == m) [f[1], f[2]]][0] : [0, 0];
// the height a bin gets when none is asked for, over its floor
function bn_kind_h(kind, P = []) = kind == "plain" ? (let (d = bn_get(kind, P, "thread")) (d > 0 ? d >= 4 || d == 3 && (bn_with_nuts(P) || bn_most(bn_lengths(P)) > 12) : bn_get(kind, P, "sample") > 0 && bn_most([for (i = [0 : 63]) bn_word_thread(bn_label(P, kind, i))]) >= 5) ? 25.4 : 18.4) - bn_floor : kind == "parts" ? (bn_get(kind, P, "sample") > 0 && bn_most([for (i = [0 : 63]) bn_bowl_shows(P, i)[0]]) >= 6 || bn_get(kind, P, "deep") > 0 ? 25.4 : 18.4) - bn_floor : 200;
// the room over the floor of a bin that is u steps of 7 high; 0: as low as it can be. Rolls and drills may also use the 4.4 of the drawer's edge, if no bin stands on this one
function bn_high(kind, P, u) = u > 0 ? u * 7 - bn_floor + (kind == "rolls" && bn_roll_open(P) || kind == "drills" && bn_get(kind, P, "lip") == 0 ? 4.4 : 0) : bn_kind_h(kind, P);
// the drawers' click-in labels on a bin's ledge: which kinds have room for one, and how deep their ledge gets
bn_click = concat(["plain"]);       // only where there is nothing in the way behind the ledge
bn_click_s = 13.6;                      // depth of the ledge for it
function bn_has(L, v, i = 0) = i < len(L) && (L[i] == v || bn_has(L, v, i + 1));
function bn_clicks(kind, style, lip) = style == "click" && !lip && bn_has(bn_click, kind);
// a stacking rim among the answers (old links) counts for nothing: bins are never stacked in a drawer. Only the argument lip still makes one, and nothing on the page sets it
function bn_no_lip(P) = [for (q = P) if (q[0] != "lip") q];
function bn_answers(kind, P, style, lip) = concat(lip ? [["lip", 1]] : [], bn_clicks(kind, style, lip) && bn_get(kind, P, "strip") > 0 ? [["strip", bn_click_s]] : [], bn_no_lip(P));
// where they sit (lib/bins.scad, "the drawers' click-in labels"): two widths, as on wide and on narrow drawers
function bn_label_w(x) = x >= 77 ? 72 : x >= 38 ? 33.7 : 0;
// [middle, the label's lower edge, width, text]
function bn_spots(kind, L, w, d) = kind == "plain" ? [for (t = L[3]) let (a = bn_label_w(t[3] + 3)) if (a > 0 && t[1] > d * bn_gu - 20) [t[0], d * bn_gu - bn_half - 12.2, a, t[5]]]
    : let (own = [for (t = L[3]) if (t[5] != "") t[5]]) len(L[3]) == 0 ? [] : [[w * bn_gu / 2, bn_half + 2.2, bn_label_w(w * bn_gu - 3.4), len(own) == 1 ? own[0] : ""]];
