// together_test.js: does together.js answer rightly and quickly, and does every fix it offers really help?   node tests/together_test.js
// together_test.js pairs N SEED MODE: N random pairs of cabinets as JSON, for together_fit.py, which builds their real parts
const [what, N, SEED, MODE] = process.argv.slice(2); process.argv.length = 2; if (MODE !== 'old') process.argv[4] = 'more';
const { U, defs, design } = require('./designs.js'), T = require('../together.js'), Fit = require('../fit.js'), Plater = require('../plater.js');
const base = Object.fromEntries(defs.params.map(p => [p.name, p.value])), look = s => k => k in s ? s[k] : base[k];
let x = +SEED * 7919 + 13; const r = () => (x = x * 48271 % 2147483647) / 2147483647, pick = a => a[Math.floor(r() * a.length)];
// what can differ in everything that meets another cabinet
const TURNS = [s => s.feet_style = pick(['push_in', 'printed', 'solid']), s => s.foot_shape = pick(['round', 'square', 'bar', 'L']), s => s.feet = r() < .7, s => s.stack_any = r() < .6, s => s.safe_edges = !s.safe_edges, s => s.covered_drawers = !s.covered_drawers,
  s => { if (s.grid_width >= 4) s.drawer_lock = s.drawer_lock === 'blade' ? 'none' : 'blade'; }, s => { if (s.grid_width >= 4 && s.grid_depth >= 4) s.carry_handle = !s.carry_handle; }, s => s.wall_thickness = pick([7.5, 8, 9]), s => s.foot_len = pick([25, 40, 55]), s => s.foot_d = pick([9, 11, 13]),
  s => s.foot_protrude = pick([1.2, 1.6, 2]), s => s.foot_dimples = r() < .5, s => s.foot_snap = pick([0.1, 0.2, 0.3]), s => s.foot_w = pick([0, 9]), s => s.sbs_mid_keys = true, s => s.sbs_top_keys = r() < .5, s => s.sbs_key_len = pick([18, 20, 22]), s => s.sbs_key_t = pick([3, 4]),
  s => { const v = s.drawer_bin_units; if (v && v[0] !== 'one layer' && s.covered_drawers) v[0] = pick(['slim', 6]); }, s => s.simple_drawer_build = pick(['one_piece', 'body_front']),
  s => s.carry_handle_stack_slot = s.grid_width >= 4 && s.grid_depth >= 4 && r() < .6, s => s.carry_handle_thickness = pick([0, 14, 16]), s => s.carry_handle_width = pick([0, 110, 125]), s => s.carry_handle_clearance = pick([40, 50, 60]), s => s.panel_thickness = pick([0, 8, 9]), s => s.lighten_panels = false, s => s.front_side_gap = 0.5, s => s.bottom_edge_closed = true, s => s.safe_corner_r = pick([4, 6]), s => { s.covered_drawers = false; s.low_drawers = !s.low_drawers; }];
function pair(mode) {
  if (mode === 'spring') { const l = pair('near'), thin = l.some(s => (s.drawer_bin_units || []).includes('one layer')), w = pick([3, 3, 3, 4, 4, 5, 6, thin ? 6 : 7]); l.forEach((s, i) => { s.grid_width = w; if (!i || r() < .6) { s.drawer_lock = 'blade'; s.lock_type = 'spring'; delete s.wall_thickness; delete s.fit; delete s.panel_thickness; } else delete s.lock_type; clean(s); }); return l; }
  const A = design(); for (const s of [A]) { delete s.drawer_open; delete s.joint_marks; s.assembly_marks = false; } if (mode === 'old') { A.foot_shape = pick(['L', 'L', 'round']); return [A, (B => (B.grid_width = A.grid_width, B.grid_depth = A.grid_depth, clean(B)))(design())]; }
  const n = 1 + Math.floor(r() * 3), B = mode === 'wild' ? { ...design(), grid_width: A.grid_width, grid_depth: A.grid_depth, assembly_marks: false } : { ...A };
  delete B.drawer_open; delete B.joint_marks; for (let i = 0; i < n; i++) { pick(TURNS)(B); if (r() < .3) pick(TURNS)(A); }
  // what both cabinets of a family would have
  if (r() < .4) for (const s of [A, B]) { s.foot_shape = 'L'; s.feet_style = pick(['solid', 'printed']); }
  return [clean(A), clean(B)];
}
function clean(s) { s.assembly_marks = false; delete s.drawer_open; delete s.joint_marks; if (s.grid_width < 4 || s.grid_depth < 4) { delete s.carry_handle; delete s.carry_handle_stack_slot; } if (s.grid_width < 4 && s.lock_type !== 'spring') delete s.drawer_lock; if ((s.drawer_bin_units || []).includes('one layer')) s.covered_drawers = true; if (s.drawer_lock === 'blade') s.grid_extra_thickness = Math.max(5, s.grid_extra_thickness || 5); return s; }
const js = s => Object.fromEntries(Object.entries({ ...s, carry_handle_raised: false }).filter(([k]) => k in base));
if (what === 'pairs') {
  design(); for (let i = 0; i < SEED * 37; i++) design();
  const out = []; for (let i = 0; i < +N; i++) {
    let [A, B] = pair(MODE === 'fixed' ? pick(['near', 'wild']) : MODE);
    if (MODE === 'wild' && i < 2) { const s = { grid_width: 4, grid_depth: 4, num_drawers: 2, carry_handle: true, foot_shape: 'L' }; A = clean({ ...s, slide_gap: [0.6, 0.4][i] }); B = clean({ ...s, slide_gap: [0.65, 0.9][i], foot_d: [11, 11.5][i], foot_shape: 'round' }); }      // (rounding in the model once put all feet of these at the front, and they fell over)
    if (MODE === 'fixed') {
      if (r() < .3) { B.grid_width = pick([2, 3, 4, 5, 6]); B.grid_depth = pick([3, 4, 5]); clean(B); }
      const f = T.board([[look(A), look(B)]]).issues.filter(q => q.level === 'bad' && q.fixes.length); if (!f.length) { i--; continue; }
      const c = pick(pick(f).fixes).changes, on = k => Object.assign({}, ...c.filter(q => q.cells.some(p => p[1] === k)).map(q => q.params)); A = { ...A, ...on(0) }; B = { ...B, ...on(1) };
    }
    const G = { A: look(A), B: look(B) }, S = k => { const s = T.shape(G[k]); return { box: [s.x0, s.y0, s.z0, s.x1, s.y1, s.z1], keys: s.lines && (G[k]('sbs_enable') ? s.keyY : []), pads: s.pads.flat(), open: s.open, depth: s.keyDepth, refused: s.refused, walls: T.wallFeet(G[k]) }; };
    const b = (kind, cols) => ({ kind, cols, board: T.board(cols.map(c => c.map(q => G[q])), true) });
    out.push({ A: js(A), B: js(B), shape: { A: S('A'), B: S('B') }, solid: { A: A.feet_style === 'solid' && A.feet !== false, B: B.feet_style === 'solid' && B.feet !== false }, boards: [b('on', [['A', 'B']]), b('on', [['B', 'A']]), b('by', [['A', 'A'], ['B', 'B']])] });
  }
  console.log(JSON.stringify(out));
}
else {
  let bad = 0, checks = 0; const ok = (c, t) => { checks++; if (!c) { bad++; console.log('WRONG', t); } };
  const W = o => look({ grid_width: 4, grid_depth: 4, num_drawers: 2, feet_style: 'solid', foot_shape: 'L', ...o }), codes = l => l.filter(i => i.level !== 'info').map(i => i.code).join(), V = { plain: {}, lock: { drawer_lock: 'blade' }, handle: { carry_handle: true }, both: { drawer_lock: 'blade', carry_handle: true } };
  // which of the four stand on which, with their own feet (measured on the parts) and with stack_any
  const FIT = { plain: ['plain'], lock: ['lock'], handle: ['plain', 'handle'], both: ['lock', 'both'] };
  for (const a in V) for (const b in V) {
    ok(!!codes(T.on(W(V[a]), W(V[b]))) !== FIT[a].includes(b), `${a} on ${b}: ${codes(T.on(W(V[a]), W(V[b])))}`); const any = { stack_any: true }; ok(!codes(T.on(W({ ...V[a], ...any }), W({ ...V[b], ...any }))), `${a} on ${b}, any`);
    const closed = codes(T.on(W({ ...V[a], ...any, bottom_edge_closed: true }), W({ ...V[b], ...any }))); ok((closed === 'grip') === !!V[b].drawer_lock && (closed === '' || closed === 'grip'), `closed ${a} on ${b}: ${closed}`);
  }
  // keys of a wall of 2 x 2: two at the bottom, two tall ones, two on top; the open sides' pockets
  let b = T.board([[W({}), W({})], [W({}), W({})]]); ok(JSON.stringify(b.keys) === '{"sbs_key":4,"sbs_tall_key":2,"sbs_plug":16}' && b.issues.map(i => i.code + i.fixes.length).join() === 'fronts2,fronts2' && !T.board(T.apply([[W({}), W({})], [W({}), W({})]], b.issues[0].fixes[0].changes)).issues.length, 'keys of 2 x 2: ' + JSON.stringify(b.keys));
  b = T.board([[W({}), W({})], [W({})]]); ok(b.keys.sbs_tall_key === 0 && b.keys.sbs_key === 4, 'keys of 2 and 1: ' + JSON.stringify(b.keys));
  { const lift = l => T.board([l]).issues.filter(i => i.code === 'lift').map(i => i.text).join(), H = { carry_handle: true }; ok(/cabinets below/.test(lift([W({}), W(H)])), 'a handle on a stack: ' + lift([W({}), W(H)])); const alone = lift([W({ ...H, floor_base: 'low' })]); ok(/floor base/.test(alone) && !/cabinets/.test(alone), 'a handle on one cabinet with a floor base: ' + alone); }
  b = T.board([[W({})], [W({ num_drawers: 3 })]]); ok(b.keys.sbs_key === 2, 'different heights: ' + JSON.stringify(b.keys)); b = T.board([[]]); ok(!b.issues.length && b.size[0] === 0, 'nothing');
  ok(T.board([[W({}), W({ grid_width: 3 })]]).issues[0].fixes.length === 2, 'another size'); ok(T.board([[W({ drawer_lock: 'blade' }), W({ grid_width: 3 })]]).issues[0].fixes.every(f => f.changes.every(c => c.params.grid_width !== 3)), 'a lock needs 4');
  // joining keys are in the list of parts where the cabinet has pockets for them, tall ones where its top and its bottom have them at the same place
  for (const grid_width of [2, 3, 4, 6]) for (const grid_depth of [2, 3, 6]) for (const drawer_lock of ['none', 'blade']) for (const more of [{}, { stack_any: true }, { foot_shape: 'round', feet_style: 'push_in' }, { feet: false }, { sbs_top_keys: false }, { sbs_bottom_keys: false }, { sbs_top_keys: false, sbs_bottom_keys: false }, { sbs_enable: false }]) {
    if (drawer_lock === 'blade' && grid_width < 3) continue; const all = { ...base, grid_width, grid_depth, drawer_lock, sbs_tall: true, ...more }, get = k => all[k], { top, bottom } = T.shape(get), parts = Plater.partsPlan(all, { bed: 'h3c', joiningKeys: Fit.joins(get) }).map(e => e.part), has = k => parts.includes(k), who = `${grid_width} x ${grid_depth}, lock ${drawer_lock}, ${JSON.stringify(more)}`;
    ok(has('sbs_keys') === top.length + bottom.length > 0, `joining keys of ${who}`); ok(has('sbs_tall_keys') === (top.length > 0 && bottom.length > 0 && all.feet), `tall joining keys of ${who}`);
  }
  // Every fix, applied, takes its issue away, brings no new fault, and changes no more than it says. (Counted: how many faults have one)
  x = 4711; const seen = {}, helped = {}; let slow = 0, big = 0;
  for (let n = 0; n < 400; n++) {
    const cols = Array.from({ length: 1 + Math.floor(r() * 2) }, () => { const [A, B] = pair(r() < .5 ? 'near' : 'wild'); const l = [A, B]; if (r() < .4) l.push(pair('near')[0]); return l.map(look); }), t = performance.now(), b = T.board(cols), cnt = q => q.issues.filter(i => i.level === 'bad').length; slow = Math.max(slow, performance.now() - t);
    for (const i of b.issues) {
      ok(!/undefined|NaN|_/.test(i.text) && [...i.text.matchAll(/\{(\d)\}/g)].every(m => i.cells[m[1]]), i.text); if (i.level === 'bad') { seen[i.code] = (seen[i.code] || 0) + 1; if (i.fixes.length) helped[i.code] = (helped[i.code] || 0) + 1; }
      for (const f of i.fixes) { const q = T.board(T.apply(cols, f.changes), true); ok(cnt(q) <= cnt(b) && !q.issues.some(j => j.code === i.code && j.level === i.level && j.cells.join() === i.cells.join()), `${i.code}: ${f.text}`); ok(!/undefined|NaN|_/.test(f.text), f.text); }
    }
  }
  console.log('faults with a fix:', Object.entries(seen).map(([k, v]) => `${k} ${helped[k] || 0} of ${v}`).join(', '));
  // speed: 60 cabinets, 36 designs, most of them not made for each other
  const D = Array.from({ length: 36 }, () => pair('wild')[0]), L = Array.from({ length: 10 }, (_, c) => Array.from({ length: 6 }, (_, k) => look(D[(c * 7 + k * 5) % 36]))), time = f => { const t = performance.now(); f(); return Math.round(performance.now() - t); };
  const t1 = time(() => T.board(L)), t2 = time(() => T.board(L)), t3 = time(() => T.board(L, true)); console.log(`60 cabinets: ${t1} ms, again ${t2} ms, without fixes ${t3} ms; slowest of the small ones ${Math.round(slow)} ms`);
  console.log(`together: ${checks} checks, ${bad} wrong`); process.exit(bad ? 1 : 0);
}
