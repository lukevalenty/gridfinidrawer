// THE JOINTS: every panel is held by solid plastic, in a fixed order. Included by gridfinidrawer.scad.
//
// Cabinet   1 BOTTOM   2 LEFT, 3 RIGHT: down into the bottom, then sd_S forward   4 BACK: against the sides, then sd_S down: now no side slides back
//           5 TOP: straight down (the drawer lock's frame wants that)   6 a BAR in each side, waiting there since before the top, is pushed to the rear: its teeth go under the top's lips
// Drawer    1 BOTTOM   2 LEFT, 3 RIGHT: straight on, 1 cm too far back   4 BACK: down between the sides   5 all three forward until they drop
//           6 FRONT: straight on, sp_up too high, then down over solid hooks: a prop at either end springs under a hook
// Springs: the two bars' tongues and the front's two props. They only stop the way back, and rest free. No other joint has one.
//
// Every room is drawn for a printer with the number joint_fit stands for: gap = what is wanted + the outlines' error of both parts (sd_g).
sd_f = -joint_fit;                      // how much fatter than drawn every outline prints (0.07: no number yet)
// Closed pockets print tighter than an outline tells: what is printed last stands 0.05 - 0.1 high, inner corners come out round (measured 30 December 2026 on two printers, with boards that fit into
// each other). So only a few upright faces are firm, near the end of a way. Everywhere else, over and under a part and in corners, there is sd_h of room.
sd_h = 0.2;
function sd_g(w, n = 1) = max(0.05, w + n * sd_f);       // a gap: wanted, between n outlines (layers are exact)

// ================================================================ cabinet
// THE FOOT. One shape for side - bottom and side - back. Frame of an edge (lib/joints_cabinet.scad: xw_edges): u along it, v into the wall from its inner face (less than 0: inside the
// cabinet), w across the panel, outward. The foot grows on the wall's skin, which is on the bed: its neck ends just under the wall's inner face, its rim reaches sd_r further in, over a lip of
// the panel: that holds the panel. Seen from above the foot has a nose: its leading end reaches further on the inside (45 degrees, so it prints), and the panel stands outside of that nose:
// so the wall can't move outward. And the neck ends sd_hk before the rim does: there the rim is a hook under the panel. The panel prints with the lip on its bed. Neither needs supports.
sd_S = 6;                               // the way a panel slides
sd_L = 7.5;                             // a foot's length. (Way and length together are what the outer edge of the panel has to bridge: 14)
sd_r = 2.4; sd_v = 0.35;                // the rim's reach; where the neck ends (a whole layer of the wall)
sd_lip = 2.4;                           // the lip: whole layers
sd_w = 5.4; sd_roof = 6.2;              // the rim's outer face; the pocket's roof, a bridge over a moving part: 0.8 above it
sd_n = 3; sd_nv = 5;                    // the nose: how much shorter the foot is at its outside, and where the slope ends (v)
sd_hk = 3;                              // the hook: its leading end reaches this far under the lip, along the wall's layers. This carries most when the cabinet is lifted
sd_pad = 0; sd_pl = 2.5;              // (how much higher the lip is at the end of the way: nothing, heights are not what gets snug)
sd_gap = 1.4;                           // solid between two feet's pockets
function sd_wl() = sd_lip + sd_pad + sd_g(sd_h + 0.05);         // the rim's face over the lip
function sd_use() = sd_S + sd_L + sd_g(0.15, 2) + sd_g(0.1, 2);         // what one foot takes along the edge
// home positions. Bottom: as many as there is room for, clear of the feet's large anchors, of the keys between cabinets that stand side by side and of the lock's blade
function sd_sort(L) = len(L) == 0 ? [] : let (m = min([for (q = L) q[0]])) concat([for (q = L) if (q[0] == m) q], sd_sort([for (q = L) if (q[0] > m) q]));
function sd_free(R, a, b, i = 0) = i >= len(R) ? (b > a ? [[a, b]] : []) : concat(R[i][0] > a ? [[a, min(b, R[i][0])]] : [], sd_free(R, max(a, R[i][1]), b, i + 1));
function sd_fill(q) = let (n = floor((q[1] - q[0] + sd_gap) / (sd_use() + sd_gap)), r = (q[1] - q[0] - n * sd_use()) / max(1, n + 1)) n < 1 ? [] : [for (i = [0 : n - 1]) q[0] + r * (i + 1) + i * sd_use() + sd_g(0.1, 2)];
sd_bottom = [for (q = sd_free(sd_sort(concat(xj_big ? [for (p = xj_pads, st = [p[2]]) [st[2] - 0.7, st[3] + 0.7]] : xj_foot(false), xj_side(false), xj_lock(false))), 2, back_y0 - 1), a = sd_fill(q)) a];
function sd_feet(e) = e < 0 ? sd_bottom : let (a = cab_z0 + 5 + sd_S, b = cab_z1 - 9 - sd_L, n = max(1, round((b - a) / 30))) b - a < 16 ? [a] : [for (i = [0 : n]) a + (b - a) * i / n];
echo(str("solid joints: feet of a side in the bottom ", len(sd_bottom), ", in the back ", len(sd_feet(0)), "; teeth of its bar ", len(sb_T)), sd_bottom);
function sd_dir(e) = e < 0 ? -1 : 1;    // the way it goes home, along u
module sd_uw(a, b) translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) children();      // a section (v, w), from u = a to b
// seen from above, (u, v): the leading end with its nose. h: grown by; w: ... and the way it came
module sd_plan(a0, d, h = 0, w = 0) let (a = d < 0 ? a0 : a0 - w, b = a0 + sd_L + (d < 0 ? w : 0), v1 = sd_nv - sd_n, r = -sd_r - (h > 0 ? sd_g(0.3) : 0)) translate([0, 0, -2]) linear_extrude(20)
    if (d < 0) polygon([[a - h, 1 - sd_r], [a - h + 1, r], [b + h, r], [b + h, 9], [a + sd_n - h, 9], [a + sd_n - h, sd_nv + (h > 0 ? h * 0.4 + sd_h : 0)], [a - h, v1 + (h > 0 ? h * 0.4 + sd_h : 0)]]);
    else polygon([[b + h, 1 - sd_r], [b + h - 1, r], [a - h, r], [a - h, 9], [b - sd_n + h, 9], [b - sd_n + h, sd_nv + (h > 0 ? h * 0.4 + sd_h : 0)], [b + h, v1 + (h > 0 ? h * 0.4 + sd_h : 0)]]);
module sd_foot(a, d) let (b = a + sd_L, c = 1) intersection() {
    sd_uw(a, b) let (q = sd_wl()) polygon([[sd_v, -0.5], [sd_v, q], [-sd_r, q], [-sd_r, sd_w - 0.6], [0.6 - sd_r, sd_w], [6.5, sd_w], [6.2, -0.5]]);
    translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(60) polygon([[a, -1], [a, sd_w - c], [a + c, sd_w], [b - c, sd_w], [b, sd_w - c], [b, -1]]);
    sd_plan(a, d);
    // the neck ends earlier
    difference() { translate([a - 50, -20, -2]) cube([200, 60, 30]); let (n = sd_hk + sd_g(0.2, 2)) translate([d < 0 ? a - 20 : b - n, -20, -5]) cube([20 + n, 60, 5 + sd_wl()]); }
}
module sd_pocket(a, d) let (e = sd_g(0.15, 2), h = sd_g(0.1, 2), v0 = -sd_r - sd_g(0.3), p = d < 0 ? a + sd_S - e : a - sd_S - e, q = p + sd_L + 2 * e, x0 = d < 0 ? a - h : a - sd_S, x1 = d < 0 ? a + sd_S + sd_L : a + sd_L + h) {
    // the window (the way in), wider at its mouth
    sd_uw(p, q) polygon([[v0, -1], [v0, sd_roof], [9, sd_roof], [9, -1]]);
    for (k = [0 : 4]) let (m = 0.2 * (5 - k)) translate([p - m, v0 - m, k * 0.2 - (k == 0 ? 1 : 0.02)]) cube([q - p + 2 * m, 12, k == 0 ? 1.2 : 0.22]);
    // the way home, over the lip, up to the nose. Where the lip starts it is beveled, so the foot finds it
    intersection() {
        let (o = d < 0 ? x0 : x1, n = sd_v - sd_g(0.25), m = d < 0 ? a + sd_hk : a + sd_L - sd_hk, P = [[d < 0 ? o + sd_pl : x0, d < 0 ? x1 : o - sd_pl, 0], [d < 0 ? o : o - sd_pl, d < 0 ? o + sd_pl : o, sd_pad]]) {
            for (k = P) sd_uw(k[0] - 0.01, k[1] + 0.01) polygon([[v0, sd_lip + k[2]], [v0, sd_roof], [9, sd_roof], [9, sd_lip + k[2]]]);
            sd_uw(d < 0 ? m : x0, d < 0 ? x1 : m) polygon([[n, -1], [n, 4], [9, 4], [9, -1]]);
        }
        sd_plan(a, d, h, sd_S + 3);
    }
    let (o = d < 0 ? p : q) for (k = [0 : 2]) let (m = 0.4 * (3 - k)) translate([o - m, v0, sd_lip - 0.2 * (k + 1)]) cube([2 * m, sd_v - v0, 1]);
}
// THE BACK'S FINGERS, into bottom and top: they keep both from sliding against the back. Behind each finger the panel goes right through the back's thickness: that shows as a small
// rectangle in the back's lower and upper edge. (A skin of the back over it would have to be printed in the air.)
sd_fw = 8; sd_ft = 2.6; sd_fh = 5;      // width, thickness, height
function sd_fx() = [for (k = [0 : grid_width - 1]) (k + 0.5) * gu];
module sd_at_rear(top) for (x = sd_fx()) translate([x, back_y0, top ? cab_z1 : cab_z0]) scale([1, 1, top ? 1 : -1]) children();        // w: out of the cabinet
module sd_fingers() for (t = [true, false]) sd_at_rear(t) rotate([90, 0, 0]) translate([0, 0, -sd_ft]) linear_extrude(sd_ft) polygon([[-sd_fw / 2, -1], [-sd_fw / 2, sd_fh - 1.2], [1.2 - sd_fw / 2, sd_fh], [sd_fw / 2 - 1.2, sd_fh], [sd_fw / 2, sd_fh - 1.2], [sd_fw / 2, -1]]);
module sd_finger_room(top) sd_at_rear(top) let (e = sd_g(0.12, 2), y1 = sd_ft + sd_g(sd_h)) { translate([-sd_fw / 2 - e, -sd_g(0.12), -1]) cube([sd_fw + 2 * e, y1 + sd_g(0.12), sd_fh + 0.8 + 1]);
    for (k = [0 : 3]) let (m = 0.2 * (4 - k)) translate([-sd_fw / 2 - e - m, -sd_g(0.12) - m, k * 0.2 - (k == 0 ? 1 : 0.02)]) cube([sd_fw + 2 * e + 2 * m, y1 + sd_g(0.12) + m, k == 0 ? 1.2 : 0.22]); }
module sd_wall_behind(top) sd_at_rear(top) translate([-sd_fw / 2 - 1.5, sd_ft + sd_g(sd_h), 0]) cube([sd_fw + 3, panel_t - sd_ft - sd_g(sd_h) - 0.01, panel_t - max(1, pe_r)]);
module sd_wall_room() for (t = [true, false]) sd_at_rear(t) translate([-sd_fw / 2 - 1.5 - sd_g(0.2, 2), sd_ft, -sd_g(0.15, 2)]) cube([sd_fw + 3 + 2 * sd_g(0.2, 2), 20, 20]);

// THE BAR. It lies in a groove of the wall's inner face, flush with it, along the top edge. Its foot runs under a ledge of the wall that slopes, so pulling draws it in; its teeth stand up into the top.
// It goes in from the FRONT, and home is toward the rear. Same frame ($e = 1): w = 0 is the wall's top edge. It prints on its lower edge.
//   waiting   its heel, at the end of a leaf at the rear, stands against solid plastic: no thumb pushes it further. A nub on the leaf looks out over the wall's edge: the top presses it down as it comes, and
//             with it the heel, out of the way. So a bar goes home only when the top is on. While it waits its front end stands 7 mm out of the cabinet: the top drawer doesn't close.
//   home      nub and heel rise again, unbent, wherever the bar gets snug. Friction holds the wedge, nub and heel have slopes: a pull at the hollow brings the bar back. A closed drawer keeps it in.
//   its key   a shoulder near its front end is wider than the rest, and the wall has room for that only in front. The other wall's bar, turned round, would have to take it all the way through.
// 4 mm deep, so it passes every kind of top drawer and what is above its rail (checks/check_top_bar.py).
sb_v = [0.15, 4.0]; sb_lo = -4;         // its body, and how far it reaches down
sb_f = 0.9; sb_fh = 1.1;                // its foot: reach, height at its root (the slope goes up from there)
sb_hi = 5; sb_h = 2.1;                  // the teeth's height over the wall; their heads' reach (45 degrees below)
sb_S = 8.8;                             // its way from where it waits to where it is drawn
sb_k = 1 / 9; sb_x = 3; sb_y = 1;       // its teeth are wedges: their undersides fall by this much along the bar. So it is pushed until it is snug, sb_y less to sb_x more than drawn: that takes up whatever the
                                        // heights are off by (one third of a millimeter up, half of that down)
sb_c = 2;                               // the wall reaches over its lower inner edge, 45 degrees: so no wall leaves the bar, and the bar stands in the top's windows
sb_L = 8.8;                             // a tooth's length
sb_e = 0.4;                             // its upper edge stays this far under the top: only the teeth touch the top
sb_F = sb_y + 0.3;                      // its front end: inside the wall, wherever it stops
sb_fv = 3.3;                            // in front of its body it is only so thick: it passes the leg of the drawer lock
sb_kw = [3, 1.9, 0.6];                  // the shoulder: length, reach, how much of the foot's slope it has
sb_ll = 17.5; sb_lt = 1.4; sb_lv = [0.4, 3.1];       // the leaf: length, thickness, from the inner side to here
sb_ls = 0.85; sb_nu = 3.2; sb_he = 2.5;        // how far the top presses it; length of its nub and of its heel
function sb_end() = back_y0 - sb_x - 0.8;                                  // its rear end, home
function sb_use() = sb_S + sb_L + sb_x + sd_g(0.2, 2) + sd_g(0.15, 2);       // what a tooth takes in the top, with its way
// as many as there is room for, between the dimples for the feet of a cabinet on top, the pockets for keys to a cabinet beside it, and the lock's frame: over a window there has to be a roof
function sb_teeth() = [for (q = sd_free(sd_sort(concat(xj_foot(true), [for (q = xj_side(true)) [q[0] - 0.5, q[1] + 0.5]], xj_lock(true))), lk_on() ? 9.6 : 8, sb_end() - sb_ll - 0.6 + sb_x + sd_g(0.15, 2)),
    n = [floor((q[1] - q[0] + sd_gap) / (sb_use() + sd_gap))]) if (n > 0) for (k = [0 : n - 1]) q[0] + sb_S + sd_g(0.2, 2) + k * (n > 1 ? (q[1] - q[0] - sb_use()) / (n - 1) : 0)];
sb_T = sb_teeth();
assert(len(sb_T) > 0, "this cabinet is not deep enough for the bar that holds its top");
sb_a = sb_T[0] - 0.6;                              // its body, from ...
sb_b = max(sb_T[len(sb_T) - 1] + sb_L + 0.6, sb_end() - 20);      // ... to
sb_grip = [6.5, 13.5];                  // the hollow for the thumb, near its front
module sb_flip(u) translate([2 * u + sb_L, 0, 0]) mirror([1, 0, 0]) children();          // (a tooth and its place in the top are drawn for a bar that goes the other way)
module sb_sec(o = sb_v[1]) let (i = sb_v[0], up = sb_lo + sb_fh, f = o < sb_v[1] ? 0 : sb_f) polygon(concat([[i + sb_c, sb_lo], [i, sb_lo + sb_c], [i, -sb_e], [o, -sb_e]], f > 0 ? [[o, up], [o + f, up + f], [o + f, sb_lo]] : [[o, sb_lo]]));
module sb_key_2d(d = 0, u = 0) let (o = sb_v[1], up = sb_lo + sb_fh + u, z = sb_kw[2]) polygon([[o - 1, sb_lo - d], [o - 1, up], [o, up], [o + z, up + z], [o + sb_kw[1] + 2 * d, up + z], [o + sb_kw[1] + 2 * d, sb_lo - d]]);
module sb_room_2d() let (g = sd_g(0.25), b = sd_g(0.12), o = sb_v[1] + g, up = sb_lo + sb_fh + g + sd_g(0.3), c = sb_c, k = sd_g(0.3)) polygon([[c + 0.15 - k, sb_lo - b], [-3, sb_lo + c + 3.15 - k], [-3, 1], [o, 1], [o, up], [o + sb_f, up + sb_f], [o + sb_f, sb_lo - b]]);
module sb_tooth(u) sb_flip(u) intersection() {
    union() { sd_uw(u, u + sb_L) polygon([[sb_v[0], -1], [sb_v[0], sb_hi], [sb_v[1] - 0.6, sb_hi], [sb_v[1], sb_hi - 0.6], [sb_v[1], -1]]);
        hull() for (t = [0, sb_L - 0.01], z = t * sb_k) sd_uw(u + t, u + t + 0.01) polygon([[sb_v[0] + 1, sb_hi - 1.7 - sb_h - z], [sb_v[0] - sb_h, sb_hi - 0.7 - z], [sb_v[0] - sb_h, sb_hi], [sb_v[0] + 1, sb_hi]]); }
    translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(60) polygon([[u, -2], [u, sb_hi - 1.2], [u + 1.2, sb_hi], [u + sb_L, sb_hi], [u + sb_L, -2]]); }
module sb_side(v0, v1) translate([0, v1, 0]) rotate([90, 0, 0]) linear_extrude(v1 - v0) children();          // seen from the inside, (u, w), from v0 to v1
module sb_leaf() let (E = sb_end(), l = sb_lo, t = sb_lo + sb_lt, p = sb_ls) difference() { union() {
    sb_side(sb_lv[0], sb_lv[1]) { polygon([[sb_b - 1, l], [sb_b - 1, -sb_e], [sb_b, -sb_e], for (a = [0 : 15 : 90]) [sb_b + 1.5 - 1.5 * cos(a), t + 1.5 - 1.5 * sin(a)], [E, t], [E, l + 0.5], [E - 0.5, l]]);
        polygon([[E - sb_nu, l + 0.5], [E - sb_nu, p - 0.8], [E - sb_nu + 0.8, p], [E - 1, p], [E - 0.2, p - 0.8], [E - 0.2, l + 0.5]]); }
    sb_side(sb_lv[1] - 0.1, sb_v[1] + sb_f) polygon([[E - sb_he - 0.9, l], [E - sb_he - 0.9, l + 0.4], [E - sb_he + 0.1, t], [E, t], [E, l + 0.5], [E - 0.5, l]]); }
    // (beveled like the bar: it passes the wall's lower edge on its way in)
    sd_uw(sb_b - 1.1, E + 1) let (q = sb_v[0] + sb_c) polygon([[q - 9, l - 1], [q, l - 1], [q, l], [q - 9, l + 9]]);
}
module sd_bar(click = true) {
    difference() {
        union() {
            // (its rear end is beveled: it finds the groove)
            intersection() { sd_uw(sb_a, sb_b) sb_sec(); translate([0, 0, -20]) linear_extrude(40) polygon([[sb_a, sb_v[0]], [sb_b - 0.8, sb_v[0]], [sb_b, sb_v[0] + 0.8], [sb_b, sb_v[1] + sb_f - 1.2], [sb_b - 1.2, sb_v[1] + sb_f], [sb_a, sb_v[1] + sb_f]]); }
            sd_uw(sb_F, sb_a + 0.01) sb_sec(sb_fv);
            // the shoulder. Without the lock the front end is as wide: it closes the groove
            sd_uw(sb_a, sb_a + sb_kw[0]) sb_key_2d(); if (!lk_on()) sd_uw(sb_F, sb_F + 1.4) { sb_sec(); sb_key_2d(); }
            for (u = sb_T) sb_tooth(u);
            if (click) sb_leaf();
        }
        // for the thumb: a hollow near the front, and one in every gap between two teeth
        for (m = concat([(sb_grip[0] + sb_grip[1]) / 2], [for (i = [0 : 1 : len(sb_T) - 2]) (sb_T[i] + sb_L + sb_T[i + 1]) / 2])) translate([m - 3.5, sb_v[0] - 1.01, sb_lo - 1]) cube([7, 2.4, 9]);
        sb_name();
    }
}
// its name, on its upper side behind the first tooth: one reads it when the bar waits in its wall. There is no room for more words. ($sb_right: a right bar is this one mirrored, so its name is mirrored once more)
module sb_name() if (assembly_marks && !$jm_off) let (r = !is_undef($sb_right) && $sb_right) translate([sb_T[0] + sb_L + 1.2, (sb_v[0] + sb_v[1]) / 2, -sb_e - 0.4]) mirror([0, r ? 1 : 0, 0]) linear_extrude(1) text(r ? "RIGHT" : "LEFT", size = 2.4, valign = "center", font = "Liberation Sans:style=Bold", $fn = 8);
module sb_groove() let (g = sd_g(0.12), f = sd_g(0.25), o = sb_v[1] + sb_f + sd_g(0.25), E = sb_end(), b = sb_b + sb_x + 0.3, p = E - sb_S, h = E - sb_y - sb_he - 0.9 - 0.3, r = E + sb_x + 0.3, down = sb_ls + 0.1) {
    sd_uw(-1, b) sb_room_2d();
    sd_uw(-1, sb_a + sb_kw[0] + sb_x + 0.4) sb_key_2d(g, f + sd_g(0.3));
    // its mouth, at the front, is wider
    hull() for (k = [0, 1]) translate([-0.01 - k, -3, sb_lo - g - 0.5 * k]) cube([0.01 + 0.9 * (1 - k) + k, 3 + sb_v[1] + sb_kw[1] + 2 * g + 0.4 * k, 1]);
    // where the leaf goes nothing reaches over it, and there is room under it
    translate([sb_b - sb_S - 0.3, -3, sb_lo - g]) cube([r - sb_b + sb_S + 0.3, 3 + sb_lv[1] + sd_g(0.3), 20]);
    translate([sb_b, -3, sb_lo - g]) cube([p + 0.15 - sb_b, 3 + o, 20]);
    hull() { translate([sb_b - sb_S, -3, sb_lo - g]) cube([0.01, 3 + o, 0.5]); translate([p - 3.5, -3, sb_lo - g - down]) cube([r - p + 3.5, 3 + o, 0.5]); translate([r - 0.01, -3, sb_lo - g]) cube([0.01, 3 + o, 0.5]); }
    // under the edge that stops the waiting heel it goes through when it is pressed down; behind that edge it rises again
    translate([p, -3, sb_lo - g - 0.5]) cube([r - p, 3 + o, sb_lt + g]);
    translate([h, -3, sb_lo - g]) cube([r - h, 3 + o, 20]);
}
// in the top: a window for every tooth, and over the lip the room for its head: the lip's slope rises the way the bar goes, both in steps of a layer. And at the rear the room for the nub, home
module sb_top_cut() { for (u = sb_T) sb_flip(u) let (e = sd_g(0.2, 2), h = sd_g(0.15, 2), gv = sd_g(0.12, 2), v0 = sb_v[0] - sb_h - sd_g(0.25, 2), v1 = sb_v[1] + gv, a = sb_v[0] - gv, U = u - sb_x - h, d = 0.2 / sb_k) {
        translate([u + sb_S - e, v0, -1]) cube([sb_L + 2 * e, v1 - v0, sb_hi + 1.9]);
        for (k = [0 : 3]) let (m = 0.2 * (4 - k)) translate([u + sb_S - e - m, v0 - m, k * 0.2 - (k == 0 ? 1 : 0.02)]) cube([sb_L + 2 * e + 2 * m, v1 - v0 + 2 * m, k == 0 ? 1.2 : 0.22]);
        translate([U, a, -1]) cube([u + sb_S - U, v1 - a, sb_hi + 1.9]);
        for (n = [0 : ceil((sb_S + sb_x + h) / d) - 1]) let (x0 = U + n * d, x1 = min(x0 + d, u + sb_S), w0 = floor((sb_hi - 0.7 - sb_h - (x1 - u) * sb_k - sd_g(0.1)) * 5 + 0.01) / 5) if (x1 > x0) sd_uw(x0 - 0.001, x1 + 0.001)
            polygon(concat([[a + 0.1, sb_hi + 0.9], [a + 0.1, w0 + 0.2]], [for (i = [0 : 30], j = [0, 1]) let (z = w0 + 0.2 * (i + j), x = max(v0, sb_v[0] - 0.2 * (i + 1))) if (z <= sb_hi + 0.9) [x, z]], [[v0, sb_hi + 0.9]]));
    }
    let (E = sb_end(), a = E - sb_y - sb_nu - 0.3, r = E + sb_x + 0.3) for (k = [0 : 6]) let (m = 0.2 * max(0, 5 - k)) translate([a - m, sb_lv[0] - 0.3, k * 0.2 - (k == 0 ? 1 : 0.02)]) cube([r - a + m, sb_lv[1] - sb_lv[0] + 0.6, k == 0 ? 1.2 : 0.22]);
}
module sd_wall_cut() xw_edges() if ($e > 0) sb_groove();
module sd_wall_add() { xw_edges() if ($e <= 0) for (a = sd_feet($e)) sd_foot(a, sd_dir($e)); }
// what the other panels give up at the walls, e as in xp_walls
module sd_panel_cut(e) if (e > 0) sb_top_cut(); else for (a = sd_feet(e)) sd_pocket(a, sd_dir(e));

// ================================================================ drawer
// BACK - SIDES. The back's ends are ridges, all the way up, in grooves of the sides that are open at the top: it slides down between them. Seen from above, x into the side, y to the rear:
// the ridge has a head behind a lip of the side (its first layers), and the side goes on behind the head. So nothing pushes the back out, and no side leaves it.
sr_x = [1.4, 3.2]; sr_y = [2.8, 5.0];   // neck and head: reach into the side, thickness (y)
sr_z = 1.8;                             // the groove's floor: this much over the side's lower edge
module sr_ridge(x0) translate([0, gd, side_z0 + sr_z + 0.1]) difference() { linear_extrude(drawer_height() - sr_z - 0.1) polygon([[x0 + 1, 0], [-sr_x[1], 0], [-sr_x[1], sr_y[1] - 0.4], [0.4 - sr_x[1], sr_y[1]], [-sr_x[0] - sd_g(0.22), sr_y[1]], [-sr_x[0] - sd_g(0.22), sr_y[0]], [x0 + 1, sr_y[0]]]);
    // (its lower end is thinner: it finds the groove)
    for (s = [0, 1]) translate([0, s * sr_y[1], 0]) rotate([s * 0, 0, 0]) translate([-10, s ? 0 : -1, 0]) rotate([90, 0, 90]) linear_extrude(20) polygon(s ? [[-0.7, -1], [1, -1], [1, 3], [0, 3]] : [[0, -1], [1.6, -1], [1, 3], [0, 3]]); }
module sr_groove() let (g = sd_g(0.25), f = sd_g(0.12), h = 0.3) translate([0, gd, side_z0 + sr_z]) {
    linear_extrude(300) polygon([[1, -f], [-sr_x[1] - h, -f], [-sr_x[1] - h, sr_y[1] + g], [-sr_x[0], sr_y[1] + g], [-sr_x[0], sr_y[0] + g], [1, sr_y[0] + g]]);
    translate([0, 0, drawer_height() - sr_z - 3]) hull() for (k = [0, 1]) translate([0, 0, k * 3]) linear_extrude(0.01) polygon([[1, -f - k], [-sr_x[1] - h - 0.3 * k, -f - k], [-sr_x[1] - h - 0.3 * k, sr_y[1] + g + k], [1, sr_y[1] + g + k]]); }
// BOTTOM - BACK. Tongues of the bottom go into the back as the three walls come forward, the bottom mj_d too high in them. When it drops, the head of each tongue stands behind a lip of the
// back's pocket: that holds the middle of a wide back
st_w = 10; st_h = 5.6; st_r = 5.4; st_n = 2.6;       // width, height, reach; where the head starts, how much lower it reaches than the neck
function st_s() = mj_d - 0.2;
function st_top() = min(st_h, floor_t - jt_z0 - 2.4);
module st_tongues() for (x = sd_fx()) translate([x - st_w / 2, gd - 1, jt_z0]) difference() {
    linear_extrude(st_top()) polygon([[0, 0], [0, st_r - 0.2], [1.2, st_r + 1], [st_w - 1.2, st_r + 1], [st_w, st_r - 0.2], [st_w, 0]]);
    translate([-1, 1 - sd_g(0.1), -1]) cube([st_w + 2, st_n + sd_g(0.1), 1 + st_s()]); }
module st_pockets() for (x = sd_fx()) let (h = st_top() + mj_d + sd_g(0.2), e = sd_g(0.2, 2), y1 = st_r + 0.8, z0 = st_s() - sd_g(sd_h), z1 = -sd_g(sd_h)) translate([x - st_w / 2 - e, gd - 1, jt_z0]) {
    translate([0, 0, z0]) cube([st_w + 2 * e, y1 + 1, h - z0]);
    translate([0, 1 + st_n - sd_g(sd_h), z1]) cube([st_w + 2 * e, y1 - st_n + sd_g(sd_h), h - z1]);
    hull() for (k = [0, 1]) translate([-0.8 * (1 - k), 1 - 0.01 + k * 0.8, z0]) cube([st_w + 2 * e + 1.6 * (1 - k), 0.01, h - z0 + 0.6 * (1 - k)]); }

// FRONT - SIDES. The solid hooks below: the front comes straight on, sp_up too high, and goes down; their slope makes it snug. The upper hook carries a bump on its outer side.
// THE PROP. A tongue of the front beside that hook, hidden behind the side's end. On the way down its tooth rides over the bump, then it stands under it: lifting the front presses it lengthwise.
// The hook's tip meets solid plastic of the front first, however the front is held: the bump ends 3 mm nearer to the side.
sp_w = [2.8, 3.4];                      // the hooks' widths, lower and upper
sp_b = 1.3; sp_bh = 2.3; sp_br = 3.0;   // the bump: reach, height, depth
sp_g = 0.25;                            // free beside it
function sp_h(z) = let (p = sp_q(z)) [p[0] + 0.25 + 2 * sd_f, p[1] - 0.12, p[2]];      // (the hook's slot prints narrower than drawn: so much wider, and the front comes to rest at its height)
function sp_q(z) = [2.6, z < oh_u() ? sp_w[0] : sp_w[1], 3.1];
function sp_z0() = oh_u() + oh_n - sp_bh - 0.3;           // the bump's lower face
function sp_top() = sp_z0() - sd_g(0.2, 2);               // the prop's end
function sp_s0() = kc_on() ? kc_s0() : face_z0_() + 3.5;                      // its root (over the clips' channel: lib/front_clips.scad)
function sp_L() = sp_top() - 1.3 - sp_s0();
function sp_bend() = kc_on() && sp_L() < 21 ? sp_b - 0.4 : sp_b;                                // how far it bends
// 1 % at most, also printed 0.15 mm too fat at every face
function sp_t() = max(kc_on() ? 1.2 : 1.4, min(2.6, floor((0.01 * pow(sp_L(), 2) / 1.5 / (sp_bend() + 0.3) - 0.3) * 10) / 10));
sp_r = 5;                               // its depth in the front
function sp_t0() = sp_w[1] + sp_b + sp_g + sp_b - sp_bend();
module sp_hooks() for (z = sp_zs()) { oh_hook(z, sp_h(z)); if (z == oh_u()) translate([sp_z0(), 0, sp_w[1] - 0.6]) rotate([90, 0, 90]) rotate([0, 0, 0]) mirror([0, 0, 0]) linear_extrude(sp_bh) polygon([[-0.6, 0], [-0.6, sp_b + 0.5], [sp_br - 0.8, sp_b + 0.5], [sp_br, sp_b - 0.3], [sp_br, 0]]); }
module sp_bump_bevel() translate([sp_z0() + sp_bh, 0, sp_w[1] + sp_b]) rotate([-90, 0, 0]) translate([0, 0, -1]) linear_extrude(9) polygon([[-sp_b - 0.2, -0.01], [1, -0.01], [1, sp_b + 1.2]]);
// (its tooth is beveled at the front's face: a front held 1 mm to the side pushes it aside, and it cannot be bent further than its room, 0.5 more than it needs, or deeper than 0.8)
module sp_prop() { sp_prop_1(); po_fin(); }
module sp_prop_1() difference() { sp_prop_0(); let (T = sp_top(), t = sp_t0() - sp_b) translate([T - 6, 0, t]) rotate([90, 0, 90]) linear_extrude(8) polygon([[-0.01, -0.01], [1.3, -0.01], [-0.01, 1.3]]); }
module sp_prop_0() { t0 = sp_t0(); T = sp_top(); s = sp_s0(); t = sp_t(); rotate([-90, 0, 0]) mirror([0, 1, 0]) linear_extrude(sp_r) {
    translate([s - 1.5, t0]) square([T - s + 1.5, t]);
    polygon([[T, t0 + 0.1], [T, t0 - sp_b + 0], [T - 1.6, t0 - sp_b], [T - 1.6 - sp_b, t0], [T - 1.6 - sp_b, t0 + 0.1]]);
    for (m = [0, 1]) translate([0, m ? 2 * t0 + t : 0]) mirror([0, m]) polygon([[s - 0.01, t0 + 0.1], [s - 0.01, t0 - 1.5], for (a = [90 : -15 : 0]) [s + 1.5 - 1.5 * sin(a), t0 - 1.5 * (1 - sin(90 - a)) ]]); } }
// its room: narrow beside the tongue (a wall of 1 mm stays to the hook's room), wider from where the bump passes
// The front comes on this much too high, and it stops on the hooks' feet, solid on solid: its slots are made for the hooks here. Nothing pinches in height
sp_up = 6.2;
function sp_f(z) = z + oh_n + 0.05;
// where the hooks stand. The lower one so high that its window stays inside the front; in a low drawer there is no room for that: there the window is open at the front's lower edge
function sp_zs() = let (u = oh_u(), c = face_z0_() + 0.8 + sp_up + 0.5, a = u - c >= 19 ? c : face_z0_() + 5.4) u - a >= oh_H + oh_up + 0.4 ? [a, u] : [u];
function sp_open(z) = z - sp_up - 0.5 < (z == oh_u() && len(sp_zs()) > 1 ? sp_zs()[0] + oh_H + oh_dn + 0.5 : face_z0_()) + 0.8;      // (and in a drawer of 4 units the upper one runs into the lower: no sliver between them)
module sp_room(z, p, open = undef) let (R = oh_R(p) + 0.25 + ob_g, l = z + oh_H - oh_d, f = sp_f(z), w = p[0] - 0.6, t0 = -oh_x, t1 = p[1] + oh_x, top = z + oh_H + oh_dn + 0.5) translate([0, 0, t0]) linear_extrude(t1 - t0)
    polygon(concat([[z - sp_up - 0.5, -1], [z - sp_up - 0.5, (is_undef(open) ? sp_open(z) : open) ? R : R - 2.4], [z - sp_up + 1.9, R], [top, R], [top, p[0] + 0.8]], or_smooth ? [[l + 0.8 / oh_k, p[0] + 0.8], [l, p[0]]] : [for (i = [4 : -1 : 1], k = [0, 1]) [l + 0.2 / oh_k * (k == 0 ? i : i - 1), p[0] + 0.2 * (i - 1)]], [[l, w], [f + 0.5, w], [f, w - 0.5], [f, -1]]));
module sp_mouth(z, p) hull() for (q = [[0.8, -0.01], [0, 0.8]]) translate([z - sp_up - 0.5, q[1] - 0.01, -oh_x - q[0]]) cube([sp_f(z) - z + sp_up + 0.5, 0.01, p[1] + 2 * oh_x + 1.4 * q[0]]);      // (wider at its mouth, less so beside the prop: a wall of 0.7 stays)
module sp_prop_room() { po_room(); t0 = sp_t0(); s = sp_s0(); e = sp_top() + sp_bh + 1.4; w = t0 + sp_t() + sp_b + 0.5; m = sp_z0() - sp_up - 0.8;
    translate([s, -1, t0 - 0.35]) cube([e - s, sp_r + 0.8 + 1, w - t0 + 0.35]); translate([m, -1, sp_w[1] - 0.1]) cube([e - m, sp_r + 0.8 + 1, w - sp_w[1] + 0.1]); }
// THE RIB between the two hooks of a wall, in a groove of the front that ends above what the lower hook holds. The front of a lower drawer has solid plastic there: it does not come onto a higher wall.
// (A wall of 4 units has no room for a rib, and its front no groove: so it, too, stops at the rib of any other wall.)
sr_rib = [2.1, 1.8]; sr_ribg = 0.45;     // width, reach; free beside it (it only has to be in the way of a wrong front)
function sp_rib() = let (Z = sp_zs()) len(Z) < 2 ? [0, 0] : [Z[0] + oh_H + oh_dn + 0.5 + 1 + sp_up + 0.5, Z[1] + 0.5];          // from, to
function sp_ribbed() = let (r = sp_rib()) r[1] - r[0] > 3;
module sp_rib_add() if (sp_ribbed()) let (r = sp_rib()) hull() for (q = [[0, sr_rib[1] - 0.5], [0.5, sr_rib[1]]]) translate([r[0] + q[0], -0.5, 0]) cube([r[1] - r[0] - q[0], 0.5 + q[1], sr_rib[0] - q[0]]);
module sp_rib_cut() if (sp_ribbed()) let (r = sp_rib()) translate([r[0] - sp_up - 0.5, -1, -sr_ribg]) cube([r[1] - r[0] + sp_up + 0.7, 1 + sr_rib[1] + 0.6, sr_rib[0] + 2 * sr_ribg]);
module sd_face_cut() { or_dl() or_at_E(false) { for (z = sp_zs()) { sp_room(z, sp_q(z)); sp_mouth(z, sp_q(z)); } sp_prop_room(); sp_rib_cut(); } if (kc_on()) { kc_slots(); kc_cut(); } else tf_slots(face_z0_()); }
sd_no_spring = false;                   // for checks: the front without its props, the bar without its tongue
module sd_face_add() if (!sd_no_spring) or_dl() or_at_E(false) sp_prop();

module sd_side() {
    difference() {
        union() { translate([-dt, 0, side_z0]) cube([dt, drawer_len, drawer_height()]); }
        place([-dt, -1, slide_z()], X, Z, Y) linear_extrude(drawer_len + 2) groove_2d();
        sk_drawer_mouth();
        rotate([0, 0, 90]) mj_side_lugs(true);
        sr_groove();
    }
    or_at_E(false) { difference() { sp_hooks(); sp_bump_bevel(); } sp_rib_add(); }
    difference() { place([-dt + groove_depth, 0, slide_z()], Y, Z, neg(X)) ts_drawer_bump(); translate([-50, gd, -50]) cube(400); }
}
module sd_back() difference() {
    union() { let (a = sd_g(0.12)) translate([a, gd, side_z0]) cube([gw - 2 * a, bt, drawer_height()]); or_dl() sr_ridge(0); }
    st_pockets();
}
// BOTTOM - FRONT. T-shaped tabs of the bottom, which the front goes down over: they hold its middle, down at the bottom
tf_w = 6; tf_s = 2.8; tf_n = 2.6; tf_r = 5.4; tf_h = 3.6; tf_g = 0.3;        // neck; how much wider the head is, each side; where it starts; reach; height; room behind it
module tf_tabs() let (w = tf_w / 2, h = w + tf_s) for (x = or_tx()) translate([x, 0, jt_z0]) scale([1, -1, 1]) { linear_extrude(tf_h) translate([-w, -1]) square([2 * w, 1 + tf_r - 0.5]);
    hull() for (q = [[tf_h - 0.8, 0], [tf_h, 0.8]]) linear_extrude(q[0]) polygon([[-h + q[1], tf_n], [h - q[1], tf_n], [h - q[1], tf_r - 0.6], [h - q[1] - 0.6, tf_r], [0.6 + q[1] - h, tf_r], [q[1] - h, tf_r - 0.6]]); }
module tf_slots(z0) let (w = tf_w / 2, h = w + tf_s + 0.45, R = tf_r + 0.8) for (x = or_tx()) translate([x, 0, 0]) scale([1, -1, 1]) {
    translate([0, 0, jt_z0 - 0.5]) linear_extrude(tf_h + 0.5 + 2.4) polygon([[-w - 0.45, -1], [-w - 0.45, tf_n - tf_g], [-h, tf_n - tf_g], [-h, R], [h, R], [h, tf_n - tf_g], [w + 0.45, tf_n - tf_g], [w + 0.45, -1]]);
    translate([-h - 0.5, -1, z0 - 1]) cube([2 * h + 1, R + 1, jt_z0 - 0.3 - z0 + 1]); }
// SUPPORTS of a flush bottom (floor_flush): one comb along each edge, a body of its own. Its teeth stand under the lugs, 0.2 mm below them and half a millimeter beside the bottom, on ridges, so little
// touches; the strip that joins them lies outside: take hold of it and the whole comb comes off. It only ever stands under a lug, on the bed: nothing of it gets into a pocket.
fs_gap = 0.2; fs_r = 0.9; fs_p = 2.6;   // room under a lug; a ridge, from one to the next
fs_in = 0.5; fs_x = [6.8, 10.8]; fs_h = 1;       // beside the bottom; the strip: from, to (outward from the bottom's edge), height
module fs_tooth(a, b, r, h = 0, up = 0) let (n = max(1, floor((b - a - fs_r) / fs_p + 0.5)), top = jt_z0 + up - df_z0 - fs_gap) translate([0, 0, df_z0]) {
    translate([a, fs_in, 0]) cube([b - a, fs_x[0] + 0.5 - fs_in, fs_h]);
    for (i = [0 : n]) translate([a + (b - a - fs_r) * i / n, fs_in, 0]) { cube([fs_r, r - fs_in, top]); if (h > 0) cube([fs_r, 2.2 - fs_in, top + h]); } }
module fs_strip(a, b) translate([a, fs_x[0], df_z0]) cube([b - a, fs_x[1] - fs_x[0], fs_h]);
module sd_floor_supports() if (floor_flush) {
    or_dl() rotate([0, 0, 90]) let (Q = mj_at()) { for (q = Q) fs_tooth(q[0] + mj_c(q) - 0.2, q[1] - mj_p(q) + 0.2, mj_v[1] - 0.6); fs_strip(Q[0][0] + mj_c(Q[0]) - 0.2, Q[len(Q) - 1][1]); }
    let (X = sd_fx()) translate([0, gd, 0]) { for (x = X) fs_tooth(x - st_w / 2, x + st_w / 2, st_r + 1, st_s()); fs_strip(X[0] - st_w / 2, X[len(X) - 1] + st_w / 2); }
    let (X = or_tx(), h = tf_w / 2 + tf_s) mirror([0, 1, 0]) { for (x = X) if (kc_on()) fs_tooth(x - h, x + h, kc_reach(), up = kc_leg()); else fs_tooth(x - h, x + h, tf_r); fs_strip(X[0] - h, X[len(X) - 1] + h); }
}
// HOW THE PARTS GO TOGETHER, for pictures and instructions: mm from where each part ends up. Cabinet: [a side stands so far to the rear and goes forward, the back starts so far up, a bar waits so far to the
// front (less than 0) and goes to the rear, its front end at home, its rear end at home, it may go on so far until it is snug, the middle of the hollow where a thumb pulls it back: all y]. A bar comes in
// from the front. Drawer (in_d): [its walls start so far to the rear, and so much lower than they end, its front starts so far up]
function sd_moves() = [sd_S, sd_S, -sb_S, sb_F, sb_end(), sb_x, (sb_grip[0] + sb_grip[1]) / 2];
function sd_moves_d() = [mj_S, mj_d, sp_up];
module sd_floor_add() { xd_step(); or_dl() rotate([0, 0, 90]) mj_side_lugs(false); if (kc_on()) kc_tabs(); else tf_tabs(); st_tongues(); }

// ================================================================ BOTTOM - SIDES of a drawer: the short slide
// Lugs of the bottom go straight into windows of the side; then the side is pushed forward by mj_S (1 cm, however deep the drawer is), and a lip of the side stands in a groove of every lug. Nothing bends.
// The back, and then the front, keep the side from sliding out again. (Numbers are written as a fraction where the page's reader would take them for a setting.)
//
// THE LUG. Seen from the drawer's front, u to the rear, v out of the bottom's edge into the side, w up:
//      a slab as thick as the bottom allows, and at its outer end a ridge that stands up. The side's lip hangs down behind the ridge.
//      Both parts print flat and without supports: the ridge grows upward, the lip is the side's first layers. The ridge leans in a little (1:mj_k), so pulling draws the side down and in.
//      Its rear end has a 45 degree shoulder (as every block here): the drawer's weight stands on it.
// Front half of the drawer: ONE wide lug in a cell, rear half: TWO small ones. So a side does not go on shifted by a cell or turned round.
jt_z0 = floor_flush ? df_z0 + 2.6 : fl_z0;          // the lower edge of the joints round the drawer's bottom (flush: 2.6 over the bed, whole layers, on supports)
mj_gap = sd_g(0.16);      // (until the bottom drops, the lean of lip and ridge gives 0.2 more)
mj_ey = 0.1 - 2 * joint_fit; mj_ea = mj_ey + 0.1;                         // room between two faces that both print as outlines: it goes together on a printer that prints every face 0.15 mm too fat
mj_S = 20 / 2;                            // the way it slides
mj_1 = [[21.7, 37.7]]; mj_2 = [[9.0, 16.0], [28.7, 35.7]];      // a cell's lugs: ONE, TWO [front end, rear end]
mj_0 = [each [[21.7, 39.3]]];                  // the foremost one is wider than any other window: a side a whole cell too far forward does not go on
mj_v = [1.8, 5.5]; mj_k = 4;            // the lip's thickness where it leaves the side; the lug's reach; the lean
mj_ld = floor((floor_t - 1.9 - jt_z0) / 0.2 + 0.01) * 0.2 < 7.1 ? 0.4 : 2.4;      // how long the lip's beveled front end is
mj_thin = floor((floor_t - 1.9 - jt_z0) / 0.2 + 0.01) * 0.2 < 7.1;      // a bottom thinner than usual
mj_d = mj_thin ? 0.4 : 0.8;              // THE DROP. While the side slides, the bottom rides this much higher on the windows' floor, with 0.4 of room round the lip. At the end it falls
                                        // behind a step: that is felt, it holds the side from sliding back by solid plastic, and the lean takes half of the room away
function mj_g(h) = min(3.2, h - 2.2);         // the groove's depth ...
function mj_e(h) = mj_g(h) - mj_d - 0.2;            // ... and how much of it the lip fills
function mj_p(q) = q[1] - q[0] > 10 ? (mj_thin ? 0.4 : 1) : 3;                            // the shoulder
function mj_h() = min(9, floor((floor_t - 1.9 - jt_z0) / 0.2 + 0.01) * 0.2) - mj_d;
// (the wide ones are so much lower that no small one gets into a wide window: a side turned round does not go on. A thin bottom has less height: there the drop is half as high, and so is this)
// (and a wide one has its lower front corner cut off, more than its shoulder at the rear, and the window is filled there: turned round it does not go in either)
function mj_c(q) = q[1] - q[0] > 10 ? min(5, mj_hq(q) - 0.2) : 0.3;      // (a small one: just a bevel, so it also drops in when it is printed fat)
function mj_hq(q) = let (h = mj_h()) q[1] - q[0] > 10 ? h - (mj_thin ? 1.2 : 1.6) : h;
function mj_at() = [for (k = [0 : grid_depth - 1], q = kp_kind(2, grid_depth, k) != 1 ? mj_2 : k == 0 && grid_depth > 2 ? mj_0 : mj_1) [q[0] + k * gu, q[1] + k * gu]];
module mj_run(a, b) translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) children();      // a section (v, w) from u = a to b
function mj_t(d) = mj_v[0] + d / mj_k;  // the lip's thickness, d below the lug's top
// the lug. g: room between lip and ridge
module mj_lug(q) let (h = mj_hq(q), g = mj_gap, R = mj_v[1], a = q[0], b = q[1], z = h - mj_g(h)) difference() {
    intersection() {
        mj_run(a, b) polygon([[-0.5, 0], [R - 0.8, 0], [R, 0.8], [R, h - 0.8], [R - 0.8, h], [mj_t(0) + g, h], [mj_t(mj_g(h)) + g, z], [0.3, z], [-0.01, z + 0.3], [-0.01, h], [-0.5, h]]);
        // its ends: the shoulder at the rear, a taper at the front; both find the window
        translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(40) let (c = mj_c(q)) polygon([[a + c, 0], [b - mj_p(q), 0], [b, mj_p(q)], [b, h], [a, h], [a, c]]);
        linear_extrude(40, center = true) polygon([[a, -1], [a, R - 1.6], [a + 1.6, R], [b - 1.6, R], [b, R - 1.6], [b, -1]]);
    }
    // the groove is wider where the lip comes in (from the rear: the side slides forward)
    hull() { mj_run(b - 2.5, b - 2.49) mj_free(g, 0, h); mj_run(b, b + 0.1) mj_free(g, 0.5, h); }
}
module mj_free(g, x, h) polygon([[0, h + 1], [mj_t(-1) + g + x, h + 1], [mj_t(mj_g(h)) + g + x, h - mj_g(h)], [0.3, h - mj_g(h)], [0, h - mj_g(h) + 0.3]]);
// the side's hollow for it: the window (the way straight in) and the room under the lip
module mj_room(q) let (h = mj_hq(q), a = q[0], b = q[1], e = mj_gap, s = mj_ey * sqrt(2), D = mj_v[1] + 0.7, H = h + e + mj_d, z = h - mj_e(h), sl = mj_thin && b - a > 10 ? 0.25 : 0.4, w0 = a - mj_S - sl, w1 = b - mj_S + sl) {
    // window: its floor is mj_d higher, up to the step. Its mouth is wider all round
    let (c = (q[1] - q[0] > 10 ? mj_c(q) - 0.2 : 0), z0 = mj_d - gb_b) translate([0, D, 0]) rotate([90, 0, 0]) linear_extrude(D + 1) polygon([[w0, z0 + c], [w0 + c, z0], [w1, z0], [w1, H], [w0, H]]);
    translate([a - mj_ea, -1, -gb_b]) cube([max(0.1, w1 - a + mj_ea), D + 1, 1.5]);
    let (c = (q[1] - q[0] > 10 ? mj_c(q) - 0.2 : 0), z0 = mj_d - gb_b) for (k = [0 : 5]) let (m = 1.2 * (1 - k / 6), n = m * 0.7) translate([0, (k + 1) * 0.2, 0]) rotate([90, 0, 0]) linear_extrude(0.21) polygon([[w0 - m, z0 + c - n], [w0 + c - m, z0 - n], [w1 + m, z0 - n], [w1 + m, H + n], [w0 - m, H + n]]);
    // under the lip. The lip's outer face in steps of a layer; its front end starts thin, so it finds the groove
    difference() {
        intersection() { translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(40) polygon([[max(w1, a - mj_ea) - 0.01, -gb_b], [b - mj_p(q) + s - gb_b, -gb_b], [b + mj_ey, mj_p(q) + mj_ey - s], [b + mj_ey, H], [w1 - 0.01, H], [w1 - 0.01, mj_d - gb_b], [max(w1, a - mj_ea) - 0.01, mj_d - gb_b]]); translate([0, -1, -5]) cube([500, D + 1, 50]); }
        mj_run(w1 - 1, b + 5) polygon(concat([[-2, H + 1], [-2, z + 2.6], [0.6, z]], let (n = max(0, ceil(mj_e(h) / 0.8 - 0.01) - 1)) [for (j = [n : -1 : 0], k = [0, 1]) [mj_v[0] + 0.2 * j, k == 0 && j == n ? z : h - 0.8 * (k == 0 ? j + 1 : j)]], [[mj_v[0], H + 1]]));
    }
    hull() { mj_run(w1 - 0.02, w1 - 0.01) polygon([[mj_thin ? 1.4 : 1.0, z - 0.01], [mj_thin ? 1.4 : 1.0, H], [D, H], [D, z - 0.01]]); mj_run(w1 + mj_ld, w1 + mj_ld + 0.01) polygon([[mj_t(mj_g(h)), z - 0.01], [mj_t(mj_g(h)), H], [D, H], [D, z - 0.01]]); }
    hull() { mj_run(w1 - 0.02, w1 - 0.01) translate([-1, 1]) square([D + 1, z - (mj_thin ? 0.9 : 0.2)]); mj_run(w1 + mj_ld, w1 + mj_ld + 0.01) translate([-1, 1]) square([D + 1, z - 1]); }
}
module mj_side_lugs(p) translate([0, 0, jt_z0]) for (q = mj_at()) if (p) mj_room(q); else mj_lug(q);

// ================================================================ the solid hooks between a drawer's front and its sides
// A lip of the front goes into a slot of a hook on the side's end that gets narrower. The lip is as thick as its layers say, which is exact; only the slot is an outline and may be up to 0.3 mm too wide or
// too narrow. The slope is gentle enough to stay where it was pushed. The lip has steps of one layer that follow it, so it bears at its tip and at its foot.
module or_dl() { children(); translate([gw, 0, 0]) mirror(X) children(); }
or_smooth = false;                      // the lips' steps as one slope (for calculations)

ob_g = 0.8;                             // room behind it, under a bridge
// the side's hollow: the lip's back in steps of a layer

// ---- hooks on the sides' ends. Frame: s up, r out of the side's end into the panel, t from the side's inner face toward its outer one
oh_k = 1 / 4; oh_d = 3.6;               // slope; the lip stands this deep in the slot
oh_n = 5.5; oh_h = 5.2;                 // the hook's foot; its slot's depth
oh_H = oh_n + oh_h; oh_up = 5.4;        // its height; the panel starts this much higher
oh_dn = 1.2;                            // it may seat this much deeper or higher (0.15 mm on every outline)
// [lip, width (t), the hook's tip]: front; rear (the slide groove runs through the back: 4.5 mm are left)
// the front's lower one is narrower than the rear's: a front held at the rear finds no place for it, and higher up the rear's finger is in its way
function oh_w(p, d) = p[0] + (oh_d - d) * oh_k;           // the slot at the depth d
function oh_R(p) = oh_w(p, 0) + p[2];
oh_x = 0.17;                            // room beside a hook, each side
module or_at_E(b) place([0, b ? gd : 0, 0], Z, b ? Y : neg(Y), neg(X)) children();   // the left side's rear and front end
// where: the lower one at the front stands so high that its way in stays clear of the front's bevel; at the rear it is over the bottom's edge, which comes in there
function oh_u() = side_z1() - (covered_drawers ? 3.1 : 2.0) - oh_H;        // (a covered drawer's front is no taller than its sides: 1.4 mm stay over the window)                                            // the highest
oh_c = 1.4;                             // its tip is beveled on both sides, to find the window
module oh_hook(z, p) { R = oh_R(p); w0 = oh_w(p, 0); w1 = oh_w(p, oh_h); intersection() {
    linear_extrude(p[1]) translate([z, 0]) polygon([[0, -0.6], [0, R - 2.4], [2.4, R], [oh_H - 0.8, R], [oh_H, R - 0.8], [oh_H, w0 + 0.5], [oh_H - 0.6, oh_w(p, 0.6)], [oh_n, w1], [oh_n, -0.6]]);
    translate([z - 1, 0, 0]) rotate([90, 0, 90]) linear_extrude(oh_H + 2) polygon([[-1, 0], [R - oh_c, 0], [R, oh_c * 0.8], [R, p[1] - oh_c * 0.8], [R - oh_c, p[1]], [-1, p[1]]]); } }
// what a panel gives up for one hook: the window it comes in by, the hollow behind its lip. z0: the panel's lower edge
// the hooks' tips are led in by the window's upper and lower ends, and the window is wider at its mouth

// ---- latch at the rear: a finger that hangs from the highest hook. The back's ridge passes its tooth
// to let it go: a slot through the back, for a pen or the like (as wide as the hollow, so no ring of thread hangs in the air). Nobody sees it in the cabinet

// ---- latch at the front: an arm of the front, beside the hooks, whose tooth goes under the foot of the highest one

// ---- the bottom's tabs: a neck and a wide head, which hold front and back in the middle, down at the bottom
function or_tx() = grid_width == 1 ? [gw / 2] : [for (k = [1 : grid_width - 1]) k * gu];

