// The configurator's own list of what to print for a set-up (configurator/plater.js partsPlan), as JSON.
//   node print_plan.js MODEL.scad 'grid_width=2' 'floor_blocks="flat"' ...
global.window = {};
const fs = require('fs'), path = require('path'), [,, M, ...D] = process.argv, art = path.join(__dirname, '../configurator');
eval(fs.readFileSync(path.join(art, 'customizer.js'), 'utf8') + ';global.C=typeof Customizer!=="undefined"?Customizer:window.Customizer');
const P = require(path.join(art, 'plater.js')), d = path.dirname(M), files = { 'gridfinidrawer.scad': fs.readFileSync(M, 'utf8') };
for (const f of fs.readdirSync(d + '/lib')) files['lib/' + f] = fs.readFileSync(d + '/lib/' + f, 'utf8');
const v = {}; for (const p of [].concat(...Object.values(C.parse(files, 'gridfinidrawer.scad')).map(g => Array.isArray(g) ? g : g && g.params ? g.params : []))) if (p && p.name) v[p.name] = p.value === undefined ? p.default : p.value;
for (const a of D) { const i = a.indexOf('='); v[a.slice(0, i)] = JSON.parse(a.slice(i + 1)); }
console.log(JSON.stringify({ params: v, plan: P.partsPlan(v, {}) }));
