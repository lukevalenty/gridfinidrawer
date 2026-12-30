// joint_style = "snaps": panels go together in one fixed order, and each stands firm at once. EXPERIMENTAL, not printed yet. Included by gridfinidrawer.scad.
//
// CABINET: the LEFT wall lies on the table, outside down. BACK, BOTTOM and TOP are pressed down into it, the RIGHT wall closes them. Every panel comes to a wall straight from its inner side.
//   posts     of the walls, in the back's ends: 16 mm long, the first thing that touches and what the eye sees. They hold the back upright: a flat tongue of the back's own
//             inside face presses each of them against solid plastic, so there is no play, whatever the printer does
//   blocks    of the walls, in top, bottom and back: T-shaped, so weight, lifting and pushing sideways go through solid shoulders. No hook carries any of it
//   hooks     only those of lib/xany.scad that grab the walls (shape unchanged, test-printed), at every other place. The walls themselves have none
//   lugs      along the back's top and bottom edge: hang top or bottom on them, 8.5 mm to the right of its place, and push it down: they hold it up and down, front and rear
// DRAWER: BOTTOM, BACK, LEFT, RIGHT, then FRONT: see the end of this file.
js = joint_style == "snaps";
function js_hook(i, n) = min(i, n - 1 - i) % 2 == 0;     // which places of an edge have hooks: both ends, then every other one

// ---- blocks. Frame of an edge: u along it, v into the wall, w across the panel, outward
jb_f = 1.6; jb_z = 2.0; jb_t = tan(20);  // the shoulders' reach; the panel's lip under them; they rise outward a little
jb_gu = 0.2; jb_gw = 0.15;              // room beside a block, and between shoulder and lip
jb_ld = 0.9;                            // how much a block starts narrower, and its pocket wider
jb_a = xa_bw; jb_s = 14.6; jb_sa = 2.5;  // half a hook block's neck; from there to the small block; half its neck
module jb_out(a, h) let (z = jb_z + jb_gw, f = a + jb_f, y = z + jb_f * jb_t) polygon([[-a, -1], [-a, z], [-f, y], [-f, h - 0.4], [0.4 - f, h], [f - 0.4, h], [f, h - 0.4], [f, y], [a, z], [a, -1]]);
module jb_hole(a, h) let (b = a + jb_gu, f = b + jb_f, y = jb_z + jb_f * jb_t) polygon([[-b, -1], [-b, jb_z], [-f, y], [-f, h + xa_bt], [f, h + xa_bt], [f, y], [b, jb_z], [b, -1]]);
module jb_run(v0, v1) translate([0, v1, 0]) rotate([90, 0, 0]) linear_extrude(v1 - v0) children();
module jb_block(a, h) intersection() { xe_along(-20, 20) xw_block_2d(h); union() { for (i = [0 : 7]) jb_run(xw_z0 + i * 0.2 - 0.01, xw_z0 + (i + 1) * 0.2) offset(delta = -jb_ld * (1 - i / 8)) jb_out(a, h); jb_run(xw_z0 + 1.59, 9) jb_out(a, h); } }
module jb_pocket(a, h) intersection() { xe_along(-20, 20) xw_block_2d(h, true); union() { jb_run(-1, 9) jb_hole(a, h); for (i = [0 : 5]) jb_run(4.3 + i * 0.25, 9) intersection() { offset(delta = jb_ld * (i + 1) / 6) jb_hole(a, h); translate([-30, -1]) square([60, h + xa_bt + 1]); } } }
function jb_side(q) = q[1] > q[0] ? 1 : -1;

// ---- posts (rear edges)
jp_a = 7.5; jp_v = 16; jp_w = [2.4, 5.9];                       // half width, length, from .. to across the back
jp_u = 4; jp_ut = 1;                    // where they stand: so far over the place's lower mark; the topmost, so that no wall goes on one place too low
jp_skin = 2.2; jp_roof = 6.2; jp_d = 27; // the back's inner skin (the springy tongue is cut from it), the hole's roof, its depth
jp_b = 5; jp_slit = 0.5; jp_free = 5.5; jp_at = 11.5; jp_bump = 1.2;      // half the tongue's width; the slit round it; where its free end is, and its bump
function jp_c(i, n) = xj_wk[i][1] + (i == n - 1 ? jp_ut : jp_u);
module jp_places() let (n = len(xj_wk)) for (i = [0 : n - 1]) translate([jp_c(i, n), 0, 0]) children();
// the nose: 7 mm long, 3 mm narrower on either side, 1.1 thinner on either face
module jp_sec(d) let (e = jp_a - 3 * d, a = jp_w[0] + 1.2 * d, b = jp_w[1] - 0.7 * d, c = 0.5) polygon([[c - e, a], [e - c, a], [e, a + c], [e, b - c], [e - c, b], [c - e, b], [-e, b - c], [-e, a + c]]);
module jp_post() { hull() { jb_run(-jp_v, -jp_v + 0.2) jp_sec(1); jb_run(-jp_v + 3, -jp_v + 3.2) jp_sec(0.35); jb_run(-jp_v + 7, -1) jp_sec(0); }
    hull() { jb_run(-1.01, xw_z0) jp_sec(0); }
    intersection() { xe_along(-jp_a, jp_a) union() { xw_block_2d(jp_w[1]); translate([-0.02, jp_w[0]]) square([0.4, jp_w[1] - jp_w[0]]); } translate([-20, -1, -1]) cube([40, 20, jp_w[1] + 1]); } }
module jp_hole() let (b = jp_a + 0.25) {
    intersection() { xe_along(-20, 20) xw_block_2d(jp_roof - xa_bt, true); union() { jb_run(-1, 9) translate([-b, -1]) square([2 * b, 9]); hull() { jb_run(3.2, 3.3) translate([-b, -1]) square([2 * b, 9]); jb_run(6, 9) translate([-b - 2.2, -1]) square([2 * b + 4.4, 9]); } } }
    jb_run(-jp_d, 0.2) translate([-b, jp_skin]) square([2 * b, jp_roof - jp_skin]);
    // the way in: the skin's edge slants away
    hull() { jb_run(-0.01, 0.2) translate([-b, 0]) square([2 * b, jp_skin + 0.1]); jb_run(-2, -1.9) translate([-b, jp_skin - 0.05]) square([2 * b, 0.1]); }
    // the springy tongue
    difference() { translate([-jp_b - jp_slit, -jp_d + 0.6, -1]) cube([2 * (jp_b + jp_slit), jp_d - 0.6 - jp_free + jp_slit, jp_skin + 1.1]); translate([-jp_b, -jp_d, -2]) cube([2 * jp_b, jp_d - jp_free, jp_skin + 3]); } }
module jp_tongue() translate([-jp_b, 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * jp_b) let (a = -jp_free, t = jp_skin, m = -jp_at, h = jp_bump) polygon([[a, t - 0.7], [a - 0.8, t], [m + 1.2, t + h], [m - 1.2, t + h], [m - 4.5, t], [m - 4.5, t - 0.5], [a, t - 0.9]]);
module js_back_solid() for (l = [true, false]) let (x = l ? cab_x0 + wt : cab_x1 - wt) jp_places_z() translate([x + (l ? 0 : -jp_d - 3), back_y0 - 1, -jp_a - 3]) cube([jp_d + 3, panel_t + 2, 2 * jp_a + 6]);
module jp_places_z() let (n = len(xj_wk)) for (i = [0 : n - 1]) translate([0, 0, jp_c(i, n)]) children();

// ---- lugs between back and top or bottom. Section (a, w): a to the rear from the back's inner face, w up (or down) from the panel's
jl_l = 8; jl_t = 8.5;                   // their length; how far the panel is pushed home
jl_g = 0.15;
function jl_x(top) = [for (x = [gw - (top ? 20 : 30) : -84 : 0.5]) x];        // (top and bottom: other places, so neither fits the other's edge)
module jl_lug_2d() polygon([[0, 2.9], [2.3, 2.9], [2.3, 5.1], [4.3, 5.1], [4.3, -1], [6.2, -1], [6.2, 5.2], [5.4, 6], [0.5, 6], [0, 5.5]]);
module jl_tongue_2d() polygon([[-1, 0], [3.9, 0], [3.9, 4.4], [3.6, 4.7], [2.8, 4.7], [2.5, 4.4], [2.5, 2.9 - jl_g], [-1, 2.9 - jl_g]]);
module jl_line_b(g) xe_line_b(panel_t, panel_t, 0, g);
jl_e = 0.12;                            // each side of the 45 degree seam
module jl_top_cut(top) { xe_along(cab_x0 - 1, cab_x1 + 1) jl_line_b(jl_e);
    for (x = jl_x(top)) { xe_along(x - jl_t - 0.5, x + jl_l + 0.35) translate([-0.3, -1]) square([6.8, 7.4]); } }
module jl_top_add(top) for (x = jl_x(top)) { xe_along(x, x + jl_l) jl_tongue_2d(); xe_along(x - 0.02, x + jl_l + 0.4) translate([-0.4, 0]) square([0.4, 2.9 - jl_g]); }
// (the back: its edge frame is the other way round: v up, w to the rear)
module jl_back_cut(top) { xe_swap() xe_along(cab_x0 - 1, cab_x1 + 1) difference() { translate([-1, -0.01]) square([60, 60]); polygon([[jl_e, 0], [60, 60 - jl_e], [60, -1], [-1, -1], [-1, 0]]); }
    for (x = [cab_x0 - 1, cab_x1 - wt + xw_sk - xw_end]) translate([x, 0.01, -1]) cube([wt - xw_sk + xw_end + 1, 20, 20]);      // (the corner is the wall's)
    for (x = jl_x(top)) xe_swap() xe_along(x - 0.35, x + jl_l + jl_t + 0.5) translate([-1, -0.2]) square([5.3, 20]); }
module jl_back_add(top) for (x = jl_x(top)) xe_swap() { xe_along(x, x + jl_l - 1.5) jl_lug_2d(); for (i = [0 : 4]) xe_along(x + jl_l - 1.6, x + jl_l - 1.5 + 0.3 * (i + 1)) offset(delta = -0.12 * (i + 1)) jl_lug_2d(); }

// ---- what the walls, top, bottom and back get (called from lib/joints_cabinet.scad)
module js_each() let (Q = xj_of($e), n = len(Q)) for (i = [0 : 1 : n - 1]) let ($q = Q[i], $hk = js_hook(i, n), $c = xc_p(Q[i][2][0]), $bh = Q[i][2][1]) children();
module js_wall_cut() xw_edges() js_each() if ($hk) xe_at($q[0]) xa_socket($c, hang = true, droop = xw_droop);
module js_wall_add() if ($xt < 2) xw_edges() { js_each() { xe_at($q[0]) difference() { jb_block(jb_a, $bh); if ($hk) xa_socket($c, hang = true, droop = xw_droop); }
        if ($e != 0) xe_at($q[0] + jb_side($q) * jb_s) jb_block(jb_sa, $bh); }
    if ($e == 0) jp_places() jp_post(); }
module js_panel_cut(e) { js_each() { xe_at($q[0]) { jb_pocket(jb_a, $bh); if ($hk) xa_own_cut($c, hi = $c[5] + 0.4, v1 = $c[2]); }
        if (e != 0) xe_at($q[0] + jb_side($q) * jb_s) jb_pocket(jb_sa, $bh); }
    if (e == 0) jp_places() jp_hole(); }
module js_panel_add(e) xp_walls(e) { js_each() if ($hk) xe_at($q[0]) xa_tines($c, ph = $c[5] + 0.41); if (e == 0 && $xt < 2) jp_places() jp_tongue(); }

// ---- DRAWER. BOTTOM, then BACK, then LEFT and RIGHT (straight from the side), then FRONT.
// The bottom's blocks have the same outlines as ever (lib/panel_keys.scad), without squash ribs. Over them each wall has a flat spring as long as three fingers are wide, cut free by a
// slit that hides behind the bottom's edge. A low hump in its middle presses the block down: no play between a wall and the bottom, on any printer.
// The bottom lies 2.5 mm lower than the walls when all stand on a table. The blocks' noses and the slanted lower lips of their pockets lift it by themselves.
jd_h = floor_t - fl_z0 - 3.25;          // the blocks' height
jd_c = 0.35;                            // from there to the spring
jd_t = 2.0; jd_slit = 0.55; jd_L = 32;  // the spring's thickness, the slit over it, its length
jd_hump = 0.3;                          // how far the hump bends it
jd_n = 1.4; jd_ns = 1.5; jd_nt = 0.8;   // the nose: length and rise, narrower on either side, lower
jd_lip = floor_rise < side_drop + 0.01 && !covered_drawers && !low_on ? 1.2 : 0.4;        // the lower lip slants down by this much
jd_fl = 1.2;                            // the pockets' mouths
function jd_lines(n) = n > 1 ? [for (k = [1 : n - 1]) if (min(k, n - k) % 2 == 1) k * gu] : [gu / 2];      // the grid lines with hooks: the first, the last, every other between
module jd_block(b) let (h = jd_h, r = gb_r, n = jd_n) gb_loft([[-0.5, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [r - n, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [r, kp_sec(b[0] + jd_ns, b[1] - jd_ns, b[2] > 0 ? b[2] - 0.6 : 0, b[3] > 0 ? b[3] - 0.6 : 0, n, h - jd_nt)]]);
module jd_pocket(b) let (H = jd_h + jd_c, f0 = b[5] > kp_fo ? jd_fl : b[5], f1 = b[6] > kp_fo ? jd_fl : b[6], P = kp_psec(b[0], b[1], b[2], b[3], H)) {
    gb_loft([[-1, kp_psec(b[0], b[1], b[2], b[3], H, f0, f1)], [0, kp_psec(b[0], b[1], b[2], b[3], H, f0, f1)], [1.2, P], [gb_d, P]]);
    hull() for (v = [[-1, jd_lip], [0, jd_lip], [jd_lip, 0]]) translate([b[0] + max(b[2], 0.3), v[0], -gb_b - v[1]]) cube([b[1] - b[0] - max(b[2], 0.3) - max(b[3], 0.3), 0.01, 1]); }
// the springs of an edge: [middle, half length, thickness, hump]
function jd_springs(e, n) = n == 1 ? [[gu / 2, 19, 1.6, 0]] : [for (k = [0 : n - 1]) if (n < 5 || min(k, n - 1 - k) % 2 == 0) let (one = kp_kind(e, n, k) == 1, c = one ? gu / 2 + (e == 2 && k == 0 ? 3 : 0) : k == n - 1 ? (kp_2[0] + kp_2[1]) / 2 : gu - (kp_2[0] + kp_2[1]) / 2) [k * gu + c, jd_L / 2, jd_t, jd_hump]];
function jd_humps(e, n) = n == 1 ? let (q = kp_cell(kp_kind(e, 1, 0), true, true, 0, 0, gb_r), i = len(q) > 2 ? 1 : 0, c = (q[i][0] + q[i][1]) / 2) [c, gu - c] : [for (s = jd_springs(e, n)) s[0]];
module jd_blk(e, n, p) translate([0, 0, fl_z0]) { let (E = kp_edge(e, n)) if (!p) for (b = E) jd_block(b); else {
    difference() { union() { for (b = E) jd_pocket(b); for (s = jd_springs(e, n)) translate([s[0] - s[1], -1, jd_h + jd_c + s[2]]) { cube([2 * s[1], 1 + gb_d, jd_slit]); } }
        for (x = jd_humps(e, n)) let (z = jd_h + jd_c, d = jd_c + (n == 1 ? 0.2 : jd_hump)) hull() { translate([x - 3.5, 0.6, z]) cube([7, gb_d, 0.02]); translate([x - 1.5, 2.2, z - d]) cube([3, gb_d - 2.2, d]); } } } }
// the back's ends: solid blocks in closed pockets of the sides. The strip behind them carries what pushes the back rearward; their hooks are not needed any more
jd_rear = 2.2; jd_e = 0.15;             // that strip; room in front of and behind a block
module jd_ends() for (b = xk_b()) let (h = xk_bh(b[1]), y1 = bt - jd_rear - jd_e) { translate([-1.2, gd, b[0]]) cube([1.7, y1, h]); hull() { translate([-1.2, gd, b[0]]) cube([0.1, y1, h]); translate([-xk_pr, gd, b[0] + 0.9]) cube([0.1, y1 - 0.9, h - 1.8]); } }
module jd_holes() let (B = xk_b()) for (i = [0 : len(B) - 1]) translate([0, gd - jd_e, B[i][0] - xd_e]) let (h = xk_bh(B[i][1]) + 2 * xd_e, d = bt - jd_rear + jd_e) { translate([-xk_pd, 0, 0]) cube([xk_pd + 1, d, h]); hull() { translate([-0.9, 0, 0]) cube([0.1, d, h]); translate([0, -0.6, -0.4]) cube([0.1, d + 1.2, h + 0.8]); } }
