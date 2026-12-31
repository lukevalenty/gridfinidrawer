// GridfiniDrawer: a parametric drawer cabinet for your things, compatible with Gridfinity, rebuilt in OpenSCAD from the original Fusion design.
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
//
// Assembly frame:
//   origin = front-left corner of the Gridfinity grid, underside of the bottom drawer's floor
//   +X right, +Y toward the back, +Z up
//
// Pick a part in the Customizer (or with -D 'part="..."') to export it on its own.
// Every snap joint is defined once (lib/joints_cabinet.scad, lib/joints_drawer.scad); the part that owns the hook unions it,
// the part that receives it subtracts the matching socket from the same placement.

/* [Part] */
part = "assembly"; // [assembly, drawer_floor, drawer_body, drawer_side_left, drawer_side_right, drawer_back, drawer_face, slider_left, slider_right, labels, labels_plate, labels_text, handle, handles, carry_handle, ch_dowel, ch_dowels, tpu_feet, cabinet_bottom_feet, release_key, lock_portal, lock_bar, lock_cover, lock_bar_marks, lock_top_marks, sbs_key, sbs_keys, sbs_plugs, sbs_tall_key, sbs_tall_keys, floor_base, base_foot, base_foot_tpu, base_shim, cabinet_side_left, cabinet_side_right, cabinet_top, cabinet_bottom, cabinet_back]
// Export single parts in their print orientation, on the bed (off = in assembly position)
print_layout = true;
// Which drawer (0 = bottom) single drawer parts are exported for, when drawers differ in height
export_drawer = 0; // [0:1:7]
// Its number among the cabinets of a project, when it is not the one its place gives it (only in links; the model does not use it)
cabinet_number = 0; // [0:1:99]
// Pull the top drawer out in the assembly view (mm)
drawer_open = 0; // [0:1:400]

/* [Grid] */
// Standard Gridfinity grid unit. Change at your own risk.
grid_unit = 42;
grid_width = 4; // [1:1:8]
grid_depth = 4; // [2:1:8]
num_drawers = 3; // [1:1:28]

/* [Drawer height] */
// Size the drawers for Gridfinity bins this many height units tall (7 mm per unit)
bin_units = 6; // [4:1:20]
// Per-drawer bin heights, bottom drawer first, e.g. [6, 6, 4]. Empty, or missing entries, use bin_units. "one layer": as low as the pencils or markers in it allow; "slim": 24.2 mm; "low 2", "low 3": for Gridfinity bins of 2 and 3 units, as low as their slides allow.
drawer_bin_units = [];
// Leave room for the bins' stacking lip
bin_stacking_lip = true;
// Extra headroom above the bins, in the tightest drawer (the top one)
bin_headroom = 2.35;
// Gap between drawer faces
drawer_face_clearance = 2.5;
// Covered drawers, for a carrying case: each drawer's underside closes off the drawer below just above its bins, and
// the cabinet roof does the same for the top drawer, so nothing spills out of the bins. Packs the drawers about 7.6 mm
// tighter each, too.
covered_drawers = false;
// Covered drawers: gap from the bin tops to the bottom edges of the drawer above (its floor lies 1.1 mm higher). The face gap is capped to it.
cover_gap = 1; // [0.5:0.1:4]
// The lanes of one-layer drawers: round grooves with an open section at the front to pick from, or a flat floor with ridges from front to back
one_layer_groove = "round"; // [round, ridges]

/* [Thickness] */
// Main wall thickness: panels, drawer faces and backs. The rails follow it unless overridden.
wall_thickness = 7.5; // [5:0.1:12]
// Cabinet side walls and drawer sides (they carry the slide grooves). 0 = wall_thickness - 0.2, as in the original.
rail_thickness = 0; // [0:0.1:12]
// Drawer faces: 0 = wall_thickness + face_skin (8.9 mm, as in the original)
face_thickness = 0; // [0:0.1:14]
// Solid skin left in front of the blind clip sockets in each drawer face, so no fastener shows
face_skin = 1.4; // [0.8:0.1:3]
// Front edges of the drawer faces: 45° chamfer; back edges: round
face_chamfer = 2; // [0:0.25:4]
face_back_round = 2; // [0:0.25:4]
// The faces are this much narrower at their left and right ends, for cabinets that stand side by side: their faces would touch. Nothing else moves
front_side_gap = 0; // [0:0.1:1]
// Overrides, 0 = wall_thickness
panel_thickness = 0; // [0:0.1:12]
drawer_back_thickness = 0; // [0:0.1:12]

/* [Drawer] */
// Extra material under the Gridfinity profile in the drawer floor
grid_extra_thickness = 5;
// Leave the Gridfinity pockets open at the bottom
open_pockets = true;
// Close them with a 0.6 mm skin on the bed (covered drawers always have one of 0.8): a floor with it is about as stiff as an open one that is 2 mm deeper
closed_floor = false;
// What the inside of the drawers' bottoms is like. All of them fit the same walls. Lanes are for one layer of pencils, pens or markers, from front to back
drawer_bottom = "gridfinity"; // [gridfinity:Gridfinity pockets, flat:Flat, pencils:Pencil lanes, thin_markers:Thin marker lanes, markers:Marker lanes, pens:Pen lanes, dividers:Compartments, things:Bins as part of the bottom]
// Per drawer, bottom drawer first, e.g. ["dividers", "", "pencils"]. Empty, or missing entries, use drawer_bottom. Low drawers ("low 2", "low 3") do not follow drawer_bottom: only "flat" or "dividers" written here changes them, everything else means Gridfinity pockets.
drawer_bottoms = [];
// Compartments, per drawer: [[lines, mm from the left], [lines, mm from the front], "walls taken out"], see lib/bottoms.scad; or how many equal parts each way, e.g. [3, 2, ""]. Empty: one per unit of width, two units deep
divider_layouts = [];
// Compartments: height of their walls. 0 = level with the drawer's sides
divider_height = 0; // [0:1:140]
// Compartments: a curve at the front of each, to slide small things up on
divider_scoops = true;
// Bottoms other than Gridfinity: thickness of the plate. 0 = the least the hooks need (3.8, or 4.6)
flat_floor_thickness = 0; // [0:0.2:12]
// Lower drawers: the sides, front and back reach 1.1 mm below the floor instead of 2.5, so every drawer takes 1.4 mm less height. The floor and all joints stay
// as they are. For open drawers only: covered ones need the height for the ribs between their sides and fronts. With the drawer lock the floor has to be
// 6 or deeper: its tooth needs the height under the slide groove.
low_drawers = false;
// The handle on each drawer. Fold-out: a pull that sits flush, clicks in and swings out; a drawer too small for it (narrower than 3 units, lower than 5) gets the original one. Original: a solid pull, part of the face
handle_style = "flip_pull"; // [flip_pull:Fold-out pull (flush), original:Original pull, none:None]
// The same drawer by drawer, bottom drawer first. Empty, or missing entries, use handle_style. (One-layer drawers have a pull of their own)
handle_style_each = [];

/* [Bins] */
// EXPERIMENTAL, not printed yet. The bins in each drawer, bottom drawer first: [[kind, x, y, squares wide, squares deep, quarter turns, answers, height], ...], for example ["wrenches", 0, 0, 2, 5, 0, [["sizes", [13, 10, 8]]], 0]; see lib/bins_drawer.scad.
// With the bottom "gridfinity" they are loose bins, with "things" part of the drawer
drawer_things = [];
// The words on them. Click: a holder for the drawers' click-in labels, on the kinds that have room for it
bin_label_style = "engraved"; // [raised:Raised, engraved:Engraved, color:Flush in a second color, click:Click-in labels, none:None]
// No cabinet, only the bins below, for a drawer that you already have
only_bins = false;
// Its size in squares of 42 mm
own_drawer_width = 8; // [1:1:24]
own_drawer_depth = 10; // [1:1:24]
// The bins in it, one list like those above
own_drawer_things = [];
// Its true inside in mm, where it is tightest: width, depth, free height (0: not measured). It changes no part, only the picture of the drawer and what is said about its height
own_drawer_inside_width = 0; // [0:0.1:1100]
own_drawer_inside_depth = 0; // [0:0.1:1100]
own_drawer_inside_height = 0; // [0:0.1:500]
// Where the space beside the squares is, if it is 20 mm or more. A narrower one is shared by both sides
own_drawer_spare = "right front"; // [right front:Right and front, left front:Left and front, right back:Right and back, left back:Left and back]

/* [Slides] */
// How the drawers slide. With sliders: open all the way, strong while open. Simple: fewer parts; opens two thirds, for light things (lib/one_piece.scad)
drawer_slides = "sliders"; // [sliders:With sliders, simple:Simple without sliders]
// The same drawer by drawer, bottom drawer first, e.g. ["sliders", "simple"]. Empty, or missing entries, use drawer_slides.
drawer_slides_each = [];
// Simple drawers stop when they are about two thirds open. To take one out, squeeze the two pads on its sides, just in front of the cabinet, and pull (lib/one_piece_clips.scad)
simple_stop = true;
// A simple drawer's parts: its body (bottom, sides, back) in one piece and a front that clicks on; or everything in one piece, with the fold-out handle or none (lib/one_piece.scad)
simple_drawer_build = "one_piece"; // [body_front:Body and front, one_piece:One piece]
// Every wall gets both grooves, the sliders' and the simple drawers', so that any drawer can be changed for the other kind later
wall_takes_both = true;
// Drawers with sliders get firmer corners. Extra ribs keep a side from going on the wrong way, the slide groove is closed in front, two small ribs squeeze each upper corner
firm_corners = false;
// EXPERIMENTAL, not printed yet. The pull of thin drawers: handles left, middle and right by turns, or on every drawer the same arm in the middle that a push button swings out (cabinets narrower than 4: a small grip in the middle), or a D-handle that folds to the side, flat into the front (from 3 wide)
one_layer_pull = "columns"; // [columns, push_button, folding]
// Thin drawers without sliders stop before they fall out. To take one out, squeeze the two pads on its sides, just in front of the cabinet, and pull (lib/one_layer_stop.scad)
one_layer_stop = true;
// EXPERIMENTAL, not printed yet: thin pencil drawers get a small flap under the front end of every pencil. Push one up from below and that pencil's end rises
one_layer_keys = false;
// EXPERIMENTAL. A drawer with a sliding cover: it rolls back and under the drawer, and shut it makes the drawer a case to carry. Per drawer, bottom drawer first: "" or "sliding", e.g. ["", "sliding"].
// Only the configurator makes such a drawer (roll_cover.scad); here it is an ordinary one, in the same place. Its bins are one unit lower than the drawer. For drawers of 5 units or more (3 wide: 7) with sliders and Gridfinity pockets, open drawers and a floor of 5 or more. The cover needs TPU 75A
drawer_covers = [];
// Thickness of the slider bar (half rides in the drawer side, half in the cabinet wall)
slider_thickness = 5.6;   // whole 0.2 mm layers
// Gap between a drawer side and the cabinet wall
slide_gap = 0.7;
// Groove depth, in both the drawer side and the cabinet wall
groove_depth = 2.8;
// Thickness of the lips that hold the dovetail
groove_lip = 0.8;
// 45° undercut below each lip
groove_undercut = 1;
// Flared lead-in at the front of the cabinet grooves
groove_lead_in = 12;
// Largest slide groove (the original's 31.35 mm). Taller drawers share this slider; shorter drawers get a smaller one. 0 = no cap.
slide_max_width = 31.35;

/* [Cabinet] */
// How far the top, bottom and back panels overhang the side walls
panel_overhang = 0;
// Cut X-shaped windows in the bottom and back panels
lighten_panels = true;
// Outer edges of the top and bottom panels (as in the original): a round on the edge that prints on top,
// a 45° chamfer on the edge that prints on the bed
panel_edge_round = 1; // [0:0.25:3]
panel_edge_chamfer = 0.75; // [0:0.25:3]
// Round off every outermost corner and edge, so a carried cabinet has nothing to catch a hand on: the cabinet's
// vertical corners (top, bottom and back panels, and the drawer faces' ends below them), the top and bottom panels'
// outer edges, and the side walls' front edges
safe_edges = false;
// Safe edges: radius of the cabinet's front corners (top, bottom and the drawer faces' ends)
safe_corner_r = 6; // [2:0.5:12]
// Safe edges: radius of all the other outer edges, round the top, the bottom and the back
safe_edge_r = 2.5; // [1:0.25:3.5]
// Names on the parts (DRAWER LEFT, right slider ...), on faces that are hidden once it is assembled
assembly_marks = true;
// The names: engraved, or filled flush with a second color
joint_marks = "engraved"; // [engraved, color]
// The unlock levers on the sliders, with an arrow and an open padlock, for everyday use: in a second color, or plain. follow: as the names
lever_marks = "follow"; // [follow, color, none]
// Also dots (drawer) and bars (cabinet) beside every joint: the same number on both parts that go together
joint_dots = false;
// Key the parts so they only go together one way: panels can't be swapped or flipped, sliders can't go in backwards
foolproof = true;

/* [Fit] */
// Clearance for slides and clip prongs
fit = 0.15;
// Extra clearance across the thickness of a clip
socket_fit = 0.6;
// Sockets taper as one gentle slope from the mouth to where the barbs snap in, so the prongs flex gradually all the
// way in instead of all at once at the mouth (off = straight throat). Retention is the same: the barbs still drop
// behind the full ledge at the far end.
socket_taper = true;

/* [Drawer lock] */
// Lock blades in both front corners, joined over the drawers and worked by one sliding bar in the top panel's front edge (its other settings: lib/drawer_lock.scad)
drawer_lock = "none"; // [none, blade]

/* [Hidden] */
// ordered: which of them. drawers: only these slide together, the cabinet keeps its hooks. all: the cabinet too, which is parked: it takes no drawer lock, and its springs press for good
ordered_parts = "drawers"; // [drawers, all]
// Print the labels and fold-out pulls of this drawer only (0: the lowest). -1: of all
only_drawer = -1;
// The standard handle stands on its front and is a body of its own, `drawer_face_pull`, when it has another color. true: the front comes without it. (The view always has it apart: unit `pull`)
pull_apart = false;
// Drawers in one piece in several colors: bodies that are left out here because they come alone, with another color (lib/drawer_colors.scad). E.g. ["sides", "bottom"]
drawer_apart = [];
// parts and view units of single bins: which one of its drawer
bin_no = 0;
// How the panels hold together. any: hooks both ways, in any order (test-printed). The others go together in a fixed order and are EXPERIMENTAL. mixed: the best joint for every edge (lib/joints_mixed.scad). snaps: lib/joints_snaps.scad. ordered: lib/ordered.scad
joint_style = "solid"; // [solid, any, mixed, snaps, ordered]
// mixed: the cabinet too gets new joints. Off: it keeps its hooks, which are firmer once closed (calculated)
mixed_cabinet = false;
// mixed: how much thinner than drawn the printer prints every face, in mm (less than 0: fatter), as the fit gauge says. The joints' rooms get smaller or larger by it
joint_fit = 0;
jfs = joint_style == "mixed" || joint_style == "solid" ? 0.07 + joint_fit : 0;      // (0.07: on a printer that prints true the rooms may be this much smaller at every face than those for any printer)
$fn = 40;
eps = 0.01;
// The configurator builds the view from units (artifact/render.js): one part or one group of small parts, each in its own frame, without the drawer's
// height, how far it is open, or a handle's angle. The page puts them in place. Drawer units are for drawer `export_drawer`.
view_unit = "";
// Units only: leave out what nobody sees in the finished cabinet and build the rest from few pieces (lib/view_light.scad). Changes no printed part.
view_light = false;
vl = view_light && part == "assembly" && view_unit != "";
// Units only: words in the second color, and the parts after the first in a unit of several, stand this much higher, each once more than the one before.
// So an STL, which knows no colors, still tells them apart. In the same way pieces of one color that only touch stand apart in x, to either side: joining them
// is most of the work. To put everything in place: x -= view_apart * round(x / view_apart), the same for z (that round() is the color's number). 0: all in place.
view_apart = 0;
// Light view only: how many layers of 0.2 make one step in the sliders' thumb slopes. 1 = as printed; 2 = quicker, a difference only from close up
view_steps = 1; // [1, 2]
module vl_up(i) if (vl && view_apart != 0) translate([0, 0, i * view_apart]) children(); else children();
module vl_by(i) if (vl && view_apart != 0) translate([i * view_apart, 0, 0]) children(); else children();

// ---------------------------------------------------------------- derived
gu = grid_unit;
gw = grid_width * gu;                   // inside width of a drawer
gd = grid_depth * gu;                   // inside depth of a drawer
// thicknesses
rail_t = rail_thickness > 0 ? rail_thickness : wall_thickness - 0.2;
wall_extra = 1.25;                       // cabinet walls: this much thicker, outward, so they are flush with the panels
wt = rail_t + wall_extra;               // cabinet side walls
dt = rail_t;                            // drawer sides
bt = drawer_back_thickness > 0 ? drawer_back_thickness : wall_thickness;
face_t = face_thickness > 0 ? face_thickness : wall_thickness + face_skin;
face_clip_len = face_t - face_skin - fit;   // clips into a face stop short of its front (socket ends `fit` past the tip)
assert(rail_t - bt <= 1.75, str("drawer_back_thickness: at least ", rail_t - 1.75, " mm with sides of ", rail_t, " mm, or the drawer's floor touches the cabinet's back"));
assert(face_t >= face_chamfer + face_back_round + 1, "face too thin for its edge treatment");
panel_t = panel_thickness > 0 ? panel_thickness : wall_thickness;
// safe edges: plan-view corner radius of the panels, outer-edge round of the top/bottom panels, and the round on the
// drawer faces' outer front ends (concentric-ish with the panel corners, which overhang the faces by panel_overhang)
pc_r = safe_edges ? min(safe_corner_r, panel_t - 0.5) : 0;
pe_r = safe_edges ? max(panel_edge_round, min(safe_edge_r, panel_t / 2 - 0.5)) : panel_edge_round;
// the cabinet's rear vertical edges get the same round as its top, bottom and back edges, so all the edges behind the front read as one.
// (A bigger round there would cut into the hooks' sockets behind it.)
pb_r = safe_edges ? pe_r : 0;
assert(rail_t >= 5, "rail_thickness must be at least 5 mm (3 mm groove + 2 mm behind it)");

base_total_thickness = 2.15 + 1.8 + 0.7 + grid_extra_thickness;
floor_t = base_total_thickness;

// Slider keys (lib/slider_key.scad): a rail in every groove and a closed channel for it in the slider, so that a slider only goes in the right way.
// Test-printed; shape and gaps are settled. The cabinet's walls need it too: sk_wall_mouth() in cabinet_side_body, the rails come with ts_wall_bump().
sk = true;
// needed early: the grooves' heights depend on them (lib/slide_stops.scad, lib/slider_key.scad)
ts_deep = gd >= 150;    // 4 units deep or more: the longest levers, set well in from the slider's ends
ts_short = gd < 100;     // 2 units deep: shorter levers and lower bumps
ts_strain = ts_short ? 0.0145 : 0.0125;      // largest bending strain, lever pressed
ts_side = 0.3;           // bump to band, up and down
ts_low = 0.5;                                                              // pressed arm to rail
sk_x_max = 2.2; sk_strip = 1.8;      // slider keys: most extra height; what must stay of the drawer side above its groove (it was 4)
sk_extra = -1;        // -1: worked out (sk_x_of); else the extra height

// heights, all from the bin size. Bins rest at the bottom of the baseplate profile.
bin_unit_h = 7;
bin_lip_h = 4.4;
bin_bottom_z = floor_t - 4.65;
floor_rise = 1.1;                       // the least the floor's underside lies above the sides' bottom edges
low_on = low_drawers && !covered_drawers;
side_drop = low_on ? floor_rise : 2.5;  // drawer sides hang below the floor
// Covered drawers: the faces stop level with the sides' bottom edges (anything lower would catch the bins of the
// drawer below as it slides out), so each drawer's whole underside sits cover_gap over the drawer below.
// Covered drawers: the floor comes down to floor_rise above the sides' bottom edges. That rim round it hides the tips of the floor's
// hooks and closes the pockets of its blocks from below, and both can start on the bed. (Open drawers have 2.5 mm there anyway.)
// joint_style = "solid", covered drawers: the underside is flush with the sides'. The joints stay those of an open drawer, 2.5 mm over the bed: they stand on small supports (part = "drawer_floor_supports")
floor_flush = covered_drawers && joint_style == "solid" && len([for (k = [0 : num_drawers - 1]) let (v = k < len(drawer_bin_units) ? drawer_bin_units[k] : bin_units) if (!is_num(v) || v < 4) 1]) == 0;
floor_skirt = covered_drawers ? (floor_flush ? side_drop : side_drop - floor_rise) : 0;
floor_skin = 0.8;                       // ...and open pockets stop this far above it
face_drop = side_drop;                  // drawer faces reach this far below their floor: level with the sides' bottom edges
face_gap = covered_drawers ? min(drawer_face_clearance, cover_gap) : drawer_face_clearance;
side_z0 = -side_drop;
face_z0 = -face_drop;
groove_z0 = floor_t + 2.5;              // bottom edge of the slide groove, above the floor underside

include <lib/slim_sizes.scad>            // slim drawers: units under 4
include <lib/one_layer_sizes.scad>       // one-layer drawers: units under 1
// Per-drawer heights. Every height-dependent value is a function of the drawer's bin units u; the zero-argument
// versions below read the drawer being built ($u, set by in_drawer()). The bottom drawer is the default.
function drawer_units(k) = let (v = k < len(drawer_bin_units) ? drawer_bin_units[k] : bin_units, w = is_string(v) ? search([v], lw_names)[0] : [], s = v == "slim" ? min(ol_kind_of(k), 2) : is_string(v) ? search([v], th_names)[0] : [], o = is_string(v) ? search([v], ol_names)[0] : [], u = is_num(v) ? v : is_num(s) ? s + 1 : bin_units)
    is_num(w) ? (slides_of(k) == "simple" ? ol_code(4 + w, k) : 1.1 + w / 10 + (k == num_drawers - 1 ? 0.25 : 0) + (k == 0 ? 0.5 : 0)) :
    is_num(o) ? ol_code(o, k) : v == "one layer" ? ol_code(ol_kind_of(k), k) : u < 4 ? floor(u) + (k == num_drawers - 1 ? 0.25 : 0) + (k == 0 ? 0.5 : 0) : u;
// the different heights among the drawers, and which of them each drawer has: what depends on the height is worked out once for each
du_all = [for (k = [0 : num_drawers - 1]) let (u = drawer_units(k)) if (len([for (i = [0 : 1 : k - 1]) if (drawer_units(i) == u) 1]) == 0) u];
du_of = [for (k = [0 : num_drawers - 1]) let (u = drawer_units(k)) [for (i = [0 : len(du_all) - 1]) if (du_all[i] == u) i][0]];
// (outside a drawer: the lowest one that is not a one-layer drawer)
du_0 = let (U = [for (u = du_all) if (u >= 1) u]) len(U) > 0 ? U[0] : du_all[0];
function cur_u() = is_undef($u) ? du_0 : $u;
function bin_h_of(u) = u * bin_unit_h + (bin_stacking_lip ? bin_lip_h : 0);
// a drawer's ceiling is the next drawer's floor, or for the top drawer the cabinet roof, face_drop + clearance/2 lower.
// Covered drawers: the drawer above's underside (its sides' bottom edges) sits cover_gap over the bin tops, and the
// sides come up to cover_gap under it.
function pitch_of(u) = ol(u) ? ol_pitch(u) : th(u) ? th_pitch(u) : covered_drawers ? side_drop + bin_bottom_z + bin_h_of(u) + cover_gap
                                       : bin_bottom_z + bin_h_of(u) + bin_headroom + face_drop + face_gap / 2;
function drawer_height_of(u) = ol(u) ? ol_h(u) : th(u) ? th_H(u) : covered_drawers ? pitch_of(u) - cover_gap   // side height (from side_z0)
                                               : pitch_of(u) - 5 - face_drop;   // leaves room for the drawer above's sides
function side_z1_of(u) = drawer_height_of(u) - side_drop;
// the slide groove runs up from the floor towards a 4 mm top rail, capped at slide_max_width
// Covered drawers are a little taller than open ones, but they take the open drawers' sliders: one part for both, and room over the highest groove for the
// walls' hooks at the top. side_z1_open: where an open drawer's side ends; side_z1_sl: the side's end as the grooves reckon with it.
function side_z1_open(u) = bin_bottom_z + bin_h_of(u) + bin_headroom + drawer_face_clearance / 2 - 5 - 2.5;      // (2.5 also for low drawers, so that they take the same sliders)
function side_z1_sl(u) = sk ? min(side_z1_of(u), side_z1_open(u)) : side_z1_of(u);
function groove_w0_of(u) = th(u) || ol(u) ? th_w0() : let (w = side_z1_sl(sk ? min(u, 5) : u) - 4 - groove_z0) slide_max_width > 0 ? min(w, slide_max_width) : w;      // (slider keys: one slider for all drawers of 5 units and more)
function groove_width_of(u) = groove_w0_of(u) + sk_x_of(u);      // slider keys: a little more height at the top
function slide_lo_of(u) = (th(u) || ol(u) ? th_gz0 : groove_z0) + groove_width_of(u) / 2;      // as low as it goes
// From 8 units on it sits at the middle of the front, where the handle is: a pull does not tip the drawer. Reckoned with an open drawer's front, so covered ones have the same height.
// (Same slider. Lower drawers have no room for that: they keep it over the floor)
slide_mid = 8;
function slide_z_of(u) = u < slide_mid || th(u) || ol(u) ? slide_lo_of(u) : max(slide_lo_of(u), face_z0 + (bin_bottom_z + bin_h_of(u) + bin_headroom + face_drop - drawer_face_clearance / 2) / 2);
// bottom of drawer k's floor, above the bottom drawer's
function drawer_z(k) = k <= 0 ? 0 : drawer_z(k - 1) + pitch_of(drawer_units(k - 1));
module in_drawer(k) { $u = drawer_units(k); $drawer_index = k; $ts = ts_T[k]; $fz = xd_fz[k]; children(); }

function pitch() = pitch_of(cur_u());
function drawer_face_height() = pitch() - face_gap;
function drawer_height() = drawer_height_of(cur_u());
function side_z1() = side_z1_of(cur_u());
function groove_width() = groove_width_of(cur_u());
function groove_h() = groove_width();
function slide_z() = slide_z_of(cur_u());
function slide_lo() = slide_lo_of(cur_u());
function slide_scale() = groove_width() / 31.35;
function groove_mouth() = groove_width() - 2 * groove_undercut;
function slider_height() = groove_width() - 2 * fit;
for (k = [0 : num_drawers - 1])
    assert(groove_w0_of(drawer_units(k)) >= 16, str("drawer ", k, " is too short for the slides: use more bin units"));
// bottom-drawer values, for code that reads them as plain variables
pitch = pitch();
drawer_face_height = drawer_face_height();
drawer_height = drawer_height();
side_z1 = side_z1();
groove_width = groove_width();
groove_h = groove_h();
slide_z = slide_z();
groove_mouth = groove_mouth();
slider_height = slider_height();
slider_floor_clear = groove_depth - (slider_thickness - slide_gap) / 2;   // gap at the bottom of each groove
drawer_len = gd + bt;                   // drawer sides run from the face to behind the back plate
// How far drawers with sliders open: until the inner face of their back wall stands in front of everything over it, so that one sees into every corner from straight above.
// Furthest out stand the pulls of thin drawers: 22 (the original pull: 20). The same for all drawers of a kind, whatever is over them, so that they can change places.
// Two stages, slider in the wall and drawer on the slider, each half the way. The rails that end at the stops keep open_rail of their length: that limits short drawers
// (2 deep: clear of fronts and fold-out pulls, not of the original one).
open_clear = face_t + 22 + 1.5;         // 1.5: play and printer error
open_rail = 6.5;
function open_back() = th_() ? drawer_len - th_bw : gd;      // the back wall's inner face
function stage() = min((open_back() + open_clear) / 2, sk_step() - open_rail - ts_ftip(), ts_btip() - sk_shelf - open_rail) - ts_free;      // to where the stops are about to touch
function open_far() = ol_() ? oz_T : 2 * (stage() + ts_free);
assert(grid_depth >= 2, "slides: the sliders' levers need a drawer at least 2 units deep");
assert(slider_floor_clear >= 0.2, "slides: slider too thick for the grooves");

cab_x0 = -dt - slide_gap - wt;          // outer face of the left wall
cab_x1 = gw + dt + slide_gap + wt;      // outer face of the right wall
cab_y1 = gd + bt;                       // back end of the walls (= back of a drawer)
// inside floor and roof of the cabinet. Covered drawers: cover_gap under the bottom drawer, and the roof is the top
// drawer's cover (where the next drawer's underside would be)
cab_z0 = (covered_drawers ? side_z0 - cover_gap : face_z0 - face_gap / 2) - (th_bot(drawer_units(0)) ? th_e : 0);
cab_z1 = covered_drawers ? drawer_z(num_drawers) + side_z0 : face_z0 - face_gap / 2 + drawer_z(num_drawers);
back_y0 = cab_y1 + fit;                 // front face of the back panel
panel_x0 = cab_x0 - panel_overhang;
panel_x1 = cab_x1 + panel_overhang;
panel_y0 = -face_t - 0.1;               // top and bottom come flush with the drawer faces (as in the original)
panel_y1 = back_y0 + panel_t + panel_overhang;
cabinet_height = (cab_z1 - cab_z0) + 2 * panel_t;
cabinet_width = panel_x1 - panel_x0;
cabinet_depth = panel_y1 - panel_y0;
echo(str("GridfiniDrawer: ", grid_width, "x", grid_depth, " grid, ", num_drawers, " drawers for ", [for (k = [0 : num_drawers - 1]) drawer_units(k)], "u bins (bottom first). Outside: ",
         cabinet_width, " W x ", cabinet_depth, " D (without handles) x ", cabinet_height, " H mm. Drawer pitches ",
         [for (k = [0 : num_drawers - 1]) pitch_of(drawer_units(k))], " mm."));

// drawer face, and the face frame used by lib/handles.scad and lib/labels.scad
face_w = cab_x1 - cab_x0;
face_cx = (cab_x0 + cab_x1) / 2;
function face_h() = drawer_face_height() + (th_bot(cur_u()) ? th_e : 0);
function face_z0_() = face_z0 - (th_bot(cur_u()) ? th_e : 0);
function face_cz() = face_z0_() + face_h() / 2;
// the label holder owns the top of the face: a band just tall enough for the standard label (lib/labels.scad) and its
// thumb notch, the same on every drawer
function label_band_y0() = face_h() / 2 - (label_holder ? label_height + lbl_notch_h + lbl_top_gap : 14);
face_h = face_h();
face_cz = face_cz();

// ---------------------------------------------------------------- feature modules
include <lib/xclip.scad>
include <lib/post_code.scad>
include <lib/handles.scad>
include <lib/labels.scad>
include <lib/feet.scad>              // before stacking
include <lib/drawer_lock.scad>          // before stacking
include <lib/spring_lock.scad>
include <lib/stacking.scad>
include <lib/side_by_side.scad>
include <lib/slide_stops.scad>
include <lib/slider_key.scad>
include <lib/line_words.scad>
include <lib/lever_mark.scad>
include <lib/for_this_model.scad>
include <lib/floor_base.scad>

// ---------------------------------------------------------------- placement
// Map a local frame onto the model: local X -> u, local Y -> v, local Z -> w, origin -> o.
module place(o, u, v, w)
    multmatrix([[u[0], v[0], w[0], o[0]], [u[1], v[1], w[1], o[1]], [u[2], v[2], w[2], o[2]], [0, 0, 0, 1]])
        children();

X = [1, 0, 0]; Y = [0, 1, 0]; Z = [0, 0, 1];
function neg(a) = -a;

// ---------------------------------------------------------------- joints
// One snap hook (lib/xclip.scad) at every joint. Where the hooks go: lib/joints_cabinet.scad and lib/joints_drawer.scad.
// Test coupons can override clearances locally with $fit_override / $socket_fit_override.
function fit_() = is_undef($fit_override) ? fit : $fit_override;
function socket_fit_() = is_undef($socket_fit_override) ? socket_fit : $socket_fit_override;
walls = [[cab_x0, X], [cab_x1, neg(X)]];        // outer face, inward direction
fl_z0 = -floor_skirt;                           // drawer floor: underside, thickness
fl_t = floor_t + floor_skirt;

// Dots and bars (joint_dots): the same mark sits on both faces of a joint, between the hooks: dots on the drawer, bars on the cabinet. Panels go on in
// any order, so the number only says which edges belong together (it is also a good order: 1, 2, 3). Hidden once joined.
jm_dot = 1.7; jm_gap = 2.2; jm_bar_h = 1.0; jm_bar_gap = 2.0; jm_depth = 0.4;
lv_ink = lever_marks == "color" || (lever_marks == "follow" && joint_marks == "color" && assembly_marks);      // the levers have a color of their own
jm_ink = joint_marks == "color"; jm_upright = jm_ink ? 0.8 : jm_depth;   // color on a face that prints upright: two lines deep
module jm_shape(n, bars, len) for (i = [0 : n - 1]) if (bars) translate([-len / 2, (i - (n - 1) / 2) * jm_bar_gap - jm_bar_h / 2]) square([len, jm_bar_h]);
    else translate([0, (i - (n - 1) / 2) * jm_gap]) circle(d = jm_dot, $fn = 24);
// q: [point, along the edge, across it, face normal]; d: [below, above] the face
module jm_at(q, n, bars, d) if (joint_dots && foolproof) place(q[0], q[1], q[2], q[3]) translate([0, 0, d[0]]) linear_extrude(d[1] - d[0]) rotate(bars ? 0 : 90) jm_shape(n, bars, 4.5);
function jm_us(n) = n > 1 ? [for (k = [1 : n - 1]) k * gu] : [];
function jm_u1(n) = let (a = jm_us(n)) len(a) > 0 ? a : [n * gu - 2.6];
jm_o = [-jm_upright, 1]; jm_i = [-1, jm_depth];     // end face; inner face (on the bed: color is two layers)
$jm_off = false;
xw_mark = 4;                            // height of the walls' own mark: it fits between two places

include <lib/short_bridges.scad>       // ceilings over long grooves
include <lib/guide_block.scad>
include <lib/joints_cabinet.scad>
include <lib/joints_solid.scad>           // joint_style = "solid"
include <lib/joints_mixed.scad>
include <lib/joints_drawer.scad>
include <lib/ordered.scad>
include <lib/bottoms.scad>
include <lib/one_piece.scad>
include <lib/slim.scad>
include <lib/low_drawer.scad>
include <lib/one_layer.scad>
include <lib/bins_drawer.scad>
include <lib/one_layer_lock.scad>
include <lib/drawer_colors.scad>
include <lib/back_code.scad>
include <lib/view_light.scad>
include <lib/where.scad>

module jm_marks(name) { if (!ol_own(name) && !op()) jm_drawer(name); jm_cabinet(name); }
// joint_marks = color: the second colour's body, flush with the part, e.g. part "drawer_floor_jmarks"
jm_parts = ["drawer_floor", "drawer_side_left", "drawer_side_right", "drawer_back", "drawer_face", "cabinet_side_left", "cabinet_side_right", "cabinet_top", "cabinet_bottom", "cabinet_back", "slider_left", "slider_right"];
// (a simple drawer's body stands: a name in color on its back would cost a change of filament in 22 layers, so it is always engraved)
// what: "names" (what one needs to put it together), "lever" (what one needs to use it) or "all"
module jm_ink(name, what = "all") if ((jm_ink && what != "lever") || (lv_ink && what != "names")) intersection() { let ($jm_off = true) part_asm(name);
    union() { if (jm_ink && what != "lever") { jm_marks(name); words(name); if (name == "cabinet_back") bc_ink(); if (ol_wall(name)) ol_wall_words(name == "cabinet_side_right"); } if (what != "names") lever_ink(name); } }
function ol_wall(name) = (name == "cabinet_side_left" || name == "cabinet_side_right") && ol_any() && ol_wall_named();      // the wall's name is on a shelf over a one-layer drawer
// Second colour only: the front release lever, an arrow down and an open padlock (lib/lever_mark.scad)
module lever_ink(name) if (lv_ink && !$jm_off) { if (name == "slider_left") lever_mark(false); if (name == "slider_right") lever_mark(true); }
// The words of a part (lib/line_words.scad), as what is cut out of it: engraved 0.6 deep (sliders 0.4), or 0.4 deep for the second colour
module words(name) if (assembly_marks && !$jm_off) if (ol_own(name)) ol_words(name); else if (th_own(name)) th_words(name); else model_words(name, is_undef($drawer_index) ? 0 : $drawer_index, "one", jm_ink ? 0.4 : undef);

// ---------------------------------------------------------------- helpers
module rounded_square(size, r) translate([r, r]) offset(r = r) square([size[0] - 2 * r, size[1] - 2 * r]);


// X-braced windows inside a w×h rectangle (2D)
// The same frame with a single diagonal strut (flip = the other diagonal): two triangular windows.
module diag_windows(w, h, flip = false, border = 10, strut = 8, r = 3) {
    iw = w - 2 * border; ih = h - 2 * border;
    translate([border, border]) offset(r = r) offset(delta = -r) difference() {
        square([iw, ih]);
        hull() { translate(flip ? [0, ih] : [0, 0]) circle(d = strut * 1.4); translate(flip ? [iw, 0] : [iw, ih]) circle(d = strut * 1.4); }
    }
}
module x_windows(w, h, border = 11.6, strut = 8, r = 3) {      // (11.6: clear of the pockets for the arms that hold the walls)
    iw = w - 2 * border; ih = h - 2 * border;
    translate([border, border]) offset(r = r) offset(delta = -r) difference() {
        square([iw, ih]);
        for (d = [[0, 0, iw, ih], [0, ih, iw, 0]])
            hull() { translate([d[0], d[1]]) circle(d = strut * 1.4); translate([d[2], d[3]]) circle(d = strut * 1.4); }
    }
}

// ---------------------------------------------------------------- slides
// Groove cross-section. Local X = depth into the part (0 = surface), local Y = height (centred).
module groove_2d() {
    a = groove_mouth() / 2; b = groove_width() / 2;
    polygon([[-1, -a], [groove_lip, -a], [groove_lip + groove_undercut, -b], [groove_depth, -b],
             [groove_depth, b], [groove_lip + groove_undercut, b], [groove_lip, a], [-1, a]]);
}
// Slider cross-section. Local X = across the gap (0 = gap centre, +X toward the drawer), local Y = height (centred).
// A double dovetail: the groove shape offset by `fit`, mirrored across the gap.
module slider_2d() {
    f = fit_();
    a = groove_mouth() / 2 - f; b = groove_width() / 2 - f;
    g = slide_gap / 2;
    t = slider_thickness / 2;
    d = f * (sqrt(2) - 1);            // keeps the 45° faces `fit` away from the groove's
    n = g + groove_lip + d;             // end of the neck
    m = n + groove_undercut;            // start of the full-height section
    polygon([[-t, -b], [-m, -b], [-n, -a], [n, -a], [m, -b], [t, -b],
             [t, b], [m, b], [n, a], [-n, a], [-m, b], [-t, b]]);
}

// Slider side outline (y along the slider, z centred). End profile traced from the original:
// a short steep arc, a 26° flank and a long arc into the top/bottom edge.
slider_end_profile = [[0, 4.236], [0.005, 4.098], [0.019, 3.96], [0.043, 3.824], [0.076, 3.69], [0.119, 3.558], [0.17, 3.429], [0.23, 3.305], [0.299, 3.185], [0.375, 3.069], [0.46, 2.96], [0.552, 2.857], [0.651, 2.76], [0.756, 2.67], [0.867, 2.588], [0.984, 2.513], [1.106, 2.447], [4.311, 0.845], [4.52, 0.744], [4.731, 0.649], [4.946, 0.561], [5.162, 0.479], [5.381, 0.403], [5.603, 0.334], [5.826, 0.271], [6.051, 0.214], [6.277, 0.164], [6.505, 0.121], [6.733, 0.084], [6.963, 0.054], [7.194, 0.03], [7.425, 0.013], [7.657, 0.003], [7.889, 0]];
module slider_side_2d() {
    h = slider_height() / 2;
    if (sk) sk_side_2d(h); else {
    corner = [for (p = slider_end_profile) [p[0], -h + p[1]]];
    polygon(concat(corner,                                                       // front bottom
                   [for (i = [len(corner) - 1 : -1 : 0]) [gd - corner[i][0], corner[i][1]]],   // back bottom
                   [for (p = corner) [gd - p[0], -p[1]]],                        // back top
                   [for (i = [len(corner) - 1 : -1 : 0]) [corner[i][0], -corner[i][1]]]));     // front top
    }
}
// Slider, in its own frame: x across (0 = gap centre, +x toward the drawer), y = 0..gd (front to back), z = height (centred).
// This is the left one; the right one is its mirror image (both thumbs push down). The levers, their bands and the bumps are in
// lib/slide_stops.scad: the slider clicks into the cabinet wall and stays there, the drawer clicks onto the slider.
module slider_body() {
    t = slider_thickness / 2;
    difference() {
        intersection() {
            place([0, 0, 0], X, Z, Y) linear_extrude(gd) slider_2d();
            // shaped ends (traced from the original) so it threads into the grooves
            place([-t - 2, 0, 0], Y, Z, X) linear_extrude(slider_thickness + 4) slider_side_2d();
        }
        place([t, 0, 0], Y, Z, neg(X)) ts_cut();
        // front end cut back on the drawer side: it finds the returning drawer's groove, and leaves room for that groove's closed end
        sk_front_cut();
    }
    if (!ts_hide) place([t, 0, 0], Y, Z, neg(X)) ts_levers();
    if (sk && sk_head) sk_head_add();
}
// Print flat on the drawer-side face.
module slider(right = false) if (ol_()) difference() { ol_slider(right); words(right ? "slider_right" : "slider_left"); } else {
    difference() {
        if (right) mirror(X) slider_body(); else slider_body();
        words(right ? "slider_right" : "slider_left");
        lever_ink(right ? "slider_right" : "slider_left");
    }
}

// ---------------------------------------------------------------- drawer
module gf_pocket() {
    r0 = 4; top = floor_t;
    module lvl(inset, z) translate([inset, inset, z]) linear_extrude(eps) rounded_square([gu - 2 * inset, gu - 2 * inset], r0 - inset);
    hull() { lvl(0, top); lvl(2.15, top - 2.15); }
    hull() { lvl(2.15, top - 2.15); lvl(2.15, top - 3.95); }
    hull() { lvl(2.15, top - 3.95); lvl(2.85, top - 4.65); }
    if (open_pockets) hull() { lvl(2.85, top - 4.65); lvl(2.85, covered_drawers ? -floor_skirt + floor_skin : closed_floor ? 0.6 : -1); }
}

module op_all() { op_body(); if (bt_things()) bn_all_fixed(); }
module drawer_floor() if (ol_()) difference() { ol_drawer(); words("drawer_floor"); } else if (lw_() > 0) difference() { ls_tray(); words("drawer_floor"); } else if (th_()) th_tray(); else if (op()) op_all(); else {
    difference() {
        union() {
            if (!bt_grid()) bt_body(); else difference() {
                translate([0, 0, -floor_skirt]) cube([gw, gd, floor_t + floor_skirt]);
                for (i = [0 : grid_width - 1], k = [0 : grid_depth - 1])
                    translate([i * gu, k * gu, eps]) gf_pocket();
            }
            if (or_drw()) or_floor_add(); else if (sd) sd_floor_add(); else xd_floor_add();
        }
        if (or_drw()) or_floor_cut(); else if (!sd) xd_floor_cut();
        if (!$jm_off && !sd) jm_marks("drawer_floor");
        words("drawer_floor");
    }
    if (!or_drw() && !sd) xd_floor_tines();
}

// Left drawer side in assembly position; the right side is its mirror image.
// It runs from the face to behind the back plate, so the groove stays open at the back:
// the drawer slides onto the sliders from there, and they stick out behind it when it is fully open.
module drawer_side_body() if (or_drw()) or_side(); else if (sd) sd_side(); else {
    difference() {
        translate([-dt, 0, side_z0]) cube([dt, drawer_len, drawer_height()]);
        // dovetail groove along the outer face, with a small lead-in at the back
        difference() { place([-dt, -1, slide_z()], X, Z, Y) linear_extrude(drawer_len + 2) groove_2d(); sk_groove_end(); }      // (closed at the front)
        if (sk) sk_drawer_mouth(); else hull() {
            // starts as the groove mouth (lips intact) and opens to 1.5 mm past the groove at the back end
            place([-dt, drawer_len - 3, slide_z()], X, Z, Y) linear_extrude(eps) translate([-1, -groove_mouth() / 2 + 0.05]) square([groove_lip + 1, groove_mouth() - 0.1]);
            place([-dt, drawer_len + eps, slide_z()], X, Z, Y) linear_extrude(eps) groove_lead_2d(1.5, 0.05);
        }
        xd_side_cut();
        if (!$jm_off && !sd) jm_marks("drawer_side_left");
    }
    // the bump the slider's front lever stops: stop face toward the front, ramp toward the back
    place([-dt + groove_depth, 0, slide_z()], Y, Z, neg(X)) ts_drawer_bump();
    xy_keys();
    xd_side_tines();
}
// Lead-in profile for a groove mouth: the groove widened by `e` on every edge and with no lips.
// (`shallow` keeps it a hair off the groove floor, so the two cuts don't share a plane)
module groove_lead_2d(e, shallow = 0) translate([-1, -groove_width() / 2 - e]) square([groove_depth + 1 - shallow, groove_width() + 2 * e]);

module drawer_side(right = false) if (ol_()) {} else if (th_()) th_side(right); else {
    difference() {
        if (right) translate([gw, 0, 0]) mirror(X) drawer_side_body(); else drawer_side_body();
        words(right ? "drawer_side_right" : "drawer_side_left");
    }
    drawer_lock_side_add(right);        // lock tooth on the outer face, near the front (lib/drawer_lock.scad)
}

// Back plate: sits between the drawer sides, held by the hooks of lib/joints_drawer.scad.
// Openings that save filament: plain rectangles from z = 21 (DRAWER BACK stands under them; it must be 14.6 at least, or a side lying in line pinches the strip below them between two hooks) to 9 mm under the plate's, starting where the long arms at
// its ends are rooted, the same distance in on both sides, with an 8 mm post about every two units (3 to 5 units wide: one, in the middle,
// right behind the crossing of the X in the cabinet's back). The bins stand in front of them; without bins (lib/bottoms.scad) there are none.
db_z0 = 21; db_rail = 9; db_post = 8; db_side = 22; db_arm = 18; db_r = 3;
function db_z1() = side_z0 + drawer_height() - db_rail;
function db_open() = bt_grid() && lighten_panels && grid_width > 1 && db_z1() - db_z0 >= 8;
module db_windows() {
    n = max(1, round(grid_width / 2)); p = (gw - 2 * db_side + db_post) / n;
    for (i = [0 : n - 1]) translate([db_side + i * p, db_z0]) offset(r = db_r) offset(delta = -db_r) square([p - db_post, db_z1() - db_z0]);
}
module drawer_back() if (!th_() && !ol_()) {
    difference() {
        if (or_drw()) or_dback(); else if (sd) sd_back(); else union() { translate([0, gd, side_z0]) cube([gw, bt, drawer_height()]); xd_back_add(); }
        if (!or_drw() && !sd) xd_back_cut();
        if (!$jm_off && !sd) jm_marks("drawer_back");
        words("drawer_back");
        if (db_open()) translate([0, gd - 1, 0]) mirror([0, -1, 0]) rotate([90, 0, 0]) linear_extrude(bt + 2) db_windows();
    }
    if (!or_drw() && !sd) xd_back_tines();
}
// Face frame: origin at the centre of the face's front surface, +X right, +Y up, +Z toward the user.
module face_frame() if (ol_()) ol_frame() children(); else place([face_cx, -face_t, face_cz()], X, Z, neg(Y)) children();

// Face blank: 45° chamfer on the front edges, rounded back edges (as in the original).
module face_blank() {
    c = face_chamfer; r = face_back_round;
    // safe edges: the outer front ends are rounded (rf) to stay inside the panels' rounded corners
    rf = safe_edges ? min(max(c, pc_r - panel_overhang), face_t - r - 0.5) : 0;
    // slab at depth y, inset by i on the sides and top, by ib along the bottom edge, and by is more on the sides
    module slab(y, i, ib, is = 0) translate([cab_x0 + front_side_gap + i + is, y, face_z0_() + ib]) cube([face_w - 2 * (front_side_gap + i + is), eps, face_h() - i - ib]);
    hull() {
        if (rf > 0)                     // round ends, 45° chamfer top and bottom
            for (d = [0 : rf / 8 : rf]) let (ch = max(0, c - d), rd = rf - sqrt(max(0, rf * rf - (rf - d) * (rf - d))))
                slab(-face_t + d, ch, ch, max(0, rd - ch));
        else slab(-face_t, c, c);
        slab(-face_t + max(c, rf), 0, 0);
        slab(-r - eps, 0, 0);
        // back edges (the face prints flat on its back, so these all meet the bed): on the top and sides the round, from
        // the edge face down to 45°, then a 45° chamfer to the bed (a teardrop: nothing overhangs more than 45°, and the
        // bed face is inset r·(2 - √2) instead of r). Along the bottom
        // the edge is level with the floor and sides, and the clip sockets come within 2 mm of it, so that
        // chamfer is only 0.5 mm.
        rb = min(r, 0.5);
        for (a = [15 : 15 : 45]) slab(-r + r * sin(a) - eps, r * (1 - cos(a)), max(0, r * sin(a) - r + rb));
        slab(-eps, r * (2 - sqrt(2)), rb);
    }
}

module drawer_face() if (ol_()) {} else if (lw_() > 0) ls_face(); else if (th_()) th_face(); else if (op()) { if (!op_one()) op_face(); } else {
    difference() {
        face_blank();
        if (or_drw()) or_face_cut(); else if (sd) sd_face_cut(); else xd_face_cut();
        if (!$jm_off && !sd) jm_marks("drawer_face");
        face_frame() { handle_cut(hs()); label_slot_cut(); }
        words("drawer_face");
    }
    if (or_drw()) or_face_add(); else if (sd) sd_face_add();
    face_frame() { if (!pull_off()) handle_add(hs()); label_slot_add(); }
}
function pull_off() = pull_apart || view_unit != "";
// the handle that stands on a separate front, alone. Above the front only: there is one change of color, where it starts
module front_pull() if (!ol_() && !(op() && op_one())) if (vl && !th_() && lw_() <= 0) { face_frame() if (hd_style(hs()) == "original") vl_pull(); }
    else face_frame() intersection() { if (th_() || lw_() > 0) th_pull(); else handle_add(hs()); translate([-1000, -500, 0]) cube(2000); }

// The assembled view shows the second color too (names, front levers). Every piece has a color of its own, a hair apart from its neighbors:
// by it the configurator knows the piece and can paint it (configurator/paint.js holds the same table). pc: the piece, pt: its text, pu: its symbols for use
pc_all = [["cabinet_side_left", "#3a3d41", "#f2f2e1"], ["cabinet_side_right", "#3a3d42", "#f2f2e2"], ["cabinet_top", "#3a3d43", "#f2f2e3"], ["cabinet_bottom", "#3a3d44", "#f2f2e4"], ["cabinet_back", "#3a3d45", "#f2f2e5"], ["floor_base", "#3a3d46", "#f2f2ef"],
    ["drawer_face", "#4a5fc1", "#f2f2e6"], ["drawer_side_left", "#4a5fc2", "#f2f2e7"], ["drawer_side_right", "#4a5fc3", "#f2f2e8"], ["drawer_back", "#4a5fc4", "#f2f2e9"], ["drawer_floor", "#4a5fc5", "#f2f2ea"], ["drawer_body", "#4a5fc7", "#f2f2ed"],
    ["slider_left", "#d9d4c7", "#1b1b1b"], ["slider_right", "#d9d4c8", "#1b1b1c"], ["labels", "#f2f2ee", "#1b1b1d"], ["bins", "#d9d4c9", "#1b1b20"], ["handles", "#4a5fc6", "#f2f2ee"], ["lock_bar", "#c0392b", "#f2f2eb"]];
// each drawer's front has a color of its own: #4a5fd0 for the bottom drawer, d1 for the next ... from the 11th on #4a6110, 11 ...; its text #f2f1e0, e1 ... #f2f010, 11 ... (paint.js: tag)
function pc_front(n) = (n == "drawer_face" || n == "drawer_floor" && (ol_() || op() && op_one())) && !is_undef($drawer_index);      // (a one-layer drawer is one piece: front and all)
function pc(n) = pc_front(n) ? str($drawer_index < 10 ? "#4a5fd" : "#4a61", $drawer_index) : pc_all[search([n == "drawer_floor" && op() ? "drawer_body" : n], pc_all)[0]][1];
function pt(n) = pc_front(n) ? str($drawer_index < 10 ? "#f2f1e" : "#f2f0", $drawer_index) : pc_all[search([n], pc_all)[0]][2];
pu_all = [["slider_left", "#1b1b1e"], ["slider_right", "#1b1b1f"], ["drawer_floor", "#f2f2ed"], ["cabinet_top", "#f2f2ec"], ["lock_bar", "#f2f2eb"]];
function pu(n) = pu_all[search([n], pu_all)[0]][1];
// words and marks in bins that are part of the drawer: their color goes with that of the words on all bins, their background is the drawer (paint.js: words)
function pw() = pc_front("drawer_floor") ? str($drawer_index < 10 ? "#f2f40" : "#f2f4", $drawer_index) : op() ? "#f2f491" : "#f2f490";
module things_view(n) if (n == "drawer_floor" && bn_fixed_ink()) color(pw()) bn_all_fixed("words");
module ink_view(n) if (vl) { vl_up(1) names_view(n); vl_up(2) lever_view(n); vl_up(3) things_view(n); } else { names_view(n); lever_view(n); things_view(n); }
module lever_view(n) if (lv_ink && (n == "slider_left" || n == "slider_right")) color(pu(n)) if (vl) vl_lever_ink(n); else jm_ink(n, "lever");
module names_view(n) if (jm_ink && assembly_marks && !(n == "drawer_floor" && op())) color(pt(n)) if (vl) vl_ink(n); else
    if (joint_dots || th_own(n) || ol_own(n) || ol_wall(n) || n == "slider_left" || n == "slider_right") jm_ink(n, "names"); else model_words(n, is_undef($drawer_index) ? 0 : $drawer_index, "second", 0.4);
module piece(n) { $wl_fn = vl ? 8 : undef; color(pc(n)) if (vl) { if (n == "drawer_floor" && dc_on()) { dc_rest(dc_parts()) vl_part(n); for (i = [0 : 3]) if (search([dc_names[i]], dc_parts())[0] != []) vl_up(4 + i) dc_body(dc_names[i]) vl_part(n); } else vl_part(n); } else part_asm(n); ink_view(n); }
module drawer() {
    if (bt_grid() && !only_bins) bn_all_loose();
    if (op()) { vp(4) piece("drawer_floor"); vp(5) { if (!op_one()) piece("drawer_face"); if (hs() == "flip_pull" && fp_ok()) color(pc("handles")) face_frame() fp_in_place(handle_flip_angle); } }
    else vp(4) piece("drawer_floor");
    if (!op()) vp(5) {
        for (n = ["drawer_side_left", "drawer_side_right", "drawer_back", "drawer_face"]) piece(n);
        if (hs() == "flip_pull" && fp_ok() && !ol_()) color(pc("handles")) face_frame() fp_in_place(handle_flip_angle);
    }
}

// ---------------------------------------------------------------- cabinet
module cabinet_side_body() {
    x_in = cab_x0 + wt;                 // inner face
    difference() {
        if (or_cab()) or_wall(); else union() { xw_blank(); ok_wall_blank(); }
        if (!or_cab()) xw_cut();
        if (!$jm_off && !sd) jm_marks("cabinet_side_left");
        // safe edges: 1 mm 45° chamfer on the outer front edge (it prints on the bed, so a chamfer, not a round)
        if (safe_edges) translate([cab_x0, 0, cab_z0 - panel_t - 1]) linear_extrude(cabinet_height + 2)
            polygon([[-1, -1], [1, -1], [-1, 1]]);
        for (k = [0 : num_drawers - 1]) in_drawer(k) if (ol_()) translate([x_in, 0, drawer_z(k) - ol_drop()]) { ol_wall_cut(); if (!lk_on()) ok_pocket(); } else {
            zc = drawer_z(k) + slide_z();
            op_wall_cut();
            // groove on the inner face: open at the front with a flared lead-in, closed at the back (the slider's back stop)
            place([x_in, -1, zc], neg(X), Z, Y) linear_extrude(gd + 1 + fit) groove_2d();
            // flared lead-in: no lips at the very front, widening 3 mm each way, narrowing to the groove mouth
            if (sk) translate([x_in, 0, zc]) sk_wall_mouth(); else hull() {
                place([x_in, -eps, zc], neg(X), Z, Y) linear_extrude(eps) groove_lead_2d(3, 0.05);
                place([x_in, groove_lead_in, zc], neg(X), Z, Y) linear_extrude(eps) translate([-1, -groove_mouth() / 2 + 0.05]) square([groove_depth + 1 - 0.05, groove_mouth() - 0.1]);
            }
        }
    }
    // the bumps the sliders' back levers stop: ramp toward the front (the sliders go in from the front), stop face toward the back
    for (k = [0 : num_drawers - 1]) in_drawer(k)
        if (ol_()) translate([x_in, 0, drawer_z(k) - ol_drop()]) ol_wall_rail(); else xw_rail() place([x_in - groove_depth, 0, drawer_z(k) + slide_z()], Y, Z, X) ts_wall_bump();
    if (!or_cab()) xw_tines();
}
module cabinet_side(right = false) {
    difference() {
        if (right) translate([cab_x0 + cab_x1, 0, 0]) mirror(X) cabinet_side_body(); else cabinet_side_body();
        side_wall_cut(right);
        xw_shared_cut(right);
        drawer_lock_wall_cut(right);
        x = right ? cab_x1 : cab_x0;
        words(right ? "cabinet_side_right" : "cabinet_side_left");
        if (assembly_marks && !$jm_off && ol_any()) ol_wall_words(right);
    }
    side_wall_add(right);
}

// Panel blank from z0 to z1 over the panel footprint. Edge treatment on the z0 and z1 perimeters: [type, size],
// type "round" or "chamfer". Hull of inset slabs, so it stays a single convex block.
module panel_blank(z0, z1, e0, e1) {
    module slab(z, i) translate([panel_x0 + i, panel_y0 + i, z])
        if (pc_r > i) linear_extrude(eps) xp_plan_2d([panel_x1 - panel_x0 - 2 * i, panel_y1 - panel_y0 - 2 * i], pc_r - i, max(0, pb_r - i));
        else cube([panel_x1 - panel_x0 - 2 * i, panel_y1 - panel_y0 - 2 * i, eps]);
    // inset at distance d (0..size) in from an edge treated with e
    function inset(e, d) = e[1] <= 0 ? 0 : e[0] == "round" ? e[1] - sqrt(max(0, e[1] * e[1] - (e[1] - d) * (e[1] - d))) : e[1] - d;
    hull() {
        for (d = [0 : max(e0[1], 0.01) / 6 : max(e0[1], 0.01)]) slab(z0 + min(d, e0[1]), inset(e0, min(d, e0[1])));
        for (d = [0 : max(e1[1], 0.01) / 6 : max(e1[1], 0.01)]) slab(z1 - eps - min(d, e1[1]), inset(e1, min(d, e1[1])));
    }
}

// Where a panel's tabs stand on the walls' ends there is no bevel, or it leaves an open groove in the side
module panel_on_wall(z, R) for (x = [cab_x0, cab_x1 - 1], r = R) translate([x, r[0], z]) cube([1, r[1] - r[0], panel_edge_chamfer + 0.01]);

module cabinet_top() {
    difference() {
        // prints top face up: chamfer underneath (bed), round on top 
        union() { panel_blank(cab_z1, cab_z1 + panel_t, ["chamfer", panel_edge_chamfer], ["round", pe_r]); panel_on_wall(cab_z1, xw_y0 > 0 ? [[0, xw_y0 + 0.5]] : []); drawer_lock_top_blank(); }
        if (or_cab()) or_panel_cut(true); else xp_cut(true);
        if (!$jm_off && !sd) jm_marks("cabinet_top");
        // underside (hidden once assembled): which panel, and which way is front
        words("cabinet_top");
        top_panel_cut();
        side_by_side_panel_cut(true);
        feet_top_cut();
        drawer_lock_top_cut();
    }
    top_panel_add();
    drawer_lock_top_add();
    if (or_cab()) or_panel_add(true); else xp_tines(true);
}

module cabinet_bottom() {
    difference() {
        // prints inner face down: round on the outer (under)side, chamfer on the inner face (bed)
        union() { panel_blank(cab_z0 - panel_t, cab_z0, ["round", pe_r], ["chamfer", panel_edge_chamfer]); panel_on_wall(cab_z0 - panel_edge_chamfer - 0.01, kc_tabs(-1)); feet_solid(); }
        if (or_cab()) or_panel_cut(false); else xp_cut(false);
        if (!$jm_off && !sd) jm_marks("cabinet_bottom");
        // lightening windows. With the opening for a folded carry handle (one rounded rectangle, cut in
        // bottom_panel_cut), an X in front of it and, if there's room, one behind it, with full struts between.
        if (lighten_panels) difference() { translate([cab_x0 + wt, 0, cab_z0 - panel_t - 1]) linear_extrude(panel_t + 2) {
            w = cab_x1 - cab_x0 - 2 * wt;
            if (!ch_slot) x_windows(w, cab_y1);
            else {
                // in front (its far border, 10, lands 8 mm in front of the opening) and behind: an X where the band
                // is at least 40 mm deep
                // each region gets a single diagonal strut, alternating so they zig-zag round the opening
                f1 = ch_open_rect[2] - 8;
                if (f1 - 10 >= 40) diag_windows(w, f1 + 10);
                b0 = ch_open_rect[3] + 8; b1 = cab_y1;
                if (b1 - 10 - b0 >= 40) translate([0, b0 - 10]) diag_windows(w, b1 - b0 + 10, flip = true);
                // beside the opening (wide cabinets), mirrored left and right
                sx = ch_open_rect[0] - 8 - (cab_x0 + wt);           // room from the panel's left window border
                if (sx - 10 >= 25) for (m = [0, 1]) translate([m * w, 0]) mirror([m, 0])
                    translate([0, ch_open_rect[2] - 10]) diag_windows(sx + 10, ch_open_rect[3] - ch_open_rect[2] + 20, flip = true);
            }
        } if (jc) { js_bottom_solid(); js_latch_solid(); } }
        // inside face: which way is front
        // (on the front strip in front of the lightening windows, under the bottom drawer)
        // (with the lock, 4.5 mm further back: clear of the finger relief over the unit below's lock bar)
        words("cabinet_bottom");
        bottom_panel_cut();
        side_by_side_panel_cut(false);
        feet_bottom_cut();
        drawer_lock_bottom_cut();
    }
    bottom_panel_add();
    if (or_cab()) or_panel_add(false); else xp_tines(false);
}

// Rectangle [0, size] with all corners rounded. The straight edges come from exact squares and the arcs sit a hair
// inside them, so the edges stay exactly on the rectangle (no float slivers where other cuts meet them).
module round_rect_2d(size, r) let (w = size[0], h = size[1]) hull() {
    for (c = [[r, r], [w - r, r], [w - r, h - r], [r, h - r]]) translate(c) circle(r - 1e-4);
    translate([0, r]) square([w, h - 2 * r]);
    translate([r, 0]) square([w - 2 * r, h]);
}
// Rectangle [0, size] with its corners rounded (r) or, where round[i] is false, chamfered at 45° by ch.
// Corners: 0 = (0,0), 1 = (x,0), 2 = (x,y), 3 = (0,y). The straight edges stay exactly on the rectangle.
module round_corners_2d(size, r, round = [true, true, true, true], ch = 0) {
    w = size[0]; h = size[1];
    difference() {
        square(size);
        for (i = [0 : 3]) {
            c = [[0, 0], [w, 0], [w, h], [0, h]][i];
            d = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i];     // into the rectangle from corner i
            if (round[i] && r > 0) difference() {
                translate(c - d * eps) scale(d) square(r + eps);
                translate(c + d * r) circle(r);
            } else if (!round[i] && ch > 0)
                polygon([c - d * eps, c + [d[0] * ch, -d[1] * eps], c + [-d[0] * eps, d[1] * ch]]);
        }
    }
}
module cabinet_back() {
    difference() {
        if (or_cab()) or_back_blank(); else xb_blank();
        if (!or_cab()) xb_cut();
        if (!$jm_off && !sd) jm_marks("cabinet_back");
        if (lighten_panels) difference() { place([cab_x0 + wt, back_y0 - 1, cab_z0], X, Z, Y) linear_extrude(panel_t + 2) bc_windows(cab_x1 - cab_x0 - 2 * wt, cab_z1 - cab_z0) x_windows(cab_x1 - cab_x0 - 2 * wt, cab_z1 - cab_z0); ol_back_solid(); if (jc) js_back_solid(); }
        ol_back_slots();
        translate([0, 0, jc && grid_width < 3 ? 14 - xj_H : 0]) words("cabinet_back");      // (snaps, narrow: below, clear of the springy tongues)
        bc_cut();
    }
    if (!or_cab()) xb_tines();
}

// The configurator builds the assembled view in pieces, side by side: view_piece = 0 .. 7; -1 = everything.
view_piece = -1;
module vp(i) if (view_piece < 0 || view_piece == i) children();
module cabinet() {
    vp(0) piece("cabinet_side_left");
    vp(1) piece("cabinet_side_right");
    vp(2) { piece("cabinet_top"); piece("cabinet_bottom"); }
    vp(0) top_bar_view("top_bar_left"); vp(1) top_bar_view("top_bar_right");
    vp(3) { piece("cabinet_back"); if (jm_ink) color(pt("cabinet_back")) bc_ink(); }
}

// Sliders sit half in the drawer groove, half in the wall groove.
// When a drawer opens, its sliders travel half as far.
module sliders(open = 0) for (right = [false, true]) vp(right ? 7 : 6) translate([(right ? gw + dt + slide_gap / 2 : -dt - slide_gap / 2) + (ol_() ? (right ? -oz_lk : oz_lk) : 0), -open / 2, slide_z()]) {
    if (!ol_simple_() && !op()) piece(right ? "slider_right" : "slider_left");
}

module assembly(open = 0) {
    cabinet();
    for (k = [0 : num_drawers - 1]) {
        o = k == num_drawers - 1 ? open : 0;
        in_drawer(k) {
            translate([0, -o, drawer_z(k)]) { drawer(); vp(5) face_frame() label_insert_in_place(); }
            translate([0, 0, drawer_z(k)]) sliders(o);
        }
    }
    vp(1) stacking_assembly();
    vp(0) feet_assembly();
    vp(3) drawer_lock_assembly();
    vp(1) side_by_side_assembly();
    if (floor_base != "none") vp(2) { color(pc("floor_base")) floor_base(); color(fb_rubber() ? "#2c2c2c" : pc("floor_base")) fb_feet(); }
}

// The view's units (view_unit, above).
module view_unit(n) {
    if (n == "floor_base") { if (floor_base != "none") color(pc("floor_base")) floor_base(); }
    else if (n == "base_feet") { if (floor_base != "none") color(fb_rubber() ? "#2c2c2c" : pc("floor_base")) fb_feet(); }
    else
    if (n == "labels") label_insert_in_place_at0();
    else if (n == "pull") color(pc("drawer_face")) front_pull();
    else if (n == "handles") { if (hs() == "flip_pull" && fp_ok() && !ol_()) color(pc("handles")) face_frame() fp_in_place(0); }
    else if (n == "carry_handle") { if (carry_handle) color("#e8a33a") if (vl) vl_carry_handle(); else carry_handle(); }
    else if (n == "ch_dowel") { if (carry_handle) color("#9aa0a6") for (m = [0, 1]) mirror([m, 0, 0]) ch_pin_asm(); }
    else if (n == "feet") { if (vl) vl_feet(); else feet_assembly(); }
    else if (n == "lock") drawer_lock_assembly();
    else if (n == "joining") side_by_side_assembly();
    else if (n == "back_code") bc_view();
    else if (n == "bin") bn_view(bin_no);
    else if (n == "top_bar_left" || n == "top_bar_right") top_bar_view(n);
    else piece(n);
}
// a bar of the solid joints, home in its side
module top_bar_one() xw_edges() if ($e > 0) sd_bar();
module top_bar_view(n) if (sd) color(pc(n == "top_bar_left" ? "cabinet_side_left" : "cabinet_side_right")) if (n == "top_bar_right") translate([cab_x0 + cab_x1, 0, 0]) mirror(X) top_bar_one(); else top_bar_one();
module label_insert_in_place_at0() face_frame() label_insert_in_place();

// ---------------------------------------------------------------- print poses
// 4×4 matrices taking a part from its assembly position to its print orientation (bed at z = 0, part near the origin).
// Chosen so that overhangs stay within 45° and clips lie along the layers:
//   drawer floor flat; drawer sides on their inner face; drawer back on its rear face; faces flat on their inner face
//   (outside face up, so it gets the top-surface finish);
//   sliders on their drawer-side face; cabinet walls on their outer face; top panel top-up; bottom panel inner-face-down;
//   cabinet back on its inner face.
function m_rot_y(a) = [[cos(a), 0, sin(a), 0], [0, 1, 0, 0], [-sin(a), 0, cos(a), 0], [0, 0, 0, 1]];
function m_rot_x(a) = [[1, 0, 0, 0], [0, cos(a), -sin(a), 0], [0, sin(a), cos(a), 0], [0, 0, 0, 1]];
function m_tr(v) = [[1, 0, 0, v[0]], [0, 1, 0, v[1]], [0, 0, 1, v[2]], [0, 0, 0, 1]];
function print_pose(name) =
    name == "drawer_floor"       ? m_tr([0, 0, ol_() ? ol_drop() : lw_() > 0 ? -th_z0 : th_() ? -th_tz : floor_skirt]) :
    name == "drawer_body"        ? m_tr([-cab_x0, 0, -op_z0()]) :                         // as it stands
    name == "drawer_side_left"   ? m_rot_y(90) * m_tr([th_() ? -th_si() : 0, 0, -side_z0]) :                 // inner face (x = 0) down
    name == "drawer_side_right"  ? m_rot_y(-90) * m_tr([-gw + (th_() ? th_si() : 0), 0, -side_z0]) :              // inner face (x = gw) down
    name == "drawer_back"        ? m_rot_x(90) * m_tr([0, -gd, -side_z0]) :         // inner face (y = gd) down
    name == "drawer_face"        ? m_tr([-cab_x0, -face_z0_(), 0]) * m_rot_x(-90) :           // flat: inner face (y = 0) down, outside face up
    ol_() && (name == "slider_left" || name == "slider_right") ? m_rot_x(180) * m_tr([0, -gd, slide_z() + oz_drop - oz_top_z]) :
    name == "slider_left"        ? m_tr([slider_height() / 2, 0, slider_thickness / 2]) * m_rot_y(90) :   // drawer face (+x) down
    name == "slider_right"       ? m_tr([slider_height() / 2, 0, slider_thickness / 2]) * m_rot_y(-90) :
    name == "cabinet_side_left"  ? m_rot_y(-90) * m_tr([-cab_x0, 0, -cab_z0 + panel_t]) :           // outer face (x = cab_x0) down
    name == "cabinet_side_right" ? m_rot_y(90) * m_tr([-cab_x1, 0, -cab_z0 + panel_t]) :            // outer face (x = cab_x1) down
    name == "cabinet_top"        ? m_tr([-panel_x0, -panel_y0, -cab_z1]) :                // top face up
    name == "cabinet_bottom"     ? m_rot_x(180) * m_tr([-panel_x0, -panel_y1, -cab_z0]) : // inner face (z = cab_z0) down
    name == "cabinet_back"       ? m_rot_x(90) * m_tr([-panel_x0, -back_y0, -cab_z0 + panel_t]) :   // inner face (y = back_y0) down
    name == "floor_base"         ? m_tr([-panel_x0, -panel_y0, -fb_z0]) :                 // as it stands
    m_tr([0, 0, 0]);
module posed(name) if (print_layout) multmatrix(print_pose(name)) children(); else children();

// ---------------------------------------------------------------- test-coupon helpers
// Any part in its assembly position, by name.
module part_asm(name) {
    if (name == "drawer_floor") drawer_floor();
    else if (name == "drawer_body") op_all();
    else if (name == "drawer_side_left") drawer_side();
    else if (name == "drawer_side_right") drawer_side(right = true);
    else if (name == "drawer_back") drawer_back();
    else if (name == "drawer_face") drawer_face();
    else if (name == "slider_left") slider();
    else if (name == "slider_right") slider(right = true);
    else if (name == "cabinet_side_left") cabinet_side();
    else if (name == "cabinet_side_right") cabinet_side(right = true);
    else if (name == "cabinet_top") cabinet_top();
    else if (name == "cabinet_bottom") cabinet_bottom();
    else if (name == "cabinet_back") cabinet_back();
    else if (name == "top_bar_left") { top_bar_one(); }
    else if (name == "top_bar_right") translate([cab_x0 + cab_x1, 0, 0]) mirror(X) { top_bar_one(); }
    else if (name == "drawer_floor_supports") { sd_floor_supports(); }
}
function m_apply(M, p) = [for (i = [0 : 2]) M[i][0] * p[0] + M[i][1] * p[1] + M[i][2] * p[2] + M[i][3]];
function box_corners(lo, hi) = [for (x = [lo[0], hi[0]], y = [lo[1], hi[1]], z = [lo[2], hi[2]]) [x, y, z]];
// lowest corner of an assembly-space box after the part's print pose
function posed_box_min(name, lo, hi) = let (c = [for (q = box_corners(lo, hi)) m_apply(print_pose(name), q)])
    [min([for (q = c) q[0]]), min([for (q = c) q[1]]), min([for (q = c) q[2]])];
function posed_box_size(name, lo, hi) = let (c = [for (q = box_corners(lo, hi)) m_apply(print_pose(name), q)])
    [max([for (q = c) q[0]]) - min([for (q = c) q[0]]), max([for (q = c) q[1]]) - min([for (q = c) q[1]]), max([for (q = c) q[2]]) - min([for (q = c) q[2]])];
// The piece of part `name` inside the assembly-space box [lo, hi], in the part's print orientation, with the box's
// lowest corner at the origin. Children (optional) are extra cuts in assembly space, e.g. a label.
// Note the box's bottom must coincide with the part's bed face for the piece to sit on the bed.
module coupon_chunk(name, lo, hi) {
    translate(-posed_box_min(name, lo, hi)) multmatrix(print_pose(name)) difference() {
        intersection() { part_asm(name); translate(lo) cube(hi - lo); }
        if ($children > 0) children();
    }
}

// ---------------------------------------------------------------- output
if (part == "assembly" && view_unit != "") in_drawer(export_drawer) view_unit(view_unit);
else if (part == "assembly" && only_bins) bn_all_loose();
else if (part == "assembly") assembly(drawer_open);
else in_drawer(export_drawer) export_part(part);

// Single parts. Drawer parts are built for drawer `export_drawer`.
module export_part(part) {
where(part);
if (part == "drawer_floor") posed(part) dc_rest(drawer_apart) drawer_floor();
if (part == "drawer_floor_supports") posed("drawer_floor") sd_floor_supports();        // (joint_style = "solid", covered drawers: printed together with the bottom)
else if (part == "drawer_body") posed(part) dc_rest(drawer_apart) op_all();
else if (part == "drawer_side_left") posed(part) drawer_side();
else if (part == "drawer_side_right") posed(part) drawer_side(right = true);
else if (part == "drawer_back") posed(part) drawer_back();
else if (part == "drawer_face") posed(part) drawer_face();
else if (part == "drawer_face_pull") posed("drawer_face") translate([0, 0.05, 0]) front_pull();      // (a hair into the front, so that no layer falls between the two)
else if (part == "slider_left") posed(part) slider();
else if (part == "slider_right") posed(part) slider(right = true);
else if (part == "cabinet_side_left") posed(part) cabinet_side();
else if (part == "cabinet_side_right") posed(part) cabinet_side(right = true);
else if (part == "cabinet_top") posed(part) cabinet_top();
else if (part == "cabinet_bottom") posed(part) cabinet_bottom();
else if (part == "cabinet_back") posed(part) cabinet_back();
else if (part == "release_key") xf_key();
else if (part == "release_clips" && (js || mj)) js_clips();
else if (part == "fit_gauge" && mj) mj_gauge();
else if (part == "top_bar_left" && sd) translate([0, 0, -sb_lo]) sd_bar();       // on its lower edge
else if (part == "top_bar_right" && sd) mirror([0, 1, 0]) translate([0, 0, -sb_lo]) sd_bar();
else if (part == "top_bar_no_click" && sd) translate([0, 0, -sb_lo]) sd_bar(false);
else if (part == "fit_gauge" && js) js_gauge();
else {
    for (n = jm_parts) if (part == str(n, "_jmarks")) posed(n) jm_ink(n);
    for (n = ["slider_left", "slider_right", "drawer_body"], w = ["names", "lever"]) if (part == str(n, "_", w)) posed(n) jm_ink(n, w);
    for (n = ["drawer_floor", "drawer_body"]) if (part == str(n, "_things") && bn_fixed_ink()) posed(n) bn_all_fixed("words");
    for (n = ["drawer_floor", "drawer_body"], b = dc_parts()) if (part == str(n, "_", b)) posed(n) dc_body(b) part_asm(n);
    handles_part(part);
    labels_part(part);
    stacking_part(part);
    side_by_side_part(part);
    feet_part(part);
    drawer_lock_part(part);
    bins_part(part);
    floor_base_part(part);
}
}
