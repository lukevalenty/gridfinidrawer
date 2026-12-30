// Ceilings over long, narrow grooves that always bridge the SHORT way, with every slicer, turned any way on the plate, in straight parts and in bends.
//
// Why: a slicer picks one direction for a whole ceiling. In a fully enclosed one it takes the short way of the whole outline (in a loop: wrong for half of it). Where there is only a
// thin wall beside the groove, without filling, it does not count that wall as a hold and lays the lines ALONG it, up to the groove's whole length (measured: 171 mm over a 3.4 mm groove).
//
// So the ceiling's first layer is only narrow strips across the groove, sb_w wide: that is four lines, all of them walls, and walls follow the strip, so there is nothing to choose.
// The strips are two layers thick, both laid the short way: a single bridged layer is too weak to carry the next. Then a layer closes the gaps between them. A gap is about as long as wide, so whichever way its lines run, they are short and rest on something at both ends.
// Costs two layers of depth in the gaps. The strips' lower faces stay where the ceiling was. Start the strips on a whole layer (a multiple of 0.2 from the bed).
//   linear_extrude(sb_h) short_bridges(runs, reach) GROOVE_2D();       the two layers of gaps, to cut away on top of the groove
// runs: the groove's middle line, piece by piece: [x0, y0, x1, y1] a straight one, [cx, cy, r, a0, a1] a bend (degrees). reach: how far a strip goes to each side of the middle
// line: at least to the groove's edge, but not into a neighbour. A groove that is open at an end: begin its run sb_g / 2 before that end, then a strip closes it.
/* [Hidden] */
sb_h = 0.4;             // two layers: one bridged layer alone is too weak to hang the next one on
sb_w = 1.6;             // a strip: four lines
sb_g = 3.0;             // the gap to the next, at most (in a bend: at the outside)
function sb_n(L, g) = max(1, ceil((L - 0.01) / (sb_w + g)));
module sb_strip(reach) translate([-reach, -sb_w / 2]) square([2 * reach, sb_w]);
module sb_strips(runs, reach, g = sb_g) for (q = runs) if (len(q) == 4) let (d = [q[2] - q[0], q[3] - q[1]], L = norm(d), n = sb_n(L, g)) translate([q[0], q[1]]) rotate(atan2(d[1], d[0])) for (i = [0 : n - 1]) translate([(i + 0.5) * L / n, 0]) rotate(90) sb_strip(reach);
    else let (w = abs(q[4] - q[3]), n = sb_n(w * PI / 180 * (q[2] + reach), g)) translate([q[0], q[1]]) for (i = [0 : n - 1]) rotate(q[3] + (q[4] - q[3]) * (i + 0.5) / n) translate([q[2], 0]) sb_strip(reach);
module short_bridges(runs, reach, g = sb_g) difference() { children(); sb_strips(runs, reach, g); }
