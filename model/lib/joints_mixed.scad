// joint_style = "mixed": on every edge the joint that does best there. EXPERIMENTAL, not printed yet. Included by gridfinidrawer.scad.
//
// Drawer, in this order: BOTTOM, LEFT, RIGHT, BACK, FRONT.
//   bottom - sides    SHORT SLIDE. Lugs of the bottom go straight into windows of the side; then the side is pushed forward by mj_S (1 cm, however deep the drawer is),
//                     and a lip of the side stands in a groove of every lug. Nothing bends. The back, and then the front, keep the side from sliding out again.
//   back, front       today's hooks, all of them (lib/joints_drawer.scad), between solid blocks that find the place (lib/joints_snaps.scad: jd_). No ribs that are squashed.
// Nothing stays bent or squeezed when it is closed.
//
// THE LUG. Seen from the drawer's front, u to the rear, v out of the bottom's edge into the side, w up:
//      a slab as thick as the bottom allows, and at its outer end a ridge that stands up. The side's lip hangs down behind the ridge.
//      Both parts print flat and without supports: the ridge grows upward, the lip is the side's first layers. The ridge leans in a little (1:mj_k), so pulling draws the side down and in.
//      Its rear end has a 45 degree shoulder (as every block here): the drawer's weight stands on it.
// Front half of the drawer: ONE wide lug in a cell, rear half: TWO small ones. So a side does not go on shifted by a cell or turned round.
mj = joint_style == "mixed";
mj_S = 10;                              // the way it slides
mj_1 = [[21.7, 37.7]]; mj_2 = [[9.0, 16.0], [28.7, 35.7]];      // a cell's lugs: ONE, TWO [front end, rear end]
mj_v = [1.8, 5.5]; mj_k = 4;            // the lip's thickness where it leaves the side; the lug's reach; the lean
mj_d = 0.8;                             // THE DROP. While the side slides, the bottom rides this much higher on the windows' floor, with 0.4 of room round the lip. At the end it falls
                                        // behind a step: that is felt, it holds the side from sliding back by solid plastic, and the lean takes half of the room away
function mj_g() = min(3.2, mj_h() - 2.2);         // the groove's depth ...
function mj_e() = mj_g() - mj_d - 0.2;            // ... and how much of it the lip fills
mj_p = 3.0;                             // the shoulder
function mj_h() = min(9, floor((floor_t - 1.9 - fl_z0) / 0.2 + 0.01) * 0.2) - mj_d;
function mj_at() = [for (k = [0 : grid_depth - 1], q = kp_kind(2, grid_depth, k) == 1 ? mj_1 : mj_2) [q[0] + k * gu, q[1] + k * gu]];
module mj_run(a, b) translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) children();      // a section (v, w) from u = a to b
function mj_t(d) = mj_v[0] + d / mj_k;  // the lip's thickness, d below the lug's top
// the lug. g: room between lip and ridge
module mj_lug(q) let (h = mj_h(), g = jg2(), R = mj_v[1], a = q[0], b = q[1], z = h - mj_g()) difference() {
    intersection() {
        mj_run(a, b) polygon([[-0.5, 0], [R - 0.8, 0], [R, 0.8], [R, h - 0.8], [R - 0.8, h], [mj_t(0) + g, h], [mj_t(mj_g()) + g, z], [0.3, z], [-0.01, z + 0.3], [-0.01, h], [-0.5, h]]);
        // its ends: the shoulder at the rear, a taper at the front; both find the window
        translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(40) polygon([[a, 0], [b - mj_p, 0], [b, mj_p], [b, h], [a, h]]);
        linear_extrude(40, center = true) polygon([[a, -1], [a, R - 1.6], [a + 1.6, R], [b - 1.6, R], [b, R - 1.6], [b, -1]]);
    }
    // the groove is wider where the lip comes in (from the rear: the side slides forward)
    hull() { mj_run(b - 2.5, b - 2.49) mj_free(g, 0); mj_run(b, b + 0.1) mj_free(g, 0.5); }
}
module mj_free(g, x) let (h = mj_h()) polygon([[0, h + 1], [mj_t(-1) + g + x, h + 1], [mj_t(mj_g()) + g + x, h - mj_g()], [0.3, h - mj_g()], [0, h - mj_g() + 0.3]]);
// the side's hollow for it: the window (the way straight in) and the room under the lip
module mj_room(q) let (h = mj_h(), a = q[0], b = q[1], e = jg2(), s = jg1() * sqrt(2), D = mj_v[1] + 0.7, H = h + e + mj_d, z = h - mj_e(), w0 = a - mj_S - 0.4, w1 = b - mj_S + 0.4) {
    // window: its floor is mj_d higher, up to the step. Its mouth is wider all round
    translate([w0, -1, mj_d - gb_b]) cube([w1 - w0, D + 1, H + gb_b - mj_d]);
    translate([a - e / 2, -1, -gb_b]) cube([max(0.1, w1 - a + e / 2), D + 1, 2]);
    hull() { translate([w0 - 1.2, -0.02, mj_d - gb_b - 0.8]) cube([w1 - w0 + 2.4, 0.01, H + gb_b - mj_d + 1.7]); translate([w0, 1.2, mj_d - gb_b]) cube([w1 - w0, 0.01, H + gb_b - mj_d]); }
    // under the lip. The lip's outer face in steps of a layer; its front end starts thin, so it finds the groove
    difference() {
        intersection() { translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(40) polygon([[max(w1, a - e / 2) - 0.01, -gb_b], [b - mj_p + s - gb_b, -gb_b], [b + e / 2, mj_p + e / 2 - s], [b + e / 2, H], [w1 - 0.01, H], [w1 - 0.01, mj_d - gb_b], [max(w1, a - e / 2) - 0.01, mj_d - gb_b]]); translate([0, -1, -5]) cube([500, D + 1, 50]); }
        mj_run(w1 - 1, b + 5) polygon(concat([[-2, H + 1], [-2, z + 2.6], [0.6, z]], let (n = max(0, ceil(mj_e() / 0.8 - 0.01) - 1)) [for (j = [n : -1 : 0], k = [0, 1]) [mj_v[0] + 0.2 * j, k == 0 && j == n ? z : h - 0.8 * (k == 0 ? j + 1 : j)]], [[mj_v[0], H + 1]]));
    }
    hull() { mj_run(w1 - 0.02, w1 - 0.01) polygon([[1.0, z - 0.01], [1.0, H], [D, H], [D, z - 0.01]]); mj_run(w1 + 2.4, w1 + 2.41) polygon([[mj_t(mj_g()), z - 0.01], [mj_t(mj_g()), H], [D, H], [D, z - 0.01]]); }
    hull() { mj_run(w1 - 0.02, w1 - 0.01) translate([-1, 1]) square([D + 1, z - 0.2]); mj_run(w1 + 2.4, w1 + 2.41) translate([-1, 1]) square([D + 1, z - 1]); }
}
module mj_side_lugs(p) translate([0, 0, fl_z0]) for (q = mj_at()) if (p) mj_room(q); else mj_lug(q);
