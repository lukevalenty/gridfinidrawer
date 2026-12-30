// How the cabinets of a project go together (instructions_together.js): every cabinet, key, plug and base comes exactly once, and in an order that can be done.   node tests/together_steps_test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), T = require('../together.js'), { defs } = require('./designs.js'), g = { console, performance }; g.window = g; vm.createContext(g);
g.Instructions = {}; vm.runInContext(fs.readFileSync(path.join(__dirname, '../instructions_together.js'), 'utf8'), g, { filename: 'instructions_together.js' });
const I = g.InstructionsTogether, base = Object.fromEntries(defs.params.map(p => [p.name, p.value])), W = o => { const s = { ...base, grid_width: 4, grid_depth: 4, num_drawers: 2, feet_style: 'solid', foot_shape: 'L', ...o }; return k => s[k]; }, near = (a, b) => Math.abs(a - b) < 0.5;
let bad = 0, checks = 0, seed = 11; const ok = (c, t) => { checks++; if (!c) { bad++; if (bad < 30) console.log('WRONG', t); } }, r = () => (seed = seed * 48271 % 2147483647) / 2147483647, pick = a => a[Math.floor(r() * a.length)];
// boxes for the pictures: every cabinet has one piece, named after its place
const mesh = (a, b) => ({ box: [a, b] }), part = kind => ({ mesh: kind, inks: [], paint: 'joining', at: [0, 0, 0] });
function make(layout, plugged) {
  const b = T.board(layout, true), kit = { mesh: new Map() }, parts = {}, C = layout.flatMap((col, c) => col.map((get, r) => { const S = T.shape(get), at = b.place[c][r], id = `cab ${c}.${r}`; kit.mesh.set(id, mesh([S.x0, S.y0, S.z0], [S.x1, S.y1, S.z1]));
    return { id, c, r, at, S, name: id, look: id, low: at[2] + S.z0, high: at[2] + S.z1, x0: at[0] + S.x0, x1: at[0] + S.x1, y0: at[1] + S.y0, y1: at[1] + S.y1, pieces: [{ mesh: id, inks: [], paint: '', at }] }; }));
  for (const k of ['sbs_key', 'sbs_tall_key', 'sbs_plug0', 'sbs_plug1', 'sbs_plug2', 'sbs_plug3', 'ring', 'foot', 'shim']) kit.mesh.set(k, mesh([-10, -7, 0], [10, 7, 4])); for (const k of ['sbs_key', 'sbs_tall_key', 'sbs_plug']) parts[k] = part(k === 'sbs_plug' ? 'sbs_plug0' : k);
  if (b.base) for (const c of C) if (!c.r) { c.base = [{ ...part('ring'), at: c.at }]; c.feet = [0, 1, 2, 3].map(i => ({ ...part('foot'), at: [c.at[0], c.at[1] + i, 0] })); c.shim = { ...part('shim'), at: c.at }; }
  const plugs = plugged ? b.plugs : [], bits = I.bitsOf(b, plugs, C, parts); return { b, C, plugs, bits, plan: I.steps({ C, bits, base: b.base, parts, kit, plan: [] }) };
}
function check(name, layout, plugged) {
  const { b, C, plugs, bits, plan } = make(layout, plugged), key = q => q.mesh + ' ' + q.at.map(v => Math.round(v * 10)), home = new Map(C.map(c => [key(c.pieces[0]), c])), small = new Map(bits.map(x => [key(x.piece), x])), set = new Map(C.filter(c => layout.length === 1 && !c.r && !b.base).map(c => [c, [-1, 0]])), done = new Map(), S = plan.steps, titles = S.map(s => s.id).join(' ');
  ok(new Set(bits.map(x => key(x.piece))).size === bits.length, `${name}: two small parts in one place`);
  // nothing hangs in the air: a plug is only there with its cabinet
  const there = (s, i) => [...s.done, ...s.still].forEach(p => { const x = small.get(key(p)); if (x && x.kind === 'sbs_plug' && s.id !== 'plugs') ok([...s.done, ...s.still].some(q => key(q) === key(x.cells[0].pieces[0])), `${name}: ${s.id} has a plug without its cabinet`); });
  S.forEach((s, i) => { there(s, i);
    ok(s.no === i + 1 && s.title && !/undefined|NaN/.test(s.title + JSON.stringify(s.parts.map(p => p.name))), `${name}: step ${i + 1}: ${s.title}`); 
    // (the plugs in the bottoms are drawn with the rows apart)
    if (s.id === 'plugs') { const l = bits.filter(x => x.kind === 'sbs_plug' && !x.top); ok(!i && s.move[0].pieces.length === l.length, `${name}: plugs in the bottoms`); for (const x of l) done.set(x, [i, 0]); return; }
    s.move.forEach((m, n) => { ok(m.path[m.path.length - 1].t.every(v => !v), `${name}: ${s.id} does not end in its place`); ok(s.id === 'stand' || Math.abs(m.path[0].t[2]) + Math.abs(m.path[0].t[0]) > 5 || /^(bases|row)$/.test(s.id) && s.move.length > 2, `${name}: ${s.id} does not move`); for (const p of m.pieces) {
      const c = home.get(key(p)), x = small.get(key(p));
      if (c && s.id !== 'stand') {
        ok(!set.has(c), `${name}: ${c.id} comes twice (${titles})`); set.set(c, [i, m.turn]);
        if (c.r) { const under = C.find(q => q.c === c.c && q.r === c.r - 1); ok(set.has(under) && set.get(under)[0] < i, `${name}: ${c.id} is set on nothing`); for (const o of bits) if (o.top && near(o.z, c.low) && o.cells.includes(under)) ok(done.has(o) && done.get(o)[0] < i, `${name}: ${c.id} covers a pocket that is still empty (${titles})`); }
      }
      if (x && s.id !== 'stand') { const again = done.has(x); if (/^(base$|set@)/.test(s.id) || s.id === 'row' && x.kind === 'sbs_plug') ok(again && (x.kind !== 'sbs_plug' || m.pieces.includes(x.cells[0].pieces[0])), `${name}: a ${x.kind} comes with a cabinet it is not in`); else { ok(!again, `${name}: a ${x.kind} comes twice (${titles})`); done.set(x, [i, m.turn]); if (x.top) ok(x.cells.filter(c => c.high < x.z + 1).every(c => set.has(c) || S.slice(0, i).some(q => q.id === 'stand' && q.move[0].pieces.some(y => key(y) === key(c.pieces[0])))), `${name}: a ${x.kind} goes into a top that is not there (${titles})`); } }
    } });
    // cabinets that lie on their backs together stand after that step
    if (s.id === 'stand') for (const p of s.move[0].pieces) { const c = home.get(key(p)); if (c) set.set(c, [i, 0]); }
  });
  ok(C.every(c => set.has(c)), `${name}: not every cabinet has its step (${titles})`); ok(bits.every(x => done.has(x)), `${name}: not every key and plug has its step (${titles})`);
  // half keys: the cabinet on the left comes first, the other one down onto it
  for (const x of bits) if (!x.top && x.kind === 'sbs_key' && (b.base || x.cells[0].r)) { const [l, q] = x.cells.map(c => set.get(c)); ok(l && q && (l[0] < q[0] || l[0] === q[0] && l[1] < q[1]), `${name}: the cabinet on the right is there before its key (${titles})`); }
  // the list of parts is what the print plan makes
  const n = k => plan.inventory.filter(p => p.name === k).reduce((a, p) => a + p.n, 0), floor = C.filter(c => !c.r).length; ok(n('JOINING KEY') === b.keys.sbs_key && n('TALL JOINING KEY') === b.keys.sbs_tall_key && n('JOINING PLUG') === plugs.length && plugs.length === (plugged ? b.keys.sbs_plug : 0), `${name}: keys and plugs ${JSON.stringify(plan.inventory.map(p => [p.n, p.name]))} but ${JSON.stringify(b.keys)}`);
  ok(n('FLOOR BASE') === (b.base ? floor : 0) && n('FLOOR BASE FOOT') === (b.base ? 4 * floor : 0) && n('LEVELING SHIM') === (b.base ? 4 * floor : 0), `${name}: floor bases`); ok(C.every(c => n(c.id) === 1), `${name}: every cabinet once in the list (${titles})`); return titles.replace(/@\d+/g, '');
}
const A = W({}), H = W({ num_drawers: 3 }), F = W({ floor_base: 'low' }), L = W({ drawer_lock: 'blade' }), D3 = W({ grid_depth: 3 }), D5 = W({ grid_depth: 5 }), says = (t, want) => ok(t === want, `steps: ${t}, not ${want}`);
says(check('two on top of each other', [[A, A]]), 'set'); says(check('a pair', [[A], [A]]), 'keys_bottom stand tops'); says(check('four', [[A, A], [A, A]]), 'keys_bottom stand tops set tops');
says(check('four on the floor', [[F, A], [F, A]]), 'base_feet bases base_shims half_keys base tops set tops'); check('two with plugs', [[A, A]], true); check('another depth', [[D5], [D3]]);
ok(make([[D5], [D3]]).plan.steps[0].done.some(p => /^prop/.test(p.mesh)), 'the cabinet that is less deep lies on nothing');
const O = [A, H, F, L, D3, D5, W({ sbs_enable: false }), W({ sbs_top_keys: false }), W({ feet: false }), W({ grid_width: 3 }), W({ num_drawers: 1 }), W({ grid_depth: 6, sbs_mid_keys: true }), W({ grid_width: 5, carry_handle: true }), W({ sbs_key_len: 22 })];
let kinds = new Set(); for (let i = 0; i < 1500; i++) { const few = [pick(O), pick(O), pick(O)], layout = Array.from({ length: 1 + Math.floor(r() * 4) }, () => { const c = pick(few), l = Array.from({ length: 1 + Math.floor(r() * 4) }, () => { const q = pick(few); return q('grid_width') === c('grid_width') && q('grid_depth') === c('grid_depth') ? q : c; }); return l; }); if (layout.flat().length < 2) continue; for (const k of check('random ' + i, layout, r() < 0.4).split(' ')) kinds.add(k); }
for (const k of ['plugs', 'base_feet', 'bases', 'half_keys', 'base', 'base_shims', 'keys_bottom', 'stand', 'row', 'tops', 'set']) ok(kinds.has(k), `no arrangement had a step ${k}`);
console.log(`cabinets going together: ${checks} checks, ${bad} wrong`); process.exit(bad ? 1 : 0);
