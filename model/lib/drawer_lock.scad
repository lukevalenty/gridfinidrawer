// Drawer lock: one sliding bar in the front of the top panel raises and lowers a lock blade in each side wall. The top
// stays flat; only the bar's finger grip stands above it. Included textually by gridfinidrawer.scad; all globals are visible.
//
// TWO loose parts, no springs in the drive:
//   PORTAL  both lock blades joined by a crossbar over the drawers: one flat U, printed lying on its back. Its legs run in
//           the side walls' slots and lock the drawers' fingers (solid blade behind a finger = LOCK, window = UNLOCK).
//           The crossbar between the lug pairs is a tie: it carries the couple of the drag while the bar moves.
//   BAR     a stiff bar in front of the crossbar, sliding left/right in the top panel's front band. Slanted slots in its
//           back face take ONE PAIR of lugs per side, placed from that side's blade, whatever the cabinet's width:
//             outer lug  lifts, lowers and holds down (level faces at both ends of the slope)
//             inner lug  idle on the slope; at LOCK it stands on a lip, at UNLOCK it is under a ceiling: with the outer lug
//                        it holds its blade square at rest
// Bar right = portal up = UNLOCK, bar left = down = LOCK. Slopes are in both parts' print planes: smooth, no staircase.
// ASSEMBLY: bar into the band from below, 2.8 mm left of LOCK (front notches pass the four ledges), then right to the LOCK
// click. Portal into the wall slots from above, all the way down: its crossbar waits below the walls' upper edge (lk_park), so the
// panel can slide on over it. Panel on. Bar about 1.5 mm right of LOCK (every slot is open downward there), portal up into it from
// inside the cabinet. Bar left to LOCK. From then on the lugs stop the bar at LOCK: solid on solid.
//
// PARAMS-BEGIN
/* [Drawer lock] */
// Lock blades in both front corners, joined over the drawers and worked by one sliding bar in the top panel's front edge
// (drawer_lock itself: gridfinidrawer.scad)
// Show the lock parts in the assembly view
drawer_lock_shown = true;
// Switch position in the assembly view (auto: unlocked while a drawer is shown open)
drawer_lock_view = "auto"; // [auto, locked, unlocked]
// Marks for the two positions: engraved, or inlaid in another filament (part lock_top_marks or lock_bar_marks)
lock_marks = "engraved"; // [engraved, inlay, none]
// Padlock symbols (closed, open), or the words LOCK and UNLOCK
lock_marks_style = "padlocks"; // [padlocks, words]
// Where: on the cabinet's top beside the slider (it stands next to the mark that applies), or on the slider's front face
lock_marks_place = "top"; // [top, front]
// How deep the marks go (mm); on the top at most what leaves 0.8 mm over the slider's channel
lock_marks_depth = 0.6; // [0.4:0.2:1]
// Blade in its wall slot: gap on the slot's floor and under its 45° peak
lock_slot_floor_gap = 0.4; // [0.1:0.05:0.5]
lock_slot_roof_gap = 0.55; // [0.2:0.05:0.7]
// What holds the bar: a lock spring with printed hinges and a LOCK COVER from below (widths 3 to 7 with the usual walls, lib/spring_lock.scad), or a click in the top panel (widths of 4 and more; also used where the lock spring does not fit)
lock_type = "spring"; // [spring, click]
// PARAMS-END

function lk_on() = drawer_lock == "blade";
function lk_sp_on() = lk_on() && lock_type == "spring" && lk_sp_fits();
// (configurator/rules.js: springFits has the same rule)
function lk_sp_fits() = grid_width >= 3 && grid_width <= 7 && abs(panel_x0 + 16.55) < 0.01 && abs(panel_y0 + 9) < 0.01 && abs(panel_t - 7.5) < 0.01;

// ---------------------------------------------------------------- blades and wall slots (as the shaft lock)
lk_sfg = lock_slot_floor_gap; lk_srg = lock_slot_roof_gap;
lk_sx0 = cab_x0 + wall_extra + 0.6; lk_x0 = lk_sx0 + lk_sfg; lk_w = 2.6; lk_x1 = lk_x0 + lk_w; lk_sx1 = lk_x1 + lk_srg;
lk_y0 = 2.5; lk_d = 4.5; lk_y1 = lk_y0 + lk_d; lk_cy = 0.3;
lk_xin = cab_x0 + wt; lk_sp = 0.8; lk_rc = 0.3;
lk_tip = lk_x0 + 1.15;            // finger tip: 0.35 from the opening's back web
lk_sock = 1;
// THE FRAME WAITS. The panel comes from the front and slides to the rear (lib/joints_solid.scad), so until it is home nothing may stand up into it: the frame stands so much lower than at its lowest place in use,
// its crossbar under the walls' upper edge, its blades that much deeper in the bottom. There a nub of the bottom looks into a notch in each blade's front face and holds it, whichever way one turns the cabinet.
// Once the panel is home it is pushed up from inside: past the nubs, into the bar. Forgotten? Its crossbar is in the way of the top drawer and of the lock cover.
function lk_park() = lk_sp_on() ? sl_z1 + 0.4 + 0.25 : 3.6;
function lk_tipd() = lk_sock - (lk_sp_on() ? 0.3 : 0);        // so deep in the bottom the blades end at their lowest place in use
function lk_sockd() = lk_tipd() + lk_park() + 0.2;             // the sockets
lk_nt = 1.5; lk_nr = 1; lk_nl = 17.5;                  // the nub: its tongue's thickness, its reach, its tongue's length
lk_np = 5.9 + max(0, round(100 * (lk_xin - lk_x1 - 3.7)) / 100);             // where the tongue ends, in from the wall's inner face: as far beside the blade in walls of any thickness (3.7: the usual ones)
function lk_nw() = lk_tipd() + 0.3 + lk_nr + sn_f / 2;         // how deep it sits: free under a blade in use
module lk_nub_cut() let (g = 0.3, ys = lk_y0 - g, M = [[0, -1, 0, lk_np], [-1, 0, 0, ys], [0, 0, 1, 0], [0, 0, 0, 1]], v0 = lk_xin - lk_x1 - g, v1 = lk_xin - lk_x0 + g, u1 = lk_y1 + g)
    multmatrix([[0, -1, 0, ys], [-1, 0, 0, lk_np], [0, 0, 1, 0], [0, 0, 0, 1]]) sn_cut(lk_nl, lk_sockd() - 0.6, lk_nt, lk_nr, lk_nw(), lk_np - v0, 1.9) multmatrix(M) {
        difference() { translate([ys, v0, -1]) cube([u1 - ys, v1 - v0, 1 + lk_sockd()]); let (c = lk_kc - 0.45) translate([0, 50, 0]) rotate([90, 0, 0]) linear_extrude(100) polygon([[u1 + 1, lk_sockd() - c - 1], [u1 - c, lk_sockd()], [u1 - c, lk_sockd() + 1], [u1 + 1, lk_sockd() + 1]]); }
        for (k = [0 : 2]) let (m = 0.2 * (3 - k)) translate([ys, v0 - m, k * 0.2 - (k == 0 ? 1 : 0.02)]) cube([u1 - ys + m, v1 - v0 + m, k == 0 ? 1.2 : 0.22]); }
// (a frame turned round must not get that far: its blades' lower rear edge is cut off, and the sockets are filled there. Turned round it stands 2 mm too high, over the walls: the panel does not go on)
lk_kc = 3.2;
function lk_nfloor() = (lk_sp_on() ? sl_z0 : lp_z0) - lk_park() - 0.4;           // the floor of the room in the walls for its crossbar while it waits (from cab_z1)
module lk_notch(z) lk_yz(lk_x0 - 1, lk_x1 + 1) { translate([lk_y0, z]) sn_notch_2d(lk_tipd() + lk_park() - lk_nw(), 0.95); polygon([[lk_y1 - lk_kc - 1, z - 1], [lk_y1 + 1, z - 1], [lk_y1 + 1, z + lk_kc + 1]]); }          // z: the blade's lower end

// ---------------------------------------------------------------- drive (z relative to cab_z1; bar x given at LOCK)
lb_S = 12;                       // travel LOCK -> UNLOCK
lb_a = 22;                       // slope
lb_L = 3.0;                      // lift
lb_dL = 2.8;                     // level stretch at LOCK (the slots' mouths and the click are in it); at UNLOCK: S - dL - run
lb_sa = 1.5;                     // the panel goes on with the bar this far right of LOCK
lb_e1 = 2.8;                     // LOAD position, left of LOCK (bar in / out of the band; the portal's lugs block it)
lb_g = 0.25;                     // height play of an outer lug in its slot
lb_g2 = 1.0;                     // the inner lug's room on the slope
lb_run = lb_L / tan(lb_a);
// portal
lp_z0 = 0.4; lp_z1 = 2.9;        // crossbar, at LOCK
lp_yb = lk_y1; lp_yf = lk_y0; lp_yc = 2.1;   // back; front of the legs; front of the crossbar
lp_yl = -1.7;                    // the lugs' front ends
lg_z1 = 2.8; lg_z0 = 0.4; lg_h = 3.0;        // outer lug: top, bottom, half width
lg_n0 = 1.5; lg_n = 2.5;                     // inner lug: bottom, half width
lg_p = lb_S + lg_n + 5.8;                    // pitch of a pair: each slot is S + a lug wide, 1.6 mm of bar between them
// bar
lb_z0 = 0.4; lb_z1 = 5.9; lb_tip = 5.1;   // (over a slot the bar ends where it would be under 0.8 thick)
lb_yf = -6.4; lb_yw = -2.2; lb_yr = 1.6;  // front face, back of the web, back face
lb_x0 = -15.05 + lb_e1; function lb_x1() = 2 * face_cx + 15.05 - lb_S;     // ends at LOCK
// outer lugs: the left one stands on its shelf's left end at UNLOCK, the right one under the bar's right end at LOCK
function lg_xs() = let (l = lb_x0 + lb_S - 0.3, r = lb_x1() + 1.0) [l, l + lg_p, r - lg_p, r];
lb_hold = lg_z1 + lb_g;          // underside of the hold-down at LOCK
// (at UNLOCK the panel's roof is the ceiling: 0.3 over the crossbar)
// band
lc_yf = -6.7;                    // bar channel, front wall's back face
lc_yb = lp_yb + 0.3;             // crossbar channel's back
lc_z1 = 6.2;                    // roof
lt_up = 0.8;                    // from the click tongue up to it
lk_T_band = panel_t;             // no band: the top stays flat
lk_band_y1 = 8.7;
lk_rab_y1 = lk_band_y1 + 0.4;
ll_w = 2; ll_h = 1.4;
function ll_xs() = [3.2, face_cx - 36, face_cx + 33, face_cx + 69.2];    // ledges under the bar
// guide wall behind the bar, with the click tongue
lw_y0 = 1.9; lw_y1 = 3.5;
function lw_x0() = lg_xs()[1] + 6; function lw_x1() = lg_xs()[2] - 6;
function lt_x() = face_cx + 22.5;         // click bump
lt_L = 17.5; lt_t = 1.6; lt_d = 0.65; lt_f = 40;
lt_ridge = 1.2;                  // y of the ridges the bump climbs
lt_tip = lt_ridge - 0.3 - lt_d;  // bump tip (the tongue pushes the bar 0.3 forward onto the front wall first)
// window and scoop
lk_win_hw = 19.4; lk_wch = 1.2; lk_wrv = 1.1;
// raised grip: the bar's middle stands up through the window, over the flat top, into the finger relief of a unit on top.
// It stays in the window from LOAD to UNLOCK (0.4 mm left at each end), so it goes in from below with the bar
lb_gz = panel_t + 4;             // its top
lb_gr = 1.4;                     // round on its front and back edges
lb_gx0 = face_cx - lk_win_hw + lb_e1 + 0.4; lb_gx1 = face_cx + lk_win_hw - lb_S - 0.4;    // its ends at LOCK
lb_sc = (lb_gx0 + lb_gx1) / 2;   // scoop centre at LOCK
lb_sw = 7.5; lb_sz = 2.6;        // half width, floor

// ---------------------------------------------------------------- the finger: ONE a side, the same on every kind of drawer. And its opening in the leg
lk_li = 0.3; lk_h = 1.35; lk_fs = 7.2013;    // lk_h: its height at the tip. lk_fs: how high it is on ordinary drawers, over the root's lower end
lk_m = 1.0;                      // window top under the finger at LOCK
lk_cat = 2.0;                    // this much of the leg, at its front, catches the finger. Behind it there is room, so a drawer that is not quite in (up to 2.8 open) is caught too (lib/spring_lock.scad: sl_windows)
lk_wz1 = -lk_m; lk_wz0 = -5.2;      // (reaches 0.4 further down than up: drawers on sliders settle)
lk_ty0 = lk_y1 + lk_cy; lk_T = 8; lk_ty1 = lk_ty0 + lk_T; lk_tx0 = lk_sx1 + 0.3; lk_fil = 0.6;
lk_tz0 = side_z0 + 1.3; lk_root_h = 10; lk_pc = 0.4;
lk_pd = 0.9;                     // room under the tooth in the wall: drawers settle on their sliders (up to 0.6), and it must not carry them, also printed 0.15 too fat all round
function lk_H_k() = min(lk_root_h, (slide_lo() - groove_width() / 2 - 3) - lk_pc - 0.8 - lk_tz0);
function lk_fz_k() = [th_() ? th_fz() : ol_() ? lf_thin : lk_tz0 + lk_fs];
// Test-printed 27 December on a drawer without sliders, works: leave its shape and fit. Its underside slopes (45 degrees): no drawer needs a support under it, printed standing
// or lying. checks/check_finger.py holds all kinds to it. zf: its lower edge at the tip; b: its rear end; xr: where it grows out of the part
lf_thin = 2.0;                          // its height on thin drawers: leaves 3.9 mm of wall between two of them
module lk_finger(zf, xr, b) let (a = lk_ty0, q = 0.3) hull() {
    for (e = [[0, 0, zf + lk_h - 0.8], [0, 0.5, zf + lk_h - q], [q, 0.8, zf + lk_h]]) translate([0, 0, e[2] - 0.01]) linear_extrude(0.01) polygon([[lk_tip, a + e[0] + 0.2], [lk_tip + 0.2, a + e[0]], [xr, a + e[0]], [xr, b - e[1]], [lk_tip, b - e[1]]]);
    translate([0, 0, zf]) linear_extrude(0.01) polygon([[lk_tip, a + 0.2], [lk_tip + 0.2, a], [xr, a], [xr, b], [lk_tip, b]]);
    translate([0, 0, zf - (xr - lk_tip)]) linear_extrude(0.01) polygon([[xr - 0.01, a], [xr, a], [xr, b], [xr - 0.01, b]]); }
// what stays of the wall under it, in the pocket of a thin drawer: as steep, z under the tip t, up to the rib at t1. In front as low as the pocket's own mouth
module lk_finger_floor(z, t, t1) { module p(dz) translate([0, z + dz]) polygon([[t - 1, -20], [t1, -20], [t1, t - t1], [t - 1, 1]]); ol_ex(2.5, 40) p(0); hull() { ol_ex(2.5, 2.51) p(0); ol_ex(1, 1.01) p(-1.5); } }

lk_rel_y1 = 4.2;
function lk_view_open() = drawer_lock_view == "unlocked" || (drawer_lock_view == "auto" && drawer_open > 0);
function lk_z0() = cab_z0 - lk_sock;
// portal lift for bar position s (upright: lugs on the slots' lower faces)
function lb_lift(s) = min(lb_L, max(0, (s - lb_dL) * tan(lb_a)));

if (lk_on()) {
    assert(grid_width >= (lk_sp_on() ? 3 : 4), "drawer lock: needs a cabinet at least 3 units wide with a lock spring (lock_type) and the usual walls, 4 with the click");
    assert(grid_depth >= 2, "drawer lock: needs a cabinet at least 2 units deep");
    assert(lk_sx1 + lk_d / 2 - 0.4 <= lk_xin - 1.0, "drawer lock: the slot's peak leaves under 1 mm of wall (rail_thickness 7.3 or more)");
    assert(!carry_handle || ch_y0 > lk_band_y1 + 2, "drawer lock: the carry handle's tray runs into the lock");
    for (k = [0 : num_drawers - 1]) let ($u = drawer_units(k)) assert(th_() || ol_() || lk_H_k() >= lk_fs + lk_h + 0.05, str("drawer lock: not enough room under drawer ", k, "'s slide groove for its tooth"));
    if (!lk_sp_on()) {
    assert(lt_x() + lb_e1 + 2.2 < lg_xs()[2] - lg_n - lb_S - 0.4 && lt_x() - lb_S - 5.2 > lg_xs()[1] + lg_n + 0.3, "lock bar: too narrow for the click track between the slots");
    assert(ll_xs()[3] + lb_e1 + 1.8 < lb_x1() - 3, "lock bar: too narrow for the ledges");
    assert(lb_S - lb_dL - lb_run >= 1.5, "lock bar: level stretch at UNLOCK under 1.5 mm");
    }
    assert(panel_t >= 7.2, "drawer lock: the top panel must be at least 7.2 mm thick (panel_thickness or wall_thickness)");
    if (!lk_sp_on()) {
    echo(str("lock bar: lugs ", lg_xs(), ", outer lugs ", lg_xs()[0] - (lk_x0 + lk_x1) / 2, " / ", 2 * face_cx - (lk_x0 + lk_x1) / 2 - lg_xs()[3], " mm from their blades; level at UNLOCK ", lb_S - lb_dL - lb_run));
    // what sets the least width: the click track (behind the bar) between the two inner slots
    assert(lt_x() + lb_e1 + 2.2 < lg_xs()[2] - lg_n - lb_S - 0.4 && lt_x() - lb_S - 5.2 > lg_xs()[1] + lg_n + 0.3, "lock bar: too narrow for the click track between the slots");
    assert(ll_xs()[3] + lb_e1 + 1.8 < lb_x1() - 3, "lock bar: too narrow for the ledges");
    assert(lb_S - lb_dL - lb_run >= 1.5, "lock bar: level stretch at UNLOCK under 1.5 mm");
    }
}

// ---------------------------------------------------------------- helpers
module lk_mirror(right) if (right) translate([2 * face_cx, 0, 0]) mirror([1, 0, 0]) children(); else children();
module lk_yz(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();
module lk_xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
module lk_panel_inset_2d(d) translate([panel_x0 + d, panel_y0 + d])
    if (pc_r > d) round_rect_2d([panel_x1 - panel_x0 - 2 * d, panel_y1 - panel_y0 - 2 * d], pc_r - d);
    else square([panel_x1 - panel_x0 - 2 * d, panel_y1 - panel_y0 - 2 * d]);

// ---------------------------------------------------------------- tooth (drawer frame, left side): unchanged
module lk_chamf_2d(y0, y1, z0, z1, e, e2 = 0)
    polygon([[y0, z0 + e], [y0 + e, z0], [y1 - e2, z0], [y1, z0 + e2], [y1, z1 - e2], [y1 - e2, z1], [y0 + e, z1], [y0, z1 - e]]);
module lk_root_2d(H) lk_chamf_2d(lk_ty0, lk_ty1, lk_tz0, lk_tz0 + H, 0.6);
module lk_tooth() {
    H = lk_H_k(); xo = -dt;
    lk_yz(lk_tx0, xo - lk_fil) lk_root_2d(H);
    hull() {
        lk_yz(xo - lk_fil, xo - lk_fil + 0.01) lk_root_2d(H);
        lk_yz(xo - 0.01, xo + 0.01) intersection() { offset(delta = lk_fil) lk_root_2d(H); translate([-1, side_z0 + 0.05]) square([drawer_len, H + 10]); }
    }
    lk_finger(lk_fz_k()[0], lk_tx0 + 0.5, lk_ty1 - 0.6);
}

// ---------------------------------------------------------------- portal (at LOCK)
module lk_windows() for (k = [0 : num_drawers - 1]) in_drawer(k) for (zf = lk_fz_k()) for (r = [[lk_y0 - 1, 0], [lk_y0 + lk_cat, lb_L + 0.4]]) let (
        w0 = drawer_z(k) + zf + lk_wz0, w1 = drawer_z(k) + zf + lk_wz1 + r[1], e = lk_li, xs = lk_x0 + lk_sp)
    lk_xz(r[0], lk_y1 + 1) polygon([[xs, w0], [lk_x1 - e, w0], [lk_x1 + 1, w0 - e - 1], [lk_x1 + 1, w1 + e + 1], [lk_x1 - e, w1], [xs, w1]]);
lp_f = 2.8;                      // fillet between leg and crossbar (dips into a notch in the wall's top)
lp_o = 2.2;                      // round on the portal's outer top corners
// the whole U, x-z outline (one polygon: legs and crossbar share their faces)
module lp_u_xz() let (z0 = lk_z0(), zb = cab_z1, w = 2 * face_cx, h = concat(
    [[lk_x0, z0 + 0.8], [lk_x0 + 0.8, z0], [lk_x1 - 0.8, z0], [lk_x1, z0 + 0.8]],
    [for (a = [180 : -10 : 90]) [lk_x1 + lp_f + lp_f * cos(a), zb + lp_z0 - lp_f + lp_f * sin(a)]]),
    o = [for (a = [90 : 10 : 180]) [lk_x0 + lp_o + lp_o * cos(a), zb + lp_z1 - lp_o + lp_o * sin(a)]], n = len(h), m = len(o))
    polygon(concat(h, [for (i = [n - 1 : -1 : 0]) [w - h[i][0], h[i][1]]], [for (i = [m - 1 : -1 : 0]) [w - o[i][0], o[i][1]]], o));
// a lug's outline (x from its centre, z from cab_z1). n: inner lug
module lg_2d(n) offset(r = 0.4, $fn = 24) offset(delta = -0.4) if (!n) let (t = lg_h * tan(lb_a))
        polygon([[-lg_h, lg_z0 + t], [0, lg_z0], [lg_h, lg_z0], [lg_h, lg_z1 - t], [0, lg_z1], [-lg_h, lg_z1]]);
    else polygon([[-lg_n, lg_n0], [lg_n, lg_n0], [lg_n, lg_z1 - 0.9], [lg_n - 0.9, lg_z1], [0.9 - lg_n, lg_z1], [-lg_n, lg_z1 - 0.9]]);
// what is cut from the U's front (plan): the legs' front, room for the guide wall, and for the click tongue
module lp_front_cut() let (w0 = lw_x0() - 0.6, w1 = lw_x1() + 0.6, t0 = lt_x() - 4.2, t1 = lt_x() + lt_L + 0.5, m = lw_y1 + 0.3, n = lw_y1 + 1.4, w = 2 * face_cx) {
    polygon([[lk_x0 - 2, 0], [-8, 0], [-8, lp_yf], [lk_x0 - 2, lp_yf]]);
    polygon([[w - lk_x0 + 2, 0], [w - lk_x0 + 2, lp_yf], [w + 8, lp_yf], [w + 8, 0]]);
    polygon([[w0 - 1.6 - (lp_yc - 1), 1], [w0, m], [t0 - 1.0, m], [t0, n], [t1, n], [t1 + 1.0, m], [w1, m], [w1 + 1.6 + (lp_yc - 1), 1]]);
}
module lp_portal() let (zb = cab_z1) difference() {
    union() {
        difference() { lk_xz(lp_yc, lp_yb) lp_u_xz(); translate([0, 0, lk_z0() - 5]) linear_extrude(cab_z1 - cab_z0 + 40) lp_front_cut(); }
        for (i = [0 : 3]) let (n = i == 1 || i == 2) translate([lg_xs()[i], 0, zb]) hull() {
            lk_xz(lp_yl + 0.2, lp_yf + 0.5) lg_2d(n);
            lk_xz(lp_yl, lp_yl + 0.2) offset(delta = -0.2) lg_2d(n);
        }
    }
    for (r = [false, true]) lk_mirror(r) { lk_windows(); lk_notch(lk_z0()); }
    // its name, on the crossbar's underside at the left end
    if (assembly_marks) model_lock_frame_word();
    // back top edge: 45° (under the roof's 45° start)
    lk_yz(lk_x0 - 1, 2 * face_cx - lk_x0 + 1) translate([0, zb]) polygon([[lp_yb - 1.4, lp_z1 + 0.5], [lp_yb + 0.5, lp_z1 - 1.4], [lp_yb + 1, lp_z1 + 1]]);
}

// ---------------------------------------------------------------- bar (at LOCK, resting on the ledges)
// an outer lug's slot, in the bar's frame: shelf (UNLOCK), slope, toe (blunt: the mouth beside it is open downward), stop
module lb_slot1(x0) let (ta = tan(lb_a), xf = x0 - lb_dL, xs = xf - lb_run, zs = lg_z0 + lb_L, xt = x0 - lg_h - lb_sa - 0.6, zt = lg_z0 + (xf - xt) * ta,
        xr = x0 + lg_h + 0.3, xl = x0 - lb_S - lg_h - 0.4)
    polygon([[xl, zs], [xs, zs], [xt, zt], [xt, lb_z0 + 0.6], [xt - 0.6, lb_z0], [xt - 0.6, -3], [xr + 0.8, -3], [xr + 0.8, lb_z0], [xr, lb_z0 + 0.8],
             [xr, lb_hold], [xf, lb_hold], [xf - (lb_tip - lb_hold) / ta, lb_tip], [xf - (lb_tip - lb_hold) / ta, 9], [xl, 9]]);
// an inner lug's slot: its lower slope is 0.3 clear, its upper one lb_g2; a lip under it at LOCK, the ceiling at UNLOCK
module lb_slot2(x0) let (ta = tan(lb_a), zs = lg_n0 + lb_L - 0.3, xs = x0 - lg_n - lb_dL - lb_run, xt = x0 - lg_n - lb_sa - 0.5, zt = zs - (xt - xs) * ta,
        lip = x0 + lg_n - 1.2, zl = lg_n0 - 0.2, xr = x0 + lg_n + 0.3, xl = x0 - lb_S - lg_n - 0.4, zu = lg_z1 + lb_g2, xu = x0 + lg_n - 0.9 - lb_dL)
    polygon([[xl, zs], [xs, zs], [xt, zt], [xt, lb_z0], [xt, -3], [lip + 0.4, -3], [lip + 0.4, lb_z0], [lip, lb_z0 + 0.4], [lip, zl - 0.2], [lip + 0.2, zl], [xr, zl],
             [xr, zu], [xu, zu], [xu - (lb_tip - zu) / ta, lb_tip], [xu - (lb_tip - zu) / ta, 9], [xl, 9]]);
// one step of the rounded edges: d(i) for layer i of n
lb_gs = vl ? 0.4 : 0.2;                         // (the light view: two layers in one)
lb_gn = round(lb_gr / lb_gs); function lb_gd(i) = lb_gr - sqrt(max(0, lb_gr * lb_gr - pow(lb_gr - (i + 0.5) * lb_gs, 2)));
module lb_grip_2d(d) offset(r = 1.8) offset(delta = -1.8 - d) translate([lb_gx0, 0]) square([lb_gx1 - lb_gx0, lb_gz]);
module lb_grip() intersection() {
    union() {
        for (i = [0 : lb_gn - 1]) {
            lk_xz(lb_yf + i * lb_gs, lb_yf + (i + 1) * lb_gs + 0.001) lb_grip_2d(lb_gd(i));
            lk_xz(lb_yr - (i + 1) * lb_gs - 0.001, lb_yr - i * lb_gs) lb_grip_2d(lb_gd(i));
        }
        lk_xz(lb_yf + lb_gr, lb_yr - lb_gr) lb_grip_2d(0);
    }
    translate([lb_gx0 - 1, -20, 4]) cube([lb_gx1 - lb_gx0 + 2, 40, 20]);
}
module lb_scoop_2d(d = 0) let (z = lb_sz, w = lb_sw, r = 3.2, R = 1.8, zt = lb_gz)
    offset(delta = d) offset(r = -R) offset(delta = R) union() {
        offset(r = r) offset(delta = -r) translate([lb_sc - w, z]) square([2 * w, 20]);
        translate([lb_sc - 20, zt]) square([40, 20]);
    }
// padlock symbols (x to the right as seen from the front, centred on the body): closed, or open with its shackle swung out to the side
module lb_padlock_2d(open, h, w) let (t = max(0.6, 0.13 * h), bh = 0.52 * h, sw = 0.68 * w, dx = open ? sw - t : 0, leg = h - bh - sw / 2) translate([0, -h / 2]) {
    offset(r = 0.1 * h, $fn = 24) offset(delta = -0.1 * h) translate([-w / 2, 0]) square([w, bh]);
    translate([dx, 0]) {
        translate([0, bh + max(0, leg)]) intersection() {
            difference() { scale([1, (h - bh - max(0, leg)) / (sw / 2)]) circle(d = sw, $fn = 48); scale([1, (h - bh - max(0, leg) - t) / (sw / 2 - t)]) circle(d = sw - 2 * t, $fn = 48); }
            translate([-w, 0]) square([2 * w, h]);
        }
        for (x = [-sw / 2, sw / 2 - t]) translate([x, x < 0 ? bh - 0.3 : bh + (open ? 0.25 : -0.3)]) square([t, max(0.01, leg + (x > 0 && open ? -0.25 : 0.3)) + 0.01]);
    }
}
module lb_icon(open, x, z, h, w) lk_xz(lb_yf - 1, lb_yf + lock_marks_depth) translate([x, z]) lb_padlock_2d(open, h, w);
module lb_word(txt, x, w) lk_xz(lb_yf - 1, lb_yf + lock_marks_depth) translate([x, 3.2]) resize([w, 2.9]) text(txt, size = 3, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
// cross-section (y, z): 45° at the top front edge; the front-bottom step that rides on the ledges
module lb_sec(step) polygon(concat([[lb_yr, lb_z0], [lb_yr, lb_z1], [lb_yf + 0.8, lb_z1], [lb_yf, lb_z1 - 0.8]],
    step ? [[lb_yf, ll_h], [-4.9, ll_h], [-3.5 - lb_z0, lb_z0]] : [[lb_yf, lb_z0 + 0.8], [lb_yf + 0.8, lb_z0]]));
module lb_body() let (xs0 = ll_xs()[1] + lb_e1 + ll_w / 2 + 0.35, xs1 = ll_xs()[2] - lb_S - ll_w / 2 - 0.4, u = lt_x()) difference() {
    union() {
        lk_yz(lb_x0, xs0) lb_sec(true); lk_yz(xs0 - 0.01, xs1 + 0.01) lb_sec(false); lk_yz(xs1, lb_x1()) lb_sec(true);
        lb_grip();
    }
    // slots, cut from the back to the web
    lk_xz(lb_yw, lb_yr + 1) { lb_slot1(lg_xs()[0]); lb_slot2(lg_xs()[1]); lb_slot2(lg_xs()[2]); lb_slot1(lg_xs()[3]); }
    // notches that pass the band's ledges at LOAD
    for (x = ll_xs()) translate([x + lb_e1 - ll_w / 2 - 0.35, lb_yf - 1, -3]) cube([ll_w + 0.7, -4.0 - lb_yf + 1, 20]);   // (12 whole layers deep)
    // front corners (plan), clear of the panel's rounded corners
    for (q = [[lb_x0, 1], [lb_x1(), -1]]) translate([q[0], lb_yf, -3]) linear_extrude(20) polygon([[-1 * q[1], -1], [2.6 * q[1], -1], [2.6 * q[1], 0], [0, 2.6], [-1 * q[1], 2.6]]);
    // scoop, its edges rounded front and back (0.2 mm steps = the print layers)
    lk_xz(lb_yf - 1, lb_yr + 1) lb_scoop_2d();
    for (i = [0 : lb_gn - 1]) let (d = lb_gd(i)) {
        lk_xz(lb_yf + i * lb_gs - 0.001, lb_yf + (i + 1) * lb_gs) lb_scoop_2d(d);
        lk_xz(lb_yr - (i + 1) * lb_gs, lb_yr - i * lb_gs + 0.001) lb_scoop_2d(d);
    }
    // click track in the back face (depths are whole layers): pockets for LOCK and UNLOCK, a ridge each side
    let (hw = 1.15, rw = 0.6, tr = 0.6, pk = 0.2, a = u - lb_S)
        translate([0, 0, -1]) linear_extrude(20) polygon([[a - hw - 0.35, 10], [a - hw - 0.35, pk], [a + hw, pk], [a + hw, lt_ridge], [a + hw + rw, lt_ridge],
            [a + hw + rw, tr], [u - hw - rw, tr], [u - hw - rw, lt_ridge], [u - hw, lt_ridge], [u - hw, pk], [u + hw, pk], [u + hw, lt_ridge], [u + hw + rw, lt_ridge],
            [u + hw + rw, tr], [u + lb_e1 + 2.2, tr], [u + lb_e1 + 2.2, 10]]);
    // its name, on the back (hidden in the channel)
    if (assembly_marks && !vl) place([lg_xs()[1] + 19, lb_yr, 3.2], neg(X), Z, Y) model_words("lock_bar", 0, "one");
    if (lock_marks != "none" && lock_marks_place == "front") lb_words();
}
module lb_words() if (lock_marks_style == "words") { lb_word("LOCK", face_cx + 13.3, 9.4); lb_word("UNLOCK", face_cx - 25.4, 11.2); }
    else { lb_icon(false, face_cx + 13.3, 3.15, 3.9, 4.2); lb_icon(true, face_cx - 25.4, 3.15, 3.9, 4.2); }
// the inlay: the marks' volume in the bar's front face
module lb_marks() intersection() { lb_words(); lk_xz(lb_yf, lb_yf + lock_marks_depth) translate([lb_x0, lb_z0]) square([lb_x1() - lb_x0, lb_z1 - lb_z0]); }
// marks on the panel's top, beside the window: LOCK on the left, where the grip stands at LOCK, UNLOCK on the right
lt_md = min(lock_marks_depth, panel_t - lc_z1 - 0.8);
lt_mx = lk_win_hw + lk_wch + 3; lt_my = 1.4;       // inner edge from the centre; middle (clear of the front edge's round)
module lt_marks_2d() translate([face_cx, lt_my]) if (lock_marks_style == "words") {
        translate([-lt_mx, 0]) text("LOCK", size = 4.2, font = "Liberation Sans:style=Bold", halign = "right", valign = "center");
        translate([lt_mx, 0]) text("UNLOCK", size = 4.2, font = "Liberation Sans:style=Bold", halign = "left", valign = "center");
    } else { translate([-lt_mx - 4, 0]) lb_padlock_2d(false, 9.6, 8); translate([lt_mx + 4, 0]) lb_padlock_2d(true, 9.6, 8); }
module lt_marks(over = 0) translate([0, 0, cab_z1 + panel_t - lt_md + (top_land > 0 ? lt_min : 0)]) linear_extrude(lt_md + over) lt_marks_2d();
module lb_bar(s = 0, dz = 0, dy = 0) translate([s, dy, cab_z1 + dz]) lb_body();

// ---------------------------------------------------------------- cuts
lk_flat = 0.3; lk_sv = lk_sx1 - 0.1;
module lk_slot_2d() let (v = lk_sv, a = lk_flat, yc = (lk_y0 + lk_y1) / 2)
    polygon([[lk_sx0, lk_y0 - lk_cy], [v, lk_y0 - lk_cy], [v, lk_y0 + a], [v + yc - lk_y0 - a, yc], [v, lk_y1 - a], [v, lk_y1 + lk_cy],
             [lk_sx0, lk_y1 + lk_cy]]);
module lk_wall_cut(right) {
    translate([0, 0, cab_z0 - panel_t - 1]) linear_extrude(cab_z1 - cab_z0 + panel_t + 2) lk_slot_2d();          // (down into the skin that covers the bottom's end: the waiting frame reaches that deep. All the way, or a thin rib stays)
    // the wall's top: room for the portal's corner fillet and, while the frame waits, for the end of its crossbar (open upward and inward; 0.05 past the slot's faces)
    // (the crossbar reaches further forward than the blades. The room follows the fillet, 45 degrees: the lip of the uppermost slider's groove stays whole)
    let (z = lk_nfloor(), q = lp_f, x = lk_x1 + 0.4) lk_xz(lp_yc - 0.35, lk_y1 + lk_cy + 0.05) translate([0, cab_z1])
        polygon([[lk_sx0 - 0.05, 2], [lk_sx0 - 0.05, z - q], [x, z - q], [x + q, z], [lk_xin + 1, z], [lk_xin + 1, 2]]);
    // (a one-layer drawer without sliders on top: the wall is thicker there, and the ledge over the drawer's runner stands so high that the waiting frame would lie on it, too high for the panel. So that room goes on through the ledge's front end.
    //  And the LOCK COVER comes from below, 4.5 mm under and sl_side beside its place: the right ledge's corner makes way for it)
    if (ol_simple(drawer_units(num_drawers - 1))) {
        translate([lk_xin, -1, cab_z1 + lk_nfloor()]) cube([ol_lk + 1, lk_y1 + lk_cy + 0.05 + 1, 9]);
        if (right && lk_sp_on()) translate([lk_xin + ol_lk - 0.85, 0, cab_z1]) rotate([90, 0, 90]) linear_extrude(2) polygon([[-1, -6], [5, -6], [5, -5], [9.65, -5], [9.65, 2], [-1, 2]]);
    }
    for (k = [0 : num_drawers - 1]) in_drawer(k) if (ol_()) translate([lk_xin, 0, drawer_z(k) - ol_drop()]) ok_pocket(); else translate([0, 0, drawer_z(k)]) let (sv = lk_sv) {
        H = lk_H_k();
        // (from the inner flats' plane lk_sv, so no sliver of wall is left between the slot and the pocket)
        if (!th_()) translate([sv, -1, lk_tz0 - lk_pd]) cube([lk_xin + 1 - sv, lk_ty1 + lk_pc + 1, H + lk_pd + lk_pc]);
        // 45° lead-ins where the slot's inner side resumes over and under the pocket: a blade lying against that side
        // (the cabinet on its side) is steered back into the slot instead of catching on the pocket's edge
        if (!th_()) for (e = [[lk_tz0 - lk_pd, -1], [lk_tz0 + H + lk_pc, 1]]) let (z = e[0], s = e[1])
            // (0.1 past the slot's faces at both ends: no face of it lies in their planes)
            lk_xz(lk_y0 - lk_cy - 0.1, lk_y1 + lk_cy + 0.1) polygon([[sv - 0.5, z - s * 0.05], [sv + 0.55, z - s * 0.05], [sv - 0.5, z + s * 1.0]]);
        // slim drawers: the finger's pocket and the groove under it are one opening; behind it the groove's lip starts with a slope
        if (th_()) let (z = slide_z() + groove_mouth() / 2 - 0.02, y = lk_ty0 + th_lT + lk_pc) translate([lk_xin - groove_depth + 0.02, 0, z]) rotate([90, 0, 90]) linear_extrude(4) polygon([[-1, 0], [y + 1.6, 0], [y, 1.6], [y, 2.4], [-1, 2.4]]);
        // (a slim drawer right under the top: only a thin edge would stay between its finger's pocket and the room for the waiting frame's crossbar. It goes, the two rooms are one)
        if (th_()) let (r = lk_fz_k()[0] + lk_h + lk_pc, f = cab_z1 + lk_nfloor() - drawer_z(k)) if (f - r < 1.2) translate([lk_x1 + 0.4, lp_yc - 0.35, r - 0.1]) cube([lk_xin + 1 - lk_x1 - 0.4, lk_y1 + lk_cy + 0.05 - lp_yc + 0.35, f - r + 0.2]);
        for (zf = lk_fz_k()) {
            // (0.05 taller each way than lk_pd and lk_pc: its floor and roof are never in the tooth pocket's planes)
            if (th_()) translate([lk_tip - lk_pc, -1, zf - lk_pd - 0.05]) cube([lk_xin + 1 - (lk_tip - lk_pc), lk_ty0 + th_lT + lk_pc + 1, lk_h + lk_pd + lk_pc + 0.1]);
            else let (a = lk_tip - 0.45, b = lk_sx1 + 0.1) op_ex(-1, lk_ty1 + 0.5) polygon([[a, zf - lk_pd - 0.05], [b, zf - lk_pd - 0.05 - (b - a)], [b + 1, zf - lk_pd - 0.05 - (b - a)], [b + 1, zf + lk_h + 0.45], [a, zf + lk_h + 0.45]]);
            // 0.5 mm 45° lead-ins (in the wall's print plane) where the pocket's floor and roof meet the slot's front and
            // back faces: a blade sliding flat along those faces passes the pocket's edges without meeting them edge-on
            let (yf = lk_y0 - lk_cy, yb = lk_y1 + lk_cy, z0 = zf - lk_pd - 0.05, z1 = zf + lk_h + lk_pc + 0.05, e = th_() ? 0.15 : 0.55)      // (e: over a slim drawer's finger only 0.75 of wall is left under a thin drawer's pocket)
                lk_yz(lk_tip - lk_pc - 0.1, sv + 0.6) {   // (0.1 past the pocket's ends, into the wall: no shared planes)
                    // (each with its base 0.05 inside the pocket)
                    polygon([[yb - 0.3, z0 + 0.05], [yb + 0.55, z0 + 0.05], [yb - 0.3, z0 - 0.8]]);
                    polygon([[yb - 0.3, z1 - 0.05], [yb + e, z1 - 0.05], [yb - 0.3, z1 + e + 0.25]]);
                    polygon([[yf + 0.3, z0 + 0.05], [yf - 0.55, z0 + 0.05], [yf + 0.3, z0 - 0.8]]);
                    polygon([[yf + 0.3, z1 - 0.05], [yf - e, z1 - 0.05], [yf + 0.3, z1 + e + 0.25]]);
                }
        }
    }
}
// the window's plan (open to the front), its vertical edges rounded, grown by d
module lk_open_plan_r(d) offset(delta = d) offset(r = -lk_wrv) offset(delta = lk_wrv) union() {
    offset(r = 1) offset(delta = -1) translate([face_cx - lk_win_hw, panel_y0 - 3]) square([2 * lk_win_hw, lw_y0 - panel_y0 + 3]);
    translate([panel_x0 - 40, panel_y0 - 30]) square([cabinet_width + 80, 30]);     // (the whole front edge: its bevel must not stop half way)
}
module lk_top_cut() let (zb = cab_z1) {
    difference() {
        // one channel for bar and crossbar, open to the bed; its flat roof starts at 45° front and back and bridges front to back
        intersection() {
            lk_yz(panel_x0 + 1.2, panel_x1 - 1.2) translate([0, zb]) polygon([[lc_yf, -1], [lc_yf, lc_z1 - 0.8], [lc_yf + 0.8, lc_z1],
                [lc_yb - 1.0, lc_z1], [lc_yb, lc_z1 - 1.0], [lc_yb, -1]]);
            translate([0, 0, zb - 2]) linear_extrude(30) lk_panel_inset_2d(1.2);
        }
        // ledges under the bar, on the front wall (they start on the bed)
        for (x = ll_xs()) lk_yz(x - ll_w / 2, x + ll_w / 2) translate([0, zb]) polygon([[lc_yf - 1, -0.01], [-4.2, -0.01], [-4.2, ll_h - 1.1], [-5.3, ll_h], [lc_yf - 1, ll_h]]);
        // guide wall behind the bar, bed to roof
        translate([lw_x0(), lw_y0, zb - 0.01]) cube([lw_x1() - lw_x0(), lw_y1 - lw_y0, 20]);
    }
    // the click tongue is the guide wall's own middle piece: cut free round its free end and over its top
    let (x = lt_x()) {
        translate([x - 2.2 - 0.6, lw_y0 - 0.5, zb - 1]) cube([0.6, lw_y1 - lw_y0 + 1, lc_z1 + 1]);
        translate([x - 2.3, lw_y0 - 0.5, zb + lc_z1 - lt_up]) cube([lt_L + 2.3, lw_y1 - lw_y0 + 1, lt_up]);      // (the roof over it is a bridge)
        translate([x - 2.3, lw_y0 + lt_t, zb - 1]) cube([lt_L + 2.3, 1, lc_z1 + 1]);
    }
    lk_window_cut();
}
module lk_window_cut() let (zb = cab_z1, zt = zb + lk_T_band) {
    translate([0, 0, zb - 1]) linear_extrude(lk_T_band + 2) lk_open_plan_r(0);
    if (top_land > 0) translate([0, 0, zb]) linear_extrude(lk_T_band + top_land + 1) lk_open_plan_r(0);
    if (top_land == 0) for (i = [0 : round(lk_wch / 0.2) - 1]) let (h = (i + 1) * 0.2, d = lk_wch - sqrt(max(0, lk_wch * lk_wch - h * h)))
        translate([0, 0, zt - lk_wch + i * 0.2]) linear_extrude(0.201) lk_open_plan_r(d);
    if (top_land == 0) translate([0, 0, zt - 0.001]) linear_extrude(2) lk_open_plan_r(lk_wch);
}
// the bump on the tongue (it points at the bar)
module lk_tongue_bump() let (x = lt_x(), o = lw_y0 - lt_tip, w = o / tan(lt_f)) translate([0, 0, cab_z1])
    linear_extrude(lc_z1 - lt_up) polygon([[x - 0.2 - w, lw_y0 + 0.01], [x - 0.2, lt_tip], [x + 0.2, lt_tip], [x + 0.2 + w, lw_y0 + 0.01]]);
// bottom panel: sockets and (no rabbet: nothing stands proud below) finger relief as the shaft lock's (same window width)
lb_rel_hw = 21.5; lb_rwch = 2.0; lb_rwrv = 2.5;
module lk_rel_plan_r(d) offset(delta = d) offset(r = -lb_rwrv) offset(delta = lb_rwrv) union() {
    if (!bottom_edge_closed) offset(r = 1.5) offset(delta = -1.5) translate([face_cx - lb_rel_hw, panel_y0 - 10]) square([2 * lb_rel_hw, lk_rel_y1 - panel_y0 + 10]);
    translate([panel_x0 - 40, panel_y0 - 30]) square([cabinet_width + 80, 30]);
}
module lk_bottom_cut() {
    if (lk_on()) xp_walls(-1) lk_nub_cut();
    translate([sl_shift, 0, 0]) let (zr = cab_z0 - panel_t, zi = cab_z0) {
        translate([0, 0, zr]) linear_extrude(zi - zr + 1) lk_rel_plan_r(0);
        for (i = [0 : round(lb_rwch / 0.2) - 1]) let (h = (i + 1) * 0.2, d = lb_rwch - sqrt(max(0, lb_rwch * lb_rwch - h * h)))
            translate([0, 0, zr + lb_rwch - (i + 1) * 0.2]) linear_extrude(0.201) lk_rel_plan_r(d);
        translate([0, 0, zr - 1]) linear_extrude(1.001) lk_rel_plan_r(lb_rwch);
    }
}

// ---------------------------------------------------------------- hooks for the main file
module drawer_lock_wall_cut(right) if (lk_on()) lk_mirror(right) lk_wall_cut(right);
module drawer_lock_side_add(right) if (lk_on()) lk_mirror(right) lk_tooth();
module drawer_lock_top_blank() {}
module drawer_lock_top_cut() if (lk_sp_on()) sl_top_cut(); else if (lk_on()) { lk_top_cut(); if (lock_marks != "none" && lock_marks_place == "top") lt_marks(1); }
module drawer_lock_top_add() if (lk_sp_on()) sl_top_add(); else if (lk_on()) lk_tongue_bump();
module drawer_lock_bottom_cut() if (sa_lock()) lk_bottom_cut();      // (its notch: where the grip of a cabinet below is, sl_shift)
module drawer_lock_assembly() if (lk_sp_on() && drawer_lock_shown) let ($wl_fn = vl ? 8 : undef) sl_assembly(lk_view_open() ? sl_S : 0, lk_view_open() ? 1 : 0);
else if (lk_on() && drawer_lock_shown) let (s = lk_view_open() ? lb_S : 0, $wl_fn = vl ? 8 : undef) {
    color("#e2b13c") translate([0, 0, lb_lift(s)]) lp_portal();
    vl_up(1) color("#c0392b") lb_bar(s);
    if (lock_marks == "inlay") vl_up(2) color(pu(lock_marks_place == "top" ? "cabinet_top" : "lock_bar")) if (lock_marks_place == "top") lt_marks(); else translate([s, 0, cab_z1]) lb_marks();
}
// portal on its back (y = lk_y1 down); bar on its front face
M_portal = [[1, 0, 0, -lk_x0], [0, 0, 1, -lk_z0()], [0, -1, 0, lk_y1], [0, 0, 0, 1]];
M_bar = [[1, 0, 0, -lb_x0], [0, 0, -1, cab_z1 + lb_gz], [0, 1, 0, -lb_yf], [0, 0, 0, 1]];
module drawer_lock_part(name) if (lk_sp_on()) sl_part(name); else if (lk_on()) {
    if (name == "lock_portal") multmatrix(M_portal) lp_portal();
    else if (name == "lock_bar") multmatrix(M_bar) lb_bar();
    else if (name == "lock_bar_marks" || name == "lock_top_marks") {
        if (lock_marks != "inlay" || (name == "lock_top_marks") != (lock_marks_place == "top")) echo("drawer lock: no such inlay with these lock_marks settings");
        else if (name == "lock_top_marks") multmatrix(print_pose("cabinet_top")) lt_marks();
        else multmatrix(M_bar) translate([0, 0, cab_z1]) lb_marks();
    }
}
