// The second LOCK COVER (31 December 2026), only for check_cover.py: the check has to find its fault. Its tooth slipped out of the notch at about 1 N, printed.
sl_ar = sl_right ? 9.2 : 13.5;                   // the arm's root is this far before the ring's opening (3 wide a hook stands there)
sl_af = [7.5, 7.85, 8.6];                        // its front face: at its root, where the ring starts, at the tooth. The raised crossbar passes in front of it, also while it is bent
sl_tip = 10.4;                                   // the tooth's tip. The notch ends at 10.55, the wall in front of it at 9.55
function sl_ring(x) = [x + 0.8, x + 12.8];       // the ring's opening for the fingertip
module sl_eye(w) intersection() { offset(r = 2.5, $fn = 48) offset(delta = -2.5) let (r = sl_ring(w)) translate([r[0], -0.4]) square([r[1] - r[0], 12]); translate([w - 1, -9]) square([16, 9 + 7.4]); }
module sl_arm() let (w = sl_rel, r = w - sl_ar, q = sl_ring(w), f = sl_af) difference() {
    union() {
        sl_pl(sl_cb, sl_hr, [[r - 0.6, 7.4], [r, f[0]], [w - 0.8, f[1]], [w + 12.3, f[2]], [w + 12.3, 9.3], [r + 0.1, 9.3], [r, 9.2], [r - 0.6, 9.2]]);
        // the tooth. Its face leans a little, so that it bears at its tip
        difference() { sl_pl(sl_cb, sl_hr, [[w + 9.8, 9.1], [w + 9.8, 9.3], [w + 10.85, 10.3], [w + 11.1, sl_tip], [w + 12.42, sl_tip], [w + 12.36, 9.5], [w + 12.3, 9.3], [w + 12.3, 9.1]]);
            sl_yz(w, w + 14) polygon([[9.15, sl_hr + 0.01], [10.6, sl_hr - 1.44], [12, sl_hr - 1.44], [12, sl_hr + 0.01]]); }
        // the ring, no higher than the plate: when the cover goes on, a lug of the frame can stand over it
        sl_pl(sl_cb, sl_pl, [[w - 0.6, -1.6], [w, -2.2], [w + 13.6, -2.2], [w + 14.2, -1.6], [w + 14.2, 8], [w + 12.5, 9.3], [w - 0.6, 9.3]]);
    }
    translate([0, 0, sl_cb - 1]) linear_extrude(9) sl_eye(w);
}
// the room for arm and ring in the cover: so much more than they need when the tooth is all the way out
module sl_room() let (w = sl_rel, r = w - sl_ar) sl_pl(-1, 9, [[r, 7.6], [r, 7.35], [r + 0.15, 7.1], [r + 0.4, 7], [w - 2, 6.6], [w - 2, -3.3], [w - 1.5, -3.8], [w + 14.8, -3.8], [w + 15.3, -3.3], [w + 15.3, 9.4], [r, 9.4]]);
module sl_cover() translate([0, 0, cab_z1]) let (w = sl_rel, f0 = max(max([for (x = sl_ft) if (x < w - 6) x]) + sl_tw + 0.6, min(sl_w1 + 1, w)), a = sl_w0, b = sl_w1, c0 = sl_c0, c1 = sl_c1) difference() {
    union() {
        difference() {
            union() {
                sl_box([c0, -4.8, sl_cb], [c1, 8.8, sl_pl]); sl_yz(c0, c1) polygon([[7.5, sl_cb], [8.8, sl_cb], [9.2, sl_cb + 0.4], [9.2, sl_hr], [7.5, sl_hr]]);      // (its lower edges are bevelled: a drawer that is lifted slides along under them)
                sl_yz(c0, c1) polygon([[-5.25, sl_cb + 0.4], [-4.85, sl_cb], [-3.5, sl_cb], [-3.5, sl_pl], [-4.7, sl_lip], [-5.25, sl_lip]]);
                for (x = concat([[a + 1, b - 1 - sl_side]], f0 < w + 9 ? [[f0, min(concat([w + 17.5], [for (x = sl_ft) if (x > w) x - 5.8]))]] : [])) sl_yz(x[0], x[1]) polygon([[-6.35, sl_cb + 0.4], [-5.95, sl_cb], [-4.8, sl_cb], [-4.8, sl_lip], [-6.35, sl_lip]]);      // (at the window, and beside the ring, where the plate is narrow)
                for (x = sl_ft) sl_yz(x, x + sl_tw) polygon([[-5.25, sl_cb], [-5.25, 0.25], [-6.35, 1.35], [-6.35, sl_lip], [-4.95, sl_lip], [-4.95, sl_cb]]);
                for (x = sl_rt) sl_yz(x, x + sl_tw) polygon([[9, sl_cb], [9, 0.65], [9.2, 0.85], [10.6, 2.25], [10.6, sl_hr], [7.5, sl_hr], [7.5, sl_cb]]);
            }
            sl_room();
        }
        sl_arm();
    }
    for (e = [[c0, 1], [c1, -1]]) {
        sl_xz(-4.6, 7.45) polygon([[e[0] - e[1], sl_cb + 0.2], [e[0], sl_cb + 0.2], [e[0] + e[1] * 2, sl_pl], [e[0] + e[1] * 2, sl_pl + 0.01], [e[0] - e[1], sl_pl + 0.01]]);
        sl_pl(sl_pl, 9, [[e[0] - e[1], -4.95], [e[0], -4.95], [e[0] + e[1] * 4, -3.4], [e[0] + e[1] * 4, -3], [e[0] - e[1], -3]]);
    }
    for (x = sl_posts) {
        sl_box([x - sl_side - 0.4, 1.3, -1], [x + 4.4, 4.1, sl_pl + 0.01]);
        for (q = [[x - sl_side - 0.4, -1], [x + 4.4, 1]]) sl_xz(1.3, 4.1) polygon([[q[0] - q[1] * 0.5, sl_pl - 0.6], [q[0], sl_pl - 0.6], [q[0] + q[1] * 0.9, sl_pl], [q[0] + q[1] * 0.9, sl_pl + 0.01], [q[0] - q[1] * 0.5, sl_pl + 0.01]]);
    }
    sl_box([sl_u0 - 0.2, -3.6, -2], [sl_u1 + sl_kr - sl_kb, 2.3, 1.2]); sl_box([sl_am, 1.8, -2], [sl_u1 + sl_kf[1] - sl_kb, 3.8, 1.2]);     // under the knob and its foot
    sl_box([sl_n0 - 8.9, 1.8, -2], [sl_n1 + 4.7, 7.3, 1.2]);      // the crossbar's low place comes down to here
}

function sl_catch() = [sl_rel + 9.8, sl_rel + 12.4];
function sl_hooks() = sl_rt;
sl_two = false;
