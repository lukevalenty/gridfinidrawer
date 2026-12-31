// for check_strength.py: what the calculation needs to know of the joints
include <../model/gridfinidrawer.scad>
part = "none";
echo(ST = [len(sd_top), len(sd_bottom), len(or_tx()), [sc_t(1), sc_h(1), sc_r(1) + sc_v[1]], [sn_t, sn_r - sd_g(0.12), sn_bl - 0.2 - sn_n / 2], [lk_nt, lk_nr - 0.3, lk_nl - 0.2 - 0.95], sp_L(), sp_t(), sc_v[1] - sc_v[0], sc_h(1) * (1 + sc_hi) / 2, (sc_on(1, true) ? 1 : 0) + (sc_on(1, false) ? 1 : 0), [sc_t(-1), sc_h(-1), sc_r(-1) + sc_v[1]]]);
