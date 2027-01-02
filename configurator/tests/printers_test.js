// Printers, filaments and print files of other makers than Bambu Lab:  node tests/printers_test.js
// Every printer: what the page says about it holds together, it makes cabinets, and a file for every slicer it offers has the right plates, parts, colors and presets.
// (Whether a slicer slices the files was tried with OrcaSlicer, Snapmaker Orca and Bambu Studio themselves; see README.md, Which slicer.)
'use strict';
const fs = require('fs'), path = require('path'), up = f => path.join(__dirname, '..', f), json = f => JSON.parse(fs.readFileSync(up('profiles/' + f), 'utf8'));
globalThis.window = globalThis; require('vm').runInThisContext(fs.readFileSync(up('customizer.js'), 'utf8'));
const Printers = require(up('printers.js')), Fit = require(up('fit.js')), Filaments = require(up('filaments.js')), Slicers = require(up('slicers.js')), Share = require(up('sharecode.js')), Plater = require(up('plater.js')), Time = require(up('timemodel.js')), Paint = require(up('paint.js')), Design = require(up('design.js'));
const D = Design(Customizer.parse(JSON.parse(fs.readFileSync(up('scad.json'))).files, 'gridfinidrawer.scad').params);
const wrong = [], ok = (v, t) => { if (!v) wrong.push(t); }, seen = new Set(), generals = { orca: json('orca/general.json'), snapmaker: json('snapmaker/general.json') };
const state = bed => ({ params: {}, paint: { body: {}, text: {}, use: {}, piece: {} }, preset: 'workshop', use: 'workshop', load: 'medium', bed, join: false, name: '', shelf: 0, chosen: true });

// ---- printers
for (const p of Printers.LIST) {
  const t = `${p.b} ${p.n}`, b = Fit.BEDS[p.k];
  ok(/^[a-z][a-z0-9]*$/.test(p.k) && !seen.has(p.k), `${t}: key ${p.k}`); seen.add(p.k);
  ok(Share.BRANDS.some(x => x[1].includes(p.k)), `${t}: not in BRANDS (sharecode.js), so links cannot name it`);
  ok(b && b.w === p.w && b.d === p.d && b.h === p.h && p.w >= 130 && p.d >= 130 && p.h >= 100 && Math.max(p.w, p.d) <= 1050, `${t}: area ${p.w} x ${p.d} x ${p.h}`);
  for (const [x0, y0, x1, y1] of p.no || []) ok(x0 >= 0 && y0 >= 0 && x1 <= p.w && y1 <= p.d && x1 > x0 && y1 > y0 && (x1 - x0) * (y1 - y0) < p.w * p.d / 2, `${t}: area that stays free`);
  if (p.plate) ok(p.plate[0] >= p.w - 0.01 && p.plate[1] >= p.d - 0.01, `${t}: the plate is smaller than its usable area`);
  ok(['hand', 'changer', 'heads'].includes(p.way) && (p.way === 'hand' ? p.places === 1 : p.places > 1 || p.k === 'xl1') && p.most >= p.places, `${t}: colors`); ok(!p.mix || p.way === 'heads', `${t}: hard and soft in one part needs toolheads`);
  const s = Slicers.of(p.k); ok(s.length > 1 && s.every(k => Slicers.V[k]) && s.includes('other'), `${t}: slicers ${p.slicers}`);
  const l = Fit.limits(b, D.look(state(p.k))); ok(l.width >= 2 && l.depth >= 2, `${t}: only ${l.width} x ${l.depth}`);
  const hit = Printers.find(Fit.BEDS, t, 3).map(q => q.k); ok(hit[0] === p.k, `search for “${t}” gives ${hit}`);
  ok(Time.sure(p.k) === false, `${t}: times are estimates`);
}
for (const [q, k] of [['ender 3', 'ender3'], ['Ender-3', 'ender3'], ['k2 plus', 'k2plus'], ['mk4s', 'mk4s'], ['prusa mk4', 'mk4'], ['u1', 'u1'], ['core one', 'coreone'], ['p1s', 'p1s'], ['bambu x1c', 'x1'], ['centauri carbon', 'centauricarbon'], ['kobra s1', 'kobras1']]) ok((Printers.find(Fit.BEDS, q, 1)[0] || {}).k === k, `search for “${q}” gives ${(Printers.find(Fit.BEDS, q, 1)[0] || {}).k}`);
for (const [q, b] of [['anycubik', 'Anycubic'], ['bamboo lab', 'Bambu Lab'], ['crealty', 'Creality'], ['elgoo', 'Elegoo'], ['prussa mk4', 'Prusa']]) ok(!Printers.find(Fit.BEDS, q, 1).length && (Printers.meant(Fit.BEDS, q, 1)[0] || {}).b === b, `“${q}” should offer ${b}`);
// one that somebody describes: any size, and links carry only its size
for (const o of [{ w: 220, d: 220, h: 250, way: 'hand' }, { w: 400, d: 300, h: 400, way: 'changer', places: 8, closed: true }, { w: 270, d: 270, h: 270, way: 'heads', places: 4, mix: true }]) { const k = Printers.ownKey(o), p = Printers.get(k); ok(p && p.w === o.w && p.h === o.h && p.way === o.way && Fit.know(k) && !!p.mix === !!o.mix, `own printer ${k}`); }

// P1 and X1: no part on the edge of the corner they keep free. Bambu Studio does not slice such a plate. (A 4 x 4 cabinet: a drawer's bottom, gap and back beside each other left exactly 18 mm)
{ const S = [[179, 180.3], [50, 182.4], [174.4, 50], [201.1, 55], [100.1, 44.2], [26.3, 168], [186.7, 183.1], [95.5, 128.9], [137, 138.3], [50, 140.4], [132.4, 50], [159.1, 55]]; let seed = 7; const rnd = n => (seed = seed * 16807 % 2147483647) % n;
  const sets = [[0, 2, 3], ...Array.from({ length: 300 }, () => Array.from({ length: 2 + rnd(12) }, () => rnd(S.length)))];
  for (const k of Object.keys(Fit.BEDS).filter(k => Fit.BEDS[k].corner)) { const [cw, cd] = Fit.BEDS[k].corner; let n = 0; for (const l of sets) for (const pl of Plater.packFor(l.map((i, ref) => ({ ref, w: S[i][0], d: S[i][1], qty: 1, h: 8 })), Fit.BEDS[k], {}).plates) for (const s of pl) { const [w, d] = s.rot === 90 ? [...S[l[s.ref]]].reverse() : S[l[s.ref]]; if (s.x - w / 2 < cw + 0.05 && s.y - d / 2 < cd + 0.05) n++; } ok(!n, `${k}: ${n} parts touch the corner that stays free`); } }

// ---- filaments
const codes = new Set();
for (const l of Filaments.LINES) for (const c of l.codes) { const f = Filaments.get(c); ok(!codes.has(c), `${c} twice`); codes.add(c); ok(f && /^#[0-9a-f]{6}$/i.test(f.hex) && f.name && ['PLA', 'PETG', 'ABS', 'TPU'].includes(f.family), `${c}: ${JSON.stringify(f)}`); }
ok(codes.size > 2000, `${codes.size} filaments`);
for (const p of Printers.LIST) for (const g of Paint.GROUPS) { const f = Filaments.get(Paint.groupFilament({}, g.k, 'body', p.k)); ok(f && f.maker, `${p.b} ${p.n}: ${g.k} starts with ${f && f.label}`); }

// every plastic on every printer, one that somebody typed in too: the words on it and a handle of another plastic get a filament that sticks to it
for (const bed of Object.keys(Fit.BEDS)) for (const m of ['PLA', 'PETG', 'ABS', 'ASA', 'TPU']) for (const c of [Filaments.mine(m, '#8a2be2', 'Mine'), Filaments.LINES.find(l => l.maker !== 'any' && l.material === m).codes[0]]) for (const pull of ['10101', Filaments.mine('PETG', '#101010', 'Other'), Filaments.mine('ABS', '#f0f0f0', 'Other')]) {
  const paint = { body: { drawer: c, cabinet: c, pull }, text: { all: '10100' }, use: {}, piece: {} }; for (const [k, w] of [['cabinet_top', 'text'], ['cabinet_top', 'use'], ['drawer_face', 'text'], ['pull', 'body']]) { let f = null; try { f = Filaments.get(Paint.filament(paint, k, w, bed)); } catch (e) { /* said below */ } ok(f && f.family === Filaments.get(c).family, `${m} on the ${bed}: ${k} ${w} is ${f && f.label}`); } }

// ---- print files: four blocks on two plates, one of them with a second color
const box = (w, d, h) => ({ V: new Float32Array([0, 0, 0, w, 0, 0, w, d, 0, 0, d, 0, 0, 0, h, w, 0, h, w, d, h, 0, d, h].map((v, i) => v - [w / 2, d / 2, 0][i % 3])), T: new Uint32Array([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]), size: [w, d, h], centre: [0, 0, 0] });
const L = bed => { const b = Fit.BEDS[bed], f = ['10101', '11101', '10300'].map(c => Filaments.get(Filaments.start(c, bed)));
  return { filaments: f, plates: [{ fil: 1, parts: { A: 2 } }, { fil: 3, parts: { B: 1 } }], towers: [[b.w - 70, 20], [b.w - 70, 20]], noTower: [],
    spec: { title: 't', plates: [{ name: 'one' }, { name: 'two' }], objects: [{ name: 'A', mesh: box(40, 30, 5), extruder: 1, settings: { sparse_infill_density: '100%' }, subs: [{ name: 'A text', mesh: box(10, 5, 1), extruder: 2 }] }, { name: 'B', mesh: box(20, 20, 5), extruder: 3, subs: [] }], instances: [{ obj: 0, plate: 0, x: 40, y: 30, rot: 0 }, { obj: 0, plate: 0, x: 40, y: 80, rot: 0 }, { obj: 1, plate: 1, x: 50, y: 50, rot: 0 }] } }; };
let files = 0;
for (const p of Printers.LIST) for (const slicer of Slicers.of(p.k)) for (const unit of p.way === 'changer' ? [true, false] : [false]) {
  const t = `${p.b} ${p.n}, ${slicer}${unit ? ' with its changer' : ''}`, k = Slicers.kind(slicer), from = Slicers.V[slicer].from || 'orca', prof = k === 'project' ? json(`${from}/${p.k}.json`) : null, general = generals[from]; let F;
  try { F = Slicers.files(L(p.k), { bed: p.k, shape: Fit.BEDS[p.k], slicer, prof, general, unit }); } catch (e) { ok(false, `${t}: ${e.stack}`); continue; }
  files += F.length; ok(new Set(F.map(f => f.name)).size === F.length && F.flatMap(f => f.plates).sort().join() === '0,1', `${t}: plates ${JSON.stringify(F.map(f => f.plates))}`);
  if (k === 'prusa' || k === 'plain') { ok(F.every(f => f.plates.length === 1), `${t}: one file for each plate`); ok((k === 'prusa') === ('Metadata/Slic3r_PE_model.config' in F[0].files), `${t}: PrusaSlicer's own part`); }
  for (const f of F) {
    const c = f.files['Metadata/project_settings.config']; ok(!!c === (k === 'project'), `${t}: settings ${k === 'project' ? 'are missing' : 'in a file that nobody tried'}`); if (!c) continue;
    const s = JSON.parse(Array.isArray(c) ? c.join('') : c), n = f.fils.length, [W, H] = p.plate || [p.w, p.d], [X, Y] = s.printable_area ? [Math.min(...s.printable_area.map(q => +q.split('x')[0])), Math.min(...s.printable_area.map(q => +q.split('x')[1]))] : [0, 0];
    ok(s.printer_settings_id === prof.machine && s.print_settings_id === prof.process && s.filament_settings_id.length === n && s.layer_height === '0.2' && s.enable_support === '0' && s.nozzle_diameter.every(d => d === '0.4'), `${t}: presets ${s.printer_settings_id}, ${s.print_settings_id}, ${s.filament_settings_id}`);
    for (const key of general.each) if (key in s) ok(Array.isArray(s[key]) && s[key].length === n && s[key].every(v => typeof v === 'string'), `${t}: ${key} is ${JSON.stringify(s[key])} for ${n} filaments`);
    for (const [key, v] of Object.entries(s)) if (/^filament_/.test(key) && Array.isArray(v) && v.length !== n) ok(false, `${t}: ${key} has ${v.length} values for ${n} filaments`);
    ok(s.skirt_loops === '0', `${t}: a skirt can leave the bed`);
    // what these parts cannot have, whatever the maker's preset says: a brim round every part (they lie 4 mm apart and work straight off the bed), layers of other heights, a raft, ironing, rough skin, seams here and there
    ok(['auto_brim', 'no_brim'].includes(s.brim_type) || !+s.brim_width, `${t}: a brim of ${s.brim_width} mm round every part`); ok(s.initial_layer_print_height === '0.2' && !+(s.precise_z_height || 0), `${t}: first layer ${s.initial_layer_print_height}`);
    ok(!+(s.raft_layers || 0) && !+(s.spiral_mode || 0) && !+(s.is_infill_first || 0) && /^(no ironing|undefined)$/.test(s.ironing_type) && /^(none|disabled_fuzzy|undefined)$/.test(s.fuzzy_skin) && s.seam_position === 'aligned', `${t}: raft ${s.raft_layers}, ironing ${s.ironing_type}, skin ${s.fuzzy_skin}, seam ${s.seam_position}, infill first ${s.is_infill_first}`);
    ok(p.way !== 'heads' || n <= p.places, `${t}: ${n} filaments in one file`); ok(s.wipe_tower_x.length === f.plates.length && s.wipe_tower_x.every(x => +x >= X - 1 && +x + 60 <= X + W + 1) && s.wipe_tower_y.every(y => +y >= Y - 1 && +y + 30 <= Y + H + 1), `${t}: tower at ${s.wipe_tower_x}, ${s.wipe_tower_y}`);
    ok(s.different_settings_to_system.length === n + 2 && s.inherits_group.length === n + 2 && s.flush_volumes_matrix.length === n * n, `${t}: lists`); ok(!/undefined|null|NaN/.test(JSON.stringify(s)), `${t}: empty values`);
    for (const m of f.files['Metadata/model_settings.config'].matchAll(/key="filament_maps" value="([^"]*)"/g)) ok(m[1].split(' ').length === n, `${t}: the plate says which nozzle for ${m[1].split(' ').length} of ${n} filaments`);
    ok(p.way !== 'hand' && unit || p.way === 'heads' || n === 1 || s.manual_filament_change === '1', `${t}: the printer has to stop for the second color`);
  }
}
// a side with a picture: the order of its first layer begins with the side itself, in the numbers of each file (the design has five filaments, the file of this plate two or three of them)
for (const bed of ['k3', 'u1', 'xl5', 'creator5', 'k2plus']) for (const slicer of Slicers.of(bed).filter(s => Slicers.kind(s) === 'project')) { const from = Slicers.V[slicer].from || 'orca', l = L(bed), S = l.spec; if (!fs.existsSync(up(`profiles/${from}/${bed}.json`))) continue;
  l.filaments = ['10300', '11101', '10101', '10104', '10400'].map(c => Filaments.get(Filaments.start(c, bed))); S.objects = [{ ...S.objects[0], extruder: 2, subs: [{ name: 'a', mesh: box(5, 5, 1), extruder: 1 }] }, { ...S.objects[1], extruder: 5, subs: [{ name: 'b', mesh: box(5, 5, 1), extruder: 3 }, { name: 'c', mesh: box(5, 5, 1), extruder: 4 }] }]; S.plates = [{ name: 'one', first: [2, 1, 3, 4, 5] }, { name: 'two', first: [5, 1, 2, 3, 4] }];
  for (const f of Slicers.files(l, { bed, shape: Fit.BEDS[bed], slicer, prof: json(`${from}/${bed}.json`), general: generals[from], unit: true })) { const c = String([].concat(f.files['Metadata/model_settings.config']).join('')), n = f.fils.length, o = [...c.matchAll(/key="first_layer_print_sequence" value="([^"]*)"/g)].map(m => m[1].split(' ').map(Number)), main = f.plates.map(i => f.fils.findIndex(x => x.code === l.filaments[i ? 4 : 1].code) + 1);
    ok(o.length === f.plates.length && o.every((x, i) => x[0] === main[i] && x.length === n && new Set(x).size === n && Math.max(...x) <= n), `${bed}, ${slicer}: first layer in the order ${JSON.stringify(o)}, the side is filament ${main} of ${n}`); } }
// several toolheads: no part needs more filaments than there are toolheads, with the settings the page picks by itself. With two of them the rubber feet take the second one, so the names on the bottom are cut in, and it says so
{ const { defs } = require('./designs.js'), Rules = require(up('rules.js')), D = Design(defs.params); let pairs = 0;
  for (const p of [...Printers.LIST.filter(p => p.way === 'heads'), ...['own-256-256-256-t-2-t', 'own-256-256-256-t-3-t'].map(k => ({ ...Printers.get(k), k }))]) for (const params of [{}, { back_code: 'code' }, { feet: false }, { feet_style: 'push_in' }]) {
    const bed = p.k; Fit.know(bed); const st = { use: 'workshop', load: 'medium', bed, params: { ...params, label_texts: ['Nuts', ''], num_drawers: 2, grid_width: 3, grid_depth: 3 }, paint: { body: {}, text: {}, use: {}, piece: {} } }; Rules.fit(D, defs.params, st); const get = Rules.valueOf(D, st), plan = Plater.partsPlan(Object.fromEntries(defs.params.map(q => [q.name, get(q.name)])), { bed, paint: st.paint });
    const l = Plater.layout(plan, plan.map(e => ({ ...box(40, 30, 5), subs: (e.subs || []).map(() => box(5, 5, 1)) })), Fit.BEDS[bed], { profile: null, paint: st.paint, bed }), most = l.spec.objects.map(o => [o.name, new Set([o.extruder, ...o.subs.map(s => s.extruder)]).size]).sort((a, b) => b[1] - a[1])[0];
    if (p.mix || most[1] < 3) ok(most[1] <= p.places, `${bed} (${p.places} toolheads) ${JSON.stringify(params)}: ${most[0]} needs ${most[1]} filaments`); const b = plan.find(e => e.part === 'cabinet_bottom'), cut = (b.over || {}).joint_marks === 'engraved'; if (cut) pairs++;
    ok(cut === (p.places === 2 && get('joint_marks') === 'color' && !!get('feet') && get('feet_style') === 'printed'), `${bed} ${JSON.stringify(params)}: names on the bottom ${cut ? 'cut in' : 'in color'}`); ok(cut === /names on the CABINET BOTTOM are cut in: .*two toolheads/.test(l.tip) && !/undefined/.test(l.tip), `${bed} ${JSON.stringify(params)}: ${l.tip}`); }
  ok(pairs > 5, `only ${pairs} designs with cut names`); }
// any brand's plastic on Bambu Lab's printers: the file has settings for that plastic, or says that it has not
for (const bed of Object.keys(Fit.BEDS).filter(b => !Printers.get(b))) for (const m of ['PLA', 'PETG', 'ABS', 'ASA', 'TPU']) { const id = Fit.BEDS[bed].profile || bed, x = Plater.layout([{ part: 'drawer_back', name: 'A', qty: 1 }], [{ ...box(40, 30, 5), subs: [] }], Fit.BEDS[bed], { bed, paint: { body: { drawer: Filaments.mine(m, '#112233', 'Mine') } }, profile: { ...json(`${id}.json`), more: json(`more/${id}.json`) } }), type = x.spec.project.filament_type[0];
  ok(x.spec.project.filament_settings_id[0] && (type === m) !== /has no settings for Mine/.test(x.tip), `${m} on the ${bed}: ${type}, ${x.tip}`); }
// a plate without room for the prime tower: its file has none, and says so; the others keep theirs
for (const bed of ['u1', 'xl5', 'k2plus']) for (const slicer of Slicers.of(bed).filter(s => Slicers.kind(s) === 'project')) { const from = Slicers.V[slicer].from || 'orca', get = no => Slicers.files({ ...L(bed), noTower: no, twoColors: [true, true] }, { bed, shape: Fit.BEDS[bed], slicer, prof: json(`${from}/${bed}.json`), general: generals[from], unit: true });
  for (const f of get([])) ok(!f.note, `${bed}, ${slicer}: ${f.note}`); for (const f of get([0])) { const s = JSON.parse([].concat(f.files['Metadata/project_settings.config']).join('')), on = f.fils.length > 1 && !f.plates.includes(0); ok((s.enable_prime_tower === '1') === on && (f.fils.length < 2 || on || /^Plate 1 has no room for the prime tower/.test(f.note)), `${bed}, ${slicer}: tower ${s.enable_prime_tower}, “${f.note}”`); } }
// six filaments on five toolheads: a filament stays in its toolhead from file to file while the printer needs it again soon, and every change is told
{ const l = L('xl5'), S = l.spec; l.filaments = ['10100', '10101', '10104', '10604', '10105', '56100'].map(c => Filaments.get(c)); S.plates = [1, 2, 3].map(name => ({ name })); l.plates = [1, 2, 3].map(() => ({ fil: 1, parts: { A: 1 } })); l.towers = l.plates.map(() => [200, 20]);
  const o = (extruder, sub) => ({ ...S.objects[1], extruder, subs: [{ name: 't', mesh: box(5, 5, 1), extruder: sub }] }); S.objects = [o(1, 2), o(3, 4), o(5, 6), o(1, 6)]; S.instances = [[0, 0], [1, 1], [2, 2], [3, 2]].map(([obj, plate]) => ({ obj, plate, x: 40, y: 40, rot: 0 }));
  for (const slicer of ['snapmaker', 'orca']) for (const f of Slicers.files(l, { bed: 'u1', shape: Fit.BEDS.u1, slicer, prof: json(`${Slicers.V[slicer].from || 'orca'}/u1.json`), general: generals[Slicers.V[slicer].from || 'orca'] })) { const n = JSON.parse([].concat(f.files['Metadata/project_settings.config']).join('')).filament_colour.length; for (const m of f.files['Metadata/model_settings.config'].matchAll(/key="filament_maps" value="([^"]*)"/g)) ok(m[1].split(' ').length === n, `U1 in ${slicer}: ${m[1]} for ${n} filaments`); }
  const F = Slicers.files(l, { bed: 'xl5', shape: Fit.BEDS.xl5, slicer: 'prusa', prof: null, general: null }), at = F.map(f => f.fils.map(x => x.code)), moved = at.slice(1).map((a, i) => a.filter((c, k) => at[i][k] !== undefined && at[i][k] !== c).length);
  ok(F.length === 3 && at.every(a => a.length <= 5) && F.map(f => f.swap.length).join() === '0,0,1' && moved.join() === '0,1', `toolheads: ${JSON.stringify(at)}`); ok(/toolhead \d/.test(Slicers.readme(l, F, 'xl5', 'prusa')) && /6 filaments/.test(Slicers.open('xl5', 'prusa', F)), `the note says which toolhead changes: ${Slicers.open('xl5', 'prusa', F)}`); }
// beds too small for thin drawers get ordinary ones, at the size that fits, and nothing changes a second time. (A link says it when the words on the labels are engraved because the printer holds one filament: then they are so for everybody)
{ const look = require('../design.js')(require('./designs.js').defs.params).look, words = st => look(st)('label_style'), bare = st => JSON.stringify({ ...st.params, label_style: undefined }); const T = require('../../tools/cabinet.js'), P = T.plain(), Drawers = require('../drawers.js'); for (const k of ['a150', 'a150dual', 'ad3', 'sovolzero', 'mini']) { const r = P.read({ printer: Fit.BEDS[k].name, width: 2, depth: 4, drawers: [{ height: 'thin', label: 'Pens' }, 5] }), st = r.cabs[0].st, again = P.read(P.write(P.open('#' + P.hash(r)))).cabs[0].st;
  ok((Drawers.thin(Drawers.list(n => st.params[n] === undefined ? '' : st.params[n])) === (k === 'mini')) && bare(again) === bare(st) && words(again) === words(st) && words(st) === (Fit.holds(k) < 2 ? 'engraved' : 'raised') && (st.params.label_texts || []).includes('Pens'), `thin drawers on the ${k}: ${JSON.stringify(st.params)}`); } }
console.log(`${Printers.LIST.length} printers, ${codes.size} filaments, ${files} print files`);
if (wrong.length) { console.log(`${wrong.length} wrong:\n${wrong.slice(0, 40).join('\n')}`); process.exit(1); }
