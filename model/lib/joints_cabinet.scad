// The seams of the cabinet: where walls, top, bottom and back meet. At the walls they are one 45 degree line at every corner, seen from outside; behind, the top lies over the back and the back covers the bottom's edge. What holds them is in lib/joints_solid.scad. Included by gridfinidrawer.scad.
// The panels stand on the walls' flat edges: weight goes through solid plastic.
xw_sk = 6.0;                            // the walls' outer skin starts here (from the inner face) and rises past the panels' edges
xw_skin = 1.2;                          // cover over sockets that would show outside
xw_y0 = lk_on() ? lk_rab_y1 + 0.1 : 0;      // the skin starts here: in front of it the top panel owns the whole corner (its tab, see KEYS)
xw_yb = 0;                              // ... at the bottom the skin runs to the front
xw_fg = 0.3;                            // gap between the walls' front edge and the rim of top and bottom
xw_end = 0.2;                           // ... and between the end of top, bottom and back and the walls' skin
xw_droop = 0.10;                        // room for the ledges in the walls' blocks, which print as bridges
xc_deep = 4.4;                          // (depth of the drawer's hooks in their panel, read by lib/joints_drawer.scad)
xt_on = true;                           // (read by lib/stacking.scad: the slits that stiffen the top keep 5 mm more off the walls, clear of the hooks' slots)

xj_d = 13.8;                            // from one panel's pair to the other's in a place
xj_w = 0.6;                             // solid left between a pocket and whatever stands beside it

// ---- what stands across the walls' top and bottom edges, so that the joints keep clear of it
xj_big = feet && ft_big();
ft_stems_t = xj_big ? [for (f = ft_feet()) ft_stem(f)] : [];
sbs_key_yt = sbs_key_y_();
ft_pads_t = xj_big ? ft_pads() : [];      // (these are asked for again and again)
xj_pads = xj_big ? [for (p = ft_pads()) if (p[2][0] > 0) p] : [];                                      // left wall
xj_rnd = feet && !xj_big ? [for (y = ft_ys()) y] : [];
// what stands across the edge: [from, to], with solid beside it. Top: recesses for the feet of the next cabinet. Bottom: the feet's anchors (a large foot's seat is so shallow that a pocket passes over it)
function xj_foot(top) = let (d = xj_w + 0.3) concat([for (y = xj_rnd) if (!top || foot_dimples) [y - foot_d / 2 - d, y + foot_d / 2 + d]],
    [for (p = xj_pads, st = [p[2]]) if (!top) let (y = (st[2] + st[3]) / 2) [y - 4.9 - xj_w, y + 4.9 + xj_w] else if (foot_dimples) [st[2] - d, st[3] + d]]);
xj_sh = sbs_key_neck / 2 + sbs_fit + (sbs_key_end - sbs_key_neck) / sbs_key_len * wt + xj_w;           // half a side pocket at the walls' inner face
function xj_side(top) = [for (y = sbs_enable && (top ? sbs_top_keys : sbs_bottom_keys) ? sbs_key_y() : []) [y - xj_sh, y + xj_sh]];
function xj_lock(top) = !lk_on() ? [] : top ? [[-9, lc_yb + xj_w]] : [[0, lk_y1 + 0.8 + xj_w]];          // the lock's channel in the top; its blade's socket in the bottom
function back_clip_x(k, top) = (k + 0.5) * gu;          // (read by lib/feet.scad)
// ---- the mitred edge
// Section in (v, w) of panel A: w = 0 its inner face, v = 0 the neighbour B's inner face, Tb = B's thickness, Ta = A's.
// The outside shows one 45 degree line, exactly at the corner. Inside, B's outer skin (from v = xe_sk) rises past A's end and
// A bears flat on the rest of B's end.
xe_G = max(0.1, 0.13 - joint_fit);
xe_g = 0.08;            // each side of the 45 degree seam, along v
module xe_line_b(Ta, Tb, sk, g) let (o = Tb - Ta, k = 6, E = 0.35)                // B's region (grown by g on A)
    polygon([[max(sk, o) - (sk > o ? E : 0) - (sk > o ? 0 : g + k), sk > o ? -k : -k], if (sk > o) [sk - E, sk - E - o + g], [Tb + k, Ta + k + g], [Tb + 40, Ta + k + g], [Tb + 40, -k]]);
module xe_line_a(Ta, Tb, sk, g) let (o = Tb - Ta, k = 6)                // A's region (grown by g on B)
    polygon([[-40, 0], [sk > o ? sk : o + g, 0], if (sk > o) [sk, sk - o - g], [Tb + k, Ta + k - g], [Tb + k, 40], [-40, 40]]);
module xe_along(u0, u1) translate([u0, 0, 0]) rotate([90, 0, 90]) linear_extrude(u1 - u0) children();
module xe_wall(x, z, dz) place([x, 0, z], Y, x < face_cx ? neg(X) : X, [0, 0, dz]) children();      // u = y; v into the wall; w up / down

// ---- building blocks. Frame of an edge: u along it, v into the wall or neighbour, w across the panel, outward
// ---- walls (left; the right one is its mirror image)
// A wall's outer edges. This face prints on the bed: a small round (r under 1.5) is one 45 degree face, tangent to the panels' round. A larger one is the real round, but for its first three layers: there each
// layer reaches only 0.3 further out than the one before, so nothing hangs. What is cut away, seen along the edge: (into the wall, along its face), from the corner
function xw_edge(r) = r < 1.5 ? let (c = r * 0.586) [[-1, -1], [c + 1, -1], [-1, c + 1]]
    : concat([[-1, -1], [-1, 0.7 * r]], [for (d = concat([for (i = [0 : 8]) 0.1 * i], [for (i = [1 : 8]) 0.8 + (r - 0.8) * i / 8])) [d, min(0.7 * r - 1.25 * d + (d > 0.5 ? 9 : 0), r - sqrt(max(0, r * r - (r - d) * (r - d))))]], [[r, -1]]);
module xw_blank() let (x1 = cab_x0 + wt, z0 = cab_z0 - panel_t, z1 = cab_z1 + panel_t, y1 = back_y0 + panel_t)
    difference() {
        translate([cab_x0, 0, z0]) cube([wt, y1, z1 - z0]);
        // everything the panels own, xe_G clear of the 45 degree faces
        xe_wall(x1, cab_z1, 1) { xe_along(-1, y1 + 1) xe_line_a(panel_t, wt, xw_sk, xe_G); if (xw_y0 > 0) translate([-1, -20, 0]) cube([xw_y0 + 1 + xw_fg, 60, 40]); }
        xe_wall(x1, cab_z0, -1) xe_along(-1, back_y0 + 0.01) xe_line_a(panel_t, wt, xw_sk, xe_G);          // (behind the bottom the back goes all the way down)
        // (the lower corner behind belongs to the back, the upper one to the top)
        place([x1, back_y0, 0], Z, neg(X), Y) xe_along(z0 - 1, cab_z1 + 0.01) translate([0, sd_on ? 0 : -fit]) xe_line_a(panel_t, wt, xw_sk, xe_G);
        // outer edges
        for (e = [[z0, 1], [z1, -1]]) translate([0, -1, e[0]]) rotate([-90, 0, 0]) linear_extrude(y1 + 2) scale([1, -e[1]]) translate([cab_x0, 0]) polygon(xw_edge(e[1] < 0 && top_land > 0 ? lt_wall_r : pe_r));
        if (pb_r > 0) translate([0, 0, z0 - 1]) linear_extrude(z1 - z0 + 2) translate([cab_x0, y1]) scale([1, -1]) polygon(xw_edge(pb_r));
    }
// a wall's edges, in the edge's frame: $e = 1 top, -1 bottom, 0 back
module xw_edges(left = true) let (x = left ? cab_x0 + wt : cab_x1 - wt, V = left ? neg(X) : X) {
    let ($e = 1) place([x, 0, cab_z1], Y, V, Z) children(); let ($e = -1) place([x, 0, cab_z0], Y, V, neg(Z)) children(); let ($e = 0) place([x, back_y0, 0], Z, V, Y) children(); }
module xw_cut() {
    sd_wall_cut();
    for (z = [cab_z0 - 40 + 0.01, cab_z1 - 0.01]) translate([-500, -5, z]) cube([1000, 5 + xw_fg, 40]);
}
// side-by-side key pockets reach over the seam into the walls' skin: the same pocket in both (and 0.1 further in: the pry notch would
// leave a film at the skin's end)
module xw_shared_cut(right) for (t = [if (top_land == 0) true, false], d = [0, 0.1]) translate([right ? -d : d, 0, 0]) side_by_side_panel_cut(t);

// ---- the other panels at the walls: e as above
module xp_walls(e) for (l = [true, false]) let ($left = l) xw_edges(l) if ($e == e) children();
module xp_wall_cut(e, y0, y1) xp_walls(e) {
    xe_along(y0, y1) { xe_line_b(panel_t, wt, xw_sk, xe_G); translate([xw_sk - xw_end, -6]) square([1, 6 + xw_sk - (wt - panel_t) - xw_end + xe_G]); }
    sd_panel_cut($e, $left);
}

// ---- top and bottom panel: what they give up along their edges
// (how far behind the walls' ends: the top is set down too far forward and slides home, so the way for the walls' skin goes on to its rear edge, also where that sticks out)
function xp_rear(top) = top && panel_overhang >= 1 ? panel_overhang + 1 : 1;
module xp_cut(top) { xp_wall_cut(top ? 1 : -1, top ? xw_y0 : xw_yb, back_y0 + panel_t + xp_rear(top)); if (top) bk_tooth_room(); else bk_bottom_cut(); }
// (front corners round, r; rear corners rb: the walls' half of the round is their 45 degree edge)
module xp_plan_2d(size, r, rb = 0) let (w = size[0], h = size[1]) difference() {
    hull() {
        for (x = [r, w - r]) translate([x, r]) circle(r - 1e-4);
        translate([0, r]) square([w, h - r - rb]);
        translate([r, 0]) square([w - 2 * r, 1]);
        if (rb > 0) { translate([rb, 0]) translate([0, r]) square([w - 2 * rb, h - r]); for (x = [rb, w - rb]) translate([x, h - rb]) circle(rb - 1e-4); }
    }
    if (rb > 0) for (m = [0, 1]) translate([m * w, h]) mirror([m, 0]) polygon([[-1, 1], [-1, -0.586 * rb - 1], [0, -0.586 * rb], [0.3 * rb, -0.286 * rb], [0.3 * rb - 1, 1]]);
}

// ---- back panel
module xb_blank() let (z0 = cab_z0 - panel_t, H = cabinet_height, i = pe_r) {
    // rounded lower outer edge, as the panels' (the upper one is the top's)
    intersection() {
        translate([0, 0, z0]) linear_extrude(H) xb_plan_2d();
        translate([panel_x0 - 1, 0, 0]) rotate([90, 0, 90]) linear_extrude(cabinet_width + 2) translate([back_y0, z0]) round_corners_2d([panel_t, H], i, [false, true, true, false], 0);
    }
}
module xb_plan_2d() translate([panel_x0, back_y0]) difference() {
    square([cabinet_width, panel_t]);
    if (pb_r > 0) for (m = [0, 1]) translate([m * cabinet_width, panel_t]) mirror([m, 0]) difference() { translate([-1, -pb_r]) square([pb_r + 1, pb_r + 1]); translate([pb_r, -pb_r]) circle(r = pb_r); translate([pb_r - 0.01, -pb_r - 1]) square(1); }
}
module xb_cut() { xp_wall_cut(0, cab_z0 - panel_t - 1, cab_z1 + panel_t + 1); bk_cut(); }

// The slider rails in the wall's grooves, with the drawer lock: its slot closes behind them with a 45 degree roof. In front of the roof's ridge a rail would start in the air,
// so there it begins at the ridge (0.8 further back; without the lock it keeps the test-printed shape).
module xw_rail() if (!(sk && lk_on())) children(); else difference() { children(); translate([cab_x0, -1, cab_z0]) cube([wt + 1, (lk_y0 + lk_y1) / 2 + 0.05 + 1, cab_z1 - cab_z0]); }
