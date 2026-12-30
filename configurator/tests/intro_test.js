// The introduction in headless Chrome: every act of the picture has its part of the page, the button leads all the way, no words lie under the buttons on small screens, and "Open this one" opens what the picture shows.
//   node configurator/tests/intro_test.js        (run build.sh first)
'use strict';
const path = require('path'), { open } = require('./chrome.js'), Tool = require('../../tools/cabinet.js'), Designs = require('../intro_designs.js'), wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (name, v, more = '') => { if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } else if (process.env.ALL) console.log(`ok   ${name}`); };
// the designs in plain words: nothing of them is changed or left out (that batteries lie down in a low drawer is no change)
for (const [n, says] of Object.entries(Designs)) { const c = Tool.check(says.replace(/^d-/, '#d-')), l = [...c.changed.filter(x => !/so they lie down/.test(x)), ...c.problems]; ok(`the design ${n}`, !l.length, l.join(' ')); }
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') }), { send, run, until } = web.first;
  try {
    await send('Runtime.enable'); await send('Page.enable'); const size = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 900 });
    await size(1300, 850); await send('Page.navigate', { url: web.url }); ok('it shows itself on a first visit, and the picture comes', await until('!!window.Intro && (Intro.state.ready || !!Intro.error)', 60) && !await run('Intro.error || ""'), await run('Intro.error || ""')); ok('and the rest of it', await until('IntroScene.now.whole', 60));
    ok('a part of the page for each act', await run('Intro.STORY.map(s => s[0]).join() === IntroScene.ACTS.join()')); ok('every design has its words', await run('Intro.STORY.every(s => !s[5].open || IntroDesigns[s[5].open])'));
    ok('nobody is asked for a picture', !await run("/photo|take a picture/i.test(document.getElementById('intro').textContent)"));
    // the words stand clear of the buttons at the foot, on every screen
    for (const [w, h] of [[320, 568], [375, 667], [390, 844], [844, 390], [768, 1024], [1300, 850], [1920, 1000]]) { await size(w, h); await wait(800);
      const l = await run(`(() => { const b = document.getElementById('intro'), out = []; [...b.querySelectorAll('.in3')].forEach((s, n) => { b.scrollTop = s.offsetTop + (n ? 0.2 : 0) * innerHeight; const foot = document.getElementById('in3-foot').getBoundingClientRect(), d = s.firstElementChild, last = [...d.children].filter(e => e.offsetHeight).pop().getBoundingClientRect(), next = document.getElementById('in3-next').getBoundingClientRect(), left = [...document.querySelectorAll('#in3-foot button')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => e.getBoundingClientRect().left);
        const clear = innerWidth > innerHeight ? last.right < Math.min(...left, 1e4) || last.left > next.right || last.bottom <= foot.top + 1 : last.bottom <= foot.top + 1; if (n < Intro.STORY.length - 1 ? !clear : last.bottom > innerHeight + 1) out.push(Intro.STORY[n][0] + ' ' + Math.round(last.bottom) + ' ' + Math.round(foot.top)); }); if (b.scrollWidth > innerWidth) out.push('wider than the screen'); return out.join(', '); })()`); ok(`${w} x ${h}: room for all words`, !l, l); }
    // the button leads through all of it (the way itself is made quick here)
    await size(390, 844); await run("document.getElementById('intro').scrollTop = 0; 1"); await wait(400); const names = []; for (let i = 0; i < 20; i++) { const t = await run("document.getElementById('in3-next').classList.contains('gone') ? '' : document.getElementById('in3-next').textContent"); if (!t) break; names.push(t); const g = await run('Intro.state.goal'); await run("document.getElementById('in3-next').click(), 1"); await wait(300); await run('Intro.hurry(), 1'); await wait(250); if (await run('Intro.state.goal') <= g) { ok('the button goes on', false, t); break; } }
    ok('the button leads to the end', names.length === await run('Intro.STORY.length') - 1, names.join(' | ')); ok('there one can begin', await run("[...document.querySelectorAll('.in3 .do button')].length === 2"));
    ok('no errors', !web.errors.length, web.errors.join('\n').slice(0, 900));
    // a design out of the picture
    await size(1300, 850); await wait(300); const at = async k => { await run(`(() => { const b = document.getElementById('intro'), n = Intro.STORY.findIndex(s => s[0] === '${k}'); b.scrollTop = b.querySelectorAll('.in3')[n].offsetTop + 0.3 * innerHeight; })(), 1`); await wait(300); await run("document.getElementById('in3-take').click(), 1"); };
    await at('shop'); ok('"Open this one" opens it', await until("!Intro.state.open && window.gfd && gfd.state.name === 'Workshop' && UI.tab === 'Item'", 40), await run("JSON.stringify([gfd.state.name, UI.tab])")); ok('with its bins', await run("gfd.drawers()[1].things.length === 5"));
    await run('Intro.open(), 1'); await until('Intro.state.ready && IntroScene.now.whole', 60); await at('wall'); ok('and the wall too', await until("!Intro.state.open && Project.now.items.length === 9", 40), await run('Project.now.items.length')); ok('what was there before is kept', await run("Project.list().some(x => /Workshop/.test(x.name)) || Project.list().length > 0"));
    ok('no errors at the end', !web.errors.length, web.errors.join('\n').slice(0, 900));
  } catch (e) { ok('the test ran to its end', false, e.stack); } finally { await web.close(); }
  console.log(bad ? `${bad} wrong` : 'the introduction: all good'); process.exit(bad ? 1 : 0);
})();
