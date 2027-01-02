// Printed TPU feet and the matching dimples. Included textually by gridfinidrawer.scad (after stacking and
// side-by-side), so every global from the main file is visible here.
//
// Each foot pushes into an undercut socket in the bottom panel's underside, by thumb, no glue: a 45° countersink
// narrows to a neck, then opens to an anchor. A 3 mm relief hole lets the anchor squeeze through the neck. The feet sit
// over the side walls (the load path: wall -> panel -> foot -> panel -> wall, so no panel bending), in the gaps between
// the wall clip sockets: the first and last gap, plus the middle one on cabinets 6+ units deep.
// Matching dimples in the top panel take the feet of the cabinet above. The pad stops 0.3 mm short of a dimple's floor,
// so stacked panels bear on each other and the feet only locate and grip; a small lip gives them a light snap.
// Print the feet in TPU 75A (Bambu TPU 75A on the H3C); 85A for very heavy, permanent 7×7 stacks. part = "tpu_feet".
//
// LARGE PADS (foot_shape = bar, L): the round pad is capped at about 13 mm by the gaps between the wall clip sockets
// (a clip socket runs through each panel under the wall, 1.2 mm under its face, so no pad, socket or dimple can cross
// one under the wall). Large pads reach round the sockets instead: a STEM across the wall in the gap (from just inside
// the panel's edge to the lightening windows' 10 mm border), and for L a LEG along the inside of the wall, between the
// clip sockets and the windows, past the first clip (at a gap between two clips: a leg each way, a T). Load path: the
// stem sits under the wall like the round pad; the leg is 2-8 mm inside the wall's inner face, under the 7.5 mm panel.
// Every pad sits in a 0.6 mm seat (shear, and no edge to peel) and holds with undercut anchors: one large one (the
// round foot's 11 mm anchor) in each stem, and small 5.5 mm ones every 10-12 mm along each leg. Push-in: the pad prints
// pad-down and its anchors push in one by one. Printed: the TPU fills the seat and anchors. The dimples follow the
// pad's outline (each straight piece of it is one convex part, so the slopes stay exact 45° faces).
// Each piece grows only as far as the room it has: clip sockets (wall and back panel), lightening windows, the carry
// handle's opening, stacking keys, the drawer lock's band, side-by-side key pockets (legs stop short of a free gap's
// pocket; a gap holding a stem has no key, as before) and the next foot.
//
// PARAMS-BEGIN
/* [Feet] */
// Feet under the side walls, with matching dimples in the top panel so stacked cabinets nest
feet = true;
// printed: the TPU feet print in place with the bottom panel (a printer that prints TPU and PLA in one job, e.g. the
// H3C's TPU hotend); each foot's anchor fills an undercut socket, so it is locked in mechanically (TPU doesn't stick to
// PLA). Export cabinet_bottom + cabinet_bottom_feet. push_in: separate TPU feet you push into sockets (any printer).
// solid: no TPU. The feet are part of cabinet_bottom, in its own plastic; they slide more easily on a smooth table.
feet_style = "printed"; // [push_in, printed, solid]
// Pad shape. round / square: one pad over each wall (square: 27% more grip area in the same space; push-in square
// feet keep the round anchor plug).
// bar: a pad across the wall, as wide as the gap between the wall clips (about 1.7-2.8x the grip area of an 11 mm round).
// L: an L at each corner: across the wall, then on along the inside of the wall, past the first clip (about 3.2-4x);
// a foot between two clips (the middle feet of deep cabinets, the front feet with the drawer lock) becomes a T.
// bar and L sit in a 0.6 mm seat and hold with several undercut anchors, in both styles; anything in the way shortens
// them (the console lists what each foot became).
foot_shape = "L"; // [round, square, bar, L]
// Pad width (diameter): round and square
foot_d = 11; // [8:0.5:14]
// bar, L: width of the part under the wall, along the wall (0 = as wide as the gap between the wall clips allows)
foot_w = 0; // [0:0.5:22]
// L: the pad's length along the wall (an L from its end, a T overall)
foot_len = 40; // [14:1:70]
foot_protrude = 1.6; // [1:0.1:3]
// Radial interference of the TPU in its socket
foot_fit = 0.15; // [0:0.05:0.4]
// Dimples in the top panel for the feet of a cabinet stacked on top
foot_dimples = true;
// Cabinets of the same width and depth stack in any mix, with or without lock and carry handle. The feet stand where every top has room for
// them, and every bottom has the room for a lock's grip and a folded handle below. Only matters from 4 units wide (narrower ones have
// neither). Off: feet right at the front corners, and a cabinet stacks on those with the same lock and handle
stack_any = false;
// The lowest cabinet of a stack: the bottom's front edge goes all the way across, without the notch for the lock's grip of a cabinet below. Everything else stays
// the same, so the other parts do not change. Such a cabinet stands on a table, not on a cabinet with a lock
bottom_edge_closed = false;
// Lip in each dimple the pad pushes past: a light snap (0 = loose nest)
foot_snap = 0.2; // [0:0.05:0.5]
// Printed-in feet: air left round each foot so it stays a body of its own when everything is merged into one mesh
// (MakerWorld); 0 when the feet are exported as a separate part
foot_print_gap = 0; // [0:0.01:0.2]
// PARAMS-END

// SOLID FEET (feet_style = solid). They stand where the TPU feet stand and go into the same dimples, but don't give:
// so they are smaller all round by the dimple's lip and fs_play, and nothing clicks. The bottom prints with its underside
// up, so they start on the panel. Seen from the panel down: a 45 degree flare (like the dimple's mouth, 0.1 further away),
// then straight from 0.7 to 1.2 mm: this is what the dimple's lip (0.8 deep) stops sideways; then a rounded tip that finds the dimple.
// Stacked, panel lies on panel, as with TPU: 0.3 mm stays free under every foot. On a table the corners carry: feet
// between them are one layer lower, so a cabinet never rocks on a middle foot.
fs_play = 0.35;                         // to the dimple's lip, per side: up to 0.1 too fat on both parts, 0.3 mm of difference in length between two cabinets
function ft_solid() = feet && feet_style == "solid";
function fs_low(y, a) = y > min(a) + 1 && y < max(a) - 1 ? 0.2 : 0;      // a: where all the feet are
// [how far under the panel, grown by]
function fs_prof(low = 0) = let (e = -foot_snap - fs_play, h = foot_protrude - low) [[-0.5, e + 0.7], [0, e + 0.7], [0.7, e], [h - 0.4, e], [h - 0.2, e - 0.15], [h, e - 0.55]];
module fs_slab(q, i) translate([0, 0, cab_z0 - panel_t - q[i][0]]) linear_extrude(eps) children();
module feet_solid() if (ft_solid()) { if (ft_big()) let (P = ft_pads(), a = [for (p = P) (p[2][2] + p[2][3]) / 2]) for (p = P, c = p[0], q = [fs_prof(fs_low((p[2][2] + p[2][3]) / 2, a))], i = [0 : len(q) - 2]) hull() for (j = [i, i + 1]) fs_slab(q, j) ft_rr(c, q[j][1]);
    else for (f = ft_feet(), q = [fs_prof(fs_low(f[1], ft_ys()))], i = [0 : len(q) - 2]) hull() for (j = [i, i + 1]) fs_slab(q, j) translate([f[0], f[1]]) ft_shape_2d(q[j][1]); }

// The socket fits the panel. Nominal, from the panel's underside up: a 45° countersink from the pad to the neck (2 mm),
// the neck (0.8), the anchor's 45° flare (1) and the anchor (1.2): 5 mm, leaving ft_skin of panel above. In thinner
// panels the parts shrink until it fits, least important first: the countersink (the neck gets wider), then the neck,
// then the anchor, then the flare (the undercut that holds the foot). Feet work down to about 4.4 mm panels.
ft_skin = 1.5;
function ft_dims() = let (ex0 = max(0, 5 - (panel_t - ft_skin)),
                          dcs = min(1.0, ex0), ex1 = ex0 - dcs,
                          dnl = min(0.3, ex1), ex2 = ex1 - dnl,
                          dah = min(0.4, ex2), ex3 = ex2 - dah,
                          dfl = min(0.4, ex3))
    [2 - dcs, 0.8 - dnl, 1 - dfl, 1.2 - dah];   // [countersink, neck, flare, anchor height]

// Foot x: centred 0.3 mm inside each wall's inner face, so the pad sits mostly under the wall and clear of the
// panel's rounded outer edge.
function ft_x() = [cab_x0 + wt - 0.3, cab_x1 - wt + 0.3];
ft_hw = 11.95;                           // half the length a place of the wall's hooks keeps from the feet
function ft_clip_half() = ft_hw + 0.5;
// band ends: the panel's front/back edge treatment (its plan-view corner round can't reach a foot 8 mm in from the side)
// STACK ANY (stack_any): what the feet keep clear of is what ANY cabinet of this size could have there, not only this one: the lock's band
// at the front, the folded handle, and rounded edges.
function sa_on() = stack_any && grid_width >= 4 && grid_depth >= 2;
function sa_lock() = drawer_lock == "blade" || sa_on();
function sa_pc() = sa_on() ? max(pc_r, min(safe_corner_r, panel_t - 0.5)) : pc_r;
function sa_pe() = sa_on() ? max(pe_r, panel_edge_round, min(safe_edge_r, panel_t / 2 - 0.5)) : pe_r;
function ft_edge() = max(sa_pe(), panel_edge_chamfer) + 0.5;
function ft_front_band() = [panel_y0 + ft_edge(), gu / 2 - ft_clip_half()];
function ft_back_band() = [(grid_depth - 0.5) * gu + ft_clip_half(), back_y0 - 1.5];                       // clear of the seam to the back, which goes all the way down behind the bottom, and of the pockets for the back's teeth in the top
// pad shape, centred on the foot (e grows it); y runs along the wall
// (push-in square feet: the round anchor plug under a square pad)
function ft_shape() = foot_shape == "square" ? "square" : "round";
function ft_hy() = foot_d / 2;          // half-length along the wall
module ft_shape_2d(e = 0) let (r = foot_d / 2 + e)
    if (ft_shape() == "square") offset(r = 2 + e) square(foot_d - 4, center = true);
    else circle(r, $fn = 48);
// anchor centres (relative)
function ft_anchors() = [[0, 0]];
// Corners: in the end bands, in front of the first wall clip socket and behind the last. At the front, as far forward
// as the wall allows (the walls start at y = 0; the pad may overhang the wall's front end by up to 2 mm); at the back,
// centred on the wall's back end, where the wall and the back panel both bear on the bottom panel.
// effective radius: the larger of the pad and its dimple's mouth in the top panel, plus 0.8 mm
function ft_r() = max(ft_hy(), ft_hy() - foot_snap + 0.8) + 0.8;
function ft_front_y() = let (b = ft_front_band()) min(b[1] - ft_r(), max(b[0] + ft_r(), ft_hy() - 2));
function ft_back_y() = let (b = ft_back_band()) max(b[0] + ft_r(), min(b[1] - ft_r(), cab_y1));
// (with the drawer lock on, its blades take the front corners: the front feet move back to the first gap between the
// wall clips)
function ft_front_y_lk() = sa_lock() && grid_depth >= 2 ? gu : ft_front_y();
function ft_ys0() = grid_depth >= 6 ? [ft_front_y_lk(), floor(grid_depth / 2) * gu, ft_back_y()] : [ft_front_y_lk(), ft_back_y()];
assert(!feet || ft_big() || (ft_front_band()[1] - ft_front_band()[0] >= 2 * ft_r() - 1e-6 && ft_back_band()[1] - ft_back_band()[0] >= 2 * ft_r() - 1e-6),
       "feet: no room for a foot between the panel's corner and the first/last wall clip; use a smaller foot_d");
// The carry handle's hinge blocks (and their stacking slot in the bottom panel) reach out toward the walls around the
// pivot: a foot there moves to the nearest free gap (or end band), keeping 1 mm clear.
// (the auto handle width keeps it clear in x, to the last digit: rounding may not decide, or a cabinet 4 deep gets all its feet at the front.
// Deeper ones keep the middle foot where it always was. Otherwise this only matters with a carry_handle_width set by hand)
function ft_hinge_zone() = (carry_handle || carry_handle_stack_slot) &&
    ch_open_rect[1] + 1 > (cab_x1 - wt + 0.3) - foot_d / 2 + (grid_depth < 6 ? 1e-6 : 0) ? [ch_open_rect[2], ch_open_rect[3]] : undef;
function ft_ok(y) = let (z = ft_hinge_zone()) is_undef(z) || y < z[0] - foot_d / 2 - 1 || y > z[1] + foot_d / 2 + 1;
function ft_cands() = concat(
    [for (b = [ft_front_band(), ft_back_band()]) if (b[1] - b[0] >= foot_d) (b[0] + b[1]) / 2],
    [for (k = [1 : max(1, grid_depth - 1)]) if (k < grid_depth) k * gu]);
function ft_nearest(y, taken) = let (c = [for (q = ft_cands()) if (ft_ok(q) && len([for (t = taken) if (abs(t - q) < foot_d) t]) == 0) q],
                                     d = [for (q = c) abs(q - y)])
    len(c) == 0 ? undef : c[search(min(d), d)[0]];
function ft_ys() = let (b = ft_ys0(), ok = [for (y = b) if (ft_ok(y)) y])
    concat(ok, [for (y = b) if (!ft_ok(y)) let (n = ft_nearest(y, ok)) if (!is_undef(n)) n]);
function ft_feet() = feet ? [for (x = ft_x(), y = ft_ys()) [x, y]] : [];
// is y inside a foot's footprint (+ margin)? (side-by-side keys and other panel features keep out)
// (large pads: only the stems sit in the bands; the legs are kept clear of the pockets in the free bands)
function ft_blocks_band(b, m = 0.5) = feet && (ft_big()
    ? len([for (st = is_undef(ft_stems_t) ? [for (f = ft_feet()) ft_stem(f)] : ft_stems_t) if (st[2] < b[1] + m && st[3] > b[0] - m) 1]) > 0
    : len([for (y = ft_ys()) if (y > b[0] - foot_d / 2 - m && y < b[1] + foot_d / 2 + m) y]) > 0);

// socket profile (r, z) from the panel's underside (z = 0) up; e = radial offset (the foot adds foot_fit)
function ft_prof(e = 0) = let (d = ft_dims(), rD = foot_d / 2 + e, rn = rD - d[0], ra = rn + d[2],
                               z1 = d[0], z2 = z1 + d[1], z3 = z2 + d[2], z4 = z3 + d[3])
    [[0, 0], [rD, 0], [rn, z1], [rn, z2], [ra, z3], [ra, z4], [0, z4]];
function ft_depth() = ft_prof()[5][1];
assert(!feet || ft_solid() || ft_big() || ft_depth() <= panel_t - ft_skin + 1e-6, str("feet: panels thinner than ", ft_depth() + ft_skin, " mm (panel_thickness) have no room for the foot sockets; turn feet off"));

module ft_socket(f) translate([f[0], f[1], cab_z0 - panel_t - eps]) rotate_extrude($fn = 48)
    polygon(concat([[0, -1], [foot_d / 2 + 1, -1]], [for (q = ft_prof()) if (q[1] > 0 || q[0] > 0) q]));
// Printed-in feet. The anchor cavity in the panel is the push-in socket's shape (countersink, neck, undercut flare,
// anchor) at each anchor point; the TPU fills it exactly and forms the pad below. In print (bottom panel underside up)
// the flare is a 45° PLA overhang printed onto the TPU anchor below it, so nothing needs support.
module ft_anchor_cavity(f) for (a = ft_anchors()) translate([f[0] + a[0], f[1] + a[1], cab_z0 - panel_t - eps])
    rotate_extrude($fn = 48) polygon(concat([[0, -0.5]], [for (q = ft_prof()) if (q[1] > 0 || q[0] > 0) q], [[0, ft_depth()]]));
module ft_printed_foot(f) {
    ft_anchor_cavity(f);
    // pad, with a 0.6 mm 45° chamfer round its tip
    translate([f[0], f[1], cab_z0 - panel_t]) hull() {
        translate([0, 0, -foot_protrude]) linear_extrude(eps) ft_shape_2d(-0.6);
        translate([0, 0, -foot_protrude + 0.6]) linear_extrude(foot_protrude - 0.6) ft_shape_2d();   // ends on the panel underside: the parts just touch
    }
}
// Dimple: 45° lead-in, a lip (foot_snap), an undercut, and 0.3 mm of room under the pad.
// Any (convex) pad shape: built from slices of the outline grown by e, hulled pairwise.
module ft_dimple(f) let (h = foot_protrude + 0.3, s = foot_snap,
                         prof = [[-h, 0.3], [-0.5 - (0.3 + s) - 0.3, 0.3], [-0.8, -s], [0, -s + 0.8], [1, -s + 1.8]])
    translate([f[0], f[1], cab_z1 + panel_t]) for (i = [0 : len(prof) - 2]) hull()
        for (q = [prof[i], prof[i + 1]]) translate([0, 0, q[0]]) linear_extrude(eps) ft_shape_2d(q[1]);

// The foot, in its own frame: pad tip at z = -foot_protrude, panel underside at z = 0, anchor up to the socket floor.
// It prints anchor-end down, all slopes 45°.
module tpu_foot() let (rD = foot_d / 2, c = 0.6) difference() {
    union() {
        rotate_extrude($fn = 48) polygon(ft_prof(foot_fit));
        // pad, with a 45° chamfer round its tip
        if (ft_shape() == "square") hull() {
            translate([0, 0, -foot_protrude]) linear_extrude(eps) ft_shape_2d(-c);
            translate([0, 0, -foot_protrude + c]) linear_extrude(foot_protrude - c + 0.01) ft_shape_2d();
        }
        else rotate_extrude($fn = 48) polygon([[0, -foot_protrude], [rD - c, -foot_protrude], [rD, -foot_protrude + c], [rD, 0.01], [0, 0.01]]);
    }
    // relief hole from the anchor end, with a pointed 45° end (no flat roof when it prints anchor-end down)
    let (z0 = ft_depth()) translate([0, 0, z0 + 0.01]) mirror([0, 0, 1]) {
        let (h = min(2.2, z0 - 1)) {
            cylinder(d = 3, h = h, $fn = 24);
            translate([0, 0, h - 0.01]) cylinder(d1 = 3, d2 = 0, h = 1.5, $fn = 24);
        }
    }
}

// ---------------------------------------------------------------- large pads (foot_shape = bar, L)
// Each foot keeps its place from ft_feet() (which corner band or gap it is in) and grows from there. In plan, u runs
// inward from the wall's inner face (u < 0 under the wall); y is the cabinet's own y.
function ft_big() = foot_shape == "bar" || foot_shape == "L";
ft_seat = 0.6;                          // the pad's seat in the bottom panel (3 layers)
ft_strip = 10;                          // border the bottom panel's lightening windows keep inside each wall (x_windows)
ft_cr = 2;                              // pad corner radius
function ft_K() = max(0, 0.8 - foot_snap) + 0.8;        // pad edge to the outside of its dimple's wall (as in ft_r())
function ft_M() = ft_K() + 0.5;                          // ... plus 0.5 mm of panel to anything else (as ft_clip_half())
function ft_xw(s) = s > 0 ? cab_x0 + wt : cab_x1 - wt;   // s = +1 left wall, -1 right wall
function ft_u2x(s, u) = ft_xw(s) + s * u;
function ft_uo() = -(wt + panel_overhang) + ft_edge() + ft_K();   // stem's outer end: clear of the panel's edge treatment
function ft_umax() = ft_strip - ft_M();                  // inner edge: clear of the windows' border
function ft_us() = socket_fit_() / 2 + ft_M() + 1.8;           // leg's outer edge: clear of the pockets for the walls' feet
ft_stem_min = 6;                        // a stem or leg shorter than this is left out
// the large (stem) anchor is the round foot's 11 mm one; legs get small 5.5 mm ones
function ft_arad(t) = t == "big" ? 5.5 : 2.75;
// [countersink, neck, flare, anchor height], shrunk for thin panels as ft_dims() (from under the seat)
function ft_adims(t) = let (n = t == "big" ? [2, 0.8, 1, 1.2] : [0.8, 0.8, 0.6, 1.2], c = t == "big" ? [1, 0.3, 0.4, 0.4] : [0.3, 0.3, 0.2, 0.4],
                            ex0 = max(0, n[0] + n[1] + n[2] + n[3] - (panel_t - ft_skin - ft_seat)),
                            dcs = min(c[0], ex0), ex1 = ex0 - dcs, dnl = min(c[1], ex1), ex2 = ex1 - dnl,
                            dah = min(c[3], ex2), ex3 = ex2 - dah, dfl = min(c[2], ex3))
    [n[0] - dcs, n[1] - dnl, n[2] - dfl, n[3] - dah];
function ft_adepth(t) = let (d = ft_adims(t)) d[0] + d[1] + d[2] + d[3];
assert(!feet || ft_solid() || !ft_big() || ft_seat + ft_adepth("big") <= panel_t - ft_skin + 1e-6,
       str("feet: panels thinner than ", ft_seat + ft_adepth("big") + ft_skin, " mm (panel_thickness) have no room for the large pads' anchors; use round feet or turn feet off"));
// anchor profile (r, z) from the seat's floor up, run 0.1 below it; e = radial offset (the push-in foot adds foot_fit)
function ft_aprof(t, e = 0) = let (d = ft_adims(t), rD = ft_arad(t) + e, rn = rD - d[0], ra = rn + d[2],
                                   z1 = d[0], z2 = z1 + d[1], z3 = z2 + d[2], z4 = z3 + d[3])
    [[0, -0.1], [rD, -0.1], [rD, 0], [rn, z1], [rn, z2], [ra, z3], [ra, z4], [0, z4]];

// Everything a pad (or its dimple, or its anchors) must keep ft_M() clear of: [x0, x1, y0, y1, name]. The top and
// bottom panels' features are pooled (the pads of one cabinet nest in the dimples of the next).
// (Left out on purpose: the lock spring's room in the top. At 3 wide with 1.6 mm feet the front right dimple's floor ends just there, without a skin. The slider needs that height; a skin would make the dimple shallower than the foot,
//  and a shorter foot would let the cabinet tip sooner and no longer stand on the tops that people have printed.)
function ft_obst() = let (hw = ft_hw, sf = socket_fit_() / 2) concat(
    [for (xw = [cab_x0, cab_x1 - wt], k = [0 : grid_depth - 1]) [xw - sf, xw + wt + sf, (k + 0.5) * gu - hw, (k + 0.5) * gu + hw, "a wall clip"]],
    [for (k = [0 : grid_width - 1], top = [true, false]) let (h = (top ? 19 : 18) / 2 + 1.45, c = back_clip_x(k, top))
        [c - h, c + h, back_y0 - sf, back_y0 + panel_t + sf, "a back-panel clip"]],
    lighten_panels ? [[cab_x0 + wt + ft_strip, cab_x1 - wt - ft_strip, ft_strip, cab_y1 - ft_strip, "the lightening windows"]] : [],
    // (stack_any: to the next half millimetre, so that a covered cabinet's slightly thinner handle makes no other feet)
    ch_slot || carry_handle ? [let (a = sa_on()) [ch_open_rect[0], ch_open_rect[1], a ? floor(ch_open_rect[2] * 2 - 0.2) / 2 : ch_open_rect[2], a ? ceil(ch_open_rect[3] * 2 + 0.4) / 2 : ch_open_rect[3], "the carry handle"]] : [],
    sa_lock() ? [[panel_x0 - 1, panel_x1 + 1, panel_y0 - 1, lk_rab_y1, "the drawer lock's band"]] : []);
// obstacle r in the wall's u frame: [u0, u1]
function ft_ou(s, r) = let (xw = ft_xw(s)) s > 0 ? [r[0] - xw, r[1] - xw] : [xw - r[1], xw - r[0]];
// the lowest entry [value, name]
function ft_minr(l) = let (m = min([for (q = l) q[0]])) [for (q = l) if (q[0] == m) q][0];
// how far a piece spanning y range v can reach in u, from `from` (absolute u), at most to `want`: [u, what stops it]
function ft_ray_u(s, v, from, want, obs) = let (M = ft_M())
    ft_minr(concat([[want, ""]], [for (o = obs) let (u = ft_ou(s, o))
        if (o[2] < v[1] + M - 1e-6 && o[3] > v[0] - M + 1e-6 && u[1] + M > from + 1e-6) [u[0] - M, o[4]]]));
// how far a piece spanning u range ur can reach along y (dir = +1 / -1) from y = from, at most `want`: [reach, what]
function ft_ray_y(s, ur, from, dir, want, obs) = let (M = ft_M())
    ft_minr(concat([[want, ""]], [for (o = obs) let (u = ft_ou(s, o))
        if (u[0] < ur[1] + M - 1e-6 && u[1] > ur[0] - M + 1e-6 && (dir > 0 ? o[3] + M > from + 1e-6 : o[2] - M < from - 1e-6))
            [dir > 0 ? o[2] - M - from : from - o[3] - M, o[4]]]));

// Stem: [s, kind (front / back / gap), y0, y1, u0, u1, what cut it short, outer corner radius]. It fills its band (or
// foot_w of it): at the front against the first clip, at the back centred on the wall's end (as the round feet), in a
// gap centred. At a corner of a panel with rounded corners (safe edges) the stem's outer corner follows the panel's
// round, ft_edge() + ft_K() inside it; where the stem is too small for that round, it moves in from the side edge.
function ft_stem(f) = let (s = f[0] < face_cx ? 1 : -1, y = f[1], fb = ft_front_band(), bb = ft_back_band(), K = ft_K(),
                           kind = y <= fb[1] + 1e-6 ? "front" : y >= bb[0] - 1e-6 ? "back" : "gap",
                           g = gu / 2 - ft_clip_half(),
                           room = kind == "front" ? [fb[0] + K, fb[1] - K] : kind == "back" ? [bb[0] + K, bb[1] - K] : [y - g + K, y + g - K],
                           w = foot_w > 0 ? min(foot_w, room[1] - room[0]) : room[1] - room[0],
                           c = kind == "front" ? room[1] - w / 2 : kind == "back" ? min(room[1] - w / 2, max(room[0] + w / 2, cab_y1)) : y,
                           uo0 = ft_uo(), rho = sa_pc() - ft_edge() - K, corner = kind != "gap" && rho > ft_cr,
                           R = corner ? min(rho, w / 2, (ft_umax() - uo0) / 2) : ft_cr,
                           // the corner circle's centre from the round's centre, inward (both negative: in the corner zone)
                           ex = uo0 + wt + panel_overhang + R - sa_pc(),
                           ey = (kind == "front" ? c - w / 2 - panel_y0 : panel_y1 - (c + w / 2)) + R - sa_pc(), need = rho - R,
                           dx = corner && ex < 0 && ey < 0 && ex * ex + ey * ey > need * need ? (-ey >= need ? -ex : -ex - sqrt(need * need - ey * ey)) : 0,
                           uo = uo0 + dx, r = ft_ray_u(s, [c - w / 2, c + w / 2], uo, ft_umax(), ft_obst()))
    [s, kind, c - w / 2, c + w / 2, uo, r[0], r[1], R];
function ft_stem_ok(st) = st[5] - st[4] >= ft_stem_min - 1e-6 && st[3] - st[2] >= ft_stem_min - 1e-6;
// Side-by-side key pockets in the bands that hold no stem (sbs_key_y() keeps them): the legs stop short of them.
function ft_pockets(stems) = !(sbs_enable && (sbs_top_keys || sbs_bottom_keys)) ? [] :
    [for (y = sbs_key_y()) let (hy = sbs_key_end / 2 + sbs_fit, hx = sbs_key_len / 2 + sbs_fit)
        each [[panel_x0, panel_x0 + hx, y - hy, y + hy, "a side-by-side key"], [panel_x1 - hx, panel_x1, y - hy, y + hy, "a side-by-side key"]]];
// Leg from stem st along y (dir): [reach past the stem, what stopped it]. It runs at u = ft_us()..ft_umax(), so only
// off a full-length stem; it stops halfway to the next foot's stem on the same wall.
function ft_leg(st, dir, stems, pk) = let (from = dir > 0 ? st[3] : st[2],
                                          // (stack_any: the front one reaches forward to the lock's band, so that the cabinet doesn't tip when drawers are open)
                                          want = st[1] == "gap" ? (sa_on() && dir < 0 && st[2] < gu ? 99 : foot_len / 2 - (st[3] - st[2]) / 2) : foot_len - (st[3] - st[2]),
                                          nxt = [for (o = stems) if (o[0] == st[0] && (dir > 0 ? o[2] > st[3] + 1e-6 : o[3] < st[2] - 1e-6))
                                                     [((dir > 0 ? o[2] - from : from - o[3]) - ft_M()) / 2, "the next foot"]])
    st[5] < ft_umax() - 1e-6 ? [0, str("its stem is cut short by ", st[6])] :
    ft_minr(concat([ft_ray_y(st[0], [ft_us(), ft_umax()], from, dir, want, concat(ft_obst(), pk))], nxt));
// rounded rectangle [x0, x1, y0, y1, [corner radii: (x0,y0), (x1,y0), (x1,y1), (x0,y1)]], grown by e. A sharp corner
// (radius ~0, where a leg joins its stem) stays sharp when shrunk and rounds by e when grown, as a true offset would.
module ft_rr(c, e = 0) hull() for (i = [0 : 3]) let (r = max(c[4][i], -e + 0.01))
    translate([i == 0 || i == 3 ? c[0] + r : c[1] - r, i < 2 ? c[2] + r : c[3] - r]) circle(r = r + e, $fn = 32);
function ft_rect(s, u0, u1, y0, y1, rr) = let (xa = ft_u2x(s, u0), xb = ft_u2x(s, u1)) [min(xa, xb), max(xa, xb), y0, y1, rr];
// Pad: [pieces (rounded rects), anchors [x, y, type], stem, legs [[dir, reach, what]], label]
function ft_pad(st, stems, pk) = let (
        s = st[0], us = ft_us(), um = ft_umax(),
        dirs = foot_shape != "L" ? [] : st[1] == "front" ? [1] : st[1] == "back" ? [-1] : [-1, 1],
        legs = [for (d = dirs) let (r = ft_leg(st, d, stems, pk)) [d, r[0] >= ft_stem_min - 1e-6 ? r[0] : 0, r[1]]],
        R = st[7],              // the stem's outer corner (see ft_stem())
        ci = (st[1] == "front" ? 0 : 3) + (s > 0 ? 0 : (st[1] == "front" ? 1 : -1)),   // that corner's index
        lf = [for (l = legs) if (l[1] > 0 && l[0] < 0) l[1]], lb = [for (l = legs) if (l[1] > 0 && l[0] > 0) l[1]],   // reach forward / back
        // the stem's inner corners are sharp where a leg carries on past them (the leg's face is the pad's edge there)
        // (corner indices: 0 (x0,y0), 1 (x1,y0), 2 (x1,y1), 3 (x0,y1); the inner side is x1 on the left wall, x0 on the right)
        rr = [for (i = [0 : 3]) let (inner = s > 0 ? (i == 1 || i == 2) : (i == 0 || i == 3), front = i < 2)
                 i == ci ? R : inner && len(front ? lf : lb) > 0 ? 0 : ft_cr],
        stem = ft_rect(s, st[4], st[5], st[2], st[3], rr),
        // the legs as ONE piece along the wall (a T's crossbar too), from mid-stem (or past it) to its ends; its corners
        // inside the stem are sharp, so no two pieces share a curved face
        ym = (st[2] + st[3]) / 2,
        ly0 = len(lf) > 0 ? st[2] - lf[0] : ym, ly1 = len(lb) > 0 ? st[3] + lb[0] : ym,
        lrr = [for (i = [0 : 3]) (i < 2 ? len(lf) > 0 : len(lb) > 0) ? ft_cr : 0],
        lp = len(lf) + len(lb) > 0 ? [ft_rect(s, us, um, ly0, ly1, lrr)] : [],
        wu = st[5] - st[4], wv = st[3] - st[2], ra = ft_arad("big"), rs = ft_arad("small"),
        // stem: the large anchor where the round foot's would be (u = -0.3), if it fits; else small ones along it
        sa = wu >= 2 * ra + 0.6 && wv >= 2 * ra + 0.6 ? [[ft_u2x(s, min(st[5] - ra - 0.3, max(st[4] + ra + 0.3, -0.3))), (st[2] + st[3]) / 2, "big"]]
           : let (alongu = wu >= wv, L = alongu ? wu : wv, a0 = (alongu ? st[4] : st[2]) + rs + 0.3, span = L - 2 * (rs + 0.3), n = 1 + ceil(max(0, span) / 10 - 1e-6))
             [for (i = [0 : n - 1]) let (q = n == 1 ? a0 + span / 2 : a0 + i * span / (n - 1))
                 alongu ? [ft_u2x(s, q), (st[2] + st[3]) / 2, "small"] : [ft_u2x(s, (st[4] + st[5]) / 2), q, "small"]],
        // legs: small anchors from just past the stem to just short of the end, about 12 mm apart
        la = [for (l = legs) if (l[1] > 0) let (from = l[0] > 0 ? st[3] : st[2], a = rs + 0.8, b = l[1] - rs - 0.3, span = max(0, b - a),
                                                n = b < a ? 1 : 1 + ceil(span / 12 - 1e-6))
                 for (i = [0 : n - 1]) let (q = b < a ? l[1] / 2 : n == 1 ? (a + b) / 2 : a + i * span / (n - 1))
                     [ft_u2x(s, (us + um) / 2), from + l[0] * q, "small"]],
        nl = len(lf) + len(lb),
        label = str(s > 0 ? "left " : "right ", st[1]))
    [concat([stem], lp), concat(sa, la), st, legs, label, nl == 0 ? "bar" : nl == 2 ? "T" : "L"];
// (ft_stems_t, ft_pads_t: worked out once, in lib/joints_cabinet.scad, as soon as all they need is known)
function ft_pads() = !is_undef(ft_pads_t) ? ft_pads_t : let (fs = ft_feet(), stems = is_undef(ft_stems_t) ? [for (f = fs) ft_stem(f)] : ft_stems_t, pk = ft_pockets(stems))
    [for (st = stems) if (ft_stem_ok(st)) ft_pad(st, stems, pk)];
// outline area (mm²): the rectangles, less each leg's overlap with the stem, less the corner rounds
function ft_pad_area(p) = let (st = p[2], legs = [for (l = p[3]) if (l[1] > 0) l], w = ft_umax() - ft_us())
    (st[5] - st[4]) * (st[3] - st[2]) + w * (len(legs) > 0 ? legs[0][1] : 0) + w * (len(legs) > 1 ? legs[1][1] : 0)
    - (4 - PI) * ft_cr * ft_cr * (4 + len(legs));

function ft_join(l, i = 0) = i >= len(l) ? "" : str(l[i], ft_join(l, i + 1));
// The console report: what each foot became, and why anything is short.
module ft_report() let (pads = ft_pads(), fs = ft_feet(), a0 = PI * 5.5 * 5.5) {
    for (f = fs) let (st = ft_stem(f)) if (!ft_stem_ok(st))
        echo(str("WARNING feet: no ", foot_shape, " foot at the ", st[0] > 0 ? "left " : "right ", st[1], " (y ", f[1], "): its stem would be ",
                 st[5] - st[4], " x ", st[3] - st[2], " mm (", st[6] == "" ? "the band is too short" : st[6], ")"));
    for (p = pads) let (st = p[2], full = st[5] >= ft_umax() - 1e-6)
        echo(str("feet: ", p[4], " (y ", (st[2] + st[3]) / 2, "): ", p[5], ", ", round(ft_pad_area(p)), " mm² (", round(ft_pad_area(p) / a0 * 10) / 10,
                 "x an 11 mm round); stem ", st[5] - st[4], " x ", st[3] - st[2], full ? "" : str(" (cut short by ", st[6], ")"),
                 ft_join([for (l = p[3]) str(l[0] > 0 ? "; leg back " : "; leg forward ", l[1] > 0 ? str(round(l[1] * 10) / 10, " mm") : "left out",
                                     l[2] == "" ? "" : str(" (", l[1] > 0 ? "stopped by " : "", l[2], ")"))]),
                 "; anchors ", len([for (a = p[1]) if (a[2] == "big") 1]), " large + ", len([for (a = p[1]) if (a[2] == "small") 1]), " small"));
}
if (feet && ft_big()) ft_report();

// 3D, in the bottom panel's frame (z0 = its underside). The pad: foot_protrude below, a 0.6 mm 45° chamfer round its tip.
// (it runs 0.01 into the seat, so the two always fuse)
module ft_big_pad(p) translate([0, 0, cab_z0 - panel_t]) for (c = p[0]) hull() {
    translate([0, 0, -foot_protrude]) linear_extrude(eps) ft_rr(c, -0.6);
    translate([0, 0, -foot_protrude + 0.6]) linear_extrude(foot_protrude - 0.6 + 0.01) ft_rr(c);
}
// the seat, from z_lo up (e: radial offset)
module ft_big_seat(p, e = 0, z_lo = -0.1) translate([0, 0, cab_z0 - panel_t + z_lo]) for (c = p[0]) linear_extrude(ft_seat - z_lo) ft_rr(c, e);
module ft_big_anchors(p, e = 0) for (a = p[1]) translate([a[0], a[1], cab_z0 - panel_t + ft_seat]) rotate_extrude($fn = 48) polygon(ft_aprof(a[2], e));
// push-in: a relief hole down the middle of each anchor, from its end (it opens upward as the foot prints pad-down)
module ft_big_relief(p) for (a = p[1]) let (z0 = ft_seat + ft_adepth(a[2]), d = a[2] == "big" ? 3 : 2.2, h = min(a[2] == "big" ? 2.2 : 1.8, ft_adepth(a[2]) - 1))
    translate([a[0], a[1], cab_z0 - panel_t + z0 + 0.01]) mirror([0, 0, 1]) {
        cylinder(d = d, h = h, $fn = 24);
        translate([0, 0, h - 0.01]) cylinder(d1 = d, d2 = 0, h = d / 2, $fn = 24);
    }
// cavity in the panel (both styles): the seat and the anchors
module ft_big_cut(p) { ft_big_seat(p, 0, -0.5); ft_big_anchors(p); }
// printed-in TPU: exactly fills the cavity, plus the pad
module ft_big_printed(p) translate([0, 0, -min(foot_print_gap, 0.02)]) { ft_big_pad(p); ft_big_seat(p, -foot_print_gap); ft_big_anchors(p, -foot_print_gap); }
// push-in TPU foot: the seat and anchors foot_fit oversize, relief holes
// (the oversize seat starts at the panel's face, so nothing stands out beside the pad)
module ft_big_tpu(p) difference() { union() { ft_big_pad(p); ft_big_seat(p, foot_fit, 0); ft_big_anchors(p, foot_fit); } ft_big_relief(p); }
// dimple, as ft_dimple(), built piece by piece (each piece is convex, so each slope is an exact hull)
// How deep the dimples in the top are. The legs of L feet lie over the room in which the sides' click bends (lib/joints_solid.scad: sc_cut): 0.5 of roof has to stay over it, or its threads end in the air.
// In a thin top, or for feet that stand out far, that room gets lower first (sc_up), down to 4.4. Then a pad cannot go in deeper: the page lets such feet stand out no further (configurator/rules.js)
function ft_over_click() = feet && foot_dimples && foot_shape == "L" && panel_t > 5.9 - 1e-6;      // (a thinner top, in old links only, has no room for both: it stays as it was)
function ft_hollow() = ft_over_click() ? min(foot_protrude + 0.3, panel_t - 4.9) : foot_protrude + 0.3;
module ft_big_dimple(p, h = foot_protrude + 0.3) let (s = foot_snap,
                             prof = [[-h, 0.3], [-0.5 - (0.3 + s) - 0.3, 0.3], [-0.8, -s], [0, -s + 0.8], [1, -s + 1.8]])
    translate([0, 0, cab_z1 + panel_t]) for (c = p[0], i = [0 : len(prof) - 2]) hull()
        for (q = [prof[i], prof[i + 1]]) translate([0, 0, q[0]]) linear_extrude(eps) ft_rr(c, q[1]);
function ft_pad_box(p) = [min([for (c = p[0]) c[0]]), max([for (c = p[0]) c[1]]), min([for (c = p[0]) c[2]]), max([for (c = p[0]) c[3]])];

// ---------------------------------------------------------------- hooks for the main file
module feet_bottom_cut() if (ft_solid()) {} else if (ft_big()) { for (p = ft_pads()) ft_big_cut(p); }
    else for (f = ft_feet()) if (feet_style == "printed") ft_anchor_cavity(f); else ft_socket(f);
// the printed-in TPU feet as one part, in the bottom panel's frame (assembly coordinates)
module feet_printed() if (ft_big()) { for (p = ft_pads()) ft_big_printed(p); } else for (f = ft_feet()) ft_printed_foot(f);
module feet_top_cut() if (foot_dimples) { if (ft_big()) { for (p = ft_pads()) ft_big_dimple(p, ft_hollow()); } else for (f = ft_feet()) ft_dimple(f); }
module feet_assembly() if (!ft_solid()) color("#2c2c2c")
    if (feet_style == "printed") feet_printed();
    else if (ft_big()) { for (p = ft_pads()) ft_big_tpu(p); }
    else for (f = ft_feet()) translate([f[0], f[1], cab_z0 - panel_t]) tpu_foot();
// one cabinet's feet: round / square anchor end down, large pads pad-down (load the .3mf / split objects in the
// slicer: one object per foot)
module feet_part(name) if (name == "cabinet_bottom_feet") {
    if (!feet || feet_style != "printed") echo("feet: cabinet_bottom_feet is for feet_style = printed");
    else posed("cabinet_bottom") feet_printed();
} else if (name == "tpu_feet") {
    if (!feet) echo("feet: feet are off");
    else if (ft_solid()) echo("feet: solid feet are part of cabinet_bottom");
    else if (feet_style == "printed") echo("feet: printed feet are part cabinet_bottom_feet, printed with the bottom panel");
    else if (ft_big()) let (pads = ft_pads(), n = len(pads), c = ceil(sqrt(n)), bx = [for (p = pads) ft_pad_box(p)],
                            sx = max([for (b = bx) b[1] - b[0]]) + 5, sy = max([for (b = bx) b[3] - b[2]]) + 5)
        for (i = [0 : n - 1]) translate([(i % c) * sx - bx[i][0], floor(i / c) * sy - bx[i][2], foot_protrude - (cab_z0 - panel_t)]) ft_big_tpu(pads[i]);
    else let (n = len(ft_feet()), c = ceil(sqrt(n)))
        for (i = [0 : n - 1]) translate([(i % c) * (foot_d + 4), floor(i / c) * (foot_d + 4), ft_depth()]) rotate([180, 0, 0]) tpu_foot();
}
