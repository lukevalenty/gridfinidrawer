// The fold-out handle is the usual one since DEFAULTS[16]. Designs and links from before keep the handle they had, also where none was written down:  node tests/handle_test.js
'use strict';
const path = require('path'), up = f => require(path.join(__dirname, '..', f)), D = require('./designs.js'), S = up('sharecode.js'), Drawers = up('drawers.js'), Shared = up('shared.js'), Design = up('design.js')(D.defs.params), wrong = [], J = JSON.stringify; let n = 0;
const has = (ok, ...w) => { n++; if (!ok) wrong.push(w.map(x => typeof x === 'string' ? x : J(x)).join(' ')); }, NOW = S.DEFAULTS.length - 1, FIRST = 16;
const list = st => Drawers.list(Design.look(st)), open = (params, defaults, use = 'workshop') => Design.read({ v: 2, ...(defaults === undefined ? {} : { defaults }), bed: 'p1s', chosen: true, use, load: 'medium', params });
const pulls = st => list(st).filter(d => d.type === 'bins').map(d => d.pull);
for (const defaults of [undefined, ...Array(FIRST).keys()]) for (const params of [{}, { drawer_bin_units: [6, 4, 8] }, { bin_units: 4 }, { drawer_slides: 'simple' }, { drawer_slides: 'simple', simple_drawer_build: 'one_piece' }]) {
  const st = open(params, defaults); has(pulls(st).every(p => p === 'original'), 'an old design got another handle', defaults, params, pulls(st));
  // written down again by this page, and opened from its link
  has(pulls(Design.read(Design.write(st))).every(p => p === 'original'), 'saved again', defaults, params); has(pulls(Design.read(S.decode(S.encode(Design.forLink(st, ''))))).every(p => p === 'original'), 'its link', defaults, params);
  // a new drawer in it is like the others
  const more = Design.read(Design.write({ ...st, params: { ...st.params, num_drawers: 4, drawer_bin_units: [...(params.drawer_bin_units || [6, 6, 6]), 6] } })); has(pulls(more).every(p => p === 'original'), 'a drawer more', defaults, params, pulls(more));
  has(!(params.simple_drawer_build && !st.told.some(t => /separate front/.test(t))), 'nothing is said about the separate fronts', defaults);
}
for (const [w, want] of [[4, 'flip_pull'], [2, 'original']]) for (const defaults of [0, 9, 15]) has(pulls(open({ grid_width: w }, defaults, 'carry')).every(p => p === want), 'an old carry case', w, defaults);
// what is new: where it fits, else the standard one, and nobody chose that: nothing differs from the others
for (const [params, want] of [[{}, 'fff'], [{ drawer_bin_units: [6, 4, 8] }, 'fof'], [{ grid_width: 2 }, 'ooo'], [{ drawer_slides: 'simple', simple_drawer_build: 'one_piece', drawer_bin_units: [4, 4, 6] }, 'off'], [{ handle_style: 'original' }, 'ooo'], [{ handle_style_each: ['', 'original', ''] }, 'fof']]) {
  const st = open(params, NOW), L = list(st); has(pulls(st).map(p => ({ flip_pull: 'f', original: 'o', none: 'n' })[p]).join('') === want, 'a new design', params, pulls(st));
  has(!(params.handle_style_each ? 0 : L.some(d => d.wish !== L[0].wish)), 'a drawer without room for it counts as different', params);
}
// drawers without sliders: from before with a front of their own, now in one piece wherever that is possible and the bed is big enough
const Rules = up('rules.js'), made = (st, bed = 'h3c') => { st = { ...st, bed }; const V = Rules.valueOf(Design, st); return Drawers.list(V).map(d => ({ body_front: 'b', one_piece: 'o' })[d.made] || '-').join(''); }, simple = { drawer_slides: 'simple' };
for (const defaults of [undefined, ...Array(FIRST).keys()]) for (const params of [simple, { ...simple, grid_width: 2 }, { ...simple, handle_style: 'none' }, { drawer_slides_each: ['', 'simple'] }]) {
  const st = open(params, defaults), want = params.drawer_slides ? 'bbb' : '-b-'; has(made(st) === want, 'an old design is made another way', defaults, params, made(st));
  has(made(Design.read(Design.write(st))) === want, 'saved again: made another way', defaults, params); has(made(Design.read(S.decode(S.encode(Design.forLink(st, ''))))) === want, 'its link: made another way', defaults, params);
}
for (const [params, want, bed] of [[simple, 'boo'], [{ ...simple, handle_style: 'original' }, 'bbb'], [{ ...simple, handle_style: 'none' }, 'boo'], [{ ...simple, grid_width: 2 }, 'bbb'], [{ ...simple, grid_width: 1, handle_style: 'none' }, 'boo'], [{ ...simple, grid_width: 7, grid_depth: 7 }, 'bbb'],
  [{ ...simple, grid_width: 6, grid_depth: 5 }, 'boo'], [{ ...simple, grid_width: 6, grid_depth: 5 }, 'bbb', 'p1s'], [{ ...simple, drawer_bin_units: [6, 4, 6], handle_style_each: ['', '', 'original'] }, 'bob'], [{ drawer_slides_each: ['', 'simple'] }, '-o-'], [{ ...simple, simple_drawer_build: 'body_front' }, 'bbb'], [{}, '---']])
  has(made(open(params, NOW), bed) === want, 'a new design is made another way', params, bed, made(open(params, NOW), bed));
// drawers in one piece with a place for the fold-out handle and those without are different parts: each gets its own print
{ const Plater = up('plater.js'), V = Rules.valueOf(Design, open({ ...simple, num_drawers: 5, handle_style_each: ['', '', 'none', '', 'none'] }, NOW)), all = Object.fromEntries(D.defs.params.map(p => [p.name, V(p.name)]));
  for (const paint of [null, { body: {}, text: {}, use: {}, piece: {} }]) { const got = Plater.partsPlan(all, { bed: 'h3c', paint }).filter(e => e.part === 'drawer_body' && e.ks.length && !e.ks.includes(0)).map(e => e.ks.join()).sort().join(' '); has(got === '1,3 2,4', 'drawers in one piece with other handles are one part', got); } }
if (wrong.length) { console.log(`HANDLES: ${wrong.length} of ${n} wrong\n  ` + wrong.slice(0, 8).join('\n  ')); process.exit(1); }
console.log(`Handles: ${n} checks. Designs from before ${FIRST} keep theirs, new ones fold out where it fits, and simple drawers are in one piece where they can be.`);
