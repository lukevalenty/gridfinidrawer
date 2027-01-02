// How to put this cabinet together, as data. Two halves, neither of which draws anything:
//   Instructions.build(design, say)   every piece of the design as a mesh in its place in the finished cabinet, and the measures the steps need
//   Instructions.steps(design, kit)   the list of steps: which pieces, from where, along which way, what is there already, how it is looked at
//   Instructions.only(design, what)   the same design, but only the steps for some of its parts: the frame, or one drawer that goes into a cabinet that stands already (steps.js)
// Drawing: instructions_draw.js. The PDF: instructions_pdf.js. The viewer: instructions_view.js.
//
// The meshes come from the model itself (gridfinidrawer.scad through Engine.part), each piece in its assembled place. A few lines of OpenSCAD, appended to the
// model as if they were one more setting, put the pieces 1000 mm apart, so that one run gives several and none melts into its neighbor.
(function (root) {
'use strict';
const CELL = 1000, ROW = 8;
const at = (i, code) => `translate([${(i % ROW) * CELL},${Math.floor(i / ROW) * CELL},0]){${code}}`;
const inDrawer = (k, code) => `in_drawer(${k})translate([0,0,drawer_z(${k})]){${code}}`;
const asPart = n => `part_asm("${n}");`, ink = n => `names_view("${n}");`, lever = n => `lever_view("${n}");`;
const slider = (right, thin, code) => `translate([${right ? 'gw+dt+slide_gap/2' : '-dt-slide_gap/2'}${thin ? right ? '-oz_lk' : '+oz_lk' : ''},0,slide_z()]){${code}}`;
const SIDES = ['left', 'right'];
// the pieces of a drawer with a sliding cover (roll_cover.scad), in their places in the drawer; the cover is shut
const CASE = { floor: 'floor_back();', left: 'side();', right: 'translate([gw,0,0])mirror([1,0,0])side();', front: 'front();', slats: 'cover_at(cl_s0);', half: 'cover_at(cl_s0+0.45*(tb_op-cl_s0));', open: 'cover_at(tb_op);', bare: 'edge_at(cl_s0)edge_bar();for(i=[1:c_n])slat_at(cl_s0,i)slat(i);',
  latch_left: 'edge_at(cl_s0)translate([tb_x,0,0])cv_latch();', latch_right: 'edge_at(cl_s0)translate([gw-tb_x,0,0])cv_latch();', handle: 'handle_at(0);' };
// (and the two pins that hold its front)
// (drawer k's are drawn with those of the first drawer of its kind that is made the same way: in a body they stand a little higher)
const pinned = (d, k) => { const D = root.Drawers, like = x => [D.pinKind(x), x.type, x.v, x.made || ''].join(), x = d.list[k]; return x.cover || !D.pins(x) ? -1 : d.list.findIndex(y => !y.cover && D.pins(y) && like(y) === like(x)); };
Object.assign(CASE, { pin_left: 'rc_unit("front_pin_left");', pin_right: 'rc_unit("front_pin_right");' });

// the bins that are drawn: [{ k: drawer, i: number, of: [drawer, number] }]. of: the one it is drawn with: equal bins that stand the same way, in drawers of the same kind, are made once
function binsOf(d) {
  const o = [], made = new Map(), ks = d.only ? [...new Set([...d.only.full, ...(d.only.bins === undefined ? [] : [d.only.bins])])] : d.list.map((_, k) => k);
  for (const k of ks) if (d.list[k].bottom === 'gridfinity') d.list[k].things.forEach((q, i) => { const x = JSON.stringify([d.list[k].type, d.list[k].low, d.list[k].made, q[0], q.slice(3)]); if (!made.has(x)) made.set(x, [k, i]); o.push({ k, i, of: made.get(x) }); });
  return o;
}
// a drawer somebody has: its inside, and a picture of it with the squares on its bottom and a knob on its front. Its sides are drawn low, so that one sees into it
const ownBox = d => { const e = root.Things.drawer(d.value, 0).edge || { left: 0, right: 0, front: 0, back: 0 }; return [-e.left, -e.front, 42 * d.value('own_drawer_width') + e.right, 42 * d.value('own_drawer_depth') + e.back]; };
function ownTray(d, x0, y0, x1, y1) {
  const W = d.value('own_drawer_width'), D = d.value('own_drawer_depth'), box = (a, b, c, e, f, g) => `translate([${a},${b},${c}])cube([${e - a},${f - b},${g - c}]);`, t = 6, h = 16, line = [];
  for (let i = 0; i <= W; i++) line.push(box(42 * i - 0.6, 0, -0.5, 42 * i + 0.6, 42 * D, 0.4)); for (let i = 0; i <= D; i++) line.push(box(0, 42 * i - 0.6, -0.5, 42 * W, 42 * i + 0.6, 0.4));
  return `${box(x0 - t, y0 - t, -5, x1 + t, y1 + t, 0)}${line.join('')}difference(){${box(x0 - t, y0 - t, -5, x1 + t, y1 + t, h)}${box(x0, y0, -6, x1, y1, h + 1)}}translate([${(x0 + x1) / 2},${y0 - t + 1},${h / 2 - 2}])rotate([90,0,0])cylinder(d=12,h=14,$fn=48);`;
}
// Loose bins, each kind once. Their click-in labels (binlabel) and the words on those lie where they belong on the bin
function addBins(d, J, inside, z, more = '') {
  const style = d.value('bin_label_style'), cl = style === 'click', bins = binsOf(d).filter(b => b.of[0] === b.k && b.of[1] === b.i).flatMap(({ k, i }) => { const q = `bn_list()[${i}]`, put = c => inside(k, `translate([${q}[1]*bn_gu,${q}[2]*bn_gu${more},${z}])bn_turned(${q}[3],${q}[4],${q}[5]){bn_one(${q},"${c}");}`), id = `${k}.${i}`, t = d.list[k].things[i], S = cl ? root.Things.spots(t) : [];
    return [['bin@' + id, put('all')], ...(S.length ? [['binlabel@' + id, put('seated')]] : []), ...(S.some(s => root.BinsDraw.said(s[3]).trim()) ? [[`binlabel@${id}.ink`, put('seated_text')]] : []), ...(style === 'color' && root.Things.worded(t) ? [[`bin@${id}.ink`, put('words')]] : [])]; });
  for (let i = 0; i < bins.length; i += 8) J.push({ items: bins.slice(i, i + 8), over: [] });
}
// What to render: jobs of [id, scad]. A part that several drawers share is made once, with the first of them (d.from, from the list of parts); labels are all different.
function jobs(d) {
  if (d.own) { const [x0, y0, x1, y1] = ownBox(d), J = [{ items: [['own_tray', ownTray(d, x0, y0, x1, y1)]], over: [] }]; addBins(d, J, (_, c) => c, '0'); return J; }
  const v = d.value, two = v('joint_marks') === 'color' && v('assembly_marks'), lit = root.Paint.leverInk(v), J = [], add = (...items) => J.push({ items, over: [] });
  const cab = n => { const r = [[n, asPart(n)]]; if (two) r.push([n + '.ink', ink(n)]); return r; };
  // (drawers in one piece of several colors: the bodies they print as, lib/drawer_colors.scad. All of them then, for one body serves drawers in other colors too)
  const drw = (n, k) => { const w = d.tinted && /^drawer_(body|floor)$/.test(n) ? root.Drawers.whole(d.list[k]) : '', r = w ? [[`${n}@${k}`, inDrawer(k, `dc_rest(dc_parts()){${asPart(n)}}`)], ...root.Paint.partsOf(k, w === 'body', root.Drawers.held(v, d.list[k])).map(x => x.split('_')[1]).map(b => [`${n}@${k}.${b}`, inDrawer(k, `dc_body("${b === 'pull' ? 'handle' : b}"){${asPart(n)}}`)])] : [[`${n}@${k}`, inDrawer(k, asPart(n))]]; if (two) r.push([`${n}@${k}.ink`, inDrawer(k, ink(n))]); return r; };
  const sld = (s, k, tag = '') => { const n = 'slider_' + s, thin = d.list[k].type === 'thin', r = [[`${n}${tag}@${k}`, inDrawer(k, slider(s === 'right', thin, asPart(n)))]]; if (two) r.push([`${n}${tag}@${k}.ink`, inDrawer(k, slider(s === 'right', thin, ink(n)))]); if (lit) r.push([`${n}${tag}@${k}.use`, inDrawer(k, slider(s === 'right', thin, lever(n)))]); return r; };
  add(...cab('cabinet_side_left')); add(...cab('cabinet_side_right')); add(...cab('cabinet_back'));
  add(...cab('cabinet_top')); add(...cab('cabinet_bottom'));
  const made = new Set(), once = (n, k) => { const f = d.from(n, k), id = `${n}@${f}`; if (f < 0 || made.has(id)) return []; made.add(id); return drw(n, f); }, some = (...a) => { if (a.length) add(...a); };
  // (drawer bottoms as covers, of drawers in five parts: they print on small combs of support, which come off first)
  for (let k = 0; k < d.n; k++) { const r = once('drawer_floor', k); const x = d.list[k]; if (r.length && v('covered_drawers') && x.type === 'bins' && !x.low && !x.cover) r.push([`supports@${k}`, inDrawer(k, asPart('drawer_floor_supports'))]); some(...r); }
  for (let k = 0; k < d.n; k++) { const r = once('drawer_body', k); if (r.length) add(...r.filter(x => !/\.ink$/.test(x[0]))); }      // (its name is engraved)
  // the two pins of each kind of front
  for (const k of new Set(d.list.map((_, k) => pinned(d, k)).filter(k => k >= 0))) add(...SIDES.map(s => [`front_pin_${s}@${k}`, inDrawer(k, asPart('front_pin_' + s))]));
  const seen = d.seen || d;
  for (const h of seen.kinds) {
    some(...once('drawer_side_left', h.first), ...once('drawer_back', h.first));
    // (handles of another color than their fronts: the fronts without them, and the handles beside)
    some(...once('drawer_side_right', h.first), ...(d.handled ? [] : once('drawer_face', h.first))); if (d.handled) { const r = once('drawer_face', h.first); if (r.length) J.push({ items: [...r, [r[0][0] + '.pull', r[0][1].replace('part_asm("drawer_face");', 'front_pull();')]], over: ['pull_apart=true'] }); }
  }
  for (const k of seen.sliderKinds) for (const s of SIDES) add(...sld(s, k));
  if (!d.light && d.demo >= 0 && d.list[d.demo].type !== 'thin') J.push({ items: SIDES.flatMap(s => sld(s, d.demo, '_pressed')), over: ['ts_press_f=1'] });      // the front levers held down: for taking the top drawer out
  if (d.button >= 0) J.push({ items: [[`drawer_shut@${d.button}`, inDrawer(d.button, `let($mp_show="body"){${asPart('drawer_floor')}}`)], [`arm@${d.button}`, inDrawer(d.button, 'mp_arm_asm();')]], over: [] });      // the swing arm on its own, to show it swinging
  // the folding handle on its own: links and grip
  if (d.fold >= 0) J.push({ items: [[`drawer_shut@${d.fold}`, inDrawer(d.fold, `let($mp_show="body"){${asPart('drawer_floor')}}`)], ...[0, 1, 2].map(i => [`fold${i}@${d.fold}`, inDrawer(d.fold, `fo_asm(${i});`)])], over: [] });
  for (const k of new Set(d.list.map((y, k) => y.cover ? d.from('cover_floor', k) : -1).filter(k => k >= 0))) J.push({ items: Object.entries(CASE).map(([n, c]) => [`case_${n}@${k}`, c]), over: [], cover: k });
  const x = [], narrow = k => d.list[k].cover ? `let($lbl_w=${root.Drawers.coverLabel(v)})` : '';
  for (let k = 0; k < d.n; k++) {
    if (v('label_holder') && !d.list[k].mute) {
      x.push([`label@${k}`, inDrawer(k, narrow(k) + 'face_frame()translate([lbl_cx(),lbl_y0(),-lbl_d])label_plate(lbl_text($drawer_index));')]);
      if (d.words[k]) x.push([`label@${k}.ink`, inDrawer(k, narrow(k) + 'face_frame()translate([lbl_cx(),lbl_y0(),-lbl_d])label_text_body(lbl_text($drawer_index));')]);
    }
    if (d.list[k].type === 'bins' && !d.list[k].cover && d.list[k].pull === 'flip_pull') x.push([`handle@${k}`, inDrawer(k, 'if(fp_ok())face_frame()fp_in_place(0);')]);
  }
  if (v('feet') && v('feet_style') !== 'solid') x.push(['feet', 'feet_assembly();']);
  if (root.Drawers.BASES[v('floor_base')]) x.push(['floor_base', 'floor_base();'], ['base_foot', 'fb_feet();'], ['base_shim', 'fb_shim_at();']);
  if (v('carry_handle')) x.push(['carry_handle', 'ch_place(false)carry_handle();'], ['pin_left', 'translate([face_cx,ch_yp,ch_zp])ch_pin_asm();'], ['pin_right', 'translate([face_cx,ch_yp,ch_zp])mirror([1,0,0])ch_pin_asm();']);
  if (v('drawer_lock') === 'blade') {
    const spring = v('lock_type') === 'spring';
    if (spring) x.push(['lock_portal', 'translate([0,0,sl_lift])sl_frame();'], ['lock_bar', 'sl_bar(0);'], ['lock_cover', 'sl_cover();'], ['lock_spring_shut', 'sl_moving(0);'], ['lock_spring_open', 'sl_moving(1);']);
    else x.push(['lock_portal', 'lp_portal();'], ['lock_bar', 'lb_bar(0);']);
    if (v('lock_marks') === 'inlay') x.push(v('lock_marks_place') === 'front' ? ['lock_bar.use', spring ? 'sl_bar_marks();' : 'translate([0,0,cab_z1])lb_marks();'] : ['cabinet_top.use', spring ? 'sl_marks();' : 'lt_marks();']);
  }
  if (d.join) {
    if (v('sbs_top_keys')) x.push(['keys_top', 'for(y=sbs_key_y())translate([panel_x1,y,cab_z1+panel_t-sbs_depth])sbs_key();']);
    if (v('sbs_bottom_keys')) x.push(['keys_bottom', 'for(y=sbs_key_y())translate([panel_x1,y,cab_z0-panel_t+sbs_recess])sbs_key();']);
    if (v('sbs_top_keys')) x.push(['plugs_top', 'for(e=sbs_edges(),y=sbs_key_y())translate([e[0],y,cab_z1+panel_t-sbs_depth])scale([e[1],1,1])sbs_plug();']);
    if (v('sbs_bottom_keys')) x.push(['plugs_bottom', 'for(e=sbs_edges(),y=sbs_key_y())translate([e[0],y,cab_z0-panel_t+sbs_depth])scale([e[1],1,-1])sbs_plug();']);
  }
  if (d.tall) x.push(['tall_keys', 'for(y=sbs_tall_y())translate([panel_x1,y,cab_z1+panel_t-sbs_depth])sbs_tall_key();']);
  // loose bins: all of the drawer that is shown, and one of each kind that is only in the others
  addBins(d, J, inDrawer, `lw_()>0?lw_bin_z():bin_bottom_z`, '+op_gy()');
  J.push({ items: [['', 'cube(1);'], ...x], over: [], echo: true });          // (the cube: a run that makes nothing is an error)
  // a phone has few workers, and every run first reads the whole model: fewer, longer runs there
  if (d.light) { const own = J.filter(j => j.over.length || j.cover !== undefined); J.splice(0, J.length, ...J.filter(j => !own.includes(j))); for (let i = J.length - 3; i >= 0; i -= 2) J.splice(i, 2, { items: [...J[i].items, ...J[i + 1].items], over: [] }); J.unshift(...own); }
  return J;
}
// the model's own measures, as JSON in its messages
const js = (o) => 'str(' + Object.entries(o).map(([k, e], i) => `"${i ? ',' : '{'}'${k}':",${e}`).join(',') + ',"}")';
const ECHO = `echo(str("INSTR",${js({
  gw: 'gw', gd: 'gd', gu: 'gu', cab: '[cab_x0,cab_x1,cab_z0,cab_z1,cab_y1]', panel: '[panel_x0,panel_x1,panel_y0,panel_y1,panel_t]', z: '[for(k=[0:num_drawers-1])drawer_z(k)]',
  units: '[for(k=[0:num_drawers-1])drawer_units(k)]', stage: '[for(k=[0:num_drawers-1])in_d(k,6)]', thin: 'mp_arm()?[face_cx,-ol_ft,(ma_bx+ma_re)/2]:[]', fold: 'fo_wide()?[fo_x0(),fo_yA-ol_ft,fo_t0,fo_t1,fo_L,fo_c,fo_xe]:[]', pads: '[for(k=[0:num_drawers-1])in_d(k,5)]', cx: 'face_cx', faceT: 'face_t', backT: 'bt', wall: 'wt', size: '[cabinet_width,cabinet_depth,cabinet_height]',
  slide: '[for(k=[0:num_drawers-1])in_d(k,0)]', nail: '[for(k=[0:num_drawers-1])in_d(k,9)]', lever: '[for(k=[0:num_drawers-1])in_d(k,1)]', hinge: '[for(k=[0:num_drawers-1])in_d(k,2)]', face: '[for(k=[0:num_drawers-1])in_d(k,3)]', label: '[for(k=[0:num_drawers-1])in_d(k,4)]',
  lock: 'lk_sp_on()?[0,sl_S,sl_S,-sl_lift,sl_level,22,sl_sc,lb_yf,lk_win_hw,lc_yb,sl_side,sl_am-6]:lk_on()?[lb_e1,lb_sa,lb_S,lb_L,lb_dL,lb_a,lb_sc,lb_yf,lk_win_hw,lc_yb]:[]', carry: 'carry_handle?[ch_yp,ch_zp,ch_dw?dw_xin(ch_two):-ch_xi+ch_g+ch_bi,ch_xo,ch_reach,ch_ztop]:[]', keys: 'sbs_enable?sbs_key_y():[]', moves: '[each sd_moves(),each sd_moves_d()]',
  press: '[sc_y+(sc_f(1)+sc_e)/2,cab_x0+wt+sc_thumb(1)+1,cab_x1-wt-sc_thumb(1)-1,sc_on(1,true)?1:0,sc_on(1,false)?1:0,sc_y+(sc_f(-1)+sc_e)/2,sc_on(-1,true)?1:0,sc_on(-1,false)?1:0]', hollows: 'bk_hollows()' })}));`;
// (values that hang on the drawer: how high over a front pin's lower edge a fingernail finds its hollow, its slide's height, the middle of its front lever's finger rest, its handle's hinge, its front's middle and height, its label's middle)
const IN_D = 'function in_d(k,w)=let($u=drawer_units(k),$drawer_index=k,$ts=ts_T[k],$fz=xd_fz[k],z=drawer_z(k))w==9?(pn_on()?pn_tall()?(pn_nz()[0]+pn_nz()[1])/2:pn_hh()/2:0):w==0?z+slide_z():w==6?open_far()/2:w==5?ol_()?[wr_open(),wr_py(),ol_s0+ol_sg,z-ol_drop()+wr_pz(),z-ol_drop(),gr_y0(),ky_y]:cl_on()?[cl_open(),(cl_py()[0]+cl_py()[1])/2,-dt,z+(cl_pz()[0]+cl_pz()[1])/2]:[]:w==1?ol_()?[oz_yf-10,z-oz_drop+6]:[ts_ftip()-ts_a(ts_L(false))/2,z+slide_z()+ts_zd1()]:w==2?(hs()=="flip_pull"&&!ol_()&&!th_()&&fp_ok()?[-face_t+fp_ax,z+face_cz()+fp_yax()]:[]):w==3?(ol_()?[z-oz_drop+ol_ph/2,ol_ph]:[z+face_cz(),face_h()]):(label_holder?ol_()?fo_on()?[fo_lcx(),z-ol_drop()+ol_zt()-ol_ph/2+lbl_y0(),lbl_w(),lbl_h()]:[ol_pcx(),z-ol_drop()+ol_ph/2+lbl_y0(),lbl_w(),lbl_h()]:[face_cx+lbl_cx(),z+face_cz()+lbl_y0(),lbl_w(),lbl_h()]:[]);';

// ---------------------------------------------------------------- the design, as everything here needs it
const defsOf = (params, value) => params.filter(p => !['part', 'print_layout', 'export_drawer', 'drawer_open'].includes(p.name) && JSON.stringify(value(p.name)) !== JSON.stringify(p.value)).map(p => `${p.name}=${root.Customizer.toScad(value(p.name))}`);
// another design than the one on the page, in the shape of window.gfd that design() reads. st: its state; values: all its settings, { name: value }; bed: the printer it is planned for
function other(st, values, bed = st.bed) {
  const G = root.gfd, value = G.valueOf(st), Paint = root.Paint;
  return { params: G.params, value, state: st, drawers: () => root.Drawers.list(value), planAll: () => root.Plater.partsPlan(values, { paint: st.paint, bed }), labelWords: () => G.labelWords(value), closedSize: () => G.closedSize(value),
    filaments: l => [...new Set(l.flatMap(e => [[e.part, e.piece], ...(e.subs || []).map(s => [s.part, e.piece])]).map(([p, q]) => { const o = Paint.ofPart(p, q); return Paint.filament(st.paint, o.k, o.what, bed); }))].map(x => root.Filaments.get(x)) };
}
// G: window.gfd. Nothing is changed by reading it.
function design(G) {
  const value = G.value, own = !!value('only_bins'), n = own ? 1 : value('num_drawers'), list = own ? [{ type: 'own', bottom: 'gridfinity', slides: 'simple', things: value('own_drawer_things') || [] }] : G.drawers(), us = list.map(d => d.u || 0), st = G.state, kinds = [], plan = G.planAll();
  // the drawer whose mesh a part of drawer k is made with; -1: this drawer has no such part. Drawers put together from the same parts are of one kind; thin drawers are one part
  const from = (part, k) => { const e = plan.find(e => e.part === part && (e.ks || []).includes(k)); return e ? e.drawer : -1; };
  const ready = x => own || x.type === 'thin' || x.made === 'one_piece';        // nothing to put together
  list.forEach((x, k) => { if (x.cover) { const h = kinds.find(y => y.type === 'cover' && y.u === x.u); if (h) h.ks.push(k); else kinds.push({ sig: 'cover' + x.u, u: x.u, type: 'cover', first: k, ks: [k] }); return; } if (ready(x)) return; const sig = ['drawer_floor', 'drawer_body', 'drawer_side_left', 'drawer_back', 'drawer_face'].map(p => from(p, k)).join(), h = kinds.find(y => y.sig === sig); if (h) h.ks.push(k); else kinds.push({ sig, u: x.u, type: x.made === 'body_front' ? 'body' : x.type, low: x.low, first: k, ks: [k] }); });
  const sliderKinds = [...new Set(list.map((_, k) => from('slider_left', k)))].filter(k => k >= 0);
  const last = f => { for (let k = n - 1; k >= 0; k--) if (f(list[k])) return k; return -1; }, slides = x => x.slides !== 'simple';
  const lone = last(x => x.type !== 'thin' && slides(x)), demo = lone >= 0 ? lone : last(slides), flat = x => x.type === 'thin' && slides(x), demo2 = lone >= 0 ? last(flat) : -1;             // the drawer that shows how one comes out; and a thin one, if there are both: its levers are others
  const button = value('one_layer_pull') === 'push_button' && value('grid_width') >= 4 ? last(x => x.type === 'thin') : -1;       // the drawer that shows how the push button works
  const fold = last(x => x.fold);       // ... and how the folding handle does
  const blank = value('label_style') === 'blank', words = us.map((_, k) => blank || own ? '' : G.labelWords()[k].trim());
  const join = plan.some(e => e.part === 'sbs_keys'), tall = plan.some(e => e.part === 'sbs_tall_keys');
  const defs = defsOf(G.params, value);
  // (the label of a drawer with a sliding cover sits where it does with a fold-out handle)
  if (list.some(x => x.cover)) { const own = list.map((x, k) => x.cover ? 'flip_pull' : (value('handle_style_each') || [])[k] || ''), i = defs.findIndex(x => /^handle_style_each=/.test(x)); if (i >= 0) defs.splice(i, 1); defs.push(`handle_style_each=${root.Customizer.toScad(own)}`); }
  const light = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;      // a phone
  return { light, own, value, n, us, list, from, ready, last, demo, demo2, button, fold, kinds, sliderKinds, words, plan, join, tall, defs, paint: st.paint, bed: st.bed, name: st.name || '', filaments: G.filaments(plan), closed: G.closedSize(), handled: plan.some(e => e.over && e.over.pull_apart), tinted: plan.some(e => e.over && e.over.drawer_apart) };
}

// what: { show: ['frame' | 'ring' (the floor base and its feet) | 'base' (the cabinet goes on it) | 'carry' | 'sliders' | 'make' | 'stand' | 'tray' | 'put' | 'bins' | 'use' | 'keys'], make: the drawer that is put together, put: [drawers that go into the cabinet, with their sliders],
//   had: [drawers that are in already], bins: the drawer that gets its bins ('tray': it stands on the table, 'bins': it is in the cabinet), full: [drawers with bins in them], carried: the carry handle is on, parts: the list of parts for this (entries of partsPlan) }
function only(d, what) {
  const w = { had: [], put: [], full: [], ...what }, one = k => k === undefined ? [] : [k], make = one(w.make), pool = [...new Set([...make, ...w.put, ...one(w.bins)])], all = [...new Set([...w.had, ...pool])], o = { ...d, only: w, plan: w.parts || d.plan };
  if (!pool.length) return o;
  const top = (l, f) => { const m = l.filter(k => f(d.list[k])); return m.length ? Math.max(...m) : -1; }, sliders = l => [...new Set(l.map(k => d.from('slider_left', k)))].filter(k => k >= 0), slides = x => x.slides !== 'simple', lone = top(w.put, x => x.type !== 'thin' && slides(x));
  // (the drawers that are in already are in the pictures too: jobs)
  return { ...o, seen: { kinds: d.kinds.filter(h => h.ks.some(k => all.includes(k))), sliderKinds: sliders(all) }, kinds: d.kinds.filter(h => h.ks.includes(w.make)).map(h => ({ ...h, first: w.make, ks: make })), sliderKinds: sliders(w.put), last: f => top(pool, f),
    demo: lone >= 0 ? lone : top(w.put, slides), demo2: lone >= 0 ? top(w.put, x => x.type === 'thin' && slides(x)) : -1, button: d.value('one_layer_pull') === 'push_button' && d.value('grid_width') >= 4 ? top(w.put, x => x.type === 'thin') : -1, fold: top(w.put, x => x.fold) };
}

// ---------------------------------------------------------------- meshes
// A binary STL into pieces by cell: Map(cell -> {position, normal, index}). Corners that lie on the same point share it; normals are smooth over gentle bends and sharp at edges.
const CREASE = Math.cos(32 * Math.PI / 180);
function readStl(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), nt = dv.getUint32(80, true), cells = new Map();
  if (84 + 50 * nt !== bytes.byteLength) throw new Error('not a binary STL');
  for (let i = 0; i < nt; i++) {
    const o = 84 + 50 * i + 12, c = Math.floor((dv.getFloat32(o, true) + 300) / CELL) + ROW * Math.floor((dv.getFloat32(o + 4, true) + 300) / CELL);
    if (cells.has(c)) cells.get(c).push(o); else cells.set(c, [o]);
  }
  const out = new Map();
  for (const [c, list] of cells) out.set(c, weld(dv, list, (c % ROW) * CELL, Math.floor(c / ROW) * CELL));
  return out;
}
function weld(dv, list, ox, oy) {
  const n = list.length, F = new Uint32Array(3 * n), size = 1 << Math.ceil(Math.log2(n * 4 + 16)), table = new Int32Array(size).fill(-1), P = new Float32Array(9 * n), K = new Int32Array(9 * n);
  let nv = 0, nf = 0;
  for (const o of list) {
    const t = [0, 0, 0];
    for (let j = 0; j < 3; j++) {
      const q = o + 12 * j, a = dv.getInt32(q, true), b = dv.getInt32(q + 4, true), c = dv.getInt32(q + 8, true);
      let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) >>> 0; h = (h ^ (h >>> 15)) & (size - 1);
      let v;
      while ((v = table[h]) >= 0 && (K[3 * v] !== a || K[3 * v + 1] !== b || K[3 * v + 2] !== c)) h = (h + 1) & (size - 1);
      if (v < 0) { v = table[h] = nv++; K[3 * v] = a; K[3 * v + 1] = b; K[3 * v + 2] = c; P[3 * v] = dv.getFloat32(q, true) - ox; P[3 * v + 1] = dv.getFloat32(q + 4, true) - oy; P[3 * v + 2] = dv.getFloat32(q + 8, true); }
      t[j] = v;
    }
    if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) { F[3 * nf] = t[0]; F[3 * nf + 1] = t[1]; F[3 * nf + 2] = t[2]; nf++; }
  }
  return smooth(P.subarray(0, 3 * nv), F.subarray(0, 3 * nf));
}
function smooth(V, F) {
  const nf = F.length / 3, nv = V.length / 3, fn = new Float32Array(3 * nf), len = new Float32Array(nf), start = new Uint32Array(nv + 1);
  for (let f = 0; f < nf; f++) {
    const a = 3 * F[3 * f], b = 3 * F[3 * f + 1], c = 3 * F[3 * f + 2], ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
    fn[3 * f] = x / l; fn[3 * f + 1] = y / l; fn[3 * f + 2] = z / l; len[f] = l;
  }
  for (let i = 0; i < F.length; i++) start[F[i] + 1]++;
  for (let v = 0; v < nv; v++) start[v + 1] += start[v];
  const fill = start.slice(0, nv), adj = new Uint32Array(F.length);
  for (let i = 0; i < F.length; i++) adj[fill[F[i]]++] = (i / 3) | 0;
  // corners with the same point and (nearly) the same normal become one vertex
  const index = new Uint32Array(F.length), first = new Int32Array(nv).fill(-1), next = [], src = [], N = [];
  for (let f = 0; f < nf; f++) for (let j = 0; j < 3; j++) {
    const v = F[3 * f + j], ux = fn[3 * f], uy = fn[3 * f + 1], uz = fn[3 * f + 2]; let x = 0, y = 0, z = 0;
    for (let q = start[v]; q < start[v + 1]; q++) { const h = adj[q]; if (fn[3 * h] * ux + fn[3 * h + 1] * uy + fn[3 * h + 2] * uz >= CREASE) { x += fn[3 * h] * len[h]; y += fn[3 * h + 1] * len[h]; z += fn[3 * h + 2] * len[h]; } }
    const l = Math.hypot(x, y, z) || 1, a = Math.round(x / l * 127), b = Math.round(y / l * 127), c = Math.round(z / l * 127), key = (a + 128) << 16 | (b + 128) << 8 | (c + 128);
    let e = first[v]; while (e >= 0 && N[e] !== key) e = next[e];
    if (e < 0) { e = src.length; src.push(v); N.push(key); next.push(first[v]); first[v] = e; }
    index[3 * f + j] = e;
  }
  const m = src.length, position = new Float32Array(3 * m), normal = new Int8Array(4 * m), box = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]];
  for (let e = 0; e < m; e++) {
    for (let j = 0; j < 3; j++) { const p = position[3 * e + j] = V[3 * src[e] + j]; if (p < box[0][j]) box[0][j] = p; if (p > box[1][j]) box[1][j] = p; }
    normal[4 * e] = (N[e] >> 16) - 128; normal[4 * e + 1] = (N[e] >> 8 & 255) - 128; normal[4 * e + 2] = (N[e] & 255) - 128;
  }
  return { position, normal, index: m < 65536 ? Uint16Array.from(index) : index, box };
}
// the separate solids of a mesh (the feet come as one mesh)
function apart(g) {
  const n = g.position.length / 3, up = new Int32Array(n).map((_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, seen = new Map();
  for (let i = 0; i < n; i++) { const k = g.position[3 * i] + ',' + g.position[3 * i + 1] + ',' + g.position[3 * i + 2]; if (seen.has(k)) up[top(i)] = top(seen.get(k)); else seen.set(k, i); }
  for (let i = 0; i < g.index.length; i += 3) { const a = top(g.index[i]); up[top(g.index[i + 1])] = a; up[top(g.index[i + 2])] = a; }
  const parts = new Map(), to = new Uint32Array(n);
  for (let i = 0; i < n; i++) { const t = top(i); if (!parts.has(t)) parts.set(t, []); to[i] = parts.get(t).length; parts.get(t).push(i); }
  const idx = new Map([...parts.keys()].map(t => [t, []]));
  for (let i = 0; i < g.index.length; i++) idx.get(top(g.index[i])).push(to[g.index[i]]);
  return [...parts].map(([t, vs]) => {
    const position = new Float32Array(3 * vs.length), normal = new Int8Array(4 * vs.length), box = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]];
    vs.forEach((v, e) => { for (let j = 0; j < 3; j++) { const p = position[3 * e + j] = g.position[3 * v + j]; box[0][j] = Math.min(box[0][j], p); box[1][j] = Math.max(box[1][j], p); normal[4 * e + j] = g.normal[4 * v + j]; } });
    return { position, normal, index: Uint32Array.from(idx.get(t)), box };
  }).sort((a, b) => a.box[0][0] - b.box[0][0] || a.box[0][1] - b.box[0][1]);
}

let last = null;             // the pieces of one design are kept: the viewer and the PDF use the same ones
async function build(d, say = () => {}) {
  // (the next step of the same design needs only what is not there yet)
  const key = JSON.stringify([d.defs, d.light, d.handled, d.tinted]), more = last && last.key === key ? last : null, had = more ? more.had : new Set(), J = jobs(d).filter(j => (j.echo && !more) || j.items.some(([id]) => id && !had.has(id)));
  if (more && !J.length) return more.kit;
  const kit = more ? more.kit : { mesh: new Map(), P: null, ms: 0, triangles: 0, log: [] }, t0 = performance.now(); let done = 0;
  say(0, J.length);
  const run = async (j, again) => {
    const code = `instr=1;${IN_D}${j.echo ? ECHO : ''}${j.items.map(([, c], i) => at(i, c)).join('')}`;
    // (a drawer with a sliding cover: its own model, the settings that count for it)
    const defs = j.cover === undefined ? [...d.defs, ...j.over, 'part="none"', code] : [...root.Units.forPart([...d.defs, ...Object.entries(root.Drawers.coverSet(d.value, d.list[j.cover])).map(([n, x]) => `${n}=${root.Customizer.toScad(x)}`), 'part="cover_floor"']).filter(x => !/^rc_part=/.test(x)), 'rc_part="none"', j.items.map(([, c], i) => at(i, c)).join('')];
    try { return await root.Engine.part(defs); }
    catch (e) { if (e.message === 'cancelled' && !again) { await new Promise(r => setTimeout(r, 300)); return run(j, true); } throw e; }      // (a picture that failed elsewhere on the page empties the queue)
  };
  await Promise.all(J.map(async j => {
    const r = await run(j);
    await new Promise(q => setTimeout(q));
    const cells = readStl(r.bytes);
    j.items.forEach(([id], i) => { const g = cells.get(i); if (id && g) { kit.mesh.set(id, g); kit.triangles += g.index.length / 3; } });
    if (j.echo) { const m = /INSTR(\{.*\})/.exec(r.log.find(l => l.includes('INSTR')) || ''); if (!m) throw new Error('the model gave no measures'); kit.P = JSON.parse(m[1].replace(/\\?'/g, '"')); kit.log = r.log; }
    say(++done, J.length);
  }));
  if (kit.mesh.has('feet')) { apart(kit.mesh.get('feet')).forEach((g, i) => kit.mesh.set(`foot#${i}`, g)); kit.mesh.delete('feet'); }
  for (const id of [...kit.mesh.keys()]) if (/^supports@\d+$/.test(id)) { apart(kit.mesh.get(id)).forEach((g, i) => kit.mesh.set(`${id}#${i}`, g)); kit.mesh.delete(id); }
  for (const n of ['base_foot', 'keys_top', 'keys_bottom', 'plugs_top', 'plugs_bottom', 'tall_keys']) if (kit.mesh.has(n)) { apart(kit.mesh.get(n)).forEach((g, i) => kit.mesh.set(`${n}#${i}`, g)); kit.mesh.delete(n); }
  // (a drawer that is cut into its colors is as big as all of them: the pictures are framed by that)
  for (const [id, g] of kit.mesh) { const m = /^(drawer_(?:body|floor)@\d+)\.(sides|back|bottom|pull)$/.exec(id), a = m && kit.mesh.get(m[1]); if (a) a.box = [a.box[0].map((v, i) => Math.min(v, g.box[0][i])), a.box[1].map((v, i) => Math.max(v, g.box[1][i]))]; }
  kit.ms = performance.now() - t0;
  for (const j of J) for (const [id] of j.items) if (id) had.add(id);
  last = { key, kit, had };
  return kit;
}

// a few things on their own, from one run of the model with these settings: [[id, scad]] -> Map(id -> mesh)
async function meshes(defs, items) {
  const r = await root.Engine.part([...defs, 'part="none"', `instr=1;${items.map(([, c], i) => at(i, c)).join('')}`]), cells = readStl(r.bytes); return new Map(items.map(([id], i) => [id, cells.get(i)]).filter(x => x[1]));
}

// ---------------------------------------------------------------- the pieces, in their places
// The filament of a piece ('body') or of what is on it ('text', 'use', 'pull': the handle on a front). own: a bin's own color and the one of its words
const inkOf = id => /\.use$/.test(id) ? 'use' : /\.pull$/.test(id) ? /^drawer_floor/.test(id) ? 'handle' : 'pull' : (/\.(sides|back|bottom)$/.exec(id) || [, 'text'])[1], filament = (d, p, what) => p.fil ? p.fil : /^(handle|sides|back|bottom)$/.test(what) ? root.Paint.filament(d.paint, (/^drawer_body/.test(p.paint) ? 'body_' : 'one_') + (what === 'handle' ? 'pull' : what) + '_' + root.Paint.piece(p.paint).n, 'body', d.bed) : what === 'pull' ? root.Paint.filament(d.paint, 'pull_' + root.Paint.piece(p.paint).n, 'body', d.bed) : root.Paint.filament(d.paint, p.paint, (p.own || {})[what] || what, d.bed);
const ownBin = q => { const T = root.Things, c = T.find(q[6], 'color'), i = T.find(q[6], 'ink'); return c || i ? { own: { ...(c ? { body: 'body<' + c } : {}), text: c ? `text<${i || ''}<${c}` : 'text:' + i } } : {}; };
// (fil: its filament, hex: its color, where they are known already)
// A piece: { mesh, inks: [mesh ids of its second colors: .ink its text, .use its symbols], paint: [piece in paint.js], at: [x, y, z] from the mesh to its place in the cabinet }.
const FINISHED = [{ t: [0, 0, 0] }], add3 = (a, b) => a.map((v, i) => v + b[i]);
function pieces(d, kit) {
  const has = id => kit.mesh.has(id), P = kit.P;
  const make = (mesh, paint, at = [0, 0, 0], more = {}) => ({ mesh, inks: ['ink', 'use', 'pull', 'sides', 'back', 'bottom'].map(x => `${mesh}.${x}`).filter(has), paint, at, ...more });
  const moved = (p, v) => ({ ...p, at: add3(p.at, v) }), many = n => { const o = []; for (let i = 0; has(`${n}#${i}`); i++) o.push(`${n}#${i}`); return o; };
  const cab = n => make('cabinet_' + n, 'cabinet_' + n), lift = (k, j) => [0, 0, P.z[k] - P.z[j]];
  const drw = (n, k) => { const j = d.from(n, k); return j < 0 ? null : make(`${n}@${j}`, n === 'drawer_face' || d.ready(d.list[k]) ? root.Paint.front(k) : root.Paint.each(n, k), lift(k, j)); };
  const o = {
    make, moved, cab, floor: k => drw('drawer_floor', k) || drw('drawer_body', k), side: (s, k) => drw('drawer_side_' + s, k), back: k => drw('drawer_back', k), face: k => drw('drawer_face', k),
    handle: k => has(`handle@${k}`) ? make(`handle@${k}`, 'handles_' + k) : null, label: k => has(`label@${k}`) ? make(`label@${k}`, root.Paint.label(k)) : null,
    slider: (s, k) => { const j = d.from('slider_' + s, k); return j < 0 ? null : make(`slider_${s}@${j}`, root.Paint.each('slider_' + s, k), [0, 0, P.slide[k] - P.slide[j]]); }, pressed: (s, k) => has(`slider_${s}_pressed@${k}`) ? make(`slider_${s}_pressed@${k}`, root.Paint.each('slider_' + s, k)) : o.slider(s, k),
    feet: many('foot').map(i => make(i, 'feet')), printed: d.value('feet') && d.value('feet_style') === 'printed',
    base: many('base_foot').map(i => make(i, d.value('feet_style') === 'solid' ? 'floor_base' : 'feet')),
    set: n => many(n).map(i => make(i, 'joining')), one: (id, paint) => has(id) ? make(id, paint) : null,
  };
  // the two pins that hold a front
  o.pins = k => { const C = d.list[k].cover && o.case(k), j = pinned(d, k); return C ? [C.pin_left, C.pin_right] : j < 0 ? [] : SIDES.map(s => make(`front_pin_${s}@${j}`, root.Paint.front(k), lift(k, j))); };
  // a drawer with a sliding cover: { floor, left, right, front, slats, half and open: the cover half and all the way open, handle }
  o.case = k => { const j = d.list[k].cover ? d.from('cover_floor', k) : -1, C = {}, paint = { floor: 'drawer_floor', left: 'drawer_side_left', right: 'drawer_side_right', slats: 'drawer_cover', bare: 'drawer_cover', latch_left: 'drawer_cover', latch_right: 'drawer_cover', half: 'drawer_cover', open: 'drawer_cover', handle: 'handles' }; if (j < 0) return null;
    for (const n of Object.keys(CASE)) C[n] = make(`case_${n}@${j}`, paint[n] ? root.Paint.each(paint[n], k) : root.Paint.front(k), [0, 0, P.z[k]]); return C; };
  // (bare, latch_: the cover while its latches go in; otherwise they are part of it)
  const cased = (k, not) => Object.entries(o.case(k)).filter(([n]) => !/^(bare|latch_)/.test(n) && !not.includes(n)).map(([, p]) => p), shut = k => cased(k, ['half', 'open']); o.shut = shut;
  // (its cover is open: so it stands in the cabinet, and so its bins go in)
  o.drawer = k => d.list[k].cover ? [...cased(k, ['half', 'slats']), o.label(k)].filter(Boolean) : [o.floor(k), o.side('left', k), o.side('right', k), o.back(k), o.face(k), ...o.pins(k), o.handle(k), o.label(k)].filter(Boolean);
  o.box = ps => { const b = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]]; for (const p of ps) { const g = kit.mesh.get(p.mesh).box; for (let i = 0; i < 3; i++) { b[0][i] = Math.min(b[0][i], g[0][i] + p.at[i]); b[1][i] = Math.max(b[1][i], g[1][i] + p.at[i]); } } return b; };
  o.mid = ps => { const b = o.box(ps); return b[0].map((v, i) => (v + b[1][i]) / 2); };
  return o;
}

// where the middle of a solid's weight lies, seen from above, from the middle of its box
function heart({ position: V, index: T, box: [a, b] }) {
  let v = 0, x = 0, y = 0;
  for (let i = 0; i < T.length; i += 3) { const [p, q, r] = [3 * T[i], 3 * T[i + 1], 3 * T[i + 2]], d = V[p] * (V[q + 1] * V[r + 2] - V[q + 2] * V[r + 1]) - V[p + 1] * (V[q] * V[r + 2] - V[q + 2] * V[r]) + V[p + 2] * (V[q] * V[r + 1] - V[q + 1] * V[r]); v += d; x += d * (V[p] + V[q] + V[r]) / 4; y += d * (V[p + 1] + V[q + 1] + V[r + 1]) / 4; }
  return [x / v - (a[0] + b[0]) / 2, y / v - (a[1] + b[1]) / 2];
}
// ---------------------------------------------------------------- the steps
// NO WORDS: on paper and on the screen a step shows only the names of parts, counts, numbers and measures, as the instructions of IKEA and LEGO do. What the picture cannot show by itself is said by a close-up,
// by the numbers at the arrows, or by signs (SIGN in instructions_draw.js). tests/instructions_test.js fails when anything else is written.
const RAD = Math.PI / 180;
// A step: { id, kind: 'build' | 'use', title (for people who cannot see the picture), until: signs in a row under the picture, what comes first on the left: a sign, or [sign, how often], parts: [{ i: which entry of partsPlan(), n, show: piece }], times: how often (0: once),
//   done: pieces that are there already, still: new pieces that lie ready, move: [{ pieces, path, turn, arrow }], turned: how the whole thing is held, cam: [turn, height] in degrees,
//   zoom: [{ at, span, cam, arrow, size, ok, bad, step }] close-ups (ok, bad: with a tick or a cross; size: a measure; step: another picture than the step's own, such as the wrong way), marks: small signs, show: how far along its way a piece is drawn on paper (0: at the start) }
// path: poses from the start to the place: { t: shift, r: [x, y, z axis, degrees], c: point it turns about, at: time 0 to 1 }; the last pose is the place itself, a shift
//   of zero, unless the piece rests elsewhere for a while (the lock bar). turn: pieces with a higher number go after those with a lower one.
const plain = n => n.replace(/ \+ .*$/, '').replace(/ [-(].*$/, '').trim();       // the name as it is printed on the part
function steps(d, kit) {
  if (d.own) return ownSteps(d, kit);
  const P = kit.P, Q = pieces(d, kit), S = [], n = d.n, [cx0, cx1, cz0, cz1, cy1] = P.cab, [px0, px1, py0, py1, pt] = P.panel, H = cz1 - cz0 + 2 * pt;
  const idx = (part, test = () => true) => d.plan.findIndex(e => e.part === part && test(e)), need = (part, show, count, test) => { const i = idx(part, test); return i < 0 ? null : { i, n: count === undefined ? d.plan[i].qty : count, show }; };
  const go = (ps, ...path) => ({ pieces: ps, path: [...path.map(t => Array.isArray(t) ? { t } : t), ...FINISHED], turn: 0 });
  let sect = 'frame'; const w = d.only, add = s => { if (!w || w.show.includes(sect)) S.push({ until: [], kind: 'build', times: 0, done: [], still: [], move: [], zoom: [], marks: [], cam: [32, 26], show: 0, turned: '', ...s, parts: (s.parts || []).filter(Boolean) }); };
  const far = (v, f, least, most) => Math.max(least, Math.min(most, v * f)), W = px1 - px0, D = py1 - py0, out = far(W, 0.4, 55, 110);
  const bottom = Q.cab('bottom'), back = Q.cab('back'), wl = Q.cab('side_left'), wr = Q.cab('side_right'), roof = Q.cab('top');
  const base = [bottom, ...Q.feet];
  // How far the parts go to lock each other (mm): a side forward on the bottom; the top to the rear on the sides; the back up, behind both; how much lower the lock frame waits; a drawer's walls forward, and up at the end (a little less than the model leaves: there the bottom rides on the windows); how far a front pin goes in
  const MV = (([side, back, top, park, walls, drop, , pin]) => ({ side, back, top, park, walls, drop: Math.max(0.3, drop * 0.6), pin }))(P.moves);
  const legs = far(Math.max(W, D), 0.17, 34, 70);      // (how long the last leg of an arrow round a corner is drawn: the real ways are 4 to 10 mm)
  const latchAt = C => { const b = Q.box([C.latch_left]); return (b[0][0] + b[1][0]) / 2; };      // the middle of a cover's left latch (2 wide it stands further in)
  // ... and in the first of them how far it still has to go, as a measure. y: where the part ends when it is right, mm: how far from there it is now (+: to the rear)
  const apart1 = ([a, b], [x, y, z], mm) => [{ ...a, size: { from: [x, y, z], to: [x, y + mm, z], text: `${Math.round(Math.abs(mm) / 10)} cm` } }, b];
  // two pictures of one place: before the last movement, with its arrow, and when it is right
  const twice = (at, span, cam, t, from, to) => [{ at, span, cam, t, arrow: { from, to } }, { at, span, cam, t: 1, ok: true }];
  // mk: the drawers that are put together; act: those that go in; there: those that stand in the cabinet at the end; inPlace: those that were in it before
  const ks = [...Array(n).keys()], act = w ? w.put : ks, mk = w ? w.make === undefined ? [] : [w.make] : ks, had = w ? w.had : [], there = w ? [...had, ...act] : ks, top = act.length ? act[act.length - 1] : mk.length ? mk[0] : n - 1;
  const sl = (s, k) => Q.slider(s, k), slidersOf = k => SIDES.map(s => sl(s, k)).filter(Boolean), inPlace = had.flatMap(k => [...Q.drawer(k), ...slidersOf(k)]);

  // ---- the cabinet
  if (Q.feet.length && !Q.printed) {
    const up = far(W, 0.16, 26, 40), m = Q.mid([Q.feet[0]]), low = Q.box([bottom])[0][2], kinds = [];
    // (large feet differ from place to place: each shape has its own picture. A foot turned by half is the same one)
    for (const p of Q.feet) { const h = heart(kit.mesh.get(p.mesh)), k = kinds.find(k => [1, -1].some(s => Math.hypot(k.h[0] - s * h[0], k.h[1] - s * h[1]) < 0.15)); if (k) k.n++; else kinds.push({ h, p, n: 1 }); }
    add({ id: 'feet', title: 'Turn the bottom over and push the feet in', turned: 'over', still: [bottom], move: [{ ...go(Q.feet, [0, 0, -up]), each: true }], marks: ['over'],
      parts: [need('cabinet_bottom', bottom), ...kinds.map(k => need('tpu_feet', k.p, k.n))], cam: [32, 38], zoom: [{ at: [m[0], m[1], low - up / 2], span: up + 34, cam: [32, 30], arrow: { from: [m[0], m[1], low - up + 9], to: [m[0], m[1], low - 1] } }] });
  }
  {
    const y = Q.box([bottom])[1][1], x = Q.box([bottom])[0][0], up = far(H, 0.35, 45, 80), on = p => ({ pieces: [p], path: [{ t: [0, MV.side, up], at: 0 }, { t: [0, MV.side, 0], at: 0.65 }, { t: [0, 0, 0], at: 1 }], turn: 0, corner: legs }), at = [x, y - 6, cz0 + 6];
    add({ id: 'walls', title: 'Set the two sides into the bottom, a little too far back, and push them forward until they click', still: base, marks: S.some(s => s.id === 'feet') ? ['over'] : [], move: [on(wl), on(wr)], until: [['click', 2]], parts: [S.some(s => s.id === 'feet') ? null : need('cabinet_bottom', bottom), need('cabinet_side_left', wl), need('cabinet_side_right', wr)],
      zoom: twice(at, 62, [-128, 24], 0.65, [x - 4, y + 22, cz0 + 26], [x - 4, y + 5, cz0 + 26]) });
  }
  // the top comes onto the sides a little too far forward and goes to the rear; the back comes last, a little too low, and goes up into the top: it locks everything
  const shell = [...base, wl, wr], closedShell = [...base, back, wl, wr], L = P.lock, locked = L.length > 0, spring = L.length > 10;
  const lid = (ps, up = out) => ({ pieces: ps, path: [{ t: [0, -MV.top, up], at: 0 }, { t: [0, -MV.top, 0], at: 0.65 }, { t: [0, 0, 0], at: 1 }], turn: 0, corner: legs }), lidNear = () => { const b = Q.box([roof]), x = b[0][0] + 16, y = b[0][1], z = (b[0][2] + b[1][2]) / 2; return twice([b[0][0] + 6, y + 6, b[0][2] - 4], 62, [-34, 24], 0.65, [x, y - MV.top - 27, z], [x, y - MV.top - 3, z]); }, LID = 'Set the top on, a little too far forward, and push it to the rear until it clicks';
  // Upside down for this: the back goes down then, pressed with both palms. What is seen from behind is in front (turned: over turns the world about its x axis)
  const last = (...on) => { const b = Q.box([back]), x = b[0][0], y = b[1][1], z = b[0][2] + 4, away = far(D, 0.4, 55, 110);
    add({ id: 'back', title: 'Turn the cabinet upside down. Hold the back behind it, a little too high, and press it down until it clicks. It locks everything: never carry the cabinet without it', turned: 'over', done: [...shell, ...on], move: [{ pieces: [back], path: [{ t: [0, away, -MV.back], at: 0 }, { t: [0, 0, -MV.back], at: 0.65 }, { t: [0, 0, 0], at: 1 }], turn: 0, corner: legs }], marks: spring ? [] : ['over'], until: ['click'], parts: [need('cabinet_back', back)], cam: [34, 24],
      zoom: twice([x, y - 4, z], 62, [-38, 22], 0.65, [x + 22, y + 3, z - 30], [x + 22, y + 3, z - 9]) }); };
  let unlock = null;
  // the lock frame the right way, and turned round
  // (the middle of its first lug: what stands out furthest to the front)
  const firstLug = low => { const g = kit.mesh.get(low.mesh), y0 = g.box[0][1] + 0.3, l = []; for (let i = 0; i < g.position.length; i += 3) if (g.position[i + 1] < y0) l.push([...g.position.slice(i, i + 3)]); l.sort((a, b) => a[0] - b[0]); const n = l.findIndex((q, i) => i && q[0] - l[i - 1][0] > 4), one = n < 0 ? l : l.slice(0, n); return [0, 1, 2].map(j => (Math.min(...one.map(q => q[j])) + Math.max(...one.map(q => q[j]))) / 2 + low.at[j]); };
  const lugs = low => { const b = Q.box([low]), c = b[0].map((v, i) => (v + b[1][i]) / 2), up = 16, lug = firstLug(low), seen = { at: [lug[0], (b[0][1] + b[1][1]) / 2, lug[2] + up], span: 22, cam: [-30, 52] }, way = r => { const q = { t: [0, 0, up], r: [0, 0, 1, r], c }; return { done: [], move: [{ pieces: [low], path: [q, q], turn: 0 }] }; }; return [{ ...seen, step: way(0), ok: true }, { ...seen, step: way(180), bad: true }]; };
  // the table, seen from the cabinet that stands or lies upside down on it: its top's front edge is a little over the table's edge
  const table = (over = 10) => { const b = Q.box([roof]), id = `table ${over}`; if (!kit.mesh.has(id)) kit.mesh.set(id, slab([b[0][0] - 50, b[0][1] + over, b[1][2]], [b[1][0] + 50, b[1][1] + 40, b[1][2] + 12])); return { ...Q.make(id, 'bins'), hex: '#d9c3a0' }; };
  const overEdge = () => { const b = Q.box([roof]), x = b[1][0] + 2, y = b[0][1], z = b[1][2]; return [{ at: [b[1][0], y + 8, z], span: 62, cam: [112, 10], t: 1, ok: true, size: { from: [x, y, z + 3], to: [x, y + 10, z + 3], text: '1 cm' } }]; };
  const wx = spring ? L[6] + 4.6 : P.cx, cover = Q.one('lock_cover', 'cabinet_top'), snap = open => spring ? [Q.one('lock_spring_' + (open ? 'open' : 'shut'), 'cabinet_top')] : [], more = open => spring ? [...snap(open), cover] : [];      // (L[3]: how the frame moves on the way to UNLOCK; with a lock spring down)
  const bar = Q.one('lock_bar', 'lock_bar'), portal = Q.one('lock_portal', 'lock_portal'), barAt = s => Q.moved(bar, [s, 0, 0]), rise = s => Math.sign(L[3]) * Math.min(Math.abs(L[3]), Math.max(0, (s - L[4]) * Math.tan(L[5] * Math.PI / 180))), portalAt = s => Q.moved(portal, [0, 0, rise(s)]);
  // The lock cover comes in through the open front, just under its place: further down it meets the sliders of the top drawer, straight from below the ledge beside a thin one. Then up, and along
  const coverWay = () => { const b = Q.box([cover]), x = L[10], y = (b[0][1] + b[1][1]) / 2, z = b[0][2], in1 = -P.gd * 0.45; return { path: [{ t: [x * 0.6, in1, -6], at: 0 }, { t: [x * 0.6, 0, -6], at: 0.45 }, { t: [x, 0, -3], at: 0.52 }, { t: [x, 0, 0], at: 0.65 }, { t: [0, 0, 0], at: 1 }], turn: 0, pts: [[P.cx, b[0][1] + in1 * 0.85, z - 6], [P.cx, b[0][1] - 4, z - 6]], n: 1, more: [{ pts: [[b[1][0] + x + 40, y, z], [b[1][0] + x + 5, y, z]], n: 2 }] }; };
  if (spring) {
    const U = L[2], seat = barAt(U), down = far(D, 0.24, 40, 60), in3 = [roof, ...snap(true)], kx = L[11];      // (kx: the knob's middle at LOCK. The spring prints at LOCK, and the bar goes in only at UNLOCK)
    const low = Q.moved(portal, [0, 0, rise(U) - MV.park]), onTop = [roof, ...snap(true), seat], fb = Q.box([low]), ends = v => { const x = v < 0 ? fb[0][0] + 14 : fb[1][0] - 14, y = fb[0][1] - 4; return [[x, y, fb[1][2] - 34], [x, y, fb[1][2] - 5]]; };
    add({ id: 'lock_frame', title: 'Lower the lock frame into the slots of the sides, its lugs to the front, all the way down until it holds', done: shell, move: [go([low], [0, 0, H + 6])], show: 0.42, until: [['click', 2]], zoom: lugs(low), marks: S.some(s => s.turned === 'over') && !S.some(s => s.marks.includes('over') && !s.turned) ? ['over'] : [], parts: [need('lock_portal', portal)] });
    add({ id: 'lock_bar', title: 'Lay the top upside down on the table, its front edge a little over the edge of the table. Slide the lock spring to the open padlock, and lay the lock bar in: its notch takes the knob', turned: 'over', done: [table()], still: in3, marks: ['over', 'open'], move: [{ ...go([seat], [0, 0, -down]), n: 2 }], parts: [need('cabinet_top', roof), need('lock_bar', bar)], cam: [32, 40],
      zoom: [{ at: [kx + U, 6, cz1], span: 74, cam: [14, 52], hide: true, arrow: { from: [kx - 12, 13, cz1 - 3], to: [kx + U + 1, 13, cz1 - 3], n: 1 } }, ...overEdge()] });
    add({ id: 'top', title: 'Turn the cabinet upside down and set it onto the top, a little too far back. Push it forward until it clicks', turned: 'over', done: [table(), ...onTop], move: [{ pieces: [...shell, low], path: [{ t: [0, MV.top, -out], at: 0 }, { t: [0, MV.top, 0], at: 0.65 }, { t: [0, 0, 0], at: 1 }], turn: 0, corner: legs }], marks: ['over'], until: ['click'], cam: [34, 24],
      zoom: twice([px0, py1 - 6, cz1 - 4], 62, [-38, 22], 0.65, [px0 + 20, py1 + MV.top + 27, cz1 - 20], [px0 + 20, py1 + MV.top + 3, cz1 - 20]) });
    last(...onTop, low);
    add({ id: 'lock_up', title: 'Through the open front: push the lock frame down into the top and the bar, then slide the bar to the closed padlock', turned: 'over', done: [...closedShell, roof, ...snap(false)],
      move: [{ pieces: [portalAt(0)], path: [{ t: [0, 0, rise(U) - MV.park], at: 0 }, { t: [0, 0, rise(U)], at: 0.5 }, { t: [0, 0, 0], at: 1 }], turn: 0, pts: ends(-1), n: 1, more: [{ pts: ends(1), n: 1 }] }, { pieces: [barAt(0)], path: [{ t: [U, 0, 0], at: 0 }, { t: [U, 0, 0], at: 0.5 }, { t: [0, 0, 0], at: 1 }], turn: 0, pts: [[L[6] + 22, L[7] - 12, cz1 + pt / 2], [L[6] - 14, L[7] - 12, cz1 + pt / 2]], n: 2 }], marks: ['closed'], cam: [202, 20] });
    add({ id: 'lock_cover', title: 'Lay the lock cover on, a little beside its place, and slide it until both springy parts stand level again', turned: 'over', done: [...closedShell, roof, ...snap(false), barAt(0), portalAt(0)], move: [{ pieces: [cover], ...coverWay() }], parts: [need('lock_cover', cover)], until: ['hangs', ['level', 2]], show: 0, cam: [202, 34] });
  } else if (locked) {
    const [e1, sa] = L, seat = barAt(sa), low = Q.moved(portal, [0, 0, -MV.park]);
    add({ id: 'lock_frame', title: 'Lower the lock frame into the slots of the sides, its lugs to the front, all the way down', done: shell, move: [go([low], [0, 0, H + 6])], show: 0.42, until: [['click', 2]], zoom: lugs(low), parts: [need('lock_portal', portal)] });
    add({ id: 'lock_bar', title: 'Lay the lock bar into the top, then slide it a little to the right', turned: 'over', done: [table()], still: [roof], marks: ['over'], zoom: overEdge(),
      move: [{ pieces: [seat], path: [{ t: [-e1 - sa, 0, -far(D, 0.24, 40, 60)], at: 0 }, { t: [-e1 - sa, 0, 0], at: 0.7 }, { t: [0, 0, 0], at: 1 }], turn: 0 }],
      parts: [need('cabinet_top', roof), need('lock_bar', bar)], cam: [32, 40] });
    add({ id: 'top', title: LID, done: [...shell, low], move: [lid([roof, seat])], marks: ['over'], until: ['click'], zoom: lidNear() });
    last(roof, seat, low);
    { const fb = Q.box([low]), ends = v => { const x = v < 0 ? fb[0][0] + 14 : fb[1][0] - 14, y = fb[0][1] - 4; return [[x, y, fb[1][2] - 34], [x, y, fb[1][2] - 5]]; };
      add({ id: 'lock_up', title: 'Through the open front: push the lock frame down into the top and the bar, at both ends', turned: 'over', done: [...closedShell, roof, seat], move: [{ pieces: [portalAt(sa)], path: [{ t: [0, 0, -MV.park] }, { t: [0, 0, 0] }], turn: 0, pts: ends(-1), more: [{ pts: ends(1) }] }], cam: [202, 20] }); }
    const U = L[2], q = s => (s - sa) / (U - sa), bend = L[4] + L[3] / Math.tan(L[5] * Math.PI / 180);
    unlock = () => add({ id: 'unlock', title: 'Slide the bar to the open padlock', done: [...closedShell, roof], move: [
      { pieces: [barAt(U)], path: [{ t: [sa - U, 0, 0], at: 0 }, { t: [0, 0, 0], at: 1 }], turn: 0, noArrow: true },
      { pieces: [portalAt(U)], path: [{ t: [0, 0, -L[3]], at: 0 }, { t: [0, 0, -L[3]], at: q(L[4]) }, { t: [0, 0, 0], at: q(bend) }, { t: [0, 0, 0], at: 1 }], turn: 0, noArrow: true, old: true }],
      zoom: [{ at: [P.cx, L[7] + 6, cz1 + pt], span: 105, cam: [14, 44], arrow: { from: [L[6] - 8, L[7] - 15, cz1 + pt], to: [L[6] + 26, L[7] - 15, cz1 + pt] } }], marks: ['open'], cam: [22, 30] });
  } else { add({ id: 'top', title: LID, done: shell, move: [lid([roof])], until: ['click'], zoom: lidNear(), parts: [need('cabinet_top', roof)] }); last(roof); }
  if (unlock) unlock();
  const cab = open => locked ? [...closedShell, roof, barAt(open ? L[2] : 0), portalAt(open ? L[2] : 0), ...more(open)] : [...closedShell, roof], carry = Q.one('carry_handle', 'carry_handle'), pins = [Q.one('pin_left', 'ch_dowel'), Q.one('pin_right', 'ch_dowel')], held = [];
  sect = 'carry';
  const size = /hinge pins are 2 × .*?(?:× ([\d.]+) mm|cut to ([\d.]+) mm)/.exec((kit.log || []).find(l => l.includes('hinge pins are')) || ''), metalPin = () => { const n = d.value('carry_handle_pin').toUpperCase(); return !size ? n : size[1] ? n.replace(' SCREW', ` × ${size[1]} SCREW`) : `${n}, ${size[2]} MM LONG`; };
  if (carry) {
    const [yp, zp, xin] = P.carry, b = Q.box([pins[0]]), inward = P.cx + xin - b[0][0] + 0.6, near = { at: [P.cx, yp + 6, zp], span: far(W, 0.75, 120, 190), cam: [18, 46] };
    add({ id: 'carry_handle', title: 'Lay the carry handle into the top', done: [...cab(true), ...inPlace], move: [go([carry], [0, 0, far(W, 0.35, 60, 90)])], parts: [need('carry_handle', carry)], cam: [28, 36] });
    // one pin at a time: between the hinges there is room for only one that is not in yet
    pins.forEach((p, i) => {
      const s = i ? -1 : 1, metal = d.value('carry_handle_pin') !== 'printed dowel';
      add({ id: i ? 'pin_right' : 'pin_left', title: `Push the ${i ? 'other' : 'first'} pin through the hinge, from the middle outward`, done: [...cab(true), ...inPlace, carry, ...pins.slice(0, i)],
        move: [{ pieces: [p], path: [{ t: [s * inward, 0, 42], at: 0 }, { t: [s * inward, 0, 0], at: 0.45 }, { t: [0, 0, 0], at: 1 }], turn: 0, bent: true }],
        parts: [metal ? { i: -1, n: 1, show: p, name: metalPin() } : need('ch_dowel', p, 1)], frame: near, cam: near.cam });
    });
    if (!w || w.carried) held.push(carry, ...pins);
  }
  sect = 'sliders';
  const slot = P.gd * 1.06, allSliders = there.flatMap(slidersOf), running = act.filter(k => sl('left', k));
  if (running.length) add({ id: 'sliders', title: 'Push the sliders in from the front until they click', done: [...cab(true), ...held, ...inPlace], move: running.flatMap((k, i) => slidersOf(k).map(p => ({ ...go([p], [0, -slot, 0]), ...(running.length > 8 && ![0, running.length >> 1, running.length - 1].includes(i) ? { noArrow: true } : {}) }))), show: 0.3, cam: [30, 22], marks: locked ? ['open'] : [], until: [['click', running.flatMap(slidersOf).length]],
    parts: d.sliderKinds.flatMap(j => SIDES.flatMap(s => d.plan.map((e, i) => e.part === 'slider_' + s && e.drawer === j ? { i, n: e.qty, show: sl(s, e.ks && !w ? e.ks[0] : j) } : null))) });

  // ---- the drawers. Those with the same parts are made alike; the first kind in two steps, every other one in a single step. Thin ones are ready as they are
  sect = 'make';
  // drawers that are one piece: in the list of the first step that needs them
  const given = new Set(), pieceOf = ks => w && !w.show.includes(sect) ? [] : d.plan.map((e, i) => { const k = /^drawer_(floor|body)$/.test(e.part) && !given.has(i) ? ks.find(k => d.ready(d.list[k]) && (e.ks || []).includes(k)) : undefined; if (k === undefined) return null; given.add(i); return { i, n: e.qty, show: Q.floor(k) }; });
  const dw = P.gw, dOut = far(dw, 0.38, 50, 85), sideParts = h => SIDES.flatMap(s => those('drawer_side_' + s, h, k => Q.side(s, k)));
  // (the same part in several colors is a print each)
  function those(part, h, show) { return d.plan.map((e, i) => { const own = e.part === part ? (e.ks || []).filter(k => h.ks.includes(k)) : []; return own.length ? { i, n: own.length, show: show(own[0]) } : null; }); }
  // the two pins that hold a front: sideways, into both its ends. Forks are LEFT and RIGHT; a low front has two small ones that are alike. (A slim drawer's are turned over: pencils lie where the long prong would be)
  const pinsIn = (h, k, times, done) => { const C = Q.pins(k); if (!C.length) return; const x = d.list[k], small = root.Drawers.pinKind(x) === 'small', up = x.type === 'slim' && !x.low, parts = small ? those('front_pin', h, () => C[0]).map(q => q && { ...q, n: 2 * q.n }) : SIDES.flatMap((s, i) => those(`${x.cover ? 'cover' : 'front'}_pin_${s}`, h, () => C[i]));
    // (close up: the right way up with a tick, upside down with a cross)
    // (i: the left or the right pin. The right one is shown in the repairs, where it is the only one)
    const near = (bad, i = 0) => { const v = i ? 1 : -1, b = Q.box([C[i]]), c = b[0].map((v, j) => (v + b[1][j]) / 2), far = b[1][0] - b[0][0] + 7, way = { t: [v * far, 0, 0], r: [1, 0, 0, bad ? 180 : 0], c }; return { at: [b[i][0] + v * far * 0.42, c[1], c[2]], span: Math.max(far * 1.2, (b[1][2] - b[0][2]) * 1.5), cam: [v * 16, 14], step: { done, move: [{ pieces: [C[i]], path: [way, way], turn: 0 }] }, [bad ? 'bad' : 'ok']: true }; };
    add({ id: `pins@${k}`, title: small ? `Push a front pin into each end of the front, the long prong ${up ? 'on top' : 'below'}, until it clicks. Both are the same part, turned round` : 'Push the front pin LEFT into the left end of the front, the long prong below and first, until it clicks. Then RIGHT into the right end', until: [['click', 2]], times, done,
      move: C.map((p, i) => ({ ...go([p], [(i ? 1 : -1) * (MV.pin + 8), 0, 0]), turn: small ? 0 : i })), show: 0.45, parts, cam: [24, 30], zoom: [near(false), near(true)], right: [near(false, 1), near(true, 1)] }); };
  // its supports: off with them before anything else
  const combs = k => { const f = Q.floor(k); return f ? many2(`supports@${f.mesh.split('@')[1]}`).map(m => Q.make(m, f.paint, f.at)) : []; };
  function many2(n) { const o = []; for (let i = 0; kit.mesh.has(`${n}#${i}`); i++) o.push(`${n}#${i}`); return o; }
  const ends = h => [...those('drawer_back', h, Q.back), ...those('drawer_face', h, Q.face)];
  // a simple drawer's body only gets its front
  const bodies = d.kinds.filter(h => h.type === 'body'); bodies.forEach((h, i) => {
    const k = h.first, body = Q.floor(k), ks = h.ks.length, times = ks > 1 ? ks : 0;
    add({ id: `front@${k}`, title: i ? 'The same with the next drawer body: the front straight on' : 'Put the front straight onto the drawer body', times, still: [body], move: [go([Q.face(k)], [0, -dOut, 0])], parts: [...those('drawer_body', h, Q.floor), ...ends(h)], cam: [30, 32] });
    pinsIn(h, k, times, [body, Q.face(k)]);
  });
  // one with a sliding cover: the cover goes in from the front, before the front closes its tracks
  d.kinds.filter(h => h.type === 'cover').forEach(h => {
    const k = h.first, C = Q.case(k), times = h.ks.length > 1 ? h.ks.length : 0, on = [C.floor, C.left, C.right], bx = Q.box([C.handle]), c = [P.cx, bx[1][1] - 3.1, bx[1][2] - 3.7], r = [1, 0, 0, -90];
    const off = [0, MV.walls, -MV.drop], ways = v => [{ t: [v * dOut, off[1], off[2]], at: 0 }, { t: off, at: 0.55 }, { t: [0, 0, -MV.drop], at: 0.95 }, { t: [0, 0, 0], at: 1 }], lb = Q.box([C.left]), sx = lb[0][0], sy = lb[1][1], fb = Q.box([C.front]), fx = fb[0][0] + 14;
    add({ id: `case_sides@${k}`, title: 'The drawer with the cover: push the two sides straight onto the bottom, 1 cm too far back, then push them forward until they drop into place', times, still: [C.floor], move: [{ pieces: [C.left], path: ways(-1), turn: 0, corner: true }, { pieces: [C.right], path: ways(1), turn: 0, corner: true }], parts: [...those('cover_floor', h, () => C.floor), ...those('cover_side_left', h, () => C.left), ...those('cover_side_right', h, () => C.right)], cam: [148, 34], until: [['click', 2]],
      zoom: apart1(twice([sx + 4, sy - 6, lb[0][2] + 14], 84, [-134, 30], 0.55, [sx - 5, sy + 44, lb[0][2] + 30], [sx - 5, sy + 15, lb[0][2] + 30]), [sx - 3, sy, lb[0][2] - 4], MV.walls) });
    // the latches: they go into the cover's edge only while they stand up by about 65 degrees (cv_f); then they lie down
    { const two = [C.latch_left, C.latch_right], a = [1, 0, 0, -65], way = p => { const b = Q.box([p]), c = [(b[0][0] + b[1][0]) / 2, b[0][1] + 13.85, b[0][2] + 1.4]; return [{ t: [0, 0, 34], r: a, c, at: 0 }, { t: [0, 0, 0], r: a, c, at: 0.55 }, { t: [0, 0, 0], r: a, c, at: 0.65 }, { t: [0, 0, 0], r: [1, 0, 0, 0], c, at: 1 }]; }, b = Q.box([two[0]]), m = [(b[0][0] + b[1][0]) / 2, b[0][1] + 13.85, b[0][2] + 1.4];
      add({ id: `case_latch@${k}`, title: 'Lay the cover down, its tracks below. Stand each of the two latches up, slanted, its lip to the front, push it straight down into the thick edge, and lay it flat', times, done: [C.bare], move: two.map(p => ({ pieces: [p], path: way(p), turn: 0 })), parts: those('cover_latch', h, () => two[0]).map(q => q && { ...q, n: 2 * q.n }), cam: [30, 36],
        zoom: [{ at: [m[0], m[1] - 2, m[2] + 8], span: 70, cam: [38, 24], t: 0.3, arrow: { from: [m[0], m[1], m[2] + 40], to: [m[0], m[1], m[2] + 26], n: 1 } }, { at: [m[0], m[1] - 2, m[2] + 6], span: 70, cam: [38, 24], t: 0.6, arrow: { pts: [70, 56, 42, 28, 14].map(g => [m[0] + 12, m[1] - Math.cos(g * RAD) * 25, m[2] + 3 + Math.sin(g * RAD) * 25]), n: 2 } }, { at: [m[0], m[1] - 2, m[2] + 4], span: 70, cam: [38, 24], t: 1, ok: true }] }); }
    add({ id: `case_cover@${k}`, title: 'Slide the cover into the rails of the two sides, from the front. The thick edge with the two latches comes last, and the latches are on top', times, done: on, move: [go([C.slats], [0, -P.gd * 0.9, 0])], parts: those('cover_slats', h, () => C.slats), show: 0.35, cam: [30, 32] });
    // (the front comes straight on, and the cover's latches reach over it: so the cover has to be out of its way)
    { const z = Q.box([C.slats])[1][2], tab = latchAt(C), U = root.Render.U, y = U.coverPoses(U.design(Object.fromEntries(['grid_depth', 'grid_extra_thickness'].map(n => [n, d.value(n)]))), d.list[k], 0.45)[0].at[1] - 9.5, a = [tab, y - 4, z + 3], b = [tab, y + 38, z + 3];
      add({ id: `case_half@${k}`, title: 'Push the cover back until it is about half open, so that the front has room', times, done: on, move: [{ pieces: [C.half], path: [{ t: [0, 0, 0] }, { t: [0, 0, 0] }], turn: 0, pts: [[P.cx, y - 30, z + 4], [P.cx, y + 34, z + 4]] }], show: 1, cam: [30, 32],
        // (open, the front goes on; shut, it meets the cover)
        zoom: [[C.half, 'ok'], [C.slats, 'bad']].map(([p, k]) => ({ at: [P.cx, fb[0][1] + P.gd * 0.16, (fb[0][2] + fb[1][2]) / 2], span: Math.max(dw, P.gd) * 1.05, cam: [30, 32], step: { done: on, still: [p], move: [{ ...go([C.front], [0, -dOut * 0.8, 0]), old: false }] }, arrow: { from: [P.cx, fb[0][1] - dOut * 0.8 - 30, fb[1][2] - 14], to: [P.cx, fb[0][1] - dOut * 0.8 - 2, fb[1][2] - 14] }, [k]: true })) }); }
    add({ id: `case_front@${k}`, title: 'Put the front straight on', times, done: [...on, C.half], move: [go([C.front], [0, -dOut, 0])], parts: those('cover_front', h, () => C.front), cam: [30, 32] });
    pinsIn(h, k, times, [...on, C.half, C.front]);
    add({ id: `case_handle@${k}`, title: 'Hold the handle straight out, push it between the two ears until both pins click, and fold it down', times, done: [...on, C.half, C.front], move: [{ pieces: [C.handle], path: [{ t: [0, -50, 0], r, c, at: 0 }, { t: [0, 0, 0], r, c, at: 0.55 }, { t: [0, 0, 0], r, c, at: 0.65 }, { t: [0, 0, 0], at: 1 }], turn: 0 }], parts: those('cover_handle', h, () => C.handle), until: [['click', 2], 'fold'], cam: [26, 24] });
  });
  const five = d.kinds.filter(h => h.type !== 'body' && h.type !== 'cover');
  const propped = five.filter(h => !h.low && Q.back(h.first) && combs(h.first).length);
  // (right before the first drawer that has them)
  const combsOff = () => {
    if (!propped.length) return;
    const h = propped[0], k = h.first, floor = Q.floor(k), C = combs(k), all = propped.reduce((a, x) => a + x.ks.length, 0), fb = Q.box([floor]), mid = [(fb[0][0] + fb[1][0]) / 2, (fb[0][1] + fb[1][1]) / 2], away = p => { const b = Q.box([p]), c = [(b[0][0] + b[1][0]) / 2 - mid[0], (b[0][1] + b[1][1]) / 2 - mid[1]]; return Math.abs(c[0]) > Math.abs(c[1]) ? [Math.sign(c[0]), 0] : [0, Math.sign(c[1])]; };
    const o = C.map(p => { const a = away(p), t = [a[0] * dOut * 0.45, a[1] * dOut * 0.45, -18]; return { pieces: [p], path: [{ t: [0, 0, 0] }, { t }], turn: 0, noArrow: true }; }), c = C.reduce((a, p) => Q.box([p])[1][0] > Q.box([a])[1][0] ? p : a), cb = Q.box([c]), at = [cb[1][0], cb[0][1] + 24, cb[0][2]];
    add({ id: `supports@${k}`, title: `Turn the bottom of ${all > 1 ? 'each drawer' : 'the drawer'} over. It printed on four small supports: hold each one by its long strip and bend it off`, turned: 'over', marks: ['over'], times: all > 1 ? all : 0, still: [floor], move: o, parts: propped.flatMap(x => those('drawer_floor', x, Q.floor)), show: 0.45, cam: [32, 40], until: [['snap', C.length]],
      zoom: [{ at, span: 74, cam: [40, 38], t: 0, arrow: { from: [at[0] - 2, at[1], at[2] - 3], to: [at[0] + 20, at[1], at[2] - 14] } }, { at, span: 74, cam: [40, 38], step: { still: [floor] }, ok: true }] });
  };
  // Drawers go together in different ways: in five parts, a slim one, a low one. Each way is shown in full where it comes first (whatever came before it); only after that it is "the same"
  const wayOf = h => (h.low ? 'low' : Q.back(h.first) ? 'five' : 'slim') + (h.low && Q.back(h.first) ? '5' : ''), shown = new Set(), other = kin => kin.every(x => x.type === 'bins') && new Set(kin.map(x => x.u)).size === kin.length ? 'drawer of another height' : 'next drawer of this kind';
  five.forEach(h => {
    const road = wayOf(h), j = shown.has(road), kin = five.filter(x => wayOf(x) === road); shown.add(road); if (road === 'five' && !j) combsOff();
    const k = h.first, floor = Q.floor(k), l = Q.side('left', k), r = Q.side('right', k), bk = Q.back(k), fc = Q.face(k), times = h.ks.length > 1 ? h.ks.length : 0, fp = propped.includes(h) ? [] : those('drawer_floor', h, Q.floor);
    // (a low drawer's sides have hooks that slide in: they go on too far forward, then back)
    const hang = (p, x) => ({ pieces: [p], path: [{ t: [x, -root.Drawers.LOW_SLIDE, 0], at: 0 }, { t: [0, -root.Drawers.LOW_SLIDE, 0], at: 0.6 }, { t: [0, 0, 0], at: 1 }], turn: 0, corner: true });
    const m1 = h.low ? [hang(l, -dOut), hang(r, dOut)] : [go([l], [-dOut, 0, 0]), go([r], [dOut, 0, 0])], frontOn = go([fc], [0, -dOut, 0]), m2 = [...(bk ? [go([bk], [0, dOut, 0])] : []), frontOn], slim = !bk;       // (a slim drawer's back is one piece with its bottom)
    // Solid joints: the walls go on 1 cm too far back, the back between them, then all three forward at once. (A low or slim drawer has other joints there.) The front goes straight on in every kind, and two pins hold it
    if (!h.low && bk) {
      const off = [0, MV.walls, -MV.drop], bb = Q.box([floor]), bl = Q.box([l]), by = Q.box([bk]), ff = Q.box([fc]), hi = bl[1][2] - bl[0][2], x = bl[0][0], rear = by[1][1], up = hi + 26, side = (p, v) => [{ t: [v * dOut, off[1], off[2]] }, { t: off }];
      const home = [{ t: off }, { t: [0, 0, -MV.drop] }, { t: [0, 0, 0] }], push = [[P.cx, rear + MV.walls + 64, bl[0][2] + hi * 0.55], [P.cx, rear + MV.walls + 8, bl[0][2] + hi * 0.55]];
      if (!j) {
        add({ id: `sides@${k}`, title: `Lay the bottom of ${w ? 'the' : 'a'} drawer on the table and push both sides straight onto it, 1 cm too far back`, times, still: [floor], move: [{ pieces: [l], path: side(l, -1), turn: 0 }, { pieces: [r], path: side(r, 1), turn: 0 }], parts: [...fp, ...sideParts(h)], cam: [148, 34],
          zoom: [{ at: [x + 2, bl[1][1] - 6, bl[0][2] + 14], span: 84, cam: [-134, 30], t: 1, ok: true, size: { from: [x - 3, bl[1][1], bl[0][2] - 4], to: [x - 3, bl[1][1] + MV.walls, bl[0][2] - 4], text: `${Math.round(MV.walls / 10)} cm` } }] });
        add({ id: `back@${k}`, title: 'Slide the back down between the two sides', times, done: [floor, Q.moved(l, off), Q.moved(r, off)], move: [{ pieces: [bk], path: [{ t: [off[0], off[1], off[2] + up] }, { t: off }], turn: 0 }], parts: those('drawer_back', h, Q.back), cam: [148, 34] });
        add({ id: `push@${k}`, title: 'Push the back forward with both thumbs. The sides come along: 1 cm, until all three drop into place', times, done: [], still: [floor], move: [{ pieces: [l, r, bk], path: home.map((q, i) => ({ ...q, at: [0, 0.85, 1][i] })), turn: 0, pts: push }], cam: [148, 34], until: [['click', 3]],
          zoom: twice([x + 4, bb[1][1] - 6, bl[0][2] + 12], 84, [-134, 30], 0, [x - 5, bl[1][1] + 34, bl[0][2] + 24], [x - 5, bl[1][1] + 14, bl[0][2] + 24]) });
        add({ id: `front@${k}`, title: 'Put the front straight on', times, done: [floor, l, r, bk], move: [frontOn], parts: those('drawer_face', h, Q.face), cam: [30, 32] });
      } else {
        // the same, in one picture: 1 the sides, 2 the back, 3 forward, 4 the front
        const at4 = (a, b, l) => l.map(([t, q]) => ({ t: q, at: t })), way = v => at4(0, 0, [[0, [v * dOut, off[1], off[2]]], [0.24, off], [0.5, off], [0.68, [0, 0, -MV.drop]], [0.72, [0, 0, 0]], [1, [0, 0, 0]]]), ends3 = (p, v) => { const b = Q.box([p]), y = (b[0][1] + b[1][1]) / 2, z = (b[0][2] + b[1][2]) / 2, X = v < 0 ? b[0][0] : b[1][0]; return [[X + v * dOut * 0.86, y, z], [X + v * 7, y, z]]; };
        const wall = (p, v) => ({ pieces: [p], path: way(v), turn: 0, pts: ends3(p, v), n: 1 }), hover = up + 10;
        add({ id: `drawer@${k}`, title: `The same with the ${other(kin)}: both sides 1 cm too far back, the back down between them, all three forward, then the front straight on`, times, still: [floor], cam: [30, 32], parts: [...fp, ...sideParts(h), ...ends(h)], zoom: apart1(twice([x + 4, bb[1][1] - 6, bl[0][2] + 12], 84, [-134, 30], 0.5, [x - 5, bl[1][1] + 44, bl[0][2] + 28], [x - 5, bl[1][1] + 15, bl[0][2] + 28]), [x - 3, bl[1][1], bl[0][2] - 4], MV.walls).map((q, i) => i ? q : { ...q, arrow: { ...q.arrow, n: 3 } }), move: [wall(l, -1), wall(r, 1),
          { pieces: [bk], path: at4(0, 0, [[0, [0, off[1], off[2] + hover]], [0.24, [0, off[1], off[2] + hover]], [0.48, off], [0.5, off], [0.68, [0, 0, -MV.drop]], [0.72, [0, 0, 0]], [1, [0, 0, 0]]]), turn: 0, pts: [[P.cx, rear + off[1], by[0][2] + hover - 6], [P.cx, rear + off[1], bl[1][2] + 6]], n: 2, more: [{ pts: [[P.cx + dw * 0.34, rear + off[1] + 58, bl[0][2] + 8], [P.cx + dw * 0.34, rear + off[1] + 6, bl[0][2] + 8]], n: 3 }] },
          { pieces: [fc], path: at4(0, 0, [[0, [0, -dOut, 0]], [0.72, [0, -dOut, 0]], [1, [0, 0, 0]]]), turn: 0, pts: [[P.cx + dw * 0.3, -dOut - P.faceT - 62, (ff[0][2] + ff[1][2]) / 2], [P.cx + dw * 0.3, -dOut - P.faceT - 4, (ff[0][2] + ff[1][2]) / 2]], n: 4 }] });
      }
      pinsIn(h, k, times, [floor, l, r, bk, fc]);
      return;
    }
    // (a low drawer's side: 2 cm too far forward, and home)
    const lowNear = at => { const b = Q.box([l]), x = b[0][0], y = b[0][1], s = -root.Drawers.LOW_SLIDE; return h.low ? apart1(twice([x + 4, y - 2, b[0][2] + 8], 96, [-46, 30], at, [x - 5, y + s - 30, b[1][2] - 5], [x - 5, y + s - 4, b[1][2] - 5]), [x - 3, y, b[0][2] - 4], s) : []; };
    if (!j) {
      add({ id: `sides@${k}`, title: h.low ? 'Press the two sides against the bottom, about 2 cm too far forward, and push them back until they stop' : `Push the two sides of ${w ? 'the' : 'a'} drawer onto its bottom`, times, still: [floor], move: m1, parts: [...fp, ...sideParts(h)], cam: [30, 32], zoom: lowNear(0.6) });
      add({ id: `ends@${k}`, title: `${slim ? 'Put the front straight on' : 'Push the back on, and put the front straight on'}`, times, done: [floor, l, r], move: m2, parts: ends(h), cam: [30, 32] });
    } else add({ id: `drawer@${k}`, title: `The same with the ${other(kin)}: first the sides${h.low ? ' (press them on 2 cm too far forward, then push them back until they stop)' : ''}, then ${slim ? '' : 'the back and '}the front`, times, still: [floor], move: [...m1, ...m2.map(m => ({ ...m, turn: 1 }))], parts: [...fp, ...sideParts(h), ...ends(h)], cam: [30, 32], zoom: lowNear(0.3) });
    pinsIn(h, k, times, [floor, l, r, bk, fc].filter(Boolean));
  });
  const bareOf = k => d.list[k].cover ? Q.shut(k) : [Q.floor(k), Q.side('left', k), Q.side('right', k), Q.back(k), Q.face(k)].filter(Boolean), kh = d.last(x => x.type === 'bins' && !x.cover && x.pull === 'flip_pull'), pulls = mk.filter(k => Q.handle(k)), folds = pulls.length, long = k => Math.round(root.Drawers.foldLong(d.value, d.list[k].u, d.list[k].made === 'one_piece')), sizes = [...new Set(pulls.map(long))];      // (the pull is as long as the front has room for)
  if (kh >= 0 && Q.handle(kh)) {
    const kd = kh, bare = bareOf(kd), fits = ks => sizes.length > 1 ? `${[...new Set(ks.map(k => `${d.value('grid_depth')}x${d.list[k].u}`))].join(', ')}` : '';      // (as the drawers' parts are called)
    const [hy, hz] = P.hinge[kd], c = [P.cx, hy, hz], r = [1, 0, 0, -90], sh = Q.handle(kd), bx = Q.box([sh]);
    add({ id: 'handles', title: 'Hold the drawer handle straight out and push it in until it clicks, then fold it down' + (sizes.length > 1 ? '. They differ in length: each one lies flat in its own drawer' : ''), times: folds > 1 ? folds : 0, done: bare, cam: [26, 24], until: ['click', 'fold'],
      move: [{ pieces: [sh], path: [{ t: [0, -46, 0], r, c, at: 0 }, { t: [0, 0, 0], r, c, at: 0.55 }, { t: [0, 0, 0], r, c, at: 0.65 }, { t: [0, 0, 0], at: 1 }], turn: 0 }], parts: [...pieceOf(pulls), ...(d.plan.some(e => e.one !== undefined) ? pulls.map(k => ({ i: d.plan.findIndex(e => e.part === 'handles' && (e.one ?? k) === k), n: 1, show: Q.handle(k), more: fits([k]) })).filter(x => x.i >= 0) : sizes.map(l => pulls.filter(k => long(k) === l)).map(ks => ({ ...need('handles', Q.handle(ks[0]), ks.length), more: fits(ks) })))],
      frame: { at: [P.cx, bx[0][1], (bx[0][2] + bx[1][2]) / 2 - 8], span: (bx[1][0] - bx[0][0]) * 1.7, cam: [26, 24] } });
  }
  const labels = ks.map(k => Q.label(k)), named = mk.filter(k => labels[k]);      // (a thin drawer with the folding handle has none at 3 wide)
  if (named.length) {
    const high = named.filter(k => d.list[k].type !== 'thin'), kd = Math.max(...(high.length ? high : named)), bare = bareOf(kd);
    const apart = d.plan.some(e => e.label !== undefined), groups = []; named.slice().reverse().forEach(k => { const g = groups.find(x => d.words[x.k] === d.words[k] && !apart); if (g) g.n++; else groups.push({ k, n: 1 }); });
    const of = (k, n) => { const i = d.plan.findIndex(e => /^labels/.test(e.part) && (e.label ?? k) === k); return i < 0 ? {} : { i, n, show: labels[k] }; }, [, lz, lw] = P.label[kd], lb = Q.box([labels[kd]]);      // (labels in different colors are a print each)
    add({ id: 'labels', title: w ? 'Slide the label down into the front' : `Slide a label down into each front${named.length < mk.length ? ' that has a place for one' : ''}`, times: named.length > 1 ? named.length : 0, done: [...bare, Q.handle(kd)].filter(Boolean), move: [go([labels[kd]], [0, 0, 27])], parts: [...pieceOf(named), ...(groups.length > 8 ? [{ ...of(kd, named.length), name: 'LABELS' }] : groups.map(g => of(g.k, g.n)))],      // (many: one picture for all)
      cam: [26, 24], frame: { at: [(lb[0][0] + lb[1][0]) / 2, lb[0][1], lz + 9], span: far(lw, 2.1, 112, 160), cam: [26, 24] } });
  }
  const inside = P.gd + P.backT, stairs = k => 0.62 + 0.4 * (n - 1 - k) / Math.max(1, n - 1);        // the lower drawers further out, so that one sees into all of them
  const ready = act.filter(k => d.ready(d.list[k])), click = k => d.list[k].slides !== 'simple' || (d.list[k].type === 'bins' && !!d.value('simple_stop')), clicks = !act.some(click) ? '' : act.every(click) ? w && act.length < 2 ? ' until it clicks' : ' until they click' : act.every(k => click(k) === (d.list[k].slides !== 'simple')) ? '. Those with sliders click' : '. Some of them click';
  // a drawer by itself, on the table: a tray for its bins
  // (equal bins are drawn with the mesh of the first one: binsOf. A label that clicks in is a piece of its own; it moves with its bin)
  const bins = binsOf(d), things = k => d.list[k].things, binsIn = k => bins.filter(b => b.k === k), alike = (a, b) => root.Things.groups([[0, [a, b]]]).length === 1;
  const binAt = (b, n = 'bin') => { const q = things(b.k)[b.i], p = things(b.of[0])[b.of[1]], m = `${n}@${b.of.join('.')}`; return kit.mesh.has(m) ? Q.make(m, n === 'bin' ? 'bins' : 'labels', [(q[1] - p[1]) * P.gu, (q[2] - p[2]) * P.gu, P.z[b.k] - P.z[b.of[0]] + (d.list[b.k].cover ? 2.1 : 0)], n === 'bin' ? ownBin(q) : {}) : null; };      // (over the cover's way under the floor they stand 2.1 higher: units.js)
  const binPieces = k => binsIn(k).flatMap(b => [binAt(b), binAt(b, 'binlabel')]).filter(Boolean), isBin = e => /^bin(_body)?$/.test(e.part), isLabel = e => /^bin_labels/.test(e.part);
  // the parts for the bins of some drawers (ks: with the same bins in the same places). An entry of the list can be for others too: e.per
  const binParts = ks => d.plan.map((e, i) => { if (!isBin(e)) return null; const q = things(e.drawer)[e.over.bin_no], b = binsIn(ks[0]).find(b => alike(things(b.k)[b.i], q)), n = w ? e.qty : ks.reduce((a, k) => a + ((e.per || {})[k] || 0), 0); return b && n ? { i, n, show: binAt(b) } : null; });
  const binLabels = ks => { const o = binLabel(Q, ks.flatMap(binsIn).map(b => [things(b.k)[b.i][5], binAt(b), binAt(b, 'binlabel')])); if (o) add({ ...o, parts: d.plan.map((e, i) => { const b = isLabel(e) && ks.flatMap(binsIn).find(b => alike(things(b.k)[b.i], things(e.drawer)[e.over.bin_no])); return b ? { i, n: e.qty, show: binAt(b, 'binlabel') } : null; }) }); };
  sect = 'stand';
  if (w && mk.length && d.ready(d.list[mk[0]])) add({ id: 'stand', title: 'This drawer is one piece: stand it on the table', move: [go(Q.drawer(mk[0]), [0, 0, 40])], parts: pieceOf(mk), cam: [30, 34] });
  sect = 'tray';
  if (w && w.bins !== undefined && binPieces(w.bins).length) { const b = binPieces(w.bins); binLabels([w.bins]); add({ id: 'tray', title: d.list[w.bins].cover ? 'Stand the drawer on the table, push the cover all the way open and put the bins in' : 'Stand the drawer on the table and put the bins in', done: Q.drawer(w.bins), move: [{ ...go(b, [0, 0, far(H, 0.5, 60, 110)]), noArrow: b.length > 6 }], parts: binParts([w.bins]), cam: [30, 40] }); }
  // (a drawer with a cover goes in with the cover all the way open: pushed back, and not shut)
  const pushed = k => { if (k === undefined) return []; const C = Q.case(k), b = Q.box([C.floor, C.front]), [w, dp] = [0, 1].map(i => b[1][i] - b[0][i]), z = Q.box([C.slats])[1][2], mid = b[0].map((v, i) => (v + b[1][i]) / 2), rest = Q.shut(k).filter(p => p.mesh !== C.slats.mesh);
    return [[C.open, 'ok'], [C.slats, 'bad']].map(([p, is]) => ({ at: mid, span: Math.max(w, dp) * 1.3, cam: [30, 40], step: { done: rest, still: [p], move: [] }, ...(is === 'ok' ? { arrow: { from: [mid[0], b[0][1] + dp * 0.12, z + 3], to: [mid[0], b[0][1] + dp * 0.8, z + 3] } } : {}), [is]: true })); };
  sect = 'put';
  add({ id: 'drawers', title: `Push the drawer${w && act.length < 2 ? '' : 's'} in${clicks}${w && act.some(k => w.full.includes(k)) ? ', with everything in it' : ''}${!act.some(k => d.list[k].cover) ? '' : `. ${act.length < 2 ? 'Its cover' : act.filter(k => d.list[k].cover).length > 1 ? 'The covers' : 'The cover'} must be all the way open: push ${act.filter(k => d.list[k].cover).length > 1 ? 'them' : 'it'} back first`}`,
    parts: pieceOf(w ? mk.filter(k => ready.includes(k)) : ready), done: [...cab(true), ...held, ...inPlace, ...act.flatMap(slidersOf)], move: act.map(k => ({ ...go([...Q.drawer(k), ...(w && w.full.includes(k) ? binPieces(k) : [])], [0, -inside * 1.12, 0]), behind: true, ...(n > 8 && ![0, n >> 1, n - 1].includes(k) ? { noArrow: true } : {}), show: act.length > 1 ? 1 - stairs(k) / 1.12 : 0.2 })), cam: [30, 26], marks: locked ? ['open'] : [], until: act.length && act.every(click) ? [act.length > 1 ? ['click', act.length] : 'click'] : [], zoom: pushed(act.findLast(k => d.list[k].cover)) });

  sect = 'bins';
  // one step for every drawer with bins, from the top down; drawers that hold the same in the same places share it. The drawer is all the way out, else its last bins would have to go through the cabinet
  const filled = []; for (const k of w ? [w.bins] : [...ks].reverse()) if (k !== undefined && binsIn(k).length) { const x = JSON.stringify([things(k), d.list[k].slides, d.list[k].low, !!d.list[k].cover]), h = filled.find(y => y.x === x); if (h) h.ks.push(k); else filled.push({ x, ks: [k] }); }
  if (filled.length) binLabels(filled.flatMap(h => h.ks));
  filled.forEach(({ ks }) => {
    const k = ks[0], simple = d.list[k].slides === 'simple', half = simple ? inside * 0.56 : P.stage[k], off = [0, -2 * half, 0], b = binPieces(k).map(p => Q.moved(p, off)), rest = [...cab(true), ...held, ...there.filter(j => j !== k).flatMap(j => [...Q.drawer(j), ...slidersOf(j)])], word = d.words[k];
    add({ id: `bins@${k}`, title: `Put ${filled.length > 1 ? 'these' : 'the'} bins into the drawer${word ? ` “${word}”` : n > 1 ? `, number ${n - k} from the top` : ''}`, times: ks.length > 1 ? ks.length : 0, done: [...rest, ...slidersOf(k).map(p => Q.moved(p, [0, -half, 0])), ...Q.drawer(k).map(p => Q.moved(p, off))], move: [{ ...go(b, [0, 0, far(H, 0.5, 60, 110)]), noArrow: b.length > 6 }], show: 0, parts: binParts(ks), cam: [30, 40] });
  });

  // ---- cabinets side by side, only with joining keys
  sect = 'keys';
  const all = open => [...cab(open), ...held, ...allSliders, ...there.flatMap(k => Q.drawer(k))], beside = ps => ps.map(p => Q.moved(p, [W, 0, 0])), pair = () => [...all(false), ...beside(all(false))];
  // The pockets on the seam get keys; the ones that stay outside, left on the left cabinet and right on the right one, get plugs.
  // In a block of two by two the tall keys take the place of the top keys of the lower pair, and the top keys close the upper pair.
  if (d.join || d.tall) {
    const outer = n => Q.set(n).map(q => Q.mid([q])[0] > P.cx ? Q.moved(q, [W, 0, 0]) : q), up = (ps, on) => on ? ps.map(q => Q.moved(q, [0, 0, H])) : ps, d1 = far(W, 0.16, 26, 40);
    const near = (key, v, cam) => { const m = Q.mid([key]); return { at: add3(m, [0, 0, v * -d1 / 2]), span: d1 + 40, cam, arrow: { from: add3(m, [0, 0, -v * (d1 - 9)]), to: add3(m, [0, 0, -v * 4]) } }; };
    const keys = (id, title, ks, ps, v, more) => add({ id, title, move: [{ ...go([...ks, ...ps], [0, 0, -v * d1]), each: true }], parts: [need('sbs_keys', ks[0], ks.length), need('sbs_plugs', ps[0], ps.length)], zoom: [near(ks[0], v, more.cam), near(ps[0], v, more.cam)], ...more });
    const kb = d.join ? Q.set('keys_bottom') : [], kt = d.join ? Q.set('keys_top') : [], tk = Q.set('tall_keys');
    if (kb.length) keys('keys_bottom', 'Lay two cabinets on their backs, side by side, and push the keys and the plugs into their bottoms', kb, outer('plugs_bottom'), 1, { turned: 'back', done: pair(), cam: [24, 34], marks: ['pair'] });
    if (tk.length) {
      add({ id: 'tall_keys', title: 'Two cabinets side by side: drop the tall keys into their tops', done: pair(), move: [{ ...go(tk, [0, 0, d1]), each: true }], parts: [need('sbs_tall_keys', tk[0], tk.length)], zoom: [near(tk[0], -1, [28, 42])], cam: [28, 42], marks: ['pair'] });
      add({ id: 'four', title: 'Set two more cabinets on top', done: [...pair(), ...tk], move: [go(up(pair(), true), [0, 0, 70])], cam: [28, 20] });
    }
    if (kt.length) keys('keys_top', tk.length ? 'Drop the keys and the plugs into the tops' : 'Stand them up and drop the keys and the plugs into the tops', up(kt, tk.length), up(outer('plugs_top'), tk.length), -1, { done: [...pair(), ...up(tk.length ? pair() : [], true)], cam: [28, 42] });
  }

  // ---- its base, for the floor
  sect = 'ring';
  const ring = Q.one('floor_base', 'floor_base');
  if (ring) {
    const F = Q.base, lift = far(W, 0.16, 26, 40), m = Q.mid([F[0]]), low = Q.box([ring])[0][2], near = { at: [m[0], m[1], low - lift / 2], span: lift + 44, cam: [32, 30], arrow: { from: [m[0], m[1], low - lift + 9], to: [m[0], m[1], low - 1] } }, foot = d.plan.findIndex(e => /^base_foot/.test(e.part)), shim = Q.one('base_shim', 'floor_base');
    add({ id: 'base_feet', title: 'Turn the floor base over and push its feet in until they click', turned: 'over', still: [ring], move: [{ ...go(F, [0, 0, -lift]), each: true }], marks: ['over'], until: [['click', F.length]], parts: [need('floor_base', ring), { i: foot, n: F.length, show: F[0] }], cam: [32, 38], zoom: [near] });
    sect = 'base'; add({ id: 'base', title: 'Put the base in its place, word “front” to the front, and set the cabinet on it' + (w ? '' : '. With full drawers it is heavy: take them out first'), done: [ring, ...F], move: [go(w ? [...cab(false), ...held, ...inPlace] : all(false), [0, 0, far(H, 0.4, 50, 90)])], cam: [32, 20] });
    sect = 'ring'; add({ id: 'base_shims', title: 'Only if it rocks: pull that foot out, put a shim over it, and push it back in', turned: 'over', done: [ring, ...F.slice(1)], move: [{ ...go([shim], [0, 0, -lift * 0.6]), noArrow: true }, { ...go([F[0]], [0, 0, -lift * 1.5]), turn: 1, noArrow: true }], marks: ['over'], until: ['rocks', 'shim', 'stands'], parts: [need('base_shim', shim)], cam: [32, 38], zoom: [near] });
  }

  // (a cabinet by itself is light: it goes onto its base before a drawer goes in)
  if (w) { const b = S.filter(s => /^base/.test(s.id)), i = S.findIndex(s => /^(sliders|drawers)$/.test(s.id)); if (b.length && i >= 0) S.splice(0, S.length, ...S.slice(0, i), ...b, ...S.slice(i).filter(s => !b.includes(s))); }
  // ---- using it
  sect = 'use';
  if (locked) {
    const z = open => ({ at: [wx, L[7] + 6, cz1 + pt], span: 105, cam: [14, 44], arrow: open ? { from: [L[6] - 8, L[7] - 15, cz1 + pt], to: [L[6] + 26, L[7] - 15, cz1 + pt] } : { from: [L[6] + 20, L[7] - 15, cz1 + pt], to: [L[6] - 14, L[7] - 15, cz1 + pt] } });
    const rest = open => [...closedShell, roof, ...more(open), ...held, ...there.flatMap(k => Q.drawer(k)), ...allSliders];
    add({ kind: 'use', id: 'lock', title: 'Bar to the left: every drawer is locked', done: rest(), still: [], move: [{ pieces: [barAt(0)], path: [{ t: [L[2], 0, 0], at: 0 }, { t: [0, 0, 0], at: 1 }], turn: 0, noArrow: true }, { pieces: [portalAt(0)], path: [{ t: [0, 0, L[3]], at: 0 }, { t: [0, 0, 0], at: 1 }], turn: 0, noArrow: true, old: true }], show: 1, zoom: [z(false)], marks: ['closed'], cam: [22, 26] });
    const o = rest(true).filter(p => ![...Q.drawer(top), ...slidersOf(top)].some(q => q.mesh === p.mesh && q.at[2] === p.at[2])), half = P.stage[top] * 0.5;
    add({ kind: 'use', id: 'open', title: 'Bar to the right: the drawers open', done: [...o, portalAt(L[2])], still: [barAt(L[2])], move: [
      { pieces: Q.drawer(top).map(p => Q.moved(p, [0, -2 * half, 0])), path: [{ t: [0, 2 * half, 0] }, { t: [0, 0, 0] }], turn: 0, soft: true }, ...(sl('left', top) ? [{ pieces: slidersOf(top).map(p => Q.moved(p, [0, -half, 0])), path: [{ t: [0, half, 0] }, { t: [0, 0, 0] }], turn: 0, noArrow: true, soft: true }] : [])], show: 1, zoom: [z(true)], marks: ['open'], cam: [22, 26] });
  }
  // taking a drawer out: pulled out as far as it goes the drawer stands at two stages, its sliders at one; both front levers down, and it comes off
  const besides = k => [...cab(true), ...held, ...there.filter(j => j !== k).flatMap(j => [...Q.drawer(j), ...slidersOf(j)])], mixed = running.length && running.length < n;
  const pulled = kd => {
    if (kd < 0) return;
    const s1 = P.stage[kd], others = besides(kd), full = Q.drawer(kd).map(p => Q.moved(p, [0, -2 * s1, 0])), press = SIDES.map(s => Q.moved(Q.pressed(s, kd), [0, -s1, 0])), [ly, lz] = P.lever[kd], thin = d.list[kd].type === 'thin', two = d.demo2 >= 0, tag = thin && two ? '_flat' : '';
    add({ kind: 'use', id: 'out_open' + tag, title: `To take ${tag ? 'a thin drawer with sliders' : mixed ? 'a drawer with sliders' : 'a drawer'} out, pull it out as far as it goes`, done: others, move: [
      { pieces: full, path: [{ t: [0, 2 * s1, 0] }, { t: [0, 0, 0] }], turn: 0, soft: true }, { pieces: slidersOf(kd).map(p => Q.moved(p, [0, -s1, 0])), path: [{ t: [0, s1, 0] }, { t: [0, 0, 0] }], turn: 0, soft: true, noArrow: true }], show: 1, marks: ['out', ...(locked ? ['open'] : [])], cam: [30, 26] });
    const tip = s => { const b = Q.box([press[s === 'left' ? 0 : 1]]); return [s === 'left' ? b[0][0] + 1 : b[1][0] - 1, ly - s1 - 1, lz - 4]; };
    // thin drawers: the levers lie flat and are squeezed from the sides
    add({ kind: 'use', id: 'out_press' + tag, title: thin ? 'Squeeze both levers toward the drawer, left and right at the same time, and pull the drawer off' : 'Push both levers down, left and right at the same time, and pull the drawer off', done: others, still: press, move: [{ pieces: full.map(p => Q.moved(p, [0, -s1 - 24, 0])), path: [{ t: [0, s1 + 24, 0] }, { t: [0, 0, 0] }], turn: 0, soft: true, n: 2 }], show: 0.12, until: [thin ? 'squeeze' : 'press', 'out'],
      zoom: SIDES.map(s => { const t = tip(s), v = s === 'left' ? -1 : 1; return { at: add3(t, [0, 1, 6]), span: 74, cam: [v * 52, 24], arrow: { n: 1, ...(thin ? { from: add3(t, [v * 26, 0, 4]), to: add3(t, [v * 4, 0, 4]) } : { from: add3(t, [0, 0, 25]), to: add3(t, [0, 0, 3]) }) } }; }), cam: [30, 26] });
  };
  pulled(d.demo); pulled(d.demo2);
  // without sliders: a thin drawer slides right out; a larger one stops when it is about two thirds open, if it has its stop
  const loose = (k, id, title, by, more = {}) => { const fb = k >= 0 && Q.box(Q.drawer(k)), pull = [0.1, 52].map(a => [P.cx + P.gw * 0.28, (fb ? fb[0][1] : 0) - by - a, fb ? (fb[0][2] + fb[1][2]) / 2 : 0]); if (k >= 0) add({ kind: 'use', id, title, done: besides(k), still: slidersOf(k), move: [{ pieces: Q.drawer(k).map(p => Q.moved(p, [0, -by, 0])), path: [{ t: [0, by, 0] }, { t: [0, 0, 0] }], turn: 0, soft: true, ...(more.until ? { n: 2, pts: pull } : {}) }], show: 1, marks: [...(more.until ? [] : ['out']), ...(locked ? ['open'] : [])], cam: [30, 26], ...more }); }, bare = d.last(x => x.type === 'bins' && x.slides === 'simple');
  // the sliding cover: shut, to carry; and how it opens
  const kc = d.last(x => x.cover);
  if (kc >= 0) {
    const C = Q.case(kc), rest = [...Q.shut(kc), Q.label(kc)].filter(p => p && p.mesh !== C.slats.mesh), here = { t: [0, 0, 0] }, tab = latchAt(C), z = Q.box([C.slats])[1][2], hold = p => [{ pieces: [p], path: [here, here], turn: 0, noArrow: true }], U = root.Render.U, y = U.coverPoses(U.design(Object.fromEntries(['grid_depth', 'grid_extra_thickness'].map(n => [n, d.value(n)]))), d.list[kc], 0.45)[0].at[1] - 9.5;
    add({ kind: 'use', id: 'cover', title: 'To carry the drawer, take it out and pull the cover to the front. Press its two latches down until they click', done: rest, move: hold(C.slats), show: 1, cam: [30, 40], until: [['click', 2]], zoom: [{ at: [tab, -4, z - 2], span: 60, cam: [24, 40], arrow: { from: [tab, -4, z + 16], to: [tab, -4, z + 3] } }] });
    add({ kind: 'use', id: 'cover_open', title: 'To open it, put your thumbs under the two latches, lift them and push back, all in one movement. The cover rolls back and under the drawer. Open, it stays there when the drawer goes into the cabinet', done: rest, move: hold(C.half), show: 1, cam: [30, 40], zoom: [{ at: [tab + 12, y + 18, z], span: 90, cam: [24, 40], arrow: { from: [tab, y + 4, z + 3], to: [tab, y + 38, z + 3] } }] });
  }
  // the push button: its arm swings out
  const kb = d.button;
  if (kb >= 0) {
    const zb = P.z[kb] + 5, c = [P.cx, P.thin[1] - 4.4, 0], b = [P.cx + P.thin[2], P.thin[1] - 10, zb], arm = Q.make(`arm@${kb}`, root.Paint.front(kb)), shut = [Q.make(`drawer_shut@${kb}`, root.Paint.front(kb)), Q.label(kb)].filter(Boolean);
    add({ kind: 'use', id: 'button', title: 'Press the button: the arm swings out. Pull the drawer with it, and fold it back when you are done', done: [...besides(kb), ...slidersOf(kb)], still: shut, move: [{ pieces: [arm], path: [{ t: [0, 0, 0], r: [0, 0, 1, 0], c }, { t: [0, 0, 0], r: [0, 0, 1, -80], c }], turn: 0, noArrow: true }], show: 1, marks: locked ? ['open'] : [], cam: [30, 26],
      zoom: [{ at: [P.cx + 45, P.thin[1] - 14, zb], span: 150, cam: [24, 34], arrow: { from: add3(b, [0, -26, 0]), to: add3(b, [0, -2, 0]) } }] });
  }
  // the folding handle: two links and a grip, a parallelogram. The grip goes along an arc and stays level
  const kg = d.fold;
  if (kg >= 0) {
    const [x0, y0, t0, t1, l, w, end] = P.fold, z = P.z[kg] + 5, q = t => t * Math.PI / 180, part = i => Q.make(`fold${i}@${kg}`, root.Paint.front(kg)), N = 8, shut = [Q.make(`drawer_shut@${kg}`, root.Paint.front(kg)), Q.label(kg)].filter(Boolean);
    const link = (i, x) => ({ pieces: [part(i)], path: [{ t: [0, 0, 0], r: [0, 0, 1, 0], c: [x, y0, 0] }, { t: [0, 0, 0], r: [0, 0, 1, t0 - t1], c: [x, y0, 0] }], turn: 0, noArrow: true });
    const arc = Array.from({ length: N + 1 }, (_, i) => { const t = t0 + (t1 - t0) * i / N; return { t: [l * (Math.cos(q(t)) - Math.cos(q(t0))), l * (Math.sin(q(t0)) - Math.sin(q(t))), 0] }; }), tip = [x0 + end, -P.faceT - 1, z];
    add({ kind: 'use', id: 'fold', title: 'Push the right end of the handle to the left: it comes out. Pull the drawer with it. Push it back, and it lies flat in the front again', done: [...besides(kg), ...slidersOf(kg)], still: shut, move: [link(0, x0), link(1, x0 + w), { pieces: [part(2)], path: arc, turn: 0, noArrow: true }], show: 1, marks: locked ? ['open'] : [], cam: [30, 26],
      zoom: [{ at: [(x0 - l + tip[0] + 28) / 2, -P.faceT - 10, z], span: Math.max(150, tip[0] + 40 - x0 + l), cam: [24, 34], arrow: { from: add3(tip, [24, 0, 0]), to: add3(tip, [3, 0, 0]) } }] });
  }
  // a thin drawer's stop: a pad on each side. Its flaps: one under every pencil
  const kt = d.last(x => x.type === 'thin' && x.slides === 'simple'), held1 = kt >= 0 && d.list[kt].stop, pt5 = kt >= 0 ? P.pads[kt] : [], away = held1 ? pt5[0] : P.gd + P.backT;
  const squeeze = v => { const t = [v < 0 ? pt5[2] : P.gw - pt5[2], pt5[1] - away, pt5[3]]; return { at: add3(t, [0, 0, 5]), span: 80, cam: [v * 32, 34], arrow: { from: add3(t, [v * 26, 0, -2.5]), to: add3(t, [v * 2, 0, -2.5]), n: 1 } }; };
  loose(kt, 'out_thin', held1 ? `A ${d.list[kt].low ? 'low' : 'thin'} drawer without sliders stops before it falls out. Squeeze the pads on its two sides, just in front of the cabinet, to take it out` : 'A thin drawer without sliders slides right out: hold it with both hands', away, held1 ? { zoom: [squeeze(-1), squeeze(1)], until: ['squeeze', 'out'] } : {});
  const kf = d.value('one_layer_keys') && d.value('one_layer_groove') === 'round' ? d.last(x => x.type === 'thin' && x.lane === 'pencils') : -1;
  if (kf >= 0) { const p = P.pads[kf], by = d.list[kf].stop ? p[0] : P.gd * 0.6, t = [P.cx, p[5] + p[6] / 2 - by, p[4]]; loose(kf, 'flaps', 'To take a pencil, open the drawer and push up the flap under its front end from below', by, { zoom: [{ at: add3(t, [0, 0, 4]), span: 80, cam: [24, 40], arrow: { from: add3(t, [0, 0, -26]), to: add3(t, [0, 0, 6]) } }] }); }
  // any other simple drawer: the same pads, further down on its sides
  const stops = d.value('simple_stop'), at = bare >= 0 ? P.pads[bare] : [], by = stops ? at[0] : P.gd + P.backT, hands = d.value('grid_width') > 2 ? 'with both hands' : 'with one hand';
  const pad = v => { const t = [v < 0 ? at[2] : P.gw - at[2], at[1] - by, at[3]]; return { at: add3(t, [0, 0, 5]), span: 80, cam: [v * 32, 24], arrow: { from: add3(t, [v * 26, 0, 0]), to: add3(t, [v * 2, 0, 0]), n: 1 } }; };
  loose(bare, 'out_simple', stops ? `A drawer without sliders stops before it falls out. Squeeze the pads on its two sides ${hands}, just in front of the cabinet, and pull it out` : 'A drawer without sliders slides right out: hold it with both hands', by, stops ? { zoom: [pad(-1), pad(1)], until: ['squeeze', 'out'] } : {});

  // after the steps with the cabinet upside down: the sign on the first step that shows it standing. If there is none, a step for it
  { const i = S.findLastIndex(s => /^(back|lock_up|lock_cover)$/.test(s.id) && s.turned === 'over'), up = i < 0 ? null : S.slice(i + 1).find(s => s.kind === 'build' && !s.turned && [...s.done, ...s.move.flatMap(m => m.pieces)].some(p => p.mesh === 'cabinet_top'));
    if (up) up.marks = ['over', ...up.marks]; else if (i >= 0) S.splice(i + 1, 0, { ...S[i], id: 'stand_up', until: [], title: 'Turn the cabinet up again', turned: '', done: [], still: cab(true), move: [], zoom: [], marks: ['over'], parts: [], cam: [32, 26] }); }
  numbered(S); S.forEach(s => { for (const p of s.parts) p.name = p.name || plain(d.plan[p.i].name); });
  // different parts with the same name: with what tells them apart, as in the print file
  { const twins = new Map(); d.plan.forEach((e, i) => { const n = plain(e.name); twins.set(n, (twins.get(n) || 0) + 1); }); for (const s of S) for (const p of s.parts) if (p.more === undefined && p.i >= 0 && twins.get(p.name) > 1 && !/^(labels|handles)/.test(d.plan[p.i].part)) p.more = (/\(([^()]*)\)$/.exec(d.plan[p.i].name.replace(/ \+ .*$/, '')) || [])[1]; }
  // (the picture of what comes of it. A drawer that is made before there is a cabinet stands alone, with its bins)
  const lone = w && !there.length && !w.show.some(s => /^(frame|ring|base)$/.test(s)) ? mk[0] ?? w.bins : undefined, alone = lone === undefined ? null : [...Q.drawer(lone), ...(w.bins === lone ? binPieces(lone) : [])];
  return { steps: S, whole: alone || all(false), ...(alone ? { size: (b => b[1].map((v, i) => v - b[0][i]))(Q.box(alone)) } : {}), pieces: Q, MV, lock: locked ? { spring, bar: barAt, frame: portalAt, snap, cover, open: L[2], seat: spring ? L[2] : L[1], low: Q.moved(portal, [0, 0, (spring ? rise(L[2]) : 0) - MV.park]) } : null, inventory: inventory(d, Q, S), tools: carry && /screw/i.test(d.value('carry_handle_pin')), box: Q.box(all(false)) };
}
// the numbers of the steps
function numbered(S) { S.forEach((s, i) => { s.no = s.kind === 'build' ? i + 1 : 0; }); }
// a box as a mesh (the table)
function slab(a, b) {
  const p = [], n = [], ix = []; for (let ax = 0; ax < 3; ax++) for (const s of [0, 1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, at = p.length / 3; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const q = [0, 0, 0], m = [0, 0, 0, 0]; q[ax] = s ? b[ax] : a[ax]; q[u] = i ? b[u] : a[u]; q[v] = j ? b[v] : a[v]; m[ax] = s ? 127 : -127; p.push(...q); n.push(...m); } ix.push(...(s ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map(i => i + at)); }
  return { position: Float32Array.from(p), normal: Int8Array.from(n), index: Uint16Array.from(ix), box: [[...a], [...b]] };
}
// bins for a drawer somebody has: their labels, and where each of them stands
function ownSteps(d, kit) {
  const Q = pieces(d, kit), L = d.list[0].things, isLabel = e => /^bin_labels/.test(e.part), alike = (a, b) => root.Things.groups([[0, [a, b]]]).length === 1, S = [], add = s => S.push({ kind: 'build', times: 0, done: [], still: [], move: [], zoom: [], marks: [], cam: [24, 46], show: 0, turned: '', ...s, parts: s.parts.filter(Boolean) });
  const at = (b, n = 'bin') => { const q = L[b.i], p = L[b.of[1]], m = `${n}@${b.of.join('.')}`; return kit.mesh.has(m) ? Q.make(m, n === 'bin' ? 'bins' : 'labels', [(q[1] - p[1]) * 42, (q[2] - p[2]) * 42, 0], n === 'bin' ? ownBin(q) : {}) : null; };
  const bins = binsOf(d), tray = { ...Q.make('own_tray', 'bins'), hex: '#c9ab82' }, all = bins.flatMap(b => [at(b), at(b, 'binlabel')]).filter(Boolean), list = n => d.plan.map((e, i) => { if (isLabel(e) !== (n === 'binlabel')) return null; const b = bins.find(b => alike(L[b.i], L[e.over.bin_no])); return b ? { i, n: e.qty, show: at(b, n) } : null; }), labels = binLabel(Q, bins.map(b => [L[b.i][5], at(b), at(b, 'binlabel')]));
  if (labels) add({ ...labels, parts: list('binlabel') });
  if (all.length) add({ id: 'bins', title: 'Put the bins into your drawer: the squares show where each one stands', done: [tray], move: [{ pieces: all, path: [{ t: [0, 0, 75] }, ...FINISHED], turn: 0 }], parts: list('bin') });
  numbered(S); S.forEach(s => { for (const p of s.parts) p.name = p.name || plain(d.plan[p.i].name); });
  const whole = [tray, ...all]; return { steps: S, whole, pieces: Q, inventory: inventory(d, Q, S), tools: false, box: Q.box(whole) };
}
// The labels of loose bins slide in from behind, before the bins stand in the drawer. l: [quarter turns of the bin, its piece, its label's or null]. Shown is the widest label
function binLabel(Q, l) {
  l = l.filter(x => x[2]); if (!l.length) return null; const wide = x => { const b = Q.box([x[2]]); return Math.max(b[1][0] - b[0][0], b[1][1] - b[0][1]); }, x = l.reduce((a, b) => wide(b) > wide(a) ? b : a), a = x[0] * Math.PI / 2, back = [-Math.sin(a) * 30, Math.cos(a) * 30, 0].map(Math.round);
  return { id: 'bin_labels', until: ['click'], title: 'Slide the labels into the bins from behind until they click', times: l.length > 1 ? l.length : 0, done: [x[1]], move: [{ pieces: [x[2]], path: [{ t: back }, ...FINISHED], turn: 0 }], frame: { at: add3(Q.mid([x[2]]), back.map(v => v / 2)), span: Math.max(110, wide(x) * 1.5), cam: [32, 42] }, cam: [32, 42] };
}
// every part once: how many single pieces there are of it and what it looks like. Sets that print as one file (feet, labels, handles, keys) are counted piece by piece.
function inventory(d, Q, S) {
  const o = [];
  for (const s of S) for (const p of s.parts) {
    const label = p.i >= 0 && /^(labels|handles|tpu_feet)/.test(d.plan[p.i].part), e = o.find(x => x.i === p.i && x.name === p.name && (!label || (p.more ? p.more === x.more : x.show.mesh === p.show.mesh)));
    if (e) e.n += p.n; else o.push({ ...p });
  }
  return o;
}
// where a mover is at time t (0 to 1) of its way: { t: shift, r, c }
function pose(path, t) {
  const time = path.map((p, i) => p.at === undefined ? i / (path.length - 1) : p.at); let i = 0;
  while (i < path.length - 2 && t > time[i + 1]) i++;
  const a = path[i], b = path[i + 1] || a, f = time[i + 1] > time[i] ? Math.min(1, Math.max(0, (t - time[i]) / (time[i + 1] - time[i]))) : 1, r = a.r || b.r;
  return { t: a.t.map((v, j) => v + (b.t[j] - v) * f), r: r ? [r[0], r[1], r[2], (a.r ? a.r[3] : 0) * (1 - f) + (b.r ? b.r[3] : 0) * f] : null, c: a.c || b.c || [0, 0, 0] };
}
root.Instructions = { filament, inkOf, design, defsOf, other, meshes, apart, only, build, jobs, steps, pieces, pose, plain, numbered, slab, forget() { last = null; } };
})(window);
