// Simple drawers (no sliders) printed standing on their floor: floor, sides and back are ONE piece. Included by gridfinidrawer.scad after lib/bottoms.scad.
//   simple_drawer_build = "body_front"  body in one piece; the front is printed flat and hangs on solid hooks
//                         "one_piece"   the front is part of it and prints standing. It takes the fold-out pull (the front is solid behind its pocket, lib/handles.scad) or none.
//                                       The original pull would hang over nothing: a drawer that has it, or that the fold-out one does not fit, gets body and front all the same
// A drawer that is too big for the printer in one or two parts gets sliders: the page sees to that (configurator/rules.js).
// How it runs: as the thin drawers without sliders do. Its two bottom edges are its runners, in a groove of their own in the cabinet's walls, far below the slider's
// groove. So one wall takes both kinds of drawer.
// Everything starts on the print bed; nothing leans out by more than 45 degrees.
//   front    solid hooks and tabs, as on other drawers, in a shape that prints standing (bf_)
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
// is it in one piece with its front? Drawer by drawer; the page decides the same way (configurator/drawers.js: madeAs)
function op_folds() = let ($u = drawer_units(op_k())) fp_ok1();
function op_one() = simple_drawer_build == "one_piece" && op_k() > 0 && (pull_of(op_k()) == "none" || pull_of(op_k()) == "flip_pull" && op_folds());      // (not the lowest: the front hangs lower than the runners, and lower grooves would cut through the hooks at the walls' lower edge)
// the print bed's height: over those hooks. A front in one piece with it has to reach the bed itself, at side_z0: such drawers have lower grooves
function op_z0() = op_one() ? side_z0 : (covered_drawers ? side_z0 - cover_gap : face_z0 - face_gap / 2) + 5;       // (cab_z0, without the room under a slim lowest drawer)
function op_dz() = op_z0() - fl_z0;       // the floor's joint, on the bed
function sm_on(k) = drawer_units(k) >= 4 && slides_of(k) == "simple";      // (24.2 mm drawers have sliders; one-layer drawers their own runner)
function op() = sm_on(op_k());
wl_plain = [for (k = [0 : num_drawers - 1]) sm_on(k)];      // no slider's name in the wall's groove there (lib/line_words.scad)
function op_zr() = slide_lo() + ts_zw1() + ts_side;      // underside of the wall's lowest rail, where it is lowest (in high drawers it stands higher)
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

// ---------------------------------------------------------------- the front of a body: the same solid joint as other drawers' (lib/joints_solid.scad), made so that the body prints standing
// It comes straight on, sp_up too high, and goes down: T-shaped tabs of the floor hold it below, a solid hook in each corner above, and beside each hook a spring of the front stands under a catch.
// The hook's underside leans by 45 degrees down to the corner's post. The catch is the ceiling of a window: a bridge, held on both sides.
op_cy = 14;                             // the lower corner is solid this deep
bf_post = 9;                            // ... and the post over it (beside the bins)
bf_low = 1.5;                           // the slope starts so much lower than the hook's tip needs: the window's outer side stands on it
bf_ty = sp_r + 0.35;                    // the window: from the post to here
function bf_z0() = oh_u() + 2.4 - bf_low - oh_R(sp_h(oh_u()));      // the slope at the post
module op_corner() { op_pl(op_z0(), op_zl()) let (r = cl_ya()) polygon([[-dt, 0.2], [-dt + 0.2, 0], [0, 0], [0, op_cy + 3], [-dt + op_w - 0.5, r - 0.4], [-dt, r - 0.4]]);
    intersection() { op_box(0, 0, op_L, 0.01); translate([-dt, 0, op_z0()]) cube([dt, bf_post, side_z1() - op_z0()]); } }
module bf_hook() { z = oh_u(); p = sp_h(z); R = oh_R(p); W = sp_w[1] + sp_b; a = bf_z0();
    // (beveled at its tip as the hook is)
    module tip(w) translate([z - 40, 0, 0]) rotate([90, 0, 90]) linear_extrude(80) polygon([[-1, 0], [R - oh_c, 0], [R, oh_c * 0.8], [R, w - oh_c * 0.8], [R - oh_c, w], [-1, w]]);
    module under(d = 0) polygon([[a - 0.6 + d, -0.6], [a + R + d, R], [z + oh_n - 0.01, R], [z + oh_n - 0.01, -0.6]]);
    or_at_E(false) {
    oh_hook(z, p);
    intersection() { linear_extrude(p[1]) under(); tip(p[1]); }
    difference() {
        intersection() { translate([0, 0, sp_w[1] - 0.6]) linear_extrude(W - sp_w[1] + 0.6) under(); tip(W); translate([0, -5, 0]) cube([sp_z0() + sp_bh, 30, 20]); }
        // the window, and the slope under its outer side
        translate([-50, 0, sp_w[1]]) cube([50 + sp_z0(), bf_ty, 9]);
        multmatrix([[1, 0, 1, -sp_w[1]], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]) translate([0, 0, sp_w[1] - 0.01]) linear_extrude(9) polygon([[a - 30, -1], [a - 1, -1], [a + R + 1, R + 1], [a - 30, R + 1]]);
        sp_bump_bevel();
    }
} }
// what the front gives up for it
module bf_room() or_at_E(false) let (z = oh_u(), p = sp_q(z), R = oh_R(p) + 0.25 + ob_g, a = bf_z0() - sp_up - 0.6) {
    intersection() { sp_room(z, p, false); translate([a - 9, -2, -5]) cube([99, 40, 40]); }
    translate([0, 0, -oh_x]) linear_extrude(p[1] + 2 * oh_x) polygon([[a - 1, -1], [a + R, R], [sp_f(z), R], [sp_f(z), -1]]);
    hull() for (q = [[0.8, -0.01], [0, 0.8]]) translate([a + q[1] - q[0], q[1] - 0.01, -oh_x - q[0]]) cube([sp_f(z) - a - q[1] + q[0], 0.01, p[1] + 2 * oh_x + 1.4 * q[0]]);
    // (beside the hook, for the window's outer side: it starts with that side's slope, so its edge over the spring's room is short enough for a bridge)
    let (s0 = a + bf_ty, s1 = sp_z0() + sp_bh + 0.6, t0 = sp_w[1], t1 = sp_w[1] + sp_b + 0.25) translate([0, bf_ty - 0.3, 0]) rotate([90, 0, 0]) mirror([0, 0, 1]) linear_extrude(R - bf_ty + 0.3) polygon([[s0, t0 - 0.1], [s0, t0], [s0 + t1 - t0, t1], [s1, t1], [s1, t0 - 0.1]]);
    // (the window's outer side comes in past the spring's lower part, under its tooth)
    translate([a + bf_ty - 0.3, -1, sp_w[1]]) cube([sp_z0() + sp_bh - sp_up + 0.4 - a - bf_ty + 0.3, bf_ty + 1, sp_b + 0.2]);
    sp_prop_room();
}

// ---------------------------------------------------------------- floor
function op_plate() = max(flat_floor_thickness, max(gw, gd) > 150 ? 3.0 : 2.4);
function op_top() = op_z0() + op_plate();
module op_pocket(low) {      // low: how deep under the bins; else open, or down to the closed skin
    r0 = 4; top = floor_t;
    module lvl(i, z) translate([i, i, z]) linear_extrude(eps) rounded_square([gu - 2 * i, gu - 2 * i], max(0.8, r0 - i));
    hull() { lvl(0, top); lvl(2.15, top - 2.15); } hull() { lvl(2.15, top - 2.15); lvl(2.15, top - 3.95); } hull() { lvl(2.15, top - 3.95); lvl(2.85, top - 4.65); }
    if (!is_undef(low)) hull() { lvl(2.85, top - 4.65); lvl(2.85, low); }
    else difference() {
        union() { hull() { lvl(2.85, top - 4.65); lvl(1.3, top - 6.2); } hull() { lvl(1.3, top - 6.2); lvl(1.3, min(op_z0(), top - 6.2) - 1); } }           // under the bins the ribs are thinner
        if (op_skin() > 0) translate([-1, -1, op_z0() - 9]) cube([gu + 2, gu + 2, 9 + op_skin()]);
    }
}
// the closed bottom: what stands on the bed under every square. Solid pockets end where the bins stand. A body whose front clicks on starts so high that with a floor of 3 and low bottom edges
// the bins' feet already end at the bed: no room for a skin, the page takes a floor of 4 then (configurator/fit.js: simpleFloor)
function op_skin() = !open_pockets ? bin_bottom_z - op_z0() : covered_drawers || closed_floor ? let (r = op_low(bin_bottom_z - xd_sink)) r < 0.39 ? 0 : min(0.8, r) : 0;
op_x0 = -dt + op_w - 0.1;
// The joint with the front is the one of other floors, in the same place: the front prints with its inside down, flat, and every pocket opens on the bed. (A recess there would be a ceiling
// full of holes: printed 27 December, the hooks' ledges came out as loose threads.) This floor starts higher than other drawers' floors, and the bins stand as low as in those: with a thin
// floor their feet end where the print bed is. So nothing of the joint can lie under a bin: the squares stand this much further back, where the thin back leaves room
op_sy = min(3.4, bt - op_bw - 0.4);
function op_gy() = op() && !op_one() && bt_grid() ? op_sy : 0;
op_fb = 8;                              // where there is room under the bins, the floor is solid this far behind the hooks
function op_low(z) = floor((z - op_z0()) / 0.2 + 0.01) * 0.2;      // whole layers
function op_bz() = op_z0() + op_low(bin_bottom_z - xd_sink);
function op_hh() = min(op_h0, op_low(bin_bottom_z - xd_sink + 2.65));
op_h0 = 3.2;                            // the hooks' height; under a thin floor a little less
function op_cap() = min(xd_cap, op_bh());
function op_bh() = xd_bh;                  // the blocks: as high as on other floors, whatever the bottom is like: the front does not know it
module op_hooks() xd_floor_face() let ($c = xd_put(xd_c, op_hh(), fl_t - op_hh())) children();
module op_blocks(p) let ($bh = op_bh()) xd_lugs_face(p);
module bf_tabs() translate([0, 0, op_z0() - jt_z0]) children();          // the floor's tabs start on this body's bed
module op_floor() {
    z0 = op_z0(); y0 = op_one() ? -face_t + op_fw : 0;      // (in one piece the floor runs on into the front)
    if (bt_grid()) difference() {
        union() { translate([op_x0, y0, z0]) cube([gw - 2 * op_x0, gd + op_gy() - y0 + 0.01, floor_t - z0]); translate([op_x0, gd, z0]) cube([gw - 2 * op_x0, op_L - gd - 0.5, 1.6]); }
        for (i = [0 : grid_width - 1], k = [0 : grid_depth - 1]) translate([i * gu, op_gy() + k * gu, eps]) op_pocket();
    } else {
        translate([op_x0, y0, z0]) cube([gw - 2 * op_x0, op_L - 0.5 - y0, op_plate()]);
        k = bt_kind(); i = search([k], bt_names)[0] - 2;
        if (k != "flat" && k != "dividers") let (a = op_chx + 1.3, n = op_iy()) translate([a, n[0], op_top()]) bl_lanes(i, gw - 2 * a, n[1] - n[0]);
        if (k == "dividers") difference() { op_dividers(); if (cl_on()) op_lr() cl_free(); }
    }
    if (!op_one()) {      // the front edge: the roof over the hooks' slots, and the ledge the blocks are rooted in. (The bins start behind it: op_sy)
        h = op_bh() + 0.2; r = op_hh() + xd_air + 0.8; y = bt_grid() ? xc_deep + 0.8 : xd_band;
        t = bt_grid() ? max(0, y + z0 + r - (op_gy() + floor_t - xd_sink + 0.3)) : 0;      // (over a thin floor the roof's back corner is beveled a little, along the slope of the bins' feet)
        hull() { translate([0, 0, z0]) cube([gw, y, r - t]); translate([0, 0, z0]) cube([gw, y - t, r]); } hull() { translate([0, 0, z0]) cube([gw, 2.2, h]); translate([0, 0, z0]) cube([gw, min(y, 2.2 + h - r), r]); }
        if (bt_grid() && op_bz() - z0 > 0.7) translate([0, 0, z0]) cube([gw, op_fb, op_bz() - z0]);
    }
}
module op_dividers() { L = bt_layout(); a = op_top(); H = side_z1() - a - 0.4; dz = 0.2; c0 = divider_scoops ? min(bt_scoop, H) : bt_cove;
    module inside() let (f = op_one() ? op_iy()[0] - 0.5 : 0.3) translate([-3.4, f]) square([gw + 6.8, op_iy()[1] - f + 0.5]);
    for (z = [0 : dz : c0 - 0.01]) let (c = z < bt_cove ? bt_cove - sqrt(bt_cove * bt_cove - (bt_cove - z) * (bt_cove - z)) : 0) op_pl(a + z - 0.01, a + z + dz) difference() { inside(); offset(delta = -c) intersection() { inside(); bt_open(L, z); } }
    op_pl(a + c0 - 0.01, a + H) difference() { inside(); bt_open(L, 99); }
}
// ---------------------------------------------------------------- body
op_fw = 3.8;                            // the wall of a front in one piece with it. (Its fold-out handle: test-printed 27 December, works great. Pull, hinge and recess keep their shape and fit)
function op_flip() = op_one() && hs() == "flip_pull";
function op_fy() = op_one() ? op_flip() && !bt_grid() ? 0 : -face_t + op_fw : -20;            // the inside starts here. (With a fold-out pull the front is solid: behind its pocket, or if things lie right behind it all across, without a step)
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
            else { bf_tabs() tf_tabs(); op_lr() bf_hook(); }
        }
        if (cl_on()) op_lr() cl_slot();
        if (op_one()) face_frame() { handle_cut(hs(), up = true); label_slot_cut(); }
        op_words();
    }
    if (cl_on()) op_lr() cl_arm();
    if (op_one()) face_frame() label_slot_add();
    if (lk_on()) op_lr() op_tooth();
}
// (test-printed 27 December, works: leave its shape and fit)
// the lock's finger (lk_finger, drawer_lock.scad), standing
op_tb = 1.2;                             // the rear upper edges are beveled: pushed in with its front lifted (the groove leaves room for 0.75), the drawer would meet the wall with a flat face there
module op_tooth() intersection() { op_pl(op_z0(), 99) translate([-20, -20]) square(60);
    union() { lk_yz(lk_tx0, -dt + 0.5) difference() { lk_root_2d(lk_H_k()); translate([lk_ty1, lk_tz0 + lk_H_k()]) rotate(45) square([op_tb * sqrt(2), 9], center = true); }
        lk_finger(lk_fz_k()[0], lk_tx0 + 0.5, lk_ty1 - 0.6); }
}
// the front in one piece with it: hollow between the sides
module op_front() {
    difference() { face_blank(); op_box(op_w, op_fy(), 5, 3); }
    if (op_flip()) let (w = fp_wo + fp_ear + 3) intersection() { face_blank(); translate([gw / 2 - w, -30, -30]) cube([2 * w, 60, 300]); }
}
// its name, on the back. In a cabinet with several heights also its size, as on the front
module op_words() if (assembly_marks && !$jm_off) let (g = model_sizes(), n = wl_word(op_one() ? "drawer_one" : "drawer_body"), s = wl_mixed(g) ? wl_size(g, g[14][op_k()]) : "", w = s == "" ? 0 : wl_gap + wl_w(s, wl_S))
    wl_on([gw / 2, op_L, op_z0()], neg(X), Z, Y, 0.6, "one") { wl_t(n, wl_N, -w / 2, 4, "center"); if (w > 0) wl_t(s, wl_S, (wl_w(n, wl_N) - w) / 2 + wl_gap, 4); }
// ---------------------------------------------------------------- the front for this body: today's front, with the joint lower and the corner hooks' sockets
module op_face() {
    difference() {
        face_blank();
        op_lr() bf_room();
        bf_tabs() tf_slots(face_z0_() - op_z0() + jt_z0);
        face_frame() { handle_cut(hs()); label_slot_cut(); }
        words("drawer_face"); po_words();
    }
    face_frame() { if (!pull_off()) handle_add(hs()); label_slot_add(); }
    if (!sd_no_spring) op_lr() or_at_E(false) sp_prop();
}
