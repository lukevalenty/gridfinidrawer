// WHERE A PART GOES: on which face of a part, and beside which of its words, the page may add the cabinet and the drawer it is for ("cabinet 2, drawer 3").
// The model itself never writes them: two drawers that are alike keep one shape, which is worked out once, and the page adds the words when it writes the print file (configurator/where.js).
// This only says the place: echo "where [side, origin, right, up, out]", as the part lies in its file. The origin is the middle of the part's name; on parts named from the front edge it is where the name begins, and side says
// to which side it runs from there (1: right, -1: left). The words go
// under the name, or wherever else on the same face there is room; these faces are all hidden once it is put together, as the names are.
//   wh_face(name)   the same in the model's own place; undef: a part without words
function wh_face(name) = let (X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], g = model_sizes(), k = is_undef($drawer_index) ? 0 : $drawer_index, d = g[14][k], right = name == "slider_right" || name == "drawer_side_right" || name == "cabinet_side_right", m = right ? -1 : 1)
    !assembly_marks ? undef :
    name == "drawer_body" ? [[gw / 2, op_L, op_z0() + 6], -X, Z, Y] :
    ol_own(name) ? (name == "drawer_floor" ? [[gw / 2, drawer_len / 2, -ol_drop()], -X, Y, -Z] : undef) :
    name == "drawer_floor" && lw_() > 0 ? [[gw / 2, floor(grid_depth / 2) * gu - gu / 2, th_z0], -X, Y, -Z] :
    name == "drawer_floor" && th_() ? [[gw / 2, drawer_len / 2, th_tz], -X, Y, -Z] :
    th_own(name) ? undef :
    name == "drawer_floor" ? [[gw / 2, floor(g[0] / 2) * gd / g[0], g[9]], -X, Y, -Z] :
    name == "drawer_face" ? [[gw / 2, 0, gw > 50 ? wl_low(d, true) + 0.48 * wl_N : 16], -X, Z, Y] :
    name == "drawer_back" ? [[gw / 2, gd, gw > 50 ? wl_low(d, false) + 0.48 * wl_N : 16], X, Z, -Y] :
    name == "drawer_side_left" || name == "drawer_side_right" ? [[right ? gw - g[8] : g[8], wl_one(g, d) ? wl_margin : wl_m2(g, d), d[2] + wh_mid(g, d)], -m * Y, Z, -m * X, -m] :
    name == "slider_left" || name == "slider_right" ? [[m * 2.8, wl_one(g, d) ? wl_margin : wl_m2(g, d), wh_mid(g, d)], m * Y, Z, m * X, m] :
    name == "cabinet_side_left" || name == "cabinet_side_right" ? let (D = g[14], n = len(D), c = n > 1 ? (D[0][1] + D[0][2] + D[0][4] + D[1][1] + D[1][2] - D[1][4]) / 2 : D[0][1] + D[0][2] + D[0][4] + 4) [[(right ? gw : 0) + m * g[6], wl_margin, c], m * Y, Z, m * X, m] :
    name == "cabinet_top" || name == "cabinet_bottom" ? let (b = name == "cabinet_bottom", s = b ? 0 : g[12], nt = b && g[11][0] > 0, y = s > 0 ? s + 4.2 : 1.2, lo = s > 0 ? y + 5.5 : nt ? g[11][1] : y + 1.8, hi = s > 20 ? lo + 6 : s > 0 ? lo + 8.4 : g[10]) [[gw / 2, (lo + hi) / 2 - (b ? g[17] : 0), b ? g[3] : g[4]], b ? X : -X, Y, b ? Z : -Z] :      // (as in line_words.scad)
    name == "cabinet_back" ? [[gw / 2, g[5], g[3] + g[10] - 3.5], X, Z, -Y] : undef;
function wh_mid(g, d) = wl_mid(g, d) - (wl_one(g, d) ? 0 : 0.68 * wl_N);      // the height of the name, or of the second line of it
function wh_turn(M, v) = [for (i = [0 : 2]) M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]];
module wh_say(f, M) if (!is_undef(f)) echo(str("where ", [len(f) > 4 ? f[4] : 0, m_apply(M, f[0]), wh_turn(M, f[1]), wh_turn(M, f[2]), wh_turn(M, f[3])]));
module where(name) if (print_layout) wh_say(wh_face(name), print_pose(name));
