// Drawers without squares (flat, compartments, lanes, thin, slim, low): bins do not get in on any way, the page says what they need, and one button gives it. After every step every drawer is in the
// picture, what is selected exists, and the drawer of a selected bin is open.
//   node configurator/tests/squares_test.js [width] [height]        (run build.sh first; needs Chrome, see chrome.js. 1280 800: the computer; 390 844: a phone)
'use strict';
const path = require('path'), { open, wait } = require('./chrome.js'), width = +process.argv[2] || 1280, height = +process.argv[3] || 800, phone = width < 701, J = JSON.stringify;
let bad = 0, all = 0; const ok = (name, v, more = '') => { all++; if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } else if (process.env.ALL) console.log(`ok   ${name}`); };
const HELP = () => {
  const G = gfd, me = () => Project.now.active;
  window.sq = {
    // the cabinet: a drawer with squares and two bins, and over it this one
    begin(o) { const d = G.drawers()[0], plain = { ...d, v: 6, u: 6, low: 0, type: 'bins', slides: 'sliders', bottom: 'gridfinity', lane: '', layout: [], things: [], text: 'Squares' }, type = Drawers.typeOf(o.v, o.slides), bin = (x, y) => Things.bin(['plain', x, y, 1, 1, 0, [], 2]);
      G.setMany({ grid_width: 4, grid_depth: 4, covered_drawers: true, ...G.settingsFor([{ ...plain, things: [bin(0, 0), bin(1, 3)] }, { ...plain, text: 'Other', slides: type === 'slim' ? 'sliders' : o.slides, v: o.v, type, u: type === 'bins' ? o.v : 0, low: Drawers.lowOf(o.v), bottom: o.bottom, lane: Drawers.isLane(o.bottom) ? o.bottom : '', layout: o.bottom === 'dividers' ? Bottoms.usual(4, 4) : [] }]) }); this.sel({ type: 'drawer', k: 1 }); },
    sel(s) { Workspace.select({ id: me(), ...s }, { force: true }); }, d: (k = 1) => G.drawers()[k], bins: () => G.drawers().map(d => d.things.length).join(), form: () => JSON.stringify(G.drawers().map(d => [d.v, d.bottom, d.things])),
    // '' or what is wrong with the picture and the selection
    see() {
      const V = G.view, s = Workspace.sel, L = G.drawers(), out = []; if (!V.model.visible) out.push('no picture'); V.camera.updateMatrixWorld();
      L.forEach((d, k) => { const M = V.meshes.filter(m => m.visible && /^drawer_/.test(m.userData.id) && m.userData.id.split(' ')[1] === String(k)), n = new Set(M.map(m => m.userData.id.split(' ')[0])); if (!n.has('drawer_floor') && !n.has('drawer_body')) out.push(`drawer ${k} has only ${[...n]}`);
        const B = new Set(V.meshes.filter(m => m.visible && m.userData.id.startsWith(`bin ${k} `)).map(m => m.userData.id.split(' ')[3])).size; if (d.bottom !== 'things' && B !== d.things.length) out.push(`${B} of ${d.things.length} bins in drawer ${k}`);
        if ((s.type === 'drawer' || s.type === 'bin') && s.k === k) { const b = new THREE.Box3(); for (const m of M) b.expandByObject(m); const p = b.getCenter(new THREE.Vector3()).project(V.camera); if (Math.abs(p.x) > 0.8 || Math.abs(p.y) > 0.8 || p.z > 1) out.push(`drawer ${k} is beside the picture ${p.toArray().map(v => v.toFixed(2))}`); } });
      if (s.type !== 'project' && !Project.item(s.id)) out.push('no such cabinet'); if ((s.type === 'drawer' || s.type === 'bin') && !L[s.k]) out.push('no such drawer');
      if (s.type === 'bin') { const q = L[s.k] && L[s.k].things[s.i]; if (!q) out.push('no such bin'); else if (Stage.outOf(s.k) < 42 * (q[2] + q[4] / 2) - 1) out.push(`the bin is in a shut drawer: ${Stage.outOf(s.k)}`); }
      return out.join('; '); },
    adds: () => [...document.querySelectorAll('button, .tadd, [role=menuitem]')].filter(e => /(add|put) (a )?bins?/i.test(e.textContent) && e.checkVisibility() && e.getBoundingClientRect().width > 0 && !e.closest('#side.away')).map(e => e.textContent.trim()),
    line: () => { const e = document.getElementById('it-squares'); return !e || !e.checkVisibility() ? '' : e.firstChild.textContent; }, button: () => { const b = document.querySelector('#it-squares button'); return !!b && b.checkVisibility(); },
    said: () => (e => e.hidden ? '' : e.textContent)(document.getElementById('dsay')),
  };
};
(async () => {
  const web = await open({ dir: process.env.PAGE || path.join(__dirname, '..') }), { send, run, until, calm } = web.first;
  try {
    await send('Runtime.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" }); await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: phone }); await send('Emulation.setTouchEmulationEnabled', { enabled: phone });
    const drawn = async () => { await wait(120); await until("/^Rendered/.test(document.getElementById('statustext').textContent)"); await wait(phone ? 650 : 520); await calm(500); };      // (the camera has come to rest too)
    const load = async (q = '') => { await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url: web.url + q }); if (!await until("window.Workspace && Workspace.on && /^Rendered/.test(document.getElementById('statustext').textContent)", 120)) throw new Error('no picture'); await run(`(${HELP})()`); };
    const step = async (name, f) => { if (f) await run(f); await drawn(); const r = await run('sq.see()'); ok(`${name}: everything is in the picture`, r === '', r); }, inside = () => run("document.getElementById('sec-drawer-inside').open = true");
    await load(); await run("gfd.setPrinter('h2c')");
    const KINDS = [['flat', 6, 'sliders', 'flat'], ['flat, no sliders', 6, 'simple', 'flat'], ['compartments', 6, 'sliders', 'dividers'], ['pencil lanes', 6, 'sliders', 'pencils'], ['pen lanes', 6, 'simple', 'pens'], ['low flat', 'low 2', 'sliders', 'flat'], ['low compartments, no sliders', 'low 3', 'simple', 'dividers'], ['thin', 'one layer', 'simple', 'pencils'], ['slim', 'slim', 'sliders', 'pencils']];
    for (const [name, v, slides, bottom] of KINDS) {
      const higher = v === 'one layer' || v === 'slim'; await step(name, `sq.begin(${J({ v, slides, bottom })})`); await inside(); await wait(150); const was = await run('sq.form()');
      ok(`${name}: it is there`, await run(`sq.d().bottom === '${bottom}' && sq.d().v === ${J(v)}`), was);
      const adds = await run('sq.adds()'); ok(`${name}: nothing offers a bin`, !adds.length, J(adds)); const line = await run('sq.line()'); ok(`${name}: it says what bins need`, higher ? /^Bins need a Gridfinity bottom and a drawer \d+ mm high\.$/.test(line) : line === 'Bins need a Gridfinity bottom.', line);
      // every way in: the command itself, moving, several, pasting, the hand over it
      ok(`${name}: no place for a bin from another drawer`, await run("!Workspace.places({ id: Project.now.active, k: 0 }).length && !Project.roomFor(Project.now.active, 0, [0], Project.now.active, 1)"));
      await run("Workspace.act('add bin', { type: 'drawer', id: Project.now.active, k: 1 })"); await wait(200); ok(`${name}: the command opens no list of bins`, await run("!document.getElementById('binbox').open && Workspace.sel.type === 'drawer' && sq.line() !== ''"));
      await run("Project.moveBin(Project.now.active, 0, 0, Project.now.active, 1); Project.moveBins(Project.now.active, 0, [0, 1], Project.now.active, 1)"); ok(`${name}: moved bins stay where they are`, await run('sq.form()') === was);
      await step(`${name}, a bin of the other drawer`, "sq.sel({ type: 'bin', k: 0, i: 0 })"); await run("document.activeElement.blur(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', metaKey: true, bubbles: true, cancelable: true })); sq.sel({ type: 'drawer', k: 1 })"); await wait(150);
      await run("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'v', metaKey: true, bubbles: true, cancelable: true }))"); await wait(150); ok(`${name}: nothing is pasted, and it says why`, await run('sq.form()') === was && /^Bins need a Gridfinity bottom\./.test(await run('sq.said()')), await run('sq.said()')); await step(`${name}, after pasting`);
      // the one button, a bin, Undo and Undo
      await inside(); await run("document.querySelector('#it-squares button').click()"); await step(`${name}, the bottom changed`); ok(`${name}: squares now, and Add a bin`, await run("Drawers.grid(sq.d()) && sq.line() === '' && !!document.getElementById('binadd').checkVisibility()"), await run('sq.form()')); if (!higher) ok(`${name}: as high as before`, await run(`sq.d().v === ${J(v)}`));
      await run("Workspace.act('add bin', Workspace.sel)"); await until("document.querySelector('#bbshelf button')", 5); await run("[...document.querySelectorAll('#bbshelf button')].find(b => /^Empty bin/.test(b.textContent.trim())).click()"); await step(`${name}, a bin added`); ok(`${name}: the bin is selected`, await run("Workspace.sel.type === 'bin' && Workspace.sel.k === 1 && sq.bins() === '2,1'"), await run('JSON.stringify([Workspace.sel, sq.bins()])'));
      await step(`${name}, undo`, "document.getElementById('undo').click()"); await step(`${name}, undo again`, "document.getElementById('undo').click()"); ok(`${name}: two Undo, and it is as it was`, await run('sq.form()') === was, `${await run('sq.form()')} WANTED ${was}`);
    }
    // a shut drawer opens for the bin that is selected in it, whichever way it was shut
    await run("sq.begin({ v: 6, slides: 'sliders', bottom: 'flat' })"); await step('a drawer', "sq.sel({ type: 'drawer', k: 0 })"); await run('Stage.press()'); await drawn(); ok('it is shut', await run('Stage.outOf(0)') === 0); await step('its bin from the list', "sq.sel({ type: 'bin', k: 0, i: 0 })"); ok('it is open', await run('Stage.outOf(0)') > 100);
    await step('the drawer again', "sq.sel({ type: 'drawer', k: 0 })"); await run('Stage.press(1)'); await drawn(); await step('another one was opened, and then its bin', "sq.sel({ type: 'bin', k: 0, i: 1 })"); await run('Stage.press()'); await drawn(); ok('shut by hand it stays shut', await run('Stage.outOf(0)') === 0); await run("gfd.setMany({ label_texts: ['A', 'B'] })"); await drawn(); ok('also after another change', await run('Stage.outOf(0)') === 0);
    await run('Stage.pull(40)'); await drawn(); await step('half open, the bin at the front', "sq.sel({ type: 'bin', k: 0, i: 0 })"); ok('it stays as the hand left it', await run('Stage.outOf(0)') === 40); await step('half open, the bin at the back', "sq.sel({ type: 'bin', k: 0, i: 1 })");
    // bins in a drawer that gets another bottom: said, with Undo
    const two = await run('sq.form()'); await run("sq.sel({ type: 'drawer', k: 0 })"); await inside(); await step('a flat bottom under bins', "[...document.querySelectorAll('#bkinds button')].find(b => b.dataset.v === 'flat').click()"); ok('it says that the bins are gone', /bins of that drawer are gone/.test(await run('sq.said()')) && await run("!!document.getElementById('sayundo')"), await run('sq.said()')); await step('Undo there', "document.getElementById('sayundo').click()"); ok('they are back', await run('sq.form()') === two);
    // a saved design with bins under a flat bottom: it opens, keeps them through other changes, and shows them when it gets squares
    await step('bins under a flat bottom', "gfd.setMany({ drawer_bottoms: ['flat', 'flat'] })"); await step('and another change', "(L => { L[1] = { ...L[1], v: 7, u: 7 }; gfd.setMany(gfd.settingsFor(L)); sq.sel({ type: 'drawer', k: 0 }); })(gfd.drawers())"); ok('they are kept', await run("gfd.value('drawer_things')[0].length") === 2 && await run('sq.bins()') === '0,0', await run("JSON.stringify(gfd.value('drawer_things'))"));
    await inside(); await step('and it gets squares', "document.querySelector('#it-squares button').click()"); ok('there they are', await run('sq.bins()') === '2,0', await run('sq.form()'));
    // another cabinet of the project; a link with words
    await run("sq.begin({ v: 6, slides: 'sliders', bottom: 'flat' })"); await drawn(); ok('there is a second cabinet', await run("(() => { window.first = Project.now.active; const id = Project.add({ name: '', state: Project.like(first) }, Project.places()[0].g); return !!id && id !== first; })()")); await drawn(); await run("sq.begin({ v: 6, slides: 'sliders', bottom: 'flat' })"); await drawn();
    ok('no place in flat drawers of either', await run("Workspace.places({ id: Project.now.active, k: 0 }).every(p => p.k === 0) && Project.moveBin(Project.now.active, 0, 0, first, 1) === -1")); await step('a bin of the first cabinet', "Workspace.select({ type: 'bin', id: first, k: 0, i: 0 }, { force: true })");
    await load('#drawers=6:Screws:flat'); await run("document.getElementById('in-open')?.click()"); await wait(400); await drawn(); ok('a link with a flat drawer: no bins offered', await run("gfd.drawers().some(d => d.bottom === 'flat')") && !(await run("(k => { Workspace.select({ type: 'drawer', id: Project.now.active, k }); return sq.adds(); })(gfd.drawers().findIndex(d => d.bottom === 'flat'))")).length); await step('a link with a flat drawer');
    ok('nothing went wrong in the page', !web.errors.length, web.errors.join('\n'));
  } catch (e) { bad++; console.error(`BAD  ${e.stack}`, web.errors.join('\n')); } finally { await web.close(); }
  console.log(bad ? `${bad} of ${all} are wrong` : `drawers without squares at ${width}: ${all} checks are fine`); process.exitCode = bad ? 1 : 0;
})();
