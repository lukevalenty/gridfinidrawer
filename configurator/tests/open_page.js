// Opens the configurator in headless Chrome, waits for the first cabinet built by the OpenSCAD engine, and stops with an error if none comes.
//   node configurator/tests/open_page.js [picture.jpg] [preset id] [width] [height]      (preset ids: presets.json; run build.sh first)
//   CHROME=/path/to/chrome       Needs Node 22 or later (WebSocket) and, for three.js, the internet.
'use strict';
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const [,, picture, preset, width = 1440, height = 900] = process.argv, dir = path.join(__dirname, '..');
const CHROME = process.env.CHROME || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', ttf: 'font/ttf' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(dir, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); r.end(e ? '' : b); });
}).listen(0, '127.0.0.1');
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-chrome-')), errors = [];
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  let failed = '';
  try {
    let page;
    for (let i = 0; i < 60 && !page; i++) {
      await wait(250);
      try { const port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch (_) {}
    }
    if (!page) throw new Error('Chrome did not start');
    const ws = new WebSocket(page.webSocketDebuggerUrl), open = {}; let n = 0;
    await new Promise(r => { ws.onopen = r; });
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) open[d.id](d.result || {}); else if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text); };
    const send = (method, params = {}) => new Promise(r => { open[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
    const run = async expression => ((await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result || {}).value;
    await send('Runtime.enable'); await send('Page.enable');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" });      // (a first visit would show the introduction)
    await send('Emulation.setDeviceMetricsOverride', { width: +width, height: +height, deviceScaleFactor: 1, mobile: false });
    const text = async () => String(await run(`(document.getElementById('statustext') || {}).textContent || ''`));
    const built = async () => { for (let i = 0; i < 180; i++) { await wait(500); const t = await text(); if (/triangles/.test(t) && !/Pre-rendered/.test(t)) return t; if (/unavailable|Couldn’t load/.test(t)) throw new Error(t); } throw new Error('no cabinet after 90 s: ' + await text()); };
    await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
    let said = await built();
    if (preset) {
      if (!await run(`(async () => { const p = (await (await fetch('presets.json')).json()).find(x => x.id === ${JSON.stringify(preset)}); if (!p) return false; localStorage.setItem('gfd-config-v1', JSON.stringify({ v: 1, preset: p.id, use: p.use, load: p.load || 'medium', params: p.params, paint: p.paint || {} })); return true; })()`)) throw new Error('no preset ' + preset);
      await send('Page.reload'); await wait(1000); said = await built();
    }
    await wait(1500);
    if (picture) fs.writeFileSync(picture, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).data, 'base64'));
    if (errors.length) throw new Error('errors in the page:\n' + errors.join('\n'));
    console.log('page opened: ' + said);
  } catch (e) { failed = e.message; } finally {
    chrome.kill(); server.close(); await wait(500); fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
  if (failed) { console.error('PAGE TEST: ' + failed); process.exit(1); }
  process.exit(0);
})();
