// Drawers for one layer of pencils, pens or markers ("one layer" in drawer_bin_units). Included by gridfinidrawer.scad.
//
// Parts: one drawer in one piece (front, pull, sides, floor) and a label; with sliders (lib/one_layer_sliders.scad) also a left and a right slider.
// The lanes and the open section for picking up are in lib/one_layer_round.scad and ol_ridges(): nothing else depends on their shape.
// slides = "simple" (this file): no sliders: the drawer's two bottom edges are its runners. They lie in grooves
// in the cabinet's walls. It stops before it falls out (one_layer_stop, lib/one_layer_stop.scad); without that it slides right out.
//   runner: flat underneath (the print bed's face), its upper side slopes down outward. Upside down it does not go into the groove.
//   it touches the wall sideways only at its rear and, when closed, at its front: a wall that is not quite straight does not pinch it.
//   groove: its mouth is as high as there is room, so the drawer finds it; the shelf between two grooves ends in a point.
//   peg at the rear, through a slot in the cabinet's back: a drawer with one side a groove too high cannot go home, and then the lock does not take it either.
//
// Frame for all sections: (t, z), t from the wall's thin face toward the drawer, z from the drawer's underside. Left side; the right one mirrors it.
/* [Hidden] */
ol_lk = 3.0;                            // the wall is this much thicker beside these drawers: the grooves lie in that part, in front of the wall's hooks and the lock frame's leg
ol_drop = side_drop - 0.2;             // the drawer's underside under the model's drawer_z. It rests on its grooves' floor: this is where it is
ol_s0 = -dt - slide_gap + ol_lk;        // the wall's face in the model's x
ol_in = 2.0;                            // the drawer's inside starts here, from the wall's face
ol_sg = 0.6;                            // the drawer's side to the wall's face
ol_rt = [1.6, 3.0];                     // the runner's thickness at its tip and at the side
ol_g = 0.65;                            // room over it
ol_gt = [0.35, 0.5];                    // its tip to the wall: at the pads at its rear and front, between them
ol_pd = 8;                              // the pads' length
ol_mth = 16;                            // the grooves' mouth: this long
ol_nose = 1.2;                          // the shelf's point
ol_thin = 0.7; ol_root = 0.35;           // the shelf over a drawer of another kind: 0.5 of room for that drawer's sides. At the wall it is thicker, this far out
ol_pegw = 7; ol_pegh = 3.5; ol_pegl = 4.9;
function ol_pegx() = [0, 21, 42, 47.6, 40.5, 89.6, 82.5][min(grid_width, 6)];     // between the hooks at the back's lower edge
ol_T = drawer_len - 0.5;                // (pictures: open this far)
for (k = [0 : num_drawers - 1]) if (ol(drawer_units(k))) { assert(covered_drawers, "one-layer drawers need covered_drawers = true: the floor above is the lid over the pencils, only then it is closed and 1 mm away"); assert(grid_depth >= 3, "one-layer drawers need a cabinet at least 3 deep"); assert(grid_width >= 2 && grid_width <= 6, "one-layer drawers need a cabinet 2 to 6 wide"); assert(cabinet_height > 45, "one-layer drawers: the cabinet is too low for its joints, add a drawer"); }

include <one_layer_round.scad>
include <one_layer_stop.scad>
include <one_layer_keys.scad>
module ol_ex(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();        // a section, along the drawer
module ol_pl(z0, z1) translate([0, 0, z0]) linear_extrude(z1 - z0) children();                          // a plan (t, y)
module ol_yz(t0, t1) translate([t0, 0, 0]) rotate([90, 0, 90]) linear_extrude(t1 - t0) children();        // a side view (y, z)
module ol_left() translate([ol_s0 - ol_lk, 0, -ol_drop]) children();
module ol_right() translate([gw - ol_s0 + ol_lk, 0, -ol_drop]) mirror(X) children();

// this drawer has sliders (lib/one_layer_sliders.scad) or not (this file)
include <one_layer_sliders.scad>
function ol_drop() = ol_simple_() ? ol_drop : oz_drop;
module ol_slider(right) if (!ol_simple_()) oz_slider(right);
module ol_lever_mark(right) if (!ol_simple_()) oz_lever_mark(right);
function ol_own(name) = ol_() && len([for (q = ["drawer_floor", "drawer_side_left", "drawer_side_right", "drawer_back", "drawer_face", "slider_left", "slider_right"]) if (q == name) 1]) > 0;
module ol_words(name) if (name == "drawer_floor") ol_drawer_word(); else if (!ol_simple_()) oz_words(name);

// ---------------------------------------------------------------- cabinet wall (left): one groove per drawer
ol_rs = (ol_rt[1] - ol_rt[0]) / (ol_lk + ol_sg - ol_gt[0]);        // slope of the runner's upper side
function ol_rf(t) = ol_rt[0] + (t - ol_gt[0]) * ol_rs + ol_g;     // the groove's roof
// how far the mouth opens down and up: half of the shelf there, less its point
function ol_shelf(u) = ol_pitch(u) - ol_rf(ol_lk);
function ol_flare(u) = min(7, (ol_shelf(u) - ol_nose) / 2);
module ol_wall_cut() if (!ol_simple_()) oz_wall_cut(); else { ol_wall_cut0(); wr_recess(); }
module ol_wall_cut0() let (k = is_undef($drawer_index) ? 0 : $drawer_index, u = cur_u(), up = ol_under(u) || ol_top(u) ? 3 : ol_flare(u), dn = k > 0 && ol_simple(drawer_units(k - 1)) ? ol_flare(drawer_units(k - 1)) : k > 0 && ol(drawer_units(k - 1)) ? 0.4 : k > 0 ? 0 : 0.7) {
    ol_ex(-1, gd + 0.5) polygon([[0, 0], [ol_lk + 1, 0], [ol_lk + 1, ol_rf(ol_lk + 1)], [0, ol_rf(0)]]);
    // the mouth: straight slopes down to the groove's floor and up to its roof
    hull() { ol_ex(-1, 0) polygon([[0, -dn], [ol_lk + 1, -dn], [ol_lk + 1, ol_rf(ol_lk + 1) + up], [0, ol_rf(0) + up]]); ol_ex(ol_mth, ol_mth + 0.01) polygon([[0, 0], [ol_lk + 1, 0], [ol_lk + 1, ol_rf(ol_lk + 1)], [0, ol_rf(0)]]); }
}
// the shelves' front corners, seen from above: they take the drawer's sides in from either side
module ol_wall_corner() ol_pl(-5, 60) polygon([[ol_lk - 1.8, -1], [ol_lk - 1.8, 0], [ol_lk + 0.01, 1.8], [ol_lk + 1, 1.8], [ol_lk + 1, -1]]);
module ol_wall_rail() if (!ol_simple_()) oz_wall_rail();
// the walls' names: on the shelves over the grooves, where nothing slides
function ol_shelves() = [for (k = [0 : num_drawers - 1]) let (u = drawer_units(k)) if (ol_simple(u) && !ol_under(u) && !ol_top(u)) k];
function ol_wall_named() = len(ol_shelves()) >= (lk_on() ? 2 : 1);
module ol_wall_words(right) if (ol_wall_named()) { L = ol_shelves(); T = concat([right ? "CABINET RIGHT" : "CABINET LEFT"], lk_on() ? ["lock frame"] : []);
    for (i = [0 : len(T) - 1]) if (i < len(L)) let (k = L[i], u = drawer_units(k)) translate([right ? gw - ol_s0 : ol_s0, 0, drawer_z(k) - ol_drop + ol_rf(ol_lk) + ol_shelf(u) / 2])
        rotate([90, 0, right ? -90 : 90]) translate([right ? -24 : 24, 0, -0.6 - (ol_stops() ? ol_lk - wr_tip + wr_c[0] : 0)]) linear_extrude(1) text(T[i], size = 4.6, font = wl_font, halign = right ? "right" : "left", valign = "center", spacing = wl_track); }
function ol_any() = len([for (k = [0 : num_drawers - 1]) if (ol(drawer_units(k))) 1]) > 0;
// ---------------------------------------------------------------- the cabinet's back: a slot per drawer for its peg, and solid round them. Drawers with sliders have no peg, but
// they get the slot too: one back for both kinds
module ol_back_solid() if (ol_any()) translate([ol_pegx() - ol_pegw / 2 - 5.2, -50, cab_z0 - 1]) cube([ol_pegw + 10.4, 400, cab_z1 - cab_z0 + 2]);
module ol_back_slots() for (k = [0 : num_drawers - 1]) if (ol(drawer_units(k))) translate([ol_pegx() - ol_pegw / 2 - 1, back_y0 - 1, drawer_z(k) - ol_drop - 0.6]) cube([ol_pegw + 2, panel_t + 2, ol_pegh + 1.6]);

// ---------------------------------------------------------------- the drawer, one piece
ol_ft = face_t;                         // the front's outer face
ol_skin = 3.0;                          // the front in the middle
ol_f = 0.8;                             // floor: the ridges stiffen it
ol_v = 2.1;                             // the thickest item lies this high over the underside
ol_bw = 1.6;                            // back wall
ol_rr = 0.6;                            // the ridges between the slots: half their width, and the round on top
ol_sink = 1.0;                          // near the back the ridges are this much lower: press a pencil down there and its front end rises
function ol_sy() = min([140, 112, 0, 112][ol_kind(cur_u()) - 1], drawer_len - 35);        // from here on
ol_sq = 34;                             // ... for this long. In a deeper drawer they come up again behind, so that a pencil lies level wherever it slides
function ol_zb() = 0;
function ol_zt() = ol_h(cur_u());
function ol_x0() = ol_simple_() ? ol_in + ol_s0 : oz_in + oz_s0;
function ol_W_() = gw - 2 * ol_x0();
function ol_lz() = wr_on() ? wr_zone : 0;                 // the stop's arms beside the lanes (lib/one_layer_stop.scad)
function ol_lx0() = ol_x0() + ol_lz();
function ol_lW() = ol_W_() - 2 * ol_lz();
function ol_n() = floor(ol_lW() / [wr_on() ? wr_pitch : 7.7, 10.7, 18.6, 12.8][ol_kind(cur_u()) - 1] + 0.001);
function ol_p() = ol_lW() / ol_n();
function ol_yi() = -ol_ft + ol_skin + fo_in();            // the front's inner face
function ol_L() = drawer_len - ol_bw - ol_yi();           // inside length
module ol_runner_2d(g) polygon([[g + 0.4, 0], [ol_lk + ol_sg + 0.1, 0], [ol_lk + ol_sg + 0.1, ol_rt[1]], [g + 0.2, ol_rt[0] + (g + 0.2 - ol_gt[0]) * ol_rs], [g, ol_rt[0] + (g - ol_gt[0]) * ol_rs - 0.2], [g, 0.4]]);
module ol_runner() let (L = drawer_len, p = ol_pd) {
    ol_ex(-0.01, L) ol_runner_2d(ol_gt[1]);
    // the pads, with long slopes at their ends. The rear one ends where the 45 degree corner starts
    // (with the stop the rear one is longer: at the stop it reaches to the cabinet's front, and the drawer turns less)
    for (q = [let (r = wr_on() ? wr_open() - 1 : L - 4.65 - p) [r, L - 4.65 - r, 12, 5], [4, p, 2, 12]]) hull() { ol_ex(q[0], q[0] + q[1]) ol_runner_2d(ol_gt[0]); ol_ex(q[0] - q[2], q[0] + q[1] + q[3]) ol_runner_2d(ol_gt[1]); }
}
module ol_side() ol_left() {
    h = ol_h(cur_u()); L = drawer_len;
    difference() {
        union() { ol_ex(-0.01, L) translate([ol_lk + ol_sg, 0]) square([ol_in - ol_sg, h]); ol_runner(); }
        // the rear end finds the groove: 45 degree corners (long tapers would wedge between the shelves), thinner from above, a slope below
        ol_pl(-1, h + 1) polygon([[-2, L - 4.65], [ol_gt[0], L - 4.65], [ol_lk + ol_sg, L - 1.4], [ol_lk + ol_sg, L + 9], [-2, L + 9]]);
        ol_yz(-2, ol_lk + ol_sg) polygon([[L - 10, ol_rt[1]], [L, ol_rt[1] - 1.8], [L + 1, ol_rt[1] - 1.8], [L + 1, 9], [L - 10, 9]]);
        ol_yz(-2, ol_lk + ol_sg) polygon([[L - 1.6, -0.01], [L + 1, -0.01], [L + 1, 0.8], [L, 0.8]]);
        ol_pl(-1, h + 1) translate([ol_lk + ol_sg, L]) rotate(45) square(2, center = true);
    }
    ok_rib();
}
// the peg at the rear, on the print bed
module ol_peg() translate([ol_pegx(), drawer_len, -ol_drop]) difference() { hull() for (z = [0, ol_pegh - 0.8]) translate([0, 0, z]) linear_extrude(z > 0 ? 0.8 : 0.1) offset(z > 0 ? 0 : -0.0) polygon([[-ol_pegw / 2, -1], [-ol_pegw / 2, ol_pegl - 2.5], [-ol_pegw / 2 + 2, ol_pegl], [ol_pegw / 2 - 2, ol_pegl], [ol_pegw / 2, ol_pegl - 2.5], [ol_pegw / 2, -1]]);
    translate([0, ol_pegl, ol_pegh]) rotate([45, 0, 0]) cube([20, 1.6, 1.6], center = true); }
// how high the ridges are: the thickest item, lying on two of them, is ol_v up; if it is too thin to touch both, it lies on the floor
function ol_rz() = let (r = ol_items[ol_kind(cur_u()) - 1] / 2, q = pow(r + ol_rr, 2) - pow(ol_p() / 2, 2)) q > 0.2 ? min(ol_v + r + ol_rr - sqrt(q), ol_v + r) : ol_f + 0.55 * r;
module ol_bar1(p) translate([0, p[0] + 0.001, 0]) rotate([90, 0, 0]) linear_extrude(0.002) { translate([-ol_rr, ol_f - 0.1]) square([2 * ol_rr, 0.1]); translate([0, p[1] - ol_rr]) circle(ol_rr, $fn = 24); }
module ol_ridges() let (y0 = ol_yi() - 0.1, y1 = drawer_len - ol_bw + 0.1, H = ol_rz(), a = ol_sy(), b = a + 5 + ol_sq, L = ol_kind(cur_u()) == 3 ? [[y0, H], [y1, H]]
        : concat([[y0, H], [a, H], [a + 5, H - ol_sink]], ol_kind(cur_u()) == 1 && b + 25 < y1 ? [[b, H - ol_sink], [b + 5, H], [y1, H]] : [[y1, H - ol_sink]]))
    for (i = [1 : ol_n() - 1], j = [1 : len(L) - 1]) translate([ol_lx0() + i * ol_p(), 0, 0]) hull() { ol_bar1(L[j - 1]); ol_bar1(L[j]); }
module ol_front() if (fo_on()) fo_front() { ol_front_solid(); translate([ol_x0() - 0.1, -1, ol_zb()]) cube([ol_W_() + 0.2, ol_yi() + 1, ol_zt() - ol_zb()]); } else difference() {
    ol_front_solid();
    // room for the pencils' ends
    translate([ol_x0(), -ol_ft + ol_skin, lw_() > 0 ? lo_ft() - 0.01 : ol_f]) cube([ol_W_(), 20, 99]);
}
module ol_front_solid() let (zb = ol_zb(), zt = ol_zt(), c = 1.0, x0 = cab_x0 + front_side_gap, w = face_w - 2 * front_side_gap)
    hull() { translate([x0 + c, -ol_ft, zb + c]) cube([w - 2 * c, 1, zt - zb - 2 * c]); translate([x0, -ol_ft + c, zb + 0.6]) cube([w, ol_ft - c - 0.05, zt - zb - 1.2]); translate([x0 + 0.6, -ol_ft + c, zb]) cube([w - 1.2, ol_ft - c - 0.05, zt - zb]); }
module ol_drawer() translate([0, 0, 0]) {
    difference() {
        union() {
            translate([0, 0, -ol_drop()]) {
                zb = ol_zb(); h = ol_h(cur_u());
                if (mp_on()) difference() { ol_front(); mp_cut(); } else ol_front();
                let (y = fo_on() ? ol_yi() - 0.1 : -1) translate([ol_x0() - 0.1, y, zb]) cube([ol_W_() + 0.2, drawer_len - y, ol_f - zb]);
                translate([ol_x0() - 0.1, drawer_len - ol_bw, zb]) cube([ol_W_() + 0.2, ol_bw, h - zb]);
                if (lw_() > 0) lo_floor(); else if (one_layer_groove == "round") gr_grooves(); else ol_ridges();
                if (fo_on()) fo_pull(); else if (mp_on()) { mp_pull(); if (label_holder) mp_label_boss(); } else ol_pull();
            }
            if (ol_simple_()) ol_peg();
            ol_left() wr_fill(); ol_right() wr_fill();
            for (m = [0, 1]) translate([m * gw, 0, 0]) mirror([m, 0, 0]) if (ol_simple_()) ol_side(); else oz_side();
        }
        if (!ol_simple_()) for (m = [0, 1]) translate([m * gw, 0, 0]) mirror([m, 0, 0]) oz_mouth();
        ol_frame() label_slot_cut();
        ol_left() wr_hole(); ol_right() wr_hole();
        ky_hole();
    }
    ol_left() wr_arm(); ol_right() wr_arm();
    ky_keys();
    ol_frame() label_slot_add();
}
function ol_drawer_name() = str(["PENCIL", "THIN MARKER", "MARKER", "PEN", "2 UNIT", "3 UNIT"][ol_kind(cur_u()) - 1], " DRAWER");
module ol_drawer_word() let (t = ol_drawer_name())
    translate([gw / 2, drawer_len / 2, -ol_drop()]) rotate([0, 180, 0]) translate([0, 0, -0.4]) linear_extrude(1) text(t, size = min(7, (ol_W_() - 12) / len(t) / 0.95), font = wl_font, halign = "center", valign = "center", spacing = wl_track);

// ---------------------------------------------------------------- the pull: a D with a hole for the fingertips, left, middle or right by turns. The label is on its front.
include <one_layer_pull.scad>
include <one_layer_fold.scad>
ol_pr = 22; ol_pb_ = 5.4; ol_leg = 6; ol_ph = 10;
function ol_col() = let (k = is_undef($drawer_index) ? 0 : $drawer_index) k % 3;           // left, middle, right, left ...
function ol_cp() = (face_w - 6) / 3;    // the columns
ol_col_ = -1;                           // (test pieces: a fixed place)
function ol_pcx() = face_cx + ((ol_col_ < 0 ? ol_col() : ol_col_) - 1) * ol_cp();
function ol_pw() = min(62, ol_cp() - 4);
function ol_pfw() = ol_pw() - 8;        // its front
module ol_pull_2d(i = 0) let (w = ol_pw() / 2 - i, f = ol_pfw() / 2 - i) offset(3) offset(-3) polygon([[-w, 5], [-w, 0], [-f, -ol_pr + i], [f, -ol_pr + i], [w, 0], [w, 5]]);
module ol_hole_2d(i = 0) let (w = ol_pw() / 2 - ol_leg + i, f = ol_pfw() / 2 - ol_leg + i) offset(3) offset(-3) polygon([[-w, i], [-f, -ol_pr + ol_pb_ - i], [f, -ol_pr + ol_pb_ - i], [w, i]]);
module ol_pull() translate([ol_pcx(), -ol_ft, ol_zb()]) let (H = ol_ph - ol_zb(), n = 6, r = 1.8) difference() {
    intersection() {
        union() {
            for (i = [0 : 3]) translate([0, 0, i * 0.2]) linear_extrude(0.21) ol_pull_2d(0.8 - i * 0.2);
            translate([0, 0, 0.8]) linear_extrude(H - 0.8 - 1) ol_pull_2d();
            for (i = [0 : 4]) translate([0, 0, H - 1 + i * 0.2 - 0.01]) linear_extrude(0.21) ol_pull_2d(1 - sqrt(1 - pow((i + 0.5) / 5, 2)));
        }
        translate([-99, -99, -9]) cube([198, 100, 99]);
    }
    translate([0, 0, -1]) linear_extrude(H + 2) ol_hole_2d();
    // round edges in the hole, above and below, where the fingertips go in
    for (i = [0 : n - 1]) let (q = r * (1 - sin(90 * (i + 0.5) / n))) translate([0, 0, H - r + (i) * r / n]) linear_extrude(r) ol_hole_2d(r - r * cos(90 * (i + 0.5) / n));
    for (i = [0 : 5]) translate([0, 0, -1]) linear_extrude(1 + (i + 1) * 0.2) ol_hole_2d(1.2 - i * 0.2);
}
// the label's frame: the middle of the pull's front, 10 mm high
module ol_frame() if (fo_on()) place([fo_lcx(), -ol_ft, -ol_drop() + ol_zt() - ol_ph / 2], X, Z, neg(Y)) children(); else place([mp_on() ? mp_lx() : ol_pcx(), -ol_ft - (mp_on() ? mp_out() : ol_pr), -ol_drop() + ol_ph / 2], X, Z, neg(Y)) children();
function ol_lblw() = fo_on() ? max(24, fo_lw()) : mp_on() ? mp_lw() : ol_pfw() - 5;
