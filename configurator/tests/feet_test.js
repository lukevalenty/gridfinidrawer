// Which feet a design starts with, and that a choice, an old link and an old saved design keep theirs:  node tests/feet_test.js
'use strict';
const fs = require('fs'), path = require('path'), up = f => path.join(__dirname, '..', f);
globalThis.window = globalThis; require('vm').runInThisContext(fs.readFileSync(up('customizer.js'), 'utf8'));
const S = require(up('sharecode.js')), Design = require(up('design.js')), Fit = require(up('fit.js')), Plater = require(up('plater.js')), Filaments = require(up('filaments.js')), Paint = require(up('paint.js'));
const defs = Customizer.parse(JSON.parse(fs.readFileSync(up('scad.json'))).files, 'gridfinidrawer.scad').params, D = Design(defs);
const wrong = [], has = (got, want, text) => { if (got !== want) wrong.push(`${text}: ${got} instead of ${want}`); };
const state = (bed, params = {}) => ({ params, paint: { body: {}, text: {}, use: {}, piece: {} }, preset: 'workshop', use: 'workshop', load: 'medium', bed, join: false, name: '', shelf: 0, chosen: true });
const feet = st => D.look(st)('feet_style') + ' ' + D.look(st)('foot_shape'), MIX = ['h3c', 'h2d', 'h2dp', 'h2c', 'p3c', 'x2d', ...require(up('printers.js')).LIST.filter(p => p.mix).map(p => p.k)];
// (all pairs would take minutes: every printer once with itself and two others, and all pairs of a few)
const ALL = Object.keys(Fit.BEDS), FEW = [...ALL.filter(b => !Filaments.other(b)), 'coreone', 'xl5', 'k2plus', 'u1', 'ender3', 'kobras1'];
for (const bed of ALL) {
  const st = state(bed), lim = Fit.limits(Fit.BEDS[bed], D.look(st)), small = { grid_width: Math.min(3, lim.width), grid_depth: Math.min(3, lim.depth) };
  has(feet(state(bed, small)), MIX.includes(bed) ? 'printed L' : 'solid L', `new design, ${bed}`);
  for (const other of FEW.includes(bed) ? FEW : [bed, 'h3c', 'ender3']) {
    for (const v of ['solid', 'push_in']) has(feet(D.read(D.write(state(bed, { ...small, feet_style: v })), other)), v + ' L', `chosen ${v}, from ${bed} to ${other}`);
    for (const v of ['solid', 'push_in', 'printed']) if (other === bed) has(feet(D.read(S.decode(S.encode(D.forLink(state(bed, { ...small, feet_style: v }), ''))))), v + ' L', `new link with ${v}, ${bed}`);
    has(feet(D.read(D.write(state(bed, small)), other)).split(' ')[0], MIX.includes(other) ? 'printed' : 'solid', `nothing chosen, from ${bed} to ${other}`);
    has(D.look(D.read(D.write(state(bed, { ...small, feet: false })), other))('feet'), false, `no feet, from ${bed} to ${other}`);
    // a link from before: what its printer, or the one it is opened for, started with then
    const then = b => b === 'h3c' ? { feet_style: 'printed', foot_shape: 'L' } : { feet_style: 'push_in', foot_shape: 'round' }, o = D.forLink(state(bed, small), '');
    const link = S.encode({ ...o, defaults: 5, auto: { ...o.auto, ...then(bed) } });
    has(feet(D.read(S.decode(link), other)), Object.values(then(other)).join(' '), `old link from ${bed} opened for ${other}`);
    if (other === bed) { has(feet(D.read(S.decode(link))), Object.values(then(bed)).join(' '), `old link, ${bed}`); const old = { params: small, bed, chosen: true, paint: st.paint }; has(feet(D.read(old)), Object.values(then(bed)).join(' '), `saved design without a version, ${bed}`); }
  }
  // no TPU anywhere with solid feet or none
  for (const p of [{ feet_style: 'solid' }, { feet: false }]) { const s2 = state(bed, { ...small, ...p }), look = D.look(s2), all = Object.fromEntries(defs.map(d => [d.name, look(d.name)]));
    const plan = Plater.partsPlan(all, { bed, paint: s2.paint }); if (/tpu|feet|foot/i.test(JSON.stringify(plan.map(e => [e.part, e.name, e.tpu || '', (e.subs || []).map(x => x.part)])))) wrong.push(`${bed}: feet of rubber in the list of parts with ${JSON.stringify(p)}`); }
}
// stacking on any cabinet of its size: a choice, off for everybody who did not make it, and links keep it
{ const st = state('h3c', { grid_width: 5 }), any = x => D.look(x)('stack_any'), sent = x => D.read(S.decode(S.encode(D.forLink(x, ''))));
  has(any(st), false, 'new design, stacks on any'); has(any(sent(st)), false, 'its link'); has(any(D.read({ params: { grid_width: 5 }, bed: 'h3c', chosen: true })), false, 'saved design without a version');
  const on = state('h3c', { grid_width: 5, stack_any: true }); has(any(sent(on)), true, 'link of one that does'); }
// too wide for both nozzles
has(feet(state('h2c', { grid_width: 7, grid_depth: 7 })), 'solid L', '7 x 7 on the H2C'); has(feet(state('h3c', { grid_width: 7, grid_depth: 7 })), 'printed L', '7 x 7 on the H3C');
// a file with the bottoms of two cabinets, only the second one with feet printed into it
{ const box = { size: [40, 40, 5], V: new Float32Array([0, 0, 0, 40, 0, 0, 0, 40, 0, 0, 0, 5]), T: new Uint32Array([0, 2, 1, 0, 1, 3, 1, 2, 3, 0, 3, 2]) }, bottom = subs => ({ part: 'cabinet_bottom', name: 'CABINET BOTTOM', qty: 1, ...(subs ? { subs } : {}) }), inFeet = { part: 'cabinet_bottom_feet', name: 'Feet' };
  for (const [what, first] of [['solid feet', undefined], ['solid feet and names in a color', [{ part: 'cabinet_bottom_jmarks', name: 'Names' }]]]) {
    let said = ''; try { const L = Plater.layout([bottom(first), bottom([inFeet])], [{ ...box, subs: first ? [box] : [] }, { ...box, subs: [box] }], Fit.BEDS.h3c, { bed: 'h3c', paint: {} }), no = L.filaments.findIndex(f => f.family === 'TPU') + 1; said = (/the panel in filament (\d+) and the feet in filament (\d+) \(/.exec(L.notes) || []).slice(1).join() === `1,${no}` && no > 0 ? 'right' : L.notes; } catch (e) { said = String(e); }
    has(said, 'right', `one cabinet with ${what}, one with feet printed in: the notes in the file`); } }
// rubber that needs a hotend the printer does not come with: the page says so, and names one that prints with the usual one
for (const bed of ALL.filter(b => !Filaments.other(b))) { const b = Fit.BEDS[bed], P = JSON.parse(fs.readFileSync(up(`profiles/${b.profile || bed}.json`))), goes = type => ((P.filaments[type] || {}).filament_extruder_variant || P.filaments.GFA00.filament_extruder_variant).some(k => P.base.default_nozzle_volume_type.some(n => k.endsWith(' ' + n)));
  for (const t of Filaments.typesFor(bed, true)) { const c = Filaments.colorsOf(t.id)[0].code, note = Paint.hotendNote(c, bed), other = /choose (.*) for the feet/.exec(note); if (goes(t.id) !== !note || (note && !goes(Filaments.typesFor(bed, true).find(x => x.name === other[1]).id))) wrong.push(`${bed}, ${t.name}: “${note}”`); } }
// the feet of a new design start with such a kind; a design from before, a link or a saved one, keeps what it had, also after it is written again
for (const [bed, old, now] of [['h2d', 'TPU 85A', 'TPU 90A'], ['h2dp', 'TPU 85A', 'TPU 90A'], ['p3c', 'TPU 75A', 'TPU 85A'], ['h3c', 'TPU 75A', 'TPU 75A'], ['h2c', 'TPU 90A', 'TPU 90A'], ['x2d', 'TPU 90A', 'TPU 90A']]) {
  const kind = st => Filaments.get(Paint.groupFilament(st.paint, 'feet', 'body', st.bed)), sent = st => D.read(S.decode(S.encode(D.forLink(st, '')))), short = st => D.read(require(up('linkmodel.js')).take(require(up('linkmodel.js')).encode(D.forLink(st, ''))).design), st = state(bed), then = { ...D.forLink(st, ''), defaults: 18 };
  has(Paint.hotendNote(Paint.groupFilament({}, 'feet', 'body', bed), bed), '', `new design, ${bed}: hotend`);
  for (const [what, x, want] of [['new design', st, now], ['its link', sent(st), now], ['its short link', short(st), now], ['saved', D.read(D.write(st)), now], ['link from before', D.read(S.decode(S.encode(then))), old], ['saved before', D.read({ ...D.write(st), defaults: 18 }), old], ['saved without a version', D.read({ params: {}, bed, chosen: true, paint: { body: {} } }), old], ['link from before, sent on', short(sent(D.read(S.decode(S.encode(then))))), old]]) has(`${kind(x).typeName} ${kind(x).name}`, want + ' Black', `${what}, ${bed}: feet`);
  const red = Filaments.nearest('#e4002b', [Filaments.typesFor(bed, true)[0].id]).code; has(D.read(S.decode(S.encode({ ...then, paint: { ...st.paint, body: { feet: red } } }))).paint.body.feet, red, `link from before with a color for the feet, ${bed}`);
}
// two nozzles: rubber printed into a part has one for itself, on every other plate Bambu Studio chooses
{ const box = (w, x = 0) => ({ size: [w, 40, 5], V: new Float32Array([x, 0, 0, w, 0, 0, 0, 40, 0, 0, 0, 5]), T: new Uint32Array([0, 2, 1, 0, 1, 3, 1, 2, 3, 0, 3, 2]), subs: [] }), plan = [{ part: 'cabinet_bottom', name: 'CABINET BOTTOM', qty: 1, subs: [{ part: 'cabinet_bottom_jmarks', name: 'Words' }, { part: 'cabinet_bottom_feet', name: 'Feet' }] }, { part: 'slider_left', name: 'LEFT SLIDER', qty: 1, subs: [{ part: 'slider_left_names', name: 'Words' }] }];
  for (const [bed, soft] of [['h2d', 2], ['h2dp', 2], ['h2c', 'flush'], ['x2d', 1], ['h3c', 0], ['p3c', 0]]) { const L = Plater.layout(plan, [{ ...box(200), subs: [box(20), box(20)] }, { ...box(100), subs: [box(20)] }], Fit.BEDS[bed], { bed, paint: {}, profile: JSON.parse(fs.readFileSync(up(`profiles/${bed}.json`))) }), cfg = Plater.build3MF(L.spec)['Metadata/model_settings.config'];
    const want = L.filaments.map(f => f.family === 'TPU' ? soft : 3 - soft).join(' '), got = cfg.split('<plate>').slice(1).map(p => [/filament_map_mode" value="([^"]*)/.exec(p)[1], /filament_maps" value="([^"]*)/.exec(p)[1]]), at = L.plates.findIndex(p => /TPU/.test(p.material)); got.forEach((g, i) => has(g.join(' '), i === at && soft > 0 ? 'Manual ' + want : `Auto For ${i === at && soft ? 'Flush' : 'Match'} ${L.filaments.map(() => 1).join(' ')}`, `${bed}, plate ${i + 1}: nozzles`)); } }
// a bottom that leaves no room for the prime tower: it is off, and the page says so, also when nothing else in the file wants it
{ const box = w => ({ size: [w, w, 9], V: new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0, -1, -1, 9].map((v, i) => i % 3 < 2 ? v * w / 2 : v)), T: new Uint32Array([0, 2, 1, 1, 2, 3, 0, 1, 4, 1, 3, 4, 3, 2, 4, 2, 0, 4]), subs: [] }), plan = [{ part: 'cabinet_bottom', name: 'CABINET BOTTOM', qty: 1, subs: [{ part: 'cabinet_bottom_feet', name: 'Feet' }] }];
  for (const bed of ['x2d', 'p3c']) for (const [w, room] of [[120, true], [225, false]]) { const L = Plater.layout(plan, [{ ...box(w), subs: [box(20)] }], Fit.BEDS[bed], { bed, paint: {}, profile: JSON.parse(fs.readFileSync(up(`profiles/${bed}.json`))) }), on = L.spec.project.enable_prime_tower !== '0'; has(on, room, `prime tower beside ${w} mm on the ${bed}`); has(/^(.* )?Plate 1 has no room for the prime tower/.test(L.tip), !room, `what it says: ${L.tip}`); } }
if (wrong.length) { console.error('FEET:\n  ' + wrong.slice(0, 20).join('\n  ')); process.exit(1); }
console.log(`Feet: printed in for ${MIX.join(', ')}; solid for the others; choices, old links and saved designs keep theirs.`);
