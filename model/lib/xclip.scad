// Crossed clips: the any-order joint of the cabinet and the drawers.
//
// Every joint is an edge between two panels. Panel A leaves along its own outward normal, panel B along its own. One clip
// of each holds the other: it bends and clicks when the OTHER panel is pushed on along its tines, and drops in sideways,
// unbent, when its own panel is pushed on. So it does not matter which panel was there first.
//
// Frame of a clip (place(o, U, V, W)): u along the edge, v out of the owner's edge into the neighbour (0 = the neighbour's
// inner face), w across the owner's thickness (0 = its inner face, growing outward = the way the owner leaves).
// The socket is open toward +w, all the way out of the neighbour's end; a face socket (blind) is closed there.
//
// Clip: [r, vb, vt, t, b, h, w0, n]  r root depth in the owner, vb catch depth, vt tip, t tine width, b barb, h tine height,
//        w0 the tine's inner side, n = 2 a pair of tines, +1 / -1 one tine on that side of the post
xc_post = 1.0;          // least half width of the post between the tines
xc_kind = "caught"; // [now, lean, two, duo, caught]     (the kinds are described below)
xc_fit = xc_kind == "caught" ? 0.25 : 0.2;           // tine to throat, each side
xc_own = 0.35;          // tine to its own panel, outer side
xc_strain = 0.026;      // wanted peak strain when the barb is bent in (beam)
function xc_L(c) = c[0] + c[1];
function xc_tw(r, vb, b, t1 = 2.2) = min(t1, max(1.6, xc_strain * (r + vb) * (r + vb) / (1.5 * (b - xc_fit + 0.1))));
function xc_flex(c) = c[4] - xc_fit + (xc_new ? 0.45 : 0.35);
// The release key's prongs end xc_kp0 from the centre. Each stem stands just as far outside that as it must bend there
// (at v = -1.05) for its barb to come free, so one key fits every clip and bends none further than needed.
// kind of prong: "now" (the first, plain kind), "lean" (stiff head on a thin root that stands under the load), "two" (lean,
// and the walls' prongs also hold sideways: a lip of the socket lies over the barb), "duo" (lean with two teeth one behind the
// other, a thick knee and a thin foot; the lone tines of the panels are nearly as high as the walls' prongs)
// "caught": a stiff head with one big tooth on a long, thin spring that runs along the panel's edge. The spring only positions
// the head: under load the head's shoulder sits under a solid lip of its own panel. A post of the same panel stands beside
// the head (between the two of a pair) and stops it near its tip when it is pressed in too far. A pair each way in every place.
xc_new = xc_kind != "now";
xc_two = xc_kind == "two";
xc_cgt = xc_kind == "caught";
xc_duo = xc_kind == "duo" || xc_cgt;     // (what both share: blocks and places)
xd_post = 0.6; xd_flex = 0.4; xd_t = 2.8;       // duo: half the web between the tines, spare room behind them, head thickness
xd_sh = true;            // duo: a solid shoulder behind the hooks' roots
xd_rel = true; xd_ru = 7.3;             // duo: notches beside a pair's knees for the release key, out to here
xd_b = [0.9, 1.2];      // duo: the two teeth; the lower one is lower because the tine turns about its foot
// caught, in the frame above. c = [r depth of the slot, T the tooth's catch, vt tip, thickness of head and spring together,
// tooth, h, w0, n, root of the spring (its outer end, from the pair's middle), t spring, p0, [T, T]]
// Version 4: made to work on printers that print up to 0.1 mm too fat or 0.15 mm too thin on every face.
xf_b = 1.6;  xf_f = 1.0; xf_fl = 0.12;       // the tooth: how far it stands out, its flat tip, how far that leans (upright when the hook is bent in)
xf_slope = 12;          // one setting for all edge hooks, drawer and cabinet, in degrees: tooth and ledge, and the shoulder and the lip it rests on, lean by this
                        // much, so that a pull draws the hook further onto its ledge (0 would be square)
xf_tan = tan(xf_slope);
xf_ta = xf_tan;
xf_play = 0.2;          // the tooth's tip passes this high over the ledge's front edge. It has to: tip and edge would meet if the parts are 0.1 mm fat or the ledge sags
// The ledge is drawn as one true slope. It runs across the neighbour's layers, so it prints as stairs of one 0.2 mm layer, cut at each layer's middle.
// The first stair has to be a little wider than one line: at 0.47 the slicer left it out in some places. So the slope is drawn a hair higher (0.01; 0.03 at 15 degrees).
xf_pl = xf_play - (joint_style == "mixed" ? 0.12 + joint_fit : 0);      // (mixed joints: 0.08, the tooth catches almost at once)
xf_s1 = 0.5;
function xf_up1(ta) = max(0, xf_s1 * ta - 0.1);
xf_st = 1.7; xf_g = 0.42; xf_t = 0.84;  // head; slit between head and spring; spring: two lines ...
xf_te = 1.05; xf_tr = 0.35; xf_wr = 2;    // ... thicker in its elbow, and at its root by this much, over this length
xf_nc = 0.3;             // the nose ends this much sooner (not more: a shorter tooth prints hollow) ...
// ... and the socket is deeper, its roof on a whole layer: the roof is a bridge and sags by up to 0.5 mm. 0.7 mm stay free (0.6 in walls: no roof there)
function xf_ve(c) = let (t = c[1] - xf_pl, z0 = t - floor(t / 0.2 + 0.01) * 0.2, w = z0 > 0.02 && z0 < 0.18) ceil((c[2] + (w ? 0.3 : 0.32) - (w ? z0 : 0)) / 0.2 - 0.01) * 0.2 + (w ? z0 : 0);
xf_dc = 0.6;             // the drawer's blocks are this much shorter than their pockets: 0.7 mm free
xf_sh = 1.6; xf_gl = 0.32; xf_gs = 0.38; xf_x = 0.4; xf_gn = 0.4;     // the shoulder's reach under the lip; gaps: over it, under it, beside the head, beside the elbow
xf_gL = joint_style == "mixed" ? 0.22 - 2 * joint_fit : xf_gl;      // (mixed joints: the head then gives way less before its shoulder rests. Bent in, it still clears the lip by 0.05 with 0.12 here; under 0.2 the slit would print shut)
xf_tl = xf_tan;         // shoulder and lip rise towards the outside: a load pushes the hook onto its ledge
xf_p0 = 2.2;            // half the room between a pair's heads, less their travel: the post (on walls and panels it stands on their skin)
xf_p1 = 1.95;           // ... wider where it stands on its foot alone: sides into the face
xf_p2 = 2.2;            // ... and the floor's
xf_go = xf_b - xc_fit + 0.59;           // the tooth may move this far (it needs xf_b - xc_fit, and 0.45 more when both parts are 0.15 too fat); there the head's back meets the post
xf_el = 0.12;            // the slot is this much deeper under the spring's elbow, which swings down as the hook bends
xf_dn = [0.38, 1.1];  xf_dp = 1.9;         // room under the spring, at its root and at its far end (it moves most there); how it grows
xf_fc = 0.65; xf_ge = 0.42;               // fillet in the spring's elbow; radius of the slit's closed end
xf_up = 0.45; xf_br = 1.0; xf_rb = 0.35;   // the bridge from the spring to the head: its top is this far below v = 0; its thickness; fillet where the head's back stands on it
function xf_shc(c) = c[8] - xf_S(c) < 5 ? 1.35 : xf_sh;                            // short spring: the head turns nearer its lip
function xf_lip(r) = r < 4.7 ? 1.0 : r < 5.5 ? 1.25 : r < 6.5 ? 1.6 : 1.9;
function xf_len(r) = r < 4.7 ? 5.7 : r < 5.5 ? 4.9 : r < 6.5 ? 4.3 : 3.9;        // the spring's root beyond the tooth
// the ledge's height lies on a whole 0.2 mm layer of the neighbour (z0: what is left over between v = 0 and its layers), the tooth xf_pl above it
function xf_T(vt, z0) = floor((vt - 2.0 - xf_pl - z0) / 0.2 + 0.01) * 0.2 + z0 + xf_pl;
function xf_L(c) = c[10] + xf_b - xc_fit; function xf_S(c) = xf_L(c) + xf_st;     // the head's back and front face
function xc_w(c) = xc_cgt ? c[8] : max(xc_P(c), xc_ro(c) + xc_own);              // half width of everything the owner gives up
xc_kp0 = 4.05; xc_kp1 = 6.0;
function xc_rel(c) = (c[4] - xc_fit + 0.1) / (1 + 1.5 * (c[1] + 1.05) / max(1, c[0] - 1.05));
function xc_S(c) = xc_cgt ? xf_S(c) : xc_duo ? xd_post + xd_flex + c[4] - xc_fit + c[3] : xc_new ? xc_post - 0.1 + xc_flex(c) + c[3] : max(xc_kp0 + 0.03 + xc_rel(c), xc_post - 0.05 + xc_flex(c) + c[3]);       // stem's outer side
function xc_po(c) = xc_duo ? xd_post : xc_S(c) - xc_flex(c) - c[3];      // post's half width
function xc_P(c) = xc_S(c) + c[4] + (xc_cgt ? 0.35 : 0.2);              // pocket's half width
// ve: how deep the socket may go into the neighbour; ramp: length of the barb from its catch to its tip
function xc(r, ve, h, w0 = 0, n = 2, b = 1.2, ramp = 1.75, t1 = 2.2, X = undef, p0 = xf_p0, z0 = 0) = let (vt = ve - 0.3, vb = vt - ramp)
    xc_cgt ? let (T = xf_T(vt, z0), c = [r, T, vt, xf_st + xf_g + xf_t, xf_b, h, w0, n, p0 + xf_b - xc_fit + xf_st + 0.7 + (is_undef(X) ? xf_len(r) : X), xf_t, p0, [T, T]]) concat(c, [xf_tab(c)]) :
    xc_duo ? let (T = xc_vs(vt)) [r, T[0], vt, xd_t, xd_b[1], h, w0, n, 1.9, xc_dtr(r), 0, T] :
    xc_new ? [r, xc_vb(vt), vt, 2.6, 1.2, h, w0, n, 1.8, xc_tr(r), 0] : [r, vb, vt, xc_tw(r, vb, b, t1), b, h, w0, n, 0, 0, 0];
// new kinds: c[8] how far the root stands outside the head's middle, c[9] root thickness, c[10] barb height (0: the full height)
function xc_vb(vt) = vt <= 6.1 ? vt / 2 : vt - 3.4;      // a long, sturdy barb
// duo: where the two teeth catch. One layer (0.2) or a multiple lies between the socket's two ledges and its own bed
function xc_vs(vt) = vt <= 6.15 ? [2.3, 4.3] : vt < 7.1 ? [2.8, 5.2] : [2.7, 5.1];
function xc_dtr(r) = r < 5.5 ? 1.3 : r < 6.6 ? 1.5 : r < 7.5 ? 1.6 : 1.8;
function xc_tr(r) = r < 5 ? 1.3 : r < 7 ? 1.6 : 2.0;
function xc_both(c, bh) = [for (i = [0 : len(c) - 1]) i == 10 ? bh : c[i]];
function xc_root(c) = xc_cgt ? c[8] : xc_S(c) - c[3] / 2 + c[8];         // the root's middle
function xc_ro(c) = xc_cgt ? c[8] : xc_new ? max(xc_S(c), xc_root(c) + c[9] / 2) : xc_S(c);      // outermost part of the stem below v = 0
function xc_e(c, v) = let (q = max(0, min(1, (0.2 - v) / 2.2))) q * q * (3 - 2 * q);   // 0 head .. 1 root
xc_pinch = 0;           // 0..1 draws the tines bent in (checks and pictures)
function xc_bend(c, v) = let (l = xc_L(c) + 0.3, s = max(0, v + c[0]) / l) s <= 1 ? s * s * (3 - s) / 2 : 1 + 1.5 * (s - 1);
module xc_sides(c) for (m = c[7] == 2 ? [1, -1] : [c[7]]) scale([m, 1, 1]) children();

module xc_tine_2d(c) if (xc_cgt) xf_2d(c); else if (xc_new) xc_lean_2d(c); else let (r = c[0], vb = c[1], vt = c[2], t = c[3], b = c[4], S = xc_S(c), d = (b - xc_fit + 0.1) * xc_pinch, n = 10,
        out = concat([for (i = [0 : n]) [S, -r + i * (r + vb) / n]], [[S + b, vb + b * tan(8)], [S + b, vb + 0.45], [S - 0.3, vt]]),
        in = [[S - t + 0.4, vt], [S - t, vt - 0.4], for (i = [n : -1 : 0]) [S - t - 0.2 * (1 - i / n), -r + i * (r + vb - 0.5) / n]])
    polygon([for (p = concat(out, in)) [p[0] - d * xc_bend(c, p[1]), p[1]]]);
function xd_e(v, vk, wl) = let (q = max(0, min(1, (vk - v) / wl))) q * q * (3 - 2 * q);
function xd_pinch(c) = let (T = c[11]) max(xd_b[0] - xc_fit + 0.1, (xd_b[1] - xc_fit + 0.1) / xc_lbend(c, T[1]));
module xc_duo_2d(c) let (r = c[0], T = c[11], vt = c[2], t = c[3], S = xc_S(c), d = xd_pinch(c) * xc_pinch, n = 30, o = xc_root(c), h = c[9] / 2, f = 0.3, rr = 0.15,
        V = [for (i = [0 : n]) -r + i * (r + T[0]) / n],
        out = concat([for (v = V) [S + (o + h - S) * xd_e(v, 1.2, 1.8), v]],
            [[S + xd_b[0] - rr, T[0]], [S + xd_b[0], T[0] + rr], [S + xd_b[0], T[0] + f], [S, T[1] - 0.5], [S, T[1]],
             [S + xd_b[1] - rr, T[1]], [S + xd_b[1], T[1] + rr], [S + xd_b[1], T[1] + f], [S - 0.1, vt]]),
        in = [[S - t + 0.9, vt], [S - t + 0.5, vt - 0.4], [S - t, vt - 2.6], for (i = [n : -1 : 0]) if (V[i] < vt - 2.7) [S - t + (o - h - S + t) * xd_e(V[i], -0.4, 2.2), V[i]]])
    polygon([for (p = concat(out, in)) [p[0] - d * xc_lbend(c, p[1]), p[1]]]);
module xc_lean_2d(c, barb = true) if (xc_duo) xc_duo_2d(c); else let (r = c[0], vb = c[1], vt = c[2], t = c[3], b = c[4], S = xc_S(c), d = (b - xc_fit + 0.1) * xc_pinch, n = 24, o = xc_root(c), h = c[9] / 2,
        V = [for (i = [0 : n]) -r + i * (r + vb) / n], tip = xc_ramp_u(c),
        out = concat([for (v = V) [S + (o + h - S) * xc_e(c, v), v]], barb ? [[S + b, vb], [S + b, vb + 0.45]] : [[S, vb + 0.45 + (vt - vb - 0.45) * b / (b + 0.3)]], [[S - 0.3, vt]]),
        in = [[S - t + 0.9, vt], [S - t + 0.5, vt - 0.4], [S - t, vt - 2.6], for (i = [n : -1 : 0]) if (V[i] < vt - 2.7) [S - t + (o - h - S + t) * xc_e(c, V[i]), V[i]]])
    polygon([for (p = concat(out, in)) [p[0] - d * xc_lbend(c, p[1]), p[1]]]);
function xc_ramp_u(c) = 0;
function xc_lbend(c, v) = let (k = c[0] - 1, x = v + c[0]) x <= 0 ? 0 : x < k ? x * x / (2 * k) / (c[1] + c[0] - k / 2) : (x - k / 2) / (c[1] + c[0] - k / 2);   // the root bends, the head turns
xc_br = 1.4;            // the two-way barb's ramp on the side that meets the neighbour
module xc_lean_tine(c) if (c[10] == 0) linear_extrude(c[5]) xc_lean_2d(c); else {
    linear_extrude(c[5]) xc_lean_2d(c, false);
    let (S = xc_S(c), b = c[4], d = (b - xc_fit + 0.1) * xc_pinch) difference() {
        linear_extrude(c[10]) intersection() { xc_lean_2d(c); translate([S - 0.7 - d * 1.3, c[1] - 0.6]) square([10, 20]); }
        translate([S - d * 1.0, c[1] - 1, 0]) rotate([-90, 0, 0]) translate([0, 0, 0]) linear_extrude(20) polygon([[0.04, 0.5], [b + 3, 0.5], [b + 3, -xc_br * (b + 3) / b], [0.04, 0]]);
    }
}
// ---- the caught hook. Drawn bent, its spring is a beam under a side force at the tooth, and the head turns with its end.
function xf_x2(c) = xf_L(c) - xf_g - xf_te;                                            // the spring's far side
function xf_yb(c, u) = -c[0] + xf_dn[0] + (xf_dn[1] - xf_dn[0]) * pow((c[8] - u) / (c[8] - xf_x2(c)), xf_dp);     // the long leg's lower face ...
function xf_yt(c, u) = xf_yb(c, u) + xf_t + xf_tr * pow(max(0, min(1, (u - c[8] + xf_wr) / xf_wr)), 2);            // ... and its upper one
xf_fn = 12;              // the small roundings: 12 corners to a circle, 0.01 mm off a true one at most; the step back is a plain one (delta), which gives the same shape with fewer points. (Each hook is there up to 60 times)
xf_n = 14; function xf_deg(a) = a * 180 / PI;
// the spring's middle line from its root: [u, v, turned by (radians)]; k: turn per mm at the root
function xf_rest(c) = let (n = xf_n, x1 = xf_x2(c) + xf_te / 2, y1 = xf_yb(c, x1) + xf_t / 2, y2 = -xf_up - xf_br)        // ... at rest
    concat([for (i = [0 : n]) let (u = c[8] + (x1 - c[8]) * i / n) [u, xf_yb(c, u) + xf_t / 2]], [for (i = [1 : n]) [x1, y1 + (y2 - y1) * i / n]]);
function xf_line(c, k) = let (P = xf_rest(c)) xf_walk([P[0][0], P[0][1], 0], k, P, c[1]);
function xf_walk(p0, k, P, T) = [for (i = 0, p = p0; i <= 2 * xf_n; i = i + 1, p = i > 2 * xf_n ? p : let (d = P[i] - P[i - 1], yy = (P[i][1] + P[i - 1][1]) / 2,
        da = k * norm(d) * (T - yy) / (T - P[0][1]), a = xf_deg(p[2] + da / 2)) [p[0] + d[0] * cos(a) - d[1] * sin(a), p[1] + d[0] * sin(a) + d[1] * cos(a), p[2] + da]) p];
function xf_e0(c) = [xf_x2(c) + xf_te / 2, -xf_up - xf_br];                             // where the spring ends in the head
// Worked out once for each kind of clip and carried in it as c[12], since every walk along the spring takes long and every hook needs many:
// [turn per mm of the tooth's travel, the spring's end when the head meets the post, the outline as it is drawn (xc_pinch)]
function xf_tab(c) = let (k1 = 0.001 / (xf_S(c) + xf_b - xf_put(xf_end(c, 0.001), c, [xf_S(c) + xf_b, c[1]])[0]), e = xf_end(c, xf_go * k1)) vl ? [k1, e] : let (k = xc_pinch * xf_pin * k1, L = xf_line(c, k)) [k1, e, [L[len(L) - 1], xf_spring(c, L)]];      // (vl: lib/view_light.scad draws no springs)
function xf_end(c, k) = let (L = xf_line(c, k)) L[len(L) - 1];
function xf_put(e, c, p) = let (q = p - xf_e0(c), a = xf_deg(e[2])) [e[0] + q[0] * cos(a) - q[1] * sin(a), e[1] + q[0] * sin(a) + q[1] * cos(a)];
function xf_at(c, s) = s == xf_go ? c[12][1] : xf_end(c, s * xf_k1(c));        // the spring's end after the tooth has moved by s
function xf_k1(c) = c[12][0];
function xf_trav(c, v, s) = xf_L(c) - xf_put(xf_at(c, s), c, [xf_L(c), v])[0];                        // the head's back at height v has moved so far
xf_pin = xf_b - xc_fit + 0.1;           // xc_pinch = 1: the tooth just clear of its ledge, 0.1 off centre. The stop: xc_pinch = xf_go / xf_pin
// a straight face of the bent head that runs through p and q when at rest: where it is at height v. (The head also drops as it turns.)
function xf_face(c, p, q, v, s) = let (e = xf_at(c, s), a = xf_put(e, c, p), b = xf_put(e, c, q)) a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]);
function xf_back(c, v, s) = xf_face(c, [xf_L(c), 0], [xf_L(c), c[2] - 0.6], v, s);
function xf_pv(c) = xf_put(xf_at(c, xf_go), c, [xf_L(c), c[2] - xf_nc - 0.6])[1];            // the post meets the head's back here
function xf_hw(c, v) = xf_back(c, v, xf_go) - 0.1 * (1 - v / xf_pv(c));                       // half width of the post
function xf_neck(c, v) = v > -0.16 ? xf_hw(c, 0) : min(xf_x2(c) - xf_gn, xf_face(c, [xf_x2(c), -xf_up], [xf_x2(c), -c[0] + 1.5], v, xf_go) - 0.36); // ... and of the panel under it
xf_fo = -0.05;           // the post widens here; the spring's end hangs 0.4 above it (0.3 fused when both were printed 0.15 too fat)
module xf_post_2d(c) let (p = xf_pv(c), a = xf_hw(c, 0), b = xf_hw(c, p), e = xf_neck(c, -0.17), i = c[7] == 2 ? undef : 1) if (c[7] == 2)
        polygon([[-e, -0.9], [e, -0.9], [e, xf_fo], [a, xf_fo], [a, 0], [b, p], [b - 0.3, p + 0.4], [0.3 - b, p + 0.4], [-b, p], [-a, 0], [-a, xf_fo], [-e, xf_fo]]);
    else polygon([[-a, -0.9], [e, -0.9], [e, xf_fo], [a, xf_fo], [a, 0], [b, p], [b - 0.3, p + 0.4], [b - 1.3, p + 0.4], [-a, 0]]);
xf_ro = 1.3;             // the elbow's outside is round: it swings down when the hook bends
// a point of the spring at rest -> where it is when the hook is bent in. q: 0 on the long leg, 1 on the short, upright one, 2 moves with the elbow
function xf_w(c, L, p, q) = let (n = xf_n, x1 = xf_e0(c)[0], y1 = xf_yb(c, x1) + xf_t / 2, y2 = xf_e0(c)[1],
        z = q == 0 ? n * max(0, min(1, (p[0] - c[8]) / (x1 - c[8]))) : q == 1 ? n + n * max(0, min(1, (p[1] - y1) / (y2 - y1))) : n, i = min(2 * n - 1, floor(z)), f = z - i,
        m = L[i] * (1 - f) + L[i + 1] * f, u0 = q == 0 ? c[8] + (x1 - c[8]) * z / n : x1, r = q == 0 ? [p[0] - u0, p[1] - xf_yb(c, u0) - xf_t / 2] : [p[0] - x1, p[1] - (q == 1 ? y1 + (y2 - y1) * (z / n - 1) : y1)], a = xf_deg(m[2]))
    [m[0] + r[0] * cos(a) - r[1] * sin(a), m[1] + r[0] * sin(a) + r[1] * cos(a)];
function xf_lo(c, u) = let (d = xf_x2(c) + xf_ro - u) xf_yb(c, u) + (d > 0 ? xf_ro - sqrt(max(0, xf_ro * xf_ro - d * d)) : 0);      // the leg's lower face with its rounded elbow
module xf_spring_2d(c, k) let (P = k == xc_pinch * xf_pin * xf_k1(c) ? c[12][2][1] : xf_spring(c, xf_line(c, k))) { polygon(P[0]); polygon(P[1]); polygon(P[2]); }
function xf_spring(c, L) = let (x2 = xf_x2(c), W = c[8], xe = x2 + xf_ro, n = 12, w = function (p, q) xf_w(c, L, p, q),
        U = concat([for (i = [0 : n]) W + (xe - W) * i / n], [for (i = [1 : 6]) x2 + xf_ro * (1 - sin(90 * i / 6))]), xf = x2 + xf_te + xf_fc) [
    concat([for (i = [0 : n]) let (u = W + (x2 + xf_te - 0.02 - W) * i / n) w([u, xf_yt(c, u)], 0)], [for (i = [len(U) - 1 : -1 : 0]) w([U[i], xf_lo(c, U[i])], 0)]),
    concat([w([x2, -xf_up - xf_br + 0.1], 1)], [for (i = [6 : -1 : 0]) w([x2, xf_lo(c, x2) + (-xf_up - xf_br - xf_lo(c, x2)) * i / 6], 1)], [for (i = [11 : -2 : 1]) w([x2 + xf_ro * (1 - sin(90 * i / 12)), xf_lo(c, x2 + xf_ro * (1 - sin(90 * i / 12))) + 0.02], 2)],
        [w([x2 + xf_te, xf_yt(c, x2 + xf_te) - 0.2], 2)], [for (i = [0 : 6]) w([x2 + xf_te, xf_yt(c, x2 + xf_te) + (-xf_up - xf_br - xf_yt(c, x2 + xf_te)) * i / 6], 1)], [w([x2 + xf_te, -xf_up - xf_br + 0.1], 1)]),
    concat([w([x2 + xf_te - 0.05, xf_yt(c, x2 + xf_te) - 0.2], 2), w([xf, xf_yt(c, xf) - 0.2], 2)], [for (i = [0 : 6]) let (a = 90 * i / 6, u = xf - xf_fc * sin(a)) w([u, xf_yt(c, u) + xf_fc * (1 - cos(a))], 2)], [w([x2 + xf_te - 0.05, xf_yt(c, x2 + xf_te) + xf_fc], 2)]),
];
// the head at rest; the slit between it and the spring ends in a round hollow
module xf_head_2d(c) let (S = xf_S(c), L = xf_L(c), T = c[1], vt = c[2], vn = vt - xf_nc, vs = -xf_lip(c[0]) - xf_gL, b = xf_b, ta = xf_ta, x3 = xf_x2(c) + xf_te, yl = xf_yt(c, x3)) difference() {
    offset(r = 0.25, $fn = xf_fn) offset(delta = -0.25) offset(r = -0.15, $fn = xf_fn) offset(delta = 0.15) offset(r = 0.15, $fn = xf_fn) offset(delta = -0.15)
        polygon(concat([[S, vs - xf_shc(c) * xf_tl], [S, T + b * ta], [S + b, T], [S + b - xf_fl, T + xf_f], [S + 0.75 + xf_nc * (b - xf_fl - 0.75) / (vt - T - xf_f), vn], [L + 0.5, vn], [L, vn - 0.6]], [for (i = [0 : 8]) let (q = xf_fc + 0.12, w = i * 90 / 8) [L + q - q * cos(w), xf_yt(c, L) + xf_gs + q - q * sin(w)]],
            [for (i = [1 : 5]) let (u = L + xf_fc + 0.12 + (S + xf_shc(c) - L - xf_fc - 0.12) * i / 5) [u, xf_yt(c, u) + xf_gs]], [[S + xf_shc(c), vs]]));
    translate([x3, yl + 0.3]) square([2 * xf_ge, -xf_up - xf_br - xf_ge - yl - 0.3]);
    translate([x3 + xf_ge, -xf_up - xf_br - xf_ge]) circle(xf_ge, $fn = 20);
}
module xf_2d(c, pin = xc_pinch) let (k = pin * xf_pin * xf_k1(c), e = pin == xc_pinch ? c[12][2][0] : xf_end(c, k), x2 = xf_x2(c)) offset(r = -0.15, $fn = xf_fn) offset(delta = 0.15) {
    xf_spring_2d(c, k);
    translate([e[0], e[1]]) rotate(xf_deg(e[2])) translate(-xf_e0(c)) {
        xf_head_2d(c);
        translate([x2, -xf_up - xf_br]) square([xf_g + xf_te + 1.2, xf_br]);
        translate([xf_L(c) - xf_rb, -xf_up - 0.02]) difference() { square([xf_rb + 0.05, xf_rb + 0.02]); translate([0, xf_rb + 0.02]) circle(xf_rb, $fn = 20); }          // (the hook's concave corners are rounded by the offsets above, its outer ones by the nozzle)
    }
}
module xf_root_2d(c) let (x = c[8], a = -c[0], b = xf_yt(c, x), f = 0.3, g = [xf_gs, xf_dn[0]]) {        // where the spring grows out of the panel
    translate([x - 0.02, a - 0.3]) square([0.6, b + xf_gs + 0.6 - a]);
    polygon(concat([[x + 0.02, b - 0.1]], [for (i = [0 : 8]) let (q = 90 * i / 8, u = x - f * sin(q)) [u, xf_yt(c, u) - 0.05]], [for (i = [8 : -1 : 0]) let (q = 90 * i / 8, u = x - f * sin(q)) [u, xf_yt(c, u) + f * (1 - cos(90 - q))]], [[x + 0.02, b + f]]));     // (follows the spring's slope)
    translate([x, xf_yb(c, x)]) mirror([0, 1]) difference() { translate([-f, -0.02]) square([f + 0.02, f + 0.02]); translate([-f, f]) circle(f, $fn = 20); }
}
// $xt, for the automatic checks (checks/): 1 = without the hooks' moving parts, 2 = only these, cut off just before the root,
// 3 = boxes that must be solid: behind the spring's root, and the lip over the shoulder
$xt = 0;
// covered (cv > 0, off unless asked for): the slits lie under a closed skin on the bed, xf_cs thick, and the hook floats cv - xf_cs above it.
// Its tip beyond the panel's edge goes down to the bed. key: chamfer for the release key, -1 on the bed side, 1 on the other
xf_cs = 0.6;
module xf_tip(c) intersection() { xf_2d(c); translate([-5, 0.4]) square([40, 20]); }
module xf_tine_cv(c, ph, cv, key) difference() {      // w = 0: the floating underside; the bed at w = -cv
    union() {
        if ($xt != 2) translate([0, 0, -cv]) linear_extrude(cv + ph) xf_post_2d(c);
        if ($xt != 2) translate([0, 0, xf_cs - cv - 0.01]) linear_extrude(cv - xf_cs + 0.01 + c[5]) xf_root_2d(c);
        if ($xt != 1) {
            difference() {
                linear_extrude(c[5]) xf_2d(c);
                translate([0, 0, -0.01]) linear_extrude(0.41) difference() { translate([-5, -c[0] - 1]) square([40, c[0] + 1.3]); offset(delta = -0.05) union() { xf_2d(c); translate([c[8] - 0.1, xf_yb(c, c[8])]) square([1, xf_t + xf_tr]); } }
                if ($xt == 2) translate([c[8] - 0.75, -c[0] - 1, -1]) cube([5, 5, c[5] + 2]);
            }
            translate([0, 0, 0.4 - cv]) linear_extrude(cv - 0.39) xf_tip(c); translate([0, 0, -cv]) linear_extrude(0.41) offset(delta = -0.08) xf_tip(c);
        }
    }
    if (xc_pinch == 0) translate([xf_S(c), 0.55, key < 0 ? -cv : c[5]]) rotate([-90, 0, 0]) linear_extrude(2.1) polygon([[-1.1, 0.01 * -key], [0.3, 0.01 * -key], [0.3, 1.4 * key]]);
}
module xf_tine(c, bed, ph) if ($xt == 3) {
    translate([c[8] + 0.1, -c[0] - 0.2, 0.01]) cube([1, xf_t + xf_tr + xf_gs + xf_dn[0] + 0.2, c[5] - 0.02]);
    translate([xf_S(c) + xf_x + 0.4, 0.05 - xf_lip(c[0]), 0.01]) cube([c[8] - xf_S(c) - xf_x - 0.4, xf_lip(c[0]) - 0.1, c[5] - 0.02]);
} else {
    if ($xt != 2) linear_extrude(ph) xf_post_2d(c);
    if ($xt != 1) difference() {      // the lowest two layers stand back (elephant foot, or ragged strands over air)
        linear_extrude(c[5]) xf_2d(c);
        if (bed != 0) translate([0, 0, bed < 0 ? -0.01 : c[5] - 0.4]) linear_extrude(0.41) difference() { translate([-5, -c[0] - 1]) square([40, 40]); { offset(delta = -0.15) union() { xf_2d(c); translate([c[8] - 0.1, xf_yb(c, c[8])]) square([1, xf_t + xf_tr]); }
            offset(delta = bed == 2 ? -0.05 : -0.08) union() { xf_spring_2d(c, xc_pinch * xf_pin * xf_k1(c)); translate([c[8] - 0.1, xf_yb(c, c[8])]) square([1, xf_t + xf_tr]); } } }     // (the thin spring less, or its first line breaks)
        if ($xt == 2) translate([c[8] - 0.75, -c[0] - 1, -1]) cube([5, 5, c[5] + 2]);
    }
    if ($xt != 2) linear_extrude(c[5]) xf_root_2d(c);
}
// the slot. v1 > 0: on through the panel's own mitred edge
module xf_slot_2d(c, v1) let (S = xf_S(c), lip = xf_lip(c[0]), g = xf_x, x = c[8], z = max(v1, 0), x1 = S + xf_shc(c) + g, r = c[0], q = c[7] == 2 ? -0.01 : -xf_hw(c, 0) - 0.2, yl = -lip + g * xf_tl, y = yl - (xf_shc(c) - 0.2) * xf_tl)
    polygon(concat(z > 0 ? [[q, z], [q, 0], [xf_neck(c, -0.17), 0]] : [[xf_neck(c, -0.17), 0.01]], [for (v = [-0.17, -r / 3, -2 * r / 3, -r + 0.5]) [xf_neck(c, v), v]],
        [[xf_x2(c) - xf_gn, -r - xf_el], [xf_x2(c) + 2.2, -r - xf_el], [xf_x2(c) + 3, -r], [x, -r]], [for (i = [0 : 16]) let (u = x + (x1 - x) * i / 16) [u, xf_yt(c, u) + xf_gs]], [[x1, yl], [S + g + 0.2, y], [S + g, y + 0.2]],
        z > 0 ? [[S + g, 1.0], [S + xf_b + 0.35, 2.0], [S + xf_b + 0.35, z]] : [[S + g, 0.01]]));
// a bevel on the lip's corner at the panel's open face, where the release key goes in between lip and head
module xf_lead(c) let (x = xf_S(c) + xf_x, w1 = c[6] > 0 ? c[6] + c[5] : 0, m = c[6] > 0 ? 1 : -1)
    translate([0, 0.02, 0]) rotate([90, 0, 0]) linear_extrude(xf_lip(c[0]) + 0.3) polygon([[x - 0.1, w1 + m * 0.1], [x + 0.6, w1 + m * 0.1], [x - 0.1, w1 - m * 0.6]]);
// release key: its two blades go in beside a pair's heads, between head and lip, flat side against the neighbour panel. They
// push the heads towards each other until the teeth are free. One end for the cabinet's pairs, the other for the drawer floor's.
module xf_key() { linear_extrude(1.2) for (e = [0, 1]) rotate(e * 180) let (S = (e == 0 ? xf_p0 : xf_p2) + xf_b - xc_fit + xf_st, o = S + xf_x - 0.05) translate([0, 13]) for (m = [0, 1]) mirror([m, 0])
        polygon([[o, 3.4], [o - 0.5, 3.4], [o - 0.78, 2.2], [o - 0.78, 0], [o - 2.2, -1.2], [o - 2.2, -6], [o, -6]]);
    translate([0, 0, 0]) linear_extrude(4) offset(2, $fn = 32) square([9, 18], center = true); }
// the neighbour's socket: one ledge under the tooth, a true slope like the tooth's; no post in it, that is the hooks' own panel's
// droop > 0: this ledge prints hanging (its panel lies with the other face on the bed), with that much more room for sag. Only with a cheek (xc_socket), so that
// it hangs between two solid ends (hang): its first layer is then a bridge, two lines wide, along its front edge, and the slope is drawn as stairs.
// Without a cheek its front edge would have nothing to start from and come out flat, and a flat ledge lets go (seen in a test print): not allowed.
module xf_sock_2d(c, droop, deep, ve, hang = false) let (S = xf_S(c), f = xc_fit, P = xc_P(c), a = c[1] - xf_pl - droop, q = c[7] == 2 ? -0.01 : -xf_hw(c, 0) - 0.2, m = 1.2, top = is_undef(deep) ? ve : deep) {
    assert(droop == 0 || hang, "a hanging ledge needs a cheek, or it prints flat");
    us = hang ? [for (k = [0 : 8]) let (u = S + f + 0.95 + k * 0.2 / max(xf_tan, 0.02)) if (u < P - 0.35) u] : [];
    ledge = hang ? concat([[S + f, a]], [for (k = [0 : 1 : len(us) - 1], e = [0, 1]) [us[k], a - 0.2 * (k + e)]], [[P, a - 0.2 * len(us)]])
        : let (u1 = xf_up1(xf_tan)) let (e = xf_b - f + 0.02) [[S + f, a + u1], [S + f + e, a + u1 - e * xf_tan], [P, a + u1 - e * xf_tan]];      // (level behind the tooth's tip, where nothing touches: else one more stair starts there, in a slit too narrow to print)
    polygon(concat([[q, -1], [S + f + m, -1], [S + f + m, 0], [S + f, m]], ledge, [[P, top], [q, top]]));
}

// ---- the long arm, for corners too narrow for the above: a tine lying along the panel, one tooth, and its slot's own wall as
// the stop. g = [L length in the panel, t thickness, e bite, T the tooth's tip above v = 0, vt socket's inner height, h height, d room to bend].
// Frame as above, with u from the slot's plain side towards the tooth.
// The tooth is hooked: its catch face leans back by xg_beta, so a pull draws it further in; it does not rely on friction.
// xg_shift: the long part lies in line with the tooth and only a short thick neck (xg_ts) goes round the ledge, so a pull
// does not bend the arm away. xg_var = 1: the first version 4 (nearly square tooth, stepped ledge), 2: hooked, 3: hooked and shifted.
xg_var = 2;               // 2 did best in test prints
xg_beta = xg_var == 1 ? 8.5 : 15; xg_shift = xg_var == 3; xg_ts = 2.0;
xg_fit = 0.25; xg_gf = 0.42; xg_a = xg_var == 1 || joint_style == "snaps" || joint_style == "mixed" ? 0.1 : 0.2;       // tine to ledge; slit in front of the tine; the tooth's tip above the ledge
xg_nk = [1.0, 3.0, 5.0];                 // release notch in the slot's front wall: depth, and where along the arm (a 2.5 mm peg pushed in there holds the arm back)
function xg_ue(g) = g[6] + g[1] + xg_fit;                                 // the ledge's front edge
function xg_xr(g) = xg_shift ? xg_ue(g) + g[2] * 0.45 + g[1] / 2 : xg_ue(g) - xg_fit;      // the long part's front face
function xg_xl(g) = xg_xr(g) - g[1];
function xg_ls(g) = xg_shift ? xg_ue(g) - xg_fit - xg_ts : g[6];                             // the neck's back
function xg_w(g) = xg_xr(g) + xg_gf;                                      // the slot's front wall
function xg_x(g) = let (x = g[0] / (g[0] + g[3])) x * x * (3 - x) / 2;   // travel at the panel's edge / at the tooth
function xg_out(g) = xg_ue(g) + g[2] + 0.35;                              // outer side of the socket
function xg_in(g) = min(0, xg_ls(g) - (g[2] + xg_fit + 0.15) * 1.3);      // ... and its inner side
module xg_2d(g, pin = xc_pinch) let (ue = xg_ue(g), r = ue - xg_fit, l = xg_ls(g), xr = xg_xr(g), xl = xg_xl(g), ub = ue + g[2], T = g[3], vt = g[4] - 0.3, L = g[0], d = pin * (g[2] + xg_fit), n = 12, tb = tan(xg_beta),
        v1 = xg_shift ? -(xr - r) - 0.45 : T, v2 = xg_shift ? -(xl - l) - 0.1 : vt - 0.6,
        B = function (p) let (s = max(0, (p[1] + L) / (L + T))) [p[0] - d * (s <= 1 ? s * s * (3 - s) / 2 : 1 + 1.5 * (s - 1)), p[1]])
    polygon([for (p = concat([for (i = [0 : n]) [xr, -L + i * (L + v1) / n]], xg_shift ? [[r, -0.45]] : [], [[r, T + (ub - r) * tb - 0.12], [r + 0.12, T + (ub - r - 0.12) * tb], [ub, T], [ub - 0.12, T + (xg_var == 1 ? 0.75 : 0.87)], [r + 0.35, vt], [l + 0.4, vt], [l, vt - 0.4]],
        xg_shift ? [[l, -0.1]] : [], [for (i = [n : -1 : 0]) [xl, -L + i * (L + v2) / n]])) B(p)]);
// cv > 0: covered (off unless asked for). The arm floats cv above the bed (xf_cs of closed skin, then a gap), its tip beyond the panel's edge stands on the bed.
module xg_arm(g, bed = -1, cv = 0) { translate([0, 0, cv]) xg_arm_(g, bed, cv);
    if (cv > 0 && $xt != 1 && $xt != 3) { translate([0, 0, 0.4]) linear_extrude(cv - 0.39) xg_tip(g); linear_extrude(0.41) offset(delta = -0.08) xg_tip(g); } }
module xg_tip(g) intersection() { xg_2d(g); translate([-20, 0.4]) square([60, 20]); }
module xg_arm_(g, bed, cv) let (xr = xg_xr(g), xl = xg_xl(g)) if ($xt == 3) translate([xl - 0.3, -g[0] - 1.5, 0.01]) cube([g[1] + 0.6, 1.4, g[5] - 0.02]); else { if ($xt != 1) difference() {
        linear_extrude(g[5]) xg_2d(g);
        if (bed != 0) translate([0, 0, -0.01]) linear_extrude(0.41) difference() { translate([-6, -g[0] - 1]) square([40, 40]); offset(delta = cv > 0 ? -0.05 : -0.15) { xg_2d(g); translate([xl, -g[0] - 1]) square([g[1], 2]); } if (cv > 0) translate([-20, 0.3]) square([60, 20]); }
        if (cv > 0) translate([xr, -xg_nk[2] - 1.05, g[5]]) rotate([-90, 0, 0]) linear_extrude(2.1) polygon([[-0.95, -0.01], [0.2, -0.01], [0.2, 1.15]]);      // chamfer for the release key, from the panel's other face
        if ($xt == 2) translate([-6, -g[0] - 3, -1]) cube([40, 3.8, g[5] + 2]);
    }
    if ($xt != 2) linear_extrude(g[5]) for (m = [0, 1]) let (q = m ? 0.35 : 0.6) translate([m ? xr : xl, -g[0]]) mirror([1 - m, 0]) difference() { translate([-0.1, -0.5]) square([q + 0.12, q + 0.5]); translate([q, q]) circle(q, $fn = 32); }
    if ($xt != 2) linear_extrude(g[5]) translate([xl - 0.6, -g[0] - 0.5]) square([g[1] + 1.15, 0.52]); }
module xg_slot(g, up = 0.5, cv = 0) { translate([0, 0, cv > 0 ? xf_cs : -1]) linear_extrude(g[5] + (cv > 0 ? cv - xf_cs : 1) + up) let (w0 = xg_xl(g) - g[6], w1 = xg_ls(g) - g[6], w = xg_w(g)) {
    polygon(xg_shift ? [[w0, -g[0]], [w, -g[0]], [w, 0.01], [w1, 0.01], [w1, -0.3], [w0, -(w0 - w1) - 0.3]] : [[0, -g[0]], [w, -g[0]], [w, 0.01], [0, 0.01]]);
    if (xg_var > 1 && cv == 0) translate([w - 0.1, -xg_nk[2] - 1.5]) square([xg_nk[0] + 0.1, xg_nk[1]]);
}
    // covered: a 1.5 mm hex key goes in through a small hole in the panel's other face, between the arm and the slot's front wall
    if (cv > 0) translate([xg_xr(g) - 0.1, -xg_nk[2], cv + g[5] - 2.2]) cylinder(r = 0.95, h = 20, $fn = 32);
}
module xg_socket(g, deep = 0.3, hi = 30) let (ue = xg_ue(g), T = g[3], P = xg_out(g), m = min(1.2, T * 0.3), a = T - xg_a, l = xg_in(g), tb = tan(xg_beta), u1 = xf_up1(tb)) translate([0, 0, -0.25]) linear_extrude(hi)
    polygon(concat([[l, -1], [ue + m, -1], [ue + m, 0], [ue, m]], xg_var == 1 ? [[ue, a - 0.4], [ue + 0.75, a - 0.4], [ue + 0.75, a], [P, a]] : [[ue, a + u1], [P, a + u1 - (P - ue) * tb]], [[P, g[4] + deep], [l, g[4] + deep]]));
// release peg for the arm: push the two parts of the corner together, then the peg into the notch beside the arm: it holds the arm off its ledge
module xg_peg() { translate([-5, -9, 0]) cube([10, 14, 4]); translate([-1.25, 4.9, 0]) linear_extrude(2.4) polygon([[0, 0], [2.5, 0], [2.5, 6], [1.9, 8], [0.6, 8], [0, 6]]); }
// the tines (added to the owner). bed: the w side that prints on the bed gets elephant-foot relief: -1 inner, +1 outer, 0 none
// (bed = 2: the outer side floats over air: its first two layers are ragged, so they stand back a little)
module xc_tines(c, bed = -1, ph = undef, cv = 0, key = -1) if (cv > 0 && xc_cgt && $xt != 3) xc_sides(c) translate([0, 0, bed < 0 ? c[6] : c[6] + c[5]]) scale([1, 1, bed < 0 ? 1 : -1]) xf_tine_cv(c, c[5], cv, key); else xc_sides(c) let (S = xc_S(c), t = c[3] + 0.2, r = c[0]) translate([0, 0, c[6]]) if (xc_cgt) xf_tine(c, bed, is_undef(ph) ? c[5] : ph); else {
    if (xc_new) difference() {
        xc_lean_tine(c);
        if (bed != 0) translate([0, 0, bed < 0 ? -0.01 : c[5] - (bed == 2 ? 0.4 : 0.3)]) linear_extrude(bed == 2 ? 0.41 : 0.31) difference() { translate([-5, 0]) square([25, 20]); offset(delta = -0.2) union() { xc_lean_2d(c); translate([S - c[3], -r]) square([c[3], r]); } }
    } else difference() {
        linear_extrude(c[5]) xc_tine_2d(c);
        if (bed != 0) translate([0, 0, bed < 0 ? -0.01 : c[5] - 0.3]) linear_extrude(0.31) difference() { translate([-5, 0]) square([25, 20]); offset(delta = -0.2) union() { xc_tine_2d(c); translate([S - t, -r]) square([t, r]); } }
    }
    if (xc_new) linear_extrude(c[5]) let (o = xc_root(c), h = c[9] / 2) {
        translate([o - h - 0.6, -r - 0.5]) square([2 * h + 0.6 + xc_own - 0.05, 0.51]);
        translate([o - h - 0.6, -r]) difference() { square([0.65, 0.6]); translate([0, 0.6]) circle(0.6, $fn = 24); }
    } else linear_extrude(c[5]) {      // root, with fillets
        translate([S - t - 0.6, -r - 0.5]) square([t + 0.6 + xc_own - 0.05, 0.51]);
        translate([S - t - 0.6, -r]) difference() { square([0.65, 0.6]); translate([0, 0.6]) circle(0.6, $fn = 24); }
    }
}
// what the owner gives up: the tines' slots back to their roots, open on the tines' own face (w lo..hi), and small
// notches beside the tines where a release key bites (always on a face that is inside, or under the drawer)
module xc_own_cut(c, lo = -1, hi = undef, v1 = 0, notch = true) { xc_own_cut_(c, lo, hi, v1, notch); if (xc_cgt) xc_sides(c) xf_lead(c); }
// caught, cabinet only: the neighbour's socket roof is a thin skin that ends freely at the 45 degree seam. Where it sags it must not meet the hooks' own panel:
// this much of that panel's edge goes, behind the socket only (o: the neighbour's thickness less this panel's)
module xc_relief(c, o = 0) if (xc_cgt) xc_sides(c) let (ve = xf_ve(c)) translate([-0.01, 0, 0]) rotate([90, 0, 90]) linear_extrude(xc_P(c) + 0.1) translate([ve - 0.6, -1]) square([0.62, ve + 1.02 - o]);
module xc_own_cut_(c, lo, hi, v1, notch) xc_sides(c) let (S = xc_S(c), z1 = is_undef(hi) ? c[6] + c[5] + 0.5 : hi) translate([0, 0, lo]) linear_extrude(z1 - lo) if (xc_cgt) xf_slot_2d(c, v1); else {
    if (xc_duo) let (r = c[0], p = xc_po(c), i = xc_root(c) - c[9] / 2 - 0.6, k = xd_sh ? max(0, min(r - 2.4, i - p - 1.4)) : 0)     // the slot; its floor rises to a shoulder beside the foot
        polygon([[p, v1], [p, -r + k], [i - k, -r + k], [i, -r], [xc_ro(c) + xc_own, -r], [xc_ro(c) + xc_own, v1]]);
    else translate([xc_po(c), -c[0]]) square([xc_ro(c) + xc_own - xc_po(c), c[0] + v1]);
    if (notch && !xc_new) translate([S - 0.1, -2.15]) square([xc_kp1 - S + 0.1, 2.15 + max(v1, 0.01)]);
    if (notch && xc_duo && xd_rel && c[7] == 2) translate([xc_ro(c), -2.15]) square([xd_ru + 0.05 - xc_ro(c), 2.15 + max(v1, 0.01)]);
}
// the neighbour's socket. droop: extra room under a catch that prints as an overhang; deep: the pocket runs on to there
// duo: the socket's two ledges stand under the two teeth
module xd_sock_2d(c, droop, deep, ve) let (S = xc_S(c), T = c[11], f = xc_fit, P0 = S + xd_b[0] + 0.2, P = xc_P(c), a = 0.1 + droop, m = 1.2)
    polygon(concat([[xc_po(c), -1], [S + f + m, -1], [S + f + m, 0], [S + f, 1.2], [S + f, T[0] - a], [P0, T[0] - a], [P0, T[0] + 0.55],
        [S + f, T[1] - a - 0.35], [S + f, T[1] - a], [P, T[1] - a]], is_undef(deep) ? [[P, ve], [xc_po(c), ve]] : [[P, deep], [xc_po(c), deep]]));
// hi: closed there (measured like lo, from the tine's inner side)
// cheek [gap, thickness, lead]: beyond the hook's outer side the ledge's end stays solid right down to the bed, so that a hanging ledge is a bridge between two ends.
// The hook goes in under it; lead > 0: it can also come across it from outside (it is pushed aside by the lead slope and springs back)
// a fourth number: the same on the inside, so that a strong lift pushes the hook aside too and never bends it across its layers
module xc_socket(c, blind = false, droop = 0, deep = undef, lo = -0.25, hi = undef, cheek = undef) xc_sides(c) let (S = xc_S(c), P = xc_P(c), f = xc_fit, vb = c[1] - 0.1 - droop, ve = xc_cgt ? xf_ve(c) : c[2] + 0.3, m = xc_new ? 1.0 : 0.8)
    translate([0, 0, c[6] + lo]) {
        if (xc_cgt) difference() { linear_extrude(!is_undef(hi) ? hi - lo : blind ? c[5] + 0.3 - lo : 40) xf_sock_2d(c, droop, deep, ve, !is_undef(cheek)); if (!is_undef(cheek)) let (h = c[5] + cheek[0] - lo, k = h + cheek[1]) translate([0, 60, 0]) rotate([90, 0, 0]) linear_extrude(63) let (r = len(cheek) > 3 ? cheek[3] : 0) polygon([[P, h], [S + f, h + r], [S + f, k - cheek[2]], [len(cheek) > 4 ? S + f + cheek[4] : P, k], [P + 1, k], [P + 1, h]]); }
        else if (xc_duo) linear_extrude(blind ? c[5] + 0.3 - lo : 40) xd_sock_2d(c, droop, deep, ve);
        else linear_extrude(c[10] > 0 ? c[10] + 0.25 - lo : blind ? c[5] + 0.3 - lo : 40)
            polygon(concat([[xc_po(c), -1], [S + f + m, -1], [S + f + m, 0], [S + f, xc_new ? 1.9 : 1.1], [S + f, vb], [P, vb]],
                is_undef(deep) ? [[P, xc_new ? ve : c[1] + 0.7], [S + 0.35, ve], [xc_po(c), ve]] : [[P, deep], [xc_po(c), deep]]));
        // two-way: over the barb the socket is only as wide as the stem
        if (!xc_cgt && c[10] > 0) linear_extrude(40) polygon([[xc_po(c), -1], [S + f + m, -1], [S + f + m, 0], [S + f, 1.9], [S + f, ve], [xc_po(c), ve]]);
    }

// ---------------------------------------------------------------- the cabinet's mitred edge
// Section in (v, w) of panel A: w = 0 its inner face, v = 0 the neighbour B's inner face, Tb = B's thickness, Ta = A's.
// The outside shows one 45 degree line, exactly at the corner. Inside, B's outer skin (from v = xe_sk) rises past A's end and
// A bears flat on the rest of B's end; where A's own clip needs B behind it, and on edges between two panels that both print
// inside down (sk = 0), the 45 degree line runs right through.
xe_g = 0.08;            // each side of the 45 degree seam, along v
module xe_line_b(Ta, Tb, sk, g) let (o = Tb - Ta, k = 6)                // B's region (grown by g on A)
    polygon([[max(sk, o) - (sk > o ? 0.1 : 0) - (sk > o ? 0 : g + k), sk > o ? -k : -k], if (sk > o) [sk - 0.1, sk - 0.1 - o + g], [Tb + k, Ta + k + g], [Tb + 40, Ta + k + g], [Tb + 40, -k]]);
module xe_line_a(Ta, Tb, sk, g) let (o = Tb - Ta, k = 6)                // A's region (grown by g on B)
    polygon([[-40, 0], [sk > o ? sk : o + g, 0], if (sk > o) [sk, sk - o - g], [Tb + k, Ta + k - g], [Tb + k, 40], [-40, 40]]);
module xe_along(u0, u1) translate([u0, 0, 0]) rotate([90, 0, 90]) linear_extrude(u1 - u0) children();
