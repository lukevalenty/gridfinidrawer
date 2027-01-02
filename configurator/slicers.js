// Print files for printers of other makers than Bambu Lab, for the slicer a person uses. (Bambu Lab's own printers: plater.js, projectSettings.)
//   'project'  OrcaSlicer and the slicers made from it: one 3MF with plates, colors, the printer and its settings, taken from OrcaSlicer's own presets (profiles/orca, tools/make_printers.py).
//              The presets are named too, so an installed one wins: only what is listed in different_settings_to_system stays as in the file.
//   'layout'   slicers that are close to OrcaSlicer, but nobody has tried: the same plates and colors, without any printer settings. The printer and its settings are chosen there.
//   'prusa'    PrusaSlicer: it has no such plates, so one 3MF for each. The parts bring their infill, colors and names; printer, filament and print settings are those chosen in PrusaSlicer.
//   'plain'    any other slicer: one 3MF for each plate, only the parts, where they belong.
// A project holds as many filaments as the printer can use at once: without a changer one (plates in two colors keep both, and the printer stops for the change).
// Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, get = (f, n) => node ? require(f) : root[n];
const Plater = get('./plater.js', 'Plater'), Printers = get('./printers.js', 'Printers');
const V = {
  bambu: { name: 'Bambu Studio', kind: 'bambu', tried: true },
  orca: { name: 'OrcaSlicer', kind: 'project', tried: true },
  snapmaker: { name: 'Snapmaker Orca', kind: 'project', from: 'snapmaker', app: 'BambuStudio-2.3.6', version: '2.3.6' },
  creality: { name: 'Creality Print', kind: 'layout' },
  anycubic: { name: 'Anycubic Slicer Next', kind: 'layout' },
  elegoo: { name: 'ElegooSlicer', kind: 'layout' },
  qidi: { name: 'QIDI Studio', kind: 'layout' },
  flashforge: { name: 'Orca-Flashforge', kind: 'layout' },
  flash: { name: 'Flash Studio', kind: 'layout' },
  prusa: { name: 'PrusaSlicer', kind: 'prusa' },
  bare: { name: 'OrcaSlicer', kind: 'layout' },      // for a printer without settings that work
  other: { name: 'Cura or another program', kind: 'plain' },
};
const byName = Object.fromEntries(Object.entries(V).filter(([k]) => k !== 'bare').map(([k, s]) => [s.name, k]));
// the slicers to offer for a printer, the best one first
function of(bed) {
  const p = Printers.get(bed); if (!p) return ['bambu'];
  const l = (p.slicers || []).map(n => byName[n]).filter(Boolean), more = p.orca ? ['orca', 'prusa', 'other'] : ['bare', 'prusa', 'other'];
  // PrusaSlicer is what most owners of a Prusa use, Snapmaker Orca what those of a Snapmaker do; else the ones this was tried with come before those it was not
  const own = l.filter(k => k !== 'orca' && k !== 'bare'), first = p.b === 'Prusa' ? ['prusa'] : p.b === 'Snapmaker' && p.orca ? ['snapmaker'] : [];
  return [...new Set([...first, ...(p.orca ? ['orca'] : []), ...own, ...more])];
}
const kind = k => (V[k] || V.other).kind, tried = k => !!(V[k] || {}).tried;
const list = v => Array.isArray(v) ? v : [v], S = (v, n) => Array(n).fill(v), num = v => String(Math.round(v * 1e3) / 1e3);

// the preset for a filament on this printer: its own line's, else that of its material
function preset(prof, general, f) {
  const base = String(f.orca || (f.brand ? '' : `Bambu ${f.typeName}`)).replace(/\s*@.*/, ''), fam = f.material === 'ASA' ? 'ASA' : prof.families[f.family] ? f.family : 'PLA';
  const name = prof.lines[base] || (general.filaments[base + ' @System'] ? base + ' @System' : prof.families[fam] || prof.families.PLA), src = prof.filaments[name] ? prof : general;
  const all = src === prof ? { ...(prof.filaments[prof.like] || full(general, prof.like)) } : { ...general.filaments[general.like] };
  return { ...Object.fromEntries(Object.entries({ ...all, ...src.filaments[name] }).filter(([, v]) => v !== null)), name };
}
const full = (general, name) => Object.fromEntries(Object.entries({ ...general.filaments[general.like], ...general.filaments[name] }).filter(([, v]) => v !== null));
// OrcaSlicer's project settings. prof, general: profiles/orca/<printer>.json and general.json; fils: Filaments.get() of each; towers: [[x, y]] per plate, or null; o: { stop: the printer stops for every change of color }
function projectSettings(prof, general, fils, towers, o = {}) {
  const F = fils.map(f => preset(prof, general, f)), n = F.length, col = fils.map(f => f.hex.toUpperCase()), usual = general.defaults, changed = { process: [], machine: [] };
  const out = Object.fromEntries(Object.entries({ ...usual, ...prof.base }).filter(([k, v]) => v !== null && !general.each.includes(k)));
  for (const k of general.each) if (k in usual || F.some(f => k in f)) out[k] = F.map(f => list(k in f ? f[k] : k in usual ? usual[k] : 'nil')[0]);
  const L = c => 0.3 * parseInt(c.slice(1, 3), 16) / 255 + 0.59 * parseInt(c.slice(3, 5), 16) / 255 + 0.11 * parseInt(c.slice(5, 7), 16) / 255;
  const purge = (a, b) => a === b ? 0 : Math.round(180 + 380 * Math.max(0, L(b) - L(a)) + 60 * Math.abs(L(a) - L(b)));
  const set = (kind, k, v) => { if (String(out[k]) !== String(v)) { out[k] = Array.isArray(out[k]) ? [v] : v; changed[kind].push(k); } };
  set('process', 'enable_support', '0');
  // no tower where somebody puts in every filament by hand: the printer's stop for it already gets the old color out
  if (!towers || n < 2 || o.stop) { towers = null; set('process', 'enable_prime_tower', '0'); } else set('process', 'enable_prime_tower', '1');
  if ((o.whole || {}).top_one_wall_type) set('process', 'only_one_wall_top', '0');      // (Bambu Studio's top_one_wall_type)
  if (+out.skirt_loops) set('process', 'skirt_loops', '0');      // (a line around all parts: they may lie so close to the edge that it would leave the bed; each printer's start draws a line of its own)
  // What these parts cannot have, if the maker's settings do. A brim round every part: they lie 4 mm apart and have to slide and click straight off the bed, so only where one is needed. Layers of other heights: bridges
  // and joints are drawn in steps of 0.2 mm from the bed on. Seams here and there instead of in one line: on a face that slides they are bumps. Infill before the walls: it shows through, and pushes the walls out
  if (!['auto_brim', 'no_brim'].includes(out.brim_type) && +out.brim_width) set('process', 'brim_type', 'auto_brim');
  if (+out.initial_layer_print_height > 0.2) set('process', 'initial_layer_print_height', '0.2');
  for (const [k, v] of [['precise_z_height', '0'], ['seam_position', 'aligned'], ['is_infill_first', '0'], ['raft_layers', '0'], ['ironing_type', 'no ironing'], ['spiral_mode', '0']]) if (k in out && String(out[k]) !== v) set('process', k, v);
  if (out.fuzzy_skin && !/^(none|disabled_fuzzy)$/.test(out.fuzzy_skin)) set('process', 'fuzzy_skin', 'none');
  if (out.enable_prime_tower === '1' && +out.prime_tower_width > 45) set('process', 'prime_tower_width', '35');      // (the room that plater.js keeps for it is 50 wide)
  if (o.stop && n > 1) { set('machine', 'single_extruder_multi_material', '1'); set('machine', 'manual_filament_change', '1'); const was = String(list(out.change_filament_gcode)[0] || ''), stop = String(list(out.machine_pause_gcode)[0] || '').trim(); if (!/^\s*(M600|M601|PAUSE)\b[^{]{0,80}$/.test(was)) set('machine', 'change_filament_gcode', /klipper/.test(out.gcode_flavor) ? /^(PAUSE|M60[01])\b/.test(stop) ? stop : 'PAUSE' : 'M600'); }      // (what a changer does there is no use without it)
  // the kind of build plate: the one the maker starts with, if all these filaments have a temperature for it
  const heat = { 'Textured PEI Plate': 'textured_plate_temp', 'High Temp Plate': 'hot_plate_temp', 'Cool Plate': 'cool_plate_temp', 'Engineering Plate': 'eng_plate_temp' }, warm = b => list(out[heat[b]] || ['0']).every(t => +t > 0);
  const plate = [prof.bed_type, 'High Temp Plate', 'Textured PEI Plate'].find(b => heat[b] && warm(b)) || 'High Temp Plate';
  return Object.assign(out, {
    from: 'project', name: 'project_settings', version: o.version || '2.4.2.0', printer_settings_id: prof.machine, print_settings_id: prof.process, filament_settings_id: F.map(f => f.name), filament_ids: F.map(f => list(f.filament_id || '')[0]), filament_self_index: F.map((_, i) => String(i + 1)),
    filament_colour: col, curr_bed_type: plate, flush_volumes_matrix: col.flatMap(a => col.map(b => String(purge(a, b)))), flush_volumes_vector: S('140', 2 * n), flush_multiplier: out.flush_multiplier || ['1'],
    different_settings_to_system: [changed.process.join(';'), ...S('', n), changed.machine.join(';')], inherits_group: S('', n + 2),
    // (without a tower too: the usual place is off small beds, and OrcaSlicer minds)
    ...(l => ({ wipe_tower_x: l.map(t => num(t[0])), wipe_tower_y: l.map(t => num(t[1])) }))(towers || Array(o.plates || 1).fill(o.middle || [50, 50])),
  });
}

// does this file count on the changer? OrcaSlicer has no settings for Prusa's MMU3 (PrusaSlicer does), so its files stop for a change by hand
const feeds = (bed, slicer, unit) => !!unit && !(kind(slicer) === 'project' && (Printers.get(bed) || {}).unit === 'MMU3');
// how many filaments one file of this printer holds at once (unit: this person has the changer)
function together(bed, unit) {
  const p = Printers.get(bed); if (!p) return 99;
  return p.way === 'heads' ? p.places : p.way === 'changer' && unit && (!p.prof || p.prof.single) ? 99 : 1;
}
// L: Plater.layout(). Divides its plates over files with at most `most` filaments each: [{ plates: [numbers], fils: [numbers] }]. Plates keep their order; one that needs more by itself gets them
function groups(L, most, one) {
  const use = L.spec.plates.map((_, i) => { const s = new Set(); for (const it of L.spec.instances) if (it.plate === i) { const o = L.spec.objects[it.obj]; s.add(o.extruder); for (const x of o.subs || []) s.add(x.extruder); } return [...s].sort((a, b) => a - b); });
  const out = [];
  use.forEach((u, i) => {
    const g = !one && out.find(g => { const all = new Set([...g.fils, ...u]); return all.size <= Math.max(most, g.fils.length) && (most > 1 || g.fils.length === u.length); });
    if (g) { g.plates.push(i); g.fils = [...new Set([...g.fils, ...u])].sort((a, b) => a - b); } else out.push({ plates: [i], fils: u });
  });
  return out;
}
// what a plate says about filaments, in the numbers of its own file: the order of its first layer (plater.js: first)
const renumber = (p, no) => p.first ? { ...p, first: p.first.map(f => no.get(f)).filter(Boolean) } : p;
// the part of a spec with these plates and filaments, numbered from 1 again
function cut(L, g, shape) {
  const { spec } = L, no = new Map(g.fils.map((f, i) => [f, i + 1])), at = new Map(g.plates.map((p, i) => [p, i])), used = [], [dx, dy] = shape.at || [0, 0], [w, d] = shape.plate || [shape.w, shape.d];
  const instances = spec.instances.filter(it => at.has(it.plate)).map(it => { let k = used.indexOf(it.obj); if (k < 0) k = used.push(it.obj) - 1; return { ...it, obj: k, plate: at.get(it.plate), x: it.x + dx, y: it.y + dy }; });
  const objects = used.map(k => { const o = spec.objects[k]; return { ...o, extruder: no.get(o.extruder), subs: (o.subs || []).map(s => ({ ...s, extruder: no.get(s.extruder) })) }; });
  return { ...spec, objects, instances, plates: g.plates.map(p => renumber(spec.plates[p], no)), bed: { w, d }, project: null };
}
const PRUSA = { sparse_infill_density: v => ['fill_density', v], sparse_infill_pattern: v => v === 'zig-zag' ? ['fill_pattern', 'rectilinear'] : null, top_shell_layers: v => ['top_solid_layers', v], bottom_shell_layers: v => ['bottom_solid_layers', v], wall_loops: v => ['perimeters', v], top_shell_thickness: v => ['top_solid_min_thickness', v], xy_contour_compensation: v => ['xy_size_compensation', v] };
// PrusaSlicer's names for what the parts need. Everything else is left to the settings chosen there
function prusaConfig(spec) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]), out = ['<?xml version="1.0" encoding="UTF-8"?>\n<config>\n'];
  spec.instances.forEach((it, j) => {
    const o = spec.objects[it.obj], set = { fill_density: '15%', layer_height: '0.2', support_material: '0', ...Object.fromEntries(Object.entries(o.settings || {}).map(([k, v]) => PRUSA[k] && PRUSA[k](v)).filter(Boolean)) };
    out.push(` <object id="${j + 1}" instances_count="1">\n  <metadata type="object" key="name" value="${esc(o.name)}"/>\n  <metadata type="object" key="extruder" value="${o.extruder}"/>\n`, ...Object.entries(set).map(([k, v]) => `  <metadata type="object" key="${k}" value="${esc(v)}"/>\n`));
    let n = 0; for (const p of [{ mesh: o.mesh, name: o.name, extruder: o.extruder }, ...(o.subs || [])]) { const t = p.mesh.T.length / 3; out.push(`  <volume firstid="${n}" lastid="${n + t - 1}">\n   <metadata type="volume" key="name" value="${esc(p.name)}"/>\n   <metadata type="volume" key="volume_type" value="ModelPart"/>\n   <metadata type="volume" key="extruder" value="${p.extruder}"/>\n${Object.entries(p.settings || {}).map(([k, v]) => PRUSA[k] && PRUSA[k](v)).filter(Boolean).map(([k, v]) => `   <metadata type="volume" key="${k}" value="${esc(v)}"/>\n`).join('')}  </volume>\n`); n += t; }
    out.push(' </object>\n');
  });
  return out.join('') + '</config>\n';
}
// one mesh for each part, its second-color bodies behind it: the volumes of prusaConfig()
function joined(spec) {
  return { ...spec, objects: spec.objects.map(o => {
    if (!(o.subs || []).length) return o;
    const all = [o.mesh, ...o.subs.map(s => s.mesh)], V = new Float32Array(all.reduce((a, m) => a + m.V.length, 0)), T = new Uint32Array(all.reduce((a, m) => a + m.T.length, 0)); let v = 0, t = 0;
    for (const m of all) { V.set(m.V, v); for (let i = 0; i < m.T.length; i++) T[t + i] = m.T[i] + v / 3; v += m.V.length; t += m.T.length; }
    return { ...o, mesh: { ...o.mesh, V, T }, subs: [] };
  }) };
}
// Everything to save for one printer: [{ name (without .3mf), files (for Plater.zip), fils: [Filaments.get], plates: [numbers] }]
// o: { bed, shape: Fit.BEDS[bed], slicer, prof, general, unit, title }
function files(L, o) {
  const k = kind(o.slicer), prof = k === 'project' ? o.prof : null, unit = feeds(o.bed, o.slicer, o.unit), most = together(o.bed, unit), p = Printers.get(o.bed) || {}, ground = k === 'project' || k === 'layout', G = groups(L, prof && !prof.single ? Math.min(most, Math.max(1, prof.nozzles)) : most, !ground);
  // (PrusaSlicer with a changer: a spool keeps its number in every file)
  if (!ground && most > 1 && L.filaments.length <= most) for (const g of G) g.fils = L.filaments.map((_, i) => i + 1);
  for (const g of G) g.used = g.fils;
  // more filaments than toolheads: each keeps its toolhead from file to file, and only one that is not needed soon makes room
  if (most > 1 && L.filaments.length > most && G.length > 1) { const slot = []; G.forEach((g, n) => {
    if (g.used.length > most) return; g.swap = [];
    for (const f of g.used) if (!slot.includes(f)) {
      let i = slot.length; if (i >= most) { const next = q => { const k = G.findIndex((x, m) => m > n && x.used.includes(q)); return k < 0 ? 1e9 : k; }; i = slot.map((q, i) => [g.used.includes(q) ? -1 : next(q), i]).sort((a, b) => b[0] - a[0])[0][1]; g.swap.push([i + 1, f]); }
      slot[i] = f;
    }
    g.fils = slot.slice();
  }); }
  const word = i => L.filaments[i - 1].label.replace(/[^\p{L}\p{N}+]+/gu, '_').replace(/^_|_$/g, ''), one = G.length === 1;
  return Object.assign(G.map((g, i) => {
    const spec = cut(L, g, o.shape), fils = g.fils.map(f => L.filaments[f - 1]); let out;
    if (prof) {
      const towers = g.fils.length > 1 && !g.plates.some(n => L.noTower.includes(n)) ? g.plates.map(n => { const [dx, dy] = o.shape.at || [0, 0]; return [L.towers[n][0] + dx, L.towers[n][1] + dy]; }) : null;
      out = Plater.build3MF({ ...spec, app: V[o.slicer].app || 'OrcaSlicer-2.4.2', project: projectSettings(prof, o.general, fils, towers, { stop: most === 1, whole: spec.whole, plates: g.plates.length, version: V[o.slicer].version, middle: (o.shape.at || [0, 0]).map((a, i) => a + (i ? o.shape.d : o.shape.w) / 2 - 30) }) });
    } else if (ground) out = Plater.build3MF(spec);
    else {
      out = Plater.build3MF({ ...joined(spec), plain: true });
      if (k === 'prusa') out['Metadata/Slic3r_PE_model.config'] = prusaConfig(spec);
    }
    const no = g.plates.map(n => n + 1), name = one ? '' : ground ? `${i + 1}_${g.used.map(word).slice(0, 2).join('_and_')}${g.used.length > 2 ? '_and_more' : ''}` : `plate_${String(no[0]).padStart(2, '0')}_${word(L.plates[g.plates[0]].fil)}`;
    // the prime tower is one switch for each file: said where a plate has no room for it. (Where the printer stops for a change by hand there is never one)
    const no2 = prof && g.fils.length > 1 && most > 1 ? g.plates.filter(n => L.noTower.includes(n)) : [], note = no2.length ? Plater.towerNote(no2.map(n => L.no1 ? L.no1(n) : n + 1), g.plates.filter(n => !no2.includes(n) && (L.twoColors || [])[n]).map(n => L.no1 ? L.no1(n) : n + 1), 'Process, Multimaterial, Prime tower') : '';
    return { name, note, files: out, fils, plates: g.plates, swap: (g.swap || []).map(([i, f]) => [i, L.filaments[f - 1].label]) };
  }), { unit, own: k === 'plain' ? Plater.byHand(L.spec.objects) : '' });
}
// ---- in words
const nameOf = bed => { const p = Printers.get(bed); return p.b ? `${p.b} ${p.n}` : p.n; };
const untried = (s, bed) => tried(s) || s === 'other' ? '' : ` We have not tried this in ${V[s].name} yet.${s === 'prusa' ? '' : (Printers.get(bed) || {}).orca ? ' OrcaSlicer is the safe choice.' : ''}`;
// below the button: what one gets and what to do with it
function how(bed, slicer, unit) {
  const k = kind(slicer), name = V[slicer].name, less = !!unit && !feeds(bed, slicer, unit), many = together(bed, unit && !less) === 1, box = many ? ' You get one file for each filament: load it, print its file, then the next.' : '';
  if (k === 'project') return `For ${name}: every part on its plate, with the colors you picked and the settings for the ${nameOf(bed)}.${less ? ` ${name} has no settings for the MMU3, so you change the filament by hand. With PrusaSlicer the MMU3 does it.` : ''}${box}`;
  if (k === 'layout') return `For ${name}: every part on its plate. Choose your printer, the 0.20 mm settings and your filaments there.${box}${untried(slicer, bed)}`;
  if (k === 'prusa') return `For PrusaSlicer: one file for each plate, with infill and colors. Choose your printer, 0.20 mm and your filament first, then open a file.${untried(slicer, bed)}`;
  return 'One 3MF file for each plate (what the printer prints in one go), for any program. Set there: 0.20 mm layers, 15 % infill, no supports. Some parts need more walls: which ones is said here when the files are made.';
}
// after it is saved, in steps. F: files()
function open(bed, slicer, F) {
  const k = kind(slicer), name = V[slicer].name, one = F.length === 1, P = Printers.get(bed) || {}, L = [], all = new Set(F.flatMap(f => f.fils.map(x => x.label)));
  const free = slicer === 'orca' || slicer === 'bare' ? ', a free program for the computer' : '', stops = k !== 'plain' && k !== 'prusa' && together(bed, F.unit) === 1 && F.some(f => f.fils.length > 1);
  if (!one) L.push(`Send the file to a computer and unzip it. There are ${F.length} files in it, and a note that says which is which.`);
  const what = one ? 'it' : 'one file at a time';
  L.push(k === 'project' ? `Open ${what} in ${name}${free}. Each plate is ready to slice.` : k === 'layout' ? `Open ${what} in ${name}${free}. Choose your printer, the 0.20 mm settings and your filaments there.` : k === 'prusa' ? `In PrusaSlicer, choose your printer, 0.20 mm and your filament${P.places > 1 ? 's' : ''}. Then open ${one ? 'it' : 'a file: there is one for each plate'}. Leave the parts where they lie.` : `Open ${one ? 'it' : 'a file'} in your program. Set 0.20 mm layers and no supports, and leave the parts as they lie.${F.own ? ' ' + F.own : ''}`);
  if (P.way === 'heads' && all.size > 1 && k !== 'plain') L.push(`${F[(F.findIndex(f => f.swap.length) + F.length) % (F.length + 1)].fils.map((f, i) => `Toolhead ${i + 1}: ${f.label}`).join('. ')}.${F.some(f => f.swap.length) ? ` This design uses ${all.size} filaments, and the printer holds ${P.places}: the note says when to change one.` : ''}`);
  else if (!one && together(bed, F.unit) === 1) L.push('Put the filament of that file into the printer.');
  if (stops) L.push('On a plate in two colors the printer stops for each change of filament. Stay close the first time and see that it does.');
  return L.length === 1 ? L[0] : '\n' + L.map((t, i) => `${i + 1}. ${t}`).join('\n');
}
function readme(L, F, bed, slicer) {
  const k = kind(slicer), slot = (Printers.get(bed) || {}).way === 'heads' ? 'Toolhead' : 'Filament';
  return `GridfiniDrawer, for the ${nameOf(bed)} and ${k === 'plain' ? 'your slicer' : V[slicer].name}\r\n${open(bed, slicer, F).replace(/\n/g, '\r\n')}\r\n0.2 mm layers, 0.4 mm nozzle, no supports.${L.combs ? ' ' + L.combs : ''}\r\n\r\n${F.map(f => `${f.name}.3mf\r\n${f.swap.map(([i, t]) => `  First put ${t} into toolhead ${i}.\r\n`).join('')}${f.note ? `  ${f.note}\r\n` : ''}${f.fils.map((x, i) => `  ${slot} ${i + 1}: ${x.label}`).join('\r\n')}\r\n${f.plates.map(n => `  Plate ${n + 1}: ${Object.entries(L.plates[n].parts).map(([p, q]) => q > 1 ? `${p} x${q}` : p).join(', ')}`).join('\r\n')}`).join('\r\n\r\n')}\r\n`;
}
const api = { how, open, readme, V, of, kind, tried, preset, projectSettings, together, groups, cut, prusaConfig, joined, files };
if (node) module.exports = api; else root.Slicers = api;
})(typeof self !== 'undefined' ? self : this);
