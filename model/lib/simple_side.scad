// Drawers without sliders ("simple"): the drawer's side carries its own runner, which runs in the very groove a slider would take. The cabinet's walls stay as
// they are, so every drawer can have sliders or not, and that can be changed later by printing new sides.
//   skid   along the whole side, low: it carries the drawer on the groove's lower lip
//   pad    at the rear end, high: it meets the groove's upper lip once the open drawer wants to tip
//   recess between them, as deep as the slider's groove: the wall's two rails pass through it
//   catch  (simple_stop) a long lever in a window of the side. Its hook meets the rear end of the wall's upper rail when the drawer is about two thirds out.
//          Pressing both levers down, from outside, lets the drawer go. Pushing the drawer in clicks past by itself.
// All of it prints on the side as it lies today, inner face down: skid, pad and hook are upright walls whose layer lines run the way they slide.
// Frame: x = from the drawer's front to the rear, y = height from the groove's middle, z = out of the side's outer face, toward the wall.
/* [Hidden] */
wl_plain = [for (k = [0 : num_drawers - 1]) sm_on(k)];      // no slider's name in the wall's groove there (lib/line_words.scad)
sm_reach = 3.1;       // skid and pad stand this far out: 0.7 of gap, 2.4 in the groove
sm_lo = 0.25;         // under the skid: a simple drawer hangs as low as one on sliders (two times fit), give or take 0.05
sm_hi = 0.25;         // over the pad
sm_front = 2.9;       // the recess is closed in front of this (the rails start at sk_shelf = 4)
sm_share = 0.68;      // opens this part of the drawer's length up to the catch
sm_hw = 4;            // hook: its solid length
sm_rake = 8;          // its face leans over the rail, so pulling draws it in
sm_ramp = 1.7;
sm_c = 0.5;           // room round the lever
sm_drop = 2.4;        // it can go down this far
sm_t = dt - 1.1;      // lever: its thickness (whole layers), clear of the rails
function sm_on(k) = drawer_units(k) >= 4 && slides_of(k) == "simple";      // (24.2 mm drawers have sliders; one-layer drawers their own runner)
function sm() = sm_on(is_undef($drawer_index) ? 0 : $drawer_index);
function sm_low() = groove_w0_of(cur_u()) < 24;                       // 4 units
function sm_a() = groove_mouth() / 2;
function sm_z0() = -sm_a() + sm_lo;                                   // skid
function sm_z1() = sm_z0() + (sm_low() ? 3.4 : 5);
function sm_p1() = sm_a() - sm_hi;                                    // pad
function sm_p0() = sk_r2_z() + sk_r2() + (sm_low() ? 0.4 : 0.6);
sm_rail_y = sk_shelf + sk_r2_len;                                     // the upper rail's rear end
sm_end = gd - 0.4;                                                    // (the groove ends just behind the drawer's inside)
sm_hy = min(sm_share * drawer_len + sm_rail_y, gd - 9);      // the hook's face
sm_open = sm_hy - sm_rail_y;                                          // the drawer stops this far out
sm_pad_y = sm_open + 3;
sm_y0 = sm_hy - (ts_short ? 60 : 72);                                                   // the lever's root, the end of its leaf
sm_leaf = ts_short ? 12 : 16;
function sm_at() = sk_r2_z() - 0.5;                                   // the lever's upper edge
function sm_ah() = sm_low() ? 3.4 : 5;                                // its height; the leaf's
function sm_lh() = sm_low() ? 2.8 : 3.4;
function sm_tip() = sk_r2_z() + sk_r2() - 0.05;                       // the hook's top
function sm_hend() = sm_hy + sm_hw + sm_ramp * (sm_tip() - sm_at()) + 1;
sm_th = [sm_hy - (ts_short ? 45 : 50), sm_hy - 30.5];                                     // where the thumb goes: outside the cabinet and clear of the front above
module sm_frame() place([-dt, 0, slide_z()], Y, Z, neg(X)) children();
module sm_lever_2d() let (t = sm_at(), h = sm_tip(), r = tan(sm_rake) * (h - t)) offset(-1) offset(1) {
    translate([sm_y0 - 2, t - sm_lh()]) square([sm_leaf + 6, sm_lh()]);
    offset(0.6) offset(-0.6) translate([sm_y0 + sm_leaf, t - sm_ah()]) square([sm_hend() - sm_y0 - sm_leaf, sm_ah()]);
}
module sm_hook_2d() let (t = sm_at(), h = sm_tip(), r = tan(sm_rake) * (h - t))
    polygon([[sm_hy, t - 2], [sm_hy, t], [sm_hy - r, h], [sm_hy + sm_hw, h], [sm_hy + sm_hw + sm_ramp * (h - t), t], [sm_hy + sm_hw + sm_ramp * (h - t), t - 2]]);
module sm_window_2d() let (t = sm_at(), b = t - sm_ah() - sm_c, y1 = sm_y0 + sm_leaf, e = sm_hend() + 0.7, p = sm_p0()) offset(0.6) offset(-0.6) {
    polygon([[sm_y0, t + sm_c], [sm_y0, t - sm_lh() - sm_c], [y1 - 1, t - sm_lh() - sm_c - 0.4], [y1 - 1, b - 0.5], [e, b - sm_drop], [e, p], [sm_hy - 1.6, p], [sm_hy - 1.6, t + sm_c]]);
}
// the hollow over the lever, for the thumb: it slopes in from both ends and from above
module sm_scoop() let (t = sm_at(), top = side_z1() - slide_z(), d = 4.1, a = sm_th[0], b = sm_th[1], s = 6) hull() {
    translate([a, t, -d]) cube([b - a, min(9, top - t - 3), 0.01]);
    translate([a - s, t, 1]) cube([b - a + 2 * s, min(9 + s, top - t + 1), 0.01]);
}
// a bar on the outer face, its rear end wedge-shaped in height and thickness so that it finds the groove
module sm_bar(y0, y1, a, b, dn, up, lead) let (r = sm_reach, e = 0.4) hull() {
    translate([y0, a, -1]) cube([y1 - lead - y0, b - a, 1 + r - e]);
    translate([y0 + e, a + e, -1]) cube([y1 - lead - y0 - e, b - a - 2 * e, 1 + r]);
    translate([y0, a + dn, -1]) cube([y1 - y0, b - a - dn - up, 1 + r - 1.4]);
}
module simple_side_body() {
    difference() {
        union() {
            translate([-dt, 0, side_z0]) cube([dt, drawer_len, drawer_height()]);
            sm_frame() sm_bar(xd_tilt + 0.3, sm_end, sm_z0(), sm_z1(), 1.6, 0, 4);
        }
        sm_frame() {
            translate([sm_front, sm_z1(), -groove_depth]) cube([drawer_len, sm_p0() - sm_z1(), 20]);
            if (simple_stop) { translate([0, 0, -dt - 1]) linear_extrude(30) sm_window_2d(); translate([0, 0, -dt - 1]) linear_extrude(1.4) offset(0.2) sm_window_2d(); sm_scoop(); }
        }
        xd_side_cut();
        if (!$jm_off) jm_marks("drawer_side_left");
    }
    sm_frame() {
        intersection() { sm_bar(sm_pad_y, sm_end, sm_p0(), sm_p1(), 0, 0.5, 4); translate([0, sm_p0(), -1]) cube([999, 99, 99]); }
        // thicker at its root, where the gap to the wall leaves room: it carries the open drawer
        translate([sm_pad_y, sm_p1() - 0.01, 0]) rotate([90, 0, 90]) linear_extrude(sm_end - 4 - sm_pad_y) polygon([[-0.5, -0.5], [0.5, -0.5], [0.5, 0], [0, 0.5], [-0.5, 0.5]]);
        if (simple_stop) translate([0, 0, -dt]) sm_lever();
    }
    xy_keys();
    xd_side_tines();
}
// its lower layers stay clear of the ones beside it, which spread on the bed: that room is in the window
module sm_lever() let (t = sm_at(), T = dt + sm_reach) {
    linear_extrude(sm_t) sm_lever_2d();
    difference() {
        linear_extrude(T) sm_hook_2d();
        translate([sm_hend() - 1, 0, T]) rotate([0, 45, 0]) cube([2, 60, 2], center = true);
    }
    // the ledge for the thumb: broad, its upper edge taken off
    hull() for (q = [[0, 0], [1.6, 0], [2.4, 0.9]]) translate([sm_th[0] + 1 + q[1], t - sm_ah() + 0.2, sm_t - 0.5]) cube([sm_th[1] - sm_th[0] - 2 - 2 * q[1], sm_ah() - 0.2 - q[1], 0.5 + 1 + q[0]]);
}
// the name, in the recess below the lever, one line from the front
module sm_words(right) if (assembly_marks && !$jm_off) let (d = jm_ink ? 0.4 : 0.6, m = right ? -1 : 1, b = simple_stop ? sm_at() - sm_ah() - sm_c - sm_drop - 0.3 : sm_p0(), s = min(wl_N, (b - sm_z1() - 0.8) / 0.956), c = min(sm_z1() + 0.5 + 0.478 * s, 0), n = wl_word(right ? "drawer_side_right" : "drawer_side_left"))
    wl_on([right ? gw + dt - groove_depth : -dt + groove_depth, 0, slide_z()], -m * Y, Z, -m * X, d, jm_ink ? "second" : "one") {
        wl_t(n, s, -m * 8, sm_z1() + 0.5, wl_al(-m));
    }
module simple_side(right = false) {
    difference() { if (right) translate([gw, 0, 0]) mirror(X) simple_side_body(); else simple_side_body(); sm_words(right); }
    drawer_lock_side_add(right);
}
