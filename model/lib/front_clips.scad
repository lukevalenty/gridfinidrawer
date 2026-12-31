// THE FRONT'S CLIPS: two long bars that lie under a wide drawer's bottom, inside its front. Included by gridfinidrawer.scad after lib/joints_solid.scad.
//
// The front comes onto the drawer from above, so nothing of it can stand under the bottom's tabs: without the clips only the sides carry the bottom's front edge, and a wide one sags.
// When the front is down, a clip goes in at each of its ends, sideways, in a channel along the lower edge: under the sides' hooks, under every tab, to the middle. Now every tab lies on a clip, the clip
// lies on the front. And the front can't go up any more: the clips are in the way.
//
// ONE part, the same for both ends, and it does not matter which side of it is up or in front: it is symmetric, but for its two springs, and the channel has room for these on both sides.
// Its thick end stays outside and stops it. Springs: one near the thick end clicks into a pocket, one near the thin end only rubs, so the clip stays where it is while it is still on its way. Home both are free.
// Printing: the front lies on its inner face. The channel's mouth is on the bed, narrower than the clip: two lips hold it. Its ceiling is a gable of 45 degrees, no bridge. The clip lies flat; all its layers run along it.
kc_min = 4;                             // from this width on (2 and 3 wide sag little: they stay as they are)
function kc_on() = grid_width >= kc_min;
kc_dz = 0;                              // how much higher than usual the bottom lies (roll_cover.scad: its cover runs under it)
kc_h = 2.6; kc_a = 3.6 / 2;             // a clip: height, half its depth
kc_yc = -3.2;                           // its middle, from the front's inner face
kc_g = 0.2; kc_go = -0.05;              // room behind it; before it its beveled edges come to lie against the gable's slopes, so these start a little earlier
kc_ld = 2.1;                            // at least so much of the front stays under it
kc_lip = 0.8;                           // how far a lip stands over it, above and below; the lips are as thick as what the clip leaves
// the tabs' lower faces: the clip and its room fit under them, in whole layers of the bottom
function kc_leg() = max(0, ceil((face_z0_() + kc_ld + kc_h + sd_g(0.35, 2) - jt_z0 - kc_dz) / 0.2 - 0.01) * 0.2);
function kc_roof() = kc_dz + jt_z0 + kc_leg();
function kc_z() = kc_roof() - sd_g(0.35, 2) - kc_h;         // the channel's floor: here the clip lies
function kc_zc() = kc_roof() + 0.1;     // and its ceiling
// ---- the clip. Frame: x from the front's end inward, y to the rear, both from its middle; z up from its lower face
kc_e = 0.15;                            // it ends so much inside the front's end
function kc_x0() = cab_x0 + front_side_gap;
function kc_L() = gw / 2 - 0.2 - kc_x0() - kc_e;
kc_hd = 0.9; kc_hx = 6.35 - kc_e;                  // the thick end: how much thicker on each side; its length up to the stop, less the play there
kc_xb = 13;                             // the click: where it is in the drawer (x), the spring's half length, its thickness; the slit; how far the bump stands out (30 degrees on the way in, 50 on the way out)
kc_bl = 21; kc_bt = 1.25; kc_sl = 1.25; kc_p = 1.05; kc_bf = 1.75;
kc_ft = 1.1; kc_fx = [25.6, 12.6, 9.6]; // the spring that rubs: thickness; its root, its bump, its end, from the clip's thin end (so far that the clip is whole where its thin end carries the middle tab)
module kc_slit(a, b, y) translate([0, y + kc_sl / 2]) hull() for (x = [a, b]) translate([x, 0]) circle(d = kc_sl, $fn = 24);
module kc_bump(x, f, r, l) polygon([[x - f - r, kc_a - 0.01], [x - f, kc_a + kc_p], [x + f, kc_a + kc_p], [x + f + l, kc_a - 0.01]]);
// d: its edges are beveled, on the bed and above; not the slits' edges, so no wall gets thinner
module kc_plan(d = 0) { L = kc_L(); b = kc_xb - kc_x0() - kc_e; a = kc_a; h = kc_a + kc_hd;
    difference() {
        offset(delta = -d) union() { polygon([[0, 1.2 - h], [1.2, -h], [kc_hx - 0.3, -h], [kc_hx - 0.3, -a], [L - 2.5, -a], [L, -0.7], [L, 0.7], [L - 2.5, a], [kc_hx - 0.3, a], [kc_hx - 0.3, h], [1.2, h], [0, h - 1.2]]);
            if (!sd_no_spring) { kc_bump(b, kc_bf, kc_p * 0.84, kc_p * 1.732); kc_bump(L - kc_fx[1], 0.5, kc_p * 1.732, kc_p * 1.732); } }
        kc_slit(b - kc_bl, b + kc_bl, a - kc_bt - kc_sl);
        kc_slit(L - kc_fx[0], L - kc_fx[2] - kc_sl / 2, a - kc_ft - kc_sl); translate([L - kc_fx[2] - kc_sl, a - kc_ft - kc_sl / 2]) square([kc_sl * 0.75, 5]);
        for (m = [0, 1]) mirror([0, m]) polygon([[1.7, h + 1], [1.7, h - 1.4], [3.0, h - 1.4], [4.6, h], [4.6, h + 1]]);           // for a fingernail, to pull it out
    }
}
module kc_clip() { for (q = [[0, 0.3, 0.2], [0.2, kc_h - 0.4, 0], [kc_h - 0.3, 0.3, 0.2]]) translate([0, 0, q[0]]) linear_extrude(q[1]) kc_plan(q[2]); }
// home, in the drawer; the right one is the same part, turned over
module kc_home(right = false) if (right) translate([gw, 0, 0]) mirror(X) kc_left() ; else kc_left();
module kc_left() translate([kc_x0() + kc_e, kc_yc, kc_z()]) kc_clip();
// ---- the channel in the front
module kc_sec(t, lips = true) let (z0 = kc_z(), z1 = kc_zc(), y0 = kc_yc + kc_a + kc_g, y1 = kc_yc - kc_a - kc_go - t, w = (z1 - z0) / 2, c = min(w - 0.2, -y1 > 6 ? 0.8 : 9))
    polygon(concat(lips ? [[1, z0 + kc_lip], [y0, z0 + kc_lip], [y0, z0]] : [[1, z0]], [[y1, z0], [y1 - c, z0 + c], [y1 - c, z1 - c], [y1, z1]], lips ? [[y0, z1], [y0, z1 - kc_lip], [1, z1 - kc_lip]] : [[1, z1]]));
module kc_run(a, b) translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) children();
module kc_cut() {
    kc_run(kc_x0() - 1, gw - kc_x0() + 1) kc_sec(0);
    let (b = kc_xb, e = 0.2) or_dl() { kc_run(b - kc_bf - kc_p * 0.84 - e, b + kc_bf + kc_p * 1.732 + e) kc_sec(kc_p + 0.1, false);          // the click's pocket, on both sides of the clip
        let (c = gw / 2 - 0.2 - kc_fx[1], w = 0.5 + kc_p * 1.732 + e) kc_run(c - w, c + w) kc_sec(kc_p + 0.1, false);                                 // and where the spring that rubs comes to rest
        kc_run(kc_x0() - 1, kc_x0() + kc_hx + 0.15) kc_sec(kc_hd, false);                                                               // the thick end
        kc_thumb(); }
}
// the hollow at the front's end, on its inner side: here a finger takes hold of the clip (not under it: there the front has to stand on its bed)
module kc_thumb() let (x1 = kc_x0() + kc_hx + 0.15, z0 = kc_z() + 0.1, z1 = kc_zc() + 5, y = -2.2, r = 2) hull() { translate([kc_x0() - 9, y, z0]) cube([9 + kc_hx + 0.15, 4, 0.1]); translate([kc_x0() - 9, y, z1 - r]) cube([9 + kc_hx + 0.15 - r, 4, r]); translate([x1 - r, y + 4, z1 - r]) rotate([90, 0, 0]) cylinder(r = r, h = 4, $fn = 48); }
// ---- the bottom's tabs: as the others (tf_tabs), but they lie on the clips, and an outer leg stands on the bed, so the tab prints as a short bridge between two walls.
// Two kinds have no leg: a bottom that lies higher (there the tab is on the bed itself), and a flush one (floor_flush: there the comb of supports reaches up to the tab, as it does under the other lugs)
kc_r = [-kc_yc + kc_a + 0.3, 6.6];     // the leg: from, to
function kc_legged() = kc_leg() > 0 && !floor_flush;
function kc_reach() = kc_legged() ? kc_r[1] : tf_r;
function kc_th() = min(tf_h, floor((floor_t - 1.4 - (jt_z0 - fl_z0) - kc_leg()) / 0.2 + 0.01) * 0.2);
module kc_tabs() let (w = tf_w / 2, h = w + tf_s, r = kc_reach(), g = kc_leg(), t = kc_th()) for (x = or_tx()) translate([x, 0, jt_z0]) scale([1, -1, 1]) {
    translate([0, 0, g]) { linear_extrude(t) translate([-w, -1]) square([2 * w, 1 + r - 0.5]);
        hull() for (q = [[t - 0.8, 0], [t, 0.8]]) linear_extrude(q[0]) polygon([[-h + q[1], tf_n], [h - q[1], tf_n], [h - q[1], r - 0.6], [h - q[1] - 0.6, r], [0.6 + q[1] - h, r], [q[1] - h, r - 0.6]]); }
    if (kc_legged()) linear_extrude(g + 0.01) polygon([[-h, kc_r[0] + 0.5], [0.5 - h, kc_r[0]], [h - 0.5, kc_r[0]], [h, kc_r[0] + 0.5], [h, r - 0.6], [h - 0.6, r], [0.6 - h, r], [-h, r - 0.6]]); }
module kc_slots() let (w = tf_w / 2, h = w + tf_s + 0.45, R = kc_r[1] + 0.8, z0 = face_z0_()) for (x = or_tx()) translate([x, 0, 0]) scale([1, -1, 1]) {
    translate([0, 0, kc_roof() - 0.2]) linear_extrude(kc_th() + 0.2 + 1.6) polygon([[-w - 0.45, -1], [-w - 0.45, tf_n - tf_g], [-h, tf_n - tf_g], [-h, R], [h, R], [h, tf_n - tf_g], [w + 0.45, tf_n - tf_g], [w + 0.45, -1]]);
    translate([-h - 0.5, -1, z0 - 1]) cube([2 * h + 1, kc_r[1] + 1.3, kc_zc() - z0 + 1]);          // (below, the front's bevel stays whole)
    translate([-h - 0.5, -1, kc_z()]) cube([2 * h + 1, R + 1, kc_zc() - kc_z()]); }
// ---- the front's click (sp_prop) stands on solid plastic: here that is the channel's ceiling, so it is shorter. In a low front its tooth reaches less far under the bump, so it bends less
function kc_s0() = kc_zc() + 1.5;
