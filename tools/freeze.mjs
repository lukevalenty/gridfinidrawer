// Keeps the design of today for good, so that the page can make spare parts for its cabinets when the joints have changed (configurator/released.js). Run it once, when a design is released:
//   node tools/freeze.mjs            the newest design of configurator/sharecode.js (DESIGNS), from the files as they are now. Run configurator/build.sh first
//   node tools/freeze.mjs N --from FOLDER      design N, from another copy of the project
// It writes configurator/released/N.gz and its line in index.json. A design that is there already is never written again: what people have printed does not change any more.
import { createRequire } from 'node:module'; import { createHash } from 'node:crypto'; import { gzipSync } from 'node:zlib'; import fs from 'node:fs'; import path from 'node:path';
const here = path.resolve(import.meta.dirname, '..'), args = process.argv.slice(2), i = args.indexOf('--from'), from = i < 0 ? here : path.resolve(args.splice(i, 2)[1]), S = createRequire(import.meta.url)(path.join(here, 'configurator/sharecode.js'));
const n = Number(args[0] || S.NOW), out = path.join(here, 'configurator/released'), index = path.join(out, 'index.json'), all = fs.existsSync(index) ? JSON.parse(fs.readFileSync(index, 'utf8')) : {}, stop = t => { console.error(t); process.exit(1); };
if (!S.DESIGNS.some(d => d.n === n)) stop(`There is no design ${n} in DESIGNS (configurator/sharecode.js).`); if (all[n]) stop(`Design ${n} is kept already, and it stays as it is. New joints are a new design: see CONTRIBUTING.md.`);
// the scripts that know its parts, and all they need. The page gives them the rules for links, which are the same for all designs
const code = {}, GIVEN = /^link(model|words|refs)\.js$/, take = f => { if (code[f] || GIVEN.test(f)) return; const p = path.join(from, 'configurator', f); if (!fs.existsSync(p)) stop(`${f} is missing. Run configurator/build.sh first.`); code[f] = fs.readFileSync(p, 'utf8'); for (const m of code[f].matchAll(/(?:require|from|get)\('\.\/([\w-]+\.js)'/g)) take(m[1]); };
['customizer.js', 'design.js', 'rules.js', 'plater.js', 'units.js', 'backcode.js'].forEach(take);
const lib = path.join(from, 'model/lib'), files = Object.fromEntries(['gridfinidrawer.scad', 'roll_cover.scad', ...fs.readdirSync(lib).filter(f => f.endsWith('.scad')).sort().map(f => 'lib/' + f)].map(f => [f, fs.readFileSync(path.join(from, 'model', f), 'utf8')]));
const b = gzipSync(JSON.stringify({ design: n, files, code }), { level: 9 }); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, `${n}.gz`), b);
all[n] = { sha256: createHash('sha256').update(b).digest('hex') }; fs.writeFileSync(index, '{\n' + Object.entries(all).map(([k, v]) => `  "${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
console.log(`design ${n}: ${Object.keys(files).length} files of the model, ${Object.keys(code).length} scripts (${Object.keys(code).join(', ')}), ${(b.length / 1e3).toFixed(0)} kB`);
