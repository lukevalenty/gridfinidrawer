// The first LOCK COVER (December 2026), only for check_cover.py: the check has to find its fault. The lock bar pushed its ring aside at LOCK and took it along on the way back.
sl_tr = 1.25;
sl_phi = sl_tr / 15.3 * 180 / PI;
sl_hx = sl_rel - 4; sl_hy = 8.775;               // the release turns about here
module sl_rr(d = 0) offset(r = d, $fn = 48) offset(r = 2.5, $fn = 48) offset(delta = -2.5) translate([sl_rel, -1.2]) square([14, 9]);
module sl_pad() let (w = sl_rel, fy = function (x) 7.3 + sl_tr / 15.3 * (x - sl_hx)) difference() {
    union() {
        difference() {
            union() {
                sl_pl(sl_cb, sl_hr, [[w - 2.3, 8.35], [w - 1.6, fy(w - 1.6)], [w + 9.7, fy(w + 9.7)], [w + 12.3, fy(w + 12.3)], [w + 12.3, 9.2], [w - 2.3, 9.2]]);
                difference() { sl_box([w - 2.1, -2.7, sl_cb], [w + 16.15, 9.2, sl_pl]); sl_pl(-1, 2, [[w - 3, 7.7], [w - 1.4, 7.7], [w - 1.7, 8.35], [w - 3, 8.35]]); }
                difference() { sl_pl(sl_cb, sl_hr, [[w + 9.6, 9.1], [w + 10.35, 9.2], [w + 11.45, 10.5], [w + 12.42, 10.5], [w + 12.3, 9.1]]);
                    sl_yz(w, w + 14) polygon([[9.15, sl_hr + 0.01], [10.6, sl_hr - 1.44], [12, sl_hr - 1.44], [12, sl_hr + 0.01]]); }
            }
        }
        sl_yz(w + 0.3, w + 13.7) polygon([[-2.7, sl_pl - 0.1], [-2.7, 1], [-2.25, 1.45], [-1.6, 1.45], [-1.2, 1.05], [-1.2, sl_pl - 0.1]]);      // the edge to pull on
    }
    sl_pl(-1, 9, [[w + 8, -2.71], [w + 16.3, -2.2], [w + 16.3, -3], [w + 8, -3]]);
    translate([0, 0, sl_cb]) linear_extrude(1.4) sl_rr();
    translate([0, 0, sl_cb - 0.01]) linear_extrude(0.21) sl_rr(0.12); translate([0, 0, sl_cb + 0.2]) linear_extrude(0.2) sl_rr(0.06);
}
function sl_gap(y) = sl_rel - 2.5 - sl_tr / 15.3 * 1.35 * (8.7 - y);
module sl_cover(turn = 0) translate([0, 0, cab_z1]) let (w = sl_rel, a = sl_w0, b = sl_w1, c0 = sl_c0, c1 = sl_c1, f0 = max(max([for (x = sl_ft) if (x < w - 6) x]) + sl_tw + 0.6, min(b + 1, w))) difference() {
    union() {
        difference() {
            union() {
                difference() {
                    union() {
                        sl_box([c0, -5, sl_cb], [c1, 9.2, sl_pl]); sl_box([c0, 7.5, sl_cb], [c1, 9.2, sl_hr]);
                        sl_yz(c0, c1) polygon([[-5.25, sl_cb], [-3.5, sl_cb], [-3.5, sl_pl], [-4.7, sl_lip], [-5.25, sl_lip]]);
                        sl_box([a + 1, -6.35, sl_cb], [b - 1 - sl_side, -5, sl_lip]);
                        for (x = sl_ft) sl_yz(x, x + sl_tw) polygon([[-5.25, sl_cb], [-5.25, 0.25], [-6.35, 1.35], [-6.35, sl_lip], [-4.95, sl_lip], [-4.95, sl_cb]]);
                        for (x = sl_rt) sl_yz(x, x + sl_tw) polygon([[9, sl_cb], [9, 0.65], [9.2, 0.85], [10.6, 2.25], [10.6, sl_hr], [7.5, sl_hr], [7.5, sl_cb]]);
                    }
                    sl_box([w - 6.5, -4.6, -1], [w + 17.5, 9.3, 9]);
                }
                sl_box([w - 6.51, -4.61, sl_cb], [w + 17.51, 9.2, sl_pl]); sl_box([w - 6.51, 7.5, sl_cb], [w + 17.51, 9.2, sl_hr]);
                if (f0 < w + 9) sl_box([f0, -6.35, sl_cb], [min(concat([w + 17.5], [for (x = sl_ft) if (x > w) x - 5.8])), -5, sl_lip]);
            }
            sl_pl(-1, 9, [[sl_gap(7.2), 7.2], [sl_gap(-3.3), -3.3], [w - 1.5, -3.6], [w + 9.5, -4.3], [w + 17.35, -4.4], [w + 17.35, 9.4], [w - 6, 9.4], [w - 6, 7.2]]);
        }
        translate([sl_hx, sl_hy, 0]) rotate(turn) translate([-sl_hx, -sl_hy, 0]) sl_pad();
        sl_pl(sl_cb, sl_hr, [[w - 6.3, 9.2], [w - 6.3, 7.9], [w - 5.8, 8.25], [w - 5.4, 8.35], [w - 2, 8.35], [w - 2, 9.2]]);
    }
    for (e = [[c0, 1], [c1, -1]]) {
        sl_xz(-4.6, 7.45) polygon([[e[0] - e[1], sl_cb + 0.2], [e[0], sl_cb + 0.2], [e[0] + e[1] * 2, sl_pl], [e[0] + e[1] * 2, sl_pl + 0.01], [e[0] - e[1], sl_pl + 0.01]]);
        sl_pl(sl_pl, 9, [[e[0] - e[1], -4.95], [e[0], -4.95], [e[0] + e[1] * 4, -3.4], [e[0] + e[1] * 4, -3], [e[0] - e[1], -3]]);
    }
    for (x = sl_posts) {
        sl_box([x - sl_side - 0.4, 1.3, -1], [x + 4.4, 4.1, sl_pl + 0.01]);
        for (q = [[x - sl_side - 0.4, -1], [x + 4.4, 1]]) sl_xz(1.3, 4.1) polygon([[q[0] - q[1] * 0.5, sl_pl - 0.6], [q[0], sl_pl - 0.6], [q[0] + q[1] * 0.9, sl_pl], [q[0] + q[1] * 0.9, sl_pl + 0.01], [q[0] - q[1] * 0.5, sl_pl + 0.01]]);
    }
    sl_box([sl_u0 - 0.2, -3.6, -2], [sl_u1 + sl_kr - sl_kb, 2.3, 1.2]); sl_box([sl_am, 1.8, -2], [sl_u1 + sl_kf[1] - sl_kb, 3.8, 1.2]);     // under the knob and its foot
    sl_box([sl_n0 - 8.9, 1.8, -2], [sl_n1 + 4.7, 7.3, 1.2]);      // the crossbar's low place comes down to here
}

module sl_arm() sl_pad();
function sl_catch() = [sl_rel + 9.6, sl_rel + 12.4];
function sl_hooks() = sl_rt;
sl_two = false;
