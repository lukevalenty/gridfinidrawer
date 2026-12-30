// The stop of a simple drawer (lib/one_piece.scad), and how it is let out. Setting: simple_stop. Included by lib/one_piece.scad.
// EXPERIMENTAL, not printed yet at this height. The same idea as the stop of the thin drawers (lib/one_layer_stop.scad), which is printed and liked: squeeze two ribbed pads in the
// drawer's sides, just in front of the cabinet, and pull. The hook has to go in twice as far as there, so the arm is longer: that keeps its force and its strain the same.
//   arm       a plate inside each side, standing on the print bed. Joined to the drawer at its front end, free at its rear end; it bends in the layers' plane
//   pad       a part of the arm that comes out through a window of the side and lies level with its outer face
//   hook      at the arm's rear end, through a second window. It lies behind the rear end of the short upper rail in the wall's slider groove (sk_r2), which stands at the same
//             place in every wall. So the wall needs nothing new, and arm, pad and hook are the same for drawers of every depth
//   shoulder  a solid block of the side right behind the hook. A pull goes from the rail through the hook into that block, not through the arm. Outside the side it stands
//             between the wall's two rails, straight behind the place where the short one pushes, and both lean a little: a pull presses the hook outward, deeper behind the rail
// Going in, the slope at the hook's rear bends the arm. Between the rail and the closed drawer the hook is free in the slider's groove.
// Nothing dips below the drawer or stands above it, so covered drawers need no room for it.
// Frame: as lib/one_piece.scad; drawn for the left side and mirrored.
/* [Hidden] */
cl_o = -5.2;                            // the arm's outer face: 0.4 from the side
cl_root = 48;                           // its root is this far in front of the cabinet when the drawer is at the stop ...
cl_min = 17.5;                          // ... but behind the front's corner hooks
cl_pad1 = [27.5, 10.5];                 // the pad, the same way: front end, rear end (as on the thin drawers)
cl_t = [1.65, 1.25];                    // the arm's thickness: at its root, at the hook
cl_pad2 = [25, 8]; cl_t2 = [1.25, 1.25];      // the same where the arm has to be shorter (2 units deep)
cl_tip = -9.4;                          // the hook's tip: 2.7 behind the rail, whose own tip is at -6.7
cl_hl = 5.6;                            // its length
cl_ht = 0.8;                            // of which so much is straight; then the slope (only above cl_st: below, the hook is straight to its end)
cl_hi = -6.2;                           // where the slope ends: clear of the rail
cl_up = 2.0;                            // it reaches this far above the short rail's lower edge (the rail is 1.2 high); below, it starts just over the wall's other rail
cl_sx = -8.8;                           // the shoulder outside: so far out
cl_g = [0.45, 0.7];                     // hook to shoulder: outside the drawer's side, inside it. (Pressed in, the hook turns a little and comes nearer inside)
cl_rl = 0.15;                           // corners that pass close to another part of the clip are taken off by so much: threads bulge at corners
cl_ln = 0.05;                           // they lean: a pull presses the hook outward
cl_sb = 5.5;                            // the shoulder's block: its length
cl_way = 3.8;                           // so far the hook can go in
function cl_on() = simple_stop && op();
// Drawers of 8 units and more: the wall's rail stands higher there (slide_mid), and the hook with it, up to 87 over the bed. A post as narrow as the hook would swing under the nozzle. So it is long at
// its foot, from right behind the pad to the hook, and becomes shorter toward the top at 45 degrees, as the window in the side does. In front, where the squeezed arm goes in less than at the hook, it is
// thicker inside; over the side's bend it is as thick as the side, and between bend and rail it reaches out as far as the lower side. Nothing in front of the pad's rear end changes: squeezing feels the same.
// Its top gives way no more under a sideways push than that of a drawer of 7 units (configurator/tests/squeeze_test.py)
cl_pl = 26;                             // its length in front of the hook, at the foot
cl_ps = 0.064;                          // so much thicker per mm in front of the hook: full squeezed (cl_way) all of it comes to the same line
cl_pg = 0.8;                            // the window's slope over the post's
function cl_tall() = cur_u() >= slide_mid;
function cl_len() = min(cl_pl, cl_d() - cl_py()[1] - 2.5);
function cl_pf() = cl_d() - cl_len();                                          // its front end
function cl_in(y) = cl_o + cl_th()[1] + cl_ps * (cl_d() - y);                  // its inner face
function cl_pr() = slide_z() + ts_zw1() + ts_side - 2.2;                       // up to here it may stand as far out as the lower side: the rail comes
cl_keep = grid_depth < 3 ? 38 : 56;            // at the stop at least this much of the drawer stays in the cabinet
function cl_open() = min(op_L - cl_keep, max(op_far, 0.66 * op_L));
function cl_ya() = max(cl_open() - cl_root, cl_min);
function cl_short() = cl_open() - cl_root < cl_min;
function cl_th() = cl_short() ? cl_t2 : cl_t;
function cl_pad() = cl_short() ? cl_pad2 : cl_pad1;
function cl_d() = cl_open() + sk_shelf + sk_r2_len;                            // the hook's face
function cl_he(x) = cl_d() + cl_hl - cl_ln * (x - cl_hi);                      // its rear end
function cl_py() = [cl_open() - cl_pad()[0], cl_open() - cl_pad()[1]];
function cl_pz() = [op_z0() + 4.1, op_zl() - 1.2];                             // the pad: lower and upper edge
function cl_r() = slide_z() + sk_r2_z();                                       // the rail's lower edge
function cl_za() = min(op_zl() - 2.3, op_z0() + 14);                                             // the arm's upper edge
function cl_un(x) = slide_z() + ts_zw0() - ts_side + 0.5 - 6.7 - x;              // underside of hook and shoulder: 0.5 over the other rail, then 45 degrees
function cl_st() = cl_r() - 1.0;                                               // the shoulder's top, outside: passes under the short rail
function cl_zt() = cl_r() + cl_up;                                             // its top
// a ceiling over a part that has to move: threads of a bridge sag, so 0.8 of air, counted in printed layers (0.2) from the bed the drawer stands on
function cl_over(z) = op_z0() + 0.2 * ceil((z - op_z0()) / 0.2 - 0.001) + 0.8;
module cl_arm() { o = cl_o; a = cl_ya(); t = cl_th(); d = cl_d(); q = cl_py()[0]; p = cl_py()[1]; z0 = op_z0(); za = cl_za(); u = cl_pz()[0]; w = cl_pz()[1]; e = cl_he(o + t[1]); zt = cl_zt(); y1 = d + cl_hl + 1;
    // the arm, with a round corner at its root
    op_pl(z0, za) intersection() {
        offset(-1.4, $fn = 32) offset(1.4) { translate([op_si, a - 5]) square([12, 5]); polygon([[o, a - 1], [o + t[0], a - 1], [o + t[0], p], [o + t[1], d - 2], [o + t[1], e], [o + cl_rl, cl_he(o + cl_rl)], [o, cl_he(o) - cl_rl]]); }
        translate([o, a - 0.01]) square([t[0] + 1.4, 99]);
    }
    // the pad's face: ridges against slipping, an edge that is kind to the finger
    difference() {
        op_ex(q, p) polygon([[o + 0.5, u - 2.6], [-dt, u], [-dt, w - 0.6], [-dt + 0.6, w], [o + 0.5, w]]);
        for (y = [q, p]) translate([-dt, y, 0]) rotate(45) translate([-0.42, -0.42, -1]) cube([0.84, 0.84, 90]);
        for (y = [q + 2.5 : 3 : p - 2]) translate([-dt, y, 0]) rotate(45) translate([-0.3, -0.3, -1]) cube([0.6, 0.6, 90]);
        for (y = [[q, 1], [p, -1]]) op_yz(-dt - 1, o) polygon([[y[0] - y[1], w - 3 - 1], [y[0] + y[1] * 4, w + 1], [y[0] - y[1], w + 1]]);      // its upper corners, as the window's
    }
    // the post that carries the hook, with a brace in front, and the hook
    if (cl_tall()) { f = cl_pf(); op_pl(z0, za) polygon([[o, f - 1.3], [o + t[0] * 0.95, f - 1.3], [cl_in(f), f + 0.01], [o, f + 0.01]]); }
    intersection() {
        union() {
            if (cl_tall()) { f = cl_pf(); b = op_zl() + 0.3; s = -dt + op_in1; r = cl_pr();
                op_pl(z0, zt) polygon([[o, f], [cl_in(f), f], [cl_in(d), d], [o + t[1], e], [o + cl_rl, cl_he(o + cl_rl)], [o, cl_he(o) - cl_rl]]);
                intersection() {
                    op_pl(z0, zt) polygon([[-dt - 1, f], [o + 0.1, f], [o + 0.1, cl_he(o + 0.1)], [-dt - 1, cl_he(-dt - 1)]]);
                    union() { op_ex(f - 1, y1) polygon([[o + 0.1, b - 0.1], [s, b + o - s], [s, zt], [o + 0.1, zt]]);
                        if (r - b > o + dt + 3) op_ex(f - 1, y1) polygon([[s + 0.01, b + o - s - 0.01], [-dt, b + o + dt], [-dt, r], [s + 0.01, r + dt + s + 0.01]]); }
                }
            }
            else op_pl(z0, zt) polygon([[o, d - 12], [o + t[1], d - 12], [o + t[1], e], [o + cl_rl, cl_he(o + cl_rl)], [o, cl_he(o) - cl_rl]]);
            intersection() {
                union() {
                    op_pl(z0, zt) polygon([[cl_tip + 0.3, d], [cl_tip, d + 0.3], [cl_tip, d + cl_ht], [cl_hi, d + cl_hl], [o + cl_rl, cl_he(o + cl_rl)], [o + cl_rl, d]]);
                    op_pl(z0, cl_st()) polygon([[cl_tip + 0.3, d], [cl_tip, d + 0.3], [cl_tip, d + cl_hl - 1], [cl_sx, cl_he(cl_sx)], [o + cl_rl, cl_he(o + cl_rl)], [o + cl_rl, d]]);
                }
                op_ex(d - 1, y1) polygon([[cl_tip, cl_un(cl_tip)], [o + cl_rl, cl_un(o + cl_rl)], [o + cl_rl, zt], [cl_tip, zt]]);
            }
        }
        op_yz(-20, 5) polygon(cl_tall() ? [[cl_pf(), z0], [cl_pf(), zt - cl_len()], [d, zt], [y1, zt], [y1, z0]] : [[d - 12, z0], [d - 12, za], [d - cl_br(), za], [d, za + cl_br()], [d, zt], [y1, zt], [y1, z0]]);
    }
}
function cl_br() = max(1, min(8, cl_un(cl_o) - 0.5 - cl_za()));                       // the brace
// its room. Beside the floor the arm swings into the floor's edge, never into the bins' place
module cl_slot() { o = cl_o; a = cl_ya(); t = cl_th(); d = cl_d(); q = cl_py()[0]; p = cl_py()[1]; z0 = op_z0(); u = cl_pz()[0]; w = cl_pz()[1]; za = cl_za(); zt = cl_over(cl_zt()); wt = cl_over(w); i = o + t[1] + cl_way; b = cl_br() + 0.85; zl = op_zl();
    function e(x, k = 1) = cl_he(x) + cl_g[k];
    op_pl(z0 - 1, zl - 0.6) offset(0.19, $fn = 16) offset(-0.19) difference() {
        polygon(cl_tall() ? let (x = o + t[0] + 1.4, k = (i - x) / (d - q), f = cl_pf()) [[op_si, a], [o + t[0] + 1.9, a], [x, q], [x + k * (f - 2.4 - q), f - 2.4], [i, f - 1], [i, d], [i, e(i)], [op_si, e(op_si)]]
            : [[op_si, a], [o + t[0] + 1.9, a], [o + t[0] + 1.4, q], [i, d], [i, e(i)], [op_si, e(op_si)]]);
        // (the arm itself is put in afterwards: here its root's corner)
    }
    // the pad's window
    difference() {
        op_ex(q - 0.55, p + 0.55) polygon([[op_si + 0.1, u - 1.8 - 0.6], [-dt - 1, u + 0.4], [-dt - 1, wt], [op_si + 0.1, wt]]);
        for (y = [[q - 0.55, 1], [p + 0.55, -1]]) op_yz(-20, 5) polygon([[y[0] - y[1], wt - 3 - 1], [y[0] + y[1] * 4, wt + 1], [y[0] - y[1], wt + 1]]);
    }
    // its inner edges, beside the arm
    for (y = [q - 0.55, p + 0.55]) op_pl(u, wt - 3) translate([op_si, y]) rotate(45) square(cl_rl * sqrt(2), center = true);
    // the hook's window: over the side's bend, and in front of the brace
    intersection() {
        op_ex(cl_tall() ? cl_pf() - 3 : d - 20, e(-9) + 1) polygon([[-4, zl - 1], [op_si, zl - 1], [op_si, zl - 0.3], [-9, zl + 3.4 - 0.3], [-9, zt], [-4, zt]]);
        if (cl_tall()) let (f = cl_pf() - 0.6, y = d - 0.6, z1 = cl_zt()) op_yz(-20, 5) polygon([[f, zl - 9], [f, z1 - cl_len() - 0.6 + cl_pg], [y, z1 - 0.6 + cl_pg], [y, zt], [e(o) + 1, zt], [e(o) + 1, zl - 9]]);
        else op_yz(-20, 5) polygon([[d - b - 4, zl - 9], [d - b + zl - 1 - za, zl - 1], [d - 0.6, za + b - 0.6], [d - 0.6, zt], [e(o) + 1, zt], [e(o) + 1, zl - 9]]);
        op_pl(0, 199) polygon([[-9, d - 30], [-4, d - 30], [-4, e(-4)], [-5.8 - cl_rl, e(-5.8 - cl_rl)], [-6.1 - cl_rl, e(-6.1 - cl_rl, 0)], [-9, e(-9, 0)]]);
    }
}
// what the arm hangs on: a block from the bed to the arm's upper edge
module cl_anchor() { a = cl_ya(); x = cl_o + cl_th()[0] + 2.2; op_pl(op_z0(), cl_za()) polygon([[op_si - 0.3, a - 5 - (x - op_si)], [x, a - 5], [x, a], [op_si - 0.3, a]]); }
// behind the hook: inside from the bed up, outside between the wall's rails. Its rear end, which goes in first, is a wedge
module cl_shoulder() { h = -dt + op_in1; a = cl_d() + cl_hl + cl_g[0]; g = cl_g[1]; b = cl_st();
    intersection() {
        op_ex(a - 1, a + 12) polygon([[cl_sx, cl_un(cl_sx)], [h + 0.5, cl_un(h + 0.5)], [h + 0.5, b], [cl_sx, b]]);
        op_pl(0, 199) polygon([[cl_sx, cl_he(cl_sx) + cl_g[0]], [h - cl_rl, cl_he(h - cl_rl) + cl_g[0]], [h + 0.5 - cl_rl, cl_he(h + 0.5 - cl_rl) + g], [h + 0.5, cl_he(h + 0.5) + g], [h + 0.5, a + cl_sb + 2.4], [h, a + cl_sb + 2.4], [cl_sx, a + cl_sb - 0.4]]);
    }
    x = cl_o + cl_th()[1] + 1.2; op_pl(op_z0(), cl_zt()) polygon([[-dt + op_in1 + 0.3, cl_he(-dt + op_in1) + g], [x, cl_he(x) + g], [x, a + cl_sb], [-dt + op_in1 + 0.3, a + cl_sb + x + dt - op_in1 - 0.3]]); }
// ... and walls between compartments end at it: right behind it the hook's post swings in, up to over the side's bend (a wall there held it, and the drawer went neither in nor out)
module cl_free() op_pl(op_top() + 0.01, side_z1() + 1) let (x = op_chx + 0.3, a = cl_ya() - 6, e = cl_d() + cl_hl + cl_g[1] + 2) polygon([[-9, a - 1.2 - x - 9], [x, a - 1.2], [x, e + 0.8], [-9, e + 0.8 + x + 9]]);
// bottoms other than Gridfinity: a wall that keeps things off the arm
module cl_fence() if (!bt_grid()) op_pl(op_z0(), side_z1()) let (x = op_chx + 0.2, a = cl_ya() - 6, e = cl_d() + cl_hl + cl_g[1] + 2) polygon([[-dt + 2.5, a - 7], [x, a - 1.2], [x, e + 0.8], [-dt + 2.5, e + 6.6], [-dt + 2.5, e + 8.2], [x + 1.2, e + 1.4], [x + 1.2, a - 1.8], [-dt + 2.5, a - 8.6]]);
