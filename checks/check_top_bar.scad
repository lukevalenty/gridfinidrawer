// for check_top_bar.py: joint_style = "solid", the bars, the top drawer, its sliders and the sides, where they stand
include <../model/gridfinidrawer.scad>
T = "bar"; tk = num_drawers - 1;
if (T == "bar") xw_edges() if ($e > 0) sd_bar();
if (T == "drawer") translate([0, 0, drawer_z(tk)]) in_drawer(tk) drawer();
if (T == "sliders") translate([0, 0, drawer_z(tk)]) in_drawer(tk) sliders(0);
if (T == "side") cabinet_side();
