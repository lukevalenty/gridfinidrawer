/* [Hidden] */
// THE FRONT OF SLIM AND LOW DRAWERS with sliders. Included by gridfinidrawer.scad before lib/slim.scad.
//
// On:  straight on, sf_s too far right, then left until it clicks.      Off: press the tongue behind its left end (it says PRESS), and push the front to the right.
// Solid hooks of the walls and the bottom reach into the front; as it goes left, its lips come to stand behind their heads. Nothing of them bends: a pull at the handle is held by plastic alone. The bottom's
// front edge lies on a ledge of the front all along; the walls' ribs carry the rest.
// THE TONGUE is a strip of the front's rear face, in the part that reaches out past the left wall. A step of that wall presses it in as the front comes on; at the end the tongue springs out beside the step:
// now the front can't go right. Pulling does not load it.
// All heads point right, so the left wall's hook and the right one's are no mirror images.
sf_s = 4;                               // the way to the left
sf_l = 2.75; sf_r = 5.8;                 // a hook's neck: its length in front of the wall; its head's end
sf_lt = 2.6;                            // a lip of the front (whole layers)
sf_e = 0.25; sf_z = 0.12; sf_air = 0.8; // room beside a head; over and under the ribs; before a head, under the front's ceiling
sf_hz = [4.2, 15];                      // the walls' hooks: from, to (height)
function sf_b(right) = !right ? (lw_() > 0 ? 2.0 : 2.8) : let (h = th_si() + dt - groove_depth - 0.2) h - round((h - (lw_() > 0 ? 2 : 2.8)) / 0.2) * 0.2;      // how far the head reaches past the neck, which ends with a whole layer of the wall
function sf_x(right) = let (i = th_si()) right ? [gw - i, gw + dt - groove_depth - 0.2] : [-dt + groove_depth + 0.2, i];       // the wall behind the slide groove: from, to (its inner face is on the bed)
// ---- what stands on the walls' front ends
module sf_box(x0, x1, y, z0, z1, c = 0.6) hull() { translate([x0, -y + c, z0]) cube([x1 - x0, y - c + 0.5, z1 - z0]); translate([x0 + c, -y, z0 + c]) cube([x1 - x0 - 2 * c, 1, z1 - z0 - 2 * c]); }
// the notch behind a head, wider at its mouth: the lip finds it
module sf_notch(x1, b, z0, z1) translate([0, 0, z0]) linear_extrude(z1 - z0) polygon([[x1 - b, 0], [x1 - b, -sf_l], [x1 - 1, -sf_l], [x1 + 0.2, -sf_l - 0.4], [x1 + 9, -sf_l - 0.4], [x1 + 9, 0]]);
module sf_hook(right) { x = sf_x(right); b = sf_b(right);
    difference() { sf_box(x[0], x[1], sf_r, sf_hz[0], sf_hz[1]); sf_notch(x[1], b, sf_hz[0] - 1, sf_hz[1] + 1); }
    sf_box(x[0], x[1], th_rr, th_rz[0], sf_rz1(), 0.7);
    if (!right) sf_step(); }
function sf_rz1() = 1.7;
// the step that presses the tongue, on the left wall only
sf_st = [16.3, 18.3]; sf_sr = 1.2;      // height: from, to; reach
module sf_step() let (x = sf_x(false)) translate([x[0] - 0.2, -sf_sr, sf_st[0]]) cube([x[1] - x[0] + 0.2, sf_sr + 0.5, sf_st[1] - sf_st[0]]);
// ---- and its room in the front
module sf_room(right) { x = sf_x(right); b = sf_b(right); e = sf_e; a = x[0] - sf_s - e; m = x[1] - b + 0.1; c = 0.6;
    translate([a, -sf_lt, sf_hz[0] - 0.3]) cube([m - a, sf_lt + 1, sf_hz[1] - sf_hz[0] + 0.6]);
    translate([a, -sf_r - sf_air, sf_hz[0] - 0.3]) cube([x[1] + e - a, sf_r + sf_air - sf_lt, sf_hz[1] - sf_hz[0] + 0.6]);
    sf_flare(a, m, sf_hz[0] - 0.3, sf_hz[1] + 0.3);
    translate([a, -th_rr - sf_air, th_rz[0] - sf_z]) cube([x[1] + 0.15 - a, th_rr + sf_air + 1, sf_rz1() - th_rz[0] + 2 * sf_z]); sf_flare(a, x[1] + 0.15, th_rz[0] - sf_z, sf_rz1() + sf_z);
    if (!right) { translate([x[0] - 0.2 - sf_s - e, -sf_sr - 0.4, sf_st[0] - 0.3]) cube([x[1] - x[0] + 0.2 + sf_s + 2 * e, sf_sr + 1.4, sf_st[1] - sf_st[0] + 0.6]); sf_tongue_room(); } }
module sf_flare(x0, x1, z0, z1, c = 0.6) hull() { translate([x0 - c, 0, z0 - c]) cube([x1 - x0 + 2 * c, 1, z1 - z0 + 2 * c]); translate([x0, -c, z0]) cube([x1 - x0, 1, z1 - z0]); }
// ---- the tongue: on the bed, sf_tt thick, free all round but at its lower end
sf_tt = 1.2; sf_tx = [-14.1, -10.1];     // thickness (whole layers); from, to
sf_tz = [-0.5, 18.2];                   // its root, its end
sf_tg = 0.5; sf_td = 1.0;               // free beside it; how far it can be pressed (and sf_air)
module sf_tongue() if (!sd_no_spring) let (x = sf_x(false)[0] - 0.2 - 0.15) difference() {
    union() { translate([sf_tx[0], -sf_tt, sf_tz[0] - 1]) cube([sf_tx[1] - sf_tx[0], sf_tt, sf_tz[1] - sf_tz[0] + 1]); translate([sf_tx[1] - 1, -sf_tt, sf_hz[1] + 0.75]) cube([x - sf_tx[1] + 1, sf_tt, sf_tz[1] - sf_hz[1] - 0.75]);
        translate([sf_tx[0] - 0.2, -sf_tt, sf_hz[1] + 0.75]) cube([1, sf_tt, sf_tz[1] - sf_hz[1] - 0.75]); }      // (here it leans on the rim if the front is pushed to the right)
    if (assembly_marks && !$jm_off) place([(sf_tx[0] + sf_tx[1]) / 2 + 1, 0, (sf_tz[0] + sf_tz[1]) / 2 + 1.5], Z, X, Y) translate([0, 0, -0.2]) linear_extrude(1) text("PRESS", size = 2.6, halign = "center", font = "Liberation Sans:style=Bold", $fn = 8); }
module sf_tongue_room() let (x = sf_x(false)[0] - 0.2 + sf_e, d = sf_tt + sf_td + sf_air) {
    translate([sf_tx[0] - sf_tg, -d, sf_tz[0]]) cube([sf_tx[1] + sf_tg - sf_tx[0] + sf_tg, d + 1, sf_tz[1] + sf_tg - sf_tz[0]]);
    translate([sf_tx[1], -d, sf_hz[1] + 0.3]) cube([x - sf_tx[1], d + 1, sf_tz[1] + sf_tg - sf_hz[1] - 0.3]);
    // the rim beside it lies lower, for the finger. (Rim and wall carry the room's ceiling)
    translate([cab_x0 - 1, -0.8, 4.5]) cube([sf_tx[0] - cab_x0 + 1.01, 2, 10.9]); }

// ---- hooks of the bottom. b: from, to; z0: the bottom's underside, h: height. low: the front has no ledge under it: its end is beveled from below, and a slope of the front carries it
module sf_block(b, z0, h, low) difference() {
    intersection() { kc_run(b[0], b[1]) polygon(low ? [[1, z0], [-sf_lt, z0], [-sf_r, z0 + sf_r - sf_lt], [-sf_r, z0 + h - 0.6], [0.6 - sf_r, z0 + h], [1, z0 + h]] : [[1, z0], [0.4 - sf_r, z0], [-sf_r, z0 + 0.4], [-sf_r, z0 + h - 0.6], [0.6 - sf_r, z0 + h], [1, z0 + h]]);
        translate([0, 0, z0 - 1]) linear_extrude(h + 2) polygon([[b[0], 2], [b[0], 1 - sf_r], [b[0] + 1, -sf_r], [b[1] - 1, -sf_r], [b[1], 1 - sf_r], [b[1], 2]]); }
    sf_notch(b[1], 2.2, z0 - 1, z0 + h + 1); }
module sf_block_room(b, z0, h, low) let (a = b[0] - sf_s - sf_e, m = b[1] - 2.2 + 0.1, e = b[1] + sf_e, g = 0.17 * sqrt(2), t = z0 + h + 0.3, D = sf_r + sf_air) {
    intersection() { union() { kc_run(a, e) polygon(low ? [[1, z0 - 9], [-sf_lt - g - 0.8, z0 - 9], [-sf_lt - g - 0.8, z0 + 0.8], [-sf_r - 0.3, z0 + sf_r + 0.3 - sf_lt - g], [-D, z0 + sf_r + 0.3 - sf_lt - g], [-D, t], [1, t]] : [[1, z0 - 0.1], [-D, z0 - 0.1], [-D, t], [1, t]]); }
        union() { translate([a, -sf_lt, -50]) cube([m - a, 20, 99]); translate([a, -D - 1, -50]) cube([e - a, D + 1 - sf_lt, 99]); } }
    if (!low) sf_flare(a, m, z0 - 0.1, t); else sf_flare(a, m, z0 - 9, t); }
// The front and the bottom know each other. Low drawers: ONE wide hook or TWO narrow ones in every square (lib/low_drawer.scad: ls_kind). (No wider: their rooms are bridged, 14 at most)
function sf_low() = [for (k = [0 : grid_width - 1], q = ls_kind(k) == 1 ? [[16, 25.5]] : [[7, 13.5], [27.5, 34]]) [q[0] + k * gu, q[1] + k * gu]];
function sf_mid() = [for (x = th_mids()) [gw / 2 + x - 8, gw / 2 + x + 8]];       // slim, from 5 wide on
