// Keys under the front ends of the pencils (one_layer_keys): in place of the open section every lane has a small flap in the floor. Push it up with a finger from below, and that pencil's
// end rises, high enough to take. Let go: it falls shut by its own weight. Printed in place, one piece with the drawer. Included by lib/one_layer.scad. For the round pencil lanes only.
//   the flaps turn on pins in bosses between the lanes. The floor's edge behind the hinge stops them at 55 degrees, so they always fall shut again.
//   a fingertip is wider than a lane. Long flaps turn its small way up into a high one, and their undersides slope up at both sides: the finger meets the middle of the flap over it first.
//   nothing reaches below the drawer's underside: a shut flap lies in the floor.
// Frame: x from the first lane's edge, y from the front's inner face, z from the underside.
/* [Hidden] */
ky_y = 19; ky_z = 1.1; ky_r = 0.95; ky_c = 0.3;         // hinge: place, height, pin, room round it
ky_e = 1.43;                            // the floor's edge behind the hinge
ky_s = [0.48, 2.5, 1.75];               // the stop: how far behind the hinge, its top, where its slope starts
ky_v = 1.2;                             // the slopes at the flaps' sides, 45 degrees
ky_gap = 0.25; ky_side = 0.35;          // from a flap to its neighbor's middle line, to the tray's side
function ky_on() = one_layer_keys && one_layer_groove == "round" && ol_() && ol_kind(cur_u()) == 1;
module ky_yz(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();
module ky_at() translate([ol_lx0(), gr_y0(), -ol_drop()]) children();
// the opening in the floor
module ky_hole() if (ky_on()) ky_at() translate([0, 0, 0]) ky_yz(0, ol_n() * ol_p()) polygon([[-0.01, -1], [-0.01, 40], [ky_y + ky_e, 40], [ky_y + ky_e, -1]]);
module ky_flap(x0, x1, w0, w1) {
    difference() {
        ky_yz(x0, x1) { hull() { translate([ky_y, ky_z]) circle(r = ky_z, $fn = 40); translate([ky_y - 3.6, 0]) square([1, 2]); } hull() { translate([ky_y - 3.6, 0]) square([1, 2]); polygon([[6.35, 0], [6.8, 0], [6.8, 2], [5.2, 2], [4.85, 1.8], [4.85, 1.5]]); } }
        for (q = [[x0, 1], [x1, -1]]) translate([q[0], -1, 0]) rotate([90, 0, 0]) mirror([0, 0, 1]) linear_extrude(ky_y) polygon([[-q[1] * 0.01, -0.01], [q[1] * (ky_v + 0.01), -0.01], [-q[1] * 0.01, ky_v + 0.01]]);
        for (q = [[x0 - 1, w0], [w1, x1 + 1]]) translate([q[0], ky_y - 2.5, -1]) cube([q[1] - q[0], 9, 9]);         // room for the bosses
    }
    intersection() { translate([w0 - 1.15, ky_y, ky_z]) rotate([0, 90, 0]) cylinder(r = ky_r, h = w1 - w0 + 2.3, $fn = 32); translate([w0 - 9, 0, ky_z - 0.9]) cube([w1 - w0 + 18, 99, 9]); }
    for (x = [w0, w1 - 0.6]) ky_yz(x, x + 0.6) polygon([[ky_y - 2.4, 1], [ky_y - 2.4, 2], [ky_y - 2.1, 2.3], [ky_y, 2.3], [ky_y, 1]]);
}
module ky_boss(x) { difference() { ky_yz(x - 1.5, x + 1.5) intersection() { offset(r = 0.4, $fn = 16) offset(delta = -0.4) polygon([[ky_y - 1.8, -1], [ky_y - 1.8, 2.2], [ky_y - 1.1, 2.9], [ky_y + 2.4, 2.9], [ky_y + 2.4, -1]]); translate([0, 0]) square(99); }
        translate([x - 9, ky_y, ky_z]) rotate([0, 90, 0]) cylinder(r = ky_r + ky_c, h = 18, $fn = 40); }
    ky_yz(x - 2.3, x + 2.3) polygon([[ky_y + ky_e, ky_s[2]], [ky_y + ky_s[0], ky_s[1]], [ky_y + 3, ky_s[1]], [ky_y + 3, 0], [ky_y + ky_e, 0]]); }
module ky_keys() if (ky_on()) ky_at() let (n = ol_n(), p = ol_p()) {
    // a lip behind the front: the sloped tips of the shut flaps rest on it
    ky_yz(-0.1, n * p + 0.1) difference() { polygon([[-0.1, 0], [5.93, 0], [4.4, 1.53], [4.4, 1.9], [1.4, 2], [-0.1, 4]]); translate([2.0, 4.0]) circle(r = 2.05, $fn = 32); }
    for (i = [0 : n]) intersection() { ky_boss(i * p); translate([-0.5, 0, 0]) cube([n * p + 1, 50, 9]); }
    for (i = [0 : n - 1]) ky_flap(i * p + (i == 0 ? ky_side : ky_gap), (i + 1) * p - (i == n - 1 ? ky_side : ky_gap), i * p + 1.8, (i + 1) * p - 1.8);
}
