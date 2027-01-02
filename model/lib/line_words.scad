// LINE: the words on all parts of the cabinet and its drawers. One file, no other file needed.
//
//   line_words(part, g, k = 0, deep = undef, colour = "second")
//     part     slider_left  slider_right  drawer_side_left  drawer_side_right  drawer_face  drawer_back  drawer_floor
//              cabinet_side_left  cabinet_side_right  cabinet_top  cabinet_bottom  cabinet_back  lock_bar  lock_frame  lock_cover
//     g        the build's sizes: wl_sizes(...) below
//     k        which drawer, from the lowest (0) up; for sliders and drawer parts
//     deep     how deep the words go into the surface (mm); left out: 0.4 on sliders and in a second colour, 0.6 engraved
//     colour   "second": the words as a body that ends flush with the surface: part minus words in colour 1, part and words in common in colour 2
//              "one":    the cutter for engraved words: part minus words
//   Everything stands where the part stands in the model: drawer parts and cabinet in the assembly's place (drawer k at height 0),
//   sliders round their own middle, lock parts as a word round 0,0 on the plane z = 0 (place it on the part).
//
// WHERE         a name stands where the part meets its neighbor: behind the slider, behind the edge of the drawer's bottom. Parts that lie (bottoms, the top) have it underneath. So nobody reads one
//               in a cabinet that is put together, not with a drawer open either. Where there is no room for that (small parts, `hid` is undef) it stands inside, low, behind the bins
// RULES         a part's own name in CAPITALS, other parts and helpers in lowercase; no arrows, no codes
//               left and right parts: flush toward the FRONT of the cabinet / drawer, whichever hand that is on the face with the words; front / back / top / bottom parts centred
//               every slider and its groove carry the slider's size D x H: depth in grid units x height of its drawer in units; same part, same name ("2x4", "2x5")
//               which part it belongs to comes first: CABINET TOP, DRAWER BACK
//               a thin line marks the front edge
/* ---------------------------------------------------------------- words (one table: a translation replaces these) */
wl_names = [["slider_left", "LEFT SLIDER"], ["slider_right", "RIGHT SLIDER"], ["drawer_side_left", "DRAWER LEFT"], ["drawer_side_right", "DRAWER RIGHT"], ["drawer_face", "DRAWER FRONT"],
    ["drawer_back", "DRAWER BACK"], ["drawer_floor", "DRAWER BOTTOM"], ["drawer_body", "DRAWER BODY"], ["drawer_one", "DRAWER"], ["cabinet_side_left", "CABINET LEFT"], ["cabinet_side_right", "CABINET RIGHT"], ["cabinet_top", "CABINET TOP"],
    ["cabinet_bottom", "CABINET BOTTOM"], ["cabinet_back", "CABINET BACK"], ["lock_bar", "LOCK BAR"], ["lock_frame", "LOCK FRAME"], ["lock_cover", "LOCK COVER"],
    ["left", "left slider"], ["right", "right slider"], ["front", "front"], ["bar", "lock bar"], ["frame", "lock frame"], ["x", "x"], ["slim", "slim"], ["covered", "covered"],
    ["edge_front", "front"], ["edge_back", "back"], ["edge_left", "left"], ["edge_right", "right"], ["press", "PRESS"]];
wl_font = "Liberation Sans:style=Bold";
/* ---------------------------------------------------------------- the design */
wl_N = 4.6;              // the part's own name: capitals 4.4 mm
wl_R = 3.8;              // other parts: 3.6 mm
wl_H = 3.0;              // "front": 2.9 mm.   Drawers of 4 units and lower: names and other parts one step smaller
wl_S = 3.8;              // the slider's size
wl_track = 1.05;         // a little air between letters
wl_pitch = 1.36;         // from line to line, in letter sizes
wl_bold = 0.6;           // small letters are drawn bolder, toward this stroke
wl_line = [2.4, 3.2];    // the front line: from .. to behind the front edge
wl_slline = wl_line;  // the same on a slider: behind its cut-back front end (lib/slider_key.scad)
wl_front = 6;            // "front" on a slider starts here
wl_margin = 23;          // common margin of the names on sliders, in grooves and on walls, from the front edge
wl_clear = 2.3;          // sliders too short for name and size in one line (2 and 3 deep): the common margin lies this far behind the front lever's window, so the size fits under the name
wl_Np = 4.0; wl_marginp = 13;        // the walls' name in a cabinet without sliders: an open drawer still covers the first 56 mm
wl_gap = 6;              // between a name and the size behind it
wl_no = 12;              // room before a name for the number of its place, "2-3" (lib/where.scad), where the name begins at the front edge
/* ---------------------------------------------------------------- the build's sizes */
// drawers: one wl_drawer(...) for each drawer, from the lowest up
function wl_sizes(units_deep, gw, gd, bottom, top, back, wall = -8, groove = -10.8, side = -4.5, floor_z = 0, strip = 11.6, notch = [0, 0], slot = 0, lock = false, covered = false, drawers, arm = 0, bottom_front = 0, under = undef, hidden = true, slim_slide = false) =
    [units_deep, gw, gd, bottom, top, back, wall, groove, side, floor_z, strip, notch, slot, lock, drawers, covered, arm, bottom_front, under, hidden, slim_slide];
//   units_deep    grid units from front to back             gw, gd        inside width and depth of a drawer
//   bottom, top   inner faces of Bottom and Cabinet Top (z)  back          inner face of Cabinet Back (y)
//   wall, groove  inner face of Cabinet Left and floor of its grooves (x)  side   floor of the groove in Drawer Left (x)
//   floor_z       underside of Drawer Bottom                strip         width of the frame round the windows in bottom and back
//   arm           Drawer Back: the slots of its long hooks end this far in from its ends (at the height of the words)
//   bottom_front  Cabinet Bottom: moves the name this far towards the front, clear of the carry handle's recess
//   under         Cabinet Bottom: [z of its underside, y of the front line there, of the name's base line, how far both may go from the middle], if its front strip is free
//   hidden        false: the walls of cabinets without sliders too have their names in the old place (names_hidden in gridfinidrawer.scad; `hid`, `front`, `rear` and `under` are undef then)
//   slim_slide    true: the sliders of slim drawers are lower than those of 4 units, parts of their own
//   notch         opening in Cabinet Bottom's front edge: [half its width, how far back]     slot   how far back the lock bar's channel goes in Cabinet Top
function wl_drawer(units, z, slide, half, mouth, rail0, rail1, band, band0, win, top, thin, hid, front, rear) = [units, z, slide, half, mouth, rail0, rail1, band, band0, win, top, thin, hid, front, rear];
//   units, z      height in units (0: a one-layer drawer with its own flat sliders, -1: no sliders), height of the drawer      slide         middle of its slider above z
//   half          half the slider's height                  mouth         half the groove's width
//   rail0, rail1  the groove's two rails: upper edge of the lower one, lower edge of the upper one        (from here on: measured from the slider's middle)
//   band, band0   the slider's rib: upper and lower edge     win           [end of the front lever's window, start of the back lever's window] (y)
//   top           upper edge of the drawer's side and back
//   thin          Drawer Front: [lower, upper] edge of a recess in its front that leaves only a thin wall behind it (the fold-out pull's finger recess); undef: none
//   hid           what the slider always covers, however far the drawer is open: [on the drawer's side from .. to, on the cabinet's wall from .. to] (y; the wall's: in its groove, behind its rail), and the slider's own end of what the drawer's side always covers; undef: no slider
//   front, rear   Drawer Front and Drawer Back: the strip that the edge of the bottom covers, between the pockets of its tongues: [lower, upper edge, [[x from, to] ...]]; undef: no room
/* ---------------------------------------------------------------- */
function wl_word(n) = wl_names[search([n], wl_names)[0]][1];
function wl_w(t, s) = textmetrics(t, size = 10, font = wl_font, spacing = wl_track).advance[0] / 10 * s;
function wl_part(t, a, b) = chr([for (i = [a : 1 : b - 1]) ord(t[i])]);
function wl_two(t) = let (w = search(" ", t)[0]) [wl_part(t, 0, w), wl_part(t, w + 1, len(t))];
function wl_size(g, d) = d[0] == 2.5 || d[0] == 3.5 ? str(g[0], wl_word("x"), floor(d[0])) :       // (low drawers)
    d[0] < 4 ? wl_word("slim") : str(g[0], wl_word("x"), d[0]);                    // a drawer part: its own height
// a slider, and its groove: one name for one part. From 5 units up all sliders of one depth are the same part: "2x5". Sliders for covered drawers are other parts: "2x5 covered"
wl_same = 5;
function wl_slsize(g, d) = d[0] < 1 ? "" : d[0] < 4 && g[20] ? wl_word("slim") : str(g[0], wl_word("x"), max(4, min(d[0], wl_same)), g[15] ? str(" ", wl_word("covered")) : "");
function wl_small(d) = d[3] < 11;
function wl_like(g, d) = [for (c = g[14]) if ((c[0] > 0) == (d[0] > 0) && (c[0] < 0) == (d[0] < 0)) c];        // ordinary drawers, one-layer ones with sliders, and those without, each keep their own words' places
// ---- names behind the slider. nr: room for the number of the part's place before its name ("2-3 ", lib/where.scad), as configurator/where.js draws it
function wl_nr(s) = 1.62 * s + 1.5 + max(1.8, 0.45 * s) + max(2.4, 0.6 * s) + 0.5;
function wl_fits(w, room, s = wl_N) = s < 2.9 ? 0 : w * s + wl_nr(s) <= room ? s : wl_fits(w, room, s - 0.1);      // the largest letters with which a word of the width w (at size 1) and a number fit
function wl_hid(d) = !is_undef(d[12]);
// Drawer Left and Right: [size, one line?, room for the number], alike on both. One line where its letters are 3.5 mm or taller, else DRAWER and LEFT
function wl_side(d) = let (room = d[12][0][1] - d[12][0][0], one = wl_fits(wl_w(wl_word("drawer_side_right"), 1), room, wl_small(d) ? wl_R : wl_N), w = wl_w(wl_part(wl_word("drawer_side_right"), 0, 6), 1), most = min(wl_small(d) ? wl_R : wl_N, (d[4] - d[7] - 3.1) / 2.316), two = wl_fits(w, room, most))
    one >= 3.6 ? [one, true, wl_nr(one)] : two > 0 ? [two, false, wl_nr(two)] : [min(most, room / w), false, 0];          // (two lines stand over the drawer's own rail. In the smallest the number has to go elsewhere on this face)
// ... where its first line begins and on which base line, in the frame of wl_on (u to the reader's right): [u, v, size]
function wl_side_at(d, right) = let (Q = wl_side(d), s = Q[0], t = wl_word(right ? "drawer_side_right" : "drawer_side_left"), a = d[12][0][0], b = d[12][0][1]) [Q[1] ? (right ? b : -a) - wl_w(t, s) : right ? a + Q[2] : -a - wl_w(wl_two(t)[0], s), wl_sidez(d, s), s];
function wl_sidez(d, s) = d[4] - 1.9 - 0.956 * s;        // base line of the first line: under the groove's upper lip
// Cabinet Left and Right: in the lowest groove of a slider, two lines under the slider's own words: [drawer, size, base line of the first], or undef (2 and 3 deep the slider's own words fill the groove: there the name stays on the wall)
function wl_wallname(g) = let (K = [for (k = [0 : len(g[14]) - 1]) let (d = g[14][k]) if (d[0] > 0 && wl_hid(d) && (is_undef(wl_plain) || !wl_plain[k])) k]) len(K) == 0 || !wl_one(g, g[14][K[0]]) ? undef : let (k = K[0], d = g[14][k], room = d[12][1][1] - d[12][1][0] - 1, w = wl_w(wl_part(wl_word("cabinet_side_left"), 0, 7), 1),

    top = wl_mid(g, d) - 0.5 * (wl_small(d) ? wl_H : wl_R) - 1.5, high = top + d[4] - 1.3, most = min(wl_N, high / 2.4), a = wl_fits(w, room, most), s = a > 0 ? a : min(most, room / w)) s < 2.9 ? undef : [k, s, top - 0.956 * s - max(0, (high - 2.316 * s) / 2 - 0.4)];
// SMALL CABINETS (2 and 3 deep): words in lines, in what the slider covers. [[word, size, u, v] ...], the line the number stands before, and the room for it
// wall: the lowest groove that has room takes the slider's words and the wall's; the others the slider's. Under the wall's upper rail, over the groove's lower edge. undef: no room, as in line_words without `hid`
wl_apart = 0.4;          // between the slider's words and the wall's name, in letter sizes
function wl_nc(s) = 0.9 * s + max(2.4, 0.6 * s) + 1.2;           // room for a cabinet's number of one digit (from 10 on it goes wherever the face has room)
// both, in every way they can be broken into lines: [lines of the slider, lines of the name]
function wl_ways(right, z, own) = let (a = wl_word(right ? "right" : "left"), t = wl_two(a), n = wl_word(right ? "cabinet_side_right" : "cabinet_side_left"), m = wl_two(n)) [for (A = [[str(a, " ", z)], [a, z], [t[0], str(t[1], " ", z)], [t[0], t[1], z]], N = own ? [[n], m] : [[]]) [A, N]];
function wl_high(w, s) = let (n = len(w[0]) + len(w[1])) (0.956 + wl_pitch * (n - 1) + (len(w[1]) > 0 ? wl_apart : 0)) * s;
// does it fit at this size? The number stands before the name's first line, or else before its second
function wl_goes(w, s, W, H) = let (N = w[1], n = len(N)) wl_high(w, s) <= H && max([for (l = concat(w[0], N)) wl_w(l, s)]) <= W && (n == 0 || wl_w(N[0], s) + wl_nc(s) <= W || n == 2 && wl_w(N[1], s) + wl_nc(s) <= W);
function wl_small_wall(g, d, right, own) = !wl_hid(d) || wl_one(g, d) || d[0] <= 0 ? undef : let (q = d[12][1], W = q[1] - q[0] - 1, hi = d[6] - 1, lo = -d[4] + 1.3, H = hi - lo, z = wl_slsize(g, d), R = wl_ways(true, z, own), F = [for (t = [10 * wl_R : -1 : 28], i = [0 : len(R) - 1]) let (s = t / 10) if (wl_goes(R[i], s, W, H)) [s, i]])
    len(F) == 0 ? undef : let (s = F[0][0], w = wl_ways(right, z, own)[F[0][1]], a = len(w[0]), N = w[1], c = len(N), L = concat(w[0], N), n = len(L), first = c > 0 && wl_w(R[F[0][1]][1][0], s) + wl_nc(s) <= W, k = c == 0 ? undef : first ? a : n - 1, top = hi - min(own ? 9 : 1, (H - wl_high(w, s)) / 2) - 0.956 * s, x = function (i) c > 0 && (first ? i >= a : i == k) ? wl_nc(s) : 0,
        b = max([for (i = [0 : n - 1]) wl_w(L[i], s) + x(i)]), u0 = right ? -q[0] - 1 - b : q[0] + 1) [[for (i = [0 : n - 1]) [L[i], s, u0 + x(i), top - (i * wl_pitch + (i >= a ? wl_apart : 0)) * s]], k];
// the drawer whose groove has the wall's name, in a small cabinet
function wl_small_k(g) = let (K = [for (k = [0 : len(g[14]) - 1]) let (d = g[14][k]) if ((is_undef(wl_plain) || !wl_plain[k]) && !is_undef(wl_small_wall(g, d, true, true))) k]) len(K) == 0 ? undef : K[0];
// slider: LEFT over SLIDER 3x5, beside the word "front", under it, or (2 deep, drawers of 4 units) without it
function wl_small_sl(g, d, right) = !wl_hid(d) || wl_one(g, d) ? undef : let (t = wl_two(wl_word(right ? "slider_right" : "slider_left")), r = wl_two(wl_word("slider_right")), b = str(t[1], " ", wl_slsize(g, d)), e = d[12][2], lo = d[7] + 1.2, H = d[3] - 1.9 - lo, x1 = wl_front + wl_w(wl_word("front"), wl_H) + 4,
    fit = function (x, n) min(wl_R, H / (0.956 + wl_pitch * (n - 1)), (e - x) / wl_w(b, 1)), s1 = fit(x1, 2), s2 = fit(wl_front, 3), s3 = fit(wl_front, 2), mode = s1 >= 3.2 ? 1 : s2 >= 2.9 ? 2 : 3, s = mode == 1 ? s1 : mode == 2 ? s2 : s3)
    s < 2.9 ? undef : let (x = mode == 1 ? x1 : wl_front, n = mode == 2 ? 3 : 2, h = (0.956 + wl_pitch * (n - 1)) * s, top = lo + (H + h) / 2 - 0.956 * s, w = max(wl_w(b, s), wl_w(t[0], s) + wl_nr(s)), u0 = right ? -x - w : x, v = top - (n - 2) * wl_pitch * s, f = right ? -wl_front - wl_w(wl_word("front"), wl_H) : wl_front)
    [concat([[t[0], s, u0 + wl_nr(s), v], [b, s, u0, v - wl_pitch * s]], mode == 3 ? [] : [[wl_word("front"), wl_H, f, mode == 1 ? top - wl_pitch * s / 2 : top]]), 0];
module wl_put(P) for (l = P[0]) wl_t(l[0], l[1], l[2], l[3]);
function wl_note(P) = let (l = P[0][P[1]]) [l[2], l[3], l[1]];
// a slider: [u, base line, size] of its name; under it its own size. Behind the word "front", and before the end of what the drawer's side covers when it is open; undef: no room, two lines further back (wl_slider)
function wl_sl_at(g, d, right) = !wl_hid(d) ? undef : let (x = wl_front + wl_w(wl_word("front"), wl_H) + 4, t = wl_word(right ? "slider_right" : "slider_left"), s = wl_fits(wl_w(wl_word("slider_right"), 1), d[12][2] - x, wl_small(d) ? wl_R : wl_N), h = wl_sl_h(d, s)) s < 3.4 ? undef :
    [right ? -x - wl_w(t, s) : x + wl_nr(s), (d[7] + d[3] - 0.7) / 2 + h / 2 - 0.956 * s, s];
function wl_sl_h(d, s) = 0.956 * (s + (wl_small(d) ? wl_H : wl_S)) + (wl_small(d) ? 1.3 : 1.9);
function wl_wall_u(g, W, right) = let (q = g[14][W[0]][12][1], s = W[1], w = wl_w(wl_part(wl_word("cabinet_side_left"), 0, 7), s), x = q[0] + 1) right ? -x - w : q[1] - x >= w + wl_nr(s) ? x + wl_nr(s) : x;
// Drawer Front and Back: [size, base line, [the strip's gaps for the number, DRAWER, FRONT or BACK]] as x in reading order, or undef
function wl_strip(q, last, flip) = is_undef(q) ? undef : let (s0 = min(3.6, (q[1] - q[0]) / 0.956), G = flip ? [for (i = [len(q[2]) - 1 : -1 : 0]) q[2][i]] : q[2], n = len(G), w1 = wl_w("DRAWER", 1), w2 = wl_w(last, 1), fit = function (i, s) G[i][1] - G[i][0] >= w1 * s && G[i + 1][1] - G[i + 1][0] >= w2 * s && G[i - 1][1] - G[i - 1][0] >= wl_nr(s) - max(2.4, 0.6 * s) - 0.5,
    C = n < 3 ? [] : [for (s = [s0 : -0.1 : 2.9], i = [floor(n / 2), floor(n / 2) - 1, 1]) if (i >= 1 && i < n - 1 && fit(i, s)) [s, i]]) len(C) == 0 ? undef : [C[0][0], (q[0] + q[1]) / 2 - 0.478 * C[0][0], [for (j = [-1 : 1]) G[C[0][1] + j]]];
function wl_strip_u(P, i, f) = (f ? -1 : 1) * (P[2][i][0] + P[2][i][1]) / 2;          // the middle of a gap, as one reads it
function wl_strip_of(g, d, f) = wl_strip(f ? d[13] : d[14], str(wl_two(wl_word(f ? "drawer_face" : "drawer_back"))[1], wl_mixed(g) ? str("  ", wl_size(g, d)) : ""), f);
function wl_mixed(g) = let (H = [for (d = g[14]) if (d[0] > 0) d[0]]) len([for (h = H) if (h != H[0]) 1]) > 0;
// room for name and size in one line in front of the back lever's window? One answer for all drawers of a kind, so all their words keep one margin
function wl_one(g, d) = min([for (c = wl_like(g, d)) c[9][1] - 3 - (wl_margin + wl_no + wl_w(wl_word("slider_right"), wl_small(c) ? wl_R : wl_N) + wl_gap + wl_w(wl_slsize(g, c), wl_S))]) > 0;
function wl_m2(g, d) = max([for (c = wl_like(g, d)) c[9][0]]) + wl_clear;
// one height for the words on slider, groove and drawer side: in one line the tail of a g stays 0.8 clear of the groove's lower rail; two lines sit in the middle between the rails
function wl_mid(g, d) = wl_one(g, d) ? d[5] + 0.87 + 0.7 * (wl_small(d) ? wl_H : wl_R) : (d[5] + d[6]) / 2;
// flat words: al = left, right, center; v = base line
module wl_t(t, s, u, v, al = "left") let (n = is_undef($wl_fn) ? 32 : $wl_fn) translate([u, v]) wl_fat(max(0, (wl_bold - 0.155 * s) / 2)) text(t, size = s, font = wl_font, spacing = wl_track, halign = al, $fn = n);      // ($wl_fn: coarser, 3D view only)
module wl_fat(r) if (is_undef($wl_fn)) offset(r) children(); else if (r > 0.02) offset(delta = r) children(); else children();
module wl_lines(L, s, u, vc, al = "left") let (h = (0.956 + wl_pitch * (len(L) - 1)) * s) for (i = [0 : len(L) - 1]) wl_t(L[i], s, u, vc + h / 2 - 0.956 * s - i * wl_pitch * s, al);
module wl_box(u0, v0, u1, v1) if (abs(u1 - u0) > 0.1 && v1 > v0) translate([min(u0, u1), v0]) square([abs(u1 - u0), v1 - v0]);
// the front line ends before the tongues of the cabinet's joints: those that say PRESS (lib/joints_solid.scad), and with the lock those that hold its frame
function wl_ends(g, y, bottom) = y > 5 ? (!is_undef(sc_y) && sc_long(bottom ? -1 : 1) ? 25 : 21) : g[13] && bottom ? 6 : 2;
// a word that sits in the middle of the front line, seen with the front toward the reader
module wl_frontline(a, b, y) let (w = wl_w(wl_word("front"), wl_H) / 2 + 2.5, c = (a + b) / 2) {
    if (b - a > 2 * w - 4) wl_t(wl_word("front"), wl_H, c, y - 0.35 * wl_H, "center");
    if (c - w - a > 3) { wl_box(a, y - 0.4, c - w, y + 0.4); wl_box(c + w, y - 0.4, b, y + 0.4); }
}
// a face of the part: o = origin, u = to the reader's right, v = up, w = out of the part
module wl_on(o, u, v, w, deep, colour) multmatrix([for (i = [0 : 2]) [u[i], v[i], w[i], o[i]]]) translate([0, 0, is_undef($wl_hover) ? -deep : 0.01]) linear_extrude(is_undef($wl_hover) ? deep + (colour == "one" ? 1 : 0) : 0.02) children();      // ($wl_hover, 3D view only: just over the face)
module wl_edge(w) wl_t(wl_word(w), wl_H, 0, 1.55, "center");          // on the 6 mm strip under the floor's edge
// left parts as they are; right parts: the layout mirrored, the letters not
function wl_al(m) = m > 0 ? "left" : "right";

// the base line of the name in Drawer Front (f) and Drawer Back: low, behind the bins, and clear of the recess in the front: under it where there is room, over it if not
function wl_low(d, f) = let (v0 = min(14, (10.5 + d[10]) / 2 - 2.2), h = f ? d[11] : undef) h == undef || v0 > h[1] + 1.2 || v0 + 0.97 * wl_N < h[0] - 1.2 ? v0 : h[0] - 1.5 - 0.97 * wl_N > 10.5 ? h[0] - 1.5 - 0.97 * wl_N : h[1] + 1.5;
module line_words(part, g, k = 0, deep = undef, colour = "second") {
    gw = g[1]; gd = g[2]; D = g[14]; d = D[k]; right = part == "slider_right" || part == "drawer_side_right" || part == "cabinet_side_right"; m = right ? -1 : 1; al = wl_al(m); n = len(D);
    q = !is_undef(deep) ? deep : colour == "one" && part != "slider_left" && part != "slider_right" ? 0.6 : 0.4; X = [1, 0, 0]; Y = [0, 1, 0]; Z = [0, 0, 1];
    name = wl_word(part); mix = wl_mixed(g);
    if (part == "slider_left" || part == "slider_right") wl_on([m * 2.8, 0, 0], m * Y, Z, m * X, q, colour) {
        wl_box(m * wl_slline[0], d[7] + 1.3, m * wl_slline[1], d[3] - 2.2);
        SP = wl_small_sl(g, d, right); if (!is_undef(SP)) wl_put(SP); else {
        wl_t(wl_word("front"), wl_H, m * wl_front, wl_mid(g, d) - 0.48 * wl_H, al);
        let (A = wl_sl_at(g, d, right)) if (is_undef(A)) wl_slider(name, wl_small(d) ? wl_R : wl_N, g, d, m, 0); else { wl_t(name, A[2], A[0], A[1]); wl_t(wl_slsize(g, d), wl_small(d) ? wl_H : wl_S, A[0], A[1] + 0.956 * A[2] - wl_sl_h(d, A[2])); } }
    }
    else if (part == "cabinet_side_left" || part == "cabinet_side_right") {
        a = right ? gw : 0; e = concat([g[3]], [for (c = D) each [c[1] + c[2] - c[4] - 1, c[1] + c[2] + c[4] + 1]], [g[4]]);       // the lands between the grooves
        low = [for (j = [0 : n - 1]) !is_undef(wl_low) && wl_low[j]]; any = search([true], low)[0] != [];
        L = [for (i = [0 : n]) [e[2 * i], i < n && low[i] ? D[i][1] + side_z0 - 0.6 : e[2 * i + 1]]];         // (the simple drawers' groove runs along the land's upper part)
        for (j = [0 : n - 1]) let (c = D[j]) if (c[0] >= 0 && (is_undef(wl_plain) || !wl_plain[j])) wl_on([a + m * g[7], 0, c[1] + c[2]], m * Y, Z, m * X, q, colour) {          // in each groove: the name and size of the slider that goes there
            if (!g[13]) wl_box(m * wl_line[0], -c[4] + 1, m * wl_line[1], c[4] - 1);               // (with a lock its frame's slot runs here)
            let (S = wl_small_wall(g, c, right, j == wl_small_k(g))) if (!is_undef(S)) wl_put(S); else wl_slider(wl_word(right ? "right" : "left"), wl_small(c) ? wl_H : wl_R, g, c, m, 1);
        }
        W = wl_wallname(g); hid = !is_undef(W) || !is_undef(wl_small_k(g));
        if (!is_undef(W)) let (c = D[W[0]], t = wl_two(name), s = W[1]) wl_on([a + m * g[7], 0, c[1] + c[2]], m * Y, Z, m * X, q, colour)        // in the lowest groove, under the words of its slider: the slider covers it, drawers open or not
            for (i = [0, 1]) wl_t(t[i], s, wl_wall_u(g, W, right), W[2] - i * wl_pitch * s);
        if (!ol_wall_named()) wl_on([a + m * g[6], 0, 0], m * Y, Z, m * X, q, colour) {
            two = !any && !wl_one(g, D[0]); y = m * (two ? wl_m2(g, D[0]) : wl_margin); i = n > 1 || low[0] ? 1 : 0; mid = function (j) j < n ? (L[j][0] + L[j][1]) / 2 : min((L[n][0] + L[n][1]) / 2, L[n][0] + 0.2 + 0.478 * wl_N); c = i > 0 ? mid(i) : max((L[0][0] + L[0][1]) / 2, L[0][1] - 0.2 - 0.478 * wl_N);        // the name: between the two lowest grooves; over the highest or under the only one: right beside it, clear of the hooks along the wall's edge
            f = wl_word("frame"); tw = two && n > 1;
            if (n > 1 && !hid && !(g[19] && any && !g[13])) for (j = [1 : n - 1]) let (z1 = g[13] ? D[j][1] - 3.5 : L[j][1]) if (z1 - L[j][0] > 8) wl_box(m * wl_line[0], L[j][0] + 1.2, m * wl_line[1], z1 - 1.2);
            if (hid) { if (g[13]) let (j = n > 2 ? 2 : i == 1 ? 0 : 1) wl_t(f, wl_R, y, (j > 0 && j < n ? D[j][1] + 3.3 : (L[j][0] + L[j][1]) / 2) - 0.48 * wl_R, al); }
            else if (g[19] && any && !g[13]) wl_t(name, wl_Np, m * wl_marginp, c - 0.478 * wl_Np, al);          // (beside the drawer: what stays in the cabinet of an open one covers it)
            else if (any) { over = wl_margin + wl_w(name, wl_N) + 5 + wl_w(f, wl_R) > gd - 2 && i < n; wl_t(name, wl_N, y, c - 0.478 * wl_N, al);      // (2 deep there is no room for both in one line)
                if (g[13]) wl_t(f, wl_R, over ? y : y + m * (wl_w(name, wl_N) + 5), (over ? mid(i + 1) : c) - 0.478 * wl_N, al); }
            else if (g[13] && n < 3 && !two && n > 1) { wl_t(name, wl_N, y, c + 1.6, al); wl_t(f, wl_R, y, c - 1.6 - 0.956 * wl_R, al); }
            else {
                wl_lines(tw ? wl_two(name) : [name], wl_N, tw || !two ? y : m * wl_margin, c, al);
                if (g[13]) let (j = n > 2 ? 2 : i == 1 ? 0 : 1) wl_t(f, wl_R, y, (j > 0 && j < n ? D[j][1] + 3.3 : (L[j][0] + L[j][1]) / 2) - 0.48 * wl_R, al);
            }
        }
    }
    else if ((part == "drawer_side_left" || part == "drawer_side_right") && wl_hid(d)) let (Q = wl_side(d), s = Q[0], one = Q[1], v = wl_sidez(d, s), a = d[12][0][0], b = d[12][0][1], zs = mix ? wl_size(g, d) : "", ss = min(s, wl_small(d) ? wl_H : wl_S), two = wl_two(name))
        wl_on([right ? gw - g[8] : g[8], 0, d[2]], -m * Y, Z, -m * X, q, colour) {          // outside, in the groove, so far back that the slider covers it also when the drawer is all the way open. One reads it when the drawer is taken out
            A = wl_side_at(d, right); wl_t(one ? name : two[0], s, A[0], A[1]);          // (before it is room for its number)
            if (!one) wl_t(mix ? str(two[1], " ", zs) : two[1], s, A[0], A[1] - wl_pitch * s);
            else if (mix) wl_t(zs, ss, right ? b : -b, v - 0.956 * ss - 1.4, right ? "right" : "left");        // (under it, at the rear end)
        }
    else if (part == "drawer_side_left" || part == "drawer_side_right") let (s = wl_small(d) ? wl_R : wl_N, z = wl_mid(g, d), one = wl_one(g, d))
        wl_on([right ? gw - g[8] : g[8], 0, d[2]], -m * Y, Z, -m * X, q, colour) {          // outside, in the groove, where the slider covers it even while the drawer is open
            u = -m * wl_m2(g, d); af = wl_al(-m); zs = mix ? wl_size(g, d) : ""; ss = wl_small(d) ? wl_H : wl_S;          // seen from outside the front is on the other hand: the words still start at the front
            wl_lines(one ? [name] : wl_two(name), s, one ? wl_nameu(name, s, zs, ss, -m, wl_no) : u, z, af);
            if (mix) if (one) wl_t(zs, ss, m < 0 ? wl_margin + wl_no + wl_w(name, s) + wl_gap : -wl_margin, z - 0.48 * s, af);
                else wl_t(wl_size(g, d), wl_small(d) ? wl_H : wl_S, u, wl_sizebase(d), af);
        }
    else if (part == "drawer_face" || part == "drawer_back") let (f = part == "drawer_face", wide = gw > 50, s = wl_size(g, d), w = wl_w(name, wl_N), ws = wl_w(s, wl_S))
      let (P = wl_strip_of(g, d, f)) if (!is_undef(P)) wl_on([0, f ? 0 : gd, 0], f ? -X : X, Z, f ? Y : -Y, q, colour) {      // on the strip that the edge of the bottom covers, between its tongues: number, DRAWER, FRONT
            t = wl_two(name); wl_t(t[0], P[0], wl_strip_u(P, 1, f), P[1], "center"); wl_t(str(t[1], mix ? str("  ", s) : ""), P[0], wl_strip_u(P, 2, f), P[1], "center"); }
      else
        wl_on([gw / 2, f ? 0 : gd, 0], f ? -X : X, Z, f ? Y : -Y, q, colour)                     // inside, low, behind the bins: both on the same base line. (The back's windows have to start above z = 21, see for_this_model.scad)
            if (wide && !f && w + (mix ? wl_gap + ws : 0) > gw - 2 * g[16] - 1.6) let (w2 = max([for (l = wl_two(name)) wl_w(l, wl_N)]), a = mix ? -(wl_gap + ws) / 2 : 0) {       // a narrow back: two lines, between the pockets of the blocks and the window
                wl_lines(wl_two(name), wl_N, a, 14.8, "center");
                if (mix) wl_t(s, wl_S, a + w2 / 2 + wl_gap, 14.8 - 0.478 * wl_S);
            }
            else if (wide) let (v = wl_low(d, f)) {
                wl_t(name, wl_N, mix ? -(wl_gap + ws) / 2 : 0, v, "center");
                if (mix) wl_t(s, wl_S, (w + wl_gap) / 2, v, "center");
            }
            else if (!f) let (low = d[10] < 36, h = low ? wl_R : wl_N, two = wl_two(name))      // 1 wide: between the slots of the lower and the upper hooks, the size on the second line
                wl_lines([two[0], mix ? str(two[1], " ", s) : two[1]], h, 0, (low ? 16.6 : 18.6) + 0.5 * (0.956 + wl_pitch) * h, "center");
            else let (c = min(21, (9.5 + d[10]) / 2)) { wl_lines(wl_two(name), wl_N, 0, c + (mix ? 2.5 : 0), "center"); if (mix) wl_t(s, wl_S, 0, c - 8.5, "center"); }
    else if (part == "drawer_floor") let (r = floor(g[0] / 2) * gd / g[0], fit = gw > 50)          // underside, on the solid rib between the pockets
        union() {
            wl_on([gw / 2, r, g[9]], -X, Y, -Z, q, colour) wl_t(fit ? name : wl_two(name)[1], wl_R, 0, -0.48 * wl_R, "center");
            // the four sides, each word along its own edge, its feet outward: turn an edge toward you and read which panel goes on. In the middle of a cell, clear of the hooks' slits.
            // Front and back centred: in the middle cell, or in the two cells beside the middle hooks. Left and right in the foremost cell. (1 wide: the hooks take the front and back edge, no word there)
            c = gw / round(gw / 42); n = round(gw / 42); M = n < 2 ? [] : n % 2 == 1 ? [gw / 2] : [gw / 2 - c / 2, gw / 2 + c / 2]; yc = gd / g[0] / 2;
            for (x = M) { wl_on([x, 0, g[9]], -X, Y, -Z, q, colour) wl_edge("edge_front"); wl_on([x, gd, g[9]], X, -Y, -Z, q, colour) wl_edge("edge_back"); }
            wl_on([0, yc, g[9]], Y, X, -Z, q, colour) wl_edge("edge_left"); wl_on([gw, yc, g[9]], -Y, -X, -Z, q, colour) wl_edge("edge_right");
        }
    else if (part == "cabinet_bottom" || part == "cabinet_top") let (b = part == "cabinet_bottom", s = gw > 50 ? (b && g[11][0] > 0 ? wl_R : wl_N) : wl_H, slot = b ? 0 : g[12], nt = slot > 20 ? [0, 0] : slot > 0 ? [max(g[11][0], wl_w(wl_word("bar"), wl_R) / 2 + 5), 0] : b ? g[11] : [0, 0],
            y = slot > 0 ? slot + 4.2 : 1.2, lo = slot > 0 ? y + 5.5 : nt[0] > 0 ? nt[1] : y + 1.8, hi = slot > 20 ? lo + 6 : slot > 0 ? lo + 8.4 : g[10])
        wl_on([gw / 2, 0, b ? g[3] : g[4]], b ? X : -X, Y, b ? Z : -Z, q, colour) {
            if (b && wl_under(g)) {}          // (name and line are underneath)
            else if (nt[0] > 0) for (i = [-1, 1]) let (a = i * (nt[0] + 2), e = i * (gw / 2 - wl_ends(g, y, b))) wl_frontline(min(a, e), max(a, e), y);          // the notch, or the lock bar's name, takes the middle
            else let (e = gw / 2 - wl_ends(g, y, b)) wl_frontline(-e, e, y);
            if (slot > 0 && slot < 20) wl_t(wl_word("bar"), wl_R, 0, y - 0.35 * wl_R, "center");
            if (!b || !wl_under(g)) wl_t(name, s, 0, (lo + hi) / 2 - 0.48 * s - (b ? g[17] : 0), "center");
        }
        if (part == "cabinet_bottom" && wl_under(g)) let (U = g[18]) wl_on([gw / 2, 0, U[0]], -X, Y, -Z, q, colour) { wl_frontline(-U[3], U[3], U[1]); wl_t(name, wl_under_s(g), 0, U[2], "center"); }        // (as on Cabinet Top)
    else if (part == "cabinet_back") let (s = gw > 50 ? wl_N : wl_H) wl_on([gw / 2, g[5], g[4] - 3.9], X, Z, -Y, q, colour) wl_t(name, s, 0, -0.48 * s, "center");
    else if (part == "lock_bar" || part == "lock_frame" || part == "lock_cover") wl_on([0, 0, 0], X, Y, Z, q, colour) if (k == 2) wl_lines(wl_two(name), wl_H, 0, 0, "center"); else wl_t(name, wl_H, 0, -0.48 * wl_H, "center");      // (k = 2: in two lines)
}
function wl_sizebase(d) = (-d[3] + 0.8 + d[8]) / 2 - 0.478 * (wl_small(d) ? wl_H : wl_S);                // lower band of the slider: between its edge (0.8 chamfer) and its rib
// Cabinet Bottom: has its underside room for the name (g[18])? And how large is it there: with its number it stands between the front feet
function wl_under(g) = !is_undef(g[18]) && wl_under_s(g) >= 2.9;
function wl_under_s(g) = min(wl_N, (g[18][3] - 2.5) / (wl_w(wl_word("cabinet_bottom"), 1) / 2 + 1.4));
// where a name is in one line with its size: it begins (m = 1) or ends (m = -1) here. As one reads it: number, name, size, and all of it as near to the front edge as it goes
function wl_nameu(t, s, size, ss, m, no) = m > 0 ? wl_margin + no : -(wl_margin + (size == "" ? 0 : wl_w(size, ss) + wl_gap));
// name and size of a slider, on the slider and in its groove: the same margin, the same heights
module wl_slider(t, s, g, d, m, groove) let (one = wl_one(g, d), z = wl_mid(g, d), al = wl_al(m), ss = wl_small(d) ? wl_H : wl_S) {
    no = groove ? 0 : wl_no; zs = wl_slsize(g, d);
    wl_lines(one ? [t] : wl_two(t), s, one ? wl_nameu(t, s, zs, ss, m, no) : m * wl_m2(g, d), z, al);
    if (one) wl_t(zs, ss, m > 0 ? wl_margin + no + wl_w(t, s) + wl_gap : -wl_margin, z - 0.478 * s, al); else wl_t(wl_slsize(g, d), ss, m * wl_m2(g, d), wl_sizebase(d), al);
}
