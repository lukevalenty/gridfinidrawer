// The instructions of whole cabinets, and those of "One drawer at a time", with the real parts: they come up for designs of every kind, every printed part is used in the right number, different parts can be told
// apart, every slider lies at the height of its drawer, and every kind of drawer is shown coming out.      node tests/instructions_test.js [name ...]
'use strict';
const path = require('path'), { open } = require('./chrome.js'), only = process.argv.slice(2);
const DESIGNS = require('./instructions_cases.js');
const inPage = async (bed, use, params, steps) => {
  const G = gfd, I = Instructions, wrong = []; G.open({ v: 2, defaults: ShareCode.DEFAULTS.length - 1, use, load: 'medium', bed, chosen: true, params }, ''); const V = Object.fromEntries(G.params.map(p => [p.name, G.value(p.name)])), L = G.drawers();
  for (const [k, v] of Object.entries(params)) if (JSON.stringify(V[k]) !== JSON.stringify(v)) wrong.push(`the page changed ${k} to ${JSON.stringify(V[k])}`);
  const look = async (d, what) => {
    const kit = await I.build(d), X = I.steps(d, kit), used = new Map(), pull = L.filter(x => x.type === 'bins' && x.pull === 'flip_pull' && !x.cover).length, bare = q => /^(labels|handles|tpu_feet)/.test(d.plan[q.i].part);
    for (const s of X.steps) { for (const q of s.parts) if (!q.show || !kit.mesh.has(q.show.mesh)) wrong.push(`${what}, ${s.id}: no picture of ${q.name}`); for (const p of [...s.done, ...s.still, ...s.move.flatMap(m => m.pieces)]) if (!p || !kit.mesh.has(p.mesh)) wrong.push(`${what}, ${s.id}: a piece that is not there`); }
    for (const s of X.steps) if (s.id === 'labels') { const m = X.pieces.mid(s.move[0].pieces); if (Math.hypot(m[0] - s.frame.at[0], m[1] - s.frame.at[1]) > 3) wrong.push(`${what}: the close-up of the label is ${Math.round(Math.hypot(m[0] - s.frame.at[0], m[1] - s.frame.at[1]))} mm beside it`); }
    // "the same" only after that way of building was shown in full
    { const seen = new Set(), road = s => { const x = L[+s.id.split('@')[1]]; return x.low ? 'low' : x.type === 'slim' ? 'slim' : 'five'; }; for (const s of X.steps) { if (/^sides@/.test(s.id)) seen.add(road(s)); if (/^drawer@/.test(s.id) && !seen.has(road(s))) wrong.push(`${what}, ${s.id}: "the same", but nothing like it came before`); } }
    // the back comes last of the cabinet's panels: it locks them. And a front gets its pins only when it is on
    { const at = id => X.steps.findIndex(s => s.id === id); if (at('back') >= 0 && !(at('walls') < at('top') && at('top') < at('back'))) wrong.push(`${what}: the panels come in another order, ${X.steps.map(s => s.id).join(' ')}`); for (const s of X.steps) if (/^case_latch@/.test(s.id) && !(at(s.id) < at('case_cover@' + s.id.split('@')[1]))) wrong.push(`${what}, ${s.id}: after its cover`); for (const s of X.steps) if (/^pins@/.test(s.id)) { const k = s.id.split('@')[1], on = Math.max(...['front@', 'case_front@', 'drawer@', 'ends@'].map(f => at(f + k))); if (!(on >= 0 && on < X.steps.indexOf(s))) wrong.push(`${what}, ${s.id}: before its front`); } }
    for (const q of X.inventory) used.set(q.i, (used.get(q.i) || 0) + q.n);
    d.plan.forEach((e, i) => { const want = /^(labels|tpu_feet|base_foot|base_shim)/.test(e.part) ? null : e.part === 'handles' ? d.only || e.one !== undefined ? 1 : pull : e.qty; if (want === null ? !used.get(i) : used.get(i) !== want) wrong.push(`${what}: ${e.name} is used ${used.get(i) || 0} times, not ${want === null ? 'at all' : want}`); });
    const names = X.inventory.filter(q => q.i >= 0 && !bare(q)).map(q => q.name + '|' + (q.more || '')), twice = names.filter((n, i) => names.indexOf(n) !== i); if (twice.length) wrong.push(`${what}: different parts with the same words: ${twice.join(', ')}`);
    // a slider that several drawers share lies at the height of each
    const by = new Map(); L.forEach((x, k) => { for (const s of ['left', 'right']) { const p = X.pieces.slider(s, k); if (!p || !kit.mesh.has(p.mesh)) continue; const h = X.pieces.mid([p])[2] - kit.P.slide[k]; if (by.has(p.mesh) && Math.abs(by.get(p.mesh) - h) > 0.05) wrong.push(`${what}: the ${s} slider of drawer ${k + 1} is ${(h - by.get(p.mesh)).toFixed(1)} mm off`); by.set(p.mesh, h); } });
    return X.steps.map(s => s.id);
  };
  // (large feet: one picture for each shape. Left and right differ; a front one turned by half is the back one of the other side, within 0.15 mm)
  if (V.foot_shape === 'L' && V.feet_style === 'push_in') { const d = I.design(G), n = I.steps(d, await I.build(d)).inventory.filter(q => d.plan[q.i].part === 'tpu_feet').map(q => q.n).sort().join(); if (n !== '2,2') wrong.push(`the four feet are shown as ${n}`); }
  const ids = await look(I.design(G), 'whole'); for (const s of steps) if (!ids.includes(s)) wrong.push(`no step ${s}, only ${ids.join(' ')}`);
  const all = Steps.place(Steps.cabinet(V, { paint: G.state.paint, bed: G.state.bed }).map(s => ({ ...s, cab: 1 }))).steps; let n = ids.length; for (const s of all) n += (await look(I.only(I.design(G), Steps.howto(all, s, L)), 'step ' + s.key)).length;
  I.forget(); return { n, wrong };
};
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') }), { send, run, until, errors } = web.first; let bad = 0, n = 0;
  try {
    await send('Runtime.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" }); await send('Page.navigate', { url: web.url });
    if (!await until("window.gfd && gfd.state && window.Instructions && window.Steps && gfd.engine !== 'loading'", 90)) throw new Error('the page did not load');
    for (const [name, d] of Object.entries(DESIGNS)) { if (only.length && !only.some(o => name.startsWith(o))) continue; const r = await run(`(${inPage})(...${JSON.stringify(d)})`), w = r && r.wrong ? r.wrong : ['no instructions']; for (const e of errors.splice(0)) w.push(e.slice(0, 300)); for (const x of w) console.log(`WRONG ${name}: ${x}`); bad += w.length; n += r && r.n || 0; }
  } catch (e) { bad++; console.log('WRONG', e.message); } finally { await web.close(); }
  console.log(bad ? `${bad} wrong` : `instructions: ${n} steps of ${only.length || Object.keys(DESIGNS).length} designs`); process.exit(bad ? 1 : 0);
})();
