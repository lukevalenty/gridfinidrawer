// Drawer handle styles. Included textually by gridfinidrawer.scad, so every global from the main file is visible here.
//
// FACE FRAME (used by all modules here):
//   origin = centre of the drawer face's FRONT surface
//   +X = right, +Y = up, +Z = out of the face toward the user; the face occupies -face_t <= z <= 0
//   face size: face_w × face_h (globals), thickness face_t (global, = wall_thickness)
//   Reserved: the label slot owns the band  y in [label_band_y0, face_h/2]  (global from the main file); keep handles below it.
//   Reserved: the outer 10 mm at each end (x beyond ±(face_w/2 - 10)) holds clip sockets, so keep handles inside that.
//   Also reserved: the floor-clip sockets go right through the face between the floor's underside and top
//   (y in [-face_cz, floor_t - face_cz]), and the side-clip sockets start at x = ±(gw/2 - 0.3).
//
// Styles
//   none           nothing
//   original       the pull from the original design: a solid tongue with a rounded bead, 20 mm proud, part of the face
//   flip_pull      flush: a D-shaped pull that clicks into the face, folds flat and swings out for the fingers to go through
//
// Printing (faces print flat on their inner face, outside face up, so the face frame's +Z is the print Z axis and
// every cut from the front is a pocket open to the top)
//   - original stands straight up from the face: one piece, no supports.
//   - flip_pull prints its pull and hinge pin apart; its opening is a pocket open to the top.
//   A drawer in one piece with its front (lib/one_piece.scad) prints standing, so there +Y is the print's up:
//   - original does not go there: it would hang over nothing. Such a drawer gets a front of its own (op_one()).
//   - flip_pull's pocket has the same outline, but its two wide ceilings, over the bar and over the finger scoop, rise by 45 degrees toward the front. Over the arms' ends
//     are short bridges. The pull is the same part.
//
// PARAMS-BEGIN (the main file's Customizer will take these over)
/* [Handles] */
// Overall handle width (mm). 0 = auto, scaled to the face.
handle_width = 0; // [0:1:300]
// How far the original pull stands off the face (mm). 0 = auto (20).
handle_projection = 0; // [0:0.5:40]
// flip_pull: clearance of the hinge pins in their bores, per side
handle_flip_fit = 0.25; // [0.15:0.05:0.4]
// PARAMS-END
handle_flip_angle = 0;   // assembly view: how far the flap is swung out (0 to 90)

// ---------------------------------------------------------------- derived
hd_back = max(2, 0.25 * face_t);                // material left behind blind cuts
hd_depth = face_t - hd_back;                    // depth of blind cuts
function hd_y_lo() = floor_t - face_cz() + 1.2; // handle zone: above the floor and its clip sockets…
// …and below the label band. With the label off to one side (lib/labels.scad, label_position) the handle stays
// centred and runs up to the face's top edge, narrowed (hd_xl) only as far as it must be to clear the label.
function hd_y_hi() = lbl_side() == 0 ? label_band_y0() - 1 : face_h() / 2 - face_chamfer - 1.5;
hd_x_lim0 = min(face_w / 2 - 10, gw / 2 - 3);   // clear of the end zones and the side-clip sockets
function hd_xl() = lbl_side() == 0 ? hd_x_lim0 : min(hd_x_lim0, lbl_inner_x() - 6);   // the handle's half-width limit
// the zone under a centred label
function hd_zone_centre() = label_band_y0() - 1 - hd_y_lo();
function hd_w(auto) = min(handle_width > 0 ? handle_width : auto, 2 * hd_xl());


// ---------------------------------------------------------------- original (measured from the original print files)
// A solid tongue, 80 mm wide at the face, 60 mm at the front and 20 mm out, the same on every drawer: a 6.5 mm web with a rounded
// 10.5 mm bead round its front and sides, and a 2 mm fillet into the face. The face prints flat, so the tongue
// grows straight up out of it: one piece, no supports. Narrow drawers get a narrower tongue.
ho_slope = 0.5;                         // sides: 1 mm in per 2 mm out
ho_r = 2;                               // the bead's radii, and how far it stands above the web on each side
function ho_w() = hd_w(80);
function ho_reach() = handle_projection > 0 ? handle_projection : 20;
ho_h = 10.5;                            // over the bead
function ho_yc() = min(0, hd_y_hi() - ho_h / 2 - 0.8);   // centred on the face, or as high as the label allows
// plan outline (x, out), its front and side edges moved in by s
module ho_plan(s = 0) {
    w = ho_w() / 2; R = ho_reach(); k = sqrt(1 + ho_slope * ho_slope); r = max(0.05, 1.3 - s);
    f = max(3, w - ho_slope * R);
    intersection() {
        offset(r = r, $fn = 32) offset(delta = -r) offset(delta = -s) polygon([[-w - 30 * (w - f) / R, -30], [-f, R], [f, R], [w + 30 * (w - f) / R, -30]]);
        translate([-w - 20, 0]) square([2 * w + 40, R + 1]);
    }
}
// [inset, half height above the web] along the bead, from the front edge in to the web
ho_n = 6;
ho_out = [for (i = [0 : ho_n]) let (a = 90 * i / ho_n) [ho_r - ho_r * cos(a), ho_r * sin(a)]];
ho_in = concat([for (i = [0 : ho_n]) let (a = 60 * i / ho_n) [3.54 + ho_r * sin(a), ho_r * cos(a)]],
               [for (i = [1 : ho_n]) let (a = 60 - 60 * i / ho_n) [7 - ho_r * sin(a), ho_r - ho_r * cos(a)]]);
module ho_slab(s, z) translate([0, 0, z]) linear_extrude(eps) ho_plan(s);
module original_pull() {
    web = ho_h - 2 * ho_r;
    // drawn lying down: plan in x-y, height in z; then stood on the face
    translate([0, ho_yc(), 0]) rotate([90, 0, 0]) for (m = [0, 1]) mirror([0, 0, m]) {
        difference() {
            hull() { ho_slab(0, 0); for (q = ho_out) ho_slab(q[0], web / 2 + q[1] - eps); }
            // the hollow above the web
            for (i = [0 : len(ho_in) - 2]) hull() { ho_slab(ho_in[i][0], web / 2 + ho_in[i][1] + (i == 0 ? 1 : 0)); ho_slab(ho_in[i + 1][0], web / 2 + ho_in[i + 1][1]); }
        }
        // fillet into the face
        for (i = [0 : 5]) let (a0 = 15 * i, a1 = 15 * (i + 1), y0 = ho_r * (1 - sin(a0)), y1 = ho_r * (1 - sin(a1)), h0 = ho_r * (1 - cos(a0)), h1 = ho_r * (1 - cos(a1)))
            hull() for (q = [[y0, h0], [y1, h1]]) translate([0, 0, -eps]) linear_extrude(web / 2 + q[1]) intersection() {
                ho_plan(5.8 - 4.5 * q[1] / ho_r); translate([-99, -eps]) square([198, q[0] + 2 * eps]); }
    }
}

// ---------------------------------------------------------------- flip_pull
// A D-shaped pull, flush in a D-shaped groove of the face. Its arms run down either side of the label, so the opening is as
// wide as a hand; hinged at the top, it hangs shut by its own weight. A finger scoop above the bar lets a fingertip in
// behind it; swung out, the fingers go through the D.
// Hinge: a pin on the inside of each arm, in a blind bore in the solid part of the face between the arms (the island).
// A pull on the bar draws the arms together, so the pins only go in deeper. To fit it, hold the pull straight out and push:
// the pins' sloped tips spread the arms (the whole D bends a little) and click into the bores.
// Prints: the groove opens upward; the pull lies on its back, outside up; pins and arms lie in the layers. No supports.
fp_ax = 3.8;                    // hinge axis below the face's surface = radius of the arms' round ends
fp_pin = 1.6;                   // pin radius, right…
fp_pin_l = 2.3;                 // …and left: thicker, so the pull can't click in upside down
function fp_r(m) = m > 0 ? fp_pin : fp_pin_l;
fp_t = 5.5;                     // thickness (the pins, flattened underneath, start on the bed too)
fp_gap = 0.35;                  // pull to groove, all round
fp_grip = 2.4;                  // pin length inside the island
fp_deep = 2 * fp_ax + fp_gap;   // groove depth: the round arm ends turn in it
fp_len_max = 37;
fp_step = fp_len_max + 3.8 + 5;   // spacing on the print plate, five to a column
fp_arm = 7;                     // arm width
fp_wi = max(40.4, handle_width / 2 - fp_arm);   // half the island: the label's holder, 1.5 mm of wall, and the bores
fp_wo = fp_wi + fp_gap + fp_arm;                // half the pull's width
fp_ear = fp_grip + 0.5;         // room beside the arms' round ends to spread them
function fp_y1() = face_h() / 2 - face_chamfer - 1.6;      // groove's top edge
function fp_yax() = fp_y1() - fp_gap - fp_ax;              // hinge axis
function fp_len0() = min(fp_len_max, fp_yax() - hd_y_lo() - fp_gap);  // axis to the bar's lower edge: down to the floor clips
// In a front that is one piece with its drawer there are no clips. Where the pull would not fit over them (4 units), it reaches further down there:
// to 5 mm over the front's lower edge, or on the lowest fronts as far as the fingers need, but never under 3.9
function fp_len1() = let (d = fp_yax() + face_h() / 2 - fp_gap) min(fp_len_max, max(d - 5, min(d - 3.9, fp_least + 7 + fp_ax)));
fp_least = 14.5;                                           // least room for the fingers
function fp_bar_of(l) = l >= 32 ? 9 : 7;
function fp_room_of(l) = l - fp_bar_of(l) - fp_ax;
// (in a front of its own: 0.45, one line, over the pockets for the bottom's tongues, too: lib/front_pins.scad. With low edges and a thin floor these come closer than that. Where that would leave too little room for the fingers, as near as it has to be)
function fp_over(a) = pn_on() && !pn_up() && pn_dz == 0 /* (a drawer with a sliding cover has no such pull) */ ? let (b = fp_yax() + face_cz() - pn_b() - pn_bh() - pn_sl[2] - 0.45 - fp_gap) b >= a - 0.001 ? a : fp_room_of(a) >= fp_least - 0.001 ? max(b, min(a, fp_least + 7 + fp_ax)) : b : a;
function fp_lenk() = op() && op_one() && fp_room_of(fp_len0()) < fp_least ? fp_len1() : fp_len0();      // (what decides whether it fits: fp_ok)
function fp_len() = fp_over(fp_lenk());
function fp_wide() = fp_wo + fp_ear + 1 <= hd_x_lim0;
function fp_ok1() = fp_wide() && max(fp_room_of(fp_len0()), fp_room_of(fp_len1())) >= fp_least - 0.001;      // the same as fp_ok(), if the front were one piece with the drawer (op_one() asks). The page's rule: configurator/drawers.js, folds()
function fp_bar() = fp_bar_of(fp_len());                   // bar height
function fp_room() = fp_room_of(fp_len());                 // for the fingers, between face and bar, swung out
function fp_ok() = fp_room_of(fp_lenk()) >= fp_least - 0.001 && fp_wide();
module fp_d(w, y0, y1, r) intersection() { translate([-w - 1, y0 - 1]) square([2 * w + 2, y1 - y0 + 1]); hull() {      // a D: round lower corners, square on top (on a short pull the corners' circles would stand out over it)
    for (m = [-1, 1]) translate([m * (w - r), y0 + r]) circle(r, $fn = 72);
    translate([-w, y1 - 1]) square([2 * w, 1]);
} }
fp_ro = 15;                     // the D's outer corners
module fp_ring(g = 0) let (L = fp_len()) difference() {    // seen from the front, hinge axis on y = 0; g > 0: the groove round it
    fp_d(fp_wo + g, -L - g, fp_ax + g, fp_ro + g);
    fp_d(fp_wi + fp_gap - g, -L + fp_bar() + g, fp_ax + 50, fp_ro - fp_arm - g);
}
function fp_scoop_y() = [-fp_len() + fp_bar() - 4.5, min(-fp_len() + fp_bar() + 15, label_band_y0() - fp_yax() - 1.5)];      // the finger recess, from the hinge axis
module fp_scoop_2d(g = 0) let (y0 = fp_scoop_y()[0], y1 = fp_scoop_y()[1]) offset(g) hull() {
    translate([-15, y0]) square([30, 1]); translate([-15, y0]) square([30, 6]); for (m = [-1, 1]) translate([m * 9, y1 - 6]) circle(6, $fn = 48); }
// up: the front prints standing. Seen from the front, the outline stays; behind it the two wide ceilings come down by as much as they lie deeper
module fp_rise(d, s) translate([0, 0, -d]) multmatrix([[1, 0, 0, 0], [0, 1, 1, s], [0, 0, 1, 0], [0, 0, 0, 1]]) children();      // from the depth d on, up as it comes forward; s: at that depth
module fp_over_bar() let (d = fp_t + 0.3, L = fp_len()) intersection() {      // what goes from the lower edge of the island between the arms
    translate([-fp_wi - 1, -L, -d]) cube([2 * fp_wi + 2, L - fp_ax - 2, d + 1]);
    difference() { translate([0, 0, -d]) linear_extrude(d + 1) fp_island(); translate([0, 0, -1]) fp_rise(d, -1) linear_extrude(d + 3) fp_island(); }
}
module fp_island() fp_d(fp_wi, -fp_len() + fp_bar() + fp_gap, fp_ax + 50, fp_ro - fp_arm - fp_gap);      // (the inner edge of fp_ring(fp_gap))
module fp_cut(up = false) translate([0, fp_yax(), 0]) {
    // only as deep as the pull is thick, so the face stays strong behind it; full depth just at the hinges and the scoop
    translate([0, 0, -fp_t - 0.3]) linear_extrude(fp_t + 1.3) fp_ring(fp_gap);
    if (up) {
        intersection() { translate([0, 0, -fp_deep]) linear_extrude(fp_deep + 1) fp_scoop_2d(); fp_rise(fp_deep, -fp_deep) linear_extrude(fp_deep + 1) fp_scoop_2d(); }
        fp_over_bar();
        // the ceilings over the round ends of the arms, which turn under them: 0.8, counted in printed layers from the bed
        let (z0 = face_cz() + fp_yax() - op_z0(), y = 0.2 * ceil((z0 + fp_ax) / 0.2 - 0.001) + 0.8 - z0) for (m = [-1, 1]) scale([m, 1, 1])
            translate([fp_wi + 0.01, 0, -fp_deep]) cube([fp_gap + fp_arm + fp_ear - 0.01, y, fp_deep + 1]);
    }
    translate([0, 0, -fp_deep]) linear_extrude(fp_deep + 1) {
        if (!up) fp_scoop_2d();
        intersection() { fp_ring(fp_gap); translate([-fp_wo - 5, -fp_ax - fp_gap]) square([2 * fp_wo + 10, 50]); }
    }
    // softened rims
    for (i = [1 : 3]) translate([0, 0, -0.2 * i]) linear_extrude(2) { fp_ring(fp_gap + 0.2 * (4 - i)); fp_scoop_2d(0.2 * (4 - i)); }
    for (m = [-1, 1]) scale([m, 1, 1]) {
        translate([fp_wo, -fp_ax - fp_gap, -fp_deep]) linear_extrude(fp_deep + 1) rounded_square([fp_ear, 2 * (fp_ax + fp_gap)], 1.2);
        translate([fp_wo - 3, -fp_ax - fp_gap, -fp_deep]) cube([4.5, 2 * (fp_ax + fp_gap), fp_deep + 1]);
        translate([fp_wi + 1, 0, -fp_ax]) rotate([0, -90, 0]) cylinder(r = fp_r(m) + handle_flip_fit, h = fp_grip + 1.4, $fn = 48);
        // the edge the pins ride over
        translate([fp_wi, 0, 0]) rotate([90, 0, 0]) linear_extrude(2 * fp_r(m) + 1, center = true) polygon([[-0.7, 1], [-0.7, 0], [1, -1.7], [1, 1]]);
    }
}
// Pull frame: hinge axis on the x axis, front face at z = fp_ax, hanging toward -y.
module fp_flap() {
    zb = fp_ax - fp_t; c = 1.2; n = 6;
    difference() {
        union() {
            intersection() {
                union() {          // all edges rounded (the lower ones less: they print on the bed)
                    translate([0, 0, zb + 0.6]) linear_extrude(fp_t - 0.6 - c) fp_ring();
                    for (i = [0 : 2]) translate([0, 0, zb + 0.2 * i]) linear_extrude(0.21) offset(delta = -0.2 * (3 - i)) fp_ring();
                    for (i = [1 : n]) translate([0, 0, fp_ax - c + (i - 1) * c / n - 0.01]) linear_extrude(c / n + 0.01) offset(delta = -c * (1 - sqrt(1 - pow(i / n, 2)))) fp_ring();
                }
                rotate([0, 90, 0]) linear_extrude(2 * fp_wo + 2, center = true) union() { circle(fp_ax, $fn = 96); translate([-fp_ax, -fp_len() - 1]) square([2 * fp_ax, fp_len() + 1]); }
            }
            // the pins, flat underneath; their tips slope on the side that goes into the face first
            for (m = [-1, 1]) scale([m, 1, 1]) intersection() {
                translate([fp_wi + fp_gap + 1, 0, 0]) rotate([0, -90, 0]) cylinder(r = fp_r(m), h = 1 + fp_gap + fp_grip, $fn = 48);
                translate([0, 0, zb]) linear_extrude(fp_t) let (x0 = fp_wi - fp_grip, r = fp_r(m)) polygon([[x0, -r], [x0, -r + 0.8], [x0 + fp_grip + 0.4, r], [fp_wo, r], [fp_wo, -r]]);
            }
        }
        // the bar's inner back edge falls away where a fingertip goes in behind it
        translate([0, -fp_len() + fp_bar(), zb]) rotate([90, 0, 90]) linear_extrude(28, center = true) polygon([[1, -1], [1, 3], [0, 3], [-3, 0], [-3, -1]]);
    }
}
module fp_in_place(a = 0) translate([0, fp_yax(), -fp_ax]) rotate([-a, 0, 0]) fp_flap();
module fp_note() echo(str("fold-out pull: ", 2 * fp_wo, " x ", fp_len() + fp_ax, " mm, room for fingers ", 2 * (fp_wi + fp_gap), " x ", fp_room(), " mm; strain clicking in ",
    round(1000 * fp_grip * fp_arm / 2 / (fp_len() * (fp_len() / 3 + fp_wi))) / 10, " %"));

// Minimum zone height each style needs.

// ---------------------------------------------------------------- interface
// A drawer too small for the fold-out pull (narrower than 3 grid units, or for bins under 5 units; in one piece with its front: under 4) gets the original one instead.
function hd_style(style) = style == "flip_pull" && !fp_ok() ? "original" : style;
// Positive geometry added to the face (z >= 0). The fold-out flap is a separate part: the assembly draws it itself (module drawer).
module handle_add(style) {
    if (hd_style(style) == "original") original_pull();
}
// Geometry cut from the face (z <= 0).
module handle_cut(style, up = false) {
    if (hd_style(style) == "flip_pull") fp_cut(up);
    else if (style == "flip_pull") echo("handles: no room for the fold-out pull on this drawer (it needs 3 grid units of width and bins of 5 units, or of 4 if the drawer is one piece with its front), so it gets the original pull");
}
// Standalone printable parts: "handle" = one fold-out flap, "handles" = all of them. Printed flat, no supports.
module handles_part(name) {
    if (name == "handle" || name == "handles") {
        if (len([for (k = [0 : num_drawers - 1]) if (pull_of(k) == "flip_pull") 1]) > 0) {
            // lying on its back, outside up; one per drawer
            for (i = [0 : (name == "handles" ? num_drawers - 1 : 0)]) if (only_drawer < 0 || i == only_drawer) in_drawer(name == "handles" ? i : export_drawer) if (hs() == "flip_pull" && fp_ok() && !ol_())
                translate([fp_wo + floor(i / 5) * (2 * fp_wo + 5), (i % 5) * fp_step + fp_len(), fp_t - fp_ax]) { fp_flap(); fp_note(); }
        } else echo(str("handles: handle_style '", handle_style, "' has no separate parts (it is part of the drawer face)"));
    }
}
