// Designs of every kind, for the tests of the instructions and of "Something broke?"
'use strict';
const P = n => Array(n).fill('pencils'), one = n => Array(n).fill('one layer');
// name: [printer, use, settings, ids of steps that must be there]
const DESIGNS = {
  'heights that share sliders': ['p1s', 'workshop', { grid_width: 5, num_drawers: 3, drawer_bin_units: [8, 6, 4], covered_drawers: true, drawer_lock: 'blade' }, ['supports@0', 'walls', 'lock_frame', 'top', 'back', 'lock_cover', 'sides@0', 'back@0', 'push@0', 'front@0', 'clips@0', 'handles', 'out_press']],
  'thin ones without a label': ['h2c', 'workshop', { grid_width: 3, grid_depth: 5, num_drawers: 3, drawer_bin_units: [6, ...one(2)], drawer_slides_each: ['', 'simple', 'simple'], drawer_bottoms: ['', ...P(2)], covered_drawers: true, one_layer_pull: 'folding' }, ['labels', 'fold', 'out_thin']],
  'all kinds': ['h2c', 'workshop', { num_drawers: 6, drawer_bin_units: [6, 6, 'slim', 'low 2', 'one layer', 'one layer'], drawer_slides_each: ['', 'simple', '', 'simple', 'sliders', 'simple'], drawer_bottoms: ['', '', 'pencils', '', 'pencils', 'pencils'], covered_drawers: true, drawer_lock: 'blade' }, ['supports@0', 'out_press', 'out_press_flat', 'out_thin', 'out_simple']],
  'push button': ['h2c', 'workshop', { grid_depth: 5, num_drawers: 2, drawer_bin_units: [5, 'one layer'], drawer_slides_each: ['', 'simple'], drawer_bottoms: ['', 'pencils'], covered_drawers: true, one_layer_pull: 'push_button' }, ['button']],
  'low ones': ['p2s', 'workshop', { grid_depth: 3, num_drawers: 4, drawer_bin_units: [5, 4, 'low 3', 'slim'], drawer_slides_each: ['', '', 'sliders'] }, ['front@0', 'drawer@1', 'sides@2', 'ends@2', 'sides@3', 'ends@3']],
  'handles and none': ['p1s', 'workshop', { grid_width: 3, num_drawers: 4, drawer_slides: 'simple', simple_drawer_build: 'one_piece', handle_style_each: ['', 'original', 'none'] }, ['front@0', 'front@1', 'handles']],
  'carry case with screws': ['h2d', 'carry', { carry_handle_pin: 'M3 screw', lock_type: 'click' }, ['unlock', 'pin_right']],
  'a cover and bins': ['h2c', 'workshop', { num_drawers: 3, drawer_bin_units: [6, 7, 7], drawer_covers: ['', 'sliding'], covered_drawers: false, grid_extra_thickness: 5, drawer_things: [[], [['plain', 0, 0, 2, 2, 0, [], 0]], [['plain', 0, 0, 2, 2, 0, [], 0]]] }, ['case_sides@1', 'case_cover@1', 'case_half@1', 'case_front@1', 'case_handle@1', 'bins@1', 'bins@2', 'cover', 'cover_open']],
  'on the floor': ['p1s', 'workshop', { grid_depth: 3, num_drawers: 2, floor_base: 'low', feet_style: 'push_in', foot_shape: 'round' }, ['feet', 'base_feet', 'base', 'base_shims']],
  // (each way of building in full where it comes first, whichever kind is at the bottom)
  'slim below': ['h2c', 'workshop', { num_drawers: 4, drawer_bin_units: ['slim', 6, 6, 5], drawer_slides_each: ['sliders'] }, ['sides@0', 'ends@0', 'sides@1', 'back@1', 'push@1', 'front@1', 'drawer@3']],
  'low below': ['h2c', 'workshop', { num_drawers: 3, drawer_bin_units: ['low 3', 6, 6], drawer_slides_each: ['sliders'] }, ['sides@0', 'ends@0', 'sides@1', 'back@1', 'push@1', 'front@1']],
  'every way of building': ['h2c', 'workshop', { grid_depth: 5, num_drawers: 6, drawer_bin_units: ['low 2', 'slim', 'slim', 5, 6, 5], drawer_slides_each: ['sliders', '', '', '', 'simple'], simple_drawer_build: 'body_front', drawer_bottoms: ['', 'pencils', 'markers'], covered_drawers: true }, ['sides@0', 'sides@1', 'drawer@2', 'supports@3', 'sides@3', 'push@3', 'front@4']],
  'narrow and deep': ['h2d', 'workshop', { grid_width: 2, grid_depth: 7, num_drawers: 2 }, ['walls', 'top', 'back']],
  // the lock with a lock spring, and the one with a click (8 wide)
  'lock spring': ['h2c', 'workshop', { grid_width: 3, num_drawers: 3, drawer_bin_units: [6, 'low 3', 'low 2'], drawer_slides_each: ['', 'sliders', 'sliders'], drawer_lock: 'blade', feet_style: 'push_in', foot_shape: 'round' }, ['walls', 'lock_frame', 'lock_bar', 'top', 'back', 'lock_up', 'lock_cover', 'sides@1', 'ends@1']],
  'eight wide with a lock': ['sv08max', 'workshop', { grid_width: 8, num_drawers: 2, drawer_lock: 'blade', lock_type: 'click' }, ['lock_frame', 'lock_bar', 'top', 'back', 'lock_up', 'unlock', 'clips@0']],
  'large feet': ['h2d', 'workshop', { grid_width: 5, num_drawers: 1, feet_style: 'push_in', foot_shape: 'L' }, ['feet']],
};
module.exports = DESIGNS;
