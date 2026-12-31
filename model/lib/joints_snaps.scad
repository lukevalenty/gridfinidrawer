// joint_style = "snaps": panels go together in one fixed order, and each stands firm at once. EXPERIMENTAL, not printed yet. Included by gridfinidrawer.scad.
//
// CABINET: the LEFT wall lies on the table, outside down. BACK, BOTTOM and TOP are pressed down into it, the RIGHT wall closes them. Every panel comes to a wall straight from its inner side.
//   fingers   of the walls: the first thing that touches and what the eye sees. In the back they are as wide and thick as a thumb and stand like the fingers of a box joint
//   blocks    of the walls, in top and bottom: T-shaped, so weight, lifting and pushing sideways go through solid shoulders. No hook carries any of it
//   latches   top and bottom grab the walls with flat tongues of their inner skin, 12 wide, each with one blunt tooth. No thin springs
//   lugs      along the back's top and bottom edge: hang top or bottom on them, 1 or 2.5 cm to the right of its place, and push it down: they hold it up and down, front and rear
// DRAWER: BOTTOM, BACK, LEFT, RIGHT, then FRONT: see the end of this file.
js = joint_style == "snaps";             // the drawer's joints of this file
jc = js || joint_style == "mixed" && mixed_cabinet;      // the cabinet's
// NOTHING IN A CLOSED JOINT STAYS BENT: PLA slowly gives way. Latches, nubs and the drawer's sides bend only while a part goes on, then they rest free. What holds firm is solid on solid.
// js_fit: how tight, in mm on every face. 0: goes together even if a printer prints every face 0.15 too fat. 0.05: up to 0.10 too fat. More is firmer.
// Print the part "fit_gauge" once: the tightest slot the finger still slides into by hand tells the number (one to six dots: 0, 0.025, 0.05, 0.075, 0.10, 0.125)
js_fit = 5 / 100;                      // (0 to 0.14. Written as a sum so that it is no setting of the page yet. To make it one: add it at the end of SETTINGS in configurator/sharecode.js)
function jg2() = 0.30 - 2 * js_fit;     // room between two faces that both print as outlines
function jg1() = 0.15 - js_fit;         // ... where one of the two is a layer, which comes out true
// With the drawer lock the top has to come last and from above: the lock frame hangs in it and its two blades go down into both walls. So that edge keeps the hooks and
// blocks of joint_style = "any": LEFT, BACK, BOTTOM, RIGHT, then (standing) TOP.
js_lid = jc && lk_on();
function js_new(e) = jc && !(js_lid && e > 0);
mjc = jc && !js;                        // the cabinet of joint_style = "mixed": wider latches, and as many as it takes to hold a side at least as well as the hooks of joint_style = "any" do
function js_hook(i, n) = min(i, n - 1 - i) % 2 == 0;     // which places of an edge have hooks: both ends, then every other one
// mixed: the places with a latch. A side pulled off (calculated): a hook of "any" 117 N, a latch 720, a finger of the back lets go at 75
mj_XA = 117; mj_LA = 700; mj_FI = 75;
function mj_need() = 2 * mj_XA * (len(xj_wb) + (js_lid ? 0 : len(xj_wt)) + len(xj_wk)) - mj_FI * xj_nz;       // (with a lock the top keeps its hooks: the same on both sides)
function mj_n(e) = let (t = max(js_lid ? 2 : 4, ceil(mj_need() / mj_LA - 0.02)), o = js_lid ? 0 : mj_room(-e)) max(2, ceil(t / (js_lid ? 1 : 2)), t - o);      // where one of the two edges has no room for its half, the other takes more
function mj_room(e) = let (Q = e > 0 ? xj_wt : xj_wb) len([for (q = Q) if (jh_ok(e, q)) 1]);
function mj_rank(i, n) = let (o = min(i, n - 1 - i)) o == 0 ? i / 1000 : (o % 2 == 0 ? 1 : 2) + abs(i - (n - 1) / 2) / 100 + i / 1000;      // first the ends, then every other, then the rest
function js_hk(e, i, n, q) = mjc ? len([for (k = mj_pick[e > 0 ? 1 : 0]) if (k == i) k]) > 0 : js_hook(i, n) && jh_ok(e, q);

// ---- blocks. Frame of an edge: u along it, v into the wall, w across the panel, outward
jb_f = 1.6; jb_z = 2.0; jb_t = tan(20);  // the shoulders' reach; the panel's lip under them; they rise outward a little
jb_gu = jg2(); jb_gw = jg1();               // room beside a block, and between shoulder and lip
jb_ld = 0.9;                            // how much a block starts narrower
jb_a = xa_bw; jb_s = 14.6; jb_sa = 2.5;  // half a hook block's neck; from there to the small block; half its neck
module jb_out(a, h) let (z = jb_z + jb_gw, f = a + jb_f, y = z + jb_f * jb_t) polygon([[-a, -1], [-a, z], [-f, y], [-f, h - 0.4], [0.4 - f, h], [f - 0.4, h], [f, h - 0.4], [f, y], [a, z], [a, -1]]);
module jb_hole(a, h) let (b = a + jb_gu, f = b + jb_f, y = jb_z + jb_f * jb_t) polygon([[-b, -1], [-b, jb_z], [-f, y], [-f, h + xa_bt], [f, h + xa_bt], [f, y], [b, jb_z], [b, -1]]);
module jb_run(v0, v1) translate([0, v1, 0]) rotate([90, 0, 0]) linear_extrude(v1 - v0) children();
module jb_block(a, h) intersection() { xe_along(-20, 20) xw_block_2d(h); union() { for (i = [0 : 7]) jb_run(xw_z0 + i * 0.2 - 0.01, xw_z0 + (i + 1) * 0.2) offset(delta = -jb_ld * (1 - i / 8)) jb_out(a, h); jb_run(xw_z0 + 1.59, 9) jb_out(a, h); } }
module jb_pocket(a, h) intersection() { xe_along(-20, 20) xw_block_2d(h, true); jb_run(-1, 9) jb_hole(a, h); }      // (no wider at its mouth: the thin wall between two of them would end in the air)
function jb_side(q) = q[1] > q[0] ? 1 : -1;

// ---- fingers of the walls, 18 mm long (22 in the back). Both flanks are hollow like a V; the panel has a ridge for each.
// THE BACK: 26 wide and as thick as the back itself, one for every 42 mm of height, side by side like the fingers of a box joint. Slits let the back's tines between them give way a little
//   while a nub on every ridge passes the groove; then it lies free in a wider part of it. That is the click, and it keeps the wall from sliding off.
// TOP AND BOTTOM (from 4 deep, where no foot is near): 16 wide, under the skin, solid all round: a long lever, nothing that moves.
jr_b = 13; jr_v = 22; jr_ga = jg2(); jr_g = jr_ga + 0.12; jr_vd = 3;     // the back's: half a finger's width, its length; room beside its flat edges, and in the V; the V's depth
jr_n = 0.5; jr_nv = [1.3, 2.2]; jr_w = 0.42; jr_wv = 0.5;    // the nub: how far off the ridge, from .. to; the groove is this much wider from here on, so the nub rests free
function jr_d() = min(xj_nz == 1 ? 28 : 40, gw / 2 + 5); jr_k = 0.6;                  // the slits that let the tines bend: how deep, how wide
jp_v = 18; jp_d = 24;                   // length; how deep the slits go
jp_bw = [2 * jr_b, 16]; jp_top = [panel_t, 6.0]; jp_roof = 6.2;       // [back, top and bottom]: width, upper face; the hole's roof under the skin
jp_vd = 2.2; jp_vt = tan(38);           // depth and slope of the V
jp_ga = jg2(); jp_g = jp_ga + 0.12;   // room in the V, and beside a finger's flat edges (the V touches first)
function jp_i(e) = e == 0 ? 0 : 1;
function jp_b(e) = jp_bw[jp_i(e)] / 2;
function jr_r() = jr_b + jr_g;
function jp_wm(e) = e == 0 ? panel_t / 2 : 2.6;
function jp_c(i, n) = xj_mz + (i + 0.5 - n / 2) * gu - (n > 1 && i == n - 1 ? 4 : 2);
// (top and bottom: in the middle between two places, where neither a foot nor a pocket for joining cabinets is near)
jp_tops = true;
function jp_mid(e) = !jp_tops || e == 0 || carry_handle || !js_new(e) || grid_width < 2 ? [] : let (Q = xj_of(e), R = concat(xj_side(e > 0), xj_foot(e > 0), xj_lock(e > 0), e > 0 ? xj_legs : xj_anc)) [for (i = [0 : 1 : len(Q) - 2]) let (c = (Q[i][0] + Q[i + 1][0]) / 2) if (Q[i + 1][0] - Q[i][0] > 38 && len([for (q = R) if (q[0] < c + 11.5 && q[1] > c - 11.5) 1]) == 0) c];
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
    jb_run(-jr_v + 4.8, jr_wv + 0.01) jr_sec(0); for (i = [0 : 3]) jb_run(jr_wv + i * 0.1, jr_wv + (i + 1) * 0.1 + 0.01) jr_sec(0, jr_w * (i + 1) / 5); jb_run(jr_wv + 0.39, wt - pb_r) jr_sec(0, jr_w); }
function jr_off(v) = jr_n * max(0, min(1, (v - jr_nv[0] + 0.4) / 0.4, (jr_nv[1] + 1.2 - v) / 1.2));
module jr_hole() { let (a = jr_b + jr_g, D = 0.2, o = $i % 2 == 0 ? 1 : -1) { difference() {
        union() { jb_run(-jr_v - 0.6, 30) translate([-a, -1]) square([2 * a, 30]); for (m = [-1, 1]) hull() { jb_run(3.8, 3.81) translate([m * (a - 0.5) - 0.5, -1]) square([1, 30]); jb_run(6, 30) translate([m * (a + 1.7) - 0.5, -1]) square([1, 30]); } }
        for (m = [-1, 1]) let (d = jr_vd + jr_g - jr_ga - 0.35 * 0) { jb_run(-jr_v - 0.7, jr_nv[0] - 0.4) jr_ridge(m, a, 0, 0); for (v = [jr_nv[0] - 0.4 : D : 3.6]) jb_run(v - 0.005, v + D + 0.005) jr_ridge(m, a, -m * o * jr_off(v + D / 2), max(0, v - 2) * 0.6); } }
    for (m = [-1, 1]) translate([m * (a - jr_k / 2) - jr_k / 2, -jr_d(), -1]) cube([jr_k, jr_d() - jr_v, 30]); } }
// the tine above a finger and the one below it: off the middle to different sides; c: lower at the mouth
module jr_ridge(m, a, off, c) let (d = jr_vd + jr_g - jr_ga, e = min(d - 0.35, d - c)) if (e > 0.4) translate([0, off]) let (h = d * jp_vt, k = (d - e) * jp_vt, z = panel_t / 2) polygon([[m * a, z - h], [m * (a - e), z - k], [m * (a - e), z + k], [m * a, z + h], [m * (a + 0.5), z + h], [m * (a + 0.5), z - h]]);
module jp_finger() if ($e == 0) jr_finger(); else { for (i = [0 : 11]) jb_run(-jp_v + i * 0.4, -jp_v + (i + 1) * 0.4 + 0.01) jp_sec(1 - i / 12); jb_run(-jp_v + 4.8, 0.3) jp_sec(0);
    intersection() { jb_run(0, 9) let (b = jp_b($e), m = jp_wm($e), h = jp_vd * jp_vt) difference() { translate([-b, -1]) square([2 * b, jp_top[1] + 1]); polygon([[-b - 0.01, m - h], [jp_vd - b, m], [-b - 0.01, m + h]]); polygon([[b + 0.01, m - h], [b - jp_vd, m], [b + 0.01, m + h]]); }
        xe_along(-50, 50) xw_block_2d(jp_top[1]); } }
module jp_ridge(x, s, d) let (m = jp_wm($e), h = d * jp_vt) let (q = 1 - 0.35 / d) if (d > 0.4) polygon([[x, m - h], [x + s * d * q, m - h * (1 - q)], [x + s * d * q, m + h * (1 - q)], [x, m + h], [x - s * 0.5, m + h], [x - s * 0.5, m - h]]);
module jp_hole() if ($e == 0) jr_hole(); else let (a = jp_b($e) + jp_g, d = jp_vd + jp_g - jp_ga) difference() {
    union() { jb_run(-jp_v - 0.6, 30) translate([-a, -1]) square([2 * a, jp_roof + 1]); for (m = [-1, 1]) hull() { jb_run(3.8, 3.81) translate([m * (a - 0.5) - 0.5, -1]) square([1, jp_roof + 1]); jb_run(6, 30) translate([m * (a + 0.9) - 0.5, -1]) square([1, jp_roof + 1]); } }
    for (m = [-1, 1]) { jb_run(-jp_v - 0.7, 1.4) jp_ridge(m * a, -m, d); for (i = [0 : 5]) jb_run(1.39 + i * 0.4, 1.4 + (i + 1) * 0.4) jp_ridge(m * a, -m, d * (1 - (i + 1) / 7)); } }

// ---- latches (top and bottom, at every other place): a tongue of the inner skin, free on three sides. Its tooth clicks in behind a lip under the block; pulling draws it further in (12 degrees).
// The notch in the wall's edge below lets it bend by 1.1 and stops it at 1.5. A window in it takes the release key
jh_b = mjc ? 8.8 : 6; jh_t = 1.8; jh_L = [mjc ? -16 : -14, 5.2]; jh_k = 0.6; jh_air = 0.8;       // half its width; thickness; from its root to its tip; the slit round it; free height over it (that ceiling is a bridge)
jh_a = mjc ? 11.6 : 9; jh_o = 3.9;                   // half the neck of the block over it; how far that block stands off its place
jh_u = 2.1; jh_h = 1.05; jh_v = 2.3; jh_p = jg1() + 0.02;       // the block's underside; the tooth stands so far over it; where it catches; room between tooth and lip
// (not where the carry handle's recess in the bottom comes too near for the tongue's root)
function jh_ok(e, q) = let (y = q[0] + jb_side(q) * jh_o, r = ch_slot || carry_handle ? ch_open_rect : [0, 0, -99, -99], x = cab_x0 + wt - jh_L[0], top = mjc && e > 0,
    b = top && r[0] + 11.2 >= x ? min(r[3], r[2] + 30) : r[3]) !(r[0] < x + 3 && y + jh_b + 2 > r[2] && y - jh_b - 2 < b);      // (the top's recess reaches so far out only at the hinge, its front 30 mm)
module jh_at(q) xe_at(q[0] + jb_side(q) * jh_o) children();
module jh_block(h) difference() { jb_block(jh_a, h); jb_run(-1, 6.3) translate([-jh_b - 0.9, -3]) square([2 * jh_b + 1.8, jh_u + 3]);
    // behind the lip; the lip's lead
    translate([-jh_b - 0.9, 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * jh_b + 1.8) { polygon([[jh_v - jh_p, jh_u - 0.1], [jh_v - jh_p - (jh_h + 0.35) * xa_ta, jh_u + jh_h + 0.35], [6.3, jh_u + jh_h + 0.35], [6.3, jh_u - 0.1]]); polygon([[-1, jh_u - 0.1], [1.3, jh_u - 0.1], [0, jh_u + 0.7], [-1, jh_u + 0.7]]); } }
module jh_notch() translate([-jh_b - 0.9, -1, -1.5]) cube([2 * jh_b + 1.8, 7.3, 2]);
module jh_cut() { difference() { union() { translate([-jh_b - jh_k, jh_L[0] + 0.6, -1]) cube([2 * (jh_b + jh_k), 6 - jh_L[0], jh_t + 1.01]); translate([-jh_b - jh_k, jh_L[0], jh_t]) cube([2 * (jh_b + jh_k), 0.2 - jh_L[0], jh_air]); } translate([-jh_b, jh_L[0] - 1, -2]) cube([2 * jh_b, jh_L[1] - jh_L[0] + 1, jh_t + 2]); }
    translate([-3.5, -10.5, -1]) cube([7, 4.5, 4]); }
module jh_tongue() difference() { union() { translate([-jh_b, -1, 0]) cube([2 * jh_b, jh_L[1] + 1, jh_t]);
        translate([-jh_b, 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * jh_b) let (t = jh_t - 0.01, h = jh_u + jh_h) polygon([[jh_v, t], [jh_v - (h - t) * xa_ta, h], [jh_v + 1.1, h], [jh_L[1] - 0.2, t + 0.1], [jh_L[1] - 0.2, t]]); }
    translate([-10, jh_L[1] - 0.6, -0.01]) rotate([45, 0, 0]) translate([0, 0, -5]) cube([20, 5, 5]); }
// the key: its foot goes through the window, is pushed towards the wall, wedges the tongue open and stays
module jh_key(w = 6) linear_extrude(w) polygon([[0, 0], [16, 0], [16, 3], [3, 3], [3, 3.9], [9.6, 4.9], [9.6, 5.5], [0, 5.5 + 0.35], [-0.6, 5.2], [-0.6, 0.6]]);
// solid round them, where top, bottom and back have windows
module js_bottom_solid() for (l = [true, false], c = jp_mid(-1)) let (x = l ? cab_x0 + wt : cab_x1 - wt) translate([x + (l ? -1 : -jp_v - 7), c - jp_b(-1) - 6, cab_z0 - panel_t - 2]) cube([jp_v + 8, 2 * jp_b(-1) + 12, panel_t + 4]);
module js_latch_solid() for (l = [true, false], i = [0 : 1 : len(xj_wb) - 1]) if (js_hk(-1, i, len(xj_wb), xj_wb[i])) let (q = xj_wb[i], x = l ? cab_x0 + wt : cab_x1 - wt, w = 3 - jh_L[0]) translate([x + (l ? -1 : -w), q[0] + jb_side(q) * jh_o - jh_b - 5, cab_z0 - panel_t - 2]) cube([w + 1, 2 * jh_b + 10, panel_t + 4]);
module js_back_solid() for (l = [true, false], c = jp_at_(0)) let (x = l ? cab_x0 + wt : cab_x1 - wt) translate([x + (l ? -1 : -jr_d() - 7), back_y0 - 1, c - jr_b - 10]) cube([jr_d() + 8, panel_t + 2, 2 * jr_b + 20]);

// ---- lugs between back and top or bottom. Section (a, w): a to the rear from the back's inner face, w up (or down) from the panel's
jl_l = 11; function jl_t() = len(jp_mid(1)) + len(jp_mid(-1)) > 0 ? 25 : 11.5;      // their length; how far the panel is pushed home (clear of the walls' posts, or of their blocks)
jl_g = jg1(); jl_m = 3;                  // how far off to the right it may be when it is hung on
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
module js_each() if ($e != 0) let (Q = xj_of($e), n = len(Q)) for (i = [0 : 1 : n - 1]) let ($q = Q[i], $hk = js_hk($e, i, n, Q[i]), $c = xc_p(Q[i][2][0]), $bh = Q[i][2][1]) children();
module js_wall_cut() xw_edges() if (js_new($e)) js_each() if ($hk) jh_at($q) jh_notch();
module js_wall_add() if ($xt < 2) xw_edges() if (js_new($e)) { js_each() { if ($hk) jh_at($q) jh_block($bh); else xe_at($q[0]) jb_block(jb_a, $bh);
        if (!$hk && js_small($e, $q)) xe_at($q[0] + jb_side($q) * jb_s) jb_block(jb_sa, $bh); }
    jp_places() jp_finger(); }
module js_panel_cut(e) { js_each() { if ($hk) jh_at($q) { jb_pocket(jh_a, $bh); jh_cut(); } else xe_at($q[0]) jb_pocket(jb_a, $bh);
        if (!$hk && js_small(e, $q)) xe_at($q[0] + jb_side($q) * jb_s) jb_pocket(jb_sa, $bh); }
    jp_places() jp_hole(); }
module js_panel_add(e) xp_walls(e) { js_each() if ($hk && $xt != 1) jh_at($q) jh_tongue(); }
function js_small(e, q) = let (u = q[0] + jb_side(q) * jb_s) len([for (c = jp_mid(e)) if (abs(c - u) < 15) 1]) == 0;       // (a post stands there instead)

// ---- DRAWER. BOTTOM, then BACK, then LEFT and RIGHT (straight from the side), then FRONT.
// The bottom's blocks have the same outlines as ever (lib/panel_keys.scad), without squash ribs and with less room round them: solid on solid, nothing that bends.
// The bottom lies 2.5 mm lower than the walls when all stand on a table. The blocks' noses and the slanted lower lips of their pockets lift it by themselves.
jd_h = min(9, floor_t - fl_z0 - 1.9);   // the blocks' height
jd_c = jg1(); jd_g = jg1();       // room over a block, and square to its 45 degree shoulders
jd_gs = jg2() + 0.05;                 // ... and beside it
jd_n = 1.5; jd_ns = 2.0; jd_nt = 0.8;   // the nose: length and rise, narrower on either side, lower
jd_lip = floor_rise < side_drop + 0.01 && !covered_drawers && !low_on ? 1.4 : 0.4;        // the lower lip slants down by this much
jd_fl = 1.2;                            // the pockets' mouths
function jd_lines(n) = n > 1 ? [for (k = [1 : n - 1]) if (min(k, n - k) % 2 == 1) k * gu] : [gu / 2];      // the grid lines with hooks: the first, the last, every other between
module jd_block(b) let (h = jd_h, r = gb_r, n = jd_n) gb_loft([[-0.5, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [r - n, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [r, kp_sec(b[0] + jd_ns, b[1] - jd_ns, b[2] > 0 ? b[2] - 1 : 0, b[3] > 0 ? b[3] - 1 : 0, n, h - jd_nt)]]);
function jd_psec(a, b, p, q, t, f0 = 0, f1 = 0, fz = 0) = let (d = jd_g * sqrt(2), A = a - jd_gs - f0, B = b + jd_gs + f1, z0 = -gb_b)
    concat(p > 0 ? [[A, a + p - d - f0 - A], [a + p - d - f0 - z0, z0]] : [[A, z0]], q > 0 ? [[b - q + d + f1 + z0, z0], [B, B - (b - q + d + f1)]] : [[B, z0]], [[B, t + fz], [A, t + fz]]);
module jd_pocket(b) let (H = jd_h + jd_c, f0 = b[5] > kp_fo ? jd_fl : b[5], f1 = b[6] > kp_fo ? jd_fl : b[6], P = jd_psec(b[0], b[1], b[2], b[3], H)) {
    gb_loft([[-1, jd_psec(b[0], b[1], b[2], b[3], H, f0, f1, 0.6)], [0, jd_psec(b[0], b[1], b[2], b[3], H, f0, f1, 0.6)], [1.2, P], [gb_d, P]]);
    hull() for (v = [[-1, jd_lip], [0, jd_lip], [jd_lip, 0]]) translate([b[0] + max(b[2], 0.3), v[0], -gb_b - v[1]]) cube([b[1] - b[0] - max(b[2], 0.3) - max(b[3], 0.3), 0.01, 1]); }
module jd_blk(e, n, p) translate([0, 0, fl_z0]) for (b = kp_edge(e, n)) if (p) jd_pocket(b); else jd_block(b);
// the back's ends: solid blocks in closed pockets of the sides. The strip behind them carries what pushes the back rearward; their hooks are not needed any more
jd_rear = 2.2; jd_e = jg1(); jd_ez = jg2();      // that strip; room in front of and behind a block; over and under it
module jd_ends() for (b = xk_b()) let (h = xk_bh(b[1]), y1 = bt - jd_rear - jd_e) { translate([-1.2, gd, b[0]]) cube([1.7, y1, h]); hull() { translate([-1.2, gd, b[0]]) cube([0.1, y1, h]); translate([-xk_pr, gd, b[0] + 0.9]) cube([0.1, y1 - 0.9, h - 1.8]); } }
module jd_holes() let (B = xk_b()) for (i = [0 : len(B) - 1]) translate([0, gd - jd_e, B[i][0] - jd_ez]) let (h = xk_bh(B[i][1]) + 2 * jd_ez, d = bt - jd_rear + jd_e) { translate([-xk_pd, 0, 0]) cube([xk_pd + 1, d, h]); hull() { translate([-0.9, 0, 0]) cube([0.1, d, h]); translate([0, -0.6, -0.4]) cube([0.1, d + 1.2, h + 0.8]); } }
// the sides' ribs in the front (lib/joints_drawer.scad, xy_keys): longer than the hooks, so they find their pockets first
js_xr = 6.9; js_xd = 7.5; js_xh = 6.4;  // their reach, their pockets' depth, the depth of the hooks' sockets
// Behind the tallest rib an upright flat tongue of the front, hidden behind the side, gives way by 0.5 while the rib's step passes its hump. Then it rests free, 0.05 clear of the rib, and
// keeps the front from moving off or nodding. The other ribs lie solid in their pockets
js_ez = jg2(); js_ex = jg1();      // room over and under a rib, and on its flat sides
jf_t = 1.2; jf_c = 0.3; jf_s = 0.9; jf_d = -0.05; jf_go = 0.5; jf_st = tan(55); jf_L = 14;   // thickness; from the rib to the tongue; the slit behind it; bent at rest (less than 0: free), while it clicks; how steeply it holds; half its length
function jf_q() = let (Q = xy_z(), m = max([for (q = Q) q[1] - q[0]])) [for (q = Q) if (q[1] - q[0] >= m - 1e-6) q][0];
function jf_z(q) = let (c = (q[0] + q[1]) / 2, a = face_z0 + 3.5, b = face_z0 + drawer_face_height() - 3.5) [max(a, c - jf_L), min(b, c + jf_L)];
jd_step = 3.2;                          // the rib's step: thinner by 0.8 up to here
module js_front_cut() let (q = jf_q(), z = jf_z(q), x = -xh_t - 0.2) for (k = [[x - jf_t - jf_s, jf_s], [x - 0.01, 0.6]]) translate([k[0], -js_xd, z[0]]) cube([k[1], js_xd + 1, z[1] - z[0]]);
module js_front_hump() let (q = jf_q(), c = (q[0] + q[1]) / 2, l = min(3, (q[1] - q[0]) / 2 - 0.2), x = -xh_t - 0.2, p = jf_c + jf_go, k0 = jd_step - (jf_go - jf_d) / jf_st) translate([x, 0, c - l]) linear_extrude(2 * l) polygon([[-0.1, -0.5], [0, -0.5], [p, -1.5], [p, -k0], [0, -k0 - p / jf_st], [-0.1, -k0 - p / jf_st]]);
module js_rib(w, q) difference() { js_rib0(w, q); if (q == jf_q()) translate([-w - 1, -jd_step, q[0] - 1]) cube([1.8, jd_step + 0.01, q[1] - q[0] + 2]); }
module js_rib0(w, q) let (h = q[1] - q[0], e = min(1.2, max(0, (h - 1.2) / 2))) hull() { translate([-w, -js_xr + 2.6, q[0]]) cube([w, js_xr - 1.1, h]); translate([-max(1.2, w - 1.2), -js_xr, q[0] + e]) cube([max(0.8, w - 2.0), 0.1, h - 2 * e]); }
module js_rib_hole(w, q) let (t = q == jf_q(), o = t ? 0.2 : js_ex + 0.1, z = js_ez) { translate([-w - o, -js_xd, q[0] - z]) cube([w + o + js_ex, js_xd + 1, q[1] - q[0] + 2 * z]);
    hull() { translate([-w - o, -0.9, q[0] - z]) cube([w + o + js_ex, 1, q[1] - q[0] + 2 * z]); let (o = t ? 0.2 : 1.2) translate([-w - o, -0.01, q[0] - z - 0.5]) cube([w + o + 0.25, 1, q[1] - q[0] + 2 * z + 1]); } }
// ---- taking it apart: a small clip for every pair of hooks. Its two wedges go in from inside, between a hook's head and the panel, press the pair together and stay there by themselves.
// For the hooks of a drawer's front. The latches of a cabinet's walls get the key jh_key instead, one each. The bottom's hooks in the drawer have their holes underneath, as before
module js_clip(S, g, h, go) let (o = S + g - 0.05, z = min(h - 0.3, 4.3)) { linear_extrude(1.1) for (m = [0, 1]) mirror([m, 0]) polygon([[o, -0.01], [o, z - 0.4], [o - 0.25, z], [S - 0.35, z], [S - go - 0.1, z - 2.6], [S - go - 0.1, -0.01]]);
    translate([-S - 1.5, -13, 0]) cube([2 * S + 3, 13, 1.1]); translate([-S - 1.5, -13, 0]) cube([2 * S + 3, 8, 3]); }
module js_clips() { for (i = [0 : 3]) translate([(i % 2) * 20, floor(i / 2) * 10, 0]) jh_key(); let (c = xh_c(5)) for (i = [0 : 3]) translate([47 + (i % 2) * 17, floor(i / 2) * 21, 0]) js_clip(xf_S(c), xf_x, xh_t - 1.5, xf_b - xc_fit + 0.1); }

// for the checks: where the hooks and springs are: [kind, place, the way the outer part leaves, ...]
if (js_say) { for (l = [true, false]) let (x = l ? cab_x0 + wt : cab_x1 - wt, V = l ? -1 : 1) for (e = [1, -1, 0]) let (Q = xj_of(e), n = len(Q), P = e > 0 ? "cabinet_top" : e < 0 ? "cabinet_bottom" : "cabinet_back", S = l ? "cabinet_side_left" : "cabinet_side_right")
        { for (i = [0 : 1 : n - 1]) { if (jc && js_new(e) && e != 0 && js_hk(e, i, n, Q[i])) echo("LATCH", P, S, [x + V * 3, Q[i][0] + jb_side(Q[i]) * jh_o, (e > 0 ? cab_z1 : cab_z0) + e * 2.6], [V, 0, 0]);
            if (!jc || (js_lid && e > 0)) echo("HOOK", P, S, e == 0 ? [x + V * 5, back_y0 + 2.4, Q[i][0]] : [x + V * 5, Q[i][0], (e > 0 ? cab_z1 : cab_z0) + e * 2.4], [V, 0, 0]);
            if (!jc) echo("HOOK", P, S, e == 0 ? [x + V * 3, back_y0 + 4, Q[i][1]] : [x + V * 3, Q[i][1], (e > 0 ? cab_z1 : cab_z0) + e * 4], e == 0 ? [0, -1, 0] : [0, 0, -e]); }
        }
    if (!jc) for (t = [1, -1], q = [t > 0 ? xj_kt : xj_kb], P = [t > 0 ? "cabinet_top" : "cabinet_bottom"]) { for (x = q[0]) echo("HOOK", "cabinet_back", P, [x, back_y0 + 2.4, (t > 0 ? cab_z1 : cab_z0) + t * 4], [0, 0, t]); for (x = q[1]) echo("HOOK", P, "cabinet_back", [x, back_y0 + 4, (t > 0 ? cab_z1 : cab_z0) + t * 2.4], [0, 1, 0]); }
    if (!mj) for (y = xj_dy, r = [0, 1]) echo("FHOOK", "drawer_floor", r ? "drawer_side_right" : "drawer_side_left", [r ? gw + 4 : -4, y, 1.6], [r ? 1 : -1, 0, 0]);
    for (x = xj_dx, r = [0, 1]) echo("FHOOK", "drawer_floor", r ? "drawer_back" : "drawer_face", [x, r ? gd + 4 : -4, 1.6], [0, r ? 1 : -1, 0]);
    for (q = xd_face_z(), r = [0, 1]) echo("FHOOK", r ? "drawer_side_right" : "drawer_side_left", "drawer_face", [r ? gw + 1.5 : -1.5, -4, q[0]], [0, -1, 0]);
    for (b = xk_b(), r = [0, 1]) { echo("ARM", "drawer_back", r ? "drawer_side_right" : "drawer_side_left", [r ? gw + 1.6 : -1.6, gd + 2.7, b[0] + xk_a(b[1]) - 2], [r ? 1 : -1, 0, 0]); if (!js) echo("FHOOK", r ? "drawer_side_right" : "drawer_side_left", "drawer_back", [r ? gw + 1.5 : -1.5, gd + 4, b[0] + xk_bh(b[1]) / 2], [0, 1, 0]); }
    if (jc) echo("FINGERS", jp_at_(0), 2 * jr_b, cab_z0, cab_z1);
    if (js) { for (r = [0, 1]) let (q = jf_q()) echo("FBAR", r ? "drawer_side_right" : "drawer_side_left", "drawer_face", [r ? gw + 4.4 : -4.4, -3.4, (q[0] + q[1]) / 2], [0, -1, 0], [r ? 1 : -1, 0, 0]);
    } }
js_say = false;

// the piece to find js_fit with: a finger of the back, 12 wide, printed upright like the walls' own, and a strip of the back with six slots for it
module js_gauge() { translate([0, 12, 0]) { translate([-10, -4, 0]) cube([20, 16, 3]); linear_extrude(20) js_gauge_2d(6, 0, true); translate([0, 0, 19.99]) linear_extrude(2, scale = [0.7, 0.8]) js_gauge_2d(6, 0, true); }
    difference() { translate([20, 0, 0]) cube([6 * 19 + 6, 26, panel_t]); for (i = [0 : 5]) translate([20 + 12.5 + i * 19, 0, 0]) { js_gauge_slot(0.30 - i * 0.05); for (k = [0 : i]) translate([(k - i / 2) * 2, 23.5, panel_t - 0.6]) cylinder(d = 1.3, h = 1, $fn = 16); } } }
module js_gauge_2d(b, g, up) let (m = panel_t / 2, h = jr_vd * jp_vt) if (up) difference() { translate([-b, 0]) square([2 * b, panel_t]); for (s = [-1, 1]) polygon([[s * (b + 0.01), m - h], [s * (b - jr_vd), m], [s * (b + 0.01), m + h]]); }
    else difference() { translate([-b - g - 0.12, -1]) square([2 * (b + g + 0.12), panel_t + 2]); for (s = [-1, 1]) let (a = b + g + 0.12, d = jr_vd + 0.12, H = d * jp_vt, q = 1 - 0.35 / d) polygon([[s * (a + 1), m - H], [s * a, m - H], [s * (a - d * q), m - H * (1 - q)], [s * (a - d * q), m + H * (1 - q)], [s * a, m + H], [s * (a + 1), m + H]]); }
module js_gauge_slot(g) translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(30) js_gauge_2d(6, g, false);
