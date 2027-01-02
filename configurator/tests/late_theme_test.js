// A print file is asked for before the pattern or the map of a design is there (a link just opened, a slow net, offline, the map on another device): never a file with plain, flat fronts and no word about it.
//   node configurator/tests/late_theme_test.js        (run build.sh first)     Needs Node 22 or later and, for three.js, the internet
'use strict';
const path = require('path'), { open } = require('./chrome.js'); let bad = 0, n = 0; const ok = (t, v, more = '') => { n++; if (!v) { bad++; console.error(`BAD  ${t}  ${more}`); } };
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') }); try {
    const { send, run, until, calm } = web.first; await send('Network.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {} window.FILES = 0; { const f = URL.createObjectURL; URL.createObjectURL = b => { if (b && b.size > 20000 && !/javascript/.test(b.type)) window.FILES++; return f.call(URL, b); }; }" });
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }); const hold = l => send('Network.setBlockedURLs', { urls: l }), load = async () => { await send('Page.navigate', { url: web.url }); if (!await until("window.Theming && window.gfd && gfd.engine === 'ready' && /^Rendered/.test(document.getElementById('statustext').textContent)", 180)) throw new Error('no cabinet'); await calm(800); };
    const wear = r => run(`(() => { gfd.setPrinter('h2c'); gfd.state.paint = { body: {}, text: {}, use: {}, piece: {}, theme: ${JSON.stringify(r)} }; gfd.setPick({ mode: 'parts', qty: Object.fromEntries(gfd.planAll().map(e => [[e.part, e.drawer, ...(e.drawers || [])].join('.'), e.part === 'drawer_face' ? 1 : 0])) }); return 1; })()`), late = () => run("gfd.planNow().filter(e => e.late).length"), file = async () => { const was = await run('window.FILES'); await run('gfd.exportAll().then(() => 0)'); return { files: await run('window.FILES') - was, says: await run("document.getElementById('xprog').textContent") }; };
    const fans = { id: 'fans', v: 1, pal: 0, seed: 1, knobs: {}, round: 'none', sides: 'none' };
    // ---- the library does not come: offline, or a net that fails
    await hold(['*/themes/*']); await load(); await wear(fans); ok('the plan knows that the pattern is missing', await late() === 3, await late());
    { const f = await file(); ok('no file without the pattern', f.files === 0, JSON.stringify(f)); ok('and it says why', /patterns of this design could not be loaded/.test(f.says) && /No file was made/.test(f.says), f.says); }
    { const m = await run("gfd.makeParts(gfd.planNow(), {}, () => {}, () => false).then(() => 'made', e => e.say || e.message)"); ok('no other way makes such a part either', /No file was made/.test(m), m); }
    // ---- a slow net: it waits, and the file has the pattern
    await hold([]); { const f = await file(); ok('as soon as it is there, there is a file', f.files === 1, JSON.stringify(f)); { const l = await run("JSON.stringify(gfd.planNow().map(e => [e.part, !!e.late, (e.subs || []).filter(s => s.art).length]))"); ok('with the pattern in the plan', JSON.parse(l).filter(x => x[0] === 'drawer_face').length === 3 && JSON.parse(l).every(x => !x[1] && (x[0] !== 'drawer_face' || x[2])), l); } }
    // ---- a map of a place of one's own, without its heights (they stay on the device where it was made, or in the project file)
    const own = { id: 'topo', v: 1, pal: 0, seed: '0_23sfw_89c9w_3mh8_0_7r6_6nl_35_2t7_qj_0_1_t_zrnhj', knobs: { style: 'terrain', tall: 3 }, round: 'none' }; await wear(own); ok('the plan knows that the heights are missing', await late() === 3, await late()); { const f = await file(); ok('no flat fronts', f.files === 0, JSON.stringify(f)); ok('and it says what to do', /heights of the map/.test(f.says) && /load the map there/.test(f.says), f.says); }
    // ---- the plan for the printers waits as well
    await wear(fans); await run("UI.show('Print')"); await calm(1500); ok('the plan has no part without its pattern', await run("!window.StepPlan || !StepPlan.state.S || !StepPlan.state.S.raw.some(s => s.parts.some(e => e.late))"));
  } catch (e) { bad++; console.error(e.stack || e); } finally { await web.close(); }
  console.log(bad ? `${bad} of ${n} WRONG` : `too early for the pattern: ${n} checks, all right`); process.exit(bad ? 1 : 0);
})();
