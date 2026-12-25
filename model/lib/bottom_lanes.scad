// Round lanes for pencils, pens and markers, lying from front to back on a flat floor. Included by lib/bottoms.scad, and the only place that knows the lanes' shape:
// another front or groove goes in here and nothing else changes. Called with
//   k: 0 pencils, 1 thin markers, 2 markers, 3 pens; w, d: the room between the floor's rims; z: up from the flat floor (0)
// Everything stays above z = 0: below it are the hooks' slots.
// The groove (radius, depth) is that of the one-layer pencil drawers, lib/one_layer_round.scad: shallower ones let things roll over in a cabinet that is carried.
//          thickest, room for one, radius, depth, open section in front
bl_tab = concat([[7.6, 7.7, 3.8, 2.6, 22], [10.5, 10.7, 5.3, 3.8, 26], [18.3, 18.6, 9.3, 6.0, 30], [12.0, 12.8, 6.1, 4.4, 28]]);
bl_cr = 0 + 0.3;                            // round on the crests
function bl_n(k, w) = max(1, floor(w / bl_tab[k][1] + 0.001));
module bl_section(n, p, R, h) let (a1 = acos((R - h) / R), m = 14) offset(r = bl_cr, $fn = 24) offset(delta = -bl_cr) polygon(concat([[-3, -3], [-3, h]],
    [for (i = [0 : n - 1], j = [0 : 2 * m]) let (a = a1 * (j / m - 1)) [(i + 0.5) * p + R * sin(a), R - R * cos(a)]], [[n * p + 3, h], [n * p + 3, -3]]));
module bl_lanes(k, w, d) let (t = bl_tab[k], n = bl_n(k, w), p = w / n, h = t[3], ya = t[4]) intersection() {
    translate([0, d, 0]) rotate([90, 0, 0]) linear_extrude(d - ya) bl_section(n, p, t[2], h);
    // the front ends: 45 degrees up from the open section, rounded where the things bear on them
    rotate([90, 0, 90]) linear_extrude(w) intersection() { offset(r = 1.2, $fn = 48) offset(delta = -1.2) polygon([[ya, -9], [ya, 0], [ya + h, h], [ya + h, 40], [d + 20, 40], [d + 20, -9]]); translate([0, -0.01]) square([d, 40]); }
}
