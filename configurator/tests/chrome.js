// Headless Chrome for the tests and the picture makers: one place that starts it, serves the page's folder, and always ends it.
//   const { open } = require('./chrome.js'), web = await open({ dir }), page = await web.page(); await page.send('Page.navigate', { url: web.url }); await page.run('1 + 1'); await web.close();
//   engine: 'real' starts the engine as people have it; without it, what was built once is taken from a cache (enginecache.js)
//   CHROME=/path/to/chrome   SOFTWARE=1: draw without the graphics chip   LIMIT=900: seconds until a test that hangs is ended     Needs Node 22 or later (WebSocket)
//   BARS=1: scroll bars that take room, as on Windows and Linux (a Mac's lie over the page)
//   PICTURES=folder: a picture of every tab whenever a test says BAD, for the first six times
// - It draws with the graphics chip where there is one. Where there is none (other machines, CI) Chrome draws in software, and one line says so.
// - It forgets a page that a test leaves (BackForwardCache off). Otherwise it keeps the last ones for the Back button, each with all its workers, 1 GB for one that had to build its pieces: project_steps, which opens
//   seven pages, came to more than 10 GB when nothing was in the cache yet, as after every change of the model.
// - It never outlives the test: Chrome ends itself when the pipe it was started with closes, and the system closes that when this process ends, however it ends (error, Ctrl+C, kill -9).
//   A folder left behind by a killed test is removed by the next one.
'use strict';
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), Cache = require('../enginecache.js'), PAGE = path.join(__dirname, '..');
const CHROME = process.env.CHROME || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', ttf: 'font/ttf', webp: 'image/webp' };
const wait = ms => new Promise(r => setTimeout(r, ms)), NAME = 'gfd-chrome-', running = new Map();
// runs in app.js: one picture in a second is drawn, the others only put everything in its place.
function seldom() { const real = renderer.render; let t0 = -1e9; renderer.render = (s, c) => { const t = performance.now(); if (t - t0 > 1000) t0 = t; if (t - t0 < 25) return real.call(renderer, s, c); s.updateMatrixWorld(); if (!c.parent) c.updateMatrixWorld(); }; }
const COARSE = { '/app.js': [['new THREE.WebGLRenderer({ antialias: true,', 'new THREE.WebGLRenderer({ antialias: false,'], ['renderer.setPixelRatio(Math.min(devicePixelRatio, 2));', `renderer.setPixelRatio(0.25); (${seldom})();`], ['renderer.shadowMap.enabled = true;', 'renderer.shadowMap.enabled = false;']],
  '/platepics.js': [['new T.WebGLRenderer({ antialias: true,', 'new T.WebGLRenderer({ antialias: false,'], ['R.shadowMap.enabled = true;', 'R.shadowMap.enabled = false;']], '/intro.js': [['ratio = Math.min(devicePixelRatio || 1, 2)', 'ratio = 0.25']],
  '/intro_scene.js': [['antialias: true, alpha: true', 'antialias: false, alpha: true'], ['const SM = touch ? 1536 : 2560;', 'const SM = 256;'], ['fine ? 72 : touch ? 10 : 18;', '2;'], ['fine ? 48 : touch ? 8 : 13;', '2;']] };
// The page's folder. The workers that run OpenSCAD come with a cache around them (enginecache.js), unless engine is 'real': pieces that were built before are there at once
const serve = (dir, engine) => new Promise(r => { const s = http.createServer((q, a) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(dir, u === '/' ? 'index.html' : u), say = (n, b = '', type = 'text/plain') => { a.writeHead(n, { 'content-type': type }); a.end(b); }, key = /^\/__engine\/([0-9a-f]{64})$/.exec(u);
  if (key && q.method === 'PUT') { const l = []; q.on('data', d => l.push(d)); q.on('end', () => { Cache.later(key[1], Buffer.concat(l)); say(200); }); return; }
  if (key) { const b = Cache.get(key[1]); say(b ? 200 : 204, b || ''); return; }
  if (engine !== 'real' && /^\/(viewworker|worker)\.js$/.test(u) && path.resolve(dir) === PAGE) { say(200, Cache.wrap(u.slice(1)), TYPES.js); return; }
  // (nor does the page build ahead what its user may want next: for one change it is some seven pieces nobody looks at in a test, and on ten workers most of the work)
  if (engine !== 'real' && u === '/render.js' && path.resolve(dir) === PAGE) { say(200, fs.readFileSync(f) + '\n;Render.likely = () => {};\n', TYPES.js); return; }
  // (its big store of ready pieces, unpacked for every page that opens, is not needed either: they come from the cache)
  if (engine !== 'real' && u === '/units_more.json' && path.resolve(dir) === PAGE) { say(200, '{"built":' + JSON.stringify(JSON.parse(fs.readFileSync(path.join(dir, 'units.json'))).built) + ',"units":[]}', TYPES.json); return; }
  // (drawing in software takes most of the time of a test, and nobody looks at the picture: a quarter of the points in each direction, no smooth edges, no shadows, and one picture in a second. Where things are stays the same)
  if (engine !== 'real' && process.env.SOFTWARE && COARSE[u] && path.resolve(dir) === PAGE) { let t = fs.readFileSync(f, 'utf8'); for (const [a, b] of COARSE[u]) { if (!t.includes(a)) console.log(`(chrome.js: ${u} has no longer ${a}, so it is drawn as finely as for people, which takes long)`); t = t.replace(a, () => b); } say(200, t, TYPES.js); return; }
  fs.readFile(f, (e, b) => say(e ? 404 : 200, e ? '' : b, TYPES[f.split('.').pop()]));
}).listen(0, '127.0.0.1', () => r(s)); });
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const remove = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 }); } catch (_) { /* the next test removes it */ } };
function sweep() { for (const f of fs.readdirSync(os.tmpdir())) { const m = /^gfd-chrome-(\d+)-/.exec(f); if (m && !alive(+m[1])) remove(path.join(os.tmpdir(), f)); } }
const end = () => { for (const [c, profile] of running) { try { c.kill('SIGKILL'); } catch (_) { /* it has ended */ } remove(profile); } running.clear(); };
process.on('exit', end); for (const [s, n] of [['SIGINT', 2], ['SIGTERM', 15], ['SIGHUP', 1]]) process.on(s, () => { end(); process.exit(128 + n); });
// what the page looks like when something is wrong: a test tells it by console.error. close() waits for the pictures
const tabs = new Map(), taken = []; let times = 0;
if (process.env.PICTURES) { const say = console.error; console.error = (...a) => { say(...a); if (!(a[0] instanceof Error || /^(BAD|ERRORS|PAGE TEST)/.test(a[0])) || ++times > 6) return;
  const name = [path.basename(process.argv[1], '.js'), ...process.argv.slice(2), times].join('-').replace(/[^\w-]/g, '_'); let n = 0;
  for (const send of tabs.values()) { const f = path.join(process.env.PICTURES, `${name}${n++ ? '-tab' + n : ''}.jpg`); taken.push(send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }).then(r => { fs.mkdirSync(process.env.PICTURES, { recursive: true }); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); }).catch(() => { /* the page is gone */ })); } }; }

// In the page, before anything else: knows what is still to come there (timers, frames, fetches, answers of workers, animations). calm(ms): waits as long as something is to come within ms, and ms at the most,
// (partstore.js gives no answer to what it is only to keep; planner.js says how far it is until it is done, and nothing any more when it is stopped or gets another job)
// counted in turns of the page itself: on a busy computer the turns are longer, so it waits longer. With nothing to come it returns at once
// more: where the picture is drawn in software, a movement may have hardly begun by then. So long, in ms, it goes on waiting for what has begun: an animation, a frame, an answer. Not while a finger is down: that would make a long press of a tap
function watch(more) {
  const real = setTimeout, clear = clearTimeout, frame = requestAnimationFrame, noFrame = cancelAnimationFrame, now = performance.now.bind(performance), timers = new Map(), frames = new Set(); let open = 0, held = false, free = 0;
  // (how long a finger or the mouse stays down is real time, and so is the time between two taps on the picture: two quick ones are a double tap; a menu that has just come takes none for 0.3 s)
  addEventListener('pointerdown', () => { held = true; }, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { held = false; free = now() + (e.target instanceof HTMLCanvasElement ? 400 : 310); }, true);
  addEventListener('scroll', () => { free = Math.max(free, now() + 100); }, true);      // (also a list that glides to its place)
  window.setTimeout = (f, ms = 0, ...a) => { const id = real(() => { timers.delete(id); if (typeof f === 'function') f(...a); else (0, eval)(f); }, ms); timers.set(id, now() + (+ms || 0)); return id; };
  window.clearTimeout = id => { timers.delete(id); clear(id); }; const later = new Map(); let last = 0;
  // (and there a movement has some ten pictures in a second, not sixty: they take most of the time of a test)
  window.requestAnimationFrame = f => { const id = more ? --last : frame(t => { frames.delete(id); f(t); }); if (more) later.set(id, [real(() => { later.get(id)[1] = frame(t => { later.delete(id); frames.delete(id); f(t); }); }, 80), 0]); frames.add(id); return id; };
  window.cancelAnimationFrame = id => { frames.delete(id); if (!more) { noFrame(id); return; } const l = later.get(id); if (l) { clear(l[0]); noFrame(l[1]); later.delete(id); } };
  const get = window.fetch; window.fetch = (...a) => { open++; const p = get(...a), done = () => { open--; }; p.then(done, done); return p; };
  const W = window.Worker; window.Worker = class extends W { constructor(...a) { super(...a); this.asked = 0; this.jobs = new Set(); this.addEventListener('message', e => { const m = e.data || {}; if (this.jobs.has(m.id)) { if (m.done !== undefined || m.error) this.over(m.id); } else if (this.asked) { this.asked--; open--; } }); }
    over(id) { if (this.jobs.delete(id)) open--; }
    postMessage(...a) { super.postMessage(...a); const m = a[0] || {}; if (/^(start|put|yield)$/.test(m.type) || m.take) return; if (m.stop) { this.over(m.stop); return; } if (m.kind && m.id && !m.type) { for (const j of this.jobs) this.over(j); this.jobs.add(m.id); } else this.asked++; open++; } terminate() { open -= this.asked + this.jobs.size; this.asked = 0; this.jobs.clear(); super.terminate(); } };
  const moving = () => document.getAnimations().some(a => a.playState === 'running' && a.effect && Number.isFinite(a.effect.getComputedTiming().endTime));
  window.calm = ms => new Promise(done => { const end = now() + ms; let turns = 0, still = 0; const go = () => { turns++; still = !held && now() > free && open <= 0 && !frames.size && !moving() && ![...timers.values()].some(t => t <= end) ? still + 1 : 0; if (still > 2 || turns * 16 >= ms && (held || now() > end + more || open <= 0 && !frames.size && !moving())) { if (more && !held) shown(() => done('calm')); else done('calm'); } else real(go, 16); }; real(go, 0); });
  // (some events, like that of a closed dialog, come with the next picture, which takes long there. A page in the background has none)
  const shown = f => { let over = false; const go = () => { if (!over) { over = true; real(f, 0); } }; frame(() => frame(go)); real(go, 700); };
  window.calm.left = () => JSON.stringify({ answers: open, frames: frames.size, moving: moving(), timers: [...timers.values()].map(t => Math.round(t - now())) });      // (what it waits for, to find out why a test takes long)
}
// (a computer without a mouse, as GitHub's, has pages lay out their buttons for no pointer at all. A test that is a phone says so itself)
const MOUSE = process.platform === 'linux' ? ['--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2'] : [];
const bars = () => addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '*{scrollbar-width:auto!important}::-webkit-scrollbar{width:11px;height:11px;background:#eee}::-webkit-scrollbar-thumb{background:#888}'; document.head.append(s); });
async function open({ dir = null, engine = '', flags = [], quiet = false } = {}) {
  sweep(); const profile = fs.mkdtempSync(path.join(os.tmpdir(), `${NAME}${process.pid}-`)), errors = [];
  const chrome = spawn(CHROME, ['--headless=new', '--use-mock-keychain', '--password-store=basic', '--remote-debugging-port=0', '--remote-debugging-pipe', '--user-data-dir=' + profile, '--no-first-run', '--enable-unsafe-swiftshader', '--disable-features=BackForwardCache', ...(process.env.SOFTWARE ? ['--use-angle=swiftshader'] : []), ...MOUSE, ...flags, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  running.set(chrome, profile); for (const s of chrome.stdio) if (s) s.on('error', () => {}); chrome.stdio[4].resume(); let gone = null; const over = new Promise(r => { chrome.on('exit', () => { gone = gone || 'Chrome ended'; running.delete(chrome); r(); }); chrome.on('error', e => { gone = e.message; running.delete(chrome); r(); }); });
  const limit = setTimeout(() => { console.error(`BAD  the test took longer than ${process.env.LIMIT || 900} s`); process.exit(1); }, 1000 * (process.env.LIMIT || 900)); limit.unref();
  const server = dir ? await serve(dir, engine) : null; let port;
  const close = async () => { await Promise.race([Promise.all(taken), wait(10000)]); clearTimeout(limit); if (server) { server.closeAllConnections(); server.close(); } chrome.kill('SIGKILL'); await over; remove(profile); };
  for (let t = Date.now(); !port; await wait(50)) { try { port = +fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (_) { /* not yet */ } if (!port && (gone || Date.now() - t > 60000)) { await close(); throw new Error('Chrome did not start: ' + (gone || 'no answer for 60 s')); } }
  const get = async (what, more) => (await fetch(`http://127.0.0.1:${port}/json${what}`, more)).json(); let first = true;
  // a tab: send(method, parameters), run(what the page calculates); errors in all of them are in web.errors
  async function page(name = '') {
    let t = null; if (first) for (let i = 0; i < 200 && !t; i++) { t = (await get('')).find(x => x.type === 'page'); if (!t) await wait(50); } if (!t) t = await get('/new?about:blank', { method: 'PUT' }); first = false;
    const ws = new WebSocket(t.webSocketDebuggerUrl), waiting = new Map(); let n = 0; await new Promise((r, no) => { ws.onopen = r; ws.onerror = () => no(new Error('no connection to Chrome')); });
    ws.onclose = () => { tabs.delete(ws); for (const [, no] of waiting.values()) no(new Error('Chrome closed the page')); waiting.clear(); };
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); if (w) w[0](d.result || {}); } else if (d.method === 'Runtime.exceptionThrown') { const e = d.params.exceptionDetails, s = (e.exception || {}).description || e.text; if (!/ResizeObserver/.test(s)) errors.push((name ? name + ': ' : '') + s); } };
    const send = (method, params = {}) => new Promise((r, no) => { if (ws.readyState !== 1) return no(new Error('Chrome closed the page')); waiting.set(++n, [r, no]); ws.send(JSON.stringify({ id: n, method, params })); });
    const run = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) errors.push(`${name ? name + ': ' : ''}${expression.slice(0, 90)}: ${(r.exceptionDetails.exception || {}).description}`); return (r.result || {}).value; };
    // waits until the page says so: true, or false after so many seconds
    const until = async (what, s = 60, every = 50) => { for (const t = Date.now(); ;) { if (await run(`!!(${what})`)) return true; if (Date.now() - t > s * 1000) return false; await wait(every); } };
    // as long as something is still to come in the page within ms, and ms at the most
    await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${watch})(${process.env.SOFTWARE ? 10000 : 0});${process.env.BARS ? `(${bars})();` : ''}` });
    const calm = async ms => { const t = Date.now(), r = await send('Runtime.evaluate', { expression: `window.calm ? calm(${ms}) : ''`, returnByValue: true, awaitPromise: true }); if ((r.result || {}).value !== 'calm') await wait(Math.max(0, ms - (Date.now() - t))); };
    tabs.set(ws, send); return { send, run, until, calm, errors, close: () => { tabs.delete(ws); ws.close(); } };
  }
  const web = { page, close, server, errors, profile, port, url: server ? `http://127.0.0.1:${server.address().port}/` : '' };
  const p = await page(); web.first = p; web.drawnBy = await p.run("(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g && g.getExtension('WEBGL_debug_renderer_info'); const s = g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : 'nothing'; if (g) g.getExtension('WEBGL_lose_context').loseContext(); return s; })()");
  if (!quiet && (process.env.ALL || !web.drawnBy || /swiftshader|llvmpipe|software|nothing/i.test(web.drawnBy))) console.log(`drawn by ${web.drawnBy}${/swiftshader|llvmpipe|software/i.test(web.drawnBy) ? ': no graphics chip for the tests here, so they take longer' : ''}`);
  return web;
}
module.exports = { open, serve, wait, CHROME, TYPES };
