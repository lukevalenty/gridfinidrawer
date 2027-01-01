/* [Hidden] */
// TAKING A DRAWER'S FRONT OFF AGAIN, by hand. Included by gridfinidrawer.scad after lib/joints_solid.scad.
//
// Ordinary drawers. Each of the front's two hidden clicks (sp_prop) carries a fin. It stands beside the wall's outer face, in a hollow of the front's rear face, where the front reaches further out than the wall:
// with the drawer out of the cabinet it is seen and reached from behind. A fingernail between wall and fin pushes the fin outward, away from the drawer; the click leaves its bump; that end goes up by half a
// millimeter and the click can't come back. Then the other end, then the whole front goes up. It only hangs on the click's upper end, so the click bends as before.
// (Frame: or_at_E: height, depth in the front, outward from the wall's inner face)
po_f = 11; po_t = 1.4;                  // the fin: its inner face, 3.7 outside of the wall's outer face (room for a nail or a coin); its thickness
po_d = [2.4, 3.8];                      // what joins it to the click: from, to (depth). The fin is as deep
po_h = [13.5, 6.5, 1.5];                // from the click's upper end down: the fin's lower end, the joining piece's, the upper end of both
function po_t0() = sp_t0() + sp_t();    // the click's outer face
function po_go() = sp_bend() + 0.45;          // how far it can go
module po_fin() let (T = sp_top(), a = po_t0(), f = po_f) {
    translate([T - po_h[0], 0, f]) cube([po_h[0] - po_h[2], po_d[1], po_t]);
    translate([T - po_h[1], po_d[0], a - 0.5]) cube([po_h[1] - po_h[2], po_d[1] - po_d[0], f - a + 1]); }
module po_room() let (T = sp_top(), a = po_t0(), e = po_f + po_t + po_go(), g = 0.6) translate([T - po_h[0] - g, -1, a]) cube([po_h[0] - po_h[2] + 2 * g, po_d[1] + 0.8 + 1, e - a]);
// the word over each fin, read from behind
module po_words() if (assembly_marks && !$jm_off) for (r = [0, 1]) place([r ? gw + 11.6 : -11.6, 0, sp_top() + 1.6], Z, X, Y) translate([0, 0, -0.4]) linear_extrude(1) text("OPEN", size = 2.6, valign = "center", font = "Liberation Sans:style=Bold", $fn = 8);
