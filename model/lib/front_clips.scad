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
kc_ch = 2.8;                            // its height. (Whole layers; the channel is kc_h + 0.45 high)
kc_nk = [6.9, 0.1];                     // behind the thick end it is a little deeper, for so long: that part comes into the channel last and holds the end still
// THE CLICK. A stiff leaf, held at both ends, with a bump in its middle; behind it a slit, and the clip's back. Home the bump fills its pocket: its two slopes lie against the pocket's two ends, the leaf is straight.
// So the clip can't move along, and not away from the slopes of the channel's ceiling; those keep it at its height
// leaf, slit, bump, its slopes on the way in and out, the slit's half length. (Printed 31 December in three strengths, calculated 1 : 2 : 3: nobody could feel a difference, all held well. This is the softest.)
kc_q = [1.5, 0.95, 0.95, 35, 42, 18.5];
kc_pk = [10.17, 16.77];                 // the pocket, in the drawer (x): its two ends
kc_sy = 2.08;                           // at this distance from the clip's middle the bump is as long as the pocket, less kc_sx at each end
kc_sx = 0.04;
kc_p = 1.05;                            // (the pocket's depth)
kc_ft = 1.1; kc_fl = 1.25; kc_fp = 1.0; kc_fx = [25.6, 12.6, 9.6]; // the spring that rubs: thickness; its slit; its bump's height; its root, its bump, its end, from the clip's thin end (so far that the clip is whole where its thin end carries the middle tab)
module kc_slit(a, b, y, d) translate([0, y + d / 2]) hull() for (x = [a, b]) translate([x, 0]) circle(d = d, $fn = 24);
function kc_cot(a) = 1 / tan(a);
// (base, tip: where the bump's two slopes start and end)
module kc_bump() let (o = -kc_x0() - kc_e, a = kc_pk[0] + kc_sx + o, b = kc_pk[1] - kc_sx + o, lo = kc_a - 0.01 - kc_sy, hi = kc_a + kc_q[2] - kc_sy) polygon([[a + lo * kc_cot(kc_q[4]), kc_a - 0.01], [a + hi * kc_cot(kc_q[4]), kc_a + kc_q[2]], [b - hi * kc_cot(kc_q[3]), kc_a + kc_q[2]], [b - lo * kc_cot(kc_q[3]), kc_a - 0.01]]);
module kc_rub(x) polygon([[x - 0.5 - kc_fp * 1.732, kc_a - 0.01], [x - 0.5, kc_a + kc_fp], [x + 0.5, kc_a + kc_fp], [x + 0.5 + kc_fp * 1.732, kc_a - 0.01]]);
// d: its edges are beveled, on the bed and above; not the slits' edges, so no wall gets thinner
module kc_plan(d = 0) { L = kc_L(); m = (kc_pk[0] + kc_pk[1]) / 2 - kc_x0() - kc_e; a = kc_a; n = a + kc_nk[1]; h = kc_a + kc_hd; s = kc_hx - 0.15; e = s + kc_nk[0];
    difference() {
        offset(delta = -d) union() { polygon(concat([[0, 1.2 - h], [1.2, -h], [s, -h], [s, -n], [e - 1.5, -n], [e, -a], [L - 2.5, -a], [L, -0.7]], [[L, 0.7], [L - 2.5, a], [e, a], [e - 1.5, n], [s, n], [s, h], [1.2, h], [0, h - 1.2]]));
            if (!sd_no_spring) { offset(r = -0.5, $fn = 32) offset(delta = 0.5) { kc_bump(); translate([m - 12, 0]) square([24, a]); } kc_rub(L - kc_fx[1]); } }      // (round where the bump leaves the leaf: there it bends most)
        kc_slit(m - kc_q[5], m + kc_q[5], a - kc_q[0] - kc_q[1], kc_q[1]);
        kc_slit(L - kc_fx[0], L - kc_fx[2] - kc_fl / 2, a - kc_ft - kc_fl, kc_fl); translate([L - kc_fx[2] - kc_fl, a - kc_ft - kc_fl / 2]) square([kc_fl * 0.75, 5]);
        for (m = [0, 1]) mirror([0, m]) polygon([[1.7, h + 1], [1.7, h - 1.5], [3.0, h - 1.5], [4.8, h], [4.8, h + 1]]);           // for a fingernail, to pull it out
    }
}
// its thin end gets lower, too: it climbs over the edges beside the tabs' slots
module kc_clip() let (L = kc_L(), n = 0.8) intersection() { union() for (q = [[0, 0.3, 0.2], [0.2, kc_ch - 0.4, 0], [kc_ch - 0.3, 0.3, 0.2]]) translate([0, 0, q[0]]) linear_extrude(q[1]) kc_plan(q[2]);
    translate([0, 9, 0]) rotate([90, 0, 0]) linear_extrude(18) polygon([[-1, 0], [L - n, 0], [L, n], [L, kc_ch - n], [L - n, kc_ch], [-1, kc_ch]]); }
// home, in the drawer; the right one is the same part, turned over
module kc_home(right = false) if (right) translate([gw, 0, 0]) mirror(X) kc_left() ; else kc_left();
module kc_left() translate([kc_x0() + kc_e, kc_yc, kc_z()]) kc_clip();
// ---- the channel in the front
module kc_sec(t, lips = true) let (z0 = kc_z(), z1 = kc_zc(), y0 = kc_yc + kc_a + kc_g, y1 = kc_yc - kc_a - kc_go - t, w = (z1 - z0) / 2, c = min(w - 0.2, -y1 > 6 ? 0.8 : 9))
    polygon(concat(lips ? [[1, z0 + kc_lip], [y0, z0 + kc_lip], [y0, z0]] : [[1, z0]], [[y1, z0], [y1 - c, z0 + c], [y1 - c, z1 - c], [y1, z1]], lips ? [[y0, z1], [y0, z1 - kc_lip], [1, z1 - kc_lip]] : [[1, z1]]));
module kc_run(a, b) translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) children();
module kc_cut() {
    kc_run(kc_x0() - 1, gw - kc_x0() + 1) kc_sec(0);
    let (e = 0.2) or_dl() { kc_run(kc_pk[0], kc_pk[1]) kc_sec(kc_p + 0.1, false);          // the click's pocket, on both sides of the clip
        let (c = gw / 2 - 0.2 - kc_fx[1], w = 0.5 + kc_p * 1.732 + e) kc_run(c - w, c + w) kc_sec(kc_p + 0.1, false);                                 // and where the spring that rubs comes to rest
        kc_run(kc_x0() - 1, kc_x0() + kc_hx + 0.15) kc_sec(kc_hd, false);                                                               // the thick end
        kc_thumb(); }
    kc_edges();
}
// Where a slot or a window cuts through the channel, its floor and its ceiling begin with a gentle slope, on both sides (not at a tab in the very middle: there both clips end). Why: the walls of every layer start at such a corner, and the start stands out a little. On the
// printed fronts these starts lay on the left half at the edges that a clip runs against, 19 layers high, and on the right half at edges that it leaves: the left clip went in harder.
// A slope so gentle leaves only one sharp corner, half a millimeter away from the clip: there they start now, on both halves (sliced and looked at; with a steeper slope they come back up).
kc_ed = [2.4, 0.6];                     // length, depth
module kc_edges() let (z0 = kc_z(), z1 = kc_zc(), w = tf_w / 2 + tf_s + 0.45, y = kc_yc - kc_a - kc_go) {
    for (q = [[w + 0.5, z0, -1, 1], [w, z1, 1, 0.3 - tf_n]], x = or_tx(), m = [0, 1]) if (abs(x - gw / 2) > 1) translate([x, 0, 0]) mirror([m, 0, 0]) kc_edge(q[0], q[1], q[2], y, q[3]);
    or_dl() for (q = [[z0, -1], [z1, 1]]) { translate([oh_x, 0, 0]) kc_edge(0, q[0], q[1], y, 1); translate([-sp_w[0] - oh_x, 0, 0]) mirror([1, 0, 0]) kc_edge(0, q[0], q[1], y, 1); } }
module kc_edge(x, z, up, y0, y1) translate([x, y1, z]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon([[-0.1, 0], [kc_ed[0], 0], [0, up * kc_ed[1]], [-0.1, up * kc_ed[1]]]);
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
