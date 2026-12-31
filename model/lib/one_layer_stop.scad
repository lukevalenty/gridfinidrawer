// A stop for drawers that run on their bottom edges in the walls' grooves. Included by lib/one_layer.scad. Setting: one_layer_stop (gridfinidrawer.scad). For drawers without sliders.
//
// A piece of each of the drawer's sides is a spring arm: joined to the drawer at its front end, free at its rear end, where a tooth reaches into a pocket in the wall. Left and
// right are mirror images. The pocket's front end stops the tooth. Press both pads (on the drawer's sides, just in front of the cabinet) inward, and the drawer comes out.
//   the arm stands on the print bed, full height, and bends in the layers' plane. It is stiff up, down and along the drawer: only the way of the pad is soft.
//   the tooth holds over nearly its whole height: lifting the front, or a drawer that hangs, does not free it. What the play between drawer and wall takes away is sideways
//   only, and the tooth is much deeper than that (wr_tip).
//   the tooth's face and the pocket's end lean: a pull draws the tooth outward, deeper into the pocket.
//   the pad's back and the tray's edge behind the tooth end the arm's way.
//   going in, a long slope at the wall's front bends the arm. From there to the stop, and closed, the tooth is free on all sides.
//   the runner goes on below the arm: it carries the drawer, the arm carries nothing.
//   all of it takes wr_zone beside the lanes: at most one lane in the whole drawer.
//
// Frame (t, y, z): lib/one_layer.scad. Taller drawers on the same groove have the same arm.
/* [Hidden] */
wr_in = 37.5;           // at the stop this much of the drawer stays in the cabinet ...
wr_far = 182;           // ... or, in deeper cabinets, it opens this far: a pencil is out in front
wr_yr = 10.5;           // the tooth is this far in front of the drawer's rear end, or ...
wr_ym = 45;             // ... in drawers that stay further in, this far behind the wall's front
wr_zone = 2.2;          // the place beside the lanes, more than a drawer without the stop has there
wr_out = 4.0;           // the arm's outer face (t). The runner's strip ends at the drawer's side, ol_lk + ol_sg = 3.6
wr_te = 1.25;           // its thickness at the tooth. From its root to the pad: wr_tr()
wr_root = 38;           // its root is this far in front of the cabinet when the drawer is at the stop
wr_pad = [27.5, 10.5];  // the pad, the same way: front end, rear end
wr_pt = 2.7;            // the pad's thickness; its face lies in the drawer's side
wr_tip = 1.65;          // the tooth's tip (t). The wall's shelf ends at t = ol_lk = 3
wr_tl = [1.8, 4.2];     // the tooth's length at its tip, at the arm
wr_u = 7.2;             // the tooth's underside: 45 degrees, z = wr_u - t
wr_zt = 8.2;            // its top
wr_ln = 0.12;           // lean of the tooth's face and the pocket's end
wr_c = [0.65, 0.6, 0.65];   // the tooth's room in the pocket: at its tip, under it, over it
wr_ra = [1.5, 7];       // the slope at the wall's front: from this t to the shelf's face, over this length
wr_pitch = 7.68;        // pencils: a lane may be this narrow, 0.02 less than elsewhere (ol_n)
function wr_on() = ol_simple_() && (lw_() > 0 ? simple_stop : one_layer_stop);      // (low drawers for bins: with the setting of the other simple drawers)
function ol_stops() = len([for (k = [0 : num_drawers - 1]) if (du_ols(k) && (du_lw(k) ? simple_stop : one_layer_stop)) 1]) > 0;      // the walls have pockets for it somewhere
function wr_open() = min(drawer_len - (lw_() > 0 ? lo_keep : wr_in), max(wr_far, 0.66 * drawer_len));
// The tooth is near the drawer's rear corners. At the stop the drawer is held at two places on each side: the wall's front, and its own rear corners. Pulled at an angle it turns there: the side that is ahead
// goes away from its wall in front, and into it at the rear. (The first ones, printed 5 wide in December 2026, had the tooth 10 behind the front: the wall gave, about 1 kg sideways let that side pass, and
// it was too far ahead for the other one to help. Here it takes about five times as much. configurator/tests/hold_test.py)
function wr_ys() = min(drawer_len - wr_open() - wr_yr, wr_ym);      // the pocket's front end, from the wall's front
function wr_d() = wr_open() + wr_ys();                  // the tooth's face at its tip
function wr_tr() = 1.9 * pow((3 * (wr_root + wr_ys()) - wr_pa) / (3 * (wr_root + 10) - wr_pa), 1 / 3);      // (1.9 with the tooth at 10, printed and liked. Longer: thicker, so that the pads take the same force)
wr_pa = wr_root - (wr_pad[0] + wr_pad[1]) / 2;          // from the root to the pad's middle
function wr_ya() = wr_open() - wr_root;                 // the opening's front end: the arm's root
function wr_yb() = wr_d() + wr_tl[1] + 0.8;             // its rear end
function wr_py() = wr_open() - (wr_pad[0] + wr_pad[1]) / 2;     // the pad's middle
function wr_t1() = ol_in + ol_lk + wr_zone;             // the lanes begin
function wr_pz() = 9.6;                                 // the arm's top: 0.4 under the drawer's, in taller drawers as high as in the pencil drawers
module wr_box(t0, t1, y0, y1, z0, z1) translate([t0, y0, z0]) cube([t1 - t0, y1 - y0, z1 - z0]);
// beside the lanes: as high as they are
module wr_fill() if (wr_on() && lw_() == 0) let (r = one_layer_groove == "round", t = ol_in + ol_lk - 0.1, h = r ? gr()[1] + gr_h() + gr_e() : ol_rz(), y = r ? gr_ya() : 0) {
    wr_box(t, wr_t1(), gr_y0() - 0.1, drawer_len - 0.5, 0, r ? gr_ff() : ol_f);
    ol_ex(y, drawer_len - 0.5) polygon([[t, 0], [t, h], [wr_t1(), h], [wr_t1(), 0]]);
}
// taken out of the tray, before the arm is put in. On t, y, z
module wr_hole() if (wr_on()) wr_box(ol_lk + ol_sg, wr_t1(), wr_ya(), wr_yb(), -1, 60);
// the arm in plan: root with round corners, pad, tooth's end
module wr_arm_2d() let (P = wr_open(), a = wr_ya(), o = wr_out, q = P - wr_pad[0], p = P - wr_pad[1], e = wr_d() + wr_tl[1], i = o + wr_tr(), b = ol_lk + ol_sg + wr_pt) intersection() {
    offset(-1.2, $fn = 32) offset(1.2) union() { translate([-9, a - 9]) square([wr_t1() + 9 + 9, 9]);
        polygon([[o, a - 1], [i, a - 1], [i, q - 1], [b, q + (b - i)], [b, p - (b - i)], [i, p + 1], [o + wr_te, wr_d() - 2], [o + wr_te, e], [o, e]]); }
    translate([o, a - 0.01]) square([wr_tr() + 1.2, 199]);
}
module wr_arm() if (wr_on()) let (P = wr_open(), z = wr_pz(), s = ol_lk + ol_sg, o = wr_out, q = P - wr_pad[0], p = P - wr_pad[1], d = wr_d(), zs = ol_rt[1] + 0.45) {
    ol_pl(0, z) wr_arm_2d();
    // the pad's face: in the drawer's side, over the runner; ridges against slipping, an edge that is kind to the finger
    difference() {
        ol_ex(q, p) polygon([[o + 0.1, zs - 0.1], [s, zs + o - s], [s, z - 1], [s + 1, z], [o + 1.5, z], [o + 1.5, zs]]);
        for (y = [q, p]) translate([s, y, 0]) rotate(45) translate([-0.42, -0.42, -1]) cube([0.84, 0.84, 40]);
        for (y = [q + 2.5 : 3 : p - 2]) translate([s, y, 0]) rotate(45) translate([-0.3, -0.3, -1]) cube([0.6, 0.6, 40]);
    }
    // the tooth
    intersection() {
        ol_pl(0, wr_zt) polygon([[wr_tip, d], [wr_tip, d + wr_tl[0] - 0.3], [wr_tip + 0.3, d + wr_tl[0]], [o + 0.1, d + wr_tl[1]], [o + 0.1, d + wr_ln * (o + 0.1 - wr_tip)]]);
        ol_ex(d - 1, d + 9) polygon([[wr_tip, wr_u - wr_tip], [o, wr_u - o], [o + 0.1, wr_u - o - 0.1], [o + 0.1, 40], [wr_tip, 40]]);
    }
}
// in the wall: the pocket for the tooth, from the stop to where it is when the drawer is closed, and the slope at the front
module wr_recess() if (wr_on()) let (t = wr_tip - wr_c[0], e = ol_lk + 1, y1 = wr_d() + wr_tl[1] + 4) {
    intersection() {
        ol_pl(0, wr_zt + wr_c[2]) polygon([[t, wr_ys() + wr_ln * (t - wr_tip)], [e, wr_ys() + wr_ln * (e - wr_tip)], [e, y1], [t, y1]]);
        ol_ex(0, y1 + 1) polygon([[t, wr_u - wr_c[1] - t], [e, wr_u - wr_c[1] - e], [e, 40], [t, 40]]);
    }
}
// (the slope: over the shelf's whole height, instead of the short one of ol_wall_corner)
module wr_front() if (wr_on()) ol_pl(-5, 60) polygon([[wr_ra[0], -1], [wr_ra[0], 0], [ol_lk + 0.01, wr_ra[1]], [ol_lk + 1, wr_ra[1]], [ol_lk + 1, -1]]);
