// The floor base: a ring that a cabinet stands on when it stands on the floor. Included by gridfinidrawer.scad after the feet; the cabinet does not change.
//
// EXPERIMENTAL, not printed yet.
//
//   SIDES   right under the cabinet's walls, all the way to the front edge. The weight goes wall -> bottom panel -> side of the base -> foot -> floor, straight down, also when a
//           drawer is open and nearly all of it comes to the front edge. So a base never makes a cabinet tip more easily because of the room for toes.
//   FRONT   the kickboard stands back by fb_toe between the sides. It is measured from the grid, so in a row all kickboards make one line, also with cabinets of other depths.
//   TOP     the same hollows as a cabinet's top: the cabinet's feet go in, panel lies on panel. Lift it straight up to take it off. Front and back ledge stand 0.4 lower and carry nothing.
//   ROW     one base for every cabinet of the bottom row. The keys between the cabinets hold the row, so the bases need no joint of their own and their sides stay closed; the ledge
//           keeps those keys in like a table does. A base is 0.1 mm narrower on each side, so it never pushes a row apart.
//   FEET    four, pushed in from below: they stand on the floor, not the long edges, so it does not rock on a floor that is a little uneven. Thin shims go between foot and base.
//           Rubber when the cabinet's own feet are, else plastic. They print standing on one end: their springs bend within the layers.
//   PRINT   as it stands, no supports: every ledge has a 45 degree slope under it, every slot for a foot a pointed roof. A base is no larger than its cabinet's bottom, so it fits every
//           printer that prints that.
//
// PARAMS-BEGIN
/* [Floor base] */
// EXPERIMENTAL, not printed yet. For a cabinet that stands on the floor: a base with room for your toes. low: 40 mm high, high: 60 mm. It needs the cabinet's feet
floor_base = "none"; // [none:None (table or shelf), low:Low (40 mm), high:High (60 mm)]
// PARAMS-END
fb_toe = 35;                            // from the cabinet's front edge back to the kickboard (with walls of 7.5 mm)
fb_h = floor_base == "low" ? 40 : 60;   // floor to cabinet
fb_pad = 2;                             // of that, the feet
fb_gap = 0.1;                           // room to a neighbor's base, each side
fb_board = wall_thickness; fb_back = 5; // thickness of the kickboard and of the wall at the back
fb_ledge = 11.5; fb_t = 6.5;            // the ledge: how far it reaches in from the walls' inner faces, and how thick it is before its slope
fb_low = 0.4;                           // front and back stand this much lower than the sides
fb_bw = 9;                              // width of the ledge at the back (the name stands on it)
fb_shim = 0.6;                          // thickness of a shim
fb_z1 = cab_z0 - panel_t;               // top = the cabinet's underside
fb_z0 = fb_z1 - fb_h + fb_pad;          // underside of the ring
fb_x0 = panel_x0 + fb_gap; fb_x1 = panel_x1 - fb_gap;
fb_y0 = panel_y0 + max(1, pe_r); fb_y1 = panel_y1 - max(1, pe_r);
fb_yk = fb_toe - 9;                     // front of the kickboard
fb_r = max(1, pc_r - max(1, pe_r));     // its corners follow the cabinet's

// ---- a foot, seen along the wall: x across the wall, z up from the floor. s: the slot for it
fb_fl = 30;                             // length of a foot
fb_fw = 7.5; fb_sw = 2.1; fb_sg = 2.65; // width of its pad; half the slot's width at the mouth, and further up
fb_sh = 14.4;                           // the slot's straight height
fb_fx = (fb_x0 + cab_x0 + wt) / 2;      // middle of the side
fb_fy = [fb_y0 + 2.6, fb_y1 - 2.6 - fb_fl];      // where the feet start
function fb_rubber() = feet && feet_style != "solid";
module fb_foot_2d(soft = false) let (g = soft ? 0.3 : 0.8, b = 2.5) translate([0, 0]) for (m = [0, 1]) mirror([m, 0]) polygon([[0, 0], [fb_fw / 2 - 0.5, 0], [fb_fw / 2, 0.5], [fb_fw / 2, fb_pad], [2, fb_pad], [2, 9.4], [b, 10.3], [b, 11.3], [1.75, fb_pad + 13.6],
    [g, fb_pad + 13.6], [g, fb_pad + 0.9], [max(0, g - 0.5), fb_pad + 0.4], [0, fb_pad + 0.4]]);
module fb_slot_2d() let (a = fb_sw, b = fb_sg, z = fb_sh) for (m = [0, 1]) mirror([m, 0]) polygon([[0, -1], [a + 0.5, -1], [a + 0.5, 0], [a, 0.5], [a, 7.2], [b, 7.2 + b - a], [b, z], [0.4, z + b - 0.4], [0, z + b - 0.4]]);
module fb_foot(soft = false) linear_extrude(fb_fl) fb_foot_2d(soft);              // as it prints: on one end
module fb_feet_at() for (s = [0, 1], y = fb_fy) translate([s ? panel_x0 + panel_x1 : 0, 0, 0]) scale([s ? -1 : 1, 1, 1]) translate([fb_fx, y, 0]) children();
module fb_lay() translate([0, fb_fl, 0]) rotate([90, 0, 0]) children();           // a foot in its place, along y
module fb_shim() linear_extrude(fb_shim) difference() { translate([-fb_fw / 2, -1.8]) square([fb_fw, fb_fl + 3.6]); translate([-fb_sw - 0.15, -0.3]) square([2 * fb_sw + 0.3, fb_fl + 0.6]); }

// ---- the ring
module fb_outline() translate([fb_x0, fb_y0]) xp_plan_2d([fb_x1 - fb_x0, fb_y1 - fb_y0], fb_r, max(1, pb_r - max(1, pe_r)));
// a side, seen from the front (left one): a wall right under the cabinet's, and the ledge for the feet
module fb_side_2d() let (xi = cab_x0 + wt, l = xi + fb_ledge) polygon([[fb_x0 - 5, fb_z0], [xi, fb_z0], [xi, fb_z1 - fb_t - fb_ledge], [l, fb_z1 - fb_t], [l, fb_z1], [fb_x0 - 5, fb_z1]]);
module floor_base() let (xi = cab_x0 + wt, xm = (panel_x0 + panel_x1) / 2, zt = fb_z1 - fb_low) difference() {
    intersection() {
        translate([0, 0, fb_z0]) hull() { linear_extrude(eps) offset(delta = -0.4) fb_outline(); translate([0, 0, 0.4]) linear_extrude(fb_h - fb_pad - 0.8) fb_outline(); translate([0, 0, fb_h - fb_pad - eps]) linear_extrude(eps) offset(delta = -0.4) fb_outline(); }
        union() {
            for (s = [0, 1]) translate([s ? panel_x0 + panel_x1 : 0, 0, 0]) scale([s ? -1 : 1, 1, 1]) {
                translate([0, fb_y1, 0]) rotate([90, 0, 0]) linear_extrude(fb_y1 - fb_y0) fb_side_2d();
                // corners inside, so that the ring is stiff
                translate([0, 0, fb_z0]) linear_extrude(zt - fb_z0) { translate([xi - 1, fb_yk + fb_board - 1]) polygon([[0, 0], [6, 0], [0, 6]]); translate([xi - 1, fb_y1 - fb_back + 1]) polygon([[0, 0], [6, 0], [0, -6]]); }
            }
            translate([xi - 1, fb_yk, fb_z0]) cube([cab_x1 - cab_x0 - 2 * wt + 2, fb_board, zt - fb_z0]);
            translate([xi - 1, 0, 0]) rotate([90, 0, 90]) linear_extrude(cab_x1 - cab_x0 - 2 * wt + 2)
                polygon([[fb_y1 + 5, fb_z0], [fb_y1 - fb_back, fb_z0], [fb_y1 - fb_back, zt - 2 - fb_bw + fb_back], [fb_y1 - fb_bw, zt - 2], [fb_y1 - fb_bw, zt], [fb_y1 + 5, zt]]);
        }
    }
    translate([0, 0, fb_z1 - cab_z1 - panel_t]) if (feet) { if (ft_big()) { for (p = ft_pads()) ft_big_dimple(p); } else for (f = ft_feet()) ft_dimple(f); }
    fb_feet_at() { translate([0, -0.25, fb_z0]) rotate([90, 0, 0]) translate([0, 0, -fb_fl - 0.5]) linear_extrude(fb_fl + 0.5) fb_slot_2d(); }
    if (assembly_marks) {
        translate([xm, fb_y1 - fb_bw / 2, zt - 0.6]) linear_extrude(2) wl_t(gw > 50 ? "FLOOR BASE" : "BASE", gw > 50 ? wl_N : wl_R, 0, -0.48 * (gw > 50 ? wl_N : wl_R), "center");
        translate([xm, fb_yk + fb_board / 2, zt - 0.6]) linear_extrude(2) wl_t(wl_word("front"), wl_R, 0, -0.35 * wl_R, "center");
    }
}
module fb_shim_at() translate([fb_fx, fb_fy[0], fb_z0 - fb_shim]) fb_shim();       // one in its place, for the instructions
module fb_feet() fb_feet_at() translate([0, 0, fb_z0 - fb_pad]) fb_lay() fb_foot(fb_rubber());
// parts, as they print
module floor_base_part(name) if (name == "floor_base") { if (floor_base != "none") posed(name) floor_base(); }
    else if (name == "base_foot") fb_foot(false);
    else if (name == "base_foot_tpu") fb_foot(true);
    else if (name == "base_shim") fb_shim();
