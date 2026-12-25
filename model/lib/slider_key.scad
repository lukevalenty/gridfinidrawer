// Slider key (test-printed; shape, gaps and lever are settled). The channel goes over the rail, the closed end is the front.
//   wall:   one rail in the upper half of the groove, from the groove's mouth right to the back lever's stop. Blunt end at the mouth.
//   drawer: one rail in the lower half of the groove, from the groove's rear mouth to the front lever's stop. The groove is closed at the front (sk_groove_end).
//   slider: a channel for each rail. The wall's is open at the rear only (closed in front by the head), the drawer's at the front only.
// The mouths have a shelf, level with the groove, that a slider's end is laid on; the groove is not widened up or down.
sk_head = true;
sk_toe = 2.6;         // the toe: this far beyond the slider's wall face
sk_toe_t = 1.3;       // its thickness, along the slider (the lock's slot starts 2.5 mm behind the front edge: 0.9 mm of wall stays between)
sk_len = 3.6;         // head: length along the slider
sk_shelf = 4.0;       // wall: the groove starts this far behind the front edge
sk_tail = 2.4;        // the drawer channel's closed end
sk_gap = 0.4;
sk_two = true;        // a second, thin rail for the wall's groove, near the slider's top edge
function sk_r2() = 1.2;    // its height; its channel is ts_side wider each way
function sk_w() = sk ? max(0, ts_rib() - 1.0) : 0;      // the wall's rail and channel are this much wider, on the side of the rib between the channels
sk_r2_len = 14;       // its length, from the mouth
// it runs just above the back lever's room (and its channel opens into that room)
function sk_r2_z() = ts_zw0() + ts_hh(true) + ts_low + ts_side;
function sk_step() = gd - sk_tail - sk_gap;               // where the drawer's groove starts, seen from behind
// Extra height at the slider's top edge. The channels are off the middle by a (wall's, up) and c (drawer's, down); an upside-down slider
// is stopped by 2a, an upside-down and inside-out one by c - a. The extra height makes the two equal.
function sk_a0() = let (z = -ts_H0() / 2 + ts_rail(false) + ts_low + ts_half(false) + ts_side + ts_rib()) z + (ts_p_(true) + ts_side) / 2;
function sk_c0() = let (z = -ts_H0() / 2 + ts_rail(false) + ts_low + ts_half(false) + ts_side) -(z - (ts_p_(false) + ts_side) / 2);
function sk_x_of(u) = !sk ? 0 : sk_extra >= 0 ? sk_extra : th(u) ? sk_x_max : max(0, min(sk_x_max, side_z1_sl(u) - groove_z0 - groove_w0_of(u) - sk_strip));
// slider outline seen from the side: square ends, corners broken by 1 mm: the end goes between the groove's lips, which start right at the mouth, and centres itself
module sk_side_2d(h) { t = 1; b = 1; polygon([[b, -h], [gd - b, -h], [gd, -h + b], [gd, h - t], [gd - t, h], [t, h], [0, h - t], [0, -h + b]]); }
// The toe: the upper half of the slider's front end sticks out toward the wall, into a recess of the same shape in the wall's front edge.
// Seen from the front, slider and wall show the same "P". It prints on top of the slider (that side faces up).
function sk_toe_z0() = max(ts_zw1() + 1.5, 0);           // from here up to the top edge
module sk_head_add() {
    h = slider_height() / 2; T = slider_thickness / 2; z0 = sk_toe_z0(); e = 0.8;
    difference() {
        translate([-T - sk_toe, 0, z0]) cube([sk_toe + 1.2, sk_toe_t, h - 1 - z0]);
        for (z = [z0, h - 1]) translate([-T - sk_toe, -1, z]) rotate([0, 45, 0]) cube([e * sqrt(2), 9, e * sqrt(2)], center = true);     // corners broken
        translate([-T - sk_toe, 0, -50]) rotate([0, 0, 45]) cube([0.6, 0.6, 100], center = true);
    }
}
// rail frame as for ts_bump: x along the groove, y height, z out of the groove floor
module sk_rail(b) {
    y0 = b ? op_short_rail() ? op_rail_y() : sk_shelf : ts_drawer_y(); y1 = b ? ts_wall_y() : sk_step();
    z0 = b ? ts_zw1() + ts_side : ts_zd0() + ts_side; z1 = b ? ts_zw0() - ts_side : ts_zd1() - ts_side; h = b ? ts_bump_w : ts_bump_d;
    e = 0.2; m = b ? y0 : y1; d = b ? 1 : -1;       // the end at the mouth: edges just broken
    if (b && sk_two) translate([sk_shelf, sk_r2_z(), -eps]) linear_extrude(h) offset(0.2) offset(-0.2) square([sk_r2_len, sk_r2()]);
    translate([0, 0, -eps]) hull() {
        linear_extrude(h - e) { translate([m + d * e, z0]) scale([d, 1]) square([y1 - y0 - e, z1 - z0]); translate([m, z0 + e]) scale([d, 1]) square([y1 - y0, z1 - z0 - 2 * e]); }
        linear_extrude(h) translate([m + d * e, z0]) scale([d, 1]) square([y1 - y0 - e, z1 - z0]);
    }
}
sk_fade = 0;          // the lips grow in over this length (0: they start at the mouth, so a slider can't sit there crooked or half out)
// wall: a shelf in front of the groove, its lower edge level with the groove's (x = 0 at the wall's inner face, y from the front, z from the groove's middle)
module sk_wall_mouth() {
    b = groove_width() / 2; a = groove_mouth() / 2;
    translate([-groove_depth + 0.02, -1, -b]) cube([groove_depth + 1, sk_shelf + 1, 2 * b]);
    if (sk_head) translate([-groove_depth - sk_toe + 0.05, -1, sk_toe_z0() - 0.4]) cube([sk_toe + 1, 1 + sk_toe_t + 0.3, b - 0.6 - sk_toe_z0() + 0.4]);
    if (sk_fade > 0) hull() {
        translate([-groove_depth + 0.05, sk_shelf - 0.01, -b]) cube([groove_depth + 1, 0.01, 2 * b]);
        translate([-groove_depth + 0.05, sk_shelf + sk_fade, -a + 0.05]) cube([groove_depth + 1, 0.01, 2 * a - 0.1]);
    }
}
// drawer side: the same at its rear end, the shelf open downward
module sk_drawer_mouth() translate([-dt, 0, slide_z()]) {
    b = groove_width() / 2; a = groove_mouth() / 2;
    translate([-1, sk_step(), -b - 2]) cube([groove_depth + 1 - 0.02, drawer_len - sk_step() + 1, 2 * b + 2]);
    if (sk_fade > 0) hull() {
        translate([-1, sk_step(), -b]) cube([groove_depth + 1 - 0.05, 0.01, 2 * b]);
        translate([-1, sk_step() - sk_fade, -a + 0.05]) cube([groove_depth + 1 - 0.05, 0.01, 2 * a - 0.1]);
    }
}
// The drawer's groove ends in solid plastic just before the side's front end, so nothing goes in there from the front, and no slider falls out. For that the slider's
// front end is cut back on the drawer's half only (it was a bevel of 1.5): its other half, with head and toe, still ends level with the front.
// Both shapes in (y, d), d from the slider's face on the drawer's side; 45 degrees and upright, so both print without support. The upright step is what a slider
// pushed against the end from the front runs up against. The groove's end stays sk_end_c away from the slider's (the drawer's front seats first) and a little
// under the side's outer face, or its edge would be too thin to print.
sk_end = firm_corners;
sk_end_d = 3.8;       // the slope starts this deep at y = 0 (half of the slider is 2.8; the thumb's slope starts at 4.2)
sk_end_y = 1.5;       // the step: this far behind the front
sk_end_s = 0.8;       // its height
sk_end_c = 0.5;       // slider to groove end, along the slider
function sk_end_p() = let (a = sk_end_d - sk_end_y, b = a - sk_end_s) [[0, sk_end_d], [sk_end_y, a], [sk_end_y, b], [sk_end_y + b, 0]];
module sk_front_cut() let (P = sk_end_p(), t = slider_thickness / 2) translate([0, 0, -50]) linear_extrude(100)      // slider's frame
    polygon(sk && sk_end ? concat([[t - sk_end_d, -1]], [for (p = P) [t - p[1], p[0]]], [[t + 1, P[3][0]], [t + 1, -1]])
                         : [[t - 1.5, -1], [t - 1.5, 0], [t, 1.5], [t + 1, 1.5], [t + 1, -1]]);
// what stays of the drawer side in its groove; to be taken off groove_2d()'s cut (left side's frame)
module sk_groove_end() if (sk && sk_end) let (P = sk_end_p(), x = -dt + groove_depth - slider_floor_clear, f = slider_floor_clear + 1, top = groove_depth - slider_floor_clear - 0.25)
    translate([0, 0, slide_z() - groove_width()]) linear_extrude(2 * groove_width())
        polygon([[x - top, -2], [x - top, P[1][0] - sk_end_c], [x - P[2][1], P[2][0] - sk_end_c], [x + f, P[3][0] + f - sk_end_c], [x + f, -2]]);
// slider: the second channel, in the frame of ts_cut()
module sk_cut2() if (sk && sk_two) translate([sk_len, sk_r2_z() - ts_side - 0.01, ts_web]) cube([gd, sk_r2() + 2 * ts_side, slider_thickness]);
// The rails are blunt, so the ramp that presses a lever down sits on the lever: the corner of its arm that stands in the channel, next to the root.
// Only the part inside the channel is cut; the face that bears on the shoulder, the leaf, the gaps and the stop face stay as they were.
function sk_lead(b) = ts_rise(b, ts_L(b) - ts_a(ts_L(b)), 0);
