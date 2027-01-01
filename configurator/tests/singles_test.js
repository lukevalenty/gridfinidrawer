// "One part as an STL": every part of a design's plan is in the list, with a name of its own, can be made, and stands on the bed; a bottom that covers the drawer below comes with its small supports in the same file.
//   node configurator/tests/singles_test.js        needs the desktop OpenSCAD (OPENSCAD=/path/to/openscad) and scad.json (build.sh)
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), up = f => require(path.join(__dirname, '..', f)), { defs } = require('./designs.js');
const Rules = up('rules.js'), Fit = up('fit.js'), Plater = up('plater.js'), Labels = up('labels.js'), Units = up('units.js'), D = up('design.js')(defs.params), root = path.join(__dirname, '../../model'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-singles-'));
let bad = 0; const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } }, lit = v => typeof v === 'string' ? JSON.stringify(v) : Array.isArray(v) ? `[${v.map(lit).join()}]` : String(v);
const options = defs.params.find(p => p.name === 'part').options.map(o => o.value);
for (const v of options) if (v !== 'assembly') ok(`${v} has a name`, !!Labels.PARTS[v]);
const DESIGNS = {
  'covers, names in color, a lock': { grid_width: 4, grid_depth: 4, num_drawers: 2, covered_drawers: true, joint_marks: 'color', drawer_lock: 'blade', carry_handle: true, drawer_bin_units: [5, 6] },
  'covers beside a thin drawer, rubber feet': { grid_width: 3, grid_depth: 4, num_drawers: 2, covered_drawers: true, drawer_bin_units: [6, 'one layer'], drawer_bottoms: ['', 'pencils'], feet_style: 'push_in' },
  'a sliding cover, simple drawers': { grid_width: 4, grid_depth: 4, num_drawers: 3, drawer_bin_units: [6, 6, 8], drawer_slides_each: ['', 'simple', ''], drawer_covers: ['', '', 'sliding'], handle_style: 'original', floor_base: 'low' },
};
const jobs = []; let combs = 0, covers = 0;
for (const [name, params] of Object.entries(DESIGNS)) {
  const st = { use: 'workshop', load: 'medium', bed: 'h3c', params }; Rules.fit(D, defs.params, st); const get = Rules.valueOf(D, st), all = Object.fromEntries(defs.params.map(p => [p.name, get(p.name)])), o = { bed: st.bed, joiningKeys: Fit.joins(get) };
  const L = Plater.singles(all, { ...o, names: Labels.PARTS }, options), has = (part, drawer) => L.some(x => x.parts.includes(part) && x.drawer === drawer);
  for (const e of Plater.partsPlan(all, o)) for (const p of [e.part, ...(e.subs || []).map(s => s.part)]) ok(`${name}: ${p} of drawer ${e.drawer} is in the list`, has(p, e.drawer || 0));
  ok(`${name}: every name is there once`, new Set(L.map(x => x.name)).size === L.length && new Set(L.map(x => x.file)).size === L.length, L.map(x => x.file).join(' '));
  ok(`${name}: the cover's latch`, L.some(x => x.parts[0] === 'cover_latch') === (all.drawer_covers || []).includes('sliding'));
  ok(`${name}: the pins of the fronts, and no bars any more`, L.some(x => x.parts[0] === 'front_pin_left') && L.some(x => x.parts[0] === 'front_pin_right') && L.some(x => x.parts[0] === 'cover_pin_left') === (all.drawer_covers || []).includes('sliding') && !L.some(x => x.parts.some(p => /^top_bar/.test(p))));
  for (const e of L) { if (e.parts.length > 1) combs++; if (/^cover_/.test(e.parts[0])) covers++; if (e.parts[0] === 'drawer_floor' && all.covered_drawers && /BOTTOM/.test(e.name)) ok(`${name}: ${e.name} with its supports`, e.parts.includes('drawer_floor_supports')); jobs.push({ who: `${name}: ${e.name}`, e, all }); }
}
ok('there are bottoms with supports, and a sliding cover', combs >= 2 && covers >= 5, `${combs} ${covers}`);
const run = args => new Promise(r => { const c = spawn(process.env.OPENSCAD || '/opt/homebrew/bin/openscad', ['--backend=manifold', '--export-format=binstl', ...args]); let t = ''; c.stderr.on('data', b => { t += b; }); c.on('error', e => r(String(e))); c.on('close', () => r(t)); });
let next = 0; const low = b => { const v = new DataView(b.buffer, b.byteOffset, b.length), n = v.getUint32(80, true); let z = 1e9; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) z = Math.min(z, v.getFloat32(84 + 50 * i + 20 + 12 * k, true)); return z; };
async function one() { while (next < jobs.length) {
  const n = next++, { who, e, all } = jobs[n], files = [];
  for (const p of e.parts) {
    const set = Object.entries({ ...all, ...e.over }).filter(([k, v]) => k !== 'part' && k !== 'print_layout' && (!(k in all) || JSON.stringify(v) !== JSON.stringify(defs.params.find(q => q.name === k).value))).map(([k, v]) => `${k}=${lit(v)}`), out = path.join(dir, `${n}_${files.length}.stl`);
    const defines = Units.forPart([...set, `part="${p}"`, 'print_layout=true', `export_drawer=${e.drawer}`]), t = await run(['-o', out, ...defines.flatMap(d => ['-D', d]), path.join(root, /^cover_/.test(p) ? 'roll_cover.scad' : 'gridfinidrawer.scad')]);
    if (!fs.existsSync(out) || fs.statSync(out).size < 134) { ok(`${who} (${p}) can be made`, false, t.slice(-300)); continue; } ok(`${who} (${p}): no word the model does not know`, !/Ignoring unknown/.test(t), (/.*Ignoring unknown.*/.exec(t) || [''])[0].slice(0, 160)); files.push(fs.readFileSync(out)); fs.rmSync(out);
  }
  if (files.length !== e.parts.length) continue; const b = Plater.joinSTL(files); ok(`${who}: one whole file`, b.length === 84 + 50 * new DataView(b.buffer, b.byteOffset, b.length).getUint32(80, true) && b.length === files.reduce((a, f) => a + f.length - 84, 84));
  if (!/: only /.test(e.name)) ok(`${who} stands on the bed`, Math.abs(low(b)) < 0.02, low(b));
} }
Promise.all(Array.from({ length: +process.env.JOBS || 3 }, one)).then(() => { fs.rmSync(dir, { recursive: true, force: true }); if (bad) { console.error(`${bad} wrong`); process.exit(1); } console.log(`one part as an STL: ${jobs.length} files of ${Object.keys(DESIGNS).length} designs, ${combs} bottoms with their supports`); });
