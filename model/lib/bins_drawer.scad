// Bins in a drawer of the cabinet: loose ones on the Gridfinity floor, or fixed ones as part of the drawer's own bottom ("things", lib/bottoms.scad). Included by gridfinidrawer.scad.
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
// drawer_things, for each drawer from the bottom: [[kind, x, y, w, d, turn, answers, height], ...]. x, y: the front left square; w, d: how many squares it covers in the drawer; turn: quarter turns to the
// left (1: its front looks to the right); answers as in lib/bins_layout.scad; height in units of 7 mm, 0: as low as the things allow (loose bins only)
include <bins.scad>
function bn_things_of(i) = i < len(drawer_things) ? drawer_things[i] : [];
function bn_side_h() = th_() ? th_z0 + th_h - th_ft : op() ? side_z1() - op_top() - 0.4 : side_z1() - bt_top();      // from the bottom to the upper edge of the drawer's sides
function bn_side_z() = th_() ? th_ft : op() ? op_top() : bt_top();
// at the drawer's sides [left, front, right, back]: where the room starts, and the block. Simple drawers keep the levers' way free
function bn_side_room() = th_() ? [12.6, 2, 12.6, 2] : op() ? let (a = simple_stop ? op_chx + 1.3 : bn_edge, b = op_one() && op_fy() < 0 ? 1 : bn_edge) [a, b, a, bn_edge] : [bn_edge, bn_edge, bn_edge, bn_edge];
function bn_side_out() = th_() ? [th_s + 0.6, 0.4, th_s + 0.6, -5] : op() ? let (a = simple_stop ? op_chx + 0.1 : op_w - dt - 0.3) [a, op_one() ? op_iy()[0] - 0.5 : 0.3, a, gd - op_iy()[1] - 0.5] : [bt_gap, bt_gap, bt_gap, bt_gap];
// world sides seen from a bin that is turned
function bn_own(L, t) = [for (i = [0 : 3]) L[(i + t) % 4]];
module bn_turned(w, d, t) translate(t == 1 ? [w * bn_gu, 0, 0] : t == 2 ? [w * bn_gu, d * bn_gu, 0] : t == 3 ? [0, d * bn_gu, 0] : [0, 0, 0]) rotate(90 * t) children();
// a second color: the bottom is made with the words and marks cut out ("body"), and they are a body of their own ("words"). Labels that click in are for loose bins; here they are engraved
function bn_fixed_ink() = bin_label_style == "color" && bt_things();
module bn_all_fixed(what = bin_label_style == "color" ? "body" : "all") translate([0, 0, bn_side_z()]) for (q = bn_things_of(bt_i())) let (t = len(q) > 5 ? q[5] : 0, P = len(q) > 6 ? bn_no_lip(q[6]) : [], w = t % 2 == 0 ? q[3] : q[4], d = t % 2 == 0 ? q[4] : q[3], R = bn_side_room(), O = bn_side_out(),
        at = [q[1] == 0, q[2] == 0, q[1] + q[3] >= grid_width, q[2] + q[4] >= grid_depth], r = [for (i = [0 : 3]) at[i] ? R[i] : 0]) translate([q[1] * bn_gu, q[2] * bn_gu, 0]) bn_turned(q[3], q[4], t) bn_fixed(q[0], P, w, d, bn_side_h(), bn_own(r, t), bn_own(O, t), bin_label_style == "click" ? "engraved" : bin_label_style, what);
function bn_list() = only_bins ? own_drawer_things : bn_things_of(bt_i());
// one loose bin as it prints, its front to the front
module bn_one(q, what = "all") let (t = q[5], P = q[6]) bn_bin(q[0], P, t % 2 == 0 ? q[3] : q[4], t % 2 == 0 ? q[4] : q[3], len(q) > 7 ? q[7] : 0, false, bin_label_style, what, bn_get(q[0], P, "front"));
// ... and as it stands in the drawer, at the drawer's front left corner. Bodies: the bin, words in a second color; or with click-in labels the plates and what is on them
module bn_view(i) if (i < len(bn_list())) let (q = bn_list()[i]) bn_turned(q[3], q[4], q[5]) {
    color(pc("bins")) bn_one(q, bin_label_style == "raised" ? "all" : "body");
    if (bin_label_style == "color") color(pt("bins")) vl_up(1) bn_one(q, "words");
    if (bin_label_style == "click") { color(pc("labels")) vl_up(1) bn_one(q, "seated"); color(pt("labels")) vl_up(2) bn_one(q, "seated_text"); if (!bn_clicks(q[0], "click", false)) color(pc("bins")) bn_one(q, "words"); }
}
module bn_all_loose() for (i = [0 : 1 : len(bn_list()) - 1]) translate([bn_list()[i][1] * bn_gu, bn_list()[i][2] * bn_gu + (only_bins ? 0 : op_gy()), only_bins ? 0 : lw_() > 0 ? lw_bin_z() : bin_bottom_z]) bn_view(i);
// parts for printing. bin: all of it; bin_body and bin_words: apart, for two colors; bin_labels: its click-in labels (_plate, _text: apart)
module bins_part(part) if (bin_no < len(bn_list())) let (q = bn_list()[bin_no], w = search([part], [["bin", "all"], ["bin_body", "body"], ["bin_words", "words"], ["bin_labels", "labels"], ["bin_labels_plate", "labels_plate"], ["bin_labels_text", "labels_text"]])[0]) if (is_num(w)) bn_one(q, ["all", "body", "words", "labels", "labels_plate", "labels_text"][w]);
