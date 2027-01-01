// for check_strength.py: what the calculation needs to know of the joints
include <../model/gridfinidrawer.scad>
part = "none";
echo(ST = [len(sb_T), sb_L, sb_b - sb_a - 1.6, sb_fh, sb_f, -(sb_lo + sb_fh + sd_g(0.25) + sd_g(0.3) + sb_f), len(sd_bottom), len(or_tx()), sb_lt, sb_ls, sb_end() - 2 - sb_b, sp_L(), sp_t(), sp_bend(), kc_on() ? [for (g = kc_gr) [2 * g[5], g[0], g[2] - 0.475]] : [], kc_th()]);
