// Heights of the one-layer drawers (lib/one_layer.scad says what they are). Included early: the cabinet is stacked from these.
// Three settings of a drawer beside its height, each with a value for the whole cabinet and a list for single drawers ("" or nothing there: the cabinet's value).
/* [Hidden] */
function slides_of(k) = k < len(drawer_slides_each) && drawer_slides_each[k] != "" ? drawer_slides_each[k] : drawer_slides;
function bottom_of(k) = k < len(drawer_bottoms) && drawer_bottoms[k] != "" ? drawer_bottoms[k] : drawer_bottom;
function hs() = is_undef($drawer_index) ? handle_style : pull_of($drawer_index);      // the pull of the drawer being built
function pull_of(k) = k < len(handle_style_each) && handle_style_each[k] != "" ? handle_style_each[k] : handle_style;
// Inside, a unit value under 1: 0.1 pencils, 0.2 thin markers, 0.3 markers, 0.4 pens; + 0.001: the cabinet's highest drawer, + 0.002: its lowest, + 0.004: an ordinary or 24.2 mm
// drawer is over it, + 0.008: no sliders, + 0.016: it has sliders and the drawer over it has none. These flags only place things in the cabinet: all one-layer drawers of a kind
// with the same slides are the same part, except a pencil drawer with sliders under an ordinary or 24.2 mm one (ol_h).
ol_kinds = ["pencils", "thin_markers", "markers", "pens"];
function ol_kind_of(k) = let (i = search([bottom_of(k)], ol_kinds)[0]) is_num(i) ? i : 0;      // (another bottom than lanes: pencils)
ol_names = ["one layer of pencils", "one layer of thin markers", "one layer of markers", "one layer of pens"];      // (short for: "one layer" and that bottom)
ol_items = [7.6, 10.5, 18.3, 12.0];           // the thickest pencil or marker that fits
function ol(u) = u < 1;
function ol_() = ol(cur_u());
function ol_kind(u) = floor(u * 10 + 0.001);
function ol_flag(u) = round((u * 10 - ol_kind(u)) * 100);
function ol_bit(u, b) = ol(u) && floor(ol_flag(u) / b) % 2 == 1;
function ol_top(u) = ol_bit(u, 1);
function ol_bot(u) = ol_bit(u, 2);
function ol_under(u) = ol_bit(u, 4);
function ol_simple(u) = ol_bit(u, 8);
function ol_simple_() = ol_simple(cur_u());
// What drawer k is, from its setting alone. (Not from drawer_units(): that one asks about the drawer above, and two questions for every drawer would double the work with each of them.)
function du_v(k) = k < len(drawer_bin_units) ? drawer_bin_units[k] : bin_units;
function du_ol(k) = let (v = du_v(k)) is_num(v) ? v < 1 : v == "one layer" || du_lw(k) && slides_of(k) == "simple" || is_num(search([v], ol_names)[0]);
function du_th(k) = let (v = du_v(k)) is_num(v) ? v >= 1 && v < 4 : v == "slim" || du_lw(k) && slides_of(k) != "simple" || is_num(search([v], th_names)[0]);
function du_lw(k) = is_num(search([du_v(k)], lw_names)[0]);
function du_ols(k) = du_ol(k) && slides_of(k) == "simple";      // one layer, no sliders
function ol_code(i, k) = (i + 1) / 10 + (k == num_drawers - 1 ? 0.001 : 0) + (k == 0 ? 0.002 : 0) + (k < num_drawers - 1 && !du_ol(k + 1) ? 0.004 : 0)
    + (slides_of(k) == "simple" ? 0.008 : k < num_drawers - 1 && du_ols(k + 1) ? 0.016 : 0);
// height = 2.1 under the item + item + 0.3: 10.0 mm for pencils
function ol_h0(u) = lw(u) > 0 ? ceil((lw_f + bin_h_of(lw(u))) / 0.2 - 0.01) * 0.2 : ceil((ol_items[ol_kind(u) - 1] + 2.4) / 0.2 - 0.01) * 0.2;
// With sliders under a drawer of another kind: that drawer's sides hang down to beside the slider, where the roof of the slider's groove is. The roof is oz_rf thick and
// stays 0.6 under them: a pencil drawer with sliders is 1.4 higher there (11.4), front and all; the other ones are high enough
oz_rf = 1.4;
function ol_h(u) = ol_under(u) && !ol_simple(u) ? max(ol_h0(u), 10.4 + oz_rf + 0.6 - cover_gap) : ol_h0(u);
// 1 mm from its top edge to the floor above. (Other drawers' floors hang 0.8 lower.) The highest: the cabinet's top is the roof of the slider's groove, 0.2 more
// With sliders under one without: the roof of the slider's groove carries the next drawer's runner, so there has to be some
ol_roof = 1.6;
function ol_pitch(u) = max(ol_h(u) + cover_gap + (ol_under(u) ? 0.8 : ol_bit(u, 16) ? ol_roof : 0), ol_top(u) ? 11.2 : 0);
ok_y1 = 13.5;                           // rear end of the rib that the lock holds (lib/one_layer_lock.scad); the hooks for the bottom panel stay behind it
// (the push button's arm and its label, wanted early for the labels' sizes: lib/one_layer_arm.scad, lib/one_layer_pull.scad)
ma_D = 10; ma_be = -6.4;                // the band: this far out. It ends here beside the hinge: the open arm comes to lie against it
mp_boss = 2.4;                          // narrow cabinets: the label's place stands out this far, room for its pocket in a 3 mm front
// a thin drawer without a place for a label: 3 wide the folding handle takes the whole front (lib/one_layer_fold.scad)
fo_L = 27; fo_c = 50; fo_t1 = 80;       // the folding handle's links, from hinge to hinge, and how far it opens (degrees)
fo_mid = fo_c / 2 + fo_L * cos(fo_t1);  // the open grip's middle: in the middle of the drawer
fo_lx = -4.9;                           // its pocket's left end
function lbl_none() = ol_() && fo_on() && !fo_label();
