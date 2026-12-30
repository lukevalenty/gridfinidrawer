// joint_style = "snaps": panels go together in one fixed order, and each stands firm at once. EXPERIMENTAL, not printed yet. Included by gridfinidrawer.scad.
//
// CABINET: the LEFT wall lies on the table, outside down. BACK, BOTTOM and TOP are pressed down into it, the RIGHT wall closes them. Every panel comes to a wall straight from its inner side.
//   posts     of the walls, in the back's ends: 18 mm long, the first thing that touches and what the eye sees. They hold the back upright: a flat tongue of the back's own
//             inside face presses on a slope of each of them: it pushes the post against solid plastic and pulls the seam shut, so nothing rattles, whatever the printer does.
//             From 4 deep on top and bottom have one too, where no foot is in the way
//   blocks    of the walls, in top, bottom and back: T-shaped, so weight, lifting and pushing sideways go through solid shoulders. No hook carries any of it
//   hooks     only those of lib/xany.scad that grab the walls (shape unchanged, test-printed), at every other place. The walls themselves have none
//   lugs      along the back's top and bottom edge: hang top or bottom on them, 1 or 2.5 cm to the right of its place, and push it down: they hold it up and down, front and rear
// DRAWER: BOTTOM, BACK, LEFT, RIGHT, then FRONT: see the end of this file.
js = joint_style == "snaps";
// With the drawer lock the top has to come last and from above: the lock frame hangs in it and its two blades go down into both walls. So that edge keeps the hooks and
// blocks of joint_style = "any": LEFT, BACK, BOTTOM, RIGHT, then (standing) TOP.
js_lid = js && lk_on();
function js_new(e) = js && !(js_lid && e > 0);
function js_hook(i, n) = min(i, n - 1 - i) % 2 == 0;     // which places of an edge have hooks: both ends, then every other one

// ---- blocks. Frame of an edge: u along it, v into the wall, w across the panel, outward
jb_f = 1.6; jb_z = 2.0; jb_t = tan(20);  // the shoulders' reach; the panel's lip under them; they rise outward a little
jb_gu = 0.2; jb_gw = 0.1;               // room beside a block, and between shoulder and lip
jb_ld = 0.9;                            // how much a block starts narrower
jb_a = xa_bw; jb_s = 14.6; jb_sa = 2.5;  // half a hook block's neck; from there to the small block; half its neck
module jb_out(a, h) let (z = jb_z + jb_gw, f = a + jb_f, y = z + jb_f * jb_t) polygon([[-a, -1], [-a, z], [-f, y], [-f, h - 0.4], [0.4 - f, h], [f - 0.4, h], [f, h - 0.4], [f, y], [a, z], [a, -1]]);
module jb_hole(a, h) let (b = a + jb_gu, f = b + jb_f, y = jb_z + jb_f * jb_t) polygon([[-b, -1], [-b, jb_z], [-f, y], [-f, h + xa_bt], [f, h + xa_bt], [f, y], [b, jb_z], [b, -1]]);
module jb_run(v0, v1) translate([0, v1, 0]) rotate([90, 0, 0]) linear_extrude(v1 - v0) children();
module jb_block(a, h) intersection() { xe_along(-20, 20) xw_block_2d(h); union() { for (i = [0 : 7]) jb_run(xw_z0 + i * 0.2 - 0.01, xw_z0 + (i + 1) * 0.2) offset(delta = -jb_ld * (1 - i / 8)) jb_out(a, h); jb_run(xw_z0 + 1.59, 9) jb_out(a, h); } }
module jb_pocket(a, h) intersection() { xe_along(-20, 20) xw_block_2d(h, true); jb_run(-1, 9) jb_hole(a, h); }      // (no wider at its mouth: the thin wall between two of them would end in the air)
function jb_side(q) = q[1] > q[0] ? 1 : -1;

// ---- posts (rear edges)
jp_a = 7.5; jp_v = 18; jp_w = [2.15, 6.1];                       // half width, length, from .. to across the panel
jp_u = 4; jp_ut = 1;                    // where they stand: so far over the place's lower mark; the topmost, so that no wall goes on one place too low
jp_skin = 2.0; jp_roof = 6.2; jp_d = 29; // the back's inner skin (the springy tongue is cut from it), the hole's roof, its depth
jp_b = 6; jp_slit = 0.5; jp_free = 6; jp_at = 12.5; jp_bump = 1.1;      // half the tongue's width; the slit round it; where its free end is, the front edge of its bump, and that one's height
jp_n = [0.7, 0.45];                     // the post's notch for it: how deep, and tan of its slope (24 degrees). The bump rests half way down the slope and draws the wall in
function jp_c(i, n) = xj_wk[i][1] + (i == n - 1 ? jp_ut : jp_u);
// (top and bottom: in the middle between two places, where neither a foot nor a pocket for joining cabinets is near)
jp_tops = true;
function jp_mid(e) = !jp_tops || e == 0 || carry_handle || !js_new(e) || grid_width < 2 ? [] : let (Q = xj_of(e), R = concat(xj_side(e > 0), xj_foot(e > 0), xj_lock(e > 0), e > 0 ? xj_legs : xj_anc)) [for (i = [0 : 1 : len(Q) - 2]) let (c = (Q[i][0] + Q[i + 1][0]) / 2) if (Q[i + 1][0] - Q[i][0] > 38 && len([for (q = R) if (q[0] < c + jp_a + 2.5 && q[1] > c - jp_a - 2.5) 1]) == 0) c];
function jp_at_(e) = let (n = len(xj_wk)) e == 0 ? [for (i = [0 : n - 1]) jp_c(i, n)] : jp_mid(e);
module jp_places() for (c = jp_at_($e)) translate([c, 0, 0]) children();
// the nose: 4.5 mm long, 3 mm narrower on either side, 0.8 and 1.5 thinner
module jp_sec(d) let (e = jp_a - 3 * d, a = jp_w[0] + 0.8 * d, b = jp_w[1] - 1.5 * d, c = 0.5) polygon([[c - e, a], [e - c, a], [e, a + c], [e, b - c], [e - c, b], [c - e, b], [-e, b - c], [-e, a + c]]);
module jp_post() difference() { jp_body(); jp_notch(); }
module jp_notch() translate([-jp_b - 0.4, 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * jp_b + 0.8) let (a = jp_w[0], b = a + jp_n[0], v = -jp_at - 0.15 - (jp_n[0] / 2) / jp_n[1]) polygon([[v, a - 1], [v, a], [v + jp_n[0] / jp_n[1], b], [v + jp_n[0] / jp_n[1] + 1.9, b], [v + jp_n[0] / jp_n[1] + 2.7, a], [v + jp_n[0] / jp_n[1] + 2.7, a - 1]]);
jp_foot = 4.6;                          // so far in, a post is as thick as the panel is deep: its foot fills a gap in the panel's inner face
module jp_body() { hull() { jb_run(-jp_foot, xw_z0) translate([1 - jp_a, 0.02]) square([2 * jp_a - 2, jp_w[1] - 0.6]); jb_run(-jp_foot + 0.6, xw_z0) translate([-jp_a, 0.02]) square([2 * jp_a, jp_w[1] - 0.6]); }
    hull() { jb_run(-jp_v, -jp_v + 0.2) jp_sec(1); jb_run(-jp_v + 2, -jp_v + 2.2) jp_sec(0.4); jb_run(-jp_v + 4.5, -1) jp_sec(0); }
    hull() { jb_run(-1.01, xw_z0) jp_sec(0); }
    intersection() { xe_along(-jp_a, jp_a) union() { xw_block_2d(jp_w[1]); translate([-0.02, jp_w[0]]) square([0.4, jp_w[1] - jp_w[0]]); } translate([-20, -1, -1]) cube([40, 20, jp_w[1] + 1]); } }
module jp_hole() let (b = jp_a + 0.25) {
    intersection() { xe_along(-20, 20) xw_block_2d(jp_roof - xa_bt, true); union() { jb_run(-1, 9) translate([-b, -1]) square([2 * b, 9]); hull() { jb_run(3.2, 3.3) translate([-b, -1]) square([2 * b, 9]); jb_run(6, 9) translate([-b - 2.2, -1]) square([2 * b + 4.4, 9]); } } }
    jb_run(-jp_d, 0.2) translate([-b, jp_skin]) square([2 * b, jp_roof - jp_skin]);
    // room for the foot; and the way in: the skin's edge slants away
    jb_run(-jp_free + jp_slit - 0.02, 0.2) translate([-b, -1]) square([2 * b, 5]);
    // the springy tongue
    difference() { translate([-jp_b - jp_slit, -jp_d + 0.6, -1]) cube([2 * (jp_b + jp_slit), jp_d - 0.6 - jp_free + jp_slit, jp_skin + 1.1]); translate([-jp_b, -jp_d, -2]) cube([2 * jp_b, jp_d - jp_free, jp_skin + 3]); } }
module jp_tongue() translate([-jp_b, 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * jp_b) let (a = -jp_free, t = jp_skin, m = -jp_at, h = jp_bump) polygon([[a, t - 0.7], [a - 0.6, t], [a - 2.6, t], [m + 1.0, t + h - 0.1], [m + 0.6, t + h], [m, t + h], [m - 3.5, t], [m - 3.5, t - 0.5], [a, t - 0.9]]);
module js_bottom_solid() for (l = [true, false], c = jp_mid(-1)) let (x = l ? cab_x0 + wt : cab_x1 - wt) translate([x + (l ? 0 : -jp_d - 3), c - jp_a - 3, cab_z0 - panel_t - 2]) cube([jp_d + 3, 2 * jp_a + 6, panel_t + 4]);
module js_back_solid() for (l = [true, false]) let (x = l ? cab_x0 + wt : cab_x1 - wt) jp_places_z() translate([x + (l ? 0 : -jp_d - 3), back_y0 - 1, -jp_a - 3]) cube([jp_d + 3, panel_t + 2, 2 * jp_a + 6]);
module jp_places_z() let (n = len(xj_wk)) for (i = [0 : n - 1]) translate([0, 0, jp_c(i, n)]) children();

// ---- lugs between back and top or bottom. Section (a, w): a to the rear from the back's inner face, w up (or down) from the panel's
jl_l = 8; function jl_t() = len(jp_mid(1)) + len(jp_mid(-1)) > 0 ? 25 : 8.5;      // their length; how far the panel is pushed home (clear of the walls' posts, or of their blocks)
jl_g = 0.15; jl_m = 3;                  // how far off to the right it may be when it is hung on
function jl_x(top) = [for (x = [gw - (jl_t() > 20 ? 14 : 0) - (top ? 20 : 30) : -84 : jl_t() > 20 ? 16 : 0.5]) x];        // (top and bottom: other places, so neither fits the other's edge)
module jl_lug_2d() polygon([[0, 2.4], [2.3, 2.4], [2.3, 4.2], [4.3, 4.2], [4.3, -1], [6.2, -1], [6.2, 5.0], [5.2, 6], [1.1, 6], [0, 4.9]]);
module jl_tongue_2d() polygon([[-1, 0], [3.9, 0], [3.9, 3.6], [3.6, 3.9], [2.8, 3.9], [2.5, 3.6], [2.5, 2.4 - jl_g], [-1, 2.4 - jl_g]]);
module jl_line_b(g) xe_line_b(panel_t, panel_t, 0, g);
jl_e = 0.12;                            // each side of the 45 degree seam
module jl_top_cut(top) { xe_along(cab_x0 - 1, cab_x1 + 1) jl_line_b(jl_e);
    for (x = jl_x(top)) { xe_along(x - jl_t() - jl_m - 0.4, x + jl_l + 0.35) translate([-0.3, -1]) square([6.8, 7.4]);
        hull() for (k = [0, 1]) xe_along(x - jl_t() - jl_m - 0.4 - k * 1.2, x - 0.4 + k * 0.3) translate([-0.3 - k * 1.2, -0.01 - (k ? 0 : -1.2)]) square([5, 0.01]); } }
module jl_top_add(top) for (x = jl_x(top)) { xe_along(x, x + jl_l) jl_tongue_2d(); xe_along(x - 0.02, x + jl_l + 0.4) translate([-0.4, 0]) square([0.4, 2.4 - jl_g]); }
// (the back: its edge frame is the other way round: v up, w to the rear)
module jl_back_cut(top) { xe_swap() xe_along(cab_x0 - 1, cab_x1 + 1) difference() { translate([-1, -0.01]) square([60, 60]); polygon([[jl_e, 0], [60, 60 - jl_e], [60, -1], [-1, -1], [-1, 0]]); }
    for (x = [cab_x0 - 1, cab_x1 - wt + xw_sk - xw_end]) translate([x, 0.01, -1]) cube([wt - xw_sk + xw_end + 1, 20, 20]);      // (the corner is the wall's)
    for (x = jl_x(top)) xe_swap() xe_along(x - 0.35, x + jl_l + jl_t() + jl_m + 0.5) translate([-1, -0.2]) square([5.3, 20]); }
module jl_back_add(top) for (x = jl_x(top)) xe_swap() { xe_along(x, x + jl_l - 1.5) jl_lug_2d(); for (i = [0 : 4]) xe_along(x + jl_l - 1.6, x + jl_l - 1.5 + 0.3 * (i + 1)) offset(delta = -0.12 * (i + 1)) jl_lug_2d(); }

// ---- what the walls, top, bottom and back get (called from lib/joints_cabinet.scad)
module js_each() let (Q = xj_of($e), n = len(Q)) for (i = [0 : 1 : n - 1]) let ($q = Q[i], $hk = js_hook(i, n), $c = xc_p(Q[i][2][0]), $bh = Q[i][2][1]) children();
module js_wall_cut() xw_edges() if (js_new($e)) js_each() if ($hk) xe_at($q[0]) xa_socket($c, hang = true, droop = xw_droop);
module js_wall_add() if ($xt < 2) xw_edges() if (js_new($e)) { js_each() { xe_at($q[0]) difference() { jb_block(jb_a, $bh); if ($hk) xa_socket($c, hang = true, droop = xw_droop); }
        if ($e != 0 && js_small($e, $q)) xe_at($q[0] + jb_side($q) * jb_s) jb_block(jb_sa, $bh); }
    jp_places() jp_post(); }
module js_panel_cut(e) { js_each() { xe_at($q[0]) { jb_pocket(jb_a, $bh); if ($hk) xa_own_cut($c, hi = $c[5] + 0.4, v1 = $c[2]); }
        if (e != 0 && js_small(e, $q)) xe_at($q[0] + jb_side($q) * jb_s) jb_pocket(jb_sa, $bh); }
    jp_places() jp_hole(); }
module js_panel_add(e) xp_walls(e) { js_each() if ($hk) xe_at($q[0]) xa_tines($c, ph = $c[5] + 0.41); if ($xt < 2) jp_places() jp_tongue(); }
function js_small(e, q) = let (u = q[0] + jb_side(q) * jb_s) len([for (c = jp_mid(e)) if (abs(c - u) < 15) 1]) == 0;       // (a post stands there instead)

// ---- DRAWER. BOTTOM, then BACK, then LEFT and RIGHT (straight from the side), then FRONT.
// The bottom's blocks have the same outlines as ever (lib/panel_keys.scad), without squash ribs. Over them each wall has a flat spring as long as three fingers are wide, cut free by a
// slit that hides behind the bottom's edge. A low hump in its middle presses the block down: no play between a wall and the bottom, on any printer.
// The bottom lies 2.5 mm lower than the walls when all stand on a table. The blocks' noses and the slanted lower lips of their pockets lift it by themselves.
jd_h = min(9, floor_t - fl_z0 - 3.25);         // the blocks' height
jd_c = 0.35;                            // from there to the spring
jd_t = 1.5; jd_slit = 0.75; jd_L = 34;  // the spring's thickness, the slit over it, its length
jd_hump = 0.35;                         // how far the hump bends it at rest; 0.5 while the block passes under it
jd_step = 3.2;                          // the block's top is 0.8 lower up to here: its edge comes to rest on the hump's rear slope, which draws the wall on
jd_n = 1.5; jd_ns = 2.0; jd_nt = 0.8;   // the nose: length and rise, narrower on either side, lower
jd_lip = floor_rise < side_drop + 0.01 && !covered_drawers && !low_on ? 1.4 : 0.4;        // the lower lip slants down by this much
jd_fl = 1.2;                            // the pockets' mouths
function jd_lines(n) = n > 1 ? [for (k = [1 : n - 1]) if (min(k, n - k) % 2 == 1) k * gu] : [gu / 2];      // the grid lines with hooks: the first, the last, every other between
module jd_block(b) let (h = jd_h, r = gb_r, n = jd_n) difference() { gb_loft([[-0.5, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [jd_step, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [r - n, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [r, kp_sec(b[0] + jd_ns, b[1] - jd_ns, b[2] > 0 ? b[2] - 1 : 0, b[3] > 0 ? b[3] - 1 : 0, n, h - jd_nt)]]); if ($e_n > 1) translate([b[0] - 1, 0.5, h - 0.8]) cube([b[1] - b[0] + 2, jd_step - 0.5, 2]); }
module jd_pocket(b) let (H = jd_h + jd_c, f0 = b[5] > kp_fo ? jd_fl : b[5], f1 = b[6] > kp_fo ? jd_fl : b[6], P = kp_psec(b[0], b[1], b[2], b[3], H)) {
    gb_loft([[-1, kp_psec(b[0], b[1], b[2], b[3], H, f0, f1)], [0, kp_psec(b[0], b[1], b[2], b[3], H, f0, f1)], [1.2, P], [gb_d, P]]);
    hull() for (v = [[-1, jd_lip], [0, jd_lip], [jd_lip, 0]]) translate([b[0] + max(b[2], 0.3), v[0], -gb_b - v[1]]) cube([b[1] - b[0] - max(b[2], 0.3) - max(b[3], 0.3), 0.01, 1]); }
// the springs of an edge: [middle, half length, thickness, hump]
function jd_springs(e, n) = n == 1 ? [[gu / 2, 19, 1.6, 0]] : [for (k = [0 : n - 1]) if (n < 5 || min(k, n - 1 - k) % 2 == 0) let (one = kp_kind(e, n, k) == 1, c = one ? gu / 2 + (e == 2 && k == 0 ? 3 : 0) : k == n - 1 ? (kp_2[0] + kp_2[1]) / 2 : gu - (kp_2[0] + kp_2[1]) / 2) [k * gu + c, jd_L / 2, jd_t, jd_hump]];
function jd_humps(e, n) = n == 1 ? let (q = kp_cell(kp_kind(e, 1, 0), true, true, 0, 0, gb_r), i = len(q) > 2 ? 1 : 0, c = (q[i][0] + q[i][1]) / 2) [c, gu - c] : [for (s = jd_springs(e, n)) s[0]];
module jd_blk(e, n, p) translate([0, 0, fl_z0]) { let (E = kp_edge(e, n)) if (!p) for (b = E) let ($e_n = n) jd_block(b); else {
    difference() { union() { for (b = E) jd_pocket(b); for (s = jd_springs(e, n)) translate([s[0] - s[1], -1, jd_h + jd_c + s[2]]) { cube([2 * s[1], 1 + gb_d, jd_slit]); } }
        if (n > 1 && jd_hump > 0) for (x = jd_humps(e, n)) let (z = jd_h + jd_c, d = jd_c + jd_hump, p = d + 0.15) translate([x - 4, 0, z]) rotate([90, 0, 90]) linear_extrude(8) polygon([[0.5, 0.1], [0.5, 0], [1.5, -p], [jd_step - 0.65, -p], [jd_step - 0.65 + p / 0.466, 0], [jd_step - 0.65 + p / 0.466, 0.1]]);
        if (n == 1) for (x = jd_humps(e, n)) let (z = jd_h + jd_c, d = jd_c + (jd_hump > 0 ? 0.2 : -0.35)) if (d > 0) hull() { translate([x - 3.5, 0.6, z]) cube([7, gb_d, 0.02]); translate([x - 1.5, 2.2, z - d]) cube([3, gb_d - 2.2, d]); } } } }
// the back's ends: solid blocks in closed pockets of the sides. The strip behind them carries what pushes the back rearward; their hooks are not needed any more
jd_rear = 2.2; jd_e = 0.15;             // that strip; room in front of and behind a block
module jd_ends() for (b = xk_b()) let (h = xk_bh(b[1]), y1 = bt - jd_rear - jd_e) { translate([-1.2, gd, b[0]]) cube([1.7, y1, h]); hull() { translate([-1.2, gd, b[0]]) cube([0.1, y1, h]); translate([-xk_pr, gd, b[0] + 0.9]) cube([0.1, y1 - 0.9, h - 1.8]); } }
module jd_holes() let (B = xk_b()) for (i = [0 : len(B) - 1]) translate([0, gd - jd_e, B[i][0] - xd_e]) let (h = xk_bh(B[i][1]) + 2 * xd_e, d = bt - jd_rear + jd_e) { translate([-xk_pd, 0, 0]) cube([xk_pd + 1, d, h]); hull() { translate([-0.9, 0, 0]) cube([0.1, d, h]); translate([0, -0.6, -0.4]) cube([0.1, d + 1.2, h + 0.8]); } }
// the sides' ribs in the front (lib/joints_drawer.scad, xy_keys): longer than the hooks, so they find their pockets first
js_xr = 6.9; js_xd = 7.5; js_xh = 6.4;  // their reach, their pockets' depth, the depth of the hooks' sockets
// The tallest rib is pressed inward by an upright flat spring of the front, hidden behind the side: the front sits tight on both sides and does not nod. Same step and hump as on the bottom
jf_t = 1.2; jf_c = 0.3; jf_s = 0.7; jf_d = 0.35; jf_L = 14;         // thickness; from the rib to the spring; the slit behind it; how far it is bent at rest; half its length
function jf_q() = let (Q = xy_z(), m = max([for (q = Q) q[1] - q[0]])) [for (q = Q) if (q[1] - q[0] >= m - 1e-6) q][0];
function jf_z(q) = let (c = (q[0] + q[1]) / 2, a = face_z0 + 3.5, b = face_z0 + drawer_face_height() - 3.5) [max(a, c - jf_L), min(b, c + jf_L)];
module js_front_cut() let (q = jf_q(), z = jf_z(q), x = -xh_t - 0.2) for (k = [[x - jf_t - jf_s, jf_s], [x - 0.01, 0.6]]) translate([k[0], -js_xd, z[0]]) cube([k[1], js_xd + 1, z[1] - z[0]]);
module js_front_hump() if (jd_hump > 0) let (q = jf_q(), c = (q[0] + q[1]) / 2, l = min(3, (q[1] - q[0]) / 2 - 0.2), x = -xh_t - 0.2, p = jf_c + jf_d + 0.15) translate([x, 0, c - l]) linear_extrude(2 * l) polygon([[-0.1, -0.5], [0, -0.5], [p, -1.5], [p, -jd_step + 0.65], [0, -jd_step + 0.65 - p / 0.466], [-0.1, -jd_step + 0.65 - p / 0.466]]);
module js_rib(w, q) difference() { js_rib0(w, q); if (q == jf_q()) translate([-w - 1, -jd_step, q[0] - 1]) cube([1.8, jd_step + 0.01, q[1] - q[0] + 2]); }
module js_rib0(w, q) let (h = q[1] - q[0], e = min(1.2, max(0, (h - 1.2) / 2))) hull() { translate([-w, -js_xr + 2.6, q[0]]) cube([w, js_xr - 1.1, h]); translate([-max(1.2, w - 1.2), -js_xr, q[0] + e]) cube([max(0.8, w - 2.0), 0.1, h - 2 * e]); }
module js_rib_hole(w, q) { translate([-w - 0.2, -js_xd, q[0] - xy_e]) cube([w + 0.35, js_xd + 1, q[1] - q[0] + 2 * xy_e]); hull() { translate([-w - 0.2, -0.9, q[0] - xy_e]) cube([w + 0.35, 1, q[1] - q[0] + 2 * xy_e]); let (o = q == jf_q() ? 0.2 : 1.2) translate([-w - o, -0.01, q[0] - xy_e - 0.5]) cube([w + o + 0.25, 1, q[1] - q[0] + 2 * xy_e + 1]); } }
// ---- taking it apart: a small clip for every pair of hooks. Its two wedges go in from inside, between a hook's head and the panel, press the pair together and stay there by themselves.
// With a clip in every pair of a wall (or of a drawer's front) the panel comes off by hand; the springy tongues only click back. The bottom's hooks in the drawer have their holes underneath, as before
module js_clip(S, g, h, go) let (o = S + g - 0.05, z = min(h - 0.3, 4.3)) { linear_extrude(1.1) for (m = [0, 1]) mirror([m, 0]) polygon([[o, -0.01], [o, z - 0.4], [o - 0.25, z], [S - 0.35, z], [S - go - 0.1, z - 2.6], [S - go - 0.1, -0.01]]);
    translate([-S - 1.5, -13, 0]) cube([2 * S + 3, 13, 1.1]); translate([-S - 1.5, -13, 0]) cube([2 * S + 3, 8, 3]); }
module js_clips() { for (i = [0 : 5]) translate([(i % 3) * 15, floor(i / 3) * 21, 0]) js_clip(xa_S(xc_p0), xa_x, 4.8, xa_b - xa_fit + 0.1); let (c = xh_c(5)) for (i = [0 : 3]) translate([47 + (i % 2) * 17, floor(i / 2) * 21, 0]) js_clip(xf_S(c), xf_x, xh_t - 1.5, xf_b - xc_fit + 0.1); }

// for the checks: where the hooks and springs are: [kind, place, the way the outer part leaves, ...]
if (js_say) { for (l = [true, false]) let (x = l ? cab_x0 + wt : cab_x1 - wt, V = l ? -1 : 1) for (e = [1, -1, 0]) let (Q = xj_of(e), n = len(Q), P = e > 0 ? "cabinet_top" : e < 0 ? "cabinet_bottom" : "cabinet_back", S = l ? "cabinet_side_left" : "cabinet_side_right")
        { for (i = [0 : 1 : n - 1]) { if (!js || js_hook(i, n)) echo("HOOK", P, S, e == 0 ? [x + V * 5, back_y0 + 2.4, Q[i][0]] : [x + V * 5, Q[i][0], (e > 0 ? cab_z1 : cab_z0) + e * 2.4], [V, 0, 0]);
            if (!js) echo("HOOK", P, S, e == 0 ? [x + V * 3, back_y0 + 4, Q[i][1]] : [x + V * 3, Q[i][1], (e > 0 ? cab_z1 : cab_z0) + e * 4], e == 0 ? [0, -1, 0] : [0, 0, -e]); }
          if (js) for (c = jp_at_(e)) echo("POST", P, S, e == 0 ? [x - V * 11, back_y0 + 2.7, c] : [x - V * 11, c, (e > 0 ? cab_z1 : cab_z0) + e * 2.7], [V, 0, 0], e == 0 ? [0, 1, 0] : [0, 0, e]); }
    if (!js) for (t = [1, -1], q = [t > 0 ? xj_kt : xj_kb], P = [t > 0 ? "cabinet_top" : "cabinet_bottom"]) { for (x = q[0]) echo("HOOK", "cabinet_back", P, [x, back_y0 + 2.4, (t > 0 ? cab_z1 : cab_z0) + t * 4], [0, 0, t]); for (x = q[1]) echo("HOOK", P, "cabinet_back", [x, back_y0 + 4, (t > 0 ? cab_z1 : cab_z0) + t * 2.4], [0, 1, 0]); }
    for (y = xj_dy, r = [0, 1]) echo("FHOOK", "drawer_floor", r ? "drawer_side_right" : "drawer_side_left", [r ? gw + 4 : -4, y, 1.6], [r ? 1 : -1, 0, 0]);
    for (x = xj_dx, r = [0, 1]) echo("FHOOK", "drawer_floor", r ? "drawer_back" : "drawer_face", [x, r ? gd + 4 : -4, 1.6], [0, r ? 1 : -1, 0]);
    for (q = xd_face_z(), r = [0, 1]) echo("FHOOK", r ? "drawer_side_right" : "drawer_side_left", "drawer_face", [r ? gw + 1.5 : -1.5, -4, q[0]], [0, -1, 0]);
    for (b = xk_b(), r = [0, 1]) { echo("ARM", "drawer_back", r ? "drawer_side_right" : "drawer_side_left", [r ? gw + 1.6 : -1.6, gd + 2.7, b[0] + xk_a(b[1]) - 2], [r ? 1 : -1, 0, 0]); if (!js) echo("FHOOK", r ? "drawer_side_right" : "drawer_side_left", "drawer_back", [r ? gw + 1.5 : -1.5, gd + 4, b[0] + xk_bh(b[1]) / 2], [0, 1, 0]); }
    if (js) { for (r = [0, 1]) let (q = jf_q()) echo("FBAR", r ? "drawer_side_right" : "drawer_side_left", "drawer_face", [r ? gw + 4.4 : -4.4, -3.4, (q[0] + q[1]) / 2], [0, -1, 0], [r ? 1 : -1, 0, 0]);
        for (s = jd_springs(2, grid_depth), r = [0, 1]) echo("BAR", "drawer_floor", r ? "drawer_side_right" : "drawer_side_left", [r ? gw + 3.4 : -3.4, s[0], fl_z0 + jd_h], [r ? 1 : -1, 0, 0]);
        for (e = [0, 1], s = jd_springs(e, grid_width)) echo("BAR", "drawer_floor", e ? "drawer_back" : "drawer_face", [s[0], e ? gd + 3.4 : -3.4, fl_z0 + jd_h], [0, e ? 1 : -1, 0]); } }
js_say = false;
