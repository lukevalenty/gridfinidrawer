/* [Hidden] */
// THE DRAWER'S FRONT AND ITS TWO PINS. Included by gridfinidrawer.scad after lib/joints_solid.scad. One joint for every drawer that has a front of its own.
//
// The front goes straight on. Solid tongues of the bottom and of both walls reach into it, pn_r deep: now it stands at its height, straight, and carries the bottom's front edge on its ledges. Then a pin goes
// into each end of the front, until it clicks. Its LONG prong runs along the front through the lower window of the wall's tongue and through the windows of the bottom's tongues, to the middle; its SHORT prong
// runs through the wall's upper window. Pull at the handle, and the front's rear wall presses the prongs against the tongues' legs: plastic on plastic, across the prongs' whole thickness.
// Off: a fingernail from behind into the gap in the pin's end (beside the wall, where the front reaches further out), and pull it outward.
//
// ONE pin for both ends and all drawers of a cabinet: it has no front or rear side, and the other end wants it turned round. Upside down the long prong stands before the short one's blind hole.
// THE CATCH between the prongs: a soft arm with a block, pn_ch high. It is bent down all the way in and springs up into a free room behind the wall's tongue. Pulling the front does not load it; it only keeps the
// pin from wandering out. Home nothing is bent.
// Slim drawers have the long prong on top (pn_up): below, pencils reach into the front.
//
// Prints: the pin flat, its layers run along the prongs. The front on its inner face: rooms of the pins are bridged across, 14 at most. The windows of the walls are holes upright on the bed.
pn_y = [1.4, 1.6, 4.4, 5.2];            // from the front's inner face: its rear wall's thickness (whole layers); the pin, from, to; the rooms' ceiling
pn_ly = [1.0, 4.7 + 2 * sd_f, 2.2];                // a tongue: its window, from, to; the leg before the window. The pin has 0.3 of room in it, drawn: 0.1 each for what prints uppermost in front and pin, 0.1 for outlines that are 0.05 too fat (checks/check_errors.py)
pn_r = pn_ly[1] + pn_ly[2];             // so far it reaches
pn_h = 3.2;                             // a prong's height
pn_H = 13.4;                            // both prongs and what is between them
pn_az = [6.35, 2.0]; pn_ch = 1.7;       // the arm: its room's lower edge at home and its height there; the block on it
pn_at_ = [1.9, 1.2];                    // the arm's thickness at its post and at its block: so it bends evenly, about 1 % at most
pn_bx = [6.5, 7.6]; pn_ba = [55, 35];   // the block's flat top, in the drawer (x); its slopes: on the way out, on the way in
pn_sx = 4.2;                            // the short prong ends here
pn_cap = 1.8; pn_gx = [-12.2, -10.4];   // the pin's end: its thickness; the second post, which the arm stands on. Between them is the gap for the nail
pn_e = 0.25;                            // it ends so much inside the front's end
pn_g = sd_g(0.25, 2); pn_w = sd_g(0.3, 2);                // room over and under a prong: in the front, in a tongue's window
pn_tw = 8;                              // the bottom's tongues: their width
pn_dz = 0;                              // how much higher than usual the bottom lies (roll_cover.scad: its cover runs under it)
function pn_on() = !ol_() && !(op() && op_one());      // has this drawer a front of its own?
function pn_up() = th_() && lw_() <= 0;
function pn_x0() = cab_x0 + front_side_gap;
function pn_wi() = th_() ? th_si() : 0;                                // the walls' inner face
// the bottom's underside there: here its tongues start, and the walls' tongues too
function pn_b() = lw_() > 0 ? 0 : op() ? op_z0() : pn_dz + jt_z0;
function pn_bh() = min(6.4, lw_() > 0 ? 6.2 : op() ? op_bh() + 0.2 : floor((floor_t - 1.2 - (jt_z0 - fl_z0)) / 0.2 + 0.01) * 0.2);
// the pin's frame: x as in the drawer, z from the long prong's outer edge toward the short one
module pn_at() if (pn_up()) translate([0, 0, 17.1]) mirror([0, 0, 1]) children(); else translate([0, 0, pn_b() + 1.6]) children();
module pn_b3(x0, x1, y0, y1, z0, z1) translate([x0, -y1, z0]) cube([x1 - x0, y1 - y0, z1 - z0]);

// ---- the pin: seen from behind the drawer's front, x and z
pn_rb = [25.6, 12.6, 9.6]; pn_rt = [1.0, 1.0, 0.7];      // near the long prong's end a soft leaf that rubs, so the pin stays where it is on its way: root, bump, end (from the prong's end); thickness, slit, bump
function pn_tip() = gw / 2 - 0.2;
module pn_plan(d = 0) { e = pn_x0() + pn_e; T = pn_tip(); z = pn_az; c = pn_ch; function k(a) = c / tan(a); rub = T - e > 70;
    difference() {
        offset(delta = -d) difference() {
            union() {
                polygon([[e, 0.5], [e + 0.5, 0], [T - 2, 0], [T, 0.9], [T, pn_h - 0.9], [T - 2, pn_h], [pn_gx[1], pn_h], [pn_gx[1], pn_H - pn_h], [pn_sx - 2, pn_H - pn_h], [pn_sx, pn_H - pn_h + 0.9], [pn_sx, pn_H - 0.9], [pn_sx - 2, pn_H], [e + 0.5, pn_H], [e, pn_H - 0.5]]);
                let (xe = pn_bx[1] + k(pn_ba[1])) { polygon([[pn_gx[0], z[0] + z[1] - pn_at_[0]], [pn_gx[1], z[0] + z[1] - pn_at_[0]], [pn_bx[0], z[0] + z[1] - pn_at_[1]], [xe, z[0] + z[1] - pn_at_[1]], [xe, z[0] + z[1]], [pn_gx[0], z[0] + z[1]]]);
                    if (!sd_no_spring) polygon([[pn_bx[0] - k(pn_ba[0]), z[0] + z[1] - 0.01], [pn_bx[0], z[0] + z[1] + c], [pn_bx[1], z[0] + z[1] + c], [xe, z[0] + z[1] - 0.01]]); }
                if (rub && !sd_no_spring) polygon([[T - pn_rb[1] - 0.5 - pn_rt[2] * 1.73, pn_h - 0.01], [T - pn_rb[1] - 0.5, pn_h + pn_rt[2]], [T - pn_rb[1] + 0.5, pn_h + pn_rt[2]], [T - pn_rb[1] + 0.5 + pn_rt[2] * 1.73, pn_h - 0.01]]);
            }
            // the gap for the nail
            offset(r = 0.6, $fn = 24) offset(delta = -0.6) translate([e + pn_cap, pn_h]) square([pn_gx[0] - e - pn_cap, pn_H - 2 * pn_h]);
        }
        if (rub) let (y = pn_h - pn_rt[0] - pn_rt[1], a = T - pn_rb[0], b = T - pn_rb[2]) { translate([0, y + pn_rt[1] / 2]) hull() for (x = [a, b - pn_rt[1] / 2]) translate([x, 0]) circle(d = pn_rt[1], $fn = 20); translate([b - 0.9, y + pn_rt[1] / 2]) square([0.9, 5]); }
        // round where the arm leaves its post
    }
    offset(r = -0.5, $fn = 24) offset(delta = 0.5) { translate([pn_gx[0], 0.5]) square([pn_gx[1] - pn_gx[0], pn_H - 1]); translate([pn_gx[0], z[0] + z[1] - pn_at_[0]]) square([3, pn_at_[0]]); translate([pn_gx[0], 0.2]) square([4, pn_h - 0.4]); translate([pn_gx[0], pn_H - pn_h + 0.2]) square([4, pn_h - 0.4]); }
}
// SNUG: where the prongs lie in the wall's windows at home, the pin is one layer thicker. So it slides easily nearly all the way and closes the room over the last 7 mm: then the front does not wobble. (It does not
// matter which side that layer is on: the room is between the front's rear wall and the tongue's leg.) 0: without
pn_snug = 0.2;                          // (0.4: firmer, but on a printer that prints fat it does not go home any more)
module pn_pin() { let (h = pn_y[2] - pn_y[1], e = pn_x0() + pn_e + 0.6, t = pn_sx - 0.3) if (pn_snug > 0) for (z = [0, pn_H - pn_h]) translate([0, 0, h - 0.1]) linear_extrude(0.1 + pn_snug) polygon([[e, z + 0.5], [t - 2, z + 0.5], [t, z + pn_h / 2 - 0.3], [t, z + pn_h / 2 + 0.3], [t - 2, z + pn_h - 0.5], [e, z + pn_h - 0.5]]);
    pn_pin_0(); }
module pn_pin_0() let (h = pn_y[2] - pn_y[1]) for (q = [[0, 0.3, 0.2], [0.2, h - 0.4, 0], [h - 0.3, 0.3, 0.2]]) translate([0, 0, q[0]]) linear_extrude(q[1]) pn_plan(q[2]);
module pn_home(right = false) if (right) translate([gw, 0, 0]) mirror(X) pn_home(); else pn_at() translate([0, -pn_y[1], 0]) rotate([90, 0, 0]) pn_pin();

// ---- the walls' tongues: one on each, behind the slide groove, with a window for each prong and one for the arm
function pn_wx() = [-dt + groove_depth + 0.2, pn_wi()];
pn_wz = [[0, pn_h], [4.95, 8.35], [pn_H - pn_h, pn_H]];      // the windows, without their room
module pn_window(x0, x1, q, f) hull() { pn_b3(x0 - 1, x1 + 1, pn_ly[0], pn_ly[1], q[0] - pn_w, q[1] + pn_w); pn_b3(x0 - 1, x0, pn_ly[0], pn_ly[1], q[0] - pn_w - f, q[1] + pn_w + f); }      // wider where the prong comes in
module pn_wall() let (x = pn_wx()) {
    pn_at() difference() { pn_block(x[0], x[1], -1.6, pn_H + 1.6); for (q = pn_wz) pn_window(x[0], x[1], q, 0); for (q = pn_wz) hull() { pn_b3(x[0] - 1, x[0] + 0.01, pn_ly[0], pn_ly[1], q[0] - pn_w - 0.4, q[1] + pn_w + 0.4); pn_b3(x[0], x[0] + 0.6, pn_ly[0], pn_ly[1], q[0] - pn_w, q[1] + pn_w); } }
    if (pn_up()) pn_block(x[0], x[1], th_z0 + 1.5, 3.4); else pn_high(0); }      // (slim: down to where it carries)
// A front goes on no wall of another height, though the tongues are the same: from the tongue a low rib runs up the wall's end, and near the top it ends in a wider knob. In a taller front the knob meets solid
// plastic, in a lower one the rib does. Both reach only into the front's rear wall, and both lie on the bed when the wall prints. (g: the room for them in the front)
pn_hr = [1.2, 2.0];                     // reach, the rib's width
function pn_hz() = let (t = side_z1() - (lw_() > 0 ? 1.2 : 3.0), h = lw_() > 0 ? 2.0 : 3.0) [pn_b() + pn_H + 2.4, t - h, t];
module pn_high(g) let (x = pn_wx(), z = pn_hz(), m = x[1] - pn_hr[1] / 2, w = pn_hr[1] / 2 + g, r = pn_hr[0] + g, c = 1.1) {
    hull() { pn_b3(m - w, m + w, -0.5, 0, z[0] - g, z[2] - 0.5); pn_b3(m - w, m + w, 0, r, z[0] + c - g, z[2] - 0.5); }
    hull() { pn_b3(x[0] + 0.3 - g, x[1] + g, -0.5, 0, z[1] - c - g, z[2] + g); pn_b3(x[0] + 0.3 - g, x[1] + g, 0, r, z[1] - g, z[2] + g); } }
module pn_block(x0, x1, z0, z1, c = 0.6) hull() { pn_b3(x0, x1, -0.5, pn_r - c, z0, z1); pn_b3(x0, x1, 0, pn_r, z0 + c, z1 - c); }
// ---- the bottom's tongues. low: its underside is the front's lower edge, too, so a tongue is beveled from below, and a slope of the front carries it
function pn_bx_() = pn_up() ? [] : or_tx();
// a front of the highest or the lowest low drawer is taller and goes onto no other: beside each tongue stands a small block, as deep as the front's rear wall, in another place for each of the three
pn_key = [6, 1.2];                      // width, reach
function pn_kx() = lw_() > 0 ? let (u = cur_u(), o = th_top(u) == th_bot(u) ? 9 : th_top(u) ? -9 : 17) [for (x = or_tx()) x + o] : [];
module pn_keys(g = 0) for (x = pn_kx()) pn_b3(x - pn_key[0] / 2 - g, x + pn_key[0] / 2 + g, -1, pn_key[1] + g, pn_b() - g, pn_b() + 5 + g);
pn_lo = 2.0;                            // there the bevel starts
module pn_bottom() for (x = pn_bx_()) let (w = pn_tw / 2, b = pn_b(), t = b + pn_bh()) difference() {
    hull() { pn_b3(x - w, x + w, -1, pn_r - 1, b, t); pn_b3(x - w, x + w, -1, pn_r - 0.6, b + 0.6, t); pn_b3(x - w + 0.6, x + w - 0.6, 0, pn_r, b + 1, t - 0.6); }      // (beveled under its tip: on the combs of a flush bottom it prints in the air for so much less)
    for (q = [b - 99]) if (lw_() > 0) kc_yz(x - w - 1, x + w + 1) polygon([[1, th_z0], [-pn_lo, th_z0], [-pn_lo - 9, th_z0 + 9], [-pn_lo - 9, -20], [1, -20]]);
    pn_bw(x, w); }
module pn_bw(x, w) pn_at() { q = [0, pn_h]; pn_window(x - w, x + w, q, 0); for (m = [0, 1]) translate([m * 2 * x, 0, 0]) mirror([m, 0, 0]) hull() { pn_b3(x - w - 1, x - w + 0.01, pn_ly[0], pn_ly[1], -pn_w - 0.4, pn_h + pn_w + 0.4); pn_b3(x - w, x - w + 0.6, pn_ly[0], pn_ly[1], -pn_w, pn_h + pn_w); } }
// low drawers: the tongue goes down to the bottom's own underside
module pn_bottom_low() { pn_keys(); for (x = pn_bx_()) let (w = pn_tw / 2, b = pn_b()) difference() { pn_b3(x - w, x + w, -1, pn_r, th_z0, b + 1); kc_yz(x - w - 1, x + w + 1) polygon([[1.1, th_z0 - 1], [1.1, th_z0], [-pn_lo, th_z0], [-pn_lo - 9, th_z0 + 9], [-pn_lo - 9, th_z0 - 1]]); pn_bw(x, w); } }
module kc_yz(a, b) translate([a, 0, 0]) rotate([90, 0, 90]) linear_extrude(b - a) children();
// slim, from 5 wide on: posts on the bosses at the bottom's front edge, where no pencils reach into the front; their tongues lie as high as the long prong
function pn_mid() = pn_up() ? [for (x = th_mids()) gw / 2 + x] : [];
module pn_posts() for (x = pn_mid()) let (w = pn_tw / 2) difference() { union() { pn_b3(x - w, x + w, -3, 0, th_ft, 18.7); kc_yz(x - w, x + w) polygon([[1, 18.7], [-pn_r, 18.7], [-pn_r, 12.3], [0, 12.3 - pn_r], [1, 12.3 - pn_r]]); } pn_bw(x, w); }

// ---- what the front gives up
pn_sl = [sd_g(0.3, 2), sd_g(0.12), sd_g(0.35)];               // beside a tongue of the bottom; under it; over it
module pn_mouth(x0, x1, z0, z1, c = 0.6) hull() { pn_b3(x0 - c, x1 + c, -1, 0, z0 - c, z1 + c); pn_b3(x0, x1, -1, c, z0, z1); }
module pn_face_cut() { D = pn_r + 0.3; Y = [pn_y[0], pn_y[3]];
    or_dl() { x = pn_wx(); e = pn_x0() - 1; f = sd_g(0.3);
        pn_at() {
            pn_b3(e, pn_gx[1] + 0.3, Y[0], Y[1], -pn_g, pn_H + pn_g);                                 // the pin's end
            pn_b3(e, pn_tip() + 0.3, Y[0], Y[1], -pn_g, pn_h + pn_g);                                 // the long prong
            pn_b3(e, pn_sx + 0.2, Y[0], Y[1], pn_H - pn_h - pn_g, pn_H + pn_g);                       // the short one
            pn_b3(e, pn_bx[1] + pn_ch / tan(pn_ba[1]) + 0.4, Y[0], Y[1], pn_wz[1][0] - pn_g, pn_wz[1][1] + pn_g);     // the arm, bent and straight
            pn_b3(pn_bx[0] - pn_ch / tan(pn_ba[0]) - 0.2, pn_bx[1] + pn_ch / tan(pn_ba[1]) + 0.4, Y[0], Y[1], pn_az[0], pn_az[0] + pn_az[1] + pn_ch + pn_g);      // the block's free room
            let (r = pn_tip() - pn_rb[1]) pn_b3(r - 2.3, r + 2.3, Y[0], Y[1], 0, pn_h + pn_rt[2] + pn_g);
            pn_b3(e, pn_gx[0] + 0.6, -1, Y[0] + 0.1, 2.6, pn_H - 2.6);                                // from behind: here a nail goes in
        }
        // the wall's tongue, with room in height: the bottom's tongues lie on the front's ledges and give the height
        let (z = pn_up() ? [th_z0 + 1.5, 18.7] : [pn_b(), pn_b() + 1.6 + pn_H + 1.6]) { pn_b3(x[0] - f, x[1] + f, -1, D, z[0] - sd_g(0.35, 2), z[1] + sd_g(0.3, 2)); pn_mouth(x[0] - f, x[1] + f, z[0] - sd_g(0.35, 2), z[1] + sd_g(0.3, 2)); }
        if (!pn_up()) pn_high(sd_g(0.35, 2));
    }
    for (x = pn_bx_()) let (w = pn_tw / 2 + pn_sl[0], b = pn_b(), t = b + pn_bh() + pn_sl[2]) { pn_b3(x - w, x + w, -1, D, b - pn_sl[1], t); pn_mouth(x - w, x + w, b - pn_sl[1], t);
        if (lw_() > 0) kc_yz(x - w, x + w) polygon([[1, b], [1, th_z0 - 1], [-pn_lo - 0.8, th_z0 - 1], [-pn_lo - 0.8, th_z0 + 0.65], [-pn_lo - 0.8 - (b - th_z0) + 0.65, b]]); }
    pn_keys(sd_g(0.25, 2));
    for (x = pn_mid()) let (w = pn_tw / 2 + pn_sl[0]) kc_yz(x - w, x + w) polygon([[1, 19], [-D, 19], [-D, 12.1], [0, 12.1 - D], [1, 12.1 - D]]);
}
// (the walls and the bottom of a body that prints standing are drawn in lib/one_piece.scad; their tongues are these)
