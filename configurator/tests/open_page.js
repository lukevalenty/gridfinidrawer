// Opens the configurator in headless Chrome, waits for the first cabinet built by the OpenSCAD engine, and stops with an error if none comes. Then it opens links by the newest rules, which the page has to load first.
//   node configurator/tests/open_page.js [picture.jpg] [preset id] [width] [height]      (preset ids: presets.json; run build.sh first)
//   CHROME=/path/to/chrome       Needs Node 22 or later (WebSocket) and, for three.js, the internet.
'use strict';
const fs = require('fs'), path = require('path'), { open, wait } = require('./chrome.js');
const [,, picture, preset, width = 1440, height = 900] = process.argv, dir = path.join(__dirname, '..');
(async () => {
  const web = await open({ dir, engine: 'real' }), { send, run, errors } = web.first; let failed = '';
  try {
    await send('Runtime.enable'); await send('Page.enable');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" });      // (a first visit would show the introduction)
    await send('Emulation.setDeviceMetricsOverride', { width: +width, height: +height, deviceScaleFactor: 1, mobile: false });
    const text = async () => String(await run(`(document.getElementById('statustext') || {}).textContent || ''`));
    const built = async () => { for (let i = 0; i < 180; i++) { await wait(500); const t = await text(); if (/triangles/.test(t) && !/Pre-rendered/.test(t)) return t; if (/unavailable|Couldn’t load/.test(t)) throw new Error(t); } throw new Error('no cabinet after 90 s: ' + await text()); };
    await send('Page.navigate', { url: web.url });
    let said = await built();
    if (preset) {
      if (!await run(`(async () => { const p = (await (await fetch('presets.json')).json()).find(x => x.id === ${JSON.stringify(preset)}); if (!p) return false; localStorage.setItem('gfd-config-v1', JSON.stringify({ v: 1, preset: p.id, use: p.use, load: p.load || 'medium', params: p.params, paint: p.paint || {} })); return true; })()`)) throw new Error('no preset ' + preset);
      await send('Page.reload'); await wait(1000); said = await built();
    }
    await wait(1500);
    // (the code on the back, which is usual, needs the rules below. A cabinet with only the address there does not)
    await run(`localStorage.setItem('gfd-config-v1', JSON.stringify({ v: 1, defaults: ShareCode.DEFAULTS.length - 1, use: 'workshop', load: 'medium', params: { back_code: 'link' } })), localStorage.removeItem('gfd-project-v1'), 0`); await send('Page.reload'); await wait(1000); await built(); await wait(1500);
    // the newest rules for links (linkmodel.js: load): not there at first; without them a clear word; with them links open, and what goes out is as short as here
    const L = require('../linkmodel.js'), S = require('../sharecode.js'), last = L.EPOCHS.length - 1, lists = require('./link_designs.json'), set = lists.sets[1], of = c => S.decode(c), ask = async (hash, want) => {
      // (closing the question before takes its link out of the address. Only then is the same link a new one)
      await run(`document.getElementById('incoming').close(), document.getElementById('olderbox').close()`); for (let i = 0; i < 80 && await run('!!location.hash'); i++) await wait(250); await wait(300); await run(`(location.hash = ${JSON.stringify(hash)}, 0)`);
      let t = ''; for (let i = 0; i < 100; i++) { await wait(250); t = String(await run(`['incoming', 'olderbox'].some(i => document.getElementById(i).open) ? ['in-title', 'in-name', 'in-size', 'ol-title'].map(i => document.getElementById(i)).filter(e => e && e.offsetHeight).map(e => e.textContent).join(' / ') : ''`)); if (t.includes(want)) return; }
      throw new Error(`the link ${hash.slice(0, 30)}... says “${t}”, not “${want}”. ${await run("JSON.stringify([location.hash.slice(0, 20), !!window.LinkRefs, !!window.LinkWords, performance.getEntriesByType('resource').filter(r => /link(words|refs)/.test(r.name)).map(r => [r.name.split('/').pop(), Math.round(r.startTime), Math.round(r.duration), r.responseStatus]), Math.round(performance.now())])")}`); };
    // (these links are of an older design: the page shows their name with the question what one needs, spare.js)
    const one = L.encode(of(lists.opened[0]), last), all = L.encodeSet({ ...set, cabs: set.cabs.map(of) }, last), named = L.encode({ ...of(lists.opened[1]), name: 'Zebra box' }, last);
    if (await run('!!window.LinkRefs || !!window.LinkWords')) throw new Error('the newest rules for links were loaded before a link needed them');
    await send('Network.enable'); await send('Network.setBlockedURLs', { urls: ['*linkwords.js*'] }); await ask('#d-' + named, 'did not load'); await send('Network.setBlockedURLs', { urls: [] });
    await ask('#d-' + named, 'Zebra box'); await ask('#s-' + all, set.name); await ask('#' + L.toDigits(all), set.name); await ask('#s-' + all.slice(0, -1), 'cut off');
    const binned = require('./short_links.json').filter(x => x.opens.design && /drawer_things/.test(JSON.stringify(x.opens))).pop(); await ask('#d-' + L.encode({ ...binned.opens.design, name: 'Zebra bins' }, last), 'Zebra bins'); await ask('#printer=H2D&width=5&depth=6&name=Zebra+words&drawers=8:Kitchen:cutlery:fill', 'Zebra words');
    if (await run(`ShareCode.encode(ShareCode.decode(${JSON.stringify(one)}))`) !== S.encode(of(lists.opened[0]))) throw new Error('the page writes another link than node');
    await run(`document.getElementById('incoming').close()`);
    if (picture) fs.writeFileSync(picture, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).data, 'base64'));
    // the QR code on the back holds the shortest link: a page that has just opened gets the rules for it by itself, and the back is built once, with the code that stays
    await run('localStorage.clear()'); await send('Page.navigate', { url: web.url + '?back' }); await built();
    const back = await run('!!(window.LinkRefs && window.LinkWords)'), backs = await run("[...Render.units.values()].filter(e => e.unit === 'back_code' && e.set.back_code_rows && e.set.back_code_rows !== gfd.params.find(p => p.name === 'grid_unit') && JSON.stringify(e.set).includes(JSON.stringify(gfd.onBack().back_code_rows[0][0]).slice(1, -1))).length"); if (backs !== 1) throw new Error(`the back with the code was built ${backs} times`);
    const [design, rows] = JSON.parse(await run(`JSON.stringify([ShareCode.encode({ ...gfd.design.forLink({ ...gfd.state, name: '' }, '') }), gfd.onBack().back_code_rows])`) || '[]'), short = S.encode(S.decode(design));
    const want = require('../qr.js').make(require('../backcode.js').HOME + '#' + L.toDigits(short), 'M').map(r => r.map(Number).join(''));
    if (!back || (S.decode(short).params.back_code || 'code') !== 'code' || JSON.stringify(rows && rows[0]) !== JSON.stringify(want) || short.length > S.encode(S.decode(design), 0).length) throw new Error('the code on the back is not the shortest link');
    if (errors.length) throw new Error('errors in the page:\n' + errors.join('\n'));
    console.log('page opened: ' + said + '; links by the newest rules open');
  } catch (e) { failed = e.message; console.error('PAGE TEST: ' + failed); } finally {
    await web.close();
  }
  process.exit(failed ? 1 : 0);
})();
