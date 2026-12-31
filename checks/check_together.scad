// for check_together.py: one part where it ends up; the parts of a drawer in the drawer's own frame
include <../model/gridfinidrawer.scad>
Q = "cabinet_top"; dk = 0;
// 0 one layer, 1 slim or low with sliders, 2 five parts, 3 a body and a front, 4 all in one piece
function kind(k) = let ($drawer_index = k, $u = drawer_units(k)) ol($u) ? 0 : $u < 4 ? 1 : !sm_on(k) ? 2 : op_one() ? 4 : 3;
if (Q == "numbers") echo(NUM = [sd_moves(), sd_moves_d(), [gw, gd, gu], [for (k = [0 : num_drawers - 1]) drawer_units(k)], cab_z1, [for (k = [0 : num_drawers - 1]) drawer_z(k)], [for (k = [0 : num_drawers - 1]) kind(k)]]);
else if (Q == "bars_stiff") for (m = [0, 1]) translate([m * (cab_x0 + cab_x1), 0, 0]) mirror([m, 0, 0]) { xw_edges() if ($e > 0) sd_bar(false); }        // (without their leaves)
else if (Q[0] == "c" || Q[0] == "t") part_asm(Q); else if (Q == "drawer:whole") in_drawer(dk) drawer(); else in_drawer(dk) part_asm(Q);
