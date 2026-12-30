// "Report a problem": opens a new issue on GitHub with the steps to get to the same place already written. The person reads it there, adds
// what happened, and sends it. This page sends nothing. In the report: the design (its link, with the words on the labels), what was pressed
// last, errors, the browser and the screen. Never: the design's name, who made it, saved designs, the lists of printers and spools, file paths.
// Loaded first, so that it also hears errors while the page loads. Report.compose() runs in node too (tests/report_test.js).
(function (root) {
'use strict';
const REPO = 'https://github.com/lukevalenty/gridfinidrawer', MOST = 7800;       // GitHub takes addresses of about 8000 characters
const node = typeof module !== 'undefined' && module.exports, cut = (t, n) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
// errors can name files on this computer, addresses with a design in them, and mail addresses
const clean = t => String(t).replace(/\bfile:\/\/[^\s)'"]+/g, m => m.split('/').pop()).replace(/(?:[A-Za-z]:\\Users\\|\/(?:Users|home|private|var)\/)[^\n)'":]*/g, m => m.split(/[\\/]/).pop())
  .replace(/https?:\/\/[^\s)'"]+/g, m => m.replace(/[?#].*?(?=(:\d+)*$)/, '').replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(:\d+)?\//, '')).replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '(mail address)').replace(/`{3,}/g, "'''").replace(/[\u0000-\u0008\u000b-\u001f]/g, '');

// ---------------------------------------------------------------- the text
// f: { at: 'Print', link, linkGone, printer, steps: [what to press after opening the link], trail: [pressed last], about: [the design in words], changed: ['label: value'], experimental: [names], tech: [['Page version', '...']], errors: [text] }
function body(f, n) {
  const list = (a, most, more) => a.slice(0, most).map(x => `- ${x}`).concat(a.length > most ? [`- ${more(a.length - most)}`] : []).join('\n'), out = [];
  out.push('## What happened\n\n<!-- Write it here. A picture helps: drag it into this box. -->\n\n\n## What did you expect?\n\n\n');
  const go = [f.link && n.link ? `Open this design: ${f.link}` : f.link ? 'Open the design. Its link did not fit here: press **Share** on the page, then **Copy**, and paste it here:' : 'Open the page.',
    ...(f.link && n.link ? ['If the page asks, press **Open**.'] : []), ...f.steps];
  out.push(`## Steps to reproduce\n\n${go.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n`);
  if (f.trail.length && n.trail) out.push(`Pressed last, the newest at the end: ${f.trail.slice(-n.trail).join(' → ')}\n`);
  if (f.errors.length && n.errors) out.push(`## Errors on the page\n\n\`\`\`\n${f.errors.slice(-n.errors).map(e => cut(e, n.error)).join('\n')}\n\`\`\`\n`);
  if (f.about.length) out.push(`## The design\n\n${list(f.about, n.about, k => `and ${k} more drawers`)}\n`);
  if (f.changed.length && n.changed) out.push(`Settings that are not at their usual value:\n\n${list(f.changed.map(x => cut(x, 120)), n.changed, k => `and ${k} more; the link has them all`)}\n`);
  out.push(`Experimental features in use: ${!f.experimental.length ? 'none' : f.experimental.slice(0, n.names || 99).join('; ') + (n.names && f.experimental.length > n.names ? `; and ${f.experimental.length - n.names} more` : '')}\n`);
  out.push(`## Page and device\n\n${f.tech.map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n`);
  return out.join('\n');
}
const FULL = { link: true, trail: 10, errors: 6, error: 1200, about: 40, changed: 60 };
// what goes first when the address would be too long: old errors and long lists; the link to the design goes last
const LESS = [FULL, { ...FULL, errors: 3, error: 500 }, { ...FULL, errors: 2, error: 300, changed: 25, about: 20 }, { ...FULL, trail: 6, errors: 1, error: 240, changed: 12, about: 12 }, { ...FULL, trail: 4, errors: 1, error: 160, changed: 5, about: 6 }, { link: true, trail: 0, errors: 1, error: 120, about: 3, changed: 0 }, { link: true, trail: 0, errors: 1, error: 120, about: 2, changed: 0, names: 5 }, { link: false, trail: 4, errors: 1, error: 240, changed: 12, about: 12 }, { link: false, trail: 0, errors: 1, error: 120, changed: 0, about: 2 }];
function compose(f) {
  const title = cut(f.title, 110), url = b => `${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(b)}`;
  const full = body(f, FULL); let i = 0, u = url(full);
  while (u.length > MOST && ++i < LESS.length) u = url(body(f, LESS[i]));
  return { title, text: full, url: u, shortened: i };
}
if (node) { module.exports = { compose, clean, MOST, REPO }; return; }

// ---------------------------------------------------------------- listening from the start: errors, and what was pressed (only names that stand on the page itself, never what a person typed)
const errors = [], trail = [], t0 = Date.now();
function heard(text) { text = clean(text).trim(); if (!text || /^cancelled\b/.test(text) || errors.some(e => e.endsWith(text))) return; errors.push(`${Math.round((Date.now() - t0) / 1000)} s: ${text}`); if (errors.length > 12) errors.shift(); }
const said = e => e && e.message ? `${e.message}${e.stack ? '\n' + String(e.stack).split('\n').filter(l => !l.includes(e.message)).slice(0, 4).join('\n') : ''}` : String(e);
// (that a size changed while sizes were being read is a notice of the browser, not a mistake)
// a file of the page itself did not arrive: the rest cannot work, and an empty page would not say why
const missing = () => { const p = document.getElementById('no3d'); if (p) { p.textContent = 'This page could not load everything it needs. Check your connection, then load it again.'; p.hidden = false; } };
addEventListener('error', e => { if (/^ResizeObserver loop/.test(e.message || '')) return; const t = e.target; if (t && t !== root && (t.src || t.href)) { heard(`Could not load ${t.src || t.href}`); if (t.tagName === 'SCRIPT' && document.readyState === 'loading') missing(); } else heard(e.error ? said(e.error) : `${e.message} (${e.filename}:${e.lineno})`); }, true);
addEventListener('unhandledrejection', e => heard(said(e.reason)));
{ const was = console.error; console.error = (...a) => { const e = a.find(x => x instanceof Error); if (e) heard(said(e)); was.apply(console, a); }; }
const GROUPS = { usecards: 'What is it for', loadcards: 'What goes in each drawer', presets: 'Example', inkseg: 'Part names', useinkseg: 'Lever and lock symbols', bkinds: 'Bottom', lanekinds: 'Lanes', slidecards: 'How it slides', buildseg: 'How a simple drawer is made', handlecards: 'Drawer handle', feetseg: 'Feet', whatseg: 'What to print', 's-width': 'Width', 's-depth': 'Depth' };
const NAMES = 'undo redo designs xall lone fit adddrawer addthin samesize moreprinters oneprinter several bitbybit x3mf xcancel howtoopen xstl xcopy dk-new dk-link fromfile share it-all bannerundo ht-again ht-back ht-next ht-pdf in-open in-build home goon go-photo go-own go-bins go-designs go-measure go-intro go-all fitprinter ph-claude ph-chatgpt ph-code ph-take ph-go ph-copy ph-long'.split(' ');
function pressed(e) {
  const b = e.target.closest && e.target.closest('button,label.bool'); if (!b) return; let t = '';
  const g = Object.keys(GROUPS).find(id => b.closest('#' + id)), word = () => { const c = (b.querySelector('b') || b).cloneNode(true); for (const x of c.querySelectorAll('small,svg')) x.remove(); return c.textContent.replace(/\s+/g, ' ').trim(); };
  if (g) t = `${GROUPS[g]}: ${word()}`; else if (NAMES.includes(b.id)) t = word() || b.getAttribute('aria-label'); else if (/^t-/.test(b.id)) t = `The ${word()} button in the bar`; else if (b.closest('#it-do')) t = `With the ${attempt(() => root.Workspace.sel.type, '').replace('cab', 'cabinet')}: ${word()}`; else if (b.closest('[id^=sec-drawer],#it-every') && !b.closest('#binplan')) { const l = b.matches('label'); if (l && !e.target.matches('input')) return; t = `Settings of a drawer: ${l ? b.querySelector('.t').firstChild.textContent : word()}`; } else if (b.closest('#dsay')) t = 'Undo in the message'; else if (b.matches('.fixit')) t = `Extras: ${word()}`; else if (b.matches('#extras label')) { if (!e.target.matches('input')) return; t = `Extras: ${b.querySelector('.t').firstChild.textContent}`; }
  if (t) did(t);
}
// (ui.js: what was done without a press, like dragging a drawer. Never words that a person typed)
function did(t) { const l = trail[trail.length - 1]; if (l && l.t === t) l.n++; else trail.push({ t, n: 1 }); if (trail.length > 12) trail.shift(); }
addEventListener('click', pressed, true);

// ---------------------------------------------------------------- the page as it is now, as facts. Every piece may be missing: the page may have failed half way
const attempt = (f, or) => { try { const v = f(); return v === undefined ? or : v; } catch (_) { return or; } }, $ = id => document.getElementById(id);
const version = ((document.currentScript || {}).src || '').match(/[?&]v=(\w+)/);
function browser() {
  const u = navigator.userAgent, m = (...r) => { for (const [n, x] of r) { const f = x.exec(u); if (f) return `${n}${f[1] ? ' ' + f[1].replace(/_/g, '.') : ''}`; } return ''; };
  const pad = /Macintosh/.test(u) && navigator.maxTouchPoints > 1, os = pad ? 'iPad' : m(['iPhone, iOS', /iPhone OS ([\d_]+)/], ['iPad, iPadOS', /iPad; CPU OS ([\d_]+)/], ['Android', /Android ([\d.]+)/], ['Windows', /Windows NT ([\d.]+)/], ['ChromeOS', /CrOS/], ['macOS', /Mac OS X/], ['Linux', /Linux/]);
  return `${m(['Edge', /Edg\w*\/([\d.]+)/], ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/], ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/], ['Safari', /Version\/([\d.]+).*Safari/]) || 'Browser'} on ${os || 'an unknown system'} (${u})`;
}
const ORD = (k, n) => n < 2 ? 'the drawer' : `drawer ${k + 1} from the bottom`;
function facts(what) {
  const G = root.gfd, U = root.UI, I = root.InstructionsView, f = { steps: [], about: [], changed: [], experimental: [], tech: [], errors: [...errors], trail: trail.map(x => x.n > 1 ? `${x.t} (${x.n} times)` : x.t) };
  f.link = attempt(() => root.Designs.reportLink(), '');
  const tab = attempt(() => U.tab, ''), n = attempt(() => G.value('num_drawers'), 0), howto = attempt(() => $('howto').open && I.state, null), plan = attempt(() => !$('planroom').hidden, false);
  const nameOf = k => { const p = root.Printers.get(k); return p && p.own ? `not in the list (${p.w} × ${p.d} × ${p.h} mm)` : Fit.BEDS[k].name; }, bed = attempt(() => G.state.chosen ? nameOf(G.state.bed) : '', '');
  // how it printed: on the printers of other makers in the plan, or on the chosen one; and the program for each
  const others = attempt(() => [...new Set(root.PrintPlan.beds)].filter(k => root.Printers.get(k)), []), on = others.length ? others : attempt(() => G.state.chosen ? [G.state.bed] : [], []);
  const program = k => attempt(() => root.Printers.get(k) ? root.Slicers.V[root.MyPrinters.slicer(k)].name : 'Bambu Studio', 'not known');
  // (on the phone Home is in the list)
  const home = attempt(() => root.Workspace.wide, true) ? 'Press **Home**' : 'Press the house at the top left';
  const item = attempt(() => tab === 'Item', false), way = item || attempt(() => root.Project.now.items.length > 1, false) ? attempt(() => root.Workspace.plainWay(), []) : [];
  f.steps.push(...(bed ? [`Check that the printer under **Print** is ${bed}.`] : []), ...(item ? way : way.slice(0, way.length > 1 ? 1 : 0)), ...(tab && !item ? [{ Home: `${home}.`, Photo: `${home}, then **Take a picture. Get it organized.**`, Arrange: `${home}, then **Arrange several cabinets**.`, All: `${home}, then **All settings**.`, Designs: `${home}, then **My projects**.` }[tab] || `Press **${tab}**.`] : []));
  if (item && attempt(() => ['drawer', 'bin'].includes(root.Workspace.sel.type) && root.Stage.on && !root.Stage.out, false)) f.steps.push('Close the drawer with the round button on it in the picture.');
  if (tab === 'Print' && plan) f.steps.push(attempt(() => root.PrintPlan.kit.bySteps(), false) ? 'Choose **One drawer at a time**.' : 'Choose **Several printers**. (The report does not say which ones: add that if it matters.)');
  if (tab === 'Print' && !plan) { const p = attempt(() => G.pick, {}); if (p.mode === 'drawer') f.steps.push(`Under **What to print** choose **One drawer**, ${ORD(p.drawer || 0, n)}.`); if (p.mode === 'parts') f.steps.push('Under **What to print** choose **Some parts**.'); }
  if (what === 'printed') f.steps = [`Printer: ${on.map(nameOf).join(' or ')}`, `Slicer program: ${[...new Set(on.map(program))].join(' or ')}`, 'Filament: (which one did you use?)', 'What I printed: (one drawer, the whole cabinet, ...)', 'Did the file open, with the parts in place? (yes or no)', 'Do the parts click together? (too tight, too loose, or just right)'];
  if (what === 'export') f.steps.push('Press **Get print file**.');
  if (what === 'instructions' || howto) f.steps.push(`Press **How to put it together**${howto && howto.at ? ` and go to picture ${howto.at + 1} of ${howto.screens}` : ''}.`);
  f.steps = f.steps.filter(Boolean); if (what !== 'printed') f.steps.push('Look for the problem described above.');
  attempt(() => {
    const L = G.drawers(), kind = { thin: 'thin', slim: 'slim' }, bottom = { gridfinity: 'Gridfinity bottom', flat: 'flat bottom', dividers: 'compartments', pencils: 'lanes for pencils', pens: 'lanes for pens', thin_markers: 'lanes for thin markers', markers: 'lanes for markers', things: 'bins built in' }, pull = { original: 'handle', flip_pull: 'fold-out handle', none: 'no handle' };
    const T = root.Things, what = l => l.map(q => `${T.title(q)} ${q[3]}×${q[4]}`).join(', ');
    if (G.value('only_bins')) { f.about.push(`Only bins, for a drawer of ${G.value('own_drawer_width')} × ${G.value('own_drawer_depth')} squares, printer ${bed || 'not chosen'}`, `Bins: ${what(G.value('own_drawer_things')) || 'none'}`); return; }
    f.about.push(`${G.value('grid_width')} wide, ${G.value('grid_depth')} deep, ${n} drawer${n > 1 ? 's' : ''}, for ${G.state.use === 'carry' ? 'a carry case' : 'a desk or bench'}, ${Fit.LOADS[G.state.load].name.split(':')[0].replace(/^U/, 'u')} in each drawer, printer ${bed || 'not chosen'}`);
    f.about.push(`Feet: ${G.value('feet') ? { printed: 'rubber, printed in', push_in: 'rubber, pushed in', solid: 'solid' }[G.value('feet_style')] : 'none'}`);
    L.forEach((d, k) => f.about.push(`Drawer ${k + 1}${n > 1 && !k ? ' (bottom)' : ''}: ${d.low ? `low, ${d.low} units` : kind[d.type] || `${d.u} units`}, ${d.slides === 'simple' ? 'no sliders' : 'sliders'}${{ body_front: ', body and front', one_piece: ', all in one piece' }[d.made] || ''}, ${bottom[d.bottom]}${d.type === 'bins' ? `, ${pull[d.pull]}${d.fell ? ' (no room for the fold-out one)' : ''}` : ''}${d.things.length ? `, bins: ${what(d.things)}` : ''}`));
  });
  f.changed = attempt(() => G.changed(), []); if (attempt(() => G.joined(), false)) f.changed.push('Keys to join cabinets: on');
  f.experimental = attempt(() => root.Experimental.used(G.value, G.joined(), attempt(() => root.Printers.get(G.state.bed), null) ? bed : '', G.state).map(x => x.name), []);
  const eye = attempt(() => { const v = root.gfdDebug(), [x, y, z] = v.cam.map((c, i) => c - v.target[i]), a = Math.round(Math.atan2(x, z) * 180 / Math.PI), h = Math.round(Math.atan2(y, Math.hypot(x, z)) * 180 / Math.PI); return `${a}° around from the front, ${h}° up`; }, 'no picture');
  f.tech = [['Page version', `${version ? version[1] : 'not published'}, model of ${attempt(() => G.built, '') || 'unknown'}`], ['Browser', browser()], ['Window', `${innerWidth} × ${innerHeight}, pixel ratio ${Math.round(devicePixelRatio * 100) / 100}, ${matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse'}, ${matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'}`],
    ['Picture', `seen from ${eye}`], ['Engine', attempt(() => `${G.engine}. ${clean($('statustext').textContent)}`, 'not started')]];
  if (on.some(k => attempt(() => root.Printers.get(k), null))) f.tech.push(['Printer and slicer program', on.map(k => `${nameOf(k)}, ${program(k)}`).join('; ')]);
  const size = attempt(() => `${G.value('grid_width')}×${G.value('grid_depth')}, ${n} drawer${n > 1 ? 's' : ''}`, '');
  if (what === 'printed') f.title = `How it printed: ${on.map(nameOf).join(', ')}`; else f.title = `${{ export: 'The print file could not be made', instructions: 'The instructions could not be drawn', picture: 'The cabinet could not be shown' }[what] || `Problem${tab ? ` on the ${{ All: 'All settings', Designs: 'My projects', Photo: 'Take a picture', Item: 'design' }[tab] || tab} page` : ''}`}${size ? ` (${size})` : ''}`;
  return f;
}

// ---------------------------------------------------------------- the window
let box = null, made = null;
function open(what) {
  if (!box) {
    box = document.createElement('dialog'); box.id = 'reportbox'; box.setAttribute('aria-labelledby', 'rp-title');
    box.innerHTML = `<div class="dhead"><h2 id="rp-title">Report a problem</h2><button type="button" id="rp-close">Close</button></div><div class="dbody">
<p>The report is already written, with the steps to see the same thing. You add what happened. It opens on GitHub, where you can read and change all of it. <b>Nothing is sent until you press Create there.</b> You need a GitHub account. If you are a child, ask an adult to help.</p>
<p class="note" id="rp-what">Anyone can read reports. This one holds your design <b>with the words on its labels</b>, what you pressed last, and what browser and screen you use. It does not hold the name of the design, your saved designs, or your printers and spools.</p>
<div class="actions"><a class="btn primary" id="rp-go" target="_blank" rel="noopener noreferrer">Open on GitHub</a><button type="button" id="rp-copy">Copy the report</button></div>
<p id="rp-msg" role="status"></p>
<p class="note">GitHub did not open? Copy the report and paste it at <b>github.com/lukevalenty/gridfinidrawer/issues/new</b></p>
<details><summary>Read the report</summary><textarea id="rp-text" rows="12" readonly aria-label="The report"></textarea></details></div>`;
    document.body.append(box);
    $('rp-close').addEventListener('click', () => box.close());
    $('rp-copy').addEventListener('click', async () => {
      const t = `${made.title}\n\n${made.text}`; let ok = false; try { ok = await (root.Host ? root.Host.copy(t) : navigator.clipboard.writeText(t).then(() => true)); } catch (_) {}
      if (!ok) { box.querySelector('details').open = true; $('rp-text').focus(); $('rp-text').select(); }
      $('rp-msg').textContent = ok ? 'Copied. Paste it into a new issue on GitHub.' : 'Copy the text below.';
    });
  }
  made = compose(facts(what)); $('rp-go').href = made.url; $('rp-text').value = `${made.title}\n\n${made.text}`; $('rp-msg').textContent = '';
  const held = root.Host && root.Host.holdsLinks; $('rp-go').classList.toggle('primary', !held); $('rp-copy').className = held ? 'primary' : '';      // (a frame that may not open other pages: copying comes first)
  if (!box.open) box.showModal(); $(held ? 'rp-copy' : 'rp-go').focus();
}
// any button with data-report opens it; its value says what went wrong there
addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-report]'); if (b) open(b.dataset.report); });
addEventListener('DOMContentLoaded', () => {
  const G = root.gfd, x = $('xreport'); if (!G) return;
  const was = G.on.status;
  G.on.status = (kind, text) => {
    was(kind, text);
    if (kind === 'err') heard(`${text}\n${attempt(() => $('log').textContent, '').split('\n').filter(l => !text.includes(l)).slice(0, 6).join('\n')}`);
    if (x) { if (/^Export failed/.test(text)) x.hidden = false; else if (/^Export/.test(text)) x.hidden = true; }
  };
});
root.Report = { open, compose, facts, errors, did };
})(typeof self !== 'undefined' ? self : this);
