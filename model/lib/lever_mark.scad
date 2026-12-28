// LEVER MARK: "this lever: push down = unlock". The release lever in the second colour, beside its tip an arrow that points the way the lever goes, then an open padlock.
// Only for prints in two colours; prints with engraved words get none.
//
//   lever_mark(right = false, kind = lv_final)    the body for the second colour, in the slider's own frame (as slider()):
//                                                 slider minus mark in colour 1, slider and mark in common in colour 2.  Everything ends flush with the slider.
//     kind: one or several of "lever", "arrow", "unlock", joined by "+"
// Needs the drawer model: the functions of lib/slide_stops.scad, and lb_padlock_2d of lib/drawer_lock.scad, so the padlock is the lock bar's own drawing.
// It changes no shape: lever, gaps and springs stay as they are.
lv_final = "lever+arrow+unlock";
lv_deep = 0.4;                 // arrow and padlock: the last two layers of the slider's face
lv_from = ts_flank_d;          // the lever is coloured from here outward: its slope for the thumb and its outer face. The drawer's block pushes on the lever only below this
lv_max = 8.6;                  // arrow and padlock are at most this high, and equally high
lv_aw = 0.66;                  // the arrow's width, in heights
lv_pw = 8 / 9.6;               // the padlock body's width, in heights (as on the lock bar's label)
module lever_mark(right = false, kind = lv_final) if (ol_()) ol_lever_mark(right); else {
    if (right) mirror(X) lv_left(kind, true); else lv_left(kind, false);
}
function lv_has(kind, a) = len([for (w = lv_split(kind)) if (w == a) 1]) > 0;
function lv_split(t, i = 0, w = "") = i >= len(t) ? [w] : t[i] == "+" ? concat([w], lv_split(t, i + 1)) : lv_split(t, i + 1, str(w, t[i]));
module lv_left(kind, right) place([slider_thickness / 2, 0, 0], Y, Z, neg(X)) {      // (slider y, height, depth from the drawer face)
    $ts = ts_known() ? $ts : [ts_sums(false), ts_sums(true)];
    if (lv_has(kind, "lever")) translate([0, 0, lv_from]) linear_extrude(9) lv_lever_2d();
    translate([0, 0, slider_thickness - lv_deep]) linear_extrude(lv_deep + 1) {
        if (lv_has(kind, "arrow")) translate([lv_y0() + lv_aw * lv_h() / 2, lv_zm()]) lv_arrow_2d(lv_h());
        if (lv_has(kind, "unlock")) translate([lv_y0() + (lv_aw + lv_gap()) * lv_h(), lv_zm()]) lv_padlock_2d(lv_h(), right);
    }
}
// the lever behind the bend: 1.5 mm clear of the leaf spring and its fillet, so the seam between the colours lies where the lever is thick
module lv_lever_2d() ts_front() intersection() {
    offset(-0.05) union() { ts_head_room_2d(false); ts_lever_room_2d(false); }
    translate([ts_L(false) - ts_a(ts_L(false)) + 1.5, -20]) square(60);
}
// the flat face behind the lever's tip, as far as it stands out of the cabinet with the drawer fully open
function lv_y0() = ts_ftip() + (ts_short ? 6 : 7) + 0.6;
function lv_y1() = drawer_len / 2 - 1.0;
function lv_z0() = -slider_height() / 2 + 1.0;
function lv_z1() = ts_zw1() - 0.9;
function lv_tip() = ts_zd0() + ts_p(false) - ts_hh(false) / 2;                 // the middle of the lever's tip at rest
function lv_t(h) = max(0.6, 0.13 * h);                                         // the padlock's stroke, as in lb_padlock_2d
function lv_lock_w(h) = 1.52 * lv_pw * h - lv_t(h);                            // its width with the shackle swung out
function lv_gap() = ts_short ? 0.3 : 0.5;                                      // between arrow and padlock, in heights
function lv_h() = min(lv_max, lv_z1() - lv_z0(), (lv_y1() - lv_y0()) / (lv_aw + lv_gap() + lv_lock_w(6) / 6));
// arrow and padlock stand at the middle of the lever's way, from rest to pressed
function lv_zm() = max(lv_z0() + lv_h() / 2, min(lv_z1() - lv_h() / 2, lv_tip() - ts_p(false) / 2));
module lv_arrow_2d(h) let (w = h * lv_aw, b = h * 0.27, t = h * 0.44, r = 0.3, k = r * (sqrt(1 + pow(2 * t / w, 2)) - 1)) offset(r) offset(-r)       // k: what the rounding takes off the point
    polygon([[0, -h / 2 - k], [w / 2, -h / 2 + t], [b / 2, -h / 2 + t], [b / 2, h / 2], [-b / 2, h / 2], [-b / 2, -h / 2 + t], [-w / 2, -h / 2 + t]]);
// from 0 away from the lever. The shackle swings out to the right for the eye on both sliders, as on the lock bar
module lv_padlock_2d(h, right) let (w = lv_pw * h) if (right) translate([w / 2, 0]) lb_padlock_2d(true, h, w);
    else translate([1.02 * w - lv_t(h), 0]) mirror([1, 0]) lb_padlock_2d(true, h, w);
