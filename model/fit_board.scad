// The fit board: how a printer prints with one filament, tried on the joints themselves. EXPERIMENTAL. One board with two rows of real pockets, from loose (1) to tight (5), and one insert for each row.
// The shapes come from the model (lib/joints_solid.scad: st_tongues, st_pockets), only their rooms are set here, so a change of the joints changes the board too.
//   guide   a tongue of a drawer's bottom in the pocket of its back
//   long    the edge of a bottom 3 wide with the tongues at its ends: whether the printer makes X and Y equally long
// Everything lies as in a real print. The inserts are pieces of a bottom: they lie as it does, their height is made of layers. The board is a piece of a back: the mouths of its pockets are on
// the bed, the pockets' outlines are the printer's outlines, their depth is made of layers. Then it is turned over. The long insert prints crosswise to its row.
// The bar at the bottom stays free: the page engraves the printer and the filament there (configurator/fitboard.js). tools/make_fit_board.py makes configurator/fit_board.json from this file.
// Not here: whatever bends fits anyway, and the bar of the cabinet's top is a wedge, which takes up what is too much. The first layer counts nowhere: mouths are flared.
// In a pocket with the number i there is as much room beside the tongue as a printer needs that prints every face fb_j(i) too thin (minus: too fat).
fb_i = 3;                               // (before the model, whose rooms depend on it)
include <gridfinidrawer.scad>
fb = "all";                             // what to show: blank (the board without its pockets), guide, long (as they print); pockets: only the pockets with the number fb_i
part = "none"; joint_style = "solid"; joint_fit = 0; grid_width = 3; grid_depth = 3; assembly_marks = false; $fn = 32;
function fb_j(i) = (i - 3) / 40;        // (3 prints true. The two printers whose fits are good are just beside it: configurator/fitboard.js, ZERO)
// only the side walls decide (n = 2, a gap between two outlines). Over, under and behind the tongue there is plenty of room: on the first boards tops that print a little high, and round inner corners, stopped the
// insert one or two numbers too early
function sd_g(w, n = 1) = n == 2 ? 0.025 - 2 * fb_j(fb_i) : w + 0.15;

fb_n = 5; fb_T = 7.5;                   // the numbers; the board is as thick as a drawer's back
fb_L = 2 * gu;                          // from the middle of one end tongue to the other
// where the rows are: x of the first pocket's middle, y of the pockets' foot
fb_x0 = 18; fb_W = fb_L + 36; fb_pg = 18; fb_pl = 11.4; fb_R = 19;
fb_F = 9; fb_yl = fb_F + 3; fb_H = fb_F + fb_R + fb_n * fb_pl + 3.6;
module fb_in(x, y) multmatrix([[1, 0, 0, x], [0, 0, 1, y], [0, -1, 0, 0], [0, 0, 0, 1]]) children();      // a pocket's frame on the board: u to the right, w up the board, v into it
function fb_xg(i) = 17 + (i - 1) * fb_pg; function fb_y(i) = fb_yl + (i - 1) * fb_pl;
fb_yg = fb_H - 11.4;
// one cell of the model's edge at the back (k = 0, 1, 2), its middle at 0, its face at v = 0, the bottom's underside at w = 0
module fb_cell(k) translate([-(k + 0.5) * gu, -gd, -fl_z0]) intersection() { children(); translate([k * gu, gd - 20, fl_z0 - 5]) cube([gu, 40, 30]); }
module fb_pockets(i) {
    fb_in(fb_xg(i), fb_yg) fb_cell(0) st_pockets();
    fb_in(fb_x0, fb_y(i)) { fb_cell(0) st_pockets(); translate([fb_L, 0, 0]) fb_cell(2) st_pockets(); }
}
module fb_num(i, s = 5) linear_extrude(1) text(str(i), size = s, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
module fb_blank() difference() {
    translate([0, 0, -fb_T]) linear_extrude(fb_T) difference() { translate([1.5, 1.5]) offset(1.5) square([fb_W - 3, fb_H - 3]); translate([fb_x0 + 10, fb_F]) offset(1.5) offset(-1.5) square([fb_L - 20, fb_n * fb_pl + 2.6]); }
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
module fb_guide() difference() { union() { fb_cell(0) st_tongues(); fb_slab(-7.5, 7.5, 14); } translate([0, -7, 9]) fb_sign(0); }
module fb_long() difference() { union() { fb_cell(0) st_tongues(); translate([fb_L, 0, 0]) fb_cell(2) st_tongues(); fb_slab(-6.5, fb_L + 6.5, 6, 8); } translate([fb_L / 2, -3, 7.4]) fb_sign(2); }
if (fb == "blank") rotate([180, 0, 0]) fb_blank();
if (fb == "pockets") rotate([180, 0, 0]) fb_pockets(fb_i);
if (fb == "guide") fb_guide(); if (fb == "long") rotate(90) fb_long();
