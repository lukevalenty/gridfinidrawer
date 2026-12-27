// The light grid that keeps bins from sliding in a drawer you already have, one piece of it; or a long tray for the space beside it. Part of GridfiniDrawer; CC BY-SA 4.0 or GPL-3.0-or-later, as you choose.
// It is a frame without a floor: the bins stand on the drawer itself, so it takes no height. Every opening is the straight middle part of the usual Gridfinity baseplate (37.7 mm), only the slopes above and below are left out.
// All measures come from own.mjs. Prints flat as it lies, without supports: 0.4 mm nozzle, 0.2 mm layers. NOT TEST-PRINTED YET.

h = 2.4;                        // height of the grid
frame = [0, 0, 126, 126, 3];    // the whole grid: left, front, right, back, radius of its corners
region = [0, 0, 126, 126];      // what this piece has of it
holes = [];                     // openings: [left, front, right, back, radius]
tabs = [];                      // [x, y, 0: to the left, 1: to the front], on the line where the other piece begins
sockets = [];                   // the same, in this piece
words = [];                     // [text, x, y, size]: cut 0.4 deep into the top. It reads right when the piece lies right
tray = [];                      // instead of a grid: [width, depth, height] of a tray with a flat bottom
play = 0.3;                     // round a tab, on every side

$fn = 32;
module box(q, r) translate([q[0], q[1]]) offset(r) offset(delta = -r) square([q[2] - q[0], q[3] - q[1]]);
module tab() polygon([[0.8, -1.5], [-0.8, -1.5], [-1.9, -2.8], [-2.5, -2.8], [-2.9, -2.4], [-2.9, 2.4], [-2.5, 2.8], [-1.9, 2.8], [-0.8, 1.5], [0.8, 1.5]]);
module at(q) translate([q[0], q[1]]) rotate(q[2] == 1 ? 90 : 0) children();
module grid() difference() {
  linear_extrude(h) difference() {
    union() { difference() { intersection() { box(frame, frame[4]); translate([region[0], region[1]]) square([region[2] - region[0], region[3] - region[1]]); } for (q = holes) box(q, q[4]); } for (q = tabs) at(q) tab(); }
    for (q = sockets) at(q) offset(delta = play) tab();
  }
  for (q = words) translate([q[1], q[2], h - 0.4]) linear_extrude(1) text(q[0], size = q[3], font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
}
module slab(w, d, r, z) translate([0, 0, z]) linear_extrude(0.01) translate([r, r]) offset(r) square([w - 2 * r, d - 2 * r]);
module long_tray() difference() {
  union() { hull() { slab(tray[0], tray[1], 2, 0.4); slab(tray[0], tray[1], 2, tray[2] - 0.01); translate([0.4, 0.4]) slab(tray[0] - 0.8, tray[1] - 0.8, 1.6, 0); } }
  hull() { translate([2.2, 2.2]) slab(tray[0] - 4.4, tray[1] - 4.4, 1, 1.2); translate([1.2, 1.2]) slab(tray[0] - 2.4, tray[1] - 2.4, 1.5, 2.2); translate([1.2, 1.2]) slab(tray[0] - 2.4, tray[1] - 2.4, 1.5, tray[2] + 1); }
}
if (len(tray) == 3) long_tray(); else grid();
