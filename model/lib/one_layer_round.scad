// Round grooves for the one-layer drawers: part of a cylinder instead of a flat floor with ridges. Included by lib/one_layer.scad.
// one_layer_groove = "round" (gridfinidrawer.scad). Pitch, height, front, sliders and lock are the same with both.
//
// From front to back:  open section | grooves | grooves, lower (pencils only)
//   open section: no lanes, a flat floor lower than the grooves. A fingertip goes in between the front and an item's end. Items lie on the grooves and stick out over it.
//   lower grooves near the back: press a pencil down there and its front end rises over the tray's edge, over the open section.
// In the print the arcs are steps of one layer: a flat strip along the bottom, then ever narrower steps up to the crest. Groove bottoms lie on a layer's top.
// Depths are from trials with rigid bodies (sim/): shallower grooves let items roll over when the cabinet is tilted and shaken.
//              radius, bottom over the underside, depth, open section's length, from here the grooves are lower (0: not)
/* [Hidden] */
gr_tab = [[3.8, 2.2, 2.6, 22, 125],     // pencils up to 7.6 (7.8 lie 0.2 higher)
          [5.3, 2.2, 3.8, 26, 0],       // thin markers up to 10.5
          [9.3, 2.2, 6.0, 30, 0],       // markers up to 18.3
          [6.1, 2.2, 4.4, 28, 0]];      // pens up to 12.0
gr_d = 0;                               // (test pieces: another depth)
gr_ff = 1.4;                            // floor of the open section
gr_low = 1.0;                           // the lower grooves' bottom
gr_cr = 0.3;                            // round on the crests
gr_lo = 44;                             // deeper drawers: the lower grooves are this long, behind them they are up again, so that a pencil lies level wherever it slides
function gr_e() = ol_simple_() || ky_on() ? 0 : -0.2;   // with sliders the floor is 0.2 thinner, as printed
function gr_ff() = gr_ff + gr_e();
function gr_low() = gr_low + gr_e();
function gr() = gr_tab[ol_kind(cur_u()) - 1];
function gr_h() = gr_d > 0 ? gr_d : gr()[2];
function gr_y0() = ol_yi();              // the front's inner face
function gr_ya() = gr_y0() + (ky_on() ? ky_y + ky_e : gr()[3]);   // the grooves start
// the section over the whole width: n grooves of pitch p, their bottoms b over the underside
module gr_2d(n, p, R, h, b) let (a1 = acos((R - h) / R), m = 14) offset(r = gr_cr, $fn = 24) offset(delta = -gr_cr) polygon(concat([[-3, -3], [-3, b + h]],
    [for (i = [0 : n - 1], j = [0 : 2 * m]) let (a = a1 * (j / m - 1)) [(i + 0.5) * p + R * sin(a), b + R - R * cos(a)]], [[n * p + 3, b + h], [n * p + 3, -3]]));
module gr_xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
module gr_yz(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();
// side view (y, z): what the grooves may fill. 45 degrees up from the open section, with a round where the items bear on it
module gr_nose_2d(ya, L, h, b) translate([ya, 0]) if (ky_on()) polygon([[0, -9], [0, b], [h, b + h], [h, 40], [L, 40], [L, -9]]); else offset(r = 1.2, $fn = 48) offset(delta = -1.2) polygon([[0, -5], [0, gr_ff()], [b + h - gr_ff(), b + h], [b + h - gr_ff(), 40], [L, 40], [L, -5]]);
// down by e from y on (up: and up again), layer by layer
module gr_step(y, e, up) for (i = [1 : round(e / 0.2)]) gr_xz(up ? y + e - i * 0.2 : y - 0.01, up ? y + e + 0.01 : y + i * 0.2) translate([0, -i * 0.2]) children();
module gr_grooves() translate([ol_lx0(), 0, 0]) gr_field(ol_n(), ol_p(), gr()[0], gr_h(), gr()[1] + gr_e(), gr_y0(), gr_ya(), drawer_len - ol_bw + 0.1, gr()[4]);
module gr_field(n, p, R, h, b, y0, ya, y1, yb) let (e = b - gr_low(), q = yb + gr_lo, long = yb > 0 && q + 25 < y1) {
    intersection() {
        union() {
            gr_xz(ya, yb > 0 ? yb : y1) gr_2d(n, p, R, h, b);
            if (yb > 0) { gr_step(yb, e, false) gr_2d(n, p, R, h, b); gr_xz(yb + e - 0.01, long ? q + 0.01 : y1) translate([0, -e]) gr_2d(n, p, R, h, b); }
            if (long) { gr_step(q, e, true) gr_2d(n, p, R, h, b); gr_xz(q + e, y1) gr_2d(n, p, R, h, b); }
        }
        gr_yz(-0.1, n * p + 0.1) intersection() { gr_nose_2d(ya, y1 - ya + 20, h, b); translate([0, 0.2]) square([999, 99]); }
    }
    if (!ky_on()) {
    // the open section, and a round where it meets the front, for strength and for wiping it out
    translate([-0.1, y0 - 0.1, 0.2]) cube([n * p + 0.2, ya - y0 + 3, gr_ff() - 0.2]);
    translate([0, y0, gr_ff()]) gr_yz(-0.1, n * p + 0.1) difference() { translate([-0.1, -0.1]) square(1.7); translate([1.6, 1.6]) circle(1.6, $fn = 40); }
    }
}
