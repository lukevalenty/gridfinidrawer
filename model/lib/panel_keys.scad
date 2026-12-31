// Panel keys, drawer. One simple language for every edge of the floor and the panel that belongs there:
//     ONE wide block in a cell = front half,     TWO legs in a cell = rear half.
// The face has ONE in every cell, the back TWO in every cell, the sides ONE in their front half and TWO in their rear half (so left and right are mirror images).
// The first and the last cell of an edge reach out to the corner: ONE is wider there, the outer leg of TWO stands further out. That stops an edge shifted by whole cells.
// The legs of TWO stand close beside the hooks and as far out as they do.
// Same principle as lib/guide_block.scad: 45 degree shoulders carry the weight, ribs on the pocket's ceiling take up the play.
pk = true;
kp_sh = 3.0;                            // the shoulders' height (45 degrees)
kp_1 = [12, 30]; kp_1e = 3;             // ONE; how near it comes to the corner in an end cell
kp_2 = [9.1, 15.6]; kp_2e = 2.0;        // TWO: the leg next to the hooks (the other one mirrored); the outer leg of an end cell, from the corner
kp_sf = 12; kp_sr = 6.0;                // the sides: free of their own hooks at the front and rear end
kp_sn = 4;                              // the sides' foremost block loses its front corner on a slant: the side can still be swung onto the front
kp_fl = 0.8; kp_fo = 0.5;               // flare of a pocket's mouth; next to a hook's socket
function kp_mir(q) = [for (i = [len(q) - 1 : -1 : 0]) let (b = q[i]) [gu - b[1], gu - b[0], b[3], b[2], b[4], b[6], b[5]]];
// a block: [from, to, shoulder at from, shoulder at to, reach, flare at from, flare at to], in its cell
function kp_cell(t, first, last, e0, e1, r0) = first && last ? let (q = t == 1 ? [[2.5, 11.5, 2.5, 2.5, gb_r, kp_fl, kp_fo]] : [[1.4, 5.0, 0, 1.5, gb_r, 0.4, 0.6], [8.4, 12.1, 1.5, 0, gb_r, 0.6, kp_fo]]) concat(q, kp_mir(q))
    : t == 1 ? [[first ? max(kp_1e, e0) : kp_1[0], last ? gu - max(kp_1e, e1) : kp_1[1], kp_sh, kp_sh, first ? r0 : gb_r, kp_fl, kp_fl]]
    : let (a = first ? max(kp_2e, e0) : kp_2[0], b = last ? max(kp_2e, e1) : kp_2[0], w = kp_2[1] - kp_2[0]) concat([[a, a + w, 0, kp_sh, first ? r0 : gb_r, kp_fo, kp_fl]], kp_mir([[b, b + w, 0, kp_sh, gb_r, kp_fo, kp_fl]]));
// the kinds along an edge: 0 face, 1 back, 2 side (from the front)
function kp_kind(e, n, k) = e == 0 ? 1 : e == 1 ? 2 : k < (n + 1) / 2 - 0.01 && k < ceil(n / 2) ? 1 : 2;
kp_ss = 19;                             // that block: short (xd_r1) up to here, from here on as deep as the others
function kp_split(b) = b[4] < gb_r ? [[b[0], kp_ss, b[2], 0, b[4], b[5], 0], [kp_ss, b[1], 0, b[3], gb_r, 0, b[6]]] : [b];
function kp_edge(e, n) = [for (k = [0 : n - 1], q = kp_cell(kp_kind(e, n, k), k == 0, k == n - 1, e == 2 ? kp_sf : 0, e == 2 ? kp_sr : 0, e == 2 ? xd_r1 : gb_r), b = kp_split(q))
    [b[0] + k * gu, b[1] + k * gu, b[2], b[3], b[4], b[5], b[6], k == 0 || k == n - 1, e == 2 && k == 0 ? xd_fu : 0]];        // [.., ribs, extra flare]
// outline seen from the edge: from a to b, shoulders p and q, from z0 to t; foot moved in by i
function kp_sec(a, b, p, q, z0, t) = concat(p > 0 ? [[a, z0 + p], [a + p, z0]] : [[a, z0]], q > 0 ? [[b - q, z0], [b, z0 + q]] : [[b, z0]], [[b, t], [a, t]]);
// the pocket's outline: 0.16 square to the shoulders, gb_E beside, gb_b under the foot
function kp_psec(a, b, p, q, t, f0 = 0, f1 = 0, fz = 0) = let (d = gb_drop, A = a - gb_E - f0, B = b + gb_E + f1, z0 = -gb_b)
    concat(p > 0 ? [[A, a + p - d - f0 - A], [a + p - d - f0 - z0, z0]] : [[A, z0]], q > 0 ? [[b - q + d + f1 + z0, z0], [B, B - (b - q + d + f1)]] : [[B, z0]], [[B, t + fz], [A, t + fz]]);
module kp_block(h, b) let (r = b[4], two = r > gb_v2 + gb_n + 0.5, t = two ? h - gb_st : h, n = gb_in) gb_loft(concat([[-0.5, kp_sec(b[0], b[1], b[2], b[3], 0, h)]],
    two ? [[gb_v1, kp_sec(b[0], b[1], b[2], b[3], 0, h)], [gb_v2, kp_sec(b[0], b[1], b[2], b[3], 0, t)]] : [],
    r < gb_r ? [[0.4, kp_sec(b[0], b[1], b[2], b[3], 0, t)]] : [], [[r - gb_n, kp_sec(b[0] + (r < gb_r ? kp_sn * (r - gb_n - 0.4) / (r - 0.4) : 0), b[1], b[2], b[3], 0, t)], [r, kp_sec(b[0] + (r < gb_r ? kp_sn : n), b[1] - n, b[2], b[3], n, t - n)]]));
module kp_pocket(h, b, fu) let (r = b[4], d = gb_d - gb_r + r, two = r > gb_v2 + gb_n + 0.5, H = h + gb_C, t = two ? H - gb_st : H, a = b[0], e = b[1], p = b[2], q = b[3], m = kp_fl + fu, f0 = b[5] + fu, f1 = b[6] + fu, mid = (a + e) / 2, w = (e - a) / 2 - 2)
    difference() {
        gb_loft(concat([[-1, kp_psec(a, e, p, q, H, f0, f1, kp_fl)], [0, kp_psec(a, e, p, q, H, f0, f1, kp_fl)]], fu > 0 ? [[kp_fl, kp_psec(a, e, p, q, H, fu, fu)]] : [], [[m, kp_psec(a, e, p, q, H)]],
            two ? [[gb_v1 + 0.5, kp_psec(a, e, p, q, H)], [gb_v2 + 0.5, kp_psec(a, e, p, q, t)]] : [], [[d, kp_psec(a, e, p, q, t)]]));
        // two ribs in a ribbed cell: two in ONE, one in each leg of TWO. (Four were a little too hard to squash in a test print; two are not test-printed yet)
        if (b[7]) for (x = kp_ribs(a, e, r)) translate([x, 0, 0]) { kp_rib1(gb_m + 0.1, two ? gb_v1 : r - gb_n, H); if (two) kp_rib1(gb_v2 + 0.7, r - gb_n + 0.3, t); }
    }
function kp_ribs(a, e, r) = let (w = e - a) w > 12 ? [a + 2, e - 2] : [(a + e) / 2];
module kp_rib1(v0, v1, z) let (h = gb_C + gb_drop + gb_sqz + (jfs > 0 ? joint_fit : 0)) hull() { translate([-gb_rw / 2 - h / 5, v0, z]) cube([gb_rw + h / 2.5, v1 - v0 + 0.3, 0.3]); translate([-gb_rw / 2, v0 + gb_rr, z - h]) cube([gb_rw, v1 - v0 - gb_rr, h]); }
module kp_blk(e, n, p) for (b = kp_edge(e, n)) translate([0, 0, fl_z0]) let (h = is_undef($bh) ? xd_bh : $bh) if (p) kp_pocket(h, b, b[8]); else kp_block(h, b[4] < gb_r ? [b[0], b[1] + 1.5, b[2], b[3], b[4]] : b);      // (the short part runs on into the deep one)
