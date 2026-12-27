#!/usr/bin/env node
// Design cabinets without the page: check plain settings, get the link for them, and read a link back. Needs Node 18 or later and nothing else, no network either.
// It runs the page's own files (configurator/plain.js and what that uses), so it always says the same as the page. The settings: configurator/llms.txt.
// configurator/build.sh packs it with everything it needs into one file, configurator/cabinet.js, for those without a copy of the repository.
//   As a module: const { check, read, sizes } = require('./tools/cabinet.js');  each takes the same settings and gives what --json prints.
'use strict';
const fs = require('fs'), path = require('path');
const PAGE = 'https://lukevalenty.github.io/gridfinidrawer/';
const HELP = `Designs GridfiniDrawer cabinets and makes the links that open them.

  node cabinet.js check SETTINGS          what comes out, what was changed or does not fit, and the link
  node cabinet.js read LINK               a link as plain settings, to change them
  node cabinet.js sizes --printer P1S     what is possible: every width and depth, how high, how many drawers

SETTINGS: a file, - (standard input), or the settings themselves, as JSON or as in a link: "printer=P1S&width=4&depth=4&drawers=6:Screws,thin:Pencils".
  An ordinary link works too.

  --json          the whole answer as JSON
  --match         make several cabinets look like one piece
  --fix           an ordinary link: change what does not fit (plain settings are always made to fit)
  --printer P1S, --weight heavy, --set lock=yes
                  one more setting for check or sizes (--set can be repeated)
  --page ADDRESS  the page that links open (${PAGE})

Exit code: 0 all is well, 1 something was changed, left out or does not fit (the answer says what), 2 there was nothing to read.
The guide: ${PAGE}llms.txt  Every setting: ${PAGE}llms-full.txt
`;
// the settings of the model, from its own files (in one file: packed with it)
function definitions() {
  if (typeof PACKED !== 'undefined') return PACKED;                                                     // eslint-disable-line no-undef
  // bins_layout.js is made from the model and not in the repository: a fresh copy gets it here
  const conf = path.join(__dirname, '..', 'configurator'); if (!fs.existsSync(path.join(conf, 'bins_layout.js'))) require('child_process').execFileSync(process.execPath, [path.join(conf, 'scad2js.mjs')], { stdio: 'ignore' });
  const dir = path.join(__dirname, '..', 'model'), files = { 'gridfinidrawer.scad': fs.readFileSync(path.join(dir, 'gridfinidrawer.scad'), 'utf8') };
  for (const f of fs.readdirSync(path.join(dir, 'lib'))) if (f.endsWith('.scad')) files['lib/' + f] = fs.readFileSync(path.join(dir, 'lib', f), 'utf8');
  return require('../configurator/customizer.js').parse(files, 'gridfinidrawer.scad').params;
}
let made = null, page = PAGE;
function plain() {
  if (made) return made;
  const C = '../configurator/', defs = definitions(), Design = require('../configurator/design.js'), Plain = require('../configurator/plain.js'), design = Design(defs);
  // looks.js is written for the page: it gets what it expects there
  const window = { gfd: { design } }, looks = typeof PACKED_LOOKS !== 'undefined' ? PACKED_LOOKS : new Function('window', 'Fit', 'Drawers', 'Paint', fs.readFileSync(path.join(__dirname, C, 'looks.js'), 'utf8'));      // eslint-disable-line no-undef
  looks(window, require('../configurator/fit.js'), require('../configurator/drawers.js'), require('../configurator/paint.js'));
  return made = Plain({ design: () => design, defs: () => defs, looks: () => window.Looks, address: () => page });
}
const check = (settings, options) => plain().check(settings, options);
const read = link => { const P = plain(), r = P.open(link) || P.read(link, { fix: false }); return P.write(r); };
const sizes = settings => plain().possible(settings || {});
const careful = text => require('../configurator/careful.js').all(text);      // things that do not belong into an open bin: [{ id, never, say }]
module.exports = { check, read, sizes, careful, definitions, text: settings => plain().text(settings), plain, PAGE };

// ---------------------------------------------------------------- the command line
const mm = s => [s.width, s.depth, s.height].filter(x => x !== undefined).map(x => Math.round(x)).join(' x ') + ' mm';
function show(a) {
  const out = [], say = (head, l) => { if (l.length) out.push('', head, ...l.map(t => '  - ' + t)); };
  if (a.stacks) { out.push(`${a.name || 'Arrangement'}: ${mm(a.size_mm)} outside (width x depth x height, with handles)`); a.stacks.forEach((s, i) => out.push(`  stack ${i + 1}, bottom first: ${s.join(', ')}`)); }
  for (const c of a.cabinets) {
    if (c.only_bins) { out.push('', `${c.name || 'Bins'}, no cabinet, for a drawer that is ${Math.round(c.size_mm.width)} x ${Math.round(c.size_mm.depth)} mm inside: ${c.bins.join(', ') || 'none yet'}`); continue; }
    out.push('', `${c.name || 'Cabinet'}${c.count > 1 ? ` (${c.count} times)` : ''}: ${mm(c.size_mm)} outside, ${c.width} wide and ${c.depth} deep, for ${c.printer ? `the ${c.printer}` : 'no printer yet'}${c.prints ? '' : ' (TOO BIG FOR IT)'}`);
    out.push('  ' + [`${c.colors.cabinet}, drawers ${c.colors.drawers}, labels ${c.colors.labels}`, c.feet === 'none' ? 'no feet' : `feet: ${c.feet}`, c.lock ? 'with a lock' : 'no lock', c.carry_handle && 'a carry handle', c.covered_drawers && 'covered drawers', c.rounded_edges && 'rounded edges'].filter(Boolean).join('; '), '  Drawers, from the bottom up:');
    for (const d of c.drawers) out.push(`  ${d.place}. ${d.label || '(no label)'}: ${d.units ? `height ${d.units}` : d.kind}, ${d.bottom}${d.compartments ? ` (${d.compartments})` : ''}${d.lanes ? ` (${d.lanes} lanes, up to ${d.thickest_mm} mm thick)` : ''}, inside ${mm(d.inside_mm)}${d.kind === 'ordinary' && !d.sliders ? ', no sliders' : ''}${d.handle && d.handle !== 'standard' ? `, ${d.handle === 'none' ? 'no' : d.handle} handle` : ''}${d.max_kg ? `, up to ${d.max_kg} kg` : ''}${d.bins ? `; bins: ${d.bins.join(', ')}` : ''}`);
  }
  say('Changed or left out:', a.changed); say('Problems:', a.problems); say('What would help:', a.fixes); say('Mind:', a.warnings); say('Notes:', a.notes);
  out.push('', !a.ok ? 'The link as it is now:' : a.warnings.length ? 'It works, but read what stands under “Mind”. The link for your user:' : 'All is well. The link for your user:', a.link); return out.join('\n').trim();
}
function main(args) {
  const o = { set: [] }, rest = []; let bad = '';
  for (let i = 0; i < args.length; i++) {
    const a = args[i], m = /^--([a-z]+)(?:=([\s\S]*))?$/.exec(a); if (!m) { if (a === '-h') o.help = true; else rest.push(a); continue; }
    if (['json', 'match', 'fix', 'help'].includes(m[1])) o[m[1]] = true; else if (['page', 'printer', 'weight', 'set'].includes(m[1])) { const v = m[2] ?? args[++i]; if (v === undefined) bad = `--${m[1]} needs a value.`; else if (m[1] === 'set') o.set.push(v); else o[m[1]] = v; } else bad = `There is no --${m[1]}.`;
  }
  const what = rest.shift(), stop = t => { if (o.json) console.log(JSON.stringify({ ok: false, error: t }, null, 1)); else console.error(t); return 2; };
  if (bad) return stop(bad); if (o.help || !what || what === 'help') { console.log(HELP); return what || o.help ? 0 : 2; } if (!['check', 'read', 'sizes'].includes(what)) return stop(`There is no ${what}. Possible: check, read, sizes.`);
  if (o.page) { if (!/^https?:\/\/[^\s#]+$/.test(o.page)) return stop('--page needs an address like ' + PAGE); page = o.page; }
  const more = [...(o.printer ? ['printer=' + encodeURIComponent(o.printer)] : []), ...(o.weight ? ['weight=' + encodeURIComponent(o.weight)] : []), ...o.set].join('&');
  try {
    if (what === 'sizes') {
      const a = plain().possible(more + (rest.length ? '&' + rest.join('&') : '') || {}); if (o.json) { console.log(JSON.stringify(a, null, 1)); return a.changed.length ? 1 : 0; }
      console.log([`${a.printer || 'No printer chosen: the largest one'}, bed ${a.bed_mm.width} x ${a.bed_mm.depth} mm, up to ${a.max_kg} kg in one drawer`, '', 'wide deep   outside mm (with handles)   highest mm   most drawers of height 4', ...a.sizes.map(s => `${String(s.width).padStart(4)} ${String(s.depth).padStart(4)}   ${mm(s.size_mm).padEnd(25)}   ${String(Math.round(s.most_height_mm)).padStart(10)}   ${s.most_drawers_of_4}`), ...a.changed.map(t => 'Changed: ' + t), ...a.notes].join('\n')); return a.changed.length ? 1 : 0;
    }
    let t = rest.join('&'); if (!t || t === '-') { if (!t && process.stdin.isTTY) return stop(`What should ${what} read? Give it settings, a link, a file or - for the standard input.`); t = fs.readFileSync(0, 'utf8'); } else if (rest.length === 1 && t.length < 1000 && fs.existsSync(t) && fs.statSync(t).isFile()) t = fs.readFileSync(t, 'utf8');
    t = t.replace(/^\ufeff/, '').trim(); if (!/^[{[]/.test(t) && /\n/.test(t) && !/https?:/.test(t)) t = t.split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('//')).join('&');       // one setting on each line
    if (what === 'read') { const s = read(t); console.log(o.json ? JSON.stringify(s, null, 1) : `${page}#${plain().text(s)}\n\n${JSON.stringify(s, null, 1)}`); return 0; }
    const P = plain(), own = more && !/^[{[]/.test(t) ? P.find(t) : t; if (own === null) return stop('This is an ordinary link: --printer, --weight and --set cannot change it. Turn it into settings with “read”, change them, and check those.'); if (own !== t) t = own;
    const a = check(more ? (/^[{[]/.test(t) ? { ...Object.fromEntries(more.split('&').map(x => { const i = x.indexOf('='); return [x.slice(0, i), decodeURIComponent(x.slice(i + 1))]; })), ...JSON.parse(t) } : t + '&' + more) : t, o);
    console.log(o.json ? JSON.stringify(a, null, 1) : show(a)); return a.ok ? 0 : 1;
  } catch (e) { return stop(e.plain ? e.message : /damaged/.test(e.message) ? 'This link is damaged. Perhaps a part of it was lost when it was copied.' : /newer/.test(e.message) ? 'This link was made by a newer version. Get the newest files.' : `This does not work: ${e.message}`); }
}
if (require.main === module) process.exitCode = main(process.argv.slice(2));
