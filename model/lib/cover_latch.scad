/* [Hidden] */
// THE COVER'S LATCHES. Included by roll_cover.scad. Two equal parts (COVER LATCH), one near each end of the sliding cover's front edge; printed alone, put in and taken out by hand, so a broken one is a few grams.
// Frame: the edge's (x from the latch's middle, y back from the front's inner face, z over the slats' inner face). It prints upside down (cv_printed): the seen face is one plane and lies on the bed, so every part of it is
// joined to the rest from the first layer on; hook, arms and pins grow out of the plate. (Printed twice the other way up: the hook began as a narrow strip of its own, joined only 2.6 mm higher, and came off the bed on all latches.)
//
// A latch is a solid plate. Closed it lies level with the front's upper edge; its solid hook stands behind a solid ridge in the front, over 23 mm. Both lean a little, so a pull at the cover draws the latch down.
// Springs carry nothing of that: two arms at its sides only keep it down, each with a nub that clicks into the front. Closed and open they rest free.
// The thumb comes up the front in a groove, meets the lip from below, lifts it (click) and goes on pushing: the latch stands up, leans against the edge, and the cover opens.
//
// ITS HINGE. Two solid pins in the edge. Each pin is round, with one flat side; its place in the edge is open above, but only so wide that the pin goes in and out while the latch stands up at about 65 degrees. Lying, half
// raised or pushed right back the pin lies crosswise under solid plastic. So: stand it up, push it in, lay it down; and out the same way. Nothing bends for that. Open, it rests with its arms on two ledges of the edge, just
// above the bins.
cv_w = 14.2;                            // half its width
cv_h = [4.3, -6.4]; cv_a = 2.6;         // the plane of its upper face: as high as the front's edge (4.3) at the lip, from there it falls gently to the edge of the cover: at the axis it is 3.7 high, as the hinge needs it
cv_u = 6.8; cv_n = 1.4;                 // its axis: y, z
cv_r = 1.5; cv_b = 0.45; cv_f = 68;     // a pin: radius; its flat side's distance from the axis; the angle at which it goes in
cv_l = 3.0; cv_ps = 1.2;                // a pin's length; the slope of its outer end's upper side, out per mm down
cv_R = 2.3; cv_Ro = 1.45;               // the plate's rear end, round about the axis, above and below: pushed right back, its upper face lies flat against the edge, and below it does not touch the drawer's back wall in the bend
cv_g = 0.3;                             // room round it
cv_gr = 0.16;                           // room round a pin
cv_lip = 7.05;                          // how far its lip reaches over the front
cv_sl = [11.6, 0.8];                    // the slit beside an arm: its inner side at the root, its width
cv_st = 0.5;  cv_y = [4.7, -5.3, -4.1]; // by so much an arm is thinner at its tip than at its root (1.8); the slits' end; a nub: from, to
// A NUB. Its upper slope decides how firmly the latch holds; the arm bends the same for all. Dots for a test: 1 light, 2 usual, 3 firm
cv_grip = 2; cv_dots = false;
cv_no = 0.61; cv_nt = [0.5, 0.85, 1.2]; // how far out; the upper slope: out per mm up
cv_nz = 2.25;                           // here the upper slope meets the pocket's wall
cv_rt = [2.1, 1.75]; cv_ry = [-2.0, -2.25]; // the ridge: its upper edge in front and behind (0.85 mm under the latch's bridge); its front face, below and above
cv_ld = [0.2, 1.4, 1.35]; cv_lg = 0.3;  // the ledges, little roofs: where they begin, their ridge, its height; room between them and the arms: the latch hangs 3 to 6 degrees down
cv_rx = 11.4;                           // half its length
cv_py = -6.35;                          // the pocket's front end: 0.85 mm in front of the arms (here the front prints over air)
cv_fl = -0.35;                          // the pocket's floor
tb_x = grid_width > 2 ? 20.5 : 22.5;    // a latch's middle, from the drawer's inner side
module two() for (m = [0, 1]) translate([m * gw, 0, 0]) mirror([m, 0, 0]) children();
module cv_lr() for (m = [0, 1]) mirror([m, 0, 0]) children();

// ---- the groove. D: how deep it is behind the front's face. Full depth over cv_gx[0] on each side of the middle, out at cv_gx[1]; downward out after cv_gh()
cv_gd = face_t - 3.95;
cv_gx = grid_width > 2 ? [8.5, 14] : [5, 10.5];       // (2 wide the handle's ears stand beside it)
function cv_gh() = let (z = fzt - 4.3 + cv_fl, h = grid_width == 3 ? z - (p_z + ea_h + 2.3) : grid_width == 2 ? z - (p_z + max(max(13.4 - p_z, -p_L + p_b - 5) + 17, -p_L + p_b + 12) + 3.5) : 99) max(2.5, min(13, h));      // (3 wide the ears stand under it; 2 wide and low, the hollow behind the grip)
function cv_s(t) = let (q = max(0, min(1, t))) q * q * (3 - 2 * q);
function cv_si(q) = 0.5 - sin(asin(1 - 2 * max(0, min(1, q))) / 3);
cv_gv = 0.12;                           // the part of its height that is straight, at the top
// what is cut away at y, seen from the front
function cv_cut(y) = let (r = 1 - cv_si((y + face_t) / cv_gd), X = cv_gx[0] + (cv_gx[1] - cv_gx[0]) * r, h = cv_gh(), n = vl ? 6 : 24, q = [for (i = [0 : n]) let (a = 90 * i / n) [cv_gx[0] + (cv_gx[1] - cv_gx[0]) * r * cos(a), cv_fl - h * (cv_gv + (1 - cv_gv) * r * sin(a))]])
    concat([[X, 9]], q, [for (i = [n : -1 : 0]) [-q[i][0], q[i][1]]], [[-X, 9]]);
cv_ys = vl ? 0.6 : 0.2;
module cv_slab(y, t) translate([0, y + t, 0]) rotate([90, 0, 0]) linear_extrude(t + 0.001) children();
// over the latch's room the front is open; beside the groove it reaches up under the lip's ends, so arms and nubs are out of sight
function cv_zf(y) = let (q = min(0.9 + 0.714 * max(0, -5.9 - y), 1.95), r = 0.7, u = max(0, r - (y + face_t))) q - (r - sqrt(max(0, r * r - u * u)));
module cv_groove0() {
    for (y = [-face_t : cv_ys : -3.95 - 0.001]) let (t = min(cv_ys, -3.95 - y), m = y + t / 2) cv_slab(y, t) offset(r = -0.6, $fn = vl ? 12 : 32) offset(r = 0.6, $fn = vl ? 12 : 32) { polygon(cv_cut(m));
        if (m < cv_py) translate([-cv_w - cv_g, cv_zf(m)]) square([2 * (cv_w + cv_g), 20]); }
    cv_slab(-face_t - 30, 30) polygon(cv_cut(-face_t + 0.001));        // (and the handle's ears keep out of it)
    for (y = [-3.95 : cv_ys : -3.3 - 0.001]) let (f = (-3.3 - y - cv_ys / 2) / 0.65, X = cv_gx[0]) cv_slab(y, min(cv_ys, -3.3 - y)) polygon([[-X, 9], [-X, cv_fl - 0.5 * f * f], [X, cv_fl - 0.5 * f * f], [X, 9]]);
}
module cv_at_face() translate([tb_x, 0, z_tt - c_tt / 2]) children();
module cv_groove() cv_at_face() cv_groove0();
module cv_pocket() cv_at_face() {
    cv_groove0();
    difference() { translate([-cv_w - cv_g, cv_py, cv_fl]) cube([2 * (cv_w + cv_g), 0.1 - cv_py, 20]);
        translate([-cv_rx, 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * cv_rx) polygon([[1, cv_fl - 1], [cv_ry[0], cv_fl - 1], [cv_ry[0], 1.1], [cv_ry[1], 1.35], [cv_ry[1], cv_rt[0] - 0.2], [cv_ry[1] + 0.2, cv_rt[0]], [cv_ry[1] + 0.35, cv_rt[0]], [cv_ry[1] + 0.7, cv_rt[1]], [1, cv_rt[1]]]); }
    cv_lr() translate([0, cv_y[2] + 0.25, 0]) rotate([90, 0, 0]) linear_extrude(cv_y[2] + 0.25 - cv_py) { offset(delta = 0.08) cv_nub2(1.2, cv_no + 0.1);          // where the nubs rest: no spring is bent there
        polygon([[cv_w, 3.4], [cv_w + cv_g, 3.4], [cv_w + cv_g + 0.6, 4.4], [cv_w + cv_g + 0.6, 9], [cv_w, 9]]); } }     // and where they find their way in

// ---- the latch
function cv_min(a, b, k) = let (h = max(0, k - abs(a - b)) / k) min(a, b) - h * h * k / 4;
// its front, from above (bed: z 0): the wall behind the thumb, the slope under the lip, the lip
cv_nx = [8.5, 14];                       // (as the groove of the wide drawers; the latch is the same for every width)
function cv_wall(x) = min(5.5, 8.9 - 4.95 * cv_s((cv_nx[1] - abs(x)) / (cv_nx[1] - cv_nx[0])) - 0.2);
function cv_zs0(x) = 0.75 * cv_s((abs(x) - 9) / 2.5);        // at its ends the lip begins higher: the front stands under it there
function cv_ov(z) = z < 0.3 ? 2 * (z - 0.3) * (0.3 - z) : z < 0.9 ? 0.72 * (z - 0.3) * (z - 0.3) / 0.6 * 1.9 : 0.821 + 1.4 * (z - 0.9);        // at most 54 degrees from upright: it prints without supports
function cv_top(y) = cv_h[0] - (y - cv_h[1]) * tan(cv_a);
function cv_round(d) = d > 1 ? 0 : d > 0.293 ? 1 - sqrt(1 - (1 - d) * (1 - d)) : 0.586 - d;          // the lip's upper edge, d under the plane: round, and 45 degrees at the bed
function cv_nose(x, z, w) = let (c = max(0, abs(x) - (w - 1.8))) cv_lip - (1.8 - sqrt(max(0, 3.24 - c * c))) - cv_round(max(0, cv_top(-cv_lip) - z));
function cv_half(z) = cv_w - max(0, 0.2 - z);
function cv_ring(z, rear) = let (w = cv_half(z), n = vl ? 20 : 72) concat([for (i = [0 : n]) let (x = -w + 2 * w * i / n) [x, -cv_min(cv_wall(x) + cv_ov(z - (z < 0.3 ? 0 : min(cv_zs0(x), z - 0.3))), cv_nose(x, z, w), 0.5), z]], [[w, rear, z], [-w, rear, z]]);
function cv_rear(z) = z < 0 ? sqrt(cv_Ro * cv_Ro - z * z) : min(cv_Ro, sqrt(max(0, cv_R * cv_R - z * z)), 0.5 + 1.4 * (cv_R - z));      // (the last: no layer stands out more than 0.3 over the one under it, upside down)
cv_zs = vl ? 0.3 : 0.1;
module cv_plane() translate([0, cv_h[1], cv_h[0]]) rotate([-cv_a, 0, 0]) children();                    // a frame on the upper face: z out of it
module cv_plate() intersection() { p_skin([for (z = [0 : cv_zs : 4.501]) cv_ring(z, cv_u + cv_rear(min(z - cv_n, cv_R - 0.001)))]);
    cv_plane() rotate([90, 0, 0]) linear_extrude(60, center = true) polygon([[-cv_w - 1, -9], [-cv_w - 1, -1.2], [0.2 - cv_w, 0], [cv_w - 0.2, 0], [cv_w + 1, -1.2], [cv_w + 1, -9]]); }
module cv_nub2(t = cv_nt[cv_grip - 1], o = cv_no) polygon([[cv_w - 0.5, 0.2], [cv_w, 0.2], [cv_w + o, 0.2 + o / 0.6], [cv_w + o, max(0.2 + o / 0.6, cv_nz - (o - cv_g) / t)], [cv_w, cv_nz + cv_g / t], [cv_w - 0.5, cv_nz + cv_g / t]]);
// a pin, from the side. Its frame: the axis
module cv_pin2() intersection() { circle(cv_r, $fn = 96); translate([-9, -cv_n]) square(18); rotate(cv_f) translate([-18 + cv_b, -9]) square(18); }
module cv_latch() if (!is_undef(rc_part) && rc_part == "latch" && print_layout) cv_printed() cv_body(); else cv_body();
module cv_body() {
    difference() {
        cv_plate();
        translate([-50, 0, 0]) rotate([90, 0, 90]) linear_extrude(100) difference() { polygon([[-2.6, -1], [-2.6, 0], [-2.36, 0.16], [-2.24, 0.45], [-2.44, 2.1], [-1.94, 2.6], [0.2, 2.6], [2.8, 0], [2.8, -1]]); }     // over the ridge (the arms are added again below).
        cv_lr() { cv_slit(); translate([0, 0, -1]) linear_extrude(20) polygon(cv_arm()); }
    }
    cv_lr() { cv_arm3(); translate([0, cv_y[2], 0]) rotate([90, 0, 0]) linear_extrude(cv_y[2] - cv_y[1]) cv_nub2();
        intersection() { translate([cv_w - 0.5, cv_u, cv_n]) rotate([90, 0, 90]) { linear_extrude(cv_l + 0.2) cv_pin2(); translate([0, 0, cv_l + 0.19]) linear_extrude(0.3, scale = 0.85) cv_pin2(); }
            translate([0, 20, 0]) rotate([90, 0, 0]) linear_extrude(40) let (t = cv_top(cv_u)) polygon([[0, -1], [cv_w + cv_ps * (t + 1), -1], [cv_w, t], [0, t]]); } }        // (upside down a pin grows out of the plate's side: at most 50 degrees from upright)
}
module cv_latch_dots() difference() { cv_latch(); if (cv_dots) for (i = [1 : cv_grip]) translate([(i - (cv_grip + 1) / 2) * 4, 3.5, 3.3]) cylinder(d = 2, h = 2, $fn = 32); }
// as it prints: its seen face on the bed
module cv_printed() rotate([180, 0, 0]) rotate([cv_a, 0, 0]) translate([0, -cv_h[1], -cv_h[0]]) children();
module cv_arm3() difference() { intersection() { cv_plate(); linear_extrude(20) polygon(cv_arm()); } rotate([90, 0, 90]) linear_extrude(50) let (h = cv_ld[2] + cv_lg) polygon([[cv_ld[1] - h - 1, -1], [cv_ld[1] - 0.15, h - 0.15], [cv_ld[1] + 0.15, h - 0.15], [cv_ld[1] + h + 1, -1]]); }      // (over the ledge it is lower)
function cv_arm() = let (r = cv_sl[0] + cv_sl[1]) [[r, cv_y[0] + 0.01], [r + cv_st, -9], [cv_w + 1, -9], [cv_w + 1, cv_y[0] + 0.01]];
module cv_slit() translate([0, 0, -1]) linear_extrude(20) hull() { translate([cv_sl[0] + cv_sl[1] / 2, cv_y[0]]) circle(d = cv_sl[1], $fn = 24); translate([cv_sl[0] + cv_st, -9]) square([cv_sl[1], 1]); }
module cv_turned(a) translate([0, cv_u, cv_n]) rotate([-a, 0, 0]) translate([0, -cv_u, -cv_n]) children();        // a: how far it is raised
// both in their places (the edge's frame), raised by a
module edge_tabs(a = 0) two() translate([tb_x, 0, 0]) cv_turned(a) cv_latch();

// ---- THE EDGE'S TONGUE. Between the two latches the edge ends in a low tongue, which goes into a groove behind the front when the cover is shut. Tools that lean on the cover would bow its edge outward and lift the latches
// out of the front; now solid plastic stands over it. It begins on the bed
cv_tx = tb_x + cv_w + 2;
module cv_tongue() rx(cv_tx, gw - cv_tx) polygon([[1, 0], [-1.1, 0], [-1.5, 0.4], [-1.5, 0.95], [-1.15, 1.3], [0.25, 1.3], [1, 2]]);
module cv_groove_behind() translate([0, 0, z_tt - c_tt / 2]) rx(cv_tx - 0.6, gw - cv_tx + 0.6) polygon([[1, -0.75], [-0.05, -0.75], [-0.45, -0.35], [-2.35, -0.35], [-2.35, 1.2], [-1.95, 1.6], [-0.3, 1.6], [-0.05, 1.85], [1, 1.85]]);

// ---- its place in the edge
module cv_seat() translate([tb_x, 0, 0]) {
    difference() { translate([-cv_w - cv_g, -1, -1]) cube([2 * (cv_w + cv_g), 1 + cv_u + cv_R + 0.1, 20]); cv_lr() translate([cv_sl[0] + cv_sl[1] + 0.1, 0, 0]) rotate([90, 0, 90]) linear_extrude(9) let (h = cv_ld[2], y = cv_ld[1]) polygon([[cv_ld[0], -2], [cv_ld[0], h - y + cv_ld[0]], [y - 0.1, h - 0.1], [y + 0.1, h - 0.1], [y + h, 0], [y + h, -2]]); }
    cv_lr() translate([cv_w, cv_u, cv_n]) rotate([90, 0, 90]) linear_extrude(cv_l + cv_g + 0.1) cv_hole2(); }
module cv_hole2() { r = cv_r + cv_gr; q = r * sqrt(2); o = 0.08;
    intersection() { circle(r, $fn = 96); translate([-9, -9]) square([18, 9]); }
    polygon([[-r, -0.01], [r, -0.01], [r, q - r], [0, q], [-r, q - r]]);
    translate([-cv_r - o, 0]) square([cv_r + cv_b + 2 * o, 9]);                                       // the mouth
}
