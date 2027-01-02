// The drawer lock with a lock spring that prints in place: lock_type = "spring". Widths 3 to 7.
// The usual lock since 29 December 2026: the whole lock is printed 3 and 5 wide and good (the lock cover of today 5 wide, 31 December: its shape is frozen), other widths are not printed yet, so the configurator still calls it experimental.
//
//   CABINET TOP   carries the lock spring under its skin: a slider on three links and a springy arm (lib/spring_lock_data.scad). It snaps to both ends of its way and rests relaxed there.
//                 The slider's arm reaches forward over the lock frame and ends in a knob
//   LOCK BAR      slides 12 mm in the front channel, the knob sits in a notch in it. Prints on its front: its ramps are smooth
//   LOCK FRAME    one U: a blade in each side wall, a crossbar over the drawers with lugs that run in closed slots of the bar. Bar left = frame up = LOCK, bar right = frame down = UNLOCK
//   LOCK COVER    closes the channel from below. A tooth on a spring arm holds it, a fingertip lets it go
// ASSEMBLY: the frame into the walls' slots, all the way down until it holds (lk_park, lib/drawer_lock.scad). The top upside down on the table, slider at UNLOCK, the bar in it. The cabinet upside down onto the
// top, 6 mm too far to the rear, then forward until it clicks. Through its open front: the frame's crossbar down into top and bar; bar to LOCK: now both stay by themselves; cover (up 5.6 mm toward UNLOCK, then
// toward LOCK until it holds). (The bar can't come later: at UNLOCK it reaches over the right wall.)
// To take a broken lock apart: open the top drawer, take the cover off from below.
//
// Lengths along x are the model's, z from the panel's underside (cab_z1). s: way of the bar from LOCK (0) to UNLOCK (12).
/* [Hidden] */
include <spring_lock_data.scad>

function sl_n() = grid_width;
sl_right = sl_n() == 3;                          // 3 wide: the slider's arm passes the window on its right, the cover's release is on the left
sl_shift = sl_right ? -6.4 : 0;      // so far that the spring's room leaves the root of the top's right side clip whole (1.1 of wall; at -4.2 it cut the clip off). (Cabinets this narrow have no other lock; configurator/together.js has these numbers too)
// (the window stands a little aside where the lugs and the spring need the room)
sl_wc = face_cx + sl_shift; sl_w0 = sl_wc - 19.4; sl_w1 = sl_wc + 19.4;      // window
sl_sc = sl_wc - 4.6;                             // the grip's middle at LOCK
sl_am = sl_right ? sl_w1 + 17.9 : sl_w0 - 14.3;                            // middle of the spring's travel
sl_u0 = sl_am + sl_d_x[0]; sl_u1 = sl_am + sl_d_x[1]; sl_v0 = sl_am + sl_d_xw[0]; sl_v1 = sl_am + sl_d_xw[1];      // where the slider's arm goes; behind the posts (v) it is wider
sl_S = 12; sl_lift = 2.6; sl_level = 2.8; sl_tan = tan(22);                  // the bar's way, the frame's, level stretch at LOCK, slope
function sl_up(s) = s <= sl_level ? sl_lift : max(0, sl_lift - (s - sl_level) * sl_tan);
sl_z0 = 1.05; sl_z1 = 3.15;                      // crossbar, at UNLOCK
sl_rf = 6.4;                                    // the channel's roof, in one level: 0.8 over the bar, 0.6 over the slider's arm (its threads may sag). 1.1 of the panel is left over it
sl_pl = 0.9; sl_cb = -0.1;                       // cover: its plate's top and bottom
sl_bz = 0.95; sl_bt = 5.6; sl_yb = 1.5;          // bar: underside, top, back
sl_hl = 3.4;                                     // half a lug
sl_side = 5.6;                                   // the cover goes on this far beside its place
sl_tw = 5; sl_hr = 4.2; sl_ht = 4.4; sl_lip = 2.1;
sl_kb = 2.6; sl_kw = 4.2;                        // half the width of the slider's arm and knob; behind the posts the arm is wider
// the knob stands alone on the bed until the arm is strung across to it, and the arm's threads pull at its top. The first one, 5.2 x 2.4, came off the bed and the ceiling printed onto the arm (29 December 2026).
// So it reaches further right than the arm, and has a low foot to the rear: under the crossbar, never under the bar's walls (the bar goes on over it)
sl_kr = 5.6; sl_kf = [-0.4, 3.6, 1.9, 0.6];        // the knob's reach to the right of the arm's middle; the foot: from, to, length, height
sl_fy = 3.7;                                     // the crossbar's low place is narrower in front of here: room for the foot
sl_last = 2 * face_cx - 2.7;
// lugs of the frame; the last but few stand left and right of the window
sl_lugs = let (l = sl_am - 14.6, r = sl_w1 + 22.1) sl_right ? [3.3, sl_last] : sl_n() < 6 ? [3.3, l, r, sl_last] : [3.3, 58, l, r, 2 * face_cx - 56, sl_last];
sl_rel = sl_lugs[sl_right ? 0 : len(sl_lugs) / 2] + 10.8;             // the cover's opening for a fingertip starts here, 14 long: no slot of the bar over it
sl_c0 = -6.6; sl_c1 = 2 * face_cx + 6.6 - sl_side;                                         // the cover, in its place
sl_posts = [sl_w0 - 4.5, sl_w1 + 3.2];                               // here two posts carry a beam under the window's rear edge (bar, frame and cover leave them 4.8 x 2.8)
sl_py = [1.9, 3.65];                                                 // the posts, from front to rear: between the bar and the crossbar, 0.4 from each
sl_bm = 5.6; sl_by = [2, 3.65];                                      // the beam's underside, 0.6 over the bar's back; its front, 0.4 behind the grip, and its rear: four threads side by side (with 0.1 more the slicer lays a fifth one through the air, thin as a hair)
// Ceilings start as strips that lie on solid plastic at both ends, the short way, with nothing but narrow slits between them: whichever way the slicer turns the next layer, it lies on plastic.
// (Printed 30 December 2026: gaps as wide as the strips, for the next layer to close. At rounded edges the slicer laid that layer along the gaps, 23 long over nothing, only two layers under the top)
sl_sw = 0.5; sl_sp = 5.4;                                            // width of a slit, about so far from one to the next
function sl_slits(a, b, p = sl_sp) = let (n = round((b - a) / p)) [for (i = [1 : 1 : n - 1]) a + i * (b - a) / n];
sl_za = sl_v0 + sl_sw / 2; sl_zb = sl_v1 - sl_sw / 2;                // one at each side of the arm's room, where the strips become longer
module sl_slit(x, y0, y1, z) translate([x - sl_sw / 2, y0, z - 0.04]) cube([sl_sw, y1 - y0, 0.24]);      // (one layer high)
sl_x0 = panel_x0 + 1.2; sl_x1 = panel_x1 - 1.2;                                            // channel
// hooks of the cover's rear edge and of its front edge
function sl_clear(x) = len([for (p = sl_d_pf) if (x - 0.5 < sl_am + p[0] + 6 && x + sl_tw + sl_side + 0.5 > sl_am + p[0] - 6) 1]) == 0;      // no pocket in front of a hinge's room
sl_rt = concat([for (i = [12 : -1 : 0]) let (x = sl_v0 - 12.3 - 12 * i) if (x > sl_c0 + 6 && sl_clear(x) && (x + sl_tw < sl_rel - 9 || x > sl_rel + 17.5)) x], sl_right ? [-0.4] : [],                      // left of the slider's arm: the last pocket ends 1.2 before its room
    [for (x = [sl_c0 + 9 : 12 : sl_c1 - 6.001]) if (x > sl_v1 + 1 && sl_clear(x) && (x + sl_tw < sl_rel - 9 || x > sl_rel + 17.5)) x]);
sl_ft = sl_right ? [2.2, 30.7, 89, 109.4]
    : [for (x = concat([for (i = [9 : -1 : 0]) if (sl_w0 - 6.5 - 24 * i > 6) sl_w0 - 6.5 - 24 * i], [sl_w1 + 13], [for (x = [sl_w1 + 49 : 24 : sl_c1 - 5.201]) x]))
        if (x - 12.6 > sl_am - 6 + sl_kr + 0.9 || x - 6.6 < sl_am - 6 - sl_kb - 0.9) x];
// under the slider's arm the crossbar is lower, as long as the arm passes there with the frame up: it dips down to the panel's underside, through an opening in the cover.
// So the arm can be 1.6 thick (the first one, 0.8, broke at a push on its end)
sl_ry = 16.56; sl_rb = 4.2;                                  // rear end of the arm's room
sl_nz = 1.3;
sl_n0 = sl_am - 6 - 0.4 - sl_kw - 0.35; sl_n1 = sl_am - 6 + sl_level + sl_kw + 0.35;
// the marks: behind the window, each where the grip stands when it applies
sl_mx = 13; sl_my = 17;      // (behind the channel, where the panel is thick)

if (lk_sp_on()) {
    assert(grid_width >= 3 && grid_width <= 7, "lock spring: widths 3 to 7 (2 wide has no room for its hinges)");
    assert(abs(panel_x0 + 16.55) < 0.01 && abs(panel_y0 + 9) < 0.01 && abs(lk_x0 + 14.3) < 0.01 && abs(panel_t - 7.5) < 0.01, "lock spring: only with the usual wall and panel thickness (7.5), rail thickness and overhang");
    assert(!carry_handle || ch_y0 > 56.5, "lock spring: the carry handle's tray runs into it (a cabinet at least 4 units deep)");
}

// ---------------------------------------------------------------- the spring
module sl_ex(L) for (l = L) translate([0, 0, l[0]]) linear_extrude(l[1] - l[0] + 0.001) for (q = [0]) sl_paths(l[2]);
module sl_paths(P) let (o = [for (i = 0, k = 0; i < len(P); k = k + len(P[i]), i = i + 1) k]) polygon([for (p = P) each p], [for (i = [0 : len(P) - 1]) [for (j = [0 : len(P[i]) - 1]) o[i] + j]]);
function sl_rp(z) = 2 + max(0, (1 - z) * 0.75);                               // a post: its foot is wider, it carries the link
sl_play = 0.3; sl_pp = 3.6;                    // play in the hinges; a post's height, up into the slider's or the panel's upper part, which starts 0.8 over the links
module sl_stack(p, h, g = 0, over = 0) for (i = [0 : round(h / 0.2) - 1]) translate([p[0], p[1], i * 0.2 - (i == 0 ? over : 0)]) cylinder(r = sl_rp((i + 0.5) * 0.2) + g, h = 0.201 + (i == 0 ? over : 0) + (i == round(h / 0.2) - 1 ? over : 0), $fn = 48);
module sl_link(p, q) difference() {
    linear_extrude(2.6) hull() for (c = [p, q]) translate(c) circle(r = 2 + sl_play + 1.7, $fn = 48);
    for (c = [p, q]) sl_stack(c, 2.6, sl_play, 0.2);
}
module sl_foot() let (x = sl_d_x[0] + sl_kb + 0.6) {
    linear_extrude(4.2) offset(r = 0.5, $fn = 24) offset(delta = -0.5) translate([x - sl_kb, -3.2]) square([sl_kb + sl_kr, 2.4]);
    linear_extrude(sl_kf[3]) offset(r = 0.5, $fn = 24) offset(delta = -0.5) translate([x + sl_kf[0], -2]) square([sl_kf[1] - sl_kf[0], 1.2 + sl_kf[2]]);
}
module sl_slider() { sl_ex(sl_d_sl); sl_foot(); for (p = sl_d_ps) sl_stack(p, sl_pp); }
sl_ends = [[sl_d_pf[0], sl_d_ps[0]], [sl_d_pf[1], sl_d_ps[1]], [sl_d_ps[2], sl_d_pa]];
module sl_at() translate([sl_am, 0, cab_z1]) children();
// slider and links as they print, or at LOCK / UNLOCK
module sl_moving(k = -1) sl_at() if (k < 0) { sl_slider(); for (e = sl_ends) sl_link(e[0], e[1]); }
    else let (P = sl_d_pose[k]) { translate([P[0][0], P[0][1], 0]) sl_slider(); for (i = [0 : 2]) let (q = P[i + 1]) translate([q[3], q[4], 0]) rotate(q[0]) translate([-q[1], -q[2], 0]) sl_link(sl_ends[i][0], sl_ends[i][1]); }

// ---------------------------------------------------------------- top panel
module sl_yz(x0, x1) lk_yz(x0, x1) children();
module sl_xz(y0, y1) lk_xz(y0, y1) children();
module sl_marks_2d() translate([sl_wc, sl_my]) if (lock_marks_style == "words") {
        translate([-sl_mx, 0]) text("LOCK", size = 4.2, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
        translate([sl_mx, 0]) text("UNLOCK", size = 4.2, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
    } else { translate([-sl_mx, 0]) lb_padlock_2d(false, 9.6, 8); translate([sl_mx, 0]) lb_padlock_2d(true, 9.6, 8); }
sl_md = min(lt_md, 0.5);                         // three layers stay under them
module sl_marks(over = 0) translate([0, 0, cab_z1 + panel_t - sl_md + (top_land > 0 ? lt_min : 0)]) linear_extrude(sl_md + over) sl_marks_2d();
// a post, from its outer side toward the window. As thick as bar, crossbar and slider let it be: it holds twice what the first ones did (4 x 1.5, one broke off in the hand).
// It is narrower where it goes through the cover's plate, on the slider's side it leaves room for the knob's foot, and the bar's back stays 0.9 away from it at both ends (the lugs stop the bar, not the posts). (On the bed it stands alone until the beam's threads pull at its top)
module sl_post(r) let (free = r != sl_right, y0 = sl_py[0], y1 = sl_py[1], foot = free ? [[-0.2, y0], [4.2, y0], [4.2, y1], [-0.2, y1]] : [[0, y0 + 0.7], [0.9, y0], [4.2, y0], [4.2, y1], [0, y1]])
    translate([sl_posts[r ? 1 : 0] + (r ? 4 : 0), 0, 0]) mirror([r ? 1 : 0, 0, 0]) {
        translate([0, 0, -0.01]) linear_extrude(1.22) polygon(foot);
        hull() { translate([0, 0, 1.2]) linear_extrude(0.01) polygon(foot); translate([0, 0, 3.2]) linear_extrude(3.8) polygon([[free ? -2 : 0, y0], [4.1, y0], [4.35, y0 + 0.3], [5.75, y1], [free ? -0.3 : 0, y1]]); }
    }
module sl_top_cut() {
    translate([sl_wc - face_cx, 0, 0]) lk_window_cut();
    translate([0, 0, cab_z1]) {
        difference() {
            union() {
                intersection() {
                    sl_yz(sl_x0, sl_x1) polygon([[-6.7, -1], [-6.7, sl_rf - 0.9], [-5.8, sl_rf], [6.3, sl_rf], [7.3, sl_rf - 1], [7.3, -1]]);
                    translate([0, 0, -2]) linear_extrude(30) lk_panel_inset_2d(1.2);
                }
                // the cover's bed, with the pockets for its rear hooks and the way up beside them
                sl_yz(sl_c0 - 0.4, sl_c1 + sl_side + 0.4) polygon([[6, -1], [9.55, -1], [9.55, sl_rf - 1], [8.55, sl_rf], [6, sl_rf]]);
                // the roof's strips, from the front wall to the wall behind, over the slider's arm to the solid edge of its room. Each slit ends over solid plastic: there the threads turn
                for (x = concat([sl_za, sl_zb], [for (e = sl_right ? [[sl_x0, sl_w0], [sl_w1, sl_za], [sl_za, sl_zb], [sl_zb, sl_x1]] : [[sl_x0, sl_za], [sl_za, sl_zb], [sl_zb, sl_w0], [sl_w1, sl_x1]]) each sl_slits(e[0], e[1])]))
                    sl_slit(x, -6.1, x > sl_v0 && x < sl_v1 ? sl_ry + 0.45 : x > sl_c0 && x < sl_c1 + sl_side ? 9 : 6.75, sl_rf);
            }
            // ledges under the bar
            for (x = sl_ft) sl_yz(x - 0.2, x + sl_tw - 0.2) polygon([[-7.2, -0.01], [-5.6, -0.01], [-5.6, 0.35], [-6.4, 1.15], [-7.2, 1.15]]);
            // the two posts and the beam on them. Behind the window the ceiling is a layer lower: threads 5 long from the beam to the wall tie the beam before the roof comes
            for (r = [false, true]) sl_post(r);
            translate([sl_posts[0] + 2, sl_by[0], sl_bm]) cube([sl_posts[1] - sl_posts[0], sl_by[1] - sl_by[0], 1.4]);
            let (a = sl_right ? sl_posts[0] - 0.2 : sl_v1, b = sl_right ? sl_v0 : sl_posts[1] + 4.2) difference() {
                translate([a, sl_by[0], sl_rf - 0.2]) cube([b - a, 9, 0.8]);
                for (x = sl_slits(a, b, 3.8)) sl_slit(x, sl_by[1] - 0.05, 9, sl_rf - 0.2);      // (strips 3.3 wide are walls all through, with four walls a side: they turn on the beam, lines of a filling would end just behind it)
            }
        }
        for (x = sl_rt) {
            sl_yz(x - 0.36, x + sl_tw + sl_side + 0.4) polygon([[9.3, 0.7], [10.95, 2.35], [10.95, sl_ht + 0.35], [9.7, sl_ht + 1.6], [9.3, sl_ht + 1.6]]);      // (closed below 6: the roof's strips hold on to the wall above)
            sl_yz(x + sl_side - 0.1, x + sl_tw + sl_side + 0.5) polygon([[9.3, -1], [10.95, -1], [10.95, sl_ht + 0.35], [9.7, sl_ht + 1.6], [9.3, sl_ht + 1.6]]);
        }
        for (q = [0, sl_side]) sl_yz(sl_rel + 9.7 + q, sl_rel + 12.75 + q) polygon([[9.3, -1], [10.55, -1], [10.55, sl_ht + 0.35], [9.3, sl_ht + 1.6]]);      // the strut's notches: in its place, and where it goes up
        // the way of the slider's arm, out of its room. Under its ceiling 0.6 is left: with 0.4 it sagged onto the arm and stuck (printed 29 December 2026)
        translate([sl_v0, sl_py[1] + 0.05, -1]) cube([sl_v1 - sl_v0, 11.02 - sl_py[1] - 0.05, 1 + sl_rf]);
    }
    sl_at() difference() {
        sl_ex([for (l = sl_d_neg) if (l[0] < sl_rf - 0.1) l]);
        translate([sl_d_xw[0] - 1, sl_ry, 5.6]) cube([sl_d_xw[1] - sl_d_xw[0] + 2, sl_rb, 2]);      // solid from wall to wall, four layers under the roof: the strips over the arm end on it
    }
    if (lock_marks != "none" && lock_marks_place == "top") sl_marks(1);
}
module sl_top_add() {
    sl_at() {
        translate([sl_d_br[0], sl_d_br[2], 0]) cube([sl_d_br[1] - sl_d_br[0], sl_d_br[3] - sl_d_br[2], sl_d_br[4]]);
        for (p = sl_d_pf) sl_stack(p, sl_pp);
        sl_ex(sl_d_arm); sl_stack(sl_d_pa, sl_pp);
    }
    if (part == "cabinet_top") sl_moving();
}

// ---------------------------------------------------------------- lock frame (at UNLOCK)
// a lug's outline, its middle at x: the bar's slope lifts its lower left part, the slope over it pushes its upper right part down
module sl_lug_2d(x, z = 0, g = 0) let (t = sl_hl * sl_tan, h = sl_hl, k = 0.4) translate([x, z]) offset(r = g + 0.3, $fn = 16) offset(delta = -0.3) mirror([1, 0])
    polygon([[-h, sl_z0 + t - k * sl_tan], [-k, sl_z0], [2.55, sl_z0], [h, sl_z0 + 0.35], [h, sl_z1 - t + k * sl_tan], [k, sl_z1], [-2.55, sl_z1], [-h, sl_z1 - 0.35]]);
module sl_notch() for (q = [[1, sl_fy + 0.01, sl_n1 - 1.6], [sl_fy, 8, sl_n1]]) sl_xz(q[0], q[1]) polygon([[sl_n0, sl_nz], [q[2], sl_nz], [q[2] + (9 - sl_nz) / sl_tan, 9], [sl_n0, 9]]);
sl_h = cab_z1 - cab_z0 + lk_tipd();
// The finger stands 0.3 behind the leg only when its drawer is all the way in. Printed 5 wide (30 December 2026): a drawer that stood 0.4 or more open was not caught. Its finger was still in the window, the
// leg went against it from below, and the crossbar is thin enough to give: the bar clicked at LOCK all the same, and nobody felt it. So only the leg's front, lk_cat thick, catches. Behind it the leg gives
// way over the whole lift (sl_wr further down than the window): what stands up to 2.8 open is caught as well, without any force. (No slope that pulls the drawer in: a hard pull would push the leg down on it)
sl_wr = 3.0;
module sl_windows() for (k = [0 : num_drawers - 1]) in_drawer(k) for (zf = lk_fz_k()) let (z = drawer_z(k) + zf - cab_z1, x = lk_x0)      // z: the finger's lower edge at its tip (from there down at 45 degrees; flat on slim drawers and on low ones with sliders)
    for (q = [[0, 0], [lk_y0 + lk_cat, sl_wr]]) sl_xz(q[0], 10) polygon([[x + 0.8, z - 0.8 - q[1]], [x + 1.15, z - 0.8 - q[1]], [x + 3.3, (th_() ? z - 0.8 : z - 2.95) - q[1]], [x + 3.3, z + 3], [x + 2.3, z + 2.1], [x + 0.8, z + 2.1]]);
module sl_frame() translate([0, 0, cab_z1]) let (w = 2 * face_cx, a0 = sl_posts[0] - 0.4, a1 = sl_posts[1] + 4.4) difference() {
    union() {
        for (r = [false, true]) lk_mirror(r) difference() {
            union() {
                sl_xz(lk_y0, lk_y1) let (e = lk_x1, q = 2.75) {
                    polygon([[lk_x0 + 0.77, -sl_h], [e - 0.77, -sl_h], [e, -sl_h + 0.77], [e, sl_z1], [lk_x0, sl_z1], [lk_x0, -sl_h + 0.77]]);
                    difference() { translate([e - 0.01, sl_z0 - q]) square([q + 0.01, q + 0.1]); translate([e + q, sl_z0 - q]) circle(r = q, $fn = 48); }
                }
            }
            sl_windows(); lk_notch(-sl_h);
        }
        difference() {
            union() {
                difference() {
                    translate([lk_x0, 2.1, sl_z0]) cube([w - 2 * lk_x0, lk_y1 - 2.1, sl_z1 - sl_z0]);
                    translate([0, 0, -1]) linear_extrude(9) polygon([[a0, 4.05], [a0 - 2.1, 1.95], [a0 - 2.1, 0], [a1 + 2.1, 0], [a1 + 2.1, 1.95], [a1, 4.05]]);      // clear of the posts
                }
                for (x = sl_lugs) { sl_xz(-0.8, 2.6) sl_lug_2d(x);
                    sl_yz(x - 4, x + 4) polygon([[4.1, sl_z1 - 0.1], [4.5, sl_z1 + 0.4], [5.3, sl_z1 + 0.4], [5.3, sl_z1 - 0.1]]); }      // pads: the frame meets the roof before a lug can ride over its slot
            }
            translate([sl_rel - 0.5, 1, 0]) cube([15, 7, 1.65]);                   // room for the fingertip
        }
        difference() { for (q = [[2.1, sl_fy + 0.01, sl_n1 - 1.6, sl_n1 + 0.55], [sl_fy, lk_y1, sl_n1 + 1.6, sl_n1 + 4.2]]) sl_xz(q[0], q[1]) polygon([[sl_n0 - 2.8, 1.05], [sl_n0 - 0.8, 0], [q[2], 0], [q[3], 1.05], [q[3], sl_nz], [sl_n0 - 2.8, sl_nz]]);
            for (x = sl_posts) translate([x - 0.4, 2, -1]) cube([4.8, 2.05, 9]); }
    }
    sl_notch();
    // beside the cover's bed the roof starts at 45 degrees
    for (r = [false, true]) lk_mirror(r) sl_yz(-20, -6) polygon([[5.4, sl_z1 + 0.5], [7.6, sl_z1 + 0.5], [7.6, sl_z1 - 1.7]]);
    if (assembly_marks) sl_frame_word();
}

// ---------------------------------------------------------------- lock bar (at LOCK)
module sl_sweep(x, g) for (e = [[0, sl_level], [sl_level, sl_level + sl_lift / sl_tan], [sl_level + sl_lift / sl_tan, sl_S]]) hull() for (s = e) sl_lug_2d(x - s, sl_up(s), g);
// a lug's slot: closed above and below over the whole way; only at UNLOCK open downward, where the frame goes in. The cover closes it
module sl_slot_2d(x, g = 0.4) let (h = sl_hl + 0.35, l = x - sl_S - h, r = x - sl_S + h, f = sl_z0 + (sl_hl - 0.4) * sl_tan - g) {
    sl_sweep(x, g); polygon([[l, -1], [l, sl_z0 + 0.6], [r, sl_z0 + 0.6], [r, f], [r + 0.45, f - 0.25], [r + 0.12, f - 0.45], [r + 0.12, -1]]); }
module sl_box(a, b) translate(a) cube(b - a);
module sl_grip() translate([sl_sc - lb_sc, 0, 0]) let (c = lb_sc) difference() {
    union() {
        intersection() { union() { lk_yz(c - 15, c + 15) lb_sec(false); lb_grip(); } sl_box([c - 15, -6.5, 2.6], [c + 15, 1.61, sl_bt]); }
        intersection() { union() { lk_yz(c - 15, c + 15) lb_sec(false); lb_grip(); } sl_box([c - 11.75, -6.5, 2.6], [c + 11.75, 1.61, 12]); }
    }
    lk_xz(lb_yf - 1, lb_yr + 1) lb_scoop_2d();
    for (i = [0 : lb_gn - 1]) let (d = lb_gd(i)) {
        lk_xz(lb_yf + i * lb_gs - 0.001, lb_yf + (i + 1) * lb_gs) lb_scoop_2d(d);
        lk_xz(lb_yr - (i + 1) * lb_gs, lb_yr - i * lb_gs + 0.001) lb_scoop_2d(d);
    }
}
module sl_bar(s = 0) translate([s, 0, cab_z1]) let (x0 = sl_lugs[0] - sl_S - sl_hl - 1.65, x1 = sl_last + sl_hl + 2, c = sl_sc, w = sl_rel) difference() {
    union() {
        difference() {
            sl_yz(x0, x1) polygon([[-6.4, 2.6], [-6.4, sl_bt - 0.5], [-5.9, sl_bt], [sl_yb, sl_bt], [sl_yb, sl_bz], [-3.3, sl_bz], [-5.05, 2.6]]);
            sl_box([c - 11.4, -7, 2.6], [c + 11.4, 1.61, 12]);
        }
        sl_grip();
        sl_yz(c - 11.4, c + 11.4) polygon([[-5.05, 2.61], [-3.3, sl_bz], [sl_yb, sl_bz], [sl_yb, 2.61]]);
        // closed behind the scoop: carries the grip
        translate([0, 0, sl_bz]) linear_extrude(5 - sl_bz) polygon([[c - 14.6, sl_yb - 0.01], [c + 14.6, sl_yb - 0.01], [c + 12.5, 3.7], [c - 12.5, 3.7]]);
        sl_yz(c - 12.5, c + 12.5) polygon([[sl_yb - 0.6, sl_bz], [3.7, sl_bz], [3.7, 3.4], [sl_yb - 0.6, 3.4]]);
    }
    sl_xz(-1.2, 20) for (x = sl_lugs) sl_slot_2d(x);
    sl_box([sl_am - 6 - sl_kb - 0.25, -3.55, -1], [sl_am - 6 + sl_kr + 0.25, 9, 9]);        // the knob's notch
    // room for the edge of the cover's release
    sl_box([w - 14.2, -9, -0.05], [w + 16.2, 2, 1.7]); sl_box([w + 16.1, -9, -0.05], [w + 21.8, -1.25, 1.7]);
    for (x = sl_ft) sl_box([x - 12.6, -9, -1], [x - 6.6, -5.2, 9]);                         // past the top's ledges, only at UNLOCK
    for (q = [[x0, 1], [x1, -1]]) linear_extrude(20) polygon([[q[0] - q[1], -7.4], [q[0] + q[1] * 3, -7.4], [q[0] + q[1] * 3, -6.4], [q[0], -3.4], [q[0] - q[1], -3.4]]);
    if (assembly_marks && !vl) translate([c, 3.7, 3.03]) rotate([90, 0, 180]) model_words("lock_bar", 0, "one");
    if (lock_marks != "none" && lock_marks_place == "front") translate([sl_shift, 0, 0]) lb_words();
}

// ---------------------------------------------------------------- lock cover (in its place)
// What holds it there: solid blocks that rise into the bays through which its rear hooks came up. Those are empty only when the cover is home (the two before held with a tooth 0.85 deep that bent aside. With the
// play, rounded corners and a thin print it slipped at 1 N, and the bar's left end, which at LOCK stands out past the cover, caught on the cover's end and pushed it: printed 5 wide, December 2026)
//   main catch    a block, 2.5 high, between a hook of the cover and the far wall of the bay: pushed toward UNLOCK, plastic stands against plastic. It sits on the end of a beam that bends down and springs up.
//                 Its face bears low, at the beam's middle or under it, so the push does not turn it out. A fingernail over the ledge in the opening draws it down
//   second catch  a shorter block in the last bay, on a tongue at the cover's right end (3 and 4 wide there is no room: on a small beam, in the bay of a hook that has 20 free to its right). Were the first one ever loose, the cover stops after 3, its hooks still hold it up
//   left end      reaches under the bar's end, also at LOCK: no edge there for the bar to push
//   at home nothing is bent. Bar and frame touch neither beam nor tongue
sl_h0 = max([for (x = sl_rt) if (x + 5 < sl_rel - 9) x]);                     // the hook before the ring
sl_kr1 = let (q = [for (x = sl_rt) if (x - 2.4 > sl_rel + 19) x]) len(q) > 0 ? min(q) - 2.4 : 0;           // the beam's root, before another hook. (Hooks between are left out. 1 and 2 wide there is none, and no such lock)
sl_two = sl_n() >= 5;                                                           // where the second catch is: at the right end, or on a small beam
sl_hn = sl_two ? max(sl_rt) : sl_right ? sl_rt[1] : sl_rt[0];                   // ... beside this hook
sl_kr2 = sl_two ? sl_hn - 12.6 : sl_n0 - 11.6;                                  // its root (the small beam's: 2.7 before the opening under the crossbar's low place)
sl_kh3 = 1.7; sl_kt3 = 1.3;                                                     // the small beam's block and its top
sl_kh = 2.5; sl_kh2 = 2.1; sl_kt = 2.1; sl_ky = 10.8;                           // the blocks' heights over the panel's underside, the beam's top, how far the blocks reach to the rear
function sl_catch() = [sl_h0 + 5.95, sl_h0 + 10.9];      // the main block (checks/check_cover.py)
function sl_hooks() = [for (x = sl_rt) if (x + 5 < sl_rel - 9 || x > sl_kr1) x];
module sl_pl(z0, z1, p) translate([0, 0, z0]) linear_extrude(z1 - z0) polygon(p);
// a block in the bay of hook x, from there to x1. Lower edges bevelled, its right face leans back above the middle. Left: in the bay clear of the ledge under the hook; in front of it a slanted face,
// with the same one on the cover behind it (sl_shoulder): pushed together, the block goes deeper into the bay
module sl_block(x, x1, h) intersection() {
    sl_yz(x + 5, x1) polygon([[7.5, sl_cb], [sl_ky - 0.4, sl_cb], [sl_ky, sl_cb + 0.4], [sl_ky, h - 0.3], [sl_ky - 0.3, h], [7.5, h]]);
    sl_xz(0, 20) polygon([[x + 5, -9], [x1, -9], [x1, 1.4], [x1 - 0.2, h], [x1 - 0.2, 9], [x + 5, 9]]);
    sl_pl(-5, 9, [[x + 6.3, 7.4], [x + 5.24, 9.24], [x + 5.95, 9.24], [x + 5.95, 20], [x + 20, 20], [x + 20, 7.4]]);
}
module sl_shoulder(x) sl_pl(sl_cb, sl_hr, [[x + 4.5, 7.5], [x + 5.95, 7.5], [x + 4.97, 9.2], [x + 4.5, 9.2]]);
module sl_arm() let (w = sl_rel, x = sl_h0) {
    union() {
        sl_block(x, x + 10.9, sl_kh);
        sl_yz(x + 6.3, sl_kr1 + 0.5) polygon([[7.5, sl_cb], [8.8, sl_cb], [9.2, sl_cb + 0.4], [9.2, sl_kt], [7.5, sl_kt]]);
        // the ledge: a fingernail goes up through the opening in front of it, over its little lip, and pulls it down. Close to the beam, so that the beam does not twist
        sl_yz(w + 0.2, w + 11) polygon([[5.7, sl_cb + 0.3], [6, sl_cb], [7.6, sl_cb], [7.6, 0.5], [6.3, 0.5], [6.1, 0.7], [5.7, 0.7]]);
    }
}
module sl_arm2() if (!sl_two) sl_arm3(); else let (x = sl_hn) difference() {
    union() {
        sl_block(x, x + 8.1, sl_kh2);
        sl_box([x - 12.6, 4.2, sl_cb], [sl_c1 - 2.4, 7.2, 0.7]);
        sl_box([x + 6.3, 7, sl_cb], [x + 8.1, 8, 0.7]);
    }
    sl_yz(x + 8.7, sl_c1 - 3) polygon([[5.5, 9], [5.5, 0.7], [5.7, 0.5], [7.3, 0.3], [7.3, 9]]);       // thinner at the rear: a nail goes over it
}
// 3 and 4 wide. The ledge for the nail is thin: the crossbar is close above it
module sl_arm3() let (x = sl_hn) {
    sl_block(x, x + 8.1, sl_kh3);
    sl_yz(x + 6.3, sl_kr2 + 0.5) polygon([[7.5, sl_cb], [8.8, sl_cb], [9.2, sl_cb + 0.4], [9.2, sl_kt3], [7.5, sl_kt3]]);
    sl_yz(x + 6.6, x + 13) polygon([[5.7, 0.3], [5.7, sl_cb + 0.2], [5.9, sl_cb], [7.6, sl_cb], [7.6, 0.3]]);
}
// the room for them in the cover
module sl_room() let (w = sl_rel, x = sl_h0, n = sl_hn) {
    sl_box([x + 5, 7.25, -1], [sl_kr1, 9.4, 9]);        // (the plate's edge in front of the beam: it cannot yield to the front)
    sl_pl(-1, 9, [[w - 0.3, 7.3], [w - 0.3, -1.5], [w + 0.5, -2.3], [w + 13.2, -2.3], [w + 14, -1.5], [w + 14, 7.3]]);      // the opening for the finger
    sl_box([sl_c1 - 1.2, 0, -1], [sl_c1 + 1, 9.4, 9]);      // the cabinet's side stands there while the cover goes up
    if (sl_two) { sl_box([n - 12.6, 3.9, -1], [sl_c1 + 1, 7.5, 9]); sl_box([n + 5, 3.9, -1], [sl_c1 + 1, 9.4, 9]); }
    else { sl_box([n + 5, 7.25, -1], [sl_kr2, 9.4, 9]); sl_box([n + 6.2, 2, -1], [n + 13.4, 7.3, 9]); }
}
// the left end goes on under the bar's end, in front of the cabinet's side
module sl_tab() sl_pl(sl_cb, sl_pl, [[sl_c0 + 2.5, -4.6], [sl_c0 - 6.4, -4.6], [sl_c0 - 7.6, -3.4], [sl_c0 - 7.6, -0.3], [sl_c0 + 2.5, -0.3]]);
module sl_cover() translate([0, 0, cab_z1]) let (w = sl_rel, f0 = max(max([for (x = sl_ft) if (x < w - 6) x]) + sl_tw + 0.6, min(sl_w1 + 1, w)), a = sl_w0, b = sl_w1, c0 = sl_c0, c1 = sl_c1) difference() {
    union() {
        difference() {
            union() {
                sl_box([c0, -4.8, sl_cb], [c1, 8.8, sl_pl]); sl_yz(c0, c1) polygon([[7.5, sl_cb], [8.8, sl_cb], [9.2, sl_cb + 0.4], [9.2, sl_hr], [7.5, sl_hr]]);      // (its lower edges are bevelled: a drawer that is lifted slides along under them)
                sl_yz(c0, c1) polygon([[-5.25, sl_cb + 0.4], [-4.85, sl_cb], [-3.5, sl_cb], [-3.5, sl_pl], [-4.7, sl_lip], [-5.25, sl_lip]]);
                for (x = concat([[a + 1, b - 1 - sl_side]], f0 < w + 9 ? [[f0, min(concat([w + 17.5], [for (x = sl_ft) if (x > w) x - 5.8]))]] : [])) sl_yz(x[0], x[1]) polygon([[-6.35, sl_cb + 0.4], [-5.95, sl_cb], [-4.8, sl_cb], [-4.8, sl_lip], [-6.35, sl_lip]]);      // (at the window, and beside the ring, where the plate is narrow)
                for (x = sl_ft) sl_yz(x, x + sl_tw) polygon([[-5.25, sl_cb], [-5.25, 0.25], [-6.35, 1.35], [-6.35, sl_lip], [-4.95, sl_lip], [-4.95, sl_cb]]);
                for (x = sl_hooks()) sl_yz(x, x + sl_tw) polygon([[9, sl_cb], [9, 0.65], [9.2, 0.85], [10.6, 2.25], [10.6, sl_hr], [7.5, sl_hr], [7.5, sl_cb]]);
            }
            sl_room();
        }
        sl_arm(); sl_arm2();
        sl_shoulder(sl_h0); sl_shoulder(sl_hn);
        sl_tab();
    }
    for (e = [[c0, 1], [c1, -1]]) {
        sl_xz(e[1] > 0 ? -0.3 : -4.6, 7.45) polygon([[e[0] - e[1], sl_cb + 0.2], [e[0], sl_cb + 0.2], [e[0] + e[1] * 2, sl_pl], [e[0] + e[1] * 2, sl_pl + 0.01], [e[0] - e[1], sl_pl + 0.01]]);
        sl_pl(sl_pl, 9, [[e[0] - e[1], -4.95], [e[0], -4.95], [e[0] + e[1] * 4, -3.4], [e[0] + e[1] * 4, -3], [e[0] - e[1], -3]]);
    }
    for (x = sl_posts) {
        sl_box([x - sl_side - 0.4, 1.3, -1], [x + 4.4, 4.1, sl_pl + 0.01]);
        for (q = [[x - sl_side - 0.4, -1], [x + 4.4, 1]]) sl_xz(1.3, 4.1) polygon([[q[0] - q[1] * 0.5, sl_pl - 0.6], [q[0], sl_pl - 0.6], [q[0] + q[1] * 0.9, sl_pl], [q[0] + q[1] * 0.9, sl_pl + 0.01], [q[0] - q[1] * 0.5, sl_pl + 0.01]]);
    }
    sl_box([sl_u0 - 0.2, -3.6, -2], [sl_u1 + sl_kr - sl_kb, 2.3, 1.2]); sl_box([sl_am, 1.8, -2], [sl_u1 + sl_kf[1] - sl_kb, 3.8, 1.2]);     // under the knob and its foot
    sl_box([sl_n0 - 8.9, 1.8, -2], [sl_n1 + 4.7, 7.3, 1.2]);      // the crossbar's low place comes down to here
    if (assembly_marks) sl_cover_word();
}

// ---------------------------------------------------------------- names
// LOCK FRAME: on the inner face of the left blade, in the longest piece without a window; if that is too short, on the crossbar's underside from 4 wide on.
// LOCK COVER: on its underside, clear of the thinner places
function sl_word_l() = wl_w(wl_word("lock_frame"), wl_H) + 0.25;
function sl_gaps() = let (W = [for (k = [num_drawers - 1 : -1 : 0]) let ($u = drawer_units(k), $drawer_index = k, $ts = ts_T[k], $fz = xd_fz[k]) for (zf = lk_fz_k()) drawer_z(k) + zf - cab_z1], t = concat([sl_z0 - 2.75], [for (z = W) z - 3.95 - sl_wr]), b = concat([for (z = W) z + 2.6], [-sl_h + 1.5]))
    [for (i = [0 : len(t) - 1]) [b[i], t[i]]];
module sl_frame_word() let (G = [for (g = sl_gaps()) if (g[1] - g[0] >= sl_word_l()) g]) if (!vl) {
    if (len(G) > 0) translate([lk_x1, (lk_y0 + lk_y1) / 2, (G[0][0] + G[0][1]) / 2]) multmatrix([[0, 0, 1, 0], [0, 1, 0, 0], [-1, 0, 0, 0], [0, 0, 0, 1]]) model_words("lock_frame", 0, "one", 0.4);
    else if (grid_width >= 4) translate([(sl_lugs[0] + sl_lugs[1]) / 2, 4.55, sl_z0]) rotate([0, 180, 0]) model_words("lock_frame", 0, "one", 0.4);
}
module sl_cover_word() if (!vl) translate([sl_wc, 2, sl_cb]) rotate([0, 180, 0]) model_words("lock_cover", 0, "one", 0.4);

// ---------------------------------------------------------------- hooks for lib/drawer_lock.scad
M_sl_frame = M_portal_y() ;
M_sl_bar = [[1, 0, 0, -sl_lugs[0] + sl_S + sl_hl + 1.65], [0, 0, -1, cab_z1 + 11.5], [0, 1, 0, 6.4], [0, 0, 0, 1]];
function M_portal_y() = [[1, 0, 0, -lk_x0], [0, 0, 1, sl_h - cab_z1], [0, -1, 0, lk_y1], [0, 0, 0, 1]];
module sl_part(name) {
    // (the number of the cabinet: before the name, or on another side that is hidden in the top; on the frame on a leg's side)
    if (assembly_marks && print_layout) {
        if (name == "lock_bar") { wh_say(wh_at([sl_sc, 3.7, cab_z1 + 3.03], -X, Z, Y, wh_mid(wl_word(name), wl_H, -0.48 * wl_H)), M_sl_bar); wh_say(wh_at([sl_sc, sl_yb, cab_z1 + 3.03], -X, Z, Y, [-22, 0, wl_N]), M_sl_bar); }
        if (name == "lock_cover") wh_say(wh_at([sl_wc, 2, cab_z1 + sl_cb], -X, Y, -Z, wh_mid(wl_word(name), wl_H, -0.48 * wl_H)), [[1, 0, 0, -sl_c0], [0, 1, 0, 6.35], [0, 0, 1, -cab_z1 - sl_cb], [0, 0, 0, 1]]);
        if (name == "lock_portal") let (G = [for (q = sl_gaps()) if (q[1] - q[0] >= sl_word_l()) q], z = len(G) > 0 ? (G[0][0] + G[0][1]) / 2 : -sl_h / 2) wh_say(wh_at([lk_x1, (lk_y0 + lk_y1) / 2, z], -Z, Y, X, wh_mid(wl_word("lock_frame"), wl_H, -0.48 * wl_H)), M_sl_frame);
    }
    if (name == "lock_portal") multmatrix(M_sl_frame) sl_frame();
    else if (name == "lock_bar") multmatrix(M_sl_bar) sl_bar();
    else if (name == "lock_cover") translate([-sl_c0, 6.35, -cab_z1 - sl_cb]) sl_cover();
    else if (name == "lock_bar_marks" || name == "lock_top_marks") {
        if (lock_marks != "inlay" || (name == "lock_top_marks") != (lock_marks_place == "top")) echo("drawer lock: no such inlay with these lock_marks settings");
        else if (name == "lock_top_marks") multmatrix(print_pose("cabinet_top")) sl_marks();
        else multmatrix(M_sl_bar) sl_bar_marks();
    }
}
module sl_bar_marks() intersection() { translate([sl_shift, 0, cab_z1]) lb_words(); translate([-20, lb_yf, cab_z1 + sl_bz]) cube([2 * face_cx + 60, lock_marks_depth, sl_bt - sl_bz]); }
module sl_assembly(s, k) {
    color("#e2b13c") translate([0, 0, sl_up(s)]) sl_frame();
    vl_up(1) color("#c0392b") sl_bar(s);
    vl_up(3) color(pc("cabinet_top")) { sl_cover(); sl_moving(k); }
    if (lock_marks == "inlay") vl_up(2) color(pu(lock_marks_place == "top" ? "cabinet_top" : "lock_bar")) if (lock_marks_place == "top") sl_marks(); else translate([s, 0, 0]) sl_bar_marks();
}
