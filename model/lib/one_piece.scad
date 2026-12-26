// Simple drawers (no sliders) printed standing on their floor: floor, sides and back are ONE piece. Included by gridfinidrawer.scad after lib/bottoms.scad.
//   simple_drawer_build = "body_front"  body in one piece; the front is printed flat, outside up, and clicks on
//                         "one_piece"   the front is part of it; the original pull sits at the front's lower edge, so that it lies on the print bed
//                         "parts"       floor, two sides, back, front (lib/simple_side.scad)
// How it runs: as the thin drawers without sliders do. Its two bottom edges are its runners, in a groove of their own in the cabinet's walls, far below the slider's
// groove. So one wall takes both kinds of drawer.
// Everything starts on the print bed; nothing leans out by more than 45 degrees.
//   front    the floor's hooks and guide blocks are those of the five-part drawer, only moved by op_dz(): they start on the bed. The slider drawer's
//            side hooks can't be printed standing, so a tall straight hook in each front corner holds the front above them.
// Frame: the model's; everything is drawn for the left side and mirrored.
include <one_piece_clips.scad>
/* [Hidden] */
op_w = 1.7;                             // the side: four lines
op_bw = 1.7;                            // the back
op_in1 = 1.3;                           // over op_zl() the side stands further in: the wall's rails pass there
op_rt = [1.6, 3.0];                     // the runner's thickness at its tip and at the side
op_g = 0.65;                            // room over it
op_gt = [0.35, 0.5];                    // its tip to the wall: at its pads, between them
op_xs = -dt - slide_gap;                // the wall's face
op_gx = op_xs - 3.0;                    // the groove's floor
op_mth = 16;                            // the groove's mouth
op_L = drawer_len;
op_fh = xd_h + xd_air + 0.8;            // roof over its slots
function op_parts() = simple_drawer_build == "parts";
function op_k() = is_undef($drawer_index) ? 0 : $drawer_index;
function op_one() = simple_drawer_build == "one_piece" && op_k() > 0 && (!covered_drawers || op_mix() && op_over(op_k() - 1));      // (not the lowest: the front hangs lower than the runners, and lower grooves would cut through the hooks at the walls' lower edge)
// Covered drawers in one piece. A pressed lever dips up to 3 mm under the drawer, and its hook has to stay down along the whole of the wall's rail; meanwhile the lever passes over the
// front below. Covered drawers are only 1 mm apart. So, in cabinets with such drawers (op_mix), and without any more height:
//   the wall's rail beside a drawer in one piece is only a short stop (op_rail_y): the hook is soon past it
//   the lever has an arch where it passes over the front below (op_arch): a bridge, as its leaf
//   the sides of all drawers are lower where the lever's rear end dips (op_dip): behind the front, so nobody sees it. All drawers have it, so they can be in any order
// Not over a 24.2 mm drawer or a thin one with sliders (op_over): there is no room in their sides. Such a drawer gets a separate front, as the lowest one does.
op_mix_set = -1;                        // -1: worked out; 0, 1: for the page's units, which are built without the other drawers
function op_over(k) = !du_th(k) && (!du_ol(k) || slides_of(k) == "simple");
op_mix_on = covered_drawers && simple_drawer_build == "one_piece"
    && len([for (k = [1 : 1 : num_drawers - 1]) if (!du_ol(k) && !du_th(k) && slides_of(k) == "simple" && op_over(k - 1)) 1]) > 0;
function op_mix() = op_mix_set < 0 ? op_mix_on : op_mix_set == 1;
function op_cuts() = op_mix() && covered_drawers && simple_stop && simple_release != "squeeze";      // (squeeze clips need none of this)
op_room = 3.4;                          // so much is free under the lever
op_ah = 2.4;                            // the arch's height
op_as = 3.2;                            // the part of the hook that has to be past the stop
function op_rail_y() = ts_wall_y() - 12;      // the short rail starts here
function op_short_rail() = op_cuts() && sm() && op() && op_one();
module op_arch() if (op_cuts() && op_one()) let (a = op_bt()[1] + 0.8, b = op_open() + ts_wall_y() - op_rail_y() + op_as + 0.4, z = op_z0()) op_yz(-9, 3) polygon([[a, z - 1], [a, z], [a + op_ah, z + op_ah], [b, z + op_ah], [b + op_ah, z], [b + op_ah, z - 1]]);
function op_dip_y() = max([for (u = [4, 6]) let ($u = u, $ts = undef) ts_wall_y()]) + op_hs + 1.5;
// z: the side's upper edge; gap: from there to the drawer above
module op_dip(z, gap) if (op_cuts() && op_room > gap) let (h = op_room - gap, y = op_dip_y()) op_yz(-dt - 1, op_rx[1] + 0.5) polygon([[0, z - h], [y, z - h], [y + h + 1, z + 1], [0, z + 1]]);
// the print bed's height: over those hooks. A front in one piece with it has to reach the bed itself, at side_z0: such drawers have lower grooves
function op_z0() = op_one() ? side_z0 : (covered_drawers ? side_z0 - cover_gap : face_z0 - face_gap / 2) + 5;       // (cab_z0, without the room under a slim lowest drawer)
function op_dz() = op_z0() - fl_z0;       // the floor's joint, on the bed
function op() = sm() && !op_parts();
function op_zr() = slide_z() + ts_zw1() + ts_side;       // underside of the wall's lowest rail
function op_zl() = op_zr() - 2.2;                        // up to here the side stands at -dt
module op_ex(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();        // a section, along the drawer
module op_pl(z0, z1) translate([0, 0, z0]) linear_extrude(z1 - z0) children();                          // a plan
module op_yz(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();        // a side view
module op_lr() { children(); translate([gw, 0, 0]) mirror(X) children(); }

// ---------------------------------------------------------------- the stop, simple_release = "press" (for "squeeze": lib/one_piece_clips.scad): press down on both sides' tops, just in front of the cabinet, and pull
// A lever stands inside each side, on the print bed. A flat strip near its front end (the leaf) is its hinge: a short bridge over the bed, its lines run along it. It lies a little higher than
// the hook: so a pull on the hook draws it up, behind the stop, and never lets it slip down (a hinge on the bed would do the opposite). The middle of the lever
// comes up into the side's top edge as a pad; its rear end carries a hook that reaches out through a window of the side, behind the solid stop that every wall has in the slider's
// groove (the one that stops the slider's rear lever). So the wall needs nothing new. Pad down, hook down: it passes under that stop. Pushed in, it ducks by itself (ramp).
// The hook bears on a solid shoulder of the side right behind it: a pull goes from the wall's stop through hook and shoulder into the side, the leaf only holds the hook up.
op_far = 182;                           // it opens at most this far (deep drawers: two thirds)
op_hs = 8;                              // the hook's length; the shoulder's
op_ss = 5.5;
op_sg = 0.3;                            // hook to shoulder
function op_wy() = ts_wall_y();         // the wall's stop
op_keep = grid_depth < 3 ? 40 : 56;     // at the stop at least this much of the drawer stays in the cabinet
// (all of this hangs on the drawer's own height: in a cabinet with several, the walls' stops do not stand in one line)
function op_open() = cl_on() ? cl_open() : min(op_L - op_keep, max(op_far, 0.66 * op_L), gd - 0.5 - op_hs - op_sg - op_ss - ts_wall_y());
function op_d() = op_open() + ts_wall_y();           // the hook's face, in the drawer
op_rx = [-5.2, -2.9];                   // the lever, its two faces
op_si = -dt + op_w;                     // the side's inner face
op_hx = -10.25;                         // the hook's tip
op_eng = 1.8;                           // so much of it is behind the wall's stop (0.4 more when the loaded drawer's rear rises)
op_dn = 2.9;                            // it can go down this far
op_rk = tan(4);    // its face leans over the wall's stop: a pull draws it up
function op_ht() = op_zr() + op_eng;    // its top
function op_tb() = op_zr() - 2.8;       // its underside at the tip; from there 45 degrees down to the lever
function op_un(x) = op_tb() - (x - op_hx);
// hook and shoulder meet in a slight slope that lifts the hook
function op_sl() = -0.1;
op_sh = 11;                            // this high, below the shoulder's top
function op_er(z) = op_he() + op_sl() * max(0, min(op_sh, op_st() - z));       // the lever's rear end at height z
module op_behind(g, y1, z1) op_yz(-20, 6) polygon([[op_er(op_st()) + g, z1], [op_er(op_st()) + g, op_st()], [op_er(0) + g, op_st() - op_sh], [op_er(0) + g, op_z0() - 1], [y1, op_z0() - 1], [y1, z1]]);
function op_st() = op_zr() - 0.8;       // the shoulder's top: passes under the wall's stop
function op_bt() = [op_open() - 10 - (grid_depth < 3 ? 15 : 19), op_open() - 10];       // the pad
function op_lf0() = grid_depth < 3 ? 7 : min(max(18.5, op_d() - 95), op_bt()[0] - 23);     // the leaf starts here
function op_lf() = [grid_depth < 3 ? 18 : 22, grid_depth < 3 ? 2.6 : 3.6 * max(1, (op_d() - op_lf0() - 11) / 84), 3.2];      // the leaf: length, height (longer levers are heavier), width
op_lx = -0.45;                          // its inner side
function op_lz() = op_zr() + 2;         // its underside
function op_zp() = op_lz() + op_lf()[1] / 2;
function op_yp() = op_lf0() + op_lf()[0] / 2;          // about here it turns
function op_yc() = op_lf0() + op_lf()[0];              // the lever's post at its end
function op_he() = op_d() + op_hs;                   // the lever's end
op_chx = op_lx + 0.55;                      // the channel's inner edge
function op_ya() = min(op_yc() - 1, op_bt()[0]);       // the lever's front end
function op_y0() = op_yc() - 2.5;
op_rh = 0.2;                            // the runner's rear end is one layer higher: the open drawer hangs less
function op_root() = op_ya() - 4;
function op_sw() = op_dn / (op_d() - op_yp());       // the lever's turn, pad down
module op_rocker() { z0 = op_z0(); a = op_bt()[0]; b = op_bt()[1]; x = op_rx; zt = op_zl() - 2.3; zn = op_zl() - 1; H = side_z1(); w = -dt + op_in1; d = op_d();
    difference() { op_pl(z0, zt) polygon([[x[0], op_ya() + 0.4], [x[0] + 0.4, op_ya()], [x[1], op_ya()], [x[1], op_he() + 9], [x[0], op_he() + 9]]); op_behind(0, op_he() + 20, 99); }
    // the pad: up through the side's top edge, as thick as there is room
    op_pl(z0, H - 0.5) translate([x[0], a]) square([x[1] - x[0], b - a]);
    hull() { op_pl(zn + 1.6, H - 0.5) translate([x[0], a]) square([1, b - a]); op_pl(zn + 2.6, H - 0.5) translate([w, a]) square([1, b - a]); }
    hull() { op_pl(H - 5, H - 0.5) translate([x[1] - 0.1, a]) square([0.1, b - a]); op_pl(H - 2.7, H - 0.5) translate([x[1], a]) square([2.3, b - a]); }
    // the post that carries it, and the leaf
    op_pl(z0, op_lz() + op_lf()[1]) translate([op_lx - op_lf()[2], op_yc()]) square([op_lf()[2], 5]);
    op_pl(z0, zt) translate([x[0], op_yc()]) square([op_lx - x[0], 5]);
    op_pl(op_lz(), op_lz() + op_lf()[1]) translate([op_lx - op_lf()[2], op_lf0() - 1]) square([op_lf()[2], op_lf()[0] + 2]);
    // the hook
    intersection() {
        difference() { op_ex(d - 1, op_he() + 9) polygon([[x[1], z0], [x[0], z0], [x[0], op_un(x[0])], [op_hx, op_tb()], [op_hx, op_ht()], [x[1], op_ht()]]); op_behind(0, op_he() + 20, 99); }
        op_yz(-20, 5) polygon([[d, z0], [d, op_zr()], [d - op_eng * op_rk, op_ht()], [d + 3.2, op_ht()], [op_he(), op_st() + 0.1], [op_he() + 9, op_st() + 0.1], [op_he() + 9, z0]]);
    }
}
module op_slot() difference() { op_slot_0(); op_behind(op_sg, op_he() + 30, 99); }
module op_slot_0() { z0 = op_z0(); e = op_he() + op_sg + 9; x0 = op_si; d0 = op_d() - 0.8 - op_sw() * 6; q = 0.6 + op_sw() * (op_zp() - z0); i = op_rx[1] + 0.6; H = side_z1();
    op_pl(z0 - 1, op_zl() - 0.7) polygon([[x0, op_ya() - q], [i, op_ya() - q], [i, e], [x0, e]]);
    op_pl(z0 - 1, H + 9) polygon([[op_lx - op_lf()[2] - 0.5, op_yc() - q], [op_chx, op_yc() - q], [op_chx, op_yc() + 5.6], [op_lx - op_lf()[2] - 0.5, op_yc() + 5.6]]);
    let (a = op_bt()[0], b = op_bt()[1], u = 0.6 + op_sw() * max(0, op_zp() - op_zl()), v = 0.6 + op_sw() * (H - op_zp())) op_pl(op_zl() - 1, H + 9) translate([-9, a - u]) square([9 + op_chx, b - a + u + v]);           // the pad's gap in the side's top
    // the hook's window: its floor ends the lever's way, its roof is a bridge of 7 mm
    op_ex(d0, e) polygon([[-dt - 1, op_un(-dt - 1) - op_dn], [op_rx[1] + 0.6, op_un(op_rx[1] + 0.6) - op_dn], [op_rx[1] + 0.6, op_ht() + 0.5], [-dt - 1, op_ht() + 0.5]]);
}
// what the leaf hangs on: from the bed, along the side
module op_anchor() op_pl(op_z0(), op_lz() + op_lf()[1]) translate([-dt + op_in1 + 0.3, op_lf0() - 5]) square([op_lx + dt - op_in1 - 0.3, 5]);
// behind the hook: the shoulder outside, a block inside
module op_shoulder() intersection() { op_behind(op_sg, op_he() + 30, 99); op_shoulder_0(); }
module op_shoulder_0() let (a = op_he() + op_sg, b = a + op_ss + 1.5 * op_sl() * 3, r = -dt - op_hx) {
    op_ex(a, b) polygon([[-dt + 0.5, op_st()], [-dt, op_st()], [-dt, op_st() - 3.2 - r], [-dt + 0.5, op_st() - 3.2 - r]]);
    hull() { op_ex(a, b - 2) polygon([[-dt, op_st()], [op_hx, op_st()], [op_hx, op_st() - 3.2], [-dt, op_st() - 3.2 - r]]); op_ex(a, b) polygon([[-dt, op_st() - 0.8], [op_hx + 1.6, op_st() - 0.8], [op_hx + 1.6, op_st() - 4], [-dt, op_st() - 2.4 - r]]); }
    op_pl(op_z0(), op_ht()) polygon([[op_si - 0.1, a], [op_rx[1], a], [op_rx[1], b - 1], [op_si - 0.1, b + op_rx[1] - op_si]]);
}

// What keeps the buttons from wobbling sideways, without touching how they press: inside, next to the bins, a wall stands on the floor right beside the lever and ends under the pad;
// behind the pad it is joined to the side, and a flat tongue of the pad runs up and down between the two. A second tongue in front of the pad, only behind the side, where the lever is long enough.
// They come close only at small faces near the top (op_gn), elsewhere there is more room.
op_gn = 0.25;
op_gi = [op_rx[1] + 0.6, op_lx + 0.05];          // the wall, its two faces: it stays clear of the bins, as the lever's post does
op_gs = -dt + op_in1 + op_w;                     // the side's inner face up there
op_tx = [op_gs + 0.5, op_gi[0] - 0.5];           // the tongue
op_tl = 2.6;                                     // so far it reaches behind the side
function op_gv() = 0.6 + op_sw() * (side_z1() - op_zp());        // room behind the pad: it swings back a little
function op_gy() = [max(op_yc() + 5.6, op_bt()[0]), op_bt()[1] + op_gv(), op_bt()[1] + op_gv() + op_tl];      // the wall's front end; where the side goes on; the tongue's end
function op_gz(x) = side_z1() - 5 + x - op_rx[1] - op_sw() * (op_bt()[1] - op_yp()) - 0.6;         // under the pad, pressed
op_gt1 = 1.6;                                    // behind the pad it is this much lower than the side: out of the thumb's way
module op_tongue() { t = side_z1() - op_gt1 - 0.4; x = op_tx; g = 0.5 - op_gn; a = op_bt()[0]; f = a - 0.6 - op_sw() * max(0, op_zp() - op_zl()); y0 = f - op_tl; y1 = op_gy()[2]; z = op_zl() - 2.4;
    module land(p, q, r) op_ex(p, q) polygon([[x[0], t - 5], [x[0] - g, t - 5 + g], [x[0] - g, t - 0.4], [x[0], t], [x[1], t], [x[1] + r, t - 0.4], [x[1] + r, t - 5 + r], [x[1], t - 5]]);
    op_pl(z, t) polygon([[x[0], op_bt()[1] - 1], [x[1], op_bt()[1] - 1], [x[1], y1 - 0.4], [x[1] - 0.4, y1], [x[0] + 0.4, y1], [x[0], y1 - 0.4]]);
    land(op_gy()[1] + 0.6, y1 - 0.4, g);
    if (y0 > op_ya()) { op_pl(z, t) polygon([[x[0], a + 1], [x[1], a + 1], [x[1], y0 + 0.4], [x[1] - 0.4, y0], [x[0] + 0.4, y0], [x[0], y0 + 0.4]]); land(y0 + 0.4, f - 0.6, 0); }
}
module op_guide() { H = side_z1(); z0 = op_z0(); a = op_gi[0]; b = bt_grid() ? op_gi[1] : op_chx + 0.5; y = op_gy(); t = H - op_gt1; e = y[2] + op_gv(); m = a + 1.1; c = 0.8;
    // under the pad: its upper edge follows the pad's underside, the edge at the bins is broken
    op_ex(y[0], e + 0.01) polygon([[a, z0], [b, z0], [b, op_gz(m) - (b - m)], [m, op_gz(m)], [a, op_gz(a)]]);
    // behind the pad, up to its own top; it rises with a slope
    op_yz(a, b - c) polygon([[y[1], z0], [e + 1, z0], [e + 1, t], [y[1] + 0.8, t], [y[1], t - 0.8]]);
    hull() { op_yz(a, b) polygon([[y[1] + c, z0], [e + 1, z0], [e + 1, t - c], [y[1] + c + 0.8, t - c], [y[1] + c, t - c - 0.8]]); op_yz(a, b - c) polygon([[y[1], z0], [e + 1, z0], [e + 1, t], [y[1] + 0.8, t], [y[1], t - 0.8]]); }
    // and there it is one with the side: over the lever, 45 degrees below
    intersection() {
        op_ex(e, e + 12) polygon([[op_gs - 0.4, op_zl() + 1.6], [a + 0.1, op_zl() + 2 + a - op_gs + 0.1], [b, op_zl() + 2 + b - op_gs], [b, t - c], [b - c, t], [op_gs - 0.4, t]]);
        op_pl(0, 999) polygon([[op_gs - 0.4, e], [b, e], [b, e + 1], [op_gs, e + 1 + b - op_gs], [op_gs - 0.4, e + 1 + b - op_gs]]);
    }
    op_pl(z0, op_zl() + 5) polygon([[a, e], [b, e], [b, e + 1], [a, e + 1 + b - a]]);
    // the two faces that meet the lever
    for (q = [y[0] + 1.3, op_bt()[1] - 3.9]) hull() for (i = [0, 0.6 - op_gn]) op_ex(q + i, q + 2.6 - i) polygon([[a + 0.1, op_gz(a) - 5], [a, op_gz(a) - 5], [a - i, op_gz(a) - 5 + i], [a - i, op_gz(a) - 0.3 - i], [a, op_gz(a)], [a + 0.1, op_gz(a)]]);
}

// ---------------------------------------------------------------- the cabinet wall's second groove
op_rs = (op_rt[1] - op_rt[0]) / (-dt - op_gx - op_gt[0]);
function op_up(x) = op_z0() + op_rt[0] + (x - op_gx - op_gt[0]) * op_rs;       // the runner's upper side
// the second groove: in every place of a cabinet that has such a drawer, so that any of them can be changed for the other kind later. Cabinets without one keep their walls as they were
op_any = !op_parts() && len([for (k = [0 : num_drawers - 1]) if (sm_on(k)) 1]) > 0;
function op_groove(k) = op_any && drawer_units(k) >= 4 && (wall_takes_both || sm_on(k));
wl_low = [for (k = [0 : num_drawers - 1]) op_groove(k)];                       // the wall's name keeps clear of it (lib/line_words.scad)
module op_groove_2d(dn, up) let (z0 = op_z0(), x0 = op_gx, x1 = op_xs + 1) polygon([[x0, z0 - dn], [x1, z0 - dn], [x1, op_up(x1) + op_g + up], [x0, op_up(x0) + op_g + up]]);
module op_wall_cut() if (op_groove($drawer_index)) translate([0, 0, drawer_z($drawer_index)]) {
    op_ex(-1, gd + 0.4) op_groove_2d(0, 0);
    // the mouth: higher, and a short bevel below: the drawer's rear finds it
    hull() { op_ex(-1, 0) op_groove_2d(0.8, 1.6); op_ex(2, 2.01) op_groove_2d(0, 1.4); }
    hull() { op_ex(-1, 0) op_groove_2d(0, 1.6); op_ex(op_mth, op_mth + 0.01) op_groove_2d(0, 0); }
    // room for a standing drawer's lock finger: higher, longer, with a slope under it
    if (lk_on()) for (z = lk_fz_k()) if (z > op_z0() + 1) let (a = op_ft - 0.45, b = lk_sx1 + 0.1) op_ex(-1, lk_ty1 + 0.5) polygon([[a, z - 0.5], [b, z - 0.5 - (b - a)], [b + 1, z - 0.5 - (b - a)], [b + 1, z + op_fu + 0.45], [a, z + op_fu + 0.45]]);
}

// ---------------------------------------------------------------- the runner
module op_runner_2d(g) let (x = op_gx + g) polygon([[x + 0.4, op_z0()], [-dt + 0.5, op_z0()], [-dt + 0.5, op_up(-dt)], [-dt, op_up(-dt)], [x + 0.2, op_up(x + 0.2)], [x, op_up(x) - 0.2], [x, op_z0() + 0.4]]);
op_ry = [0.6, gd - 0.4];
module op_runner() { b = op_ry[1];
    difference() {
        union() {
            op_ex(op_ry[0], b) op_runner_2d(op_gt[1]);
            for (q = [[b - 4 - 8, 5, 4], [4, 2, 12]]) hull() { op_ex(q[0], q[0] + 8) op_runner_2d(op_gt[0]); op_ex(q[0] - q[1], q[0] + 8 + q[2]) op_runner_2d(op_gt[1]); }
            // one layer higher near its end: the open drawer hangs less
            multmatrix([[1, 0, 0, 0], [0, 1, 0, 0], [op_rs, 0, 1, op_rs * (dt + 0) + op_up(-dt)], [0, 0, 0, 1]]) op_yz(op_gx + op_gt[1], -dt + 0.1) polygon([[b - 13, -0.5], [b - 13, 0], [b - 9, op_rh], [b - 3, op_rh], [b - 3, -0.5]]);
        }
        // the rear end finds the groove
        op_pl(-9, 9) polygon([[op_gx - 1, b - 4], [op_gx + op_gt[0], b - 4], [-dt, b - 0.7], [-dt, b + 9], [op_gx - 1, b + 9]]);
        op_yz(op_gx - 1, -dt) { polygon([[b - 6, op_up(-dt) + op_rh], [b, op_up(-dt) - 1.8], [b + 1, 9], [b - 6, 9]]);
            polygon([[b - 1.6, op_z0() - 0.01], [b + 1, op_z0() - 0.01], [b + 1, op_z0() + 0.8], [b, op_z0() + 0.8]]); }
    }
}

// ---------------------------------------------------------------- the front's corner hooks
op_cy = 14;                             // free length in the body
op_cx = [-2.6, 1.8];                    // the hook's outer face, its thickness
op_cb = 1.3; op_cv = 3.8; op_ce = 7.0;  // its tooth: how far out, where its catch is, its end
op_cl = 3.4;                            // the front's ledge
op_cr = op_cb + 0.05;
op_tc = tan(12);
function op_cz() = op_zl() - op_cb - 9;                       // the tooth: from here to op_zl()
module op_corner() op_pl(op_z0(), op_zl()) let (r = cl_on() ? cl_ya() : op_root()) polygon([[-dt, 0.2], [-dt + 0.2, 0], [0, 0], [0, op_cy + 3], [-dt + op_w - 0.5, r - 0.4], [-dt, r - 0.4]]);
module op_corner_cut() let (x = op_cx[0], t = op_cx[1]) op_pl(op_z0() - 1, op_zl() + 1) {
    polygon([[x - 0.8, -1], [x - 0.8, op_cy - 0.4], [x - 0.4, op_cy], [x, op_cy], [x, -1]]);
    polygon([[x + t, -1], [x + t, op_cy], [x + t + 1.6, op_cy], [x + t + 1.6, -1]]); }
module op_corner_hook() let (x = op_cx[0], t = op_cx[1], e = op_ce, b = op_cb) {
    op_pl(op_z0(), op_zl()) polygon([[x, op_cy + 1], [x + t, op_cy + 1], [x + t, 0.8 - e], [x + t - 0.8, -e], [x + 0.2, -e], [x, 0.2 - e]]);
    hull() for (q = [[op_cz(), 0], [op_cz() + b, b]]) op_pl(q[0], op_zl()) polygon([[x + 0.3, -op_cv], [x + 0.01 - q[1], -op_cv + q[1] * op_tc], [x + 0.01 - q[1], -op_cv - 0.6], [x, 0.3 - e], [x + 0.3, 0.3 - e]]);
}
module op_corner_socket() let (x = op_cx[0], t = op_cx[1], z = op_zl() + 0.4, v = 7.4, a = x - 0.25, b = x + t + op_cr + 0.3) {
    op_pl(face_z0 - 1, z) polygon([[a - 0.7, 1], [a - 0.7, 0], [a, -0.7], [a, -v], [b, -v], [b, -0.7], [b + 0.7, 0], [b + 0.7, 1]]);
    op_pl(op_cz() - 0.4, z) polygon([[a + 0.01, -op_cl], [x - op_cb - 0.4, -op_cl + (op_cb + 0.15) * op_tc], [x - op_cb - 0.4, -v], [a + 0.01, -v]]);
}

// ---------------------------------------------------------------- floor
function op_plate() = max(flat_floor_thickness, max(gw, gd) > 150 ? 3.0 : 2.4);
function op_top() = op_z0() + op_plate();
module op_pocket() { r0 = 4; top = floor_t;
    module lvl(i, z) translate([i, i, z]) linear_extrude(eps) rounded_square([gu - 2 * i, gu - 2 * i], max(0.8, r0 - i));
    hull() { lvl(0, top); lvl(2.15, top - 2.15); } hull() { lvl(2.15, top - 2.15); lvl(2.15, top - 3.95); } hull() { lvl(2.15, top - 3.95); lvl(2.85, top - 4.65); }
    hull() { lvl(2.85, top - 4.65); lvl(1.3, top - 6.2); }           // under the bins the ribs are thinner
    hull() { lvl(1.3, top - 6.2); lvl(1.3, covered_drawers || closed_floor ? op_z0() + 0.8 : op_z0() - 1); }
}
op_x0 = -dt + op_w - 0.1;
module op_floor() {
    z0 = op_z0(); y0 = op_one() ? op_fy() : 0;      // (in one piece the floor runs on into the front)
    if (bt_grid()) difference() {
        union() { translate([op_x0, y0, z0]) cube([gw - 2 * op_x0, gd - y0 + 0.01, floor_t - z0]); translate([op_x0, gd, z0]) cube([gw - 2 * op_x0, op_L - gd - 0.5, 1.6]); }
        for (i = [0 : grid_width - 1], k = [0 : grid_depth - 1]) translate([i * gu, k * gu, eps]) op_pocket();
    } else {
        translate([op_x0, y0, z0]) cube([gw - 2 * op_x0, op_L - 0.5 - y0, op_plate()]);
        k = bt_kind(); i = search([k], bt_names)[0] - 2;
        if (k != "flat" && k != "dividers") let (a = op_chx + 1.3, n = op_iy()) translate([a, n[0], op_top()]) bl_lanes(i, gw - 2 * a, n[1] - n[0]);
        if (k == "dividers") op_dividers();
    }
    if (!op_one()) {      // the front edge: roof over the hooks' slots, and the ledge the blocks are rooted in
        translate([0, 0, z0]) cube([gw, xd_band, op_fh]);
        h = xd_bh + 0.2;
        hull() { translate([0, 0, z0]) cube([gw, 2.2, h]); translate([0, 0, z0]) cube([gw, 2.2 + h - op_fh, op_fh]); }
    }
}
module op_dividers() { L = bt_layout(); a = op_top(); H = side_z1() - a - 0.4; dz = 0.2; c0 = divider_scoops ? min(bt_scoop, H) : bt_cove;
    module inside() let (f = op_one() ? op_iy()[0] - 0.5 : 0.3) translate([-3.4, f]) square([gw + 6.8, op_iy()[1] - f + 0.5]);
    for (z = [0 : dz : c0 - 0.01]) let (c = z < bt_cove ? bt_cove - sqrt(bt_cove * bt_cove - (bt_cove - z) * (bt_cove - z)) : 0) op_pl(a + z - 0.01, a + z + dz) difference() { inside(); offset(delta = -c) intersection() { inside(); bt_open(L, z); } }
    op_pl(a + c0 - 0.01, a + H) difference() { inside(); bt_open(L, 99); }
}
// ---------------------------------------------------------------- body
function op_fy() = op_one() ? -face_t + 3.8 : -20;            // the inside starts here
function op_iy() = [op_one() ? op_fy() : 0, op_L - op_bw];
module op_box(d, y0, y1, r) { module p(i, z) op_pl(z, z + 0.01) translate([-dt + d + i, y0]) offset(r = r, $fn = 24) offset(delta = -r) square([gw + 2 * dt - 2 * d - 2 * i, y1 - y0]);
    a = op_zl(); e = d > 0 ? 0.6 : 0;
    hull() { p(0, op_z0() - (d > 0 ? 1 : 0)); p(0, a - e); }
    hull() { p(0, a - e); p(op_in1, a + op_in1 - e); }
    hull() { p(op_in1, a + op_in1 - e); p(op_in1, side_z1() - 0.01 + (d > 0 ? 9 : 0)); } }
module op_body() {
    difference() {
        union() {
            difference() { op_box(0, op_one() ? -1 : 0, op_L, 0.01); op_box(op_w, op_fy(), op_L - op_bw, 3); }
            op_floor();
            op_lr() { op_runner(); if (cl_on()) { cl_shoulder(); cl_anchor(); cl_fence(); } if (op_lev()) { op_shoulder(); op_anchor(); }
                if (!bt_grid() && op_lev()) op_pl(op_z0(), side_z1()) let (x = op_chx + 0.2, a = min(op_yc(), op_ya()) - 3, e = op_he() + 1.5) polygon([[-dt + 2.5, a - 7], [x, a - 1.2], [x, e + 0.8], [-dt + 2.5, e + 6.6], [-dt + 2.5, e + 8.2], [x + 1.2, e + 1.4], [x + 1.2, a - 1.8], [-dt + 2.5, a - 8.6]]);     // keeps things off the rocker
                if (!op_one()) op_corner(); }
            if (op_one()) op_front();
            else translate([0, 0, op_dz()]) { xd_lugs_face(false); xd_floor_face() translate([0, 0, fl_t - xd_cap]) linear_extrude(xd_cap - xd_h + 0.01) xd_cap_2d($c); }
        }
        if (op_lev()) op_lr() op_slot(); if (cl_on()) op_lr() cl_slot();
        if (!op_one()) { op_lr() op_corner_cut(); translate([0, 0, op_dz()]) xd_floor_face() xc_own_cut($c, lo = $c[6] - xd_air, hi = 40); }
        else face_frame() label_slot_cut();
        op_words();
        op_lr() op_dip(side_z1(), cover_gap);
    }
    if (op_lev()) op_lr() { difference() { op_rocker(); op_arch(); } op_tongue(); op_guide(); }
    if (cl_on()) op_lr() cl_arm();
    if (!op_one()) { op_lr() op_corner_hook(); if (!vl) translate([0, 0, op_dz()]) xd_floor_face() xd_edge_tines($c); }      // (the live picture has no springs)
    else face_frame() label_slot_add();
    if (lk_on()) op_lr() op_tooth();
}
// the lock's upper finger, standing: under it 45 degrees. The lower one would lie under the bed, so this one is bigger: as high and as long as the blade's window lets it pass
op_ft = lk_x0 + 1.15;                   // its tip: 0.35 from the window's back
op_fu = 1.35;                           // its height at the tip
module op_tooth() intersection() { op_pl(op_z0(), 99) translate([-20, -20]) square(60);
    union() { lk_yz(lk_tx0, -dt + 0.5) lk_root_2d(lk_H_k()); a = lk_ty0; b = lk_ty1 - 0.6; xr = lk_tx0; q = 0.3; r = 0.8;
        for (z = lk_fz_k()) if (z > op_z0() + 1) hull() {
            for (e = [[0, z + op_fu - q], [q, z + op_fu]]) translate([0, 0, e[1] - 0.01]) linear_extrude(0.01) polygon([[op_ft, a + e[0] + 0.2], [op_ft + 0.2, a + e[0]], [xr + 0.5, a + e[0]], [xr + 0.5, b - e[0]], [op_ft, b - e[0]]]);
            translate([0, 0, z]) linear_extrude(0.01) polygon([[op_ft, a + 0.2], [op_ft + 0.2, a], [xr + 0.5, a], [xr + 0.5, b], [op_ft, b]]);
            translate([0, 0, z - (xr - op_ft)]) linear_extrude(0.01) polygon([[xr, a], [xr + 0.5, a], [xr + 0.5, b], [xr, b]]); } }
}
// the front in one piece with it: hollow between the sides; the original pull at its lower edge
module op_front() {
    difference() { face_blank(); op_box(op_w, op_fy(), 5, 3); }
    op_front_pull();
    // the hollow under the pull is filled: it starts on the bed, nothing has to bridge 11 mm there (the slicer called that a floating cantilever)
    translate([0, 0, op_z0()]) linear_extrude(2.4) fill() { projection(cut = true) translate([0, 0, -op_z0() - 0.1]) op_front_pull(); translate([gw / 2 - 30, -8]) square([60, 1]); }
}
module op_front_pull() face_frame() translate([0, op_z0() + ho_h / 2 - face_cz() - ho_yc(), 0]) original_pull();
// its name, on the back. In a cabinet with several heights also its size, as on the front
module op_words() if (assembly_marks && !$jm_off) let (g = model_sizes(), n = wl_word(op_one() ? "drawer_one" : "drawer_body"), s = wl_mixed(g) ? wl_size(g, g[14][op_k()]) : "", w = s == "" ? 0 : wl_gap + wl_w(s, wl_S))
    wl_on([gw / 2, op_L, op_z0()], neg(X), Z, Y, 0.6, "one") { wl_t(n, wl_N, -w / 2, 4, "center"); if (w > 0) wl_t(s, wl_S, (wl_w(n, wl_N) - w) / 2 + wl_gap, 4); }
// second color: the pads of the two levers, with an arrow (press) and an open padlock left out of it. They lie flat, so it is two layers for all of it
op_ml = 0.4;
module op_lever_mark() if (op_lev() && op()) let (x0 = -dt + op_in1, x1 = op_rx[1] + 2.3, c = (x0 + x1) / 2, h = min(4.2, (x1 - x0 - 1) / 1.14), ha = op_bt()[1] - op_bt()[0] - h - 4, y = op_bt()[0] + 1.5)
    difference() {
        op_lr() op_pl(side_z1() - 0.5 - op_ml, side_z1()) translate([x0 - 1, op_bt()[0] - 0.4]) square([x1 - x0 + 1.4, op_bt()[1] - op_bt()[0] + 0.8]);
        for (m = [c, gw - c]) translate([m, y, 0]) op_pl(side_z1() - 2, side_z1() + 1) { translate([0, ha / 2]) lv_arrow_2d(ha); translate([-0.16 * h, ha + 1 + h / 2]) lb_padlock_2d(true, h, lv_pw * h); }
    }

// ---------------------------------------------------------------- the front for this body: today's front, with the joint lower and the corner hooks' sockets
module op_face() {
    difference() {
        face_blank();
        translate([0, 0, op_dz()]) { xd_lugs_face(true); xd_floor_face() xd_edge_socket(); }
        op_lr() op_corner_socket();
        face_frame() { handle_cut(hs()); label_slot_cut(); }
        words("drawer_face");
    }
    face_frame() { handle_add(hs()); label_slot_add(); }
}
