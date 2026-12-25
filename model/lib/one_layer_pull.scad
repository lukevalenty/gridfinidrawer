// The second kind of pull for the thin drawers: every drawer the same, in the middle (one_layer_pull = "push_button"). Included by lib/one_layer.scad.
//   from 4 wide: a swing arm that a push button brings out (lib/one_layer_arm.scad)
//   narrower: there is no room for the button. A slim grip in the middle, held from the left and the right: between two grips there is as much air as grip
// The label sits on the front itself, left of the pull, at the same place on every drawer.
/* [Hidden] */
include <one_layer_arm.scad>
function mp_on() = one_layer_pull == "push_button";
function mp_arm() = grid_width >= 4;
mp_h = 10;                              // the label's place is as high as a pencil drawer's front
function mp_gh() = ol_h(cur_u()) > 12 ? 7.6 : 5.6;      // the grip's height
mp_ga = 34; mp_gb = 22; mp_gl = 22;     // its front, its waist, its length
// the grip seen from above: wider again at the front plate, rounded everywhere
module mp_grip_2d(i = 0) intersection() { offset(-3) offset(6) offset(-3) polygon([for (s = [1, -1]) let (P = [[mp_ga / 2 + 1.5 - i, 6], [mp_ga / 2 + 1.5 - i, 0.5], [mp_gb / 2 - i, -mp_gl * 0.36], [mp_gb / 2 - i, -mp_gl * 0.46], [mp_ga / 2 - i, -mp_gl + 3.4], [mp_ga / 2 - i, -mp_gl + i]]) each s > 0 ? P : [for (j = [5 : -1 : 0]) [-P[j].x, P[j].y]]]); translate([-99, -99]) square([198, 99.1]); }
// ... as a body: bottom edge 0.8 mm at 45 degrees (it lies on the bed), top edge round
module mp_grip(H, r = 1.4) { for (i = [0 : 3]) translate([0, 0, i * 0.2]) linear_extrude(0.21) mp_grip_2d(0.8 - i * 0.2);
    translate([0, 0, 0.8]) linear_extrude(H - 0.8 - r) mp_grip_2d();
    n = round(r / 0.2); for (i = [0 : n - 1]) translate([0, 0, H - r + i * 0.2 - 0.01]) linear_extrude(0.21) mp_grip_2d(r * (1 - sqrt(1 - pow((i + 0.5) / n, 2)))); }
mp_open = part == "drawer_floor" ? ma_a0 : 0;           // the arm: a little open in the print, shut in pictures
module mp_cut() if (mp_arm()) translate([face_cx, -ol_ft, 0]) ma_cut();
$mp_show = "";                          // (instructions: "body" leaves the arm out, to draw it swinging)
module mp_pull() translate([face_cx, -ol_ft, 0]) if (mp_arm()) { ma_fixed(face_w); if ($mp_show != "body") ma_arms(mp_open); } else mp_grip(mp_gh());
module mp_arm_asm() translate([face_cx, -ol_ft, -ol_drop()]) ma_arms(0);
function mp_lw() = mp_arm() ? min(47, -ma_x0(face_w) - 10 + ma_be - 5) : min(47, face_w / 2 - 28);
function mp_out() = mp_arm() ? ma_D : mp_boss;
function mp_lx() = mp_arm() ? face_cx + (ma_x0(face_w) + 10 + ma_be) / 2 : face_cx - face_w / 2 + 4.5 + mp_lw() / 2;
module mp_label_boss() if (!mp_arm()) translate([mp_lx(), -ol_ft, 0]) hull() { w = mp_lw() / 2 + 1.5; translate([-w - mp_boss, -0.01, 0]) cube([2 * w + 2 * mp_boss, 0.02, mp_h]); translate([-w, -mp_boss, 0.4]) cube([2 * w, 0.1, mp_h - 1.4]); translate([-w, -mp_boss + 1, 0]) cube([2 * w, 0.1, mp_h]); }
