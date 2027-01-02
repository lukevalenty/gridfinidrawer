// Cabinet stacking + fold-down carry handle. Included textually by gridfinidrawer.scad; all globals are visible.
//
// ASSEMBLY FRAME (main file): origin = front-left corner of the Gridfinity grid at the underside of the bottom drawer's floor.
//   +X right, +Y back, +Z up.
//   Top panel:    x panel_x0..panel_x1, y panel_y0..panel_y1, z cab_z1..cab_z1+panel_t
//   Bottom panel: same x/y,                                   z cab_z0-panel_t..cab_z0
//   The clip sockets through the panels sit along x≈cab_x0..cab_x0+wt and x≈cab_x1-wt..cab_x1 (one per grid unit in y),
//   and along y≈back_y0..back_y0+wt (one per grid unit in x). Keep stacking features clear of them.
//   The stack pitch is cabinet_height (global) = total height from the bottom of the bottom panel to the top of the top panel.
//
// STACKING: a cabinet is set straight down on the one below; its TPU feet nest in the dimples of that top panel (lib/feet.scad).
//
// CARRY HANDLE: a U-shaped bail (part "carry_handle") that folds flat into a U-shaped channel in the top panel.
//   Sized to manual-handling ergonomics: a ~118-120 mm grip (NIOSH: at least 115 mm, 4.5 in), 50 mm of hand room under
//   the raised grip (NIOSH: about 50 mm, 2 in), and a smooth oval grip, as thick as stacking allows (about 18 mm, or
//   12.7 mm with covered drawers) by 32 mm tall: the girth of a 27 / 25 mm round bar (NIOSH 19 to 38 mm). Its finger side
//   is broad and gently crowned and sweeps into the arms in one curve (see "Arms and grip" below). It turns freely on its
//   hinge, so it lines up with the pull and the wrist stays straight; let go and it falls to one side.
//   Folded, it stands up to ~12.75 mm (covered drawers: 7.5) proud of the top face. The bottom panel has a matching slot
//   (through the panel where needed, then up under the bottom drawer), so the
//   cabinet above still stacks. Only the handle's own footprint is recessed: the middle of the U keeps the full panel.
//   Hinge: each arm flows into a foot with round knuckles between two blocks that rise from the top panel (an outer one beyond the arm,
//   an inner one on the panel's full-thickness middle), domed round the pin with broad sloped feet. The pin is a printed
//   dowel (the default; see "printed hinge dowel" below: 6.5 mm, D-shaped, with its own pinch catch, and where there is
//   room two knuckles per arm round a third, middle block). Or it is an M3 (or M4) socket head screw used as a plain pin, or a rod or filament, pushed in from the middle of the tray: through
//   the inner block and the knuckle into a snug blind bore in the outer block. A printed spring catch holds it
//   (carry_handle_pin_lock = "snap"): beside each pin's entry a tongue, cut free of the panel by a slot through it, lies
//   along the pin's path; the head (or the rod's end) pushes the barb at its tip aside on the way in and it springs back
//   behind the head. The tongue flexes sideways, in the layer plane. To take a pin out, push the tongue away from the pin
//   with the hex key's tip and pull the pin (or push it out with a paperclip through the small hole in the outer block's
//   end). "thread" instead: the screw threads into the outer block, its head counterbored in the inner block.
//
// PRINT ORIENTATION (no supports):
//   cabinet_top: top face up (the tray opens upward; the key lips are 45° cones; the hinge blocks are domed and their
//   pin holes, 2.5–7.6 mm, print with short bridged tops, where the pin bears when you lift).
//   cabinet_bottom: either face down (the key cavities have 45° cones and short flat bridges either way; the handle
//   slot is a plain hole).
//   carry_handle: flat, as folded (edges rounded on top, bevelled at 45° underneath; 45° roofs in the pin holes). The grip then
//   bends along its layers when you lift.
//
// PARAMS-BEGIN
/* [Carry handle] */
// Fold-down carry handle in the top panel
carry_handle = false;
// Show the carry handle raised (assembly view)
carry_handle_raised = false;
// Handle width, outside the arms (0 = auto: a 120 mm grip where the panel has room)
carry_handle_width = 0;
// Hand room under the raised grip, down to the top face (NIOSH: about 50 mm)
carry_handle_clearance = 50; // [35:1:70]
// Grip height when raised (= its depth, front to back, when folded)
carry_handle_grip_w = 32; // [22:1:40]
// Handle thickness when folded (= the grip's width under your fingers when raised). 0 = auto: as thick as stacking
// allows (the folded handle has to fit between the top panel's tray floor and a blind recess in the bottom panel of the
// cabinet stacked on it: about 11 mm with 7.5 mm panels)
carry_handle_thickness = 0; // [0:0.5:22]
// Hinge pin. The printed dowel (part "ch_dowels", two alike) needs no hardware: push it in from the tray until it
// clicks, pinch its two tabs to take it out. Screws go in from the tray as plain pins (snap) or thread into the outer
// hinge block (thread).
carry_handle_pin = "printed dowel"; // [printed dowel, M3 screw, M4 screw, 3 mm rod, 2 mm rod, 1.75 filament]
// Printed dowel: clearance to its bores in the hinge blocks, per side. The holes stay the same; the dowel gets thinner.
carry_handle_dowel_fit = 0.2; // [0.1:0.05:0.35]
// What holds a screw, rod or filament pin in (the printed dowel has its own catch): a printed spring catch behind each pin's head or end (no thread needed), or the screw's
// thread cut into the outer hinge block
carry_handle_pin_lock = "snap"; // [snap, thread]
// Panel left under the handle tray
carry_handle_floor = 2;
// Closed 0.15 mm slits inside the top panel round the hinges, so the slicer prints it solid there at any infill setting
// (nothing shows outside), and small rounds in the front corners of the handle tray. Printed dowel only.
carry_handle_reinforce = true;
// Cut the folded-handle slot in the bottom panel even without a handle, so this cabinet stacks on one that has a handle
carry_handle_stack_slot = false;
// PARAMS-END

assert(!carry_handle || grid_depth >= 3, "carry handle: needs a cabinet at least 3 grid units deep (on a 2-deep cabinet its stacking slot splits the bottom panel)");


// ---------------------------------------------------------------- derived: carry handle
ch_dw = carry_handle_pin == "printed dowel";
// Printed dowel: a D section, round below and flat on top (the flat is its bed face). The blocks' bores are D-shaped too, so
// it can't turn and lifting presses flat on flat; the handle's knuckles turn on the round side.
dw_rb = 3.45;                                   // radius of the blocks' bores (the dowel is carry_handle_dowel_fit smaller)
dw_rk = 3.55;                                   // radius of the knuckles' bores: 0.3 clearance round a 6.5 mm dowel
dw_hf = 2.3;                                    // the dowel's flat, above its axis (its sides meet the flat at about 45°)
dw_roof = dw_hf + 0.3;                          // the bores' flat roof: room for the bridge to sag
dw_bo = 7;                                      // how far the dowel reaches into the outer block
dw_tail = 22.5;                                 // the spring tail, inward of the inner block
dw_mb = 7;                                      // the middle block's gap in the knuckle
// Pins: [d, hole through the inner block and the knuckle, hole in the outer block (tap / snug), head d, head height]
function ch_pin_spec(n) =
    n == "printed dowel" ? [2 * (dw_rb - carry_handle_dowel_fit), 2 * dw_rk, 2 * dw_rb, 0, 0] :
    n == "M4 screw"      ? [4, 4.5, 3.4, 7.6, 4.2] :
    n == "3 mm rod"      ? [3, 3.35, 3.05, 0, 0] :
    n == "2 mm rod"      ? [2, 2.35, 2.05, 0, 0] :
    n == "1.75 filament" ? [1.75, 2.1, 1.8, 0, 0] :
                           [3, 3.4, 2.5, 6.2, 3.2];             // M3 screw
ch_pin = ch_pin_spec(carry_handle_pin);
ch_pd = ch_pin[0];
ch_screw = ch_pin[3] > 0;
ch_snap = !ch_dw && carry_handle_pin_lock == "snap";
// the screw's real head (ISO 4762 socket head): [d, height]
ch_head = carry_handle_pin == "M4 screw" ? [7, 4] : [5.5, 3];
ch_ztop = cab_z1 + panel_t;                     // top face
// The most anything may stand above the top face: the cabinet stacked on top has one clean rectangular opening in its
// bottom panel over the folded handle (ch_open_rect), so the handle can rise through that panel and on up to that
// cabinet's bottom drawer (its sides' lower edges, side_z0); 0.5 mm clearance there and 0.5 mm here.
ch_P_max = panel_t + (side_z0 - cab_z0) - 1;
ch_T_max = panel_t - carry_handle_floor - 0.3 + ch_P_max;
ch_T = carry_handle_thickness > 0 ? carry_handle_thickness : min(22, ch_T_max);   // folded height = grip width under the fingers
assert(!carry_handle || ch_T <= ch_T_max + 1e-6, str("carry handle: carry_handle_thickness ", carry_handle_thickness,
       " mm won't fit between stacked cabinets; at most ", ch_T_max, " mm with these panels (0 = auto)"));
ch_R = ch_T / 2;
ch_zf = cab_z1 + carry_handle_floor;            // tray floor
// Pivot axis: the middle of the folded handle. With the printed dowel and a thin handle (covered drawers) it sits a little
// higher, to leave more of the knuckle under the dowel when the handle is raised (that is the part that carries).
ch_e = ch_dw && (ch_R < 7.5 || carry_handle_floor + 0.3 + ch_R - panel_t < 1.6) ? 0.8 : 0;
// (the dowel's tail lies on the panel, 1.6 mm under its axis: with less, it would be in the panel)
ch_T_least = 2 * (1.6 - 0.8 + panel_t - carry_handle_floor - 0.3);
assert(!carry_handle || !ch_dw || carry_handle_thickness == 0 || ch_T >= min(ch_T_least, ch_T_max) - 1e-6, str("carry handle: carry_handle_thickness ", carry_handle_thickness,
       " mm is too thin for the printed dowels to lie on the panel; at least ", ch_T_least, " mm with these panels (0 = auto)"));
ch_zp = ch_zf + 0.3 + ch_R + ch_e;
ch_hp = ch_zp - ch_ztop;                        // pivot above the top face
ch_P = ch_hp - ch_e + ch_R;                            // how far the folded handle stands above the top face
ch_rs = ch_R + ch_e;                            // knuckle swing radius: its profile stays inside the circle
ch_g = 0.4;                                     // side clearance at each knuckle
ch_ba = 14;                                     // arm width (= the knuckle's length on the pin)
ch_ra = min(ch_R, ch_ba / 2 - 0.5);             // arm edge radius
ch_bi = ch_dw ? 6 : ch_screw ? (ch_snap ? 6 : ch_pin[4] + 6) : 8;   // inner hinge block (thread: a counterbore for the head, then 6 mm)
ch_bo = ch_dw ? 9.9 : ch_screw ? 12 : 8;        // outer hinge block: a screw goes about 9 mm into it, a dowel dw_bo
ch_Rp = ch_dw ? 6 : min(ch_pd / 2 + 4.5, ch_P - ch_hp);     // hinge blocks: dome radius round the pin, no higher than the handle
ch_flank = 6;                                   // the blocks' base runs this much further front and back (sloped flanks)
ch_side = ch_g + ch_bo;                         // beyond each arm: the clearance and the outer block
// Auto width: the handle's whole footprint (arms, outer hinge blocks, and the opening round it in the bottom panel of a
// cabinet on top) stays inside the side walls, and 1 mm clear of the TPU feet that sit over them.
ch_open_e = 1.5;                                // the bottom-panel opening's clearance round the folded handle
ch_x_lim = min(cab_x1 - wt - face_cx - 1, feet || sa_on() ? (cab_x1 - wt + 0.3 - face_cx) - foot_d / 2 - 1 : 1e9);
ch_W_room = 2 * (ch_x_lim - ch_open_e - ch_side);
ch_W = carry_handle_width > 0 ? carry_handle_width : min(2 * ch_ba + 120, ch_W_room);
ch_W_most = 2 * (cab_x1 - wt - face_cx - 2.8 - ch_open_e - ch_side);
assert(!carry_handle || carry_handle_width <= ch_W_most + 1e-6, str("carry handle: carry_handle_width ", carry_handle_width, " mm does not fit between the walls; at most ", ch_W_most, " mm in this cabinet (0 = auto)"));
ch_grip_len = ch_W - 2 * ch_ba;                 // room for the hand
ch_reach = carry_handle_clearance + carry_handle_grip_w / 2 - ch_hp + ch_e;   // pivot to grip centreline
ch_yi = ch_reach - carry_handle_grip_w / 2;     // grip edges in handle coordinates
ch_yo = ch_reach + carry_handle_grip_w / 2;
ch_xo = ch_W / 2;                               // arm outer face, from the centre
ch_xi = ch_W / 2 - ch_ba;                       // arm inner face
// Printed dowel: the knuckle is split round a middle block (four shear planes instead of two: every wall and the dowel see
// about half the load) where the dowels still have room to go in from the middle; one knuckle in narrower cabinets.
// All as x ranges on the left hinge, from the arm's outer face inward.
function dw_kn(two) = two ? [[0, 8.5], [8.9 + dw_mb + 0.4, 17.4 + dw_mb + 0.4]] : [[0, 10]];
function dw_xin(two) = let (k = dw_kn(two)) -ch_xo + k[len(k) - 1][1] + ch_g + ch_bi;       // the inner block's inner face
function dw_shaft(two) = dw_xin(two) + ch_xo + ch_g + dw_bo;                                // from there to the bore's end
function dw_room(two) = -2 * dw_xin(two) - dw_shaft(two) - 2 * dw_tail - 0.8;               // to get one past the other's tail
ch_two = ch_dw && dw_room(true) >= 0;
ch_kn = dw_kn(ch_two);
assert(!carry_handle || !ch_dw || dw_room(ch_two) >= 0,
       str("carry handle: ", -dw_room(ch_two), " mm too narrow between the hinges for the printed dowels to go in; use a wider cabinet or handle, or carry_handle_pin = \"M3 screw\""));
ch_com = (panel_y0 + panel_y1) / 2;             // roughly the cabinet's centre of mass
// Pivot line: over the centre of mass, or up to a few mm in front of it, so that a strip ch_strip wide is left between the
// opening in the bottom panel and the back: that panel's prongs into the back stand in it, the same ones as along the sides.
ch_strip = 6.6;
ch_yp = min(ch_com, back_y0 - ch_strip - 1.5 - 0.6 - ch_yo);     // (1.5: ch_open_e)
ch_y0 = ch_yp - ch_rs - 0.5;                    // front wall of the tray
ch_y1 = ch_yp + ch_yo + 0.6;                    // back wall of the tray
// pin: from the counterbore floor (snap: the screw head's seat on the inner block's inner face; rods: that face) to
// 1 mm short of the outer block's outer face. Snap rods stand ch_pp out of the inner block, for the catch and to grip.
ch_pp = ch_snap ? (ch_screw ? ch_head[1] : 3) : 0;
ch_pin_room = (ch_bi - (ch_screw && !ch_snap ? ch_pin[4] : 0)) + 2 * ch_g + ch_ba + ch_bo - 1;
ch_pin_len = ch_screw ? max([for (l = [12, 16, 20, 25, 30, 35, 40]) if (l <= ch_pin_room - (ch_snap ? 0.5 : 1)) l]) : ch_pin_room + ch_pp;
// shortest screw: thread mode 6 mm into the outer block; snap mode 4 mm of plain pin in it
ch_pin_min = ch_pin_room - ch_bo + 1 + (ch_snap ? 4 : 6);
ch_slot = carry_handle || carry_handle_stack_slot || sa_on() && grid_depth >= 4;      // (stack_any: a cabinet below could have a handle)

ch_rect = [face_cx - ch_xo - ch_side, face_cx + ch_xo + ch_side, ch_y0, ch_y1];
// The opening in the bottom panel of a cabinet stacked on this one: one rounded rectangle round the folded handle and
// its hinge blocks, right through the panel.
ch_open_rect = [face_cx - ch_xo - ch_side - ch_open_e, face_cx + ch_xo + ch_side + ch_open_e,
                min(ch_y0, ch_yp - ch_Rp - ch_flank) - ch_open_e, ch_y1 + ch_open_e];
if (carry_handle) {
    if (ch_rect[0] < panel_x0 + 14.5 || ch_rect[1] > panel_x1 - 14.5) echo("WARNING carry handle: hinge blocks are closer than 15 mm to the panel's side edge");
    if (ch_rect[3] > back_y0 - 1) echo("WARNING carry handle: tray runs into the back panel sockets; reduce carry_handle_clearance");
    if (ch_rect[2] < panel_y0 + 15) echo("WARNING carry handle: tray reaches the front of the panel; the grid is too shallow for this handle");
    if (ch_T > ch_T_max + eps) echo(str("WARNING carry handle: ", ch_T, " mm thick, but only ", ch_T_max, " fits under a cabinet stacked on top"));
    if (carry_handle_grip_w < ch_T + 2) echo("WARNING carry handle: grip narrower than it is thick; raise carry_handle_grip_w");
    if (ch_grip_len < 115) echo(str("WARNING carry handle: only ", ch_grip_len, " mm of grip; a hand needs about 115 (NIOSH), a gloved hand more"));
    if (ch_Rp < ch_pd / 2 + 2.5) echo("WARNING carry handle: hinge blocks are thin round the pin; use a thinner pin or a thicker handle");
    echo(str("carry handle: ", ch_T, " mm thick, ", carry_handle_grip_w, " mm grip, ", ch_grip_len, " mm for the hand, ",
             carry_handle_clearance, " mm under it; folded it stands ", ch_P, " mm proud of the top"));
    if (ch_screw && ch_pin_len < ch_pin_min) echo("WARNING carry handle: no standard screw length reaches far enough into the outer hinge block");
    if (ch_dw) echo(str("carry handle: hinge dowels are printed (2 x part ch_dowel), ", 2 * (dw_rb - carry_handle_dowel_fit), " mm, ",
                        ch_two ? "two knuckles" : "one knuckle", " per hinge"));
    else echo(ch_screw ? str("carry handle: hinge pins are 2 × ", carry_handle_pin, " × ", ch_pin_len, " mm socket head (ISO 4762); any length from ",
                        ceil(ch_pin_min), " to ", floor(ch_pin_room - (ch_snap ? 0.5 : 1)), " mm works",
                        ch_snap ? " (used as a plain pin, held by the printed catch: no thread needed)" : "")
                  : str("carry handle: hinge pins are 2 × ", carry_handle_pin, " cut to ", ch_pin_len, " mm",
                        ch_snap ? str(" (-0.5 / +0.3; it stands ", ch_pp, " mm out of the inner block, held there by the printed catch)") : ""));
}
// the opening a folded handle needs in the bottom panel of a cabinet on top must leave the back strip (back-panel clip
// sockets) and a front strip whole
assert(!ch_slot || (ch_open_rect[3] <= back_y0 - 3 && ch_open_rect[2] >= panel_y0 + 10),
       str("carry handle: too long for a ", grid_depth, "-deep cabinet (its opening in a stacked cabinet's bottom panel would cut the panel's ",
           ch_open_rect[3] > back_y0 - 3 ? "back" : "front", " edge); lower carry_handle_clearance or carry_handle_grip_w"));
// ---------------------------------------------------------------- carry handle
// Handle frame: origin on the pivot axis, centred left to right; folded, it lies along +Y with its faces at z = ±ch_R.

// Edge-rounding tool: round on top, 45° underneath, so the handle prints flat without supports.
// The same in 2D, in a (y, z) plane: round on top, 45° below to a flat at z = -r
// A hole in a (y, z) plane with a 45° roof, so it prints without support lying flat
module ch_hole2d(d) hull() { circle(d = d, $fn = 32); translate([-0.01, d / 2 * sqrt(2) - 0.01]) square(0.02); }
// A prism along +X, from x0 to x1, of a 2D profile drawn in the (y, z) plane
module ch_x(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();

// Arms and grip are one body, swept round the outline of the U in plan (ch_u_pts), so nothing meets at an edge:
//   FINGER SIDE of the grip: a broad, shallow oval across the grip (the load spreads over nearly its whole thickness, not
//   just the crest of a round), with no radius under about a third of the thickness. Along the grip it is gently crowned:
//   lowest in the middle, 1.5 mm higher 42 mm out, then it sweeps down into the arms in 17 x 13 mm curves. The middle and
//   ring fingers take the load first, and the index and little finger rest in a curve, not against a corner.
//   No finger grooves: they only fit one size of hand.
//   PALM SIDE: fully rounded. ARMS: rounded edges, 10 mm outer corners.
//   Underneath, every edge turns into a 45° bevel to the bed, so it prints flat without supports.
// It all stays inside the straight outline the tray is cut to (ch_u_2d): any handle fits any top panel of the same size.
ch_crown = 1.5;                                 // the finger side's rise ...
ch_crown_x = 42;                                // ... this far from the middle: half of four fingers
ch_fil = [17, 13];                              // finger side to arm: the curve's length along the grip, and along the arm
ch_rout = max(10, ch_R + 0.3);                  // the U's outer corners
ch_ra2 = min(ch_ra, ch_R - 0.055);
ch_rf = ch_ra2 + 0.3;                           // the arms' front corners, in plan
// Edge shapes [depth over the top edge, depth over the bed edge, height, exponent above, exponent below]: 2 = round, more = fuller
ch_e_arm = [ch_ra2, ch_ra2, ch_ra2, 2, 2];
ch_e_palm = [ch_R, ch_R, ch_R, 2, 2];
ch_e_fing = [0.9 * ch_R, ch_R, ch_R, 2.5, 2.2];
// how far an edge of shape e stands back at height z; below, no flatter than 45°
function ch_se(a, b, n, h) = h <= 0 ? 0 : a * (1 - pow(max(0, 1 - pow(min(1, h / b), n)), 1 / n));
function ch_z45(a, b, n, lo = 0, hi = 1, i = 0) = i > 24 ? lo * b : let (m = (lo + hi) / 2)   // where the slope reaches 45°
    (a / b * pow(m, n - 1) * pow(1 - pow(m, n), 1 / n - 1) < 1 ? ch_z45(a, b, n, m, hi, i + 1) : ch_z45(a, b, n, lo, m, i + 1));
function ch_inset(e, z45, z) = z >= 0 ? ch_se(e[0], e[2], e[3], z - (ch_R - e[2]))
    : let (h = -z - (ch_R - e[2])) h <= z45 ? ch_se(e[1], e[2], e[4], h) : ch_se(e[1], e[2], e[4], z45) + h - z45;
// the finger side in plan, |x| = u from the middle
function ch_yf(u) = let (t = max(0, u - (ch_xi - ch_fil[0])) / ch_fil[0])
    ch_yi + ch_crown * pow(u / ch_crown_x, 2) - ch_fil[1] * (1 - sqrt(max(0, 1 - t * t)));
// half the outline, from the middle of the finger side round the arm to the middle of the palm side: [x, y, normal x, y, edge]
function ch_half() = let (x0 = ch_xi - ch_fil[0], y1 = ch_yf(ch_xi), sm = function (t) t * t * (3 - 2 * t),
               mix = function (a, b, t) a * (1 - t) + b * t, n = 24)
    concat([for (i = [0 : 15]) let (x = x0 * i / 16, d = 2 * ch_crown * x / pow(ch_crown_x, 2), l = norm([d, 1])) [x, ch_yf(x), d / l, -1 / l, ch_e_fing]],
           [for (i = [0 : n]) let (a = 90 * i / n, x = x0 + ch_fil[0] * sin(a), c = 2 * ch_crown * x / pow(ch_crown_x, 2),
                                   // tangent (cos, crown slope x cos - drop): its normal points off the grip, to the fingers
                                   tx = ch_fil[0] * cos(a), ty = c * ch_fil[0] * cos(a) - ch_fil[1] * sin(a), l = norm([tx, ty]))
               [x, ch_yf(x), ty / l, -tx / l, mix(ch_e_fing, ch_e_arm, sm(i / n))]],
           ch_dw ? dw_foot_out : concat(ch_arc(ch_xi + ch_rf, ch_ra + ch_rf, ch_rf, 180, 270, 6, ch_e_arm, ch_e_arm),
                                        ch_arc(ch_xo - ch_rf, ch_ra + ch_rf, ch_rf, 270, 360, 6, ch_e_arm, ch_e_arm)),
           ch_arc(ch_xo - ch_rout, ch_yo - ch_rout, ch_rout, 0, 90, 20, ch_e_arm, ch_e_palm),
           [[0, ch_yo, 0, 1, ch_e_palm]]);
// an arc of the outline: convex, or (ch_arc_in) an inside corner's fillet
function ch_arc_in(x, y, r, a0, a1, n, e) = [for (i = [0 : n]) let (a = a0 + (a1 - a0) * i / n) [x + r * cos(a), y + r * sin(a), -cos(a), -sin(a), e]];
function ch_arc(x, y, r, a0, a1, n, e0, e1) = [for (i = [0 : n]) let (t = i / n, a = a0 + (a1 - a0) * t, s = t * t * (3 - 2 * t))
    [x + r * cos(a), y + r * sin(a), cos(a), sin(a), e0 * (1 - s) + e1 * s]];
function ch_u_pts(h) = concat(h, [for (i = [len(h) - 2 : -1 : 1]) let (p = h[i]) [-p[0], p[1], -p[2], p[3], p[4]]]);
module ch_body() {
    m = 13;                                     // rings, close together where the edges curve most (none level with the hinge circles' points)
    zs = concat([-ch_R - 0.35], [for (k = [-m : m]) ch_R * sin(90 * k / m)]);   // (the first is below the bed: cut off flat)
    u = ch_u_pts(ch_half()); n = len(u); r = len(zs);
    z45 = [for (p = u) ch_z45(p[4][1], p[4][2], p[4][4])];
    polyhedron(convexity = 6,
        points = [for (z = zs, i = [0 : n - 1]) let (p = u[i], d = ch_inset(p[4], z45[i], max(z, -ch_R))) [p[0] - p[2] * d, p[1] - p[3] * d, z]],
        faces = concat([[for (i = [0 : n - 1]) i], [for (i = [n - 1 : -1 : 0]) (r - 1) * n + i]],
            [for (k = [0 : r - 2], i = [0 : n - 1], h = [0, 1]) let (a = k * n + i, b = k * n + (i + 1) % n)
                h == 0 ? [a, a + n, b + n] : [a, b + n, b]]));
}
// Knuckles: round about the pivot, as thick as the grip; the lower front quarter is a 45° chamfer from the bed line to
// the front, so it prints without support and still swings inside its circle.
module ch_knuckle2d() intersection() {
    circle(r = ch_R, $fn = 64);
    rotate(45) translate([-ch_R / sqrt(2), -2 * ch_R]) square([3 * ch_R, 4 * ch_R]);   // keeps y + z >= -R
}
module ch_knuckle() ch_x(-ch_xo + 0.03, -ch_xi - 0.03) hull() { ch_knuckle2d(); translate([ch_R + 2, 0]) ch_knuckle2d(); }

// Each piece is first stretched a little below the bed (by a different amount, so no two share a plane), then the
// whole is cut flat at the bed: one clean bottom face.
module ch_down(d) hull() { children(); translate([0, 0, -d]) children(); }
module carry_handle() if (ch_dw) dw_handle(); else difference() {
    intersection() {
        union() {
            ch_body();
            for (m = [0, 1]) mirror([m, 0, 0]) ch_down(0.45) ch_knuckle();
        }
        translate([-ch_W, -ch_W, -ch_R]) cube([2 * ch_W, 2 * ch_W, 2 * ch_R + 1]);
    }
    for (m = [0, 1]) mirror([m, 0, 0]) ch_x(-ch_xo - 1, -ch_xi + 1) ch_hole2d(ch_pin[1]);
}

// Tray in the top panel: a U-shaped channel just where the folded handle lies (arms, grip, and a 45° corner between them
// for the grip's curves), so the middle of the U stays full panel thickness. That island stiffens the panel and carries the inner hinge
// blocks. The knuckles stay inside a circle of ch_R round the pin, so they swing in the room the folded handle takes.
module ch_gusset_2d(e) offset(delta = e) hull()
    for (p = [[-ch_xi - 3, ch_yi - 10], [-ch_xi - 3, ch_yi + 3], [-ch_xi + 10, ch_yi + 3]]) translate(p) circle(r = 2.5, $fn = 24);
module ch_u_2d(e) union() {                     // the folded handle's footprint, grown by e (handle frame, y from the pivot)
    for (m = [0, 1]) mirror([m, 0]) {
        translate([-ch_xo - min(e, ch_g), -ch_rs - e]) square([ch_ba + 2 * min(e, ch_g), ch_yo + ch_rs + 2 * e]);
        ch_gusset_2d(e);
    }
    translate([-ch_xo - e, ch_yi - e]) square([ch_W + 2 * e, carry_handle_grip_w + 2 * e]);
}
module ch_tray_cut() if (ch_dw) dw_tray_cut(); else translate([face_cx, ch_yp, ch_zf]) linear_extrude(panel_t + 1) intersection() {
    ch_u_2d(0.5);
    // square ends at the front (the hinge blocks sit there), rounded at the back
    translate([-ch_xo - ch_g, ch_y0 - ch_yp - 5]) offset(r = 4) offset(delta = -4) square([ch_W + 2 * ch_g, ch_y1 - ch_y0 + 5]);
}

// Hinge blocks on the top face: an outer one beyond each arm and an inner one beside it, domed round the pin.
// They reach 0.5 mm down into the panel to fuse with it, and stay 0.3 mm off the faces that border the tray (the outer
// block's arm side, both sides of the inner one), so no face of theirs lies in a face of the panel.
module ch_blocks() if (ch_dw) dw_blocks(); else translate([face_cx, ch_yp, 0]) for (m = [0, 1]) mirror([m, 0, 0])
    for (b = [[-ch_xo - ch_g - ch_bo, -ch_xo - ch_g - 0.3], [-ch_xi + ch_g + 0.3, -ch_xi + ch_g + ch_bi - 0.3]])
        ch_x(b[0], b[1]) intersection() {
            hull() {
                translate([-ch_Rp - ch_flank, ch_ztop - 0.5]) square([2 * (ch_Rp + ch_flank), 0.01]);
                translate([0, ch_zp]) circle(r = ch_Rp, $fn = 48);
            }
            translate([-ch_Rp - ch_flank - 1, ch_ztop - 0.5]) square([2 * (ch_Rp + ch_flank) + 2, 100]);
        }
// Pin holes: threaded (screws) or snug (rods) in the outer block, clearance through the knuckle gap and inner block,
// and a counterbore for a screw head in the inner block's inner face.
module ch_bores() if (ch_dw) dw_bores(); else translate([face_cx, ch_yp, ch_zp]) for (m = [0, 1]) mirror([m, 0, 0]) {
    xb = -ch_xi + ch_g + ch_bi;                 // the inner block's inner face
    xe = -ch_xo - ch_g - ch_bo;                 // the outer block's outer face
    // round, not teardrops: lifting presses the pin up into their tops, which print as short bridges
    if (ch_snap) {
        // a snug blind bore in the outer block (screws: plain pins, no thread), clearance through the knuckle gap and the
        // inner block (rods: snug all the way); a small hole through the outer block's end to push a pin out
        ch_x(xe + 1, -ch_xo - ch_g + eps) circle(d = ch_screw ? ch_pd + 0.2 : ch_pin[2], $fn = 32);
        ch_x(-ch_xo - ch_g - eps, xb + 1) circle(d = ch_screw ? ch_pin[1] : ch_pin[2], $fn = 32);
        ch_x(xe - 0.3, xe + 1 + eps) circle(d = ch_pd - 0.8, $fn = 24);
    } else if (ch_screw) {
        ch_x(-ch_xo - ch_g - ch_bo + 1, -ch_xo - ch_g + eps) circle(d = ch_pin[2], $fn = 32);
        ch_x(-ch_xo - ch_g - eps, xb + 1) circle(d = ch_pin[1], $fn = 32);
        ch_x(xb - ch_pin[4], xb + 1) circle(d = ch_pin[3], $fn = 32);
    } else ch_x(-ch_xo - ch_g - ch_bo + 1, xb + 1) circle(d = ch_pin[2], $fn = 32);
}
// Where the pin sits low (covered drawers), a groove in the panel's middle lets the screw (or rod) and a hex key go in
// level with the pin: from each inner block's inner face, as long as the pin plus 10 mm, deep enough to clear the head.
ch_head_r = ch_snap ? (ch_screw ? ch_head[0] / 2 + 0.25 : ch_pin[2] / 2 + 0.1) : (ch_screw ? ch_pin[3] : ch_pin[2]) / 2;
ch_groove = ch_zp - ch_head_r - 0.4 < ch_ztop + 0.01;
module ch_access_cut() if (ch_dw) { if (dw_groove) dw_groove_cut(); } else if (ch_groove) translate([face_cx, ch_yp, 0]) for (m = [0, 1]) mirror([m, 0, 0]) {
    xb = -ch_xi + ch_g + ch_bi;
    translate([xb - 0.5, -ch_head_r - 0.5, ch_zp - ch_head_r - 0.4]) cube([ch_pin_len + 10.5, 2 * ch_head_r + 1, panel_t]);
}

// Pin catch (snap): a tongue beside each pin's entry, on the front side of the pin, lying along its path toward the
// middle of the panel. It stands on the bed and rises through the panel, cut free of it by a slot right through, joined
// to it only at its root (toward the middle), and flexes sideways (in the layer plane: each layer is the whole beam). A
// barb on its free end reaches ch_lk_ov over the back of the screw head (or the rod's end): the head runs up the barb's
// 45° ramp on the way in, pushing the tongue ch_lk_d aside, and the barb springs back behind it. Pulling the pin back
// out loads the barb's square face along the tongue, and off-centre toward the pin, which bends the tongue's tip toward
// the pin: the harder the pull, the tighter it holds. To release: push the tongue away from the pin with the hex key's tip.
// 2D in handle coordinates: x along the pin (left hinge; the right one is its mirror image), y from the pivot line.
ch_lk_xb = -ch_xi + ch_g + ch_bi;               // the inner block's inner face (where the head seats)
ch_lk_xc = ch_lk_xb + ch_pp + 0.3;              // the barb's catch face = the tongue's free end
ch_lk_rc = ch_screw ? ch_head[0] / 2 : ch_pd / 2;   // what the barb holds: the head's (or rod's) radius
ch_lk_ov = min(0.9, ch_rc_ov_max());            // how far the barb reaches over it
function ch_rc_ov_max() = (ch_screw ? ch_head[0] / 2 : ch_pd / 2) - 0.05;
ch_lk_edge = ch_lk_rc - ch_lk_ov;               // the barb's edge, from the pin's axis
ch_lk_yi = ch_head_r + 0.6;                     // the tongue's inner face (beyond the access groove, when there is one)
ch_lk_t = 1.2;                                  // tongue thickness (the way it flexes)
ch_lk_bx = 1.5;                                 // barb: square part, along the pin
ch_lk_bp = ch_lk_yi - ch_lk_edge;               // barb: how far it stands off the tongue
ch_lk_d = ch_lk_ov + 0.25;                      // deflection to let the head by
ch_lk_gi = 0.6;                                 // slot round the tongue
ch_lk_go = ch_lk_d + 0.5;                       // slot on the side it flexes into
ch_lk_L = min(16, -ch_lk_xc - ch_lk_gi - 2);    // tongue length, free end to root (both tongues fit in the middle)
ch_lk_z1 = max(ch_zp + 1.6, ch_ztop + 1);       // tongue top
if (carry_handle && ch_snap) {
    assert(ch_lk_L >= 10, str("carry handle: only ", ch_lk_L, " mm between the hinges for the pin catches (10 needed); widen the handle or use carry_handle_pin_lock = \"thread\""));
    echo(str("carry handle pin catch: tongue ", ch_lk_L, " × ", ch_lk_t, " mm, barb over the ", ch_screw ? "head" : "rod end", " by ", ch_lk_ov,
             " mm; strain at ", ch_lk_d, " mm deflection ", round(1000 * 3 * ch_lk_d * ch_lk_t / (2 * ch_lk_L * ch_lk_L)) / 10, " %"));
}
module ch_lk_tongue_2d() {
    translate([ch_lk_xc, -ch_lk_yi - ch_lk_t]) square([ch_lk_L + 0.5, ch_lk_t]);
    polygon([[ch_lk_xc, -ch_lk_yi - 0.01], [ch_lk_xc, -ch_lk_edge], [ch_lk_xc + ch_lk_bx, -ch_lk_edge],
             [ch_lk_xc + ch_lk_bx + ch_lk_bp, -ch_lk_yi - 0.01]]);
}
module ch_lk_slot_2d() intersection() {
    union() {
        offset(delta = ch_lk_gi) ch_lk_tongue_2d();
        translate([ch_lk_xc - ch_lk_gi, -ch_lk_yi - ch_lk_t - ch_lk_go]) square([ch_lk_L + ch_lk_gi, ch_lk_go + 0.01]);
    }
    translate([ch_lk_xc - 5, -50]) square([ch_lk_L + 5, 100]);
}
module ch_lk_on() translate([face_cx, ch_yp, 0]) for (m = [0, 1]) mirror([m, 0, 0]) children();
module ch_catch_cut() if (ch_snap) ch_lk_on() translate([0, 0, cab_z1 - 1]) linear_extrude(panel_t + 2) ch_lk_slot_2d();
module ch_catch_add() if (ch_snap) ch_lk_on() translate([0, 0, cab_z1]) linear_extrude(ch_lk_z1 - cab_z1) ch_lk_tongue_2d();

// ---------------------------------------------------------------- printed hinge dowel
// Left hinge, handle frame (x along the pin, y from the pivot line, z from the axis); the right hinge is its mirror image,
// and the dowel is the same front to back, so both dowels are one part. s = x - dw_xin runs inward from the inner block.
//   DOWEL: a solid D shaft that carries the load, then a spring tail: two arms side by side with a hook on the outside of
//   each. The hooks ride over two lips beyond the inner block (each arm bends in about 1.3 mm) and spring out behind them.
//   Pinch the two pads at the cradle's nose together and pull to take it out. The arms touch before they can
//   overbend, bend in their layers, and are part of the small part: a broken one costs a dowel, not a panel.
//   It only goes in shaft first and flat side up: the bores are D-shaped and the tail's square corners don't fit them.
//   HANDLE: each arm ends in a foot with two knuckles, one either side of a middle block (dw_kn).
dw_x = dw_xin(ch_two);                          // s = 0: the inner block's inner face
dw_L = dw_shaft(ch_two);                        // bore length: the shaft is 0.3 shorter
dw_aw = 3.8;                                    // the tail's half width (its corners stand 1 mm outside the bore: the stop)
dw_at = 1.5;                                    // arm thickness, the way it bends
dw_s0 = 1.6;                                    // the arms start here
dw_sh = 17;                                     // the hooks' catch face
dw_hk = 1.45;                                   // the hooks stand this far off the arms
dw_pw = 6.6;                                    // half width over the finger pads
dw_lip = dw_aw + 0.25;                          // half the gap between the lips
dw_zl = -1.6;                                   // the tail's underside, above the panel
dw_ys = 9.3;                                    // the foot's slots end here
dw_zt = min(6.2, ch_R - ch_e);                  // top of the hinge blocks, above the axis: no higher than the folded handle
dw_ov = dw_aw + dw_hk - dw_lip;                 // hook over lip, each side
dw_groove = ch_zp - dw_rb - 0.4 < ch_ztop + 0.01;
if (carry_handle && ch_dw) {
    d = dw_ov + 0.1; l = dw_sh - 0.5 - dw_s0 - 0.6;
    echo(str("carry handle dowel catch: ", dw_ov, " mm of hook over each lip; arm strain ", round(1000 * 1.5 * dw_at * d / (l * l)) / 10, " % at ", d, " mm"));
}
module dw_print() rotate([180, 0, 0]) translate([0, 0, -dw_hf]) children();
module dw_shaft_2d(r, e = 0) offset(delta = -e) intersection() {
    circle(r = r, $fn = 96);
    translate([-r - 1, -r - 1]) square([2 * r + 2, r + 1 + dw_hf]);
}
// internal slits (0.15 mm, closed in) make the slicer lay two walls either side of them, so the part prints solid there at
// any infill setting. They run along the load, so they cost no strength.
dw_slit = 0.15;
module ch_dowel(fit = carry_handle_dowel_fit, marks = 0) difference() {
    r = dw_rb - fit;
    union() {
        // shaft: chamfered tip, 0.3 short of the bore's end
        hull() {
            ch_x(-dw_L + 0.3, -dw_L + 0.31) dw_shaft_2d(r, 1.2);
            ch_x(-dw_L + 1.5, 0.5) dw_shaft_2d(r);
        }
        dw_tail_solid();
    }
    for (y = [-1.15, 1.15]) translate([-dw_L + 2.6, y - dw_slit / 2, -r + 1.4]) cube([dw_L - 2.6 - 0.5, dw_slit, r + dw_hf - 1.4 - 0.8]);
    // coupon fits: 1 to 3 dots in the tail's root, on the side that prints on top
    if (marks > 0) for (i = [0 : marks - 1]) translate([0.75, (i - (marks - 1) / 2) * 2, dw_zl - 1]) cylinder(d = 1, h = 1.5, $fn = 16);
}
module dw_tail_2d() difference() {
    union() {
    translate([0, -dw_aw]) square([1.5, 2 * dw_aw]);          // square corners: they stop against the inner block
    offset(r = 0.4, $fn = 16) offset(delta = -0.4) union() {
        translate([0, -dw_aw]) square([dw_tail, 2 * dw_aw]);
        for (m = [0, 1]) mirror([0, m]) {
            // hook: 40° ramp toward the shaft, square behind
            polygon([[dw_sh - 1.2 - dw_hk / tan(40), dw_aw - 0.5], [dw_sh - 1.2 - dw_hk / tan(40), dw_aw], [dw_sh - 1.2, dw_aw + dw_hk], [dw_sh, dw_aw + dw_hk], [dw_sh, dw_aw - 0.5]]);
            // finger pad: fills the cradle's mouth and carries on its nose; wider at the end, so a pinch pulls too
            polygon([[dw_ce - 0.4, dw_aw - 0.5], [dw_ce - 0.4, dw_aw], [dw_ce + 0.4, dw_aw + 0.8], [dw_ce + 0.4, dw_pw - 0.6], each [for (a = [90 : -15 : 0]) [dw_tail - 1.2 + 1.2 * cos(a), dw_pw - 1.2 + 1.2 * sin(a)]], [dw_tail, dw_aw - 0.5]]);
        }
    }
    }
    // the gap between the arms: wide enough to free the hooks when the ends are pinched together, not to overbend them
    let (g = dw_aw - dw_at) translate([dw_s0, -g]) offset(r = 0.9, $fn = 24) offset(delta = -0.9) square([dw_tail + 5, 2 * g]);
}
module dw_tail_solid() {                        // (first and last layer 0.2 in, all round)
    translate([0, 0, dw_zl]) linear_extrude(dw_hf - dw_zl) offset(delta = -0.2) dw_tail_2d();
    translate([0, 0, dw_zl + 0.2]) linear_extrude(dw_hf - dw_zl - 0.4) dw_tail_2d();
}
// Bores: one D through all the blocks, a small hole on through the outer block's end (to push out a broken dowel).
// (its shoulders sit 0.15 higher than the round part, so a lift presses the dowel's flat on the roof, not its edges)
module dw_bore_2d() intersection() { hull() for (z = [0, 0.15]) translate([0, z]) circle(r = dw_rb, $fn = 96); translate([-5, -5]) square([10, 5 + dw_roof]); }
module dw_on() translate([face_cx, ch_yp, ch_zp]) for (m = [0, 1]) mirror([m, 0, 0]) children();
module dw_bores() dw_on() {
    ch_x(dw_x - dw_L, dw_x + 0.01) dw_bore_2d();
    ch_x(-ch_xo - ch_g - ch_bo - 1, dw_x - dw_L + 0.01) circle(d = 2.4, $fn = 24);
}
// The way in: a groove in the panel's middle where the dowel sits low, right across between the two inner blocks.
module dw_groove_cut() translate([face_cx, ch_yp, ch_zp]) ch_x(dw_x, -dw_x) {
    polygon(concat([for (a = [180 : 15 : 360]) (dw_rb + 0.2) * [cos(a), sin(a)] - [0, 0.2]], [[dw_rb + 0.2, 10], [-dw_rb - 0.2, 10]]));
    let (z = ch_ztop - ch_zp, w = sqrt(max(0, pow(dw_rb + 0.2, 2) - pow(z + 0.2, 2)))) if (z < 0)          // edges broken
        polygon([[-w - 0.6, z + 0.1], [-w + 0.1, z - 0.6], [w - 0.1, z - 0.6], [w + 0.6, z + 0.1]]);
}
// Hinge blocks: domed, as high as the folded handle, with broad feet front and back and rounded rims; x ranges on the left hinge.
dw_mid = [-ch_xo + 8.5 + ch_g, -ch_xo + 8.5 + ch_g + dw_mb];
module dw_block_2d(yr, e = 0) intersection() {
    hull() {                                    // (the rounding e takes little off the toes: a lift loads the front ones most)
        for (y = [-2.5, min(2.5, yr - 5.5)]) translate([y, 0]) circle(r = dw_zt - e, $fn = 64);
        translate([-12 + 0.3 * e, ch_ztop - 2.5 - ch_zp]) square([12 + yr - 0.6 * e, 1.5]);
    }
    translate([-20, ch_ztop - 0.8 - ch_zp]) square([40, 40]);
}
// (rim rounded all round: rx along the pin by rz deep at each end; quarter ellipses, so the roof over the bore stays thick)
module dw_block(x0, x1, yr, a = [1.5, 1], b = [1.5, 1]) hull() for (i = [0 : 7]) let (t = 90 * i / 7)
    ch_x(x0 + a[0] * (1 - sin(t)), x1 - b[0] * (1 - sin(t))) dw_block_2d(yr, a[1] * (1 - cos(t)));
// [x0, x1, rear edge of the foot, [slits]] of each block
dw_blk = let (xo = -ch_xo - ch_g, m = (dw_mid[0] + dw_mid[1]) / 2, i = dw_x - ch_bi / 2 + 0.15) concat(
    [[xo - ch_bo, xo - 0.3, 12, [xo - 2.4, xo - 4.6]]],
    ch_two ? [[dw_mid[0] + 0.3, dw_mid[1] - 0.3, 8.3, [m - 1.07, m + 1.07]]] : [],
    [[dw_x - ch_bi + 0.3, dw_x, ch_two ? 12 : 8.3, [i - 0.95, i + 0.95]]]);
// the blocks' slits, on down through the panel under them (1 mm above its underside), so each block stands on solid ribs
module dw_slits() dw_on() for (b = dw_blk, x = b[3]) ch_x(x - dw_slit / 2, x + dw_slit / 2) difference() {
    union() {
        offset(delta = -1) dw_block_2d(b[2]);
        // (reinforced: they stop just behind the tray's front wall, where the ribs across the panel take over)
        translate([rf_on ? rf_y1 : -13.5, cab_z1 + 1 - ch_zp]) square([b[2] - 1 - (rf_on ? rf_y1 : -13.5), panel_t - 2]);
        translate([rf_on ? rf_y1 : -9, cab_z1 + 1 - ch_zp]) square([b[2] - 2.5 - (rf_on ? rf_y1 : -9), panel_t]);
    }
    offset(delta = 1) dw_bore_2d();
}
// Reinforcement. A lift bends the panel hardest across the strip in front of the tray: the two hinges pull up well inside
// the wall clips, and the tray leaves only a thin floor behind that strip. Slits running left to right (along the pull, so
// they cost nothing) make that strip solid from the middle block's root out to the clip sockets.
rf_on = carry_handle_reinforce && carry_handle && ch_dw;
rf_y1 = -ch_rs;                     // front end of the hinge blocks' own slits under the top face (handle frame)
rf_n = 8;                                       // slits, front to back
rf_p = 1.9;                                     // pitch: four walls between two slits
function rf_y(k) = -ch_rs - 0.5 - 1.8 - rf_p * k;
// With much room for the hand, 4 units deep, they reach the room of the lock's spring. Over that room lie the threads that are its roof, and a slit across them would cut them off in the air: there is none there, nor within 0.8 of it
function rf_spring() = lk_sp_on() ? max([for (l = sl_d_neg, p = l[2], q = p) q[1]]) + 0.8 : -1000;
function rf_clear(k) = ch_yp + rf_y(k) > rf_spring();
module rf_slits() if (rf_on) {
    rf_slits_of([for (k = [0 : rf_n - 1]) if (rf_clear(k)) k]);
    let (L = [for (k = [0 : rf_n - 1]) if (!rf_clear(k)) k]) if (len(L) > 0) difference() { rf_slits_of(L); translate([sl_am, 0, -500]) linear_extrude(1000) offset(delta = 0.8) for (l = sl_d_neg, p = l[2]) polygon(p); }
}
module rf_slits_of(L) dw_on() for (k = L) let (y = rf_y(k),
        xo = -(min(cab_x1 - wt - 0.3 - face_cx - 1.9 - (xt_on ? 5.0 : 0), ch_xo + ch_side + 6)), xi = dw_x + 8 - 1.2 * k) {
    translate([xo, y - dw_slit / 2, cab_z1 + 1 - ch_zp]) cube([xi - xo, dw_slit, panel_t - 2]);
    // under the blocks' front feet there is no top skin: the first slit goes on up into them
    if (k == 0) for (b = dw_blk) translate([b[0] + 1, y - dw_slit / 2, cab_z1 + 1 - ch_zp]) cube([b[1] - b[0] - 2, dw_slit, panel_t - 0.6]);
}
rf_r = rf_on ? 1.2 : 0;                         // rounds in the tray's front corners: as large as they can be without bringing the panel any closer to the knuckles (their ends are chamfered)
module dw_blocks() dw_on() {
    for (i = [0 : len(dw_blk) - 2]) let (b = dw_blk[i]) dw_block(b[0], b[1], b[2], i == 0 ? [2.8, 2.4] : [1.5, 1]);
    dw_cradle();
}
// Inner block and cradle, one swept body: the block's dome runs on inward round the dowel's tail and narrows to a blunt
// round nose, where only the two finger pads look out. A straight slot runs along its top, as wide as the gap between the
// lips: the dowel is laid in from above (a roof is not possible: the other dowel's tail leaves no room to thread it in from
// the end). The slot's walls lean over the hooks at 45° and hide them.
dw_ce = dw_sh + 2.8;                            // the cradle's end
dw_cp = 2.7;                                    // the hooks' pockets: straight up to here (0.4 over the dowel's flat), then 45° in to the slot
dw_cs = [for (i = [0 : 40]) dw_ce * sin(90 * i / 40)];
function dw_cw(s, y0) = 7.8 + (y0 - 7.8) * pow(max(0, 1 - pow(s / dw_ce, 3.4)), 0.6);                  // half width at the panel
function dw_cr(s) = dw_zt - 1.3 * (1 - pow(max(0, 1 - pow(s / dw_ce, 4)), 0.5));                       // height above the axis
// one side of a cross-section: up the foot's slope, tangent onto a round of radius r about y = c, to its top
function dw_cside(w, c, r) = let (zb = ch_ztop - 1 - ch_zp, f = atan2(zb, w - c), t = f + acos(r / norm([w - c, zb])))
    let (p = [c + r * cos(t), r * sin(t)])
    concat([[w, zb - 0.6]], [for (i = [0 : 7]) [w, zb] + (p - [w, zb]) * i / 8], [for (i = [0 : 12]) let (a = t + (90 - t) * i / 12) [c + r * cos(a), r * sin(a)]]);
function dw_csec(w0, w1, r) = let (l = dw_cside(w0, 2.5, r), k = dw_cside(w1, min(2.5, dw_blk[len(dw_blk) - 1][2] - 5.5), r), n = len(l))
    concat([for (p = l) [-p[0], p[1]]], [for (i = [n - 1 : -1 : 0]) k[i]]);
module dw_cradle() {
    b = dw_blk[len(dw_blk) - 1];
    q = concat([for (i = [7 : -1 : 0]) let (t = 90 * i / 7, e = 1 - cos(t)) [b[0] + 1.5 * (1 - sin(t)), dw_csec(12 - 0.3 * e, b[2] - 0.3 * e, dw_zt - e)]],
               [for (s = dw_cs) [dw_x + s, dw_csec(dw_cw(s, 12), dw_cw(s, b[2]), dw_cr(s))]]);
    dw_sweep(q);
}
// body through the cross-sections q = [[x, [[y, z], ...]], ...]
module dw_sweep(q) {
    n = len(q[0][1]); m = len(q);
    polyhedron([for (k = q, p = k[1]) [k[0], p[0], p[1]]],
        concat([[for (i = [n - 1 : -1 : 0]) i], [for (i = [0 : n - 1]) (m - 1) * n + i]],
               [for (j = [0 : m - 2], i = [0 : n - 1], h = [0, 1]) let (u = j * n, v = u + n, i1 = (i + 1) % n) h == 0 ? [u + i, u + i1, v + i1] : [u + i, v + i1, v + i]]));
}
module dw_block_cuts() {
    dw_slits();
    rf_slits();
    dw_groove_cut();
    dw_on() {
        // room for the hooks, up to the lips
        ch_x(dw_x, dw_x + dw_sh + 0.3) polygon(concat([[-5.8, -10], [-5.8, dw_cp], [-dw_lip, dw_cp + 5.8 - dw_lip]], [[dw_lip, dw_cp + 5.8 - dw_lip], [5.8, dw_cp], [5.8, -10]]));
        translate([dw_x, 0, -10]) linear_extrude(20) {
            translate([0, -dw_lip]) square([dw_sh + 5, 2 * dw_lip]);            // the slot: the tail's way between the lips
            polygon([[dw_sh + 1.6, 0], [dw_sh + 1.6, dw_lip], [dw_sh + 3.2, dw_lip + 1.6], [dw_sh + 3.2, -dw_lip - 1.6], [dw_sh + 1.6, -dw_lip]]);   // lead-in
        }
        // the slot's top edges broken, following the crown
        dw_sweep([for (k = concat([[-0.31, 0]], [for (s = dw_cs) if (s > 0) [s, s]], [[dw_ce + 1, dw_ce]])) let (z = sqrt(pow(dw_cr(k[1]), 2) - pow(dw_lip - 2.5, 2)), c = 0.6)
            [dw_x + k[0], [[-dw_lip - c - 1, z + 1], [-dw_lip + 0.2, z - c - 0.2], [dw_lip - 0.2, z - c - 0.2], [dw_lip + c + 1, z + 1]]]]);
        hull() {                                // ... and its end sloped back into the block
            ch_x(dw_x + 0.17, dw_x + 0.3) translate([-dw_lip + 0.13, dw_zt - 1.13]) square([2 * dw_lip - 0.26, 3]);
            ch_x(dw_x - 2.2, dw_x) translate([-dw_lip - 0.93, dw_zt + 0.47]) square([2 * dw_lip + 1.86, 1]);
        }
    }
}
// The handle's foot, as part of the outline of its one body (ch_half; right-hand side, x from the middle): the arm widens to
// the foot in one S curve while its edges tighten from the arm's round to the knuckles' (dw_rr); then the roots of the
// knuckles, with rounded inside corners at the gap for the middle block.
dw_rr = 1.6;                                    // edge radius of the knuckles and the foot
dw_ri = 0.6;                                    // inside corners between foot and knuckles (more would near the panel's square island)
dw_yf = dw_ys + 3;                              // knuckles end inside the foot here; the edges start to widen
dw_e_kn = [dw_rr, dw_rr, dw_rr, 2, 2];
dw_ya = min(dw_ys + 20.5, ch_yf(ch_xi) - 0.5);  // the S curve: from the arm here ...
dw_yb = dw_yf + 0.6;                            // ... to the foot's full width here
dw_foot_out = let (k = ch_kn, l = len(k) - 1, wf = k[l][1], y0 = dw_ys - 2.2, q = dw_rr + 0.2, n = 24,
                   sm = function (t) t * t * (3 - 2 * t), mix = function (t) let (u = max(0, min(1, t))) ch_e_arm * (1 - sm(u)) + dw_e_kn * sm(u),
                   dx = max(0, wf - ch_ba), dy = dw_ya - dw_yb)
    concat([for (i = [0 : n]) let (t = i / n, g = dx * 6 * t * (1 - t), m = norm([g, dy])) [ch_xi - dx * sm(t), dw_ya - dy * t, -dy / m, g / m, mix(t)]],
           wf < ch_ba ? concat(ch_arc(ch_xi + q, dw_ys + q, q, 180, 270, 6, dw_e_kn, dw_e_kn), dw_nook(ch_xo - wf, 1)) : [],
           ch_arc(ch_xo - wf + q, y0 + q, q, 180, 270, 4, dw_e_kn, dw_e_kn),
           [for (j = [l : -1 : 0]) each concat(
               ch_arc(ch_xo - k[j][0] - q, y0 + q, q, 270, 360, 4, dw_e_kn, dw_e_kn),
               j > 0 ? concat(dw_nook(ch_xo - k[j][0], -1), dw_nook(ch_xo - k[j - 1][1], 1), ch_arc(ch_xo - k[j - 1][1] + q, y0 + q, q, 180, 270, 4, dw_e_kn, dw_e_kn)) : [])],
           [for (i = [0 : n]) let (t = i / n) [ch_xo, dw_yb + dy * t, 1, 0, mix(1 - t)]]);
// inside corner at the foot's front, beside the knuckle face at x (s = -1: the gap is on its +x side)
function dw_nook(x, s) = s < 0 ? ch_arc_in(x + dw_ri, dw_ys - dw_ri, dw_ri, 180, 90, 5, dw_e_kn) : ch_arc_in(x - dw_ri, dw_ys - dw_ri, dw_ri, 90, 0, 5, dw_e_kn);
// The tray: the folded handle's U, the feet (with room behind them to swing up), less the middle blocks' islands.
module dw_foot_2d(e) hull() for (p = dw_foot_pts()) translate(p) circle(r = 2.5 + e, $fn = 24);
function dw_foot_pts() = let (xi = -ch_xo + ch_kn[len(ch_kn) - 1][1] - 2.53) ch_two ?
    [[-ch_xo + 3, dw_ys + 2.5], [xi, dw_ys + 2.5], [xi, dw_ys + 5], [-ch_xi - 3, dw_ys + 17], [-ch_xo + 3, dw_ys + 17]] :
    [[-ch_xo + 3, dw_ys + 2.5], [-ch_xi - 3, dw_ys + 2.5], [-ch_xi - 3, dw_ys + 10], [-ch_xo + 3, dw_ys + 10]];
// Under the knuckles the floor is dw_dip lower: folded or half up, the handle hangs on its clearances (up to 0.5 low).
dw_dip = min(0.4, carry_handle_floor - 1.4);
module dw_tray_cut() translate([face_cx, ch_yp, 0]) {
    translate([0, 0, ch_zf]) linear_extrude(panel_t + 1) dw_tray_r_2d();
    // its top edge broken 0.6 mm, one layer at a time, wherever fingers reach in (not beside the hinge blocks)
    for (i = [1 : 3]) translate([0, 0, ch_ztop - 0.2 * i]) linear_extrude(1) intersection() {
        offset(delta = 0.8 - 0.2 * i) dw_tray_2d();
        translate([-ch_W, 13.5]) square([2 * ch_W, 200]);
    }
    if (dw_dip > 0) translate([0, 0, ch_zf - dw_dip]) linear_extrude(panel_t + 1) intersection() {
        dw_tray_r_2d();
        for (m = [0, 1]) mirror([m, 0]) translate([-ch_xo - ch_g - 1, -ch_rs - 2]) square([ch_kn[len(ch_kn) - 1][1] + 2 * ch_g + 1, ch_rs + 6]);
    }
}
// front corners of the knuckles' bays rounded; the rest of the tray as drawn
module dw_tray_r_2d() if (rf_r <= 0) dw_tray_2d(); else {
    difference() { dw_tray_2d(); translate([-ch_W, -ch_rs - 1.5]) square([2 * ch_W, 1.5 + rf_r + 1]); }
    intersection() { offset(r = rf_r, $fn = 32) offset(delta = -rf_r) dw_tray_2d(); translate([-ch_W, -ch_rs - 1.5]) square([2 * ch_W, 1.5 + rf_r + 1.01]); }
}
module dw_tray_2d() difference() {
    intersection() {
        union() {
            ch_u_2d(0.5);
            for (m = [0, 1]) mirror([m, 0]) {
                xk = -ch_xo + ch_kn[len(ch_kn) - 1][1] + ch_g;
                intersection() { dw_foot_2d(1.6); translate([-ch_xo - ch_g, 0]) square([(ch_two ? xk : -ch_xi + ch_g) + ch_xo + ch_g, 60]); }
                translate([-ch_xo - ch_g, -ch_rs - 0.5]) square([xk + ch_xo + ch_g, dw_ys + ch_rs + 3]);
            }
        }
        translate([-ch_xo - ch_g, ch_y0 - ch_yp - 5]) offset(r = 4) offset(delta = -4) square([ch_W + 2 * ch_g, ch_y1 - ch_y0 + 5]);
    }
    for (m = [0, 1]) mirror([m, 0]) {
        if (ch_two) translate([dw_mid[0], -ch_rs - 2]) square([dw_mb, ch_rs + 2 + dw_ys - 0.5]);
        else translate([-ch_xo + ch_kn[0][1] + ch_g, -ch_rs - 2]) square([40, ch_rs + 2 + dw_ys - 0.5]);
    }
}
// Knuckle: round about the pivot where it swings past the tray floor, flat on top level with the handle; the front lower
// quarter is a 45° chamfer from the bed line, which reaches 0.15 outside the circle (the floor is 0.3 away).
module dw_knuckle_2d(e = 0) { r = ch_rs; b = sqrt((r + 0.15) * (r + 0.15) - r * r);
    offset(delta = -e) intersection() {
        circle(r = r + 0.15, $fn = 96);
        polygon([[-b, -r], [-b - 2 * r, r], [-b - 2 * r, ch_R - ch_e - 0.02], [2 * r, ch_R - ch_e - 0.02], [2 * r, -r]]);
        union() { circle(r = r, $fn = 96); translate([-r, -r]) square([2 * r, r]); }
    }
    if (e == 0) translate([-b, -r - 0.4]) square([2 * b, 1]);          // (below the bed: cut off flat with the rest)
}
// Rounded all round its rim (dw_rr), 45° at the bed; its rear end is inside the foot.
module dw_knuckle(x0, x1) hull() for (i = [0 : 7]) let (r = dw_rr + 0.03, a = 90 * i / 7, in = r * (1 - sin(a)), j = r * (1 - cos(a)),
                                                       jb = in <= r * (1 - sqrt(0.5)) ? j : max(0, r * (2 - sqrt(2)) - in))
    ch_x(x0 + in, x1 - in) intersection() {
        offset(delta = -j) union() {
            intersection() { circle(r = ch_rs, $fn = 96); translate([-20, -20]) square([40, 20 + ch_R - ch_e - 0.02]); }
            dw_knuckle_2d();
            translate([0, -ch_rs - 3]) square([dw_yf - 0.2 + j, ch_rs + 3 + ch_R - ch_e - 0.02]);
            let (b = sqrt((ch_rs + 0.15) * (ch_rs + 0.15) - ch_rs * ch_rs)) polygon([[-b, -ch_rs], [1, -ch_rs], [1, -ch_rs - 3], [-b + 3, -ch_rs - 3]]);
        }
        translate([-30, -ch_rs + jb - (jb < 0.01 ? 0.4 : 0)]) square([60, 60]);
    }
module dw_handle() difference() {
    intersection() {
        union() {
            translate([0, 0, -ch_e]) {
                ch_body();
            }
            for (m = [0, 1]) mirror([m, 0, 0]) for (k = ch_kn) dw_knuckle(-ch_xo + k[0] + 0.03, -ch_xo + k[1] - 0.03);
        }
        translate([-ch_W, -ch_W, -ch_rs]) cube([2 * ch_W, 2 * ch_W, 2 * ch_R + 1]);
    }
    for (m = [0, 1]) mirror([m, 0, 0]) {
        ch_x(-ch_xo - 1, -ch_xo + ch_kn[len(ch_kn) - 1][1] + 1) dw_kbore_2d();
        // slits (see dw_slit): the knuckles print solid, with their walls running round the dowel and up into the foot
        for (k = ch_kn, f = [0.25, 0.5, 0.75]) let (x = -ch_xo + k[0] + f * (k[1] - k[0])) ch_x(x - dw_slit / 2, x + dw_slit / 2) difference() {
            hull() { offset(delta = -1) dw_knuckle_2d(); translate([dw_ys, -ch_rs + 1]) square([5, 2 * ch_R - 2.05]); }
            offset(delta = 1) dw_kbore_2d();
        }
    }
}
// Knuckle bore: round where the dowel bears, 45° shoulders to a short flat roof (it prints lying flat)
module dw_kbore_2d() intersection() {
    hull() { circle(r = dw_rk, $fn = 96); translate([-0.5, dw_rk]) square([1, dw_rk * (sqrt(2) - 1) - 0.5]); }
    translate([-5, -5]) square([10, 5 + dw_rk + 0.05]);
}

module ch_open_2d() let (r = ch_open_rect) translate([r[0], r[2]]) offset(r = 4) offset(delta = -4) square([r[1] - r[0], r[3] - r[2]]);
module ch_slot_cut() {
    translate([0, 0, cab_z0 - panel_t - 1]) linear_extrude(panel_t + 2) ch_open_2d();
}

module ch_place(raised) translate([face_cx, ch_yp, ch_zp]) rotate([raised ? 90 : 0, 0, 0]) children();

// ---------------------------------------------------------------- hooks called by the main file
module top_panel_add() {
    if (carry_handle) { difference() { ch_blocks(); ch_bores(); if (ch_dw) dw_block_cuts(); } ch_catch_add(); }
}
// Finger scoop in the top panel, between the arms, just inside the folded grip: a flat-bottomed dip down to the tray
// floor at the grip's edge, ramping back up to the top face at about 19°, so fingertips can get under the grip to lift
// it. Rounded ends in plan; it opens upward, so the top panel (printed top up) needs no support.
ch_scoop_w = 60;                                 // across (shrinks to fit between the arms)
ch_scoop_L = 16;                                 // the ramp's run
module ch_finger_scoop_cut() let (ye = ch_yp + ch_yi - 0.5, w = min(ch_scoop_w, 2 * (ch_xi - 0.5 - 3)), L = ch_scoop_L, r = 6,
                                    y0 = ye - 2 - L, zf = ch_zf - (ch_dw ? 0.02 : 0)) intersection() {
    // profile (y, z) swept across x: 2 mm of flat at the tray floor, then the ramp up to the top face
    translate([face_cx - w / 2, 0, 0]) rotate([90, 0, 90]) linear_extrude(w)
        polygon([[ye + 0.5, zf], [ye - 2, zf], [y0, ch_ztop], [y0 - 1, ch_ztop + 1], [ye + 0.5, ch_ztop + 1]]);
    // plan: rounded at the far end, square where it opens into the tray
    translate([0, 0, ch_zf - 1]) linear_extrude(panel_t + 2) hull() {
        for (s = [-1, 1]) translate([face_cx + s * (w / 2 - r), y0 + r - 1]) circle(r, $fn = 32);
        translate([face_cx - w / 2, ye - 1]) square([w, 1.5]);
    }
}
module top_panel_cut() {
    if (carry_handle) {
        ch_tray_cut();
        ch_finger_scoop_cut();
        ch_access_cut();
        ch_catch_cut();
        if (ch_dw) { ch_bores(); dw_slits(); rf_slits(); }
        else intersection() { ch_bores(); translate([-1e3, -1e3, ch_ztop - 0.49 - 1e3]) cube(2e3); }   // the blocks cut the rest
    }
}
module bottom_panel_add() {
}
module bottom_panel_cut() {
    if (ch_slot) ch_slot_cut();
}
// Extra parts shown in the assembly (e.g. the carry handle, in its folded or raised state).
module stacking_assembly() {
    if (carry_handle) {
        color("#e8a33a") ch_place(carry_handle_raised) carry_handle();
        color("#9aa0a6") translate([face_cx, ch_yp, ch_zp]) for (m = [0, 1]) mirror([m, 0, 0]) ch_pin_asm();   // the two pins
    }
}
// one pin in place (left hinge, pin axis frame), as inserted: shank from the head's seat outward, head inward
module ch_pin_asm(out = 0) translate([out, 0, 0]) if (ch_dw) translate([dw_xin(ch_two), 0, 0]) ch_dowel(); else {
    xs = -ch_xi + ch_g + ch_bi - (ch_screw && !ch_snap ? ch_pin[4] : 0);   // the head's seat
    if (ch_screw) {
        ch_x(xs - ch_pin_len, xs) circle(d = ch_pd, $fn = 16);
        if (ch_snap) ch_x(xs, xs + ch_head[1]) circle(d = ch_head[0], $fn = 24);
        else ch_x(xs, xs + ch_pin[4] - 0.2) circle(d = ch_pin[3] - 0.4, $fn = 24);
    } else ch_x(xs + ch_pp - ch_pin_len, xs + ch_pp) circle(d = ch_pd, $fn = 16);
}
// Standalone printable parts. Render only when name matches.
module stacking_part(name) {
    if (name == "carry_handle") translate([0, 0, ch_R + ch_e]) carry_handle();                 // flat, as folded
    if (name == "ch_dowel" && carry_handle && ch_dw) dw_print() ch_dowel();                    // lying on its flat
    if (name == "ch_dowels" && carry_handle && ch_dw) for (i = [0, 1]) translate([0, 17 * i, 0]) dw_print() ch_dowel();
}
