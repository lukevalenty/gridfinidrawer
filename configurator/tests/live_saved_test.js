// What people have on their computers: live_stores.json is what the page that was live on January 1, 2027 (847fac1) had saved in a browser after somebody made two projects with it, chose printers and printed a plate.
// The page of today opens all of it, in the same words and numbers, and it is all there still after every project was opened, in each of its pages, and the page was closed.
//   node configurator/tests/live_saved_test.js [width] [height]        (run build.sh first)      CHROME=/path/to/chrome
'use strict';
const path = require('path'), { open } = require('./chrome.js'), OLD = require('./live_stores.json'), width = +process.argv[2] || 1280, height = +process.argv[3] || 800, phone = width < 701;
let bad = 0; const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${String(more).slice(0, 700)}`); } else if (process.env.ALL) console.log(`ok   ${name}`); };
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') });
  try {
    const { send, run, errors, calm: wait } = web.first, until = async (x, s = 60) => { for (let i = 0; i < s * 5; i++) { if (await run(`!!(${x})`)) return true; await wait(200); } return false; };
    await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: phone }); const S = { ...OLD.stores };
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { if (!sessionStorage.getItem('put')) { sessionStorage.setItem('put', '1'); localStorage.clear(); for (const [k, v] of Object.entries(${JSON.stringify(S)})) localStorage.setItem(k, v); } } catch (_) {}` });
    const load = async () => { await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url: web.url }); return until("window.Workspace && Workspace.on && window.HowPage && /^(Rendered|Quick|Pre-)/.test((document.getElementById('statustext') || {}).textContent || '')", 90); };
    // the same look at it as on the page of then
    const LOOK = `(() => { const one = p => ({ id: p.id, name: p.name, cols: p.cols, own: p.own, items: p.items.map(i => ({ id: i.id, no: i.no, name: i.name, labels: (i.state.params || {}).label_texts, w: (i.state.params || {}).grid_width, bins: JSON.stringify((i.state.params || {}).drawer_things || null), paint: JSON.stringify(i.state.paint || null) })) }); return { now: one(Project.now), names: [Project.now.name, ...Project.list().map(x => x.name)], list: Project.list().map(x => one(x.p)), printed: Printed.now.plates.map(x => [x.state, x.title]), printers: PrintPlan.kit.printers().map(p => p.name) }; })()`;
    const { count, ...seen } = OLD.seen, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    await load(); let now = await run(LOOK); for (const k of Object.keys(seen)) ok(`as it was saved: ${k}`, same(now[k], seen[k]), `${JSON.stringify(now[k])} WAS ${JSON.stringify(seen[k])}`);
    ok('it begins with My projects, and all of them are there', await run(`UI.tab === 'Home' && document.getElementById('pj-first').hidden && [...document.querySelectorAll('.dk-proj b')].map(b => b.textContent).join() === ${JSON.stringify(seen.names.join())}`), await run("document.getElementById('pane-Home').innerText")); ok('what was printed is known', /plate printed/.test(await run("document.querySelector('.dk-proj.lead').innerText")), await run("document.querySelector('.dk-proj.lead').innerText"));
    // spools.js is younger than this store: what was printed then is counted as taken from the spools, once, also after the page was closed
    const grams = `JSON.stringify([...Spools.now.list].filter(s => s.g > 0 || s.p).map(s => [s.c, Math.round(s.g * 10) / 10, s.p]).sort())`, were = await run(grams); ok('the grams of the plates from then are on the spools', were === JSON.stringify([['10100', 6.8, 'p1-1'], ['10101', 0.2, 'p1-1'], ['10101', 4.7, 'p2-1'], ['10104', 92.4, 'p2-1'], ['10604', 158.1, 'p1-1']]), were);
    ok('no page for a first visit', await run("!document.documentElement.classList.contains('intro-on')"));
    // each project, in each of its pages
    for (const id of [seen.now.id, ...seen.list.map(x => x.id)]) for (const t of ['Item', 'Print', 'How']) {
      await run("UI.show('Home')"); await wait(200); await run(`document.querySelector('.dk-proj[data-id="${id}"] [data-tab=${t}]').click()`); await wait(300); ok(`${t} of ${id}`, await run(`UI.tab === '${t}' && Project.now.id === '${id}'`), await run('UI.tab + Project.now.id'));
      if (t === 'Print') { ok('its plan is made', await until('PrintRoom.on && PrintRoom.day && PrintRoom.day.final && !PrintPlan.kit.writing', 300)); if (id === seen.now.id) { ok('the plates that were printed or are printing stay so', same(await run('Printed.now.plates.map(x => [x.state, x.title])'), seen.printed), JSON.stringify(await run('Printed.now.plates.map(x => [x.state, x.title])'))); ok('the same number of plates', await run('PrintRoom.day.count') === count, `${await run('PrintRoom.day.count')} WAS ${count}`); } }
      if (t === 'How') ok('its instructions are there', await until("document.getElementById('howto').open && !document.getElementById('howto').classList.contains('waiting')", 120));
    }
    await run("UI.show('Home')"); await wait(300); await run(`document.querySelector('.dk-proj[data-id="${seen.now.id}"] .dk-open').click()`); await wait(400); await load(); now = await run(LOOK);
    for (const k of Object.keys(seen)) ok(`still the same after all of it: ${k}`, same(now[k], seen[k]), `${JSON.stringify(now[k])} WAS ${JSON.stringify(seen[k])}`);
    ok('and its grams are counted once', await run(grams) === were, await run(grams));
    const gone = Object.keys(S).filter(k => !/pics/.test(k)); ok('nothing that was saved is gone', same(await run(`${JSON.stringify(gone)}.filter(k => localStorage.getItem(k) === null)`), []), JSON.stringify(await run(`${JSON.stringify(gone)}.filter(k => localStorage.getItem(k) === null)`)));
    ok('no errors in the page', !errors.length, errors.slice(0, 4).join('\n'));
  } catch (e) { bad++; console.error(e); } finally { await web.close(); }
  console.log(bad ? `projects saved by the page of January 1 (${width} x ${height}): ${bad} BAD` : `projects saved by the page of January 1 (${width} x ${height}): all there`); process.exit(bad ? 1 : 0);
})();
