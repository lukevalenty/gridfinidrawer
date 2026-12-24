// A small corner piece at every tooth, in place of the hooks: it tells the checks where each hook stands and which way it points.
// From the corner of the tooth's catch: 0.3 towards the tooth's tip, 0.5 along the hook (into the neighbour), h/4 + 1 across.
include <../model/gridfinidrawer.scad>
part = "none"; print_layout = false; hp = "cabinet_top";
// The two short edges also carry two numbers: 0.3 + (how far the hook's lip lies below v = 0) / 50, nothing for an arm; 0.5 + (the catch's height over v = 0) / 50.
module ck_corner(u, v, h, lip) translate([u, v, 0]) polyhedron([[0, 0, 0], [.3 + lip / 50, 0, 0], [0, .5 + v / 50, 0], [0, 0, h / 4 + 1]], [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]]);
module xf_tine(c, bed, ph) ck_corner(xf_S(c) + xf_b, c[1], c[5], xf_lip(c[0]));        // these replace the library's
module xg_arm(g, bed = -1) ck_corner(xg_out(g) - 0.2, g[3], g[5], 0);
module xa_tine(c, bed, ph) ck_corner(xa_S(c) + xa_b, c[1], c[5], xa_lip);         // ... the cabinet's
$xt = 2;
in_drawer(export_drawer) {
    if (hp == "cabinet_top") xp_tines(true); if (hp == "cabinet_bottom") xp_tines(false); if (hp == "cabinet_back") xb_tines();
    if (hp == "cabinet_side_left") xw_tines(); if (hp == "cabinet_side_right") translate([cab_x0 + cab_x1, 0, 0]) mirror(X) xw_tines();
    if (hp == "drawer_floor") xd_floor_tines(); if (hp == "drawer_side_left") xd_side_tines(); if (hp == "drawer_back") xd_back_tines();
    if (hp == "drawer_side_right") translate([gw, 0, 0]) mirror(X) xd_side_tines();
}
