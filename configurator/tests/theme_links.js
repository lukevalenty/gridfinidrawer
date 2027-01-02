// Links with themes have to open for ever, with every later version of the page, as the same theme with the same settings. (How a theme is drawn may still get better.)
//   node tests/theme_links.js          check      --add: new links for themes and settings that have none yet
// NEVER change or delete a line of theme_links.json once the page is out, and never move anything in themecodes.js: tools/theme_codes.mjs only adds at the end.
'use strict';
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f), up = f => path.join(__dirname, '..', f); globalThis.window = globalThis; require('vm').runInThisContext(fs.readFileSync(up('customizer.js'), 'utf8'));
const S = require(up('sharecode.js')), Design = require(up('design.js')), T = require(up('theming.js')), C = require(up('themecodes.js')), L = require(up('themes/load.js')), defs = Customizer.parse(JSON.parse(fs.readFileSync(up('scad.json'))).files, 'gridfinidrawer.scad').params, D = Design(defs); T.use(L, null);
const wrong = [], J = JSON.stringify, file = at('theme_links.json'), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { table: [], links: [] };
const code = t => S.encode(D.forLink(D.read({ v: 1, defaults: S.DEFAULTS.length - 1, use: 'workshop', load: 'medium', bed: 'h2c', params: { grid_width: 4, grid_depth: 4, num_drawers: 3 }, paint: { body: {}, text: {}, use: {}, piece: {}, theme: t } }))), opens = c => { const t = (D.read(S.decode(c)).paint || {}).theme; return t ? T.pack(t) : ''; };
// ---- the table only grows
old.table.forEach((e, i) => { const now = C[i]; if (!now || now[0] !== e[0]) { wrong.push(`theme ${i} was ${e[0]}, is ${now && now[0]}`); return; } e[1].forEach((k, j) => { if (J(now[1][j]) !== J(k) && !(k.length === 2 && now[1][j] && now[1][j][0] === k[0] && now[1][j][1] > k[1])) wrong.push(`${e[0]}: ${J(k)} was at place ${j}, now ${J(now[1][j])}`); }); });
// ---- every link opens as what stands beside it
for (const [c, p] of old.links) { let now; try { now = opens(c); } catch (e) { now = 'does not open: ' + e.message; } if (now !== p) wrong.push(`${c}\n    was ${p}\n    is  ${now}`); }
const have = new Set(old.links.map(l => l[1]));
if (process.argv.includes('--add') && !wrong.length) {
  for (const a of L.list) { const V = L.variations(a.id, 3), B = V.length ? V : [{ id: a.id, v: a.v, pal: 0, seed: a.id === 'topo' ? '0_23sfw_89c9w_3mh8_0_7r6_6nl_35_2t7_qj_0_1_fuji_zrnhj' : 1, knobs: {} }];
    const more = (a.knobs || []).flatMap(k => k.choices ? k.choices.map((_, i) => ({ ...B[0], knobs: { ...B[0].knobs, [k.id]: i } })) : [k.from, k.to].filter(v => typeof v === 'number').map(v => ({ ...B[0], knobs: { ...B[0].knobs, [k.id]: v } })));
    for (const r of [...B, ...more, { ...B[0], handle: 'plain', scoop: 'front', relief: 2, round: 'none', sides: 'none' }, { ...B[0], one: { 1: T.NONE } }]) { const p = T.pack(T.tidy(r), { share: true }); if (!p || have.has(p)) continue; const c = code(r); if (opens(c) !== p) { wrong.push(`${a.id}: ${p} comes back as ${opens(c)}`); continue; } have.add(p); old.links.push([c, p]); } }
  old.table = JSON.parse(J(C)); if (!wrong.length) fs.writeFileSync(file, `{"table":[\n${old.table.map(J).join(',\n')}\n],"links":[\n${old.links.map(J).join(',\n')}\n]}\n`);
}
// ---- no theme of today without a link here
for (const a of L.list) if (![...have].some(p => p.startsWith(a.id + '.') || p === a.id)) wrong.push(`no link for ${a.id}: node configurator/tests/theme_links.js --add`);
console.log(wrong.length ? `BAD  ${wrong.length}:\n${wrong.slice(0, 12).join('\n')}` : `links with themes: ${old.links.length} open as what they were`); process.exit(wrong.length ? 1 : 0);
