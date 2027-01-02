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
  ['Prusa', ['coreone','coreoneindx','coreonel','coreonelindx','mk4s','mk4','mk39s','mk35s','mk3s','mini','xl1','xl2','xl5']],
  ['Creality', ['k2plus','k2pro','k2','k2se','k3','k1','k1c','k1max','k1se','crealityhi','sparkxi7','sparkxi8','ender3v3','ender3v3ke','ender3v3se','ender3v3plus','ender3v3neo','ender3v3mega','ender3v4','ender3','ender3v2','ender3v2neo','ender3s1','ender3s1pro','ender3s1plus','ender5pro','ender5plus','ender5s1','ender5max','cr10v3','cr10v2','cr10spro','cr10smartpro','cr10se','cr6se']],
  ['Snapmaker', ['u1','j1','artisan','a350','a350dual','a250','a250dual','a150','a150dual']],
  ['Anycubic', ['kobrax','kobras1','kobras1max','kobra4','kobra3','kobra3max','kobra2','kobra2neo','kobra2pro','kobra2plus','kobra2max','kobra','kobraneo','kobraplus','kobramax','vyper']],
  ['Elegoo', ['centauricarbon','centauri','centauricarbon2','centauri2','neptune4','neptune4pro','neptune4plus','neptune4max','neptune3pro','neptune3plus','neptune3max','neptune3','neptune2']],
  ['Qidi', ['q1pro','q2','q2c','plus4','plus5','max4','xmax3','xplus3','xsmart3']],
  ['Flashforge', ['ad5m','ad5mpro','ad5x','creator5','creator5pro','guider4','guider4pro','ad4','ad3','artemis']],
  ['Sovol', ['sv08','sv08max','sovolzero','sv06','sv06plus','sv06ace','sv06plusace','sv07','sv07plus','sv01']],
  ['AnkerMake', ['ankerm5','ankerm5c']],
  ['Artillery', ['m1pro','x4plus','x4pro','x3plus','x3pro','x2','geniuspro','hornet']],
  ['Voron', ['voron24250','voron24300','voron24350','trident250','trident300','trident350','switchwire']],
  ['RatRig', ['vcore4300','vcore4400','vcore4500','vcore4idex300','vcore4idex400','vcore4idex500','vcore3300','vcore3400','vcore3500']],
  ['FLSun', ['flsuns1','flsunt1','flsunv400','flsunsr','flsunqqs']],
  ['Kingroon', ['klp1','kp3sprov2','kp3s']],
  ['Two Trees', ['sk1','sp5']],
  ['Phrozen', ['arco']],
  ['BIQU', ['hurakan']],
  ['Comgrow', ['t300','t500']],
  ['Eryone', ['x400']],
  ['FlyingBear', ['ghost7','reborn3','flyingbears1']],
  ['Geeetech', ['mizars','geeetechthunder']],
  ['InfiMech', ['infimechtx']],
  ['Longer', ['lk10','lk10plus']],
  ['Peopoly', ['magnetox']],
  ['Tronxy', ['x5sa400']],
  ['UltiMaker', ['ums5','ums3']],
  ['Voxelab', ['aquilax2']],
  ['VzBot', ['vz330','vz235']],
  ['WonderMaker', ['zrultra','zrultras','zr']],
  ['', []],
  ['Polymaker', []],
  ['eSUN', []],
  ['Overture', []],
  ['SUNLU', []],
  ['HATCHBOX', []],
  ['Inland', []],
  ['colorFabb', []],
  ['Fillamentum', []],
  ['Jayo', []],
  ['Amolen', []],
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
  ['drawer_bin_units', { units: ['one layer','slim','low 2','low 3'] }], // (used when a height is not a number: a list of numbers goes by the entry further up)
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
  ['one_layer_pull', ['columns','push_button','folding']],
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
  // how the stop of drawers without sliders lets go
  ['simple_release', ['press','squeeze']],
  // the true inside of a drawer that is there already, and where the space beside its squares is
  ['own_drawer_inside_width', { from: 0, step: 0.1 }],
  ['own_drawer_inside_depth', { from: 0, step: 0.1 }],
  ['own_drawer_inside_height', { from: 0, step: 0.1 }],
  ['own_drawer_spare', ['right front','left front','right back','left back']],
  // where the cabinet stands: a base for the floor
  ['floor_base', ['none','low','high']],
  // what holds the lock's bar
  ['lock_type', ['click','spring']],
  // drawers with a sliding cover
  ['drawer_covers', { each: ['sliding'] }],
  // the number of a cabinet in a project, only where it is not the one its place gives it (project.js: asSet, setAs)
  ['cabinet_number', { from: 0, step: 1 }],
  ['wl_no', { from: 0, step: 0.01 }],
  // a theme: not a setting of the model, but the letters that stand for it (theming.js: pack)
  ['theme', 'theme'],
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
  'piece.floor_base.body',
  // the label of a single drawer
  'piece.labels_0.body', 'piece.labels_0.text', 'piece.labels_1.body', 'piece.labels_1.text', 'piece.labels_2.body', 'piece.labels_2.text', 'piece.labels_3.body', 'piece.labels_3.text',
  'piece.labels_4.body', 'piece.labels_4.text', 'piece.labels_5.body', 'piece.labels_5.text', 'piece.labels_6.body', 'piece.labels_6.text', 'piece.labels_7.body', 'piece.labels_7.text',
  'piece.labels_8.body', 'piece.labels_8.text', 'piece.labels_9.body', 'piece.labels_9.text', 'piece.labels_10.body', 'piece.labels_10.text', 'piece.labels_11.body', 'piece.labels_11.text',
  'piece.labels_12.body', 'piece.labels_12.text', 'piece.labels_13.body', 'piece.labels_13.text', 'piece.labels_14.body', 'piece.labels_14.text', 'piece.labels_15.body', 'piece.labels_15.text',
  'piece.labels_16.body', 'piece.labels_16.text', 'piece.labels_17.body', 'piece.labels_17.text', 'piece.labels_18.body', 'piece.labels_18.text', 'piece.labels_19.body', 'piece.labels_19.text',
  'piece.labels_20.body', 'piece.labels_20.text', 'piece.labels_21.body', 'piece.labels_21.text', 'piece.labels_22.body', 'piece.labels_22.text', 'piece.labels_23.body', 'piece.labels_23.text',
  'piece.labels_24.body', 'piece.labels_24.text', 'piece.labels_25.body', 'piece.labels_25.text', 'piece.labels_26.body', 'piece.labels_26.text', 'piece.labels_27.body', 'piece.labels_27.text',
  // 27 December: what every drawer has once has a color for each drawer; the handles that are printed on their fronts
  'body.pull', 'piece.pull.body',
  'piece.handles_0.body', 'piece.handles_1.body', 'piece.handles_2.body', 'piece.handles_3.body', 'piece.handles_4.body', 'piece.handles_5.body', 'piece.handles_6.body',
  'piece.handles_7.body', 'piece.handles_8.body', 'piece.handles_9.body', 'piece.handles_10.body', 'piece.handles_11.body', 'piece.handles_12.body', 'piece.handles_13.body',
  'piece.handles_14.body', 'piece.handles_15.body', 'piece.handles_16.body', 'piece.handles_17.body', 'piece.handles_18.body', 'piece.handles_19.body', 'piece.handles_20.body',
  'piece.handles_21.body', 'piece.handles_22.body', 'piece.handles_23.body', 'piece.handles_24.body', 'piece.handles_25.body', 'piece.handles_26.body', 'piece.handles_27.body',
  'piece.pull_0.body', 'piece.pull_1.body', 'piece.pull_2.body', 'piece.pull_3.body', 'piece.pull_4.body', 'piece.pull_5.body', 'piece.pull_6.body',
  'piece.pull_7.body', 'piece.pull_8.body', 'piece.pull_9.body', 'piece.pull_10.body', 'piece.pull_11.body', 'piece.pull_12.body', 'piece.pull_13.body',
  'piece.pull_14.body', 'piece.pull_15.body', 'piece.pull_16.body', 'piece.pull_17.body', 'piece.pull_18.body', 'piece.pull_19.body', 'piece.pull_20.body',
  'piece.pull_21.body', 'piece.pull_22.body', 'piece.pull_23.body', 'piece.pull_24.body', 'piece.pull_25.body', 'piece.pull_26.body', 'piece.pull_27.body',
  'piece.drawer_side_left_0.body', 'piece.drawer_side_left_1.body', 'piece.drawer_side_left_2.body', 'piece.drawer_side_left_3.body', 'piece.drawer_side_left_4.body', 'piece.drawer_side_left_5.body', 'piece.drawer_side_left_6.body',
  'piece.drawer_side_left_7.body', 'piece.drawer_side_left_8.body', 'piece.drawer_side_left_9.body', 'piece.drawer_side_left_10.body', 'piece.drawer_side_left_11.body', 'piece.drawer_side_left_12.body', 'piece.drawer_side_left_13.body',
  'piece.drawer_side_left_14.body', 'piece.drawer_side_left_15.body', 'piece.drawer_side_left_16.body', 'piece.drawer_side_left_17.body', 'piece.drawer_side_left_18.body', 'piece.drawer_side_left_19.body', 'piece.drawer_side_left_20.body',
  'piece.drawer_side_left_21.body', 'piece.drawer_side_left_22.body', 'piece.drawer_side_left_23.body', 'piece.drawer_side_left_24.body', 'piece.drawer_side_left_25.body', 'piece.drawer_side_left_26.body', 'piece.drawer_side_left_27.body',
  'piece.drawer_side_left_0.text', 'piece.drawer_side_left_1.text', 'piece.drawer_side_left_2.text', 'piece.drawer_side_left_3.text', 'piece.drawer_side_left_4.text', 'piece.drawer_side_left_5.text', 'piece.drawer_side_left_6.text',
  'piece.drawer_side_left_7.text', 'piece.drawer_side_left_8.text', 'piece.drawer_side_left_9.text', 'piece.drawer_side_left_10.text', 'piece.drawer_side_left_11.text', 'piece.drawer_side_left_12.text', 'piece.drawer_side_left_13.text',
  'piece.drawer_side_left_14.text', 'piece.drawer_side_left_15.text', 'piece.drawer_side_left_16.text', 'piece.drawer_side_left_17.text', 'piece.drawer_side_left_18.text', 'piece.drawer_side_left_19.text', 'piece.drawer_side_left_20.text',
  'piece.drawer_side_left_21.text', 'piece.drawer_side_left_22.text', 'piece.drawer_side_left_23.text', 'piece.drawer_side_left_24.text', 'piece.drawer_side_left_25.text', 'piece.drawer_side_left_26.text', 'piece.drawer_side_left_27.text',
  'piece.drawer_side_right_0.body', 'piece.drawer_side_right_1.body', 'piece.drawer_side_right_2.body', 'piece.drawer_side_right_3.body', 'piece.drawer_side_right_4.body', 'piece.drawer_side_right_5.body', 'piece.drawer_side_right_6.body',
  'piece.drawer_side_right_7.body', 'piece.drawer_side_right_8.body', 'piece.drawer_side_right_9.body', 'piece.drawer_side_right_10.body', 'piece.drawer_side_right_11.body', 'piece.drawer_side_right_12.body', 'piece.drawer_side_right_13.body',
  'piece.drawer_side_right_14.body', 'piece.drawer_side_right_15.body', 'piece.drawer_side_right_16.body', 'piece.drawer_side_right_17.body', 'piece.drawer_side_right_18.body', 'piece.drawer_side_right_19.body', 'piece.drawer_side_right_20.body',
  'piece.drawer_side_right_21.body', 'piece.drawer_side_right_22.body', 'piece.drawer_side_right_23.body', 'piece.drawer_side_right_24.body', 'piece.drawer_side_right_25.body', 'piece.drawer_side_right_26.body', 'piece.drawer_side_right_27.body',
  'piece.drawer_side_right_0.text', 'piece.drawer_side_right_1.text', 'piece.drawer_side_right_2.text', 'piece.drawer_side_right_3.text', 'piece.drawer_side_right_4.text', 'piece.drawer_side_right_5.text', 'piece.drawer_side_right_6.text',
  'piece.drawer_side_right_7.text', 'piece.drawer_side_right_8.text', 'piece.drawer_side_right_9.text', 'piece.drawer_side_right_10.text', 'piece.drawer_side_right_11.text', 'piece.drawer_side_right_12.text', 'piece.drawer_side_right_13.text',
  'piece.drawer_side_right_14.text', 'piece.drawer_side_right_15.text', 'piece.drawer_side_right_16.text', 'piece.drawer_side_right_17.text', 'piece.drawer_side_right_18.text', 'piece.drawer_side_right_19.text', 'piece.drawer_side_right_20.text',
  'piece.drawer_side_right_21.text', 'piece.drawer_side_right_22.text', 'piece.drawer_side_right_23.text', 'piece.drawer_side_right_24.text', 'piece.drawer_side_right_25.text', 'piece.drawer_side_right_26.text', 'piece.drawer_side_right_27.text',
  'piece.drawer_back_0.body', 'piece.drawer_back_1.body', 'piece.drawer_back_2.body', 'piece.drawer_back_3.body', 'piece.drawer_back_4.body', 'piece.drawer_back_5.body', 'piece.drawer_back_6.body',
  'piece.drawer_back_7.body', 'piece.drawer_back_8.body', 'piece.drawer_back_9.body', 'piece.drawer_back_10.body', 'piece.drawer_back_11.body', 'piece.drawer_back_12.body', 'piece.drawer_back_13.body',
  'piece.drawer_back_14.body', 'piece.drawer_back_15.body', 'piece.drawer_back_16.body', 'piece.drawer_back_17.body', 'piece.drawer_back_18.body', 'piece.drawer_back_19.body', 'piece.drawer_back_20.body',
  'piece.drawer_back_21.body', 'piece.drawer_back_22.body', 'piece.drawer_back_23.body', 'piece.drawer_back_24.body', 'piece.drawer_back_25.body', 'piece.drawer_back_26.body', 'piece.drawer_back_27.body',
  'piece.drawer_back_0.text', 'piece.drawer_back_1.text', 'piece.drawer_back_2.text', 'piece.drawer_back_3.text', 'piece.drawer_back_4.text', 'piece.drawer_back_5.text', 'piece.drawer_back_6.text',
  'piece.drawer_back_7.text', 'piece.drawer_back_8.text', 'piece.drawer_back_9.text', 'piece.drawer_back_10.text', 'piece.drawer_back_11.text', 'piece.drawer_back_12.text', 'piece.drawer_back_13.text',
  'piece.drawer_back_14.text', 'piece.drawer_back_15.text', 'piece.drawer_back_16.text', 'piece.drawer_back_17.text', 'piece.drawer_back_18.text', 'piece.drawer_back_19.text', 'piece.drawer_back_20.text',
  'piece.drawer_back_21.text', 'piece.drawer_back_22.text', 'piece.drawer_back_23.text', 'piece.drawer_back_24.text', 'piece.drawer_back_25.text', 'piece.drawer_back_26.text', 'piece.drawer_back_27.text',
  'piece.drawer_floor_0.body', 'piece.drawer_floor_1.body', 'piece.drawer_floor_2.body', 'piece.drawer_floor_3.body', 'piece.drawer_floor_4.body', 'piece.drawer_floor_5.body', 'piece.drawer_floor_6.body',
  'piece.drawer_floor_7.body', 'piece.drawer_floor_8.body', 'piece.drawer_floor_9.body', 'piece.drawer_floor_10.body', 'piece.drawer_floor_11.body', 'piece.drawer_floor_12.body', 'piece.drawer_floor_13.body',
  'piece.drawer_floor_14.body', 'piece.drawer_floor_15.body', 'piece.drawer_floor_16.body', 'piece.drawer_floor_17.body', 'piece.drawer_floor_18.body', 'piece.drawer_floor_19.body', 'piece.drawer_floor_20.body',
  'piece.drawer_floor_21.body', 'piece.drawer_floor_22.body', 'piece.drawer_floor_23.body', 'piece.drawer_floor_24.body', 'piece.drawer_floor_25.body', 'piece.drawer_floor_26.body', 'piece.drawer_floor_27.body',
  'piece.drawer_floor_0.text', 'piece.drawer_floor_1.text', 'piece.drawer_floor_2.text', 'piece.drawer_floor_3.text', 'piece.drawer_floor_4.text', 'piece.drawer_floor_5.text', 'piece.drawer_floor_6.text',
  'piece.drawer_floor_7.text', 'piece.drawer_floor_8.text', 'piece.drawer_floor_9.text', 'piece.drawer_floor_10.text', 'piece.drawer_floor_11.text', 'piece.drawer_floor_12.text', 'piece.drawer_floor_13.text',
  'piece.drawer_floor_14.text', 'piece.drawer_floor_15.text', 'piece.drawer_floor_16.text', 'piece.drawer_floor_17.text', 'piece.drawer_floor_18.text', 'piece.drawer_floor_19.text', 'piece.drawer_floor_20.text',
  'piece.drawer_floor_21.text', 'piece.drawer_floor_22.text', 'piece.drawer_floor_23.text', 'piece.drawer_floor_24.text', 'piece.drawer_floor_25.text', 'piece.drawer_floor_26.text', 'piece.drawer_floor_27.text',
  'piece.drawer_body_0.body', 'piece.drawer_body_1.body', 'piece.drawer_body_2.body', 'piece.drawer_body_3.body', 'piece.drawer_body_4.body', 'piece.drawer_body_5.body', 'piece.drawer_body_6.body',
  'piece.drawer_body_7.body', 'piece.drawer_body_8.body', 'piece.drawer_body_9.body', 'piece.drawer_body_10.body', 'piece.drawer_body_11.body', 'piece.drawer_body_12.body', 'piece.drawer_body_13.body',
  'piece.drawer_body_14.body', 'piece.drawer_body_15.body', 'piece.drawer_body_16.body', 'piece.drawer_body_17.body', 'piece.drawer_body_18.body', 'piece.drawer_body_19.body', 'piece.drawer_body_20.body',
  'piece.drawer_body_21.body', 'piece.drawer_body_22.body', 'piece.drawer_body_23.body', 'piece.drawer_body_24.body', 'piece.drawer_body_25.body', 'piece.drawer_body_26.body', 'piece.drawer_body_27.body',
  'piece.drawer_body_0.use', 'piece.drawer_body_1.use', 'piece.drawer_body_2.use', 'piece.drawer_body_3.use', 'piece.drawer_body_4.use', 'piece.drawer_body_5.use', 'piece.drawer_body_6.use',
  'piece.drawer_body_7.use', 'piece.drawer_body_8.use', 'piece.drawer_body_9.use', 'piece.drawer_body_10.use', 'piece.drawer_body_11.use', 'piece.drawer_body_12.use', 'piece.drawer_body_13.use',
  'piece.drawer_body_14.use', 'piece.drawer_body_15.use', 'piece.drawer_body_16.use', 'piece.drawer_body_17.use', 'piece.drawer_body_18.use', 'piece.drawer_body_19.use', 'piece.drawer_body_20.use',
  'piece.drawer_body_21.use', 'piece.drawer_body_22.use', 'piece.drawer_body_23.use', 'piece.drawer_body_24.use', 'piece.drawer_body_25.use', 'piece.drawer_body_26.use', 'piece.drawer_body_27.use',
  'piece.slider_left_0.body', 'piece.slider_left_1.body', 'piece.slider_left_2.body', 'piece.slider_left_3.body', 'piece.slider_left_4.body', 'piece.slider_left_5.body', 'piece.slider_left_6.body',
  'piece.slider_left_7.body', 'piece.slider_left_8.body', 'piece.slider_left_9.body', 'piece.slider_left_10.body', 'piece.slider_left_11.body', 'piece.slider_left_12.body', 'piece.slider_left_13.body',
  'piece.slider_left_14.body', 'piece.slider_left_15.body', 'piece.slider_left_16.body', 'piece.slider_left_17.body', 'piece.slider_left_18.body', 'piece.slider_left_19.body', 'piece.slider_left_20.body',
  'piece.slider_left_21.body', 'piece.slider_left_22.body', 'piece.slider_left_23.body', 'piece.slider_left_24.body', 'piece.slider_left_25.body', 'piece.slider_left_26.body', 'piece.slider_left_27.body',
  'piece.slider_left_0.text', 'piece.slider_left_1.text', 'piece.slider_left_2.text', 'piece.slider_left_3.text', 'piece.slider_left_4.text', 'piece.slider_left_5.text', 'piece.slider_left_6.text',
  'piece.slider_left_7.text', 'piece.slider_left_8.text', 'piece.slider_left_9.text', 'piece.slider_left_10.text', 'piece.slider_left_11.text', 'piece.slider_left_12.text', 'piece.slider_left_13.text',
  'piece.slider_left_14.text', 'piece.slider_left_15.text', 'piece.slider_left_16.text', 'piece.slider_left_17.text', 'piece.slider_left_18.text', 'piece.slider_left_19.text', 'piece.slider_left_20.text',
  'piece.slider_left_21.text', 'piece.slider_left_22.text', 'piece.slider_left_23.text', 'piece.slider_left_24.text', 'piece.slider_left_25.text', 'piece.slider_left_26.text', 'piece.slider_left_27.text',
  'piece.slider_left_0.use', 'piece.slider_left_1.use', 'piece.slider_left_2.use', 'piece.slider_left_3.use', 'piece.slider_left_4.use', 'piece.slider_left_5.use', 'piece.slider_left_6.use',
  'piece.slider_left_7.use', 'piece.slider_left_8.use', 'piece.slider_left_9.use', 'piece.slider_left_10.use', 'piece.slider_left_11.use', 'piece.slider_left_12.use', 'piece.slider_left_13.use',
  'piece.slider_left_14.use', 'piece.slider_left_15.use', 'piece.slider_left_16.use', 'piece.slider_left_17.use', 'piece.slider_left_18.use', 'piece.slider_left_19.use', 'piece.slider_left_20.use',
  'piece.slider_left_21.use', 'piece.slider_left_22.use', 'piece.slider_left_23.use', 'piece.slider_left_24.use', 'piece.slider_left_25.use', 'piece.slider_left_26.use', 'piece.slider_left_27.use',
  'piece.slider_right_0.body', 'piece.slider_right_1.body', 'piece.slider_right_2.body', 'piece.slider_right_3.body', 'piece.slider_right_4.body', 'piece.slider_right_5.body', 'piece.slider_right_6.body',
  'piece.slider_right_7.body', 'piece.slider_right_8.body', 'piece.slider_right_9.body', 'piece.slider_right_10.body', 'piece.slider_right_11.body', 'piece.slider_right_12.body', 'piece.slider_right_13.body',
  'piece.slider_right_14.body', 'piece.slider_right_15.body', 'piece.slider_right_16.body', 'piece.slider_right_17.body', 'piece.slider_right_18.body', 'piece.slider_right_19.body', 'piece.slider_right_20.body',
  'piece.slider_right_21.body', 'piece.slider_right_22.body', 'piece.slider_right_23.body', 'piece.slider_right_24.body', 'piece.slider_right_25.body', 'piece.slider_right_26.body', 'piece.slider_right_27.body',
  'piece.slider_right_0.text', 'piece.slider_right_1.text', 'piece.slider_right_2.text', 'piece.slider_right_3.text', 'piece.slider_right_4.text', 'piece.slider_right_5.text', 'piece.slider_right_6.text',
  'piece.slider_right_7.text', 'piece.slider_right_8.text', 'piece.slider_right_9.text', 'piece.slider_right_10.text', 'piece.slider_right_11.text', 'piece.slider_right_12.text', 'piece.slider_right_13.text',
  'piece.slider_right_14.text', 'piece.slider_right_15.text', 'piece.slider_right_16.text', 'piece.slider_right_17.text', 'piece.slider_right_18.text', 'piece.slider_right_19.text', 'piece.slider_right_20.text',
  'piece.slider_right_21.text', 'piece.slider_right_22.text', 'piece.slider_right_23.text', 'piece.slider_right_24.text', 'piece.slider_right_25.text', 'piece.slider_right_26.text', 'piece.slider_right_27.text',
  'piece.slider_right_0.use', 'piece.slider_right_1.use', 'piece.slider_right_2.use', 'piece.slider_right_3.use', 'piece.slider_right_4.use', 'piece.slider_right_5.use', 'piece.slider_right_6.use',
  'piece.slider_right_7.use', 'piece.slider_right_8.use', 'piece.slider_right_9.use', 'piece.slider_right_10.use', 'piece.slider_right_11.use', 'piece.slider_right_12.use', 'piece.slider_right_13.use',
  'piece.slider_right_14.use', 'piece.slider_right_15.use', 'piece.slider_right_16.use', 'piece.slider_right_17.use', 'piece.slider_right_18.use', 'piece.slider_right_19.use', 'piece.slider_right_20.use',
  'piece.slider_right_21.use', 'piece.slider_right_22.use', 'piece.slider_right_23.use', 'piece.slider_right_24.use', 'piece.slider_right_25.use', 'piece.slider_right_26.use', 'piece.slider_right_27.use',
  'piece.drawer_face_0.use', 'piece.drawer_face_1.use', 'piece.drawer_face_2.use', 'piece.drawer_face_3.use', 'piece.drawer_face_4.use', 'piece.drawer_face_5.use', 'piece.drawer_face_6.use',
  'piece.drawer_face_7.use', 'piece.drawer_face_8.use', 'piece.drawer_face_9.use', 'piece.drawer_face_10.use', 'piece.drawer_face_11.use', 'piece.drawer_face_12.use', 'piece.drawer_face_13.use',
  'piece.drawer_face_14.use', 'piece.drawer_face_15.use', 'piece.drawer_face_16.use', 'piece.drawer_face_17.use', 'piece.drawer_face_18.use', 'piece.drawer_face_19.use', 'piece.drawer_face_20.use',
  'piece.drawer_face_21.use', 'piece.drawer_face_22.use', 'piece.drawer_face_23.use', 'piece.drawer_face_24.use', 'piece.drawer_face_25.use', 'piece.drawer_face_26.use', 'piece.drawer_face_27.use',
  // 28 December: sliding covers
  'piece.drawer_cover.body',
  'piece.drawer_cover_0.body', 'piece.drawer_cover_1.body', 'piece.drawer_cover_2.body', 'piece.drawer_cover_3.body', 'piece.drawer_cover_4.body', 'piece.drawer_cover_5.body', 'piece.drawer_cover_6.body',
  'piece.drawer_cover_7.body', 'piece.drawer_cover_8.body', 'piece.drawer_cover_9.body', 'piece.drawer_cover_10.body', 'piece.drawer_cover_11.body', 'piece.drawer_cover_12.body', 'piece.drawer_cover_13.body',
  'piece.drawer_cover_14.body', 'piece.drawer_cover_15.body', 'piece.drawer_cover_16.body', 'piece.drawer_cover_17.body', 'piece.drawer_cover_18.body', 'piece.drawer_cover_19.body', 'piece.drawer_cover_20.body',
  'piece.drawer_cover_21.body', 'piece.drawer_cover_22.body', 'piece.drawer_cover_23.body', 'piece.drawer_cover_24.body', 'piece.drawer_cover_25.body', 'piece.drawer_cover_26.body', 'piece.drawer_cover_27.body',
  // drawers in one piece: their handle, sides, back and bottom
  'piece.one_pull.body', 'piece.one_sides.body', 'piece.one_back.body', 'piece.one_bottom.body',
  'piece.one_sides_0.body', 'piece.one_sides_1.body', 'piece.one_sides_2.body', 'piece.one_sides_3.body', 'piece.one_sides_4.body', 'piece.one_sides_5.body', 'piece.one_sides_6.body',
  'piece.one_sides_7.body', 'piece.one_sides_8.body', 'piece.one_sides_9.body', 'piece.one_sides_10.body', 'piece.one_sides_11.body', 'piece.one_sides_12.body', 'piece.one_sides_13.body',
  'piece.one_sides_14.body', 'piece.one_sides_15.body', 'piece.one_sides_16.body', 'piece.one_sides_17.body', 'piece.one_sides_18.body', 'piece.one_sides_19.body', 'piece.one_sides_20.body',
  'piece.one_sides_21.body', 'piece.one_sides_22.body', 'piece.one_sides_23.body', 'piece.one_sides_24.body', 'piece.one_sides_25.body', 'piece.one_sides_26.body', 'piece.one_sides_27.body',
  'piece.one_bottom_0.body', 'piece.one_bottom_1.body', 'piece.one_bottom_2.body', 'piece.one_bottom_3.body', 'piece.one_bottom_4.body', 'piece.one_bottom_5.body', 'piece.one_bottom_6.body',
  'piece.one_bottom_7.body', 'piece.one_bottom_8.body', 'piece.one_bottom_9.body', 'piece.one_bottom_10.body', 'piece.one_bottom_11.body', 'piece.one_bottom_12.body', 'piece.one_bottom_13.body',
  'piece.one_bottom_14.body', 'piece.one_bottom_15.body', 'piece.one_bottom_16.body', 'piece.one_bottom_17.body', 'piece.one_bottom_18.body', 'piece.one_bottom_19.body', 'piece.one_bottom_20.body',
  'piece.one_bottom_21.body', 'piece.one_bottom_22.body', 'piece.one_bottom_23.body', 'piece.one_bottom_24.body', 'piece.one_bottom_25.body', 'piece.one_bottom_26.body', 'piece.one_bottom_27.body',
  'piece.one_back_0.body', 'piece.one_back_1.body', 'piece.one_back_2.body', 'piece.one_back_3.body', 'piece.one_back_4.body', 'piece.one_back_5.body', 'piece.one_back_6.body',
  'piece.one_back_7.body', 'piece.one_back_8.body', 'piece.one_back_9.body', 'piece.one_back_10.body', 'piece.one_back_11.body', 'piece.one_back_12.body', 'piece.one_back_13.body',
  'piece.one_back_14.body', 'piece.one_back_15.body', 'piece.one_back_16.body', 'piece.one_back_17.body', 'piece.one_back_18.body', 'piece.one_back_19.body', 'piece.one_back_20.body',
  'piece.one_back_21.body', 'piece.one_back_22.body', 'piece.one_back_23.body', 'piece.one_back_24.body', 'piece.one_back_25.body', 'piece.one_back_26.body', 'piece.one_back_27.body',
  'piece.one_pull_0.body', 'piece.one_pull_1.body', 'piece.one_pull_2.body', 'piece.one_pull_3.body', 'piece.one_pull_4.body', 'piece.one_pull_5.body', 'piece.one_pull_6.body',
  'piece.one_pull_7.body', 'piece.one_pull_8.body', 'piece.one_pull_9.body', 'piece.one_pull_10.body', 'piece.one_pull_11.body', 'piece.one_pull_12.body', 'piece.one_pull_13.body',
  'piece.one_pull_14.body', 'piece.one_pull_15.body', 'piece.one_pull_16.body', 'piece.one_pull_17.body', 'piece.one_pull_18.body', 'piece.one_pull_19.body', 'piece.one_pull_20.body',
  'piece.one_pull_21.body', 'piece.one_pull_22.body', 'piece.one_pull_23.body', 'piece.one_pull_24.body', 'piece.one_pull_25.body', 'piece.one_pull_26.body', 'piece.one_pull_27.body',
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
// Other makers' filaments, by their short name in filaments_data.js: the colors in the order they have there, which only grows at the end (make_more_filaments.py). In the order of BRANDS.
const MAKERS = ['PR','CR','SM','AC','EL','QI','FF','','','','','','','','','','','','','','','','','','','','','','','any','PM','ES','OV','SU','HB','IN','CF','FI','JY','AM'], Filaments = typeof module !== 'undefined' && module.exports ? require('./filaments.js') : root.Filaments;
for (const m of MAKERS) FILAMENTS.push(m ? Filaments.codesOf(m) : []);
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
// ... and the clips on simple drawers
DEFAULTS.push({ ...DEFAULTS[11], settings: { ...DEFAULTS[11].settings, simple_release: 'press' } });
// ... and the true inside of a drawer that is there already
DEFAULTS.push({ ...DEFAULTS[12], settings: { ...DEFAULTS[12].settings, own_drawer_inside_width: 0, own_drawer_inside_depth: 0, own_drawer_inside_height: 0, own_drawer_spare: 'right front' } });
// ... and engraved words on bins: easier to read in one color
DEFAULTS.push({ ...DEFAULTS[13], settings: { ...DEFAULTS[13].settings, bin_label_style: 'engraved' } });
// ... and thin drawers without sliders stop before they fall out (design.js has a rule for the ones from before: OLD_STOP)
DEFAULTS.push({ ...DEFAULTS[14], settings: { ...DEFAULTS[14].settings, one_layer_stop: true } });
// 27 December: the fold-out handle, wherever it fits (design.js has a rule for the ones from before: OLD_PULL). The handle is always in a link; this table only says that it is a new one
// ... and drawers without sliders are made in one piece where they can be (drawers.js: apart, build)
DEFAULTS.push({ ...DEFAULTS[15], settings: { ...DEFAULTS[15].settings, simple_drawer_build: 'one_piece' } });
// 28 December: the lock with a lock spring
DEFAULTS.push({ ...DEFAULTS[16], settings: { ...DEFAULTS[16].settings, lock_type: 'click' } });
// 29 December: the lock spring is the usual one (design.js has a rule for the ones from before: OLD_LOCK)
DEFAULTS.push({ ...DEFAULTS[17], settings: { ...DEFAULTS[17].settings, lock_type: 'spring' } });
// 30 December: rubber feet start with a TPU that prints with the printer's usual hotend (paint.js: easyTPU; design.js has a rule for the ones from before: OLD_TPU). This table only says that it is a new one
DEFAULTS.push({ ...DEFAULTS[18] });
// 31 December: rounded edges on every cabinet (they are always in a link; this table only says that it is a new one), and the QR code on its back (design.js has rules for the ones from before: OLD_EDGES)
DEFAULTS.push({ ...DEFAULTS[19], settings: { ...DEFAULTS[19].settings, back_code: 'code' } });
// THE DESIGNS. Parts of one design fit each other. A link, a QR code and a saved project always have the number of their table in them (defaults), and so they say which design their parts were made with, without one more
// letter. from: the first table of a design. RULE: whoever changes a joint so that a new part does not fit a cabinet of today adds a table above, and a design here; the one before is kept (tools/freeze.mjs).
// 1: all that was published before the solid joints. 2: the solid joints, and a back that goes on last
const DESIGNS = [{ n: 1, from: 0 }, { n: 2, from: 20 }], NOW = DESIGNS[DESIGNS.length - 1].n;
// d: a design object as it was saved or came in a link. (Without a number of its table it is from before there were any.) Bins for a drawer one has have no joints
const madeWith = d => d && d.params && d.params.only_bins ? NOW : DESIGNS.filter(x => x.from <= ((d && d.defaults) || 0)).pop().n;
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
  if (how === 'theme') return ThemeCode().fits(v);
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
  else if (how === 'theme') ThemeCode().put(w, v);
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
  if (how === 'theme') return ThemeCode().get(r);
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
const ThemeCode = () => typeof module !== 'undefined' && module.exports ? require('./themecode.js') : root.ThemeCode;
const Short = () => typeof module !== 'undefined' && module.exports ? require('./linkmodel.js') : root.LinkModel;
function encode(d, epoch) { const long = first(d); try { const s = Short().encode(d, epoch); return s.length < long.length ? s : long; } catch (_) { return long; } }
// the same design always has the same code here, whatever comes later: for comparing two. The links to send, and the code on a cabinet's back, are encode()'s: they get shorter with new rules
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
const api = { encode, same, alike, first, decode, find, fits, SETTINGS, PLACES, FILAMENTS, USES, LOADS, BRANDS, WORDS, AUTO, DEFAULTS, DESIGNS, NOW, madeWith };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ShareCode = api;
})(typeof self !== 'undefined' ? self : this);
