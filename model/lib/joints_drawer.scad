// The drawer's joints: where the hooks of lib/xclip.scad go on the floor, sides, back and face. Included by gridfinidrawer.scad.
//
// The floor prints pockets up; sides, back and face inside down (so the back's arms start on the bed; they show inside an empty drawer, in
// its rear corners). Nothing needs supports.
//   floor -> sides, back, face   a pair of hooks on every Gridfinity grid line, where a rib of the grid runs straight into the edge
//   floor in the walls           between the pairs, in every cell, guide blocks: one wide or two narrow (lib/panel_keys.scad). The blocks find the
//                                place, hold each panel upright by themselves and carry the weight; the hooks only pull the seam shut.
//                                So the floor goes first
//   the rim                      the walls' bottom edges lie lower than the floor (by 1.1 mm in covered drawers, 2.5 in open ones). They
//                                close hook sockets and block pockets from below; a small hole beside each hook lets it be released
//   sides -> face                pairs, one over the other: xd_face_z()
//   sides -> back, back -> sides stations: xk_b(). At each the side's hook holds the back (in a block of the back that sits in a pocket
//                                of the side), and right above it a long arm of the back holds the side
// Order: floor, sides, then face and back. With the face on before a side, that side goes on at an angle: front hooks into the face with
// the rear swung out, then closed onto the floor. For that its front edge falls back towards the outside, its foremost block is short, and
// the sockets of its front hooks are flared at the mouth.
xd_tilt = 0.3; xd_fs = 0.5;
xd_e = 0.3;                             // room round the back's corner blocks: every face may print 0.15 fat

// ---- the floor's hooks
// Bins sink up to 0.35 below the grid's profile (they rest on its slopes), so everything under them ends xd_sink below it.
xd_sink = 0.4;
xd_room = floor((floor_t - 4.65 - xd_sink - fl_z0) / 0.2 + 0.01) * 0.2;       // height under the bins, whole layers
xd_air = 0.6;                                                              // over the hooks
xd_h = min(3.2, xd_room - 0.2);         // height of the floor's hooks
xd_cap = min(6.2, floor((fl_t - (grid_width > 1 ? 4 : 4.4)) / 0.2 + 0.01) * 0.2);     // their posts are this high: over the slots they stand on the solid
                                        // edge, not on their neck alone. The dots above them stay clear of the bins' rim (one unit wide: no rib behind them)
// One and the same pair on all four edges. (In the face 1 mm stays between its sockets and the bevel on the bottom edge.)
xd_c = xc(xc_deep, dt - 1.1, xd_h, fl_t - xd_h, p0 = xf_p2);
xd_droop = 0;                           // (for a back printed inside up: its ledges would hang; one flat layer, a little lower, lib/xclip.scad)
function xd_put(c, h, w0) = [for (i = [0 : len(c) - 1]) i == 5 ? h : i == 6 ? w0 : c[i]];      // the same hook, other height
// a socket with 0.3 to spare all round, also at a lone hook's plain side and under the parts' inner faces
module xd_socket(c, blind = false, droop = 0, hi = undef) {
    xc_socket(c, blind = blind, lo = -0.3, droop = droop, hi = hi);
    if (c[7] != 2) intersection() {       // a single hook's post gets 0.1 more room. Only the post: shifting the ledge too made its first stair too narrow to print
        translate([-0.1 * c[7], 0, 0]) xc_socket(c, blind = blind, lo = -0.3, droop = droop, hi = hi);
        scale([c[7], 1, 1]) translate([-50, -50, -50]) cube([50 + xf_S(c), 100, 150]);
    }
}
function xd_tall(c) = xd_put(c, xd_cap, fl_t - xd_cap);                                    // ... its socket: as high as the post

// ---- places: the inner grid lines (one unit wide or deep: no inner line, so mid-edge)
function xj_lines(n) = n > 1 ? [for (k = [1 : n - 1]) k * gu] : [gu / 2];
xj_dy = xj_lines(grid_depth);           // floor and sides
xj_dx = xj_lines(grid_width);           // floor and back, floor and face
module xd_l(right) if (right) translate([gw, 0, 0]) mirror(X) children(); else children();
module xd_lr() { children(); translate([gw, 0, 0]) mirror(X) children(); }
module xd_floor_side() for (y = xj_dy) let ($c = xd_c) place([0, y, floor_t], Y, neg(X), neg(Z)) children();   // left
module xd_floor_back() for (x = xj_dx) let ($c = xd_c) place([x, gd, floor_t], X, Y, neg(Z)) children();
module xd_floor_face() for (x = xj_dx) let ($c = xd_c) place([x, 0, floor_t], X, neg(Y), neg(Z)) children();

// The floor's side of an edge joint: the hooks. The tip of each has a bevel below, where the release key (a 1.5 mm hex key) comes in.
module xd_edge_tines(c) difference() { xc_tines(c, 1);
    if (xc_pinch == 0) translate([0, 0, c[6] + c[5]]) xc_sides(c) translate([xf_S(c), 0.55, 0]) rotate([-90, 0, 0]) linear_extrude(2.1) polygon([[-1.1, -0.01], [0.3, -0.01], [0.3, 1.4]]); }
// The wall's side: the socket, 0.25 deeper than the hooks and closed there by the rim, and the two release holes up through the rim
xd_rk = [-0.25, 1.6, 0.95, 2.2];        // release hole: from the tooth's root, from the wall's inner face, radius, how far beside the hook
module xd_edge_socket(droop = 0) { xd_socket(xd_tall($c), droop = droop, hi = xd_cap + 0.25);
    translate([0, 0, fl_t - xd_rk[3]]) xc_sides($c) translate([xf_S($c) + xd_rk[0], xd_rk[1], 0]) cylinder(r = xd_rk[2], h = 20, $fn = 32); }

// ---- sides -> face. Behind the slide groove, so the hooks are shallow.
xh_t = dt - groove_depth;                                                // what is left behind the groove
xh_p = xf_p1;
xh_w0 = xh_p + xf_b - xc_fit + xf_st + 0.7;                                   // half a pair without its springs
xh_m1 = 1.4; xh_mw = 1.2;               // solid above and between; below: covered drawers have a face as low as the sides, so there the
xh_m0 = covered_drawers ? 3.4 : 1.2;    // lower pair stands higher: the face doesn't fit upside down
xh_one = 2.5;                                                            // a lone hook's plain side
function xh_c(X, n = 2) = xc(xc_deep, face_t - face_skin, xh_t - 1.5, n = n, X = X, p0 = xh_p);
// [z, clip] of a side's hooks. Two pairs, as far apart as they go; a third between them when more than xh_far lies between. Where two
// pairs would have too short springs (4-unit bins): one pair at the top and a lone hook at the bottom
xh_far = 85;
// (worked out once per drawer, xd_fz, and handed on in $fz by in_drawer())
function xd_face_z() = !is_undef($fz) && $fz[0] == cur_u() ? $fz[1] : xd_face_z_();
function xd_face_z_() = th_() ? [] : let (H = drawer_height() - xh_m0 - xh_m1 - xh_mw, x2 = H / 4 - xh_w0, two = x2 >= 3.3, x = min(xf_len(xc_deep), two ? x2 : (H - xh_one - 3 * xh_w0 + xh_p - xf_p1) / 3),
        b = side_z1() - xh_m1 - xh_w0 - x, a = side_z0 + xh_m0 + (two ? xh_w0 + x : xh_one), c = xh_c(x))      // (a lone hook is one of the pair's)
    concat([[a, two ? c : [for (i = [0 : len(c) - 1]) i == 7 ? 1 : c[i]]]], b - a > xh_far ? [[(a + b) / 2, c]] : [], [[b, c]]);
xd_fz = let (Q = [for (u = du_all) let ($u = u) [u, xd_face_z_()]]) [for (k = [0 : num_drawers - 1]) Q[du_of[k]]];
// The keys: solid ribs of the side in pockets of the face, over its lowest pair of hooks and under and over its highest. The first two get longer with
// every unit of the drawer's height. So a side that is too high or too low by a pair, upside down, or from a drawer of any other height meets solid face with one
// of them while the hooks are still more than 2 mm from catching. (Every height from 4 to 20 units on every other: checks/check_heights.py.) Turned inside
// out: a key is as thick as the side behind its groove, 1.4 more than the hooks, so it stands that much too far in.
xy_r = 5.4; xy_e = 0.3; xy_w = 1.1;     // reach; room round it; solid between its pocket and the hooks' sockets
xy_t = covered_drawers ? 1.5 : 0.6;     // from the side's upper end (covered drawers: the face is no taller than the side, 1.2 of it stays over the pocket)
// 4 units: [the key over the lone hook: from, length; over the pair: from, length]; 5 units: the same over the lower and the upper pair; from 6 units: over the
// lowest pair and under the topmost [length at 6 units, growth per unit]; over the topmost: length (0: no key there)
xy_p = covered_drawers ? [[0.5, 4.4, 0, 1.8], [2.65, 2.3, 0, 0], [2.7, 2.0], [4.7, 2.0], 0] : [[0.6, 4.6, 0, 1.8], [0.5, 2.3, 0, 1.5], [1.7, 2.1], [4.7, 1.9], 1.5];
function xy_fit(a, b, r) = let (x = max(a, r[0]), y = min(b, r[1])) y - x >= 1.2 ? [[x, y]] : [];
xy_on = true;                           // the solid ribs between side and face
function xy_z() = !xy_on ? [] : let (Q = xd_face_z(), n = len(Q) - 1, f = xc_P(Q[0][1]) + xy_w + xy_e, a = Q[0][0] + f, m = Q[1][0] - f, b = Q[n - 1][0] + f, c = Q[n][0] - f, d = Q[n][0] + f, t = side_z1() - xy_t, u = cur_u() - 6, p = xy_p)
    cur_u() < 6 ? let (q = p[cur_u() < 5 ? 0 : 1]) concat(xy_fit(a + q[0], a + q[0] + q[1], [a, m]), xy_fit(d + q[2], d + q[2] + q[3], [d, t]))
    : let (i = xy_fit(a, a + p[2][0] + p[2][1] * u, [a, m]), k = xy_fit(c - p[3][0] - p[3][1] * u, c, [b, c]))
        concat(n == 1 && len(i) > 0 && len(k) > 0 && k[0][0] - i[0][1] < 1.7 ? [[i[0][0], k[0][1]]] : concat(i, k), xy_fit(d, d + p[4], [d, t]));
xy_s = 1.2; xy_o = 1.0;                   // the outer side slants back by xy_o from this reach to the tip: room to swing the side on
module xy_tip(w, q, b) hull() { translate([-w, -xy_s, q[0]]) cube([w, xy_s + 1.5, q[1] - q[0]]); translate([-max(0.8, w - xy_o), -xy_r, q[0] + 0.4]) cube([max(0.8, w - xy_o), 1, q[1] - q[0] - b]); }
module xy_body(q, a) xy_tip(xh_t - a, q, 0.8);
// 5 units, covered: there is room for this one rib only, and in the middle it fitted a face that is upside down. So it fills the whole gap, thick in its upper
// half and thin (xy_n) in its lower half: upside down the thick half meets solid face, and no loose hook finds a gap beside the rib.
xy_n = 1.6; xy_d = min(xy_r + 1.3, gb_d);
function xy_foot() = covered_drawers && cur_u() == 5 && xy_on ? let (z = xy_z()[0]) [[z[0] - 2.65, z[0] + 0.5]] : [];
module xy_thin(q) xy_tip(xy_n, q, 0.4);
module xy_keys() { for (q = xy_z()) xy_body(q, 0.1); for (q = xy_foot()) xy_thin(q); }
// (0.7 beyond its end, and 0.6 more where it dips in while the side is swung on)
module xy_pockets() { for (q = xy_z()) translate([-xh_t - 0.2, -xy_d, q[0] - xy_e]) cube([xh_t + 0.45, xy_d + 1, q[1] - q[0] + 2 * xy_e]);
    for (q = xy_foot()) translate([-xy_n - 0.3, -xy_d, q[0] - xy_e]) cube([xy_n + 0.55, xy_d + 1, q[1] - q[0] + 2 * xy_e]); }
// The kinds of post (lib/post_code.scad). Face: -1 at the lowest pair, 3 at all others (and at the 4-unit drawer's lone hook). Back: 2. So a side that is
// too high, too low or upside down, or has its front end at the back, does not go on; not even with a single hook.
xk_post = 2;
assert(grid_extra_thickness >= 3, "grid_extra_thickness must be at least 3 mm: the drawer floor's hooks and blocks need that height");
module xd_side_face() for (i = [0 : len(xd_face_z()) - 1]) let (q = xd_face_z()[i], $c = q[1], $k = i == 0 && q[1][7] == 2 ? -1 : 3) place([0, 0, q[0]], Z, neg(Y), neg(X)) children();

// ---- side and back. A station, from its lower end: the back's block, with the sockets for the side's hooks in it, a wall, the arm.
// One at the bottom, one at the top (so the arm holds the side right at the drawer's top corner), one between them in very tall
// drawers. All the same way up: nothing fits upside down. At the bottom the floor's pairs help, so one hook does; above it a pair
// holds the back, where it fits (from 5-unit bins on).
xk_keys = false;                        // false: long spring arms with a 15 degree hook, below (preferred after test prints); true: solid keys hold the side (lib/corner_keys.scad), then both sides go on before the back
xk_c = let (z = (2 - xd_e / 0.2 + floor(xd_e / 0.2)) % 1 * 0.2) [xc(xc_deep, bt - 1.1, xh_t - 1.5, n = 1, p0 = 1.2, z0 = z), xc(xc_deep, bt - 1.1, xh_t - 1.5, p0 = xh_p, z0 = z)];       // one hook, a pair (z0: they start xd_e before the back's inner face, so its layers lie half a layer off)
xk_pr = 2.9; xk_pd = xh_t - 0.9;         // the blocks' reach into the side; their pockets' depth (0.7 to spare: the pocket's roof is a bridge, it may sag)
xk_bot = drawer_height_of(min(concat([99], [for (u = du_all) if (u >= 4) u]))) > 38 ? 1.4 : 1.2;    // a strip of the side closes the lowest pocket from below: without it the pocket's roof would end in a free corner over air
xg_k = [18, 1.26, 1.3, 1.6, xh_t - 1.2, bt - 1.1 - 1.0, 1.9]; xg_p = max(0.25, -xg_in(xg_k) - 0.15);   // the arm (over it 1.5 to click, the rest for parts printed 0.15 fat); its socket's plain side
function xk_f() = max(-0.2, min(1, (drawer_height() - 36) / 4));          // low drawers: thinner walls between (below 0 only with a floor thinner than usual)
function xk_wb(f = xk_f()) = 0.8 + 0.4 * f;                                // in the block, either side of the sockets
function xk_wa(f = xk_f()) = 1.1 + 0.7 * f;                                // between the block's pocket and the arm's ledge
function xk_q(n) = n == 1 ? xf_hw(xk_c[0], 0) + 0.3 : xc_P(xk_c[1]);       // the sockets' lower end, below the post
function xk_bh(n, f = xk_f()) = xk_q(n) + xc_P(xk_c[n - 1]) + 2 * xk_wb(f);  // height of a block
function xk_a(n, f = xk_f()) = xk_bh(n, f) + xd_e + xk_wa(f) + xg_out(xg_k); // the arm's upper side, above the station's lower end
function xk_b() = let (a = side_z0 + xk_bot, t = side_z1() - 0.8 - 0.4 * xk_f() - xg_p, n = t - xk_a(2) - a >= xk_a(1) + xg_p + xd_e ? 2 : 1, b = t - xk_a(n))
    concat([[a, 1]], b - a > xh_far ? [[(a + b) / 2, n]] : [], [[b, n]]);     // [lower end, hooks]
module xk_hooks() for (b = xk_b()) let ($c = xk_c[b[1] - 1]) place([0, gd - xd_e, b[0] + xk_wb() + xk_q(b[1])], Z, Y, neg(X)) children();
module xk_arms() for (b = xk_b()) place([0, gd, b[0] + xk_a(b[1])], neg(Z), neg(X), Y) children();
module xk_blocks() for (b = xk_b()) translate([-xk_pr, gd, b[0]]) cube([xk_pr + 0.5, bt, xk_bh(b[1])]);
module xk_pockets() let (B = xk_b()) for (i = [0 : len(B) - 1]) let (low = i == 0 ? 0 : B[i - 1][0] + xk_a(B[i - 1][1]) - B[i][0], lo = i == 0 ? (xk_bot > 0 ? -xd_e : -20) : -low - xg_p - xd_e < 0.8 ? low : -xd_e)   // (no thin wall to the arm below)
    translate([-xk_pd, gd - xd_e, B[i][0] + lo]) cube([xk_pd + 1, bt + 10, xk_bh(B[i][1]) + xd_e - lo]);

include <corner_keys.scad>

// ---- the floor's guide blocks. Their outlines come from lib/panel_keys.scad (pk = true). What follows is the older kind, used only with pk = false:
// one in the middle of every cell, on all four edges. [centre along the edge, half width, reach]
// The first and the last block of every edge stand off the middle of their cell, on each edge in another pair of directions: the face's inwards, the back's
// outwards, both sides' to the rear. The blocks between stand in the middle. An edge moved by a cell or more puts an end block onto a middle pocket, and an
// edge on another panel is wrong at one end at least: so no floor holds turned or shifted, on any size from 2 x 2 up. (If all of an edge stood off alike,
// a wrong floor would only have to be slid by as much.)
xd_l = 2.5;
xd_r1 = 3.0; xd_fu = 1.0;               // the sides' foremost block is shorter and its pocket opens wider: the side swings in there
xd_bh = min(9, floor((floor_t - 1.9 - fl_z0) / 0.2 + 0.01) * 0.2);      // height: the pockets' mouths end 0.8 mm under the floor's top edge, out of sight
function xd_at(n, a, z, one) = n > 1 ? [for (k = [0 : n - 1]) [(k + 0.5) * gu + (k == 0 ? a : k == n - 1 ? z : 0), gb_s, gb_r]] : [for (m = [-1, 1]) [gu / 2 + m * one[0], one[1], gb_r]];     // (one unit: a pair there, so one either side)
xd_us = [for (q = xd_at(grid_depth, xd_l, xd_l, [16, 3.2])) q[0] < 0.75 * gu ? [q[0], q[1], xd_r1] : q];
xd_ub = xd_at(grid_width, -xd_l, xd_l, [17, 2.4]); xd_uf = xd_at(grid_width, xd_l, -xd_l, [15, 3.2]);
// p: the pocket. Ribs in the first and the last pocket of an edge: more would only make it harder to push
module xd_blk(U, p) for (i = [0 : len(U) - 1]) let (q = U[i]) translate([q[0], 0, fl_z0]) if (p) gb_pocket(xd_bh, q[1], q[2], rib = i == 0 || i == len(U) - 1, fu = q[2] < gb_r ? xd_fu : 0); else gb_block(xd_bh, q[1], q[2]);
// (pk: the outlines from lib/panel_keys.scad: ONE wide block or TWO legs in a cell; false: the older blocks above)
module xd_lugs_side(p) rotate([0, 0, 90]) if (pk) kp_blk(2, grid_depth, p); else xd_blk(xd_us, p);          // left
module xd_lugs_back(p) translate([0, gd, 0]) if (pk) kp_blk(1, grid_width, p); else xd_blk(xd_ub, p);
module xd_lugs_face(p) mirror(Y) if (pk) kp_blk(0, grid_width, p); else xd_blk(xd_uf, p);
include <panel_keys.scad>

// ---- floor
// Under the bins one low, even step runs along all four edges and holds the roots of the hooks. No thin film over their slots:
// either a roof of 0.8 or more, or none.
xd_band = xc_deep + 1.6;                // its width
xd_band_h = let (o = xd_h + xd_air) xd_room >= o + 0.8 ? min(xd_room, o + 1) : min(xd_room, o);
module xd_step() translate([0, 0, fl_z0]) linear_extrude(xd_band_h) difference() {
    translate([0.5, 0.5]) square([gw - 1, gd - 1]);
    for (i = [0 : grid_width - 1], k = [0 : grid_depth - 1]) let (r = 2.7, a = i == 0 ? xd_band : r, b = i == grid_width - 1 ? xd_band : r, c = k == 0 ? xd_band : r, d = k == grid_depth - 1 ? xd_band : r)
        translate([i * gu + a, k * gu + c]) rounded_square([gu - a - b, gu - c - d], 4 - r);
}
// a post's upper part: as wide as the post, on the solid edge over the slots
module xd_cap_2d(c) let (p = xf_pv(c), a = xf_hw(c, 0), b = xf_hw(c, p)) polygon([[-a, -1], [a, -1], [a, 0], [b, p], [b - 0.3, p + 0.4], [0.3 - b, p + 0.4], [-b, p], [-a, 0]]);
module xd_floor_clips() { xd_lr() xd_floor_side() children(); xd_floor_back() children(); xd_floor_face() children(); }
module xd_floor_add() {
    xd_lr() xd_lugs_side(false); xd_lugs_back(false); xd_lugs_face(false);
    xd_step();
    xd_floor_clips() translate([0, 0, fl_t - xd_cap]) linear_extrude(xd_cap - xd_h + 0.01) xd_cap_2d($c);
}
module xd_floor_cut() xd_floor_clips() xc_own_cut($c, lo = $c[6] - xd_air, hi = 40);
module xd_floor_tines() xd_floor_clips() xd_edge_tines($c);

// ---- left side
module xd_side_cut() {
    translate([0, 0, -50]) linear_extrude(400) polygon([[-0.4, -1], [-0.4, 0], [-dt, xd_tilt], [-dt - 3, xd_tilt], [-dt - 3, -1]]);
    xd_lugs_side(true);
    xd_floor_side() {
        xd_edge_socket();
        let (m = xc_S($c) + xc_fit, k = 1.2 + xd_fs) translate([0, 0, fl_t - xd_cap - 0.3]) linear_extrude(xd_cap + 0.55) polygon([[-m - k, -0.5], [m + k, -0.5], [m + k, 0], [m, k], [-m, k], [-m - k, 0]]);
    }
    xd_side_face() xc_own_cut($c);
    if (xk_keys) { kk_hooks() xc_own_cut($c); kk_pockets(); kk_grooves(); } else { xk_hooks() xc_own_cut($c); xk_pockets(); xk_arms() translate([0, 0, -0.05]) xg_socket(xg_k, 0.3, 30); }
}
module xd_side_tines() { xd_side_face() difference() { xc_tines($c); pk_cut($c, $k); } if (xk_keys) kk_hooks() difference() { xc_tines($c); pk_cut($c, xk_post); } else xk_hooks() xc_tines($c); }

// ---- back plate
module xd_back_add() xd_lr() if (xk_keys) { kk_blocks(); kk_keys(); } else xk_blocks();
module xd_back_cut() {
    xd_lugs_back(true);
    xd_floor_back() xd_edge_socket(xd_droop);
    xd_lr() if (xk_keys) kk_hooks() difference() { xd_socket($c); pk_rib($c, xk_post, xh_t); } else { xk_hooks() xd_socket($c, droop = xd_droop); xk_arms() xg_slot(xg_k); }
}
module xd_back_tines() if (!xk_keys) xd_lr() xk_arms() xg_arm(xg_k);

// ---- face
module xd_face_cut() {
    xd_lugs_face(true);
    xd_floor_face() xd_edge_socket();
    xd_lr() xy_pockets();
    xd_lr() xd_side_face() difference() { union() {
        xd_socket($c, true);
        intersection() {        // (the flare ends at the groove's floor: nothing to see inside the groove)
            xc_socket(xd_put($c, xh_t + 5, 0), blind = true);
            let (h = $c[5]) translate([-20, 0, 0]) rotate([90, 0, 90]) linear_extrude(40) polygon([[-0.5, h], [-0.5, xh_t], [0, xh_t], [$c[2] + 0.3, h + 0.1], [$c[2] + 0.3, h]]);
        }
    } pk_rib($c, $k, xh_t + 0.2); }
}

// ---- marks: dots over the pairs, the same number on both faces of an edge; hidden once joined
jm_fz = fl_z0 + xd_cap + 0.3 + 0.8 + jm_dot / 2;                       // (0.8 over the sockets)
function jm_floor_side(right) = [for (y = xj_dy) [[right ? gw : 0, y, jm_fz], Y, Z, right ? X : neg(X)]];
jm_floor_back = [for (x = xj_dx) [[x, gd, jm_fz], X, Z, Y]];
jm_floor_face = [for (x = xj_dx) [[x, 0, jm_fz], X, Z, neg(Y)]];
module jm_drawer(name) {
    if (name == "drawer_floor") { for (q = jm_floor_back) jm_at(q, 1, false, jm_o); for (r = [false, true], q = jm_floor_side(r)) jm_at(q, 2, false, jm_o); for (q = jm_floor_face) jm_at(q, 3, false, jm_o); }
    else if (name == "drawer_side_left") for (q = jm_floor_side(false)) jm_at(q, 2, false, jm_i);
    else if (name == "drawer_side_right") translate([gw, 0, 0]) mirror(X) jm_drawer("drawer_side_left");
    else if (name == "drawer_back") for (q = jm_floor_back) jm_at(q, 1, false, jm_i);
    else if (name == "drawer_face") for (q = jm_floor_face) jm_at(q, 3, false, jm_i);
}
