// for check_strength.py: what the calculation needs to know of the joints
include <../model/gridfinidrawer.scad>
part = "none";
echo(ST = [len(sd_top), len(sd_bottom), len(or_tx()), [sc_t(1), sc_h(1), sc_r(1) + sc_v[1]], [bk_bt, bk_br, bk_bl - bk_bo - bk_bn / 2], [lk_nt, lk_nr - 0.3, lk_nl - 0.2 - 0.95], sp_L(), sp_t(), sc_v[1] - sc_v[0], sc_h(1) * (1 + sc_hi) / 2, (sc_on(1, true) ? 1 : 0) + (sc_on(1, false) ? 1 : 0), [sc_t(-1), sc_h(-1), sc_r(-1) + sc_v[1]], [len(bk_teeth()), bk_tw, bk_td, bk_th, bk_gt, bk_tw + 2 * sd_g(0.2, 2)], kc_on() ? [for (g = kc_gr) [2 * g[5], g[0], g[2] - 0.475]] : [], sp_bend()]);
