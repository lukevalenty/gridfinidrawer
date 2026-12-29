// What lib/labels.scad wants to know about a drawer front, for files that use the click-in labels without a cabinet (gridfinity_bins.scad).
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
/* [Hidden] */
eps = 0.01; fit = 0.15; gw = 336; vl = false; face_t = 8.9; face_chamfer = 2; num_drawers = 1; only_drawer = -1;
function ol_() = false; function th_() = false; function hs() = "none"; function face_h() = 60; function hd_zone_centre() = 0; function drawer_units(k) = 6; function lbl_none() = false;
module rounded_square(size, r) translate([r, r]) offset(r = r) square([size[0] - 2 * r, size[1] - 2 * r]);
include <labels.scad>
