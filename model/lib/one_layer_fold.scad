// The third kind of pull for the thin drawers: a D-handle that folds to the side, flat into the front (one_layer_pull = "folding"). From 3 wide; low drawers for bins keep the pulls by turns:
// their bins need the room. Included by lib/one_layer.scad.
//
// Two equal links and a grip on four upright hinges, a parallelogram: the grip stays level with the front all the way. Folded, it lies in a pocket, flush with every other front of the cabinet.
// To open it, push the grip's right end to the left; to close it, push it back. Printed in place, one piece with the drawer, a little open. Nothing can come off.
//   hinge: as on the swing arm (lib/one_layer_arm.scad): a cheek on the bed, a cheek on top, a post between; the eye lies between the cheeks. Drawer and grip have the eyes, the links the cheeks.
//   no click: the friction in the hinges holds it where it is.
//   rail: the folded grip hangs a little; a V rail in the pocket and its groove in the grip lift it level.
//   the pocket has a solid wall behind it, and the front is that much thicker over its whole width (fo_more): the inside is 10 mm shorter. No hole goes through.
// Hinges, gaps and links are those of the printed test (2026-12-29). In higher drawers only the upper cheeks and what is over them go on up; everything else is where it was.
//
// Origin: the left hinge's x on the front's outer face, -y outward, z = 0 the bed. Angles: the links to the front.
/* [Hidden] */
fo_nose = true;                         // the grip's right end: true: a lower nose, to push or to hook a fingertip behind (2 dots in the test); false: plain (1 dot)
fo_R = 3.6; fo_pr = 2.1; fo_g = 0.3;    // knuckle, post, room round them
fo_z = [2.8, 3.2, 6.8, 7.2];            // cheek, 0.4 room, eye, 0.4 room, cheek
fo_P = 11.4; fo_bk = 0.4;               // the pocket's depth, room behind the folded handle
fo_wall = 1.6;                          // behind the pocket
fo_yA = fo_P - fo_bk - fo_R; fo_yC = fo_R;
fo_t0 = asin((fo_yA - fo_yC) / fo_L); fo_tp = 16;                  // folded, in the print
fo_bt = fo_yA - fo_R - 0.4;             // the grip's thickness
fo_Cx = fo_L * cos(fo_t0);
fo_dip = 15;                            // the hollow for the finger at the pocket's right end
fo_xe = fo_c + fo_Cx + fo_R + (fo_nose ? 7 : 0);                   // folded: the grip's right end
fo_rx = [fo_Cx + fo_R + 2.0, fo_c - fo_R - 1.2];                   // the rail
fo_more = fo_P + fo_wall - ol_skin;     // the inside starts this much further back
fo_n = vl ? 24 : 64;
function fo_wide() = one_layer_pull == "folding" && grid_width >= 3;
function fo_on() = fo_wide() && ol_() && lw_() == 0;
function fo_in() = fo_on() ? fo_more : 0;
function fo_H() = ol_h(cur_u());
module fo_c(x, y, r) translate([x, y]) circle(r, $fn = fo_n);
module fo_lift(a, b) translate([0, 0, a]) linear_extrude(b - a + 0.001) children();
module fo_rnd(r) offset(-r, $fn = fo_n) offset(r, $fn = fo_n) offset(r, $fn = fo_n) offset(-r, $fn = fo_n) children();
module fo_edges(z1, n = 4) { for (i = [0 : n - 1]) { fo_lift(i * 0.2, i * 0.2 + 0.2) offset(delta = (i - n) * 0.2) children(); fo_lift(z1 - (n - i) * 0.2, z1 - (n - 1 - i) * 0.2 - 0.001) offset(delta = -(i + 1) * 0.2) children(); }
    fo_lift(n * 0.2, z1 - n * 0.2) children(); }
// a link, folded, its hinge at the drawer at x = 0. left: the left one, filled out to the face
module fo_link_2d(left) fo_rnd(0.8) polygon(concat([[0, fo_yA + fo_R], [0, fo_yA - fo_R]], left ? [[3.2, fo_yA - fo_R], [6.2, 0], [fo_Cx, 0]] : [[fo_Cx, fo_bt + 0.4]], [[fo_Cx, fo_yC + fo_R]]));
module fo_link(left) difference() { fo_edges(fo_H()) { fo_link_2d(left); fo_c(0, fo_yA, fo_R); fo_c(fo_Cx, fo_yC, fo_R); }
    fo_lift(fo_z[0], fo_z[3]) for (p = [[0, fo_yA], [fo_Cx, fo_yC]]) difference() { fo_c(p.x, p.y, fo_R + fo_g + 0.05); fo_c(p.x, p.y, fo_pr); } }
// the grip, folded: eyes at both hinges
module fo_bar_2d() fo_rnd(1.0) { translate([fo_Cx, 0]) square([fo_c, fo_bt]); translate([fo_rx[0] - 1.4, 0]) square([fo_rx[1] - fo_rx[0] + 1.6, fo_bt + 1.6]); }
module fo_bar() let (H = fo_H()) { difference() { fo_edges(H) fo_bar_2d();
        for (z = [[-1, fo_z[1]], [fo_z[2], H + 1]]) fo_lift(z[0], z[1]) for (x = [fo_Cx, fo_Cx + fo_c]) fo_c(x, fo_yC, fo_R + fo_g + 0.05);
        translate([-0.5, 0, 0]) fo_rail(0.35, 3); fo_lift(-1, H + 1) for (x = [fo_Cx, fo_Cx + fo_c]) fo_c(x, fo_yC, fo_pr + fo_g); }
    fo_lift(fo_z[1], fo_z[2]) difference() { for (x = [fo_Cx, fo_Cx + fo_c]) fo_c(x, fo_yC, fo_R); for (x = [fo_Cx, fo_Cx + fo_c]) fo_c(x, fo_yC, fo_pr + fo_g); }
    if (fo_nose) { fo_edges(6.8) fo_nose_2d();
        fo_lift(fo_z[1], fo_z[2]) difference() { intersection() { translate([fo_Cx + fo_c, 0]) square([fo_R + 2, 4.2]); fo_c(fo_Cx + fo_c, fo_yC, fo_R + 1.6); } fo_c(fo_Cx + fo_c, fo_yC, fo_pr + fo_g); } } }
module fo_nose_2d() let (x = fo_Cx + fo_c, e = fo_xe) fo_rnd(0.7) difference() { polygon([[x + 1, 0], [e - 0.6, 0], [e, 0.7], [e, 2.6], [e - 1.4, 3.8], [x + fo_R - 0.5, 4.4], [x + 1, 4.4]]); fo_c(x, fo_yC, fo_R + fo_g + 0.05); }
module fo_rail(q = 0, e = 0) let (y = fo_bt - 0.7) translate([fo_rx[0] - (q > 0 ? 1.2 : 0), 0, 5]) rotate([90, 0, 90]) linear_extrude(fo_rx[1] - fo_rx[0] + (q > 0 ? 2.4 : 0) + e)
    polygon([[y - q, -0.5 - q * 0.42], [y - q, 0.5 + q * 0.42], [y + 4, 4.5 + q * 0.42], [fo_P + 1, 4.5 + q * 0.42], [fo_P + 1, -4.5 - q * 0.42], [y + 4, -4.5 - q * 0.42]]);
// the pocket from above. Its right end slopes out to the face: here the finger goes in
module fo_pocket_2d() fo_rnd(1.2) polygon([[fo_lx, -3], [fo_lx, 0], [fo_lx - 0.8, fo_yA], [fo_lx + 0.6, fo_P - 1], [fo_lx + 2, fo_P], [fo_xe + 3, fo_P], [fo_xe + fo_dip - 4, 3], [fo_xe + fo_dip + 3, -3]]);
// the handle at angle t
module fo_turned(t, x) translate([x, fo_yA, 0]) rotate(fo_t0 - t) translate([0, -fo_yA, 0]) children();
module fo_handle(t) { fo_turned(t, 0) fo_link(true); fo_turned(t, fo_c) fo_link(false); translate([fo_L * cos(t) - fo_Cx, fo_L * (sin(fo_t0) - sin(t)), 0]) fo_bar(); }
function fo_x0() = face_cx - fo_mid - (grid_width < 4 ? 14 : 0);  // the left hinge. 3 wide the handle stands left of the middle: the pocket's right end would cut the corner off a drawer with sliders
module fo_at() translate([fo_x0(), -ol_ft, 0]) children();
// the thick front with the pocket and the drawer's half of the hinges. children(): the front, solid
module fo_front() difference() {
    union() { difference() { children(); fo_at() fo_lift(-1, fo_H() + 1) fo_pocket_2d(); }
        fo_at() { fo_lift(fo_z[1], fo_z[2]) for (x = [0, fo_c]) { fo_c(x, fo_yA, fo_R); translate([x - fo_R, fo_yA]) square([fo_R + 0.5, fo_P - fo_yA + 0.1]); }
            intersection() { fo_rail(); translate([-50, 0, 0]) cube([200, fo_P + fo_wall, fo_H()]); } } }
    fo_at() { fo_lift(fo_z[1] - 0.1, fo_z[2] + 0.1) for (x = [0, fo_c]) fo_c(x, fo_yA, fo_pr + fo_g);
        for (z = [[-1, fo_z[1]], [fo_z[2], fo_H() + 1]]) fo_lift(z[0], z[1]) for (x = [0, fo_c]) fo_c(x, fo_yA, fo_R + fo_g + 0.05); } }
fo_open = part == "drawer_floor" ? fo_tp : fo_t0;                  // printed a little open, folded in pictures
module fo_pull() if ($mp_show != "body") fo_at() fo_handle(fo_open);
// (instructions: the handle's three parts, folded: left link, right link, grip)
module fo_asm(i) translate([0, 0, -ol_drop()]) fo_at() if (i == 0) fo_link(true); else if (i == 1) translate([fo_c, 0, 0]) fo_link(false); else fo_bar();
// the label: left of the pocket, at the same place on every drawer, at the front's upper edge. 3 wide there is no room for one
function fo_label() = grid_width >= 4;
function fo_x1() = fo_x0() + fo_lx - 0.8;                         // the pocket's left end
function fo_lw() = min(47, fo_x1() - face_cx + face_w / 2 - 14);
function fo_lcx() = fo_x1() - 6 - fo_lw() / 2;
