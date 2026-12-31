// EXPERIMENTAL: a drawer with a sliding cover. Stiff slats (PLA) on 16 slim soft tracks (TPU 75A), printed in one go, roll round the drawer's back and lie under its floor while it is open, as on a truck bed.
// It is closed to carry the drawer like a suitcase; in the cabinet it stays open. A drawer of N units with this cover takes exactly the place of an ordinary one of N units (open drawers, floors of 5 mm),
// and the bins in it are one unit lower. Frame: the model's. Set bin_units (the place it takes), grid_width, grid_depth.
// PRINTED (4 x 4, 7 units; what the parts here have to stay like): sides with their track, floor with the back wall, tracks and slats; two clicking tabs, their arms then 1.4 thick; front with its tongues and keys, handle and its pins.
// Printed, but not judged as a set yet: arms 1.57 thick, thicker slats, the rounded hinge and the thicker grip. Not printed: any other size.
include <gridfinidrawer.scad>
part = "none";
rc_part = "none";       // floor, side_left, side_right, front, handle, key, cover, cover_band, and names in a second color: floor_names, side_left_names, side_right_names, front_names
rc_bins = bin_units - 1;   // units of the bins in it
joint_style = "solid"; joint_fit = 0;        // its sides, back wall and front go together with the solid joints (lib/joints_solid.scad); nothing solid is printed yet
num_drawers = 1;
bin_units = 7;
drawer_bin_units = [];
// (for a cabinet with a floor of E, 5 or more: grid_extra_thickness = E - 1, groove_z0 = 7.15 + E. They cannot be worked out here: a setting is read before anything of this file)
grid_extra_thickness = 4;                   // its floor is 1 mm thinner than those of the others ...
bin_headroom = 3.35;                        // ... which this makes up for: place and slide groove as with 5
groove_z0 = 12.15;
closed_floor = true;
rc_u = bin_units;

/* the cover */
c_p = 7;                // from slat to slat
c_top = 4.0;            // a slat's thickness at the most
// Every slat as thick as its place allows while the cover is open: then the ones behind the back wall stand 0.5 in front of the cabinet's back, and those under the floor end over the drawer's own lower edge.
// (4 x 4 x 7: 3.0 for the last, 3.6 upright, 3.2 and 3.6 in the lower bend, 4.0 under the floor.) In whole layers
function c_ti(i) = i < 1 || i >= c_n ? 3.0 : let (S = tb_op + c_p * i - t_R * PI / 2 - (z_tt - z_tb - 2 * t_R), f = max(0, min(90, S / t_R * 180 / PI)), l = c_p / 2 - 0.45,
    y = S > t_R * PI / 2 ? 99 : (t_R * (1 - cos(f)) + 2.8 - l * sin(f)) / max(0.05, cos(f)), z = S < 0 ? 99 : (3.15 + t_R * (1 - sin(f)) - l * cos(f)) / max(0.05, sin(f))) max(3.0, min(c_top, floor((0.9 + min(y, z)) / 0.2 + 0.01) * 0.2));
c_tt = 1.8;             // its tongue's
c_tl = 3.4;             // the tongue along the path
c_td = 2.9;             // its reach into the side
/* the track */
// FROZEN (printed, "awesome"): the track (t_*), its bends, the tongues and gaps (c_p, c_tl, c_tt, c_td, c_sx, b_g) and the soft tracks (b_*)
t_g = 2.4; t_d = 3.3;   // groove: width, depth
t_R = 7.5;              // the bend, middle of the groove
z_lip = -0.5;           // lower groove's lower face
z_tb = z_lip + t_g / 2; // its middle
f_dz = 3.1;             // the floor's underside
z_bt = f_dz + grid_extra_thickness + rc_bins * 7 + 4.4;        // the bins' top
z_tt = z_bt + 1.4 + t_g / 2;                // the upper groove's middle
z_top = z_bt + 6.25;                        // the sides' upper edge
y_v = gd + 4.4;         // the groove behind the back wall
y_end = gd + 7.3;       // the sides' rear end
bk_t = 2.0;             // the back wall
c_n = ceil((gd + 5 - 10.4) / c_p);          // slats behind the first
tb_op = 17.0;           // how far the cover goes: its front edge's rear pin so far behind the bend's start (printed: 12.5; then the open tabs stood 4 mm too high for the cabinet's top and the drawer above)
y_stop = gd + 15.8 - tb_op + z_tt - z_tb - 2 * t_R - c_p * c_n;     // (the band holds the slats at their printed distance) the lower groove ends here: the open cover's end meets it
/* The handle: carried upright like a suitcase, front up. A D-shaped pull in front of the front, folded flat; the arms' pins click into two ears of the front. For 5 units and more, 2 wide and more */
fzt = z_top - 0.25;                         // the front's upper edge
p_t = 15; p_ta = 9.6;                       // thickness of the grip, of the arms (first print: 13 and 9)
p_b = 14; p_aw = 8;                         // the grip's height (folded), an arm's width
p_back = 0.7;                               // room behind it
p_ax = 3.1;                                 // hinge axis over its back (it prints on its back, the pins begin on the bed)
p_zb = -1.9;                                // the folded grip's lowest edge: just above the front's own lower edge (-2.5)
// The axis: in the middle of the front's height if it is tall enough, else as low as the folded grip lets it: then the drawer hangs straighter when it is carried
p_z = min(fzt - 2.1 - 7.4 - 0.3, max((fzt - 2.5) / 2, p_zb + 43.5));
p_L = min(43.5, p_z - p_zb);                // axis to the grip's lower edge
p_wi = grid_width > 2 ? 48 : 43.5;          // half the room inside
p_r = [3.2, 3.7]; p_e = 2.6; p_f = 0.25;    // pins right and left; how deep they sit; room round them
/* the front hangs on solid tongues of the sides; a flat key goes through each from the front's end. The hooks only keep the joint closed */
k_t = 2.6; k_w = 6; k_y = 2.0;              // key: thickness, width; its distance from the front's inner face
k_g = 0.2; k_in = 5.2;                      // room per face; the hole's end inside
tn_r = 7.0; tn_x = xh_t - 0.1;              // tongue: reach, thickness
tn_z1 = z_tt - t_g / 2 - 1.3; tn_z0 = rc_bins > 4 ? 36 : 21;
k_z = max(tn_z1 - 7.5, (tn_z0 + tn_z1) / 2);
k_x0 = cab_x0 + front_side_gap;             // the front's end
bk_2 = 2.4;                                 // the back wall between the sides: thicker, the bins lean on it when it is carried. (It was 2.9: it bowed out a little and the open cover brushed on it. Now 1.1 mm to the slats, before 0.6)
module yz(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();
module lr() { children(); translate([gw, 0, 0]) mirror([1, 0, 0]) children(); }

// ---- the groove, as a loop seen from the side
module loop_2d(r, y0) let (cy = y_v - t_R) hull() for (z = [z_tt - t_R, z_tb + t_R]) { translate([cy, z]) circle(r, $fn = 96); translate([y0, z]) translate([0, z > 20 ? t_R - (t_R - r) - r : -r]) square([1, r]); }
module track_2d(e = 0) difference() {        // e: wider on both sides
    intersection() { offset(delta = e) loop_2d(t_R + t_g / 2, -60); translate([-5, -20]) square([gd + 40, 300]); }
    offset(delta = -e) loop_2d(t_R - t_g / 2, -60);
    translate([-60, -20]) square([60 + y_stop, 20 + z_tb + 6]);
}
module track() { yz(-t_c, 0.01) track_2d(); hull3(); track_roof(); }
// Its ceiling, as it prints: a small stepped gable. Its edges run along the way of the slats, so nothing lies across it. Each layer stands in by t_gs, two layers, then it closes over a slit of 1 mm. In the slit's second
// layer, 0.2 mm above the edges the slats can touch and in a slit narrower than a tongue, lie bars across (lib/short_bridges.scad): so the closing lines are held every 3 mm and at the open end, none runs free.
// The bridges are 0.9 over the tongues' ends. Behind them 0.7 mm stay to the slider's groove
t_c = 3.4;              // where the gable begins, 0.5 over the tongues' ends
t_gs = 0.35; t_y0 = -7; // a step; where the rails begin
t_runs = let (y = y_v - t_R, a = z_tt - t_R, b = z_tb + t_R) [[t_y0 - sb_g / 2, z_tt, y, z_tt], [y, a, t_R, 90, 0], [y_v, a, y_v, b], [y, b, t_R, 0, -90], [y, z_tb, y_stop, z_tb]];
module track_roof() { yz(-t_c - 0.2, 0.01 - t_c) track_2d(-t_gs); yz(-t_c - 0.4, 0.01 - t_c - 0.2) short_bridges(t_runs, t_g / 2 + 0.1) track_2d(-t_gs * 2); }
module hull3() for (i = [0 : 1]) yz(-0.4 + 0.2 * i, 0.02) track_2d(0.2 + 0.2 * i);      // the mouth is wider: it starts on the bed

// ---- side
// THE BACK'S JOINT stands inside the track's loop; nothing of it opens into the track. The back has a solid tongue (it carries the load, between two solid faces of its
// pocket) with a nose along its front. In the side, in front of it, lie two arms, tip to tip: their teeth snap in behind the nose, sloped 12 degrees, so a pull draws them in.
// The arms lie flat in the side's layers. Behind each stands solid plastic as a stop. Both sides go straight on from the outside, in any order.
bj_y1 = 1.4; bj_r = 2.8; bj_g = 0.15;       // tongue: rear face (from the back's inner face), reach, room
bj_n = 0.75; bj_nx = 1.5;                   // the nose: how far forward; where it begins (depth in the side)
bj_a = 1.0; bj_ar = 1.7; bj_f = 0.85;       // an arm's thickness at the tip and at the root; its way
bj_z0 = z_tb + 6.5; bj_z1 = z_tt - 6.4;     // the tongue's ends
bj_za = bj_z0 + 2.2; bj_zb = bj_z1 - 1.6;   // the arms' roots
bj_L = min(12, (bj_zb - bj_za - 0.6) / 2);   // an arm's length
bj_d = 3.0; bj_dr = 0.8;                    // how deep the arms are (across the side: that is what holds against a pull outward); room behind them, under the roof (then 0.7 mm to the slider's groove). Printed with 3.2 and 0.4
bj_sl = 0.21;                               // the teeth's slope: 12 degrees
bj_mids = let (m = bj_zb - bj_L - 0.3) m - 2 * bj_L - 3 >= bj_za + bj_L ? [m, bj_za + bj_L + 0.3] : [m];                // as high as they can stand: the floor's hooks hold the lower end
module bj_x(z0, z1) translate([0, 0, z0]) linear_extrude(z1 - z0) children();
// Its ceiling: over the arms one, 5 mm wide and closed all round, as deep as the room behind them; below them strips across, like the track's (else the tongue's room ended at the arms' in the air)
bj_zl = min(bj_mids) - bj_L - 0.3;
module back_slot() let (g = bj_g, d = t_c, y0 = gd - bj_n - bj_g, y1 = gd + bj_y1 + bj_g) difference() {
    union() {
        bj_x(bj_z0 - g, bj_z1 + 0.3) polygon([[0.1, gd - bj_n - g - 0.4], [0, gd - bj_n - g - 0.35], [-0.35, gd - bj_n - g], [-d, gd - bj_n - g], [-d, gd + bj_y1 + g], [0.1, gd + bj_y1 + g]]);
        for (c = bj_mids) bj_x(c - bj_L - 0.3, c + bj_L + 0.3) polygon([[0.1, gd - bj_n - g - bj_ar - bj_f], [0.1, gd], [-bj_d - bj_dr, gd], [-bj_d - bj_dr, gd - bj_n - g - bj_ar - bj_f]]);
        translate([-bj_d - bj_dr, y0, bj_zl]) cube([bj_d + bj_dr, y1 - y0, bj_z1 + 0.3 - bj_zl]);
        yz(-t_c - sb_h, 0.01 - t_c) short_bridges([[(y0 + y1) / 2, bj_z0 - g, (y0 + y1) / 2, bj_zl + sb_g / 2]], (y1 - y0) / 2 + 0.1) translate([y0, bj_z0 - g]) square([y1 - y0, bj_zl - bj_z0 + g]);
    }
    for (c = bj_mids, m = [0, 1]) translate([0, 0, c]) mirror([0, 0, m]) {                  // the arms, thicker towards their roots
        translate([-bj_d, 0, 0]) rotate([90, 0, 90]) linear_extrude(bj_d) let (y = gd - bj_n - g) polygon([[y, 0.3], [y - bj_a, 0.3], [y - bj_a, 1.5], [y - bj_ar, bj_L - 0.6], [y - bj_ar - 0.5, bj_L + 0.4], [y, bj_L + 0.4]]);
        translate([0, 0, 0.3]) linear_extrude(min(5, bj_L * 0.4)) polygon([[0, gd - bj_n - g - 0.1], [0, gd - g - 0.5], [-0.45, gd - g], [-bj_nx + 0.15 + 0.02, gd - g], [-bj_nx + 0.15 + bj_sl * bj_n, gd - bj_n - g - 0.1]]); }
}
module back_tongue() intersection() {     // (frame: the drawer's)
    bj_x(bj_z0, bj_z1) let (s = bj_sl * bj_n) polygon([[1, gd], [-bj_nx + s - 0.02, gd], [-bj_nx, gd - bj_n], [-bj_r + 0.6, gd - bj_n], [-bj_r, gd - bj_n + 0.6], [-bj_r, gd + bj_y1 - 0.4], [0.4 - bj_r, gd + bj_y1], [1, gd + bj_y1]]);
    translate([0, gd + 9, 0]) rotate([90, 0, 0]) linear_extrude(20) polygon([[1, bj_z0], [0, bj_z0], [-9, bj_z0 + 9], [-9, 400], [1, 400]]); }
module back_ribs() for (x = [-2.0]) bj_x(bj_z1 - 12, bj_z1) polygon([[x - 0.35, gd + bj_y1 - 0.05], [x + 0.35, gd + bj_y1 - 0.05], [x + 0.1, gd + bj_y1 + bj_g + 0.05], [x - 0.1, gd + bj_y1 + bj_g + 0.05]]);      // squeezed a little: no play at the top
function rc_fz() = let (q = xd_face_z_()) [cur_u(), [for (i = [0 : len(q) - 1]) i == len(q) - 1 ? [min(q[i][0], 27.9), q[i][1]] : q[i]]];
module rc_hooks() for (i = [0 : len(xd_face_z()) - 1]) if (!(rc_bins < 5 && i > 0)) let (q = xd_face_z()[i], $c = q[1], $k = i == 0 && q[1][7] == 2 ? -1 : 3) place([0, 0, q[0]], Z, neg(Y), neg(X)) children();
module rc_low() intersection() { children(); translate([-50, -50, -50]) cube([500, 500, 50 + tn_z0 - 0.9]); }
module side() difference() { side_whole(); rc_marks("side_left"); }
module side_whole() let ($u = rc_u, $drawer_index = 0, $ts = undef) {
    difference() {
        yz(-dt, 0) difference() { translate([0, side_z0]) square([y_end, z_top - side_z0]);
            for (c = [[y_end, z_top, 180], [y_end, side_z0, 90]]) translate([c[0], c[1]]) rotate(c[2]) difference() { translate([-1, -1]) square(6); translate([5, 5]) circle(5, $fn = 64); } }
        difference() { place([-dt, -1, slide_z()], X, Z, Y) linear_extrude(drawer_len + 2) groove_2d(); sk_groove_end(); }
        sk_drawer_mouth();
        // (the windows' mouths do not reach down to the track's: a wall of 0.6 mm and more stays between them)
        intersection() { translate([0, 0, f_dz]) rotate([0, 0, 90]) mj_side_lugs(true); translate([-60, -60, f_dz - gb_b]) cube(600); }
        track(); bh_slot();
    }
    difference() { place([-dt + groove_depth, 0, slide_z()], Y, Z, neg(X)) ts_drawer_bump(); translate([-50, y_end, -50]) cube(400); }
    or_at_E(false) difference() { sp_hooks(); sp_bump_bevel(); }
    if (drawer_lock == "blade") drawer_lock_side_add(false);
}
// THE BACK WALL IN THE SIDES (it is one piece with the bottom). Inside the track's loop. The back wall's ends carry a tongue with a head: seen from the side the head stands higher than its neck,
// and the side's lip (its first layers) goes over that edge. The side comes on bh_S too far back (the head goes through a window) and slides forward with the lugs. So no side leans outward.
bh_S = mj_S; bh_x = [1.4, 3.0];             // the way; neck and head: reach
bh_y = [-1.0, 1.4];                         // the tongue, from the back wall's inner face
bh_z0 = f_dz + 9.4; bh_z1 = z_tt - 6.4; bh_h = 2.4;   // its ends (over the last lug's window); how much lower the neck's top is
module bh_tongue() intersection() {
    translate([0, gd, 0]) union() {
        translate([-bh_x[0] - sd_g(0.22), bh_y[0], bh_z0]) cube([bh_x[0] + sd_g(0.22) + 1, bh_y[1] - bh_y[0], bh_z1 - bh_h - bh_z0]);
        translate([-bh_x[1], bh_y[0], bh_z0]) cube([bh_x[1] - bh_x[0] - sd_g(0.22), bh_y[1] - bh_y[0], bh_z1 - bh_z0]); }
    translate([0, gd + 9, 0]) rotate([90, 0, 0]) linear_extrude(20) polygon([[1, bh_z0], [0, bh_z0], [-9, bh_z0 + 9], [-9, 400], [1, 400]]);
    // its front edge finds the way under the lip
    translate([-9, gd, 0]) rotate([90, 0, 90]) linear_extrude(12) polygon([[bh_y[0], 0], [bh_y[1], 0], [bh_y[1], bh_z1 - 0.8], [bh_y[1] - 0.8, bh_z1], [bh_y[0] + 0.8, bh_z1], [bh_y[0], bh_z1 - 0.8]]);
}
module bh_slot() let (g = sd_g(0.3), y0 = gd + bh_y[0] - g, y1 = gd + bh_y[1] + sd_g(0.15), D = bh_x[1] + 0.4, zb = bh_z0 - 0.3, up = mj_d + 0.4) {
    // home: neck through the lip, head behind it (the bottom comes on mj_d higher and drops)
    translate([-D, y0 - bh_S, zb]) cube([D + 1, y1 - y0 + bh_S, bh_z1 - bh_h - zb + up]);
    translate([-D, y0 - bh_S, zb]) cube([D - bh_x[0], y1 - y0 + bh_S, bh_z1 - zb + up]);
    // the window, bh_S further to the front
    let (w = 0.4) translate([-D, y0 - bh_S - w, zb]) cube([D + 1, y1 - y0 + 2 * w - 0.2, bh_z1 - zb + up]);
}
// ---- the side's tongue in the front, and the key through both
module tongue() difference() {
    translate([0, 0, tn_z0]) linear_extrude(tn_z1 - tn_z0) polygon([[-tn_x, 1], [0, 1], [0, 0.4 - tn_r], [-0.4, -tn_r], [0.4 - tn_x, -tn_r], [-tn_x, 0.4 - tn_r]]);
    translate([-20, -k_y - k_t - k_g, k_z - k_w / 2 - k_g]) cube([30, k_t + 2 * k_g, k_w + 2 * k_g]); }
module tongue_room() { translate([-tn_x - 0.25, -tn_r - 0.45, tn_z0 - 0.3]) cube([tn_x + 0.5, tn_r + 1, tn_z1 - tn_z0 + 0.6]);
    translate([k_x0 - 1, -k_y - k_t - k_g, k_z]) { translate([0, 0, -k_w / 2 - k_g]) cube([1 - k_x0 + k_in, k_t + 2 * k_g, k_w + 2 * k_g]);
        translate([0, 0, -k_w / 2 - 1 - k_g]) cube([1 + 3.2, k_t + 2 * k_g, k_w + 2 + 2 * k_g]); translate([0, 0, -k_w / 2 - 2.4]) cube([1 + 4.6, k_t + 2 * k_g, k_w / 2 + 2.4]);      // (and beside it room for a small screwdriver, to lever the key out)
                     // its head: it goes in one way round only
        translate([1 - k_x0 + 0.9, 0, -k_w / 2 - 0.9]) cube([k_in - 0.9, k_t + 2 * k_g, k_w + 1.8]); } }        // behind the tongue its two springs snap out
// lying as it prints: x along, z its thickness
module key() let (a = k_x0 + 1.2, L = k_in - 0.4 - a) linear_extrude(k_t) difference() {
    translate([a, 0]) { polygon([[0.4, -k_w / 2 - 1], [1.8, -k_w / 2 - 1], [1.8, -k_w / 2], [L - 3.9, -k_w / 2], [L - 3.3, -k_w / 2 - 0.55], [L - 2.4, -k_w / 2 - 0.55], [L, -k_w / 2 + 0.7], [L, k_w / 2 - 0.7], [L - 2.4, k_w / 2 + 0.55], [L - 3.3, k_w / 2 + 0.55], [L - 3.9, k_w / 2], [1.8, k_w / 2], [1.8, k_w / 2 + 1], [0.4, k_w / 2 + 1], [0, k_w / 2 + 0.6], [0, 1.2], [1, 0.8], [1, -0.8], [0, -1.2], [0, -k_w / 2 - 0.6]]); }
    translate([a + L - 12, -0.6]) square([20, 1.2]); }
module key_in_place() translate([0, -k_y - k_t, k_z]) rotate([-90, 0, 0]) mirror([0, 1, 0]) mirror([0, 0, 0]) key();

// ---- floor with the back wall
module floor_back() difference() { floor_whole(); rc_marks("floor"); }
module floor_whole() let ($u = rc_u, $drawer_index = 0) {
    pt = z_tt - 4.2 - f_dz;                 // the wall's upper edge
    translate([0, 0, f_dz]) difference() {
        union() {
            difference() { cube([gw, gd, floor_t]);
                for (i = [0 : grid_width - 1], k = [0 : grid_depth - 1]) translate([i * gu, k * gu, eps]) gf_pocket(); }
            xd_step(); or_dl() rotate([0, 0, 90]) mj_side_lugs(false); tf_tabs();
            translate([0, gd, 0]) cube([gw, bk_t, pt]); translate([0, gd - 1, 0]) cube([gw, 1 + bk_t, 4]);
            let (d = bk_2 - bk_t) yz(4.5, gw - 4.5) polygon([[gd + 1, 7], [gd + bk_t, 7], [gd + bk_2, 7 + d], [gd + bk_2, pt - 5 - d], [gd + bk_t, pt - 5], [gd + 1, pt - 5]]);
        }
        // round the lower bend
        yz(-9, gw + 9) polygon([[gd - 3.1, -1], [gd - 3.1, 0], [gd + bk_t + 0.01, 5.11], [gd + 20, 5.11], [gd + 20, -1]]);
    }
    lr() bh_tongue();
}
module fclips() { xd_lr() xd_floor_side() children(); xd_floor_face() children(); }

// ---- front
// the thumbs' places in its upper edge: a smooth dish in front of each tab; and behind it, on the inside, the tab's pocket with the ridge its arms click past
tb_x = 20.5;                                // a tab's middle, from the drawer's inner side
module two() for (m = [0, 1]) translate([m * gw, 0, 0]) mirror([m, 0, 0]) children();
tu_f = 4.6; tu_s = 8.8;                     // half the dish's flat middle; its shoulder
function th_u(x) = let (t = min(1, max(0, (abs(x - tb_x) - tu_f) / tu_s))) 1 - t * t * t * (t * (6 * t - 15) + 10);
function th_d(y) = 2.7 + 1.9 * pow(min(1, y / 7), 1.5) + (y > 7 ? 1.2 * (1 - sqrt(max(0, 1 - pow((y - 7) / 1.9, 2)))) : 0);
module thumb_dish() two() for (i = [23 : 44]) let (y = i * 0.2, d = th_d(y)) translate([0, -y + 0.001, 0]) rotate([90, 0, 0]) linear_extrude(0.202)
    polygon(concat([[tb_x - tu_f - tu_s, z_top + 9]], [for (j = [0 : 72]) let (x = tb_x - tu_f - tu_s + j * 2 * (tu_f + tu_s) / 72) [x, fzt - d * th_u(x)]], [[tb_x + tu_f + tu_s, z_top + 9]]));
// the label, between the two dishes: up to gw - 70 wide. 2 wide there is no room for one (configurator/drawers.js: coverLabel)
label_position = "center";
module rc_label() if (grid_width > 2) let ($lbl_w = min(label_width, lbl_w_max, gw - 70)) face_frame() children();
module front() difference() { front_whole(); rc_marks("front"); }
module front_whole() let ($u = rc_u, $drawer_index = 0) let ($fz = rc_fz()) {
    difference() {
        face_blank();
        or_dl() or_at_E(false) { for (z = sp_zs()) { sp_room(z, sp_q(z)); sp_mouth(z, sp_q(z)); } sp_prop_room(); }
        translate([0, 0, f_dz]) tf_slots(face_z0_() - f_dz);
        finger_room();
        thumb_dish(); two() tab_pocket();
        rc_label() label_slot_cut();
    }
    rc_label() label_slot_add();
    sd_face_add();
    p_frame() for (m = [0, 1]) p_ear(m);
}
// ---- the handle. Its frame: hinge axis on the x axis, folded, z out of the front, y up. Pins, their holes and the sloped edge they ride in over: as printed
module p_frame() translate([gw / 2, -face_t, p_z]) rotate([90, 0, 0]) children();
p_ap = p_back + p_ax;                       // the axis over the front's surface
// bodies from rings of points, one over the other; a rounded corner as points
module p_skin(R) { n = len(R[0]); m = len(R); polyhedron([for (r = R) each r], concat([[for (i = [0 : n - 1]) i]], [for (k = [0 : m - 2], i = [0 : n - 1]) let (j = (i + 1) % n) each [[k * n + i, (k + 1) * n + i, (k + 1) * n + j], [k * n + i, (k + 1) * n + j, k * n + j]]], [[for (i = [n - 1 : -1 : 0]) (m - 1) * n + i]])); }
function p_arc(x, y, r, a, n = 14) = [for (i = [0 : n]) [x + r * cos(a + 90 * i / n), y + r * sin(a + 90 * i / n)]];
// an ear: it flows out of the front in a hollow curve and ends in a dome; both curves end 25 degrees steep, so there are no wide steps of single layers
ea_h = 7.4; ea_w = 8.8; ea_t = 13.7; ea_x = p_wi - 0.35;      // half its height, its width, how far it stands out, its side beside the arm
ea_R = 5.5; ea_a = 25; ea_D = 5;                              // the hollow curve; the angle; the dome
ea_Ru = max(0.5, min(ea_R, (fzt - p_z - ea_h - 2.1) / (1 - sin(ea_a))));      // upward less on low fronts: it ends before the bevel of the front's edge
function ea_fil(z, R) = let (h = R * cos(ea_a)) z < h ? R - sqrt(R * R - pow(h - z, 2)) : 0;
function ea_dom(z) = let (z0 = ea_t - ea_D * cos(ea_a)) z > z0 ? ea_D - sqrt(ea_D * ea_D - pow(z - z0, 2)) : 0;
function ea_row(z) = let (f = ea_fil(max(z, 0), ea_R), u = ea_fil(max(z, 0), ea_Ru), d = ea_dom(z), a = ea_x - ea_w - f + d, b = ea_x - max(0, z - (ea_t - 1.8)), y1 = ea_h + u - d, y0 = -ea_h - f + d, w = b - a, ri = min(5 + f - d * 0.9, w * 0.56), ro = min(3 + f - d * 0.4, w * 0.4), ru = min(3 + u - d * 0.4, w * 0.4))
    [for (p = concat(p_arc(b - ru, y1 - ru, ru, 0), p_arc(a + ri, y1 - ri, ri, 90), p_arc(a + ri, y0 + ri, ri, 180), p_arc(b - ro, y0 + ro, ro, 270))) [p[0], p[1], z]];
module p_ear(m) mirror([m, 0, 0]) difference() { p_skin([for (z = [-0.02, each [0 : (vl ? 0.6 : 0.1) : ea_t], ea_t]) ea_row(z)]);
    translate([ea_x + 0.01, 0, p_ap]) rotate([0, -90, 0]) cylinder(r = p_r[m] + p_f, h = p_e + 0.35 + 0.5, $fn = 72); }
// the hollow behind the grip, for the fingertips
fr_d = 5; fr_r = 2.6;
function fr_o(z) = z < -fr_d + 3 ? 3 - sqrt(9 - pow(-fr_d + 3 - z, 2)) : -ea_fil(-z, fr_r);       // how far in at depth z
module finger_room() p_frame() let (y0 = max(13.4 - p_z, -p_L + p_b - 5), y1 = max(y0 + 17, -p_L + p_b + 12) + 1.5)
    p_skin([for (z = [each [-fr_d : (vl ? 0.4 : 0.1) : -0.05], 0, 0.5]) let (i = fr_o(min(z, 0)) + 1.2, a = 23.5 - i, b = y0 + i, c = y1 - i, r = 8 - i) [for (p = concat(p_arc(a - r, c - r, r, 0), p_arc(-a + r, c - r, r, 90), p_arc(-a + r, b + r, r, 180), p_arc(a - r, b + r, r, 270))) [p[0], p[1], z]]]);
// the handle, one solid piece: a round grip, wide arms, one soft wave between them, the arms' ends round about the hinge
hg_y = -p_L + p_b; hg_r = 5; ha_r = 3.4; hw_0 = hg_y + 0.5; hw_1 = hg_y + 13.5;      // the grip's upper edge; the rounds of grip and arms; from where to where the wave goes
hs_z = vl ? 0.6 : 0.2; hs_y = vl ? 2 : 0.5;                                         // fine steps, in height and along the wave (a print's layers are 0.2)
function hw(y) = y <= hw_0 ? 1 : y >= hw_1 ? 0 : (1 + cos(180 * (y - hw_0) / (hw_1 - hw_0))) / 2;       // 1 the grip, 0 the arms
function hr_top(z, h, r) = z >= h ? 99 : z > h - r ? r - sqrt(max(0, r * r - pow(z - h + r, 2))) : 0;
function hr_bed(z, r) = let (c = r * (1 - 1 / sqrt(2))) z < c ? 2 * c - z : z < r ? r - sqrt(r * r - pow(r - z, 2)) : 0;      // 45 degrees on the bed, then round
function hr_in(z, w) = max(hr_bed(z, 2.73 + (4.6 - 2.73) * w), hr_top(z, p_ta + (p_t - p_ta) * w, ha_r + (hg_r - ha_r) * w));
he_c = -2.6;                                         // the ends' curve: from the hinge's height at the end to the arm's front
function he(z) = z < p_ax ? p_ax : he_c + (p_ax - he_c) * sqrt(max(0, 1 - pow((z - p_ax) / (p_ta - p_ax), 2)));
module p_d(w, y0, r) hull() { for (m = [-1, 1]) translate([m * (w - r), y0 + r]) circle(r, $fn = vl ? 32 : 144); translate([-w, 5]) square([2 * w, 1]); }
module h_ends(z, a) { y = he(z) - (z < 1.6 ? a : 0); w = p_wi + p_aw - a; r = max(0.5, 4.5 - a * 0.5); hull() { for (m = [-1, 1]) translate([m * (w - r), y - r]) circle(r, $fn = vl ? 24 : 64); translate([-w, -20]) square([2 * w, 1]); translate([-w, -200]) square([2 * w, 1]); } }
module h_ring(a) difference() { offset(delta = -a) p_d(p_wi + p_aw, -p_L, 18); offset(delta = a) hull() { p_d(p_wi, hg_y, 9); translate([-p_wi, 40]) square([2 * p_wi, 1]); } }
module h_band(a, b) translate([-200, a]) square([400, b - a]);
module h_layer(z) { a1 = hr_in(z, 1); a0 = hr_in(z, 0);
    if (a1 < 90) intersection() { h_ring(a1); h_band(-99, hw_0 + 0.01); }
    if (a0 < 90) intersection() { h_ring(a0); h_band(hw_1 - 0.01, 99); h_ends(min(z, p_ta - 0.01), a0); }
    if (a0 == a1) intersection() { h_ring(a1); h_band(hw_0, hw_1); } else for (y = [hw_0 : hs_y : hw_1 - 0.01]) let (a = hr_in(z, hw(y + hs_y / 2))) if (a < 90) intersection() { h_ring(a); h_band(y, min(hw_1, y + hs_y) + 0.01); } }
module handle() translate([0, 0, -p_ax]) {                // (its frame: the axis at 0)
    difference() { for (z = [0 : hs_z : p_t - hs_z / 2]) translate([0, 0, z]) linear_extrude(hs_z + 0.001) h_layer(z + hs_z / 2);
        rotate([90, 0, 90]) linear_extrude(300, center = true) polygon([[1.4, 0], [3.5, 2.1], [9, 2.1], [9, -1], [1.4, -1]]);      // the arms' ends clear the front while they turn
        translate([0, hg_y, 0]) hull() { rotate([90, 0, 90]) linear_extrude(44, center = true) polygon([[1, -1], [1, 5.5], [0, 5.5], [-5.5, 0], [-5.5, -1]]); rotate([90, 0, 90]) linear_extrude(72, center = true) polygon([[1, -1], [1, 1], [0, 1], [-1, 0], [-1, -1]]); } }       // room for the fingertips
    for (m = [0, 1]) mirror([m, 0, 0]) intersection() {
        difference() { translate([p_wi + 3, 0, p_ax]) rotate([0, -90, 0]) cylinder(r = p_r[m], h = 3 + 0.35 + p_e, $fn = 72); translate([p_wi + 0.01, 0, 0]) rotate([90, 0, 90]) linear_extrude(9) polygon([for (z = [p_ax : 0.2 : p_ta - 0.02]) [he(z) - 0.05, z], [9, p_ta], [9, -1], [p_ax - 0.05, -1]]); }
        linear_extrude(30) let (x0 = p_wi - 0.35 - p_e, r = p_r[m]) polygon([[x0, -r], [x0, 0.8 - r], [x0 + p_e + 0.2, r], [p_wi + 3, r], [p_wi + 3, -r]]); }
}
module handle_at(a) translate([gw / 2, -face_t - p_ap, p_z]) rotate([90 - a, 0, 0]) handle();

// ---- the cover. A slat's frame: x across, y along the way (+: towards the front edge), z outward, its inner face on the bed; it runs on tongues round y = 0
c_sx = 0.4;                                 // slat's end to the side
b_n = 0.6; b_t = 0.4; b_g = 0.3;            // the soft tracks: their lower face, their thickness (two layers); slat to slat outside, where slat pushes slat
b_q = 1.0;                                  // half the free length of a track at a gap: the slats are trapezoids, wide outside, narrow inside
// TRACKS: slim belts from the first slat to the last, so narrow that they are only outline: the slicer lays every soft line in one go over all slats and gaps ("not apply" for "only one wall on top surfaces", or it breaks
// them up). Inside each slat a belt gets wider, an ear on each side: that holds the slat. PLA and TPU don't stick, so shape alone holds them together: PLA below, beside and above the track.
b_tr = 1.68;            // a belt's width: four lines
b_ear = 1.2; b_el2 = 2.0;                   // an ear: how far out, how long
b_x = 4;                                    // the outermost belts' share begins this far from the drawer's sides
b_k = 2 * max(2, round((gw - 2 * b_x) / 21));      // how many: 16 on 4 wide
// the slats narrow gently towards their ends: over b_el they step back by b_eg on each side, so corners stand 1.3 apart. (The slicer begins outlines at corners: 0.3 apart, neighbors stuck together there)
b_el = 6; b_eg = 0.5;
module rx(a, b) translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) children();
module band_2d(i0 = 0, i1 = c_n) for (k = [0 : b_k - 1]) translate([b_x + (gw - 2 * b_x) * (k + 0.5) / b_k, 0]) { translate([-b_tr / 2, -i1 * c_p - (i1 == c_n ? b_el2 / 2 : c_p / 2)]) square([b_tr, (i1 - i0) * c_p + (i1 == c_n ? b_el2 / 2 : c_p / 2) + (i0 == 0 ? 0.4 : c_p / 2)]);
    for (i = [i0 : i1]) translate([0, -i * c_p - (i == 0 ? 0.6 : 0)]) let (a = b_tr / 2, l = b_el2 / 2) polygon([[-a, -l], [-a - b_ear, 0.4 - l], [-a - b_ear, l - 0.4], [-a, l], [a, l], [a + b_ear, l - 0.4], [a + b_ear, 0.4 - l], [a, -l]]); }
module slat(i, t = undef) { h = c_p / 2; e = b_g / 2; t = is_undef(t) ? c_ti(i) : t; p = [[h - b_q - 0.3, 0], [h - b_q, 0.3], [h - b_q, b_n + b_t], [h - e, t - 1.0], [h - e, t - 0.3], [h - e - 0.3, t]];
    difference() { union() { rx(c_sx, gw - c_sx) polygon(concat([for (q = p) [-q[0], q[1]]], [for (j = [5 : -1 : 0]) p[j]]));
            two() rx(i < c_n ? -c_td : 0, 3) offset(delta = 0.35, chamfer = true) offset(delta = -0.35) translate([-c_tl / 2, 0]) square([c_tl, c_tt]); }
        two() for (m = [-1, 1]) translate([0, 0, -1]) linear_extrude(20) polygon([[c_sx + b_el, m * (h - e)], [c_sx - 0.01, m * (h - e - b_eg)], [c_sx - 0.01, m * (h + 1)], [c_sx + b_el, m * (h + 1)]]); }
    // the last one has two round pins on each side, the second one 3.65 behind: it is the stop. The cover's end meets the end of the lower rails when the front edge stands right
    if (i == c_n) two() { translate([c_sx, -cl_l - 0.9, 0]) cube([14, 3.5, 1.8]); for (u = [-cl_l, 0]) translate([0, u, 0]) c_pin(); } }
cl_l = 3.65;
module c_oct(r) translate([0, 0.9]) polygon([[-r, -0.4 * r], [-0.55 * r, -r], [0.55 * r, -r], [r, -0.4 * r], [r, 0.4 * r], [0.55 * r, r], [-0.55 * r, r], [-r, 0.4 * r]]);
module c_pin() translate([-c_td, 0, 0]) hull() { translate([0.4, 0, 0]) rx(0, 4) c_oct(0.9); rx(0, 1) c_oct(0.6); }
// ---- THE FRONT EDGE. Frame: x from the left side's inner face, y back from the front's inner face, z over the slats' inner face (on the bed). It runs on two round pins on each side, cl_D apart; open, it
// stands behind the rear bins, under the cabinet's top (z_top + 1) and in front of its back. In the middle a dish to pull it shut (2 wide there is no room for one: pull on the tabs)
cl_pin = 9.5; cl_D = 4.2;                   // the rear pin; the pins' distance
cl_h = 5.42; cl_k = 0.197; cl_e = cl_pin + 3.5; cl_gw = 16.5;      // thickness at the front, its fall per mm; the rear edge; half the dish
tb_yb = gd + 7.25;            // how far it goes: tb_op, above; the open cover may reach this far back (the cabinet's back: gd + 7.65)
function cl_top(y) = cl_h - cl_k * (y - 0.2);
module cl_prof() polygon([[0.2, 0.4], [0.6, 0], [cl_e - 1.0, 0], [cl_e - 0.7, 0.3], [cl_e - 0.7, 1.0], [cl_e - 0.15, 2.0], [cl_e - 0.15, cl_top(cl_e) - 0.3], [cl_e - 0.45, cl_top(cl_e)], [1.0, cl_top(1.0)], [0.2, cl_h - 0.7]]);
module cl_dish() if (grid_width > 2) translate([gw / 2, 0, 0]) {
    hull() for (j = [0, 1]) let (d = j * 2.5) translate([0, 0, 1.4 + j * 2.8]) linear_extrude(0.01) offset(2, $fn = 48) offset(-2) polygon([[-cl_gw - d, 4.4], [cl_gw + d, 4.4], [cl_gw + d, 8.6 + j * 4.6], [-cl_gw - d, 8.6 + j * 4.6]]);
    translate([0, 0, 4.1]) hull() { translate([-cl_gw - 2.4, 4.1, 0.45]) cube([2 * cl_gw + 4.8, 4, 3]); translate([-cl_gw - 2.4, 4.6, 0]) cube([2 * cl_gw + 4.8, 3, 3]); } }
// ---- THE LATCH: two tabs on printed-in hinges at the edge, one in front of each thumb. Each reaches over the drawer's front and turns down behind it; springy arms at its sides carry bumps that click past a ridge in the
// front's pocket. The thumb goes into the dish, lifts the tab out and pushes the cover open in one movement; to lock, press the tab down
tb_w = 23; tb_u = 6; tb_n = 2.3; tb_r = 1.4; tb_g = 0.43;      // a tab's width; its axis (y, z); the hinge pin; room round it
tb_a = 1.57; tb_s = 0.8;                    // an arm's thickness (1.4 printed and liked, "maybe a little firmer": this is 36 % more click); the slit beside it
tb_b = 0.7; tb_wg = 0.95; tb_rh = 0.65;     // the bump; room beside the tab in the pocket; the ridge
tb_0 = tb_x - tb_w / 2; tb_1 = tb_x + tb_w / 2;
module tb_lr() for (m = [0, 1]) translate([2 * m * tb_x, 0, 0]) mirror([m, 0, 0]) children();      // both edges of one tab
module tb_2d() { intersection() { translate([tb_u, tb_n]) circle(2.9, $fn = 48); translate([-20, 0]) square(40); }
    offset(0.35, $fn = 20) offset(-0.35) polygon([[tb_u, 5.0], [tb_u, 2.95], [-2.35, 2.95], [-2.55, 0], [-4.3, 0], [-7.0, 2.7], [-7.0, 4.9], [-6.6, 5.3], [-3.2, 5.3], [2, 5.1]]); }
module tb_oct(r) translate([tb_u, tb_n]) rotate(22.5) circle(r, $fn = 8);
module tb_bump() translate([0, -2.75, 0]) rotate([90, 0, 0]) linear_extrude(1.9) polygon([[tb_0 + 0.3, 0], [tb_0 - 0.15, 0], [tb_0 - tb_b, 0.75], [tb_0 - tb_b, 1.05], [tb_0 + 0.3, 2.2]]);
module tb_body() { difference() { rx(tb_0, tb_1) tb_2d(); tb_lr() translate([tb_0 + tb_a, -20, -1]) cube([tb_s, 20 + 4.5, 20]); } rx(tb_0 - 2.6, tb_1 + 2.6) tb_oct(tb_r); tb_lr() tb_bump(); }
module tb_room() { rx(tb_0 - 0.3, tb_1 + 0.3) translate([-9, -1]) square([18.3, 12]); rx(tb_0 - 3.0, tb_1 + 3.0) { tb_oct(tb_r + tb_g);
    translate([tb_u - 0.7, tb_n]) square([1.4, tb_r * cos(22.5) + 0.8]); } }      // (0.8 mm for sagging threads over the pin; the slopes beside it hold it as before)
// under the tab a rest: open, the tab leans on it, 16 degrees forward (tb_lean): so it has room in front of the cabinet's back,, and does not come over the bins; it stiffens the edge there
module tb_rest() { rx(tb_0 - 1, tb_1 + 1) polygon(concat([[0.2, 0.4], [0.6, 0], [2.2, 0], [2.6, 0.4]], [for (y = [2.6, 0.2]) [y, tb_n + 0.65 / cos(tb_lean) - (tb_u - y) * tan(tb_lean)]])); }
tb_lean = 16;
// behind the pin the hub ends in a flat that comes to lie on a shelf of the edge when the tab is turned up by 50 degrees: a tab never lies back
tb_sa = 50; tb_sd = 1.5; tb_sr = norm([tb_sd, 2.3]);
module tb_hub() translate([tb_u, tb_n]) { rotate(tb_sa - 90) translate([tb_sd, -9]) square([9, 18 - 5.2]); difference() { square([5, 12]); circle(tb_sr, $fn = 64); } difference() { translate([0, -9]) square([5, 9.01]); circle(tb_sr, $fn = 64); } }
module tb_shelf() difference() { rx(tb_0 - 0.4, tb_1 + 0.4) translate([tb_u, tb_n]) difference() { union() { translate([1.1, -tb_n]) square([2.4, tb_n - tb_sd]); translate([1.6, -tb_n]) square([1.9, tb_n]); } difference() { circle(tb_sr + 0.35, $fn = 64); translate([-9, -9]) square([18, 9 - tb_sd]); } } }
// open, everything stays in front of tb_yb: tab and edge are cut flat there
module tb_rear() let (p = cl_pose(tb_op), c = cos(p[2]), q = sin(p[2])) rx(-5, gw + 5) polygon([for (u = [-1, 20]) [u, 0.9 + (tb_yb - p[0] - (u - cl_pin) * c) / q], [20, 30], [-1, 30]]);
module edge_tabs() difference() { two() difference() { tb_body(); rx(tb_0 - 0.1, tb_1 + 0.1) tb_hub(); } translate([0, tb_u, tb_n]) rotate([-tb_lean, 0, 0]) translate([0, -tb_u, -tb_n]) tb_rear(); }
module edge_bar() difference() { union() { difference() { union() { rx(c_sx, gw - c_sx) cl_prof(); two() for (u = [cl_pin - cl_D, cl_pin]) translate([0, u, 0]) c_pin(); } two() tb_room(); cl_dish(); } two() { tb_rest(); tb_shelf(); } } tb_rear(); }
module tab_pocket() translate([0, 0, z_tt - c_tt / 2]) difference() { rx(tb_0 - tb_wg, tb_1 + tb_wg) polygon([[0.1, 2.6], [-2.25, 2.6], [-2.25, -0.45], [-4.6, -0.45], [-5.9, 0.8], [-7.6, 2.5], [-7.6, 9], [0.1, 9]]);
    tb_lr() translate([0, -2.2, 0]) rotate([90, 0, 0]) linear_extrude(4.6) polygon([[tb_0 - tb_wg - 1, 1.35], [tb_0 - tb_wg, 1.35], [tb_0 - tb_wg + tb_rh, 2.0], [tb_0 - tb_wg + tb_rh, 2.25], [tb_0 - tb_wg, 2.95], [tb_0 - tb_wg - 1, 2.95]]); }
// ---- as it prints: outside up, the front edge at y = 0, then slat by slat. (The tracks end in the edge in front of the tabs' room)
module edge_turned() translate([gw, cl_pin, 0]) rotate([0, 0, 180]) children();
module band() translate([0, 0, b_n]) linear_extrude(b_t) difference() { band_2d(); edge_turned() two() translate([tb_0 - 0.3, 5]) square([tb_w + 0.6, 4.75]); }
module cover() { difference() { union() { edge_turned() edge_bar(); for (i = [1 : c_n]) translate([0, -i * c_p, 0]) slat(i); } band(); } edge_turned() edge_tabs(); }

// ---- where the slats are. s: the way of the edge's rear pin from the start of the rear bend; closed cl_s0, open tb_op. The page's picture does the same (configurator/units.js: coverPoses)
function rc_way(S) = let (S1 = gd - 3.1, q = t_R * PI / 2, h = z_tt - z_tb - 2 * t_R)      // the slats' way, back from the front: [y, z, angle]
    S < S1 ? [S, z_tt, 0] : S < S1 + q ? let (f = (S - S1) / t_R * 180 / PI) [y_v - t_R + t_R * sin(f), z_tt - t_R + t_R * cos(f), f] :
    S < S1 + q + h ? [y_v, z_tt - t_R - (S - S1 - q), 90] : S < S1 + 2 * q + h ? let (f = (S - S1 - q - h) / t_R * 180 / PI) [y_v - t_R + t_R * cos(f), z_tb + t_R - t_R * sin(f), 90 + f] : [y_v - t_R - (S - S1 - 2 * q - h), z_tb, 180];
cl_s0 = cl_pin - (gd - 3.1);
function cl_way(s) = let (w = rc_way(gd - 3.1 + s)) [w[0], w[1]];
function cl_find(p, lo, hi, i, d) = i == 0 ? cl_way(lo) : let (m = (lo + hi) / 2, q = cl_way(m)) (norm(p - q) > d) == (d == cl_D) ? cl_find(p, m, hi, i - 1, d) : cl_find(p, lo, m, i - 1, d);
function cl_pose(s) = let (p = cl_way(s), q = cl_find(p, s - cl_D - 1.5, s - cl_D + 3, 40, cl_D)) [p[0], p[1], atan2(q[1] - p[1], p[0] - q[0])];
function cl_last(s) = let (S = s + c_p * c_n, p = cl_way(S), q = cl_find(p, S + cl_l - 1, S + cl_l + 1.5, 40, cl_l)) [p[0], p[1], atan2(p[1] - q[1], q[0] - p[0])];
module edge_at(s) let (p = cl_pose(s)) translate([0, p[0], p[1]]) rotate([-p[2], 0, 0]) translate([0, -cl_pin, -c_tt / 2]) children();
module slat_at(s, i) let (p = i == c_n ? cl_last(s) : rc_way(gd - 3.1 + s + c_p * i)) translate([0, p[0], p[1]]) rotate([-p[2], 0, 0]) translate([gw, 0, -c_tt / 2]) rotate([0, 0, 180]) children();
module cover_at(s) { edge_at(s) { edge_bar(); edge_tabs(); } for (i = [1 : c_n]) slat_at(s, i) slat(i); }

// ---- names and joint marks, as on the other drawers (gridfinidrawer.scad: jm_marks, words). The sides' names lie in the slider's groove, the bottom's under the floor, the front's inside
module rc_dots(n) translate([0, 0, f_dz]) if (n == "floor") { for (r = [false, true], q = jm_floor_side(r)) jm_at(q, 2, false, jm_o); for (q = jm_floor_face) jm_at(q, 3, false, jm_o); } else jm_drawer(n == "front" ? "drawer_face" : "drawer_side_left");
module rc_words(n, colour, deep) let ($u = rc_u, $drawer_index = 0, g = model_sizes()) if (n == "floor") translate([0, 0, f_dz]) { r = floor(grid_depth / 2) * gu; X = [1, 0, 0]; Y = [0, 1, 0]; Z = [0, 0, 1]; q = deep;
        wl_on([gw / 2, r, 0], -X, Y, -Z, q, colour) wl_t(wl_word("drawer_floor"), wl_R, 0, -0.48 * wl_R, "center");
        for (x = grid_width % 2 == 1 ? [gw / 2] : [gw / 2 - gu / 2, gw / 2 + gu / 2]) wl_on([x, 0, 0], -X, Y, -Z, q, colour) wl_edge("edge_front");
        wl_on([0, gu / 2, 0], Y, X, -Z, q, colour) wl_edge("edge_left"); wl_on([gw, gu / 2, 0], -Y, -X, -Z, q, colour) wl_edge("edge_right"); }
    else line_words(n == "front" ? "drawer_face" : n == "side_left" ? "drawer_side_left" : "drawer_side_right", g, 0, deep, colour);
module rc_marks(n) if (!vl && !$jm_off) { rc_dots(n); if (assembly_marks && n != "side_left") rc_words(n, "one", jm_ink ? 0.4 : 0.6); }
module side_l() difference() { side(); if (assembly_marks && !vl) rc_words("side_left", "one", jm_ink ? 0.4 : 0.6); }
module side_r() difference() { translate([gw, 0, 0]) mirror([1, 0, 0]) side(); if (assembly_marks && !vl) rc_words("side_right", "one", jm_ink ? 0.4 : 0.6); }
// the second color's body, flush with the part
module rc_ink(n) if (jm_ink) intersection() { if (n == "floor") floor_whole(); else if (n == "front") front_whole(); else if (n == "side_left") side_whole(); else translate([gw, 0, 0]) mirror([1, 0, 0]) side_whole();
    union() { if (n == "side_right") translate([gw, 0, 0]) mirror([1, 0, 0]) rc_dots("side_left"); else rc_dots(n); if (assembly_marks) rc_words(n, "one", 0.4); } }

// ---- for the 3D view of the configurator: the parts in their places; the cover's own parts each at its origin, the page moves them. Second color: vl_up (lib/view_light.scad)
module rc_unit(n) {
    if (n == "drawer_floor") { floor_back(); rc_view_words("floor"); }
    else if (n == "drawer_side_left") { side(); rc_view_words("side_left"); }
    else if (n == "drawer_side_right") { translate([gw, 0, 0]) mirror([1, 0, 0]) side(); rc_view_words("side_right"); }
    else if (n == "drawer_face") { front(); key_in_place(); translate([gw, 0, 0]) mirror([1, 0, 0]) key_in_place(); rc_view_words("front"); }
    else if (n == "handles") handle_at(0);
    else if (n == "drawer_cover_edge") translate([0, -cl_pin, -c_tt / 2]) { edge_bar(); edge_tabs(); }
    else for (i = [30 : 2 : 40]) let (k = i == 30 ? c_n : 1) if (n == str("drawer_cover_", i)) translate([gw, 0, -c_tt / 2]) rotate([0, 0, 180]) {      // (a slat 3.0 thick .. 4.0 thick; 3.0: the last one)
        slat(k, i / 10); vl_up(1) translate([0, k * c_p, b_n]) linear_extrude(b_t) intersection() { band_2d(k - 1, k); translate([0, -(k + 0.5) * c_p]) square([gw, c_p]); } }
}
module rc_view_words(n) if (assembly_marks) vl_up(1) let ($wl_hover = true, $wl_fn = 8) rc_words(n, "second", 0.4);

module rc_pose(n) if (!print_layout) children(); else if (n == "floor") translate([0, 0, -f_dz]) children(); else if (n == "side_left") rotate([0, 90, 0]) children(); else if (n == "side_right") rotate([0, -90, 0]) translate([-gw, 0, 0]) children(); else rotate([-90, 0, 0]) children();
if (print_layout && !vl) let ($u = rc_u, $drawer_index = 0, n = rc_part == "floor" ? "drawer_floor" : rc_part == "side_left" ? "drawer_side_left" : rc_part == "side_right" ? "drawer_side_right" : rc_part == "front" ? "drawer_face" : "", f = n == "" ? undef : wh_face(n))
    wh_say(is_undef(f) || rc_part != "floor" ? f : concat([[f[0][0], f[0][1], f_dz]], [f[1], f[2], f[3], f[4]]), rc_part == "floor" ? m_tr([0, 0, -f_dz]) : rc_part == "side_left" ? m_rot_y(90) : rc_part == "side_right" ? m_rot_y(-90) * m_tr([-gw, 0, 0]) : m_rot_x(-90));
if (rc_part == "floor") rc_pose("floor") floor_back();
else if (rc_part == "side_left") rc_pose("side_left") side_l();
else if (rc_part == "side_right") rc_pose("side_right") side_r();
else if (rc_part == "front") rc_pose("front") front();
else if (rc_part == "handle") if (print_layout) translate([0, 0, p_ax]) handle(); else handle_at(0);
else if (rc_part == "key") if (print_layout) key(); else key_in_place();
else if (rc_part == "cover") cover();
else if (rc_part == "cover_band") band();
else for (n = ["floor", "side_left", "side_right", "front"]) if (rc_part == str(n, "_names")) rc_pose(n) let ($jm_off = false) rc_ink(n);
