// What a drawer's bottom looks like inside: Gridfinity pockets, flat, round lanes, or compartments. Included by gridfinidrawer.scad after lib/joints_drawer.scad.
// Only the inside changes. The outline, the hooks, the blocks and the words underneath are those of the Gridfinity floor, so every bottom fits the same four walls and can
// be changed later, and the keys work as before.
//   the plate     closes the hooks' slots from above with 0.8 (bt_least()), thicker for heavy things (flat_floor_thickness). Two skins and infill: stiff for little filament
//   the rim       a Gridfinity pocket's edge: 2.15 wide, its upper end slanting out to the walls at the floor's full height; the blocks are rooted in it
// Things lie on the plate, bt_top().
bt_names = concat(["gridfinity", "flat", "pencils", "thin_markers", "markers", "pens", "dividers", "things"]);
bt_rim = 2 + 0.15;                      // (sums, so that the page does not take these for settings)
function bt_i() = is_undef($drawer_index) ? 0 : $drawer_index;
function bt_kind_of(i) = du_lw(i) ? (i < len(drawer_bottoms) && (drawer_bottoms[i] == "flat" || drawer_bottoms[i] == "dividers") ? drawer_bottoms[i] : "gridfinity") :      // (lib/low_drawer.scad)
     i < len(drawer_bottoms) && len(search([drawer_bottoms[i]], bt_names)) > 0 && search([drawer_bottoms[i]], bt_names)[0] != [] ? drawer_bottoms[i] : drawer_bottom;
function bt_things() = bt_kind_of(bt_i()) == "things";                      // bins as part of the bottom: a flat one, and lib/bins_drawer.scad on it
function bt_kind() = bt_things() ? "flat" : bt_kind_of(bt_i());
function bt_grid() = bt_kind() == "gridfinity";
function bt_least() = xd_h + xd_air + 0.8;                        // the plate's least thickness
function bt_t() = min(max(bt_least(), ceil(flat_floor_thickness / 0.2 - 0.01) * 0.2), floor_t - df_z0 - 1.2);
function bt_top() = df_z0 + bt_t();
// ---- compartments: [[lines across the width, mm from the left], [lines across the depth, mm from the front], walls taken out]
// A plain number instead of a list: that many equal parts, whatever the drawer's size. [3, 2, ""] is three beside each other, two deep. artifact/bottoms.js has the same rules.
// The last is a text of 0 and 1, one for every piece of wall between two crossings, 1: taken out. First the walls from front to back (line by line from the left, each from the
// front), then those from left to right (line by line from the front, each from the left). Shorter: the rest stay.
bt_gap = 0.3;                           // from the compartments' walls to the drawer's
bt_min = 20;                            // least room between two lines
bt_cove = 3; bt_corner = 3; bt_scoop = 12;
function bt_even(n, len) = n > 1 ? [for (i = [1 : n - 1]) round(i * len / n)] : [];
function bt_usual() = [grid_width, max(1, round(grid_depth / 2)), ""];
function bt_layout() = let (i = bt_i(), L = i < len(divider_layouts) ? divider_layouts[i] : []) is_list(L) && len(L) > 1 ? L : bt_usual();
function bt_lines(q, len) = let (a = is_num(q) ? bt_even(min(q, floor(len / bt_min)), len) : q) concat([0], [for (v = a) if (is_num(v) && v >= bt_min && v <= len - bt_min) v], [len]);      // (their order and distances: the page sees to it)
function bt_wall_h() = let (h = side_z1() - bt_top()) divider_height > 0 ? min(h, max(10, divider_height)) : h;      // level with the drawer's sides, or lower
function bt_wt(H = bt_wall_h()) = H > 70 ? 2.4 : H > 35 ? 1.6 : 1.2;
function bt_out(L, i) = len(L) > 2 && i < len(L[2]) && L[2][i] == "1";
// what stands on the plate at height z over it: walls, and behind each wall from left to right, and behind the drawer's front, a curve to slide small things up on
// front: where the inside begins behind the drawer's front at this height; H: the walls' height
module bt_solid(L, z, front, H = bt_wall_h()) { f = is_undef(front) ? bt_in(bt_top() + z) : front; e0 = is_undef(front) || ol_() ? 0 : 0.42;      // (a low drawer with sliders: no feather edge in front of its front)
    X = bt_lines(L[0], gw); Yl = bt_lines(L[1], gd); nx = len(X) - 1; ny = len(Yl) - 1; w = bt_wt(H) / 2; far = 30;
    if (nx > 1) for (i = [1 : nx - 1], j = [0 : ny - 1]) if (!bt_out(L, (i - 1) * ny + j)) translate([X[i] - w, Yl[j] - (j == 0 ? far : w)]) square([2 * w, Yl[j + 1] - Yl[j] + (j == 0 ? far : w) + (j == ny - 1 ? far : w)]);
    for (j = [0 : ny - 1], i = [0 : nx - 1]) if (j == 0 || !bt_out(L, (nx - 1) * ny + (j - 1) * nx + i)) let (R = divider_scoops ? min(bt_scoop, 0.6 * H, 0.5 * (Yl[j + 1] - Yl[j])) : 0, s = z < R ? R - sqrt(R * R - (R - z) * (R - z)) : 0,
        a = i == 0 ? -far : X[i] - w, b = i == nx - 1 ? gw + far : X[i + 1] + w, c = j == 0 ? -far : Yl[j] - w, e = j == 0 ? (s > e0 ? f + s : -far + 1) : Yl[j] + w + s) translate([a, c]) square([b - a, e - c]);
}
function bt_in(z) = z >= floor_t ? bt_gap : max(0, min(bt_rim, floor_t - z));        // the inner edge of rim or wall ends at height z
module bt_open(L, z, front, H = bt_wall_h()) offset(r = bt_corner, $fn = vl ? 12 : 32) offset(delta = -bt_corner) difference() { translate([-25, -25]) square([gw + 50, gd + 50]); bt_solid(L, z, front, H); }
module bt_inside(i) translate([i, i]) square([gw - 2 * i, gd - 2 * i]);
// layer by layer, 0.2 each: where the curves end it is walls only
module bt_dividers() { L = bt_layout(); H = bt_wall_h(); dz = vl ? 1 : 0.2; top = min(H, max(bt_cove, divider_scoops ? bt_scoop : 0, floor_t - bt_top()));
    for (z = [0 : dz : top - 0.01]) let (h = min(dz, top - z), c = z < bt_cove ? bt_cove - sqrt(bt_cove * bt_cove - (bt_cove - z) * (bt_cove - z)) : 0, i = bt_in(bt_top() + z + h))
        translate([0, 0, bt_top() + z - 0.01]) linear_extrude(h + 0.01) difference() { bt_inside(bt_top() + z + h > floor_t ? bt_gap : 0); offset(delta = -c) intersection() { bt_inside(i); bt_open(L, z); } }
    if (H > top) translate([0, 0, bt_top() + top - 0.01]) linear_extrude(H - top + 0.01) difference() { bt_inside(bt_gap); bt_open(L, top + 99); }
}
// ---- the plate with its rim, and what stands on it
module bt_plate() difference() {
    translate([0, 0, df_z0]) cube([gw, gd, floor_t - df_z0]);
    let (a = bt_top(), b = floor_t - bt_rim, r = 3) hull() {
        if (b > a) { translate([0, 0, a]) linear_extrude(0.01) translate([bt_rim, bt_rim]) rounded_square([gw - 2 * bt_rim, gd - 2 * bt_rim], r); translate([bt_rim, bt_rim, b]) linear_extrude(0.01) rounded_square([gw - 2 * bt_rim, gd - 2 * bt_rim], r); }
        else let (i = floor_t - a) translate([i, i, a]) linear_extrude(0.01) rounded_square([gw - 2 * i, gd - 2 * i], r);
        translate([0, 0, floor_t]) linear_extrude(1) rounded_square([gw, gd], r + 0.5);
    }
}
module bt_body() {
    bt_plate();
    k = bt_kind();
    if (bt_things()) bn_all_fixed();
    if (k == "dividers") bt_dividers();
    else if (k != "flat") let (i = search([k], bt_names)[0] - 2, r = bt_rim) intersection() {
        translate([r, r, bt_top()]) bl_lanes(i, gw - 2 * r, gd - 2 * r);
        translate([0, 0, bt_top() - 1]) cube([gw, gd, 40]); }
}
include <bottom_lanes.scad>
