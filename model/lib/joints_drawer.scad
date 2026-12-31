// Hooks that click, between a front and a drawer whose body is one piece (lib/one_piece.scad, "body_front"), and in slim and low drawers (lib/slim.scad, lib/low_drawer.scad). All other drawers: lib/joints_solid.scad.
// A pair on every Gridfinity grid line, where a rib of the grid runs straight into the edge; between the pairs, in every cell, guide blocks (lib/panel_keys.scad): they find the place and carry the weight,
// the hooks only pull the seam shut. Included by gridfinidrawer.scad.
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
assert(grid_extra_thickness >= 3, "grid_extra_thickness must be at least 3 mm: the joints round the drawer's bottom need that height");

// ---- side and back. A station, from its lower end: the back's block, with the sockets for the side's hooks in it, a wall, the arm.
// One at the bottom, one at the top (so the arm holds the side right at the drawer's top corner), one between them in very tall
// drawers. All the same way up: nothing fits upside down. At the bottom the floor's pairs help, so one hook does; above it a pair
// holds the back, where it fits (from 5-unit bins on).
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
module xk_arms() for (b = xk_b()) place([0, gd, b[0] + xk_a(b[1])], neg(Z), neg(X), Y) children();
module xk_blocks() for (b = xk_b()) translate([-xk_pr, gd, b[0]]) cube([xk_pr + 0.5, bt, xk_bh(b[1])]);
module xk_pockets() let (B = xk_b()) for (i = [0 : len(B) - 1]) let (low = i == 0 ? 0 : B[i - 1][0] + xk_a(B[i - 1][1]) - B[i][0], lo = i == 0 ? (xk_bot > 0 ? -xd_e : -20) : -low - xg_p - xd_e < 0.8 ? low : -xd_e)   // (no thin wall to the arm below)
    translate([-xk_pd, gd - xd_e, B[i][0] + lo]) cube([xk_pd + 1, bt + 10, xk_bh(B[i][1]) + xd_e - lo]);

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
xd_uf = xd_at(grid_width, xd_l, -xd_l, [15, 3.2]);
// p: the pocket. Ribs in the first and the last pocket of an edge: more would only make it harder to push
module xd_blk(U, p) for (i = [0 : len(U) - 1]) let (q = U[i]) translate([q[0], 0, fl_z0]) if (p) gb_pocket(xd_bh, q[1], q[2], rib = i == 0 || i == len(U) - 1, fu = q[2] < gb_r ? xd_fu : 0); else gb_block(xd_bh, q[1], q[2]);
// (pk: the outlines from lib/panel_keys.scad: ONE wide block or TWO legs in a cell; false: the older blocks above)
module xd_lugs_face(p) mirror(Y) if (pk) kp_blk(0, grid_width, p); else xd_blk(xd_uf, p);
include <panel_keys.scad>

// ---- floor
// Under the bins one low, even step runs along all four edges and holds the roots of the hooks. No thin film over their slots:
// either a roof of 0.8 or more, or none.
xd_band = xc_deep + 1.6;                // its width
xd_band_h = let (o = xd_h + xd_air) xd_room >= o + 0.8 ? min(xd_room, o + 1) : min(xd_room, o);
module xd_step() translate([0, 0, df_z0]) linear_extrude(floor_flush ? floor((min(xd_room, xd_band_h + 1.4) + fl_z0 - df_z0) / 0.2 + 0.01) * 0.2 : xd_band_h) difference() {
    translate([0.5, 0.5]) square([gw - 1, gd - 1]);
    for (i = [0 : grid_width - 1], k = [0 : grid_depth - 1]) let (r = 2.7, a = i == 0 ? xd_band : r, b = i == grid_width - 1 ? xd_band : r, c = k == 0 ? xd_band : r, d = k == grid_depth - 1 ? xd_band : r)
        translate([i * gu + a, k * gu + c]) rounded_square([gu - a - b, gu - c - d], 4 - r);
}
// a post's upper part: as wide as the post, on the solid edge over the slots
module xd_cap_2d(c) let (p = xf_pv(c), a = xf_hw(c, 0), b = xf_hw(c, p)) polygon([[-a, -1], [a, -1], [a, 0], [b, p], [b - 0.3, p + 0.4], [0.3 - b, p + 0.4], [-b, p], [-a, 0]]);

