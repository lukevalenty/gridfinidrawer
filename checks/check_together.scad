// for check_together.py: one part where it ends up; the parts of a drawer in the drawer's own frame
include <../model/gridfinidrawer.scad>
Q = "cabinet_top"; dk = 0;
// 0 one layer, 1 slim or low with sliders, 2 five parts, 3 a body and a front, 4 all in one piece
function kind(k) = let ($drawer_index = k, $u = drawer_units(k)) ol($u) ? 0 : $u < 4 ? 1 : !sm_on(k) ? 2 : op_one() ? 4 : 3;
function sc_nums(e) = [sc_h(e), sc_up(e), sc_t(e), sc_e - sc_f(e), sc_r(e) + sc_v[1], sc_y + (sc_f(e) + sc_e) / 2, sc_thumb(e), [sc_on(e, true) ? 1 : 0, sc_on(e, false) ? 1 : 0]];
if (Q == "numbers") echo(NUM = [sd_moves(), sd_moves_d(), [gw, gd, gu], [for (k = [0 : num_drawers - 1]) drawer_units(k)], cab_z1, [for (k = [0 : num_drawers - 1]) drawer_z(k)], [for (k = [0 : num_drawers - 1]) kind(k)],
    // [how the lock is made: 0 none, 1 with a click, 2 with a lock spring; the bar's way; so far the frame is up at LOCK; the bar's place when the frame goes into it; the cover comes on so far beside its place]
    [!lk_on() ? 0 : lk_sp_on() ? 2 : 1, lk_sp_on() ? sl_S : lb_S, lk_sp_on() ? sl_lift : 0, lk_sp_on() ? sl_S : lb_sa, sl_side,
        // the lock cover's two catches: [[a beam's root, its end, the height of the block on it], the same of the second]
        if (lk_sp_on()) [[sl_kr1, sl_h0 + 10.9, sl_kh], [sl_kr2, sl_hn + (sl_two ? 5.95 : 8.1), sl_two ? sl_kh2 : sl_kh3]]],
    // the click: [the bump's height, how far a tongue can be pressed, its thickness, its width, from its root to the bump's outer end; its middle: x inside the wall, y]
    // [... of the top, at the end of the list the same of the bottom], how far inside the wall the thumb goes (its middle)
    sc_nums(1),
    // the nubs, of the back and of the lock frame: [thickness, height, length to the nose, how far the part presses it, how many]
    [[bk_bt, bk_bh, bk_bl - bk_bo - bk_bn / 2, bk_br, len(bk_nubs())], if (lk_on()) [lk_nt, lk_sockd() - 0.6, lk_nl - 0.2 - 0.95, lk_nr - 0.3, 2]], concat(sc_nums(-1), [sc_open()]),
    // snug and firm: [what the slopes leave, how much higher the fins are: on the sides' feet; the same on the back's teeth and the bottom's tabs (the mean of both)]
    sd_on ? [sd_t, sd_fin, 0.5 * (bk_t1 + bk_t2), bk_fin] : []]);
// the lock: its frame at its lowest place in use (so far lower it waits: sd_moves()[3]), its bar at LOCK, its cover; the lock spring at LOCK and at UNLOCK
else if (Q == "lock_frame") { if (lk_sp_on()) sl_frame(); else if (lk_on()) lp_portal(); }
else if (Q == "lock_bar") { if (lk_sp_on()) sl_bar(); else if (lk_on()) lb_bar(); }
else if (Q == "lock_cover") { if (lk_sp_on()) sl_cover(); }
// what of it springs: its two catches
else if (Q == "lock_catch0" || Q == "lock_catch1") { if (lk_sp_on()) intersection() { sl_cover(); translate([0, 0, cab_z1]) if (Q == "lock_catch0") sl_arm(); else sl_arm2(); } }
else if (Q == "lock_spring0" || Q == "lock_spring1") { if (lk_sp_on()) sl_moving(Q == "lock_spring0" ? 0 : 1); }
// the raised carry handle, and its two dowels
else if (Q == "handle") { if (carry_handle) ch_place(true) carry_handle(); }
else if (Q == "handle_pins") { if (carry_handle) translate([face_cx, ch_yp, ch_zp]) for (m = [0, 1]) mirror([m, 0, 0]) ch_pin_asm(); }
else if (Q[0] == "c") part_asm(Q); else if (Q == "drawer:whole") in_drawer(dk) drawer(); else in_drawer(dk) part_asm(Q);
