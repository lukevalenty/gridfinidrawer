// A Gridfinity bin: open with compartments, or a block with holes. Part of GridfiniDrawer; CC BY-SA 4.0 or GPL-3.0-or-later, as you choose.
// Gridfinity is by Zack Freedman (MIT); the measures of the foot and of the stacking rim are his, the code is not.
// Prints as it stands, without supports: 0.4 mm nozzle, 0.2 mm layers. NOT TEST-PRINTED YET: print one small bin first.

/* [Size] */
w = 1;                  // squares of 42 mm, left to right
d = 1;                  // squares of 42 mm, front to back
u = 4;                  // height in steps of 7 mm
rim = false;            // a rim on top, so that another bin can stand on it (4.4 mm more). Bins are never stacked in a drawer, so nothing sets this

/* [Open bin] */
nx = 1;                 // compartments, left to right
ny = 1;                 // compartments, front to back
labels = [];            // a text for each compartment: the front row from the left, then the next row
tab = true;             // the ledge at the back of each compartment for the text (or for a sticker)
scoop = false;          // round front corner, to slide small things out

/* [Holder] */
block = 0;              // height of the block in mm above the feet's underside; 0 = an open bin
// [x, y, size x, size y, depth, 1 = round, turn, [outline] or 0, 1 = room for fingers], mm from the front left corner
pockets = [];

/* [Hidden] */
gu = 42; gap = 0.5; r = 3.75; wall = 1.2; floor_z = 6; $fn = 48;
W = w * gu - gap; D = d * gu - gap; H = u * 7; e = 0.01;

module slab(x, y, rr, z, h = e) translate([0, 0, z]) linear_extrude(h) offset(rr) translate([rr - x / 2, rr - y / 2]) square([x - 2 * rr, y - 2 * rr]);
// foot: 0.8 at 45 degrees, 1.8 straight, 2.15 at 45 degrees
module foot() { s = gu - gap;
  hull() { slab(s - 5.9, s - 5.9, 0.8, 0); slab(s - 4.3, s - 4.3, 1.6, 0.8); }
  hull() { slab(s - 4.3, s - 4.3, 1.6, 0.8); slab(s - 4.3, s - 4.3, 1.6, 2.6); }
  hull() { slab(s - 4.3, s - 4.3, 1.6, 2.6); slab(s, s, r, 4.75); } }
module feet() for (i = [0 : w - 1], k = [0 : d - 1]) translate([(i + 0.5) * gu - gap / 2 - W / 2, (k + 0.5) * gu - gap / 2 - D / 2, 0]) foot();
module rim_ring() difference() {
  slab(W, D, r, H - 0.01, 4.41);
  hull() { slab(W - 5.2, D - 5.2, r - 2.6, H - 0.1); slab(W - 5.2, D - 5.2, r - 2.6, H); slab(W - 3.8, D - 3.8, r - 1.9, H + 0.7); }
  hull() { slab(W - 3.8, D - 3.8, r - 1.9, H + 0.69); slab(W - 3.8, D - 3.8, r - 1.9, H + 2.5); }
  hull() { slab(W - 3.8, D - 3.8, r - 1.9, H + 2.49); slab(W + 0.02, D + 0.02, r, H + 4.4); slab(W + 0.02, D + 0.02, r, H + 5); } }

cx = (W - wall * (nx + 1)) / nx; cy = (D - wall * (ny + 1)) / ny;
sr = min(cy * 0.5, (H - floor_z) * 0.7, 18); td = 10; tz = H - 0.6;
module open_bin() {
  difference() {
    slab(W, D, r, 4.74, H - 4.74);
    intersection() {
      slab(W - 2 * wall, D - 2 * wall, r - wall, floor_z, H);
      for (i = [0 : nx - 1], k = [0 : ny - 1]) translate([wall + i * (cx + wall) - W / 2, wall + k * (cy + wall) - D / 2, floor_z]) cube([cx, cy, H]);
    }
    if (rim) hull() { slab(W - 5.2, D - 5.2, r - 2.6, H - e); slab(W - 5.2, D - 5.2, r - 2.6, H + 1); }
  }
  if (rim) { rim_ring(); difference() { slab(W, D, r, H - 1.41, 1.41); hull() { slab(W - 2 * wall, D - 2 * wall, r - wall, H - 1.42); slab(W - 5.2, D - 5.2, r - 2.6, H + e); } } }
  // ledges and scoops, cut off at the bin's own outline
  intersection() {
    slab(W, D, r, 4.75, H - 4.75);
    for (i = [0 : nx - 1], k = [0 : ny - 1]) translate([wall + i * (cx + wall) - W / 2, wall + k * (cy + wall) - D / 2, 0]) {
      if (tab) translate([-0.1, cy + 0.1, 0]) rotate([90, 0, 90]) linear_extrude(cx + 0.2) polygon([[0, tz], [-td - 0.1, tz], [-td - 0.1, tz - 1], [0, tz - 1 - td - 0.1]]);
      if (scoop) translate([-0.1, -0.1, floor_z - 0.1]) rotate([90, 0, 90]) linear_extrude(cx + 0.2) difference() { square(sr + 0.1); translate([sr + 0.1, sr + 0.1]) circle(sr, $fn = 96); }
    }
  }
  if (tab) for (i = [0 : nx - 1], k = [0 : ny - 1]) let (t = labels[k * nx + i]) if (t != undef && t[0] != "" && t[0] != undef)
    translate([wall + i * (cx + wall) - W / 2 + cx / 2, wall + k * (cy + wall) - D / 2 + cy - td / 2, tz - e]) linear_extrude(0.41) text(t[0], size = t[1], font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
}
module pocket_shape(p) rotate(p[6]) if (p[7] != 0) offset(0.5) polygon(p[7]); else if (p[5] == 1) circle(d = p[2]); else offset(0.4) offset(-0.4) square([p[2], p[3]], center = true);
module holder() difference() {
  slab(W, D, r, 4.74, block - 4.74);
  for (p = pockets) translate([p[0] - W / 2, p[1] - D / 2, block - p[4]]) {
    linear_extrude(p[4] + 1) pocket_shape(p);
    translate([0, 0, p[4] - 0.8]) linear_extrude(0.81, scale = 1 + 1.6 / max(p[2], p[3])) pocket_shape(p);      // a small slope to find the hole
    if (p[8] == 1) rotate(p[6]) translate([0, 0, max(0, p[4] - 12)]) linear_extrude(40) offset(6) square([min(22, p[2] * 0.5) - 6, min(p[3] + 16, (p[6] == 0 ? D : W) - 6) - 12], center = true);
  }
}
module bin() { feet(); if (block > 0) holder(); else open_bin(); }
bin();
