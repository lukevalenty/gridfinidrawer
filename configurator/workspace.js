// The project on every screen: its list (tree.js, sidebar.js), the picture with the selected thing in it (stage.js), and the settings of what is selected. Two forms of one thing:
//   wide (iPad and computer): the list on the left, the picture in the middle, the settings on the right. These are the same elements as on a phone, taken out of their tabs and put under the thing
//   they change.
//   phone (a window as narrow or as low as one): the settings are in their steps, as they always were, and the list slides in from the left. Selecting something there shows its step; and what is
//   selected is read from the step (derive). Only the project itself has a page of its own there: pane-Item.
//   Workspace.select({ type: 'project' | 'cab' | 'drawer' | 'bin', id, k, i, ks })     ks: several drawers of one cabinet
// EVERY SETTING HAS ONE HOME: SECTIONS below says which, in the order in which they show. A section is folded to one line that says how it is now.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, V = n => G.value(n), svg = Tree.svg, FORM = 'gfd-workspace-v1';
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, f) => { const b = make('button', cls, text); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
const I = { copy: '<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>', rm: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', up: '<path d="M12 20V5M6 11l6-6 6 6"/>', down: '<path d="M12 4v15M6 13l6 6 6-6"/>', to: '<path d="M4 12h13M12 6l6 6-6 6M20 4v16"/>', name: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', turn: '<path d="M5 5v5h5M5.500 15a7.500 7.500 0 1 0 .6-7.500L5 10"/>', print: '<path d="M4 21V3h16v18M2 21h20M4 7h16M10 7v3l2 2 2-2V7M8.500 21v-5h7v5"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>', other: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>' };
let form = (() => { try { return JSON.parse(localStorage.getItem(FORM)) || {}; } catch (_) { return {}; } })(); const keepForm = () => G.store(FORM, JSON.stringify(form));
let on = false, wideNow = false, sel = { type: 'project' }, quiet = false;
const wide = matchMedia('(min-width:701px) and (min-height:521px)'), ITEM = ['Drawers', 'Bins', 'Colors', 'Extras'], pane = $('pane-Item'), panes = $('panes');
const same = (a, b) => Tree.keyOf(a) === Tree.keyOf(b) && String(a.ks || '') === String(b.ks || ''), typing = e => /^(text|search|number)$/.test(e.type || '') || /^(TEXTAREA|SELECT)$/.test(e.tagName || '');
const isOwn = id => { const i = Project.item(id); return !!i && Project.isOwn(i.state); }, drawersOf = id => Drawers.list(Project.facts(id).get), ks = () => sel.ks || [sel.k];

// ---------------------------------------------------------------- the settings, each in its one place
const holder = (...ids) => ids.map(q => typeof q === 'string' ? $(q) : q).filter(Boolean), up = (id, q) => $(id).closest(q);
const inside = make('div', 'it-group'), slides = make('div', 'it-group'), pull = make('div', 'it-group'), plan = make('div', 'it-group'), ask = make('div', 'it-group'), mine = {}; ask.id = 'it-ask';
for (const n of ['height', 'binsize', 'colors', 'drawerdo', 'cabsize', 'addmore', 'fits', 'looks', 'stands', 'every', 'bindo', 'bincolor', 'projdo', 'standing', 'numbers', 'others', 'newer']) { mine[n] = make('div', 'it-group'); mine[n].id = 'it-' + n; }
// [for, its key, its title, what is in it, open from the start, how it is now in a few words]
const SECTIONS = [
  ['project', 'cabs', 'What is in it', () => [mine.addmore], true],
  ['project', 'printer', 'Your printer', () => holder('xbed', 'printernow', 'printerxp', 'moreprinters'), true, () => G.state.chosen ? Fit.BEDS[G.state.bed].name : 'Not chosen yet'],
  ['project', 'fits', 'Do the cabinets go together?', () => [mine.fits], true, () => { const b = Project.board().issues.filter(i => i.level === 'bad').length; return b ? `${b} to change` : 'Yes'; }, () => Project.now.cols.flat().length > 1],
  ['project', 'looks', 'Do they look like one piece?', () => [mine.looks], true, null, () => Project.now.cols.flat().length > 1],
  ['project', 'stands', 'Where do they stand?', () => [mine.stands], false, () => ({ low: 'Floor, low base', high: 'Floor, high base' })[Project.board().base] || 'Table or shelf', () => Project.now.cols.flat().length > 1],
  ['project', 'numbers', 'How big is all of it?', () => [mine.numbers], false, () => Project.size().map(Math.round).join(' × ') + ' mm', () => Project.now.cols.flat().length > 1],
  ['project', 'do', 'Print and share', () => [mine.projdo], true],
  ['cab', 'size', 'Size and drawers', () => [mine.newer, up('s-width', '.nums'), ...holder('sizewhy', 'fitnote', 'fitprinter'), mine.addcab, ...holder('addwhy'), up('closed', '.fact'), up('shelf', '.fact'), $('shelfnote')], true, () => G.closedSize().map(Math.round).join(' × ') + ' mm', () => !V('only_bins')],
  ['own', 'ownsize', 'Your drawer inside', () => holder('ownsize'), true],
  ['own', 'ownbins', 'Bins', () => [], true],
  ['cab', 'every', 'All drawers at once', () => [mine.every], false, () => { const L = G.drawers(), s = new Set(L.filter(d => d.type === 'bins').map(d => d.pull)); return s.size === 1 ? { original: 'Handles', flip_pull: 'Fold-out handles', none: 'No handles' }[[...s][0]] : ''; }, () => G.drawers().length > 1],
  ['cab', 'extras', 'Lock, handle on top and more', () => [...holder('use', 'usecards', 'usenote', 'extras', 'xjoin')], false, () => [V('carry_handle') && 'Carry handle', V('drawer_lock') !== 'none' && 'Lock', V('covered_drawers') && 'Covers'].filter(Boolean).join(', ') || 'None'],
  ['cab', 'colors', 'Colors', () => [...holder('themes', 'swatches', 'cwarn', 'swapnote', 'frontsbox', 'g-pieces'), make('h3', '', 'You need these filaments'), ...holder('shop1', 'jointnote')], true],
  ['cab', 'load', 'How heavy are the things?', () => holder('load', 'loadcards', 'loadnote', 'strain0'), false, () => ({ light: 'Craft supplies', medium: 'Small tools', heavy: 'Screws and bolts', very_heavy: 'Solid metal' })[G.state.load]],
  ['cab', 'stand', 'Where it stands, and feet', () => holder('standseg', 'standhigh', 'standnote', mine.standing, 'h-feet', 'feetseg', 'feetnote', 'stackbox'), false, () => `${Drawers.BASES[V('floor_base')] ? 'Floor' : 'Table or shelf'}, ${V('feet') ? { printed: 'rubber feet', push_in: 'rubber feet', solid: 'solid feet' }[V('feet_style')] || 'feet' : 'no feet'}`],
  ['cab', 'marks', 'Names and symbols on the parts', () => [...$('way-marks').children].filter(e => e.tagName !== 'SUMMARY'), false, () => { const o = $('ink').selectedOptions[0]; return o ? o.textContent : ''; }],
  ['cab', 'others', 'The other cabinets', () => [mine.others], false, null, () => Project.now.cols.flat().length > 1],
  ['drawer', 'inside', 'What goes inside', () => [inside, plan], true, () => insideNow()],
  ['drawer', 'height', 'Height', () => [mine.height], true, () => { const L = G.drawers(), m = new Set(ks().map(k => Math.round(Drawers.mm(L[k])))); return m.size > 1 ? 'Mixed' : `${[...m][0]} mm`; }],
  ['drawer', 'pull', 'Handle', () => [pull], true, () => { const L = G.drawers(), m = new Set(ks().map(k => L[k].type === 'bins' && L[k].made !== 'one_piece' ? L[k].pull : 'own')); return m.size > 1 ? 'Mixed' : { original: 'Standard', flip_pull: 'Folds out', none: 'None', own: 'Built in' }[[...m][0]] || ''; }],
  ['drawer', 'colors', 'Color', () => [mine.colors], true, () => { const m = new Set(ks().map(k => Paint.filament(G.state.paint, Paint.front(k), 'body', G.state.bed))), f = m.size === 1 && Filaments.get([...m][0]); return f ? f.name : 'Mixed'; }],
  ['drawer', 'slides', 'How it slides', () => [slides], false, () => { const L = G.drawers(), s = new Set(ks().map(k => (L[k] || {}).slides)); return s.size > 1 ? 'Mixed' : s.has('sliders') ? 'With sliders' : 'Simple, no sliders'; }],
  ['bin', 'ask', 'This bin', () => [mine.binsize, ask], true, null, null, true],
  ['bin', 'above', 'Where it stands', () => [], true],
  ['bin', 'colors', 'Color of all bins', () => [mine.bincolor], false],
];
const moved = [], secs = [];
const lend = (el, to) => { const c = document.createComment(''); if (el.parentNode) { el.replaceWith(c); moved.push([el, c]); } to.append(el); };
function build() {
  if (!pane.children.length) {
    pane.innerHTML = '<div class="it-head"><span id="it-icon" aria-hidden="true"></span><div><p id="it-kind"></p><h2 id="it-title" tabindex="-1"></h2><input type="text" id="it-name" maxlength="60" autocomplete="off" enterkeyhint="done" aria-describedby="it-kind"></div></div><p class="note" id="it-namenote"></p><div id="it-do" role="toolbar" aria-label="What to do with it"></div><p id="it-multi" hidden><span role="status"></span> <button type="button" class="linkish"></button></p>'; $('it-multi').querySelector('button').addEventListener('click', () => { if (multi && sel.ks) select({ type: 'drawer', id: sel.id, k: sel.k }); multi = !multi; panel(); });
    for (const [who, key, title, , start, , , bare] of SECTIONS) { const d = make('details', 'sec' + (bare ? ' bare' : '')), s = make('summary'), b = make('div', 'secin'), id = `${who}-${key}`; d.id = 'sec-' + id; s.append(make('span', 'st', title), make('small')); d.append(s, b); d.open = (form.open || {})[id] ?? start; d.addEventListener('toggle', () => { if (quiet) return; form.open = { ...(form.open || {}), [id]: d.open }; keepForm(); }); pane.append(d); }
    const m = button('linkish', 'Every small setting', () => UI.show('All')); m.id = 'it-all'; pane.append(m); wire();
  }
  secs.length = 0; mine.addcab = mine.addcab || make('div', 'it-group');
  if (!wideNow) { for (const s of SECTIONS) { const el = $(`sec-${s[0]}-${s[1]}`), own = s[0] === 'project' && s[1] !== 'printer'; el.hidden = true; if (own) { el.querySelector('.secin').append(...s[3]()); secs.push({ who: s[0], key: s[1], el, say: s[5], when: s[6] }); } } return; }
  for (const e of ['h-bottom', 'bkinds', 'lanekinds', 'thinner', 'bottomnote', 'keysbox', 'comps', 'xpdrawers']) lend($(e), inside); for (const e of ['h-slides', 'slidecards', 'slidenote', 'buildbox', 'stopbox', 'thinstopbox', 'firmbox', 'strain1']) lend($(e), slides); for (const e of ['h-pull', 'handlecards', 'handlewhy', 'thinpullbox']) lend($(e), pull);
  for (const e of ['binsay', 'binplan', 'binsel', 'binwrong']) lend($(e), plan); lend($('binadd').parentNode, plan); for (const e of ['binfixbox', 'binclear']) lend($(e), plan);
  for (const s of SECTIONS) { const el = $(`sec-${s[0]}-${s[1]}`), into = el.querySelector('.secin'); for (const e of s[3]()) if (moved.some(m => m[0] === e) || !e.isConnected || !into.contains(e)) { if (e.isConnected && !pane.contains(e)) lend(e, into); else into.append(e); } secs.push({ who: s[0], key: s[1], el, say: s[5], when: s[6] }); }
  mine.addcab.replaceChildren(); for (const id of ['adddrawer', 'addthin', 'samesize']) lend($(id), mine.addcab);
}
function giveBack() { BinsUI.home(); while (moved.length) { const [el, c] = moved.pop(); c.replaceWith(el); } }

// ---------------------------------------------------------------- the panel of the selected thing
const KIND = { project: 'Project', cab: 'Cabinet', drawer: 'Drawer', bin: 'Bin' };
function names() {
  if (sel.type === 'project') return { kind: 'Project', title: Project.title, value: Project.now.name, label: 'Name', hint: 'My project' };
  if (sel.type === 'cab') return { kind: isOwn(sel.id) ? 'A drawer you have' : 'Cabinet', title: Project.call(sel.id), value: Project.item(sel.id).name, label: 'Name', hint: Project.call(sel.id) };
  if (sel.type === 'drawer') { if (sel.ks) return { kind: `Drawers in ${Project.call(sel.id)}`, title: `${sel.ks.length} drawers together` }; const d = G.drawers()[sel.k]; return { kind: `Drawer in ${Project.call(sel.id)}`, title: Tree.nameOfDrawer(d, sel.k), value: d.text, label: 'Name on the label', hint: Tree.nameOfDrawer({ text: '' }, sel.k), note: V('label_holder') && V('label_style') !== 'blank' ? '' : 'This cabinet has no drawer labels.' }; }
  const q = BinsUI.list(sel.k)[sel.i]; return { kind: `Bin in ${isOwn(sel.id) ? Project.call(sel.id) : Tree.nameOfDrawer(G.drawers()[sel.k], sel.k)}`, title: q ? BinsUI.name(q) : 'Bin' };
}
const DO = {
  project: [], cab: [['copy', 'Copy'], ['to', 'Move'], ['rm', 'Remove']], drawer: [['up', 'Up'], ['down', 'Down'], ['copy', 'Copy'], ['to', 'Move to…'], ['rm', 'Remove']], bin: [['turn', 'Turn'], ['copy', 'Copy'], ['to', 'Move to…'], ['rm', 'Remove']],
};
function actions(s) {
  const out = []; if (s.type === 'cab') { out.push(['copy', 'Copy']); if (Project.now.cols.flat().length > 1 && !isOwn(s.id)) out.push(['to', 'Move']); if (Project.now.items.length > 1) out.push(['print', 'Print'], ['share', 'Share'], ['rm', 'Remove']); return out; }
  if (s.type === 'drawer') { const L = drawersOf(s.id), [lo, hi] = s.ks ? [0, 0] : Drawers.places(L, s.k, 1); if (!s.ks) out.push(['up', 'Up', s.k >= hi], ['down', 'Down', s.k <= lo], ['copy', 'Copy']); if (Project.now.cols.flat().length > 1) out.push(['to', 'Move']); if (!s.ks) out.push(['print', 'Print']); out.push(['rm', 'Remove', L.length <= (s.ks || [0]).length]); return out; }
  if (s.type === 'bin') return [['other', 'Swap'], ['turn', 'Turn'], ['copy', 'Copy'], ...(places(s).length ? [['to', 'Move']] : []), ['rm', 'Remove']]; return [];
}
function panel() {
  if (!on || !wideNow && sel.type !== 'project') return; const own = sel.type === 'cab' && isOwn(sel.id), who = own ? 'own' : sel.type, n = names(); pane.dataset.type = who; pane.classList.toggle('one', sel.type === 'drawer' && !sel.ks);
  $('it-icon').innerHTML = svg(Tree.ICONS[own ? 'own' : sel.type]); $('it-kind').textContent = n.kind; $('it-title').textContent = n.title; pane.setAttribute('aria-label', `Settings: ${n.title}`);
  { const i = $('it-name'), has = n.label !== undefined && !n.note; $('it-title').classList.toggle('sr', has); i.hidden = !has; i.setAttribute('aria-label', n.label || ''); i.title = n.label || ''; if (document.activeElement !== i) i.value = n.value; i.placeholder = n.hint || ''; $('it-namenote').textContent = n.note || ''; }
  const A = actions(sel), key = JSON.stringify([sel.type, A]); if ($('it-do').dataset.key !== key) { $('it-do').dataset.key = key; $('it-do').replaceChildren(...A.map(([k, t, off]) => { const b = button('', '', () => act(k, sel, b)); b.dataset.do = k; b.innerHTML = svg(I[k]) + `<span>${t}</span>`; b.disabled = !!off; return b; })); }
  { const m = $('it-multi'), n = sel.type === 'drawer' ? G.drawers().length : 0; if (n < 2) multi = false; m.hidden = n < 2; m.classList.toggle('on', multi || !!sel.ks); m.querySelector('span').textContent = sel.ks ? 'What you change here is for all of them.' : multi ? 'Tap the other drawers in the list or in the picture.' : ''; m.querySelector('button').textContent = multi || sel.ks ? 'Only one again' : 'Change several drawers together'; }
  // what drawers share with each other stands under the drawer, or for all of them under the cabinet
  const put = (el, id) => { const to = document.querySelector(`#sec-${id} .secin`); if (el.parentNode !== to) to.append(el); };
  if (wideNow) { if (who === 'cab') { mine.every.append(pull, inside, slides); } else if (who === 'drawer') { put(inside, 'drawer-inside'); put(slides, 'drawer-slides'); put(pull, 'drawer-pull'); } if (who === 'own') put(plan, 'own-ownbins'); else if (who === 'bin') put(plan, 'bin-above'); else { put(plan, 'drawer-inside'); } }
  const L = G.drawers(), takes = who === 'drawer' && !sel.ks && (L[sel.k].type === 'bins' || L[sel.k].low); plan.hidden = who === 'drawer' && !takes;
  // one without squares shows its own bottom first. The way to bins comes after it, small: they would take its bottom away
  if (who === 'drawer') {
    const d = L[sel.k], other = takes && !['gridfinity', 'things'].includes(d.bottom), at = [sel.id, d.bottom, d.text, sel.k].join(); if (!mine.tobins) { mine.tobins = button('linkish', 'Put bins in it instead', () => { binsFor = binsFor ? '' : mine.tobins.at; panel(); if (binsFor) UI.toView(plan, 0.02); }); mine.tobins.id = 'it-tobins'; }
    if (binsFor !== at) binsFor = ''; mine.tobins.at = at; mine.tobins.hidden = !other; mine.tobins.setAttribute('aria-expanded', String(!!binsFor)); if (other) { inside.after(mine.tobins, plan); plan.hidden = !binsFor; } else if (takes) inside.after(plan);
  }
  if (who === 'drawer') { height(L); colors(L); } if (who === 'project') project(); if (who === 'bin') bin(); if (who === 'cab') { Desk.others(mine.others, sel.id); Desk.newerNote(mine.newer, sel.id); }
  for (const s of secs) { const show = s.who === who && (!s.when || s.when()); s.el.hidden = !show; if (show) { const t = s.say ? s.say() : '', m = s.el.querySelector('summary small'); if (m.textContent !== (t || '')) m.textContent = t || ''; } }
  $('it-all').hidden = !wideNow || who === 'project' || who === 'bin';
}
let binsFor = '', heightSet = null, lowDraw = null, swatches = [];
// what a drawer holds, in a few words
function insideNow() {
  const L = G.drawers(), D = ks().map(k => L[k]), same = f => new Set(D.map(f)).size === 1; if (!same(d => d.bottom)) return 'Mixed'; const d = D[0], n = d.things.length;
  if (d.bottom === 'dividers') return 'Compartments'; if (d.bottom === 'flat') return 'Open, flat bottom'; if (d.lane) return `${same(x => Drawers.lanes(x, V('grid_width'))) ? Drawers.lanes(d, V('grid_width')) + ' ' : ''}${Bottoms.LANES[d.lane].name.toLowerCase()}`;
  if (D.length > 1) return ''; const free = V('grid_width') * V('grid_depth') - Things.squares(d.things); return n ? `${n} ${n > 1 ? 'bins' : 'bin'}, ${free ? `${free} ${free > 1 ? 'squares' : 'square'} free` : 'full'}` : 'Empty';
}
function height(L) {
  if (!heightSet) { const s = make('div', 'stepper'), r = make('div', 'num'), t = make('span'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Height'); t.append(make('small', '', 'In steps of 7 mm, as Gridfinity bins are')); r.append(t, s); const box = make('div'); mine.height.append(r, box, mine.why = make('p', 'note')); lowDraw = UI.lowHeights(box, (M, ks) => UI.redo(M, M.map((_, j) => j), sel.ks ? undefined : ks[0])); heightSet = UI.stepper(s, 'Height', d => { const L = G.drawers(), low = G.lowest(), to = ks().map(k => Drawers.step(L[k], d, low)); if (to.some(x => !x)) return; ks().forEach((k, i) => { L[k] = to[i]; }); UI.resized(L, ks(), () => UI.redo(L, L.map((_, j) => j), sel.ks ? undefined : sel.k, 'h' + ks().join())); },
    t => { const r = UI.typedHeight(G.drawers(), ks(), t); if (r.no) return r.no; UI.resized(r.L, ks(), () => UI.redo(r.L, r.L.map((_, j) => j), sel.ks ? undefined : sel.k), r.said); return ''; }); }
  const low = G.lowest(), one = L[ks()[0]], all = ks().map(k => L[k]), D = d => { const N = all.map(x => Drawers.step(x, d, low)); if (N.some(x => !x)) return d > 0 ? '20 is the tallest drawer.' : all.length < 2 ? UI.lowestWhy(one, low) : 'This is as low as they can be together.'; const M = L.slice(); ks().forEach((k, i) => { M[k] = N[i]; }); return UI.cannot(M); };
  const less = D(-1), more = D(1), u = new Set(all.map(d => d.type === 'bins' ? d.u : d.low || d.type)); heightSet(u.size > 1 ? 'Mixed' : String([...u][0]), u.size > 1 ? '' : `${Math.round(Drawers.mm(one))} mm`, less, more); const said = lowDraw(L, ks()); mine.why.textContent = [said ? '' : less, more].filter(Boolean).join(' ');
}
// the colors one uses already are one tap away; all others behind the button
function usedNow() { const out = [], P = G.state.paint, seen = new Set(), add = f => { if (f && !seen.has(f.code) && f.family !== 'TPU') { seen.add(f.code); out.push(f); } }; for (const k of ks()) add(Filaments.get(Paint.filament(P, Paint.front(k), 'body', G.state.bed))); for (const s of Paint.GROUPS) if (['drawer', 'cabinet'].includes(s.k)) add(Filaments.get(Paint.groupFilament(P, s.k, 'body', G.state.bed))); return out; }
const HANDY = ['10100', '10101', '10200', '10300', '10400', '10501', '10603', '10601', '10700', '10204', '10800'];
function dots(el, list, now, take, more) {
  const key = JSON.stringify([list.map(f => f.code), now]); if (el.dataset.key === key) { el.take = take; el.more = more; return; } el.dataset.key = key; el.take = take; el.more = more;
  el.replaceChildren(...list.map(f => { const b = button('quick', '', () => el.take(f.code)); b.append(Colors.dot(f)); b.title = f.name; b.setAttribute('aria-label', f.name); b.setAttribute('aria-pressed', String(f.code === now)); return b; }), (() => { const b = button('quickmore', 'More colors', () => el.more()); return b; })());
}
let row = { of: '' };         // (the dots stay where they are while one tries them)
const handy = () => { const of = JSON.stringify([sel, G.state.bed]), used = usedNow(); if (row.of !== of || used.some(f => !row.l.some(x => x.code === f.code))) row = { of, l: handyNow() }; return row.l; };
const handyNow = () => { const seen = new Set(), out = []; for (const f of [...usedNow(), ...HANDY.map(c => Filaments.get(Filaments.other(G.state.bed) ? Filaments.start(c, G.state.bed) : c))]) if (f && !seen.has(f.code) && out.length < 12) { seen.add(f.code); out.push(f); } return out; };
function colors(L) {
  if (!mine.front) { mine.colors.append(mine.front = make('div', 'quicks'), mine.frontnow = make('p', 'note')); mine.front.setAttribute('role', 'group'); mine.front.setAttribute('aria-label', 'Color of the front'); }
  const P = G.state.paint, now = new Set(ks().map(k => Paint.filament(P, Paint.front(k), 'body', G.state.bed))), code = now.size === 1 ? [...now][0] : '', each = ks().map(k => ({ scope: 'piece', k: Paint.front(k), what: 'body', name: 'Drawer front' }));
  dots(mine.front, handy(), code, c => { for (const x of each) G.slot('piece', x.k, 'body', c); G.repaint(); G.save(); }, () => Colors.pick({ ...each[0], name: sel.ks ? 'Drawer fronts' : `Front of ${names().title}`, each })); mine.frontnow.textContent = code ? '' : 'Different colors now. A choice here is for all of them.';
}
// wider or deeper: the same answers as under More (bins_ui.js), always in sight. Kinds whose first question is their size have them there already
const SIZES = [['Wide', 'Squares wide', 3], ['Deep', 'Squares deep', 4]]; let sizers = null;
function binSize() {
  const g = mine.binsize; if (!sizers) sizers = SIZES.map(([t, name]) => { const w = make('div', 'bz'), s = make('div', 'stepper'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', t); w.append(make('b', '', t), s); g.append(w); return UI.stepper(s, t, d => { const b = ask.querySelector(`[aria-label="${name} ${d > 0 ? 'more' : 'less'}"]`); if (b) b.click(); }); });
  const q = BinsUI.list(sel.k)[sel.i], b = ask.querySelector('[aria-label="Squares wide more"]'); g.hidden = !q || !b || !b.closest('#bbmore'); if (g.hidden) return;
  SIZES.forEach(([, name, n], i) => { const v = q[n], off = x => { const e = ask.querySelector(`[aria-label="${name} ${x}"]`); return !e || e.disabled ? 'No' : ''; }; sizers[i](String(v), `${v * 42} mm`, off('less'), off('more')); });
}
function bin() {
  BinsUI.ask(sel.k, sel.i, ask); binSize(); if (!mine.bins) { mine.bincolor.append(mine.bins = make('div', 'quicks')); mine.bins.setAttribute('role', 'group'); mine.bins.setAttribute('aria-label', 'Color of all bins'); }
  dots(mine.bins, handy(), Paint.groupFilament(G.state.paint, 'bins', 'body', G.state.bed), c => { G.slot('group', 'bins', 'body', c); G.repaint(); G.save(); }, () => Colors.pick({ scope: 'group', k: 'bins', what: 'body', name: 'Bins' }));
}
// ---- the project
function project() {
  const P = Project.now, n = P.cols.flat().length, a = mine.addmore, key = JSON.stringify([P.cols, P.own, P.items.map(i => [i.id, Project.call(i.id), i.state])]); if (a.dataset.key !== key) {
    a.dataset.key = key; const line = id => { const f = Project.facts(id), own = isOwn(id), b = button('it-line', '', () => select({ type: 'cab', id })), t = make('span'); b.innerHTML = svg(Tree.ICONS[own ? 'own' : 'cab']); t.append(make('b', '', Project.call(id)), make('small', '', own ? `${(f.get('own_drawer_things') || []).length} bins` : [Project.where(id) === 'alone' ? '' : Project.where(id), Rules.outside(f.get).map(Math.round).join(' × ') + ' mm'].filter(Boolean).join(', '))); b.append(t); return b; };
    const add = make('div', 'two'); add.append(button('primary', '+ Add a cabinet', e => act('add cab', { type: 'project' }, e.currentTarget)), button('', '+ A drawer you have', () => act('add own', { type: 'project' }))); a.replaceChildren(...P.cols.flat().map(line), ...P.own.map(line), add);
  }
  if (n > 1) { Desk.fits(mine.fits); Desk.looks(mine.looks); Desk.stands(mine.stands); Desk.numbers(mine.numbers); }
  if (!mine.projdo.children.length) mine.projdo.append(button('wide', 'Get print file', () => UI.show('Print')), button('wide', 'Share', () => $('share').click()), button('wide', 'My designs', () => UI.show('Designs')));
}
// a name is there to be written over: tapped once, all of it is marked, and tapping again puts the cursor into it
document.addEventListener('focusin', e => { const i = e.target; if (i.matches && i.matches('#it-name, #cab input[type=text], input[type=number]') && i.value) setTimeout(() => { if (document.activeElement === i) i.select(); }); });
function wire() {
  const n = $('it-name'); n.addEventListener('change', () => { clearTimeout(soon); act('name', sel, n.value); }); let soon = 0; n.addEventListener('input', () => { clearTimeout(soon); const s = sel, v = n.value, r = Tree.el(s); if (r && v.trim()) r.querySelector('.tname').textContent = v; if (s.type === 'drawer') soon = setTimeout(() => { if (same(s, sel) && document.activeElement === n) act('name', s, v); }, 500); }); n.addEventListener('keydown', e => { if (e.key === 'Enter') n.blur(); });
}

// ---------------------------------------------------------------- selecting
function valid(s) {
  if (s.type === 'project') return s; if (!Project.item(s.id)) return { type: 'project' }; if (s.type === 'cab') return s; const own = isOwn(s.id); if (own && s.type === 'drawer') return { type: 'cab', id: s.id };
  const D = own ? null : drawersOf(s.id); if (!own && !D[s.k]) return { type: 'cab', id: s.id }; if (s.type === 'drawer') { const k = s.ks && s.ks.filter(x => D[x]); if (s.ks && k.length < 2) { const { ks, ...one } = s; return one; } return s; }
  const list = own ? Project.facts(s.id).get('own_drawer_things') || [] : D[s.k].things; return list[s.i] ? s : own ? { type: 'cab', id: s.id } : { type: 'drawer', id: s.id, k: s.k };
}
let multi = false;                        // (picking several drawers by tapping, without a key held down)
let guard = 0;                            // (what is told to the parts of the page that is there already does not come back as something the person did)
function tellPage() { if (!wideNow) return; guard++; try { UI.aim(sel.type === 'drawer' || sel.type === 'bin' && !isOwn(sel.id) ? ks() : null); if (sel.type === 'drawer' && !sel.ks || sel.type === 'bin' || sel.type === 'cab' && isOwn(sel.id)) BinsUI.choose(sel.k || 0, sel.type === 'bin' ? sel.i : -1); } finally { guard--; } }
function select(s, how = {}) {
  if (multi && wideNow && !how.keys && !how.quiet) { if (s.type === 'drawer' && sel.type === 'drawer' && s.id === sel.id && !how.force) how = { ...how, more: true }; else multi = false; }
  if (how.more && s.type === 'drawer' && sel.type === 'drawer' && s.id === sel.id) { const set = new Set(ks()); if (set.has(s.k) && set.size > 1) set.delete(s.k); else set.add(s.k); const l = [...set].sort((a, b) => a - b); s = { type: 'drawer', id: s.id, k: l.includes(s.k) ? s.k : l[0], ...(l.length > 1 ? { ks: l } : {}) }; }
  else if (how.to && s.type === 'drawer' && sel.type === 'drawer' && s.id === sel.id && s.k !== sel.k) { const a = sel.from ?? sel.k, l = []; for (let k = Math.min(a, s.k); k <= Math.max(a, s.k); k++) l.push(k); s = { ...s, from: a, ks: l }; }
  endPlace();                              // (whoever selects something does not want to say any more where a cabinet goes)
  s = valid(s); if (!wideNow) { step(s, how); return; } const was = sel, page = !ITEM.includes(UI.tab); if (same(was, s) && !page && !how.force && !how.more) { if (how.open) reveal(how.open); return; }
  if (s.type !== 'project' && s.id !== Project.now.active) Project.activate(s.id); else if (s.type === 'project') { /* the active one stays */ }
  sel = s; if (page && !how.stayPage) { guard++; UI.show('Drawers', false, true); guard--; } tellPage(); draw({ top: !same(was, s) || page }); if (window.Stage) Stage.show(sel, how); if (how.open) reveal(how.open);
}
// on a phone: the step where this thing has its settings
function step(s, how) {
  if (s.type !== 'project' && s.id !== Project.now.active) Project.activate(s.id); guard++;
  try { if (s.type === 'project') UI.show('Item'); else if (isOwn(s.id)) { UI.show('Bins'); BinsUI.choose(0, s.type === 'bin' ? s.i : -1); } else if (s.type === 'bin') { UI.show('Bins'); BinsUI.choose(s.k, s.i); } else { UI.show('Drawers'); UI.pick(s.type === 'drawer' ? s.k : -1); } } finally { guard--; }
  if (s.type === 'bin') UI.toView($('binplan'), 0.02); sel = s; draw(); Stage.show(sel, how); if (window.Sidebar && !how.quiet && !how.keys) Sidebar.close();
}
// and what is selected there now
function derive() {
  const id = Project.now.active, t = UI.tab; if (t === 'Item') return { type: 'project' }; const cab = { type: 'cab', id }; if (t === 'Bins') { const own = isOwn(id), k = BinsUI.at, i = BinsUI.sel; return valid(i >= 0 ? { type: 'bin', id, k: own ? 0 : k, i } : own || k < 0 ? cab : { type: 'drawer', id, k }); }
  if (t !== 'Drawers' || isOwn(id)) return cab; const l = UI.picks; return valid(!l.length ? cab : { type: 'drawer', id, k: l[l.length - 1], ...(l.length > 1 ? { ks: l } : {}) });
}
const follow = how => { const s = derive(), was = sel; sel = s; draw(); if (window.Stage) Stage.show(sel, how || (same(s, was) ? { stay: true } : {})); };
// the size in the picture is that of the selected thing
function dims() {
  const el = $('dims'), P = Project.now, inch = l => l.map(v => (v / 25.4).toFixed(1)).join(' × ') + ' in', put = (t, more) => el.replaceChildren(t, make('small', '', more)), three = (l, more) => put(`${l.map(Math.round).join(' × ')} mm`, `${inch(l)}. ${more}`);
  if (sel.type === 'project') { const n = P.cols.flat().length; if (n > 1) three(Project.size(), 'The whole project, closed'); else if (n) three(Rules.outside(Project.facts(P.cols[0][0]).get), 'Width, depth, height, closed'); else UI.sized(); return; }
  const now = valid(sel); if (now !== sel) return;          // (it is gone just now: after() selects another one and comes back here)
  if (sel.type === 'cab') return; const get = Project.facts(sel.id).get;
  if (sel.type === 'bin') { const q = BinsUI.list(sel.k)[sel.i]; if (!q) return; three([q[3] * 42 - 0.5, q[4] * 42 - 0.5, Things.look(q, BinsUI.room(sel.k), V('bin_label_style')).high], 'This bin: width, depth, height'); return; }
  const L = drawersOf(sel.id), d = L[sel.k], l = [42 * get('grid_width'), 42 * get('grid_depth')]; if (!d) return; if (sel.ks) { put(`${sel.ks.length} drawers`, `Each ${l.join(' × ')} mm inside`); return; }
  put(`${l.join(' × ')} mm inside`, `${inch(l)}. ${Drawers.mm(d) ? `This drawer is ${Math.round(Drawers.mm(d))} mm high` : 'This drawer'}`);
}
G.hooks.dims = () => { if (on) dims(); };
// one cabinet in the picture without the others, and back
function loneButton() { const b = $('lone'), show = wideNow && Project.now.cols.flat().length > 1 && (Stage.alone || sel.type !== 'project' && !isOwn(sel.id)); b.hidden = !show; const t = Stage.alone ? 'Show all cabinets' : 'Only this cabinet'; if (b.textContent !== t) b.textContent = t; b.setAttribute('aria-pressed', String(Stage.alone)); }
$('lone').addEventListener('click', () => { Stage.alone = !Stage.alone; loneButton(); });
function draw(how = {}) { document.body.dataset.sel = sel.type; Tree.draw(sel); path(); panel(); if (sel.type !== 'cab') dims(); else UI.sized(); loneButton(); if (how.top) panes.scrollTop = 0; }
// the design changed: the numbers of drawers and bins can be others now
function after() {
  if (!on) return; if (!wideNow) { if (guard) return; const was = sel.id; sel = derive(); draw(); Stage.refresh(); Stage.show(sel, { stay: sel.id === was }); return; } const own = sel.type !== 'project' && isOwn(sel.id), was = sel.id; if (sel.type !== 'project' && sel.id !== Project.now.active) sel = { type: 'cab', id: Project.now.active };
  if (sel.type === 'drawer' && UI.many && sel.ks) sel = { ...sel, ks: UI.many.slice(), k: UI.many[0] }; else if ((sel.type === 'drawer' || sel.type === 'bin' && !own) && !sel.ks && UI.picked >= 0) sel = { ...sel, k: UI.picked }; if (sel.type === 'bin' && BinsUI.sel >= 0) sel = { ...sel, i: BinsUI.sel };
  const v = valid(sel); if (v !== sel) { sel = v; tellPage(); } draw(); Stage.refresh(); Stage.show(sel, { stay: sel.id === was });
}
{ const c = G.on.changed; G.on.changed = () => { c(); after(); }; }
BinsUI.seen = (k, i) => { if (!on || guard) return; if (!wideNow) { if (UI.tab === 'Bins') follow(); return; } const own = isOwn(Project.now.active); if (i >= 0) { const s = { type: 'bin', id: Project.now.active, k, i }; if (!same(sel, s)) { sel = s; draw({ top: true }); Stage.show(sel); } } else if (sel.type === 'bin') { sel = own ? { type: 'cab', id: sel.id } : { type: 'drawer', id: sel.id, k: sel.k }; draw(); Stage.show(sel, { stay: true }); } };

// ---------------------------------------------------------------- where one is
function path() {
  const el = $('path'), parts = [[{ type: 'project' }, Project.title]]; if (sel.type !== 'project') { parts.push([{ type: 'cab', id: sel.id }, Project.call(sel.id)]); if (sel.type === 'drawer' || sel.type === 'bin' && !isOwn(sel.id)) parts.push([{ type: 'drawer', id: sel.id, k: sel.k }, sel.ks ? `${sel.ks.length} drawers` : Tree.nameOfDrawer(G.drawers()[sel.k], sel.k)]); if (sel.type === 'bin') parts.push([sel, names().title]); }
  const key = JSON.stringify([wideNow, parts]); if (el.dataset.key === key) return; el.dataset.key = key;
  if (!wideNow) { const b = button('', '', () => Sidebar.open(b)); b.append(...parts.flatMap(([, t], i) => i ? [make('i', '', '›'), make('span', '', t)] : [make('span', '', t)])); b.setAttribute('aria-label', `You are at ${parts.map(p => p[1]).join(', ')}. Open the list`); el.replaceChildren(b); return; }
  el.replaceChildren(...parts.flatMap(([s, t], i) => { const b = button('', t, () => select(s)); if (i === parts.length - 1) b.setAttribute('aria-current', 'location'); return i ? [make('i', '', '›'), b] : [b]; })); $('pageback').querySelector('span').textContent = `Back to ${parts[parts.length - 1][1]}`;
}

// ---------------------------------------------------------------- what can be done
const places = s => { const out = []; for (const id of [...Project.now.cols.flat(), ...Project.now.own]) { if (isOwn(id)) { if (!(id === s.id)) out.push({ id, k: 0, text: Project.call(id) }); continue; } const L = drawersOf(id); for (let k = L.length - 1; k >= 0; k--) if ((L[k].type === 'bins' || L[k].low) && !(id === s.id && k === s.k)) out.push({ id, k, text: Tree.nameOfDrawer(L[k], k), of: Project.now.items.length > 1 ? Project.call(id) : '' }); } return out; };
function act(what, s, more) {
  if (what === 'menu') { menu((s.type === 'bin' ? [] : [{ t: 'Rename', icon: I.name, f: () => Tree.rename(s) }]).concat(actions(s).map(([k, t, off]) => ({ t, icon: I[k], off, f: () => act(k, s, more) }))), more); return; }
  if (what === 'settings') { select(s); const q = [...pane.querySelectorAll('input,button,select,summary')].find(e => e.offsetParent && !e.disabled); if (q) q.focus(); return; }
  if (what === 'name') { nameIt(s, more); return; } if (what === 'words') { select(s); const i = [...ask.querySelectorAll('input[type=text]')].find(e => e.offsetParent); if (i) i.focus(); return; }
  if (what === 'add bin' && !wideNow) { select(s); if (s.type === 'drawer') { UI.show('Bins'); BinsUI.choose(s.k, -1); } BinsUI.open(s.type === 'cab' ? 0 : s.k, -1); return; }
  if (what === 'add bin') { if (sel.id !== s.id || sel.type === 'project') select(s); BinsUI.open(s.type === 'cab' ? 0 : s.k, -1); return; }
  if (what === 'add drawer') { select({ type: 'cab', id: s.id }); addDrawer(); return; } if (what === 'add cab') { newCabinet(more); return; } if (what === 'add own') { const id = Project.add({ name: '', state: Project.ownDrawer() }, null, 'Your drawer is there now. Say how big it is inside.'); if (id) select({ type: 'cab', id }, { force: true }); return; }
  if (s.type !== 'project' && s.id !== Project.now.active) select(s, { stayPage: false, quiet: true });
  if (what === 'colors') { if (wideNow) { const at = { cab: 'cab-colors', drawer: 'drawer-colors', bin: 'bin-colors' }[isOwn(s.id) && s.type === 'cab' ? '' : s.type]; if (at && $('sec-' + at)) reveal(at); } return; }
  if (what === 'print') { Desk.print(s.id, s.type === 'drawer' ? s.k : undefined); if (window.Sidebar) Sidebar.close(); return; }
  if (s.type === 'cab') {
    if (what === 'share') { Desk.share(s.id); return; }
    if (what === 'copy') { place({ ...Project.item(s.id), name: '' }, `the copy of ${Project.call(s.id)}`); return; } if (what === 'to') { place(null, Project.call(s.id), s.id); return; }
    if (what === 'rm') { const at = Project.now.cols.flat().concat(Project.now.own).indexOf(s.id); if (Project.remove([s.id])) { const l = Project.now.cols.flat().concat(Project.now.own); select({ type: 'cab', id: l[Math.min(at, l.length - 1)] }, { force: true, quiet: true }); } } return;
  }
  if (s.type === 'drawer') {
    if (what === 'up' || what === 'down') { const to = UI.moveTo(s.k, s.k + (what === 'up' ? 1 : -1), 1); if (to !== null) { const keys = $('tree').contains(document.activeElement); select({ ...s, k: to }, { quiet: true }); if (keys) Tree.focus(); } return; }
    if (what === 'copy') { const n = G.drawers().length; UI.use('copy'); if (G.drawers().length > n) select({ type: 'drawer', id: s.id, k: s.k + 1 }, { quiet: true }); return; }
    if (what === 'rm') { const l = s.ks || [s.k], L = G.drawers(), t = s.ks ? `${l.length} drawers` : Tree.nameOfDrawer(L[s.k], s.k); if (L.length <= l.length) { UI.tell('A cabinet needs one drawer.'); return; } const rest = L.map((_, k) => k).filter(k => !l.includes(k)); sel = { type: 'cab', id: s.id }; tellPage(); UI.redo(rest.map(k => L[k]), rest); UI.tell(`${t} ${s.ks ? 'are' : 'is'} gone.`, true); select({ type: 'drawer', id: s.id, k: Math.min(l[0], rest.length - 1) }, { force: true, quiet: true }); return; }
    if (what === 'to') { const C = Project.now.cols.flat().filter(id => id !== s.id); menu(C.map(id => ({ t: Project.call(id), icon: Tree.ICONS.cab, f: () => { const to = Project.moveDrawers(s.id, s.ks || [s.k], id, drawersOf(id).length); if (to >= 0) select({ type: 'drawer', id, k: to }, { force: true, quiet: true }); } })), more, 'Which cabinet?'); } return;
  }
  if (s.type === 'bin') {
    if (what === 'turn') { BinsUI.tools.turn(); return; } if (what === 'copy') { BinsUI.tools.copy(); return; } if (what === 'rm') { BinsUI.tools.remove(); return; } if (what === 'other') { BinsUI.open(s.k, -1, { instead: s.i }); return; }
    if (what === 'to') menu(places(s).map(p => ({ t: p.text, sub: p.of, icon: Tree.ICONS.drawer, f: () => { const i = Project.moveBin(s.id, s.k, s.i, p.id, p.k); if (i >= 0) select({ type: 'bin', id: p.id, k: p.k, i }, { force: true, quiet: true }); } })), more, 'Which drawer?');
  }
}
function addDrawer() { const n = G.drawers().length; $('adddrawer').click(); if (G.drawers().length > n) select({ type: 'drawer', id: sel.id, k: UI.picked >= 0 ? UI.picked : G.drawers().length - 1 }, { force: true }); }
function nameIt(s, v) {
  if (s.type === 'project') Project.rename(null, v); else if (s.type === 'cab') Project.rename(s.id, v);
  else if (s.type === 'drawer') { if (s.id !== Project.now.active) select(s); const t = Design.printable(v).trim(), L = G.labelWords(); if (L[s.k] !== t) { L[s.k] = t; G.setMany({ label_texts: L }, 'name' + s.k); } } draw();
}
// ---- where a cabinet goes: big buttons on the right, and see-through boxes in the picture. The person always chooses
let placing = null;
function newCabinet(by) { const L = [{ t: `Like ${Project.call(isOwn(Project.now.active) ? Project.now.cols.flat()[0] || Project.now.active : Project.now.active)}`, sub: 'The same size and colors', icon: I.copy, f: () => place({ name: '', state: Project.like(Project.now.active) }, 'the new cabinet') }, { t: 'A plain one', sub: 'The usual size', icon: Tree.ICONS.cab, f: () => place({ name: '', state: { ...Project.S.bare(G.design.read({ params: {} })), bed: G.state.bed, chosen: G.state.chosen } }, 'the new cabinet') }]; if (!Project.now.cols.length) { L[0] = { ...L[1], t: 'A cabinet' }; L.length = 1; } L.push({ t: 'One that is there already', sub: 'From My designs or a link', icon: '<path d="M3 19V5h6l2 3h10v11z"/>', f: () => { if (window.Sidebar) Sidebar.close(); Desk.choose(); } }); menu(L, by, 'What kind of cabinet?'); }
let before = null;                         // what was selected when the question came up
function place(c, text, id) {
  if (c && !Project.now.cols.length) { const n = Project.add(c, null); if (n) select({ type: 'cab', id: n }, { force: true }); return; } const st = c ? c.state : Project.item(id).state, f = Project.S.facts({ state: st }), list = Project.places(id).map(p => ({ ...p, ...p.g, g: p.g, low: p.g.low, ok: Project.fitsAt(st, p.g, id) }));
  const from = placing ? before : sel; select({ type: 'project' }); before = from; placing = { c, id, list, text }; const bar = $('it-place') || pane.insertBefore(make('div', 'it-place'), pane.firstChild); bar.id = 'it-place'; bar.hidden = false; pane.classList.add('placing'); bar.replaceChildren(make('h2', '', `Where should ${text} stand?`), make('p', 'note', 'Tap a green box in the picture, or choose here.'), ...list.map(p => { const b = button('wide', p.text, () => put(p.g)); if (!p.ok) b.append(make('small', '', 'Needs a small change to fit')); return b; }), button('linkish', 'Cancel', leavePlace)); panes.scrollTop = 0; Stage.offer(list, [f.size.w, f.size.d, f.size.h]); const h = bar.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
}
const leavePlace = () => { if (!placing) return; const s = before; endPlace(); select(s, { quiet: true }); };      // (nothing is placed: back to where one was)
function endPlace() { if (!placing) return; placing = null; $('it-place').hidden = true; pane.classList.remove('placing'); Stage.offer(null); Stage.look({ reset: true }); }
function put(g) { const p = placing; if (!p) return; endPlace(); if (p.c) { const id = Project.add(p.c, g); if (id) { select({ type: 'cab', id }, { force: true }); Stage.look({ at: { type: 'project' } }); } } else { Project.move(p.id, g); select({ type: 'cab', id: p.id }, { force: true }); Stage.look({ at: { type: 'project' } }); } }

// ---- a small menu at a button
const list = make('div'); list.id = 'wsmenu'; list.hidden = true; list.setAttribute('role', 'menu'); document.body.append(list); let menuBy = null;
let born = 0;            // (the finger that held a row and let go is not a tap on what has just come up under it)
function menu(items, by, title) {
  born = performance.now(); menuBy = by && by.getBoundingClientRect ? by : null; list.replaceChildren(...(title ? [make('p', '', title)] : []), ...items.map(x => { const b = button('', '', e => { if (e.detail && performance.now() - born < 300) return; shut(); x.f(); }); b.setAttribute('role', 'menuitem'); b.disabled = !!x.off; b.innerHTML = x.icon ? svg(x.icon) : ''; const t = make('span', '', x.t); if (x.sub) t.append(make('small', '', x.sub)); b.append(t); return b; })); list.hidden = false;
  const r = menuBy ? menuBy.getBoundingClientRect() : { left: innerWidth / 2 - 120, right: innerWidth / 2 + 120, top: innerHeight / 3, bottom: innerHeight / 3 }, w = list.offsetWidth, h = list.offsetHeight; list.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.right - w > 8 && r.left > innerWidth / 2 ? r.right - w : r.left))}px`; list.style.top = `${r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - 6 - h) : r.bottom + 6}px`; const f = list.querySelector('button:not(:disabled)'); if (f) f.focus({ preventScroll: true, focusVisible: false });
}
function shut(back) { if (list.hidden) return; list.hidden = true; if (back && menuBy && menuBy.isConnected) menuBy.focus({ preventScroll: true }); }
addEventListener('pointerdown', e => { if (!list.contains(e.target)) shut(); }, true); addEventListener('resize', () => shut()); addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); e.stopPropagation(); shut(true); } }, true);      // (Escape takes away the menu first, then the list)
list.addEventListener('keydown', e => { const B = [...list.querySelectorAll('button:not(:disabled)')], i = B.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1 + B.length, Home: 0, End: B.length - 1 }[e.key]; if (to !== undefined) { e.preventDefault(); B[to % B.length].focus(); } else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); shut(true); } });

// ---------------------------------------------------------------- the picture: tapping selects one level deeper than what is selected, or the thing beside it; twice: the thing itself
const canvas = $('stage').querySelector('canvas'), PARTS = { lock: 'extras', carry_handle: 'extras', ch_dowel: 'extras', feet: 'stand', base_feet: 'stand', floor_base: 'stand', back_code: 'marks' };
function next(h, deep) {
  if (!h) return null; const cab = { type: 'cab', id: h.id }, own = isOwn(h.id), dr = h.k !== undefined ? { type: 'drawer', id: h.id, k: h.k } : null, b = h.i !== undefined ? { type: 'bin', id: h.id, k: own ? 0 : h.k, i: h.i } : null; if (deep) return b || dr || cab;
  if (sel.type === 'project') return Project.now.items.length > 1 ? cab : dr || b && own && b || cab; if (sel.id !== h.id) return cab; if (own) return b || cab; if (sel.type === 'cab') return dr || cab;
  if (dr && h.k === sel.k && !sel.ks) return b || dr; return dr || cab;
}
let down = null, tapped = 0;
canvas.addEventListener('pointerdown', e => { down = e.isPrimary ? [e.clientX, e.clientY, Date.now()] : null; }); 
canvas.addEventListener('pointerup', e => {
  if (!on || !wideNow || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || Date.now() - down[2] > 600) return; const h = Stage.hit(e.clientX, e.clientY); if (h && h.g) { put(h.g); return; } if (placing) return;
  const twice = Date.now() - tapped < 350; tapped = Date.now(); if (!h) { if (!twice) higher(); return; } const s = next(h, twice), part = PARTS[h.unit]; select(s, { more: (e.metaKey || e.ctrlKey) && s.type === 'drawer', to: e.shiftKey, ...(part && s.type === 'cab' && same(sel, s) ? { open: 'cab-' + part } : {}) });
});
// on a phone the page's own rule stays (ui.js: a tap shows where this part has its settings). Only another cabinet, and the places for a new one, come first
G.hooks.tap = e => { if (!on || wideNow) return false; const h = Stage.hit(e.clientX, e.clientY); if (h && h.g) { put(h.g); return true; } if (placing) return true; if (!h || h.id === Project.now.active) return false; select({ type: 'cab', id: h.id }); return true; };
let sight = 0; canvas.addEventListener('pointermove', e => { if (!on || !wideNow || e.pointerType !== 'mouse' || e.buttons || Stage.turning || performance.now() - sight < 70) return; sight = performance.now(); const h = Stage.hit(e.clientX, e.clientY), s = h && !h.g ? next(h) : null; canvas.style.cursor = h ? 'pointer' : ''; Stage.hover(s && !same(s, sel) ? s : null); }); canvas.addEventListener('pointerleave', () => { if (on) Stage.hover(null); });
function higher() { if (sel.type === 'project') return; if (sel.type === 'cab') { if (Project.now.items.length > 1) select({ type: 'project' }); return; } select(sel.type === 'bin' && !isOwn(sel.id) ? { type: 'drawer', id: sel.id, k: sel.k } : { type: 'cab', id: sel.id }); }
addEventListener('keydown', e => { if (!on || !wideNow && !placing || e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]') || typing(e.target) || document.documentElement.classList.contains('intro-on')) return; if (placing) leavePlace(); else if (!ITEM.includes(UI.tab)) back(); else higher(); });
// a section opened and shown
function reveal(id) { const s = $('sec-' + id); if (!s || s.hidden) return; s.open = true; const p = panes.getBoundingClientRect(), y = s.getBoundingClientRect().top - p.top + panes.scrollTop; panes.scrollTo({ top: Math.max(0, y - 8), behavior: 'smooth' }); s.classList.remove('found'); void s.offsetWidth; s.classList.add('found'); }

// ---------------------------------------------------------------- the pages that are not about one thing: Print, My designs, Take a picture, every small setting
const back = () => { select(sel, { force: true }); };
{ const t = G.on.tab; G.on.tab = n => { t(n); if (n === 'Arrange') { UI.show('Item'); return; } if (!on) return; const item = ITEM.includes(n);
  if (!wideNow) { if (n !== 'Item') endPlace(); if (!guard) follow(n === 'Item' ? {} : undefined); return; } if (n === 'Item') { guard++; UI.show('Drawers', false, true); guard--; select({ type: 'project' }, { force: true }); return; } $('pagebar').hidden = item; pane.hidden = !item; if (item && !guard) { tellPage(); draw(); } if (item) UI.watch(); }; }
$('pageback').addEventListener('click', back); $('topphoto').addEventListener('click', () => UI.show('Photo')); $('tophow').addEventListener('click', () => $('howtoopen').click());

// ---------------------------------------------------------------- on and off
function size() { const W = innerWidth, tall = W < innerHeight && W < 1000; document.body.classList.toggle('wstall', tall); const l = tall ? Math.max(200, Math.min(W * 0.55, form.leftTall || W * 0.37)) : Math.max(190, Math.min(420, form.left || (W < 1100 ? 236 : 264))), r = Math.max(300, Math.min(560, form.right || (W < 1100 ? 326 : W > 1700 ? 440 : 372))); document.body.style.setProperty('--left', `${l}px`); document.body.style.setProperty('--right', `${r}px`); }
for (const [id, k, way] of [['sidesplit', 'left', 1], ['setsplit', 'right', -1]]) {
  const s = $(id), kk = () => k === 'left' && document.body.classList.contains('wstall') ? 'leftTall' : k, now = () => parseFloat(getComputedStyle(document.body).getPropertyValue('--' + k)), set = v => { form[kk()] = Math.round(v); size(); }; s.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); s.setPointerCapture(e.pointerId); const x = e.clientX, w = now(), go = ev => set(w + (ev.clientX - x) * way), end = () => { s.removeEventListener('pointermove', go); keepForm(); }; s.addEventListener('pointermove', go); s.addEventListener('pointerup', end, { once: true }); s.addEventListener('pointercancel', end, { once: true }); });
  s.addEventListener('keydown', e => { const d = { ArrowLeft: -16, ArrowRight: 16 }[e.key]; if (d) { e.preventDefault(); set(now() + d * way); keepForm(); } }); s.addEventListener('dblclick', () => { delete form[kk()]; keepForm(); size(); });
}
addEventListener('resize', () => { if (on) size(); });
function turn(v) {
  if (on && v === wideNow) return; const first = !on; on = true; if (!first && wideNow) { endPlace(); giveBack(); UI.aim(); } wideNow = v; document.body.classList.toggle('ws', v); for (const id of ['seek', 'setsplit']) $(id).hidden = !v; $('side').hidden = $('path').hidden = false;
  if (window.Sidebar) Sidebar.form(v); size(); quiet = true; build(); setTimeout(() => { quiet = false; });
  if (v) { if (['Arrange', 'Item'].includes(UI.tab)) UI.show('Drawers'); sel = valid(sel.type === 'project' && Project.now.items.length < 2 ? { type: 'cab', id: Project.now.active } : sel); $('pagebar').hidden = ITEM.includes(UI.tab); pane.hidden = !ITEM.includes(UI.tab); tellPage(); }
  else { $('pagebar').hidden = true; pane.hidden = UI.tab !== 'Item'; if (UI.tab === 'Arrange') UI.show('Item'); UI.refresh(); sel = derive(); }
  // who has something already goes on with it
  if (v && first && UI.tab === 'Home' && !location.hash && !(G.plainOne && Project.now.items.length < 2)) select(sel, { force: true });
  draw(); Stage.turn(true); Stage.show(sel, { reset: true, now: true });
}
Object.assign(Tree.on, { select, act, hover: s => Stage.hover(s), drop(what, d) {
  if (what === 'drawer') { const { s, to } = d; if (to.id === s.id) { const at = to.at > s.k ? to.at - 1 : to.at; if (at !== s.k) { if (s.id !== Project.now.active) select(s); const n = UI.moveTo(s.k, at, 1); if (n !== null) select({ type: 'drawer', id: s.id, k: n }, { force: true, quiet: true }); } } else { const n = Project.moveDrawers(s.id, [s.k], to.id, to.at); if (n >= 0) select({ type: 'drawer', id: to.id, k: n }, { force: true, quiet: true }); } }
  if (what === 'bin') { const { s, to } = d, i = Project.moveBin(s.id, s.k, s.i, to.id, to.k); if (i >= 0) select({ type: 'bin', id: to.id, k: to.k, i }, { force: true, quiet: true }); }
  if (what === 'lift' && Project.now.cols.flat().length > 1 && !isOwn(d.id)) place(null, Project.call(d.id), d.id); if (what === 'land') { const h = placing && Stage.hit(d.x, d.y); if (h && h.g) put(h.g); } if (what === 'away') leavePlace();
} });
{ const r = G.on.ready; G.on.ready = () => { r(); turn(wide.matches); wide.addEventListener('change', () => turn(wide.matches)); }; }
// for a problem report (report.js): how somebody else gets to where one is, without the names people gave their things
const plainWay = () => {
  const P = Project.now, n = P.cols.flat().length, o = P.own.length, C = P.cols.findIndex(c => c.includes(sel.id)), list = wideNow ? 'In the list on the left' : 'Press the button with three lines at the top left, and in the list', out = [];
  if (P.items.length > 1) out.push(`The project has ${n} cabinet${n === 1 ? '' : 's'}${o ? ` and ${o} drawer${o === 1 ? '' : 's'} of the person` : ''}. The link opens the one that was in use${C >= 0 && n > 1 ? `: number ${P.cols[C].indexOf(sel.id) + 1} from the bottom in row ${C + 1} from the left` : ''}.`);
  if (sel.type === 'project') out.push(`${list} press the first line, the project.`); else if (sel.type === 'cab') out.push(`${list} press the ${isOwn(sel.id) ? 'drawer' : 'cabinet'}.`); else out.push(`${list} press ${sel.ks ? `the drawers ${sel.ks.map(k => k + 1).join(', ')} (from the bottom)` : isOwn(sel.id) ? 'the drawer' : `drawer ${sel.k + 1} from the bottom`}${sel.type === 'bin' ? `, then bin ${sel.i + 1} under it` : ''}.`);
  return out;
};
window.Workspace = { plainWay, select, act, place, reveal, get on() { return on; }, get wide() { return wideNow; }, get sel() { return sel; } };
}
