// The guide block: one shape for every joint that has to carry weight, find its place by itself and stand firm alone.
//
// Seen from the edge it is a keel: a narrow foot on the bed, both sides widening at 45 degrees, then straight up. So it prints without
// supports although its pocket is closed below. The weight rests on the two slopes. Each pushes along the edge, one left, one right, so
// nothing pushes the panel off; and the slopes meet the panel where it is thicker than the rim under the foot.
//
// Pushing a panel on:   the tapered nose finds the flared mouth (about 1.6 mm of catch along the edge and upward)
//                       the block straightens the panel, still with play all round
//                       the last 1.5 mm: ribs on the pocket's ceiling, one near the mouth and one near the end, press the block down
//                       into the keel's seat and take up the play. Block and ceiling are stepped (gb_st), so no rib bites sooner.
// Frame: u along the edge, v out of the block's own edge into the panel, w up from the bed. h: height, r: reach, s: half width
gb_s = 5; gb_k = 1.5;                   // half width; half width of the keel's foot
gb_r = 5.7; gb_d = 6.4;                 // reach; depth of the pocket: 0.7 free, as its end may be a bridge that sags (a whole layer)
gb_n = 1.2; gb_in = 0.9;                // length of the nose; how much narrower and lower it ends
gb_st = 0.4;                            // step: the front part of the block is two layers lower
gb_v1 = 1.5; gb_v2 = 1.9;               // ... from here to here: early, so that the ribs near the block's end are long (they hold a panel that is leaned on)
gb_g = 0.16;                            // gap on the slopes (square to them): the block sinks 0.23 until it rests
gb_b = 0.25; gb_c = 0.3;  gb_e = 0.3;   // play under the foot, over the block, beside it: goes in up to 0.15 fat (2.41 x 0.15 + 0.15 <= gb_c + 1.41 gb_g)
gb_m = 0.8;                             // flare of the mouth
gb_sq = 0.1;                            // ONE setting for all joints: how much a rib is squashed once the block rests in its seat
gb_sqz = joint_style == "mixed" ? min(0, gb_sq) : gb_sq;      // (mixed: the ribs only touch)
gb_drop = (gb_g - 1.5 * jfs) * sqrt(2); gb_E = gb_e - 2 * jfs; gb_C = gb_c - jfs;
// section: foot half width k at height b, slopes, sides at s, top t
function gb_sec(k, b, s, t) = let (q = min(b + s - k, t - 0.2)) [[-k, b], [k, b], [s, q], [s, t], [-s, t], [-s, q]];
module gb_at(v, p) translate([0, v, 0]) rotate([90, 0, 0]) translate([0, 0, -0.005]) linear_extrude(0.01) polygon(p);
module gb_loft(q) for (i = [0 : len(q) - 2]) hull() { gb_at(q[i][0], q[i][1]); gb_at(q[i + 1][0], q[i + 1][1]); }
function gb_kk(s) = min(gb_k, s / 3);
module gb_block(h, s = gb_s, r = gb_r) let (k = gb_kk(s), two = r > gb_v2 + gb_n + 0.5, t = two ? h - gb_st : h)
    gb_loft(concat([[-0.5, gb_sec(k, 0, s, h)]], two ? [[gb_v1, gb_sec(k, 0, s, h)], [gb_v2, gb_sec(k, 0, s, t)]] : [],
        [[r - gb_n, gb_sec(k, 0, s, t)], [r, gb_sec(k, gb_n, s - gb_in, t - gb_in)]]));
// the pocket. rib: with ribs; low: goes on down by this much at the foot (0: closed, 0.25 of play); fu: extra flare along the edge
module gb_pocket(h, s = gb_s, r = gb_r, rib = true, fu = 0) let (k = gb_kk(s) - gb_b + gb_drop, d = gb_d - gb_r + r, two = r > gb_v2 + gb_n + 0.5, S = s + gb_e, H = h + gb_c, t = two ? H - gb_st : H)
    difference() {
        gb_loft(concat([[-1, gb_sec(k + gb_m + fu, -gb_b, S + gb_m + fu, H + gb_m)], [0, gb_sec(k + gb_m + fu, -gb_b, S + gb_m + fu, H + gb_m)], [gb_m + fu, gb_sec(k, -gb_b, S, H)]],
            two ? [[gb_v1 + 0.5, gb_sec(k, -gb_b, S, H)], [gb_v2 + 0.5, gb_sec(k, -gb_b, S, t)]] : [], [[d, gb_sec(k, -gb_b, S, t)]]));
        if (rib) { gb_rib(gb_m + 0.1, two ? gb_v1 : r - gb_n, H); if (two) gb_rib(gb_v2 + 0.7, r - gb_n + 0.3, t); }
    }
// a rib on the pocket's ceiling at height z, from v0 (after a short ramp) to v1; gb_rw wide at its top
gb_rw = 0.5; gb_ru = [-2.4, 2.4]; gb_rr = 0.4;
module gb_rib(v0, v1, z) let (h = gb_c + gb_drop + gb_sqz) for (u = gb_ru) translate([u, 0, 0]) hull() {
    translate([-gb_rw / 2 - h / 5, v0, z]) cube([gb_rw + h / 2.5, v1 - v0 + 0.3, 0.3]); translate([-gb_rw / 2, v0 + gb_rr, z - h]) cube([gb_rw, v1 - v0 - gb_rr, h]); }
