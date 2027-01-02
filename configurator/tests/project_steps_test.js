// The steps against the print plan, in the page: every part that is printed comes in a step, as often as it is printed and by the same name, also what joins several cabinets. Bins show which drawer they are for.
//   node configurator/tests/project_steps_test.js        (run build.sh first; needs Chrome, see chrome.js)
'use strict';
const path = require('path'), { open, wait } = require('./chrome.js'), { IN_PAGE } = require('./no_words.js'); let bad = 0, n = 0; const ok = (name, v, more = '') => { n++; if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } };
const LINKS = {
  floor: 'name=Floor&printer=H3C&stands=floor&width=4&depth=4&feet=rubber&cabinet=Low&drawers=6&cabinet=High&drawers=4&floor_base=low&stacks=Low,High;Low,High',
  carry: 'name=Carry&printer=H2D&use=carry&width=4&depth=4&cabinet=Under&drawers=6&cabinet=Over&drawers=4&stacks=Under,Over',
  depths: 'name=Depths&printer=H2D&width=3&cabinet=Deep&depth=4&drawers=6&cabinet=Shallow&depth=3&drawers=6&stacks=Deep;Shallow',
  bins: 'printer=H3C&width=4&depth=4&bin_label_style=click&drawers=6:Screws:bin+2x2=M3:bin+2x2=M4:bin+4x2,6:More:bin+4x2=M5:bin+4x2=M5',
  simple: 'printer=H3C&width=3&depth=3&sliders=no&drawers=6:A:bin+2x2=One,6:B:bin+2x2=One',
  own: 'printer=H2D&own_drawer=200x260x60mm&bins=2*bin+2x2=Clips,fill',
};
// in the page: what the steps say (made: their parts), and what the plan says
const ASK = `${IN_PAGE}; window.ask = async all => { const V = InstructionsView, r = all ? await InstructionsTogether.make() : await (async () => { const d = Instructions.design(V.asItStands()), kit = await Instructions.build(d); return { d, kit, plan: Instructions.steps(d, kit) }; })(), P = r.plan;
  return { steps: P.steps.map(s => ({ id: s.id, title: s.title, times: s.times, parts: s.parts.map(p => [p.n, p.name]), moves: s.move.length, says: noWords.step(s, all ? null : r.d, r.kit), lost: s.move.some(m => m.pieces.some(p => !r.kit.mesh.has(p.mesh))) })), inv: P.inventory.map(p => [p.i, p.n, p.name]), plan: all ? [] : r.d.plan.map(e => [e.part, Instructions.plain(e.name), e.qty]) }; }; 1`;
(async () => {
  const web = await open({ dir: path.join(__dirname, '..') });
  try {
    const { send, run, until, errors } = web.first, got = {}; await send('Runtime.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" }); await send('Emulation.setDeviceMetricsOverride', { width: 1300, height: 900, deviceScaleFactor: 1, mobile: false });
    let page = 0; const drawn = () => until("/^Rendered/.test(document.getElementById('statustext').textContent)", 120), go = async hash => { await send('Page.navigate', { url: `${web.url}?n=${++page}#${hash}` }); return until("window.InstructionsView && document.getElementById('statustext')", 60); };
    for (const [name, link] of Object.entries(LINKS)) {
      await go(link); ok(`${name}: the link opens`, await until("document.getElementById('incoming').open", 60)); await run("document.getElementById('in-open').click()"); await wait(500); ok(`${name}: it is drawn`, await drawn()); await run(ASK); const lists = [];
      for (const id of await run('[...Project.now.cols.flat(), ...Project.now.own]')) {
        await run(`Project.activate('${id}')`); await wait(200); await drawn(); const r = await run('ask()'), at = `${name}, ${await run(`Project.call('${id}')`)}`; ok(`${at}: it has steps`, r && r.steps.length); if (!r) continue; lists.push(r);
        ok(`${at}: nothing is missing in the pictures`, !r.steps.some(s => s.lost || !s.title)); r.plan.forEach(([part, called, qty], i) => { const l = r.inv.filter(p => p[0] === i), k = l.reduce((a, p) => a + p[1], 0); ok(`${at}: ${called} is in the steps`, /^(labels|handles$|tpu_feet)/.test(part) ? k >= qty : k === qty, `planned ${qty}, in the steps ${k}`); ok(`${at}: ${called} has one name`, l.every(p => p[2] === called || p[2] === 'LABELS'), JSON.stringify(l)); });
      }
      got[name] = { lists, all: await run('InstructionsTogether.can()') ? await run('ask(true)') : null };
      if (got[name].all) {
        const job = await run('Project.job().extras.map(e => [e.part, e.qty])'), want = {}, have = {}, NAME = { sbs_key: 'JOINING KEY', sbs_tall_key: 'TALL JOINING KEY', sbs_plug: 'JOINING PLUG', floor_base: 'FLOOR BASE', base_foot: 'FLOOR BASE FOOT', base_foot_tpu: 'FLOOR BASE FOOT', base_shim: 'LEVELING SHIM' };
        for (const [p, q] of job) want[NAME[p]] = (want[NAME[p]] || 0) + q; for (const [i, q, t] of got[name].all.inv) if (i >= 0) have[t] = (have[t] || 0) + q; const same = o => JSON.stringify(Object.entries(o).sort()); ok(`${name}: what joins the cabinets is in the steps`, same(want) === same(have), `${same(have)} WANTED ${same(want)}`); ok(`${name}: nothing is missing in those pictures`, !got[name].all.steps.some(s => s.lost || !s.title));
      }
    }
    for (const [name, g] of Object.entries(got)) for (const r of [...g.lists, g.all].filter(Boolean)) for (const s of r.steps) ok(`${name}, ${s.id}: no words but names of parts`, !s.says.length, s.says.join(' | '));
    const ids = r => r.steps.map(s => s.id.replace(/@\d+$/, '')).join(' '), of = (n, i = 0) => got[n].lists[i];
    ok('two stacks on the floor', ids(got.floor.all) === 'base_feet bases base_shims half_keys base tops set tops', ids(got.floor.all)); ok('no cabinet of a project has the base in its own steps', got.floor.lists.every(r => !/base/.test(ids(r)))); ok('a carry handle is folded first', /^Fold the carry handle down/.test(got.carry.all.steps[0].title), got.carry.all.steps[0].title);
    ok('another depth: fronts level', /fronts level \(put something under/.test(got.depths.all.steps[0].title), got.depths.all.steps[0].title); ok('each drawer has its bins, and they their labels first', /drawers bin_labels bins bins/.test(ids(of('bins'))), ids(of('bins'))); ok('they are the bins of that drawer', JSON.stringify(of('bins').steps.filter(s => /^bins/.test(s.id)).map(s => s.parts.map(p => p[0]))) === '[[2],[1,1,1]]', JSON.stringify(of('bins').steps.filter(s => /^bins/.test(s.id))));
    ok('the same bins in two drawers: one step, twice', of('simple').steps.filter(s => /^bins/.test(s.id)).map(s => s.times).join() === '2', ids(of('simple'))); ok('bins for a drawer somebody has', ids(of('own')) === 'bins', ids(of('own')));
    // by hand: the list has every cabinet and the steps for all of them; the last step of a cabinet leads there; the link on paper comes back to it
    await go(LINKS.carry); await until("document.getElementById('incoming').open", 60); await run("document.getElementById('in-open').click()"); await wait(500); await drawn(); const shown = () => until("!document.getElementById('howto').classList.contains('waiting') && InstructionsView.state.screens > 0", 120);
    await run('InstructionsView.open(); 0'); await shown(); { const names = "[...document.querySelectorAll('.ht-order b')].map(o => o.textContent).join()"; await run("document.querySelector('#tree [data-key=p]').click()"); await wait(300); ok('two cabinets, and putting them together', await run(names) === 'Under,Over,Put the cabinets together', await run(names)); } await run('InstructionsView.open(); 0'); await shown(); await run('InstructionsView.show(99)'); ok('the last step leads on', await run("!!document.getElementById('ht-all')")); await run("document.getElementById('ht-all').click()"); await wait(300); await shown();
    ok('there it is', await run("document.getElementById('ht-title').textContent === 'Put the cabinets together' && InstructionsView.state.screens === 2"), await run("document.getElementById('ht-title').textContent + InstructionsView.state.screens")); const link = await run('InstructionsTogether.link()'); ok('it has a link for paper', /#(i\d+|s-[0-9A-Za-z]+-steps)$/.test(link), link);
    await go(link.split('#')[1]); await until("document.getElementById('howto').open", 60); await shown(); ok('that link opens the steps for all of them', await run("document.getElementById('ht-title').textContent === 'Put the cabinets together' && Project.now.items.length === 2 && UI.tab === 'How'"), await run("document.getElementById('ht-title').textContent"));
    ok('no errors in the page', !errors.length, errors.slice(0, 4).join('\n')); console.log(bad ? `steps and parts: ${bad} BAD` : `steps and parts: ${n} checks, all right`);
  } catch (e) { bad++; console.error(e); } finally { await web.close(); }
  process.exit(bad ? 1 : 0);
})();
