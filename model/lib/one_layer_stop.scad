// A stop for drawers that run on their bottom edges in the walls' grooves. Included by lib/one_layer.scad. Setting: one_layer_stop (gridfinidrawer.scad). For drawers without sliders.
//
// Near each side edge, in place of the outer lane, lies a rocker: a finger pad in front, an arm behind it with a tooth at its end. It is one piece with the drawer: a flat strip
// of the floor (the leaf) joins the pad to the floor. The tooth lies behind an edge in the wall and stops the drawer. When the tooth goes UP over the edge, the drawer comes out.
// The leaf is in front of the pad: lift the pad at its lip, and the tooth goes up.
// The tooth never has to go down: the front of the drawer below is only 1 mm away there, and a drawer that is far open hangs down by about half of that.
//   the leaf lies on the print bed, its lines run along it. Nothing tall and thin bends.
//   going in, the wall's edge lifts the tooth by itself (a slope on the wall). From there to closed, and closed, the tooth is free on all sides.
//   the edge leans: pulling draws the tooth down behind it. A lug over the arm's end and wings on the pad end its way.
//   the runner goes on past the rocker as before: it carries the drawer, the rocker carries nothing.
//
// Frame (t, y, z): lib/one_layer.scad. Taller drawers on the same groove: only the pad's height changes (wr_pz).
/* [Hidden] */
wr_in = 37.5;           // at the stop this much of the drawer stays in the cabinet ...
wr_far = 182;           // ... or, in deeper cabinets, it opens this far: a pencil is out in front
wr_ys = 11;             // the wall's edge, from the wall's front
wr_zone = 9.3;          // the rocker's place beside the lanes, with the wall wr_dv to the lanes
wr_dv = 1.0;
wr_g = 0.55;            // the slits
wr_st = 4.3;            // the strip with the runner ends here (t)
wr_arm = 2.4;           // the arm's width
wr_az = 7.6;            // its height, and the tooth's
wr_pad = 26;            // the pad's length
wr_leaf = [14, 3.0];    // the leaf: length, thickness
wr_a = 46;              // the pad's rear end is this far in front of the tooth's face
wr_tip = 1.95;          // the tooth's tip (t). The wall's shelf ends at t = ol_lk = 3
wr_zs = 3.05;           // the tooth's underside at the arm; from there 45 degrees up toward the wall
wr_e = 1.0;             // the edge is this high over the tooth's underside
wr_up = 2.0;            // the arm's end can go up this far
wr_tl = 4;              // the tooth's length
wr_lt = 0.2;            // they lean in plan too: pulling draws the tooth out toward the wall
wr_gd = 0.3;            // a post beside the arm's end: it cannot swing away from the wall by more
wr_dn = 1.7;            // the pad's wings can go down this far over the wall to the lanes and the strip: its limit for a hard push
wr_wg = 1.45;           // the wing on the lanes' side, this wide
wr_c = [0.35, 0.35];    // the tooth's room in the wall: at its tip with the drawer hard against that wall; under it
wr_lr = 0.2;            // the groove's roof is this much lower for a short way near the front: the far open drawer hangs less
wr_ly = [16, 18.5, 35, 39];
function wr_on() = one_layer_stop && ol_simple_();
function ol_stops() = one_layer_stop && len([for (k = [0 : num_drawers - 1]) if (du_ols(k)) 1]) > 0;      // the walls have edges for it somewhere
function wr_open() = min(drawer_len - wr_in, max(wr_far, 0.66 * drawer_len));
function wr_d() = wr_open() + wr_ys;                    // the tooth's face
function wr_t0() = wr_st + wr_g;                        // the rocker, from here (t)
function wr_t1() = ol_in + ol_lk + wr_zone - wr_dv;     // the wall to the lanes
function wr_yp() = wr_d() - wr_a;                       // the pad's rear end
function wr_ya() = wr_yp() - wr_pad - 0.5;              // the opening's front end
function wr_yb() = wr_d() + wr_tl + 3.2;                // its rear end
function wr_pz() = min(ol_h(cur_u()), 10) - 0.4;        // the pad's top: in taller drawers as high as in the pencil drawers
function wr_wz() = wr_pz() - wr_wg - 1.6;                // the wing's underside at the pad
module wr_box(t0, t1, y0, y1, z0, z1) translate([t0, y0, z0]) cube([t1 - t0, y1 - y0, z1 - z0]);
// taken out of the tray, before the rocker is put in. On t, y, z
module wr_hole() if (wr_on()) let (a = wr_ya(), b = wr_yb()) {
    wr_box(wr_st, wr_t1(), a, b, -1, 40);
    wr_box(ol_lk + 0.3, wr_t1(), a, b, ol_rt[1], 40);
    wr_box(ol_in + ol_lk, wr_t1(), a - wr_leaf[0] + 0.5, a + 1, -1, 40);
}
// the pad's outline in plan, i inside the full one
module wr_pad_2d(i) let (t0 = ol_lk + 0.7) translate([t0 + i, wr_yp() - wr_pad + i]) offset(1.5, $fn = 32) offset(delta = -1.5) square([wr_t1() - wr_g + wr_wg - t0 - 2 * i, wr_pad - 2 * i]);
module wr_rocker() if (wr_on()) let (d = wr_d(), p = wr_yp(), q = p - wr_pad, t0 = wr_t0(), t1 = wr_t1(), z = wr_pz(), h = ol_h(cur_u()), s = t0 + wr_arm + wr_g, f = wr_leaf, tr = t1 - wr_g) {
    // the wall to the lanes, lower under the pad's wing
    difference() { wr_box(t1, t1 + wr_dv, -0.5, drawer_len - 0.5, 0, h);
        ol_ex(q - 0.5, p + 0.5) polygon([[t1 - 1, wr_wz() - wr_dn - 1 + wr_g], [t1 + wr_dv + 1, wr_wz() - wr_dn + wr_g + wr_dv + 1], [t1 + wr_dv + 1, 40], [t1 - 1, 40]]); }
    // the post beside the arm's end
    wr_box(t0 + wr_arm + wr_gd, t1 + 0.1, d - 6, wr_yb() + 0.5, 0, 6);
    // the leaf, and the floor it is joined to
    ol_pl(0, f[1]) polygon([[ol_in + ol_lk + wr_g, q + 2], [ol_in + ol_lk + wr_g, q - f[0] + 0.6], [ol_in + ol_lk - 0.1, q - f[0]], [ol_in + ol_lk - 0.1, q - f[0] - 5], [t1 + 0.1, q - f[0] - 5], [t1 + 0.1, q - f[0]], [tr, q - f[0] + 0.6], [tr, q + 2]]);
    wr_box(s, t1 + 0.1, p + wr_g, wr_yb() + 0.5, 0, 1.6);
    // the pad: wider on top toward the edge, over the runner; round edges
    difference() {
        intersection() {
            for (i = [0 : 5]) ol_pl(0, z - 1.2 + i * 0.24) wr_pad_2d(1.2 - sqrt(1.44 - pow(i * 0.24, 2)));
            ol_ex(q - 1, p + 1) polygon([[t0, 0], [t0, ol_rt[1] + wr_dn - wr_g], [ol_lk + 0.7, ol_rt[1] + wr_dn - wr_g + t0 - ol_lk - 0.7], [ol_lk + 0.7, 40], [tr + wr_wg, 40], [tr + wr_wg, wr_wz() + wr_wg], [tr, wr_wz()], [tr, 0]]);
        }
        // a hollow under the lip for the fingertip
        hull() for (y = [q + 5, p - 5], m = [0, 1]) translate([0, y + (y < p - 10 ? -m * 3 : m * 3), 0]) ol_ex(-0.01, 0.01) polygon([[ol_lk, 3.7], [ol_lk, z - 2.2], [ol_lk + 1, z - 2.2], [ol_lk + 1 + (m ? 0.5 : z - 5.9), m ? z - 2.7 : 3.7]]);
    }
    // the arm, its end sloped under the lug
    difference() {
        wr_box(t0, t0 + wr_arm, p - 3, d + wr_tl + 2.4, 0, wr_az);
        ol_yz(-9, 30) polygon([[d + wr_tl - 1.6, wr_az], [d + wr_tl + 9, wr_az - 10.6], [d + wr_tl + 9, 40], [d + wr_tl - 1.6, 40]]);
    }
    // the tooth: its face leans, its lower edge goes ahead
    intersection() {
        ol_ex(d - 3, d + wr_tl + 1) polygon([[t0 + 1, wr_zs - 1], [t0, wr_zs], [wr_tip, wr_zs + t0 - wr_tip], [wr_tip, wr_az - 0.4], [wr_tip + 0.4, wr_az], [t0 + 1, wr_az]]);
        wr_sh() ol_yz(-9, 30) polygon([[d - 0.5, wr_zs - 2], [d + 0.4, wr_az], [d + wr_tl - 1.6, wr_az], [d + wr_tl, wr_az - 1.6], [d + wr_tl, wr_zs - 2]]);
    }
    // the lug: from the drawer's side behind, 45 degrees
    intersection() {
        wr_box(ol_lk + ol_sg, t0 + wr_arm, d + wr_tl - 3, d + wr_tl + 6, 0, h);
        ol_yz(-9, 30) let (b = wr_yb() - 0.1, e = d + wr_tl - 1.6, v = wr_az + wr_up) polygon([[b, 0], [b, v - (b - e)], [e - 1.4, v + 1.4], [e - 1.4, 40], [d + 20, 40], [d + 20, 0]]);
    }
}
// lean in plan
module wr_sh() multmatrix([[1, 0, 0, 0], [wr_lt, 1, 0, -wr_lt * (wr_tip + ol_lk) / 2], [0, 0, 1, 0], [0, 0, 0, 1]]) children();
// in the wall: the tooth's way (recess), the edge at its front end with a slope in front, and the passage over it
module wr_recess() if (wr_on()) let (t = wr_tip - ol_gt[0] - wr_c[0], y1 = wr_d() + wr_tl + 4, ys = wr_ys, u = wr_az + wr_up + 0.15, v = wr_az + 0.7) intersection() {
    // z is over the tooth's underside, which slopes across
    multmatrix([[1, 0, 0, 0], [0, 1, 0, 0], [-1, 0, 1, wr_zs + wr_t0()], [0, 0, 0, 1]]) wr_sh() ol_yz(t, ol_lk + 1)
        polygon([[-1.5, -0.9], [ys - 1.0, wr_e], [ys - 0.02, wr_e], [ys - 0.32, -wr_c[1]], [y1, -wr_c[1]], [y1, 12], [-1.5, 12]]);
    ol_yz(t, ol_lk + 1) polygon([[-1, 0], [-1, u], [ys + wr_tl + 6, u], [ys + wr_tl + 14, v], [y1, v], [y1, 0]]);
}
// the groove's roof, a little lower for a short way
module wr_low() if (wr_on()) multmatrix([[1, 0, 0, 0], [0, 1, 0, 0], [ol_rs, 0, 1, ol_rt[0] + ol_g - ol_gt[0] * ol_rs], [0, 0, 0, 1]]) ol_yz(-0.5, ol_lk) polygon([[wr_ly[0], 0.01], [wr_ly[1], -wr_lr], [wr_ly[2], -wr_lr], [wr_ly[3], 0.01]]);
