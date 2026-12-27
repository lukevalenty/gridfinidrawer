// Low drawers for Gridfinity bins of 2 and 3 units: "low 2" and "low 3" in drawer_bin_units. Included by gridfinidrawer.scad after lib/slim.scad and lib/one_layer.scad.
// With covered_drawers = true the underside of the drawer above is flat and lies 1 mm (cover_gap) over the bins' rims: it is their lid.
//
//   without sliders  20.2 mm per drawer (3 units: 27.2). A one-layer drawer (lib/one_layer.scad: runners, walls, front, pull, label, lock), only higher and with a Gridfinity floor.
//                    One piece. The stop is lib/one_layer_stop.scad's; it follows simple_stop, as that of the other simple drawers does.
//   with sliders     24.2 mm (3 units: 31.2). A slim drawer (lib/slim.scad: groove, stop, slider of a 4-unit drawer, lock, pull, label), but its sides are no thicker than other drawers'
//                    sides: Gridfinity bins need the whole width. So there is no room behind the groove for the floor's click hooks. In their place are rigid slide-on hooks (ls_):
//                    hold a side ls_shift too far forward against the bottom, press it on, push it back until it stops. The front clicks on last and keeps both sides from coming
//                    forward again. Nothing springy between bottom and sides; the weight rests on 45 degree slopes.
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
module lo_floor() difference() {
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
ls_sq = 0.1; ls_r = [0.5, 3.0];         // crush ribs on the first and the last hook of each side: how much they are squashed; width, length. They bite in the last 3 mm and take up the play:
                                        // one on the neck presses the hook down into its seat, one on the hook's inner face draws the side against the bottom
// [from, to, how much more neck it has, how much more head]. The first hook is the key: 2 mm taller than all others, on the left in its head, on the right in its neck. So it goes into no pocket
// but its own, and a side holds nowhere else: not further forward or back, not turned round, not at the other side
ls_key = 2;
function ls_hooks(right) = [for (k = [0 : grid_depth - 1]) k == 0 ? [ls_y, ls_y + ls_l[0], right ? ls_key : 0, right ? 0 : ls_key] : [k * gu + ls_yk, k * gu + ls_yk + ls_l[1], 0, 0]];
module ls_ex(y0, y1) translate([0, y1, th_z0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
function ls_in(h, n) = -(ls_lip - (h - n) * xf_tan);                      // the lip's outer face at height h; n: its lower edge
module ls_hook(q) let (g = ls_g[0], a = q[1] - ls_r[1], w = ls_r[0] / 2, ls_n = ls_n + q[2], ls_h1 = ls_h1 + q[2] + q[3]) {
    ls_ex(q[0], q[1]) polygon([[0.5, ls_h0], [0, ls_h0], [-ls_d + 0.4, ls_h0 + ls_d - 0.4], [-ls_d, ls_h0 + ls_d], [-ls_d, ls_h1 - 0.4], [-ls_d + 0.4, ls_h1],
        [ls_in(ls_h1, ls_n) - g - 0.3, ls_h1], [ls_in(ls_h1 - 0.3, ls_n) - g, ls_h1 - 0.3], [ls_in(ls_n, ls_n) - g, ls_n], [0.5, ls_n]]);
    if (q[0] == ls_y || q[0] == (grid_depth - 1) * gu + ls_yk) { h = ls_g[1] + ls_g[2] + ls_sq; m = ls_in(ls_h1 - 1, ls_n) - g; y1 = q[1] - 0.3;
        hull() { translate([-ls_lip + 0.2, a, th_z0 + ls_n - 0.1]) cube([ls_lip - 0.4, y1 - a, 0.1]); translate([-ls_lip / 2 - w, a, th_z0 + ls_n - 0.1]) cube([2 * w, 0.1, 0.12]); translate([-ls_lip / 2 - w, a + 1.6, th_z0 + ls_n - 0.1]) cube([2 * w, y1 - a - 1.6, 0.1 + h]); }
        multmatrix([[1, 0, xf_tan, -(th_z0 + ls_h1 - 1) * xf_tan], [0, 1, 0, 0], [0, 0, 1, 0]]) translate([m, 0, th_z0 + ls_n + ls_g[1] + 0.2]) linear_extrude(ls_h1 - ls_n - ls_g[1] - 0.7) polygon([[-0.1, a], [0, a], [g + ls_sq, a + 1.6], [g + ls_sq, y1 - 0.4], [g + ls_sq - 0.3, y1], [-0.1, y1]]); }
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
            difference() { translate([0, 0, th_z0]) cube([gw, y1 + 0.1, ls_top]); lw_pockets(th_z0 + ls_top, th_z0 + floor_skin); }
            translate([0.5, 0.5, th_z0]) cube([gw - 1, xd_band - 0.5, r]);                            // the roof over the front hooks' slots
            translate([-ls_bt, y1, th_z0]) cube([gw + 2 * ls_bt, th_bw, H]);
            translate([0, y1, th_z0 + ls_top]) rotate([90, 0, 90]) linear_extrude(gw) polygon([[-1.6, -0.2], [-1.6, 0], [0, 1.6], [0.2, 1.6], [0.2, -0.2]]);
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
    face_frame() { th_pull(); label_slot_add(); }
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
