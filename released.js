// RELEASED DESIGNS. Parts of one design fit each other; parts of two designs do not (sharecode.js: DESIGNS). A link, a QR code and a saved project say which one their parts were made with. For a spare part the page
// keeps every released design as it was: the model's files and the few scripts that know its parts, packed in released/<n>.gz (tools/freeze.mjs). It is loaded only when somebody needs such a part. Nothing new is made from it.
//   Released.load(n, from)       a promise of the design: { n, files, M } with M: its own scripts (Design, Rules, Plater, Units, Fit, Drawers, BackCode) and params. n: an older one; today's is now() in the page
//   Released.cabinet(R, o, bed, x)   one cabinet, ready for its parts. o: a design object of any age (design.js); bed: the printer to print on. x: { beds: today's printers, colorFits, feetIn (fit.js), code(o): its link, no: its number }
//       -> { get, list (its drawers), paint, base: ['name=value'], places: [{ k, no, parts: [{ name, words, e }] }] }      k: the drawer, counted from below; -1: the cabinet itself. e: a part as in Plater.partsPlan
// Runs in node too (tests/released_test.js).
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, kept = new Map();
// the frozen scripts see only each other, and what is given to them
function unpack(box, given = {}) {
  const had = new Map(), need = name => {
    name = name.replace(/^\.\//, ''); if (given[name]) return given[name]; if (had.has(name)) return had.get(name).exports; if (!(name in box.code)) throw new Error(`design ${box.design} has no ${name}`);
    const m = { exports: {} }; had.set(name, m); new Function('module', 'exports', 'require', 'self', 'window', box.code[name]).call({}, m, m.exports, need, { Host: root.Host }, undefined); return m.exports;
  };
  const C = need('customizer.js'), M = { Customizer: C, params: C.parse(box.files, 'gridfinidrawer.scad').params };
  for (const [k, f] of Object.entries({ Design: 'design.js', Rules: 'rules.js', Plater: 'plater.js', Units: 'units.js', Fit: 'fit.js', Drawers: 'drawers.js', BackCode: 'backcode.js' })) M[k] = need(f);
  return { n: box.design, files: box.files, M, note: box.note || [] };      // note: [{ part, file, why }], parts that are newer than the design, because the one it had was faulty (same fit)
}
const gunzip = async b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
// from: where the files are (released/); tests read them from the disk. A file that did not arrive whole is never used
function load(n, get = f => fetch(`released/${f}`, f === 'index.json' ? { cache: 'no-cache' } : {}).then(r => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.arrayBuffer(); })) {
  if (!kept.has(n)) { const p = (async () => {
    const index = JSON.parse(new TextDecoder().decode(await get('index.json')))[n]; if (!index) throw new Error(`no design ${n}`); const b = await get(`${n}.gz`);
    if (root.crypto && root.crypto.subtle && hex(await root.crypto.subtle.digest('SHA-256', b)) !== index.sha256) throw new Error(`design ${n} is damaged`);
    return unpack(JSON.parse(await gunzip(b)), { 'linkmodel.js': node ? require('./linkmodel.js') : root.LinkModel });
  })(); kept.set(n, p); p.catch(() => kept.delete(n)); }
  return kept.get(n);
}
const BUILD = 'simple_drawer_build';
function cabinet(R, o, bed, x) {
  const { M } = R, D = M.Design(M.params), raw = n => (M.params.find(p => p.name === n) || {}).value, a = D.read(o), A = D.look(a), st = M.Fit.know(bed) ? D.read(o, bed) : a, P = st.params;
  // the shape of its feet is that of the cabinet, whatever it is printed on now. What is only color follows the printer
  for (const k of ['feet_style', 'foot_shape']) P[k] = A(k);
  const B = x.beds[bed] || x.beds[st.bed], look = D.look(st); if (look('back_code') === 'none') P.back_code = 'link';      // (the address is on every back)
  if (look('feet_style') === 'printed' && !x.feetIn(B, look)) P.feet_style = 'push_in';
  if (look('joint_marks') === 'color' && !x.colorFits(B, look)) { P.joint_marks = 'engraved'; if (look('lever_marks') === 'color') P.lever_marks = 'none'; }
  if (look('lock_marks') === 'inlay' && !x.colorFits(B, look, 'use')) P.lock_marks = 'engraved';
  const get = M.Rules.valueOf(D, st), all = Object.fromEntries(M.params.map(p => [p.name, get(p.name)])), L = M.Drawers.list(get), opts = { paint: st.paint, bed: st.bed };
  const set = { ...M.Fit.auto(st, n => n in P ? P[n] : raw(n)), ...P, [BUILD]: get(BUILD), ...M.BackCode.extra(get, bare => x.code(o, bare), st.paint, st.bed) };
  const base = Object.entries(set).filter(([k]) => k !== 'drawer_open').map(([k, v]) => `${k}=${M.Customizer.toScad(v)}`);
  const plan = M.Plater.partsPlan(all, { ...opts, joiningKeys: !!o.join && M.Fit.joins(get) }), no = x.no || 1, bare = n => x.bare(n), several = L.length > 1 || x.many || no > 1;
  const places = [...L.map((d, k) => ({ k, no: M.Drawers.no(k, L.length), d, parts: [] })).reverse(), { k: -1, no: 0, parts: [] }], at = k => places.find(p => p.k === k);
  const put = (k, e, name) => { const p = at(k), place = several && all.assembly_marks !== false ? { cab: no, drawer: p.no } : null; p.parts.push({ name, e: { ...e, qty: 1 }, place, words: place && x.worded(e.part) ? `${no}${p.no ? `-${p.no}` : ''} ${name}` : name }); };
  const sets = /^(labels|handles)/;
  for (const e of plan) {
    const one = e.one ?? e.label;
    if (sets.test(e.part) && one === undefined) continue;      // (one print for all drawers: below, one by one)
    if (one !== undefined) put(one, e, bare(e.name)); else if (e.ks) for (const k of e.ks) put(k, { ...e, ks: [k] }, bare(e.name)); else put(-1, e, bare(e.name));
  }
  // the label and the fold-out handle of a single drawer
  if (plan.some(e => sets.test(e.part) && (e.one ?? e.label) === undefined)) for (let k = 0; k < L.length; k++) for (const e of M.Plater.partsPlan({ ...all, label_texts: Array.from({ length: k + 1 }, (_, i) => i === k ? L[k].text : '') }, opts))
    if (/^labels/.test(e.part) && (e.label ?? k) === k && !L[k].mute || e.part === 'handles' && M.Drawers.grip(L[k]) === 'apart' && (e.one ?? k) === k) put(k, { ...e, over: { ...e.over, only_drawer: k }, ks: [k] }, bare(e.name));
  // a foot that was printed into the bottom and is worn: what is left of it comes out, and one that is pushed in goes into the same hollow
  if (get('feet') && get('feet_style') === 'printed' && !plan.some(e => e.part === 'tpu_feet')) { const over = { feet_style: 'push_in' }, e = M.Plater.partsPlan({ ...all, ...over }, opts).find(e => e.part === 'tpu_feet'); if (e) put(-1, { ...e, over: { ...e.over, ...over } }, bare(e.name)); }
  for (const p of places) { const seen = new Map(); p.parts = p.parts.filter(q => { const s = JSON.stringify([q.e.part, q.e.drawer, q.e.over]); return !seen.has(s) && seen.set(s, 1); }); }
  return { get, st, list: L, places: places.filter(p => p.parts.length), base, size: [get('grid_width'), get('grid_depth')] };
}
// what makes a part: its settings as the model's own commands. forPart: some parts have another file (units.js)
const ask = (R, c, e, part) => { const over = e.over || {}; return R.M.Units.forPart([...c.base.filter(d => !(d.slice(0, d.indexOf('=')) in over)), ...Object.entries(over).map(([k, v]) => `${k}=${R.M.Customizer.toScad(v)}`), `part=${JSON.stringify(part)}`, 'print_layout=true', `export_drawer=${e.drawer}`]); };
const now = files => ({ n: root.ShareCode.NOW, files, M: { Customizer: root.Customizer, params: root.gfd.params, Design: root.Design, Rules: root.Rules, Plater: root.Plater, Units: root.Units, Fit: root.Fit, Drawers: root.Drawers, BackCode: root.BackCode } });
const api = { load, unpack, cabinet, ask, now };
if (node) module.exports = api; else root.Released = api;
})(typeof self !== 'undefined' ? self : this);
