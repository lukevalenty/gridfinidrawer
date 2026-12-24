// Beside every hook (or between the two of a pair) stands a solid post of the panel that owns the hooks (lib/xclip.scad: xf_post_2d). It stops a hook that is
// bent too far, and it is what keeps a hook out of a foreign socket: of the post the owner keeps only a part, and in the neighbour's socket a rib stands where
// the rest was. In every kind the layer on the bed stays, both ways, so every hook keeps its stop. There are four kinds:
//    1, -1   over the layer on the bed only one side: the neighbour's rib stands on the other, the +u or the -u side of the middle
//    2       only the layer on the bed: the rib is all that is over it
//    3       the whole post, but short: the rib is the far end
// A post of kind 1, -1 or 3 goes into no socket of another kind, also not upside down (1 and -1 swap, 2 and 3 stay); one of kind 2 not into 3. They meet more
// than 2 mm before the hooks catch. OFF: keys should be visible, and these ribs brush the bent hooks on their way in. Frame as in lib/xclip.scad: u along the edge, v into the neighbour, w across. Ribs stay pk_e inside the post's outline:
// the hooks bend up to there.
pk_on = false;                          // false: every post whole, no ribs
pk_f = [1.0, 1.4];                      // kind 1: the post's foot, which stays whole (at the seam the post has a waist of 1.1 mm: half of it would not hold); where the rib begins
pk_g = 0.2;                             // ... and half the gap between post and rib
pk_w = [1.5, 1.9];                      // kinds 1, 2: the post's layer, where the rib begins
pk_v = [2.6, 3.4];                      // kind 3: the post's end, where the rib begins (over the bed it starts as a bridge that may sag). Not shorter: the bent hook meets the post near its end
pk_e = 0.15;
module pk_post_2d(c) scale([c[7] == -1 ? -1 : 1, 1]) offset(delta = 0.01) xf_post_2d(c);      // (beside a lone hook it leans to one side)
// what the owner gives up
module pk_cut(c, k) if (pk_on) {
    if (abs(k) == 1 || k == 2) translate([0, 0, pk_w[0]]) linear_extrude(20) intersection() { pk_post_2d(c); if (k == 2) translate([-6, 0]) square([12, 20]); else scale([k, 1]) translate([-pk_g, pk_f[0]]) square([6, 20]); }
    if (k == 3) let (v = pk_v[0], w = xf_hw(c, v)) translate([0, 0, -1]) linear_extrude(20) intersection() { pk_post_2d(c); polygon([[-6, v - 0.3], [-w, v - 0.3], [-w + 0.3, v], [w - 0.3, v], [w, v - 0.3], [6, v - 0.3], [6, 20], [-6, 20]]); }
}
// what stays in the neighbour's socket; h: the socket's height (its ceiling, or more). Beside a lone hook everything behind the post is solid, on to the socket's end
// free: at its far side the socket is open (the panels' mitred edges), so the rib of kind 3 is held on one side only: it starts at 45 degrees there and needs no bridge
module pk_rib(c, k, h, free = false) if (pk_on) let (p = xf_pv(c), w = function (v) xf_hw(c, v) - pk_e, lone = c[7] != 2) scale([lone ? c[7] : 1, 1, 1]) {
    if (abs(k) == 1) let (s = lone ? k * c[7] : k) scale([s, 1, 1]) translate([0, 0, pk_w[1]]) linear_extrude(h - pk_w[1]) polygon([[pk_g, pk_f[1]], [w(pk_f[1]), pk_f[1]], [w(p), p], [w(p), 9], [pk_g, 9]]);
    if (k == 2) translate([0, 0, pk_w[1]]) linear_extrude(h - pk_w[1]) polygon(concat([[w(0.2), 0], [w(p), p], [w(p), 9]], lone ? [[-5, 9], [-5, 0]] : [[-w(p), 9], [-w(p), p], [-w(0.2), 0]]));
    if (k == 3) let (o = pk_v[1]) intersection() { if (free) rotate([90, 0, 90]) translate([0, 0, -20]) linear_extrude(40) polygon([[o, -1], [o, 0.2], [o + 30, 30.2], [o + 30, -1]]); else translate([-20, 0, -1]) cube([40, 40, 40]); translate([0, 0, -0.5]) linear_extrude(h + 0.5) polygon(concat([[w(o), o], [w(p), p], [w(p), 9]], lone ? [[-5, 9], [-5, o]] : [[-w(p), 9], [-w(p), p], [-w(o), o]])); }
}
