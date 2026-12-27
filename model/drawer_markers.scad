// Pieces that measure a drawer you already have: four corner pieces with a marker each, and a wedge for the free height. Part of GridfiniDrawer; CC BY-SA 4.0 or GPL-3.0-or-later, as you choose.
// Lay a corner piece into each corner of the empty drawer (any piece, any way round), take a photo, and the configurator page tells the size. The same markers are drawn by configurator/measure_sheets.js for paper.
// Prints flat as it lies, without supports: 0.4 mm nozzle, 0.2 mm layers. NOT TEST-PRINTED YET.

/* [What] */
part = "all";      // [all, white, black]
// flush: black and white in the same top layers, for printers that change filament by themselves. raised: black stands 0.4 mm higher: one change by hand at 1 mm, or color the high fields with a black marker pen
style = "flush";   // [flush, raised]
what = "set";      // [set, corners, wedge]

/* [Hidden] */
one = -1;          // for make_pieces.py: 0 to 3 a corner piece, 4 the wedge, 5 its foot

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

// ---- the wedge: stands upright on its foot, the slope goes under the edge until it touches. The number there is the free height
H = 100; B = 80; T = style == "flush" ? 2 : plate; bar = 9; slot = T + 0.3; h0 = 14;      // slope from h0 to H over the length B
module tri2() { polygon([[0, 0], [B, 0], [B, H], [B - 6, H], [0, h0]]); }
module wedge2() difference() { tri2(); offset(delta = -bar) polygon([[0, 0], [B, 0], [B, H], [0, h0 - 6]]); translate([B - 25 - slot / 2, -1]) square([slot, 9]); }
// lines at every 2 mm of height, a number at every 10, along the slope. x at height h: on the slope
function sx(h) = (h - h0) / (H - h0) * (B - 6);
module marks() intersection() { offset(delta = style == "flush" ? 0 : -0.03) tri2(); for (h = [16:2:98]) translate([sx(h), h]) { translate([0, -0.25]) square([h % 10 == 0 ? 7 : 4, 0.5]); if (h % 10 == 0) translate([7.6, 0]) text(str(h), size = 4.2, font = "Liberation Sans:style=Bold", valign = "center"); } }
module plaque() for (h = [20:10:90]) translate([sx(h) + 6, h - 3.6]) square([min(12.5, B - sx(h) - 6), 7.2]);
module wedge() {
  if (part != "black") difference() { linear_extrude(T) union() { wedge2(); intersection() { tri2(); plaque(); } } if (style == "flush") translate([0, 0, T - ink]) linear_extrude(1) marks(); }
  if (part != "white") translate([0, 0, style == "flush" ? T - ink : T - sunk]) linear_extrude(ink + sunk) marks();
}
// a small plate across it, pushed into the slot from below: then the wedge stands by itself
module foot(w = 40, d = 16) if (part != "black") linear_extrude(T) difference() { square([w, d]); translate([(w - slot) / 2, d / 2]) square([slot, d]); }

module set() {
  if (what != "wedge") for (i = [0:3]) translate([(i % 2) * (full + 2), floor(i / 2) * (full + 2)]) corner(codes[i]);
  if (what != "corners") translate([2 * full + 6, 0, 0]) { wedge(); translate([B - 10 - 40, 10.5, 0]) foot(); }
}
if (one < 0) set(); else if (one < 4) corner(codes[one]); else if (one == 4) wedge(); else foot();
