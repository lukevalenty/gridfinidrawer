// The one-layer drawers with sliders: everything that only they have. Included by lib/one_layer.scad, which draws the tray, front, pull and label for both kinds.
// All names here start with oz_; oz_left() is their frame.
//
// The slider lies flat: 8.6 high, 18.6 wide, its two levers side by side with their lanes instead of one above the other. Levers bend sideways.
//   front lever: stops the drawer on the slider. Squeezed toward the drawer (from both sides, with both hands) it lets the drawer off.
//   back lever:  stops the slider in the cabinet's wall. It clicks in when the slider is pushed in from the front.
// The drawer carries a rail on an arm under the slider; the wall has a rail in its groove. Each runs in a lane of its own.
// Everything of a slider is upright in the print: it prints upside down, its upper face on the bed.
//
// Frame for all sections: (s, z), s from the cabinet wall's inner face toward the drawer, z from the drawer's underside. Left side; the right one mirrors it.
/* [Hidden] */
oz_lk = 5.6;                            // the wall is this much thicker beside these drawers: the slider's groove lies in front of the wall's hooks and of the lock frame's leg
                                        // (lib/one_layer_lock.scad: walls, ledges, lock)
oz_s0 = -dt - slide_gap + oz_lk;        // the wall's face in the model's x
oz_drop = side_drop - 0.8;             // drawn 0.8 high: the drawer settles this much on its sliders, which tip a little in the wall (checks/ol_sink.py: 0.7 to 1.2)
oz_top_z = 10.2; oz_bot_z = 1.6;        // slider: upper and lower face
oz_lz = 5.2;                            // the lanes reach this high
oz_B = 10.7;                            // the drawer's outer face
oz_in = 14.7;                           // the drawer's inside starts here
oz_gd = 5.6;                            // depth of the wall's groove
oz_sf = oz_bot_z; oz_y0 = 0.3;          // slider: front end
oz_pf = 2.5; oz_pb = 2.0;               // how far the levers' heads reach into their lanes
oz_D = [0.1, 3.1]; oz_W = -3.2;         // the drawer's lane; the wall's lane runs from the slider's outer edge to here
oz_rd = [0.4, 2.8]; oz_rw = -3.5;       // the rails: the drawer's from .. to; the wall's up to here
oz_rh = 4.8;                            // their upper face
oz_abut = 0.3; oz_cl = 0.5; oz_far = 2.2; oz_foot = 0.2;     // gaps as on the printed lever sliders
// ---- levers: leaf + stiff arm
oz_l = 17; oz_af = 20; oz_ab = 19.5;
oz_yr = 6.5;                            // front lever's root ends here
oz_ys = oz_yr + oz_l;                   // its arm starts
oz_yf = oz_ys + oz_af;                  // its stop face
oz_zr = gd - 6.5;                       // the same for the back lever, from the rear
oz_zs = oz_zr - oz_l;
oz_yb = oz_zs - oz_ab;
oz_T = drawer_len - 0.5;                // the drawer opens this far
oz_yd = oz_yf + oz_T / 2;               // the drawer's rail starts here
oz_yw = oz_yb - oz_T / 2;               // the wall's rail ends here
oz_ye = gd - 7.5;                       // the drawer's rail ends here; its lane is closed 1 mm behind
module oz_left() translate([oz_s0, 0, -oz_drop]) children();

// ---------------------------------------------------------------- slider
oz_dots = 0; oz_loose = 0;                           // (test print: this much thinner all round)
module oz_section_2d() polygon([[-5.35, 1.6], [-2, 1.6], [-0.95, 2.65], [0.4, 2.65], [0.4, 1.6], [10.4, 1.6], [10.4, 2.75], [12.05, 2.75], [11.85, 1.4], [13.25, 1.4], [13.25, 6.25], [10.4, 9.1], [10.4, 9.8], [10, 10.2], [-4.95, 10.2], [-5.35, 9.8]]);
// what is free round the levers, seen from above, and the levers
module oz_room_f() polygon([[3.3, oz_yr], [6.5, oz_yr], [7.2, oz_ys], [7.9, oz_yf - 1], [7.9, oz_yf + oz_far], [-1, oz_yf + oz_far], [-1, oz_ys - oz_abut], [3.3, oz_ys - oz_abut]]);
module oz_room_b() polygon([[oz_W + 0.1, oz_zr], [-0.2, oz_zr], [0.6, oz_zs], [1.7, oz_yb + 1], [1.7, oz_yb - oz_far], [-9, oz_yb - oz_far], [-9, oz_zs + oz_abut], [oz_W + 0.1, oz_zs + oz_abut]]);
module oz_leaf_2d(s0, s1, y0, y1) offset(-0.6) offset(0.6) { translate([s0, min(y0, y1)]) square([s1 - s0, abs(y1 - y0)]); children(); }
module oz_lever_f() {
    // (press: oz_press moves the arm for pictures and checks)
    difference() {
        union() {
            ol_pl(oz_bot_z, oz_top_z) oz_leaf_2d(3.8, 5.8, oz_yr - 1, oz_ys + 2) { polygon([[3.1, oz_ys], [5.8, oz_ys], [4.9, oz_yf], [3.1, oz_yf]]); translate([3.3, oz_yr - 1]) square([3.2, 1]); }
            ol_pl(oz_lz, oz_top_z) oz_pad_2d();
            ol_pl(oz_bot_z, oz_lz + 0.01) polygon([[3.3, oz_yf - 6], [0.6, oz_yf - 2.2], [0.6, oz_yf], [3.3, oz_yf - 0.1]]);
        }
        // its outer upper edge, where a finger comes over it
        translate([oz_D[0] + 0.3, 0, oz_top_z]) rotate([0, 45, 0]) translate([-0.5, oz_ys - 5, -0.5]) cube([1, 60, 1]);
    }
}
// outer face with shallow scallops, to feel it
module oz_pad_2d() difference() { translate([0.4, oz_ys]) offset(0.5) offset(-0.5) square([4, oz_af]); for (i = [0 : 4]) translate([0.4 - 2.4, oz_ys + 4 + i * 3]) circle(2.8, $fn = 40); }
module oz_lever_b() intersection() {
    union() {
        ol_pl(oz_bot_z, oz_top_z) oz_leaf_2d(-2.6, -0.8, oz_zr + 1, oz_zs - 2) { polygon([[oz_W, oz_yb], [-1.4, oz_yb], [-0.8, oz_zs], [oz_W, oz_zs]]); translate([-3, oz_zr]) square([2.7, 1]); }
        ol_ex(oz_yb, oz_yb + oz_ab) polygon([[-5.35, oz_lz], [-2.35, oz_lz], [-2.35, oz_top_z], [-4.95, oz_top_z], [-5.35, oz_top_z - 0.4]]);
        ol_pl(oz_bot_z, oz_lz + 0.01) polygon([[oz_W + 0.2, oz_yb + 5.6], [oz_W - oz_pb, oz_yb + 2.4], [oz_W - oz_pb, oz_yb], [oz_W + 0.2, oz_yb + 0.1]]);
    }
    ol_ex(0, gd) translate([-9, 2.8]) square([11, 9]);        // (clear of the wall's low lip when it bends)
}
oz_ease = 0.6;
oz_yo = oz_yf + 3.5;                    // the outer edge starts again behind the front lever
module oz_slider_body() {
    difference() {
        ol_ex(oz_y0, gd) translate([0, oz_loose]) offset(delta = -oz_loose) oz_section_2d();
        // lanes: the wall's is closed in front (3 mm), the drawer's at the rear
        translate([-9, oz_y0 + 3, 0]) cube([9 + oz_W, gd, oz_lz]);
        translate([oz_D[0], -1, 0]) cube([oz_D[1] - oz_D[0], 1 + oz_ye + 1, oz_lz]);
        translate([oz_D[0], -1, 0]) cube([3.4 - oz_D[0], 1 + oz_ys, oz_lz]);
        // where the wall's rail comes into its lane as the slider moves out, the lane starts 0.6 wider: with the slider pushed to the wall and tipped,
        // its edge could catch on the rail's end after 14 mm (found by moving the parts in sim/ssim.c)
        ol_pl(0, oz_lz) polygon([[-5, oz_yo - 1], [oz_W + oz_ease, oz_yo - 1], [oz_W + oz_ease, oz_yo + 4], [oz_W, oz_yo + 19], [-5, oz_yo + 19]]);
        // beside the front lever the outer edge is open for a finger. The corner in front of it is sloped, so that it finds the wall's groove when the drawer closes
        ol_pl(0, 20) polygon([[-9, oz_y0 + 1.6], [-5.36, oz_y0 + 1.6], [-3.9, oz_y0 + 3.1], [0.4, oz_y0 + 8.5], [0.4, oz_yo], [-4.35, oz_yo + 4.5], [-5.36, oz_yo + 12], [-9, oz_yo + 12]]);        // (behind it a gentle slope: a square corner catches in the names engraved in the wall)
        for (q = [[0, 20, 0], [oz_top_z - 0.4, 20, oz_foot]]) ol_pl(q[0], q[1]) offset(q[2]) { oz_room_f(); oz_room_b(); }
        // a window to the back lever, from inside the empty bay: a flat 3 mm screwdriver goes in upright, a quarter turn, pull
        translate([1, oz_yb + 4.5, 0]) cube([20, 8, 4.8]);
        // ends: corners broken
        for (y = [oz_y0, gd]) for (z = [oz_bot_z - 0.2, oz_top_z]) translate([-20, y, z]) rotate([45, 0, 0]) cube([50, 0.8, 0.8], center = false);
        for (y = [oz_y0, gd]) for (s = [-5.35, 13.25]) translate([s, y, -1]) rotate([0, 0, 45]) cube([1, 1, 40], center = true);
    }
    oz_bent(oz_press_f, 4.8, oz_yr + oz_l / 2) oz_lever_f();
    oz_bent(-oz_press_b, -1.7, oz_zr - oz_l / 2) difference() { oz_lever_b(); oz_keyhole(); }
}
// for checks and pictures: a lever bent by so many degrees
oz_press_f = 0; oz_press_b = 0;
module oz_bent(a, s, y) if (a == 0) children(); else translate([s, y, 0]) rotate([0, 0, -a]) translate([-s, -y, 0]) children();
module oz_keyhole() { translate([-3, oz_yb + 7.85, 0]) cube([4, 1.3, 4.8]); translate([-2.7, oz_yb + 6.7, 0]) cube([0.8, 3.6, 4.8]); }
// the lever's color: its upper face, three layers, with an arrow the way it goes and an open padlock behind it
module oz_mark() {
    translate([0, 0, oz_top_z - 0.6]) linear_extrude(1) intersection() { offset(-0.05) { oz_pad_2d(); polygon([[3.1, oz_ys + 1], [5.75, oz_ys + 1], [4.9, oz_yf], [3.1, oz_yf]]); } translate([-5, oz_ys]) square([20, 40]); }
    translate([4.6, oz_yf + oz_far + 9, oz_top_z - 0.4]) linear_extrude(1) { rotate(90) lv_arrow_2d(7); translate([-3.5, 6 + 3.5]) children(); }
}
module oz_slider(right) mirror([right ? 1 : 0, 0, 0]) translate([-slide_gap / 2, 0, -slide_z() - oz_drop]) oz_slider_body();      // (the frame of slider(): its middle at the gap's middle)
module oz_lever_mark(right) mirror([right ? 1 : 0, 0, 0]) translate([-slide_gap / 2, 0, -slide_z() - oz_drop]) oz_mark() lb_padlock_2d(true, 7, 6);
// names: the sliders' on their upper face, the drawer's on its underside
module oz_words(name) { r = name == "slider_right";
    if (name == "slider_left" || r) mirror([r ? 1 : 0, 0, 0]) translate([-slide_gap / 2, 0, -slide_z() - oz_drop]) { oz_word_l(r); for (i = [1 : 1 : oz_dots]) translate([4, 76 + 5 * i, oz_top_z - 0.4]) cylinder(d = 2.8, h = 1); }
}
module oz_word_l(right) translate([6.9, (oz_yo + oz_yb) / 2 + 6, oz_top_z - 0.4]) linear_extrude(1) mirror([right ? 1 : 0, 0]) rotate(right ? 90 : -90) text(right ? "RIGHT SLIDER" : "LEFT SLIDER", size = 5, font = wl_font, halign = "center", valign = "center", spacing = wl_track);

// ---------------------------------------------------------------- cabinet wall (left): one groove per drawer, and its rail
module oz_wall_cut() translate([oz_lk, 0, 0]) ol_ex(-1, gd + 0.5) polygon([[-oz_gd, 1.4], [-1.8, 1.4], [-0.7, 2.5], [1, 2.5], [1, 10.4], [-oz_gd, 10.4]]);
// (the lowest drawer's starts higher: the wall's hooks for the bottom panel are under it)
module oz_wall_rail() translate([oz_lk, 0, 0]) ol_ex(4.0, oz_yw) let (z = ol_bot(cur_u()) ? 3.3 : 1.39, h = oz_rh) polygon([[-oz_gd - 0.01, z], [oz_rw, z], [oz_rw, h - 0.4], [oz_rw - 0.4, h], [-oz_gd - 0.01, h]]);

// ---------------------------------------------------------------- the drawer's sides
module oz_side() oz_left() {
    zb = ol_zb(); h = ol_h(cur_u());
    ol_ex(-0.01, drawer_len) polygon([[oz_B, zb], [oz_in, zb], [oz_in, h], [oz_B, h], [oz_B, 9.1], [13.5, 6.3], [13.5, 1.2], [11.4, 1.2], [11.6, 2.4], [oz_B, 2.4]]);
    oz_krib();
    // the rail under the slider, on its arm
    difference() {
        ol_pl(zb, 1.2) polygon([[oz_B + 0.5, oz_yd - 6], [oz_B, oz_yd - 6], [oz_rd[0] + 2, oz_yd], [oz_rd[0], oz_yd], [oz_rd[0], oz_ye], [oz_B + 0.5, oz_ye]]);
        translate([oz_rd[0], 0, zb]) rotate([0, 45, 0]) cube([0.8, 999, 0.8], center = true);
    }
    ol_ex(oz_yd, oz_ye) polygon([[oz_rd[0], 1.19], [oz_rd[1], 1.19], [oz_rd[1], oz_rh - 0.4], [oz_rd[1] - 0.4, oz_rh], [oz_rd[0] + 0.4, oz_rh], [oz_rd[0], oz_rh - 0.4]]);
}
// the groove's mouth at the rear is wider, so that the slider finds it
module oz_mouth() oz_left() hull() { ol_ex(drawer_len - 0.01, drawer_len + 1) polygon([[oz_B - 1, 0.7], [14.1, 0.7], [14.1, 6.6], [oz_B - 1, 9.6]]); ol_ex(drawer_len - 3, drawer_len) polygon([[oz_B - 1, 2.41], [13.4, 2.41], [13.4, 6.3], [oz_B - 1, 8.9]]); }
// ---------------------------------------------------------------- lock: rib, pocket, window (lib/one_layer_lock.scad has those of the drawers without sliders)
oz_kt = [-2.9, -1.15];                  // the rib
oz_kskin = 0.8;                          // solid between its pocket and the slider's groove: a bridge of 6 mm, the short way
oz_kh = 5.4;                             // its height
oz_kramp = 1.6;                          // slope under its rear end
oz_kf = 1.8;                             // the finger's height at its tip. It is at the rib's upper edge, its underside slopes (45 degrees):
                                        // a 24.2 mm drawer below has its finger near its top, and needs solid leg there
function oz_kz() = oz_kh - 0.1 - oz_kf;    // the tip's lower edge
oz_ktip = lk_tip - lk_xin;               // its tip: 1.15 behind the leg, as the other drawers'
oz_kledge = 0.6;                         // the ledge lies this far under the drawn drawer
oz_kup = 0.1;                            // and the pocket's roof this far over it
oz_kc1 = 0.6; oz_kc0 = 0.85;              // the window over the highest and under the lowest finger, unlocked
module oz_krib() translate([-oz_lk, 0, 0]) let (zb = ol_zb()) difference() {
    union() {
        ol_pl(zb, oz_kh) offset(-0.5) offset(0.5) { translate([oz_kt[0], -2]) polygon([[0, 0], [oz_kt[1] - oz_kt[0], 0], [oz_kt[1] - oz_kt[0], ok_y1 + 2 - 0.5], [oz_kt[1] - oz_kt[0] - 0.5, ok_y1 + 2], [0.5, ok_y1 + 2], [0, ok_y1 + 2 - 0.5]]); translate([-7, -2]) square([5, 2]); }
        intersection() {
            ol_pl(zb, oz_kz() + oz_kf) polygon([[oz_ktip, lk_ty0 + lk_li], [oz_ktip + lk_li, lk_ty0], [oz_kt[0] + 0.1, lk_ty0], [oz_kt[0] + 0.1, ok_y1 - 0.6], [oz_ktip + 1, ok_y1 - 0.6], [oz_ktip, ok_y1 - 1.6]]);
            ol_ex(0, 20) polygon([[oz_ktip, oz_kz()], [oz_kt[0] + 0.1, oz_kz() - (oz_kt[0] + 0.1 - oz_ktip)], [oz_kt[0] + 0.1, 20], [oz_ktip, 20]]);
        }
    }
    // the slope under the rear end
    translate([-9, ok_y1 - oz_kramp, zb]) rotate([90, 0, 90]) linear_extrude(9) polygon([[0, -0.01], [oz_kramp + 1, -0.01], [oz_kramp + 1, oz_kramp + 1]]);
    // edges of the finger's top, rib's top
    translate([oz_ktip, 0, oz_kz() + oz_kf]) rotate([0, 45, 0]) cube([0.5, 60, 0.5], center = true);
}
// the wall's pocket for it: open to the front
module oz_kpocket() let (z0 = ol_zb() - oz_kledge, z1 = oz_kh + oz_kup) translate([oz_ktip - 0.4, 0, 0]) rotate([90, 0, 90]) linear_extrude(-oz_kskin - oz_ktip + 0.4)
    polygon([[-1, z0 - 1.5], [0.2, z0 - 1.5], [1.7, z0], [ok_y1 + 0.5, z0], [ok_y1 + 0.5, z1], [1, z1], [-1, z1 + 2]]);
// the window in the leg (drawn at LOCK)
module oz_kwindow(k) let (zf = drawer_z(k) - oz_drop + oz_kz(), w1 = zf + oz_kf + oz_kup + oz_kc1 - lb_L, w0 = zf - (lk_x1 - lk_tip) - oz_kledge - oz_kc0 - lb_L, e = lk_li, xs = lk_x0 + lk_sp)
    lk_xz(lk_y0 - 1, lk_y1 + 1) polygon([[xs, w0], [lk_x1 - e, w0], [lk_x1 + 1, w0 - e - 1], [lk_x1 + 1, w1 + e + 1], [lk_x1 - e, w1], [xs, w1]]);
// the thicker wall. Under another drawer the next piece is the roof of the slider's groove; under a drawer without sliders that piece is ol_roof thick (lib/one_layer_sizes.scad)
module oz_wall_blank() let (z = drawer_z($drawer_index) - oz_drop, u = cur_u(), b = ol_bot(u) ? cab_z0 - z + 0.1 : $drawer_index > 0 && ol_simple(drawer_units($drawer_index - 1)) ? -0.7 : -1.3,
        z1 = ol_top(u) ? 3 : ol_under(u) ? 10.35 : ol_pitch(u) - 1.25, pl = ol_bot(u) ? ok_places() : []) translate([lk_xin - 0.01, 0, z]) difference() {
    union() { translate([0, 0, b]) cube([oz_lk + 0.01, gd, z1 - b]);
        // under another drawer: the roof of the groove, beside that drawer's side
        if (ol_under(u)) difference() { translate([0, 0, 3]) cube([oz_lk - 0.6, gd, 7.4 + oz_rf]); if (lk_on()) translate([-1, -1, 10.3]) cube([9, lk_ty1 + 2.2, 20]); } }
    for (p = pl) { translate([-1, p[0], b - 1]) cube([oz_lk + 3, p[1] - p[0], 4.5 - b]); for (y = p) translate([-1, y, 1.4]) rotate([45, 0, 0]) translate([0, -0.7, -0.7]) cube([oz_lk + 3, 1.4, 1.4]); }
}
