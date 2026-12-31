// joint_style = "ordered": the panels slide into each other in a fixed order. EXPERIMENTAL, not printed yet. Included by gridfinidrawer.scad.
//
// One joint for every edge: a RAIL along one panel's edge in a GROOVE of the other. The rail is flat on the side it is printed on and has a 45 degree flank on
// the other (where the groove prints open side up) or a plain step, so neither part needs supports, and everything that bends does so in the plane of its layers.
//   cabinet   BACK lies flat on the table, LEFT and RIGHT slide along its ends until they are tight; BOTTOM and TOP slide in between them from the front and click.
//             (PARKED: it does not work with the drawer lock, and its pads press for good. PLA loses its spring, so that is not wanted any more)
//   drawer    a side lies on the table, BOTTOM slides into it and is pushed down to seat, the other side the same; BACK and FRONT hang over the sides' ends and click.
//             Nothing in it stays bent: see the second half of this file.
//
// Frame of a rail: s the way it is pushed (its front end is the largest s), r out of its panel's edge into the groove, t from the flat side.
// A profile: [neck, flank, reach, where the flank starts, run of the flank: 0 for a step]; the head is neck + flank thick.
function or_drw() = joint_style == "ordered";
// (covered drawers: the lip that carries the bottom is only 1 mm there, 2.4 mm in open ones)
function or_cab() = or_drw() && ordered_parts == "all";
assert(!or_cab() || !lk_on(), "sliding cabinet: the drawer lock's frame goes into the sides from above, but this top comes in from the front. Use ordered_parts = drawers");
or_T = [2.6, 1.7, 5.0, 1.4, 1.7];            // cabinet top ...
or_B = [3.6, 1.4, 3.9, 1.4, 1.4];            // ... bottom: thicker and shallower; back: the thinnest and deepest. So none goes into another one's groove
or_K = [2.2, 1.3, 5.9, 2.5, 1.3];            // back: its flank moves by or_kd at both ends (the wedges)
or_S = [2.8, 1.4, 4.0, 2.0, 0];            // the drawer sides' front ends: thick and shallow ...
or_R = [1.8, 1.2, 4.4, 2.4, 0];            // ... and rear ends: thin and deep (beside them the slide groove runs through the back: 4.5 mm are left)
function or_E(b) = b ? or_R : or_S;
or_F = [3.2, 1.4, 4.4, 2.0, 0];            // the drawer bottom's edges
or_ct = [0.1, 0.25];                    // play in t: at the flat side, at the other
function or_cr(p) = p[4] > 0 ? 0.46 : 0.3;                            // play in r between the solid flanks: goes together up to 0.15 mm too fat on every face; the pads take it up
or_cd = 0.55;                           // past the rail's end; more under a ceiling that is a bridge
or_cb = 0.8;
// wedges of the back
or_kd = 1.2; or_kw = 4;                 // rise, and how long per mm of it. The back stops wherever it is tight: 4 mm higher or lower if every face is 0.15 mm off
or_wx = 4.4;
or_kz = 4.8;                            // it is this much shorter than the walls at both ends
// pads: a finger lying in the groove; its flank stands out by or_pp(p) and pulls the seam shut
// (their size: bent by 0.75 more than nothing they stretch 1.5 %)
function or_pl(p) = p[4] > 0 ? 16 : 14; function or_pt(p) = p[4] > 0 ? 2.4 : 2.1; function or_pp(p) = p[4] > 0 ? 0.5 : 0.45;
function or_pq(p) = or_pp(p) + or_cr(p) - (p[4] > 0 ? or_ct[1] : 0); function or_pg(p) = p[3] - or_pq(p);      // (nothing of its head hangs over its neck)
// latches: a finger at the rail's rear end with a tooth
or_ul = 16; or_ut = 1.8; or_uh = 1.7;       // (on the drawer's low ends)
or_ll = 20; or_lt = 2.2; or_lh = 1.5; or_lw = 2.4; or_tan = tan(12);

or_springs = true;                      // false: without pads and latches' fingers (for checks)
module or_slice(s, P) translate([s, 0, 0]) rotate([90, 0, 90]) translate([0, 0, -0.005]) linear_extrude(0.01) polygon(P);       // P: [r, t]
module or_run(a, b) translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) children();
function or_head(p, d = 0) = let (N = p[0], H = p[0] + p[1], f = p[3] + d) [[f, N - 0.01], [f + p[4], H], [20, H], [20, N - 0.01]];        // (cut off at the reach by or_rail_solid)
// the hollow for a head: e deeper than the rail
function or_hol(p, e, d = 0) = let (N = p[0] + or_ct[1], f = p[3] - or_cr(p) + (p[4] > 0 ? or_ct[1] : 0) + d, R = p[2] + e) [[f, N - 0.01], [f + p[4], N + p[1]], [R, N + p[1]], [R, N - 0.01]];
// D: [[s, shift of the flank], ...]. The front end is a blunt nose: it finds the groove's mouth
or_nl = 8; or_nd = 1.4; or_ne = 5;                // over this length the flank falls back by this much; the groove's mouth likewise, by or_md
or_ml = 6; or_md = 0.9;
module or_rail_solid(p, D0, nd = or_nd, or_nl = or_nl) { n0 = len(D0) - 1; b = D0[n0][0]; D = concat([for (i = [0 : n0 - 1]) D0[i]], [[b - or_nl, D0[n0][1]], [b, D0[n0][1] + nd]]); n = len(D) - 1; a = D[0][0]; H = p[0] + p[1];
    difference() {
        union() { or_run(a, b) polygon([[-0.6, 0], [p[2] - 0.5, 0], [p[2], 0.5], [p[2], p[0]], [-0.6, p[0]]]);
            intersection() { or_run(a - 1, b + 1) polygon([[0, 0], [p[2], 0], [p[2], H - 0.4], [p[2] - 0.4, H], [0, H]]);
                for (i = [0 : n - 1]) hull() { or_slice(D[i][0], or_head(p, D[i][1])); or_slice(D[i + 1][0], or_head(p, D[i + 1][1])); } } }
        translate([0, 0, -1]) linear_extrude(30) polygon([[b - 4, p[2] + 0.01], [b + 1, p[2] - 4.6], [b + 1, p[2] + 1], [b - 4, p[2] + 1]]);
        translate([b, 0, H - 2]) rotate([0, 45, 0]) translate([-9, -2, 0]) cube([18, 20, 9]);
    } }
// the groove, open at its first s, closed at its last
module or_groove(p, D0, m, e = or_cd, md = or_md, ml = or_ml) { D = concat([[D0[0][0], D0[0][1] - md], [m, D0[0][1] - md], [m + ml, D0[0][1]]], [for (i = [1 : len(D0) - 1]) D0[i]]); n = len(D) - 1; R = p[2] + e;       // m: where its mouth is
    or_run(D[0][0] - 0.01, D[n][0]) polygon([[-1, -or_ct[0]], [R, -or_ct[0]], [R, p[0] + or_ct[1]], [-1, p[0] + or_ct[1]]]);
    for (i = [0 : n - 1]) hull() { or_slice(D[i][0], or_hol(p, e, D[i][1])); or_slice(D[i + 1][0], or_hol(p, e, D[i + 1][1])); } }
// its mouth: over m the lip falls back, so that the nose may arrive too high by up
module or_mouth(p, a, m, up, e = or_cd) hull() { or_slice(a - 0.01, [[-1, -or_ct[0]], [p[2] + e, -or_ct[0]], [p[2] + e, p[0] + p[1] + or_ct[1]], [-1, p[0] + p[1] + up]]);
    or_slice(a + m, [[-1, -or_ct[0]], [p[2] + e, -or_ct[0]], [p[2] + e, p[0] + or_ct[1]], [-1, p[0] + or_ct[1]]]); }

// ---- a pad from s0 (free end) to s0 + or_pl(p) (root, toward the rail's front end)
module or_pad_cut(p, s0) translate([s0 - 0.8, p[4] > 0 ? -or_sb : 0, -1]) cube([or_pl(p) + 0.8, 20, 30]);
module or_pad(p, s0) if (or_springs) { f = p[3]; N = p[0]; H = N + p[1]; L = or_pl(p); B = or_pg(p) + or_pt(p); pp = or_pq(p);
    intersection() {
        union() {
            linear_extrude(N) polygon([[s0, 0], [s0 + L + 0.5, 0], [s0 + L + 0.5, p[2] - 0.5], [s0 + L, min(B + 1.2, p[2] - 0.5)], [s0 + L - 1.2, B], [s0, B]]);
            // the head: its flank stands out by or_pp(p) at the free end and falls back toward the root
            for (q = [[s0, s0 + 4, pp, pp], [s0 + 4, s0 + L + 0.5, pp, 0]]) hull() for (k = [0, 1]) or_slice(q[k], [[f - q[2 + k], N - 0.01], [f + p[4] - q[2 + k], H], [B, H], [B, N - 0.01]]);
        }
        translate([0, 0, -1]) linear_extrude(30) polygon([[s0, or_pg(p)], [s0 + L - or_pg(p), or_pg(p)], [s0 + L, 0], [s0 + L + 0.5, 0], [s0 + L + 0.5, 20], [s0, 20]]);
    } }
// ---- a latch: free end at s0, root at s0 + or_ll
module or_latch_cut(p, s0, L = or_ll) translate([s0 - 0.8, p[4] > 0 ? -or_sb : 0, -1]) cube([L + 0.8, 20, 30]);
// h: its tooth's height; w: how wide the tooth's end is; k: how long the ramp behind it; o: how far it stands from the free end
module or_latch(p, s0, h = or_lh, w = or_lw - 0.9, k = 3.3, L = or_ll, lt = or_lt, o = 1.2) if (or_springs) { R = p[2]; r0 = R - lt; H = p[0] + p[1]; a = s0 + o;
    intersection() { linear_extrude(H) polygon([[s0, r0], [s0, R - 0.1], [a, R - 0.1], [a - h * or_tan, R + h], [a + w, R + h], [a + w + k, R - 0.1], [s0 + L + 0.5, R - 0.1], [s0 + L + 0.5, 0], [s0 + L, 0], [s0 + L, r0 - 1.2], [s0 + L - 1.2, r0]]);
        or_run(s0 - 1, s0 + L + 1) polygon([[-1, 0], [-1, p[0]], [p[3], p[0]], [p[3] + p[4], H], [R + 3, H], [R + 3, 0]]); } }
// the same the other way up: root at s0, free end at s0 + L
module or_latch_up(p, s0) if (or_springs) { L = or_ul; R = p[2]; r0 = R - or_ut; H = p[0] + p[1]; h = or_uh; a = s0 + L - 4.6;
    intersection() { linear_extrude(H) polygon([[s0 - 0.5, 0], [s0 - 0.5, R - 0.1], [a, R - 0.1], [a - h * or_tan, R + h], [a + 1.2, R + h], [a + 3.4, R - 0.4], [s0 + L, R - 0.8], [s0 + L, r0], [s0 + 1.2, r0], [s0, r0 - 1.2], [s0, 0]]);
        or_run(s0 - 1, s0 + L + 1) polygon([[-1, 0], [-1, p[0]], [p[3], p[0]], [p[3], H], [R + 3, H], [R + 3, 0]]); } }
module or_notch_up(p, s0, e) let (a = s0 + or_ul - 4.6 - 0.25, R = p[2]) translate([0, 0, -or_ct[0]])
    linear_extrude(p[0] + p[1] + or_ct[1] + or_ct[0]) polygon([[a, R - 0.1], [a - (or_uh + e) * or_tan, R + or_uh + e], [a + 1.9, R + or_uh + e], [a + 4.4, R - 0.1]]);
// its tail: from the free end back into its own panel by v, for a fingernail
module or_tail(p, s0, v, w = 1.8) if (or_springs) translate([s0, -v, 0]) cube([w, p[2] - or_lt + v + 0.3, p[0]]);
module or_tail_room(p, s0, v, w = 1.8, g = 2.4) translate([s0 - 0.6, -v - g, -1]) cube([w + 1.2, v + g + 0.01, 1 + p[0] + 0.8]);
// the hole for the tooth
module or_notch(p, s0, e = or_cd, or_lh = or_lh, o = 1.2) let (a = s0 + o - 0.25, R = p[2], b = s0 + o + or_lw - 0.4) translate([0, 0, -or_ct[0]])
    linear_extrude(p[0] + p[1] + or_ct[1] + or_ct[0]) polygon([[a, R - 0.1], [a - (or_lh + e) * or_tan, R + or_lh + e], [b, R + or_lh + e], [b + 2.6, R - 0.1]]);
// the back stops where it is tight, so its tooth finds one of a row of holes
or_rh = 0.9; or_rp = 2.6; or_rn = 4;
module or_rack(p, s0) for (i = [0 : or_rn - 1]) let (a = s0 + 1.2 + i * or_rp, R = p[2] + or_cd) translate([0, 0, -or_ct[0]])
    linear_extrude(p[0] + p[1] + or_ct[1] + or_ct[0]) polygon([[a, R - 0.1], [a - or_rh * or_tan, R + or_rh - 0.1], [a + 1.2, R + or_rh - 0.1], [a + 1.8, R - 0.1]]);
// n places for pads between a and b, at least u apart
function or_pads(p, a, b, u) = let (n = max(1, floor((b - a) / u)), q = (b - a) / n) [for (k = [0 : n - 1]) a + (k + 0.5) * q - or_pl(p) / 2];

// ---------------------------------------------------------------- cabinet
or_xi = cab_x0 + wt;                    // the walls' inner face
or_z0 = cab_z0 - panel_t; or_z1 = cab_z1 + panel_t;
or_sb = 0.1;                            // the panels' shoulders to the wall
module or_lr() { children(); translate([cab_x0 + cab_x1, 0, 0]) mirror(X) children(); }
module or_at_T() place([or_xi, 0, cab_z1], Y, neg(X), Z) children();
module or_at_B() place([or_xi, 0, cab_z0], Y, neg(X), neg(Z)) children();
module or_at_K() place([or_xi, back_y0, 0], Z, neg(X), Y) children();
// top and bottom: along y
or_yl = back_y0 - 0.6; or_lat = 4;      // the rail's end; the latch's free end, from the front edge
// (at most four pads a side, or it gets hard to push)
or_py = or_pads(or_T, or_lat + or_ll + 1.5, or_yl - 5, max(42, or_yl / 4.3));
module or_tb(p) { difference() { or_rail_solid(p, [[0.3, 0], [or_yl, 0]]); or_latch_cut(p, or_lat); for (s = or_py) or_pad_cut(p, s); }
    or_latch(p, or_lat); or_tail(p, or_lat, 3.2); for (s = or_py) or_pad(p, s); }
module or_tb_groove(p) { or_groove(p, [[-1, 0], [or_yl + 0.4, 0]], 0); or_notch(p, or_lat); or_mouth(p, 0, 5, 0.8); }
// back: along z
or_ka = or_z0 + or_kz; or_kb = or_z1 - or_kz;                    // the back's own ends, as drawn
or_kr = [or_ka + 0.4, or_kb - 5.5];     // its rail: thick at its rear end, thin at its front end
or_kl = or_kr[0] + 7.5;                 // its latch
or_w = or_kd * or_kw; or_wb = or_kr[1] - 8;
or_kD = [[or_kr[0], -or_kd], [or_kr[0] + or_w, 0], [or_wb - or_w, 0], [or_wb, or_kd], [or_kr[1], or_kd]];
module or_k_rail() { difference() { or_rail_solid(or_K, or_kD, or_nl / or_kw + 0.3); or_latch_cut(or_K, or_kl); } or_latch(or_K, or_kl, or_rh + or_cd - 0.2, 0.9, 0.9); or_tail(or_K, or_kl, 3.2); }
// the wall's groove: at the wedges its flank lies on the rail's (as drawn), and runs on by or_wx either way; between them it stands off by or_cr
module or_k_groove() { a = or_kr[0]; c = or_cr(or_K) - 0.1; x = or_wx; m = -or_kd - x / or_kw + c;
    or_groove(or_K, [[or_z0 - 1, m], [a - x, m], [a + or_w - c * or_kw, 0], [or_wb - or_w - c * or_kw, 0], [or_wb + x, or_kd + x / or_kw + c], [or_kr[1] + x + 0.4, or_kd + x / or_kw + c]], or_z0, md = 0, ml = 0.3);
    or_mouth(or_K, or_z0, 4, 0.8); or_rack(or_K, or_kl - 3.4); }

module or_wall() difference() {
    union() { or_wall_blank(); ok_wall_blank(); }
    or_at_T() or_tb_groove(or_T); or_at_B() or_tb_groove(or_B); or_at_K() or_k_groove();
}
module or_wall_blank() let (cr = pe_r * 0.586, cv = pb_r * 0.586, y1 = back_y0 + panel_t) difference() {
    translate([cab_x0, 0, or_z0]) cube([wt, y1, or_z1 - or_z0]);
    for (e = [[or_z0, 1], [or_z1, -1]]) translate([0, -1, e[0]]) rotate([-90, 0, 0]) linear_extrude(y1 + 2) scale([1, -e[1]]) polygon([[cab_x0 - 1, -1], [cab_x0 + cr + 1, -1], [cab_x0 - 1, cr + 1]]);
    if (cv > 0) translate([0, 0, or_z0 - 1]) linear_extrude(or_z1 - or_z0 + 2) polygon([[cab_x0 - 1, y1 + 1], [cab_x0 + cv + 1, y1 + 1], [cab_x0 - 1, y1 - cv - 1]]);
}
// what top and bottom give up: the walls' places, the back's, and the room for the latches' tails
module or_panel_cut(top) { z = (top ? cab_z1 : or_z0) - 1;
    or_lr() translate([cab_x0 - 5, -0.05, z]) cube([wt + 5 + or_sb, 500, panel_t + 2]);
    translate([cab_x0 - 5, back_y0 - 0.15, z]) cube([cabinet_width + 10, 500, panel_t + 2]);
    or_lr() if (top) or_at_T() or_tail_room(or_T, or_lat, 3.2); else or_at_B() or_tail_room(or_B, or_lat, 3.2); }
module or_panel_add(top) or_lr() if (top) or_at_T() or_tb(or_T); else or_at_B() or_tb(or_B);
module or_back_blank() { w = or_xi + or_sb;
    difference() { translate([w, back_y0, or_ka]) cube([cab_x0 + cab_x1 - 2 * w, panel_t, or_kb - or_ka]); or_lr() or_at_K() or_tail_room(or_K, or_kl, 3.2); }
    or_lr() or_at_K() or_k_rail(); }

// ================================================================ drawer. No spring presses once it is closed: solid tapers take up what a printer is off.
//
// THE TAPER. A lip of one panel goes into a slot of the other that gets narrower. The lip is as thick as its layers say, which is exact; only the slot is an outline and
// may be up to 0.3 mm too wide or too narrow. Then the lip seats that much deeper or higher, and there is no play either way. The lip has steps of one layer that follow the
// slot's slope, so it bears at its tip and at its foot. The slope is gentle enough to stay where it was pushed.
//   bottom -> sides     The bottom's edge hangs over an upright lip of the side, all along the drawer. Whatever lies in the drawer presses it tighter. It slides in from behind
//                       with ob_up to spare, and is then pushed down.
//   front, back -> sides  Hooks on the sides' ends, open at the top. A lip of the panel drops into each: push the panel on, then down. As far apart as they go.
//   latches             One finger on either side. It bends while the panel goes on and then rests free under a solid edge: it only stops the way up.
module or_dl() { children(); translate([gw, 0, 0]) mirror(X) children(); }
assert(!or_drw() || !covered_drawers, "sliding drawers: covered drawers have no room under the bottom's edge for this joint");
assert(!or_drw() || grid_extra_thickness >= 5, "sliding drawers: grid_extra_thickness has to be 5 or more");
or_smooth = false;                      // the lips' steps as one slope (for calculations)

// ---- bottom and sides. Frame: r out of the bottom's edge into the side, t up from the bottom's underside
ob_l = 2.4; ob_k = 1 / 4;               // the lip's thickness at its tip; the slope
ob_d = 3.0;                             // the lip stands this deep in the slot
ob_h = 4.6; ob_n = 2.5;                 // the slot's depth; what is over it
ob_R = 5.1; ob_up = 2.2; ob_dn = 1.1;   // how far the edge reaches out; room over it (to slide in) and under it (to seat deeper)
ob_g = 0.8;                             // room behind it, under a bridge
ob_y = [1.5, 9];                        // it ends this far from the drawer's rear and front
function ob_w(t) = ob_l + (ob_d - t) * ob_k - 0.08;      // the slot's width at the height t (a little less: there is more room to seat higher than deeper)
module or_at_F() place([0, 0, fl_z0], neg(Y), neg(X), Z) children();
module ob_sec(i = 0) let (w = ob_w(0), q = ob_w(ob_h)) polygon([[-0.6, ob_h], [q + i, ob_h], [w + i, 0.35], [w + i + 0.35, 0], [ob_R - 0.8 - i, 0], [ob_R - i, 0.8], [ob_R - i, ob_h + ob_n - 0.8 - i], [ob_R - i - 0.8, ob_h + ob_n - i], [-0.6, ob_h + ob_n - i]]);
// Its slot is shut for the last 2 mm at the rear, where the side's lip has ended: a side of the other edge, turned round, would come from there and stops at once
module ob_edge() { a = ob_y[0] - gd; b = -ob_y[1]; or_run(a, b - 8) ob_sec(); or_run(a, a + 2) polygon([[-0.6, 0], [ob_w(0) + 0.1, 0], [ob_w(0), ob_h + 0.1], [-0.6, ob_h + 0.1]]); hull() { or_run(b - 8.01, b - 8) translate([0, 0]) ob_top(0); or_run(b - 0.01, b) ob_top(0.7); }
    hull() { or_run(b - 8.01, b - 8) ob_leg(0); or_run(b - 0.01, b) ob_leg(0.5); } }
module ob_top(i) polygon([[-0.6, ob_h], [ob_R - i, ob_h], [ob_R - i, ob_h + ob_n - 0.8 - i], [ob_R - i - 0.8, ob_h + ob_n - i], [-0.6, ob_h + ob_n - i]]);
module ob_leg(i) let (w = ob_w(0), q = ob_w(ob_h)) polygon([[q + i, ob_h + 0.01], [w + i, 0.35], [w + i + 0.35, 0], [ob_R - 0.8 - i, 0], [ob_R - i, 0.8], [ob_R - i, ob_h + 0.01]]);
// the side's hollow: the lip's back in steps of a layer
module ob_hole(m = 0) let (n = 4, R = ob_R + ob_g, top = ob_h + ob_n + ob_up) polygon(concat([[-1, ob_d], [ob_l - 0.01, ob_d]],
    or_smooth ? [[ob_l + n * 0.2, ob_d - n * 0.2 / ob_k]] : [for (i = [1 : n], k = [0, 1]) [ob_l + 0.2 * (k == 0 ? i - 1 : i), ob_d - 0.2 / ob_k * i]], [[ob_l + 0.8, -0.6], [ob_l + 1.3, -ob_dn], [R - 1.2, -ob_dn], [R, 0.1 - m], [R, top - 1.2 + m], [R - 1.2, top + m], [-1, top + m]]));
module ob_groove() { b = -ob_y[1]; or_run(-gd - 1, b + 0.1) ob_hole(); or_run(-gd - 1, -gd + ob_y[0] + 2.4) polygon([[-1, -ob_dn], [ob_l + 2, -ob_dn], [ob_l + 2, ob_d + 1], [-1, ob_d + 1]]);
    // the lip starts thin and low, so the slot finds it
    hull() { or_run(-gd + ob_y[0] + 2.3, -gd + ob_y[0] + 2.31) polygon([[0.9, ob_d + 0.1], [0.9, -ob_dn], [ob_l + 1.7, -ob_dn], [ob_l + 1.7, ob_d + 0.1]]); or_run(-gd + 13, -gd + 13.01) polygon([[ob_l + 0.2, ob_d + 0.1], [ob_l + 1.1, 0], [ob_l + 1.7, -ob_dn], [ob_l + 1.7, ob_d + 0.1]]); }
    hull() { or_run(-gd + ob_y[0] + 2.3, -gd + ob_y[0] + 2.31) polygon([[-1, ob_d - 1.5], [4, ob_d - 1.5], [4, ob_d + 1], [-1, ob_d + 1]]); or_run(-gd + 12, -gd + 12.01) polygon([[-1, ob_d], [4, ob_d], [4, ob_d + 1], [-1, ob_d + 1]]); }
    // the mouth, at the rear: wider all round
    hull() { or_run(-gd - 0.02, -gd - 0.01) polygon([[-1, ob_d - 0.8], [1.2, ob_d - 0.8], [ob_l + 0.8, 0.6], [ob_l + 1.7, -ob_dn], [ob_R + 0.2, -ob_dn], [ob_R + ob_g, 0], [ob_R + ob_g, ob_h + ob_n + ob_up], [-1, ob_h + ob_n + ob_up + 0.6]]);
        or_run(-gd + 7, -gd + 7.01) polygon([[-1, ob_d + 0.01], [ob_l + 1.0, ob_d + 0.01], [ob_l + 1.7, -ob_dn], [ob_R + 0.2, -ob_dn], [ob_R + ob_g, 0], [ob_R + ob_g, ob_h + ob_n + 1], [-1, ob_h + ob_n + ob_up]]); } }

// ---- hooks on the sides' ends. Frame: s up, r out of the side's end into the panel, t from the side's inner face toward its outer one
oh_k = 1 / 4; oh_d = 3.6;               // slope; the lip stands this deep in the slot
oh_n = 5.5; oh_h = 5.2;                 // the hook's foot; its slot's depth
oh_H = oh_n + oh_h; oh_up = 5.4;        // its height; the panel starts this much higher
oh_dn = 1.2;                            // it may seat this much deeper or higher (0.15 mm on every outline)
// [lip, width (t), the hook's tip]: front; rear (the slide groove runs through the back: 4.5 mm are left)
function oh_p(b) = b ? [2.4, 3.4, 2.3] : [2.6, 4.4, 3.1];
// the front's lower one is narrower than the rear's: a front held at the rear finds no place for it, and higher up the rear's finger is in its way
function oh_q(b, z) = let (p = oh_p(b)) !b && z < oh_u() ? [p[0], 2.8, p[2]] : p;
function oh_w(p, d) = p[0] + (oh_d - d) * oh_k;           // the slot at the depth d
function oh_R(p) = oh_w(p, 0) + p[2];
oh_x = 0.17;                            // room beside a hook, each side
module or_at_E(b) place([0, b ? gd : 0, 0], Z, b ? Y : neg(Y), neg(X)) children();   // the left side's rear and front end
// where: the lower one at the front stands so high that its way in stays clear of the front's bevel; at the rear it is over the bottom's edge, which comes in there
function oh_u() = side_z1() - (covered_drawers ? 3.1 : 2.0) - oh_H;        // (a covered drawer's front is no taller than its sides: 1.4 mm stay over the window)                                            // the highest
function oh_z(b) = let (a = b ? fl_z0 + ob_h + ob_n + ob_up + 0.5 : face_z0_() + 5.4, u = oh_u()) u - a >= (b ? 2 * oh_up + 15 + 8.6 : oh_H + oh_up + 0.4) ? [a, u] : [u];
oh_c = 1.4;                             // its tip is beveled on both sides, to find the window
module oh_hook(z, p) { R = oh_R(p); w0 = oh_w(p, 0); w1 = oh_w(p, oh_h); intersection() {
    linear_extrude(p[1]) translate([z, 0]) polygon([[0, -0.6], [0, R - 2.4], [2.4, R], [oh_H - 0.8, R], [oh_H, R - 0.8], [oh_H, w0 + 0.5], [oh_H - 0.6, oh_w(p, 0.6)], [oh_n, w1], [oh_n, -0.6]]);
    translate([z - 1, 0, 0]) rotate([90, 0, 90]) linear_extrude(oh_H + 2) polygon([[-1, 0], [R - oh_c, 0], [R, oh_c * 0.8], [R, p[1] - oh_c * 0.8], [R - oh_c, p[1]], [-1, p[1]]]); } }
// what a panel gives up for one hook: the window it comes in by, the hollow behind its lip. z0: the panel's lower edge
module oh_room(z, p, over = 0) let (R = oh_R(p) + ob_g, l = z + oh_H - oh_d, t0 = -oh_x, t1 = p[1] + oh_x, top = z + oh_H + oh_dn + 0.5) translate([0, 0, t0]) linear_extrude(t1 - t0)
    polygon(concat([[z - oh_up - 0.5, -1], [z - oh_up - 0.5, R - 2.4], [z - oh_up + 1.9, R]], [[top, R], [top, p[0] + 0.8]], or_smooth ? [[l + 0.8 / oh_k, p[0] + 0.8], [l, p[0]]] : [for (i = [4 : -1 : 1], k = [0, 1]) [l + 0.2 / oh_k * (k == 0 ? i : i - 1), p[0] + 0.2 * (i - 1)]], [[l, 0.4], [l - 0.4, -0.01], [l - 0.4, -1]]));
// the hooks' tips are led in by the window's upper and lower ends, and the window is wider at its mouth
module oh_mouth(z, p) let (l = z + oh_H - oh_d) hull() for (q = [[0.8, -0.01], [0, 0.8]]) translate([z - oh_up - 0.5, 0, 0]) translate([0, q[1] - 0.01, -oh_x - q[0]]) cube([l - 0.4 - z + oh_up + 0.5, 0.01, p[1] + 2 * oh_x + 2 * q[0]]);

// ---- latch at the rear: a finger that hangs from the highest hook. The back's ridge passes its tooth
function of_L() = min(15, oh_u() - fl_z0 - ob_h - ob_n - ob_up - 0.4); function of_t() = max(1.3, min(1.8, of_L() * of_L() * 0.0103)); of_h = 1.7; of_r = 2.0; of_pl = 0.35;     // length, thickness, tooth, where it hangs; play up and down besides oh_dn
module of_finger(z, p) if (or_springs) linear_extrude(p[1]) translate([z - of_L(), 0]) polygon([[0, of_r], [0, of_r + of_t() + of_h], [1.2, of_r + of_t() + of_h], [2.4 + of_h - 0.7, of_r + of_t()], [of_L() - 1.2, of_r + of_t()], [of_L() + 0.1, of_r + of_t() + 1.3], [of_L() + 0.1, of_r - 1.3], [of_L() - 1.2, of_r]]);
module of_room(z, p) let (R = oh_R(p) + ob_g, a = z - of_L() - oh_dn - of_pl) translate([0, 0, -oh_x]) linear_extrude(p[1] + 2 * oh_x) difference() {
    translate([z - of_L() - oh_up - 1, -1]) square([of_L() + oh_up + 1.01, R + 1]);
    translate([a - 1.6, of_r + of_t() + 0.8]) square([1.6, 9]); }
// to let it go: a slot through the back, for a pen or the like (as wide as the hollow, so no ring of thread hangs in the air). Nobody sees it in the cabinet
module of_hole(z) translate([z - of_L() - 0.2, 0, -oh_x]) cube([2.6, 20, oh_p(true)[1] + 2 * oh_x]);

// ---- latch at the front: an arm of the front, beside the hooks, whose tooth goes under the foot of the highest one
oa_t = 1.7; oa_h = 1.4; oa_g = 0.35; oa_o = 1.9; oa_w = 2.4; oa_r = 5.0;     // thickness, bite, slit, room to bend, tooth's height, depth
function oa_top() = oh_u() - oh_dn - of_pl; function oa_s0() = max(face_z0_() + 3.5, oa_top() - oa_w - 18);
function oa_t0() = oh_p(false)[1] + oh_x + oa_g;
module oa_room() { t0 = oa_t0(); translate([oa_s0(), -1, t0 - oa_g]) cube([oa_top() + 1.2 - oa_s0(), oa_r + ob_g + 1, oa_g + oa_t + oa_o]);
    translate([oa_top() - 4.4, -1, t0]) cube([5.6, oa_r + ob_g + 1, oa_t + oa_o + 4.2]); }
module oa_arm() if (or_springs) { t0 = oa_t0(); T = oa_top(); p = oh_p(false); b = p[1] - oa_h;
    translate([oa_s0() - 0.5, 0, t0]) cube([T - oa_s0() + 0.5, oa_r, oa_t]);
    // the tooth, slanted where the hook meets it first
    hull() { translate([T - oa_w, 0, t0 - 0.05]) cube([oa_w, oa_r, 0.1]); translate([T - oa_w + 0.9, oa_h + oa_x(), b]) cube([oa_w - 0.9 + (oa_h + oa_x()) * or_tan, oa_r - oa_h - oa_x(), 0.1]); }
    translate([T - 1.8, 0, t0 + oa_t - 0.1]) cube([1.8, 3.4, oa_o + 1.9]);
}
module oa_catch() let (p = oh_p(false), w = oa_h + 0.4) translate([oh_u(), 0, p[1] - w]) rotate([-90, 0, 0]) translate([0, 0, -1]) linear_extrude(20) polygon([[-0.01, 0], [w * or_tan, 0], [0, -w], [-0.01, -w]]);
function oa_x() = oa_t0() - oh_p(false)[1];

// ---- the bottom's tabs: a neck and a wide head, which hold front and back in the middle, down at the bottom
function or_tw(b) = b ? 12 : 8; or_tn = 2.6; or_tr = 5.4; or_ts = 3.2; or_th = 3.6;      // neck; how far the head stands off, reach, how much wider the head is on either side, height
or_tg = 0.3;                            // room behind the head
function or_tx() = grid_width == 1 ? [gw / 2] : [for (k = [1 : grid_width - 1]) k * gu];
or_fe = 0.06;                           // the bottom is this much shorter than the sides at either end, so front and back seat on the sides. (Both lengths are outlines and grow alike)
module or_tabs(b) let (w = or_tw(b) / 2, h = w + or_ts) for (x = or_tx()) translate([x, b ? gd : 0, fl_z0]) scale([1, b ? 1 : -1, 1]) { linear_extrude(or_th) translate([-w, -1]) square([2 * w, 1 + or_tr - 0.5]);
    hull() for (q = [[or_th - 0.8, 0], [or_th, 0.8]]) linear_extrude(q[0]) polygon([[-h + q[1], or_tn], [h - q[1], or_tn], [h - q[1], or_tr - 0.6], [h - q[1] - 0.6, or_tr], [0.6 + q[1] - h, or_tr], [q[1] - h, or_tr - 0.6]]); }
module or_tab_slots(b, z0) let (w = or_tw(b) / 2, h = w + or_ts + 0.5, R = or_tr + ob_g) for (x = or_tx()) translate([x, b ? gd : 0, 0]) scale([1, b ? 1 : -1, 1]) {
    translate([0, 0, fl_z0 - 0.5]) linear_extrude(or_th + 0.5 + 2.4) polygon([[-w - 0.5, -1], [-w - 0.5, or_tn - or_tg], [-h, or_tn - or_tg], [-h, R], [h, R], [h, or_tn - or_tg], [w + 0.5, or_tn - or_tg], [w + 0.5, -1]]);
    translate([-h - 0.6, -1, z0 - 1]) cube([2 * h + 1.2, or_tr + 0.5 + 1, fl_z0 - 0.3 - z0 + 1]); }

module or_floor_add() { xd_step(); or_dl() or_at_F() ob_edge(); or_tabs(false); or_tabs(true); }
module or_floor_cut() for (y = [-1, gd - or_fe]) difference() { translate([-1, y, fl_z0 - 1]) cube([gw + 2, 1 + or_fe, 60]); for (b = [false, true], x = or_tx()) translate([x - or_tw(b) / 2, b ? gd - 1 : -1, fl_z0 - 1]) cube([or_tw(b), 2, or_th + 1]); }
module or_side() {
    difference() {
        translate([-dt, 0, side_z0]) cube([dt, gd, drawer_height()]);
        difference() { place([-dt, -1, slide_z()], X, Z, Y) linear_extrude(drawer_len + 2) groove_2d(); sk_groove_end(); }
        sk_drawer_mouth();
        or_at_F() ob_groove();
    }
    for (b = [false, true]) or_at_E(b) { for (z = oh_z(b)) difference() { oh_hook(z, oh_q(b, z)); if (!b && z == oh_u()) oa_catch(); } if (b) of_finger(oh_u(), oh_p(true)); }
    difference() { place([-dt + groove_depth, 0, slide_z()], Y, Z, neg(X)) ts_drawer_bump(); translate([-50, gd, -50]) cube(400); }
}
module or_dback() difference() {
    translate([-dt, gd, side_z0]) cube([gw + 2 * dt, bt, drawer_height()]);
    or_dl() { sk_drawer_mouth(); or_at_E(true) { for (z = oh_z(true)) { oh_room(z, oh_p(true)); oh_mouth(z, oh_p(true)); } of_room(oh_u(), oh_p(true)); of_hole(oh_u()); } }
    or_tab_slots(true, side_z0);
}
module or_face_cut() { or_dl() or_at_E(false) { for (z = oh_z(false)) { oh_room(z, oh_q(false, z)); oh_mouth(z, oh_q(false, z)); } oa_room(); } or_tab_slots(false, face_z0_()); }
module or_face_add() or_dl() or_at_E(false) oa_arm();
