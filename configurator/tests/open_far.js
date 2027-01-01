// How far a drawer opens in the picture (Units.opens) is what the model says: node configurator/tests/open_far.js        needs the desktop OpenSCAD (OPENSCAD=/path/to/openscad)
'use strict';
const { spawnSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), { U, defs } = require('./designs.js');
const root = path.join(__dirname, '../../model'), base = Object.fromEntries(defs.params.map(p => [p.name, p.value])), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-far-')); let bad = 0, n = 0;
const lit = v => typeof v === 'string' ? JSON.stringify(v) : Array.isArray(v) ? `[${v.map(lit).join()}]` : String(v);
for (const depth of [2, 3, 4, 5, 6, 7, 8]) for (const wall of [7.5, 9]) {
  const set = { grid_width: 5, grid_depth: depth, wall_thickness: wall, num_drawers: 2, covered_drawers: true }, f = path.join(dir, 'far.scad');
  const kinds = [['on sliders, 4 units', { drawer_bin_units: [4, 6] }, 'open_far()'], ['low on sliders', { drawer_bin_units: [Drawers().LOW[0], 6] }, 'open_far()'], ['thin on sliders', { drawer_bin_units: ['one layer', 6] }, 'open_far()'], ['on sliders', { drawer_bin_units: [6, 6] }, 'open_far()'], ['without sliders', { drawer_bin_units: [6, 6], drawer_slides_each: ['simple', ''] }, 'cl_open()'], ['low', { drawer_bin_units: [Drawers().LOW[0], 6], drawer_slides_each: ['simple', ''] }, 'wr_open()'], ['thin', { drawer_bin_units: ['one layer', 6], drawer_slides_each: ['simple', ''] }, 'wr_open()'], ['slim', { drawer_bin_units: ['slim', 6] }, 'open_far()']];
  for (const [name, more, ask] of kinds) { if (/thin|low/.test(name) && depth < 3) continue;
    const s = { ...base, ...set, ...more }, D = Drawers().list(s)[0], got = U.opens({ ...s }, D); fs.writeFileSync(f, `include <${root}/gridfinidrawer.scad>\npart = "none";\n${Object.entries({ ...set, ...more }).map(([k, v]) => `${k} = ${lit(v)};`).join('\n')}\nin_drawer(0) echo(far = ${ask});\n`);
    fs.rmSync(path.join(dir, 'x.echo'), { force: true }); const r = spawnSync(process.env.OPENSCAD || '/opt/homebrew/bin/openscad', ['--backend=manifold', '--export-format', 'echo', '-o', path.join(dir, 'x.echo'), f], { encoding: 'utf8' }), t = fs.existsSync(path.join(dir, 'x.echo')) ? fs.readFileSync(path.join(dir, 'x.echo'), 'utf8') : '', m = /far = ([\d.]+)/.exec(t); n++;
    if (!m || Math.abs(m[1] - got) > 0.01) { bad++; console.error(`WRONG ${depth} deep, ${name}: ${got}, the model says ${m ? m[1] : (/ERROR.*/.exec(t + r.stderr) || [t])[0].slice(0, 300)}`); } else if (process.env.ALL) console.log(depth, wall, name, got);
  }
}
function Drawers() { return require('../drawers.js'); }
fs.rmSync(dir, { recursive: true, force: true }); console.log(`open drawers: ${n} compared with the model, ${bad} wrong`); process.exit(bad ? 1 : 0);
