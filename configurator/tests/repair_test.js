// "Something broke?" (repair.js), with the real parts: every printed part of every kind of cabinet and drawer can be picked, and has a way out and in again; no step shows or names a part that is not there;
// what comes off comes back; a tool is announced; the page itself can be used.      node tests/repair_test.js [name ...]
// (Whether the parts really move like this, past each other and through nothing: checks/check_steps.py)
'use strict';
const path = require('path'), { open } = require('./chrome.js'), DESIGNS = require('./instructions_cases.js'), only = process.argv.slice(2);
const inPage = async (bed, use, params) => {
  const G = gfd, I = Instructions, wrong = []; G.open({ v: 2, defaults: ShareCode.DEFAULTS.length - 1, use, load: 'medium', bed, chosen: true, params }, '');
  const d = I.design(G), kit = await I.build(d), l = Repair.list(d, kit), Q = I.pieces(d, kit), L = d.list, seen = new Set(l.tiles.flatMap(t => t.plan)); let n = 0;
  d.plan.forEach((e, i) => { if (!seen.has(i)) wrong.push(`${e.name} cannot be picked`); }); const ids = l.tiles.map(t => t.id); if (new Set(ids).size !== ids.length) wrong.push('two tiles with one id: ' + ids.join(' '));
  for (const t of l.tiles) if (!t.show || !kit.mesh.has(t.show.mesh)) wrong.push(`no picture of ${t.id}`);
  const far = q => Math.hypot(...q.t) > 3, same = m => m.replace(/^(lock_spring_|supports@).*/, '');
  const look = (id, k, tile) => {
    let p; const what = id + (k === undefined ? '' : ` of drawer ${k}`); try { p = Repair.path(d, kit, id, k); } catch (e) { wrong.push(`${what}: ${e.message}`); return; } n += p.steps.length;
    if (!p.steps.length || p.steps.some((s, i) => s.no !== i + 1 || !s.title)) wrong.push(`${what}: steps without a number or words`);
    const off = new Set(), words = p.steps.map(s => s.title + '. ' + s.note).join(' ');
    for (const s of p.steps) {
      const all = [...s.done, ...s.still, ...s.move.flatMap(m => m.pieces)]; for (const q of all) if (!q || !kit.mesh.has(q.mesh)) wrong.push(`${what}, ${s.id}: a piece that is not there`);
      // nothing stands in a picture twice, or while it lies on the table
      const at = all.map(q => q.mesh + q.at.map(v => v.toFixed(2))); if (new Set(at).size !== at.length) wrong.push(`${what}, ${s.id}: ${at.find((x, i) => at.indexOf(x) !== i)} twice`);
      for (const q of s.parts) if (q.i < 0 || !q.name) wrong.push(`${what}, ${s.id}: a part without a name`);
      if (s.id !== 'new') for (const q of [...s.done, ...s.still]) off.delete(same(q.mesh));      // (it is there again: a cabinet set onto its top)
      if (s.id === 'new' || /^out_/.test(s.id)) { if (/^out_press|^out_simple|^out_thin/.test(s.id)) for (const q of s.move[0].pieces) off.add(same(q.mesh)); continue; }
      for (const m of s.move) { const a = far(m.path[0]), b = far(m.path[m.path.length - 1]); for (const q of m.pieces) if (b && !a) off.add(same(q.mesh)); else if (a && !b) off.delete(same(q.mesh)); }
    }
    off.delete(''); const news = p.steps.filter(s => s.id === 'new');
    if (tile) {
      if (news.length !== 1) wrong.push(`${what}: ${news.length} times the new part`); else if (!tile.plan.some(i => news[0].parts.some(q => q.i === i))) wrong.push(`${what}: the new part is ${news[0].parts.map(q => q.name).join()}`);
      if (off.size) wrong.push(`${what}: still off at the end: ${[...off].join(' ')}`); if (!p.part || !p.part.startsWith(d.plan[tile.plan.find(i => news[0].parts.some(q => q.i === i)) ?? tile.plan[0]].part.replace(/_plate$/, ''))) wrong.push(`${what}: leads to ${p.part}`);
    }
    const go = p.steps.at(-1).goto; if (go && !ids.includes(go)) wrong.push(`${what}: goes on to ${go}`);
    // the words name only what this cabinet has
    for (const [re, has] of [[/lock|padlock/i, () => kit.P.lock.length], [/front clip/, () => L.some((_, j) => Q.clips(j).length)], [/carry handle/, () => kit.mesh.has('carry_handle')], [/\blabel/, () => L.some((_, j) => Q.label(j))], [/its handle|the handle/, () => L.some((_, j) => Q.handle(j) || L[j].cover)], [/slider/, () => L.some((_, j) => Q.slider('left', j)) || /without sliders/.test(words)], [/word OPEN/, () => L.some(x => x.type === 'bins' && !x.low || x.cover)], [/lock cover/, () => kit.mesh.has('lock_cover')]])
      if (re.test(words.replace(/It locks the cabinet|locks everything/g, '')) && !has()) wrong.push(`${what}: speaks of ${re.exec(words)[0]}`);
    if (/screwdriver|pliers|knife|hammer/i.test(words) !== !!p.tools) wrong.push(`${what}: a tool is ${p.tools ? 'announced but not used' : 'not announced'}`);
  };
  for (const t of l.tiles) for (const k of t.ks.length ? t.ks : [undefined]) look(t.id, k, t); for (const c of l.cases) for (const k of c.id === 'stuck' ? L.map((_, j) => j) : [undefined]) look(c.id, k);
  I.forget(); return { n, paths: l.tiles.length + l.cases.length, wrong: [...new Set(wrong)].slice(0, 25) };
};
// the page: from the menu to a part, its drawer, the steps, the way to the one new part, and from a case on to the part behind it
const byHand = async () => {
  const wrong = [], $ = s => document.querySelector(s), wait = async f => { for (let i = 0; i < 900; i++) { if (f()) return true; await new Promise(r => setTimeout(r, 100)); } return false; }, click = s => { const e = $(s); if (!e) { wrong.push('no ' + s); return false; } e.click(); return true; }, ok = (x, t) => { if (!x) wrong.push(t); };
  gfd.open({ v: 2, defaults: ShareCode.DEFAULTS.length - 1, use: 'workshop', load: 'medium', bed: 'h2c', chosen: true, params: { num_drawers: 2, drawer_lock: 'blade' } }, ''); click('[data-go=Broke]'); ok(await wait(() => $('.fx-tiles')), 'the page does not come up from the menu'); ok(getComputedStyle($('#howto .ht-foot')).display === 'none', 'Next is offered before anything is picked');
  const had = window.SparePart; let got = ''; window.SparePart = { open: id => { got = id; } }; click('[data-part^=drawer_face]'); const s = $('#fx-drawer'); ok(s && s.options.length === 2, 'it does not ask which drawer'); if (s) { s.value = '0'; s.dispatchEvent(new Event('change')); }
  const all = InstructionsView.state.screens; for (let i = 1; i < all; i++) { click('#ht-next'); if (InstructionsView.state.id === 'new') { ok($('#fx-now') && !$('#ht-tip').hidden, 'no way to the new part'); } } ok(InstructionsView.state.at === all - 1 && $('#ht-next').textContent === 'Done', 'the steps do not end');
  for (let i = all - 1; i > 0; i--) click('#ht-back'); click('#ht-back'); ok($('.fx-cases'), 'Back does not lead to the list'); [...document.querySelectorAll('.fx-cases button')].find(b => /locked/.test(b.textContent)).click(); for (let i = InstructionsView.state.screens; i > 0 && $('#ht-next').textContent !== 'Go on'; i--) click('#ht-next'); click('#ht-next'); ok(/LOCK BAR/.test($('#ht-parts h3').textContent), 'a locked cabinet does not lead on to the bar');
  click('.fx-print'); ok(got === 'lock_bar', 'the part that is asked for: ' + got); ok(!$('#howto').open, 'the steps stay open over it'); window.SparePart = had; click('#howtoopen'); ok(await wait(() => $('#ht-broke')), 'the instructions do not lead to it'); click('#ht-broke'); ok(await wait(() => $('.fx-tiles')), 'the link in the instructions does nothing'); $('#howto').close(); return { n: all, paths: 1, wrong };
};
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') }), { send, run, until, errors } = web.first; let bad = 0, n = 0, paths = 0;
  try {
    await send('Runtime.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" }); await send('Page.navigate', { url: web.url });
    if (!await until("window.gfd && gfd.state && window.Repair && window.InstructionsView && gfd.engine !== 'loading'", 90)) throw new Error('the page did not load');
    const all = [...Object.entries(DESIGNS).map(([name, d]) => [name, `(${inPage})(...${JSON.stringify(d.slice(0, 3))})`]), ['by hand', `(${byHand})()`]];
    for (const [name, code] of all) { if (only.length && !only.some(o => name.startsWith(o))) continue; const r = await run(code), w = r && r.wrong ? r.wrong : ['no answer']; for (const e of errors.splice(0)) w.push(e.slice(0, 300)); for (const x of w) console.log(`WRONG ${name}: ${x}`); bad += w.length; n += r && r.n || 0; paths += r && r.paths || 0; }
  } catch (e) { bad++; console.log('WRONG', e.message); } finally { await web.close(); }
  console.log(bad ? `${bad} wrong` : `something broke: ${paths} ways, ${n} steps`); process.exit(bad ? 1 : 0);
})();
