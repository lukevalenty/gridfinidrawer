// What has been test-printed and what has not: the one place that says so. The badges on the page, the note before printing, the printed
// instructions and the problem report all read this table. When a print comes out well, change its status here and nothing else.
//   status   'tested' | 'experimental'
//   why      one short sentence for the person who picks it
//   wait     a test print failed and something better is being made: one sentence that says so and advises to wait. Shown where it is chosen, before printing, and on the instructions
//   used(d)  is it in this design? d: { get(setting), drawers (drawers.js), join (joining keys are wanted), st (the whole design, where its colors matter) }. Only needed for what can become experimental
// Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Drawers = node ? require('./drawers.js') : root.Drawers;
const tones = (...a) => (node ? require('./paint.js') : root.Paint).tones(...a);
const NOTE = 'Not test-printed yet. It may need changes.';
const any = f => d => d.drawers.some(x => f(x, d)), lockNew = x => x.type !== 'bins', locked = d => (d.get('drawer_lock') || 'none') !== 'none';
const FEATURES = {
  cover_latch: { name: 'Cover latches', status: 'experimental', why: 'They came loose in our test print.', used: d => (d.get('drawer_covers') || []).includes('sliding') },
  front_pins: { name: 'Front pins', status: 'tested', used: any(x => Drawers.pins(x)) },
  solid_joints: { name: 'Solid joints', status: 'experimental', why: 'Solid plastic holds every part. A drawer closes with a click, and the back, which goes on last, locks the cabinet. Printed and good: a small cabinet, 1 wide and 2 deep, and drawers 2 and 4 wide with the pins that hold their fronts. A whole cabinet is not printed yet.', used: d => !d.get('only_bins') },
  sliders: { name: 'Sliders with unlock levers', status: 'tested' },
  labels: { name: 'Click-in labels', status: 'tested' },
  lock: { name: 'Lock on drawers with sliders', status: 'tested', why: 'Its finger is new: the same as on drawers without sliders, where it is test-printed.', used: d => locked(d) && d.drawers.some(x => !lockNew(x) && !x.made) },
  simple_lock: { name: 'Lock on simple drawers', status: 'tested' },
  spring_lock: { name: 'Lock with a lock spring', status: 'experimental', why: 'Printed 3 and 5 wide and good, the lock cover 5 wide. Other widths are made the same way, but not printed yet.', used: d => locked(d) && d.get('lock_type') === 'spring' },
  carry_handle: { name: 'Carry handle with the printed pin', status: 'tested' },
  printed_feet: { name: 'Rubber feet printed with the bottom', status: 'tested' },
  handle: { name: 'Handle on the drawer front', status: 'tested' },
  fold_out: { name: 'Fold-out handle', status: 'tested' },
  low_floors: { name: 'Low drawer floors for light things', status: 'tested' },
  thin: { name: 'Thin pencil drawers, with and without sliders', status: 'tested' },

  other_printers: { name: 'Printers of other makers', status: 'experimental', why: 'The project has printed on Bambu Lab printers only. Print one drawer first, and tell us how it went.', used: d => !!d.other },
  solid_feet: { name: 'Solid feet', status: 'experimental', why: NOTE, used: d => !!d.get('feet') && d.get('feet_style') === 'solid' },
  push_feet: { name: 'Rubber feet that you push in', status: 'experimental', why: NOTE, used: d => !!d.get('feet') && d.get('feet_style') === 'push_in' },
  stack_any: { name: 'Stacks on any cabinet of its size', status: 'experimental', why: NOTE, used: d => !!d.get('stack_any') && d.get('grid_width') >= 4 && d.get('grid_depth') >= 2 },
  closed_edge: { name: 'Closed front edge', status: 'experimental', why: NOTE, used: d => !!d.get('bottom_edge_closed') && d.get('grid_width') >= 4 && d.get('grid_depth') >= 2 && (!!d.get('stack_any') || locked(d)) },
  narrow_fronts: { name: 'Narrower fronts', status: 'experimental', why: NOTE, used: d => d.get('front_side_gap') > 0 },
  back_code: { name: 'Address and QR code on the back', status: 'tested', why: NOTE, used: d => ['code', 'link'].includes(d.get('back_code')) },
  thin_lanes: { name: 'Thin drawers for pens and markers', status: 'experimental', why: 'Only thin drawers for pencils have been printed.', used: any(x => x.type === 'thin' && !x.low && x.lane !== 'pencils') },
  slim: { name: 'Slim drawers, 24 mm high', status: 'tested', why: NOTE, used: any(x => x.type === 'slim' && !x.low) },
  low: { name: 'Low drawers with sliders, for bins of 2 or 3 units', status: 'tested', why: NOTE, used: any(x => !!x.low && x.type === 'slim') },
  low_simple: { name: 'Low drawers without sliders, for bins of 2 or 3 units', status: 'tested', why: NOTE, used: any(x => !!x.low && x.type === 'thin') },
  low_flat: { name: 'Low drawers with a flat bottom or compartments', status: 'tested', why: NOTE, used: any(x => !!x.low && x.bottom !== 'gridfinity') },
  thin_lock: { name: 'Lock on thin, slim or low drawers', status: 'tested', why: 'The lock has only been printed with ordinary drawers without sliders.', used: d => locked(d) && d.drawers.some(lockNew) },
  body_front: { name: 'Simple drawers as body and front', status: 'tested', why: NOTE, used: any(x => x.made === 'body_front') },
  squeeze_clips: { name: 'Squeeze pads on simple drawers', status: 'tested', why: NOTE, used: any((x, d) => x.type === 'bins' && !!x.made && !!d.get('simple_stop')) },
  one_piece_fold: { name: 'Fold-out handle on one-piece drawers', status: 'tested', why: NOTE, used: any(x => x.made === 'one_piece' && x.pull === 'flip_pull') },
  drawer_colors: { name: 'Multicolored one-piece drawers', status: 'experimental', why: NOTE, used: d => !!d.st && tones(d.st.paint || {}, d.drawers, d.get, d.st.bed).length > 0 },
  one_piece: { name: 'Simple drawers all in one piece', status: 'tested', why: NOTE, used: any(x => x.made === 'one_piece') },
  thin_button: { name: 'Push-button handle on thin drawers', status: 'experimental', why: NOTE, used: any((x, d) => x.type === 'thin' && d.get('one_layer_pull') === 'push_button' && d.get('grid_width') >= 4) },
  thin_grip: { name: 'Middle grip on thin drawers', status: 'experimental', why: NOTE, used: any((x, d) => x.type === 'thin' && d.get('one_layer_pull') === 'push_button' && d.get('grid_width') < 4) },
  thin_fold: { name: 'Folding handle on thin drawers', status: 'experimental', why: 'The handle has been printed and works well, but not yet on a whole drawer.', used: any(x => !!x.fold) },
  thin_stop: { name: 'Stop on thin and low drawers without sliders', status: 'tested', why: NOTE, used: any(x => x.stop) },
  thin_keys: { name: 'Flaps to lift the pencils', status: 'experimental', why: NOTE, used: any((x, d) => x.type === 'thin' && x.lane === 'pencils' && !!d.get('one_layer_keys') && d.get('one_layer_groove') === 'round') },
  sliding_cover: { name: 'Sliding cover', status: 'experimental', why: 'Better wait with printing it: new latches are being made.',
    wait: 'The latches of the sliding cover came loose in our test. New ones are being made, so better wait with printing a sliding cover.', used: any(x => !!x.cover) },
  flat: { name: 'Flat bottom', status: 'experimental', why: NOTE, used: any(x => x.type === 'bins' && x.bottom === 'flat') },
  lanes: { name: 'Pencil and pen lanes in ordinary drawers', status: 'experimental', why: NOTE, used: any(x => x.type === 'bins' && !!x.lane) },
  dividers: { name: 'Compartments', status: 'experimental', why: NOTE, used: any(x => x.type === 'bins' && x.bottom === 'dividers') },
  flush_covers: { name: 'Drawer bottoms as covers', status: 'tested', used: d => !!d.get('covered_drawers') && d.drawers.some(x => x.type === 'bins' && !x.made) },
  bins: { name: 'Bins for household things', status: 'experimental', why: NOTE, used: d => d.get('only_bins') ? (d.get('own_drawer_things') || []).length > 0 : d.drawers.some(x => x.things.length && x.bottom === 'gridfinity') },
  bins_fixed: { name: 'Bins built into a drawer', status: 'experimental', why: NOTE, used: any((x, d) => !d.get('only_bins') && x.bottom === 'things') },
  floor_base: { name: 'Floor base', status: 'tested', why: NOTE, used: d => !!Drawers.BASES[d.get('floor_base')] },
  join: { name: 'Keys to join cabinets', status: 'experimental', why: NOTE, used: d => !!d.join },
  place_words: { name: 'Numbers that say where each part goes', status: 'tested', why: NOTE, used: d => !!d.get('assembly_marks') && (d.drawers.length > 1 || d.many) },
  metal_pin: { name: 'Screw, rod or filament as the hinge pin of the carry handle', status: 'experimental', why: 'Only the printed pin has been tested.', used: d => !!d.get('carry_handle') && d.get('carry_handle_pin') !== 'printed dowel' },
};
const is = k => !!FEATURES[k] && FEATURES[k].status === 'experimental';
// the experimental things in a design: [{ k, name, why }]
function used(get, join, other, st) {      // other: the name of the printer, if it is another maker's; st: the design, for its colors
  const d = { get, join, other, st, drawers: Drawers.list(get), many: !node && !!root.Project && !!root.Project.now && root.Project.cabs().length > 1 };
  return Object.entries(FEATURES).filter(([k, f]) => is(k) && (k === 'bins' || k === 'other_printers' || !get('only_bins')) && f.used(d)).map(([k, f]) => ({ k, name: k === 'other_printers' ? `Printing on the ${other}` : f.name, why: f.why, ...(f.wait ? { wait: f.wait } : {}) }));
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
// the printers of other makers in use: the chosen one, and those in the print plan
const other = () => { const s = root.gfd.state, l = [...new Set([...(s.chosen ? [s.bed] : []), ...(root.PrintPlan ? root.PrintPlan.beds : [])])].map(k => root.Printers.get(k)).filter(Boolean).map(p => p.own ? 'printer you described' : `${p.b} ${p.n}`); return l.length > 2 ? `${l[0]} and ${l.length - 1} others` : l.join(' and the '); };
// (printing a whole project: of all its cabinets, desk.js)
const now = () => { const l = root.gfd.hooks.gets && root.gfd.hooks.gets(); if (!l) return used(root.gfd.value, root.gfd.joined(), other(), root.gfd.state); const all = l.flatMap(get => used(get, true, other())); return all.filter((x, i) => all.findIndex(y => y.k === x.k) === i); };
// the settings of a drawer. L: all drawers; look: the places of the ones the settings below the cabinet speak of; ks: of all that are picked
api.drawers = (L, look, ks) => {
  const type = look.some(k => L[k].type === 'bins') ? 'bins' : L[look[0]].type;
  const low = look.every(k => L[k].low), flat = v => low && (v === 'flat' || v === 'dividers') ? 'low_flat' : bottomIs(type, v);
  for (const [id, f] of [['bkinds', v => is(flat(v))], ['lanekinds', v => is(bottomIs(type, v))], ['buildseg', is], ['thinpullseg', v => v === 'folding' ? is('thin_fold') : v === 'push_button' && is(root.gfd.value('grid_width') < 4 ? 'thin_grip' : 'thin_button')]])
    for (const b of $(id).children) badge(b, f(b.dataset.v));
  for (const [id, k] of [['keysbox', 'thin_keys'], ['thinstopbox', 'thin_stop'], ['coverbox', 'sliding_cover']]) badge($(id).querySelector('.t'), is(k));
  const keys = new Set(used(root.gfd.value, false, '', root.gfd.state).filter(x => x.k !== 'thin_lock' && x.k !== 'lock').map(x => x.k)), mine = Object.keys(FEATURES).filter(k => keys.has(k) && !FEATURES[k].used({ get: root.gfd.value, drawers: [] }) && ks.some(i => k === 'drawer_colors' ? tones(root.gfd.state.paint, L, root.gfd.value, root.gfd.state.bed).some(t => t.n === i) : FEATURES[k].used({ get: root.gfd.value, drawers: [L[i]] })));
  $('xpdrawers').replaceChildren(...(mine.length ? [make('small', 'xp', 'Experimental'), ' ', mine.map(k => `${FEATURES[k].name}. ${FEATURES[k].why}`).join(' ')] : []));
};
// the settings of a cabinet: the box of one extra. note: where its text stands
api.extra = (p, box, note, on) => {
  if (!['drawer_lock', 'covered_drawers', ''].includes(p)) return;
  // (the lock: what it would be on these drawers, on or off)
  const d = { get: n => n === 'drawer_lock' ? 'blade' : n === 'covered_drawers' ? true : root.gfd.value(n), drawers: root.gfd.drawers() }, ks = p === '' ? ['join'] : p === 'covered_drawers' ? ['flush_covers'].filter(k => FEATURES[k].used(d)) : ['spring_lock', 'lock', 'thin_lock'].filter(k => FEATURES[k].used(d)), k = ks.find(is);
  badge(box, !!k); if (k && on) note.textContent += ' ' + FEATURES[k].why;
};
// the settings of a cabinet: the kinds of feet
api.back = on => { badge($('h-backcode').parentElement, is('back_code')); if (on && is('back_code')) $('backcodenote').textContent += ' ' + NOTE; };
api.floor = (button, on) => { badge(button, is('floor_base')); if (on && is('floor_base')) $('standnote').textContent += ' ' + NOTE; };
api.stack = on => { badge($('stackbox').querySelector('.t'), is('stack_any')); if (on && is('stack_any')) $('stacknote').textContent += ' ' + NOTE; };
api.feet = (buttons, now) => { const F = { solid: 'solid_feet', push_in: 'push_feet' }; for (const b of buttons) badge(b, !!F[b.dataset.v] && is(F[b.dataset.v])); if (is(F[now] || '')) $('feetnote').textContent += ' ' + NOTE; };
// everywhere: the one note that lists them all, before printing and on the instructions
api.text = () => { const l = now(); const many = l.length > 1; return !l.length ? null : { lead: l.some(x => x.k === 'other_printers') ? 'New, please try it first:' : many ? 'This design uses experimental parts:' : 'This design uses an experimental part:', names: l.map(x => x.name), tail: l.some(x => x.k === 'other_printers') ? (root.PrintPlan && root.PrintPlan.beds.length ? root.PrintPlan.steps ? 'Print the first drawer and put it together before you print the rest:' : 'Tap One drawer at a time, and print the first drawer before the rest:' : 'Print one drawer first:') + ' it shows whether the joints fit on your printer. Then tell us how it went.' : many ? 'They are not fully test-printed yet and may need changes.' : NOTE, tell: l.some(x => x.k === 'other_printers'), wait: l.flatMap(x => x.wait || []).join(' ') }; };
function note(el) {
  const t = api.text(), key = JSON.stringify(t); if (el.dataset.key === key) return; el.dataset.key = key; el.hidden = !t; el.replaceChildren(); if (!t) return;
  const ul = make('ul'); ul.append(...t.names.map(n => make('li', '', n))); if (t.wait) el.append(make('p', 'xpwait', t.wait)); el.append(make('b', '', t.lead), ul, make('span', '', t.tail));
  if (t.tell) { const b = make('button', 'linkish', 'Tell us how it went'); b.type = 'button'; b.dataset.report = 'printed'; el.append(make('br'), b); }
}
api.notes = () => { for (const el of document.querySelectorAll('.xpnote')) note(el); };
// All settings: options of a list that are experimental say so
api.settings = () => { const s = $('p-carry_handle_pin'); if (s && is('metal_pin')) for (const o of s.options) if (o.value !== 'printed dowel' && !/experimental/.test(o.textContent)) o.textContent += ' (experimental)'; };
})(typeof self !== 'undefined' ? self : this);
