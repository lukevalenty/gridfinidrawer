// A phone: everything that could be set there in the steps Drawers, Bins, Colors and Extras (until December 2026) has its place at the thing it belongs to, and can be reached and hit with a finger.
//   node configurator/tests/phone_test.js [width] [height]        (run build.sh first)
// HOMES is the list. A setting that moves changes its line here; a line may only go when its setting goes on every screen.
//   CHROME=/path/to/chrome       Needs Node 22 or later (WebSocket) and, for three.js, the internet.
'use strict';
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const width = +process.argv[2] || 390, height = +process.argv[3] || 844, dir = path.join(__dirname, '..');
const CHROME = process.env.CHROME || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');

// [what it is, where it was, what is selected, the section (- : the lines above the sections), what is there]
// selected: project, cab, flat, comps, bins, pencil, simple (drawers), several (drawers), bin, word (a bin with a word), some (bins), own (a drawer one has), floor (a cabinet on a floor base)
const HOMES = [
  ['Name of the project', 'Project', 'project', '-', '#it-name'],
  ['The cabinets', 'Project', 'project', 'project-cabs', '#it-addmore button:nth-of-type(2)'],
  ['Add a cabinet', 'Project', 'project', 'project-cabs', '#it-addmore =+ Add a cabinet'],
  ['Add a drawer one has', 'Project', 'project', 'project-cabs', '#it-addmore =+ A drawer you have'],
  ['Your printer', 'Home', 'project', 'project-printer', '#printernow'],
  ['Several printers', 'Home', 'project', 'project-printer', '#moreprinters'],
  ['Do the cabinets go together', 'Project', 'project', 'project-fits', '#it-fits'],
  ['Do they look like one piece', 'Project', 'project', 'project-looks', '#it-looks'],
  ['Where the cabinets stand', 'Project', 'project', 'project-stands', '#it-stands =Floor, high base'],
  ['How big is all of it', 'Project', 'project', 'project-numbers', '#it-numbers'],
  ['Print file of the project', 'Project', 'project', 'project-do', '#it-projdo =Get print file'],
  ['Share the project', 'Project', 'project', 'project-do', '#it-projdo =Share'],
  ['My projects', 'Project', 'project', 'project-do', '#it-projdo =My projects'],

  ['Width', 'Drawers', 'cab', 'cab-size', '#s-width button'],
  ['Depth', 'Drawers', 'cab', 'cab-size', '#s-depth button'],
  ['Add a drawer', 'Drawers', 'cab', 'cab-size', '#adddrawer'],
  ['Add a pencil drawer, also one more', 'Drawers', 'cab', 'cab-size', '#addthin'],
  ['How high it is, closed', 'Drawers', 'cab', 'cab-size', '#closed'],
  ['Fit under a shelf', 'Drawers', 'cab', 'cab-size', '#shelf'],
  ['All drawers the same height', 'Drawers', 'cab', 'cab-size', '#samesize'],
  ['All drawers: how they slide', 'Drawers, all', 'cab', 'cab-every', '#it-every =Simple'],
  ['All drawers: handle', 'Drawers, all', 'cab', 'cab-every', '#it-every =Folds out'],
  ['How heavy the things are', 'Drawers', 'cab', 'cab-load', '#loadcards button'],
  ['Copy the cabinet', 'Project', 'cab', '-', '#it-do =Copy'],
  ['Move the cabinet', 'Project', 'cab', '-', '#it-do =Move'],
  ['Remove the cabinet', 'Project', 'cab', '-', '#it-do =Remove'],
  ['Every small setting', 'All settings', 'cab', '-', '#it-all'],

  ['Color sets', 'Colors', 'cab', 'palette', '#themes button'],
  ['Color of all writing', 'Colors', 'cab', 'palette', '#c-all-all-text'],
  ['Color of the cabinet', 'Colors', 'cab', 'palette', '#c-group-cabinet-body'],
  ['Color of the drawers', 'Colors', 'cab', 'palette', '#c-group-drawer-body'],
  ['Color of the sliders', 'Colors', 'cab', 'palette', '#c-group-slider-body'],
  ['Color of the labels', 'Colors', 'cab', 'palette', '#c-group-label-body'],
  ['Color of the feet', 'Colors', 'cab', 'palette', '#c-group-feet-body'],
  ['Color of the bins', 'Colors', 'cab', 'palette', '#c-group-bins-body'],
  ['Color of levers and symbols', 'Colors', 'cab', 'palette', '#c-all-all-use'],
  ['Color of each drawer front', 'Colors', 'cab', 'palette', '#frontsbox [id^="c-piece-drawer_face_"]'],
  ['Color of single pieces', 'Colors', 'cab', 'palette', '#c-piece-cabinet_side_left-body'],
  ['The filaments', 'Colors', 'cab', 'palette', '#shop1'],

  ['What it is for', 'Extras', 'cab', 'cab-extras', '#usecards button'],
  ['Handle on top', 'Extras', 'cab', 'cab-extras', '#x-carry_handle'],
  ['Lock', 'Extras', 'cab', 'cab-extras', '#x-drawer_lock'],
  ['Covers', 'Extras', 'cab', 'cab-extras', '#x-covered_drawers'],
  ['Safe edges', 'Extras', 'cab', 'cab-extras', '#x-safe_edges'],
  ['Label holders', 'Extras', 'cab', 'cab-extras', '#x-label_holder'],
  ['Bins that stack', 'Extras', 'cab', 'cab-extras', '#x-bin_stacking_lip'],
  ['Joins other cabinets', 'Extras', 'cab', 'cab-extras', '#x-join'],
  ['Table or floor', 'Extras', 'cab', 'cab-stand', '#standseg button'],
  ['Height of the floor base', 'Extras', 'floor', 'cab-stand', '#standhigh button'],
  ['Feet', 'Extras', 'cab', 'cab-stand', '#feetseg button'],
  ['Stacks on any cabinet', 'Extras', 'cab', 'cab-stand', '#x-stack'],
  ['Part names', 'Extras', 'cab', 'cab-marks', '#inkseg button'],
  ['Lever and lock symbols', 'Extras', 'cab', 'cab-marks', '#useinkseg button'],
  ['Code on the back', 'Extras', 'cab', 'cab-marks', '#backcodeseg button'],

  ['Name on the label', 'Drawers', 'bins', '-', '#it-name'],
  ['Name on the label of a pencil drawer', 'Drawers', 'pencil', '-', '#it-name'],
  ['Drawer up', 'Drawers', 'flat', '-', '#it-do =Up'],
  ['Drawer down', 'Drawers', 'bins', '-', '#it-do =Down'],
  ['Copy a drawer', 'Drawers', 'bins', '-', '#it-do =Copy'],
  ['Move a drawer to another cabinet', 'Project', 'bins', '-', '#it-do =Move'],
  ['Print one drawer', 'Print', 'bins', '-', '#it-do =Print'],
  ['Remove a drawer', 'Drawers', 'bins', '-', '#it-do =Remove'],
  ['Several drawers together', 'Drawers', 'bins', '-', '#it-multi button'],
  ['Several drawers up', 'Drawers', 'several', '-', '#it-do =Up'],
  ['Several drawers: remove', 'Drawers', 'several', '-', '#it-do =Remove'],
  ['Height', 'Drawers', 'bins', 'drawer-base', '#dheight button'],
  ['How it slides', 'Drawers', 'bins', 'drawer-base', '#slidecards button'],
  ['Handle', 'Drawers', 'bins', 'drawer-base', '#handlecards button'],
  ['Pull of a pencil drawer', 'Drawers', 'pencil', 'drawer-base', '#thinpullseg button'],
  ['Color of the front', 'Drawers', 'bins', 'drawer-base', '#frontdots button'],
  ['What goes inside', 'Drawers', 'bins', 'drawer-inside', '#bkinds button'],
  ['Lanes for pencils or pens', 'Drawers', 'pencil', 'drawer-inside', '#lanekinds button'],
  ['Flaps to lift the pencils', 'Drawers', 'pencil', 'drawer-inside', '#keys'],
  ['Number of compartments', 'Drawers', 'comps', 'drawer-inside', '#compcount button'],
  ['Walls of the compartments', 'Drawers', 'comps', 'drawer-inside', '#comped svg'],
  ['Color of the label', 'Drawers', 'bins', 'drawer-more', '#labeldots button'],
  ['Color of the words', 'Drawers', 'bins', 'drawer-more', '#worddots button'],
  ['Stop, pencil drawer', 'Drawers', 'pencil', 'drawer-more', '#thinstop'],
  ['Firmer corners', 'Drawers', 'bins', 'drawer-more', '#firm'],
  ['Stop, simple drawer', 'Drawers', 'simple', 'drawer-more', '#stop'],

  ['The drawer from above', 'Bins', 'bins', 'drawer-inside', '#binplan svg'],
  ['Add a bin', 'Bins', 'bins', 'drawer-inside', '#binadd'],
  ['Fill the rest', 'Bins', 'bins', 'drawer-inside', '#binfill'],
  ['Loose or built in', 'Bins', 'bins', 'drawer-inside', '#binfixed button'],
  ['Take everything out', 'Bins', 'bins', 'drawer-inside', '#binclear'],
  ['Move a bin on the plan', 'Bins', 'bin', 'bin-above', '#binplan svg'],
  ['Move a bin to another place', 'Bins', 'bin', '-', '#it-do =Move'],
  ['Another bin instead', 'Bins', 'bin', '-', '#it-do =Swap'],
  ['Turn a bin', 'Bins', 'bin', '-', '#it-do =Turn'],
  ['Copy a bin', 'Bins', 'bin', '-', '#it-do =Copy'],
  ['Remove a bin', 'Bins', 'bin', '-', '#it-do =Remove'],
  ['Several bins together', 'Bins', 'bin', '-', '#it-multi button'],
  ['Several bins: remove', 'Bins', 'some', '-', '#it-do =Remove'],
  ['The word on a bin', 'Bins', 'word', '-', '#it-name'],
  ['Style of the words on bins', 'Bins', 'word', 'bin-ask', '#bbstyle button'],
  ['Color of all bins', 'Bins', 'bin', 'bin-colors', '#it-bincolor button'],

  ['Name of a drawer one has', 'Project', 'own', '-', '#it-name'],
  ['Measure it with a photo', 'Bins', 'own', 'own-ownsize', '#ownmeasure'],
  ['Its width', 'Bins', 'own', 'own-ownsize', '#ownw'],
  ['Its depth', 'Bins', 'own', 'own-ownsize', '#ownd'],
  ['Its free height', 'Bins', 'own', 'own-ownsize', '#ownh'],
  ['Room to spare', 'Bins', 'own', 'own-ownsize', '#ownspot #ownspare'],
  ['Its bins', 'Bins', 'own', 'own-ownbins', '#binadd'],
  ['Fill it', 'Bins', 'own', 'own-ownbins', '#binfill'],
];
// what stands in the list behind My project
const LIST = ['Home', 'Take a picture', 'My projects', 'Instructions', 'Introduction', 'All settings', 'Report a problem'];
// the names of the steps still lead somewhere: [name, what is asked for, the section that opens]
const WAYS = [['Lock', 'lock', 'sec-cab-extras'], ['Feet', 'rubber feet', 'sec-cab-stand'], ['Colors', 'colors', 'palette'], ['Extras', 'extras', 'sec-cab-extras'], ['Bins', 'add a bin', 'sec-drawer-inside']];

const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', ttf: 'font/ttf' };
const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(dir, u === '/' ? 'index.html' : u); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); r.end(e ? '' : b); }); }).listen(0, '127.0.0.1');
const wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } else if (process.env.ALL) console.log(`ok   ${name}`); };
(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-chrome-')), errors = [], chrome = spawn(CHROME, ['--headless=new', '--use-mock-keychain', '--password-store=basic', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let page; for (let i = 0; i < 80 && !page; i++) { await wait(250); try { const port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch (_) { /* not yet */ } }
    const ws = new WebSocket(page.webSocketDebuggerUrl), open = {}; let n = 0; await new Promise(r => { ws.onopen = r; });
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) open[d.id](d.result || {}); else if (d.method === 'Runtime.exceptionThrown') { const t = (d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text; if (!/ResizeObserver/.test(t)) errors.push(t); } };
    const send = (method, params = {}) => new Promise(r => { open[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
    const run = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) errors.push(`${expression.slice(0, 90)}: ${(r.exceptionDetails.exception || {}).description}`); return (r.result || {}).value; };
    const until = async (x, ms = 8000) => { for (let i = 0; i < ms / 100; i++) { if (await run(x)) return true; await wait(100); } return false; };
    await send('Runtime.enable'); await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" });
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true });
    const load = async q => { await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${q}` }); await wait(300); await until("!!(window.Workspace && Workspace.on && window.Seek)", 40000); await wait(300); };
    const tap = async (x, y) => { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(250); };
    const hit = async q => { const p = await run(`(() => { const e = document.querySelector(${JSON.stringify(q)}); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); if (!p) { ok(`${q} can be tapped`, false); return; } await tap(...p); };

    // ---- a project with one of everything
    await load('?t=1');
    await run("gfd.setPrinter('h2d'); gfd.setMany({ grid_width: 5, grid_depth: 5, num_drawers: 5, bin_units: 4, drawer_slides: 'sliders', label_texts: ['Tools', 'Screws', 'Nuts', 'Washers', 'Tape'], drawer_things: [[], [], [], [['plain', 0, 0, 2, 2, 0, [['nx', 2]], 0], ['plain', 2, 0, 1, 2, 0, [['labels', ['M3']]], 0], ['plain', 3, 0, 1, 1, 0, [], 0]], []] })");
    await run("(L => { L[2] = Drawers.resize(L[2], 5); gfd.setMany(gfd.settingsFor(L)); })(gfd.drawers()); document.getElementById('addthin').click()"); await wait(300);
    const C = await run('Project.now.active'), at = (type, k, more = {}) => ({ type, id: C, ...(k === undefined ? {} : { k }), ...more });
    for (const [k, b] of [[0, '#bkinds [data-v=flat]'], [1, '#bkinds [data-v=dividers]'], [4, '#slidecards button:nth-of-type(2)']]) { await run(`Workspace.select(${JSON.stringify(at('drawer', k))})`); await run(`document.querySelector('${b}').click()`); await wait(300); }
    await run('Project.add({ name: "", state: Project.like() }, { col: 1, row: 0, fresh: true })'); await wait(400);
    const own = await run("Project.add({ name: 'Kitchen', state: { ...Project.ownDrawer(), params: { ...Project.ownDrawer().params, own_drawer_inside_width: 370, own_drawer_inside_depth: 420 } } }, null)"); await wait(300); await run(`Workspace.select(${JSON.stringify(at('cab'))}, { force: true })`); await wait(400);
    const word = await run("(() => { const L = gfd.drawers(), k = 3; for (const [i, q] of L[k].things.entries()) if (BinsUI.word(k, i)) return i; return -1; })()");
    const SEL = { project: { type: 'project' }, cab: at('cab'), floor: at('cab'), flat: at('drawer', 0), comps: at('drawer', 1), bins: at('drawer', 3), simple: at('drawer', 4), pencil: at('drawer', 5), several: at('drawer', 1, { ks: [1, 2] }), bin: at('bin', 3, { i: 0 }), word: at('bin', 3, { i: Math.max(0, word) }), some: at('bin', 3, { i: 0, is: [0, 1] }), own: { type: 'cab', id: own } };

    // ---- every setting is at its thing
    let now = ''; const small = [];
    for (const [what, was, who, section, q] of HOMES) {
      if (section !== 'palette') await run('Palette.close()'); if (now !== who) { if (now === 'floor') await run('gfd.undo ? gfd.undo() : document.getElementById("undo").click()'); await run(`Workspace.select(${JSON.stringify(SEL[who])}, { force: true })`); await wait(350); if (who === 'floor') { await run("document.querySelectorAll('#standseg button')[1].click()"); await wait(400); } now = who; }
      const r = await run(`(() => { const [q, t] = ${JSON.stringify(q)}.split(' ='), box = ${JSON.stringify(section)} === '-' ? document.getElementById('pane-Item') : ${JSON.stringify(section)} === 'palette' ? (Palette.open(), document.getElementById('palette')) : document.getElementById('sec-${section}'); if (!box) return 'no such section'; if (box.hidden) return 'the section is hidden'; if (box.matches('details')) box.open = true;
        const l = [...document.querySelectorAll(t ? q + ' button,' + q + ' [role=button]' : q)], e = t ? l.find(b => b.textContent.includes(t)) : l[0]; if (!e) return 'missing'; if (!box.contains(e)) return 'somewhere else: ' + ((e.closest('details[id],[id^=pane]') || {}).id || ''); if (${JSON.stringify(section)} === '-' && e.closest('.sec')) return 'inside a section';
        for (let d = e.parentElement; d && d !== box; d = d.parentElement) if (d.matches('details')) d.open = true; e.scrollIntoView({ block: 'center' }); const h = e.closest('label') || e, b = (e.matches('.stepper input') ? e.closest('.stepper') : h).getBoundingClientRect(); if (!b.width || !b.height || !h.offsetParent && !e.matches('svg')) return 'cannot be seen'; if (b.left < -1 || b.right > innerWidth + 1) return 'sticks out: ' + Math.round(b.left) + ' to ' + Math.round(b.right);
        const o = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); if (!o || !h.contains(o) && !o.contains(h)) return 'covered by ' + (o && (o.id || o.className)); if (e.matches('button,input') && !e.matches('[type=checkbox]') && b.height < 43.5) return 'small ' + Math.round(b.height); return ''; })()`);
      if (/^small/.test(r)) small.push(`${what} ${r}`); else ok(`${what} (was: ${was})`, r === '', `${who}, ${section}: ${r}`);
    }
    ok('all of them are large enough for a finger', !small.length, small.join('; '));
    // ---- only the settings of the selected thing
    for (const [who, t] of [['project', 'project'], ['cab', 'cab'], ['bins', 'drawer'], ['bin', 'bin']]) { await run(`Workspace.select(${JSON.stringify(SEL[who])}, { force: true })`); await wait(250); const l = await run("[...document.querySelectorAll('.sec')].filter(e => e.offsetParent).map(e => e.id)"); ok(`${who}: only its own settings`, l.length && l.every(x => x.startsWith(`sec-${t}-`)), l.join()); ok(`${who}: nothing to push sideways`, await run('document.documentElement.scrollWidth <= innerWidth && document.getElementById("panes").scrollWidth <= document.getElementById("panes").clientWidth')); }
    // ---- the path: its last part is whole, and the parts before it lead there
    ok('the selected thing can be read in the path', await run("(() => { const b = document.querySelector('#path [aria-current]'), p = document.getElementById('path').getBoundingClientRect(); return b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().right <= p.right + 1; })()"));
    await run("document.querySelectorAll('#path button')[1].click()"); await wait(300); ok('from a bin to its cabinet by the path', await run("Workspace.sel.type === 'cab'"));
    // ---- the bar and the list
    ok('three buttons at the bottom', await run("(() => { const b = [...document.querySelectorAll('#tabs button')].map(e => [e, e.getBoundingClientRect()]); return b.length === 3 && b.every(([, r]) => r.height >= 44 && r.width >= 44 && r.bottom <= innerHeight + 1) && b[1][0].getAttribute('aria-current') === 'page'; })()"));
    await hit('#t-list'); await wait(300); ok('My project opens the list', await run('Sidebar.shown && document.getElementById("t-list").getAttribute("aria-expanded") === "true"'));
    ok('everything of the list is there', await run(`(() => { const t = document.getElementById('side').innerText; return ${JSON.stringify(LIST)}.filter(x => !t.includes(x)); })()`).then(l => !l.length || l.join()) === true);
    await run("document.querySelector('#tree [data-key=\"d:" + C + ":2\"]').scrollIntoView({ block: 'center' })"); await wait(150); const top = await run("document.getElementById('tree').scrollTop"); await hit(`#tree [data-key="d:${C}:2"] .tname`); await wait(400);
    ok('a choice selects and closes it', await run('!Sidebar.shown && Workspace.sel.type === "drawer" && Workspace.sel.k === 2'), JSON.stringify(await run('Workspace.sel')));
    await hit('#t-list'); await wait(400); ok('it keeps its place', Math.abs(await run("document.getElementById('tree').scrollTop") - top) < 4); await run('Sidebar.close()'); await wait(350);
    // ---- the names of the steps, in links and in what one asks for
    for (const p of ['Drawers', 'Bins', 'Colors', 'Extras']) { await run(`UI.show('Home'); UI.show('${p}')`); await wait(150); ok(`the old step ${p} is the design`, await run("UI.tab === 'Item' && !document.getElementById('pane-Item').hidden")); }
    for (const [name, words, to] of WAYS) { await run(`Workspace.select(${JSON.stringify(SEL.project)}, { force: true })`); await wait(150); await hit('#t-list'); await wait(300); await run("(() => { const b = document.getElementById('seekbox'); b.focus(); })()"); await send('Input.insertText', { text: words }); await wait(250); await run("document.querySelector('#seeklist [role=option]').click()"); await wait(700); const got = await run(`(() => { const e = document.getElementById('${to}'); return !Sidebar.shown && e && (e.open || e.id === 'palette') && !!e.offsetParent; })()`); ok(`Find anything: ${name}`, got, await run("JSON.stringify([Workspace.sel, [...document.querySelectorAll('.sec')].filter(e => e.offsetParent && e.open).map(e => e.id)])")); }
    // ---- print and back
    ok('Put a bin into a drawer opens the choice of bins', await run("document.getElementById('binbox').open")); await run("document.getElementById('bbclose').click()"); await wait(400);
    await hit('#t-Print'); await wait(400); ok('Print has its page', await run("UI.tab === 'Print' && document.getElementById('t-Print').getAttribute('aria-current') === 'page'")); await hit('#t-Item'); await wait(300); ok('and Design comes back', await run("UI.tab === 'Item'"));
    await run('history.back()'); await wait(400); ok('Back goes Home: Design and Print take each other\'s place', await run("UI.tab === 'Home'"));
    // ---- the phone's Back closes what is open on top, and only that
    const back = async () => { await run('setTimeout(() => history.back(), 0); 1'); await wait(900); }, where = () => run("[UI.tab, [...document.querySelectorAll('dialog[open]')].map(d => d.id).join(), Intro.state.open ? 'introduction' : '', Palette.on ? 'colors' : ''].join('|')");
    await run("UI.show('Item')"); await hit('#colorsgo'); await wait(300); await run("document.getElementById('pal-x').click()"); await wait(300); ok('the choice of colors is open', await where() === 'Item|picker||colors', await where());
    await back(); ok('Back closes the choice of colors, and the design stays', await where() === 'Item|||colors', await where());
    // the arrow of "Pick a color" points to the colors: below the picture, beside it on a phone that lies on its side
    const turn = async on => { await send('Emulation.setDeviceMetricsOverride', { width: on ? height : width, height: on ? width : height, deviceScaleFactor: 1, mobile: true }); await wait(500); }, arrow = () => run("document.querySelector('#palpill .pal-to path').getAttribute('d').startsWith('M12') ? 'down' : 'right'");
    const a0 = await arrow(); await turn(true); const a1 = await arrow(); await turn(false); ok('the arrow turns with the phone', a0 === 'down' && a1 === 'right' && await arrow() === 'down', `${a0} ${a1}`);
    await back(); ok('the next Back goes Home', await where() === 'Home|||', await where());
    await run("document.getElementById('go-intro').scrollIntoView({ block: 'center' })"); await wait(200); await hit('#go-intro'); await until('Intro.state.ready', 20000); await wait(500); ok('the introduction is open', await where() === 'Home||introduction|', await where());
    // turned while the story plays: it goes on to the same place
    await run("document.getElementById('in3-next').click()"); await wait(300); await turn(true); await wait(500); let g = await run('Intro.state.goal'); for (let i = 0; i < 60; i++) { await wait(300); const v = await run('Intro.state.goal'); if (v === g) break; g = v; } const T0 = g;
    await turn(false); await back(); ok('Back closes the introduction, and the page stays', await where() === 'Home|||', await where());
    await run("document.getElementById('go-intro').scrollIntoView({ block: 'center' })"); await wait(200); await hit('#go-intro'); await until('Intro.state.ready', 20000); await turn(true); await wait(500); await run("document.getElementById('in3-next').click()"); await wait(500); g = await run('Intro.state.goal'); for (let i = 0; i < 60; i++) { await wait(300); const v = await run('Intro.state.goal'); if (v === g) break; g = v; } ok('a turn while the story plays does not stop it', g > 0 && Math.abs(T0 - g) < 0.05, `${T0} WANTED ${g}`);
    await turn(false); await back();
    // ---- a finger scrolls the page everywhere: also where it starts on the drawing of the compartments, which can be as large as the whole pane
    const swipe = async (x, y, by) => { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let i = 1; i <= 8; i++) { await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + by * i / 8 }] }); await wait(16); } await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(300); };
    await run("UI.show('Item')"); await run(`Workspace.select(${JSON.stringify(SEL.comps)}, { force: true })`); await wait(400);
    const at0 = await run("(() => { const s = document.getElementById('sec-drawer-inside'); s.open = true; const v = document.querySelector('#comped svg'); v.scrollIntoView({ block: 'center' }); const p = document.getElementById('panes'), r = p.getBoundingClientRect(); return [r.left + r.width / 2 + 9, r.top + r.height * 0.6, p.scrollTop, p.scrollHeight - p.clientHeight]; })()"), up = at0[3] - at0[2] > 40;
    await swipe(at0[0], at0[1], up ? -90 : 90); const at1 = await run("document.getElementById('panes').scrollTop"); ok('a finger scrolls over the compartments', Math.abs(at1 - at0[2]) > 25, `${at0[2]} to ${at1}`);
    // ---- the phone's Back takes away a menu, and only that; and the question where a cabinet should stand
    await hit('#t-list'); await run('Sidebar.close()'); await wait(300); await run("Workspace.menu([{ t: 'One', f() {} }], document.getElementById('share'), 'A menu')"); await back(); ok('Back closes a menu, and the page stays', await run("document.getElementById('wsmenu').hidden && UI.tab === 'Item'"), await where());
    await run("Workspace.place({ name: '', state: Project.like() }, 'the new cabinet')"); await wait(400); await back(); ok('Back leaves the question where a cabinet should stand', await run("document.getElementById('it-place').hidden && UI.tab === 'Item'"), await where()); await back(); ok('and the next one goes Home', await where() === 'Home|||', await where());
    // ---- what is dragged in the list, and where it lands, is seen: the list of a phone lies over the page
    ok('what is dragged lies over the list', await run("['tghost', 'tdrop'].every(i => +getComputedStyle(document.getElementById(i)).zIndex > +getComputedStyle(document.getElementById('side')).zIndex)"));
    // ---- the choice of colors: what was typed has its answers in the upper half, where no keyboard covers them
    await run("UI.show('Item'); Palette.open(); document.getElementById('pal-x').click()"); await wait(400); await run("(() => { const q = document.getElementById('pk-q'); q.value = 'red'; q.dispatchEvent(new Event('input')); })()"); await wait(300);
    ok('found colors stand above the keyboard', await run("(b => b && b.getBoundingClientRect().top < innerHeight * 0.45)(document.querySelector('#pk-colors button'))"), String(await run("(b => b && b.getBoundingClientRect().top)(document.querySelector('#pk-colors button'))"))); await run("document.getElementById('picker').close(); Palette.close()"); await wait(300);
    // ---- one change asks for the automatic values a few times, not thousands of times (a slow phone took three seconds for a tap)
    const often = await run("(() => { const f = Fit.auto; let n = 0; Fit.auto = (...a) => { n++; return f(...a); }; const w = gfd.value('grid_width'); gfd.setMany({ grid_width: w - 1 }); gfd.setMany({ grid_width: w }); Fit.auto = f; return n; })()"); ok('a change is worked out once', often < 400, `${often} times`);
    // ---- single parts: the way back is the first line of the page
    await run("UI.show('Print')"); await until("[...document.querySelectorAll('.rm-tools button')].some(b => b.textContent === 'Single parts')"); await run("[...document.querySelectorAll('.rm-tools button')].find(b => b.textContent === 'Single parts').click()"); await wait(400);
    ok('the way back to the print plan covers nothing', await run("(() => { const b = document.getElementById('rm-back'), r = b.getBoundingClientRect(), p = document.getElementById('panes').getBoundingClientRect(); return !b.hidden && b.closest('#pane-Print') && Math.abs(r.top - p.top) < 24; })()"), await run("JSON.stringify(document.getElementById('rm-back').getBoundingClientRect())"));
    ok('no errors in the page', !errors.length, errors.slice(0, 4).join(' | '));
  } finally { chrome.kill(); server.close(); await wait(300); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (_) { /* Chrome is still closing */ } }
  if (bad) { console.error(`${bad} wrong at ${width} x ${height}`); process.exit(1); } console.log(`ok   ${HOMES.length} settings of the phone are at their thing (${width} x ${height})`); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
