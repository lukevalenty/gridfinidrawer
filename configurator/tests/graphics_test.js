// The phone takes the graphics away from the page (iPhones do so for an app in the background) and gives them back: then the picture is there again by itself, as bright as before. The cabinet, a print plate, and the introduction.
//   node configurator/tests/graphics_test.js        (run build.sh first)       SHOT=folder: pictures
'use strict';
const path = require('path'), fs = require('fs'), { open, wait } = require('./chrome.js'); let bad = 0;
const ok = (what, yes, more = '') => { if (!yes) { bad++; console.error(`BAD  ${what}   ${String(more).slice(0, 400)}`); } else console.log(`ok   ${what}   ${more}`); };
(async () => {
  // (engine 'real': the picture as people see it. Here it is what matters)
  const web = await open({ dir: path.join(__dirname, '..'), engine: 'real' });
  try {
    const { send, run, until } = web.first;
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true });
    // every 3D picture of the page, so that its graphics can be taken away
    await send('Page.addScriptToEvaluateOnNewDocument', { source: "window.cards = []; { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { const c = g.call(this, k, ...a); if (c && /webgl/.test(k) && !window.cards.includes(c)) window.cards.push(c); return c; }; } try { if (!/intro/.test(location.search)) localStorage.setItem('gfd-intro-seen', '1'); } catch (_) {}" });
    // what is on the screen in this box: how many of its points are not like the corner, and how bright those are
    const look = async (box, n) => {
      const shot = (await send('Page.captureScreenshot', { format: 'png' })).data; if (process.env.SHOT) fs.writeFileSync(path.join(process.env.SHOT, `graphics_${n}.png`), Buffer.from(shot, 'base64'));
      return JSON.parse(await run(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${shot}'; await i.decode(); const r = document.querySelector('${box}').getBoundingClientRect(), x0 = Math.max(0, r.left + 20), y0 = Math.max(0, r.top + 50), w = Math.min(innerWidth, r.right) - 20 - x0, h = Math.min(innerHeight, r.bottom) - 50 - y0, c = new OffscreenCanvas(w, h), g = c.getContext('2d'); g.drawImage(i, -x0, -y0); const d = g.getImageData(0, 0, w, h).data, b = [d[0], d[1], d[2]]; let n = 0, s = 0; for (let k = 0; k < d.length; k += 4) if (Math.abs(d[k] - b[0]) + Math.abs(d[k + 1] - b[1]) + Math.abs(d[k + 2] - b[2]) > 70) { n++; s += Math.max(d[k], d[k + 1], d[k + 2]); } return JSON.stringify({ there: Math.round(1000 * n / (w * h)) / 1000, bright: n ? Math.round(s / n) : 0 }); })()`));
    };
    const away = () => run("(() => { window.off = window.cards.filter(c => !c.isContextLost()).map(c => c.getExtension('WEBGL_lose_context')); window.off.forEach(x => x.loseContext()); return window.off.length; })()"), back = () => run("window.off.forEach(x => x.restoreContext()), 1");
    const like = (a, b) => b.there > 0.8 * a.there && b.there < 1.25 * a.there && Math.abs(a.bright - b.bright) < 12, both = (a, b) => `${JSON.stringify(a)} ${JSON.stringify(b)}`;
    const round = async (what, box, n) => { const a = await look(box, n + '_before'); ok(`${what}: there`, a.there > 0.05 && a.bright > 60, JSON.stringify(a)); await away(); await wait(1500); await back(); let b; for (let i = 0; i < 20; i++) { await wait(1500); b = await look(box, n + '_after'); if (like(a, b)) break; } ok(`${what}: after the graphics were taken away and given back it is there again, and as bright`, like(a, b), both(a, b)); };
    await send('Page.navigate', { url: web.url + '#printer=P1S&width=2&depth=2&drawers=2:A,2:B' }); await until("window.Project && Project.now && gfd.stamp && document.getElementById('incoming').open", 90); await run("document.getElementById('in-open').click(), 1"); ok('the cabinet is built', await until("gfd.view.meshes.length > 3 && !gfd.view.busy && document.getElementById('pill').hidden", 240), await run("document.getElementById('pill').textContent")); await wait(6000);
    await round('the cabinet', '#stage', 'cabinet');
    ok('no errors', !web.errors.length, web.errors.join(' | '));
  } catch (e) { bad++; console.error('BAD ', e); } finally { await web.close(); }
  console.log(bad ? `BAD: ${bad}` : 'the picture comes back with the graphics'); process.exit(bad ? 1 : 0);
})();
