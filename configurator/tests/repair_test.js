// "Something broke?" (repair.js), with the real parts: every printed part of every kind of cabinet and drawer can be picked, and has a way out and in again; no step shows or names a part that is not there;
// what comes off comes back; a tool is announced; the page itself can be used.      node tests/repair_test.js [name ...]
// (Whether the parts really move like this, past each other and through nothing: checks/check_steps.py)
'use strict';
const path = require('path'), { open } = require('./chrome.js'), DESIGNS = require('./instructions_cases.js'), { IN_PAGE } = require('./no_words.js'), only = process.argv.slice(2);
const inPage = async (bed, use, params) => {
  const G = gfd, I = Instructions, wrong = []; G.open({ v: 2, defaults: ShareCode.DEFAULTS.length - 1, use, load: 'medium', bed, chosen: true, params }, '');
  const d = I.design(G), kit = await I.build(d), l = Repair.list(d, kit), Q = I.pieces(d, kit), L = d.list, seen = new Set(l.tiles.flatMap(t => t.plan)); let n = 0;
  d.plan.forEach((e, i) => { if (!seen.has(i)) wrong.push(`${e.name} cannot be picked`); }); const ids = l.tiles.map(t => t.id); if (new Set(ids).size !== ids.length) wrong.push('two tiles with one id: ' + ids.join(' '));
  for (const t of l.tiles) if (!t.show || !kit.mesh.has(t.show.mesh)) wrong.push(`no picture of ${t.id}`);
  const far = q => Math.hypot(...q.t) > 3, same = m => m.replace(/^(lock_spring_|supports@).*/, '');
  const look = (id, k, tile) => {
    let p; const what = id + (k === undefined ? '' : ` of drawer ${k}`); try { p = Repair.path(d, kit, id, k); } catch (e) { wrong.push(`${what}: ${e.message}`); return; } n += p.steps.length;
    if (!p.steps.length || p.steps.some((s, i) => s.no !== i + 1 || !s.title)) wrong.push(`${what}: steps without a number or words`);
    const off = new Set(), words = p.steps.map(s => s.title + '.').join(' ');
    for (const s of p.steps) { for (const t of noWords.step(s, d, kit)) wrong.push(`${what}, ${s.id}: it says “${t}”`);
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
    for (const [re, has] of [[/lock|padlock/i, () => kit.P.lock.length], [/front pin/, () => L.some((_, j) => Q.pins(j).length)], [/carry handle/, () => kit.mesh.has('carry_handle')], [/\blabel/, () => L.some((_, j) => Q.label(j))], [/its handle|the handle/, () => L.some((_, j) => Q.handle(j) || L[j].cover)], [/slider/, () => L.some((_, j) => Q.slider('left', j)) || /without sliders/.test(words)], [/word OPEN/, () => L.some(x => x.type === 'bins' && !x.low || x.cover)], [/lock cover/, () => kit.mesh.has('lock_cover')]])
      if (re.test(words.replace(/It locks the cabinet|locks everything/g, '')) && !has()) wrong.push(`${what}: speaks of ${re.exec(words)[0]}`);
    if (/screwdriver|pliers|knife|hammer/i.test(words) !== !!p.tools) wrong.push(`${what}: a tool is ${p.tools ? 'announced but not used' : 'not announced'}`);
  };
  for (const t of l.tiles) for (const k of t.ks.length ? t.ks : [undefined]) look(t.id, k, t); for (const c of l.cases) for (const k of c.id === 'stuck' ? L.map((_, j) => j) : [undefined]) look(c.id, k);
  I.forget(); return { n, paths: l.tiles.length + l.cases.length, wrong: [...new Set(wrong)].slice(0, 25) };
};
// the page: from the menu to a part, its drawer, the steps, the way to the one new part, and from a case on to the part behind it
const byHand = async () => {
  const wrong = [], $ = s => document.querySelector(s), wait = async f => { for (let i = 0; i < 900; i++) { if (f()) return true; await new Promise(r => setTimeout(r, 100)); } return false; }, click = s => { const e = $(s); if (!e) { wrong.push('no ' + s); return false; } e.click(); return true; }, ok = (x, t) => { if (!x) wrong.push(t); };
  gfd.open({ v: 2, defaults: ShareCode.DEFAULTS.length - 1, use: 'workshop', load: 'medium', bed: 'h2c', chosen: true, params: { num_drawers: 2, drawer_lock: 'blade' } }, ''); UI.show('Item'); click('#helpgo'); [...document.querySelectorAll('#wsmenu button')].find(b => /^Something broke/.test(b.textContent)).click(); ok(await wait(() => $('.fx-tiles')), 'the page does not come up from the menu'); ok(getComputedStyle($('#howto .ht-foot')).display === 'none', 'Next is offered before anything is picked');
  const had = window.SparePart; let got = ''; window.SparePart = { open: id => { got = id; } }; click('[data-part^=drawer_face]'); const s = $('#fx-drawer'); ok(s && s.options.length === 2, 'it does not ask which drawer'); if (s) { s.value = '0'; s.dispatchEvent(new Event('change')); }
  const all = InstructionsView.state.screens; for (let i = 1; i < all; i++) { click('#ht-next'); if (InstructionsView.state.id === 'new') { ok($('#fx-now') && !$('#ht-tip').hidden, 'no way to the new part'); } } ok(InstructionsView.state.at === all - 1 && $('#ht-next').textContent === 'Done', 'the steps do not end');
  for (let i = all - 1; i > 0; i--) click('#ht-back'); click('#ht-back'); ok($('.fx-cases'), 'Back does not lead to the list'); [...document.querySelectorAll('.fx-cases button')].find(b => /locked/.test(b.textContent)).click(); for (let i = InstructionsView.state.screens; i > 0 && $('#ht-next').textContent !== 'Go on'; i--) click('#ht-next'); click('#ht-next'); ok(/LOCK BAR/.test($('#ht-parts h3').textContent), 'a locked cabinet does not lead on to the bar');
  click('.fx-print'); ok(got === 'lock_bar', 'the part that is asked for: ' + got); ok(UI.tab === 'How', 'the steps are gone under it'); window.SparePart = had; click('#howtoopen'); ok(await wait(() => $('#ht-broke')), 'the instructions do not lead to it'); click('#ht-broke'); ok(await wait(() => $('.fx-tiles')), 'the link in the instructions does nothing'); UI.show('Item'); return { n: all, paths: 1, wrong };
};
// The drawer that is chosen is the one everywhere: in the list (people count from the top, the program from the bottom), in the steps (which one comes out, goes in, and whose label it is), in the id for the new part.
// For every part, every drawer that has it, as somebody clicks it: picked, then changed from drawer to drawer. And what has to be known first stands on the first screen
const sameDrawer = async params => {
  const wrong = [], G = gfd, $ = s => document.querySelector(s), until = async f => { for (let i = 0; i < 900 && !f(); i++) await new Promise(r => setTimeout(r, 100)); return f(); }; let got = '', more = [], n = 0; const had = window.SparePart; window.SparePart = { open: (id, all) => { got = id; more = all; } };
  G.open({ v: 2, defaults: ShareCode.DEFAULTS.length - 1, use: 'workshop', load: 'medium', bed: 'h2c', chosen: true, params }, ''); const open = async () => { InstructionsView.repair(); return until(() => !$('#howto').classList.contains('waiting') && $('.fx-tiles')); }; if (!await open()) return { n, paths: 0, wrong: ['the page does not come up'] };
  const d = Instructions.design(G), Q = Instructions.pieces(d, await Instructions.build(d)), all = d.list.map((_, k) => k), words = G.labelWords(), place = p => p.mesh.replace(/^case_(open|half|slats)/, 'case_cover') + ' ' + p.at[2].toFixed(2), mine = all.map(k => new Set(Q.drawer(k).map(place)));
  const pieces = s => [...s.done, ...s.still, ...s.move.flatMap(m => m.pieces)], look = (id, k) => {
    n++; const P = InstructionsView.plan, what = `${id}, drawer ${k} from below`, name = $('#fx-drawer') ? $('#fx-drawer').selectedOptions[0].textContent : ''; if (name && !(name.includes(`-${d.n - k}`) && (!words[k].trim() || name.endsWith(words[k].trim())))) wrong.push(`${what}: it says ${name}`);
    for (const s of P.steps) if (/^(out_|drawers$)/.test(s.id)) for (const p of s.move[0].pieces) if (!mine[k].has(place(p))) wrong.push(`${what}, ${s.id}: ${place(p)} is of another drawer`);
    if (P.steps.every(s => !/^(out_|drawers$|slider)/.test(s.id))) for (const s of P.steps) for (const p of pieces(s)) { const l = /^(label|handle)@(\d+)$/.exec(p.mesh); if (l && +l[2] !== k) wrong.push(`${what}, ${s.id}: the ${l[1]} of drawer ${l[2]}`); }
    else for (const s of P.steps) if (/^(labels|handles|pins|front|ends|new|case_)/.test(s.id)) for (const p of pieces(s)) { const l = /^(label|handle)@(\d+)$/.exec(p.mesh); if (l && +l[2] !== k) wrong.push(`${what}, ${s.id}: the ${l[1]} of drawer ${l[2]}`); }
    if (P.part && P.part !== id.replace(/@.*/, '@' + k)) wrong.push(`${what}: asks for ${P.part}`);
  };
  const ids = [...document.querySelectorAll('.fx-tiles [data-part*="@"]')].map(b => b.dataset.part); if (!ids.length) wrong.push('no parts of drawers');
  for (const id of ids) {
    $(`[data-part="${id}"]`).click(); look(id, +id.split('@')[1]); const s = $('#fx-drawer'), ks = s ? [...s.options].map(o => +o.value) : []; if (s && +s.value !== +id.split('@')[1]) wrong.push(`${id}: another drawer is chosen at first`);
    for (const k of [...ks, ...ks.slice(0, 1)]) { const t = $('#fx-drawer'); t.value = String(k); t.dispatchEvent(new Event('change')); look(id, k); }
    const k = ks.length ? ks[0] : +id.split('@')[1]; InstructionsView.show(InstructionsView.plan.steps.findIndex(s => s.id === 'new') + 1); got = ''; $('#fx-now').click(); if (got !== id.replace(/@.*/, '@' + k)) wrong.push(`${id}: the button asks for ${got}, not for drawer ${k}`); const three = d.list[k].type === 'slim' && /^drawer_(floor|side)/.test(id); if (!more.includes(got) || more.length !== (three ? 3 : 1) || more.some(x => !x.endsWith('@' + k))) wrong.push(`${id}: to be printed: ${more.join(' ')}`); await new Promise(r => setTimeout(r, 30)); await open();
  }
  // the first screen: slim drawers, and the lock that ends with pliers
  const first = () => ($('.fx-first') || { textContent: '' }).textContent; for (const id of ids) if (/^drawer_(floor|side)/.test(id) && d.list[+id.split('@')[1]].type === 'slim') { $(`[data-part="${id}"]`).click(); if (!/bottom and both sides/.test(first()) || document.querySelectorAll('.fx-new li').length !== 3) wrong.push(`${id}: the first screen does not say that three parts are printed`); $('#ht-back').click(); }
  const lock = [...document.querySelectorAll('.fx-cases button')].find(b => /locked/.test(b.textContent)); if (lock) { lock.click(); const pliers = InstructionsView.plan.steps.some(s => /pliers/i.test(s.title)); if (pliers !== (/last resort/.test(first()) && /print it again/.test(first()))) wrong.push(`locked: pliers ${pliers ? 'are not' : 'are'} spoken of on the first screen`); }
  window.SparePart = had; UI.show('Item'); return { n, paths: ids.length, wrong: [...new Set(wrong)].slice(0, 25) };
};
const SAME = { 'the same drawer, alike': { num_drawers: 3, label_texts: ['Low', 'Mid', 'High'] }, 'the same drawer, mixed': { grid_depth: 5, num_drawers: 6, drawer_bin_units: [6, 6, 'slim', 'slim', 'one layer', 'one layer'], drawer_slides_each: ['', '', '', '', 'simple', 'simple'], drawer_bottoms: ['', '', '', '', 'pencils', 'pencils'], drawer_lock: 'blade', covered_drawers: true, label_texts: ['a', 'b', 'c', 'd', 'e', 'f'] },
  'the same drawer, covers': { num_drawers: 3, drawer_bin_units: [7, 7, 6], drawer_covers: ['sliding', 'sliding'], covered_drawers: false, grid_extra_thickness: 5, label_texts: ['x', 'y', 'z'] } };
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') }), { send, run, until, errors } = web.first; let bad = 0, n = 0, paths = 0;
  try {
    await send('Runtime.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" }); await send('Page.navigate', { url: web.url });
    if (!await until("window.gfd && gfd.state && window.Repair && window.InstructionsView && gfd.engine !== 'loading'", 90)) throw new Error('the page did not load'); await run(IN_PAGE);
    const all = [...Object.entries(DESIGNS).map(([name, d]) => [name, `(${inPage})(...${JSON.stringify(d.slice(0, 3))})`]), ['by hand', `(${byHand})()`], ...Object.entries(SAME).map(([name, p]) => [name, `(${sameDrawer})(${JSON.stringify(p)})`])];
    for (const [name, code] of all) { if (only.length && !only.some(o => name.startsWith(o))) continue; const r = await run(code), w = r && r.wrong ? r.wrong : ['no answer']; for (const e of errors.splice(0)) w.push(e.slice(0, 300)); for (const x of w) console.log(`WRONG ${name}: ${x}`); bad += w.length; n += r && r.n || 0; paths += r && r.paths || 0; }
    // among other cabinets: what stands on it comes off first, then the keys to its neighbor, then the cabinet
    if (!only.length || only.some(o => 'among others'.startsWith(o))) {
      await send('Page.navigate', { url: `${web.url}?n=2#name=Floor&printer=H3C&stands=floor&width=4&depth=4&feet=rubber&cabinet=Low&drawers=6&cabinet=High&drawers=4&floor_base=low&stacks=Low,High;Low,High` }); await until("window.Repair && document.getElementById('incoming').open", 90); await run("document.getElementById('in-open').click()"); await until("Project.cabs().length === 4 && /^Rendered/.test(document.getElementById('statustext').textContent)", 180); await run(IN_PAGE);
      const r = await run(`(async () => { const d = Instructions.design(gfd), kit = await Instructions.build(d), p = Repair.path(d, kit, 'cabinet_back'), S = p.steps.slice(0, 3), wrong = S.flatMap(s => noWords.step(s, d, kit)); if (S.map(s => s.id).join() !== 'above,keys_out,alone') wrong.push(S.map(s => s.id).join()); if (!p.tools) wrong.push('the screwdriver is not announced'); for (const s of S) for (const q of [...s.done, ...s.move.flatMap(m => m.pieces)]) if (!kit.mesh.has(q.mesh)) wrong.push('a piece that is not there: ' + q.mesh); if (S[1].move[0].pieces.length < 2) wrong.push('no keys'); return wrong; })()`);
      for (const x of Array.isArray(r) ? r : ['no answer']) { bad++; console.log(`WRONG among others: ${x}`); } for (const e of errors.splice(0)) { bad++; console.log('WRONG among others: ' + e.slice(0, 300)); } paths++; n += 3;
    }
  } catch (e) { bad++; console.log('WRONG', e.message); } finally { await web.close(); }
  console.log(bad ? `${bad} wrong` : `something broke: ${paths} ways, ${n} steps`); process.exit(bad ? 1 : 0);
})();
