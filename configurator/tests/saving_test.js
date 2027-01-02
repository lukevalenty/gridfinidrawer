// Nothing anybody made gets lost: two tabs with the same project, a tab that has another one, and links that bring a project.      node configurator/tests/saving_test.js
'use strict';
const path = require('path'), { open, wait } = require('./chrome.js'); let bad = 0;
const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'BAD '} ${what}${yes ? '' : `   ${String(more).slice(0, 400)}`}`); };
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') });
  const tab = async p => { await p.send('Runtime.enable'); await p.send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" }); p.go = async (u = '') => { await p.send('Page.bringToFront'); await p.send('Page.navigate', { url: 'about:blank' }); await p.send('Page.navigate', { url: web.url + u }); return p.until("location.protocol === 'http:' && window.Project && Project.now && gfd.stamp"); }; return p; };
  // f in the tab somebody looks at; then what the other tabs heard of it has arrived
  const say = async (p, f) => { await p.send('Page.bringToFront'); const r = await p.run(f); await wait(process.env.SOFTWARE ? 1000 : 250); return r; }, NOW = "Project.now.name + ':' + Project.now.items.map(i => i.name + ' ' + Project.facts(i.id).get('grid_width')).join('+')", LIST = `Project.list().map(x => x.name + ':' + x.p.items.map(i => i.name).join('+')).sort().join()`;
  try {
    const a = await tab(web.first); await a.go();
    const make = (p, n) => say(p, `(() => { Project.open(Project.tidy({ id: 'id-${n}', name: '${n}', at: Date.now(), items: [{ id: 'c-${n}', no: 1, name: '${n}1', state: JSON.parse(JSON.stringify(Project.now.items[0].state)) }], cols: [['c-${n}']] })); return 1; })()`), name = (p, n) => say(p, `Project.rename(Project.now.items[0].id, '${n}'), 1`);
    await make(a, 'AAA'); const b = await tab(await web.page('second tab')); await b.go(); ok('a second tab has the same project', await b.run(NOW) === 'AAA:AAA1 4', await b.run(NOW));
    // ---- the same project in both
    await say(b, "Project.change(q => { q.items.push({ ...JSON.parse(JSON.stringify(q.items[0])), id: 'c-new', no: 2, name: 'made in b' }); q.cols.push(['c-new']); }), 1"); ok('what was made in one tab is in the other', await a.run(NOW) === 'AAA:AAA1 4+made in b 4', await a.run(NOW));
    await name(a, 'made in a'); ok('and stays when that one changes something else', await b.run(NOW) === 'AAA:made in a 4+made in b 4', await b.run(NOW));
    await say(b, 'gfd.undo(), 1'); ok('Undo in one tab counts in both', await a.run(NOW) === await b.run(NOW) && /^AAA:AAA1/.test(await b.run(NOW)), `${await a.run(NOW)} / ${await b.run(NOW)}`); await say(b, 'gfd.redo(), 1'); ok('and Redo', await a.run(NOW) === 'AAA:made in a 4+made in b 4' && await b.run(NOW) === await a.run(NOW), `${await a.run(NOW)} / ${await b.run(NOW)}`);
    // (the tabs do not go on answering each other)
    const at = "localStorage.getItem('gfd-project-v1')", was = await a.run(at); await wait(400); ok('then both are still', await a.run(at) === was);
    // ---- another project in the second tab, and back to the first one
    await make(b, 'BBB'); await name(a, 'later in a'); ok('the list of the other tab has it as it is now', /AAA:later in a\+made in b/.test(await b.run(LIST)), await b.run(LIST));
    await say(b, "Project.open(Project.list().find(x => x.name === 'AAA').p), 1"); ok('and it opens like that', await b.run(NOW) === 'AAA:later in a 4+made in b 4', await b.run(NOW)); ok('the other project is there still', /BBB:BBB1/.test(await b.run(LIST)), await b.run(LIST));
    await a.go(); ok('and after the page was opened again', await a.run(NOW) === 'AAA:later in a 4+made in b 4' && /BBB:BBB1/.test(await a.run(LIST)), `${await a.run(NOW)} / ${await a.run(LIST)}`);
    // ---- a link with several cabinets brings its printer, like a link with one
    await say(b, "document.location.replace('about:blank')"); for (const [n, l] of [['one cabinet', '#printer=H2D&width=6&depth=6&drawers=8:A'], ['two', '#printer=H2D&width=6&depth=6&cabinet=A&drawers=8:A&cabinet=B']]) {
      await a.run('localStorage.clear(), 1'); await a.go(l); await a.until("document.getElementById('incoming').open", 20); await a.run("document.getElementById('in-open').click(), 1"); await wait(300); ok(`a link with ${n}: its printer is chosen`, await a.run("gfd.state.bed + gfd.state.chosen + Project.mine") === 'h2dtrueh2d', await a.run('gfd.state.bed + gfd.state.chosen + Project.mine')); }
    // ---- the browser's own Back after a link was opened: Home, and not the same question again. The steps of a printed code: the address stays as long as they are open
    for (const l of ['#printer=H2D&width=6&depth=6&drawers=8:A', '#printer=H2D&width=6&depth=6&cabinet=A&drawers=8:A&cabinet=B', 'steps']) {
      const h = l === 'steps' ? await a.run("'#d-' + ShareCode.encode(gfd.design.forLink(gfd.state, '')) + '-steps'") : l; await a.run('localStorage.clear(), 1'); await a.go('?' + l.length + h); const S = "[UI.tab, location.hash.length > 1, [...document.querySelectorAll('dialog[open]')].map(d => d.id).join()].join()";
      if (l === 'steps') { await a.until("document.getElementById('howto').open", 20); ok('the steps are open, and a reload would open them again', await a.run(S) === 'How,true,', await a.run(S)); await a.run("UI.show('Item'), 1"); } else { await a.until("document.getElementById('incoming').open", 20); await a.run("document.getElementById('in-open').click(), 1"); }
      await wait(200); ok(`${l.slice(0, 40)}: opened`, await a.run(S) === 'Item,false,', await a.run(S)); await a.run('history.back(), 1'); await wait(400); ok('Back is My projects', await a.run(S) === 'Home,false,', await a.run(S));
    }
    // ---- a whole message with the link in the middle, pasted
    await a.run('localStorage.clear(), 1'); await a.go('?paste'); await a.run("UI.show('Designs'), document.getElementById('dk-link').click(), 1");
    for (const [n, t] of [['settings', 'Here it is:\n\nhttps://example.org/#printer=H2D&width=6\n&drawers=8:Zebra\nHave fun!'], ['an ordinary link', "Look\nhttps://example.org/#d-' + ShareCode.encode({ ...gfd.design.forLink(gfd.state, ''), name: 'Zebra' }) + '\nHave fun!"]]) {
      await a.run(`(() => { const f = document.getElementById('pasted'), d = new DataTransfer(); d.setData('text/plain', '${t.replace(/\n/g, '\\n')}'); f.value = ''; f.focus(); if (f.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true }))) f.value = d.getData('text').replace(/\\n/g, ''); document.getElementById('openpasted').click(); return 1; })()`); await a.until("document.getElementById('incoming').open", 8);
      const w = await a.run("document.getElementById('incoming').open ? document.getElementById('incoming').textContent : document.getElementById('pastenote').textContent"); ok(`a pasted message with ${n} in it opens`, /Zebra/.test(w) && !/Have/.test(w), w); await a.run("document.getElementById('incoming').close(), 1");
    }
    // ---- no room: the project cannot be written, the cabinet that was changed last still can. It must not come back in the place of another one
    await a.run('localStorage.clear(), 1'); await a.go('?full#printer=H2D&width=6&cabinet=A&width=5&cabinet=B&width=3'); await a.until("document.getElementById('incoming').open", 20); await a.run("document.getElementById('in-open').click(), 1"); await wait(300);
    await a.run("(() => { let n = 100000, i = 0; while (n) try { localStorage.setItem('other' + i++, 'x'.repeat(n)); } catch (_) { n = n >> 1; } return 1; })()"); await a.run('Project.activate(Project.now.items[1].id), 1');
    await a.run("Project.change(q => { q.items.push({ ...JSON.parse(JSON.stringify(q.items[0])), id: 'c-3', no: 3, name: 'third' }); q.cols.push(['c-3']); q.active = 'c-3'; }), 1"); await a.until("/no room/.test(document.getElementById('dsay').textContent)", 10); ok('it says so when there is no room', /no room/.test(await a.run("document.getElementById('dsay').textContent")), await a.run("document.getElementById('dsay').textContent"));
    await a.go('?full'); ok('no room: both cabinets are there after that', /A 5\+B 3/.test(await a.run(NOW)), await a.run(NOW));
    // ---- a project that a newer version of this page has made: this one cannot open it, and leaves it alone
    await a.run('localStorage.clear(), 1'); await a.go('?newer'); await a.run("(() => { const o = JSON.parse(localStorage.getItem('gfd-project-v1')); o.name = 'Tomorrow'; o.items[0].state = { v: 99, params: { grid_width: 7 }, new: 'x' }; const c = JSON.stringify({ v: 99, params: { grid_width: 7 } }); addEventListener('pagehide', () => { localStorage.setItem('gfd-project-v1', JSON.stringify(o)); localStorage.setItem('gfd-config-v1', c); }); return 1; })()"); await a.go('?newer2');
    ok('a project of a newer version stays as it is', /"v":99,"params":{"grid_width":7},"new":"x"/.test(await a.run("localStorage.getItem('gfd-projects-v1')")) && /Tomorrow/.test(await a.run('Project.list().map(x => x.name).join()')), await a.run("localStorage.getItem('gfd-projects-v1')"));
    // ---- a browser that keeps nothing at all (cookies are off): the page works, and says so once there is something of one's own
    const off = await a.send('Page.addScriptToEvaluateOnNewDocument', { source: "for (const n of ['localStorage', 'sessionStorage', 'indexedDB', 'caches']) Object.defineProperty(window, n, { get() { throw new DOMException(n, 'SecurityError'); } });" });
    await a.go('?off#printer=H2D&width=6&cabinet=A&width=5&cabinet=B&width=3'); ok('without any storage the page works', await a.until("document.getElementById('incoming').open", 20), await a.run("document.getElementById('banner').textContent")); await a.run("document.getElementById('in-open').click(), 1"); await wait(300);
    ok('and says that it keeps nothing', /A 5\+B 3/.test(await a.run(NOW)) && /no room to keep/.test(await a.run("document.getElementById('dsay').textContent")), await a.run(NOW + " + document.getElementById('dsay').textContent")); await a.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: off.identifier });
    // ---- links to the page with pictures, which is gone, still open the configurator; and what a link brings is there after it was closed
    await a.go('?photo#photo'); ok('an old #photo link leads Home', await a.until("document.body.dataset.pane === 'Home' && !location.hash", 20), await a.run('document.body.dataset.pane + location.hash'));
    await a.go('?two#printer=H2D&width=6&cabinet=Left&width=5&cabinet=Right&width=3'); await a.until("document.getElementById('incoming').open", 20); await a.run("document.getElementById('in-open').click(), 1"); await wait(300);
    // ---- a file of the page does not arrive: it says so, and what was made is still there afterwards
    ok('no errors', !web.errors.length, web.errors.join('\n'));
    await a.send('Network.enable'); await a.send('Network.setBlockedURLs', { urls: ['*/project.js*'] }); await a.send('Page.navigate', { url: web.url + '?gone' }); await wait(3000);
    ok('a missing file: the page says so', await a.run("(p => !p.hidden && /could not load everything/.test(p.textContent))(document.getElementById('no3d'))"), await a.run("document.getElementById('no3d').textContent"));
    await a.send('Network.setBlockedURLs', { urls: [] }); await a.go('?back'); ok('and everything is there the next time', /Left 5\+Right 3/.test(await a.run(NOW)), await a.run(NOW));
  } catch (e) { ok('the test ran to its end', false, e.stack); } finally { await web.close(); }
  console.log(bad ? `${bad} wrong` : 'nothing gets lost'); process.exit(bad ? 1 : 0);
})();
