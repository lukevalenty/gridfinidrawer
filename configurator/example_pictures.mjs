// The small pictures of the examples on the Start tab: example_<id>.webp, taken from the page itself in headless Chrome. Run it by hand after a change to the examples or to how the cabinet
// looks, and look at the pictures:   node configurator/example_pictures.mjs      (run build.sh first. CHROME=/path/to/chrome; needs Node 22 or later and, for three.js, the internet)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import chrome from './tests/chrome.js';
const HERE = path.dirname(fileURLToPath(import.meta.url)), W = 216, H = 162;                                  // (three times the size on the page)
const { wait } = chrome, web = await chrome.open({ dir: HERE });
let failed = '';
// drawn as large as fits, without what is empty around it; the shadow stays. Small cabinets are drawn somewhat smaller than big ones
const TAKE = `(() => { const s = Math.pow(Math.max(...gfd.closedSize()) / 330, 0.45); gfd.picture(8, 6); const el = document.querySelector('#stage canvas'), a = document.createElement('canvas'), g = a.getContext('2d', { willReadFrequently: true }); a.width = el.width; a.height = el.height; g.drawImage(el, 0, 0);
  const d = g.getImageData(0, 0, a.width, a.height).data; let x0 = a.width, x1 = 0, y0 = a.height, y1 = 0; for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) if (d[4 * (y * a.width + x) + 3] > 70) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, f = Math.min(1, s) * Math.min(${W} / w, ${H} / h), c = document.createElement('canvas'), k = c.getContext('2d'); c.width = ${W}; c.height = ${H}; k.imageSmoothingQuality = 'high';
  k.drawImage(a, x0, y0, w, h, (${W} - w * f) / 2, (${H} - h * f) / 2, w * f, h * f); return c.toDataURL('image/webp', 0.86); })()`;
try {
  const { send, run } = web.first;
  await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" });
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 700, deviceScaleFactor: 2, mobile: false });
  const built = async () => { for (let i = 0; i < 240; i++) { await wait(500); const t = String(await run(`(document.getElementById('statustext') || {}).textContent + '|' + document.getElementById('pill').hidden`)); if (/triangles.*\|true/.test(t) && !/Pre-rendered/.test(t)) return; } throw new Error('no cabinet'); };
  await send('Page.navigate', { url: web.url }); await built();
  for (const p of JSON.parse(fs.readFileSync(path.join(HERE, 'presets.json'))).filter(p => p.example)) {
    await run(`document.getElementById('pre-${p.id}').click()`); await wait(400); await built(); await run(`document.getElementById('fit').click()`); await wait(1500);
    const b = Buffer.from(String(await run(TAKE)).split(',')[1], 'base64'), f = `example_${p.id}.webp`; if (b.subarray(8, 12).toString() !== 'WEBP') throw new Error('no picture of ' + p.id); fs.writeFileSync(path.join(HERE, f), b); console.log(f, b.length, 'bytes');
  }
} catch (e) { failed = e.message; }
await web.close(); if (failed) { console.log(failed); process.exitCode = 1; }
