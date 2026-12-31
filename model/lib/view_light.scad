// The light parts of the live 3D view (view_light = true, only with view_unit): the finished cabinet as one sees it, open or closed, from any side,
// built from as few pieces as possible. Included by gridfinidrawer.scad. Nothing here is ever printed: export_part() never comes here.
//   left out    what lies between two parts: guide blocks, keys, sockets, the hooks' teeth and posts, feet inside the panel, ridges behind the labels
//   kept        every outside face, seam, window, groove, word; and where a joint shows on a panel's inner face, its seam
function vl_mir(P) = [for (p = P) [-p[0], p[1]]];
// ---- the slits round a pair of hooks, on the face it shows on: two outlines, (u, v) as in lib/xclip.scad and lib/xany.scad, for the hook on the +u side
vl_t = 0.6;             // they run on this far beyond the panel's end
vl_e = 0.12;            // a hook's first layers stand back
function vl_slit(r, x, x2, x3, L, S, sh, g, gl, gs, lip, ta, up, br, ro, el, n0, n1, nx, yb, yt) = let (e = vl_e, x1 = S + sh + g, vs = -lip - gl, y = -lip - (sh - 0.2) * ta) [
    [[n0, vl_t], [n0, -0.17], [n1, -r / 2], [nx, -r + 0.5], [nx, -r - el], [x2 + 2.2, -r - el], [x2 + 3, -r], [x, -r], [x, yb(x)], each el > 0 ? [[(x + x2 + ro) / 2, yb((x + x2 + ro) / 2)]] : [],
        [x2 + ro, yb(x2 + ro)], [x2 + 0.3 * ro, yb(x2) + 0.3 * ro], [x2, yb(x2) + ro], [x2, -up], [L + e, -up], [L + e, vl_t]],
    [[x, yt(x)], [x, yt(x) + gs], [x1, yt(x1) + gs], [x1, -lip], [S + g + 0.3, y], [S + g + 0.3, vl_t], [S - e, vl_t], [S - e, vs - sh * ta], [S + sh - e, vs], [S + sh - e, yt(S + sh) + gs + e],
        [L + 0.8, yt(L + 0.8) + gs + e], [L + e, yt(L) + gs + 0.9], [L + e, -up - br], [x3, -up - br], [x3, yt(x3) + 0.6], [x3 + 0.6, yt(x3 + 0.6)]]];
function vl_xf(c) = vl_slit(c[0], c[8], xf_x2(c), xf_x2(c) + xf_te, xf_L(c), xf_S(c), xf_shc(c), xf_x, xf_gl, xf_gs, xf_lip(c[0]), xf_tl, xf_up, xf_br, xf_ro, xf_el, xf_neck(c, -0.17), xf_neck(c, -c[0] / 2), xf_x2(c) - xf_gn,
    function (u) xf_yb(c, u), function (u) xf_yt(c, u));
function vl_xa(c) = vl_slit(c[0], c[8], xa_x2(c), xa_x2(c) + xa_t, xa_L(c), xa_S(c), xa_sh(c), xa_x, xa_gl, xa_gs, xa_lip, xa_ta, xa_up, xa_br, xa_ro, 0, c[15], c[16][1], xa_x2(c) - 0.25,
    function (u) xa_yb(c, u), function (u) xa_yt(c, u));
// ... and round a long arm (a lone tooth beside its slot's plain side)
function vl_xg(g) = let (L = -g[0], w = xg_w(g), a = xg_xl(g), b = xg_xr(g), n = -xg_nk[2] - 1.5) [[[0, L], [a, L], [a, vl_t], [0, vl_t]],
    [[b, L], [w, L], [w, n], [w + xg_nk[0], n], [w + xg_nk[0], n + xg_nk[1]], [w, n + xg_nk[1]], [w, vl_t], [b, vl_t]]];
// a pair (or, n = +1 / -1, one side) put in its place on the face: o, directions of u and v
function vl_put(G, o, U, V, n = 2) = [for (m = n == 2 ? [1, -1] : [n], P = G) [for (p = P) o + U * (m * p[0]) + V * p[1]]];
// many outlines, none touching another, as one polygon
module vl_poly(L) if (len(L) > 0) polygon([for (P = L) each P], [for (i = 0, a = 0; i < len(L); a = a + len(L[i]), i = i + 1) [for (k = [0 : len(L[i]) - 1]) a + k]]);
// a drawing on a wall (y, z), from x0 to x1; on an upright cross panel (x, z), from y0 to y1; on a level one (x, y), from z0 to z1
module vl_yz(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();
module vl_xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
module vl_xy(z0, z1) translate([0, 0, z0]) linear_extrude(z1 - z0) children();
module vl_words(name) if (!jm_ink) words(name);         // (second color: the page draws the words on the plain face)

// ---- the drawer's floor: one closed skin, no cuts but the slits and words
vl_q = 3;               // steps in a pocket's rounded corners
// one pocket's outline at height z: how far in from the cell's edges [left, right, front, back], corner radius
vl_qa = [for (g = [180 : 90 : 450]) [for (j = [0 : vl_q]) let (w = g + 90 * j / vl_q) [cos(w), sin(w), 0]]];
function vl_ring(a, r, z) = let (x0 = a[0] + r, x1 = gu - a[1] - r, y0 = a[2] + r, y1 = gu - a[3] - r, C = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]) [for (g = [0 : 3], p = vl_qa[g]) C[g] + r * p];
module vl_floor_body() {
    zt = floor_t; zb = df_z0; ze = zb + (floor_flush ? floor((min(xd_room, xd_band_h + 1.4) + fl_z0 - df_z0) / 0.2 + 0.01) * 0.2 : xd_band_h); zc = open_pockets ? (covered_drawers ? zb + floor_skin : zb) : zt - 4.65; thru = zc == zb; gx = grid_width; gy = grid_depth; z4 = max(zc, min(ze, zt - 4.65));
    c = vl_q + 1; n = 4 * c; m = 7; s = m * n; B = gx * gy * s; w = gx + 1; T = B + w * (gy + 1);       // m outlines of n points to a pocket; from B the grid's nodes below, from T those above
    // one pocket's points and faces, for all; only the two lowest outlines differ beside the floor's edges
    d = 2.85; D = [d, d, d, d]; E = [2.15, 2.15, 2.15, 2.15]; l = (m - 1) * n;
    P0 = concat(vl_ring([0, 0, 0, 0], 4, zt), vl_ring(E, 1.85, zt - 2.15), vl_ring(E, 1.85, zt - 3.95), vl_ring(D, 1.15, zt - 4.65), vl_ring(D, 1.15, z4));
    function low(x, y) = let (e = xd_band, q = [x % 2 == 1 ? e : d, x > 1 ? e : d, y % 2 == 1 ? e : d, y > 1 ? e : d]) concat(P0, vl_ring(q, 1.15, z4), vl_ring(q, 1.15, zc));
    side = function (i, n) (i == 0 ? 1 : 0) + (i == n - 1 ? 2 : 0);          // 1: at the lower edge, 2: at the upper one, 3: at both
    X = [for (i = [0 : gx - 1]) side(i, gx)]; Yy = [for (k = [0 : gy - 1]) side(k, gy)];
    K = [for (y = [0 : 3]) [for (x = [0 : 3]) len(search(x, X)) > 0 && len(search(y, Yy)) > 0 ? low(x, y) : 0]];
    P = [for (k = [0 : gy - 1], i = [0 : gx - 1]) let (o = [i * gu, k * gu, 0]) for (p = K[Yy[k]][X[i]]) p + o];
    N = [for (z = [zb, zt], k = [0 : gy], i = [0 : gx]) [i * gu, k * gu, z]];
    function ring(r, q) = [for (j = [0 : n - 1]) let (h = (j + 1) % n) [r * n + j, q * n + j, q * n + h, r * n + h]];
    F1 = [for (r = [0 : m - 2]) each ring(r, r + 1)]; F0 = concat(ring(0, 1), ring(1, 2), ring(2, 3), ring(3, m - 1));      // a pocket at the floor's edge; one in the middle
    // round a pocket's four corners: the little faces on the ribs' crossings, above and (open pockets) below: [node, outline's point, next one]
    Q = [for (g = [0 : 3], j = [0 : vl_q - 1]) [g, g * c + j]];
    F = [for (k = [0 : gy - 1], i = [0 : gx - 1]) let (a = (k * gx + i) * s, v4 = [a, a, a, a]) for (f = X[i] == 0 && Yy[k] == 0 ? F0 : F1) f + v4];
    G = [for (k = [0 : gy - 1], i = [0 : gx - 1]) let (a = (k * gx + i) * s, b = B + k * w + i, nd = [b, b + 1, b + 1 + w, b + w], e = a + l) each [
        for (q = Q) [nd[q[0]] + T - B, a + q[1], a + q[1] + 1],
        if (thru) each [for (q = Q) [nd[q[0]], e + q[1] + 1, e + q[1]], for (g = [0 : 3]) let (h = (g + 1) % 4) [nd[g], nd[h], e + h * c, e + g * c + vl_q]],
        if (!thru) each [[for (j = [0 : n - 1]) e + n - 1 - j], nd]]];
    // the four outer faces: along the top edge the nodes and the pockets' straight edges
    function up(i, k, g) = (k * gx + i) * s + g;
    O = [concat([for (i = [gx : -1 : 0]) B + i], [for (i = [0 : gx - 1]) each [T + i, up(i, 0, vl_q), up(i, 0, c)]], [T + gx]),
         concat([for (i = [0 : gx]) B + gy * w + i], [for (i = [gx - 1 : -1 : 0]) each [T + gy * w + i + 1, up(i, gy - 1, 2 * c + vl_q), up(i, gy - 1, 3 * c)]], [T + gy * w]),
         concat([for (k = [0 : gy]) B + k * w], [for (k = [gy - 1 : -1 : 0]) each [T + (k + 1) * w, up(0, k, 3 * c + vl_q), up(0, k, 0)]], [T]),
         concat([for (k = [gy : -1 : 0]) B + k * w + gx], [for (k = [0 : gy - 1]) each [T + k * w + gx, up(gx - 1, k, c + vl_q), up(gx - 1, k, 2 * c)]], [T + gy * w + gx])];
    polyhedron(concat(P, N), concat(F, G, O));
}
module vl_floor() difference() {
    if (bt_grid()) vl_floor_body(); else bt_body();
    if (!sd) vl_xy(fl_z0 - 1, fl_z0 + xd_h + xd_air) let (G = vl_xf(xd_c)) vl_poly(concat([for (y = xj_dy, s = [0, 1]) each vl_put(G, [s * gw, y], [0, 1], [2 * s - 1, 0])], [for (x = xj_dx, s = [0, 1]) each vl_put(G, [x, s * gd], [1, 0], [0, 2 * s - 1])]));
    vl_words("drawer_floor");
}
// in the walls' lower rim: the release holes beside the floor's hooks, and the hooks' room as far as it shows through the slits. P their pairs' middles, U along the edge, V into the wall
module vl_rim(P, U, V, z0) { h = xf_S(xd_c) + 1.4;
    vl_xy(z0 - 1, fl_z0 + 1.5) vl_poly([for (p = P, m = [-1, 1]) [for (a = [0 : 24 : 336]) p + U * (m * (xf_S(xd_c) + xd_rk[0]) + xd_rk[2] * cos(a)) + V * (xd_rk[1] + xd_rk[2] * sin(a))]]);
    vl_xy(fl_z0 - 0.25, fl_z0 + xd_h) vl_poly([for (p = P, s = [[-h, 2.4 - h], [h - 2.4, h]]) [p + U * s[0] - V, p + U * s[1] - V, p + U * s[1] + V * 3, p + U * s[0] + V * 3]]);
}
// ---- drawer side (left): one profile from the face to the rear end
module vl_drawer_side_body() let (a = groove_mouth() / 2, b = groove_width() / 2, z = slide_z(), z0 = side_z0, z1 = side_z0 + drawer_height(), l = groove_lip, u = groove_lip + groove_undercut) {
    difference() {
        union() {
            vl_xz(0, drawer_len) polygon([[0, z0], [0, z1], [-dt, z1], [-dt, z + a], [l - dt, z + a], [u - dt, z + b], [groove_depth - dt, z + b], [groove_depth - dt, z - b], [u - dt, z - b], [l - dt, z - a], [-dt, z - a], [-dt, z0]]);
            intersection() { sk_groove_end(); translate([-dt, 0, z - b - 0.3]) cube([dt, 9, 2 * b + 0.6]); }        // the groove's closed front end
        }
        if (sk) sk_drawer_mouth();
        vl_xy(-50, 350) polygon([[-0.4, -1], [-0.4, 0], [-dt, xd_tilt], [-dt - 3, xd_tilt], [-dt - 3, -1]]);
        vl_yz(-xh_t + 1, 1) vl_poly(concat([for (q = xd_face_z()) each vl_put(vl_xf(q[1]), [0, q[0]], [0, 1], [-1, 0], q[1][7])],
            [for (b = xk_b()) let (c = xk_c[b[1] - 1]) each vl_put(vl_xf(c), [gd - xd_e, b[0] + xk_wb() + xk_q(b[1])], [0, 1], [1, 0], c[7])]));
        xk_pockets(); xk_arms() translate([0, 0, -0.05]) xg_socket(xg_k, 0.3, 30);
        vl_rim([for (y = xj_dy) [0, y]], [0, 1], [-1, 0], side_z0);
    }
}
module vl_drawer_side_bump() place([-dt + groove_depth, 0, slide_z()], Y, Z, neg(X)) ts_drawer_bump();
module vl_drawer_side(right) {
    difference() {
        if (right) translate([gw, 0, 0]) mirror(X) vl_drawer_side_body(); else vl_drawer_side_body();
        vl_words(right ? "drawer_side_right" : "drawer_side_left");
    }
    vl_by(1) if (right) translate([gw, 0, 0]) mirror(X) vl_drawer_side_bump(); else vl_drawer_side_bump();
    vl_by(2) drawer_lock_side_add(right);
}
// ---- drawer back
module vl_drawer_back() let (A = [for (b = xk_b()) b[0] + xk_a(b[1])], T = xg_k[3], r = xg_ue(xg_k) - xg_fit, l = xg_ls(xg_k), vt = xg_k[4] - 0.3, ub = r + xg_fit + xg_k[2]) {
    difference() {
        union() { vl_xz(gd, gd + bt) difference() { translate([0, side_z0]) square([gw, drawer_height()]); if (db_open()) db_windows($fn = 16); } xd_lr() xk_blocks(); }
        vl_xz(gd - 1, gd + xg_k[5] + 0.5) let (G = vl_xg(xg_k)) vl_poly([for (z = A, s = [0, 1]) each vl_put(G, [s * gw, z], [0, -1], [2 * s - 1, 0], 1)]);
        vl_rim([for (x = xj_dx) [x, gd]], [1, 0], [0, 1], side_z0);
        vl_words("drawer_back");
    }
    // the arms' teeth, seen from behind in the sides' ends
    vl_by(1) vl_xz(gd, gd + xg_k[5]) vl_poly([for (z = A, s = [0, 1]) each vl_put([[[l, -0.5], [r, -0.5], [r, T], [ub, T], [ub, T + 0.87], [r + 0.35, vt], [l, vt]]], [s * gw, z], [0, -1], [2 * s - 1, 0], 1)]);
}
// ---- drawer face
module vl_drawer_face() {
    difference() {
        face_blank();
        vl_rim([for (x = xj_dx) [x, 0]], [1, 0], [0, -1], face_z0);
        face_frame() { handle_cut(hs()); label_slot_cut(); }
        vl_words("drawer_face");
    }
}
// the original pull as one skin: its outline (from the face round the front) once for every inset, from the lower web over the bead to the upper web
module vl_pull() let (w = ho_w() / 2, R = ho_reach(), web = ho_h / 2 - ho_r, f = max(3, w - ho_slope * R), t = (w - f) / R, k = norm([1, t]), h = atan(t), y0 = -0.5, q = 4,
        A = concat([for (a = [0 : 30 : 90]) [ho_r - ho_r * cos(a), ho_r * sin(a)]], [for (a = [20 : 20 : 60]) [3.54 + ho_r * sin(a), ho_r * cos(a)]], [for (a = [40 : -20 : 0]) [7 - ho_r * sin(a), ho_r - ho_r * cos(a)]]),
        B = concat([for (i = [len(A) - 1 : -1 : 0]) [A[i][0], -web - A[i][1]]], [for (p = A) [p[0], web + p[1]]]), n = 2 * q + 4, m = len(B),
        P = [for (b = B) let (s = b[0], r = max(0.05, 1.3 - s), cy = R - s - r, cx = max(0.1, w - cy * t - (s + r) * k), x = w - y0 * t - s * k,
                H = concat([[x, y0]], [for (j = [0 : q]) let (a = h + (90 - h) * j / q) [cx + r * cos(a), cy + r * sin(a)]])) each concat([for (p = H) [p[0], b[1], p[1]]], [for (j = [len(H) - 1 : -1 : 0]) [-H[j][0], b[1], H[j][1]]])])
    translate([0, ho_yc(), 0]) {
        polyhedron(P, concat([[for (j = [0 : n - 1]) j], [for (j = [n - 1 : -1 : 0]) (m - 1) * n + j]], [for (i = [0 : m - 2], j = [0 : n - 2], g = [0, 1]) let (u = i * n + j) g == 0 ? [u, u + n, u + n + 1] : [u, u + n + 1, u + 1]],
            [concat([for (i = [0 : m - 1]) i * n + n - 1], [for (i = [m - 1 : -1 : 0]) i * n])]));
        // the round where the web grows out of the face
        let (W = w - 3.7) translate([-W, 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * W) let (F = [for (a = [0 : 18 : 90]) [web + ho_r * (1 - cos(a)), ho_r * (1 - sin(a))]])
            polygon(concat([[-web - ho_r, y0], [web + ho_r, y0]], [for (i = [len(F) - 1 : -1 : 0]) F[i]], [for (p = F) [-p[0], p[1]]]));
    }
// ---- slider: every cut runs straight through some depth, so at each depth all of it is one drawing. Those drawings (vl_open) are stacked.
// The slopes for the thumb are steps of 0.2 in the print; here vl_sl of them make one
vl_sl = view_steps;
vl_sn = round((slider_thickness - ts_web) / 0.2); vl_sm = round((ts_depth + ts_roof - ts_web) / 0.2);
// the room a lever sweeps (ts_lever_room_2d, ts_head_room_2d): the leaf's from its lower edge at rest to its upper edge pressed, the head's from three positions
function vl_leaf(b) = let (l = ts_L(b) - ts_a(ts_L(b)), n = 6, n0 = ts_n0(b), n1 = n0 + ts_h(b), a = function (f, q) [for (j = [0 : n]) ts_put(ts_at(b, l * j / n + (j == n ? 1 : 0), f), q)], A = a(0, n0), B = a(1, n1)) concat(A, [for (j = [n : -1 : 0]) B[j]]);
// Behind the leaf a lever is stiff, so ts_map() is linear there: worked out once for a position f, then cheap for every point
function vl_hd(b, f) = let (l = ts_m(b)[5], A = ts_at(b, l, f), B = ts_at(b, l + 1, f)) [A[4], A[2], A[3], A[1], l, B[1] - A[1]];
function vl_hm(H, u, n) = let (d = n - H[0]) [u + d * H[1], H[3] + (u - H[4]) * H[5] + d * H[2]];
function vl_head(b, H, ramp = false) = let (L = ts_L(b), l = H[4], hh = ts_hh(b), nc = ts_nc(b), k = ramp ? 8 : 4, s = tan(atan(ts_slope(b, 999, 0))), a = ts_n0(b) + ts_h(b) / 2, p = ts_p(b) / 2, d = ramp ? sk_lead(b) : 0)
    concat([for (i = [0 : 4]) let (n = hh * i / 4) vl_hm(H, L - pow(n - p, 2) / (2 * ts_crown) - (n - a) * s, n)], [for (i = [k : -1 : 0]) let (n = hh * i / k) vl_hm(H, l + max(min(1, pow(n - nc, 2) / (2 * ts_round)), ramp ? (d - n) * ts_ramp : 0) - (n - a) * s, n)]);
function vl_arm(b, ramp) = let (l = ts_m(b)[5], n = 8, n0 = ts_n0(b), n1 = n0 + ts_h(b), A = [for (i = [0 : n]) ts_at(b, -1.5 + (l + 4) * i / n, 0)]) [concat([for (a = A) ts_put(a, n0)], [for (i = [n : -1 : 0]) ts_put(A[i], n1)]), vl_head(b, vl_hd(b, 0), ramp)];
function vl_heads(b) = concat([for (i = [0 : 2]) vl_head(b, vl_hd(b, i / 2))], [vl_arm(b, false)]);      // [3]: the whole lever at rest
module vl_head_room(b, P) {
    difference() { offset(ts_cl) for (i = [0, 1]) hull() for (j = [i, i + 1]) offset(0.6) offset(-0.6) polygon(P[j]);
        let (l = ts_L(b) - ts_a(ts_L(b)), y = -ts_p(b) - 1) difference() { translate([l - 6, y]) square([5.9, ts_map(b, l, ts_n0(b), 0)[1] - 0.3 - y]); offset(ts_abut) ts_arm_2d(b, 0, false, P[3]); } }
    translate([ts_L(b) - 5, ts_hh(b) - 4 + ts_cl]) rounded_square([5 + ts_far, 4], 1);
    translate([ts_L(b) - 0.5, -ts_p(b)]) square([0.5 + ts_far, ts_p(b) + ts_hh(b) - 1.5]);
}
module vl_room(b, P) { vl_head_room(b, P); offset(-0.5) offset(0.5) offset(ts_cl) polygon(vl_leaf(b)); }
module vl_drawer_band() let (z0 = ts_zd0(), z1 = ts_zd1()) polygon([[-1, z0 - 0.8], [0, z0 - 0.8], [2, z0], [gd - sk_tail, z0], [gd - sk_tail, z1], [-1, z1]]);
module vl_wall_band() let (z0 = ts_zw1(), z1 = ts_zw0(), r = sk_r2_z() - ts_side - 0.01) { polygon([[sk_len, z0], [gd - 2, z0], [gd, z0 - 0.8], [gd + 1, z0 - 0.8], [gd + 1, z1], [sk_len, z1]]); if (sk_two) translate([sk_len, r]) square([gd, sk_r2() + 2 * ts_side]); }
// a quarter circle's points, round corner c, from angle a on
function vl_arc(c, r, a, d = 90, n = 3) = [for (i = [0 : n]) c + r * [cos(a + d * i / n), sin(a + d * i / n)]];
// the build's sizes for vl_open, worked out once: heights of the two bands, front head's stop face, strap's end, arm's root ...
function vl_e() = [ts_zd0(), ts_zd1(), ts_zw1(), ts_zw0(), ts_ftip(), ts_strap(), ts_arm(), ts_rail_drop(), slider_height() / 2, ts_low4(), ts_rib() - sk_w() > 1.4];
// the hollow q above the skin (ts_hollow_2d)
function vl_hollow(q, E) = let (m = ts_depth + ts_roof - ts_web, D = slider_thickness - ts_web, H = E[8], z = E[3] + (H - E[3]) * q / 2, zt = H - z < 2.1 ? H + 9 : z, y1 = E[4] + (ts_short ? -3 + 9 * q / D : -5 + 12 * q / D), r = 1.5)
    q < m - 0.01 ? let (y0 = E[5] + max(E[6] + (ts_short ? 1 : 3) - E[5], ts_ramp_min) * (1 - q / m), z0 = E[1] - 0.4) min(y1 - y0, zt - z0) < 2 * r ? [] :
        concat(vl_arc([y0 + r, z0 + r], r, 180), vl_arc([y1 - r, z0 + r], r, 270), vl_arc([y1 - r, zt - r], r, 0), vl_arc([y0 + r, zt - r], r, 90))
    : let (z0 = E[0] - min(E[7], 0.4 + 1.1 * (q - m)), h = H + 1 - (q - m) * 0.4) concat([[-9, z0], [y1, z0]], vl_arc([y1 + r, h - r], r, 180, -90), [[E[4] + 31, h], [E[4] + 31, H + 20], [-9, H + 20]]);
// (as ts_finger_path) what is open c steps of 0.2 above the inner skin; HR: the front head's room
module vl_open(c, E) {
    n = vl_sn; m = vl_sm; H = E[8]; s = E[5]; z0 = E[0]; z1 = E[1]; w0 = E[3]; tip = E[4]; am = E[6]; deep = ts_web + c * 0.2; b = min(c, m - 1); k = round(ts_roof / 0.2) - 2; vr = min(E[7], (ts_web + (b + 1) * 0.2 - 3.8) * 1.1);
    function st(first, n) = max(0, min(n, c - first + 1));
    st1 = st(m - k, k); e2 = st(n - 2, 2) * 0.2;
    difference() {
        union() { polygon(vl_hollow(c * 0.2, E)); if (deep > ts_depth - 0.01) translate([s, z0]) square([tip - s, z1 - z0]); }
        if (E[9]) let (v = min(0.6, (c - round((ts_depth - ts_web) / 0.2) + 1) * 0.2, (n - c) * 0.2)) if (v > 0.01) polygon([[s - 4, z0 - 1], [s - 4, z0], [s - 1, z0 + v], [am - 2, z0 + v], [am + 0.4, z0], [am + 0.4, z0 - 1]]);
    }
    if (vr > 0.05) polygon([[s, z0 + 0.1], [s, z0], [s + 3, z0 - vr], [am + 2, z0 - vr], [am + 2, z0 + 0.1]]);
    if (st1 > 0) translate([s - st1, z0]) square([st1 + 1, z1 - z0 + 0.01]);
    intersection() {
        polygon(vl_hollow(b * 0.2 + 0.4, E));
        for (z = concat([[w0 - 0.1, 0.5]], E[10] ? [[z1 - 0.1, 0.5], [E[2] - 0.4, 0.5]] : [])) translate([-1, z[0]]) square([tip + 1, z[1]]);
    }
    intersection() {
        offset(-0.26) offset(0.26) { polygon(vl_hollow(b * 0.2, E)); translate([s, z0]) square([tip - s, z1 - z0]); translate([sk_len, E[2]]) square([gd, w0 - E[2]]); children(); }
        translate([s, z1 - 0.3]) square([tip + 2.5 - s, H]);
    }
    if (st(m - 4, 4) > 0) translate([-1, z0 - 0.3]) square([1 + st(m - 4, 4) * 0.2, H + 20]);
    if (st(n - 7, 7) > 0) translate([-1, -H - 1]) square([1 + st(n - 7, 7) * 0.2, H + 1 + z0]);
    if (st(n - 3, 3) > 0) translate([tip, w0 - 0.5]) square([18, 0.5 + st(n - 3, 3) * 0.2]);
    if (e2 > 0) for (u = [-1, 1]) translate([-1, u * H - (u > 0 ? e2 : 1)]) square([tip + 20, 1 + (u > 0 ? 0 : e2)]);
}
module vl_slider_cut() let ($ts = ts_both(), E = vl_e(), P = vl_heads(false), Q = vl_heads(true), d = slider_thickness, n = vl_sn, nd = round((ts_depth - ts_web) / 0.2)) {
    translate([0, 0, -1]) linear_extrude(1 + ts_web) vl_drawer_band();
    translate([0, 0, -1]) linear_extrude(1 + ts_foot_h) offset(ts_foot) { ts_front() vl_room(false, P); ts_back() vl_room(true, Q); }
    translate([0, 0, -1]) linear_extrude(d + 2) { ts_front() { vl_room(false, P); ts_shoulder_slot_2d(false); } ts_back() { vl_room(true, Q); ts_shoulder_slot_2d(true); } }
    for (i = [0 : vl_sl : n - 1]) let (e = i + vl_sl > n - 1) translate([0, 0, ts_web + i * 0.2 - 0.01]) linear_extrude(vl_sl * 0.2 + 0.01 + (e ? 1 : 0)) { vl_open(i + (vl_sl - 1) / 2, E) ts_front() vl_head_room(false, P); vl_wall_band(); if (i < nd) vl_drawer_band(); }
}
// the levers, as ts_levers(). what: 0 = all, 1 = without what has the second color, 2 = that alone
module vl_levers(what) {
    $ts = ts_both(); A = vl_arm(false, sk); dd = slider_thickness - 0.4; df = slider_thickness - ts_pad_top; n = round((df - ts_flank_d) / 0.2); L = ts_L(false); l = L - ts_a(L); u0 = l + 2; u1 = L - 1.5; ns = floor((u1 - u0) / ts_rib_p); H = vl_hd(false, 0); W = [for (k = [0 : ns]) vl_hm(H, (u0 + u1) / 2 + (k - ns / 2) * ts_rib_p, -(1.8 - ts_rib_d))]; e0 = ts_map(false, l - 1, -9, 0);
    module arm(i) let (c = ts_flank() * (i + 1) * 0.2 + [0, 0.15, 0.45][max(0, round(i - n + 3))]) difference() {
        ts_front() ts_arm_2d(false, 0, sk, A);
        ts_front() polygon(concat([e0, vl_hm(H, l + 0.2, 0), vl_hm(H, l + 2.7, c)], [vl_hm(H, L - 1.6, c), vl_hm(H, L - 0.8, c + 0.3), vl_hm(H, L + 4, c + 3.5), vl_hm(H, L + 4, -9)]));
        if (i >= 4) translate([0, -c]) ts_front() for (w = W) translate(w) circle(1.8, $fn = 16);
    }
    module tint() ts_front() translate([l + 1.5, -20]) square(60);           // (lv_lever_2d: the lever from 1.5 behind its bend on)
    module part() if (what == 0) children(); else if (what == 1) difference() { children(); tint(); } else intersection() { children(); tint(); }
    module slots() ts_front() ts_arm_slots(false, 0);
    ap = vl ? view_apart : 0;      // (pieces that stand apart: view_apart. This frame's z is the cabinet's x)
    if (what < 2) { translate([0, 0, ap]) linear_extrude(ts_flank_d) difference() { ts_front() ts_arm_2d(false, 0, sk, A); slots(); }
        translate([0, 0, 2 * ap]) linear_extrude(dd) ts_back() difference() { ts_arm_2d(true, 0, sk, vl_arm(true, sk)); ts_arm_slots(true, 0); } }
    for (q = [for (i = [0 : 2 : n - 3]) [i, i + 2 > n - 2 ? 1 : 2], [n - 2, 1], [n - 1, 1]]) let (z = ts_flank_d + q[0] * 0.2, t = q[1] * 0.2) translate([0, 0, z - 0.01 + ap * (3 + q[0])]) linear_extrude(t + 0.01) part() difference() { arm(q[0] + (q[1] - 1) / 2); if (z < ts_depth + 0.4 - 0.01) slots(); }
}
module vl_slider(right) { t = slider_thickness / 2;
    difference() {
        if (right) mirror(X) vl_slider_body(); else vl_slider_body();
        vl_words(right ? "slider_right" : "slider_left");
    }
    if (right) mirror(X) vl_slider_add(); else vl_slider_add();
    module vl_slider_add() {
        place([t, 0, 0], Y, Z, neg(X)) vl_levers(lv_ink ? 1 : 0, $fn = 12);
        if (sk_head) vl_by(1) sk_head_add();
    }
    module vl_slider_body() {
        difference() {
            intersection() { place([0, 0, 0], X, Z, Y) linear_extrude(gd) slider_2d(); place([-t - 2, 0, 0], Y, Z, X) linear_extrude(slider_thickness + 4) sk_side_2d(slider_height() / 2); }
            place([t, 0, 0], Y, Z, neg(X)) vl_slider_cut($fn = 12);
            sk_front_cut();
        }
    }
}
// lever, arrow and padlock in the second color (lib/lever_mark.scad); the last two float just over the face
module vl_lever_mark(right) place([slider_thickness / 2, 0, 0], Y, Z, neg(X)) let ($ts = ts_both()) {
    vl_levers(2, $fn = 12);
    translate([0, 0, slider_thickness + 0.01]) linear_extrude(0.02) { translate([lv_y0() + lv_aw * lv_h() / 2, lv_zm()]) lv_arrow_2d(lv_h()); translate([lv_y0() + (lv_aw + lv_gap()) * lv_h(), lv_zm()]) lv_padlock_2d(lv_h(), right); }
}
// a skin over outlines [points, height], one above the other, all with as many points, counterclockwise
module vl_loft(R) let (n = len(R[0][0]), m = len(R)) polyhedron([for (q = R, p = q[0]) [p[0], p[1], q[1]]], concat([[for (j = [0 : n - 1]) (m - 1) * n + n - 1 - j]], [[for (j = [0 : n - 1]) j]],
    [for (r = [0 : m - 2], j = [0 : n - 1], h = [0, 1]) let (u = r * n + j, v = r * n + (j + 1) % n) h == 0 ? [u, v + n, v] : [u, u + n, v + n]]));
// ---- a side-by-side key's pocket (sbs_pocket) as one skin: its outline, d wider at the rim, four times one over the other. side: 0 left, 1 right, undef both
function vl_sbs_2d(d) = let (l = sbs_key_len / 2 + sbs_fit + d, k = (sbs_key_end - sbs_key_neck) / sbs_key_len, a = atan(k), n = sbs_key_neck / 2 + (sbs_fit + d) / cos(a), m = sbs_mouth, x = m / ((m + 0.27) / (m + 0.3) + k), r = 0.5,
        H = concat(vl_arc([l - r, n + k * l - r * (1 + k)], r, 0, 90 + a, 2), [[x, n + k * x], [0, n + m], [-3, n + m]])) concat(H, [for (i = [len(H) - 1 : -1 : 0]) [H[i][0], -H[i][1]]]);
module vl_sbs_pocket(ribs) difference() {
    let (A = vl_sbs_2d(0), B = vl_sbs_2d(0.6)) vl_loft([[A, -sbs_depth], [A, -sbs_rim], [B, -sbs_rim + 0.6], [B, 1]]);
    if (ribs) let (l = sbs_key_len / 2, r = 0.6, h = sbs_depth - 0.8) for (s = [-1, 1]) translate([l - sbs_press + r, s * (sbs_key_end / 2 - 1.8), -sbs_depth - 0.01]) { cylinder(r = r, h = h - r + 0.01, $fn = 8); translate([0, 0, h - r]) cylinder(r1 = r, r2 = 0, h = r, $fn = 8); }
}
module vl_sbs(top, side) if (sbs_enable && (top ? sbs_top_keys : sbs_bottom_keys)) for (i = is_undef(side) ? [0, 1] : [side], y = sbs_key_y()) let (e = sbs_edges()[i])
    translate([e[0], y, top ? cab_z1 + panel_t : cab_z0 - panel_t]) scale([e[1], 1, top ? 1 : -1]) vl_sbs_pocket(!top);
// ---- cabinet wall (left)
module vl_wall_body() let (x = cab_x0 + wt) {
    difference() {
        xw_blank();
        // (solid joints: the bar's groove; the feet are out of sight)
        if (sd) xw_edges() if ($e > 0) sb_groove(); else vl_yz(x - xw_sk, x + 1) let (G = vl_xa(xc_w)) vl_poly(concat([for (q = xj_wt) each vl_put(G, [q[1], cab_z1], [1, 0], [0, 1])], [for (q = xj_wb) each vl_put(G, [q[1], cab_z0], [1, 0], [0, -1])], [for (q = xj_wk) each vl_put(G, [back_y0 - fit, q[1]], [0, 1], [1, 0])]));
        for (z = [cab_z0 - 40 + 0.01, cab_z1 - 0.01]) translate([-500, -5, z]) cube([1000, 5 + xw_fg, 40]);
        if (safe_edges) translate([cab_x0, 0, cab_z0 - panel_t - 1]) linear_extrude(cabinet_height + 2) polygon([[-1, -1], [1, -1], [-1, 1]]);
        place([x, -1, 0], neg(X), Z, Y) linear_extrude(gd + 1 + fit) for (k = [0 : num_drawers - 1]) in_drawer(k) translate([0, drawer_z(k) + slide_z()]) groove_2d();
        if (sk) for (k = [0 : num_drawers - 1]) in_drawer(k) translate([x, 0, drawer_z(k) + slide_z()]) sk_wall_mouth();
        if (op_any) for (k = [0 : num_drawers - 1]) in_drawer(k) op_wall_cut();
    }
}
module vl_wall_rails() for (k = [0 : num_drawers - 1]) in_drawer(k) xw_rail() place([cab_x0 + wt - groove_depth, 0, drawer_z(k) + slide_z()], Y, Z, X) ts_wall_bump();
module vl_wall(right) { vl_by(1) if (right) translate([cab_x0 + cab_x1, 0, 0]) mirror(X) vl_wall_rails(); else vl_wall_rails(); difference() {
    if (right) translate([cab_x0 + cab_x1, 0, 0]) mirror(X) vl_wall_body(); else vl_wall_body();
    for (t = [true, false]) vl_sbs(t, right ? 1 : 0);
    drawer_lock_wall_cut(right);
    vl_words(right ? "cabinet_side_right" : "cabinet_side_left");
} }
// ---- top, bottom, back: the seams as in lib/joints_cabinet.scad (xp_wall_cut, xq_cut)
module vl_seam(e, y0, y1) xp_walls(e) for (r = kc_rest(y0, y1, kc_tabs(e))) xe_along(r[0], r[1]) { xe_line_b(panel_t, wt, xw_sk, xe_g); translate([xw_sk - xw_end, -6]) square([1, 6 + xw_sk - (wt - panel_t) - xw_end + xe_g]); }
module vl_seam_back(top, back) if (!kc_on) xe_along(cab_x0 - 1, cab_x1 + 1) xe_line_b(panel_t, panel_t, 0, xe_g); else {
    for (r = kc_rest(cab_x0 - 1, cab_x1 + 1, kc_two(kc_fl(top, !back)))) if (r[1] > r[0]) xe_along(r[0], r[1]) xe_line_b(panel_t, panel_t, 0, xe_g);
    for (r = kc_two(kc_fw(top, back))) xe_along(r[0], r[1]) translate([-xe_g, -1]) square(40); }
// the slits on the inside of top or bottom, and of the back
function vl_level(top) = let (x0 = cab_x0 + wt, x1 = cab_x1 - wt, G = vl_xa(xc_p0), B = vl_xa(xc_b)) concat([for (q = top ? xj_wt : xj_wb) each concat(vl_put(G, [x0, q[0]], [0, 1], [-1, 0]), vl_put(G, [x1, q[0]], [0, 1], [1, 0]))],
    [for (x = (top ? xj_kt : xj_kb)[1]) each vl_put(B, [x, back_y0], [1, 0], [0, 1])]);
function vl_upright() = let (x0 = cab_x0 + wt, x1 = cab_x1 - wt, G = vl_xa(xc_p0), B = vl_xa(xc_b)) concat([for (q = xj_wk) each concat(vl_put(G, [x0, q[0]], [0, 1], [-1, 0]), vl_put(G, [x1, q[0]], [0, 1], [1, 0]))],
    [for (t = [true, false], x = (t ? xj_kt : xj_kb)[0]) each vl_put(B, [x, t ? cab_z1 : cab_z0], [1, 0], [0, t ? 1 : -1])]);
module vl_top() {
    difference() {
        union() { panel_blank(cab_z1, cab_z1 + panel_t, ["chamfer", panel_edge_chamfer], ["round", pe_r]); panel_on_wall(cab_z1, xw_y0 > 0 ? [[0, xw_y0 + 0.5]] : []); }
        vl_seam(1, xw_y0, back_y0 + panel_t + 1); xp_rear(true) vl_seam_back(true, false);
        if (!sd) vl_xy(cab_z1 - 1, cab_z1 + 4.4) vl_poly(vl_level(true));
        vl_words("cabinet_top");
        vl_top_cut();
        vl_sbs(true);
        vl_dimples();
        drawer_lock_top_cut();
    }
    if (sd) sd_wall_behind(true);
    vl_top_add();
    vl_by(-1) drawer_lock_top_add();
}
module vl_bottom_windows() { w = cab_x1 - cab_x0 - 2 * wt; f1 = ch_open_rect[2] - 8; b0 = ch_open_rect[3] + 8; b1 = cab_y1; sx = ch_open_rect[0] - 8 - (cab_x0 + wt);
    if (!ch_slot) x_windows(w, cab_y1); else {          // (as in cabinet_bottom)
        if (f1 - 10 >= 40) diag_windows(w, f1 + 10);
        if (b1 - 10 - b0 >= 40) translate([0, b0 - 10]) diag_windows(w, b1 - b0 + 10, flip = true);
        if (sx - 10 >= 25) for (m = [0, 1]) translate([m * w, 0]) mirror([m, 0]) translate([0, ch_open_rect[2] - 10]) diag_windows(sx + 10, ch_open_rect[3] - ch_open_rect[2] + 20, flip = true);
    } }
module vl_bottom() { vl_bottom_body(); if (sd) sd_wall_behind(false); }
module vl_bottom_body() difference() {
    union() { panel_blank(cab_z0 - panel_t, cab_z0, ["round", pe_r], ["chamfer", panel_edge_chamfer]); panel_on_wall(cab_z0 - panel_edge_chamfer - 0.01, kc_tabs(-1)); if (ft_solid()) vl_feet_solid(); }
    vl_seam(-1, xw_yb, back_y0 + panel_t + 1); xp_rear(false) vl_seam_back(false, false);
    if (!sd) vl_xy(cab_z0 - 4.4, cab_z0 + 1) vl_poly(vl_level(false));
    if (lighten_panels) translate([cab_x0 + wt, 0, cab_z0 - panel_t - 1]) linear_extrude(panel_t + 2) vl_bottom_windows($fn = 24);
    vl_words("cabinet_bottom");
    bottom_panel_cut();
    vl_sbs(false);
    drawer_lock_bottom_cut();
}
// feet: only what stands out under the panel; the panel needs no holes for them, they cover those. e: grown by; f: a foot's place, or a pad's rectangle (ft_rr)
function vl_foot(f, e) = ft_big() ? [for (i = [0 : 3], j = [0 : 4]) let (r = max(f[4][i], 0.21) + e, x = i == 0 || i == 3 ? f[0] - e + r : f[1] + e - r, y = i < 2 ? f[2] - e + r : f[3] + e - r, w = 180 + 90 * i + 22.5 * j) [x + r * cos(w), y + r * sin(w)]]
    : ft_shape() == "square" ? let (a = foot_d / 2 - 2, r = 2 + e) [for (i = [0 : 3], j = [0 : 4]) let (w = 45 + 90 * i, v = 90 * i + 22.5 * j) [f[0] + a * sign(cos(w)) + r * cos(v), f[1] + a * sign(sin(w)) + r * sin(v)]]
    : [for (j = [0 : 31]) [f[0] + (foot_d / 2 + e) * cos(11.25 * j), f[1] + (foot_d / 2 + e) * sin(11.25 * j)]];
function vl_feet_at() = ft_big() ? [for (p = ft_pads(), c = p[0]) c] : ft_feet();
module vl_feet() if (!ft_solid()) let (z = cab_z0 - panel_t) color("#2c2c2c") for (f = vl_feet_at()) vl_loft([[vl_foot(f, -0.6), z - foot_protrude], [vl_foot(f, 0), z - foot_protrude + 0.6], [vl_foot(f, 0), z]]);
module vl_feet_solid() let (z = cab_z0 - panel_t) for (f = vl_feet_at()) let (q = fs_prof()) vl_loft([for (i = [len(q) - 1 : -1 : 0]) [vl_foot(f, q[i][1]), z - q[i][0]]]);
module vl_dimples() if (foot_dimples) let (z = cab_z1 + panel_t, s = foot_snap) for (f = vl_feet_at()) vl_loft([for (q = [[-foot_protrude - 0.3, 0.3], [-1.1 - s, 0.3], [-0.8, -s], [1, 1.8 - s]]) [vl_foot(f, q[1]), z + q[0]]]);
// where a dimple reaches over the back's fingers (kc_feet): each hole as one piece, the slope behind it as a hull
module vl_kc_feet() let (h = foot_protrude + 0.3, L = [for (f = vl_feet_at()) if ((ft_big() ? f[3] : f[1] + foot_d / 2) > back_y0 - 4) f]) if (foot_dimples && len(L) > 0) intersection() {
    xb_edge(true) for (k = kc_two(kc_fl(true, false))) translate([k[0] - 0.1, 0.5, -1]) cube([k[1] - k[0] + 0.2, 20, 20]);
    for (f = L) hull() for (d = [0, 2.4]) translate([0, d, cab_z1 + panel_t - h + d]) linear_extrude(h + 1) polygon(vl_foot(f, 0.3));
}
module vl_back() difference() {
    xb_blank();
    vl_seam(0, cab_z0 - panel_t - 1, cab_z1 + panel_t + 1); for (t = [true, false]) xb_edge(t) vl_seam_back(t, true);
    if (kc_on) vl_kc_feet();
    if (sd) sd_wall_room(); else vl_xz(back_y0 - 1, back_y0 + 4.4) vl_poly(vl_upright());
    if (lighten_panels) place([cab_x0 + wt, back_y0 - 1, cab_z0], X, Z, Y) linear_extrude(panel_t + 2) bc_windows(cab_x1 - cab_x0 - 2 * wt, cab_z1 - cab_z0, $fn = 24) x_windows(cab_x1 - cab_x0 - 2 * wt, cab_z1 - cab_z0, $fn = 24);
    vl_words("cabinet_back");
    bc_cut();
}
// ---- the words in the second color: they float just over the face, so the face needs no cut for them and stays in one piece
module vl_ink(name) { $wl_hover = true;
    if (ol_wall(name)) ol_wall_words(name == "cabinet_side_right");
    if (ol_own(name)) ol_words(name); else if (th_own(name)) th_words(name); else model_words(name, is_undef($drawer_index) ? 0 : $drawer_index, "second", 0.4); }
module vl_lever_ink(name) if (ol_()) { if (name == "slider_left" || name == "slider_right") oz_lever_mark(name == "slider_right"); } else { if (name == "slider_left") vl_lever_mark(false); if (name == "slider_right") mirror(X) vl_lever_mark(true); }
// ---- carry handle: without the slits inside its knuckles and without their bores (the dowels fill them)
// every second point of an outline [x, y, normal x, y, ...], and all points beside a corner or a long line
function vl_thin(P) = let (n = len(P), J = [for (i = [0 : n]) i == 0 || i == n ? true : let (a = P[i - 1], b = P[i], x = a[0] - b[0], y = a[1] - b[1]) a[2] * b[2] + a[3] * b[3] < 0.97 || x * x + y * y > 9])
    [for (i = [0 : n - 1]) if (i % 2 == 0 || J[i] || J[i + 1]) P[i]];
// (ch_z45 without the search: the height where an edge a deep, b high, of exponent n reaches 45 degrees)
function vl_z45(e) = let (n = e[4], q = pow(e[2] / e[1], n / (n - 1))) e[2] * pow(q / (1 + q), 1 / n);
module vl_ch_body() {
    zs = [for (a = [-90 : 18 : 90]) ch_R * sin(a)]; h = vl_thin(ch_half()); k = len(h);
    ins = function (e) let (w = vl_z45(e)) [for (z = zs) ch_inset(e, w, z)];
    D = [for (i = 0, d = ins(h[0][4]); i < k; i = i + 1, d = i < k && h[i][4] != h[i - 1][4] ? ins(h[i][4]) : d) d];       // how far each ring stands back, for each point
    vl_loft([for (r = [0 : len(zs) - 1]) let (H = [for (i = [0 : k - 1]) let (p = h[i], d = D[i][r]) [p[0] - p[2] * d, p[1] - p[3] * d]]) [concat(H, [for (i = [k - 2 : -1 : 1]) [-H[i][0], H[i][1]]]), zs[r]]]);
}
// (dw_knuckle: the outline is a round and the bed line)
module vl_knuckle(x0, x1) let (r = ch_rs, t = ch_R - ch_e - 0.02, b = sqrt((r + 0.15) * (r + 0.15) - r * r), a0 = 180 - asin(t / r)) hull() for (i = [0 : 3])
    let (q = dw_rr + 0.03, a = 30 * i, in = q * (1 - sin(a)), j = q * (1 - cos(a)), jb = in <= q * (1 - sqrt(0.5)) ? j : max(0, q * (2 - sqrt(2)) - in)) ch_x(x0 + in, x1 - in) intersection() {
        offset(delta = -j) polygon(concat([[dw_yf - 0.2 + j, -r - 3], [dw_yf - 0.2 + j, t]], [for (k = [0 : 9]) let (w = a0 + (180 + acos(b / r) - a0) * k / 9) r * [cos(w), sin(w)]], [[-b, -r], [-b + 3, -r - 3]]));
        translate([-30, jb - r]) square(60);
    }
module vl_carry_handle() if (!ch_dw) carry_handle(); else {
    translate([0, 0, -ch_e]) vl_ch_body();
    for (m = [0, 1], i = [0 : len(ch_kn) - 1]) let (k = ch_kn[i]) vl_by(1 + 2 * i + m) mirror([m, 0, 0]) vl_knuckle(-ch_xo + k[0] + 0.03, -ch_xo + k[1] - 0.03);
}
// the hinge blocks on the top panel, without slits; the bore only where one looks into it: in the cradle, and the small hole outside
module vl_block(b, e0, e1) hull() for (i = [0 : 3]) let (t = 30 * i) ch_x(b[0] + e0[0] * (1 - sin(t)), b[1] - e1[0] * (1 - sin(t))) let (e = e0[1] * (1 - cos(t)), yr = b[2]) intersection() {
    hull() { for (y = [-2.5, min(2.5, yr - 5.5)]) translate([y, 0]) circle(r = dw_zt - e, $fn = 32); translate([-12 + 0.3 * e, ch_ztop - 2.5 - ch_zp]) square([12 + yr - 0.6 * e, 1.5]); }
    translate([-20, ch_ztop - 0.8 - ch_zp]) square(40);
}
// (dw_cside with every second point)
function vl_cs(w, c, r) = let (zb = ch_ztop - 1 - ch_zp, f = atan2(zb, w - c), t = f + acos(r / norm([w - c, zb]))) concat([[w, zb - 0.6], [w, zb]], [for (i = [0 : 6]) let (a = t + (90 - t) * i / 6) [c + r * cos(a), r * sin(a)]]);
function vl_sec(w0, w1, r) = let (l = vl_cs(w0, 2.5, r), k = vl_cs(w1, min(2.5, dw_blk[len(dw_blk) - 1][2] - 5.5), r)) concat([for (p = l) [-p[0], p[1]]], [for (i = [8 : -1 : 0]) k[i]]);
module vl_cradle() let (b = dw_blk[len(dw_blk) - 1], S = [for (i = [0 : 4 : 40]) dw_cs[i]]) difference() {
    dw_sweep(concat([for (i = [3 : -1 : 0]) let (t = 30 * i, e = 1 - cos(t)) [b[0] + 1.5 * (1 - sin(t)), vl_sec(12 - 0.3 * e, b[2] - 0.3 * e, dw_zt - e)]], [for (s = S) [dw_x + s, vl_sec(dw_cw(s, 12), dw_cw(s, b[2]), dw_cr(s))]]));
    ch_x(b[0] - 1, dw_x + 0.01) circle(r = dw_rb, $fn = 24);
    // (as dw_block_cuts)
    ch_x(dw_x, dw_x + dw_sh + 0.3) polygon([[-5.8, -10], [-5.8, dw_cp], [-dw_lip, dw_cp + 5.8 - dw_lip], [dw_lip, dw_cp + 5.8 - dw_lip], [5.8, dw_cp], [5.8, -10]]);
    translate([dw_x, 0, -10]) linear_extrude(20) polygon([[0, -dw_lip], [dw_sh + 1.6, -dw_lip], [dw_sh + 3.2, -dw_lip - 1.6], [dw_sh + 5, -dw_lip - 1.6], [dw_sh + 5, dw_lip + 1.6], [dw_sh + 3.2, dw_lip + 1.6], [dw_sh + 1.6, dw_lip], [0, dw_lip]]);
    dw_sweep([for (k = concat([[-0.31, 0]], [for (s = S) if (s > 0) [s, s]], [[dw_ce + 1, dw_ce]])) let (z = sqrt(pow(dw_cr(k[1]), 2) - pow(dw_lip - 2.5, 2)), c = 0.6)
        [dw_x + k[0], [[-dw_lip - c - 1, z + 1], [-dw_lip + 0.2, z - c - 0.2], [dw_lip - 0.2, z - c - 0.2], [dw_lip + c + 1, z + 1]]]]);
    hull() { ch_x(dw_x + 0.17, dw_x + 0.3) translate([-dw_lip + 0.13, dw_zt - 1.13]) square([2 * dw_lip - 0.26, 3]); ch_x(dw_x - 2.2, dw_x) translate([-dw_lip - 0.93, dw_zt + 0.47]) square([2 * dw_lip + 1.86, 1]); }
}
module vl_dw_on(m) translate([face_cx, ch_yp, ch_zp]) mirror([m, 0, 0]) children();
module vl_top_add() if (carry_handle) { if (!ch_dw) top_panel_add(); else {
    n = len(dw_blk);
    for (m = [0, 1], i = [0 : n - 1]) vl_by(1 + 2 * i + m) difference() {
        vl_dw_on(m) if (i == n - 1) vl_cradle(); else vl_block(dw_blk[i], i == 0 ? [2.8, 2.4] : [1.5, 1], [1.5, 1]);
        if (i == n - 1) dw_groove_cut(); else if (i == 0) vl_dw_on(m) ch_x(-ch_xo - ch_g - ch_bo - 1, dw_x - dw_L + 0.01) circle(d = 2.4, $fn = 12);
    }
    ch_catch_add();
} }
module vl_top_cut() if (carry_handle) { if (!ch_dw) top_panel_cut(); else { ch_tray_cut(); ch_finger_scoop_cut(); ch_access_cut(); ch_catch_cut(); } }      // (the bores graze the panel only under the blocks)
// ---- by name. Thin and slim drawers, and a cabinet that has any, are the printed parts themselves
vl_special = len([for (u = du_all) if (u < 4) 1]) > 0;
module vl_part(name) {
    // (solid joints: a drawer's walls are simple parts now, and they show their hooks when it stands open)
    if (sd && search([name], ["drawer_side_left", "drawer_side_right", "drawer_back", "drawer_face"])[0] != []) part_asm(name); else
    if (th_() && search("drawer_", name) != [] && (name == "drawer_floor" || name == "drawer_side_left" || name == "drawer_side_right" || name == "drawer_back" || name == "drawer_face")) part_asm(name);
    else if (op() && (name == "drawer_floor" || name == "drawer_face")) part_asm(name);
    else if (ol_() && (name == "drawer_floor" || name == "slider_left" || name == "slider_right") || vl_special && (name == "cabinet_side_left" || name == "cabinet_side_right" || name == "cabinet_top" || name == "cabinet_bottom" && drawer_units(0) < 4 || name == "cabinet_back")) part_asm(name);
    else if (name == "drawer_floor") vl_floor();
    else if (name == "drawer_side_left") vl_drawer_side(false);
    else if (name == "drawer_side_right") vl_drawer_side(true);
    else if (name == "drawer_back") vl_drawer_back();
    else if (name == "drawer_face") vl_drawer_face();
    else if (name == "slider_left") vl_slider(false);
    else if (name == "slider_right") vl_slider(true);
    else if (name == "cabinet_side_left") vl_wall(false);
    else if (name == "cabinet_side_right") vl_wall(true);
    else if (name == "cabinet_top") vl_top();
    else if (name == "cabinet_bottom") vl_bottom();
    else if (name == "cabinet_back") vl_back();
    else part_asm(name);
}
// Where the page puts the units (artifact/render.js works the same out for itself, so that a picture need not wait; tests compare the two): the drawers' floors,
// the sliders' middles, half the slider's way across, one stage, the carry handle's hinge, the fold-out pull's hinge for each drawer (y, z), outside corners
module vl_place() echo(str("VIEW_PLACE ", [for (k = [0 : num_drawers - 1]) drawer_z(k)], [for (k = [0 : num_drawers - 1]) slide_z_of(drawer_units(k))], [-dt - slide_gap / 2, gw + dt + slide_gap / 2, face_cx, carry_handle ? ch_yp : 0, carry_handle ? ch_zp : 0],
    [for (k = [0 : num_drawers - 1]) let ($u = drawer_units(k), $drawer_index = k) hs() == "flip_pull" && !ol_() && fp_ok() ? [-face_t + fp_ax, face_cz() + fp_yax()] : [0, 0]], [cab_z0, cab_z1, panel_t]));
