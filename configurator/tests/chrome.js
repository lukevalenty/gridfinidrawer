// Headless Chrome for the tests and the picture makers: one place that starts it, serves the page's folder, and always ends it.
//   const { open } = require('./chrome.js'), web = await open({ dir }), page = await web.page(); await page.send('Page.navigate', { url: web.url }); await page.run('1 + 1'); await web.close();
//   engine: 'real' starts the engine as people have it; without it, what was built once is taken from a cache (enginecache.js)
//   CHROME=/path/to/chrome   SOFTWARE=1: draw without the graphics chip   LIMIT=900: seconds until a test that hangs is ended     Needs Node 22 or later (WebSocket)
// - It draws with the graphics chip where there is one. Where there is none (other machines, CI) Chrome draws in software, and one line says so.
// - It never outlives the test: Chrome ends itself when the pipe it was started with closes, and the system closes that when this process ends, however it ends (error, Ctrl+C, kill -9).
//   A folder left behind by a killed test is removed by the next one.
'use strict';
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), Cache = require('../enginecache.js'), PAGE = path.join(__dirname, '..');
const CHROME = process.env.CHROME || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', ttf: 'font/ttf', webp: 'image/webp' };
const wait = ms => new Promise(r => setTimeout(r, ms)), NAME = 'gfd-chrome-', running = new Map();
// The page's folder. The workers that run OpenSCAD come with a cache around them (enginecache.js), unless engine is 'real': pieces that were built before are there at once
const serve = (dir, engine) => new Promise(r => { const s = http.createServer((q, a) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(dir, u === '/' ? 'index.html' : u), say = (n, b = '', type = 'text/plain') => { a.writeHead(n, { 'content-type': type }); a.end(b); }, key = /^\/__engine\/([0-9a-f]{64})$/.exec(u);
  if (key && q.method === 'PUT') { const l = []; q.on('data', d => l.push(d)); q.on('end', () => { Cache.later(key[1], Buffer.concat(l)); say(200); }); return; }
  if (key) { const b = Cache.get(key[1]); say(b ? 200 : 204, b || ''); return; }
  if (engine !== 'real' && /^\/(viewworker|worker)\.js$/.test(u) && path.resolve(dir) === PAGE) { say(200, Cache.wrap(u.slice(1)), TYPES.js); return; }
  // (nor does the page build ahead what its user may want next: for one change it is some seven pieces nobody looks at in a test, and on ten workers most of the work)
  if (engine !== 'real' && u === '/render.js' && path.resolve(dir) === PAGE) { say(200, fs.readFileSync(f) + '\n;Render.likely = () => {};\n', TYPES.js); return; }
  fs.readFile(f, (e, b) => say(e ? 404 : 200, e ? '' : b, TYPES[f.split('.').pop()]));
}).listen(0, '127.0.0.1', () => r(s)); });
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const remove = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 }); } catch (_) { /* the next test removes it */ } };
function sweep() { for (const f of fs.readdirSync(os.tmpdir())) { const m = /^gfd-chrome-(\d+)-/.exec(f); if (m && !alive(+m[1])) remove(path.join(os.tmpdir(), f)); } }
const end = () => { for (const [c, profile] of running) { try { c.kill('SIGKILL'); } catch (_) { /* it has ended */ } remove(profile); } running.clear(); };
process.on('exit', end); for (const [s, n] of [['SIGINT', 2], ['SIGTERM', 15], ['SIGHUP', 1]]) process.on(s, () => { end(); process.exit(128 + n); });

async function open({ dir = null, engine = '', flags = [], quiet = false } = {}) {
  sweep(); const profile = fs.mkdtempSync(path.join(os.tmpdir(), `${NAME}${process.pid}-`)), errors = [];
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--remote-debugging-pipe', '--user-data-dir=' + profile, '--no-first-run', '--enable-unsafe-swiftshader', ...(process.env.SOFTWARE ? ['--use-angle=swiftshader'] : []), ...flags, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  running.set(chrome, profile); for (const s of chrome.stdio) if (s) s.on('error', () => {}); chrome.stdio[4].resume(); let gone = null; const over = new Promise(r => { chrome.on('exit', () => { gone = gone || 'Chrome ended'; running.delete(chrome); r(); }); chrome.on('error', e => { gone = e.message; running.delete(chrome); r(); }); });
  const limit = setTimeout(() => { console.error(`BAD  the test took longer than ${process.env.LIMIT || 900} s`); process.exit(1); }, 1000 * (process.env.LIMIT || 900)); limit.unref();
  const server = dir ? await serve(dir, engine) : null; let port;
  const close = async () => { clearTimeout(limit); if (server) { server.closeAllConnections(); server.close(); } chrome.kill('SIGKILL'); await over; remove(profile); };
  for (let t = Date.now(); !port; await wait(50)) { try { port = +fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (_) { /* not yet */ } if (!port && (gone || Date.now() - t > 60000)) { await close(); throw new Error('Chrome did not start: ' + (gone || 'no answer for 60 s')); } }
  const get = async (what, more) => (await fetch(`http://127.0.0.1:${port}/json${what}`, more)).json(); let first = true;
  // a tab: send(method, parameters), run(what the page calculates); errors in all of them are in web.errors
  async function page(name = '') {
    let t = null; if (first) for (let i = 0; i < 200 && !t; i++) { t = (await get('')).find(x => x.type === 'page'); if (!t) await wait(50); } if (!t) t = await get('/new?about:blank', { method: 'PUT' }); first = false;
    const ws = new WebSocket(t.webSocketDebuggerUrl), waiting = new Map(); let n = 0; await new Promise((r, no) => { ws.onopen = r; ws.onerror = () => no(new Error('no connection to Chrome')); });
    ws.onclose = () => { for (const [, no] of waiting.values()) no(new Error('Chrome closed the page')); waiting.clear(); };
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); if (w) w[0](d.result || {}); } else if (d.method === 'Runtime.exceptionThrown') { const e = d.params.exceptionDetails, s = (e.exception || {}).description || e.text; if (!/ResizeObserver/.test(s)) errors.push((name ? name + ': ' : '') + s); } };
    const send = (method, params = {}) => new Promise((r, no) => { if (ws.readyState !== 1) return no(new Error('Chrome closed the page')); waiting.set(++n, [r, no]); ws.send(JSON.stringify({ id: n, method, params })); });
    const run = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) errors.push(`${name ? name + ': ' : ''}${expression.slice(0, 90)}: ${(r.exceptionDetails.exception || {}).description}`); return (r.result || {}).value; };
    // waits until the page says so: true, or false after so many seconds
    const until = async (what, s = 60, every = 50) => { for (const t = Date.now(); ;) { if (await run(`!!(${what})`)) return true; if (Date.now() - t > s * 1000) return false; await wait(every); } };
    return { send, run, until, errors, close: () => ws.close() };
  }
  const web = { page, close, server, errors, profile, port, url: server ? `http://127.0.0.1:${server.address().port}/` : '' };
  const p = await page(); web.first = p; web.drawnBy = await p.run("(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g && g.getExtension('WEBGL_debug_renderer_info'); const s = g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : 'nothing'; if (g) g.getExtension('WEBGL_lose_context').loseContext(); return s; })()");
  if (!quiet && (process.env.ALL || !web.drawnBy || /swiftshader|llvmpipe|software|nothing/i.test(web.drawnBy))) console.log(`drawn by ${web.drawnBy}${/swiftshader|llvmpipe|software/i.test(web.drawnBy) ? ': no graphics chip for the tests here, so they take longer' : ''}`);
  return web;
}
module.exports = { open, serve, wait, CHROME, TYPES };
