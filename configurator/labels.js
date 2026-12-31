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
  drawer_bin_units: ['size', 'Height of each drawer', '', 'units mixed', { link: 'drawer-base' }],

  covered_drawers: ['drawers', 'Covered drawers', 'The bottom of each drawer closes the one below, just above its bins, so things stay in. If the cabinet tips over, washers and other things thinner than 1.5 mm can still change places. Makes the cabinet a little lower, too.', 'lid spill'],
  cover_gap: ['drawers', 'Space under each cover', 'Covered drawers only.', 'gap clearance', { r: [0.5, 4, 0.1] }],
  bin_stacking_lip: ['drawers', 'Room for stackable bins', 'Bins with a stacking rim need 4.4 mm more. Without it, drawers start at a height of 5.', 'lip'],
  bin_headroom: ['drawers', 'Space above the bins', 'In the top drawer, the tightest one.', 'clearance headroom', { r: [0.5, 20, 0.05] }],
  drawer_face_clearance: ['drawers', 'Gap between drawer fronts', '', 'clearance face', { r: [0.5, 6, 0.1] }],
  grid_extra_thickness: ['drawers', 'Depth of the floor under the bins', 'Chosen from the weight you picked. Deeper is stiffer.', 'strength load weight', { r: [3, 12, 1] }],
  low_drawers: ['drawers', 'Lower drawers', 'The drawer walls reach only 1.1 mm below the floor, so each drawer takes 1.4 mm less height. Not for covered drawers or with the lock.', 'height thin flat'],
  closed_floor: ['drawers', 'Closed skin under the floor', 'As stiff as a floor 2 mm deeper. Chosen from the weight you picked.', 'strength load weight thin'],
  drawer_bottom: ['drawers', 'Bottom of the drawers', 'Every bottom fits the same walls, so you can print another one later.', 'floor gridfinity flat pencils pens markers lanes dividers compartments',
    { link: 'drawer-inside', o: { gridfinity: 'Gridfinity bins', flat: 'Flat', pencils: 'Pencil lanes', thin_markers: 'Thin marker lanes', markers: 'Marker lanes', pens: 'Pen lanes', dividers: 'Compartments', things: 'Bins built in' } }],
  drawer_bottoms: ['drawers', 'Bottom of each drawer', '', 'floor bottom mixed', { link: 'drawer-inside' }],
  divider_layouts: ['drawers', 'Compartments of each drawer', '', 'dividers walls', { link: 'drawer-inside' }],
  drawer_things: ['drawers', 'Bins in the drawers', '', 'gridfinity bins cutlery tools batteries holders experimental', { link: 'drawer-inside' }],
  bin_label_style: ['drawers', 'Words and marks on bins', 'Click-in labels only on plain bins and on bins for tools and knives; the others get engraved words then.', 'bins text raised engraved color label experimental', { o: { raised: 'Raised', engraved: 'Engraved', color: 'Flush, in a second color', click: 'Click-in labels', none: 'None' } }],
  only_bins: ['drawers', 'Only bins, no cabinet', 'For a drawer you already have.', 'bins no cabinet kitchen drawer experimental', { link: 'Home' }],
  own_drawer_width: ['drawers', 'Width of your own drawer', '', 'bins', { link: 'own-ownsize', r: [1, 24, 1] }],
  own_drawer_depth: ['drawers', 'Depth of your own drawer', '', 'bins', { link: 'own-ownsize', r: [1, 24, 1] }],
  own_drawer_inside_width: ['drawers', 'Your own drawer: width inside', 'In mm, where it is narrowest.', 'bins existing', { link: 'own-ownsize', r: [0, 1100, 0.1] }],
  own_drawer_inside_depth: ['drawers', 'Your own drawer: depth inside', 'In mm, where it is shortest.', 'bins existing', { link: 'own-ownsize', r: [0, 1100, 0.1] }],
  own_drawer_inside_height: ['drawers', 'Your own drawer: free height', 'In mm, from its floor to the lowest edge above it.', 'bins existing', { link: 'own-ownsize', r: [0, 500, 0.1] }],
  own_drawer_spare: ['drawers', 'Your own drawer: space beside the bins', 'Where it is, if it is 20 mm or more.', 'bins existing edge', { link: 'own-ownsize' }],
  own_drawer_things: ['drawers', 'Bins in your own drawer', '', 'bins', { link: 'own-ownbins' }],
  divider_height: ['drawers', 'Height of the compartment walls', 'Automatic: as high as the drawer walls.', 'dividers', { r: [10, 140, 1], auto: 30 }],
  divider_scoops: ['drawers', 'Curved front in every compartment', 'Lets you slide small things up with a finger.', 'scoop dividers'],
  flat_floor_thickness: ['drawers', 'Thickness of a flat bottom', 'Chosen from the weight you picked. For every bottom but Gridfinity.', 'strength load weight', { r: [1.6, 12, 0.2], auto: 3.8 }],
  one_layer_groove: ['drawers', 'Lanes of thin drawers', 'Round grooves hold a pencil best. Ridges stand on a flat floor.', 'pencils pens markers lanes thin', { o: { round: 'Round grooves', ridges: 'Ridges' } }],
  one_layer_pull: ['drawers', 'Handle of thin drawers', 'Push button: press it and an arm swings out. In cabinets narrower than 4 it is a small grip in the middle. Folds flat: a handle that lies flat in the front, from 3 wide. It makes the drawer 10 mm shorter inside, and 3 wide there is no room for a label.', 'pull push button arm grip fold flat flush thin pencils experimental', { link: 'drawer-base', o: { columns: 'Left, middle, right', push_button: 'Push button', folding: 'Folds flat' } }],
  one_layer_stop: ['drawers', 'Stop on thin drawers', 'Only without sliders. Stops a drawer before it falls out. Squeeze the pads on both sides to take the drawer out.', 'catch thin pencils simple squeeze pads release', { link: 'drawer-more' }],
  one_layer_keys: ['drawers', 'Flaps to lift the pencils', 'Thin pencil drawers with round grooves only.', 'keys pick up thin pencils experimental', { link: 'drawer-inside' }],
  firm_corners: ['drawers', 'Firmer drawer corners', 'For drawers with sliders. Their sides, back, front and sliders go together only with others made this way.', 'ribs groove joint stiff loose', { link: 'drawer-more' }],
  drawer_slides: ['drawers', 'How the drawers slide', '', 'sliders simple rails', { link: 'drawer-base', o: { sliders: 'With sliders', simple: 'Simple, no sliders' } }],
  drawer_slides_each: ['drawers', 'How each drawer slides', '', 'sliders simple rails mixed', { link: 'drawer-base' }],
  simple_drawer_build: ['drawers', 'How drawers without sliders are made', '', 'simple one piece front', { link: 'drawer-more', o: { body_front: 'Body and front', one_piece: 'All in one piece' } }],
  wall_takes_both: ['drawers', 'Cabinet walls for both kinds of drawers', 'Only in a cabinet with a simple drawer: every place takes a drawer with sliders or a simple one, so you can change your mind later.', 'groove simple sliders'],
  simple_stop: ['drawers', 'Stop on drawers without sliders', 'Stops a drawer before it falls out. Squeeze the pads on both sides to take the drawer out.', 'simple catch squeeze pads release', { link: 'drawer-more' }],

  drawer_covers: ['drawers', 'Cover on each drawer', 'It slides shut over the bins, so you can carry the drawer like a case. Needs TPU 75A. For drawers of 5 units or more with sliders and Gridfinity bottom, in a cabinet without covered drawers.', 'lid sliding roll tambour shutter tonneau slats case carry tools experimental', { link: 'drawer-more' }],

  open_pockets: ['drawers', 'Open drawer floor', 'Saves plastic. Chosen from the weight you picked.', 'holes solid load weight'],

  handle_style: ['handles', 'Handle on each drawer', 'The fold-out one needs a width of 3 or more and drawers of 5 or higher, in one piece 4. Lower drawers get the standard one.', 'pull', { o: { flip_pull: 'Folds out', original: 'Standard', none: 'None' } }],
  handle_style_each: ['handles', 'Handle of each drawer', '', 'pull mixed', { link: 'drawer-base' }],
  handle_width: ['handles', 'Handle width', '', '', { r: [0, 300, 1], auto: 90 }],
  handle_projection: ['handles', 'How far the handle stands out', '', 'projection', { r: [0, 40, 0.5], auto: 20 }],

  label_holder: ['labels', 'Label holder on each drawer', ''],
  label_texts: ['labels', 'Label words', '', 'text name', { link: 'drawer' }],
  label_style: ['labels', 'Label text', 'Blank labels are for a pen or for label tape.', '', { o: { raised: 'Raised, in a second color', engraved: 'Engraved', blank: 'Blank' } }],
  label_font: ['labels', 'Font', 'This page has Liberation Sans, in Bold and Regular.', 'typeface'],
  label_font_size: ['labels', 'Text height', 'Automatic makes each word as large as fits.', 'size', { r: [0, 20, 0.5], auto: 6 }],
  label_width: ['labels', 'Label width', 'The same on every drawer, so labels can swap places. Beside a fold-out pull there is room for 76 mm.', 'size', { r: [30, 120, 1] }],
  label_height: ['labels', 'Label height', '12 mm label tape fits a blank label of 12 mm.', 'size', { r: [8, 20, 0.5] }],
  label_position: ['labels', 'Place on the drawer', 'With a fold-out pull the label is always in the middle.', '', { o: { auto: 'Automatic', center: 'Middle', left: 'Left', right: 'Right' } }],
  label_thickness: ['labels', 'Label thickness', '', '', { r: [1.2, 2.4, 0.2] }],
  label_text_depth: ['labels', 'Text depth', 'How far raised text stands out, or how deep engraved text goes.', '', { r: [0.2, 1.2, 0.2] }],

  drawer_lock: ['lock', 'Drawer lock', 'One sliding bar at the top front keeps every drawer shut. Needs a width of 3 or more.', '', { o: { none: 'No lock', blade: 'Sliding bar' } }],
  lock_type: ['lock', 'What holds the bar', 'The lock spring snaps to both ends. It prints inside the top, and a LOCK COVER closes it from below. Test-printed 3 wide and good, wider ones not yet. For widths 3 to 7 with the usual walls; other cabinets get the click, the kind from before.', 'spring click detent bistable', { o: { spring: 'Lock spring', click: 'Click in the top' } }],
  lock_marks: ['lock', 'Lock symbols', 'For everyday use. Set together with the levers at the cabinet (Names and symbols on the parts), or on their own here.', 'padlock marks inlay two color everyday use', { o: { engraved: 'Engraved', inlay: 'Second color', none: 'None' } }],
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
  foot_w: ['feet', 'Foot width under the wall', 'Bar and L feet.', '', { r: [0, 22, 0.5], auto: 18, least: 6, was: [0.5, 22] }],
  foot_len: ['feet', 'Foot length', 'L feet.', '', { r: [14, 70, 1] }],
  foot_protrude: ['feet', 'How far the feet stand out', '', 'height', { r: [1, 3, 0.1] }],
  foot_dimples: ['feet', 'Dimples in the top for stacking', 'The feet of a cabinet on top sit in them.', 'stack'],
  stack_any: ['feet', 'Stacks on any cabinet of its size', 'Every cabinet gets the same feet and a notch in its front edge, and tips a little more easily without a lock. Doesn\'t match tops and bottoms printed before. Only matters from a width of 4.', 'stack mix'],
  bottom_edge_closed: ['feet', 'Closed front edge', 'For the lowest cabinet of a stack: no notch in the front edge of its bottom. It can\'t stand on a cabinet with a lock then. Only matters with a lock, or with “Stacks on any cabinet of its size”.', 'stack notch lowest'],
  front_side_gap: ['drawers', 'Narrower fronts', 'For cabinets side by side: this much less at each end of every drawer front, so that neighbors do not rub. 0.5 mm is a good start. The rest of the drawer stays the same.', 'gap neighbor beside join', { r: [0, 1, 0.1] }],

  floor_base: ['feet', 'Where it stands', 'On the floor it gets a base with room for your toes, which keeps the cabinet off a wet floor. Needs the feet. In an arrangement only the bottom row gets one.', 'floor base riser kickboard toe kick plinth ground', { o: { none: 'Table or shelf', low: 'Floor, low base (40 mm)', high: 'Floor, high base (60 mm)' } }],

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
  face_thickness: ['walls', 'Drawer fronts', 'Automatic follows the wall thickness.', 'face', { r: [0, 14, 0.1], auto: v => wall(v) + v('face_skin'), least: 7.5, was: [6.5, 14] }],
  panel_thickness: ['walls', 'Top, bottom and back', 'Automatic follows the wall thickness.', 'panel', { r: [0, 12, 0.1], auto: wall, least: 6.8, was: [5.2, 12] }],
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

  joint_marks: ['names', 'Part names: color or engraved', 'For putting the cabinet together.', 'two color second color engraved assembly marks', { link: 'cab-marks' }],
  lever_marks: ['names', 'Unlock levers', 'For everyday use: the lever, an arrow and an open padlock. The lever is never engraved.', 'symbols marks two color second color everyday use padlock arrow slider', { o: { follow: 'As the part names', color: 'Second color', none: 'Plain' } }],
  assembly_marks: ['names', 'Part names', 'DRAWER LEFT, CABINET BOTTOM and so on, on sides you no longer see when the cabinet is built.', 'words marks assembly none', { link: 'cab-marks' }],
  back_code: ['names', 'On the back, outside', 'A QR code that opens this design, or only the name and address of the project. In the second color or engraved, like the part names. The code contains your label texts.', 'qr link code address scan outside', { o: { none: 'Nothing', link: 'Name and address', code: 'Address and QR code' } }],
  joint_dots: ['names', 'Dots beside the joints', 'The same number of dots on two parts that go together.', 'marks bars'],
  foolproof: ['names', 'Parts fit only the right way', '', 'key'],

  cabinet_number: ['link', 'Number of the cabinet', 'Among several. It stands on its parts. Only in links: a project keeps it by itself (project.js).'],      // (a group of its own, so no list of settings has it)
  drawer_open: ['view', 'How far the drawer is open', 'In the picture only: the drawer you work on, else the top one. In mm.', '', { r: [0, 400, 1] }],
  carry_handle_raised: ['view', 'Show the carry handle raised', 'In the picture only.'],
  drawer_lock_shown: ['view', 'Show the lock', 'In the picture only.'],
  drawer_lock_view: ['view', 'Lock position', 'In the picture only. Automatic: unlocked while a drawer is open.', '', { o: { auto: 'Automatic', locked: 'Locked', unlocked: 'Unlocked' } }],
  sbs_show_keys: ['view', 'Show joining keys', 'In the picture only.'],

  fit: ['fit', 'Play in the slides, label holders and cabinet back', 'Tight or loose: this one value works in several joints. Print again: LEFT and RIGHT SLIDER, DRAWER LEFT and RIGHT, DRAWER FRONT, the labels, and all five cabinet parts.', 'clearance tolerance tight loose gap slider', { r: [0, 0.4, 0.01] }],
  slide_gap: ['fit', 'Space beside each drawer', 'Between a drawer and the cabinet wall. Changes the width of the cabinet: print everything again.', 'clearance tolerance tight loose gap slider', { r: [0.4, 1.5, 0.05] }],
  slider_thickness: ['fit', 'Slider thickness', 'In steps of 0.2. The levers and their stops follow it. Print again: LEFT and RIGHT SLIDER, DRAWER LEFT and RIGHT, CABINET LEFT and RIGHT.', 'tight loose', { r: [5, 5.8, 0.2] }],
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
  drawer_floor: 'DRAWER BOTTOM', drawer_body: 'DRAWER BODY (simple drawers)', drawer_side_left: 'DRAWER LEFT', drawer_side_right: 'DRAWER RIGHT', drawer_back: 'DRAWER BACK', drawer_face: 'DRAWER FRONT',
  slider_left: 'LEFT SLIDER', slider_right: 'RIGHT SLIDER', cabinet_side_left: 'CABINET LEFT', cabinet_side_right: 'CABINET RIGHT', cabinet_top: 'CABINET TOP', cabinet_bottom: 'CABINET BOTTOM', cabinet_back: 'CABINET BACK',
  labels: 'All labels', labels_plate: 'All labels, without the words', labels_text: 'Only the words of the labels', handle: 'One fold-out drawer handle', handles: 'All fold-out drawer handles',
  carry_handle: 'CARRY HANDLE', ch_dowel: 'HANDLE PIN', ch_dowels: 'HANDLE PIN, both', tpu_feet: 'All feet (TPU)', cabinet_bottom_feet: 'Feet for printing with the bottom (TPU)',
  release_key: 'Release key', lock_portal: 'LOCK FRAME', lock_bar: 'LOCK BAR', lock_cover: 'LOCK COVER', lock_bar_marks: 'Only the symbols of the lock bar', lock_top_marks: 'Only the lock symbols of the top',
  sbs_key: 'One joining key', sbs_keys: 'All joining keys', sbs_plugs: 'Plugs for unused key pockets', sbs_tall_key: 'One tall joining key', sbs_tall_keys: 'All tall joining keys',
  floor_base: 'FLOOR BASE', base_foot: 'FLOOR BASE FOOT', base_foot_tpu: 'FLOOR BASE FOOT (TPU)', base_shim: 'LEVELING SHIM',
};
// Values that older versions offered and that work badly (opts.was): a design that has one keeps it, with this warning. '' : all is well
const poor = (p, v) => { const o = of(p).opts; if (!o.was || typeof v !== 'number' || (o.auto !== undefined && v === 0)) return ''; const lo = o.least || o.r[0], hi = o.r[1]; return v >= lo && v <= hi ? '' : `${of(p).label} ${v} mm: parts can come loose or not fit. Use ${lo} to ${hi} mm.`; };
// a setting with a place of its own at the project, a cabinet, a drawer or a bin (opts.link: its section there, workspace.js): the words on the button that leads there
const way = to => ({ project: 'Go to the project', cab: 'Go to the cabinet', drawer: 'Go to the drawer', own: 'Go to your drawer', bin: 'Go to the bin' })[to.split('-')[0]] || `Go to ${to}`;
const api = { GROUPS, L, way, of, range, poor, PARTS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Labels = api;
})(typeof self !== 'undefined' ? self : this);
