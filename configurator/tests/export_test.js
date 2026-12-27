// A print file made in the page, with the engine as people have it: all parts of a cabinet with engraved marks for an H2C, saved as one 3MF, and the steps to build it after that.
//   node configurator/tests/export_test.js        (run build.sh first; needs Chrome, see chrome.js)
'use strict';
const path = require('path'), { open } = require('./chrome.js'); let bad = 0; const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } };
(async () => {
  const web = await open({ dir: path.join(__dirname, '..'), engine: 'real' });
  try {
    const { send, run, until, errors } = web.first, text = id => run(`(document.getElementById('${id}') || {}).textContent || ''`), drawn = () => until("/^Rendered/.test(document.getElementById('statustext').textContent)", 120);
    await send('Runtime.enable'); await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" });
    await send('Emulation.setDeviceMetricsOverride', { width: 1300, height: 900, deviceScaleFactor: 1, mobile: false }); await send('Page.navigate', { url: web.url });
    ok('the first picture', await until("window.gfd && document.getElementById('statustext')") && await drawn(), await text('statustext'));
    await run("(() => { window.saved = []; Host.files = { save: async f => { saved.push([f.filename, (f.blob && f.blob.size) || (f.data && (f.data.size || f.data.byteLength || f.data.length)) || 0]); } }; const s = document.getElementById('xbed'); s.value = 'h2c'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
    ok('the printer is changed', await until("gfd.state.bed === 'h2c'", 10)); await run("document.querySelector('#inkseg [data-v=engraved]').click()"); ok('the marks are engraved', await until("document.querySelector('#inkseg [data-v=engraved]').getAttribute('aria-pressed') !== 'false' && gfd.value('joint_marks') === 'engraved'", 10));
    await run("UI.show('Print'); document.getElementById('x3mf').click()"); await until("/^Export(ed| f)/.test(document.getElementById('statustext').textContent)", 240);
    const said = `${await text('statustext')} ${await text('xprog')}`, m = /(\d+) parts on (\d+) plates, (\d+) filaments, ([\d.]+) MB/.exec(said); ok('all parts are exported', /^Exported all parts/.test(said), said); ok('the file has them', m && +m[1] >= 20 && +m[2] >= 5 && +m[3] >= 2 && +m[4] > 2, said);
    ok('one file is saved', await run("saved.length === 1 && /\\.3mf$/.test(saved[0][0])"), await run('JSON.stringify(saved)'));
    await run("document.getElementById('howtoopen').click()"); ok('the steps to build it', await until('InstructionsView.state.screens >= 8', 60), await run('InstructionsView.state.screens')); ok('no errors in the page', !errors.length, errors.slice(0, 4).join('\n'));
    console.log(bad ? `export: ${bad} BAD` : `export: ${m[0]}, and the steps`);
  } catch (e) { bad++; console.error(e); } finally { await web.close(); }
  process.exit(bad ? 1 : 0);
})();
