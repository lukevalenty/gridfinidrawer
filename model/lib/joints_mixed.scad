// joint_style = "mixed": on every edge the joint that does best there. EXPERIMENTAL, not printed yet. Included by gridfinidrawer.scad.
//
// (Numbers are written as a fraction where the page's reader would take them for a setting.)
// Drawer, in this order: BOTTOM, LEFT, RIGHT, BACK, FRONT.
//   bottom - sides    SHORT SLIDE. Lugs of the bottom go straight into windows of the side; then the side is pushed forward by mj_S (1 cm, however deep the drawer is),
//                     and a lip of the side stands in a groove of every lug. Nothing bends. The back, and then the front, keep the side from sliding out again.
//   back, front       today's hooks, all of them (lib/joints_drawer.scad), with their guide blocks. The short ribs in the pockets only touch, they are not squashed (gb_sq = 0): solid on solid in the last 2 mm, at a few places.
// Nothing stays bent or squeezed when it is closed.
//
// THE LUG. Seen from the drawer's front, u to the rear, v out of the bottom's edge into the side, w up:
//      a slab as thick as the bottom allows, and at its outer end a ridge that stands up. The side's lip hangs down behind the ridge.
//      Both parts print flat and without supports: the ridge grows upward, the lip is the side's first layers. The ridge leans in a little (1:mj_k), so pulling draws the side down and in.
//      Its rear end has a 45 degree shoulder (as every block here): the drawer's weight stands on it.
// Front half of the drawer: ONE wide lug in a cell, rear half: TWO small ones. So a side does not go on shifted by a cell or turned round.
mj = joint_style == "mixed";
jt_z0 = floor_flush ? df_z0 + 2.6 : fl_z0;          // the lower edge of the joints round the drawer's bottom (flush: 2.6 over the bed, whole layers, on supports)
mj_gap = joint_style == "solid" ? sd_g(0.16) : 0.3 - 2 * jfs;      // (solid: until the bottom drops, the lean of lip and ridge gives 0.2 more; first print: the slide itself was easy, the closed joint had too much play)
 mj_ey = (joint_style == "solid" ? 0.1 : 0.05) - 2 * joint_fit; mj_ea = mj_ey + (joint_style == "solid" ? 0.1 : 0.15);                         // room between two faces that both print as outlines: it goes together on a printer that prints every face 0.15 mm too fat
mj_S = 20 / 2;                            // the way it slides
mj_1 = [[21.7, 37.7]]; mj_2 = [[9.0, 16.0], [28.7, 35.7]];      // a cell's lugs: ONE, TWO [front end, rear end]
mj_0 = [each [[21.7, 39.3]]];                  // the foremost one is wider than any other window: a side a whole cell too far forward does not go on
mj_v = [1.8, 5.5]; mj_k = 4;            // the lip's thickness where it leaves the side; the lug's reach; the lean
mj_ld = floor((floor_t - 1.9 - jt_z0) / 0.2 + 0.01) * 0.2 < 7.1 ? 0.4 : 2.4;      // how long the lip's beveled front end is
mj_thin = floor((floor_t - 1.9 - jt_z0) / 0.2 + 0.01) * 0.2 < 7.1;      // a bottom thinner than usual
mj_d = mj_thin ? 0.4 : 0.8;              // THE DROP. While the side slides, the bottom rides this much higher on the windows' floor, with 0.4 of room round the lip. At the end it falls
                                        // behind a step: that is felt, it holds the side from sliding back by solid plastic, and the lean takes half of the room away
function mj_g(h) = min(3.2, h - 2.2);         // the groove's depth ...
function mj_e(h) = mj_g(h) - mj_d - 0.2;            // ... and how much of it the lip fills
function mj_p(q) = q[1] - q[0] > 10 ? (mj_thin ? 0.4 : 1) : 3;                            // the shoulder
function mj_h() = min(9, floor((floor_t - 1.9 - jt_z0) / 0.2 + 0.01) * 0.2) - mj_d;
// (the wide ones are so much lower that no small one gets into a wide window: a side turned round does not go on. A thin bottom has less height: there the drop is half as high, and so is this)
// (and a wide one has its lower front corner cut off, more than its shoulder at the rear, and the window is filled there: turned round it does not go in either)
function mj_c(q) = q[1] - q[0] > 10 ? min(5, mj_hq(q) - 0.2) : 0.3;      // (a small one: just a bevel, so it also drops in when it is printed fat)
function mj_hq(q) = let (h = mj_h()) q[1] - q[0] > 10 ? h - (mj_thin ? 1.2 : 1.6) : h;
function mj_at() = [for (k = [0 : grid_depth - 1], q = kp_kind(2, grid_depth, k) != 1 ? mj_2 : k == 0 && grid_depth > 2 ? mj_0 : mj_1) [q[0] + k * gu, q[1] + k * gu]];
module mj_run(a, b) translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) children();      // a section (v, w) from u = a to b
function mj_t(d) = mj_v[0] + d / mj_k;  // the lip's thickness, d below the lug's top
// the lug. g: room between lip and ridge
module mj_lug(q) let (h = mj_hq(q), g = mj_gap, R = mj_v[1], a = q[0], b = q[1], z = h - mj_g(h)) difference() {
    intersection() {
        mj_run(a, b) polygon([[-0.5, 0], [R - 0.8, 0], [R, 0.8], [R, h - 0.8], [R - 0.8, h], [mj_t(0) + g, h], [mj_t(mj_g(h)) + g, z], [0.3, z], [-0.01, z + 0.3], [-0.01, h], [-0.5, h]]);
        // its ends: the shoulder at the rear, a taper at the front; both find the window
        translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(40) let (c = mj_c(q)) polygon([[a + c, 0], [b - mj_p(q), 0], [b, mj_p(q)], [b, h], [a, h], [a, c]]);
        linear_extrude(40, center = true) polygon([[a, -1], [a, R - 1.6], [a + 1.6, R], [b - 1.6, R], [b, R - 1.6], [b, -1]]);
    }
    // the groove is wider where the lip comes in (from the rear: the side slides forward)
    hull() { mj_run(b - 2.5, b - 2.49) mj_free(g, 0, h); mj_run(b, b + 0.1) mj_free(g, 0.5, h); }
}
module mj_free(g, x, h) polygon([[0, h + 1], [mj_t(-1) + g + x, h + 1], [mj_t(mj_g(h)) + g + x, h - mj_g(h)], [0.3, h - mj_g(h)], [0, h - mj_g(h) + 0.3]]);
// the side's hollow for it: the window (the way straight in) and the room under the lip
module mj_room(q) let (h = mj_hq(q), a = q[0], b = q[1], e = mj_gap, s = mj_ey * sqrt(2), D = mj_v[1] + 0.7, H = h + e + mj_d, z = h - mj_e(h), sl = mj_thin && b - a > 10 ? 0.25 : 0.4, w0 = a - mj_S - sl, w1 = b - mj_S + sl) {
    // window: its floor is mj_d higher, up to the step. Its mouth is wider all round
    let (c = (q[1] - q[0] > 10 ? mj_c(q) - 0.2 : 0), z0 = mj_d - gb_b) translate([0, D, 0]) rotate([90, 0, 0]) linear_extrude(D + 1) polygon([[w0, z0 + c], [w0 + c, z0], [w1, z0], [w1, H], [w0, H]]);
    translate([a - mj_ea, -1, -gb_b]) cube([max(0.1, w1 - a + mj_ea), D + 1, 1.5]);
    let (c = (q[1] - q[0] > 10 ? mj_c(q) - 0.2 : 0), z0 = mj_d - gb_b) for (k = [0 : 5]) let (m = 1.2 * (1 - k / 6), n = m * 0.7) translate([0, (k + 1) * 0.2, 0]) rotate([90, 0, 0]) linear_extrude(0.21) polygon([[w0 - m, z0 + c - n], [w0 + c - m, z0 - n], [w1 + m, z0 - n], [w1 + m, H + n], [w0 - m, H + n]]);
    // under the lip. The lip's outer face in steps of a layer; its front end starts thin, so it finds the groove
    difference() {
        intersection() { translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(40) polygon([[max(w1, a - mj_ea) - 0.01, -gb_b], [b - mj_p(q) + s - gb_b, -gb_b], [b + mj_ey, mj_p(q) + mj_ey - s], [b + mj_ey, H], [w1 - 0.01, H], [w1 - 0.01, mj_d - gb_b], [max(w1, a - mj_ea) - 0.01, mj_d - gb_b]]); translate([0, -1, -5]) cube([500, D + 1, 50]); }
        mj_run(w1 - 1, b + 5) polygon(concat([[-2, H + 1], [-2, z + 2.6], [0.6, z]], let (n = max(0, ceil(mj_e(h) / 0.8 - 0.01) - 1)) [for (j = [n : -1 : 0], k = [0, 1]) [mj_v[0] + 0.2 * j, k == 0 && j == n ? z : h - 0.8 * (k == 0 ? j + 1 : j)]], [[mj_v[0], H + 1]]));
    }
    hull() { mj_run(w1 - 0.02, w1 - 0.01) polygon([[mj_thin ? 1.4 : 1.0, z - 0.01], [mj_thin ? 1.4 : 1.0, H], [D, H], [D, z - 0.01]]); mj_run(w1 + mj_ld, w1 + mj_ld + 0.01) polygon([[mj_t(mj_g(h)), z - 0.01], [mj_t(mj_g(h)), H], [D, H], [D, z - 0.01]]); }
    hull() { mj_run(w1 - 0.02, w1 - 0.01) translate([-1, 1]) square([D + 1, z - (mj_thin ? 0.9 : 0.2)]); mj_run(w1 + mj_ld, w1 + mj_ld + 0.01) translate([-1, 1]) square([D + 1, z - 1]); }
}
module mj_side_lugs(p) translate([0, 0, jt_z0]) for (q = mj_at()) if (p) mj_room(q); else mj_lug(q);

// ---- the gauge for joint_fit: a finger, and eleven slots with room from 0.45 (1) to -0.55 mm (11) as drawn. The highest number the finger still goes into by hand is the printer's: 5 is a
// printer that prints true, joint_fit = (number - 5) / 40. Finger and slot have two faces each, so 0.1 of room is 0.025 a face
module mj_gauge() { p = 17; n = 11;
    difference() { translate([0, 0, 0]) cube([n * 9 + 3, p, 6]); for (i = [1 : n]) let (r = 0.05 - 0.1 * (i - 5)) translate([i * 9 - 3, p + 0.01, 0]) {
        translate([-2 - r / 2, -10, -1]) cube([4 + r, 11, 8]); translate([0, 0, 3]) rotate([90, 0, 0]) linear_extrude(1.6, scale = [(4 + r) / 6, 1]) square([6, 9], center = true);
        translate([0, -13.5, 5.5]) linear_extrude(1) text(str(i), size = 4, font = "Liberation Sans:style=Bold", halign = "center", valign = "center"); } }
    translate([0, -16, 0]) { translate([0, 0, 0]) cube([26, 10, 6]); translate([25.9, 3, 0]) linear_extrude(6) polygon([[0, 0], [10.4, 0], [11, 0.6], [11, 3.4], [10.4, 4], [0, 4]]); } }
