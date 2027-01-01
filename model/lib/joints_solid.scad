// THE JOINTS: every panel is held by solid plastic, in a fixed order. Included by gridfinidrawer.scad.
//
// Cabinet   1 BOTTOM   2 LEFT, 3 RIGHT: down into the bottom, then sd_S forward: a click (sc_*) holds them
//           (3b LOCK FRAME: down into the sides' slots, all the way, below their upper edge: a nub holds it there)
//           4 TOP: on the sides, sd_S too far forward, then to the REAR until it clicks. The same feet as at the bottom, the same click
//           5 BACK: from behind, sd_S too far toward the bottom, then toward the top until it clicks (bk_*). Its teeth lock the top, its lips the bottom, the sides' feet hold it: now only the back can be taken off
//           Easiest upside down: the back then goes home downward. With the lock spring the top lies upside down on the table anyway, the LOCK BAR in it, and what is built is set onto it upside down, then the back. Last,
//           through the open front: LOCK FRAME into top and bar, bar to LOCK, LOCK COVER (lib/spring_lock.scad)
// Drawer    1 BOTTOM   2 LEFT, 3 RIGHT: straight on, 1 cm too far back   4 BACK: down between the sides   5 all three forward until they drop
//           6 FRONT: straight on, sp_up too high, then down over solid hooks: a prop at either end springs under a hook
// Springs: the clicks of the two sides and of the top, which matter only until the back is on; the nubs of the back and of the waiting lock frame; and the front's two props. They only stop the way back, and rest free.
// NO SPRING CARRIES: once the back is on every part stands against solid plastic in every direction, but for the back's way down: there its nubs hold its own weight (checks/check_hang.py).
// EVERY PART STAYS where it was put, however one holds, tilts or turns what is built so far: checks/check_stays.py moves each of them every way it could go.
//
// Every room is drawn for a printer with the number joint_fit stands for: gap = what is wanted + the outlines' error of both parts (sd_g).
sd_f = -joint_fit;                      // how much fatter than drawn every outline prints (0.07: no number yet)
// Closed pockets print tighter than an outline tells: what is printed last stands 0.05 - 0.1 high, inner corners come out round (measured 30 December 2026 on two printers, with boards that fit into
// each other). So only a few upright faces are firm, near the end of a way. Everywhere else, over and under a part and in corners, there is sd_h of room.
sd_h = 0.2;
function sd_g(w, n = 1) = max(0.05, w + n * sd_f);       // a gap: wanted, between n outlines (layers are exact)

// ================================================================ cabinet
// THE FOOT. One shape for side - bottom, side - top and side - back. Frame of an edge (lib/joints_cabinet.scad: xw_edges): u along it, v into the wall from its inner face (less than 0: inside the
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
sd_gap = 1.4;                           // solid between two feet's pockets
function sd_wl() = sd_lip + sd_g(sd_h + 0.05);         // the rim's face over the lip
function sd_use() = sd_S + sd_L + sd_g(0.15, 2) + sd_g(0.1, 2);         // what one foot takes along the edge
// the click of a side in the bottom and of the top on the sides (below: THE CLICK)
sd_no_spring = false;                   // for checks: the parts without their springs (the front's props, the tongues of bottom and top, the nubs)
sc_y = 10.2;                            // the bump's front end, behind the walls' front edge
// e: 1 at the top, -1 at the bottom. (The bottom's own is lower and thinner: 3.5 deep in there the printed-in feet have their anchors. It only has to hold a side until the back is on.)
function sc_h(e) = e > 0 ? 1.2 : 0.8; sc_l = 2;                  // its height and length; its front is a ramp of 45 degrees
sc_v = [0.2, 5.2]; sc_hi = 0.7;         // where on the wall's edge; so much of the height it has at its inner end (the tongue bends: so they touch all along)
sc_lean = tan(7);
// how the bump's rear face leans, toward the front for each mm up. Top: over the tongue, 7 degrees: only PRESS opens it. Bottom: away from it, a steep slope: PRESS opens it, and so does a firm pull, about 20 N a side:
// with the back off the bottom comes forward and out although a drawer over it is stuck or locked and nobody gets to PRESS. Once the back is on these clicks have nothing to do. (Steeper: with more friction
// than usual it would not let go any more. Flatter: a side of a large cabinet would not stay by itself. The same for every size, so a bottom does not depend on how high its cabinet is.)
function sc_open() = 68;                // degrees
function sc_tilt(e) = e > 0 ? sc_lean : -1 / tan(sc_open());
sc_e = 8.3 - 2 * max(0, sd_f - 0.1);    // the tongue's rear edge (for a printer that prints very fat it is narrower: 2 deep, two feet still have to find room beside it)
// its root, so far inside the wall's inner face, and its thickness: a thumb close to the wall (its middle 10 mm away from it) presses it with 6 to 13 N. Beside a one-layer drawer the wall has a shelf right there:
// that tongue reaches further in, for a thumb beside the shelf
function sc_long(e) = ol(drawer_units(e > 0 ? num_drawers - 1 : 0));
function sc_r(e) = e < 0 ? (sc_long(e) ? 26 : 20) : sc_long(e) && grid_width > 1 ? 30 : 26;
function sc_t(e) = e < 0 ? 2 : sc_long(e) && grid_width == 1 ? 2.2 : 2.8;
function sc_thumb(e) = sc_long(e) ? 15 : 10.4;
function sc_up(e) = e > 0 ? 1.8 : 1.1;           // how far it can be pressed: a third more than it needs, so nobody bends it too far
function sc_pd(e) = sc_h(e) - 0.2;               // its hollow
function sc_f(e) = sc_l - sc_h(e) * sc_lean + sd_g(0.28, 2);         // its front edge, at the bed
function sc_end() = sc_e + sd_g(0.35, 2);
function sc_row() = [[sc_y - 1, sc_y + sc_end() + 0.7 - 5 * max(0, sd_f - 0.1)]];
// home positions. Bottom and top: as many as there is room for, clear of the click, of the feet's large anchors or the dimples for the feet of a cabinet on top, of the keys between cabinets that stand side by side
// and of the lock
function sd_sort(L) = len(L) == 0 ? [] : let (m = min([for (q = L) q[0]])) concat([for (q = L) if (q[0] == m) q], sd_sort([for (q = L) if (q[0] > m) q]));
function sd_free(R, a, b, i = 0) = i >= len(R) ? (b > a ? [[a, b]] : []) : concat(R[i][0] > a ? [[a, min(b, R[i][0])]] : [], sd_free(R, max(a, R[i][1]), b, i + 1));
function sd_fill(q) = let (n = floor((q[1] - q[0] + sd_gap) / (sd_use() + sd_gap)), r = (q[1] - q[0] - n * sd_use()) / max(1, n + 1)) n < 1 ? [] : [for (i = [0 : n - 1]) q[0] + r * (i + 1) + i * sd_use() + sd_g(0.1, 2)];
sd_bottom = [for (q = sd_free(sd_sort(concat(sc_row(), xj_big ? [for (p = xj_pads, st = [p[2]]) [st[2] - 0.7, st[3] + 0.7]] : xj_foot(false), xj_side(false), xj_lock(false))), 2, back_y0 - 2.5), a = sd_fill(q)) a];
sd_top = [for (q = sd_free(sd_sort(concat(sc_row(), xj_foot(true), [for (q = xj_side(true)) [q[0] - 0.5, q[1] + 0.5]], xj_lock(true))), 2, back_y0 - 1), a = sd_fill(q)) a];
function sd_feet(e) = e < 0 ? sd_bottom : e > 0 ? sd_top : let (a = cab_z0 + 1.5, b = cab_z1 - 2.8 - sd_S - sd_L, n = max(1, round((b - a) / 30))) b - a < 16 ? [(a + b) / 2] : [for (i = [0 : n]) a + (b - a) * i / n];
echo(str("solid joints: feet of a side in the bottom ", len(sd_bottom), ", in the top ", len(sd_top), ", in the back ", len(sd_feet(0))), sd_bottom, sd_top);
assert(len(sd_top) > 1 && len(sd_bottom) > 1, "this cabinet is not deep enough for the feet that hold its top and its bottom");
// (the way home is the same for all of them, toward smaller u: a side goes forward in the bottom; the top goes to the rear, the back upward over the sides)
module sd_uw(a, b) translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) children();      // a section (v, w), from u = a to b
// HOLD (joint_hold). What one feels in a closed cabinet is mostly the room between rim and lip: it lets every corner turn. Snug closes the rooms, but only on the last 2 mm of the way, and only at the first and the
// last foot of an edge, so the push does not grow with the cabinet:
//   up, down    sd_ramp: the rim comes down toward the lip, a fine slope along the wall's outline
//   sideways    the lip's edge comes up to the neck (in sd_pocket), and the end of the way is the nose's 45 degree slope alone: pushed home the panel pulls the wall in until it stands, whatever the printer does
//   forward     the back holds top and sides there: a slope behind its first and last tooth, and in front of its first and last tab. So these rooms only close when the back clicks
// The slopes leave sd_t (and bk_t1, bk_t2): what a printer with a known number (fit board: 3, or 4 with joint_fit = 0.025) may be off at most. So they never press. A lip's upper side is printed last in its
// pocket and stands 0.05 to 0.1 higher than drawn: that is part of sd_t.
// What is left is taken up by fins: one layer, 0.3 wide at the crest, sd_fin higher than the slope. They are pressed flat the first time and then only touch: nothing stays bent, no slope is jammed.
// Snug and firm differ only in the height of the fins on the walls: only CABINET LEFT and RIGHT are different.
sd_on = joint_hold != "easy"; sd_firm = joint_hold == "firm"; assert(len([for (q = ["easy", "snug", "firm"]) if (q == joint_hold) q]) == 1, "joint_hold is easy, snug or firm");
sd_t = 0.13; sd_fin = sd_firm ? 0.1 : 0.05; bk_t1 = 0.14; bk_t2 = 0.15; bk_fin = 0.1;
module sd_fin_2d(s, h) let (b = 0.15 + 3 * h) polygon([[-b, s], [-b, 0], [-0.15, -h], [0.15, -h], [b, 0], [b, s]]);          // its crest looks to -y; s: so far it goes into what carries it
function sd_tight(e, a) = let (L = sd_feet(e)) sd_on && (a == L[0] || a == L[len(L) - 1]);
function sd_cu() = sd_S - sd_g(0.15, 2) - 1.2;          // the lip is full height up to here (from the foot's leading end)
module sd_ramp(fin) let (q = sd_wl(), m = sd_lip + sd_g(sd_t, 2), c = sd_cu()) if (m < q) intersection() {
    union() { sc_ext(-sd_r, sd_v + 0.1) polygon([[c - 2, q + 0.01], [c - 0.8, m], [sd_L, m], [sd_L, q + 0.3], [c - 2, q + 0.3]]);
        if (fin) sc_ext(-2.05, -1.85) translate([c - 0.4, m]) sd_fin_2d(0.2, sd_fin); }          // (one whole layer of the wall)
    sd_plan(0); }
// seen from above, (u, v): the leading end with its nose. The pocket for it: h larger at the sides, w: ... and the way it came; at the leading end eh, outside of the nose oh, along the slope sh larger (all along u)
module sd_plan(a, h = 0, w = 0, eh = 0, oh = 0, sh = 0) let (b = a + sd_L + w, v1 = sd_nv - sd_n, r = -sd_r - (h > 0 ? sd_g(0.3) : 0)) translate([0, 0, -2]) linear_extrude(20)
    polygon([[a - eh, 1 - sd_r], [a - eh + 1, r], [b + h, r], [b + h, 9], [a + sd_n - oh, 9], [a + sd_n - oh, sd_nv + sh - oh], [a - eh, v1 + sh - eh]]);
module sd_foot(a, t = false, fin = true) let (b = a + sd_L, c = 1) { intersection() {
        sd_uw(a, b) let (q = sd_wl()) polygon([[sd_v, -0.5], [sd_v, q], [-sd_r, q], [-sd_r, sd_w - 0.6], [0.6 - sd_r, sd_w], [6.5, sd_w], [6.2, -0.5]]);
        translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(60) polygon([[a, -1], [a, sd_w - c], [a + c, sd_w], [b - c, sd_w], [b, sd_w - c], [b, -1]]);
        sd_plan(a);
        // the neck ends earlier
        difference() { translate([a - 50, -20, -2]) cube([200, 60, 30]); translate([a - 20, -20, -5]) cube([20 + sd_hk + sd_g(0.2, 2), 60, 5 + sd_wl()]); }
    }
    if (t) translate([a, 0, 0]) sd_ramp(fin); }
module sd_pocket(a, t = false) let (e = sd_g(0.15, 2), h = sd_g(0.1, 2), v0 = -sd_r - sd_g(0.3), p = a + sd_S - e, q = p + sd_L + 2 * e, x1 = a + sd_S + sd_L, eh = t ? sd_g(0.22, 2) : sd_on ? sd_g(0.3, 2) : h) {
    // the window (the way in), wider at its mouth
    sd_uw(p, q) polygon([[v0, -1], [v0, sd_roof], [9, sd_roof], [9, -1]]);
    for (k = [0 : 4]) let (m = 0.2 * (5 - k)) translate([p - m, v0 - m, k * 0.2 - (k == 0 ? 1 : 0.02)]) cube([q - p + 2 * m, 12, k == 0 ? 1.2 : 0.22]);
    // the way home, over the lip, up to the nose. Where the lip starts it is beveled, so the foot finds it
    intersection() {
        let (n = sd_v - sd_g(0.25), k = sd_v - sd_g(sd_t), c = a + sd_cu(), m = a + sd_hk) { sd_uw(a - eh, x1) polygon([[v0, sd_lip], [v0, sd_roof], [9, sd_roof], [9, sd_lip]]);
            translate([0, 0, -1]) linear_extrude(5) polygon(concat(t ? [[m, k], [c - 0.6, k], [c + 0.4, n]] : [[m, n]], [[x1, n], [x1, 9], [m, 9]])); }
        sd_plan(a, h, sd_S + 3, eh, t ? sd_g(0.2, 2) : eh, t ? sd_g(0.13, 2) : sd_on ? sd_g(0.23, 2) : h * 1.4 + sd_h);          // (snug: the feet in between stand 0.1 later, and help only when it gets rough)
    }
    for (k = [0 : 2]) let (m = 0.4 * (3 - k)) translate([p - m, v0, sd_lip - 0.2 * (k + 1)]) cube([2 * m, sd_v - v0, 1]);
}
// THE BACK COMES LAST, and locks everything. It goes straight on from behind, sd_S too far toward the bottom, then toward the top until it clicks. (With the cabinet upside down: from above, then press it down.)
//   the sides    their rear edges have the same feet as the others: the back can't leave them, and they can't slide back out of the bottom
//   the top      lies over the back like a lid. bk_tooth: teeth of the back's upper edge go up into it, four in every cell. The top came from the front and can't go back there any more: solid plastic over the
//                whole width, no spring in it. And if the top is not home, those teeth meet its rear edge: then the back stays 6 mm too low and never clicks
//   the bottom   bk_tab: its rear edge has T-shaped tabs, the back slides over them. Bottom and back can't part, also in the middle of a wide cabinet
//   itself       only a nub keeps it from sliding back the way it came: it carries nothing but the back's own weight. In the cabinet's other directions the back stands against solid plastic
// So the back covers the bottom's rear edge (that seam is on the underside), and the top covers the back's upper edge. At the sides the seams stay at the corners.
function sd_fx() = [for (k = [0 : grid_width - 1]) (k + 0.5) * gu];
bk_g = sd_g(0.15);                      // the bottom ends so much in front of the back ...
bk_gt = sd_g(0.2, 2);                   // ... and the back so much under the top
// a tooth: width, depth (the back's first layers; as much plastic of the top stands behind it), height; where in a cell
bk_tw = 7.6; bk_td = 3.6; bk_th = 5.5; bk_to = [-15.75, -5.25, 5.25, 15.75]; bk_tc = 0.6;
function bk_teeth() = [for (x = sd_fx(), o = bk_to) x + o];
module bk_tooth() for (x = bk_teeth()) translate([x, back_y0, cab_z1]) intersection() { w = bk_tw / 2; h = bk_th; c = bk_tc + 0.2;
    rotate([90, 0, 0]) translate([0, 0, -bk_td]) linear_extrude(bk_td) polygon([[-w, -1], [-w, h - c], [c - w, h], [w - c, h], [w, h - c], [w, -1]]);
    translate([-10, 0, 0]) rotate([90, 0, 90]) linear_extrude(20) polygon([[0, -1], [0, h - c], [c, h], [bk_td - bk_tc, h], [bk_td, h - bk_tc], [bk_td, -1]]); }
// (snug: the first and the last tooth get a slope to stand on, 3 wide, behind them in the top; so have the first and the last tab, in front of their heads' wings. and a fin on it)
function bk_ends(L) = sd_on && len(L) > 0 ? [L[0], L[len(L) - 1]] : [];
module bk_tooth_ramp(g) { translate([-1.5, 0, 0]) rotate([90, 0, 90]) linear_extrude(3) polygon([[g, 9], [g, 3.8], [0.2, 2.6], [2, 2.6], [2, 9]]);
    translate([0, g, 4.2]) linear_extrude(0.2) sd_fin_2d(0.1, bk_fin); }
module bk_tooth_room() for (x = bk_teeth()) translate([x, back_y0, cab_z1]) let (w = bk_tw / 2 + sd_g(0.2, 2), f = sd_g(0.35), r = bk_td + sd_g(0.15)) {
    difference() { translate([-w, -f, -1]) cube([2 * w, r + f, 1 + bk_th + 0.8]); if (len([for (q = bk_ends(bk_teeth())) if (q == x) 1]) > 0) translate([0, bk_td, 0]) bk_tooth_ramp(sd_g(bk_t1, 3)); }
    for (k = [0 : 3]) let (m = 0.2 * (4 - k)) translate([-w - m, -f - m, k * 0.2 - (k == 0 ? 1 : 0.02)]) cube([2 * w + 2 * m, r + f + m, k == 0 ? 1.2 : 0.22]); }
// a tab: neck and head (width), where the head starts and ends, thickness; where in a cell. Not where a one-layer drawer lowest in the cabinet has its peg in a slot of the back
bk_nw = 7; bk_hw = 13.6; bk_n0 = 2.85; bk_n1 = 5.4; bk_tt = 4.8; bk_ho = 12.6; bk_lip = 2.6;
function bk_tabs() = [for (x = sd_fx(), o = [-bk_ho, bk_ho]) if (!ol(drawer_units(0)) || abs(x + o - ol_pegx()) > bk_hw / 2 + ol_pegw / 2 + 1.7) x + o];
module bk_tab() for (x = bk_tabs()) translate([x, back_y0, cab_z0]) scale([1, 1, -1]) let (n = bk_nw / 2, h = bk_hw / 2) { translate([-n, -bk_g - 1, 0]) cube([2 * n, 1 + bk_g + bk_n0 + 0.5, bk_tt]);
    hull() for (q = [[0, 0.2], [0.2, 0], [bk_tt - 0.6, 0], [bk_tt, 0.6]]) translate([0, 0, q[0] - (q[0] > 0.3 ? 0.01 : 0)]) linear_extrude(0.01) polygon([[-h + q[1], bk_n0], [h - q[1], bk_n0], [h - q[1], bk_n1 - 0.6 - q[1]], [h - 0.6 - q[1], bk_n1 - q[1]], [0.6 + q[1] - h, bk_n1 - q[1]], [q[1] - h, bk_n1 - 0.6 - q[1]]]); }
module bk_tab_ramp() let (g = bk_lip + sd_g(bk_t2, 3), y = bk_n0 + 0.2) for (x = bk_ends(bk_tabs()), m = [-1, 1]) translate([x + m * (bk_hw / 2 - 1.5), back_y0, cab_z0]) scale([1, 1, -1]) {
    translate([-1.3, 0, 0]) rotate([90, 0, 90]) linear_extrude(2.6) polygon([[y, 0], [bk_n0, 0.2], [g, 0.2], [g, 1.4], [bk_n0, 2.6], [y, 2.6]]);
    if (m > 0) translate([0, g, 0.8]) linear_extrude(0.2) sd_fin_2d(y - g, bk_fin); }
module bk_slot() for (x = bk_tabs()) translate([x, back_y0, cab_z0]) let (n = bk_nw / 2 + sd_g(0.35, 2), h = bk_hw / 2 + sd_g(0.4, 2), y1 = bk_n1 + 0.8, e = sd_g(0.3, 2), z0 = sd_S - bk_tt - e, z1 = sd_S + e, d = -bk_tt - sd_g(0.1, 2)) {
    // the window (the way in), wider at its mouth; then the way home, behind the lip
    translate([-h, -1, z0]) cube([2 * h, 1 + y1, z1 - z0]);
    for (k = [0 : 3]) let (m = 0.2 * (4 - k)) translate([-h - m, k * 0.2 - (k == 0 ? 1 : 0.02), z0 - m]) cube([2 * h + 2 * m, k == 0 ? 1.2 : 0.22, z1 - z0 + 2 * m]);
    translate([-n, -1, d]) cube([2 * n, 1 + y1, z0 - d + 1]); translate([-h, bk_lip, d]) cube([2 * h, y1 - bk_lip, z0 - d + 1]);
    for (k = [0 : 1]) translate([-h, bk_lip - 0.2 * (k + 1), z0 - 0.5 * (2 - k)]) cube([2 * h, 0.21, 2]); }          // (the lip starts beveled: the head finds it)
// the nub: a tongue of the bottom's rear edge, between two tabs. Its nose presses on the back's inner face on the way, between two windows, and drops into a groove. The groove is steep on the side that holds (55 degrees)
bk_bt = 1.26; bk_bh = grid_width > 5 ? 4.2 : 5; bk_bl = 17.6; bk_bn = 2.6; bk_bx = 8.6; bk_bo = 4.5; bk_br = 0.6; bk_bw = 2.4;       // thickness, height, length; the nose's width, where the tongue ends and how far from there the nose is; reach into the back; how deep in the bottom
function bk_nubs() = grid_width == 1 ? [gu / 2] : [gu / 2, if (grid_width > 5) (floor(grid_width / 2) + 0.5) * gu, gw - gu / 2];
module bk_nub_2d(d, g = 0) let (r = d, f = sn_f / 2 + g, k = 0.7, o = 1) polygon([[-o, bk_bw - f - (r + o) * k], [r, bk_bw - f], [r, bk_bw + f], [-o, bk_bw + f + r + o]]);          // (y into the back, w); from o in front of its face
// (its room is open behind, so nothing could carry the ends of flat bridges over it: the ceiling comes out from the inner wall in steps, 35 degrees. Over the tongue it is 0.8 high at least)
module bk_nub_room() for (x = bk_nubs()) let (Y = bk_bt + bk_br + bk_g + 0.6, h = 4.9, H = h + 0.7 * Y) translate([x + bk_bx, back_y0 - bk_g, cab_z0]) scale([-1, -1, -1]) rotate([90, 0, 90]) {
    translate([0, 0, -0.45]) linear_extrude(sd_no_spring ? bk_bl + 0.45 : 0.45) polygon([[-5, -1], [Y, -1], [Y, h], [0, H], [-5, H]]);
    linear_extrude(bk_bl) polygon([[bk_bt, -1], [Y, -1], [Y, h], [0, H], [-5, H], [-5, bk_bh], [bk_bt, bk_bh]]); }
module bk_nub() if (!sd_no_spring) for (x = bk_nubs()) translate([x + bk_bx - bk_bo - bk_bn, back_y0, cab_z0]) scale([1, 1, -1]) intersection() { rotate([90, 0, 90]) linear_extrude(bk_bn) bk_nub_2d(bk_br); translate([-1, -bk_g - 0.3, 0]) cube([9, 9, bk_bh]); }
module bk_groove() for (x = bk_nubs()) translate([x + bk_bx - bk_bo - bk_bn - 0.4, back_y0, cab_z0]) scale([1, 1, -1]) rotate([90, 0, 90]) linear_extrude(bk_bn + 0.8) if (sd_on) { bk_nub_2d(0.8, 0.06); translate([0, 0.25]) bk_nub_2d(0.8, 0.06); } else bk_nub_2d(0.8, 0.2);          // (snug: the nose stands close on the side that holds)
// to open: hollows in the back's outer face, near its upper edge. A thumb in each, the fingers on the top: push the back toward the bottom
bk_hollow = [18, 7.5, 2.2];             // width, height (it ends 2.6 over the openings that make the back lighter), depth
// (one or two. Where a code, words or the opening for a one-layer drawer stand in the way, beside them; in the smallest cabinet, 1 wide with one low drawer and a code all over its back, there is no room for any: then two thumbs on the face have to do)
bk_hollow_at = undef;                   // (for checks/check_back_code.py)
function bk_hollows() = let (h = bk_hollow[0] / 2 + 1, z = cab_z1 - bk_hollow[1] - 2.5, B = concat(bc_blocks(z), [for (k = [0 : num_drawers - 1]) if (ol(drawer_units(k)) && drawer_z(k) - ol_drop + ol_pegh + 1 > z) [ol_pegx() - ol_pegw / 2 - 1, ol_pegx() + ol_pegw / 2 + 1]]), lo = cab_x0 + wt + 3.3, hi = cab_x1 - wt - 3.3, free = function (x) x - h + 1 >= lo && x + h - 1 <= hi && len([for (b = B) if (b[0] < x + h && b[1] > x - h) 1]) == 0,
    a = [for (x = grid_width == 1 ? [gw / 2] : [gw / 2 - gu / 2, gw / 2 + gu / 2]) if (free(x)) x], b = [for (x = [gw / 2 : 1 : hi], s = [x, gw - x]) if (free(s)) s]) !is_undef(bk_hollow_at) ? bk_hollow_at : len(a) > 0 ? a : len(b) > 0 ? [b[0]] : [];
echo(str("thumb hollows of the back at ", bk_hollows()));
module bk_hollow_cut() for (x = bk_hollows()) translate([x, back_y0 + panel_t, cab_z1 - 1.5]) let (w = bk_hollow[0], h = bk_hollow[1], d = bk_hollow[2]) hull() { translate([-w / 2, -d, -h]) cube([w, 0.01, h - 3.5]); translate([-w / 2, 0.5, -h]) cube([w, 0.01, h]); }
// what bottom, top and back take from this
module bk_bottom_cut() { translate([-500, back_y0 - bk_g, cab_z0 - panel_t - 1]) cube([1000, 50, panel_t + 2]); bk_nub_room(); }
module bk_bottom_add() { bk_tab(); bk_tab_ramp(); bk_nub(); }
// (its upper edge is broken like the top's over it: so the seam under the top is a small groove, not two sharp edges)
module bk_upper(g, c) translate([-500, 0, 0]) rotate([90, 0, 90]) linear_extrude(1000) let (y = back_y0 + panel_t, z = cab_z1 - g) polygon([[back_y0 - 1, z], [y - c, z], [y + 1, z - c - 1], [y + 1, z + 50], [back_y0 - 1, z + 50]]);
module bk_cut() { bk_upper(bk_gt, safe_edges ? panel_edge_chamfer : 0.4); bk_slot(); bk_groove(); bk_hollow_cut(); }
// THE CLICK. A side in the bottom, and the top on the sides: both end their way with the same click, near the front, where a thumb gets to it. It carries no weight and rests unbent: it only keeps the part
// from sliding back the way it came. Same frame of an edge. The wall's edge carries a low bump. The panel has a tongue, flush with its inner face, from the inside out over the wall's edge: it prints on the
// bed, with air over it. On the way the bump lifts the tongue; home the tongue lies behind the bump, and solid plastic behind the tongue. The bump leans over it a little: pulling draws the tongue down, not up.
// To open: a thumb presses the tongue into the panel (it says PRESS), and the part slides back.
// Where the bump stands when the part is set down the tongue is hollow: so the part lies flat at once.
function sc_on(e, left = true) = e < 0 || e > 0 && !(lk_sp_on() && grid_width == (left ? 4 : 3));          // (where the lock spring is in the way: only one click, and once the lock frame is up that holds both sides)
module sc_ext(v0, v1) translate([0, v1, 0]) rotate([90, 0, 0]) linear_extrude(v1 - v0) children();          // seen from the inside, (u, w), from v0 to v1
module sc_bump(e) translate([sc_y, 0, 0]) let (h = sc_h(e), b = sc_l - h * sc_lean, i = h * sc_hi) intersection() {
    sc_ext(sc_v[0], 6.4) polygon([[0, -0.6], [0, 0], [h, h], [b + h * sc_tilt(e), h], [b, 0], [b, -0.6]]);
    sd_uw(-1, 9) polygon([[sc_v[0], -1], [sc_v[0], i], [sc_v[1], h], [9, h], [9, -1]]);
}
module sc_tongue(e) let (f = sc_f(e), p = sd_S - 0.4, t = sc_t(e), d = sc_pd(e)) difference() {
    sc_ext(-sc_r(e) - 1, sc_v[1] + 0.3) polygon([[f, 0], if (e < 0) [f + sc_h(e) * sc_tilt(e), sc_h(e)], [f + (e < 0 ? sc_h(e) : t) * sc_tilt(e), t], [sc_e, t], [sc_e, 0]]);
    sc_ext(sc_v[0] - 0.4, 9) polygon([[p - d - 1, -1], [p, d], [20, d], [20, -1]]);
}
module sc_cut(e, left = true) translate([sc_y, 0, 0]) if (sc_on(e, left)) let (h = sc_t(e) + sc_up(e), f = sc_f(e) - 0.45 + min(0, sc_h(e) * sc_tilt(e))) difference() {
    union() { sc_ext(-sc_r(e), 7) polygon([[f, -1], [f, h], [sc_end(), h], [sc_end(), -1]]);
        sc_ext(sc_v[0] - 0.35, 7) translate([-0.35, -1]) square([4, 1 + h]);
        // the ceiling starts as strips that lie on solid plastic at both ends, the short way: nothing but a slit between them, one layer high (as in lib/spring_lock.scad)
        let (a = -sc_r(e), n = round((6 - a) / 2.2)) for (i = [1 : n - 1]) let (v = a + i * (6 - a) / n, u0 = (v > sc_v[0] - 0.7 ? -0.35 : f) - 0.15, u1 = sc_end() + 0.4) translate([u0, v - 0.25, h - 0.04]) cube([u1 - u0, 0.5, 0.24]); }
    if (!sd_no_spring) sc_tongue(e);
} else sc_ext(sc_v[0] - 0.35, 7) translate([-0.35, -1]) square([sd_S + sc_l + 0.7, 1 + sc_h(e) + 0.8]);
// where the bottom has to stay whole for its tongues: no lightening window there
module sc_keep() for (l = [0, 1]) translate([l ? cab_x1 - wt - sc_r(-1) - 3 : cab_x0 + wt - 1, sc_y - 1, cab_z0 - panel_t - 2]) cube([sc_r(-1) + 4, sc_end() + 2.5, panel_t + 4]);
module sc_words(top) if (assembly_marks && !$jm_off) for (l = [true, false]) let (e = top ? 1 : -1, m = sc_thumb(e) + 1) if (sc_on(e, l)) let (x = l ? cab_x0 + wt + m : cab_x1 - wt - m)
    wl_on([x, sc_y + (sc_f(e) + sc_e) / 2, top ? cab_z1 : cab_z0], top ? [-1, 0, 0] : [1, 0, 0], [0, 1, 0], [0, 0, top ? -1 : 1], 0.4, "one") wl_t(wl_word("press"), wl_H, 0, -0.48 * wl_H, "center");

// THE LOCK FRAME'S NUB. It holds the frame that waits for the top (lk_nub_cut, lib/drawer_lock.scad). Once the top is on the frame can't leave; the nub is not needed any more.
// A tongue of the bottom is one wall of the frame's pocket. Its nose looks into a notch of the blade: 45 degrees both ways, so the frame goes past it with a small push, down and up again, and stays by itself.
// Frame: p along the tongue from its free end, s away from the pocket (less than 0: into it), w deep into the panel. The tongue prints on the bed, with 0.8 of air over it.
sn_n = 3; sn_f = 0.4;                   // the nose's width, and the flat on its tip
module sn_nose(r, w, n = sn_n) translate([0.2, 0, w]) rotate([90, 0, 90]) linear_extrude(n) polygon([[0.2, -r - sn_f / 2 - 0.2], [-r, -sn_f / 2], [-r, sn_f / 2], [0.2, r + sn_f / 2 + 0.2]]);         // (s, w)
// what it takes out of the panel, together with the pocket (children). L, h, t: the tongue; pe: from here on the panel stands beside it again; a: so far behind the pocket's wall the tongue lies there (at the
// panel's rear end what stands beside it has to start on the bed)
module sn_cut(L, h, t, r, w, pe, n = sn_n, a = 0) difference() {
    union() { children();
        translate([-0.45, a + t, -1]) cube([L + 0.45, r + 0.5, h + 0.8 + 1]); translate([-0.45, -0.01, h]) cube([L + 0.45, a + t + 0.02, 0.8]); translate([-0.45, -0.01, -1]) cube([0.45, a + t + 0.02, h + 1.8]);
        translate([pe, a - 0.45, -1]) cube([L - pe, 0.46, h + 0.8 + 1]); translate([pe - 0.45, -0.01, -1]) cube([0.46, a + 0.01, h + 0.8 + 1]);
        if (sd_no_spring) { translate([-0.45, 0, -1]) cube([pe + 0.44, a + t + 0.01, h + 1.8]); translate([0, a - 0.01, -1]) cube([L, t + 0.02, h + 1.8]); } }
    if (!sd_no_spring) sn_nose(r, w, n);
}
// the notch: section (from the part's face inward, w). d: its depth
module sn_notch_2d(w, d = 1) let (a = sn_f / 2 + 0.1) polygon([[-1, w - a - d - 1], [d, w - a], [d, w + a], [-1, w + a + d + 1]]);
module sd_wall_cut() {}
module sd_wall_add() xw_edges() { for (a = sd_feet($e)) sd_foot(a, sd_tight($e, a), $e != 0); if ($e != 0) sc_bump($e); }
// what the other panels give up at the walls, e as in xp_walls
module sd_panel_cut(e, left = true) { for (a = sd_feet(e)) sd_pocket(a, sd_tight(e, a)); if (e != 0) sc_cut(e, left); }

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
// HOW THE PARTS GO TOGETHER, for pictures and instructions: mm from where each part ends up. Cabinet: [a side stands so far to the rear and goes forward, the back starts so far toward the bottom and goes toward
// the top, the top stands so far to the front and goes to the rear, the lock frame waits so far below its place (0: no lock)]. The back comes last.
// Drawer (in_d): [its walls start so far to the rear, and so much lower than they end, its front starts so far up]
function sd_moves() = [sd_S, sd_S, sd_S, lk_on() ? lk_park() : 0];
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

