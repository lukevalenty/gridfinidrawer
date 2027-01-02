// Everything the page could do before it had the four pages (December 2026) is still there, and a person gets to it with real taps: from which page, over which buttons, and what then is on the screen.
// The settings of a thing have a list of their own in phone_test.js (HOMES). A function that moves changes its line here; a line may only go when its function goes.
//   node configurator/tests/reach_test.js [width] [height]        (run build.sh first. ALL=1 lists everything)      CHROME=/path/to/chrome
'use strict';
const path = require('path'), { open } = require('./chrome.js');
const width = +process.argv[2] || 1440, height = +process.argv[3] || 900, phone = width < 701;
const D = "(d => d ? d.innerText : '')([...document.querySelectorAll('dialog[open]')].pop())", MENU = "(m => m && !m.hidden ? m.innerText : '')(document.getElementById('wsmenu'))";
// [what it is, on which page ('first': My projects), what is chosen there, the taps (=words of a button, else a selector), what is true then]
const project = { type: 'project' }, cab = { type: 'cab', id: 'aa' }, drawer = { type: 'drawer', id: 'aa', k: 1 };
const WAYS = [
  // ---- My projects
  ['A new project', 'first', 0, ['#dk-new'], "UI.tab === 'Item' && Project.now.id !== 'two-1'"],
  ['Another project, and what it was doing', 'first', 0, ['.lead .dk-pic'], "UI.tab !== 'Home' && Project.now.id === 'two-1'"],
  ['Rename, copy, remove and share a project', 'first', 0, ['.lead .dk-more'], `/Rename/.test(${MENU}) && /Copy/.test(${MENU}) && /Remove/.test(${MENU})`],
  ['An example', 'first', 0, ['#presets .card'], "UI.tab === 'Item' && Project.now.id !== 'two-1'"],
  ['Bins for a drawer one has', 'first', 0, ['#go-bins'], "UI.tab === 'Item' && !!gfd.value('only_bins')"],
  ['Open a link', 'first', 0, ['#dk-link'], "!!document.getElementById('pasted').offsetParent"],
  ['Open a file', 'first', 0, [], "!!document.getElementById('fromfile').offsetParent && !!document.getElementById('filein')"],
  ['Printers and spools', 'first', 0, ['=Printers and spools'], `/Left one/.test(${D}) && /Right one/.test(${D})`],
  ['One printer', 'first', 0, ['=Left one'], `${D}.length > 20`],
  ['Your times', 'first', 0, ['=Your times'], `/Once a day/.test(${D})`],
  ['Make it fit your printer', 'first', 0, ['=Make it fit your printer', '#wsmenu button'], "document.querySelectorAll('dialog[open]').length > 0"],
  ['The introduction', 'first', 0, ['=Introduction'], 'Intro.state.open'],
  ['Report a problem', 'first', 0, ['=Report a problem'], `/GitHub/.test(${D})`],
  ['The source code', 'first', 0, [], "[...document.querySelectorAll('#pj-help .pj-line')].some(b => /Source code/.test(b.textContent))"],
  // ---- in every page of a project
  ['Help', 'Item', cab, phone ? ['#home'] : ['#helpgo'], phone ? "UI.tab === 'Home' && !!document.getElementById('pj-help').offsetParent" : `/Introduction/.test(${MENU}) && /Something broke/.test(${MENU}) && /Every small setting/.test(${MENU}) && /Report a problem/.test(${MENU})`],
  ['Share the project', 'Item', cab, ['#share'], `${D}.length > 20 || ${MENU}.length > 20`],
  ['Undo and Redo', 'Item', cab, ['#adddrawer', '#undo'], "gfd.drawers().length === 2 && !document.getElementById('redo').disabled"],
  ['Find anything', 'Item', cab, phone ? ['#t-list', '#seekbox'] : ['#seekbox'], "document.activeElement.id === 'seekbox'"],
  ['The list, smaller and away', 'Item', cab, phone ? ['#t-list', '#sideclose'] : ['#burger'], phone ? '!Sidebar.shown' : "!document.getElementById('side').getClientRects().length || document.getElementById('side').getBoundingClientRect().width < 60"],
  // ---- Design
  ['Add a cabinet', 'Item', project, ['=+ Add a cabinet', '#wsmenu button'], "!!document.getElementById('it-place').offsetParent"],
  ['A drawer one has, beside the cabinets', 'Item', project, ['=+ A drawer you have'], "Project.now.own.length === 1 || !!document.querySelector('dialog[open]')"],
  ['Themes', 'Item', cab, ['#themesgo'], "ThemesUI.on"],
  ['Theme, in the menu of a cabinet', 'Item', cab, [...(phone ? ['#t-list'] : ['#tree .trow.sel .tname']), '#tree .trow.sel .tmore', '#wsmenu [data-m=theme]'], "ThemesUI.on && ThemesUI.scope === 'cab'"],
  ['Theme, in the menu of a drawer: for this drawer', 'Item', drawer, [...(phone ? ['#t-list'] : ['#tree .trow.sel .tname']), '#tree .trow.sel .tmore', '#wsmenu [data-m=theme]'], "ThemesUI.on && ThemesUI.scope === 1"],
  ['Theme, in the menu of the project', 'Item', project, [...(phone ? ['#t-list'] : ['#tree .trow.sel .tname']), '#tree .trow.sel .tmore', '#wsmenu [data-m=theme]'], "ThemesUI.on && ThemesUI.scope !== 1"],
  ['Pictures', 'Item', cab, ['#artgo'], "Artwork.on"],
  ['Colors', 'Item', cab, ['#colorsgo'], "Palette.on"],
  ['Every small setting', 'Item', cab, ['#it-all'], "UI.tab === 'All'"],
  ['And back from there', 'All', cab, ['#pageback'], "UI.tab === 'Item'"],
  ['The menu of a thing', 'Item', cab, phone ? ['#t-list', '#tree .trow.sel .tmore'] : ['#tree .trow.sel .tname', '#tree .trow.sel .tmore'], `/Rename/.test(${MENU}) && /Copy/.test(${MENU}) && /Print one part again/.test(${MENU})`],
  // ---- Print
  ['The plan, every plate with its time', 'Print', project, [], "document.querySelectorAll('#room .rm-block').length > 2"],
  ['Get print files', 'Print', project, ['.rm-tools [data-k=files]'], `${D}.length > 20`],
  ['All plates', 'Print', project, ['.rm-tools [data-k=all]'], `${D}.length > 20`],
  ['The plan as a list', 'Print', project, ['.rm-tools [data-k=list]'], "document.querySelectorAll('#rm-list .rl-rows li, #rm-list li').length > 2"],
  ['Your times, in Print', 'Print', project, ['.rm-more1 summary', '=Your times'], `/Once a day/.test(${D})`],
  ['Printers and spools, in Print', 'Print', project, ['.rm-more1 summary', '=Printers and spools'], `/Left one/.test(${D})`],
  ['At the printer, in large writing', 'Print', project, ['.rm-more1 summary', '=At the printer'], `AtPrinter.on || /At the printer/.test(${D})`],
  ['Print one part again', 'Print', project, ['.rm-more1 summary', '.rm-more1 [data-k=spare]'], "document.getElementById('sparebox').open"],
  ['Choose the parts yourself', 'Print', project, ['.rm-more1 summary', '=Choose the parts yourself'], "!!document.getElementById('x3mf').offsetParent && !!document.getElementById('xstl')"],
  ['and back to the plan', '', 0, ['#rm-back'], 'PrintRoom.on'],
  ['A plan for one cabinet only', 'Print', cab, ['.rm-more1 summary', '.rm-tools [data-k=only]'], '!Desk.all && PrintRoom.on'],
  ['and back to all of them', '', 0, ['#rm-every'], 'Desk.all'],
  ['The print file of one thing', 'Print', drawer, [], "!!document.querySelector('.rm-tools [data-k=own]').offsetParent"],
  ['A plate: tick it off', 'Print', project, ['#room .rm-block'], "document.querySelector('#room .rm-more') && /rint/.test(document.getElementById('room').innerText)"],
  // ---- Instructions
  ['How a cabinet goes together', 'How', cab, [], "document.getElementById('ht-title').textContent === 'Small parts' && InstructionsView.state.screens > 4"],
  ['How a drawer goes together', 'How', drawer, [], "document.getElementById('ht-title').textContent === 'Screws' && InstructionsView.state.screens > 2"],
  ['How the cabinets are joined', 'How', project, ['=3 Put the cabinets together', ], "document.getElementById('ht-title').textContent === 'Put the cabinets together' && InstructionsView.state.screens > 0"],
  ['The map: where a part belongs', 'How', project, ['=Find the place of a part'], "document.querySelectorAll('dialog[open] canvas').length > 0"],
  ['On paper', 'How', cab, ['#ht-pdf'], "document.getElementById('howto').classList.contains('papers')"],
  ['Something broke?', 'How', cab, ['#ht-broke'], "document.querySelectorAll('.fx-tiles button').length > 3"],
];
let bad = 0, n = 0; const ok = (name, v, more = '') => { n++; if (!v) { bad++; console.error(`BAD  ${name}  ${String(more).slice(0, 400)}`); } else if (process.env.ALL) console.log(`ok   ${name}`); };
const PRINTERS = { rows: [{ id: 1, bed: 'h2c', name: 'Left one', n: 1, places: 4 }, { id: 2, bed: 'p1s', name: 'Right one', n: 1, places: 4 }], spools: {}, cabinets: 1, open: true, goal: '' };
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') });
  try {
    const { send, run, errors, calm: wait } = web.first, until = async (x, s = 20) => { for (let i = 0; i < s * 12; i++) { if (await run(`!!(${x})`)) return true; await wait(200); } return false; };
    await send('Runtime.enable'); await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('gfd-intro-seen', '1'); localStorage.setItem('gfd-printers-v1', ${JSON.stringify(JSON.stringify(PRINTERS))}); } catch (_) {} window.open = () => null;` });
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: phone }); await send('Emulation.setTouchEmulationEnabled', { enabled: phone });
    const load = async () => { await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url: web.url }); await until("window.Workspace && Workspace.on && window.HowPage && /^(Rendered|Quick|Pre-)/.test((document.getElementById('statustext') || {}).textContent || '')", 60); };
    const tap = async sel => {
      const at = `(() => { const s = ${JSON.stringify(sel)}, top = [...document.querySelectorAll('dialog[open]')].pop() || document, all = s[0] === '=' ? [...top.querySelectorAll('button,a,summary,label')].filter(x => x.textContent.trim().replace(/\\s+/g, ' ').replace(/^(\\d)(\\D)/, '$1 $2').startsWith(s.slice(1))) : [...document.querySelectorAll(s)], e = all.find(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden' && !x.disabled); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return [x, y, !!h && (e === h || e.contains(h) || h.contains(e)), h && (h.id || String(h.className)), r.width, r.height]; })()`;
      let p = null; for (let i = 0; i < 25 && !p; i++) { p = await run(at); if (!p) await wait(160); } if (!p) return `there is no ${sel}`; if (!p[2]) return `${sel} is covered by ${p[3]}`; if (phone && p[5] < 36) return `${sel} is only ${Math.round(p[5])} px high`;
      if (phone) { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p[0], y: p[1] }] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 }); await wait(450); return '';
    };
    // (as it was for each of them; the plan of a project that nothing has changed is not worked out again)
    const fresh = () => run(`(() => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); if (Intro.state.open && Intro.close) Intro.close(); if (AtPrinter.on) document.querySelector('dialog[open]')?.close(); const m = document.getElementById('wsmenu'); if (m) m.hidden = true; if (window.Sidebar && Sidebar.shown) Sidebar.close(); Look.close(); PrintRoom.words(false); document.body.classList.remove('foldleft'); const st = n => { const s = JSON.parse(JSON.stringify(window.CLEAN)); return { ...s, bed: 'h2c', chosen: true, params: { ...s.params, grid_width: 3, grid_depth: 3, num_drawers: 2, label_texts: n } }; }; const sign = () => JSON.stringify([Project.now.id, Project.now.cols, Project.now.own, Project.now.items]); if (window.SIGN === sign() && Desk.all) return 1; Project.open(Project.tidy({ id: 'two-1', name: 'Corner', at: Date.now(), items: [{ id: 'aa', no: 1, name: 'Small parts', state: st(['Nuts', 'Screws']) }, { id: 'bb', no: 2, name: 'Art supplies', state: st(['Paints', 'Brushes']) }], cols: [['aa'], ['bb']] })); window.SIGN = sign(); return 1; })()`);
    await load(); await run('window.CLEAN = JSON.parse(JSON.stringify(Project.now.items[0].state)); 1');
    for (const [name, tab, sel, taps, good] of WAYS) {
      if (tab) {
        await fresh(); await wait(250); if (!await run("UI.tab === 'Home'")) await run("UI.show('Home')"); await wait(150); if (tab !== 'first') { await run(`Workspace.select(${JSON.stringify(sel)}, { force: true })`); await wait(200); if (tab !== 'Item') { const e = ['Print', 'How'].includes(tab) ? await tap('#t-' + tab) : (await run(`UI.show('${tab}')`), ''); if (e) ok(name, false, e); } }
        if (tab === 'Print') await until('PrintRoom.on && PrintRoom.day && PrintRoom.day.final && !PrintPlan.kit.writing && StepPlan.state.S && StepPlan.state.S.made', 120); if (tab === 'How') await until("document.getElementById('howto').open && !document.getElementById('howto').classList.contains('waiting')", 120); await wait(300);
      }
      let e = ''; for (const t of taps) { e = await tap(t); if (e) break; } ok(name, !e && await until(good, tab === 'How' ? 60 : 15), e || await run(`UI.tab + ' ' + JSON.stringify(Workspace.sel) + ' ' + ${D}.slice(0, 120) + ' ' + ${MENU}.slice(0, 120)`)); if (await run('!!(window.Intro && Intro.state.open)')) await run('history.back()'); await wait(150);
    }
    ok('no errors in the page', !errors.length, errors.slice(0, 4).join('\n'));
  } catch (e) { bad++; console.error(e); } finally { await web.close(); }
  console.log(bad ? `what the page can do (${width} x ${height}): ${bad} of ${n} BAD` : `what the page can do (${width} x ${height}): all ${n} there`); process.exit(bad ? 1 : 0);
})();
