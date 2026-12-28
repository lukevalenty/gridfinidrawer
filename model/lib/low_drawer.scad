// Low drawers for Gridfinity bins of 2 and 3 units: "low 2" and "low 3" in drawer_bin_units. Included by gridfinidrawer.scad after lib/slim.scad and lib/one_layer.scad.
// With covered_drawers = true the underside of the drawer above is flat and lies 1 mm (cover_gap) over the bins' rims: it is their lid.
//
//   without sliders  20.2 mm per drawer (3 units: 27.2). A one-layer drawer (lib/one_layer.scad: runners, walls, front, pull, label, lock), only higher and with a Gridfinity floor.
//                    One piece. The stop is lib/one_layer_stop.scad's; it follows simple_stop, as that of the other simple drawers does.
//   with sliders     24.2 mm (3 units: 31.2). A slim drawer (lib/slim.scad: groove, stop, slider of a 4-unit drawer, lock, pull, label), but its sides are no thicker than other drawers'
//                    sides: Gridfinity bins need the whole width. So there is no room behind the groove for the floor's click hooks. In their place are rigid slide-on hooks (ls_):
//                    hold a side ls_shift too far forward against the bottom, press it on, push it back until it stops. The front clicks on last and keeps both sides from coming
//                    forward again. Nothing springy between bottom and sides; the weight rests on 45 degree slopes.
// With "flat" or "dividers" in drawer_bottoms for just this drawer the floor is smooth, and everything else is the same (lf_, at the end of this file).
/* [Hidden] */
function lw_bin_z() = ol_() ? lw_f - ol_drop() : th_z0 + lw_b;             // here the bins stand
// Gridfinity pockets for the whole floor, their upper edge at z = top; under the bins open down to z = low
module lw_pockets(top, low) { r0 = 4;
    module lvl(i, z) translate([i, i, z]) linear_extrude(eps) rounded_square([gu - 2 * i, gu - 2 * i], r0 - i);
    for (i = [0 : grid_width - 1], k = [0 : grid_depth - 1]) translate([i * gu, k * gu, 0]) {
        hull() { lvl(0, top); lvl(2.15, top - 2.15); }
        hull() { lvl(2.15, top - 2.15); lvl(2.15, top - 3.95); }
        hull() { lvl(2.15, top - 3.95); lvl(2.85, top - 4.65); }
        if (top - 4.65 - low > 0.1) hull() { lvl(2.85, top - 4.65); lvl(2.85, low); } }
}

// ---------------------------------------------------------------- without sliders (frame of ol_drawer(): z from its underside)
lo_top = lw_f + 4.65;                   // the floor's upper edge
lo_keep = 56;                           // at the stop this much of the drawer stays in the cabinet: more than of a pencil drawer, for it is heavier (as lib/one_piece.scad)
module lo_floor() if (!bt_grid()) lf_inside(); else difference() {
    translate([ol_x0() - 0.1, -ol_ft + ol_skin - 0.1, 0]) cube([ol_W_() + 0.2, drawer_len - ol_bw + ol_ft - ol_skin + 0.2, lo_top]);
    lw_pockets(lo_top, lo_top - 4.65);
}

// ---------------------------------------------------------------- with sliders: the slide-on hooks. Heights h from the drawer's underside, x from the side's inner face outward
ls_top = lw_b + 4.65;                   // the floor's upper edge
ls_d = 3.0; ls_pd = 3.4;                // a hook's reach; its pocket's depth: 1.1 of the side stays behind the slide groove, and its roof may sag
ls_h0 = 1.0; ls_n = 4.6; ls_h1 = 6.6;   // the hook: where its 45 degree underside starts; its neck's upper face; its top
ls_lip = 1.4;                           // the side's lip that it holds: this thick at its lower edge, less further up. Hook and lip lean by xf_slope: a pull draws them together
ls_g = [0.25, 0.55, 0.1, 0.6];          // room: hook to lip; over the neck; under the slope (measured upward); over the hook. With all parts 0.15 too fat the bottom rides 0.26 higher
                                        // on the slopes, and there is still room over the neck
ls_y = 13; ls_yk = 10;                  // the first hook starts here (in front of it are the side's own hooks for the front); the others, in their cell
ls_l = [18, 12];                        // their lengths: the first, which bears the most when the drawer hangs open, is longer
ls_shift = ls_l[0] + 0.9;
for (k = [0 : num_drawers - 1]) if (du_lw(k) && du_th(k)) { assert(grid_width >= 2, "low drawers with sliders need a cabinet at least 2 wide"); assert(dt - groove_depth - ls_pd >= 0.9, "low drawers with sliders need walls of 7.5 mm (rail_thickness 7.3): their hooks sit behind the slide groove"); }
// No crush ribs: the first print had them, and the sides were very hard to push all the way back. Without them there is 0.1 to 0.3 of play until the front is on; to be printed (2026-12-26)
// [from, to, how much more neck it has, how much more head]. The first hook is the key: 2 mm taller than all others, on the left in its head, on the right in its neck. So it goes into no pocket
// but its own, and a side holds nowhere else: not further forward or back, not turned round, not at the other side
ls_key = 2;
function ls_hooks(right) = [for (k = [0 : grid_depth - 1]) k == 0 ? [ls_y, ls_y + ls_l[0], right ? ls_key : 0, right ? 0 : ls_key] : [k * gu + ls_yk, k * gu + ls_yk + ls_l[1], 0, 0]];
module ls_ex(y0, y1) translate([0, y1, th_z0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
function ls_in(h, n) = -(ls_lip - (h - n) * xf_tan);                      // the lip's outer face at height h; n: its lower edge
module ls_hook(q) let (g = ls_g[0], ls_n = ls_n + q[2], ls_h1 = ls_h1 + q[2] + q[3]) {
    ls_ex(q[0], q[1]) polygon([[0.5, ls_h0], [0, ls_h0], [-ls_d + 0.4, ls_h0 + ls_d - 0.4], [-ls_d, ls_h0 + ls_d], [-ls_d, ls_h1 - 0.4], [-ls_d + 0.4, ls_h1],
        [ls_in(ls_h1, ls_n) - g - 0.3, ls_h1], [ls_in(ls_h1 - 0.3, ls_n) - g, ls_h1 - 0.3], [ls_in(ls_n, ls_n) - g, ls_n], [0.5, ls_n]]);
}
module ls_pocket(q) let (ls_n = ls_n + q[2], ls_h1 = ls_h1 + q[2] + q[3], s = ls_h0 - ls_g[2], d = ls_pd, t = ls_h1 + ls_g[3], n = ls_n + ls_g[1], low = [[1, s], [0, s], [-d, s + d]]) {
    ls_ex(q[0] - 0.15, q[1] + ls_shift) { polygon(concat(low, [[-d, n], [1, n]])); polygon([[ls_in(n, ls_n), n - 0.5], [ls_in(n, ls_n), n], [ls_in(t, ls_n), t], [-d, t], [-d, n - 0.5]]); }
    // the wide end: here the hook goes in, over a bevelled edge
    ls_ex(q[1] + 0.2, q[1] + ls_shift + 0.35) polygon(concat(low, [[-d, t], [1, t]]));
    hull() { ls_ex(q[1] + 0.2, q[1] + ls_shift + 0.35) polygon([[-0.5, s + 0.6], [-0.5, t], [0, t + 0.5], [0, s]]); }
}

// ---- bottom and back, one piece
ls_bt = 2.4;                            // the back's ends reach this far into the sides
ls_dz = th_z0 - fl_z0;                  // the joint with the front is that of every drawer's floor, on the bed
module ls_tray() { H = th_H(cur_u()); y1 = drawer_len - th_bw; r = xd_h + xd_air + 0.6;
    difference() {
        union() {
            if (!bt_grid()) translate([0, 0, th_z0]) lf_inside(); else difference() { translate([0, 0, th_z0]) cube([gw, y1 + 0.1, ls_top]); lw_pockets(th_z0 + ls_top, th_z0 + floor_skin); }
            translate([0.5, 0.5, th_z0]) cube([gw - 1, xd_band - 0.5, r]);                            // the roof over the front hooks' slots
            translate([-ls_bt, y1, th_z0]) cube([gw + 2 * ls_bt, th_bw, H]);
            if (bt_grid()) translate([0, y1, th_z0 + ls_top]) rotate([90, 0, 90]) linear_extrude(gw) polygon([[-1.6, -0.2], [-1.6, 0], [0, 1.6], [0.2, 1.6], [0.2, -0.2]]);
            ls_lugs(false);
            translate([0, 0, ls_dz]) xd_floor_face() translate([0, 0, fl_t - xd_cap]) linear_extrude(xd_cap - xd_h + 0.01) xd_cap_2d($c);
        }
        translate([0, 0, ls_dz]) xd_floor_face() xc_own_cut($c, lo = $c[6] - xd_air, hi = 40);
        for (s = [0, 1]) translate([0, y1 + s * th_bw, th_z0 + H]) rotate([0, 90, 0]) translate([0, 0, -50]) linear_extrude(gw + 100) rotate(45) square(0.8, center = true);
    }
    for (q = ls_hooks(false)) ls_hook(q);
    translate([gw, 0, 0]) mirror(X) for (q = ls_hooks(true)) ls_hook(q);
    translate([0, 0, ls_dz]) xd_floor_face() xd_edge_tines($c);
}
// The front and the bottom know each other: the blocks between their hooks (lib/panel_keys.scad: ONE wide or TWO legs in a cell). ONE everywhere; the highest drawer: TWO everywhere;
// the lowest: ONE at the sides, TWO between them (2 wide: ONE left, TWO right). So the taller front of the highest or lowest drawer goes on no other
function ls_kind(k) = let (u = cur_u(), t = th_top(u), b = th_bot(u), e = k == 0 || grid_width > 2 && k == grid_width - 1) t == b ? (t ? (e ? 2 : 1) : 1) : t ? 2 : e ? 1 : 2;
function ls_edge() = [for (k = [0 : grid_width - 1], b = kp_cell(ls_kind(k), k == 0, k == grid_width - 1, 0, 0, gb_r)) [b[0] + k * gu, b[1] + k * gu, b[2], b[3], b[4], b[5], b[6], k == 0 || k == grid_width - 1, 0]];
module ls_lugs(p) translate([0, 0, th_z0]) mirror(Y) for (b = ls_edge()) if (p) kp_pocket(xd_bh, b, 0); else kp_block(xd_bh, b);

// ---- side (left; the right one is its mirror image)
ls_rx = [-dt + groove_depth + 0.2, -0.2];                                   // the rib into the front, across
module ls_side_body(right) { H = th_H(cur_u());
    difference() {
        translate([-dt, 0, th_z0]) cube([dt, drawer_len, H]);
        place([-dt, -1, slide_z()], X, Z, Y) linear_extrude(drawer_len + 2) groove_2d();
        sk_drawer_mouth();
        for (q = ls_hooks(right)) ls_pocket(q);
        ls_face_pair() xc_own_cut($c);
        translate([-ls_bt - 0.3, drawer_len - th_bw - 0.25, th_z0 - 1]) cube([ls_bt + 2, th_bw + 2, H + 2]);      // the back wall's end
        translate([0, -1, th_z0 + H]) rotate([-90, 0, 0]) linear_extrude(drawer_len + 2) rotate(45) square(1.4, center = true);
    }
    place([-dt + groove_depth, 0, slide_z()], Y, Z, neg(X)) ts_drawer_bump();
    th_rib(ls_rx);
    ls_face_pair() xc_tines($c);
}
// side -> front: the pair of hooks behind the groove that every side has, and under it slim drawers' solid rib, which carries the weight
ls_fc = xh_c(4.0);
module ls_face_pair() let ($c = ls_fc) place([0, 0, th_fz], Z, neg(Y), neg(X)) children();

// ---- front
module ls_face() {
    difference() {
        face_blank();
        ls_lugs(true);
        translate([0, 0, ls_dz]) xd_floor_face() xd_edge_socket();
        th_lr() { ls_face_pair() xd_socket($c, true); th_rib_pocket(ls_rx); }
        face_frame() label_slot_cut();
        words("drawer_face");
    }
    face_frame() { if (!pull_off()) th_pull(); label_slot_add(); }
}
// ---- names, on the underside
module ls_words() let (q = 0.4, c = "one", z = th_z0, y = floor(grid_depth / 2) * gu - gu / 2) {
    wl_on([gw / 2, y, z], -X, Y, -Z, q, c) wl_t(gw > 50 ? wl_word("drawer_floor") : wl_two(wl_word("drawer_floor"))[0], wl_R, 0, -0.48 * wl_R, "center");
    for (x = grid_width % 2 == 1 ? [gw / 2] : [gw / 2 - gu / 2, gw / 2 + gu / 2]) wl_on([x, drawer_len, z], X, -Y, -Z, q, c) wl_edge("edge_back");
    wl_on([0, gd - gu / 2, z], Y, X, -Z, q, c) wl_edge("edge_left"); wl_on([gw, gd - gu / 2, z], -Y, -X, -Z, q, c) wl_edge("edge_right");
    // the size, if there are drawers of several heights, and which drawer it is
    t = let (g = model_sizes()) str(wl_mixed(g) ? wl_size(g, g[14][$drawer_index]) : "", wl_mixed(g) && th_place() != "" ? ", " : "", th_place());
    if (t != "") wl_on([gw / 2, y - 8, z], -X, Y, -Z, q, c) wl_t(t, wl_H, 0, -0.48 * wl_H, "center");
}

// ---------------------------------------------------------------- a flat bottom, or compartments (lib/bottoms.scad has the same for ordinary drawers, and the layouts)
// Only an entry in drawer_bottoms for this very drawer counts, never drawer_bottom: designs from before these bottoms have low drawers with squares in cabinets whose drawer_bottom is another.
// Heights h from the drawer's underside. Everything is one piece with the drawer, or with the bottom of one with sliders. The compartments' walls end level with the drawer's sides: the drawer above is the lid.
//   the floor    without sliders it lies on the print bed, as thick as the weight needs. With sliders it is at least as thick as that of the other flat drawers, for it closes the slots of the
//                front's hooks from above (bt_least()), and the hooks at its sides are rooted in it. Two skins and infill: stiff for little filament
//   the rim      with sliders only: that of the squares, 2.15 wide, for hooks and blocks. Its upper end slants out to the drawer's sides
//   the guard    without sliders, beside the stop's spring arms: a wall as high as the drawer. In front of bins none is needed, but small things would fall into the arms' gap
// flat_floor_thickness counts from what 1 kg needs to what 3 kg need (with sliders 6 kg): these drawers are not made for more. The floor may sag 1 mm in months: the room over what lies below it
lf_sizes = [1.6, 1.8, 2.0, 2.4, 2.8, 3.2, 3.8, 4.6, 5.6, 6.6, 7.6, 8.2];
function lf_sag(kg, t) = let (a = min(gw, gd), p = 0.6, q = 1.0, y = (p * p / 2 + q * (t - q / 2)) / (p + q), I = pow(p, 3) / 12 + p * pow(y - p / 2, 2) + pow(q, 3) / 12 + q * pow(t - q / 2 - y, 2))      // (as sag() in bottoms.js)
    lookup(max(gw, gd) / a, [[1, 0.00406], [1.2, 0.00564], [1.5, 0.00772], [2, 0.01013], [3, 0.01223], [4, 0.0128]]) * kg * 9.81 / (gw * gd) * pow(a, 4) * 0.91 / (2580 * 0.3 * I);
function lf_for(kg) = let (l = [for (t = lf_sizes) if (lf_sag(kg, t) <= 1) t]) len(l) > 0 ? l[0] : lf_sizes[len(lf_sizes) - 1];
function lf_t() = let (a = max(ol_() ? 0 : bt_least(), lf_for(1))) min(max(a, lf_for(ol_() ? 3 : 6)), max(a, ceil(flat_floor_thickness / 0.2 - 0.01) * 0.2));
function lo_ft() = bt_grid() ? lo_top : lf_t();             // the floor inside a drawer without sliders
function lf_H() = ol_() ? ol_h(cur_u()) : th_H(cur_u());
function lf_x0() = ol_() ? ol_x0() : 0;                     // inside: from the left, from the front, to the back wall
function lf_y0() = ol_() ? -ol_ft + ol_skin : 0;
function lf_y1() = drawer_len - (ol_() ? ol_bw : th_bw);
function lf_rim(h) = ol_() ? 0 : h > ls_top ? bt_gap : ls_top - h < 0.25 ? 0 : min(bt_rim, ls_top - h);
lf_gw = 1.2;                                                 // the guard's thickness
module lf_guard() if (wr_on()) for (m = [0, 1]) translate([m * gw, 0]) mirror([m, 0]) let (x0 = lf_x0(), x = ol_s0 - ol_lk + wr_t1() + lf_gw, d = x - x0, a = wr_ya() - 2, b = wr_yb() + lf_gw)
    polygon([[x0 - 1, a - d - 1], [x, a], [x, b], [x0 - 1, b + d + 1]]);
// what is free at height h: L the layout, H the height of its walls (0: no walls and no curves)
module lf_free(L, h, H) let (z = h - lf_t(), c = z < bt_cove ? bt_cove - sqrt(bt_cove * bt_cove - (bt_cove - z) * (bt_cove - z)) : 0, i = lf_rim(h + 0.2), x0 = lf_x0(), y0 = lf_y0(), y1 = lf_y1(), r = bt_corner, n = vl ? 12 : 32)
    offset(delta = -c) if (ol_()) offset(r = r, $fn = n) offset(delta = -r) difference() { translate([x0, y0]) square([gw - 2 * x0, y1 - y0]); lf_guard(); bt_solid(L, z, y0, H); }
    else intersection() {
        translate([i, i]) if (h < ls_top - 0.01) rounded_square([gw - 2 * i, y1 - i], r); else square([gw - 2 * i, y1 - i]);
        bt_open(L, z, i, H); }
module lf_slab(L, h0, h1, H) if (h1 > h0) let (e = ol_() ? 0.1 : 0, x = lf_x0() - e, g = !ol_() && h1 > ls_top + 0.01 ? bt_gap : 0) translate([0, 0, h0 - 0.01]) linear_extrude(h1 - h0 + 0.01) difference() {
    translate([x + g, lf_y0() - e + g]) square([gw - 2 * x - 2 * g, lf_y1() - lf_y0() + e + 0.1 - g]);
    lf_free(L, h0, H); }
module lf_inside() let (t = lf_t(), top = lf_H(), d = bt_kind() == "dividers", none = [1, 1, ""], L = d ? bt_layout() : none, H = d ? (divider_height > 0 ? min(top - t, max(10, divider_height)) : top - t) : 0, e = ol_() ? 0.1 : 0, dz = vl ? 1 : 0.2,
    k = round(max(bt_cove, d && divider_scoops ? min(bt_scoop, 0.6 * H) : 0, ol_() ? 0 : ls_top - t) / dz + 0.49)) {
    translate([lf_x0() - e, lf_y0() - e, 0]) cube([gw - 2 * lf_x0() + 2 * e, lf_y1() - lf_y0() + e + 0.1, t]);
    // layer by layer up to where cove, curves and rim end, from there straight up
    for (i = [0 : k - 1]) lf_slab(L, t + i * dz, t + (i + 1) * dz, H);
    if (d) lf_slab(L, t + k * dz, t + H, H);
    if (ol_()) lf_slab(none, t + max(k * dz, H), top, 0);      // (the corners and the guard)
}
