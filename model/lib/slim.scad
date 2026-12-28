// Slim drawers for pencils and markers. Included by gridfinidrawer.scad. drawer_bin_units takes "pencils", "thin markers" or "markers" beside numbers.
//
// Four parts: Bottom Drawer (one piece: floor, back wall, lanes), Left Drawer, Right Drawer, Front Drawer. The sliders are the ones of a 4-unit drawer, unchanged.
//   side: 1.85 strip, 19.55 groove, 1.8 strip = 23.2 high. It is th_s thicker towards the inside than other drawers' sides, so the floor's hook pairs and guide
//         blocks (the same ones as on every drawer: lib/xclip.scad, lib/panel_keys.scad) fit behind the groove instead of under it.
//   order: both sides onto the bottom, then the front.
// Inside, a unit value under 4 stands for a slim drawer: 1 pencils, 2 thin markers, 3 markers; + 0.25: the cabinet's top drawer, + 0.5: its bottom drawer. These two
// have a front that is th_e taller (upwards / downwards), because the cabinet's walls need that much beside their hooks; all other parts are the same.
/* [Hidden] */
th_s = 3.3;                             // the sides' inner face, in from the other drawers'
function th_si() = lw_() > 0 ? 0 : th_s; // (low drawers for bins: where it is on other drawers)
th_rise = 1.6;                          // the bottom sits this far above the sides' lower edge
th_tz = th_z0 + th_rise;                // its underside
th_f = 1.2;                             // floor
th_T = 7.4;                             // its rim at the sides, over hooks and blocks
th_rw = 11.6;                           // the rim's inner slope ends this far in
th_bw = 1.6;                            // back wall
th_bt = 3.0;                            // its ends reach this far into the sides
th_pd = 5.0;                            // pocket in the front, for long pencils
th_tg = 4.5;                            // the floor's tongue in it
th_x0 = th_s; th_x1 = gw - th_s;        // inside, between the sides
th_px = 2.6;                            // pocket and tongue start this far in from the sides
th_L = drawer_len - th_bw + th_pd;      // inside length for pencils

// ---------------------------------------------------------------- joints
th_hh = 3.2; th_cap = 6.2; th_bh = 5.6;                                       // hooks, their posts, blocks
th_c = xc(xc_deep, dt - 1.1, th_hh, th_T - th_hh, p0 = xf_p2);               // the floor's pair, as on every drawer
module th_edge() for (y = xj_dy) let ($c = th_c) place([th_s, y, th_tz + th_T], Y, neg(X), neg(Z)) children();      // left
module th_edge_socket() let (t = xd_put($c, th_cap, th_T - th_cap)) { xd_socket(t, hi = th_cap + 0.25);
    translate([0, 0, th_T - xd_rk[3]]) xc_sides($c) translate([xf_S($c) + xd_rk[0], xd_rk[1], 0]) cylinder(r = xd_rk[2], h = 20, $fn = 32); }
module th_edge_mouth() { th_edge_socket();
    let (m = xc_S($c) + xc_fit, k = 1.2) translate([0, 0, th_T - th_cap - 0.3]) linear_extrude(th_cap + 0.55) polygon([[-m - k, -0.5], [m + k, -0.5], [m + k, 0], [m, k], [-m, k], [-m - k, 0]]); }
module th_blk(p) translate([th_s, 0, th_tz]) rotate([0, 0, 90]) for (b = kp_edge(2, grid_depth)) if (p) kp_pocket(th_bh, b, b[8]); else kp_block(th_bh, b[4] < gb_r ? [b[0], b[1] + 1.5, b[2], b[3], b[4]] : b);
// bottom -> front, from 5 wide on: the same pair again, on two low bosses at the bottom's front edge, so that a wide front does not bow when it is pulled
th_mw = 27; th_ml = 9;                  // boss: width, length at full height
function th_mids() = grid_width >= 5 ? [-47, 47] : [];
module th_mid() for (x = th_mids()) let ($c = th_c) place([gw / 2 + x, 0, th_tz + th_T], X, neg(Y), neg(Z)) children();
module th_mid_boss() for (x = th_mids()) translate([gw / 2 + x, 0, th_ft - 0.3]) hull() { translate([-th_mw / 2, 0, 0]) cube([th_mw, th_ml, th_T - th_f + 0.3]); translate([-th_mw / 2 - 2, 0, 0]) cube([th_mw + 4, th_ml + 5, 0.3]); }
module th_mid_zone(e) for (x = th_mids()) translate([gw / 2 + x - th_mw / 2 - e, -20, th_tz - 5]) cube([th_mw + 2 * e, 20 - 0.0, 40]);      // no tongue and no pocket here
// side -> front: one pair, taller than on other drawers (5.6 instead of 3) as there is more behind the groove, and under it a solid rib that carries the weight
th_fz = th_z0 + th_h / 2 + 0.8;         // off the middle: no side holds upside down
th_fc = xc(xc_deep, face_t - face_skin, 5.6, X = 4.0, p0 = xh_p);
module th_face_pair() let ($c = th_fc) place([th_s, 0, th_fz], Z, neg(Y), neg(X)) children();
th_rz = [th_z0 + 1.5, th_fz - xc_P(th_fc) - 1.4];                             // the rib, from .. to
th_rx = [-dt + groove_depth + 0.2, th_s - 0.2];                                 // ... across
th_sq = 0.1;                             // how much the squash ribs are squashed (as gb_sq in lib/guide_block.scad)
th_rr = 5.4; th_rp = 6.1; th_re = 0.3;                                         // its reach, the pocket's depth, room round it
module th_rib(rx = th_rx) hull() { translate([rx[0], -th_rr + 1.2, th_rz[0]]) cube([rx[1] - rx[0], th_rr + 0.8, th_rz[1] - th_rz[0]]);
    translate([rx[0] + 0.8, -th_rr, th_rz[0] + 0.7]) cube([rx[1] - rx[0] - 1.6, 1, th_rz[1] - th_rz[0] - 1.4]); }
module th_rib_pocket(rx = th_rx) let (e = th_re, w = rx[1] - rx[0], h = th_rz[1] - th_rz[0]) difference() {
    union() { translate([rx[0] - e, -th_rp, th_rz[0] - e]) cube([w + 2 * e, th_rp + 1, h + 2 * e]);
        hull() { translate([rx[0] - e, -0.6, th_rz[0] - e]) cube([w + 2 * e, 1, h + 2 * e]); translate([rx[0] - e - 0.6, 0, th_rz[0] - e - 0.6]) cube([w + 2 * e + 1.2, 1, h + 2 * e + 1.2]); } }
    // crush ribs: they take up the play in the last 3 mm
    for (x = [rx[0] + 1.6, rx[1] - 1.6], s = [0, 1]) translate([x - 0.3, -4.4, s == 0 ? th_rz[0] - e - 0.01 : th_rz[1] - th_sq]) hull() { cube([0.6, 2.6, e + 0.01 + th_sq]); translate([0, 0, s == 0 ? 0 : e + th_sq - 0.01]) cube([0.6, 3.4, 0.01]); }
}

// ---------------------------------------------------------------- lanes. [pitch at least, slope margin, valley over the floor, crest, length of an item, dividers about every]
th_kinds = [[7.7, 8.5, 0.4, 2.6, 180, 48], [10.6, 8.5, 0.4, 3.2, 180, 72], [18.5, 6.0, 0.6, 5.0, 143, 0]];
function th_k() = th_kinds[th_kind(cur_u()) - 1];
th_dw = 2.0; th_dh = 13;                // dividers: thickness, height over the floor
// [groups, lanes in a group, pitch, first lane's left edge]
function th_lanes() = let (k = th_k(), W = th_x1 - th_x0 - 2 * k[1], g = k[5] > 0 ? max(1, round(W / k[5])) : 1, n = max(1, floor((W - (g - 1) * th_dw) / g / k[0] + 0.001)), p = (W - (g - 1) * th_dw) / g / n) [g, n, p, th_x0 + k[1]];
function th_lane_x(i, j) = let (l = th_lanes()) l[3] + i * (l[1] * l[2] + th_dw) + (j + 0.5) * l[2];
function th_count() = let (l = th_lanes()) l[0] * l[1] * len(th_rows());
// rows from front to back: [from, to]; what is left over is a box for sharpener, erasers and the like
function th_rows() = let (n = max(1, floor((th_L + th_dw) / (th_k()[4] + th_dw))), r = th_L - n * (th_k()[4] + th_dw), q = r >= 25 ? th_k()[4] : (th_L - (n - 1) * th_dw) / n) [for (i = [0 : n - 1]) [-th_pd + i * (q + th_dw), -th_pd + i * (q + th_dw) + q]];
function th_box() = let (R = th_rows(), y = R[len(R) - 1][1]) drawer_len - th_bw - y > 20 ? y : 0;
th_ft = th_tz + th_f;                   // the floor's upper face
module th_rest(y) let (l = th_lanes(), k = th_k(), r = l[2] / 2 + 0.05, x0 = th_x0 + 3, x1 = th_x1 - 3) difference() {
    hull() { translate([x0, y - 3.4, th_ft - 0.3]) cube([x1 - x0, 6.8, 0.31]); translate([x0, y - 1.4, th_ft - 0.3]) cube([x1 - x0, 2.8, 0.3 + k[3]]); }
    for (i = [0 : l[0] - 1], j = [0 : l[1] - 1]) translate([th_lane_x(i, j), y - 9, th_ft + k[2] + r]) rotate([-90, 0, 0]) cylinder(r = r, h = 18, $fn = 72);
}
// a wall with a round top, along y or x
module th_wall_y(x, y0, y1, h) translate([x, y0, th_ft - 0.3]) rotate([-90, 0, 0]) linear_extrude(y1 - y0) union() { translate([-th_dw / 2, -(h + 0.3 - th_dw / 2)]) square([th_dw, h + 0.3 - th_dw / 2]); translate([0, -(h + 0.3 - th_dw / 2)]) circle(d = th_dw, $fn = 24);
    polygon([[-th_dw / 2 - 1, 0], [-th_dw / 2 - 1, -0.3], [-th_dw / 2, -1.3], [th_dw / 2, -1.3], [th_dw / 2 + 1, -0.3], [th_dw / 2 + 1, 0]]); }
module th_wall_x(y, h) translate([0, y, 0]) rotate([0, 0, -90]) th_wall_y(0, th_x0 + 0.6, th_x1 - 0.6, h);
module th_inside() { l = th_lanes(); k = th_k(); R = th_rows(); b = th_box();
    for (q = R) let (a = max(q[0], 0), m = q[1] - q[0]) {
        for (f = m > 200 ? [0.2, 0.48, 0.76] : [0.27, 0.70]) th_rest(q[0] + f * m);
        if (l[0] > 1) for (i = [1 : l[0] - 1]) th_wall_y(l[3] + i * (l[1] * l[2] + th_dw) - th_dw / 2, a + 0.4, q[1] + 1, th_dh);
        if (l[0] == 1) for (j = [1 : l[1] - 1]) translate([l[3] + j * l[2], a + 0.4, th_ft - 0.01]) hull() { translate([-1.5, 0, 0]) cube([3, m - (a - q[0]) - 0.4, 0.01]); translate([-0.5, 0, 0]) cube([1, m - (a - q[0]) - 0.4, 4.6]); }
    }
    if (len(R) > 1) for (i = [1 : len(R) - 1]) th_wall_x(R[i][0] - th_dw / 2, th_dh);
    if (b > 0) { th_wall_x(b + th_dw / 2, th_dh); for (i = [1 : round(grid_width / 2)]) if (grid_width > 2 && i < round(grid_width / 2) + 0) th_wall_y(th_x0 + (th_x1 - th_x0) * i / round(grid_width / 2), b + 1, drawer_len - 1, th_dh); }
}

// ---------------------------------------------------------------- the bottom, one piece with the back
function th_rim() = [for (i = [0 : 16]) let (t = i / 16, s = t * t * (3 - 2 * t)) [1 + (th_rw - 1) * t, th_f + (th_T - th_f) * (1 - s)]];
module th_floor_2d() let (R = th_rim(), w = th_x1 - th_x0) polygon(concat([[0, 0], [0, th_T]], R, [for (i = [len(R) - 1 : -1 : 0]) [w - R[i][0], R[i][1]]], [[w, th_T], [w, 0]]));
module th_xz(y0, y1) translate([th_x0, y1, th_tz]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
module th_lr() { children(); translate([gw, 0, 0]) mirror(X) children(); }
module th_tray() {
    difference() {
        union() {
            th_xz(0, drawer_len) th_floor_2d();
            // the tongue: the same outline, a little in from the sides, its lower edge bevelled
            difference() { hull_y(-th_tg, -th_tg + 0.6, 0.4) intersection() { th_floor_2d(); translate([th_px + 0.4, 0]) square([th_x1 - th_x0 - 2 * th_px - 0.8, 20]); } th_mid_zone(0.4); }
            th_mid_boss(); th_mid() translate([0, 0, th_T - th_cap]) linear_extrude(th_cap - th_hh + 0.01) xd_cap_2d($c);
            // back wall, with ends that sit in the sides
            translate([th_x0 - th_bt, drawer_len - th_bw, th_tz]) cube([th_x1 - th_x0 + 2 * th_bt, th_bw, th_z0 + th_H(cur_u()) - th_tz]);
            translate([th_x0, drawer_len - th_bw, th_ft]) rotate([90, 0, 90]) linear_extrude(th_x1 - th_x0) polygon([[-1.6, -0.2], [-1.6, 0], [0, 1.6], [0.2, 1.6], [0.2, -0.2]]);
            if (bt_things()) bn_all_fixed(); else th_inside();
            th_lr() { th_blk(false); th_edge() translate([0, 0, th_T - th_cap]) linear_extrude(th_cap - th_hh + 0.01) xd_cap_2d($c); }
        }
        th_lr() th_edge() xc_own_cut($c, lo = $c[6] - xd_air, hi = 40);
        th_mid() xc_own_cut($c, lo = $c[6] - xd_air, hi = 40);
        for (x = th_keys()) translate([gw / 2 + x, 0, th_tz - 1]) linear_extrude(th_f + 1.02) polygon([[-th_kw / 2 - 1.1, -th_tg - 1], [-th_kw / 2 - 1.1, -th_tg], [-th_kw / 2 - 0.3, -th_tg + 0.8], [-th_kw / 2 - 0.3, -0.2], [th_kw / 2 + 0.3, -0.2], [th_kw / 2 + 0.3, -th_tg + 0.8], [th_kw / 2 + 1.1, -th_tg], [th_kw / 2 + 1.1, -th_tg - 1]]);
        // the back wall's upper edge
        for (s = [0, 1]) translate([0, drawer_len - th_bw / 2 + (s == 0 ? -1 : 1) * th_bw / 2, th_z0 + th_H(cur_u())]) rotate([0, 90, 0]) translate([0, 0, -50]) linear_extrude(gw + 100) rotate(45) square(0.8, center = true);
        words("drawer_floor");
    }
    th_lr() th_edge() xd_edge_tines($c);
    th_mid() xd_edge_tines($c);
}
module hull_y(y0, y1, e) { difference() { th_xz(y0, 0.01) children(); translate([0, y0, th_tz]) rotate([90, 0, 90]) linear_extrude(gw) polygon([[-0.1, -0.1], [e, -0.1], [-0.1, e]]); } }

// ---------------------------------------------------------------- side (left; the right one is its mirror image)
module th_side_body() {
    difference() {
        translate([-dt, 0, th_z0]) cube([dt + th_s, drawer_len, th_H(cur_u())]);
        place([-dt, -1, slide_z()], X, Z, Y) linear_extrude(drawer_len + 2) groove_2d();
        sk_drawer_mouth();
        th_blk(true);
        th_edge() th_edge_mouth();
        th_face_pair() xc_own_cut($c);
        // the back wall's end
        translate([th_s - th_bt - 0.3, drawer_len - th_bw - 0.25, th_tz - 0.3]) cube([th_bt + 2, th_bw + 2, th_H(cur_u())]);
        // upper inner edge, where fingers go
        translate([th_s, -1, th_z0 + th_H(cur_u())]) rotate([-90, 0, 0]) linear_extrude(drawer_len + 2) rotate(45) square(1.4, center = true);
    }
    place([-dt + groove_depth, 0, slide_z()], Y, Z, neg(X)) ts_drawer_bump();
    th_rib();
    th_face_pair() xc_tines($c);
}
module th_side_any(right) if (lw_() > 0) ls_side_body(right); else th_side_body();
module th_side(right) {
    difference() { if (right) translate([gw, 0, 0]) mirror(X) th_side_any(true); else th_side_any(false); words(right ? "drawer_side_right" : "drawer_side_left"); }
    if (lk_on()) lk_mirror(right) th_tooth();
}

// ---------------------------------------------------------------- front
module th_face() {
    difference() {
        face_blank();
        // pocket for the floor's tongue and the ends of long pencils; its floor is the ledge that carries the bottom's front edge
        let (z0 = th_tz - 0.2, z1 = th_z0 + th_H(cur_u()) - 2.0, a = th_x0 + th_px, b = th_x1 - th_px) difference() {
            translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) polygon([[1, z0 - 0.0], [1, z1 + 0.6], [0, z1 + 0.6], [-0.6, z1], [-th_pd + 1.5, z1], [-th_pd, z1 - 1.5], [-th_pd, z0]]);
            for (x = th_keys()) translate([gw / 2 + x - th_kw / 2, -th_pd - 0.1, z0 - 0.01]) hull() { cube([th_kw, th_pd - 0.9, th_f + 0.2]); translate([0.8, 0, 0]) cube([th_kw - 1.6, th_pd - 0.1, th_f + 0.2]); }
            for (x = [a + 12 : (b - a - 24) / max(2, grid_width) : b - 11]) translate([x - 0.4, -th_pd - 0.1, z0 - 0.01]) hull() { cube([0.8, th_pd - 1.4, 0.21 + th_sq]); cube([0.8, th_pd - 0.6, 0.01]); }      // (the bottom rests on these)
            th_mid_zone(0);
        }
        th_lr() { th_face_pair() xd_socket($c, true); th_rib_pocket(); }
        th_mid() th_edge_mouth();
        face_frame() label_slot_cut();
        words("drawer_face");
    }
    face_frame() { if (!pull_off()) th_pull(); label_slot_add(); }
}

// The front and the bottom know each other: blocks on the front's ledge stand in slots of the floor's tongue, level with the floor. In the middle: two beside the
// middle; the lowest drawer: two far out; the highest: one in the middle. A front from another place in the cabinet meets the tongue's edge 4 mm too soon.
th_kw = 9;
function th_keys() = let (u = cur_u()) th_top(u) == th_bot(u) ? [-11, 11] : th_bot(u) ? [-24, 24] : [0];

// ---------------------------------------------------------------- the pull: beside the label, in the middle where there is room
slim_pull = "hook";                     // [hook, tongue, arch]
th_pr = 20;                             // how far it stands out
function th_pw() = min(80, 2 * th_px1() - lbl_w() - 6);
function th_px1() = lbl_w_max / 2;      // label and pull end this far from the middle
function th_pcx() = !label_holder ? 0 : max(0, -th_px1() + lbl_w() + 6 + th_pw() / 2);
function th_lblw() = min(label_width, lbl_w_max, max(24, lbl_w_max - 6 - 38));      // narrow drawers: the pull keeps 38 mm
// plan (x, out), its front and side edges moved in by s
module th_plan(s = 0, w = th_pw() / 2, R = th_pr) { f = max(w - ho_slope * R, 10); k = (w - f) / R; r = max(0.05, 4 - s);
    intersection() { offset(r = r, $fn = 48) offset(delta = -r) offset(delta = -s) polygon([[-w - 30 * k, -30], [-f, R], [f, R], [w + 30 * k, -30]]); translate([-w - 20, -0.5]) square([2 * w + 40, R + 2]); } }
module th_sl(s, z, e = 0.001) translate([0, 0, z]) linear_extrude(e) th_plan(s);
// a round over an edge: [inset, up] from the flat to the side
function th_rd(r, n = 6) = [for (i = [0 : n]) let (a = 90 * i / n) [r * (1 - sin(a)), r * (1 - cos(a))]];
module th_solid(z0, z1, r0, r1) hull() { for (q = th_rd(r0)) th_sl(q[0], z0 + q[1]); for (q = th_rd(r1)) th_sl(q[0], z1 - q[1]); }
// a round where it grows out of the face: the outline at the face, wider step by step
module th_foot(r = 1.6) { children(); for (i = [0 : 7]) let (y = (i + 0.5) * r / 8, h = r - sqrt(r * r - (r - y) * (r - y))) translate([0, 0, i * r / 8 - (i == 0 ? 0.3 : 0)]) linear_extrude(r / 8 + (i == 0 ? 0.3 : 0.01)) offset(r = h, $fn = 24) projection(cut = true) translate([0, 0, -r - 0.05]) children(); }
// hook: a D-shaped shelf with a rim that hangs down round its front and sides, for fingertips from below
th_ph = 9.4; th_pwb = 3.6; th_pl = 2.6;  // height, shelf, thickness of the rim's lower edge (without its inner round)
module th_hook() {
    difference() {
        th_solid(-th_ph / 2, th_ph / 2, 1.6, 2.2);
        // the hollow: from the rounded lower edge up at 45 degrees (it prints standing on the face), then a small fillet under the shelf
        let (z = -th_ph / 2, r = 1.6, n = 5, a1 = 45, k = [th_pl + r * sin(45), z + r * (1 - cos(45))], h = z + th_ph - th_pwb)
            for (q = concat([for (i = [0 : n - 1]) let (a = [for (j = [i, i + 1]) 45 * j / n]) [for (b = a) [th_pl + r * sin(b), z + r * (1 - cos(b))]]], [[k, [k[0] + h - 0.6 - k[1], h - 0.6]]], [[[k[0] + h - 0.6 - k[1], h - 0.6], [k[0] + h - k[1] + 0.7, h]]]))
                hull() { th_sl(q[0][0], q[0][1] - (q[0][1] < z + 0.001 ? 0.01 : 0)); th_sl(q[1][0], q[1][1]); }
    }
}
// tongue: the original pull, lower
module th_tongue() { h = 8.0; web = 4.6; difference() { th_solid(-h / 2, h / 2, 1.7, 1.7);
        for (m = [0, 1]) mirror([0, 0, m]) hull() { th_sl(9, web / 2); th_sl(5.6, h / 2 + 0.01); } } }
// arch: a ring, open from above and below; its sides lean in at 45 degrees to print without support
module th_arch() { w = min(66, th_pw()) / 2; h = 8; translate([0, 0, -h / 2]) difference() { union() for (i = [0 : 7]) hull() for (q = [0, 1]) let (r = 2.4, b = 12.857 * (i + q)) translate([0, 0, r * (1 - cos(b))]) linear_extrude(h - 2 * r * (1 - cos(b)) + 0.001) offset(delta = -r * (1 - sin(b))) th_arch_2d(w, 0);
        translate([0, 0, -1]) linear_extrude(h + 2) th_arch_2d(w, 6.5); } }
module th_arch_2d(w, s) intersection() { offset(delta = -s) offset(r = 6, $fn = 48) offset(delta = -6) polygon([[-w, -20], [-w, 4], [-7, w - 3], [7, w - 3], [w, 4], [w, -20]]); translate([-99, -0.5]) square([198, 99]); }
module th_pull(k = slim_pull) translate([th_pcx(), th_z0 + th_H(cur_u()) / 2 - face_cz(), 0]) th_foot() rotate([-90, 0, 0]) mirror([0, 1, 0]) if (k == "hook") th_hook(); else if (k == "tongue") th_tongue(); else th_arch();

// ---------------------------------------------------------------- the lock's tooth: one finger on the strip over the groove (there is no room under it)
th_lT = 12;                             // longer than the other drawers' fingers: it has no root block around it, only this strip
function th_fz() = th_gz0 + groove_width() + 0.05;                              // its lower face, level with the groove's upper one
module th_tooth() let (z = th_fz(), xo = -dt) {
    hull() intersection() {
        lk_yz(lk_tip, xo + 0.01) lk_chamf_2d(lk_ty0, (lk_ty0 + th_lT), z, z + lk_h, lk_li, lk_li);
        translate([0, 0, z - 1]) linear_extrude(lk_h + 2) polygon([[lk_tip, lk_ty0 + lk_li], [lk_tip + lk_li, lk_ty0], [xo + 0.01, lk_ty0], [xo + 0.01, (lk_ty0 + th_lT)], [lk_tip + lk_li, (lk_ty0 + th_lT)], [lk_tip, (lk_ty0 + th_lT) - lk_li]]);
    }
    hull() { lk_yz(xo - 0.6, xo - 0.59) lk_chamf_2d(lk_ty0, (lk_ty0 + th_lT), z, z + lk_h, lk_li, lk_li); lk_yz(xo - 0.01, xo + 0.01) translate([lk_ty0 - 0.6, z - 0.1]) square([th_lT + 1.2, lk_h + 0.24]); }
}

// ---------------------------------------------------------------- words
function th_place() = let (u = cur_u()) num_drawers < 2 ? "" : th_bot(u) ? "lowest" : th_top(u) ? "highest" : "";      // these two have a taller front
function th_own(name) = th_() && (name == "drawer_floor" || name == "drawer_face" || name == "drawer_back");
module th_words(name) if (assembly_marks) if (lw_() > 0 && name == "drawer_floor") ls_words(); else { q = 0.4; c = "one";
    if (name == "drawer_floor") {
        wl_on([gw / 2, drawer_len / 2, th_tz], -X, Y, -Z, q, c) wl_t(gw > 50 ? wl_word(name) : wl_two(wl_word(name))[0], wl_R, 0, -0.48 * wl_R, "center");
        n = grid_width; for (x = n % 2 == 1 ? [gw / 2] : [gw / 2 - gu / 2, gw / 2 + gu / 2]) { wl_on([x, 0, th_tz], -X, Y, -Z, q, c) wl_edge("edge_front"); wl_on([x, drawer_len, th_tz], X, -Y, -Z, q, c) wl_edge("edge_back"); }
        wl_on([th_x0, gu / 2, th_tz], Y, X, -Z, q, c) wl_edge("edge_left"); wl_on([th_x1, gu / 2, th_tz], -Y, -X, -Z, q, c) wl_edge("edge_right");
        if (th_place() != "") wl_on([gw / 2, drawer_len / 2 - 8, th_tz], -X, Y, -Z, q, c) wl_t(th_place(), wl_H, 0, -0.48 * wl_H, "center");
    } else if (name == "drawer_face") { if (th_place() != "") wl_on([gw + dt + 5.0, 0, th_z0 + th_H(cur_u()) / 2], neg(Z), neg(X), Y, q, c) wl_t(th_place(), 2.6, 0, -1.3, "center");       // behind the front's left end, hidden by the slider and the cabinet's wall: two short lines, on end
        for (i = [0, 1]) wl_on([-dt - 3.2 - i * 3.9, 0, th_z0 + th_H(cur_u()) / 2], Z, X, Y, q, c) wl_t(wl_two(wl_word(name))[i], 2.6, 0, 0, "center"); }
}
