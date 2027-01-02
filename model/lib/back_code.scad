// THE OUTSIDE OF THE CABINET'S BACK: a QR code, the project's name and its address. Scan it to open the design again: for a spare part, or a cabinet that matches.
// The back prints with this side up, so all of it lies in the last layers: flush, in the second color (joint_marks = "color"), or cut into the plastic.
// A phone reads a code cut into one color only by the shadow in its holes: 0.6 mm never works, 3.6 mm does in the light of a room, not with the phone's own lamp.
// The configurator gives the code of the exact design (back_code_rows). Without it the code opens the project's page.
// The place of everything follows from the size of the back alone, never from the code, so that the back need not be built again when the code changes.

/* [Outside of the back] */
// On the outside of the cabinet's back: a QR code that opens the project's page, with name and address; or only those. In the second color, or engraved: as joint_marks
back_code = "code"; // [link:Name and address, code:QR code and address]
// The QR code needs dark dots on a light ground. Is the second color lighter or darker than the cabinet?
back_code_ink = "light"; // [light:Lighter than the cabinet, dark:Darker than the cabinet]

/* [Hidden] */
back_code_rows = [];             // the code's rows, "1" is dark: [error correction level M, level L]
back_code_size = 60;             // the code with its light border, at most. More for very long addresses
bc_name = "GridfiniDrawer"; bc_url = ["lukevalenty.github.io", "/gridfinidrawer"];
// "https://lukevalenty.github.io/gridfinidrawer/", made by configurator/qr.js: level M and L
bc_home = [["111111100001000000111001001111111", "100000100010100110101010101000001", "101110101100101010011111001011101", "101110101011000000100100101011101", "101110101010111111001101101011101", "100000101110011000110100101000001", "111111101010101010101010101111111", "000000001110101010011111100000000", "101111100110111001010010001111100", "101110010111010011011001001101101", "000000101111111111000010010010110", "101000000000110101111000000011110", "010100100111101010011110010111001", "100001011001110100100001011001111", "010111100010100110001110011000110", "100011010000111100100100011111100", "011011101111001101000010110110001", "100110010011111010110101001101101", "101111100100110100101100000110110", "100101011100001010000111101111101", "001000111100001000110101110111000", "111101000100011111001111001001101", "101001111011010000110110011110010", "100111001010000010111111000011110", "101100110100111001011010111110011", "000000001010101001011000100010111", "111111100110001101000011101010110", "100000101011010001101001100011111", "101110101000100110001110111111010", "101110101101011100100001110010001", "101110101011000110001011111101100", "100000100000000100000101000011100", "111111101000001101001011110100010"],
    ["11111110010001001001101111111", "10000010110111111000101000001", "10111010011100010010001011101", "10111010110101100101001011101", "10111010001011001111101011101", "10000010101000010010101000001", "11111110101010101010101111111", "00000000000010101011100000000", "11111011111011110100010101010", "11100100010000001001101110001", "00110010010110110000000110000", "00010100111100011001111111010", "00011110010101110101000001100", "00000000011010101011011110001", "11110011011001011110110101100", "11001000111010010010000000010", "00000110101011100111100001100", "10111000101000001111111110101", "10101111111110010100001110100", "10110100100100100010110110010", "10011110110111111100111110111", "00000000101010101111100011111", "11111110111001111011101011100", "10000010010100101001100010000", "10111010100111110100111110101", "10111010110110001110100101111", "10111010110010111101111111110", "10000010110110101000100011010", "11111110111001100111000100100"]];
bc_plain = false;                // only for checks: the back without all this
bc_ok = 1.2; bc_min = 0.9;       // a dot: this is good; the least, two lines of 0.42
bc_deep = 3.6; bc_flat = 0.6;    // how deep the code is cut in one color; words, and everything in the second color
bc_line = 3.2; bc_small = 2.8; bc_gap = 4;       // letters of the address; air between code and words
// The address stands on every back: it is how this project is credited (ATTRIBUTION.md). Where there is no room for the name, the code or both, the address is what stays.
function bc_on() = !bc_plain;
function bc_y() = back_y0 + panel_t;
// the free part of the outside: inside the walls, top and bottom, clear of the openings behind thin drawers. [x0, x1, z0, z1]
// (openings that begin higher than the code and its words reach, bc_high, are not in the way)
bc_high = 95;
function bc_by_openings() = len([for (k = [0 : num_drawers - 1]) if (du_ol(k) && drawer_z(k) - cab_z0 < bc_high) k]) > 0;
// (a back thinner than 7.4: the pockets for the bottom's tabs, 6.2 deep and up to 6.3 high, would end less than 0.6 behind the letters. So everything stands over them: lib/joints_solid.scad: bk_slot)
bc_lift = panel_t < 7.4 - 1e-6 ? 5 : 0;
function bc_box() = [bc_by_openings() ? ol_pegx() + ol_pegw / 2 + 3 : cab_x0 + wt + 1.5, cab_x1 - wt - 1.5, cab_z0 + 1.5 + bc_lift, cab_z1 - 1.5];
function bc_w() = bc_box()[1] - bc_box()[0];
function bc_h() = bc_box()[3] - bc_box()[2];
// words: [size of the name, lines of the address, their width, their height]
function bc_words(s, url, l = bc_line) = let (w = max(s > 0 ? wl_w(bc_name, s) : 0, url ? max([for (t = bc_url) wl_w(t, l)]) : 0)) [s, url, w, 0.97 * s + (url ? (s > 0 ? 2.6 : 0) + 3 * l - 0.8 : 0), l];          // (s = 0: no name)
function bc_under(T) = max(4, min(6.2, T / wl_w(bc_name, 1)));                  // the name as wide as the code
// layouts: [kind, side of the code, words, whole width, whole height]. 0: words under the code, 1: beside it, 2: the address beside it, upright, 4: no code, 5: no code, upright, 6: nothing (no back is that small)
function bc_lay_of(k) = let (w = bc_w(), h = bc_h(), T = back_code_size)
    k == 0 ? let (q0 = bc_words(bc_under(T), true), t = min(T, w, h - bc_gap - q0[3]), q = bc_words(bc_under(max(t, 1)), true)) [0, q[2] <= w ? t : 0, q, max(t, q[2]), t + bc_gap + q[3]]
    : k == 1 || k == 5 ? let (q = bc_words(0, true, k == 1 ? bc_line : bc_small), t = min(T, w, h - bc_gap - q[3])) [0, q[2] <= w ? t : 0, q, max(t, q[2]), t + bc_gap + q[3]]
    : k == 2 || k == 4 ? let (q = bc_words(k == 2 ? 5 : 0, true), t = min(T, h, w - bc_gap - q[2])) [1, t, q, t + bc_gap + q[2], t]
    : let (q = bc_words(0, true, k == 3 ? bc_line : bc_small), t = min(T, h, w - 3 - q[3])) [2, q[2] <= h ? t : 0, q, t + 3 + q[3], max(t, q[2])];
function bc_text_of() = let (w = bc_w(), h = bc_h(), a = [for (s = [6.2, 5, 4, 0], up = [false, true]) let (q = bc_words(s, true), W = up ? q[3] : q[2], H = up ? q[2] : q[3]) if (W <= w && H <= h) [up ? 5 : 4, 0, q, W, H]]) len(a) > 0 ? a[0] : [6, 0, [0, false, 0, 0], 0, 0];
bc_Lc = let (A = [for (k = [0 : 6]) bc_lay_of(k)], a = [for (t = [0.75 * back_code_size, 38, 29 * bc_min + 6], l = A) if (l[1] >= t) l]) len(a) > 0 ? a[0] : [6, 0, [0, false, 0, 0], 0, 0];
// the middle of it all: in the back's lower right corner, seen from behind (that is at low x), bc_edge from both edges where there is room for that.
// Openings behind thin drawers are on that side too: then it stands beside them
bc_edge = 5;
function bc_cx_of(L) = let (b = bc_box()) b[0] + L[3] / 2 + max(0, min(bc_edge, (bc_w() - L[3]) / 2));
function bc_cz_of(L) = let (b = bc_box()) b[2] + L[4] / 2 + max(0, min(bc_edge - bc_lift, (bc_h() - L[4]) / 2));
// ---- which code: the exact one while its dots are big enough, else the project's
bc_deepest = min(bc_deep, panel_t - 3);
// (cut deep it has to stay clear of the pockets round the edge: they end 4.5 inside the walls and the top, and 6.3 over the bottom)
function bc_room(L) = jm_ink ? 1e3 : let (c = bc_code_at(L)) 2 * min(c[0] - cab_x0 - wt, cab_x1 - wt - c[0], cab_z1 - c[1], c[1] - cab_z0 - 1.8) - 11;
function bc_dot(R, L = bc_L) = let (n = len(R), t = L[1], a = t / (n + 8)) min(bc_room(L) / n, a >= 1.68 ? 1.68 : a >= 1.26 ? 1.26 : a >= 1.1 ? a : max(a, t / (n + 6)));      // (whole lines of 0.42, else a single dot keeps a hole in its middle; small backs: 3 dots of border instead of 4)
function bc_fits(R, least, L = bc_L) = L[1] > 0 && len(R) > 0 && bc_dot(R, L) >= least;
bc_L = !bc_on() ? [6, 0, [0, false, 0, 0], 0, 0] : back_code == "code" && bc_fits(bc_home[1], bc_min, bc_Lc) ? bc_Lc : bc_text_of();
bc_cx = bc_cx_of(bc_L); bc_cz = bc_cz_of(bc_L);
bc_pick = bc_L[1] <= 0 ? [] : let (E = back_code_rows, H = bc_home, a = [for (c = [if (len(E) > 0) [E[0], bc_ok], if (len(E) > 1) [E[1], bc_min], if (len(E) > 0) [E[0], bc_min], [H[0], bc_ok], [H[1], bc_min]]) if (bc_fits(c[0], c[1])) c[0]]) len(a) > 0 ? a[0] : [];
bc_exact = len(bc_pick) > 0 && len(back_code_rows) > 0 && (bc_pick == back_code_rows[0] || bc_pick == back_code_rows[1]);
if (bc_on()) echo(str("BACK_CODE ", bc_L[1] > 0 && len(bc_pick) > 0 ? bc_exact ? "design" : "project" : "none", " ", bc_L[0] == 6 ? "bare" : bc_L[2][1] ? "address" : "name", " ", len(bc_pick), " ", len(bc_pick) > 0 ? bc_dot(bc_pick) : 0));
// ---- drawn as seen from behind: u to the reader's right, v up, 0,0 = bc_cx, bc_cz
// what of the back's width, [x0, x1], code and words need in the band under its upper edge that begins at z: the hollows for the thumbs keep clear of it (bk_hollows, lib/joints_solid.scad)
function bc_blocks(z) = !bc_on() || bc_L[0] == 6 ? [] : let (k = bc_L[0], W = bc_L[3], t = bc_L[1], q = bc_L[2], c = bc_code_at(bc_L)) k == 4 || k == 5 || k == 2 ? (bc_cz + bc_L[4] / 2 > z ? [[bc_cx - W / 2, bc_cx + W / 2]] : [])
    : concat(c[1] + t / 2 > z ? [[c[0] - t / 2, c[0] + t / 2]] : [], k == 1 && bc_cz + q[3] / 2 > z ? [[bc_cx - W / 2, bc_cx - W / 2 + q[2]]] : []);
function bc_code_uv(L = bc_L) = let (k = L[0], W = L[3], H = L[4], t = L[1]) k == 0 ? [0, H / 2 - t / 2] : k == 1 || k == 2 ? [-W / 2 + t / 2, 0] : [0, 0];
function bc_code_at(L) = [bc_cx_of(L) - bc_code_uv(L)[0], bc_cz_of(L) + bc_code_uv(L)[1]];
module bc_face(deep, colour) let ($wl_hover = undef) wl_on([bc_cx, bc_y(), bc_cz], neg(X), Z, Y, deep, colour) children();
module bc_words_2d() let (k = bc_L[0], W = bc_L[3], H = bc_L[4], t = bc_L[1], q = bc_L[2], s = q[0]) if (k != 3 && k != 6) {
    if (k == 2) translate([W / 2 - q[3] / 2, 0]) rotate(90) bc_lines(q, 0, H = q[3], al = "center");
    else if (k == 5) rotate(90) bc_lines(q, 0, H = q[3], al = "center");
    else if (k == 1) bc_lines(q, -W / 2 + t + bc_gap, H = q[3], al = "left");
    else translate([0, k == 0 ? -H / 2 + q[3] / 2 : 0]) bc_lines(q, 0, H = q[3], al = "center");
}
module bc_lines(q, u, H, al) { l = q[4]; if (q[0] > 0) wl_t(bc_name, q[0], u, H / 2 - 0.97 * q[0], al); if (q[1]) for (i = [0, 1]) wl_t(bc_url[i], l, u, H / 2 - 0.97 * q[0] - (q[0] > 0 ? 2.6 : 0) - (i * 1.5 + 0.97) * l, al); }
// the dots, a run of them at a time. grow: dots that touch at a corner only grow together (or apart, below 0), so that the body stays sound
module bc_dots(R, d, grow) let (n = len(R)) offset(delta = grow) translate([-n * d / 2, n * d / 2]) for (y = [0 : n - 1]) let (r = R[y]) for (x = [0 : n - 1])
    if (r[x] == "1" && (x == 0 || r[x - 1] != "1")) let (e = [for (i = [x : n - 1]) if (r[i] != "1") i], z = len(e) > 0 ? min(e) : n) translate([x * d, -(y + 1) * d]) square([(z - x) * d, d]);
module bc_tile(t) offset(r = 2.4) square(t - 4.8, center = true);
module bc_code_2d() if (len(bc_pick) > 0) let (R = bc_pick, d = bc_dot(R), t = bc_L[1]) translate(bc_code_uv())
    if (!jm_ink) bc_dots(R, d, -0.03); else if (back_code_ink == "dark") bc_dots(R, d, 0.02); else difference() { bc_tile(t); bc_dots(R, d, 0.02); }
// ---- for the model
// What stays solid behind it, and the windows of the back drawn to suit: the corner is solid up to bc_pad past code and words. One brace runs from the opposite corner
// exactly into the solid corner's own corner; the other one, across it, only where it passes well clear. In the windows' plane: x, z from the walls' and bottom's inside
bc_pad = 7; bc_slit = 28;       // what would be left narrower than this beside or over the corner stays closed
function bc_solid() = [bc_cx - cab_x0 - wt + bc_L[3] / 2 + bc_pad, bc_cz - cab_z0 + bc_L[4] / 2 + bc_pad];
module bc_windows(w, h, border = 11.6, strut = 8, r = 3) {
    a = border; x = w - border; z = h - border; Q = bc_solid(); s = [x - Q[0] < bc_slit, z - Q[1] < bc_slit]; P = [s[0] ? x : Q[0], s[1] ? z : Q[1]]; D = [x - a, z - a]; far = ((P - [a, z]) * [D[1], D[0]]) / norm(D);      // the corner's distance to the other brace, below 0: clear of it
    module bar(p, q) hull() for (c = [p, q]) translate(c) circle(d = strut * 1.4);
    module left() difference() {
        translate([a, a]) square([max(0.01, x - a), max(0.01, z - a)]);
        translate([-1, -1]) square([P[0] + 1, P[1] + 1]);
        if (!s[0] && !s[1]) bar([x, z], P - [strut, strut] / 2);
        else if (s[0] != s[1]) let (q = s[0] ? [a, P[1]] : [P[0], a]) if (min(x - q[0], z - q[1]) > 40) bar([x, z], q);      // one window: a brace across it
        if (!s[0] && !s[1] && far < -26) bar([a, z], [x, a]);
    }
    if (!bc_on() || bc_L[0] == 6) children();
    else offset(r = r) offset(delta = -r) intersection() { left(); offset(delta = 6) offset(delta = -6) left(); }      // (nothing narrower than 12)
}
module bc_cut() if (bc_on() && !$jm_off) {
    if (!vl) { bc_face(jm_ink ? bc_flat : bc_deepest, "one") bc_code_2d(); bc_face(bc_flat, "one") bc_words_2d(); }
    else if (!jm_ink) { bc_face(bc_flat, "one") bc_words_2d(); if (bc_L[1] > 0) bc_face(1.2, "one") bc_plate_2d(); }
}
module bc_ink() if (bc_on() && jm_ink) bc_face(bc_flat, "second") { bc_code_2d(); bc_words_2d(); }
// the 3D view: a unit of its own. Second color: it floats just over the face; engraved: the back has a shallow place for it, and here is what fills that
module bc_plate_2d() translate(bc_code_uv()) square(bc_L[1] + 0.02, center = true);
module bc_view() if (bc_on()) if (jm_ink) color(pt("cabinet_back")) vl_up(1) let ($wl_hover = true) wl_on([bc_cx, bc_y(), bc_cz], neg(X), Z, Y, 0, "second") { bc_code_2d(); bc_words_2d(); }
    else if (bc_L[1] > 0) color(pc("cabinet_back")) difference() { bc_face(1.2, "second") bc_plate_2d(); bc_face(1.1, "one") bc_code_2d(); }
