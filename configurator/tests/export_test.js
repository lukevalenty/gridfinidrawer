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
    // while nobody does anything the page builds what may be asked for next (render.js: likely). Then the engine is cut off: such a design comes all the same
    const set = o => run(`gfd.setMany(${JSON.stringify(o)})`), rest = ms => new Promise(r => setTimeout(r, ms)); await set({ grid_width: 5, grid_depth: 7, covered_drawers: false }); await rest(400); await drawn();
    for (let same = 0, was = -1, t = Date.now(); same < 8 && Date.now() - t < 120000;) { await rest(250); const n = await run('Render.stats.waiting ? -1 : Render.stats.units'); same = n === was && n > 0 ? same + 1 : 0; was = n; }
    await run("(() => { const post = Worker.prototype.postMessage; window.cut = 0; Worker.prototype.postMessage = function (...a) { if (a[0] && a[0].type === 'unit') { window.cut++; return; } post.apply(this, a); }; window.mend = () => { Worker.prototype.postMessage = post; }; })()");
    await set({ covered_drawers: true }); await rest(400); const ahead = await until("/^Rendered/.test(document.getElementById('statustext').textContent)", 15); ok('what comes next is built ahead', ahead, `${await text('statustext')}, ${await run('cut')} pieces asked for`); await run('mend()');
    await send('Page.reload'); await rest(500); ok('the picture again', await until("window.gfd && document.getElementById('statustext')") && await drawn());
    await run("(() => { window.saved = []; Host.files = { save: async f => { saved.push([f.filename, (f.blob && f.blob.size) || (f.data && (f.data.size || f.data.byteLength || f.data.length)) || 0]); } }; const s = document.getElementById('xbed'); s.value = 'h2c'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
    ok('the printer is changed', await until("gfd.state.bed === 'h2c'", 10)); await run("document.querySelector('#inkseg [data-v=engraved]').click()"); ok('the marks are engraved', await until("document.querySelector('#inkseg [data-v=engraved]').getAttribute('aria-pressed') !== 'false' && gfd.value('joint_marks') === 'engraved'", 10));
    await run("UI.show('Print'); document.getElementById('x3mf').click()"); await until("/^Export(ed| f)/.test(document.getElementById('statustext').textContent)", 240);
    const said = `${await text('statustext')} ${await text('xprog')}`, m = /(\d+) parts on (\d+) plates, (\d+) filaments, ([\d.]+) MB/.exec(said); ok('all parts are exported', /Exported all parts|Saved /.test(said), said);      /* (the picture may be there again already, and says so in the first line) */ ok('the file has them', m && +m[1] >= 20 && +m[2] >= 5 && +m[3] >= 2 && +m[4] > 2, said);
    ok('one file is saved', await run("saved.length === 1 && /\\.3mf$/.test(saved[0][0])"), await run('JSON.stringify(saved)'));
    await run("document.getElementById('howtoopen').click()"); ok('the steps to build it', await until('InstructionsView.state.screens >= 8', 60), await run('InstructionsView.state.screens')); ok('no errors in the page', !errors.length, errors.slice(0, 4).join('\n'));
    // every drawer's handle in its own color arrives in the file: on the fronts a body of its own, and the fold-out ones each as a part
    await run("PrintPlan.kit.addRow('h2c'); for (const p of PrintPlan.kit.printers()) if (p.bed === 'h2c') PrintPlan.kit.setUnit(p.id, { plate: 'Engineering' })");      // (another build plate lies in it)
    for (const [style, k] of [['original', 'pull'], ['flip_pull', 'handles']]) {
      await run(`InstructionsView.close && InstructionsView.close(); Host.files = { save: async f => { const u = new Uint8Array(f.blob ? await f.blob.arrayBuffer() : await new Response(f.data).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); window.file1 = btoa(s); } }; window.file1 = ''; gfd.setMany({ grid_width: 4, grid_depth: 4, num_drawers: 3, bin_units: 6, drawer_bin_units: [6, 6, 6], drawer_lock: 'none', carry_handle: false, label_holder: false, handle_style: '${style}' }); gfd.state.paint = { body: {}, text: {}, use: {}, piece: { ${k}_0: { body: '10200' }, ${k}_1: { body: '10400' }, ${k}_2: { body: '10501' } } }; gfd.repaint(); gfd.save()`); await rest(500); await drawn();
      await run("UI.show('Print'); document.getElementById('x3mf').click()"); await until('!!window.file1', 240); const f = path.join(require('os').tmpdir(), `gfd-export-${process.pid}.3mf`); require('fs').writeFileSync(f, Buffer.from(await run('window.file1'), 'base64'));
      const inside = n => require('child_process').execFileSync('unzip', ['-p', f, n], { encoding: 'utf8', maxBuffer: 1e8 }), set = JSON.parse(inside('Metadata/project_settings.config')), C = set.filament_colour, O = inside('Metadata/model_settings.config').match(/<object [\s\S]*?<\/object>/g).map(o => [...o.matchAll(/key="(name|extruder)" value="([^"]*)"/g)].map(m => m[2])); require('fs').unlinkSync(f);
      ok('the build plate that lies in this printer', set.curr_bed_type === 'Engineering Plate', set.curr_bed_type);
      const got = O.filter(o => k === 'pull' ? o.includes('Handle') : /^([\d-]+ )?DRAWER HANDLE/.test(o[0])).map(o => C[(k === 'pull' ? o[o.indexOf('Handle') + 1] : o[1]) - 1].slice(0, 7).toLowerCase()).sort().join(), want = (await run("['10200', '10400', '10501'].map(c => Filaments.get(c).hex.toLowerCase()).sort().join()")); ok(`three handles in three colors (${style})`, got === want, `${got} WANTED ${want} ${JSON.stringify(O.map(o => o[0]))}`);
    }
    // the printer's settings do not load: it says so, and there is no file without them
    await run("window.file1 = ''; { const real = window.fetch; window.fetch = (u, ...a) => /profiles\\//.test(String(u)) ? Promise.resolve(new Response('no', { status: 404 })) : real(u, ...a); } document.getElementById('x3mf').click()"); ok('no settings: it says so', await until("/did not load/.test(document.getElementById('xprog').textContent)", 240), await text('xprog')); ok('and saves nothing', !(await run('window.file1')));
    console.log(bad ? `export: ${bad} BAD` : `export: ${m[0]}, and the steps`);
  } catch (e) { bad++; console.error(e); } finally { await web.close(); }
  process.exit(bad ? 1 : 0);
})();
