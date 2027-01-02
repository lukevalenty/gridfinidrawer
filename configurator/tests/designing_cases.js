// What went wrong once while somebody designed: combinations of cabinets, drawers and bins, each tried as a person does it. workspace_test.js runs these after its own.
'use strict';
module.exports = async ({ ok, run, load, send, wait, touch, phone, errors }) => {
  const fresh = async q => { if (!await run("location.protocol === 'http:'")) await load(q); await run("localStorage.clear(); localStorage.setItem('gfd-intro-seen', '1')"); await load(q); await run("gfd.setPrinter('h2c')"); await wait(200); };
  const press = async (find, say = find) => { const p = await run(`(async () => { const e = (() => { ${find} })(); if (!e) return null; e.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 80)); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); if (!p) { ok(say, false, 'not on the page'); return; }
    if (phone) await Promise.all([touch('touchStart', p), touch('touchEnd')]); else await Promise.all(['mousePressed', 'mouseReleased'].map(type => send('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 }))); await wait(350); };
  const button = (t, where = '#pane-Item') => `return [...document.querySelectorAll('${where} button')].find(e => e.checkVisibility() && (e.getAttribute('aria-label') === ${JSON.stringify(t)} || (e.querySelector('span') || e).textContent.trim() === ${JSON.stringify(t)} || e.textContent.trim() === ${JSON.stringify(t)}));`;
  const select = async s => { await run(`Workspace.select(${s}, { force: true }); for (const d of document.querySelectorAll('#pane-Item details')) d.open = true`); await wait(300); }, undo = async () => { await run("document.getElementById('undo').click()"); await wait(350); }, said = () => run("document.getElementById('dsay').textContent"), P = f => run(`(P => ${f})(Project.now)`);
  const add = async (name, g) => { await run(`Project.add({ name: '${name}', state: Project.like() }, ${g})`); await wait(350); };

  await fresh('?w=1');
  // ---- the last ordinary drawer goes to another cabinet: what stays there can still be built, and it is said
  await add('Two', '{ col: 1, row: 0, fresh: true }'); await select("{ type: 'cab', id: Project.now.cols[0][0] }"); await run("gfd.setMany({ num_drawers: 2, drawer_bin_units: [6, 'low 3'], label_texts: ['A', 'B'], covered_drawers: true, drawer_slides: 'simple' })"); await wait(250);
  await run('Project.moveDrawers(Project.now.cols[0][0], [0], Project.now.cols[1][0], 0)'); await wait(350);
  ok('what stays behind can be built', await run("(id => !Rules.tooLow(Project.facts(id).get) && Drawers.list(Project.facts(id).get).length === 1)(Project.now.cols[0][0])")); ok('and it says that it was changed', /was changed so that it can be built: an ordinary drawer at the bottom/.test(await said()), await said());
  await undo(); ok('one Undo brings both back', await run("Drawers.list(Project.facts(Project.now.cols[0][0]).get).map(d => d.v).join()") === '6,low 3');

  await run("gfd.setMany({ num_drawers: 3, drawer_bin_units: [], drawer_slides: 'sliders', label_texts: ['A', 'B', 'C'] })"); await wait(250); await run('Project.moveDrawers(Project.now.cols[0][0], [0, 1], Project.now.cols[0][0], 0, true)'); await wait(350); ok('several drawers are not called by the name of the first', /^2 drawers are in /.test(await said()), await said());

  // ---- where one of several cabinets stands: the same choice as for the project, and the sizes are those of the picture
  await fresh('?w=2'); await add('Up', '{ col: 0, row: 1 }'); await add('Right', '{ col: 1, row: 0, fresh: true }'); const id = n => `Project.now.items[${n}].id`, cab = async n => { await select(`{ type: 'cab', id: ${id(n)} }`); return run("[Math.round(gfd.closedSize()[2]), document.querySelector('#standseg [aria-pressed=true]').textContent, parseInt(document.getElementById('dims').textContent.split(' × ')[2])].join()"); };
  const h = +(await cab(0)).split(',')[0]; await cab(1); await press(button('Floor'), 'Floor'); ok('Floor at an upper cabinet puts all of it on the floor', await run('Project.board().base') === 'low');
  ok('the bottom row is higher by the base, the one on top is not', (await cab(0)) === `${h + 38},Floor,${h + 38}` && (await cab(1)) === `${h},Floor,${h}` && (await cab(2)) === `${h + 38},Floor,${h + 38}`, `${h}: ${await cab(0)} ${await cab(1)} ${await cab(2)}`);
  await press(button('Table or shelf'), 'Table or shelf'); ok('and back on the table from the one on the right', await run('Project.board().base') === '' && (await cab(0)) === `${h},Table or shelf,${h}`, await cab(0));

  // ---- a pencil drawer beside a low drawer without sliders: with lanes, not another low drawer with the same bins
  await fresh('?w=3'); await run("gfd.setMany({ num_drawers: 2, drawer_bin_units: [6, 'low 3'], label_texts: ['A', 'B'], covered_drawers: true, drawer_slides: 'simple', drawer_things: [[], [['plain', 0, 0, 2, 1, 0, [['nx', 2]], 0]]] })"); await wait(250); await select("{ type: 'cab', id: Project.now.active }"); await press("return document.getElementById('addthin')", 'Add a pencil drawer');
  ok('a pencil drawer is one, also over a low drawer with bins', await run("gfd.drawers().map(d => [d.v, d.bottom, d.things.length].join(' ')).join()") === '6 gridfinity 0,low 3 gridfinity 1,one layer pencils 0', await run("gfd.drawers().map(d => [d.v, d.bottom, d.things.length].join(' ')).join()"));

  // ---- nothing, typed as a size: the smallest there is
  await select("{ type: 'cab', id: Project.now.active }"); for (const [id, p, n, t] of [['s-width', 'grid_width', 2, 'Width: 2 is the smallest here.'], ['s-depth', 'grid_depth', 3, 'Depth: 3 is the smallest here.']]) {
    await run(`(i => { i.focus(); i.value = '0'; i.dispatchEvent(new Event('change')); i.blur(); })(document.querySelector('#${id} input'))`); await wait(300); ok(`0 as ${p} is the smallest, not nothing`, await run(`gfd.value('${p}')`) === n && (await said()).startsWith(t), `${await run(`String(gfd.value('${p}'))`)} ${await said()}`); }

  // ---- bins that wait under a flat bottom belong to their own drawer: a new one is empty, also when the squares are back
  await fresh('?w=4'); await run("gfd.setMany({ num_drawers: 2, drawer_things: [[], [['plain', 0, 0, 2, 1, 0, [['nx', 2]], 0]]] }); gfd.setMany({ drawer_bottom: 'flat' })"); await wait(250); await select("{ type: 'cab', id: Project.now.active }"); await press("return document.getElementById('adddrawer')", 'Add a drawer'); await run("gfd.setMany({ drawer_bottom: 'gridfinity' })"); await wait(250);
  ok('a new drawer has no bins of another', await run("gfd.drawers().map(d => d.things.length).join()") === '0,1,0', await run("gfd.drawers().map(d => d.things.length).join()"));

  // ---- a low drawer for drill bits is offered where they have room in it, and nothing else would change
  for (const [w, d, yes] of [[3, 3, false], [4, 2, false], [4, 4, true]]) {
    await fresh(`?w=5${w}`); await run(`gfd.setMany({ grid_width: ${w}, grid_depth: ${d}, num_drawers: 2, drawer_slides: 'simple', drawer_things: [] })`); await wait(250); await run('BinsUI.open(1, -1)'); await wait(900);
    await run("[...document.querySelectorAll('#bblist .bb-card')].find(b => /drill/i.test(b.textContent)).click()"); await wait(700); if (yes && !await run("document.getElementById('binbox').open")) await run('BinsUI.open(1, 0)'); await wait(500);
    ok(`a low drawer for drill bits, ${w} wide and ${d} deep: ${yes ? 'offered' : 'not offered'}`, await run("[...document.querySelectorAll('button')].some(b => b.checkVisibility() && b.textContent === 'Make this drawer low')") === yes); if (await run("document.getElementById('binbox').open")) await run("document.getElementById('binbox').close()");
  }

  // ---- a drawer one has: a free height that cannot be is not kept in its field
  await fresh('?w=6'); await run("Workspace.select({ type: 'cab', id: Project.add({ name: '', state: Project.ownDrawer() }, null) }, { force: true })"); await wait(400); await run("(i => { i.focus(); i.value = '-5'; i.dispatchEvent(new Event('change')); })(document.getElementById('ownh'))"); await wait(250);
  ok('-5 as the free height: the field is empty, as the setting is', await run("gfd.value('own_drawer_inside_height') === 0 && document.getElementById('ownh').value === ''"), await run("document.getElementById('ownh').value"));

  ok('the words over the empty drawer have a ground of their own: the drawer is light, and so are they in the dark', await run("(e => !e.hidden && !/, 0\\)$|transparent/.test(getComputedStyle(e).backgroundColor))(document.getElementById('bins-empty'))"), await run("getComputedStyle(document.getElementById('bins-empty')).backgroundColor"));

  // ---- a green box is for the cabinet that gets its place, also while the colors are open
  await fresh('?w=7'); await select("{ type: 'cab', id: Project.now.active }"); await run("Workspace.act('copy', { type: 'cab', id: Project.now.active })"); await wait(500); await run('Palette.open()'); await wait(900);
  // (well inside it: a finger beside a button is taken for one on the button)
  const spot = await run("(r => { for (let y = r.top + 20; y < r.bottom - 20; y += 12) for (let x = r.left + 20; x < r.right - 20; x += 12) { if ([[0, 0], [-26, 0], [26, 0], [0, -26], [0, 26]].every(([a, b]) => document.elementFromPoint(x + a, y + b)?.tagName === 'CANVAS') && Stage.hit(x, y)?.g) return [x, y]; } return null; })(document.querySelector('#stage canvas').getBoundingClientRect())");
  ok('there is a green box to tap', !!spot); if (spot) { if (phone) await Promise.all([touch('touchStart', spot), touch('touchEnd')]); else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: spot[0], y: spot[1], button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 }); await wait(600); ok('a tap on it with the colors open puts the cabinet there', await run('Project.now.cols.flat().length') === 2, await run(`JSON.stringify([${spot}, Stage.hit(${spot}), document.elementFromPoint(${spot}).id, Palette.on, document.getElementById('it-place')?.hidden, UI.tab])`)); }

  // ---- the lock spring gives way to the click where it does not fit, and comes back when it fits again. A click that somebody chose stays
  await fresh('?w=8'); await run("gfd.setPrinter(Object.entries(Fit.BEDS).find(([, b]) => b.w >= 400 && b.d >= 400)[0]); gfd.setMany({ grid_width: 7, drawer_lock: 'blade' })"); await wait(250); const lock = w => run(`gfd.setMany({ grid_width: ${w} }); gfd.value('lock_type')`);
  ok('8 wide: the click', await lock(8) === 'click'); ok('7 wide again: the lock spring', await lock(7) === 'spring'); await undo(); await undo(); await undo(); ok('Undo leaves nothing of it', await run("!('sprung' in JSON.parse(JSON.stringify(gfd.state)))")); await run("gfd.setMany({ lock_type: 'click', drawer_lock: 'blade' })"); await lock(8); ok('a chosen click stays', await lock(6) === 'click');

  // ---- a lock that goes says why: too narrow, or 3 wide with other walls or fronts than usual
  await fresh('?w=10'); await run("gfd.setMany({ grid_width: 3, drawer_lock: 'blade' })"); await wait(250); ok('3 wide has a lock', await run("gfd.value('drawer_lock')") === 'blade'); await run("gfd.setMany({ face_skin: 1.9 })"); await wait(250);
  ok('3 wide with a thicker front: no lock, and the reason is the front', await run("gfd.value('drawer_lock')") === 'none' && /^The lock is gone: 3 wide needs the usual walls and fronts for it\./.test(await said()), await said()); await undo(); ok('Undo brings the lock back', await run("gfd.value('drawer_lock')") === 'blade');
  await run("gfd.setMany({ grid_width: 2 })"); await wait(250); ok('2 wide: no lock, and the reason is the width', /^The lock is gone: it needs a width of 3 or more\./.test(await said()), await said());

  // ---- the last ordinary drawer is taken out, and only a low one stays: it is higher then, and that is said
  await fresh('?w=9'); await run("gfd.setMany({ num_drawers: 2, drawer_bin_units: [6, 'low 2'], label_texts: ['A', 'B'], drawer_slides_each: ['', 'simple'], covered_drawers: true })"); await wait(250); await select("{ type: 'drawer', id: Project.now.active, k: 0 }"); await run("Workspace.act('rm', Workspace.sel)"); await wait(300);
  ok('the low drawer that stays says why it is higher now', await run('gfd.drawers()[0].type') === 'bins' && /^A is gone\. B is \d+ mm high now: /.test(await said()), await said());

  // ---- two bins with the same name and squares, one higher: the list and the parts say which
  await fresh('?w=10'); await run("gfd.setMany({ num_drawers: 1, drawer_things: [[['plain', 0, 0, 2, 1, 0, [], 3], ['plain', 2, 0, 2, 1, 0, [], 5], ['plain', 0, 1, 1, 1, 0, [], 3]]] })"); await wait(300); await select("{ type: 'drawer', id: Project.now.active, k: 0 }");
  ok('the list says how high they are', await run("Tree.lines.filter(l => l.s.type === 'bin').map(l => l.meta).join()") === '2 × 1, 21 mm,2 × 1, 35 mm,1 × 1', await run("Tree.lines.filter(l => l.s.type === 'bin').map(l => l.meta).join()")); ok('and so do the parts', await run("gfd.planAll().filter(e => /^bin/.test(e.part)).map(e => e.name).join()") === 'PLAIN BIN 2x1, 21 mm high,PLAIN BIN 2x1, 35 mm high,PLAIN BIN 1x1', await run("gfd.planAll().filter(e => /^bin/.test(e.part)).map(e => e.name).join()"));

  // ---- the colors of a drawer one has, while it is empty: they say what comes first
  await fresh('?w=11'); await run("Workspace.select({ type: 'cab', id: Project.add({ name: '', state: Project.ownDrawer() }, null) }, { force: true }); Palette.open()"); await wait(400); ok('an empty drawer has nothing to paint, and says so', await run("/nothing to paint/.test(document.getElementById('palette').textContent) && document.getElementById('palpill').hidden")); await run("[...document.querySelectorAll('#palette button')].find(b => /Add a bin/.test(b.textContent)).click()"); await wait(500); ok('the way on leads to the bins', await run("document.getElementById('binbox').open && !Palette.on")); await run("document.getElementById('binbox').close()");

  // ---- a drawer takes 60 bins and no more: whoever fills a huge one hears so, and nothing disappears silently
  await fresh('?w=13'); await run("Workspace.select({ type: 'cab', id: Project.add({ name: '', state: Project.ownDrawer() }, null) }, { force: true }); gfd.setMany({ own_drawer_width: 24, own_drawer_depth: 24 })"); await wait(300); await run("document.getElementById('binfill').click()"); await wait(400);
  ok('60 bins, and it says that this is the most', await run("gfd.value('own_drawer_things').length") === 60 && /^60 plain bins added\. 60 is the most/.test(await said()), await said()); await run("Workspace.select({ type: 'bin', id: Project.now.active, k: 0, i: 3 }, { force: true }); BinsUI.tools.copy()"); await wait(200); ok('a copy of one more: the same words, and the bin stays selected', /^60 bins is the most/.test(await said()) && await run("Workspace.sel.type === 'bin' && Workspace.sel.i === 3"), await said());

  // ---- the page is loaded again while one is on Print: it is there again, not an empty page
  await fresh('?w=12'); await run("UI.show('Print')"); await wait(300); await send('Page.reload'); for (let i = 0; i < 100 && !await run("!!(window.Workspace && Workspace.on)"); i++) await new Promise(r => setTimeout(r, 100)); await wait(600);
  ok('Print is there after loading the page again', await run("UI.tab === 'Print' && (r => r.width > innerWidth / 2 && r.height > 100)(document.getElementById('rm-say').closest('#room').getBoundingClientRect())"), await run("JSON.stringify(document.getElementById('room').getBoundingClientRect())")); // (and a bin added from there goes into the drawer that was pressed, which is selected then)
  await run("Workspace.select({ type: 'cab', id: Project.now.active }, { force: true }); UI.show('Print'); Workspace.act('add bin', { type: 'drawer', id: Project.now.active, k: 1 })"); await wait(500); ok('a bin added from Print: its drawer is selected', await run("Workspace.sel.type === 'drawer' && Workspace.sel.k === 1"), await run('JSON.stringify(Workspace.sel)')); await run("document.getElementById('binbox').close(); UI.show('Item')");

  ok('nothing went wrong while designing', !errors.length && await run('document.documentElement.scrollWidth <= innerWidth'), errors.join().slice(0, 400)); errors.length = 0;
};
