// The fit board: how a printer prints with one filament, tried on the joints themselves. EXPERIMENTAL. One board with two rows of real pockets, from loose (1) to tight (5), and one insert for each row.
// The shapes come from the model (lib/panel_keys.scad), only their rooms are set here, so a change of the joints changes the board too.
//   guide   the wide guide of a drawer's bottom in the pocket of its front. The cabinet's guides have the same kind of faces
//   long    the edge of a bottom 3 wide with the guides at its ends: whether the printer makes X and Y equally long
// Everything lies as in a real print. The inserts are pieces of a bottom: they lie as it does, their height is made of layers. The board is a piece of a side, back or front: the mouths of its pockets are on
// the bed, the pockets' outlines are the printer's outlines, their depth is made of layers. Then it is turned over. The long insert prints crosswise to its row.
// The bar at the bottom stays free: the page engraves the printer and the filament there (configurator/fitboard.js). tools/make_fit_board.py makes configurator/fit_board.json from this file.
// Not here: the hooks bend, so they fit anyway. The short slide of drawer sides (lib/joints_mixed.scad) has its narrow place inside the lug itself, between two outlines of the bottom: the number of the guide is its number too
// (a row of windows cannot test it: tried, all five took the lug alike). The first layer counts nowhere: mouths are flared, and guides stand on a keel.
// Ribs are left out: they are there to be squashed. In a pocket with the number i there is as much room as a printer needs that prints every face fb_j(i) too thin (minus: too fat).
fb_i = 3;                               // (before the model, whose rooms depend on it)
include <gridfinidrawer.scad>
fb = "all";                             // what to show: blank (the board without its pockets), guide, long (as they print); pockets: only the pockets with the number fb_i
part = "none"; joint_style = "mixed"; grid_width = 3; grid_depth = 3; $fn = 32;
function fb_j(i) = (i - 3) / 40;        // (3 prints true: number 5 of the gauge in lib/joints_mixed.scad, so 1 to 5 are its 3 to 7. The two printers whose fits are good are just beside it: configurator/fitboard.js, ZERO)
joint_fit = fb_j(fb_i); jfs = 0.07 + joint_fit;
gb_E = 0.025 - 2 * joint_fit; gb_C = 0.4; gb_drop = 0.35;      // only the side walls decide. Over the block and under its slopes there is plenty of room: on the first boards tops that print a little high, and
                                        // round inner corners, stopped the block one or two numbers too early (the real joints have that room, 0.23 mm at least)

fb_n = 5; fb_T = 7.5;                   // the numbers; the board is as thick as a drawer's back
fb_G = kp_edge(0, 4)[1]; fb_g = [fb_G[0] - 2 * gu + gu, fb_G[1] - gu, fb_G[2], fb_G[3], fb_G[4], fb_G[5], fb_G[6], false, 0];      // ONE in a cell of its own
fb_E = kp_edge(1, 3); fb_e = [for (b = [fb_E[0], fb_E[len(fb_E) - 1]]) [b[0], b[1], b[2], b[3], b[4], b[5], b[6], false, 0]];      // the outer legs of the bottom's edge at the back
fb_L = 3 * gu;
// where the rows are: x of the first pocket's middle, y of the pockets' foot
fb_x0 = 10; fb_W = fb_L + 14; fb_pg = 21.6; fb_pl = 11.4; fb_R = 19;
fb_F = 9; fb_yl = fb_F + 3; fb_H = fb_F + fb_R + fb_n * fb_pl + 3.6;
module fb_in(x, y) multmatrix([[1, 0, 0, x], [0, 0, 1, y], [0, -1, 0, 0], [0, 0, 0, 1]]) children();      // a pocket's frame on the board: u to the right, w up the board, v into it
function fb_xg(i) = 14 + (i - 1) * fb_pg; function fb_y(i) = fb_yl + (i - 1) * fb_pl;
fb_yg = fb_H - 11.4;
module fb_pockets(i) {
    fb_in(fb_xg(i) - 21, fb_yg) kp_pocket(xd_bh, fb_g, 0);
    fb_in(fb_x0, fb_y(i)) for (b = fb_e) kp_pocket(xd_bh, b, 0);
}
module fb_num(i, s = 5) linear_extrude(1) text(str(i), size = s, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
module fb_blank() difference() {
    translate([0, 0, -fb_T]) linear_extrude(fb_T) difference() { translate([1.5, 1.5]) offset(1.5) square([fb_W - 3, fb_H - 3]); translate([fb_x0 + 12.5, fb_F]) offset(1.5) offset(-1.5) square([fb_L - 25, fb_n * fb_pl + 2.6]); }
    translate([0, 0, -0.6]) {
        for (i = [1 : fb_n]) { translate([fb_xg(i), fb_yg - 3.8, 0]) fb_num(i, 4); translate([5, fb_y(i) + 4, 0]) fb_num(i); }
        fb_signs(1);
    }
}
// a sign for each row, and the same on its insert: a triangle, a bar. (Boards before had a dot and a square, and other numbers)
module fb_sign(k) linear_extrude(1) if (k == 0) polygon([[-2.5, -2], [2.5, -2], [0, 2.4]]); else square([7, 1.8], center = true);
module fb_signs(h) { translate([fb_W - 12, fb_yg + 4, 0]) fb_sign(0); translate([5, fb_yl + fb_n * fb_pl + 0.6, 0]) fb_sign(2); }
// the inserts: a piece of the bottom's edge, its joint, and enough of the bottom to hold it by
module fb_slab(a, b, d, h = 9.6) translate([a, -d, 0]) cube([b - a, d + 0.01, h]);
module fb_guide() difference() { union() { kp_block(xd_bh, fb_g); fb_slab(fb_g[0] - 1.5, fb_g[1] + 1.5, 13); } translate([21, -7, 9]) fb_sign(0); }
module fb_long() difference() { union() { for (b = fb_e) kp_block(xd_bh, b); fb_slab(0, fb_L, 6, 8); } translate([fb_L / 2, -3, 7.4]) fb_sign(2); }
if (fb == "blank") rotate([180, 0, 0]) fb_blank();
if (fb == "pockets") rotate([180, 0, 0]) fb_pockets(fb_i);
if (fb == "guide") fb_guide(); if (fb == "long") rotate(90) fb_long();
