// A drawer that prints in one piece, in several colors: which part of it is its front, its handle, its sides, its back and its bottom. Included by gridfinidrawer.scad.
// EXPERIMENTAL, not printed yet. The drawer keeps its shape to the last corner: it is only cut into bodies that fill each other's gaps exactly. The print file gets a body of its own
// for every color that differs; what has the color of the front stays one body with it (drawer_apart).
//   bottom   everything up to the floor's upper edge, under the sides and the back too, with the two runners: the weight of the things goes from the floor to the runners in one material,
//            and sides and back stand on it with their whole foot. Outside, the line between the two runs along the runner's upper edge, under the pads
//   sides    both walls with the pads that one squeezes, and what stands on the bottom: compartments and built-in bins
//   back     the wall behind
//   handle   of thin drawers with the handle that is printed on them. (Higher drawers have the fold-out one, a part of its own)
//   front    the rest. From outside its line runs in the corner behind the front, so one sees one color from the front, up to its edges
// Two colors side by side in a wall are only two threads that touch. So no joint is a plain butt joint: all of them hold by their shape, in every layer, and no tongue is thinner than two lines.
//   side to front    the wall goes on into the front, behind the skin one sees, and has a hook there
//   side to back     half of the wall's thickness each, one beside the other, dc_lap long. The outer half is the side's: a push from inside presses them together
//   bottom to front  dovetails; the front also stands on them
//   handle to front  its two legs go through the front and are wider inside
// A body whose front clicks on has no front of its own here: then what is left after sides and back is its bottom.
/* [Hidden] */
dc_names = ["sides", "back", "bottom", "handle"];
dc_lap = 6;                             // sides and back beside each other: this long
dc_hook = [1.8, 2.2, 0.5];              // the side's hook in the front: how far out, how long, its slope
dc_tab = [8, 1.4, 0.8, 27];             // the bottom's dovetails: width at the neck, how deep, wider by (each side), one about every
dc_leg = [4.6, 1.5];                    // the handle's legs in the front: width at its face, wider inside by (each side)
dc_run = 3.2;                           // over the bed: just over the runner where it meets the side
function dc_one() = ol_() || op() && op_one();             // with its front
function dc_on() = ol_() || op();
function dc_parts() = !dc_on() ? [] : dc_one() ? (dc_grip() ? dc_names : ["sides", "back", "bottom"]) : ["sides", "back"];
function dc_grip() = ol_() && !fo_on() && !mp_on();        // the handle that stands on the front
function dc_xo() = ol_() ? (ol_simple_() ? ol_s0 + ol_sg : oz_s0 + oz_B) : -dt;      // the side's outer face
function dc_xi() = ol_() ? ol_x0() : op_si;                // its inner face
function dc_xw() = ol_() ? ol_lx0() : op_si;               // the inside starts here: beside the lanes the pads need room
function dc_yi() = ol_() ? ol_yi() : -face_t + op_fw;      // the front's inner face
function dc_yl() = drawer_len;
function dc_bw() = ol_() ? ol_bw : op_bw;
function dc_z0() = ol_() ? -ol_drop() : op_z0();           // the bed
function dc_zw() = dc_z0() + (ol_() && !ol_simple_() ? ol_f : dc_run);      // sides and back stand on the bottom here
function dc_zi0() = bt_grid() ? floor_t : op_top();
function dc_layer(z) = dc_z0() + 0.2 * ceil((z - dc_z0()) / 0.2 - 0.01);            // whole layers
function dc_zi() = ol_() ? (lw_() > 0 ? dc_z0() + lo_ft() : ky_on() ? 900 : dc_z0() + (one_layer_groove == "round" ? gr()[1] + gr_h() + gr_e() : ol_rz()) + 0.01) : let (i = search([bt_kind()], bt_names)[0] - 2) bt_grid() || bt_kind() == "flat" || bt_kind() == "dividers" ? dc_zi0() : dc_zi0() + bl_tab[i][3] + 0.01;      // the bottom's upper edge inside: with its lanes
module dc_pl(z0, z1) translate([0, 0, z0]) linear_extrude(z1 - z0) children();
module dc_lr() { children(); translate([gw, 0]) mirror([1, 0]) children(); }
// in plan. The sides with their hooks in the front, up to the lap with the back
module dc_sides_2d() dc_lr() let (o = dc_xo(), i = dc_xi(), y = dc_yi(), L = dc_yl(), b = dc_bw(), h = dc_hook, w = dc_xw(), c = op() ? 3 : 0.6, e = i + c, m = dc_xm()) {
    if (dc_one()) polygon([[o, 0.01], [i, 0.01], [i, y], [o - h[0], y], [o - h[0], y + h[1]], [o, y + h[1] + h[2]]]);
    y0 = dc_one() ? 0 : -60;
    translate([m, y0]) square([w - m, L + 60 - y0]);
    // the fillet in the front's corner belongs to both, up to its middle; that in the back's corner to the side
    if (op()) let (f = op_fy() > -20 ? op_fy() : 0) polygon([[i - 0.01, f], [i + 3, f + 3], [i + 3, L - b], [i - 0.01, L - b]]);
    translate([m, L - b / 2]) square([e + dc_lap - m, 60]); translate([m, L - b]) square([e - m, 60]);
}
// (further out there are only the lock's fingers: they belong to the front)
function dc_xm() = ol_() ? ol_s0 - (ol_simple_() ? ol_lk : oz_lk) : op_gx;
// the inside, over the bottom and in it. Behind the pocket of a fold-out handle the front is a solid block
function dc_blk() = op() && op_flip() ? fp_wo + fp_ear + 3.01 : 0;      // half its width
module dc_inside_2d() let (w = dc_xw(), b = dc_blk()) difference() { translate([w, dc_yi()]) square([gw - 2 * w, dc_yl() - dc_bw() - dc_yi()]); if (b > 0) translate([gw / 2 - b, -60]) square([2 * b, 60]); }
// where a dovetail may stand: clear of the handle's legs and of the block's ends
function dc_tabs() = let (a = dc_xi() + 7, n = max(1, floor((gw - 2 * a) / dc_tab[3])), r = dc_tab[0] / 2 + dc_tab[2] + 1, b = dc_blk()) [for (k = [0 : n]) let (x = a + (gw - 2 * a) * k / n)
    if ((b == 0 || abs(abs(x - gw / 2) - b) > r) && (!dc_grip() || len([for (l = dc_legs()) if (abs(l - x) < r + dc_leg[0] / 2 + dc_leg[1]) 1]) == 0)) x];
module dc_tabs_2d() for (x = dc_tabs()) let (t = dc_tab, v = abs(x - gw / 2) < dc_blk() ? 0 : dc_yi()) polygon([[x - t[0] / 2, v + 0.01], [x + t[0] / 2, v + 0.01], [x + t[0] / 2 + t[2], v - t[1]], [x - t[0] / 2 - t[2], v - t[1]]]);
function dc_tz() = ol_() && lw_() == 0 ? dc_z0() + (one_layer_groove == "round" ? gr_ff() : ol_f) : dc_zw();      // their upper edge: the floor's right behind the front
// (thin drawers: the handle's two legs, their middle at the front's face)
function dc_legs() = [for (s = [-1, 1]) ol_pcx() + s * (ol_pw() - ol_leg) / 2];
module dc_handle_2d() { translate([-200, -ol_ft - 60.01]) square([gw + 400, 60]);      // (a hair clear of the front's face: two faces in one plane leave slivers)
    for (x = dc_legs()) let (a = dc_leg[0] / 2, b = a + dc_leg[1], y = -ol_ft) polygon([[x - a, y - 0.02], [x + a, y - 0.02], [x + b, y + ol_skin], [x - b, y + ol_skin]]); }
// (from above too one sees the front alone: it closes over hooks and legs, five layers thick)
function dc_top() = dc_layer((ol_() ? dc_z0() + ol_zt() : face_z0_() + face_h()) - 1);
module dc_cap() if (dc_one()) dc_pl(dc_top(), 901) translate([-200, -ol_ft]) square([gw + 400, ol_ft]);
module dc_handle() if (dc_grip()) difference() { dc_pl(dc_z0() - 1, dc_z0() + ol_ph) dc_handle_2d(); dc_cap(); }
module dc_bottom() let (a = dc_z0() - 9, w = dc_layer(dc_zw())) if (dc_one()) {
        dc_pl(a, w) { dc_sides_2d(); dc_inside_2d(); let (m = dc_xm()) translate([m, dc_yl() - dc_bw() - 0.01]) square([gw - 2 * m, 60]); }
        dc_pl(a, dc_zi() < 900 ? dc_layer(dc_zi()) : 900) dc_inside_2d(); dc_pl(a, dc_layer(dc_tz())) dc_tabs_2d(); }
    else { dc_pl(a, w) square(2000, center = true); dc_pl(a, dc_layer(dc_zi())) dc_inside_2d(); dc_pl(a, dc_z0() + op_bh() + 0.2) translate([op_si, -60]) square([gw - 2 * op_si, 60 + op_fb]); }
module dc_region(n) {
    if (n == "handle") dc_handle();
    if (n == "bottom") difference() { dc_bottom(); dc_handle(); }
    if (n == "sides") difference() { dc_pl(dc_z0() - 9, 900) { dc_sides_2d(); dc_inside_2d(); } dc_bottom(); dc_cap(); }
    if (n == "back") difference() { dc_pl(dc_z0() - 9, 900) difference() { let (m = dc_xm()) translate([m, dc_yl() - dc_bw()]) square([gw - 2 * m, 60]); dc_sides_2d(); } dc_bottom(); }
}
// child: the whole drawer. One body of it
module dc_body(n) intersection() { children(); dc_region(n); }
// ... and what is left when some have a color of their own
module dc_rest(l) if (len(l) == 0 || !dc_on()) children(); else difference() { children(); for (n = l) dc_region(n); }
