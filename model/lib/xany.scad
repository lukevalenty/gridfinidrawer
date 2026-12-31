// ANY ORDER: the one connector of the cabinet's edges. It has its own names (xa_...), so that the
// drawer's hooks in lib/xclip.scad are not touched. Where the connectors go: lib/joints_cabinet.scad.
//
// Two panels P and Q meet at an edge. Each has a PAIR of hooks that grabs the other one, so every panel can come first or last: pushed on along its own hooks they
// click, pushed on across them they drop in unbent. The other panel's sockets for a pair stand in a solid BLOCK, which fits in a pocket round that pair.
//   Frame of an edge   u along it, v out of P into Q (0 = Q's inner face), w across P (0 = P's inner face, growing outward).
//   Frame of a pair    the same, seen from the panel that owns it.
// Every catching face leans 12 degrees, so that a pull draws the hook further in: tooth, ledge, shoulder and lip.

// ---- THE FIT. One number: how much room the tooth has over its ledge. More if the hooks do not click home, less if the joint feels loose (0.05 mm at a time).
xa_play = 0.106;
xa_pl = xa_play - jfs;
// how far the squash ribs in a block's pocket stand in the way (as on the test plate: 0.1); 0 = they just touch
xa_sq = 0.1;
xa_sqz = joint_style == "mixed" ? min(0, xa_sq) : xa_sq;      // (mixed: the ribs only touch)
xa_ribs = true;

xa_ta = tan(12);
xa_fit = 0.2;                           // the head beside its throat, each side
xa_b = 1.6; xa_f = 1.0; xa_c = 0.25;    // the tooth: how far it stands out, its flat tip, the chamfer on tooth and ledge
xa_st = 1.7; xa_g = 0.4; xa_t = 0.84;   // head; slit between head and spring; spring (two lines)
xa_gl = 0.32; xa_gs = 0.3; xa_x = 0.3;  // gaps: over the shoulder, under it, beside the head
xa_p0 = 1.0;                            // half the room between a pair's heads, less their travel: the post that stops them stands there
xa_go = xa_b - xa_fit + 0.25;           // a tooth may move this far (it needs xa_b - xa_fit); there the head's back meets the post
xa_dn = [0.3, 0.82];                    // room under the spring, at its root and at its far end
xa_fc = 0.6; xa_up = 0.5; xa_br = 0.9; xa_ro = 1.3;        // fillet in the spring's elbow; the bridge to the head: how far below v = 0, its thickness; round outside of the elbow
xa_X = 3.0;                             // the spring's root beyond the tooth. With 3.0 the tooth rises 0.17 while the hook is bent and settles onto its ledge when it springs back
xa_r = 4.4; xa_lip = 1.4;               // depth of a hook in its own panel; the lip over its shoulder
xa_rg = 0.15;                           // from the hook's end to the rib that carries a hanging ledge
xa_pin = xa_b - xa_fit + 0.1;           // xc_pinch = 1 draws the hooks bent by so much: the tooth just clear of its ledge

// A pair: T where the tooth catches, vt the hooks' tips, h their height. (A list in the same order as in lib/xclip.scad: 0 depth r, 1 T, 2 vt, 5 h, 7 hooks, 8 the spring's root, 10 p0.)
// What the bent spring says about the post and the slot costs time to work out, so every kind of pair does it once and carries it along: 12 turn per mm, 13 where the post
// meets the head, 14 the post's half width at v = 0 and up there, 15 the panel's half width under it, 16 the same along the slot. Make the kinds once, at the top of a file.
function xa(T, vt, h) = let (a = xa_(T, vt, h), b = concat(a, [xa_k1_(a)]), e = xa_end(b, xa_go * xa_k1(b)), c = concat(b, [xa_put(e, b, [xa_L(b), b[2] - 0.6])[1]]), d = concat(c, [[xa_hw_(c, 0, e), xa_hw_(c, c[13], e)]]))      // e: the spring's end when the head meets the post
    concat(d, [xa_neck_(d, -0.17, e), [for (v = xa_nv) xa_neck_(d, v, e)]]);
function xa_high(c, h) = [for (i = [0 : 1 : len(c) - 1]) i == 5 ? h : c[i]];        // the same kind, another height: nothing to work out again
xa_nv = [-0.17, -xa_r / 3, -2 * xa_r / 3, -xa_r + 0.5];
function xa_(T, vt, h) = [xa_r, T, vt, xa_st + xa_g + xa_t, xa_b, h, 0, 2, xa_p0 + xa_b - xa_fit + xa_st + 0.7 + xa_X, xa_t, xa_p0, [T, T]];
function xa_L(c) = c[10] + xa_b - xa_fit;                   // the head's back ...
function xa_S(c) = xa_L(c) + xa_st;                         // ... and its front
function xa_P(c) = xa_S(c) + xa_b + 0.2;                    // half width of the socket
function xa_sh(c) = c[8] - xa_S(c) < 5 ? 1.35 : 1.6;        // the shoulder's reach under the lip
function xa_x2(c) = xa_L(c) - xa_g - xa_t;                  // the spring's far side
function xa_yb(c, u) = -c[0] + xa_dn[0] + (xa_dn[1] - xa_dn[0]) * (c[8] - u) / (c[8] - xa_x2(c));       // the spring's lower face ...
function xa_yt(c, u) = xa_yb(c, u) + xa_t;                  // ... and its upper one
xa_fn = 8;                              // segments of the small roundings (radii of 0.15 to 0.6): off the true curve by 0.03 at most, at rounded corners only; the straight faces and the slopes are untouched
function xa_nn(k) = k == 0 ? 1 : 14; function xa_deg(a) = a * 180 / PI;
// Drawn bent, the spring is a beam under a side force at the tooth, and the head turns with its end. Its middle line from the root: [u, v, turned by]; k: turn per mm at the root
function xa_line(c, k) = let (n = xa_nn(k), x1 = xa_x2(c) + xa_t / 2, y0 = xa_yb(c, c[8]) + xa_t / 2, y1 = xa_yb(c, x1) + xa_t / 2, y2 = -xa_up - xa_br)
    xa_walk([c[8], y0, 0], k, [(x1 - c[8]) / n, (y1 - y0) / n], [0, (y2 - y1) / n], [y0, y1], c[1], n);
function xa_walk(p0, k, d1, d2, y, T, n) = [for (i = 0, p = p0; i <= 2 * n; i = i + 1, p = i > 2 * n ? p : let (leg = i > n, d = leg ? d2 : d1, yy = (leg ? y[1] + (i - n - 0.5) * d[1] : y[0] + (i - 0.5) * d[1]),
        da = k * norm(d) * (T - yy) / (T - y[0]), a = xa_deg(p[2] + da / 2)) [p[0] + d[0] * cos(a) - d[1] * sin(a), p[1] + d[0] * sin(a) + d[1] * cos(a), p[2] + da]) p];
function xa_e0(c) = [xa_x2(c) + xa_t / 2, -xa_up - xa_br];  // where the spring ends in the head
function xa_end(c, k) = let (L = xa_line(c, k)) L[len(L) - 1];
function xa_put(e, c, p) = let (q = p - xa_e0(c), a = xa_deg(e[2])) [e[0] + q[0] * cos(a) - q[1] * sin(a), e[1] + q[0] * sin(a) + q[1] * cos(a)];
function xa_move(c, k, p) = xa_put(xa_end(c, k), c, p);
function xa_k1(c) = c[12];
function xa_k1_(c) = 0.001 / (xa_S(c) + xa_b - xa_move(c, 0.001, [xa_S(c) + xa_b, c[1]])[0]);            // turn per mm of the tooth's travel
// a straight face of the bent head that runs through p and q when at rest: where it is at height v (e: the spring's end)
function xa_face(c, p, q, v, e) = let (a = xa_put(e, c, p), b = xa_put(e, c, q)) a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]);
function xa_back(c, v, e) = xa_face(c, [xa_L(c), 0], [xa_L(c), c[2] - 0.6], v, e);
function xa_pv(c) = c[13];                                   // the post meets the head's back here
function xa_hw_(c, v, e) = xa_back(c, v, e) - 0.12 * (1 - v / xa_pv(c));                       // half width of the post ...
function xa_neck_(c, v, e) = min(xa_x2(c) - 0.25, xa_face(c, [xa_x2(c), -xa_up], [xa_x2(c), -c[0] + 1.5], v, e) - 0.2);  // ... and of the panel under it
module xa_post_2d(c) let (p = c[13], a = c[14][0], b = c[14][1], e = c[15])
    polygon([[-e, -0.9], [e, -0.9], [e, -0.15], [a, -0.15], [a, 0], [b, p], [b - 0.3, p + 0.4], [0.3 - b, p + 0.4], [-b, p], [-a, 0], [-a, -0.15], [-e, -0.15]]);
module xa_spring_2d(c, k) let (L = xa_line(c, k), h = xa_t / 2, n = xa_nn(k), B = [for (i = [n : 2 * n]) L[i]], s = atan((xa_dn[1] - xa_dn[0]) / (c[8] - xa_x2(c)))) difference() {
    union() {
        polygon(concat([for (i = [0 : n]) let (p = L[i], a = xa_deg(p[2]) - s) [p[0] - sin(a) * h, p[1] + cos(a) * h]], [for (i = [n : -1 : 0]) let (p = L[i], a = xa_deg(p[2]) - s) [p[0] + sin(a) * h, p[1] - cos(a) * h]]));
        polygon(concat([for (p = B) let (a = xa_deg(p[2])) [p[0] + cos(a) * h, p[1] + sin(a) * h]], [for (i = [n : -1 : 0]) let (p = B[i], a = xa_deg(p[2])) [p[0] - cos(a) * h, p[1] - sin(a) * h]]));
        let (p = L[n]) translate([p[0], p[1]]) rotate(xa_deg(p[2])) { circle(h, $fn = 2 * xa_fn); translate([0, -0.05]) square([h, h + 0.05]);
            translate([h - 0.02, h - 0.07]) difference() { translate([0, -0.1]) square([xa_fc, xa_fc + 0.1]); translate([xa_fc, xa_fc]) circle(xa_fc, $fn = 2 * xa_fn); } }
    }
    let (p = L[n]) translate([p[0], p[1]]) rotate(xa_deg(p[2])) translate([-h, -h]) difference() { translate([-0.2, -0.2]) square(xa_ro + 0.2); translate([xa_ro, xa_ro]) circle(xa_ro, $fn = 3 * xa_fn); }
}
module xa_head_2d(c) let (S = xa_S(c), L = xa_L(c), T = c[1], vt = c[2], vs = -xa_lip - xa_gl, b = xa_b, ta = xa_ta, sh = xa_sh(c))
    offset(r = 0.15, $fn = xa_fn) offset(r = -0.4, $fn = xa_fn) offset(delta = 0.25)
        polygon([[S, vs - sh * ta], [S, T + b * ta], [S + b - xa_c, T + xa_c * ta], [S + b, T + xa_c], [S + b, T + xa_f], [S + 0.75, vt], [L + 0.5, vt], [L, vt - 0.6],
            each [for (i = [0 : 5]) let (q = xa_fc + 0.12, w = i * 90 / 5) [L + q - q * cos(w), xa_yt(c, L) + xa_gs + q - q * sin(w)]], [S + sh, xa_yt(c, S + sh) + xa_gs], [S + sh, vs - 0.35], [S + sh - 0.35, vs - 0.35 * ta]]);
module xa_2d(c, pin = xc_pinch) let (k = pin * xa_pin * xa_k1(c), L = xa_line(c, k), e = L[len(L) - 1]) {
    offset(r = -0.18, $fn = xa_fn) offset(r = 0.18, $fn = xa_fn) {                  // (rounds the slit's closed end)
        xa_spring_2d(c, k);
        translate([e[0], e[1]]) rotate(xa_deg(e[2])) translate(-xa_e0(c)) {
            translate([xa_x2(c), -xa_up - xa_br - 0.02]) difference() { square([xa_g + xa_t + 0.5, xa_br + 0.02]); translate([0, xa_br - 0.28]) difference() { translate([-0.1, 0]) square([0.4, 0.4]); translate([0.3, 0]) circle(0.3, $fn = xa_fn); } }
            intersection() { xa_head_2d(c); translate([xa_L(c), -xa_up - xa_br - 0.6]) square([1, 2]); }
        }
    }
    translate([e[0], e[1]]) rotate(xa_deg(e[2])) translate(-xa_e0(c)) xa_head_2d(c);
}
module xa_root_2d(c) let (x = c[8], a = -c[0], b = xa_yt(c, x)) {        // where the spring grows out of the panel
    translate([x - 0.02, a - 0.3]) square([0.6, b + xa_gs + 0.6 - a]);
    for (m = [0, 1]) translate([x, m ? a : b + xa_gs]) mirror([0, 1 - m]) translate([-0.3, 0]) difference() { translate([0, -0.05]) square([0.32, xa_gs + 0.07]); circle(0.3, $fn = xa_fn); }
}
module xa_sides() for (m = [1, -1]) scale([m, 1, 1]) children();
// The hooks (added to their panel). bed = -1: they start on the bed; 2: they float over the panel's skin and end in the air. The two layers there stand back a little.
// ph: how high the post between the heads stands. $xt as in lib/xclip.scad: 1 without the moving parts, 2 only these, 3 what has to be solid: behind the spring's root, and the lip
module xa_tine(c, bed, ph) if ($xt == 3) {
    translate([c[8] + 0.1, -c[0] - 0.2, 0.01]) cube([1, xa_t + xa_gs + xa_dn[0] + 0.2, c[5] - 0.02]);
    translate([xa_S(c) + xa_x + 0.4, 0.05 - xa_lip, 0.01]) cube([c[8] - xa_S(c) - xa_x - 0.4, xa_lip - 0.1, c[5] - 0.02]);
} else {
    if ($xt != 2) linear_extrude(ph) xa_post_2d(c);
    if ($xt != 1) difference() {
        linear_extrude(c[5]) xa_2d(c);
        translate([0, 0, bed < 0 ? -0.01 : c[5] - 0.4]) linear_extrude(0.41) difference() { translate([-5, -c[0] - 1]) square([40, 40]); { offset(delta = -0.15) union() { xa_2d(c); translate([c[8] - 0.1, xa_yb(c, c[8])]) square([1, xa_t]); }
            offset(delta = bed == 2 ? -0.05 : -0.08) union() { xa_spring_2d(c, xc_pinch * xa_pin * xa_k1(c)); translate([c[8] - 0.1, xa_yb(c, c[8])]) square([1, xa_t]); } } }     // (the thin spring less, or its first line breaks)
        if ($xt == 2) translate([c[8] - 0.75, -c[0] - 1, -1]) cube([5, 5, c[5] + 2]);
    }
    if ($xt != 2) linear_extrude(c[5]) xa_root_2d(c);
}
module xa_tines(c, bed = -1, ph) xa_sides() xa_tine(c, bed, ph);
// What a panel gives up for its own pair: the slot, open on the panel's inner face up to hi, on through its own end up to v1; and a bevel where the release key goes in
module xa_slot_2d(c, v1) let (S = xa_S(c), g = xa_x, x = c[8], sh = xa_sh(c), x1 = S + sh + g, r = c[0], q = -0.01)
    polygon(concat([[q, v1], [q, 0], [c[15], 0]], [for (i = [0 : 3]) [c[16][i], xa_nv[i]]],
        [[xa_x2(c) - 0.25, -r], [x, -r], [x, xa_yt(c, x) + xa_gs], [x1, xa_yt(c, x1) + xa_gs], [x1, -xa_lip], [S + g + 0.2, -xa_lip - (sh - 0.2) * xa_ta], [S + g, -xa_lip - (sh - 0.2) * xa_ta + 0.2]],
        [[S + g, 1.0], [S + xa_b + 0.35, 2.0], [S + xa_b + 0.35, v1]]));
module xa_own_cut(c, hi, v1 = 3) xa_sides() {
    translate([0, 0, -1]) linear_extrude(hi + 1) xa_slot_2d(c, v1);
    let (x = xa_S(c) + xa_x) translate([0, 0.02, 0]) rotate([90, 0, 0]) linear_extrude(xa_lip + 0.3) polygon([[x - 0.1, -0.1], [x + 0.6, -0.1], [x - 0.1, 0.6]]);
}
// The other panel's socket, up to ve. hang: the ledge hangs in the air while it prints (the walls: outer face on the bed). Then its front edge is the lowest layer, a strip that
// bridges from the hook's own panel to a rib beyond the hook's end, and droop is the room for its sagging.
module xa_sock_2d(c, droop, ve, lev = -1) let (S = xa_S(c), f = xa_fit, T = c[1], P = S + xa_b + 0.2, a = xa_pl + droop, q = -0.01, m = 1.2, e = T + (xa_b - f - xa_c) * xa_ta - a)
    polygon([[q, -1], [S + f + m, -1], [S + f + m, 0], [S + f + m - 0.422, 0.422], [S + f, 1.9], [S + f, e - xa_c - max(lev, 0)], [S + f + xa_c, e - max(lev, 0)], [P, lev >= 0 ? e - lev : T - 0.2 * xa_ta - a], [P, ve], [q, ve]]);
module xa_socket(c, hang = false, droop = 0) xa_sides() let (lo = -0.25, ve = c[2] + 0.3) translate([0, 0, lo]) if (!hang) linear_extrude(40) xa_sock_2d(c, droop, ve); else {
    linear_extrude(c[5] + xa_rg - lo) xa_sock_2d(c, droop, ve);
    for (k = [0 : 4]) translate([0, 0, c[5] + xa_rg - lo - 0.001 + (k == 0 ? 0 : 0.3 + k * 0.1)]) linear_extrude(40) xa_sock_2d(c, droop, ve, k * 0.1);
}

// ---- the block round the sockets, its pocket in the other panel, and the ribs in that pocket. Frame of the edge: the block belongs to Q
xa_bw = 6.8; xa_bg = 0.2;               // half its width; room beside it
xa_bG = xa_bg - 2 * jfs;
xa_bt = 0.5;                            // room over it (the pocket's roof is a bridge)
// a rib up a pocket's side that faces +v: its crest stands h proud, over w0 .. t
module xa_rib(h, t, w0 = 0.5, w1 = 1.1, b = 0.6) hull() { translate([-b, -0.3, w0]) cube([2 * b, 0.301, t - w0]); for (q = [w1, t - 0.01]) translate([-0.25, -0.3, q]) cube([0.5, 0.3 + h, 0.01]); }
// f: the pocket's face towards P; bh: the block's height; at: the ribs beside the block, [v, where they start]
xa_at = [[1.9, 0.5], [4.9, 0.5]]; xa_a45 = [[1.4, 2.0], [3.2, 3.8]];         // the second for a 45 degree seam: there the pocket has sides only behind the seam
module xa_rib_set(f, bh, at = xa_at) if (xa_ribs && !jc) for (s = [1, -1]) scale([s, 1, 1]) {
    for (q = at) translate([xa_bw + xa_bG, q[0], 0]) rotate(90) xa_rib(max(0.01, xa_bG + xa_sqz + (jfs > 0 ? 2 * joint_fit : 0)), bh - 0.05, q[1], q[1] + 0.6, b = q[1] > 1 ? 0.45 : 0.6);
    translate([6.1, f, 0]) xa_rib(max(0.01, 0.08 + xa_sqz - jfs + (jfs > 0 ? 2 * joint_fit : 0)), bh - 0.05);
}
