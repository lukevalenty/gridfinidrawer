// Bins for the Gridfinity grid, and the same shapes grown into a drawer's own bottom. Where things go: lib/bins_layout.scad. Label plates: lib/labels.scad.
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
// Gridfinity is by Zack Freedman (MIT). The measures of the foot and of the stacking lip are those of the standard; the geometry here is this project's own.
// Never any holes for screws or magnets. Prints as it stands, without supports: 0.4 mm nozzle, 0.2 mm layers.
//   the foot     0.8 at 45 degrees, 1.8 straight, 2.15 at 45 degrees; 41.5 wide, corners 3.75. Never changed by any setting
//   the floor    bn_floor over the foot's underside: five layers join the feet
//   bn_bin()     one bin, its front left corner of the squares at the origin, on the bed
//   bn_fixed()   the same without foot and outer gap, floor at z = 0, for a drawer's bottom
include <bins_layout.scad>
/* [Hidden] */
bn_lip = 4.1;                          // the stacking lip: 4.4 with a sharp edge in the standard, which leaves it to round that; here it ends flat, 0.3 wide
bn_r = 3.75;                            // corners outside
bn_n = 48;                              // roundness; the page takes less
bn_ink = 0.4;                           // height or depth of the text
bn_font = "Liberation Sans:style=Bold";
bn_e = 0.01;
function bn_fn() = is_undef($bn_quick) ? bn_n : 20;
function bn_steps(r) = is_undef($bn_quick) ? max(4, ceil(r * 1.2)) : 4;

// ---- plain shapes
function bn_rect(b, r) = let (q = max(0.01, min(r, (b[2] - b[0]) / 2 - 0.01, (b[3] - b[1]) / 2 - 0.01)), n = max(2, ceil(bn_fn() / 4))) [for (k = [[b[2] - q, b[1] + q, -90], [b[2] - q, b[3] - q, 0], [b[0] + q, b[3] - q, 90], [b[0] + q, b[1] + q, 180]], i = [0 : n]) [k[0] + q * cos(k[2] + 90 * i / n), k[1] + q * sin(k[2] + 90 * i / n)]];
function bn_in(b, i) = [b[0] + i, b[1] + i, b[2] - i, b[3] - i];
module bn_flat(b, r, z, h = bn_e) translate([0, 0, z]) linear_extrude(h) polygon(bn_rect(b, r));
module bn_prism(b, r, z0, z1) if (z1 > z0) bn_flat(b, r, z0, z1 - z0);
function bn_out(w, d) = [bn_half, bn_half, w * bn_gu - bn_half, d * bn_gu - bn_half];

// less: the foot ends so much inside the body that stands on it. Where the two have exactly the same outline, some sizes give a file that touches itself
module bn_foot(less = 0) { b = bn_out(1, 1);
    hull() { bn_flat(bn_in(b, 2.95), 0.8, 0); bn_flat(bn_in(b, 2.15), 1.6, 0.8); }
    bn_prism(bn_in(b, 2.15), 1.6, 0.8 - bn_e, 2.6 + bn_e);
    hull() { bn_flat(bn_in(b, 2.15), 1.6, 2.6); bn_flat(bn_in(b, less), bn_r - less, 4.75); } }
module bn_feet(w, d, less = 0) for (i = [0 : w - 1], k = [0 : d - 1]) translate([i * bn_gu, k * bn_gu, 0]) bn_foot(less);
// from H up; the wall below it gets thicker at 45 degrees to carry it
module bn_lip_ring(w, d, H, wall) { b = bn_out(w, d); difference() {
    bn_flat(b, bn_r, H - 1.2 - 2.6, 1.2 + 2.6 + bn_lip);
    hull() { bn_flat(bn_in(b, wall), bn_r - wall, H - 1.2 - 2.6 - bn_e); bn_flat(bn_in(b, wall), bn_r - wall, H - 1.2 - 2.6 + wall); bn_flat(bn_in(b, 2.6), bn_r - 2.6, H - 1.2); }
    bn_flat(bn_in(b, 2.6), bn_r - 2.6, H - 1.21, 1.22);
    hull() { bn_flat(bn_in(b, 2.6), bn_r - 2.6, H); bn_flat(bn_in(b, 1.9), bn_r - 1.9, H + 0.7); }
    bn_prism(bn_in(b, 1.9), bn_r - 1.9, H + 0.69, H + 2.51);
    hull() { bn_flat(bn_in(b, 1.9), bn_r - 1.9, H + 2.5); bn_flat(bn_in(b, 0), bn_r, H + 4.4); bn_flat(bn_in(b, -0.6), bn_r + 0.6, H + 5); } } }

// ---- cuts. T: height of the block's top; edges there are broken by bn_soft
bn_soft = 0.3;
module bn_cell(c, z, rc, rb, rf, T) { f = max(rb, rf); n = bn_steps(f); Z = concat(rb > 0.05 ? [for (i = [0 : n]) rb * (1 - cos(90 * i / n))] : [0], f > rb + 0.05 ? [for (i = [1 : n]) f * (1 - cos(90 * i / n))] : []);
    function s(r, h) = h >= r ? 0 : r - sqrt(max(0, r * r - (r - h) * (r - h)));
    hull() { for (h = Z) let (a = s(rb, h)) bn_flat([c[0] + a, c[1] + s(f, h), c[2] - a, c[3] - a], max(rc - a, 0.6), z + h); bn_flat(c, rc, T); }
    bn_mouth(T) polygon(bn_rect(c, rc)); }
// the broken edge around an opening, as two layers
module bn_mouth(T) { translate([0, 0, T - 0.4]) linear_extrude(0.21) offset(delta = bn_soft / 2) children(); translate([0, 0, T - 0.2]) linear_extrude(9) offset(delta = bn_soft) children(); }
module bn_hole_2d(d, v, o = 0) if (v == 4) { let (r = min(1.5, d / 6)) offset(r = r + o, $fn = bn_fn()) square(d - 2 * r, center = true); } else if (v == 6) rotate(30) circle(d = d / cos(30) + 2 * o, $fn = 6); else circle(d = d + 2 * o, $fn = d < 12 ? 32 : 2 * bn_fn());
module bn_hole(q, T) translate([q[1], q[2], 0]) { l = min(1, q[3] / 10); translate([0, 0, q[4]]) linear_extrude(T - q[4] + 1) bn_hole_2d(q[3], q[5]);
    hull() { translate([0, 0, T - l]) linear_extrude(bn_e) bn_hole_2d(q[3], q[5]); translate([0, 0, T]) linear_extrude(bn_e) bn_hole_2d(q[3], q[5], min(l, 0.55)); translate([0, 0, T + 1]) linear_extrude(bn_e) bn_hole_2d(q[3], q[5], min(l, 0.55)); } }
module bn_lean(z, a) multmatrix([[1, 0, 0, 0], [0, 1, tan(a), -z * tan(a)], [0, 0, 1, 0], [0, 0, 0, 1]]) children();
module bn_slot(c, z, r, a, T) { bn_lean(z, a) bn_prism(c, r, z, T + 1); translate([0, (T - z) * tan(a), 0]) bn_mouth(T) polygon(bn_rect(c, r)); }
// along y: round below, straight up above its axis
module bn_lane(x, y0, y1, za, d, T) translate([x, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) { l = min(0.5, d / 8);
    translate([0, za]) circle(d = d, $fn = d < 12 ? 32 : 2 * bn_fn());
    if (T > za) { translate([-d / 2, za]) square([d, T - za + 2]); polygon([[-d / 2, T - l], [d / 2, T - l], [d / 2 + l, T], [d / 2 + l, T + 1], [-d / 2 - l, T + 1], [-d / 2 - l, T]]); }
    else let (c = sqrt(max(0, d * d / 4 - (T - za) * (T - za)))) polygon([[-c, T - 0.01], [c, T - 0.01], [c + 0.2, T + 1], [-c - 0.2, T + 1]]); }
module bn_ell(x, y, d, L, S, z, T) { za = z + d / 2;
    bn_lane(x, y, y - d / 2 + L, za, d, T);
    translate([x, y, 0]) rotate(-90) bn_lane(0, 0, S - d / 2, za, d, T);
    translate([x, y, za]) sphere(d = d, $fn = 32); translate([x, y, za]) cylinder(d = d, h = max(T - za, 0) + 1, $fn = 32); if (T <= za) translate([x, y, T - 0.3]) cylinder(d = d, h = 2, $fn = 32); }
module bn_band(p, z, r, T) { n = bn_steps(r) - 1; q = min(r, T - z - 0.2);
    module lvl(i, h) translate([0, 0, h]) linear_extrude(bn_e) offset(r = 4, $fn = bn_fn()) offset(delta = -4 - i) polygon(p);
    hull() { if (q > 0.2) for (i = [0 : n]) let (a = 90 * i / n) lvl(q * (1 - sin(a)), z + q * (1 - cos(a))); else lvl(0, z); lvl(0, T + 1); }
    bn_mouth(T) offset(r = 4, $fn = bn_fn()) offset(delta = -4) polygon(p); }
module bn_roll(x0, x1, y, za, d, T) { translate([x0, y, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) { intersection() { translate([0, za]) circle(d = d, $fn = 4 * bn_fn()); translate([-d, 0]) square([2 * d, 2 * d]); } if (T > za) translate([-d / 2, za]) square([d, T - za + 1]); }
    let (c = T >= za ? d / 2 : sqrt(max(0, d * d / 4 - (za - T) * (za - T)))) bn_mouth(T) translate([x0, y - c]) square([x1 - x0, 2 * c]); }
module bn_poly(p, z, T) { translate([0, 0, z]) linear_extrude(T - z + 1) polygon(p); bn_mouth(T) polygon(p); }
module bn_dip(way, a, b, m, half, low, T, flat = 0) { n = 24; P = concat([[-half - flat, T + 9]], [for (i = [0 : n]) let (t = 2 * i / n - 1) if (flat == 0 || i != n / 2) [t * half + sign(t) * flat, low + (T + 0.02 - low) * (1 - cos(180 * abs(t))) / 2]], [[half + flat, T + 9]]);
    if (way == "x") translate([a, m, 0]) rotate([90, 0, 90]) linear_extrude(b - a) polygon(P); else translate([m, b, 0]) rotate([90, 0, 0]) linear_extrude(b - a) polygon(P); }
// a compartment whose floor runs up in a curve of radius rk at the back
module bn_trough(c, z, rc, rb, rk, T) { f = max(rb, min(rk, T - z)); n = 2 * bn_steps(f) - 2; function s(r, h) = h >= r ? 0 : r - sqrt(max(0, r * r - (r - h) * (r - h)));
    hull() { for (h = [for (i = [0 : n]) f * (1 - cos(90 * i / n))]) let (a = s(rb, h)) bn_flat([c[0] + a, c[1] + a, c[2] - a, c[3] - s(f, h)], max(rc - a, 0.6), z + h); bn_flat(c, rc, T); }
    bn_mouth(T) polygon(bn_rect(c, rc)); }
// a pocket: straight, then a mouth that guides, l wide at 45 degrees. ears: round holes where a thing has square corners
bn_guide = 1.4;
module bn_pocket(p, z, ears, T) { l = min(bn_guide, (T - z) / 3); n = round(l / 0.2);
    module shape() { polygon(p); for (e = ears) translate(e) circle(d = 3.6, $fn = 20); }
    translate([0, 0, z]) linear_extrude(T - z + 1) shape(); for (i = [1 : n]) translate([0, 0, T - l + (i - 1) * 0.2]) linear_extrude(l - (i - 1) * 0.2 + 1) offset(r = i * 0.2, $fn = 24) polygon(p); }
// a round trough across a thing, for thumb and finger: r to both sides along it, reach across it
module bn_bay(c, r, reach, z, turn, T) { q = min(5, T - z - 1.2); n = bn_steps(q); l = 1;
    module lvl(i, h) translate([0, 0, h]) linear_extrude(bn_e) hull() for (s = [-1, 1]) translate([s * max(0, reach - r), 0]) circle(r = r - i, $fn = bn_fn());
    translate([c[0], c[1], 0]) rotate(turn) hull() { if (q > 0.2) for (i = [0 : n]) let (a = 90 * i / n) lvl(q * (1 - sin(a)), z + q * (1 - cos(a))); else lvl(0, z); lvl(0, T - l); lvl(-l, T); lvl(-l, T + 1); } }
module bn_cut(q, T) { k = q[0];
    if (k == "cell") bn_cell(q[1], q[2], q[3], q[4], q[5], T); else if (k == "hole") bn_hole(q, T); else if (k == "slot") bn_slot(q[1], q[2], q[3], q[4], T);
    else if (k == "groove") bn_lane(q[1], q[2], q[3], q[4], q[5], T); else if (k == "ell") bn_ell(q[1], q[2], q[3], q[4], q[5], q[6], T); else if (k == "band") bn_band(q[1], q[2], q[3], T);
    else if (k == "roll") bn_roll(q[1], q[2], q[3], q[4], q[5], T); else if (k == "poly") bn_poly(q[1], q[2], T); else if (k == "dip") bn_dip(q[1], q[2], q[3], q[4], q[5], q[6], T, len(q) > 7 ? q[7] : 0);
    else if (k == "trough") bn_trough(q[1], q[2], q[3], q[4], q[5], T); else if (k == "pocket") bn_pocket(q[1], q[2], q[3], T); else if (k == "bay") bn_bay(q[1], q[2], q[3], q[4], q[5], T); }

// ---- what stands in a bin
// a comb seen from the front, i in from its outline: teeth with round tips, a wide mouth for each place
module bn_comb_2d(x0, x1, top, N, i) { offset(r = 0.6, $fn = 16) offset(delta = -0.6 - i) difference() { translate([x0 - 2, -2]) square([x1 - x0 + 4, top + 2]);
    for (n = N) let (w = n[1] / 2, b = n[2]) translate([n[0], b]) rotate(-n[4]) { if (n[3] == 1) { translate([0, w]) circle(r = w, $fn = 64); translate([-w, w]) square([2 * w, 99]); } else { let (r = min(w - 0.05, 1.2)) hull() { translate([w - r, r]) circle(r = r, $fn = 24); translate([r - w, r]) circle(r = r, $fn = 24); translate([-w, 99]) square([2 * w, 1]); } }
        if (n[4] == 0) let (t = top - b, l = min(1.2, w / 2)) polygon([[-w, t - l], [w, t - l], [w + l + 3, t + 3], [-w - l - 3, t + 3]]); } } }
module bn_comb(x0, x1, y, t, k, top, N) multmatrix([[1, 0, 0, 0], [k, 1, 0, y - k * x0], [0, 0, 1, 0], [0, 0, 0, 1]]) for (q = [[0, 0.5], [0.25, 0.25], [0.5, 0]]) translate([0, t / 2 - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0]) bn_comb_2d(x0, x1, top, N, q[1]);
// the label ledge: 1.2 thick at its edge, then down to the wall at 45 degrees
bn_ledge_t = 1.2;
module bn_ledge(x0, x1, y, s, dp, top, t = bn_ledge_t) translate([x0 - 0.6, y, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0 + 1.2) scale([s, 1]) polygon([[-0.6, top], [dp - 0.3, top], [dp, top - 0.3], [dp, top - t], [max(-0.6, dp - (top - t + 0.3)), max(-0.3, top - t - dp - 0.6)], [-0.6, -0.3]]);

// leaning to the right by a degrees, from the floor up
module bn_leant(a) multmatrix([[1, 0, tan(a), 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]) children();
// a knife's sheath: a cup for the end of its handle from ya, then a slot from yb to yc; sw, hw: how wide they are. Its mouth is wide, so that the blade finds its way
module bn_sheath(x, ya, yb, yc, sw, hw, top, a) { t = (top > 45 ? 1.3 : bn_wall) / cos(a); w = sw / cos(a) / 2; v = hw / cos(a) / 2; l = 2;
    module inside(o) offset(delta = o) polygon([[-v, ya - 9], [v, ya - 9], [v, yb], [w, yb + v - w], [w, yc - w], [w * 0.4, yc], [-w * 0.4, yc], [-w, yc - w], [-w, yb + v - w], [-v, yb]]);
    module ring(o, b = 0) offset(r = 0.5 - b, $fn = 16) offset(delta = -0.5) difference() { intersection() { offset(r = 1, $fn = 24) offset(delta = -1) inside(o * 1.15 + t); translate([-99, ya]) square([198, 999]); } inside(o); }
    translate([x, 0, 0]) bn_leant(a) { translate([0, 0, -0.5]) linear_extrude(top - l + 0.51) ring(0); for (i = [1 : 10]) translate([0, 0, top - l + (i - 1) * 0.2]) linear_extrude(0.21) ring(min(i, 9) * 0.2, i == 10 ? 0.45 : i == 9 ? 0.2 : 0); } }
// where the end of a knife's handle lies: a seat with low sides and a back that keeps the knife in when the drawer is pulled open
module bn_seat(x, y, hw, z, top, a) { w = hw / cos(a); t = 1.8; module side(h, b) translate([0, 0, -0.5]) linear_extrude(h + 0.5) offset(r = 1.2 - b, $fn = 24) offset(delta = -1.2) children();
    translate([x, y, 0]) bn_leant(a) difference() { union() { for (b = [0, 0.4]) { side(z + 5 - (0.4 - b), b) translate([-w / 2 - t, 0]) square([w + 2 * t, 13]); side(top - (0.4 - b), b) translate([-w / 2 - t, 0]) square([w + 2 * t, 2.8]); } }
        translate([0, 2.6, 0]) rotate([-90, 0, 0]) linear_extrude(20) scale([1, -1]) { offset(r = 3, $fn = 24) offset(delta = -3) translate([-w / 2, z]) square([w, 60]); polygon([[-w / 2 - 0.9, z + 5.1], [w / 2 + 0.9, z + 5.1], [w / 2, z + 3.6], [-w / 2, z + 3.6]]); } } }
// a smooth bump across the floor
module bn_bar(x0, x1, y, h) translate([x0 - 0.3, y, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0 + 0.6) { r = min(2.6, 0.45 * h + 0.6); hull() { translate([0, h - r]) circle(r = r, $fn = 48); translate([-h - 1, -0.3]) square([2 * h + 2, 0.3]); } }
// a pad under one tool, x0 to x1, its round or flat place follows the tool's slant (bn_cradle in bins_layout.scad)
module bn_cradle_pad(x0, x1, y, t, x, w, z, k, top, round) { r = w / 2; c = z + r; half = !round || c < top ? r : sqrt(max(0.01, r * r - (c - top) * (c - top)));
    module plan(b) offset(r = 2.5 - b, $fn = 32) offset(delta = -2.5) translate([x0, y - t / 2]) square([x1 - x0, t]);
    difference() { union() { translate([0, 0, -0.5]) linear_extrude(top + 0.1) plan(0); for (i = [1 : 4]) translate([0, 0, top - 0.8 + (i - 1) * 0.2 - 0.01]) linear_extrude(0.21) plan([0.05, 0.15, 0.35, 0.65][i - 1]); }
        // the front and back edges of a flat place are broken too
        if (!round) for (s = [-1, 1]) translate([x, y + s * t / 2, z]) rotate([45, 0, 0]) cube([w - 1.6, 0.9, 0.9], center = true);
        multmatrix([[1, 0, 0, x], [0, 1, 0, y], [0, k, 1, 0], [0, 0, 0, 1]]) rotate([90, 0, 0]) translate([0, 0, -t]) linear_extrude(2 * t) { if (round) { translate([0, c]) circle(r = r, $fn = 72); translate([-r, c]) square([w, 99]); } else translate([0, z]) offset(r = 1.2, $fn = 24) offset(delta = -1.2) translate([-r, 0]) square([w, 99]);
            polygon([[-half - 0.7, top + 0.01], [half + 0.7, top + 0.01], [half + 5.7, top + 5], [-half - 5.7, top + 5]]); polygon([[-half, top - 0.7], [half, top - 0.7], [half + 0.75, top + 0.05], [-half - 0.75, top + 0.05]]); } } }
// a pad for the thin end of a tool: a groove whose bottom goes up at its end, with a low wall behind. The end lies on the slope and leans the tool against the bin's wall
module bn_tip_pad(x0, x1, ya, ys, ye, x, w, z, k, top, yw) { r = w / 2; u = ye > ys ? 1 : -1; c = z + r; half = c < top ? r : sqrt(max(0.01, r * r - (c - top) * (c - top)));
    module plan(b) offset(r = 2.5 - b, $fn = 32) offset(delta = -2.5) translate([x0, min(ya, ye)]) square([x1 - x0, abs(ye - ya)]);
    module run(l, k) multmatrix([[1, 0, 0, x], [0, 1, 0, ys], [0, k, 1, 0], [0, 0, 0, 1]]) rotate([90, 0, 0]) translate([0, 0, min(-l, 0)]) linear_extrude(abs(l)) { hull() { translate([0, c]) circle(r = r, $fn = 72); translate([-r, c]) square([w, 99]); }
        polygon([[-half - 0.7, top + 0.01], [half + 0.7, top + 0.01], [half + 60, top + 59.3], [-half - 60, top + 59.3]]); polygon([[-half, top - 0.7], [half, top - 0.7], [half + 0.75, top + 0.05], [-half - 0.75, top + 0.05]]); }
    difference() { union() { translate([0, 0, -0.5]) linear_extrude(top + 0.1) plan(0); for (i = [1 : 4]) translate([0, 0, top - 0.8 + (i - 1) * 0.2 - 0.01]) linear_extrude(0.21) plan([0.05, 0.15, 0.35, 0.65][i - 1]); }
        run((ya - ys) * 1.5, k); translate([0, u * 0.05, 0]) run((ya - ys) * 0.2, k); run(yw - ys, u * bn_slope); if (abs(ye - yw) > 1.5) translate([x, yw, top]) rotate([45, 0, 0]) cube([w + 1, 0.9, 0.9], center = true); } }
// the shape of a thing as a line on the floor, 1 wide and two layers high
module bn_shadow(p) translate([0, 0, -bn_e]) linear_extrude(0.4 + bn_e) difference() { offset(r = 1.4, $fn = 24) polygon(p); offset(r = 0.4, $fn = 24) polygon(p); }
module bn_shadows(L) for (a = L[2]) if (a[0] == "shadow") bn_shadow(a[1]);
module bn_add(a) { k = a[0]; if (k == "shadow") { } else if (k == "cradle") bn_cradle_pad(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10]); else if (k == "tip") bn_tip_pad(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10], a[11]); else if (k == "comb") bn_comb(a[1], a[2], a[3], a[4], a[5], a[6], a[7]); else if (k == "sheath") bn_sheath(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8]); else if (k == "seat") bn_seat(a[1], a[2], a[3], a[4], a[5], a[6]); else if (k == "bar") bn_bar(a[1], a[2], a[3], a[4]);
    else bn_ledge(a[1], a[2], a[3], a[4], a[5], a[6], len(a) > 7 ? a[7] : bn_ledge_t); }

// ---- words and symbols
include <bins_symbols.scad>
function bn_fit(t, x, y) = let (m = textmetrics(t, size = 10, font = bn_font)) min(y, 10 * x / max(m.size.x, 0.1), 7);
// one size for all words of a bin, unless a word is too long for its place
function bn_size_of(q) = let (a = q[6] == 0 ? q[3] : q[4], b = q[6] == 0 ? q[4] : q[3], m = search("|", q[5]), i = len(m) > 0 ? m[0] : -1, w = i < 0 ? q[5] : bn_part(q[5], i + 1, len(q[5]))) w == "" ? 99 : i < 0 ? bn_fit(w, a, b) : bn_fit(w, a - min(b, 8) - 2, b * 0.8);
module bn_word(q, most = 99) translate([q[0], q[1]]) rotate(q[6]) { a = q[6] == 0 ? q[3] : q[4]; b = q[6] == 0 ? q[4] : q[3]; t = q[5]; m = search("|", t); i = len(m) > 0 ? m[0] : -1;      // "spoon|Spoons": a symbol, then words
    if (i < 0) bn_text(t, a, b, most, len(q) > 8 ? q[8] : 0); else { sym = bn_part(t, 0, i); w = bn_part(t, i + 1, len(t)); h = min(b, 8); if (w == "") bn_symbol(sym, min(h, a)); else { s = min(most, bn_fit(w, a - h - 2, b * 0.8)); x = textmetrics(w, size = s, font = bn_font).size.x; translate([-(x + 2) / 2, 0]) bn_symbol(sym, h); translate([(h + 2) / 2, 0]) bn_text(w, a - h - 2, b * 0.8, most); } } }
function bn_part(t, a, b) = a >= b ? "" : str(t[a], bn_part(t, a + 1, b));
module bn_text(t, x, y, most = 99, line = 0) if (t != "") { m = min(most, bn_fit(t, x, y)); if (line > 0) translate([0, -0.5 * m]) text(t, size = m, font = bn_font, halign = "center", valign = "baseline"); else text(t, size = m, font = bn_font, halign = "center", valign = "center"); }

// ---- together
// the solid shape between the floor and the block's top, without any foot. O: outline, r: its corners
// ("low": the block ends lower than what stands in it)
function bn_block(L) = let (A = [for (c = L[1]) if (c[0] == "low") c[1]]) len(A) > 0 ? min(A[0], L[0]) : L[0];
module bn_body(L, O, r, under) { T = L[0]; Tb = bn_block(L); difference() {
        union() { difference() { union() { bn_prism(O, r, -under, Tb - 0.4); hull() { bn_flat(O, r, Tb - 0.42); bn_flat(O, r, Tb - 0.41); bn_flat(bn_in(O, r > 1 ? 0.3 : 0), max(r - 0.3, 0.1), Tb - bn_e); } } for (c = L[1]) if (c[0] != "dip") bn_cut(c, Tb); }
            intersection() { bn_prism(O, r, -0.3, T); for (a = L[2]) bn_add(a); } }
        for (c = L[1]) if (c[0] == "dip") bn_cut(c, T);
        // the edges that a dip leaves are broken as well
        if (len([for (c = L[1]) if (c[0] == "trough" || c[0] == "low" || L[2] != [] && c[0] == "cell") 1]) > 0) for (k = [[0.4, 0.17], [0.2, 0.35]]) intersection() { translate([0, 0, -k[0]]) for (c = L[1]) if (c[0] == "dip") bn_cut(c, T);
            linear_extrude(T + 9) { for (c = L[1]) if (c[0] == "trough" || c[0] == "cell") polygon(bn_rect(bn_in(c[1], -k[1]), c[3] + k[1])); difference() { polygon(bn_rect(bn_in(O, -9), 1)); polygon(bn_rect(bn_in(O, k[1]), max(r - k[1], 0.1))); } } } } }
module bn_words(L, z0, z1) { S = [for (t = L[3]) if (t[5] != "") bn_size_of(t)]; m = len(S) > 0 ? max(3.4, min(S)) : 0; for (t = L[3]) if (t[5] != "") translate([0, 0, t[2] + z0]) linear_extrude(z1 - z0) bn_word(t, m); }
// style: "raised", "engraved", "color" (flush, in a second color), "none". what: "all", "body" (without raised or colored words), "words"
module bn_marked(L, style, what) {
    if (what != "words") difference() { children(); if (style == "engraved" || style == "color" && what == "body") bn_words(L, -bn_ink, 1); }
    if (what != "body" && style == "raised") { bn_words(L, -bn_e, bn_ink); bn_shadows(L); } else if (what == "words" && style == "color") { bn_words(L, -bn_ink, 0); bn_shadows(L); } }
// hollow feet: a pocket in each one, 1.2 of wall round it and 0.8 under it; solid under all walls and combs. z: 0 is the floor
module bn_light(w, d, L) intersection() {
    for (i = [0 : w - 1], k = [0 : d - 1]) translate([i * bn_gu, k * bn_gu, -bn_floor]) let (b = bn_out(1, 1), a = 1.2) { hull() { bn_flat(bn_in(b, 2.95 + a), 1, 0.8); bn_flat(bn_in(b, 2.15 + a), 1.8, 1.6); bn_flat(bn_in(b, 2.15 + a), 1.8, 2.6); }
        hull() { bn_flat(bn_in(b, 2.15 + a), 1.8, 2.59); bn_flat(bn_in(b, a), bn_r - a, 4.75); } hull() { bn_flat(bn_in(b, a), bn_r - a, 4.74); bn_flat(bn_in(b, a), bn_r - a, bn_floor + 0.02); } }
    translate([0, 0, -9]) linear_extrude(9.02) offset(r = 2, $fn = 24) offset(delta = -2) difference() { A = [for (c = L[1]) if (c[0] == "light") c[1]]; if (len(A) > 0) polygon(bn_rect(A[0], 2)); else for (c = L[1]) if (c[0] == "cell" || c[0] == "trough") polygon(bn_rect(bn_in(c[1], 1), 2)); for (a = L[2]) if (a[0] == "ledge") let (e = a[5] - (a[6] - (len(a) > 7 ? a[7] : bn_ledge_t) + 0.3) + 0.4) if (e > 0) polygon(bn_rect([a[1] - 9, min(a[3] - a[4] * 9, a[3] + a[4] * e), a[2] + 9, max(a[3] - a[4] * 9, a[3] + a[4] * e)], 0.1));
        for (a = L[2]) if (a[0] == "bar") translate([a[1] - 2, a[3] - a[4] - 2]) square([a[2] - a[1] + 4, 2 * a[4] + 4]); else if (a[0] == "seat") translate([a[1] - a[3] / 2 - 4, a[2] - 2]) square([a[3] + 8, 17]); else if (a[0] == "sheath") { translate([a[1] - a[6] / 2 - 4, a[2] - 2]) square([a[6] + 8, a[3] - a[2] + 14]); translate([a[1] - a[5] / 2 - 4, a[3]]) square([a[5] + 8, a[4] - a[3] + 4]); }
        for (a = L[2]) if (a[0] == "cradle") translate([a[1] - 0.6, a[3] - a[4] / 2 - 0.6]) square([a[2] - a[1] + 1.2, a[4] + 1.2]); else if (a[0] == "tip") translate([a[1] - 0.6, min(a[3], a[5]) - 0.6]) square([a[2] - a[1] + 1.2, abs(a[5] - a[3]) + 1.2]); else if (a[0] == "comb") polygon([for (q = [[a[1] - 9, -1], [a[2] + 9, -1], [a[2] + 9, 1], [a[1] - 9, 1]]) [q[0], a[3] + a[5] * (q[0] - a[1]) + q[1] * (a[4] / 2 + 0.6)]]); } }

// ---- the drawers' click-in labels on a bin's ledge: same plates, same fit (lib/labels.scad has to be there). The label slides in from behind, before the things or the next bin are in its way.
// One for each compartment at the back of a plain bin; two widths, as on wide and on narrow drawers. All others get raised text.
module bn_spot(q, T) translate([q[0], q[1], T - lbl_d]) let ($lbl_w = q[2]) children();
module bn_spot_cut(kind) { w = lbl_w() + 2 * fit; h = 14.5;
    lbl_dovetail(w, lbl_d + 1, 0, h, 0); intersection() { lbl_dovetail(w, lbl_d + 1, -lbl_lip, 1, 0); lbl_lip_clip(lbl_lip_g); }
    hull() { lbl_dovetail(w, lbl_d + 1, 11, 11 + eps, 0); lbl_dovetail(w + 2, lbl_d + 1, 12.5, 12.5 + eps, 0); }
    linear_extrude(lbl_d + 1) hull() { for (s = [-1, 1]) translate([s * 6, -1.6]) circle(r = 2, $fn = 32); for (s = [-1, 1]) translate([s * 7, -6]) square(2, center = true); translate([-8, -0.5]) square([16, 0.5 + eps]); } }
module bn_spot_add() for (s = [-1, 1]) translate([s * lbl_ridge_x(), 0, -eps]) lbl_ridge(lbl_ridge_len(), label_detent + eps, lbl_detent_y);

// u: height in units of 7 mm, 0: as low as the things allow. lip: another bin can stand on it
function bn_bin_plan(kind, P, w, d, u) = let (h = u > 0 ? u * 7 - bn_floor : bn_kind_h(kind)) bn_plan(kind, P, bn_room(w, d), h);
// style "click": the ledge has a holder for the drawers' labels. what: "all", "body" (without raised or colored words), "words", "labels" (the plates, flat for printing)
module bn_bin(kind, P0, w, d, u = 0, lip = false, style = "raised", what = "all", front = "") {
    P = bn_answers(kind, P0, style, lip); L0 = bn_bin_plan(kind, P, w, d, u); T = L0[0]; O = bn_out(w, d); H = T + bn_floor; full = lip ? 7 * ceil((H - 0.01) / 7) : H; S = bn_clicks(kind, style, lip) && T >= 9 ? [for (q = bn_spots(kind, L0, w, d)) if (q[2] > 0) q] : [];
    L = len(S) == 0 ? L0 : [L0[0], L0[1], [for (a = L0[2]) a[0] == "ledge" ? concat([for (i = [0 : 6]) a[i]], [3.2]) : a], [for (t = L0[3]) if (kind == "plain" && !(t[1] > d * bn_gu - 20 && bn_label_w(t[3] + 3) > 0)) t]];
    look = style == "click" ? "raised" : style;
    light = bn_get(kind, P, "light") > 0 && bn_has(bn_can_light, kind);
    module shape() { if (what == "words") translate([0, 0, bn_floor]) bn_marked(L, look, what); else difference() { union() { bn_feet(w, d, kind == "tools" ? 0.01 : 0); translate([0, 0, bn_floor]) bn_marked(L, look, what) bn_body(L, O, bn_r, bn_floor - 4.75 + bn_e); } if (light) translate([0, 0, bn_floor]) bn_light(w, d, L); }
        if (lip && what != "words") { difference() { bn_prism(O, bn_r, H - 0.5, full); bn_prism(bn_in(O, bn_wall), bn_r - bn_wall, H - 1, full + 1); } bn_lip_ring(w, d, full, bn_wall); } }
    module held() if (len(S) == 0 || what == "words") shape(); else { difference() { shape(); for (q = S) bn_spot(q, H) bn_spot_cut(kind); } for (q = S) bn_spot(q, H) bn_spot_add(); }
    module sign(a, b) translate([w * bn_gu / 2, bn_half, (4.75 + H) / 2]) rotate([90, 0, 0]) translate([0, 0, a]) linear_extrude(b - a) bn_word([0, 0, 0, w * bn_gu - 9, min(9, H - 4.75 - 3), front, 0]);
    if (what == "labels") for (i = [0 : 1 : len(S) - 1]) translate([0, 18 * i, 0]) let ($lbl_w = S[i][2]) label_insert(S[i][3]);
    else if (what == "labels_plate" || what == "labels_text") for (i = [0 : 1 : len(S) - 1]) translate([0, 18 * i, 0]) let ($lbl_w = S[i][2]) if (what == "labels_text") label_text_body(S[i][3]); else label_plate(S[i][3]);
    else if (what == "seated" || what == "seated_text") for (q = S) bn_spot(q, H) if (what == "seated_text") label_text_body(q[3]); else label_plate(q[3]);
    else if (front == "") held(); else { if (what != "words") difference() { held(); sign(-bn_ink, 1); } else held(); if (what == "words" && look == "color") sign(-bn_ink, 0); }
}
// fixed: grown into a drawer's bottom, floor at z = 0. room: see bn_room(); out: [left, front, right, back], how far the outside is from the edge of the squares where the drawer's side is
module bn_fixed(kind, P, w, d, h, room, out, style = "raised", what = "all") { L = bn_plan(kind, P, bn_room(w, d, room), h); o = [for (i = [0 : 3]) room[i] > 0 ? out[i] : -bn_wall / 2];
    bn_marked(L, style, what) bn_body(L, [o[0], o[1], w * bn_gu - o[2], d * bn_gu - o[3]], 0.1, 0.3); }
// the things themselves, for pictures and tests
module bn_things(L) for (q = L[4]) if (q[0] == "box") bn_lean(q[2], q[4]) bn_prism(q[1], min(1, (q[1][2] - q[1][0]) / 4), q[2], q[2] + q[3]); else if (q[0] == "cyl") translate([q[1], q[2], q[3]]) linear_extrude(q[5]) bn_hole_2d(q[4], q[6]);
    else if (q[0] == "ycyl") translate([q[1], q[3], q[4]]) rotate([90, 0, 0]) cylinder(d = q[5], h = q[3] - q[2], $fn = 48); else if (q[0] == "tilt") translate([q[1], q[2], q[4]]) rotate([0, q[7], 0]) translate([-q[5] / 2, 0, q[8]]) cube([q[5], q[3] - q[2], q[6]]);
    else if (q[0] == "poly") translate([0, 0, q[2]]) linear_extrude(q[3]) polygon(q[1]); else if (q[0] == "rod") hull() for (e = [[q[2], q[3]], [q[4], q[5]]]) translate([q[1], e[0], e[1]]) rotate([90, 0, 0]) cylinder(d = q[6], h = 0.01, $fn = 48);
    else translate([q[1], q[3], q[4]]) rotate([0, 90, 0]) cylinder(d = q[5], h = q[2] - q[1], $fn = 64);
