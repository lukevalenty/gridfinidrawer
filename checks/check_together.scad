// for check_together.py: one part where it ends up; the parts of a drawer in the drawer's own frame
include <../model/gridfinidrawer.scad>
Q = "cabinet_top"; dk = 0;
if (Q == "numbers") echo(NUM = [sd_moves(), sd_moves_d(), [gw, gd, gu], [for (k = [0 : num_drawers - 1]) drawer_units(k)], cab_z1, [for (k = [0 : num_drawers - 1]) drawer_z(k)], [for (k = [0 : num_drawers - 1]) sm_on(k) ? 1 : 0]]);
else if (Q[0] == "c" || Q[0] == "t") part_asm(Q); else if (Q == "drawer:whole") in_drawer(dk) drawer(); else in_drawer(dk) part_asm(Q);
