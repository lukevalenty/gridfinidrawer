// WHERE A PART GOES: on which face of a part, and before which of its words, the page may write the number of its place: "2-3 DRAWER LEFT" (cabinet 2, drawer 3).
// The model itself never writes it: two drawers that are alike keep one shape, which is worked out once, and the page adds the number when it writes the print file (configurator/where.js).
// This only says the place: echo "where [size of the name's letters, origin, right, up, out]", as the part lies in its file. The origin is where the name begins, on its base line. The number goes before it, or, where
// there is no room, somewhere else on the same face. These faces are all hidden once it is put together, as the names are. A part can say more than one: the first one with room is taken.
//   wh_face(name)   the same in the model's own place; undef: a part without words
function wh_first(L, s, u, vc, al) = [al > 0 ? u : u - wl_w(L[0], s) * (al < 0 ? 1 : 0.5), vc + (0.956 + wl_pitch * (len(L) - 1)) * s / 2 - 0.956 * s, s];      // as wl_lines: the beginning of the first line, its base line
function wh_mid(t, s, v, more = 0) = [-wl_w(t, s) / 2 - more, v, s];                    // a name in the middle, on the base line v
function wh_at(o, u, v, w, q) = [[for (i = [0 : 2]) o[i] + u[i] * q[0] + v[i] * q[1]], u, v, w, q[2]];
function wh_face(name) = let (X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], g = model_sizes(), k = is_undef($drawer_index) ? 0 : $drawer_index, d = g[14][k], right = name == "slider_right" || name == "drawer_side_right" || name == "cabinet_side_right", m = right ? -1 : 1,
    t = len([for (n = wl_names) if (n[0] == name) 1]) > 0 ? wl_word(name) : "", wide = gw > 50, mix = wl_mixed(g), size = mix && len([for (q = ["drawer_side_left", "drawer_side_right", "drawer_face", "drawer_back"]) if (q == name) 1]) > 0 ? wl_size(g, d) : "", half = size == "" ? 0 : (wl_gap + wl_w(size, wl_S)) / 2)
    !assembly_marks ? undef :
    name == "drawer_body" ? let (n = wl_word(op_one() ? "drawer_one" : "drawer_body")) wh_at([gw / 2, op_L, op_z0()], -X, Z, Y, wh_mid(n, wl_N, 4, mix ? (wl_gap + wl_w(wl_size(g, d), wl_S)) / 2 : 0)) :
    ol_own(name) ? (name == "drawer_floor" ? let (s = min(7, (ol_W_() - 12) / len(ol_drawer_name()) / 0.95)) wh_at([gw / 2, drawer_len / 2, -ol_drop()], -X, Y, -Z, wh_mid(ol_drawer_name(), s, -0.48 * s)) : undef) :
    name == "drawer_floor" ? let (n = wide ? t : wl_two(t)[1], q = wh_mid(n, wl_R, -0.48 * wl_R)) lw_() > 0 ? wh_at([gw / 2, floor(grid_depth / 2) * gu - gu / 2, th_z0], -X, Y, -Z, q) : th_() ? wh_at([gw / 2, drawer_len / 2, th_tz], -X, Y, -Z, q) : wh_at([gw / 2, floor(g[0] / 2) * gd / g[0], g[9]], -X, Y, -Z, q) :
    th_own(name) ? undef :
    (name == "drawer_face" || name == "drawer_back") && !is_undef(wl_strip_of(g, d, name == "drawer_face")) ? let (f = name == "drawer_face", P = wl_strip_of(g, d, f), s = P[0]) wh_at([0, f ? 0 : gd, 0], f ? -X : X, Z, f ? Y : -Y, [wl_strip_u(P, 0, f) + (wl_nr(s) - 0.5) / 2 + max(2.4, 0.6 * s) / 2, P[1], s]) :       // (the number in a gap of its own)
    name == "drawer_face" ? wh_at([gw / 2, 0, 0], -X, Z, Y, wide ? wh_mid(t, wl_N, wl_low(d, true), half) : wh_first(wl_two(t), wl_N, 0, min(21, (9.5 + d[10]) / 2) + (mix ? 2.5 : 0), 0)) :
    name == "drawer_back" ? wh_at([gw / 2, gd, 0], X, Z, -Y, !wide ? let (low = d[10] < 36, h = low ? wl_R : wl_N) wh_first(wl_two(t), h, 0, (low ? 16.6 : 18.6) + 0.5 * (0.956 + wl_pitch) * h, 0) :
        wl_w(t, wl_N) + 2 * half > gw - 2 * g[16] - 1.6 ? wh_first(wl_two(t), wl_N, mix ? -half : 0, 14.8, 0) : wh_mid(t, wl_N, wl_low(d, false), half)) :
    (name == "drawer_side_left" || name == "drawer_side_right") && wl_hid(d) ? wh_at([right ? gw - g[8] : g[8], 0, d[2]], -m * Y, Z, -m * X, wl_side_at(d, right)) :
    name == "drawer_side_left" || name == "drawer_side_right" ? let (s = wl_small(d) ? wl_R : wl_N, one = wl_one(g, d)) wh_at([right ? gw - g[8] : g[8], 0, d[2]], -m * Y, Z, -m * X, wh_first(one ? [t] : wl_two(t), s, one ? wl_nameu(t, s, size, wl_small(d) ? wl_H : wl_S, -m, wl_no) : -m * wl_m2(g, d), wl_mid(g, d), -m)) :
    (name == "slider_left" || name == "slider_right") && !is_undef(wl_small_sl(g, d, right)) ? wh_at([m * 2.8, 0, 0], m * Y, Z, m * X, wl_note(wl_small_sl(g, d, right))) :
    (name == "slider_left" || name == "slider_right") && !is_undef(wl_sl_at(g, d, right)) ? wh_at([m * 2.8, 0, 0], m * Y, Z, m * X, wl_sl_at(g, d, right)) :
    name == "slider_left" || name == "slider_right" ? let (s = wl_small(d) ? wl_R : wl_N, one = wl_one(g, d)) wh_at([m * 2.8, 0, 0], m * Y, Z, m * X, wh_first(one ? [t] : wl_two(t), s, one ? wl_nameu(t, s, wl_slsize(g, d), wl_small(d) ? wl_H : wl_S, m, wl_no) : m * wl_m2(g, d), wl_mid(g, d), m)) :
    (name == "cabinet_side_left" || name == "cabinet_side_right") && !is_undef(wl_small_k(g)) ? let (c = g[14][wl_small_k(g)]) wh_at([(right ? gw : 0) + m * g[7], 0, c[1] + c[2]], m * Y, Z, m * X, wl_note(wl_small_wall(g, c, right, true))) :
    (name == "cabinet_side_left" || name == "cabinet_side_right") && !is_undef(wl_wallname(g)) ? let (W = wl_wallname(g), c = g[14][W[0]]) wh_at([(right ? gw : 0) + m * g[7], 0, c[1] + c[2]], m * Y, Z, m * X, [wl_wall_u(g, W, right), W[2], W[1]]) :
    name == "cabinet_side_left" || name == "cabinet_side_right" ? wh_at([(right ? gw : 0) + m * g[6], 0, 0], m * Y, Z, m * X, wh_wall(g, t, m)) :
    name == "cabinet_bottom" && wl_under(g) ? wh_at([gw / 2, 0, g[18][0]], -X, Y, -Z, wh_mid(t, wl_under_s(g), g[18][2])) :
    name == "cabinet_top" || name == "cabinet_bottom" ? let (b = name == "cabinet_bottom", s = wide ? (b && g[11][0] > 0 ? wl_R : wl_N) : wl_H, sl = b ? 0 : g[12], nt = b && g[11][0] > 0, y = sl > 0 ? sl + 4.2 : 1.2, lo = sl > 0 ? y + 5.5 : nt ? g[11][1] : y + 1.8, hi = sl > 20 ? lo + 6 : sl > 0 ? lo + 8.4 : g[10])      // (as in line_words.scad)
        wh_at([gw / 2, 0, b ? g[3] : g[4]], b ? X : -X, Y, b ? Z : -Z, wh_mid(t, s, (lo + hi) / 2 - 0.48 * s - (b ? g[17] : 0))) :
    name == "cabinet_back" ? let (s = wide ? wl_N : wl_H) wh_at([gw / 2, g[5], g[4] - 3.9], X, Z, -Y, wh_mid(t, s, -0.48 * s)) : undef;
// the walls' names stand between the two lowest grooves, or over the only one (line_words.scad). Close by is enough here: the page finds where the name is
function wh_wall(g, t, m) = let (D = g[14], plain = g[19] && !is_undef(wl_low) && len([for (k = wl_low) if (k) 1]) > 0 && !g[13], n = len(D), c = plain && n > 1 && wl_low[1] ? (D[0][1] + D[0][2] + D[0][4] + 1 + D[1][1] + side_z0 - 0.6) / 2 : n > 1 ? (D[0][1] + D[0][2] + D[0][4] + D[1][1] + D[1][2] - D[1][4]) / 2 : min((D[0][1] + D[0][2] + D[0][4] + 1 + g[4]) / 2, D[0][1] + D[0][2] + D[0][4] + 1.2 + 0.478 * wl_N), one = wl_one(g, D[0])) plain ? wh_first([t], wl_Np, m * wl_marginp, c, m) : wh_first(!one && n > 1 ? wl_two(t) : [t], wl_N, m * (one ? wl_margin : wl_m2(g, D[0])), c, m);
function wh_turn(M, v) = [for (i = [0 : 2]) M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]];
module wh_say(f, M) if (!is_undef(f)) echo(str("where ", [f[4], m_apply(M, f[0]), wh_turn(M, f[1]), wh_turn(M, f[2]), wh_turn(M, f[3])]));
module where(name) if (print_layout) wh_say(wh_face(name), print_pose(name));
