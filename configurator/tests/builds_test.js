// Does the model take every design the page allows?  node configurator/tests/builds_test.js [N] [SEED]        needs the desktop OpenSCAD (OPENSCAD=/path/to/openscad)
// N random designs, from the everyday choices and from "All settings", brought within the rules as the page does it (rules.js: fit). Every part in the list of parts is worked out, not built:
// a check in the model that says no ("too short", "no room") is a print file that nobody gets, and one that leaves a foot out ("no L foot") a cabinet that does not stand. JOBS=4
// Before them KNOWN: settings that are fine alone and were refused together, or at one end of what the page offers
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), up = f => require(path.join(__dirname, '..', f)), { defs } = require('./designs.js');
const Rules = up('rules.js'), Fit = up('fit.js'), Plater = up('plater.js'), Labels = up('labels.js'), Drawers = up('drawers.js'), Design = up('design.js'), D = Design(defs.params), root = path.join(__dirname, '../../model');
const KNOWN = [{ grid_width: 4, drawer_lock: 'blade', lock_slot_floor_gap: 0.3 }, { drawer_lock: 'blade', lock_slot_floor_gap: 0.5 }, { grid_width: 4, drawer_lock: 'blade', panel_overhang: 0.1, slide_gap: 0.6 }, { drawer_bin_units: [4, 4, 4], bin_headroom: 0.5 }, { drawer_bin_units: [4, 4, 4], bin_headroom: 0.5, drawer_face_clearance: 0.5 },
  { drawer_back_thickness: 5.6, foot_shape: 'round' }, { drawer_back_thickness: 6.5, foot_shape: 'square' }, { face_skin: 1.9, foot_shape: 'round', foot_d: 14 }, { safe_edges: false, foot_shape: 'round', foot_d: 14 }, { face_chamfer: 4, face_back_round: 4 }, { drawer_bin_units: [6, 'low 2', 'low 3'], groove_depth: 3.05 }, { drawer_bin_units: [6, 'low 2', 'low 3'], groove_depth: 3.4 },
  { slide_gap: 0.4, groove_depth: 2.7 }, { slide_gap: 0.4, slider_thickness: 5.8 }, { slide_max_width: 10 }, { grid_depth: 2, sbs_key_len: 12 }, { grid_depth: 2, sbs_key_neck: 12, sbs_key_end: 16 },
  { grid_width: 3, grid_depth: 3, drawer_back_thickness: 5.6, foot_shape: 'round', safe_edges: false }, { grid_width: 4, grid_depth: 4, carry_handle: true, drawer_lock: 'blade', slide_gap: 0.4 }, { grid_width: 4, grid_depth: 4, carry_handle: true, drawer_lock: 'blade', slide_gap: 0.6 }];
const N = (+process.argv[2] || 60) + KNOWN.length, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-builds-')), lit = v => typeof v === 'string' ? JSON.stringify(v) : Array.isArray(v) ? `[${v.map(lit).join()}]` : String(v);
let x = +process.argv[3] || 7; const r = () => (x = (x * 48271) % 2147483647) / 2147483647, pick = a => a[Math.floor(r() * a.length)]; for (let i = 0; i < 5; i++) r();
const big = Object.keys(Fit.BEDS).find(k => Fit.BEDS[k].w >= 400 && Fit.BEDS[k].d >= 400);
// the settings with numbers or choices under "All settings" that change a part
const ALL = defs.params.filter(p => { const o = Labels.of(p); return !o.opts.link && !Design.ofJoints(p.name) && !['inside', 'view', 'more', 'size'].includes(o.group); });
function design() {
  const n = pick([1, 1, 2, 3, 4, 6]), way = pick(['', 'simple', 'each']), H = pick([[4, 5, 6, 8, 20], [4, 4, 5], ['low 2', 'low 3', 6, 4], ['one layer', 'one layer', 5, 'slim']]), thin = q => Drawers.typeOf(q[0], q[1] || (way === 'simple' ? way : 'sliders')) === 'thin';
  const L = Array.from({ length: n }, () => [pick(H), way === 'each' ? pick(['', 'simple']) : '']), S = [...L.filter(q => !thin(q)), ...L.filter(thin)];      // (thin ones on top, as the page orders them)
  const p = { grid_width: pick([1, 2, 3, 3, 4, 4, 5, 6, 7, 8]), grid_depth: pick([2, 2, 3, 3, 4, 4, 5, 6, 7, 8]), num_drawers: n, drawer_bin_units: S.map(q => q[0]) }, some = (odds, k, ...v) => { if (r() < odds) p[k] = pick(v); };
  if (way === 'simple') p.drawer_slides = way; if (way === 'each') p.drawer_slides_each = S.map(q => q[1]);
  some(.4, 'drawer_bottom', 'flat', 'pencils', 'markers', 'dividers'); some(.6, 'handle_style', 'original', 'flip_pull', 'none'); some(.5, 'simple_drawer_build', 'one_piece', 'body_front'); some(.5, 'covered_drawers', true, false); some(.5, 'drawer_lock', 'blade'); some(.3, 'lock_type', 'click', 'spring');
  some(.4, 'carry_handle', true); some(.3, 'carry_handle_stack_slot', true); some(.4, 'safe_edges', true, false); some(.15, 'feet', false); some(.6, 'feet_style', 'push_in', 'printed', 'solid'); some(.6, 'foot_shape', 'round', 'square', 'bar', 'L'); some(.2, 'floor_base', 'low', 'high'); some(.3, 'stack_any', true);
  some(.3, 'one_layer_pull', 'push_button', 'folding'); 
  for (let i = r() < .5 ? 0 : 1 + Math.floor(r() * 4); i > 0; i--) { const d = pick(ALL), o = Labels.of(d).opts, g = Labels.range(d);
    if (d.options) p[d.name] = pick(d.options).value; else if (typeof d.value === 'boolean') p[d.name] = !d.value; else if (typeof d.value === 'number' && g) { const v = Math.round(pick([g[0], g[1], g[0] + (g[1] - g[0]) * r()]) / g[2]) * g[2]; p[d.name] = +Math.max(v, o.least || v).toFixed(3); } }
  return { use: pick(['workshop', 'carry']), load: pick(['light', 'medium', 'heavy', 'very_heavy']), bed: pick(['h3c', 'h2s', 'p1s', 'a1mini', big]), params: p };
}
fs.writeFileSync(path.join(dir, 'all.scad'), `include <${root}/gridfinidrawer.scad>\npart = "none"; PL = [];\nfor (q = PL) in_drawer(q[1]) export_part(q[0]);\nin_drawer(0) assembly(0);\n`);
const J = Array.from({ length: N }, (_, i) => i < KNOWN.length ? { use: 'workshop', load: 'medium', bed: 'h3c', params: { ...KNOWN[i] } } : design()); let bad = 0, live = 0, i = 0;
function one(st, k) {
  const asked = JSON.stringify(st), said = Rules.fit(D, defs.params, st), get = Rules.valueOf(D, st), all = Object.fromEntries(defs.params.map(p => [p.name, get(p.name)])), parts = Plater.partsPlan(all, { bed: st.bed, joiningKeys: Fit.joins(get) }), out = path.join(dir, k + '.echo');
  const PL = parts.flatMap(e => [e.part, ...(e.subs || []).map(s => s.part)].map(p => [p, e.drawer])), set = Object.entries(all).filter(([n, v]) => n !== 'part' && JSON.stringify(v) !== JSON.stringify(defs.params.find(p => p.name === n).value));
  const p = spawn(process.env.OPENSCAD || '/opt/homebrew/bin/openscad', ['--backend=manifold', '--export-format', 'echo', '-o', out, path.join(dir, 'all.scad'), ...[...set, ['PL', PL]].flatMap(([n, v]) => ['-D', `${n}=${lit(v)}`])], { stdio: ['ignore', 'ignore', 'pipe'] }); let err = ''; p.stderr.on('data', b => { err += b; });
  p.on('close', () => { const t = (fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : 'ERROR: no answer ') + err, m = /ERROR.*|WARNING feet: no .*|WARNING: (?!.*overwritten).*(undefined|undef|Ignoring).*/.exec(t); live--;
    if (m || !Rules.prints(get, st.bed)) { bad++; console.error(`WRONG design ${k}: ${m ? m[0].slice(0, 400) : 'too big for its printer'}\n   ${asked}\n   the page says: ${said.map(c => c.t).join('; ') || 'nothing'}`); } next(); });
}
function next() { while (live < (+process.env.JOBS || 4) && i < N) { live++; one(J[i], i++); } if (!live && i >= N) { fs.rmSync(dir, { recursive: true, force: true }); console.log(`designs the page allows: ${N} worked out by the model, ${bad} wrong`); process.exitCode = bad ? 1 : 0; } }
next();
