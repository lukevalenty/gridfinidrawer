// Side-by-side cabinet joining. Included textually by gridfinidrawer.scad; all globals are visible.
//
// ASSEMBLY FRAME: see lib/stacking.scad.
//   Left wall:  x cab_x0..cab_x0+wt (outer face at x = cab_x0), y 0..cab_y1, z cab_z0..cab_z1
//   Right wall: x cab_x1-wt..cab_x1 (outer face at x = cab_x1)
//   The top and bottom panels overhang the walls by panel_overhang in x, so two cabinets pushed together
//   touch at their panels (seam at x = panel_x1 of the left cabinet) with a gap between the walls.
//
// MECHANISM: butterfly (bowtie) keys across the panel seams.
//   Each top and bottom panel has a half-bowtie pocket at both side edges, near the front and near the back,
//   on the grid lines, between the wall's hooks. Two cabinets pushed together form full bowtie pockets
//   across the seam; one flat key per pocket locks the panels together in X (the flared ends), in Y (pocket
//   walls) and in twist (front + back keys ~170 mm apart). The panels bear on each other in compression.
//   - Top keys drop in from above. A round bite in each end of the key, bevelled above and below, lets a small screwdriver reach under
//     it and lift it out. (The bite is in the key: the wall joints' hooks stand right beside the pocket.) A stacked cabinet on top covers and captures them.
//   - Bottom keys press up into the pockets in the underside; the desk captures them. They also join cabinets of
//     different heights (all bottoms share one plane). Joined on a desk, the tops cannot splay apart without
//     lifting a cabinet's weight, so bottom keys alone are enough for mixed heights.
//   The walls' outer skin reaches up over the panels' edges, so it gets the same cut; no feature comes near the slide grooves.
//   Lone cabinet: a set of plugs (sbs_plugs, one per pocket) closes the pockets flush, edge rounds and all; what stays visible is
//   the small round bite that lifts a plug out again.
//   The bowtie itself (place, outline, depth) is the same as ever: keys from older prints fit.
//
// Print: keys and plugs flat, as exported (no supports). The pockets open upward on a top panel printed top-face-up,
//   and on a bottom panel printed top-face-down; printed the other way, each pocket roof is a ~14 mm bridge.
//
// Main-file hook needed: cabinet_top() and cabinet_bottom() call side_by_side_panel_cut(top) inside their difference().
//
// PARAMS-BEGIN
/* [Side-by-side joining] */
// Pockets for butterfly keys at the left and right panel edges
sbs_enable = true;
// Keys in the top panel (for neighbours of the same height)
sbs_top_keys = true;
// Keys in the bottom panel (works for any neighbour heights)
sbs_bottom_keys = true;
// Key pockets on every free grid line, not just the first and the last
sbs_mid_keys = false;
// Key length across the seam (mm); half sits in each cabinet. Max 2 x 14 (the margin left free by the stacking features).
sbs_key_len = 20; // [12:1:28]
// Key width at the seam (mm)
sbs_key_neck = 8; // [5:0.5:12]
// Key width at its flared ends (mm)
sbs_key_end = 14; // [8:0.5:16]
// Key thickness (mm); capped at the panel thickness - 2 so the panel keeps a 2 mm floor under the pocket
sbs_key_t = 4; // [2:0.5:6]
// Clearance per side between key and pocket (mm). Lower for a press fit.
sbs_fit = 0.1; // [0:0.05:0.3]
// Keys sit this far below the panel surface in the model, so nothing ever stands proud. 0.3 puts the pocket floor on
// the 0.2 mm layer grid of a 7.5 mm panel: as sliced the panel is 7.4 tall and the floor lands at 3.2, so a 4 mm key
// sits 0.2 below the printed surface (0.2 here put the floor at 3.3, which slices to 3.4: the key came out flush).
sbs_recess = 0.3; // [0:0.1:0.5]
// Small notch in the ends of keys and plugs, to lift them out with a small screwdriver
sbs_pry_notch = true;
// Show keys in the right-hand pockets in the assembly view
sbs_show_keys = false;
// Tall keys for 2 x 2 blocks: one key fills the top pockets of two side-by-side cabinets AND the bottom pockets of the two
// cabinets stacked on them, so all four lock together and the upper pair drops onto the keys (a lead-in on top guides
// it). Use them instead of the top keys where you stack side-by-side cabinets. They need stacked panels that sit face to
// face and stack straight down: the TPU feet (feet = true, the default) do that. NOT with feet off: the slide-lock
// stacking keys then need the upper cabinet to slide 10 mm forward, which a tall key blocks (and the top and bottom
// pockets no longer line up). Off: the parts list leaves them out (part = "sbs_tall_keys" still exports them).
sbs_tall = false;
// Tall keys: 45° lead-in all round the top, so the upper cabinet finds the key (mm)
sbs_tall_lead = 1.5; // [0.5:0.25:2.5]
// Tall keys: clearance over the key's top in the model (mm). 0.4 makes it a whole number of 0.2 mm layers (8.2) that
// still leaves 0.2 as sliced (two 4.2 mm printed pockets), so it never props the upper cabinet.
sbs_tall_clear = 0.4; // [0.2:0.1:1]
// Tall keys: cut the top half's ends back clear of the bottom pocket's crush ribs (placed by the flanks only, no press)
sbs_tall_light = false;
// PARAMS-END

// ---------------------------------------------------------------- derived
// (joint lists and clip globals are defined after this include, so they are only read inside functions and modules)
sbs_t = min(sbs_key_t, panel_t - 2 - sbs_recess);    // effective key thickness
sbs_depth = sbs_t + sbs_recess;                   // pocket depth
sbs_chamfer = 0.4;                                // key edge chamfer: lead-in, and room for elephant foot
sbs_round = 0.6;                                  // key corner radius, clears the pocket's printed inside corners

// The pockets stand on the grid lines, between the places of the wall's hooks (lib/joints_cabinet.scad), at the same y in the top
// and the bottom panel (tall keys need that). A line with a TPU foot on it gets none, nor the first one with the drawer lock (the hooks
// behind the lock's band reach onto it). Of the free lines: the first and the last, and
// on cabinets 6 or more units deep one near the middle too; sbs_mid_keys: all of them.
function sbs_free() = [for (k = [1 : 1 : grid_depth - 1]) if (!(sa_lock() && k == 1) && (!sa_on() || len([for (y = ft_ys()) if (abs(y - k * gu) < 1) y]) == 0) && !ft_blocks_band([k * gu - 8.55, k * gu + 8.55])) k * gu];
function sbs_key_y() = is_undef(sbs_key_yt) ? sbs_key_y_() : sbs_key_yt;      // (sbs_key_yt: worked out once, in lib/joints_cabinet.scad)
function sbs_key_y_() = let (f = sbs_free(), n = len(f), m = n > 0 ? (f[0] + f[n - 1]) / 2 : 0, d = [for (y = f) abs(y - m)])
    n <= 2 || sbs_mid_keys ? f : [for (i = [0 : n - 1]) if (i == 0 || i == n - 1 || (grid_depth >= 6 && i == search(min(d), d)[0])) f[i]];
function sbs_tall_y() = sbs_top_keys && sbs_bottom_keys ? sbs_key_y() : [];      // tall keys

// ---------------------------------------------------------------- shapes
// Bowtie outline centred on the seam: x across the seam, y along the cabinet depth.
module sbs_bowtie_2d(d = 0) {
    l = sbs_key_len / 2; n = sbs_key_neck / 2; e = sbs_key_end / 2;
    offset(delta = d) polygon([[-l, -e], [0, -n], [l, -e], [l, e], [0, n], [-l, e]]);
}
// One half (x >= 0), run a little past the seam so the two halves overlap without a groove; corners rounded.
module sbs_half_2d(inset = 0) {
    l = sbs_key_len / 2; n = sbs_key_neck / 2; e = sbs_key_end / 2;
    o = sbs_chamfer + sbs_round;                  // overlap past the seam
    no = n - (e - n) * o / l;                     // width there, on the same flank line
    offset(r = sbs_round) offset(delta = -sbs_round - inset)
        polygon([[-o, -no], [l, -e], [l, e], [-o, no]]);
}

// The bite: round, with a 45 degree bevel above and below, so that a blade gets under the key whichever way up it lies.
sbs_bite_r = 2.2; sbs_bite_c = 1.2;
module sbs_bite() if (sbs_pry_notch) translate([sbs_key_len / 2, 0, 0]) rotate_extrude($fn = 48)
    let (r = sbs_bite_r, c = sbs_bite_c, m = min(c, sbs_t / 2)) polygon([[0, -1], [r + c + 1, -1], [r + c - m, m], if (sbs_t - m > m + 1e-6) [r + c - m, sbs_t - m], [r + c + 1, sbs_t + 1], [0, sbs_t + 1]]);      // (in a thin key the two bevels meet in the middle)

// Key: flat, z 0..sbs_t, centred on the seam. Chamfered top and bottom edges.
module sbs_key() {
    c = sbs_chamfer;
    for (m = [0, 1]) mirror([m, 0, 0]) difference() { hull() {
        linear_extrude(eps) sbs_half_2d(c);
        translate([0, 0, c]) linear_extrude(sbs_t - 2 * c) sbs_half_2d();
        translate([0, 0, sbs_t - eps]) linear_extrude(eps) sbs_half_2d(c);
    } sbs_bite(); }
}
// Plug for a lone cabinet's pocket: fills it up to the cabinet's outer face, 0.3 under the panel's surface like a key, with the panel's
// own rounded edge. Two beads on each flank (they crush a little) hold it, also in the bottom panel. Print as exported.
sbs_bead = 0.2;                                   // a bead stands this far past the pocket's flank
module sbs_plug_2d(d = 0) intersection() {        // (d: smaller all round, but for the outer end)
    offset(delta = -sbs_fit - d) sbs_pocket_2d();
    translate([0.1, -20]) square([40, 40]);
}
module sbs_plug() {
    c = sbs_chamfer; r = max(pe_r, 0.01); n = 8;
    // the panel's edge at the seam: the outer end falls back with it (z: under the panel's surface)
    function back(z) = let (q = r - (sbs_recess + sbs_t - z)) q <= 0 ? 0 : r - sqrt(max(0, r * r - q * q));
    difference() {
        union() {
            for (i = [0 : 1]) translate([0, 0, i * 0.2]) linear_extrude(0.2 + eps) sbs_plug_2d(c - i * 0.2);
            translate([0, 0, c]) linear_extrude(sbs_t - 2 * c) sbs_plug_2d();
            for (i = [0 : 1]) translate([0, 0, sbs_t - c + i * 0.2 - eps]) linear_extrude(0.2 + eps) sbs_plug_2d(i * 0.2);
            let (l = sbs_key_len / 2, m = (sbs_key_end - sbs_key_neck) / 2 / l, a = atan(m), rb = 0.6)
                for (sy = [-1, 1], x = [3.6, 7.6]) translate([x, sy * (sbs_key_neck / 2 + m * x + sbs_fit / cos(a) + (sbs_bead - rb) / cos(a)), 0.8]) {
                    cylinder(r1 = 0.01, r2 = rb, h = rb, $fn = 24); translate([0, 0, rb - eps]) cylinder(r = rb, h = sbs_t - 2.2 - rb, $fn = 24);
                    translate([0, 0, sbs_t - 2.2 - eps]) cylinder(r1 = rb, r2 = 0.01, h = rb, $fn = 24);
                }
        }
        for (i = [0 : n - 1]) let (z0 = sbs_t - r + i * r / n) if (back(z0 + r / n) > 0)
            translate([-1, -20, z0]) cube([1 + 0.1 + back(z0 + r / n), 40, i == n - 1 ? 5 : r / n + eps]);
        sbs_bite();
    }
}

// Tall key: z 0 on the lower (top-panel) pocket's floor, the stacking plane at z = sbs_depth, the upper (bottom-panel)
// pocket's floor at 2 sbs_depth; height 2 sbs_depth - sbs_tall_clear. Lower half: the key's section with its 0.4 bottom
// chamfer. Upper half: the same section, then the sbs_tall_lead x 45° lead-in. Each half is one convex hull (like
// sbs_key), run far enough past the seam that the inset top still meets its mirror (no groove at the seam).
// sbs_tall_light: the flared ends are cut back sbs_press + 0.05 above the stacking plane (a set-back step, no overhang).
// Prints flat, as exported: every face vertical or a 45° chamfer on top, no bridges. Pulling the cabinets apart loads
// the neck along the layers; the stacking plane is a layer plane, sheared over the whole bowtie (~200 mm²).
function sbs_tall_h() = 2 * sbs_depth - sbs_tall_clear;
module sbs_tall_half_2d(inset = 0, ov = 0) {
    l = sbs_key_len / 2; n = sbs_key_neck / 2; e = sbs_key_end / 2;
    o = sbs_chamfer + sbs_round + ov;
    no = n - (e - n) * o / l;
    offset(r = sbs_round) offset(delta = -sbs_round - inset) polygon([[-o, -no], [l, -e], [l, e], [-o, no]]);
}
module sbs_tall_key() {
    c = sbs_chamfer; H = sbs_tall_h(); L = sbs_tall_lead; s = sbs_tall_light ? sbs_press + 0.05 : 0; l = sbs_key_len / 2;
    difference() {
        for (m = [0, 1]) mirror([m, 0, 0]) hull() {
            linear_extrude(eps) sbs_tall_half_2d(c, L);
            translate([0, 0, c]) linear_extrude(H - L - c) sbs_tall_half_2d(0, L);
            translate([0, 0, H - eps]) linear_extrude(eps) sbs_tall_half_2d(L, L);
        }
        if (s > 0) for (sx = [-1, 1]) translate([sx > 0 ? l - s : -l - 1, -sbs_key_end, sbs_depth]) cube([1 + s, 2 * sbs_key_end, H]);
    }
}

// Pocket, local frame: seam at x = 0, panel surface at z = 0, panel material at z < 0.
// One calm outline: the bowtie half with its inner corners rounded a little less than the key's, both edges of the mouth cut back at
// 45 degrees (on the walls they print on the bed: no rounds there). The rim is bevelled.
// ribs = true (bottom panels): two crush ribs on each end wall, standing sbs_press into the key's path, so a key pressed
// up from underneath stays put (a cabinet on TPU feet no longer has the desk to hold it in). Each rib starts 0.8 mm
// inside the mouth with a 45° tip, so the key finds it; it prints as a small vertical bead on the pocket wall.
sbs_press = 0.15;
sbs_mouth = 0.8;                                  // bevel on the mouth's two edges
sbs_rim = 0.6;                                    // ... and round the rim (three layers)
module sbs_pocket_2d(d = 0) let (l = sbs_key_len / 2 + sbs_fit + d, k = (sbs_key_end - sbs_key_neck) / sbs_key_len, a = atan(k),
        n = sbs_key_neck / 2 + (sbs_fit + d) / cos(a), m = sbs_mouth) {
    offset(r = 0.5, $fn = 24) offset(delta = -0.5) polygon([[-3, -n], [0, -n], [l, -n - k * l], [l, n + k * l], [0, n], [-3, n]]);
    polygon([[-3, -n - m], [0, -n - m], [m + 0.3, -n + 0.3 * 0.9], [m + 0.3, n - 0.3 * 0.9], [0, n + m], [-3, n + m]]);
}
module sbs_pocket(ribs = false) difference() {
    union() {
        translate([0, 0, -sbs_depth]) linear_extrude(sbs_depth + 1) sbs_pocket_2d();
        for (i = [0 : 5]) translate([0, 0, -sbs_rim + i * 0.1]) linear_extrude(0.1 + (i == 5 ? 1 : eps)) sbs_pocket_2d((i + 1) * 0.1);
    }
    if (ribs) let (l = sbs_key_len / 2, r = 0.6, xc = l - sbs_press + r)
        for (sy = [-1, 1]) translate([xc, sy * (sbs_key_end / 2 - 1.8), -sbs_depth - 0.01]) {
            cylinder(r = r, h = sbs_depth - 0.8 - r + 0.01, $fn = 16);
            translate([0, 0, sbs_depth - 0.8 - r]) cylinder(r1 = r, r2 = 0, h = r, $fn = 16);
        }
}

// Seam positions [x, inward direction] of a lone cabinet's two panel edges
function sbs_edges() = [[panel_x0, 1], [panel_x1, -1]];

// ---------------------------------------------------------------- hooks
// Cut into the top (top = true) or bottom panel, inside its difference(). Assembly coordinates.
module side_by_side_panel_cut(top) {
    if (sbs_enable && (top ? sbs_top_keys : sbs_bottom_keys))
        for (e = sbs_edges(), y = sbs_key_y())
            translate([e[0], y, top ? cab_z1 + panel_t : cab_z0 - panel_t]) scale([e[1], 1, top ? 1 : -1]) sbs_pocket(ribs = !top);
}

// Keys in place at a seam x (assembly coordinates). lift > 0 pulls them out of the pockets (exploded view).
module sbs_keys_at(x, lift = 0) color("#e0a030") {
    if (sbs_top_keys) for (y = sbs_key_y()) translate([x, y, cab_z1 + panel_t - sbs_depth + lift]) sbs_key();
    if (sbs_bottom_keys) for (y = sbs_key_y()) translate([x, y, cab_z0 - panel_t + sbs_recess - lift]) sbs_key();
}

// (the walls' skin gets the panels' own cut: xw_shared_cut in lib/joints_cabinet.scad)
module side_wall_add(right) {}
module side_wall_cut(right) {}

// Extra parts shown in the assembly
module side_by_side_assembly() if (sbs_enable && sbs_show_keys) sbs_keys_at(panel_x1);

// Standalone printable parts. Render only when name matches.
//   sbs_key    one butterfly key
//   sbs_keys   one seam's worth (top + bottom, front + back), laid out for printing
//   sbs_plug   fills a lone cabinet's pocket;  sbs_plugs  one for every pocket of the cabinet
//   sbs_tall_key   one tall key (2 x 2 blocks);  sbs_tall_keys  one seam's worth (one per shared top/bottom pocket y)
//   sbs_pair   preview: two cabinets joined (not printable); sbs_pair_exploded  with the keys lifted out
module side_by_side_part(name) {
    n = (sbs_top_keys ? len(sbs_key_y()) : 0) + (sbs_bottom_keys ? len(sbs_key_y()) : 0);
    module grid(count) for (i = [0 : count - 1]) translate([(i % 2) * (sbs_key_len + 5), floor(i / 2) * (sbs_key_end + 5), 0]) children();
    if (name == "sbs_key") sbs_key();
    else if (name == "sbs_keys") grid(max(n, 1)) sbs_key();
    else if (name == "sbs_plug") sbs_plug();
    else if (name == "sbs_plugs") grid(max(2 * n, 1)) sbs_plug();
    else if (name == "sbs_tall_key") sbs_tall_key();
    else if (name == "sbs_tall_keys") {
        nt = len(sbs_tall_y());
        if (nt == 0) echo("WARNING: sbs_tall_keys: no top and bottom pockets share a y position (feet off, or top/bottom keys off): one key exported anyway");
        grid(max(nt, 1)) sbs_tall_key();
    }
    else if (name == "sbs_pair" || name == "sbs_pair_exploded") {
        assembly(drawer_open);
        translate([panel_x1 - panel_x0, 0, 0]) assembly(drawer_open);
        sbs_keys_at(panel_x1, name == "sbs_pair" ? 0 : 25);
    }
}
