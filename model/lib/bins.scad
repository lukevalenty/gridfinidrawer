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
    hull() { bn_flat(bn_in(b, 2.15), 1.6, 2.6); bn_flat(b, bn_r, 4.75); } }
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
module bn_dip(way, a, b, m, half, low, T) { n = 24; P = concat([[-half, T + 9]], [for (i = [0 : n]) let (t = 2 * i / n - 1) [t * half, low + (T + 0.02 - low) * (1 - cos(180 * abs(t))) / 2]], [[half, T + 9]]);
    if (way == "x") translate([a, m, 0]) rotate([90, 0, 90]) linear_extrude(b - a) polygon(P); else translate([m, b, 0]) rotate([90, 0, 0]) linear_extrude(b - a) polygon(P); }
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
// a lying screw: a groove with upright sides, a bit deeper than half the shaft (it cannot climb out when the drawer is shut), the hole for its head, and a mark every 5 mm from under the head, every second one longer
module bn_lie_cut(x, y, top, d, L, head, hh, room) { w = d + 0.4; g = d / 2 + 0.3; hw = head + 0.4; hd = 0.3 + head / 2 + room; x1 = x + w / 2 + 0.7;
    module bed(w, l, y0, z) translate([0, y0, 0]) { translate([-w / 2, 0, -z]) cube([w, l, z]); hull() { translate([-w / 2, 0, -0.3]) cube([w, l, 0.1]); translate([-w / 2 - 0.4, -0.4, 0.1]) cube([w + 0.8, l + 0.8, 9]); } }
    translate([x, y, top]) { bed(w, L + 0.7, -0.1, g); bed(hw, hh + 0.6, -hh - 0.6, hd); }
    for (i = [1 : 1 : floor(L / 5 + 0.01)]) translate([x - w / 2 - 0.7 - (i % 2 == 0 ? 2.2 : 1.3), y + 5 * i - 0.3, top - 0.4]) cube([i % 2 == 0 ? 2.2 : 1.3, 0.6, 1]); }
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
module bn_cut(q, T) { k = q[0]; if (k == "hold") { bn_hold(q[1], q[2], q[3], q[4], q[5]); let (s = bn_hold_step(q[5], q[4])) { translate([q[8], q[10] - 3, q[5] - s]) cube([q[9] - q[8], q[2] - q[10] + 3, s + 9]); if (len(q) > 11) translate([q[9], q[12], q[11]]) rotate([90, 0, 0]) linear_extrude(q[12] - q[10] + 0.01) polygon([[-0.1, -0.5], [0.5, 0.1], [-0.1, 0.1]]); } } else if (k == "open") bn_open(q[1], q[2], q[3], q[4], q[5], T); else if (k == "lie") bn_lie_cut(q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8]); else if (k == "stand") bn_hole(["hole", q[1], q[2], q[3] + 0.4, q[4], 0], q[5]); if (k == "low") bn_low(q[1], q[2], q[3], q[4], q[5], T); else if (k == "grip") bn_grip(q[1], q[2], q[3], q[4]); else if (k == "shell") bn_shell(q[1], q[2], q[3], q[4], q[5], q[6], T); else if (k == "tub" && len(q) > 6 && q[6] > 0) bn_ribbed(q, T); else if (k == "tub") bn_tub(q[1], q[2], q[3], q[4], q[5], T); else if (k == "spout") bn_spout(q[1], q[2], q[3], q[4], q[5], T); else if (k == "clear") bn_clear(q[1], q[2], T);
// ---- grooves whose ends are broken like their sides, and the soft trough across them
module bn_run(x, y0, y1, za, d, T) { bn_lane(x, y0, y1, za, d, T); l = min(0.6, d / 6); c = T >= za ? d / 2 : sqrt(max(0, d * d / 4 - (za - T) * (za - T)));
    hull() { translate([x - c, y0, T - l]) cube([2 * c, y1 - y0, bn_e]); translate([x - c - l, y0 - l, T]) cube([2 * (c + l), y1 - y0 + 2 * l, 1]); } }
module bn_bend(x, y, d, L, S, z, T) { za = z + d / 2; bn_run(x, y - d / 2, y - d / 2 + L, za, d, T); translate([x, y, 0]) rotate(-90) bn_run(0, -d / 2, S - d / 2, za, d, T); }
module bn_trough(P, half, z0, z1, b, T) { q = min(2, z1 - z0); intersection() { bn_prism(b, bn_r - bn_wall, z0 - 1, T + 9);
    union() { for (i = [0 : len(P) - 2]) hull() for (p = [P[i], P[i + 1]]) translate([p[0], p[1], 0]) { for (a = [0, 30, 60, 90]) translate([0, 0, z0 + q * (1 - cos(a))]) cylinder(r = half - q * (1 - sin(a)), h = bn_e, $fn = bn_fn()); translate([0, 0, z1]) cylinder(r1 = half, r2 = half + T - z1, h = T - z1, $fn = bn_fn()); }
        for (i = [0 : len(P) - 2]) hull() for (p = [P[i], P[i + 1]]) translate([p[0], p[1], T - 0.01]) cylinder(r = half + T - z1, h = 1, $fn = bn_fn()); } } }
    if (k == "run") bn_run(q[1], q[2], q[3], q[4], q[5], T); else if (k == "bend") bn_bend(q[1], q[2], q[3], q[4], q[5], q[6], T); else if (k == "trough") bn_trough(q[1], q[2], q[3], q[4], q[5], T);
    if (k == "cell") bn_cell(q[1], q[2], q[3], q[4], q[5], T); else if (k == "hole") bn_hole(q, T); else if (k == "slot") bn_slot(q[1], q[2], q[3], q[4], T);
    else if (k == "groove") bn_lane(q[1], q[2], q[3], q[4], q[5], T); else if (k == "ell") bn_ell(q[1], q[2], q[3], q[4], q[5], q[6], T); else if (k == "band") bn_band(q[1], q[2], q[3], T);
    else if (k == "roll") bn_roll(q[1], q[2], q[3], q[4], q[5], T); else if (k == "poly") bn_poly(q[1], q[2], T); else if (k == "dip") bn_dip(q[1], q[2], q[3], q[4], q[5], q[6], T); }

// ---- what stands in a bin
// a comb seen from the front, i in from its outline: teeth with round tips, a wide mouth for each place
module bn_comb_2d(x0, x1, top, N, i) { offset(r = 0.6, $fn = 16) offset(delta = -0.6 - i) difference() { translate([x0 - 2, -2]) square([x1 - x0 + 4, top + 2]);
    for (n = N) let (w = n[1] / 2, b = n[2]) translate([n[0], b]) rotate(-n[4]) { if (n[3] == 1) { translate([0, w]) circle(r = w, $fn = 64); translate([-w, w]) square([2 * w, 99]); } else { let (r = min(w - 0.05, 1.2)) hull() { translate([w - r, r]) circle(r = r, $fn = 24); translate([r - w, r]) circle(r = r, $fn = 24); translate([-w, 99]) square([2 * w, 1]); } }
        if (n[4] == 0) let (t = top - b, l = min(1.2, w / 2)) polygon([[-w, t - l], [w, t - l], [w + l + 3, t + 3], [-w - l - 3, t + 3]]); } } }
module bn_comb(x0, x1, y, t, k, top, N) multmatrix([[1, 0, 0, 0], [k, 1, 0, y - k * x0], [0, 0, 1, 0], [0, 0, 0, 1]]) for (q = [[0, 0.4], [0.2, 0.2], [0.4, 0]]) translate([0, t / 2 - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0]) bn_comb_2d(x0, x1, top, N, q[1]);
// a thin wall by itself, its ends and its edges round; where it dips, it is a soft wave
module bn_fin_2d(a, b, top, low, i) { n = is_undef($bn_quick) ? 28 : 10; w = min(7, (b - a) / 5); r = min(3, top / 3); offset(r = r - i, $fn = 24) offset(delta = -r) union() { for (k = [0, 1]) translate([k == 0 ? a : b - w, -9]) square([w, top + 9]);
    polygon(concat([[a + w / 2, -9]], [for (k = [0 : n]) let (t = k / n) [a + w - 0.5 + t * (b - a - 2 * w + 1), low + (top - low) * pow((1 + cos(360 * t)) / 2, 0.8)]], [[b - w / 2, -9]])); } }
module bn_fin_wall(way, a, b, m, t, top, low) translate(way == "x" ? [0, m, 0] : [m, 0, 0]) rotate(way == "x" ? 0 : 90) for (q = [[0, 0.4], [0.2, 0.2], [0.4, 0]]) translate([0, t / 2 - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0]) bn_fin_2d(a, b, top, low, q[1]);
module bn_ring(x, y, d, t, top) translate([x, y, 0]) rotate_extrude($fn = 2 * bn_fn()) translate([d / 2, 0]) polygon([[0, -0.3], [t, -0.3], [t, top - 0.4], [t - 0.4, top], [0.4, top], [0, top - 0.4]]);
module bn_post(x, y, d, top) translate([x, y, 0]) rotate_extrude($fn = bn_fn()) polygon(concat([[0, -0.3], [d / 2, -0.3], [d / 2, top - 4]], [for (i = [1 : 6]) [d / 2 - 4 + 4 * cos(15 * i), top - 4 + 4 * sin(15 * i)]], [[0, top]]));
// a solid block from the ground up, also out of the feet (["block", x0, y0, x1, y1, top])
module bn_block(a) hull() { translate([a[1], a[2], -9]) cube([a[3] - a[1], a[4] - a[2], 8.7 + a[5]]); translate([a[1] + 0.3, a[2] + 0.3, -9]) cube([a[3] - a[1] - 0.6, a[4] - a[2] - 0.3, 9 + a[5]]); }
// everything free over a ledge along the back (l deep) and one along the right (e wide), from z up
module bn_open(c, r, e, l, z, T) intersection() { bn_flat(c, r, z, T + 1); union() { translate([c[0], c[3] - l, z]) cube([c[2] - c[0], l, T + 1 - z]); translate([c[2] - e, c[1], z]) cube([e, c[3] - c[1], T + 1 - z]); } }
module bn_deep(L) for (a = L[2]) if (a[0] == "block") bn_block(a);      // what stands in the feet too
module bn_hold(x, y, r, low, top) translate([x, y, 0]) { translate([0, 0, low]) cylinder(r = r, h = top + 9 - low, $fn = 48); translate([0, 0, top - 0.4]) cylinder(r1 = r, r2 = r + 0.6, h = 0.6, $fn = 48); }
// the same with waves for teeth: 45 degrees down from each crest into the notches
module bn_rail_2d(x0, x1, top, N, i) { offset(r = 1.8, $fn = 24) offset(delta = -1.8 - i) difference() { translate([x0 - 3, -3]) square([x1 - x0 + 6, top + 3]);
    for (n = N) let (w = n[1] / 2, b = n[2], r = min(w - 0.05, 0.5), t = n[3] == 1 ? b + w : max(b + r, top - 2.4)) { if (n[3] == 1) translate([n[0], b + w]) circle(r = w, $fn = 48); else hull() for (v = [-1, 1]) { translate([n[0] + v * (w - r), b + r]) circle(r = r, $fn = 24); translate([n[0] + v * (w - 0.05), t]) circle(r = 0.05, $fn = 8); }
        translate([n[0], t]) polygon([[-w, 0], [w, 0], [w + 40, 40], [-w - 40, 40]]); } } }
module bn_rail(x0, x1, y, t, k, top, N) multmatrix([[1, 0, 0, 0], [k, 1, 0, y - k * x0], [0, 0, 1, 0], [0, 0, 0, 1]]) for (q = [[0, 0.4], [0.2, 0.2], [0.4, 0]]) translate([0, t / 2 - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0]) bn_rail_2d(x0, x1, top, N, q[1]);
// a flat shape standing up to z, its upper edge broken
module bn_stand(z0, z) { translate([0, 0, z0]) linear_extrude(z - 0.4 - z0) children(); translate([0, 0, z - 0.41]) linear_extrude(0.21) offset(delta = -0.2) children(); translate([0, 0, z - 0.21]) linear_extrude(0.21) offset(delta = -0.4) children(); }
module bn_low_wall(P, t, top) bn_stand(-0.3, top) for (i = [0 : len(P) - 2]) hull() for (p = [P[i], P[i + 1]]) translate(p) if (P[i][1] == P[i + 1][1] && len(P) == 2) square([0.02, t], center = true); else circle(d = t, $fn = 24);
module bn_steps_wall(S, y0, dp, t) { n = len(S); module side(i) translate([S[i][1] - 0.4, S[i][2] - t]) square([1.2, S[i + 1][2] - S[i][2] + t]);
    for (i = [0 : n - 1]) let (q = S[i], top = q[3]) intersection() { translate([q[0] - 0.4, q[2], 0]) rotate([90, 0, 90]) linear_extrude(q[1] - q[0] + 0.8) polygon(concat([[0, -0.3], [0, top], [-dp - t, top]], dp > 0 ? [[-dp - t, top - 1.2], [-t, max(0, top - 1.2 - dp)]] : [], [[-t, -0.3]]));
        bn_stand(-0.4, top) translate([q[0] - 0.4, q[2] - dp - t]) square([q[1] - q[0] + 0.8, dp + t]); }
    if (n > 1) for (i = [0 : n - 2]) bn_stand(-0.3, min(S[i][3], S[i + 1][3])) side(i); }
module bn_rest(x, y, L, d, z, top, w, lb) { r = min(22, L - 10) / 2; difference() { bn_stand(-0.3, top) for (b = [[y - 1.6 - lb, y + L / 2 - r], [y + L / 2 + r, y + L + 2]]) translate([x - w / 2, b[0]]) offset(r = 1.5, $fn = 24) offset(delta = -1.5) square([w, b[1] - b[0]]); bn_run(x, y - 0.6, y + L + 0.7, z + d / 2, d, top); } }
// drills: thin walls with pointed windows, which print without supports. Under a place, up to z
module bn_window(x, half, z, y0, y1) { a = min(half, z - 0.8); if (a > 1.5) translate([x, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon([[-a, 0.8], [a, 0.8], [a, z - a], [0, z], [-a, z - a]]); }
function bn_gaps(X, i) = min([4.6, for (j = [i - 1, i + 1]) if (j >= 0 && j < len(X)) abs(X[j] - X[i]) / 2 - 1.5]);
// a wave with steep sides: a thing lies in it up to its edge. N: [x, width, bottom, 1: round]
module bn_wave_2d(x0, x1, top, N, i) { offset(r = 0.5, $fn = 16) offset(delta = -0.5 - i) difference() { translate([x0 - 1.1, -3]) square([x1 - x0 + 2.2, top + 3]);
    for (n = N) let (w = n[1] / 2, b = n[2], r = min(w - 0.05, 0.5), t = n[3] == 1 ? b + w : max(b + r, top - 2.4), g = n[3] == 1 ? 1.7 : 1) { if (n[3] == 1) translate([n[0], b + w]) circle(r = w, $fn = 48); else hull() for (v = [-1, 1]) { translate([n[0] + v * (w - r), b + r]) circle(r = r, $fn = 24); translate([n[0] + v * (w - 0.05), t]) circle(r = 0.05, $fn = 8); }
        translate([n[0], t]) polygon([[-w, 0], [w, 0], [w + 30 / g, 30], [-w - 30 / g, 30]]); } } }
module bn_wave(x0, x1, y, t, k, top, N) { X = [for (n = N) n[0]]; multmatrix([[1, 0, 0, 0], [k, 1, 0, y - k * x0], [0, 0, 1, 0], [0, 0, 0, 1]]) difference() { for (q = [[0, 0.4], [0.2, 0.2], [0.4, 0]]) translate([0, t / 2 - q[0], 0]) rotate([90, 0, 0]) linear_extrude(t - 2 * q[0]) bn_wave_2d(x0, x1, top, N, q[1]);
    for (i = [0 : len(N) - 1]) bn_window(X[i], min(bn_gaps(X, i), x1 - 1 - X[i]), N[i][2] - 2, -9, 9); } }
// the steps behind them. S: [x0, x1, y, top, x of the thing, window up to]
module bn_fence_2d(S, t, top) { n = len(S); for (i = [0 : n - 1]) let (q = S[i]) { if (q[3] == top) translate([q[0] - 0.4, q[2] - t]) square([q[1] - q[0] + 0.8, t]);
    if (i < n - 1 && min(q[3], S[i + 1][3]) == top) translate([q[1] - 0.4, min(q[2], S[i + 1][2]) - t]) square([1.2, abs(S[i + 1][2] - q[2]) + t]); } }
module bn_fence(S, t) { a = max([for (q = S) q[3]]); b = min([for (q = S) q[3]]); difference() { union() { bn_stand(-0.3, a) bn_fence_2d(S, t, a); if (b < a) bn_stand(-0.3, b) bn_fence_2d(S, t, b); } for (q = S) bn_window(q[4], min(4.6, q[1] - q[4] - 1.6, q[4] - q[0] - 1.6), q[5], q[2] - t - 1, q[2] + 1); } }
// the gauge: a block with a square hole for each size. V: [x0, x1, middle, front, width, bottom, width and height of a little way out at the bottom]
module bn_gauge(V, y, top) difference() { bn_stand(-0.3, top) for (v = V) translate([v[0], y]) square([v[1] - v[0] + 0.01, v[3] + v[4] + 1.2 - y]);
    for (v = V) { translate([v[2] - v[4] / 2, v[3], v[5]]) cube([v[4], v[4], 99]); hull() for (q = [[0, -0.5], [0.5, 0]]) translate([v[2] - v[4] / 2 - q[0], v[3] - q[0], top + q[1]]) cube([v[4] + 2 * q[0], v[4] + 2 * q[0], 0.01]);
        if (v[6] > 0) let (a = v[6] / 2) translate([v[2], v[3] + v[4] + 9, v[5]]) rotate([90, 0, 0]) linear_extrude(9.1) polygon([[-a, 0], [a, 0], [a, max(0.4, v[7] - a)], [0, max(0.4, v[7] - a) + a], [-a, max(0.4, v[7] - a)]]); } }
module bn_rim(V) for (v = V) translate([v[0], v[1] + v[2] / 2]) difference() { offset(r = 0.6, $fn = 16) square(v[2] + 1.0, center = true); square(v[2] + 1.0, center = true); }
// where the shank comes down
module bn_seat(x0, x1, y0, y1, z) bn_stand(-0.3, z) translate([x0, y0]) square([x1 - x0, y1 - y0]);
// what stands on the floor there: the feet under it stay solid
module bn_slab(r) translate([r[0], r[1]]) square([r[2] - r[0], r[3] - r[1]]);
module bn_add_2d(a) { k = a[0]; if (k == "wave") let (h = a[4] / 2 + 0.3) polygon([for (q = [[a[1] - 9, -h], [a[2] + (a[8] == 1 ? 1 : 9), -h], [a[2] + (a[8] == 1 ? 1 : 9), h], [a[1] - 9, h]]) [q[0], a[3] + a[5] * (q[0] - a[1]) + q[1]]]);
    else if (k == "fence") { S = a[1]; n = len(S); for (q = S) translate([q[0] - 0.6, q[2] - a[2] - 0.3]) square([q[1] - q[0] + 1.2, a[2] + 0.6]); if (n > 1) for (i = [0 : n - 2]) translate([S[i][1] - 0.7, min(S[i][2], S[i + 1][2]) - a[2]]) square([1.8, abs(S[i + 1][2] - S[i][2]) + a[2]]); }
    else if (k == "gauge") for (v = a[1]) translate([v[0] - 0.3, a[2]]) square([v[1] - v[0] + 0.6, v[3] + v[4] + 1.5 - a[2]]); else if (k == "seat") translate([a[1], a[3]]) square([a[2] - a[1], a[4] - a[3]]); else if (k == "ground") bn_slab(a[1]); else if (k == "mark" && a[3] == 1) offset(delta = 0.4) polygon(a[1]); else if (k == "rail") polygon([for (q = [[a[1] - 9, -1], [a[2] + 9, -1], [a[2] + 9, 1], [a[1] - 9, 1]]) [q[0], a[3] + a[5] * (q[0] - a[1]) + q[1] * (a[4] / 2 + 0.6)]]);
    else if (k == "wall") for (i = [0 : len(a[1]) - 2]) hull() for (p = [a[1][i], a[1][i + 1]]) translate(p) square(a[2] + 1.2, center = true); else if (k == "rest") translate([a[1] - a[7] / 2 - 0.6, a[2] - 2.2 - a[8]]) square([a[7] + 1.2, a[3] + a[8] + 5]);
    else if (k == "steps") { S = a[1]; n = len(S); for (q = S) translate([q[0] - 1, q[2] - a[4] - 0.6]) square([q[1] - q[0] + 2, a[4] + 1.2]); if (n > 1) for (i = [0 : n - 2]) translate([S[i][1] - 1, S[i][2] - a[4]]) square([2.4, S[i + 1][2] - S[i][2] + a[4]]); } }
module bn_add(a) { k = a[0]; if (k == "wave") bn_wave(a[1], a[2], a[3], a[4], a[5], a[6], a[7]); else if (k == "fence") bn_fence(a[1], a[2]); else if (k == "gauge") bn_gauge(a[1], a[2], a[3]); else if (k == "seat") bn_seat(a[1], a[2], a[3], a[4], a[5]); else if (k == "rail") bn_rail(a[1], a[2], a[3], a[4], a[5], a[6], a[7]); else if (k == "wall") bn_low_wall(a[1], a[2], a[3]); else if (k == "steps") bn_steps_wall(a[1], a[2], a[3], a[4]); else if (k == "rest") bn_rest(a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8]); else if (k == "mark" || k == "rim" || k == "ground") { }      // pictures, drawn with the words
    else if (a[0] == "block") bn_block(a); else if (a[0] == "side") rotate(90) bn_ledge(a[1], a[2], -a[3], 1, a[4], a[5], a[6]); else if (a[0] == "comb") bn_comb(a[1], a[2], a[3], a[4], a[5], a[6], a[7]); else if (a[0] == "fin") bn_fin_wall(a[1], a[2], a[3], a[4], a[5], a[6], a[7]); else if (a[0] == "ring") bn_ring(a[1], a[2], a[3], a[4], a[5]); else if (a[0] == "post") bn_post(a[1], a[2], a[3], a[4]); else bn_ledge(a[1], a[2], a[3], a[4], a[5], a[6], len(a) > 7 ? a[7] : bn_ledge_t); }
// the label ledge: 1.2 thick at its edge, then down to the wall at 45 degrees
bn_ledge_t = 1.2;
module bn_ledge(x0, x1, y, s, dp, top, t = bn_ledge_t) translate([x0 - 0.6, y, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0 + 1.2) scale([s, 1]) polygon([[-0.6, top], [dp - 0.3, top], [dp, top - 0.3], [dp, top - t], [max(-0.6, dp - (top - t + 0.3)), max(-0.3, top - t - dp - 0.6)], [-0.6, -0.3]]);

// ---- words and symbols
include <bins_symbols.scad>
function bn_fit(t, x, y) = let (m = textmetrics(t, size = 10, font = bn_font)) min(y, 10 * x / max(m.size.x, 0.1), 7);
// one size for all words of a bin, unless a word is too long for its place
function bn_size_of(q) = let (a = q[6] == 0 ? q[3] : q[4], b = q[6] == 0 ? q[4] : q[3], m = search("|", q[5]), i = len(m) > 0 ? m[0] : -1, w = i < 0 ? q[5] : bn_part(q[5], i + 1, len(q[5]))) w == "" ? 99 : i < 0 ? bn_fit(w, a, b) : bn_fit(w, a - min(b, 8) - 2, b * 0.8);
module bn_word(q, most = 99) translate([q[0], q[1]]) rotate(q[6]) { a = q[6] == 0 ? q[3] : q[4]; b = q[6] == 0 ? q[4] : q[3]; t = q[5]; m = search("|", t); i = len(m) > 0 ? m[0] : -1;      // "spoon|Spoons": a symbol, then words
    if (i < 0) bn_text(t, a, b, most); else { sym = bn_part(t, 0, i); w = bn_part(t, i + 1, len(t)); h = min(b, 8); if (w == "") bn_symbol(sym, min(h, a)); else { s = min(most, bn_fit(w, a - h - 2, b * 0.8)); x = textmetrics(w, size = s, font = bn_font).size.x; translate([-(x + 2) / 2, 0]) bn_symbol(sym, h); translate([(h + 2) / 2, 0]) bn_text(w, a - h - 2, b * 0.8, most); } } }
function bn_part(t, a, b) = a >= b ? "" : str(t[a], bn_part(t, a + 1, b));
module bn_text(t, x, y, most = 99) if (t != "") text(t, size = min(most, bn_fit(t, x, y)), font = bn_font, halign = "center", valign = "center");

// ---- together
// the solid shape between the floor and the block's top, without any foot. O: outline, r: its corners
function bn_late(c) = c[0] == "dip" || c[0] == "lie" || c[0] == "stand" || c[0] == "hold";      // cut out of the ledges and combs too
// what stands under it (children: the feet, when a compartment goes down into them) is cut in the same step: a second cut along the same faces leaves slivers
module bn_body(L, O, r, under) { T = L[0]; difference() {
        union() { difference() { union() { children(); bn_prism(O, r, -under, T - 0.4); hull() { bn_flat(O, r, T - 0.42); bn_flat(O, r, T - 0.41); bn_flat(bn_in(O, r > 1 ? 0.3 : 0), max(r - 0.3, 0.1), T - bn_e); } } for (c = L[1]) if (!bn_late(c)) bn_cut(c, T); }
            intersection() { bn_prism(O, r, -0.3, T); for (a = L[2]) bn_add(a); } intersection() { union() { children(); bn_prism(O, r, -under, T); } bn_deep(L); } }
        for (c = L[1]) if (bn_late(c)) bn_cut(c, T); } }
// a measure as long as the screw: from the outside of one end mark to the outside of the other, with a gap at every 5 mm
module bn_length_line(l) { for (x = [0, l - 0.8]) translate([x, 0]) square([0.8, 1.6]); for (i = [0 : ceil(l / 5 - 0.01) - 1]) let (a = 5 * i + (i > 0 ? 0.35 : 0), b = min(l, 5 * i + 5) - (5 * i + 5 < l - 0.01 ? 0.35 : 0)) translate([a, 0.4]) square([b - a, 0.8]); }
module bn_words(L, z0, z1, low = 0) {      // low: no text on a floor goes deeper than this (0: as deep as the others)
     S = [for (t = L[3]) if (t[5] != "") bn_size_of(t)]; m = len(S) > 0 ? max(3.4, min(S)) : 0; for (t = L[3]) if (t[5] != "") let (a = low > 0 && t[2] < 2 ? max(z0, -low) : z0) translate([0, 0, t[2] + a]) linear_extrude(z1 - a) bn_word(t, m); if (len(L) > 7) for (q = L[7]) if (is_num(q[0])) translate([q[0], q[1], q[2] + z0]) linear_extrude(z1 - z0) bn_length_line(q[3]); 
    for (a = L[2]) if (a[0] == "mark") let (b = low > 0 && a[2] < 2 ? max(z0, -low) : z0) translate([0, 0, a[2] + b]) linear_extrude(z1 - b) offset(r = 0.4, $fn = 16) offset(delta = -0.4) polygon(a[1]);
    for (a = L[2]) if (a[0] == "rim") translate([0, 0, a[2] + z0]) linear_extrude(z1 - z0) bn_rim(a[1]); }
// style: "raised", "engraved", "color" (flush, in a second color), "none". what: "all", "body" (without raised or colored words), "words"
module bn_marked(L, style, what, low = 0) {
    if (what != "words") difference() { children(); if (style == "engraved") bn_words(L, -bn_ink_deep, 1, low); else if (style == "color" && what == "body") bn_words(L, -bn_ink, 1); }
    if (what != "body" && style == "raised") bn_words(L, -bn_e, bn_ink); else if (what == "words" && style == "color") bn_words(L, -bn_ink, 0); }
// hollow feet: a pocket in each one, 1.2 of wall round it and 0.8 under it; solid under all walls and combs. z: 0 is the floor
module bn_light(w, d, L) intersection() {
    for (i = [0 : w - 1], k = [0 : d - 1]) translate([i * bn_gu, k * bn_gu, -bn_floor]) let (b = bn_out(1, 1), a = 1.2) { hull() { bn_flat(bn_in(b, 2.95 + a), 1, 0.8); bn_flat(bn_in(b, 2.15 + a), 1.8, 1.6); bn_flat(bn_in(b, 2.15 + a), 1.8, 2.6); }
        hull() { bn_flat(bn_in(b, 2.15 + a), 1.8, 2.59); bn_flat(bn_in(b, a), bn_r - a, 4.75); } hull() { bn_flat(bn_in(b, a), bn_r - a, 4.74); bn_flat(bn_in(b, a), bn_r - a, bn_floor + 0.02); } }
    translate([0, 0, -9]) linear_extrude(9.02) offset(r = 2, $fn = 24) offset(delta = -2) difference() { for (c = L[1]) if (c[0] == "cell") polygon(bn_rect(bn_in(c[1], 1), 2)); else if (c[0] == "tub" && c[2] == 0) polygon(bn_rect([c[1][0] + c[4][0][0], c[1][1] + c[4][1][0], c[1][2] - c[4][2][0], c[1][3] - c[4][3][0]], 2)); for (a = L[2]) if (a[0] == "ledge") let (e = a[5] - (a[6] - (len(a) > 7 ? a[7] : bn_ledge_t) + 0.3) + 0.4) if (e > 0) polygon(bn_rect([a[1] - 9, min(a[3] - a[4] * 9, a[3] + a[4] * e), a[2] + 9, max(a[3] - a[4] * 9, a[3] + a[4] * e)], 0.1));
        for (a = L[2]) bn_add_2d(a);
        for (a = L[2]) if (a[0] == "comb") polygon([for (q = [[a[1] - 9, -1], [a[2] + 9, -1], [a[2] + 9, 1], [a[1] - 9, 1]]) [q[0], a[3] + a[5] * (q[0] - a[1]) + q[1] * (a[4] / 2 + 0.6)]]); } }

// ---- the drawers' click-in labels on a bin's ledge: same plates, same fit (lib/labels.scad has to be there). The label slides in from behind, before the things or the next bin are in its way.
// One for each compartment at the back of a plain bin, one in the middle of the front ledge of tools and knives; two widths, as on wide and on narrow drawers. All others get raised text.
module bn_spot(q, T) translate([q[0], q[1], T - lbl_d]) let ($lbl_w = q[2]) children();
module bn_spot_cut(kind) { w = lbl_w() + 2 * fit; h = 14.5;
    lbl_dovetail(w, lbl_d + 1, 0, h, 0); intersection() { lbl_dovetail(w, lbl_d + 1, -lbl_lip, 1, 0); lbl_lip_clip(lbl_lip_g); }
    hull() { lbl_dovetail(w, lbl_d + 1, 11, 11 + eps, 0); lbl_dovetail(w + 2, lbl_d + 1, 12.5, 12.5 + eps, 0); }
    linear_extrude(lbl_d + 1) hull() { for (s = [-1, 1]) translate([s * 6, -1.6]) circle(r = 2, $fn = 32); for (s = [-1, 1]) translate([s * 7, -6]) square(2, center = true); translate([-8, -0.5]) square([16, 0.5 + eps]); } }
module bn_spot_add() for (s = [-1, 1]) translate([s * lbl_ridge_x(), 0, -eps]) lbl_ridge(lbl_ridge_len(), label_detent + eps, lbl_detent_y);

// u: height in units of 7 mm, 0: as low as the things allow. lip: another bin can stand on it
function bn_bin_plan(kind, P, w, d, u) = let (h = u > 0 ? bn_unit_h(kind, u, bn_get(kind, P, "lip") > 0) : bn_kind_h(kind, P)) bn_plan(kind, P, bn_room(w, d), h);
// style "click": the ledge has a holder for the drawers' labels. what: "all", "body" (without raised or colored words), "words", "labels" (the plates, flat for printing)
module bn_bin(kind, P0, w, d, u = 0, lip = false, style = "raised", what = "all", front = "") {
    P = bn_answers(kind, P0, style, lip); L0 = bn_bin_plan(kind, P, w, d, u); T = L0[0]; O = bn_out(w, d); H = T + bn_floor; full = lip ? 7 * ceil((H - 0.01) / 7) : H; S = bn_clicks(kind, style, lip) && T >= 9 ? [for (q = bn_spots(kind, L0, w, d)) if (q[2] > 0) q] : [];
    L = len(S) == 0 ? L0 : [L0[0], L0[1], [for (a = L0[2]) a[0] == "ledge" ? concat([for (i = [0 : 6]) a[i]], [3.2]) : a], [for (t = L0[3]) if (kind == "plain" && !(t[1] > d * bn_gu - 20 && bn_label_w(t[3] + 3) > 0)) t]];
    look = style == "click" ? "engraved" : style;
    light = bn_get(kind, P, "light") > 0 && bn_has(bn_can_light, kind);
    deep = len([for (c = L[1]) if (c[0] == "shell" || c[0] == "tub" && c[2] < 0 || c[0] == "hold" || c[0] == "stand" && c[4] < 0) 0]) > 0;      // a compartment, or the hole for a screw, goes down into the feet
    module shape() { if (what == "words") translate([0, 0, bn_floor]) bn_marked(L, look, what); else difference() { union() { if (!deep) bn_feet(w, d); translate([0, 0, bn_floor]) bn_marked(L, look, what) bn_body(L, O, bn_r, bn_floor - 4.75 + bn_e) if (deep) translate([0, 0, -bn_floor]) bn_feet(w, d); } if (light) translate([0, 0, bn_floor]) bn_light(w, d, L); }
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
    bn_marked(L, style, what, bn_ink) bn_body(L, [o[0], o[1], w * bn_gu - o[2], d * bn_gu - o[3]], 0.1, 0.3); }
// the things themselves, for pictures and tests
module bn_things(L) for (q = L[4]) if (q[0] == "box") bn_lean(q[2], q[4]) bn_prism(q[1], min(1, (q[1][2] - q[1][0]) / 4), q[2], q[2] + q[3]); else if (q[0] == "cyl") translate([q[1], q[2], q[3]]) linear_extrude(q[5]) difference() { bn_hole_2d(q[4], q[6]); if (len(q) > 7) circle(d = q[7], $fn = 48); }
    else if (q[0] == "ycyl") translate([q[1], q[3], q[4]]) rotate([90, 0, 0]) cylinder(d = q[5], h = q[3] - q[2], $fn = 48); else if (q[0] == "tilt") translate([q[1], q[2], q[4]]) rotate([0, q[7], 0]) translate([-q[5] / 2, 0, q[8]]) cube([q[5], q[3] - q[2], q[6]]);
    else translate([q[1], q[3], q[4]]) rotate([0, 90, 0]) linear_extrude(q[2] - q[1]) difference() { circle(d = q[5], $fn = 64); if (len(q) > 6) circle(d = q[6], $fn = 48); }
