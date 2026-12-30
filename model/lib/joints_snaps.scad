// joint_style = "snaps": panels go together in one fixed order, and each stands firm at once. EXPERIMENTAL, not printed yet. Included by gridfinidrawer.scad.
//
// CABINET: the LEFT wall lies on the table, outside down. BACK, BOTTOM and TOP are pressed down into it, the RIGHT wall closes them. Every panel comes to a wall straight from its inner side.
//   fingers   of the walls: the first thing that touches and what the eye sees. In the back they are as wide and thick as a thumb and stand like the fingers of a box joint: they hold it
//             upright. A flat spring of the panel presses each into a solid V, so nothing rattles, whatever the printer does
//   blocks    of the walls, in top and bottom: T-shaped, so weight, lifting and pushing sideways go through solid shoulders. No hook carries any of it
//   hooks     only those of lib/xany.scad that grab the walls (shape unchanged, test-printed), at every other place. The walls themselves have none
//   lugs      along the back's top and bottom edge: hang top or bottom on them, 1 or 2.5 cm to the right of its place, and push it down: they hold it up and down, front and rear
// DRAWER: BOTTOM, BACK, LEFT, RIGHT, then FRONT: see the end of this file.
js = joint_style == "snaps";
// With the drawer lock the top has to come last and from above: the lock frame hangs in it and its two blades go down into both walls. So that edge keeps the hooks and
// blocks of joint_style = "any": LEFT, BACK, BOTTOM, RIGHT, then (standing) TOP.
js_lid = js && lk_on();
function js_new(e) = js && !(js_lid && e > 0);
function js_hook(i, n) = min(i, n - 1 - i) % 2 == 0;     // which places of an edge have hooks: both ends, then every other one

// ---- blocks. Frame of an edge: u along it, v into the wall, w across the panel, outward
jb_f = 1.6; jb_z = 2.0; jb_t = tan(20);  // the shoulders' reach; the panel's lip under them; they rise outward a little
jb_gu = 0.2; jb_gw = 0.1;               // room beside a block, and between shoulder and lip
jb_ld = 0.9;                            // how much a block starts narrower
jb_a = xa_bw; jb_s = 14.6; jb_sa = 2.5;  // half a hook block's neck; from there to the small block; half its neck
module jb_out(a, h) let (z = jb_z + jb_gw, f = a + jb_f, y = z + jb_f * jb_t) polygon([[-a, -1], [-a, z], [-f, y], [-f, h - 0.4], [0.4 - f, h], [f - 0.4, h], [f, h - 0.4], [f, y], [a, z], [a, -1]]);
module jb_hole(a, h) let (b = a + jb_gu, f = b + jb_f, y = jb_z + jb_f * jb_t) polygon([[-b, -1], [-b, jb_z], [-f, y], [-f, h + xa_bt], [f, h + xa_bt], [f, y], [b, jb_z], [b, -1]]);
module jb_run(v0, v1) translate([0, v1, 0]) rotate([90, 0, 0]) linear_extrude(v1 - v0) children();
module jb_block(a, h) intersection() { xe_along(-20, 20) xw_block_2d(h); union() { for (i = [0 : 7]) jb_run(xw_z0 + i * 0.2 - 0.01, xw_z0 + (i + 1) * 0.2) offset(delta = -jb_ld * (1 - i / 8)) jb_out(a, h); jb_run(xw_z0 + 1.59, 9) jb_out(a, h); } }
module jb_pocket(a, h) intersection() { xe_along(-20, 20) xw_block_2d(h, true); jb_run(-1, 9) jb_hole(a, h); }      // (no wider at its mouth: the thin wall between two of them would end in the air)
function jb_side(q) = q[1] > q[0] ? 1 : -1;

// ---- fingers of the walls, 18 mm long (22 in the back). Both flanks are hollow like a V; the panel has a ridge for each.
// THE BACK: 26 wide and as thick as the back itself, one for every 42 mm of height, side by side like the fingers of a box joint. No thin springs: the back's own tines between them bend a
//   little. Their ridges stand off the middle near the mouth, by turns to the front and to the rear (jr_s), so tines and fingers squeeze each other and nothing can lean or rattle. A nub on
//   every ridge drops into a wider part of the groove when it is home: that is the click.
// TOP AND BOTTOM (from 4 deep, where no foot is near): 16 wide, under the skin. On one side the ridge is part of the panel, on the other it stands on a flat spring with a stop behind it.
//   The spring pushes the finger into the solid V. Its nose rests on a slope of the finger and draws the wall in; pulled too hard it lets go.
jr_b = 13; jr_v = 22; jr_g = 0.3; jr_ga = 0.18; jr_vd = 3;     // the back's: half a finger's width, its length; room beside its flat edges, and in the V; the V's depth
jr_s = 0.3; jr_sv = [-14, -5];         // the ridges' way off the middle, growing from .. to
jr_n = 0.18; jr_nv = [0.8, 1.8]; jr_w = 0.4; jr_wv = 0.3;    // the nub: how much more, from .. to; the groove is this much wider from here on
jr_d = 32; jr_k = 0.6;                  // the slits that let the tines bend: how deep, how wide
jp_v = 18; jp_d = 24;                   // length; how deep the slits go
jp_bw = [2 * jr_b, 16]; jp_top = [panel_t, 6.0]; jp_roof = 6.2; jp_ptop = 5.2;       // [back, top and bottom]: width, upper face; under the skin: the hole's roof, the spring's upper face (1.0 of air: the roof is a bridge)
jp_g = [0.25, 0.5]; jp_ga = [0.1, 0.3];  // room beside a finger's flat edges, and in its V: at the solid ridge, at the spring. (The V always touches first)
function jp_rd(i) = jp_vd + jp_g[i] - jp_ga[i];      // so far a ridge stands out
jp_t = 3.0; jp_s = 1.6;                 // the spring, the slit behind it
jp_vd = 2.2; jp_vt = tan(38);           // depth and slope of the V
jp_n = 0.8; jp_nt = tan(26); jp_nv = -2.6;     // the finger is this much narrower behind the slope, which starts here
jp_h = 1.4; jp_hv = -1.8;               // the nose on the spring: 0.7 bent at rest, 1.1 while the finger passes; where its edge rests
function jp_i(e) = e == 0 ? 0 : 1;
function jp_b(e) = jp_bw[jp_i(e)] / 2;
function jr_r() = jr_b + jr_g;
function jp_wm(e) = e == 0 ? panel_t / 2 : 2.6;
function jp_r(e) = jp_b(e) + jp_g[1] + jp_t + jp_s;            // from the finger's middle to the solid behind the slit
function jp_c(i, n) = xj_mz + (i + 0.5 - n / 2) * gu - (n > 1 && i == n - 1 ? 4 : 2);
// (top and bottom: in the middle between two places, where neither a foot nor a pocket for joining cabinets is near)
jp_tops = true;
function jp_mid(e) = !jp_tops || e == 0 || carry_handle || !js_new(e) || grid_width < 2 ? [] : let (Q = xj_of(e), R = concat(xj_side(e > 0), xj_foot(e > 0), xj_lock(e > 0), e > 0 ? xj_legs : xj_anc)) [for (i = [0 : 1 : len(Q) - 2]) let (c = (Q[i][0] + Q[i + 1][0]) / 2) if (Q[i + 1][0] - Q[i][0] > 38 && len([for (q = R) if (q[0] < c + 11.5 && q[1] > c - 11.5) 1]) == 0) c - 2.4];
function jp_at_(e) = let (n = xj_nz) e == 0 ? [for (i = [0 : n - 1]) jp_c(i, n)] : jp_mid(e);
module jp_places() let (L = jp_at_($e)) for ($i = [0 : 1 : len(L) - 1]) translate([L[$i], 0, 0]) children();
// a finger's section, d: its nose (0 .. 1), n: how much narrower on the spring's side
module jp_sec(d, n = 0) let (b = jp_b($e), t = jp_top[jp_i($e)] - ($e == 0 ? 0 : 1.5 * d), z = 0.02 + 1.6 * d, m = jp_wm($e), h = jp_vd * jp_vt, k = 3.2 * d) difference() {
    polygon([[k - b, z], [b - n - k, z], [b - n - k, t], [k - b, t]]);
    polygon([[-b - 0.01, m - h], [jp_vd - b, m], [-b - 0.01, m + h]]); polygon([[b - n + 0.01, m - h], [b - n - jp_vd, m], [b - n + 0.01, m + h]]); }
// the back's: groove and ridge at a height off the middle
module jr_vee(x, s, d, w = 0) let (m = panel_t / 2, h = d * jp_vt) polygon([[x, m - h - w], [x + s * d, m - w - 0.01], [x + s * d, m + w + 0.01], [x, m + h + w], [x - s * 0.5, m + h + w], [x - s * 0.5, m - h - w]]);
module jr_sec(d, w = 0) let (b = jr_b - 3.2 * d) difference() { polygon([[-b, 0.02 + 1.6 * d], [b, 0.02 + 1.6 * d], [b, panel_t], [-b, panel_t]]); jr_vee(-jr_b, 1, jr_vd, w); jr_vee(jr_b, -1, jr_vd, w); }
module jr_finger() { for (i = [0 : 11]) jb_run(-jr_v + i * 0.4, -jr_v + (i + 1) * 0.4 + 0.01) jr_sec(1 - i / 12);
    jb_run(-jr_v + 4.8, jr_wv + 0.01) jr_sec(0); for (i = [0 : 3]) jb_run(jr_wv + i * 0.2, jr_wv + (i + 1) * 0.2 + 0.01) jr_sec(0, jr_w * (i + 1) / 5); jb_run(jr_wv + 0.79, wt - pb_r) jr_sec(0, jr_w); }
function jr_off(v) = jr_s * max(0, min(1, (v - jr_sv[0]) / (jr_sv[1] - jr_sv[0]))) + jr_n * max(0, min(1, (v - jr_nv[0] + 0.4) / 0.4, (jr_nv[1] + 1.2 - v) / 1.2));
module jr_hole() { let (a = jr_b + jr_g, D = 0.2, o = $i % 2 == 0 ? 1 : -1) { difference() {
        union() { jb_run(-jr_v - 0.6, 30) translate([-a, -1]) square([2 * a, 30]); for (m = [-1, 1]) hull() { jb_run(3.8, 3.81) translate([m * (a - 0.5) - 0.5, -1]) square([1, 30]); jb_run(6, 30) translate([m * (a + 1.7) - 0.5, -1]) square([1, 30]); } }
        for (m = [-1, 1]) let (d = jr_vd + jr_g - jr_ga - 0.35 * 0) { jb_run(-jr_v - 0.7, jr_sv[0]) jr_ridge(m, a, 0, 0); for (v = [jr_sv[0] : D : 3.6]) jb_run(v - 0.005, v + D + 0.005) jr_ridge(m, a, -m * o * jr_off(v + D / 2), max(0, v - 2) * 0.6); } }
    for (m = [-1, 1]) translate([m * (a - jr_k / 2) - jr_k / 2, -jr_d, -1]) cube([jr_k, jr_d - jr_v, 30]); } }
// the tine above a finger and the one below it: off the middle to different sides; c: lower at the mouth
module jr_ridge(m, a, off, c) let (d = jr_vd + jr_g - jr_ga, e = min(d - 0.35, d - c)) if (e > 0.4) translate([0, off]) let (h = d * jp_vt, k = (d - e) * jp_vt, z = panel_t / 2) polygon([[m * a, z - h], [m * (a - e), z - k], [m * (a - e), z + k], [m * a, z + h], [m * (a + 0.5), z + h], [m * (a + 0.5), z - h]]);
module jp_finger() if ($e == 0) jr_finger(); else { let (k = 12, v1 = jp_nv + jp_n / jp_nt) {
        for (i = [0 : 11]) jb_run(-jp_v + i * 0.4, -jp_v + (i + 1) * 0.4 + 0.01) jp_sec(1 - i / 12);
        jb_run(-jp_v + 4.8, jp_nv + 0.01) jp_sec(0);
        for (i = [0 : k - 1]) jb_run(jp_nv + (v1 - jp_nv) * i / k, jp_nv + (v1 - jp_nv) * (i + 1) / k + 0.01) jp_sec(0, jp_n * (i + 0.5) / k);
        jb_run(v1, 0.3) jp_sec(0, jp_n); }
    // its root on the wall's edge, up to the wall's skin (the panel's outer face at the back ends there)
    intersection() { jb_run(0, 9) let (b = jp_b($e), n = jp_n) difference() { translate([-b, -1]) square([2 * b - n, jp_top[jp_i($e)] + 1]); let (m = jp_wm($e), h = jp_vd * jp_vt) { polygon([[-b - 0.01, m - h], [jp_vd - b, m], [-b - 0.01, m + h]]); polygon([[b - n + 0.01, m - h], [b - n - jp_vd, m], [b - n + 0.01, m + h]]); } }
        if ($e == 0) translate([-50, 0, -1]) cube([100, wt - pb_r, panel_t + 1]); else xe_along(-50, 50) xw_block_2d(jp_top[1]); } }
module jp_ridge(x, s, d) let (m = jp_wm($e), h = d * jp_vt) let (q = 1 - 0.35 / d) if (d > 0.4) polygon([[x, m - h], [x + s * d * q, m - h * (1 - q)], [x + s * d * q, m + h * (1 - q)], [x, m + h], [x - s * 0.5, m + h], [x - s * 0.5, m - h]]);
module jp_hole() if ($e == 0) jr_hole(); else let (b = jp_b($e), z1 = $e == 0 ? 20 : jp_roof, a = -b - jp_g[0], c = b + jp_g[1]) difference() {
    union() { jb_run(-jp_v - 0.6, 30) translate([a, -1]) square([c - a, z1 + 1]);
        jb_run(-jp_d, 30) translate([c + jp_t, -1]) square([jp_s, z1 + 1]);
        if ($e != 0) jb_run(-jp_d, 30) translate([c - 0.01, jp_ptop]) square([jp_t + 0.02, z1 - jp_ptop]);
        jb_run(5.5, 30) translate([c - 1, -1]) square([jp_t + 2, z1 + 1]);          // the spring's end stays clear of the wall's skin
        hull() { jb_run(3.8, 3.81) translate([a, -1]) square([1, z1 + 1]); jb_run(6, 30) translate([a - 2.2, -1]) square([1, z1 + 1]); } }
    // the solid ridge; at the mouth it starts from nothing
    jb_run(-jp_v - 0.7, 1.4) jp_ridge(a, 1, jp_rd(0)); for (i = [0 : 5]) jb_run(1.39 + i * 0.4, 1.4 + (i + 1) * 0.4) jp_ridge(a, 1, jp_rd(0) * (1 - (i + 1) / 7));
}
// the spring's ridge and its nose: the same section moved towards the finger
module jp_nose() if ($e != 0) let (c = jp_b($e) + jp_g[1], z1 = $e == 0 ? panel_t : jp_ptop, S = function (v) v < jp_hv ? max(0, jp_h + (v - jp_hv)) : v < 1 ? jp_h : max(0, jp_h - (v - 1) * 0.5), D = 0.2) {
    jb_run(-jp_v, 4) intersection() { jp_ridge(c, -1, jp_rd(1)); translate([-50, 0]) square([100, z1]); }
    if (jp_h > 0) for (v = [-3.4 : D : 5.2]) let (s = S(v + D / 2)) if (s > 0.02) jb_run(v, v + D + 0.005) { translate([c - s, 0]) square([s + 0.5, z1]); jp_ridge(c - s, -1, jp_rd(1)); } }
// solid round them, where top, bottom and back have windows
module js_pad(c, e) translate([c - jp_b(e) - 8, 0, -3]) children();
module js_bottom_solid() for (l = [true, false], c = jp_mid(-1)) let (x = l ? cab_x0 + wt : cab_x1 - wt) translate([x + (l ? -1 : -jp_d - 7), c - jp_b(-1) - 6, cab_z0 - panel_t - 2]) cube([jp_d + 8, jp_b(-1) + jp_r(-1) + 12, panel_t + 4]);
module js_back_solid() for (l = [true, false], c = jp_at_(0)) let (x = l ? cab_x0 + wt : cab_x1 - wt) translate([x + (l ? -1 : -jr_d - 7), back_y0 - 1, c - jr_b - 10]) cube([jr_d + 8, panel_t + 2, 2 * jr_b + 20]);

// ---- lugs between back and top or bottom. Section (a, w): a to the rear from the back's inner face, w up (or down) from the panel's
jl_l = 11; function jl_t() = len(jp_mid(1)) + len(jp_mid(-1)) > 0 ? 25 : 11.5;      // their length; how far the panel is pushed home (clear of the walls' posts, or of their blocks)
jl_g = 0.15; jl_m = 3;                  // how far off to the right it may be when it is hung on
function jl_x(top) = [for (x = [gw - (jl_t() > 20 ? 16 : 0) - (top ? 21 : 31) : -84 : jl_t() > 20 ? 14 : 0.5]) x];        // (top and bottom: other places, so neither fits the other's edge)
module jl_lug_2d() polygon([[0, 2.4], [2.3, 2.4], [2.3, 3.5], [4.3, 3.5], [4.3, -1], [6.2, -1], [6.2, 5.0], [5.2, 6], [1.1, 6], [0, 4.9]]);
module jl_tongue_2d() polygon([[-1, 0], [3.9, 0], [3.9, 3.0], [3.7, 3.2], [2.7, 3.2], [2.5, 3.0], [2.5, 2.4 - jl_g], [-1, 2.4 - jl_g]]);
module jl_line_b(g) xe_line_b(panel_t, panel_t, 0, g);
jl_e = 0.12;                            // each side of the 45 degree seam
module jl_top_cut(top) { xe_along(cab_x0 - 1, cab_x1 + 1) jl_line_b(jl_e);
    for (x = jl_x(top)) { xe_along(x - jl_t() - jl_m - 0.4, x + jl_l + 0.35) translate([-0.3, -1]) square([6.8, 7.4]);
        hull() for (k = [0, 1]) xe_along(x - jl_t() - jl_m - 0.4 - k * 1.2, x - 0.4 + k * 0.3) translate([-0.3 - k * 1.2, -0.01 - (k ? 0 : -1.2)]) square([5, 0.01]); } }
module jl_top_add(top) for (x = jl_x(top)) { xe_along(x, x + jl_l) jl_tongue_2d(); xe_along(x - 0.02, x + jl_l + 0.4) translate([-0.4, 0]) square([0.4, 2.4 - jl_g]); }
// (the back: its edge frame is the other way round: v up, w to the rear)
module jl_back_cut(top) { xe_swap() xe_along(cab_x0 - 1, cab_x1 + 1) difference() { translate([-1, -0.01]) square([60, 60]); polygon([[jl_e, 0], [60, 60 - jl_e], [60, -1], [-1, -1], [-1, 0]]); }
    for (x = [cab_x0 - 1, cab_x1 - wt + xw_sk - xw_end]) translate([x, 0.01, -1]) cube([wt - xw_sk + xw_end + 1, 20, 20]);      // (the corner is the wall's)
    for (x = jl_x(top)) xe_swap() xe_along(x - 0.35, x + jl_l + jl_t() + jl_m + 0.5) translate([-1, -0.2]) square([5.3, 20]); }
module jl_back_add(top) for (x = jl_x(top)) xe_swap() { xe_along(x, x + jl_l - 1.5) jl_lug_2d(); for (i = [0 : 4]) xe_along(x + jl_l - 1.6, x + jl_l - 1.5 + 0.3 * (i + 1)) offset(delta = -0.12 * (i + 1)) jl_lug_2d(); }

// ---- what the walls, top, bottom and back get (called from lib/joints_cabinet.scad)
module js_each() if ($e != 0) let (Q = xj_of($e), n = len(Q)) for (i = [0 : 1 : n - 1]) let ($q = Q[i], $hk = js_hook(i, n), $c = xc_p(Q[i][2][0]), $bh = Q[i][2][1]) children();
module js_wall_cut() { xw_edges() if (js_new($e)) js_each() if ($hk) xe_at($q[0]) xa_socket($c, hang = true, droop = xw_droop);
    xw_edges() if (js_new($e) && $e != 0) jp_places() translate([jp_b($e) + 0.1, -1, -0.25]) cube([jp_t + jp_s, 7, 1]); }      // (the springs slide over the wall's edge without touching it)
module js_wall_add() if ($xt < 2) xw_edges() if (js_new($e)) { js_each() { xe_at($q[0]) difference() { jb_block(jb_a, $bh); if ($hk) xa_socket($c, hang = true, droop = xw_droop); }
        if ($e != 0 && js_small($e, $q)) xe_at($q[0] + jb_side($q) * jb_s) jb_block(jb_sa, $bh); }
    jp_places() jp_finger(); }
module js_panel_cut(e) { js_each() { xe_at($q[0]) { jb_pocket(jb_a, $bh); if ($hk) xa_own_cut($c, hi = $c[5] + 0.4, v1 = $c[2]); }
        if (e != 0 && js_small(e, $q)) xe_at($q[0] + jb_side($q) * jb_s) jb_pocket(jb_sa, $bh); }
    jp_places() jp_hole(); }
module js_panel_add(e) xp_walls(e) { js_each() if ($hk) xe_at($q[0]) xa_tines($c, ph = $c[5] + 0.41); if ($xt < 2 && !js_noprong) jp_places() jp_nose(); }
js_noprong = false;                     // (the checks: springs left out, they are reckoned with as springs)
function js_small(e, q) = let (u = q[0] + jb_side(q) * jb_s) len([for (c = jp_mid(e)) if (abs(c - u) < 15) 1]) == 0;       // (a post stands there instead)

// ---- DRAWER. BOTTOM, then BACK, then LEFT and RIGHT (straight from the side), then FRONT.
// The bottom's blocks have the same outlines as ever (lib/panel_keys.scad), without squash ribs. Over them each wall has a flat spring as long as three fingers are wide, cut free by a
// slit that hides behind the bottom's edge. A low hump in its middle presses the block down: no play between a wall and the bottom, on any printer.
// The bottom lies 2.5 mm lower than the walls when all stand on a table. The blocks' noses and the slanted lower lips of their pockets lift it by themselves.
jd_h = min(9, floor_t - fl_z0 - 3.25);         // the blocks' height
jd_c = 0.35;                            // from there to the spring
jd_t = 1.5; jd_slit = 0.75; jd_L = 34;  // the spring's thickness, the slit over it, its length
jd_hump = 0.35;                         // how far the hump bends it at rest; 0.5 while the block passes under it
jd_step = 3.2;                          // the block's top is 0.8 lower up to here: its edge comes to rest on the hump's rear slope, which draws the wall on
jd_n = 1.5; jd_ns = 2.0; jd_nt = 0.8;   // the nose: length and rise, narrower on either side, lower
jd_lip = floor_rise < side_drop + 0.01 && !covered_drawers && !low_on ? 1.4 : 0.4;        // the lower lip slants down by this much
jd_fl = 1.2;                            // the pockets' mouths
function jd_lines(n) = n > 1 ? [for (k = [1 : n - 1]) if (min(k, n - k) % 2 == 1) k * gu] : [gu / 2];      // the grid lines with hooks: the first, the last, every other between
module jd_block(b) let (h = jd_h, r = gb_r, n = jd_n) difference() { gb_loft([[-0.5, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [jd_step, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [r - n, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [r, kp_sec(b[0] + jd_ns, b[1] - jd_ns, b[2] > 0 ? b[2] - 1 : 0, b[3] > 0 ? b[3] - 1 : 0, n, h - jd_nt)]]); if ($e_n > 1) translate([b[0] - 1, 0.5, h - 0.8]) cube([b[1] - b[0] + 2, jd_step - 0.5, 2]); }
module jd_pocket(b) let (H = jd_h + jd_c, f0 = b[5] > kp_fo ? jd_fl : b[5], f1 = b[6] > kp_fo ? jd_fl : b[6], P = kp_psec(b[0], b[1], b[2], b[3], H)) {
    gb_loft([[-1, kp_psec(b[0], b[1], b[2], b[3], H, f0, f1)], [0, kp_psec(b[0], b[1], b[2], b[3], H, f0, f1)], [1.2, P], [gb_d, P]]);
    hull() for (v = [[-1, jd_lip], [0, jd_lip], [jd_lip, 0]]) translate([b[0] + max(b[2], 0.3), v[0], -gb_b - v[1]]) cube([b[1] - b[0] - max(b[2], 0.3) - max(b[3], 0.3), 0.01, 1]); }
// the springs of an edge: [middle, half length, thickness, hump]
function jd_springs(e, n) = n == 1 ? [[gu / 2, 19, 1.6, 0]] : [for (k = [0 : n - 1]) if ((n < 5 && e > 0) || (e > 0 ? min(k, n - 1 - k) % 2 == 0 : k == 0 || k == n - 1)) let (one = kp_kind(e, n, k) == 1, c = one ? gu / 2 + (e == 2 && k == 0 ? 3 : 0) : k == n - 1 ? (kp_2[0] + kp_2[1]) / 2 : gu - (kp_2[0] + kp_2[1]) / 2) [k * gu + c, jd_L / 2, jd_t, jd_hump]];
function jd_humps(e, n) = n == 1 ? let (q = kp_cell(kp_kind(e, 1, 0), true, true, 0, 0, gb_r), i = len(q) > 2 ? 1 : 0, c = (q[i][0] + q[i][1]) / 2) [c, gu - c] : [for (s = jd_springs(e, n)) s[0]];
module jd_blk(e, n, p) translate([0, 0, fl_z0]) { let (E = kp_edge(e, n)) if (!p) for (b = E) let ($e_n = n) jd_block(b); else {
    difference() { union() { for (b = E) jd_pocket(b); for (s = jd_springs(e, n)) translate([s[0] - s[1], -1, jd_h + jd_c + s[2]]) { cube([2 * s[1], 1 + gb_d, jd_slit]); } }
        if (n > 1 && jd_hump > 0) for (x = jd_humps(e, n)) let (z = jd_h + jd_c, d = jd_c + jd_hump, p = d + 0.15) translate([x - 4, 0, z]) rotate([90, 0, 90]) linear_extrude(8) polygon([[0.5, 0.1], [0.5, 0], [1.5, -p], [jd_step - 0.65, -p], [jd_step - 0.65 + p / 0.466, 0], [jd_step - 0.65 + p / 0.466, 0.1]]);
        if (n == 1) for (x = jd_humps(e, n)) let (z = jd_h + jd_c, d = jd_c + (jd_hump > 0 ? 0.2 : -0.35)) if (d > 0) hull() { translate([x - 3.5, 0.6, z]) cube([7, gb_d, 0.02]); translate([x - 1.5, 2.2, z - d]) cube([3, gb_d - 2.2, d]); } } } }
// the back's ends: solid blocks in closed pockets of the sides. The strip behind them carries what pushes the back rearward; their hooks are not needed any more
jd_rear = 2.2; jd_e = 0.15;             // that strip; room in front of and behind a block
module jd_ends() for (b = xk_b()) let (h = xk_bh(b[1]), y1 = bt - jd_rear - jd_e) { translate([-1.2, gd, b[0]]) cube([1.7, y1, h]); hull() { translate([-1.2, gd, b[0]]) cube([0.1, y1, h]); translate([-xk_pr, gd, b[0] + 0.9]) cube([0.1, y1 - 0.9, h - 1.8]); } }
module jd_holes() let (B = xk_b()) for (i = [0 : len(B) - 1]) translate([0, gd - jd_e, B[i][0] - xd_e]) let (h = xk_bh(B[i][1]) + 2 * xd_e, d = bt - jd_rear + jd_e) { translate([-xk_pd, 0, 0]) cube([xk_pd + 1, d, h]); hull() { translate([-0.9, 0, 0]) cube([0.1, d, h]); translate([0, -0.6, -0.4]) cube([0.1, d + 1.2, h + 0.8]); } }
// the sides' ribs in the front (lib/joints_drawer.scad, xy_keys): longer than the hooks, so they find their pockets first
js_xr = 6.9; js_xd = 7.5; js_xh = 6.4;  // their reach, their pockets' depth, the depth of the hooks' sockets
// The tallest rib is pressed inward by an upright flat spring of the front, hidden behind the side: the front sits tight on both sides and does not nod. Same step and hump as on the bottom
jf_t = 1.2; jf_c = 0.3; jf_s = 0.7; jf_d = 0.35; jf_L = 14;         // thickness; from the rib to the spring; the slit behind it; how far it is bent at rest; half its length
function jf_q() = let (Q = xy_z(), m = max([for (q = Q) q[1] - q[0]])) [for (q = Q) if (q[1] - q[0] >= m - 1e-6) q][0];
function jf_z(q) = let (c = (q[0] + q[1]) / 2, a = face_z0 + 3.5, b = face_z0 + drawer_face_height() - 3.5) [max(a, c - jf_L), min(b, c + jf_L)];
module js_front_cut() let (q = jf_q(), z = jf_z(q), x = -xh_t - 0.2) for (k = [[x - jf_t - jf_s, jf_s], [x - 0.01, 0.6]]) translate([k[0], -js_xd, z[0]]) cube([k[1], js_xd + 1, z[1] - z[0]]);
module js_front_hump() if (jd_hump > 0) let (q = jf_q(), c = (q[0] + q[1]) / 2, l = min(3, (q[1] - q[0]) / 2 - 0.2), x = -xh_t - 0.2, p = jf_c + jf_d + 0.15) translate([x, 0, c - l]) linear_extrude(2 * l) polygon([[-0.1, -0.5], [0, -0.5], [p, -1.5], [p, -jd_step + 0.65], [0, -jd_step + 0.65 - p / 0.466], [-0.1, -jd_step + 0.65 - p / 0.466]]);
module js_rib(w, q) difference() { js_rib0(w, q); if (q == jf_q()) translate([-w - 1, -jd_step, q[0] - 1]) cube([1.8, jd_step + 0.01, q[1] - q[0] + 2]); }
module js_rib0(w, q) let (h = q[1] - q[0], e = min(1.2, max(0, (h - 1.2) / 2))) hull() { translate([-w, -js_xr + 2.6, q[0]]) cube([w, js_xr - 1.1, h]); translate([-max(1.2, w - 1.2), -js_xr, q[0] + e]) cube([max(0.8, w - 2.0), 0.1, h - 2 * e]); }
module js_rib_hole(w, q) { translate([-w - 0.2, -js_xd, q[0] - xy_e]) cube([w + 0.35, js_xd + 1, q[1] - q[0] + 2 * xy_e]); hull() { translate([-w - 0.2, -0.9, q[0] - xy_e]) cube([w + 0.35, 1, q[1] - q[0] + 2 * xy_e]); let (o = q == jf_q() ? 0.2 : 1.2) translate([-w - o, -0.01, q[0] - xy_e - 0.5]) cube([w + o + 0.25, 1, q[1] - q[0] + 2 * xy_e + 1]); } }
// ---- taking it apart: a small clip for every pair of hooks. Its two wedges go in from inside, between a hook's head and the panel, press the pair together and stay there by themselves.
// With a clip in every pair of a wall (or of a drawer's front) the panel comes off by hand; the springy tongues only click back. The bottom's hooks in the drawer have their holes underneath, as before
module js_clip(S, g, h, go) let (o = S + g - 0.05, z = min(h - 0.3, 4.3)) { linear_extrude(1.1) for (m = [0, 1]) mirror([m, 0]) polygon([[o, -0.01], [o, z - 0.4], [o - 0.25, z], [S - 0.35, z], [S - go - 0.1, z - 2.6], [S - go - 0.1, -0.01]]);
    translate([-S - 1.5, -13, 0]) cube([2 * S + 3, 13, 1.1]); translate([-S - 1.5, -13, 0]) cube([2 * S + 3, 8, 3]); }
module js_clips() { for (i = [0 : 5]) translate([(i % 3) * 15, floor(i / 3) * 21, 0]) js_clip(xa_S(xc_p0), xa_x, 4.8, xa_b - xa_fit + 0.1); let (c = xh_c(5)) for (i = [0 : 3]) translate([47 + (i % 2) * 17, floor(i / 2) * 21, 0]) js_clip(xf_S(c), xf_x, xh_t - 1.5, xf_b - xc_fit + 0.1); }

// for the checks: where the hooks and springs are: [kind, place, the way the outer part leaves, ...]
if (js_say) { for (l = [true, false]) let (x = l ? cab_x0 + wt : cab_x1 - wt, V = l ? -1 : 1) for (e = [1, -1, 0]) let (Q = xj_of(e), n = len(Q), P = e > 0 ? "cabinet_top" : e < 0 ? "cabinet_bottom" : "cabinet_back", S = l ? "cabinet_side_left" : "cabinet_side_right")
        { for (i = [0 : 1 : n - 1]) { if (!js || (js_hook(i, n) && e != 0)) echo("HOOK", P, S, e == 0 ? [x + V * 5, back_y0 + 2.4, Q[i][0]] : [x + V * 5, Q[i][0], (e > 0 ? cab_z1 : cab_z0) + e * 2.4], [V, 0, 0]);
            if (!js) echo("HOOK", P, S, e == 0 ? [x + V * 3, back_y0 + 4, Q[i][1]] : [x + V * 3, Q[i][1], (e > 0 ? cab_z1 : cab_z0) + e * 4], e == 0 ? [0, -1, 0] : [0, 0, -e]); }
          if (js && js_new(e) && e != 0) for (c = jp_at_(e)) echo("VEE", P, S, e == 0 ? [x - V * 1.8, back_y0 + jp_wm(0), c + jp_b(0)] : [x - V * 1.8, c + jp_b(e), (e > 0 ? cab_z1 : cab_z0) + e * jp_wm(e)], [V, 0, 0], e == 0 ? [0, 0, -1] : [0, -1, 0], e == 0 ? [0, 1, 0] : [0, 0, e]); }
    if (!js) for (t = [1, -1], q = [t > 0 ? xj_kt : xj_kb], P = [t > 0 ? "cabinet_top" : "cabinet_bottom"]) { for (x = q[0]) echo("HOOK", "cabinet_back", P, [x, back_y0 + 2.4, (t > 0 ? cab_z1 : cab_z0) + t * 4], [0, 0, t]); for (x = q[1]) echo("HOOK", P, "cabinet_back", [x, back_y0 + 4, (t > 0 ? cab_z1 : cab_z0) + t * 2.4], [0, 1, 0]); }
    for (y = xj_dy, r = [0, 1]) echo("FHOOK", "drawer_floor", r ? "drawer_side_right" : "drawer_side_left", [r ? gw + 4 : -4, y, 1.6], [r ? 1 : -1, 0, 0]);
    for (x = xj_dx, r = [0, 1]) echo("FHOOK", "drawer_floor", r ? "drawer_back" : "drawer_face", [x, r ? gd + 4 : -4, 1.6], [0, r ? 1 : -1, 0]);
    for (q = xd_face_z(), r = [0, 1]) echo("FHOOK", r ? "drawer_side_right" : "drawer_side_left", "drawer_face", [r ? gw + 1.5 : -1.5, -4, q[0]], [0, -1, 0]);
    for (b = xk_b(), r = [0, 1]) { echo("ARM", "drawer_back", r ? "drawer_side_right" : "drawer_side_left", [r ? gw + 1.6 : -1.6, gd + 2.7, b[0] + xk_a(b[1]) - 2], [r ? 1 : -1, 0, 0]); if (!js) echo("FHOOK", r ? "drawer_side_right" : "drawer_side_left", "drawer_back", [r ? gw + 1.5 : -1.5, gd + 4, b[0] + xk_bh(b[1]) / 2], [0, 1, 0]); }
    if (js) echo("FINGERS", jp_at_(0), 2 * jr_b, cab_z0, cab_z1);
    if (js) { for (r = [0, 1]) let (q = jf_q()) echo("FBAR", r ? "drawer_side_right" : "drawer_side_left", "drawer_face", [r ? gw + 4.4 : -4.4, -3.4, (q[0] + q[1]) / 2], [0, -1, 0], [r ? 1 : -1, 0, 0]);
        for (s = jd_springs(2, grid_depth), r = [0, 1]) echo("BAR", "drawer_floor", r ? "drawer_side_right" : "drawer_side_left", [r ? gw + 3.4 : -3.4, s[0], fl_z0 + jd_h], [r ? 1 : -1, 0, 0]);
        for (e = [0, 1], s = jd_springs(e, grid_width)) echo("BAR", "drawer_floor", e ? "drawer_back" : "drawer_face", [s[0], e ? gd + 3.4 : -3.4, fl_z0 + jd_h], [0, e ? 1 : -1, 0]); } }
js_say = false;
