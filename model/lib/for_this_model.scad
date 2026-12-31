// The sizes line_words.scad needs, read from the drawer model (gridfinidrawer.scad with the slider keys and the panel keys), and the words of one part.
// In the model:  include <lib/line_words.scad>  and this file; then  difference() { part; model_words("slider_left", k, "one"); }
function model_drawer(k) = let ($u = drawer_units(k), $drawer_index = k, $ts = ts_T[k])
    wl_drawer(ol_simple(drawer_units(k)) ? -1 : lw_() > 0 ? lw_() + 0.5 : floor(drawer_units(k)), drawer_z(k), slide_z(), slider_height() / 2, groove_mouth() / 2, ts_zw0(), sk_r2_z(), ts_zd1(), ts_zd0(), [ts_ftip() + ts_far, ts_btip() - ts_far], side_z1(),
        thin = hs() == "flip_pull" && fp_ok() ? [for (y = fp_scoop_y()) face_cz() + fp_yax() + y] : undef);
function model_sizes() = wl_sizes(grid_depth, gw, gd, cab_z0, cab_z1, back_y0, wall = cab_x0 + wt, groove = cab_x0 + wt - groove_depth, side = -dt + groove_depth, floor_z = lw_() > 0 ? fl_z0 : df_z0,
    notch = sa_lock() ? [21.5 + abs(sl_shift), 4.3] : [0, 0], slot = lk_sp_on() ? 55 : lk_on() ? 7.5 : 0, lock = lk_on(), covered = covered_drawers && !sk, arm = db_arm, bottom_front = carry_handle || sa_on() && ch_slot ? (sa_lock() ? 0.8 : 0.6) : 0, drawers = [for (k = [0 : num_drawers - 1]) model_drawer(k)]);
module model_words(part, k = 0, colour = "second", deep = undef) line_words(part, model_sizes(), k, deep, colour);
// One change in the drawer model goes with these words: db_z0 = 21; (was floor_t + 3 = 12.65). The windows in the drawer's back start 8.35 mm higher, so that
// "DRAWER BACK" stands under them, centred, behind the bins. Over the windows it would show through the gap between two drawer fronts and in every open drawer.
// The two lock parts. Lock Bar: at the model's place, module nm_mid in lib/names.scad calls model_words("lock_bar", 0, "one"). Lock Frame: the model's place (middle of the
// crossbar's top, 2.3 wide) cuts the letters off; this puts the name on the crossbar's underside at the left end, 4.9 wide. Both engraved only.
module model_lock_frame_word() translate([7.5, 4.55, cab_z1 + lp_z0]) rotate([0, 180, 0]) model_words("lock_frame", 0, "one");
