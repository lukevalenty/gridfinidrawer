// The cabinet's joints: one kind of connector on every edge, the ANY ORDER hook pairs of lib/xany.scad (the test plate "ANY ORDER"). Included by gridfinidrawer.scad.
//
//   walls to top, bottom, back   P = top, bottom or back, Q = the wall. The panel stands on the wall's flat edge: weight goes through solid plastic, no hook carries it.
//   back to top, back to bottom  45 degree seam right through; both panels print inside down, so each has blocks for the other one's hooks, side by side like fingers.
// A place is a pair of each panel, 13.8 mm apart; there is one per grid unit, and neighbouring places are mirrored about the grid line between them. A place needs 26.7 mm of
// the edge (29.4 at the springs' roots). It moves a little out of the way of feet, side pockets and lock; what stands where it can't go: see xj_wall.
include <xany.scad>
include <joints_snaps.scad>
kc_on = joint_style != "solid";                           // the keys: see KEYS below
xw_sk = 6.0;                            // the walls' outer skin starts here (from the inner face) and rises past the panels' edges
xw_skin = 1.2;                          // cover over sockets that would show outside
xw_y0 = lk_on() ? lk_rab_y1 + 0.1 : kc_on ? 7.7 : 0;      // the skin starts here: in front of it the top panel owns the whole corner (its tab, see KEYS)
xw_yb = 0;                              // ... at the bottom the skin runs to the front
xw_fg = 0.3;                            // gap between the walls' front edge and the rim of top and bottom
xw_end = 0.2;                           // ... and between the end of top, bottom and back and the walls' skin
xw_droop = 0.10;                        // room for the ledges in the walls' blocks, which print as bridges
xc_deep = 4.4;                          // (depth of the drawer's hooks in their panel, read by lib/joints_drawer.scad)
xt_on = true;                           // (read by lib/stacking.scad: the slits that stiffen the top keep 5 mm more off the walls, clear of the hooks' slots)

// ---- the hooks
xj_d = 13.8;                            // from one panel's pair to the other's in a place
xj_w = 0.6;                             // solid left between a pocket and whatever stands beside it
xc_T = 4.1; xc_vt = panel_t - xw_skin - 0.3;                      // hooks into a 7.5 mm panel: where they catch, where they end
xc_w = xa(xc_T, xc_vt, xw_sk - 0.4);                              // walls -> top, bottom. The walls print outside down: their hooks float 0.4 over their skin
fiT = fit - jfs;
xc_wk = xa(xc_T + fiT, xc_vt + fiT, xw_sk - 0.4);                 // walls -> back (the walls end that much short of the back)
xc_p0 = xa(5.15, wt - xw_skin - 0.3, 4.8);
function xc_p(h) = xa_high(xc_p0, h);                             // top, bottom, back -> walls
xc_b = xa_high(xc_w, 4.8);                                        // back <-> top, bottom
// heights: [of a panel's hooks, of the wall's block round them]
xj_hi = [4.8, 5.75];                    // as on the test plate
xj_hd = [4.4, 5.75];                    // top, under the leg of a large foot's recess: 0.8 mm of roof stay over the slot
xj_ha = [2.6, 5.75];                    // bottom, under the small anchors of large feet (3.5 mm above the inside)
xj_hl = [3.4, 4.4];                     // top, where even the pocket has to go under a foot's recess (only beside the drawer lock)

// ---- places along the walls' top and bottom edge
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
xj_rt = xc_b[8] + 1.0;                  // half a pair with the springs' roots and the solid behind them
// a place in the grid unit k, in the order o (1: the panel's pair first): [the panel's pair, the wall's pair, heights]
xj_ob = xa_bw + xa_bG; xj_op = xa_P(xc_w); xj_len = xj_ob + xj_d + xj_op;
function xj_put(k, o, a, h) = o > 0 ? [a + xj_ob, a + xj_ob + xj_d, h] : [a + xj_op + xj_d, a + xj_op, h];     // a: where it starts
function xj_wall(k, top) = let (m = (k + 0.5) * gu, o = kc_on ? (top ? -1 : 1) : top && lk_on() && k == 0 ? -1 : k % 2 == 0 ? 1 : -1, F = xj_foot(top), R = concat(F, xj_side(top), xj_lock(top)),
        lo = max(concat([-3], [for (r = R) if ((r[0] + r[1]) / 2 < m) r[1]])), hi = min(concat([gd + 6], [for (r = R) if ((r[0] + r[1]) / 2 > m) r[0]])),
        a0 = k * gu + (o > 0 ? gu / 2 - 0.05 - xj_len / 2 : gu / 2 + 0.05 - xj_len / 2),
        rl = lk_on() && k == 0 && (top || o < 0) ? lk_y1 + lk_cy + 0.05 + xj_rt - (o > 0 ? xj_ob : xj_op) : -9,           // the first spring's root stays behind the lock
        l2 = max(lo, rl, !top && k == 0 && ol(drawer_units(0)) ? ok_y1 + 1.3 : -9), room = hi - l2)
    room >= xj_len - 0.25 ? xj_put(k, o, room < xj_len ? (l2 + hi - xj_len) / 2 : max(l2, min(hi - xj_len, a0)), xj_hi)
    // no room for all of it: the panel's pair and its block become lower and stand under the recess
    : top && len(F) > 0 ? let (z = [for (r = F) if ((r[0] + r[1]) / 2 > m) r[0]], e = len(z) > 0 && min(z) <= hi + 1e-6 && o < 0) e ? xj_put(k, o, max(l2, a0), xj_hl) : [] : [];
// a leg over a panel's slot: [from, to] of the legs' recesses (top) or of their small anchors (bottom)
xj_legs = [for (p = xj_pads) if (len(p[0]) > 1) [p[0][1][2] - 0.4, p[0][1][3] + 0.4]];
xj_anc = [for (p = xj_pads, a = p[1]) if (a[2] == "small") [a[1] - 3.15, a[1] + 3.15]];
function xj_over(b, L) = len([for (r = L) if (r[0] < b + xj_rt && r[1] > b - xj_rt) 1]) > 0;
function xj_fit(q, top) = q[2] == xj_hl ? q : [q[0], q[1], top ? (foot_dimples && xj_over(q[0], xj_legs) ? xj_hd : xj_hi) : xj_over(q[0], xj_anc) ? xj_ha : xj_hi];
function xj_row(top) = [for (k = [0 : grid_depth - 1], q = [xj_wall(k, top)]) if (len(q) > 0) xj_fit(q, top)];
xj_wt = xj_row(true); xj_wb = xj_row(false);
// ---- places along the walls' rear edge: as many grid units as fiT, centred
xj_H = cab_z1 - cab_z0; xj_nz = max(1, floor((xj_H - 2.4) / gu)); xj_mz = (cab_z0 + cab_z1) / 2;
xj_dk = kc_on ? min(26, xj_H - (xj_nz - 1) * gu - 2 * xj_rt - 0.6) : xj_d;   // KEYS: the two pairs stand further apart here than anywhere else
xj_wk = [for (k = [0 : xj_nz - 1]) let (m = xj_mz + (k + 0.5 - xj_nz / 2) * gu, o = kc_on ? -1 : k % 2 == 0 ? 1 : -1) kc_on ? [m + xj_dk / 2, m - xj_dk / 2, xj_hi] : xj_put(k, o, m - xj_len / 2, xj_hi)];
// joint_style = "mixed": which places have a latch, [bottom, top] (lib/joints_snaps.scad)
mj_pick = [for (e = [-1, 1]) let (Q = e > 0 ? xj_wt : xj_wb, n = len(Q), C = [for (i = [0 : 1 : n - 1]) if (jh_ok(e, Q[i])) i]) [for (i = C) if (len([for (k = C) if (mj_rank(k, n) < mj_rank(i, n)) k]) < mj_n(e)) i]];
if (mjc) { t = len(mj_pick[0]) + (js_lid ? 0 : len(mj_pick[1])); if (t * mj_LA < 0.98 * mj_need()) echo(str("WARNING cabinet joints: room for ", t, " latches a side only, for the strength of joint_style any it takes ", ceil(mj_need() / mj_LA))); echo("LATCHES", mj_pick, "force of any", mj_need(), "here", t * mj_LA); }
for (t = [true, false]) if (len(t ? xj_wt : xj_wb) < grid_depth) echo(str("WARNING cabinet joints: ", grid_depth - len(t ? xj_wt : xj_wb), " of ", grid_depth, " places along a wall's ", t ? "top" : "bottom", " edge have no room"));
if (xj_H < xj_len + 1.6) echo("WARNING cabinet joints: too low for a whole place at the back's side edges");
echo(str("cabinet joints: hook pairs along a wall's top edge ", 2 * len(xj_wt), ", bottom ", 2 * len(xj_wb), ", rear ", 2 * len(xj_wk), "; along the back's top edge ", len(xj_kt[0]) + len(xj_kt[1]), ", bottom ", len(xj_kb[0]) + len(xj_kb[1])));

// ---- places along the back's top and bottom edge: [the back's pairs, the other panel's pairs]. The same on both sides of the middle, which stays free for the words.
// At the bottom the back's own pairs stand outside, at the top the other panel's do. With an odd number of units the middle has a single pair.
function back_clip_x(k, top) = (k + 0.5) * gu;          // (read by lib/feet.scad)
xj_c = gw / 2; xj_word = 23;            // half the length of CABINET BACK, under the window
xj_half = floor(grid_width / 2);
function xj_mir(L) = concat(L, [for (x = L) 2 * xj_c - x]);
// near: where the inner one of the outer kind of the place beside the middle stands
xj_ab = grid_width == 1 ? xj_d : xj_word + xc_b[8]; xj_at = grid_width == 1 ? xj_d : grid_width % 2 == 0 ? 20.2 + xj_d : 27.4;
xj_wide = [for (k = [0 : 1 : xj_half - 2]) (k + 0.5) * gu];                                          // places away from the middle
function xj_out(a) = xj_mir(concat([for (m = xj_wide) m - xj_d / 2], [xj_c - a], grid_width % 2 == 1 && grid_width > 1 ? [xj_c - a - 2 * xj_d] : []));      // the kind that stands outside
function xj_in(a) = grid_width == 1 ? [xj_c] : concat(xj_mir(concat([for (m = xj_wide) m + xj_d / 2], [grid_width % 2 == 0 ? xj_c - a + xj_d : xj_c - a - xj_d])), grid_width % 2 == 1 ? [xj_c] : []);
xj_kb = [xj_out(xj_ab), xj_in(xj_ab)]; xj_kt = [xj_in(xj_at), xj_out(xj_at)];

// ---- KEYS: every panel fits only in its own place, and one sees it before the parts touch.
// 1. TABS (the outline). Each panel has one tab on either side, right through its thickness, that fills a window in the wall's skin and stands on the wall's edge:
//      top     at the front corner        bottom     near the back        back     near the top
//    Held against any other edge of a wall a tab stands on the skin, 7.5 mm before the hooks are home.
// 2. The ORDER of the hooks. Top: the wall's pair in front. Bottom: the panel's pair in front. Back: 26 mm apart instead of 13.8, the panel's pair above.
//    So the hooks of a wrong edge miss their holes by 10 mm and more. (With the same order everywhere a wall also fitted upside down on the other side.)
// 3. One more BLOCK under the topmost pair of the back (its hole is in the back only), so that a wall doesn't go on one place too low. With a single place there is no such pose.
kc_w = 10; kc_e = 1.5;                  // a tab's width, and the skin left between the bottom's one and the corner
kc_g = 0.25;                            // room beside a tab, each side
kc_b = 4.0; kc_v = 1.2;                 // this block's width; solid between its hole and the pair's pocket
// the tabs along a wall's edge: [from, to]
function kc_tabs(e) = !kc_on ? [] : e > 0 ? [] : e < 0 ? [[back_y0 - kc_e - kc_w, back_y0 - kc_e]] : jc ? let (a = jp_c(xj_nz - 1, xj_nz) + jr_r() + 2.6) [[a, min(a + 8, cab_z1 - 1.4)]] : let (q = xj_wk[len(xj_wk) - 1]) let (k = kc_keys(0)) [[q[1] + xj_op + 0.6, (len(k) > 0 ? k[0][0] - xa_bG : q[0] - xj_ob) - 0.6]];      // (top: xw_y0)
function kc_keys(e) = !kc_on || e != 0 || xj_nz < 2 ? [] : let (q = xj_wk[len(xj_wk) - 1], b = q[0] - xj_ob - kc_v - xa_bG) [[b - kc_b, b, q[2][1]]];      // [from, to, height]
// 4. FINGERS, right through both thicknesses, at both ends of the edges between back and top or bottom, instead of the 45 degree line there:
//      top      ONE wide one of the back's between TWO narrow ones of the top's       bottom    ONE wide one of the bottom's, the corner itself, then one of the back's
//    (The top's is wide so that it can't slip through a side pocket's gap in a wall's skin.)
//    Held against an edge of a wall they stand on its skin.
kc_f = [-11.8, -3.2]; kc_fb = -3.2;      // the back's finger in the top; where its finger in the bottom starts (clear of the rear feet)
function kc_fe(top) = let (q = top ? xj_kt : xj_kb) min(3.2, min(concat(q[0], q[1])) - xj_ob - 0.8);            // the fingers' end towards the middle
// at the left end, [from, to]. mine: those of the top or bottom; not mine: the back's. (3 units wide the hooks leave no room for it at the bottom's end: there it stands beside the middle)
function kc_bb() = kc_fe(false) - kc_fb > 2.4 ? [kc_fb, kc_fe(false)] : [xj_c - 18, xj_c - 13];
function kc_fl(top, mine) = let (a = cab_x0 - 2) top ? (mine ? [[a, kc_f[0] - kc_g], [kc_f[1] + kc_g, kc_fe(true)]] : [kc_f]) : mine ? [[a, kc_fb - kc_g]] : [kc_bb()];
function kc_fw(top, mine) = let (a = cab_x0 - 2, f = top ? kc_f : kc_bb()) mine ? (top ? [[a, f[0]], [f[1], kc_fe(true) + kc_g]] : [[a, kc_fb]]) : [[f[0] - kc_g, f[1] + kc_g]];       // ... and the room for them in the other panel
function kc_two(L) = concat(L, [for (i = [len(L) - 1 : -1 : 0]) [2 * xj_c - L[i][1], 2 * xj_c - L[i][0]]]);
module kc_block(k) let (a = k[0], b = k[1], h = k[2], c = xj_ch) intersection() { xe_along(a, b) children(); translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(40) polygon([[a, -1], [a, h - c], [a + c, h], [b - c, h], [b, h - c], [b, -1]]); }
module kc_pocket(k, f) let (a = k[0] - xa_bG, b = k[1] + xa_bG, c = xj_ch) { xe_along(a, b) children(); translate([0, f, 0]) rotate([-90, 0, 0]) linear_extrude(9) polygon([[a - c, 0.01], [b + c, 0.01], [b, -c], [a, -c]]); }
// [from, to] without the tabs
function kc_rest(a, b, L, i = 0) = i >= len(L) ? [[a, b]] : concat([[a, L[i][0]]], kc_rest(L[i][1], b, L, i + 1));

// ---- the mitred edge
// Section in (v, w) of panel A: w = 0 its inner face, v = 0 the neighbour B's inner face, Tb = B's thickness, Ta = A's.
// The outside shows one 45 degree line, exactly at the corner. Inside, B's outer skin (from v = xe_sk) rises past A's end and
// A bears flat on the rest of B's end; where A's own clip needs B behind it, and on edges between two panels that both print
// inside down (sk = 0), the 45 degree line runs right through.
xe_G = joint_style == "solid" ? max(0.08, 0.1 - joint_fit) : 0.08 - jfs;
xe_g = 0.08;            // each side of the 45 degree seam, along v
module xe_line_b(Ta, Tb, sk, g) let (o = Tb - Ta, k = 6, E = joint_style == "solid" ? 0.25 : 0.1)                // B's region (grown by g on A)
    polygon([[max(sk, o) - (sk > o ? E : 0) - (sk > o ? 0 : g + k), sk > o ? -k : -k], if (sk > o) [sk - E, sk - E - o + g], [Tb + k, Ta + k + g], [Tb + 40, Ta + k + g], [Tb + 40, -k]]);
module xe_line_a(Ta, Tb, sk, g) let (o = Tb - Ta, k = 6)                // A's region (grown by g on B)
    polygon([[-40, 0], [sk > o ? sk : o + g, 0], if (sk > o) [sk, sk - o - g], [Tb + k, Ta + k - g], [Tb + k, 40], [-40, 40]]);
module xe_along(u0, u1) translate([u0, 0, 0]) rotate([90, 0, 90]) linear_extrude(u1 - u0) children();
module xe_wall(x, z, dz) place([x, 0, z], Y, x < face_cx ? neg(X) : X, [0, 0, dz]) children();      // u = y; v into the wall; w up / down

// ---- building blocks. Frame of an edge: u along it, v into the wall or neighbour, w across the panel, outward
module xe_swap() multmatrix([[1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0], [0, 0, 0, 1]]) children();       // the same edge seen by the other panel
module xe_at(u) translate([u, 0, 0]) children();
xw_z0 = wt - floor((wt - 0.05) / 0.2) * 0.2;            // a block's inner face stands on a whole layer of the wall: 0.15 from the wall's inner face
xw_pf = xw_z0 - xe_G;                   // the pocket's
// a wall's block, (v, w); e: its pocket in the panel. It follows the 45 degree seam outside
module xw_block_2d(bh, e = false) let (o = wt - panel_t, m = xw_sk + 0.3, p = bh + xa_bt) if (e) polygon([[xw_pf, -1], [xw_pf, p], [p + o + 0.1, p], [m, m - o - 0.1], [m, -1]]);
    else polygon([[xw_z0, -0.5], [xw_z0, bh], [min(m - 0.85, bh + o + xe_G), bh], [m + xe_G, m - o], [m, -0.5]]);
// a block between back and top or bottom; there both print inside down, so it starts on the bed
module xb_block_2d(bh, e = false) let (p = bh + xa_bt) if (e) polygon([[-xe_G, -1], [-xe_G, p], [7.4, p], [7.4, -1]]); else polygon([[0, -0.5], [0, bh], [bh + 0.12, bh], [6.3, 6.15], [6.3, -0.5]]);
xj_ch = 0.4;                            // the blocks' upper corners, and the mouth of their pockets
module xe_block(bh) intersection() { xe_along(-xa_bw, xa_bw) children(); translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(40) polygon([[-xa_bw, -1], [-xa_bw, bh - xj_ch], [xj_ch - xa_bw, bh], [xa_bw - xj_ch, bh], [xa_bw, bh - xj_ch], [xa_bw, -1]]); }
module xe_pocket(f) { xe_along(-xa_bw - xa_bG, xa_bw + xa_bG) children(); for (s = [1, -1]) scale([s, 1, 1]) translate([0, f, 0]) rotate([-90, 0, 0]) linear_extrude(9) polygon([[xa_bw, 0.01], [xa_bw + xa_bG + xj_ch, 0.01], [xa_bw + xa_bG, -xj_ch], [xa_bw, -xj_ch]]); }

// ---- walls (left; the right one is its mirror image)
module xw_blank() let (cr = pe_r * 0.586, cv = pb_r * 0.586, x1 = cab_x0 + wt, z0 = cab_z0 - panel_t, z1 = cab_z1 + panel_t, y1 = back_y0 + panel_t)
    difference() {
        translate([cab_x0, 0, z0]) cube([wt, y1, z1 - z0]);
        // everything the panels own, xe_G clear of the 45 degree faces
        xe_wall(x1, cab_z1, 1) { xe_along(-1, y1 + 1) xe_line_a(panel_t, wt, xw_sk, xe_G); if (xw_y0 > 0) translate([-1, -20, 0]) cube([xw_y0 + 1 + xw_fg, 60, 40]); }
        xe_wall(x1, cab_z0, -1) xe_along(-1, y1 + 1) xe_line_a(panel_t, wt, xw_sk, xe_G);
        // (the corners behind belong to top and bottom: up there the back is cut away, and so the wall stays whole)
        place([x1, back_y0, 0], Z, neg(X), Y) xe_along(kc_on ? cab_z0 - xe_G : z0 - 1, kc_on ? cab_z1 + xe_G : z1 + 1) translate([0, jc ? -0.02 : -fiT]) xe_line_a(panel_t, wt, xw_sk, xe_G);
        // the windows for the tabs
        for (k = kc_tabs(-1)) xe_wall(x1, cab_z0, -1) translate([k[0] - kc_g, -20, 0]) cube([k[1] - k[0] + 2 * kc_g, 60, 40]);
        for (k = kc_tabs(0)) place([x1, back_y0, 0], Z, neg(X), Y) translate([k[0] - kc_g, -20, jc ? -0.02 : -fiT]) cube([k[1] - k[0] + 2 * kc_g, 60, 40]);
        // outer edges: 45 degrees, tangent to the panels' rounds (this face prints on the bed)
        for (e = [[z0, 1], [z1, -1]]) translate([0, -1, e[0]]) rotate([-90, 0, 0]) linear_extrude(y1 + 2) scale([1, -e[1]]) polygon([[cab_x0 - 1, -1], [cab_x0 + cr + 1, -1], [cab_x0 - 1, cr + 1]]);
        if (cv > 0) translate([0, 0, z0 - 1]) linear_extrude(z1 - z0 + 2) polygon([[cab_x0 - 1, y1 + 1], [cab_x0 + cv + 1, y1 + 1], [cab_x0 - 1, y1 - cv - 1]]);
    }
// the places of a wall's edges, in the edge's frame: $e = 1 top, -1 bottom, 0 back
module xw_edges(left = true) let (x = left ? cab_x0 + wt : cab_x1 - wt, V = left ? neg(X) : X) {
    let ($e = 1) place([x, 0, cab_z1], Y, V, Z) children(); let ($e = -1) place([x, 0, cab_z0], Y, V, neg(Z)) children(); let ($e = 0) place([x, back_y0, 0], Z, V, Y) children(); }
function xj_of(e) = e > 0 ? xj_wt : e < 0 ? xj_wb : xj_wk;
module xw_own() for (q = xj_of($e)) translate([q[1], 0, $e == 0 ? -fiT : 0]) xe_swap() let ($c = $e == 0 ? xc_wk : xc_w) children();        // the wall's own pairs
module xw_theirs() for (q = xj_of($e)) xe_at(q[0]) let ($c = xc_p(q[2][0]), $bh = q[2][1]) children();                                    // the other panels' pairs
module xw_cut() {
    if (sd) sd_wall_cut();
    if (jc) js_wall_cut(); if ((!jc || js_lid) && !sd) xw_edges() if (!jc || $e > 0) { xw_own() xa_own_cut($c, hi = xw_sk); xw_theirs() xa_socket($c, hang = true, droop = xw_droop); }
    for (z = [cab_z0 - 40 + 0.01, cab_z1 - 0.01]) translate([-500, -5, z]) cube([1000, 5 + xw_fg, 40]);
}
module xw_tines() if (sd) sd_wall_add(); else { if (jc) js_wall_add(); if (!jc || js_lid) xw_edges() if (!jc || $e > 0) { xw_own() xa_tines($c, bed = 2, ph = xw_sk + 0.01); if ($xt < 2) xw_theirs() difference() { xe_block($bh) xw_block_2d($bh); xa_socket($c, hang = true, droop = xw_droop); }
    if ($xt < 2) for (k = kc_keys($e)) kc_block(k) xw_block_2d(k[2]); } }
// side-by-side key pockets reach over the seam into the walls' skin: the same pocket in both (and 0.1 further in: the pry notch would
// leave a film at the skin's end)
module xw_shared_cut(right) for (t = [true, false], d = [0, 0.1]) translate([right ? -d : d, 0, 0]) side_by_side_panel_cut(t);

// ---- the other panels at the walls: e as above
module xp_walls(e) for (l = [true, false]) xw_edges(l) if ($e == e) children();
module xp_wall_cut(e, y0, y1) xp_walls(e) {
    for (r = kc_rest(y0, y1, kc_tabs(e))) xe_along(r[0], r[1]) { xe_line_b(panel_t, wt, xw_sk, xe_G); translate([xw_sk - xw_end, -6]) square([1, 6 + xw_sk - (wt - panel_t) - xw_end + xe_G]); }
    if (sd) sd_panel_cut($e); else if (js_new($e)) js_panel_cut($e); else { xw_theirs() { xa_own_cut($c, hi = $c[5] + 0.4, v1 = $c[2]); xe_pocket(xw_pf) xw_block_2d($bh, true); }
    xw_own() xa_socket($c); }
    if (!js_new(e) && !sd) for (k = kc_keys(e)) kc_pocket(k, xw_pf) xw_block_2d(k[2], true);
}
module xp_wall_add(e) if (sd) {} else if (js_new(e)) js_panel_add(e); else xp_walls(e) let (Q = xj_of(e), n = len(Q)) for (i = [0 : 1 : n - 1]) xe_at(Q[i][0]) let ($c = xc_p(Q[i][2][0])) {
    if ($xt < 2 && (!mj || i == 0 || i == n - 1)) xa_rib_set(xw_pf, Q[i][2][1], i == 0 || i == n - 1 ? (mj ? [xa_at[1]] : xa_at) : []);      // (mixed: ribs at the ends of an edge only, half as many)
    xa_tines($c, ph = $c[5] + 0.41); }

// ---- back with top and bottom. In each panel's own frame: mine = its own pairs, theirs = the neighbour's, for which it carries the blocks
xb_bh = pe_r > 1 ? 5.35 : xj_hi[1];     // the blocks' height; lower where the outside edge is cut off by safe_edges: 1.2 mm of cover stay at the corner
module xq_cut(mine, theirs, top, back) {
    if (!kc_on) xe_along(cab_x0 - 1, cab_x1 + 1) xe_line_b(panel_t, panel_t, 0, xe_G);
    else { for (r = kc_rest(cab_x0 - 1, cab_x1 + 1, kc_two(kc_fl(top, !back)))) if (r[1] > r[0]) xe_along(r[0], r[1]) xe_line_b(panel_t, panel_t, 0, xe_G);
        for (r = kc_two(kc_fw(top, back))) xe_along(r[0], r[1]) translate([-xe_G, -1]) square(40); }
    if (!sd) for (x = mine) xe_at(x) { xa_own_cut(xc_b, hi = xc_b[5] + 0.4, v1 = xc_b[2]); xe_pocket(-xe_G) xb_block_2d(xb_bh, true); }
    if (!sd) for (x = theirs) xe_at(x) xe_swap() xa_socket(xc_b); }
// The post between these hooks: under its head it is only 0.31 thick, less than a printed line, so the head would come off the bed as a loose piece. Above the hooks nothing moves:
// there it runs on up to the pocket's roof and is one with the panel. (The neighbour's block is open there: its socket goes right through.)
module xb_post() { translate([0, 0, xc_b[5] + 0.4]) linear_extrude(xb_bh + xa_bt + 0.1 - xc_b[5] - 0.4) { xa_post_2d(xc_b); translate([-0.8, -0.9]) square([1.6, 1.4]); } }
module xq_add(mine, theirs) if (!sd) { for (x = mine) xe_at(x) { if ($xt < 2 && (!mj || x == min(mine) || x == max(mine))) xa_rib_set(-xe_G, xb_bh, x == min(mine) || x == max(mine) ? (mj ? [xa_a45[1]] : xa_a45) : []); xa_tines(xc_b, ph = xc_b[5] + 0.41); if ($xt != 2) xb_post(); }
    if ($xt < 2) for (x = theirs) xe_at(x) xe_swap() difference() { xe_block(xb_bh) xb_block_2d(xb_bh); xa_socket(xc_b); } }
module xp_rear(top) place([0, back_y0, top ? cab_z1 : cab_z0], X, Y, [0, 0, top ? 1 : -1]) children();       // the edge seen from top or bottom
module xb_edge(top) place([0, back_y0, top ? cab_z1 : cab_z0], X, [0, 0, top ? 1 : -1], Y) children();       // ... and from the back

// ---- top and bottom panel: what they give up along their edges, and their hooks, blocks and ribs
module xp_cut(top) { if (sd) sd_finger_room(top); xp_wall_cut(top ? 1 : -1, top ? xw_y0 : xw_yb, back_y0 + panel_t + 1); if (js_new(top ? 1 : -1)) xp_rear(top) jl_top_cut(top); else let (q = top ? xj_kt : xj_kb) xp_rear(top) xq_cut(q[1], q[0], top, false); }
module xp_tines(top) { if (sd) sd_wall_behind(top); xp_wall_add(top ? 1 : -1); if (js_new(top ? 1 : -1)) xp_rear(top) jl_top_add(top); else let (q = top ? xj_kt : xj_kb) xp_rear(top) xq_add(q[1], q[0]); }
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
    // rounded top and bottom outer edges, as the panels' (they meet at the 45 degree line)
    intersection() {
        translate([0, 0, z0]) linear_extrude(H) xb_plan_2d();
        translate([panel_x0 - 1, 0, 0]) rotate([90, 0, 90]) linear_extrude(cabinet_width + 2) translate([back_y0, z0]) round_corners_2d([panel_t, H], i, [false, true, true, false], 0);
    }
}
module xb_plan_2d() translate([panel_x0, back_y0]) difference() {
    square([cabinet_width, panel_t]);
    if (pb_r > 0) for (m = [0, 1]) translate([m * cabinet_width, panel_t]) mirror([m, 0]) difference() { translate([-1, -pb_r]) square([pb_r + 1, pb_r + 1]); translate([pb_r, -pb_r]) circle(r = pb_r); translate([pb_r - 0.01, -pb_r - 1]) square(1); }
}
module xb_cut() { if (sd) sd_wall_room(); xp_wall_cut(0, cab_z0 - panel_t - 1, cab_z1 + panel_t + 1); for (t = [true, false], q = [t ? xj_kt : xj_kb]) if (js_new(t ? 1 : -1)) xb_edge(t) jl_back_cut(t); else xb_edge(t) xq_cut(q[0], q[1], t, true); if (kc_on && !(jc && !js_lid)) kc_feet(); }
// the back's fingers end in the outside of top and bottom: where a foot or its hole reaches over them, they make room as those do
module kc_feet() for (t = jc ? [true] : [true, false]) intersection() { xb_edge(t) for (k = kc_two(kc_fl(t, false))) translate([k[0] - 0.1, 0.5, -1]) cube([k[1] - k[0] + 0.2, 20, 20]);
    // (above: without the hole's lip, which would start in the air here, and with a 45 degree slope behind it; below: 0.2 clear of the feet)
    if (t) for (d = [0 : 0.2 : 2.4]) translate([0, d, d]) feet_top_cut(); else for (d = [-0.2, 0, 0.2]) translate([d, 0.2, 0]) feet_bottom_cut(); }
module xb_tines() { if (sd) sd_fingers(); xp_wall_add(0); for (t = [true, false], q = [t ? xj_kt : xj_kb]) if (js_new(t ? 1 : -1)) xb_edge(t) jl_back_add(t); else xb_edge(t) xq_add(q[0], q[1]); }

// ---- marks: bars between the places, the same number on both faces of an edge; hidden once joined.
jm_wy = jm_u1(grid_depth);
jm_wz = xj_nz > 1 ? [for (k = [1 : xj_nz - 1]) xj_mz + (k - xj_nz / 2) * gu] : [cab_z1 - (xj_H - xj_len) / 4];
// (along the back: half way between two neighbours, wherever their slots leave 6 mm)
function jm_mid(L, a, b) = [for (x = L) let (R = [for (y = L) if (y > x + 1) y]) if (x > a && x < b && len(R) > 0) let (y = min(R)) if (y <= b && y - x > 21.5) (x + y) / 2];
function jm_wm(q) = grid_width == 1 ? xj_mir([xj_c + 24.9]) : let (L = concat(q[0], q[1])) concat(xj_mir(jm_mid(L, -99, xj_c + 0.1)), grid_width % 2 == 0 ? [xj_c] : []);
jm_wall_top    = [for (w = walls, y = jm_wy) [[w[0] + w[1][0] * (wt - 2.9), y, cab_z1], Y, X, Z]];
jm_wall_bottom = [for (w = walls, y = jm_wy) [[w[0] + w[1][0] * (wt - 2.9), y, cab_z0], Y, X, neg(Z)]];
jm_wall_back   = [for (w = walls, z = jm_wz) [[w[0] + w[1][0] * (wt - 2.9), back_y0, z], Z, X, Y]];
jm_back_top    = [for (x = jm_wm(xj_kt)) [[x, back_y0 + 3.2, cab_z1 + 3.2], X, [0, 1, 1] / sqrt(2), [0, -1, 1] / sqrt(2)]];
jm_back_bottom = [for (x = jm_wm(xj_kb)) [[x, back_y0 + 3.2, cab_z0 - 3.2], X, [0, 1, -1] / sqrt(2), [0, -1, -1] / sqrt(2)]];
module jm_cabinet(name) {
    if (name == "cabinet_side_left" || name == "cabinet_side_right") let (l = name == "cabinet_side_left") for (g = [[jm_wall_back, 1], [jm_wall_bottom, 2], [jm_wall_top, 3]], q = g[0]) { if ((q[0][0] < face_cx) == l) jm_at(q, g[1], true, [-jm_upright - (g[1] == 1 ? fiT : 0), 1]); }
    else if (name == "cabinet_top") { for (q = jm_wall_top) jm_at(q, 3, true, jm_i); for (q = jm_back_top) jm_at(q, 3, true, [-1, jm_upright]); }
    else if (name == "cabinet_bottom") { for (q = jm_wall_bottom) jm_at(q, 2, true, jm_i); for (q = jm_back_bottom) jm_at(q, 2, true, [-1, jm_upright]); }
    else if (name == "cabinet_back") { for (q = jm_wall_back) jm_at(q, 1, true, jm_i); for (q = jm_back_top) jm_at(q, 3, true, [-jm_upright, 1]); for (q = jm_back_bottom) jm_at(q, 2, true, [-jm_upright, 1]); }
}
// The slider rails in the wall's grooves, with the drawer lock: its slot closes behind them with a 45 degree roof. In front of the roof's ridge a rail would start in the air,
// so there it begins at the ridge (0.8 further back; without the lock it keeps the test-printed shape).
module xw_rail() if (!(sk && lk_on())) children(); else difference() { children(); translate([cab_x0, -1, cab_z0]) cube([wt + 1, (lk_y0 + lk_y1) / 2 + 0.05 + 1, cab_z1 - cab_z0]); }
