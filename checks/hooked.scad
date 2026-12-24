// A part without its hooks' moving pieces (hm = 1), or only these (hm = 2), or the boxes that must be solid (hm = 3), in assembly position
include <../model/gridfinidrawer.scad>
part = "none"; print_layout = false; hp = "cabinet_top"; hm = 1;
module flex() {
    if (hp == "cabinet_top") xp_tines(true); if (hp == "cabinet_bottom") xp_tines(false); if (hp == "cabinet_back") xb_tines();
    if (hp == "cabinet_side_left") xw_tines(); if (hp == "cabinet_side_right") translate([cab_x0 + cab_x1, 0, 0]) mirror(X) xw_tines();
    if (hp == "drawer_floor") xd_floor_tines(); if (hp == "drawer_side_left") xd_side_tines(); if (hp == "drawer_back") xd_back_tines();
    if (hp == "drawer_side_right") translate([gw, 0, 0]) mirror(X) xd_side_tines();
}
in_drawer(export_drawer) if (hm > 1) { $xt = hm; flex(); } else { $xt = 1; part_asm(hp); }
