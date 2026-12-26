// A start for new bins and rough concepts: the standard Gridfinity foot, a body, and the openings that make a bin easy to use.
// SPDX-License-Identifier: GPL-3.0-or-later
// Stands alone, needs no other file. Origin: front left corner of the bin's squares, on the bed. All sizes in mm.
//   openscad --backend=manifold -D 'demo="all"' -o start.png start.scad
// Use it:  use <start.scad>
//   difference() { body(2, 3, 20); pocket(9, 20) translate([42, 40]) circle(d = 30); }
// Every opening is made to print as it stands: nothing overhangs, mouths and floors are round in steps of one layer.
demo = "";                    // "all", or the name of one of the examples at the end

layer = 0.2;                  // height of a printed layer
floor_z = 5.8;                // top of the floor over the foot: 4.75 foot + 1.05, five layers join the feet
play = 0.8;                   // added to the size of a thing that stands in a hole, in all (references/fit.md)
finger = 20;                  // width of an adult's fingertip with its nail
$fa = 4; $fs = 0.5;          // write these two into your own file too: "use" does not bring them along, and coarse circles steal the play

// ---- the outside: never change it
module rect_(b, r) translate([b[0] + r, b[1] + r]) offset(r) square([b[2] - b[0] - 2 * r, b[3] - b[1] - 2 * r]);
module flat_(i, r, z, w = 1, d = 1) translate([0, 0, z]) linear_extrude(0.01) rect_([0.25 + i, 0.25 + i, 42 * w - 0.25 - i, 42 * d - 0.25 - i], r);
module foot() { hull() { flat_(2.95, 0.8, 0); flat_(2.15, 1.6, 0.8); } hull() { flat_(2.15, 1.6, 0.79); flat_(2.15, 1.6, 2.6); } hull() { flat_(2.15, 1.6, 2.59); flat_(0, 3.75, 4.75); } }
module body(w, d, top) {      // a solid block w x d squares, its upper edge broken by a round of 1
    for (i = [0 : w - 1], k = [0 : d - 1]) translate([42 * i, 42 * k, 0]) foot();
    translate([0, 0, 4.75]) linear_extrude(top - 4.75 - 1) rect_([0.25, 0.25, 42 * w - 0.25, 42 * d - 0.25], 3.75);
    for (z = [layer : layer : 1]) let (i = 1 - sqrt(1 - pow(z - layer, 2))) translate([0, 0, top - 1 + z - layer - 0.005]) linear_extrude(layer + 0.005) rect_([0.25 + i, 0.25 + i, 42 * w - 0.25 - i, 42 * d - 0.25 - i], 3.75 - i); }

// ---- openings: subtract them from the body
// Any flat shape as an opening from height z up to the top; mouth: round at the top, bottom: round at the floor
module pocket(z, top, mouth = 1.4, bottom = 1.6) { e = 0.005;
    for (k = [0 : layer : bottom - layer / 2]) translate([0, 0, z + k]) linear_extrude(layer + e) offset(delta = -(bottom - sqrt(pow(bottom, 2) - pow(bottom - k - layer, 2)))) children();
    translate([0, 0, z + bottom]) linear_extrude(top - z - bottom - mouth + e) children();
    for (k = [layer : layer : mouth + layer / 2]) translate([0, 0, top - mouth + k - layer]) linear_extrude(layer + (k > mouth - layer / 2 ? 1 : e)) offset(r = mouth - sqrt(max(0, pow(mouth, 2) - pow(k, 2)))) children(); }
// A lying round seat along y. s: height of the thing's underside, D: its thickness with play
module channel(x, y0, y1, s, D, top, mouth = 1.2) { m = min(mouth, (top - s) / 2);
    translate([x, y0, s + D / 2]) rotate([-90, 0, 0]) cylinder(d = D, h = y1 - y0, $fn = 64);
    if (top > s + D / 2) translate([x - D / 2, y0, s + D / 2]) cube([D, y1 - y0, top - s - D / 2 + 1]);
    for (k = [layer : layer : m + 0.01]) let (z = top - m + k, h = min(z, s + D / 2) - s, half = sqrt(max(0, D * D / 4 - pow(D / 2 - h, 2))) + m - sqrt(max(0, m * m - k * k)))
        translate([x - half, y0 - (half - D / 2 > 0 ? half - D / 2 : 0), z - layer]) cube([2 * half, y1 - y0 + 2 * max(0, half - D / 2), layer + (k > m - layer / 2 ? 1 : 0.005)]); }
// Press one end, the other stands up: a seat with a well under its front end.
// L length, D thickness, a: how much of the front end is free, about 0.3 L and never beyond 0.6 of the way to the balance point; well: how far down the end can go
module tip_up(x, y0, L, D, s, top, a, well, wide = finger, extra = 0.6) {
    channel(x, y0 + a - 1, y0 + L + 1.5, s, D + extra, top);
    translate([x, 0]) pocket(s - well, top) translate([-wide / 2, y0 - 1.5]) offset(3) offset(-3) square([wide, a + 1.5]); }
function rise(L, a, well) = (L - a) * well / a;              // how high the far end comes up
// Room for a finger on both sides of a thing at [x, y]
module finger_notch(x, y, width_of_thing, z, top, d = 25) pocket(z, top, 1.6, 4) translate([x, y]) hull() for (k = [-1, 1]) translate([k * width_of_thing / 2, 0]) circle(d = d);
// A box for loose parts: the front runs up in a curve, one finger draws a small thing out along it
module scoop_box(b, z, top, r = 14, corner = 4) { q = min(r, (top - z) / 0.75, (b[3] - b[1]) / 2);
    difference() { pocket(z, top, 1, 2) rect_(b, corner);
        translate([b[0] - 5, b[1] - 3, z - 0.1]) difference() { cube([b[2] - b[0] + 10, q + 3, q * 0.75 + 0.1]); translate([-1, q + 3, q + 0.1]) rotate([0, 90, 0]) cylinder(r = q, h = b[2] - b[0] + 12, $fn = 96); } } }
// A bowl: curved on all sides, flat only in the middle
module bowl(b, z, top) {      // its mouth is 0.8 wider all round than b
    n = floor((top - z) / layer); H = top - z; for (k = [0 : n - 1]) let (i = min((b[2] - b[0]) / 2 - 6, (b[3] - b[1]) / 2 - 6, H * 1.1) * (1 - sqrt(1 - pow(1 - (k + 1) / n, 2)))) translate([0, 0, z + k * layer]) linear_extrude(layer + (k == n - 1 ? 1 : 0.005)) rect_([b[0] + i, b[1] + i, b[2] - i, b[3] - i], 8);
    for (k = [1 : 4]) translate([0, 0, top - 0.8 + (k - 1) * layer]) linear_extrude(layer + (k == 4 ? 1 : 0.005)) rect_([b[0] - k * 0.2, b[1] - k * 0.2, b[2] + k * 0.2, b[3] + k * 0.2], 8); }
// A hole that leans to the back by angle (45 at most). lying in it, the thing's lower end is depth deep, measured along the hole
module leaning_hole(x, y, d, depth, top, angle = 25, mouth = 1.2) { translate([x, y, top]) rotate([-angle, 0, 0]) translate([0, 0, -depth]) cylinder(d = d, h = depth + d, $fn = 64);
    for (k = [layer : layer : mouth + layer / 2]) translate([x, y + (k - mouth) * tan(angle), top - mouth + k - layer]) linear_extrude(layer + (k > mouth - layer / 2 ? 1 : 0.005)) offset(r = mouth - sqrt(max(0, mouth * mouth - k * k))) scale([1, 1 / cos(angle)]) circle(d = d, $fn = 64); }
// A hole that gets narrower towards the floor: easy in, snug at the end, for sizes that differ by maker
module taper_hole(x, y, biggest, smallest, z, top) translate([x, y, 0]) { translate([0, 0, z]) cylinder(d1 = smallest + 0.3, d2 = biggest + 0.6, h = top - z - 1.5, $fn = 96); translate([0, 0, top - 1.51]) cylinder(d1 = biggest + 0.6, d2 = biggest + 4.6, h = 2, $fn = 96); }
// ---- things to add
// A ledge for a label along the front of an opening: carried by a slope of 45 degrees, no supports
module ledge(x0, x1, y, top, deep = 11, thick = 1.6) translate([x0, y, top]) rotate([90, 0, 90]) linear_extrude(x1 - x0) polygon([[0, 0], [deep - 0.6, 0], [deep, -0.6], [deep, -thick], [0, -thick - deep]]);
module words(t, x, y, top, size = 5, up = 0.4) translate([x, y, top - 0.01]) linear_extrude(up + 0.01) text(t, size, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");

// ---- examples, also the test of this file
module example_pens() difference() { body(1, 4, 20); for (x = [11, 31]) tip_up(x, 9, 145, 9, 13.4, 18.4 + 1.6, 42, 6.6, 20); }
module example_tool() difference() { body(2, 3, 20); pocket(9, 20) translate([42, 63]) square([30, 100], center = true); finger_notch(42, 63, 30, 8, 20); }
module example_parts() difference() { body(1, 2, 28); scoop_box([2.6, 2.6, 39.4, 40], floor_z, 28); bowl([2.6, 43, 39.4, 81.4], floor_z, 28); }
module example_leaning() { difference() { body(2, 1, 24); for (i = [0 : 3]) leaning_hole(12 + 20 * i, 12, 9, 17, 24); } }
module example_taper() difference() { body(1, 1, 22); taper_hole(21, 21, 25, 23.5, floor_z, 22); }
module example_ledge() { difference() { body(1, 1, 28); scoop_box([2.6, 2.6, 39.4, 40.4], floor_z, 28); } translate([42, 40.6, 0]) rotate(180) ledge(2, 40, 0, 27.8); words("M3", 21, 35, 27.8); }
all = [["pens", 0], ["tool", 50], ["parts", 142], ["leaning", 192], ["taper", 284], ["ledge", 334]];
for (e = all) if (demo == "all" || demo == e[0]) translate([demo == "all" ? e[1] : 0, 0, 0]) { if (e[0] == "pens") example_pens(); if (e[0] == "tool") example_tool(); if (e[0] == "parts") example_parts(); if (e[0] == "leaning") example_leaning(); if (e[0] == "taper") example_taper(); if (e[0] == "ledge") example_ledge(); }
