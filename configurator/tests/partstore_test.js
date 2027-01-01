// Finished parts stay on the device between visits (partstore.js), in headless Chrome with the engine as people have it. What is kept must be the same part, to the last bit, and whatever is odd must be built again.
//   node configurator/tests/partstore_test.js [case ...]        (run build.sh first; needs Chrome, see chrome.js)
//   cases: again (a second visit, the picture and the print file), model (another model, half a new version), damaged, full, tabs, off
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { open, TYPES } = require('./chrome.js'), DIR = path.join(__dirname, '..'), only = process.argv.slice(2);
let bad = 0; const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } else if (process.env.ALL) console.log(`ok   ${name}  ${more}`); }, rest = ms => new Promise(r => setTimeout(r, ms));
// the page's folder; other: {file: bytes => other bytes}, for a new model or a half new version at the same address
let other = {}; const server = http.createServer((q, a) => { const u = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(DIR, u), (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TYPES[u.split('.').pop()] || 'text/plain', 'cache-control': 'no-cache' }); a.end(e ? '' : other[u] ? other[u](b) : b); }); });
// in the page before its scripts: counts what the engines are asked for. Nothing is built ahead here (that has its own case in export_test.js), so what is asked for is what the picture needs
const WATCH = () => { try { localStorage.setItem('gfd-intro-seen', '1'); } catch (_) { /* off */ } addEventListener('DOMContentLoaded', () => { if (window.Render) Render.likely = () => {}; }); window.built = { unit: 0, check: 0, render: 0 }; const post = Worker.prototype.postMessage; Worker.prototype.postMessage = function (...a) { if (a[0] && a[0].type in window.built) window.built[a[0].type]++; return post.apply(this, a); }; };
// a design nobody has beforehand
const SET = { grid_width: 2, grid_depth: 3, num_drawers: 1, drawer_bin_units: [], grid_extra_thickness: 6, label_texts: ['Kept'] };
const HASH = `(async () => { const hex = async (...l) => { const s = l.reduce((a, x) => a + x.byteLength, 0), u = new Uint8Array(s); let at = 0; for (const x of l) { u.set(new Uint8Array(x.buffer, x.byteOffset, x.byteLength), at); at += x.byteLength; } return [...new Uint8Array(await crypto.subtle.digest('SHA-256', u))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16); };
  return (await Promise.all(gfd.view.meshes.map(async m => m.userData.id + ' ' + m.position.toArray() + ' ' + await hex(m.geometry.attributes.position.array, m.geometry.attributes.normal.data.array, m.geometry.index.array)))).sort().join('\\n'); })()`;
// the same for a picture that was built again: every triangle with its corners and normals to the last bit, in whatever order they come. (The engine gives the same back in one of two orders: seven
// builds in a row, two orders, the same corners. A kept part has to come back in its own order: HASH)
const BODY = `(async () => { const hex = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16), bits = a => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  return (await Promise.all(gfd.view.meshes.map(async m => { const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.index.array, c = i => [P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i)].join(), l = []; for (let i = 0; i < I.length; i += 3) { const t = [c(I[i]), c(I[i + 1]), c(I[i + 2])], k = t.indexOf(t.slice().sort()[0]); l.push([t[k], t[(k + 1) % 3], t[(k + 2) % 3]].join(' ')); } return m.userData.id + ' ' + m.position.toArray() + ' ' + await hex(l.sort().join(';')); }))).sort().join('\\n'); })()`;
const DB = f => `new Promise((yes, no) => { const r = indexedDB.open('gfd-parts'); r.onerror = () => no(r.error); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('data')) { db.close(); yes(null); return; } const t = db.transaction(['data', 'about'], 'readwrite'), data = t.objectStore('data'), about = t.objectStore('about'), all = s => new Promise(ok => { const k = s.getAllKeys(), v = s.getAll(); v.onsuccess = () => ok(k.result.map((x, i) => [x, v.result[i]])); }); let out; (${f})(data, about, all).then(x => { out = x; }); t.oncomplete = () => { db.close(); yes(out); }; t.onabort = () => { db.close(); no(t.error); }; }; })`;
const COUNT = DB("async (data, about, all) => (await all(about)).length");

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${server.address().port}/`, web = await open({ engine: 'real' });
  try {
    async function tab(first, before = '') {
      const p = first ? web.first : await web.page('tab'), { send, run, until } = p; await send('Runtime.enable'); await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${WATCH})();${before}` });
      await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 800, deviceScaleFactor: 1, mobile: false }); const drawn = () => until("window.gfd && /^Rendered/.test(document.getElementById('statustext').textContent)", 240);
      const o = { ...p, drawn, visit: async () => { await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url }); return drawn(); }, set: async s => { await run(`gfd.setMany(${JSON.stringify(s)})`); await rest(300); return drawn(); }, built: () => run('built'),
        // until nothing more is written. (7 seconds: the page first takes in the pieces that came with it, then waits until it has nothing else to do; on a busy computer that took more than 3)
        kept: async () => { let n = -1, same = 0; for (let i = 0; i < 240 && same < 28; i++) { await rest(250); const m = await run(COUNT); same = m === n && m > 0 ? same + 1 : 0; n = m; } return n; } };
      return o;
    }
    // its print file, as bytes; the page's own way to save is replaced
    const file = async t => { await t.run(`(() => { window.saved = null; Host.files = { save: async f => { const b = f.blob || new Blob([f.data]); saved = [f.filename, [...new Uint8Array(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()))].join(), b.size]; } }; gfd.setPrinter('p1s'); UI.show('Print'); })()`); await rest(400); await t.drawn(); await t.run("document.getElementById('x3mf').click()"); await t.until('window.saved', 400); return t.run('saved'); };
    const CASES = {};
    let picture = '', body = '', print = null, t = await tab(true); if (!await t.visit()) throw new Error('no picture');
    await t.run("gfd.setPrinter('p1s')"); await t.set(SET); picture = await t.run(HASH); body = await t.run(BODY); const n1 = await t.kept(), b1 = await t.built(); ok('the first visit builds and keeps', n1 > 5 && b1.unit > 5, `${n1} kept, ${JSON.stringify(b1)}`);

    CASES.again = async () => {
      await t.visit(); const b = await t.built(); ok('the second visit builds nothing for the picture', b.check === 0 && b.unit === 0, JSON.stringify(b));
      ok('the picture is the same', await t.run(HASH) === picture); print = await file(t); const c = await t.built(); ok('the print file is made', print && print[2] > 1e5 && c.render > 5, JSON.stringify([print, c]));
      const twice = await file(t), e = await t.built(); ok('again at once: nothing is built twice', twice[1] === print[1] && e.render === c.render, `${c.render} ${e.render}`); await t.kept();
      await t.visit(); const again = await file(t), d = await t.built(); ok('the same print file, byte for byte', print && again && again[1] === print[1], `${print} | ${again}`); ok('without the engine', d.render === 0, JSON.stringify(d));
    };
    CASES.model = async () => {
      const n = await t.run(COUNT), change = f => b => { const j = JSON.parse(b); f(j); return JSON.stringify(j); };
      other = { 'scad.json': change(j => { j.view += '\n// changed\n'; }) }; await t.visit(); let b = await t.built(); ok('another model: nothing old is used', b.check > 0 && b.unit > 5, JSON.stringify(b)); ok('another model: the same picture', await t.run(BODY) === body); const m = await t.kept(); ok('and it is kept beside the old one', m > n, `${n} ${m}`);
      other = { 'viewworker.js': b => b + '\n// half a new version\n' }; await t.run(DB('async (data, about) => { data.clear(); about.clear(); }')); await t.visit(); await rest(6000); ok('half a new version: nothing is kept', await t.run(COUNT) === 0, String(await t.run(COUNT)));
      other = {}; await t.visit(); await t.kept();
      await t.run(DB("async (data, about, all) => { for (const [k, v] of await all(about)) about.put({ ...v, base: 'old', at: Date.now() - 2 * 864e5 }, k); }")); await t.visit(); ok('parts of an old model go', await t.until(`(async () => (await ${DB("async (data, about, all) => (await all(about)).filter(x => x[1].base === 'old').length")}) === 0)()`, 40)); await t.visit(); await t.kept();
    };
    CASES.damaged = async () => {
      await t.run(DB("async (data, about, all) => { for (const [k, v] of await all(data)) { const u = new Uint8Array(v.bytes); u[u.length >> 1] ^= 1; data.put({ ...v, bytes: u.buffer }, k); } }")); await t.visit(); let b = await t.built(); ok('one wrong bit: built again', b.check > 0 && b.unit > 5, JSON.stringify(b)); ok('one wrong bit: the picture is right', await t.run(BODY) === body); await t.kept();
      await t.run(DB("async (data, about, all) => { const l = await all(data); l.forEach(([k], i) => data.put(l[(i + 1) % l.length][1], k)); }")); await t.visit(); b = await t.built(); ok('parts under each other’s names: built again', b.check > 0 && b.unit > 5, JSON.stringify(b)); ok('and the picture is right', await t.run(BODY) === body); await t.kept();
      await t.run(DB("async (data, about, all) => { let i = 0; for (const [k] of await all(data)) data.put([null, 7, { bytes: 'x' }, { z: 1, bytes: new ArrayBuffer(3), sum: '' }][i++ % 4], k); }")); await t.visit(); ok('rubbish in the store: the picture is right', await t.run(BODY) === body); await t.kept();
      const good = await file(t); await t.kept(); await t.run(DB("async (data, about, all) => { let i = 0; for (const [k, v] of await all(data)) if (i++ % 2) { const u = new Uint8Array(v.bytes); u[(i * 977) % u.length] ^= 16; data.put({ ...v, bytes: u.buffer }, k); } }")); await t.visit(); const again = await file(t), c = await t.built(); ok('half the kept parts damaged: the same print file', good && again && good[1] === again[1] && c.render > 0 && c.render < 28, JSON.stringify([good, again, c])); await t.kept();
    };
    CASES.full = async () => {
      await t.run(DB('async (data, about) => { data.clear(); about.clear(); }')); await t.send('Storage.overrideQuotaForOrigin', { origin: url.slice(0, -1), quotaSize: 60000 });
      await t.visit(); ok('a full store: the picture', await t.run(BODY) === body); await rest(6000); await t.set({ grid_depth: 4 }); ok('and the next one', await t.run('gfd.view.meshes.length') > 5); await t.visit(); ok('the design is saved all the same', await t.run("gfd.value('grid_depth')") === 4); ok('nothing is said about it', !await t.run("document.getElementById('bannertext').textContent"), String(await t.run("document.getElementById('bannertext').textContent")));
      await t.set({ grid_depth: 3 }); await t.send('Storage.overrideQuotaForOrigin', { origin: url.slice(0, -1) });
      await t.visit(); await t.kept(); await t.run("(() => { const s = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('full'); }; gfd.setMany({ grid_depth: 4 }); Storage.prototype.setItem = s; })()"); ok('no room for the projects: the kept parts go first', await t.until(`(async () => (await ${COUNT}) === 0)()`, 20)); await t.set({ grid_depth: 3 }); await t.visit(); await t.kept();
    };
    CASES.tabs = async () => {
      await t.run(DB('async (data, about) => { data.clear(); about.clear(); }')); const u = await tab(false); await Promise.all([t.visit(), u.visit()]); ok('two at once: the same picture', await t.run(BODY) === body && await u.run(BODY) === body); await Promise.all([t.set({ grid_width: 3 }), u.set({ grid_width: 3 })]); const both = await Promise.all([t.run(BODY), u.run(BODY)]); ok('and after a change in both', both[0] === both[1]); await t.kept();
      await t.run("new Promise(r => { const q = indexedDB.deleteDatabase('gfd-parts'); q.onsuccess = q.onerror = () => r(1); })"); await Promise.all([t.set({ grid_width: 2 }), u.set({ grid_width: 2 })]); ok('the store is cleared while both are open: they go on', await t.run(BODY) === body && await u.run(BODY) === body); u.close(); await t.visit(); await t.kept();
    };
    CASES.off = async () => {
      for (const [name, code] of [['no store at all', "Object.defineProperty(window, 'indexedDB', { value: undefined })"], ['it cannot be opened', "{ const W = Worker; window.Worker = function (f, o) { return /partstore/.test(f) ? new W(URL.createObjectURL(new Blob([`IDBFactory.prototype.open = () => { throw new Error('blocked'); }; importScripts('${f}');`])), o) : new W(f, o); }; window.Worker.prototype = W.prototype; }"], ['it never answers', "{ const W = Worker; window.Worker = function (f, o) { return /partstore/.test(f) ? new W(URL.createObjectURL(new Blob(['onmessage = () => {}'])), o) : new W(f, o); }; window.Worker.prototype = W.prototype; }"]]) {
        const u = await tab(false, code); ok(`${name}: the picture`, await u.visit() && await u.run(BODY) === body); const b = await u.built(); ok(`${name}: from the engine`, b.check > 0, JSON.stringify(b)); await u.set({ grid_width: 3 }); await u.set({ grid_width: 2 }); ok(`${name}: it goes on`, await u.run(BODY) === body); u.close();
      }
    };
    for (const [name, f] of Object.entries(CASES)) if (!only.length || only.includes(name)) await f();
    ok('no errors in the page', !web.errors.length, web.errors.slice(0, 5).join('\n')); console.log(bad ? `kept parts: ${bad} BAD` : `kept parts: the same picture and the same print file on the second visit (${only.join(', ') || 'all cases'})`);
  } catch (e) { bad++; console.error(e); } finally { await web.close(); server.closeAllConnections(); server.close(); }
  process.exit(bad ? 1 : 0);
})();
