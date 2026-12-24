// Two-lever slider. All flexing happens in the slider bar; the cabinet wall and the drawer side are solid and each carry
// one rigid bump in their groove.
//   front lever: stops the drawer on the slider. Pushed down by thumb through the window, it lets the drawer off.
//   back lever:  stops the slider in the cabinet wall. It clicks in when the slider is pushed in from the front.
// The two bumps run in separate bands, one above the other: the drawer's in the lower band (cut from the slider's drawer
// side), the wall's in the upper band (cut from its wall side). So both levers can start on the bed. The bands are not
// symmetric about the middle, and each is closed at one end, so a slider can't go in backwards, upside down or inside out.
//
// A lever only positions its head. The bump pushes the head, in compression, against the solid web right behind it.
// Levers bend in the plane the slider prints in; the bumps' ramps are upright walls, not stair-stepped slopes.
//
// 2D frame: (slider y, height). Levers are drawn in their own frame: u = from the root toward the stop face,
// n = away from the band, 0 = the band's outer edge. At rest (press = 0) the head reaches ts_p() into the band.
ts_press_f = 0;          // front / back lever: 0 = at rest, 1 = pressed clear (for checks and pictures)
ts_press_b = 0;
ts_hide = false;         // leave the levers out (for checks)
ts_depth = slider_thickness - 1.6;          // depth of both bands (whole layers: the drawer band's roof is a bridge across it)
ts_web = slider_thickness - ts_depth;
ts_round = 5;            // the arm's root end is rounded and sits in a matching socket, so it bears in the middle however the arm tilts
ts_crown = 20;           // and its stop face is slightly crowned, so the bump bears on its middle and not on an edge
ts_fillet = 1.3;         // where the leaf meets the arm
// (full-size print with 0.35 / 0.2 / 1.2: the front lever's head came out fused to its shoulder, the back one's caught on the far wall)
ts_cl = 0.5;             // round the moving levers
ts_abut = 0.3;           // lever to the shoulder that backs it
ts_far = 2.2;            // from the stop face to the opening's far wall: a pressed head swings this way
ts_foot = 0.2; ts_foot_h = 0.4;      // all of these gaps are this much wider in the first two layers, which spread on the bed
ts_bump_d = ts_depth + slider_floor_clear - 0.45;    // bump heights above the groove floors (the drawer band's roof sags a little)
ts_bump_w = ts_depth + slider_floor_clear - 0.25;

// Each lever is a stiff arm, as thick as the slider, on a short flexible leaf. The bump pushes the arm end on, like a
// strut, against a shoulder of the slider beside the leaf. All of b: false = front lever and drawer band, true = back lever and wall band.
// ---- heights: rail, front arm's room, drawer band, rib, wall band, back arm's room, rail
function ts_H0() = groove_w0_of(cur_u()) - 2 * fit;      // the height the levers are laid out for
function ts_sc() = max(0, min(1, (ts_H0() - 16) / 15));
function ts_rail(b) = b ? 1.6 + 1.2 * ts_sc() : 1.4 + 1.4 * ts_sc();
function ts_rib() = 1.0 + 0.6 * ts_sc();
function ts_skew() = 1.2 + 0.6 * ts_sc();                                  // the bands sit this much off a mirror image, so a slider can't go in backwards and upside down
function ts_half(b) = (ts_H0() - ts_rail(false) - ts_rail(true) - ts_rib() - 2 * ts_low - 2 * ts_side
                       + (b ? 1 : -1) * (ts_skew() + ts_rail(false) - ts_rail(true))) / 2;   // lift + arm height
function ts_p_(b) = min(ts_half(b) * (b ? 0.42 : 0.44), 2 * ts_strain * ts_K(ts_L(b)) / 1.2);  // how far the arm reaches into the band
function ts_hh_(b) = min(ts_half(b) - ts_p_(b), 6.5);                          // arm height
function ts_h_(b) = max(1.2, min(1.8, 2 * ts_strain * ts_K(ts_L(b)) / ts_p_(b)));   // leaf height
function ts_n0_(b) = ts_hh_(b) - ts_h_(b);                                    // the leaf runs along the arm's outer edge
function ts_zd1() = ts_known() ? $ts[3] : ts_zd1_();
function ts_zd1_() = -slider_height() / 2 + ts_rail(false) + ts_low + ts_half(false) + ts_side;   // drawer band: inner, outer (lower) edge
function ts_zd0() = ts_known() ? $ts[4] : ts_zd0_();
function ts_zd0_() = ts_zd1() - ts_p(false) - ts_side;
function ts_zw1_() = ts_zd1() + ts_rib();
function ts_zw1() = ts_zw1_() - sk_w();                                   // wall band: inner, outer (upper) edge
function ts_zw0() = ts_known() ? $ts[5] : ts_zw0_();
function ts_zw0_() = ts_zw1_() + ts_p(true) + ts_side;
// ---- along the slider
function ts_low4() = ts_sc() < 0.5;                                        // a 4u drawer's slider: its narrowed ends leave no room for a root near them
function ts_end(b) = ts_deep ? 14 : ts_low4() ? 9 : ts_short ? (b ? 3 : 5) : 6;                                 // from the slider's ends to the levers' roots
function ts_L(b) = ts_short ? (ts_low4() ? 17 : 20.5) : ts_low4() ? 28 : !ts_deep ? 30 : 34;     // lever: root to stop face
function ts_a(L) = L - (ts_short ? min(10, L - 9) : max(8, min(12, L * 0.32)));                          // of which the stiff arm
function ts_ftip() = ts_known() ? $ts[6] : ts_ftip_();
function ts_ftip_() = ts_end(false) + ts_L(false);                                 // the front lever's stop face
function ts_btip() = ts_known() ? $ts[7] : ts_btip_();
function ts_btip_() = gd - ts_end(true) - ts_L(true);                             // the back lever's
ts_free = 0.3;                                                              // play at full opening before the stops touch
function ts_drawer_y() = ts_ftip() + stage + ts_free;                      // the bumps' stop faces, in the drawer and in the wall
function ts_wall_y() = ts_btip() - stage - ts_free;
// ---- bumps: solid length + ramp
ts_ramp = ts_short ? 1.0 : 1.7;                                            // ramp length per mm of height
function ts_bz(b) = ts_p(b) - ts_side;                                     // bump height, across the band
function ts_flat(b) = max(4, min(18, (b ? ts_wall_y() - 5 : gd - 2.5 - ts_drawer_y()) - ts_ramp * ts_bz(b)));
function ts_blen(b) = ts_flat(b) + ts_ramp * ts_bz(b);
// ---- the lever's bend. Lift at the stop face = curvature at the root * K
function ts_K(L) = let (a = ts_a(L), l = L - a) l * l / 2 - pow(l, 3) / (6 * L) + a * (l - l * l / (2 * L));
function ts_slope(b, u, f) = let (m = ts_m(b), v = max(0, min(u, m[5]))) (1 - f) * m[4] * (v - v * v / (2 * m[6]));
function ts_rise(b, u, f) = let (m = ts_m(b), l = m[5], v = max(0, min(u, l))) (1 - f) * m[4] * (v * v / 2 - v * v * v / (6 * m[6])) + max(0, u - l) * ts_slope(b, l, f);
// The sums above, worked out once per drawer (ts_T) and handed on in $ts, with the drawer's units, by in_drawer() and by ts_cut() and ts_levers().
// Everything here asks for them hundreds of times: without this a slider takes ten times as long.
function ts_sums(b) = let (L = ts_L(b), a = ts_a(L), K = ts_K(L), H = ts_half(b), p = min(H * (b ? 0.42 : 0.44), 2 * ts_strain * K / 1.2), hh = min(H - p, 6.5), h = max(1.2, min(1.8, 2 * ts_strain * K / p)))
    [p, hh, h, hh - h, p / K, L - a, L];      // (as ts_p_, ts_hh_, ts_h_ and ts_n0_, each worked out once)
function ts_known() = !is_undef($ts) && $ts[2] == cur_u();
function ts_both() = ts_known() ? $ts : ts_both_();
function ts_both_() = let ($ts = undef, F = ts_sums(false), B = ts_sums(true), z1 = ts_zd1_(), tip = ts_ftip_(), arm = tip - ts_a(F[6]))
    [F, B, cur_u(), z1, z1 - F[0] - ts_side, z1 + ts_rib() + B[0] + ts_side, tip, ts_btip_(), arm, min(arm + 1, max(ts_strap_min, arm - ts_strap_len))];
function ts_m(b) = ts_known() ? $ts[b ? 1 : 0] : ts_sums(b);
function ts_p(b) = ts_m(b)[0];
function ts_hh(b) = ts_m(b)[1];
function ts_h(b) = ts_m(b)[2];
function ts_n0(b) = ts_m(b)[3];
// reference point (u, n) of the pressed (straight) lever -> where it is at press f
function ts_map(b, u, n, f) = ts_put(ts_at(b, u, f), n);
function ts_at(b, u, f) = let (m = ts_m(b), l = m[5], g = (1 - f) * m[4], v = max(0, min(u, l)), t = atan(g * (v - v * v / (2 * m[6]))), ax = m[3] + m[2] / 2)       // at u: [u, height of the axis, sin, cos of the slope, axis at rest]
    [u, ax - (g * (v * v / 2 - v * v * v / (6 * m[6])) + max(0, u - l) * g * (l - l * l / (2 * m[6]))), sin(t), cos(t), ax];
function ts_put(a, n) = [a[0] + (n - a[4]) * a[2], a[1] + (n - a[4]) * a[3]];
// upright faces at rest
function ts_lean(b, n) = -(n - ts_n0(b) - ts_h(b) / 2) * tan(atan(ts_slope(b, 999, 0)));
function ts_nc(b) = (ts_n0(b) + ts_rise(b, ts_L(b) - ts_a(ts_L(b)), 0)) / 2;       // middle of the shoulder
// outlines as lists of points, so that whoever needs one several times works it out once
function ts_head_(b, f, ramp = false) = let (L = ts_L(b), l = L - ts_a(L), hh = ts_hh(b), nc = ts_nc(b), k = ramp ? 32 : 8, s = tan(atan(ts_slope(b, 999, 0))), a = ts_n0(b) + ts_h(b) / 2, p = ts_p(b) / 2, d = ramp ? sk_lead(b) : 0)
    concat([for (i = [0 : k]) let (n = hh * i / k) ts_map(b, L - pow(n - p, 2) / (2 * ts_crown) - (n - a) * s, n, f)],
                   [for (i = [k : -1 : 0]) let (n = hh * i / k) ts_map(b, l + max(min(1, pow(n - nc, 2) / (2 * ts_round)), ramp ? (d - n) * ts_ramp : 0) - (n - a) * s, n, f)]);
function ts_leaf_(b, f) = let (l = ts_L(b) - ts_a(ts_L(b)), n = 16, n0 = ts_n0(b), n1 = n0 + ts_h(b), A = [for (i = [0 : n]) ts_at(b, -1.5 + (l + 4) * i / n, f)]) concat([for (a = A) ts_put(a, n0)], [for (i = [n : -1 : 0]) ts_put(A[i], n1)]);
function ts_arm_(b, f, ramp = false) = [ts_leaf_(b, f), ts_head_(b, f, ramp)];
module ts_arm_2d(b, f, ramp = false, P = undef) let (Q = is_undef(P) ? ts_arm_(b, f, ramp) : P) offset(-ts_fillet) offset(ts_fillet) { polygon(Q[0]); offset(0.6) offset(-0.6) polygon(Q[1]); }
// the room a lever sweeps on its way: [the leaf's pieces, the head] in six steps
function ts_room_(b) = let (l = ts_L(b) - ts_a(ts_L(b)), n = 8, n0 = ts_n0(b), n1 = n0 + ts_h(b), r = 0.01,
        G = [for (i = [0 : 6]) [for (j = [0 : n]) let (a = ts_at(b, l * j / n + (j == n ? 1 : 0), i / 6)) [for (q = [n0, n1]) ts_put(a, q)]]])
    [[for (i = [0 : 5], j = [0 : n - 1]) [for (g = j == 0 ? [G[i][0], G[i][1], G[i + 1][1]] : [G[i][j], G[i][j + 1], G[i + 1][j], G[i + 1][j + 1]], p = g, d = [[r, 0], [0, r], [-r, 0], [0, -r]]) p + d]], [for (i = [0 : 6]) ts_head_(b, i / 6)]];
module ts_lever_room_2d(b, R = undef) let (P = is_undef(R) ? ts_room_(b)[0] : R[0]) offset(-0.5) offset(0.5) offset(ts_cl) for (p = P) hull() polygon(p, [for (i = [0 : 4 : len(p) - 1]) [i, i + 1, i + 2, i + 3]]);      // (at the root all steps start from one point)
// lever frame -> (slider y, height)
module ts_front() translate([ts_ftip() - ts_L(false), ts_zd0()]) mirror([0, 1]) children();
module ts_back() translate([ts_btip() + ts_L(true), ts_zw0()]) mirror([1, 0]) children();
// the web edge behind each head
module ts_backing_2d(b) let (l = ts_L(b) - ts_a(ts_L(b))) difference() {
    translate([l - 6, -ts_p(b) - 1]) square([7.5, ts_p(b) + 1 + ts_map(b, l, ts_n0(b), 0)[1] - 0.3]);
    offset(ts_abut) ts_arm_2d(b, 0);
    translate([l - 0.1, -ts_p(b) - 2]) square(20);        // no horns round the socket
}
module ts_head_room_2d(b, R = undef) {
    let (P = is_undef(R) ? ts_room_(b)[1] : R[1]) difference() { offset(ts_cl) for (i = [0 : 5]) hull() for (j = [i, i + 1]) offset(0.6) offset(-0.6) polygon(P[j]); ts_backing_2d(b); }
    // straight-sided room beyond the stop face
    translate([ts_L(b) - 5, ts_hh(b) - 4 + ts_cl]) rounded_square([5 + ts_far, 4], 1);
    translate([ts_L(b) - 0.5, -ts_p(b)]) square([0.5 + ts_far, ts_p(b) + ts_hh(b) - 1.5]);
}
// ---- the hollow for the thumb. Everything lies inside the slider's own outline: walls, drawer sides, bumps and lock are untouched.
// Beside the front lever the slider is cut down to its inner skin (ts_web), right up through its top edge, so a thumb rests on the skin
// and has most of the lever's thickness to press on. From there one long slope leads up to the front end. The drawer band has no
// roof between the lever and ts_strap(): the thumb slides out along the open band, level with the pressed lever. The roof that is left at
// the front end (a strap, ts_roof thick) ties the lower rail, which carries the lever, to the upper half.
ts_roof = 1.2;
ts_strap_len = 12;       // the strap ends this far in front of the arm (but at ts_strap_min or later)
ts_strap_min = ts_low4() ? 8 : 12;       // the stop on short sliders needs a longer strap
ts_ramp_min = 8;         // the slope from the skin up to the strap is at least this long
ts_pad_top = 0.2;        // the lever's outer face lies this much below the slider's
ts_flank_d = 3.6;        // from this depth outward (beyond the drawer's block) the lever's upper edge slopes down to its outer face. A thumb is
                         // round: it meets a slope with far more skin than a corner, and squeezing the drawer's sides presses the lever too
function ts_flank() = ts_low4() ? 0.85 : 1.1;                              // how steep: drop per mm of depth
function ts_rail_drop() = ts_low4() ? 0 : max(0, min(1.6, ts_n0(false) / 2 - 1.1));       // the rail in front of the lever slopes the same way, as far as the leaf below allows
ts_rib_d = 0.3; ts_rib_p = 3;       // soft scallops along its upper edge: depth, pitch
function ts_arm() = ts_known() ? $ts[8] : ts_arm_c();
function ts_arm_c() = ts_ftip() - ts_a(ts_L(false));
function ts_strap() = ts_known() ? $ts[9] : ts_strap_();
function ts_strap_() = min(ts_arm() + 1, max(ts_strap_min, ts_arm() - ts_strap_len));
function ts_wst_() = sk ? sk_len : ts_wst();
function ts_wst() = ts_wall_y() - ts_blen(true) - 0.5;                     // where the wall band starts
// what is open q above the skin
module ts_hollow_2d(q) let (H = slider_height() / 2, m = ts_depth + ts_roof - ts_web, D = slider_thickness - ts_web, f = q / m, tip = ts_ftip(),
        z = ts_zw0() + (H - ts_zw0()) * q / 2, zt = H - z < 2.1 ? H + 9 : z, s = ts_strap(), y1 = tip + (ts_short ? -3 + 9 * q / D : -5 + 12 * q / D)) {
    if (q < m - 0.01) offset(1.5) offset(-1.5) {
        y0 = s + max(ts_arm() + (ts_short ? 1 : 3) - s, ts_ramp_min) * (1 - f);
        translate([y0, ts_zd1() - 0.4]) square([y1 - y0, zt - ts_zd1() + 0.4]);
    } else {
        z0 = ts_zd0() - min(ts_rail_drop(), 0.4 + 1.1 * (q - m));
        offset(-1.5) offset(1.5) { translate([-9, z0]) square([9 + y1, H + 20 - z0]); translate([-9, H + 1 - (q - m) * 0.4]) square([tip + 40, 20]); }
    }
}
module ts_slot(p, q, d) hull() { translate(p) circle(d = d); translate(q) circle(d = d); }
// Slots along the arms: they make the slicer print the arms as solid walls. The back one also takes a small
// screwdriver or hex key, from inside the empty drawer bay, to lift the lever and pull a slider out.
module ts_arm_slots(b, f) let (L = ts_L(b), l = L - ts_a(L), hh = ts_hh(b), w = b ? max(1.2, min(3.5, hh - 4.3)) : 0.5, e = 2.6 + w / 2, c = b ? 1 : hh < 2.4 ? 0 : hh < 3.6 ? 1 : ceil(hh / 2.7) - 1)
    if (c > 0) for (i = [1 : c]) let (m = hh * i / (c + 1)) ts_slot(ts_map(b, l + e + ts_lean(b, m), m, f), ts_map(b, L - e + ts_lean(b, m), m, f), w);
// and one along the shoulder, for the same reason
module ts_shoulder_slot_2d(b) let (l = ts_L(b) - ts_a(ts_L(b)), n1 = ts_map(b, l, ts_n0(b), 0)[1]) if (n1 > 2.4) ts_slot([l - 2.6, n1 / 2], [2, ts_n0(b) / 2], 0.5);

// all cuts, in the frame (slider y, height, depth from the drawer face)
module ts_cut() {
    $ts = ts_both(); R0 = ts_room_(false); R1 = ts_room_(true);
    d = slider_thickness; fend = sk ? gd - sk_tail : ts_drawer_y() + ts_blen(false) + 0.5; wst = ts_wst_(); e = 1;
    // drawer band: open at the front, closed at the back
    translate([0, 0, -e]) linear_extrude(ts_depth + e) {
        translate([-1, ts_zd0()]) square([fend + 1, ts_zd1() - ts_zd0()]);
        hull() { translate([-1, ts_zd0() - 0.8]) square([1, ts_zd1() - ts_zd0() + (sk ? 0.8 : 1.6)]); translate([-1, ts_zd0()]) square([3, ts_zd1() - ts_zd0()]); }
    }
    // small sliders: the slicer would bridge the roof in front of the arm lengthwise. Shallow recesses split its first
    // layer into short crosswise bars, each resting on solid material at both ends
    if (ts_short || ts_low4()) for (y = [ts_strap() - 4.5 : -6 : 1.5]) translate([y, ts_zd0(), ts_depth - 0.1]) cube([3, ts_zd1() - ts_zd0(), 0.3]);
    // wall band: open at the back, closed at the front
    translate([0, 0, ts_web]) linear_extrude(d) {
        translate([wst, ts_zw1()]) square([gd + 1 - wst, ts_zw0() - ts_zw1()]);
        hull() { translate([gd, ts_zw1() - 0.8]) square([1, ts_zw0() - ts_zw1() + (sk ? 0.8 : 1.6)]); translate([gd - 2, ts_zw1()]) square([3, ts_zw0() - ts_zw1()]); }
    }
    ts_finger_path(R0);
    sk_cut2();
    translate([0, 0, -e]) linear_extrude(d + 2 * e) {
        ts_front() { ts_head_room_2d(false, R0); ts_lever_room_2d(false, R0); ts_shoulder_slot_2d(false); }
        ts_back() { ts_head_room_2d(true, R1); ts_lever_room_2d(true, R1); ts_shoulder_slot_2d(true); }
    }
    translate([0, 0, -e]) linear_extrude(e + ts_foot_h) offset(ts_foot) {
        ts_front() { ts_head_room_2d(false, R0); ts_lever_room_2d(false, R0); }
        ts_back() { ts_head_room_2d(true, R1); ts_lever_room_2d(true, R1); }
    }
}
// in whole layers; all of it faces up in the print
module ts_finger_path(R = undef) {
    d = slider_thickness; H = slider_height() / 2; n = round((d - ts_web) / 0.2); m = round((ts_depth + ts_roof - ts_web) / 0.2); s = ts_strap(); wst = ts_wst_(); band = ts_zd1() - ts_zd0();
    module band_open(y) translate([y, ts_zd0()]) square([ts_ftip() - y, band]);
    // 4u: what is left of the rail between the band and the leaf is only a thin fin in front of the arm. Above the drawer's block it gets a
    // rounded bead, in steps of 45 degrees, so that it is a solid edge for the thumb
    module bead(i) if (ts_low4()) let (v = min(0.6, (i - round((ts_depth - ts_web) / 0.2) + 1) * 0.2, (n - i) * 0.2), a = ts_arm(), z = ts_zd0()) if (v > 0.01)
        polygon([[s - 4, z - 1], [s - 4, z], [s - 1, z + v], [a - 2, z + v], [a + 0.4, z], [a + 0.4, z - 1]]);
    // the hollow, and the band, open from the strap to the lever
    translate([0, 0, 1]) linear_extrude(ts_depth - 1 + 0.01) band_open(s);
    for (i = [0 : n - 1]) translate([0, 0, ts_web + i * 0.2]) linear_extrude(0.2 + (i < n - 1 ? 0.01 : 1)) difference() { union() { ts_hollow_2d(i * 0.2); if (ts_web + i * 0.2 > ts_depth - 0.01) band_open(s); } bead(i); }
    // the rail in front of the lever slopes like the lever's edge
    for (i = [1 : n - 1]) let (z = ts_zd0(), v = min(ts_rail_drop(), (ts_web + (i + 1) * 0.2 - 3.8) * 1.1)) if (v > 0.05 && i < m) translate([0, 0, ts_web + i * 0.2]) linear_extrude(d) polygon([[s, z + 0.1], [s, z], [s + 3, z - v], [ts_arm() + 2, z - v], [ts_arm() + 2, z + 0.1]]);
    // the strap's end slopes
    k = round(ts_roof / 0.2) - 2;
    for (i = [1 : k]) translate([0, 0, d - 0.01 - (n - m + k - i + 1) * 0.2 + 0.01]) linear_extrude(d) translate([s - i, ts_zd0()]) square([i + 1, band + 0.01]);
    // the wall band's closed end slopes up to the front
    if (!sk) for (i = [1 : m - 1]) let (y = wst - (wst - 1.6) * i / m) translate([0, 0, ts_web + i * 0.2]) linear_extrude(d) translate([y, ts_zw1()]) square([wst + 1 - y, ts_zw0() - ts_zw1()]);
    // the edges of the wall band and of the rib beside it, taken off along the whole hollow
    for (i = [0 : m - 1]) translate([0, 0, ts_web + i * 0.2]) linear_extrude(d) intersection() {
        ts_hollow_2d(i * 0.2 + 0.4);
        for (z = concat([[ts_zw0() - 0.1, 0.5]], ts_rib() - sk_w() > 1.4 ? [[ts_zd1() - 0.1, 0.5], [ts_zw1() - 0.4, 0.5]] : [])) translate([-1, z[0]]) square([ts_ftip() + 1, z[1]]);
    }
    // no slivers between the hollow and the openings beside it
    for (i = [0 : m - 1]) translate([0, 0, ts_web + i * 0.2]) linear_extrude(d) intersection() {
        offset(-0.26) offset(0.26) { ts_hollow_2d(i * 0.2); band_open(s); translate([wst, ts_zw1()]) square([gd, ts_zw0() - ts_zw1()]); ts_front() ts_head_room_2d(false, R); }
        translate([s, ts_zd1() - 0.3]) square([ts_ftip() + 2.5 - s, H]);
    }
    // front end: a slope for the thumb coming from the drawer's side
    for (i = [1 : 4]) translate([0, 0, ts_depth + ts_roof - 0.8 + (i - 1) * 0.2]) linear_extrude(d) translate([-1, ts_zd0() - 0.3]) square([1 + i * 0.2, H + 20]);
    for (i = [1 : 7]) translate([0, 0, d - 1.4 + (i - 1) * 0.2]) linear_extrude(d) translate([-1, -H - 1]) square([1 + i * 0.2, H + 1 + ts_zd0()]);
    // the wall band's upper edge behind the hollow, and the face's long edges, where a hand comes over the slider
    for (i = [1 : 3]) translate([0, 0, d - 0.6 + (i - 1) * 0.2]) linear_extrude(d) translate([ts_ftip(), ts_zw0() - 0.5]) square([18, 0.5 + i * 0.2]);
    for (i = [1, 2], u = [-1, 1]) translate([-1, u * H - (u > 0 ? i * 0.2 : 1), d - 0.6 + i * 0.2]) linear_extrude(d) square([ts_ftip() + 20, 1 + (u > 0 ? 0 : i * 0.2)]);
}
module ts_scallops(f) let (L = ts_L(false), u0 = L - ts_a(L) + 2, u1 = L - 1.5, n = floor((u1 - u0) / ts_rib_p), r = 1.8)
    for (i = [0 : n]) ts_front() translate(ts_map(false, (u0 + u1) / 2 + (i - n / 2) * ts_rib_p, -(r - ts_rib_d), f)) circle(r, $fn = 32);
module ts_levers(ff = ts_press_f, fb = ts_press_b) {
    $ts = ts_both(); A = ts_arm_(false, ff, sk);
    d = slider_thickness - 0.4; df = slider_thickness - ts_pad_top; n = round((df - ts_flank_d) / 0.2);
    // the lever's upper edge, where the thumb is: rounded, scalloped, sloped at the front
    module arm(c, i) difference() {
        ts_front() ts_arm_2d(false, ff, sk, A);
        if (i >= 0) let (L = ts_L(false), l = L - ts_a(L)) ts_front() polygon(concat([ts_map(false, l - 1, -9, ff), ts_map(false, l + 0.2, 0, ff)],
            [for (v = [l + 2.7 : 1 : L - 1.6]) ts_map(false, v, c, ff)], [ts_map(false, L - 0.8, c + 0.3, ff), ts_map(false, L + 4, c + 3.5, ff), ts_map(false, L + 4, -9, ff)]));
        if (i >= 4) translate([0, -c]) ts_scallops(ff);
    }
    difference() {
        union() {
            linear_extrude(ts_flank_d + 0.01) arm(0, -1);
            for (i = [0 : n - 1]) translate([0, 0, ts_flank_d + i * 0.2]) linear_extrude(0.2 + (i < n - 1 ? 0.01 : 0)) arm(ts_flank() * (i + 1) * 0.2 + [0, 0.15, 0.45][max(0, i - n + 3)], i);
            linear_extrude(d) ts_back() ts_arm_2d(true, fb, sk);
        }
        translate([0, 0, -1]) { linear_extrude(d + 2) ts_back() ts_arm_slots(true, fb); linear_extrude(1 + ts_depth + 0.4) ts_front() ts_arm_slots(false, ff); }
    }
}
// ---- rigid bumps, in a rail frame: x = along the rail, y = height, z = out of the groove floor
// square stop at `stop`, solid for ts_flat, then an upright ramp; the nose is on the side away from the lever
module ts_bump(b, stop, dir, z_lever, z_far, h) linear_extrude(h)
    polygon([[stop, z_lever], [stop, z_far], [stop + dir * ts_blen(b), z_far], [stop + dir * ts_blen(b), z_far + (z_lever - z_far) * 0.12], [stop + dir * ts_flat(b), z_lever]]);
module ts_drawer_bump() if (sk) sk_rail(false); else translate([0, 0, -eps]) ts_bump(false, ts_drawer_y(), 1, ts_zd0() + ts_side, ts_zd1() - ts_side, ts_bump_d);
module ts_wall_bump() if (sk) sk_rail(true); else translate([0, 0, -eps]) ts_bump(true, ts_wall_y(), -1, ts_zw0() - ts_side, ts_zw1() + ts_side, ts_bump_w);
// one table for each drawer (down here, where everything it needs is known)
ts_T = let (Q = [for (u = du_all) let ($u = u, $ts = undef) ts_both_()]) [for (k = [0 : num_drawers - 1]) Q[du_of[k]]];
