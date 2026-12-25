// The swing arm, printed in place: arm, hinge and front come off the bed as one. Included by lib/one_layer_pull.scad. Origin: middle of the front's outer face, -y outward, z = 0 the bed.
// A band along the front: its middle part is the arm. After it comes a rocker: press its outer end (the button), and its long toe behind the arm pushes the arm out. It turns on a thin web, no hinge.
// Hinge: the arm is a fork (a cheek on the bed, a cheek on top, a post between), the front's eye lies between the cheeks. Nothing can come off.
// The pull goes through the post, whichever way the hand pulls.
// The band is as high as the front and lies flat on the print bed with it; the pencils' room behind the front stays as it is.
// No click: the friction in the hinge holds the arm where it is.
/* [Hidden] */
ma_H = 10;                              // the band: as high as the front, ma_D out (lib/one_layer_sizes.scad)
ma_y = -4.4; ma_R = 5.6;                // hinge: its middle, its round
ma_pr = 3.3;                            // post
ma_g = 0.3;                             // room round the post, eye and arm (sideways)
ma_z = [2.8, 3.2, 6.8, 7.2];            // cheek, 0.4 room, eye, 0.4 room, cheek
ma_L = 48;                              // hinge to the arm's end
ma_bk = 0.6;                            // arm's back to the front
ma_rx = 60; ma_rt = 0.8; ma_ry = -8.4;  // rocker: its web's place, thickness, and how far out it reaches
ma_re = 83;                             // its outer end
ma_rtoe = 22;                           // the toe's end
function ma_x0(W) = -min(W / 2 - 3, 72);
module ma_c(r) translate([0, ma_y]) circle(r, $fn = 72);
module ma_rnd(r) offset(-r) offset(r) offset(r) offset(-r) children();
// the arm from above (hinge at x = 0, arm to the right)
module ma_arm_2d() difference() {
    ma_rnd(1.2) polygon([[0, -ma_D], [ma_L, -ma_D], [ma_L, -3], [ma_L - 14, -3], [ma_L - 17, -4.6], [ma_L - 23, -4.6], [ma_L - 26, -3], [20.5, -3], [19.4, -ma_bk], [0, -ma_bk]]);
    translate([-20, -20]) square([20, 40]);
    ma_c(ma_R + ma_g);
}
module ma_arm_s(mid) { ma_arm_2d(); if (mid) ma_c(ma_pr); else { ma_c(ma_R - 0.02); intersection() { translate([0, -ma_D]) square([ma_R + 4, ma_D - ma_bk]); ma_c(ma_R + 3); } } }
module ma_lift(z0, z1) translate([0, 0, z0]) linear_extrude(z1 - z0 + 0.001) children();
// a V rail behind the arm's end, 45 degrees over and under, and its groove in the arm: closing lifts the end level, however low the hinge's play lets it hang
ma_v = [36, 46];
ma_vy = -2.4; ma_vd = 2.2;             // on the rocker's toe
module ma_rail(g = 0, x0 = ma_v[0], x1 = ma_v[1]) translate([x0, ma_vy, ma_H / 2]) rotate([90, 0, 90]) linear_extrude(x1 - x0) { d = ma_vd + g; polygon([[0.3, -d - 0.3], [-d + 0.4, -0.4], [-d + 0.4, 0.4], [0.3, d + 0.3]]); }
module ma_arm() difference() { ma_arm_0(); ma_rail(0.35, ma_v[0] - 2.5, ma_v[1] + 5); }
module ma_arm_0() { for (i = [0 : 3]) ma_lift(i * 0.2, i * 0.2 + 0.2) offset(delta = i * 0.2 - 0.8) ma_arm_s(false);
    ma_lift(0.8, ma_z[0]) ma_arm_s(false); ma_lift(ma_z[0], ma_z[3]) ma_arm_s(true); ma_lift(ma_z[3], ma_H - 0.8) ma_arm_s(false);
    for (i = [0 : 3]) ma_lift(ma_H - 0.8 + i * 0.2, ma_H - 0.6 + i * 0.2 - 0.001) offset(delta = -0.2 - i * 0.2) ma_arm_s(false); }
// the hollow for the cheeks, in the band and 1.5 mm into the front
module ma_cut() for (z = [[-1, ma_z[1]], [ma_z[2], ma_H + 1]]) ma_lift(z[0], z[1]) ma_c(ma_R + ma_g + 0.05);
// the band's fixed parts
module ma_band_2d(W) { x0 = ma_x0(W);
    ma_rnd(1.5) polygon([[x0, 1], [x0, 0], [x0 + 10, -ma_D], [ma_be, -ma_D], [ma_be, ma_y], [0, ma_y], [0, 1]]);
        ma_rnd(0.5) polygon([[ma_re + 0.9, 1], [ma_re + 0.9, -ma_D + 0.3], [ma_re + 1.7, -ma_D], [ma_re + 2.5, -ma_D], [ma_re + 12.5, 0], [ma_re + 12.5, 1]]); }
// the rocker from above: front plate, the bend round the arm's end, the toe. i: edges
module ma_rock_2d(i = 0) offset(-0.4) offset(0.4) { x1 = ma_L + 0.5;
    translate([x1, -ma_D + i]) square([ma_re - x1, 1.8 - i]);
    polygon([[x1, -ma_D + 1], [x1, -2.6], [x1 - 1, -2.4], [ma_rtoe, -2.4], [ma_rtoe - 0.6, -1.8], [ma_rtoe, -0.9], [x1 + 1.4, -0.9], [x1 + 2, -1.6], [x1 + 2, -ma_D + 1]]); }
module ma_web_2d() { translate([ma_rx - ma_rt / 2, ma_ry]) square([ma_rt, -ma_ry + 0.1]); for (y = [-0.01, ma_ry]) translate([ma_rx, y]) polygon(y < -1 ? [[-1, 0], [1, 0], [0, 1.6]] : [[-1, 0.1], [1, 0.1], [0, -1.6]]); }
// The bed the button lands on, solid from the web to the band's end: its slope is the button's back at full press (turned ma_ra). It meets the button's outer end first and
// leaves ma_rr next to the web, so a fat print costs no travel; a hard press lays the button flat on it. Its side by the web follows the bent web.
// Left of the web the same solid stands just under the plate and beside the bend (its shoulder leans back: the turning bend passes there): it catches a press on the wrong side and a push to the right.
ma_ra = 16.3;                           // the press, degrees
ma_rr = 0.3;
ma_rk = 0.4;                            // room under the plate and beside the bend, left of the web
ma_rh = 8.2;                            // the button's back over the front
function ma_wt(u) = max(ma_rt, 2 * (1 - u / 1.6), 2 * (1 - (ma_rh + 0.2 - u) / 1.6));       // the web's thickness
function ma_wg(u) = 0.8 - 0.2 * min(1, u / 5);                                                // room beside the web: wide at its root
function ma_wb(u) = let (R = ma_rh / (ma_ra * PI / 180)) R * (1 - cos(u / R * 180 / PI));     // how far the bent web stands to the right
function ma_lp(d) = [ma_rx + d * cos(ma_ra) + 4.05 * sin(ma_ra), -max(0, 4.15 + 4.05 * cos(ma_ra) - d * sin(ma_ra) - ma_rr * (1 - d / 22))];
module ma_land_2d() { n = 20;
    offset(0.4) offset(-0.4) intersection() { translate([ma_rx, -ma_rh]) square([ma_re + 1.4 - ma_rx, ma_rh + 1.2]);
        polygon([[ma_re + 9, 1.2], [ma_rx + 1.8, 1.2], for (i = [0 : n]) let (u = i / n * ma_rh) [ma_rx + ma_wb(u) + ma_wt(u) / 2 + ma_wg(u), -u], [ma_rx + 2, -ma_rh - 3], [ma_re + 9, -ma_rh - 3]]);
        polygon([[ma_rx - 5, 1.2], ma_lp(-5), ma_lp(24), [ma_re + 9, ma_lp(24)[1]], [ma_re + 9, 1.2]]); }
    offset(0.4) offset(-0.4) polygon([[ma_L + 2.5 + ma_rk, 1.2], [ma_L + 2.5 + ma_rk, -4.8], [ma_L + 2.5 + ma_rk + 0.33 * (ma_rh - ma_rk - 4.8), -ma_rh + ma_rk], for (i = [n : -1 : 0]) let (u = i / n * (ma_rh - ma_rk)) [ma_rx - ma_wt(u) / 2 - ma_wg(u), -u], [ma_rx - 1.8, 1.2]]); }
// The button's own area is less tall than the front, so a big fingertip finds one drawer's: open air of 11 - ma_bh from one to the next. The height comes off the top;
// the front's lower edge slopes 45 degrees from the bed. Web, bend and toe keep their full height: same force, and the arm is pushed squarely.
ma_bh = 6.0;                            // its height
ma_bx = 62.6;                           // from here on (the step slopes down from the full height)
ma_bp = 1.2;                            // the raised bar
module ma_btn_2d(z) offset(0.4) offset(-0.4) { f = min(ma_D - 1 + z, ma_D, ma_D + (ma_bh - 0.5 - z)); translate([ma_bx - 3, -f]) square([ma_re - ma_bx + 3, f - ma_rh]);
    g = min(ma_D - 1 + z, ma_D + ma_bp, ma_D + ma_bp + (ma_bh - 1.1 - z)); if (g > ma_D - 0.3) polygon([[ma_bx + 1.6, -ma_rh], [ma_bx + 1.6, -min(g, ma_D - 0.2)], [ma_bx + 1.6 + g - ma_D + 0.2, -g], [ma_re - 0.2 - g + ma_D - 0.2, -g], [ma_re - 0.2, -min(g, ma_D - 0.2)], [ma_re - 0.2, -ma_rh]]); }
module ma_rock_full() { for (i = [0 : 3]) { ma_lift(i * 0.2, i * 0.2 + 0.2) ma_rock_2d((3 - i) * 0.2); ma_lift(ma_H - 0.8 + i * 0.2, ma_H - 0.6 + i * 0.2 - 0.001) ma_rock_2d(0.2 + i * 0.2); } ma_lift(0.8, ma_H - 0.8) ma_rock_2d(); }
module ma_rock_low() {
    difference() { ma_rock_full(); translate([0, 1, 0]) rotate([90, 0, 0]) linear_extrude(20) polygon([[ma_bx, -1], [ma_bx, ma_bh + 3.4], [ma_bx - 1, ma_bh + 4.4], [ma_re + 9, ma_bh + 4.4], [ma_re + 9, -1]]); }
    for (j = [0 : round(ma_bh / 0.2) - 1]) ma_lift(j * 0.2, j * 0.2 + 0.2) ma_btn_2d(j * 0.2 + 0.1);
    // the step from the full height down to the button's
    intersection() { ma_rock_full(); translate([0, 1, 0]) rotate([90, 0, 0]) linear_extrude(20) polygon([[ma_bx - 1, ma_bh - 1], [ma_bx - 1, ma_bh + 3.4], [ma_bx, ma_bh + 3.4], [ma_bx + 3.4, ma_bh], [ma_bx + 3.4, ma_bh - 1]]); } }
module ma_fixed(W) difference() { union() {
    ma_lift(0, ma_H - 0.8) ma_web_2d();
    intersection() { union() { for (i = [0 : 1]) ma_lift(i * 0.2, i * 0.2 + 0.2) offset(delta = i * 0.2 - 0.4) ma_land_2d(); ma_lift(0.4, ma_H - 0.8) ma_land_2d(); } translate([0, -20, 0]) cube([200, 20.5, 20]); }
    // the eye
    ma_lift(ma_z[1], ma_z[2]) { ma_c(ma_R); translate([-ma_R - 3, ma_y]) square([ma_R + 6.6, -ma_y + 0.1]); translate([-9, -ma_D + 1.6]) square([9 + ma_be, ma_D - 1.5]); }
    // the shut arm's back rests here
    ma_lift(0, ma_H - 0.8) { translate([9, -ma_bk - 0.03]) square([3, ma_bk + 0.1]); }
    for (i = [0 : 3]) ma_lift(i * 0.2, i * 0.2 + 0.2) offset(delta = i * 0.2 - 0.8) ma_band_2d(W);
    ma_lift(0.8, ma_H - 0.8) ma_band_2d(W);
    for (i = [0 : 3]) ma_lift(ma_H - 0.8 + i * 0.2, ma_H - 0.6 + i * 0.2 - 0.001) offset(delta = -0.2 - i * 0.2) ma_band_2d(W);
    if ($ma_part != "fix") { ma_rock_low(); ma_rail(); }
    }
    // room round the post, in the eye
    ma_lift(ma_z[1] - 0.1, ma_z[2] + 0.1) ma_c(ma_pr + ma_g); ma_cut(); }
// It prints this far open (degrees), clear of the rest and of the button's toe: nothing can stick to it.
ma_a0 = 12;
module ma_arms(a = 0) translate([0, ma_y, 0]) rotate(-a) translate([0, -ma_y, 0]) ma_arm();
$ma_part = "";                          // (checks: "fix" leaves the rocker out)
