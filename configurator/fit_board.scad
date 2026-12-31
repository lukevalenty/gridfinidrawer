// The fit board: how fat, thin or stretched a printer prints with one filament. EXPERIMENTAL. One flat board with three rows, numbered from loose to tight, and one insert for each row.
//   plus     stands on its grip while it prints, so its tip is clean. Outlines, along X and along Y at once: the tighter way decides
//   square   prints on its tip. The same, and what a first layer that is squashed too much adds
//   stick    lies along X, its row lies along Y: whether the printer makes both ways equally long. That only shows on something long
// The same number means the same room in every row, 0.1 mm less from one to the next. So a printer that prints alike in every way gives three times (about) the same number.
part = "all"; // [all, board, plus, square, stick, kept]
fb_name = "Rook"; fb_what = "PLA Basic";   // engraved: the printer and the filament. The numbers stay where the inserts are left
fb_n = 7;
function fb_room(i) = 0.05 - 0.1 * (i - 5);      // (counted like the gauge of the joints, lib/joints_mixed.scad)
//    both sides together. Board and insert have two faces each: 0.1 here is 0.025 a face
fb_b = 17.6; fb_W = 2 * fb_b + 7 * 6 + 2; fb_D = 130; fb_f = 11; fb_t = 3;      // the board
fb_L = 112; fb_s = 5.2; fb_p = 6;       // the stick, and how far its places are apart
fb_h = 3.4;                             // the walls the stick goes between
fb_q = 14.6;                            // from hole to hole
fb_y0 = fb_f; fb_X = [11.4, fb_W - 6.2];
fb_font = "Liberation Sans:style=Bold";
module fb_num(i, s = 5.6) linear_extrude(1) text(str(i), size = s, font = fb_font, halign = "center", valign = "center");
module fb_plus(a, w, r = 0) for (k = [0, 90]) rotate(k) square([a, w], center = true);
module fb_square(w) square(w, center = true);
// a hole in its true size; wider for the lowest 0.6 mm (the board's own first layer must not count) and at its mouth
module fb_hole(g) { translate([0, 0, -1]) linear_extrude(fb_t + 2) children(); translate([0, 0, -1]) linear_extrude(1.6) offset(delta = g) children(); translate([0, 0, fb_t - 0.4]) linear_extrude(1) offset(delta = 0.4) children(); }
fb_x0 = fb_b + 1; fb_ledge = 5; fb_e = 1.8;      // where the stick's places begin; what it lies on at its ends, and how high that is
function fb_x(i) = fb_x0 + (i - 1) * fb_p; function fb_y(i) = fb_f + fb_L + fb_room(i);
module fb_board() difference() {
    union() {
        linear_extrude(fb_t) for (l = [[0, fb_b + 0.2], [fb_W - fb_b - 0.2, fb_W]]) polygon([[l[0], 0], [l[1], 0], [l[1], fb_D], [l[0], fb_D]]);      // the beams with the holes
        translate([0, 0, 0]) cube([fb_W, fb_f, fb_t]); translate([0, fb_f + fb_L, 0]) cube([fb_W, fb_D - fb_f - fb_L, fb_t]);
        translate([fb_x0 - 1, 0, 0]) cube([fb_W - 2 * fb_x0 + 2, fb_f, fb_e + fb_h]);                 // the stick's walls: the rear one is a stair
        translate([fb_x0 - 1, 0, 0]) cube([fb_W - 2 * fb_x0 + 2, fb_f + fb_ledge, fb_e]); translate([fb_x0 - 1, fb_f + fb_L - fb_ledge, 0]) cube([fb_W - 2 * fb_x0 + 2, fb_D - fb_f - fb_L + fb_ledge, fb_e]);
        translate([fb_x0 - 1, fb_f + fb_L + 0.5, 0]) cube([fb_W - 2 * fb_x0 + 2, fb_D - fb_f - fb_L - 0.5, fb_e + fb_h]);
    }
    for (i = [1 : fb_n]) let (y = fb_y0 + fb_q / 2 + (i - 1) * fb_q, r = fb_room(i)) {
        translate([fb_X[0], y, 0]) fb_hole(0.4) fb_plus(10 + r, 3.6 + r);
        translate([fb_X[1], y, 0]) fb_hole(0.4) fb_square(7 + r);
        translate([3, y, fb_t - 0.6]) fb_num(i, 5); translate([fb_W - fb_b + 3.4, y, fb_t - 0.6]) fb_num(i, 5);
        translate([fb_x(i + 0.5), fb_f + fb_L + 4.2, fb_e + fb_h - 0.6]) fb_num(i, 5);
        // the stair, from its floor up (a little under the floor, so no first layer is in the corner), and the bevel that leads in
        translate([fb_x(i) - (i == 1 ? 0.3 : 0), fb_f + fb_L - 1, fb_e]) cube([fb_p + (i == 1 || i == fb_n ? 0.3 : 0) + (i < fb_n ? 0.05 : 0), 1 + fb_room(i), 20]);
        translate([fb_x(i), fb_y(i), fb_e + fb_h]) rotate([0, 90, 0]) linear_extrude(fb_p) polygon([[-0.01, -0.01], [-0.01, 0.5], [0.5, -0.01]]);
    }
    translate([fb_x0 - 0.3, fb_f, fb_e + fb_h]) rotate([0, 90, 0]) linear_extrude(fb_n * fb_p + 0.6) polygon([[-0.01, 0.01], [-0.01, -0.5], [0.5, 0.01]]);
    for (l = [[fb_name, 8], [fb_what, 3]]) translate([fb_W / 2, l[1], fb_e + fb_h - 0.6]) linear_extrude(1) resize([min(fb_n * fb_p - 2, len(l[0]) * 3.2), 0]) text(l[0], size = 3.8, font = fb_font, halign = "center", valign = "center");
}
module fb_tip(a, w, h) { linear_extrude(h - 0.6) square([a, w], center = true); hull() { translate([0, 0, h - 0.7]) linear_extrude(0.1) square([a, w], center = true); translate([0, 0, h - 0.1]) linear_extrude(0.1) square([a - 1, w - 1], center = true); } }
module fb_plus_peg() { hull() { cylinder(r = 5.6, h = 5, $fn = 32); translate([0, 0, 0.8]) cylinder(r = 6.2, h = 4.2, $fn = 32); } translate([0, 0, 4.5]) { fb_tip(10, 3.6, 4); fb_tip(3.6, 10, 4); } }
module fb_square_peg() { linear_extrude(3.4) fb_square(7); hull() { translate([0, 0, 3.3]) linear_extrude(0.1) fb_square(7); translate([0, 0, 6]) cylinder(r = 6.2, h = 3.6, $fn = 32); translate([0, 0, 6]) cylinder(r = 5.6, h = 4.2, $fn = 32); } }
module fb_stick() { r = 0.6; intersection() { translate([-fb_L / 2, -fb_s / 2, 0]) cube([fb_L, fb_s, 5]);
        translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(40) polygon([[-fb_L / 2 + r, 0], [fb_L / 2 - r, 0], [fb_L / 2, r], [fb_L / 2, 5], [-fb_L / 2, 5], [-fb_L / 2, r]]); }
    translate([0, 0, 4.9]) rotate([90, 0, 0]) linear_extrude(fb_s, center = true) polygon([[-9, 0], [9, 0], [6.5, 5], [-6.5, 5]]); }
if (part == "board") fb_board(); if (part == "plus") fb_plus_peg(); if (part == "square") fb_square_peg(); if (part == "stick") fb_stick();
if (part == "all") { fb_board(); translate([-14, 20, 0]) fb_plus_peg(); translate([-14, 45, 0]) fb_square_peg(); translate([fb_W / 2, -8, 0]) fb_stick(); }
if (part == "kept") { fb_board(); color("orange") { translate([fb_X[0], fb_y0 + fb_q / 2 + 3 * fb_q, fb_t + 5.01]) rotate([180, 0, 0]) fb_plus_peg(); translate([fb_X[1], fb_y0 + fb_q / 2 + 3 * fb_q, -0.01]) fb_square_peg(); translate([fb_x(4.5), fb_f + fb_L / 2, fb_e]) rotate(90) fb_stick(); } }
