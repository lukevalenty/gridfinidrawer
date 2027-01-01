// A drawer with a sliding cover (model/roll_cover.scad) in the page: switched on and off, the picture, how it rolls, its bins, the print file, the steps to build it.
//   node configurator/tests/cover_test.js [folder for pictures]        (run build.sh first; needs Chrome, see chrome.js)
'use strict';
const path = require('path'), fs = require('fs'), { open } = require('./chrome.js'), SHOTS = process.argv[2]; let bad = 0; const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } else console.log(`ok   ${name}`); };
// the list of parts and the steps "one drawer at a time": nothing is lost, whatever the drawers are
{ const { U, defs } = require('./designs.js'), Steps = require('../steps.js'), Plater = require('../plater.js'), Drawers = require('../drawers.js'), Fit = require('../fit.js'), Paint = require('../paint.js'); let x = 7, seen = 0; const r = n => (x = (x * 48271) % 2147483647) % n, pick = a => a[r(a.length)], def = Object.fromEntries(defs.params.map(p => [p.name, p.value]));
  for (let i = 0; i < 300; i++) {
    const n = 1 + r(5), st = { use: pick(['workshop', 'carry']), load: pick(['light', 'medium', 'heavy', 'very_heavy']), bed: pick(['h3c', 'h2c', 'p1s']), params: { grid_width: 1 + r(8), grid_depth: 2 + r(7), num_drawers: n, drawer_bin_units: Array.from({ length: n }, () => pick([4, 5, 6, 7, 9, ...(r(4) ? [] : ['low 2', 'slim'])])), drawer_covers: Array.from({ length: n }, () => pick(['', 'sliding'])), drawer_slides_each: Array.from({ length: n }, () => pick(['', '', 'simple'])) } }, raw = k => k in st.params ? st.params[k] : def[k], p = { ...def, ...Fit.auto(st, raw), ...st.params };
    const L = Drawers.list(p), paint = r(2) ? { body: {}, text: {}, use: {}, piece: { [Paint.each('drawer_cover', r(n))]: { body: '10200' }, [Paint.front(r(n))]: { body: '10300' } } } : { body: {}, text: {}, use: {}, piece: {} }, o = { paint, bed: st.bed }, plan = Plater.partsPlan(p, o), K = L.map((d, k) => k).filter(k => L[k].cover); seen += K.length;
    const why = J => JSON.stringify([p.grid_width, p.grid_depth, L.map(d => [d.v, d.wants, d.cover])]); for (const [part, m] of [['cover_floor', 1], ['cover_side_left', 1], ['cover_side_right', 1], ['cover_front', 1], ['cover_handle', 1], ['cover_key', 0], ['cover_latch', 2], ['cover_slats', 1]]) { const q = plan.filter(e => e.part === part).reduce((a, e) => a + e.qty, 0); if (q !== m * K.length) ok(`${part}: as many as covers`, false, `${q} ${why()}`); }
    if (K.length && (p.covered_drawers || p.grid_extra_thickness < 5 || p.low_drawers)) ok('the settings make room for covers', false, why());
    if (L.some((d, k) => d.wants && !d.cover && d.type === 'bins' && d.slides !== 'simple' && d.u >= Drawers.coverLeast(p.grid_width) && d.u <= Drawers.coverMost(p.grid_depth) && p.grid_width >= 2 && !Drawers.thin(L) && !L.some(d => d.low))) ok('a cover that was asked for is there', false, why());
    const S = Steps.cabinet(p, o), all = l => { const m = {}; for (const e of l) if (/^cover_/.test(e.part)) m[e.part] = (m[e.part] || 0) + e.qty; return JSON.stringify(Object.entries(m).sort()); }; if (all(S.flatMap(s => s.parts)) !== all(plan)) ok('the steps have all parts of covers', false, why());
  }
  ok('covers in random cabinets', seen > 100, seen); ok('what a printer can make', Fit.coverNo(Fit.BEDS.h3c, 4, 4) === '' && Fit.coverNo(Fit.BEDS.h3c, 7, 7) === 'tower' && Fit.coverNo(Fit.BEDS.p1s, 2, 2) === 'mix'); }
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') });
  try {
    const { send, run, until, errors } = web.first, J = async s => JSON.parse(await run(`(async () => JSON.stringify(${s}))()`)), rest = ms => new Promise(r => setTimeout(r, ms)), drawn = async () => { await rest(300); return until("/^Rendered/.test(document.getElementById('statustext').textContent)", 120); };
    const shot = async n => { if (SHOTS) { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SHOTS, n + '.png'), Buffer.from((r.result || r).data, 'base64')); } };
    await send('Runtime.enable'); await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" });
    await send('Emulation.setDeviceMetricsOverride', { width: 1300, height: 900, deviceScaleFactor: 1, mobile: false }); await send('Page.navigate', { url: web.url });
    ok('the first picture', await until("window.gfd && document.getElementById('statustext')") && await drawn(), await run("document.getElementById('statustext').textContent"));
    const set = o => run(`gfd.setMany(${JSON.stringify(o)})`), V = n => J(`gfd.value('${n}')`), drawer = () => J('gfd.drawers()[1]');
    await set({ grid_width: 4, grid_depth: 4, num_drawers: 3, bin_units: 6, drawer_bin_units: [], drawer_things: [], covered_drawers: false, drawer_slides: 'sliders', drawer_slides_each: [] }); await drawn();
    await run("Workspace.select({ type: 'drawer', id: Project.now.items[0].id, k: 1 }, { force: true })"); await rest(300);
    ok('the switch is there, off, with its badge', await run("!coverbox.hidden && !cover.checked && !cover.disabled && !!coverbox.querySelector('.xp')")); const before = await drawer();
    await run('cover.click()'); await drawn(); let d = await drawer();
    ok('it has a cover and is one unit higher', d.cover && d.u === before.u + 1 && !(await J('gfd.drawers()[0]')).cover, JSON.stringify([before.u, d.u, d.cover])); ok('the floors are thick enough, the drawers open', await V('grid_extra_thickness') >= 5 && !await V('covered_drawers') && !await V('low_drawers'));
    const meshes = () => J("gfd.view.meshes.map(m => m.userData.id + '|' + m.userData.hex)"), M = await meshes(); ok('its parts are in the picture', ['drawer_cover_edge', 'drawer_cover_40', 'drawer_floor', 'drawer_side_left', 'drawer_side_right', 'drawer_face', 'handles'].every(n => M.some(x => x.startsWith(n + ' 1 ')))
      && !M.some(x => /^drawer_back 1 /.test(x)) && M.some(x => /^drawer_back 0 /.test(x)), M.filter(x => / 1 /.test(x)).join(' ')); await shot('cover_on');
    // (a test print failed: it says so where the cover is chosen, before printing and on the instructions, as long as experimental.js does)
    { const w = await J('Experimental.FEATURES.sliding_cover.wait || null'); if (w) { ok('it says better wait where the cover is chosen', (await run('covernote.textContent')).includes(w)); ok('and before printing', (await run("Experimental.notes(), [...document.querySelectorAll('.xpnote')].map(e => e.textContent).join()")).includes(w)); ok('and in the text for the instructions', await run('Experimental.text().wait') === w); } }
    ok('bins of one unit less', await run("Things.drawer(gfd.value, 1, gfd.drawers()[1]).u") === before.u);
    // how it rolls: every piece on its way, in the picture and in the plan alike
    const edge = () => J("(m => [m.position.y, m.position.z])(gfd.view.meshes.find(m => /^drawer_cover_edge 1 0/.test(m.userData.id)))"), shut = await edge(); await shot('cover_shut'); ok('it is shut first', await run('Stage.shutOf(1)') === 1);
    await run('Stage.rollTo(0, 1)'); await rest(1500); await drawn(); const open1 = await edge(); await shot('cover_open'); ok('it rolls to the back', open1[0] - shut[0] > 150 && open1[1] < shut[1] - 10 && await run('Stage.shutOf(1)') === 0, JSON.stringify([shut, open1]));
    ok('the slats lie under the floor', await run("gfd.view.meshes.filter(m => /^drawer_cover_40 1 0/.test(m.userData.id)).length") > 10 && await run("(f => gfd.view.meshes.filter(m => /^drawer_cover_40 1 0/.test(m.userData.id)).every(m => m.position.z < f.position.z + 9))(gfd.view.meshes.find(m => /^drawer_floor 1 /.test(m.userData.id)))"));
    await run("Stage.rollTo(1, 1)"); await rest(1500); await run("Workspace.select({ type: 'bin', id: Project.now.items[0].id, k: 1, i: 0 }, { force: true })").catch(() => {}); await run("Workspace.select({ type: 'drawer', id: Project.now.items[0].id, k: 1 }, { force: true })"); await rest(400); await drawn();
    // the list of parts
    const plan = await J('gfd.planAll().map(e => [e.part, e.qty, e.name, e.ks, (e.subs || []).map(s => s.part)])'), has = p => plan.find(e => e[0] === p);
    ok('its parts are in the list', ['cover_floor', 'cover_side_left', 'cover_side_right', 'cover_front', 'cover_handle', 'cover_slats'].every(has) && !has('cover_key') && has('cover_slats')[4][0] === 'cover_band' && has('cover_slats')[2] === 'DRAWER COVER 4x7' && !plan.some(e => /^drawer_/.test(e[0]) && e[3].includes(1)), JSON.stringify(plan.filter(e => /cover_|drawer_/.test(e[0]))));
    console.log(plan.map(e => `     ${e[1]} x ${e[2]}`).join('\n'));
    // one drawer as a print file
    await run("(() => { window.saved = []; Host.files = { save: async f => { const b = f.blob || f.data; saved.push([f.filename, (b && (b.size || b.byteLength || b.length)) || 0]); } }; })()");
    const made = await J("await (async () => { const pl = gfd.planAll().filter(e => /^cover_/.test(e.part)), m = await gfd.makeParts(pl, {}, () => {}, () => false); return pl.map((e, i) => [e.part, m.meshes[i].size.map(v => Math.round(v * 10) / 10), (m.meshes[i].subs || []).length]); })()"); console.log('     ' + JSON.stringify(made));
    const slats = made.find(e => e[0] === 'cover_slats'), said = await J('Fit.coverSize(4, 4)'); ok('the cover is as big as the page says', Math.abs(slats[1][0] - said[0]) < 1.5 && Math.abs(slats[1][1] - said[1]) < 1.5 && slats[2] === 1, JSON.stringify([slats, said]));
    // the steps to build it
    const steps = await J("await (async () => { try { const D = Instructions.design(gfd), kit = await Instructions.build(D), s = Instructions.steps(D, kit); return s.steps.map(x => [x.id, x.title, x.parts.map(p => p.name + ' x' + p.n), x.move.flatMap(m => m.pieces).every(p => kit.mesh.has(p.mesh))]); } catch (e) { return [['error', e.stack + (e.log || []).slice(-6).join(' | '), [], false]]; } })()"); console.log(steps.map(s => `     ${s[0]}: ${s[1]} [${s[2].join(', ')}]`).join('\n'));
    ok('the steps say how', ['case_sides@1', 'case_cover@1', 'case_front@1', 'case_handle@1', 'cover', 'cover_open'].every(id => steps.some(s => s[0] === id)) && steps.every(s => s[3]));
    if (SHOTS) { await run("document.getElementById('howtoopen').click()"); await until('InstructionsView.state.screens >= 8', 60); for (let i = 0; i <= steps.length; i++) { const x = steps[i - 1]; if (x && /^(case_|cover)/.test(x[0])) { await rest(900); await shot('step_' + x[0].replace('@', '_')); } await run("[...document.querySelectorAll('button')].find(b => /^(Start|Next)$/.test(b.textContent.trim()) && b.offsetParent)?.click()"); await rest(250); } await run('InstructionsView.close && InstructionsView.close()'); }
    // the PDF's first page: the sentence is there, and every line of the note ends on the page
    if (await run("!!(Experimental.text() || {}).wait")) { const r = await J(`await (async () => {
      const D = Instructions.design(gfd), kit = await Instructions.build(D), plan = Instructions.steps(D, kit), cv = () => { const c = document.createElement('canvas'); c.width = c.height = 8; return c; }, pic = { load() {}, fit() {}, corners() { return []; }, still: cv };
      const real = InstructionsDraw.stamper; InstructionsDraw.stamper = () => cv; let b = null, e = ''; try { b = await InstructionsPdf.make({ design: D, kit, plan: { ...plan, steps: [], inventory: plan.inventory.slice(0, 1) }, pic, paper: 'a4', link: '', say() {} }); } catch (x) { e = String(x && x.stack); } InstructionsDraw.stamper = real;
      return { e, b64: b ? await new Promise(y => { const f = new FileReader(); f.onload = () => y(f.result.split(',')[1]); f.readAsDataURL(b); }) : '' }; })()`);
      const t = Buffer.from(r.b64, 'base64').toString('latin1'), L = [...t.matchAll(/BT \/F1 9\.5 Tf [^B]*? ([\d.]+) [\d.]+ Td \((.*?)\) Tj/g)].map(m => m[2]), w = await run('Experimental.text().wait');
      ok('the PDF says it too', L.join(' ').includes(w), r.e || L.slice(0, 6).join(' | ')); const wide = await J(`(() => { const g = document.createElement('canvas').getContext('2d'); g.font = '700 9.5px Helvetica, Arial'; return ${JSON.stringify(L)}.map(t => Math.round(g.measureText(t).width)); })()`); ok('in lines that fit on the page', wide.length && Math.max(...wide) <= 595 - 72, wide.join()); if (SHOTS && r.b64) fs.writeFileSync(path.join(SHOTS, 'first_page.pdf'), Buffer.from(r.b64, 'base64')); }
    // and off again
    await run('cover.click()'); await drawn(); d = await drawer(); ok('off: as before', !d.cover && d.u === before.u && !(await J("gfd.state.params.drawer_covers || []")).length, JSON.stringify([d.u, d.cover]));
    // where it cannot be, it says so
    await set({ drawer_slides: 'simple' }); await drawn(); ok('not without sliders', await run('cover.disabled') && /sliders/.test(await run('covernote.textContent')), await run('covernote.textContent'));
    ok('no errors', !errors.length, errors.join('\n'));
  } catch (e) { bad++; console.error('BAD ', e.message); } finally { await web.close(); }
  console.log(bad ? `${bad} bad` : 'all good'); process.exit(bad ? 1 : 0);
})();
