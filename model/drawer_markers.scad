// Pieces that measure a drawer you already have: four corner pieces with a marker each, and a wedge for the free height. Part of GridfiniDrawer; CC BY-SA 4.0 or GPL-3.0-or-later, as you choose.
// Lay a corner piece into each corner of the empty drawer (any piece, any way round), take a photo, and the configurator page tells the size. The same markers are drawn by configurator/measure_sheets.js for paper.
// Prints flat as it lies, without supports: 0.4 mm nozzle, 0.2 mm layers. The corner pieces are printed; the wedge is new (the first one, in two parts, did not stand).

/* [What] */
part = "all";      // [all, white, black]
// flush: black and white in the same top layers, for printers that change filament by themselves. raised: black stands 0.4 mm higher: one change by hand at 1 mm, or color the high fields with a black marker pen
style = "flush";   // [flush, raised]
what = "set";      // [set, corners, wedge]

/* [Hidden] */
one = -1;          // for make_pieces.py: 0 to 3 a corner piece, 4 the wedge

side = 70; f = side / 7; gap = 4; relief = 5; plate = 1; ink = 0.4; full = side + 2 * gap;
codes = [3217788, 13770212, 12003133, 21442808];      // markers 57 to 60
function pow2(n) = n == 0 ? 1 : 2 * pow2(n - 1);
function white(c, x, y) = x > 0 && y > 0 && x < 6 && y < 6 && floor(c / pow2((y - 1) * 5 + x - 1)) % 2 == 1;
top = style == "flush" ? plate : plate + ink; low = style == "flush" ? plate - ink : plate;

module body2() { polygon([[relief, 0], [full - relief, 0], [full, relief], [full, full - relief], [full - relief, full], [relief, full], [0, full - relief], [0, relief]]); }
module fields(c) { translate([gap, gap]) for (x = [0:6], y = [0:6]) if (!white(c, x, y)) translate([x * f - 0.01, (6 - y) * f - 0.01]) square(f + 0.02); }
sunk = style == "flush" ? 0 : 0.1;      // the high fields reach a little into the plate
module black(c) translate([0, 0, low - sunk]) linear_extrude(ink + sunk) fields(c);
// the foot is 0.4 mm smaller all round at the bottom: a wider first layer does not hold the piece off the wall
module white_part() { linear_extrude(0.2) offset(delta = -0.3) body2(); translate([0, 0, 0.2]) linear_extrude(plate - 0.2) body2(); }
module corner(c) { if (part != "black") difference() { white_part(); if (style == "flush") translate([0, 0, 0.001]) black(c); } if (part != "white") black(c); }

// ---- the wedge, one piece, printed as it stands: a wide floor, a wall with the slope, a fin across its high end. The slope goes under the edge until it touches; the number there is the free height
H = 100; B = 92; L = 76; h0 = 14; W = 44; T = 2.4; deep = 0.5;      // slope from h0 to H over the length L
module tri2() polygon([[0, 0], [B, 0], [B, H], [L, H], [0, h0]]);
function sx(h) = (h - h0) / (H - h0) * L;      // x at height h: on the slope
// lines at every 2 mm of height, a number at every 10, along the slope; cut into both sides
module marks(back = false) for (h = [16:2:98]) translate([sx(h), h]) { translate([-1, -0.3]) square([h % 10 == 0 ? 8.5 : 5, 0.6]); if (h % 10 == 0 && h < 100) translate([back ? 20 : 9, 0]) mirror([back ? 1 : 0, 0]) text(str(h), size = 5.4, font = "Liberation Sans:style=Bold", valign = "center"); }
module round_floor(d) translate([-8, -W / 2]) offset(4) offset(-4 + d) square([B + 16, W]);
module wedge() if (part != "black") {
  linear_extrude(0.2) round_floor(-0.3); translate([0, 0, 0.2]) linear_extrude(T - 0.2) round_floor(0);
  difference() {
    translate([0, T / 2, 0]) rotate([90, 0, 0]) linear_extrude(T) tri2();
    translate([0, -T / 2 + deep, 0]) rotate([90, 0, 0]) linear_extrude(1) intersection() { marks(); translate([-5, 0]) square([B + 3, H + 5]); }
    translate([0, T / 2 + 1, 0]) rotate([90, 0, 0]) linear_extrude(1 + deep) intersection() { marks(true); translate([-5, 0]) square([B + 3, H + 5]); }
  }
  translate([B - T, 0, 0]) rotate([90, 0, 90]) linear_extrude(T) polygon([[-W / 2 + 3, 0], [W / 2 - 3, 0], [W / 2 - 3, 4], [T / 2 + 2, H - 8], [-T / 2 - 2, H - 8], [-W / 2 + 3, 4]]);
}

module set() {
  if (what != "wedge") for (i = [0:3]) translate([(i % 2) * (full + 2), floor(i / 2) * (full + 2)]) corner(codes[i]);
  if (what != "corners") translate([2 * full + 6, 0, 0]) translate([8, W / 2, 0]) wedge();
}
if (one < 0) set(); else if (one < 4) corner(codes[one]); else wedge();
