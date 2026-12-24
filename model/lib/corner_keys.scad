// The rear corner with solid keys instead of long arms . Used when xk_keys = true.
//
// At the bottom and at the top of the edge a lone hook of the side holds the back, in a block of the back that stands in a pocket of the side.
// Between them T-shaped keys of the back slide from behind into grooves of the side. They hold the side against an outward pull without any spring.
// Order: the sides before the back.
//
// Nothing else goes together: the keys start at a fixed height above the lower edge and end a fixed depth under the upper one, 2.2 less than that, so upside
// down none meets its groove. From there they get longer with every unit of the drawer's height. So a lower side never fits a taller back (level at the
// bottom, at the top or turned over); and a taller side stands on the lower back's upper block. (checks/check_heights.py:
// every height from 4 to 20 units on every other)
xk_kn = 1.8; xk_kh = 4.0;               // the key's head stands out by this much on both sides of its neck; half width of an ordinary head
xk_kl = 1.4; xk_kd = 3.2;               // the side's lip at its outer end; the key's depth
xk_kf = 0.3; xk_ke = 0.3;               // play over the lip and along the edge
xk_kr = 0.4;                            // ribs on the head, 0.1 more than the play: they squash and take the looseness out
xk_kw = 1.2;                            // solid of the side between two grooves
xk_ribs = gb_sq > -0.4;                 // (the checks leave all ribs out)
xk_ku = xf_hw(xk_c[0], 0) + 0.3;        // a lone hook's socket beyond the post
function kk_c(i) = [for (k = [0 : len(xk_c[0]) - 1]) k == 7 ? (i == 0 ? 1 : -1) : xk_c[0][k]];
function kk_z() = [side_z0 + xk_bot + 0.9 + xk_ku, side_z1() - 1.2 - 0.9 - xk_ku];                                          // the hooks' posts
function kk_blk(i) = let (z = kk_z()[i], a = xc_P(xk_c[0]) + 1.2) i == 0 ? [side_z0 + xk_bot, z + a] : [z - a, z + xk_ku + 0.9];      // the back's blocks
// the stretches filled with keys: [from, to, +1: grows upward, -1: downward]
function kk_len(u = cur_u()) = 6.4 + 1.6 * (u - 4) + 0.6 * max(0, u - 6) - (u == 5 && covered_drawers ? 1.3 : 0);      // (covered, 5 units: its two keys must not stand like two of a taller drawer's)
function kk_rg() = let (s = kk_blk(0)[1] + xd_e + xk_kw + xk_ke, e = kk_blk(1)[0] - xd_e - xk_kw - xk_ke - 2.4, L = kk_len())
    e - s - 2 * L > 1.75 ? [[s, s + L, 1], [e - L, e, -1]] : cur_u() < 5 ? [[s, s + L, 1]] : [[e - L, e, -1]];
// one stretch as keys: [middle, half width, 1: with a head, 0: a plain peg for what is left over, at the growing end]. None is wider than a printer bridges
function kk_split(r) = let (L = r[1] - r[0], g = xk_kw + 2 * xk_ke, p = 2 * xk_kh + g, n = max(1, floor((L + g) / p)), left = L - (n * p - g), peg = left >= g + 1.2,
    w = peg ? 2 * xk_kh : (L - (n - 1) * g) / n, o = r[2] > 0 ? r[0] : r[1]) [for (k = [0 : n - 1]) [o + r[2] * (k * (w + g) + w / 2), w / 2, 1], if (peg) [o + r[2] * (L - (left - g) / 2), (left - g) / 2, 0]];
function kk_kz() = [for (r = kk_rg(), q = kk_split(r)) q];
module kk_key2d(q, d = 0) let (h = q[1] - d, n = q[2] ? q[1] - xk_kn - d / 2 : h, r = xk_kl + xk_kf + d / 4, b = xk_kd - d / 4, m1 = max(0, h - 2.0)) for (m = [-1, 1]) scale([m, 1])
    polygon(concat([[-0.01, -0.5], [n, -0.5]], q[2] ? [[n, r + (h - n) * xf_tan], [h, r]] : [], [[h, b - 0.3], [h - 0.3, b]], m1 > 0.5 ? [[m1 + 0.4, b - 0.3], [m1, b - 0.5], [-0.01, b - 0.5]] : [[max(0, h - 0.6), b - 0.3], [-0.01, b - 0.3]]));
module kk_slot2d(q) let (h = q[1], n = q[2] ? h - xk_kn : h, s = h - 0.2 / xf_tan) for (m = [-1, 1]) scale([m, 1])
    polygon(concat([[-0.01, -1], [n + xk_ke, -1]], q[2] ? [[n + xk_ke, xk_kl + 0.2], [s, xk_kl + 0.2], [s, xk_kl], [h + xk_ke, xk_kl]] : [], [[h + xk_ke, 3.6], [-0.01, 3.6]]));
module kk_place() for (q = kk_kz()) let ($q = q) place([0, gd, q[0]], Z, neg(X), Y) children();
module kk_keys() kk_place() {
    for (i = [0 : 2]) translate([0, 0, i * 0.2]) linear_extrude(0.21) kk_key2d($q, 0.6 - i * 0.2);      // it starts small: finds its groove, and the first layer may spread
    translate([0, 0, 0.6]) linear_extrude(bt - 0.6) kk_key2d($q);
    if (xk_ribs && $q[2]) for (m = [-1, 1]) let (h = $q[1], c = h - xk_kn / 2 + 0.15, y0 = xk_kl + xk_kf + (h - c) * xf_tan) scale([m, 1, 1]) hull() for (q = [[2.2, 0.02], [3.4, xk_kr], [bt - 0.8, xk_kr], [bt - 0.4, 0.02]])
        translate([0, 0, q[0]]) linear_extrude(0.01) polygon([[c - 0.5, y0 + 0.2], [c + 0.5, y0 + 0.1], [c + 0.2, y0 - q[1]], [c - 0.2, y0 - q[1]]]);
}
module kk_grooves() kk_place() translate([0, 0, -0.1]) linear_extrude(bt + 10) kk_slot2d($q);
module kk_hooks() for (i = [0, 1]) let ($c = kk_c(i)) place([0, gd - xd_e, kk_z()[i]], Z, Y, neg(X)) children();       // (from the pocket's floor, or the lip over the hook's shoulder is only 0.5 thick)
module kk_blocks() for (i = [0, 1]) let (b = kk_blk(i)) translate([-xk_pr, gd, b[0]]) cube([xk_pr + 0.5, bt, b[1] - b[0]]);
module kk_pockets() for (i = [0, 1]) let (b = kk_blk(i), lo = i == 0 && xk_bot == 0 ? 20 : xd_e) translate([-xk_pd, gd - xd_e, b[0] - lo]) cube([xk_pd + 1, bt + 10, b[1] - b[0] + lo + xd_e]);
