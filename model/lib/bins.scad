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
bn_ink = 0.4;                           // height of raised text, depth of colored text
bn_ink_deep = 1;                        // depth of engraved text: in one color and flat light it shows almost four times as clearly as raised text of 0.4 (computed)
bn_ink_floor = 0.6;                     // ... on a floor: between the feet it is only 1 thick, and a deeper letter would go through (its inner parts, as in an "a", would then begin in the air)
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

module bn_foot() { b = bn_out(1, 1);
    hull() { bn_flat(bn_in(b, 2.95), 0.8, 0); bn_flat(bn_in(b, 2.15), 1.6, 0.8); }
    bn_prism(bn_in(b, 2.15), 1.6, 0.8 - bn_e, 2.6 + bn_e);
    hull() { bn_flat(bn_in(b, 2.15), 1.6, 2.6); bn_flat(bn_in(b, bn_e), bn_r - bn_e, 4.75 - bn_e); } }      // (0.01 inside the body that stands on it: with the same outline at the same height some files were not closed)
module bn_feet(w, d) for (i = [0 : w - 1], k = [0 : d - 1]) translate([i * bn_gu, k * bn_gu, 0]) bn_foot();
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
// ... for things that stand
module bn_cup(q, T) translate([q[1], q[2], 0]) { m = q[6]; translate([0, 0, q[4]]) linear_extrude(T - q[4] + 1) bn_hole_2d(q[3], q[5]);
    hull() { translate([0, 0, T - m]) linear_extrude(bn_e) bn_hole_2d(q[3], q[5]); translate([0, 0, T]) linear_extrude(bn_e) bn_hole_2d(q[3], q[5], m); translate([0, 0, T + 1]) linear_extrude(bn_e) bn_hole_2d(q[3], q[5], m); } }
module bn_peg(w, T) { module sq(o, z) translate([0, 0, z]) linear_extrude(bn_e) offset(r = 0.9, $fn = 16) square(w - 1.8 - o, center = true); hull() { sq(0, -bn_e); sq(0.3, T - 1.5); sq(2.2, T - bn_e); } }
module bn_pegs(b, walls, L, T) { o = bn_in(b, walls > 0 ? 0 : -60); n = bn_wall;
    difference() { union() { bn_prism(o, walls > 0 ? 2.5 : 1, 0, T + 1); if (walls > 0) bn_mouth(T) polygon(bn_rect(b, 2.5)); else for (i = [0, 1]) difference() { bn_prism(o, 1, -0.4 + 0.2 * i, 0.1); bn_prism(bn_in(b, 0.3 - 0.15 * i - n), bn_r, -1, 1); } } for (p = L) translate([p[0], p[1], 0]) bn_peg(p[2], T); }
    for (p = L) translate([p[0], p[1], -0.4]) linear_extrude(1) difference() { circle(d = p[3] + 0.2, $fn = bn_fn()); circle(d = p[3] - 1.4, $fn = bn_fn()); } }
// round pegs as thick as a nut is wide, thinner above it. For the smallest, a cup: narrow below for the working end, wide above for the drive end
module bn_nut(q, T) { translate([0, 0, -0.5]) cylinder(d = q[2], h = q[3] + 0.1, $fn = 48); translate([0, 0, q[3] - 0.41]) cylinder(d1 = q[2], d2 = q[2] - 0.8, h = 0.41, $fn = 48);
    if (q[5] == 0) { r = min(2, q[4] / 2 - 1.2); translate([0, 0, 0]) hull() { cylinder(d = q[4], h = T - r, $fn = 48); for (a = [15 : 15 : 75]) cylinder(d = q[4] - 2 * r * (1 - cos(a)), h = T - r + r * sin(a), $fn = 48); } }
    else difference() { a = q[5] + 0.5; b = max(q[6], 0) + bn_cup_play; o = b + 2 * bn_cup_wall; z = 3; m = (b - a) / 2;
        union() { translate([0, 0, -0.5]) cylinder(d = o, h = T - 0.1, $fn = bn_fn() * 2); translate([0, 0, T - 0.61]) cylinder(d1 = o, d2 = o - 1, h = 0.61 - bn_e, $fn = bn_fn() * 2); }
        translate([0, 0, 0]) cylinder(d = a, h = T, $fn = 48); translate([0, 0, z]) cylinder(d1 = a, d2 = b, h = m, $fn = 48); translate([0, 0, z + m - bn_e]) cylinder(d = b, h = T, $fn = 64); translate([0, 0, T - 0.6]) cylinder(d1 = b, d2 = b + 1.4, h = 0.7, $fn = 64); }
    if (q[5] > 0) { translate([0, 0, -0.5]) cylinder(d = q[2], h = q[3] + 0.1, $fn = 48); translate([0, 0, q[3] - 0.41]) cylinder(d1 = q[2], d2 = q[2] - 0.8, h = 0.41, $fn = 48); } }
module bn_nuts(b, walls, L, T) { o = bn_in(b, walls > 0 ? 0 : -60); n = bn_wall;
    difference() { union() { bn_prism(o, walls > 0 ? 2.5 : 1, 0, T + 1); if (walls > 0) bn_mouth(T) polygon(bn_rect(b, 2.5)); else for (i = [0, 1]) difference() { bn_prism(o, 1, -0.4 + 0.2 * i, 0.1); bn_prism(bn_in(b, 0.3 - 0.15 * i - n), bn_r, -1, 1); } } for (p = L) translate([p[0], p[1], 0]) bn_nut(p, T); }
    for (p = L) translate([p[0], p[1], 0]) bn_nut_core(p, T); }
// a slicer puts walls round every hole: with these, shut above, a thin peg is nearly all walls at any setting, down into the floor: two walls from outside meet two walls from inside
module bn_nut_core(q, T) if (q[5] == 0 && q[2] < 14.5) { m = q[4] > 8 ? 0.5 : max(0.5, q[4] - 3.48); translate([0, 0, -2.6]) cylinder(d = m, h = T + 1.4 - m / 2, $fn = 24); translate([0, 0, T - 1.2 - m / 2 - bn_e]) cylinder(d1 = m, d2 = 0.4, h = m / 2, $fn = 24);
    r = q[2] / 2 - 1.7; if (r > 1.2) for (a = [0 : 360 / ceil(3.6 * r) : 359]) rotate(a) translate([r, 0, -2.6]) cylinder(d = 0.5, h = 2.6 + q[3] - 0.8, $fn = 8); }
module bn_lap(c, l, r, z, a, m, T) { module lvl(h, o, s = 0) translate([0, h * tan(a), 0]) bn_flat([c[0] - l * o - s, c[1] - s, c[2] + r * o + s, c[3] + s], min(1.2, (c[3] - c[1]) / 3) + s, h); hull() { lvl(0, 0); lvl(z, 1); } hull() { lvl(z, 1); lvl(T - m, 1); } hull() { lvl(T - m, 1); lvl(T, 1, m); lvl(T + 1, 1, m); } }
// ... with a floor at a right angle to the lean, up to the front
module bn_lap_seat(c, l, r, z, a, m, T) difference() { bn_lap(c, l, r, z, a, m, T); translate([c[0] - l - 1, 0, 0]) rotate([90, 0, 90]) linear_extrude(c[2] - c[0] + l + r + 2) polygon([[c[3], 0], [c[1] - 3, (c[3] - c[1] + 3) * tan(a)], [c[1] - 3, -1], [c[3], -1]]); }
module bn_prof(x0, x1, p) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) polygon(p);
// soft waves: 45 degrees or steeper nowhere matters, everything is open to the top; crests at least 2 wide and round
module bn_cradle(q, T) { b = q[1]; difference() { bn_cell(b, 0, 3, 2, 0, T); for (w = q[2], e = [[0, 0.5], [0.25, 0.25], [0.5, 0]]) translate([0, w[0] + w[1] / 2 - e[0], 0]) rotate([90, 0, 0]) linear_extrude(w[1] - 2 * e[0]) offset(r = 1, $fn = bn_fn()) offset(delta = -1 - e[1]) difference() {
    translate([b[0] - 6, -2]) square([b[2] - b[0] + 12, T + 2]); for (x = q[3]) translate([x, q[5]]) if (q[6] > 0) { l = min(3, q[4] / 4); polygon([[-q[4] / 2, 0], [q[4] / 2, 0], [q[4] / 2, T - q[5] - l], [q[4] / 2 + l, T - q[5] + 0.1], [-q[4] / 2 - l, T - q[5] + 0.1], [-q[4] / 2, T - q[5] - l]]); } else { r = q[4] / 2; translate([0, r]) circle(r = r, $fn = 2 * bn_fn()); let (x = r * sin(50), z = r * (1 - cos(50)), h = T + 1 - q[5] - z) if (h > 0) polygon([[-x, z], [x, z], [x + h / tan(50), z + h], [-x - h / tan(50), z + h]]); } } } }
// everything lower by `low`, but for bars that run to the back, with soft edges and a round front. walls 1: another bin stands on this one, its walls stay
module bn_bars(b, y, X, low, walls, T, O, r0) { o = walls > 0 ? bn_in(O, bn_wall) : bn_in(b, -9); z = T - low; if (walls == 0) for (i = [0, 1]) difference() { bn_prism(o, 1, z - 0.4 + 0.2 * i, z + 0.1); bn_prism(bn_in(O, 0.15 + 0.15 * i), max(0.1, r0 - 0.15 - 0.15 * i), z - 1, z + 1); for (x = X) bn_prism([x[0], y, x[1], b[3] + 30], 1, z - 1, z + 1); }
    difference() { bn_prism(o, walls > 0 ? r0 - bn_wall : 1, z, T + 1);
    for (x = X) let (c = [x[0], y, x[1], b[3] + 30], r = min(6, (x[1] - x[0]) / 2 - 0.1)) { bn_prism(c, r, z - 1, T - 1.2); hull() for (i = [0 : 4]) let (a = 90 * i / 4) bn_flat(bn_in(c, 1.2 * (1 - cos(a))), r - 1.2 * (1 - cos(a)), T - 1.2 + 1.2 * sin(a) - bn_e); bn_prism(bn_in(c, 1.2), r - 1.2, T - 0.1, T + 2); } } }
// a compartment with four sloping sides. How far in side v is at the height t over the floor: a straight slope, or a curve from v[2] degrees to 82 at the most (or to the top, if that comes first)
function bn_side_end(v) = min(82, max(v[2] + 2, 2 * atan(v[1] / max(v[0], 0.1)) - v[2]));
// a fourth number: the steepest angle. Then the arc goes over into a straight slope of that angle, up to the height v[1]: a thing is pushed up all the way, never dragged up a wall
function bn_side_r(v) = (v[0] - v[1] / tan(v[3])) / (sin(v[3]) - sin(v[2]) - (cos(v[2]) - cos(v[3])) / tan(v[3]));
function bn_side_high(v) = len(v) > 3 ? v[1] : v[0] * tan(v[1] == 0 ? v[2] : (v[2] + bn_side_end(v)) / 2);
function bn_side_in(v, t) = t >= bn_side_high(v) ? 0 : len(v) > 3 ? (let (r = bn_side_r(v), c = cos(v[2]) - t / r) c <= cos(v[3]) ? (v[1] - t) / tan(v[3]) : v[0] - r * (sqrt(1 - c * c) - sin(v[2]))) : v[1] == 0 ? v[0] - t / tan(v[2]) : let (b = bn_side_end(v), r = v[0] / (sin(b) - sin(v[2])), c = cos(v[2]) - t / r) r * (sin(b) - sqrt(max(0, 1 - c * c)));
module bn_tub(c, z, rc, S, swell, T) { n = is_undef($bn_quick) ? 9 : 4; Z = concat([0], [for (v = S, i = [1 : v[1] == 0 ? 1 : n]) let (h = bn_side_high(v)) len(v) > 3 ? bn_side_r(v) * (cos(v[2]) - cos(v[2] + (v[3] - v[2]) * i / n)) : h * (v[1] == 0 ? 1 : i / n) * (v[1] == 0 ? 1 : i / n)]);
    hull() { for (t = Z) if (z + t < T - 0.02) let (a = [for (v = S) bn_side_in(v, t)]) bn_flat([c[0] + a[0], c[1] + a[1], c[2] - a[2], c[3] - a[3]], rc + swell * min(a), z + t);
        let (a = [for (v = S) bn_side_in(v, T - z)]) bn_flat([c[0] + a[0], c[1] + a[1], c[2] - a[2], c[3] - a[3]], rc, T); }
    bn_mouth(T) polygon(bn_rect(c, rc)); }
// a bowl. Its floor is the middle rectangle, c less the four reaches g; from there every side is an arc and then straight up to the rim, on lines that spread out from the floor's edge. Corners of the rim: soft (a power of 3).
// Waves: ridges from the back to the front, over the floor and up the front slope; they fade out before the rim and beside the other sides. One solid, made of points: rows t from the floor's edge (0) to the rim (1)
function bn_bowl_z(d, g, H, r0) = let (r = min(r0, 0.65 * g, 0.65 * H), a = atan2(H - r, g) + asin(min(1, r / norm([g, H - r]))), s = r * sin(a)) d < s ? r - sqrt(max(0, r * r - d * d)) : r * (1 - cos(a)) + (d - s) * tan(a);
module bn_shell(c, z, g, r, wave, gap, T) { H = T - z; quick = !is_undef($bn_quick); x0 = c[0] + g[0]; x1 = c[2] - g[2]; y0 = c[1] + g[1]; y1 = c[3] - g[3]; xm = (c[0] + c[2]) / 2;
    na = quick ? 4 : 10; w = x1 - x0; nr = floor((w / 2 + bn_wave_wide / 2) / gap); nj = quick ? 1 : 4; R = concat([0.02], [for (i = [1 : (quick ? 5 : 12)]) 0.02 + 0.98 * pow(i / (quick ? 5 : 12), 1.15)]);
    X = wave > 0 ? concat([x0], [for (i = [-nr : nr], j = [-nj : nj]) let (x = xm + i * gap + j * bn_wave_wide / 2 / nj) if (x > x0 + 0.05 && x < x1 - 0.05) x], [x1]) : [x0, xm, x1]; nx = len(X) - 1;
    // the way round: [point of the floor's edge, reach to the side, reach to front or back]; front from left to right, corner, back from right to left, corner
    function pw(v) = v <= 0.0001 ? 0 : pow(v, 2 / 3);
    E = concat([for (x = X) [x, y0, 0, -g[1]]], [for (i = [1 : na]) let (a = 90 * i / na) [x1, y0, g[2] * pw(sin(a)), -g[1] * pw(cos(a))]],
        [for (i = [0 : na - 1]) let (a = 90 * i / na) [x1, y1, g[2] * pw(cos(a)), g[3] * pw(sin(a))]], [for (i = [nx : -1 : 0]) [X[i], y1, 0, g[3]]],
        [for (i = [1 : na]) let (a = 90 * i / na) [x0, y1, -g[0] * pw(sin(a)), g[3] * pw(cos(a))]], [for (i = [0 : na - 1]) let (a = 90 * i / na) [x0, y0, -g[0] * pw(cos(a)), -g[1] * pw(sin(a))]]);
    k = len(E); m = len(R);
    function up(x, front, t) = wave <= 0 ? 0 : let (e = min(1, max(0, min(x - x0, x1 - x) + 0.5) / 2.5), f = front ? min(1, (1 - t) / 0.15) : max(0, 1 - t / 0.35)) wave * e * f * (1 + cos(360 * min(0.5, abs((x - xm) / gap - round((x - xm) / gap)) * gap / bn_wave_wide))) / 2;
    pts = concat([for (t = R, e = E) let (l = norm([e[2], e[3]])) [e[0] + t * e[2], e[1] + t * e[3], t > 0.999 ? T : min(T - 0.01 * (1 - t), z + bn_bowl_z(t * l, l, H, r) + (abs(e[2]) < 0.01 ? up(e[0], e[3] < 0, t) : 0))]], [for (e = E) [e[0] + e[2], e[1] + e[3], T + 1]]);
    b0 = nx + na + na + 1;      // where the back begins (its right end)
    polyhedron(pts, concat([for (j = [0 : m - 1], i = [0 : k - 1]) let (p = j * k + i, q = j * k + (i + 1) % k) each [[p, p + k, q], [q, p + k, q + k]]],
        [for (i = [0 : nx - 1]) let (a = i, b = i + 1, d = b0 + nx - i, e = b0 + nx - i - 1) each [[a, b, d], [b, e, d]]],
        [[for (i = [nx : b0]) i], [for (i = [b0 + nx : k]) i % k]], [[for (i = [k - 1 : -1 : 0]) m * k + i]]));
    bn_mouth(T) polygon([for (e = E) [e[0] + e[2], e[1] + e[3]]]); }
// a lower rim at a corner: a soft dip across it, its edges broken. o: the bin's outline there is bn_wall outside the compartment, round by bn_r
module bn_spout(x, y, a, half, deep, T) { n = is_undef($bn_quick) ? 40 : 8; u = [cos(a) > 0 ? 1 : -1, sin(a) > 0 ? 1 : -1];
    module dip(o) translate([x, y, 0]) rotate([90, 0, a + 90]) translate([0, 0, -half - 5]) linear_extrude(2 * half + 10) polygon(concat([[-half, T + 9]], [for (i = [0 : n]) let (t = 2 * i / n - 1) [t * half, T + 0.02 - (o + deep) * (1 + cos(180 * t)) / 2]], [[half, T + 9]]));
    module corner(o, r) let (g = 30) polygon(bn_rect([min(x + u[0] * o, x - u[0] * g), min(y + u[1] * o, y - u[1] * g), max(x + u[0] * o, x - u[0] * g), max(y + u[1] * o, y - u[1] * g)], r));
    dip(0); difference() { dip(bn_soft); translate([0, 0, T - 9]) linear_extrude(12) difference() { corner(bn_wall - bn_soft, bn_r - bn_soft); corner(bn_soft, 8 + bn_soft); } } }
// everything over the floor goes, up to the outline and beyond; the floor's own edge is broken
module bn_clear(b, r, T) { bn_flat(bn_in(b, -1), r, 0, T + 1); difference() { bn_flat(bn_in(b, -1), r, -bn_soft, bn_soft + bn_e); hull() { bn_flat(b, r, -bn_soft - bn_e); bn_flat(bn_in(b, bn_soft), r - bn_soft, bn_e); } } }
// the marks beside a lying screw, one every 5 mm
module bn_lie_marks(x, y, top, d, L, z0, z1) let (w = d + 0.4) for (i = [1 : 1 : floor(L / 5 + 0.01)]) translate([x - w / 2 - 0.7 - (i % 2 == 0 ? 2.2 : 1.3), y + 5 * i - 0.3, top + z0]) cube([i % 2 == 0 ? 2.2 : 1.3, 0.6, z1 - z0]);
// a lying screw: a groove with upright sides, a bit deeper than half the shaft (it cannot climb out when the drawer is shut), the hole for its head, and a mark every 5 mm from under the head, every second one longer
module bn_lie_cut(x, y, top, d, L, head, hh, room) { w = d + 0.4; g = d / 2 + 0.3; hw = head + 0.4; hd = 0.3 + head / 2 + room; x1 = x + w / 2 + 0.7;
    module bed(w, l, y0, z) translate([0, y0, 0]) { translate([-w / 2, 0, -z]) cube([w, l, z]); hull() { translate([-w / 2, 0, -0.3]) cube([w, l, 0.1]); translate([-w / 2 - 0.4, -0.4, 0.1]) cube([w + 0.8, l + 0.8, 9]); } }
    translate([x, y, top]) { bed(w, L + 0.7, -0.1, g); bed(hw, hh + 0.6, -hh - 0.6, hd); }
    bn_lie_marks(x, y, top, d, L, -0.4, 0.6); }
// a finger hold under the front of a ledge: its roof at 45 degrees; under it the back of the bowl goes on, so that nothing stays there
module bn_grip(x, y, Z, half) for (p = [[[y - 0.9, Z - 0.5], [y - 0.9, Z - 1.2], [y + 1.8, Z - 3.9], [y - 4.8, Z - 9.3], [y - 7, Z - 9.3], [y - 7, Z - 0.5]], [[y - 7, Z + 1], [y + 0.6, Z + 1], [y - 0.9, Z - 0.5], [y - 7, Z - 0.5]]])
    hull() for (e = [0, 1.2]) translate([x - half - e, 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * (half + e)) offset(delta = -0.4 * e) polygon(p);
// the ledges of a bowl are lower than its rim: everything free over them, l from the back wall and e from the right wall; the rim comes down to them at 45 degrees
module bn_low(c, r, e, l, z, T) { module free(i) { translate([c[0] - i, 0, 0]) rotate([90, 0, 90]) linear_extrude(c[2] - c[0] + 2 * i) polygon([[c[3] - l + 1, z - 1], [c[3] + i, z - 1], [c[3] + i, T + 1], [c[3] - l - T - 1 + z, T + 1]]);
        if (e > 0) translate([0, c[3] + i, 0]) rotate([90, 0, 0]) linear_extrude(c[3] - c[1] + 2 * i) polygon([[c[2] - e + 1, z - 1], [c[2] + i, z - 1], [c[2] + i, T + 1], [c[2] - e - T - 1 + z, T + 1]]); }
    intersection() { bn_flat(c, r, z, T + 1); free(0); } intersection() { bn_mouth(T) polygon(bn_rect(c, r)); free(1); } }
// ridges from the back to the front, over the floor and up the curve: a part of the cut is lifted. In steps of a layer
module bn_ribbed(q, T) { c = q[1]; S = q[4]; top = 1.2; gap = 4; x0 = c[0] + S[0][0] + 0.4; x1 = c[2] - S[2][0] - 0.4; m = floor((x1 - x0 - 2) / gap); a = (x0 + x1 - m * gap) / 2; b = [c[0] - 9, c[1] - 0.05, c[2] + 9, c[3] + 0.05];
    // the ridges are left out of one single cut. Their own form is 0.05 longer at each end, so they run out in the curve and no two faces lie on each other
    difference() { bn_tub(c, q[2], q[3], S, q[5], T); for (l = [0 : 5]) let (v = max(0.02, acos(2 * l * 0.2 / top - 1) / 180)) difference() {
        for (i = [0 : m]) translate([a + i * gap - v, c[1] - 1, q[2] - 1]) cube([2 * v, c[3] - c[1] + 2, T - q[2]]); bn_tub(b, q[2] + (l + 1) * 0.2, q[3], S, q[5], T); } } }
// an opening in a low wall, down to the floor, its sides at 45 degrees
module bn_drain(x, y0, y1, w) translate([x, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon([[-w, 0], [w, 0], [w + 30, 30], [-w - 30, 30]]);
// ---- a place for a hex key: a lane for the long arm, a slope for the short one, room for the round bend; all open straight up. x, y, z: the key's lowest line under its bend
function bn_key_r(s) = max(1.5, s);     // inside radius of a bend, ISO 2936
module bn_swept() hull() { children(); translate([0, 0, 70]) children(); }
// where the short arm goes, seen from above: wider to the front for keys bent to 95 degrees; every bend from a sharp corner to 1.3 x the size has room
module bn_key_plan(q, w) { r = q[4] / 2; e = r + 0.5; S = q[7] - r; x = cos(q[8]); R = 1.3 * bn_key_r(q[5]) + r; m = is_undef($bn_quick) ? 6 : 3; function c(i) = let (f = 90 * i / m) [x * R * (1 - sin(f)), R * (1 - cos(f))];
    translate([q[1], q[2]]) scale([q[9], 1]) intersection() { translate([0.05 - w / 2, -50]) square([99, 150]); union() { polygon([[-w, -e], [x * 0.2 * S, -e], [x * S + 3, -e - 0.065 * S], [x * S + 3, e], [-w, e]]);
        for (i = [0 : m - 1]) hull() for (p = [[0, 0], c(i), c(i + 1)]) translate(p) circle(r = e, $fn = 32); } } }
module bn_key(q, T) { r = q[4] / 2; f = is_undef(q[10]) ? bn_soft : q[10]; w = q[4] + 0.7; za = q[3] + w / 2; v = q[9]; z0 = q[3] - 0.07; far = cos(q[8]) * q[7] + 9; c = T - f >= za ? w / 2 : sqrt(max(0, w * w / 4 - (za - T + f) * (za - T + f))); in = f > bn_soft + 0.05 ? c - 0.13 : w / 2 + bn_soft - 0.05;
    function slope(x) = q[3] + r - (r + 0.5) / cos(q[8]) + x * tan(q[8]);       // the arm lies on this, 0.5 of play
    // (its front end 0.04 behind the arm's place, so that no two faces fall together)
    module lane() bn_swept() translate([q[1], q[2] - r + q[6] + 0.8, za]) rotate([90, 0, 0]) cylinder(d = w, h = q[6] + 1.26, $fn = 32);
    module over() let (x0 = (z0 - slope(0)) / tan(q[8])) translate([q[1], q[2] + 99, 0]) rotate([90, 0, 0]) linear_extrude(198) polygon([for (p = [[-99, z0], [x0, z0], [far, slope(far)], [far, 90], [-99, 90]]) [v * p[0], p[1]]]);
    lane(); if (f <= bn_soft + 0.05) bn_mouth(T) projection(cut = true) translate([0, 0, 0.3 - T]) lane();
    // the whole lane is a funnel, f to each side at 45 degrees; its two ends stay upright, they hold the key when the drawer is slammed
    else { translate([q[1], q[2] - r + q[6] + 0.8, 0]) rotate([90, 0, 0]) linear_extrude(q[6] + 1.26) polygon([[-c + 0.07, T - f - 0.07], [c - 0.07, T - f - 0.07], [c + f + 1, T + 1], [-c - f - 1, T + 1]]);
        hull() for (e = [0, 1.3]) let (x = c + f - 0.33 + e, y = q[2] - r - 0.46 - e) translate([q[1] - x, y, T - 0.3 + e]) cube([2 * x, q[6] + 1.26 + 2 * e, bn_e]); }
    // the arm, and its wide mouth: 1 at 45 degrees. The rib to the next lane stays whole
    n = is_undef($bn_quick) ? 5 : 2; d = 1 / n;
    intersection() { over(); union() { translate([0, 0, -1]) linear_extrude(80) bn_key_plan(q, w);
        for (i = [1 : n]) translate([0, 0, T - d * i - 0.05]) linear_extrude(70 + i) intersection() { offset(r = 1.1 - d * i, $fn = 24) bn_key_plan(q, w); translate([q[1] - (v > 0 ? in : 99), q[2] - 50]) square([99 + in, 150]); } } } }
// the key itself
module bn_lkey(q) { r = q[4] / 2; R = bn_key_r(q[5]) + r; translate([q[1], q[2], q[3]]) rotate([0, q[9] > 0 ? -q[8] : q[8] - 180, 0]) { translate([0, q[6] - r, 0]) rotate([90, 0, 0]) cylinder(d = q[4], h = q[6] - r - R, $fn = 32); translate([R, 0, 0]) rotate([0, 90, 0]) cylinder(d = q[4], h = q[7] - r - R, $fn = 32);
    translate([R, R, 0]) rotate(180) rotate_extrude(angle = 90, $fn = 48) translate([R, 0]) circle(d = q[4], $fn = 32); } }
// a compartment whose floor runs up in a curve of radius rk at the back
module bn_trough(c, z, rc, rb, rk, T) { f = max(rb, min(rk, T - z)); n = 2 * bn_steps(f) - 2; function s(r, h) = h >= r ? 0 : r - sqrt(max(0, r * r - (r - h) * (r - h)));
    hull() { for (h = [for (i = [0 : n]) f * (1 - cos(90 * i / n))]) let (a = s(rb, h)) bn_flat([c[0] + a, c[1] + a, c[2] - a, c[3] - s(f, h)], max(rc - a, 0.6), z + h); bn_flat(c, rc, T); }
    bn_mouth(T) polygon(bn_rect(c, rc)); }
// a lane with a roof, along y, w wide, sides h high, its roof rises 2 for 3 to the middle: prints without supports. Before it a funnel without a roof, m wide and l deep: points find in
module bn_tunnel(x, y0, y1, w, z, h, m, l, T) { top = h + (w / 2 - 0.3) * 2 / 3; module at(y, g) let (b = w / 2 + g, s = top - (b - 0.3) * 2 / 3) translate([x, y, z]) rotate([90, 0, 0]) linear_extrude(0.02) polygon([[-b, 0], [b, 0], [b, s], [0.3, top], [-0.3, top], [-b, s]]);
    module funnel() translate([x, 0]) polygon([[-m / 2, y0 - l], [m / 2, y0 - l], [m / 2, y0 - l + 3], [w / 2 + 2, y0 + 0.5], [-w / 2 - 2, y0 + 0.5], [-m / 2, y0 - l + 3]]);
    translate([0, 0, z]) linear_extrude(T + 1 - z) funnel(); bn_mouth(T) funnel();
    hull() { at(y0 + 4, 0); at(y1, 0); } hull() { at(y0, 2); at(y0 + 4, 0); } }
// walls that end at z: all above it goes, both edges broken
module bn_trim(c, z, O, r) { difference() { translate([O[0] - 1, O[1] - 1, z - 0.4]) cube([O[2] - O[0] + 2, O[3] - O[1] + 2, 199]); bn_prism(bn_in(O, 0.15), max(0.1, r - 0.15), z - 1, z - 0.2); bn_prism(bn_in(O, 0.3), max(0.1, r - 0.3), z - 1, z); } bn_mouth(z) polygon(bn_rect(c, 3)); }
// half a dish: here the fingertip goes down
bn_press_h = 2.6;
module bn_press_2d(q, i = 0) translate([q[1], q[2] + 1]) scale([1, min(1, 14 / q[4])]) circle(d = q[4] - 2 * i, $fn = 48);
module bn_press(q) { hull() { for (v = [[2, -bn_press_h], [1, 0.4 - bn_press_h], [0.6, -0.6], [0, 0], [0, 3]]) translate([0, 0, q[3] + v[1]]) linear_extrude(0.01) bn_press_2d(q, v[0]); }
    translate([q[1], q[2], q[3] - bn_press_h]) rotate([90, 0, 90]) linear_extrude(q[4] - 1, center = true) polygon([[0.2, -0.6], [0.2, 0.3], [-0.4, 0.3], [-0.4, 0]]); }
module bn_cut(q, T, O = [0, 0, 1, 1], r0 = 0) { k = q[0]; if (k == "trim") bn_trim(q[1], q[2], O, r0); else if (k == "press") bn_press(q); else if (k == "quarter") translate([0, q[1], 0]) rotate(-90) bn_cut(q[2], T); else if (k == "lap") bn_lap(q[1], q[2], q[3], q[4], q[5], q[6], T); else if (k == "seat") bn_lap_seat(q[1], q[2], q[3], q[4], q[5], q[6], T); else if (k == "prof") bn_prof(q[1], q[2], q[3]); else if (k == "bars") bn_bars(q[1], q[2], q[3], q[4], q[5], T, O, r0); else if (k == "key") bn_key(q, T); else if (k == "ridge") translate([q[1], q[2], q[5]]) cube([q[3] - q[1], q[4] - q[2], 9]); else if (k == "under") {} else if (k == "trough") bn_trough(q[1], q[2], q[3], q[4], q[5], T); else if (k == "tunnel") bn_tunnel(q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8], T); else if (k == "nuts") bn_nuts(q[1], q[2], q[3], T); else if (k == "pegs") bn_pegs(q[1], q[2], q[3], T); else if (k == "cup") bn_cup(q, T); else if (k == "cradle") bn_cradle(q, T); else if (k == "hold") { bn_hold(q[1], q[2], q[3], q[4], q[5]); let (s = bn_hold_step(q[5], q[4])) { translate([q[8], q[10] - 3, q[5] - s]) cube([q[9] - q[8], q[2] - q[10] + 3, s + 9]); if (len(q) > 11) translate([q[9], q[12], q[11]]) rotate([90, 0, 0]) linear_extrude(q[12] - q[10] + 0.01) polygon([[-0.1, -0.5], [0.5, 0.1], [-0.1, 0.1]]); } } else if (k == "open") bn_open(q[1], q[2], q[3], q[4], q[5], T); else if (k == "lie") bn_lie_cut(q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8]); else if (k == "stand") bn_hole(["hole", q[1], q[2], q[3] + 0.4, q[4], 0], q[5]); if (k == "low") bn_low(q[1], q[2], q[3], q[4], q[5], T); else if (k == "grip") bn_grip(q[1], q[2], q[3], q[4]); else if (k == "shell") bn_shell(q[1], q[2], q[3], q[4], q[5], q[6], T); else if (k == "tub" && len(q) > 6 && q[6] > 0) bn_ribbed(q, T); else if (k == "tub") bn_tub(q[1], q[2], q[3], q[4], q[5], T); else if (k == "spout") bn_spout(q[1], q[2], q[3], q[4], q[5], T); else if (k == "clear") bn_clear(q[1], q[2], T);
    if (k == "cell") bn_cell(q[1], q[2], q[3], q[4], q[5], T); else if (k == "hole") bn_hole(q, T); else if (k == "slot") bn_slot(q[1], q[2], q[3], q[4], T);
    else if (k == "groove") bn_lane(q[1], q[2], q[3], q[4], q[5], T); else if (k == "ell") bn_ell(q[1], q[2], q[3], q[4], q[5], q[6], T); else if (k == "band") bn_band(q[1], q[2], q[3], T);
    else if (k == "roll") bn_roll(q[1], q[2], q[3], q[4], q[5], T); else if (k == "poly") bn_poly(q[1], q[2], T); else if (k == "drain") bn_drain(q[1], q[2], q[3], q[4]); else if (k == "dip") bn_dip(q[1], q[2], q[3], q[4], q[5], q[6], T, len(q) > 7 ? q[7] : 0); }

// ---- what stands in a bin
// a comb seen from the front, i in from its outline: teeth with round tips, a wide mouth for each place
module bn_comb_2d(x0, x1, top, N, i) { offset(r = 0.6, $fn = 16) offset(delta = -0.6 - i) difference() { translate([x0 - 2, -2]) square([x1 - x0 + 4, top + 2]);
    for (n = N) let (w = n[1] / 2, b = n[2]) translate([n[0], b]) rotate(-n[4]) { if (n[3] == 1) { translate([0, w]) circle(r = w, $fn = 64); translate([-w, w]) square([2 * w, 99]); } else { let (r = min(w - 0.05, 1.2)) hull() { translate([w - r, r]) circle(r = r, $fn = 24); translate([r - w, r]) circle(r = r, $fn = 24); translate([-w, 99]) square([2 * w, 1]); } }
        if (n[4] == 0) let (t = top - b, l = min(1.2, w / 2)) polygon([[-w, t - l], [w, t - l], [w + l + 3, t + 3], [-w - l - 3, t + 3]]); } } }
module bn_comb(x0, x1, y, t, k, top, N) multmatrix([[1, 0, 0, 0], [k, 1, 0, y - k * x0], [0, 0, 1, 0], [0, 0, 0, 1]]) for (q = [[0, 0.5], [0.25, 0.25], [0.5, 0]]) translate([0, t / 2 - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0]) bn_comb_2d(x0, x1, top, N, q[1]);
// the same with waves for teeth: 45 degrees down from each crest into the notches
module bn_rack_2d(x0, x1, top, N, i) { offset(r = 1.8, $fn = 24) offset(delta = -1.8 - i) difference() { translate([x0 - 3, -3]) square([x1 - x0 + 6, top + 3]);
    for (n = N) let (w = n[1] / 2, b = n[2], r = min(w - 0.05, 0.5), t = n[3] == 1 ? b + w : max(b + r, top - 2.4)) { if (n[3] == 1) translate([n[0], b + w]) circle(r = w, $fn = 48); else hull() for (v = [-1, 1]) { translate([n[0] + v * (w - r), b + r]) circle(r = r, $fn = 24); translate([n[0] + v * (w - 0.05), t]) circle(r = 0.05, $fn = 8); }
        translate([n[0], t]) polygon([[-w, 0], [w, 0], [w + 40, 40], [-w - 40, 40]]); } } }
module bn_rack(x0, x1, y, t, k, top, N) multmatrix([[1, 0, 0, 0], [k, 1, 0, y - k * x0], [0, 0, 1, 0], [0, 0, 0, 1]]) for (q = [[0, 0.5], [0.25, 0.25], [0.5, 0]]) translate([0, t / 2 - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0]) bn_rack_2d(x0, x1, top, N, q[1]);
// a flat shape standing up to z, its upper edge broken
module bn_stand(z0, z) { translate([0, 0, z0]) linear_extrude(z - 0.4 - z0) children(); translate([0, 0, z - 0.41]) linear_extrude(0.21) offset(delta = -0.2) children(); translate([0, 0, z - 0.21]) linear_extrude(0.21) offset(delta = -0.4) children(); }
module bn_low_wall(P, t, top) bn_stand(-0.3, top) for (i = [0 : len(P) - 2]) hull() for (p = [P[i], P[i + 1]]) translate(p) if (P[i][1] == P[i + 1][1] && len(P) == 2) square([0.02, t], center = true); else circle(d = t, $fn = 24);
module bn_steps_wall(S, y0, dp, t) { n = len(S); module side(i) translate([S[i][1] - 0.35, S[i][2] - t + 0.05]) square([1.15, S[i + 1][2] - S[i][2] + t - 0.1]);      // a little inside the steps: faces exactly on each other leave slivers in the saved file
    for (i = [0 : n - 1]) let (q = S[i], top = q[3]) intersection() { translate([q[0] - 0.4, q[2], 0]) rotate([90, 0, 90]) linear_extrude(q[1] - q[0] + 0.8) polygon(concat([[0, -0.3], [0, top], [-dp - t, top]], dp > 0 ? [[-dp - t, top - 1.2], [-t, max(0, top - 1.2 - dp)]] : [], [[-t, -0.3]]));
        bn_stand(-0.4, top) translate([q[0] - 0.4, q[2] - dp - t]) square([q[1] - q[0] + 0.8, dp + t]); }
    if (n > 1) for (i = [0 : n - 2]) bn_stand(-0.35, min(S[i][3], S[i + 1][3]) - 0.05) side(i); }
// what of a wrench bin stands on the floor: there the feet stay solid
module bn_rack_foot(a) { k = a[0]; if (k == "pad") polygon(a[1]); else if (k == "edge") polygon(bn_rect([a[1] - 9, a[3] - 9, a[2] + 9, a[3] + a[6] + 0.6], 0.1)); else if (k == "ramp") polygon(bn_rect([a[1] - 9, a[3], a[2] + 9, a[4]], 0.1)); else if (k == "rack") polygon([for (q = [[a[1] - 9, -1], [a[2] + 9, -1], [a[2] + 9, 1], [a[1] - 9, 1]]) [q[0], a[3] + a[5] * (q[0] - a[1]) + q[1] * (a[4] / 2 + 0.6)]]);
    else if (k == "wall") for (i = [0 : len(a[1]) - 2]) hull() for (p = [a[1][i], a[1][i + 1]]) translate(p) square(a[2] + 1.2, center = true);
    else if (k == "steps") { S = a[1]; n = len(S); for (q = S) translate([q[0] - 1, q[2] - a[4] - 0.6]) square([q[1] - q[0] + 2, a[4] + 1.2]); if (n > 1) for (i = [0 : n - 2]) translate([S[i][1] - 1, S[i][2] - a[4]]) square([2.4, S[i + 1][2] - S[i][2] + a[4]]); } }
// pens: the front edge. Below, the pens' ends stand against it; above, it gives way to them when they are pressed. The dishes show where. The slope behind the rail
module bn_pen_edge(x0, x1, y, s, e, st, zb, z1, top, D) let (c = min(0.5, e / 2)) difference() { translate([x0 - 0.6, y, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0 + 1.2) polygon([[-0.6, -0.3], [st, -0.3], [st, zb - c], [st - c, zb + c * (min(z1, top - 1) - zb) / e], [st - e, min(z1, top - 1)], [st - e, top - 0.4], [st - e - 0.4, top], [-0.6, top]]); for (q = D) bn_pen_dish(q[0], y + s, q[1], top); }
module bn_pen_ramp(x0, x1, y0, y1, z) translate([x0 - 0.6, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0 + 1.2) polygon([[y0, -0.3], [y0, z], [y1, 0], [y1, -0.3]]);
// the sign for "press here": a dish in the edge, in front of the end that goes down
module bn_pen_dish(x, y, reach, top) translate([x, y, top]) scale([6.6, reach, 3]) sphere(1, $fn = 48);
// drills: thin walls with pointed windows, which print without supports. Under a place, up to z. The sill is as high as no marking is
module bn_drill_window(x, half, z, y0, y1) { a = min(half, z - 1.2); if (a > 1.5) translate([x, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon([[-a, 1.2], [a, 1.2], [a, z - a], [0, z], [-a, z - a]]); }
function bn_drill_gaps(X, i) = min([4.6, for (j = [i - 1, i + 1]) if (j >= 0 && j < len(X)) abs(X[j] - X[i]) / 2 - 1.5]);
// a wave with steep sides: a thing lies in it up to its edge. N: [x, width, bottom, 1: round]
module bn_drill_wave_2d(x0, x1, top, N, i) { offset(r = 0.5, $fn = 16) offset(delta = -0.5 - i) difference() { translate([x0 - 1.1, -3]) square([x1 - x0 + 2.2, top + 3]);
    for (n = N) let (w = n[1] / 2, b = n[2], r = min(w - 0.05, 0.5), t = n[3] == 1 ? b + w : max(b + r, top - 2.4), g = n[3] == 1 ? 1.7 : 1) { if (n[3] == 1) translate([n[0], b + w]) circle(r = w, $fn = 48); else hull() for (v = [-1, 1]) { translate([n[0] + v * (w - r), b + r]) circle(r = r, $fn = 24); translate([n[0] + v * (w - 0.05), t]) circle(r = 0.05, $fn = 8); }
        translate([n[0], t]) polygon([[-w, 0], [w, 0], [w + 30 / g, 30], [-w - 30 / g, 30]]); } } }
module bn_drill_wave(x0, x1, y, t, k, top, N) { X = [for (n = N) n[0]]; multmatrix([[1, 0, 0, 0], [k, 1, 0, y - k * x0], [0, 0, 1, 0], [0, 0, 0, 1]]) difference() { for (q = [[0, 0.4], [0.2, 0.2], [0.4, 0]]) translate([0, t / 2 - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0]) bn_drill_wave_2d(x0, x1, top, N, q[1]);
    for (i = [0 : len(N) - 1]) bn_drill_window(X[i], min(bn_drill_gaps(X, i), x1 - 1 - X[i]), N[i][2] - 2, -9, 9); } }
// the steps behind them. S: [x0, x1, y, top, x of the thing, window up to]
module bn_drill_fence_2d(S, t, top) { n = len(S); for (i = [0 : n - 1]) let (q = S[i]) { if (q[3] == top) translate([q[0] - 0.4, q[2] - t]) square([q[1] - q[0] + 0.8, t]);
    if (i < n - 1 && min(q[3], S[i + 1][3]) == top) translate([q[1] - 0.4, min(q[2], S[i + 1][2]) - t]) square([1.2, abs(S[i + 1][2] - q[2]) + t]); } }
module bn_drill_fence(S, t) { a = max([for (q = S) q[3]]); b = min([for (q = S) q[3]]); difference() { union() { bn_stand(-0.3, a) bn_drill_fence_2d(S, t, a); if (b < a) bn_stand(-0.3, b) bn_drill_fence_2d(S, t, b); } for (q = S) bn_drill_window(q[4], min(4.6, q[1] - q[4] - 1.6, q[4] - q[0] - 1.6), q[5], q[2] - t - 1, q[2] + 1); } }
// where the shank comes down
module bn_drill_landing(x0, x1, y0, y1, z) bn_stand(-0.3, z) translate([x0, y0]) square([x1 - x0, y1 - y0]);
module bn_drill_foot(a) { k = a[0]; if (k == "wave") let (h = a[4] / 2 + 0.3) polygon([for (q = [[a[1] - 9, -h], [a[2] + (a[8] == 1 ? 1 : 9), -h], [a[2] + (a[8] == 1 ? 1 : 9), h], [a[1] - 9, h]]) [q[0], a[3] + a[5] * (q[0] - a[1]) + q[1]]]);
    else if (k == "fence") { S = a[1]; n = len(S); for (q = S) translate([q[0] - 0.6, q[2] - a[2] - 0.3]) square([q[1] - q[0] + 1.2, a[2] + 0.6]); if (n > 1) for (i = [0 : n - 2]) translate([S[i][1] - 0.7, min(S[i][2], S[i + 1][2]) - a[2]]) square([1.8, abs(S[i + 1][2] - S[i][2]) + a[2]]); }
    else if (k == "landing") translate([a[1], a[3]]) square([a[2] - a[1], a[4] - a[3]]); else if (k == "picture" && a[3] == 1) offset(delta = 0.4) polygon(a[1]); }
// a narrow back rest: as thick at the floor as at its top, wider where it leaves the wall (T), its corners round and its edges broken
module bn_rest(x0, x1, y, t, a, top, T) bn_lean(0, a) for (q = [[0, 0.4], [0.2, 0.2], [0.4, 0]]) translate([0, y + t - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0]) offset(delta = -q[1]) offset(r = -4, $fn = 32) offset(r = 4) union() {
    offset(r = min(8, (x1 - x0) / 3), $fn = bn_fn()) offset(delta = -min(8, (x1 - x0) / 3)) translate([x0, T - 9]) square([x1 - x0, top - T + 9]); translate([x0 - 4, -0.2]) square([x1 - x0 + 8, T - 0.4]); }
// a thin wall by itself, its ends and its edges round; where it dips, it is a soft wave
module bn_fin_2d(a, b, top, low, i, end) { n = is_undef($bn_quick) ? 28 : 10; w = min(7, (b - a) / 5); r = min(3, top / 3); offset(r = r - i, $fn = 24) offset(delta = -r) union() { for (k = [0, 1]) translate([k == 0 ? a : b - w, -9]) square([w, (k == 0 ? top : end) + 9]);
    polygon(concat([[a + w / 2, -9]], [for (k = [0 : n]) let (t = k / n) [a + w - 0.5 + t * (b - a - 2 * w + 1), low + ((t < 0.5 ? top : end) - low) * pow((1 + cos(360 * t)) / 2, 0.8)]], [[b - w / 2, -9]])); } }
module bn_fin_wall(way, a, b, m, t, top, low, end) translate(way == "x" ? [0, m, 0] : [m, 0, 0]) rotate(way == "x" ? 0 : 90) for (q = [[0, 0.4], [0.2, 0.2], [0.4, 0]]) translate([0, t / 2 - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0]) bn_fin_2d(a, b, top, low, q[1], end);
module bn_ring(x, y, d, t, top) translate([x, y, 0]) rotate_extrude($fn = 2 * bn_fn()) translate([d / 2, 0]) polygon([[0, -0.3], [t, -0.3], [t, top - 0.4], [t - 0.4, top], [0.4, top], [0, top - 0.4]]);
// how far the openings go, on both sides of a corner: 34 for a finger, if the ring is big enough
module bn_arcs(x, y, d, t, top) { a = min(28, asin(min(1, 34 / d))); translate([x, y, 0]) for (k = [0 : 3]) rotate(90 * k - 45 + a) rotate_extrude(angle = 90 - 2 * a, $fn = 4 * bn_fn()) translate([d / 2, 0]) polygon([[0, -0.3], [t, -0.3], [t, top - 0.4], [t - 0.4, top], [0.4, top], [0, top - 0.4]]); }
module bn_post(x, y, d, top) translate([x, y, 0]) rotate_extrude($fn = bn_fn()) polygon(concat([[0, -0.3], [d / 2, -0.3], [d / 2, top - 4]], [for (i = [1 : 6]) [d / 2 - 4 + 4 * cos(15 * i), top - 4 + 4 * sin(15 * i)]], [[0, top]]));
// a tube, 1.2 thick: its top 4 lean in, so that a roll finds it blind. step: a low plate round it
module bn_hub(x, y, d, top, step, ds, dw = 0) { q = min(4, top / 3); t = 1.2; r = d / 2; translate([x, y, 0]) rotate_extrude($fn = (d > 40 ? 3 : 2) * bn_fn()) { polygon([[r - t, -0.3], [r, -0.3], [r, top - q], [r - 0.45 * q, top - 0.4], [r - 0.45 * q - 0.5, top], [r - 0.45 * q - t + 0.5, top], [r - 0.45 * q - t, top - 0.4], [r - t, top - q - 0.4]]);
    if (dw > 0) polygon([[r - t / 2, -0.3], [dw / 2 + 4, -0.3], [dw / 2 + 4, 0.2], [dw / 2 + 3.8, 0.4], [dw / 2, 0.4], [dw / 2, step - 0.6], [dw / 2 - 0.4, step - 0.4], [ds / 2, step], [r - t / 2, step]]);
    else if (step > 0) polygon([[r - t / 2, -0.3], [ds / 2, -0.3], [ds / 2, step - 0.2], [ds / 2 - 0.2, step], [r - t / 2, step]]); } }
// slits: 4 wide above, 0.4 below, 10 deep or most of the wall
module bn_rail(x0, x1, y, t, top, X) { dp = min(10, top - 5); for (q = [[0, 0.4], [0.2, 0.2], [0.4, 0]]) translate([0, y + t / 2 - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0])
    difference() { offset(r = 1 - q[1], $fn = 24) offset(delta = -1) difference() { translate([x0, -9]) square([x1 - x0, top + 9]); if (dp > 2) for (x = X) polygon([[x - 3.4, top + 1], [x - 2, top - 1], [x, top - 5], [x + 2, top - 1], [x + 3.4, top + 1]]); }
        if (dp > 2) for (x = X) polygon([[x - 2 - q[1], top + 0.01], [x - 0.2, top - dp], [x + 0.2, top - dp], [x + 2 + q[1], top + 0.01]]); } }
module bn_shelf(x0, x1, y0, dir, dp, top, X, end = 0.4) translate([0, y0, 0]) mirror([0, dir > 0 ? 1 : 0, 0]) difference() { bn_ledge(x0, x1, 0, -1, dp, top); v = -dp; e = end / 2; for (x = X) { translate([0, 0, -1]) linear_extrude(top + 2) polygon([[x - 3, v - 1], [x - 2, v + 0.6], [x - e, v + dp - 1], [x + e, v + dp - 1], [x + 2, v + 0.6], [x + 3, v - 1]]);
    translate([0, 0, top - 0.2]) linear_extrude(1) polygon([[x - 3.3, v - 1], [x - 2.3, v + 0.6], [x - e - 0.3, v + dp - 0.8], [x + e + 0.3, v + dp - 0.8], [x + 2.3, v + 0.6], [x + 3.3, v - 1]]); } }      // end: how wide the slit still is at its end
// a solid block from the ground up, also out of the feet (["block", x0, y0, x1, y1, top])
module bn_block(a) hull() { translate([a[1], a[2], -9]) cube([a[3] - a[1], a[4] - a[2], 8.7 + a[5]]); translate([a[1] + 0.3, a[2] + 0.3, -9]) cube([a[3] - a[1] - 0.6, a[4] - a[2] - 0.3, 9 + a[5]]); }
// everything free over a ledge along the back (l deep) and one along the right (e wide), from z up
module bn_open(c, r, e, l, z, T) intersection() { bn_flat(c, r, z, T + 1); union() { translate([c[0], c[3] - l, z]) cube([c[2] - c[0], l, T + 1 - z]); translate([c[2] - e, c[1], z]) cube([e, c[3] - c[1], T + 1 - z]); } }
module bn_deep(L) for (a = L[2]) if (a[0] == "block") bn_block(a);      // what stands in the feet too
module bn_hold(x, y, r, low, top) translate([x, y, 0]) { translate([0, 0, low]) cylinder(r = r, h = top + 9 - low, $fn = 48); translate([0, 0, top - 0.4]) cylinder(r1 = r, r2 = r + 0.6, h = 0.6, $fn = 48); }
// leaning to the right by a degrees, from the floor up
module bn_leant(a) multmatrix([[1, 0, tan(a), 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]) children();
// where a knife is: its end at x, y, turned to the left by g, leaning to the right by a
module bn_along(x, y, g, a) translate([x, y, 0]) rotate(g) bn_leant(a) children();
// a knife's sheath. A cup goes round the front of the handle, closed below it and narrow behind it, so that no finger gets to the heel; then a slot as wide as w, to ye. Its mouth is wide, so that the blade finds its way.
// Low gates along the bottom of its sides, never at its end: water and crumbs run out, a point does not
module bn_sheath(x, y, g, a, b, ye, sw, hw, T, U, yb, zb) { ca = cos(a); top = T * ca; zu = a != 0 ? U * ca + hw / 2 * abs(sin(a)) : U * ca - 2; t = (top > 45 ? 1.35 : bn_wall) / ca; w = sw / ca / 2; v = max(hw / ca / 2, w + 0.1); v2 = min(v, max(w + 0.6, min(6.4, hw / 2 - 2)) / ca);      // (narrower than the handle: its front stops there)
    l = 1.6; ya = b - bn_knife_cup; foot = 2;
    // below the handle: a wall in front, then a slot for a heel that comes early
    module slot(o) offset(delta = o) polygon([[w + 2, ya + 3.6], [w + 2, b - 1], [w, b + 6], [w, ye - w], [w * 0.4, ye], [-w * 0.4, ye], [-w, ye - w], [-w, b + 6], [-w - 2, b - 1], [-w - 2, ya + 3.6]]);
    module inside(o) offset(delta = o) offset(r = -2.5, $fn = 32) offset(delta = 2.5) polygon([[-v, ya - 9], [v, ya - 9], [v, b - 4.5], [v2, b - 3], [w, b + 6], [w, ye - w], [w * 0.4, ye], [-w * 0.4, ye], [-w, ye - w], [-w, b + 6], [-v2, b - 3], [-v, b - 4.5]]);
    module outside(o) intersection() { offset(r = 1, $fn = 24) offset(delta = -1) inside(o + t); translate([-99, ya]) square([198, 999]); }
    module ring(o, i, c = 0) offset(r = 0.5 - c, $fn = 16) offset(delta = -0.5) difference() { outside(o); inside(i); }
    module closed(o, c = 0) offset(r = 0.5, $fn = 16) offset(delta = -0.5) difference() { outside(o); slot(0); if (c > 0) intersection() { slot(c); translate([-v, ya]) square([2 * v, bn_knife_cup - 1]); } }
    module level(z0, z1, o) { if (zu > 3 && z0 < zu) translate([0, 0, z0]) linear_extrude(min(z1, zu) - z0 - (z1 >= zu ? a != 0 ? -0.01 : 0.38 : -0.01)) closed(o); if (zu <= 3 || z1 > zu) let (q = zu <= 3 ? z0 : max(z0, zu)) translate([0, 0, q]) linear_extrude(z1 - q + 0.01) ring(o, 0); }
    bn_along(x, y, g, a) { difference() { union() { translate([0, 0, -0.5]) level(0, 0.5, foot); if (zu > 3 && a == 0) for (i = [1, 2]) translate([0, 0, zu - 0.6 + 0.2 * i]) linear_extrude(0.21) closed(0, 0.2 * i); for (i = [0 : 4]) level(0.4 * i, 0.4 * (i + 1), foot - 0.4 * i); level(foot, top - l, 0); for (i = [1 : 8]) translate([0, 0, top - l + (i - 1) * 0.2]) linear_extrude(0.21) ring(min(i, 6) * 0.35, min(i, 6) * 0.2, i == 8 ? 0.55 : i == 7 ? 0.25 : 0); }
            for (q = concat([ye - 10], [for (q = [b + 16 : 26 : ye - 28]) if (abs(q - yb) > 9) q])) translate([-w - 9, q, 0]) rotate([90, 0, 90]) linear_extrude(2 * w + 18) polygon([[-3.8, 0], [3.8, 0], [3.8, 0.6], [0.3, 4.1], [-0.3, 4.1], [-3.8, 0.6]]);
            if (a != 0) intersection() { linear_extrude(99) inside(0); bn_leant(-a) rotate([0, a, 0]) translate([-hw / 2 - 5, ya - 9, U - 2]) cube([hw + 10, bn_knife_cup + 20, 99]); } }
        bn_bar(-w - 0.4, w + 0.4, yb, zb * ca - 1.3 * abs(sin(a))); } }
// where the end of a knife's handle lies: a seat with low sides, and a stop that keeps the knife in when the drawer is pulled open
module bn_seat(x, y, g, a, hw, z0, top0) { ca = cos(a); w = hw / ca; z = z0 * ca; top = top0 * ca; t = 1.8; module side(h, b) translate([0, 0, -0.5]) linear_extrude(h + 0.5) offset(r = 1.2 - b, $fn = 24) offset(delta = -1.2) children();
    translate([x, y, 0]) rotate(g) difference() { bn_leant(a) for (b = [0, 0.25, 0.5]) { e = b > 0.4 ? 0 : b > 0 ? 0.2 : 0.4; side(z + 5 - e, b) translate([-w / 2 - t, -3.2]) square([w + 2 * t, 16.2]); side(top - e, b) translate([-w / 2 - t, -3.2]) square([w + 2 * t, 2.7]); }
        rotate([0, a, 0]) translate([0, -0.51, 0]) rotate([-90, 0, 0]) linear_extrude(20) scale([1, -1]) { offset(r = 3, $fn = 24) offset(delta = -3) translate([-hw / 2, z0]) square([hw, 60]); if (a == 0) polygon([[-w / 2 - 0.9, z + 5.1], [w / 2 + 0.9, z + 5.1], [w / 2, z + 3.6], [-w / 2, z + 3.6]]); } } }
// a small shelf for a word, held by the wall beside it at 45 degrees
module bn_flag(x, y, g, q, s, w, d, top, a = 0) { W = abs(w); ta = tan(a); D = min(top - 1, W + 3.4); module plate(i, h) translate([0, 0, h]) linear_extrude(0.21) offset(r = 2 - i, $fn = 24) offset(delta = -2) translate([-3, 0]) square([W + 3, d]);
    translate([x, y, 0]) rotate(g) translate([q, s, 0]) mirror([w > 0 ? 1 : 0, 0, 0]) intersection() { multmatrix([[1, 0, -ta, top * ta], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]) translate([-0.3, -1, 0]) cube([W + 1, d + 2, 99]); union() { plate(0.55, top - 0.2); plate(0.25, top - 0.4); hull() { plate(0, top - 0.6); plate(0, top - 1.4); translate([D * ta - 3, 0, top - D]) cube([3, d, 0.2]); } } } }
// where one of these stands, from above: solid feet under it
module bn_knife_foot(q) translate([q[1], q[2], 0]) rotate(q[3]) if (q[0] == "seat") translate([-q[5] / 2 - 4, -4]) square([q[5] + 8, 20]); else if (q[0] == "sheath") { translate([-q[8] / 2 - 4, q[5] - bn_knife_cup - 2]) square([q[8] + 8, bn_knife_cup + 14]); translate([-q[7] / 2 - 4, q[5]]) square([q[7] + 8, q[6] - q[5] + 4]); }
// a smooth bump across the floor
module bn_bar(x0, x1, y, h) translate([x0 - 0.3, y, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0 + 0.6) { r = min(2.6, 0.45 * h + 0.6); hull() { translate([0, h - r]) circle(r = r, $fn = 48); translate([-h - 1, -0.3]) square([2 * h + 2, 0.3]); } }
// a pad under one tool, x0 to x1, its round or flat place follows the tool's slant (bn_tool_pad in bins_layout.scad)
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
module bn_shadow(p, z0 = -bn_e, z1 = 0.4) translate([0, 0, z0]) linear_extrude(z1 - z0) difference() { offset(r = 1.4, $fn = 24) polygon(p); offset(r = 0.4, $fn = 24) polygon(p); }
module bn_shadows(L, z0 = -bn_e, z1 = 0.4) for (a = L[2]) if (a[0] == "shadow") bn_shadow(a[1], z0, z1); else if (a[0] == "picture") translate([0, 0, a[2] + z0]) linear_extrude(z1 - z0) offset(r = 0.4, $fn = 16) offset(delta = -0.4) polygon(a[1]);
module bn_add(a) if (a[0] == "slope" || a[0] == "kerb" || a[0] == "shadow" || a[0] == "pad" || a[0] == "mark" || a[0] == "picture") {} else if (a[0] == "wave") bn_drill_wave(a[1], a[2], a[3], a[4], a[5], a[6], a[7]); else if (a[0] == "fence") bn_drill_fence(a[1], a[2]); else if (a[0] == "landing") bn_drill_landing(a[1], a[2], a[3], a[4], a[5]); else if (a[0] == "edge") bn_pen_edge(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10]); else if (a[0] == "ramp") bn_pen_ramp(a[1], a[2], a[3], a[4], a[5]); else if (a[0] == "nest") bn_nest(a[1], a[2], a[3], a[4], a[5]); else if (a[0] == "rack") bn_rack(a[1], a[2], a[3], a[4], a[5], a[6], a[7]); else if (a[0] == "wall") bn_low_wall(a[1], a[2], a[3]); else if (a[0] == "steps") bn_steps_wall(a[1], a[2], a[3], a[4]); else if (a[0] == "cradle") bn_cradle_pad(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10]); else if (a[0] == "tip") bn_tip_pad(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10], a[11]); else if (a[0] == "shelf") bn_shelf(a[1], a[2], a[3], a[4], a[5], a[6], a[7]); else if (a[0] == "hub") bn_hub(a[1], a[2], a[3], a[4], a[5], a[6], len(a) > 7 ? a[7] : 0); else if (a[0] == "rail") bn_rail(a[1], a[2], a[3], a[4], a[5], a[6]); else if (a[0] == "arcs") bn_arcs(a[1], a[2], a[3], a[4], a[5]); else if (a[0] == "sheath") bn_sheath(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10], a[11], a[12]); else if (a[0] == "seat") bn_seat(a[1], a[2], a[3], a[4], a[5], a[6], a[7]); else if (a[0] == "flag") bn_flag(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9]); else if (a[0] == "bar") bn_bar(a[1], a[2], a[3], a[4]); else if (a[0] == "block") bn_block(a); else if (a[0] == "side") rotate(90) bn_ledge(a[1], a[2], -a[3], 1, a[4], a[5], a[6]); else if (a[0] == "comb") bn_comb(a[1], a[2], a[3], a[4], a[5], a[6], a[7]); else if (a[0] == "fin") bn_fin_wall(a[1], a[2], a[3], a[4], a[5], a[6], a[7], len(a) > 8 ? a[8] : a[6]); else if (a[0] == "ring") bn_ring(a[1], a[2], a[3], a[4], a[5]); else if (a[0] == "post") bn_post(a[1], a[2], a[3], a[4]); else bn_ledge(a[1], a[2], a[3], a[4], a[5], a[6], len(a) > 7 ? a[7] : bn_ledge_t);
// the label ledge: 1.2 thick at its edge, then down to the wall at 45 degrees
bn_ledge_t = 1.2;
module bn_ledge(x0, x1, y, s, dp, top, t = bn_ledge_t) translate([x0 - 0.6, y, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0 + 1.2) scale([s, 1]) polygon([[-0.6, top], [dp - 0.3, top], [dp, top - 0.3], [dp, top - t], [max(-0.6, dp - (top - t + 0.3)), max(-0.3, top - t - dp - 0.6)], [-0.6, -0.3]]);

// low walls that follow the outlines of things, each with a bed; N: [[outline, height of the bed, top], ...], G: where a hand comes in, down to the floor, F: fields for names [middle, along, across, turn, height]: sunken in a bed, or (height 0) a low plate on the floor, side: how high the bin's own sides are.
// All edges are broken; a round foot outside, so that a wall's free end takes a knock
module bn_nest(N, G, B, F = [], side = 0) { l = bn_nest_mouth; T = max([for (n = N) n[2]]); low = min([for (n = N) n[2]]); s = 24; m = round(l / 0.2);
    module inside(n) offset(r = 1, $fn = s) offset(r = -1, $fn = s) offset(r = -5, $fn = s) offset(r = 5, $fn = s) polygon(n[0]);
    module frame() difference() { polygon(bn_rect(bn_in(B, -9), 1)); polygon(bn_rect(B, 2.6)); }
    module at(z, h) translate([0, 0, z]) linear_extrude(h) children();
    module gate(down) for (g = G) { b = len(g) > 4 ? g[4] : 0; w = g[2] + 0.1 * down; translate([g[0][0], g[0][1], 0]) rotate([0, 0, g[3]]) translate([w, 0, b - down - (b > 0 ? 0 : 0.1)]) rotate([90, 0, -90]) linear_extrude(2 * w) { f = bn_nest_flat(g[1]); r = g[1] - f; h = T + 0.12 - b; polygon(concat([[-g[1], T + 9]], [for (i = [0 : 12]) [-g[1] + r * i / 12, h * (1 + cos(15 * i)) / 2 - 0.001 * i]], [for (i = [0 : 12]) [f + r * i / 12, h * (1 - cos(15 * i)) / 2 - 0.001 * (12 - i)]], [[g[1], T + 9]])); } }
    // k: how often the wall was set in by e. Its steps then lie a little lower and farther in than before, and those of every wall a little lower than its neighbor's: where they meet in one plane, edges would only touch
    module walls(e, k) { difference() { union() { for (a = [0 : len(N) - 1]) { n = N[a]; d = 0.045 * k + 0.013 * (a % 5); at(-0.3, n[2] - 0.1 - d) offset(r = bn_nest_w - e, $fn = s) inside(n); if (k == 0) for (i = [0 : 3]) at(-0.3, 0.52 + 0.2 * i) offset(r = bn_nest_w + [0.83, 0.53, 0.3, 0.13][i], $fn = s) inside(n); for (i = [0 : 1]) at(n[2] - 1.2 - d, 1 + 0.2 * i) offset(r = bn_nest_w - max(e + 0.02 * k, [0.12, 0.3][i] + 0.02 * k), $fn = s) inside(n); }
            // no narrow slits, neither between two walls nor, as high as it is, beside the bin's side
            if (k == 0) for (q = [[1.1, 0.07], [0.7, 0.4]], v = side > 0 ? [0, 1] : [0]) at(-0.3, (v == 1 ? min(side, low) - 0.02 : low) - q[0]) offset(delta = -q[1]) intersection() { offset(r = -2.2, $fn = s) offset(r = 2.2, $fn = s) { if (v == 1) frame(); for (n = N) offset(r = bn_nest_w, $fn = s) inside(n); } offset(delta = 0.3) polygon(bn_rect(B, 2.6)); for (n = N) offset(r = bn_nest_w + 2, $fn = s) inside(n); } }
        for (a = [0 : len(N) - 1]) { n = N[a]; d = 0.045 * k + 0.013 * (a % 5); at(n[1] - e, 99) offset(r = e, $fn = s) inside(n); for (i = [1 : m]) at(n[2] - l + (i - 1) * 0.2 - d, 99) offset(r = max(e, i * 0.2) + 0.02 * k, $fn = s) inside(n); } } }
    for (e = [[0, 0.4], [0.17, 0.2], [0.35, 0]]) difference() { intersection() { walls(e[0], round(e[0] * 6)); translate([0, 0, -1]) linear_extrude(200) polygon(bn_rect(bn_in(B, e[0] / 10 - 0.9), 3)); } gate(e[1]); for (g = F, i = [0, 1]) if (g[4] > 0) translate([g[0][0], g[0][1], g[4] + 0.4 * i]) rotate(g[3]) linear_extrude(9) offset(r = 1.5 + 0.2 * i, $fn = s) square([g[1] - 3, g[2] - 3], center = true); }
    for (g = F) if (g[4] == 0) for (i = [0, 1]) translate([g[0][0], g[0][1], -0.3]) linear_extrude(0.3 + bn_plate - 0.2 * i) rotate(g[3]) offset(r = 1.2 + 0.2 * i, $fn = s) square([g[1] - 3, g[2] - 3], center = true); }
// ---- words and symbols
include <bins_symbols.scad>
function bn_fit(t, x, y) = let (m = textmetrics(t, size = 10, font = bn_font)) min(y, 10 * x / max(m.size.x, 0.1), 7);
// one size for all words of a bin, unless a word is too long for its place
function bn_size_of(q) = let (a = q[6] == 0 ? q[3] : q[4], b = q[6] == 0 ? q[4] : q[3], m = search("|", q[5]), i = len(m) > 0 ? m[0] : -1, w = i < 0 ? q[5] : bn_part(q[5], i + 1, len(q[5]))) w == "" ? 99 : i < 0 ? bn_fit(w, a, b) : bn_fit(w, a - min(b, 8) - 2, b * 0.8);
module bn_word(q, most = 99) translate([q[0], q[1]]) rotate(q[6]) { a = q[6] == 0 ? q[3] : q[4]; b = q[6] == 0 ? q[4] : q[3]; t = q[5]; m = search("|", t); i = len(m) > 0 ? m[0] : -1;      // "spoon|Spoons": a symbol, then words
    if (i < 0) bn_text(t, a, b, most, len(q) > 9 ? q[9] : 0); else { sym = bn_part(t, 0, i); w = bn_part(t, i + 1, len(t)); h = min(b, 8); if (w == "") bn_symbol(sym, min(h, a)); else { s = min(most, bn_fit(w, a - h - 2, b * 0.8)); x = textmetrics(w, size = s, font = bn_font).size.x; translate([-(x + 2) / 2, 0]) bn_symbol(sym, h); translate([(h + 2) / 2, 0]) bn_text(w, a - h - 2, b * 0.8, most); } } }
function bn_part(t, a, b) = a >= b ? "" : str(t[a], bn_part(t, a + 1, b));
module bn_text(t, x, y, most = 99, line = 0) if (t != "") { m = min(most, bn_fit(t, x, y)); if (line > 0) translate([0, -0.5 * m]) text(t, size = m, font = bn_font, halign = "center", valign = "baseline"); else text(t, size = m, font = bn_font, halign = "center", valign = "center"); }

// a slope for numbers: y its front edge, z how high that is, d deep, 45 degrees; upright behind. Soft ends
// a hollow in the floor, down into the foot: what lies over it is lifted by its end with a fingertip
module bn_under(b) hull() { bn_flat(bn_in(b, 3), 3, -3.4); bn_flat(b, 5, 0); bn_flat(b, 5, 1); }
module bn_sl_bar(x0, x1) intersection() { translate([x0, -9, -0.25]) cube([x1 - x0, 999, 99]); union() for (e = [[0, 0.5], [0.25, 0.25], [0.5, 0]]) translate([x0 + e[0], 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0 - 2 * e[0]) offset(delta = -e[1]) children(); }
module bn_slope(x0, x1, y, z, d) let (t = z + d - bn_sl_top) bn_sl_bar(x0, x1) polygon([[y, -1], [y, z], [y + d - bn_sl_top, t], [y + d - 0.4, t], [y + d, t - 0.4], [y + d, -1]]);
module bn_kerb(x0, x1, y, h) bn_sl_bar(x0, x1) polygon([[y - 0.8, -1], [y - 0.8, h - 0.4], [y - 0.4, h], [y + 0.4, h], [y + 0.8, h - 0.4], [y + 0.8, -1]]);

// ---- together
// the solid shape between the floor and the block's top, without any foot. O: outline, r: its corners
function bn_late(c) = c[0] == "quarter" ? bn_late(c[2]) : c[0] == "dip" || c[0] == "lie" || c[0] == "stand" || c[0] == "hold" || c[0] == "press";      // cut out of the ledges and combs too
// what stands under it (children: the feet, when a compartment goes down into them) is cut in the same step: a second cut along the same faces leaves slivers
module bn_body(L, O, r, under) { T = L[0]; Tb = bn_top_of(L); difference() {
        union() { difference() { union() { children(); bn_prism(O, r, -under, Tb - 0.4); hull() { bn_flat(O, r, Tb - 0.42); bn_flat(O, r, Tb - 0.41); bn_flat(bn_in(O, r > 1 ? 0.3 : 0), max(r - 0.3, 0.1), Tb - bn_e); } } for (c = L[1]) if (!bn_late(c)) bn_cut(c, Tb, O, r); }
            intersection() { bn_prism(O, r, -0.3, T); for (a = L[2]) if (a[0] != "rest" && a[0] != "quarter") bn_add(a); } intersection() { union() { children(); bn_prism(O, r, -under, Tb); } bn_deep(L); }
            for (b = L[2]) let (a = b[0] == "quarter" ? b[2] : b) if (a[0] == "rest") intersection() { bn_flat(O, r, -0.3, a[6] + 1); translate([0, b[0] == "quarter" ? b[1] : 0, 0]) rotate(b[0] == "quarter" ? -90 : 0) bn_rest(a[1], a[2], a[3], a[4], a[5], a[6], T); } }
        for (c = L[1]) if (bn_late(c)) bn_cut(c, T, O, r);
        // the edges that a wide dip leaves are broken as well
        if (len([for (c = L[1]) if (c[0] == "trough" || c[0] == "dip" && len(c) > 7) 1]) > 0) for (k = [[0.4, 0.17], [0.2, 0.35]]) intersection() { translate([0, 0, -k[0]]) for (c = L[1]) if (c[0] == "dip") bn_cut(c, T);
            linear_extrude(T + 9) { for (c = L[1]) if (c[0] == "trough" || c[0] == "cell") polygon(bn_rect(bn_in(c[1], -k[1]), c[3] + k[1])); difference() { polygon(bn_rect(bn_in(O, -9), 1)); polygon(bn_rect(bn_in(O, k[1]), max(r - k[1], 0.1))); } } } }
    for (a = L[2]) if (a[0] == "slope") bn_slope(a[1], a[2], a[3], a[4], a[5]); else if (a[0] == "kerb") bn_kerb(a[1], a[2], a[3], a[4]); }      // (higher than the block itself)
module bn_words(L, z0, z1, low = 0) {      // low: no text on a floor goes deeper than this (0: as deep as the others). A text with a 9th number lies on a slope of that angle: there is room below, so it is cut twice as deep and looks darker
    S = [for (t = L[3]) if (t[5] != "") bn_size_of(t)]; m = len(S) > 0 ? max(3.4, min(S)) : 0; for (t = L[3]) if (t[5] != "") let (a = low > 0 && t[2] < 2 ? max(z0, -low - max(0, t[2])) : z0, k = len(t) > 8 ? t[8] : 0) if (k > 0) translate([t[0], t[1], t[2]]) rotate([k, 0, 0]) let (a = a < -0.9 ? 2 * a : a) translate([0, 0, a]) linear_extrude(z1 - a) bn_word([0, 0, 0, t[3], t[4], t[5], t[6]], m); else translate([0, 0, t[2] + a]) linear_extrude(z1 - a) bn_word(t, m);
    if (len(L) > 9) for (q = L[9]) translate([q[0], q[1], q[2] + z0]) linear_extrude(z1 - z0) bn_length_line(q[3]); }
// a measure as long as the screw: from the outside of one end mark to the outside of the other, with a gap at every 5 mm
module bn_length_line(l) { for (x = [0, l - 0.8]) translate([x, 0]) square([0.8, 1.6]); for (i = [0 : ceil(l / 5 - 0.01) - 1]) let (a = 5 * i + (i > 0 ? 0.35 : 0), b = min(l, 5 * i + 5) - (5 * i + 5 < l - 0.01 ? 0.35 : 0)) translate([a, 0.4]) square([b - a, 0.8]); }
// marks that are no words, for a second color: flush, in the same two layers as words at that height. The outline of a tool; the marks beside a lying screw; the place of a socket round its peg: empty, it shows its color; where to press; the stripe a wrench hides
module bn_signs(L, z0, z1) { bn_shadows(L, z0, z1);
    // a crescent 0.8 wide round every dish of a pen
    for (a = L[2]) if (a[0] == "edge") translate([0, 0, a[9] + z0]) linear_extrude(z1 - z0) intersection() { translate([a[1] - 0.8, a[3] - 9]) square([a[2] - a[1] + 1.6, 9 + a[4] - 0.5]);
        for (q = a[10]) difference() { translate([q[0], a[3] + a[4]]) scale([7.4, q[1] + 0.8]) circle(1, $fn = 48); translate([q[0], a[3] + a[4]]) scale([6.62, q[1] + 0.02]) circle(1, $fn = 48); } }
    for (c = L[1]) if (c[0] == "press") translate([0, 0, c[3] - bn_press_h + z0]) linear_extrude(z1 - z0) intersection() { bn_press_2d(c, 2); translate([c[5] + 0.4, c[2] - 7]) square([c[6] - c[5] - 0.8, 6.5]); }
    for (a = L[2]) if (a[0] == "mark") multmatrix([[1, 0, 0, a[1]], [a[6], 1, 0, a[2]], [0, 0, 1, a[3]], [0, 0, 0, 1]]) translate([-a[4] / 2, -a[5] / 2, z0]) cube([a[4], a[5], z1 - z0]);
    for (c = L[1]) if (c[0] == "lie") bn_lie_marks(c[1], c[2], c[3], c[4], c[5], z0, z1); else if (c[0] == "pegs" || c[0] == "nuts") for (p = c[3]) let (d = bn_most(concat([0], [for (q = L[4]) if (q[0] == "cyl" && norm([q[1] - p[0], q[2] - p[1]]) < 0.1 && q[3] < 1) q[4]])),
        foot = c[0] == "pegs" ? (p[2] - 1.8) * sqrt(2) + 2.1 : p[5] > 0 ? max(p[6], 0) + bn_cup_play + 2 * bn_cup_wall + 0.3 : max(p[2], p[4]) + 0.3) if (d > 0 && (c[0] == "pegs" || d + 0.2 - foot > 1.6)) translate([p[0], p[1], z0]) linear_extrude(z1 - z0) difference() { circle(d = d + 0.2, $fn = bn_fn()); circle(d = min(foot, d - 1.4), $fn = bn_fn()); } }
// style: "raised", "engraved", "color" (flush, in a second color), "none". what: "all", "body" (without raised or colored words), "words"
module bn_marked(L, style, what, low = 0) {
    if (what != "words") difference() { children(); if (style == "engraved") { bn_words(L, -bn_ink_deep, 1, low); bn_shadows(L, -0.4, 1); } else if (style == "color" && what == "body") { bn_words(L, -bn_ink, 1); bn_signs(L, -bn_ink, 1); } }
    if (what != "body" && style == "raised") { bn_words(L, -bn_e, bn_ink); bn_shadows(L); } else if (what == "words" && style == "color") { bn_words(L, -bn_ink, 0); bn_signs(L, -bn_ink, 0); } }
// hollow feet: a pocket in each one, 1.2 of wall round it and 0.8 under it; solid under all walls and combs. z: 0 is the floor
module bn_light(w, d, L) intersection() {
    for (i = [0 : w - 1], k = [0 : d - 1]) translate([i * bn_gu, k * bn_gu, -bn_floor]) let (b = bn_out(1, 1), a = 1.2) { hull() { bn_flat(bn_in(b, 2.95 + a), 1, 0.8); bn_flat(bn_in(b, 2.15 + a), 1.8, 1.6); bn_flat(bn_in(b, 2.15 + a), 1.8, 2.6); }
        hull() { bn_flat(bn_in(b, 2.15 + a), 1.8, 2.59); bn_flat(bn_in(b, a), bn_r - a, 4.75); } hull() { bn_flat(bn_in(b, a), bn_r - a, 4.74); bn_flat(bn_in(b, a), bn_r - a, bn_floor + 0.02); } }
    translate([0, 0, -9]) linear_extrude(9.02) let (o = len([for (c = L[1]) if (c[0] == "clear") 1]) > 0 ? 4.5 : 2) offset(r = o, $fn = 24) offset(delta = -o) difference() { A = [for (c = L[1]) if (c[0] == "light") c[1]]; if (len(A) > 0) polygon(bn_rect(A[0], 2)); else for (c = L[1]) if (c[0] == "cell" && c[2] >= 0 || c[0] == "clear") polygon(bn_rect(bn_in(c[1], 1), 2)); else if (c[0] == "trough" && c[2] == 0) let (b = c[1], e = c[4] + 0.1) polygon(bn_rect([b[0] + e, b[1] + e, b[2] - e, b[3] - max(e, min(c[5], L[0]) + 0.1)], 2)); else if (c[0] == "tub" && c[2] == 0) polygon(bn_rect([c[1][0] + c[4][0][0], c[1][1] + c[4][1][0], c[1][2] - c[4][2][0], c[1][3] - c[4][3][0]], 2)); for (a = L[2]) if (a[0] == "ledge") let (e = a[5] - (a[6] - (len(a) > 7 ? a[7] : bn_ledge_t) + 0.3) + 0.4) if (e > 0) polygon(bn_rect([a[1] - 9, min(a[3] - a[4] * 9, a[3] + a[4] * e), a[2] + 9, max(a[3] - a[4] * 9, a[3] + a[4] * e)], 0.1));
        for (a = L[2]) if (a[0] == "seat" || a[0] == "sheath") bn_knife_foot(a); else { bn_rack_foot(a); bn_drill_foot(a); }
        // what stands on the floor by itself, the grooves rolls lie in, and words on the floor
        for (a = L[2]) if (a[0] == "fin") polygon(bn_rect(a[1] == "x" ? [a[2] - 0.8, a[4] - a[5] / 2 - 0.8, a[3] + 0.8, a[4] + a[5] / 2 + 0.8] : [a[4] - a[5] / 2 - 0.8, a[2] - 0.8, a[4] + a[5] / 2 + 0.8, a[3] + 0.8], 0.1)); else if (a[0] == "rail") polygon(bn_rect([a[1] - 0.8, a[3] - a[4] / 2 - 0.8, a[2] + 0.8, a[3] + a[4] / 2 + 0.8], 0.1));
            else if (a[0] == "hub") translate([a[1], a[2]]) difference() { circle(d = max(a[3], a[6], len(a) > 7 && a[7] > 0 ? a[7] + 8 : 0) + 1.6, $fn = 48); if (a[3] > 40) circle(d = a[3] - 4, $fn = 48); } else if (a[0] == "ring" || a[0] == "arcs") translate([a[1], a[2]]) difference() { circle(d = a[3] + 2 * a[4] + 1.6, $fn = 48); circle(d = a[3] - 1.6, $fn = 48); }
        for (c = L[1]) if (c[0] == "cell" && c[2] < 0) polygon(bn_rect([c[1][0] - 2, c[1][1], c[1][2] + 2, c[1][3]], 0.1));
        for (q = L[3]) if (q[5] != "" && q[2] < 0.5) translate([q[0], q[1]]) square([min(q[3], 5 * len(q[5]) + 4), q[4] + 1.6], center = true);
        for (a = L[2]) if (a[0] == "shelf") let (e = a[5] - (a[6] - bn_ledge_t + 0.3) + 0.8) if (e > 0.8) polygon(bn_rect([a[1] - 1.4, a[4] > 0 ? a[3] - 1 : a[3] - e, a[2] + 1.4, a[4] > 0 ? a[3] + e : a[3] + 1], 0.1));
        for (a = L[2]) if (a[0] == "bar") polygon(bn_rect([a[1] - 0.6, a[3] - a[4] - 1.8, a[2] + 0.6, a[3] + a[4] + 1.8], 0.1));
        for (a = L[2]) if (a[0] == "cradle") translate([a[1] - 0.6, a[3] - a[4] / 2 - 0.6]) square([a[2] - a[1] + 1.2, a[4] + 1.2]); else if (a[0] == "tip") translate([a[1] - 0.6, min(a[3], a[5]) - 0.6]) square([a[2] - a[1] + 1.2, abs(a[5] - a[3]) + 1.2]); else if (a[0] == "comb") polygon([for (q = [[a[1] - 9, -1], [a[2] + 9, -1], [a[2] + 9, 1], [a[1] - 9, 1]]) [q[0], a[3] + a[5] * (q[0] - a[1]) + q[1] * (a[4] / 2 + 0.6)]]); } }

// ---- the drawers' click-in labels on a bin's ledge: same plates, same fit (lib/labels.scad has to be there). The label slides in from behind, before the things or the next bin are in its way.
// One for each compartment at the back of a plain bin, one in the middle of the front ledge of tools; two widths, as on wide and on narrow drawers. All others get raised text.
module bn_spot(q, T) translate([q[0], q[1], T - lbl_d]) let ($lbl_w = q[2]) children();
module bn_spot_cut(kind) { w = lbl_w() + 2 * fit; h = 14.5;
    lbl_dovetail(w, lbl_d + 1, 0, h, 0); intersection() { lbl_dovetail(w, lbl_d + 1, -lbl_lip, 1, 0); lbl_lip_clip(lbl_lip_g); }
    hull() { lbl_dovetail(w, lbl_d + 1, 11, 11 + eps, 0); lbl_dovetail(w + 2, lbl_d + 1, 12.5, 12.5 + eps, 0); }
    linear_extrude(lbl_d + 1) hull() { for (s = [-1, 1]) translate([s * 6, -1.6]) circle(r = 2, $fn = 32); for (s = [-1, 1]) translate([s * 7, -6]) square(2, center = true); translate([-8, -0.5]) square([16, 0.5 + eps]); } }
module bn_spot_add() for (s = [-1, 1]) translate([s * lbl_ridge_x(), 0, -eps]) lbl_ridge(lbl_ridge_len(), lbl_ridge_h() + eps, lbl_detent_y);

// u: height in units of 7 mm, 0: as low as the things allow. lip: another bin can stand on it
function bn_bin_plan(kind, P, w, d, u) = bn_plan(kind, P, bn_room(w, d), bn_high(kind, P, u));
// style "click": the ledge has a holder for the drawers' labels. what: "all", "body" (without raised or colored words), "words", "labels" (the plates, flat for printing)
module bn_bin(kind, P0, w, d, u = 0, lip = false, style = "raised", what = "all", front = "") {
    P = bn_answers(kind, P0, style, lip); L0 = bn_bin_plan(kind, P, w, d, u); T = L0[0]; O = bn_out(w, d); H = T + bn_floor; full = lip ? 7 * ceil((H - 0.01) / 7) : H; S = bn_clicks(kind, style, lip) && T >= 9 ? [for (q = bn_spots(kind, L0, w, d)) if (q[2] > 0) q] : [];
    L = len(S) == 0 ? L0 : [L0[0], L0[1], [for (a = L0[2]) a[0] == "ledge" ? concat([for (i = [0 : 6]) a[i]], [3.2]) : a], [for (t = L0[3]) if (kind == "plain" && !(t[1] > d * bn_gu - 20 && bn_label_w(t[3] + 3) > 0)) t]];
    light = bn_get(kind, P, "light") > 0 && bn_has(bn_can_light, kind);
    deep = len([for (c = L[1]) if (c[0] == "shell" || c[0] == "tub" && c[2] < 0 || c[0] == "hold" || c[0] == "stand" && c[4] < 0) 0]) > 0;      // a compartment, or the hole for a screw, goes down into the feet
    look = style == "click" ? "engraved" : style; thin = kind == "trace" ? bn_ink : bn_ink_floor;      // (names of things in their own shape lie anywhere, also where the bin is only 1 thick between two feet)
    module shape() if (what == "words") translate([0, 0, bn_floor]) bn_marked(L, look, what, thin); else { difference() { union() { if (!deep) bn_feet(w, d); translate([0, 0, bn_floor]) bn_marked(L, look, what, thin) bn_body(L, O, bn_r, bn_floor - 4.75 + bn_e) if (deep) translate([0, 0, -bn_floor]) bn_feet(w, d); } if (light) translate([0, 0, bn_floor]) bn_light(w, d, L); else for (c = L[1]) if (c[0] == "under") translate([0, 0, bn_floor]) bn_under(c[1]); }
        if (lip && what != "words") { difference() { bn_prism(O, bn_r, H - 0.5, full); bn_prism(bn_in(O, bn_wall), bn_r - bn_wall, H - 1, full + 1); } bn_lip_ring(w, d, full, bn_wall); } }
    module held() if (len(S) == 0 || what == "words") shape(); else { difference() { shape(); for (q = S) bn_spot(q, H) bn_spot_cut(kind); } for (q = S) bn_spot(q, H) bn_spot_add(); }
    Hs = min(H, bn_front_top(L) + bn_floor);        // (as high as the front wall itself is; too low for words: none)
    module sign(a, b) if (Hs - 7.75 > 3.4) translate([w * bn_gu / 2, bn_half, (4.75 + Hs) / 2]) rotate([90, 0, 0]) translate([0, 0, a]) linear_extrude(b - a) bn_word([0, 0, 0, w * bn_gu - 9, min(9, Hs - 4.75 - 3), front, 0]);
    if (what == "labels") for (i = [0 : 1 : len(S) - 1]) translate([0, 18 * i, 0]) let ($lbl_w = S[i][2]) label_insert(S[i][3]);
    else if (what == "labels_plate" || what == "labels_text") for (i = [0 : 1 : len(S) - 1]) translate([0, 18 * i, 0]) let ($lbl_w = S[i][2]) if (what == "labels_text") label_text_body(S[i][3]); else label_plate(S[i][3]);
    else if (what == "seated" || what == "seated_text") for (q = S) bn_spot(q, H) if (what == "seated_text") label_text_body(q[3]); else label_plate(q[3]);
    else if (front == "") held(); else { if (what != "words") difference() { held(); sign(-bn_ink, 1); } else held(); if (what == "words" && look == "color") sign(-bn_ink, 0); }
}
// fixed: grown into a drawer's bottom, floor at z = 0. room: see bn_room(); out: [left, front, right, back], how far the outside is from the edge of the squares where the drawer's side is
module bn_fixed(kind, P, w, d, h, room, out, style = "raised", what = "all") { L = bn_plan(kind, P, bn_room(w, d, room), h); o = [for (i = [0 : 3]) room[i] > 0 ? out[i] : -bn_wall / 2];
    bn_marked(L, style, what, bn_ink) bn_body(L, [o[0], o[1], w * bn_gu - o[2], d * bn_gu - o[3]], 0.1, 0.3); }
// the things themselves, for pictures and tests
module bn_things(L) for (q = L[4]) if (q[0] == "lkey") bn_lkey(q); else if (q[0] == "box" && len(q) > 5) translate([0, q[1][3], q[2]]) rotate([-q[4], 0, 0]) translate([0, -q[1][3], 0]) bn_prism(q[1], min(1, (q[1][2] - q[1][0]) / 4), 0, q[3]); else if (q[0] == "box") bn_lean(q[2], q[4]) bn_prism(q[1], min(1, (q[1][2] - q[1][0]) / 4), q[2], q[2] + q[3]); else if (q[0] == "cyl") translate([q[1], q[2], q[3]]) linear_extrude(q[5]) difference() { bn_hole_2d(q[4], q[6]); if (len(q) > 7) circle(d = q[7], $fn = 48); }
    else if (q[0] == "ycyl") translate([q[1], q[2], q[4] - q[5] / 2]) rotate([len(q) > 6 ? -atan(q[6]) : 0, 0, 0]) translate([0, q[3] - q[2], q[5] / 2]) rotate([90, 0, 0]) cylinder(d = q[5], h = q[3] - q[2], $fn = 48); else if (q[0] == "tilt") translate([q[1], q[2], q[4]]) rotate(len(q) > 9 ? q[9] : 0) rotate([0, q[7], 0]) translate([-q[5] / 2, 0, q[8]]) cube([q[5], q[3] - q[2], q[6]]);
    else if (q[0] == "poly") translate([0, 0, q[2]]) linear_extrude(q[3]) polygon(q[1]); else if (q[0] == "rod") hull() for (e = [[q[2], q[3]], [q[4], q[5]]]) translate([q[1], e[0], e[1]]) rotate([90, 0, 0]) cylinder(d = q[6], h = 0.01, $fn = 48);
    else translate([q[1], q[3], q[4]]) rotate([0, 90, 0]) linear_extrude(q[2] - q[1]) difference() { circle(d = q[5], $fn = 64); if (len(q) > 6) circle(d = q[6], $fn = 48); }
