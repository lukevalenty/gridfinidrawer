// THE LAND TOP: a cabinet's top with mountains on it (top_land > 0). Included by gridfinidrawer.scad. EXPERIMENTAL, not printed yet.
//
// The top prints with its upper side up, so land can grow out of it: no second part, no catch, no seam but the ones a cabinet has anyway. Feet, click, teeth for the back, lock and words are those of the plain top.
// What is different: no round upper edge and no pockets in the face (nothing stands on it, no neighbor is keyed to it). The edges go straight up, flush with the sides and in the plane of the drawers' fronts:
// what one sees there is a cut through the land, and its upper end is the skyline.
// Here the land is a block, lt_z0() + top_land high. Heights are cut from above, by the page or a script: mm over the plain top's face, and lt_min is the least (the joints' rooms end 1.3 under that face).
// The sides' upper edge is upright too (one line of 0.3 at 45 degrees, as their outside lies on the bed). A land top also goes on sides with a round edge: then there is a groove of that round under the land.
/* [Hidden] */
lt_min = 0.6;
lt_wall_r = 0.5;
lt_foot = 0.4;                          // the lower edges: only what an edge on the bed needs. So the cut through land and side reads as one
function lt_z0() = cab_z1 + panel_t;
module lt_blank() {
    s = [panel_x1 - panel_x0, panel_y1 - panel_y0];
    module slab(z, h, i) translate([panel_x0 + i, panel_y0 + i, z]) linear_extrude(h) if (pc_r > i) xp_plan_2d([s[0] - 2 * i, s[1] - 2 * i], pc_r - i, max(0, pb_r - i)); else square([s[0] - 2 * i, s[1] - 2 * i]);
    hull() { slab(cab_z1, eps, lt_foot); slab(cab_z1 + lt_foot, eps, 0); }
    slab(cab_z1 + lt_foot, panel_t - lt_foot + top_land, 0);
}
// With the lock its bar has a grip that stands 4 over the top, in an opening of the front edge: that stays open upward (lk_window_cut), and the land has to stay low round it (lt_low: [x0, x1, y1], mm; nothing there but lt_min,
// beyond it the land may rise at 45 degrees), for a thumb and for the padlocks behind it. Folded carry handles ask for the same; they come later
lt_low = lk_on() ? let (c = lk_sp_on() ? sl_wc : face_cx) [c - lk_win_hw - 6, c + lk_win_hw + 6, 23] : undef;
lt_try = false;                         // (for drawings of what is not decided yet)
assert(top_land == 0 || !carry_handle || lt_try, "a land top has no place for the carry handle yet");
