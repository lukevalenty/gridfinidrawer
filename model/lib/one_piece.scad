// Simple drawers (no sliders) printed standing on their floor: floor, sides and back are ONE piece. Included by gridfinidrawer.scad after lib/bottoms.scad.
//   simple_drawer_build = "body_front"  body in one piece; the front is printed flat, outside up, and clicks on
//                         "one_piece"   the front is part of it; the original pull sits at the front's lower edge, so that it lies on the print bed
// A drawer that is too big for the printer in one or two parts gets sliders: the page sees to that (configurator/rules.js).
// How it runs: as the thin drawers without sliders do. Its two bottom edges are its runners, in a groove of their own in the cabinet's walls, far below the slider's
// groove. So one wall takes both kinds of drawer.
// Everything starts on the print bed; nothing leans out by more than 45 degrees.
//   front    the floor's hooks and guide blocks are those of the five-part drawer, only moved by op_dz(): they start on the bed. The slider drawer's
//            side hooks can't be printed standing, so a tall straight hook in each front corner holds the front above them.
// Frame: the model's; everything is drawn for the left side and mirrored.
include <one_piece_clips.scad>
/* [Hidden] */
op_w = 1.7;                             // the side: four lines
op_bw = 1.7;                            // the back
op_in1 = 1.3;                           // over op_zl() the side stands further in: the wall's rails pass there
op_rt = [1.6, 3.0];                     // the runner's thickness at its tip and at the side
op_g = 0.65;                            // room over it
op_gt = [0.35, 0.5];                    // its tip to the wall: at its pads, between them
op_xs = -dt - slide_gap;                // the wall's face
op_gx = op_xs - 3.0;                    // the groove's floor
op_mth = 16;                            // the groove's mouth
op_L = drawer_len;
op_fh = xd_h + xd_air + 0.8;            // roof over its slots
function op_k() = is_undef($drawer_index) ? 0 : $drawer_index;
function op_one() = simple_drawer_build == "one_piece" && op_k() > 0;      // (not the lowest: the front hangs lower than the runners, and lower grooves would cut through the hooks at the walls' lower edge)
// the print bed's height: over those hooks. A front in one piece with it has to reach the bed itself, at side_z0: such drawers have lower grooves
function op_z0() = op_one() ? side_z0 : (covered_drawers ? side_z0 - cover_gap : face_z0 - face_gap / 2) + 5;       // (cab_z0, without the room under a slim lowest drawer)
function op_dz() = op_z0() - fl_z0;       // the floor's joint, on the bed
function sm_on(k) = drawer_units(k) >= 4 && slides_of(k) == "simple";      // (24.2 mm drawers have sliders; one-layer drawers their own runner)
function op() = sm_on(op_k());
wl_plain = [for (k = [0 : num_drawers - 1]) sm_on(k)];      // no slider's name in the wall's groove there (lib/line_words.scad)
function op_zr() = slide_z() + ts_zw1() + ts_side;       // underside of the wall's lowest rail
function op_zl() = op_zr() - 2.2;                        // up to here the side stands at -dt
module op_ex(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();        // a section, along the drawer
module op_pl(z0, z1) translate([0, 0, z0]) linear_extrude(z1 - z0) children();                          // a plan
module op_yz(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();        // a side view
module op_lr() { children(); translate([gw, 0, 0]) mirror(X) children(); }

// ---------------------------------------------------------------- the stop: lib/one_piece_clips.scad
op_far = 182;                           // it opens at most this far (deep drawers: two thirds)
op_si = -dt + op_w;                     // the side's inner face
op_chx = 0.1;                           // the stop's room ends here: clear of the bins
op_rh = 0.2;                            // the runner's rear end is one layer higher: the open drawer hangs less

// ---------------------------------------------------------------- the cabinet wall's second groove
op_rs = (op_rt[1] - op_rt[0]) / (-dt - op_gx - op_gt[0]);
function op_up(x) = op_z0() + op_rt[0] + (x - op_gx - op_gt[0]) * op_rs;       // the runner's upper side
// the second groove: in every place of a cabinet that has such a drawer, so that any of them can be changed for the other kind later. Cabinets without one keep their walls as they were
op_any = len([for (k = [0 : num_drawers - 1]) if (sm_on(k)) 1]) > 0;
function op_groove(k) = op_any && drawer_units(k) >= 4 && (wall_takes_both || sm_on(k));
wl_low = [for (k = [0 : num_drawers - 1]) op_groove(k)];                       // the wall's name keeps clear of it (lib/line_words.scad)
module op_groove_2d(dn, up) let (z0 = op_z0(), x0 = op_gx, x1 = op_xs + 1) polygon([[x0, z0 - dn], [x1, z0 - dn], [x1, op_up(x1) + op_g + up], [x0, op_up(x0) + op_g + up]]);
module op_wall_cut() if (op_groove($drawer_index)) translate([0, 0, drawer_z($drawer_index)]) {
    op_ex(-1, gd + 0.4) op_groove_2d(0, 0);
    // the mouth: higher, and a short bevel below: the drawer's rear finds it
    hull() { op_ex(-1, 0) op_groove_2d(0.8, 1.6); op_ex(2, 2.01) op_groove_2d(0, 1.4); }
    hull() { op_ex(-1, 0) op_groove_2d(0, 1.6); op_ex(op_mth, op_mth + 0.01) op_groove_2d(0, 0); }
    // room for a standing drawer's lock finger: higher, longer, with a slope under it
    if (lk_on()) for (z = lk_fz_k()) if (z > op_z0() + 1) let (a = op_ft - 0.45, b = lk_sx1 + 0.1) op_ex(-1, lk_ty1 + 0.5) polygon([[a, z - 0.5], [b, z - 0.5 - (b - a)], [b + 1, z - 0.5 - (b - a)], [b + 1, z + op_fu + 0.45], [a, z + op_fu + 0.45]]);
}

// ---------------------------------------------------------------- the runner
module op_runner_2d(g) let (x = op_gx + g) polygon([[x + 0.4, op_z0()], [-dt + 0.5, op_z0()], [-dt + 0.5, op_up(-dt)], [-dt, op_up(-dt)], [x + 0.2, op_up(x + 0.2)], [x, op_up(x) - 0.2], [x, op_z0() + 0.4]]);
op_ry = [0.6, gd - 0.4];
module op_runner() { b = op_ry[1];
    difference() {
        union() {
            op_ex(op_ry[0], b) op_runner_2d(op_gt[1]);
            for (q = [[b - 4 - 8, 5, 4], [4, 2, 12]]) hull() { op_ex(q[0], q[0] + 8) op_runner_2d(op_gt[0]); op_ex(q[0] - q[1], q[0] + 8 + q[2]) op_runner_2d(op_gt[1]); }
            // one layer higher near its end: the open drawer hangs less
            multmatrix([[1, 0, 0, 0], [0, 1, 0, 0], [op_rs, 0, 1, op_rs * (dt + 0) + op_up(-dt)], [0, 0, 0, 1]]) op_yz(op_gx + op_gt[1], -dt + 0.1) polygon([[b - 13, -0.5], [b - 13, 0], [b - 9, op_rh], [b - 3, op_rh], [b - 3, -0.5]]);
        }
        // the rear end finds the groove
        op_pl(-9, 9) polygon([[op_gx - 1, b - 4], [op_gx + op_gt[0], b - 4], [-dt, b - 0.7], [-dt, b + 9], [op_gx - 1, b + 9]]);
        op_yz(op_gx - 1, -dt) { polygon([[b - 6, op_up(-dt) + op_rh], [b, op_up(-dt) - 1.8], [b + 1, 9], [b - 6, 9]]);
            polygon([[b - 1.6, op_z0() - 0.01], [b + 1, op_z0() - 0.01], [b + 1, op_z0() + 0.8], [b, op_z0() + 0.8]]); }
    }
}

// ---------------------------------------------------------------- the front's corner hooks
op_cy = 14;                             // free length in the body
op_cx = [-2.6, 1.8];                    // the hook's outer face, its thickness
op_cb = 1.3; op_cv = 3.8; op_ce = 7.0;  // its tooth: how far out, where its catch is, its end
op_cl = 3.4;                            // the front's ledge
op_cr = op_cb + 0.05;
op_tc = tan(12);
function op_cz() = op_zl() - op_cb - 9;                       // the tooth: from here to op_zl()
module op_corner() op_pl(op_z0(), op_zl()) let (r = cl_ya()) polygon([[-dt, 0.2], [-dt + 0.2, 0], [0, 0], [0, op_cy + 3], [-dt + op_w - 0.5, r - 0.4], [-dt, r - 0.4]]);
module op_corner_cut() let (x = op_cx[0], t = op_cx[1]) op_pl(op_z0() - 1, op_zl() + 1) {
    polygon([[x - 0.8, -1], [x - 0.8, op_cy - 0.4], [x - 0.4, op_cy], [x, op_cy], [x, -1]]);
    polygon([[x + t, -1], [x + t, op_cy], [x + t + 1.6, op_cy], [x + t + 1.6, -1]]); }
module op_corner_hook() let (x = op_cx[0], t = op_cx[1], e = op_ce, b = op_cb) {
    op_pl(op_z0(), op_zl()) polygon([[x, op_cy + 1], [x + t, op_cy + 1], [x + t, 0.8 - e], [x + t - 0.8, -e], [x + 0.2, -e], [x, 0.2 - e]]);
    hull() for (q = [[op_cz(), 0], [op_cz() + b, b]]) op_pl(q[0], op_zl()) polygon([[x + 0.3, -op_cv], [x + 0.01 - q[1], -op_cv + q[1] * op_tc], [x + 0.01 - q[1], -op_cv - 0.6], [x, 0.3 - e], [x + 0.3, 0.3 - e]]);
}
module op_corner_socket() let (x = op_cx[0], t = op_cx[1], z = op_zl() + 0.4, v = 7.4, a = x - 0.25, b = x + t + op_cr + 0.3) {
    op_pl(face_z0 - 1, z) polygon([[a - 0.7, 1], [a - 0.7, 0], [a, -0.7], [a, -v], [b, -v], [b, -0.7], [b + 0.7, 0], [b + 0.7, 1]]);
    op_pl(op_cz() - 0.4, z) polygon([[a + 0.01, -op_cl], [x - op_cb - 0.4, -op_cl + (op_cb + 0.15) * op_tc], [x - op_cb - 0.4, -v], [a + 0.01, -v]]);
}

// ---------------------------------------------------------------- floor
function op_plate() = max(flat_floor_thickness, max(gw, gd) > 150 ? 3.0 : 2.4);
function op_top() = op_z0() + op_plate();
module op_pocket() { r0 = 4; top = floor_t;
    module lvl(i, z) translate([i, i, z]) linear_extrude(eps) rounded_square([gu - 2 * i, gu - 2 * i], max(0.8, r0 - i));
    hull() { lvl(0, top); lvl(2.15, top - 2.15); } hull() { lvl(2.15, top - 2.15); lvl(2.15, top - 3.95); } hull() { lvl(2.15, top - 3.95); lvl(2.85, top - 4.65); }
    hull() { lvl(2.85, top - 4.65); lvl(1.3, top - 6.2); }           // under the bins the ribs are thinner
    hull() { lvl(1.3, top - 6.2); lvl(1.3, covered_drawers || closed_floor ? op_z0() + 0.8 : op_z0() - 1); }
}
op_x0 = -dt + op_w - 0.1;
module op_floor() {
    z0 = op_z0(); y0 = op_one() ? op_fy() : 0;      // (in one piece the floor runs on into the front)
    if (bt_grid()) difference() {
        union() { translate([op_x0, y0, z0]) cube([gw - 2 * op_x0, gd - y0 + 0.01, floor_t - z0]); translate([op_x0, gd, z0]) cube([gw - 2 * op_x0, op_L - gd - 0.5, 1.6]); }
        for (i = [0 : grid_width - 1], k = [0 : grid_depth - 1]) translate([i * gu, k * gu, eps]) op_pocket();
    } else {
        translate([op_x0, y0, z0]) cube([gw - 2 * op_x0, op_L - 0.5 - y0, op_plate()]);
        k = bt_kind(); i = search([k], bt_names)[0] - 2;
        if (k != "flat" && k != "dividers") let (a = op_chx + 1.3, n = op_iy()) translate([a, n[0], op_top()]) bl_lanes(i, gw - 2 * a, n[1] - n[0]);
        if (k == "dividers") op_dividers();
    }
    if (!op_one()) {      // the front edge: roof over the hooks' slots, and the ledge the blocks are rooted in
        translate([0, 0, z0]) cube([gw, xd_band, op_fh]);
        h = xd_bh + 0.2;
        hull() { translate([0, 0, z0]) cube([gw, 2.2, h]); translate([0, 0, z0]) cube([gw, 2.2 + h - op_fh, op_fh]); }
    }
}
module op_dividers() { L = bt_layout(); a = op_top(); H = side_z1() - a - 0.4; dz = 0.2; c0 = divider_scoops ? min(bt_scoop, H) : bt_cove;
    module inside() let (f = op_one() ? op_iy()[0] - 0.5 : 0.3) translate([-3.4, f]) square([gw + 6.8, op_iy()[1] - f + 0.5]);
    for (z = [0 : dz : c0 - 0.01]) let (c = z < bt_cove ? bt_cove - sqrt(bt_cove * bt_cove - (bt_cove - z) * (bt_cove - z)) : 0) op_pl(a + z - 0.01, a + z + dz) difference() { inside(); offset(delta = -c) intersection() { inside(); bt_open(L, z); } }
    op_pl(a + c0 - 0.01, a + H) difference() { inside(); bt_open(L, 99); }
}
// ---------------------------------------------------------------- body
function op_fy() = op_one() ? -face_t + 3.8 : -20;            // the inside starts here
function op_iy() = [op_one() ? op_fy() : 0, op_L - op_bw];
module op_box(d, y0, y1, r) { module p(i, z) op_pl(z, z + 0.01) translate([-dt + d + i, y0]) offset(r = r, $fn = 24) offset(delta = -r) square([gw + 2 * dt - 2 * d - 2 * i, y1 - y0]);
    a = op_zl(); e = d > 0 ? 0.6 : 0;
    hull() { p(0, op_z0() - (d > 0 ? 1 : 0)); p(0, a - e); }
    hull() { p(0, a - e); p(op_in1, a + op_in1 - e); }
    hull() { p(op_in1, a + op_in1 - e); p(op_in1, side_z1() - 0.01 + (d > 0 ? 9 : 0)); } }
module op_body() {
    difference() {
        union() {
            difference() { op_box(0, op_one() ? -1 : 0, op_L, 0.01); op_box(op_w, op_fy(), op_L - op_bw, 3); }
            op_floor();
            op_lr() { op_runner(); if (cl_on()) { cl_shoulder(); cl_anchor(); cl_fence(); }
                if (!op_one()) op_corner(); }
            if (op_one()) op_front();
            else translate([0, 0, op_dz()]) { xd_lugs_face(false); xd_floor_face() translate([0, 0, fl_t - xd_cap]) linear_extrude(xd_cap - xd_h + 0.01) xd_cap_2d($c); }
        }
        if (cl_on()) op_lr() cl_slot();
        if (!op_one()) { op_lr() op_corner_cut(); translate([0, 0, op_dz()]) xd_floor_face() xc_own_cut($c, lo = $c[6] - xd_air, hi = 40); }
        else face_frame() label_slot_cut();
        op_words();
    }
    if (cl_on()) op_lr() cl_arm();
    if (!op_one()) { op_lr() op_corner_hook(); if (!vl) translate([0, 0, op_dz()]) xd_floor_face() xd_edge_tines($c); }      // (the live picture has no springs)
    else face_frame() label_slot_add();
    if (lk_on()) op_lr() op_tooth();
}
// the lock's upper finger, standing: under it 45 degrees. The lower one would lie under the bed, so this one is bigger: as high and as long as the blade's window lets it pass
op_ft = lk_x0 + 1.15;                   // its tip: 0.35 from the window's back
op_fu = 1.35;                           // its height at the tip
module op_tooth() intersection() { op_pl(op_z0(), 99) translate([-20, -20]) square(60);
    union() { lk_yz(lk_tx0, -dt + 0.5) lk_root_2d(lk_H_k()); a = lk_ty0; b = lk_ty1 - 0.6; xr = lk_tx0; q = 0.3; r = 0.8;
        for (z = lk_fz_k()) if (z > op_z0() + 1) hull() {
            for (e = [[0, z + op_fu - q], [q, z + op_fu]]) translate([0, 0, e[1] - 0.01]) linear_extrude(0.01) polygon([[op_ft, a + e[0] + 0.2], [op_ft + 0.2, a + e[0]], [xr + 0.5, a + e[0]], [xr + 0.5, b - e[0]], [op_ft, b - e[0]]]);
            translate([0, 0, z]) linear_extrude(0.01) polygon([[op_ft, a + 0.2], [op_ft + 0.2, a], [xr + 0.5, a], [xr + 0.5, b], [op_ft, b]]);
            translate([0, 0, z - (xr - op_ft)]) linear_extrude(0.01) polygon([[xr, a], [xr + 0.5, a], [xr + 0.5, b], [xr, b]]); } }
}
// the front in one piece with it: hollow between the sides; the original pull at its lower edge
module op_front() {
    difference() { face_blank(); op_box(op_w, op_fy(), 5, 3); }
    op_front_pull();
    // the hollow under the pull is filled: it starts on the bed, nothing has to bridge 11 mm there (the slicer called that a floating cantilever)
    translate([0, 0, op_z0()]) linear_extrude(2.4) fill() { projection(cut = true) translate([0, 0, -op_z0() - 0.1]) op_front_pull(); translate([gw / 2 - 30, -8]) square([60, 1]); }
}
module op_front_pull() face_frame() translate([0, op_z0() + ho_h / 2 - face_cz() - ho_yc(), 0]) original_pull();
// its name, on the back. In a cabinet with several heights also its size, as on the front
module op_words() if (assembly_marks && !$jm_off) let (g = model_sizes(), n = wl_word(op_one() ? "drawer_one" : "drawer_body"), s = wl_mixed(g) ? wl_size(g, g[14][op_k()]) : "", w = s == "" ? 0 : wl_gap + wl_w(s, wl_S))
    wl_on([gw / 2, op_L, op_z0()], neg(X), Z, Y, 0.6, "one") { wl_t(n, wl_N, -w / 2, 4, "center"); if (w > 0) wl_t(s, wl_S, (wl_w(n, wl_N) - w) / 2 + wl_gap, 4); }
// ---------------------------------------------------------------- the front for this body: today's front, with the joint lower and the corner hooks' sockets
module op_face() {
    difference() {
        face_blank();
        translate([0, 0, op_dz()]) { xd_lugs_face(true); xd_floor_face() xd_edge_socket(); }
        op_lr() op_corner_socket();
        face_frame() { handle_cut(hs()); label_slot_cut(); }
        words("drawer_face");
    }
    face_frame() { handle_add(hs()); label_slot_add(); }
}
