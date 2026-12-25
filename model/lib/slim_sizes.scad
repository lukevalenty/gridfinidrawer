// Heights of the slim drawers (lib/slim.scad says what they are). Included early: the cabinet is stacked from these.
/* [Hidden] */
function th(u) = u >= 1 && u < 4;
function th_() = th(cur_u());
function th_kind(u) = floor(u);
function th_bot(u) = th(u) && (u - floor(u)) >= 0.5;
function th_top(u) = th(u) && ((u * 2) % 1) >= 0.5;
th_e = 3.0;                             // extra room over the highest and under the lowest slim drawer
th_h = 23.2;                            // height of the sides
th_z0 = -2.5;                           // their lower edge (as on every drawer)
th_gz0 = th_z0 + 1.85;                  // the groove's lower edge
function th_w0() = bin_unit_h * 4 + bin_lip_h + bin_headroom + drawer_face_clearance / 2 - 4.65 - 14;      // the groove of a 4-unit drawer
function th_pitch(u) = th_h + (covered_drawers ? cover_gap : face_gap) + (th_top(u) ? th_e : 0);
th_names = ["pencils", "thin markers", "markers"];       // 1, 2, 3
