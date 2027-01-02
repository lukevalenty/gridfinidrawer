// A theme that throws while it is drawn (a fault nobody has found yet) never stops the page: a change is shown and KEPT, the cabinet stands there plain, and one sentence says so. With a theme that fails on purpose (fault_theme.js).
//   node configurator/tests/theme_fault_test.js        (run build.sh first)     Needs Node 22 or later and, for three.js, the internet
'use strict';
const path = require('path'), { open } = require('./chrome.js'); let bad = 0, n = 0; const ok = (t, v, more = '') => { n++; if (!v) { bad++; console.error(`BAD  ${t}  ${more}`); } };
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') }); try {
    const { send, run, until, calm } = web.first; await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {} Object.defineProperty(window, 'THEME_FILES', { get: () => [...Theming.FILES, 'tests/fault_theme.js'] });" }); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    const still = () => until("window.Theming && window.gfd && gfd.engine === 'ready' && /^Rendered/.test(document.getElementById('statustext').textContent)", 180), load = async () => { await send('Page.navigate', { url: web.url }); if (!await still()) throw new Error('no cabinet'); await calm(900); };
    const see = async () => JSON.parse(await run("JSON.stringify({ drawers: gfd.value('num_drawers'), kept: JSON.parse(localStorage.getItem('gfd-config-v1')).params.num_drawers || 3, theme: (gfd.state.paint.theme || {}).id, shown: new Set(gfd.view.meshes.filter(m => /^drawer_face /.test(m.userData.id)).map(m => m.userData.id.split(' ')[1])).size, art: gfd.view.meshes.filter(m => m.material.userData.art).length, own: Paint.filament(gfd.state.paint, 'drawer_face_0', 'body', gfd.state.bed) === '10202', says: (document.querySelector('#dsay:not([hidden]) span') || {}).textContent || '' })"));
    const drawers = async k => { await run(`(() => { try { gfd.setMany({ num_drawers: ${k} }); } catch (e) { window.threw = e.message; } return 1; })()`); await calm(300); await still(); await calm(900); return see(); };
    await load(); ok('the theme that fails is in the library', await run("Theming.load().then(() => !!Theming.about('faulty'), e => e.message)") === true);
    for (const [at, name] of ['the colors of whole parts', 'a front', 'a handle', 'the heights'].entries()) {
      await run(`(() => { gfd.state.paint = { body: {}, text: {}, use: {}, piece: {}, theme: { id: 'faulty', v: 1, pal: 0, seed: 1, knobs: { at: ${at} }, relief: ${at === 3 ? 1 : 0} } }; gfd.repaint(); gfd.save(); return 1; })()`); await calm(900); const a = await see(); ok(`${name}: on three drawers the theme is there`, a.own && a.art > 0, JSON.stringify(a));
      const b = await drawers(4); ok(`${name}: a drawer more is shown`, b.drawers === 4 && b.shown === 4, JSON.stringify(b)); ok(`${name}: and kept`, b.kept === 4 && b.theme === 'faulty', JSON.stringify(b)); ok(`${name}: the cabinet stands there plain`, b.art === 0 && !b.own, JSON.stringify(b)); ok(`${name}: one sentence says so`, b.says === 'Faulty cannot be drawn on this cabinet, so it stays plain.', b.says);
      ok(`${name}: nothing was thrown at the change`, !await run('window.threw || 0'));
      if (at < 2) { await load(); const c = await see(); ok(`${name}: it is there after a reload`, c.drawers === 4 && c.shown === 4 && c.art === 0, JSON.stringify(c)); ok(`${name}: its parts can be made`, await run("gfd.makeParts(gfd.planAll().filter(e => e.part === 'drawer_face').slice(0, 1), {}, () => {}, () => false).then(m => m.meshes.length, e => e.message)") === 1); }
      const d = await drawers(3); ok(`${name}: where it can be drawn it is drawn again`, d.own && d.art > 0 && d.kept === 3, JSON.stringify(d));
    }
  } catch (e) { bad++; console.error(e.stack || e); } finally { await web.close(); }
  console.log(bad ? `${bad} of ${n} WRONG` : `a theme that fails: ${n} checks, all right`); process.exit(bad ? 1 : 0);
})();
