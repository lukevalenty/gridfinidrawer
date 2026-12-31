// For the assembly checks (check_common.py): one part, or one side of it, in assembly position. hp = part, ck = what:
//   full      the part
//   carry, pins, feet, portal, bar, cover, pull, slide_l, slide_r     the other pieces (raised, lock_s, open as asked for)
//   numbers   echo
include <../model/gridfinidrawer.scad>
part = "none"; print_layout = false; hp = "cabinet_top"; ck = "full"; raised = false; lock_s = 0; mirrorit = false;
module nothing() translate([0, 0, -500]) cube(.01);
in_drawer(export_drawer) {
    if (ck == "full") part_asm(hp);
    if (ck == "carry") { if (carry_handle) ch_place(raised) carry_handle(); else nothing(); }
    if (ck == "pins") { if (carry_handle) translate([face_cx, ch_yp, ch_zp]) for (m = [0, 1]) mirror([m, 0, 0]) ch_pin_asm(); else nothing(); }
    if (ck == "feet") { if (feet) feet_assembly(); else nothing(); }
    if (ck == "portal") { if (lk_sp_on()) translate([0, 0, sl_up(lock_s)]) sl_frame(); else if (lk_on()) translate([0, 0, lb_lift(lock_s)]) lp_portal(); else nothing(); }
    if (ck == "bar") { if (lk_sp_on()) sl_bar(lock_s); else if (lk_on()) lb_bar(lock_s); else nothing(); }
    if (ck == "cover") { if (lk_sp_on()) sl_cover(); else nothing(); }
    if (ck == "pull") { if (handle_style == "flip_pull" && fp_ok()) face_frame() fp_in_place(0); else nothing(); }
    if (ck == "slide_l") translate([-dt - slide_gap / 2, 0, slide_z()]) slider();
    if (ck == "slide_r") translate([gw + dt + slide_gap / 2, 0, slide_z()]) slider(right = true);
    if (ck == "key") xf_key();
    if (ck == "label") { if (label_holder) face_frame() label_insert_in_place(); else nothing(); }
}
if (ck == "numbers") echo(NUM = [["cab", cab_x0, cab_x1, panel_y0, panel_y1, cab_z0 - panel_t, cab_z1 + panel_t], ["in", cab_x0 + wt, cab_x1 - wt, back_y0, cab_z0, cab_z1], ["t", wt, dt, bt, face_t, panel_t, fl_t],
    ["n", grid_width, grid_depth, num_drawers], ["z", for (k = [0 : num_drawers - 1]) drawer_z(k)], ["u", for (k = [0 : num_drawers - 1]) drawer_units(k)], ["pin", xf_go / xf_pin], ["float", 0],
    ["bar", lk_on() ? lb_S : 0], ["open", each [for (k = [0 : num_drawers - 1]) let ($u = drawer_units(k), $drawer_index = k, $ts = ts_T[k]) open_far()]], ["key", xf_x, xf_st]]);
