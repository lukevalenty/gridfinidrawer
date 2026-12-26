#!/usr/bin/env node
// GridfiniDrawer cabinets without the page: check settings, get links, read links. The guide: https://lukevalenty.github.io/gridfinidrawer/llms.txt
// Made by configurator/agents.mjs from tools/cabinet.js and the page's own files. Do not change it here: https://github.com/lukevalenty/gridfinidrawer
'use strict';
const PACKED = [{"name":"part","value":"assembly","section":"Part","file":"gridfinidrawer.scad","options":[{"value":"assembly","label":"assembly"},{"value":"drawer_floor","label":"drawer_floor"},{"value":"drawer_body","label":"drawer_body"},{"value":"drawer_side_left","label":"drawer_side_left"},{"value":"drawer_side_right","label":"drawer_side_right"},{"value":"drawer_back","label":"drawer_back"},{"value":"drawer_face","label":"drawer_face"},{"value":"slider_left","label":"slider_left"},{"value":"slider_right","label":"slider_right"},{"value":"labels","label":"labels"},{"value":"labels_plate","label":"labels_plate"},{"value":"labels_text","label":"labels_text"},{"value":"handle","label":"handle"},{"value":"handles","label":"handles"},{"value":"carry_handle","label":"carry_handle"},{"value":"ch_dowel","label":"ch_dowel"},{"value":"ch_dowels","label":"ch_dowels"},{"value":"tpu_feet","label":"tpu_feet"},{"value":"cabinet_bottom_feet","label":"cabinet_bottom_feet"},{"value":"release_key","label":"release_key"},{"value":"lock_portal","label":"lock_portal"},{"value":"lock_bar","label":"lock_bar"},{"value":"lock_bar_marks","label":"lock_bar_marks"},{"value":"lock_top_marks","label":"lock_top_marks"},{"value":"sbs_key","label":"sbs_key"},{"value":"sbs_keys","label":"sbs_keys"},{"value":"sbs_plugs","label":"sbs_plugs"},{"value":"sbs_tall_key","label":"sbs_tall_key"},{"value":"sbs_tall_keys","label":"sbs_tall_keys"},{"value":"cabinet_side_left","label":"cabinet_side_left"},{"value":"cabinet_side_right","label":"cabinet_side_right"},{"value":"cabinet_top","label":"cabinet_top"},{"value":"cabinet_bottom","label":"cabinet_bottom"},{"value":"cabinet_back","label":"cabinet_back"}],"note":"","kind":"select"},{"name":"print_layout","value":true,"section":"Part","file":"gridfinidrawer.scad","note":"Export single parts in their print orientation, on the bed (off = in assembly position)","kind":"bool"},{"name":"export_drawer","value":0,"section":"Part","file":"gridfinidrawer.scad","min":0,"step":1,"max":7,"note":"Which drawer (0 = bottom) single drawer parts are exported for, when drawers differ in height","kind":"range"},{"name":"drawer_open","value":0,"section":"Part","file":"gridfinidrawer.scad","min":0,"step":1,"max":400,"note":"Pull the top drawer out in the assembly view (mm)","kind":"range"},{"name":"grid_unit","value":42,"section":"Grid","file":"gridfinidrawer.scad","note":"Standard Gridfinity grid unit. Change at your own risk.","kind":"number"},{"name":"grid_width","value":4,"section":"Grid","file":"gridfinidrawer.scad","min":1,"step":1,"max":8,"note":"","kind":"range"},{"name":"grid_depth","value":4,"section":"Grid","file":"gridfinidrawer.scad","min":2,"step":1,"max":8,"note":"","kind":"range"},{"name":"num_drawers","value":3,"section":"Grid","file":"gridfinidrawer.scad","min":1,"step":1,"max":28,"note":"","kind":"range"},{"name":"bin_units","value":6,"section":"Drawer height","file":"gridfinidrawer.scad","min":4,"step":1,"max":20,"note":"Size the drawers for Gridfinity bins this many height units tall (7 mm per unit)","kind":"range"},{"name":"drawer_bin_units","value":[],"section":"Drawer height","file":"gridfinidrawer.scad","note":"Per-drawer bin heights, bottom drawer first, e.g. [6, 6, 4]. Empty, or missing entries, use bin_units. \"one layer\": as low as the pencils or markers in it allow; \"slim\": 24.2 mm.","kind":"list"},{"name":"bin_stacking_lip","value":true,"section":"Drawer height","file":"gridfinidrawer.scad","note":"Leave room for the bins' stacking lip","kind":"bool"},{"name":"bin_headroom","value":2.35,"section":"Drawer height","file":"gridfinidrawer.scad","note":"Extra headroom above the bins, in the tightest drawer (the top one)","kind":"number"},{"name":"drawer_face_clearance","value":2.5,"section":"Drawer height","file":"gridfinidrawer.scad","note":"Gap between drawer faces","kind":"number"},{"name":"covered_drawers","value":false,"section":"Drawer height","file":"gridfinidrawer.scad","note":"Covered drawers, for a carrying case: each drawer's underside closes off the drawer below just above its bins, and the cabinet roof does the same for the top drawer, so nothing spills out of the bins. Packs the drawers about 7.6 mm tighter each, too.","kind":"bool"},{"name":"cover_gap","value":1,"section":"Drawer height","file":"gridfinidrawer.scad","min":0.5,"step":0.1,"max":4,"note":"Covered drawers: gap from the bin tops to the bottom edges of the drawer above (its floor lies 1.1 mm higher). The face gap is capped to it.","kind":"range"},{"name":"one_layer_groove","value":"round","section":"Drawer height","file":"gridfinidrawer.scad","options":[{"value":"round","label":"round"},{"value":"ridges","label":"ridges"}],"note":"The lanes of one-layer drawers: round grooves with an open section at the front to pick from, or a flat floor with ridges from front to back","kind":"select"},{"name":"wall_thickness","value":7.5,"section":"Thickness","file":"gridfinidrawer.scad","min":5,"step":0.1,"max":12,"note":"Main wall thickness: panels, drawer faces and backs. The rails follow it unless overridden.","kind":"range"},{"name":"rail_thickness","value":0,"section":"Thickness","file":"gridfinidrawer.scad","min":0,"step":0.1,"max":12,"note":"Cabinet side walls and drawer sides (they carry the slide grooves). 0 = wall_thickness - 0.2, as in the original.","kind":"range"},{"name":"face_thickness","value":0,"section":"Thickness","file":"gridfinidrawer.scad","min":0,"step":0.1,"max":14,"note":"Drawer faces: 0 = wall_thickness + face_skin (8.9 mm, as in the original)","kind":"range"},{"name":"face_skin","value":1.4,"section":"Thickness","file":"gridfinidrawer.scad","min":0.8,"step":0.1,"max":3,"note":"Solid skin left in front of the blind clip sockets in each drawer face, so no fastener shows","kind":"range"},{"name":"face_chamfer","value":2,"section":"Thickness","file":"gridfinidrawer.scad","min":0,"step":0.25,"max":4,"note":"Front edges of the drawer faces: 45° chamfer; back edges: round","kind":"range"},{"name":"face_back_round","value":2,"section":"Thickness","file":"gridfinidrawer.scad","min":0,"step":0.25,"max":4,"note":"","kind":"range"},{"name":"front_side_gap","value":0,"section":"Thickness","file":"gridfinidrawer.scad","min":0,"step":0.1,"max":1,"note":"The faces are this much narrower at their left and right ends, for cabinets that stand side by side: their faces would touch. Nothing else moves","kind":"range"},{"name":"panel_thickness","value":0,"section":"Thickness","file":"gridfinidrawer.scad","min":0,"step":0.1,"max":12,"note":"Overrides, 0 = wall_thickness","kind":"range"},{"name":"drawer_back_thickness","value":0,"section":"Thickness","file":"gridfinidrawer.scad","min":0,"step":0.1,"max":12,"note":"","kind":"range"},{"name":"grid_extra_thickness","value":5,"section":"Drawer","file":"gridfinidrawer.scad","note":"Extra material under the Gridfinity profile in the drawer floor","kind":"number"},{"name":"open_pockets","value":true,"section":"Drawer","file":"gridfinidrawer.scad","note":"Leave the Gridfinity pockets open at the bottom","kind":"bool"},{"name":"closed_floor","value":false,"section":"Drawer","file":"gridfinidrawer.scad","note":"Close them with a 0.6 mm skin on the bed (covered drawers always have one of 0.8): a floor with it is about as stiff as an open one that is 2 mm deeper","kind":"bool"},{"name":"drawer_bottom","value":"gridfinity","section":"Drawer","file":"gridfinidrawer.scad","options":[{"value":"gridfinity","label":"Gridfinity pockets"},{"value":"flat","label":"Flat"},{"value":"pencils","label":"Pencil lanes"},{"value":"thin_markers","label":"Thin marker lanes"},{"value":"markers","label":"Marker lanes"},{"value":"pens","label":"Pen lanes"},{"value":"dividers","label":"Compartments"},{"value":"things","label":"Bins as part of the bottom"}],"note":"What the inside of the drawers' bottoms is like. All of them fit the same walls. Lanes are for one layer of pencils, pens or markers, from front to back","kind":"select"},{"name":"drawer_bottoms","value":[],"section":"Drawer","file":"gridfinidrawer.scad","note":"Per drawer, bottom drawer first, e.g. [\"dividers\", \"\", \"pencils\"]. Empty, or missing entries, use drawer_bottom.","kind":"list"},{"name":"divider_layouts","value":[],"section":"Drawer","file":"gridfinidrawer.scad","note":"Compartments, per drawer: [[lines, mm from the left], [lines, mm from the front], \"walls taken out\"], see lib/bottoms.scad; or how many equal parts each way, e.g. [3, 2, \"\"]. Empty: one per unit of width, two units deep","kind":"list"},{"name":"divider_height","value":0,"section":"Drawer","file":"gridfinidrawer.scad","min":0,"step":1,"max":140,"note":"Compartments: height of their walls. 0 = level with the drawer's sides","kind":"range"},{"name":"divider_scoops","value":true,"section":"Drawer","file":"gridfinidrawer.scad","note":"Compartments: a curve at the front of each, to slide small things up on","kind":"bool"},{"name":"flat_floor_thickness","value":0,"section":"Drawer","file":"gridfinidrawer.scad","min":0,"step":0.2,"max":12,"note":"Bottoms other than Gridfinity: thickness of the plate. 0 = the least the hooks need (3.8, or 4.6)","kind":"range"},{"name":"low_drawers","value":false,"section":"Drawer","file":"gridfinidrawer.scad","note":"Lower drawers: the sides, front and back reach 1.1 mm below the floor instead of 2.5, so every drawer takes 1.4 mm less height. The floor and all joints stay as they are. For open drawers only: covered ones need the height for the ribs between their sides and fronts. With the drawer lock the floor has to be 6 or deeper: its tooth needs the height under the slide groove.","kind":"bool"},{"name":"handle_style","value":"original","section":"Drawer","file":"gridfinidrawer.scad","options":[{"value":"original","label":"Original pull"},{"value":"flip_pull","label":"Fold-out pull (flush)"},{"value":"none","label":"None"}],"note":"The handle on each drawer. Original: a solid pull, part of the face. Fold-out: a flap that sits flush, clicks in and swings out to pull on","kind":"select"},{"name":"handle_style_each","value":[],"section":"Drawer","file":"gridfinidrawer.scad","note":"The same drawer by drawer, bottom drawer first. Empty, or missing entries, use handle_style. (One-layer drawers have a pull of their own)","kind":"list"},{"name":"drawer_things","value":[],"section":"Bins","file":"gridfinidrawer.scad","note":"EXPERIMENTAL, not printed yet. The bins in each drawer, bottom drawer first: [[kind, x, y, squares wide, squares deep, quarter turns, answers, height], ...], for example [\"wrenches\", 0, 0, 2, 5, 0, [[\"sizes\", [13, 10, 8]]], 0]; see lib/bins_drawer.scad. With the bottom \"gridfinity\" they are loose bins, with \"things\" part of the drawer","kind":"list"},{"name":"bin_label_style","value":"raised","section":"Bins","file":"gridfinidrawer.scad","options":[{"value":"raised","label":"Raised"},{"value":"engraved","label":"Engraved"},{"value":"color","label":"Flush in a second color"},{"value":"click","label":"Click-in labels"},{"value":"none","label":"None"}],"note":"The words on them. Click: a holder for the drawers' click-in labels, on the kinds that have room for it","kind":"select"},{"name":"only_bins","value":false,"section":"Bins","file":"gridfinidrawer.scad","note":"No cabinet, only the bins below, for a drawer that you already have","kind":"bool"},{"name":"own_drawer_width","value":8,"section":"Bins","file":"gridfinidrawer.scad","min":1,"step":1,"max":14,"note":"Its size in squares of 42 mm","kind":"range"},{"name":"own_drawer_depth","value":10,"section":"Bins","file":"gridfinidrawer.scad","min":1,"step":1,"max":14,"note":"","kind":"range"},{"name":"own_drawer_things","value":[],"section":"Bins","file":"gridfinidrawer.scad","note":"The bins in it, one list like those above","kind":"list"},{"name":"drawer_slides","value":"sliders","section":"Slides","file":"gridfinidrawer.scad","options":[{"value":"sliders","label":"With sliders"},{"value":"simple","label":"Simple without sliders"}],"note":"How the drawers slide. With sliders: open all the way, strong while open. Simple: fewer parts; opens two thirds, for light things (lib/simple_side.scad)","kind":"select"},{"name":"drawer_slides_each","value":[],"section":"Slides","file":"gridfinidrawer.scad","note":"The same drawer by drawer, bottom drawer first, e.g. [\"sliders\", \"simple\"]. Empty, or missing entries, use drawer_slides.","kind":"list"},{"name":"simple_stop","value":true,"section":"Slides","file":"gridfinidrawer.scad","note":"Simple drawers: stop when two thirds open; pressing the two levers on the drawer's sides lets it out","kind":"bool"},{"name":"simple_drawer_build","value":"body_front","section":"Slides","file":"gridfinidrawer.scad","options":[{"value":"body_front","label":"Body and front"},{"value":"one_piece","label":"One piece"},{"value":"parts","label":"Five parts"}],"note":"A simple drawer's parts: its body (bottom, sides, back) in one piece and a front that clicks on; everything in one piece; or five parts (lib/one_piece.scad)","kind":"select"},{"name":"wall_takes_both","value":true,"section":"Slides","file":"gridfinidrawer.scad","note":"Every wall gets both grooves, the sliders' and the simple drawers', so that any drawer can be changed for the other kind later","kind":"bool"},{"name":"firm_corners","value":false,"section":"Slides","file":"gridfinidrawer.scad","note":"Drawers with sliders get firmer corners. Extra ribs keep a side from going on the wrong way, the slide groove is closed in front, two small ribs squeeze each upper corner","kind":"bool"},{"name":"one_layer_pull","value":"columns","section":"Slides","file":"gridfinidrawer.scad","options":[{"value":"columns","label":"columns"},{"value":"push_button","label":"push_button"}],"note":"EXPERIMENTAL, not printed yet. The pull of thin drawers: handles left, middle and right by turns, or on every drawer the same arm in the middle that a push button swings out (cabinets narrower than 4: a small grip in the middle)","kind":"select"},{"name":"one_layer_stop","value":false,"section":"Slides","file":"gridfinidrawer.scad","note":"EXPERIMENTAL, not printed yet (an earlier design did not hold well): thin drawers without sliders stop before they fall out. To take one out, press the two pads on its sides inward, just in front of the cabinet","kind":"bool"},{"name":"one_layer_keys","value":false,"section":"Slides","file":"gridfinidrawer.scad","note":"EXPERIMENTAL, not printed yet: thin pencil drawers get a small flap under the front end of every pencil. Push one up from below and that pencil's end rises","kind":"bool"},{"name":"slider_thickness","value":5.6,"section":"Slides","file":"gridfinidrawer.scad","note":"Thickness of the slider bar (half rides in the drawer side, half in the cabinet wall) whole 0.2 mm layers","kind":"number"},{"name":"slide_gap","value":0.7,"section":"Slides","file":"gridfinidrawer.scad","note":"Gap between a drawer side and the cabinet wall","kind":"number"},{"name":"groove_depth","value":2.8,"section":"Slides","file":"gridfinidrawer.scad","note":"Groove depth, in both the drawer side and the cabinet wall","kind":"number"},{"name":"groove_lip","value":0.8,"section":"Slides","file":"gridfinidrawer.scad","note":"Thickness of the lips that hold the dovetail","kind":"number"},{"name":"groove_undercut","value":1,"section":"Slides","file":"gridfinidrawer.scad","note":"45° undercut below each lip","kind":"number"},{"name":"groove_lead_in","value":12,"section":"Slides","file":"gridfinidrawer.scad","note":"Flared lead-in at the front of the cabinet grooves","kind":"number"},{"name":"slide_max_width","value":31.35,"section":"Slides","file":"gridfinidrawer.scad","note":"Largest slide groove (the original's 31.35 mm). Taller drawers share this slider; shorter drawers get a smaller one. 0 = no cap.","kind":"number"},{"name":"panel_overhang","value":0,"section":"Cabinet","file":"gridfinidrawer.scad","note":"How far the top, bottom and back panels overhang the side walls","kind":"number"},{"name":"lighten_panels","value":true,"section":"Cabinet","file":"gridfinidrawer.scad","note":"Cut X-shaped windows in the bottom and back panels","kind":"bool"},{"name":"panel_edge_round","value":1,"section":"Cabinet","file":"gridfinidrawer.scad","min":0,"step":0.25,"max":3,"note":"Outer edges of the top and bottom panels (as in the original): a round on the edge that prints on top, a 45° chamfer on the edge that prints on the bed","kind":"range"},{"name":"panel_edge_chamfer","value":0.75,"section":"Cabinet","file":"gridfinidrawer.scad","min":0,"step":0.25,"max":3,"note":"","kind":"range"},{"name":"safe_edges","value":false,"section":"Cabinet","file":"gridfinidrawer.scad","note":"Round off every outermost corner and edge, so a carried cabinet has nothing to catch a hand on: the cabinet's vertical corners (top, bottom and back panels, and the drawer faces' ends below them), the top and bottom panels' outer edges, and the side walls' front edges","kind":"bool"},{"name":"safe_corner_r","value":6,"section":"Cabinet","file":"gridfinidrawer.scad","min":2,"step":0.5,"max":12,"note":"Safe edges: radius of the cabinet's front corners (top, bottom and the drawer faces' ends)","kind":"range"},{"name":"safe_edge_r","value":2.5,"section":"Cabinet","file":"gridfinidrawer.scad","min":1,"step":0.25,"max":3.5,"note":"Safe edges: radius of all the other outer edges, round the top, the bottom and the back","kind":"range"},{"name":"assembly_marks","value":true,"section":"Cabinet","file":"gridfinidrawer.scad","note":"Names on the parts (LEFT DRAWER, right slider ...), on faces that are hidden once it is assembled","kind":"bool"},{"name":"joint_marks","value":"engraved","section":"Cabinet","file":"gridfinidrawer.scad","options":[{"value":"engraved","label":"engraved"},{"value":"color","label":"color"}],"note":"The names: engraved, or filled flush with a second color","kind":"select"},{"name":"lever_marks","value":"follow","section":"Cabinet","file":"gridfinidrawer.scad","options":[{"value":"follow","label":"follow"},{"value":"color","label":"color"},{"value":"none","label":"none"}],"note":"The unlock levers on the sliders, with an arrow and an open padlock, for everyday use: in a second color, or plain. follow: as the names","kind":"select"},{"name":"joint_dots","value":false,"section":"Cabinet","file":"gridfinidrawer.scad","note":"Also dots (drawer) and bars (cabinet) beside every joint: the same number on both parts that go together","kind":"bool"},{"name":"foolproof","value":true,"section":"Cabinet","file":"gridfinidrawer.scad","note":"Key the parts so they only go together one way: panels can't be swapped or flipped, sliders can't go in backwards","kind":"bool"},{"name":"fit","value":0.15,"section":"Fit","file":"gridfinidrawer.scad","note":"Clearance for slides and clip prongs","kind":"number"},{"name":"socket_fit","value":0.6,"section":"Fit","file":"gridfinidrawer.scad","note":"Extra clearance across the thickness of a clip","kind":"number"},{"name":"socket_taper","value":true,"section":"Fit","file":"gridfinidrawer.scad","note":"Sockets taper as one gentle slope from the mouth to where the barbs snap in, so the prongs flex gradually all the way in instead of all at once at the mouth (off = straight throat). Retention is the same: the barbs still drop behind the full ledge at the far end.","kind":"bool"},{"name":"drawer_lock","value":"none","section":"Drawer lock","file":"gridfinidrawer.scad","options":[{"value":"none","label":"none"},{"value":"blade","label":"blade"}],"note":"Lock blades in both front corners, joined over the drawers and worked by one sliding bar in the top panel's front edge (its other settings: lib/drawer_lock.scad)","kind":"select"},{"name":"xc_post","value":1,"section":"Parameters","file":"lib/xclip.scad","note":"Crossed clips: the any-order joint of the cabinet and the drawers.  Every joint is an edge between two panels. Panel A leaves along its own outward normal, panel B along its own. One clip of each holds the other: it bends and clicks when the OTHER panel is pushed on along its tines, and drops in sideways, unbent, when its own panel is pushed on. So it does not matter which panel was there first.  Frame of a clip (place(o, U, V, W)): u along the edge, v out of the owner's edge into the neighbour (0 = the neighbour's inner face), w across the owner's thickness (0 = its inner face, growing outward = the way the owner leaves). The socket is open toward +w, all the way out of the neighbour's end; a face socket (blind) is closed there.  Clip: [r, vb, vt, t, b, h, w0, n]  r root depth in the owner, vb catch depth, vt tip, t tine width, b barb, h tine height,        w0 the tine's inner side, n = 2 a pair of tines, +1 / -1 one tine on that side of the post least half width of the post between the tines","kind":"number"},{"name":"xc_kind","value":"caught","section":"Parameters","file":"lib/xclip.scad","note":"[now, lean, two, duo, caught]     (the kinds are described below)","kind":"text"},{"name":"xc_own","value":0.35,"section":"Parameters","file":"lib/xclip.scad","note":"tine to its own panel, outer side","kind":"number"},{"name":"xc_strain","value":0.026,"section":"Parameters","file":"lib/xclip.scad","note":"wanted peak strain when the barb is bent in (beam)","kind":"number"},{"name":"pk_on","value":false,"section":"Parameters","file":"lib/post_code.scad","note":"Beside every hook (or between the two of a pair) stands a solid post of the panel that owns the hooks (lib/xclip.scad: xf_post_2d). It stops a hook that is bent too far, and it is what keeps a hook out of a foreign socket: of the post the owner keeps only a part, and in the neighbour's socket a rib stands where the rest was. In every kind the layer on the bed stays, both ways, so every hook keeps its stop. There are four kinds:    1, -1   over the layer on the bed only one side: the neighbour's rib stands on the other, the +u or the -u side of the middle    2       only the layer on the bed: the rib is all that is over it    3       the whole post, but short: the rib is the far end A post of kind 1, -1 or 3 goes into no socket of another kind, also not upside down (1 and -1 swap, 2 and 3 stay); one of kind 2 not into 3. They meet more than 2 mm before the hooks catch. OFF: keys should be visible, and these ribs brush the bent hooks on their way in. Frame as in lib/xclip.scad: u along the edge, v into the neighbour, w across. Ribs stay pk_e inside the post's outline: the hooks bend up to there. false: every post whole, no ribs","kind":"bool"},{"name":"pk_f","value":[1,1.4],"section":"Parameters","file":"lib/post_code.scad","note":"kind 1: the post's foot, which stays whole (at the seam the post has a waist of 1.1 mm: half of it would not hold); where the rib begins","kind":"list"},{"name":"pk_g","value":0.2,"section":"Parameters","file":"lib/post_code.scad","note":"... and half the gap between post and rib","kind":"number"},{"name":"pk_w","value":[1.5,1.9],"section":"Parameters","file":"lib/post_code.scad","note":"kinds 1, 2: the post's layer, where the rib begins","kind":"list"},{"name":"pk_v","value":[2.6,3.4],"section":"Parameters","file":"lib/post_code.scad","note":"kind 3: the post's end, where the rib begins (over the bed it starts as a bridge that may sag). Not shorter: the bent hook meets the post near its end","kind":"list"},{"name":"pk_e","value":0.15,"section":"Parameters","file":"lib/post_code.scad","note":"","kind":"number"},{"name":"handle_width","value":0,"section":"Handles","file":"lib/handles.scad","min":0,"step":1,"max":300,"note":"Overall handle width (mm). 0 = auto, scaled to the face.","kind":"range"},{"name":"handle_projection","value":0,"section":"Handles","file":"lib/handles.scad","min":0,"step":0.5,"max":40,"note":"How far the original pull stands off the face (mm). 0 = auto (20).","kind":"range"},{"name":"handle_flip_fit","value":0.25,"section":"Handles","file":"lib/handles.scad","min":0.15,"step":0.05,"max":0.4,"note":"flip_pull: clearance of the hinge pins in their bores, per side","kind":"range"},{"name":"label_holder","value":true,"section":"Labels","file":"lib/labels.scad","note":"Cut a label holder into each drawer face","kind":"bool"},{"name":"label_texts","value":["Screws","Nuts","Washers"],"section":"Labels","file":"lib/labels.scad","note":"One per drawer, bottom drawer first. Missing entries print blank.","kind":"list"},{"name":"label_style","value":"raised","section":"Labels","file":"lib/labels.scad","options":[{"value":"raised","label":"raised"},{"value":"engraved","label":"engraved"},{"value":"blank","label":"blank"}],"note":"raised: text stands proud (two colours via filament swap). engraved: text cut into the plate. blank: plain plate for a marker or label-maker tape.","kind":"select"},{"name":"label_font","value":"Liberation Sans:style=Bold","section":"Labels","file":"lib/labels.scad","note":"","kind":"text"},{"name":"label_font_size","value":0,"section":"Labels","file":"lib/labels.scad","min":0,"step":0.5,"max":20,"note":"Text size (cap height, mm). 0 = fit each label's text to the plate.","kind":"range"},{"name":"label_width","value":72,"section":"Labels","file":"lib/labels.scad","min":30,"step":1,"max":120,"note":"Label size (mm): the same on every drawer, whatever its height or width, so labels swap between drawers. Default 72 x 12: fits every drawer 2 or more grid units wide and every height (12 mm label-maker tape fits a blank label). 1-wide drawers are too narrow: they get the widest label that fits.","kind":"range"},{"name":"label_height","value":12,"section":"Labels","file":"lib/labels.scad","min":8,"step":0.5,"max":20,"note":"","kind":"range"},{"name":"label_position","value":"auto","section":"Labels","file":"lib/labels.scad","options":[{"value":"auto","label":"auto"},{"value":"center","label":"center"},{"value":"left","label":"left"},{"value":"right","label":"right"}],"note":"Where the label sits on the face. auto: centred over the handle, unless the face is too short for the handle under it; then off to the left, and the (still centred) handle runs up beside it. Needs a wide enough face.","kind":"select"},{"name":"label_thickness","value":1.6,"section":"Labels","file":"lib/labels.scad","min":1.2,"step":0.2,"max":2.4,"note":"","kind":"range"},{"name":"label_text_depth","value":0.6,"section":"Labels","file":"lib/labels.scad","min":0.2,"step":0.2,"max":1.2,"note":"Height of raised text, or depth of engraved text","kind":"range"},{"name":"label_detent","value":0.5,"section":"Labels","file":"lib/labels.scad","min":0,"step":0.1,"max":0.8,"note":"Height of the detent ridge in the holder. 0 = friction only.","kind":"range"},{"name":"feet","value":true,"section":"Feet","file":"lib/feet.scad","note":"Feet under the side walls, with matching dimples in the top panel so stacked cabinets nest","kind":"bool"},{"name":"feet_style","value":"printed","section":"Feet","file":"lib/feet.scad","options":[{"value":"push_in","label":"push_in"},{"value":"printed","label":"printed"},{"value":"solid","label":"solid"}],"note":"printed: the TPU feet print in place with the bottom panel (a printer that prints TPU and PLA in one job, e.g. the H3C's TPU hotend); each foot's anchor fills an undercut socket, so it is locked in mechanically (TPU doesn't stick to PLA). Export cabinet_bottom + cabinet_bottom_feet. push_in: separate TPU feet you push into sockets (any printer). solid: no TPU. The feet are part of cabinet_bottom, in its own plastic; they slide more easily on a smooth table.","kind":"select"},{"name":"foot_shape","value":"L","section":"Feet","file":"lib/feet.scad","options":[{"value":"round","label":"round"},{"value":"square","label":"square"},{"value":"bar","label":"bar"},{"value":"L","label":"L"}],"note":"Pad shape. round / square: one pad over each wall (square: 27% more grip area in the same space; push-in square feet keep the round anchor plug). bar: a pad across the wall, as wide as the gap between the wall clips (about 1.7-2.8x the grip area of an 11 mm round). L: an L at each corner: across the wall, then on along the inside of the wall, past the first clip (about 3.2-4x); a foot between two clips (the middle feet of deep cabinets, the front feet with the drawer lock) becomes a T. bar and L sit in a 0.6 mm seat and hold with several undercut anchors, in both styles; anything in the way shortens them (the console lists what each foot became).","kind":"select"},{"name":"foot_d","value":11,"section":"Feet","file":"lib/feet.scad","min":8,"step":0.5,"max":14,"note":"Pad width (diameter): round and square","kind":"range"},{"name":"foot_w","value":0,"section":"Feet","file":"lib/feet.scad","min":0,"step":0.5,"max":22,"note":"bar, L: width of the part under the wall, along the wall (0 = as wide as the gap between the wall clips allows)","kind":"range"},{"name":"foot_len","value":40,"section":"Feet","file":"lib/feet.scad","min":14,"step":1,"max":70,"note":"L: the pad's length along the wall (an L from its end, a T overall)","kind":"range"},{"name":"foot_protrude","value":1.6,"section":"Feet","file":"lib/feet.scad","min":1,"step":0.1,"max":3,"note":"","kind":"range"},{"name":"foot_fit","value":0.15,"section":"Feet","file":"lib/feet.scad","min":0,"step":0.05,"max":0.4,"note":"Radial interference of the TPU in its socket","kind":"range"},{"name":"foot_dimples","value":true,"section":"Feet","file":"lib/feet.scad","note":"Dimples in the top panel for the feet of a cabinet stacked on top","kind":"bool"},{"name":"stack_any","value":false,"section":"Feet","file":"lib/feet.scad","note":"Cabinets of the same width and depth stack in any mix, with or without lock and carry handle. The feet stand where every top has room for them, and every bottom has the room for a lock's grip and a folded handle below. Only matters from 4 units wide (narrower ones have neither). Off: feet right at the front corners, and a cabinet stacks on those with the same lock and handle","kind":"bool"},{"name":"bottom_edge_closed","value":false,"section":"Feet","file":"lib/feet.scad","note":"The lowest cabinet of a stack: the bottom's front edge goes all the way across, without the notch for the lock's grip of a cabinet below. Everything else stays the same, so the other parts do not change. Such a cabinet stands on a table, not on a cabinet with a lock","kind":"bool"},{"name":"foot_snap","value":0.2,"section":"Feet","file":"lib/feet.scad","min":0,"step":0.05,"max":0.5,"note":"Lip in each dimple the pad pushes past: a light snap (0 = loose nest)","kind":"range"},{"name":"foot_print_gap","value":0,"section":"Feet","file":"lib/feet.scad","min":0,"step":0.01,"max":0.2,"note":"Printed-in feet: air left round each foot so it stays a body of its own when everything is merged into one mesh (MakerWorld); 0 when the feet are exported as a separate part","kind":"range"},{"name":"drawer_lock_shown","value":true,"section":"Drawer lock","file":"lib/drawer_lock.scad","note":"Lock blades in both front corners, joined over the drawers and worked by one sliding bar in the top panel's front edge (drawer_lock itself: gridfinidrawer.scad) Show the lock parts in the assembly view","kind":"bool"},{"name":"drawer_lock_view","value":"auto","section":"Drawer lock","file":"lib/drawer_lock.scad","options":[{"value":"auto","label":"auto"},{"value":"locked","label":"locked"},{"value":"unlocked","label":"unlocked"}],"note":"Switch position in the assembly view (auto: unlocked while a drawer is shown open)","kind":"select"},{"name":"lock_marks","value":"engraved","section":"Drawer lock","file":"lib/drawer_lock.scad","options":[{"value":"engraved","label":"engraved"},{"value":"inlay","label":"inlay"},{"value":"none","label":"none"}],"note":"Marks for the two positions: engraved, or inlaid in another filament (part lock_top_marks or lock_bar_marks)","kind":"select"},{"name":"lock_marks_style","value":"padlocks","section":"Drawer lock","file":"lib/drawer_lock.scad","options":[{"value":"padlocks","label":"padlocks"},{"value":"words","label":"words"}],"note":"Padlock symbols (closed, open), or the words LOCK and UNLOCK","kind":"select"},{"name":"lock_marks_place","value":"top","section":"Drawer lock","file":"lib/drawer_lock.scad","options":[{"value":"top","label":"top"},{"value":"front","label":"front"}],"note":"Where: on the cabinet's top beside the slider (it stands next to the mark that applies), or on the slider's front face","kind":"select"},{"name":"lock_marks_depth","value":0.6,"section":"Drawer lock","file":"lib/drawer_lock.scad","min":0.4,"step":0.2,"max":1,"note":"How deep the marks go (mm); on the top at most what leaves 0.8 mm over the slider's channel","kind":"range"},{"name":"lock_slot_floor_gap","value":0.4,"section":"Drawer lock","file":"lib/drawer_lock.scad","min":0.1,"step":0.05,"max":0.5,"note":"Blade in its wall slot: gap on the slot's floor and under its 45° peak","kind":"range"},{"name":"lock_slot_roof_gap","value":0.55,"section":"Drawer lock","file":"lib/drawer_lock.scad","min":0.2,"step":0.05,"max":0.7,"note":"","kind":"range"},{"name":"carry_handle","value":false,"section":"Carry handle","file":"lib/stacking.scad","note":"Fold-down carry handle in the top panel","kind":"bool"},{"name":"carry_handle_raised","value":false,"section":"Carry handle","file":"lib/stacking.scad","note":"Show the carry handle raised (assembly view)","kind":"bool"},{"name":"carry_handle_width","value":0,"section":"Carry handle","file":"lib/stacking.scad","note":"Handle width, outside the arms (0 = auto: a 120 mm grip where the panel has room)","kind":"number"},{"name":"carry_handle_clearance","value":50,"section":"Carry handle","file":"lib/stacking.scad","min":35,"step":1,"max":70,"note":"Hand room under the raised grip, down to the top face (NIOSH: about 50 mm)","kind":"range"},{"name":"carry_handle_grip_w","value":32,"section":"Carry handle","file":"lib/stacking.scad","min":22,"step":1,"max":40,"note":"Grip height when raised (= its depth, front to back, when folded)","kind":"range"},{"name":"carry_handle_thickness","value":0,"section":"Carry handle","file":"lib/stacking.scad","min":0,"step":0.5,"max":22,"note":"Handle thickness when folded (= the grip's width under your fingers when raised). 0 = auto: as thick as stacking allows (the folded handle has to fit between the top panel's tray floor and a blind recess in the bottom panel of the cabinet stacked on it: about 11 mm with 7.5 mm panels)","kind":"range"},{"name":"carry_handle_pin","value":"printed dowel","section":"Carry handle","file":"lib/stacking.scad","options":[{"value":"printed dowel","label":"printed dowel"},{"value":"M3 screw","label":"M3 screw"},{"value":"M4 screw","label":"M4 screw"},{"value":"3 mm rod","label":"3 mm rod"},{"value":"2 mm rod","label":"2 mm rod"},{"value":"1.75 filament","label":"1.75 filament"}],"note":"Hinge pin. The printed dowel (part \"ch_dowels\", two alike) needs no hardware: push it in from the tray until it clicks, pinch its two tabs to take it out. Screws go in from the tray as plain pins (snap) or thread into the outer hinge block (thread).","kind":"select"},{"name":"carry_handle_dowel_fit","value":0.2,"section":"Carry handle","file":"lib/stacking.scad","min":0.1,"step":0.05,"max":0.35,"note":"Printed dowel: clearance to its bores in the hinge blocks, per side. The holes stay the same; the dowel gets thinner.","kind":"range"},{"name":"carry_handle_pin_lock","value":"snap","section":"Carry handle","file":"lib/stacking.scad","options":[{"value":"snap","label":"snap"},{"value":"thread","label":"thread"}],"note":"What holds a screw, rod or filament pin in (the printed dowel has its own catch): a printed spring catch behind each pin's head or end (no thread needed), or the screw's thread cut into the outer hinge block","kind":"select"},{"name":"carry_handle_floor","value":2,"section":"Carry handle","file":"lib/stacking.scad","note":"Panel left under the handle tray","kind":"number"},{"name":"carry_handle_reinforce","value":true,"section":"Carry handle","file":"lib/stacking.scad","note":"Closed 0.15 mm slits inside the top panel round the hinges, so the slicer prints it solid there at any infill setting (nothing shows outside), and small rounds in the front corners of the handle tray. Printed dowel only.","kind":"bool"},{"name":"carry_handle_stack_slot","value":false,"section":"Carry handle","file":"lib/stacking.scad","note":"Cut the folded-handle slot in the bottom panel even without a handle, so this cabinet stacks on one that has a handle","kind":"bool"},{"name":"sbs_enable","value":true,"section":"Side-by-side joining","file":"lib/side_by_side.scad","note":"Pockets for butterfly keys at the left and right panel edges","kind":"bool"},{"name":"sbs_top_keys","value":true,"section":"Side-by-side joining","file":"lib/side_by_side.scad","note":"Keys in the top panel (for neighbours of the same height)","kind":"bool"},{"name":"sbs_bottom_keys","value":true,"section":"Side-by-side joining","file":"lib/side_by_side.scad","note":"Keys in the bottom panel (works for any neighbour heights)","kind":"bool"},{"name":"sbs_mid_keys","value":false,"section":"Side-by-side joining","file":"lib/side_by_side.scad","note":"Key pockets on every free grid line, not just the first and the last","kind":"bool"},{"name":"sbs_key_len","value":20,"section":"Side-by-side joining","file":"lib/side_by_side.scad","min":12,"step":1,"max":28,"note":"Key length across the seam (mm); half sits in each cabinet. Max 2 x 14 (the margin left free by the stacking features).","kind":"range"},{"name":"sbs_key_neck","value":8,"section":"Side-by-side joining","file":"lib/side_by_side.scad","min":5,"step":0.5,"max":12,"note":"Key width at the seam (mm)","kind":"range"},{"name":"sbs_key_end","value":14,"section":"Side-by-side joining","file":"lib/side_by_side.scad","min":8,"step":0.5,"max":16,"note":"Key width at its flared ends (mm)","kind":"range"},{"name":"sbs_key_t","value":4,"section":"Side-by-side joining","file":"lib/side_by_side.scad","min":2,"step":0.5,"max":6,"note":"Key thickness (mm); capped at the panel thickness - 2 so the panel keeps a 2 mm floor under the pocket","kind":"range"},{"name":"sbs_fit","value":0.1,"section":"Side-by-side joining","file":"lib/side_by_side.scad","min":0,"step":0.05,"max":0.3,"note":"Clearance per side between key and pocket (mm). Lower for a press fit.","kind":"range"},{"name":"sbs_recess","value":0.3,"section":"Side-by-side joining","file":"lib/side_by_side.scad","min":0,"step":0.1,"max":0.5,"note":"Keys sit this far below the panel surface in the model, so nothing ever stands proud. 0.3 puts the pocket floor on the 0.2 mm layer grid of a 7.5 mm panel: as sliced the panel is 7.4 tall and the floor lands at 3.2, so a 4 mm key sits 0.2 below the printed surface (0.2 here put the floor at 3.3, which slices to 3.4: the key came out flush).","kind":"range"},{"name":"sbs_pry_notch","value":true,"section":"Side-by-side joining","file":"lib/side_by_side.scad","note":"Small notch in the ends of keys and plugs, to lift them out with a small screwdriver","kind":"bool"},{"name":"sbs_show_keys","value":false,"section":"Side-by-side joining","file":"lib/side_by_side.scad","note":"Show keys in the right-hand pockets in the assembly view","kind":"bool"},{"name":"sbs_tall","value":false,"section":"Side-by-side joining","file":"lib/side_by_side.scad","note":"Tall keys for 2 x 2 blocks: one key fills the top pockets of two side-by-side cabinets AND the bottom pockets of the two cabinets stacked on them, so all four lock together and the upper pair drops onto the keys (a lead-in on top guides it). Use them instead of the top keys where you stack side-by-side cabinets. They need stacked panels that sit face to face and stack straight down: the TPU feet (feet = true, the default) do that. NOT with feet off: the slide-lock stacking keys then need the upper cabinet to slide 10 mm forward, which a tall key blocks (and the top and bottom pockets no longer line up). Off: the parts list leaves them out (part = \"sbs_tall_keys\" still exports them).","kind":"bool"},{"name":"sbs_tall_lead","value":1.5,"section":"Side-by-side joining","file":"lib/side_by_side.scad","min":0.5,"step":0.25,"max":2.5,"note":"Tall keys: 45° lead-in all round the top, so the upper cabinet finds the key (mm)","kind":"range"},{"name":"sbs_tall_clear","value":0.4,"section":"Side-by-side joining","file":"lib/side_by_side.scad","min":0.2,"step":0.1,"max":1,"note":"Tall keys: clearance over the key's top in the model (mm). 0.4 makes it a whole number of 0.2 mm layers (8.2) that still leaves 0.2 as sliced (two 4.2 mm printed pockets), so it never props the upper cabinet.","kind":"range"},{"name":"sbs_tall_light","value":false,"section":"Side-by-side joining","file":"lib/side_by_side.scad","note":"Tall keys: cut the top half's ends back clear of the bottom pocket's crush ribs (placed by the flanks only, no press)","kind":"bool"},{"name":"ts_press_f","value":0,"section":"Parameters","file":"lib/slide_stops.scad","note":"Two-lever slider. All flexing happens in the slider bar; the cabinet wall and the drawer side are solid and each carry one rigid bump in their groove.   front lever: stops the drawer on the slider. Pushed down by thumb through the window, it lets the drawer off.   back lever:  stops the slider in the cabinet wall. It clicks in when the slider is pushed in from the front. The two bumps run in separate bands, one above the other: the drawer's in the lower band (cut from the slider's drawer side), the wall's in the upper band (cut from its wall side). So both levers can start on the bed. The bands are not symmetric about the middle, and each is closed at one end, so a slider can't go in backwards, upside down or inside out.  A lever only positions its head. The bump pushes the head, in compression, against the solid web right behind it. Levers bend in the plane the slider prints in; the bumps' ramps are upright walls, not stair-stepped slopes.  2D frame: (slider y, height). Levers are drawn in their own frame: u = from the root toward the stop face, n = away from the band, 0 = the band's outer edge. At rest (press = 0) the head reaches ts_p() into the band. front / back lever: 0 = at rest, 1 = pressed clear (for checks and pictures)","kind":"number"},{"name":"ts_press_b","value":0,"section":"Parameters","file":"lib/slide_stops.scad","note":"","kind":"number"},{"name":"ts_hide","value":false,"section":"Parameters","file":"lib/slide_stops.scad","note":"leave the levers out (for checks)","kind":"bool"},{"name":"ts_round","value":5,"section":"Parameters","file":"lib/slide_stops.scad","note":"the arm's root end is rounded and sits in a matching socket, so it bears in the middle however the arm tilts","kind":"number"},{"name":"ts_crown","value":20,"section":"Parameters","file":"lib/slide_stops.scad","note":"and its stop face is slightly crowned, so the bump bears on its middle and not on an edge","kind":"number"},{"name":"ts_fillet","value":1.3,"section":"Parameters","file":"lib/slide_stops.scad","note":"where the leaf meets the arm","kind":"number"},{"name":"ts_cl","value":0.5,"section":"Parameters","file":"lib/slide_stops.scad","note":"(full-size print with 0.35 / 0.2 / 1.2: the front lever's head came out fused to its shoulder, the back one's caught on the far wall) round the moving levers","kind":"number"},{"name":"ts_abut","value":0.3,"section":"Parameters","file":"lib/slide_stops.scad","note":"lever to the shoulder that backs it","kind":"number"},{"name":"ts_far","value":2.2,"section":"Parameters","file":"lib/slide_stops.scad","note":"from the stop face to the opening's far wall: a pressed head swings this way","kind":"number"},{"name":"sk_head","value":true,"section":"Parameters","file":"lib/slider_key.scad","note":"Slider key (test-printed; shape, gaps and lever are settled). The channel goes over the rail, the closed end is the front.   wall:   one rail in the upper half of the groove, from the groove's mouth right to the back lever's stop. Blunt end at the mouth.   drawer: one rail in the lower half of the groove, from the groove's rear mouth to the front lever's stop. The groove is closed at the front (sk_groove_end).   slider: a channel for each rail. The wall's is open at the rear only (closed in front by the head), the drawer's at the front only. The mouths have a shelf, level with the groove, that a slider's end is laid on; the groove is not widened up or down.","kind":"bool"},{"name":"sk_toe","value":2.6,"section":"Parameters","file":"lib/slider_key.scad","note":"the toe: this far beyond the slider's wall face","kind":"number"},{"name":"sk_toe_t","value":1.3,"section":"Parameters","file":"lib/slider_key.scad","note":"its thickness, along the slider (the lock's slot starts 2.5 mm behind the front edge: 0.9 mm of wall stays between)","kind":"number"},{"name":"sk_len","value":3.6,"section":"Parameters","file":"lib/slider_key.scad","note":"head: length along the slider","kind":"number"},{"name":"sk_shelf","value":4,"section":"Parameters","file":"lib/slider_key.scad","note":"wall: the groove starts this far behind the front edge","kind":"number"},{"name":"sk_tail","value":2.4,"section":"Parameters","file":"lib/slider_key.scad","note":"the drawer channel's closed end","kind":"number"},{"name":"sk_gap","value":0.4,"section":"Parameters","file":"lib/slider_key.scad","note":"","kind":"number"},{"name":"sk_two","value":true,"section":"Parameters","file":"lib/slider_key.scad","note":"a second, thin rail for the wall's groove, near the slider's top edge","kind":"bool"},{"name":"wl_font","value":"Liberation Sans:style=Bold","section":"Parameters","file":"lib/line_words.scad","note":"","kind":"text"},{"name":"wl_N","value":4.6,"section":"Parameters","file":"lib/line_words.scad","note":"the part's own name: capitals 4.4 mm","kind":"number"},{"name":"wl_R","value":3.8,"section":"Parameters","file":"lib/line_words.scad","note":"other parts: 3.6 mm","kind":"number"},{"name":"wl_H","value":3,"section":"Parameters","file":"lib/line_words.scad","note":"\"front\": 2.9 mm.   Drawers of 4 units and lower: names and other parts one step smaller","kind":"number"},{"name":"wl_S","value":3.8,"section":"Parameters","file":"lib/line_words.scad","note":"the slider's size","kind":"number"},{"name":"wl_track","value":1.05,"section":"Parameters","file":"lib/line_words.scad","note":"a little air between letters","kind":"number"},{"name":"wl_pitch","value":1.36,"section":"Parameters","file":"lib/line_words.scad","note":"from line to line, in letter sizes","kind":"number"},{"name":"wl_bold","value":0.6,"section":"Parameters","file":"lib/line_words.scad","note":"small letters are drawn bolder, toward this stroke","kind":"number"},{"name":"wl_line","value":[2.4,3.2],"section":"Parameters","file":"lib/line_words.scad","note":"the front line: from .. to behind the front edge","kind":"list"},{"name":"wl_front","value":6,"section":"Parameters","file":"lib/line_words.scad","note":"\"front\" on a slider starts here","kind":"number"},{"name":"wl_margin","value":23,"section":"Parameters","file":"lib/line_words.scad","note":"common margin of the names on sliders, in grooves and on walls, from the front edge","kind":"number"},{"name":"wl_clear","value":2.3,"section":"Parameters","file":"lib/line_words.scad","note":"sliders too short for name and size in one line (2 and 3 deep): the common margin lies this far behind the front lever's window, so the size fits under the name","kind":"number"},{"name":"wl_gap","value":6,"section":"Parameters","file":"lib/line_words.scad","note":"between a name and the size behind it","kind":"number"},{"name":"lv_final","value":"lever+arrow+unlock","section":"Parameters","file":"lib/lever_mark.scad","note":"LEVER MARK: \"this lever: push down = unlock\". The release lever in the second colour, beside its tip an arrow that points the way the lever goes, then an open padlock. Only for prints in two colours; prints with engraved words get none.    lever_mark(right = false, kind = lv_final)    the body for the second colour, in the slider's own frame (as slider()):                                                 slider minus mark in colour 1, slider and mark in common in colour 2.  Everything ends flush with the slider.     kind: one or several of \"lever\", \"arrow\", \"unlock\", joined by \"+\" Needs the drawer model: the functions of lib/slide_stops.scad, and lb_padlock_2d of lib/drawer_lock.scad, so the padlock is the lock bar's own drawing. It changes no shape: lever, gaps and springs stay as they are.","kind":"text"},{"name":"lv_deep","value":0.4,"section":"Parameters","file":"lib/lever_mark.scad","note":"arrow and padlock: the last two layers of the slider's face","kind":"number"},{"name":"lv_max","value":8.6,"section":"Parameters","file":"lib/lever_mark.scad","note":"arrow and padlock are at most this high, and equally high","kind":"number"},{"name":"lv_aw","value":0.66,"section":"Parameters","file":"lib/lever_mark.scad","note":"the arrow's width, in heights","kind":"number"},{"name":"gb_st","value":0.4,"section":"Parameters","file":"lib/guide_block.scad","note":"step: the front part of the block is two layers lower","kind":"number"},{"name":"gb_g","value":0.16,"section":"Parameters","file":"lib/guide_block.scad","note":"gap on the slopes (square to them): the block sinks 0.23 until it rests","kind":"number"},{"name":"gb_m","value":0.8,"section":"Parameters","file":"lib/guide_block.scad","note":"flare of the mouth","kind":"number"},{"name":"gb_sq","value":0.1,"section":"Parameters","file":"lib/guide_block.scad","note":"ONE setting for all joints: how much a rib is squashed once the block rests in its seat","kind":"number"},{"name":"kc_on","value":true,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"the keys: see KEYS below","kind":"bool"},{"name":"xw_sk","value":6,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"the walls' outer skin starts here (from the inner face) and rises past the panels' edges","kind":"number"},{"name":"xw_skin","value":1.2,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"cover over sockets that would show outside","kind":"number"},{"name":"xw_yb","value":0,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"... at the bottom the skin runs to the front","kind":"number"},{"name":"xw_fg","value":0.3,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"gap between the walls' front edge and the rim of top and bottom","kind":"number"},{"name":"xw_end","value":0.2,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"... and between the end of top, bottom and back and the walls' skin","kind":"number"},{"name":"xw_droop","value":0.1,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"room for the ledges in the walls' blocks, which print as bridges","kind":"number"},{"name":"xc_deep","value":4.4,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"(depth of the drawer's hooks in their panel, read by lib/joints_drawer.scad)","kind":"number"},{"name":"xt_on","value":true,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"(read by lib/stacking.scad: the slits that stiffen the top keep 5 mm more off the walls, clear of the hooks' slots)","kind":"bool"},{"name":"xj_d","value":13.8,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"---- the hooks from one panel's pair to the other's in a place","kind":"number"},{"name":"xj_w","value":0.6,"section":"Parameters","file":"lib/joints_cabinet.scad","note":"solid left between a pocket and whatever stands beside it","kind":"number"},{"name":"xd_e","value":0.3,"section":"Parameters","file":"lib/joints_drawer.scad","note":"room round the back's corner blocks: every face may print 0.15 fat","kind":"number"},{"name":"xd_sink","value":0.4,"section":"Parameters","file":"lib/joints_drawer.scad","note":"---- the floor's hooks Bins sink up to 0.35 below the grid's profile (they rest on its slopes), so everything under them ends xd_sink below it.","kind":"number"},{"name":"xd_air","value":0.6,"section":"Parameters","file":"lib/joints_drawer.scad","note":"over the hooks","kind":"number"},{"name":"xd_droop","value":0,"section":"Parameters","file":"lib/joints_drawer.scad","note":"(for a back printed inside up: its ledges would hang; one flat layer, a little lower, lib/xclip.scad)","kind":"number"},{"name":"back_code","value":"none","section":"Outside of the back","file":"lib/back_code.scad","options":[{"value":"none","label":"Nothing"},{"value":"link","label":"Name and address"},{"value":"code","label":"QR code and address"}],"note":"EXPERIMENTAL, not printed yet. On the outside of the cabinet's back: a QR code that opens the project's page, with name and address; or only those. In the second color, or engraved: as joint_marks","kind":"select"},{"name":"back_code_ink","value":"light","section":"Outside of the back","file":"lib/back_code.scad","options":[{"value":"light","label":"Lighter than the cabinet"},{"value":"dark","label":"Darker than the cabinet"}],"note":"The QR code needs dark dots on a light ground. Is the second color lighter or darker than the cabinet?","kind":"select"},{"name":"xk_kr","value":0.4,"section":"Parameters","file":"lib/corner_keys.scad","note":"ribs on the head, 0.1 more than the play: they squash and take the looseness out","kind":"number"},{"name":"xk_kw","value":1.2,"section":"Parameters","file":"lib/corner_keys.scad","note":"solid of the side between two grooves","kind":"number"},{"name":"pk","value":true,"section":"Parameters","file":"lib/panel_keys.scad","note":"Panel keys, drawer. One simple language for every edge of the floor and the panel that belongs there:     ONE wide block in a cell = front half,     TWO legs in a cell = rear half. The face has ONE in every cell, the back TWO in every cell, the sides ONE in their front half and TWO in their rear half (so left and right are mirror images). The first and the last cell of an edge reach out to the corner: ONE is wider there, the outer leg of TWO stands further out. That stops an edge shifted by whole cells. The legs of TWO stand close beside the hooks and as far out as they do. Same principle as lib/guide_block.scad: 45 degree shoulders carry the weight, ribs on the pocket's ceiling take up the play.","kind":"bool"},{"name":"kp_sh","value":3,"section":"Parameters","file":"lib/panel_keys.scad","note":"the shoulders' height (45 degrees)","kind":"number"},{"name":"kp_sn","value":4,"section":"Parameters","file":"lib/panel_keys.scad","note":"the sides' foremost block loses its front corner on a slant: the side can still be swung onto the front","kind":"number"},{"name":"xa_play","value":0.106,"section":"Parameters","file":"lib/xany.scad","note":"---- THE FIT. One number: how much room the tooth has over its ledge. More if the hooks do not click home, less if the joint feels loose (0.05 mm at a time).","kind":"number"},{"name":"xa_sq","value":0.1,"section":"Parameters","file":"lib/xany.scad","note":"how far the squash ribs in a block's pocket stand in the way (as on the test plate: 0.1); 0 = they just touch","kind":"number"},{"name":"xa_ribs","value":true,"section":"Parameters","file":"lib/xany.scad","note":"","kind":"bool"},{"name":"xa_fit","value":0.2,"section":"Parameters","file":"lib/xany.scad","note":"the head beside its throat, each side","kind":"number"},{"name":"xa_p0","value":1,"section":"Parameters","file":"lib/xany.scad","note":"half the room between a pair's heads, less their travel: the post that stops them stands there","kind":"number"},{"name":"xa_dn","value":[0.3,0.82],"section":"Parameters","file":"lib/xany.scad","note":"room under the spring, at its root and at its far end","kind":"list"},{"name":"xa_X","value":3,"section":"Parameters","file":"lib/xany.scad","note":"the spring's root beyond the tooth. With 3.0 the tooth rises 0.17 while the hook is bent and settles onto its ledge when it springs back","kind":"number"},{"name":"xa_rg","value":0.15,"section":"Parameters","file":"lib/xany.scad","note":"from the hook's end to the rib that carries a hanging ledge","kind":"number"}];
const PACKED_LOOKS = function (window, Fit, Drawers, Paint) {
// What makes several cabinets look like one piece: offers for arrange.js. Each has been tried out: it breaks nothing that fits, and every part still prints.
//   Looks.offers(set, facts, board, altered, sel) -> [{code, text, changes: [[cells, cab => cab], ...]}]
'use strict';
{
const cellsOf = s => s.cols.flatMap((c, col) => c.map((i, row) => ({ at: [col, row], i }))), mostOf = l => { const n = new Map(); for (const x of l) n.set(x, (n.get(x) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0][0]; };
const setParams = (c, params) => { const G = window.gfd, st = G.design.read(c.state); Object.assign(st.params, params); const { preset, name, ...o } = G.design.write(G.design.read(G.design.write(st))); return { ...c, state: o }; };
// every big part fits the bed it was designed for
function prints(f) {
  const s = Fit.sizes(f.get, f.get('grid_width'), f.get('grid_depth'), f.get('num_drawers'), f.get('bin_units')), bed = Fit.BEDS[f.st.bed];
  return ['panel', 'side', 'back', 'one'].every(k => !s[k] || Fit.fits(bed, s[k]));
}
// the drawers of a cabinet, higher by n steps of 7 mm in all: the lower ones first, all by the same as far as it goes
function higher(get, n) { const L = Drawers.list(get), b = L.map((d, k) => k).filter(k => L[k].type === 'bins'); if (!b.length) return null; for (let k = 0; k < n; k++) { const i = b[k % b.length]; if (L[i].u >= 20) return null; L[i] = Drawers.resize(L[i], L[i].u + 1); } return Drawers.save(L, get); }
// what brings a cabinet to height H: drawers higher by steps of 7 mm and, if needed, floors as thick as the thickest beside it (a lock needs 5 mm). null: nothing does
function reach(c, facts, H, thick) {
  const now = facts(c).get('grid_extra_thickness');
  for (const e of thick > now ? [now, thick] : [now]) {
    const base = e === now ? c : setParams(c, { grid_extra_thickness: e }), f = facts(base), n = (H - f.size.h) / 7, k = Math.round(n); if (Math.abs(n - k) > 0.03 || k < 0 || k > 12) continue;
    const p = k ? higher(f.get, k) : {}; if (p) return e === now ? p : { grid_extra_thickness: e, ...p };
  }
  return null;
}
const heights = f => JSON.stringify(Drawers.list(f.get).map(d => d.v));
const palette = f => JSON.stringify(['cabinet', 'drawer', 'label', 'handles'].flatMap(g => { try { return [Paint.groupFilament(f.st.paint, g, 'body', f.st.bed)]; } catch (_) { return []; } }).concat(JSON.stringify(f.st.paint.text || {})));
const pulls = f => { const l = Drawers.list(f.get).filter(d => d.type === 'bins').map(d => d.pull); return l.length ? mostOf(l) : ''; };
const PULL = { original: 'the standard handle', flip_pull: 'the fold-out handle', none: 'no handle' };

function offers(set, facts, board, altered, sel) {
  const all = cellsOf(set), F = i => facts(set.cabs[i]), out = [], bad = b => b.issues.filter(i => i.level === 'bad').length, before = bad(board(set)); if (all.length < 2) return out;
  const offer = (code, text, changes, ask) => { if (!changes.length) return; let s; try { s = altered(set, changes); if (!s.cabs.every(c => { const f = facts(c); return f && prints(f); }) || bad(board(s)) > before) return; } catch (_) { return; } out.push({ code, text, changes, ask: !!ask }); };
  const name = i => set.cabs[i].name, lead = sel && set.cols[sel[0]] && set.cols[sel[0]][sel[1]] !== undefined ? set.cols[sel[0]][sel[1]] : null;
  // tops: row by row, as long as everything below is level
  const level = [], same = []; let words = [];
  for (let r = 0; ; r++) {
    const row = set.cols.map((c, col) => c[r] === undefined ? null : { at: [col, r], i: c[r], h: F(c[r]).size.h }).filter(Boolean); if (row.length < 2) break;
    const like = row.find(x => x.i === lead) || row.reduce((a, x) => x.h > a.h ? x : a);
    const H = Math.max(...row.map(x => x.h)); let ok = true;
    const thick = Math.max(...row.map(x => F(x.i).get('grid_extra_thickness'))), add = (x, p) => { level.push([[x.at], c => setParams(c, p)]); words.push(`${name(x.i)} ${Math.round(H - x.h)} mm`); };
    const low = row.filter(x => H - x.h > 0.2), P = low.map(x => reach(set.cabs[x.i], facts, H, thick)); if (P.every(Boolean)) low.forEach((x, k) => add(x, P[k]));
    else { ok = false; for (const x of row) if (heights(F(x.i)) !== heights(F(like.i))) same.push([x, like.i]); }
    if (!ok) break;
  }
  words = [...new Set(words)];
  if (level.length) offer('level', `Make the tops level: ${words.slice(0, 4).join(', ')}${words.length > 4 ? ' and others' : ''} higher`, level);
  // another number of drawers: only the same drawers bring the tops to one height. That changes what fits into them, so it is a choice of its own (ask)
  if (same.length) { const to = same[0][1], who = [...new Set(same.map(x => name(x[0].i)))]; offer('drawers', `Line up the drawers and tops: give ${who.slice(0, 3).join(', ')}${who.length > 3 ? ' and others' : ''} the drawer heights of ${name(to)}`, same.filter(x => x[1] === to).map(([x, from]) => [[x.at], c => { const get = facts(c).get, own = Drawers.list(get), L = Drawers.list(F(from).get).map((d, k) => { const o = own[Math.min(k, own.length - 1)]; return { ...d, text: own[k] ? own[k].text : '', ...(d.type === 'bins' && o.type === 'bins' ? { slides: o.slides, pull: o.pull, wish: o.wish, bottom: o.bottom, layout: o.layout } : {}) }; }); return setParams(c, Drawers.save(L, get)); }]), true); }
  // colors
  const P = all.map(x => palette(F(x.i)));
  if (new Set(P).size > 1) { const src = lead ?? all[P.indexOf(mostOf(P))].i, want = palette(F(src)), p0 = F(src).st.paint; offer('colors', `Give all of them the colors of ${name(src)}`, [[all.filter((x, k) => P[k] !== want).map(x => x.at), c => { const G = window.gfd, st = G.design.read(c.state); st.paint = JSON.parse(JSON.stringify({ ...p0, piece: {} })); const { preset, name: n, ...o } = G.design.write(st); return { ...c, state: o }; }]].filter(x => x[0].length)); }
  // handles
  const H = all.map(x => pulls(F(x.i))), have = H.filter(Boolean);
  if (new Set(have).size > 1) { const want = lead !== null && pulls(F(lead)) || mostOf(have); offer('handles', `Give all drawers ${PULL[want] || 'the same handle'}`, all.filter((x, k) => H[k] && H[k] !== want).map(x => [[x.at], c => { const get = facts(c).get, L = Drawers.list(get).map(d => d.type === 'bins' ? { ...d, pull: want, wish: want } : d); return setParams(c, Drawers.save(L, get)); }])); }
  // edges
  const E = all.map(x => !!F(x.i).get('safe_edges'));
  if (new Set(E).size > 1) { const want = lead !== null ? !!F(lead).get('safe_edges') : mostOf(E); offer('edges', want ? 'Round the edges of all of them' : 'Give all of them straight edges', [[all.filter((x, k) => E[k] !== want).map(x => x.at), c => setParams(c, { safe_edges: want })]]); }
  // the notch in the front edge is only for the grip of a lock right below: closed everywhere else
  const open = all.filter(({ i, at: [c, r] }) => { const g = F(i).get, low = r ? F(set.cols[c][r - 1]).get : null; return g('bottom_edge_closed') === false && g('grid_width') >= 4 && (g('drawer_lock') === 'blade' || g('stack_any')) && !(low && low('drawer_lock') === 'blade'); });
  if (open.length) offer('edge', 'Close the notches in the front edges that no lock needs', [[open.map(x => x.at), c => setParams(c, { bottom_edge_closed: true })]]);
  return out;
}
window.Looks = { offers };
}

};
const FILES = {
"plain.js": function (module, exports, require) {
// Settings in plain words, for AI assistants and everybody else who writes a link by hand:  #printer=P1S&width=4&depth=4&drawers=6:Screws,4:Bits,thin:Pencils
// The same settings also come as JSON. read() makes a design or an arrangement out of them, brings it within what works, and says in sentences what it could not use or had to
// change: nothing is ever left out without a word. check() says what comes out: sizes, drawers, what fits. write() and text() turn a design back into plain settings.
// The guide for assistants (llms.txt, llms-full.txt: agents.mjs) is made from the tables here and in labels.js, fit.js, drawers.js ... Nothing here touches the page, except the
// last lines. Runs in node too (tools/cabinet.js).
//   Plain({ design: () => the design rules (design.js), defs: () => the model's settings (customizer.js), looks: () => looks.js, address: () => the page's address })
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, from = (f, n) => node ? require(f) : root[n];
const Fit = from('./fit.js', 'Fit'), Drawers = from('./drawers.js', 'Drawers'), Bottoms = from('./bottoms.js', 'Bottoms'), Labels = from('./labels.js', 'Labels'), Paint = from('./paint.js', 'Paint'), Filaments = from('./filaments.js', 'Filaments');
const ShareCode = from('./sharecode.js', 'ShareCode'), Design = from('./design.js', 'Design'), Experimental = from('./experimental.js', 'Experimental'), Rules = from('./rules.js', 'Rules'), Sets = from('./sets.js', 'Sets'), Things = from('./things.js', 'Things'), BinWords = from('./binwords.js', 'BinWords');
const LONGEST = 30000, MANY = 400;            // characters in a link; settings in it
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), obj = v => v && typeof v === 'object' && !Array.isArray(v);
const canon = t => String(t).toLowerCase().replace(/colour/g, 'color').replace(/grey/g, 'gray').replace(/[^\p{L}\p{N}]/gu, ''), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, ranges = l => { const out = []; for (let i = 0, j; i < l.length; i = j + 1) { j = i; while (l[j + 1] === l[j] + 1) j++; if (j > i + 1) out.push(`${l[i]} to ${l[j]}`); else { j = i; out.push(String(l[i])); } } return out; }, list = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`;
const short = v => { const t = Design.plainText(flat(v)); return t.length > 40 ? t.slice(0, 39) + '…' : t; }, q = v => `“${short(v)}”`;
const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;

// ---------------------------------------------------------------- the words
// The settings under the names that people use. p: the model's setting; also: more ways to write it. Every other setting goes by its name on the page (labels.js) or in the model.
const KEYS = {
  name: { also: ['title'], t: 'The name of the cabinet, or of the whole arrangement if it stands before the first `cabinet=`.' },
  by: { also: ['who', 'maker', 'author', 'madeby'], t: 'Who made it. Leave it out unless your user wants a name in the link.' },
  printer: { also: ['bed', '3dprinter', 'machine', 'printbed'], t: 'The printer it has to fit.' },
  use: { also: [], t: '`workshop` (stands on a desk or bench) or `carry` (carry case: handle, lock, covered drawers, rounded edges).' },
  weight: { also: ['load', 'weightperdrawer', 'drawerweight', 'maxweight'], t: 'How heavy the fullest drawer gets.' },
  width: { p: 'grid_width', also: ['wide', 'w', 'columns', 'cols', 'gridwidth', 'unitswide', 'gridx'], t: 'In Gridfinity squares of 42 mm. Or an outside size, `400mm` or `16in`: then as many squares as fit into it.' },
  depth: { p: 'grid_depth', also: ['deep', 'd', 'rows', 'griddepth', 'unitsdeep', 'gridy', 'length'], t: 'The same, front to back.' },
  like: { also: ['sameas', 'basedon', 'copyof', 'copy', 'from', 'inherit', 'inherits', 'extends', 'base'], t: 'For several cabinets: the name of another one that this one is like. It gets all its settings; write only what differs.' },
  size: { also: ['gridsize', 'grid'], hide: true },
  drawers: { p: 'num_drawers', also: ['drawer', 'numberofdrawers', 'drawercount', 'numdrawers', 'drawerbinunits', 'drawerheights', 'heights'], t: 'A number, or every drawer from the bottom up.' },
  height: { p: 'bin_units', also: ['drawerheight', 'binunits', 'binheight', 'units'], t: 'The height of drawers that do not say their own, in steps of 7 mm.' },
  labels: { p: 'label_texts', also: ['label', 'labeltexts', 'labelwords', 'drawerlabels', 'drawernames'], t: 'The words on the drawers from the bottom up, if they are not in `drawers`. `no`: no label holders.' },
  bottom: { p: 'drawer_bottom', also: ['bottoms', 'drawerbottom', 'floor', 'dividers', 'compartments', 'lanes'], t: 'The bottom of all drawers that do not say their own.' },
  sliders: { p: 'drawer_slides', also: ['slides', 'slider', 'drawerslides', 'rails'], t: '`yes` or `no`, for all drawers.' },
  handle: { p: 'handle_style', also: ['handles', 'drawerhandle', 'drawerhandles', 'handlestyle', 'pull', 'pulls'], t: 'The handle of all drawers: `standard`, `fold-out` (lies flat) or `none` (nothing to pull on).' },
  colors: { also: ['color', 'filament', 'filaments', 'paint'], t: 'Filaments by part.' },
  lock: { p: 'drawer_lock', also: ['drawerlock', 'locked'], t: 'A bar at the top front: slide it, and all drawers stay shut. It has no key. Needs a width of 4 or more.' },
  carry_handle: { p: 'carry_handle', also: [], t: 'A handle on top that folds down.' },
  covered: { p: 'covered_drawers', also: ['cover', 'covers', 'lids'], t: 'Every drawer closes the one below, so nothing spills.' },
  rounded: { p: 'safe_edges', also: ['roundededges', 'round', 'roundedges', 'childsafe'], t: 'Rounded edges.' },
  feet: { p: 'feet', also: ['foot', 'feetstyle'], t: '`yes`, `no`, `rubber` or `solid`. They also hold a cabinet in place on the one below.' },
  own_drawer: { also: ['mydrawer', 'existingdrawer', 'yourdrawer', 'insideofmydrawer', 'drawerinside'], t: 'No cabinet, only bins for a drawer you have already: its inside, width x depth, in squares (`8x10`) or in mm (`340x430mm`, with the height too if it matters: `340x430x80mm`).' },
  bins: { also: ['contents', 'inside', 'things', 'whatsinside', 'bin'], t: 'The bins in that drawer: `cutlery,12 AA batteries,bin 2x3=Keys,fill`. (For a cabinet, write them with each drawer.)' },
  joining_keys: { also: ['join', 'joinkeys', 'joinedkeys', 'keys'], t: 'Adds the keys that join two cabinets to the print file of this one. An arrangement does that by itself.' },
};
const WHOLE = {                  // for everything together
  cabinet: { also: ['cab', 'cabinetname'], t: 'Starts a cabinet and names it. The settings after it are for this one only.' },
  cabinets: { also: ['cabs'], hide: true },
  stacks: { also: ['stack', 'arrangement', 'layout', 'columns of cabinets'], t: 'Where they stand: `,` goes up (bottom first), `;` starts the next stack to the right.' },
  space: { also: ['room', 'fitsin', 'maxsize', 'shelf', 'available'], t: 'The room there is, outside, as width x depth x height: `850x400x600mm`. It is checked, nothing is changed for it.' },
  match: { also: ['matching', 'samelook', 'match looks'], t: '`yes`: makes the cabinets look like one piece (level tops, the same colors, handles and edges) where that is possible.' },
};
const SETWIDE = ['stacks', 'space', 'match', 'cabinets'];
const DRAWER = { height: ['units', 'h', 'binunits', 'unit', 'type', 'kind', 'size'], label: ['name', 'text', 'title', 'labeltext'], bottom: ['floor', 'compartments', 'dividers', 'lanes', 'layout', 'compartment'], sliders: ['slides', 'slider', 'rails'], handle: ['pull', 'handlestyle'], bins: ['contents', 'inside', 'things', 'holds'], color: ['frontcolor', 'filament', 'colors'], text_color: ['textcolor', 'labelcolor'], count: ['times', 'number', 'qty', 'quantity', 'repeat'] };
const YES = ['yes', 'true', 'on', '1', 'y', 'with'], NO = ['no', 'false', 'off', '0', 'n', 'none', 'without'];
const HEIGHTS = { thin: Drawers.ONE, onelayer: Drawers.ONE, thindrawer: Drawers.ONE, singlelayer: Drawers.ONE, pencildrawer: Drawers.ONE, slim: Drawers.SLIM, slimdrawer: Drawers.SLIM };
const BOTTOMS = { builtin: 'things', builtinbins: 'things', fixedbins: 'things', bins: 'gridfinity', gridfinitybins: 'gridfinity', grid: 'gridfinity', baseplate: 'gridfinity', flatbottom: 'flat', smooth: 'flat', pencil: 'pencils', pen: 'pens', marker: 'markers', thinmarker: 'thin_markers', divider: 'dividers', compartments: 'dividers', compartment: 'dividers' };
for (const k of Bottoms.KINDS) { BOTTOMS[canon(k)] = k; BOTTOMS[canon(Labels.L.drawer_bottom[4].o[k])] = k; }
const HANDLES = { standard: 'original', original: 'original', normal: 'original', handle: 'original', standardhandle: 'original', yes: 'original', true: 'original', dhandle: 'original', foldout: 'flip_pull', foldouthandle: 'flip_pull', fold: 'flip_pull', folding: 'flip_pull', flip: 'flip_pull', flippull: 'flip_pull', hinged: 'flip_pull', none: 'none', no: 'none', false: 'none', nohandle: 'none', withouthandle: 'none' };
const SLIDES = { sliders: 'sliders', slider: 'sliders', withsliders: 'sliders', yes: 'sliders', true: 'sliders', on: 'sliders', simple: 'simple', nosliders: 'simple', noslider: 'simple', withoutsliders: 'simple', simplenosliders: 'simple', no: 'simple', none: 'simple', false: 'simple', off: 'simple' };
const BOTTOM_NAMES = { gridfinity: 'gridfinity', flat: 'flat', pencils: 'pencils', thin_markers: 'thin markers', markers: 'markers', pens: 'pens', things: 'bins built in' }, HANDLE_NAMES = { original: 'standard', flip_pull: 'fold-out', none: 'none' };
const PRINTERS = { x1c: 'x1', x1carbon: 'x1', a1m: 'a1mini', h2dpro: 'h2dp' };
for (const [k, b] of Object.entries(Fit.BEDS)) for (const n of [k, b.name, Rules.nameOf(k)]) PRINTERS[canon(n)] = k;
const printerName = Rules.nameOf;
// parts that can have a filament of their own: what is written -> [scope, key] in paint (paint.js)
const done = (why, l) => `So that they ${why}, this was done: ${l.map(t => `“${t.replace(/\.$/, '')}”`).join(', ')}.`;
const SOME = ['Jade White', 'Black', 'Gray', 'Red', 'Orange', 'Yellow', 'Bambu Green', 'Blue', 'Purple', 'Brown'].filter(n => Filaments.colorsOf('GFA00').some(f => f.name === n));
const PLACES = { body: 'cabinet', case: 'cabinet', drawer: 'drawer', slider: 'slider', label: 'label', labels: 'label', handle: 'handles', pull: 'handles', carryhandle: 'carry_handle', pin: 'ch_dowel', pins: 'ch_dowel', lock: 'lock_bar', lockframe: 'lock_portal', foot: 'feet', key: 'joining', keys: 'joining' };
for (const g of Paint.GROUPS) { PLACES[canon(g.k)] = g.k; PLACES[canon(g.name.replace(/ \(.*/, ''))] = g.k; PLACES[canon(g.name.replace(/ \(.*/, '')).replace(/s$/, '')] = PLACES[canon(g.name.replace(/ \(.*/, ''))]; }
const PIECE = { fronts: 'drawer_face', front: 'drawer_face', drawerfronts: 'drawer_face', drawerfront: 'drawer_face', faces: 'drawer_face' };
for (const p of Paint.PIECES) if (!own(PLACES, canon(p.name))) PIECE[canon(p.name)] = p.k;
// the lanes that a label asks for by itself ('Pens'), or ''
const laneOf = (text, thin) => { const t = String(text), l = [/pencil/i.test(t) ? 'pencils' : '', /\bpens?\b|ballpoint/i.test(t) ? thin ? 'pens' : 'markers' : '', /marker|sharpie|highlighter/i.test(t) ? 'markers' : ''].filter(Boolean); return l.length === 1 ? l[0] : ''; };
const get0 = (t, k) => own(t, k) ? t[k] : undefined;

// ---------------------------------------------------------------- reading text
// , ; and : between things become control characters; the same signs written as %2C %3B %3A stay part of a word
const SEP = { ',': '\u0001', ';': '\u0002', ':': '\u0003' }, BACK = { '\u0001': ',', '\u0002': ';', '\u0003': ':' };
const marks = t => t.replace(/[,;:]/g, c => SEP[c]), flat = t => (typeof t === 'string' ? t : t === undefined ? '' : typeof t === 'object' ? JSON.stringify(t) : String(t)).replace(/[\u0001-\u0003]/g, c => BACK[c]);
function undo(t) { try { return decodeURIComponent(t); } catch (_) { return t.replace(/(%[0-9a-f]{2})+/gi, x => { try { return decodeURIComponent(x); } catch (_) { return x; } }); } }
const clean = t => t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
function linkValue(t) { if (/^\s*([[{]|%5b|%7b)/i.test(t)) try { return JSON.parse(undo(t.replace(/\+/g, ' '))); } catch (_) { t = t.replace(/^\s*(\[|%5b)|(\]|%5d)\s*$/gi, ''); } const parted = /[,;:]/.test(t), v = clean(undo(t.replace(/\+/g, ' ').replace(/[,;:]/g, c => '%u' + c))).replace(/%u([,;:])/g, (_, c) => SEP[c]); return (parted ? v : marks(v)).trim(); }
const parts = (v, sep) => { v = /[\u0001-\u0003]/.test(v) ? v : marks(v); const s = SEP[sep], c = sep; return (v.includes(s) || sep !== ':' ? v.split(s) : v.split(c)).map(x => x.trim()); };
const no = why => { const e = new Error(why); e.plain = true; return e; };
// what is between two people's words and the settings: the part of a text that holds plain settings, or null. address: it is the part of an address behind the #
function find(t, address) {
  if (typeof t !== 'string') return null; t = t.trim(); if (!t || !/^[{[]/.test(t) && /#[ds]-[0-9A-Za-z]/.test(t) || /^#?([ds]-[^=&]*|intro)$/i.test(t)) return null;       // (an ordinary link)
  if (t.length > LONGEST) { if (address || t[0] === '{') throw no(`This link is too long. Up to ${LONGEST} characters are possible.`); return null; }
  const m = /https?:\/\/[^\s#<>"]*(#|\?)/.exec(t); let b = m ? t.slice(m.index + m[0].length) : t.replace(/^#/, '');
  if (m && !address && !/^\s*(\w+=)?\{/.test(b)) b = b.split(/[\s<>"]/)[0].replace(/[).,\]]+$/, '');
  if (m && m[1] === '?' && b.includes('#')) { const h = b.slice(b.indexOf('#') + 1); if (h) b = h; }
  b = b.replace(/&amp;/g, '&').replace(/^([?!/&\s]|%20|%0[ad])+/i, ''); if (/%25(20|22|2c|3a|3b|3d|26|7b)/i.test(b) || !b.includes('&') && /%26[\w%-]+%3d/i.test(b)) b = undo(b);
  if (/^(\w{1,12}=)?\s*(\{|%7b|\[|%5b)/i.test(b)) return b;
  if (address && /=/.test(b)) return b;
  return (address || /=/.test(b)) && b.split('&').some(x => { const k = canon(undo(x.split('=')[0])); return !!key(k); }) ? b : null;
}
const NAMES = new Map(); for (const [T, w] of [[KEYS, 0], [WHOLE, 1]]) for (const [k, o] of Object.entries(T)) for (const n of [k, ...o.also]) if (!NAMES.has(canon(n))) NAMES.set(canon(n), { k, whole: !!w });
const key = c => NAMES.get(c);

// text or an object -> { shared: [[key, value]], cabs: [{ ref, list }], ... } with nothing understood yet
function split(input) {
  let o = input;
  if (typeof input === 'string') {
    const b = input.replace(/^\w{1,12}=\s*(?=\{|%7b|\[|%5b)/i, '');
    if (/^\s*(\{|%7b|\[|%5b)/i.test(b)) {
      const tries = [b, undo(b), /%20|\s/.test(b) ? '' : undo(b.replace(/\+/g, ' ')), undo(undo(b))].filter(Boolean); if (/%20|\s/.test(b) === false) tries.splice(1, 0, tries.splice(tries.length > 3 ? 2 : 1, 1)[0]);
      let err; o = undefined; for (const t of tries) { try { o = JSON.parse(t); break; } catch (e) { err = err || e; } }
      if (o === undefined) throw no('These settings are not complete: they start like JSON, but a bracket, a comma or a quotation mark is missing or too many.');
    } else {
      const S = { shared: [], cabs: [], whole: [] }; let now = S.shared; const all = b.replace(/;(?=([\w-]+)=)/g, (_, k) => key(canon(k)) ? '&' : ';').split('&'); if (all.length > MANY) throw no(`There are more than ${MANY} settings in this link.`);
      for (const x of all) {
        const i = x.indexOf('='), k = clean(undo((i < 0 ? x : x.slice(0, i)).replace(/\+/g, ' '))).trim(), v = i < 0 ? true : linkValue(x.slice(i + 1)); if (!k && (v === true || v === '')) continue;
        const w = key(canon(k)); if (w && w.k === 'cabinet') { const c = { ref: v === true || typeof v === 'object' ? '' : flat(v), list: obj(v) ? Object.entries(v) : [] }; S.cabs.push(c); now = c.list; } else if (w && SETWIDE.includes(w.k)) S.whole.push([w.k, v]); else now.push([k, v]);
      }
      return S;
    }
  }
  if (Array.isArray(o)) o = { cabinets: o }; if (!obj(o)) throw no('There are no settings here.');
  const S = { shared: [], cabs: [], whole: [] }; let n = 0; const count = () => { if (++n > MANY) throw no(`There are more than ${MANY} settings here.`); };
  for (const [k, v] of Object.entries(o)) {
    count(); const w = key(canon(k)); if (v === null) continue;
    if (w && (w.k === 'cabinets' || w.k === 'cabinet' && typeof v === 'object')) { const C = Array.isArray(v) ? v.map((c, i) => [obj(c) && typeof c.name === 'string' ? c.name : `Cabinet ${i + 1}`, c]) : obj(v) ? Object.entries(v) : []; for (const [ref, c] of C) { if (!obj(c)) { S.cabs.push({ ref, list: [['drawers', c]] }); continue; } S.cabs.push({ ref, list: Object.entries(c).filter(x => x[1] !== null) }); S.cabs[S.cabs.length - 1].list.forEach(count); } }
    else if (w && w.k === 'cabinet') S.shared.push(['name', v]); else if (w && SETWIDE.includes(w.k)) S.whole.push([w.k, v]); else S.shared.push([k, v]);
  }
  return S;
}

// ---------------------------------------------------------------- single values
const words = v => typeof v === 'boolean' ? String(v) : canon(flat(String(v)));
const yes = v => { const c = words(v); return YES.includes(c) ? true : NO.includes(c) ? false : undefined; };
const UNIT = { mm: ['mm', 1], millimeter: ['mm', 1], millimeters: ['mm', 1], millimetre: ['mm', 1], millimetres: ['mm', 1], cm: ['mm', 10], centimeters: ['mm', 10], m: ['mm', 1000], in: ['mm', 25.4], inch: ['mm', 25.4], inches: ['mm', 25.4], ft: ['mm', 304.8], feet: ['mm', 304.8], kg: ['kg', 1], kilo: ['kg', 1], kilos: ['kg', 1], g: ['kg', 0.001], grams: ['kg', 0.001], lb: ['kg', 0.45359], lbs: ['kg', 0.45359], pound: ['kg', 0.45359], pounds: ['kg', 0.45359], oz: ['kg', 0.02835],
  squares: ['', 1], square: ['', 1], units: ['', 1], unit: ['', 1], u: ['', 1], drawers: ['', 1], drawer: ['', 1] };
// { n, u: 'mm' | 'kg' | '' } or null
function num(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? { n: v, u: '' } : null; if (typeof v !== 'string') return null;
  const m = /^\s*(?:up to|max|at most|<=?)?\s*(-?\d+(?:\.\d+)?|\.\d+)\s*([a-z]+|"|″|'')?\s*$/i.exec(flat(v)); if (!m) return null; const u = m[2] ? get0(UNIT, /["″']/.test(m[2]) ? 'in' : m[2].toLowerCase()) : ['', 1]; return u ? { n: Number(m[1]) * u[1], u: u[0], raw: Number(m[1]) } : null;
}
// several sizes: "850 x 400 x 600 mm", [850, 400, 600], { width, depth, height } -> mm, or null
function sizes(v) {
  let l; if (Array.isArray(v)) l = v; else if (obj(v)) l = ['width', 'depth', 'height'].map(k => { const e = Object.entries(v).find(x => canon(x[0]).startsWith(k[0])); return e ? e[1] : null; }); else l = flat(String(v)).split(/\s*[x×*,;]\s*|\s+by\s+/i);
  const N = l.map(x => x === null || x === '' ? undefined : num(typeof x === 'string' ? x : Number(x))); if (N.some(x => x === null) || N.length < 2 || N.length > 3) return null;
  const last = N.filter(Boolean).pop(), f = last && last.u === 'mm' && last.raw ? last.n / last.raw : 1; return N.map(x => x === undefined ? undefined : x.u ? x.n : x.n * f);
}
// 3x2, 40 90x2 (walls at 40 and 90 mm), 3x2x01 (01: which pieces of wall are out, see bottoms.js), { across, deep } -> a layout, or null
function layout(v) {
  if (Array.isArray(v)) return v.length === 2 && v.every(x => Number.isInteger(x) && x > 0) ? [v[0], v[1], ''] : Bottoms.clean(v, 336, 336); let a, b, out = '';
  if (obj(v)) { const f = c => { const e = Object.entries(v).find(x => c.includes(canon(x[0]))); return e ? e[1] : 1; }; a = f(['across', 'wide', 'width', 'columns', 'cols', 'x']); b = f(['deep', 'depth', 'rows', 'y']); }
  else { const m = /^\s*([\d. ]+?)\s*[x×]\s*([\d. ]+?)\s*(?:[x×]\s*([01]+))?\s*$/i.exec(flat(String(v))); if (!m) return null; [a, b] = [m[1], m[2]]; out = m[3] || ''; }
  const axis = x => { const l = (Array.isArray(x) ? x : String(x).trim().split(/\s+/)).map(Number); if (!l.length || l.some(n => !Number.isFinite(n) || n <= 0)) return null; return l.length === 1 && l[0] < Bottoms.MIN ? Math.round(l[0]) : l.map(Math.round); };
  const X = axis(a), Y = axis(b); return X === null || Y === null ? null : [X, Y, out.replace(/0+$/, '')];
}
const layoutText = L => [L[0], L[1]].map(a => Array.isArray(a) ? a.join(' ') : String(a)).join('x') + (L[2] ? 'x' + L[2] : '');
// the filament somebody means: { code, said } or null
function filament(v, feet, bed) {
  const t = flat(String(v)).trim(), c = Filaments.COLORS; if (own(c, t)) return (Filaments.get(t).family === 'TPU') === feet ? { code: t } : null;
  const soft = Filaments.TYPES.filter(x => (x.family === 'TPU') === feet).map(x => x.id), hex = /^#?([0-9a-f]{6})$/i.exec(t);
  if (hex) { const n = Filaments.nearest('#' + hex[1].toLowerCase(), feet ? soft : ['GFA00', 'GFA01']); return { code: n.code, said: `${q(t)}: the closest filament is ${n.label}.` }; }
  const tokens = s => s.toLowerCase().replace(/colour/g, 'color').replace(/grey/g, 'gray').split(/[^a-z0-9+.]+/).filter(x => x && !['color', 'filament', 'bambu', 'lab'].includes(x)), bare = x => x.replace(/\+$/, ''), Q = tokens(t); if (!Q.length) return null;
  let best = null; for (const id of soft) { const T = Filaments.TYPES.find(x => x.id === id); for (const f of Filaments.colorsOf(id)) { const F = tokens(f.label); if (!Q.every(x => F.includes(x) || F.some(y => bare(y) === x))) continue; const s = [T.family === 'PLA' || feet || Q.includes(T.family.toLowerCase()) ? 0 : 1, Q.some(x => tokens(T.name).map(bare).includes(bare(x))) ? 0 : T.tier, Filaments.TYPES.indexOf(T), F.length - Q.length]; if (!best || s.map((x, i) => x - best.s[i]).find(x => x) < 0) best = { s, f }; } }
  if (!best) return null; if (best.s[0]) { const n = Filaments.nearest(best.f.hex, ['GFA00', 'GFA01']); return { code: n.code, said: `${q(t)}: the closest PLA filament is ${n.label}.` }; }
  return { code: best.f.code };
}

// how many letters are wrong, missing, too many or swapped
function distance(a, b) {
  if (Math.abs(a.length - b.length) > 4) return 9; let o = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (o && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], o[j - 2] + 1); } o = p; p = r; }
  return p[b.length];
}
// the closest of some words: { sure: the only one that can be meant, near: some to offer }
function close(c, all) {
  if (c.length > 40) return { near: [] }; const d = [...new Map(all.map(x => [canon(x), x]))].map(([k, x]) => [distance(c, k), x]).sort((a, b) => a[0] - b[0]), least = d.length ? d[0][0] : 9, best = d.filter(x => x[0] === least);
  return { sure: best.length === 1 && c.length > 3 && least <= (c.length > 6 ? 2 : 1) ? best[0][1] : null, near: d.filter(x => x[0] <= Math.min(4, Math.floor(c.length / 2.5)) || c.length > 3 && canon(x[1]).includes(c)).slice(0, 3).map(x => x[1]) };
}

function Plain({ design, defs, looks, address }) {
  const S = Sets(design, looks), def = n => defs().find(p => p.name === n), at = () => address ? address() : '';
  // every other setting: by its name in the model, or by its name on the page. Two settings can have one name there (then: { twice })
  let byName = null; const usable = p => !Design.SKIP_PARAMS.includes(p.name) && !Design.SKIP_SECTIONS.includes(p.section) && !Labels.of(p).opts.fixed && Labels.of(p).group !== 'view';
  function names() {
    if (byName) return byName; byName = new Map(); const L = defs().filter(usable);
    for (const p of L) { const c = canon(Labels.of(p).label), was = byName.get(c); byName.set(c, was ? { twice: [...(was.twice || [was.name]), p.name] } : p); }
    for (const p of L) byName.set(canon(p.name), p);
    return byName;
  }
  const label = n => { const p = def(n); return p ? Labels.of(p).label : n; };

  // ---- one cabinet. entries: [[key, value]] of everybody, then its own. Returns { st, who, told: [sentences], notes: [] }
  function cabinet(lists, title) {
    const told = [], notes = [], tell = t => { if (!told.includes(t)) told.push(t); }, E = new Map(), other = new Map(), one = [];
    const put = (k, v, k0, level) => { const w = E.get(k); if (w && w.level === level && !same(w.v, v)) tell(`${q(k0)} stands there twice. The last one counts.`); E.set(k, { v, level }); };
    lists.forEach((l, level) => { for (const [k0, v] of l) {
      if (v === undefined || v === null) continue; let c = canon(k0), w = key(c), p = names().get(c); if (c === 'drawer' && typeof v === 'string') { one.push(v); continue; }
      if (!w && !p) { const m = /^(.*)colou?rs?$/.exec(c), g = m && place(m[1]); if (g) { other.set('color ' + c, { place: m[1], v }); continue; } }
      if (!w && !p) {
        const all = [...Object.keys(KEYS).filter(k => !KEYS[k].hide), ...Object.keys(WHOLE).filter(k => !WHOLE[k].hide), ...names().keys()], n = close(c, all), shown = x => names().has(canon(x)) && !key(canon(x)) ? names().get(canon(x)).name || x : nice(x);
        if (n.sure) { c = canon(n.sure); w = key(c); p = names().get(c); tell(`${q(k0)} was read as “${shown(n.sure)}”.`); }
        else { const near = [...new Set(n.near.map(shown))]; tell(`${q(k0)} is not a setting here, so it was left out.${near.length ? ` Perhaps you mean ${near.map(x => `“${x}”`).join(' or ')}.` : ''}`); continue; }
      }
      if (w && w.whole) { tell(`${q(k0)} belongs to the whole arrangement, not to one cabinet.`); continue; }
      if (w && w.k === 'drawers' && c === 'drawer') { put('drawers', v, k0, level); continue; }
      if (w && !(p && !Object.values(KEYS).some(o => o.p === p.name))) { put(w.k, v, k0, level); continue; }
      if (p.twice) { tell(`${q(k0)} can mean ${list(p.twice)}. Write one of these names.`); continue; }
      const f = Object.entries(KEYS).find(x => x[1].p === p.name); if (f) put(f[0], v, k0, level); else other.set(p.name, { p, v, k0 });
    } });
    if (one.length) E.set('drawers', { v: [...(E.has('drawers') && Array.isArray(E.get('drawers').v) ? E.get('drawers').v : []), ...one] });
    const has = k => E.has(k), V = k => E.get(k).v, st = { params: {}, paint: { body: {}, text: {}, use: {}, piece: {} }, preset: null, use: 'workshop', load: 'medium', bed: 'h3c', join: false, name: '', shelf: 0, chosen: false }, P = st.params;
    const textOf = v => Design.plainText(flat(typeof v === 'string' || typeof v === 'number' ? String(v) : '')), cant = (k, v, how) => tell(`${k}: ${q(v)} is not possible, so it was left out. ${how}`);
    st.name = has('name') ? textOf(V('name')) : textOf(title || ''); const who = has('by') ? textOf(V('by')).slice(0, 40) : '';
    // printer, use, weight
    if (has('printer')) {
      const c = words(V('printer')), k = get0(PRINTERS, c) || get0(PRINTERS, c.replace(/^bambu(lab)?/, '')) || get0(PRINTERS, c.replace(/(combo|ams|printer)+$/, '')), z = k ? null : sizes(V('printer'));
      if (k) { st.bed = k; st.chosen = true; }
      else if (z && z[0] && z[1]) {
        const ok = Object.entries(Fit.BEDS).filter(([, b]) => b.w <= z[0] + 1 && b.d <= z[1] + 1 || b.w <= z[1] + 1 && b.d <= z[0] + 1), most = Math.max(...ok.map(x => x[1].w * x[1].d)), s = ok.filter(x => x[1].w * x[1].d === most).sort((a, b) => !!a[1].corner - !!b[1].corner || !!a[1].both - !!b[1].both)[0];
        if (s) { st.bed = s[0]; st.chosen = true; tell(`The page knows Bambu Lab printers only. For a bed of ${z.slice(0, 2).map(x => round(x)).join(' x ')} mm the ${printerName(s[0])} stands in (${s[1].w} x ${s[1].d} mm).`); } else tell(`A bed of ${z.slice(0, 2).map(x => round(x)).join(' x ')} mm is too small for these cabinets.`);
      } else tell(`Printer ${q(V('printer'))} is not in the list, so no printer is chosen yet. The page knows ${list(Object.keys(Fit.BEDS).map(printerName))}. For another one, write the size of its bed, like printer=250x210.`);
    } else notes.push('No printer is named, so the sizes are only checked for the largest one. Ask which printer it is for.');
    if (has('use')) { const c = words(V('use')), k = { workshop: 'workshop', desk: 'workshop', bench: 'workshop', deskorbench: 'workshop', shelf: 'workshop', stationary: 'workshop', carry: 'carry', carrycase: 'carry', portable: 'carry', case: 'carry', toolbox: 'carry' }; if (get0(k, c)) st.use = k[c]; else cant('Use', V('use'), 'Write workshop or carry.'); }
    if (has('weight')) {
      const v = V('weight'), c = words(v), k = { light: 'light', medium: 'medium', normal: 'medium', heavy: 'heavy', veryheavy: 'very_heavy' }, n = num(v);
      if (get0(k, c)) st.load = k[c]; else if (n && n.n > 0 && n.u !== 'mm') { const f = Object.entries(Fit.LOADS).find(x => n.n <= x[1].kg + 1e-6); st.load = f ? f[0] : 'very_heavy'; if (!f) tell(`Weight: ${round(n.n)} kg in one drawer is too much. ${Fit.LOADS.very_heavy.kg} kg is the most.`); else if (!n.u) notes.push(`Weight ${n.n} was read as ${n.n} kg.`); } else cant('Weight', v, 'Write light, medium, heavy or very heavy, or a weight like 4kg or 9lb.');
    }
    const under = k => design().look(st, true)(k), look = k => design().look(st)(k), setP = (k, v) => { if (same(v, under(k))) delete P[k]; else P[k] = v; }, wanted = new Map(), want = (k, v) => { wanted.set(k, v); P[k] = v; };
    // any setting of the model: in the right form, or told why not
    function setting(p, v, k0) {
      const l = Labels.of(p), o = l.opts, rg = Labels.range(p), n = l.label === p.name ? p.name : l.label; let ok;
      if (p.options) { const c = words(v), f = p.options.find(x => canon(x.value) === c || canon((o.o || {})[x.value] || x.label) === c); if (!f) { cant(n, v, `Possible: ${list(p.options.map(x => nice(x.value)))}.`); return; } ok = f.value; }
      else if (typeof p.value === 'boolean') { ok = yes(v); if (ok === undefined) { cant(n, v, 'Write yes or no.'); return; } }
      else if (typeof p.value === 'number') { const x = words(v) === 'auto' || words(v) === 'automatic' ? { n: 0 } : num(v); if (!x || x.u === 'kg') { cant(n, v, rg ? `Write a number from ${rg[0]} to ${rg[1]}.` : 'Write a number.'); return; } ok = design().sane(p, x.n); if (ok !== x.n) tell(`${n}: ${ok} instead of ${round(x.n, 3)}.${rg ? ` Possible: ${o.least || rg[0]} to ${rg[1]}${o.auto !== undefined ? ', or 0 for automatic' : ''}.` : ''}`); }
      else if (/^(own_)?drawer_things$/.test(p.name)) { let a = v; if (typeof v === 'string') try { a = JSON.parse(flat(v)); } catch { a = 0; } ok = Array.isArray(a) ? design().sane(p, a) : undefined; if (!ok || !ok.length && a.length) { cant(n, v, 'Write bins in words: drawers=6:Kitchen:cutlery, or make them on the page: Drawers, What goes inside.'); return; } }
      else if (typeof p.value === 'string') ok = design().sane(p, flat(String(v))); else { const a = Array.isArray(v) ? v : typeof v === 'string' ? parts(v, ',').map(x => x !== '' && Number.isFinite(Number(x)) ? Number(x) : flat(x)) : undefined; ok = a && design().sane(p, a); }
      if (ok === undefined) { cant(n, v, 'It has another form.'); return; } want(p.name, ok);
    }
    for (const [k, x] of other) if (x.p) setting(x.p, x.v, x.k0);
    for (const k of ['lock', 'carry_handle', 'covered', 'rounded']) if (has(k)) { const v = V(k), y = yes(v), p = def(KEYS[k].p); if (k === 'lock') { if (y !== undefined || ['blade', 'bar', 'slidingbar', 'nolock'].includes(words(v))) want('drawer_lock', y === false || words(v) === 'nolock' ? 'none' : 'blade'); else cant('Drawer lock', v, 'Write yes or no.'); } else setting(p, v, k); }
    if (has('feet')) { const v = V('feet'), y = yes(v), c = words(v), k = { rubber: 'printed', tpu: 'printed', printed: 'printed', printedin: 'printed', soft: 'printed', rubberprintedwiththebottom: 'printed', solid: 'solid', plastic: 'solid', pla: 'solid', pushin: 'push_in', rubberpushedin: 'push_in' }; if (y !== undefined) want('feet', y); else if (get0(k, c)) { want('feet', true); st.feetWish = k[c] === 'printed' && c !== 'printed' ? 'rubber' : k[c]; } else cant('Feet', v, 'Write yes, no, rubber or solid.'); }
    if (has('joining_keys')) { const y = yes(V('joining_keys')); if (y === undefined) cant('Joining keys', V('joining_keys'), 'Write yes or no.'); else st.join = y; }
    // ---- the drawers
    let labelsOnly = null;
    if (has('labels')) { const v = V('labels'), y = Array.isArray(v) ? undefined : yes(v); if (y !== undefined) want('label_holder', y); else labelsOnly = (Array.isArray(v) ? v.map(x => String(x === null ? '' : x)) : parts(String(v), ',')).map(flat); }
    let H = has('height') ? height(V('height'), 'Height') : undefined; const base = {}; if (H === undefined) H = 6;
    if (has('bottom')) bottom(V('bottom'), base, 'Bottom'); if (has('sliders')) slides(V('sliders'), base, 'Sliders'); if (has('handle')) pull(V('handle'), base, 'Handle');
    function height(v, where) {
      const c = words(v), w = get0(HEIGHTS, c); if (w) return w; const n = num(v), lo = Rules.lowest(look); if (!n || n.u === 'kg' || n.n <= 0) { cant(where, v, `Write ${lo} to 20 (steps of 7 mm), thin or slim.`); return undefined; }
      if (n.u === 'mm') { const u = Math.min(20, Math.max(lo, Math.ceil(n.n / 7 - 1e-6))); notes.push(`${where}: ${q(v)} is a drawer of ${u}.`); if (n.n > 140) tell(`${where}: ${q(v)} is more than one drawer can have. 20 is the most (140 mm). For the room that the whole may take, write space.`); return u; }
      const u = Math.min(20, Math.max(lo, Math.ceil(n.n - 1e-6))); if (u !== n.n) tell(`${where}: ${u} instead of ${round(n.n)}. ${n.n > 20 ? '20 is the highest drawer. The height counts steps of 7 mm.' : n.n < lo ? `${lo} is the lowest drawer for bins. Lower ones: thin (one layer of pencils) and slim (24 mm).` : 'Only whole steps of 7 mm.'}`); return u;
    }
    function bottom(v, d, where) {
      const L = typeof v === 'boolean' ? null : layout(v); if (L) { d.bottom = 'dividers'; d.layout = L; return true; }
      if (Array.isArray(v)) { cant(where, v, 'Write one bottom here. For different ones, write them with each drawer.'); return false; }
      const k = get0(BOTTOMS, words(v)); if (k) { d.bottom = k; return true; } cant(where, v, `Possible: ${list(Object.values(BOTTOM_NAMES))}, or compartments like 3x2 (3 across, 2 deep).`); return false;
    }
    function slides(v, d, where) { const k = get0(SLIDES, words(v)); if (k) d.slides = k; else cant(where, v, 'Write yes or no.'); }
    function pull(v, d, where) { const k = get0(HANDLES, words(v)); if (k) d.pull = k; else cant(where, v, 'Possible: standard, fold-out, none.'); }
    function paintOf(v, d, what, where) { const f = filament(v, false, st.bed); if (f) { d[what] = f.code; if (f.said) tell(f.said); } else unknownColor(v, where); }
    // what stands there for bins -> a list of phrases (binwords.js). An object: { bin: 'cutlery', size: '3x6', label: 'Mine' }
    function binList(v, where) {
      const l = typeof v === 'string' ? parts(v, ',') : Array.isArray(v) && !(typeof v[0] === 'string' && typeof v[1] === 'number') ? v : [v]; const ALSO = { bin: ['name', 'kind', 'type', 'thing', 'what', 'bins'], size: ['squares', 'grid'], compartments: ['rooms'], label: ['labels', 'text', 'words'], count: ['times', 'number', 'qty', 'quantity'], at: ['place', 'position'] };
      return l.slice(0, 200).filter(x => x !== '' && x !== null).map(x => {
        if (!obj(x)) return Array.isArray(x) ? x : String(x); const o = {}; for (const [k0, y] of Object.entries(x)) { const c = canon(k0), k = Object.keys(ALSO).find(k => k === c || ALSO[k].includes(c)); if (k) o[k] = y; else tell(`${where}: ${q(k0)} is not a setting of a bin, so it was left out. Possible: ${list(Object.keys(ALSO))}.`); }
        const n = Number(o.count) || 1; return `${n > 1 ? `${n}*` : ''}${flat(String(o.bin ?? 'bin'))}${o.compartments ? ` compartments ${flat(String(o.compartments))}` : ''}${o.size ? ` ${flat(String(o.size))}` : ''}${o.at ? ` at ${flat(String(o.at))}` : ''}${o.label !== undefined ? `=${(Array.isArray(o.label) ? o.label : [o.label]).map(t => flat(String(t))).join(SEP[';'])}` : ''}`;
      });
    }
    // phrases -> bins, and what there is to tell about them. d: the drawer; get: the settings
    function binsOf(words, get, k, d, where, loud) {
      const r = BinWords.read(words, Things.drawer(get, k, d), get('bin_label_style'), close); if (loud) for (const t of r.told) if (typeof t === 'string') tell(`${where}: ${t}`); else { const n = close(canon(flat(String(t.unknown))), BinWords.names()).near; tell(`${where}: ${q(t.unknown)} is not a bin that is known here, so it was left out. ${n.length ? `Perhaps you mean ${n.map(x => `“${x}”`).join(' or ')}. ` : ''}For an empty bin with these words on it: bin 2x2=${short(t.unknown)}.`); }
      return r;
    }
    // one drawer: 6, "thin", "6:Screws:3x2:no sliders:color=Red" or { height, label, bottom, ... }
    function drawer(v, i) {
      const d = { ...base, v: H, text: '', said: has('height') }, where = `Drawer ${i + 1}`, use = (k, x) => {
        if (k === 'height') { if (['', 'auto', 'automatic'].includes(words(x))) return; const h = height(x, where); if (h !== undefined) { d.v = h; d.said = true; } } else if (k === 'label') d.text = flat(String(x)); else if (k === 'bottom') { if (typeof x === 'string' && words(x) === 'none') return; bottom(x, d, where); }
        else if (k === 'sliders') slides(x, d, where); else if (k === 'handle') pull(x, d, where); else if (k === 'color') paintOf(x, d, 'color', where); else if (k === 'text_color') paintOf(x, d, 'ink', where); else if (k === 'bins') d.words = [...(d.words || []), ...binList(x, where)]; else if (k === 'count') { const n = num(x); d.count = n ? Math.max(1, Math.min(Drawers.MOST, Math.round(n.n))) : 1; } };
      const named = k0 => { const c = canon(k0); return Object.keys(DRAWER).find(k => canon(k) === c || DRAWER[k].includes(c)); };
      if (typeof v === 'number') use('height', v);
      else if (typeof v === 'string') {
        let t = v; const m = /^\s*(\d{1,2})\s*[*×]\s*(?=\S)/.exec(t); if (m) { use('count', Number(m[1])); t = t.slice(m[0].length); }
        parts(t, ':').forEach((x, j) => {
          const e = /^([\w -]{2,16}?)\s*=\s*(.*)$/.exec(x), k = e && named(e[1]); if (k) { use(k, e[2]); return; }
          if (j === 0) { use('height', x); return; } if (j === 1) { d.text = flat(x); return; } if (!x) return;
          const c = words(x); if (layout(x) || get0(BOTTOMS, c)) use('bottom', x); else if (!['yes', 'no', 'none', 'true', 'false', 'on', 'off'].includes(c) && get0(SLIDES, c)) use('sliders', x); else if (!['yes', 'no', 'true', 'false'].includes(c) && get0(HANDLES, c)) use('handle', x); else if (BinWords.phrase(x)) use('bins', [x]); else { const f = filament(x, false, st.bed); if (f) d.color = f.code; else if (BinWords.phrase(x, close)) use('bins', [x]); else { const n = close(canon(flat(x)), BinWords.names()).near; tell(`${where}: ${q(x)} was not understood, so it was left out. ${n.length ? `Perhaps you mean ${n.map(x => `“${x}”`).join(' or ')}. ` : ''}After the height and the label come the bottom (${list(Object.values(BOTTOM_NAMES))} or 3x2), no sliders, fold-out, no handle, color=Red, or bins (cutlery, 12 AA batteries, bin 2x3=Keys). A colon inside a label is %3A.`); } }
        });
      } else if (obj(v)) for (const [k0, x] of Object.entries(v)) { if (x === null) continue; const k = named(canon(k0) === 'bin' ? 'bins' : k0) || (n => { const s = close(canon(k0), Object.keys(DRAWER)).sure; if (s) tell(`${where}: ${q(k0)} was read as “${s.replace('_', ' ')}”.`); return s; })(); if (k) use(k, k === 'label' && typeof x !== 'string' && typeof x !== 'number' ? '' : x); else tell(`${where}: ${q(k0)} is not a setting of a drawer, so it was left out. Possible: ${list(Object.keys(DRAWER).map(x => x.replace('_', ' ')))}.`); }
      else cant(where, v, 'Write its height, or its settings.');
      return Array.from({ length: d.count || 1 }, () => ({ ...d }));
    }
    let L;
    if (has('drawers')) {
      const v = V('drawers'), n = Array.isArray(v) || obj(v) ? null : num(v);
      if (n && !(typeof v === 'string' && /[\u0001\u0003,:]/.test(v))) { const c = Math.round(n.n); L = Array.from({ length: Math.max(1, Math.min(Drawers.MOST, c)) }, () => ({ ...base, v: H, text: '' })); if (c < 1 || c > Drawers.MOST) tell(`Drawers: ${L.length} instead of ${c}. Possible: 1 to ${Drawers.MOST}.`); }
      else { const l = Array.isArray(v) ? v.slice(0, 200) : obj(v) ? [v] : parts(String(v), ',').slice(0, 200).filter((x, i, a) => x || i < a.length - 1); L = l.flatMap((x, i) => drawer(x, i)); if (L.length > Drawers.MOST) { tell(`Drawers: ${Drawers.MOST} is the most in one cabinet. The upper ${L.length - Drawers.MOST} were left out.`); L = L.slice(0, Drawers.MOST); } }
    }
    if (!L || !L.length) { const n = labelsOnly && labelsOnly.length ? Math.min(Drawers.MOST, labelsOnly.length) : 3; L = Array.from({ length: n }, () => ({ ...base, v: H, text: '' })); if (!has('size') || !/\d\D+\d\D+\d/.test(flat(String(V('size'))))) if (!P.only_bins && !has('own_drawer')) notes.push(`The number of drawers is not said, so there are ${n}.`); }
    if (labelsOnly) { labelsOnly.forEach((t, i) => { if (L[i]) L[i].text = t; }); if (labelsOnly.length > L.length) tell(`There are ${labelsOnly.length} labels for ${many(L.length, 'drawer')}. Left out: ${labelsOnly.slice(L.length).map(q).join(', ')}.`); }
    // bins without a cabinet, in a drawer that is there already
    let own1 = null; if (has('own_drawer')) {
      const v = V('own_drawer'), t = flat(typeof v === 'string' ? v : ''), m = /^\s*(\d{1,2})\s*[x×]\s*(\d{1,2})\s*$/i.exec(t), z = m ? null : sizes(v), y = yes(v); let s = m ? [+m[1], +m[2]] : z && z[0] && z[1] ? [0, 1].map(i => Math.floor(z[i] / 42 + 1e-6)) : null; if (z && z[0] < 42 && z[1] < 42) s = z.slice(0, 2);
      if (!s && y === undefined) cant('Own drawer', v, 'Write its inside, in squares: 8x10, or in mm: 340x430mm.'); else if (y !== false) {
        want('only_bins', true); own1 = { height: z && z[2] || 0 }; if (s) { const e = s.map(x => Math.max(1, Math.min(Things.MOST, Math.round(x)))); if (!same(e, s)) tell(`Own drawer: ${e.join(' x ')} squares instead of ${s.join(' x ')}. Possible: 1 to ${Things.MOST}.`); else if (z && z[0] >= 42) notes.push(`Own drawer: ${e.join(' x ')} squares, ${e.map(x => x * 42).join(' x ')} mm of ${round(z[0])} x ${round(z[1])} mm.`); want('own_drawer_width', e[0]); want('own_drawer_depth', e[1]); }
        if (L.some(d => d.words)) tell('Own drawer: this is for bins without a cabinet, so what is written under drawers is not made.'); }
    }
    const inOwn = has('bins') ? binList(V('bins'), 'Bins') : null; if (inOwn && !P.only_bins) { if (has('drawers') && L.length === 1 && !L[0].words) L[0].words = inOwn; else tell('Bins: say which drawer they are for, like drawers=6:Kitchen:cutlery. Or write own_drawer=8x10 for a drawer that you have already.'); }
    // width and depth, in squares or as an outside size
    const mm = [];      // [setting, its word, the most in mm outside, what was written]
    if (has('size')) { const v = flat(String(V('size'))), m = /^\s*(\d)\s*[x×]\s*(\d)\s*(?:[x×]\s*(\d{1,2}))?\s*$/i.exec(v); if (!m) cant('Size', v, 'Write width and depth, in squares: width=4&depth=4.'); else { if (!has('width')) want('grid_width', +m[1]); if (!has('depth')) want('grid_depth', +m[2]); if (m[3] && !has('drawers')) while (L.length < Math.min(Drawers.MOST, +m[3])) L.push({ ...L[L.length - 1] }); if (m[3] && !has('drawers')) L = L.slice(0, Math.max(1, +m[3])); } }
    for (const [k, p, least] of [['width', 'grid_width', 1], ['depth', 'grid_depth', 2]]) if (has(k)) {
      const v = V(k), n = num(v), N = label(p); if (['max', 'maximum', 'largest', 'biggest'].includes(words(v))) { mm.push([p, k, Infinity, v]); continue; } if (!n || n.u === 'kg') { cant(N, v, `Write ${least} to 8 squares, or an outside size like 400mm.`); continue; }
      if (n.u === 'mm' || n.n > 20) { if (!n.u) tell(`${N}: ${q(v)} was read as ${round(n.n)} mm outside. In squares, 8 is the most.`); mm.push([p, k, n.n, v]); continue; }
      const u = Math.max(least, Math.min(8, Math.round(n.n))); if (u !== n.n) tell(`${N}: ${u} instead of ${round(n.n)}. Possible: ${least} to 8 squares.`); want(p, u);
    }
    // thin drawers on top; then all of them as settings
    L.forEach((d, i) => { if (!d.words) return; const N = `Drawer ${i + 1}`, thin = d.v === Drawers.ONE || d.v === Drawers.SLIM; if (thin) { tell(`${N}: a ${d.v === Drawers.ONE ? 'thin' : 'slim'} drawer has no room for bins, so they were left out.`); d.words = null; return; } if (d.bottom && !['gridfinity', 'things'].includes(d.bottom)) tell(`${N}: bins need a bottom for Gridfinity, or they are built in, so the bottom is not ${BOTTOM_NAMES[d.bottom] || 'compartments'}.`); if (d.bottom !== 'things') d.bottom = 'gridfinity'; });
    if (P.drawer_things) L = L.map((d, i) => ({ ...d, things: P.drawer_things[i] || [] }));
    const T = L.map(d => ({ type: d.v === Drawers.ONE ? 'thin' : d.v === Drawers.SLIM ? 'slim' : 'bins' })), order = Drawers.order(T); if (order.some((k, i) => k !== i)) { tell(Drawers.ORDER_WHY); L = order.map(k => L[k]); if (P.drawer_things) want('drawer_things', L.slice(0, 1 + L.findLastIndex(d => d.things.length)).map(d => d.things)); }
    L = L.map(d => { const type = d.v === Drawers.ONE ? 'thin' : d.v === Drawers.SLIM ? 'slim' : 'bins', lanes = b => type === 'bins' || Drawers.isLane(b); return { ...d, type, u: type === 'bins' ? d.v : 0, asked: { bottom: d.bottom, slides: d.slides, pull: d.pull, layout: d.layout }, layout: d.layout || [], bottom: d.bottom && (lanes(d.bottom) || d.bottom !== base.bottom) ? d.bottom : type === 'bins' ? d.bottom || 'gridfinity' : laneOf(d.text, type === 'thin') || 'pencils' }; });
    function drawersIn() { const s = Drawers.save(L.map(d => { const p = d.pull || look('handle_style'); return { ...d, slides: d.slides || (d.type === 'thin' ? 'simple' : 'sliders'), pull: p, wish: p, text: Design.printable(d.text).trim() }; }), k => k === 'handle_style' ? 'original' : look(k)); if (s.handle_style_each.length) s.handle_style = 'original'; if (!L.some(d => d.pull)) for (const k of ['handle_style', 'handle_style_each']) { delete s[k]; delete P[k]; } for (const [k, v] of Object.entries(s)) setP(k, v); }      // (without a word about handles they stay automatic)
    drawersIn();
    L.forEach((d, i) => { const t = Design.printable(d.text).trim(); if (t.length < d.text.trim().replace(/ {2,}/g, ' ').normalize('NFC').length) tell(`Drawer ${i + 1}: the label ${q(d.text)} ${[...d.text.normalize('NFC')].some(c => c.trim() && !Design.printable(c)) ? `has characters that cannot be printed. ${t ? `It says ${q(t)} now.` : 'It is empty now.'}` : `is too long. It ends after ${t.length} letters.`}`); d.text = t; });
    for (const [p, k, most, v] of mm) {       // as many squares as fit into an outside size, and onto the printer
      const i = k === 'width' ? 0 : 1, least = i ? 2 : 1, out = u => { P[p] = u; return Rules.outside(Rules.valueOf(design(), st))[i]; }; let u = 8; while (u > least && out(u) > most + 0.05) u--;
      out(u); const lim = Math.max(least, Fit.limits(Fit.BEDS[st.bed], Rules.valueOf(design(), st))[k]), l = i ? 'deep' : 'wide', who = st.chosen ? `the ${printerName(st.bed)}` : 'the largest printer in the list', o = out(Math.min(u, lim));
      if (o > most + 0.05) tell(`${label(p)}: the smallest cabinet is ${Math.round(o)} mm ${l}. That is more than ${round(most)} mm.`); else if (u > lim && most < Infinity) tell(`${label(p)}: ${q(v)} is more than ${who} can print in one cabinet. This one is ${Math.round(o)} mm ${l} (${lim} squares). ${i ? '' : 'Put others beside it to fill the space.'}`.trim()); else notes.push(`${label(p)} ${P[p]}: ${Math.round(o)} mm outside.`);
    }
    if (L.some(d => d.type === 'thin')) for (const [p, least, most] of [['grid_width', Drawers.NEEDS.width, Drawers.NEEDS.most], ['grid_depth', Drawers.NEEDS.depth, 8]]) { const v = look(p), ok = Math.min(most, Math.max(least, v)); if (ok !== v) { tell(`${label(p)}: ${ok} instead of ${v}. A cabinet with thin drawers is ${least} to ${most} ${p === 'grid_width' ? 'wide' : 'deep'}.`); want(p, ok); } }
    // the bins that are said in words. A drawer that does not say its height gets as high as they need
    const binsIn = (get, now, loud) => now.forEach((d, i) => {
      const w = L[i]; if (!w.words) return; const N = `Drawer ${i + 1}${d.text ? ` ${q(d.text)}` : ''}`, r = binsOf(w.words, get, i, d, N, loud), enough = u => { const dr = Things.drawer(get, i, { ...d, u }); return r.high.every(h => !Things.look(h.q, dr, get('bin_label_style')).wrong.some(x => x.what === 'high')); };
      if (r.high.length) { let u = d.u + 1; while (u < 20 && !enough(u)) u++; const names = list([...new Set(r.high.map(h => q(h.what)))]); if (!loud && !w.said && enough(u)) { w.v = w.u = u; notes.push(`${N}: ${u} high, so that there is room for ${names}.`); w.things = binsOf(w.words, get, i, { ...d, u }, N).bins; return; } if (loud) tell(`${N}: ${names} ${r.high.length > 1 ? 'are' : 'is'} up to ${round(Math.max(...r.high.map(h => h.need)))} mm high with the things in ${r.high.length > 1 ? 'them' : 'it'}. ${enough(u) ? `That needs a drawer of ${u}, not ${d.u}.` : 'That is too high for every drawer.'}`); } w.things = r.bins;
    });
    if (L.some(d => d.words)) binsIn(look, L); drawersIn();        // (what is automatic can depend on the size)
    // ---- colors
    function place(t) {            // what is written -> [[scope, key, what]]
      let c = canon(t), what = 'body'; if (/(text|words|writing|letters)$/.test(c)) { what = 'text'; c = c.replace(/(text|words|writing|letters)$/, ''); } else if (/(symbols?|levers?|marks?)$/.test(c)) { what = 'use'; c = c.replace(/(symbols?|levers?|marks?)$/, ''); }
      if (!c || c === 'all') return what === 'body' ? c ? [['body', 'cabinet', what], ['body', 'drawer', what]] : null : [[what, 'all', what]]; const g = get0(PLACES, c); if (g) return [[what, g, what]]; const p = get0(PIECE, c); return p ? [['piece', p, what]] : null;
    }
    function unknownColor(v, where) { tell(`${where}: there is no filament ${q(v)}, so the color was left out. Some names: ${SOME.join(', ')}. A color like #3366cc works too.`); }
    function color(where, v) {
      const at = place(where); if (!at) { tell(`Colors: ${q(where)} is not a part that can have a color. Possible: ${list(['cabinet', 'drawers', 'sliders', 'labels', 'handles', 'feet', 'text', 'others'])}.`); return; }
      for (const [scope, k, what] of at) {
        const g = scope === 'piece' ? Paint.group(Paint.piece(k).g) : Paint.group(k), f = filament(v, k === 'feet', st.bed); if (!f) { unknownColor(v, `Colors, ${flat(String(where))}`); return; } if (f.said) tell(f.said);
        if (g && (what === 'use' ? !g.u : what === 'text' && g.t === false)) { tell(`Colors: there is nothing written on ${q(where)}.`); return; }
        if (scope === 'piece') (st.paint.piece[k] = st.paint.piece[k] || {})[what] = f.code; else st.paint[scope][k] = f.code;
      }
    }
    if (has('colors')) { const v = V('colors'); if (obj(v)) for (const [k, x] of Object.entries(v)) { if (x !== null) color(k, x); } else { const l = parts(String(v), ','); for (const x of l) { const [a, ...r] = parts(x, ':'); if (r.length) color(a, r.join(':')); else if (l.length === 1) color('all', a); else tell(`Colors: ${q(x)} needs a part, like cabinet:${flat(a)}.`); } } }
    for (const x of other.values()) if (x.place !== undefined) color(x.place || 'all', x.v);
    // ---- feet, once the size is known
    if (st.feetWish) { const w = st.feetWish; delete st.feetWish; const g = Rules.valueOf(design(), st), can = Fit.feetIn(Fit.BEDS[st.bed], g); setP('feet_style', w === 'rubber' ? can ? 'printed' : 'push_in' : w); if (w === 'rubber' && !can) notes.push(`Rubber feet that you push in: ${Rules.feetWhy(g, st.bed)}.`); wanted.set('feet_style', P.feet_style || w); } delete st.feetWish;
    // ---- what works and can be printed
    const asked = { params: Sets.copy(P), told: told.slice() }, nBefore = L.length, changes = Rules.fit(design(), defs(), st), get = Rules.valueOf(design(), st), now = Drawers.list(get), by = new Set(changes.map(c => c.k)), whoBed = st.chosen ? `the ${printerName(st.bed)}` : 'the largest printer in the list';
    const plainChanges = changes.filter(c => !(c.k === 'num_drawers') && !(c.k === 'drawer_things' && L.some(d => d.words))).map(c => c.t), big = ['grid_width', 'grid_depth'].some(k => by.has(k)), lim = Fit.limits(Fit.BEDS[st.bed], get);
    if (plainChanges.length) tell(`Changed to fit: ${[...new Set(plainChanges)].join(', ')}.${!big ? '' : Drawers.thin(now) ? ` With thin drawers, a cabinet for ${whoBed} that is ${get('grid_width')} wide can be ${lim.depth} deep.` : ` Cabinets for ${whoBed} are up to ${lim.width} wide and ${lim.depth} deep. For more room, use several cabinets.`}`);
    if (now.length < nBefore) { const gone = L.slice(now.length).map(d => d.text).filter(Boolean); tell(`Too tall for ${whoBed}: only ${now.length} of ${nBefore} drawers fit${gone.length ? `. Left out: ${gone.map(q).join(', ')}` : ''}. Put the others into a second cabinet.`); }
    now.forEach((d, i) => { const w = L[i], f = Paint.front(i); for (const [what, c] of [['body', w.color], ['text', w.ink]]) if (c) (st.paint.piece[f] = st.paint.piece[f] || {})[what] = c; });
    if (L.some(d => d.words)) { binsIn(get, now, true); P.drawer_things = now.slice(0, 1 + now.findLastIndex((_, i) => L[i].things && L[i].things.length)).map((_, i) => L[i].things || []); if (!P.drawer_things.length) delete P.drawer_things; }
    if (inOwn && P.only_bins) { const r = binsOf(inOwn, get, 0, null, 'Bins', true); P.own_drawer_things = r.bins; if (own1 && own1.height) for (const b of r.bins) { const s = Things.look(b, Things.drawer(get, 0), get('bin_label_style')), h = Math.max(s.high, s.top); if (h > own1.height + 0.05) tell(`Bins: ${q(Things.title(b))} is ${round(h)} mm high with the things in it. The drawer has ${round(own1.height)} mm.`); } }
    // what was asked for and is not so in the end, and is not said yet
    const say = (k, v) => { const p = def(k), o = Labels.of(p).opts; return typeof v === 'boolean' ? v ? 'yes' : 'no' : p.options ? nice((o.o || {})[v] || v) : /things$/.test(k) ? many((k === 'drawer_things' ? v.flat() : v).length, 'bin') : Array.isArray(v) ? v.join(', ') : String(v); };
    for (const [k, v] of wanted) if (!by.has(k) && !same(get(k), v) && !(k === 'simple_drawer_build' && !now.some(d => d.made))) tell(`${label(k)}: ${say(k, get(k))} instead of ${say(k, v)}.`);
    const hints = new Map(), hint = (i, t) => { if (!hints.has(t)) hints.set(t, []); hints.get(t).push(i + 1); };       // the same about several drawers is said once
    now.forEach((d, i) => {
      const w = L[i], A = w.asked, N = `Drawer ${i + 1}${d.text ? ` ${q(d.text)}` : ''}`, kind = d.type === 'thin' ? 'thin' : 'slim';
      if (d.v !== w.v && !by.has('drawer_bin_units') && !by.has('bin_units')) tell(`${N}: ${nice(d.v)} instead of ${nice(w.v)}.`);
      if (d.type !== w.type) return;
      if (d.type !== 'bins') { if (A.bottom && A.bottom !== d.bottom) (A.bottom === base.bottom ? notes.push.bind(notes) : tell)(`${N}: a ${kind} drawer can only have lanes (${kind === 'slim' ? 'pencils, thin markers, markers' : 'pencils, thin markers, markers, pens'}). It has lanes for ${BOTTOM_NAMES[d.bottom]}.`); if (kind === 'slim' && A.slides === 'simple' && base.slides !== 'simple') tell(`${N}: a slim drawer always has sliders.`); if (A.pull && A.pull !== base.pull) tell(`${N}: a ${kind} drawer has a handle of its own.`);
        if (!A.bottom) hint(i, `lanes for ${BOTTOM_NAMES[d.bottom]}, up to ${Bottoms.LANES[d.bottom].d} mm thick.`); }
      else {
        if (A.pull && A.pull !== d.wish && !by.has('handle_style') && !by.has('handle_style_each')) tell(`${N}: ${HANDLE_NAMES[d.wish]} handle instead of ${HANDLE_NAMES[A.pull]}.`); if (A.pull && A.pull !== 'original' && d.wish === A.pull && d.pull !== A.pull) tell(`${N}: a drawer in one piece has the standard handle.`);
        if (A.layout && A.bottom === 'dividers' && !same(d.layout, A.layout)) tell(`${N}: compartments ${layoutText(d.layout.length ? d.layout : Bottoms.usual(get('grid_width'), get('grid_depth')))} instead of ${layoutText(A.layout)}. Each needs at least ${Bottoms.MIN} mm.`);
      }
    });
    if (st.use === 'carry') { const off = [get('grid_width') < 4 && get('drawer_lock') === 'none' && !wanted.has('drawer_lock') ? 'the lock' : '', (get('grid_width') < 4 || get('grid_depth') < 4) && !get('carry_handle') && !wanted.has('carry_handle') ? 'the carry handle' : ''].filter(Boolean); if (off.length) tell(`A carry case without ${off.join(' and ')}: ${off.length > 1 ? 'they need' : 'it needs'} a width ${off.join().includes('carry') ? 'and a depth ' : ''}of 4 or more.`); }
    for (const k of wanted.keys()) if (k in P && same(P[k], under(k))) delete P[k];      // (as on the page: what is so anyway is not a choice)
    for (const [a, b] of Paint.swapped(st.paint, st.bed)) if (st.chosen) tell(`${Filaments.get(a).label}: there are no settings for it on ${whoBed}. ${Filaments.get(b).label} is used.`);
    now.forEach((d, i) => { if (Drawers.strain(d, st.load) === 'warn') hint(i, 'without sliders it is not strong enough for this weight.'); if (d.lane && !Bottoms.longEnough(d.lane, get('grid_depth'))) hint(i, `new ${BOTTOM_NAMES[d.lane]} are up to ${Bottoms.LANES[d.lane].long} mm long, but the drawer is ${get('grid_depth') * 42} mm deep inside.`); });
    for (const [t, l] of hints) notes.push(`Drawer${l.length > 1 ? 's' : ''} ${list(ranges(l))}: ${t}`);
    return { st, who, told, notes, asked };      // asked: before anything was changed to fit
  }
  const nice = v => String(v).replace(/_/g, ' ');

  // ---------------------------------------------------------------- everything together
  // input: text (a link, the part behind the #, JSON) or an object. opt: { fix: false leaves an arrangement as it does not fit, match: true: like match=yes }
  // -> { set, cabs: [{ st, who, name }], told, notes, space }; set: an arrangement (sets.js), or null for one cabinet. Throws an Error with .plain and a sentence if there is nothing to read
  function read(input, opt = {}) {
    let text = typeof input === 'string' ? find(input, opt.address) : input, broken = false; if (text === null) throw no('There are no settings in this text.');
    if (typeof input === 'string' && !opt.address && /^\s*https?:\/\/\S+[#?][^{\n]*[ <>"][^\n]*(&\w+=|[:,]\w)/.test(input)) { text = find(input.trim(), true) || text; broken = true; }
    const R = split(text), told = [], notes = [], tell = t => { if (!told.includes(t)) told.push(t); }, W = new Map(R.whole); let space = null, match = !!opt.match;
    if (broken) tell('There are spaces, quotation marks or < > in this link. Write + for a space and %22, %3C, %3E for the others: a link ends at the first one.');
    if (W.has('space')) { space = sizes(W.get('space')); if (!space) tell(`Space: ${q(W.get('space'))} was not understood. Write width x depth x height, like 850x400x600mm.`); }
    if (W.has('match')) { const y = yes(W.get('match')); if (y === undefined) tell(`Match: ${q(W.get('match'))} is not possible. Write yes or no.`); else match = match || y; }
    const several = R.cabs.length > 1 || W.has('stacks'), one = (c, title, lists) => { const x = cabinet(lists, title), pre = several ? `${x.st.name || title}: ` : ''; for (const t of x.told) tell(pre + t); for (const t of x.notes) notes.push(pre + t); return { st: x.st, who: x.who, name: x.st.name }; };
    if (!several) { for (const l of [R.shared, ...R.cabs.map(c => c.list)]) for (let i = l.length - 1; i >= 0; i--) { const w = key(canon(l[i][0])); if (w && w.k === 'like') { l.splice(i, 1); tell('Like: there is no other cabinet here, so it was left out.'); } }
      const c = one(null, R.cabs.length ? R.cabs[0].ref : '', R.cabs.length ? [R.shared, R.cabs[0].list] : [R.shared]); return { set: null, cabs: [c], told, notes, space }; }
    // before the first cabinet: the name of the whole, and what counts for all
    const isName = x => { const w = key(canon(x[0])); return w && w.k === 'name'; }, name = (R.shared.find(isName) || [])[1], shared = R.shared.filter(x => !isName(x));
    if (!R.cabs.length) R.cabs.push({ ref: typeof name === 'string' ? flat(name) : 'Cabinet', list: [] });
    // a printer or a maker that only one of them names is everybody's
    for (const w of ['printer', 'by']) { const is = x => { const k = key(canon(x[0])); return k && k.k === w; }; if (!shared.some(is)) { const l = R.cabs.flatMap(c => c.list.filter(is)); if (l.length && new Set(l.map(x => JSON.stringify(x[1]))).size === 1) shared.push(l[0]); } }
    if (R.cabs.length > Sets.MOST.designs) { tell(`An arrangement holds up to ${Sets.MOST.designs} different cabinets. The others were left out.`); R.cabs.length = Sets.MOST.designs; }
    // like=Screws: all settings of that one, and then its own. Its own drawers replace the others; its colors are added to the others
    const about = (x, k) => { const w = key(canon(x[0])); return !!w && w.k === k; }, nameOf = c => flat(String(c.ref || '')) || `Cabinet ${R.cabs.indexOf(c) + 1}`, called = c => canon(nameOf(c)), base = c => (c.list.filter(x => about(x, 'like')).pop() || [])[1];
    if (shared.some(x => about(x, 'like'))) { tell('Like: write it after a cabinet, with the name of another one.'); shared.splice(0, shared.length, ...shared.filter(x => !about(x, 'like'))); }
    const chain = c => {
      const lists = [], been = new Set([c]); let drawers = false;
      for (let x = c; x;) {
        let own = x.list.filter(e => !about(e, 'like') && (x === c || !about(e, 'name'))); if (drawers) own = own.filter(e => !about(e, 'drawers')); drawers = drawers || own.some(e => about(e, 'drawers')); lists.unshift(own);
        const b = base(x); if (b === undefined || b === null) break; const w = canon(flat(String(b))); let y = R.cabs.find(z => called(z) === w);
        if (!y) { const n = close(w, R.cabs.filter(z => z !== x).map(nameOf)); if (n.sure) { y = R.cabs.find(z => nameOf(z) === n.sure); tell(`Like: ${q(b)} was read as ${q(n.sure)}.`); } }
        if (!y) tell(`Like: there is no cabinet called ${q(b)}, so ${q(nameOf(c))} has only its own settings.`); else if (been.has(y)) { tell(`Like: ${q(nameOf(c))} goes round in a circle, so it stops at ${q(nameOf(x))}.`); y = null; }
        been.add(y); x = y;
      }
      const is = e => about(e, 'colors'), C = lists.flat().filter(is).map(([, v]) => { if (obj(v)) return Object.entries(v); const l = parts(String(v), ',').map(x => { const [a, ...r] = parts(x, ':'); return r.length ? [a, r.join(':')] : ['all', a]; }); return l.length > 1 && l.some(x => x[0] === 'all') ? null : l; });
      return lists.length > 1 && C.length > 1 && !C.includes(null) ? [...lists.map(l => l.filter(e => !is(e))), [['colors', Object.fromEntries(C.flat())]]] : lists;
    };
    const seen = new Set(), cabs = R.cabs.map((c, i) => { let ref = Design.plainText(flat(String(c.ref || ''))) || `Cabinet ${i + 1}`; if (seen.has(canon(ref))) { tell(`Two cabinets are called ${q(ref)}. Give each its own name, and write a name twice under stacks for two of the same.`); ref = `${ref} ${i + 1}`; } seen.add(canon(ref)); return { ref, ...one(c, ref, [shared, ...chain(c)]) }; });
    const find1 = (t, quiet) => { const c = canon(flat(String(t))), i = cabs.findIndex(x => canon(x.ref) === c); if (i >= 0) return i; const j = cabs.findIndex(x => canon(x.name) === c); if (j >= 0) return j; const n = quiet ? {} : close(c, cabs.map(x => x.ref)); if (n.sure) { tell(`Stacks: ${q(t)} was read as ${q(n.sure)}.`); return cabs.findIndex(x => x.ref === n.sure); } return -1; };
    let cols = [];
    if (W.has('stacks')) {
      const v = W.get('stacks'), raw = Array.isArray(v) ? v.slice(0, 200).map(c => Array.isArray(c) ? c.slice(0, 200) : typeof c === 'string' ? parts(c, ',') : [c]) : typeof v === 'string' ? (/[\u0001-\u0003]/.test(v) ? v : marks(v)).split(SEP[';']).map(c => c.split(SEP[',']).map(x => x.trim())) : null, lost = [], several = x => { const m = typeof x === 'string' && find1(x, true) < 0 ? /^(\d{1,2})\s*[*×]\s*(.+)$/.exec(flat(x)) : null; return m ? [m[2], Math.max(1, Math.min(Sets.MOST.high + 1, +m[1]))] : [x, 1]; };      // 3*Screws
      if (!raw) tell(`Stacks: ${q(v)} was not understood. Write the names of the cabinets: a comma goes up, a semicolon goes to the right.`);
      else cols = raw.map(c => c.filter(x => x !== '').flatMap(x0 => { const [x, n] = several(x0), i = find1(x); if (i < 0) lost.push(x); return i < 0 ? [] : Array(n).fill(i); })).filter(c => c.length);
      if (lost.length) tell(`Stacks: there is no cabinet called ${list([...new Set(lost.map(q))])}. There ${cabs.length > 1 ? 'are' : 'is'} ${list(cabs.map(c => q(c.ref)))}.`);
      const used = new Set(cols.flat()), left = cabs.map((_, i) => i).filter(i => !used.has(i)); if (cols.length && left.length) { tell(`${list(left.map(i => q(cabs[i].ref)))} ${left.length > 1 ? 'stand' : 'stands'} in no stack, so ${left.length > 1 ? 'they were' : 'it was'} put beside the others.`); for (const i of left) cols.push([i]); }
    }
    if (!cols.length) { cols = cabs.map((_, i) => [i]); if (cabs.length > 1) notes.push('Nothing is said about stacks, so the cabinets stand side by side.'); }
    const M = Sets.MOST; if (cols.length > M.cols || cols.some(c => c.length > M.high) || cols.flat().length > M.cabs) tell(`An arrangement holds up to ${M.cabs} cabinets in ${M.cols} stacks of up to ${M.high}. The others were left out.`);
    let set = Sets.tidy({ name: typeof name === 'string' || typeof name === 'number' ? flat(String(name)) : '', at: Date.now(), cabs: cabs.map(c => ({ name: c.name || c.ref, who: c.who, state: S.bare(c.st) })), cols });
    if (opt.fix !== false) { const f = S.fitAll(set); if (f) { set = f.set; tell(done('go together', f.done)); } }
    if (match) { const l = S.lookAll(set); set = l.set; if (l.done.length) notes.push(done('match', l.done)); }
    return { set, cabs: set.cabs.map(c => ({ st: { ...S.facts(c).st, name: c.name }, who: c.who, name: c.name })), told, notes, space };
  }
  // a design or an arrangement as the part of a link behind the #
  const hash = r => r.set ? 's-' + S.encode(r.set) : 'd-' + ShareCode.encode(design().forLink(r.cabs[0].st, r.cabs[0].who));
  // an ordinary link or code -> the same as read(). null: there is none in it
  function open(t) {
    if (typeof t !== 'string') return null; const s = S.decode(t); if (s) return { set: s, cabs: s.cabs.map(c => ({ st: { ...S.facts(c).st, name: c.name }, who: c.who, name: c.name })), told: [], notes: [], space: null };
    if (!/\bd-[0-9A-Za-z]|#i?\d{6}/.test(t)) return null; const d = ShareCode.find(t); if (!d) return null; const st = design().read(d), told = st.told || []; delete st.told; Rules.fit(design(), defs(), st); return { set: null, cabs: [{ st, who: Design.plainText(d.who || ''), name: st.name }], told, notes: [], space: null };
  }

  // the settings behind a change, as somebody would write them
  function how(f, set) {
    const by = new Map(); for (const c of f.changes) { const P = Object.entries(c.params); if (!P.length || P.some(([, v]) => typeof v === 'object')) return ''; const t = P.map(([k, v]) => `${k}=${v === true ? 'yes' : v === false ? 'no' : v}`).join('&'); if (!by.has(t)) by.set(t, new Set()); for (const [a, b] of c.cells) by.get(t).add(set.cabs[set.cols[a][b]].name); }
    return ` (${[...by].map(([t, l]) => `${t} for ${set.cabs.every(c => l.has(c.name)) ? 'all' : list([...l])}`).join('; ')})`;
  }
  // ---------------------------------------------------------------- what comes out
  // the room in a drawer: [width, depth, height] mm. Height: what a bin may have in all, or from the surface that things lie on to what is over them (lib/bottoms.scad: bt_t, bt_top)
  function inside(get, d) {
    const W = get('grid_width') * 42, D = get('grid_depth') * 42; if (d.type !== 'bins') return [W, D, null]; const h = 7 * d.u + (get('bin_stacking_lip') ? 4.4 : 0); if (d.bottom === 'gridfinity') return [W, D, h];
    const ge = get('grid_extra_thickness'), skirt = get('covered_drawers') ? 1.4 : 0, plate = Math.min(Math.max(4.6, Math.ceil(get('flat_floor_thickness') / 0.2 - 0.01) * 0.2), 4.65 + ge + skirt - 1.2); return [W, D, h + ge + skirt - plate];
  }
  const box = ([w, d, h]) => ({ width: round(w), depth: round(d), ...(h === null || h === undefined ? {} : { height: round(h) }) });
  function facts(c) {
    const st = c.st, get = Rules.valueOf(design(), st), L = Drawers.list(get), o = Rules.outside(get), X = Experimental.used(get, st.join), F = Experimental.FEATURES;
    return { name: c.name || '', ...(get('only_bins') ? { only_bins: true, bins: get('own_drawer_things').map(q => Things.title(q)) } : {}), printer: st.chosen ? printerName(st.bed) : null, prints: Rules.prints(get, st.bed), width: get('grid_width'), depth: get('grid_depth'), use: st.use, weight: nice(st.load), lock: get('drawer_lock') !== 'none', carry_handle: !!get('carry_handle'), covered_drawers: !!get('covered_drawers'), rounded_edges: !!get('safe_edges'), feet: get('feet') ? { printed: 'rubber, printed with the bottom', push_in: 'rubber, pushed in', solid: 'solid' }[get('feet_style')] : 'none',
      colors: Object.fromEntries([['cabinet', 'cabinet'], ['drawers', 'drawer'], ['labels', 'label']].map(([n, g]) => [n, Filaments.get(Paint.groupFilament(st.paint, g, 'body', st.bed)).label])), size_mm: { ...box(o), depth_without_handles: round(o[1] - Rules.pull(get, L)) },
      experimental: X.map(x => x.name), drawers: get('only_bins') ? [] : L.map((d, k) => {
        const lanes = d.lane ? Drawers.lanes(d, get('grid_width')) : null, shape = d.bottom === 'dividers' ? Bottoms.shape(d.layout.length ? d.layout : Bottoms.usual(get('grid_width'), get('grid_depth')), get('grid_width') * 42, get('grid_depth') * 42) : null, grid = d.type === 'bins' && d.bottom === 'gridfinity', kg = Fit.LOADS[st.load].kg;
        return { place: k + 1, label: get('label_holder') ? d.text : '', kind: { bins: 'ordinary', thin: 'thin', slim: 'slim' }[d.type], sliders: d.slides === 'sliders', units: d.type === 'bins' ? d.u : null, columns: grid ? get('grid_width') : null, rows: grid ? get('grid_depth') : null, inside_mm: box(inside(get, d)), bottom: d.bottom === 'dividers' ? 'compartments' : BOTTOM_NAMES[d.bottom], ...(d.things.length ? { bins: d.things.map(q => Things.title(q)) } : {}),
          compartments: shape ? shape.rooms : null, lanes, thickest_mm: d.lane ? Bottoms.LANES[d.lane].d : null, handle: d.type === 'bins' ? HANDLE_NAMES[d.pull] : null, max_kg: d.type !== 'bins' ? null : d.slides === 'simple' ? Math.min(kg, 3) : kg,
          experimental: X.filter(x => x.k !== 'join' && F[x.k].used({ get, join: false, drawers: [d] }) && !F[x.k].used({ get, join: false, drawers: [] })).map(x => x.name) }; }) };
  }
  // -> the answer of tools/cabinet.js --json. input: plain settings, or an ordinary link
  function check(input, opt = {}) {
    const plainly = typeof input !== 'string' || find(input) !== null; let r = plainly ? null : open(input); const link = !!r;
    if (r && (opt.fix || opt.match) && r.set) { const f = opt.fix ? S.fitAll(r.set) : null; if (f) { r.set = f.set; r.told.push(done('go together', f.done)); } if (opt.match) { const l = S.lookAll(r.set); r.set = l.set; if (l.done.length) r.told.push(done('match', l.done)); } r.cabs = r.set.cabs.map(c => ({ st: { ...S.facts(c).st, name: c.name }, who: c.who, name: c.name })); }
    if (!r) r = read(input, opt);
    const problems = [], warnings = [], notes = [...r.notes], fixes = [], C = r.cabs.map(c => ({ ...facts(c), count: 1, link: `${at()}#d-${ShareCode.encode(design().forLink(c.st, c.who))}` })); let size = C[0].size_mm, stacks = null, keys = null;
    if (r.set) {
      const b = S.board(r.set), flatCols = r.set.cols.flat(), again = new Map(); stacks = r.set.cols.map(c => c.map(i => r.set.cabs[i].name)); C.forEach((c, i) => { c.count = flatCols.filter(x => x === i).length; });
      for (const i of b.issues) { const t = Sets.told(i.text, i.cells, r.set); if (i.level === 'warn') { again.set(i.code, (again.get(i.code) || 0) + 1); if (again.get(i.code) > 2) continue; } (i.level === 'bad' ? problems : i.level === 'warn' ? warnings : notes).push(t + (i.code === 'size' ? ' (In stacks, a comma goes up and a semicolon goes to the right.)' : '')); if (i.level !== 'info') for (const f of (i.fixes || []).slice(0, i.level === 'bad' ? 9 : 1)) fixes.push(Sets.told(f.text, i.cells, r.set) + how(f, r.set)); }
      const other = [...again.values()].reduce((n, k) => n + Math.max(0, k - 2), 0); if (other) warnings.push(`The same is so at ${many(other, 'other place')}.`);
      const out = Math.max(...r.cabs.map(c => Rules.pull(Rules.valueOf(design(), c.st)))); size = { ...box([b.size[0], b.size[1] + out, b.size[2]]), depth_without_handles: round(b.size[1]) }; keys = (b.keys.sbs_key || 0) + (b.keys.sbs_tall_key || 0); if (keys && Experimental.is('join')) notes.push(`${many(keys, 'small key')} join${keys === 1 ? 's' : ''} neighbors. They are not test-printed yet.`);
    }
    let tooBig = false; if (r.space) ['width', 'depth', 'height'].forEach((k, i) => { const m = r.space[i]; if (m !== undefined && size[k] > m + 0.05) tooBig = true, problems.push(`The ${k} is ${Math.round(size[k])} mm. That is ${Math.max(1, Math.round(size[k] - m))} mm more than the space of ${round(m)} mm.${k === 'depth' && size.depth_without_handles <= m ? ` Only the handles stand out: without them it is ${Math.round(size.depth_without_handles)} mm.` : ''}`); });
    if (r.space && !tooBig) notes.push('It fits into the space.');
    C.forEach(c => { if (!c.prints) problems.push(`${c.name || 'The cabinet'} is too big for ${c.printer ? `the ${c.printer}` : 'every printer in the list'}.`); });
    const xp = [...new Set(C.flatMap(c => c.experimental))]; if (xp.length) notes.push(`Not test-printed yet: ${list(xp.map(x => x[0].toLowerCase() + x.slice(1)))}.`);
    const h = hash(r); return { ok: !problems.length && !(r.told.length && !link), name: r.set ? r.set.name : C[0].name, link: `${at()}#${h}`, plain_link: `${at()}#${text(write(r))}`, changed: r.told, problems, warnings, notes, fixes: [...new Set(fixes)], size_mm: size, ...(r.space ? { space_mm: box([r.space[0] || 0, r.space[1] || 0, r.space[2] || null]) } : {}), ...(keys === null ? {} : { joining_keys: keys }), cabinets: C, stacks };
  }

  // ---------------------------------------------------------------- back to plain settings
  const colorName = c => { const f = Filaments.get(c); return Object.keys(Filaments.COLORS).filter(x => Filaments.get(x).label === f.label).length > 1 ? c : f.label; };
  function writeOne(c, bare) {
    const st = c.st, get = Rules.valueOf(design(), st), L = Drawers.list(get), P = st.params, o = {}, done = ['grid_width', 'grid_depth', 'num_drawers', 'bin_units', 'drawer_bin_units', 'label_texts', 'drawer_bottom', 'drawer_bottoms', 'divider_layouts', 'drawer_slides', 'drawer_slides_each', 'handle_style', 'handle_style_each'], q0 = st.paint;
    if (c.name && !bare) o.name = c.name; if (c.who) o.by = c.who; if (st.chosen) o.printer = printerName(st.bed).split(' / ').pop(); if (st.use !== 'workshop') o.use = st.use; if (st.load !== 'medium') o.weight = nice(st.load); o.width = get('grid_width'); o.depth = get('grid_depth');
    const base = 'handle_style' in P ? P.handle_style : undefined, auto = design().look(st, true)('handle_style'); const usual = base ?? auto; if (base !== undefined || st.use === 'carry') o.handle = HANDLE_NAMES[usual];
    o.drawers = L.map((d, k) => { const x = { height: d.type === 'thin' ? 'thin' : d.type === 'slim' ? 'slim' : d.u }, f = q0.piece[Paint.front(k)] || {}; if (d.text) x.label = d.text; if (d.bottom !== (d.type === 'bins' ? 'gridfinity' : laneOf(d.text, d.type === 'thin') || 'pencils')) x.bottom = d.bottom === 'dividers' ? d.layout.length ? layoutText(d.layout) : 'compartments' : BOTTOM_NAMES[d.bottom];
      if (d.type !== 'slim' && d.slides !== (d.type === 'thin' ? 'simple' : 'sliders')) x.sliders = d.slides === 'sliders'; if (d.type === 'bins' && d.pull !== usual) x.handle = HANDLE_NAMES[d.pull]; if (f.body) x.color = colorName(f.body); if (f.text) x.text_color = colorName(f.text); if (d.things.length) x.bins = BinWords.say(d.things, Things.drawer(get, k, d), get('bin_label_style')); return Object.keys(x).length === 1 ? x.height : x; });
    for (const [k, n] of [['drawer_lock', 'lock'], ['carry_handle', 'carry_handle'], ['covered_drawers', 'covered'], ['safe_edges', 'rounded'], ['label_holder', 'labels']]) if (k in P) { o[n] = k === 'drawer_lock' ? P[k] !== 'none' : P[k]; done.push(k); }
    if (st.use === 'carry') { if (!('lock' in o) && get('drawer_lock') === 'none') o.lock = false; if (!('carry_handle' in o) && !get('carry_handle')) o.carry_handle = false; }
    if (st.join) o.joining_keys = true; done.push('drawer_things');
    if (get('only_bins')) {      // (the cabinet that is not made is only said if it is another one than the first)
      const usual = design().look({ ...st, params: { only_bins: true } }); for (const [k, n] of [['grid_width', 'width'], ['grid_depth', 'depth']]) if (get(k) === usual(k)) delete o[n]; if (same(o.drawers, [6, 6, 6])) delete o.drawers;
      o.own_drawer = `${get('own_drawer_width')}x${get('own_drawer_depth')}`; if (get('own_drawer_things').length) o.bins = BinWords.say(get('own_drawer_things'), Things.drawer(get, 0), get('bin_label_style')); done.push('only_bins', 'own_drawer_width', 'own_drawer_depth', 'own_drawer_things'); }
    for (const [k, v] of Object.entries(P)) if (!done.includes(k) && def(k) && Labels.of(def(k)).group !== 'view') o[k] = k === 'simple_drawer_build' ? get(k) : v;
    const col = {}, G = { drawer: 'drawers', slider: 'sliders', label: 'labels', lock_bar: 'lock bar', lock_portal: 'lock frame', ch_dowel: 'handle pins', carry_handle: 'carry handle', joining: 'joining keys', all: '' }, g1 = k => G[k] ?? k;
    for (const [w, t] of [['body', ''], ['text', 'text'], ['use', 'symbols']]) for (const [k, v] of Object.entries(q0[w] || {})) col[`${g1(k)} ${t}`.trim()] = colorName(v);
    for (const [k, p] of Object.entries(q0.piece || {})) for (const [w, v] of Object.entries(p)) if (!(/^drawer_face_\d+$/.test(k) && w !== 'use')) col[`${k === 'drawer_face' ? 'fronts' : Paint.piece(k).name}${{ body: '', text: ' text', use: ' symbols' }[w]}`] = colorName(v);
    if (Object.keys(col).length) o.colors = col; return o;
  }
  // r: from read() or open()
  function write(r) {
    if (!r.set) return writeOne(r.cabs[0]); const o = r.set.name ? { name: r.set.name } : {}, names = [], used = new Map();
    const C = r.cabs.map((c, i) => { let n = c.name || `Cabinet ${i + 1}`; while (names.some(x => canon(x) === canon(n))) { const k = (used.get(c.name) || 1) + 1; used.set(c.name, k); n = `${c.name} ${k}`; } names.push(n); const x = writeOne(c, true); return n === c.name ? x : { name: c.name, ...x }; });
    for (const k of ['by', 'printer', 'use', 'weight', 'width', 'depth', 'handle', 'colors']) if (C.length > 1 && C.every(c => k in c && same(c[k], C[0][k]))) { o[k] = C[0][k]; for (const c of C) delete c[k]; }
    // like: the one before that spares the most. It gives all its settings, so it must have none that this one does not have
    const long = x => text(x).length, brief = C.map((c, i) => {
      let best = c; for (let j = 0; j < i; j++) {
        const b = C[j], x = { ...(c.name ? { name: c.name } : {}), like: names[j] }; if (Object.keys(b).some(k => k !== 'name' && !(k in c)) || (b.colors && Object.keys(b.colors).some(k => !(k in c.colors)))) continue;
        for (const [k, v] of Object.entries(c)) if (k === 'colors' && b.colors) { const l = Object.entries(v).filter(([g, f]) => b.colors[g] !== f); if (l.length) x.colors = Object.fromEntries(l); } else if (k !== 'name' && !same(v, b[k])) x[k] = v;
        if (long(x) + 8 < long(best)) best = x;
      } return best;
    });
    o.cabinets = Object.fromEntries(brief.map((c, i) => [names[i], c])); o.stacks = r.set.cols.map(c => c.map(i => names[i])); return o;
  }
  // plain settings as the part of a link behind the #. (With one separator that is not encoded, the encoded ones are part of the names: that is what single ; and : at the end are for)
  function text(o) {
    const esc = t => encodeURIComponent(String(t)).replace(/%20/g, '+').replace(/[!'()*~]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()), val = v => v === true ? 'yes' : v === false ? 'no' : Array.isArray(v) && v.some(Array.isArray) ? esc(JSON.stringify(v)) : Array.isArray(v) ? v.map(esc).join(',') : esc(v);
    const bin = b => typeof b === 'string' ? esc(b).replace(/%3D/g, '=').replace(/%2A/g, '*') : esc(JSON.stringify(b));       // (= and * can stay)
    const dr = d => { if (!obj(d)) return esc(d); const x = [esc(d.height ?? 6), esc(d.label || '')]; if (d.bottom !== undefined) x.push(esc(typeof d.bottom === 'string' ? d.bottom : layoutText(layout(d.bottom) || [1, 1, '']))); if (d.sliders !== undefined) x.push(d.sliders ? 'sliders' : 'no+sliders'); if (d.handle) x.push(`handle=${esc(d.handle)}`); if (d.color) x.push(`color=${esc(d.color)}`); if (d.text_color) x.push(`text+color=${esc(d.text_color)}`); if (d.bins) x.push(...d.bins.map(b => (typeof b === 'string' && get0(BOTTOMS, canon(b)) ? 'bins=' : '') + bin(b))); while (x[x.length - 1] === '') x.pop(); return x.join(':'); };
    const pair = ([k, v]) => { if (k === 'drawers') { if (!Array.isArray(v)) return `drawers=${val(v)}`; const l = v.map(dr); return `drawers=${l.join(',')}${l.length === 1 && !l[0].includes(':') ? ':' : ''}`; } if (k === 'colors' && obj(v)) return `colors=${Object.entries(v).map(([a, b]) => `${esc(a)}:${esc(b)}`).join(',')}`; if (k === 'bins') { const l = v.map(bin); return `bins=${v.every(b => typeof b === 'string') && (l.length > 1 || !/%(2C|3A|3B)/.test(l[0])) ? l.join(',') : esc(JSON.stringify(v))}`; } return `${k}=${val(v)}`; };
    const { cabinets, stacks, ...rest } = o, out = Object.entries(rest).map(pair); if (cabinets) for (const [n, c] of Object.entries(cabinets)) out.push(`cabinet=${esc(n)}`, ...Object.entries(c).map(pair)); if (stacks) out.push(`stacks=${stacks.map(c => c.map(esc).join(',')).join(';')}${stacks.length === 1 && stacks[0].length === 1 ? ';' : ''}`); return out.join('&');
  }

  // ---------------------------------------------------------------- what is possible on a printer, without a design. v: plain settings (printer, weight, lock, ...)
  function possible(input) {
    const S0 = split(typeof input === 'string' ? find(input, true) || '' : input), c = cabinet([S0.shared], ''), bed = Fit.BEDS[c.st.bed], out = [];
    const get = (w, d, more) => { const st = { ...c.st, params: { ...c.asked.params, grid_width: w, grid_depth: d, num_drawers: 1, bin_units: 6, drawer_bin_units: [], drawer_bottoms: [], divider_layouts: [], drawer_slides_each: [], handle_style_each: [], ...more } }; return Rules.valueOf(design(), st); };
    for (let w = 1; w <= 8; w++) for (let d = 2; d <= 8; d++) {
      const Q = c.asked.params, bar = Q.drawer_lock && Q.drawer_lock !== 'none'; if ((bar || Q.carry_handle) && w < 4) continue;       // (they need that much)
      const g = get(w, d), z = Fit.sizes(g, w, d, 1, 4); if (!Fit.fits(bed, z.panel) || Fit.limits(bed, g).width < w || Fit.limits(bed, g).depth < d) continue; const panels = 2 * (g('panel_thickness') || g('wall_thickness')), foot = g('feet') ? g('foot_protrude') : 0;
      let h = 0; for (let x = 60; x <= 420; x = round(x + 0.1)) if (Fit.fits(bed, [z.back[0], x]) && Fit.fits(bed, [x - 0.6, z.side[1]])) h = x; if (!h) continue; const o = Rules.outside(g), cov = get(w, d, { covered_drawers: true }), cl = Fit.limits(bed, cov), covered = cl.width >= w && cl.depth >= d, low = Fit.limits(bed, get(w, d, { bin_units: 4 })).drawers;
      out.push({ width: w, depth: d, size_mm: { ...box([o[0], o[1]]), depth_without_handles: round(o[1] - Rules.pull(g)) }, drawer_inside_mm: box([w * 42, d * 42]), most_height_mm: round(h + foot), most_drawers_of_4: low, ordinary_adds_mm: { open: round(Drawers.binPitch(g, 0), 2), covered: round(Drawers.binPitch(cov, 0), 2) }, fixed_mm: { open: round(panels + foot, 2), covered: round(panels + foot + cov('cover_gap'), 2) }, covered_drawers: covered, thin_drawers: covered && w >= Drawers.NEEDS.width && w <= Drawers.NEEDS.most && d >= Drawers.NEEDS.depth && Fit.limits(bed, get(w, d, { num_drawers: 2, drawer_bin_units: [4, Drawers.ONE] })).depth >= d });
    }
    const gap = get(4, 4, { covered_drawers: true })('cover_gap');
    return { printer: c.st.chosen ? printerName(c.st.bed) : null, bed_mm: { width: bed.w, depth: bed.d }, weight: nice(c.st.load), max_kg: Fit.LOADS[c.st.load].kg, changed: c.asked.told, notes: c.notes.filter(t => !/number of drawers/.test(t)), sizes: out, drawers: {
      ordinary: { heights: `${Rules.lowest(get(4, 4))} to 20`, adds_mm: '7 x height + ordinary_adds_mm of the size', inside_height_mm: `7 x height${get(4, 4)('bin_stacking_lip') ? ' + 4.4' : ''}`, max_kg_without_sliders: 3 },
      slim: { adds_mm: { open: round(23.2 + get(4, 4)('drawer_face_clearance'), 1), covered: round(23.2 + gap, 1) }, highest_or_lowest_adds_mm: 3, sliders: true, takes: Object.fromEntries(Drawers.SLIMS.map(k => [BOTTOM_NAMES[k], { thickest_mm: Bottoms.LANES[k].d }])) },
      thin: { needs: `covered drawers, width ${Drawers.NEEDS.width} to ${Drawers.NEEDS.most}, depth ${Drawers.NEEDS.depth} or more, and an ordinary drawer unless there are many`, takes: Object.fromEntries(Object.keys(Drawers.THIN).map(k => [BOTTOM_NAMES[k], { thickest_mm: Bottoms.LANES[k].d, adds_mm: round(Drawers.THIN[k].h + gap, 1) }])) } },
      how: 'outside height = fixed_mm + what every drawer adds. The lowest and the highest drawer and neighbors of different kinds can add up to 3 mm more, so check the design in the end.' };
  }
  // for the page: a text with plain settings as an ordinary link. null: there are none in it. -> { hash: '#d-...' | '#s-...' | '', told, why }
  function compact(t, isAddress) { let b; try { b = find(t, isAddress); if (b === null) return null; const r = read(b, { address: isAddress }); return { hash: '#' + hash(r), told: [...r.told, ...(r.space ? check(b).problems.filter(p => /than the space/.test(p)) : [])] }; } catch (e) { if (!e.plain) console.error(e); return { hash: '', told: [], why: e.plain ? e.message : 'The settings in this link do not work together.' }; } }
  return { find, read, open, check, write, text, hash, compact, possible, sets: S };
}
Object.assign(Plain, { KEYS, WHOLE, DRAWER, BOTTOM_NAMES, HANDLE_NAMES, LONGEST, canon, filament, layout, printerName });
if (node) { module.exports = Plain; return; }
root.Plain = Plain({ design: () => root.gfd.design, defs: () => root.gfd.params, looks: () => root.Looks, address: () => root.Host.address });
})(typeof self !== 'undefined' ? self : this);

},
"fit.js": function (module, exports, require) {
// What each use, printer and drawer weight means for the settings: automatic values, and the largest sizes that fit.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Drawers = node ? require('./drawers.js') : root.Drawers, Bottoms = node ? require('./bottoms.js') : root.Bottoms;
// Beds from Bambu Studio's printer profiles (printable_area, extruder_printable_area, bed_exclude_area), mm.
// reach / both: the x range one nozzle (the left) / both nozzles can print. corner: front-left area the printer can't use.
// mixes: prints TPU and PLA in one part without changing the filament in a nozzle (two nozzles, or a hotend for each place), so the feet can be printed
// into the bottom panel: see feetIn(). auto: settings it starts with (feet_style here: of several printers, this one makes that part).
const BEDS = {
  h3c: { name: 'Bambu Lab H3C', w: 330, d: 320, mixes: true, auto: { feet_style: 'printed', joint_marks: 'color' } },
  h2d: { name: 'Bambu Lab H2D', w: 350, d: 320, reach: [0, 325], both: [25, 325], mixes: true, auto: { joint_marks: 'color' } },
  h2dp: { name: 'Bambu Lab H2D Pro', w: 350, d: 320, reach: [0, 325], both: [25, 325], mixes: true, auto: { joint_marks: 'color' } },
  h2c: { name: 'Bambu Lab H2C', w: 330, d: 320, reach: [0, 325], both: [25, 325], mixes: true, auto: { joint_marks: 'color' } },
  h2s: { name: 'Bambu Lab H2S', w: 340, d: 320 },
  a2l: { name: 'Bambu Lab A2L', w: 330, d: 320 },
  a1: { name: 'Bambu Lab A1', w: 256, d: 256 },
  p2s: { name: 'Bambu Lab P2S', w: 256, d: 256 },
  p3c: { name: 'Bambu Lab P3C', w: 256, d: 256, mixes: true },
  x2d: { name: 'Bambu Lab X2D', w: 256, d: 256, reach: [0, 256], both: [20.5, 256], mixes: true },
  p1s: { name: 'Bambu Lab P1S', w: 256, d: 256, corner: [18, 28] },
  p1p: { name: 'Bambu Lab P1P', w: 256, d: 256, corner: [18, 28], profile: null },
  x1: { name: 'Bambu Lab X1 / X1 Carbon', w: 256, d: 256, corner: [18, 28], profile: 'x1c' },
  x1e: { name: 'Bambu Lab X1E', w: 256, d: 256, corner: [18, 28] },
  a1mini: { name: 'Bambu Lab A1 mini', w: 180, d: 180 },
};
const USES = {
  workshop: { name: 'Workshop', note: 'Stands on a bench or shelf.', params: {} },
  carry: { name: 'Carry case', note: 'Adds a carry handle, a drawer lock, covered drawers and rounded edges.',
    params: { carry_handle: true, carry_handle_raised: true, handle_style: 'flip_pull', covered_drawers: true, safe_edges: true, drawer_lock: 'blade' } },
};
const LOADS = {
  light: { name: 'Up to 1 kg (2 lb): pencils and craft supplies', kg: 1 },
  medium: { name: '1 to 3 kg (2 to 7 lb): electronics and small tools', kg: 3 },
  heavy: { name: '3 to 6 kg (7 to 13 lb): screws and bolts', kg: 6 },
  very_heavy: { name: '6 to 14 kg (13 to 31 lb): magnets and solid metal', kg: 14 },
};
const lookup = (x, t) => { for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[t.length - 1][1]; };
// Drawer floor: the smallest rib depth that holds kg for months (the same sum as makerworld/header.scad). null: solid floor.
// least: what other parts need (auto() below).
function floorFor(kg, w, d, least = 3) {
  const a = Math.min(w, d) * 42, r = Math.max(w, d) / Math.min(w, d), q = kg * 9.81 / (w * d * 42 * 42);
  const s = lookup(r, [[1, 0.00406], [1.2, 0.00564], [1.5, 0.00772], [2, 0.01013], [3, 0.01223], [4, 0.0128]]);
  const m = lookup(r, [[1, 0.048], [1.2, 0.0627], [1.5, 0.0812], [2, 0.1017], [3, 0.1189], [4, 0.1235]]);
  for (const e of [3, 4, 5, 7, 9, 12]) if (e >= least && 0.1523 * q * a ** 4 * s / (4.65 + e) ** 3 <= 1 && q * a * a * m / (4.65 + e) ** 2 / 0.1009 <= 0.5) return e;
  return null;
}
// The drawer floor chosen from the weight, as stiff as the open floor of floorFor() but lower (all compared with one finite element model of the ribs):
// a closed 0.6 mm skin under the ribs is worth 2 mm of depth. Covered drawers always have a skin and 1.4 mm more under it.
//   open:    3 -> 3;  4 -> 3 closed;  5 -> 3 closed (over 3 kg: 4 closed, for full-height hooks);  7 -> 5;  9 -> 7;  12 -> 9 closed
//   covered: up to 5 -> 3;  7 -> 4;  9 -> 5;  12 -> 7.   With the lock: never below 5.   Solid floors stay as they were.
// low: the walls' bottom edges reach 1.1 mm below the floor, not 2.5 (open drawers without the lock).
function floorPick(kg, w, d, covered, lock) {
  const old = floorFor(kg, w, d), least = lock ? 5 : 3, low = !covered && !lock;
  if (old === null) return { grid_extra_thickness: 12, open_pockets: false, closed_floor: false, low_drawers: low };
  const e = Math.max(least, covered ? { 7: 4, 9: 5, 12: 7 }[old] || 3 : { 3: 3, 4: 3, 5: kg > 3 ? 4 : 3, 7: 5, 9: 7, 12: 9 }[old]);
  return { grid_extra_thickness: e, open_pockets: true, closed_floor: !covered && old > e, low_drawers: low };
}
// The fold-out pull (and the carry case's label lip) needs drawers for bins of 5 units or taller.
// k: only this drawer; without it all ordinary ones (thin and slim drawers do not take it)
function flipFits(get, k) { const u = Drawers.list(get).filter((d, i) => k === undefined ? d.type === 'bins' : i === k).map(d => d.u); return get('grid_width') >= 3 && Math.min(...u, ...(k === undefined ? [get('bin_units')] : [])) >= 5; }
// The settings chosen for the user; state: {use, bed, load}; get(name): a parameter's value before these.
function auto(state, get) {
  const use = { ...USES[state.use].params }, L = Drawers.list(get);
  // what small cabinets have no room for (as in makerworld/make_mw.py)
  if (get('grid_width') < 4) delete use.drawer_lock;
  if (get('grid_width') < 4 || get('grid_depth') < 4) { delete use.carry_handle; delete use.carry_handle_raised; }
  if (!flipFits(get)) delete use.handle_style;
  // the lock's tooth on the drawer side needs a floor of 5
  const lock = (state.params || {}).drawer_lock ?? use.drawer_lock ?? get('drawer_lock');
  if (Drawers.thin(L)) use.covered_drawers = true;                // the drawer above is a thin drawer's lid
  const covered = (state.params || {}).covered_drawers ?? use.covered_drawers ?? get('covered_drawers');
  const floor = floorPick(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), covered, lock !== undefined && lock !== 'none');
  // no drawer for bins: a flat plate carries the things
  const own = L.filter(d => d.type === 'bins');
  if (own.length && own.every(d => d.bottom !== 'gridfinity')) Object.assign(floor, Bottoms.floorFor(LOADS[state.load].kg, get('grid_width'), get('grid_depth'), covered, lock !== undefined && lock !== 'none'));
  const bed = { ...BEDS[state.bed].auto };
  const P = state.params || {}, all = n => P[n] ?? use[n] ?? floor[n] ?? get(n);
  // too big for names in a second color: they are engraved, but the levers on the sliders, which are small, keep theirs
  if (bed.joint_marks && !colorFits(BEDS[state.bed], all)) { delete bed.joint_marks; if (P.joint_marks === undefined && all('assembly_marks') !== false) bed.lever_marks = 'color'; }
  // the lock symbols go with the levers, and those with the names until the user decides (Start tab)
  const lever = P.lever_marks ?? bed.lever_marks ?? 'follow';
  if (lever === 'color' || (lever === 'follow' && (P.joint_marks ?? bed.joint_marks ?? get('joint_marks')) === 'color')) if (colorFits(BEDS[state.bed], all, 'use')) bed.lock_marks = 'inlay';
  // rubber feet printed into the bottom where the printer can do that, else feet of the cabinet's own plastic
  bed.feet_style = feetIn(BEDS[state.bed], all) ? 'printed' : 'solid';
  return { ...bed, ...use, ...floor };
}
// can this printer print TPU into a part of this size? With two nozzles both have to reach all of it
const mixFits = (bed, a, b) => { const w = (bed.both ? bed.both[1] - bed.both[0] : bed.w) - 0.4, d = bed.d - 0.4; return !!bed.mixes && (a <= w && b <= d || b <= w && a <= d); };
// is there room for the keys that join cabinets side by side? (2 deep, the feet stand where the only ones would be)
const joins = get => !(get('grid_width') >= 4 && get('grid_depth') < 3 && (get('stack_any') || get('drawer_lock') === 'blade'));
const feetIn = (bed, get) => mixFits(bed, ...sizes(get, get('grid_width'), get('grid_depth'), get('num_drawers'), get('bin_units')).panel);
// Print sizes of the big parts, clips included, from the parameters (as gridfinidrawer.scad works them out).
// tests/size_test.py compares them with the real parts: run it after any change to the panels, walls or joints.
// What the carry handle's two sizes can be in this cabinet: [least, most] (lib/stacking.scad: ch_W_most, dw_room, ch_T_least, ch_T_max)
function handleRoom(get) {
  const rail = get('rail_thickness') || get('wall_thickness') - 0.2, panel = get('panel_thickness') || get('wall_thickness'), floor = get('carry_handle_floor'), dowel = get('carry_handle_pin') === 'printed dowel', L = Drawers.list(get);
  const low = get('covered_drawers') ? get('cover_gap') : get('drawer_face_clearance') / 2, z0 = -2.5 - low - (L[0].type === 'slim' ? 3 : 0);
  const most = Math.min(22, 2 * panel - floor - 1.3 - 2.5 - z0), out = dowel ? 9.9 : /screw/.test(get('carry_handle_pin')) ? 12 : 8;
  return { carry_handle_thickness: [dowel ? Math.min(most, 2 * (0.5 + panel - floor)) : 5, most], carry_handle_width: [dowel ? 102.4 : 80, get('grid_unit') * get('grid_width') + 2 * rail + 2 * get('slide_gap') - 5.6 - 2 * (1.9 + out)] };
}
function sizes(get, w, d, n, u) {
  const wt = get('wall_thickness'), rail = get('rail_thickness') || wt - 0.2, panel = get('panel_thickness') || wt, back = get('drawer_back_thickness') || wt, out = get('panel_overhang') || 0;
  const face = get('face_thickness') || wt + get('face_skin'), gu = get('grid_unit'), h = Drawers.inside(k => k === 'num_drawers' ? n : k === 'bin_units' ? u : get(k)) + 2 * panel;
  const W = gu * w + 4 * rail + 2.5 + 2 * get('slide_gap') + 2 * out, D = gu * d + face + back + panel + 0.25 + out;
  const L = Drawers.list(get).filter(x => x.type === 'thin'), one = L.length ? { one: [W - 2 * out, gu * d + face - 8.9 + back - 7.5 + Math.max(...L.map(x => Drawers.LONG[x.slides]))] } : {};      // (a thin drawer prints in one piece)
  return { ...one, panel: [W, D], back: [W, h], side: [h - 0.6, gu * d + back + panel + 0.15] };
}
// Names in a second color: every big part has to leave room for the prime tower, where all the nozzles reach.
// what 'use', the lock symbols: only the top does, and only if the lock symbols are on it (a slider always leaves room).
function colorFits(bed, get, what) {
  if (what === 'use' && (get('drawer_lock') === 'none' || get('lock_marks_place') === 'front')) return true;
  const w = (bed.both ? bed.both[1] - bed.both[0] : bed.w) - 0.4, d = bed.d - 0.4, T = 66;
  const s = sizes(get, get('grid_width'), get('grid_depth'), get('num_drawers'), get('bin_units'));
  const ok = (x, y) => x <= w && y <= d && (x + T <= w || y + T <= d);
  return (what === 'use' ? [s.panel] : [s.panel, s.back, s.side]).every(([a, b]) => ok(a, b) || ok(b, a));
}
function fits(bed, [a, b]) {
  const w = (bed.reach ? bed.reach[1] - bed.reach[0] : bed.w) - 0.4, d = bed.d - 0.4;
  const ok = (x, y) => x <= w && y <= d && (!bed.corner || x <= w - bed.corner[0] || y <= d - bed.corner[1]);
  return ok(a, b) || ok(b, a);
}
// The largest width, depth, drawer count and bin height that still print, each with the other settings as they are.
function limits(bed, get) {
  const w = get('grid_width'), d = get('grid_depth'), n = get('num_drawers'), u = get('bin_units');
  const flat = s => fits(bed, s.panel) && (!s.one || fits(bed, s.one));
  const max = (hi, lo, f) => { let v = hi; while (v > lo && !f(v)) v--; return v; };
  const width = max(8, 1, x => flat(sizes(get, x, 1, 1, 4))), ww = Math.min(w, width);
  const depth = max(8, 1, x => flat(sizes(get, ww, x, 1, 4))), dd = Math.min(d, depth);
  const tall = (nn, uu) => { const s = sizes(get, ww, dd, nn, uu); return fits(bed, s.side) && fits(bed, s.back); };
  const drawers = max(Drawers.MOST, 1, x => tall(x, u));
  return { width, depth, drawers, units: max(20, 4, x => tall(Math.min(n, drawers), x)) };
}
const api = { BEDS, USES, LOADS, floorFor, floorPick, flipFits, auto, joins, mixFits, feetIn, sizes, handleRoom, fits, colorFits, limits };
if (node) module.exports = api; else root.Fit = api;
})(typeof self !== 'undefined' ? self : this);

},
"drawers.js": function (module, exports, require) {
// What each drawer is: its height, how it slides, its bottom and its handle. Four choices that do not depend on each other, each with a value for the whole
// cabinet and a list for single drawers ('' or nothing there: the cabinet's). The same rules as lib/one_layer_sizes.scad and lib/slim_sizes.scad; tests/units_test.py compares
// the measures with the model's. Nothing here touches the page. Runs in node too.
// A drawer: { v: its height as the setting has it, type: 'bins' | 'thin' | 'slim', u: units (bins only), slides: 'sliders' | 'simple', made: how a simple one is made (BUILDS) or '', bottom, lane: what lies in its lanes or '', layout, things: the bins in it (things.js), pull, wish: the pull in the settings, text }
//   thin  as high as one layer of pencils: one piece, with a lid that is the drawer above. drawer_bin_units has 'one layer'
//   slim  24.2 mm, four pieces, always with sliders: 'slim'
(function (root) {
'use strict';
const Bottoms = typeof module !== 'undefined' && module.exports ? require('./bottoms.js') : root.Bottoms, NO_THINGS = [];
const ONE = 'one layer', SLIM = 'slim', WORDS = [ONE, SLIM];                                   // (go into links: only ever add at the end)
// thin drawers: height, room for one, name on the part, lanes lost at the sides without and with sliders (mm of the drawer's width)
const THIN = {
  pencils: { h: 10, pitch: 7.7, part: 'PENCIL DRAWER', name: 'pencils' }, thin_markers: { h: 13, pitch: 10.7, part: 'THIN MARKER DRAWER', name: 'thin markers' },
  markers: { h: 20.8, pitch: 18.6, part: 'MARKER DRAWER', name: 'markers' }, pens: { h: 14.4, pitch: 12.8, part: 'PEN DRAWER', name: 'pens' } };
const SLIMS = ['pencils', 'thin_markers', 'markers'];
const EDGE = { simple: -3, sliders: 12.3 }, SLIM_ROWS = { pencils: [7.7, 8.5, 48], thin_markers: [10.6, 8.5, 72], markers: [18.5, 6, 0] };      // lanes: from a drawer's edge to the first; slim: room for one, edge, a divider about every
const MOST = 28;                                                          // drawers in a cabinet: as many thin ones as the highest cabinet that a printer here can print (sharecode.js: a list in a link has room for 29)
const NEEDS = { depth: 3, width: 2, most: 6, height: 45 };                 // thin drawers: least depth, width from and to, and the cabinet higher than this
const LONG = { simple: 43.3, sliders: 38.4 };                              // a thin drawer with its pull is this much longer than its units
// How an ordinary drawer without sliders is made (simple_drawer_build). What the bed must take, mm more than its units: width, depth. The front lies on its own for body_front
const BUILDS = { body_front: [[21.3, 14.5], [33, 0]], one_piece: [[33.1, 36.4]], parts: [] };
// the way that is used: the one asked for if the bed takes it (fits: [w, d] => yes or no), else the next one; five parts always do. '': the model does not have this choice
function build(get, fits, want = get('simple_drawer_build')) {
  if (want === undefined) return '';
  if (want === 'one_piece' && get('covered_drawers') && !mixed(n => n === 'simple_drawer_build' ? want : get(n))) want = 'body_front';       // (none of them can be)
  const w = get('grid_width') * 42, d = get('grid_depth') * 42, ok = b => BUILDS[b].every(([x, y], i) => fits(i ? [w + x, 60] : [w + x, d + y]));
  return [want, 'body_front'].find(b => BUILDS[b] && ok(b)) || 'parts';
}
const STOP_ROOM = 2.2, STOP_PITCH = { pencils: 7.68 };                      // the stop of a thin drawer without sliders takes this much beside its lanes, on each side (lib/one_layer_stop.scad: wr_zone), and its pencil lanes may be a little narrower (wr_pitch)
const isLane = b => b in THIN, getter = g => typeof g === 'function' ? g : k => g[k];
const at = (l, k) => (Array.isArray(l) ? l[k] : '') || '';

// WHAT MAY BE IN ONE PIECE: the one place with the rule (the same as op_one and op_over in lib/one_piece.scad). '' or the reason why drawer k may not:
//   'lowest'  its groove would cut the joint at the walls' lower edge
//   'over'    covered drawers: right over a slim drawer or a thin one with sliders, whose sides have no room for the levers
// Asked about the drawers in the settings (get), whatever drawer k is now
const typeAt = (get, k) => { const v = (get('drawer_bin_units') || [])[k]; return v === ONE ? 'thin' : v === SLIM ? 'slim' : 'bins'; }, slidesAt = (get, k) => at(get('drawer_slides_each'), k) || get('drawer_slides') || 'sliders';
const notWhole = (get, k) => { if (!k) return 'lowest'; if (!get('covered_drawers')) return ''; const t = typeAt(get, k - 1); return t === 'slim' || t === 'thin' && slidesAt(get, k - 1) !== 'simple' ? 'over' : ''; };
// a covered cabinet that has drawers in one piece: a few of its other parts are different too (op_mix)
const mixed = get => !!get('covered_drawers') && get('simple_drawer_build') === 'one_piece' && Array.from({ length: get('num_drawers') }, (_, k) => k).some(k => typeAt(get, k) === 'bins' && slidesAt(get, k) === 'simple' && !notWhole(get, k));
// what an ordinary drawer without sliders is made of (lib/one_piece.scad: op): 'parts' | 'body_front' | 'one_piece'
const madeAs = (get, k) => { const b = get('simple_drawer_build') || 'parts'; return b === 'one_piece' && notWhole(get, k) ? 'body_front' : b; };
// the handle to keep in the settings: a drawer in one piece shows the standard one, but the one chosen for it comes back when it gets a front again
const kept = d => d.made === 'one_piece' && d.pull === 'original' && d.wish ? d.wish : d.pull;

function list(g) {
  const get = getter(g), U = get('drawer_bin_units') || [], T = get('label_texts') || [], n = get('num_drawers');
  const L = Array.from({ length: n }, (_, k) => {
    const v = typeof U[k] === 'number' || WORDS.includes(U[k]) ? U[k] : get('bin_units'), type = v === ONE ? 'thin' : v === SLIM ? 'slim' : 'bins';
    let bottom = at(get('drawer_bottoms'), k) || get('drawer_bottom') || 'gridfinity';
    if (type === 'thin' && !isLane(bottom) || type === 'slim' && !SLIMS.includes(bottom)) bottom = type === 'slim' && bottom === 'pens' ? 'markers' : 'pencils';
    const lay = (get('divider_layouts') || [])[k], slides = type === 'slim' ? 'sliders' : at(get('drawer_slides_each'), k) || get('drawer_slides') || 'sliders', made = type === 'bins' && slides === 'simple' ? madeAs(get, k) : '', wish = at(get('handle_style_each'), k) || get('handle_style'), thin = type === 'thin';
    return { v, type, u: type === 'bins' ? v : 0, slides, made, bottom, lane: isLane(bottom) ? bottom : '',
      layout: Array.isArray(lay) && lay.length ? lay : [], things: type === 'bins' && (bottom === 'gridfinity' || bottom === 'things') && (get('drawer_things') || NO_THINGS)[k] || NO_THINGS, pull: made === 'one_piece' ? 'original' : wish, wish,
      // of thin drawers: where the pull stands (0 left, 1 middle, 2 right by turns; the push button is at one place on all of them), and the stop
      col: thin && get('one_layer_pull') !== 'push_button' ? k % 3 : 0, stop: thin && slides === 'simple' && !!get('one_layer_stop'), text: T[k] === undefined ? '' : String(T[k]) };
  });
  L.forEach((d, k) => { d.rise = rise(get, L, k); });       // (mm: it stands under a drawer of another kind)
  return L;
}
// the settings for these drawers; g: today's. A choice that all drawers share becomes the cabinet's.
function save(L, g) {
  const get = getter(g), trim = l => { while (l.length && (l[l.length - 1] === '' || (Array.isArray(l[l.length - 1]) && !l[l.length - 1].length))) l.pop(); return l; }, all = f => L.every(d => f(d) === f(L[0]));
  const o = { num_drawers: L.length, label_texts: L.map(d => d.text) };
  if (all(d => d.v) && typeof L[0].v === 'number') Object.assign(o, { bin_units: L[0].v, drawer_bin_units: [] }); else o.drawer_bin_units = L.map(d => d.v);
  const each = (one, many, f, own = () => true) => { const M = L.filter(own), same = M.length && M.every(d => f(d) === f(M[0])); if (same) o[one] = f(M[0]); const base = o[one] ?? get(one); o[many] = same && M.length === L.length ? [] : trim(L.map(d => own(d) && f(d) !== base ? f(d) : '')); };
  each('drawer_slides', 'drawer_slides_each', d => d.slides, d => d.type !== 'slim');
  each('drawer_bottom', 'drawer_bottoms', d => d.bottom);
  each('handle_style', 'handle_style_each', kept, d => d.type === 'bins');
  o.drawer_things = trim(L.map(d => d.type === 'bins' && (d.bottom === 'gridfinity' || d.bottom === 'things') && d.things || NO_THINGS));
  o.divider_layouts = trim(L.map(d => d.bottom === 'dividers' ? d.layout : []));
  return o;
}
// ---- measures
const thin = L => L.some(d => d.type === 'thin'), special = L => L.some(d => d.type !== 'bins');
const binPitch = (g, u) => { const get = getter(g); return 7 * u + (get('bin_stacking_lip') ? 4.4 : 0) + get('grid_extra_thickness') + (get('low_drawers') && !get('covered_drawers') ? 1.1 : 2.5) + (get('covered_drawers') ? get('cover_gap') : get('bin_headroom') + get('drawer_face_clearance') / 2); };
const locked = get => (get('drawer_lock') || 'none') !== 'none';
// a slim front is 3 mm higher: the highest drawer, and with the lock right under an ordinary one or a thin one without sliders
const highFront = (g, L, k) => { const a = L[k + 1]; return !a || locked(getter(g)) && (a.type === 'bins' || a.type === 'thin' && a.slides === 'simple'); };
// a thin drawer with sliders under one of another kind: the roof of its sliders' groove needs room beside that drawer's sides, so a pencil drawer is this much higher there (lib/one_layer_sizes.scad: ol_h)
const rise = (g, L, k) => { const d = L[k], a = L[k + 1]; return d.type === 'thin' && d.slides === 'sliders' && a && a.type !== 'thin' ? Math.max(0, 12.4 - getter(g)('cover_gap') - THIN[d.lane].h) : 0; };
// how much of the cabinet's height drawer k takes
function pitch(g, L, k) {
  const get = getter(g), d = L[k], a = L[k + 1], gap = get('cover_gap');
  if (d.type === 'thin') return Math.max(THIN[d.lane].h + rise(g, L, k) + gap + (a && a.type !== 'thin' ? 0.8 : a && d.slides === 'sliders' && a.slides === 'simple' ? 1.6 : 0), a ? 0 : 11.2);
  if (d.type === 'slim') return 23.2 + (get('covered_drawers') ? gap : get('drawer_face_clearance')) + (highFront(g, L, k) ? 3 : 0);
  return binPitch(get, d.u);
}
const pitches = (g, L = list(g)) => L.map((_, k) => pitch(g, L, k));
// the height of all drawers with the room under the lowest and over the highest: the inside of the cabinet
const inside = (g, L = list(g)) => pitches(g, L).reduce((a, b) => a + b, 0) + (getter(g)('covered_drawers') ? getter(g)('cover_gap') : 0) + (L[0].type === 'slim' ? 3 : 0);
const lanes = (d, w) => {
  if (d.type === 'thin') { const stop = d.stop && d.slides === 'simple'; return Math.floor((w * 42 - 2 * EDGE[d.slides] - (stop ? 2 * STOP_ROOM : 0)) / (stop && STOP_PITCH[d.lane] || THIN[d.lane].pitch) + 0.001); }
  if (d.type !== 'slim') return Bottoms.lanes(d.lane, w);
  const [p, e, by] = SLIM_ROWS[d.lane], W = w * 42 - 6.6 - 2 * e, g = by ? Math.max(1, Math.round(W / by)) : 1; return g * Math.max(1, Math.floor((W - (g - 1) * 2) / g / p + 0.001));
};
const mm = d => d.type === 'thin' ? THIN[d.lane].h + (d.rise || 0) : d.type === 'slim' ? 24.2 : 7 * d.u;
// drawers of one kind above each other that the page shows as one line: [{ at: the lowest, n }]
function groups(L) {
  const out = [];
  L.forEach((d, k) => { const g = out[out.length - 1], a = L[k - 1]; if (g && g.at + g.n === k && d.type === 'thin' && a.type === 'thin' && a.lane === d.lane && a.slides === d.slides) g.n++; else out.push({ at: k, n: 1 }); });
  return out.filter(g => g.n > 1);
}
// ---- one step lower or higher. Under 4 units there is only what a drawer with lanes can be: slim, then thin
const ladder = (d, low) => { const l = isLane(d.bottom) ? [ONE, ...(SLIMS.includes(d.bottom) ? [SLIM] : [])] : []; for (let u = low; u <= 20; u++) l.push(u); return l; };
function step(d, by, low) { const l = ladder(d, low), i = l.indexOf(d.v), to = l[(i < 0 ? l.indexOf(low) : i) + by]; return to === undefined ? null : resize(d, to); }
// a thin drawer starts without sliders, every other one with them
const resize = (d, v) => { const type = v === ONE ? 'thin' : v === SLIM ? 'slim' : 'bins'; return { ...d, v, type, u: type === 'bins' ? v : 0, slides: type === 'slim' ? 'sliders' : type === d.type ? d.slides : type === 'thin' ? 'simple' : 'sliders' }; };
// thin drawers go over the others: an ordinary drawer's floor does not close their lanes as well as another thin one's. Returns the new order: [old places]
const order = L => { const i = L.map((_, k) => k); return [...i.filter(k => L[k].type !== 'thin'), ...i.filter(k => L[k].type === 'thin')]; };
const ORDER_WHY = 'Thin drawers stay on top: the drawer above is their lid.';      // (what the page says when somebody tries another order)
// moving drawers. The new order once the n drawers from place `at` on start at place `to`: [old places]
const moved = (L, at, to, n = 1) => { const i = L.map((_, k) => k), m = i.splice(at, n); i.splice(to, 0, ...m); return i; };
// where they can go: [lowest, highest] place, as far as order() leaves the drawers alone. order() is the only place with a rule about it
function places(L, at, n = 1) {
  const ok = to => { const M = moved(L, at, to, n).map(k => L[k]); return order(M).every((k, i) => k === i); };
  let lo = at, hi = at; while (lo > 0 && ok(lo - 1)) lo--; while (hi < L.length - n && ok(hi + 1)) hi++;
  return [lo, hi];
}
// what heavy things in a drawer without sliders mean: '' | 'hint' (gets stiff) | 'warn' (too heavy). load: a key of Fit.LOADS. Thin drawers hold one layer: never
const strain = (d, load) => d.type !== 'bins' || d.slides !== 'simple' ? '' : { medium: 'hint', heavy: 'warn', very_heavy: 'warn' }[load] || '';

// the model's color tag of a drawer's front (0), of the text on it (1; gridfinidrawer.scad: pc, pt), and of the symbols on a drawer in one piece (2; only the page tells them apart)
const frontTag = (n, body) => (body === 2 ? n < 10 ? 'f2f30' : 'f2f3' : body ? n < 10 ? 'f2f1e' : 'f2f0' : n < 10 ? '4a5fd' : '4a61') + n;
const api = { frontTag, MOST, groups, ONE, SLIM, WORDS, THIN, SLIMS, NEEDS, list, save, thin, special, binPitch, highFront, pitch, pitches, inside, LONG, lanes, mm, ladder, step, resize, order, ORDER_WHY, moved, places, strain, isLane, BUILDS, build, notWhole, mixed };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Drawers = api;
})(typeof self !== 'undefined' ? self : this);

},
"bottoms.js": function (module, exports, require) {
// Drawer bottoms: what there is to choose, what each needs, and the layout of compartments. The same rules as lib/bottoms.scad. Nothing here touches the page. Runs in node too.
// A layout: [x, y, out]. x: how many equal parts across the width, or the walls' places in mm from the left; y: the same from the front.
//   out: a text of 0 and 1, 1 = that piece of wall is taken out. First the walls from front to back (wall by wall from the left, each from the front), then those across
//   (wall by wall from the front, each from the left). Zeros at the end are left off.
(function (root) {
'use strict';
const KINDS = ['gridfinity', 'flat', 'pencils', 'thin_markers', 'markers', 'pens', 'dividers', 'things'];      // things: bins as part of the bottom (things.js). (sharecode.js has them too: only ever add at the end)
const LANES = {                         // thickest thing, room for one, usual length
  pencils: { name: 'Pencils', d: 7.6, pitch: 7.7, long: 178 }, pens: { name: 'Pens', d: 12, pitch: 12.8, long: 150 },
  thin_markers: { name: 'Thin markers', d: 10.5, pitch: 10.7, long: 165 }, markers: { name: 'Markers', d: 18.3, pitch: 18.6, long: 142 } };
const MIN = 20, RIM = 2.15, GU = 42;
const lanes = (kind, w) => Math.floor((w * GU - 2 * RIM) / LANES[kind].pitch + 0.001);
const longEnough = (kind, d) => d * GU >= LANES[kind].long;
// thinnest plate that sags 1.5 mm at most after months under kg (creep: months = now / 0.3), as two skins with infill between
const PLATES = [3.8, 4.6, 5.6, 6.6, 7.6, 8.6, 9.6, 10.6, 12.6];
const look = (x, t) => { for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[t.length - 1][1]; };
function sag(kg, w, d, t) {
  const a = Math.min(w, d) * GU, s = look(Math.max(w, d) / Math.min(w, d), [[1, 0.00406], [1.2, 0.00564], [1.5, 0.00772], [2, 0.01013], [3, 0.01223], [4, 0.0128]]);
  const p = 0.6, q = 1.0, y = (p * p / 2 + q * (t - q / 2)) / (p + q), I = p ** 3 / 12 + p * (y - p / 2) ** 2 + q ** 3 / 12 + q * (t - q / 2 - y) ** 2;
  return s * kg * 9.81 / (w * d * GU * GU) * a ** 4 * 0.91 / (2580 * 0.3 * I);
}
const plate = (kg, w, d) => PLATES.find(t => sag(kg, w, d, t) <= 1.5) || PLATES[PLATES.length - 1];
// the settings for a cabinet whose drawers all have another bottom than Gridfinity; with a Gridfinity drawer among them the floors stay as Fit.floorPick() says
function floorFor(kg, w, d, covered, lock) {
  const t = plate(kg, w, d), skirt = covered ? 1.4 : 0;
  return { flat_floor_thickness: t <= 3.8 ? 0 : t, grid_extra_thickness: Math.max(lock ? 5 : 3, Math.ceil(t - skirt + 1.2 - 4.65 - 1e-6)) };
}

// ---- layouts
const most = len => Math.floor(len / MIN);
const places = (q, len) => typeof q === 'number' ? Array.from({ length: Math.max(1, Math.min(q, most(len))) - 1 }, (_, i, n = Math.max(1, Math.min(q, most(len)))) => Math.round((i + 1) * len / n)) : q;
const usual = (w, d) => [w, Math.max(1, Math.round(d / 2)), ''];
// any layout as one that can be built in a drawer of W x D mm: whole mm, in order, at least MIN apart. null: not a layout
function clean(L, W, D) {
  if (!Array.isArray(L) || L.length < 2) return null;
  const axis = (q, len) => {
    if (typeof q === 'number') return Number.isFinite(q) ? Math.max(1, Math.min(most(len), Math.round(q))) : null;
    if (!Array.isArray(q) || !q.every(v => typeof v === 'number' && Number.isFinite(v))) return null;
    const o = []; for (const v of q.map(Math.round).sort((a, b) => a - b)) if (v >= (o.length ? o[o.length - 1] : 0) + MIN && v <= len - MIN) o.push(v);
    return o.length === q.length ? o : o.length ? o : 1;
  };
  const x = axis(L[0], W), y = axis(L[1], D); if (x === null || y === null) return null;
  const nx = places(x, W).length + 1, ny = places(y, D).length + 1, same = (q, n) => typeof q === 'number' ? q === n : Array.isArray(q) && q.length === n - 1;
  const out = typeof L[2] === 'string' && /^[01]*$/.test(L[2]) && same(L[0], nx) && same(L[1], ny) ? L[2].slice(0, (nx - 1) * ny + (ny - 1) * nx) : '';      // (another number of walls: all of them stay)
  return [x, y, out.replace(/0+$/, '')];
}
// for drawing and tapping: { X, Y (with both ends), walls: [{i, x0, y0, x1, y1, out}], rooms: number of compartments, room: which one a cell is in }
function shape(L, W, D) {
  const X = [0, ...places(L[0], W), W], Y = [0, ...places(L[1], D), D], nx = X.length - 1, ny = Y.length - 1, walls = [], up = Array.from({ length: nx * ny }, (_, i) => i);
  const top = c => up[c] === c ? c : (up[c] = top(up[c])), join = (a, b) => { up[top(a)] = top(b); }, isOut = i => L[2][i] === '1';
  for (let i = 1; i < nx; i++) for (let j = 0; j < ny; j++) { const n = (i - 1) * ny + j; walls.push({ i: n, x0: X[i], y0: Y[j], x1: X[i], y1: Y[j + 1], out: isOut(n) }); if (isOut(n)) join(j * nx + i - 1, j * nx + i); }
  for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const n = (nx - 1) * ny + (j - 1) * nx + i; walls.push({ i: n, x0: X[i], y0: Y[j], x1: X[i + 1], y1: Y[j], out: isOut(n) }); if (isOut(n)) join((j - 1) * nx + i, j * nx + i); }
  const room = up.map((_, c) => top(c));
  return { X, Y, nx, ny, walls, room, rooms: new Set(room).size };
}
const flip = (L, i) => { const s = L[2].padEnd(i + 1, '0'); return [L[0], L[1], (s.slice(0, i) + (s[i] === '1' ? '0' : '1') + s.slice(i + 1)).replace(/0+$/, '')]; };
// wall k (from 0) of axis a (0: across the width) to mm, as far as its neighbors let it; close to an equal part it goes there
function move(L, a, k, mm, W, D) {
  const len = a ? D : W, q = [0, ...places(L[a], len), len], even = Math.round((k + 1) * len / (q.length - 1));
  let v = Math.round(mm); if (Math.abs(v - even) <= 2) v = even;
  q[k + 1] = Math.max(q[k] + MIN, Math.min(q[k + 2] - MIN, v));
  const o = q.slice(1, -1), n = o.length + 1, e = o.every((p, i) => p === Math.round((i + 1) * len / n)), M = [...L]; M[a] = e ? n : o; return M;
}
// another number of parts: equal again, all walls there
const parts = (L, a, n, W, D) => { const M = [L[0], L[1], '']; M[a] = Math.max(1, Math.min(most(a ? D : W), n)); if (typeof M[1 - a] !== 'number') M[1 - a] = [...M[1 - a]]; return M; };

// ---- in a link (sharecode.js): w = its writer, r = its reader. Never change these two; a new way gets a new kind of value.
function putLayouts(w, v) {
  w.num(v.length, 8);
  for (const L of v) {
    if (!L.length) { w.put(0, 2); continue; }
    w.put(1, 2);
    for (const q of [L[0], L[1]]) if (typeof q === 'number') { w.put(0, 2); w.num(q - 1, 8); } else { w.put(1, 2); w.num(q.length, 8); q.forEach((p, i) => w.num(p - (i ? q[i - 1] : 0) - MIN, 128)); }
    const n = L[2].length; w.num(n, 16); for (let i = 0; i < n - 1; i++) w.put(+L[2][i], 2);          // (the last one is always a 1)
  }
}
const getLayouts = r => Array.from({ length: r.count(8, 30) }, () => {
  if (!r.get(2)) return [];
  const q = [0, 1].map(() => { if (!r.get(2)) return r.num(8) + 1; let p = 0; return Array.from({ length: r.count(8, 60) }, () => (p += r.num(128) + MIN)); });
  const n = r.count(16, 500); return [...q, n ? Array.from({ length: n - 1 }, () => r.get(2)).join('') + '1' : ''];
});
const whole = v => Number.isInteger(v) && v < 1e5, axisFits = q => typeof q === 'number' ? whole(q) && q >= 1 : Array.isArray(q) && q.length < 60 && q.every((p, i) => whole(p) && p - (i ? q[i - 1] : 0) >= MIN);
const fitsLayouts = v => Array.isArray(v) && v.length < 30 && v.every(L => Array.isArray(L) && (L.length === 0 || (L.length === 3 && axisFits(L[0]) && axisFits(L[1]) && typeof L[2] === 'string' && L[2].length < 500 && /^([01]*1)?$/.test(L[2]))));

const api = { KINDS, LANES, MIN, GU, lanes, longEnough, sag, plate, floorFor, places, usual, clean, shape, flip, move, parts, most, putLayouts, getLayouts, fitsLayouts };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Bottoms = api;
})(typeof self !== 'undefined' ? self : this);

},
"labels.js": function (module, exports, require) {
// Plain names, help and limits for the settings on the "All settings" page. A setting that is not listed here keeps the
// comment from the .scad and lands in "More settings" (or in "Joint shapes", for the values inside the joints).
(function (root) {
'use strict';
const GROUPS = [
  { k: 'size', name: 'Size' }, { k: 'drawers', name: 'Drawers' }, { k: 'handles', name: 'Drawer handles' }, { k: 'labels', name: 'Drawer labels' },
  { k: 'lock', name: 'Drawer lock' }, { k: 'carry', name: 'Carry handle' }, { k: 'feet', name: 'Feet' }, { k: 'join', name: 'Joining cabinets side by side' },
  { k: 'walls', name: 'Walls and edges' }, { k: 'names', name: 'Part names and lever symbols' }, { k: 'view', name: 'View' },
  { k: 'fit', name: 'Fit', note: 'These values come from test prints. They rarely need changing. If you do: change one value by 0.05, print the parts it names, and try them before you print the rest.' },
  { k: 'more', name: 'More settings' },
  { k: 'inside', name: 'Joint shapes', note: 'Internal shapes of the joints and sliders, under the names they have in the model. Changing them can make parts that do not fit together.' },
];
// name: [group, label, help, more words to search for, {r: [least, most, step], auto: the value to start from when 0 = automatic is switched off (a number, or a function of the other settings),
//        o: option names, link: the tab where it is set, fixed: shown, not editable}]
const wall = v => v('wall_thickness');
const L = {
  grid_unit: ['size', 'Gridfinity square', 'The Gridfinity standard. It never changes.', 'grid unit', { fixed: v => v + ' mm' }],
  grid_width: ['size', 'Width', 'In Gridfinity squares of 42 mm.', 'wide columns', { r: [1, 8, 1] }],
  grid_depth: ['size', 'Depth', 'In Gridfinity squares of 42 mm.', 'deep rows', { r: [2, 8, 1] }],
  num_drawers: ['size', 'Number of drawers', '', 'count', { r: [1, 28, 1] }],
  bin_units: ['size', 'Height of a new drawer', 'For Gridfinity bins this high, in steps of 7 mm. Drawers without a height of their own use it too.', 'units', { r: [4, 20, 1] }],
  drawer_bin_units: ['size', 'Height of each drawer', '', 'units mixed', { link: 'Drawers' }],

  covered_drawers: ['drawers', 'Covered drawers', 'The bottom of each drawer closes the one below, just above its bins, so nothing spills out. Makes the cabinet a little lower, too.', 'lid spill'],
  cover_gap: ['drawers', 'Space under each cover', 'Covered drawers only.', 'gap clearance', { r: [0.5, 4, 0.1] }],
  bin_stacking_lip: ['drawers', 'Room for stackable bins', 'Bins with a stacking rim need 4.4 mm more. Without it, drawers start at a height of 5.', 'lip'],
  bin_headroom: ['drawers', 'Space above the bins', 'In the top drawer, the tightest one.', 'clearance headroom', { r: [0.5, 20, 0.05] }],
  drawer_face_clearance: ['drawers', 'Gap between drawer fronts', '', 'clearance face', { r: [0.5, 6, 0.1] }],
  grid_extra_thickness: ['drawers', 'Depth of the floor under the bins', 'Chosen from the weight you picked. Deeper is stiffer.', 'strength load weight', { r: [3, 12, 1] }],
  low_drawers: ['drawers', 'Lower drawers', 'The drawer walls reach only 1.1 mm below the floor, so each drawer takes 1.4 mm less height. Not for covered drawers or with the lock.', 'height thin flat'],
  closed_floor: ['drawers', 'Closed skin under the floor', 'As stiff as a floor 2 mm deeper. Chosen from the weight you picked.', 'strength load weight thin'],
  drawer_bottom: ['drawers', 'Bottom of the drawers', 'Every bottom fits the same walls, so you can print another one later.', 'floor gridfinity flat pencils pens markers lanes dividers compartments',
    { link: 'Drawers', o: { gridfinity: 'Gridfinity bins', flat: 'Flat', pencils: 'Pencil lanes', thin_markers: 'Thin marker lanes', markers: 'Marker lanes', pens: 'Pen lanes', dividers: 'Compartments', things: 'Bins built in' } }],
  drawer_bottoms: ['drawers', 'Bottom of each drawer', '', 'floor bottom mixed', { link: 'Drawers' }],
  divider_layouts: ['drawers', 'Compartments of each drawer', '', 'dividers walls', { link: 'Drawers' }],
  drawer_things: ['drawers', 'Bins in the drawers', '', 'gridfinity bins cutlery tools batteries holders experimental', { link: 'Drawers' }],
  bin_label_style: ['drawers', 'Words on the bins', 'Click-in labels only on plain bins and on bins for tools and knives; the others get raised words then.', 'bins text raised engraved color label experimental', { o: { raised: 'Raised', engraved: 'Engraved', color: 'Flush, in a second color', click: 'Click-in labels', none: 'None' } }],
  only_bins: ['drawers', 'Only bins, no cabinet', 'For a drawer you already have.', 'bins no cabinet kitchen drawer experimental', { link: 'Start' }],
  own_drawer_width: ['drawers', 'Width of your own drawer', '', 'bins', { link: 'Drawers', r: [1, 14, 1] }],
  own_drawer_depth: ['drawers', 'Depth of your own drawer', '', 'bins', { link: 'Drawers', r: [1, 14, 1] }],
  own_drawer_things: ['drawers', 'Bins in your own drawer', '', 'bins', { link: 'Drawers' }],
  divider_height: ['drawers', 'Height of the compartment walls', 'Automatic: as high as the drawer walls.', 'dividers', { r: [10, 140, 1], auto: 30 }],
  divider_scoops: ['drawers', 'Curved front in every compartment', 'Lets you slide small things up with a finger.', 'scoop dividers'],
  flat_floor_thickness: ['drawers', 'Thickness of a flat bottom', 'Chosen from the weight you picked. For every bottom but Gridfinity.', 'strength load weight', { r: [3.8, 12, 0.2], auto: 3.8 }],
  one_layer_groove: ['drawers', 'Lanes of thin drawers', 'Round grooves hold a pencil best. Ridges stand on a flat floor.', 'pencils pens markers lanes thin', { o: { round: 'Round grooves', ridges: 'Ridges' } }],
  one_layer_pull: ['drawers', 'Handle of thin drawers', 'Push button: press it and an arm swings out. In cabinets narrower than 4 it is a small grip in the middle.', 'pull push button arm grip thin pencils experimental', { link: 'Drawers', o: { columns: 'Left, middle, right', push_button: 'Push button' } }],
  one_layer_stop: ['drawers', 'Stop on thin drawers', 'Only without sliders. Squeeze the pads on both sides to take the drawer out.', 'catch thin pencils simple experimental', { link: 'Drawers' }],
  one_layer_keys: ['drawers', 'Flaps to lift the pencils', 'Thin pencil drawers with round grooves only.', 'keys pick up thin pencils experimental', { link: 'Drawers' }],
  firm_corners: ['drawers', 'Firmer drawer corners', 'For drawers made of five parts. Their sides, back, front and sliders go together only with others made this way.', 'ribs groove joint stiff loose', { link: 'Drawers' }],
  drawer_slides: ['drawers', 'How the drawers slide', '', 'sliders simple rails', { link: 'Drawers', o: { sliders: 'With sliders', simple: 'Simple, no sliders' } }],
  drawer_slides_each: ['drawers', 'How each drawer slides', '', 'sliders simple rails mixed', { link: 'Drawers' }],
  simple_drawer_build: ['drawers', 'How drawers without sliders are made', '', 'simple one piece front', { link: 'Drawers', o: { body_front: 'Body and front', one_piece: 'All in one piece', parts: 'Five parts' } }],
  wall_takes_both: ['drawers', 'Cabinet walls for both kinds of drawers', 'Only in a cabinet with a simple drawer: every place takes a drawer with sliders or a simple one, so you can change your mind later.', 'groove simple sliders'],
  simple_stop: ['drawers', 'Stop on drawers without sliders', 'Stops a drawer before it falls out. Press both levers to take it out.', 'simple catch', { link: 'Drawers' }],
  open_pockets: ['drawers', 'Open drawer floor', 'Saves plastic. Chosen from the weight you picked.', 'holes solid load weight'],

  handle_style: ['handles', 'Handle on each drawer', '', 'pull', { o: { original: 'Handle', flip_pull: 'Fold-out', none: 'None' } }],
  handle_style_each: ['handles', 'Handle of each drawer', '', 'pull mixed', { link: 'Drawers' }],
  handle_width: ['handles', 'Handle width', '', '', { r: [0, 300, 1], auto: 90 }],
  handle_projection: ['handles', 'How far the handle stands out', '', 'projection', { r: [0, 40, 0.5], auto: 20 }],

  label_holder: ['labels', 'Label holder on each drawer', ''],
  label_texts: ['labels', 'Label words', '', 'text name', { link: 'Drawers' }],
  label_style: ['labels', 'Label text', 'Blank labels are for a pen or for label tape.', '', { o: { raised: 'Raised, in a second color', engraved: 'Engraved', blank: 'Blank' } }],
  label_font: ['labels', 'Font', 'This page has Liberation Sans, in Bold and Regular.', 'typeface'],
  label_font_size: ['labels', 'Text height', 'Automatic makes each word as large as fits.', 'size', { r: [0, 20, 0.5], auto: 6 }],
  label_width: ['labels', 'Label width', 'The same on every drawer, so labels can swap places. Beside a fold-out pull there is room for 76 mm.', 'size', { r: [30, 120, 1] }],
  label_height: ['labels', 'Label height', '12 mm label tape fits a blank label of 12 mm.', 'size', { r: [8, 20, 0.5] }],
  label_position: ['labels', 'Place on the drawer', 'With a fold-out pull the label is always in the middle.', '', { o: { auto: 'Automatic', center: 'Middle', left: 'Left', right: 'Right' } }],
  label_thickness: ['labels', 'Label thickness', '', '', { r: [1.2, 2.4, 0.2] }],
  label_text_depth: ['labels', 'Text depth', 'How far raised text stands out, or how deep engraved text goes.', '', { r: [0.2, 1.2, 0.2] }],

  drawer_lock: ['lock', 'Drawer lock', 'One sliding bar at the top front keeps every drawer shut. Needs a width of 4 or more.', '', { o: { none: 'No lock', blade: 'Sliding bar' } }],
  lock_marks: ['lock', 'Lock symbols', 'For everyday use. Set together with the levers on the Start tab, or on their own here.', 'padlock marks inlay two color everyday use', { o: { engraved: 'Engraved', inlay: 'Second color', none: 'None' } }],
  lock_marks_style: ['lock', 'Symbols or words', '', 'padlock', { o: { padlocks: 'Padlocks', words: 'LOCK and UNLOCK' } }],
  lock_marks_place: ['lock', 'Place of the symbols', '', '', { o: { top: 'On top, beside the bar', front: 'On the front of the bar' } }],
  lock_marks_depth: ['lock', 'Depth of the symbols', '', '', { r: [0.4, 1, 0.2] }],

  carry_handle: ['carry', 'Carry handle', 'Folds down into the top. Needs a width and depth of 4 or more.'],
  carry_handle_width: ['carry', 'Handle width', 'Automatic leaves a grip of 120 mm where there is room. A wider one must fit between the walls.', '', { r: [0, 340, 1], auto: 152 }],
  carry_handle_clearance: ['carry', 'Room for your hand', 'Under the raised handle.', '', { r: [35, 70, 1] }],
  carry_handle_grip_w: ['carry', 'Grip height', '', '', { r: [22, 40, 1] }],
  carry_handle_thickness: ['carry', 'Grip thickness', 'Automatic: as thick as fits in the top. With covered drawers there is little choice.', '', { r: [0, 22, 0.5], auto: 11 }],
  carry_handle_pin: ['carry', 'Hinge pin', 'The printed pin needs no hardware. Screws and rods are for people who prefer metal.', 'screw rod dowel', { o: { 'printed dowel': 'Printed pin', '1.75 filament': '1.75 mm filament' } }],
  carry_handle_pin_lock: ['carry', 'What holds a screw or rod in', 'Not used with the printed pin.', '', { o: { snap: 'A printed catch', thread: 'The thread of the screw' } }],
  carry_handle_floor: ['carry', 'Thickness left under the folded handle', '', '', { r: [1.3, 4, 0.1], was: [0.8, 4] }],
  carry_handle_reinforce: ['carry', 'Stronger top around the hinges', 'Prints solid there, whatever infill you use.'],
  carry_handle_stack_slot: ['carry', 'Room below for the handle of another cabinet', 'For a cabinet that stands on top of one with a carry handle.', 'stack'],

  feet: ['feet', 'Feet', 'Hold stacked cabinets in place. Rubber ones also stop the cabinet sliding.', 'tpu rubber'],
  feet_style: ['feet', 'How the feet are made', 'Rubber feet need a spool of TPU. Solid ones are part of the bottom, in its own plastic.', 'tpu rubber solid', { o: { push_in: 'Rubber, pushed in', printed: 'Rubber, printed with the bottom', solid: 'Solid' } }],
  foot_shape: ['feet', 'Foot shape', 'Bar and L have the most grip.', '', { o: { round: 'Round', square: 'Square', bar: 'Bar', L: 'L' } }],
  foot_d: ['feet', 'Foot width', 'Round and square feet.', 'diameter', { r: [8, 14, 0.5] }],
  foot_w: ['feet', 'Foot width under the wall', 'Bar and L feet.', '', { r: [0, 22, 0.5], auto: 18 }],
  foot_len: ['feet', 'Foot length', 'L feet.', '', { r: [14, 70, 1] }],
  foot_protrude: ['feet', 'How far the feet stand out', '', 'height', { r: [1, 3, 0.1] }],
  foot_dimples: ['feet', 'Dimples in the top for stacking', 'The feet of a cabinet on top sit in them.', 'stack'],
  stack_any: ['feet', 'Stacks on any cabinet of its size', 'Every cabinet gets the same feet and a notch in its front edge, and tips a little more easily without a lock. Doesn\'t match tops and bottoms printed before. Only matters from a width of 4.', 'stack mix'],
  bottom_edge_closed: ['feet', 'Closed front edge', 'For the lowest cabinet of a stack: no notch in the front edge of its bottom. It can\'t stand on a cabinet with a lock then. Only matters with a lock, or with “Stacks on any cabinet of its size”.', 'stack notch lowest'],
  front_side_gap: ['drawers', 'Narrower fronts', 'For cabinets side by side: this much less at each end of every drawer front, so that neighbors do not rub. 0.5 mm is a good start. The rest of the drawer stays the same.', 'gap neighbor beside join', { r: [0, 1, 0.1] }],

  sbs_enable: ['join', 'Pockets for joining keys', 'At the left and right edges, to join cabinets side by side.', 'butterfly'],
  sbs_top_keys: ['join', 'Keys at the top', 'For neighbors of the same height.'],
  sbs_bottom_keys: ['join', 'Keys at the bottom', 'For neighbors of any height.'],
  sbs_mid_keys: ['join', 'More pockets along the edge', ''],
  sbs_tall: ['join', 'Tall keys for four cabinets', 'For cabinets that stand side by side and on top of each other. Needs the feet.', 'stack 2 x 2'],
  sbs_key_len: ['join', 'Key length', '', '', { r: [12, 28, 1] }],
  sbs_key_neck: ['join', 'Key width in the middle', '', '', { r: [5, 12, 0.5] }],
  sbs_key_end: ['join', 'Key width at the ends', '', '', { r: [8, 16, 0.5] }],
  sbs_key_t: ['join', 'Key thickness', '', '', { r: [2, 6, 0.5] }],
  sbs_pry_notch: ['join', 'Notch to lift the keys out', ''],
  sbs_tall_lead: ['join', 'Slope on top of tall keys', '', '', { r: [0.5, 2.5, 0.25] }],
  sbs_tall_light: ['join', 'Easier tall keys', 'Held by their sides only, so they need no push.'],

  wall_thickness: ['walls', 'Wall thickness', 'All other thicknesses follow it. The drawer lock needs 7.5 or more.', '', { r: [6.8, 9, 0.1], was: [5.5, 12] }],
  rail_thickness: ['walls', 'Side walls and drawer sides', 'Automatic follows the wall thickness.', 'rail', { r: [0, 9, 0.1], auto: v => wall(v) - 0.2, least: 6.6, was: [5, 12] }],
  face_thickness: ['walls', 'Drawer fronts', 'Automatic follows the wall thickness.', 'face', { r: [0, 14, 0.1], auto: v => wall(v) + v('face_skin'), least: 6.5 }],
  panel_thickness: ['walls', 'Top, bottom and back', 'Automatic follows the wall thickness.', 'panel', { r: [0, 12, 0.1], auto: wall, least: 6.5, was: [5.2, 12] }],
  drawer_back_thickness: ['walls', 'Drawer backs', 'Automatic follows the wall thickness. At most 1.7 mm thinner than the drawer sides.', '', { r: [0, 12, 0.1], auto: wall, least: 5.6, was: [5.2, 12] }],
  face_skin: ['walls', 'Solid layer on drawer fronts', 'Hides the joints behind it.', '', { r: [0.8, 3, 0.1] }],
  face_chamfer: ['walls', 'Slope on the front edges of drawer fronts', '', 'chamfer', { r: [0, 4, 0.25] }],
  face_back_round: ['walls', 'Rounding on the back edges of drawer fronts', '', '', { r: [0, 4, 0.25] }],
  panel_overhang: ['walls', 'Top and bottom stick out', '', 'overhang', { r: [0, 10, 0.5] }],
  lighten_panels: ['walls', 'Openings in the bottom and back', 'Saves plastic.', 'windows'],
  panel_edge_round: ['walls', 'Rounding on the edges of top and bottom', '', '', { r: [0, 3, 0.25] }],
  panel_edge_chamfer: ['walls', 'Slope on the edges of top and bottom', 'On the side that prints on the bed.', 'chamfer', { r: [0, 3, 0.25] }],
  safe_edges: ['walls', 'Rounded edges', 'Nothing sharp to catch a hand on.', 'corners safe'],
  safe_corner_r: ['walls', 'Rounding of the front corners', 'With rounded edges only.', 'radius', { r: [2, 12, 0.5] }],
  safe_edge_r: ['walls', 'Rounding of the other edges', 'With rounded edges only.', 'radius', { r: [1, 3.5, 0.25] }],

  joint_marks: ['names', 'Part names: color or engraved', 'For putting the cabinet together.', 'two color second color engraved assembly marks', { link: 'Start', at: 'way-marks' }],
  lever_marks: ['names', 'Unlock levers', 'For everyday use: the lever, an arrow and an open padlock. The lever is never engraved.', 'symbols marks two color second color everyday use padlock arrow slider', { o: { follow: 'As the part names', color: 'Second color', none: 'Plain' } }],
  assembly_marks: ['names', 'Part names', 'LEFT DRAWER, BOTTOM CABINET and so on, on sides you no longer see when the cabinet is built.', 'words marks assembly none', { link: 'Start', at: 'way-marks' }],
  back_code: ['names', 'On the back, outside', 'A QR code that opens this design, or only the name and address of the project. In the second color or engraved, like the part names. The code contains your label texts.', 'qr link code address scan outside', { o: { none: 'Nothing', link: 'Name and address', code: 'Address and QR code' } }],
  joint_dots: ['names', 'Dots beside the joints', 'The same number of dots on two parts that go together.', 'marks bars'],
  foolproof: ['names', 'Parts fit only the right way', '', 'key'],

  drawer_open: ['view', 'How far the drawer is open', 'In the picture only: the drawer you work on, else the top one. In mm.', '', { r: [0, 300, 1] }],
  carry_handle_raised: ['view', 'Show the carry handle raised', 'In the picture only.'],
  drawer_lock_shown: ['view', 'Show the lock', 'In the picture only.'],
  drawer_lock_view: ['view', 'Lock position', 'In the picture only. Automatic: unlocked while a drawer is open.', '', { o: { auto: 'Automatic', locked: 'Locked', unlocked: 'Unlocked' } }],
  sbs_show_keys: ['view', 'Show joining keys', 'In the picture only.'],

  fit: ['fit', 'Play in the slides, label holders and cabinet back', 'Tight or loose: this one value works in several joints. Print again: LEFT and RIGHT SLIDER, LEFT and RIGHT DRAWER, FRONT DRAWER, the labels, and all five cabinet parts.', 'clearance tolerance tight loose gap slider', { r: [0, 0.4, 0.01] }],
  slide_gap: ['fit', 'Space beside each drawer', 'Between a drawer and the cabinet wall. Changes the width of the cabinet: print everything again.', 'clearance tolerance tight loose gap slider', { r: [0.4, 1.5, 0.05] }],
  slider_thickness: ['fit', 'Slider thickness', 'In steps of 0.2. The levers and their stops follow it. Print again: LEFT and RIGHT SLIDER, LEFT and RIGHT DRAWER, LEFT and RIGHT CABINET.', 'tight loose', { r: [5, 5.8, 0.2] }],
  groove_depth: ['fit', 'Depth of the slide grooves', '', 'slider', { r: [2.7, 3.4, 0.05] }],
  groove_lip: ['fit', 'Lips that hold the slider', '', 'slider groove', { r: [0.6, 1.2, 0.05] }],
  groove_undercut: ['fit', 'Slope behind each lip', '', 'slider groove', { r: [0.6, 1.4, 0.05] }],
  groove_lead_in: ['fit', 'Wider start of the grooves', 'Helps the slider in.', 'slider', { r: [0, 30, 1] }],
  slide_max_width: ['fit', 'Tallest slider', '0 means no limit.', 'slider', { r: [0, 60, 0.05] }],
  socket_fit: ['fit', 'Play in the clip sockets', '', 'clearance tolerance tight loose gap', { r: [0.2, 1.2, 0.05] }],
  socket_taper: ['fit', 'Clips bend little by little', 'On their way in.', 'taper'],
  handle_flip_fit: ['fit', 'Play in the fold-out handle hinge', 'Print again: DRAWER HANDLE.', 'clearance tolerance tight loose gap', { r: [0.15, 0.4, 0.05] }],
  label_detent: ['fit', 'How firmly a label clicks in', 'Print again: the labels.', 'tight loose', { r: [0, 0.8, 0.1] }],
  foot_fit: ['fit', 'How tightly the feet sit', 'More holds tighter.', 'tight loose', { r: [0, 0.4, 0.05] }],
  foot_snap: ['fit', 'Light click when stacking', 'How far the feet push past the edge of the dimples.', 'stack tight loose', { r: [0, 0.5, 0.05] }],
  foot_print_gap: ['fit', 'Air around printed-in feet', 'Only for files that merge everything into one body.', 'gap', { r: [0, 0.2, 0.01] }],
  lock_slot_floor_gap: ['fit', 'Room below the lock blades', '', 'clearance gap', { r: [0.1, 0.5, 0.05] }],
  lock_slot_roof_gap: ['fit', 'Room above the lock blades', '', 'clearance gap', { r: [0.2, 0.7, 0.05] }],
  carry_handle_dowel_fit: ['fit', 'Play of the printed hinge pin', 'Print again: HANDLE PIN.', 'clearance tolerance tight loose gap', { r: [0.1, 0.35, 0.05] }],
  sbs_fit: ['fit', 'Play of the joining keys', 'Print again: the joining keys.', 'clearance tolerance tight loose gap', { r: [0, 0.3, 0.05] }],
  sbs_recess: ['fit', 'Joining keys sit below the surface', '', '', { r: [0, 0.5, 0.1] }],
  sbs_tall_clear: ['fit', 'Room above tall joining keys', '', 'clearance gap', { r: [0.2, 1, 0.1] }],
};
const pretty = s => s.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
// everything the page needs to show a setting p (from customizer.js)
function of(p) {
  const e = L[p.name];
  if (!e) return { group: p.section === 'Parameters' ? 'inside' : 'more', label: p.section === 'Parameters' ? p.name : pretty(p.name), help: p.note || '', words: '', opts: {} };
  return { group: e[0], label: e[1], help: e[2] || '', words: e[3] || '', opts: e[4] || {} };
}
const range = p => (L[p.name] && L[p.name][4] && L[p.name][4].r) || (p.min !== undefined ? [p.min, p.max, p.step] : null);
// single parts for the STL list
const PARTS = {
  drawer_floor: 'BOTTOM DRAWER', drawer_body: 'DRAWER BODY (simple drawers)', drawer_side_left: 'LEFT DRAWER', drawer_side_right: 'RIGHT DRAWER', drawer_back: 'BACK DRAWER', drawer_face: 'FRONT DRAWER',
  slider_left: 'LEFT SLIDER', slider_right: 'RIGHT SLIDER', cabinet_side_left: 'LEFT CABINET', cabinet_side_right: 'RIGHT CABINET', cabinet_top: 'TOP CABINET', cabinet_bottom: 'BOTTOM CABINET', cabinet_back: 'BACK CABINET',
  labels: 'All labels', labels_plate: 'All labels, without the words', labels_text: 'Only the words of the labels', handle: 'One fold-out drawer handle', handles: 'All fold-out drawer handles',
  carry_handle: 'CARRY HANDLE', ch_dowel: 'HANDLE PIN', ch_dowels: 'HANDLE PIN, both', tpu_feet: 'All feet (TPU)', cabinet_bottom_feet: 'Feet for printing with the bottom (TPU)',
  release_key: 'Release key', lock_portal: 'LOCK FRAME', lock_bar: 'LOCK BAR', lock_bar_marks: 'Only the symbols of the lock bar', lock_top_marks: 'Only the lock symbols of the top',
  sbs_key: 'One joining key', sbs_keys: 'All joining keys', sbs_plugs: 'Plugs for unused key pockets', sbs_tall_key: 'One tall joining key', sbs_tall_keys: 'All tall joining keys',
};
// Values that older versions offered and that work badly (opts.was): a design that has one keeps it, with this warning. '' : all is well
const poor = (p, v) => { const o = of(p).opts; if (!o.was || typeof v !== 'number' || (o.auto !== undefined && v === 0)) return ''; const lo = o.least || o.r[0], hi = o.r[1]; return v >= lo && v <= hi ? '' : `${of(p).label} ${v} mm: parts can come loose or not fit. Use ${lo} to ${hi} mm.`; };
const api = { GROUPS, L, of, range, poor, PARTS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Labels = api;
})(typeof self !== 'undefined' ? self : this);

},
"paint.js": function (module, exports, require) {
// The filaments of the pieces and of their text and symbols: one table for the 3D view, the controls and the 3MF, so they always agree.
// The model gives every piece its own slightly different color (gridfinidrawer.scad: pc, pt); from it the page knows which piece it is drawing.
// body: the piece; text: the names on it (and the words on a label); use: the symbols for everyday use, on the slider levers and by the lock.
// paint = { body: {group: code}, text: {all: code, group: code}, use: {all: code, group: code}, piece: {key: {body, text, use}} }: only what the user changed; code: a Bambu Lab
// product code (filaments.js). Drawer fronts: 'drawer_face' is all of them, 'drawer_face_0' the bottom drawer's, 'drawer_face_1' the next one's ...
// A piece takes its own filament, else (a front) that of all fronts, else its group's; its text its own, its group's, the default text color,
// its symbols their own, their group's, the default for symbols, or whatever its text has; black or white where that would not stick (another family) or not show. filament() decides, for everybody.
(function (root) {
'use strict';
const F = typeof module !== 'undefined' && module.exports ? require('./filaments.js') : root.Filaments;
const TEXT = '10100', SEEN = 1.8, BASE = F.TYPES[0].id, BED = Object.keys(F.PRINTER)[0];      // BASE: the type to fall back to       // SEEN: the least contrast at which text still shows
// body: the filament it starts with (feet: the printer's first TPU, in black); t: false: carries no text; like: takes that group's color until it gets its own
const GROUPS = [
  { k: 'cabinet', name: 'Cabinet', body: '10105', u: true },
  { k: 'drawer', name: 'Drawers', body: '10604', u: true },
  { k: 'slider', name: 'Sliders', body: '10104', u: true },
  { k: 'label', name: 'Drawer labels', body: '10100' },
  { k: 'handles', name: 'Drawer handles', body: '10604', like: 'drawer', t: false },
  { k: 'carry_handle', name: 'Carry handle', body: '10301', t: false },
  { k: 'ch_dowel', name: 'Handle pins', body: '10102', t: false },
  { k: 'lock_bar', name: 'Lock bar', body: '10200', u: true },
  { k: 'lock_portal', name: 'Lock frame (inside)', body: '10402', t: false },
  { k: 'feet', name: 'Feet', body: null, t: false },
  { k: 'joining', name: 'Joining keys', body: '10401', t: false },
  { k: 'bins', name: 'Bins', body: '10104' },
];
const P = (k, g, name, body, text, use) => ({ k, g, name, body, text, use });
const PIECES = [
  P('cabinet_side_left', 'cabinet', 'Left Cabinet', '3a3d41', 'f2f2e1'), P('cabinet_side_right', 'cabinet', 'Right Cabinet', '3a3d42', 'f2f2e2'),
  P('cabinet_top', 'cabinet', 'Top Cabinet', '3a3d43', 'f2f2e3', 'f2f2ec'), P('cabinet_bottom', 'cabinet', 'Bottom Cabinet', '3a3d44', 'f2f2e4'), P('cabinet_back', 'cabinet', 'Back Cabinet', '3a3d45', 'f2f2e5'),
  P('drawer_face', 'drawer', 'Front Drawer', '4a5fc1', 'f2f2e6'), P('drawer_side_left', 'drawer', 'Left Drawer', '4a5fc2', 'f2f2e7'), P('drawer_side_right', 'drawer', 'Right Drawer', '4a5fc3', 'f2f2e8'),
  P('drawer_back', 'drawer', 'Back Drawer', '4a5fc4', 'f2f2e9'), P('drawer_floor', 'drawer', 'Bottom Drawer', '4a5fc5', 'f2f2ea'),
  P('drawer_body', 'drawer', 'Drawer Body', '4a5fc7', undefined, 'f2f2ed'),
  P('slider_left', 'slider', 'Left Slider', 'd9d4c7', '1b1b1b', '1b1b1e'), P('slider_right', 'slider', 'Right Slider', 'd9d4c8', '1b1b1c', '1b1b1f'),
  P('labels', 'label', 'Drawer labels', 'f2f2ee', '1b1b1d'), P('handles', 'handles', 'Drawer handles', '4a5fc6'),
  P('carry_handle', 'carry_handle', 'Carry handle', 'e8a33a'), P('ch_dowel', 'ch_dowel', 'Handle pins', '9aa0a6'),
  P('lock_bar', 'lock_bar', 'Lock bar', 'c0392b', undefined, 'f2f2eb'), P('lock_portal', 'lock_portal', 'Lock frame', 'e2b13c'),
  P('feet', 'feet', 'Feet', '2c2c2c'), P('joining', 'joining', 'Joining keys', 'e0a030'), P('bins', 'bins', 'Bins', 'd9d4c9', '1b1b20'),
];
const { MOST: FRONTS, frontTag } = typeof module !== 'undefined' && module.exports ? require('./drawers.js') : root.Drawers;         // the most drawers a cabinet has
for (let n = 0; n < FRONTS; n++) PIECES.push({ ...P('drawer_face_' + n, 'drawer', `Front Drawer ${n + 1}`, frontTag(n, 0), frontTag(n, 1), frontTag(n, 2)), of: 'drawer_face', n });
const front = n => 'drawer_face_' + n;
const piece = k => PIECES.find(p => p.k === k), group = k => GROUPS.find(g => g.k === k);
const familyTypes = (bed, fam) => F.typesFor(bed, fam === 'TPU').filter(t => t.family === fam).map(t => t.id);
const typeName = id => F.type(id).name;
const firstTPU = bed => familyTypes(bed, 'TPU')[0];
// a filament the printer has a preset for: this one, or the closest color of the first type of its family (else PLA Basic)
function onPrinter(code, bed) {
  const f = F.get(code);
  if (!bed || F.has(bed, f.type)) return code;
  return F.nearest(f.hex, [familyTypes(bed, f.family)[0] || BASE]).code;
}
// black or white, whichever shows better on it, in the piece's own type or in the first type of its family that has them
function plainText(body, bed) {
  const f = F.get(body), want = contrast(f.hex, '#000000') > contrast(f.hex, '#ffffff') ? '#000000' : '#ffffff', ids = familyTypes(bed || BED, f.family);
  for (const id of [f.type, ...ids]) { const c = F.colorsOf(id).find(x => x.hex === want); if (c) return c.code; }
  return F.nearest(want, ids).code;
}
function textOn(body, text, bed) {
  const b = F.get(body), t = F.get(text);
  return t.family === b.family && contrast(b.hex, t.hex) >= SEEN ? text : plainText(body, bed);
}
const bodyOf = (paint, g, bed) => onPrinter((paint.body || {})[g.k] || (g.like && (paint.body || {})[g.like]) || g.body || F.nearest('#000000', [firstTPU(bed || BED)]).code, bed);
// the text or symbol color of a group without a piece's own; of('text'): a piece's own text color
const shared = (paint, gk, what, of) => { const T = paint.text || {}, U = paint.use || {}; return (what === 'use' && (U[gk] || U.all || (of && of('text')))) || T[gk] || T.all || TEXT; };
// the filament of a piece ('body'), of the text on it ('text') or of its symbols ('use'); bed: the printer's key (fit.js)
function filament(paint, k, what, bed) {
  const p = piece(k), g = group(p.g), q = paint.piece || {}, of = w => (q[k] || {})[w] || (p.of && (q[p.of] || {})[w]), own = of(what);
  if (what === 'body') return own ? onPrinter(own, bed) : bodyOf(paint, g, bed);
  return textOn(filament(paint, k, 'body', bed), onPrinter(own || shared(paint, g.k, what, of), bed), bed);
}
const color = (paint, k, what, bed) => F.get(filament(paint, k, what, bed)).hex;
// the filament a whole group starts from, for its two swatches
function groupFilament(paint, gk, what, bed) { const b = bodyOf(paint, group(gk), bed); return what === 'body' ? b : textOn(b, onPrinter(shared(paint, gk, what), bed), bed); }
const groupColor = (paint, gk, what, bed) => F.get(groupFilament(paint, gk, what, bed)).hex;
// chosen filaments this printer has no preset for: [[chosen, used instead]]
function swapped(paint, bed) {
  const all = new Set([...Object.values(paint.body || {}), ...Object.values(paint.text || {}), ...Object.values(paint.use || {}), ...Object.values(paint.piece || {}).flatMap(q => Object.values(q))]);
  return [...all].map(c => [c, onPrinter(c, bed)]).filter(([a, b]) => a !== b);
}
// which piece a color in the 3D view stands for: {k, what}
const HEX = new Map(PIECES.flatMap(p => [[p.body, { k: p.k, what: 'body' }], ...(p.text ? [[p.text, { k: p.k, what: 'text' }]] : []), ...(p.use ? [[p.use, { k: p.k, what: 'use' }]] : [])]));
const ofHex = hex => HEX.get(hex) || null;
// which piece a printed part (or its second-color body) belongs to
function ofPart(part, own) {            // own: the drawer front it is, when fronts differ
  if (part === 'lock_top_marks') return { k: 'cabinet_top', what: 'use' };
  if (part === 'lock_bar_marks') return { k: 'lock_bar', what: 'use' };
  if (part === 'labels_text') return { k: 'labels', what: 'text' };
  if (part === 'labels_plate') return { k: 'labels', what: 'body' };
  if (part === 'cabinet_bottom_feet' || part === 'tpu_feet') return { k: 'feet', what: 'body' };
  if (/^bin(_|$)/.test(part)) return { k: /labels/.test(part) ? 'labels' : 'bins', what: /_(words|text)$/.test(part) ? 'text' : 'body' };
  if (/^sbs_/.test(part)) return { k: 'joining', what: 'body' };
  const w = /_(jmarks|names|lever)$/.exec(part), k = w ? part.slice(0, w.index) : part;
  if (!piece(k)) throw new Error(`No color is set for part ${part}`);
  return { k: own || k, what: !w ? 'body' : w[1] === 'lever' ? 'use' : 'text' };
}
// a drawer was taken out or put in: every front keeps its color. from: for each drawer now, which one it was (undefined: a new one)
function moveFronts(paint, from) {
  const o = { ...paint, piece: { ...paint.piece } };
  for (let n = 0; n < FRONTS; n++) delete o.piece[front(n)];
  from.forEach((was, n) => { const q = was === undefined ? null : (paint.piece || {})[front(was)]; if (q) o.piece[front(n)] = q; });
  return o;
}
// drawers whose fronts print alike: [[0, 2], [1]]; ks: the drawers to sort
function sameFronts(paint, ks, bed) {
  const m = new Map();
  for (const k of ks) { const c = filament(paint, front(k), 'body', bed) + filament(paint, front(k), 'text', bed); m.has(c) ? m.get(c).push(k) : m.set(c, [k]); }
  return [...m.values()];
}
// how well text shows on a piece: 1 (the same) to 21; under SEEN it is hard to read
const lum = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// colors saved before pieces had their own: they were kept by the old color of a group
function migrate(c) {
  const o = { body: {}, text: {}, piece: {} }, B = { '3a3d45': 'cabinet', '4a5fc1': 'drawer', d9d4c7: 'slider', e8a33a: 'carry_handle', '9aa0a6': 'ch_dowel', c0392b: 'lock_bar', e2b13c: 'lock_portal', '2c2c2c': 'feet', e0a030: 'joining' };
  for (const [h, k] of Object.entries(B)) if (c[h]) o.body[k] = c[h];
  if (c.f2f2ee) { o.body.label = c.f2f2ee; o.text.all = c.f2f2ee; }
  if (c['1b1b1b']) o.text.slider = o.text.label = c['1b1b1b'];
  return o;
}
// only known filaments for pieces that exist; colors from before the filaments (#rrggbb) become the closest PLA Basic (feet: the printer's first TPU)
function clean(p, bed, gone = {}) {      // gone: { code: { hex, family } }, for filaments that are no longer sold
  const o = { body: {}, text: {}, use: {}, piece: {} }, obj = v => v && typeof v === 'object' ? v : {}, own = (t, k) => Object.prototype.hasOwnProperty.call(t, k);
  const code = (v, feet) => {
    if (typeof v !== 'string') return null;
    if (/^#[0-9a-f]{6}$/i.test(v)) return F.nearest(v.toLowerCase(), [feet ? firstTPU(bed || BED) : BASE]).code;
    if (own(gone, v)) { const t = F.TYPES.find(x => x.family === gone[v].family) || F.TYPES[0]; v = F.nearest(gone[v].hex, [t.id]).code; }
    return own(F.COLORS, v) && (F.get(v).family === 'TPU') === feet ? v : null;
  };
  const carries = (g, w) => w === 'body' || (w === 'use' ? !!g.u : g.t !== false);
  p = obj(p);
  for (const w of ['body', 'text', 'use']) for (const [k, v] of Object.entries(obj(p[w]))) {
    const g = group(k), c = code(v, k === 'feet');
    if (c && ((g && carries(g, w)) || (k === 'all' && w !== 'body'))) o[w][k] = c;
  }
  for (const [k, q] of Object.entries(obj(p.piece))) if (piece(k)) for (const w of ['body', 'text', 'use']) {
    const c = code(obj(q)[w], k === 'feet');
    if (c && carries(group(piece(k).g), w) && (w !== 'use' || piece(k).use)) (o.piece[k] = o.piece[k] || {})[w] = c;
  }
  return o;
}
// whether the slider levers have a color of their own (lv_ink in the model); get(name): a setting's value
const leverInk = get => get('lever_marks') === 'color' || ((get('lever_marks') || 'follow') === 'follow' && get('joint_marks') === 'color' && !!get('assembly_marks'));
const api = { leverInk, TEXT, SEEN, FRONTS, GROUPS, PIECES, front, moveFronts, sameFronts, piece, group, filament, color, groupFilament, groupColor, swapped, firstTPU, typeName, ofHex, ofPart, contrast, migrate, clean };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Paint = api;
})(typeof self !== 'undefined' ? self : this);

},
"filaments.js": function (module, exports, require) {
// Bambu Lab's filaments: types, colors and product codes as listed in Bambu Studio. Made by tools/make_filaments.py; do not edit the tables by hand.
(function (root) {
'use strict';
const TYPES = [
  {"id":"GFA00","name":"PLA Basic","family":"PLA","finish":"basic","tier":1,"note":"The everyday choice."},
  {"id":"GFA01","name":"PLA Matte","family":"PLA","finish":"matte","tier":1,"note":"Soft look, hides layer lines."},
  {"id":"GFA10","name":"PLA Tough+","family":"PLA","finish":"basic","tier":1,"note":"Tougher than PLA Basic."},
  {"id":"GFA06","name":"PLA Silk+","family":"PLA","finish":"silk","tier":1,"note":"Shiny."},
  {"id":"GFG02","name":"PETG HF","family":"PETG","finish":"petg","tier":1,"note":"Takes more heat than PLA."},
  {"id":"GFG03","name":"PETG Matte","family":"PETG","finish":"matte","tier":1,"note":"PETG with a soft look."},
  {"id":"GFG00","name":"PETG Basic","family":"PETG","finish":"petg","tier":1,"note":"Takes more heat than PLA."},
  {"id":"GFA18","name":"PLA Lite","family":"PLA","finish":"basic","tier":2},
  {"id":"GFA19","name":"PLA Pure","family":"PLA","finish":"basic","tier":2},
  {"id":"GFA20","name":"PLA Palette","family":"PLA","finish":"basic","tier":2},
  {"id":"GFA17","name":"PLA Translucent","family":"PLA","finish":"clear","tier":2,"note":"See-through."},
  {"id":"GFA02","name":"PLA Metal","family":"PLA","finish":"silk","tier":2,"note":"Metal look."},
  {"id":"GFA07","name":"PLA Marble","family":"PLA","finish":"matte","tier":2,"note":"Stone look."},
  {"id":"GFA08","name":"PLA Sparkle","family":"PLA","finish":"basic","tier":2,"note":"Glitter."},
  {"id":"GFA15","name":"PLA Galaxy","family":"PLA","finish":"silk","tier":2,"note":"Glitter."},
  {"id":"GFA12","name":"PLA Glow","family":"PLA","finish":"basic","tier":2,"note":"Glows in the dark. Wears brass nozzles."},
  {"id":"GFA16","name":"PLA Wood","family":"PLA","finish":"matte","tier":2,"note":"Wood look."},
  {"id":"GFA09","name":"PLA Tough","family":"PLA","finish":"basic","tier":2},
  {"id":"GFA05","name":"PLA Silk","family":"PLA","finish":"silk","tier":2,"note":"Shiny."},
  {"id":"GFG01","name":"PETG Translucent","family":"PETG","finish":"clear","tier":2,"note":"See-through."},
  {"id":"GFB00","name":"ABS","family":"ABS","finish":"basic","tier":2,"note":"Needs a closed printer."},
  {"id":"GFB01","name":"ASA","family":"ABS","finish":"basic","tier":2,"note":"For outdoors. Needs a closed printer."},
  {"id":"GFC00","name":"PC","family":"PC","finish":"petg","tier":2,"note":"Needs a closed printer."},
  {"id":"GFU06","name":"TPU 75A","family":"TPU","finish":"matte","tier":1,"note":"The softest: grips best."},
  {"id":"GFU04","name":"TPU 85A","family":"TPU","finish":"matte","tier":1},
  {"id":"GFU03","name":"TPU 90A","family":"TPU","finish":"matte","tier":1},
  {"id":"GFU02","name":"TPU for AMS","family":"TPU","finish":"matte","tier":2,"note":"Firmer. Runs through the AMS."},
  {"id":"GFU00","name":"TPU 95A HF","family":"TPU","finish":"matte","tier":2,"note":"Firmer."},
  {"id":"GFU01","name":"TPU 95A","family":"TPU","finish":"matte","tier":2,"note":"Firmer."},
];
// code: [type, color name, hex, opacity if see-through]
const COLORS = {
  '10300': ["GFA00","Orange","#ff6a13"],
  '10301': ["GFA00","Pumpkin Orange","#ff9016"],
  '10602': ["GFA00","Blue Gray","#5b6579"],
  '10604': ["GFA00","Cobalt Blue","#0056b8"],
  '10605': ["GFA00","Turquoise","#00b1b7"],
  '10603': ["GFA00","Cyan","#0086d6"],
  '10601': ["GFA00","Blue","#0a2989"],
  '10103': ["GFA00","Gray","#8e9089"],
  '10102': ["GFA00","Silver","#a6a9aa"],
  '10104': ["GFA00","Light Gray","#d1d3d5"],
  '10105': ["GFA00","Dark Gray","#545454"],
  '10502': ["GFA00","Mistletoe Green","#3f8e43"],
  '10503': ["GFA00","Bright Green","#becf00"],
  '10501': ["GFA00","Bambu Green","#00ae42"],
  '10101': ["GFA00","Black","#000000"],
  '10800': ["GFA00","Brown","#9d432c"],
  '10802': ["GFA00","Cocoa Brown","#6f5034"],
  '10201': ["GFA00","Beige","#f7e6de"],
  '10203': ["GFA00","Pink","#f55a74"],
  '10701': ["GFA00","Indigo Purple","#482960"],
  '10700': ["GFA00","Purple","#5e43b7"],
  '10202': ["GFA00","Magenta","#ec008c"],
  '10200': ["GFA00","Red","#c12e1f"],
  '10205': ["GFA00","Maroon Red","#9d2235"],
  '10204': ["GFA00","Hot Pink","#f5547c"],
  '10100': ["GFA00","Jade White","#ffffff"],
  '10400': ["GFA00","Yellow","#f4ee2a"],
  '10402': ["GFA00","Sunflower Yellow","#fec600"],
  '10801': ["GFA00","Bronze","#847d48"],
  '10401': ["GFA00","Gold","#e4bd68"],
  '11300': ["GFA01","Mandarin Orange","#f99963"],
  '11603': ["GFA01","Sky Blue","#56b7e6"],
  '11600': ["GFA01","Marine Blue","#0078bf"],
  '11601': ["GFA01","Ice Blue","#a3d8e1"],
  '11602': ["GFA01","Dark Blue","#042f56"],
  '11104': ["GFA01","Nardo Gray","#757575"],
  '11102': ["GFA01","Ash Gray","#9b9ea0"],
  '11502': ["GFA01","Apple Green","#c2e189"],
  '11500': ["GFA01","Grass Green","#61c680"],
  '11501': ["GFA01","Dark Green","#68724d"],
  '11101': ["GFA01","Charcoal","#000000"],
  '11802': ["GFA01","Dark Chocolate","#4d3324"],
  '11800': ["GFA01","Latte Brown","#d3b7a7"],
  '11801': ["GFA01","Dark Brown","#7d6556"],
  '11803': ["GFA01","Caramel","#ae835b"],
  '11201': ["GFA01","Sakura Pink","#e8afcf"],
  '11700': ["GFA01","Lilac Purple","#ae96d4"],
  '11200': ["GFA01","Scarlet Red","#de4343"],
  '11203': ["GFA01","Terracotta","#b15533"],
  '11204': ["GFA01","Plum","#950051"],
  '11202': ["GFA01","Dark Red","#bb3d43"],
  '11100': ["GFA01","Ivory White","#ffffff"],
  '11103': ["GFA01","Bone White","#cbc6b8"],
  '11400': ["GFA01","Lemon Yellow","#f7d959"],
  '11401': ["GFA01","Desert Tan","#e8dbb7"],
  '13601': ["GFA05","Blue","#147bd1"],
  '13104': ["GFA05","Silver","#eaeceb"],
  '13502': ["GFA05","Green","#4ce4a0"],
  '13300': ["GFA05","Copper","#5e4b3c"],
  '13202': ["GFA05","Pink","#eeb1c1"],
  '13701': ["GFA05","Purple","#854ce4"],
  '13105': ["GFA05","White","#ffffff"],
  '13401': ["GFA05","Gold","#e5b03d"],
  '13603': ["GFA06","Baby Blue","#a8c6ee"],
  '13604': ["GFA06","Blue","#008bda"],
  '13108': ["GFA06","Titan Gray","#5f6367"],
  '13109': ["GFA06","Silver","#c8c8c8"],
  '13506': ["GFA06","Candy Green","#018814"],
  '13507': ["GFA06","Mint","#96dcb9"],
  '13702': ["GFA06","Purple","#8671cb"],
  '13205': ["GFA06","Candy Red","#d02727"],
  '13206': ["GFA06","Rose Gold","#ba9594"],
  '13207': ["GFA06","Pink","#f7ada6"],
  '13110': ["GFA06","White","#ffffff"],
  '13404': ["GFA06","Champagne","#f3cfb2"],
  '13405': ["GFA06","Gold","#f4a925"],
  '13103': ["GFA07","White Marble","#f7f3f0"],
  '13201': ["GFA07","Red Granite","#ad4e38"],
  '13700': ["GFA08","Royal Purple Sparkle","#483d8b"],
  '13102': ["GFA08","Slate Gray Sparkle","#8e9089"],
  '13501': ["GFA08","Alpine Green Sparkle","#3f5443"],
  '13101': ["GFA08","Onyx Black Sparkle","#2d2b28"],
  '13200': ["GFA08","Crimson Red Sparkle","#792b36"],
  '13402': ["GFA08","Classic Gold Sparkle","#cea629"],
  '12300': ["GFA09","Orange","#ff7f41"],
  '12600': ["GFA09","Light Blue","#0085ad"],
  '12700': ["GFA09","Lavender Blue","#6667ab"],
  '12102': ["GFA09","Gray","#515a6c"],
  '12103': ["GFA09","Silver","#898d8d"],
  '12500': ["GFA09","Pine Green","#00482b"],
  '12101': ["GFA09","Black","#25282a"],
  '12200': ["GFA09","Vermilion Red","#dd3c22"],
  '12100': ["GFA09","White","#f9f7f4"],
  '12400': ["GFA09","Yellow","#fedb00"],
  '15300': ["GFA12","Glow Orange","#ff9d5b"],
  '15600': ["GFA12","Glow Blue","#7ac0e9"],
  '15500': ["GFA12","Glow Green","#a1ffac"],
  '15200': ["GFA12","Glow Pink","#f17b8f"],
  '15400': ["GFA12","Glow Yellow","#f8ff80"],
  '13602': ["GFA15","Purple","#594177"],
  '13503': ["GFA15","Green","#3b665e"],
  '13504': ["GFA15","Nebulae","#424379"],
  '13203': ["GFA15","Brown","#684a43"],
  '13505': ["GFA16","Classic Birch","#918669"],
  '13107': ["GFA16","Black Walnut","#4f3f24"],
  '13801': ["GFA16","Clay Brown","#995f11"],
  '13204': ["GFA16","Rosewood","#4c241c"],
  '13106': ["GFA16","White Oak","#d6cca3"],
  '13403': ["GFA16","Ochre Yellow","#c98935"],
  '40300': ["GFB00","Orange","#ff6a13"],
  '40600': ["GFB00","Blue","#0a2ca5"],
  '40601': ["GFB00","Azure","#489fdf"],
  '40602': ["GFB00","Navy Blue","#0c2340"],
  '40501': ["GFB00","Mint","#7ae1bf"],
  '40102': ["GFB00","Silver","#87909a"],
  '40500': ["GFB00","Bambu Green","#00ae42"],
  '40502': ["GFB00","Olive","#789d4a"],
  '40101': ["GFB00","Black","#000000"],
  '40701': ["GFB00","Lavender","#7248bd"],
  '40700': ["GFB00","Purple","#af1685"],
  '40200': ["GFB00","Red","#d32941"],
  '40100': ["GFB00","White","#ffffff"],
  '40400': ["GFB00","Yellow","#fce900"],
  '40402': ["GFB00","Tangerine Yellow","#ffc72c"],
  '40401': ["GFB00","Beige","#dfd1a7"],
  '45600': ["GFB01","Blue","#2140b4"],
  '45102': ["GFB01","Gray","#8a949e"],
  '45500': ["GFB01","Green","#00a6a0"],
  '45101': ["GFB01","Black","#000000"],
  '45200': ["GFB01","Red","#e02928"],
  '45100': ["GFB01","White","#fffaf2"],
  '60102': ["GFC00","Clear Black","#686865",0.5],
  '60103': ["GFC00","Transparent","#000000",0.0],
  '60101': ["GFC00","Black","#000000"],
  '60100': ["GFC00","White","#ffffff"],
  '32300': ["GFG01","Translucent Orange","#ff911a",0.5],
  '32600': ["GFG01","Translucent Light Blue","#61b0ff",0.5],
  '32101': ["GFG01","Clear","#000000",0.0],
  '32100': ["GFG01","Translucent Gray","#8e8e8e",0.5],
  '32500': ["GFG01","Translucent Olive","#748c45",0.5],
  '32501': ["GFG01","Translucent Teal","#77edd7",0.5],
  '32800': ["GFG01","Translucent Brown","#c9a381",0.5],
  '32700': ["GFG01","Translucent Purple","#d6abff",0.5],
  '32200': ["GFG01","Translucent Pink","#f9c1bd",0.5],
  '33300': ["GFG02","Orange","#f75403"],
  '33600': ["GFG02","Blue","#002e96"],
  '33601': ["GFG02","Lake Blue","#1f79e5"],
  '33101': ["GFG02","Gray","#adb1b2"],
  '33103': ["GFG02","Dark Gray","#515151"],
  '33500': ["GFG02","Green","#00ae42"],
  '33501': ["GFG02","Lime Green","#6ee53c"],
  '33502': ["GFG02","Forest Green","#39541a"],
  '33102': ["GFG02","Black","#000000"],
  '33801': ["GFG02","Peanut Brown","#875718"],
  '33200': ["GFG02","Red","#bc0900"],
  '33100': ["GFG02","White","#ffffff"],
  '33400': ["GFG02","Yellow","#ffd00b"],
  '33401': ["GFG02","Cream","#f9dfb9"],
  '51600': ["GFU00","Blue","#0072ce"],
  '51101': ["GFU00","Gray","#898d8d"],
  '51100': ["GFU00","Black","#101820"],
  '51200': ["GFU00","Red","#c8102e"],
  '51102': ["GFU00","White","#ffffff"],
  '51400': ["GFU00","Yellow","#f3e600"],
  '50101': ["GFU01","Black","#000000"],
  '50100': ["GFU01","White","#ffffff"],
  '53600': ["GFU02","Blue","#5898dd"],
  '53102': ["GFU02","Gray","#939393"],
  '53500': ["GFU02","Neon Green","#90ff1a"],
  '53101': ["GFU02","Black","#000000"],
  '53200': ["GFU02","Red","#ed0000"],
  '53100': ["GFU02","White","#ffffff"],
  '53400': ["GFU02","Yellow","#f9ef41"],
  '16100': ["GFA18","Black","#000000"],
  '16400': ["GFA18","Yellow","#efe255"],
  '16103': ["GFA18","White","#ffffff"],
  '16600': ["GFA18","Cyan","#4dafda"],
  '16200': ["GFA18","Red","#c6001a"],
  '16101': ["GFA18","Gray","#999d9d"],
  '13210': ["GFA17","Red","#b50011",0.5],
  '13211': ["GFA17","Cherry Pink","#f5b6cd",0.5],
  '13301': ["GFA17","Orange","#f74e02",0.5],
  '13410': ["GFA17","Mellow Yellow","#f5dbab",0.5],
  '13510': ["GFA17","Light Jade","#96d8af",0.5],
  '13610': ["GFA17","Ice Blue","#b8cde9",0.5],
  '13611': ["GFA17","Blue","#0047bb",0.5],
  '13612': ["GFA17","Teal","#009fa1",0.5],
  '13710': ["GFA17","Purple","#8344b0",0.5],
  '13711': ["GFA17","Lavender","#b8acd6",0.5],
  '51103': ["GFU03","Black","#000000"],
  '51105': ["GFU03","White","#ffffff"],
  '51305': ["GFU04","Neon Orange","#f68b1b"],
  '51500': ["GFU04","Light Cyan","#c3e2d6"],
  '12104': ["GFA10","Black","#000000"],
  '12105': ["GFA10","Gray","#afb1ae"],
  '12106': ["GFA10","Silver","#959698"],
  '12107': ["GFA10","White","#ffffff"],
  '12301': ["GFA10","Orange","#dc3a27"],
  '12401': ["GFA10","Yellow","#f4d53f"],
  '12601': ["GFA10","Cyan","#009bd8"],
  '13100': ["GFA02","Iron Gray Metallic","#43403d"],
  '13400': ["GFA02","Iridium Gold Metallic","#b39b84"],
  '13500': ["GFA02","Oxide Green Metallic","#1d7c6a"],
  '13600': ["GFA02","Cobalt Blue Metallic","#39699e"],
  '13800': ["GFA02","Copper Brown Metallic","#aa6443"],
  '16601': ["GFA18","Blue","#004ea8"],
  '16401': ["GFA18","Sunflower Yellow","#ffb549"],
  '16501': ["GFA18","Green","#00bb31"],
  '16301': ["GFA18","Orange","#ff671f"],
  '16700': ["GFA18","Matte Beige","#ecc3b2"],
  '16800': ["GFA18","Cocoa Brown","#745335"],
  '16102': ["GFA18","Dark Gray","#8c8b8c"],
  '51601': ["GFU03","Crystal Blue","#7eb4e1",0.5],
  '51106': ["GFU03","Quicksilver","#9ea2a2"],
  '51201': ["GFU04","Rose Beige/Flesh","#f3cfb2"],
  '51700': ["GFU03","Grape Jelly","#d6abff",0.5],
  '51107': ["GFU04","Black","#000000"],
  '51501': ["GFU04","Lime Green","#cdea80"],
  '51800': ["GFU03","Cocoa Brown","#5c4738"],
  '30105': ["GFG00","Black","#000000"],
  '30106': ["GFG00","White","#ffffff"],
  '30107': ["GFG00","Gray","#7f7e83"],
  '30402': ["GFG00","Yellow","#fce300"],
  '30201': ["GFG00","Red","#d6001c"],
  '30603': ["GFG00","Reflex Blue","#001489"],
  '30800': ["GFG00","Dark Brown","#4f2c1d"],
  '30502': ["GFG00","Green","#009639"],
  '30301': ["GFG00","Orange","#ff671f"],
  '30503': ["GFG00","Pine Green","#034638"],
  '30604': ["GFG00","Navy Blue","#0086d6"],
  '30108': ["GFG00","Misty Blue","#688197"],
  '30403': ["GFG00","Dark Beige","#dbc8b6"],
  '17100': ["GFA19","Pure White","#ffffff"],
  '17101': ["GFA19","Absolute Black","#000000"],
  '17200': ["GFA19","Milky Pink","#f7ced7"],
  '17600': ["GFA19","Baby Blue","#a4dbe8"],
  '17300': ["GFA19","Apricot","#ffb673"],
  '56100': ["GFU06","Black","#000000"],
  '30701': ["GFG00","Purple","#8a75d1"],
  '30404': ["GFG00","Sunflower Yellow","#ffb81c"],
  '30504': ["GFG00","Bright Green","#97d700"],
  '30702': ["GFG00","Hot Pink","#f277c6"],
  '35100': ["GFG03","White","#ffffff"],
  '35101': ["GFG03","Black","#000000"],
  '35500': ["GFG03","Lime","#c0df16"],
  '35102': ["GFG03","Gray","#7f7e83"],
  '35700': ["GFG03","Pink","#fabbcb"],
  '35600': ["GFG03","Baby Blue","#b9d9eb"],
  '35701': ["GFG03","Rose Beige","#f0bda5"],
  '35702': ["GFG03","Violet","#a7a4e0"],
  '35501': ["GFG03","Avocado Green","#bce194"],
  '35400': ["GFG03","Yellow","#ffd100"],
  '35602': ["GFG03","Dark Blue","#003087"],
  '35601': ["GFG03","Cyan","#00a9e0"],
  '35200': ["GFG03","Red","#d6001c"],
  '35300': ["GFG03","Orange","#ff671f"],
  '35603': ["GFG03","Turquoise","#00c7b1"],
  '35703': ["GFG03","Hot Pink","#ef4a81"],
  '35801': ["GFG03","Caramel","#bf9474"],
  '56400': ["GFU06","Lemon Yellow","#fbdb65"],
  '56401': ["GFU06","Dark Ivory","#f1e6b2"],
  '56500': ["GFU06","Dark Green","#617354"],
  '56501': ["GFU06","Grass Green","#7ccc6c"],
  '56300': ["GFU06","Mandarin Orange","#ffa06a"],
  '56700': ["GFU06","Purple","#ad96dc"],
  '56701': ["GFU06","Pink","#fabbcb"],
  '56200': ["GFU06","Red","#e4002b"],
  '56600': ["GFU06","Cyan","#00a3e1"],
  '18600': ["GFA20","Cyan","#0090da"],
  '18200': ["GFA20","Magenta","#e24585"],
  '18400': ["GFA20","Yellow","#fce300"],
  '18100': ["GFA20","White","#ffffff"],
  '18101': ["GFA20","Key","#000000"],
};
// the filament types each printer has a preset for
const PRINTER = {
  h3c: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA05","GFG01","GFB00","GFB01","GFC00","GFU06","GFU04","GFU03","GFU02","GFU00"],
  h2c: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU03","GFU02","GFU00","GFU01"],
  h2d: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU04","GFU03","GFU02","GFU00","GFU01"],
  h2s: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU04","GFU03","GFU02","GFU00","GFU01"],
  a2l: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFU03","GFU02","GFU00","GFU01"],
  x2d: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU03","GFU02","GFU00","GFU01"],
  a1: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU03","GFU02","GFU00","GFU01"],
  p2s: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU03","GFU02","GFU00","GFU01"],
  p3c: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA05","GFG01","GFB00","GFB01","GFC00","GFU06","GFU04","GFU03","GFU02","GFU00"],
  p1s: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU03","GFU02","GFU00","GFU01"],
  x1c: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU03","GFU02","GFU00","GFU01"],
  x1e: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU03","GFU02","GFU00","GFU01"],
  h2dp: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU04","GFU03","GFU02","GFU00","GFU01"],
  a1mini: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFU03","GFU02","GFU00","GFU01"],
  p1p: ["GFA00","GFA01","GFA10","GFA06","GFG02","GFG03","GFG00","GFA18","GFA19","GFA20","GFA17","GFA02","GFA07","GFA08","GFA15","GFA12","GFA16","GFA09","GFA05","GFG01","GFB00","GFB01","GFC00","GFU03","GFU02","GFU00","GFU01"],
};
const type = id => TYPES.find(t => t.id === id);
// one filament: {code, type (id), typeName, family, finish, name, hex, alpha, label: 'PLA Basic Cyan'}
const get = code => { const c = COLORS[code]; if (!c) return null; const t = type(c[0]); return { code, type: t.id, typeName: t.name, family: t.family, finish: t.finish, name: c[1], hex: c[2], alpha: c[3] || 1, label: `${t.name} ${c[1]}` }; };
const colorsOf = id => Object.keys(COLORS).filter(c => COLORS[c][0] === id).map(get);
// the types to offer on a printer, for the feet (soft) or for everything else
const typesFor = (bed, feet) => TYPES.filter(t => (t.family === 'TPU') === !!feet && (PRINTER[bed] || PRINTER.x1c).includes(t.id));
const has = (bed, id) => (PRINTER[bed] || PRINTER.x1c).includes(id);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const dist = (a, b) => { const [r, g, l] = rgb(a), [R, G, L] = rgb(b), m = (r + R) / 2; return (2 + m / 256) * (r - R) ** 2 + 4 * (g - G) ** 2 + (2 + (255 - m) / 256) * (l - L) ** 2; };
// the closest color among some types
const nearest = (hex, ids) => ids.flatMap(colorsOf).reduce((a, c) => a && dist(a.hex, hex) <= dist(c.hex, hex) ? a : c, null);
const api = { TYPES, COLORS, PRINTER, type, get, colorsOf, typesFor, has, nearest };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Filaments = api;
})(typeof self !== 'undefined' ? self : this);

},
"sharecode.js": function (module, exports, require) {
// A design as a short code of letters and digits, for the link behind "Share".
// RULE: OLD LINKS MUST OPEN FOREVER. The tables below are part of the code. Only ever add to the END of a table; never remove, reorder or
// change an entry, not even when the .scad, paint.js or filaments.js change. A setting that is missing here still travels, by its name.
// A different way of packing gets a new version character (the first character of the code); decode() must keep reading the old ones.
//
// Version 1: a list of [value, radix] steps folded into one big number (nothing is wasted on whole bits), written with 62 letters and digits,
// then two characters of checksum. An index into a table has a fixed radix and an escape for larger ones, so that tables can grow.
(function (root) {
'use strict';
const Bottoms = typeof module !== 'undefined' && module.exports ? require('./bottoms.js') : root.Bottoms, Things = typeof module !== 'undefined' && module.exports ? require('./things.js') : root.Things;
const USES = ['workshop','carry'];
const LOADS = ['light','medium','heavy','very_heavy'];
// One entry per brand of printers and filaments: [brand, its printers]. Its number is its place here.
const BRANDS = [
  ['Bambu Lab', ['h3c','h2d','h2dp','h2c','h2s','a2l','a1','p2s','p3c','x2d','p1s','p1p','x1','x1e','a1mini']],
];
// [setting, how its value is written]: 'yesno', 'text', 'heights' (of drawers), 'texts' (labels), 'layouts' (compartments), 'things' (bins, things.js), 'things1' (those of one drawer), a list of options, or {from, step} for a number.
// The first 14 take the least room.
const SETTINGS = [
  ['grid_width', { from: 0, step: 1 }],
  ['grid_depth', { from: 0, step: 1 }],
  ['num_drawers', { from: 0, step: 1 }],
  ['bin_units', { from: 0, step: 1 }],
  ['drawer_bin_units', 'heights'],
  ['label_texts', 'texts'],
  ['handle_style', ['original','flip_pull','none']],
  ['covered_drawers', 'yesno'],
  ['safe_edges', 'yesno'],
  ['drawer_lock', ['none','blade']],
  ['carry_handle', 'yesno'],
  ['feet', 'yesno'],
  ['label_holder', 'yesno'],
  ['joint_marks', ['engraved','color']],
  ['bin_stacking_lip', 'yesno'],
  ['bin_headroom', { from: 0, step: 0.01 }],
  ['drawer_face_clearance', { from: 0, step: 0.1 }],
  ['cover_gap', { from: 0, step: 0.1 }],
  ['wall_thickness', { from: 0, step: 0.1 }],
  ['rail_thickness', { from: 0, step: 0.1 }],
  ['face_thickness', { from: 0, step: 0.1 }],
  ['face_skin', { from: 0, step: 0.1 }],
  ['face_chamfer', { from: 0, step: 0.01 }],
  ['face_back_round', { from: 0, step: 0.01 }],
  ['panel_thickness', { from: 0, step: 0.1 }],
  ['drawer_back_thickness', { from: 0, step: 0.1 }],
  ['grid_extra_thickness', { from: 0, step: 1 }],
  ['open_pockets', 'yesno'],
  ['slider_thickness', { from: 0, step: 0.1 }],
  ['slide_gap', { from: 0, step: 0.01 }],
  ['groove_depth', { from: 0, step: 0.01 }],
  ['groove_lip', { from: 0, step: 0.01 }],
  ['groove_undercut', { from: 0, step: 0.01 }],
  ['groove_lead_in', { from: 0, step: 1 }],
  ['slide_max_width', { from: 0, step: 0.01 }],
  ['panel_overhang', { from: 0, step: 0.1 }],
  ['lighten_panels', 'yesno'],
  ['panel_edge_round', { from: 0, step: 0.01 }],
  ['panel_edge_chamfer', { from: 0, step: 0.01 }],
  ['safe_corner_r', { from: 0, step: 0.1 }],
  ['safe_edge_r', { from: 0, step: 0.01 }],
  ['assembly_marks', 'yesno'],
  ['joint_dots', 'yesno'],
  ['foolproof', 'yesno'],
  ['fit', { from: 0, step: 0.01 }],
  ['socket_fit', { from: 0, step: 0.01 }],
  ['socket_taper', 'yesno'],
  ['xc_post', { from: 0, step: 0.01 }],
  ['xc_kind', 'text'],
  ['xc_own', { from: 0, step: 0.01 }],
  ['xc_strain', { from: 0, step: 0.001 }],
  ['pk_on', 'yesno'],
  ['pk_f', 'json'],
  ['pk_g', { from: 0, step: 0.01 }],
  ['pk_w', 'json'],
  ['pk_v', 'json'],
  ['pk_e', { from: 0, step: 0.01 }],
  ['handle_width', { from: 0, step: 1 }],
  ['handle_projection', { from: 0, step: 0.1 }],
  ['handle_flip_fit', { from: 0, step: 0.01 }],
  ['label_style', ['raised','engraved','blank']],
  ['label_font', 'text'],
  ['label_font_size', { from: 0, step: 0.1 }],
  ['label_width', { from: 0, step: 1 }],
  ['label_height', { from: 0, step: 0.1 }],
  ['label_position', ['auto','center','left','right']],
  ['label_thickness', { from: 0, step: 0.1 }],
  ['label_text_depth', { from: 0, step: 0.1 }],
  ['label_detent', { from: 0, step: 0.1 }],
  ['feet_style', ['push_in','printed','solid']],
  ['foot_shape', ['round','square','bar','L']],
  ['foot_d', { from: 0, step: 0.1 }],
  ['foot_w', { from: 0, step: 0.1 }],
  ['foot_len', { from: 0, step: 1 }],
  ['foot_protrude', { from: 0, step: 0.1 }],
  ['foot_fit', { from: 0, step: 0.01 }],
  ['foot_dimples', 'yesno'],
  ['foot_snap', { from: 0, step: 0.01 }],
  ['foot_print_gap', { from: 0, step: 0.01 }],
  ['lock_marks', ['engraved','inlay','none']],
  ['lock_marks_style', ['padlocks','words']],
  ['lock_marks_place', ['top','front']],
  ['lock_marks_depth', { from: 0, step: 0.1 }],
  ['lock_slot_floor_gap', { from: 0, step: 0.01 }],
  ['lock_slot_roof_gap', { from: 0, step: 0.01 }],
  ['carry_handle_width', { from: 0, step: 1 }],
  ['carry_handle_clearance', { from: 0, step: 1 }],
  ['carry_handle_grip_w', { from: 0, step: 1 }],
  ['carry_handle_thickness', { from: 0, step: 0.1 }],
  ['carry_handle_pin', ['printed dowel','M3 screw','M4 screw','3 mm rod','2 mm rod','1.75 filament']],
  ['carry_handle_dowel_fit', { from: 0, step: 0.01 }],
  ['carry_handle_pin_lock', ['snap','thread']],
  ['carry_handle_floor', { from: 0, step: 0.1 }],
  ['carry_handle_reinforce', 'yesno'],
  ['carry_handle_stack_slot', 'yesno'],
  ['sbs_enable', 'yesno'],
  ['sbs_top_keys', 'yesno'],
  ['sbs_bottom_keys', 'yesno'],
  ['sbs_mid_keys', 'yesno'],
  ['sbs_key_len', { from: 0, step: 1 }],
  ['sbs_key_neck', { from: 0, step: 0.1 }],
  ['sbs_key_end', { from: 0, step: 0.1 }],
  ['sbs_key_t', { from: 0, step: 0.1 }],
  ['sbs_fit', { from: 0, step: 0.01 }],
  ['sbs_recess', { from: 0, step: 0.1 }],
  ['sbs_pry_notch', 'yesno'],
  ['sbs_tall', 'yesno'],
  ['sbs_tall_lead', { from: 0, step: 0.01 }],
  ['sbs_tall_clear', { from: 0, step: 0.1 }],
  ['sbs_tall_light', 'yesno'],
  ['ts_press_f', { from: 0, step: 0.01 }],
  ['ts_press_b', { from: 0, step: 0.01 }],
  ['ts_hide', 'yesno'],
  ['ts_round', { from: 0, step: 0.01 }],
  ['ts_crown', { from: 0, step: 0.01 }],
  ['ts_fillet', { from: 0, step: 0.01 }],
  ['ts_cl', { from: 0, step: 0.01 }],
  ['ts_abut', { from: 0, step: 0.01 }],
  ['ts_far', { from: 0, step: 0.01 }],
  ['sk_head', 'yesno'],
  ['sk_toe', { from: 0, step: 0.01 }],
  ['sk_toe_t', { from: 0, step: 0.01 }],
  ['sk_len', { from: 0, step: 0.01 }],
  ['sk_shelf', { from: 0, step: 0.01 }],
  ['sk_tail', { from: 0, step: 0.01 }],
  ['sk_gap', { from: 0, step: 0.01 }],
  ['sk_two', 'yesno'],
  ['wl_font', 'text'],
  ['wl_N', { from: 0, step: 0.01 }],
  ['wl_R', { from: 0, step: 0.01 }],
  ['wl_H', { from: 0, step: 0.01 }],
  ['wl_S', { from: 0, step: 0.01 }],
  ['wl_track', { from: 0, step: 0.01 }],
  ['wl_pitch', { from: 0, step: 0.01 }],
  ['wl_bold', { from: 0, step: 0.01 }],
  ['wl_line', 'json'],
  ['wl_front', { from: 0, step: 0.01 }],
  ['wl_margin', { from: 0, step: 0.01 }],
  ['wl_clear', { from: 0, step: 0.01 }],
  ['wl_gap', { from: 0, step: 0.01 }],
  ['lv_final', 'text'],
  ['lv_deep', { from: 0, step: 0.01 }],
  ['lv_max', { from: 0, step: 0.01 }],
  ['lv_aw', { from: 0, step: 0.01 }],
  ['gb_st', { from: 0, step: 0.01 }],
  ['gb_g', { from: 0, step: 0.01 }],
  ['gb_m', { from: 0, step: 0.01 }],
  ['gb_sq', { from: 0, step: 0.01 }],
  ['kc_on', 'yesno'],
  ['xw_sk', { from: 0, step: 0.01 }],
  ['xw_skin', { from: 0, step: 0.01 }],
  ['xw_yb', { from: 0, step: 0.01 }],
  ['xw_fg', { from: 0, step: 0.01 }],
  ['xw_end', { from: 0, step: 0.01 }],
  ['xw_droop', { from: 0, step: 0.01 }],
  ['xc_deep', { from: 0, step: 0.01 }],
  ['xt_on', 'yesno'],
  ['xj_d', { from: 0, step: 0.01 }],
  ['xj_w', { from: 0, step: 0.01 }],
  ['xd_e', { from: 0, step: 0.01 }],
  ['xd_sink', { from: 0, step: 0.01 }],
  ['xd_air', { from: 0, step: 0.01 }],
  ['xd_droop', { from: 0, step: 0.01 }],
  ['xk_kr', { from: 0, step: 0.01 }],
  ['xk_kw', { from: 0, step: 0.01 }],
  ['pk', 'yesno'],
  ['kp_sh', { from: 0, step: 0.01 }],
  ['kp_sn', { from: 0, step: 0.01 }],
  ['xa_play', { from: 0, step: 0.001 }],
  ['xa_sq', { from: 0, step: 0.01 }],
  ['xa_ribs', 'yesno'],
  ['xa_fit', { from: 0, step: 0.01 }],
  ['xa_p0', { from: 0, step: 0.01 }],
  ['xa_dn', 'json'],
  ['xa_X', { from: 0, step: 0.01 }],
  ['xa_rg', { from: 0, step: 0.01 }],
  ['lever_marks', ['follow','color','none']],
  ['low_drawers', 'yesno'],
  ['closed_floor', 'yesno'],
  // 25 December: thin and slim drawers, drawers without sliders, bottoms, a handle for each drawer. (each: a list, one of these for every drawer; empty: as the cabinet)
  ['drawer_bin_units', { units: ['one layer','slim'] }],                 // (used when a height is not a number: a list of numbers goes by the entry further up)
  ['drawer_slides', ['sliders','simple']],
  ['drawer_slides_each', { each: ['sliders','simple'] }],
  ['simple_stop', 'yesno'],
  ['drawer_bottom', ['gridfinity','flat','pencils','thin_markers','markers','pens','dividers','things']],
  ['drawer_bottoms', { each: ['gridfinity','flat','pencils','thin_markers','markers','pens','dividers','things'] }],
  ['divider_layouts', 'layouts'],
  ['divider_height', { from: 0, step: 1 }],
  ['divider_scoops', 'yesno'],
  ['flat_floor_thickness', { from: 0, step: 0.2 }],
  ['handle_style_each', { each: ['original','flip_pull','none'] }],
  ['one_layer_groove', ['round','ridges']],
  // the larger drawers without sliders in one or two pieces (Drawers.BUILDS)
  ['simple_drawer_build', ['body_front','one_piece','parts']],
  ['wall_takes_both', 'yesno'],
  // the choices that are not test-printed yet
  ['firm_corners', 'yesno'],
  ['one_layer_pull', ['columns','push_button']],
  ['one_layer_stop', 'yesno'],
  ['one_layer_keys', 'yesno'],
  ['stack_any', 'yesno'],
  ['bottom_edge_closed', 'yesno'],
  ['front_side_gap', { from: 0, step: 0.1 }],
  ['back_code', ['none','link','code']],
  // bins (things.js)
  ['drawer_things', 'things'],
  ['bin_label_style', ['raised','engraved','color','click','none']],
  ['only_bins', 'yesno'],
  ['own_drawer_width', { from: 0, step: 1 }],
  ['own_drawer_depth', { from: 0, step: 1 }],
  ['own_drawer_things', 'things1'],
];
// where a filament can be set (paint.js); the first 14 take the least room
const PLACES = [
  'body.cabinet', 'body.drawer', 'body.slider', 'body.label', 'body.handles', 'body.carry_handle', 'body.ch_dowel', 'body.lock_bar', 'body.lock_portal',
  'body.feet', 'body.joining', 'text.all', 'text.cabinet', 'text.drawer', 'text.slider', 'text.label', 'text.lock_bar', 'piece.cabinet_side_left.body',
  'piece.cabinet_side_left.text', 'piece.cabinet_side_right.body', 'piece.cabinet_side_right.text', 'piece.cabinet_top.body', 'piece.cabinet_top.text',
  'piece.cabinet_bottom.body', 'piece.cabinet_bottom.text', 'piece.cabinet_back.body', 'piece.cabinet_back.text', 'piece.drawer_face.body',
  'piece.drawer_face.text', 'piece.drawer_side_left.body', 'piece.drawer_side_left.text', 'piece.drawer_side_right.body',
  'piece.drawer_side_right.text', 'piece.drawer_back.body', 'piece.drawer_back.text', 'piece.drawer_floor.body', 'piece.drawer_floor.text',
  'piece.slider_left.body', 'piece.slider_left.text', 'piece.slider_right.body', 'piece.slider_right.text', 'piece.labels.body', 'piece.labels.text',
  'piece.handles.body', 'piece.carry_handle.body', 'piece.ch_dowel.body', 'piece.lock_bar.body', 'piece.lock_bar.text', 'piece.lock_portal.body',
  'piece.feet.body', 'piece.joining.body', 'piece.drawer_face_0.body', 'piece.drawer_face_0.text', 'piece.drawer_face_1.body',
  'piece.drawer_face_1.text', 'piece.drawer_face_2.body', 'piece.drawer_face_2.text', 'piece.drawer_face_3.body', 'piece.drawer_face_3.text',
  'piece.drawer_face_4.body', 'piece.drawer_face_4.text', 'piece.drawer_face_5.body', 'piece.drawer_face_5.text', 'piece.drawer_face_6.body',
  'piece.drawer_face_6.text', 'piece.drawer_face_7.body', 'piece.drawer_face_7.text',
  'use.all', 'use.slider', 'use.cabinet', 'use.lock_bar', 'piece.slider_left.use', 'piece.slider_right.use', 'piece.cabinet_top.use', 'piece.lock_bar.use',
  // 25 December, later: the 9th to the 28th drawer
  'piece.drawer_face_8.body', 'piece.drawer_face_8.text', 'piece.drawer_face_9.body', 'piece.drawer_face_9.text', 'piece.drawer_face_10.body', 'piece.drawer_face_10.text', 'piece.drawer_face_11.body', 'piece.drawer_face_11.text',
  'piece.drawer_face_12.body', 'piece.drawer_face_12.text', 'piece.drawer_face_13.body', 'piece.drawer_face_13.text', 'piece.drawer_face_14.body', 'piece.drawer_face_14.text', 'piece.drawer_face_15.body', 'piece.drawer_face_15.text',
  'piece.drawer_face_16.body', 'piece.drawer_face_16.text', 'piece.drawer_face_17.body', 'piece.drawer_face_17.text', 'piece.drawer_face_18.body', 'piece.drawer_face_18.text', 'piece.drawer_face_19.body', 'piece.drawer_face_19.text',
  'piece.drawer_face_20.body', 'piece.drawer_face_20.text', 'piece.drawer_face_21.body', 'piece.drawer_face_21.text', 'piece.drawer_face_22.body', 'piece.drawer_face_22.text', 'piece.drawer_face_23.body', 'piece.drawer_face_23.text',
  'piece.drawer_face_24.body', 'piece.drawer_face_24.text', 'piece.drawer_face_25.body', 'piece.drawer_face_25.text', 'piece.drawer_face_26.body', 'piece.drawer_face_26.text', 'piece.drawer_face_27.body', 'piece.drawer_face_27.text',
  'piece.drawer_body.body', 'piece.drawer_body.use', 'use.drawer',            // simple drawers in one or two pieces
  'body.bins', 'text.bins', 'piece.bins.body', 'piece.bins.text',      // bins
];
// product codes per brand, in the order of BRANDS
const FILAMENTS = [(
  '10100 10101 10102 10103 10104 10105 10200 10201 10202 10203 10204 10205 10300 10301 10400 10401 10402 10501 10502 10503 10601 10602 10603 10604 ' +
  '10605 10700 10701 10800 10801 10802 11100 11101 11102 11103 11104 11200 11201 11202 11203 11204 11300 11400 11401 11500 11501 11502 11600 11601 ' +
  '11602 11603 11700 11800 11801 11802 11803 12100 12101 12102 12103 12104 12105 12106 12107 12200 12300 12301 12400 12401 12500 12600 12601 12700 ' +
  '13100 13101 13102 13103 13104 13105 13106 13107 13108 13109 13110 13200 13201 13202 13203 13204 13205 13206 13207 13210 13211 13300 13301 13400 ' +
  '13401 13402 13403 13404 13405 13410 13500 13501 13502 13503 13504 13505 13506 13507 13510 13600 13601 13602 13603 13604 13610 13611 13612 13700 ' +
  '13701 13702 13710 13711 13800 13801 15200 15300 15400 15500 15600 16100 16101 16102 16103 16200 16301 16400 16401 16501 16600 16601 16700 16800 ' +
  '17100 17101 17200 17300 17600 18100 18101 18200 18400 18600 30105 30106 30107 30108 30201 30301 30402 30403 30404 30502 30503 30504 30603 30604 ' +
  '30701 30702 30800 32100 32101 32200 32300 32500 32501 32600 32700 32800 33100 33101 33102 33103 33200 33300 33400 33401 33500 33501 33502 33600 ' +
  '33601 33801 35100 35101 35102 35200 35300 35400 35500 35501 35600 35601 35602 35603 35700 35701 35702 35703 35801 40100 40101 40102 40200 40300 ' +
  '40400 40401 40402 40500 40501 40502 40600 40601 40602 40700 40701 45100 45101 45102 45200 45500 45600 50100 50101 51100 51101 51102 51103 51105 ' +
  '51106 51107 51200 51201 51305 51400 51500 51501 51600 51601 51700 51800 53100 53101 53102 53200 53400 53500 53600 56100 56200 56300 56400 56401 ' +
  '56500 56501 56600 56700 56701 60100 60101 60102 60103'
).split(' ')];
// words people write on drawers, in small letters
const WORDS = [
  'screws', 'nuts', 'bolts', 'washers', 'springs', 'nails', 'bits', 'drill bits', 'tools', 'anchors', 'hooks', 'magnets', 'wires', 'cables',
  'batteries', 'fuses', 'resistors', 'capacitors', 'leds', 'diodes', 'transistors', 'sensors', 'switches', 'connectors', 'terminals', 'adapters',
  'chargers', 'usb', 'pencils', 'pens', 'markers', 'crayons', 'erasers', 'paint', 'brushes', 'glue', 'tape', 'scissors', 'paper', 'stickers', 'stamps',
  'beads', 'buttons', 'thread', 'needles', 'yarn', 'ribbon', 'fabric', 'pins', 'clips', 'paper clips', 'rubber bands', 'staples', 'keys', 'coins',
  'cards', 'dice', 'games', 'toys', 'lego', 'bricks', 'cars', 'dolls', 'puzzles', 'wrenches', 'sockets', 'pliers', 'screwdrivers', 'hex keys', 'files',
  'blades', 'knives', 'sandpaper', 'clamps', 'rulers', 'calipers', 'tweezers', 'solder', 'heat shrink', 'zip ties', 'velcro', 'hinges', 'brackets',
  'fittings', 'o-rings', 'bearings', 'rods', 'tubes', 'hoses', 'valves', 'nozzles', 'filament', 'inserts', 'heat inserts', 'standoffs', 'spacers',
  'wood screws', 'machine screws', 'wall anchors', 'lock nuts', 'small', 'medium', 'large', 'misc', 'other', 'spare parts', 'parts', 'office', 'craft',
  'crafts', 'art', 'art supplies', 'sewing', 'jewelry', 'makeup', 'hair', 'first aid', 'medicine', 'bandages', 'snacks', 'candy', 'tea', 'coffee',
  'spices', 'seeds', 'garden', 'fishing', 'lures', 'bike', 'car', 'camera', 'lenses', 'memory cards', 'sd cards', 'headphones', 'remotes',
  'flashlights', 'lights', 'bulbs', 'electronics', 'arduino', 'raspberry pi', 'motors', 'servos', 'boards', 'modules', 'relays', 'wheels', 'gears',
  'belts', 'pulleys', 'oil', 'cleaning', 'cloths', 'gloves', 'masks', 'glasses', 'watches', 'rings', 'earrings', 'necklaces', 'treasure', 'treasures',
  'rocks', 'shells', 'crystals', 'cars and trucks', 'animals', 'dinosaurs', 'figures', 'mini figures', 'chalk', 'glitter', 'clay', 'play dough',
  'colored pencils', 'colors', 'watercolors', 'gems', 'sequins', 'feathers', 'pom poms', 'pipe cleaners', 'googly eyes', 'my cabinet', 'cabinet',
  'toolbox', 'workshop', 'mom', 'dad', 'kids', 'm2', 'm2.5', 'm3', 'm4', 'm5', 'm6', 'm8', 'm10', 'm3 screws', 'm4 screws', 'm5 screws', 'm3 nuts',
  'm4 nuts', 'm5 nuts',
];
// Settings the page chooses by itself (fit.js); a link always carries what they were.
const AUTO = ['handle_style','covered_drawers','safe_edges','drawer_lock','carry_handle','feet_style','foot_shape','joint_marks','lock_marks','grid_extra_thickness','open_pockets','lever_marks','low_drawers','closed_floor','flat_floor_thickness'];
// The defaults of what one sees, by the time the link was made: a design comes back as it was even if a default has changed since.
// When a default in the .scad or a color in paint.js changes, add a new table at the end (build.sh asks for it). auto: how many of AUTO.
// Not here: fit and joint values. Those follow today's parts.
const DEFAULTS = [
  { auto: 11,
    settings: { grid_width: 4, grid_depth: 4, num_drawers: 3, bin_units: 6, drawer_bin_units: [], label_texts: ['Screws','Nuts','Washers'],
      feet: true, label_holder: true, bin_stacking_lip: true, bin_headroom: 2.35, drawer_face_clearance: 2.5, cover_gap: 1, wall_thickness: 7.5,
      rail_thickness: 0, face_thickness: 0, face_skin: 1.4, face_chamfer: 2, face_back_round: 2, panel_thickness: 0, drawer_back_thickness: 0,
      panel_overhang: 0, lighten_panels: true, panel_edge_round: 1, panel_edge_chamfer: 0.75, safe_corner_r: 6, safe_edge_r: 2.5,
      assembly_marks: true, handle_width: 0, handle_projection: 0, label_style: 'raised', label_font: 'Liberation Sans:style=Bold',
      label_font_size: 0, label_width: 72, label_height: 12, label_position: 'auto', label_thickness: 1.6, label_text_depth: 0.6,
      foot_d: 11, foot_w: 0, foot_len: 40, foot_protrude: 1.6, foot_dimples: true, lock_marks_style: 'padlocks', lock_marks_place: 'top',
      lock_marks_depth: 0.6, carry_handle_width: 0, carry_handle_clearance: 50, carry_handle_grip_w: 32, carry_handle_thickness: 0,
      carry_handle_pin: 'printed dowel', carry_handle_pin_lock: 'snap', carry_handle_floor: 2, carry_handle_reinforce: true, carry_handle_stack_slot: false,
      sbs_enable: true, sbs_tall: false },
    body: { cabinet: '10105', drawer: '10604', slider: '10104', label: '10100', handles: '10604', carry_handle: '10301', ch_dowel: '10102', lock_bar: '10200', lock_portal: '10402', joining: '10401' }, text: '10100' },
];
DEFAULTS.push({ ...DEFAULTS[0], auto: 12 });            // 24 December, evening: the levers' color can be automatic
DEFAULTS.push({ ...DEFAULTS[0], auto: 14 });            // and so can the lower drawer walls and the closed floor
DEFAULTS.push({ ...DEFAULTS[0], auto: 15,               // 25 December: a flat floor's thickness too; and the new choices of every drawer
  settings: { ...DEFAULTS[0].settings, drawer_slides: 'sliders', drawer_slides_each: [], simple_stop: true, drawer_bottom: 'gridfinity', drawer_bottoms: [], divider_layouts: [], divider_height: 0, divider_scoops: true, handle_style_each: [], one_layer_groove: 'round' } });
// 25 December, later: simple drawers are a body and a front. Links from before do not say how theirs were made, so they get today's way (five parts were the only one then)
DEFAULTS.push({ ...DEFAULTS[3], settings: { ...DEFAULTS[3].settings, simple_drawer_build: 'body_front', wall_takes_both: true } });
DEFAULTS.push({ ...DEFAULTS[4], settings: { ...DEFAULTS[4].settings, firm_corners: false, one_layer_pull: 'columns', one_layer_stop: false, one_layer_keys: false } });
// 25 December, evening: which feet a printer starts with (design.js: OLD_FEET). The feet are always in a link; this table only says that it is a new one
DEFAULTS.push({ ...DEFAULTS[5] });
// 26 December: the choice to stack on any cabinet of its size
DEFAULTS.push({ ...DEFAULTS[6], settings: { ...DEFAULTS[6].settings, stack_any: false } });
// ... and the lowest cabinet's front edge without a notch
DEFAULTS.push({ ...DEFAULTS[7], settings: { ...DEFAULTS[7].settings, bottom_edge_closed: false } });
// ... and drawer fronts that leave room for a cabinet beside them
DEFAULTS.push({ ...DEFAULTS[8], settings: { ...DEFAULTS[8].settings, front_side_gap: 0 } });
// ... and nothing on the outside of the back
DEFAULTS.push({ ...DEFAULTS[9], settings: { ...DEFAULTS[9].settings, back_code: 'none' } });
// ... and bins
DEFAULTS.push({ ...DEFAULTS[10], settings: { ...DEFAULTS[10].settings, drawer_things: [], bin_label_style: 'raised', only_bins: false, own_drawer_width: 8, own_drawer_depth: 10, own_drawer_things: [] }, body: { ...DEFAULTS[10].body, bins: '10104' } });
const SIGNS = 'abcdefghijklmnopqrstuvwxyz0123456789 -&.';              // most labels need no other
const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const COMMON = 14, LONGEST = 6000, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const bad = () => { throw new Error('damaged'); };
const late = () => { throw new Error('newer'); };          // the checksum is right, so a table entry we do not have comes from a later page

// ---- writing: steps are collected, then folded from the last to the first, so that reading starts with the first
function writer() {
  const steps = [];
  const put = (v, r) => { steps.push([v, r]); };
  // a whole number of any size, one step if it is below r - 1
  const num = (v, r) => { while (v >= r - 1) { put(r - 1, r); v -= r - 1; r *= 4; } put(v, r); };
  function text(t) {
    const low = t.toLowerCase(), first = low.charAt(0).toUpperCase() + low.slice(1), kase = [first, low, t.toUpperCase(), low.replace(/(^| )[a-z]/g, c => c.toUpperCase())].indexOf(t);
    if (!t) return put(0, 5);
    if (kase >= 0 && WORDS.includes(low)) { put(1, 5); put(kase, 4); return num(WORDS.indexOf(low), 256); }
    if (kase >= 0 && [...low].every(c => SIGNS.includes(c))) { put(2, 5); put(kase, 4); num(low.length, 16); for (const c of low) put(SIGNS.indexOf(c), 40); return undefined; }
    if (/^[\x20-\x7e]*$/.test(t)) { put(3, 5); num(t.length, 16); for (const c of t) put(c.charCodeAt(0) - 32, 95); return undefined; }
    const b = new TextEncoder().encode(t);
    put(4, 5); num(b.length, 16); for (const x of b) put(x, 256);
    return undefined;
  }
  // (folded in halves: quick for long ones too)
  const fold = (a, b) => { if (b - a > 24) { const m = (a + b) >> 1, [n, r] = fold(a, m), [o, q] = fold(m, b); return [n + r * o, r * q]; } let n = 0n, r = 1n; for (let i = b - 1; i >= a; i--) { const R = BigInt(steps[i][1]); n = n * R + BigInt(steps[i][0]); r *= R; } return [n, r]; };
  return { put, num, text, steps, done: () => fold(0, steps.length)[0] };
}
function reader(n) {
  const get = r => { const R = BigInt(r), v = Number(n % R); n /= R; return v; };
  const num = r => { let v = 0; for (;;) { const d = get(r); v += d; if (d < r - 1) return v; r *= 4; if (r > 1e7) bad(); } };
  const count = (r, most) => { const c = num(r); return c > most ? bad() : c; };
  const cased = (t, k) => k === 0 ? t.charAt(0).toUpperCase() + t.slice(1) : k === 1 ? t : k === 2 ? t.toUpperCase() : t.replace(/(^| )[a-z]/g, c => c.toUpperCase());
  function text() {
    const how = get(5);
    if (!how) return '';
    if (how === 1) { const k = get(4), w = WORDS[num(256)]; return w === undefined ? late() : cased(w, k); }
    const k = how === 2 ? get(4) : 0, len = count(16, 2000);
    if (how === 2) return cased(Array.from({ length: len }, () => SIGNS[get(40)]).join(''), k);
    if (how === 3) return Array.from({ length: len }, () => String.fromCharCode(32 + get(95))).join('');
    return new TextDecoder().decode(Uint8Array.from({ length: len }, () => get(256)));
  }
  return { get, num, count, text, end: () => n === 0n };
}

// ---- one setting; false: it does not fit its table and goes by name
const tidy = v => Math.round(v * 1e6) / 1e6, whole = v => Number.isInteger(v) && v >= 0 && v < 1e5;
const steps = (how, v) => { const k = Math.round((v - how.from) / how.step); return typeof v === 'number' && whole(k) && tidy(how.from + k * how.step) === v ? k : -1; };
function fits(how, v) {
  if (how === 'yesno') return typeof v === 'boolean';
  if (how === 'text') return typeof v === 'string' && v.length < 200;
  if (how === 'heights') return Array.isArray(v) && v.length < 30 && v.every(x => whole(x) && x >= 4);
  if (how === 'texts') return Array.isArray(v) && v.length < 30 && v.every(x => typeof x === 'string' && x.length < 200);
  if (how === 'layouts') return Bottoms.fitsLayouts(v);
  if (how === 'things') return Things.fitsThings(v);
  if (how === 'things1') return Things.fitsThings([v]);      // the bins of one drawer
  if (Array.isArray(how)) return how.includes(v);
  if (how.each) return Array.isArray(v) && v.length < 30 && v.every(x => x === '' || how.each.includes(x));
  if (how.units) return Array.isArray(v) && v.length < 30 && v.every(x => how.units.includes(x) || (whole(x) && x >= 4));
  return typeof how === 'object' && steps(how, v) >= 0;
}
function putValue(w, how, v) {
  if (how === 'yesno') w.put(v ? 1 : 0, 2);
  else if (how === 'text') w.text(v);
  else if (how === 'heights') { w.num(v.length, 8); for (const x of v) w.num(x - 4, 8); }
  else if (how === 'texts') { w.num(v.length, 8); for (const x of v) w.text(x); }
  else if (how === 'layouts') Bottoms.putLayouts(w, v);
  else if (how === 'things') Things.putThings(w, v);
  else if (how === 'things1') Things.putThings(w, [v]);
  else if (Array.isArray(how)) w.num(how.indexOf(v), 6);
  else if (how.each) { w.num(v.length, 8); for (const x of v) w.num(how.each.indexOf(x) + 1, 8); }
  else if (how.units) { w.num(v.length, 8); for (const x of v) { const i = how.units.indexOf(x); w.put(i < 0 ? 0 : 1, 2); if (i < 0) w.num(x - 4, 8); else w.num(i, 4); } }
  else w.num(steps(how, v), 16);
}
function getValue(r, how) {
  if (how === 'yesno') return r.get(2) === 1;
  if (how === 'text') return r.text();
  if (how === 'heights') return Array.from({ length: r.count(8, 30) }, () => r.num(8) + 4);
  if (how === 'texts') return Array.from({ length: r.count(8, 30) }, () => r.text());
  if (how === 'layouts') return Bottoms.getLayouts(r);
  if (how === 'things') return Things.getThings(r);
  if (how === 'things1') return Things.getThings(r)[0] || [];
  if (Array.isArray(how)) { const i = r.num(6); return i < how.length ? how[i] : late(); }
  if (how.each) return Array.from({ length: r.count(8, 30) }, () => { const i = r.num(8); return i === 0 ? '' : how.each[i - 1] || late(); });
  if (how.units) return Array.from({ length: r.count(8, 30) }, () => r.get(2) ? how.units[r.num(4)] || late() : r.num(8) + 4);
  return tidy(how.from + r.num(16) * how.step);
}
// an entry of a table: 0 ends the list, 1 to 14 the first entries, 15 the others; the last index of all: by name
const putIndex = (w, i) => { if (i < COMMON) w.put(i + 1, 16); else { w.put(15, 16); w.num(i - COMMON, 128); } };
const sorted = o => Object.entries(o || {}).sort((a, b) => a[0] < b[0] ? -1 : 1);      // equal designs get equal codes
const NAMED = 100000, ELSEWHERE = 100001;       // instead of a filament's index: its product code follows, or another brand and the index there

const check = s => { let h = 7; for (const c of s) h = (h * 131 + c.charCodeAt(0)) % 3844; return B62[Math.floor(h / 62)] + B62[h % 62]; };

// design: a design object (design.js) with who: { v, defaults, auto, name, who, use, load, bed (a printer's key in fit.js, or null: not chosen), join, params: {setting: value}, paint: {body, text, piece} (paint.js) }
function said(d) {
  const w = writer(), at = (t, v) => Math.max(0, t.indexOf(v));
  const brand = Math.max(0, BRANDS.findIndex(x => x[1].includes(d.bed)));      // the printer's, and that of most filaments
  w.num(brand, 4); w.num(d.bed ? BRANDS[brand][1].indexOf(d.bed) + 1 : 0, 24); w.num(at(USES, d.use), 4); w.num(at(LOADS, d.load), 6); w.put(d.join ? 1 : 0, 2);
  w.text(d.name || ''); w.text(d.who || '');
  const which = d.defaults === undefined ? DEFAULTS.length - 1 : d.defaults, all = { ...d.params };
  w.num(which, 4);
  for (const k of AUTO.slice(0, DEFAULTS[which].auto)) {      // (a value that does not fit its table goes with the settings, as if it had been set)
    const v = (d.auto || {})[k], how = SETTINGS.find(s => s[0] === k)[1], ok = v !== undefined && fits(how, v);
    w.put(ok ? 1 : 0, 2); if (ok) putValue(w, how, v); else if (v !== undefined && !(k in all)) all[k] = v;
  }
  const named = [];
  for (const [k, v] of sorted(all)) {
    const i = SETTINGS.findIndex(s => s[0] === k && fits(s[1], v));      // (a name may stand there twice: the later one can say more)
    if (i < 0) named.push([k, v]); else { putIndex(w, i); putValue(w, SETTINGS[i][1], v); }
  }
  w.put(0, 16);
  w.num(named.length, 3); for (const [k, v] of named) { w.text(k); w.text(JSON.stringify(v)); }
  const used = [], color = c => {               // a filament used before costs next to nothing
    const u = used.indexOf(c); w.put(u + 1, used.length + 1); if (u >= 0) return;
    used.push(c); const i = FILAMENTS[brand].indexOf(c), o = FILAMENTS.findIndex(x => x.includes(c));
    if (i >= 0) w.num(i, 512); else if (o >= 0) { w.num(ELSEWHERE, 512); w.num(o, 4); w.num(FILAMENTS[o].indexOf(c), 512); } else { w.num(NAMED, 512); w.text(c); }
  };
  const p = d.paint || {}, set = [];
  for (const k of ['body', 'text', 'use']) for (const [g, c] of sorted(p[k])) set.push([`${k}.${g}`, c]);
  for (const [g, q] of sorted(p.piece)) for (const [k, c] of sorted(q)) set.push([`piece.${g}.${k}`, c]);
  const known = set.filter(([k]) => PLACES.includes(k)), rest = set.filter(([k]) => !PLACES.includes(k));
  for (const [k, c] of known) { putIndex(w, PLACES.indexOf(k)); color(c); }
  w.put(0, 16);
  w.num(rest.length, 3); for (const [k, c] of rest) { w.text(k); color(c); }
  return w;
}
const EIGHT = [62n ** 8n], power = k => EIGHT[k] || (EIGHT[k] = power(k - 1) * power(k - 1));        // 62 to the 8, 16, 32 ...
const digits = (n, k) => { if (k) return digits(n / power(k - 1), k - 1) + digits(n % power(k - 1), k - 1); let v = Number(n), s = ''; for (let i = 0; i < 8; i++) { s = B62[v % 62] + s; v = Math.floor(v / 62); } return s; };
function first(d) { const n = said(d).done(); let k = 0; while (n >= power(k)) k++; const s = '1' + (digits(n, k).replace(/^0+/, '') || '0'); return s + check(s); }
// would version 1 write the two the same way? Then they are the same design
const alike = (a, b) => { const x = said(a).steps, y = said(b).steps; return x.length === y.length && x.every(([v, r], i) => v === y[i][0] && r === y[i][1]); };
// Version 2 (linkmodel.js) is much shorter. Version 1 stays for the links that are out there, and for a design that version 2 cannot say
const Short = () => typeof module !== 'undefined' && module.exports ? require('./linkmodel.js') : root.LinkModel;
function encode(d, epoch) { const long = first(d); try { const s = Short().encode(d, epoch); return s.length < long.length ? s : long; } catch (_) { return long; } }
// the same design always has the same code here, whatever comes later: for comparing two, and for what is printed on a back. The links to send are encode()'s: they get shorter with new rules
const same = d => encode(d, 0);
// the design again, with nothing checked but the code itself: whoever uses the values has to check them. Throws if the code is damaged.
function decode(s) {
  if (typeof s === 'string' && /^[2-9A-Za-z]/.test(s)) return Short().take(s).design || bad();
  if (typeof s !== 'string' || s.length < 4 || s.length > LONGEST || !/^[0-9A-Za-z]+$/.test(s) || check(s.slice(0, -2)) !== s.slice(-2)) bad();
  if (s[0] !== '1') bad();
  let n = 0n;
  for (const c of s.slice(1, -2)) n = n * 62n + BigInt(B62.indexOf(c));
  const r = reader(n), d = { v: 1, auto: {}, params: {}, paint: { body: {}, text: {}, use: {}, piece: {} } };
  const brand = r.num(4), b = r.num(24); d.bed = b ? (BRANDS[brand] || late())[1][b - 1] || late() : null;
  d.use = USES[r.num(4)] || late(); d.load = LOADS[r.num(6)] || late(); d.join = r.get(2) === 1; d.name = r.text(); d.who = r.text();
  d.defaults = r.num(4); for (const k of AUTO.slice(0, (DEFAULTS[d.defaults] || late()).auto)) if (r.get(2)) d.auto[k] = getValue(r, SETTINGS.find(s => s[0] === k)[1]);
  const entries = (table, f) => { for (let k = 0; ; k++) { let i = r.get(16); if (!i) return; if (k > 500) bad(); i = i < 15 ? i - 1 : r.num(128) + COMMON; f(table[i] || late()); } };
  const safe = k => /^[a-z][a-z0-9_]{0,60}$/i.test(k) ? k : bad();
  entries(SETTINGS, ([k, how]) => { d.params[k] = getValue(r, how); });
  for (let i = r.count(3, 300); i > 0; i--) { const k = safe(r.text()); let v; try { v = JSON.parse(r.text()); } catch (_) { bad(); } d.params[k] = v; }
  const used = [], color = () => { const u = r.get(used.length + 1); if (u) return used[u - 1]; const i = r.num(512), c = i === NAMED ? r.text() : (FILAMENTS[i === ELSEWHERE ? r.num(4) : brand] || late())[i === ELSEWHERE ? r.num(512) : i] || late(); used.push(c); return c; };
  const put = (place, c) => { const [k, g, what] = place.split('.'); if (k === 'piece') { safe(g); if (!own(d.paint.piece, g)) d.paint.piece[g] = {}; d.paint.piece[g][safe(what || '')] = c; } else if (k === 'body' || k === 'text' || k === 'use') d.paint[k][safe(g || '')] = c; else bad(); };
  entries(PLACES, k => put(k, color()));
  for (let i = r.count(3, 300); i > 0; i--) { const k = r.text(); put(k, color()); }
  return r.end() ? d : bad();
}
// the design in whatever was pasted: a whole message, the link or the code alone. null: there is none; throws like decode()
function find(t) {
  t = Short().fromDigits(t).slice(0, 20000);
  let err = null;
  const attempt = c => { try { return decode(c); } catch (e) { if (!err || e.message !== 'damaged') err = e; return null; } };
  for (const m of t.matchAll(/#?\bd-(?=[0-9A-Za-z])/g)) {
    let c = '';                                 // (a mail program may have broken the link into lines)
    for (const part of t.slice(m.index + m[0].length).split(/\s+/).slice(0, 12)) {
      const x = /^[0-9A-Za-z]*/.exec(part)[0]; c += x;
      const d = attempt(c); if (d) return d;
      if (x.length < part.length) break;
    }
  }
  if (!err && /^[0-9A-Za-z\s]{4,}$/.test(t)) { const d = attempt(t.replace(/\s+/g, '')); if (d) return d; if (/\s/.test(t.trim()) && err.message === 'damaged') return null; }      // (words are no code)
  if (err) throw err;
  return null;
}
const api = { encode, same, alike, first, decode, find, fits, SETTINGS, PLACES, FILAMENTS, USES, LOADS, BRANDS, WORDS, AUTO, DEFAULTS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ShareCode = api;
})(typeof self !== 'undefined' ? self : this);

},
"things.js": function (module, exports, require) {
// The bins in a drawer: where they stand, what fits, and how they go into a link. What a bin can be is in bins.js; the same list is in the model as drawer_things (lib/bins_drawer.scad).
// Nothing here touches the page. Runs in node too.
//   a bin in a drawer: [kind, x, y, w, d, turn, answers, height]   x, y: the front left square; w, d: the squares it covers, turned as it stands; turn: quarter turns to the left;
//   answers: [[name, value], ...], see lib/bins_layout.scad; height: in steps of 7 mm, 0: as low as the things allow
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Bins = node ? require('./bins.js') : root.Bins, L = node ? require('./bins_layout.js') : root.BinsLayout;
const MOST = 14, MANY = 60, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), find = (P, k) => { const i = P.findIndex(x => x[0] === k); return i < 0 ? undefined : P[i][1]; };      // MOST: squares of a drawer of your own; MANY: bins in one drawer
// ---- the answers of each kind. THE ORDER IS PART OF LINKS: only ever add to the end of a list. COMMON never grows: links of version 1 count KEYS from its end. An answer for all kinds goes to the end of each list in KEYS
const COMMON = ['labels', 'strip', 'play', 'light', 'lip', 'front'];
const KEYS = { plain: ['nx', 'ny', 'curve', 'xs', 'ys', 'join'], parts: ['nx', 'ny', 'round'], lanes: ['items', 'dip'], tools: ['count', 'handle', 'length', 'shortest', 'shaft', 'way', 'high'], wrenches: ['sizes', 'way', 'longest'],
  knives: ['count', 'handle', 'length', 'blade', 'shortest', 'lean'], hexkeys: ['sizes', 'arm'], grooves: ['sizes', 'count', 'd', 'length', 'unit'], sizes: ['drive', 'sizes', 'items'], rounds: ['d', 'high', 'count', 'sides', 'way', 'hold', 'gap'],
  upright: ['wide', 'high', 'thick', 'count', 'lean', 'hold'], rolls: ['d', 'wide', 'count'], trace: ['shapes', 'fingers'] };
const ORDER = ['plain', 'parts', 'lanes', 'tools', 'wrenches', 'knives', 'hexkeys', 'grooves', 'sizes', 'rounds', 'upright', 'rolls', 'trace'];
const WAYS = ['round', 'edge', 'flat', 'stand', 'lie', 'auto', 'rect', 'profile', 'at', 'poly'];
const SIGNS = ['', 'spoon', 'fork', 'knife', 'scissors', 'wrench', 'screwdriver', 'hexkey', 'drill', 'socket', 'battery', 'jar', 'pen', 'card', 'tape', 'screw', 'nut', 'cable', 'brush', 'star', 'heart'];      // (the model's symbols, lib/bins_symbols.scad: only ever add at the end)
const keysOf = kind => [...COMMON, ...KEYS[kind]];
// ---- only what the model can take, whatever it is given: null, or the bin
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), round3 = v => Math.round(v * 1000) / 1000;
const words = t => String(t).normalize('NFC').replace(/[^\u0020-\u007e\u00a1-\u024f\u0370-\u03ff\u0400-\u04ff\u2010-\u2026\u20ac]/g, '').slice(0, 60);
function tidy(v, depth = 0) {
  if (typeof v === 'number') return Number.isFinite(v) ? clamp(round3(v), 0, 1000) : undefined;
  if (typeof v === 'string') return words(v);
  if (Array.isArray(v) && depth < 4 && v.length <= 60) { const o = v.map(x => tidy(x, depth + 1)); return o.includes(undefined) ? undefined : o; }
  return undefined;
}
const LISTS = { items: 24, sizes: 40, shapes: 30, labels: 64, xs: 12, ys: 12, join: 64 }, LONG = { lanes: 6, wrenches: 7, sizes: 3 };
const limits = {}; for (const [kind, K] of Object.entries(Bins.KINDS)) { limits[kind] = {}; for (const q of K.ask) if (q) limits[kind][q[0]] = typeof q[3] === 'object' ? Object.keys(q[3]) : [q[3], q[4]]; }
function answers(kind, P) {
  if (!Array.isArray(P)) return null;
  const o = [];
  for (const k of keysOf(kind)) {
    const q = P.find(x => Array.isArray(x) && x[0] === k); if (!q) continue;
    let v = tidy(q[1]), m = limits[kind][k]; if (v === undefined) return null;
    if (k in LISTS) { if (!Array.isArray(v) || v.length > LISTS[k]) return null; }
    else if (k === 'front' || k === 'unit') { if (typeof v !== 'string') return null; }
    else if (m && typeof m[0] === 'string') { if (!m.includes(String(v))) return null; }
    else if (typeof v !== 'number') { if (!(k === 'way' && WAYS.includes(v))) return null; }
    else if (m) v = clamp(v, m[0], m[1]);
    if (k === 'labels' && !v.every(x => typeof x === 'string')) return null;
    if (k === 'items' && !v.every(x => Array.isArray(x) && typeof x[0] === 'string' && x.slice(1).every(n => typeof n === 'number') && (kind === 'lanes' ? x.length === 6 && x[1] >= 1 && x[2] >= 10 && x[3] >= 3 && x[4] >= 1 : x.length >= 3 && x[1] >= 1 && x[2] >= 1))) return null;
    if (k === 'sizes' && !v.every(x => typeof x === 'number' ? x >= 0.5 && x <= 60 : kind === 'wrenches' && Array.isArray(x) && x.length === 7 && typeof x[0] === 'string' && x.slice(1).every(n => typeof n === 'number' && n > 0))) return null;
    if (k === 'shapes' && !v.every(shape)) return null;
    o.push([k, v]);
  }
  for (const [k, n] of [['items', 'lanes'], ['shapes', 'trace']]) if (kind === n) { const v = find(o, k); if (v && !v.length) return null; }
  return o;
}
const num = (l, a, b) => l.slice(a, b).every(n => typeof n === 'number' && n > 0), text = v => v === undefined || typeof v === 'string';
const shape = q => Array.isArray(q) && (q[0] === 'rect' ? q.length >= 4 && num(q, 1, 4) && text(q[4]) : q[0] === 'round' ? q.length >= 3 && num(q, 1, 3) && text(q[3]) : q[0] === 'profile' ? Array.isArray(q[1]) && q[1].length > 1 && q[1].every(p => Array.isArray(p) && p.length === 2 && p.every(n => typeof n === 'number')) && q[2] > 0 && text(q[3])
  : q[0] === 'at' ? q.length === 5 && q.slice(1, 4).every(n => typeof n === 'number') && q[4][0] !== 'at' && shape(q[4]) : false);
function bin(q) {
  if (!Array.isArray(q) || !Object.prototype.hasOwnProperty.call(KEYS, q[0])) return null;
  const n = q.slice(1, 6).map(v => Math.round(v)), u = Math.round(q[7] || 0), P = answers(q[0], q[6] || []); if (!P || n.some(v => !Number.isFinite(v)) || n[2] < 1 || n[3] < 1) return null;
  return [q[0], clamp(n[0], 0, MOST - 1), clamp(n[1], 0, MOST - 1), Math.min(MOST, n[2]), Math.min(MOST, n[3]), ((n[4] % 4) + 4) % 4, P, clamp(u, 0, 40)];
}
const clean = l => Array.isArray(l) ? l.slice(0, MANY).map(bin).filter(Boolean) : [];
// the lists of all drawers; empty ones at the end go
const cleanAll = (v, most) => { const o = (Array.isArray(v) ? v : []).slice(0, most).map(clean); while (o.length && !o[o.length - 1].length) o.pop(); return o; };

// ---- places. W, D: squares of the drawer
const hits = (a, b) => a[1] < b[1] + b[3] && b[1] < a[1] + a[3] && a[2] < b[2] + b[4] && b[2] < a[2] + a[4], inside = (q, W, D) => q[1] >= 0 && q[2] >= 0 && q[1] + q[3] <= W && q[2] + q[4] <= D;
const free = (q, l, W, D) => inside(q, W, D) && !l.some(o => o !== q && hits(o, q));
const at = (q, x, y) => { const o = q.slice(); o[1] = x; o[2] = y; return o; };
// one quarter turn to the left; its middle stays as well as it can
function turned(q, W, D) { const o = q.slice(); [o[3], o[4]] = [q[4], q[3]]; o[5] = (q[5] + 1) % 4; o[1] = clamp(q[1], 0, Math.max(0, W - o[3])); o[2] = clamp(q[2], 0, Math.max(0, D - o[4])); return o; }
// a free place, as it stands, else turned. near: the square somebody chose. It goes over that one, else as close to it as it can; without one, the first from the front left. null: no room
function spot(q, l, W, D, near) {
  for (const o of [q, turned(turned(turned(q, 99, 99), 99, 99), 99, 99)]) {
    let best = null, least = Infinity;
    for (let y = 0; y + o[4] <= D; y++) for (let x = 0; x + o[3] <= W; x++) {
      const p = at(o, x, y); if (!free(p, l, W, D)) continue; if (!near) return p;
      const [X, Y] = near, off = Math.max(x - X, 0, X - x - o[3] + 1) + Math.max(y - Y, 0, Y - y - o[4] + 1), far = off * 100 + Math.abs(x - X) + Math.abs(y - Y); if (far < least) { least = far; best = p; }
    }
    if (best) return best;
  }
  return null;
}
// a list for a drawer of this size: what stands outside or on another one goes to a free place. { list, moved, gone: the ones without room }
function settle(l, W, D) {
  const list = [], gone = []; let moved = 0;
  for (const q of l) { if (free(q, list, W, D)) { list.push(q); continue; } const s = spot(q, list, W, D); if (s) { list.push(s); moved++; } else gone.push(q); }
  return { list, moved, gone };
}
// puts one at x, y; bins in its way go to other free places. null: not possible
function put(l, i, x, y, W, D) {
  const q = at(l[i], clamp(x, 0, W - l[i][3]), clamp(y, 0, D - l[i][4])); if (!inside(q, W, D)) return null;
  const out = l.slice(), kept = [q]; out[i] = q; l.forEach((o, k) => { if (k !== i && !hits(o, q)) kept.push(o); });
  for (let k = 0; k < l.length; k++) if (k !== i && hits(l[k], q)) { const s = spot(l[k], kept, W, D, [l[i][1], l[i][2]]); if (!s) return null; kept.push(s); out[k] = s; }
  return out;
}
// plain bins for the squares that are left: as few as possible, none bigger than 3 x 2 or 2 x 3
function fill(l, W, D, u, most = [3, 3]) {
  const out = l.slice();
  for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
    let best = null; for (let w = 1; w <= most[0]; w++) for (let d = 1; d <= most[1]; d++) if (w * d <= 6) { const q = ['plain', x, y, w, d, 0, [], u]; if (free(q, out, W, D) && (!best || w * d > best[3] * best[4])) best = q; }
    if (best) out.push(best);
  }
  return out;
}
const squares = l => l.reduce((a, q) => a + q[3] * q[4], 0);

// ---- what a bin is like. A bin on its own (bins.js) from one in a drawer. o: { fixed, style }
const own = (q, o = {}) => ({ kind: q[0], P: Object.fromEntries(q[6]), w: q[5] % 2 ? q[4] : q[3], d: q[5] % 2 ? q[3] : q[4], u: q[7], lip: !o.fixed && find(q[6], 'lip') > 0, words: o.style || 'raised', front: find(q[6], 'front') || '' });
// the set these answers are, or null; and its name
const setOf = q => { const K = Bins.KINDS[q[0]]; for (const [n, s] of Object.entries(K.sets)) { const b = answers(q[0], Bins.pairs(s)); if (same(b.filter(x => !COMMON.includes(x[0])), q[6].filter(x => !COMMON.includes(x[0])))) return n; } return ''; };
const said = q => { const l = (find(q[6], 'labels') || []).map(t => t.replace(/^[a-z]+\|/, '').trim()).filter(Boolean); return l.length === 1 ? l[0] : ''; };
const title = q => { const K = Bins.KINDS[q[0]], n = setOf(q); return said(q) || (!n || ['plain', 'parts', 'trace'].includes(q[0]) ? K.name : /^[\d.]/.test(n) ? `${K.name} ${n}` : n); };
// a design's drawer as bins see it: { W, D squares; fixed; u: its height; room: from the bins' underside to the highest a thing may reach; block: how high a fixed holder can be }
// (block: lib/bins_drawer.scad: bn_side_h(), the least of all ways a drawer is made)
function drawer(get, k, d) {
  if (get('only_bins')) return { W: get('own_drawer_width'), D: get('own_drawer_depth'), fixed: false, u: 0, room: 1e3, block: 1e3 };
  const lip = get('bin_stacking_lip') ? 4.4 : 0; return { W: get('grid_width'), D: get('grid_depth'), fixed: d.bottom === 'things', u: d.u, room: 7 * d.u + lip, block: 7 * d.u + 0.8 + (get('covered_drawers') ? 3.6 : 0) + lip - 4.4 };
}
// everything about one: { high, top, wrong: [{ what, need, have }], plan }. In a drawer (dr) also whether it is too high for it
function look(q, dr, style) {
  const b = own(q, { fixed: dr && dr.fixed, style });
  if (!dr || !dr.fixed) { const r = Bins.look(b); if (dr && Math.max(r.high, r.top) > dr.room + 0.05) r.wrong = [...r.wrong.filter(x => x.what !== 'high'), { what: 'high', need: Math.max(r.high, r.top), have: dr.room }]; return r; }
  const t = q[5], room = [[q[1] === 0, 1.5], [q[2] === 0, 1.5], [q[1] + q[3] >= dr.W, 1.5], [q[2] + q[4] >= dr.D, 1.5]].map(([on, e]) => on ? e : 0), r = [0, 1, 2, 3].map(i => room[(i + t) % 4]);
  const p = L.plan(q[0], L.answers(q[0], q[6], style === 'click' ? 'raised' : style || 'raised', false), L.room(b.w, b.d, r), dr.block), top = Math.max(p[0], p[5]), w = Bins.wrong(p).filter(x => x.what !== 'high'), most = dr.room + 0.4;
  return { high: p[0], top, plan: p, wrong: top > most + 0.05 ? [...w, { what: 'high', need: top, have: most }] : w };
}
// the fewest squares for these answers, turned as the bin stands: [w, d], or null
const known = new Map();
const least = (q, dr, style) => { const key = JSON.stringify([q[0], q[5] % 2, q[6], !!(dr && dr.fixed), style]); if (known.has(key)) return known.get(key); const v = fewest(q, dr, style); if (known.size > 400) known.clear(); known.set(key, v); return v; };
const fewest = (q, dr, style) => { const m = Bins.least(q[0], Object.fromEntries(q[6]), 200, [MOST, MOST], dr && dr.fixed && style === 'click' ? 'raised' : style, !(dr && dr.fixed) && find(q[6], 'lip') > 0); return m && (q[5] % 2 ? [m[1], m[0]] : m); };

// the click-in labels of a loose bin, as in the model: [[middle, lower edge, width, text], ...]
function spots(q) { const b = own(q), P = L.answers(q[0], q[6], 'click', b.lip); if (!L.clicks(q[0], 'click', b.lip)) return []; const p = L.plan(q[0], P, L.room(b.w, b.d), b.u > 0 ? b.u * 7 - Bins.FLOOR : L.kind_h(q[0])); return p[0] >= 9 ? L.spots(q[0], p, b.w, b.d).filter(s => s[2] > 0) : []; }
// is there any word on it (texts of its plan, sizes too, or on its front)?
const worded = q => !!(own(q).front.trim() || look(q, null, 'color').plan[3].some(t => String(t[5]).trim()));
// ---- for printing: equal loose bins, however they stand. Ls: [[drawer, its bins]] => [{ q, first: [drawer, number], n, per: { drawer: how many } }]
function groups(Ls) {
  const m = new Map();
  for (const [k, l] of Ls) l.forEach((q, i) => { const b = own(q), x = JSON.stringify([q[0], b.w, b.d, q[6], q[7]]), g = m.get(x); if (g) { g.n++; g.per[k] = (g.per[k] || 0) + 1; } else m.set(x, { q, w: b.w, d: b.d, first: [k, i], n: 1, per: { [k]: 1 } }); });
  return [...m.values()];
}

// ---- in a link (sharecode.js): w its writer, r its reader. NEVER CHANGE THESE; a new way gets a new kind of value. From the general to the particular: the kind, one of its ready sets
// as they were on 2026-12-26 (SAID, frozen), then only the answers that are different; a bin like the one before it, and one right beside it, take almost nothing.
const COLS = 16, whole = v => Number.isInteger(v) && v >= 0;
// What links call the ready sets. FROZEN, also for linkrefs.js: never change or reorder one, only add at the end of a list. The sets people pick from (Bins.KINDS) are free to change:
// a set that is not here any more as it is now takes a few signs more, and links that are out keep the sizes they were made with.
const SAID = {
  plain: [[["nx",1],["ny",1]],[["nx",2],["ny",1]],[["nx",2],["ny",2]],[["nx",3],["ny",2]]],
  parts: [[["nx",2],["ny",2]],[["nx",3],["ny",2]],[["nx",1],["ny",1]]],
  lanes: [[["items",[["knife|Knives",6,230,22,10,4],["fork|Forks",6,205,28,18,5],["spoon|Spoons",6,210,45,22,5]]]],[["items",[["knife|Knives",6,230,22,10,4],["fork|Forks",6,205,28,18,5],["spoon|Spoons",6,210,45,22,5],["Tea",6,150,33,18,5],["Cake",6,152,24,16,4]]]],[["items",[["Spatulas",2,310,60,25,10],["Tongs",1,275,40,32,0],["Peelers",2,185,32,25,12]]]],[["items",[["scissors|Big",1,220,95,17,0],["Small",2,155,58,11,10]]]]],
  tools: [[["count",5],["handle",34],["length",220],["shortest",180]],[["count",6],["handle",10],["length",140],["shortest",120],["shaft",4]],[["count",4],["handle",21],["length",200],["shortest",160],["way","edge"],["high",55]]],
  wrenches: [[["sizes",[19,17,15,14,13,12,11,10,9,8]]],[["sizes",[17,14,13,12,10,8]]],[["sizes",[["3/4",230,42,27.5,11.5,16,7],["11/16",210,40,26,11.5,15,6.5],["5/8",182,35,23,10,14,6],["9/16",167,29,20,8.5,12,5.5],["1/2",160,26,19,8.5,11,5.5],["7/16",135,24.5,17,8,10,5],["3/8",125,22,15,7,9,4.5],["1/4",105,16,10,6,7,3.5]]]],[["sizes",[["10\"",258,72,30,16,26,12],["8\"",208,59,25,13.5,22,10],["6\"",158,47,20,12,18,9]]],["way","flat"]]],
  knives: [[["count",4],["handle",21],["length",310],["blade",50],["shortest",190]],[["count",5],["handle",13],["length",220],["blade",25],["shortest",185]],[["count",6],["handle",14],["length",245],["blade",27],["shortest",225]]],
  hexkeys: [[["sizes",[8,6,5,4,3,2.5,2,1.5]]],[["sizes",[10,8,6,5,4,3,2.5,2,1.5]]],[["sizes",[6,5,4,3,2.5,2]]]],
  grooves: [[["sizes",[10,9,8,7,6,5,4,3,2,1]]],[["sizes",[8,7,6,5,4,3,2]]],[["sizes",[]],["count",8],["d",11],["length",150]],[["sizes",[]],["count",8],["d",18.5],["length",142]],[["sizes",[]],["count",8],["d",9],["length",200]]],
  sizes: [[["drive",0.25],["sizes",[4,5,5.5,6,7,8,9,10,11,12,13]]],[["drive",0.375],["sizes",[8,10,11,12,13,14,15,16,17,18,19]]],[["drive",0.5],["sizes",[10,12,13,14,15,17,19,21,22,24]]]],
  rounds: [[["labels",["battery|AA"]],["d",14.5],["high",50.5],["count",12],["sides",0]],[["labels",["battery|AAA"]],["d",10.5],["high",44.5],["count",12],["sides",0]],[["labels",["screwdriver|Bits"]],["d",6.6],["high",25],["count",20],["sides",6],["gap",4]],[["labels",["jar|Spices"]],["d",45],["high",114],["count",3],["sides",0],["way","lie"]],[["d",34],["high",105],["count",6],["sides",0]],[["d",30],["high",82],["count",6],["sides",0]],[["d",25],["high",83],["count",6],["sides",0]],[["d",21.5],["high",76],["count",8],["sides",0]],[["d",20],["high",56],["count",9],["sides",0]],[["d",27],["high",95],["count",4],["sides",0]]],
  upright: [[["wide",66],["high",91],["thick",20],["count",4]],[["wide",86],["high",54],["thick",8],["count",4]],[["labels",["SD"]],["wide",24],["high",32],["thick",2.1],["count",10]],[["labels",["CR2032"]],["wide",20],["high",20],["thick",3.2],["count",10]],[["wide",73],["high",85],["thick",25],["count",4]],[["wide",76],["high",76],["thick",20],["count",4]]],
  rolls: [[["d",53],["wide",19],["count",3]],[["d",42],["wide",15],["count",8]],[["d",70],["wide",19],["count",4]]],
  trace: [[["shapes",[["rect",60,40,12],["round",30,10]]]],[["shapes",[["profile",[[0,30],[80,30],[100,12],[170,12]],14]]]]],
};
const setsOf = kind => SAID[kind] || [];
function putV(w, v, base) {
  if (base !== undefined && same(v, base)) return w.put(0, 8);
  if (whole(v)) { w.put(1, 8); return w.num(v, 32); }
  if (typeof v === 'number') { w.put(2, 8); return w.num(Math.round(v * 1000), 128); }
  if (typeof v === 'string') { const i = WAYS.indexOf(v); if (i >= 0) { w.put(3, 8); return w.num(i, 16); } const m = /^([a-z]+)\|(.*)$/.exec(v), s = m ? SIGNS.indexOf(m[1]) : 0; w.put(4, 8); w.num(s > 0 ? s : 0, 32); return w.text(s > 0 ? m[2] : v); }
  w.put(5, 8); w.num(v.length, 16); v.forEach((x, i) => putV(w, x, Array.isArray(base) ? base[i] : undefined));
}
function getV(r, base) {
  const t = r.get(8); if (t === 0) { if (base === undefined) throw new Error('damaged'); return base; }
  if (t === 1) return r.num(32); if (t === 2) return round3(r.num(128) / 1000); if (t === 3) { const v = WAYS[r.num(16)]; if (v === undefined) throw new Error('newer'); return v; }
  if (t === 4) { const s = SIGNS[r.num(32)]; if (s === undefined) throw new Error('newer'); const x = r.text(); return s ? `${s}|${x}` : x; }
  if (t === 5) return Array.from({ length: r.count(16, 64) }, (_, i) => getV(r, Array.isArray(base) ? base[i] : undefined));
  throw new Error('newer');
}
// how far answers are from a set: the least wins
const far = (P, S) => { let n = 0; for (const [k, v] of P) { const b = find(S, k); if (!same(b, v)) n += b === undefined ? 2 : 1; } for (const [k] of S) if (find(P, k) === undefined) n += 2; return n; };
function putThings(w, v) {
  w.num(v.length, 8);
  for (const l of v) {
    w.num(l.length, 8); let was = null;
    for (const q of l) {
      const like = was && same([q[0], q.slice(3)], [was[0], was.slice(3)]); if (was) w.put(like ? 1 : 0, 2);
      if (!like) {
        const [kind, , , W, D, turn, P, u] = q, S = setsOf(kind); let s = -1, n = P.length * 2; S.forEach((x, i) => { const f = far(P, x); if (f < n) { n = f; s = i; } });
        const base = s < 0 ? [] : S[s], K = keysOf(kind), diff = [...P.filter(([k, x]) => !same(find(base, k), x)), ...base.filter(([k]) => find(P, k) === undefined).map(([k]) => [k])];
        w.num(ORDER.indexOf(kind), COLS); w.num(s + 1, 16); w.num(diff.length, 4);
        for (const x of diff) { w.num(K.indexOf(x[0]), COLS); w.put(x.length === 1 ? 1 : 0, 2); if (x.length > 1) putV(w, x[1], find(base, x[0])); }
        w.num(W - 1, 8); w.num(D - 1, 8); w.put(turn, 4); w.num(u, COLS);
      }
      const b = was || [0, 0, 0, 0, 0], way = q[1] === b[1] + b[3] && q[2] === b[2] ? 1 : q[1] === b[1] && q[2] === b[2] + b[4] ? 2 : 0; w.put(way, 3); if (!way) { w.num(q[1], 8); w.num(q[2], 8); } was = q;
    }
  }
}
const getThings = r => Array.from({ length: r.count(8, 30) }, () => {
  let was = null;
  return Array.from({ length: r.count(8, MANY) }, () => {
    const like = was && r.get(2); let q;
    if (like) q = was.slice(); else {
      const kind = ORDER[r.num(COLS)]; if (!kind) throw new Error('newer');
      const s = r.num(16), S = setsOf(kind); if (s > S.length) throw new Error('newer');
      const base = s ? S[s - 1] : [], K = keysOf(kind), m = new Map(base);
      for (let n = r.count(4, 30); n > 0; n--) { const k = K[r.num(COLS)]; if (!k) throw new Error('newer'); if (r.get(2)) m.delete(k); else m.set(k, getV(r, find(base, k))); }
      const W = r.num(8) + 1, D = r.num(8) + 1, turn = r.get(4), u = r.num(COLS); q = [kind, 0, 0, W, D, turn, K.filter(k => m.has(k)).map(k => [k, m.get(k)]), u];
    }
    const b = was || [0, 0, 0, 0, 0], way = r.get(3); q[1] = way === 1 ? b[1] + b[3] : way === 2 ? b[1] : r.num(8); q[2] = way === 1 ? b[2] : way === 2 ? b[2] + b[4] : r.num(8);
    return was = q;
  });
});
const fitsThings = v => Array.isArray(v) && v.length < 30 && v.every(l => Array.isArray(l) && l.length <= MANY && l.every(q => q && same(bin(q), q)));

const api = { MOST, MANY, ORDER, KEYS, COMMON, SIGNS, find, answers, bin, clean, cleanAll, free, hits, inside, at, turned, spot, settle, put, fill, squares, own, setOf, said, title, setsOf, drawer, look, least, groups, spots, worded, putThings, getThings, fitsThings };
if (node) module.exports = api; else root.Things = api;
})(typeof self !== 'undefined' ? self : this);

},
"bins.js": function (module, exports, require) {
// Bins for household things: what there is to choose, the few questions for each, ready sets, and the settings for the model. The sizes come from bins_layout.js, which is made from the model's own
// file (scad2js.mjs). Nothing here touches the page. Runs in node too. Sizes of real things and where they are from: docs/bin-sizes.md.
// A bin: { kind, P: { answers }, w, d, u: height in steps of 7 mm (0: as low as the things allow), lip, words: 'raised' | 'engraved' | 'color' | 'click' | 'none', front: text on its front }
(function (root) {
'use strict';
const L = typeof module !== 'undefined' && module.exports ? require('./bins_layout.js') : root.BinsLayout;
const FLOOR = L.floor, UNIT = 7, LIP = 4.1;
// a question: [answer, what is asked, unit, least, most, step]. The first ones are asked at once, the ones after null are under "More"
const COUNT = (most = 40) => ['count', 'How many?', '', 1, most, 1];
const KINDS = {
  plain: { name: 'Plain bin', for: 'Anything loose', symbol: 'star', ask: [['nx', 'Compartments side by side?', '', 1, 8, 1], ['ny', 'Compartments front to back?', '', 1, 8, 1], null, ['curve', 'Curve in front, to slide things up', 'mm', 0, 30, 1]],
    sets: { 'One big bin': { nx: 1, ny: 1 }, 'Two compartments': { nx: 2, ny: 1 }, 'Four compartments': { nx: 2, ny: 2 }, 'Six compartments': { nx: 3, ny: 2 } } },
  parts: { name: 'Bowls', for: 'Screws, beads, clips', symbol: 'screw', ask: [['nx', 'Bowls side by side?', '', 1, 8, 1], ['ny', 'Bowls front to back?', '', 1, 8, 1], null, ['round', 'Roundness', 'mm', 6, 30, 1]], sets: { 'Four bowls': { nx: 2, ny: 2 }, 'Six bowls': { nx: 3, ny: 2 }, 'One bowl': { nx: 1, ny: 1 } } },
  lanes: { name: 'Lanes', for: 'Cutlery, kitchen tools, scissors', symbol: 'spoon', list: ['items', ['Name', 'How many?', 'Length', 'Width', 'Height of one', 'More for each one on top']], ask: [null, ['dip', 'Dip in the middle to reach in', '', 0, 1, 1]],
    sets: { 'Cutlery': { items: [['knife|Knives', 6, 230, 22, 10, 4], ['fork|Forks', 6, 205, 28, 18, 5], ['spoon|Spoons', 6, 210, 45, 22, 5]] }, 'Cutlery, five lanes': { items: [['knife|Knives', 6, 230, 22, 10, 4], ['fork|Forks', 6, 205, 28, 18, 5], ['spoon|Spoons', 6, 210, 45, 22, 5], ['Tea', 6, 150, 33, 18, 5], ['Cake', 6, 152, 24, 16, 4]] },
      'Cooking tools': { items: [['Spatulas', 2, 310, 60, 25, 10], ['Tongs', 1, 275, 40, 32, 0], ['Peelers', 2, 185, 32, 25, 12]] }, 'Scissors': { items: [['scissors|Big', 1, 220, 95, 17, 0], ['Small', 2, 155, 58, 11, 10]] } } },
  tools: { name: 'Screwdrivers and pliers', for: 'Long tools with a handle', symbol: 'screwdriver', ask: [COUNT(16), ['handle', 'How thick is the thickest handle?', 'mm', 6, 60, 1], ['length', 'How long is the longest?', 'mm', 60, 320, 5], ['shortest', 'How long is the shortest?', 'mm', 60, 320, 5], null, ['way', 'How they lie', '', { round: 'Flat, in round rests', edge: 'On edge' }], ['high', 'Width of the tool when it stands on edge', 'mm', 20, 100, 1]],
    sets: { 'Screwdrivers': { count: 5, handle: 34, length: 220, shortest: 180 }, 'Small screwdrivers': { count: 6, handle: 10, length: 140, shortest: 120, shaft: 4 }, 'Pliers': { count: 4, handle: 21, length: 200, shortest: 160, way: 'edge', high: 55 } } },
  wrenches: { name: 'Wrenches', for: 'Combination and adjustable', symbol: 'wrench', list: ['sizes', 'Sizes in mm'], ask: [['way', 'How they stand', '', { edge: 'On edge, saves width', flat: 'Flat, saves height' }], ['longest', 'How long is the longest? 0: usual', 'mm', 0, 320, 5]],
    sets: { '8 to 19 mm': { sizes: [19, 17, 15, 14, 13, 12, 11, 10, 9, 8] }, '8 to 17 mm, six': { sizes: [17, 14, 13, 12, 10, 8] }, '1/4 to 3/4 inch': { sizes: [['3/4', 230, 42, 27.5, 11.5, 16, 7], ['11/16', 210, 40, 26, 11.5, 15, 6.5], ['5/8', 182, 35, 23, 10, 14, 6], ['9/16', 167, 29, 20, 8.5, 12, 5.5], ['1/2', 160, 26, 19, 8.5, 11, 5.5], ['7/16', 135, 24.5, 17, 8, 10, 5], ['3/8', 125, 22, 15, 7, 9, 4.5], ['1/4', 105, 16, 10, 6, 7, 3.5]] },
      'Adjustable, 6 to 10 inch': { sizes: [['10"', 258, 72, 30, 16, 26, 12], ['8"', 208, 59, 25, 13.5, 22, 10], ['6"', 158, 47, 20, 12, 18, 9]], way: 'flat' } } },
  knives: { name: 'Kitchen knives', for: 'Edges down, handles up', symbol: 'knife', ask: [COUNT(12), ['length', 'How long is the longest, with its handle?', 'mm', 100, 320, 5], ['blade', 'How high is the highest blade?', 'mm', 15, 90, 1], null, ['shortest', 'How long is the shortest?', 'mm', 100, 320, 5], ['handle', 'Thickest handle', 'mm', 8, 40, 1], ['lean', 'Lean them over, for a low drawer', '°', 0, 40, 1]],
    sets: { 'Kitchen knives': { count: 4, length: 310, shortest: 190, blade: 50, handle: 21 }, 'Small knives': { count: 5, length: 220, shortest: 185, blade: 25, handle: 13 }, 'Steak knives': { count: 6, length: 245, shortest: 225, blade: 27, handle: 14 } } },
  hexkeys: { name: 'Hex keys', for: 'One inside the other', symbol: 'hexkey', list: ['sizes', 'Sizes in mm'], ask: [['arm', 'Long arms', '', { 0: 'Usual', 1: 'Long', 2: 'Extra long' }]], sets: { '1.5 to 8 mm': { sizes: [8, 6, 5, 4, 3, 2.5, 2, 1.5] }, '1.5 to 10 mm': { sizes: [10, 8, 6, 5, 4, 3, 2.5, 2, 1.5] }, '2 to 6 mm': { sizes: [6, 5, 4, 3, 2.5, 2] } } },
  grooves: { name: 'Drills and pens', for: 'Round things, each in its groove', symbol: 'drill', list: ['sizes', 'Drills in mm. Empty: things of one size'], ask: [COUNT(), ['d', 'How thick is one?', 'mm', 3, 40, 0.5], ['length', 'How long is the longest?', 'mm', 20, 320, 5]],
    sets: { 'Drills 1 to 10 mm': { sizes: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1] }, 'Drills 2 to 8 mm': { sizes: [8, 7, 6, 5, 4, 3, 2] }, 'Pens': { sizes: [], count: 8, d: 11, length: 150 }, 'Markers': { sizes: [], count: 8, d: 18.5, length: 142 }, 'Brushes': { sizes: [], count: 8, d: 9, length: 200 } } },
  sizes: { name: 'Sockets', for: 'One hole for each size', symbol: 'socket', list: ['sizes', 'Sizes in mm'], ask: [['drive', 'Drive', '', { 0.25: '1/4 inch', 0.375: '3/8 inch', 0.5: '1/2 inch' }]], sets: { '1/4 inch, 4 to 13': { drive: 0.25, sizes: [4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13] }, '3/8 inch, 8 to 19': { drive: 0.375, sizes: [8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] }, '1/2 inch, 10 to 24': { drive: 0.5, sizes: [10, 12, 13, 14, 15, 17, 19, 21, 22, 24] } } },
  rounds: { name: 'Batteries, jars, bits', for: 'Many of one size', symbol: 'battery', ask: [COUNT(99), ['d', 'How thick is one?', 'mm', 3, 100, 0.5], ['high', 'How high is one?', 'mm', 5, 200, 1], null, ['way', 'How they stand', '', { stand: 'Standing', lie: 'Lying', auto: 'Standing if there is room' }], ['sides', 'Shape', '', { 0: 'Round', 4: 'Square', 6: 'Hexagon' }], ['hold', 'Depth of the holes. 0: worked out', 'mm', 0, 60, 1], ['gap', 'Between them', 'mm', 1.2, 10, 0.2]],
    sets: { 'AA batteries': { d: 14.5, high: 50.5, count: 12, sides: 0, name: 'battery|AA' }, 'AAA batteries': { d: 10.5, high: 44.5, count: 12, sides: 0, name: 'battery|AAA' }, 'Screwdriver bits': { d: 6.6, high: 25, count: 20, sides: 6, gap: 4, name: 'screwdriver|Bits' }, 'Spice jars, lying': { d: 45, high: 114, count: 3, sides: 0, way: 'lie', name: 'jar|Spices' }, 'Craft paint': { d: 34, high: 105, count: 6, sides: 0 }, 'Nail polish': { d: 30, high: 82, count: 6, sides: 0 }, 'Small bottles, 10 ml': { d: 25, high: 83, count: 6, sides: 0 }, 'Lipsticks': { d: 21.5, high: 76, count: 8, sides: 0 }, 'Thread': { d: 20, high: 56, count: 9, sides: 0 }, 'Glue sticks': { d: 27, high: 95, count: 4, sides: 0 } } },
  upright: { name: 'Cards and flat things', for: 'Standing in rows', symbol: 'card', ask: [['wide', 'How wide is one?', 'mm', 10, 300, 1], ['high', 'How high is one?', 'mm', 10, 250, 1], ['thick', 'How thick is one, or one pack?', 'mm', 0.5, 80, 0.5], COUNT(), null, ['lean', 'Lean back', '°', 0, 20, 1], ['hold', 'Height of the walls. 0: worked out', 'mm', 0, 120, 1]],
    sets: { 'Playing cards': { wide: 66, high: 91, thick: 20, count: 4 }, 'Bank cards': { wide: 86, high: 54, thick: 8, count: 4 }, 'SD cards': { wide: 24, high: 32, thick: 2.1, count: 10, name: 'SD' }, 'Coin cells': { wide: 20, high: 20, thick: 3.2, count: 10, name: 'CR2032' }, 'Tea bags': { wide: 73, high: 85, thick: 25, count: 4 }, 'Sticky notes': { wide: 76, high: 76, thick: 20, count: 4 } } },
  rolls: { name: 'Tape', for: 'Rolls on their edge', symbol: 'tape', ask: [COUNT(20), ['d', 'How big is a roll across?', 'mm', 15, 160, 1], ['wide', 'How wide is the tape?', 'mm', 5, 80, 1]], sets: { 'Clear tape': { d: 53, wide: 19, count: 3 }, 'Washi tape': { d: 42, wide: 15, count: 8 }, 'Electrical tape': { d: 70, wide: 19, count: 4 } } },
  trace: { name: 'Pockets', for: 'Your own shapes', symbol: 'heart', list: ['shapes', 'Shapes'], ask: [null, ['fingers', 'Room for fingers', '', 0, 1, 1]], sets: { 'Two shapes': { shapes: [['rect', 60, 40, 12], ['round', 30, 10]] }, 'Long tool': { shapes: [['profile', [[0, 30], [80, 30], [100, 12], [170, 12]], 14]] } } } };
// what a person picks from, by the thing: [kind, set, name, more words to find it by]
const SHELF = [
  ['Anything', [['plain', 'One big bin', 'Empty bin', 'box anything loose odds'], ['plain', 'Two compartments', 'Two compartments', 'box divider'], ['plain', 'Four compartments', 'Four compartments', 'box divider'], ['parts', 'Four bowls', 'Bowls for small parts', 'screws nuts nails beads buttons clips earrings pins'], ['parts', 'Six bowls', 'Six small bowls', 'screws nuts nails beads buttons clips earrings pins']]],
  ['Kitchen', [['lanes', 'Cutlery', 'Knives, forks, spoons', 'silverware flatware cutlery teaspoon'], ['lanes', 'Cutlery, five lanes', 'Cutlery, five lanes', 'silverware flatware teaspoon dessert fork'], ['lanes', 'Cooking tools', 'Cooking tools', 'spatula tongs peeler whisk ladle utensils'], ['knives', 'Kitchen knives', 'Kitchen knives', 'chef knife block'], ['knives', 'Small knives', 'Small knives', 'paring'], ['knives', 'Steak knives', 'Steak knives', ''], ['rounds', 'Spice jars, lying', 'Spice jars', 'spices herbs lying'], ['upright', 'Tea bags', 'Tea bags', 'packets sachets coffee']]],
  ['Tools', [['tools', 'Screwdrivers', 'Screwdrivers', ''], ['tools', 'Small screwdrivers', 'Small screwdrivers', 'precision electronics watch'], ['tools', 'Pliers', 'Pliers', 'cutters pincers'], ['wrenches', '8 to 19 mm', 'Wrenches', 'spanner combination metric'], ['wrenches', '1/4 to 3/4 inch', 'Wrenches in inches', 'spanner combination sae'], ['wrenches', 'Adjustable, 6 to 10 inch', 'Adjustable wrenches', 'crescent spanner'], ['sizes', '1/4 inch, 4 to 13', 'Sockets, 1/4 inch', 'ratchet nut'], ['sizes', '3/8 inch, 8 to 19', 'Sockets, 3/8 inch', 'ratchet nut'], ['sizes', '1/2 inch, 10 to 24', 'Sockets, 1/2 inch', 'ratchet nut'],
    ['hexkeys', '1.5 to 8 mm', 'Hex keys', 'allen inbus'], ['grooves', 'Drills 1 to 10 mm', 'Drill bits', 'twist drills'], ['rounds', 'Screwdriver bits', 'Screwdriver bits', 'hex torx tips']]],
  ['Desk', [['grooves', 'Pens', 'Pens', 'pencils'], ['grooves', 'Markers', 'Markers', 'felt highlighters'], ['lanes', 'Scissors', 'Scissors', ''], ['upright', 'Sticky notes', 'Sticky notes', 'post notes paper'], ['rolls', 'Clear tape', 'Clear tape', 'sticky roll'], ['rounds', 'Glue sticks', 'Glue sticks', ''], ['upright', 'Bank cards', 'Bank and gift cards', 'credit business'], ['upright', 'Playing cards', 'Playing cards', 'deck games trading']]],
  ['Batteries and gadgets', [['rounds', 'AA batteries', 'AA batteries', 'mignon'], ['rounds', 'AAA batteries', 'AAA batteries', 'micro'], ['upright', 'Coin cells', 'Coin batteries', 'button cr2032'], ['upright', 'SD cards', 'SD cards', 'memory camera']]],
  ['Craft and bathroom', [['grooves', 'Brushes', 'Brushes', 'paint makeup'], ['rounds', 'Craft paint', 'Paint bottles', 'acrylic'], ['rounds', 'Thread', 'Thread', 'sewing spools yarn'], ['rolls', 'Washi tape', 'Washi tape', 'deco roll'], ['rolls', 'Electrical tape', 'Electrical tape', 'insulating roll'], ['rounds', 'Nail polish', 'Nail polish', ''], ['rounds', 'Small bottles, 10 ml', 'Small bottles', 'essential oil perfume'], ['rounds', 'Lipsticks', 'Lipsticks', 'makeup']]],
  ['Your own shapes', [['trace', 'Two shapes', 'Pockets you measure', 'foam cutout insert custom'], ['trace', 'Long tool', 'Pocket for a long tool', 'foam cutout insert custom']]],
];
const pairs = P => Object.entries(P).filter(([k]) => k !== 'name').map(([k, v]) => [k, v]).concat(P.name && !P.labels ? [['labels', [P.name]]] : []);
// what does not fit, in words: [{ what: 'wide' | 'deep' | 'high' | 'count', need, have }]
const wrong = plan => plan[6].map(([what, need, have]) => ({ what, need: Math.round(need * 10) / 10, have: Math.round(have * 10) / 10 }));
// the smallest [w, d] in squares, or null
function least(kind, P, room = 200, most = [8, 8], words = 'raised', lip = false) { const [w, d] = L.least(kind, L.answers(kind, pairs(P), words, !!lip), room, ...most); return w ? [w, d] : null; }
function plan(b) { const h = b.u > 0 ? b.u * UNIT - FLOOR : L.kind_h(b.kind); return L.plan(b.kind, L.answers(b.kind, pairs(b.P), b.words, !!b.lip), L.room(b.w, b.d), h); }
// everything about a bin: { high: the bin itself, top: with the things in it, wrong: [...], u: steps of 7 mm it takes }
function look(b) { const p = plan(b), high = p[0] + FLOOR; return { high: +(b.lip ? Math.ceil((high - 0.01) / UNIT) * UNIT + LIP : high).toFixed(2), top: +(Math.max(p[0], p[5]) + FLOOR).toFixed(2), u: Math.ceil((high - 0.01) / UNIT), wrong: wrong(p), plan: p }; }
// a bin from a kind, answers or the name of a set, as small as it can be
function make(kind, P = {}, o = {}) { const a = typeof P === 'string' ? { ...KINDS[kind].sets[P] } : { ...P }, s = o.w && o.d ? [o.w, o.d] : least(kind, a, o.room, o.most, o.words, o.lip); return s && { kind, P: a, w: s[0], d: s[1], u: o.u || 0, lip: !!o.lip, words: o.words || 'raised', front: o.front || '' }; }
const q = v => Array.isArray(v) ? `[${v.map(q).join(', ')}]` : JSON.stringify(v);
// a call for lib/bins.scad. what: 'all' | 'body' | 'words' | 'labels'
const scad = (b, what = 'all') => `bn_bin(${q(b.kind)}, ${q(pairs(b.P))}, ${b.w}, ${b.d}, ${b.u}, ${b.lip}, ${q(b.words)}, ${q(what)}, ${q(b.front)});`;
const api = { KINDS, SHELF, FLOOR, UNIT, LIP, pairs, least, plan, look, make, scad, wrong };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Bins = api;
})(typeof self !== 'undefined' ? self : this);

},
"bins_layout.js": function (module, exports, require) {
// Made by scad2js.mjs from model/lib/bins_layout.scad. Do not change it here.
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
(function (root) {
'use strict';
const R = Math.PI / 180, map = (a, b, f) => typeof a === 'number' && typeof b === 'number' ? f(a, b) : Array.isArray(a) ? a.map((x, i) => map(x, Array.isArray(b) ? b[i] : b, f)) : b.map(x => map(a, x, f));
const add = (a, b) => map(a, b, (x, y) => x + y), sub = (a, b) => map(a, b, (x, y) => x - y), mul = (a, b) => map(a, b, (x, y) => x * y), div = (a, b) => map(a, b, (x, y) => x / y), neg = a => map(a, -1, (x, y) => x * y);
const same = (a, b) => Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i])) : a === b, flat = a => a.length === 1 && Array.isArray(a[0]) ? a[0] : a;
const rng = (a, s, b) => { const o = []; if (s > 0 ? a > b : a < b) return o; for (let k = 0, n = Math.floor((b - a) / s + 1e-9); k <= n; k++) o.push(a + k * s); return o; };
const word = v => typeof v === 'number' ? String(+v.toPrecision(6)) : Array.isArray(v) ? '[' + v.map(x => typeof x === 'string' ? JSON.stringify(x) : word(x)).join(', ') + ']' : String(v);
const L = { len: a => a.length, max: (...a) => Math.max(...flat(a)), min: (...a) => Math.min(...flat(a)), floor: Math.floor, ceil: Math.ceil, round: x => Math.sign(x) * Math.round(Math.abs(x)), abs: Math.abs, sqrt: Math.sqrt, sin: a => Math.sin(a * R), cos: a => Math.cos(a * R), tan: a => Math.tan(a * R), str: (...a) => a.map(word).join(''), concat: (...a) => [].concat(...a), is_list: Array.isArray, is_num: a => typeof a === 'number' };
const v_bn_kinds = L.concat(["plain", "parts", "lanes", "tools", "wrenches", "knives", "hexkeys", "grooves", "sizes", "rounds", "upright", "rolls", "trace"]);
function v_bn_defaults(v_kind) { return (same(v_kind, "plain") ? [["nx", 1], ["ny", 1], ["xs", []], ["ys", []], ["join", []], ["curve", 14]] : (same(v_kind, "parts") ? [["nx", 2], ["ny", 2], ["round", 14]] : (same(v_kind, "lanes") ? [["items", [["Knives", 6, 230, 22, 10, 4], ["Forks", 6, 205, 28, 18, 5], ["Spoons", 6, 205, 45, 22, 5]]], ["dip", 1]] : (same(v_kind, "tools") ? [["count", 5], ["handle", 34], ["length", 220], ["shortest", 180], ["shaft", 10], ["way", "round"], ["high", 52], ["light", 1]] : (same(v_kind, "wrenches") ? [["sizes", [19, 17, 15, 14, 13, 12, 11, 10, 9, 8]], ["way", "edge"], ["longest", 0], ["light", 1]] : (same(v_kind, "knives") ? [["count", 5], ["handle", 21], ["length", 310], ["blade", 50], ["shortest", 190], ["lean", 0], ["light", 1]] : (same(v_kind, "hexkeys") ? [["sizes", [8, 6, 5, 4, 3, 2.5, 2, 1.5]], ["arm", 0]] : (same(v_kind, "grooves") ? [["sizes", []], ["count", 8], ["d", 12], ["length", 150], ["unit", ""]] : (same(v_kind, "sizes") ? [["drive", 0.25], ["sizes", [4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13]], ["items", []]] : (same(v_kind, "rounds") ? [["d", 14.5], ["high", 50.5], ["count", 0], ["sides", 0], ["way", "stand"], ["hold", 0], ["gap", 1.4], ["strip", 7.6]] : (same(v_kind, "upright") ? [["wide", 64], ["high", 89], ["thick", 18], ["count", 4], ["lean", 10], ["hold", 0], ["strip", 7.6]] : (same(v_kind, "rolls") ? [["d", 53], ["wide", 19], ["count", 3], ["strip", 7.6]] : [["shapes", [["rect", 60, 40, 12], ["round", 30, 10]]], ["fingers", 1]])))))))))))); }
const v_bn_common = [["strip", 11], ["labels", []], ["play", 0], ["light", 0], ["lip", 0], ["front", ""]];
const v_bn_can_light = L.concat(["plain", "lanes", "tools", "wrenches", "knives"]);
function v_bn_find(v_L, v_k, v_i = 0) { return ((v_i >= L.len(v_L)) ? neg(1) : (same(v_L[v_i][0], v_k) ? v_i : v_bn_find(v_L, v_k, add(v_i, 1)))); }
function v_bn_get(v_kind, v_P, v_k) { return (() => { const v_i = v_bn_find(v_P, v_k); return ((v_i >= 0) ? v_P[v_i][1] : (() => { const v_D = L.concat(v_bn_defaults(v_kind), v_bn_common); const v_j = v_bn_find(v_D, v_k); return v_D[v_j][1]; })()); })(); }
function v_bn_sum(v_L, v_n, v_i = 0) { return ((v_i >= v_n) ? 0 : add(v_L[v_i], v_bn_sum(v_L, v_n, add(v_i, 1)))); }
function v_bn_most(v_L) { return (same(L.len(v_L), 0) ? 0 : L.max(v_L)); }
function v_bn_clamp(v_v, v_a, v_b) { return L.max(v_a, L.min(v_b, v_v)); }
const v_bn_finger = 24;
function v_bn_label(v_P, v_kind, v_i) { return (() => { const v_L = v_bn_get(v_kind, v_P, "labels"); return ((v_i < L.len(v_L)) ? v_L[v_i] : ""); })(); }
function v_bn_text_w(v_t) { return add(mul(2.75, L.len(v_t)), 1.2); }
function v_bn_up(v_v) { return mul(L.ceil(sub(div(v_v, 0.2), 0.01)), 0.2); }
const v_bn_wall = 1.2;
const v_bn_floor = 5.8;
function v_bn_div(v_h) { return ((v_h > 60) ? 2 : ((v_h > 42) ? 1.6 : v_bn_wall)); }
function v_bn_lines(v_n, v_own, v_len, v_t) { return ((L.len(v_own) > 0) ? L.concat([div(neg(v_t), 2)], (() => { const o = []; for (const v_v of v_own) { if (((v_v > 8) && (v_v < sub(v_len, 8)))) { o.push(v_v); } } return o; })(), [add(v_len, div(v_t, 2))]) : (() => { const o = []; for (const v_i of rng(0, 1, v_n)) { o.push(add(div(neg(v_t), 2), div(mul(v_i, (add(v_len, v_t))), v_n))); } return o; })()); }
function v_bn_joined(v_J, v_i, v_j, v_k = 0) { return ((v_k >= L.len(v_J)) ? neg(1) : (((((v_i >= v_J[v_k][0]) && (v_i <= v_J[v_k][2])) && (v_j >= v_J[v_k][1])) && (v_j <= v_J[v_k][3])) ? v_k : v_bn_joined(v_J, v_i, v_j, add(v_k, 1)))); }
function v_bn_cells(v_kind, v_P, v_B, v_h) { return (() => { const v_t = v_bn_div(v_h); const v_W = sub(v_B[2], v_B[0]); const v_D = sub(v_B[3], v_B[1]); const v_bowl = same(v_kind, "parts"); const v_X = v_bn_lines(v_bn_get(v_kind, v_P, "nx"), (v_bowl ? [] : v_bn_get(v_kind, v_P, "xs")), v_W, v_t); const v_Y = v_bn_lines(v_bn_get(v_kind, v_P, "ny"), (v_bowl ? [] : v_bn_get(v_kind, v_P, "ys")), v_D, v_t); const v_J = (v_bowl ? [] : v_bn_get(v_kind, v_P, "join")); return (() => { const o = []; for (const v_j of rng(0, 1, sub(L.len(v_Y), 2))) { for (const v_i of rng(0, 1, sub(L.len(v_X), 2))) { { const v_k = v_bn_joined(v_J, v_i, v_j); if (((v_k < 0) || ((same(v_J[v_k][0], v_i) && same(v_J[v_k][1], v_j))))) { { const v_a = ((v_k < 0) ? v_i : L.min(v_J[v_k][2], sub(L.len(v_X), 2))); const v_b = ((v_k < 0) ? v_j : L.min(v_J[v_k][3], sub(L.len(v_Y), 2))); o.push([add(add(v_B[0], v_X[v_i]), div(v_t, 2)), add(add(v_B[1], v_Y[v_j]), div(v_t, 2)), sub(add(v_B[0], v_X[add(v_a, 1)]), div(v_t, 2)), sub(add(v_B[1], v_Y[add(v_b, 1)]), div(v_t, 2))]); } } } } } return o; })(); })(); }
function v_bn_ledge_of(v_P, v_kind, v_c, v_h) { return (() => { const v_s = v_bn_get(v_kind, v_P, "strip"); const v_y = sub(v_c[3], v_c[1]); return (((v_s <= 0) || (v_h < sub(v_s, 1))) ? 0 : ((v_y >= add(v_s, 22)) ? v_s : 0)); })(); }
function v_bn_plan_cells(v_kind, v_P, v_B, v_h) { return (() => { const v_C = v_bn_cells(v_kind, v_P, v_B, v_h); const v_bowl = same(v_kind, "parts"); const v_flat = (!(v_bowl) && (v_bn_get(v_kind, v_P, "light") > 0)); const v_L = (() => { const o = []; for (const v_c of v_C) { o.push(v_bn_ledge_of(v_P, v_kind, v_c, v_h)); } return o; })(); const v_small = L.min((() => { const o = []; for (const v_c of v_C) { o.push(L.min(sub(v_c[2], v_c[0]), sub(v_c[3], v_c[1]))); } return o; })()); return [v_h, (() => { const o = []; for (const v_c of v_C) { { const v_x = sub(v_c[2], v_c[0]); const v_y = sub(v_c[3], v_c[1]); const v_r = (v_bowl ? L.min(v_bn_get(v_kind, v_P, "round"), sub(div(v_x, 2), 1), sub(div(v_y, 2), 1), sub(v_h, 1.5)) : L.min(3, div(v_x, 4), div(v_y, 4))); o.push(["cell", v_c, 0, (v_bowl ? L.min(v_r, 8, sub(div(v_x, 2), 0.5), sub(div(v_y, 2), 0.5)) : L.min(3, div(v_x, 4), div(v_y, 4))), (v_flat ? L.min(v_r, 2) : v_r), (v_bowl ? v_r : (v_flat ? 0 : L.max(v_r, L.min(v_bn_get(v_kind, v_P, "curve"), mul(0.6, v_h), mul(0.45, v_y)))))]); } } return o; })(), (() => { const o = []; for (const v_i of rng(0, 1, sub(L.len(v_C), 1))) { if ((v_L[v_i] > 0)) { o.push(["ledge", v_C[v_i][0], v_C[v_i][2], v_C[v_i][3], neg(1), v_L[v_i], v_h]); } } return o; })(), (() => { const o = []; for (const v_i of rng(0, 1, sub(L.len(v_C), 1))) { if ((v_L[v_i] > 0)) { o.push([div((add(v_C[v_i][0], v_C[v_i][2])), 2), sub(v_C[v_i][3], div(v_L[v_i], 2)), v_h, sub(sub(v_C[v_i][2], v_C[v_i][0]), 3), sub(v_L[v_i], 3), v_bn_label(v_P, v_kind, v_i), 0, v_i]); } } return o; })(), [], v_h, ((v_small < v_bn_finger) ? [["count", v_bn_finger, v_small]] : [])]; })(); }
function v_bn_lanes(v_I, v_D, v_i = 0) { return ((v_i >= L.len(v_I)) ? [] : (((add(v_i, 1) < L.len(v_I)) && (add(add(add(v_I[v_i][2], v_I[add(v_i, 1)][2]), 10), v_bn_wall) <= v_D)) ? L.concat([[v_i, add(v_i, 1)]], v_bn_lanes(v_I, v_D, add(v_i, 2))) : L.concat([[v_i]], v_bn_lanes(v_I, v_D, add(v_i, 1))))); }
function v_bn_lane_w(v_I, v_l) { return add(v_bn_most((() => { const o = []; for (const v_k of v_l) { o.push(v_I[v_k][3]); } return o; })()), 5); }
function v_bn_pile(v_I) { return v_bn_most((() => { const o = []; for (const v_k of v_I) { o.push(add(v_k[4], mul((sub(L.max(1, v_k[1]), 1)), v_k[5]))); } return o; })()); }
function v_bn_plan_lanes(v_P, v_B, v_h) { return (() => { const v_kind = "lanes"; const v_I = v_bn_get(v_kind, v_P, "items"); const v_s = v_bn_get(v_kind, v_P, "strip"); const v_D = sub(sub(v_B[3], v_B[1]), v_s); const v_N = v_bn_lanes(v_I, v_D); const v_n = L.len(v_N); const v_top = v_bn_pile(v_I); const v_hb = v_bn_up(L.min(v_h, L.max(20, add(v_top, 2)))); const v_t = v_bn_div(v_hb); const v_Q = (() => { const o = []; for (const v_l of v_N) { o.push(v_bn_lane_w(v_I, v_l)); } return o; })(); const v_W = sub(v_B[2], v_B[0]); const v_more = div((sub(sub(v_W, v_bn_sum(v_Q, v_n)), mul((sub(v_n, 1)), v_t))), v_n); const v_y0 = v_B[1]; const v_y1 = v_B[3]; const v_X = (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(add(add(v_B[0], v_bn_sum(v_Q, v_i)), mul(v_i, (add(v_more, v_t))))); } return o; })(); const v_C = (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { { const v_a = v_X[v_i]; const v_b = add(add(v_X[v_i], v_Q[v_i]), v_more); const v_l = v_N[v_i]; o.push(...(same(L.len(v_l), 1) ? [[v_a, v_y0, v_b, v_y1, v_l[0]]] : (() => { const v_m = add(add(add(add(v_y0, v_s), v_I[v_l[0]][2]), 5), div((sub(sub(sub(sub(v_D, v_I[v_l[0]][2]), v_I[v_l[1]][2]), 10), v_t)), 2)); return [[v_a, v_y0, v_b, v_m, v_l[0]], [v_a, add(v_m, v_t), v_b, v_y1, v_l[1]]]; })())); } } return o; })(); return [v_hb, L.concat((() => { const o = []; for (const v_c of v_C) { o.push(["cell", [v_c[0], v_c[1], v_c[2], v_c[3]], 0, ((v_bn_get("lanes", v_P, "light") > 0) ? 3 : 5), ((v_bn_get("lanes", v_P, "light") > 0) ? 2 : L.min(7, div((sub(v_c[2], v_c[0])), 4))), 0]); } return o; })(), (((v_bn_get(v_kind, v_P, "dip") > 0) && (v_n > 1)) ? [["dip", "x", add(v_B[0], 1), sub(v_B[2], 1), add(add(v_y0, v_s), div(v_D, 2)), mul(0.3, v_D), L.max(9, mul(0.45, v_hb))]] : [])), ((v_s > 0) ? [["ledge", v_B[0], v_B[2], v_y0, 1, v_s, v_hb]] : []), ((v_s > 0) ? (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push([add(v_X[v_i], div((add(v_Q[v_i], v_more)), 2)), add(v_y0, div(v_s, 2)), v_hb, sub(add(v_Q[v_i], v_more), 3), sub(v_s, 3), (same(L.len(v_N[v_i]), 1) ? v_I[v_N[v_i][0]][0] : L.str(v_I[v_N[v_i][0]][0], " / ", v_I[v_N[v_i][1]][0])), 0, v_i]); } return o; })() : []), (() => { const o = []; for (const v_c of v_C) { { const v_k = v_I[v_c[4]]; const v_x = div((add(v_c[0], v_c[2])), 2); const v_y = ((v_c[1] < add(v_y0, 1)) ? add(v_y0, L.max(add(v_s, 1), 2.6)) : add(v_c[1], 2.6)); o.push(["box", [sub(v_x, div(v_k[3], 2)), v_y, add(v_x, div(v_k[3], 2)), add(v_y, v_k[2])], 2, sub(add(v_k[4], mul((sub(L.max(1, v_k[1]), 1)), v_k[5])), 2), 0]); } } return o; })(), v_top, L.concat(((v_more < 0) ? [["wide", add(v_bn_sum(v_Q, v_n), mul((sub(v_n, 1)), v_t)), v_W]] : []), ((add(v_bn_most((() => { const o = []; for (const v_k of v_I) { o.push(v_k[2]); } return o; })()), (((v_s > 0) ? 3.6 : 5.2))) > v_D) ? [["deep", add(add(v_bn_most((() => { const o = []; for (const v_k of v_I) { o.push(v_k[2]); } return o; })()), (((v_s > 0) ? 3.6 : 5.2))), v_s), add(v_D, v_s)]] : []), ((v_top > v_h) ? [["high", v_top, v_h]] : []))]; })(); }
function v_bn_spare(v_R) { return (() => { const v_S = (() => { const o = []; for (const v_b of v_R) { { const v_x = sub(v_b[2], v_b[0]); const v_y = sub(v_b[3], v_b[1]); o.push((((v_x < 20) || (v_y < 20)) ? 0 : mul(v_x, v_y))); } } return o; })(); const v_m = v_bn_most(v_S); return ((v_m > 0) ? (() => { const o = []; for (const v_i of rng(0, 1, sub(L.len(v_R), 1))) { if (same(v_S[v_i], v_m)) { o.push(["cell", v_R[v_i], 0, 4, 3, 0]); } } return o; })() : []); })(); }
function v_bn_spread(v_w, v_W) { return (() => { const v_n = L.len(v_w); const v_more = div((sub(v_W, v_bn_sum(v_w, v_n))), (add(v_n, 1))); return (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(add(add(v_bn_sum(v_w, v_i), div(v_w[v_i], 2)), mul(L.max(0, v_more), (add(v_i, 1))))); } return o; })(); })(); }
function v_bn_plan_tools(v_P, v_B, v_h) { return (() => { const v_kind = "tools"; const v_n = v_bn_get(v_kind, v_P, "count"); const v_d = v_bn_get(v_kind, v_P, "handle"); const v_L = v_bn_get(v_kind, v_P, "length"); const v_q = L.min(v_L, v_bn_get(v_kind, v_P, "shortest")); const v_f = L.min(v_bn_get(v_kind, v_P, "shaft"), v_bn_get(v_kind, v_P, "handle")); const v_pl = v_bn_get(v_kind, v_P, "play"); const v_s = v_bn_get(v_kind, v_P, "strip"); const v_edge = same(v_bn_get(v_kind, v_P, "way"), "edge"); const v_H = (v_edge ? v_bn_get(v_kind, v_P, "high") : v_d); const v_W = sub(v_B[2], v_B[0]); const v_D = sub(v_B[3], v_B[1]); const v_y0 = add(add(v_B[1], v_s), (((v_s > 0) ? 1 : 2))); const v_X = v_bn_spread((() => { const o = []; for (const v_i of rng(1, 1, v_n)) { o.push(add(v_d, ((v_edge ? 3.6 : 2)))); } return o; })(), v_W); const v_za = add(div(v_d, 2), 0.6); const v_zt = v_bn_up(L.min(v_h, (v_edge ? v_bn_clamp(mul(0.42, v_H), 12, 30) : add(v_za, 1)))); const v_ya = add(v_y0, ((v_edge ? mul(0.2, v_q) : L.min(30, mul(0.16, v_q))))); const v_yb = add(v_y0, ((v_edge ? mul(0.68, v_q) : L.max(sub(v_q, 16), add(mul(0.5, v_L), 6))))); return [v_zt, [["cell", v_B, 0, 3, 2, 0]], L.concat((() => { const o = []; for (const v_k of [0, 1]) { o.push(["comb", v_B[0], v_B[2], (same(v_k, 0) ? v_ya : v_yb), (v_edge ? 6 : 8), 0, v_zt, (() => { const o = []; for (const v_x of v_X) { o.push((v_edge ? [add(v_B[0], v_x), add(add(v_d, 1.4), v_pl), 0, 0, 0] : (same(v_k, 0) ? [add(v_B[0], v_x), add(add(v_d, 1), v_pl), sub(sub(v_za, div(v_d, 2)), 0.5), 1, 0] : [add(v_B[0], v_x), add(add(v_f, 1), v_pl), sub(sub(v_za, div(v_f, 2)), 0.5), 1, 0]))); } return o; })()]); } return o; })(), ((v_s > 0) ? [["ledge", v_B[0], v_B[2], v_B[1], 1, v_s, v_zt]] : [])), ((v_s > 0) ? (() => { const v_own = (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { if (!same(v_bn_label(v_P, v_kind, v_i), "")) { o.push(1); } } return o; })(); return ((L.len(v_own) > 1) ? (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push([add(v_B[0], v_X[v_i]), add(v_B[1], div(v_s, 2)), v_zt, v_d, sub(v_s, 3), v_bn_label(v_P, v_kind, v_i), 0, v_i]); } return o; })() : [[div((add(v_B[0], v_B[2])), 2), add(v_B[1], div(v_s, 2)), v_zt, sub(v_W, 6), sub(v_s, 3), v_bn_label(v_P, v_kind, 0), 0, 0]]); })() : []), (() => { const o = []; for (const v_x of v_X) { o.push(...(v_edge ? [["box", [sub(add(v_B[0], v_x), div(v_d, 2)), v_y0, add(add(v_B[0], v_x), div(v_d, 2)), add(v_y0, v_L)], 0.1, v_H, 0]] : [["ycyl", add(v_B[0], v_x), v_y0, add(v_y0, mul(0.45, v_L)), v_za, v_d], ["ycyl", add(v_B[0], v_x), add(v_y0, mul(0.45, v_L)), add(v_y0, v_L), v_za, v_f]])); } return o; })(), (v_edge ? v_H : add(v_d, 0.6)), L.concat(((mul(v_n, (add(v_d, ((v_edge ? 3.6 : 2))))) > v_W) ? [["wide", mul(v_n, (add(v_d, ((v_edge ? 3.6 : 2))))), v_W]] : []), ((add(add(v_L, 3), v_s) > v_D) ? [["deep", add(add(v_L, 3), v_s), v_D]] : []), ((v_H > v_h) ? [["high", v_H, v_h]] : []))]; })(); }
function v_bn_wrench(v_q) { return (L.is_list(v_q) ? v_q : [L.str(v_q), add(mul(8.6, v_q), 62), add(mul(2.1, v_q), 2.6), add(mul(1.42, v_q), 1.2), add(mul(0.52, v_q), 2.4), add(mul(0.8, v_q), 1), add(mul(0.36, v_q), 0.8)]); }
function v_bn_wrench_x(v_A, v_i, v_flat) { return ((v_i <= 0) ? 0 : add(v_bn_wrench_x(v_A, sub(v_i, 1), v_flat), ((v_flat ? add(div(L.max(add(v_A[sub(v_i, 1)][2], v_A[v_i][3]), add(v_A[sub(v_i, 1)][3], v_A[v_i][2])), 2), 2) : L.max(add(div((add(v_A[sub(v_i, 1)][4], v_A[v_i][4])), 2), 2), div((add(v_bn_text_w(v_A[sub(v_i, 1)][0]), v_bn_text_w(v_A[v_i][0]))), 2)))))); }
function v_bn_wrenches(v_P) { return (() => { const v_kind = "wrenches"; const v_A = (() => { const o = []; for (const v_q of v_bn_get(v_kind, v_P, "sizes")) { o.push(v_bn_wrench(v_q)); } return o; })(); const v_m = v_bn_most((() => { const o = []; for (const v_a of v_A) { o.push(v_a[1]); } return o; })()); const v_g = v_bn_get(v_kind, v_P, "longest"); const v_f = ((v_g > 0) ? div(v_g, v_m) : 1); return (() => { const o = []; for (const v_a of v_A) { o.push([v_a[0], mul(v_a[1], v_f), v_a[2], v_a[3], v_a[4], v_a[5], v_a[6]]); } return o; })(); })(); }
function v_bn_wrench_room(v_P) { return (() => { const v_A = v_bn_wrenches(v_P); const v_n = L.len(v_A); const v_flat = same(v_bn_get("wrenches", v_P, "way"), "flat"); const v_j = (v_flat ? 2 : 4); return [add(add(v_bn_wrench_x(v_A, sub(v_n, 1), v_flat), div((add(v_A[0][v_j], v_A[sub(v_n, 1)][v_j])), 2)), 3), add(add(v_bn_most((() => { const o = []; for (const v_a of v_A) { o.push(v_a[1]); } return o; })()), 3), v_bn_get("wrenches", v_P, "strip"))]; })(); }
function v_bn_line(v_X, v_Y, v_v) { return (() => { const v_n = L.len(v_X); const v_F = ((v_n < 2) ? [[0, v_Y[0], 0]] : (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 2))) { for (const v_j of rng(add(v_i, 1), 1, sub(v_n, 1))) { { const v_k = div((sub(v_Y[v_j], v_Y[v_i])), (sub(v_X[v_j], v_X[v_i]))); const v_a = sub(v_Y[v_i], mul(v_k, v_X[v_i])); if ((L.min((() => { const o = []; for (const v_m of rng(0, 1, sub(v_n, 1))) { o.push(mul(v_v, (sub(sub(v_Y[v_m], v_a), mul(v_k, v_X[v_m]))))); } return o; })()) > neg(0.01))) { o.push([v_bn_sum((() => { const o = []; for (const v_m of rng(0, 1, sub(v_n, 1))) { o.push(mul(v_v, (sub(sub(v_Y[v_m], v_a), mul(v_k, v_X[v_m]))))); } return o; })(), v_n), v_a, v_k]); } } } } return o; })()); const v_b = L.min((() => { const o = []; for (const v_f of v_F) { o.push(v_f[0]); } return o; })()); return (() => { const o = []; for (const v_f of v_F) { if (same(v_f[0], v_b)) { o.push([v_f[1], v_f[2]]); } } return o; })()[0]; })(); }
function v_bn_plan_wrenches(v_P, v_B, v_h) { return (() => { const v_kind = "wrenches"; const v_A = v_bn_wrenches(v_P); const v_n = L.len(v_A); const v_s = v_bn_get(v_kind, v_P, "strip"); const v_pl = v_bn_get(v_kind, v_P, "play"); const v_flat = same(v_bn_get(v_kind, v_P, "way"), "flat"); const v_j = (v_flat ? 2 : 4); const v_W = sub(v_B[2], v_B[0]); const v_D = sub(v_B[3], v_B[1]); const v_R = v_bn_wrench_room(v_P); const v_g = L.max(0, div((sub(v_W, v_R[0])), (add(v_n, 1)))); const v_X = (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(add(add(add(add(add(v_B[0], 1.5), v_g), div(v_A[0][v_j], 2)), v_bn_wrench_x(v_A, v_i, v_flat)), mul(v_i, v_g))); } return o; })(); const v_y0 = add(add(v_B[1], v_s), (((v_s > 0) ? 1 : 2))); const v_big = v_bn_most((() => { const o = []; for (const v_k of v_A) { o.push(v_k[(v_flat ? 4 : 2)]); } return o; })()); const v_zc = add(div(v_big, 2), 0.6); const v_zt = v_bn_up(L.min(v_h, add(v_zc, ((v_flat ? 2 : 4))))); const v_odd = (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push((v_flat && same((v_i % 2), 1))); } return o; })(); const v_front = (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(v_A[v_i][(v_odd[v_i] ? 3 : 2)]); } return o; })(); const v_back = (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(v_A[v_i][(v_odd[v_i] ? 2 : 3)]); } return o; })(); const v_fw = (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(div(((v_flat ? v_front[v_i] : v_A[v_i][4])), 2)); } return o; })(); const v_bw = (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(div(((v_flat ? v_back[v_i] : v_A[v_i][4])), 2)); } return o; })(); const v_fa = v_bn_line((() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { for (const v_v of [neg(1), 1]) { o.push(add(v_X[v_i], mul(v_v, v_fw[v_i]))); } } return o; })(), (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { for (const v_v of [neg(1), 1]) { o.push(add(v_front[v_i], 5)); } } return o; })(), neg(1)); const v_fb = v_bn_line((() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { for (const v_v of [neg(1), 1]) { o.push(add(v_X[v_i], mul(v_v, v_bw[v_i]))); } } return o; })(), (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { for (const v_v of [neg(1), 1]) { o.push(L.min(mul(0.8, v_A[v_i][1]), sub(sub(v_A[v_i][1], v_back[v_i]), 4.5))); } } return o; })(), 1); return [v_zt, [["cell", v_B, 0, 3, 2, 0]], L.concat((() => { const o = []; for (const v_f of [v_fa, v_fb]) { o.push(["comb", v_B[0], v_B[2], add(add(v_y0, v_f[0]), mul(v_f[1], v_B[0])), 6, v_f[1], v_zt, (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push((v_flat ? [v_X[v_i], add(add(v_A[v_i][5], 1.6), v_pl), sub(sub(v_zc, div(v_A[v_i][6], 2)), 0.5), 0, 0] : [v_X[v_i], add(add(v_A[v_i][6], 1.2), v_pl), sub(sub(v_zc, div(v_A[v_i][5], 2)), 0.5), 0, 0])); } return o; })()]); } return o; })(), ((v_s > 0) ? [["ledge", v_B[0], v_B[2], v_B[1], 1, v_s, v_zt]] : [])), ((v_s > 0) ? (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { { const v_r = sub((((same(v_i, 0) || same(v_i, sub(v_n, 1))) ? add(mul(2, L.min(sub(v_X[v_i], v_B[0]), sub(v_B[2], v_X[v_i]))), 0.6) : div((sub(v_X[L.min(sub(v_n, 1), add(v_i, 1))], v_X[sub(v_i, 1)])), 2))), 0.8); o.push([v_X[v_i], add(v_B[1], div(v_s, 2)), v_zt, v_r, sub(v_s, 2), v_A[v_i][0], 0, v_i]); } } return o; })() : []), (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { { const v_k = v_A[v_i]; const v_x = v_X[v_i]; const v_o = (v_odd[v_i] ? 3 : 2); const v_r = (v_odd[v_i] ? 2 : 3); const v_q = (v_flat ? 4 : 0); const v_m = (v_flat ? 1 : 0); const v_wo = div(v_k[v_o], 2); const v_wr = div(v_k[v_r], 2); const v_th = div(v_k[4], 2); const v_ys = [v_y0, add(v_y0, v_k[v_o]), sub(add(v_y0, v_k[1]), v_k[v_r]), add(v_y0, v_k[1])]; o.push(...(v_flat ? [["box", [sub(v_x, v_wo), v_ys[0], add(v_x, v_wo), v_ys[1]], sub(v_zc, v_th), v_k[4], 0], ["box", [sub(v_x, div(v_k[5], 2)), v_ys[1], add(v_x, div(v_k[5], 2)), v_ys[2]], sub(v_zc, div(v_k[6], 2)), v_k[6], 0], ["box", [sub(v_x, v_wr), v_ys[2], add(v_x, v_wr), v_ys[3]], sub(v_zc, v_th), v_k[4], 0]] : [["box", [sub(v_x, v_th), v_ys[0], add(v_x, v_th), v_ys[1]], sub(v_zc, v_wo), v_k[v_o], 0], ["box", [sub(v_x, div(v_k[6], 2)), v_ys[1], add(v_x, div(v_k[6], 2)), v_ys[2]], sub(v_zc, div(v_k[5], 2)), v_k[5], 0], ["box", [sub(v_x, v_th), v_ys[2], add(v_x, v_th), v_ys[3]], sub(v_zc, v_wr), v_k[v_r], 0]])); } } return o; })(), add(v_zc, div(v_big, 2)), L.concat(((v_R[0] > v_W) ? [["wide", v_R[0], v_W]] : []), ((v_R[1] > v_D) ? [["deep", v_R[1], v_D]] : []), ((add(v_zc, div(v_big, 2)) > v_h) ? [["high", add(v_zc, div(v_big, 2)), v_h]] : []))]; })(); }
function v_bn_plan_knives(v_P, v_B, v_h) { return (() => { const v_kind = "knives"; const v_n = v_bn_get(v_kind, v_P, "count"); const v_d = v_bn_get(v_kind, v_P, "handle"); const v_L = v_bn_get(v_kind, v_P, "length"); const v_e = v_bn_get(v_kind, v_P, "blade"); const v_q = L.min(v_L, v_bn_get(v_kind, v_P, "shortest")); const v_a = v_bn_get(v_kind, v_P, "lean"); const v_s = v_bn_get(v_kind, v_P, "strip"); const v_pl = v_bn_get(v_kind, v_P, "play"); const v_W = sub(v_B[2], v_B[0]); const v_D = sub(v_B[3], v_B[1]); const v_shift = mul(L.max(v_e, 28), L.sin(v_a)); const v_up = L.max(0, sub(mul(div((add(add(v_d, 1), v_pl)), 2), L.sin(v_a)), 0.6)); const v_w = div((add(v_d, 3.6)), L.cos(v_a)); const v_X = v_bn_spread((() => { const o = []; for (const v_i of rng(1, 1, v_n)) { o.push(v_w); } return o; })(), sub(v_W, v_shift)); const v_top = add(add(add(v_up, 2.2), mul(v_e, L.cos(v_a))), mul(3, L.sin(v_a))); const v_zt = v_bn_up(L.min(v_h, L.max(20, add(add(mul(mul(0.62, v_e), L.cos(v_a)), 1.4), v_up)))); const v_y0 = add(add(v_B[1], v_s), (((v_s > 0) ? 1 : 2))); const v_ends = [add(v_y0, mul(0.62, v_q)), sub(add(v_y0, v_L), 14)]; const v_m = L.max(1, L.ceil(div((sub(v_ends[1], v_ends[0])), 70))); return [v_zt, [["cell", v_B, 0, 3, 2, 0]], L.concat([["comb", v_B[0], v_B[2], add(v_y0, 34), 7, 0, v_zt, (() => { const o = []; for (const v_x of v_X) { o.push([add(v_B[0], v_x), add(add(v_d, 1), v_pl), add(1.4, v_up), 0, v_a]); } return o; })()]], (() => { const o = []; for (const v_k of rng(0, 1, v_m)) { o.push(["comb", v_B[0], v_B[2], add(v_ends[0], div(mul(v_k, (sub(v_ends[1], v_ends[0]))), v_m)), 5, 0, v_zt, (() => { const o = []; for (const v_x of v_X) { o.push([add(v_B[0], v_x), add(4.4, v_pl), add(1.4, v_up), 0, v_a]); } return o; })()]); } return o; })(), ((v_s > 0) ? [["ledge", v_B[0], v_B[2], v_B[1], 1, v_s, v_zt]] : [])), ((v_s > 0) ? [[div((add(v_B[0], v_B[2])), 2), add(v_B[1], div(v_s, 2)), v_zt, sub(v_W, 6), sub(v_s, 3), v_bn_label(v_P, v_kind, 0), 0, 0]] : []), (() => { const o = []; for (const v_x of v_X) { o.push(...[["tilt", add(add(v_B[0], v_x), mul(0.8, L.tan(v_a))), v_y0, add(v_y0, mul(0.36, v_L)), add(2.2, v_up), v_d, 28, v_a, L.max(0, sub(v_e, 28))], ["tilt", add(add(v_B[0], v_x), mul(0.8, L.tan(v_a))), add(v_y0, mul(0.36, v_L)), add(v_y0, v_L), add(2.2, v_up), 3, v_e, v_a, 0]]); } return o; })(), v_top, L.concat(((add(mul(v_n, v_w), v_shift) > v_W) ? [["wide", add(mul(v_n, v_w), v_shift), v_W]] : []), ((add(add(v_L, 3), v_s) > v_D) ? [["deep", add(add(v_L, 3), v_s), v_D]] : []), ((v_top > v_h) ? [["high", v_top, v_h]] : []))]; })(); }
const v_bn_hex = [[1.5, 46.5, 63.5, 91.5, 15.5], [2, 52, 77, 102, 18], [2.5, 58.5, 87.5, 114.5, 20.5], [3, 66, 93, 129, 23], [4, 74, 104, 144, 29], [5, 85, 120, 165, 33], [6, 96, 141, 186, 38], [7, 102, 147, 197, 41], [8, 108, 158, 208, 44], [10, 122, 180, 234, 50], [12, 137, 202, 262, 57]];
function v_bn_look(v_T, v_x, v_c, v_i = 1) { return ((v_x <= v_T[0][0]) ? v_T[0][v_c] : ((v_i >= L.len(v_T)) ? div(mul(v_T[sub(L.len(v_T), 1)][v_c], v_x), v_T[sub(L.len(v_T), 1)][0]) : ((v_x <= v_T[v_i][0]) ? add(v_T[sub(v_i, 1)][v_c], div(mul((sub(v_T[v_i][v_c], v_T[sub(v_i, 1)][v_c])), (sub(v_x, v_T[sub(v_i, 1)][0]))), (sub(v_T[v_i][0], v_T[sub(v_i, 1)][0])))) : v_bn_look(v_T, v_x, v_c, add(v_i, 1))))); }
function v_bn_hexkeys(v_P) { return (() => { const o = []; for (const v_q of v_bn_get("hexkeys", v_P, "sizes")) { o.push([v_q, v_bn_look(v_bn_hex, v_q, add(1, v_bn_get("hexkeys", v_P, "arm"))), v_bn_look(v_bn_hex, v_q, 4), mul(1.14, v_q)]); } return o; })(); }
function v_bn_hex_at(v_K, v_i, v_g) { return ((v_i <= 0) ? 0 : add(add(v_bn_hex_at(v_K, sub(v_i, 1), v_g), div((add(v_K[sub(v_i, 1)][3], v_K[v_i][3])), 2)), v_g)); }
function v_bn_hex_room(v_P, v_g) { return (() => { const v_K = v_bn_hexkeys(v_P); const v_n = L.len(v_K); const v_c = add(div(v_K[0][3], 2), 2); return [add(v_bn_most((() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(add(add(v_c, v_bn_hex_at(v_K, v_i, v_g)), v_K[v_i][2])); } return o; })()), 13), add(v_bn_most((() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(add(sub(add(v_c, v_bn_hex_at(v_K, v_i, v_g)), div(v_K[v_i][3], 2)), v_K[v_i][1])); } return o; })()), 2.5)]; })(); }
function v_bn_plan_hexkeys(v_P, v_B, v_h) { return (() => { const v_kind = "hexkeys"; const v_K = v_bn_hexkeys(v_P); const v_n = L.len(v_K); const v_W = sub(v_B[2], v_B[0]); const v_D = sub(v_B[3], v_B[1]); const v_R = v_bn_hex_room(v_P, 3); const v_g = ((v_n > 1) ? add(3, v_bn_clamp(L.min(div((sub(v_W, v_R[0])), (sub(v_n, 1))), div((sub(v_D, v_R[1])), (sub(v_n, 1)))), 0, 3)) : 3); const v_Q = v_bn_hex_room(v_P, v_g); const v_pl = v_bn_get(v_kind, v_P, "play"); const v_hb = v_bn_up(L.max(5, add(mul(0.6, v_K[0][3]), 1))); const v_ex = L.max(0, div((sub(v_W, v_Q[0])), 2)); const v_ey = L.max(0, div((sub(v_D, v_Q[1])), 2)); const v_C = (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push([add(add(add(add(v_B[0], v_ex), 2), div(v_K[0][3], 2)), v_bn_hex_at(v_K, v_i, v_g)), add(add(add(add(v_B[1], v_ey), 2), div(v_K[0][3], 2)), v_bn_hex_at(v_K, v_i, v_g))]); } return o; })(); const v_last = add(v_C[sub(v_n, 1)][1], 3); const v_y1 = L.min((() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(add(v_C[v_i][1], v_K[v_i][1])); } return o; })()); const v_m = add(div((add(v_last, v_y1)), 2), 3); const v_r = L.min(11, sub(div((sub(v_y1, v_last)), 2), 3)); return [v_hb, L.concat((() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(["ell", v_C[v_i][0], v_C[v_i][1], add(add(v_K[v_i][3], 0.7), v_pl), add(v_K[v_i][1], 0.8), add(v_K[v_i][2], 0.8), sub(v_hb, mul(0.62, v_K[v_i][3]))]); } return o; })(), [["band", [[sub(sub(v_C[0][0], div(v_K[0][3], 2)), 0.5), sub(v_m, v_r)], [add(add(v_C[sub(v_n, 1)][0], div(v_K[sub(v_n, 1)][3], 2)), 4), sub(v_m, v_r)], [add(add(v_C[sub(v_n, 1)][0], div(v_K[sub(v_n, 1)][3], 2)), 4), add(v_m, v_r)], [sub(sub(v_C[0][0], div(v_K[0][3], 2)), 0.5), add(v_m, v_r)]], L.max(0.4, sub(sub(v_hb, mul(0.62, v_K[0][3])), 1)), 3]], v_bn_spare(L.concat((() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 2))) { o.push([add(v_bn_most((() => { const o = []; for (const v_j of rng(0, 1, v_i)) { o.push(add(v_C[v_j][0], v_K[v_j][2])); } return o; })()), (((v_bn_get(v_kind, v_P, "strip") > 0) ? 14 : 3))), add(v_B[1], 1), sub(v_B[2], 1), sub(v_C[add(v_i, 1)][1], L.max(3.2, add(div(v_K[add(v_i, 1)][3], 2), 2)))]); } return o; })(), [[add(v_bn_most((() => { const o = []; for (const v_j of rng(0, 1, sub(v_n, 1))) { o.push(add(v_C[v_j][0], v_K[v_j][2])); } return o; })()), (((v_bn_get(v_kind, v_P, "strip") > 0) ? 14 : 3))), add(v_B[1], 1), sub(v_B[2], 1), sub(v_B[3], 1)]]))), [], ((v_bn_get(v_kind, v_P, "strip") > 0) ? (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push([add(add(v_C[v_i][0], v_K[v_i][2]), 7), v_C[v_i][1], v_hb, 10, L.max(4.4, L.min(6, sub(add(v_K[v_i][3], v_g), 1.4))), L.str(v_K[v_i][0]), 0, v_i]); } return o; })() : []), (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { { const v_z = add(add(sub(v_hb, mul(0.62, v_K[v_i][3])), div(v_K[v_i][3], 2)), 0.05); const v_d = v_K[v_i][3]; o.push(...[["ycyl", v_C[v_i][0], v_C[v_i][1], add(sub(v_C[v_i][1], div(v_d, 2)), v_K[v_i][1]), v_z, v_d], ["xcyl", v_C[v_i][0], add(sub(v_C[v_i][0], div(v_d, 2)), v_K[v_i][2]), v_C[v_i][1], v_z, v_d]]); } } return o; })(), add(v_hb, mul(0.4, v_K[0][3])), L.concat(((v_R[0] > v_W) ? [["wide", v_R[0], v_W]] : []), ((v_R[1] > v_D) ? [["deep", v_R[1], v_D]] : []))]; })(); }
const v_bn_drill = [[1, 34], [1.5, 40], [2, 49], [2.5, 57], [3, 61], [3.5, 70], [4, 75], [4.5, 80], [5, 86], [5.5, 93], [6, 93], [6.5, 101], [7, 109], [8, 117], [9, 125], [10, 133], [11, 142], [12, 151], [13, 151]];
function v_bn_grooves(v_P) { return (() => { const v_kind = "grooves"; const v_S = v_bn_get(v_kind, v_P, "sizes"); return ((L.len(v_S) > 0) ? (() => { const o = []; for (const v_d of v_S) { o.push((L.is_list(v_d) ? v_d : [L.str(v_d), v_d, v_bn_look(v_bn_drill, v_d, 1)])); } return o; })() : (() => { const o = []; for (const v_i of rng(1, 1, v_bn_get(v_kind, v_P, "count"))) { o.push(["", v_bn_get(v_kind, v_P, "d"), v_bn_get(v_kind, v_P, "length")]); } return o; })()); })(); }
function v_bn_groove_w(v_P) { return (() => { const v_named = (L.len(v_bn_get("grooves", v_P, "sizes")) > 0); return (() => { const o = []; for (const v_g of v_bn_grooves(v_P)) { o.push(L.max(add(v_g[1], ((v_named ? 3 : 1.6))), (v_named ? v_bn_text_w(v_g[0]) : 0))); } return o; })(); })(); }
function v_bn_plan_grooves(v_P, v_B, v_h) { return (() => { const v_kind = "grooves"; const v_G = v_bn_grooves(v_P); const v_n = L.len(v_G); const v_Q = v_bn_groove_w(v_P); const v_s = v_bn_get(v_kind, v_P, "strip"); const v_pl = v_bn_get(v_kind, v_P, "play"); const v_named = (L.len(v_bn_get(v_kind, v_P, "sizes")) > 0); const v_W = sub(v_B[2], v_B[0]); const v_D = sub(v_B[3], v_B[1]); const v_X = v_bn_spread(v_Q, v_W); const v_dm = v_bn_most((() => { const o = []; for (const v_g of v_G) { o.push(v_g[1]); } return o; })()); const v_L = v_bn_most((() => { const o = []; for (const v_g of v_G) { o.push(v_g[2]); } return o; })()); const v_hb = v_bn_up(L.max(4, add(mul(0.55, v_dm), 1))); const v_y0 = add(add(v_B[1], v_s), (((v_s > 0) ? 0 : 1.5))); const v_a = v_G[0]; const v_b = v_G[sub(v_n, 1)]; const v_r = L.min(11, mul(0.3, L.min(v_a[2], v_b[2]))); const v_mid = [add(v_y0, mul(0.5, v_a[2])), add(v_y0, mul(0.5, v_b[2]))]; const v_xa = sub(sub(add(v_B[0], v_X[0]), div(v_a[1], 2)), 0.6); const v_xb = add(add(add(v_B[0], v_X[sub(v_n, 1)]), div(v_b[1], 2)), 0.6); return [v_hb, L.concat((() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(["groove", add(v_B[0], v_X[v_i]), v_y0, add(add(v_y0, v_G[v_i][2]), 1.5), sub(v_hb, mul(0.05, v_G[v_i][1])), add(add(v_G[v_i][1], 0.5), v_pl)]); } return o; })(), [["band", [[v_xa, sub(v_mid[0], v_r)], [v_xb, sub(v_mid[1], v_r)], [v_xb, add(v_mid[1], v_r)], [v_xa, add(v_mid[0], v_r)]], L.max(0.4, sub(sub(v_hb, mul(0.55, v_dm)), 1.5)), 3]], v_bn_spare((() => { const o = []; for (const v_i of rng(1, 1, sub(v_n, 1))) { o.push([sub(add(v_B[0], v_X[v_i]), div(v_Q[v_i], 2)), add(add(v_y0, v_G[v_i][2]), 4.5), sub(v_B[2], 1), sub(v_B[3], 1)]); } return o; })())), [], ((v_s > 0) ? ((v_named ? (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { { const v_q = sub(add(v_Q[v_i], L.max(0, div((sub(v_W, v_bn_sum(v_Q, v_n))), (add(v_n, 1))))), 1); o.push([add(v_B[0], v_X[v_i]), add(v_B[1], div(v_s, 2)), v_hb, v_q, sub(v_s, 1.5), v_G[v_i][0], 0, v_i]); } } return o; })() : [[div((add(v_B[0], v_B[2])), 2), add(v_B[1], div(v_s, 2)), v_hb, sub(v_W, 6), sub(v_s, 3), v_bn_label(v_P, v_kind, 0), 0, 0]])) : []), (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(["ycyl", add(v_B[0], v_X[v_i]), add(v_y0, 0.7), add(add(v_y0, 0.7), v_G[v_i][2]), sub(v_hb, mul(0.05, v_G[v_i][1])), v_G[v_i][1]]); } return o; })(), add(v_hb, mul(0.5, v_dm)), L.concat(((v_bn_sum(v_Q, v_n) > v_W) ? [["wide", v_bn_sum(v_Q, v_n), v_W]] : []), ((add(add(v_L, 3), v_s) > v_D) ? [["deep", add(add(v_L, 3), v_s), v_D]] : []))]; })(); }
const v_bn_sock_14 = [[4, 13], [8, 13], [9, 14], [10, 14.5], [11, 16], [12, 17], [13, 18], [14, 20], [15, 21.5]];
const v_bn_sock_38 = [[6, 18], [12, 18], [13, 20], [14, 22], [15, 24], [17, 24], [19, 26], [21, 28], [22, 32], [24, 33]];
const v_bn_sock_12 = [[10, 24], [16, 24], [18, 26], [19, 26.5], [20, 28], [22, 30.5], [24, 33], [27, 36.5], [30, 40], [32, 42]];
function v_bn_sizes(v_P) { return (() => { const v_kind = "sizes"; const v_I = v_bn_get(v_kind, v_P, "items"); const v_v = v_bn_get(v_kind, v_P, "drive"); return ((L.len(v_I) > 0) ? v_I : (() => { const o = []; for (const v_q of v_bn_get(v_kind, v_P, "sizes")) { o.push([L.str(v_q), v_bn_look(((v_v < 0.3) ? v_bn_sock_14 : ((v_v < 0.45) ? v_bn_sock_38 : v_bn_sock_12)), v_q, 1), ((v_v < 0.3) ? 23 : ((v_v < 0.45) ? 30 : 38))]); } return o; })()); })(); }
function v_bn_size_y(v_k) { return mul(v_k[1], ((((L.len(v_k) > 3) && same(v_k[3], 6)) ? 1.155 : 1))); }
function v_bn_size_w(v_I, v_s) { return (() => { const o = []; for (const v_k of v_I) { o.push(L.max(add(v_k[1], 2.6), ((v_s > 0) ? add(mul(3.4, L.len(v_k[0])), 1.5) : 0))); } return o; })(); }
function v_bn_row_n(v_Q, v_W, v_i, v_x = 0) { return (((v_i >= L.len(v_Q)) || (add(v_x, v_Q[v_i]) > v_W)) ? 0 : add(1, v_bn_row_n(v_Q, v_W, add(v_i, 1), add(v_x, v_Q[v_i])))); }
function v_bn_rows(v_Q, v_W, v_i = 0) { return ((v_i >= L.len(v_Q)) ? [] : (() => { const v_n = L.max(1, v_bn_row_n(v_Q, v_W, v_i)); return L.concat([[v_i, v_n]], v_bn_rows(v_Q, v_W, add(v_i, v_n))); })()); }
function v_bn_size_rows(v_P, v_W) { return (() => { const v_I = v_bn_sizes(v_P); const v_s = v_bn_get("sizes", v_P, "strip"); const v_R = v_bn_rows(v_bn_size_w(v_I, v_s), v_W); return (() => { const o = []; for (const v_r of v_R) { o.push([v_r[0], v_r[1], add(add(v_bn_most((() => { const o = []; for (const v_k of rng(v_r[0], 1, sub(add(v_r[0], v_r[1]), 1))) { o.push(v_bn_size_y(v_I[v_k])); } return o; })()), 2), (((v_s > 0) ? 6 : 0)))]); } return o; })(); })(); }
function v_bn_plan_sizes(v_P, v_B, v_h) { return (() => { const v_kind = "sizes"; const v_I = v_bn_sizes(v_P); const v_s = ((v_bn_get(v_kind, v_P, "strip") > 0) ? 6 : 0); const v_pl = v_bn_get(v_kind, v_P, "play"); const v_W = sub(sub(v_B[2], v_B[0]), 1); const v_D = sub(v_B[3], v_B[1]); const v_Q = v_bn_size_w(v_I, v_s); const v_R = v_bn_size_rows(v_P, v_W); const v_m = L.len(v_R); const v_need = v_bn_sum((() => { const o = []; for (const v_r of v_R) { o.push(v_r[2]); } return o; })(), v_m); const v_g = L.max(0, div((sub(v_D, v_need)), (add(v_m, 1)))); const v_ht = v_bn_most((() => { const o = []; for (const v_k of v_I) { o.push(v_k[2]); } return o; })()); const v_hb = v_bn_up(L.min(v_h, v_bn_clamp(mul(0.42, v_ht), 9, 18))); const v_C = (() => { const o = []; for (const v_j of rng(0, 1, sub(v_m, 1))) { { const v_r = v_R[v_j]; const v_q = (() => { const o = []; for (const v_k of rng(v_r[0], 1, sub(add(v_r[0], v_r[1]), 1))) { o.push(v_Q[v_k]); } return o; })(); const v_X = v_bn_spread(v_q, v_W); const v_y = add(add(v_B[1], mul(v_g, (add(v_j, 1)))), v_bn_sum((() => { const o = []; for (const v_r of v_R) { o.push(v_r[2]); } return o; })(), v_j)); o.push(...(() => { const o = []; for (const v_k of rng(0, 1, sub(v_r[1], 1))) { o.push([add(add(v_B[0], 0.5), v_X[v_k]), add(add(v_y, v_s), div((sub(v_r[2], v_s)), 2)), v_y, add(v_r[0], v_k), v_q[v_k]]); } return o; })()); } } return o; })(); return [v_hb, (() => { const o = []; for (const v_c of v_C) { o.push(["hole", v_c[0], v_c[1], add(add(v_I[v_c[3]][1], 0.7), v_pl), 0, ((L.len(v_I[v_c[3]]) > 3) ? v_I[v_c[3]][3] : 0)]); } return o; })(), [], ((v_s > 0) ? (() => { const o = []; for (const v_c of v_C) { o.push([v_c[0], add(v_c[2], div((sub(sub(v_c[1], div(v_bn_size_y(v_I[v_c[3]]), 2)), v_c[2])), 2)), v_hb, sub(v_c[4], 0.8), 4.4, v_I[v_c[3]][0], 0, v_c[3]]); } return o; })() : []), (() => { const o = []; for (const v_c of v_C) { { const v_k = v_I[v_c[3]]; o.push(["cyl", v_c[0], v_c[1], 0.1, v_k[1], v_k[2], ((L.len(v_k) > 3) ? v_k[3] : 0)]); } } return o; })(), v_ht, L.concat(((v_need > v_D) ? [["deep", v_need, v_D]] : []), ((L.max(v_Q) > v_W) ? [["wide", L.max(v_Q), v_W]] : []), ((v_ht > v_h) ? [["high", v_ht, v_h]] : []))]; })(); }
function v_bn_round_way(v_P, v_h) { return (() => { const v_w = v_bn_get("rounds", v_P, "way"); return (same(v_w, "auto") ? (((v_bn_get("rounds", v_P, "high") <= v_h) ? "stand" : "lie")) : v_w); })(); }
function v_bn_round_grid(v_P, v_W, v_D, v_h) { return (() => { const v_kind = "rounds"; const v_d = v_bn_get(v_kind, v_P, "d"); const v_H = v_bn_get(v_kind, v_P, "high"); const v_p = add(add(v_d, 0.8), v_bn_get(v_kind, v_P, "gap")); const v_v = v_bn_get(v_kind, v_P, "sides"); const v_lie = same(v_bn_round_way(v_P, v_h), "lie"); return (v_lie ? [L.floor(div((sub(v_W, 0.4)), (add(v_d, 1.4)))), L.floor(div((add(v_D, 1)), (add(v_H, 3)))), 0] : (() => { const v_nx = L.floor(div((add(v_W, 0.2)), v_p)); const v_ny = L.floor(div((add(v_D, 0.2)), v_p)); const v_my = add(1, L.floor(div((sub(add(v_D, 0.2), v_p)), (mul(v_p, 0.8661))))); const v_half = (add(mul(v_nx, v_p), div(v_p, 2)) <= add(v_W, 0.2)); const v_c = (v_half ? mul(v_nx, v_my) : sub(mul(v_nx, v_my), L.floor(div(v_my, 2)))); return ((((!same(v_v, 4) && (v_nx > 1)) && (v_my > v_ny)) && (v_c > mul(v_nx, v_ny))) ? [v_nx, v_my, (v_half ? 2 : 1)] : [v_nx, v_ny, 0]); })()); })(); }
function v_bn_round_n(v_g) { return (same(v_g[2], 1) ? sub(mul(v_g[0], v_g[1]), L.floor(div(v_g[1], 2))) : mul(v_g[0], v_g[1])); }
function v_bn_plan_rounds(v_P, v_B, v_h) { return (() => { const v_kind = "rounds"; const v_d = v_bn_get(v_kind, v_P, "d"); const v_H = v_bn_get(v_kind, v_P, "high"); const v_v = v_bn_get(v_kind, v_P, "sides"); const v_s0 = v_bn_get(v_kind, v_P, "strip"); const v_g0 = v_bn_round_grid(v_P, sub(v_B[2], v_B[0]), sub(sub(v_B[3], v_B[1]), v_s0), v_h); const v_s = (((v_s0 > 0) && (v_g0[1] > 0)) ? v_bn_clamp(sub(sub(sub(v_B[3], v_B[1]), mul(v_g0[1], ((same(v_bn_round_way(v_P, v_h), "lie") ? add(v_H, 3) : ((v_g0[2] > 0) ? mul((add(add(v_d, 0.8), v_bn_get(v_kind, v_P, "gap"))), (add(0.8661, div(0.134, v_g0[1])))) : add(add(v_d, 0.8), v_bn_get(v_kind, v_P, "gap"))))))), 0.4), v_s0, 11) : v_s0); const v_pl = v_bn_get(v_kind, v_P, "play"); const v_lie = same(v_bn_round_way(v_P, v_h), "lie"); const v_want = v_bn_get(v_kind, v_P, "count"); const v_W = sub(v_B[2], v_B[0]); const v_D = sub(sub(v_B[3], v_B[1]), v_s); const v_y0 = add(v_B[1], v_s); const v_g = v_bn_round_grid(v_P, v_W, v_D, v_h); const v_n = L.max(1, v_g[0]); const v_m = L.max(1, v_g[1]); const v_hold = v_bn_get(v_kind, v_P, "hold"); const v_hb = v_bn_up(L.min(v_h, (v_lie ? L.max(5, add(mul(0.38, v_d), 1)) : ((v_hold > 0) ? v_hold : v_bn_clamp(mul(0.36, v_H), 8, 28))))); const v_p = add(add(v_d, 0.8), v_bn_get(v_kind, v_P, "gap")); const v_pm = mul(1.35, v_p); const v_px = (v_lie ? div(v_W, v_n) : L.min(v_pm, div((sub(v_W, v_p)), L.max(1, add(sub(v_n, 1), ((same(v_g[2], 2) ? 0.5 : 0))))))); const v_py = (v_lie ? div(v_D, v_m) : ((v_m > 1) ? L.min(v_pm, div((sub(v_D, v_p)), (sub(v_m, 1)))) : 0)); const v_wx = mul((add(sub(v_n, 1), ((same(v_g[2], 2) ? 0.5 : 0)))), v_px); const v_wy = mul((sub(v_m, 1)), v_py); const v_C = (() => { const o = []; for (const v_j of rng(0, 1, sub(v_m, 1))) { for (const v_i of rng(0, 1, sub(sub(v_n, 1), (((same(v_g[2], 1) && same((v_j % 2), 1)) ? 1 : 0))))) { o.push([add(div((add(v_B[0], v_B[2])), 2), ((v_lie ? mul((sub(v_i, div((sub(v_n, 1)), 2))), v_px) : add(add(div(neg(v_wx), 2), mul(v_i, v_px)), ((((v_g[2] > 0) && same((v_j % 2), 1)) ? div(v_px, 2) : 0)))))), add(add(v_y0, div(v_D, 2)), mul((sub(v_j, div((sub(v_m, 1)), 2))), v_py))]); } } return o; })(); const v_za = add(div(v_d, 2), 0.6); const v_L = add(v_H, 1.2); return [v_hb, (v_lie ? L.concat((() => { const o = []; for (const v_c of v_C) { o.push(["groove", v_c[0], sub(v_c[1], div(v_L, 2)), add(v_c[1], div(v_L, 2)), v_za, add(add(v_d, 0.6), v_pl)]); } return o; })(), (() => { const o = []; for (const v_j of rng(0, 1, ((v_d < 18) ? sub(v_m, 1) : neg(1)))) { { const v_y = add(add(v_y0, div(v_D, 2)), mul((sub(v_j, div((sub(v_m, 1)), 2))), v_py)); const v_r = L.min(11, mul(0.27, v_H)); o.push(["band", [[sub(v_C[0][0], div(v_d, 2)), sub(v_y, v_r)], [add(v_C[sub(v_n, 1)][0], div(v_d, 2)), sub(v_y, v_r)], [add(v_C[sub(v_n, 1)][0], div(v_d, 2)), add(v_y, v_r)], [sub(v_C[0][0], div(v_d, 2)), add(v_y, v_r)]], 0.4, 3]); } } return o; })()) : (() => { const o = []; for (const v_c of v_C) { o.push(["hole", v_c[0], v_c[1], add(add(v_d, 0.8), v_pl), 0, v_v]); } return o; })()), [], ((v_s > 0) ? [[div((add(v_B[0], v_B[2])), 2), add(add(v_B[1], div(v_s, 2)), 0.6), v_hb, sub(v_W, 5), sub(v_s, 3.5), v_bn_label(v_P, v_kind, 0), 0, 0]] : []), (() => { const o = []; for (const v_c of v_C) { o.push((v_lie ? ["ycyl", v_c[0], sub(v_c[1], div(v_H, 2)), add(v_c[1], div(v_H, 2)), v_za, v_d] : ["cyl", v_c[0], v_c[1], 0.1, v_d, v_H, v_v])); } return o; })(), (v_lie ? add(v_d, 0.6) : v_H), L.concat(((v_g[0] < 1) ? [["wide", v_p, v_W]] : []), ((v_g[1] < 1) ? [["deep", add(((v_lie ? add(v_H, 3) : v_p)), v_s), add(v_D, v_s)]] : []), ((v_want > v_bn_round_n(v_g)) ? [["count", v_want, v_bn_round_n(v_g)]] : []), ((((v_lie ? v_d : v_H)) > v_h) ? [["high", v_H, v_h]] : []))]; })(); }
function v_bn_up_hb(v_P, v_h) { return (() => { const v_H = v_bn_get("upright", v_P, "high"); const v_v = v_bn_get("upright", v_P, "hold"); return v_bn_up(L.min(v_h, ((v_v > 0) ? v_v : v_bn_clamp(mul(0.42, v_H), 9, 42)))); })(); }
function v_bn_up_grid(v_P, v_W, v_D, v_h) { return (() => { const v_kind = "upright"; const v_w = add(v_bn_get(v_kind, v_P, "wide"), 1.4); const v_t = v_bn_get(v_kind, v_P, "thick"); const v_a = v_bn_get(v_kind, v_P, "lean"); const v_s = v_bn_get(v_kind, v_P, "strip"); const v_hb = v_bn_up_hb(v_P, v_h); const v_wall = L.max(v_bn_div(v_hb), ((v_t < 6) ? 2.4 : 0)); const v_p = add(div((add(v_t, L.max(0.8, mul(0.05, v_t)))), L.cos(v_a)), v_wall); const v_y = ((v_t < 6) ? v_s : L.max(0, add(sub(v_s, mul((sub(v_hb, 1.2)), L.tan(v_a))), (((v_s > 0) ? 0.5 : 0))))); return [L.floor(div((add(v_W, v_wall)), (add(v_w, v_wall)))), L.floor(div((sub(add(sub(v_D, v_y), v_wall), mul(v_hb, L.tan(v_a)))), v_p)), v_p, v_wall, v_y]; })(); }
function v_bn_plan_upright(v_P, v_B, v_h) { return (() => { const v_kind = "upright"; const v_w = v_bn_get(v_kind, v_P, "wide"); const v_H = v_bn_get(v_kind, v_P, "high"); const v_t = v_bn_get(v_kind, v_P, "thick"); const v_a = v_bn_get(v_kind, v_P, "lean"); const v_s = v_bn_get(v_kind, v_P, "strip"); const v_pl = v_bn_get(v_kind, v_P, "play"); const v_want = v_bn_get(v_kind, v_P, "count"); const v_pack = (v_t >= 6); const v_W = sub(v_B[2], v_B[0]); const v_hb = v_bn_up_hb(v_P, v_h); const v_g = v_bn_up_grid(v_P, v_W, sub(v_B[3], v_B[1]), v_h); const v_y0 = add(v_B[1], v_g[4]); const v_D = sub(v_B[3], v_y0); const v_n = ((v_want > 0) ? v_bn_clamp(L.ceil(div(v_want, L.max(1, v_g[1]))), 1, L.max(1, v_g[0])) : L.max(1, v_g[0])); const v_can = L.max(1, v_g[1]); const v_m = ((v_want > 0) ? v_bn_clamp(L.ceil(div(v_want, v_n)), 1, v_can) : v_can); const v_dy = div((add(sub(v_D, mul(v_hb, L.tan(v_a))), v_g[3])), v_m); const v_ty = (v_pack ? sub(v_dy, v_g[3]) : sub(v_g[2], v_g[3])); const v_sx = div((add(v_W, v_g[3])), v_n); const v_wx = (v_pack ? sub(v_sx, v_g[3]) : L.min(sub(v_sx, v_g[3]), add(add(v_w, 1.4), v_pl))); const v_top = add(mul(v_H, L.cos(v_a)), ((v_pack ? 0 : mul(v_t, L.sin(v_a))))); const v_C = (() => { const o = []; for (const v_j of rng(0, 1, sub(v_m, 1))) { for (const v_i of rng(0, 1, sub(v_n, 1))) { { const v_x = sub(add(v_B[0], mul((add(v_i, 0.5)), v_sx)), div(v_g[3], 2)); const v_y = add(add(v_y0, mul(v_j, v_dy)), ((v_pack ? 0 : div((sub(sub(v_dy, v_g[3]), v_ty)), 2)))); o.push([sub(v_x, div(v_wx, 2)), v_y, add(v_x, div(v_wx, 2)), add(v_y, v_ty)]); } } } return o; })(); const v_r = v_bn_clamp(mul(0.26, v_w), 7, 24); return [v_hb, L.concat((() => { const o = []; for (const v_c of v_C) { o.push(["slot", v_c, 0, L.min(1.5, div(v_ty, 3)), v_a]); } return o; })(), ((v_pack && (v_g[4] > 0)) ? (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(["cell", [v_C[v_i][0], v_B[1], v_C[v_i][2], add(v_y0, 4)], 0, 1.5, 0, 0]); } return o; })() : []), ((v_m > 1) ? (() => { const o = []; for (const v_i of rng(0, 1, sub(v_n, 1))) { { const v_x = div((add(v_C[v_i][0], v_C[v_i][2])), 2); const v_l = v_C[sub(L.len(v_C), 1)]; o.push(["dip", "y", sub(v_C[0][3], 0.3), add(add(v_l[1], mul((sub(v_hb, 0)), L.tan(v_a))), 0.3), v_x, v_r, mul(0.42, v_hb)]); } } return o; })() : [])), ((v_pack && (v_s > 0)) ? [["ledge", v_B[0], v_B[2], v_B[1], 1, v_s, v_hb]] : []), ((v_s > 0) ? [[div((add(v_B[0], v_B[2])), 2), add(v_B[1], div(v_s, 2)), v_hb, sub(v_W, 5), sub(v_s, 3), v_bn_label(v_P, v_kind, 0), 0, 0]] : []), (() => { const o = []; for (const v_c of v_C) { o.push(["box", [div((sub(add(v_c[0], v_c[2]), v_w)), 2), add(v_c[1], 0.3), div((add(add(v_c[0], v_c[2]), v_w)), 2), add(add(v_c[1], 0.3), div(v_t, L.cos(v_a)))], 0.1, mul(v_H, L.cos(v_a)), v_a]); } return o; })(), v_top, L.concat(((v_g[0] < 1) ? [["wide", add(v_w, 1.4), v_W]] : []), ((v_g[1] < 1) ? [["deep", add(add(v_g[2], mul(v_hb, L.tan(v_a))), v_g[4]), sub(v_B[3], v_B[1])]] : []), ((v_want > mul(v_g[0], v_g[1])) ? [["count", v_want, mul(v_g[0], v_g[1])]] : []), ((v_top > v_h) ? [["high", v_top, v_h]] : []))]; })(); }
function v_bn_roll_grid(v_P, v_W, v_D) { return (() => { const v_t = add(v_bn_wall, 0.4); return [L.floor(div((add(v_W, v_t)), (add(add(v_bn_get("rolls", v_P, "wide"), 1.5), v_t)))), L.floor(div((add(v_D, 0.5)), (add(v_bn_get("rolls", v_P, "d"), 1.5))))]; })(); }
function v_bn_plan_rolls(v_P, v_B, v_h) { return (() => { const v_kind = "rolls"; const v_d = v_bn_get(v_kind, v_P, "d"); const v_w = v_bn_get(v_kind, v_P, "wide"); const v_want = v_bn_get(v_kind, v_P, "count"); const v_s0 = v_bn_get(v_kind, v_P, "strip"); const v_s = ((v_s0 > 0) ? v_bn_clamp(sub(sub(v_B[3], v_B[1]), mul(L.max(1, v_bn_roll_grid(v_P, sub(v_B[2], v_B[0]), sub(sub(v_B[3], v_B[1]), v_s0))[1]), (add(v_d, 1.5)))), v_s0, 11) : 0); const v_t = add(v_bn_wall, 0.4); const v_W = sub(v_B[2], v_B[0]); const v_D = sub(sub(v_B[3], v_B[1]), v_s); const v_g = v_bn_roll_grid(v_P, v_W, v_D); const v_can = L.max(1, v_g[0]); const v_m = ((v_want > 0) ? L.max(1, L.min(L.max(1, v_g[1]), L.ceil(div(v_want, v_can)))) : L.max(1, v_g[1])); const v_n = ((v_want > 0) ? L.max(1, L.min(v_can, L.ceil(div(v_want, v_m)))) : v_can); const v_hb = v_bn_up(L.min(v_h, v_bn_clamp(mul(0.36, v_d), 9, 40))); const v_sx = div((add(v_W, v_t)), v_n); const v_za = add(div(v_d, 2), 0.7); return [v_hb, (() => { const o = []; for (const v_j of rng(0, 1, sub(v_m, 1))) { for (const v_i of rng(0, 1, sub(v_n, 1))) { o.push(["roll", add(v_B[0], mul(v_i, v_sx)), sub(add(v_B[0], mul((add(v_i, 1)), v_sx)), v_t), add(add(v_B[1], v_s), div(mul((add(v_j, 0.5)), v_D), v_m)), v_za, add(v_d, 1.4)]); } } return o; })(), [], ((v_s > 0) ? [[div((add(v_B[0], v_B[2])), 2), add(add(v_B[1], div(v_s, 2)), 0.3), v_hb, sub(v_W, 5), sub(v_s, 3), v_bn_label(v_P, v_kind, 0), 0, 0]] : []), (() => { const o = []; for (const v_j of rng(0, 1, sub(v_m, 1))) { for (const v_i of rng(0, 1, sub(v_n, 1))) { { const v_x = sub(add(v_B[0], mul((add(v_i, 0.5)), v_sx)), div(v_t, 2)); const v_y = add(add(v_B[1], v_s), div(mul((add(v_j, 0.5)), v_D), v_m)); o.push(["xcyl", sub(v_x, div(v_w, 2)), add(v_x, div(v_w, 2)), v_y, v_za, v_d]); } } } return o; })(), add(v_d, 0.7), L.concat(((v_g[0] < 1) ? [["wide", add(v_w, 1.5), v_W]] : []), ((v_g[1] < 1) ? [["deep", add(add(v_d, 1.5), v_s), add(v_D, v_s)]] : []), ((v_want > mul(v_g[0], v_g[1])) ? [["count", v_want, mul(v_g[0], v_g[1])]] : []), ((add(v_d, 0.7) > v_h) ? [["high", add(v_d, 0.7), v_h]] : []))]; })(); }
function v_bn_sh(v_q) { return (same(v_q[0], "at") ? v_q[4] : v_q); }
function v_bn_sh_size(v_q) { return (() => { const v_s = v_bn_sh(v_q); return (same(v_s[0], "rect") ? [v_s[1], v_s[2], v_s[3]] : (same(v_s[0], "round") ? [v_s[1], v_s[1], v_s[2]] : [v_bn_most((() => { const o = []; for (const v_p of v_s[1]) { o.push(v_p[1]); } return o; })()), v_s[1][sub(L.len(v_s[1]), 1)][0], v_s[2]])); })(); }
function v_bn_sh_text(v_q) { return (() => { const v_s = v_bn_sh(v_q); const v_i = (same(v_s[0], "rect") ? 4 : 3); return ((L.len(v_s) > v_i) ? v_s[v_i] : ""); })(); }
function v_bn_turn(v_p, v_a) { return [sub(mul(v_p[0], L.cos(v_a)), mul(v_p[1], L.sin(v_a))), add(mul(v_p[0], L.sin(v_a)), mul(v_p[1], L.cos(v_a)))]; }
function v_bn_sh_points(v_q, v_c, v_a, v_o) { return (() => { const v_s = v_bn_sh(v_q); const v_z = v_bn_sh_size(v_q); return (() => { const o = []; for (const v_p of (same(v_s[0], "round") ? (() => { const o = []; for (const v_i of rng(0, 1, 47)) { o.push(mul((add(div(v_z[0], 2), v_o)), [L.cos(mul(v_i, 7.5)), L.sin(mul(v_i, 7.5))])); } return o; })() : (same(v_s[0], "rect") ? (() => { const v_x = add(div(v_z[0], 2), v_o); const v_y = add(div(v_z[1], 2), v_o); const v_r = L.min(1.5, div(v_x, 2), div(v_y, 2)); return (() => { const o = []; for (const v_k of [[sub(v_x, v_r), sub(v_y, v_r), 0], [sub(v_r, v_x), sub(v_y, v_r), 90], [sub(v_r, v_x), sub(v_r, v_y), 180], [sub(v_x, v_r), sub(v_r, v_y), 270]]) { for (const v_b of [0, 22.5, 45, 67.5, 90]) { o.push([add(v_k[0], mul(v_r, L.cos(add(v_k[2], v_b)))), add(v_k[1], mul(v_r, L.sin(add(v_k[2], v_b))))]); } } return o; })(); })() : (() => { const v_m = L.len(v_s[1]); return L.concat((() => { const o = []; for (const v_i of rng(0, 1, sub(v_m, 1))) { o.push([add(div(v_s[1][v_i][1], 2), v_o), add(sub(v_s[1][v_i][0], div(v_z[1], 2)), ((same(v_i, 0) ? neg(v_o) : (same(v_i, sub(v_m, 1)) ? v_o : 0))))]); } return o; })(), (() => { const o = []; for (const v_i of rng(sub(v_m, 1), neg(1), 0)) { o.push([sub(div(neg(v_s[1][v_i][1]), 2), v_o), add(sub(v_s[1][v_i][0], div(v_z[1], 2)), ((same(v_i, 0) ? neg(v_o) : (same(v_i, sub(v_m, 1)) ? v_o : 0))))]); } return o; })()); })()))) { o.push(add(v_c, v_bn_turn(v_p, v_a))); } return o; })(); })(); }
const v_bn_sh_gap = 3;
function v_bn_trace_rows(v_P, v_W) { return (() => { const v_S = v_bn_get("trace", v_P, "shapes"); const v_f = ((v_bn_get("trace", v_P, "fingers") > 0) ? 7 : 0); const v_t = ((v_bn_get("trace", v_P, "strip") > 0) ? 6 : 0); const v_Z = (() => { const o = []; for (const v_q of v_S) { if (!same(v_q[0], "at")) { o.push(v_q); } } return o; })(); const v_Q = (() => { const o = []; for (const v_q of v_Z) { { const v_z = v_bn_sh_size(v_q); o.push(add(add(v_z[0], v_bn_sh_gap), (((v_z[0] <= v_z[1]) ? mul(2, v_f) : 0)))); } } return o; })(); const v_R = v_bn_rows(v_Q, sub(v_W, v_bn_sh_gap)); return (() => { const o = []; for (const v_r of v_R) { { const v_K = (() => { const o = []; for (const v_k of rng(v_r[0], 1, sub(add(v_r[0], v_r[1]), 1))) { o.push(v_Z[v_k]); } return o; })(); o.push([v_r[0], v_r[1], add(v_bn_most((() => { const o = []; for (const v_q of v_K) { { const v_z = v_bn_sh_size(v_q); o.push(add(add(v_z[1], v_bn_sh_gap), (((v_z[0] <= v_z[1]) ? 0 : mul(2, v_f))))); } } return o; })()), (((v_bn_most((() => { const o = []; for (const v_q of v_K) { o.push(L.len(v_bn_sh_text(v_q))); } return o; })()) > 0) ? v_t : 0))), (() => { const o = []; for (const v_k of rng(v_r[0], 1, sub(add(v_r[0], v_r[1]), 1))) { o.push(v_Q[v_k]); } return o; })()]); } } return o; })(); })(); }
function v_bn_plan_trace(v_P, v_B, v_h) { return (() => { const v_kind = "trace"; const v_S = v_bn_get(v_kind, v_P, "shapes"); const v_own = (() => { const o = []; for (const v_q of v_S) { if (same(v_q[0], "at")) { o.push(v_q); } } return o; })(); const v_Z = (() => { const o = []; for (const v_q of v_S) { if (!same(v_q[0], "at")) { o.push(v_q); } } return o; })(); const v_f = ((v_bn_get(v_kind, v_P, "fingers") > 0) ? 7 : 0); const v_o = add(0.4, div(v_bn_get(v_kind, v_P, "play"), 2)); const v_W = sub(v_B[2], v_B[0]); const v_D = sub(v_B[3], v_B[1]); const v_R = v_bn_trace_rows(v_P, v_W); const v_m = L.len(v_R); const v_need = add(v_bn_sum((() => { const o = []; for (const v_r of v_R) { o.push(v_r[2]); } return o; })(), v_m), v_bn_sh_gap); const v_g = ((v_m > 0) ? L.max(0, div((sub(v_D, v_need)), (add(v_m, 1)))) : 0); const v_hb = v_bn_up(L.max(4, L.min(v_h, v_bn_most((() => { const o = []; for (const v_q of v_S) { o.push(v_bn_sh_size(v_q)[2]); } return o; })())))); const v_A = L.concat((() => { const o = []; for (const v_j of rng(0, 1, sub(v_m, 1))) { { const v_r = v_R[v_j]; const v_X = v_bn_spread(v_r[3], v_W); const v_y = add(add(add(v_B[1], div(v_bn_sh_gap, 2)), mul(v_g, (add(v_j, 1)))), v_bn_sum((() => { const o = []; for (const v_r of v_R) { o.push(v_r[2]); } return o; })(), v_j)); o.push(...(() => { const o = []; for (const v_k of rng(0, 1, sub(v_r[1], 1))) { { const v_q = v_Z[add(v_r[0], v_k)]; const v_t = ((!same(v_bn_sh_text(v_q), "") && (v_bn_get(v_kind, v_P, "strip") > 0)) ? 6 : 0); o.push([v_q, [add(v_B[0], v_X[v_k]), add(add(v_y, v_t), div((sub(v_r[2], v_t)), 2))], 0, add(v_y, div(v_g, 2))]); } } return o; })()); } } return o; })(), (() => { const o = []; for (const v_q of v_own) { o.push([v_q, [add(v_B[0], v_q[1]), add(v_B[1], v_q[2])], v_q[3], 0]); } return o; })()); return [v_hb, L.concat((() => { const o = []; for (const v_a of v_A) { o.push(["poly", v_bn_sh_points(v_a[0], v_a[1], v_a[2], v_o), L.max(0, sub(v_hb, v_bn_sh_size(v_a[0])[2]))]); } return o; })(), ((v_f > 0) ? (() => { const o = []; for (const v_a of v_A) { { const v_z = v_bn_sh_size(v_a[0]); const v_long = (v_z[0] <= v_z[1]); const v_x = (v_long ? sub(add(div(v_z[0], 2), v_f), 1) : L.min(11, mul(0.3, v_z[0]))); const v_y = (v_long ? L.min(11, mul(0.3, v_z[1])) : sub(add(div(v_z[1], 2), v_f), 1)); o.push(["band", (() => { const o = []; for (const v_p of [[neg(v_x), neg(v_y)], [v_x, neg(v_y)], [v_x, v_y], [neg(v_x), v_y]]) { o.push(add(v_a[1], v_bn_turn(v_p, v_a[2]))); } return o; })(), L.max(0.4, sub(sub(v_hb, v_z[2]), 0.2)), 3]); } } return o; })() : [])), [], ((v_bn_get(v_kind, v_P, "strip") > 0) ? (() => { const o = []; for (const v_i of rng(0, 1, sub(L.len(v_A), 1))) { { const v_a = v_A[v_i]; const v_z = v_bn_sh_size(v_a[0]); const v_t = v_bn_sh_text(v_a[0]); if (!same(v_t, "")) { o.push([v_a[1][0], sub(sub(sub(v_a[1][1], div(v_z[1], 2)), (((v_z[0] <= v_z[1]) ? 0 : v_f))), 3.4), v_hb, add(v_z[0], 8), 5, v_t, 0, v_i]); } } } return o; })() : []), (() => { const o = []; for (const v_a of v_A) { { const v_z = v_bn_sh_size(v_a[0]); if ((!same(v_bn_sh(v_a[0])[0], "profile") && same(v_a[2], 0))) { o.push((same(v_bn_sh(v_a[0])[0], "round") ? ["cyl", v_a[1][0], v_a[1][1], add(sub(v_hb, v_z[2]), 0.1), v_z[0], v_z[2], 0] : ["box", [sub(v_a[1][0], div(v_z[0], 2)), sub(v_a[1][1], div(v_z[1], 2)), add(v_a[1][0], div(v_z[0], 2)), add(v_a[1][1], div(v_z[1], 2))], add(sub(v_hb, v_z[2]), 0.1), v_z[2], 0])); } } } return o; })(), v_hb, L.concat(((v_need > v_D) ? [["deep", v_need, v_D]] : []), ((v_bn_most((() => { const o = []; for (const v_r of v_R) { o.push(add(v_bn_sum(v_r[3], v_r[1]), v_bn_sh_gap)); } return o; })()) > v_W) ? [["wide", v_bn_most((() => { const o = []; for (const v_r of v_R) { o.push(add(v_bn_sum(v_r[3], v_r[1]), v_bn_sh_gap)); } return o; })()), v_W]] : []))]; })(); }
const v_bn_lip_in = 3.3;
function v_bn_plan(v_kind, v_P, v_B0, v_h) { return (() => { const v_e = v_bn_lip_in; const v_B = ((((v_bn_get(v_kind, v_P, "lip") > 0) && !same(v_kind, "plain")) && !same(v_kind, "parts")) ? [L.max(v_B0[0], v_e), L.max(v_B0[1], v_e), L.min(v_B0[2], sub(mul(L.ceil(div(v_B0[2], v_bn_gu)), v_bn_gu), v_e)), L.min(v_B0[3], sub(mul(L.ceil(div(v_B0[3], v_bn_gu)), v_bn_gu), v_e))] : v_B0); return ((same(v_kind, "plain") || same(v_kind, "parts")) ? v_bn_plan_cells(v_kind, v_P, v_B, v_h) : (same(v_kind, "lanes") ? v_bn_plan_lanes(v_P, v_B, v_h) : (same(v_kind, "tools") ? v_bn_plan_tools(v_P, v_B, v_h) : (same(v_kind, "wrenches") ? v_bn_plan_wrenches(v_P, v_B, v_h) : (same(v_kind, "knives") ? v_bn_plan_knives(v_P, v_B, v_h) : (same(v_kind, "hexkeys") ? v_bn_plan_hexkeys(v_P, v_B, v_h) : (same(v_kind, "grooves") ? v_bn_plan_grooves(v_P, v_B, v_h) : (same(v_kind, "sizes") ? v_bn_plan_sizes(v_P, v_B, v_h) : (same(v_kind, "rounds") ? v_bn_plan_rounds(v_P, v_B, v_h) : (same(v_kind, "upright") ? v_bn_plan_upright(v_P, v_B, v_h) : (same(v_kind, "rolls") ? v_bn_plan_rolls(v_P, v_B, v_h) : v_bn_plan_trace(v_P, v_B, v_h)))))))))))); })(); }
const v_bn_gu = 42;
const v_bn_half = 0.25;
const v_bn_edge = 1.5;
function v_bn_room(v_w, v_d, v_fixed = 0) { return (() => { const v_a = add(v_bn_half, v_bn_wall); const v_q = (L.is_list(v_fixed) ? (() => { const o = []; for (const v_f of v_fixed) { o.push(((v_f > 0) ? v_f : div(v_bn_wall, 2))); } return o; })() : [v_a, v_a, v_a, v_a]); return [v_q[0], v_q[1], sub(mul(v_w, v_bn_gu), v_q[2]), sub(mul(v_d, v_bn_gu), v_q[3])]; })(); }
function v_bn_ok(v_kind, v_P, v_w, v_d, v_h) { return same(L.len((() => { const o = []; for (const v_q of v_bn_plan(v_kind, v_P, v_bn_room(v_w, v_d, [v_bn_edge, v_bn_edge, v_bn_edge, v_bn_edge]), v_h)[6]) { if (!same(v_q[0], "high")) { o.push(1); } } return o; })()), 0); }
function v_bn_least(v_kind, v_P, v_h, v_mw = 8, v_md = 8) { return (() => { const v_F = (() => { const o = []; for (const v_a of rng(1, 1, v_mw)) { for (const v_b of rng(1, 1, v_md)) { if (v_bn_ok(v_kind, v_P, v_a, v_b, v_h)) { o.push([add(add(mul(mul(v_a, v_b), 100), mul(40, L.abs(sub(v_a, v_b)))), (((v_a > v_b) ? 5 : 0))), v_a, v_b]); } } } return o; })(); const v_m = ((L.len(v_F) > 0) ? L.min((() => { const o = []; for (const v_f of v_F) { o.push(v_f[0]); } return o; })()) : 0); return ((L.len(v_F) > 0) ? (() => { const o = []; for (const v_f of v_F) { if (same(v_f[0], v_m)) { o.push([v_f[1], v_f[2]]); } } return o; })()[0] : [0, 0]); })(); }
function v_bn_kind_h(v_kind) { return (same(v_kind, "plain") ? sub(28, v_bn_floor) : (same(v_kind, "parts") ? sub(21, v_bn_floor) : 200)); }
const v_bn_click = L.concat(["plain", "tools", "knives"]);
const v_bn_click_s = 13.6;
function v_bn_has(v_L, v_v, v_i = 0) { return ((v_i < L.len(v_L)) && ((same(v_L[v_i], v_v) || v_bn_has(v_L, v_v, add(v_i, 1))))); }
function v_bn_clicks(v_kind, v_style, v_lip) { return ((same(v_style, "click") && !(v_lip)) && v_bn_has(v_bn_click, v_kind)); }
function v_bn_answers(v_kind, v_P, v_style, v_lip) { return L.concat((v_lip ? [["lip", 1]] : []), ((v_bn_clicks(v_kind, v_style, v_lip) && (v_bn_get(v_kind, v_P, "strip") > 0)) ? [["strip", v_bn_click_s]] : []), v_P); }
function v_bn_label_w(v_x) { return ((v_x >= 77) ? 72 : ((v_x >= 38) ? 33.7 : 0)); }
function v_bn_spots(v_kind, v_L, v_w, v_d) { return (same(v_kind, "plain") ? (() => { const o = []; for (const v_t of v_L[3]) { { const v_a = v_bn_label_w(add(v_t[3], 3)); if (((v_a > 0) && (v_t[1] > sub(mul(v_d, v_bn_gu), 20)))) { o.push([v_t[0], sub(sub(mul(v_d, v_bn_gu), v_bn_half), 12.2), v_a, v_t[5]]); } } } return o; })() : (() => { const v_own = (() => { const o = []; for (const v_t of v_L[3]) { if (!same(v_t[5], "")) { o.push(v_t[5]); } } return o; })(); return (same(L.len(v_L[3]), 0) ? [] : [[div(mul(v_w, v_bn_gu), 2), add(v_bn_half, 2.2), v_bn_label_w(sub(mul(v_w, v_bn_gu), 3.4)), (same(L.len(v_own), 1) ? v_own[0] : "")]]); })()); }
const api = { kinds: v_bn_kinds, defaults: v_bn_defaults, common: v_bn_common, can_light: v_bn_can_light, find: v_bn_find, get: v_bn_get, sum: v_bn_sum, most: v_bn_most, clamp: v_bn_clamp, finger: v_bn_finger, label: v_bn_label, text_w: v_bn_text_w, up: v_bn_up, wall: v_bn_wall, floor: v_bn_floor, div: v_bn_div, lines: v_bn_lines, joined: v_bn_joined, cells: v_bn_cells, ledge_of: v_bn_ledge_of, plan_cells: v_bn_plan_cells, lanes: v_bn_lanes, lane_w: v_bn_lane_w, pile: v_bn_pile, plan_lanes: v_bn_plan_lanes, spare: v_bn_spare, spread: v_bn_spread, plan_tools: v_bn_plan_tools, wrench: v_bn_wrench, wrench_x: v_bn_wrench_x, wrenches: v_bn_wrenches, wrench_room: v_bn_wrench_room, line: v_bn_line, plan_wrenches: v_bn_plan_wrenches, plan_knives: v_bn_plan_knives, hex: v_bn_hex, look: v_bn_look, hexkeys: v_bn_hexkeys, hex_at: v_bn_hex_at, hex_room: v_bn_hex_room, plan_hexkeys: v_bn_plan_hexkeys, drill: v_bn_drill, grooves: v_bn_grooves, groove_w: v_bn_groove_w, plan_grooves: v_bn_plan_grooves, sock_14: v_bn_sock_14, sock_38: v_bn_sock_38, sock_12: v_bn_sock_12, sizes: v_bn_sizes, size_y: v_bn_size_y, size_w: v_bn_size_w, row_n: v_bn_row_n, rows: v_bn_rows, size_rows: v_bn_size_rows, plan_sizes: v_bn_plan_sizes, round_way: v_bn_round_way, round_grid: v_bn_round_grid, round_n: v_bn_round_n, plan_rounds: v_bn_plan_rounds, up_hb: v_bn_up_hb, up_grid: v_bn_up_grid, plan_upright: v_bn_plan_upright, roll_grid: v_bn_roll_grid, plan_rolls: v_bn_plan_rolls, sh: v_bn_sh, sh_size: v_bn_sh_size, sh_text: v_bn_sh_text, turn: v_bn_turn, sh_points: v_bn_sh_points, sh_gap: v_bn_sh_gap, trace_rows: v_bn_trace_rows, plan_trace: v_bn_plan_trace, lip_in: v_bn_lip_in, plan: v_bn_plan, gu: v_bn_gu, half: v_bn_half, edge: v_bn_edge, room: v_bn_room, ok: v_bn_ok, least: v_bn_least, kind_h: v_bn_kind_h, click: v_bn_click, click_s: v_bn_click_s, has: v_bn_has, clicks: v_bn_clicks, answers: v_bn_answers, label_w: v_bn_label_w, spots: v_bn_spots };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BinsLayout = api;
})(typeof self !== 'undefined' ? self : this);

},
"linkmodel.js": function (module, exports, require) {
// The shortest code for a design or an arrangement: version 2 of the links (sharecode.js keeps version 1, which opens forever).
//
// HOW IT WORKS. walk() goes through a design from the general to the particular: use, printer, size, drawers, settings, labels, colors. At every step it says how likely each
// answer is, given all it knows by then, and the coder spends log2(1/chance) bits: what is usual costs next to nothing. The same walk() writes and reads, so the two cannot differ.
// All of it is whole numbers below 2^53 and BigInt, so it is the same in every browser.
//
// EPOCHS. Every link begins with the number of the rules it was written by. Epoch 0 is all in here. From epoch 1 on linkrefs.js has the rules, with linkwords.js: there anything can start from
//   something like it further up in the link. A page loads those two when it first needs them. Until then links are written by epoch 0. put() takes the shortest, so new rules never make a link longer.
// FROZEN (links must open forever): every table of an epoch that is out, guess(), walk() and walkSet() with their numbers, the text functions, the coder and the checksums; linkrefs.js and
//   linkwords.js. tests/short_links.js fails if one changes. Never delete or change a line of short_links.json.
// TO ADD SOMETHING
//   A setting, option, printer, place, filament: only at the end of its table in sharecode.js. Nothing to do here; it takes about one character more than with an epoch.
//   A new kind of value (second column of SETTINGS): also a line in value(). Without it such designs get the longer version 1.
//   A word, or better chances for what is new: an epoch at the end of EPOCHS that lists only what it adds or changes, for example { settings: 203, set: { new_setting: 60 }, words: { tools: 'awls' } }.
//   settings, places, filaments and defaults say how much of the tables it knows. One epoch for many new things is enough. New rules: in linkrefs.js, only behind M.epoch >= n. (There the words of an
//   epoch change nothing; for more words it needs a file of its own beside linkwords.js: tests/learn_links.js.) Then run tests/short_links.js --add.
//   The number of the epoch is the first thing in a link. A page that does not know it says 'newer'.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, S = node ? require('./sharecode.js') : root.ShareCode;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), sum = l => { let n = 0; for (let i = 0; i < l.length; i++) n += l[i]; return n; };
const bad = () => { throw new Error('damaged'); }, late = () => { throw new Error('newer'); }, noRoom = () => { throw new Error('no room'); };
const ONE = 'one layer', SLIM = 'slim';

// ---- what is likely. Numbers are weights: twice the number, twice as likely. A later epoch lists only what it adds or changes.
// words: by subject, the usual ones first. A word in capitals stays so. Letters of words that are not here are guessed from the words that are.
const EPOCHS = [{
  defaults: 9, settings: 200, places: 118, filaments: 273,           // how much of the tables in sharecode.js there was
  uses: { workshop: 84, carry: 14 }, loads: { medium: 44, heavy: 26, light: 24, very_heavy: 5 },
  beds: { p1s: 15, a1: 13, x1: 12, a1mini: 8, p2s: 8, h2d: 7, h2s: 5, h3c: 4, h2c: 4, x2d: 3, p1p: 3, a2l: 3, x1e: 1, h2dp: 1, p3c: 1 }, noBed: 14,
  set: { handle_style: 160, covered_drawers: 200, safe_edges: 120, drawer_lock: 160, carry_handle: 60, feet: 40, label_holder: 60, joint_marks: 120, bin_stacking_lip: 50, bin_headroom: 16, wall_thickness: 20, fit: 30,
    assembly_marks: 60, label_style: 50, label_font: 16, label_font_size: 16, label_width: 24, label_height: 16, label_position: 24, handle_width: 16, handle_projection: 10, feet_style: 110, foot_shape: 60, grid_extra_thickness: 24,
    open_pockets: 20, panel_overhang: 10, lighten_panels: 20, lock_marks: 40, lock_marks_style: 16, lock_marks_place: 16, lever_marks: 80, sbs_enable: 16, sbs_tall: 24, low_drawers: 10, closed_floor: 10, stack_any: 70,
    bottom_edge_closed: 30, front_side_gap: 20, firm_corners: 40, simple_drawer_build: 24, one_layer_pull: 24, one_layer_stop: 24, one_layer_keys: 16, one_layer_groove: 12, simple_stop: 10, wall_takes_both: 8, divider_height: 8, divider_scoops: 10 },
  place: { 'body.cabinet': 60, 'body.drawer': 80, 'body.slider': 40, 'body.label': 40, 'body.handles': 24, 'body.carry_handle': 12, 'body.lock_bar': 12, 'body.feet': 20, 'text.all': 30, 'text.label': 20, 'text.cabinet': 10, 'text.drawer': 10, 'use.all': 8 },
  filament: { 10100: 44, 10101: 44, 10103: 16, 10102: 10, 10104: 12, 10105: 12, 10200: 22, 10601: 18, 10604: 14, 10603: 8, 10501: 16, 10502: 9, 10400: 16, 10300: 18, 10700: 9, 10203: 9, 10605: 9, 11101: 12, 11100: 9 },
  themes: [[60], [8, { 'body.cabinet': '10100', 'body.drawer': '10204', 'body.carry_handle': '10605', 'body.lock_bar': '10605', 'body.lock_portal': '10400', 'body.slider': '10203', 'body.label': '10100' }, '10100', '10101', 'bbbbb'],
    [8, { 'body.cabinet': '10601', 'body.drawer': '10605', 'body.carry_handle': '10402', 'body.lock_bar': '10402', 'body.lock_portal': '10100', 'body.slider': '10104', 'body.label': '10100' }, '10100', '10101', 'wbbbb'],
    [8, { 'body.cabinet': '10802', 'body.drawer': '10502', 'body.carry_handle': '10402', 'body.lock_bar': '10402', 'body.lock_portal': '10800', 'body.slider': '10201', 'body.label': '10201' }, '10100', '10101', 'wbbbb'],
    [8, { 'body.cabinet': '10101', 'body.drawer': '10200', 'body.carry_handle': '10300', 'body.lock_bar': '10300', 'body.lock_portal': '10402', 'body.slider': '10104', 'body.label': '10400' }, '10100', '10101', 'wwbbb'],
    [8, { 'body.cabinet': '11601', 'body.drawer': '11201', 'body.carry_handle': '11700', 'body.lock_bar': '11700', 'body.lock_portal': '11400', 'body.slider': '11100', 'body.label': '11100', 'body.ch_dowel': '11102', 'body.joining': '11401' }, '11100', '11101', 'bbbbb'],
    [3, { 'body.cabinet': '10100', 'body.drawer': '10400', 'body.carry_handle': '10604', 'body.lock_bar': '10604', 'body.lock_portal': '10104', 'body.slider': '10100', 'body.label': '10100', 'piece.drawer_face_1.body': '10604', 'piece.drawer_face_2.body': '10502', 'piece.drawer_face_3.body': '10200' }, '10100', '10101', 'bbbbw']],      // (the example with pencils)
  words: {
    fasteners: 'screws,nuts,bolts,washers,wood screws,machine screws,nails,anchors,wall anchors,springs,M3 screws,M4 screws,M5 screws,M3,M4,M5,M6,M8,M2,M2.5,M10,hooks,pins,rivets,lock nuts,inserts,heat inserts,standoffs,spacers,threaded inserts,hex bolts,set screws,drywall screws,fasteners,brackets,hinges,small screws,large screws,long screws,short screws,threaded rods,cotter pins,misc screws,magnets,metal screws,deck screws,concrete screws,pan head,countersunk,socket head,button head,self tapping,eye bolts,carriage bolts,wing nuts,T-nuts,plastic anchors,dowels,staples,brads,tacks,cup hooks,clamps,clips,circlips,retaining rings,shims,bushings,chains,cable clips,corner brackets,latches,handles,knobs,casters,feet,hardware,screws M3,screws M4,SHCS,BHCS',
    tools: 'tools,bits,drill bits,drills,screwdrivers,pliers,wrenches,sockets,hex keys,allen keys,files,blades,knives,clamps,rulers,calipers,tweezers,hammers,saws,chisels,sandpaper,hand tools,power tools,measuring,measuring tools,router bits,saw blades,tape measure,cutters,punches,taps,dies,reamers,torx,ratchets,utility knives,screwdriver bits,scrapers,small tools,gauges,grinding,sanding,safety,gloves,glasses,masks,ear plugs,flashlights,oil,grease,lubricants,glue,epoxy,tape,socket set,torx bits,hex bits,hole saws,forstner bits,step bits,spade bits,masonry bits,countersinks,nail punches,squares,levels,pencils,chalk line,rasps,planes,carving,lathe,milling,end mills,collets,inserts,dremel,rotary tool,sanding discs,cutting discs,wire brushes,awls,mallets,pry bars,snips,strippers,wire strippers,crimpers,soldering iron,tips,flux,spanners,impact,adjustable,extensions,pullers,vise,jigs,threadlocker,WD-40,super glue,wood glue,silicone,sealant,caulk,masking tape,duct tape,electrical tape,double sided tape',
    electronics: 'wires,cables,resistors,capacitors,LEDs,sensors,connectors,fuses,batteries,switches,transistors,diodes,ICs,USB cables,USB,chargers,adapters,terminals,relays,motors,servos,boards,modules,arduino,ESP32,raspberry pi,solder,heat shrink,zip ties,cable ties,crimps,jumpers,headers,breadboards,displays,potentiometers,buttons,inductors,regulators,microcontrollers,power supplies,JST,dupont,buzzers,crystals,SMD,electronics,soldering,multimeter,probes,memory cards,SD cards,HDMI,ethernet,audio,camera,lenses,headphones,remotes,phone,voltage regulators,op amps,MOSFETs,logic,555,ATtiny,ATmega,STM32,RP2040,pico,nano,uno,shields,antennas,radio,LoRa,wifi,GPS,RFID,OLED,LCD,strips,LED strips,lamps,toggle switches,push buttons,encoders,joysticks,speakers,microphones,oscillators,trimmers,ferrites,coils,transformers,heatsinks,thermal paste,standoff,cases,PCBs,protoboard,perfboard,test leads,banana plugs,alligator clips,ribbon cable,wire,hookup wire,ground,barrel jacks,XT60,screw terminals,wago,lugs,RJ45,cat6,keystones,network,power,chargers USB,USB-C,micro USB,lightning,18650,coin cells,AA,AAA,9V,sticks,dongles,keyboards,mouse,keycaps,laptop',
    office: 'pens,pencils,markers,scissors,paper,paper clips,rubber bands,staples,erasers,rulers,sticky notes,tape,stamps,envelopes,notebooks,highlighters,keys,coins,cards,labels,stationery,chalk,binder clips,push pins,sharpeners,documents,receipts,notes,office,ink,toner,clips,pads,folders,index cards,post-its,tacks,calculators,laminating,whiteboard,dry erase,hole punch,staplers,stapler,correction tape,business cards,passports,tax,bills,letters,post,stamps & envelopes,planner,mail',
    craft: 'paint,paints,brushes,crayons,stickers,beads,glitter,ribbon,clay,colored pencils,watercolors,glue sticks,pom poms,pipe cleaners,googly eyes,sequins,feathers,gems,craft,crafts,art,art supplies,string,foam,felt,colors,reds,blues,greens,yellows,white,black,primer,varnish,palettes,minis,miniatures,bases,basing,flock,resin,molds,acrylics,oils,oil paint,gouache,inks,ink pads,dies,washi tape,paper craft,origami,cardstock,sketching,drawing,charcoal,pastels,erasers,palette knives,sponges,rollers,canvas,varnishes,washes,contrast paints,metallics,browns,purples,oranges,greys,skin tones,pinks,neutrals,technical,texture,static grass,tufts,terrain,army,heads,arms,weapons,sprues,decals,airbrush,putty,milliput,wood burning,leather,dyes,punch tools,jump rings,clasps,chains,wire wrapping,seed beads,charms,pendants,findings,hot glue,mod podge,stencils,embossing,quilling,candle making,soap',
    sewing: 'thread,needles,fabric,buttons,zippers,bobbins,yarn,elastic,lace,velcro,snaps,thimbles,patterns,safety pins,sewing,embroidery,knitting,crochet hooks,measuring tape,patches,spools,thread spools,needles & pins,pins,hooks and eyes,bias tape,interfacing,rotary cutter,seam ripper,chalk,trim,ribbons,tassels,quilting,darning,wool,knitting needles,stitch markers,embroidery floss,hoops,machine feet,scraps,sewing machine,elastics,cords,eyelets,rivets,appliques',
    kids: 'LEGO,toys,cars,bricks,games,dice,dolls,puzzles,animals,dinosaurs,figures,treasure,treasures,rocks,shells,trains,trucks,plates,wheels,playing cards,secret stuff,my stuff,play dough,blocks,slime,marbles,pokemon,crayons & markers,math,reading,counters,letters,numbers,flash cards,blocks and cubes,cubes,minifigs,mini figures,technic,duplo,wheels & axles,bricks 2x4,weapons & tools,fidget toys,bouncy balls,balloons,costumes,tokens,meeples,board games,MTG,yugioh,magic cards,sticker books,hot wheels,barbie,playmobil,unicorns,princess,robots,space,sea animals,horses,dragons,secret,top secret,do not open,keep out,whistles,bubbles,art stuff,puppets',
    home: 'tea,coffee,spices,snacks,candy,sugar,salt,cutlery,forks,spoons,herbs,baking,lids,foil,makeup,hair,hair clips,hair ties,brushes,jewelry,rings,earrings,necklaces,bracelets,watches,medicine,bandages,first aid,vitamins,pills,creams,cotton,nail polish,candles,lighters,matches,light bulbs,cleaning,cloths,seeds,garden,plant labels,sunglasses,wallet,plasters,painkillers,allergy,cold and flu,cough,thermometer,ointment,syringes,gauze,prescription,morning,evening,pets,dog,cat,treats,leashes,batteries & bulbs,remote controls,corks,bottle openers,openers,gadgets,utensils,measuring spoons,cookie cutters,icing,sprinkles,food coloring,straws,napkins,bag clips,zip bags,rubber gloves,sponges & cloths,tea lights,incense,perfume,lipstick,mascara,eye shadow,foundation,nails,razors,shaving,toothbrushes,soap,towels,socks,ties,belts,cufflinks,scarves,herbs & spices,pepper,salt & pepper,flower seeds,vegetable seeds,herb seeds,fertilizer,twine,tags,spring,summer,autumn,fall,winter,christmas,easter,halloween,birthday,gift wrap,bows,party,camping,tent pegs,travel stuff',
    hobby: 'lures,hooks,weights,line,sinkers,swivels,floats,bait,flies,fishing,bike,tubes,patches,tire levers,chain,brake pads,cables,valves,bearings,belts,pulleys,gears,nozzles,filament,hotends,extruders,PTFE,fans,thermistors,couplers,O-rings,rods,hoses,fittings,seals,track,locomotives,wagons,scenery,signals,ammo,climbing,guitar,strings,picks,drone,propellers,dries,nymphs,streamers,leaders,tippet,jigs,spinners,spoons,crankbaits,soft plastics,soft baits,split shot,bobbers,braid,reels,pliers & scissors,spokes,nipples,cassettes,derailleurs,cleats,bottom brackets,headset,bar tape,shocks,servo horns,pinions,spurs,bodies,tires,batteries lipo,lipos,ESCs,receivers,transmitters,turnouts,couplings,rail joiners,buildings,trees,figures HO,n scale,h0,plugs,plumbing,electric,electrical,car fuses,bulbs car,spark plugs,filters,gaskets,brakes,smoker,frames,queen cages,hive,coins silver,world,silver,gold,stamps old,minerals,fossils,watch parts,movements,crowns,straps,hands,dials,reeds,capos,drum keys,mics,filaments,build plates,springs & screws,hotend parts,nozzles 0.4,heaters,silicone socks,desiccant,PEI,belts & pulleys,lube,darts,flights,shafts,tips & flights,golf tees,ball markers',
    general: 'misc,miscellaneous,other,small,medium,large,spare parts,parts,spares,stuff,junk,empty,small parts,big,long,short,random,various,extra,old,new,supplies,accessories,hardware,to sort,left,right,top,bottom,box,set,kit,metal,wood,plastic,metric,imperial,inch,mm,size,assorted,steel,brass,and,for,the,of,with,bags,boxes,pieces,bits & bobs,odds and ends,bits and bobs,assortment,mixed,broken,repair,to fix,to do,used,good,bad,rare,common,heavy,light,thin,thick,round,flat,square,male,female,open,closed,free,todo,unsorted,sorted,first,second,third,one,two,three,more,mini,micro,super,standard,special,extra parts,leftovers,rest,etc,with holes,no,not,in,to,my,your,only,please,kits,sets,holders,stands,covers,caps,cap,rubber,glass,paper,foam,cork,aluminium,aluminum,copper,stainless,black,red,blue,green,yellow,orange,purple,pink,brown,grey,gray,clear,gold,silver',
    titles: 'my cabinet,cabinet,workshop,toolbox,my drawers,drawers,garage,workbench,desk,kitchen,bathroom,bedroom,studio,classroom,lab,hobby,cabinet for,small cabinet,big cabinet,tool cabinet,parts cabinet,screw cabinet,storage,organizer,bench,shop,3D printing,3D printer,printer,travel,portable,case,tool box,carry case,school,home,room,test,van,shed,station,kids,mom,dad,project,maker,main,electronics lab,supplies,stuff,room,art,sewing stuff,sewing room,sewing box,craft room,craft box,art cart,parts,parts bin,spare parts,screws,hardware,service kit,field kit,tool chest,toolkit,tools,wall,overflow,office,living room,laundry,basement,attic,studio desk,hobby room,music,fly box,tackle box,fishing box,pit box,medicine,medicine cabinet,first aid kit,first aid box,class,grade,science,library,church,club,boat,camper,car,truck,big,small,little,old,new,number,no.,unit,tower,stack,row,section,left,right,top,bottom,upper,lower,nr,v2,final,test 2',
    people: 'alex,max,emma,tom,anna,ben,sarah,paul,lisa,mike,chris,john,david,peter,laura,julia,daniel,mark,sam,leo,lena,jan,james,maria,martin,michael,kate,nick,luke,oliver,noah,mia,lucas,felix,jonas,andreas,stefan,thomas,robert,steve,matt,dave,dan,jack,henry,sophie,lily,ella,emily,marie,pierre,carlos,luis,ana,marco,erik,lars,mr,mrs,ms,adam,amy,andy,angela,anne,bob,bill,brian,carl,cathy,charlie,claire,craig,dad,daisy,diana,dennis,ed,eric,eva,finn,frank,fred,gary,george,grandpa,greg,hannah,harry,heidi,helen,henrik,ian,ida,ines,isabel,jason,javier,jeff,jen,jenny,jim,joe,jon,jose,josh,juan,karen,karl,katie,kelly,ken,kevin,kim,kyle,larry,laurent,leon,linda,lucy,marc,maria,marta,mary,matthew,mateo,megan,nathan,nina,olga,pat,patrick,paula,pete,phil,rachel,ray,rick,rob,ron,rosa,ruth,ryan,sandra,scott,sean,simon,sofia,stephen,sue,susan,tim,tina,todd,tony,ursula,uwe,vera,walter,wendy,will,yuki,kenji,hana,zoe,jürgen,björn,jörg,günter,hans,klaus,wolfgang,sabine,claudia,monika,petra,camille,françois,jean,louis,antoine,lucía,sofía,pablo,diego,miguel,elena,pawel,piotr,tomasz,agnieszka,giulia,luca,sven,joris,daan,sanne,miss,dr,smith,the',
    german: 'schrauben,muttern,unterlegscheiben,nägel,dübel,werkzeug,bohrer,kabel,stifte,scheren,kleber,batterien,federn,holzschrauben,bits,schlüssel,zangen,klebeband,stecker,sicherungen,widerstände,kondensatoren,kleinteile,sonstiges,nadeln,knöpfe,garn,farben,pinsel,papier,gewürze,besteck,tee,werkstatt,küche,büro,schrank,maschinenschrauben,magnete,haken,büroklammern,ladekabel,batterie,spax,holzdübel,gewindestangen,stiftschlüssel,inbus,sechskant,blechschrauben,beilagscheiben,winkel,ringe,ösen,klammern,gummibänder,kleben,pflaster,medikamente,schere,lineal,radiergummi,spitzer,buntstifte,filzstifte,perlen,wolle,stoff,reißverschlüsse,elektronik,elektro,löten,leds,sensoren,lampen,messer,feilen,sägeblätter,schleifpapier,handschuhe,klein,groß,mittel,und,mit,für,keller,garage,hobbyraum,bastelzeug,basteln,nähzeug,nähen,spielzeug,autos,tiere,steine,süßigkeiten,kaffee,salz',
    spanish: 'tornillos,tuercas,arandelas,clavos,tacos,herramientas,brocas,cables,pilas,muelles,llaves,alicates,pegamento,cinta,tijeras,lápices,botones,hilo,agujas,pinceles,pinturas,papel,varios,resistencias,condensadores,taller,cocina,cajón,pernos,remaches,destornilladores,sierras,lijas,llaves allen,cuentas,abalorios,cierres,hilos,telas,cremalleras,elástico,bolígrafos,rotuladores,clips,gomas,grapas,sellos,sobres,medicinas,tiritas,especias,té,café,juguetes,coches,muñecas,pequeñas,grandes,y,de,herramienta,costura,oficina,garaje,electrónica,sensores,conectores,baterías,cargadores',
    french: 'vis,écrous,rondelles,clous,chevilles,boulons,outils,forets,câbles,piles,ressorts,clés,pinces,colle,ruban,ciseaux,crayons,stylos,boutons,fil,aiguilles,pinceaux,peinture,papier,divers,résistances,condensateurs,atelier,cuisine,bureau,agrafes,trombones,élastiques,timbres,enveloppes,feutres,gommes,règles,perles,laine,tissu,fermetures,boutons pression,épingles,vis à bois,vis à métaux,tournevis,marteaux,lames,papier de verre,joints,colliers,fusibles,ampoules,interrupteurs,connecteurs,capteurs,médicaments,pansements,épices,thé,café,jouets,voitures,et,de,petites,grandes,couture,garage,électronique,bricolage,quincaillerie',
    others: 'schroeven,moeren,ringen,spijkers,pluggen,gereedschap,boren,kabels,viti,dadi,rondelle,chiodi,punte,cavi,attrezzi,śruby,nakrętki,podkładki,gwoździe,wiertła,kable,narzędzia,parafusos,porcas,arruelas,skruvar,muttrar,brickor,houtschroeven,slotbouten,bouten,ringen en moeren,schroevendraaiers,lijm,batterijen,kleuren,potloden,stiften,naalden,knopen,garen,verf,kwasten,en,met,werkplaats,ijzerwaren,elektronica,snoeren,viti legno,bulloni,molle,colla,pile,forbici,matite,officina,cucina,cacciaviti,śrubki,wkręty,sprężyny,łożyska,kołki,bezpieczniki,baterie,klej,taśma,nici,igły,guziki,farby,pędzle,i,warsztat,elektronika,porcas e parafusos,pregos,buchas,brocas,ferramentas,pilhas,spik,plugg,verktyg,kablar,skruer,søm,ruuvit,mutterit,ネジ,ナット,ペン,はさみ,のり,シール,マスキングテープ,電池,工具,部品,文房具,おもちゃ,クリップ,付箋,はんこ,画材,糸,針,ボタン',
  },
  // how things that are spelled out look; only for guessing letters
  spelled: 'M3x8 M3x10 M3x12 M3x16 M4x10 M4x20 M5x16 M6x20 M8x30 M2x6 M3 M4 10mm 12mm 20mm 25mm 1/4 1/2 3/8 5/16 3/4 1/4" 1/8 0603 0805 1206 10k 100k 1k 100nF 10uF #8 #10 1 2 3 4 5 6 7 8 9 10 20 100 1.5 2.5 5V 12V AAA AA 9V',
}, {
  // 1, December 2026: the rules of linkrefs.js, and what had come to the tables by then
  settings: 207, places: 122, defaults: 11, set: { back_code: 40 },
}];
const TEXTS = ['cabinet', 'drawer', 'slider', 'label', 'lock_bar'];

// ---- the tables of an epoch, made ready
const ABC = '\u0000\u0001abcdefghijklmnopqrstuvwxyz0123456789äöüéèáíóúñçąęłśżźćåøêâîôß.\'-/&+()"%,:#!?=*_°@;', END = 0, ELSE = 1, FOREIGN = '\u0001';      // letters a word can have; its end; any other sign
const UPPER = 'ÄÖÜÉÈÁÍÓÚÑÇĄĘŁŚŻŹĆÅØÊÂÎÔ', LOWER = 'äöüéèáíóúñçąęłśżźćåøêâîô';                       // (not the browser's own tables: they grow)
const lower = t => t.replace(/[^\x00-\x7f]/g, c => { const i = UPPER.indexOf(c); return i < 0 ? c : LOWER[i]; }).replace(/[A-Z]/g, c => String.fromCharCode(c.charCodeAt(0) + 32));
const upper = t => t.replace(/[^\x00-\x7f]/g, c => { const i = LOWER.indexOf(c); return i < 0 ? c : UPPER[i]; }).replace(/[a-z]/g, c => String.fromCharCode(c.charCodeAt(0) - 32));
const first = t => { const a = [...t]; return a.length ? upper(a[0]) + a.slice(1).join('') : ''; };
// counts which letter follows the last one and the last two
function learn(counts, word, by) {
  let past = '^';
  for (const c of [...word, '\u0000']) {
    let i = c === '\u0000' ? END : ABC.indexOf(c); if (i < 0) i = ELSE;
    for (let n = 1; n <= Math.min(2, past.length); n++) { const k = past.slice(-n); let t = counts.get(k); if (!t) counts.set(k, t = { n: 0, of: new Map() }); t.n += by; t.of.set(i, (t.of.get(i) || 0) + by); }
    past = (past + (i === ELSE ? FOREIGN : c)).slice(-2);
  }
}
const ready = [];
function model(e) {
  if (ready[e]) return ready[e];
  const M = { epoch: e, words: [], topic: [], natural: [], index: new Map(), counts: new Map() }, topics = [], base = [];
  for (const x of EPOCHS.slice(0, e + 1)) for (const k in x) {
    if (k === 'words') for (const t in x.words) { if (!topics.includes(t)) topics.push(t); let r = 0; for (const w of x.words[t].split(',')) { r++; const l = lower(w); if (M.index.has(l)) continue; M.index.set(l, M.words.length); M.words.push(l); M.natural.push(w); M.topic.push(topics.indexOf(t)); base.push(Math.floor(1200 / (r + 5)) + 4); } }
    else if (k === 'themes') M.themes = [...(M.themes || []), ...x.themes];
    else if (k === 'spelled') M.spelled = `${M.spelled || ''} ${x.spelled}`.trim();
    else M[k] = typeof x[k] === 'object' ? { ...M[k], ...x[k] } : x[k];
  }
  const by = (l, more) => M.topic.map((t, i) => base[i] * (more[topics[t]] ?? l));
  M.topics = topics.length; M.word = { label: by(4, { fasteners: 10, titles: 1, people: 1, general: 6 }), name: by(3, { titles: 40, people: 8 }), who: by(1, { people: 100 }) };
  for (const w of M.words) for (const x of w.split(' ')) learn(M.counts, x, 1);
  for (const w of M.spelled.split(' ')) learn(M.counts, lower(w), 1);
  learn(M.counts, 'я'.repeat(8), 1);
  M.settingOdds = S.SETTINGS.slice(0, M.settings).map(([k]) => M.set[k] || 1);
  M.placeOdds = S.PLACES.slice(0, M.places).map(k => M.place[k] || (/^piece/.test(k) ? 1 : 5));
  M.solid = S.FILAMENTS[0].slice(0, M.filaments).map(c => (M.filament[c] || (/^10/.test(c) ? 6 : /^11/.test(c) ? 4 : /^5/.test(c) ? 0 : 1)) * 8 || 1);
  M.soft = S.FILAMENTS[0].slice(0, M.filaments).map(c => /^5/.test(c) ? 80 : 1);
  M.colors = M.themes.map(([, places, white, black, text]) => places ? { ...places, ...Object.fromEntries(TEXTS.map((g, i) => ['text.' + g, text[i] === 'w' ? white : black])) } : {});
  return (ready[e] = M);
}

// ---- the coder: pick(weights, i) is one step. Writing, it takes i; reading, it finds it. Both return it.
const SIZES = [24, 18, 14, 10, 7, 5, 4, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], STEPS = 30000;           // (a link can hold that many answers at most)
const shared = c => Object.assign(c, {
  flag: (v, p = 128) => p >= 128 ? c.pick([p, 256 - p], v ? 0 : 1) === 0 : c.pick([256 - p, p], v ? 1 : 0) === 1,        // p of 256: how likely it is
  num(v) { let k = 0; if (c.writes) { if (!Number.isInteger(v) || v < 0 || v > 1e6) noRoom(); while (2 ** (k + 1) <= v + 1) k++; } k = c.pick(SIZES, k); return 2 ** k - 1 + c.flat(2 ** k, v + 1 - 2 ** k); },
  // one of the names in odds; what is not there comes from the longer table of today
  one(odds, v, table) { const names = Object.keys(odds), i = names.indexOf(v), k = c.pick([...names.map(n => odds[n]), 1], i < 0 ? names.length : i); return k < names.length ? names[k] : c.row(table, v); },
  bit: (v, p) => c.pick([65536 - p, p], v ? 1 : 0),        // p of 65536: how likely a 1 is
  row(table, v) { const i = table.indexOf(v); if (c.writes && i < 0) noRoom(); const n = c.num(i); return n < table.length ? table[n] : late(); },
});
// Arithmetic coding: a design is a place on the line from 0 to 1. Every step cuts the piece it is in into parts as long as they are likely and goes on in one of them; the code is
// the shortest number inside the last piece. range: how long the piece is, always 2^36 to 2^52, so plain numbers do; low: where it starts, in units of 1/2^bits
const LEAST = 2 ** 36, TURN = 2 ** 16, EIGHT = 62n ** 8n;
function writer() {
  let more = 0, range = 2 ** 52, bits = 52;
  let most = STEPS; const low = [], steps = [], cut = (at, w, all) => {
    if (steps.push([at, w, all]) > most) noRoom(); const r = Math.floor(range / all); more += at * r; range = r * w;
    while (range < LEAST) { low.push(BigInt(more)); more = 0; range *= TURN; bits += 16; }
  };
  return shared({ writes: true, steps, allow: n => { most = n; },
    pick(w, i) { let at = 0; for (let k = 0; k < i; k++) at += w[k]; if (!(w[i] > 0)) noRoom(); let all = at; for (let k = i; k < w.length; k++) all += w[k]; cut(at, w[i], all); return i; },
    flat(n, v) { if (n > 1) cut(v, 1, n); return v; },
    done: () => shortest(joined([...low, BigInt(more)], 65536n), range, bits) });
}
// digits, the highest first -> the number. By pairs: long numbers would take long one digit at a time
function joined(l, base) { while (l.length > 1) { const o = []; if (l.length % 2) l.unshift(0n); for (let i = 0; i < l.length; i += 2) o.push(l[i] * base + l[i + 1]); l = o; base *= base; } return l[0] || 0n; }
// the fewest signs that lie in a piece: the number n of them says out of 60 * 62^(n - 1)
function shortest(low, range, bits) {
  const one = 1n << BigInt(bits), end = low + BigInt(range), all = n => 60n * 62n ** BigInt(n - 1), at = n => (low * all(n) + one - 1n) / one, there = n => at(n) * one < end * all(n);
  let n = Math.max(1, Math.floor((bits - 52) * 1000 / 5955)), s = ''; while (!there(n)) n++; while (n > 1 && there(n - 1)) n--;      // (if n signs do, more do too)
  let v = at(n); for (; n > 9; n -= 8) { let x = Number(v % EIGHT), t = ''; v /= EIGHT; for (let i = 0; i < 8; i++) { t = B62[x % 62] + t; x = Math.floor(x / 62); } s = t + s; }
  for (; n > 1; n--) { s = B62[Number(v % 62n)] + s; v /= 62n; } return B62[Number(v) + 2] + s;
}
function reader(v, all) {
  // the number as a fraction in hex, a little longer than a link of this length can need. x: how far it is from the start of the piece
  const most = 4 * Math.ceil(all.toString(16).length / 4 + 8), hex = ((v << BigInt(4 * most)) / all).toString(16).padStart(most, '0'); let range = 2 ** 52, steps = 0, bits = 52, x = parseInt(hex.slice(0, 13), 16), limit = STEPS;
  const cut = (at, w, r) => { x -= at * r; range = r * w; while (range < LEAST) { if (bits / 4 + 4 > most) bad(); x = x * TURN + parseInt(hex.slice(bits / 4, bits / 4 + 4), 16); range *= TURN; bits += 16; } if (++steps > limit) bad(); };
  return shared({ writes: false, allow: n => { limit = n; },
    pick(w) { const r = Math.floor(range / sum(w)), at = Math.floor(x / r); let i = 0, a = 0; while (i < w.length && at >= a + w[i]) a += w[i++]; if (i === w.length) bad(); cut(a, w[i], r); return i; },
    flat(n) { if (n <= 1) return 0; const r = Math.floor(range / n), i = Math.floor(x / r); if (i >= n) bad(); cut(i, 1, r); return i; },
    done: () => shortest((v << BigInt(bits)) / all - BigInt(x), range, bits) });          // (what the writer must have written: anything else is no link)
}

// ---- text. c: the coder, v: the text (writing), s: what this link has said so far
const HOW = { label: [22, 200], name: [80, 160], who: [130, 120] }, JOIN = ['', ' ', ', ', '/', '-', ' & ', ' + ', ' / ', ' - '], JOINS = [160, 70, 4, 4, 4, 9, 4, 3, 2];
const talk = () => ({ counts: new Map(), topics: [], far: 0x430, style: -1 });
const STYLES = [(t, i) => i ? t : first(t), t => t, upper, first];         // Screws and nuts | screws and nuts | SCREWS AND NUTS | Screws And Nuts
const cased = t => lower(t) !== upper(t);
// how a word is expected to be written; natural: as the table has it
const usual = (style, w, i, natural) => style === 2 ? upper(w) : natural && natural !== w ? natural : /^[a-z]\d/.test(w) ? first(w) : natural && style === 3 ? w.split(' ').map(first).join(' ') : STYLES[style](w, i);
function parse(M, t) {
  const parts = t.split(/( [&+\/-] |, | |[\/-](?=[a-z]{2}))/i), out = [];
  for (let i = 0; i < parts.length; i += 2) {
    let n = 0; for (const k of [4, 2, 0]) if (i + k < parts.length && (!k || parts[i + 1] === ' ') && (k < 4 || parts[i + 3] === ' ') && M.index.has(lower(parts.slice(i, i + k + 1).join('')))) { n = k; break; }
    out.push({ t: parts.slice(i, i + n + 1).join(''), then: parts[i + n + 1] || '' }); i += n;
  }
  return out;
}
function text(c, M, v, s, kind) {
  if (s.say) return s.say(v, kind);          // (from epoch 1 on: linkrefs.js)
  if (!c.pick(HOW[kind], v ? 1 : 0)) return '';
  const T = c.writes ? parse(M, v) : [], styles = [60, 22, 10, 12]; let style = 0, out = '';
  if (s.style >= 0) styles[s.style] += 900;
  const nat = w => M.index.has(w) ? M.natural[M.index.get(w)] : '';
  if (c.writes) { const miss = STYLES.map((_, k) => T.reduce((a, x, i) => a + (usual(k, lower(x.t), i, nat(lower(x.t))) !== x.t ? 1 : 0), 0)), least = Math.min(...miss); style = miss[s.style] === least ? s.style : miss.indexOf(least); }
  style = s.style = c.pick(styles, style);
  for (let i = 0; ; i++) {
    const x = T[i] || { t: '', then: '' }, w = token(c, M, lower(x.t), s, kind); if (i > 200) bad();
    let t = w; if (cased(w)) {
      const e = usual(style, w, i, nat(w)), ways = [e, w, first(w), upper(w)], k = c.pick([240, 4, 4, 4, 4], c.writes ? (ways.indexOf(x.t) + 5) % 5 : 0);
      t = k < 4 ? ways[k] : [...w].map((l, j) => !cased(l) ? l : c.flag([...x.t][j] !== l, 100) ? upper(l) : l).join('');
    }
    const j = c.pick(JOINS, JOIN.indexOf(x.then)); out += t + JOIN[j]; if (!j) return out;
  }
}
function token(c, M, w, s, kind) {
  const known = c.writes && M.index.has(w) ? M.index.get(w) : -1;
  if (c.flag(known >= 0, kind === 'label' ? 184 : 166)) {          // from the table: subjects this link has spoken about are much more likely
    const heat = new Array(M.topics).fill(1), base = M.word[kind], odds = new Array(base.length); for (const t of s.topics) heat[t] = Math.min(41, heat[t] + 10);
    for (let i = 0; i < odds.length; i++) odds[i] = base[i] * heat[M.topic[i]];
    const i = c.pick(odds, known); s.topics.push(M.topic[i]); if (s.topics.length > 8) s.topics.shift();
    return M.words[i];
  }
  const l = c.writes ? [...w] : []; let past = '^', out = '';
  for (let n = 0; ; n++) {
    if (n > 2000) bad();
    const odds = Array.from(ABC, (_, i) => i < 38 ? 8 : 2);
    for (let o = 1; o <= Math.min(2, past.length); o++) for (const [counts, add] of [[M.counts, 1], [s.counts, 1]]) { const t = counts.get(past.slice(-o)); if (t) for (const [i, k] of t.of) odds[i] += Math.floor([0, 500, 1500][o] * k / (t.n + add)); }
    let i = n < l.length ? ABC.indexOf(l[n]) : END; if (n < l.length && i < 2) i = ELSE;
    i = c.pick(odds, i); if (i === END) break;
    if (i === ELSE) { const p = c.writes ? l[n].codePointAt(0) : 0; const near = c.flag(Math.abs(p - s.far) < 64, 200); s.far = near ? s.far - 64 + c.flat(128, p - s.far + 64) : c.flag(p < 65536, 250) ? c.flat(65536, p) : c.flat(0x110000, p); if (s.far < 0 || s.far > 0x10ffff) bad(); }
    const x = i === ELSE ? String.fromCodePoint(s.far) : ABC[i]; out += x; past = (past + (i === ELSE ? FOREIGN : x)).slice(-2);
  }
  learn(s.counts, out, 2);
  return out;
}

// ---- what the page chooses by itself (fit.js), as it was when this was made: only a guess, a wrong one costs a few letters. get(k): a setting
// weight, 1 to 4: the floor each size needs (1 to 8 squares, the smaller side first), from Fit.floorFor (0 to 6: 3, 4, 5, 7, 9, 12 mm, solid) and Bottoms.plate
const FLOORS = '000000000000000000000000000100000112000000000100012000233000133300013344010011012300234002344002345500134555343343244413455034556033566602356666', PLATES = '000000000000000000000000000000000001000000000000001000012000012200001233000000001100122001233000234400023455000012012300245002456002467800246788';
const BIG = ['h3c', 'h2d', 'h2dp', 'h2c'], MIXES = [...BIG, 'p3c', 'x2d'];
function guess(o, get, H) {
  const P = o.params, w = get('grid_width'), d = get('grid_depth'), carry = o.use === 'carry', thin = H.includes(ONE), kg = Math.min(3, Math.max(0, S.LOADS.indexOf(o.load))), bins = H.filter(x => typeof x === 'number');
  const g = { handle_style: carry && w >= 3 && Math.min(...bins, get('bin_units')) >= 5 ? 'flip_pull' : 'original', covered_drawers: carry || thin, safe_edges: carry, drawer_lock: carry && w >= 4 ? 'blade' : 'none', carry_handle: carry && w >= 4 && d >= 4, foot_shape: 'L', flat_floor_thickness: 0 };
  const now = k => own(P, k) ? P[k] : g[k], covered = now('covered_drawers'), lock = now('drawer_lock') !== 'none', least = lock ? 5 : 3, a = Math.min(w, d, 8), b = Math.min(8, Math.max(w, d)), at = kg * 36 + (b * (b - 1)) / 2 + a - 1;
  const f = +FLOORS[at], plate = +PLATES[at];
  Object.assign(g, f === 6 ? { grid_extra_thickness: 12, open_pockets: false, closed_floor: false } : { grid_extra_thickness: Math.max(least, covered ? [3, 3, 3, 4, 5, 7][f] : [3, 3, kg > 1 ? 4 : 3, 5, 7, 9][f]), open_pockets: true });
  if (f < 6) g.closed_floor = !covered && [3, 4, 5, 7, 9, 12][f] > g.grid_extra_thickness;
  g.low_drawers = !covered && !lock;
  const B = i => (P.drawer_bottoms || [])[i] || get('drawer_bottom');
  if (bins.length && H.every((x, i) => typeof x !== 'number' || B(i) !== 'gridfinity')) { const t = [38, 46, 56, 66, 76, 86, 96, 106, 126][plate]; g.flat_floor_thickness = plate ? t / 10 : 0; g.grid_extra_thickness = Math.max(least, Math.ceil((t - (covered ? 14 : 0) + 12 - 46.5) / 10)); }
  // sizes in 1/100 mm
  const big = BIG.includes(o.bed || 'h3c'), W = 4200 * w + 3310, D = 4200 * d + 3165, bw = (o.bed || 'h3c') === 'h3c' ? 32960 : big ? 29960 : o.bed === 'x2d' ? 23510 : 25560, bd = big ? 31960 : 25560;
  const high = H.reduce((s, x) => s + (typeof x === 'number' ? 700 * x + 440 + 100 * now('grid_extra_thickness') + (now('low_drawers') && !covered ? 110 : 250) + (covered ? 100 : 360) : x === ONE ? 1100 : 2420), covered ? 100 : 0) + 1500;
  const fits = (x, y) => (x <= bw && y <= bd) || (y <= bw && x <= bd), room = (x, y) => (x <= bw && y <= bd && (x + 6600 <= bw || y + 6600 <= bd)) || (y <= bw && x <= bd && (y + 6600 <= bw || x + 6600 <= bd));
  g.feet_style = MIXES.includes(o.bed || 'h3c') && fits(W, D) ? 'printed' : 'solid';
  const color = big && room(W, D) && room(W, high) && room(high - 60, D - 850);
  g.joint_marks = color ? 'color' : 'engraved'; g.lever_marks = big && !color && !own(P, 'joint_marks') && get('assembly_marks') !== false ? 'color' : 'follow';
  g.lock_marks = (now('lever_marks') === 'color' || (now('lever_marks') === 'follow' && now('joint_marks') === 'color')) && (!lock || room(W, D)) ? 'inlay' : 'engraved';
  return g;
}

// ---- the parts of a design
const HEIGHTS = [16, 12, 30, 6, 14, 4, 6, 1, 5, 1, 2, 1, 1, 1, 1, 1, 1], WIDTHS = { small: [10, 45, 40, 1, 1, 1, 1, 1], middle: [3, 8, 16, 45, 20, 2, 1, 1], large: [2, 6, 12, 38, 14, 12, 12, 2] }, COUNTS = [4, 12, 34, 22, 13, 9, 4, 5, 1, 2, 1, 1];
const LARGE = [...BIG, 'h2s', 'a2l'], BOTTOMS = ['gridfinity', 'flat', 'pencils', 'thin_markers', 'markers', 'pens', 'dividers'], PULLS = ['original', 'flip_pull', 'none'];
const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, kindOf = h => h === ONE ? 1 : h === SLIM ? 2 : 0;
const DRAWERS = ['grid_width', 'grid_depth', 'num_drawers', 'bin_units', 'drawer_bin_units', 'label_texts', 'drawer_slides', 'drawer_bottom', 'drawer_slides_each', 'drawer_bottoms', 'handle_style_each', 'divider_layouts'];
const EACH = [['drawer_slides_each', ['', 'sliders', 'simple'], [[230, 1, 12], [30, 4, 200], [250, 1, 1]]], ['drawer_bottoms', ['', ...BOTTOMS], [[200, 2, 14, 2, 1, 2, 2, 20], [10, 1, 1, 140, 12, 25, 30, 1], [10, 1, 1, 120, 20, 60, 1, 1]]], ['handle_style_each', ['', ...PULLS], [[230, 4, 5, 9], [250, 1, 1, 2], [250, 1, 1, 2]]]];
// are the drawers' settings the way the page writes them? If not, they go with the others, one by one
function neat(p, D) {
  const n = own(p, 'num_drawers') ? p.num_drawers : D.num_drawers, not = (k, ok) => own(p, k) && (same(p[k], D[k]) || !ok(p[k])), list = (l, ok) => Array.isArray(l) && l.length > 0 && l.length <= n && l.every(ok);
  return D.drawer_slides !== undefined && !not('grid_width', v => whole(v, 1, 8)) && !not('grid_depth', v => whole(v, 1, 8)) && !not('num_drawers', v => whole(v, 1, 28)) && !not('bin_units', v => whole(v, 4, 20)) && !not('drawer_bin_units', l => list(l, x => x === ONE || x === SLIM || whole(x, 4, 20)) && l.length === n)
    && !not('label_texts', l => Array.isArray(l) && l.length < 30 && l.every(x => typeof x === 'string' && x.length < 200)) && !not('drawer_slides', v => v === 'simple') && !not('drawer_bottom', v => BOTTOMS.includes(v))
    && EACH.every(([k, names]) => !not(k, l => list(l, x => names.includes(x)) && l[l.length - 1] !== '')) && !not('divider_layouts', l => S.fits('layouts', l) && l.length > 0 && l.length <= n && l[l.length - 1].length > 0);
}
function layout(c, L, w, d, before) {
  if (before && c.flag(same(L, before), 110)) return before;
  const axis = (q, usual) => {
    if (c.flag(typeof q === 'number', 215)) { const n = c.flag(q === usual, 130) ? usual : c.num(q - 1) + 1; return n; }
    const n = c.num(q && q.length), o = []; if (n > 60) bad(); for (let i = 0; i < n; i++) o.push((i ? o[i - 1] : 0) + 20 + c.num(c.writes ? q[i] - (i ? q[i - 1] : 0) - 20 : 0)); return o;
  };
  const x = axis(L && L[0], w), y = axis(L && L[1], Math.max(1, Math.round(d / 2))); if (c.flag(L && !L[2], 180)) return [x, y, ''];
  const n = c.num(L && L[2].length - 1); if (n > 500) bad(); let t = ''; for (let i = 0; i < n; i++) t += c.flag(L && L[2][i] === '1', 80) ? '1' : '0'; return [x, y, t + '1'];
}
// a value of any setting, the way its table in sharecode.js describes it; base: what it would be if nobody had set it
function value(c, M, how, v, base, s) {
  if (how === 'yesno') return typeof base === 'boolean' ? c.flag(v !== base, 252) !== base : c.flag(v);
  if (how === 'text') return text(c, M, v, s, 'label');
  if (how === 'layouts') return Array.from({ length: count(c, v) }, (_, i) => c.flag(v && !v[i].length) ? [] : layout(c, v && v[i], 4, 4));
  if (Array.isArray(how)) { const odds = [7, 7, 6, 5, 4, 3, 2], b = how.indexOf(base), i = c.pick([...odds.map((o, k) => k === b ? 1 : 8 * o), 8], c.writes ? Math.min(7, how.indexOf(v)) : 0); return i < 7 ? (i < how.length ? how[i] : late()) : c.row(how, v); }
  if (how === 'heights') return Array.from({ length: count(c, v) }, (_, i) => c.num(v && v[i] - 4) + 4);
  if (how === 'texts') return Array.from({ length: count(c, v) }, (_, i) => text(c, M, v && v[i], s, 'label'));
  if (how.each) return Array.from({ length: count(c, v) }, (_, i) => c.row(['', ...how.each], v && v[i]));
  if (how.units) return Array.from({ length: count(c, v) }, (_, i) => c.flag(v && typeof v[i] === 'number') ? c.num(v && v[i] - 4) + 4 : c.row(how.units, v && v[i]));
  const step = x => Math.round((x - how.from) / how.step), b = typeof base === 'number' ? Math.max(0, step(base)) : 0, k = v === undefined ? 0 : step(v), up = c.flag(k >= b, b ? 140 : 255), n = c.num(up ? k - b : b - k);
  return Math.round((how.from + (up ? b + n : b - n) * how.step) * 1e6) / 1e6;
}
const count = (c, v) => { const n = c.num(v && v.length); return n < 30 ? n : bad(); };
// the entries of a table that are there, in its order: one step for each, one for the end. odds(i): how likely; end: how likely no more comes. Entries later than the epoch come last
function entries(c, known, have, odds, end, f) {
  let i = -1, h = 0; const list = c.writes ? have : [];
  for (; ;) { const w = []; for (let k = 0; k < known; k++) w.push(k <= i ? 0 : odds(k)); w.push(end, 40); const at = list[h]; i = c.pick(w, h >= list.length ? known : at < known ? at : known + 1); if (i >= known) break; f(i); h++; }
  if (i === known) return;
  for (let n = c.num(list.length - h - 1) + 1, last = known; n > 0; n--) { last += c.num(list[h++] - last); f(last); last++; }
}
const NEEDS = [[/^one_layer/, 't'], [/^simple|^wall_takes/, 's'], [/^lock_marks/, 'l'], [/^carry_handle_/, 'c'], [/^divider/, 'd']];

// the name after this one: Shelf 1, Shelf 2, Shelf 3
const follow = t => /\d{1,6}$/.test(t) ? t.replace(/\d{1,6}$/, n => +n + 1) : `${t} 2`;

// '': not chosen. One that came after the epoch goes by its brand and its place there
function printer(c, M, v) {
  const odds = { '': M.noBed, ...M.beds }, names = Object.keys(odds), k = c.pick([...names.map(n => odds[n]), 1], v === undefined || !names.includes(v) ? names.length : names.indexOf(v));
  return k < names.length ? names[k] : c.row((S.BRANDS[c.num(S.BRANDS.findIndex(b => b[1].includes(v)))] || late())[1], v);
}

// ---- a design; d: the design (writing) or undefined; ref: one like it that this link has already described. Returns it as it was read or written
function walk(c, M, d, ref, s) {
  const o = { v: 1, auto: {}, params: {}, paint: { body: {}, text: {}, use: {}, piece: {} } }, p = d ? d.params : {}, HEAD = ['use', 'load', 'bed', 'join', 'defaults', 'who'];
  if (ref && c.flag(d && HEAD.every(k => d[k] === ref[k]), 240)) for (const k of HEAD) o[k] = ref[k];
  else {
    o.use = c.one(M.uses, d && d.use, S.USES); o.load = c.one(M.loads, d && d.load, S.LOADS); o.bed = printer(c, M, d && (d.bed || '')) || null; o.join = c.flag(d && d.join, 20);
    o.defaults = c.flag(d && d.defaults >= M.defaults, 250) ? M.defaults + c.num(d && d.defaults - M.defaults) : c.num(d && d.defaults); o.who = text(c, M, d && d.who, { ...talk(), counts: s.counts }, 'who');
  }
  const D = (S.DEFAULTS[o.defaults] || late()).settings, get = k => own(o.params, k) ? o.params[k] : D[k], set = (k, v) => { if (!same(v, D[k])) o.params[k] = v; };
  const after = ref && s.name && follow(s.name); o.name = after && c.flag(d && d.name === after, 90) ? after : text(c, M, d && d.name, { ...s, style: -1 }, 'name'); if (o.name) s.name = o.name;
  // ---- the drawers
  const tidy = c.flag(d && neat(p, D), 253), was = ref && ref.params, val = k => own(p, k) ? p[k] : D[k]; let H = [];
  if (tidy) {
    const bed = o.bed === 'a1mini' ? 'small' : LARGE.includes(o.bed) ? 'large' : 'middle', R = k => own(was, k) ? was[k] : D[k];
    if (was && c.flag(d && val('grid_width') === R('grid_width') && val('grid_depth') === R('grid_depth'), 210)) { set('grid_width', R('grid_width')); set('grid_depth', R('grid_depth')); }
    else { const w = c.pick(WIDTHS[bed], val('grid_width') - 1) + 1; set('grid_width', w); set('grid_depth', c.pick(WIDTHS[bed].map((x, i) => x + (i + 1 === w ? 50 : i === w || i + 2 === w ? 20 : 2)), val('grid_depth') - 1) + 1); }
    const LIKE = ['num_drawers', 'bin_units', 'drawer_bin_units', 'drawer_slides', 'drawer_bottom', ...EACH.map(e => e[0]), 'divider_layouts'];
    if (was && c.flag(d && LIKE.every(k => same(p[k], was[k])), 130)) { for (const k of LIKE) if (own(was, k)) o.params[k] = was[k]; }
    else {
      const n = c.pick([...COUNTS, 1], Math.min(12, val('num_drawers') - 1)), N = n < 12 ? n + 1 : 13 + c.flat(16, val('num_drawers') - 13); set('num_drawers', N);
      const mixed = N > 1 ? c.flag(own(p, 'drawer_bin_units'), 120) : c.flag(own(p, 'drawer_bin_units'), 6), unit = (v, last, w) => { const odds = HEIGHTS.map((x, i) => x * (last === undefined || typeof last !== 'number' ? 2 : i + 4 === last ? 6 : i + 4 < last ? 3 : 1)); return c.pick([...odds, ...w], typeof v === 'number' ? v - 4 : v === ONE ? 17 : 18); };
      if (mixed) { const l = []; for (let i = 0; i < N; i++) { const last = l[i - 1], u = unit(c.writes ? p.drawer_bin_units[i] : 4, last, last === ONE ? [2500, 20] : last === SLIM ? [30, 400] : [24, 12]); l.push(u < 17 ? u + 4 : u === 17 ? ONE : SLIM); } o.params.drawer_bin_units = l; }
      set('bin_units', c.flag(val('bin_units') === 6, mixed ? 240 : 110) ? 6 : c.pick(HEIGHTS, val('bin_units') - 4) + 4);
      set('drawer_slides', c.flag(val('drawer_slides') === 'simple', 24) ? 'simple' : 'sliders'); set('drawer_bottom', c.flag(val('drawer_bottom') === 'gridfinity', 236) ? 'gridfinity' : BOTTOMS[c.pick([1, 10, 6, 2, 3, 4, 14], BOTTOMS.indexOf(val('drawer_bottom')))]);
      const kinds = Array.from({ length: N }, (_, i) => kindOf((get('drawer_bin_units') || [])[i]));
      for (const [k, names, odds] of EACH) {
        if (!kinds.some(Boolean) && !c.flag(own(p, k), k === 'drawer_bottoms' ? 36 : 12)) continue;
        const l = [], last = []; for (let i = 0; i < N; i++) { const t = kinds[i], w = odds[t].slice(); if (last[t] !== undefined) w[last[t]] *= 8; last[t] = c.pick(w, names.indexOf((p[k] || [])[i] || '')); l.push(names[last[t]]); }
        while (l.length && !l[l.length - 1]) l.pop(); if (l.length) o.params[k] = l;
      }
      const l = [], given = p.divider_layouts || [], div = i => ((o.params.drawer_bottoms || [])[i] || get('drawer_bottom')) === 'dividers';
      if (kinds.some((_, i) => div(i)) ? c.flag(given.length, 230) : c.flag(given.length, 2)) { let last; for (let i = 0; i < N; i++) if (c.flag((given[i] || []).length, div(i) ? 240 : 4)) l.push(last = layout(c, given[i], get('grid_width'), get('grid_depth'), last)); else l.push([]); while (l.length && !l[l.length - 1].length) l.pop(); if (l.length) o.params.divider_layouts = l; }
    }
    const N = get('num_drawers'); H = Array.from({ length: N }, (_, i) => (get('drawer_bin_units') || [])[i] || get('bin_units'));
    const said = own(p, 'label_texts'), m = c.pick([ref ? 4 : N === 3 ? 60 : 20, 220, 3], !said ? 0 : p.label_texts.length === N ? 1 : 2);
    if (m) { const n = m === 1 ? N : count(c, p.label_texts); o.params.label_texts = []; for (let i = 0; i < n; i++) o.params.label_texts.push(text(c, M, said ? p.label_texts[i] : undefined, s, 'label')); }
  } else H = [6];
  // ---- the other settings, in the order of the table
  const others = l => Object.keys(l).filter(k => !tidy || !DRAWERS.includes(k)).sort();
  if (ref && c.flag(d && same(others(p).map(k => [k, p[k]]), others(was).map(k => [k, was[k]])), 225)) for (const k of others(was)) o.params[k] = was[k];
  else {
    const place = k => S.SETTINGS.findIndex(x => x[0] === k && S.fits(x[1], p[k])), all = c.writes ? others(p) : [], have = all.map(place).filter(i => i >= 0).sort((a, b) => a - b), named = all.filter(k => place(k) < 0);
    const on = { t: H.includes(ONE), s: get('drawer_slides') === 'simple' || (o.params.drawer_slides_each || []).includes('simple'), d: get('drawer_bottom') === 'dividers' || (o.params.drawer_bottoms || []).includes('dividers') };
    let g = guess(o, get, H); const odds = i => { const k = S.SETTINGS[i][0], need = NEEDS.find(x => x[0].test(k)); return need && !on[need[1]] ? 1 : M.settingOdds[i] * (need ? 4 : 1); };
    on.l = g.drawer_lock !== 'none'; on.c = g.carry_handle;
    entries(c, M.settings, have, odds, 2600, i => { const [k, how] = S.SETTINGS[i] || late(); o.params[k] = value(c, M, how, p[k], own(g, k) ? g[k] : D[k], s); if (S.AUTO.includes(k)) { g = guess(o, get, H); on.l = get('drawer_lock') === 'blade' || (!own(o.params, 'drawer_lock') && g.drawer_lock !== 'none'); on.c = own(o.params, 'carry_handle') ? o.params.carry_handle : g.carry_handle; } });
    if (!c.flag(!named.length, 254)) for (let n = c.num(named.length - 1) + 1, i = 0; n > 0; n--, i++) { const k = text(c, M, named[i], s, 'label'), v = text(c, M, c.writes ? JSON.stringify(p[named[i]]) : '', s, 'label'); if (!/^[a-z][a-z0-9_]{0,60}$/i.test(k) || i > 300) bad(); try { o.params[k] = JSON.parse(v); } catch (_) { bad(); } }
  }
  // ---- what the page had chosen
  const g = guess(o, get, H), A = S.AUTO.slice(0, S.DEFAULTS[o.defaults].auto), a = d ? d.auto || {} : {};
  if (c.flag(d && A.every(k => !own(g, k) || a[k] === g[k]), 248)) for (const k of A) if (own(g, k)) o.auto[k] = g[k];
  for (const k of A) if (!own(o.auto, k)) { const how = S.SETTINGS.find(x => x[0] === k)[1], i = c.pick([200, 40, 2], a[k] === undefined ? 2 : a[k] === g[k] ? 0 : 1); if (c.writes && i === 1 && !S.fits(how, a[k])) noRoom(); if (i < 2) o.auto[k] = i ? value(c, M, how, a[k], g[k], s) : g[k]; }
  // ---- colors: a set, and what differs from it
  const flat = x => { const l = {}; for (const k of ['body', 'text', 'use']) for (const g in x[k]) l[`${k}.${g}`] = x[k][g]; for (const g in x.piece) for (const k in x.piece[g]) l[`piece.${g}.${k}`] = x.piece[g][k]; return l; };
  const F = d ? flat(d.paint) : {}, G = ref && flat(ref.paint), out = ref && c.flag(d && same(Object.entries(F).sort(), Object.entries(G).sort()), 235) ? G : colors(c, M, F, H.length, s);
  for (const k in out) { const [w, g, what] = k.split('.'); if (![g, what || 'x'].every(x => /^[a-z][a-z0-9_]{0,60}$/i.test(x || ''))) bad(); if (w === 'piece') (own(o.paint.piece, g) ? o.paint.piece[g] : (o.paint.piece[g] = {}))[what] = out[k]; else if (own(o.paint, w)) o.paint[w][g] = out[k]; else bad(); }
  return o;
}
function colors(c, M, F, n, s) {
  const differ = t => [...new Set([...Object.keys(t), ...Object.keys(F)])].filter(k => t[k] !== F[k]);
  let t = 0; if (c.writes) M.colors.forEach((x, i) => { if (differ(x).length < differ(M.colors[t]).length) t = i; });
  t = c.pick(M.themes.map(x => x[0]), t); const T = M.colors[t], out = { ...T }, have = c.writes ? differ(T) : [], named = have.filter(k => !S.PLACES.includes(k)), used = []; let last = -1;
  const color = (k, v) => {
    const feet = /\.feet/.test(k), odds = (feet ? M.soft : M.solid).slice(), i = S.FILAMENTS[0].indexOf(v); if (!feet) for (const u of used) odds[u] += 700;
    const j = c.pick([...odds, 2], i >= 0 && i < odds.length ? i : odds.length); if (j < odds.length) { if (!used.includes(j)) used.push(j); return S.FILAMENTS[0][j]; }
    const b = S.FILAMENTS.findIndex(x => x.includes(v)); if (c.flag(b >= 0, 240)) return c.row(S.FILAMENTS[c.num(b)] || late(), v); return text(c, M, v, s, 'label');
  };
  const one = k => { if (own(T, k) && c.flag(F[k] === undefined, 50)) delete out[k]; else out[k] = color(k, F[k]); };
  const face = i => { const m = /^piece\.drawer_face_(\d+)\.(body|text)/.exec(S.PLACES[i]); return m ? [+m[1], m[2] === 'body'] : null; };
  entries(c, M.places, have.map(k => S.PLACES.indexOf(k)).filter(i => i >= 0).sort((a, b) => a - b), i => { const f = face(i); if (!f) return M.placeOdds[i]; if (f[0] >= n) return 1; const l = last >= 0 && face(last); return (f[1] ? 14 : 5) * (l && l[0] === f[0] - 1 && l[1] === f[1] ? 40 : 1); }, t ? 2500 : 500, i => { one(S.PLACES[i] || late()); last = i; });
  if (!c.flag(!named.length, 254)) for (let m = c.num(named.length - 1) + 1, i = 0; m > 0; m--, i++) { if (i > 300) bad(); one(text(c, M, named[i], s, 'label')); }
  return out;
}

// ---- an arrangement: { name, plugs, cols: [[number in cabs, bottom first]], cabs: [designs] }. The cabinets are numbered as they first come up
function walkSet(c, M, a) {
  const s = talk(), o = { name: text(c, M, a && a.name, s, 'name'), plugs: c.flag(a && a.plugs, 40), cols: [], cabs: [] }; let seen = 0;
  const n = c.num(a && a.cols.length - 1) + 1; if (n > 60) bad();
  for (let i = 0; i < n; i++) {
    const col = [], last = o.cols[i - 1], k = c.pick([20, 40, 34, 20, 10, 6, 3, 2, 1, 1, 1, 1, 1].map((x, k) => last && k < 12 && k + 1 === last.length ? x + 250 : x), a && Math.min(12, a.cols[i].length - 1)), h = k < 12 ? k + 1 : 13 + c.num(a && a.cols[i].length - 13); if (h > 100) bad();
    for (let r = 0; r < h; r++) { const odds = Array.from({ length: seen }, (_, k) => k === seen - 1 ? 12 : last && last[r] === k ? 12 : 3); col.push(c.pick([...odds, 30], a && Math.min(seen, a.cols[i][r]))); if (col[r] === seen) seen++; }
    o.cols.push(col);
  }
  for (let i = 0; i < seen; i++) {
    let j = 0; if (i && c.writes) { const like = k => ['params', 'paint', 'bed', 'load', 'use', 'who'].reduce((x, f) => x + (same(o.cabs[k][f], a.cabs[i][f]) ? 1 : 0), 0) + Object.keys(a.cabs[i].params).filter(f => same(a.cabs[i].params[f], o.cabs[k].params[f])).length; for (let k = 0; k < i; k++) if (like(i - 1 - k) > like(i - 1 - j)) j = k; }
    if (i > 1) j = c.pick(Array.from({ length: i }, (_, k) => k ? Math.floor(12 / k) + 1 : 40), j);
    o.cabs.push(walk(c, M, a && a.cabs[i], i ? o.cabs[i - 1 - j] : undefined, s));
  }
  return o;
}

// ---- the number as text. The first sign is one of 2 to z (1 is version 1; 0 stays free), so it needs no version sign. Then three signs of checksum: one of its own,
// and the two of version 1 over all before them. So a page that knows only version 1 finds the link in order and says 'newer'. One wrong sign or two swapped are always noticed
const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', AGES = [64, 32, 24, 16, 14, 12, 10, 8, 8, 8, 8, 8, 8, 8, 8, 20], MOST = 24000;
const check = s => { let h = 7; for (const c of s) h = (h * 131 + c.charCodeAt(0)) % 3844; return B62[Math.floor(h / 62)] + B62[h % 62]; };
const third = s => { let h = 11; for (const c of s) h = (h * 7919 + c.charCodeAt(0)) % 1000003; return B62[h % 62]; }, sealed = s => { s += third(s); return s + check(s); }, intact = t => t.length > 3 && sealed(t.slice(0, -3)) === t;
// ---- the rules from epoch 1 on: linkrefs.js with linkwords.js. A page gets them when it first needs them; until then, and without them, links are written by epoch 0 (longer, but as good)
const at = node ? '' : (root.document && root.document.currentScript || {}).src || '', rules = () => node ? require('./linkrefs.js') : root.LinkRefs && root.LinkWords ? root.LinkRefs : null; let wait = null;
const fetched = f => new Promise((ok, no) => { const x = root.document.createElement('script'); x.src = at ? at.replace(/[^/?]+(?=\?|$)/, f) : f; x.onload = ok; x.onerror = no; setTimeout(no, 20000); root.document.head.append(x); });
// true once they are there, false if they cannot be had now (asking again tries again)
function load() {
  if (!node && !rules() && !wait) wait = Promise.all(['linkwords.js', 'linkrefs.js'].map(fetched)).then(() => { setTimeout(() => rules().knowledge(), 100); }, () => {}).then(() => { wait = null; return !!rules(); });
  return wait || Promise.resolve(!!rules());
}
// f() reads links; if it needs the rules for that, they are loaded first
async function open(f) { try { return f(); } catch (e) { if (e.message !== 'rules' || !await load()) throw e; return f(); } }
const TOLD = { damaged: 'This link is damaged or not complete. Ask for it to be sent again.', newer: 'This was made with a newer version. Reload the page.', rules: 'A part of the page that this link needs did not load. Check your connection, then open the link again.' };
// { code, steps, epoch } by each epoch that can say it, or only by one; the shortest first
function put(x, isSet, only) {
  const l = [];
  for (let e = 0; e < EPOCHS.length; e++) if ((only === undefined || only === e) && (!e || rules())) try {
    const M = model(e), c = writer(); c.pick(AGES, e); c.flag(!isSet, 236); if (e) rules().all(c, M, x, isSet); else if (isSet) walkSet(c, M, x); else walk(c, M, x, undefined, talk());
    const s = c.done(); if (s.length <= MOST - 3) l.push({ code: sealed(s), steps: c.steps, epoch: e });
  } catch (err) { if (!e && err.message !== 'no room') throw err; }          // (what these rules cannot say, the first ones can)
  return l.sort((a, b) => a.code.length - b.code.length);
}
// a link -> [its number, how many there are of its length]
function number(t) {
  if (typeof t !== 'string' || t.length > MOST || !/^[2-9A-Za-z][0-9A-Za-z]+$/.test(t) || !intact(t)) bad();
  return [joined([B62.indexOf(t[0]) - 2, ...[...t.slice(1, -3)].map(x => B62.indexOf(x))].map(BigInt), 62n), 60n * 62n ** BigInt(t.length - 4)];
}
// { design } or { set: an arrangement }; throws 'damaged', 'newer' or 'rules': they are not there yet, see load()
function take(t) {
  const c = reader(...number(t)), e = c.pick(AGES); if (e >= EPOCHS.length) late(); if (e && !rules()) throw new Error('rules');
  let o; const M = model(e); try { const one = c.flag(undefined, 236), x = e ? rules().all(c, M, undefined, !one) : one ? walk(c, M, undefined, undefined, talk()) : walkSet(c, M); o = one ? { design: x } : { set: x }; } catch (x) { return x.message === 'newer' ? late() : bad(); }
  return c.done() === t.slice(0, -3) ? o : bad();
}
// (every epoch begins with these two steps)
const holdsSet = t => { try { const c = reader(...number(t)); c.pick(AGES); return !c.flag(undefined, 236); } catch (_) { return false; } };
const complete = d => ({ ...d, defaults: d.defaults === undefined ? S.DEFAULTS.length - 1 : d.defaults, name: d.name || '', who: d.who || '', join: !!d.join, bed: d.bed || null, params: d.params || {}, paint: { body: {}, text: {}, use: {}, piece: {}, ...d.paint } });
// Both read back what they wrote and compare (version 1 writes equal designs alike): a link that does not open as it should never leaves the page. Throw if there is none
const twin = S.alike, sound = (l, f) => { for (const { code } of l) try { if (f(take(code))) return code; } catch (_) { /* the next one */ } return noRoom(); };
function encode(d, only) { const o = complete(d); return sound(put(o, false, only), x => twin(x.design, o)); }
// a: { name, plugs, cols, cabs }: the cabinets get the numbers in which they first come up
function encodeSet(a, only) {
  const order = [...new Set(a.cols.flat())], o = { name: a.name || '', plugs: !!a.plugs, cols: a.cols.map(l => l.map(i => order.indexOf(i))), cabs: order.map(i => complete(a.cabs[i])) };
  return sound(put(o, true, only), ({ set }) => set.name === o.name && set.plugs === o.plugs && same(set.cols, o.cols) && set.cabs.every((x, i) => twin(x, o.cabs[i])));
}
// the arrangement in whatever was pasted (#s-...), also if a mail program has broken the link into lines. null: there is none
function findSet(t) {
  let err = null;
  for (const m of fromDigits(t).matchAll(/#?\bs-(?=[2-9A-Za-z])/g)) {
    let c = '', n = 0;
    for (const part of m.input.slice(m.index + m[0].length).split(/\s+/)) { const x = /^[0-9A-Za-z]*/.exec(part)[0]; c += x; if (intact(c)) try { const { set } = take(c); if (set) return set; } catch (e) { if (!err || e.message !== 'damaged') err = e; } if (x.length < part.length || ++n > 400) break; }
    if (!err) err = new Error('damaged');
  }
  if (err) throw err; return null;
}
// ---- a link for a QR code: #123... (a QR code packs three digits into 10 bits, but every letter takes 8). The same code as one decimal number; #i123... goes to the steps
const toDigits = code => String(joined([...code].map(c => BigInt(B62.indexOf(c))), 62n));
// any text with such a link in it, as the link with letters: #d-..., #s-..., #d-...-steps (a number that is no link stays, unless it is all there is)
const fromDigits = t => String(t).slice(0, 60000).replace(/#(i?)(\d{6,43000})(?![\dA-Za-z])/g, (all, i, l, at) => {
  let n = BigInt(l), s = ''; for (; n >= EIGHT; n /= EIGHT) { let x = Number(n % EIGHT); for (let j = 0; j < 8; j++) { s = B62[x % 62] + s; x = Math.floor(x / 62); } } for (; n > 0n; n /= 62n) s = B62[Number(n % 62n)] + s;
  if (at && !(s[0] === '1' ? check(s.slice(0, -2)) === s.slice(-2) : intact(s))) return all; return `#${s[0] !== '1' && holdsSet(s) ? 's' : 'd'}-${s}${i && '-steps'}`;
});
const parts = { value, layout, neat, guess, entries, printer, count, EACH, HEIGHTS, WIDTHS, COUNTS, LARGE, BOTTOMS, DRAWERS, NEEDS, ONE, SLIM, kindOf };
const api = { parts, writer, reader, load, open, TOLD, encode, encodeSet, take, findSet, toDigits, fromDigits, put, sealed, complete, model, EPOCHS, FLOORS, PLATES, guess };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LinkModel = api;
})(typeof self !== 'undefined' ? self : this);

},
"linkrefs.js": function (module, exports, require) {
// The short links from epoch 1 on. linkmodel.js has the coder, the tables and epoch 0; this file has the rules.
//
// WHAT IT DOES. An arrangement is a tree: cabinets, their size, drawers, colors, settings, labels, words, letters. Whatever comes next can start from anything like it that this link has
//   already said, at every level: a whole group of settings, one drawer, one value, one letter. Nothing points anywhere. Instead every earlier cabinet, drawer and label votes for what
//   comes next, with more weight the better it was right so far, and what is voted for costs next to nothing. A cabinet can be like one in its size, like another in its colors.
//   So nothing is said twice, no matter where it stood, and a pattern that goes on (M3, M4, M5; 1-10, 11-20) costs little too.
// LABELS are most of a link. choose() guesses them letter by letter: what usually follows (from linkwords.js, 2000 cabinets with typical labels, and from this link), what stands in the label
//   below, in the same drawer of the cabinet most like this one, what comes next in a series, and words of known cabinets that share words with this one. It weighs all of them by how good
//   each was, and goes on learning in every link.
// THE SAME EVERYWHERE. Reading repeats every step of writing, so one number that is off by one would make another design. Everything is whole numbers below 2^53, divisions are rounded down,
//   and no Math function is used but floor, imul, abs and min: exp, log, pow and sqrt are not the same in all browsers. tests/short_links.js runs with all of those broken.
// FROZEN FROM THE RELEASE OF EPOCH 1 ON: this file and linkwords.js. For new rules: a later epoch, and here only behind M.epoch >= n. Longer tables need nothing here (see linkmodel.js).
(function (root) {
'use strict';
const inNode = typeof module !== 'undefined' && module.exports, S = inNode ? require('./sharecode.js') : root.ShareCode, Things = inNode ? require('./things.js') : root.Things, Model = () => inNode ? require('./linkmodel.js') : root.LinkModel;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), J = JSON.stringify, bad = () => { throw new Error('damaged'); }, late = () => { throw new Error('newer'); }, noRoom = () => { throw new Error('no room'); };

// ---- numbers. ONE stands for 1 in all that is added up; weights have WHOLE for 1, chances CERTAIN
const ONE = 4096, WHOLE = 1048576, CERTAIN = 4194304, div = (a, b) => Math.floor(a / b), LOGS = new Float64Array(8192), SQUASH = new Float64Array(3074), ROOT = new Float64Array(61);
// the natural logarithm of a whole number from 1 on, by squaring: one more binary place each time
for (let n = 1; n < 8192; n++) { let e = 0, m = n * 33554432; while (m >= 67108864) { m = div(m, 2); e++; } for (let k = 0; k < 16; k++) { m = div(m * m, 33554432); e *= 2; if (m >= 67108864) { m = div(m, 2); e++; } } LOGS[n] = div(e * 45426, WHOLE); }
const ln = n => { let e = 0; while (n >= 8192) { n = div(n, 2); e += 2839; } return LOGS[n] + e; };
// back from the logarithm of the odds (x) to the chance
for (let i = 0, p = 1; i < 3074; i++) { for (let k = CERTAIN / 2; k >= 1; k /= 2) while (p + k < CERTAIN && ln(p + k) - ln(CERTAIN - p - k) <= (i - 1536) * 32) p += k; SQUASH[i] = p; }
const chance = x => { x = (x > 49151 ? 49151 : x < -49151 ? -49151 : x) + 49152; const i = div(x, 32); return SQUASH[i] + div((SQUASH[i + 1] - SQUASH[i]) * (x - i * 32), 32); };
for (let n = 1; n < 61; n++) { let r = 0; for (let k = 32768; k >= 1; k /= 2) while ((r + k) * (r + k) * n <= 4294967296) r += k; ROOT[n] = r; }      // 65536 / the square root of n

// ---- letters. 0 is the end of a text, 1 any sign that is not here
const ABC = 'abcdefghijklmnopqrstuvwxyz0123456789 .\'-/&+()"%,:#!?=*_°@;<>[]ø×$€£~|{}^`\\äöüéèáíóúñçąęłśżźćåêâîôßàëïùûœæãõčřžšýůěťďňńőűğışțăµ²³½¼ωабвгдежзийклмнопрстуфхцчшщъыьэюяіїєґ';
const LARGE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZØÄÖÜÉÈÁÍÓÚÑÇĄĘŁŚŻŹĆÅÊÂÎÔÀËÏÙÛŒÆÃÕČŘŽŠÝŮĚŤĎŇŃŐŰĞŞȚĂΩАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯІЇЄҐ', SMALL = 'abcdefghijklmnopqrstuvwxyzøäöüéèáíóúñçąęłśżźćåêâîôàëïùûœæãõčřžšýůěťďňńőűğşțăωабвгдежзийклмнопрстуфхцчшщъыьэюяіїєґ';
const PLACE = new Map([...ABC].map((l, i) => [l, i + 2])), CAPS = new Map([...LARGE].map((l, i) => [l, PLACE.get(SMALL[i])])), COUNT = ABC.length + 2, GAP = new Uint8Array(COUNT), DIGIT = new Uint8Array(COUNT), TWO = new Uint8Array(COUNT), BIG = [];
for (const l of ' /-,+&().') GAP[PLACE.get(l)] = 1; for (const l of '0123456789') DIGIT[PLACE.get(l)] = 1; [...SMALL].forEach((l, i) => { TWO[PLACE.get(l)] = 1; BIG[PLACE.get(l)] = LARGE[i]; });
// a text -> the numbers of its letters (small), and which are large
function letters(t) { const s = [], up = [], cs = [...t]; for (const c of cs) { const k = CAPS.get(c); s.push(k || PLACE.get(c) || 1); up.push(k ? 1 : 0); } return { s, up, cs }; }
const mix = (a, b) => { let h = Math.imul(a ^ (b + 0x9e3779b9), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return h ^ (h >>> 16); };
// the words of a text, each as [its number, its letters]
function wordsIn(s) { const l = []; let h = 17, from = 0; for (let i = 0; i <= s.length; i++) if (i === s.length || GAP[s[i]]) { if (i > from) l.push([h, s.slice(from, i)]); h = 17; from = i + 1; } else h = mix(h, s[i]); return l; }

// ---- what one looks at to guess the next letter: NC views of what stands before it
const NC = 9;
class Before {
  constructor() { this.at = new Int32Array(NC); }
  start(kind, below, name, topic, caps) { this.a = this.b = this.c = this.d = this.e = -1; this.word = 17; this.last = 3; this.shape = 5; this.n = 0; this.inWord = 0; this.nth = 0; this.kind = kind; this.below = below; this.name = name; this.topic = topic; this.caps = caps; this.was = 0; }
  letter() {
    const o = this.at; let x = mix(101, this.a); o[0] = mix(x, 1); x = mix(x, this.b); o[1] = mix(x, 2); x = mix(x, this.c); o[2] = mix(x, 3); x = mix(mix(x, this.d), this.e); o[3] = mix(x, 5);
    o[4] = mix(106, this.word); o[5] = mix(mix(109, this.word), this.topic); o[6] = mix(mix(mix(108, this.word), this.below), this.word === 17 ? this.last : 0); o[7] = mix(mix(110, this.word), this.name); o[8] = mix(mix(111, this.shape), this.kind);
  }
  // large or small: s is the letter, was: how the last one was (0: none yet)
  size(s) {
    const o = this.at, p = this.inWord < 2 ? this.inWord : 2, w = mix(this.word, s), f = this.n ? 1 : 0, x = this.a < 0 ? 0 : DIGIT[this.a] ? 1 : GAP[this.a] ? 2 : 3;
    o[0] = mix(mix(mix(202, f), p), this.was); o[1] = mix(mix(mix(207, x), p), this.was); o[2] = mix(mix(mix(204, s), this.was), p); o[3] = mix(mix(mix(208, s), this.a), this.was); o[4] = mix(201, w); o[5] = mix(mix(209, w), this.topic);
    o[6] = mix(mix(mix(mix(206, this.caps), f), p), this.was); o[7] = mix(mix(mix(203, s), this.a), this.b); o[8] = mix(mix(mix(mix(205, this.kind), this.nth < 2 ? this.nth : 2), p), this.was);
  }
  go(s, up) {
    if (TWO[s]) this.was = up ? 2 : 1; this.e = this.d; this.d = this.c; this.c = this.b; this.b = this.a; this.a = s; this.n++;
    if (GAP[s]) { if (this.word !== 17) { this.last = this.word; this.nth++; } this.word = 17; this.inWord = 0; this.shape = mix(this.shape, s + 10); } else { this.word = mix(this.word, s); this.inWord++; this.shape = mix(this.shape, DIGIT[s] ? 1 : 2); }
  }
}
// how a label is written: its first letter and whether all are large
const capsOf = x => { let first = 0, up = 0, n = 0; x.s.forEach((s, i) => { if (TWO[s]) { if (!n) first = 1 + x.up[i]; n++; up += x.up[i]; } }); return n ? first + (n > 1 && up === n ? 2 : 0) : 0; };
const outer = (x, last) => { const w = wordsIn(x.s); return w.length ? w[last ? w.length - 1 : 0][0] : 7; };

// ---- what is known before the first link: linkwords.js, read once, when the first link needs it. Counts are in fifths
let known = null;
const KIND = { label: 0, name: 1, who: 2 }, BOX = 18;
function knowledge() {
  if (known) return known;
  const Data = inNode ? require('./linkwords.js') : root.LinkWords, rows = []; let topic = -1;
  const W = Model().EPOCHS[0].words; for (const k in W) { topic++; W[k].split(',').forEach((w, i) => rows.push({ topic, name: letters(''), labels: [letters(w)], by: i < 30 ? 15 : i < 80 ? 10 : 5 })); }
  const lone = rows.length; for (const l of Data.labels.split('\n')) { if (!l) continue; if (l[0] === '#') { topic++; continue; } const i = l.indexOf(':'); rows.push({ topic, name: letters(l.slice(0, i)), labels: l.slice(i + 1).split(';').map(letters), by: 5 }); }
  const use = Data.skip ? rows.filter((r, i) => i < lone || !Data.skip(i - lone)) : rows;         // (skip: only for learning the weights)
  // the letters by how often they come: a few steps for each
  const often = new Float64Array(COUNT).fill(1); for (const r of use) for (const t of [r.name, ...r.labels]) { for (const s of t.s) often[s] += 5; often[0] += 5; }
  let q = Array.from(often, (n, s) => ({ n, s, id: s })), id = COUNT; while (q.length > 1) { q.sort((a, b) => b.n - a.n || b.id - a.id); const a = q.pop(), b = q.pop(); q.push({ n: a.n + b.n, a, b, id: id++ }); }
  const code = new Int32Array(COUNT + 2), leaf = new Map(); (function down(x, c, n) { if (x.s !== undefined) { code[x.s] = c << (31 - n); leaf.set((1 << n) + c, x.s); return; } down(x.a, c * 2, n + 1); down(x.b, c * 2 + 1, n + 1); })(q[0], 0, 0);
  code[COUNT + 1] = 1 << 30;               // (large; small is 0)
  // how often every letter came in every view of it: first in a table of ROOM places, a letter goes to the first free one; then sorted by view into boxes
  const ROOM = 1 << 21, V = new Int32Array(ROOM), L = new Uint8Array(ROOM), N = new Uint32Array(ROOM), B = new Before(), at = B.at; let size = 0;
  const add = (l, by) => { for (let k = 0; k < NC; k++) { const x = at[k]; let i = Math.imul(x ^ Math.imul(l, 0x9e3779b1), 0x85ebca6b) >>> 11; while (N[i] && (V[i] !== x || L[i] !== l)) i = (i + 1) & (ROOM - 1); if (!N[i]) { V[i] = x; L[i] = l; size++; } N[i] += by; } };
  const learn = (t, by) => { for (let i = 0; i <= t.s.length; i++) { const s = i < t.s.length ? t.s[i] : 0; B.letter(); add(s, by); if (TWO[s]) { B.size(s); add(COUNT + t.up[i], by); } B.go(s, t.up[i]); } };
  const both = [', ', ' + ', ', ', '/', ', ', ' & ', ' ('].map(letters), close = letters(')');
  for (const r of use) {
    const name = outer(r.name, false); let below = 1, caps = 0; if (r.name.s.length) { B.start(1, 1, 1, r.topic, 0); learn(r.name, r.by); }
    r.labels.forEach((t, i) => {
      B.start(0, below, name, r.topic, caps); learn(t, r.by); below = outer(t, true); caps = capsOf(t);
      const u = r.labels[i + 1]; if (r.by === 5 && u && t.s.length + u.s.length < 26) { const z = (i + t.s.length) % 7, y = [t, both[z], u, ...(z === 6 ? [close] : [])]; B.start(0, 1, name, r.topic, 0); learn({ s: y.flatMap(x => x.s), up: y.flatMap(x => x.up) }, 2); }       // two of them in one drawer
    });
  }
  const first = new Int32Array((1 << BOX) + 1), v = new Int32Array(size), l = new Uint8Array(size), n = new Uint32Array(size); for (let i = 0; i < ROOM; i++) if (N[i]) first[(V[i] >>> (32 - BOX)) + 1]++; for (let i = 0; i < 1 << BOX; i++) first[i + 1] += first[i];
  const next = first.slice(); for (let i = 0; i < ROOM; i++) if (N[i]) { const j = next[V[i] >>> (32 - BOX)]++; v[j] = V[i]; l[j] = L[i]; n[j] = N[i]; }
  // words: in which topics, and in which rows
  const words = new Map(), spell = [], topics = [], where = [], inRow = [];
  use.forEach(r => { const all = [r.name, ...r.labels].flatMap(t => wordsIn(t.s)), set = new Set(); for (const [h, s] of all) { let w = words.get(h); if (w === undefined) { words.set(h, w = spell.length); spell.push([...s, 0]); topics.push(new Map()); where.push([]); } topics[w].set(r.topic, (topics[w].get(r.topic) || 0) + 1); if (r.by === 5 && r.labels.length > 1 && s.length > 1) set.add(w); } if (set.size) { for (const w of set) where[w].push(inRow.length); inRow.push(Int32Array.from(set)); } });
  const W0 = Data.weights, w = Float64Array.from({ length: NI * 16 }, (_, i) => (W0.w ? W0.w[i] : i < 32 * NC ? 123 : 205) * 1024), take = (l, k) => Float64Array.from({ length: k * NI }, (_, i) => l ? l[i] * 1024 : 0);
  return (known = { code, leaf, first, v, l, n, words, spell, topics, where, inRow, many: topic + 1, w, a: take(W0.a, SETS_A), b: take(W0.b, SETS_B) });
}

// ---- the weights of the guesses: NI of them for every step. Three sets are added: by how much each guess has seen; by the longest view that is known; by how well the labels that are followed were right
const NF = 4, NI = 2 * NC + NF + 1 + 5 + 1, SETS_A = 24, SETS_B = 40;
const level = n => n <= 0 ? 0 : n < 8 ? 1 : n < 13 ? 2 : n < 23 ? 3 : n < 45 ? 4 : n < 100 ? 5 : n < 300 ? 6 : 7;      // (fifths)
const MOST_LETTERS = 16000;

// a text that this one may repeat: goes along with it, and after a difference on from the next word
class Follow {
  constructor(t) { this.t = t; this.i = 0; this.run = 0; this.miss = 0; }
  get next() { return this.t ? this.i < this.t.s.length ? this.t.s[this.i] : this.i === this.t.s.length ? 0 : -1 : -1; }
  go(s) {
    if (!this.t) return; const p = this.next; if (p === s) { this.run++; this.i++; return; } this.run = 0; this.miss = 1;
    if (GAP[s]) { let j = this.i > 0 ? this.i - 1 : 0; const l = this.t.s; while (j < l.length && !GAP[l[j]]) j++; this.i = j + 1; } else if (p > 0 && !GAP[p]) this.i++;
  }
}
// what comes after two labels: the numbers that changed go on in the same steps, else the last number goes up by one
const NUM = /\d{1,9}/g, padded = (v, x) => String(v).padStart(x[0] === '0' ? x.length : 0, '0');
function series(a, b) { const nb = b && b.match(NUM); if (!nb) return null; const na = a && a.replace(NUM, '#') === b.replace(NUM, '#') ? a.match(NUM) : null; let k = 0; return b.replace(NUM, x => { const i = k++, v = +x + (na ? +x - +na[i] : i === nb.length - 1 ? 1 : 0); return v < 0 ? x : padded(v, x); }); }
// after 1-10: 11-20
function range(b) { const m = b && /^(.*?)(\d{1,9})( ?- ?)(\d{1,9})(\D.*)?$/.exec(b); if (!m || +m[4] <= +m[2]) return null; const x = +m[2], y = +m[4]; return m[1] + padded(y + 1, m[2]) + m[3] + padded(2 * y - x + 1, m[4]) + (m[5] || ''); }

// ---- everything this link has said so far, and the steps
class Said {
  constructor(c) {
    const K = this.K = knowledge(), room = (n, T) => Array.from({ length: n }, () => new T(COUNT + 2)); this.c = c; this.views = new Map(); this.answers = new Map(); this.topics = new Float64Array(K.many); this.seen = []; this.B = new Before(); this.far = 0x430; this.total = 0;
    this.w = K.w.slice(); this.a = K.a.slice(); this.b = K.b.slice(); this.x = new Float64Array(NI); this.k = new Uint8Array(NI); this.ss = room(2 * NC, Uint8Array); this.sn = room(2 * NC, Float64Array); this.sl = new Int32Array(2 * NC); this.n0 = new Float64Array(2 * NC); this.n1 = new Float64Array(2 * NC); this.lists = [];
    this.votes = new Float64Array(K.spell.length); this.near = [];
    this.said = []; this.after = new Map(); this.items = new Map(); this.made = new Map(); this.kinds = KIND_NAMES.map(() => 0); this.drawers = []; this.shapes = []; this.tall = 0; this.worded = true; this.start = null;      // (bins)
  }
  // yes or no. key: what is asked; how often the answer was yes is remembered. p of 256: how likely it is at first, m: how sure that is
  flag(key, v, p = 128, m = 2) {
    let f = this.answers.get(key); if (!f) this.answers.set(key, f = [p * m, (256 - p) * m]); const q = div(65536 * f[0], f[0] + f[1]), r = this.c.bit(v, q < 160 ? 160 : q > 65376 ? 65376 : q), o = r ? 1 : 0;
    f[1 - o] += 256; if (f[o] > 512) f[o] = 512 + div((f[o] - 512) * 4, 5); return !!r;
  }
  // one of a list. The weights are for the start; what was taken gets more
  among(key, weights, i, m = 4) {
    let f = this.answers.get(key); if (!f) { let n = 0; for (const x of weights) n += x; this.answers.set(key, f = weights.map(x => div(x * m * 4096, n) + 1)); }
    const r = this.c.pick(f, i); f[r] += 4096; return r;
  }
  // one letter s (size: false), or whether it is large (size: true, s: COUNT or COUNT + 1). F: texts that are followed, next: their letter here or -1
  choose(s, size, F, next) {
    const K = this.K, { code } = K, at = this.B.at, writes = this.c.writes, { ss, sn, sl, n0, n1, x, k: lev, w, a, b, lists } = this; let high = 0, run = 0, near = size ? [] : this.near;
    for (let k = 0; k < NC; k++) {
      const v = at[k], box = v >>> (32 - BOX); let m = 0; for (let e = K.first[box]; e < K.first[box + 1]; e++) if (K.v[e] === v) { ss[k][m] = K.l[e]; sn[k][m++] = K.n[e]; } sl[k] = m; if (m && k < 4) high = k + 1;
      let l = this.views.get(v); if (!l) this.views.set(v, l = []); lists[k] = l; const y = ss[NC + k], z = sn[NC + k]; m = 0; for (let e = 0; e < l.length; e += 2) { y[m] = l[e]; z[m++] = l[e + 1]; } sl[NC + k] = m;
    }
    for (let f = 0; f < NF; f++) if (next[f] >= 0 && F[f].run > run) run = F[f].run; if (run > 3) run = 3;
    const A = (size ? 20 : high * 2 + (sl[4] ? 1 : 0) + (this.B.kind ? 10 : 0)) * NI, C = (size ? 32 + run : run * 4 + (this.B.n > 3 ? 3 : this.B.n) + (this.B.kind ? 16 : 0)) * NI, N = 2 * NC + NF;
    for (let depth = 0, got = 1; ;) {
      const by = 30 - depth, bitOf = t => (code[t] >> by) & 1;
      for (let k = 0; k < 2 * NC; k++) { let p = 0, q = 0; const y = ss[k], z = sn[k], m = sl[k]; for (let e = 0; e < m; e++) if ((code[y[e]] >> by) & 1) q += z[e]; else p += z[e]; n0[k] = p; n1[k] = q; }
      for (let k = 0; k < NC; k++) { const p = n0[k], q = n1[k], u = n0[NC + k], v = n1[NC + k]; x[k] = p + q ? ln(q + 1) - ln(p + 1) : 0; lev[k] = level(p + q); x[NC + k] = u + v ? ln(10 * v + 1) - ln(10 * u + 1) : 0; lev[NC + k] = level(5 * (u + v)); }
      for (let f = 0; f < NF; f++) { const i = 2 * NC + f, t = next[f]; if (t < 0) x[i] = lev[i] = 0; else { x[i] = bitOf(t) ? 2 * ONE : -2 * ONE; lev[i] = 1 + (F[f].run > 5 ? 5 : F[f].run) * 2 + F[f].miss; } }
      x[N] = lev[N] = 0; if (near.length) { let p = 0, q = 0; for (const e of near) if (bitOf(e.t[e.i])) q += e.n; else p += e.n; const n = p + q; x[N] = ln(q + 52429) - ln(p + 52429); lev[N] = n < 52429 ? 1 : n < 157286 ? 2 : n < 419430 ? 3 : n < WHOLE ? 4 : n < 2 * WHOLE ? 5 : 6; }
      for (let j = 0; j < 5; j++) { let p = WHOLE / 2; const y = CH[j], l = CL[j] * 5; for (let i = 0; i < y.length; i++) { const k = y[i], u = n0[k] + l * n0[NC + k], v = n1[k] + l * n1[NC + k]; p = div(v * WHOLE + 20 * p, u + v + 20); } x[N + 1 + j] = ln(p + 105) - ln(WHOLE + 105 - p); }
      x[NI - 1] = 1229; let dot = 0; for (let i = 0; i < NI; i++) if (x[i]) dot += x[i] * (w[i * 16 + lev[i]] + a[A + i] + b[C + i]);
      const p = chance(div(dot, WHOLE)), q = div(p, 64), bit = this.c.bit(writes ? bitOf(s) : 0, q < 14 ? 14 : q > 65522 ? 65522 : q) ? 1 : 0, d = bit * CERTAIN - p;
      for (let i = 0; i < NI; i++) if (x[i]) { const y = d * x[i], h = div(y + CERTAIN, 2 * CERTAIN); w[i * 16 + lev[i]] += div(y + CERTAIN / 2, CERTAIN); a[A + i] += h; b[C + i] += h; }
      const fits = t => bitOf(t) === bit; got = got * 2 + bit; const done = size ? COUNT + bit : K.leaf.get(got);
      if (near.length) near = near.filter(e => fits(e.t[e.i]));
      if (done !== undefined) { for (const l of lists) { let i = 0; while (i < l.length && l[i] !== done) i += 2; if (i < l.length) l[i + 1]++; else l.push(done, 1); } if (!size) this.near = near; return done; }
      for (let k = 0; k < 2 * NC; k++) { let m = 0; const y = ss[k], z = sn[k]; for (let i = 0, l = sl[k]; i < l; i++) if (((code[y[i]] >> by) & 1) === bit) { y[m] = y[i]; z[m++] = z[i]; } sl[k] = m; }
      for (let f = 0; f < NF; f++) if (next[f] >= 0 && !fits(next[f])) next[f] = -1; depth++;
    }
  }
  // the words of typical cabinets that share words with what was said last
  neighbors() {
    const K = this.K, { votes } = this, got = []; let f = 3 * WHOLE;
    for (let i = this.seen.length - 1; i >= 0; i--) { const q = this.seen[i], l = K.where[q]; if (l.length <= 60) { const v = div(f * ROOT[l.length], 65536); for (const r of l) { const row = K.inRow[r], y = div(v, row.length) + 1; for (const t of row) if (t !== q) { if (!votes[t]) got.push(t); votes[t] += y; } } } f = div(f * 17, 20); }
    return got.map(t => { const e = { t: K.spell[t], i: 0, n: votes[t] }; votes[t] = 0; return e; });
  }
  // a text. kind: label, name, who. o: below, the label or name before it; name, the cabinet's; follow, texts that it may repeat
  text(v, kind, o = {}) {
    const c = this.c, K = this.K, B = this.B, x = c.writes ? letters(v) : null, F = Array.from({ length: NF }, (_, i) => new Follow(o.follow && o.follow[i] ? letters(o.follow[i]) : null)); let topic = 9999, most = 0, out = '';
    for (let i = 0; i < K.many; i++) if (this.topics[i] > most) { most = this.topics[i]; topic = i; }
    const below = o.below === undefined ? null : letters(o.below); B.start(KIND[kind], below ? outer(below, true) : 1, o.name === undefined ? 1 : outer(letters(o.name), false), topic, below ? capsOf(below) : 0);
    const all = this.neighbors(), s = [], up = []; this.near = all;
    for (let i = 0; ; i++) {
      if (++this.total > MOST_LETTERS || i > 2000) { if (c.writes) noRoom(); bad(); }
      const next = F.map(f => f.next), was = next.slice(); B.letter(); const l = this.choose(x && i < x.s.length ? x.s[i] : 0, false, F, next); if (!l) break; let large = 0;
      if (l === 1) out += String.fromCodePoint(this.other(x ? x.cs[i].codePointAt(0) : 0));
      else { if (TWO[l]) { B.size(l); large = this.choose(x ? COUNT + x.up[i] : 0, true, F, F.map((f, j) => was[j] === l ? COUNT + f.t.up[f.i] : -1)) - COUNT; } out += large ? BIG[l] : ABC1[l]; }
      for (const f of F) f.go(l); B.go(l, large); s.push(l); up.push(large); if (GAP[l]) { for (const e of all) e.i = 0; this.near = all; } else for (const e of this.near) e.i++;
    }
    this.heard(s); return out;
  }
  // words that were said, here or on what comes next: their neighbors are likely now
  heard(s) {
    const K = this.K; for (const [h] of wordsIn(s)) { const w = K.words.get(h); if (w === undefined) continue; for (const [t, n] of K.topics[w]) this.topics[t] += div(65536 * n, (n + 2) * K.topics[w].size); if (K.where[w].length) { this.seen.push(w); if (this.seen.length > 10) this.seen.shift(); } }
  }
  hear(t) { this.heard(letters(t).s); }
  // what a ready set is called
  callOf(kind, start) { const i = ready(kind).indexOf(start); return NAMES[kind] && NAMES[kind][i] || ''; }
  // a sign that is not in ABC: often close to the last one
  other(p) { const c = this.c, near = this.flag('near', Math.abs(p - this.far) < 64, 205), v = near ? this.far - 64 + c.flat(128, p - this.far + 64) : c.flag(p < 65536, 250) ? c.flat(65536, p) : c.flat(0x110000, p); if (v < 0 || v > 0x10ffff) bad(); return (this.far = v); }
}
const ABC1 = ['', '', ...ABC], CH = [[0, 1, 2, 3], [0, 1, 4, 5], [0, 1, 4, 7], [0, 1, 2, 3], [0, 1, 4]], CL = [0, 0, 0, 3, 3];

// ---- the tree. node() is one part of it: like one of those that may be meant here (likely: [[value, weight, its text]]), or new; then make() goes on with its own parts, each a node again
const same = (a, b) => J(a) === J(b), copy = x => x !== null && typeof x === 'object' ? JSON.parse(J(x)) : x;
function node(T, kind, v, likely, make, p = 154) {
  const by = new Map(); let all = 0; for (const [x, n, t = J(x)] of likely) if (n > 0 && x !== undefined) { const e = by.get(t); if (e) e.n += n; else by.set(t, { x, n, t }); all += n; }
  if (by.size) {
    const l = [...by.values()].sort((a, b) => b.n - a.n).slice(0, 16), t = T.c.writes ? J(v) : '', i = T.c.writes ? l.findIndex(e => e.t === t) : 0, high = l[0].n * 10 > all * 9;
    if (T.flag(kind + (high ? 2 : l[0].n * 2 > all ? 1 : 0), i >= 0, high ? p : div(p * 4, 5))) return copy(l[T.c.pick(l.map(e => div(4096 * e.n, all) + 1), i)].x);
  }
  return make();
}
const HEAD = ['use', 'load', 'bed', 'join', 'defaults', 'who'], COLUMNS = ['drawer_slides_each', 'drawer_bottoms', 'handle_style_each'], LIKE = ['num_drawers', 'bin_units', 'drawer_bin_units', 'drawer_slides', 'drawer_bottom', ...COLUMNS, 'divider_layouts'], some = (o, l) => l.map(k => own(o, k) ? o[k] : null);
const flat = x => { const l = {}; for (const k of ['body', 'text', 'use']) for (const g in x[k]) l[`${k}.${g}`] = x[k][g]; for (const g in x.piece) for (const k in x.piece[g]) l[`piece.${g}.${k}`] = x.piece[g][k]; return l; }, sorted = o => Object.keys(o).sort().map(k => [k, o[k]]);
// (an earlier cabinet may have anything where a list belongs)
const at = (l, i) => Array.isArray(l) ? l[i] : undefined, list = l => Array.isArray(l) ? l : [];
// the parts of a cabinet that others can be like, as they are compared
const PARTS = { head: d => some(d, HEAD), size: d => some(d.params, ['grid_width', 'grid_depth']), drawers: d => some(d.params, LIKE), colors: d => sorted(flat(d.paint)), settings: (d, tidy) => others(d.params, tidy).map(k => [k, d.params[k]]), bins: d => some(d.params, BINS) };

// the settings that settings() has to say: all but those of the drawers and of the bins
const BINS = ['only_bins', 'own_drawer_width', 'own_drawer_depth', 'bin_label_style', 'own_drawer_things', 'drawer_things'], sound = (p, k) => own(p, k) && S.fits(S.SETTINGS.find(x => x[0] === k)[1], p[k]);
const others = (p, tidy) => Object.keys(p).filter(k => !(tidy && Model().parts.DRAWERS.includes(k)) && !(BINS.includes(k) && sound(p, k))).sort();
// are the drawers' settings as the page writes them? Those with bins as part of the bottom too
const inBottom = p => p.drawer_bottom === 'things' || list(p.drawer_bottoms).includes('things'), neat = (p, D) => Model().parts.neat(!inBottom(p) ? p : { ...p, ...(p.drawer_bottom === 'things' ? { drawer_bottom: 'flat' } : {}), ...(own(p, 'drawer_bottoms') ? { drawer_bottoms: list(p.drawer_bottoms).map(x => x === 'things' ? 'flat' : x) } : {}) }, D);

// those that were right count more from now on
function vote(l, right, by) { let all = 0; for (const b of l) all += b.n = right(b) ? b.n * by : b.n + 1; for (const b of l) b.n = div(b.n * WHOLE, all) + div(WHOLE, 32 * l.length); }
// a cabinet; d: it (writing) or undefined. T.past: the ones before it, each with n: how right it has been so far about this one
function cabinet(T, M, d) {
  const c = T.c, P = Model().parts, past = T.past, o = { v: 1, auto: {}, params: {}, paint: { body: {}, text: {}, use: {}, piece: {} } }, p = d ? d.params : {}, mine = {}; let missed = 0;
  past.forEach((b, i) => { b.n = div(WHOLE, past.length - i + 1); });
  // one of PARTS: from an earlier cabinet, or made new. Then the ones that were right count more
  const part = (kind, tidy, make) => {
    const of = PARTS[kind], v = d && of(d, tidy), l = past.filter(b => b.parts[kind]).map(b => [b.parts[kind][0], b.n, b.parts[kind][1]]); let was = true;
    const r = node(T, kind + (missed > 1 ? 2 : missed), v, l, () => { was = false; return null; }, 179), got = was ? r : make(), t = J(was ? r : got); mine[kind] = [was ? r : got, t]; if (!was && l.length) missed++;
    vote(past, b => b.parts[kind] && b.parts[kind][1] === t, 8); return was ? r : null;
  };
  const of = f => past.map(b => [f(b.d), b.n]).filter(x => x[0] !== undefined && x[0] !== null), put = (keys, l) => keys.forEach((k, i) => { if (l[i] !== null) o.params[k] = l[i]; });
  // ---- name
  const before = past.length ? past[past.length - 1].d.name : undefined, ago = past.length > 1 ? past[past.length - 2].d.name : undefined;
  o.name = T.text(d && d.name, 'name', { below: before, follow: [before, null, before && series(ago, before), range(before)] });
  // ---- use, weight, printer
  const head = part('head', 0, () => {
    const q = (k, f) => { o[k] = node(T, k, d && d[k], of(x => x[k]), f); };
    q('use', () => c.one(M.uses, d && d.use, S.USES)); q('load', () => c.one(M.loads, d && d.load, S.LOADS)); o.bed = node(T, 'bed', d && (d.bed || ''), of(x => x.bed || ''), () => P.printer(c, M, d && (d.bed || ''))) || null; q('join', () => c.flag(d && d.join, 20));
    q('defaults', () => { const i = c.pick([246, 5, 3, 1, 1], !d ? 0 : d.defaults >= M.defaults ? 0 : Math.min(4, M.defaults - d.defaults)); return i === 0 ? M.defaults + c.num(d && d.defaults - M.defaults) : i < 4 ? M.defaults - i : c.num(d && d.defaults); }); q('who', () => T.text(d && d.who, 'who', { follow: [past.length ? past[past.length - 1].d.who : null] })); return PARTS.head(o);
  }); if (head) HEAD.forEach((k, i) => { o[k] = head[i]; });
  const D = (S.DEFAULTS[o.defaults] || late()).settings, get = k => own(o.params, k) ? o.params[k] : D[k], set = (k, v) => { if (!same(v, D[k])) o.params[k] = v; }, val = k => own(p, k) ? p[k] : D[k], theirs = k => x => own(x.params, k) ? x.params[k] : (S.DEFAULTS[x.defaults] || { settings: {} }).settings[k];
  // ---- bins? Without a cabinet? Then most often everything else is as it is at first
  const on = T.flag('bins', d && (BINS.some(k => sound(p, k)) || inBottom(p)), 56), only = on ? T.among('only', [180, 70, 1], !sound(p, 'only_bins') ? 0 : p.only_bins ? 1 : 2) : 0; if (only) o.params.only_bins = only === 1;
  const usual = o.bed === 'a1mini' ? { grid_width: 3, grid_depth: 3 } : {}, bare = only === 1 && T.flag('bare', d && same(sorted(usual), others(p, false).map(k => [k, p[k]])), 236); if (bare) Object.assign(o.params, usual);
  // ---- size and drawers
  const tidy = bare || T.flag('tidy', d && neat(p, D), 253, 4); let H = [6];
  if (bare) H = [6, 6, 6];
  else if (tidy) {
    const bed = P.WIDTHS[o.bed === 'a1mini' ? 'small' : P.LARGE.includes(o.bed) ? 'large' : 'middle'];
    const size = part('size', 0, () => { const w = c.pick(bed, val('grid_width') - 1) + 1; set('grid_width', w); set('grid_depth', c.pick(bed.map((x, i) => x + (i + 1 === w ? 50 : i === w || i + 2 === w ? 20 : 2)), val('grid_depth') - 1) + 1); return PARTS.size(o); }); if (size) put(['grid_width', 'grid_depth'], size);
    const all = part('drawers', 0, () => { drawers(T, o, p, d, { get, set, val, of, theirs, past, on }); return PARTS.drawers(o); }); if (all) put(LIKE, all);
    H = Array.from({ length: get('num_drawers') }, (_, i) => (get('drawer_bin_units') || [])[i] || get('bin_units'));
  }
  // ---- colors
  const paint = part('colors', 0, () => { colors(T, M, o, d ? flat(d.paint) : {}, H.length, of); return PARTS.colors(o); }); if (paint) paintIn(o, paint);
  // ---- the other settings, and what the page had chosen by itself
  const more = bare ? [] : part('settings', tidy, () => { settings(T, M, o, p, d, { get, D, H, tidy, past }); return PARTS.settings(o, tidy); }); if (more) for (const [k, v] of more) o.params[k] = v;
  const g = P.guess(o, get, H), a = d ? d.auto || {} : {}, A = S.AUTO.slice(0, S.DEFAULTS[o.defaults].auto);
  if (T.flag('auto', d && A.every(k => !own(g, k) || same(a[k], g[k])), 248, 3)) { for (const k of A) if (own(g, k)) o.auto[k] = g[k]; }
  else for (const k of A) { const how = S.SETTINGS.find(x => x[0] === k)[1], i = T.among('auto' + k, [200, 40, 2], a[k] === undefined ? 2 : a[k] === g[k] ? 0 : 1); if (c.writes && i === 1 && !S.fits(how, a[k])) noRoom(); if (i < 2) o.auto[k] = i ? P.value(c, M, how, a[k], g[k], T.old) : g[k]; }
  // ---- labels
  if (tidy && !bare) labels(T, o, p, d, { get, D, past });
  // ---- bins
  if (on) { const l = part('bins', 0, () => { bins(T, o, p, d, { get, H, tidy }); return PARTS.bins(o); }); if (l) put(BINS, l); }
  past.push({ d: o, parts: mine, n: 0 }); return o;
}
// what is on the drawers. The label below, the one in the same drawer of the cabinet that has been most alike, and what a series would say are followed
function labels(T, o, p, d, { get, past }) {
  const c = T.c, N = get('num_drawers'), said = own(p, 'label_texts'), m = T.among('labels', [past.length ? 4 : N === 3 ? 60 : 20, 220, 3], !said ? 0 : p.label_texts.length === N ? 1 : 2, 3); if (!m) return;
  const n = m === 1 ? N : Model().parts.count(c, p.label_texts), mine = said ? p.label_texts : [], l = o.params.label_texts = [], other = past.filter(b => Array.isArray(b.d.params.label_texts)).map(b => ({ l: b.d.params.label_texts.map(x => typeof x === 'string' ? x : ''), n: b.n }));
  for (let i = 0; i < n; i++) {
    let best = null, all = []; for (const b of other) if (i < b.l.length) { all.push([b.l[i], b.n]); if (!best || b.n >= best.n) best = b; }
    const last = l[i - 1], was = i && best && best.l[i - 1] === last ? 1 : i ? 0 : 2;
    const t = node(T, 'label' + was, d && mine[i], all, () => null, was === 1 ? 128 : 51);
    l.push(t === null ? T.text(mine[i], 'label', { below: last, name: o.name, follow: [last, best && best.l[i], series(l[i - 2], last), range(last)] }) : t);
    vote(other, b => b.l[i] === l[i], 4);
  }
}
function drawers(T, o, p, d, { get, set, val, of, theirs, past, on }) {
  const c = T.c, P = Model().parts, BOTTOMS = on ? [...P.BOTTOMS, 'things'] : P.BOTTOMS, EACH = on ? P.EACH.map(([k, names, odds]) => k === 'drawer_bottoms' ? [k, [...names, 'things'], odds.map((l, t) => [...l, t ? 1 : 60])] : [k, names, odds]) : P.EACH, leaf = (k, v, f, w) => node(T, k, v, of(theirs(k)), f, w);
  const N = leaf('num_drawers', d && val('num_drawers'), () => { const n = c.pick([...P.COUNTS, 1], Math.min(12, val('num_drawers') - 1)); return n < 12 ? n + 1 : 13 + c.flat(16, val('num_drawers') - 13); }); set('num_drawers', N);
  const mixed = T.flag('mixed' + (N > 1), own(p, 'drawer_bin_units'), N > 1 ? 120 : 8);
  set('bin_units', leaf('bin_units', d && val('bin_units'), () => c.flag(val('bin_units') === 6, mixed ? 240 : 110) ? 6 : c.pick(P.HEIGHTS, val('bin_units') - 4) + 4));
  set('drawer_slides', T.flag('simple', val('drawer_slides') === 'simple', 23) ? 'simple' : 'sliders');
  set('drawer_bottom', leaf('drawer_bottom', d && val('drawer_bottom'), () => c.flag(val('drawer_bottom') === 'gridfinity', 236) ? 'gridfinity' : BOTTOMS[c.pick([1, 10, 6, 2, 3, 4, 14, ...(on ? [20] : [])], BOTTOMS.indexOf(val('drawer_bottom')))]));
  // drawer by drawer, from below: like the one below it, like one of another cabinet, or a new one, height first
  const heights = p.drawer_bin_units || [], rows = [], row = (q, i) => [own(q, 'drawer_bin_units') ? at(q.drawer_bin_units, i) : null, ...COLUMNS.map(k => at(q[k], i) || '')];
  const last = {};
  for (let i = 0; i < N; i++) {
    const v = d && row(p, i), likely = []; if (i) likely.push([rows[i - 1], 629146]);
    for (const b of past) { const q = b.d.params, n = theirs('num_drawers')(b.d); if (i < n && own(q, 'drawer_bin_units') === mixed) likely.push([row(q, i), b.n]); }
    const r = node(T, 'row' + (i ? 1 : 0), v, likely, () => {
      const h = mixed ? height(T, heights[i], i ? rows[i - 1][0] : undefined, likely.map(x => [x[0][0], x[1]])) : null, t = P.kindOf(h);
      return [h, ...EACH.map(([k, names, odds], j) => { const w = odds[t].slice(); if (last[k + t] !== undefined) w[last[k + t]] *= 8; const x = c.pick(w, d ? names.indexOf(v[j + 1]) : 0); return names[x]; })];
    });
    EACH.forEach(([k, names], j) => { last[k + P.kindOf(r[0])] = names.indexOf(r[j + 1]); }); rows.push(r);
  }
  if (mixed) o.params.drawer_bin_units = rows.map(r => r[0]); COLUMNS.forEach((k, j) => { const l = rows.map(r => r[j + 1]); while (l.length && !l[l.length - 1]) l.pop(); if (l.length) o.params[k] = l; });
  const split = i => ((o.params.drawer_bottoms || [])[i] || get('drawer_bottom')) === 'dividers', given = p.divider_layouts || [], any = rows.some((_, i) => split(i));
  if (T.flag('layouts' + any, given.length > 0, any ? 230 : 3, 4)) { const l = []; let was; for (let i = 0; i < N; i++) l.push(T.flag('layout' + split(i), (given[i] || []).length > 0, split(i) ? 241 : 5) ? (was = node(T, 'layout', d && given[i], [...(was ? [[was, WHOLE]] : []), ...of(x => list(x.params.divider_layouts).find(y => list(y).length))], () => P.layout(c, given[i], get('grid_width'), get('grid_depth')))) : []); while (l.length && !l[l.length - 1].length) l.pop(); if (l.length) o.params.divider_layouts = l; }
}
function height(T, v, last, likely) {
  const P = Model().parts, odds = P.HEIGHTS.map((x, i) => x * (typeof last !== 'number' ? 2 : i + 4 === last ? 6 : i + 4 < last ? 3 : 1)), w = [...odds, ...(last === P.ONE ? [2500, 20] : last === P.SLIM ? [30, 400] : [24, 12])], at = h => typeof h === 'number' ? h - 4 : h === P.ONE ? 17 : 18;
  let all = 0, n = 0; for (const x of w) all += x; for (const x of likely) if (x[0] !== null && x[0] !== last) n += x[1]; if (n) for (const [h, m] of likely) if (h !== null && h !== last) w[at(h)] += div(all * m * 7, n * 10);
  const u = T.c.pick(w, T.c.writes ? at(v) : 0); return u < 17 ? u + 4 : u === 17 ? P.ONE : P.SLIM;
}
// the entries of a list by name (settings, colors): those that others have are asked one by one, then come the ones that are new here
function entries(T, kind, table, limit, have, past, odds, end, f) {
  const n = new Map(); let all = 0; for (const [l, m] of past) { all += m; for (const k of l) { const i = table.indexOf(k); if (i >= 0) n.set(i, (n.get(i) || 0) + m); } }
  const done = new Set(), mine = new Set(have);
  for (const i of [...n.keys()].sort((a, b) => a - b)) { const m = n.get(i), q = m * 10 > all * 9 ? 3 : m * 2 > all ? 2 : m * 20 > all * 3 ? 1 : 0; if (T.flag(kind + q, mine.has(i), [31, 102, 179, 230][q])) f(i); done.add(i); }
  const rest = have.filter(i => !done.has(i)); if (all && !T.flag(kind + 'new', rest.length > 0, 102)) return;
  Model().parts.entries(T.c, limit, rest, i => done.has(i) ? 0 : odds(i), end, f);
}
function settings(T, M, o, p, d, { get, D, H, tidy, past }) {
  const c = T.c, P = Model().parts, names = S.SETTINGS.map(x => x[0]), place = k => S.SETTINGS.findIndex(x => x[0] === k && S.fits(x[1], p[k]));
  const all = c.writes ? others(p, tidy) : [], have = all.map(place).filter(i => i >= 0).sort((a, b) => a - b), named = all.filter(k => place(k) < 0);
  const has = w => get(w) === 'simple' || [].concat(o.params.drawer_slides_each || []).includes('simple'), on = { t: H.includes(P.ONE), s: has('drawer_slides'), d: get('drawer_bottom') === 'dividers' || [].concat(o.params.drawer_bottoms || []).includes('dividers') };
  let g = P.guess(o, get, H); on.l = g.drawer_lock !== 'none'; on.c = g.carry_handle;
  const odds = i => { if (BINS.includes(names[i])) return 0; const need = P.NEEDS.find(x => x[0].test(names[i])); return need && !on[need[1]] ? 1 : M.settingOdds[i] * (need ? 4 : 1); };
  entries(T, 'set', names, M.settings, have, past.map(b => [others(b.d.params, tidy), b.n]), odds, 2600, i => {
    const [k, how] = S.SETTINGS[i] || late(), base = own(g, k) ? g[k] : D[k]; o.params[k] = node(T, 'value', p[k], past.filter(b => own(b.d.params, k) && S.fits(how, b.d.params[k])).map(b => [b.d.params[k], b.n]), () => P.value(c, M, how, p[k], base, T.old), 205);
    if (S.AUTO.includes(k)) { g = P.guess(o, get, H); on.l = get('drawer_lock') === 'blade' || (!own(o.params, 'drawer_lock') && g.drawer_lock !== 'none'); on.c = own(o.params, 'carry_handle') ? o.params.carry_handle : g.carry_handle; }
  });
  if (!T.flag('unnamed', !named.length, 253, 4)) for (let n = c.num(named.length - 1) + 1, i = 0; n > 0; n--, i++) { const k = T.text(named[i], 'label'), v = T.text(c.writes ? J(p[named[i]]) : '', 'label'); if (!/^[a-z][a-z0-9_]{0,60}$/i.test(k) || i > 300) bad(); try { o.params[k] = JSON.parse(v); } catch (_) { bad(); } }
}
function paintIn(o, l) { for (const [k, v] of l) { const [w, g, what] = k.split('.'); if (![g, what || 'x'].every(x => /^[a-z][a-z0-9_]{0,60}$/i.test(x || ''))) bad(); if (w === 'piece') (own(o.paint.piece, g) ? o.paint.piece[g] : (o.paint.piece[g] = {}))[what] = v; else if (own(o.paint, w)) o.paint[w][g] = v; else bad(); } }
function colors(T, M, o, F, n, of) {
  const c = T.c, differ = t => [...new Set([...Object.keys(t), ...Object.keys(F)])].filter(k => t[k] !== F[k]), sets = M.colors; let t = 0; if (c.writes) sets.forEach((x, i) => { if (differ(x).length < differ(sets[t]).length) t = i; });
  t = T.among('theme', M.themes.map(x => x[0]), t, 6); const base = sets[t], out = { ...base }, have = c.writes ? differ(base) : [], named = have.filter(k => !S.PLACES.includes(k)), past = of(x => flat(x.paint)); let last = -1;
  const color = (k, v) => node(T, 'color', v, past.filter(([x]) => own(x, k)).map(([x, m]) => [x[k], m]), () => {
    const feet = /\.feet/.test(k), odds = (feet ? M.soft : M.solid).slice(), i = S.FILAMENTS[0].indexOf(v); if (!feet) for (const u of T.used) odds[u] += 700;
    const j = c.pick([...odds, 2], i >= 0 && i < odds.length ? i : odds.length); if (j < odds.length) { if (!T.used.includes(j)) T.used.push(j); return S.FILAMENTS[0][j]; }
    const b = S.FILAMENTS.findIndex(x => x.includes(v)); if (c.flag(b >= 0, 240)) return c.row(S.FILAMENTS[c.num(b)] || late(), v); return T.text(v, 'label');
  }, 128);
  const one = k => { if (own(base, k) && c.flag(F[k] === undefined, 50)) delete out[k]; else out[k] = color(k, F[k]); }, face = i => { const m = /^piece\.drawer_face_(\d+)\.(body|text)/.exec(S.PLACES[i]); return m ? [+m[1], m[2] === 'body'] : null; };
  entries(T, 'paint', S.PLACES, M.places, have.map(k => S.PLACES.indexOf(k)).filter(i => i >= 0).sort((a, b) => a - b), t ? [] : past.map(([x, m]) => [Object.keys(x), m]), i => { const f = face(i); if (!f) return M.placeOdds[i]; if (f[0] >= n) return 1; const l = last >= 0 && face(last); return (f[1] ? 14 : 5) * (l && l[0] === f[0] - 1 && l[1] === f[1] ? 40 : 1); }, t ? 2500 : 500, i => { one(S.PLACES[i] || late()); last = i; });
  if (!T.flag('unpainted', !named.length, 253, 4)) for (let m = c.num(named.length - 1) + 1, i = 0; m > 0; m--, i++) { if (i > 300) bad(); one(T.text(named[i], 'label')); }
  paintIn(o, Object.entries(out));
}

// ---- bins (things.js): [kind, x, y, squares wide, deep, quarter turns, [[name, answer], ...], height]. Three parts: the shape (all but the next two), the place and the words. Each can be like one before
// it, in this drawer, in another one, in another cabinet, and so can a whole bin and a whole drawer. A new shape starts from a ready set or an earlier one of its kind and says only what is different.
// KNOWN: how many answers of its own a kind had, the squares each ready set takes, and how likely it is. FROZEN like all here. What the lists in things.js and bins.js got later goes by its place there
const KNOWN = { plain: [6, '22212222', [620, 14, 10, 8]], parts: [3, '222211', [12, 8, 2]], lanes: [2, '36564846', [16, 8, 8, 6]], tools: [7, '562436', [10, 6, 8]], wrenches: [3, '36263647', [7, 3, 3, 2]], knives: [6, '383637', [7, 3, 2]], hexkeys: [2, '333423', [7, 2, 1]], grooves: [5, '3424344436', [8, 4, 14, 9, 8]],
  sizes: [3, '222342', [7, 7, 5]], rounds: [7, '13122144232341222231', [24, 20, 11, 6, 6, 4, 4, 3, 5, 5]], upright: [6, '233212122323', [8, 6, 7, 8, 5, 6]], rolls: [3, '222332', [8, 7, 5]], trace: [2, '2325', [5, 5]] };
const KIND_NAMES = Object.keys(KNOWN), WORDS2 = ['labels', 'front'], SHARED = ['labels', 'strip', 'play', 'light', 'lip', 'front'], WAYS = ['round', 'edge', 'flat', 'stand', 'lie', 'auto', 'rect', 'profile', 'at', 'poly'], SIGNS = 21, MOST_BINS = 60, SIDE = 14;
const USUAL = { count: 8, d: 20, length: 150, shortest: 120, high: 60, wide: 60, thick: 10, handle: 20, blade: 40, sizes: 10, curve: 15, nx: 2, ny: 2, longest: 200, hold: 20, gap: 2, round: 12, lean: 15, play: 0.3 };
const entry = (P, k) => { const x = P.find(e => e[0] === k); return x && x[1]; }, plainly = P => P.filter(x => !WORDS2.includes(x[0])), shapeOf = q => [q[0], q[3], q[4], q[5], plainly(q[6]), q[7]];
const NAMES = { lanes: ['spoons forks knives', 'spoons forks knives', 'spatulas tongs', 'scissors'], tools: ['screwdrivers', 'small screwdrivers', 'pliers'], wrenches: ['wrenches', 'wrenches', 'wrenches', 'wrenches'], knives: ['knives', 'small knives', 'steak knives'], hexkeys: ['hex keys', 'hex keys', 'hex keys'], grooves: ['drill bits', 'drill bits', 'pens', 'markers', 'brushes'], sizes: ['sockets', 'sockets', 'sockets'],
  rounds: ['AA batteries', 'AAA batteries', 'screwdriver bits', 'spices', 'paint', 'nail polish', 'bottles', 'lipsticks', 'thread', 'glue sticks'], upright: ['playing cards', 'cards', 'SD cards', 'coin cells', 'tea', 'sticky notes'], rolls: ['tape', 'washi tape', 'electrical tape'] };
const READY = new Map(), ready = kind => { let l = READY.get(kind); if (!l) READY.set(kind, l = Things.setsOf(kind).map(P => { return { R: plainly(P), labels: entry(P, 'labels'), t: J(plainly(P)) }; })); return l; };
// a number: how round it is, then how far from the one that is expected
const GRIDS = [10000, 5000, 1000, 500, 100, 10, 1];
function number(T, key, v, base = USUAL[key] || 10) {
  const c = T.c, n = c.writes ? Math.round(v * 1000) : 0; if (c.writes && (!(n >= 0 && n <= 1e6) || n / 1000 !== v)) noRoom();
  const g = GRIDS[T.among('grid' + key, [8, 10, 40, 4, 6, 1, 1], GRIDS.findIndex(x => n % x === 0))], b = div(Math.round(base * 1000) + g / 2, g), m = n / g, up = T.flag('up' + key, m >= b), far = c.writes ? Math.abs(m - b) : 0; let k = 0; while (2 ** (k + 1) <= far + 1) k++;
  k = T.among('far' + key, [26, 40, 36, 26, 16, 10, 6, 4, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], k); const f = 2 ** k - 1 + c.flat(2 ** k, far + 1 - 2 ** k), r = (up ? b + f : b - f) * g; if (r < 0 || r > 1e6) bad(); return r / 1000;
}
// words on a bin: a sign (battery|AA), then the text
function words(T, key, v, like, name) {
  const c = T.c, L = Things.SIGNS, cut = t => { const m = t && /^([a-z]+)\|([^]*)$/.exec(t), s = m ? L.indexOf(m[1]) : -1; return s > 0 ? [s, m[2]] : [0, t]; }, [s, t] = c.writes ? cut(v) : [0], [ls, lt] = cut(like); let sign = 0;
  if (ls && T.flag('sign=', s === ls, 200)) sign = ls; else if (T.flag('sign' + (ls ? 1 : 0), s > 0, ls ? 60 : 20)) { sign = T.among('signs', new Array(SIGNS).fill(3), s < SIGNS ? s : 0) || SIGNS + c.num(s - SIGNS); if (sign >= L.length) late(); }
  const a = T.said, x = T.text(t, 'label', { below: a[0] === undefined ? name : a[0], name, follow: [T.after.get(a[0]) || lt || name, a[0] || name, series(a[1], a[0]) || lt, range(a[0])] }); if (a[0]) T.after.set(a[0], x); T.said = [x, a[0]]; return sign ? `${L[sign]}|${x}` : x;
}
// any answer; base: what it is likely to be like. Lists (depth 0, 2) go along base: keep, change, leave out, put in; what is in them (depth 1, 3) has fixed places
const typeOf = v => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
function answer(T, key, v, base, name, depth = 0) {
  const c = T.c, b = base === undefined ? -1 : typeOf(base), t = T.among('type' + key + b, b < 0 ? [6, 2, 3] : [0, 1, 2].map(i => i === b ? 120 : 1), c.writes ? typeOf(v) : 0); if (depth > 6) c.writes ? noRoom() : bad();
  if (!t) return number(T, key, v, b ? undefined : base);
  if (t === 1) { const w = WAYS.indexOf(v); return T.flag('way' + key, w >= 0, 128) ? WAYS[c.flat(WAYS.length, w)] : words(T, key, v, b === 1 ? base : undefined, name); }
  const B = b === 2 ? base : [], out = [];
  if (depth % 2) { const n = T.flag('long' + key, d2(v, B), 200) ? B.length : c.num(v && v.length); if (n > 64) bad(); for (let i = 0; i < n; i++) { const k = key + (i < 6 ? i : 6); out.push(B[i] !== undefined && T.flag('same' + k, v && same(v[i], B[i]), 90) ? copy(B[i]) : answer(T, k, v && v[i], B[i], name, depth + 1)); } return out; }
  const plan = c.writes ? script(v, B) : []; let j = 0, last = 0;
  for (let i = 0; ; i++) {
    if (i > 200) bad(); const more = j < B.length, op = last = more ? T.among('go' + key + last, [60, 14, 14, 6, 4], plan[i]) : T.flag('add' + key + (last === 3 ? 1 : 0), plan[i] === 3, 128) ? 3 : 4, x = v && v[out.length];
    if (op === 4) return out; if (op === 0) out.push(copy(B[j++])); else if (op === 1) out.push(answer(T, key + '~', x, B[j++], name, depth + 1)); else if (op === 2) j++;
    else { const p = out[out.length - 1], q = out[out.length - 2], l = T.items.get(key) || [], y = typeof p === 'number' && typeof q === 'number' && 2 * p > q ? 2 * p - q : p;
      out.push(node(T, 'item' + key, x, [...(typeof y === 'number' ? [[y, WHOLE]] : []), ...l.map((e, i) => [e, div(WHOLE, l.length - i + 1)])], () => { const r = answer(T, key + '+', x, y, name, depth + 1); if (typeOf(r) === 2) { l.push(r); if (l.length > 12) l.shift(); T.items.set(key, l); } return r; }, 90)); }
    if (out.length > 64) bad();
  }
}
const d2 = (v, B) => !!v && v.length === B.length && B.length > 0;
// (writing) the shortest way from list B to list v: 0 keep, 1 change, 2 leave out, 3 put in, 4 the end
function script(v, B) {
  const n = v.length, m = B.length, a = v.map(J), b = B.map(J), cost = (x, y) => Array.isArray(x) && Array.isArray(y) ? 3 + 5 * x.filter((e, i) => !same(e, y[i])).length : typeOf(x) === typeOf(y) ? 11 : 99, C = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)), way = C.map(l => l.slice());
  for (let i = n; i >= 0; i--) for (let j = m; j >= 0; j--) {
    let best = i === n ? 4 : Infinity, w = 4; const see = (x, k) => { if (x < best) { best = x; w = k; } };
    if (i < n && j < m) { if (a[i] === b[j]) see(1 + C[i + 1][j + 1], 0); see(cost(v[i], B[j]) + C[i + 1][j + 1], 1); } if (j < m && i < n) see(4 + C[i][j + 1], 2); if (i < n) see(12 + (Array.isArray(v[i]) ? 14 : 0) + C[i + 1][j], 3); C[i][j] = best; way[i][j] = w;
  }
  const out = []; for (let i = 0, j = 0; ;) { const w = way[i][j]; out.push(w); if (w === 4) return out; if (w < 2) { i++; j++; } else if (w === 2) j++; else i++; }
}
// how many squares each of the first W * D has to its right and behind it that are free: the places for w x d, from the front left
function places(full, W, D, w, d) { const l = []; for (let y = 0; y + d <= D; y++) for (let x = 0; x + w <= W; x++) { let ok = true; for (let i = y; ok && i < y + d; i++) for (let k = x; k < x + w; k++) if (full[i * W + k]) { ok = false; break; } if (ok) l.push([x, y]); } return l; }
// the plain bin the page would put in the first free square when it fills a drawer
function filler(full, W, D) { for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) if (!full[y * W + x]) { let best = null; for (let w = 1; w <= 3; w++) for (let d = 1; d <= 3; d++) if (w * d <= 6 && x + w <= W && y + d <= D && (!best || w * d > best[0] * best[1])) { let ok = true; for (let i = y; i < y + d; i++) for (let k = x; k < x + w; k++) if (full[i * W + k]) ok = false; if (ok) best = [w, d]; } return best; } return null; }
// what words a drawer has says what is in it
const hits = (name, l) => { const N = wordsIn(letters(name || '').s).map(x => x[1].join()); return l.map(t => t.some(w => N.some(n => n === w || (w.length > 9 && n.startsWith(w))))); };
let heard = null; const calls = () => heard || (heard = Object.fromEntries((inNode ? require('./linkwords.js') : root.LinkWords).bins.trim().split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1).split('|').map(t => t.split(',').filter(Boolean).map(w => letters(w).s.join()))]; })));
// a new shape
function shape(T, v, dr, name, plain) {
  const c = T.c, used = T.kinds, H = KIND_NAMES.map(k => hits(name, calls()[k] || [])), W = KIND_NAMES.map((k, i) => KNOWN[k][2].map((w, s) => w * (H[i][s] ? 60 : 1))), many = KIND_NAMES.length;
  let k = c.pick([...W.map((l, i) => { let n = 0; for (const w of l) n += w; return n * 4 + used[i] * 700; }), 1], c.writes ? (KIND_NAMES.indexOf(v[0]) + many + 1) % (many + 1) : 0); const kind = k < many ? KIND_NAMES[k] : c.row(Things.ORDER, v && v[0]);
  // what it starts from: nothing, a ready set, an earlier one
  const sets = ready(kind), known = k < many ? W[k].length : 0, past = T.made.get(kind) || [], starts = [{ R: [], t: '[]' }, ...sets.slice(0, known), ...past], g = kind === 'plain'; let all = 0; for (let i = 0; i < known; i++) all += W[k][i];
  const w = [g ? 40 : 3 + div(all, 16), ...(k < many ? W[k] : []), ...past.map((_, i) => div((all + 30) * 2, 1 + past.length - i))]; let s = 0;
  if (c.writes) { let least = Infinity; const t = J(v[4]); starts.forEach((x, i) => { const n = (x.t === t ? 0 : 4 + differ(v[4], x.R)) + (w[i] < 8 ? 4 : w[i] < 60 ? 2 : 0); if (n < least) { least = n; s = i; } }); if (sets.length > known) sets.slice(known).forEach((x, i) => { if (x.t === t && least > 0) s = starts.length + i; }); }
  s = c.pick([...w, 1], Math.min(s, starts.length)); let from = starts[s]; if (!from) { const i = known + c.num(c.writes ? sets.findIndex(x => x.t === J(v[4])) - known : 0); from = sets[i] || late(); }
  if (c.writes && s === starts.length && from.t !== J(v[4])) noRoom();
  const how = (s === 0 ? 0 : s <= known ? 1 : 2) + (g ? 'p' : ''), R = v && v[4], keys = [...SHARED.filter(x => !WORDS2.includes(x)), ...(Things.KEYS[kind] || late()).slice(0, k < many ? KNOWN[kind][0] : 0)], m = new Map(from.R), equal = T.flag('as' + how, R && J(R) === from.t, s ? (g ? 210 : 100) : g ? 200 : 6);
  if (!equal) {
    for (const x of keys) { const b = entry(from.R, x), y = R && entry(R, x); if (T.flag('eq' + x + (b === undefined ? s ? 0 : 2 : 1), R && same(b, y), b !== undefined ? 100 : s || !sets.every(z => entry(z.R, x) !== undefined) ? 240 : 20)) continue; if (b !== undefined && T.flag('no' + x, y === undefined, 20)) m.delete(x); else m.set(x, answer(T, x, y, b, name)); }
    const later = R ? R.filter(x => !keys.includes(x[0])) : [], K = Things.KEYS[kind]; if (T.flag('later', later.length > 0, k < many ? 1 : 200, 1)) for (let n = c.num(later.length - 1) + 1, i = 0; n > 0; n--, i++) { if (i > 30) bad(); const [y, e] = later[i] || [], x = c.row(c.flag(K.includes(y), 200) ? K : Things.COMMON, y); m.set(x, answer(T, 'later', e, undefined, name)); }
  }
  const order = [...Things.COMMON, ...Things.KEYS[kind]], P = order.filter(x => m.has(x) && !WORDS2.includes(x)).map(x => [x, m.get(x)]);
  const turn = T.among('turn', [240, 7, 2, 9], v ? v[3] : 0), base = from.size || (s && s <= known ? [+KNOWN[kind][1][2 * s - 2], +KNOWN[kind][1][2 * s - 1]] : [2, 2]), usual = turn % 2 ? [base[1], base[0]] : base, near = [];
  if (g) for (const x of plain) near.push(x);
  const size = node(T, 'size' + (g ? 'p' : equal ? 1 : 0), v && [v[1], v[2]], [[usual, g ? div(WHOLE, 3) : WHOLE], ...near], () => { const side = (n, u, key) => { const w = Array.from({ length: SIDE }, (_, i) => { const f = Math.abs(i + 1 - u); return i + 1 > (key ? dr.D : dr.W) ? 1 : [90, 100, 50, 24, 12, 6][f] || 4; }); return c.pick(w, c.writes ? n - 1 : 0) + 1; }; const a = side(v && v[1], usual[0], 0); return [a, side(v && v[2], usual[1], 1)]; }, g ? 90 : equal ? 236 : 90);
  const tall = node(T, 'tall' + (g ? 1 : 0), v && v[5], g ? [[dr.u, WHOLE], [T.tall, div(WHOLE, 2)], [0, div(WHOLE, 4)]] : [[0, WHOLE]], () => { const n = c.num(v && v[5]); return n > 40 ? bad() : n; }, g ? 200 : 246); if (g) T.tall = tall;
  if (k < many) { used[k]++; if (!equal) { past.push({ R: P, t: J(P), size: turn % 2 ? [size[1], size[0]] : size, labels: from.labels }); if (past.length > 6) past.shift(); T.made.set(kind, past); } } T.start = from;
  return [kind, size[0], size[1], turn, P, tall];
}
// (writing) how much there is to say if it starts from this one
function differ(R, B) { let n = 0; for (const [k, v] of R) { const b = entry(B, k); if (b === undefined) n += 4; else if (!same(v, b)) n += Array.isArray(v) && Array.isArray(b) ? 2 + v.filter(x => !b.some(y => same(x, y))).length * 2 : 3; } for (const [k] of B) if (entry(R, k) === undefined) n += 3; return n; }
// the bins of one drawer. l: they (writing); dr: { W, D: its squares, u: its height, name: what stands on it }
function drawer(T, l, dr) {
  const c = T.c, { W, D, name } = dr, from = T.drawers, made = () => {
    const out = [], full = new Uint8Array(W * D), along = from.map((x, i) => ({ ...x, to: 0, n: div(WHOLE, from.length - i + 1) })), shapes = []; let free = W * D, fills = 0, hit = 0; T.said = []; if (name) T.hear(name);
    for (let j = 0; j < MOST_BINS; j++) {
      const next = along.filter(x => x.to < x.l.length); let top = null; for (const x of along) if (!top || x.n >= top.n) top = x;
      if (T.flag('end' + (!free ? 'full' : hit && top.to >= top.l.length ? 'too' : fills ? 'fill' : !j ? 0 : j < 3 ? 1 : 2), l && j === l.length, !free ? 254 : !j ? 1 : fills ? 6 : 50)) break;
      const v = l && l[j], fill = filler(full, W, D), S = v && shapeOf(v), was = shapes[shapes.length - 1]; let filled = false;
      const q = node(T, 'bin' + hit, v, next.map(x => [x.l[x.to], x.n, x.t[x.to]]), () => {
        const likely = shapes.map((x, i) => [x, div(6 * WHOLE, (shapes.length - i) * (shapes.length - i)), J(x)]); for (const x of next) likely.push([x.s[x.to], 2 * x.n]); T.shapes.forEach((x, i) => likely.push([x, div(WHOLE, 2 * (T.shapes.length - i) + 4)])); if (fill) likely.push([['plain', fill[0], fill[1], 0, [], dr.u], fills ? 6 * WHOLE : div(WHOLE, 4)]);
        let fresh = null; const s = node(T, 'shape' + (!j ? 0 : j > 1 && same(was, shapes[j - 2]) ? 2 : 1), S, likely, () => (fresh = shape(T, S, dr, name, shapes.filter(x => x[0] === 'plain').map((x, i) => [[x[1], x[2]], div(WHOLE, 2)]))), 150), start = fresh ? T.start : null;
        filled = !!fill && s[0] === 'plain' && !s[4].length && s[1] === fill[0] && s[2] === fill[1];
        // the place: the first where there is room, else rather beside something
        const P = places(full, W, D, s[1], s[2]), i = v ? P.findIndex(p => p[0] === v[1] && p[1] === v[2]) : 0, taken = (x, y) => x < 0 || y < 0 || x >= W || y >= D || full[y * W + x] ? 1 : 0; let p = P[0];
        if (!P.length || !T.flag('spot', i === 0, 226)) { const k = c.pick([...P.map(([x, y], n) => n ? 1 + 4 * taken(x - 1, y) + 4 * taken(x, y - 1) + 2 * taken(x + s[1], y) + 2 * taken(x, y + s[2]) : 0), 1], i < 0 ? P.length : i); p = P[k] || [c.flat(SIDE, v && v[1]), c.flat(SIDE, v && v[2])]; }
        // the words
        if (start && s[0] !== 'plain') T.hear(T.callOf(s[0], start));
        const g = s[0] === 'plain', def = start && start.labels, e = v && entry(v[6], 'labels'), n0 = g || s[0] === 'parts' ? (entry(s[4], 'nx') || 1) * (entry(s[4], 'ny') || 1) : 1, m = new Map(s[4]); let y;
        const state = T.among('words' + (g ? 'p' : '') + (def ? 1 : 0) + (T.worded ? 1 : 0), def ? [20, 40, 100] : filled ? [200, 10] : [60, 100], !e ? 0 : def && same(e, def) ? 2 : 1); if (state === 2) y = copy(def);
        else if (state) { const n = T.flag('one' + (n0 > 1 ? 1 : 0), e && e.length === n0, 236) ? n0 : c.num(e && e.length); if (n > 64) bad(); y = []; for (let i = 0; i < n; i++) y.push(words(T, 'labels', e && e[i], def && def[i], name)); } if (y) m.set('labels', y); if (!filled) T.worded = state > 0;
        const f = v && entry(v[6], 'front'); if (T.flag('front', f !== undefined, 4)) m.set('front', T.text(f, 'label', { below: name, name, follow: [name, y && y[0]] }));
        return [s[0], p[0], p[1], s[1], s[2], s[3], [...Things.COMMON, ...Things.KEYS[s[0]]].filter(x => m.has(x)).map(x => [x, m.get(x)]), s[5]];
      }, 30);
      const t = J(q), s = shapeOf(q); hit = next.length && next.some(x => x.t[x.to] === t) ? 1 : 0; for (const x of along) x.n = x.t[x.to] === t ? x.n * 8 : x.to < x.l.length && same(x.s[x.to], s) ? x.n * 2 : x.n + 1; { let n = 0; for (const x of along) n += x.n; for (const x of along) { x.n = div(x.n * WHOLE, n) + 1; x.to++; } }
      fills = filled ? 1 : 0; shapes.push(s); if (shapes.length > 12) shapes.shift(); if (!T.shapes.some(x => same(x, s))) { T.shapes.push(s); if (T.shapes.length > 16) T.shapes.shift(); }
      for (let y = q[2]; y < q[2] + q[4] && y < D; y++) for (let x = q[1]; x < q[1] + q[3] && x < W; x++) if (!full[y * W + x]) { full[y * W + x] = 1; free--; } out.push(q);
    }
    return out;
  };
  const r = from.length ? node(T, 'drawer', l, from.map((x, i) => [x.l, div(WHOLE, from.length - i + 1), x.all]), made, 30) : made();
  if (r.length && !from.some(x => x.all === J(r))) { from.push({ l: r, t: r.map(J), s: r.map(shapeOf), all: J(r) }); if (from.length > 24) from.shift(); } return r;
}
function bins(T, o, p, d, about) { const was = BINS.filter(k => own(o.params, k)); binsOf(T, o, p, d, about); for (const k of BINS) if (own(o.params, k) && !was.includes(k) && !sound(o.params, k)) bad(); }
function binsOf(T, o, p, d, { get, H, tidy }) {
  const c = T.c, P = Model().parts, only = o.params.only_bins, has = k => sound(p, k), size = (v, usual) => Number.isInteger(v) && v >= 1 && v <= SIDE ? v : usual, how = S.SETTINGS.find(x => x[0] === 'bin_label_style')[1];
  if (T.flag('style', has('bin_label_style'), 90)) { const i = T.among('styles', [3, 20, 26, 20, 12, 1], c.writes ? Math.min(5, how.indexOf(p.bin_label_style)) : 0); o.params.bin_label_style = i < 5 ? how[i] : c.row(how, p.bin_label_style); }
  for (const k of ['own_drawer_width', 'own_drawer_depth']) if (T.flag(k + (only ? 1 : 0), has(k), only ? 205 : 2)) { const i = c.pick([2, 4, 6, 9, 12, 13, 13, 11, 10, 9, 8, 6, 4, 3, 1], c.writes ? size(p[k], 15) - 1 : 0); o.params[k] = i < SIDE ? i + 1 : c.num(p[k]); }
  if (T.flag('own' + (only ? 1 : 0), has('own_drawer_things'), only ? 252 : 2)) o.params.own_drawer_things = drawer(T, p.own_drawer_things, { W: size(get('own_drawer_width'), 8), D: size(get('own_drawer_depth'), 10), u: 0, name: o.name });
  if (!T.flag('in' + (only ? 1 : 0), has('drawer_things'), only ? 12 : 250)) return;
  const l = p.drawer_things, N = tidy ? H.length : 0, well = T.flag('well', l && l.length > 0 && l.length <= N && l[l.length - 1].length > 0, 253), n = well ? N : P.count(c, l), names = list(o.params.label_texts), out = []; let was = 1;
  for (let i = 0; i < n; i++) {
    const b = list(o.params.drawer_bottoms)[i] || get('drawer_bottom'), fixed = b === 'things', q = l && (l[i] || []), W = size(get('grid_width'), 5), D = size(get('grid_depth'), 5);
    if (!T.flag('filled' + (fixed ? 'x' : typeof H[i] !== 'number' ? 'n' : b !== 'gridfinity' ? 'b' : was), q && q.length > 0, fixed ? 254 : typeof H[i] !== 'number' || b !== 'gridfinity' ? 2 : 190)) { was = 0; out.push([]); continue; }
    was = 1; out.push(drawer(T, q, { W, D, u: fixed || typeof H[i] !== 'number' ? 0 : H[i], name: typeof names[i] === 'string' ? names[i] : '' }));
  }
  if (well) while (out.length && !out[out.length - 1].length) out.pop(); o.params.drawer_things = out;
}

// ---- everything: a design, or an arrangement { name, plugs, cols: [[number in cabs, bottom first]], cabs }. The cabinets are numbered as they first come up
function all(c, M, a, isSet) { return run(c, M, a, isSet).made; }
function run(c, M, a, isSet) { const T = new Said(c); T.made = tree(T, c, M, a, isSet); return T; }
function tree(T, c, M, a, isSet) {
  c.allow(4e5); T.past = []; T.used = []; if (c.writes && (isSet ? a.cabs : [a]).reduce((n, d) => n + (Array.isArray(d.params.label_texts) ? d.params.label_texts.join('').length : 0), 0) > MOST_LETTERS) noRoom(); T.old = { say: (v, kind) => T.text(v, kind) }; if (!isSet) return cabinet(T, M, a);
  const o = { name: T.text(a && a.name, 'name'), plugs: c.flag(a && a.plugs, 40), cols: [], cabs: [] }, n = c.num(a && a.cols.length - 1) + 1; let seen = 0, again = 0; if (n > 60) bad();
  for (let i = 0; i < n; i++) {
    const q = a && a.cols[i], left = o.cols[i - 1], col = [], h = node(T, 'high', q && q.length, o.cols.map((x, k) => [x.length, div(WHOLE, i - k)]), () => { const k = c.pick([20, 40, 34, 20, 10, 6, 3, 2, 1, 1, 1, 1, 1], q && Math.min(12, q.length - 1)); return k < 12 ? k + 1 : 13 + c.num(q && q.length - 13); }); if (h > 100) bad();
    for (let r = 0; r < h; r++) {
      again = seen && T.flag('again' + again, q && q[r] < seen, 38) ? 1 : 0; if (!again) { col.push(seen++); if (seen > 64) { if (c.writes) noRoom(); bad(); } continue; }
      const w = new Array(seen).fill(1), up = 2 * seen; if (r) { w[col[r - 1]] += up; if (col[r - 1] + 1 < seen) w[col[r - 1] + 1] += up; } if (left && r < left.length) { w[left[r]] += up; if (left[r] + 1 < seen) w[left[r] + 1] += seen; } col.push(c.pick(w, q && q[r]));
    }
    o.cols.push(col);
  }
  for (let i = 0; i < seen; i++) { for (let t = 0; t < T.topics.length; t++) T.topics[t] = div(T.topics[t] * 3, 5); o.cabs.push(cabinet(T, M, a && a.cabs[i])); } return o;
}
const api = { all, run, Said, knowledge, ABC, LARGE, BINS_KNOWN: KNOWN, forget: () => { known = null; } };
if (inNode) module.exports = api; else root.LinkRefs = api;
})(typeof self !== 'undefined' ? self : this);

},
"linkwords.js": function (module, exports, require) {
// What the short links of epoch 1 know before the first one (linkrefs.js): 2100 typical cabinets and drawers with their labels, and how much to trust each guess.
// FROZEN from the release of epoch 1 on: one letter more or less here, and the links that are out open as something else. tests/short_links.js has its checksum. A later epoch gets a file of its own.
// labels: # begins a subject; then name:label;label;... , one cabinet a line. All of it is made up. weights: whole numbers, 1024 is 1; made by tests/learn_links.js.
// bins: for each kind of bin and each of its ready sets (|) the words on a drawer that most likely has it.
(function (root) {
'use strict';
const data = { weights: {"w":[123,224,244,292,272,232,108,-60,123,123,123,123,123,123,123,123,123,113,106,89,63,77,96,57,123,123,123,123,123,123,123,123,123,102,83,80,56,60,101,63,123,123,123,123,123,123,123,123,123,167,191,148,142,124,127,226,123,123,123,123,123,123,123,123,123,376,245,182,99,25,10,-142,123,123,123,123,123,123,123,123,123,243,180,137,63,-14,-115,-166,123,123,123,123,123,123,123,123,123,228,246,222,266,241,138,20,123,123,123,123,123,123,123,123,123,167,261,198,172,167,184,48,123,123,123,123,123,123,123,123,123,213,117,223,249,248,252,201,123,123,123,123,123,123,123,123,123,81,75,97,110,71,33,20,123,123,123,123,123,123,123,123,123,91,88,116,65,-31,-2,-31,123,123,123,123,123,123,123,123,123,70,109,94,118,80,23,-55,123,123,123,123,123,123,123,123,123,14,-4,-74,-32,101,73,92,123,123,123,123,123,123,123,123,123,113,67,95,77,26,98,171,123,123,123,123,123,123,123,123,123,56,56,60,41,29,51,112,123,123,123,123,123,123,123,123,123,89,127,84,105,113,29,38,123,123,123,123,123,123,123,123,123,94,58,50,-1,2,-7,132,123,123,123,123,123,123,123,123,123,144,124,100,96,71,105,125,123,123,123,123,123,123,123,123,205,177,68,253,102,280,206,300,295,219,227,-28,322,205,205,205,205,139,74,212,115,162,180,203,220,254,239,150,345,205,205,205,205,534,41,730,84,670,280,629,192,527,139,621,205,205,205,205,205,306,59,389,142,392,208,384,188,309,192,462,202,205,205,205,205,556,334,250,201,183,120,205,205,205,205,205,205,205,205,205,-91,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205,304,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205,-11,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205,359,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205,-30,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205,128,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205],"a":[0,0,0,0,0,0,0,0,3,14,-3,-1,-1,-1,-1,0,-1,0,20,10,19,0,0,0,0,0,4,4,-1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,54,0,0,0,0,0,0,0,85,-31,-22,-18,-8,-18,-19,4,-25,34,12,8,69,8,0,28,28,28,16,19,22,-4,0,0,0,-20,-7,2,-2,11,-11,-8,-8,-4,4,-15,-9,-26,-5,-12,-3,-7,6,-5,-8,-17,-19,-16,-20,5,152,-43,0,0,0,0,-1,0,27,51,25,-65,-50,-69,-69,-33,-32,61,-78,-25,159,76,0,13,12,13,-1,16,51,68,57,0,0,-67,-16,3,7,-51,56,-66,-106,-162,6,-17,-8,-2,77,-17,-34,94,24,-17,79,-22,-31,12,0,16,172,26,49,0,0,0,3,2,37,44,35,104,65,14,12,-3,8,-62,-34,1,83,65,0,-61,-4,-3,5,29,36,13,-52,-87,0,43,-64,109,18,-114,-57,-68,-41,-125,13,3,-13,-13,25,-66,-45,51,61,119,43,1,-30,54,19,-29,-19,1,75,85,0,0,0,-1,106,47,27,49,60,3,-6,-7,10,-85,54,53,-7,-5,0,-11,-7,-7,19,-1,1,-15,-56,-55,-4,7,-86,48,29,-34,-61,-69,-20,-79,20,-35,-9,-56,-52,-48,-61,74,150,173,-136,153,-28,132,-76,-229,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,17,0,0,0,0,0,0,0,-3,3,-2,-2,-2,-2,1,0,-2,-12,-6,0,4,0,0,-2,-2,-2,-5,-4,-2,-22,0,0,0,-11,-12,-5,-12,-4,9,0,0,0,-3,1,-2,-2,0,-1,0,0,0,-12,-23,-11,-12,-22,-10,0,58,-28,0,0,0,0,0,0,-5,-12,-9,-4,-3,-4,-7,-9,-1,15,16,0,48,0,0,-7,-7,-8,-16,-15,5,13,48,0,0,-1,-24,-14,-2,-7,-19,-43,-47,-49,-55,-44,2,-74,-34,-33,0,34,0,-22,31,-12,-2,-9,2,1,50,1,20,0,0,0,0,-2,101,8,44,19,5,5,5,0,5,-59,-4,0,15,0,0,-7,-3,-4,-5,0,15,39,-15,-78,0,25,-39,27,100,-86,-59,-76,3,-12,-29,3,-3,13,-38,5,0,42,0,-53,-46,-49,73,-47,-26,-3,-5,-19,27,26,0,0,0,0,90,-16,1,-2,5,0,0,0,0,-22,17,0,-14,0,0,19,-17,-17,20,-16,-10,-44,-112,-115,-80,68,-16,-84,-2,145,-35,-23,-61,-34,-21,-57,-109,-27,-94,10,0,326,-3,23,37,20,10,-30,-41,1,-303,58,5,103,-78,-4,162,32,18,-120,-26,-12,50,30,18,60,-42,202,146,13,104,6,0,-97,-15,-69,-35,3,82,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"b":[18,18,18,18,-107,24,-98,-105,14,-10,-10,-10,-10,-101,-10,-62,0,-25,-142,-48,30,49,44,22,52,85,38,-103,126,105,28,28,28,-57,-29,-85,-4,-22,0,-30,-30,-30,-51,-1,22,-97,0,-36,3,-28,8,13,-57,52,55,-12,-15,-22,99,-37,28,31,-51,-11,8,178,69,-10,-16,-24,-24,-16,-30,32,-32,-21,-46,13,69,-31,107,-45,42,-16,27,5,-16,70,-1,6,58,181,-29,-107,10,19,6,20,32,-60,-49,-34,-126,-28,6,21,-1,-17,-34,33,-57,74,-144,192,-54,-109,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-20,-20,-20,-12,-42,79,1,-87,9,-21,-21,-21,-14,-15,-43,-26,24,1,-32,85,96,26,-15,2,10,4,11,0,32,15,-8,-7,-19,-33,52,73,73,5,-58,-22,-22,-10,-3,-2,-3,-7,-83,-53,2,5,57,4,-27,2,7,-17,-10,40,-3,-3,23,82,-32,51,-84,-46,75,13,-13,-91,-2,-31,-10,-22,17,-36,-9,109,7,13,12,14,-27,23,-29,-21,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-29,7,7,-49,7,116,26,22,-38,7,-41,-41,52,-13,-13,49,16,85,-38,118,93,-25,19,-11,-9,-48,0,-8,-4,-15,-30,34,25,-7,-2,-1,28,65,15,18,-2,25,13,32,53,19,-15,21,12,0,-5,13,-2,8,35,27,-11,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,61,-22,-44,-91,-30,-20,151,-40,-2,-51,-72,5,-4,138,-25,92,-30,-36,82,49,155,190,7,51,-51,-42,-42,163,-58,-124,-124,-124,-124,13,-35,-266,-312,723,-14,-14,-14,-14,-25,-31,-117,-85,-125,35,0,89,-2,-3,-25,14,-300,-146,17,175,-19,0,0,0,-1,-56,101,171,-221,-23,-44,-44,-44,-73,-34,1,-41,-14,-35,0,-23,-1,2,-37,35,110,-38,6,-6,61,-16,-6,-5,-54,30,34,123,-55,-27,-3,-9,-9,-7,-11,4,-7,-79,-36,0,6,0,-4,15,24,74,15,-28,-35,171,21,35,72,108,4,-28,93,-61,-42,-12,-58,-27,-59,-52,-7,-22,-44,-37,0,-47,0,-50,59,-116,150,65,-128,-89,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-26,-22,-22,-22,-24,10,49,-18,-64,5,-2,-2,-2,10,-20,-4,-12,36,8,0,149,0,1,-35,-23,-27,-26,-22,-5,-14,-2,8,8,-1,-20,-5,9,-15,-23,-18,-6,-6,2,5,0,-2,-26,-12,0,2,0,-1,5,-8,6,5,-4,-5,14,10,7,47,24,-7,-2,20,2,34,-16,5,7,-24,-27,2,-10,-22,-20,0,4,-1,-2,25,4,37,30,7,-5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,-13,-8,-8,-9,9,3,7,-37,3,6,7,7,0,2,-7,4,38,30,0,51,0,5,-11,-5,-6,-14,-16,-3,4,-5,3,11,12,-7,9,6,-1,5,12,25,2,20,10,14,38,7,16,0,16,0,-8,9,0,9,11,4,-2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,38,28,-37,-31,12,-18,27,-19,-40,-39,-17,2,-4,47,62,-5,49,-17,53,0,207,0,-2,-3,-7,-14,-15,52,-18,-268,90,30,131,-50,0,179,66,53,-120,-24,-74,-29,0,-5,76,-109,178,88,10,67,4,0,-65,16,-22,-24,13,75,-25,-26,-20,-11,-12,-9,-9,-11,-24,-11,-16,16,30,2,-5,-20,19,4,26,-5,11,1,0,-17,-22,-21,-8,-12,4,-2,1,2,-10,-12,1,1,-11,-2,5,6,16,16,9,12,0,12,5,12,-2,9,0,0,-5,-6,-12,0,-1,1,-9,-8,-8,-7,-4,5,-10,-13,-9,5,7,30,33,20,17,4,35,14,20,10,18,1,0,-11,-3,-14,-3,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}, labels: String.raw`
#metric screws and bolts
Metric screws:M2;M2.5;M3;M4;M5;M6;M8
SCREWS:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;M3x25;M3x30
Hardware A:M3 x 5;M3 x 10;M3 x 40;M4 x 8;M4 x 12;M4 x 16;M4 x 20
Bench left:M5x10 BHCS;M5x16 SHCS;M5x25 FHCS;M5x35;M5 set screws
Bolts metric:M6x20;M6x30;M6x45;M6x60;M8x25;M8x40;M8x80;M10x50
:M3 Socket Head;M3 Button Head;M3 Countersunk;M3 Grub Screws;M3 Low Profile
Cab 1:M1.2;M1.4 & M1.6;M2x4;M2x6;M2x8;M2 long;tiny laptop screws
Drawer unit 2:hex bolts M8;hex bolts M10;coach bolts M8;M12 stuff;M16+
stainless A2:M4 pan head;M5 pan head;M6 flange bolts;M8 hex SS;M10 threaded rod offcuts
Metric fasteners:Cap screws 12.9;Cap screws 8.8;Dome head;Flat head;Shoulder bolts;Thumb screws
:M2.5x6;M2.5x8;M2.5x12;M2.5x18;M2.5 standoffs
Schrauben:M3 DIN 912;M4 DIN 912;M5 DIN 7991;M6 ISO 7380;DIN 933 M8
T-slot hardware:M5 T-nuts;M6 T nuts;M5x8 for extrusion;2020 corner brackets;hammer nuts;end caps
Imbus:2-2.5 mm;M3 asst;M4 asst;M5 asst;M6 asst;long ones;odd lengths
Nylon hardware:nylon M2;nylon M3 screws;nylon M3 standoffs;nylon M4;plastic rivets
black oxide:M3 black;M4 black;M5 black;M6 black;M8 black bolts
Cab 3 metric:M4x6;M4x10;M4x25;M4x30;M4x35;M4x40;M4x50
:Torx M3;Torx M4;T10 machine;T20 machine;T25 machine;Security Torx
Machine screws (mm):M3 phillips;M4 phillips;M5 slotted;M6 slotted;cheese head;pozi M4
Grub screws:M3x3;M3x5;M4x4;M4x6;M5x5;M6x8;cup point;dog point
Bolts over 8:M8 x 20;M8 x 35;M8 x 100;M10 x 30;M10 x 70;M12 x 40;M14;carriage M10
Printer screws:M3x8 SHCS;M3x35;M3x45;M4x55;M5x40;self tapping M2;M3 leftovers
zinc:M5 zinc;M6 zinc;M8 zinc;furniture bolts;barrel nut bolts;JCBB;JCBC
Left column:m3 short;m3 medium;m3 long;m4 short;m4 long;m5 all;m6 all
VESA etc.:TV mount M8;Monitor M4x10;M4x14;Camera 1/4;rack screws M6;cage nuts
Fine pitch:M8x1;M10x1.25;M12x1.5;left hand thread;M10 fine nuts
:M3-M4;M5-M6;M8;M10 & up;misc metric
#inch screws, bolts, nuts and washers
Imperial:#4-40;#6-32;#8-32;#10-24;#10-32;1/4-20;5/16-18;3/8-16
INCH BOLTS:1/4-20 x 1/2;1/4-20 x 3/4;1/4-20 x 1;1/4-20 x 1-1/2;1/4-20 x 2;1/4-20 x 3
Hardware B:6-32 x 1/4;6-32 x 3/8;6-32 x 1/2;6-32 x 1";6-32 nuts;6-32 standoff
Cab 2:1/4 Hex Nuts;5/16 Hex Nuts;3/8 Hex Nuts;7/16 Nuts;1/2 Nuts;5/8 nuts
SAE:1/4" flat washers;5/16" flat washers;3/8" flat;1/2" flat;fender washers 1/4;3/16 washers
:8-32 x 3/8;8-32 x 5/8;8-32 x 3/4;8-32 x 1-1/4;8-32 wing nuts;8-32 acorn
Machine Screws:#2-56;#3-48;#4-40 x 1/4;#4-40 x 1/2;#5-40;#6-32 RH;#12-24
Carriage bolts:1/4 x 2;1/4 x 4;5/16 x 3;3/8 x 4;3/8 x 6;1/2 x 8;sq. neck washers
UNC:1/4 UNC;5/16 UNC;3/8 UNC;7/16 UNC;1/2-13;5/8-11;3/4-10
UNF:10-32 UNF;1/4-28;5/16-24;3/8-24;7/16-20;1/2-20
Bolts Grade 8:Gr 8 1/4;Gr 8 5/16;Gr 8 3/8;Gr 5 asst;Gr 2 junk
bin wall:toggle bolts;eye bolts 1/4;u-bolts;J hooks;hanger bolts;turnbuckles
Drawers 1-8:hex head 1/4;hex head 5/16;hex head 3/8;lag 1/4;lag 5/16;lag 3/8;all thread;couplers
10-32:10-32 x 3/8;10-32 x 1/2;10-32 x 3/4;10-32 x 1;10-32 rack screws;10-32 keps nuts
Garage inch:nylocks 1/4-20;nylocks 5/16;nylocks 3/8;jam nuts;tee nuts 1/4;coupling nut
Set screws:8-32 x 1/8;10-24 x 3/16;1/4-20 x 1/4;5/16 x 5/16;asst. set screws
Socket cap:#4 SHCS;#6 SHCS;#8 SHCS;#10 SHCS;1/4 SHCS;5/16 SHCS;Allen misc.
:1/4-20;1/4-20 nuts;1/4-20 washers;1/4-20 misc
stainless inch:18-8 SS 1/4;SS 10-24;SS lock washers;SS finish washers;316 marine
Inch hardware:Truss head;Oval head;Fillister;Pan head #8;Flat head #10;Round Head slotted
Washers inch:No. 6;No. 8;No. 10;1/4 split lock;5/16 star;3/8 USS;1/2 SAE
Whitworth & BA:2BA;4BA;6BA;1/4 BSW;3/8 BSW;BSF odds
Camera hardware:1/4-20 thumbscrews;3/8-16 studs;tripod adapters;cold shoe screws
Lawn mower bolts:shear pins;3/8 x 1-3/4;blade bolt 7/16;deck wheel bolts;E-clips 1/2
Elevator bolts:plow bolts;step bolts 1/4;ribbed neck;clevis bolts;stud anchors 3/8
Outlet screws:6-32 device;8-32 box;10-32 green ground;6-32 long 2";cover plate screws
#wood screws, nails and anchors
Wood screws:#6 x 3/4;#6 x 1;#6 x 1-1/4;#8 x 1-1/4";#8 x 2";#10 x 2-1/2";#12 x 3
Screws & nails:drywall 1-1/4;drywall 1-5/8;drywall 2-1/2;deck screws 3";finish nails;brads
Spax:3x16;3.5x25;4x30;4x40;4.5x50;5x60;5x80;6x100
NAILS:4d;6d;8d common;10d;16d sinkers;roofing nails;concrete nails;double headed
Wall plugs:Red plugs;Brown plugs;Yellow plugs;Blue plugs;Fischer 6;Fischer 8;Fischer 10;SX 5
Anchors:plastic anchors #8;E-Z Ancor;molly bolts;sleeve anchor;wedge anchor;Tapcon 3/16;Tapcon 1/4
Fixings:Raw plugs;Hammer fixings;Frame fixings;Spring toggles;GripIt;Masonry screws
:chipboard 3x12;chipboard 3x20;chipboard 4x16;chipboard 4x50;chipboard 5x70
Holzschrauben:3 x 30;3.5 x 35;4 x 45;4 x 60;5 x 40;5 x 100;6 x 120
Garage shelf 2:Pocket screws 1";Pocket hole 1-1/4 coarse;Pocket 1-1/4 fine;Pocket 2-1/2;Kreg plugs
Pins & tacks:panel pins;thumb tacks;upholstery tacks;carpet tacks;escutcheon pins;push pins
brad nailer:18ga 5/8;18ga 1";18ga 1-1/2;18ga 2;23ga pins;16ga 2-1/2;15 ga;crown staples
Staples:T50 1/4;T50 3/8;T50 1/2;Arrow JT21;cable staples;fence staples
Brass screws:brass #4;brass #6;brass slotted;brass cup washers;brass escutcheon;hinge screws brass
Decking:GRK 5/16 x 4;RSS;trex screws;hidden deck clips;joist hanger nails;composite plugs
Trim:trim head 1-5/8;trim head 2-1/4;finish nail 2";casing nails;nail sets;corner cleats
Cab B wood:Pan head 1/2;Pan head 5/8;Flat head 1;Euro screws;confirmat 7x50;5mm system screws
:small nails;medium nails;big nails;bent nails (reuse);masonry
Hanging:picture hooks;sawtooth hangers;D rings;picture wire;Command strips;monkey hooks;cup hooks
Hooks/eyes:screw eyes #14;screw eyes sm;cup hooks brass;L-hooks;bike hooks;ceiling hooks;shoulder hooks
Drywall:toggle anchors 1/4;WallDog;zip-its;strap toggle;drywall repair clips;6x1 coarse;laminate screws
Roof & fence:hex washer head;pole barn screws;neoprene washer;ring shank;T1-11 siding nails;hog rings
Torx wood:T10 3x25;T15 3.5x40;T20 4x35;T20 4.5x60;T25 5x90;T30 6x160
MISC SCREWS:short;medium;long;very long;mystery;reclaimed;stripped - toss?
Finishing:oval head brass;chrome cover caps;plastic caps white;plastic caps brown;mirror screws
Tek screws:self drilling #8;self drilling #10;sheet metal #6;sheet metal #8;zip screws;gutter screws
#nuts, washers, inserts, springs, pins
Nuts & Washers:M3 nuts;M4 nuts;M5 nuts;M6 nuts;M3 washers;M4 washers;M5 washers;M6 washers
Nuts:hex;nyloc;flange;wing;square;cap nuts;rivnuts;T-nuts;cage
Heat set inserts:M2 inserts;M2.5 inserts;M3x4;M3x5.7;M4 x 8.1;M5 inserts;1/4-20 insert
Springs:compression springs;extension springs;torsion springs;pen springs;spring steel;constant force
PINS:dowel 3mm;dowel 4mm;dowel 5x20;roll pins;cotter pins;R-clips;taper pins;clevis
washers:flat;split;star;fender;wave;nylon;rubber;copper;Belleville
Circlips:internal 10-20;external 10-20;E clips 3;E clips 5;snap rings;jesus clips
O-rings:AS568;3x1;5x1.5;10x2;20x2;viton;silicone;NBR 70
:rivets 1/8;rivets 5/32;rivets 3/16;washers for rivets;rivnut M5;rivnut M6;mandrels
Bearings:608;623;624ZZ;625;688;6001-2RS;6203;F695;thrust brg
Bushings etc.:oilite 1/4;bronze bushing 8mm;LM8UU;LM10UU;igus;flanged bush;spacers 5mm
Threaded inserts:brass wood inserts;E-Z LOK;helicoil M6;helicoil M8;Timesert;hammer-in tee nuts;keenserts
Cab 4 small parts:spring washers;shakeproof;penny washers;tab washers;cup washers;shims 0.1;shims 0.5
Magnets:6x2;6x3;8x3;10x2;10x5;20x3;bar magnets;countersunk magnets;weak ones
Standoffs:M2.5 brass;M3x6 M/F;M3x10 F/F;M3x15;M3x20;M3x30;nylon spacer;hex pillars
Locknuts:M3 nyloc;M4 nyloc;M5 nyloc;M6 nyloc;M8 nyloc;all metal lock;serrated flange
Spare hardware:grease nipples;ball plungers;detent balls;spring pins;thumb nuts;knurled nuts;quarter turn
:1/8 ball;3/16 ball;1/4 ball;5mm steel balls;airsoft bb;marbles
Woodruff / keys:3x3 keystock;4x4 key;woodruff #3;splined;hitch pins;lynch pins;bridge pins
Retainers:push nuts;speed nuts;J-nuts;U-nuts;starlock;Tinnerman;captive nut;pop fasteners
snaps:size 16;size 20;Dot fasteners;eyelets 3/16;grommets 1/4;grommets 3/8;setter + anvil
Rubber bits:grommets;bumpers;feet 10mm;feet 20 mm;bungs;blanking plugs;end caps;tubing slices
Hinges & latches:butt hinge;piano hinge;magnetic catch;roller catch;hasp;draw latch;barrel bolt;keepers
Cab 7:NUTS;WASHERS;SPRINGS;CLIPS;PINS;RINGS
wingnut drawer:M4 wing;M5 wing;M6 wing;1/4 wing;5/16 wing;star knobs;T-handles;clamping levers
bearing stuff:races;seals;needle rollers;skate brgs;pillow block 8;KFL08;shaft collars;rod ends M5
#hand tools
Hand tools:Screwdrivers;Pliers;Wrenches;Hammers;Hex keys;Files;Tape measures
Tool chest top:sockets 1/4 dr;sockets 3/8;sockets 1/2;ratchets;extensions;u-joints;breaker bar
PLIERS:needle nose;side cutters;linesman;slip joint;Knipex Cobra;circlip;end nippers;fencing
Bench drawer:Allen keys metric;Allen keys SAE;Torx keys;ball end;T-handle;nut drivers;bit holders
Wrenches:6-10 mm;11-15 mm;16-19 mm;20+;1/4-1/2;9/16-1;adjustable;stubby;flare nut
Screwdrivers:Phillips;Slotted;Pozidriv;JIS;precision;Wiha;stubby;impact driver;offset
Measuring:calipers;micrometers;feeler gauges;tape measure;steel rule;angle finder;laser;plumb bob
Cutting:Utility knives;Olfa blades;snips;tin snips;scissors;X-Acto;glass cutter;box cutter;razor blades
Striking:ball peen;dead blow;mallet;tack hammer;punches;cold chisel;nail set;pry bars;cat's paw
marking tools:Sharpies;carpenter pencils;scribe;centre punch;chalk line;combo square;silver pencils;Tracer
Files + rasps:needle files;flat bastard;half round;rat tail;mill file;rasps;file card;handles
Snap-on:10mm sockets (ha);swivels;crowfoot;torque adapters;spline bits;spark plug skt;magnetic trays
Precision:jewellers screwdriver;tweezers;iFixit kit;spudgers;loupe;dental picks;hemostats;pin vise
:Socket 4-9;Socket 10-14;Socket 15-19;Deep;Impact;Torx E;Bit sockets
Clamps small:C-clamps;spring clamps;F clamps;toggle clamp;hand screw;band clamp;Vise-Grip;welding magnets
electrician pouch:strippers;crimpers;Klein 11055;voltage tester;fish tape;cable knife;ferrule crimp;pinch meter
Riveting:Pop rivet gun;nose pieces;rivnut tool;snap setter;hole punch;hollow punches;leather awl
Red toolbox:Drawer 1 sockets;Drawer 2 spanners;Drawer 3 pliers;Drawer 4 hammers;Drawer 5 junk
Spanners:8/10;12/13;17/19;22/24;ring spanners;ratcheting;C spanner;pin spanner
VDE:VDE drivers;VDE pliers;insulated gloves;mains tester;terminal drivers 0.4x2.5;PlusMinus #1;PlusMinus #2
pullers:gear puller;bearing splitter;slide hammer;stud extractor;easy-outs;nut splitter;seal pick
Mechanic set:hex bit 1/4;T8-T40;Robertson #1;Robertson #2;Tri-wing;spanner bits;clutch bits;pentalobe
Household tools:small hammer;one good screwdriver;tape;level;picture kit;spare keys;torch;multi tool
Inspection:mirror;borescope;magnifier;pick-up tool;magnetic wand;headlamp;stethoscope;UV light
Painting:Brushes 1";Brushes 2";roller sleeves;scrapers;putty knives;caulk gun nozzles;pail hooks;edger
Masonry:pointing trowel;line blocks;jointer;float;bolster;brick chisel;tile spacers 2mm;tile spacers 3;levelling clips
#drill bits, taps, cutting tools
Drill bits:1-3 mm;3.5-5;5.5-8;8.5-10;11-13;masonry;brad point;spade
DRILLS:1/16;3/32;1/8;5/32;3/16;1/4;5/16;3/8;1/2
HSS:1.0;1.5;2.0;2.5;3.0;3.3;4.2;5.0;6.8
Taps & dies:M3 taps;M4 taps;M5 taps;M6 taps;M8 taps;dies;tap wrench;die stock;tapping fluid
Tap drawer:1/4-20 tap;10-24 tap;8-32 tap;6-32 tap;1/8 NPT;1/4 NPT;bottoming;spiral point
:Forstner 15;Forstner 20;Forstner 25;Forstner 35;hole saws;arbors;pilot bits
Hole making:step bits;countersinks;hole saw 19-32;hole saw 35-68;glass & tile;core bits;auger bits;annular cutters
SDS:SDS 5;SDS 6;SDS 8;SDS 10;SDS 12;SDS-Max;chisels SDS;point SDS;adapter
Number drills:#1-#20;#21-#40;#41-#60;#61-#80;letter A-M;letter N-Z;index empty
End mills:1/8 2FL;1/8 ball;1/4 4FL;3/8 rougher;1/2 carbide;downcut;compression;V-bits 60;V-bit 90
PCB bits:0.3 mm;0.5 mm;0.8 mm;1.0;1.2;3.175 shank;V engraving 30deg;corn bits;fishtail
Router bits:roundover 1/8;roundover 1/4;cove;chamfer 45;flush trim;rabbet;dovetail 14;ogee;straight 1/2
Reamers:3H7;4H7;5H7;6H7;8 H7;adjustable;taper pin reamer;chucking 1/4;.251 over
countersinks:82 deg;90 deg;zero flute;6 flute;Weldon;back spotface;stop collars
Lathe bits:HSS blanks;CCMT;DCMT;TNMG;parting blades;boring bars;threading 60;brazed;grooving
Cobalt/carbide:cobalt 135;carbide drills;TiN;stub drills;aircraft bits 6";left hand drills;spot drill
Bits hex shank:PH1;PH2;PH3;PZ1;PZ2;T15;T20;T25;SQ2
Saw stuff:hacksaw 18T;hacksaw 24T;coping saw;fret saw #5;junior hacksaw;jig blades wood;jig blades metal;bandsaw 1/4
Dull - sharpen:dull drills;dull end mills;chipped;resharpened;drill gauge;diamond wheels;tool grinder jig
Wood bits:spade 1/2;spade 3/4;spade 1";auger 18 mm;brad pt 5;brad pt 8;self feed;plug cutter 3/8;tapered drill
cab w/ taps:pilot drills;plug taps;taper taps;thread files;thread gauges;screw extractors;damaged taps;UNC set;UNF set
Glass/tile:diamond 6mm;diamond 8mm;spear pt;tile hole 35;cooling wax;suction guide
Burrs:carbide burr ball;tree shape;cylinder;flame;diamond burr 3mm;deburr blades;Noga;swivel
long bits:12" bits;18" flex bit;installer bit;bellhanger;extension 6";right angle;nut setters 1/4;nut setters 5/16
#power tool accessories and abrasives
Sandpaper:60;80;120;180;240;320;400;600;1000+
SANDING:5" discs 80;5" discs 120;5" discs 220;delta pads;belts 3x21;sponges;Mirka mesh;interface pad
Dremel:cutoff wheels;EZ-Lock;sanding drums;polishing;collets;engraving bits;grinding stones;brushes;mandrel 402
Festool:125 P80;125 P120;125 P180;Granat;Rotex pads;Domino 5;Domino 8;bags CT;plugs
Grinder:4.5" cut 1mm;4-1/2 grinding;flap disc 40;flap disc 80;wire cup;diamond blade;flange nut;spanner;guards
Multitool blades:plunge wood;plunge bimetal;segment;scraper;grout removal;carbide 34mm;sanding fingers;adapters
jigsaw:T101B;T144D;T118A;T127D;U shank;laminate;scroll;long 6"
Recip saw:demolition 9";pruning;metal 14T;metal 24T;carbide;plaster;bi-metal asst
Makita 18V:batteries;charger;bit set;drill chuck;belt clip;brushes CB-440;side handle;depth stop
Milwaukee:M12 bats;M18 bats;Shockwave bits;Hole Dozer;Packout feet;blades;collets
Polishing:buffing wheels;tripoli;white rouge;Dico;green compound;Scotch-Brite red;Scotchbrite grey;felt bobs
Circular blades:160x20;165 24T;190 40T;216 60T;7-1/4 framing;10" combo;dado stack;reducer rings;riving knife
:grit 40-80;grit 100-150;grit 180-240;grit 320-400;wet/dry 800-3000;micro mesh;Trizact;steel wool 0000
Shop vac:1-1/4 hose;2-1/2 adapters;crevice tool;filters HEPA;foam sleeve;bags;dust port 38;blast gate;reducers
Roloc:2" coarse;2" medium;2" fine;3" surface;backing pad;bristle disc yellow;cookies;wool pads
router acc.:collet 6;collet 8;collet 1/4;collet 1/2;guide bushings;template bearings;edge guide;base plates;allen + spanner
Impact stuff:impact bits;impact sockets;nut runners;torsion holder;1/4 to 1/2 adapt;60mm PH2;hex ext.
Sharpening:diamond 400;diamond 1000;water stone;strop;honing guide;slurry stone;ceramic rod;leather wheel;Tormek
Spindle/drum:sleeves 13;sleeves 26;sleeves 38 mm;drum clips;hook loop roll;PSA discs 9";graphite pad
compressor:blow gun;tyre inflator;couplers 1/4;Euro coupler;PCL;air hose fittings;regulator;oiler;water trap
Old grinder parts:carbon brushes;switches;cords;armature;gears;bearings 6200;grease;housing scr.
Wire brushes:brass;steel;nylon abrasive;cup knotted;end brush;tube brush;tooth brushes
drill press:chuck key;belts;quill stop;mortise bits;drum kit;fly cutter;table insert;vise jaws;MT2 drift
Bosch acc:Bosch blades;Bosch bits blue;X-Lock 125;Starlock;L-Boxx inserts;dust cap;Expert paper
Nail guns:o-ring kit;no-mar tips;air tool oil;driver blade;Paslode cells;gas fuel;hex key 4;goggles
#machining and metalwork
Machinist chest:Mikes 0-1;Mikes 1-2;DTI;Indicators;V blocks;1-2-3 blocks;Parallels;Gage pins;Edge finder
MILL:ER16;ER20;ER25;ER32;R8 collets;drawbar;T-nut set;step blocks;strap clamps
ER collets:1-3;4-6;7-10;11-13;14-20;nuts;spanners;stop screws
Lathe:3 jaw;4 jaw;soft jaws;live centre;dead centre;steady rest;change gears;tool holders QCTP;knurler
Carbide inserts:CNMG 432;WNMG;APKT 1604;SEKT;RPMT;MGMN 200;16ER AG60;TCMT 110204;Torx for inserts
Metal stock:brass rod;alu flat;alu round;mild steel bar;silver steel;sheet offcuts;copper;bronze;titanium bits
Welding:tips 0.6;tips 0.8;nozzles;diffuser;tungsten 1.6;tungsten 2.4;filler ER70S;filler 4043;gas lens
TIG drawer:Cups #5;Cups #7;Collets;Collet bodies;Back caps;2% lanth.;Ceriated;tungsten sharpener;stubs
MIG:contact tip .023;contact tip .030;contact tip .035;shroud;anti-spatter;liner;drive rolls;earth clamp;flux core
Layout:scribers;layout dye;hermaphrodite;dividers;surface gauge;sine bar;transfer punches;stamps A-Z;stamps 0-9
Sheet metal:Clecos;Cleco pliers;aviation snips;hand seamer;dimple dies;flaring;rivets solid;bucking bar;edge roller
Metrology:gauge blocks;ring gauge;bore gauge;telescopic gages;go/no-go;surface plate wipes;0.01 dial;test bars
Foundry:crucible;flux borax;graphite moulds;sprue;petrobond;plaster;slag;ingots AL;ingots Zn
Casting & forge:tongs;hot cut hardy;swage;anvil tools;coal;forge brick;kaowool
Bench vise:soft jaws alu;magnetic jaws;fibre jaws;vise stops;v-jaw;spare screwes;handle caps
Knife making:O1 blanks;1095;pin stock 1/8;mosaic pins;micarta;G10;kydex;plunge jig;belts 2x72
:6061;7075;1018;4140;303 SS;316L;delrin;PTFE;UHMW
Keyed/broach:broach 3;broach 4;bushings;shims;5/32 key;slotting;cutter arbor 22;slitting saws
CNC spares:drag chain;couplers 5x8;limit switch;spindle brushes;belts GT2;ball nut;wipers;coolant nozzles;endstops
Threading:threading dies M;dies UNC;dies BSP;die holder;chasers;thread wires;pitch gauge 55;pitch gauge 60
drill chucks:Jacobs 34;keyless;B16;MT1;MT2;MT3;sleeves;tang drift;key K3
jeweler:silver wire;bezel;jump rings;saw blades 4/0;pickle;flux;pumice;ring mandrel;gravers
Coolant & oils:cutting oil;Tap Magic;way oil;rust inhibitor;WD-40;kerosene;chalk;layout remover
CNC tooling cab:TTS holders;BT30;pull studs;probes;tool setter;facemill;shell mill;fly cutter;wax sticks
Tool steel:HSS 1/4 sq;HSS 3/8 sq;HSS 1/2;form tools;ground blanks;stellite;cut-off blade T;radius tool
#woodworking
Woodshop:Chisels;Planes;Saws;Clamps;Dowels;Biscuits;Glue;Pencils
Joinery:dowels 6mm;dowels 8mm;dowels 10mm;dowel centers;biscuits #0;biscuits #10;biscuits #20;dominos
Cabinet hardware:Hinges;Knobs;Pulls;Shelf pins 5mm;Shelf pins 1/4;Drawer slides;Bumpers;Catches
Blum:hinge 110;hinge 170;mounting plates 0;plates 3mm;Blumotion;Tandem clips;dowel inserts;cover caps
carving:gouges;V tool;skew;palm chisels;knives;hook knife;strops;gloves;blanks basswood
Turning:pen blanks;pen kits;bushings;mandrel;spur drive;bottle stoppers;friction polish;CA thin;pepper mill mechs
KNOBS & PULLS:brass knobs;black pulls 96;pulls 128;porcelain;back plates;knob screws 1";breakaway scr.
Finishing:shellac flakes;tung oil;Danish oil;wax;stain walnut;poly;tack cloth;foam brushes;rags
Planes:No. 4 iron;No. 5;block plane;chipbreakers;lever caps;totes;shoulder;router plane cutters;spokeshave
Shaker peg stuff:shaker pegs;toy wheels;axles;screw buttons;wood plugs 3/8;wood plugs 1/2;split balls;dowel rod
:walnut;maple;oak;cherry;padauk;ebony scraps;veneer;inlay strips
Jigs:Kreg jig;dowel jig;hinge jig;shelf pin jig;stop blocks;T-track;T-bolts;star knobs;hold downs
bench dogs:19mm dogs;20 mm dogs;3/4 dogs;holdfasts;planing stop;bench cookies;vise pads;pegs
Assembly:corner braces;angle brackets;mending plates;T plates;table clips;figure 8;Z clips;pocket plugs
IKEA leftovers:cam locks;cam bolts;wood dowel;allen key;118331;shelf supports;cover plugs;felt pads;spare feet
Marking gauge etc.:marking gauge;wheel gauge;bevel;dovetail marker;Incra rule;knife;awl;story sticks;winding stix
Scroll saw:#2;#5;#7;#9;spiral;puzzle blade;pinned;crown tooth;patterns
Boxes:box hinges;hasps;corners brass;quadrant hinge;ring pulls;jewelry box feet;felt;lid stay;locks + key
Furniture repair:casters;glides;tenon pegs;hide glue;clamps small;wood filler;touch up pens;webbing;coil springs
Japan tools:Kumiko;Ryoba blade;Dozuki;Kiri;sumitsubo ink;plane hammer;genno
router table:insert rings;featherboards;push sticks;fence knobs;dust shroud;shims;starter pin;lift crank
Bandsaw:1/8 x 14tpi;1/4 6tpi;3/8 4 tpi;1/2 3tpi;tires;guides;thrust bearing;tension gauge
wood glue & co:Titebond II;Titebond III;hot glue;epoxy 5min;CA gel;activator;syringes;glue brush;wax paper
Guitar building:fret wire;tuners;nuts bone;binding;pickups;pots 500k;string trees;ferrules;truss rod
Plywood edges:edge band white;edge band birch;edge band maple;trimmer;iron;T-molding;screw caps self adh.
#electronics passives
Resistors:1-10R;11-100R;120-1k;1k2-10k;12k-100k;120k-1M;1M+;power R;networks
RESISTORS 1/4W:10;100;220;330;470;1K;4.7K;10K;100K
Capacitors:10pF-100pF;100pF-1nF;1nF-10nF;10nF-100nF;100nF;1uF;10uF;100uF;1000uF
SMD:0402;0603;0805;1206;1210;2512;SOT-23;SMA;tantalum A
0603 R:0R;22R;100R;1k;2k2;4k7;10k;47k;100k
Caps ceramic:22pF;47pF;220pF;1n;4n7;22n;47n;100n X7R;1u X5R
Electrolytic:4.7uF 50V;22uF 25V;47uF;220uF 16V;330uF 35V;470uF;2200uF;4700uF 63V;snap-in
:1R;10R;47R;150R;560R;680R;1.5k;3.3k;6.8k
Passives cab:Resistors TH;Resistors SMD;Caps TH;Caps SMD;Inductors;Crystals;Pots;Fuses;Ferrites
Pots & trimmers:1k lin;10k lin;10k log;100k A;1M;trimmer 10k;3296W;knobs 6mm;sliders
Inductors:10uH;22uH;47uH;100uH;470uH;1mH;toroids;ferrite beads;CM chokes
crystals:32.768k;4 MHz;8MHz;11.0592;12 MHz;16MHz;20MHz;25 MHz;resonators
Film caps:10nF 100V;47n 250V;0.1uF 630V;0.22uF;0.47uF;1uF MKT;2.2uF MKP;X2 275VAC;Y caps
Wirewound:0.1R 5W;0.22R 5W;0.47R;1R 10W;4R7;8R dummy;50W alu;shunts;NTC 5D-9
E12 series:1.0-2.2;2.7-5.6;6.8-8.2;decades 1k;decades 10k;decades 100k
Metal film 1%:100R-910R;1K-9K1;10K-91K;100K-910K;1M-10M
Fuses electronics:5x20 1A;5x20 2A slow;5x20 5A;5x20 10A;PTC 500mA;PTC 1.1A;holders;clips;nano fuse
Tants & polymer:10u/16V;47u/10V;100u/6.3V;220u poly;330u;OS-CON;supercaps 1F;5.5V 0.33F
varistor etc.:MOV 14D471;MOV 7D;GDT;TVS SMBJ;NTC 10k;PTC;LDR;thermistor 100k;spark gap
SMD book overflow:0805 caps;0805 res;0603 caps;1206 res;MELF;arrays 4x10k;loose - unknown;cut tape
Old radio parts:mica caps;variable cap;tubes;tube sockets;IF cans;germanium;coils;output xfmr;knobs
Transformers:6V;9V;12V 1A;24V ct;audio 600:600;pulse;flyback;current xfmr;ferrite core E20
C 0805:10p;18p;33p;100p;470p;1n0;10n;2u2;4u7
:Resistor kit;Cap kit;Diode kit;LED kit;Transistor kit;misc kit
Audio xover:3.3uF bipolar;6.8uF;0.33 mH;L-pad 8 ohm;air core;terminal cups;damping;bananna plugs
#semiconductors and ICs
Transistors:2N2222;2N3904;2N3906;BC547;BC557;BC337;TIP120;TIP31C;BD139
DIODES:1N4148;1N4007;1N5819;1N5408;Zener 3V3;Zener 5V1;Zener 12V;bridge rect.;Schottky SMD
ICs:74HC;CD4000;Op amps;Regulators;Comparators;Timers;Drivers;ADC/DAC;EEPROM
Regulators:7805;7812;7905;7912;LM317;LM337;AMS1117-3.3;AMS1117-5.0;LD1117
MOSFETs:IRFZ44N;IRLZ44N;IRF520;IRF9540;2N7000;BS170;AO3400;AO3401;IRF3205
74 series:74HC00;74HC04;74HC14;74HC74;74HC138;74HC165;74HC595;74LS245;74HCT125
CMOS 4000:4001;4011;4013;4017;4051;4060;4066;4093;40106
Op-amps:LM358;LM324;TL072;TL074;NE5532;OPA2134;LM741;MCP6002;INA125
:NE555;LM393;LM339;LM386;ULN2003;L293D;PC817;MOC3021;MAX232
LEDs:3mm red;3mm green;5mm white;5 mm blue;yellow;RGB;IR 940nm;UV;SMD 0805 LEDs
opto:4N35;6N137;TCRT5000;photodiodes;IR receivers TSOP;fototransistor;laser diodes;7-seg;bargraph
Voltage refs + misc:TL431;LM336;LM4040;REF02;LM35;TMP36;DS18B20;AD590
Drivers:A4988;DRV8825;TMC2209;TB6612;L298N;ULN2803;TC4420;IR2110;MAX7219
Memory/logic:24C32;24LC256;W25Q64;27C256;6264;GAL16V8;ATtiny13;PCF8574;MCP23017
Power semis:IGBT;TRIAC BT136;SCR;BTA16;Darlingtons;TO-3 2N3055;heatsinks TO-220;mica pads;thermal paste
SOT-23 bin:MMBT3904;MMBT3906;BSS138;2N7002;BAT54;BAV99;SI2301;ESD array
buck/boost chips:LM2596;MT3608;XL6009;TPS5430;MP1584;TP4056;MC34063;LT3080;FP6291
Audio IC:TDA2030;TDA7297;LM3886;PAM8403;TPA3116;PT2399;CD4046;SSM2164;CEM3340
IC sockets:DIP-8;DIP-14;DIP-16;DIP-20;DIP-28;DIP-40;ZIF;PLCC;adapters SOIC
JFET/RF:J201;2N5457;MPF102;BF245;NE602;BFR93;varicaps;MMIC;SA612
Vintage chips:Z80;6502;8051;68000;SID 6581;AY-3-8910;EPROMs;DRAM 4164;ULA
Silicon misc:tested;untested;pulled;fakes?;new old stock;unknown TO-92;unknown TO-220;dead
SMD ICs:SOIC-8;TSSOP;QFN;QFP-32;SOT-223;SOT-89;DPAK;BGA scraps;reels
Germanium etc.:OC71;AC128;NKT275;1N34A;OA91;tunnel diode
display chips:HT1621;TM1637;ICL7107;4511;4026;LM3914;WS2811;SK6812;APA102
#connectors, cables, wire
Connectors:JST-XH;JST-PH;JST-SM;Dupont;Molex KK;XT60;XT30;Barrel jacks;Screw terminals
CABLES:USB-A;USB-C;Micro USB;Mini USB;Lightning;HDMI;DisplayPort;VGA;Aux
Wire:22 AWG solid;22 AWG strand;24 AWG;26 AWG;28AWG silicone;18 AWG;14 AWG;30 AWG wrap;bell wire
Crimps:ring red;ring blue;ring yellow;spades;butt splice;bullets;ferrules 0.5;ferrules 1.5;ferrules 2.5
JST XH 2.54:2 pin;3 pin;4 pin;5 pin;6 pin;crimp pins;male headers;prewired
Headers:male 1x40;female 1x40;2x20;right angle;stacking;1.27 mm;jumpers;IDC 10;pin strips round
Terminals:Wago 221-412;Wago 221-413;Wago 221-415;Wago 222;push-in;din rail;Euro strip 10A;gel splice
Coax/RF:SMA male;SMA fem;BNC;F-type;N conn.;PL-259;RG58;RG174;u.FL pigtails
Audio plugs:3.5 mm TRS;1/4" jacks;XLR male;XLR female;RCA;Speakon;DIN 5;banana plugs;2.5mm
Jumper wires:M-M;M-F;F-F;10cm;20 cm;30cm;breadboard U wires;croc leads;test hooks
Heat shrink:1.5mm;2 mm;3 mm;5mm;8 mm;12mm;20mm+;3:1 adhesive;clear
cable management:zip ties 100;zip ties 200;zip ties 300;velcro;spiral wrap;braided sleeve;P-clips;adhesive mounts;cable glands PG7
Hookup wire:red;black;blue;yellow;green;white;brown;orange;grey
D-sub:DB9 M;DB9 F;DB15;DB25;hoods;jackscrews;crimp contacts;VGA HD15;gender changer
Power plugs:IEC C13;IEC C7;IEC C14 inlet;5.5x2.1;5.5x2.5;Anderson SB50;Powerpole 30A;Neutrik;schuko
:USB C 1m;USB C 2m;USB C short;USB A-B;USB extension;OTG;magnetic tips
Data:Cat5e;Cat6;RJ45 plugs;RJ45 boots;RJ11;keystones;couplers;patch 0.5m;patch 2 m
Automotive conn.:Deutsch DT 2;Deutsch DT 4;Weatherpack;Superseal;MQS;spade 6.3;fuse taps;Posi-lock
Ribbon & flat:FFC 0.5;FFC 1.0;ribbon 10w;ribbon 16w;ribbon rainbow;FPC adaptor;ZIF 24p
AV cables:optical;component;SCART;S-video;HDMI micro;HDMI mini;DP-DVI;coax tv;speaker wire
Aviation / panel:GX12-3;GX12-4;GX16-5;M12 4p;M8 3p;panel USB;panel jack;bulkhead
Switches:toggle;rocker;tactile 6x6;slide SPDT;micro switch;push button 12 mm;DIP sw;rotary 12p;E-stop
magnet wire:0.1;0.2;0.3;0.5;0.8;1.0 mm;litz;nichrome;kanthal
Cable box attic:chargers;adapters;long ones;weird;duplicates;Apple;old Nokia;no idea
Molex etc.:Mini-Fit Jr;Micro-Fit 3.0;KK 254;Picoblade;SATA pwr;4p LP4;extraction tool;PCIe 6+2
#microcontrollers, modules, sensors
Arduino:Uno;Nano;Mega;Pro Mini;Leonardo;Shields;clones CH340;Proto shield;ISP
Dev boards:ESP32;ESP8266;ESP32-CAM;Pico;Pico W;STM32 Blue Pill;Teensy 4.0;micro:bit;ATtiny85
SENSORS:DHT22;BME280;HC-SR04;PIR;MPU6050;BH1750;DS18B20;Hall;Soil moisture
Raspberry Pi:Pi 3B+;Pi 4 4GB;Pi 5;Pi Zero 2 W;camera v2;SD cards;HATs;cases;PoE
Modules:Relays;Buck converters;Level shifters;OLED 0.96;LCD 1602;RTC DS3231;SD reader;Keypads;Joysticks
Radio modules:nRF24L01;HC-05;HC-12;LoRa SX1278;RFM69;433MHz;CC1101;Zigbee CC2652;antennas
Displays:OLED 1.3;TFT 1.8;TFT 2.4 touch;e-paper 2.9";Nokia 5110;MAX7219 matrix;Nextion;HDMI 5";ILI9341
ESP stuff:D1 mini;NodeMCU;ESP-01;ESP32-S3;ESP32-C3;WROOM bare;programmer;M5Stack;Atom Lite
Motion:accelerometers;gyro;compass HMC5883;GPS NEO-6M;encoders;tilt sw;vibration;load cells;HX711
gas & air:MQ-2;MQ-135;CCS811;SCD41;PMS5003;SGP30;barometer;wind;rain sensor
:VL53L0X;TCS34725;APDS9960;ADXL345;INA219;ACS712;MAX6675;ADS1115;PN532
LED strips:WS2812B 60/m;WS2812B 144;SK6812 RGBW;COB;5050;controllers;diffusers;clips;corner conn.
Smart home:Sonoff;Shelly 1;Shelly Plus;Tasmota;door sensors;Zigbee buttons;ESPHome projects;IR blaster;hub
Adafruit:Feather M0;Trinket;QT Py;STEMMA QT cables;NeoPixel ring;Circuit Playground;Featherwings
Grove kit:Grove LED;Grove button;Grove buzzer;Grove light;Grove cables;base shield
Relays + SSR:1 ch;2 ch;4ch;8 channel;SSR-25DA;SSR 40;latching;reed;12V auto
RFID/NFC:RC522;NTAG213;NTAG215;key fobs;cards;stickers;EM4100;antenna coil
motors small:servo SG90;MG996R;28BYJ-48;N20;TT motor;vibration mtr;pump 5V;solenoid 12V;fans 5V
Sound:piezo;buzzer active;DFPlayer;MAX98357;INMP441;electret mic;8ohm speakers;3W spk;transducers
Programmers:USBasp;ST-Link;J-Link;FTDI 3V3;CP2102;CH341A;SOIC clip;pogo pins;logic analyzer
Breadboarding:breadboards 400;breadboards 830;mini 170;jumpers;power module;perfboard;stripboard;proto PCBs;wire kit
FPGA/other:iCE40;Tang Nano;Arty;CPLD;BeagleBone;Jetson;Orange Pi;Particle;Launchpad MSP430
Dead or dodgy:fried;to test;no bootloader;missing pins;spare chips
Keyboard build:MX Brown;MX Red;Gateron;Kailh sockets;keycaps;stabilisers;Pro Micro;diodes;foam
Input:rotary enc.;pots;touch TTP223;capacitive;limit switches;key matrix;arcade buttons;foot pedal;joystick
#batteries, chargers, power
Batteries:AA;AAA;C;D;9V;CR2032;CR2025;LR44;18650
BATTERY:AA rechargeable;AAA rechargeable;AA alkaline;AAA alkaline;lithium AA;dead - recycle
Coin cells:CR1220;CR1616;CR1632;CR2016;CR2032;CR2430;CR2450;LR41;SR626SW
Li-ion:18650 new;18650 used;21700;14500;16340;26650;holders;BMS 3S;nickel strip
LiPo:1S;2S;3S 2200;4S 1500;6S;safe bags;balance leads;checkers;storage charged
Chargers:phone;laptop;camera;drill;Eneloop;watch;Qi pad;multi USB;car 12V
Power supplies:5V 2A;5V 3A;9V 1A;12V 1A;12V 2A;12V 5A;19V;24V 3A;misc bricks
Wall warts:3.3V;4.5V;6 V;7.5V;9V AC;15V;18V;unknown polarity;universal
Eneloop:charged AA;empty AA;charged AAA;empty AAA;spacers C;spacers D
Solar:MC4 male;MC4 fem.;charge controller;PWM 10A;panel clamps;10W panel;fuse 15A;busbar;crimper
:AA;AAA;9V;button;odd
Hearing aid:size 10;size 13;size 312;size 675;brushes;domes;wax guards
Power bits:holders AA x4;holders AAA;9V clips;DC jacks;step down;UPS boards;power banks;USB meter;load tester
Camera batteries:NP-FW50;NP-FZ100;LP-E6;LP-E17;EN-EL15;GoPro;chargers;terminal caps;CR123A
UPS + lead acid:12V 7Ah;12V 9Ah;6V 4.5Ah;faston tabs;trickle charger;12V 1.2Ah alarm;acid neutral.
Mains adapters:EU plug;UK plug;US plug;Aus plug;figure 8 leads;cloverleaf;timers;extension;surge
Meanwell:LRS-50-12;LRS-150-24;RS-15-5;HDR-30-24;IRM-03;brackets;terminal covers
Watch cells:364;371;377;379;395;399;case opener;gaskets;spring bars
battery tab stuff:spot weld nickel 0.15;copper strip;kapton;fish paper;shrink 18650;insulator rings;cell spacers;BMS 10S;BMS 13S
drill batteries:DeWalt 20V;Ryobi One+;Bosch 12V;Makita BL1850;Einhell;dead packs;adapters;parts from packs
Torch drawer:headlamps;mag light;keyring torch;bulbs krypton;18650 flashlight;diffusers;red filter
Generators:spark plug;fuel stabiliser;30A plug;L14-30;transfer cord;oil;funnel;CO alarm
toys & remotes batt:AAAA;A23 12V;A27;N;CR2;4LR44;AG3;AG13;little screwdriver
Inverter shelf:fuses ANL;Class T;lugs M8 35mm2;lugs 25mm2;shunt 500A;heatshrink big;cable 2/0;breaker 100A
Power tool chargers:10.8V;14.4V NiCd;18V;36V;40V max;fuse for charger;wall mounts
#soldering and lab supplies
Soldering:Solder 60/40;Lead free;Flux pen;Wick;Tips;Sponges;Brass wool;Desolder pump;Paste
TIPS:T12-K;T12-BC2;T12-ILS;T12-D24;900M-B;900M-I;TS100;C245;Weller ETA
Solder supplies:0.5 mm Sn63;0.8 mm;1.0 mm;silver solder;Chipquik;tip tinner;isopropyl;kimwipes;helping hands
Electronics bench:multimeter leads;scope probes;grabbers;alligator clips;tweezers ESD;wrist straps;PCB holder;fuses 10A HRC
Hot air:nozzles;stencils;paste Sn42Bi58;kapton 10mm;kapton 25;polyimide dots;heat pad;preheater
Test gear:probes x10;BNC cables;50R terminators;banana leads;SMD tweezers;LCR;thermocouple K;current clamp;fuse spares
LAB:Pipette tips 10uL;Tips 200;Tips 1000;Eppendorf 1.5;PCR tubes;Falcon 15;Falcon 50;Parafilm;Gloves
glassware:beakers 50;beakers 250;flasks;graduated cyl.;test tubes;stoppers;watch glass;funnels;condenser clips
Microscopy:slides;cover slips;immersion oil;lens paper;stains;petri dishes;Pasteur pipettes;bulbs;labels cryo
Chem consumables:pH strips;filter paper;weigh boats;spatulas;stir bars;syringes 10ml;needles blunt;septa;vials
Syringe fittings:Luer lock;Luer slip;3-way stopcock;0.22um filters;0.45 filter;caps;14G;18G;21G
PCB making:copper clad SS;copper clad DS;ferric chloride;toner paper;UV mask;drill 0.8;rivets 0.9;tin plating;etch tank clips
PCBs:my boards v1;my boards v2;rejects;JLC extras;adapters SOP;panels;stencil steel;test coupons
ESD safe:pink bags;black foam;shielding bags 4x6;shielding 8x10;heel straps;finger cots;IC tubes;desiccant
Coatings:conformal;flux remover;contact cleaner;UV glue;solder mask green;thermal epoxy;paste MX-4;pads 1mm
:magnifier;lamp bulb;tip cleaner;iron spare;heat gun;third hand clips
Safety lab:goggles;nitrile S;nitrile M;nitrile L;face shield;spill kit;eye wash;masks FFP2;ear plugs
Scope drawer:probe tips;ground springs;ext. attenuators;calibration;manuals;LA clips;USB stick;trimmer tool
Rework:BGA balls 0.5;BGA 0.6;flux NC-559;wire 0.1 enam.;jumper 30AWG;scalpel #11;fibre pen;low melt;braid 2mm
Physics class:lenses;prisms;magnets U;iron filings;weights 50g;pulleys;stopwatches;spring 25N/m;tuning forks
Bio room B:swabs;loops 1uL;loops 10 uL;agar;antibiotics;tape autoclave;forceps;scalpels;markers
Calibration:weights;buffer pH 4;buffer pH 7;buffer pH10;cond. std;thermometers;certs;ref. resistor
solder wire etc:Kester 44;MG Chem;Stannol;Loctite 0.38;bar;flux core AL;rosin;tip activator
Weller:tips XNT;tips LT;iron holder;sponge WSP;barrel nut;sleeve;heating element;sensor
Hakko spares:element A1321;nozzles FM;filters;pads;tip 2.4D;tip K;tip chisel lg;tip conical
#3D printing parts and spares
3D printer stuff:Nozzles;Belts;Bearings;Hotend;Fans;PTFE tube;Thermistors;Heaters;Bed springs
Nozzles:0.2;0.4 brass;0.4 hardened;0.6;0.8;1.0;CHT 0.4;ruby;clogged
Bambu:0.2 mm nozzle;0.4 mm nozzle;0.6 mm;0.8 HF;PTFE;Cutter blades;Wipers;AMS parts;Grease
Filament samples:PLA;PETG;ABS;ASA;TPU 95A;Nylon;PC;Silk;Wood fill
Printer spares:silicone socks;heatbreak;extruder gears;idler;couplers PC4-M6;PC4-M10;hotend screws;fan 4010;fan 5015
Prusa MK3:PINDA;textile;PEI sheets;heatbed cable;Einsy;Nozzle E3D V6;belts;zip ties;filament sensor
Ender 3:springs yellow;Capricorn;BLTouch;V-wheels;eccentric nuts;SKR mini;Z coupler;CR-10 fan;glass clips
Voron:linear rail grease;MGN9;MGN12;Gates 6mm;pulleys 20T;idlers F695;heatset M3;Stealthburner;Clockwork 2
RESIN:FEP film;nitrile gloves;filters;IPA;funnels;scrapers;paper towels;screen protector;cured bits
Post processing:flush cutters;deburr tool;needle files;sandpapper;filler primer;magnets;inserts;glue;airbrush tips
Motion bits:GT2 belt;pulley 16T;pulley 20T;leadscrew T8;brass nut;LM8UU;rods 8mm;NEMA17;dampers
Filament care:desiccant;humidity cards;clips;vac bags;spool adapters;dryer parts;end caps;swatches;silica beads
:test prints;failed prints;supports;prototypes;keep;recycle PLA;recycle PETG
Hotends:V6;Volcano;Dragon;Revo 0.4;Revo 0.6;Rapido;heater 24V 40W;heater 50W;thermistor 104NT
Boards & wires:TMC2209;mainboard;toolhead PCB;CAN;endstops;bed thermistor;SSR;LED bar;cable chain
Multi color:AMS lite;buffer;PTFE 2.5 ID;Y splitter;desiccant pods;first stage feeder;tube cutter;purge bucket;hub
gridfinity:bases 1x1;bases 2x2;bins 1x1x3;bins 2x1x6;lids;magnets 6x2;baseplates;labels blank;misc bins
Build plates:Textured PEI;Smooth PEI;Cool plate;Engineering;G10;glue stick;IPA wipes;alignment pins;stickers
Finished parts:knobs;brackets;hooks;feet;adapters;vase;benchies;gears;clips
Colors:white;black;grey;red;orange;yellow;green;blue;clear
Sparepart X1C:carbon filter;hotend fan;aux fan;belt tensioner;lead screw grease;lidar;door latch;chamber cam;unclog needles
Cleaning:cold pull nylon;needles 0.35;brass brush;cotton swabs;lube Super;608 oil;lint free;acetone;tack rag
Keychain orders:rings;blanks;packed;to ship;bags 5x7;cards;stickers;bubble mailers
TPU + flex:feet TPU 95A;gaskets;bumpers;belts printed;phone case;85A;vase wheel tyres
printer screws & co:M3x8;M3x12;M3 T-nut;M4 T-nut;washers M3;allen 2.0;allen 2.5;nozzle wrench;thread lock
#computer parts and networking
PC parts:RAM;SSD;CPU;GPU brackets;fans;standoffs;SATA cables;thermal paste;case screws
RAM:DDR2;DDR3 4GB;DDR3 8GB;DDR4 8GB;DDR4 16GB;DDR5;SO-DIMM;ECC;bad?
Storage:2.5" SSD;3.5" HDD;M.2 NVMe;M.2 SATA;IDE drives;enclosures;caddies;wiped;TO WIPE
USB sticks:4-8GB;16GB;32 GB;64GB;bootable;Ventoy;SD cards;micro SD;card readers
Network:Patch Cat6 1m;Patch 3m;Patch 5m;switches;SFP+;access points;PoE injectors;crimp tool;tester
SFP/fiber:SFP 1G SX;SFP+ 10G SR;LC-LC 1m;LC-LC 3m;SC-LC;OM3;DAC 1m;DAC 3 m;dust caps
IT room rack 2:cage nuts;M6 rack bolts;blanking 1U;PDU cords;rails;KVM;console cables;asset tags;velcro
Adapters:DP to HDMI;USB-C to HDMI;USB-C ethernet;VGA-HDMI;DVI;mini DP;USB hub;TB3 dock;SATA-USB
Laptop:Thinkpad chargers;Dell chargers;HP chargers;Macbook;keyboards;screens;hinges;webcams;batteries
Screws computer:6-32 case;M3 drive;M2 NVMe;fan screws;brass standoffs;thumbscrews;laptop M2.5;rubber mounts
Cooling:120mm fans;140 mm;92mm;40 mm;AM4 bracket;LGA1700 kit;pads 0.5mm;Noctua clips;fan splitters
mice & KB:mouse;mouse feet;dongles Logitech;receivers;keycaps;wrist rest;PS/2;Bluetooth dongle;KVM cable
Old tech:floppies;Zip disks;PCMCIA;ISA cards;IDE ribbon;Molex;serial cards;SCSI term.;Pentium
CPUs:LGA1151;LGA1155;AM4;AM3;Xeon;bent pins;coolers;delid stuff
PCIe cards:GPU;NIC;Wifi;HBA;USB 3.0;sound;capture;riser;low profile brkts
Home lab:NUC;mini PCs;Pi cluster;UPS cables;IPMI;spare PSU;SSD trays;labels;docs
WiFi & phone:antennas RP-SMA;pigtails;mesh node;old router;modem;DECT;SIM tools;SIM cards;VoIP
Gaming:PS5 pads;Xbox pads;Joy-Con sticks;Switch carts;HDMI 2.1;headset;thumb grips;batterys AA;dock
Power cords:C13 1.8m;C13 0.5m;C19;C5;C7;Y-split;24-pin ext;PCIe cables;modular Corsair
Printer (paper):toner BK;toner C;toner M;toner Y;ink 903;drum;labels;USB B;fuser
IT Helpdesk:loaner phones;Yubikeys;headsets;Webcams;Docks;HDMI dongles;Chargers 65W;RMA;E-waste
Mac things:MagSafe 2;MagSafe 3;Lightning;Thunderbolt 2;Pencil tips;AirPods tips;P5 pentalobe;old iPods;MiniDP
:ram;ssd;cables;fans;misc pc
CCTV:BNC balun;RJ45 couplers;12V DC tails;brackets;dome screws;PoE splitter;junction box;HDD purple;NVR mouse
Tools for IT:punch down;toner probe;RJ45 crimper;pass-thru plugs;stripper;label tape 12mm;POST card;ESD strap;compressed air
#car and motorcycle
Car stuff:Fuses;Bulbs;Wiper blades;Trim clips;Hose clamps;Oil filters;Spark plugs;Relays;Valve caps
FUSES AUTO:5A;7.5A;10A;15A;20A;25A;30A;40A maxi;fusible link
Bulbs:H1;H4;H7;H11;W5W;P21W;PY21W;T10 LED;festoon 36mm
Garage 1:brake pads;brake cleaner;caliper pins;rotor screws;bleeder nipples;copper washers;DOT 4;banjo bolts;grease
Moto:levers;grips;bar ends;foot pegs;clutch cable;throttle cable;chain links 520;sprocket nuts;mirrors
Motorcycle tools:tyre levers;chain breaker;valve shims;C-spanner;feeler;sync gauge;paddock hooks;torque T45;JIS bits
Carb parts:main jets;pilot jets;needles;float valves;o-rings carb;bowl gaskets;diaphragms;choke cable;air screws
Clips & trim:door panel clips;bumper clips;fender liner;push rivets;trim tools;badge tape;scrivets;hood pins
VW Golf:coil packs;injector seals;vacuum hose;triple square;VCDS;hose clip pliers;tdi parts;glow plugs;N75
Oil change:drain plugs;crush washers M14;filter wrench;filters;funnel;5W-30;rags;gloves;stickers
Tyres:plugs + rope;patches;valve stems;valve cores;TPMS;wheel weights;lug nuts;wheel locks;gauge
electrics car:ring terminals;Scotchloks;loom tape Tesa;relays 5 pin;fuse holders;butt connectors;bulb holders;dash cam cable;trailer plug 7
Trailer:13 pin plug;7 pin;light board;hitch pin;coupling lock;marker lights;reflectors;straps;ball cover
Body work:Bondo;spreaders;masking 3/4;clay bar;touch-up;polish pads;primer;seam sealer;rivets
Jeep parts:axle u-joint;skid bolts;soft top snaps;door pins;diff cover;winch shackle;ARB fitting;locknuts 1/2
Classic Mini:SU needles;points;condensers;rotor arms;dizzy caps;trunnion;grease gun;sill clips;Whitworth?
Scooter Vespa:variator rollers;belt;CDI;kick spring;bulbs 6V;cables;two stroke oil;NGK B7HS;mirror stems
detailing:microfiber;wax;tyre shine;glass cleaner;brushes;clay;ceramic coat;pads 5";vent sticks
Gaskets car:exhaust;intake;valve cover;thermostat;RTV black;RTV grey;copper spray;o-ring kit;manifold studs
Audio car:ISO harness;DIN keys;RCA;speaker adapters;amp fuse 60A;dash kit;antenna adaptor;mic;4 ga lugs
Dirt bike:spokes;rim lock;graphics;number plates;air filter oil;reeds;piston kit;clutch plates;kill switch
Lights & signals:brake bulbs 1157;1156 amber;194;9005;flasher relay;LED indicators;resistros 50W;H4 socket;gaskets
Car first aid etc.:tow eye;jump leads;triangle;vest;spare key;ice scraper;de-icer;warning lamp;blankets
Suspension:bushes;ball joint nuts;split pins;sway bar links;shock mounts;spring pads;castle nuts;cam bolts;dust boots
sensors etc:O2 sensor;ABS;MAF;crank sensor;coolant temp;IAC;knock;plugs only;OBD2 reader
#bicycle
Bike:Tubes;Tyre levers;Patch kits;Chain links;Brake pads;Cables;Spokes;Lights;Bearings
BIKE 1:tubes 700x25;tubes 700x32;tubes 26";tubes 29";tubes 20;valve ext.;Presta adapters;tubeless valves;sealant
Drivetrain:chain 8sp;chain 9 speed;chain 11s;quick links 10s;quick links 12;cassette lockring;chainring bolts;derailleur hanger;jockey wheels
Brakes:Shimano B01S;Avid BB7;V-brake pads;road pads;rotor bolts;olives & barbs;mineral oil;bleed kit;barrel adjusters
Cables bike:brake inner;shift inner;brake outer;shift outer;ferrules;crimp ends;cable donuts;noodles;housing cutter
Bike tools:cone wrenches;crank puller;BB tool;chain whip;pedal wrench;spoke key;chain breaker;5 Nm key;cassette tool
Cockpit:bar tape;bar plugs;grips;stem bolts;headset spacers;star nut;top cap;Garmin mount;bell
Wheels:spokes 260;spokes 264;spokes 292;nipples brass;nipples alu;rim tape 21mm;axle QR;thru axle 12;freehub pawls
Bearings bike:1/4" balls;3/16;5/32;6902;6802;headset 41.8;BB86;pedal brg;grease Park
Seat stuff:seatpost clamp;saddle clamp;dropper cable;shims 27.2;saddle bag;light bracket;reflector rear
MTB:tubeless plugs;Stan's;insert foam;axle spacers;fork seals;shock hardware;air can kit;pivot bolts;mudguard ties
e-bike:display;torque sensor;Bosch cover;charger port;magnet spoke;fuse 30A;controller;hall connectors;throttle
Cleats & shoes:SPD cleats;SPD-SL;Look Keo;cleat bolts;shims;toe spikes;Boa dial;pedal pins
Race day:CO2 16g;inflator;gels;number pins;tape;spare hanger;AXS battery;CR2032;chamois cream
Kids bikes:training wheels;tubes 16";tubes 12";tassels;bell;coaster arm clip;valve caps funny;stickers
Vintage bike:cotters 9.5;Campy bits;downtube shifters;toe clips;toe straps;Weinmann;French thread;freewheels;quill bolts
Cargo bike:panniers hooks;rack bolts M5;kickstand;belt cog;straps;rain cover snaps;child seat
Di2/AXS:Di2 wires;junction A;grommets;charger;coin cells;blip;e-tube tool
:patches;glue;levers;pump parts;multitool
Commuter:front light;rear light;USB leads;lock keys;frame pump hose;hi-viz;trouser clip;fender bolts;P clips
Bottom brackets:BSA;T47;PF30;square taper 110;Hollowtech;GXP;cups;wave washers;spacers 2.5
Suspension bike:tokens;lockout cable;volume spacer;fork oil 5wt;shock pump;rebound knob;bushings 22x8;crush washers
Lube shelf:wet lube;dry lube;chain wax;degreaser;carbon paste;anti-seize;brushes;rags;suspension fluid
gravel bike:Tubeless tape;Tyre boot;Bacon strips;valve cores;GRX pads;bar ends;cage bolts;bottle cages;bag straps
Shop drawer B:M5x12 bottle bolts;M6x18 stem;M8 crank bolts;self extracting;chainguard screws;rack stays;wingnuts axle;wahsers 10mm;axle nuts 3/8
#plumbing and hoses
Plumbing:Teflon tape;Washers;O-rings;Elbows 1/2;Tees 1/2;Couplings;Ball valves;Hose clamps;Shutoffs
COPPER:1/2 elbows;1/2 tees;1/2 caps;3/4 elbow;3/4 tee;3/4-1/2 reducer;unions;45s;street 90
15mm:15mm elbow;15mm tee;15 mm stop end;15mm coupler;22mm elbow;22-15 reducer;olives;inserts;isolation valve
PEX:crimp rings 1/2;crimp rings 3/4;pinch clamps;SharkBite;elbows PEX;manifold;plugs;cutters;go-no-go
Faucet repair:cartridges;aerators;stems;seats;packing;hex wrench;set screws;cone washers;escutcheons
Toilet:flapper;fill valve;wax ring;closet bolts;tank bolts;supply line;handle;shims;bolt caps
PVC:1/2 PVC elbow;3/4 PVC tee;caps;male adapter;female adapter;primer;cement;cross;1" slip
Drain:P-trap washers;slip nuts 1-1/2;tailpiece;strainer;stoppers;pop-up;putty;drain snake;hair catcher
Garden hose:Gardena;quick connect;hose washers;brass nozzle;splitters;hose mender;Y valve;tap adapter 3/4;end cap
Irrigation:drippers 2 L/h;drippers 4L/h;barbs 1/4;stakes;micro sprayers;punch;goof plugs;timer;solenoid valves
Pneumatics:4mm push fit;6mm push fit;8 mm push fit;tee 6mm;reducers 8-6;silencers;1/8 BSP;check valve;flow control
Hose clamps:8-12;10-16;12-22;16-27;20-32;25-40;50-70;ear clamps;spring clamps
Brass fittings:nipple 1/4;nipple 1/2;bushing 1/2x3/8;plug 1/4;hex coupling;compression 3/8;flare 3/8;flare nuts;ferrules
Gas:regulator;yellow teflon;flex line;leak spray;propane POL;BBQ hose;o-ring POL;orifice;jets
Rubber/gaskets:flat washers 1/2";flat 3/4";fibre washers;tap washers;dome;sheet rubber;cork;gasket paper;graphite rope
Aquarium:airline;check valves;air stones;suction cups;bulkhead;Y connector;ball valve 16/22;impeller;net clips
Pool:o-ring pump;test strips;plug winter;pressure gauge;skimmer screws;lube silicone;unions 1.5;salt cell;DPD tabs
Homebrew:airlocks;bungs;keg posts;ball lock;poppets;tri clamp 1.5;barbs 5/16;picnic tap;duotight
Heating:radiator key;bleed valve;TRV caps;thermostat;pump washers;expansion vessel;inhibitor;pipe clips 15;pipe clips 22
RV water:city inlet;pump strainer;winterize;anode rod;pex 1/2 sw.;vacuum breaker;dump valve seal;elbow drain;water filter
silicone tube:2x4;3x5;4x6;6x9;8x12;vinyl 1/4;vinyl 3/8;Tygon;zip ties
Sink & bath:sink clips;overflow;plug & chain;bath seal;shower hose washers;shower head;diverter;restrictor;silicone gun tip
RO filter:1/4 elbow;1/4 tee;quick clips;membranes;carbon;TDS meter;flow restrictor;faucet;needle valve
plumbers bag:PTFE;jointing comp.;Boss White;hemp;pipe slice 15;basin wrench;solder;flux;mat
Pipe thread 1/8-1:1/8 NPT;1/4 NPT;3/8 NPT;1/2 NPT;3/4 NPT;1 NPT;BSP odd;adapters NPT/BSP
#household electrics and lighting
Electrical:Wire nuts;Outlets;Switches;Cover plates;Electrical tape;Staples;Breakers;Romex clamps;Pigtails
WIRE NUTS:orange;yellow;red;blue;tan;green ground;waterproof;push-in 2;push-in 4
Switches & sockets:single pole;3-way;4 way;dimmers;GFCI;Decora;USB outlet;blank plates;box extenders
Fuses home:3A plug;5A plug;13A plug;10A D01;16A Diazed;25A;cartridge;Neozed caps;fuse wire
Light bulbs:E27;E14;GU10;G9;G4;MR16;B22;E12;GU5.3
LEDs home:warm white;cool white;dimmable;filament;strips 24V;drivers;profile clips;2700K;4000K
Junction:junction boxes;WAGO;glands M16;glands M20;blanks;din clips;terminals;earth sleeving;heatshrink
Lamp parts:lamp sockets;harps;finials;switches inline;cord brown;pull chains;shade rings;nipples 1/8 IP;candle covers
Elektro:Luster terminals;Dosenklemmen;Hohlwanddose;cable clips 7mm;cable clips 10;screws 3.2x25;blind cover;frame 2x
EU wiring:NYM clips;1.5 mm2;2.5 mm2;H07V-K;light switches;Schuko;RCD;MCB B16;phase tester
Doorbell:transformer 8V;bell wire;push buttons;chime;batteries A23;mounting tape;wedge
Smart lights:Hue bulbs;Hue remote;Ikea Tradfri;dimmer CR2032;strip connectors;bridge;motion;smart plugs
Ceiling:canopy screws;crossbars;hooks;fan pulls;fan capacitors;fan balance kit;glass knobs;swag hook;chain links
Alarm:door contacts;EOL resistors;PIR;siren;smoke 9V;CO;tamper;keypad;4-core
Extension leads:plugs;trailing sockets;flex 3 core;cord grips;timers;adaptors travel;reel;RCD plug
Low voltage:landscape conn.;12V transformer;lamp T5 wedge;photocell;keystone jack;speaker plate;coax F;Cat plates;bushing
Christmas lights:spare bulbs;fuses mini;clips gutter;clips shingle;controllers;adapters;stakes;C7;C9
Panel:breakers 15A;breakers 20A;tandem;AFCI;ground bar screws;knockout seals;labels;handle tie;240V 30A
Conduit:EMT connectors;EMT couplings;1/2 straps;LB cover;set screw;locknuts 3/4;bushings;flex 1/2;pull string
:bulbs;fuses;switches;cords;misc elec.
Track & recessed:track heads;can clips;trim rings;GU24 adapter;ballasts;starters S10;tube end caps;sockets G13
Fan/heater bits:thermal fuse;capacitors 5uF;thermostat;bimetal;knobs;blower wheel;elements;mica;cordset
appliance repair:oven bulb;dryer fuse;belt;igniter;water valve;door switch;lint seal;shelf clips;feet
Vintage light:Edison bulbs;cloth cord;bakelite plug;toggles brass;ceramic E27;ceiling rose;cleats;fuse porcelain
Outdoor elec:IP68 joints;IP44 plug;UF cable;floodlight;PIR sensor;ground stake;solar spikes;lamp gaskets;in-use cover
#adhesives, tapes, lubricants, chemicals
Glues:Super glue;Epoxy;Wood glue;Hot glue;UHU;Gorilla;Contact cement;Spray adhesive;Silicone
TAPE:masking;duct;electrical;double sided;packing;painters blue;kapton;copper;foil
Tapes 2:VHB 5952;gaffer black;gaffer white;Teflon;cloth 19mm;self-fusing;Scotch;anti slip;washi
Lubes:WD-40;Silicone spray;White lithium;3-in-One;PTFE dry;Super Lube;Graphite;Moly;Bike oil
Loctite:222;243;270;290;406;480;638;7063;7649
Threadlock etc.:blue 242;red 271;purple 222;retaining 609;pipe 567;anti-seize copper;anti-seize nickel;activator
Epoxies:JB Weld;JB Kwik;Milliput;Araldite;5 min;24 hr;mixing cups;stirrers;static mixers
Solvents:acetone;IPA 99%;mineral spirits;toluene;naphtha;brake clean;denatured alcohol;goo gone;paint thinner
SPRAY:primer grey;matte black;clear coat;galvanize;contact clean;plasti dip;rust converter;gloss white;cutting foam
Sealants:silicone clear;silicone white;Sikaflex 221;MS polymer;acrylic caulk;butyl;fire seal;nozzles;caps
Greases:red n tacky;bearing grease;dielectric;brake grease;marine;NLGI 2;grease gun cartridge;o-ring grease;krytox
CA glue:CA thin;CA medium;CA thick;kicker;debonder;tips;rubber CA;applicator
Paints:acrylics;enamels;Testors;Vallejo;Tamiya;spray caps;thinner;brushes 000;jars
Resin casting:part A;part B;pigments;mica;silicone mold;release;pipettes;UV resin;pressure pot seal
Dye & stain:Rit dye;leather dye;wood stain;ink;bluing;patina;gun blue;aniline
cleaners:glass;oven;simple green;bleach tabs;citric acid;vinegar;descaler;washing soda;oxalic
Raw chem.:borax;baking soda;copper sulfate;lye;salt;sulphur;alum;potash;KEEP LOCKED
Sticky stuff:glue dots;glue sticks 7mm;glue sticks 11;blu tack;mounting putty;magnets tape;velcro dots;foam tape 3 mm;stick feet
Bench 2 bottles:flux;IPA;oil;water;soap;loctite;paint pens;empty bottles;needle tips
Oils:10W-40;hydraulic;ATF;chain bar;2-stroke;gear 80W90;sewing machine;clock oil;compressor
Fillers:spackle;plaster of paris;wood putty oak;Bondo glazing;grout;crack filler;Polyfilla;sawdust;hardener
:glue;tape;lube;paint;cleaner
Fiberglass:cloth 4oz;mat;carbon 3k;peel ply;rollers;gelcoat;MEKP;west system pumps;microballoons
Electr. chem:contact cleaner;freeze spray;conformal;flux;ferric;dag graphite;antistatic;tuner spray;thermal
Tape rolls:6mm;12 mm;19mm;25mm;38mm;50 mm;reflective;hazard yellow;barricade
#RC models, drones, robotics
RC car:pinions;spurs;body clips;shock oil;shocks;diff gears;arms;wheels;tires
FPV:Props 5";Props 3";Motors 2207;ESC;FC F7;VTX;Antennas;XT60;Straps
DRONE PARTS:Mini 3 props;prop screws;gimbal;ND filters;landing gear;batteries;charger hub;arms;shells
Heli:main blades;tail blades;feather shaft;swash;links;ball links;tail boom;gears;servo horns
RC plane:servos 9g;horns;pushrods;hinges CA;clevises;control horns;prop adapters;wheels foam;covering
Servos:9g;MG90S;DS3218;mini;Dynamixel;horns;extension 15cm;extension 30 cm;tester
RC spares TRX4:links;axle parts;portal gears;bead locks;winch;light kit;hex 12mm;m3 kit;bumper
Receivers:ELRS 2.4;Crossfire;FrSky;Spektrum;Flysky;Futaba;binding plugs;tx sticks;TX battery
Pinions 48P:15T;17T;19T;21T;23T;25T;5mm bore;grub
Robot arm:brackets;servo discs;bearings F;grippers;base;springs;cable;M2 kit;spare teeth
Robotics club:motors;wheels;chassis;line sensors;ball casters;battery boxes;chain;hubs;omni wheels
FTC/FRC:REV hubs;HD hex;axles hex 1/2;sprockets #25;chain #25;Anderson;zip ties;VersaPlanetary;bumper nuts
VEX IQ:beams;pins 1x1;pins 2x2;axles;gears 36T;standoffs;conectors;rubber belts
Lego Technic:beams;pins black;axles;gears;liftarms;pulleys;motors;cables;panels
Slot cars:braids;guides;pinion 9T;crown gear;tyres F;tyres R;magnets;bulbs;axles 3/32
Model trains HO:rail joiners;track nails;couplers Kadee;wheelsets;decoders;DC motors;turnout;feeders;ballast
N scale:Peco;Kato unijoiner;couplers MT;figures;trees;signals;LEDs 0402;wheels
Tamiya:bevel gears;manual;decals;A parts;B parts;C parts;damper;motor 540;motor 380
Brushless:1103;1404;2204;2306;2806;bells;shafts;bullets 3.5;bullets 4mm
RC boat:props 2-blade;rudder;flex shaft;stuffing tube;dog drive;grease;water cooling;tape hatch;seals
Rocketry:igniters;motors A8;motors C6;chutes;shock cord;nose cones;launch lugs;wadding;centering rings
Whoop:65mm props;75 mm;canopies;1S batt;BT2.0;PH2.0;frames;0802 motors;grommets M2
Gimbal/video:action cam mounts;1/4 screws;dampers;HDMI flex;goggles foam;SD cards;lens caps;DVR;patch antenna
Rc misc.:bullets;deans;EC3;EC5;servo tape;antenna tubes;body reamer;prop balancer;glow plugs
Warhammer bench:bits;bases 25mm;bases 32mm;magnets 3x1;flock;static grass;heads;weapons;sprue goo
#general workshop, garage, misc drawers, numbers and rooms
:1;2;3;4;5;6;7;8;9
:A1;A2;A3;B1;B2;B3;C1;C2;C3
Boxes:1-10;11-20;21-30;31-40;41-50;51-60;61-70;71-80;81-99
:S;M;L;XL;XXL
Misc:misc;misc 2;misc small;misc big;junk;sort me;???;TODO;empty
JUNK DRAWER:keys;rubber bands;pens;batteries;tape;string;screws;receipts;who knows
Garage 2:Garden;Bike;Car;Paint;Electrical;Plumbing;Camping;Sports;Xmas
Basement:Box 1;Box 2;Box 3;Box 4;Box 5;Box 6
Workshop north:screws;nuts;bolts;washers;nails;anchors;hooks;springs;misc
Bench right:pens & markers;rulers;labels;notebooks;stapler;glue sticks;scissors;stamps;tacks
Cab 5:tools;bits;blades;sandpaper;glue;tape;oil;rags;gloves
Label maker:6mm tape;9mm;12mm white;12mm yellow;24mm;Brother TZe;Dymo;batteries;blank inserts
PPE:safety glasses;ear defenders;dust masks;respirator P100;gloves L;gloves XL;knee pads;plasters;sunscreen
Shed:twine;plant ties;secateurs;seeds;hose bits;mower blade;trimmer line 2.4;slug tape;bird feeder
Rope & rigging:paracord;carabiners;shackles;S-hooks;thimbles;wire clamps 1/8;bungee;ratchet straps;pulleys
Keys/locks:padlocks;spare keys;key rings;key tags;cylinders;lock picks;combo locks;strike plates;latch screws
Storage unit C:inbox;outbox;repair;parts wanted;returns;donate;sell on ebay;keep;scrap
Shop 3 wall:AA;AB;AC;BA;BB;BC;CA;CB;CC
Hardware wall:01;02;03;04;05;06;07;08;09
Row A:A-01;A-02;A-03;A-04;A-05;A-06;A-07;A-08
Left / right:top left;top right;mid left;mid right;bottom L;bottom R;spare;not used
Projects:Clock;Synth;Weather station;Lamp;Robot;CNC;Kitchen reno;Gifts;Unfinished
Maintenance room:filters;belts A32;belts A40;light tubes;door closers;caster wheels;signs;lockout tags;keys bldg 2
Dad's workshop:good screws;ok screws;dads bits;DO NOT TOUCH;string too short;old hinges;brass;tobacco tins;radio parts
Makerspace:Laser lenses;Vinyl cutter;Sewing;Lost & found;Member A-F;Member G-M;Member N-Z;Consumables;Broken
Machine shop office:job tickets;drawings;inserts new;inserts used;ISO docs;stamps;visitors badges;petty cash;coffee
Van stock:Bin 1 fixings;Bin 2 clips;Bin 3 sealant;Bin 4 cable;Bin 5 bits;tests;spare fuse;customer keys;rubbish
fasteners assorted:asst nuts;asst washers;asst bolts;galv. stuff;SS assy;hardware misc.;plastic bits;brackets;feet
Small Parts #4:clips;springs;washers;o-rings;pins;caps;knobs;feet;wheels
year boxes:2021;2022;2023;2024;2025;2026;older
Mon-Fri:Mon;Tue;Wed;Thu;Fri;Weekend
#office and stationery
Office:Printer paper A4;Envelopes;Staples & stapler;Paper clips;Pens;Sticky notes
Desk left:chargers;notebooks;post-its;pens + pencils;gum
Desk right:Taxes 2023;Receipts;Stamps & envelopes;Business cards;Misc
:rubber bands;binder clips;thumbtacks;paperclips;push pins
Stationery:Card stock;Labels;Correction tape;Glue sticks;Highlighters;Erasers
OFFICE SUPPLIES:TONER;LABEL MAKER;STAPLES 26/6;SCISSORS;TAPE;PENS
Under desk:laminating pouches;hole punch;ring binders;index cards 3x5;dividers A-Z
Home office:Passwords (ha ha);Printer ink;USB sticks;Letter opener;Paperclips small;Paperclips BIG
Reception:Visitor badges;Lanyards;Sign-in sheets;Keys;Mints
Mail station:bubble mailers;packing tape;shipping labels;return address stamps;postage
Bills:Payed;To pay;Overdue!!;Ask Dad
Inbox:Archive;Waiting for reply;This week;Today;Urgent
Study:Legal pads;Graph paper;Carbon paper;Tracing paper;Ruler, compass, protractor
HR:Contracts;Onboarding;Time sheets;Expense forms;Blank forms
Drawer unit 1:DYMO tapes;Batteries AA/AAA;Calculator;Magnets;Whiteboard markers;Dry erase
Marketing:Flyers;Stickers;Tote bags;Name tags;Roll-up spares
Printer stand:Photo paper 4x6;Glossy A3;Black XL;Cyan, Magenta, Yellow;Cleaning sheets
Work from home:headset;webcam;hdmi cables;mouse + mousepad;snacks
Accounting:2019-2021;2022;2023;2024;2025
Meeting room:Remote & clicker;Extension cords;Markers;Magnets;Adapters (Mac)
Supplies:Hanging folders;Manila folders;Tabs;Sheet protectors;Reinforcement rings
My desk:secret candy;planner stickers;washi;fineliners;to do
Letters:wax seals;fancy paper;plain envelopes C6;window envelopes DL;airmail
Stamps:Paid stamp;Date stamp;Ink pads;Custom logo;Refill ink
My desk:DO NOT TOUCH;Stapler (mine!);Tea bags;Nail file;Spare tie
Small stuff:brads;bulldog clips;treasury tags;drawing pins;blu tack;elastic bands
Filing:S-Z;M-R;G-L;A-F
:Notepads;memo cubes;pen refills;sharpies;tippex;pencil leads
#pens, pencils and drawing
Pens:Fountain pens;Gel pens;Ballpoints;Fineliners;Rollerball;Refills
Pencils:6B-9B;2B-5B;HB, F, H;2H-6H;Sharpeners
Ink:Bottled ink blue;Bottled ink black;Shimmer inks;Cartridges;Converters;Syringes
Markers:Warm grey;Cool grey;Skin tones;Blues;Greens;Reds
Copics:E;YR;Y-YG;G-BG;B-BV;V-RV;C / W / N
Drawing:Charcoal;Blending stumps;Kneaded erasers;Graphite sticks;Fixative;Sketchbooks A5
Colored pencils:Browns;Purples;Blues;Greens;Yellows;Oranges;Reds
Calligraphy:Nibs;Nib holders;Brush pens;Gouache;Practice pads;Gum arabic
Fountain pens:Lamy;Pilot;TWSBI;Vintage Parker;Needs repair;Ink samples
Prismacolor:900-929;930-989;990-1099;blender pencils;doubles
Comic:Micron 005-01;Micron 02-05;Micron 08 / Brush;White gel;Blue lead;T-square
sketch stuff:pastel pencils;water brush;woodless graphite;mechanical 0.5;mechancial 0.7;leads
Mechanical pencils:0.3;0.5;0.7;0.9;2 mm clutch;Erasers
Lefty:smudge guard glove;fast dry pens;left hand scissors;ruler lefty
Felt tips:working;almost dead;dead (why keep these)
Art desk:Stencils;French curves;Lightbox;Tracing pads;Masking fluid;Tortillons
:chalk;oil pastels;soft pastels;crayons;chalk markers
Lettering:Tombow pastel;Tombow bright;Chisel tip;Bullet tip;Guard sheets
Highlighters:pink;yellow;mint;orange;stabilo swing cool
POSCA:PC-1M;PC-3M;PC-5M;PC-8K;PC-17K;Spare tips
Pencil cabinet:Faber-Castell 9000;Caran d'Ache;Derwent Inktense;Polychromos;Stubs
Drafting:Rapidograph 0.18;Rapidograph 0.25;Rapidograph 0.35-0.50;Set squares;Scale ruler;Compass leads
Pen drawer:good pens;bad pens;hotel pens;pens that skip
Manga:Screentone;G-pen;Maru nib;Bokuju ink;White-out;Bristol board
Life drawing:sanguine;conte black;conte white;vine charcoal;chamois;clips
#school and classroom
Classroom:Glue sticks;Scissors;Crayons;Pencils;Erasers;Rulers
Room 12:Monday;Tuesday;Wednesday;Thursday;Friday
Teacher:Stickers & rewards;Late notes;Hall passes;Red pens;Chalk;Confiscated
Math corner:Fraction tiles;Base ten blocks;Counters;Dice;Number lines;Pattern blocks
ABC:U-Z;P-T;K-O;F-J;A-E
Phonics:Vowels;Consonants;Blends;Digraphs;Sight words;Silent e
Homework:Math;English;Science;Geography;History;Done
Reading:Level 1;Level 2;Level 3;Bookmarks;Magnetic letters
Science kit:Magnets;Lenses;Thermometers;Litmus paper;Petri dishes;Wires + bulbs
Copies:Extra worksheets;To grade;Graded;To copy;Sub plans
Kindergarten:play dough tools;pom poms;pipe cleaners;googly eyes;safety scissors;bandaids
Table groups:Red team;Blue team;Green team;Yellow team
MONTESSORI:Pink tower cards;Sandpaper letters;Movable alphabet;Golden beads;Spindles;Buttons & laces
Geography:Flags;Map pins;Compasses;Atlases mini;Globe parts
Art class:Period 1;Period 2;Period 4;Period 6;Unclaimed
School stuff:lunch cards;calculator;report cards;school photos;diplomas
Exam prep:Flashcards French;Flashcards bio;Formulas;Past papers;Highlighters
Homeschool:Cuisenaire rods;Handwriting;Nature journal;Geoboards + bands;Clock & money;Prizes
Lost & found:mittens;hair ties;water bottle lids;mystery key;teeth?!
Special ed:Fidgets;Visual cards;Timers;Noise ear plugs;Chewies;Tokens
Backpack station:Folders;Lunch cards;Grandpa's glasses;permission slips;bus pass
Spanish:Verbos;Sustantivos;Colores;Numeros 1-100;Comida
Chemistry teacher:Molecule kit C;Molecule kit H;Bonds;Goggles straps;Safety labels
Year 5:Spelling Set A;Spelling Set B;Times tables;Whiteboard pens;Protractors;Pritt Stick
Music room:Mallets;Egg shakers;Recorders;Triangle beaters;Kazoo;Rhythm cards
University:Thesis notes;Lab book;Student ID;Old exams;Coffee money
#kids and toys
LEGO:Plates;Bricks 2x4;Bricks 2x2;Slopes;Minifigs;Wheels
LEGO Technic:Beams;Pins black;Pins blue;Axles;Gears;Panels;Motors
Lego small:1x1 round;1x1 tiles;cheese slopes;clips + bars;transparent;flowers & plants
Minifig parts:Heads;Hair + hats;Torsos;Legs;Weapons;Capes;Accessories
Bricks by color:Black;Grey;White;Red;Yellow;Green;Blue;Tan
:hinges;brackets;SNOT bricks;jumpers;turntables;doors and windows;fences
Doll stuff:Barbie shoes;Barbie dresses;Hair clips;Slime;Stickers;Secret!!
Toy cars:Hot Wheels;Matchbox;Tow truck + police;Monster trucks;Track pieces;Launchers
Playroom:Duplo;Playmobil knights;Play food;Puzzles;Marbles;Finger puppets
Dollhouse:Living room;Kitchen;Bathroom;Bedroom;Family;Tiny food
Dinosaurs:T-Rex;Triceratops;Raptors;Flying ones;Eggs;Broken legs
Schleich:Horses;Cows, pigs, sheep;Wild animals;Fences;Riders;Hay
Sylvanian Families:Rabbits;Bears;Cats;Babies;Furniture;Clothes
Action figures:Star Wars;Marvel;TMNT;Weapons;Stands;Loose arms
Baby:pacifiers;bibs;socks 0-3 M;teethers;thermometer;nail scissors
My Little Pony:ponies;brushes;crowns;wings;cutie mark stickers
Nerf:Elite darts;Mega darts;Rival balls;Magazines;Springs
Brio:Curved track;Straight track;Switches;Bridges;Magnet trains;Little people
Fidget box:Pop its;Spinners;Squishys;Tangle;Kinetic sand;Slime (DRY!)
American Girl:shoes;glasses;tops;skirts + pants;hair brushes;pets
Bath toys:Ducks;Boats;Squirters;Foam letters;Bath crayons
LEGO sets:City;Ninjago;Friends;Harry Potter;Instructions A-M;Instructions N-Z
Kids craft:beads;stamps;glitter;foam stickers;washable paint
Princess drawer:tiaras;wands;rings;necklaces;nail stickers;fairy dust
Party favors:Bouncy balls;Whistles;Temporary tattoos;Yo-yos;Mini erasers;Balloons
Beyblades:Launchers;Tops;Discs;Drivers;Broken ones
K'nex:Rods white;Rods blue;Rods yellow;Connectors;Wheels + tires;Chain links
Tonie box:Songs;Fairy tales;Bedtime;Charger;English ones
Kids treasures:baby teeth;shells;Pokemon coins;pocket money;walkie talkies
#board games, cards, miniatures and wargaming paint
Board games:Dice;Meeples;Coins;Wooden cubes;Sand timers;Spare pawns
MTG:White;Blue;Black;Red;Green;Colorless;Lands;Tokens
Magic commons:Artifacts;Multicolor;Rares;Foils;To sell;Trade binder extras
Pokemon:Grass;Fire;Water;Lightning;Psychic;Energy;Trainers
Dice:d4;d6;d8;d10 / d%;d12;d20;Metal sets
Citadel:Base;Layer;Shade;Contrast;Technical;Dry
Vallejo:Model Color 001-070;Model Color 071-140;Game Color;Metal Color;Washes;Primers
Warhammer bits:Space Marine arms;Heads;Bolters;Backpacks;Shoulder pads;Purity seals;Bases 32mm
Hobby desk:green stuff;pin vise;super glue;sprue cutters;files;static grass
Bases:25 mm;28.5 mm;32 mm;40 mm;60 mm +;Square 20mm;Ovals
D&D:Goblins;Undead;Dragons (small);Heroes;Townsfolk;Condition rings;Initiative cards
Orks:Boyz;Nobz;Gretchin;Choppas;Shootas;Dakka!!!
Terrain:Flock;Tufts;Cork;Snow;Skulls;Barrels & crates
Catan:Roads;Settlements;Cities;Resource cards;Number chips;5-6 player exp.
Card sleeves:Standard;Mini Euro;Tarot;Dragon Shield matte;Inner sleeves;Deck boxes
Yu-Gi-Oh:Monsters;Spells;Traps;Extra Deck;Staples;Bulk
Poker:Chips 5;Chips 25;Chips 100;Chips 500;Dealer button;Card decks
Gloomhaven:Monster standees A-F;Standees G-Z;Map tiles;Item cards;Damage tokens;Locked classes
Puzzles:Edges;Sky;Faces;Missing pieces?;Glue
Chess club:Clocks;Extra queens;Score sheets;Travel set;Checkers
Wingspan:eggs;food tokens;bird cards;goal tiles;swift start
Paint rack 2:Reds & pinks;Oranges/yellows;Bone + leather;Flesh;Metallics;Inks
Scale models:1/72 planes;1/35 tanks;Decals;Clear parts;PE brass;Tamiya acrylics;Sprue leftovers
Airbrush:Needles 0.2;Needles 0.4;Nozzles;Thinner;Flow improver;Cleaner
Game night:Uno;Dominoes;Mahjong tiles;Cribbage pegs;Rook;Score pads;Pencils
Blood Bowl:Orcs;Humans;Skaven;Blockers;Balls;Turn markers
Arkham Horror:Guardian;Seeker;Rogue;Mystic;Survivor;Neutral;Weaknesses
X-Wing:Rebels;Imperials;Scum;Maneuver dials;Flight stands;Templates
Pile of shame:unbuilt;unpainted;primed;wip;DONE (empty)
#painting and art supplies
Watercolor:Half pans;Full pans;Tubes warm;Tubes cool;Masking tape;Salt + sponge
Acrylics:Titanium White;Mars Black;Earth tones;Cadmiums;Phthalo blue/green;Mediums;Gesso
Oils:Whites;Umbers & siennas;Alizarin;Ultramarine, Cobalt;Linseed oil;Palette knives
Brushes:Flat 1/2";Flat 1";Round 0-4;Round 6-12;Fan;Liner;Filbert
Paint:craft paint red;craft paint blue;craft paint neutrals;glitter paint;puffy paint;fabric paint
Studio:Rags;Gloves;Canvas pliers;Tacks;Hanging wire;D-rings;Varnish
Art room:Tempera;Finger paint;Roller sponges;Smocks;Palette cups;Color wheel
Printmaking:Lino cutters;Lino blocks;Brayers;Barens;Speedball ink;Registration pins
Gouache:Primary;Secondary;Neutrals;Opera pink;White x 5;empty tubes
Pouring:Silicone oil;Floetrol;Cups;Sticks;Pigment powder;Torch
Brush cleaning:soap;turpentine (no flame);jars;brush guards;mink oil
Paint By Numbers:1-10;11-20;21-30;31+;Frames
Gold leaf:Loose leaf;Size/adhesive;Copper leaf;Burnisher;Soft mop brush
Rock painting:dotting tools;paint pens;sealer;smooth pebbles;ladybugs WIP
Pigments:Ochre;Lapis;Malachite;Vermilion;Bone black;Binder
Diamond painting:150-420;422-720;721-977;3000s;wax;pens + trays
Spray cans:caps skinny;caps fat;gloves;respirator filters;adapters
Diamond drills AB:DMC 310;DMC 321;DMC 666;B5200;unlabeled
Encaustic:beeswax medium;damar resin;tinted wax;heat gun tips;scrapers
Mixed media:Modeling paste;Crackle;Gel plates;Collage bits;Mod Podge;Old book pages
Face paint:white + black;brights;metallic;sponges;stencils butterflies;bling
:sepia ink;india ink;dip pens;brush rest;paper stumps
Tole painting:patterns;transfer paper;base coat brushes;antiquing;roosters
#sewing, fabric and embroidery
Sewing:Pins;Needles;Bobbins;Thread;Zippers;Buttons;Elastic
Sewing room:bias tape;interfacing;snaps;hook & eye;velcro;seam rippers
Thread:Black + white;Reds;Blues;Greens;Browns;Neon;Serger cones
Buttons:2 hole;4 hole;Shank;Wood;Pearl;Coat buttons;Baby ducks
Embroidery floss:1-300;301-500;501-799;800-999;3000-3866;Metallic;Variegated
Machine:Presser feet;Walking foot;Bobbins class 15;Oil & brush;Manual;Light bulb
Needles:Universal 80/12;Universal 90/14;Jeans 100/16;Stretch 75/11;Leather;Twin;Hand
Quilting:Fat quarters;Jelly rolls;2.5" squares;Templates;Rotary blades 45mm;Basting pins;Binding clips
Mum's sewing box:darning wool;press studs;hem tape;tailor's chalk;tape measure;thimbles
Zippers:4";7" - 9";12-14 in;22" invisible;Separating;Zipper pulls
Cross stitch:Aida 14;Aida 16/18;Evenweave;Hoops 4-6";Kits;Finished;Someday
Ribbons:Satin 1/4";Satin 1";Grosgrain;Velvet;Lace;Ric rac;Christmas
fabric scraps:cotton prints;solids;felt;fleece;denim;silk (hands off)
Bag making:Magnetic snaps;D rings 1";Swivel clips;Purse feet;Webbing;Rivets
Bra making:underwires;sliders + rings;powermesh;picot elastic;hooks 3 row
Elastic:1/4 inch;3/8 inch;1 inch black;Round cord;Fold-over;Swim
Notions:Hem gauge;Fray check;Beeswax;Point turner;Bodkin;Loop turner;Awl
Mending:iron-on patches;knee patches;sashiko thread;darning egg;shirt buttons;missing buttons
Cosplay:worbla scraps;grommets;EVA foam bits;wig caps;con badges;LEDs
Patterns:Tops;Dresses;Skirts/Pants;Kids 2-8;Men;Vintage 50s
Singer:Shuttle;Belts;Buttonholer;Low shank feet;Bobbin case;??
Ruler drawer:curved ruler;yardstick;seam gauge;cutting mats;fabric shears NOT FOR PAPER
Hand embroidery:Perle cotton 5;Perle 8;Crewel wool;Goldwork;Stabilizer;Transfer pens
Upholstery:curved needles;tacks;piping cord;button kits;webbing stretcher;burlap
Doll clothes:tiny snaps;tiny buttons 6mm;mini zippers;doll patterns;doll hats
#knitting, crochet and yarn
Knitting:DPNs;Circulars;Straights;Stitch markers;Row counters;Cable needles
Yarn:Lace;Fingering;Sport / DK;Worsted;Aran;Bulky;Leftovers
Crochet hooks:0.75-1.75;2 mm - 3 mm;3.5 - 4.5;5.0 - 6.5;8, 9, 10;Tunisian
Circular needles:US 1-3;US 4-6;US 7-9;US 10-11;16" cables;24-32" cables;40"
yarn stash:sock yarn;mohair;cotton;acrylic;alpaca;WIPs;UFOs
Amigurumi:safety eyes 6mm;safety eyes 8-10 mm;noses;poly pellets;rattles;whiskers
Granny's wool:brown;oatmeal;moss green;mustard;scratchy
Sock drawer (yarn):singles waiting for a mate;heel reinforcement;blockers;toe up;self striping
Spinning:Roving;Drop spindles;Bobbins;Niddy noddy;Hand carders;Orifice hook
Weaving:Warp;Weft;Shuttles;Heddles;Fringe twister;Tapestry bobbins
Macrame:Cord 3mm;Cord 5mm;Wood beads;Rings;Driftwood;Fringe comb
Knit kit:tapestry needles;scissors;pom pom makers;T-pins;blocking wires;swatches
Sheep to shawl:Merino;Shetland;BFL;Corriedale;Silk hankies;Dye pots notes
Crochet:Doilies;Granny squares;Thread size 10;Thread size 20-40;Edging;Tangled mess
Dyeing:Acid dyes;Citric acid;Vinegar;Madder;Indigo;Gloves + masks
Loom knitting:Peg loom small;Hook tools;Rainbow loom bands;I-cord maker;Hats to finish
Needle felting:Needles 36;Needles 38 star;Needles 40-42;Foam pads;Finger guards;Core wool;Animals
Interchangeables:ChiaoGoo tips S;ChiaoGoo tips L;Addi Click;Cables red;End caps;Tightening keys
Machine knit:latch needles;claw weights;transfer tools;ravel cord;sponge bar
Yarn by color:naturals;pinks;purples;teal & turquoise;gray, charcoal;rainbow
#beads and jewelry making
Bead cabinet:11/0 seed;8/0 seed;6/0 seed;Delicas;Bugles;Tila;Superduo
Beads:glass;wood;bone & horn;crystal;pony beads;letters
Findings:Jump rings 4 mm;Jump rings 6mm;Lobster clasps;Toggle clasps;Crimps;Ear wires;Headpins
Jewelry:Rings;Earrings;Bracelets;Necklaces;Brooches;Broken / fix
Charms:hearts;stars;animals;letters A-M;letters N-Z;sea stuff
Wire:18 ga;20 ga;22 ga;24-26 ga;28 ga;Memory wire;Tigertail
Stones:Turquoise;Amethyst;Rose quartz;Lapis lazuli;Tiger eye;Onyx;Chips
Seed beads:matte;opaque;silver lined;AB / rainbow;Czech mix;spilled + swept up
Silversmith:Solder easy;Solder medium;Solder hard;Bezel wire;Flux;Sheet 24g;Scrap silver
Swarovski:3 mm bicone;4 mm bicone;6mm;Flatbacks ss16;Flatbacks ss20;Rivoli;Drops
Chains:Rolo;Figaro;Ball chain;Curb;Extenders;Gold plated;Stainless
Pearls:Freshwater;Glass pearls 4mm;6 mm ivory;8 mm;Baroque;Knotting cord
Bracelets:stretch cord 0.7;stretch cord 1.0;bead stoppers;elephant charms;finished S;finished M/L
Clay earrings:cutters;posts;ear nuts;acetone;blanks round;blanks arch;packaging
Jewellery box:everyday;gold;silver;Grandma's;studs without backs;watches
Tools:flush cutters;round nose;chain nose;crimpers;mandrel;tweezers;bead reamer
Craft fair:earring cards;price tags;velvet bags;gift boxes;Square reader;float
Cabochons:10 mm;12 mm;18x25;Oval;Glass domes;Bezel trays;Goldstone
Hama beads:white;black;red/pink;blue/green;neon;ironing paper;pegboards
Lampwork:Effetre rods;Frit;Mandrels;Bead release;Didymium glasses;Murrini;Cracked
Viking knit:allen key;draw plate;copper 26g;silver filled;end cones
Prayer beads:rudraksha;mala 108;tassels;rosary crosses;centerpieces;olive wood
Friendship bracelets:Floss brights;Floss pastels;Clips;Alphabet white;Alphabet neon;Smiley beads
Bead mix:random;more random;tiny;huge ones;do not mix!
#paper craft, stamps, scrapbooking
Craft room:Cardstock white;Cardstock kraft;Glitter paper;Vellum;Envelopes A2;Envelopes A7;Scraps
Scrapbooking:Die cuts;Brads & eyelets;Photo corners;Chipboard letters;Washi tape;Journaling cards;Foam squares
Stamps:Birthday;Thank you;Sympathy;Baby;Christmas;Florals;Alphabet sets
Ink pads:Distress Oxide;Memento;VersaMark;StazOn;Archival Black;Re-inkers
Cardmaking:blank cards;envelopes;ribbon bits;rhinestones;sentiments;embossing powder;finished cards
Cricut:Blades;Mats 12x12;Vinyl permanent;Vinyl removable;HTV;Weeding tools;Transfer tape;Pens
Silhouette:Cameo blades;test cuts;sticker paper;iron on;holographic;spatula + scraper
Paper punches:circles 1" - 2";scallop;corner rounder;butterflies;snowflake;border punches;tag punch
Origami:7.5 cm;15 cm;24 cm;Foil;Washi/Chiyogami;Cranes (412 so far);Bone folder
Washi tape:solid;floral;gold foil;holiday;skinny 5mm;wide;Japanese ones
Quilling:Strips 3mm;Strips 5 mm;Slotted tools;Combs;Coils;Earring hooks;Fringe
Dies:Alphabet;Nested circles;Nested rectangles;Leaves;Edges;Shadow box;Magnetic sheets
Bookbinding:Waxed linen thread;Awls;Book cloth;Headbands;PVA;Signatures (folded);End papers
Bullet journal:Stencils;Mildliners;Sticker sheets;Washi samples;Dotted inserts;Page flags;Monthly covers
Stickers:Planner;Letters + numbers;Kawaii;Vinyl laptop;Vintage;Puffy;Kids can use these
Memory album:2008-2012;2013-2015;2016-2018;2019+;Tickets & maps;Negatives;Doubles
Junk journal:lace scraps;old postcards;book pages;tea dyed;postage;keys & charms;tags;ephemera
Card making stuff:A2 bases;layering panels;sequins;enamel dots;twine;acetat;dbl sided tape
Stamping blocks:block A-D;block E-H;wood mounted;cling;MISTI;stamp cleaner;practice paper
Embellishments:buttons;bows;pearls;wood veneer;puffy hearts;sequin mixes;charms;brads
Glitter:chunky;fine;iridescent;red/green;silver, gold;glitter glue;vacuum after use!
Paper cabinet:6x6 pads;8.5 x 11;12x12;tissue;crepe;mulberry;handmade;felt sheets
Wrapping station:gift tags;ribbon curling;bows;tissue paper;twine;scotch tape;gift bags small
Adhesives:glue dots;tape runner;foam tape;liquid glue;spray;ATG refills;magnets
Pop-ups:templates;tabs;acetate;hinges;scoring board;test folds
Invitation supplies:belly bands;wax beads;monogram stamps;envelopes navy;liners;RSVP cards;samples
#leather, candles, soap, resin and other crafts
Leather:Snaps;Rivets;Buckles;Edge paint;Beveler;Stitching chisels;Waxed thread;Scraps
Leatherwork:Veg tan offcuts;Chrome tan;Belt blanks;Conchos;Neatsfoot oil;Dye brown;Dye black;Stamps
Candle making:Wicks CD-10;Wicks ECO;Tins 4oz;Fragrance oils;Dye chips;Wick stickers;Warning labels
Wax melts:clamshells;soy flakes;vanilla;pine;citrus;scent strips;pouring jugs
Soap:Lye (DANGER);Coconut oil;Shea butter;Molds;Micas;Essential oils;Soap stamps;Curing
Bath bombs:Citric acid;Baking soda;Epsom salt;Molds 2.5";Shrink wrap;Dried petals
Resin:Part A;Part B;Cups + sticks;Silicone molds;Pigments;Glitter/flakes;Sanding;Failed pours
UV resin:lamp;bezels;dried flowers;keychain rings;bubbles tool;nail foils;tack cloth
Polymer clay:Sculpey white;Fimo colors;Pasta machine;Cutters;Canes;Texture sheets;Armature wire;Glaze
Pottery:Underglaze;Loop tools;Sponges;Ribs;Wire cutter;Cones 05/06;Cones 5-6;Kiln wash;Handles
Mosaic:tesserae blue;tesserae red;smalti;grout;nippers;mesh;broken plates
Stained glass:Copper foil;Lead came;Solder 60/40;Flux;Grozing pliers;Jump rings;Patina;Glass nuggets
Shrink art:Shrinky Dinks;Keyrings;Pin backs;Magnets;Punches;Parchment
Floral:Floral tape;Stem wire;Oasis;Corsage pins;Berries;Preserved moss;Ribbon;Pearl pins
Wreaths:pine cones;bells;pipe cleaners;burlap bows;picks;zip ties;hot glue sticks
Basket weaving:round reed;flat reed;spokes;dye;clothespins;handles;raffia
Dollhouse 1/12 scale:Lamps;Books;Food;Hinges;Wallpaper;Flooring;Tiny tools;Plants
Terrarium:moss;gravel;charcoal;figures;long tweezers;mister;corks;air plants
Wood burning:Pyrography tips;Blanks;Coasters;Transfer;Sandpaper;Oil;Test pieces
Keychains:split rings;swivel hooks;tassels;acrylic blanks;paracord;wrist straps;cards
Glue:Hot glue mini;Hot glue big;E6000;Mod Podge;Tacky;Superglue;Wood glue;Fabric glue
Crafts misc.:googly eyes;feathers;pom-poms;popsicle sticks;felt balls;corks;shells;bells
Scale basketry & caning:cane medium;cane fine;pegs;spline;caning tools;old seat
Paracord:550 black;550 camo;Neon;Buckles 5/8";Shackles;Fids;Lighter;Beads skulls
Model boats:planking pins;rigging thread;deadeyes;brass nails;sails;cannons;paint
Whittling:strops;blocks basswood;finger guards;stains;eyes;gnomes;band-aids
#kitchen, spices, baking, tea and coffee
Kitchen:Forks;Knives;Spoons;Gadgets;Dish towels;Foil & wrap;Junk
Spices:Paprika;Cumin;Turmeric;Oregano;Basil;Thyme;Cinnamon;Nutmeg
Spice rack:Allspice;Bay leaves;Cardamom;Cayenne;Cloves;Coriander;Curry;Dill;Fennel
More spices:Garlic powder;Ginger;Marjoram;Mustard seed;Onion powder;Pepper;Rosemary;Saffron;Sage
Indian:Garam masala;Mustard seeds;Fenugreek;Asafoetida;Chilli powder;Amchur;Curry leaves
Asian cooking:Star anise;Szechuan pepper;Nori;Sesame;Dashi;Chopsticks;Five spice;Rice paper
Baking:Cookie cutters;Piping tips;Sprinkles;Cupcake liners;Food coloring;Birthday candles;Vanilla
Cake decorating:Fondant tools;Tips 1-12;Tips 1M, 2D;Gel colors;Edible glitter;Couplers;Dowels;Toppers
Cookie cutters:Christmas;Easter;Halloween;Animals;Hearts;Numbers;Letters;Round
Tea:Earl Grey;English Breakfast;Green;Chamomile;Peppermint;Rooibos;Oolong;Tea balls
TEA!:black;white;herbal;fruity;sleepy time;matcha;gifted, never opened;expired 2017
Coffee:Espresso pods;Decaf;Filters #4;Beans;Sugar;Creamer;Stir sticks;Descaler
Coffee bar:Nespresso Lungo;Nespresso Ristretto;Vanilla;Syrup pumps;AeroPress filters;V60 filters;Scales;Tamper
Coffee station (office):sweeteners;brown sugar;stirrers;oat milk;mugs of shame;cookies
Utensils:Whisks;Spatulas;Ladles;Tongs;Peelers;Measuring spoons;Measuring cups;Can openers
Kitchen junk:Twist ties;Bag clips;Rubber bands;Soy sauce packets;Takeout menus;Corn holders;Birthday candles
Knives:Paring;Bread;Steak;Santoku;Sharpening steel;Blade guards
Pantry drawer:Yeast;Gelatin;Baking powder;Cornstarch;Bouillon cubes;Dried mushrooms;Jell-O
Bar:Corkscrew;Bottle stoppers;Bitters;Cocktail picks;Coasters;Jigger;Umbrellas;Straws
Lids:Tupperware small;Tupperware LARGE;Mason jar rings;Mason jar seals;No match;Pot lids
Sous vide & BBQ:Skewers;Meat thermometer;Injector;Rubs;Wood chips;Butcher twine;Grill brushes
Canning:Bands;Lids regular;Lids wide mouth;Pectin;Pickling salt;Labels;Jar lifter;Funnel
Bread:lames;proofing cloth;dough scraper;diastatic malt;seeds;parchment;sourdough starter
Snacks:Granola bars;Chips;Nuts;Dark chocolate;Gum + mints;Mom's hidden chocolate
Salt:Kosher;Maldon;Pink Himalayan;Smoked;Celery salt;Fleur de sel
Kids snacks:Fruit leather;Raisins;Crackers;Cheese sticks;Goldfish;Lunchbox notes;Straws
Cutlery:teaspoons;tablespoons;salad forks;dinner knives;serving;good silver;plastic
Vitamins & tea:Vit C;Honey sticks;Ginger tea;Lemon;Cough drops;Echinacea
Sweet:chocolate chips;coconut;marshmallows;candy melts;powdered sugar;sprinkles xmas;nonpareils
Pasta tools:cutters;ravioli stamp;gnocchi board;drying rack pegs;garlic press;zester;egg slicer
Appliance parts:Blender gasket;Mixer hooks;Food processor discs;Instant Pot rings;Manuals;Dishwasher clips;???
#bathroom, makeup, hair, nails
Bathroom:Toothpaste;Floss;Cotton balls;Q-tips;Razors;Travel size;Extra soap
Makeup:Lipstick;Mascara;Eyeshadow;Foundation;Blush;Brushes;Sponges
Vanity:Primer & concealer;Powder;Bronzer/highlighter;Brow;Eyeliner;False lashes;Lip gloss;Setting spray
Hair:Bobby pins;Hair ties;Clips;Headbands;Scrunchies;Combs;Curlers
Nail polish:Nudes;Pinks;Reds;Purples;Blues;Glitter;Top coat / base coat
Nails:Files;Buffers;Gel tips S;Gel tips M;Gel tips L;Acetone;Cuticle oil;Nail art brushes;Decals
Nail salon:Dip powder 1-30;Dip powder 31-60;Drill bits;Forms;Rhinestones;Lint free wipes;Toe separators
Medicine cabinet:Shaving;Teeth;Skin;Eyes / contacts;First aid;Nail clippers
His:beard oil;razor blades;cufflinks;hair wax;aftershave;nose trimmer
Hers:hair pins;tampons;pads;perfume minis;tweezers;body lotion
Hair stylist:Foils;Perm rods pink;Perm rods grey;Shears;Clipper guards 1-4;Clipper guards 5-8;Neck strips;Color swatches
Barber:Guards 0.5 - 3;Straight razor blades;Clipper oil;Talc;Combs;Capes clips;Tips $$
Skincare:Serums;Sunscreen SPF 30;SPF 50;Eye cream;Sheet masks;Samples;Acne patches;Retinol PM
Lashes:0.03 C;0.05 D;0.07 CC;8-10mm;11-13 mm;Glue;Tape;Under eye pads
Braiding:gold cuffs;beads clear;elastics tiny;edge control;crochet hooks;satin bonnets;wig pins
Bath:Bath salts;Loofahs;Candles;Face cloths;Bath bombs;Rubber ducks
Guest bathroom:New toothbrushes;Mini shampoo;Hair dryer;Sewing kit;Air freshener;Plunger is below
Under the sink:drain snake;spare plugs;cleaning gloves;magic erasers;toilet tabs;shower hooks;aerators
Kids bath:detangler;bows;kid toothpaste;lice comb (pray);bath crayons;little nail clipper
Perfume:samples floral;samples woody;atomizers;travel;discontinued!;old Chanel
Stage makeup:Greasepaint;Spirit gum;Crepe hair;Fake blood;Scars & wax;Noses;Tooth black;Remover
Contacts:Left -2.75;Right -3.25;Cases;Solution;Eye drops;Old glasses
Teeth:Oral-B heads;Interdental 0.4;Interdental 0.6;Retainer;Night guard;Whitening strips;Tongue scraper
Eyeshadow:matte;shimmer;neutral;smokey;brights;singles;palettes too big for here
Barrettes & bows:school colors;Christmas;everyday;dance recital;hair nets;flowers;claw clips
#medicine and first aid
First Aid:Band-Aids;Gauze;Antiseptic wipes;Medical tape;Tweezers;Burn gel;Elastic bandage
Medicine:Pain relief;Allergy;Cold & flu;Stomach;Vitamins;Prescriptions;Expired - return to pharmacy
Pills:Mon;Tue;Wed;Thu;Fri;Sat;Sun
Meds AM/PM:Morning;Noon;Evening;Bedtime;As needed
Medicine:blood pressure;metformin;statins;insulin needles;test strips;lancets;hearing aid batteries
Kids medicine:Tylenol infant;Children's Advil;Thermometer;Syringes 5 ml;Pedialyte;Fun bandaids;Vicks
Medicine box:ibuprofen 200mg;aspirin;paracetamol;antihistamine;Imodium;Tums;melatonin;eye drops
FIRST AID (school):PLASTERS;ICE PACKS;SLINGS;EPIPEN;INHALER SPACERS;ACCIDENT BOOK;GLOVES
Vitamins:A;B12;C;D3 + K2;E;Magnesium;Zinc;Iron;Fish oil
Diabetes:Pen needles 4mm;Sensors;Alcohol swabs;Glucose tabs;Lancets;Pump sets;Sharps (full)
Trauma kit:Tourniquets;Israeli bandage;Chest seals;Shears;Nitrile gloves M;Nitrile gloves L;Emergency blankets
Physio:Kinesio tape;Resistance bands;Massage balls;Heat patches;Knee brace;TENS pads;Splints
Remedies:arnica;tiger balm;aloe;calamine;witch hazel;cough drops;tick remover;wart stuff
Wound care:Steri-strips;Butterfly closures;Hydrocolloid;Saline;Gauze 2x2;Gauze 4x4;Sutures;Scissors
Covid:masks FFP2;tests;hand gel;oximeter;kids masks;vaccination cards
Homeopathy:Arnica 30C;Belladonna;Nux vomica;Pulsatilla;Rescue Remedy;Sulphur;Who knows
Herbal apothecary:Yarrow;Calendula;Elderberry;Valerian;Nettle;Mullein;Tincture bottles;Droppers;Salve tins
Supplements:creatine;ashwagandha;probiotics;electrolytes;collagen;turmeric caps;pill cutter
Gran:pills am;pills pm;glasses;hearing aids;blood sugar;tissues;peppermints
Travel meds:Malaria tabs;Motion sickness;Rehydration salts;Antibiotic;Sunburn;Insect bites;Ear plugs
Vet box:horse wormer;hoof picks;vet wrap;iodine;syringes;thermometer (NOT for people)
Old splints + braces:wrist left;ankle;finger;crutch tips;sling;cast cover
Ears, Eyes, Nose:ear drops;wax softener;saline spray;allergy drops;eye patch;nose strips
Lab results:Mom;Dad;Kids;Vaccines;Insurance cards;X-rays CD;Doctor bills
#garden and seeds
Seeds:Tomatoes;Peppers;Beans;Peas;Lettuce;Carrots;Squash;Herbs
Seed box:A-C;D-H;K-M;N-R;S-Z;Saved 2023;Saved 2024
Flower seeds:Zinnia;Cosmos;Sunflower;Marigold;Sweet pea;Nasturtium;Foxglove;Poppies
Sowing:January;February;March;April;May;June;July/August;Fall
Garden:Gloves;Plant labels;Twine;Pruners;Hose fittings;Sprinkler heads;Slug pellets;Fertilizer sticks
Vegetables:Kale;Chard;Radish;Beets;Spinach;Leeks;Cucumbers;Pumpkin;Corn
Irrigation:Drippers 1 GPH;Drippers 2 GPH;Tees 1/4";Elbows 1/2";Goof plugs;Stakes;End caps;Timer batteries
Herb seeds:basil;cilantro;parsley;dill;chives;mint (careful);lemon balm;borage
Greenhouse:Plant ties;Clips;pH test;Rooting hormone;Thermometer;Sticky traps;Peat pellets;Shade cloth clips
Seeds + bulbs:tulip;daffodil;crocus;allium;garlic;dahlia tubers;mystery bulbs
Tomatoes:San Marzano;Brandywine;Cherokee Purple;Sungold;Roma;Green Zebra;Black Krim;Mix from neighbor
CHILLI SEEDS:MILD;JALAPENO;HABANERO;SCOTCH BONNET;GHOST;REAPER;DO NOT TOUCH EYES
Potting bench:crocks;mesh squares;dibber;perlite;worm castings;labels;wax pencil;string
Bonsai:wire 1 mm;wire 2 mm;wire 4 mm;cut paste;shears;root hook;akadama;moss
Orchids:clips;spikes;bark;fertilizer;ties;keikis;sphagnum
Houseplants:neem oil;plant food;moisture meter;hangers;drip trays;cuttings;saucers
Lawn:Sprinkler nozzles;Mower blades;Spark plug;Trimmer line;Pull cord;Grass seed;Soil samples
Wildflowers:Native mix;Yarrow;Echinacea;Milkweed;Bluebells;Columbine;Clover;Bee mix
Allotment:Shed keys;Bean netting pegs;Copper tape;Bird scarers;Onion sets;Broad beans;Kneeling pad
Hydroponics:Net pots 2";Net pots 3";Clay pebbles;Rockwool;pH Up;pH Down;Air stones;Tubing 1/4
Pond:pump parts;test kit;fish food;net clips;liner patch;barley;algae stuff
Seed library:annuals;perennials;veg;herbs;trees;please return some!;no name
Mushroom log:plugs shiitake;plugs oyster;wax;drill bit;tags;spore syringes
#pets, aquarium, beekeeping
Dog:Leashes;Collars;Poop bags;Treats;Tick remover;Nail clippers;Tennis balls;Tags
Cat:catnip;brush;laser pointer;flea drops;toy mice;collars w/ bells;treats;vet papers
Rex + Bella:chew sticks;harness;dog booties;vaccination book;ball launcher;shampoo;ear cleaner
Aquarium:Food flakes;Frozen food list;Test kits;Air stones;Airline tubing;Filters;Suction cups;Net
Fish room:Heater spares;Sponge filters;Plant tabs;CO2 parts;Root tabs;Medication;Magnet cleaner;Snail trap
Reef tank:Frag plugs;Coral glue;Salt test;Refractometer;Pump impellers;Turkey baster;Carbon;Iodine
Horse:Hoof picks;Braiding bands;Mane comb;Fly spray;Bit guards;Stirrup leathers;Clipper blades;Sugar cubes
Tack room:Bits 5";Bits 5 1/2";Curb chains;Spurs;Girth extenders;Saddle soap;Buckles;Show ribbons
Beekeeping:Queen cages;Queen marking pens;Frame nails;Foundation;Hive tools;Smoker fuel;Varroa strips;Entrance reducers
Bees:feeder lids;grafting tool;propolis;wax blocks;honey labels;gloves;oxalic acid;refractometer
Bird:seed mix;cuttlebone;perches;bells;swings;leg rings 4mm;millet
Chickens:Leg bands red;Leg bands blue;Oyster shell;Grit;Waterer cups;Egg stamps;Mite powder;Door motor
Reptiles:UVB bulbs;Calcium;Tongs;Feeding dishes;Thermostats;Heat mat;Shed skins;Crickets (escaped)
Hamster:hay;chew toys;wheel parts;bedding;tiny hats;bottle;tunnels
Guinea pigs:Fleece liners;Veggie clips;Nail clipper;Brush;Hidey;Vitamin C;Pepper & Salt
Grooming:Blades #10;Blades #7F;Blades #30;Combs;Bows;Shears curved;Dematting;Styptic powder
Dog training:Clickers;Whistle Acme 210.5;Long line;Target sticks;Bait bags;Agility tape;Rally signs
Cat show:Grooming chalk;Cage curtains clips;Rosettes;Nail caps;Pedigrees;Carriers tags
Pet sitter:House keys A-L;House keys M-Z;Treats dogs;Treats cats;Towels;Lint rollers;Emergency numbers
Planted tank:scissors;tweezers;ferts N;ferts P;ferts K;micro;drop checker;o-rings
Shrimp:mineral;moss balls;botanicals;TDS pen;bee pollen;berried notes
Falconry:jesses;bells;hoods;swivels;aylmeri;lure;tail mounts
Rabbit stuff:brushes;critical care;apple sticks;harness;litter scoop;water bottle balls
#fishing and hunting
Tackle:Hooks;Sinkers;Swivels;Bobbers;Jigs;Spoons;Spinners;Leaders
Hooks:Size 2/0;Size 1/0;Size 2;Size 4;Size 6;Size 8;Size 10-12;Treble
Fishing:Soft plastics;Crankbaits;Topwater;Jerkbaits;Jig heads 1/4 oz;Jig heads 3/8 oz;Split shot;Line 10 lb
Fly tying:Hooks dry;Hooks nymph;Hooks streamer;Dubbing;Hackle;Marabou;Bead heads;Thread 8/0
Flies:Woolly Bugger;Adams #14;Elk Hair Caddis;Pheasant Tail;Hare's Ear;Zebra Midge;Hoppers;Ants & beetles
Fly bench:peacock herl;deer hair;CDC;tinsel;flash;foam;lead wire;UV resin;head cement
Carp fishing:Boilies;Hair rigs;Bite alarms;PVA bags;Leads 2oz;Leads 3 oz;Baiting needles;Bait stops
Sea fishing:Mackerel feathers;Leads 4oz;Leads 6 oz;Booms;Beads;Shock leader;Bait elastic;Squid jigs
Ice fishing:Tip-ups;Tungsten jigs;Wax worms;Spring bobbers;Hand warmers;Ice picks;Skimmer;Flasher cable
Bass:Senkos;Worm hooks 3/0;Bullet weights;Chatterbaits;Trailers;Frogs;Drop shot;Swimbaits;Scent
Trout:Mepps;Panther Martin;Rooster Tail;Kastmaster;PowerBait;Salmon eggs;Floats;Licenses
Reel repair:Bearings;Drag washers;Bail springs;Grease;Handles;Spools;Line guides;Tip tops
Hunting:Shotgun chokes;Broadheads;Calls duck;Calls turkey;Scent killer;Game bags;Tags & license;Headlamp
Reloading:Primers small rifle;Primers large rifle;.223 brass;.308 brass;9mm;.45 ACP;Dies;Shell holders;Calipers
Archery:Nocks;Vanes;Field points 100gr;Field points 125 gr;Bow wax;Release aids;Arrow rests;Serving;Allen keys
Dad's fishing box:rusty lures;lucky lure;bobbers red/white;plyers;stringer;old reels;sinkers;tangled line
Muskie:bucktails;bulldawgs;big rubber;leaders 130 lb;split rings;hook cutter;pike gags
Boat:Drain plugs;Fuses;Prop nut;Dock line clips;Flares;Registration;Whistle;Fish ruler
Crabbing + clamming:gauge;bait bags;float line;crab harness;clam rake pins;license holder
Decoys:weights;cord;keel repair;paint;eyes;motion;bungee
#camping, travel, sports
Camping:Tent pegs;Guy lines;Headlamps;Lighters;Mess kit;Water tablets;Carabiners;Mosquito coils
Hiking:Compass;Maps;Whistle;Blister plasters;Moleskin;Trail mix;Gaiters;Pole tips
Travel:Passports;Adapters UK;Adapters EU;Luggage tags;Eye mask;Earplugs;Foreign coins;Neck pillow
Trips:Italy;Japan;Norway;Mexico;Someday;Loyalty cards;Boarding passes
Foreign money:Euros;Pounds;Swiss francs;Yen;Canadian;Pesos;Coins mixed
RV:Fuses;Water hose washers;Levelers;Sewer gloves;Awning clips;Propane fittings;Toll tags;Bug spray
Cycling:Tubes 700c;Tubes 26";Tire levers;Patch kit;CO2;Lights;Brake pads;Chain links;Gels
Climbing:Chalk;Nuts 1-6;Nuts 7-13;Cams small;Cams big;Slings;Belay devices;Finger tape
Golf:Tees;Balls new;Balls found;Ball markers;Gloves;Divot tools;Score cards;Spikes
Tennis:Overgrips;Dampeners;Strings;Balls;Wristbands;Sweat towels;Lead tape
Ski:Wax cold;Wax warm;Edge files;Goggle lenses;Buff;Hand warmers;Ski passes;Mittens
Swim team:Goggles;Caps;Nose clips;Ear plugs;Stopwatches;Heat sheets;Safety pins;Lost goggles
Soccer:Studs;Pump needles;Shin guards;Captain's armband;Whistles;Red/yellow cards;Tape;Laces
Martial arts:White belts;Yellow;Orange;Green;Blue;Brown;Black;Mouth guards;Patches
Running:Bibs + pins;Gels;Anti chafe;Gloves;Watch charger;Medals;Orthotics;Laces lock
Diving:O-rings;Mask strap;Defog;Fin straps;Reg mouthpiece;Dive logs;Reels;Bolt snaps
Darts:Flights;Shafts short;Shafts medium;Points;Barrels 22g;Barrels 24 g;Chalk;Wax
Hockey:Tape black;Tape clear;Laces 108";Pucks;Skate steel;Helmet screws;Wax;Mouthguards
Kayak:drain plugs;spray skirt;dry bags;paddle leash;whistle;river maps;nose plug
Backpacking:stove parts;ti spork;ultralight junk;repair tape;bear bag;trowel;lighter x3;firestarter
Horse show:numbers;pins;hair nets;gloves white;gloves brown;stock tie;safety pins;ribbons 1st!!
Bug out bag:Water filter;Knife;Fire;Cash;Radio;Ponchos;Rope;Food bars
Suitcase corner:packing cubes;toiletries 100 ml;laundry bag;locks;scale;travel iron;plug converter
Scouts:Neckerchief slides;Merit badges;Patches;Knots rope;First aid;Cooking;Dues;Flag
Table tennis + pool:balls 3 star;rubbers;glue;cue tips 12 mm;chalk;net clamp;bats edge tape
Beach:Sunscreen;Goggles;Sand toys;Beach clips;Frisbee;Shell collection;Wet stuff
Ski boots etc:Kids 5-7;Kids 8-10;Adults S;Adults M;Adults L/XL;Single gloves
#music and instruments
Guitar:Picks;Strings 9-42;Strings 10-46;Capos;Slides;Strap locks;Tuners;Cables
Guitar picks:0.46 mm;.60 thin;0.73 mm;0.88;1.0 heavy;1.5 - 2.0;Thumb picks;Weird shapes
Music:Cables XLR;Cables 1/4";Adapters;Batteries 9V;Mic clips;Set lists;Earplugs;Gaffer tape
Luthier:Nuts;Saddles;Frets medium;Frets jumbo;Bridge pins;Truss rod keys;Pots 250k;Pots 500k;Inlay
Violin:E strings;A strings;D strings;G strings;Rosin;Mutes;Shoulder rest feet;Bridges;Pegs
Drums:Drum keys;Felts;Wing nuts;Sticks 5A;Sticks 7A;Brushes;Moongel;Snare wires;Cymbal sleeves
Reeds:Clarinet 2;Clarinet 2.5;Clarinet 3;Alto 2.5;Alto 3;Tenor;Bass clarinet;Ligatures;Reed cases
Brass:Valve oil;Slide grease;Mouthpieces 7C;Mouthpieces 3C;Mutes;Spit rag;Lyres;Water key corks
Woodwind repair:Pads flute;Pads clarinet;Pads sax;Springs;Cork sheets;Shellac;Key oil;Screws tiny
Band room:Flutes;Clarinets;Trumpets;Trombones;Percussion;Sheet music;Chair chart;Uniform buttons
Choir:Soprano;Alto;Tenor;Bass;Descants;Folders;Pitch pipe;Throat lozenges
Pedals:Overdrive;Fuzz;Delay;Reverb;Patch cables;Power supply;Velcro;Knobs
Modular synth:patch cables 15cm;patch cables 30 cm;patch 60 cm;M3 screws;blank panels;power ribbons;dust caps
Piano:tuning lever;mutes felt;hammers;bridle straps;key tops;metronome;pedal rods;hymns
Ukulele:strings soprano;strings concert;strings tenor;chord charts;felt picks;stickers;capo
Harmonicas:A;Bb;C;D;E;F;G;Low F;Dead reeds
Bagpipes:Chanter reeds;Drone reeds;Hemp;Bag seasoning;Kilt pins;Sporran;Tenor cords
Records:Cleaning brush;Stylus;Cartridges;Inner sleeves;45 adapters;Outer sleeves;Belts;Want list
Cassettes:Mix tapes;Rock;Jazz;Blank;Audiobooks;Untitled;Head cleaner
DJ:Needles;Slipmats;USB blue;USB red;RCA;Headphone adapter;Business cards;Ear plugs
Accordion:reeds treble;reeds bass;wax;valves;bellows tape;straps;buttons;polkas A-M;polkas N-Z
Studio tools:shock mounts;pop filters;TRS;TS;MIDI;48V stuff;iLok;hum eliminators
Singer/songwriter:lyrics;demos;merch pins;merch stickers;CDs;picks w/ logo;cash box
#photo, video and audio
Camera:Batteries;SD cards;Lens caps;Filters 52mm;Filters 67 mm;Filters 77mm;Straps;Lens cloths
Film:35mm color;35mm B&W;120;Polaroid;Expired;Exposed - develop!;Canisters;Reels
Darkroom:Developer;Stop bath;Fixer;Paper grade 2;Paper Grade 3;Tongs;Clips;Test strips;Safelight bulbs
Photo studio:Color gels;Triggers;Clamps;Gaffer;Modeling bulbs;Sandbags hooks;Tripod plates;Sync cords
Lens stuff:caps front;caps rear;hoods;adapters M42;adapters EF-RF;extension tubes;step up rings
Vintage cameras:Leica;Rollei;Kodak;Argus C3;Flash cubes;Light meters;Leather cases;Parts only
GoPro:Mounts sticky;Mounts bar;Thumb screws;Batteries;Dive housing;Chest strap;ND filters;Floaty
Drone:Props CW;Props CCW;Motors;Landing pads;Charger hub;ND;Antennas;Crash parts
Video:HDMI;SDI;Lav mics;Wind muffs;Clapper;Lens wipes;Mini DV tapes;Tally lights
Audio:RCA;XLR male;XLR female;TRS 3.5mm;Optical;Speaker wire;Banana plugs;Ear pads
Old photos:1950s;1960s;1970s;Wedding;Baby pictures;Slides;Negatives;Who are these people?
Slides:Yosemite 1968;Family 1970-75;Family 76-80;Europe trip;Kodachrome;Blurry;Projector bulbs
Memory cards:CF;SD 32GB;SD 64GB;SD 128GB;microSD;XQD;Full!!;Corrupt
Cables:USB-C;Lightning;Micro USB;Mini USB;HDMI;DisplayPort;Ethernet;Power bricks;Mystery
Electronics misc:Remotes;Earbuds;Old phones;SIM tools;Chargers;Dongles;Kindle;Smart plugs
Phones:cases;screen protectors;old iphones;pop sockets;car chargers;airpods tips S/M/L;stylus
Gaming:Switch cartridges;Joy-Cons;PS5 cables;Xbox batteries;Thumb grips;GameCube memory;Amiibo;Dust plugs
Game cartridges:NES;SNES;N64;Game Boy;GBA;DS;3DS;Genesis;Loose manuals
Podcast:pop filter;desk arm clamp;SM7B;foam;recorder;sd card;script;water & lozenges
Home theater:3D glasses;Bulbs;Harmony remote;IR blaster;Wall plates;Zip ties;Manuals;Sub cable
Ham radio:PL-259;SO-239;BNC;SMA;Crystals;Morse keys;QSL cards sent;QSL cards received;Logbooks
Instax:mini film;wide film;frames;magnets;album corners;batteries CR2;best ones;duds
VHS etc:Betamax;VHS-C adapter;Hi8;camcorder charger;8mm splices;to digitize;digitized
#collections (coins, stamps, minerals, watches, model trains)
Coins:Pennies;Nickels;Dimes;Quarters;Half dollars;Silver dollars;Foreign;Proof sets
Coin cabinet:Rome;Greece;Byzantium;Medieval;Thalers;Tokens;Medals;Fakes
State quarters:1999-2001;2002-2004;2005-2007;2008-2009;Parks;Doubles;2x2 flips;Loupes
Stamp collection:USA;Canada;Great Britain;Germany;France;Colonies;Hinges;Tongs;Duplicates
Philately:Mint;Used;First day covers;Glassines;Perf gauge;Watermark fluid;Catalog 2011;Swaps
Minerals:Quartz;Calcite;Fluorite;Pyrite;Garnet;Malachite;Tourmaline;Agate;Unidentified
Rocks:igneous;sedimentary;metamorphic;fossils;geodes;beach glass;just pretty;from the moon (not)
Fossils:Trilobites;Ammonites;Shark teeth;Crinoids;Fish;Ferns;Amber;Coprolite :)
Watches:Automatics;Quartz;Pocket watches;Straps 18 mm;Straps 20mm;Straps 22mm;Spring bars;Boxes
Watchmaker:Crowns;Crystals;Mainsprings;Balance staffs;Hands;Dials;Stems;Movements ETA;Case back gaskets
Model trains:Couplers;Wheel sets;Rail joiners;Track nails;Figures HO;Trees;Decals;Motors;Smoke fluid
N scale:Locomotives;Boxcars;Tankers;Cabooses;Hoppers;Passenger;Turnouts;Signals;Bridges
Railway:Steam;Diesel;Electric;Wagons;Coaches;Points motors;Dapol bits;Ballast;Peco track pins
HO buildings:Windows;Doors;Chimneys;Roofs;Street lamps;People sitting;People standing;Cars;Signs
Pins:Disney;Hard Rock;Olympics;Military;Lapel;Trade;Backs rubber;Backs metal
Butterflies:Papilionidae;Pieridae;Nymphalidae;Lycaenidae;Moths;Insect pins 0;Pins 2;Labels;Naphthalene
Shells:cowries;cones;whelks;scallops;sand dollars;sea urchins;Florida 1998;broken but nice
Militaria:Badges;Buttons;Ribbons;Dog tags;Insignia;Patches;Letters;Grandpa's medals
Baseball cards:1970s;1980s;1990s;Rookies;Yankees;Red Sox;Top loaders;Penny sleeves;Commons
Hot Wheels collection:Redlines;Treasure hunts;Mustangs;Porsche;Trucks;Movie cars;Loose;To trade
Keychains & magnets:cities;beer;cartoon;metal;broken;souvenirs
Thimbles:Porcelain;Silver;Royal family;Cities;Advertising;Wood;Doubles for swap
Lighters:Zippo;Dupont;Table;Flints;Wicks;Fluid;Ronson parts
Knives:folding;slipjoint;fixed small;Opinel No 6-8;SAK;stones;oil;do not lend
Spoons:Europe;US states A-M;US states N-W;Canada;Christmas;polish
Matchbooks:hotels;bars;airlines;restaurants;foreign;empty covers
Postcards:Beaches;Cities;Trains;Holiday;Unsent;Written;Linen;Real photo
Pocket things:marbles;arrowheads;tokens;skeleton keys;sheriff badge;jacks;bottle caps
#laboratory, dental, medical practice, pharmacy
Lab:Pipette tips 10 ul;Pipette tips 200 ul;Tips 1000 uL;Tubes 1.5 mL;Tubes 2 mL;PCR strips;Parafilm;Kimwipes
Lab bench 3:stir bars;spatulas;septa;needles 18G;needles 21G;syringe filters 0.22;pH paper;thermometers
Glassware:Stoppers 14/20;Stoppers 24/40;Keck clips;Joints;Stopcocks;Grease;Beakers 50;Cuvettes
Microscopy:Slides;Coverslips #1.5;Immersion oil;Lens paper;Mounting medium;Hydrophobic pen;Forceps;Stains
Histology:Cassettes blue;Cassettes pink;Microtome blades;Molds;Eosin;Hematoxylin;Slide labels
Chemistry:Acids;Bases;Indicators;Salts;Solvents (small);Boiling chips;Filter paper;Litmus;Weigh boats
HPLC:Ferrules;Fittings PEEK;Vials 2ml;Caps + septa;Inserts;Columns C18;Columns HILIC;Frits;Seals
Dental:Burs FG;Burs RA;Diamonds;Polishing cups;Wedges;Matrix bands;Endo files 15-40;Paper points;Gutta percha
Operatory 2:Composite A1;Composite A2;Composite A3;Bond;Etch;Cotton rolls;Bite blocks;Topical;Mirrors
Ortho:Brackets upper;Brackets lower;Bands;O-ties;NiTi .014;NiTi .016;SS 16x22;Power chain;Wax
Dental lab:Articulating paper;Shade guides;Pins;Attachments;Acrylic teeth A2;Clasps wire;Pumice;Crown forms
Exam room 1:Tongue depressors;Otoscope tips;Gloves S;Gloves M;Gloves L;Gauze;Tape;Speculums
Phlebotomy:Butterfly 23G;Butterfly 25G;Red top;Lavender top;Green top;Blue top;Tourniquets;Alcohol preps;Cotton
Nurse station:IV starts 20G;IV starts 22G;Flushes;Extension sets;Heparin locks;Dressings;Suture kits;ID bands
Crash cart:Airway;Laryngoscope blades;ET tubes 6.0-7.0;ET tubes 7.5-8.5;Epi;Atropine;ECG dots;Suction
Ambulance:BVM;OPA;NPA;Pulse ox;Glucometer;C-collars;Splints;Triage tags;Burn sheets
Pharmacy:A-B;C-D;E-H;I-L;M-N;O-P;Q-S;T-Z;Fridge items
Apothecary:Rx blanks;Caps + vials;Oral syringes;Ointment jars;Mortar + pestle;Capsules 00;Capsules 0;Capsules 1
Vet clinic:E-collars;Sutures 3-0;Sutures 4-0;Microchips;Rabies tags;Fecal kits;Syringes 3cc;Catheters;Clipper blades
Optician:Nose pads;Temple screws;Hinges;Lens cloths;PD ruler;Demo lenses;Cases;Repair - waiting
Audiology:Domes small;Domes medium;Domes power;Wax guards;Batteries 10;13;312;675;Tubing
Podiatry:scalpels #10;scalpels #15;felt pads;toe props;nail nippers;silicone;orthotic blanks;curettes
Acupuncture:0.16 x 15;0.20 x 25;0.25x40;Moxa;Ear seeds;Cups;Sharps;Table paper clips
Biology:Dissection kits;Swabs;Agar plates;Loops;Inoculating needles;Bunsen parts;Eppendorf;Samples 1-50;Samples 51-100
Tattoo:3RL;5RL;7RL;9 RL;7M1;9 Mag;Ink caps;Stencil paper;Second skin
Physics lab:Lenses;Prisms;Diodes;Laser pointers;Masses;Springs;Pulleys;Wire;Diffraction gratings
Path lab forms:requests;labels;biohazard bags;urgent;to courier;spare pens;stamp
#shop, restaurant, church, club, theatre
Shop:Price tags;Tagging gun;Receipt rolls;Gift cards;Shopping bags;Security tags;Hang tabs;Change
Counter:Returns;Repairs;Pickup;Lost items;Loyalty stamps;Tape + scissors
Cash office:Quarters;Dimes;Nickels;Pennies;Ones + fives;Deposit slips;Counterfeit pen;Safe keys
Restaurant:Order pads;Pens;Corkscrews;Lighters;Straws;Toothpicks;Kids crayons;Table numbers;Bill folders
Bar station:Coasters;Garnish picks;Napkins;Pour spouts;Bottle openers;Matches;Tabs open;Tabs closed
Cafe:loyalty cards;tamper mats;chalk pens;menu clips;allergy signs;sugar packets;stamp
Chef:Piping tips;Tasting spoons;Tweezers;Day dots Mon-Wed;Day dots Thu-Sun;Sharpies;Bandages blue;Probe wipes
Church:Candles;Offering envelopes;Communion cups;Hymn numbers;Name badges;Altar linen;Matches;Baptism
Sacristy:Hosts;Incense;Charcoal;Purificators;Corporals;Wicks;Advent;Lent;Easter
Sunday school:Felt board;Bible stickers;Craft sticks;Attendance;Songs;Lost teeth;Snacks
Theatre:Mic belts;Mic tape;AA batteries;Gels;Gobos;Spike tape;Glow tape;Safety pins;Prompt book
Costume shop:Hooks and eyes;Snaps black;Snaps white;Boning;Collar stays;Suspender clips;Gloves;Spats;Bow ties
Props:letters + scrolls;fake money;rings;pocket watches;daggers;cigars;eyeglasses
Club house:Darts;Raffle tickets;Trophies plates;Membership cards;Keys;First aid;Bar towels;Minutes 2018-22
Hair & Bridal:veils pins;garters;lingerie tape;tiara combs;bustle ribbon;buttons ivory;white chalk
Bike shop:Spoke nipples;Cables & ends;Housing caps;Presta adapters;Bearings 1/4";Cone nuts;Bells;Valve cores
Bakery:Price flags;Bread tags;Cake boards 6";Cake picks;Ribbon gold;Order slips;Stickers logo;Gloves
Flower shop:Card envelopes;Card picks;Pearl pins;Ribbon;Food sachets;Boutonniere;Delivery map;Raffia
Bookshop:Bookmarks;Special orders;Signed stickers;Staff picks cards;Book lights;Reading glasses +1.5;+2.0;+2.5
Library:Date due slips;Barcodes;Spine labels;Laminate;Book pockets;Fines;Summer reading;Lost & paid
Hotel desk:Room keys 101-110;Keys 201-210;Do not disturb;Sewing kits;Shower caps;Maps;Taxi cards;Adapters
Museum:Acid-free tags;Object labels;Cotton gloves;Loupes;Silica gel;Photo scales;Key box;Volunteers
Escape room:Clues A;Clues B;Padlocks 3 digit;Padlocks 4 digit;UV pens;Fake keys;Real keys;Reset list
Market stall:float;carrier bags;pegs;price cards;samples;card reader;pen that works
Wedding planner:place cards;favors;ring pillow;safety pins;sparklers;stain remover;timeline;seating chart
Magic show:Thumb tips;Silks;Sponge balls;Coins gimmick;Bicycle red;Bicycle blue;Force decks;Flash paper;Secret
Puppet theatre:Eyes;Noses;Hands;Strings;Control bars;Wigs;Voices script;Kasper;Crocodile
#household odds and ends, junk drawers
Junk drawer:Batteries;Tape;Scissors;Rubber bands;Flashlight;Matches;Random screws
JUNK:junk;more junk;good junk;junk I need;sentimental junk
Misc:misc 1;misc 2;misc 3;really misc;what is this
Hallway:Keys;Wallets;Sunglasses;Dog stuff;Umbrella;Hats & gloves;Mail
Entryway:Car keys;Spare keys;Masks;Lip balm;Coins;Shoe polish;Lint roller
Odds & ends:Candles;Lighters;Light bulbs;Fuses;Picture hooks;Felt pads;Super glue;String
Household:Light bulbs E14;Light bulbs E27;GU10;Night lights;Extension cord;Timers;Fridge bulb;Smoke alarm batteries
Batteries:AAA;AA;C;D;9V;CR2032;LR44;Rechargeable;Dead (recycle)
Batterys:new;maybe;charging;watch batterys;hearing aid;big ones
Laundry:Stain stick;Clothes pins;Dryer balls;Mesh bags;Lost socks;Pocket money found;Lint brush;Iron cleaner
Cleaning:Sponges;Microfiber;Gloves;Vacuum bags;Vacuum belts;Descaler;Swiffer pads;Trash bags
Utility room:Fuses;Radiator key;Meter readings;Shut-off tags;Filters 16x20;Torch;Candles for blackout
Drawer tower 2:do not open;I said do not open;ok fine;snacks
Moving:Box labels;Tape;Markers;Bed bolts!!;Ikea hex keys;TV screws;Cable bags;Esentials
Things to fix:glasses;toys;jewelry;lamps;zippers;heart (joke);returned
Things without a home:small;medium;weird;from the car;from grandma's house;charging cables???
Lost + Found:single earrings;keys;gloves;toys;glasses;lids;whose is this?
Emergency:Candles;Matches;Radio;Whistle;Water pills;Cash;Documents;Flashlites
Under the stairs:shoelaces;shoe trees;insoles;ice cleats;polish black;polish brown;dog towel
Bits & bobs:bits;bobs;hooks;magnets;cords;corks;curtain rings
Curtains etc.:Hooks;Rings;Gliders;Tiebacks;Rod ends;Blind clips;Hem weights;Spare slats
Spare parts house:Cabinet knobs;Drawer pulls;Hinge caps;Shelf pins;Door stops;Outlet covers;Touch up paint;Washers
Smart home:Sensors;Buttons;Zigbee;Hue bulbs;Alexa plug;Door contact;Reset pins;QR codes
Bedside:Books;Glasses;Charger;Earplugs;Hand cream;Tissues;Melatonin;Private
Nightstand his/hers:watch;cufflinks;lip balm;hair ties;journal;phone cables
Accessories:Belts;Scarves;Ties;Bow ties;Sunglasses;Hats;Tie clips;Handkerchiefs;Collar stays
Garage sale:25 cents;50 cents;$1;$5;Free!;price stickers;change
New Drawer:Left;Right;empty;empty;full
#papers, keys and documents
Papers:Birth certificates;Passports;Insurance;Mortgage;Car title;Wills;Taxes;School;Medical
Documents:House;Car;Health;Bank;Work;Kids;Pets;Warranty;Shred
Manuals:Kitchen;TV + stereo;Furnace;Washer/dryer;Tools;Toys;Things we no longer own
Receipts:Jan-Mar;Apr-Jun;Jul-Sep;Oct-Dec;Big purchases;Returns
Receipts 2024:Jan;Feb;Mar;Apr;May;Jun;Jul;Aug;Sep
Taxes:W-2;1099;Donations;Medical;Business;Property tax;2020 or older;Refund :)
Keys:Front door;Back door;Garage;Shed;Mailbox;Bikes;Neighbors;Padlocks;Unknown
Key cabinet:House;Office;Parents' house;Cabin;Boat;Suitcase;Old car;Mystery keys
Gift cards & coupons:Groceries;Coffee;Restaurants;Clothes;Target / Walmart;Expired;Punch cards
Letters + cards:From Mom;From Dad;Love letters;Christmas cards;Birthday cards;Postcards;To answer
Mail:Junk mail;Magazines;Bills;Bank;School;Work;Outgoing;Stamps
Family papers:Marriage;Citizenship;Military;Diplomas;Genealogy;Obituaries;Recipes from Nana
Recipes:Soups;Mains;Sides;Desserts;Bread;Holiday;Try this!;Never again
Money:Piggy bank;Vacation fund;Rainy day;Tips;Foreign;Tooth fairy;Allowance;IOU
Library cards:Adults;Kids;Museum pass;Zoo pass;Gym;Pool;Costco;Old IDs
Files 1:Accounts;Benefits;Contracts;Donations;Electricity;Fines;Gas;House;Insurance
Files 2:Loans;Medical;Pension;Rent;Subscriptions;Tax;Utilities;Vet;Water
#seasons and holidays
Holidays:New Year;Valentine's;St. Patrick's;Easter;4th of July;Halloween;Thanksgiving;Christmas
Christmas:Ornaments;Hooks;Lights;Fuses;Ribbon;Gift tags;Candles;Stockings;Tree topper
Xmas:tinsel;bows;candy canes;elf stuff (hide!);advent calendar;nativity;spare bulbs;santa hats
Advent:1-3;4-6;7-9;10-12;13-15;16-18;19-21;22-23;24
Advent calendar:1;2;3;4;5;6;7;8;9
Advent 2:10;11;12;13;14;15;16;17;18
Halloween:Fake blood;Spider webs;Vampire teeth;Carving tools;Tea lights;Face paint;Candy;Bats
Easter:Egg dye;Plastic eggs;Bunny ears;Grass;Stickers;Chocolate;Baskets;Chicks
Party:Balloons;Candles;Streamers;Confetti;Banners;Straws;Party hats;Number candles 0-9;Pinata
Birthday:cake toppers;candles;cards;gift bags;wrapping ribbon;balloons pink;balloons blue;helium valve
Hanukkah:Candles;Dreidels;Gelt;Menorah polish;Napkins;Cookie cutters star;Gifts 1-8
Seasons:Spring;Summer;Autumn;Winter
Four seasons decor:Shells & coral;Eggs + feathers;Acorns, leaves;Snowflakes;Fairy lights;Pumpkins
Winter:Gloves;Scarves;Hats;Hand warmers;Ice scraper;Chapstick;Ski socks
Summer:Sun cream;Sunglasses;Bug spray;Water guns;Fans;Popsicle sticks;Swim goggles
Wedding:Invitations;Place cards;Garter;Vows;Guest book pens;Confetti;Favors;Thank you notes;Rings!!
Gifts:Under $10;For kids;For her;For him;Teachers;Hostess;Re-gift (check tag);Hidden, go away
Diwali + Eid:Diyas;Rangoli powder;Henna cones;Lanterns;Sweets boxes;Bangles;Money envelopes
Baby shower:Pins;Ribbon;Games;Prizes;Tiny clothespins;It's a girl;It's a boy;Thank yous
Lunar New Year:Red envelopes;Paper cuttings;Firecrackers fake;Lanterns;Oranges (real);Couplets
#family members, rooms and names of cabinets
Family:Mom;Dad;Big kids;Little kids;Baby;Dog
Everyone:Papa;Mama;Kid 1;Kid 2;Kid 3;Everyone
Family drawers:Mum;Dad;Kids;Nan;Guests
Kids:Red;Blue;Green;Yellow;Shared;Confiscated till Friday
Grandkids:Crayons;Stickers;Puzzles;Cars;Treats from Grandma
Roomies:Room 1;Room 2;Room 3;Room 4;House money;Not yours
House:Kitchen;Bathroom;Living room;Bedroom;Garage;Attic;Basement;Garden
Rooms:Upstairs;Downstairs;Guest room;Laundry;Nursery;Hall;Balcony;Den
Cabinet 1:Left top;Left bottom;Middle;Right top;Right bottom
Cabinet A:A1;A2;A3;A4;A5;A6
Cabinet B:B1;B2;B3;B4;B5;B6
Tower:1;2;3;4;5;6
Numbers:One;Two;Three;Four;Five;Six;Seven
Small Cabinet:Top;Middle;Bottom
My cabinet:my stuff;more stuff;other stuff;secret stuff;stuff stuff
Rainbow:violet;indigo;blue;green;yellow;orange;red
Colours:Black;Brown;Red;Orange;Yellow;Green;Blue;Purple;White
Sizes:XXL;XL;L;M;S;XS
To do:Someday;Next week;Tomorrow;Today;Done!
Week:Sunday;Saturday;Friday;Thursday;Wednesday;Tuesday;Monday
Months:January;February;March;April;May;June;July;August;September
Rest of the year:October;November;December;Next year
Test cabinet:test;test 2;hello;asdf;Drawer 5
Living room:Remotes;Candles;Coasters;Cards;Chargers;Photos;Board game bits;Incense
Bedroom:Underwear;Socks;T-shirts;Pajamas;Jewelry;Belts;Love letters;Spare blanket covers
Socks:Work;Sport;Wool;Funny;Singles;Holes;Kids size 9-12
Guest room:Towels small;Wifi password;Slippers;Toothbrushes;Maps;Books;Water glasses
Car:Fuses;Ice scraper;Wipes;Parking coins;Registration;Phone mount;Air freshener;Tire gauge
Grandpa's cabinet:Pipe cleaners;Pocket knives;Old watches;War medals;Peppermints;Stamps;Buttons;Foreign money
Grandma:Hankies;Buttons;Recipes;Rosary;Photos;Hard candy;Crossword pens;Glasses
Man cave:Bottle caps;Poker chips;Cigars;Cutters;Darts;Remote #1 - #4;Emergency jerky
She shed:seeds;candles;journals;good scissors;wine corks;matches;peace & quiet
Teen room:chargers;hair ties;gum;concert tickets;keep out;polaroids;vape (kidding mom)
Tiny house:Kitchen bits;Tools;Paper;Meds;Sewing;Electronics;Emergency
Witchy things:Crystals;Tarot;Sage;Candles black;Candles white;Runes;Herbs;Moon water;Bones
Dorm:Ramen;Coffee;Laundry quarters;Cables;Meds;Command strips;Cutlery (1 fork)
Apartment 4B:lease;keys;tools;bulbs;picture hanging;takeout menus;earplugs for upstairs guy
Memory box:Hospital bracelets;First tooth;Curls;Tickets;Dried flowers;Letters;Report cards
Coat rack drawers:Mittens left;Mittens right;Scarves;Beanies;Dog leash;Bus tickets
Sauna + pool:Test strips;Chlorine tabs;Birch oil;O-rings;Goggles;Hair ties;Skimmer clips
Cabin:Cards;Matches;Bug spray;Fuses;Mousetraps;Fishing license;Guest book;Candles
Boat cabinet:Charts;Flares;Shackles;Cotter pins;Fuses;Sail tape;Rum
Cabinet of curiosities:Teeth;Bones;Glass eyes;Beetles;Keys;Meteorite;Dice;Dust
#more crafts and hobbies, everyday mix
Hobby room:Beads;Yarn;Paint;Glue;Paper;Ribbon;Tools;Misc
Hobbies I quit:guitar;juggling;calligraphy;sourdough;crochet;running
Maker cart:paint brushes;foam brushes;sandpaper;glue gun;pliers;wood shapes;stencils
Kids desk:markers;crayons;stickers;paper;scissors;glue;erasers;treasures
Craft Cabinet 1:Felt;Foam sheets;Pipe cleaners;Buttons;Googly eyes;Glitter (ugh)
Craft Cabinet 2:Ribbon;Lace;Thread;Needles;Patches;Zippers;Snaps
Craft Cabinet 3:Stamps;Ink;Punches;Dies;Vinyl;Card blanks;Envelopes
Small parts:tiny;small;medium;large;XL;too big
Magnets and flags:neodymium 6x3;neodymium 10x3 mm;bar magnets;mini flags;toothpick flags;pins
Astronomy:Eyepieces 1.25";Eyepieces 2";Barlow;Filters moon;Red flashlight;Star charts;Dew strips;Collimator
Geocaching:Swag;Log sheets;Bison tubes;Trackables;Stamps;Tweezers;Pens that write in rain
Kites:Line 80 lb;Spars;Connectors;Winders;Tails;Ripstop tape;Swivels
RC cars:Body clips;Pinions 13-17T;Shocks;Wheel nuts;Servo horns;Diff oil 5k;Bearings 5x11;Tires
Rockets:Engines A8-3;Engines B6-4;Engines C6-5;Igniters;Parachutes;Shock cord;Nose cones;Wadding
Homebrew:Airlocks;Bungs #6;Bottle caps;Hops;Yeast;Campden tablets;Hydrometer;Siphon parts;Labels
Wine + cheese:rennet;cultures;cheese cloth;ph strips;corks #9;capsules;wax red;wax black
Cigar & pipe:cutters;tampers;pipe cleaners;filters 9mm;flints;humidity packs;matches
Tarot & incense:decks;cones;sticks;charcoal discs;resins;holders;altar cloths
Dance bag:Hair nets;Bun pins;Toe pads;Ribbons;Elastic pink;Tights;Rosin;Rhinestone glue;Heel caps
Cheer / gymnastics:Grips;Bows;Pre-wrap;Chalk;Leotard clips;Medals;Glitter gel
Baby scrapbook:0-3 months;3-6 months;6-9 months;9-12 months;First birthday
Baby clothes:Newborn;3 M;6 M;9 M;12 M;18 M;2T;3T
Nursery:Diaper cream;Wipes;Swaddles;Bottles nipples size 1;Nipples size 2;Pump parts;Milk bags;Burp cloths
Puzzle & escape:Rubik's cubes;Cube lube;Wire puzzles;Sudoku;Pencils;Hint cards;Solutions (no peeking)
Perler / melty beads:blacks;whites;skin tones;greens;blues;oranges;pegboards;iron paper;patterns
Sticker shop:Die cut;Sheets;Mailers 4x6;Thank you cards;Freebies;Oops stickers;Washi samples;Tape
Etsy orders:To make;To pack;To ship;Shipped;Problems;Labels;Tissue paper;Business cards
Wig room:T-pins;Lace glue;Wefts;Ventilating needles 1-1;Caps;Combs;Adhesive tape;Ponytails
Sculpting:armature;loop tools;Super Sculpey;Apoxie;ball styluses;silicone tips;eyes;teeth
Perfume making:Top notes;Heart notes;Base notes;Pipettes;Blotters;Vials 2 ml;Ethanol;Formulas
Aromatherapy:Lavender;Eucalyptus;Tea tree;Peppermint;Sweet orange;Frankincense;Carrier oils;Roller bottles
Genealogy:Mother's side;Father's side;Photos;Census;Letters;DNA;Unproven
Writing room:Drafts;Chapter 1-5;Chapter 6-10;Index cards;Typewriter ribbon;Rejections;Good ideas;Bad ideas
Journalling:ink;nibs;stickers;washi;stamps;old journals (private!)
Language cards:French;German;Italian;Japanese kana;Kanji N5;Kanji N4;Korean;Latin
#German
Werkstatt links:Schrauben M3;Schrauben M4;Schrauben M5;Muttern;Unterlegscheiben;Federringe
Schrauben:Spax 3x16;Spax 3,5x35;Spax 4x40;Spax 5x60;Spax 6x80;Reste
Garage:Schlauchschellen;Ventilkappen;Zündkerzen;Sicherungen Kfz;Glühbirnen H7;Kabelbinder
Elektronik:Widerstände;Kondensatoren;Dioden;Transistoren;ICs;LEDs;Potis;Taster;Lüsterklemmen
Bastelzimmer:Perlen;Knöpfe;Pailletten;Wackelaugen;Pfeifenputzer;Heißkleber
Küche:Teelöffel;Gummis;Clips;Kerzen;Streichhölzer;Korken;Krimskrams
Nähkasten:Nähgarn;Stecknadeln;Sicherheitsnadeln;Reißverschlüsse;Druckknöpfe;Gummiband;Maßband;Schrägband
Büro:Büroklammern;Heftklammern;Reißzwecken;Radiergummis;Bleistifte;Textmarker;Klebezettel
Keller Regal 2:Dübel S6;Dübel S8;Dübel S10;Hohlraumdübel;Haken + Ösen;Bilderhaken;Nägel
Fahrrad:Flickzeug;Speichennippel;Bremsbeläge;Kettenschlösser;Ventile;Kugellager;Schaltzüge
3D-Druck:Düsen 0,4;Düsen 0,6;Heatbreaks;PTFE-Schlauch;Einschmelzmuttern M3;Magnete 6x2;Filamentproben;Schaber
Muttern:M2;M2,5;M3;M4;M5;M6;M8;M10
Tabletten:Mo;Di;Mi;Do;Fr;Sa;So
Bad:Haargummis;Haarklammern;Nagelschere;Pinzette;Wattestäbchen;Pflaster;Zahnseide
Hausapotheke:Schmerzmittel;Pflaster;Verbandszeug;Fieberthermometer;Nasenspray;Augentropfen;Hustenbonbons
Kabel:USB-C;Micro-USB;Lightning;HDMI;Netzwerk;Klinke;Adapter;Netzteile
Batterien:AAA;AA;9V Block;CR2032;Akkus;LEER
Modellbahn:Schienenverbinder;Weichenantriebe;Kupplungen;Figuren H0;Lämpchen;Haftreifen;Bäume;Kleinteile
Gewindeschneider:Bohrer 1-3;Bohrer 4-6;Bohrer 7-10;Forstnerbohrer;Senker;Gewindebohrer
Sanitär:Dichtungen 1/2";Dichtungen 3/4";O-Ringe;Perlatoren;Hanf + Paste;Siphonringe;Teflonband
Garten:Samen Tomaten;Samen Salat;Kresse;Radieschen;Pflanzschilder;Bindedraht;Blumenzwiebeln
Kinderzimmer:Lego Räder;Lego Fenster;Männchen;Platten;Technic;Sonderteile
Lego:Steine 2x4;Steine 2x2;Fliesen;Schrägsteine;Scharniere;Pins & Achsen;Köpfe;Haare/Hüte;Waffen
:Schrauben;Nägel;Dübel;Sonstiges
Flur:Schlüssel;Briefmarken;Kleingeld;Masken;Hundeleine;Einkaufschips
Angelkiste:Haken Gr. 8;Haken Gr. 10;Wirbel;Bleie;Posen;Blinker;Gummifische;Vorfächer;Stopperperlen
Werkbank:Inbus;Torx-Bits;Schlitz-Bits;PH2;PZ2;Bithalter;Stecknüsse 1/4"
Holzwerkstatt:Holzdübel 6 mm;Holzdübel 8 mm;Lamellos;Topfbänder;Regalbodenträger;Möbelgriffe;Schleifpapier K80;Schleifpapier K120;K240
Atelier:Pinsel;Aquarell;Acryl;Kohle;Pastellkreiden;Spachtel;Federn & Tusche
Schreibtisch Papa:Stifte;Kleinkram;Kopfhörer;SD-Karten;USB-Sticks;Visitenkarten;Quittungen 2025
Gewürze:Paprika;Kümmel;Zimt;Muskat;Lorbeer;Nelken;Curry;Majoran;Pfeffer
Tee:Kamille;Pfefferminz;Früchtetee;Earl Grey;Rooibos;Fenchel-Anis;Zucker
Zylinderkopf DIN 912:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;M3x25;M3x30
Senkkopf:M4x10;M4x16;M4x20;M4x30;M4x40;Linsenkopf
E-Werkstatt:Aderendhülsen;Kabelschuhe;Schrumpfschlauch;Wago 221;Isolierband;Sicherungen 5x20;Steckdosen
Aderendhülsen:0,5 mm²;0,75 mm²;1,0 mm²;1,5 mm²;2,5 mm²;4 mm²
Wago:2er;3er;5er;Steckklemmen;Dosenklemmen;Hutschiene
Arduino Kiste:Nano;ESP32;Sensoren;Relais;Displays;Jumperkabel;Steckbrett;Servos;Stiftleisten
Löten:Lötzinn;Flussmittel;Entlötlitze;Lötspitzen;Dritte Hand;Schwämme
Schmuck:Ohrringe;Ringe;Ketten;Armbänder;Broschen;Uhren;einzelne Ohrringe
Schmuck basteln:Verschlüsse;Biegeringe;Kettelstifte;Rocailles;Glasperlen;Lederband;Quetschperlen
Münzen:1 Cent;2 Cent;5 Cent;10 Cent;Pfennige;Schilling;Ausland;Gedenkmünzen
Briefmarken:Bund;Berlin;DDR;Österreich;Schweiz;Übersee;Doppelte
Klassenzimmer 3b:Magnete;Kreide;Würfel;Spielgeld;Wendeplättchen;Stempel;Aufkleber;Scheren
Mathe:Würfel;Rechenstäbchen;Geodreiecke;Zirkel;Uhrenstempel;Zahlenkarten
Kita Bärengruppe:Muscheln;Kastanien;Federn;Filz;Glitzer;Kleber;Bänder;Steine zum Bemalen
Spielesammlung:Würfel;Spielfiguren;Skatkarten;Dominosteine;Mühlesteine;Sanduhr;Ersatzteile
Tabletop:Orks;Space Marines;Bases 25 mm;Bases 32 mm;Bits;Magnete;Streugras;Farben
Brettspiel-Kram:Meeple;Holz;Lehm;Erz;Schafe;Weizen;Siedlungen + Städte;Ritter
Friseur:Clips;Lockenwickler;Haarnadeln;Rasierklingen;Kämme;Färbepinsel;Handschuhe
Nagelstudio:Tips;Feilen;Strass;Nagelfolie;UV-Gel;Top Coat;Nagelhautstäbchen
Näherei Omi:Knöpfe weiß;Knöpfe bunt;Haken & Augen;Nähmaschinennadeln;Spulen;Fingerhüte;Borte;Einfädler
Stricken:Rundstricknadeln;Nadelspiel;Häkelnadeln;Maschenmarkierer;Wollreste;Zopfnadeln;Pompons
Uhrmacher:Federstege;Zifferblätter;Kronen;Batterien 377;Armbandteile;Gläser;Schräubchen;Zeiger;Unruh
Auto:Kennzeichenhalter;Karosserieklammern;Unterlegsch. Kupfer;Ablassschrauben;Radkappen;Birnen T10;Flachsicherungen
Motorrad:Vergaserdüsen;Dichtringe;Kerzenstecker;Simmerringe;Kettenglieder;Bowdenzug;Blinker
Moped-Ecke:Simson;Schwalbe;Zündspule;Kolbenringe;Unterbrecher;Zündkerzenstecker
Wohnmobil:Heringe;Spannleinen;Gasdichtungen;CEE-Adapter;Mückenstecker;Taschenlampe;Ersatzbirnen
Boot:Schäkel;Kauschen;Karabiner;Bändsel;Segelnadeln;Tape;Nirosta-Schrauben
Schrauben Edelstahl:A2 M6x20;A2 M6x30;A2 M8x40;Karosseriescheiben;Hutmuttern;Stoppmuttern;Flügelmuttern;Schlossschrauben
Regal oben:Holzschrauben klein;Holzschrauben groß;Blechschrauben;Maschinenschrauben;Rigipsschrauben;Terrassenschrauben;Stockschrauben
Unterlegsch.:M3;M4;M5;M6;M8;gem.;Zahnscheiben;Sprengringe
Nägel & Co:Stahlnägel;Drahtstifte;Dachpappnägel;Polsternägel;Krampen;Tackerklammern Typ 53
versch. Kleinteile:Federn;Splinte;Nieten;Gummifüße;Filzgleiter;Rollen;Scharniere klein
Haushalt:Glühbirnen E27;Glühbirnen E14;Feuerzeuge;Teelichter;Klebeband;Schnur;Bedienungsanleitungen
Halogen/LED:GU10;G4;G9;MR16;E14;Starter;Trafos
Netzwerk-Schrank:RJ45-Stecker;Knickschutz;Patchkabel 0,5 m;Patchkabel 2m;Keystone;SFP;LSA-Leisten;Käfigmuttern
PC-Teile:RAM;M.2 SSD;Lüfterschrauben;Wärmeleitpaste;Slotbleche;Jumper;WLAN-Sticks;CPU-Kühler;Mainboard-Abstandhalter
Handy:Hüllen;Schutzfolien;SIM-Nadel;Ladekabel;alte Handys;Kopfhörer;Powerbank
Fotoecke:Filter 52 mm;Objektivdeckel;Speicherkarten;Akkus Canon;Blitzfüße;Dias;Negative;Stativplatten;Kleinbildfilme
Musikzimmer:Plektren;Saiten E-Gitarre;Saiten Bass;Kapodaster;Stimmgerät;Klinkenstecker;Blättchen Sax 2,5;Mundharmonikas;Kolophonium
Schlagzeug:Filze;Stimmschlüssel;Flügelschrauben;Snareteppich;Beckenhülsen;Ohrstöpsel
Hund & Katze:Leckerli;Zeckenzange;Krallenschere;Kotbeutel;Katzenminze;Wurmkur;Halsbänder;Impfpass
Aquarium:Futtertabletten;Saugnäpfe;Luftsteine;Schlauch 4/6;Wassertests;Filterwatte;Flockenfutter
Terrarium:Pinzetten;Calcium;Heimchen;Thermometer;UV-Lampe;Wasserschale
Samenkiste:Möhren;Bohnen;Kürbis;Zucchini;Basilikum;Petersilie;Schnittlauch;Sonnenblumen;Kapuzinerkresse
Balkon:Blumendraht;Tropfer;Blähton;Dünger;Handschuhe;Clips Tomaten;Schneckenkorn
Bewässerung:T-Stücke;Winkel 13 mm;Endstopfen;Tropfer 2 l/h;Schlauchkupplungen;Erdspieße
Backen:Ausstecher;Spritztüllen;Backpulver;Vanillezucker;Streusel;Lebensmittelfarbe;Kuchenkerzen;Zahnstocher;Muffinförmchen
Kaffee-Ecke:Espresso;Lungo;Entkoffeiniert;Filtertüten;Entkalker;Zuckerwürfel;Kaffeelöffel
Weihnachten:Aufhänger;Lametta;Christbaumkugeln klein;Strohsterne;Krippenfiguren;Ersatzlämpchen;Räucherkerzen
Adventskalender:1;2;3;4;5;6;7;8
Turm A:9;10;11;12;13;14;15;16
Familie:Mama;Papa;Kinder;Oma;Katze;Allgemein
Post & Papiere:Rechnungen;Garantie;Kassenbons;Versicherung;Verträge;Steuer;offen;erledigt
Schlüsselschrank:Haus;Keller;Garage;Auto;Briefkasten;Nachbarn;Fahrradschloss;???
Ablage:A-F;G-K;L-R;S-Z
Vesperkasse:50 ct;1 €;2 €;Scheine;Belege;Gutscheine
Schleifmittel:P60;P80;P120;P180;P240;P400;Vlies;Stahlwolle
Dremel:Trennscheiben;Fräser;Schleifbänder;Polierfilz;Spannzangen;Diamantstifte;Gravieren
Bohrer HSS:1,0;1,5;2,0;2,5;3,0;3,3;4,2;5,0;6,8
Steinbohrer:Ø 5;Ø 6;Ø 8;Ø 10;Ø 12;SDS-Plus;Glasbohrer
CNC:Schaftfräser;V-Nuten-Fräser;Kugelfräser;ER11 Spannzangen;T-Nutensteine;Spannpratzen;Opferplatte
Drehbank:Wendeplatten;Zentrierbohrer;Rändel;Messuhr;Reitstock;Abstechstahl;Kühlmittel
Schweißen:Elektroden 2,5;Stromdüsen 0,8;Gasdüsen;Wolframnadeln;Magnetwinkel;Schutzgläser
Heizung/Wasser:Fittings Kupfer;Pressringe;Heizkörperventile;Entlüfterschlüssel;Eckventile;Reduzierungen;Kugelhahn 3/8";Rohrschellen
Bügelperlen:rot;orange;gelb;grün;blau;lila;schwarz;weiß;Stiftplatten
Farben:Titanweiß;Ocker;Ultramarin;Karminrot;Umbra;Elfenbeinschwarz;Gold/Silber
Garnrollen:Hellblau;Dunkelblau;Rosa;Beige;Braun;Grau;Türkis;Stickgarn
Kaufladen:Obst;Gemüse;Brötchen;Eier;Geld;Einkaufszettel;Waage
Puppenhaus:Möbel;Geschirr;Püppchen;Teppiche;Lampen;Tiere;Deko
Playmobil:Ritter;Piraten;Pferde;Bauernhof;Polizei;Zubehör;Kopfbedeckungen
Mineralien:Quarz;Amethyst;Pyrit;Achat;Fossilien;Haifischzähne;Bernstein;unbestimmt
Labor:Pipettenspitzen;Eppis 1,5 ml;Rührfische;Objektträger;Deckgläschen;Parafilm;Septen;Spritzenfilter 0,45 µm
Praxis EG:Kanülen gelb;Kanülen grün;Spritzen 5 ml;Tupfer;Lanzetten;Alkoholpads;Mundspatel
Verbandschrank:Mullbinden;Kompressen;Leukoplast;Wundsalbe;Desinfektion;Rettungsdecke;Dreieckstuch
Werkzeug klein:Pinzetten;Cutterklingen;Feilen;Anreißnadel;Körner;Lineal;Zangen;Seitenschneider
Kleben & Dichten:Sekundenkleber;2K-Epoxid;Heißklebesticks;Silikonspitzen;Doppelseitiges;Kreppband;Holzleim
Ersatzteile:Staubsauger;Spülmaschine;Kaffeemaschine;Rasierer;Zahnbürste;Mixer;Rollläden
Rollladen:Gurtwickler;Aufhängefedern;Gleitschienen;Endkappen;Motor;Sicherungsfedern
Möbel:IKEA-Schrauben;Exzenter;Inbusschlüssel;Bodenträger;Stuhlgleiter;Türdämpfer;Magnetschnäpper;Eckverbinder
Drohne:Propeller 5";Motoren;ESCs;Antennen;LiPo-Straps;XT60;Gimbal-Gummis
Modellbau:Decals;Spachtelmasse;Airbrush-Nadeln;Balsa;Klarsichtteile;Seitenleitwerk;Ruderhörner;Servoarme
RC-Car:Karosserieklammern;Ritzel;Hauptzahnrad;Querlenker;Dämpferöl;Radmuttern 12mm;Motorritzel;Regler
Papeterie:Umschläge;Siegelwachs;Washi Tape;Stanzer;Musterbeutelklammern;Geschenkanhänger;Locher
Kreativecke:Pompons;Moosgummi;Stempelkissen;Fimo;Makramee;Serviettentechnik;Holzperlen;Fädeldraht
Fasnacht:Schminke;Orden;Konfetti;Glöckchen;Federboa;Clownsnasen
Wanderzeug:Blasenpflaster;Kompass;Stirnlampe;Karabinerhaken;Gaskartusche;Taschenmesser;Trillerpfeife;Sonnencreme
Hobbyraum rechts:Gemischtes;Unbekannt;Zu reparieren;Kann weg?;Finger weg!;Schnäppchen
Wühlschublade:Dies & Das;Kruscht;Zeug;Ladegeräte;Gummibärchen;Taschentücher
Laden:Etiketten;Preisschilder;Kassenrollen;Tüten klein;Schleifen;Sicherheitstags;Wechselgeld
Bienen:Königinnenkäfige;Opalithplättchen;Rähmchennägel;Smokerpatronen;Honigetiketten;Zeichenstift
Bogensport:Nocken;Spitzen 100 gr;Naturfedern;Inserts;Sehnenwachs;Fingertab
Dart:Flights;Shafts;Steeltips;Softtips;Schleifstein
Schützenverein:Scheiben;Pflasterl;Diabolos 4,5;Putzschnur;Ohrenschützer
schrauben metrisch:m3 kurz;m3 lang;m4 kurz;m4 lang;m5;m6;gewindestangen;madenschrauben
werkzeugwand:bits;bohrer;klingen;schleifpapier;dübel;winkel;kram
SMD 0603:10R;100R;1k;4k7;10k;47k;100k;1M
Stecker:JST-XH;Dupont;Bananenstecker;Cinch;Hohlstecker;Krokodilklemmen;D-Sub;Platinen
Smart Home:Zigbee-Sensoren;Knopfzellen;Fensterkontakte;Shelly;NFC-Tags;Unterputzdosen;Thermostate
Gästezimmer:Nähzeug;Ohropax;Zahnbürsten;Seifen;WLAN-Passwort;Lesebrille;Schuhputzzeug
Wäschekeller:Klammern;Einzelsocken;Fleckenmittel;Wäschenetze;Bügelflicken;Ersatzknöpfe;Fusselrolle
10er Pack:M6x12 (10 Stk);M6x16 (10 Stk);M6x20;M6x25;Langmuttern;Rampamuffen;Einschlagmuttern
Dichtungssortiment:Gummi;Fiber;Kupfer;Teflon;Flachdichtung 1";Kappen;Hahnkegel
Schrauben & Muttern:Schrauben;Muttern;Scheiben;Bolzen;Gewindestifte;Ringschrauben
Kabelkram:Kabelbinder kurz;Kabelbinder lang;Klettband;Kabelschellen;Spiralschlauch;Tüllen;Nagelschellen
Dachboden:Dias Urlaub;Orden Opa;Postkarten;Murmeln;Schlittschuhriemen;Liebesbriefe;Milchzähne
Töpfern:Modellierschlingen;Glasurproben;Kegel;Henkeldraht;Schwämmchen;Stempel Ton
Sattelkammer:Mähnengummis;Stollen;Hufkratzer;Führstrick;Karabiner;Bandagenklettis;Möhrchen
Wichtig:Pässe;Impfbücher;Ersatzschlüssel;Bargeld;Fotos;Sparbuch;TAN-Gerät
#French
Atelier:Vis à bois;Vis métaux;Écrous;Rondelles;Chevilles;Clous;Crochets
Garage gauche:vis;écrous;boulons;rondelles;joints;ressorts;divers
Vis M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Inserts laiton
Vis à bois:3x20;3,5x30;4x40;4x50;5x60;5x80;6x100
Quincaillerie:Charnières;Équerres;Loquets;Poignées;Pitons;Taquets étagère;Goupilles;Rivets pop
Chevilles:Ø 5;Ø 6;Ø 8;Ø 10;Molly;Placo;Béton
Électricité:Dominos;Wago;Fusibles;Interrupteurs;Prises;Gaines;Douilles E27;Cosses
Électronique:Résistances;Condensateurs;Diodes;Transistors;LEDs;Potentiomètres;Circuits intégrés;Quartz;Relais
Câbles:USB-C;Micro USB;HDMI;RJ45;Jack 3,5;Chargeurs;Rallonges;Adaptateurs
Piles:AA (LR6);AAA (LR03);9V;CR2032;Accus;À recycler
Cuisine:Bouchons;Élastiques;Bougies;Allumettes;Cure-dents;Sacs congel;Tire-bouchon;Bazar
Épices:Cumin;Curcuma;Paprika;Cannelle;Muscade;Thym;Laurier;Piment d'Espelette;Safran
Thés et tisanes:Verveine;Tilleul;Camomille;Menthe;Thé vert;Earl Grey;Infusion nuit
Pâtisserie:Douilles;Emporte-pièces;Levure;Sucre vanillé;Colorants;Vermicelles;Bougies anniv;Caissettes
Mercerie:Boutons;Fermetures éclair;Aiguilles;Épingles;Fil;Biais;Élastique;Pressions;Dé à coudre
Couture mamie:Canettes;Craie tailleur;Mètre ruban;Agrafes;Galons;Boutons nacre;Dentelle;Épaulettes
Tricot:Aiguilles circulaires;Crochets;Anneaux marqueurs;Restes de laine;Compte-rangs;Mohair;Jacquard
Perles:Rocailles;Swarovski;Fermoirs;Apprêts;Fil nylon;Anneaux;Bois;Nacre;Breloques
Bijoux:Bagues;Boucles d'oreilles;Colliers;Bracelets;Montres;Broches;À réparer
Bureau:Trombones;Agrafes;Punaises;Stylos;Crayons;Gommes;Post-it;Timbres
Bureau maman:Factures;Tickets;Garanties;Chéquiers;Cartes de visite;Clés USB;Lunettes
Salle de classe CP:Craies;Aimants;Gommettes;Jetons;Dés;Ciseaux;Ardoises;Bons points
Maternelle:Pompons;Yeux mobiles;Plumes;Paillettes;Cure-pipes;Pâte à modeler;Bâtonnets;Laine
Chambre de Léo:Billes;Voitures;Playmobil;Cartes Pokémon;Légo roues;Figurines;Trésors
Lego:Briques 2x4;Plaques;Roues;Fenêtres;Technic;Minifigs;Pièces rares;Vrac
Jeux de société:Dés;Pions;Sabliers;Cartes;Jetons;Règles du jeu;Pièces perdues
Figurines:Socles;Orques;Elfes;Peinture;Flocage;Pinceaux fins;Aimants 3 mm;Décalcos
Vélo:Rustines;Démonte-pneus;Patins de frein;Câbles;Rayons;Maillons rapides;Valves;Chambres à air;Plaquettes
Auto:Bougies;Ampoules H4;Fusibles plats;Colliers;Agrafes carrosserie;Joints cuivre;Balais;Écrous de roue
Mob:Gicleurs;Segments;Vis platinées;Joint culasse;Clapets;Galets vario
Plomberie:Joints 12/17;Joints 15/21;Joints 20/27;Téflon;Raccords;Filasse;Mousseurs;Robinets;Clapet
Bricolage divers:Scotch;Colle;Ficelle;Fil de fer;Papier de verre;Lames cutter;Patins feutre;Cales
Forets:Forets bois;Forets métal;Forets béton;Mèches plates;Fraises;Tarauds;Scie cloche
Perçage:2 mm;3 mm;4 mm;5 mm;6 mm;8 mm;10 mm;Embouts PZ2
Embouts:Torx;Cruciforme;Plat;Allen;Douilles 1/4;Porte-embouts;Rallonge
Abrasifs:Grain 80;Grain 120;Grain 180;Grain 240;Grain 400;Laine d'acier;Disques Velcro
Impression 3D:Buses 0.4;Buses 0.6;Tubes PTFE;Plateau PEI;Courroies GT2;Roulements 608;Ventilos;Thermistances;Échantillons filament
Salle de bain:Cotons-tiges;Pinces à cheveux;Limes;Chouchous;Lentilles;Rasoirs;Échantillons;Coupe-ongles
Pharmacie:Doliprane;Pansements;Thermomètre;Sparadrap;Collyre;Sérum phy;Compresses;Homéopathie;Antiseptique
Pilulier:Lun;Mar;Mer;Jeu;Ven;Sam;Dim
Jardin:Graines tomates;Graines radis;Haricots;Étiquettes;Tuteurs;Raphia;Goutteurs;Bulbes;Anti-limaces
Semences:Carottes;Courgettes;Potiron;Épinards;Basilic;Persil;Ciboulette;Capucines;Cosmos
Arrosage:Raccords Gardena;Tés;Coudes;Bouchons;Piquets;Joints;Programmateur
Pêche:Hameçons n°8;Hameçons n°12;Émerillons;Plombs;Bouchons;Cuillères;Leurres souples;Bas de ligne;Mouches
Animaux:Croquettes;Laisse;Tire-tique;Vermifuge;Herbe à chat;Grelots;Carnet de santé
Timbres:France;Colonies;Europe;Asie;Doubles;À trier;Pinces
Monnaies:Francs;Centimes;Euros;Étrangères;Commémoratives;Billets;Romaines
Minéraux:Quartz;Améthyste;Fossiles;Pyrite;Agates;Coquillages;Sable du monde
Train HO:Rails;Éclisses;Aiguillages;Attelages;Personnages;Arbres;Signaux;Bogies
Maquettes:Colle;Mastic;Décals;Pièces grises;Hélices;Peinture Humbrol;Verrières;Mâts
Photo:Filtres;Cartes SD;Batteries;Bouchons d'objectif;Diapos;Négatifs;Pellicules;Déclencheur souple
Musique:Médiators;Cordes mi;Cordes la;Capodastre;Anches 2½;Accordeur;Colophane;Sourdines
Sono:Jack 6,35;XLR;RCA;Bonnettes;Piles micro;Fusibles;Gaffer
Aquarelle:Godets;Pinceaux;Gomme à masquer;Fusains;Pastels;Encres;Couteaux;Fixatif
Peinture:Blanc;Jaune;Ocre;Rouge;Bleu;Vert;Terre de Sienne;Noir
Scrapbooking:Washi;Tampons;Encreurs;Rubans;Perforatrices;Stickers;Embellissements;Oeillets
Entrée:Clés;Monnaie;Masques;Gants;Courrier;Jetons caddie;Parapluie pliant
Clés:Maison;Cave;Voiture;Boîte aux lettres;Grenier;Voisins;Vélo;Inconnues
Famille:Papa;Maman;Enfants;Mamie;Le chat;Tout le monde
Tiroir fourre-tout:Bidules;Trucs;Machins;Restes;Je sais pas;À jeter?;Notices
Ampoules:E27;E14;GU10;G9;B22;Halogène;LED;Veilleuses
Boulonnerie inox:M4;M5;M6;M8;Écrous frein;Écrous borgnes;Papillons;Rond. larges;Rond. Grower
Tetes fraisees:3x12;3x16;3x25;4x30;pcs neuves;en vrac
Rondelles:Ø 3;Ø 4;Ø 5;Ø 6;Ø 8;éventail;plates;caoutchouc
visserie:vis placo;vis agglo;vis parker;tirefonds;ecrous cage;tiges filetees;goujons
Clous et pointes:Pointes 30 mm;Pointes 50 mm;Semences;Cavaliers;Clous tapissier;Tête d'homme;Clous acier
Menuiserie:Tourillons 8;Lamelles;Colle bois;Vis de lit;Ferme-porte;Paumelles;Cache-vis;Pinces
Soudure:Étain;Flux;Tresse;Pannes;Troisième main;Éponge;Gaine thermo
Arduino:Uno;Nano;ESP8266;Capteurs;Afficheurs;Moteurs pas à pas;Fils Dupont;Shields;Boutons poussoirs
Informatique:Barrettes RAM;Disques SSD;Vis PC;Pâte thermique;Souris;Clés Wi-Fi;Nappes;Webcams
Téléphone:Coques;Écouteurs;Trombone SIM;Vieux portables;Verre trempé;Batterie externe
Noël:Crochets sapin;Santons;Guirlande;Étoiles;Boules mini;Ruban cadeau;Étiquettes cadeaux
Calendrier de l'Avent:1;2;3;4;5;6;7;8;9
Camping:Sardines;Mousquetons;Lampe frontale;Cartouche gaz;Couteau;Anti-moustique;Boussole;Briquet
Bateau:Manilles;Poulies;Goupilles;Garcettes;Aiguille à voile;Fusées;Anodes
Boutique:Étiquettes;Rouleaux caisse;Sachets;Noeuds;Rendu monnaie;Bons cadeaux;Antivols
Papiers:Impôts;Banque;EDF;Assurances;Mutuelle;École;À payer;Classé
Classement:A-E;F-J;K-O;P-T;U-Z
Horlogerie:Aiguilles;Verres;Barrettes;Couronnes;Ressorts de barillet;Piles 364;Cadrans;Mouvements
Coiffure:Bigoudis;Épingles;Pinces croco;Peignes;Lames;Filets;Barrettes
Ongles:Vernis;Limes 180;Capsules;Strass;Dissolvant;Repousse-cuticules
Infirmerie:Aiguilles 23G;Seringues;Lancettes;Bandes;Gants S;Gants M;Stéri-strip
Labo:Cônes jaunes;Cônes bleus;Tubes 2 ml;Lames;Lamelles;Barreaux aimantés;Papier pH
Café:Expresso;Ristretto;Déca;Lungo;Sucre;Touillettes;Filtres
Cave à vin:Bouchons;Capsules;Étiquettes;Densimètre;Soufre;Becs verseurs
Pièces détachées:Lave-vaisselle;Aspirateur;Cocotte;Volets;Chaudière;Machine à coudre;Tondeuse
Poterie:Mirettes;Estèques;Émaux;Éponges;Cônes;Tampons terre
Modelisme RC:Pignons;Rotules;Clips carro;Amortos;Servos;Lipo;Prises XT60
Cuir:Rivets;Oeillets;Boucles;Fil lin;Emporte-pièce;Alènes;Boutons Chicago;Cire
Drone:Hélices;Moteurs;Antennes;Vis M2;Straps;Amortisseurs
Ruches:Cadres;Pointes;Marqueur reine;Grilles;Allume-fumoir;Étiquettes miel
Loisirs créatifs:Fimo;Résine;Moules;Colle à paillettes;Origami;Mosaïque;Ruban satin
Buanderie:Chaussettes seules;Pinces à linge;Détachant;Boutons de rechange;Thermocollants;Filet linge
Placard entrée:Ampoules;Piles;Lampe torche;Scotch d'emballage;Cirage;Lacets;Tournevis
Pétanque & co:Cochonnets;Mètre;Chiffon;Score;Sifflet
Grenier:Cartes postales;Dents de lait;Lettres;Médailles;Photos d'identité;Porte-clés;Pin's;Capsules champagne
:vis;clous;piles;ficelle
Tiroirs atelier 2:Mèches;Lames scie sauteuse;Serre-joints mini;Gonds;Verrous;Aimants;Roulettes;Pieds réglables
Bricoles enfants:Autocollants;Élastiques loom;Feutres;Taille-crayons;Craies grasses;Toupies;Bracelets
#Spanish
Taller:Tornillos;Tuercas;Arandelas;Tacos;Clavos;Alcayatas;Varios
Taller 2:tornillos madera;tornillos chapa;tornillos métrica;tuercas;arandelas;remaches;muelles
Tornillos M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;M3x25;Insertos
Rosca chapa:2,9x13;3,5x16;3,5x25;4,2x19;4,8x32;Pladur;Autotaladrantes
Tornillería inox:M4;M5;M6;M8;Autoblocantes;Ciegas;Mariposas;Grower;Allen
Ferretería:Bisagras;Escuadras;Pestillos;Tiradores;Cáncamos;Ganchos;Candados;Cadenas;Topes
Tacos:Taco 5;Taco 6;Taco 8;Taco 10;Pladur;Metálicos;Químico
Clavos:Puntas 20 mm;Puntas 40 mm;Tachuelas;Grapas;Clavos acero;Chinchetas;Escarpias
Electricidad:Regletas;Fusibles;Interruptores;Enchufes;Portalámparas;Cinta aislante;Terminales;Bridas
Electrónica:Resistencias;Condensadores;Diodos;Transistores;LEDs;Integrados;Potenciómetros;Zócalos;Pulsadores
Resistencias:220 Ω;330 Ω;1K;4K7;10K;47K;100K;1M
Cables:USB-C;Micro USB;HDMI;Red;Audio;Cargadores;Adaptadores;Alargadores
Pilas:AA;AAA;9V;Botón;Recargables;Gastadas;Linternas
Bombillas:E27;E14;GU10;G9;LED;Halógenas;Cebadores
Cocina:Corchos;Velas;Cerillas;Palillos;Gomas;Pinzas;Abrelatas;Pajitas;Imanes nevera
Especias:Pimentón;Comino;Canela;Orégano;Clavo;Laurel;Azafrán;Nuez moscada;Cúrcuma
Infusiones:Manzanilla;Poleo;Tila;Té verde;Té negro;Hierba luisa;Azúcar;Sacarina
Repostería:Boquillas;Moldes;Levadura;Colorantes;Fideos de colores;Velas cumple;Cortapastas;Anís
Costura:Hilos;Agujas;Botones;Cremalleras;Alfileres;Corchetes;Elástico;Dedales;Imperdibles
Costurero abuela:Botones blancos;Botones negros;Canillas;Bies;Encaje;Automáticos;Cinta métrica;Jaboncillo
Punto y ganchillo:Agujas circulares;Ganchillos;Marcadores;Restos lana;Contador;Pompones
Abalorios:Mostacilla;Cierres;Anillas;Hilo nylon;Cuentas madera;Chafas;Dijes;Cordón cuero
Joyero:Anillos;Pendientes;Collares;Pulseras;Relojes;Gemelos;Plata;Bisutería
Oficina:Clips;Grapas;Bolis;Lápices;Gomas de borrar;Post-it;Subrayadores;Sellos;Celo
Escritorio:plumas;marcadores;tijeras;pegamento;notas;memorias usb;calculadora;tarjetas
Aula 2ºB:Tizas;Imanes;Dados;Regletas;Pegatinas;Punzones;Gomets;Sacapuntas;Fichas
Infantil:Plastilina;Ojos móviles;Purpurina;Limpiapipas;Plumas;Botones grandes;Palitos;Papel seda
Cuarto niños:Canicas;Cochecitos;Muñecos;Cromos;Peonzas;Dinosaurios;Lego ruedas;Puzzle
Lego:Ladrillos;Placas;Ruedas;Ventanas;Muñequitos;Technic;Bisagras;Transparentes
Juegos de mesa:Dados;Fichas;Naipes;Relojes de arena;Dominó;Parchís;Instrucciones
Miniaturas:Peanas;Orcos;Enanos;Pinturas;Césped;Imanes;Brocas 1 mm;Masilla verde
Bici:Parches;Cámaras;Pastillas;Radios;Eslabones;Cables freno;Fundas;Válvulas;Desmontables
Coche:Bujías;Bombillas H7;Fusibles;Abrazaderas;Grapas plástico;Tapacubos;Escobillas;Ambientador
Moto:Chiclés;Juntas;Segmentos;Rodillos;Retenes;Manetas;Tornillos carenado;Intermitentes
Fontanería:Juntas 1/2";Juntas 3/4";Teflón;Racores;Latiguillos;Aireadores;Codos;Tapones;Estopa
Plomería:Llaves de paso;Empaques;Niples;Coples;Tee 1/2;Cinta teflon;Herrajes WC
Brocas:Madera;Metal;Pared;Widia 6;Widia 8;Pala;Coronas;Avellanador;Cristal
Brocas HSS:1 mm;1,5 mm;2 mm;2,5 mm;3 mm;3,5 mm;4 mm;5 mm
Puntas:PH1;PH2;PZ2;Torx 20;Torx 25;Allen;Planas;Vasos;Adaptador
Lijas:Grano 60;Grano 100;Grano 150;Grano 220;Grano 400;Lana acero;Discos;Esponjas
Impresora 3D:Boquillas 0,4;Boquillas 0,8;Teflon;Correas;Rodamientos;Ventiladores;Termistores;Muestras;Espátula
Baño:Horquillas;Coleteros;Bastoncillos;Limas;Cortaúñas;Pinzas;Lentillas;Muestras;Hilo dental
Botiquín:Tiritas;Ibuprofeno;Paracetamol;Gasas;Termómetro;Betadine;Esparadrapo;Colirio;Jarabe
Pastillas:L;M;X;J;V;S;D
Semana:Lunes;Martes;Miércoles;Jueves;Viernes;Sábado;Domingo
Jardín:Semillas tomate;Semillas lechuga;Rábanos;Bulbos;Etiquetas;Alambre;Abono;Guantes;Goteros
Semillas:Zanahoria;Pepino;Calabaza;Pimiento;Albahaca;Perejil;Cilantro;Girasol;Habas
Riego:Codos 16 mm;Tes;Tapones;Goteros 4 l/h;Microtubo;Piquetas;Electroválvula
Pesca:Anzuelos nº 6;Anzuelos nº 10;Plomos;Emerillones;Boyas;Cucharillas;Vinilos;Bajos de línea;Señuelos
Mascotas:Premios;Correa;Quitapulgas;Cepillo;Cascabeles;Cartilla;Bolsitas;Pienso
Acuario:Ventosas;Difusores;Comida escamas;Test pH;Perlón;Macarrón;Plantas
Monedas:Pesetas;Duros;Céntimos;Extranjeras;Conmemorativas;Billetes;Plata;Repes
Sellos:España;América;Europa;Usados;Nuevos;Por clasificar;Charnelas
Minerales:Cuarzo;Pirita;Fósiles;Geodas;Conchas;Malaquita;Aragonito;Arena playas
Trenes N:Vías;Desvíos;Enganches;Figuras;Árboles;Luces;Bridas de vía;Decoders
Maquetas:Calcas;Masilla;Pinceles;Hélices;Cristales;Cadenas;Fotograbado;Palillos;Mástiles
Fotografía:Filtros;Tarjetas SD;Baterías;Tapas;Carretes;Diapositivas;Negativos;Zapata trípode
Música:Púas;Cuerdas;Cejilla;Cañas;Afinador;Jacks;Baquetas;Resina;Boquilla trompeta
Manualidades:Fieltro;Cintas;Goma eva;Silicona;Pegatinas;Troqueles;Sellos;Washi tape;Resina
Pinturas:Blanco;Amarillo;Naranja;Rojo;Azul;Verde;Marrón;Negro;Dorado
Acuarelas:Godets;Pinceles finos;Pinceles gruesos;Carboncillos;Sanguina;Esponja;Tinta china
Entrada:Llaves;Monedas;Mascarillas;Cartas;Gafas;Pañuelos;Tarjeta bus
Llaves:Casa;Trastero;Coche;Buzón;Playa;Pueblo;Vecinos;No sé
Familia:Papá;Mamá;Niños;Abuelos;Perro;Todos
Cajón de sastre:Cosas;Chismes;Trastos;Cachivaches;Por arreglar;Tirar?;Manuales
Papeleo:Facturas;Recibos;Garantías;Seguro;Banco;Hacienda;Colegio;Pendiente;Pagado
Archivo:A-C;D-H;I-M;N-R;S-Z
Cajonera gris:Tornillos largos;Tornillos cortos;Tuercas 1/4;Tuercas 5/16;Rondanas;Pijas;Taquetes;Chilillos
Carpintería:Espigas 6;Espigas 8;Galletas;Cola blanca;Bisagras cazoleta;Soportes balda;Tapatornillos;Guías;Lápiz carpintero
Soldadura:Estaño;Flux;Malla;Puntas soldador;Termorretráctil;Electrodos;Boquillas 0.8;Difusores
Robótica:Servos;Sensores;Motores DC;Ruedas;Arduino;Jumpers;Protoboard;Pantallas;Portapilas
Informática:Memorias RAM;Discos;Tornillos PC;Pasta térmica;Ratones;Conectores RJ45;Latiguillos red;Antenas wifi
Móviles:Fundas;Auriculares;Pincho SIM;Móviles viejos;Protectores;Power bank
Navidad:Figuras belén;Espumillón;Bolas pequeñas;Luces;Lazos;Ganchitos;Estrella
Camping:Piquetas;Mosquetones;Frontal;Navaja;Repelente;Brújula;Cuerda;Mecheros;Silbato
Barco:Grilletes;Poleas;Pasadores;Cabos finos;Ánodos;Bengalas;Impulsor
Tienda:Etiquetas;Rollos caja;Bolsitas;Lazos;Cambio;Vales;Alarmas
Relojería:Pasadores;Coronas;Cristales;Manecillas;Pilas 377;Correas;Juntas tóricas;Volantes
Peluquería:Rulos;Horquillas;Pinzas;Peines;Cuchillas;Tintes;Redecillas
Uñas:Esmaltes;Limas;Tips;Brillantes;Quitaesmalte;Palitos naranjo;Gel
Enfermería:Agujas;Jeringas 2 ml;Jeringas 5 ml;Lancetas;Vendas;Guantes M;Guantes L;Apósitos
Laboratorio:Puntas 200 µl;Puntas 1000 µl;Tubos;Portas;Cubres;Imanes agitador;Parafilm
Café:Espresso;Descafeinado;Cápsulas;Filtros;Cucharillas;Azucarillos;Leche en polvo
Repuestos:Lavadora;Persianas;Aspiradora;Cafetera;Olla rápida;Ventilador;Nevera
Persianas:Topes;Cinta 22 mm;Tapones;Poleas;Tirantes;Discos
Cuero:Remaches;Ojales;Hebillas;Hilo encerado;Sacabocados;Leznas;Tintes
Garage abuelo:bulones;tuercas;arandelas;tarugos;clavos;mechas;fusibles;lamparitas
Cocina chica:Fósforos;Repasadores;Bombillas mate;Yerba;Sorbetes;Banditas;Broches
Sueltos:Tornillitos;Gafas;Relojes;Lupa;Tornillos gafas;Destornilladores
Lavandería:Calcetines sueltos;Pinzas ropa;Quitamanchas;Parches;Botones repuesto;Quitapelusas
Cosas raras:Imanes;Bolas acero;Lentes;Engranajes;Poleas;Ejes;Ventosas;Muelles pequeños
Recuerdos:Dientes leche;Entradas;Fotos carnet;Postales;Pulseras hospital;Cartas;Medallas
Tornillos:3x20;3x30;4x40;4x50;5x60;5x70;sin clasificar
Uniones:Tuercas M6;Tuercas M8;Contratuercas;Varilla roscada;Prisioneros;Tirafondos;Pernos;Chavetas;Pasadores
:tornillos;pilas;cables;otros
Cajones pasillo:Destornilladores;Cinta americana;Cordones;Betún;Metro;Bombillas;Alicates;Super glue
Taller costura:Hombreras;Entretela;Velcro;Ribetes;Lentejuelas;Hilo bordar;Tizas;Patrones
Clase música:Boquillas;Lengüetas 2;Lengüetas 3;Aceite pistones;Paños;Partituras;Diapasón
Despensa:Sobres sopa;Gelatina;Caldo;Frutos secos;Semillas chía;Chicles;Caramelos;Galletas
Colección:Chapas;Llaveros;Pins;Mecheros;Dedales;Canicas;Cajas de cerillas;Abanicos
Zona láser:Lentes;Boquillas;Acrílico 3 mm;Contrachapado;Espejos;Correas;Pines panal
#Italian
Officina:Viti;Dadi;Rondelle;Tasselli;Chiodi;Bulloni;Ganci
Garage:viti legno;viti ferro;dadi;rondelle;rivetti;molle;fascette;varie
Viti M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Inserti ottone
Viti truciolare:3x16;3,5x30;4x40;4,5x50;5x70;6x100;autoforanti
Bulloneria:Dadi M4;Dadi M5;Dadi M6;Dadi M8;Autobloccanti;Dadi ciechi;Galletti;Grani;Barre filettate
Tasselli:Fischer 5;Fischer 6;Fischer 8;Fischer 10;Cartongesso;Chimico;Occhioli
Chiodi:Chiodi 20 mm;Chiodi 40 mm;Groppini;Semenze;Chiodi acciaio;Puntine;Attaccaglie
Ferramenta:Cerniere;Squadrette;Pomelli;Chiavistelli;Reggimensola;Lucchetti;Copiglie;Moschettoni
Punte trapano:Legno;Ferro;Muro;Ø 3;Ø 5;Ø 6;Ø 8;Svasatore;Frese
Inserti:PH2;PZ2;Torx;Brugola;Taglio;Bussole 1/4;Portainserti
Elettricista:Mammut;Fusibili;Interruttori;Frutti Vimar;Nastro isolante;Capicorda;Puntalini;Portalampada;Forbox
Elettronica:Resistenze;Condensatori;Diodi;Transistor;LED;Potenziometri;Integrati;Pulsanti;Relè
Cavi:USB-C;Micro USB;HDMI;Rete;Jack;Caricabatterie;Prolunghe;Adattatori
Pile:Stilo AA;Ministilo AAA;9V;Bottone;Ricaricabili;Scariche
Lampadine:E27;E14;GU10;G9;R7s;Alogene;LED
Idraulica:Guarnizioni 1/2";Guarnizioni 3/4";O-ring;Teflon;Canapa;Raccordi;Rompigetto;Sifoni;Flessibili
Stampa 3D:Ugelli 0.4;Ugelli 0.6;Tubo PTFE;Cinghie;Cuscinetti 608;Ventole;Termistori;Magnetini;Campioni filamento
Bicicletta:Toppe;Camere d'aria;Pattini freno;Raggi;Nippli;Guaine;Falsamaglia;Valvole
Vespa:Getti;Fasce;Candele;Puntine platinate;Cavi frizione;Guarnizioni carter;Paraolio
Auto:Lampadine H7;Fusibili;Clip paraurti;Candele;Spazzole;Bulloni ruota;Copri valvole
Cucina:Tappi;Elastici;Candeline;Fiammiferi;Stuzzicadenti;Mollette;Cavatappi;Cannucce;Spago
Spezie:Origano;Peperoncino;Curcuma;Cannella;Noce moscata;Alloro;Rosmarino;Zafferano;Chiodi garofano
Tisane:Camomilla;Finocchio;Menta;Tè verde;Tè nero;Zenzero;Zucchero;Miele bustine
Dolci:Beccucci;Tagliabiscotti;Lievito;Vanillina;Coloranti;Codette;Pirottini
Caffè:Cialde;Capsule;Decaffeinato;Orzo;Filtri moka;Guarnizioni moka;Cucchiaini
Cucito:Bottoni;Cerniere lampo;Aghi;Spilli;Filo;Elastico;Automatici;Ditali;Spille da balia
Cassetto nonna:Bottoni madreperla;Pizzi;Sbieco;Gessetti;Spoline;Metro;Uncinetti;Passamaneria
Maglia:Ferri circolari;Uncinetti 3-5;Segnapunti;Avanzi lana;Contagiri;Fettuccia
Perline:Conterie;Chiusure;Anellini;Filo nylon;Legno;Ciondoli;Schiaccini;Murrine
Gioielli:Anelli;Orecchini;Collane;Bracciali;Orologi;Spille;Gemelli
Ufficio:Graffette;Punti metallici;Penne;Matite;Gomme;Evidenziatori;Post-it;Francobolli;Timbri
Scuola:Gessetti;Colla stick;Temperini;Righelli;Compasso;Regoli;Pennarelli;Adesivi;Quadretti
Cameretta:Biglie;Macchinine;Figurine;Dinosauri;Lego ruote;Bambole;Trottole;Sorpresine Kinder
Giochi da tavolo:Dadi;Pedine;Carte;Clessidre;Segnalini;Miniature;Regolamenti
Bagno:Forcine;Elastici capelli;Cotton fioc;Limette;Pinzette;Lenti a contatto;Campioncini;Rasoi
Medicine:Cerotti;Tachipirina;Garze;Termometro;Collirio;Disinfettante;Fermenti;Aerosol
Pastiglie:Lun;Mar;Mer;Gio;Ven;Sab;Dom
Orto:Semi pomodoro;Semi zucchine;Rucola;Basilico;Prezzemolo;Cartellini;Legacci;Bulbi;Gocciolatori
Pesca:Ami 8;Ami 12;Piombini;Girelle;Galleggianti;Cucchiaini;Finali;Mosche;Silicone
Animali:Crocchette;Guinzaglio;Antipulci;Spazzola;Sonaglini;Libretto;Sacchetti
Monete:Lire;Centesimi;Euro;Estere;Argento;Banconote;Doppioni;Da pulire
Francobolli:Italia;Vaticano;San Marino;Europa;Usati;Linguelle
Trenini:Binari;Scambi;Ganci;Omini;Alberelli;Lampioni;Decoder;Pantografi
Modellismo:Decal;Stucco;Pennellini;Eliche;Balsa;Catene;Fotoincisioni;Bozzelli
Foto:Filtri;Schede SD;Rullini;Diapositive;Tappi;Batterie;Negativi
Musica:Plettri;Corde Mi;Corde La;Capotasto;Ance;Accordatore;Pece;Spinotti
Colori:Bianco;Giallo;Arancio;Rosso;Blu;Verde;Terra d'ombra;Nero avorio;Oro
Belle arti:Pennini;Sanguigna;Carboncini;Acquerelli;Spatole;Gomma pane;China;Tempere
Ingresso:Chiavi;Monetine;Mascherine;Occhiali;Posta;Gettoni carrello;Fazzoletti
Chiavi:Casa;Cantina;Macchina;Cancello;Mare;Zia;Boh
Famiglia:Papà;Mamma;Giulia;Marco;Nonni;Gatto;Tutti
Documenti:Bollette;Scontrini;Garanzie;Banca;Assicurazione;Condominio;Da pagare;Pagate;730
Cianfrusaglie:Cose;Robe varie;Avanzi;Da riparare;Istruzioni;Non si sa;Buttare?
Falegnameria:Spine 6;Spine 8;Colla vinilica;Lamelli;Cerniere tazza;Reggipiani;Carta vetro 80;Carta vetro 120;Tappini
Saldatura:Stagno;Flussante;Trecciola;Punte;Termorestringente;Elettrodi;Ugelli MIG
Presepe:Pastori;Pecore;Muschio;Lucine;Casette;Sassolini;Re Magi
Campeggio:Picchetti;Tiranti;Torcia;Coltellino;Bussola;Zampironi;Accendini
Barca:Grilli;Moschettoni;Coppiglie;Zinchi;Ago da vela;Girante
Ricambi:Lavatrice;Tapparelle;Aspirapolvere;Caldaia;Forno;Pentola a pressione
Minuteria:rondelle grower;seeger;dadi gabbia;spine elastiche;linguette;ingrassatori;piedini
Laboratorio orologi:Vetri;Corone;Lancette;Anse;Pile 364;Bilancieri;Cinturini
:viti;dadi;pile;altro
#Dutch
Werkplaats:Schroeven;Moeren;Ringen;Pluggen;Spijkers;Bouten;Haken
Schuur links:schroeven;moeren;bouten;ringen;veren;popnagels;diversen
Schroeven M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Inserts
Spaanplaatschroeven:3x16;3,5x30;4x40;4,5x50;5x60;5x80;Gipsplaat;Vlonder
Moeren:M3;M4;M5;M6;M8;Borgmoeren;Dopmoeren;Vleugelmoeren;Slagmoeren
Pluggen:Plug 5 mm;Plug 6 mm;Plug 8 mm;Plug 10 mm;Hollewand;Keilbouten;Gasbeton
Spijkers:Draadnagels 30;Draadnagels 50;Kopspijkers;Asfaltnagels;Nietjes;Krammen;Punaises;Schilderijhaken
IJzerwaren:Scharnieren;Hoekjes;Grendels;Knoppen;Plankdragers;Hangslotjes;Splitpennen;Magneetsnappers;Kabelogen
Boortjes:Hout;Metaal;Steen;Speedboor;Ø 4;Ø 6;Ø 8;Gatzaag;Verzinkboor
Bitjes:PZ2;PH2;Torx 20;Torx 25;Inbus;Sleuf;Doppen;Bithouder
Elektra:Lasdoppen;Wago's;Kroonsteentjes;Zekeringen;Schakelaars;Stekkers;Inbouwdozen;Isolatietape;Krimpkous
Elektronica:Weerstanden;Condensatoren;Diodes;Transistors;LEDjes;Potmeters;IC's;Knopjes;Printjes
Kabels:USB-C;Micro-USB;HDMI;Netwerk;Audio;Opladers;Verloopjes;Verlengsnoer
Batterijen:AA penlite;AAA;9V;Knoopcellen;Oplaadbaar;Leeg
Lampjes:E27;E14;GU10;G4;Halogeen;LED;Kerstlampjes;Starters
Loodgieter:Rubbertjes 1/2";Rubbertjes 3/4";Teflontape;Knelkoppelingen;Kraanleertjes;Perlators;Sifonringen;Beugels 15 mm
3D-printer:Nozzles 0.4;Nozzles 0.6;PTFE;Riemen;Lagers;Fans;Magneetjes;Teststukjes;Spatel
Fiets:Bandenplak;Ventielen;Remblokjes;Spaken;Kettingschakels;Fietslampjes;Bel;Ventieldopjes;Binnenbanden
Auto:Zekeringen;Lampjes H4;Bougies;Slangklemmen;Bekledingsclips;Wielmoeren;Ruitenwissers
Brommer:Sproeiers;Zuigerveren;Pakkingen;Koppelingsveren;Bougiedop;Knipperlichten
Keuken:Kurken;Elastiekjes;Kaarsjes;Lucifers;Prikkers;Clipjes;Flesopener;Theelichtjes;Rommel
Kruiden:Kaneel;Nootmuskaat;Paprikapoeder;Kerrie;Laurier;Tijm;Komijn;Kruidnagel;Ketoembar
Thee:Kamille;Munt;Rooibos;Groene thee;Zoethout;Earl Grey;Suikerzakjes
Bakspullen:Spuitmondjes;Uitstekers;Bakpoeder;Vanillesuiker;Hagelslag;Kleurstof;Cakevormpjes;Marsepein
Naaidoos:Knopen;Ritsen;Naalden;Spelden;Garen;Elastiek;Drukkers;Vingerhoed;Veiligheidsspelden
Naaikamer:Spoeltjes;Biaisband;Kant;Krijtjes;Centimeter;Tornmesje;Klittenband;Lint;Stofjes
Breien & haken:Rondbreinaalden;Haaknaalden;Stekenmarkeerders;Restjes wol;Toerenteller;Pompons
Kralen:Rocailles;Slotjes;Ringetjes;Nylondraad;Houten kralen;Bedels;Knijpkralen;Leer
Sieraden:Ringen;Oorbellen;Kettingen;Armbanden;Horloges;Broches;Kapot
Kantoor:Paperclips;Nietjes;Pennen;Potloden;Gummen;Post-its;Postzegels;Plakband;Markeerstiften
Klaslokaal:Krijt;Magneten;Dobbelstenen;Stickers;Scharen;Lijmstiften;Rekenblokjes;Fiches;Puntenslijpers
Knutselkast:Wiebeloogjes;Chenilledraad;Glitters;Veertjes;Vilt;Klei;Foam;IJslollystokjes;Stempels
Kinderkamer:Knikkers;Autootjes;Poppetjes;Dino's;Playmobil;Strijkkralen;Tollen;Pokémonkaarten
LEGO:Stenen 2x4;Plaatjes;Wielen;Raampjes;Technic;Poppetjes;Doorzichtig;Restjes
Spelletjes:Dobbelstenen;Pionnen;Zandlopers;Kaarten;Damstenen;Spelregels
Badkamer:Haarspeldjes;Elastieken;Wattenstaafjes;Nagelvijl;Pincet;Lenzen;Monsters;Scheermesjes;Floss
Medicijnen:Pleisters;Paracetamol;Verband;Thermometer;Neusspray;Oogdruppels;Jodium;Hoestdrank
Pillen:ma;di;wo;do;vr;za;zo
Tuin:Tomatenzaad;Slazaad;Radijsjes;Bloembollen;Bindtouw;Plantlabels;Druppelaars;Handschoenen
Zaden:Wortel;Boontjes;Pompoen;Komkommer;Peterselie;Bieslook;Zonnebloem;Oost-Indische kers
Visspullen:Haakjes 10;Haakjes 14;Loodjes;Wartels;Dobbers;Spinners;Onderlijnen;Boilies
Huisdieren:Snoepjes;Riem;Vlooienband;Tekentang;Poepzakjes;Kattenkruid;Paspoort
Munten:Guldens;Kwartjes;Dubbeltjes;Stuivers;Euro's;Buitenland;Zilver
Treinen:Rails;Wissels;Koppelingen;Poppetjes;Boompjes;Seinen;Bovenleiding
Foto:Filters;SD-kaartjes;Accu's;Lensdoppen;Dia's;Negatieven;Rolletjes
Muziek:Plectrums;Snaren;Capo;Rietjes;Stemapparaat;Hars;Stokken
Halkast:Sleutels;Kleingeld;Mondkapjes;Zonnebrillen;Post;OV-kaarten;Winkelwagenmuntjes
Sleutels:Voordeur;Achterdeur;Schuur;Auto;Buren;Fietsen;Onbekend
Gezin:Papa;Mama;Sanne;Daan;Opa & oma;Hond;Iedereen
Papieren:Rekeningen;Bonnetjes;Garantie;Verzekering;Belasting;School;Nog doen;Klaar
Rommella:Prullen;Dingetjes;Losse eindjes;Kan weg?;Van alles;Handleidingen
Schilderen:Kwasten;Rollertjes;Schuurpapier 80;Schuurpapier 120;Schuurpapier 240;Afplaktape;Plamuur;Kitspuitjes
Houtbewerking:Deuvels 6;Deuvels 8;Lamellen;Houtlijm;Potscharnieren;Frezen;Lijmklemmetjes;Beitels
Solderen:Tin;Flux;Zuiglitze;Stiften;Draadjes;Derde hand
Caravan:Haringen;Scheerlijnen;Mepal;Zaklamp;Gasslang;Muggenstekkers;Waterpomp
Boot:Harpjes;Blokjes;Musketons;Takelgaren;Zeilnaald;Anode
Kerst:Haakjes;Ballen;Slingers;Piek;Kaartjes;Kribbetje
Sinterklaas:Pepernoten;Cadeaulint;Chocoladeletters;Gedichten;Mijters
:schroeven;spijkers;lampen;tape
Reserveonderdelen:Vaatwasser;Stofzuiger;Senseo;Scheerapparaat;Rolgordijn;Wasmachine
#Polish
Warsztat:Śruby;Nakrętki;Podkładki;Wkręty;Kołki;Gwoździe;Różne
Garaż lewa:śruby;nakrętki;podkładki;wkręty;nity;sprężyny;zawleczki;opaski
Śruby M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Wkładki gwintowane
Wkręty:3x16;3,5x25;3,5x35;4x40;4x50;5x70;GK;Farmerskie;Do blachy
Nakrętki:M3;M4;M5;M6;M8;Samohamowne;Kołpakowe;Motylkowe;Klatkowe
Śruby imbusowe:M4x10;M4x16;M5x20;M5x30;M6x25;M6x40;Dociskowe;Pręty gwint.
Kołki:Fi 6;Fi 8;Fi 10;Do gipsu;Molly;Szybki montaż;Kotwy
Gwoździe:20 mm;40 mm;60 mm;Papiaki;Tapicerskie;Zszywki;Skoble;Pinezki;Haczyki
Okucia:Zawiasy;Kątowniki;Gałki;Zasuwki;Podpórki półek;Kłódki;Karabińczyki;Uchwyty;Zatrzaski
Wiertła:Do drewna;Do metalu;Do betonu;Fi 3;Fi 4;Fi 5;SDS;Otwornice;Pogłębiacz
Bity:PH2;PZ2;Torx;Imbus;Płaskie;Nasadki;Przedłużka
Elektryka:Kostki;Wago;Bezpieczniki;Włączniki;Gniazdka;Wtyczki;Taśma izolacyjna;Koszulki;Tulejki
Elektronika:Rezystory;Kondensatory;Diody;Tranzystory;LEDy;Potencjometry;Układy scalone;Przekaźniki;Kwarce
Kable:USB-C;Micro USB;HDMI;Sieciowe;Audio;Ładowarki;Przejściówki;Zasilacze
Baterie:Paluszki AA;Małe AAA;9V;Pastylki CR2032;Akumulatorki;Zużyte
Żarówki:E27;E14;GU10;G9;Halogeny;LED;Samochodowe
Hydraulika:Uszczelki 1/2";Uszczelki 3/4";Pakuły;Teflon;Kolanka;Nyple;Mufy;Zawory;Perlatory
Druk 3D:Dysze 0.4;Dysze 0.6;Rurki PTFE;Paski GT2;Łożyska;Wentylatory;Magnesy 6x3;Próbki filamentu
Rower:Łatki;Dętki;Klocki;Szprychy;Spinki łańcucha;Linki;Pancerze;Wentyle;Dzwonek
Auto:Świece;Bezpieczniki;Spinki tapicerki;Opaski zaciskowe;Żarówki H7;Korek oleju;Wycieraczki
WSK i Komarek:Dysze gaźnika;Pierścienie;Platynki;Uszczelniacze;Klin;Cewka
Kuchnia:Korki;Gumki;Świeczki;Zapałki;Wykałaczki;Klipsy;Otwieracz;Słomki;Klamerki
Przyprawy:Pieprz;Papryka;Kminek;Majeranek;Cynamon;Goździki;Liść laurowy;Ziele angielskie;Kurkuma
Herbaty:Mięta;Rumianek;Melisa;Zielona;Owocowa;Czarna;Cukier;Lipa
Pieczenie:Foremki;Tylki;Proszek do pieczenia;Cukier waniliowy;Posypka;Barwniki;Papilotki;Drożdże
Szycie:Guziki;Zamki;Igły;Szpilki;Nici;Gumka;Zatrzaski;Naparstki;Agrafki
Pracownia:Bębenki;Koronka;Lamówka;Kreda;Rzepy;Haftki;Cekiny;Wstążki;Mulina
Druty i szydełko:Druty na żyłce;Szydełka;Znaczniki;Resztki włóczki;Licznik rzędów;Pompony
Koraliki:Toho;Zapięcia;Kółeczka;Żyłka;Drewniane;Zawieszki;Rzemyki;Bigle
Biżuteria:Pierścionki;Kolczyki;Łańcuszki;Bransoletki;Zegarki;Broszki;Bursztyny
Biurko:Spinacze;Zszywki;Długopisy;Ołówki;Gumki;Karteczki;Zakreślacze;Znaczki;Pendrive'y
Klasa 2a:Kreda;Magnesy;Kostki;Liczmany;Naklejki;Nożyczki;Kleje;Temperówki;Cyrkle
Pokój dzieci:Resoraki;Kulki;Ludziki;Dinozaury;Karty;Skarby;Klocki;Kredki
Lego:Klocki 2x4;Płytki;Koła;Okna;Technic;Figurki;Przezroczyste
Gry:Kostki;Pionki;Klepsydry;Żetony;Karty;Znaczniki HP;Instrukcje
Łazienka:Wsuwki;Gumki do włosów;Patyczki;Pilniki;Pęseta;Próbki;Maszynki;Soczewki
Apteczka:Plastry;Bandaże;Apap;Termometr;Krople do oczu;Gaza;Syrop;Woda utleniona;Maści
Leki:Pn;Wt;Śr;Czw;Pt;Sob;Nd
Ogród:Nasiona pomidorów;Rzodkiewka;Sałata;Cebulki;Etykietki;Sznurek;Rękawiczki;Kroplowniki
Nasiona:Marchew;Ogórek;Dynia;Koperek;Pietruszka;Szczypiorek;Nagietek;Groszek;Słonecznik
Wędkarstwo:Haczyki nr 8;Haczyki nr 12;Ciężarki;Krętliki;Spławiki;Błystki;Gumy;Przypony;Woblery
Zwierzaki:Smaczki;Smycz;Na kleszcze;Kocimiętka;Woreczki;Książeczka zdrowia
Monety:PRL;Grosze;Zagraniczne;Srebrne;Banknoty;Dublety;2 zł GN
Kolejka TT:Złączki;Zwrotnice;Sprzęgi;Ludziki;Drzewka;Semafory;Szutr
Modelarnia:Kalkomanie;Szpachla;Pędzelki;Śmigła;Blaszki;Aerograf;Humbrole
Foto:Filtry;Karty SD;Klisze;Dekielki;Slajdy;Akumulatory;Statyw
Muzyka:Kostki;Struny;Kapodaster;Stroiki;Stroik elektr.;Kalafonia;Jacki;Pałki
Przedpokój:Klucze;Drobne;Maseczki;Okulary;Listy;Żetony;Sznurówki
Klucze:Dom;Piwnica;Garaż;Działka;Sąsiedzi;Skrzynka;Nie wiem
Rodzina:Mama;Tata;Zosia;Antek;Babcia;Pies;Wspólne
Papiery:Rachunki;Paragony;Gwarancje;Umowy;ZUS;Szkoła;Do zapłaty;Zapłacone
Przydasie:Duperele;Pierdółki;Do naprawy;Resztki;Nie ruszać;Wyrzucić?
Stolarnia:Kołki drewniane 8;Lamelki;Papier 80;Papier 120;Papier 240;Klej do drewna;Zawiasy puszkowe;Frezy;Konfirmaty
Lutowanie:Cyna;Topnik;Plecionka;Groty;Kalafonia;Trzecia ręka
Święta:Haczyki;Bombki;Lampki;Łańcuch;Opłatek;Wstążki do prezentów
Pasieka:Matki;Klateczki;Gwoździki do ramek;Etykiety miód;Pisak opalitki
Części zamienne:Pralka;Odkurzacz;Zmywarka;Rolety;Mikser;Kosiarka
:wkręty;kołki;baterie;reszta
Kosmetyczka:Lakiery;Cążki;Tipsy;Cyrkonie;Rzęsy;Pędzle
#Portuguese
Oficina:Parafusos;Porcas;Anilhas;Buchas;Pregos;Ganchos;Diversos
Oficina 2:parafusos madeira;parafusos chapa;porcas;arruelas;rebites;molas;abraçadeiras
Parafusos M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Insertos
Parafusos:3x16;3,5x25;3,5x40;4x50;5x60;6x80;Sextavado;Allen;Pladur
Porcas:M4;M5;M6;M8;Autotravante;Borboleta;Cega;Garra;1/4"
Buchas:Bucha 5;Bucha 6;Bucha 8;Bucha 10;Drywall;Gesso;Chumbador
Pregos:10x10;12x12;15x15;17x27;Taxinhas;Grampos;Percevejos;Escápulas
Ferragens:Dobradiças;Cantoneiras;Puxadores;Trincos;Suportes prateleira;Cadeados;Pitões;Rodízios;Fechos
Brocas:Madeira;Metal;Concreto;Vídea 6;Vídea 8;3 mm;5 mm;Serra copo;Escareador
Pontas:Phillips;Fenda;Torx;Pozidriv;Soquetes;Bits longos;Encaixe
Elétrica:Tomadas;Interruptores;Fusíveis;Fita isolante;Conectores;Terminais;Bocais;Disjuntores;Plugues
Eletrônica:Resistores;Capacitores;Diodos;Transistores;LEDs;Potenciômetros;CIs;Relés;Chaves
Cabos:USB-C;Micro USB;HDMI;Rede;P2;Carregadores;Fontes;Adaptadores
Pilhas:AA;AAA;9V;Moeda;Recarregáveis;Usadas;Comandos
Lâmpadas:E27;E14;GU10;LED;Halogéneo;Casquilhos;Pisca-pisca
Hidráulica:Vedantes;Joelho 20 mm;Luva 25;Veda rosca;Torneira;Registro;Anel O-ring;Sifão;Redução 3/4
Canalização:Juntas 1/2;Juntas 3/4;Teflon;Bichas;Filtros torneira;Estopa;Uniões
Impressora 3D:Bicos 0.4;Bicos 0.6;Tubo PTFE;Correias;Rolamentos;Ventoinhas;Ímãs;Amostras;Espátula
Bicicleta:Remendos;Câmaras de ar;Pastilhas;Raios;Elos;Cabos;Válvulas;Selim
Carro:Velas;Fusíveis;Grampos forro;Lâmpadas H7;Braçadeiras;Palhetas;Porcas de roda
Cozinha:Rolhas;Elásticos;Velas;Fósforos;Palitos;Molas;Abre-latas;Saca-rolhas;Tralha
Temperos:Orégano;Colorau;Cominho;Canela;Louro;Noz-moscada;Açafrão;Cravinho;Pimenta do reino
Chás:Camomila;Cidreira;Hortelã;Erva-doce;Chá preto;Boldo;Açúcar;Adoçante
Confeitaria:Bicos de confeitar;Cortadores;Fermento;Corantes;Granulado;Forminhas;Velinhas;Topo de bolo
Costura:Botões;Zíper;Agulhas;Alfinetes;Linhas;Elástico;Colchetes;Dedal;Alfinetes de ama
Costura avó:Fechos éclair;Carrinhos de linhas;Rendas;Viés;Giz;Fita métrica;Molas de pressão;Bobines
Crochê e tricô:Agulhas circulares;Agulhas de crochê;Marcadores;Restos de lã;Barbante;Pompons
Missangas:Miçangas;Fechos;Argolas;Fio nylon;Pérolas;Pingentes;Entremeios;Canutilhos
Bijuterias:Anéis;Brincos;Colares;Pulseiras;Relógios;Tarraxas;Broches
Escritório:Clipes;Agrafos;Canetas;Lápis;Borrachas;Post-it;Selos;Grampeador;Marca-texto
Sala de aula:Giz;Ímanes;Dados;Autocolantes;Tesouras;Colas;Afias;Réguas;Carimbos
Quarto das crianças:Carrinhos;Berlindes;Bonecos;Dinossauros;Figurinhas;Lego rodas;Massinha;Pião
Artesanato:Feltro;EVA;Fitas;Olhinhos;Lantejoulas;Cola quente;Biscuit;Guardanapos;Penas
WC:Ganchos cabelo;Cotonetes;Limas;Corta-unhas;Pinças;Amostras;Fio dental;Lentes
Remédios:Dipirona;Pensos;Band-aid;Termómetro;Gaze;Colírio;Soro;Pomadas;Vitaminas
Semana:Seg;Ter;Qua;Qui;Sex;Sáb;Dom
Horta:Sementes tomate;Alface;Coentros;Salsa;Couve;Etiquetas;Arame;Adubo;Gotejadores
Sementes:Cenoura;Abóbora;Pepino;Feijão;Manjericão;Cebolinha;Girassol;Rúcula;Quiabo
Pesca:Anzóis nº 4;Anzóis nº 8;Chumbadas;Destorcedores;Boias;Amostras;Estralhos;Iscas;Girador
Bichos:Petiscos;Trela;Coleira;Antipulgas;Saquinhos;Vacinas;Escova
Moedas:Escudos;Cruzeiros;Centavos;Cêntimos;Estrangeiras;Prata;Repetidas
Música:Palhetas;Cordas nylon;Cordas aço;Capotraste;Afinador;Baquetas;Cavaquinho;Breu
Fotografia:Filtros;Cartões SD;Tampas;Rolos;Negativos;Baterias;Slides
Pinturas:Pincéis;Aguarelas;Guache;Carvão;Lixa 80;Lixa 120;Lixa 220;Massa corrida;Rolinhos
Entrada:Chaves;Trocos;Máscaras;Óculos;Correio;Guarda-chuva;Passe
Chaves:Casa;Garagem;Portão;Carro;Praia;Sogra;Sei lá
Família:Pai;Mãe;Beatriz;Tiago;Avós;Cão;Todos
Papelada:Faturas;Recibos;Garantias;Banco;IRS;Condomínio;Escola;A pagar;Pago
Gaveta da bagunça:Coisas;Bugigangas;Consertar;Sobras;Manuais;Deitar fora?
Marcenaria:Cavilhas 6;Cavilhas 8;Cola branca;Tapa-furos;Corrediças;Minifix;Dobradiça caneco;Fresas;Formões
Solda:Estanho;Fluxo;Malha;Ponteiras;Termorretrátil;Eletrodos;Suporte
Natal:Bolas;Presépio;Laços;Fitas;Estrela;Ganchinhos
Salão:Grampos;Bobes;Esmaltes;Lixas;Cílios;Pentes;Toucas;Alicates
Barco:Manilhas;Moitões;Mosquetões;Ânodos;Cabinhos;Rotor
Modelismo:Decalques;Betume;Hélices;Pincéis 00;Figuras;Carris;Engates;Árvores
:parafusos;pilhas;cabos;outros
#Swedish
Verkstan:Skruvar;Muttrar;Brickor;Plugg;Spik;Bultar;Krokar
Garaget:träskruv;plåtskruv;muttrar;brickor;popnitar;fjädrar;slangklämmor;blandat
Skruv M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Gänginsatser
Träskruv:3x20;3,5x35;4x40;4,5x50;5x70;Gipsskruv;Trallskruv;Fransk skruv
Muttrar:M4;M5;M6;M8;Låsmutter;Vingmutter;Kupolmutter
Beslag:Gångjärn;Vinklar;Knoppar;Hasp;Hyllbärare;Hänglås;Saxsprintar;Karbinhakar
Borr:Trä;Metall;Betong;Ø 3;Ø 4;Ø 6;Hålsåg;Försänkare
Bits:Torx;PH2;PZ2;Insex;Spår;Hylsor;Bitshållare
El:Sockerbitar;Säkringar;Strömbrytare;Stickproppar;Eltejp;Krympslang;Kabelskor;Buntband
Elektronik:Motstånd;Kondensatorer;Dioder;Transistorer;Lysdioder;Potentiometrar;Kretsar;Sensorer
Sladdar:USB-C;Micro-USB;HDMI;Nätverk;Laddare;Adaptrar;Hörlurar
Batterier:AA;AAA;9V;Knappceller;Laddningsbara;Urladdade
VVS:Packningar 1/2";Packningar 3/4";Gängtejp;Lin;Kopplingar;O-ringar;Strålsamlare
3D-skrivare:Munstycken 0,4;Munstycken 0,6;Remmar;Lager;Fläktar;Magneter;Provbitar
Cykel:Lagningslappar;Ventiler;Bromsklossar;Ekrar;Kedjelås;Vajrar;Reflexer;Pakethållare
Bilen:Tändstift;Lampor H7;Säkringar;Klips;Hjulbultar;Torkarblad;P-skiva
Kök:Korkar;Gummisnoddar;Tårtljus;Tändstickor;Tandpetare;Påsklämmor;Värmeljus;Ostbågar
Kryddor:Kanel;Kardemumma;Saffran;Kummin;Timjan;Lagerblad;Vitpeppar;Dill;Kryddnejlika
Bakning:Pepparkaksformar;Bakpulver;Vaniljsocker;Pärlsocker;Strössel;Spritstyllar;Muffinsformar
Sylådan:Knappar;Blixtlås;Nålar;Knappnålar;Sytråd;Resår;Tryckknappar;Fingerborg;Säkerhetsnålar
Stickning:Rundstickor;Virknålar;Maskmarkörer;Garnrester;Varvräknare;Strumpstickor
Pysselhörnan:Pärlor;Piprensare;Paljetter;Klistermärken;Filt;Lim;Glitter;Glasspinnar;Hobbyögon
Smycken:Ringar;Örhängen;Halsband;Armband;Klockor;Broscher
Kontoret:Gem;Häftklamrar;Pennor;Suddgummin;Frimärken;Häftstift;Tejp;Notisar
Barnrummet:Kulor;Bilar;Gubbar;Dinosaurier;Lego hjul;Pokémonkort;Hårspännen
Badrum:Bomullspinnar;Nagelsax;Pincett;Hårsnoddar;Linser;Tandtråd;Prover
Medicin:Plåster;Alvedon;Ipren;Termometer;Gasbinda;Nässpray;Allergi;Sårtvätt
Dosett:mån;tis;ons;tors;fre;lör;sön
Trädgård:Tomatfrön;Sallad;Rädisor;Lökar;Etiketter;Ståltråd;Morötter;Solrosor
Fiske:Krokar;Sänken;Flöten;Lekande;Skeddrag;Jiggar;Tafsar;Pimplar;Flugor
Hallen:Nycklar;Mynt;Solglasögon;Post;Vantar;Hundkoppel;Skokräm
Nycklar:Huset;Stugan;Båten;Bilen;Förrådet;Grannen;Okända
Papper:Kvitton;Räkningar;Garantier;Försäkring;Skatten;Skolan;Att göra
Skräplådan:Prylar;Smått & gott;Bra att ha;Trasigt;Bruksanvisningar;Vet ej
Musik:Plektrum;Strängar;Capo;Stämapparat;Rörblad;Trumpinnar
#Danish
Værksted:Skruer;Møtrikker;Skiver;Rawlplugs;Søm;Bolte;Kroge
Skuret:skruer;møtrikker;spændeskiver;popnitter;fjedre;spændebånd;diverse
Skruer:3,5x25;4x40;5x60;Gipsskruer;Spånskruer;Terrasseskruer;M3;M4
Elektronik:Modstande;Kondensatorer;Dioder;Lysdioder;Knapper;Relæer;Ledninger
El:Sikringer;Stikpropper;Kronemuffer;Afbrydere;Pærer E27;Pærer E14;Krympeflex;Isolerbånd
Cykelværksted:Lappegrej;Ventiler;Bremseklodser;Eger;Kædeled;Slanger;Kabler
Køkken:Propper;Elastikker;Fødselsdagslys;Tændstikker;Tandstikker;Fyrfadslys;Poseklemmer
Krydderier:Kanel;Kommen;Karry;Laurbær;Timian;Muskatnød;Nelliker
Syskrin:Knapper;Lynlåse;Nåle;Knappenåle;Tråd;Elastik;Trykknapper;Fingerbøl
Perler & hobby:Hama-perler;Piberensere;Rulleøjne;Limstifter;Karton;Garn;Låse;Ørekroge
Kontor:Clips;Hæfteklammer;Kuglepenne;Blyanter;Viskelædere;Frimærker;Tegnestifter
Badeværelse:Vatpinde;Neglesaks;Hårelastikker;Pincet;Plaster;Panodil;Kontaktlinser
Entré:Nøgler;Mønter;Solbriller;Handsker;Kvitteringer;Hundeposer
Rodeskuffe:Dimser;Småting;Rester;Skal ordnes;Manualer;Ved ikke
Piller:man;tir;ons;tor;fre;lør;søn
#Norwegian
Verksted:Skruer;Muttere;Skiver;Plugger;Spiker;Bolter;Kroker;Diverse
Boden:treskruer;gipsskruer;maskinskruer;muttere;låsemuttere;skiver;splinter;strips
Bor:Tre;Metall;Mur;3 mm;5 mm;8 mm;Bits;Hullsag
Elektrisk:Sikringer;Sukkerbiter;Støpsler;Lyspærer;Koblingsbokser;Krympestrømpe;Batterier;Ladere
Sykkel:Lappesaker;Bremseklosser;Eiker;Ventiler;Kjedelås;Lykter;Slanger
Hytta:Fyrstikker;Stearinlys;Spillkort;Terninger;Skismurning;Nøkler;Lommelykt;Myggspray
Fisketur:Kroker;Søkker;Dupper;Svivler;Sluker;Fluer;Fortom;Pilker
Sysaker:Knapper;Glidelås;Nåler;Tråd;Strikk;Strikkepinner;Heklenåler;Garnrester
Kjøkkenskuff:Korker;Kakelys;Tannpirkere;Gummistrikk;Kakepynt;Ostehøvel;Tekluter
Barna:Klinkerkuler;Legohjul;Klistremerker;Fargeblyanter;Biler;Dyr;Skatter
Bad:Bomullspinner;Neglesaks;Hårstrikk;Paracet;Tannbørster;Linser
Rotskuff:Småplukk;Rusk og rask;Må fikses;Kvitteringer;Bruksanvisninger;???
#Czech
Dílna:Šrouby;Matice;Podložky;Vruty;Hmoždinky;Hřebíky;Různé
Garáž:šrouby;matky;podložky;nýty;pružiny;závlačky;hadicové spony
Šrouby:M3x10;M3x16;M4x20;M5x25;M6x30;M8x40;Imbus;Závitové tyče
Vruty:3x20;3,5x35;4x40;5x60;Sádrokarton;Do plechu;Terasové
Vrtáky:Do dřeva;Do kovu;Do betonu;Bity;Závitníky;Frézky;Pilové listy
Elektro:Pojistky;Svorky;Vypínače;Zásuvky;Dutinky;Bužírky;Izolačka;Stahovací pásky
Elektronika:Odpory;Kondenzátory;Diody;Tranzistory;LEDky;Trimry;Integráče;Konektory
Kabely a baterie:USB-C;HDMI;Nabíječky;Tužkové AA;Mikrotužkové;Knoflíkové;Žárovky
Voda:Těsnění 1/2";Těsnění 3/4";Teflon;Koudel;Fitinky;Perlátory;Kolínka
Kolo:Lepení;Duše;Špalky;Dráty;Bowdeny;Ventilky;Blikačky
Kuchyň:Zátky;Gumičky;Svíčky;Sirky;Párátka;Vykrajovátka;Kypřicí prášek;Kolíčky
Koření:Kmín;Paprika;Majoránka;Skořice;Hřebíček;Bobkový list;Nové koření
Šití:Knoflíky;Zipy;Jehly;Špendlíky;Nitě;Guma;Patentky;Náprstek
Tvoření:Korálky;Flitry;Stužky;Lepidla;Razítka;Fimo;Bavlnky;Ketlovací jehly
Kancelář:Sponky;Propisky;Tužky;Gumy;Lepíky;Známky;Připínáčky;Účtenky
Lékárnička:Náplasti;Paralen;Obvazy;Teploměr;Kapky;Mastičky;Klíšťata
Léky:Po;Út;St;Čt;Pá;So;Ne
Rybářské:Háčky;Olůvka;Splávky;Obratlíky;Třpytky;Návazce
Zahrada:Semínka rajčat;Ředkvičky;Mrkev;Hrášek;Kopr;Cibulky;Jmenovky;Provázek
Šuplík:Krámy;Drobnosti;Klíče;Na opravu;Zbytky;Návody;Mince
#Slovak
Dielňa:Skrutky;Matice;Podložky;Príchytky;Klince;Hmoždinky;Rôzne
Pivnica:skrutky do dreva;samorezky;nity;pružiny;vrtáky;brúsny papier;sťahovacie pásky
Kuchyňa:Zápalky;Sviečky;Špáradlá;Gumičky;Škorica;Klinčeky;Rasca;Bobkový list
Krajčírka:Gombíky;Ihly;Nite;Zipsy;Špendlíky;Čipky;Háčiky;Vlna
Chodba:Kľúče;Drobné;Baterky;Žiarovky;Známky;Účty;Okuliare
#Russian
Гараж:Болты;Гайки;Шайбы;Саморезы;Дюбели;Гвозди;Разное
Мастерская:болты М6;болты М8;гайки М6;гровер;шпильки;заклёпки;хомуты;пружины
Саморезы:3,5х25;3,5х35;4,2х16;4х50;по дереву;по металлу;клопы;конфирмат
Свёрла:3 мм;4 мм;5 мм;буры;коронки;биты;метчики
Электрика:Клеммы Ваго;Розетки;Предохранители;Изолента;Термоусадка;Лампочки;Батарейки
Радиодетали:Резисторы;Конденсаторы;Диоды;Транзисторы;Светодиоды;Микросхемы;Кнопки;Разъёмы
Сантехника:Прокладки 1/2;Прокладки 3/4;Фум-лента;Лён;Аэраторы;Фитинги
Рукоделие:Пуговицы;Молнии;Иголки;Булавки;Нитки;Бисер;Крючки;Ленты;Мулине
Кухня:Корица;Перец;Лавровый лист;Гвоздика;Спички;Свечи;Резинки
Рыбалка:Крючки №6;Грузила;Поплавки;Блёсны;Вертлюги;Поводки;Мормышки
Аптечка:Пластырь;Бинты;Градусник;Капли;Йод;От головы;Витамины
Прихожая:Ключи;Мелочь;Квитанции;Зарядки;Очки;Всякая всячина
#Ukrainian
Майстерня:Гвинти;Гайки;Шайби;Саморізи;Дюбелі;Цвяхи;Різне
Гараж:болти;свердла;біти;хомути;запобіжники;ізолента;пружинки
Шухляда:Батарейки;Лампочки;Ключі;Скріпки;Олівці;Гумки;Дрібнички
Швейне:Ґудзики;Голки;Нитки;Блискавки;Шпильки;Намистини;Стрічки
Кухня:Кориця;Перець;Сірники;Свічки;Насіння;Чай;Лавровий лист
Город:Огірки;Помідори;Морква;Кріп;Квасоля;Соняшник
#Finnish
Verstas:Ruuvit;Mutterit;Aluslevyt;Tulpat;Naulat;Pultit;Koukut;Sekalaiset
Autotalli:puuruuvit;kipsiruuvit;popniitit;jouset;letkunkiristimet;nippusiteet;poranterät;sulakkeet
Sähkö:Vastukset;Kondensaattorit;Ledit;Johdot;Laturit;Paristot;Lamput;Kutistesukka
Keittiö:Kaneli;Kardemumma;Kynttilät;Tulitikut;Kumilenkit;Hammastikut;Pullonkorkit
Käsityöt:Napit;Vetoketjut;Neulat;Langat;Helmet;Puikot;Virkkuukoukut;Kuminauha
Mökki:Avaimet;Uistimet;Kohot;Painot;Laastarit;Hyttyskarkote;Pelikortit;Siemenet
Romulaatikko:Kuitit;Kynät;Klemmarit;Kolikot;Muut;Korjattavat
#Hungarian
Műhely:Csavarok;Anyák;Alátétek;Tiplik;Szögek;Kampók;Vegyes
Garázs:facsavar;lemezcsavar;önzáró anya;popszegecs;rugók;bilincsek;fúrószárak;biztosítékok
Elektronika:Ellenállások;Kondenzátorok;Diódák;LED-ek;Kapcsolók;Elemek;Töltők;Izzók
Konyha:Fahéj;Pirospaprika;Bors;Gyertyák;Gyufa;Fogpiszkáló;Befőttesgumi
Varrás:Gombok;Cipzárak;Tűk;Cérna;Gyöngyök;Csipke;Horgolótű;Patentok
Előszoba:Kulcsok;Aprópénz;Szemüveg;Bélyegek;Számlák;Ragtapasz;Tollak
#Turkish
Atölye:Vidalar;Somunlar;Pullar;Dübeller;Çiviler;Cıvatalar;Kancalar;Muhtelif
Garaj:ağaç vidası;sac vidası;perçin;yaylar;kelepçe;matkap uçları;sigortalar;zımpara
Elektronik:Dirençler;Kondansatörler;Diyotlar;LED'ler;Kablolar;Piller;Şarj aletleri;Ampuller
Mutfak:Tarçın;Kimyon;Karabiber;Nane;Mumlar;Kibrit;Kürdan;Lastikler
Dikiş kutusu:Düğmeler;Fermuarlar;İğneler;İplikler;Boncuklar;Çıtçıt;Tığlar;Yüksük
Çekmece:Anahtarlar;Bozuk para;Faturalar;Kalemler;Ataşlar;Yara bandı;Ivır zıvır
#Romanian
Atelier:Șuruburi;Piulițe;Șaibe;Dibluri;Cuie;Nituri;Cârlige;Diverse
Garaj:holsuruburi;autoforante;burghie;arcuri;coliere;sigurante;becuri;garnituri 1/2
Electronice:Rezistențe;Condensatoare;Diode;LED-uri;Cabluri;Baterii;Încărcătoare;Mufe
Bucătărie:Scorțișoară;Boia;Piper;Lumânări;Chibrituri;Scobitori;Elastice;Dopuri
Croitorie:Nasturi;Fermoare;Ace;Ață;Mărgele;Andrele;Capse;Dantelă
Hol:Chei;Mărunțiș;Chitanțe;Ochelari;Plasturi;Pixuri;Agrafe;Semințe
#Japanese
作業台:ネジ;ナット;ワッシャー;釘;アンカー;フック;その他
ガレージ:M3 ネジ;M4 ネジ;M5 ボルト;木ネジ;タッピング;バネ;結束バンド;ドリル刃
電子部品:抵抗;コンデンサ;ダイオード;LED;トランジスタ;スイッチ;ケーブル;はんだ
引き出し:電池;電球;鍵;切手;ハサミ;ペン;クリップ;輪ゴム;説明書
裁縫箱:ボタン;ファスナー;針;糸;まち針;ビーズ;ゴムひも;毛糸
キッチン:七味;シナモン;ごま;爪楊枝;ろうそく;マッチ;お茶
薬箱:絆創膏;風邪薬;体温計;目薬;綿棒;湿布;ビタミン
子供部屋:レゴ;ミニカー;ビー玉;シール;色鉛筆;折り紙;ポケモンカード
釣り道具:釣り針;おもり;ウキ;ルアー;サルカン;糸
#bins in drawers
Batteries:AA;AAA;C;D;9V;CR2032;CR2025;LR44;18650;empty;charge
Batteries:AA;AAA;9V;coin cells;dead ones;charger
Batterien:AA;AAA;Knopfzellen;9V Block;leer;voll;Akkus
Piles:AA;AAA;9V;piles bouton;vides;chargeur
Pilas:AA;AAA;9V;de botón;gastadas;cargador
Batterijen:AA;AAA;knoopcellen;leeg;opladers
Batterier:AA;AAA;knappceller;tomma;laddare
Baterie:AA;AAA;9V;CR2032;zużyte
Cutlery:Knives;Forks;Spoons;Teaspoons;Tea;Cake;Dessert;Steak;Kids;Serving;Chopsticks;Straws
Cutlery:Forks;Spoons;Knives;Small spoons;Small forks;Soup spoons;Butter knives
Besteck:Messer;Gabeln;Löffel;Teelöffel;Kuchengabeln;Kaffeelöffel;Steakmesser;Kinder;Vorlegebesteck
Couverts:Couteaux;Fourchettes;Cuillères;Petites cuillères;Cuillères à café;Couteaux à steak;Enfants
Cubiertos:Cuchillos;Tenedores;Cucharas;Cucharillas;Postre;Niños;Palillos
Posate:Coltelli;Forchette;Cucchiai;Cucchiaini;Dolce;Bambini
Bestek:Messen;Vorken;Lepels;Theelepels;Gebakvorkjes;Kinderbestek
Bestick:Knivar;Gafflar;Skedar;Teskedar;Kakgafflar;Smörknivar
Bestik:Knive;Gafler;Skeer;Teskeer;Kagegafler
Talheres:Facas;Garfos;Colheres;Colheres de chá;Sobremesa;Crianças
Sztućce:Noże;Widelce;Łyżki;Łyżeczki;Deser;Dzieci
Příbory:Nože;Vidličky;Lžíce;Lžičky;Dezertní
Aterimet:Veitset;Haarukat;Lusikat;Teelusikat;Lapset
Приборы:Ножи;Вилки;Ложки;Чайные;Десерт;Детские
Kitchen:Peeler;Whisk;Tongs;Spatula;Ladle;Corkscrew;Can opener;Bag clips;Matches;Thermometer;Garlic press;Zester;Pizza cutter;Measuring spoons;Scissors;Lids;Straws;Toothpicks;Candles;Rubber bands;Twist ties;Sharp!
Küche:Sparschäler;Schneebesen;Zange;Pfannenwender;Kelle;Korkenzieher;Dosenöffner;Clips;Streichhölzer;Thermometer;Reibe;Schere;Deckel;Zahnstocher;Kerzen;Gummibänder;Scharf!
Cuisine:Éplucheur;Fouet;Pince;Spatule;Louche;Tire-bouchon;Ouvre-boîte;Pinces à sac;Allumettes;Râpe;Ciseaux;Bougies;Élastiques
Cocina:Pelador;Batidor;Pinzas;Espátula;Cucharón;Sacacorchos;Abrelatas;Clips;Cerillas;Rallador;Tijeras;Velas;Gomas
Cucina:Pelapatate;Frusta;Pinze;Spatola;Mestolo;Cavatappi;Apriscatole;Mollette;Fiammiferi;Grattugia;Forbici;Tappi
Keuken:Dunschiller;Garde;Tang;Spatel;Kurkentrekker;Blikopener;Clips;Lucifers;Rasp;Schaar;Elastiekjes
Kök:Skalare;Visp;Tång;Stekspade;Slev;Osthyvel;Korkskruv;Konservöppnare;Påsklämmor;Tändstickor;Sax;Ljus
Кухня:Ножи;Вилки;Ложки;Пакеты;Крышки;Спички;Щипцы;Лопатки;Открывалка
Junk drawer:Keys;Tape;Scissors;Batteries;Pens;Coins;Stamps;Glue;Lighter;Candles;Tape measure;Rubber bands;Cables;Chargers;Buttons;Mystery;Receipts;Sunglasses;Matches;Take out menus
Krimskrams:Schlüssel;Kleber;Schere;Batterien;Stifte;Münzen;Briefmarken;Feuerzeug;Teelichter;Maßband;Gummibänder;Kabel;Ladekabel;Knöpfe;Sonstiges
Fourre-tout:Clés;Scotch;Ciseaux;Piles;Stylos;Monnaie;Timbres;Colle;Briquet;Bougies;Mètre;Élastiques;Câbles;Divers
Desk:Pens;Pencils;Markers;Highlighters;Scissors;Tape;Clips;Pins;Sticky notes;Stamps;Erasers;Ruler;Stapler;Staples;USB;SD;Cards;Rubber bands;Sharpener;Glue;Binder clips;Paper clips;Lead 0.5;Ink
Schreibtisch:Stifte;Bleistifte;Marker;Textmarker;Schere;Tesa;Klammern;Pins;Haftnotizen;Briefmarken;Radierer;Lineal;Locher;USB;Büroklammern;Spitzer
Bureau:Stylos;Crayons;Feutres;Surligneurs;Ciseaux;Scotch;Trombones;Punaises;Post-it;Timbres;Gommes;Règle;Agrafes;Clés USB
Escritorio:Bolis;Lápices;Rotuladores;Tijeras;Celo;Clips;Chinchetas;Notas;Sellos;Gomas;Regla;Grapas;USB
Drills:1 - 5 mm;5 - 10 mm;Wood;Metal;Masonry;Spade;Countersink;Hole saws;Center punch;Forstner;Step drill;Deburr
Drills:metric;inch;HSS;cobalt;carbide;masonry;SDS;glass;spares;broken
Bohrer:Holz;Metall;Stein;Forstner;Senker;Stufenbohrer;Lochsäge;HSS
Bits:PH1;PH2;PH3;PZ1;PZ2;PZ3;T10;T15;T20;T25;T27;T30;T40;Hex;Hex 3;Hex 4;Hex 5;Hex 6;SL;Square;Long;Holder;Nut drivers;Impact
Sockets:1/4";3/8";1/2";Deep;Shallow;Metric;SAE;Impact;Ratchet;Extensions;Adapters;Swivel;Spark plug
Wrenches:Metric;SAE;Adjustable;Stubby;Ratcheting;Flare nut;8 - 19;6 - 22;Hex keys;Torque
Schlüssel:Metrisch;Zoll;Inbus;Torx;Maul;Ring;Nüsse;Ratsche;Verlängerung
Screwdrivers:Phillips;Flat;Torx;Precision;Hex;Nut drivers;Insulated;Small;Pozi;Picks
Pliers:Needle nose;Cutters;Combination;Channel locks;Strippers;Crimper;Snap ring;Locking
Hex keys:Metric;Inch;Ball end;T-handle;Torx;Long;Short
Mill tooling:ER11;ER16;ER20;ER32;End mills;3 mm;4 mm;6 mm;6 mm 2FL;8 mm;10 mm;12 mm;16 mm;Ball nose;Chamfer;Collets;Nuts;Keys;Taps;Reamers;Edge finder;Parallels;Inserts
Lathe:Inserts;Boring bars;Turning;Parting;Threading;Centers;Drills;Collets;Keys;Indicators
Taps & dies:M3;M4;M5;M6;M8;M10;M12;Handles;Dies;Bottoming;Plug;1/4-20;10-32
M3:5;6;8;10;12;16;20;25;30;Nuts;Washers;Nylocs;Inserts
M4:6;8;10;12;16;20;25;30;40;Nuts;Washers;Lock nuts
M5:8;10;12;16;20;25;30;40;50;Nuts;Washers;Spring washers
M3:M3x5;M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;M3x25;M3x30;nuts;washers
M4:M4x6;M4x8;M4x10;M4x12;M4x16;M4x20;M4x25;M4x30;nuts;washers
M6:M6x10;M6x12;M6x16;M6x20;M6x25;M6x30;M6x40;M6x50;nuts;washers
M8:16;20;25;30;35;40;50;60;80;Nuts;Washers
Holzschrauben:3x16;3x20;3,5x25;3,5x35;4x30;4x40;4x50;5x50;5x60;5x80;6x100
Wood screws:#6 x 1";#6 x 1-1/4";#8 x 1";#8 x 1-1/4";#8 x 1-1/2";#8 x 2";#10 x 2";#10 x 3"
Resistors:10;22;47;100;220;330;470;1k;2k2;4k7;10k;22k;47k;100k;220k;470k;1M
Resistors:10 ohm;47 ohm;100 ohm;220 ohm;330 ohm;470 ohm;1 k;2.2 k;4.7 k;10 k;22 k;47 k;100 k;1 M
Capacitors:10 pF;22 pF;100 pF;1 nF;10 nF;100 nF;1 uF;4.7 uF;10 uF;47 uF;100 uF;220 uF;470 uF;1000 uF
Semiconductors:1N4148;1N4007;1N5819;2N2222;2N3904;2N3906;BC547;BC557;TIP120;IRFZ44N;LM7805;AMS1117;NE555;LM358;LED;LEDs red;LEDs green;Zener
Modules:ESP32;ESP8266;Arduino Nano;Uno;Pi Pico;Relays;Sensors;Displays;OLED;Buck;Drivers;Servos;Motors;Buttons;Encoders
SMD:0402;0603;0805;1206;SOT-23;SOIC;Tweezers;Paste
Cables:USB-C;Micro USB;Lightning;HDMI;Ethernet;Audio;Chargers;Adapters;SD;Dongles;Earbuds;Watch;Power banks
Kabel:USB-C;Micro-USB;HDMI;LAN;Netzteile;Adapter;SD;Audio;Lader
Sewing:Thread;Bobbins;Needles;Pins;Scissors;Zippers;Buttons;Snaps;Chalk;Elastic;Bias tape;Seam ripper;Presser feet;Clips;Velcro;Hooks
Nähen:Garn;Spulen;Nadeln;Scheren;Reißverschlüsse;Knöpfe;Gummiband;Kreide;Stecknadeln;Füßchen
Couture:Fil;Canettes;Aiguilles;Épingles;Ciseaux;Fermetures;Boutons;Élastique;Craie;Pressions
Costura:Hilo;Canillas;Agujas;Alfileres;Tijeras;Cremalleras;Botones;Elástico;Tiza
Craft:Glue sticks;Washi;Brushes;Beads;Stickers;Punches;Ribbon;Glitter;Scissors;Paint;Markers;Pom poms;Googly eyes;Stamps;Ink
Paint:Base;Shade;Layer;Dry;Contrast;Washes;Metallics;Primer;Brushes;Red;Blue;Green;Yellow;Black;White;Brown;Flesh;Varnish;Medium
Makeup:Lipstick;Mascara;Brushes;Blush;Eyeshadow;Nail polish;Foundation;Concealer;Liner;Sponges;Tweezers;Hair ties;Samples;Lashes;Powder
Schminke:Lippenstift;Mascara;Pinsel;Rouge;Nagellack;Haargummis;Proben;Pinzette
Maquillage:Rouges;Mascara;Pinceaux;Fards;Vernis;Élastiques;Échantillons;Pinces
Bathroom:Toothbrush;Floss;Razors;Blades;Cotton;Q-tips;Hair ties;Clips;Nail clippers;Creams;Contacts;Plasters;Deodorant;Combs
First aid:Plasters;Bandages;Gauze;Tape;Pain;Fever;Allergy;Thermometer;Tweezers;Gloves;Wipes;Cream;Scissors;Kids
Erste Hilfe:Pflaster;Verband;Kompressen;Schmerz;Fieber;Allergie;Thermometer;Pinzette;Salbe;Kinder
EHBO:Pleisters;Verband;Kompres;Koorts;Pijn;Paracetamol;Ibuprofen;Thermometer;Schaar;Windels
Games:Dice;Cards;Meeples;Tokens;Coins;Markers;d4;d6;d8;d10;d12;d20;d100;Wounds;Gold;Pawns;Spare;Timer
Spiele:Würfel;Karten;Figuren;Marker;Münzen;W4;W6;W8;W10;W12;W20;Reserve
Cards:Pokemon;Trades;Energy;Holo;Sleeves;Magic;Lands;Uno;Skip-Bo;Poker;Tarot;Decks;Bulk
Fishing:Hooks 6;Hooks 8;Hooks 10;Sinkers;Swivels;Floats;Lures;Spinners;Jigs;Line;Leaders;Snaps;Soft baits;Beads
Bike:Tubes;Patches;Levers;Chain links;Cables;Pads;Valves;Lights;Tire boots;CO2;Hex keys;Pedal wrench;Grease;Zip ties
Camera:SD;CF;Batteries;Filters;Lens caps;Cleaning;Straps;Remote;Adapters;52 mm;58 mm;67 mm;77 mm
Guitar:Picks;Strings;Capo;Tuner;0.60;0.73;0.88;1.0;1.14;Nuts;Saddles;Frets;Files;Pins;Cables
Printer:Nozzles;0.2;0.4;0.6;0.8;Hotends;PTFE;Belts;Springs;Fans;Glue;Scraper;Bearings;Inserts;Cutters;Desiccant
Jewelry:Rings;Earrings;Necklaces;Bracelets;Watches;Silver;Gold;Pins;Clasps;Jump rings;Studs;Hoops;Chains
Coffee:Capsules;Lungo;Ristretto;Espresso;Decaf;Tamper;Filters;Spoons;Sugar;Tea;Cocoa;Stirrers
Tea:Green;Black;Mint;Chamomile;Earl Grey;Fruit;Rooibos;Ginger;Honey;Sugar;Lemon
Spices:Salt;Pepper;Paprika;Cumin;Curry;Oregano;Basil;Thyme;Cinnamon;Chili;Garlic;Turmeric;Ginger;Nutmeg;Rosemary;Bay leaves;Vanilla
Gewürze:Salz;Pfeffer;Paprika;Kümmel;Curry;Oregano;Basilikum;Thymian;Zimt;Chili;Knoblauch;Muskat;Rosmarin;Vanille
Épices:Sel;Poivre;Paprika;Cumin;Curry;Origan;Basilic;Thym;Cannelle;Piment;Ail;Muscade;Romarin
Kids:Crayons;Glue;Scissors;Stickers;Markers;Pencils;Erasers;Chalk;Stamps;Play dough;Blocks;Cars;Reading;Math;Art;Snacks;Table 1;Table 2;Table 3;Table 4
Office:Clips;Pins;Tape;Staples;Labels;Stamps;Envelopes;Keys;Cards;Toner;Batteries;Pens;Receipts;Punch
Baking:Cutters;Tips;Piping;Cupcake liners;Sprinkles;Colors;Candles;Toothpicks;Molds;Brushes;Yeast;Baking powder;Vanilla
Garden:Seeds;Labels;Ties;Gloves;Pruner;Tomatoes;Peppers;Beans;Herbs;Flowers;Twine;Clips;Hose washers
Wood shop:Router bits;Forstner;Pencils;Marking;Blades;Glue;Biscuits;Dowels 6;Dowels 8;Dowels 10;Plugs;Sandpaper;Chisels;Squares;Japan saw
Leather:Needles;Thread;Awls;Punches;Rivets;Snaps;Dye;Edge tools;Stamps;Buckles;Wax;Bevelers
Locksmith:Pins;Springs;Cylinders;Picks;Blanks;Keys;Cams;Screws;Tweezers;Followers
Dental:Burs;Mirrors;Probes;Files;Gutta percha;Cotton rolls;Tips;Polishers;Matrix
Plumbing:Washers;O-rings;PTFE tape;1/2";3/4";15 mm;22 mm;Olives;Elbows;Valves;Hose clamps;Caps
Electrical:Wago;Wago 2;Wago 3;Wago 5;Fuses;Ferrules;Heat shrink;Terminals;Zip ties;Switches;Sockets;Breakers;Tape;Marettes;Wire nuts
`, bins: `
lanes:cutlery,silverware,flatware,forks,spoons,besteck,couverts,cubiertos,posate,bestek,talheres,bestick,bestik,aterimet,sztućce,příbory,evőeszköz,приборы|cutlery,silverware,flatware,besteck,couverts,cubiertos,posate,bestek|cooking,utensils,spatulas,kochen,küchenhelfer,ustensiles,utensilios,utensili,keukengerei,kitchen tools|scissors,scheren,schere,ciseaux,tijeras,forbici,scharen,saxar,tesouras,nożyczki
tools:screwdrivers,screwdriver,schraubendreher,schraubenzieher,tournevis,destornilladores,cacciaviti,schroevendraaiers,skruvmejslar,wkrętaki,отвертки,hand tools|precision,small screwdrivers,electronics,elektronik,electronique,watch,feinmechanik,phone,repair|pliers,cutters,zangen,pinces,alicates,pinze,tangen,tänger,szczypce,kombinerki
wrenches:wrenches,wrench,spanners,schlüssel,schraubenschlüssel,clés,llaves,chiavi,sleutels,nycklar,klucze,metric,ключи|wrenches,spanners,schlüssel,clés,llaves|imperial,sae,inch,wrenches sae|adjustable,crescent
knives:knives,knife,messer,couteaux,cuchillos,coltelli,messen,knivar,facas,noże,ножи|paring,small knives,messer,couteaux|steak
hexkeys:allen,hex keys,hex,inbus,innensechskant,allenkeys,imbus,brugole,insex,imbusy|allen,hex keys,inbus|allen,inbus
grooves:drills,drill,bohrer,forets,brocas,punte,boren,borr,wiertła,mèches,сверла|drills,bohrer,forets,brocas|pens,pencils,stifte,stylos,crayons,bolígrafos,lápices,penne,pennen,pennor,canetas,długopisy,ручки|markers,marker,filzstifte,feutres,rotuladores,pennarelli,stiften,tuschpennor,sharpies|brushes,brush,pinsel,pinceaux,pinceles,pennelli,kwasten,penslar,makeup,pędzle
sizes:sockets,ratchet,nüsse,stecknüsse,douilles,vasos,bussole,doppen,hylsor,nasadki|sockets,ratchet,nüsse,douilles,vasos|sockets,ratchet,nüsse,douilles
rounds:batteries,battery,batterien,akkus,piles,pilas,batterie,batterijen,batterier,pilhas,baterie,power,strom,батарейки,aa|aaa,batteries,batterien,akkus,piles,pilas,batterijen,batterier,power|bits,bit,embouts,puntas,inserti,торx|spices,spice,gewürze,épices,especias,spezie,kruiden,kryddor,temperos,przyprawy,специи|paint,paints,farben,peinture,pinturas,colori,verf,färg,farby,acrylics,acryl|nail,polish,nagellack,vernis,esmaltes,smalti,nagellak|oils,essential,bottles,serums,öle,huiles,aceites,perfume|lipstick,lipsticks,makeup,lippenstift,maquillage,maquillaje|thread,sewing,garn,nähen,fil,couture,hilo,costura,filo,cucito,garen,naaien,tråd,sy|glue,kleber,colle,pegamento,colla,lijm,lim,klej
upright:cards,playing,games,spiele,karten,cartes,jeux,juegos,carte,giochi,kaarten,kort,spel,gry|bank,gift,business,visitenkarten|sd,memory,camera,foto,photo,cámara,kamera|coin,cr2032,button cells,knopfzellen,piles bouton|tea,tee,thé,té,tè,thee,te,herbata|sticky,notes,post,memo,notizen,haftnotizen
rolls:tape,tapes,klebeband,scotch,ruban,cinta,cintas,nastro,plakband,tejp,taśma|washi,masking,craft|electrical,isolierband,insulating,insulation
` };
if (typeof module !== 'undefined' && module.exports) module.exports = data; else root.LinkWords = data;
})(typeof self !== 'undefined' ? self : this);

},
"design.js": function (module, exports, require) {
// What a design is, apart from the page: reading one of any age, and writing one so that a later page can still show it as it was.
// Links (sharecode.js), My designs, files and the browser's own copy all go through read(). Runs in node too (tests/old_links.js).
//
// A design object: { v, defaults, auto, name, use, load, bed, chosen, join, shelf, params, paint }
//   v         1 or 2 (see V). Before versions: none. A change of this format gets a new number and a step in read(); old steps stay forever.
//   params    what the user set; everything else is at its default. So that a later change of a default does not change old designs:
//   defaults  which table of ShareCode.DEFAULTS was in use (visible settings and colors), and
//   auto      what the page had chosen by itself then (ShareCode.AUTO).
// Fit and joint values are in neither: parts must fit today's parts, so an old design takes today's value unless the user had set one.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, get = (f, n) => node ? require(f) : root[n];
const Labels = get('./labels.js', 'Labels'), Fit = get('./fit.js', 'Fit'), Paint = get('./paint.js', 'Paint'), Filaments = get('./filaments.js', 'Filaments'), ShareCode = get('./sharecode.js', 'ShareCode'), Bottoms = get('./bottoms.js', 'Bottoms'), Drawers = get('./drawers.js', 'Drawers'), Things = get('./things.js', 'Things');
const V = 2;      // 2: has thin or slim drawers, or choices for single drawers; every other design is still written as 1, so that an older copy of the page opens it
// Things that were once offered, and what stands in for them today. Add to this when something goes; never remove from it.
// Without a rule here a setting that is gone is left out, and an option that is gone goes back to the default.
const GONE = {
  settings: {},                          // old name: v => [new name, new value]
  options: { handle_style: { d_pull: 'original', bar: 'original', knob: 'original', finger_recess: 'original', edge_lip: 'original', slot: 'original', label_lip: 'original', side_grips: 'original' } },      // setting: { old option: today's }
  printers: {},                          // old key: today's key
  filaments: {},                         // product code: { hex, family }; the nearest color of that family's first type is used
};
const EACH = { drawer_slides_each: 'drawer_slides', drawer_bottoms: 'drawer_bottom', handle_style_each: 'handle_style' };      // lists with a choice for single drawers, and the setting that has the same choices for all
const SKIP_SECTIONS = ['Snap test coupons'], SKIP_PARAMS = ['part', 'print_layout', 'export_drawer', 'back_code_ink'];      // never part of a design
const PRINTERS = ['feet_style', 'foot_shape', 'joint_marks', 'lock_marks', 'lever_marks'];                                  // automatic values that belong to the printer
// Links and saved designs from before DEFAULTS[6]: the feet their printer started with. (Now: Fit.auto.)
const OLD_FEET = bed => bed === 'h3c' ? { feet_style: 'printed', foot_shape: 'L' } : { feet_style: 'push_in', foot_shape: 'round' };
const obj = v => v && typeof v === 'object' ? v : {}, own = (t, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(t, k), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const plainText = t => String(t).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, 60);
// what the label font can print
const printable = t => String(t === null || t === undefined ? '' : t).normalize('NFC').replace(/[^\u0020-\u007e\u00a1-\u024f\u0370-\u03ff\u0400-\u04ff\u2010-\u2026\u20ac]/g, '').replace(/ {2,}/g, ' ').slice(0, 60);

// defs: the settings of the model (customizer.js: parse().params)
function Design(defs) {
  const def = new Map(defs.map(p => [p.name, p])), rawDefault = n => def.has(n) ? def.get(n).value : undefined;
  const belongs = n => def.has(n) && !SKIP_PARAMS.includes(n) && !SKIP_SECTIONS.includes(def.get(n).section);
  const isAuto = p => typeof p.value === 'number' && Labels.of(p).opts.auto !== undefined;      // 0 means: worked out by the model
  // A value the model can take, or undefined when it makes no sense (an emptied box, text for a number, a choice that does not exist).
  // old: a value from an older design, which may be outside what the page offers today (Labels: was)
  function sane(p, v, units = rawDefault('bin_units'), old = false) {
    const o = Labels.of(p).opts, was = old && o.was, rg = was || Labels.range(p), least = was ? was[0] : o.least;
    if (o.fixed) return undefined;
    if (p.options) return p.options.some(x => x.value === v) ? v : undefined;
    if (typeof p.value === 'boolean') return typeof v === 'boolean' ? v : undefined;
    if (typeof p.value === 'string') return typeof v === 'string' && v.length <= 100 ? v : undefined;
    if (typeof p.value === 'number') {
      if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
      if (isAuto(p) && v <= 0) return 0;
      if (least && v < least) v = least;
      if (rg) v = Math.min(rg[1], Math.max(rg[0], v)); else { const far = 10 * Math.max(1, Math.abs(p.value)); v = Math.min(far, Math.max(-far, v)); }
      return ['grid_width', 'grid_depth', 'num_drawers', 'bin_units', 'own_drawer_width', 'own_drawer_depth'].includes(p.name) ? Math.round(v) : v;
    }
    if (!Array.isArray(v)) return undefined;
    if (EACH[p.name]) { const opts = def.get(EACH[p.name]).options.map(x => x.value), gone = obj(GONE.options[EACH[p.name]]), l = v.slice(0, Drawers.MOST).map(x => opts.includes(x) ? x : own(gone, x) ? gone[x] : ''); while (l.length && !l[l.length - 1]) l.pop(); return l; }
    if (p.name === 'divider_layouts') return v.slice(0, Drawers.MOST).map(x => Bottoms.clean(x, 8 * 42, 8 * 42) || []);      // (the page cleans it again for the drawer's own size)
    if (p.name === 'drawer_things') return Things.cleanAll(v, Drawers.MOST);      // (rules.js: they find places in the drawer's own size)
    if (p.name === 'own_drawer_things') return Things.cleanAll([v], 1)[0] || [];
    if (p.name === 'label_texts') return v.slice(0, Drawers.MOST).map(x => printable(typeof x === 'string' || typeof x === 'number' ? x : ''));
    if (p.name === 'drawer_bin_units') return v.slice(0, Drawers.MOST).map(x => typeof x === 'number' && Number.isFinite(x) ? Math.min(20, Math.max(4, Math.round(x))) : Drawers.WORDS.includes(x) ? x : units);
    return v.length === p.value.length && v.every(x => typeof x === 'number' && Math.abs(x) < 1000) ? v : undefined;
  }
  // the value of any setting in a state; under: the value it would have if the user had not set it
  function look(st, under) {
    const raw = n => n in st.params ? st.params[n] : rawDefault(n), a = Fit.auto(st, raw);
    return n => !under && n in st.params ? st.params[n] : n in a ? a[n] : rawDefault(n);
  }
  // A design of any age as a state of today, with st.told: what had to be changed, in sentences. Only settings, choices, printers and
  // filaments that exist get through, whatever is in it. Throws Error('newer') for one from a later version of the page: never half open it.
  // bed: open it for this printer instead of its own.
  function read(o, bed) {
    o = obj(o);
    if (o.v !== undefined && !(o.v <= V)) throw new Error('newer');
    if (o.defaults !== undefined && !own(ShareCode.DEFAULTS, String(o.defaults))) throw new Error('newer');
    const told = [], swap = (t, k) => own(t, k) ? t[k] : k, made = swap(GONE.printers, o.bed), st = { params: {}, paint: null, preset: typeof o.preset === 'string' ? o.preset : null, use: '',
      load: own(Fit.LOADS, o.load) ? o.load : 'medium', bed: own(Fit.BEDS, bed) ? bed : own(Fit.BEDS, made) ? made : 'h3c', join: o.join === true,
      name: typeof o.name === 'string' ? plainText(o.name) : '', shelf: Number(o.shelf) > 0 ? Math.min(9999, Number(o.shelf)) : 0, chosen: true };
    st.chosen = own(Fit.BEDS, bed) || (own(Fit.BEDS, made) && (o.chosen === undefined || !!o.chosen));      // (designs from before this question existed)
    if (o.chosen !== false && made && !own(Fit.BEDS, made)) told.push('Its printer is no longer in the list. Choose yours.');
    // ---- before version 1: colors by the old color of a group, lock symbols with a setting of their own, no Use
    let paint = o.paint, params = { ...obj(o.params) };
    if (o.v === undefined) {
      if (!paint) { paint = Paint.migrate(obj(o.colours)); if (params.lock_marks !== 'none') delete params.lock_marks; }
      if (!own(Fit.USES, o.use) && params.carry_handle) st.use = 'carry';      // a cabinet with the carry handle was the Portable preset
    }
    // ---- settings
    let lost = 0;
    for (let [k, v] of Object.entries(params)) {
      if (own(GONE.settings, k)) [k, v] = GONE.settings[k](v);
      const p = belongs(k) && def.get(k);
      if (!p) { lost++; continue; }
      if (p.options && !p.options.some(x => x.value === v)) {
        const now = obj(GONE.options[k]), to = own(now, String(v)) ? now[v] : undefined, l = Labels.of(p);
        told.push(`${l.label}: the old choice is gone, so ${to === undefined ? 'the usual one' : `“${(l.opts.o || {})[to] || to}”`} is used.`);
        v = to;
      }
      const ok = sane(p, v, undefined, true);
      if (ok === undefined) continue;
      if (typeof ok === 'number' && ok !== v) told.push(`${Labels.of(p).label}: ${ok} instead of ${v}.`);
      st.params[k] = ok;
    }
    if (lost) told.push(`${lost === 1 ? 'One setting' : lost + ' settings'} of this design no longer exist${lost === 1 ? 's' : ''} and ${lost === 1 ? 'was' : 'were'} left out.`);
    if (!st.use) st.use = own(Fit.USES, o.use) ? o.use : 'workshop';
    // ---- filaments that are gone
    st.paint = Paint.clean(paint, st.bed, GONE.filaments);
    // ---- what was at its default then and has another default today
    const then = ShareCode.DEFAULTS[o.defaults || 0];
    for (const [k, v] of Object.entries(then.settings)) if (!(k in st.params) && belongs(k) && !same(v, rawDefault(k))) { const ok = sane(def.get(k), v); if (ok !== undefined) st.params[k] = ok; }
    for (const [g, c] of Object.entries(then.body)) { const G = Paint.group(g); if (G && !st.paint.body[g] && G.body !== c && !(G.like && st.paint.body[G.like])) st.paint.body[g] = c; }
    if (!st.paint.text.all && Paint.TEXT !== then.text) st.paint.text.all = then.text;
    // choices the page did not make then: the cabinet was built without them
    for (const k of ShareCode.AUTO.slice(then.auto)) if (!(k in st.params) && !(k in obj(o.auto)) && belongs(k) && !same(rawDefault(k), look(st, true)(k))) st.params[k] = rawDefault(k);
    // the feet stay as they were, also for a printer other than the one it was made for
    if ((o.defaults || 0) < 6) for (const [k, v] of Object.entries(OLD_FEET(st.bed))) if (!(k in st.params) && (st.bed !== made || !own(obj(o.auto), k))) st.params[k] = v;
    for (let [k, v] of Object.entries(obj(o.auto))) {
      if (own(GONE.settings, k)) [k, v] = GONE.settings[k](v);
      const opts = belongs(k) && def.get(k).options; if (opts && !opts.some(x => x.value === v) && own(obj(GONE.options[k]), String(v))) v = GONE.options[k][v];
      if (!ShareCode.AUTO.includes(k) || k in st.params || !belongs(k) || (PRINTERS.includes(k) && st.bed !== made)) continue;
      const ok = sane(def.get(k), v, undefined, true); if (ok !== undefined && !same(ok, look(st, true)(k))) st.params[k] = ok;
    }
    if (!own(obj(o.auto), 'lever_marks') && !own(st.params, 'lever_marks')) st.params.lever_marks = 'follow';      // (automatic only since the evening of 24 December)
    const under = look(st, true);
    for (const k of Object.keys(st.params)) if (same(st.params[k], under(k))) delete st.params[k];
    st.told = told;
    return st;
  }
  // a state as a design object that a later page can read
  function write(st) {
    const under = look(st, true), { told, ...s } = st;
    const more = Object.entries(s.params).some(([k, v]) => own(EACH, k) || k === 'divider_layouts' || (k === 'drawer_bin_units' && v.some(x => typeof x !== 'number')));
    return JSON.parse(JSON.stringify({ v: more ? V : 1, defaults: ShareCode.DEFAULTS.length - 1, auto: Object.fromEntries(ShareCode.AUTO.map(k => [k, under(k)])), ...s }));
  }
  // the same without what only changes the picture, for a link
  function forLink(st, who) {
    const o = write(st), params = {};
    for (const [k, v] of Object.entries(o.params)) if (Labels.of(def.get(k)).group !== 'view') params[k] = v;
    return { ...o, who: who || '', bed: o.chosen ? o.bed : null, params };
  }
  return { sane, look, read, write, forLink, isAuto, rawDefault };
}
Object.assign(Design, { V, EACH, GONE, SKIP_SECTIONS, SKIP_PARAMS, plainText, printable });
if (node) module.exports = Design; else root.Design = Design;
})(typeof self !== 'undefined' ? self : this);

},
"experimental.js": function (module, exports, require) {
// What has been test-printed and what has not: the one place that says so. The badges on the page, the note before printing, the printed
// instructions and the problem report all read this table. When a print comes out well, change its status here and nothing else.
//   status   'tested' | 'experimental'
//   why      one short sentence for the person who picks it
//   used(d)  is it in this design? d: { get(setting), drawers (drawers.js), join (joining keys are wanted) }. Only needed for what can become experimental
// Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Drawers = node ? require('./drawers.js') : root.Drawers;
const NOTE = 'Not test-printed yet. It may need changes.';
const any = f => d => d.drawers.some(x => f(x, d)), locked = d => (d.get('drawer_lock') || 'none') !== 'none';
const FEATURES = {
  joints: { name: 'Snap joints of drawers and cabinet', status: 'tested' },
  cabinet_keys: { name: 'Keys that make parts fit only the right way', status: 'tested' },
  sliders: { name: 'Sliders with unlock levers', status: 'tested' },
  labels: { name: 'Click-in labels', status: 'tested' },
  lock: { name: 'Drawer lock on ordinary drawers', status: 'tested' },
  carry_handle: { name: 'Carry handle with the printed pin', status: 'tested' },
  printed_feet: { name: 'Rubber feet printed with the bottom', status: 'tested' },
  handle: { name: 'Handle on the drawer front', status: 'tested' },
  fold_out: { name: 'Fold-out handle', status: 'tested' },
  low_floors: { name: 'Low drawer floors for light things', status: 'tested' },
  thin: { name: 'Thin pencil drawers, with and without sliders', status: 'tested' },

  solid_feet: { name: 'Solid feet', status: 'experimental', why: NOTE, used: d => !!d.get('feet') && d.get('feet_style') === 'solid' },
  push_feet: { name: 'Rubber feet that you push in', status: 'experimental', why: NOTE, used: d => !!d.get('feet') && d.get('feet_style') === 'push_in' },
  stack_any: { name: 'Stacks on any cabinet of its size', status: 'experimental', why: NOTE, used: d => !!d.get('stack_any') && d.get('grid_width') >= 4 && d.get('grid_depth') >= 2 },
  closed_edge: { name: 'Closed front edge', status: 'experimental', why: NOTE, used: d => !!d.get('bottom_edge_closed') && d.get('grid_width') >= 4 && d.get('grid_depth') >= 2 && (!!d.get('stack_any') || locked(d)) },
  narrow_fronts: { name: 'Narrower fronts', status: 'experimental', why: NOTE, used: d => d.get('front_side_gap') > 0 },
  back_code: { name: 'Address and QR code on the back', status: 'experimental', why: NOTE, used: d => ['code', 'link'].includes(d.get('back_code')) },
  thin_lanes: { name: 'Thin drawers for pens and markers', status: 'experimental', why: 'Only thin drawers for pencils have been printed.', used: any(x => x.type === 'thin' && x.lane !== 'pencils') },
  slim: { name: 'Slim drawers, 24 mm high', status: 'tested', why: NOTE, used: any(x => x.type === 'slim') },
  thin_lock: { name: 'Drawer lock with thin or slim drawers', status: 'experimental', why: 'The lock has only been printed with ordinary drawers.', used: d => locked(d) && d.drawers.some(x => x.type !== 'bins') },
  body_front: { name: 'Simple drawers as body and front', status: 'tested', why: NOTE, used: any(x => x.made === 'body_front') },
  firm_buttons: { name: 'Firmer release buttons on simple drawers', status: 'experimental', why: 'The buttons work well in a test print. The new guides beside them have not been printed yet.', used: any((x, d) => x.type === 'bins' && (x.made === 'body_front' || x.made === 'one_piece') && !!d.get('simple_stop')) },
  one_piece: { name: 'Simple drawers all in one piece', status: 'experimental', why: NOTE, used: any(x => x.made === 'one_piece') },
  parts: { name: 'Simple drawers made of five parts', status: 'experimental', why: NOTE, used: any(x => x.made === 'parts') },
  thin_button: { name: 'Push-button handle on thin drawers', status: 'experimental', why: NOTE, used: any((x, d) => x.type === 'thin' && d.get('one_layer_pull') === 'push_button' && d.get('grid_width') >= 4) },
  thin_grip: { name: 'Middle grip on thin drawers', status: 'experimental', why: NOTE, used: any((x, d) => x.type === 'thin' && d.get('one_layer_pull') === 'push_button' && d.get('grid_width') < 4) },
  thin_stop: { name: 'Stop on thin drawers without sliders', status: 'experimental', why: 'Not printed yet. The first design often caught on one side only; this is a new one, the same on both sides.', used: any(x => x.stop) },
  thin_keys: { name: 'Flaps to lift the pencils', status: 'experimental', why: NOTE, used: any((x, d) => x.type === 'thin' && x.lane === 'pencils' && !!d.get('one_layer_keys') && d.get('one_layer_groove') === 'round') },
  firm_corners: { name: 'Firmer drawer corners', status: 'tested', why: NOTE, used: any((x, d) => x.type === 'bins' && (!x.made || x.made === 'parts') && !!d.get('firm_corners')) },
  flat: { name: 'Flat bottom', status: 'experimental', why: NOTE, used: any(x => x.type === 'bins' && x.bottom === 'flat') },
  lanes: { name: 'Pencil and pen lanes in ordinary drawers', status: 'experimental', why: NOTE, used: any(x => x.type === 'bins' && !!x.lane) },
  dividers: { name: 'Compartments', status: 'experimental', why: NOTE, used: any(x => x.type === 'bins' && x.bottom === 'dividers') },
  bins: { name: 'Bins for household things', status: 'experimental', why: NOTE, used: d => d.get('only_bins') ? (d.get('own_drawer_things') || []).length > 0 : d.drawers.some(x => x.things.length && x.bottom === 'gridfinity') },
  bins_fixed: { name: 'Bins built into a drawer', status: 'experimental', why: NOTE, used: any((x, d) => !d.get('only_bins') && x.bottom === 'things') },
  join: { name: 'Keys to join cabinets', status: 'experimental', why: NOTE, used: d => !!d.join },
  metal_pin: { name: 'Screw, rod or filament as the hinge pin of the carry handle', status: 'experimental', why: 'Only the printed pin has been tested.', used: d => !!d.get('carry_handle') && d.get('carry_handle_pin') !== 'printed dowel' },
};
const is = k => !!FEATURES[k] && FEATURES[k].status === 'experimental';
// the experimental things in a design: [{ k, name, why }]
function used(get, join) {
  const d = { get, join, drawers: Drawers.list(get) };
  return Object.entries(FEATURES).filter(([k, f]) => is(k) && (k === 'bins' || !get('only_bins')) && f.used(d)).map(([k, f]) => ({ k, name: f.name, why: f.why }));
}
// what choosing this bottom, or no sliders, means for a drawer of this type: the key of a feature, or ''
const bottomIs = (type, b) => type === 'slim' ? '' : Drawers.isLane(b) || b === 'lanes' ? type === 'thin' ? (b === 'lanes' || b === 'pencils' ? '' : 'thin_lanes') : 'lanes' : b === 'gridfinity' ? '' : b;

const api = { FEATURES, NOTE, is, used, bottomIs };
if (node) { module.exports = api; return; }
root.Experimental = api;

// ---------------------------------------------------------------- the page
const $ = id => document.getElementById(id), make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
// a small badge at the end of el while on. The buttons themselves stay, so the keyboard stays on them
function badge(el, on) {
  const b = el && el.querySelector('.xp'); if (!el || !!b === !!on) return;
  if (b) b.remove(); else { const s = make('small', 'xp', 'Experimental'); s.title = NOTE; el.append(s); }
}
const now = () => used(root.gfd.value, root.gfd.joined());
// Drawers tab. L: all drawers; look: the places of the ones the settings below the cabinet speak of; ks: of all that are picked
api.drawers = (L, look, ks) => {
  const type = look.some(k => L[k].type === 'bins') ? 'bins' : L[look[0]].type;
  for (const [id, f] of [['bkinds', v => is(bottomIs(type, v))], ['lanekinds', v => is(bottomIs(type, v))], ['buildseg', is], ['thinpullseg', v => v === 'push_button' && is(root.gfd.value('grid_width') < 4 ? 'thin_grip' : 'thin_button')], ['slidecards', v => v === 'simple' && type === 'bins' && Object.keys(Drawers.BUILDS).every(is)]])
    for (const b of $(id).children) badge(id === 'slidecards' ? b.querySelector('span') : b, f(b.dataset.v));
  for (const [id, k] of [['keysbox', 'thin_keys'], ['thinstopbox', 'thin_stop'], ['firmbox', 'firm_corners']]) badge($(id).querySelector('.t'), is(k));
  const keys = new Set(used(root.gfd.value).filter(x => x.k !== 'thin_lock').map(x => x.k)), mine = Object.keys(FEATURES).filter(k => keys.has(k) && ks.some(i => FEATURES[k].used({ get: root.gfd.value, drawers: [L[i]] })));
  $('xpdrawers').replaceChildren(...(mine.length ? [make('small', 'xp', 'Experimental'), ' ', mine.map(k => `${FEATURES[k].name}. ${FEATURES[k].why}`).join(' ')] : []));
};
// Extras tab: the box of one extra. note: where its text stands
api.extra = (p, box, note, on) => {
  const k = p === 'drawer_lock' ? 'thin_lock' : p === '' ? 'join' : '', x = is(k) && (k === 'join' || root.gfd.drawers().some(d => d.type !== 'bins'));
  if (!k) return;
  badge(box, x); if (x && on) note.textContent += ' ' + FEATURES[k].why;
};
// Extras tab: the kinds of feet
api.back = on => { badge($('h-backcode').parentElement, is('back_code')); if (on && is('back_code')) $('backcodenote').textContent += ' ' + NOTE; };
api.stack = on => { badge($('stackbox').querySelector('.t'), is('stack_any')); if (on && is('stack_any')) $('stacknote').textContent += ' ' + NOTE; };
api.feet = (buttons, now) => { const F = { solid: 'solid_feet', push_in: 'push_feet' }; for (const b of buttons) badge(b, !!F[b.dataset.v] && is(F[b.dataset.v])); if (is(F[now] || '')) $('feetnote').textContent += ' ' + NOTE; };
// everywhere: the one note that lists them all, before printing and on the instructions
api.text = () => { const l = now(); const many = l.length > 1; return !l.length ? null : { lead: many ? 'This design uses experimental parts:' : 'This design uses an experimental part:', names: l.map(x => x.name), tail: many ? 'They are not test-printed yet and may need changes.' : NOTE }; };
function note(el) {
  const t = api.text(), key = JSON.stringify(t); if (el.dataset.key === key) return; el.dataset.key = key; el.hidden = !t; el.replaceChildren(); if (!t) return;
  const ul = make('ul'); ul.append(...t.names.map(n => make('li', '', n))); el.append(make('b', '', t.lead), ul, make('span', '', t.tail));
}
api.notes = () => { for (const el of document.querySelectorAll('.xpnote')) note(el); };
// All settings: options of a list that are experimental say so
api.settings = () => { const s = $('p-carry_handle_pin'); if (s && is('metal_pin')) for (const o of s.options) if (o.value !== 'printed dowel' && !/experimental/.test(o.textContent)) o.textContent += ' (experimental)'; };
})(typeof self !== 'undefined' ? self : this);

},
"rules.js": function (module, exports, require) {
// What a design needs so that it works and can be printed. fit() brings a state (design.js: read) within that and says what it changed; the rest are measures and
// questions about a design. The page (app.js), the plain settings (plain.js) and the command line (tools/cabinet.js) all use these. Nothing here touches the page. Runs in node too.
//   get: a setting's value by its name, everything automatic worked out: valueOf()
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, from = (f, n) => node ? require(f) : root[n];
const Fit = from('./fit.js', 'Fit'), Drawers = from('./drawers.js', 'Drawers'), Bottoms = from('./bottoms.js', 'Bottoms'), Paint = from('./paint.js', 'Paint'), Things = from('./things.js', 'Things');
const BUILD = 'simple_drawer_build', nameOf = bed => Fit.BEDS[bed].name.replace('Bambu Lab ', ''), FOLD = 'the standard handle (fold-out needs a width of 3 or more and drawers of 5 or higher)';
// how simple drawers are made: what was chosen, or the next way if the printer's bed is too small for it
const madeBy = (get, bed) => Drawers.build(get, s => Fit.fits(Fit.BEDS[bed], s));
// D: design.js for this model. The value of any setting of a state
function valueOf(D, st) { const get = D.look(st); return n => n === BUILD ? madeBy(get, st.bed) : get(n); }
// The cabinet's outside size with its drawers shut and its handle folded, from the settings (as gridfinidrawer.scad works it out): [width, depth, height] in mm
function outside(get) {
  if (get('only_bins')) { const dr = Things.drawer(get, 0); return [42 * dr.W, 42 * dr.D, Math.max(0, ...(get('own_drawer_things') || []).map(q => Things.look(q, dr, get('bin_label_style')).high))]; }      // (a drawer of your own: its squares, and the highest bin)
  const wt = get('wall_thickness'), rail = get('rail_thickness') || wt - 0.2, panel = get('panel_thickness') || wt, over = get('panel_overhang');
  const face = get('face_thickness') || wt + get('face_skin'), back = get('drawer_back_thickness') || wt, L = Drawers.list(get);
  return [42 * get('grid_width') + 4 * rail + 2 * get('slide_gap') + 2.5 + 2 * over, 42 * get('grid_depth') + back + get('fit') + panel + over + face + pull(get, L),
    Drawers.inside(get, L) + 2 * panel + (get('feet') ? get('foot_protrude') : 0)];
}
// how far the handles stand out in front, mm
const pull = (get, L = Drawers.list(get)) => Math.max(0.1, ...L.map(d => d.type === 'thin' ? 22 : d.pull === 'original' ? get('handle_projection') || 20 : 0));
// every big part fits the printer's bed
function prints(get, bed) {
  const s = Fit.sizes(get, get('grid_width'), get('grid_depth'), get('num_drawers'), get('bin_units')), B = Fit.BEDS[bed];
  return Fit.fits(B, s.panel) && (!s.one || Fit.fits(B, s.one)) && Fit.fits(B, s.back) && Fit.fits(B, s.side);
}
const tooLow = get => { const L = Drawers.list(get); return Drawers.thin(L) && Drawers.inside(get, L) + 2 * (get('panel_thickness') || get('wall_thickness')) <= Drawers.NEEDS.height; };
const lowest = get => get('bin_stacking_lip') ? 4 : 5;           // the slides need this much
// why rubber feet cannot be printed into the bottom, or ''
const feetWhy = (get, bed) => { const b = Fit.BEDS[bed], n = nameOf(bed); return Fit.feetIn(b, get) ? '' : b.mixes ? `the two nozzles of the ${n} cannot both reach all of a bottom this big` : `the ${n} cannot print rubber and hard plastic in one part`; };

// Bring the settings of a state within what the model and the printer can do. Returns what was changed: [{ k: the setting, t: in words }]
function fit(D, defs, state) {
  const bed = Fit.BEDS[state.bed], changes = [], P = state.params, note = (k, t) => { changes.push({ k, t }); };
  // values are asked many thousand times: they are kept until a setting changes, so change settings only with set, del and put
  let kept = new Map(), autos = null; const set = (n, v) => { P[n] = v; kept = new Map(); autos = null; }, del = n => { delete P[n]; kept = new Map(); autos = null; };
  const raws = new Map(), rawDefault = n => { if (!raws.has(n)) raws.set(n, D.rawDefault(n)); return raws.get(n); }, rawValue = n => n in P ? P[n] : rawDefault(n), defaultOf = n => { autos = autos || Fit.auto(state, rawValue); return n in autos ? autos[n] : rawDefault(n); };
  const value = n => { if (!kept.has(n)) { const v = n === BUILD ? madeBy(m => m === BUILD ? rawValue(m) : value(m), state.bed) : n in P ? P[n] : defaultOf(n); kept.set(n, v); } return kept.get(n); };
  const put = (n, v) => { if (JSON.stringify(v) === JSON.stringify(defaultOf(n))) del(n); else set(n, v); }, lockOn = () => value('drawer_lock') !== 'none', drawers = () => Drawers.list(value);
  for (const [k, v] of Object.entries(P)) { const p = defs.find(x => x.name === k), ok = p && D.sane(p, v, rawValue('bin_units'), true); if (ok === undefined) del(k); else if (ok !== v) set(k, ok); }
  const move = (name, v, what) => { const old = value(name); if (old === v) return; note(name, `${what} ${old} to ${v}`); put(name, v); };
  move('grid_width', Math.min(value('grid_width'), Fit.limits(bed, value).width), 'width');
  move('grid_depth', Math.max(2, Math.min(value('grid_depth'), Fit.limits(bed, value).depth)), 'depth');   // (the sliders' levers need 2)
  const lo = lowest(value);
  if (value('bin_units') < lo) move('bin_units', lo, 'drawer height');
  if (value('drawer_bin_units').some(u => u < lo)) { put('drawer_bin_units', value('drawer_bin_units').map(u => typeof u === 'number' ? Math.max(u, lo) : u)); note('drawer_bin_units', `drawers at least ${lo} high`); }
  if (Drawers.thin(drawers())) {       // what thin drawers need
    const N = Drawers.NEEDS;
    if (P.covered_drawers === false) { del('covered_drawers'); note('covered_drawers', 'covered drawers (the drawer above is the lid of a thin drawer)'); }
    if (value('grid_depth') < N.depth) move('grid_depth', N.depth, 'depth');
    if (value('grid_width') < N.width) move('grid_width', N.width, 'width');
    if (value('grid_width') > N.most) move('grid_width', N.most, 'width');
  }
  move('num_drawers', Math.max(1, Math.min(value('num_drawers'), Fit.limits(bed, value).drawers)), 'drawers');
  move('bin_units', Math.max(lo, Math.min(value('bin_units'), Fit.limits(bed, value).units)), 'drawer height');
  while (value('num_drawers') === 1 && drawers()[0].u > lo && !prints(value, state.bed)) put('drawer_bin_units', [drawers()[0].u - 1]);
  { // thin drawers alone can make a cabinet too low for its joints; and what only suits other sizes goes
    let L = drawers(), other = false;
    const redo = f => { L = L.map((d, k) => { const x = f(d, k); if (x !== d) other = true; return x; }); };
    if (tooLow(value)) { redo((d, k) => k ? d : Drawers.resize(d, lo)); note('drawer_bin_units', 'an ordinary drawer at the bottom (a cabinet of so few thin drawers is too low for its joints)'); }
    const W = value('grid_width') * 42, H = value('grid_depth') * 42;
    redo(d => { if (!d.layout.length) return d; const l = Bottoms.clean(d.layout, W, H) || []; return JSON.stringify(l) === JSON.stringify(d.layout) ? d : { ...d, layout: l }; });
    redo(d => d.bottom === 'things' && !d.things.length ? { ...d, bottom: 'gridfinity' } : d);
    let lost = 0; redo(d => { if (!d.things.length) return d; const s = Things.settle(d.things, value('grid_width'), value('grid_depth')); lost += s.gone.length; return s.moved || s.gone.length ? { ...d, things: s.list } : d; });      // (bins of a drawer that is smaller now)
    if (lost) note('drawer_things', `${lost === 1 ? 'one bin' : lost + ' bins'} less (no room for ${lost === 1 ? 'it' : 'them'} at this size)`);
    if (value('handle_style_each').length) redo((d, k) => { if (d.pull !== 'flip_pull' || d.type !== 'bins' || Fit.flipFits(value, k)) return d; note('handle_style_each', FOLD); return { ...d, pull: 'original' }; });
    if (other) for (const [k, v] of Object.entries(Drawers.save(L, value))) if (!['label_texts', 'num_drawers'].includes(k)) put(k, v);
  }
  { const s = Things.settle(value('own_drawer_things') || [], value('own_drawer_width'), value('own_drawer_depth')); if (s.moved || s.gone.length) put('own_drawer_things', s.list); if (s.gone.length) note('own_drawer_things', `${s.gone.length === 1 ? 'one bin' : s.gone.length + ' bins'} less (no room at this size)`); }
  // what the lock and the carry handle need
  if (value('grid_width') < 4 && lockOn()) { del('drawer_lock'); note('drawer_lock', 'no lock (it needs a width of 4 or more)'); }
  if ((value('grid_width') < 4 || value('grid_depth') < 4) && value('carry_handle')) { del('carry_handle'); del('carry_handle_raised'); note('carry_handle', 'no carry handle (it needs a width and depth of 4 or more)'); }
  if (lockOn()) {
    if (value('grid_extra_thickness') < 5) { del('grid_extra_thickness'); note('grid_extra_thickness', 'drawer floors 5 mm, for the lock'); }
    if (P.low_drawers && value('grid_extra_thickness') < 6) { del('low_drawers'); note('low_drawers', 'normal bottom edges, for the lock'); }
    if (value('wall_thickness') < 7.5) { put('wall_thickness', 7.5); note('wall_thickness', 'walls 7.5 mm, for the lock'); }
    for (const [n, least] of [['rail_thickness', 7.3], ['panel_thickness', 7.2]]) if (value(n) && value(n) < least) { del(n); note(n, 'walls 7.5 mm, for the lock'); }
  }
  if (value('drawer_back_thickness') || value('rail_thickness')) {      // (the drawer's floor reaches under its back as far as its sides are thick: a thinner back lets it touch the cabinet's)
    const need = Math.round(((value('rail_thickness') || value('wall_thickness') - 0.2) - 1.7) * 10) / 10;
    if ((value('drawer_back_thickness') || value('wall_thickness')) < need) { put('drawer_back_thickness', need); note('drawer_back_thickness', `drawer backs ${need} mm`); }
  }
  if (value('carry_handle')) for (const [k, [a, b]] of Object.entries(Fit.handleRoom(value))) {
    const v = value(k); if (!v || (v >= a && v <= b)) continue;
    if (a > b) { del(k); note(k, 'carry handle: automatic size'); } else move(k, Math.min(v < a ? Math.ceil(a * 10 - 1e-6) / 10 : 1e9, Math.floor(b * 10 + 1e-6) / 10), k === 'carry_handle_width' ? 'carry handle width' : 'carry handle thickness');
  }
  // second colors, rubber feet and fold-out handles, where they are possible
  if (!Fit.colorFits(bed, value) && value('joint_marks') === 'color') { const lever = Paint.leverInk(value); del('joint_marks'); if (lever && !Paint.leverInk(value)) set('lever_marks', 'color'); note('joint_marks', 'part names engraved'); }
  if (!Fit.colorFits(bed, value, 'use') && value('lock_marks') === 'inlay') { del('lock_marks'); note('lock_marks', 'lock symbols engraved'); }
  if (!Fit.feetIn(bed, value) && value('feet') && value('feet_style') === 'printed') { del('feet_style'); note('feet_style', `solid feet (${feetWhy(value, state.bed)})`); }
  if (!(Fit.flipFits(value) || value('handle_style_each').length > 0) && value('handle_style') === 'flip_pull') { del('handle_style'); note('handle_style', FOLD); }
  return changes;
}
const api = { fit, valueOf, madeBy, outside, pull, prints, tooLow, lowest, feetWhy, nameOf };
if (node) module.exports = api; else root.Rules = api;
})(typeof self !== 'undefined' ? self : this);

},
"sets.js": function (module, exports, require) {
// Arrangements of several cabinets, apart from the page: keeping one tidy, changing its cabinets, making them fit and match, and the link that holds all of it. The page Arrange
// (arrange.js), the plain settings (plain.js) and the command line (tools/cabinet.js) use this. Nothing here touches the page. Runs in node too.
// An arrangement: {v: 1, id, name, at, cabs: [{id, name, who, state, from}], cols: [[number in cabs, bottom first]]}. Two of the same share one entry in cabs.
//   Sets(() => design rules (design.js), () => looks.js)
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, from = (f, n) => node ? require(f) : root[n];
const Rules = from('./rules.js', 'Rules'), Design = from('./design.js', 'Design'), ShareCode = from('./sharecode.js', 'ShareCode');
const Together = () => node ? require('./together.js') : root.Together;        // (the page loads it later)
const MOST = { cols: 12, high: 12, cabs: 60, designs: 36 };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), copy = o => JSON.parse(JSON.stringify(o)), plain = t => Design.plainText(String(t || ''));
const goodCab = c => c && typeof c === 'object' && c.state && typeof c.state === 'object';
const tidyCab = c => ({ id: /^[\w-]{1,60}$/.test(c.id) ? c.id : newId(), name: plain(c.name) || 'Cabinet', who: plain(c.who).slice(0, 40), state: c.state, from: /^[\w-]{1,60}$/.test(c.from) ? c.from : '', at: Number(c.at) || 0 });      // at: when it was taken from there or changed here
function tidy(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.cabs) || !Array.isArray(s.cols) || !s.cabs.every(goodCab)) return null;
  const cabs = s.cabs.slice(0, MOST.designs).map(tidyCab); let n = 0;
  const cols = s.cols.filter(Array.isArray).slice(0, MOST.cols).map(c => c.filter(i => Number.isInteger(i) && i >= 0 && i < cabs.length && ++n <= MOST.cabs).slice(0, MOST.high)).filter(c => c.length);
  return prune({ v: 1, id: /^[\w-]{1,60}$/.test(s.id) ? s.id : newId(), name: plain(s.name), at: Number(s.at) || 0, ...(s.plugs === true ? { plugs: true } : {}), cabs, cols });
}
// designs that stand nowhere go; the numbers follow
function prune(s) { const used = [...new Set(s.cols.flat())].sort((a, b) => a - b); return { ...s, cabs: used.map(i => s.cabs[i]), cols: s.cols.filter(c => c.length).map(c => c.map(i => used.indexOf(i))) }; }
const sameCab = (a, b) => a.name === b.name && a.who === b.who && JSON.stringify(a.state) === JSON.stringify(b.state);
// how to say which one is meant: by its name, and where it stands if there are several
const nth = n => ['1st', '2nd', '3rd'][n - 1] || n + 'th', cabAt = ([c, r], s) => s.cabs[s.cols[c][r]];
const where = ([c, r], s) => [s.cols.length > 1 ? `${nth(c + 1)} stack` : '', s.cols[c].length > 1 ? r === 0 ? 'at the bottom' : r === s.cols[c].length - 1 ? 'on top' : `${nth(r + 1)} from below` : ''].filter(Boolean).join(', ') || 'alone';
function call(at, s) { const n = cabAt(at, s).name, twin = s.cols.flat().filter(i => s.cabs[i].name === n).length > 1; return twin ? `${n} (${where(at, s)})` : n; }
const told = (t, cells, s) => t.replace(/\{(\d)\}/g, (_, i) => cells[i] ? call(cells[i], s) : '');
const badOf = b => b.issues.filter(i => i.level === 'bad').length;

function Sets(design, looks) {
  const read = o => { try { return design().read(o); } catch (_) { return null; } }, bare = st => { const { preset, name, ...o } = design().write(st); return o; };
  const codeOf = c => { const st = read({ ...c.state, name: '' }); return st ? ShareCode.same(design().forLink(st, '')) : ''; };
  // the cabinets as settings
  const known = new Map();             // a state's text -> {st, get, size, code}
  function facts(c) {
    const key = JSON.stringify(c.state); let k = known.get(key);
    if (!k) { const st = read(c.state); k = st ? { st, get: Rules.valueOf(design(), st), code: codeOf(c) } : null; if (k) k.size = Together().size(k.get); known.set(key, k); if (known.size > 200) known.delete(known.keys().next().value); }
    return k;
  }
  const board = s => { try { return Together().board(s.cols.map(c => c.map(i => facts(s.cabs[i]).get))); } catch (e) { console.error(e); return { issues: [], keys: {}, from: {}, joints: [], place: s.cols.map(() => []), size: [0, 0, 0] }; } };
  // new settings for the cabinets at some places; others of the same design stay as they are. changes: [[cells, cab => cab], ...]
  function altered(s0, changes) {
    const s = copy(s0);
    for (const [cells, f] of changes) {
      const by = new Map(); for (const [c, r] of cells) { const i = s.cols[c][r]; if (!by.has(i)) by.set(i, []); by.get(i).push([c, r]); }
      for (const [i, at] of by) {
        const all = s.cols.flat().filter(x => x === i).length === at.length, now = tidyCab({ ...f(copy(s.cabs[i])), id: all ? s.cabs[i].id : '' });
        let to = s.cabs.findIndex((x, k) => k !== i && sameCab(x, now)); if (to < 0) { if (all) { s.cabs[i] = now; continue; } s.cabs.push(now); to = s.cabs.length - 1; }
        for (const [c, r] of at) s.cols[c][r] = to;
      }
    }
    return prune(s);
  }
  const withParams = (c, params) => { const st = read(c.state); Object.assign(st.params, params); return { ...c, state: bare(read({ ...design().write(st) })) }; };
  const byFix = f => f.changes.map(x => [x.cells, c => withParams(c, x.params)]);
  const printed = s => s.cabs.filter(c => { const f = facts(c); return f && Rules.prints(f.get, f.st.bed); }).length === s.cabs.length;
  // everything that can be made to fit, in one step: for each thing the first way that is offered and leaves every part printable, else the first one.
  // null: there is nothing to do. done: what was changed, in words
  function fitAll(s0, b = board(s0)) {
    let s = s0; const done = [], end = Date.now() + 2500;        // (a link that anybody made must not keep the page busy)
    for (let k = 0; k < 30 && badOf(b) && Date.now() < end; k++) {
      let next = null; const can = printed(s);
      for (const i of b.issues) if (i.level === 'bad') { const ways = i.fixes.map(f => { const n = altered(s, byFix(f)); return { n, m: board(n), t: f.text }; }).filter(w => badOf(w.m) < badOf(b)); if (ways.length) { const w = can && ways.find(x => printed(x.n)) || ways[0]; next = w; done.push(told(w.t, i.cells, s)); break; } }
      if (!next) break; s = next.n; b = next.m;
    }
    return s === s0 ? null : { set: s, left: badOf(b), done };
  }
  // what makes them look like one piece (looks.js). ask: a choice of its own, never made without asking
  const offers = (s, sel) => looks().offers(s, facts, board, altered, sel);
  function lookAll(s, sel) { const done = []; for (let k = 0; k < 8; k++) { const o = offers(s, sel).find(x => !x.ask); if (!o) break; const n = altered(s, o.changes); if (JSON.stringify([n.cols, n.cabs.map(c => c.state)]) === JSON.stringify([s.cols, s.cabs.map(c => c.state)])) break; s = n; done.push(o.text); } return { set: s, done }; }
  // ---- a link with the whole arrangement: #s-1-<stacks>-<name>-<design>-<design>...-<checksum>
  // stacks: one character per cabinet (its number among the designs), bottom first, _ between stacks. name: UTF-8 as base64url. RULE: links with 1 must open forever.
  const D36 = '0123456789abcdefghijklmnopqrstuvwxyz', sumOf = s => { let h = 7; for (const c of s) h = (h * 131 + c.charCodeAt(0)) % 46656; return h.toString(36).padStart(3, '0'); };
  const b64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '.').replace(/\//g, '~').replace(/=/g, ''), un64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\./g, '+').replace(/~/g, '/')), c => c.charCodeAt(0)));
  // Version 2 (linkmodel.js): #s-<code>, one code for all of it. Version 1 stays for what it cannot say
  const Short = () => node ? require('./linkmodel.js') : root.LinkModel, linked = s => s.cabs.map(c => design().forLink(read({ ...c.state, name: c.name }), c.who));
  // epoch: only by these rules (0: always the same code for the same arrangement)
  function encode(s, epoch) {
    try { return Short().encodeSet({ name: s.name, plugs: s.plugs === true, cols: s.cols, cabs: linked(s) }, epoch); } catch (_) { /* version 1 */ }
    const body = [s.cols.map(c => c.map(i => D36[i]).join('')).join('_'), b64(s.name), ...s.cabs.map(c => ShareCode.encode(design().forLink(read({ ...c.state, name: c.name }), c.who)))].join('-');
    return `1-${body}-${sumOf(body)}`;
  }
  function decode(t) {
    const short = Short().findSet(t); if (short) return checked(short, short.cabs);
    const m = /#?\bs-(\d+)-([0-9A-Za-z._~-]+)/.exec(String(t).slice(0, 60000)); if (!m) return null; if (m[1] !== '1') throw new Error('newer');
    const p = m[2].replace(/\.$/, '').split('-'), sum = p.pop(); if (p.length < 3 || sumOf(p.join('-')) !== sum) throw new Error('damaged');
    const designs = p.slice(2).map(c => ShareCode.decode(c)); let name = ''; try { name = un64(p[1]); } catch (_) { /* without a name */ }
    return checked({ name, cols: p[0].split('_').map(c => [...c].map(x => D36.indexOf(x))) }, designs);
  }
  function checked(a, designs) {
    const s = tidy({ ...a, at: Date.now(), cabs: designs.map(d => ({ name: d.name, who: d.who, state: (({ name: n, who, ...o }) => o)(d) })) });
    if (!s || !s.cols.length || s.cabs.some(c => !read(c.state))) throw new Error('damaged'); return s;
  }
  return { read, bare, codeOf, facts, board, altered, withParams, byFix, fitAll, offers, lookAll, encode, decode };
}
Object.assign(Sets, { MOST, newId, copy, plain, goodCab, tidyCab, tidy, prune, sameCab, nth, cabAt, where, call, told, badOf });
if (node) module.exports = Sets; else root.Sets = Sets;
})(typeof self !== 'undefined' ? self : this);

},
"together.js": function (module, exports, require) {
// Several cabinets together: columns side by side, each a stack. Do they fit, what joins them, and what makes them fit.
//   layout = [[get, get, ...], [get, ...]]: columns from left to right, each from the bottom up; get(name): a setting of that cabinet (design.js: look)
// Everything is worked out from the settings, with the model's own rules (lib/feet.scad, side_by_side.scad, stacking.scad, drawer_lock.scad: the names here are
// theirs). tests/together_fit.py compares it with the real parts: run it after any change to feet, panels, lock, handle or keys.
//
// PLACES. In the model's own frame every cabinet has the first corner of its drawers' grid at x 0, y 0. All cabinets of a layout keep those grid lines in one row, front to
// back, because feet, hollows and keys go by them. So their fronts are flush, except when the panels are of different thickness (issue 'front').
//   board(layout).place[col][row] = [x, y, z]: add it to the model's coordinates of that cabinet. The table is at z 0, the left end and the foremost front at x 0, y 0.
//   board(layout).issues[i].fixes[j] = { text, cells, params, changes }: apply `changes` ([{ cells, params }]), because two cabinets can need different settings. (params: all of them together, only to look at)
//   board(layout).from = { sbs_key: [col, row], ... }: the cabinet from whose settings that key is made (the flattest one, so that it fits everywhere)
//   origin(get) = [x, y, z]: the low corner of the panel box (left, front, underside of the bottom panel; the feet reach further down) in the model's coordinates.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Drawers = node ? require('./drawers.js') : root.Drawers, Units = node ? require('./units.js') : root.Units;
// settings that a page may not know are fixed numbers in the model
const FIXED = { grid_unit: 42, face_skin: 1.4, rail_thickness: 0, panel_thickness: 0, face_thickness: 0, drawer_back_thickness: 0, panel_overhang: 0, slide_gap: 0.7, fit: 0.15, socket_fit: 0.6, lighten_panels: true, safe_corner_r: 6, safe_edge_r: 2.5,
  panel_edge_round: 1, panel_edge_chamfer: 0.75, foot_d: 11, foot_w: 0, foot_len: 40, foot_protrude: 1.6, foot_dimples: true, foot_snap: 0.2, stack_any: false, carry_handle_stack_slot: false, bottom_edge_closed: false, front_side_gap: 0, sbs_enable: true, sbs_top_keys: true, sbs_bottom_keys: true, sbs_mid_keys: false,
  sbs_key_len: 20, sbs_key_neck: 8, sbs_key_end: 14, sbs_key_t: 4, sbs_fit: 0.1, sbs_recess: 0.3 };
const E = 1e-6, model = Units([], String), sum = l => l.reduce((a, b) => a + b, 0), near = (a, b, e = 0.25) => Math.abs(a - b) <= e;

// ---------------------------------------------------------------- one cabinet: its box, feet, hollows, pockets, and what stands on its top or is open in its bottom
function shape(get) {
  const g = k => { const v = get(k); return v === undefined ? FIXED[k] : v; };
  const s = new Proxy({}, { get: (_, k) => k === 'drawers' ? L : g(k) }), L = Drawers.list(g), m = model.measures(s);
  const gu = m.gu, W = g('grid_width'), D = g('grid_depth'), panel = m.panel, wt = m.wt, cx = (m.x0 + m.x1) / 2, cy1 = m.gd + m.bt, back = m.back, x0 = m.x0 - m.over, x1 = m.x1 + m.over, y0 = m.y0, y1 = m.y1;
  const lock = g('drawer_lock') === 'blade', any = !!g('stack_any') && W >= 4 && D >= 2, shy = lock || any, closed = shy && !!g('bottom_edge_closed'), feet = !!g('feet'), form = g('foot_shape'), big = form === 'bar' || form === 'L', fd = g('foot_d'), snap = g('foot_snap');
  const safe = !!g('safe_edges'), round = Math.max(g('panel_edge_round'), Math.min(g('safe_edge_r'), panel / 2 - 0.5)), corner = Math.min(g('safe_corner_r'), panel - 0.5), pc = safe || any ? corner : 0, pe = safe || any ? round : g('panel_edge_round');
  // the carry handle, folded, and the opening it needs over it (lib/stacking.scad: ch_*)
  const pin = g('carry_handle_pin') || 'printed dowel', dowel = pin === 'printed dowel', floor = g('carry_handle_floor') ?? 2, clear = g('carry_handle_clearance') ?? 50, gripW = g('carry_handle_grip_w') ?? 32, room = panel - 2.5 - m.z0;
  const T = g('carry_handle_thickness') || Math.min(22, panel - floor - 1.3 + room), R = T / 2, e = dowel && (R < 7.5 || floor + 0.3 + R - panel < 1.6) ? 0.8 : 0, hp = floor + 0.3 + R + e - panel, P = hp - e + R;
  const pd = /M4/.test(pin) ? 4 : /M3|^3 mm/.test(pin) ? 3 : /^2 mm/.test(pin) ? 2 : 1.75, bo = dowel ? 9.9 : /screw/.test(pin) ? 12 : 8, Rp = dowel ? 6 : Math.min(pd / 2 + 4.5, P - hp), side = 0.4 + bo;
  const lim = Math.min(m.x1 - wt - cx - 1, feet || any ? m.x1 - wt + 0.3 - cx - fd / 2 - 1 : 1e9), hw = (g('carry_handle_width') || Math.min(148, 2 * (lim - 1.5 - side))) / 2 + side, yo = clear + gripW - hp + e, yp = Math.min((y0 + y1) / 2, back - 8.7 - yo);
  const hy0 = Math.min(yp - R - e - 0.5, yp - Rp - 6), open = [cx - hw - 1.5, cx + hw + 1.5, hy0 - 1.5, yp + yo + 2.1], slot = !!g('carry_handle') || !!g('carry_handle_stack_slot') || any && D >= 4;

  // ---- feet: where they stand (ft_ys)
  const edge = Math.max(pe, g('panel_edge_chamfer')) + 0.5, fb = [y0 + edge, gu / 2 - 12.45], bb = [(D - 0.5) * gu + 12.45, y1 - Math.max(edge, 3.5)], r = Math.max(fd / 2, fd / 2 - snap + 0.8) + 0.8;
  const front = shy && D >= 2 ? gu : Math.min(fb[1] - r, Math.max(fb[0] + r, fd / 2 - 2)), rear = Math.max(bb[0] + r, Math.min(bb[1] - r, cy1)), base = D >= 6 ? [front, Math.floor(D / 2) * gu, rear] : [front, rear];
  const hinge = (g('carry_handle') || g('carry_handle_stack_slot')) && open[1] + 1 > m.x1 - wt + 0.3 - fd / 2, free = y => !hinge || y < open[2] - fd / 2 - 1 || y > open[3] + fd / 2 + 1, ys = base.filter(free);
  const spots = [...[fb, bb].filter(b => b[1] - b[0] >= fd).map(b => (b[0] + b[1]) / 2), ...Array.from({ length: D - 1 }, (_, k) => (k + 1) * gu)], ok0 = [...ys];
  for (const y of base) if (!free(y)) { const c = spots.filter(q => free(q) && !ok0.some(t => Math.abs(t - q) < fd)); if (c.length) ys.push(c.reduce((a, b) => Math.abs(b - y) < Math.abs(a - y) ? b : a)); }
  // ---- large feet, on the left wall (the right ones are their mirror image). u runs inward from the wall's inner face
  const K = Math.max(0, 0.8 - snap) + 0.8, M = K + 0.5, sf = g('socket_fit') / 2, xw = m.x0 + wt, umax = 10 - M, us = sf + M, uo0 = -(wt + m.over) + edge + K;
  const obst = [];
  if (big) {
    for (let k = 0; k < D; k++) obst.push([m.x0 - sf, xw + sf, (k + 0.5) * gu - 11.95, (k + 0.5) * gu + 11.95]);
    for (let k = 0; k < W; k++) obst.push([(k + 0.5) * gu - 10.95, (k + 0.5) * gu + 10.95, back - sf, back + panel + sf]);
    if (g('lighten_panels')) obst.push([xw + 10, m.x1 - wt - 10, 10, cy1 - 10]);
    if (slot) obst.push([open[0], open[1], any ? Math.floor(open[2] * 2 - 0.2) / 2 : open[2], any ? Math.ceil(open[3] * 2 + 0.4) / 2 : open[3]]);
    if (shy) obst.push([x0 - 1, x1 + 1, y0 - 1, 9.1]);
  }
  const stem = y => {
    const kind = y <= fb[1] + E ? 'front' : y >= bb[0] - E ? 'back' : 'gap', q = gu / 2 - 12.45, at = kind === 'front' ? [fb[0] + K, fb[1] - K] : kind === 'back' ? [bb[0] + K, bb[1] - K] : [y - q + K, y + q - K], len = at[1] - at[0], w = g('foot_w') > 0 ? Math.min(g('foot_w'), len) : len;
    const c = kind === 'front' ? at[1] - w / 2 : kind === 'back' ? Math.min(at[1] - w / 2, Math.max(at[0] + w / 2, cy1)) : y, rho = pc - edge - K, cor = kind !== 'gap' && rho > 2, Rr = cor ? Math.min(rho, w / 2, (umax - uo0) / 2) : 2;
    const ex = uo0 + wt + m.over + Rr - pc, ey = (kind === 'front' ? c - w / 2 - y0 : y1 - (c + w / 2)) + Rr - pc, need = rho - Rr, uo = uo0 + (cor && ex < 0 && ey < 0 && ex * ex + ey * ey > need * need ? (-ey >= need ? -ex : -ex - Math.sqrt(need * need - ey * ey)) : 0);
    let u1 = umax; for (const o of obst) if (o[2] < c + w / 2 + M - E && o[3] > c - w / 2 - M + E && o[1] - xw + M > uo + E) u1 = Math.min(u1, o[0] - xw - M);
    return { kind, y0: c - w / 2, y1: c + w / 2, u0: uo, u1, R: Rr };
  };
  const stems = big ? ys.map(stem) : [];
  // ---- pockets for the keys side by side (sbs_free, sbs_key_y)
  const blocked = b => feet && (big ? stems.some(t => t.y0 < b[1] + 0.5 && t.y1 > b[0] - 0.5) : ys.some(y => y > b[0] - fd / 2 - 0.5 && y < b[1] + fd / 2 + 0.5)), lines = [];
  for (let k = 1; k < D; k++) if (!(shy && k === 1) && !(any && ys.some(y => Math.abs(y - k * gu) < 1)) && !blocked([k * gu - 8.55, k * gu + 8.55])) lines.push(k * gu);
  const n = lines.length, mid = n ? (lines[0] + lines[n - 1]) / 2 : 0, best = lines.findIndex(y => Math.abs(y - mid) === Math.min(...lines.map(q => Math.abs(q - mid)))), keyY = n <= 2 || g('sbs_mid_keys') ? lines : lines.filter((_, i) => i === 0 || i === n - 1 || D >= 6 && i === best);
  const has = !!g('sbs_enable'), keyT = Math.min(g('sbs_key_t'), panel - 2 - g('sbs_recess'));
  // ---- the feet's outlines: rounded boxes [x0, x1, y0, y1, [corners: front left, front right, back right, back left]]
  const pads = [];
  if (feet && big) {
    const hx = g('sbs_key_len') / 2 + g('sbs_fit'), hy = g('sbs_key_end') / 2 + g('sbs_fit'), stop = has && (g('sbs_top_keys') || g('sbs_bottom_keys')) ? [...obst, ...keyY.map(y => [x0, x0 + hx, y - hy, y + hy])] : obst;
    for (const t of stems) {
      if (t.u1 - t.u0 < 6 - E || t.y1 - t.y0 < 6 - E) continue;
      const leg = dir => {
        if (t.u1 < umax - E) return 0; const from = dir > 0 ? t.y1 : t.y0; let v = t.kind === 'gap' ? (any && dir < 0 && t.y0 < gu ? 99 : g('foot_len') / 2 - (t.y1 - t.y0) / 2) : g('foot_len') - (t.y1 - t.y0);
        for (const o of stop) if (o[0] - xw < umax + M - E && o[1] - xw > us - M + E && (dir > 0 ? o[3] + M > from + E : o[2] - M < from - E)) v = Math.min(v, dir > 0 ? o[2] - M - from : from - o[3] - M);
        for (const o of stems) if (dir > 0 ? o.y0 > t.y1 + E : o.y1 < t.y0 - E) v = Math.min(v, ((dir > 0 ? o.y0 - from : from - o.y1) - M) / 2);
        return v >= 6 - E ? v : 0;
      };
      const f = form === 'L' && t.kind !== 'front' ? leg(-1) : 0, b = form === 'L' && t.kind !== 'back' ? leg(1) : 0, ym = (t.y0 + t.y1) / 2;
      const P = [[xw + t.u0, xw + t.u1, t.y0, t.y1, [t.kind === 'front' ? t.R : 2, f ? 0 : 2, b ? 0 : 2, t.kind === 'back' ? t.R : 2]]]; if (f || b) P.push([xw + us, xw + umax, f ? t.y0 - f : ym, b ? t.y1 + b : ym, [f ? 2 : 0, f ? 2 : 0, b ? 2 : 0, b ? 2 : 0]]);
      pads.push(P, P.map(([a, z, p, q, c]) => [2 * cx - z, 2 * cx - a, p, q, [c[1], c[0], c[3], c[2]]]));
    }
  } else if (feet) for (const y of ys) for (const x of [xw - 0.3, m.x1 - wt + 0.3]) pads.push([[x - fd / 2, x + fd / 2, y - fd / 2, y + fd / 2, Array(4).fill(form === 'square' ? 2 : fd / 2)]]);
  const solid = g('feet_style') === 'solid', deep = g('foot_protrude');
  // what the model refuses to build (its asserts about the things that change here): no fix may lead there
  const refused = feet && !big && (fb[1] - fb[0] < 2 * r || bb[1] - bb[0] < 2 * r) || g('carry_handle') && (T > panel - floor - 1.3 + room + E || (g('carry_handle_width') || 0) > 2 * (m.x1 - wt - cx - 4.3 - side) + E) || slot && (open[3] > back - 3 || open[2] < y0 + 10) || lock && (panel < 7.2 || m.dt < 7.3 - E);
  return { W, D, gu, L, panel, cx, refused: !!refused, thick: panel - floor - 1.3 + room, wall: g('wall_thickness'), x0, x1, y0, y1, z0: m.z0 - panel, z1: m.z1 + panel, w: x1 - x0, d: y1 - y0, h: m.z1 - m.z0 + 2 * panel, foot: feet && pads.length ? deep : 0, deep, snap, solid, form, feet: feet && pads.length > 0, pads, hollows: g('foot_dimples') ? pads : [], any, safe,
    grip: lock ? [cx - 16.2, cx + 19, -6.4, 1.6, 4] : null, closed, notch: shy && !closed ? [cx - 21.5, cx + 21.5, -1e3, 4.2] : null,
    handle: g('carry_handle') ? [cx - hw, cx + hw, hy0, yp + yo, Math.max(P, hp + Rp)] : null, open: slot ? open : null, panel0: floor, lock,
    fronts: L.map((_, k) => [m.z[k] - 2.5, m.z[k + 1] - 5]), ends: [m.x0 + g('front_side_gap'), m.x1 - g('front_side_gap')],        // (the drawers' fronts: heights, and from where to where)
    room: room + (L[0].type === 'bins' && L[0].slides === 'simple' && L[0].made !== 'parts' ? 3.5 : 0),        // over a folded handle below: up to the lowest drawer. Without sliders its floor and back stand higher (measured: 4), but not the
    // sides and back of one made of five parts
    top: has && g('sbs_top_keys') ? keyY : [], bottom: has && g('sbs_bottom_keys') ? keyY : [], keyY, lines, key: [g('sbs_key_len'), g('sbs_key_neck'), g('sbs_key_end'), g('sbs_fit')], keyT, keyDepth: keyT + g('sbs_recess'), travel: m.gd };
}
// how deep a point lies inside a rounded box (below 0: outside)
function inside([x, y], [x0, x1, y0, y1, c], dx = 0, dy = 0) {
  x += dx; y += dy; const left = x < (x0 + x1) / 2, front = y < (y0 + y1) / 2, r = c[front ? left ? 0 : 1 : left ? 3 : 2], a = left ? x - x0 : x1 - x, b = front ? y - y0 : y1 - y;
  return a < r && b < r ? r - Math.hypot(r - a, r - b) : a < 0 && b < 0 ? -Math.hypot(a, b) : Math.min(a, b);
}
const rim = ([x0, x1, y0, y1, c]) => { const p = [], at = [[x0, y0, 1, 1, 180], [x1, y0, -1, 1, 270], [x1, y1, -1, -1, 0], [x0, y1, 1, -1, 90]];
  at.forEach(([x, y, sx, sy, a0], i) => { for (let k = 0; k <= 4; k++) { const a = (a0 + k * 22.5) * Math.PI / 180; p.push([x + sx * c[i] + c[i] * Math.cos(a), y + sy * c[i] + c[i] * Math.sin(a)]); } });
  for (let k = 1; k < 8; k++) { const f = (a, b, r0, r1) => a + r0 + (b - a - r0 - r1) * k / 8; p.push([x0, f(y0, y1, c[0], c[3])], [x1, f(y0, y1, c[1], c[2])], [f(x0, x1, c[0], c[1]), y0], [f(x0, x1, c[3], c[2]), y1]); } return p; };
// how far the feet of u stay inside the hollows of l (the worst point); u is moved by dx, dy
function sits(u, l, dx, dy) { let v = 99; const H = l.hollows.flat(); for (const p of u.pads) for (const c of p) for (const q of rim(c)) { let b = -99; for (const h of H) { const i = inside(q, h, dx, dy); if (i > b) b = i; } if (b < v) v = b; } return v; }
const TIGHT = 0.3, PLAY = 0.35;            // rubber gives this much more than it does in its own hollow; solid feet are this much smaller (lib/feet.scad: fs_play)

const cache = new WeakMap(), of = get => { let s = cache.get(get); if (!s) cache.set(get, s = shape(get)); return s; };
const say = (level, code, text, extra) => ({ level, code, text, ...extra });

// ---------------------------------------------------------------- one on top of another. {0}: the upper cabinet, {1}: the lower one
const pairs = new WeakMap(), kept = (kind, a, b, f) => { let m = pairs.get(a); if (!m) pairs.set(a, m = { on: new WeakMap(), by: new WeakMap() }); let r = m[kind].get(b); if (!r) m[kind].set(b, r = f(a, b)); return r; };
function on(upper, lower) { return onS(of(upper), of(lower)); }
const onS = (u, l) => kept('on', u, l, onF), besideS = (a, b) => kept('by', a, b, besideF);
function onF(u, l) {
  const out = [], bad = (code, text) => out.push(say('bad', code, text)), dx = l.cx - u.cx;
  if (Math.abs(u.w - l.w) > 5 || Math.abs(u.d - l.d) > 5) {
    const wide = u.w - l.w > 5 ? 'wider' : l.w - u.w > 5 ? 'narrower' : '', deep = u.d - l.d > 5 ? 'deeper' : l.d - u.d > 5 ? 'less deep' : '';
    bad('size', `{0} is ${[wide, deep].filter(Boolean).join(' and ')}${wide && deep && wide === 'wider' && deep === 'deeper' ? '' : ''} than {1}, so its feet miss the hollows. Stacked cabinets need the same width and depth.`); return out;
  }
  const within = (a, o, c) => a[0] + 0 >= o[0] + dx + c && a[1] <= o[1] + dx - c && a[2] >= o[2] + c && a[3] <= o[3] - c;
  if (l.grip && !(u.notch && within(l.grip, u.notch, 0.3) && u.panel >= l.grip[4])) bad('grip', u.closed ? 'The lock of {1} has a grip on top. The front edge of {0} is closed, so there is no notch for it.' : 'The lock of {1} has a grip on top. {0} has no notch for it, so it cannot sit flat.');
  if (l.handle && !(u.open && within(l.handle, u.open, 0.3))) bad('handle', `The carry handle of {1} lies on its top. {0} has no ${u.open ? 'big enough ' : ''}opening for it, so it cannot sit flat.`);
  else if (l.handle && u.room - l.handle[4] < 0.3) bad('handle_high', 'The folded carry handle of {1} is too thick to fit under {0}.');
  if (u.feet) {
    if (!l.hollows.length) bad('no_hollows', 'The top of {1} is flat. The feet of {0} have no hollows to sit in.');
    else {
      const tol = u.solid ? u.snap + PLAY - l.snap - 0.15 : TIGHT; let v = sits(u, l, dx, 0);
      for (const q of [0.1, -0.1, 0.2, -0.2, 0.3, -0.3]) if (v < -tol) v = Math.max(v, sits(u, l, dx, q));        // (it finds its place: a little to the front or the back)
      if (v < -tol - 0.02) bad('feet', u.form !== l.form ? 'The feet of {0} have another shape than the hollows in {1}.' : 'The feet of {0} stand at other places than the hollows in {1}.');
      else if (u.deep > l.deep + 0.25) bad('feet_long', 'The feet of {0} are longer than the hollows in {1} are deep.');
      else {
        const loose = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => sits(u, l, dx + 1.8 * a, 1.8 * b) >= -tol - 0.1 && sits(u, l, dx + 0.9 * a, 0.9 * b) >= -tol - 0.1);
        if (loose) out.push(say('warn', 'loose', 'The feet of {0} are smaller than the hollows in {1}. It stands there, but it can slide a little.'));
      }
    }
  } else if (!out.length) out.push(say('warn', 'no_feet', '{0} has no feet, so nothing keeps it in place on {1}.'));
  if (l.handle) out.push(say('info', 'handle_covered', 'The carry handle of {1} stays folded under {0}. You cannot carry {1} by it now.'));
  return out;
}

// ---------------------------------------------------------------- side by side. {0}: the left cabinet, {1}: the right one
const sameKey = (a, b) => near(a.key[0], b.key[0], 0.15) && near(a.key[1], b.key[1], 0.1) && near(a.key[2], b.key[2], 0.1);
const both = (A, B) => A.filter(y => B.some(q => near(y, q, 0.15)));
function beside(left, right) { return besideS(of(left), of(right)); }
function besideF(a, b) {
  const ok = sameKey(a, b), bottom = ok ? both(a.bottom, b.bottom) : [], top = ok ? both(a.top, b.top) : [], out = [], n = bottom.length;
  if (!n) out.push(!a.bottom.length || !b.bottom.length ? say('warn', 'no_pockets', `${!a.bottom.length && !b.bottom.length ? '{0} and {1} have' : a.bottom.length ? '{1} has' : '{0} has'} no pockets for the keys that join cabinets. They only stand beside each other.`)
    : say('warn', ok ? 'keys_apart' : 'key_size', ok ? 'The pockets for the joining keys of {0} and {1} do not line up. They only stand beside each other.' : 'The joining keys of {0} and {1} have different sizes. They only stand beside each other.'));
  else if (n === 1 && Math.min(a.D, b.D) > 3) out.push(say('info', 'one_key', 'Only one key fits between {0} and {1} at the bottom. That holds them together, but not as firmly as two.'));
  return { issues: out, bottom, top };
}

// ---------------------------------------------------------------- the whole arrangement
function board(layout, plain) {
  const S = layout.map(c => c.map(of)), issues = [], add = (list, cells) => { for (const i of list) issues.push({ ...i, cells, fixes: [] }); }, cols = S.map((c, i) => [c, i]).filter(([c]) => c.length);
  if (!cols.length) return { issues, keys: { sbs_key: 0, sbs_tall_key: 0, sbs_plug: 0 }, from: {}, joints: [], place: layout.map(() => []), size: [0, 0, 0] };
  // places. x: the columns one after the other, each as wide as its widest cabinet
  const y0 = Math.min(...S.flat().map(s => s.y0)), place = layout.map(() => []), left = []; let x = 0;
  for (const [c, i] of cols) { const w = Math.max(...c.map(s => s.w)); left[i] = x; let z = c[0].foot; for (const s of c) { place[i].push([x + w / 2 - s.cx, -y0, z - s.z0]); z += s.h; } x += w; }
  const size = [x, Math.max(...S.flat().map(s => s.y1)) - y0, Math.max(...cols.map(([c]) => c[0].foot + sum(c.map(s => s.h))))];
  const under = (c, r) => place[c][r][2] + S[c][r].z0, over = (c, r) => under(c, r) + S[c][r].h;
  for (const [c, i] of cols) for (let r = 1; r < c.length; r++) add(onS(c[r], c[r - 1]), [[i, r], [i, r - 1]]);
  // seams: which pockets meet at the same height
  const joints = [], used = new Set(), use = (c, r, side, face, y) => used.add([c, r, side, face, Math.round(y)].join()), touch = (a, r, b, q) => near(place[a][r][0] + S[a][r].x1, place[b][q][0] + S[b][q].x0, 0.3);
  const from = {}, take = (kind, cells) => { const c = cells.reduce((a, b) => S[b[0]][b[1]].keyT < S[a[0]][a[1]].keyT ? b : a); if (!from[kind] || S[c[0]][c[1]].keyT < S[from[kind][0]][from[kind][1]].keyT) from[kind] = c; };
  for (let k = 1; k < cols.length; k++) {
    const [A, a] = cols[k - 1], [B, b] = cols[k], X = place[a][0][0] + A[0].x1, held = new Set(), J = (kind, y, z, cells) => { joints.push({ kind, x: X, y: y - y0, z, cells }); take(kind, cells); cells.forEach(c => held.add(c.join())); };
    const planes = []; A.forEach((s, r) => B.forEach((t, q) => { if (touch(a, r, b, q) && sameKey(s, t)) { if (near(under(a, r), under(b, q))) planes.push(['bottom', r, q, under(a, r)]); if (near(over(a, r), over(b, q))) planes.push(['top', r, q, over(a, r)]); } }));
    for (const [face, r, q, z] of planes) if (face === 'top') {
      const up = planes.find(p => p[0] === 'bottom' && p[1] === r + 1 && p[2] === q + 1), s = A[r], t = B[q], U = up && sameKey(s, A[r + 1]) ? both(A[r + 1].bottom, B[q + 1].bottom) : [];
      for (const y of both(s.top, t.top)) {
        const tall = U.some(v => near(v, y, 0.15)); use(a, r, 1, 'top', y); use(b, q, 0, 'top', y);
        if (tall) { use(a, r + 1, 1, 'bottom', y); use(b, q + 1, 0, 'bottom', y); J('tall', y, z, [[a, r], [b, q], [a, r + 1], [b, q + 1]]); } else J('key', y, z, [[a, r], [b, q]]);
      }
    }
    for (const [face, r, q, z] of planes) if (face === 'bottom') for (const y of both(A[r].bottom, B[q].bottom)) if (!used.has([a, r, 1, 'bottom', Math.round(y)].join())) { use(a, r, 1, 'bottom', y); use(b, q, 0, 'bottom', y); J('key', y, z, [[a, r], [b, q]]); }
    // what stands beside each other and is not held
    A.forEach((s, r) => B.forEach((t, q) => {
      const near2 = Math.min(over(a, r), over(b, q)) - Math.max(under(a, r), under(b, q)); if (near2 < 1) return; const cells = [[a, r], [b, q]];
      if (r === 0 && q === 0) { if (!near(under(a, 0), under(b, 0))) add([say('warn', 'ground', '{0} and {1} stand at different heights, because their feet are different. Their joining keys do not line up.')], cells); else add(besideS(s, t).issues, cells); }
      else if (r === q && !joints.some(j => cells.every(c => j.cells.some(o => o[0] === c[0] && o[1] === c[1])))) add([near(under(a, r), under(b, q)) || near(over(a, r), over(b, q)) ? { ...besideS(s, t).issues[0] || say('info', 'level_loose', 'No key joins {0} and {1} up there.') } : say('info', 'level_loose', '{0} and {1} are not level with each other, so no key joins them up there. Their feet hold them in place.')], cells);
      const zs = place[a][r][2], zt = place[b][q][2]; if (place[b][q][0] + t.ends[0] - place[a][r][0] - s.ends[1] < 0.3 && s.fronts.some(f => t.fronts.some(e => Math.min(f[1] + zs, e[1] + zt) - Math.max(f[0] + zs, e[0] + zt) > 0.5)))
        add([say('warn', 'fronts', 'The drawer fronts of {0} and {1} touch. They can rub if the prints come out a little wide.')], cells);
      if (r === 0 && q === 0 && Math.abs(s.y0 - t.y0) > 0.6) add([say('info', 'front', `The front of {${s.y0 < t.y0 ? 0 : 1}} stands out ${Math.abs(s.y0 - t.y0).toFixed(1)} mm more, because its walls are thicker.`)], cells);
    }));
  }
  // pockets that one can still see: at a free side, or open at the top
  let plugs = 0, plugFrom; const beside2 = (c, r, side, z) => { const k = cols.findIndex(q => q[1] === c), n = cols[k + (side ? 1 : -1)]; return !!n && n[0].some((_, q) => under(n[1], q) - 0.3 <= z && over(n[1], q) + 0.3 >= z && (side ? touch(c, r, n[1], q) : touch(n[1], q, c, r))); };
  for (const [c, i] of cols) c.forEach((s, r) => { for (const face of ['top', 'bottom']) for (const y of s[face]) for (const side of [0, 1]) { const z = face === 'top' ? over(i, r) - 2 : under(i, r) + 2; if (used.has([i, r, side, face, Math.round(y)].join())) continue; if (!beside2(i, r, side, z) || face === 'top' && r === c.length - 1) { plugs++; if (!plugFrom || s.keyT < S[plugFrom[0]][plugFrom[1]].keyT) plugFrom = [i, r]; } } });
  if (plugFrom) from.plug = plugFrom;
  // Falling over. All drawers equally heavy and one of them open all the way: if a slope of 10 degrees is then enough (the test for equipment that stands on a floor, IEC 60950-1 4.1), say so;
  // also from 27 inches (686 mm) on, the height from which the US rule against tipping chests of drawers applies (16 CFR 1261)
  for (const [c, i] of cols) if (c.length > 1) {
    const H = sum(c.map(s => s.h)), n = sum(c.map(s => s.L.length)), b = c[0], toe = b.feet ? Math.min(...b.pads.flat().map(p => p[2])) : b.y0, arm = (b.y0 + b.y1) / 2 - toe - b.travel / n, cells = c.map((_, r) => [i, r]);
    if (H >= 686 || arm / (H / 2) < Math.tan(Math.PI / 18)) add([say('warn', 'tip', `This stack is ${H >= 686 ? 'tall' : 'tall for its depth'}. It can fall forward when drawers are open. Fix it to the wall, put heavy things at the bottom, and open one drawer at a time.`)], cells);
    if (c[c.length - 1].handle) add([say('info', 'lift', 'The handle on {0} lifts only {0}. The cabinets below stay where they are.')], [[i, c.length - 1]]);
  }
  const count = k => joints.filter(j => j.kind === k).length, B = { issues, keys: { sbs_key: count('key'), sbs_tall_key: count('tall'), sbs_plug: plugs }, from: { sbs_key: from.key, sbs_tall_key: from.tall, sbs_plug: from.plug }, joints, place, size };
  if (!plain) fixes(layout, B);
  return B;
}

// ---------------------------------------------------------------- what makes it fit: every offer has been tried out on the whole arrangement
const RANK = { bad: 2, warn: 1, info: 0 }, FEET = ['foot_shape', 'foot_d', 'foot_w', 'foot_len', 'foot_protrude', 'foot_snap', 'foot_dimples'], HANDLE = ['carry_handle_width', 'carry_handle_thickness', 'carry_handle_clearance', 'carry_handle_grip_w', 'carry_handle_pin', 'carry_handle_floor'],
  EDGES = ['safe_edges', 'safe_corner_r', 'safe_edge_r', 'panel_edge_round', 'panel_edge_chamfer', 'lighten_panels'], WALLS = ['wall_thickness', 'panel_thickness', 'rail_thickness', 'face_thickness', 'face_skin', 'drawer_back_thickness', 'fit', 'slide_gap', 'panel_overhang'],
  KEY = ['sbs_key_len', 'sbs_key_neck', 'sbs_key_end', 'sbs_key_t', 'sbs_fit', 'sbs_recess'];
const sets = new WeakMap(), withSet = (get, p) => { let m = sets.get(get); if (!m) sets.set(get, m = new Map()); const k = JSON.stringify(p); let f = m.get(k); if (!f) m.set(k, f = n => n in p ? p[n] : get(n)); return f; }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), id = i => i.code + ':' + i.cells.join('/');
function apply(layout, changes) { return layout.map((c, i) => c.map((g, r) => { const p = Object.assign({}, ...changes.filter(x => x.cells.some(q => q[0] === i && q[1] === r)).map(x => x.params)); return Object.keys(p).length ? withSet(g, p) : g; })); }
function offers(layout, issue) {
  const [A, B] = issue.cells, get = c => layout[c[0]][c[1]], val = (g, k) => { const v = g(k); return v === undefined ? FIXED[k] : v; }, out = [];
  const offer = (text, ...changes) => { changes = changes.map(([cell, p]) => { const g = get(cell), q = {}; for (const k in p) if (p[k] !== undefined && !same(val(g, k), p[k])) q[k] = p[k]; return { cells: [cell], params: q }; }).filter(c => Object.keys(c.params).length); if (changes.length) out.push({ text, changes }); };
  const like = (keys, c) => Object.fromEntries(keys.map(k => [k, val(get(c), k)]));
  const meet = c => ({ ...like([...FEET, ...EDGES, ...WALLS, 'stack_any'], c), feet: true, foot_dimples: true });
  if (['ground', 'keys_apart', 'no_pockets', 'key_size'].includes(issue.code)) {
    const on = { sbs_enable: true, sbs_bottom_keys: true, sbs_top_keys: true }, more = { ...on, sbs_mid_keys: true };
    offer('Give {0} and {1} pockets for joining keys.', [A, on], [B, on]);
    offer('Give {0} more pockets for joining keys.', [A, more], [B, on]); offer('Give {1} more pockets for joining keys.', [B, more], [A, on]); offer('Give {0} and {1} more pockets for joining keys.', [A, more], [B, more]);
    offer('Give {1} the same joining keys as {0}.', [B, { ...like(KEY, A), ...on }], [A, on]); offer('Give {0} the same joining keys as {1}.', [A, { ...like(KEY, B), ...on }], [B, on]);
    offer('Let {0} and {1} stack on any cabinet of their size. That puts their joining keys at the same places.', [A, { stack_any: true, ...on }], [B, { stack_any: true, ...on }]);
    offer('Give {1} the same feet as {0}.', [B, { ...like([...FEET, 'feet'], A), ...on }], [A, on]); offer('Give {0} the same feet as {1}.', [A, { ...like([...FEET, 'feet'], B), ...on }], [B, on]);
    return out;
  }
  if (issue.level === 'info' || issue.code === 'tip') return out;
  if (issue.code === 'size') {
    // another size: the last way out, because it changes what fits into the drawers. Only sizes that this cabinet can have with all it has now
    const col = layout[A[0]].map((_, r) => [A[0], r]), dims = c => [val(get(c), 'grid_width'), val(get(c), 'grid_depth')], can = (c, [w, d]) => { const g = get(c), v = k => val(g, k), L = Drawers.list(g), N = Drawers.NEEDS; return w >= 1 && w <= 8 && d >= 2 && d <= 8
      && !(v('drawer_lock') === 'blade' && w < 4) && !(v('carry_handle') && (w < 4 || d < 4)) && !(L.some(x => x.type !== 'bins') && (d < N.depth || w < N.width || w > N.most)) && !(w < 3 && dims(c)[0] >= 3 && L.some(x => x.pull === 'flip_pull')); };
    for (const [from, to, a, b] of [[A, B, 0, 1], [B, A, 1, 0]]) for (const many of [false, true]) {
      const [w, d] = dims(to), who = many ? col.filter(c => !same(dims(c), [w, d])) : [from], p = { grid_width: w, grid_depth: d }; if (many && who.length < 2 || same(dims(from), [w, d]) || !who.every(c => can(c, [w, d]))) continue;
      const text = many ? `Make every cabinet in this stack ${w} wide and ${d} deep, like {${b}}. All their drawers change their size.` : `Make {${a}} ${w} wide and ${d} deep, like {${b}}. All its drawers change their size.`, group = [many ? 'all' + b : 'one' + a];
      offer(text, ...who.map(c => [c, p])); offer(text + ` ${many ? 'They get' : 'It gets'} the same feet too.`, ...who.map(c => [c, { ...p, feet: true, ...like(FEET, to) }]));
      offer(text + ` ${many ? 'They get' : 'It gets'} the same feet, edges and walls too.`, ...who.map(c => [c, { ...p, ...meet(to) }]));
      offer(text + ' All cabinets in the stack get the same feet, and a notch in the front edge.', ...col.map(c => [c, { ...(who.some(q => same(q, c)) ? p : {}), stack_any: true, bottom_edge_closed: false }]));
      offer(text + ' All cabinets in the stack get the same feet, edges and walls, and a notch in the front edge.', ...col.map(c => [c, { ...(who.some(q => same(q, c)) ? p : {}), ...meet(to), stack_any: true, bottom_edge_closed: false }]));
      for (const o of out) if (!o.group) o.group = group[0];
    }
    return out;
  }
  if (issue.code === 'fronts') {
    const narrow = { front_side_gap: 0.5 }, every = layout.flatMap((c, i) => c.map((_, r) => [i, r]));
    if (every.length > 2) offer('Make the drawer fronts of all cabinets a little narrower.', ...every.map(c => [c, narrow]));
    offer('Make the drawer fronts of {0} and {1} a little narrower.', [A, narrow], [B, narrow]); return out;
  }
  const slot = { carry_handle_stack_slot: true, ...like(HANDLE, B) }, feetB = { feet: true, ...like(FEET, B) }, feetA = { feet: true, ...like(FEET, A) };
  if (issue.code === 'no_feet') { offer('Give {0} feet.', [A, { feet: true }]); offer('Give {0} the same feet as {1}.', [A, feetB]); offer('Give {0} and {1} feet.', [A, { feet: true }], [B, { feet: true }]); }
  if (issue.code === 'grip') offer('Open the front edge of {0}. It gets a notch for the lock.', [A, { bottom_edge_closed: false }]);
  if (/^handle/.test(issue.code)) offer('Give {0} an opening underneath for the handle.', [A, slot]);
  if (issue.code === 'handle_high') {
    const u = of(get(A)), l = of(get(B)), T = Math.floor(Math.min(u.room - 0.3 + l.panel - l.panel0 - 0.3, l.thick) * 2 + E) / 2, p = { carry_handle_thickness: T };
    if (T >= 2 * (0.5 + l.panel - l.panel0)) { offer('Make the carry handle of {1} a little thinner.', [B, p]); offer('Make the carry handle of {1} a little thinner, with an opening for it in {0}.', [B, p], [A, { ...slot, ...p }]); }
  }
  offer('Give {1} hollows in its top for the feet.', [B, { foot_dimples: true }]); if (!val(get(B), 'feet')) { offer('Give {1} feet too. Then its top gets hollows.', [B, { feet: true }]); offer('Give {1} the same feet as {0}. Then its top gets hollows.', [B, feetA]); }
  offer('Give {0} the same feet as {1}.', [A, feetB]); offer('Give {1} the same feet as {0}.', [B, feetA]);
  offer('Let {0} and {1} stack on any cabinet of their size. Both get the same feet, and a notch in the front edge.', [A, { stack_any: true, bottom_edge_closed: false }], [B, { stack_any: true }]);
  offer('Let {0} and {1} stack on any cabinet of their size, with the same feet.', [A, { stack_any: true, bottom_edge_closed: false, ...feetB, foot_dimples: true }], [B, { stack_any: true, feet: true, foot_dimples: true }]);
  offer('Give {0} the same feet as {1}, and an opening for the handle.', [A, { ...feetB, ...slot }]);
  const col = layout[A[0]].map((_, r) => [A[0], r]), low = [...col].reverse().find(c => val(get(c), 'carry_handle')) || B, all = { stack_any: true, bottom_edge_closed: false }, whole = 'Let all cabinets in this stack stand on any cabinet of their size';
  if (/^handle/.test(issue.code)) offer('Let {0} and {1} stack on any cabinet of their size. {0} gets an opening for this handle.', [A, { ...all, ...slot }], [B, all]);
  if (col.length > 2) offer(whole + '. They get the same feet, and a notch in the front edge.', ...col.map(c => [c, all]));
  offer(whole + '. They get the same feet, and room for the handle and the lock.', ...col.map(c => [c, { ...all, feet: true, ...like(FEET, B), foot_dimples: true, ...(same(c, low) ? {} : like(HANDLE, low)) }]));
  offer(`${val(get(B), 'safe_edges') ? 'Round' : 'Do not round'} the edges of {0}, like those of {1}.`, [A, { safe_edges: !!val(get(B), 'safe_edges'), ...(val(get(A), 'feet') ? feetB : {}) }]); offer(`${val(get(A), 'safe_edges') ? 'Round' : 'Do not round'} the edges of {1}, like those of {0}.`, [B, { safe_edges: !!val(get(A), 'safe_edges'), ...(val(get(B), 'feet') ? feetA : {}) }]);
  offer('Give {0} walls as thick as those of {1}.', [A, like(WALLS, B)]);
  // several things at once
  offer('Give {0} the same feet and edges as {1}.', [A, { ...feetB, ...like(EDGES, B) }]); offer('Give {1} the same feet and edges as {0}.', [B, { ...feetA, ...like(EDGES, A) }]);
  offer('Give {0} the same feet, edges and walls as {1}.', [A, meet(B)]); offer('Give {1} the same feet, edges and walls as {0}.', [B, meet(A)]);
  offer('Give {0} the same feet, edges and walls as {1}, and let both stack on any cabinet of their size.', [A, { ...meet(B), ...all, ...like(HANDLE, low) }], [B, { ...all, feet: true, foot_dimples: true }]);
  if (col.length > 2) offer(whole + '. They get the same feet, edges and walls.', ...col.map(c => [c, { ...meet(B), ...all, ...(same(c, low) ? {} : like(HANDLE, low)) }]));
  return out;
}
function fixes(layout, B) {
  const weigh = b => b.issues.reduce((a, i) => a + (i.level === 'bad' ? 1000 : i.level === 'warn' ? 1 : 0), 0), before = weigh(B), tried = new Map();
  const tryOut = ch => { const k = JSON.stringify(ch); if (!tried.has(k)) tried.set(k, board(apply(layout, ch), true)); return tried.get(k); };
  for (const i of B.issues) {
    const have = new Set();
    for (const o of offers(layout, i)) {
      if (i.fixes.length >= 3) break; if (o.group && have.has(o.group)) continue; if (o.changes.some(c => c.cells.some(q => { const g = layout[q[0]][q[1]]; return of(withSet(g, c.params)).refused && !of(g).refused; }))) continue; const after = tryOut(o.changes), gone = !after.issues.some(x => x.level !== 'info' && RANK[x.level] >= 1 && x.cells.join() === i.cells.join() && (x.code === i.code || x.level === 'bad'));
      if (gone && weigh(after) < before && !i.fixes.some(f => same(f.changes, o.changes))) have.add(o.group), i.fixes.push({ text: o.text, cells: o.changes.flatMap(c => c.cells), params: Object.assign({}, ...o.changes.map(c => c.params)), changes: o.changes });
    }
  }
}
const size = get => { const s = of(get); return { w: s.w, d: s.d, h: s.h, foot: s.foot, y0: s.y0 }; }, origin = get => { const s = of(get); return [s.x0, s.y0, s.z0]; };
const api = { size, origin, on, beside, board, shape, apply };
if (node) module.exports = api; else root.Together = api;
})(typeof self !== 'undefined' ? self : this);

},
"units.js": function (module, exports, require) {
// What the 3D view is made of. The cabinet is built in units (view_unit in gridfinidrawer.scad), each in its own frame. This file says which units a design has,
// which settings each one depends on, and where each one goes. Two designs with the same key for a unit share that unit's mesh.
// Checked by tests/units_test.py (every unit from its own few settings against the same unit from all settings; places against the model's) and tests/fresh_test.js.
(function (root) {
'use strict';
const Drawers = typeof module !== 'undefined' && module.exports ? require('./drawers.js') : root.Drawers;
const VIEW_ONLY = ['part', 'print_layout', 'export_drawer', 'carry_handle_raised', 'handle_flip_angle', 'view_piece', 'drawer_open', 'open_which', 'sbs_show_keys'];
const EACH = ['grid_depth', 'covered_drawers', 'joint_marks', 'grid_extra_thickness'];                             // most parts of a drawer
const WHOLE = [...EACH, 'heights', 'safe_edges', 'drawer_lock', 'feet', 'foot_shape'];               // most parts of the cabinet
// (rubber feet look the same either way they are made: 'solid' only asks whether they are part of the bottom)
// Unit -> the everyday settings it depends on. An everyday setting that is not named does not matter to the unit; a setting that is not in EVERYDAY counts for all of them.
// u: the height of its own drawer; heights: of all drawers; kinds: which sliders there are (one kind for all drawers of 5 units and more); slides: with sliders or without
// wide: with stack_any the feet stand elsewhere from 4 units on (lib/feet.scad: STACK ANY), and the wall's hooks make room for them
// (the light model of ordinary cabinets leaves out the walls' hooks and the feet's anchors; with a slim or thin drawer the picture has the full panels, and there two more things count:)
// handle_feet: large feet keep clear of the carry handle (with stack_any: of one below), and the walls' hooks of the feet. solid_back: over rubber feet the back makes room for their anchors
// low_slim: with a slim drawer at the bottom the carry handle is thicker. beside_slim: with a slim drawer in the cabinet the words on the other drawers' sides stand elsewhere
// (thin and slim drawers, drawers.js: THIN and SLIM below). mixed: covered ordinary drawers in one piece somewhere in the cabinet (drawers.js)
const DRAWER = {
  drawer_floor: ['grid_width', ...EACH, 'open_pockets', 'bottom'],
  drawer_side_left: [...EACH, 'u', 'beside_slim', 'drawer_lock', 'slides', 'firm_corners', 'mixed'],
  drawer_side_right: ['grid_width', ...EACH, 'u', 'beside_slim', 'drawer_lock', 'slides', 'firm_corners', 'mixed'],
  drawer_back: ['grid_width', ...EACH, 'u', 'bins', 'firm_corners'],
  drawer_face: ['grid_width', ...EACH, 'u', 'handle_style', 'safe_edges', 'firm_corners', 'front_side_gap'],
  slider_left: [...EACH, 'kinds', 'lever_marks', 'firm_corners'],
  slider_right: [...EACH, 'kinds', 'lever_marks', 'firm_corners'],
  handles: ['grid_width', ...EACH, 'u', 'handle_style'],
  labels: ['grid_width', ...EACH, 'u', 'handle_style', 'label_texts'],
};
const CABINET = {
  cabinet_side_left: ['wide', ...WHOLE, 'all_slides', 'handle_feet'],
  cabinet_side_right: ['grid_width', ...WHOLE, 'all_slides', 'handle_feet'],
  cabinet_top: ['grid_width', ...WHOLE, 'carry_handle', 'lock_marks'],
  cabinet_bottom: ['grid_width', 'ground', 'grid_depth', 'covered_drawers', 'joint_marks', 'safe_edges', 'drawer_lock', 'feet', 'foot_shape', 'solid', 'carry_handle', 'bottom_edge_closed'],
  cabinet_back: ['grid_width', ...WHOLE, 'carry_handle', 'solid_back', 'back_code', 'back_code_size'],      // (never the code itself: that changes with every setting)
  back_code: ['grid_width', ...EACH, 'heights', 'drawer_lock', 'back_code', 'back_code_size', 'back_code_ink', 'back_code_rows'],      // the QR code and the words outside on the back (backcode.js)
  carry_handle: ['grid_width', 'grid_depth', 'covered_drawers', 'carry_handle', 'low_slim'],
  ch_dowel: ['grid_width', 'grid_depth', 'covered_drawers', 'carry_handle', 'low_slim'],
  feet: ['grid_width', 'grid_depth', 'covered_drawers', 'heights', 'safe_edges', 'carry_handle', 'drawer_lock', 'feet', 'foot_shape'],
  lock: ['grid_width', ...WHOLE, 'carry_handle', 'lock_marks', 'opened'],
  joining: ['grid_width', ...WHOLE, 'carry_handle'],
};
// parts of a thin drawer: the drawer itself is its floor. (It lies in the same place of three alike, because the pulls take turns across the cabinet.) Those of a slim one: its front depends on what is over it
const THIN = { drawer_floor: ['grid_width', ...EACH, 'alike', 'safe_edges', 'mixed', 'front_side_gap'], slider_left: [...EACH, 'alike', 'lever_marks'], slider_right: [...EACH, 'alike', 'lever_marks'], labels: ['grid_width', ...EACH, 'alike', 'label_texts'] };
const SLIM = Object.fromEntries(['drawer_floor', 'drawer_side_left', 'drawer_side_right', 'drawer_face', 'labels'].map(n => [n, ['grid_width', ...WHOLE, 'heights', ...(n === 'labels' ? ['label_texts'] : n === 'drawer_face' ? ['front_side_gap'] : [])]]));
// a simple drawer that is not made of five parts (drawers.js: made): its floor is the whole body, and in one piece also the front
const BODY_FLOOR = ['grid_width', ...EACH, 'open_pockets', 'u', 'slides', 'bottom', 'drawer_lock', 'lever_marks', 'mixed'], STANDING = { body_front: { drawer_floor: BODY_FLOOR, drawer_face: [...DRAWER.drawer_face, 'slides', 'drawer_lock'] }, one_piece: { drawer_floor: [...BODY_FLOOR, 'handle_style', 'safe_edges', 'front_side_gap'] } };
const standing = d => STANDING[d.made];
SLIM.slider_left = SLIM.slider_right = DRAWER.slider_left;
const SPECIAL = ['drawer_slides', 'drawer_slides_each', 'simple_stop', 'simple_drawer_build', 'wall_takes_both', 'handle_style_each', 'one_layer_groove', 'one_layer_pull', 'one_layer_stop', 'one_layer_keys', 'firm_corners', 'feet_style'];
const BOTTOM = ['drawer_bottom', 'drawer_bottoms', 'divider_layouts', 'divider_height', 'divider_scoops', 'drawer_things', 'bin_label_style', 'only_bins', 'own_drawer_width', 'own_drawer_depth', 'own_drawer_things'];
const EVERYDAY = new Set(['num_drawers', 'bin_units', 'drawer_bin_units', ...BOTTOM, ...SPECIAL, ...VIEW_ONLY, ...[...Object.values(DRAWER), ...Object.values(CABINET)].flat()]);

// params: the model's settings (customizer.js: parse().params); lit(v): a value as OpenSCAD writes it
function Units(params, lit) {
  const def = Object.fromEntries(params.map(p => [p.name, p.value])), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // settings: {name: value}, those that differ from the model's defaults at least
  function design(settings) {
    const s = { ...def, ...settings }, L = s.drawers = Drawers.list(s);
    s.heights = L.map(d => d.v); s.special = Drawers.special(L) || L.some(standing) || !!s.firm_corners; s.mixed = Drawers.mixed(n => s[n]);
    s.other = Object.entries(settings).filter(([k, v]) => !EVERYDAY.has(k) && !same(v, def[k])).sort((a, b) => a[0] < b[0] ? -1 : 1);
    return s;
  }
  // the settings of one unit, as the engine gets them, and which drawer it is there
  function own(s, unit, k) {
    let slot = 0, me = k;
    const L = s.drawers, d = L[k], o = {}, put = (name, v) => { if (!same(v, def[name])) o[name] = lit(v); };
    // only these drawers; all: ordinary ones also say how they slide
    const these = (l, all) => {
      put('num_drawers', l.length); o.drawer_bin_units = lit(l.map(x => x.v));
      const e = l.map(x => x.slides === 'simple' && (all || x.type === 'thin') ? 'simple' : ''), b = l.map(x => x.type === 'bins' ? '' : x.bottom);
      if (e.some(Boolean)) o.drawer_slides_each = lit(e); if (b.some(Boolean)) o.drawer_bottoms = lit(b);
      if (l.some(x => x.type === 'thin')) for (const n of ['one_layer_groove', 'one_layer_stop', ...(uses === THIN[unit] ? ['one_layer_pull', 'one_layer_keys'] : [])]) put(n, s[n]);       // (the walls have pockets for the stop)
    };
    const uses = d && (d.type === 'thin' ? THIN : d.type === 'slim' ? SLIM : { ...DRAWER, ...standing(d) })[unit] || CABINET[unit];
    for (const name of uses) {
      if (name === 'heights') { these(L, uses.includes('all_slides')); if (uses === SLIM[unit]) slot = me = k; }
      else if (name === 'all_slides') { if (L.some(x => x.made)) for (const n of ['simple_drawer_build', 'wall_takes_both', ...(s.mixed ? ['simple_stop'] : [])]) put(n, s[n]); }
      else if (name === 'wide') { if (s.stack_any) put('grid_width', s.grid_width < 4 ? 3 : 4); }
      else if (name === 'solid') { if (s.feet && s.feet_style === 'solid') put('feet_style', 'solid'); }
      else if (name === 'solid_back') { if (s.feet && s.feet_style === 'solid' && L.some(x => x.type !== 'bins')) put('feet_style', 'solid'); }
      else if (name === 'handle_feet') { if (s.feet && L.some(x => x.type !== 'bins') && /^(bar|L)$/.test(s.foot_shape) && (s.carry_handle || s.carry_handle_stack_slot || (s.stack_any && s.grid_width >= 4 && s.grid_depth >= 4))) { put('carry_handle', s.carry_handle); put('grid_width', s.grid_width); } }
      else if (name === 'low_slim') { if (L[0].type === 'slim') these([L[0]]); }
      else if (name === 'beside_slim') { if (L.some(x => x.type === 'slim')) { const H = L.filter(x => x.type === 'bins').map(x => x.u), low = Math.min(...H), l = [d.u, ...(low < d.u ? [low] : H.some(x => x > d.u) ? [d.u + 1] : []), 'slim']; o.num_drawers = lit(l.length); o.drawer_bin_units = lit(l); } }
      else if (name === 'ground') { if (L[0].type !== 'bins') these(L); }
      else if (name === 'alike') { slot = me = d.col; these(d.rise && unit === 'drawer_floor' ? [...Array(d.col + 1).fill(d), { v: 6, type: 'bins', slides: 'sliders' }] : [d, d, d]); }      // (rise: a higher one)
      else if (name === 'u') {             // its own height, and one other: the lowest, or a higher one (parts are named by height only when heights differ)
        const H = L.filter(x => x.type === 'bins').map(x => x.u), u = d.u, low = Math.min(...H), one = H.every(x => x === u) && !L.some(x => x.type === 'slim');
        const more = low < u ? low : u + 1;
        if (d.made === 'one_piece' && unit === 'drawer_floor') { put('num_drawers', 2); o.drawer_bin_units = lit([one ? u : more, u]); slot = me = 1; }      // (the lowest drawer is never in one piece)
        else { put('num_drawers', one ? 1 : 2); o.drawer_bin_units = lit(one ? [u] : [u, more]); me = 0; }
      }
      else if (name === 'mixed') { if (s.mixed && !(d.type === 'thin' && d.slides !== 'simple')) { o.op_mix_set = '1'; put('simple_stop', s.simple_stop); } }      // (the model works it out from the other drawers, and they are not here)
      else if (name === 'slides') { if (d.slides === 'simple') { put('drawer_slides', 'simple'); put('simple_stop', s.simple_stop); put('simple_drawer_build', d.made); } }
      else if (name === 'handle_style') put(name, d ? d.pull : s.handle_style);
      else if (name === 'kinds') {
        // (the bottom drawer's kind stays first: a few of the model's measures are those of the bottom drawer)
        const kind = x => x.type === 'slim' ? s.bin_stacking_lip ? 4 : 'slim' : x.u < 5 ? 4 : 6, own = kind(d), H = L.filter(x => x.type !== 'thin').map(kind), low = H[0], l = [low, ...[...new Set(H)].filter(x => x !== low).sort()];
        put('num_drawers', l.length); o.drawer_bin_units = lit(l); slot = l.indexOf(own);
      }
      else if (name === 'bottom' || name === 'bins') {      // the drawer's bottom; its back only asks whether bins stand in front of it
        const b = d.bottom; put('drawer_bottom', name === 'bins' && b !== 'gridfinity' ? 'flat' : b);
        if (name === 'bottom' && b === 'things') { if (!standing(d)) { put('num_drawers', 1); o.drawer_bin_units = lit([d.u]); } put('drawer_things', [...Array(slot).fill([]), d.things]); put('bin_label_style', /^(color|click)$/.test(s.bin_label_style) ? 'raised' : s.bin_label_style); }      // (there they are raised)
        if (name === 'bottom' && b === 'dividers') { if (!standing(d)) { put('num_drawers', 1); o.drawer_bin_units = lit([d.u]); } put('divider_layouts', (s.divider_layouts || [])[k] && s.divider_layouts[k].length ? [...Array(slot).fill([]), s.divider_layouts[k]] : []); put('divider_height', s.divider_height); put('divider_scoops', s.divider_scoops); }
      }
      else if (name === 'label_texts') put(name, [...Array(me).fill(''), d.text]);
      else if (name === 'opened') { if (s.drawer_open > 0) o.drawer_open = '1'; }
      else put(name, s[name]);
    }
    for (const [name, v] of s.other) o[name] = lit(v);
    return { set: o, slot };
  }
  // one loose bin, by itself at the front left corner: the same bin anywhere else is the same unit
  function bin(s, q) {
    const o = {}, put = (name, v) => { if (!same(v, def[name])) o[name] = lit(v); };
    put('drawer_things', [[[q[0], 0, 0, ...q.slice(3)]]]); put('bin_label_style', s.bin_label_style);
    for (const [name, v] of s.other) o[name] = lit(v);
    return { set: o, slot: 0 };
  }
  // measures, as gridfinidrawer.scad and lib/stacking.scad work them out
  function measures(s) {
    const gu = s.grid_unit, wall = s.wall_thickness, dt = s.rail_thickness || wall - 0.2, wt = dt + 1.25, panel = s.panel_thickness || wall, face = s.face_thickness || wall + s.face_skin;
    const bt = s.drawer_back_thickness || wall, gw = s.grid_width * gu, gd = s.grid_depth * gu, ge = s.grid_extra_thickness, cov = s.covered_drawers, gap = cov ? Math.min(s.drawer_face_clearance, s.cover_gap) : s.drawer_face_clearance;
    const bin = u => 7 * u + (s.bin_stacking_lip ? 4.4 : 0), pitch = u => cov ? 2.5 + ge + bin(u) + s.cover_gap : ge + bin(u) + s.bin_headroom + 2.5 + gap / 2;
    const open = u => ge + bin(u) + s.bin_headroom + s.drawer_face_clearance / 2 - 7.5, top = u => Math.min(open(u), cov ? pitch(u) - s.cover_gap - 2.5 : pitch(u) - 10), g0 = 4.65 + ge + 2.5;
    const w0 = u => { const w = top(Math.min(u, 5)) - 4 - g0; return s.slide_max_width > 0 ? Math.min(w, s.slide_max_width) : w; };
    const slide = u => g0 + (w0(u) + Math.max(0, Math.min(2.2, top(u) - g0 - w0(u) - 1.8))) / 2;
    const L = s.drawers, z = [0]; for (const p of Drawers.pitches(s, L)) z.push(z[z.length - 1] + p);
    // the grooves of slim and thin drawers start lower; a slim one has the slider of a drawer of 4 units. ox: thin drawers' sliders stand that much further in
    const slideOf = d => d.type === 'bins' ? slide(d.u) : -0.65 + (28 + 4.4 + s.bin_headroom + s.drawer_face_clearance / 2 - 18.65 + (d.type === 'slim' ? 2.2 : 0)) / 2;
    const z0 = (cov ? -2.5 - s.cover_gap : -2.5 - gap / 2) - (L[0].type === 'slim' ? 3 : 0), z1 = cov ? z[z.length - 1] - 2.5 : -2.5 - gap / 2 + z[z.length - 1];
    const m = { gw, gd, gu, dt, wt, bt, face, panel, z, pitch, slide, slideOf, ox: 5.6, z0, z1, slider: dt + s.slide_gap / 2, x0: -dt - s.slide_gap - wt, x1: gw + dt + s.slide_gap + wt, over: s.panel_overhang,
      y0: -face - 0.1, y1: gd + bt + s.fit + panel + s.panel_overhang, back: gd + bt + s.fit, faceZ: u => -2.5 + (pitch(u) - gap) / 2, faceH: u => pitch(u) - gap };
    if (s.carry_handle) {
      const T = s.carry_handle_thickness || Math.min(22, 2 * panel - s.carry_handle_floor - 1.3 - 2.5 - z0), dowel = s.carry_handle_pin === 'printed dowel', e = dowel && (T / 2 < 7.5 || s.carry_handle_floor + 0.3 + T / 2 - panel < 1.6) ? 0.8 : 0;
      const hp = s.carry_handle_floor + 0.3 + T / 2 + e - panel;
      m.pivot = [(m.x0 + m.x1) / 2, Math.min((m.y0 + m.y1) / 2, m.back - 8.7 - (s.carry_handle_clearance + s.carry_handle_grip_w - hp + e)), z1 + panel + hp];
    }
    return m;
  }
  // Everything the picture shows: [{unit, drawer, key, set, slot, at: [x, y, z], turn: degrees about x at `at`}]
  // open_which: the drawer that stands open, for the page only; without it the top one, as in the model
  function plan(settings) {
    const s = design(settings), m = measures(s), out = [], n = s.heights.length;
    const add = (unit, drawer, at, turn = 0) => { const { set, slot } = own(s, unit, drawer); out.push({ unit, drawer, set, slot, key: `${unit} ${slot} ${JSON.stringify(set)}`, at, turn }); };
    // bin: which one of its drawer
    const bins = (list, k, x) => list.forEach((q, i) => { const { set, slot } = bin(s, q); out.push({ unit: 'bin', drawer: k, bin: i, set, slot, key: `bin ${slot} ${JSON.stringify(set)}`, at: [42 * q[1], 42 * q[2] + x[1], x[2]], turn: 0 }); });
    if (s.only_bins) { bins(s.own_drawer_things, 0, [0, 0, 0]); return { units: out, s, m }; }
    for (const unit of ['cabinet_side_left', 'cabinet_side_right', 'cabinet_top', 'cabinet_bottom', 'cabinet_back']) add(unit, 0, [0, 0, 0]);
    if (s.feet && s.feet_style !== 'solid') add('feet', 0, [0, 0, 0]);
    if (s.drawer_lock !== 'none') add('lock', 0, [0, 0, 0]);
    if (s.back_code === 'code' || (s.back_code === 'link' && s.joint_marks === 'color')) add('back_code', 0, [0, 0, 0]);
    if (s.carry_handle) { add('carry_handle', 0, m.pivot, s.carry_handle_raised ? 90 : 0); add('ch_dowel', 0, m.pivot); }
    if (s.sbs_enable && s.sbs_show_keys) add('joining', 0, [0, 0, 0]);
    for (let k = 0; k < n; k++) {
      const d = s.drawers[k], o = k === Math.min(s.open_which ?? n - 1, n - 1) ? s.drawer_open : 0, z = m.z[k], zs = z + m.slideOf(d), ox = m.slider - (d.type === 'thin' ? m.ox : 0);
      for (const unit of ['drawer_floor', 'drawer_side_left', 'drawer_side_right', 'drawer_back', 'drawer_face']) if (standing(d) ? standing(d)[unit] : d.type === 'bins' || (d.type === 'thin' ? THIN : SLIM)[unit]) add(unit, k, [0, -o, z]);
      if (d.type === 'bins' && d.bottom === 'gridfinity') bins(d.things, k, [0, -o, z + s.grid_extra_thickness]);
      if (d.type === 'bins' && d.pull === 'flip_pull') add('handles', k, [0, -o, z], s.handle_flip_angle ? -s.handle_flip_angle : 0);
      if (s.label_holder) add('labels', k, [0, -o, z]);
      if (d.slides !== 'simple') { add('slider_left', k, [-ox, -o / 2, zs]); add('slider_right', k, [m.gw + ox, -o / 2, zs]); }
    }
    return { units: out, s, m };
  }
  // all settings that are not the default, for the model's own checks
  const all = settings => Object.fromEntries(Object.entries(settings).filter(([k, v]) => (k in def || /^back_code_(rows|size)$/.test(k)) && !VIEW_ONLY.includes(k) && !same(v, def[k])).map(([k, v]) => [k, lit(v)]));
  return { design, own, measures, plan, all, def };
}
// The color tag of a body: the model's own (functions pc, pt and pu), so that paint.js knows the piece. body: 0 the part, 1 the text on it, 2 its symbols
const TEXT = { cabinet_side_left: 'f2f2e1', cabinet_side_right: 'f2f2e2', cabinet_top: 'f2f2e3', cabinet_bottom: 'f2f2e4', cabinet_back: 'f2f2e5', back_code: 'f2f2e5', drawer_side_left: 'f2f2e7', drawer_side_right: 'f2f2e8', drawer_back: 'f2f2e9', drawer_floor: 'f2f2ea',
  slider_left: '1b1b1b', slider_right: '1b1b1c', labels: '1b1b1d' };
const USE = { slider_left: '1b1b1e', slider_right: '1b1b1f', drawer_floor: 'f2f2ed' };
const BODY = { cabinet_side_left: '3a3d41', cabinet_side_right: '3a3d42', cabinet_top: '3a3d43', cabinet_bottom: '3a3d44', cabinet_back: '3a3d45', back_code: '3a3d45', drawer_side_left: '4a5fc2', drawer_side_right: '4a5fc3', drawer_back: '4a5fc4', drawer_floor: '4a5fc5',
  slider_left: 'd9d4c7', slider_right: 'd9d4c8', labels: 'f2f2ee', handles: '4a5fc6', bin: 'd9d4c9', carry_handle: 'e8a33a', ch_dowel: '9aa0a6', feet: '2c2c2c', joining: 'e0a030' };
Units.tag = (unit, body, drawer, s) => unit === 'drawer_face' || (unit === 'drawer_floor' && (s.drawers[drawer].type === 'thin' || s.drawers[drawer].made === 'one_piece')) ? Drawers.frontTag(drawer, body)
  : unit === 'drawer_floor' && body === 0 && standing(s.drawers[drawer]) ? '4a5fc7'
  : unit === 'bin' && body ? s.bin_label_style === 'click' ? ['', 'f2f2ee', '1b1b1d'][body] : '1b1b20'
  : unit === 'lock' ? body === 0 ? 'e2b13c' : body === 1 ? 'c0392b' : s.lock_marks_place === 'top' ? 'f2f2ec' : 'f2f2eb'
  : [BODY, TEXT, USE][body][unit];
Units.DRAWER = DRAWER; Units.CABINET = CABINET;
if (typeof module !== 'undefined' && module.exports) module.exports = Units; else root.Units = Units;
})(typeof self !== 'undefined' ? self : this);

},
"binwords.js": function (module, exports, require) {
// Bins in plain words, for plain.js and the guide for AI assistants (agents.mjs):   cutlery    12 AA batteries    wrenches 8-19    bin 2x3=Keys    6 round things 30x80mm
// read() makes bins (things.js) out of them, say() words out of bins. What there is to say comes from the ready sets and their names on the page (bins.js: SHELF); MORE has other names for the same.
// Nothing here touches the page. Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Bins = node ? require('./bins.js') : root.Bins, Things = node ? require('./things.js') : root.Things;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), canon = t => String(t).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), get = (P, k) => Things.find(P, k), put = (P, k, v) => { const i = P.findIndex(x => x[0] === k); if (i >= 0) P[i] = [k, v]; else P.push([k, v]); };
// [the word in the guide, kind, ready set, other names]
const MORE = [
  ['bin', 'plain', 'One big bin', 'empty bin, box, tray, big bin'], ['bowls', 'parts', 'Four bowls', 'bowl, small parts, parts, round bin'],
  ['cutlery', 'lanes', 'Cutlery', 'silverware, flatware, forks, spoons, forks and spoons, knives and forks'], ['cooking tools', 'lanes', 'Cooking tools', 'utensils, kitchen tools, spatulas, cooking utensils'], ['scissors', 'lanes', 'Scissors', ''],
  ['cutlery five lanes', 'lanes', 'Cutlery, five lanes', 'cutlery with teaspoons, large cutlery'], ['kitchen knives', 'knives', 'Kitchen knives', 'knives, chef knives, knife block'], ['small knives', 'knives', 'Small knives', 'paring knives'], ['steak knives', 'knives', 'Steak knives', ''],
  ['spice jars', 'rounds', 'Spice jars, lying', 'spices, jars'], ['tea bags', 'upright', 'Tea bags', 'tea'],
  ['screwdrivers', 'tools', 'Screwdrivers', ''], ['small screwdrivers', 'tools', 'Small screwdrivers', 'precision screwdrivers'], ['pliers', 'tools', 'Pliers', 'cutters'],
  ['wrenches', 'wrenches', '8 to 19 mm', 'spanners, metric wrenches, combination wrenches'], ['inch wrenches', 'wrenches', '1/4 to 3/4 inch', 'sae wrenches, imperial wrenches, inch spanners'], ['adjustable wrenches', 'wrenches', 'Adjustable, 6 to 10 inch', 'adjustable spanners'],
  ['1/4 inch sockets', 'sizes', '1/4 inch, 4 to 13', 'sockets, socket set'], ['3/8 inch sockets', 'sizes', '3/8 inch, 8 to 19', ''], ['1/2 inch sockets', 'sizes', '1/2 inch, 10 to 24', ''], ['hex keys', 'hexkeys', '1.5 to 8 mm', 'allen keys, hex wrenches, allen wrenches'], ['drill bits', 'grooves', 'Drills 1 to 10 mm', 'drills, twist drills'],
  ['screwdriver bits', 'rounds', 'Screwdriver bits', 'bits, driver bits'], ['pens', 'grooves', 'Pens', 'pencils, ballpoints'], ['markers', 'grooves', 'Markers', 'highlighters, felt pens'], ['brushes', 'grooves', 'Brushes', 'paint brushes, makeup brushes'],
  ['sticky notes', 'upright', 'Sticky notes', 'post its'], ['bank cards', 'upright', 'Bank cards', 'gift cards, business cards, credit cards'], ['playing cards', 'upright', 'Playing cards', 'cards, card decks, trading cards'], ['SD cards', 'upright', 'SD cards', 'memory cards'],
  ['tape', 'rolls', 'Clear tape', 'clear tape, sticky tape'], ['washi tape', 'rolls', 'Washi tape', ''], ['electrical tape', 'rolls', 'Electrical tape', 'insulating tape'],
  ['AA batteries', 'rounds', 'AA batteries', 'batteries, aa, aa cells'], ['AAA batteries', 'rounds', 'AAA batteries', 'aaa, aaa cells'], ['coin cells', 'upright', 'Coin cells', 'coin batteries, button cells, cr2032'],
  ['paint bottles', 'rounds', 'Craft paint', 'craft paint, paint, paints'], ['small bottles', 'rounds', 'Small bottles, 10 ml', 'bottles, essential oils'], ['nail polish', 'rounds', 'Nail polish', ''], ['lipsticks', 'rounds', 'Lipsticks', ''], ['glue sticks', 'rounds', 'Glue sticks', ''], ['thread', 'rounds', 'Thread', 'sewing thread, spools'],
  ['plain bin', 'plain', '', ''],                                 // (as the page fills a drawer with them: nothing is said about compartments)
  // things that have to say their size
  ['round things', 'rounds', 'Craft paint', 'round thing, cans, tubes, cylinders', 1], ['flat things', 'upright', 'Playing cards', 'flat thing, boxes, packs', 1], ['pocket', 'trace', 'Two shapes', 'pockets, cutout, recess', 1],
];
// (the same words in another order are the same: “batteries AA”)
const NAMES = new Map(), WORD = {}, bag = t => String(t).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w => w.replace(/s$/, '')).sort().join(' '), name1 = (t, x) => { for (const c of [canon(t), canon(t).replace(/s$/, ''), bag(t)]) if (c && !NAMES.has(c)) NAMES.set(c, x); };
for (const [w, kind, set, also, sized] of MORE) { const x = { w, kind, set, sized: !!sized }; if (!sized && set) WORD[`${kind}|${set}`] = w; if (w.trim()) name1(w, x); for (const t of also.split(',')) name1(t, x); }
for (const [, l] of Bins.SHELF) for (const [kind, set, n] of l) { const x = { w: WORD[`${kind}|${set}`] || (WORD[`${kind}|${set}`] = n), kind, set }; name1(n, x); name1(set, x); }
// what the numbers of "30x80mm" are. (the rest of a kind's answers stays as in its set)
const MM = { rounds: ['d', 'high'], upright: ['wide', 'high', 'thick'], rolls: ['d', 'wide'], grooves: ['d', 'length'], tools: ['handle', 'length'], knives: ['blade', 'length'] }, MM_IS = { rounds: 'thick x high', upright: 'wide x high x thick', rolls: 'across x wide', grooves: 'thick x long', tools: 'handle x long', knives: 'blade x long', trace: 'wide x deep x high, or across x high for a round one' };
const DRIVES = { '1/4': '1/4 inch, 4 to 13', '3/8': '3/8 inch, 8 to 19', '1/2': '1/2 inch, 10 to 24' }, driveOf = set => Object.keys(DRIVES).find(k => DRIVES[k] === set);
const setP = (kind, set) => !set ? [] : Things.answers(kind, Bins.pairs(Bins.KINDS[kind].sets[set]));
// sizes from a to b: those of the ready set, and beyond its ends every whole one
function range(a, b, S) { const lo = Math.min(...S), hi = Math.max(...S), l = new Set([a, b, ...S.filter(x => x >= a && x <= b)]); for (let x = Math.ceil(a); x <= b && l.size < 60; x++) if (x < lo || x > hi) l.add(x); return [...l]; }
const usual = (kind, set) => kind === 'sizes' ? get(setP(kind, set), 'sizes') : [...new Set(Object.keys(Bins.KINDS[kind].sets).flatMap(s => get(setP(kind, s), 'sizes') || []))].filter(x => typeof x === 'number');
const FILL = ['fill', 'fillup', 'rest', 'fillwithbins', 'binsfortherest', 'fillrest', 'fillwithemptybins'];

// one phrase -> { q: a bin without its place, size: said, at, n, fill } or { why } (it is a bin, but something is not possible) or null: nothing that is known here. near: words that are close (plain.js: close())
function phrase(t, near) {
  if (Array.isArray(t)) { const q = Things.bin(t); return q ? { q, size: true, at: [q[1], q[2]], n: 1, exact: true } : { why: 'this is not a bin.' }; }
  t = String(t).trim(); if (/^\[.*\]$/s.test(t)) { try { return phrase(JSON.parse(t)); } catch (_) { return { why: 'this is not a bin.' }; } }
  let labels = null, n = 1, m; const i = t.indexOf('='); if (i >= 0) { labels = /\u0002/.test(t) ? t.slice(i + 1).split('\u0002') : t.slice(i + 1).split(';'); labels = labels.map(x => x.trim()); t = t.slice(0, i); }
  t = t.replace(/[\u0001-\u0003]/g, ' ').replace(/[–—]/g, '-').trim(); const said = t, fill = /^(.*?)\s*(?:\b(\d{1,2})\s*u)?$/i.exec(t); if (fill && FILL.includes(canon(fill[1]))) return { fill: true, u: fill[2] === undefined ? null : Math.min(40, +fill[2]) };
  const cut = (re, f) => { m = re.exec(t); if (m) { f(m); t = `${t.slice(0, m.index)} ${t.slice(m.index + m[0].length)}`.trim(); } return !!m; };
  cut(/^(\d{1,2})\s*[*×]\s*(?=\S)/, m => { n = +m[1]; }); let at = null, turn = null, u = null, size = null, mm = null, rooms = null, drive = null, sizes = null, count = null; const N = '(\\d+(?:\\.\\d+)?)';
  cut(/\bat\s+(\d{1,2})\s*x\s*(\d{1,2})\b/i, m => { at = [+m[1] - 1, +m[2] - 1]; }); cut(/\bturned(?:\s+(\d))?\b/i, m => { turn = m[1] === undefined ? 1 : +m[1] % 4; }); cut(/\b(\d{1,2})\s*u\b/i, m => { u = +m[1]; });
  cut(new RegExp(`${N}\\s*x\\s*${N}(?:\\s*x\\s*${N})?\\s*mm\\b`, 'i'), m => { mm = m.slice(1).filter(x => x !== undefined).map(Number); });
  let bowls = false; cut(/\bcompartments?\s+(\d)\s*x\s*(\d)\b/i, m => { rooms = [+m[1], +m[2]]; }) || cut(/\b(?:with\s+)?(\d)\s*x\s*(\d)\s+(?:compartments?|rooms?|bowls)\b/i, m => { rooms = [+m[1], +m[2]]; bowls = /bowls$/i.test(m[0]); }); if (bowls) t = `bowls ${t}`;
  cut(/\b(\d{1,2})\s*x\s*(\d{1,2})\b/i, m => { size = [+m[1], +m[2]]; });
  const about = s => { const l = s.replace(/\b(a|an|the|of|for|in|with|some|pack|packs|pcs|pieces)\b/gi, ' '), c = canon(l); return NAMES.get(canon(s)) || NAMES.get(c) || NAMES.get(c.replace(/s$/, '')) || NAMES.get(c.replace(/(holder|bin|tray|organizer)$/, '')) || NAMES.get(bag(l)); };
  let is = t && about(t); if (!is && !t && rooms) is = NAMES.get('bin');
  if (!is) {
    cut(/\b(1\/4|3\/8|1\/2)\s*(?:"|''|in\b|inch(?:es)?\b|drive\b)?/i, m => { drive = m[1]; });
    cut(new RegExp(`${N}\\s*(?:mm)?\\s*(?:-|to)\\s*${N}\\s*(?:mm\\b)?`, 'i'), m => { sizes = [+m[1], +m[2]]; if (sizes[0] > sizes[1]) sizes.reverse(); });
    cut(new RegExp(`^${N}(?=\\s)`), m => { count = +m[1]; }); if (count === null || !sizes) { const l = []; while (cut(new RegExp(`(?:^|\\s)${N}\\s*(?:mm\\b)?$`), m => l.unshift(+m[1]))); if (l.length === 1 && count === null && !sizes) count = l[0], sizes = sizes || null; else if (l.length && !sizes) sizes = { list: l }; if (l.length === 1 && count === l[0]) count = { after: l[0] }; }
    is = about(t); if (!is && count === null) { const w = t; if (cut(new RegExp(`\\s${N}\\s`), m => { count = +m[1]; })) { is = about(t); if (!is) { t = w; count = null; } } } if (!is && drive && !canon(t)) is = NAMES.get('sockets');
  }
  let read = null; if (!is && near && canon(t)) { const s = near(canon(t), [...NAMES.keys()]); if (s && s.sure) { is = NAMES.get(canon(s.sure)); read = is.w; } }
  if (!is) return null;
  // ---- the answers
  let { kind, set } = is; if (drive && kind === 'sizes') set = DRIVES[drive]; else if (drive) return { why: `“${said}”: only sockets have a drive.` }; let P = setP(kind, set).map(x => x.slice()), after = count && typeof count === 'object' ? count.after : null, before = typeof count === 'number' ? count : null; const why = x => ({ why: `“${said}”: ${x}` }), S = get(P, 'sizes'), sized = S && S.length && typeof S[0] === 'number', K = Bins.KINDS[kind], q0 = K.ask.find(x => x && x[0] === 'count');
  if (sized && after !== null) { sizes = { list: [after] }; after = null; } if (after !== null) before = after;
  if (sizes) {
    if (!sized) return why(kind === 'wrenches' ? 'only wrenches in mm can say their sizes here.' : 'it has no list of sizes. Write how many, like 12 AA batteries.');
    let l = sizes.list || range(sizes[0], sizes[1], usual(kind, set)); l = [...new Set(l)].sort((a, b) => a - b); if (S[0] > S[S.length - 1]) l.reverse(); put(P, 'sizes', l);
  }
  if (before !== null) {
    if (kind === 'parts') { const s = Object.keys(K.sets).find(s => { const Q = setP(kind, s); return get(Q, 'nx') * get(Q, 'ny') === before; }); if (!s) return why('write bowls like 3x2 bowls.'); P = setP(kind, s).map(x => x.slice()); }
    else if (kind === 'plain') { if (before > 60) return why('that is too many.'); n = before; }
    else if (sized) { const s = Object.keys(K.sets).find(s => { const l = get(setP(kind, s), 'sizes'); return l.length === before && (kind !== 'sizes' || s === set); }); if (!s) return why('write their sizes, like 8-19 or 8 10 13.'); if (!sizes) P = setP(kind, s).map(x => x.slice()); }
    else if (!q0) return why('write it without a number. For two of the same bin: 2*' + is.w + '.'); else if (before < 1 || before > q0[4]) return why(`up to ${q0[4]} fit in one bin.`); else put(P, 'count', before);
  }
  if (rooms) { if (kind !== 'plain' && kind !== 'parts') return why('only empty bins and bowls have compartments.'); put(P, 'nx', rooms[0]); put(P, 'ny', rooms[1]); }
  if (mm) {
    if (kind === 'plain' || kind === 'parts') { if (size) return why('it has two sizes.'); size = mm.slice(0, 2).map(x => Math.ceil((x + 3) / 42)); }
    else if (kind === 'trace') { put(P, 'shapes', [mm.length === 3 ? ['rect', ...mm] : ['round', ...mm]]); }
    else if (!MM[kind] || mm.length > MM[kind].length) return why(MM[kind] ? `write its size as ${MM_IS[kind]}, in mm.` : 'its size in mm cannot be said here.');
    else { if (kind === 'grooves') put(P, 'sizes', []), get(P, 'count') === undefined && put(P, 'count', 8); mm.forEach((x, i) => put(P, MM[kind][i], x)); if (kind === 'tools' || kind === 'knives') { const l = get(P, 'length'); if (get(P, 'shortest') > l) put(P, 'shortest', l); } }
  } else if (is.sized) return why(`its size is missing. Write ${MM_IS[kind]}, in mm, like ${kind === 'rounds' ? '6 round things 30x80mm' : kind === 'trace' ? 'pocket 60x40x12mm' : '4 flat things 66x91x20mm'}.`);
  if (is.sized || mm && get(P, 'labels') && kind === 'rounds') P = P.filter(x => x[0] !== 'labels');
  if (labels) { if (labels.length > 1 || labels[0]) put(P, 'labels', labels); else P = P.filter(x => x[0] !== 'labels'); }
  const w = size || [1, 1], q = Things.bin([kind, 0, 0, w[0], w[1], turn || 0, P, u === null ? 0 : u]); if (!q) return why('this is not possible.');
  for (const [k, v] of mm ? MM[kind] ? mm.map((x, i) => [MM[kind][i], x]) : [] : []) if (get(q[6], k) !== v) return why(`${v} mm is not possible. ${Bins.KINDS[kind].ask.filter(x => x && x[0] === k).map(x => `From ${x[3]} to ${x[4]} mm.`).join('')}`);
  if (n < 1 || n > 60) return why('that is too many.');
  return { q, size: !!size, at, turned: turn !== null, u: u !== null, n, plain: kind === 'plain', read, w: is.w, said };
}

const NEEDS = (q, m) => m && (m[0] > q[3] || m[1] > q[4]);
// phrases -> { bins, told: sentences, high: the bins that are too high for this drawer [{ what, need, have, q }] }. dr: Things.drawer(); style: how words are on bins; near: see phrase()
function read(list, dr, style, near) {
  const told = [], high = []; let l = [], lost = 0; const { W, D } = dr, tall = dr.fixed || !dr.u ? 0 : dr.u, add = (q, x) => {
    const m = Things.least(q, dr, style);
    if (!x.size && q[0] !== 'plain') { if (!m) { told.push(`“${x.said}” is too big for a bin, so it was left out.`); return false; } q[3] = m[0]; q[4] = m[1]; }
    const s = x.at ? Things.inside(Object.assign(q.slice(), { 1: x.at[0], 2: x.at[1] }), W, D) && Things.free(Object.assign(q.slice(), { 1: x.at[0], 2: x.at[1] }), l, W, D) ? Object.assign(q.slice(), { 1: x.at[0], 2: x.at[1] }) : null : null, p = s || (x.exact ? null : Things.spot(q, l, W, D));
    if (x.at && !s && p) told.push(`“${x.said}”: that place is not free, so it stands at ${p[1] + 1}x${p[2] + 1}.`); if (!p) { lost++; const size = `${q[3]} x ${q[4]}`; told.push(`There is no room for ${x.said ? `“${x.said}”` : `a bin`} (${size} squares) in ${W} x ${D}, so it was left out.`); return false; }
    l.push(p); const see = Things.look(p, dr, style), w = see.wrong.find(w => w.what === 'high'); if (w) high.push({ ...w, q: p, what: x.said || Things.title(p) }); if (see.wrong.some(w => w.what !== 'high')) told.push(`“${x.said || Things.title(p)}” does not fit in ${p[3]} x ${p[4]} squares.${m ? ` It needs ${p[5] % 2 !== q[5] % 2 ? `${m[1]} x ${m[0]}` : `${m[0]} x ${m[1]}`}.` : ''}`); return true;
  };
  for (const t of list) {
    const x = typeof t === 'object' && t && !Array.isArray(t) && t.said !== undefined ? t : phrase(t, near); if (!x) { told.push({ unknown: t }); continue; } if (x.why) { told.push(`${x.why[0].toUpperCase()}${x.why.slice(1)} It was left out.`); continue; }
    if (x.fill) { l = Things.fill(l, W, D, x.u ?? tall); continue; } if (x.read) told.push(`“${x.said}” was read as “${x.read}”.`);
    for (let i = 0; i < x.n; i++) { if (l.length >= Things.MANY) { told.push(`${Things.MANY} bins are the most in one drawer.`); break; } const q = JSON.parse(JSON.stringify(x.q)); if (x.plain && !x.u) q[7] = tall; if (!add(q, x)) break; }
  }
  return { bins: l, told: told.filter((t, i) => told.findIndex(o => same(o, t)) === i), high };
}

// ---- bins -> phrases: read() makes the same bins of them again. What no word can say stays as it is in the model: ["plain",0,0,2,2,0,[...],6]
const num = v => String(v), cut3 = l => l.map(num).join(' ');
function phraseOf(q, now, dr, style) {
  const [kind, x, y, w, d, turn, P, u] = q, K = Bins.KINDS[kind], bare = kind === 'plain' && get(P, 'nx') === undefined && get(P, 'ny') === undefined, sets = bare ? [''] : Object.keys(K.sets).filter(s => WORD[`${kind}|${s}`] || kind === 'sizes'), score = s => { const Q = setP(kind, s); return Q.filter(([k, v]) => !same(get(P, k), v)).length * 2 + P.filter(([k]) => get(Q, k) === undefined).length; };
  const known = Things.setOf(q), set = bare ? '' : known && sets.includes(known) ? known : sets.sort((a, b) => score(a) - score(b))[0]; if (set === undefined) return null; const Q = setP(kind, set), v = k => get(P, k), b = k => get(Q, k), o = [];
  let name = bare ? 'plain bin' : kind === 'sizes' ? `${driveOf(set)} inch sockets` : WORD[`${kind}|${set}`]; const mm = MM[kind];
  if (kind === 'plain' && !bare && !(v('nx') === 1 && v('ny') === 1) || kind === 'parts' && !same([v('nx'), v('ny')], [b('nx'), b('ny')])) { if (kind === 'plain') { o.push(`compartments ${v('nx')}x${v('ny')}`); name = 'bin'; } else name = `${v('nx')}x${v('ny')} bowls`; }
  if (v('count') !== undefined && v('count') !== b('count')) name = `${v('count')} ${name}`;
  if (v('sizes') && v('sizes').length && !same(v('sizes'), b('sizes')) && typeof v('sizes')[0] === 'number') { const l = v('sizes').slice().sort((a, b) => a - b), r = b('sizes').length ? range(l[0], l[l.length - 1], usual(kind, set)) : []; name += ` ${l.length > 2 && same(r.sort((a, b) => a - b), l) ? `${l[0]}-${l[l.length - 1]}` : cut3(l)}`; if (l.length === 1) name = name.replace(/ (\S+)$/, ' $1mm'); }
  if (kind === 'trace' && !same(v('shapes'), b('shapes')) && v('shapes').length === 1 && v('shapes')[0].slice(1).every(n => typeof n === 'number') && /^(rect|round)$/.test(v('shapes')[0][0])) { name = 'pocket'; o.push(`${v('shapes')[0].slice(1).join('x')}mm`); }
  else if (mm && mm.some(k => v(k) !== b(k)) && mm.every(k => v(k) !== undefined)) o.push(`${mm.map(v).join('x')}mm`);
  const L = v('labels'), lab = same(L, b('labels')) ? '' : L ? `=${L.map(t => t.replace(/[;=]/g, ' ')).join(';')}` : '=', say = more => [name, ...o, ...more].join(' ') + lab;
  // as little as it takes: the size, the place, a turn, the height
  const tries = [[], [`${w}x${d}`], [`${w}x${d}`, `${u}u`], [`${w}x${d}`, `at ${x + 1}x${y + 1}`], ...(turn ? [[`${w}x${d}`, `turned ${turn}`], [`${w}x${d}`, `turned ${turn}`, `${u}u`]] : []), [`${w}x${d}`, `at ${x + 1}x${y + 1}`, ...(turn ? [`turned ${turn}`] : []), `${u}u`]];
  for (const t of tries) { const s = say(t), p = phrase(s); if (!p || p.why || p.fill) continue; const r = again(p, now, dr, style); if (r && same(r, q)) return s; }
  return null;
}
// where one phrase puts its bin after the ones that are there
function again(x, now, dr, style) {
  const q = JSON.parse(JSON.stringify(x.q)); if (x.plain && !x.u) q[7] = dr.fixed || !dr.u ? 0 : dr.u; if (!x.size && q[0] !== 'plain') { const m = Things.least(q, dr, style); if (!m) return null; q[3] = m[0]; q[4] = m[1]; }
  if (x.at) { q[1] = x.at[0]; q[2] = x.at[1]; return Things.free(q, now, dr.W, dr.D) ? q : null; } return Things.spot(q, now, dr.W, dr.D);
}
function say(l, dr, style) {
  const out = [], tall = dr.fixed || !dr.u ? 0 : dr.u, last = l[l.length - 1]; let end = l.length; while (end > 0 && l[end - 1][0] === 'plain' && !l[end - 1][6].length && l[end - 1][7] === last[7]) end--;
  while (end < l.length && !same(Things.fill(l.slice(0, end), dr.W, dr.D, last[7]), l)) end++; if (end > l.length - 2) end = -1;       // (from there on: fill)
  for (let i = 0; i < l.length; i++) {
    if (i === end) { out.push(last[7] === tall ? 'fill' : `fill ${last[7]}u`); break; } const s = phraseOf(l[i], l.slice(0, i), dr, style) || l[i], was = out[out.length - 1]; if (typeof s !== 'string') { out.push(s); continue; }
    // several of the same
    if (!/^\d+\*/.test(s)) { const m = typeof was === 'string' && /^(?:(\d+)\*)?([^]*)$/.exec(was), n = m ? +(m[1] || 1) : 0; if (n && n < 60) { const p = phrase(m[2]); if (p && !p.why && !p.fill && !p.at && same(again(p, l.slice(0, i), dr, style), l[i])) { out[out.length - 1] = `${n + 1}*${m[2]}`; continue; } } }
    out.push(s);
  }
  return out;
}
// for the guide: the words by the groups of the page: [[group, [word, ...]], ...]
const words = () => Bins.SHELF.map(([g, l]) => [g, [...new Set(l.map(([k, s]) => WORD[`${k}|${s}`] || ''))].filter(Boolean)]);
const api = { read, say, phrase, words, names: () => [...new Set(MORE.map(x => x[0]))], known: t => { const x = phrase(t); return !!x; } };
if (node) module.exports = api; else root.BinWords = api;
})(typeof self !== 'undefined' ? self : this);

}
};
const ready = {}, packed = name => { const f = name.split('/').pop(); if (!FILES[f]) return require(name); if (!ready[f]) { ready[f] = { exports: {} }; FILES[f](ready[f], ready[f].exports, packed); } return ready[f].exports; };
(function (require) {
// Design cabinets without the page: check plain settings, get the link for them, and read a link back. Needs Node 18 or later and nothing else, no network either.
// It runs the page's own files (configurator/plain.js and what that uses), so it always says the same as the page. The settings: configurator/llms.txt.
// configurator/build.sh packs it with everything it needs into one file, configurator/cabinet.js, for those without a copy of the repository.
//   As a module: const { check, read, sizes } = require('./tools/cabinet.js');  each takes the same settings and gives what --json prints.
'use strict';
const fs = require('fs'), path = require('path');
const PAGE = 'https://lukevalenty.github.io/gridfinidrawer/';
const HELP = `Designs GridfiniDrawer cabinets and makes the links that open them.

  node cabinet.js check SETTINGS          what comes out, what was changed or does not fit, and the link
  node cabinet.js read LINK               a link as plain settings, to change them
  node cabinet.js sizes --printer P1S     what is possible: every width and depth, how high, how many drawers

SETTINGS: a file, - (standard input), or the settings themselves, as JSON or as in a link: "printer=P1S&width=4&depth=4&drawers=6:Screws,thin:Pencils".
  An ordinary link works too.

  --json          the whole answer as JSON
  --match         make several cabinets look like one piece
  --fix           an ordinary link: change what does not fit (plain settings are always made to fit)
  --printer P1S, --weight heavy, --set lock=yes
                  one more setting for check or sizes (--set can be repeated)
  --page ADDRESS  the page that links open (${PAGE})

Exit code: 0 all is well, 1 something was changed, left out or does not fit (the answer says what), 2 there was nothing to read.
The guide: ${PAGE}llms.txt  Every setting: ${PAGE}llms-full.txt
`;
// the settings of the model, from its own files (in one file: packed with it)
function definitions() {
  if (typeof PACKED !== 'undefined') return PACKED;                                                     // eslint-disable-line no-undef
  const dir = path.join(__dirname, '..', 'model'), files = { 'gridfinidrawer.scad': fs.readFileSync(path.join(dir, 'gridfinidrawer.scad'), 'utf8') };
  for (const f of fs.readdirSync(path.join(dir, 'lib'))) if (f.endsWith('.scad')) files['lib/' + f] = fs.readFileSync(path.join(dir, 'lib', f), 'utf8');
  return require('../configurator/customizer.js').parse(files, 'gridfinidrawer.scad').params;
}
let made = null, page = PAGE;
function plain() {
  if (made) return made;
  const C = '../configurator/', defs = definitions(), Design = require('../configurator/design.js'), Plain = require('../configurator/plain.js'), design = Design(defs);
  // looks.js is written for the page: it gets what it expects there
  const window = { gfd: { design } }, looks = typeof PACKED_LOOKS !== 'undefined' ? PACKED_LOOKS : new Function('window', 'Fit', 'Drawers', 'Paint', fs.readFileSync(path.join(__dirname, C, 'looks.js'), 'utf8'));      // eslint-disable-line no-undef
  looks(window, require('../configurator/fit.js'), require('../configurator/drawers.js'), require('../configurator/paint.js'));
  return made = Plain({ design: () => design, defs: () => defs, looks: () => window.Looks, address: () => page });
}
const check = (settings, options) => plain().check(settings, options);
const read = link => { const P = plain(), r = P.open(link) || P.read(link, { fix: false }); return P.write(r); };
const sizes = settings => plain().possible(settings || {});
module.exports = { check, read, sizes, definitions, text: settings => plain().text(settings), plain, PAGE };

// ---------------------------------------------------------------- the command line
const mm = s => [s.width, s.depth, s.height].filter(x => x !== undefined).map(x => Math.round(x)).join(' x ') + ' mm';
function show(a) {
  const out = [], say = (head, l) => { if (l.length) out.push('', head, ...l.map(t => '  - ' + t)); };
  if (a.stacks) { out.push(`${a.name || 'Arrangement'}: ${mm(a.size_mm)} outside (width x depth x height, with handles)`); a.stacks.forEach((s, i) => out.push(`  stack ${i + 1}, bottom first: ${s.join(', ')}`)); }
  for (const c of a.cabinets) {
    if (c.only_bins) { out.push('', `${c.name || 'Bins'}, no cabinet, for a drawer that is ${Math.round(c.size_mm.width)} x ${Math.round(c.size_mm.depth)} mm inside: ${c.bins.join(', ') || 'none yet'}`); continue; }
    out.push('', `${c.name || 'Cabinet'}${c.count > 1 ? ` (${c.count} times)` : ''}: ${mm(c.size_mm)} outside, ${c.width} wide and ${c.depth} deep, for ${c.printer ? `the ${c.printer}` : 'no printer yet'}${c.prints ? '' : ' (TOO BIG FOR IT)'}`);
    out.push('  ' + [`${c.colors.cabinet}, drawers ${c.colors.drawers}, labels ${c.colors.labels}`, c.feet === 'none' ? 'no feet' : `feet: ${c.feet}`, c.lock ? 'with a lock' : 'no lock', c.carry_handle && 'a carry handle', c.covered_drawers && 'covered drawers', c.rounded_edges && 'rounded edges'].filter(Boolean).join('; '), '  Drawers, from the bottom up:');
    for (const d of c.drawers) out.push(`  ${d.place}. ${d.label || '(no label)'}: ${d.units ? `height ${d.units}` : d.kind}, ${d.bottom}${d.compartments ? ` (${d.compartments})` : ''}${d.lanes ? ` (${d.lanes} lanes, up to ${d.thickest_mm} mm thick)` : ''}, inside ${mm(d.inside_mm)}${d.kind === 'ordinary' && !d.sliders ? ', no sliders' : ''}${d.handle && d.handle !== 'standard' ? `, ${d.handle === 'none' ? 'no' : d.handle} handle` : ''}${d.max_kg ? `, up to ${d.max_kg} kg` : ''}${d.bins ? `; bins: ${d.bins.join(', ')}` : ''}`);
  }
  say('Changed or left out:', a.changed); say('Problems:', a.problems); say('What would help:', a.fixes); say('Mind:', a.warnings); say('Notes:', a.notes);
  out.push('', !a.ok ? 'The link as it is now:' : a.warnings.length ? 'It works, but read what stands under “Mind”. The link for your user:' : 'All is well. The link for your user:', a.link); return out.join('\n').trim();
}
function main(args) {
  const o = { set: [] }, rest = []; let bad = '';
  for (let i = 0; i < args.length; i++) {
    const a = args[i], m = /^--([a-z]+)(?:=([\s\S]*))?$/.exec(a); if (!m) { if (a === '-h') o.help = true; else rest.push(a); continue; }
    if (['json', 'match', 'fix', 'help'].includes(m[1])) o[m[1]] = true; else if (['page', 'printer', 'weight', 'set'].includes(m[1])) { const v = m[2] ?? args[++i]; if (v === undefined) bad = `--${m[1]} needs a value.`; else if (m[1] === 'set') o.set.push(v); else o[m[1]] = v; } else bad = `There is no --${m[1]}.`;
  }
  const what = rest.shift(), stop = t => { if (o.json) console.log(JSON.stringify({ ok: false, error: t }, null, 1)); else console.error(t); return 2; };
  if (bad) return stop(bad); if (o.help || !what || what === 'help') { console.log(HELP); return what || o.help ? 0 : 2; } if (!['check', 'read', 'sizes'].includes(what)) return stop(`There is no ${what}. Possible: check, read, sizes.`);
  if (o.page) { if (!/^https?:\/\/[^\s#]+$/.test(o.page)) return stop('--page needs an address like ' + PAGE); page = o.page; }
  const more = [...(o.printer ? ['printer=' + encodeURIComponent(o.printer)] : []), ...(o.weight ? ['weight=' + encodeURIComponent(o.weight)] : []), ...o.set].join('&');
  try {
    if (what === 'sizes') {
      const a = plain().possible(more + (rest.length ? '&' + rest.join('&') : '') || {}); if (o.json) { console.log(JSON.stringify(a, null, 1)); return a.changed.length ? 1 : 0; }
      console.log([`${a.printer || 'No printer chosen: the largest one'}, bed ${a.bed_mm.width} x ${a.bed_mm.depth} mm, up to ${a.max_kg} kg in one drawer`, '', 'wide deep   outside mm (with handles)   highest mm   most drawers of height 4', ...a.sizes.map(s => `${String(s.width).padStart(4)} ${String(s.depth).padStart(4)}   ${mm(s.size_mm).padEnd(25)}   ${String(Math.round(s.most_height_mm)).padStart(10)}   ${s.most_drawers_of_4}`), ...a.changed.map(t => 'Changed: ' + t), ...a.notes].join('\n')); return a.changed.length ? 1 : 0;
    }
    let t = rest.join('&'); if (!t || t === '-') { if (!t && process.stdin.isTTY) return stop(`What should ${what} read? Give it settings, a link, a file or - for the standard input.`); t = fs.readFileSync(0, 'utf8'); } else if (rest.length === 1 && t.length < 1000 && fs.existsSync(t) && fs.statSync(t).isFile()) t = fs.readFileSync(t, 'utf8');
    t = t.replace(/^\ufeff/, '').trim(); if (!/^[{[]/.test(t) && /\n/.test(t) && !/https?:/.test(t)) t = t.split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('//')).join('&');       // one setting on each line
    if (what === 'read') { const s = read(t); console.log(o.json ? JSON.stringify(s, null, 1) : `${page}#${plain().text(s)}\n\n${JSON.stringify(s, null, 1)}`); return 0; }
    const P = plain(), own = more && !/^[{[]/.test(t) ? P.find(t) : t; if (own === null) return stop('This is an ordinary link: --printer, --weight and --set cannot change it. Turn it into settings with “read”, change them, and check those.'); if (own !== t) t = own;
    const a = check(more ? (/^[{[]/.test(t) ? { ...Object.fromEntries(more.split('&').map(x => { const i = x.indexOf('='); return [x.slice(0, i), decodeURIComponent(x.slice(i + 1))]; })), ...JSON.parse(t) } : t + '&' + more) : t, o);
    console.log(o.json ? JSON.stringify(a, null, 1) : show(a)); return a.ok ? 0 : 1;
  } catch (e) { return stop(e.plain ? e.message : /damaged/.test(e.message) ? 'This link is damaged. Perhaps a part of it was lost when it was copied.' : /newer/.test(e.message) ? 'This link was made by a newer version. Get the newest files.' : `This does not work: ${e.message}`); }
}
if (require.main === module) process.exitCode = main(process.argv.slice(2));

})(Object.assign(packed, { main: require.main }));
