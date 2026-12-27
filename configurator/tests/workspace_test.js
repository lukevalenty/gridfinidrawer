// The list of the project, the project itself and its links, in headless Chrome, with a real mouse, finger and keyboard.
//   node configurator/tests/workspace_test.js [width] [height]        (run build.sh first. 1280 800: the computer; 390 844: a phone)
//   CHROME=/path/to/chrome       Needs Node 22 or later (WebSocket) and, for three.js, the internet.
'use strict';
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const width = +process.argv[2] || 1280, height = +process.argv[3] || 800, phone = width < 701, dir = path.join(__dirname, '..');
const CHROME = process.env.CHROME || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', ttf: 'font/ttf' };
const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(dir, u === '/' ? 'index.html' : u); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); r.end(e ? '' : b); }); }).listen(0, '127.0.0.1');
const wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } else if (process.env.ALL) console.log(`ok   ${name}`); };
(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-chrome-')), errors = [], chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let page; for (let i = 0; i < 80 && !page; i++) { await wait(250); try { const port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch (_) { /* not yet */ } } if (!page) throw new Error('Chrome did not start');
    const ws = new WebSocket(page.webSocketDebuggerUrl), open = {}; let n = 0; await new Promise(r => { ws.onopen = r; });
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) open[d.id](d.result || {}); else if (d.method === 'Runtime.exceptionThrown') { const t = (d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text; if (!/ResizeObserver/.test(t)) errors.push(t); } };
    const send = (method, params = {}) => new Promise(r => { open[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
    const run = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) errors.push(`${expression.slice(0, 90)}: ${(r.exceptionDetails.exception || {}).description}`); return (r.result || {}).value; };
    await send('Runtime.enable'); await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" });
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: phone }); await send('Emulation.setTouchEmulationEnabled', { enabled: phone });
    const load = async q => { await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${q}` }); for (let i = 0; i < 200; i++) { await wait(200); if (await run("!!(window.Workspace && Workspace.on && document.getElementById('statustext') && /^(Rendered|Quick|Pre-)/.test(document.getElementById('statustext').textContent))")) break; } await wait(400); };
    const mouse = (type, x, y, buttons = 0) => send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !buttons ? 'none' : 'left', buttons, clickCount: 1 }), touch = (type, p) => send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
    const drag = async (a, b) => { const T = phone; if (T) await touch('touchStart', a); else { await mouse('mouseMoved', ...a); await mouse('mousePressed', ...a, 1); } for (let i = 1; i <= 10; i++) { const p = [a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10]; if (T) await touch('touchMove', p); else await mouse('mouseMoved', ...p, 1); await wait(16); } await wait(60); if (T) await touch('touchEnd'); else await mouse('mouseReleased', ...b); await wait(450); };
    const key = async (k, code, modifiers = 0) => { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: code, modifiers, ...(type === 'keyDown' && k === 'Enter' ? { text: '\r' } : {}) }); await wait(220); };
    const row = (k, x = 0.5, y = 0.5, more = '') => run(`(() => { const e = document.querySelector('#tree [data-key="${k}"]${more}'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width * ${x}, r.top + r.height * ${y}]; })()`);
    const snap = () => run(`(() => { const P = Project.now, one = id => { const i = Project.item(id); return Project.isOwn(i.state) ? '[' + Project.call(id) + ' ' + (i.state.params.own_drawer_things || []).length + ']' : Project.call(id) + '(' + Drawers.list(Project.facts(id).get).map((d, k) => (d.text || k) + (d.things.length ? '*' + d.things.length : '')).join() + ')'; }; return [P.name, P.cols.map(c => c.map(one).join('/')).join(' | '), P.own.map(one).join()].join(' ; '); })()`);
    const list = async () => { if (phone) { await run('Sidebar.open()'); await wait(450); } };

    all: { if (process.env.CASES) break all;             // (CASES=1: only what went wrong once)
    // ---- one cabinet: the list is there, and nothing says project where there is only one thing
    await load('?t=1'); ok('one cabinet at the start', await run("Project.now.items.length === 1 && document.querySelectorAll('#tree .trow').length >= 4"));
    const link1 = await run("ShareCode.encode(gfd.design.forLink(gfd.state, ''))");
    // ---- a second one stands where the person says
    await run("Project.rename(Project.now.active, 'Tools')"); await run("Workspace.select({ type: 'project' })"); await wait(300); await run("Workspace.place({ name: 'Paint', state: Project.like() }, 'Paint')"); await wait(400);
    ok('nothing is placed before the choice', await run('Project.now.items.length === 1')); await run("[...document.querySelectorAll('#it-place .wide')].find(b => /right/.test(b.textContent)).click()"); await wait(700);
    const [a, b] = await run('Project.now.cols.map(c => c[0])'); ok('it stands on the right', await run("Project.now.cols.length === 2 && Project.call(Project.now.cols[1][0]) === 'Paint'"));
    ok('the first cabinet is as it was', await run(`ShareCode.encode(gfd.design.forLink({ ...Project.item('${a}').state, name: '' }, ''))`) === link1);
    const steps = [await snap()], note = async (name, test) => { const s = await snap(); if (s !== steps[steps.length - 1]) steps.push(s); ok(name, test.test(s), s); };

    // ---- dragging
    await run(`Workspace.select({ type: 'drawer', id: '${a}', k: 2 }, { force: true })`); await wait(400); await list();
    const grip = phone ? ' .tgrip' : ''; await drag(await row(`d:${a}:2`, 0.5, 0.5, grip), await row(`d:${a}:0`, 0.5, 0.85)); await note('a drawer is dragged to the bottom', /Tools\(Washers,/);
    if (phone) ok('the list stays open while things are dragged', await run('Sidebar.shown')); await run('Tree.near()'); await drag(await row(`d:${a}:0`, 0.5, 0.5, grip), await row(`d:${b}:2`, 0.5, 0.2)); await note('and into the other cabinet', /Paint\([^)]*Washers/);
    if (phone) { await run('Sidebar.close()'); await wait(400); }
    // ---- the keyboard
    await run(`Workspace.select({ type: 'cab', id: '${a}' }, { force: true })`); await list(); await run('Tree.focus()'); await key('ArrowDown', 40); await key('ArrowDown', 40); ok('the arrows go through the list', await run("Workspace.sel.type === 'drawer'"));
    await key('F2', 113); ok('F2 opens the name', await run("document.activeElement.closest('.tname') !== null")); await run('document.activeElement.select()'); await send('Input.insertText', { text: 'Bolts' }); await key('Enter', 13); await note('and it is written there', /Bolts/);
    await key('ArrowDown', 40, 1); await note('Alt and an arrow move it', /Tools\(Bolts/); await key('Delete', 46); await note('Delete takes it away', /Tools\([^,)]*\)/);
    if (phone) { ok('the page behind the list is off', await run("document.querySelector('aside').inert")); let out = 0; for (let i = 0; i < 25; i++) { await key('Tab', 9); if (!await run("document.getElementById('side').contains(document.activeElement)")) out++; } ok('Tab stays in the list', !out); await key('Escape', 27); ok('Escape closes it', await run('!Sidebar.shown')); await list(); await run('history.back()'); await wait(400); ok('Back closes it too', await run("!Sidebar.shown && UI.tab !== 'Home'")); }
    // ---- a bin goes to another drawer, and into a drawer one has already
    await run(`Workspace.select({ type: 'cab', id: '${b}' }, { force: true })`); await run("(() => { const L = gfd.drawers(); L[1] = { ...L[1], things: [['plain', 0, 0, 2, 1, 0, [['nx', 2], ['ny', 1]], 0]] }; gfd.setMany(Drawers.save(L, gfd.value)); })()"); await wait(500); await note('a bin', /\*1/);
    const own = await run("Project.add({ name: 'Kitchen', state: Project.ownDrawer() }, null)"); await wait(400); steps.push(await snap()); await run(`Project.moveBin('${b}', 1, 0, '${own}', 0)`); await wait(400); await note('goes into the kitchen drawer', /\[Kitchen 1\]/);
    // ---- links
    await run("Project.rename(null, 'Garage')"); await wait(200); await note('the project has a name', /^Garage/); const link = await run('Project.link()'), before = await snap();
    // ---- back and forth
    for (let i = steps.length - 2; i >= 0; i--) { await run("document.getElementById('undo').click()"); await wait(260); const s = await snap(); ok(`Undo ${steps.length - 1 - i}`, s === steps[i], `${s} WANTED ${steps[i]}`); } for (let i = 1; i < steps.length; i++) { await run("document.getElementById('redo').click()"); await wait(260); const s = await snap(); ok(`Redo ${i}`, s === steps[i], `${s} WANTED ${steps[i]}`); }
    await load('?t=2'); ok('the same after opening the page again', await snap() === before, await snap());
    // ---- somebody else opens the link. What they have is kept
    const hash = link.slice(link.indexOf('#')); await run("localStorage.clear(); localStorage.setItem('gfd-intro-seen', '1')"); await load('?t=3'); await run("Project.rename(Project.now.active, 'Mine'); Project.add({ name: 'Mine 2', state: Project.like() }, { col: 1, row: 0, fresh: true }); Project.rename(null, 'My shelf')"); await wait(300); await load('?t=4' + hash);
    await run("document.getElementById('in-open').click()"); await wait(900); ok('a project opens from its link', await snap() === before, `${await snap()} WANTED ${before}`); ok('its link is the same again', (await run('Project.link()')).split('#')[1] === hash.slice(1)); ok('the own project is kept', await run("Project.list().some(x => x.name === 'My shelf' && x.p.items.length === 2)"));
    await run("Desk.take && Project.open(Project.list()[0].p)"); await wait(600); ok('and opens again', await run("Project.title === 'My shelf'"));
    // ---- links from before
    const S = require('./short_links.json').filter(x => x.opens.set && x.opens.set.cabs.length > 1 && x.opens.set.cols.flat().length < 7), some = Array.from({ length: 8 }, (_, i) => S[Math.floor(i * S.length / 8)].link);
    for (const l of some) { const r = await run(`(async () => { const s = await LinkModel.open(() => Arrange.decode('#s-${l}')), n = s.cols.flat().length, code = c => JSON.stringify([Project.isOwn(c.state), c.state.params.grid_width, c.state.params.grid_depth]); if (!Project.openSet(s)) return 'not opened'; const P = Project.now; return P.items.length === n ? P.cols.flat().length + P.own.length === n ? '' : 'one is nowhere' : P.items.length + ' instead of ' + n; })()`); ok(`arrangement ${l.slice(0, 16)}`, r === '', r); await wait(120); }
    for (const l of S.slice(0, 400).map(x => x.link)) { const r = await run(`(async () => { const s = await LinkModel.open(() => Arrange.decode('#s-${l}')); return !!(s && s.cols.length); })()`); if (!r) ok(`reads ${l.slice(0, 16)}`, false); }
    // ---- a smaller printer: every cabinet is brought down, with one step back
    await run("localStorage.clear(); localStorage.setItem('gfd-intro-seen', '1')"); await load('?t=5'); await run("gfd.setPrinter('h2c')"); await wait(300); await run("gfd.setMany({ grid_width: 7 })"); await wait(500); await run("Project.add({ name: '', state: Project.like() }, { col: 1, row: 0, fresh: true })"); await wait(400); const wide = () => run("Project.now.cols.flat().map(id => Project.facts(id).get('grid_width')).join()"), big = (await wide()).split(','); await run("gfd.setPrinter('a1mini')"); await wait(700);
    const small = await wide(); ok('both cabinets fit the small printer', small.split(',').every((x, i) => +x < +big[i]), `${big} ${small}`); await run("document.getElementById('undo').click()"); await wait(400); ok('one Undo brings both back, and the printer', (await wide()) === big.join() && await run("gfd.state.bed === 'h2c'"), await wide()); await run("document.getElementById('redo').click()"); await wait(400); ok('and Redo again', await wide() === small, await wide());
    // ---- printing one drawer: the page says so at the top
    await run('Desk.print(Project.now.active, 0)'); await wait(300); ok('the print page names the drawer', await run("/^Only the drawer /.test(document.getElementById('dk-pick').selectedOptions[0].text) && gfd.pick.mode === 'drawer'")); await run("(() => { const p = document.getElementById('dk-pick'); p.value = 'all'; p.dispatchEvent(new Event('change')); })()"); await wait(300); ok('and all of it again', await run("gfd.pick.mode === 'all' && /ws(set|plan)/.test(document.body.className)"));
    // ---- a finger that holds a row takes it along; let go without moving, it opens the menu
    if (phone) { const id = await run('Project.now.cols[0][0]'); await run(`Workspace.select({ type: 'cab', id: '${id}' }, { force: true })`); await wait(500); await list(); const p = await row(`d:${id}:1`, 0.4), was = await snap(); await touch('touchStart', p); for (let i = 0; i < 80 && !await run("!!document.querySelector('#tree .lifted')"); i++) await wait(100); await touch('touchEnd'); await wait(400); ok('holding a row opens its menu', await run("!document.getElementById('wsmenu').hidden")); await key('Escape', 27);
      const q = await row(`d:${id}:2`, 0.4, 0.2); await touch('touchStart', p); let up = false; for (let i = 0; i < 80 && !up; i++) { await wait(100); up = await run("!!document.querySelector('#tree .lifted')"); } ok('a held row is picked up', up); for (let i = 1; i <= 8; i++) { await touch('touchMove', [q[0], p[1] + (q[1] - p[1]) * i / 8]); await wait(30); } await touch('touchEnd'); await wait(500); ok('holding and moving takes it along', await snap() !== was, await snap()); }
    }
    await require('./controls_cases.js')({ ok, run, load, key, send, wait, touch, phone, errors });
    ok('no errors in the page', !errors.length, errors.slice(0, 4).join('\n')); ws.close();
  } catch (e) { bad++; console.error(e); } finally { chrome.kill(); server.close(); await wait(300); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (_) { /* still closing */ } }
  console.log(bad ? `workspace (${width} x ${height}): ${bad} problems` : `workspace (${width} x ${height}): the list, the project and its links work`); process.exit(bad ? 1 : 0);
})();
