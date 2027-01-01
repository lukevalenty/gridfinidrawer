// for check_strength.py: what the calculation needs to know of the joints
include <../model/gridfinidrawer.scad>
part = "none";
echo(ST = [len(sd_top), len(sd_bottom), len(or_tx()), [sc_t(1), sc_h(1), sc_r(1) + sc_v[1]], [bk_bt, bk_br, bk_bl - bk_bo - bk_bn / 2], [lk_nt, lk_nr - 0.3, lk_nl - 0.2 - 0.95], sc_v[1] - sc_v[0], sc_h(1) * (1 + sc_hi) / 2, (sc_on(1, true) ? 1 : 0) + (sc_on(1, false) ? 1 : 0), [sc_t(-1), sc_h(-1), sc_r(-1) + sc_v[1]], [len(bk_teeth()), bk_tw, bk_td, bk_th, bk_gt, bk_tw + 2 * sd_g(0.2, 2)], [pn_y[2] - pn_y[1], pn_h, pn_wi() + dt - groove_depth - 0.2, pn_tw, pn_ly[2], pn_sl[0], grid_width % 2 == 0]]);
