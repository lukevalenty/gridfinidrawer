// Rounded edges and the QR code on the back are the usual ones since DEFAULTS[20]. Designs and links from before keep the edges they had, also where nothing was written down; but the address is on the back of every cabinet (ATTRIBUTION.md):  node tests/edges_test.js
'use strict';
const path = require('path'), up = f => require(path.join(__dirname, '..', f)), D = require('./designs.js'), S = up('sharecode.js'), Design = up('design.js')(D.defs.params), wrong = [], J = JSON.stringify; let n = 0;
const has = (ok, ...w) => { n++; if (!ok) wrong.push(w.map(x => typeof x === 'string' ? x : J(x)).join(' ')); }, NOW = S.DEFAULTS.length - 1, FIRST = 20;
const round = st => Design.look(st)('safe_edges'), open = (params, defaults, use = 'workshop', auto) => Design.read({ v: 2, ...(defaults === undefined ? {} : { defaults }), ...(auto ? { auto } : {}), bed: 'p1s', chosen: true, use, load: 'medium', params });
const all = (st, want, ...w) => { has(round(st) === want, ...w, 'opened'); has(round(Design.read(Design.write(st))) === want, ...w, 'saved again'); has(round(Design.read(S.decode(S.encode(Design.forLink(st, ''))))) === want, ...w, 'its link'); };
for (const defaults of [undefined, ...Array(FIRST).keys()]) {
  all(open({}, defaults), false, 'an old design got round edges', defaults); all(open({}, defaults, 'carry'), true, 'an old carry case lost its round edges', defaults);
  all(open({}, defaults, 'workshop', { safe_edges: false }), false, 'an old design that says so', defaults); all(open({}, defaults, 'carry', { safe_edges: true }), true, 'an old carry case that says so', defaults);
  for (const use of ['workshop', 'carry']) for (const v of [true, false]) all(open({ safe_edges: v }, defaults, use), v, 'an old choice', defaults, use, v);
}
for (const use of ['workshop', 'carry']) { all(open({}, NOW, use), true, 'a new design', use); all(open({ safe_edges: false }, NOW, use), false, 'straight by choice', use); }
const back = st => Design.look(st)('back_code'), code = (st, want, ...w) => { for (const x of [st, Design.read(Design.write(st)), Design.read(S.decode(S.encode(Design.forLink(st, ''))))]) has(back(x) === want, ...w, back(x)); };
for (const defaults of [undefined, ...Array(FIRST).keys(), NOW]) { code(open({}, defaults), 'code', 'no code on the back', defaults); code(open({ back_code: 'none' }, defaults), 'link', 'a cabinet without the address', defaults); code(open({ back_code: 'link' }, defaults), 'link', 'only the address, by choice', defaults); }
const opts = D.defs.params.find(p => p.name === 'back_code').options.map(o => o.value); has(J(opts) === '["link","code"]', 'a way to leave the address out', opts);
console.log(wrong.length ? `edges: ${wrong.length} of ${n} WRONG\n` + wrong.slice(0, 20).join('\n') : `edges: ${n} checks, all right`); process.exit(wrong.length ? 1 : 0);
