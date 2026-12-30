// joint_style = "ordered": the panels slide into each other in a fixed order. EXPERIMENTAL, not printed yet. Included by gridfinidrawer.scad.
//
// One joint for every edge: a RAIL along one panel's edge in a GROOVE of the other. The rail is flat on the side it is printed on and has a 45 degree flank on
// the other (where the groove prints open side up) or a plain step, so neither part needs supports, and everything that bends does so in the plane of its layers.
//   cabinet   BACK lies flat on the table, LEFT and RIGHT slide along its ends until they are tight; BOTTOM and TOP slide in between them from the front and click.
//   drawer    BOTTOM lies flat on the table, LEFT and RIGHT slide along its edges to a stop; BACK and FRONT slide down over their ends and click.
// Weight stands on solid lips all along an edge. Springs only take up the play (pads) and stop the way back (latches).
//
// Frame of a rail: s the way it is pushed (its front end is the largest s), r out of its panel's edge into the groove, t from the flat side.
// A profile: [neck, flank, reach, where the flank starts, run of the flank: 0 for a step]; the head is neck + flank thick.
ordered_parts = "all"; // [all, drawers]      (drawers: they slide together, the cabinet keeps its hooks. Both fit each other's cabinets and drawers)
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

// ---------------------------------------------------------------- drawer. BACK and FRONT lie over the ends of bottom and sides
or_ds = 0.1;                            // the back's inner face to the bottom's and the sides' ends
module or_dl() { children(); translate([gw, 0, 0]) mirror(X) children(); }
module or_at_F() place([0, 0, fl_z0], neg(Y), neg(X), Z) children();                 // the bottom's left edge: its rail's front end points to the drawer's front
module or_at_E(b) place([0, b ? gd : 0, 0], Z, b ? Y : neg(Y), neg(X)) children();   // the left side's rear and front end
or_fs = [1.5 - gd, -10];                // the bottom's rail, in s = -y. Turned round, a side stops 8 mm too early
or_fp = or_pads(or_F, or_fs[0] + 1, or_fs[1] - 5, max(28, gd / 6.3));
// The step at the rail's rear end only finds room in the groove's mouth: a side of the other edge, turned round, stops there at once
module or_f_rail() { translate([or_fs[0], -0.5, 0]) cube([1.6, 2.1, or_F[0] + 0.9]); difference() { or_rail_solid(or_F, [[or_fs[0], 0], [or_fs[1], 0]]); for (s = or_fp) or_pad_cut(or_F, s); } for (s = or_fp) or_pad(or_F, s); }
module or_f_groove() { or_groove(or_F, [[-gd - 1, 0], [or_fs[1] + 0.05, 0]], -gd, or_cb); or_mouth(or_F, -gd, 6, 2.6, or_cb); }       // (its end is the stop)
// the sides' rails, in s = z. The rear one starts over the bottom's rail, which comes in there
function or_es(b) = [b ? fl_z0 + or_F[0] + or_F[1] + or_ct[1] + 0.6 : side_z0 + 0.4, side_z1() - 4];
function or_ez(b) = or_es(b)[0] + (b ? or_ul + 0.8 : or_ul);             // the latch ends here
function or_ep(b) = let (a = or_ez(b) + 1.5, c = or_es(b)[1] - 4.5) c - a >= or_pl(or_S) + 0.8 ? or_pads(or_S, a, c, 15) : [];
module or_e_rail(b) { p = or_E(b); e = or_es(b); difference() { or_rail_solid(p, [[e[0], 0], [e[1], 0]], or_nl = or_ne); if (b) translate([e[0], 0, -1]) cube([or_ul + 0.8, 20, 30]); else or_latch_cut(p, e[0], or_ul); for (s = or_ep(b)) or_pad_cut(p, s); }
    if (b) { translate([-0.4, 0, 0]) or_run(e[0], e[0] + 0.41) polygon([[-0.6, 0], [p[2] - 0.6, 0], [p[2] - 0.6, p[0]], [-0.6, p[0]]]); or_latch_up(p, e[0]); translate([e[0] + or_ul - 1.7, 0, 0]) or_utail(p); } else { or_latch(p, e[0], or_uh, 1.5, 3.0, or_ul, or_ut, 3.8); or_tail(p, e[0], 3.0, 1.7); translate([e[0], 0.05, 0]) cube([1.7, 1.75, p[0] + 0.65]); }      // (its step does the same for a front held upside down)
    for (s = or_ep(b)) or_pad(p, s); }
module or_utail(p) if (or_springs) translate([0, -3, 0]) cube([1.7, p[2] - or_ut + 3.3, p[0]]);
module or_e_room(b) { p = or_E(b); if (b) translate([or_es(b)[0] + or_ul - 1.7, 0, 0]) or_tail_room(p, 0, 3.0, 1.7); else or_tail_room(p, or_es(b)[0], 3.0, 1.7); }
module or_e_groove(b, z0) { p = or_E(b); e = or_es(b); or_groove(p, [[z0 - 1, 0], [e[1] + 0.35, 0]], z0, or_cb); if (b) or_notch_up(p, e[0], 0.35); else or_notch(p, e[0], 0.4, or_uh, 3.8); or_mouth(p, z0, 5, 2.4, or_cb); }
// the bottom's tabs: dovetails that hold front and back in the middle. Their slots are open below
function or_tw(b) = b ? 16 : 12; or_tr = 4.4; or_tf = 0.5; or_th = 4.6;      // width at the edge, reach, flare per mm, height
function or_tx() = let (n = max(1, floor(grid_width / 2))) [for (k = [0 : n - 1]) (k + 0.5) * gw / n];
module or_tab_2d(b, g = 0, e = 0) let (a = or_tw(b) / 2 + g, r = or_tr + e) polygon([[-a - g, -1], [-a - g, 0], [-a - or_tf * g, g], [-a - or_tf * r, r], [a + or_tf * r, r], [a + or_tf * g, g], [a + g, 0], [a + g, -1]]);
module or_tabs(b) for (x = or_tx()) translate([x, b ? gd : 0, fl_z0]) scale([1, b ? 1 : -1, 1]) { linear_extrude(or_th) translate([-or_tw(b) / 2, -1]) square([or_tw(b), 1.01]); hull() for (q = [[or_th - 1.4, 0], [or_th, 1.4]]) linear_extrude(q[0]) polygon([[-or_tw(b) / 2, 0], [or_tw(b) / 2, 0], [or_tw(b) / 2 + or_tf * or_tr - q[1], or_tr - q[1]], [q[1] - or_tw(b) / 2 - or_tf * or_tr, or_tr - q[1]]]); }
module or_tab_slots(b, z0) for (x = or_tx()) translate([x, b ? gd : 0, 0]) scale([1, b ? 1 : -1, 1]) { translate([0, 0, z0 - 1]) linear_extrude(fl_z0 + or_th + 0.3 - z0 + 1) or_tab_2d(b, 0.4, or_cb);
    hull() { translate([0, 0, z0 - 0.01]) linear_extrude(0.01) or_tab_2d(b, 1.8, or_cb); translate([0, 0, z0 + 2.2]) linear_extrude(0.01) or_tab_2d(b, 0.4, or_cb); } }
module or_floor_add() { xd_step(); or_dl() or_at_F() or_f_rail(); or_tabs(false); or_tabs(true); }

module or_side() {
    difference() {
        translate([-dt, 0, side_z0]) cube([dt, gd, drawer_height()]);
        difference() { place([-dt, -1, slide_z()], X, Z, Y) linear_extrude(drawer_len + 2) groove_2d(); sk_groove_end(); }
        sk_drawer_mouth();
        or_at_F() or_f_groove();
        for (b = [false, true]) or_at_E(b) or_e_room(b);
    }
    for (b = [false, true]) or_at_E(b) or_e_rail(b);
    difference() { place([-dt + groove_depth, 0, slide_z()], Y, Z, neg(X)) ts_drawer_bump(); translate([-50, gd, -50]) cube(400); }
}
module or_dback() difference() {
    translate([-dt, gd + or_ds, side_z0]) cube([gw + 2 * dt, bt - or_ds, drawer_height()]);
    or_dl() { sk_drawer_mouth(); or_at_E(true) or_e_groove(true, side_z0); }
    or_tab_slots(true, side_z0);
}
module or_face_cut() { or_dl() or_at_E(false) or_e_groove(false, face_z0_()); or_tab_slots(false, face_z0_()); }
