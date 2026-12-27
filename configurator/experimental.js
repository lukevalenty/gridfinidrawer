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
  low_simple: { name: 'Low drawers without sliders, for bins of 2 or 3 units', status: 'experimental', why: 'Not printed yet. The way they slide is that of the thin drawers, which are printed and work well.', used: any(x => !!x.low && x.type === 'thin') },
  thin_lock: { name: 'Drawer lock with thin, slim or low drawers', status: 'experimental', why: 'The lock has only been printed with ordinary drawers.', used: d => locked(d) && d.drawers.some(x => x.type !== 'bins') },
  body_front: { name: 'Simple drawers as body and front', status: 'tested', why: NOTE, used: any(x => x.made === 'body_front') },
  firm_buttons: { name: 'Firmer release buttons on simple drawers', status: 'experimental', why: 'The buttons work well in a test print. The new guides beside them have not been printed yet.', used: any((x, d) => x.type === 'bins' && (x.made === 'body_front' || x.made === 'one_piece') && !!d.get('simple_stop') && d.get('simple_release') !== 'squeeze') },
  squeeze_clips: { name: 'Squeeze pads on simple drawers', status: 'experimental', why: 'Thin drawers have them and they work well there. On taller drawers they have not been printed yet.', used: any((x, d) => x.type === 'bins' && (x.made === 'body_front' || x.made === 'one_piece') && !!d.get('simple_stop') && d.get('simple_release') === 'squeeze') },
  one_piece: { name: 'Simple drawers all in one piece', status: 'experimental', why: NOTE, used: any(x => x.made === 'one_piece') },
  parts: { name: 'Simple drawers made of five parts', status: 'experimental', why: NOTE, used: any(x => x.made === 'parts') },
  thin_button: { name: 'Push-button handle on thin drawers', status: 'experimental', why: NOTE, used: any((x, d) => x.type === 'thin' && d.get('one_layer_pull') === 'push_button' && d.get('grid_width') >= 4) },
  thin_grip: { name: 'Middle grip on thin drawers', status: 'experimental', why: NOTE, used: any((x, d) => x.type === 'thin' && d.get('one_layer_pull') === 'push_button' && d.get('grid_width') < 4) },
  thin_stop: { name: 'Stop on thin and low drawers without sliders', status: 'tested', why: NOTE, used: any(x => x.stop) },
  thin_keys: { name: 'Flaps to lift the pencils', status: 'experimental', why: NOTE, used: any((x, d) => x.type === 'thin' && x.lane === 'pencils' && !!d.get('one_layer_keys') && d.get('one_layer_groove') === 'round') },
  firm_corners: { name: 'Firmer drawer corners', status: 'tested', why: NOTE, used: any((x, d) => x.type === 'bins' && (!x.made || x.made === 'parts') && !!d.get('firm_corners')) },
  flat: { name: 'Flat bottom', status: 'experimental', why: NOTE, used: any(x => x.type === 'bins' && x.bottom === 'flat') },
  lanes: { name: 'Pencil and pen lanes in ordinary drawers', status: 'experimental', why: NOTE, used: any(x => x.type === 'bins' && !!x.lane) },
  dividers: { name: 'Compartments', status: 'experimental', why: NOTE, used: any(x => x.type === 'bins' && x.bottom === 'dividers') },
  bins: { name: 'Bins for household things', status: 'experimental', why: NOTE, used: d => d.get('only_bins') ? (d.get('own_drawer_things') || []).length > 0 : d.drawers.some(x => x.things.length && x.bottom === 'gridfinity') },
  bins_fixed: { name: 'Bins built into a drawer', status: 'experimental', why: NOTE, used: any((x, d) => !d.get('only_bins') && x.bottom === 'things') },
  floor_base: { name: 'Floor base', status: 'experimental', why: NOTE, used: d => !!Drawers.BASES[d.get('floor_base')] },
  join: { name: 'Keys to join cabinets', status: 'experimental', why: NOTE, used: d => !!d.join },
  metal_pin: { name: 'Screw, rod or filament as the hinge pin of the carry handle', status: 'experimental', why: 'Only the printed pin has been tested.', used: d => !!d.get('carry_handle') && d.get('carry_handle_pin') !== 'printed dowel' },
};
const is = k => !!FEATURES[k] && FEATURES[k].status === 'experimental';
// the experimental things in a design: [{ k, name, why }]
function used(get, join, other) {      // other: the name of the printer, if it is another maker's
  const d = { get, join, other, drawers: Drawers.list(get) };
  return Object.entries(FEATURES).filter(([k, f]) => is(k) && (k === 'bins' || k === 'other_printers' || !get('only_bins')) && f.used(d)).map(([k, f]) => ({ k, name: k === 'other_printers' ? `Printing on the ${other}` : f.name, why: f.why }));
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
const now = () => { const l = root.gfd.hooks.gets && root.gfd.hooks.gets(); if (!l) return used(root.gfd.value, root.gfd.joined(), other()); const all = l.flatMap(get => used(get, true, other())); return all.filter((x, i) => all.findIndex(y => y.k === x.k) === i); };
// Drawers tab. L: all drawers; look: the places of the ones the settings below the cabinet speak of; ks: of all that are picked
api.drawers = (L, look, ks) => {
  const type = look.some(k => L[k].type === 'bins') ? 'bins' : L[look[0]].type;
  for (const [id, f] of [['bkinds', v => is(bottomIs(type, v))], ['lanekinds', v => is(bottomIs(type, v))], ['buildseg', is], ['releaseseg', v => v === 'squeeze' && is('squeeze_clips')], ['thinpullseg', v => v === 'push_button' && is(root.gfd.value('grid_width') < 4 ? 'thin_grip' : 'thin_button')], ['slidecards', v => v === 'simple' && type === 'bins' && Object.keys(Drawers.BUILDS).every(is)]])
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
api.floor = (button, on) => { badge(button, is('floor_base')); if (on && is('floor_base')) $('standnote').textContent += ' ' + NOTE; };
api.stack = on => { badge($('stackbox').querySelector('.t'), is('stack_any')); if (on && is('stack_any')) $('stacknote').textContent += ' ' + NOTE; };
api.feet = (buttons, now) => { const F = { solid: 'solid_feet', push_in: 'push_feet' }; for (const b of buttons) badge(b, !!F[b.dataset.v] && is(F[b.dataset.v])); if (is(F[now] || '')) $('feetnote').textContent += ' ' + NOTE; };
// everywhere: the one note that lists them all, before printing and on the instructions
api.text = () => { const l = now(); const many = l.length > 1; return !l.length ? null : { lead: l.some(x => x.k === 'other_printers') ? 'New, please try it first:' : many ? 'This design uses experimental parts:' : 'This design uses an experimental part:', names: l.map(x => x.name), tail: l.some(x => x.k === 'other_printers') ? (root.PrintPlan && root.PrintPlan.beds.length ? root.PrintPlan.steps ? 'Print the first drawer and put it together before you print the rest:' : 'Tap One drawer at a time, and print the first drawer before the rest:' : 'Print one drawer first:') + ' it shows whether the joints fit on your printer. Then tell us how it went.' : many ? 'They are not test-printed yet and may need changes.' : NOTE, tell: l.some(x => x.k === 'other_printers') }; };
function note(el) {
  const t = api.text(), key = JSON.stringify(t); if (el.dataset.key === key) return; el.dataset.key = key; el.hidden = !t; el.replaceChildren(); if (!t) return;
  const ul = make('ul'); ul.append(...t.names.map(n => make('li', '', n))); el.append(make('b', '', t.lead), ul, make('span', '', t.tail));
  if (t.tell) { const b = make('button', 'linkish', 'Tell us how it went'); b.type = 'button'; b.dataset.report = 'printed'; el.append(make('br'), b); }
}
api.notes = () => { for (const el of document.querySelectorAll('.xpnote')) note(el); };
// All settings: options of a list that are experimental say so
api.settings = () => { const s = $('p-carry_handle_pin'); if (s && is('metal_pin')) for (const o of s.options) if (o.value !== 'printed dowel' && !/experimental/.test(o.textContent)) o.textContent += ' (experimental)'; };
})(typeof self !== 'undefined' ? self : this);
