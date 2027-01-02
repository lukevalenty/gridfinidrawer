// What somebody has made is theirs, and nothing takes it away: a project that only got a theme, colors or a name is kept when another one comes, an example that nobody touched is not.
//   node configurator/tests/own_work_test.js mine        (run build.sh first)     Needs Node 22 or later and, for three.js, the internet      ALL=1 lists everything   SHOW=folder: pictures
'use strict';
const fs = require('fs'), path = require('path'), { open } = require('./chrome.js'), part = process.argv[2] || 'mine';
let bad = 0, n = 0; const ok = (name, v, more = '') => { n++; if (!v) { bad++; console.error(`BAD  ${name}  ${String(typeof more === 'string' ? more : JSON.stringify(more)).slice(0, 700)}`); } else if (process.env.ALL) console.log(`ok   ${name}`); };
const PARTS = {};
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') });
  try {
    const { send, run, until, errors, calm: wait } = web.first; let q = 0;
    await send('Runtime.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" });
    const size = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }); await size(1440, 900);
    const ready = "location.protocol === 'http:' && window.Workspace && Workspace.on && window.HowPage && window.Project && Project.now && gfd.stamp";
    const load = async (u = '') => { await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url: web.url + `?${++q}` + u }); if (!await until(ready)) throw new Error('the page does not open'); await wait(120); };
    // the page as in a browser that never saw it, or that has these stores
    const first = async (store = {}) => { const s = await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { if (location.protocol === 'http:') { localStorage.clear(); for (const [k, v] of Object.entries(${JSON.stringify({ 'gfd-intro-seen': '1', ...store })})) localStorage.setItem(k, v); } } catch (_) {}` }); await load(); await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: s.identifier }); };
    // real presses. text: on the button with these words, in the page or the dialog that is in front; or where a selector says (#, .)
    const spot = async text => { for (let i = 0; i < 30; i++) { const at = await run(`(() => { const t = ${JSON.stringify(text)}, top = [...document.querySelectorAll('dialog[open]')].pop() || document, e = (/^[#.]/.test(t) ? [...document.querySelectorAll(t)] : [...top.querySelectorAll('button')].filter(b => b.textContent.trim().replace(/\\s+/g, ' ').startsWith(t))).find(b => b.getClientRects().length && !b.disabled && getComputedStyle(b).visibility !== 'hidden'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (at) return at; await wait(150); } throw new Error(`there is no ${text}`); };
    const mouse = async ([x, y], count = 1) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : count }); }, press = async (text, ms = 400) => { await mouse(await spot(text)); await wait(ms); };
    // held: the key goes on repeating so many times before it is let go
    const KEYS = { Enter: 13, Delete: 46, Escape: 27, ArrowDown: 40, ArrowUp: 38 }, key = async (k, held = 0) => { const o = { key: k, code: k, windowsVirtualKeyCode: KEYS[k], ...(k === 'Enter' ? { text: '\r' } : {}) }; for (let i = 0; i <= held; i++) await send('Input.dispatchKeyEvent', { type: k === 'Enter' ? 'keyDown' : 'rawKeyDown', autoRepeat: i > 0, ...o }); await send('Input.dispatchKeyEvent', { type: 'keyUp', ...o }); await wait(200); };
    const shot = async name => { if (!process.env.SHOW) return; const r = await send('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(process.env.SHOW, { recursive: true }); fs.writeFileSync(path.join(process.env.SHOW, name + '.png'), Buffer.from(r.data, 'base64')); };
    const said = () => run("document.getElementById('dsay').hidden ? '' : document.getElementById('dsay').innerText.replace(/\\s+/g, ' ')");
    await PARTS[part]({ send, run, until, wait, size, load, first, spot, mouse, press, key, shot, said, errors, web }); ok('no errors in the page', !errors.length, errors.slice(0, 4).join('\n'));
  } catch (e) { bad++; console.error('BAD ', e.stack || e); } finally { await web.close(); }
  console.log(bad ? `${bad} of ${n} WRONG (${part})` : `${part}: ${n} checks, all right`); process.exit(bad ? 1 : 0);
})();

// ---------------------------------------------------------------- whatever a person chose makes the project theirs: it is under My projects, and it stays when something else comes
PARTS.mine = async ({ run, wait, first, load, press, shot, said, until }) => {
  const link = '#printer=H2D&width=6&depth=6&drawers=8:Zebra', all = () => run("[Project.now, ...Project.list().map(x => x.p)].map(p => p.items.map(i => JSON.stringify([i.name, i.state.params, i.state.paint])).join())");
  // [what was chosen, how, whether it is theirs then]
  const WAYS = [
    ['a theme', "await Theming.load(); ThemesUI.put(Themes.variations(Themes.list[3].id, 3)[1], 'cab')", 1], ['a color', "Colors.give({ scope: 'group', k: 'drawer', what: 'body', name: 'Drawers' }, '10201')", 1], ['another color on one drawer', "Colors.put('piece', Paint.front(1), 'body', '10601'), gfd.repaint(), gfd.save()", 1],
    ['a name for the cabinet', "Project.rename(Project.now.active, 'Kitchen')", 1], ['a name for the project', "Project.rename(null, 'Kitchen')", 1], ['words on a label', "gfd.setMany({ label_texts: ['Screws'] })", 1], ['a picture', "gfd.state.paint = { ...gfd.state.paint, art: [{ on: 'top', pic: 'a1b2c3d4e5f60718', x: 20, y: 20, w: 60, h: 60, turn: 0 }] }, gfd.save()", 1], ['another size', 'gfd.setMany({ grid_width: 5 })', 1],
    ['nothing', '', 0], ['only the printer', "gfd.setPrinter('p1s')", 0], ['only a printer that it is too big for', "gfd.setPrinter('a1mini')", 0], ['a color, and the one from before again', "Colors.give({ scope: 'group', k: 'drawer', what: 'body', name: 'Drawers' }, '10201'), gfd.undo()", 0] ];
  const NEXT = [['a new project', () => press('+ New project')], ['an example', () => press('Art supplies')], ['a link', async () => { await run(`location.hash = ${JSON.stringify(link)}, 1`); await until("document.getElementById('incoming').open", 15); await press('#in-open'); }], ['bins for a drawer', () => press('#go-bins')]];
  for (const [what, how, own] of WAYS) for (const [next, go] of NEXT) {
    // (somebody who has made nothing yet, and somebody with a project, who begins a second one. Everything with a new project, the rest with one kind of work)
    if (!/theme|name for the cabinet|nothing|only/.test(what) && next !== 'a new project') continue; const t = `${what}, then ${next}`;
    await first(); if (next === 'a new project' || next === 'a link') { await run("gfd.setMany({ grid_width: 3 }), UI.show('Home'), 1"); await wait(200); await press('+ New project'); ok(`${t}: there are two projects before`, await run('Project.list().length') === 1); } await run("UI.show('Item'), 1");
    const before = await run('Project.list().length'), art = /picture/.test(what); await run(`(async () => { ${how}; return 1; })()`); await wait(300); if (art) ok('the picture is on it', await run('!!gfd.state.paint.art'), await run('JSON.stringify(gfd.state.paint)'));
    const mine = (await all())[0]; await run("UI.show('Home'), 1"); await wait(300); const shown = await run("[...document.querySelectorAll('.dk-proj')].filter(e => e.offsetParent).length"); if (own) ok(`${t}: My projects shows it`, shown === before + 1, { shown, before }); else if (!before) ok(`${t}: My projects still says how to begin`, shown === 0, { shown });
    if (what === 'a theme') await shot(`1_my_projects_${next.replace(/ /g, '_')}`);
    await go(); await wait(300); const now = await all(); ok(`${t}: ${own ? 'it is still there' : 'it left nothing behind'}`, own ? now.includes(mine) : now.length === before + 1, { now, mine });
    if (own && (next === 'a new project' || what === 'a theme')) { await load(); ok(`${t}: also after the page was opened again`, (await all()).includes(mine), await all()); } if (what === 'a theme') { await run("UI.show('Home'), 1"); await wait(300); await shot(`1_after_${next.replace(/ /g, '_')}`); }
  }
  // ---- an example comes as its picture shows it, not in the colors of what was there before; and one Undo brings that back
  await first(); await run("Colors.give({ scope: 'group', k: 'drawer', what: 'body', name: 'Drawers' }, '10201'), 1"); await wait(200); const was = (await all())[0]; await run("UI.show('Home'), 1"); await wait(300); await press('Workbench'); ok('an example has its own colors', await run("!Object.keys(gfd.state.paint.body).length && gfd.state.preset === 'mixed'"), await run('JSON.stringify(gfd.state.paint)')); ok('and it says where the other one is', /kept under My projects/.test(await said()), await said());
  await run('gfd.undo(), 1'); await wait(300); ok('Undo: the colored one is on the screen again, and only there', JSON.stringify(await all()) === JSON.stringify([was]), await all());
  // ---- no printer makes an example somebody's own, whichever came before it
  await first(); { const l = await run("(() => { const bad = []; for (const b of [null, ...document.querySelectorAll('#presets button')]) { if (b && b.disabled) continue; if (b) b.click(); for (const k of Object.keys(Fit.BEDS)) { gfd.setPrinter(k); if (!gfd.example()) bad.push((b ? b.id : 'first') + ' ' + k); } } return bad; })()"); ok('with every printer, one after the other, an example is an example', !l.length, l); ok('and nothing of it is kept', await run('Project.list().length') === 0, await run('Project.list().map(x => x.name)')); }
  // ---- two that differ only in what no link has: a picture. Both stay
  const art = x => `gfd.state.paint = { ...gfd.state.paint, art: [{ on: 'top', pic: 'a1b2c3d4e5f60718', x: ${x}, y: 20, w: 60, h: 60, turn: 0 }] }, gfd.save(), 1`; await first(); await run(art(20)); await run('gfd.plain(), 1'); await wait(200); await run(art(50)); await run('gfd.plain(), 1'); await wait(200); ok('two with other pictures are two', await run('Project.list().length') === 2, await all());
};
