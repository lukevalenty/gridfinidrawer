// Heights of the slim drawers (lib/slim.scad says what they are). Included early: the cabinet is stacked from these.
/* [Hidden] */
function th(u) = u >= 1 && u < 4;
function th_() = th(cur_u());
function th_kind(u) = floor(u);
function th_bot(u) = th(u) && (u - floor(u)) >= 0.5;
function th_top(u) = th(u) && ((u * 2) % 1) >= 0.5;
th_e = 3.0;                             // extra room over the highest and under the lowest slim drawer
th_h = 23.2;                            // height of the sides
th_z0 = -side_drop;                     // their lower edge (as on every drawer: level with the front's, also with low_drawers)
th_gz0 = th_z0 + 1.85;                  // the groove's lower edge
th_w0_most = 17.35;
function th_w0_4() = bin_unit_h * 4 + bin_lip_h + bin_headroom + drawer_face_clearance / 2 - 4.65 - 14;      // the groove of a 4-unit drawer. It grows with the space above the bins and with the gap between fronts
function th_w0() = min(th_w0_4(), th_w0_most);      // a slim drawer's stays as it is with the usual ones: its sides do not grow with them, and the rail over the groove carries the drawer
function th_own_slide() = th_w0_4() > th_w0_most + 1e-6;      // then its sliders are parts of their own (configurator/drawers.js: slimSlider)
function th_pitch(u) = th_H(u) + (covered_drawers ? cover_gap : face_gap) + (th_top(u) ? th_e : 0);
// ---- low drawers for Gridfinity bins ("low 2", "low 3": 2 and 3 units; lib/low_drawer.scad says what they are). Which family they belong to is a matter of their slides:
//   with sliders     a slim drawer in the cabinet's eyes: 1.1 and 1.2 (+ 0.25, + 0.5 as above). Same groove, same lock, 24.2 per drawer; 3 units: 7 more over the groove
//   without sliders  a one-layer drawer in the cabinet's eyes: kinds 5 and 6 (lib/one_layer_sizes.scad)
lw_names = ["low 2", "low 3"];
function lw(u) = ol(u) ? (ol_kind(u) > 4 ? ol_kind(u) - 3 : 0) : th(u) ? [0, 2, 3][round(((u * 4) % 1) / 0.4)] : 0;      // its bins' units, 0: another drawer
function lw_() = lw(cur_u());
lw_b = 4.8;                             // with sliders: the bins stand this far over the drawer's underside. So their tops are level with the sides of a 2-unit drawer
lw_f = 0.8;                             // without: only a skin under them
function th_H(u) = lw(u) > 0 ? max(th_h, lw_b + bin_h_of(lw(u))) : th_h;      // the sides' height
th_names = ["pencils", "thin markers", "markers"];       // 1, 2, 3
