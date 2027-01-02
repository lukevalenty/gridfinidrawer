// Find a setting: a box at the top of the page, on a phone in the list (My project). It knows the settings of the selected things (workspace.js), the drawers and bins by their names, the pages, and every small setting.
// A choice selects the thing that has this setting, opens its place and marks it for a moment.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, box = $('seekbox'), list = $('seeklist'), svg = Tree.svg;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const extra = p => () => { const i = $('x-' + p); return i && i.closest('label'); }, id = x => () => $(x);
// [what it is called, the words people look for, for, the key of its section (workspace.js), the element in it, for whom it is there]
const SETTINGS = [
  ['How wide, how deep', 'size width depth big small bigger smaller larger dimensions mm inch squares measure', 'cab', 'size', id('s-width')],
  ['Fit under a shelf', 'height tall shelf space high', 'cab', 'size', id('shelf')],
  ['Add a drawer', 'more new another number of drawers how many', 'cab', 'size', id('adddrawer')],
  ['Add a pencil drawer', 'thin flat pen paper low shallow', 'cab', 'size', id('addthin')],
  ['Themes', 'theme pattern design look style skin decoration picture stone map sky wood cloth animals paint surface', 'cab', 'look', id('themesgo')],
  ['Your own picture on the fronts', 'picture photo image artwork drawing import poster pixel theme', 'cab', 'look', id('artgo')],
  ['Ideas for colors', 'color colour colors of the cabinet theme rainbow candy filament pla petg blue red green white black', 'cab', 'colors', id('themes')],
  ['Pick a color, then click parts', 'paint color colour picture brush every all drawers labels levers', 'cab', 'colors', id('h-palette')],
  ['Color single pieces', 'color colour part piece one side top', 'cab', 'colors', id('g-pieces')],
  ['The filaments you need', 'spool buy shopping list grams filament', 'cab', 'colors', id('shop1')],
  ['Handles of all drawers', 'handle pull knob fold flip grip every', 'cab', 'every', id('handlecards'), 2],
  ['How heavy are the things?', 'weight load strong strength metal screws heavy light kg lb sturdy', 'cab', 'load'],
  ['Carry handle on top', 'carry handle portable take along suitcase lift extras', 'cab', 'extras', extra('carry_handle')],
  ['What it is for: a desk, or to carry', 'use purpose workshop bench carry case extras', 'cab', 'extras', id('usecards')],
  ['Lock', 'lock padlock closed secure key bar', 'cab', 'extras', extra('drawer_lock')],
  ['Covers for the drawers', 'cover lid dust closed', 'cab', 'extras', extra('covered_drawers')],
  ['Where it stands: table, shelf or floor', 'floor base riser kickboard toe kick plinth table shelf', 'cab', 'stand', id('standseg')],
  ['Feet', 'feet foot rubber tpu slip legs', 'cab', 'stand', id('feetseg')],
  ['Stacks on any cabinet of its size', 'stack on top of each other pile', 'cab', 'stand', id('stackbox')],
  ['Names and symbols on the parts', 'mark markings names symbols engraved letters text second color', 'cab', 'marks'],
  ['Code on the back', 'qr code back address link', 'cab', 'marks', id('backcodeseg')],
  ['Use these colors for all cabinets', 'same alike all cabinets color', 'cab', 'others', null, 'more'],
  ['Labels on the drawers', 'label holder words sign front', 'cab', 'extras', extra('label_holder')],
  ['Rounded edges', 'round smooth edge corners soft', 'cab', 'extras', extra('safe_edges')],
  ['Room for stackable bins', 'stacking rim lip gridfinity higher taller', 'cab', 'extras', extra('bin_stacking_lip')],
  ['Name on the label', 'label name text word write rename title', 'drawer', '', id('it-name')],
  ['Color of a label', 'label color colour words text tag sign drawer', 'drawer', 'more', id('row-label')],
  ['Order of the drawers', 'order reorder move swap sort up down', 'drawer', '', id('it-do')],
  ['Height of a drawer', 'height tall high low lower higher taller size mm', 'drawer', 'base', id('row-height')],
  ['What goes inside a drawer', 'bottom floor squares gridfinity flat open lanes pencils pens markers dividers compartments sections inside bins', 'drawer', 'inside'],
  ['Handle of a drawer', 'handle pull fold flip grip knob none', 'drawer', 'base', id('row-pull')],
  ['Color of a drawer front', 'color colour front filament', 'drawer', 'base', id('row-colors')],
  ['How a drawer slides', 'slider slide lever stop out squeeze clip rail simple', 'drawer', 'base', id('row-slides')],
  ['Put a bin into a drawer', 'bin add new holder organizer batteries tools screws sockets cutlery spoons forks tape spices cards wrenches screwdrivers glue', 'into', ''],
  ['What is in a bin', 'bin things batteries tools cutlery kind sort holder organizer round', 'bin', 'ask'],
  ['Words and marks on a bin', 'words text label color marks letters name raised engraved second', 'bin', 'ask', id('bbmarks')],
  ['Color of all bins', 'color colour bins filament', 'bin', 'colors'],
  ['Name of the project', 'name project rename title', 'project', '', id('it-name')],
  ['Printer', 'printer bed bambu a1 mini p1s p2s x1 h2d h2s h2c h3c prusa creality ender snapmaker anycubic elegoo qidi flashforge sovol voron brand slicer filament', 'project', 'printer'],
  ['Add a cabinet', 'cabinet second another more several new beside stack', 'project', 'cabs'],
  ['A drawer you have', 'own kitchen desk drawer existing furniture', 'project', 'cabs'],
  ['Do the cabinets go together?', 'fit join connect rub fronts touch narrower keys', 'project', 'fits', null, 'more'],
  ['Make them look like one piece', 'look style same one piece plugs covers rounded', 'project', 'looks', null, 'more'],
  ['Where the cabinets stand', 'floor base table kickboard toe', 'project', 'stands', null, 'more'],
  ['Size of the whole project', 'size width height dimensions joining keys', 'project', 'numbers', null, 'more'],
];
const PAGES = [
  ['Get print file', 'print 3mf file download export plate plan time slicer stl one drawer', () => UI.show('Print'), 'print'], ['Share', 'share link send copy message friend qr', () => $('share').click(), 'share'], ['My projects', 'home start save saved my designs projects open old other list file link', () => UI.show('Home')],
  ['Instructions', 'manual assembly assemble build put together how steps pdf', () => UI.show('How')], ['Print one part again', 'one single spare part again replacement lost broken file', () => Spare.project()], ['Something broke?', 'broken repair spare part fix replace stuck locked worn take apart disassemble foot', () => InstructionsView.repair()], ['Introduction', 'intro start tour show help', () => Intro.open()], ['Examples, and starting over', 'example start new home begin reset plain', () => UI.show('Home')], ['Every small setting', 'all settings every small setting advanced number expert', () => UI.show('All')], ['Undo', 'undo back mistake wrong', () => $('undo').click()], ['Report a problem', 'problem bug report issue wrong help', () => document.querySelector('#sidefoot [data-report]').click()],
];
// things to do: [what it is called, or how to call it, the words for doing it, those for what it is done to, to whom, Workspace.act's word for it, only if]. They answer only when a word for doing is typed
const RM = 'delete remove erase throw away trash get rid take out', CP = 'copy duplicate double again same clone', nameOf = s => s.type === 'cab' ? Project.call(s.id) : s.type === 'drawer' ? (L => Tree.nameOfDrawer(L[s.k], s.k, L.length))(Drawers.list(Project.facts(s.id).get)) : (things().find(x => x.s.type === 'bin' && x.s.id === s.id && (x.s.k || 0) === (s.k || 0) && x.s.i === s.i) || { t: 'Bin' }).t;
const ACTS = [
  ...[['cab', 'cabinet'], ['drawer', 'drawer'], ['bin', 'bin box holder']].flatMap(([who, w]) => [['Remove', RM, w, who, 'rm'], ['Copy', CP, w, who, 'copy'], ['Move', 'move put bring other place', w, who, 'to'], ['Rename', 'rename name call title', w, who, 'name']]), ['Turn', 'turn rotate', 'bin box holder', 'bin', 'turn'],
  ['Print', 'print', 'cabinet', 'cab', 'print'], ['Print', 'print', 'drawer', 'drawer', 'print'], ['Share', 'share send link', 'cabinet', 'cab', 'share'],
];
const TODO = [      // of the whole project, and of My projects
  ['Start a new project', 'new start begin create another empty', 'project design cabinet', () => $('dk-new').click()], ['Copy this project', CP, 'project', () => Project.copyOut()], ['Remove a project', RM, 'project design', () => UI.show('Home')], ['Open another project', 'open load switch change other', 'project design my', () => UI.show('Home')],
  ['Save to a file', 'save export backup keep store', 'file project json', () => Desk.toFile(Project.now.id)], ['Open a file', 'open load import', 'file json', () => { UI.show('Home'); $('fromfile').click(); }], ['Open a link', 'open paste load import', 'link message shared', () => { UI.show('Home'); if ($('dk-linkbox').hidden) $('dk-link').click(); }], ['Cabinets from another project', 'add use bring copy', 'cabinet another other project again', () => Desk.choose()],
];
const doing = (q, w) => { const W = w.split(' ').map(stem); return q.some(x => x.length > 2 && W.some(y => y.startsWith(stem(x)))); };
const ICON = { page: '<path d="M6 3h9l4 4v14H6zM15 3v4h4"/>', set: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>' };
const several = () => Project.now.cols.flat().length > 1, isOwn = i => Project.isOwn(Project.item(i).state);

// ---------------------------------------------------------------- the thing that has this setting: the selected one if it can, else the nearest one
function owner(who) {
  const P = Project.now, s = Workspace.sel, cab = s.id && !isOwn(s.id) ? s.id : !isOwn(P.active) ? P.active : P.cols.flat()[0]; if (who === 'project') return { type: 'project' }; if (who === 'cab') return cab ? { type: 'cab', id: cab } : null;
  if (who === 'into') { if (s.id && isOwn(s.id)) return { type: 'cab', id: s.id }; if (!cab) return P.own[0] ? { type: 'cab', id: P.own[0] } : null; const D = Drawers.list(Project.facts(cab).get), ok = k => D[k] && (D[k].type === 'bins' || D[k].low); let k = s.id === cab && ok(s.k) ? s.k : -1; for (let j = D.length - 1; j >= 0 && k < 0; j--) if (ok(j)) k = j; return k < 0 ? null : { type: 'drawer', id: cab, k }; }
  if (who === 'drawer') { if (s.type === 'drawer') return s; if (!cab) return null; const n = Drawers.list(Project.facts(cab).get).length; return { type: 'drawer', id: cab, k: s.type === 'bin' && s.id === cab ? s.k : n - 1 }; }
  if (s.type === 'bin') return s; const l = things().filter(x => x.s.type === 'bin'); return (l.find(x => x.s.id === s.id && x.s.k === s.k) || l.find(x => x.s.id === s.id) || l[0] || {}).s || null;
}
function things() {
  const out = [], P = Project.now; for (const i of [...P.cols.flat(), ...P.own]) { const f = Project.facts(i), own = isOwn(i), at = Project.call(i); out.push({ s: { type: 'cab', id: i }, t: at, icon: own ? 'own' : 'cab', in: own ? 'A drawer you have' : 'Cabinet' }); const bin = (q, k, j, where) => out.push({ s: { type: 'bin', id: i, k, i: j }, t: BinsUI.name(q), icon: 'bin', in: where }); if (own) { (f.get('own_drawer_things') || []).forEach((q, j) => bin(q, 0, j, at)); continue; }
    Drawers.list(f.get).forEach((d, k, L) => { const n = Tree.nameOfDrawer(d, k, L.length); out.push({ s: { type: 'drawer', id: i, k }, t: n, icon: 'drawer', in: `Drawer in ${at}` }); d.things.forEach((q, j) => bin(q, k, j, `Bin in ${n}`)); }); }
  return out;
}
const WHO = { into: 'Drawer', project: 'Project', cab: 'Cabinet', drawer: 'Drawer', bin: 'Bin' };
let small = null;
// (not those that only lead back to a place this list has already, and not the inner numbers of the model, which have no name for people)
const fields = () => small = small || [...document.querySelectorAll('#pane-All .field')].filter(f => !f.querySelector('.golink') && !f.closest('.inner')).map(f => { const l = f.querySelector('.t,label>span,.lab>span,b,button'), t = ((l && l.firstChild && l.firstChild.textContent) || '').trim(); return { f, t, w: (f.dataset.find || '').toLowerCase() }; }).filter(x => x.t && !/^[a-z0-9]*_[a-z_0-9]*$|^[a-z]{1,2}$/i.test(x.t));
// how well it answers: a word of the title counts more than one of the other words. All words that were typed must be there
const stem = x => x.length > 4 ? x.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : x;
function score(q, t, w) { q = q.map(stem); t = t.split(/\b/).map(stem).join(''); w = w.split(' ').map(stem).join(' '); const T = t.toLowerCase().split(/[^a-z0-9]+/), W = w.toLowerCase().split(/[^a-z0-9]+/); let n = 0; for (const x of q) { const a = T.some(y => y === x) ? 9 : T.some(y => y.startsWith(x)) ? 7 : W.some(y => y === x) ? 6 : x.length > 1 && W.some(y => y.startsWith(x)) ? 4 : x.length > 3 && [...T, ...W].some(y => y.length > 3 && (x.startsWith(y) || y.includes(x))) ? 2 : 0; if (!a) return 0; n += a; } return n / q.length; }
function answers(text) {
  const q = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean), out = []; if (!q.length) return out;
  for (const x of things()) { const n = score(q, x.t, ''); if (n) out.push({ n: n + 1.5, t: x.t, in: x.in, icon: Tree.ICONS[x.icon], f: () => Workspace.select(x.s, { force: true }) }); }
  for (const [t, w, who, key, el, only] of SETTINGS) { if (only === 'more' && !several() || only === 2 && G.drawers().length < 2) continue; const n = score(q, t, w), s = n && owner(who); if (s) out.push({ n, t, in: WHO[who], icon: Tree.ICONS[who === 'into' ? 'bin' : who], f: () => who === 'into' ? Workspace.act('add bin', s) : go(s, who, key, el) }); }
  for (const [t, w, f] of PAGES) { const n = score(q, t, w); if (n) out.push({ n: n + 0.4, t, in: 'Page', icon: ICON.page, f }); }
  for (const [t, w, of, who, what] of ACTS) { if (!doing(q, w)) continue; const n = score(q, `${t} ${WHO[who]}`, `${w} ${of}`), s = n && owner(who); const last = what === 'rm' && s && s.type !== 'bin' && !Workspace.can('rm', s); if (!s || what !== 'name' && !last && !Workspace.can(what, s)) continue; const on = nameOf(s); out.push({ n: n + 2.5, t: `${t} ${on}`, in: WHO[who], icon: Tree.ICONS[who], f: () => { if (last && who === 'cab') UI.tell('It is the only one in this project. You can start a new project instead. This one stays under My projects.', false, ['Start a new project', () => $('dk-new').click()]); else if (what === 'name') { Workspace.select(s, { force: true }); Workspace.act('words', s); } else { if (!['print', 'share'].includes(what)) Workspace.select(s, { force: true }); Workspace.act(what, s); } } }); }
  for (const [t, w, of, f] of TODO) if (doing(q, w)) { const n = score(q, t, `${w} ${of}`); if (n) out.push({ n: n + 2, t, in: 'My projects', icon: Tree.ICONS.project, f }); }
  const l = fields().map(x => ({ n: score(q, x.t, x.w) * 0.55, x })).filter(y => y.n > 0).map(({ n, x }) => ({ n, t: x.t, in: 'Every small setting', icon: ICON.set, f: () => field(x.f) }));
  return [...out, ...l].sort((a, b) => b.n - a.n).slice(0, 9);
}
function mark(e) { if (!e) return; e.classList.remove('foundit'); void e.offsetWidth; e.classList.add('foundit'); setTimeout(() => e.classList.remove('foundit'), 2200); }
function show(e) { if (!e || !e.getClientRects().length) return false; for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; const p = e.closest('#palette') || $('panes'), r = e.getBoundingClientRect(), b = p.getBoundingClientRect(); p.scrollTo({ top: Math.max(0, p.scrollTop + r.top - b.top - Math.max(20, (b.height - r.height) / 3)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); mark(e); const i = e.matches('input,button,select') ? e : e.querySelector('input:not([hidden]),button:not([hidden]),select:not([hidden]),summary'); if (i && i.getClientRects().length && !i.disabled) i.focus({ preventScroll: true }); return true; }
function go(s, who, key, el) { if (key !== 'colors') Palette.close(); Workspace.select(s, { force: true }); if (key) Workspace.reveal(`${who}-${key}`); const e = el && el(); setTimeout(() => { if (e && e.isConnected) { const d = e.closest('details'); if (d) d.open = true; show(e); } else if (key) { const q = document.querySelector(`#sec-${who}-${key}>summary`); if (q) q.focus({ preventScroll: true }); } }, 40); }
// a place by the name of its section, like cab-marks (labels.js, ui.js: All settings)
function place(to) { const i = to.indexOf('-'), who = i < 0 ? to : to.slice(0, i), key = i < 0 ? '' : to.slice(i + 1), P = Project.now; if (who === 'own') { const o = isOwn(P.active) ? P.active : P.own[0]; go(o ? { type: 'cab', id: o } : { type: 'project' }, o ? 'own' : 'project', o ? key : 'cabs'); return; } const s = owner(who); if (s) go(s, who, key); else UI.tell('There is none in this project yet.'); }
function field(f) { UI.show('All'); $('find').value = ''; $('find').dispatchEvent(new Event('input')); setTimeout(() => { for (let d = f.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; show(f); }, 40); }

// ---------------------------------------------------------------- the box and its list
let L = [], at = -1;
const shut = () => { list.hidden = true; box.setAttribute('aria-expanded', 'false'); box.removeAttribute('aria-activedescendant'); at = -1; };
const point = i => { at = i; [...list.querySelectorAll('[role=option]')].forEach((e, k) => { e.setAttribute('aria-selected', String(k === i)); if (k === i) { box.setAttribute('aria-activedescendant', e.id); e.scrollIntoView({ block: 'nearest' }); } }); };
function draw() {
  L = answers(box.value); if (!box.value.trim()) { shut(); return; } list.hidden = false; box.setAttribute('aria-expanded', 'true');
  list.replaceChildren(...(L.length ? L.map((x, i) => { const o = make('div', 'sopt'), t = make('span', '', x.t); o.id = 'seek-' + i; o.setAttribute('role', 'option'); o.innerHTML = svg(x.icon); t.append(make('small', '', x.in)); o.append(t); o.addEventListener('pointerdown', e => e.preventDefault()); o.addEventListener('click', () => take(i)); return o; }) : [make('p', 'note', 'Nothing found. Try another word, like color, lock or printer.')])); point(L.length ? 0 : -1);
}
function take(i) { const x = L[i]; if (!x) return; box.value = ''; shut(); box.blur(); if (window.Sidebar) Sidebar.close(); x.f(); }
box.addEventListener('input', draw); box.addEventListener('focus', () => { small = null; if (box.value) draw(); }); box.addEventListener('blur', () => setTimeout(shut, 120));
box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (box.value) { box.value = ''; shut(); } else box.blur(); return; } if (list.hidden || !L.length) return; const to = { ArrowDown: at + 1, ArrowUp: at - 1 + L.length }[e.key]; if (to !== undefined) { e.preventDefault(); point(to % L.length); } else if (e.key === 'Enter') { e.preventDefault(); take(at); } });
addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k' && box.offsetParent && !document.querySelector('dialog[open]')) { e.preventDefault(); box.focus(); box.select(); } });
// (where there is little room the words in the empty box are shorter, not cut off)
new ResizeObserver(() => { const t = $('seek').clientWidth < 150 ? 'Find' : 'Find anything'; if (box.placeholder !== t) box.placeholder = t; }).observe($('seek'));
window.Seek = { answers, go: place, get SETTINGS() { return SETTINGS; } };
}
