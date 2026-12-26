// The drawer lock and the one-layer drawers. Included by gridfinidrawer.scad. The ribs and ledges are in every cabinet with one-layer drawers,
// so that these drawers are the same everywhere; the leg only with drawer_lock = "blade".
//
// The lock is today's: same bar, same frame, same 3 mm lift, legs in the same place in the walls. New are, beside each one-layer drawer:
//   the wall is thicker (ol_lk), and the runner's groove lies in that part: it does not cross the leg or the wall's hooks.
//   the drawer has a rib behind each end of its front. It goes past the leg's inner side, and its finger sticks out behind the leg.
//   leg solid in front of the finger = LOCK, window = UNLOCK.
//   the rib touches nothing: the drawer rests on its runners.
//   the wall carries that corner, solid on solid. A slope lifts it onto the ledge.
//
// Frame: t from the wall's (thin) inner face toward the drawer, z from the drawer's underside. The leg: t -6.3 .. -3.7, y 2.5 .. 7.
/* [Hidden] */
ok_t = [-2.9, -1.3];                  // the rib
ok_skin = 0.8;                          // solid between its pocket and the runner's groove: a bridge of 6 mm, the short way
ok_h = 5.4;                             // its height
ok_ramp = 1.6;                          // slope under its rear end
ok_f = 2.6;                             // the finger's height at its tip, with its ridge. Its underside slopes (45 degrees)
ok_fy = 1.8;                            // the finger, front to back; its upper end is a ridge across, sloped both ways
ok_pass = false;
ok_rc = [0.6, 0.55];                    // where their ridges are, from the faces that hold: the finger's, the tooth's
ok_ly = 1.6;                            // the leg's tooth, front to back, its lower end is the same ridge. See ok_window.
function ok_z() = ok_h - 0.1 - ok_f;    // the tip's lower edge
ok_tip = lk_tip - lk_xin;               // its tip: 1.15 behind the leg, as the other drawers'
ok_ledge = 0.4;                         // the pocket's floor is this far under the rib: the drawer rests on its runners, not here
ok_up = 0.9;                           // and its roof this far over it (more than the runners' room)
ok_c1 = 0.65; ok_c0 = 0.6;               // the window over and under the finger, unlocked
module ok_rib() let (zb = ol_zb()) difference() {
    union() {
        ol_pl(zb, ok_h) offset(-0.5) offset(0.5) { translate([ok_t[0], -2]) polygon([[0, 0], [ok_t[1] - ok_t[0], 0], [ok_t[1] - ok_t[0], ok_y1 + 2 - 0.5], [ok_t[1] - ok_t[0] - 0.5, ok_y1 + 2], [0.5, ok_y1 + 2], [0, ok_y1 + 2 - 0.5]]); translate([-7, -2]) square([5, 2]); }
        intersection() {
            ol_pl(zb, ok_z() + ok_f) polygon([[ok_tip, lk_ty0 + lk_li], [ok_tip + lk_li, lk_ty0], [ok_t[0] + 0.1, lk_ty0], [ok_t[0] + 0.1, lk_ty0 + ok_fy], [ok_tip, lk_ty0 + ok_fy]]);
            ol_ex(0, 20) polygon([[ok_tip, ok_z()], [ok_t[0] + 0.1, ok_z() - (ok_t[0] + 0.1 - ok_tip)], [ok_t[0] + 0.1, 20], [ok_tip, 20]]);
            ol_yz(-20, 20) polygon([[lk_ty0, -1], [lk_ty0, ok_z() + ok_f - ok_rc[0]], [lk_ty0 + ok_rc[0], ok_z() + ok_f], [lk_ty0 + ok_fy, ok_z() + ok_f - ok_fy + ok_rc[0]], [lk_ty0 + ok_fy, -1]]);
        }
    }
    // the slope under the rear end
    translate([-9, ok_y1 - ok_ramp, zb]) rotate([90, 0, 90]) linear_extrude(9) polygon([[0, -0.01], [ok_ramp + 1, -0.01], [ok_ramp + 1, ok_ramp + 1]]);
}
// the wall's pocket for it: open to the front
module ok_pocket() if (!ol_simple_()) oz_kpocket(); else let (z0 = ol_zb() - ok_ledge, z1 = ok_h + ok_up) translate([ok_tip - 0.4, 0, 0]) rotate([90, 0, 90]) linear_extrude(-ok_skin - ok_tip + 0.4)
    polygon([[-1, z0 - 1.5], [0.2, z0 - 1.5], [1.7, z0], [ok_y1 + 0.5, z0], [ok_y1 + 0.5, z1], [1, z1], [-1, z1 + 2]]);
// the window in the leg (drawn at LOCK)
module ok_window(k) if (!ol_simple_()) oz_kwindow(k); else let (zf = drawer_z(k) - ol_drop + ok_z(), w1 = zf + ok_f + ok_c1 - lb_L, w0 = zf - (lk_x1 - lk_tip) - ok_c0 - lb_L, e = lk_li, xs = lk_x0 + lk_sp, r = ok_ly - ok_rc[1], yt = lk_y1 - ok_ly) {
    lk_xz(lk_y0 - 1, lk_y1 + 1) polygon([[xs, w0], [lk_x1 - e, w0], [lk_x1 + 1, w0 - e - 1], [lk_x1 + 1, w1], [xs, w1]]);
    // over the window: behind its ridge the tooth slopes up, in front of it the leg stays solid. So a drawer open a little is pushed shut; one open farther (to 6.5 mm)
    // stops the bar before LOCK, as an ordinary drawer does. (ok_pass: nothing in front of the ridge, the bar goes to LOCK and leaves that drawer free.)
    translate([xs, 0, 0]) rotate([90, 0, 90]) linear_extrude(9) { if (ok_pass) polygon([[lk_y0 - 1, w1 - 0.01], [yt + r, w1 - 0.01], [yt, w1 + r], [yt, w1 + 3.4], [lk_y0 - 1, w1 + 3.4]]); polygon([[lk_y1 + 1, w1 - 0.01], [yt + r, w1 - 0.01], [lk_y1 + 1, w1 + r + 1]]); }
}
// the thicker wall. Under another drawer it is only a strip over the slider's groove; under the cabinet's top the panel is the groove's roof.
// Beside the lowest drawer it leaves the places of the hooks for the bottom panel free (they need their room to bend): the slider runs over the pieces between
function ok_places() = [for (q = xj_wb) [min(q[0] - xj_ob, q[1] - xj_op) - 0.6, max(q[0] + xj_ob, q[1] + xj_op) + 0.6]];
module ok_wall_blank() for (k = [0 : num_drawers - 1]) in_drawer(k) if (ol_()) if (!ol_simple_()) oz_wall_blank(); else let (z = drawer_z(k) - ol_drop, u = cur_u(), b = ol_bot(u) ? cab_z0 - z + 0.1 : $drawer_index > 0 && ol_simple(drawer_units($drawer_index - 1)) ? -0.51 : $drawer_index > 0 && ol(drawer_units($drawer_index - 1)) ? -ol_roof : -1.3, up = $drawer_index < num_drawers - 1 ? drawer_units($drawer_index + 1) : 9,
        z1 = ol_top(u) || ol_under(u) ? min(ol_h(u) - 1, 8.5) : ol_pitch(u) - (ol(up) && !ol_simple(up) ? 0 : 0.5), pl = ol_bot(u) ? ok_places() : []) translate([lk_xin - 0.01, 0, z]) difference() {
    union() { translate([0, 0, b]) cube([ol_lk + 0.01, gd, z1 - b]);
    }
    ol_wall_corner(); wr_front();
    // over any other drawer: that drawer's sides end just below, so the shelf is thinner than its root there (ol_thin)
    if ($drawer_index > 0 && !ol(drawer_units($drawer_index - 1))) ol_ex(-1, gd + 1) polygon([[0, b], [ol_root, -ol_thin], [ol_lk + 1, -ol_thin], [ol_lk + 1, b - 1], [0, b - 1]]);
    for (p = pl) { translate([-1, p[0], b - 1]) cube([ol_lk + 3, p[1] - p[0], 3.5 - b]); for (y = p) translate([-1, y, 1.4]) rotate([45, 0, 0]) translate([0, -0.7, -0.7]) cube([ol_lk + 3, 1.4, 1.4]); }
}
