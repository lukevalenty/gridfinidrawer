// The small parts and what they go into, each in its place in the cabinet (check_small.py).
include <../model/gridfinidrawer.scad>
part = "none"; print_layout = false; sm = "slider_left"; ft_i = 0;
in_drawer(export_drawer) let (z = drawer_z(export_drawer)) {
    if (sm == "slider_left") translate([-dt - slide_gap / 2, 0, slide_z()]) slider();
    if (sm == "slider_right") translate([gw + dt + slide_gap / 2, 0, slide_z()]) slider(right = true);
    if (sm == "side_left") drawer_side();
    if (sm == "side_right") drawer_side(right = true);
    if (sm == "face") drawer_face();
    if (sm == "label") face_frame() label_insert_in_place();
    if (sm == "handle") face_frame() fp_in_place(0);
}
if (sm == "wall_left") translate([0, 0, -drawer_z(export_drawer)]) cabinet_side();
if (sm == "wall_right") translate([0, 0, -drawer_z(export_drawer)]) cabinet_side(right = true);
if (sm == "top") cabinet_top();
if (sm == "bottom") cabinet_bottom();
if (sm == "wl") cabinet_side();
if (sm == "wr") cabinet_side(right = true);
if (sm == "bar") { if (lock_type == "spring") sl_bar(sl_S); else lb_bar(0); }
if (sm == "portal") translate([0, 0, lb_lift(0)]) lp_portal();
if (sm == "foot") { if (ft_big()) ft_big_tpu(ft_pads()[ft_i]); else translate([ft_feet()[ft_i][0], ft_feet()[ft_i][1], cab_z0 - panel_t]) tpu_foot(); }
if (sm == "nfeet") { echo(str("NF = ", ft_big() ? len(ft_pads()) : len(ft_feet()))); cube(1); }
