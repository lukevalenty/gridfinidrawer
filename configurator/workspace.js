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
const I = { copy: '<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>', rm: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', up: '<path d="M12 20V5M6 11l6-6 6 6"/>', down: '<path d="M12 4v15M6 13l6 6 6-6"/>', to: '<path d="M4 12h13M12 6l6 6-6 6M20 4v16"/>', name: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', color: '<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/>', open: '<path d="M3.500 3.500h17v7h-17zM10 7h4M12 13.500V21M8.500 17.500L12 21l3.500-3.500"/>', shut: '<path d="M3.500 3.500h17v7h-17zM10 7h4M12 21v-7.500M8.500 17l3.500-3.500 3.500 3.500"/>', handle: '<path d="M4 18v-6a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v6"/>', brush: '<path d="M14 3l7 7-8 8-7-7zM6 11l-3 10 10-3"/>', several: '<path d="M3 5h8v6H3zM13 5h8v6h-8zM3 13h8v6H3zM17 14v6M14 17h6"/>', turn: '<path d="M5 5v5h5M5.500 15a7.500 7.500 0 1 0 .6-7.500L5 10"/>', print: '<path d="M4 21V3h16v18M2 21h20M4 7h16M10 7v3l2 2 2-2V7M8.500 21v-5h7v5"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>', other: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>' };
let form = (() => { try { return JSON.parse(localStorage.getItem(FORM)) || {}; } catch (_) { return {}; } })(); const keepForm = () => G.store(FORM, JSON.stringify(form));
let on = false, wideNow = false, sel = { type: 'project' }, quiet = false;
const wide = matchMedia('(min-width:701px) and (min-height:521px)'), ITEM = ['Drawers', 'Bins', 'Colors', 'Extras'], pane = $('pane-Item'), panes = $('panes');
const same = (a, b) => Tree.keyOf(a) === Tree.keyOf(b) && String(a.ks || a.is || '') === String(b.ks || b.is || ''), typing = e => /^(text|search|number)$/.test(e.type || '') || /^(TEXTAREA|SELECT)$/.test(e.tagName || '');
const isOwn = id => { const i = Project.item(id); return !!i && Project.isOwn(i.state); }, drawersOf = id => Drawers.list(Project.facts(id).get), ks = () => sel.ks || [sel.k];
// drawers of one cabinet, or bins of one drawer, can be selected together: ks, is
const beside = (a, b) => a.type === b.type && a.id === b.id && (a.type === 'drawer' || a.type === 'bin' && (a.k || 0) === (b.k || 0)), num = s => s.type === 'bin' ? s.i : s.k, group = s => s.ks || s.is || [num(s)];
const grouped = (s, l) => s.type === 'bin' ? { type: 'bin', id: s.id, k: s.k, i: l.includes(s.i) ? s.i : l[0], ...(l.length > 1 ? { is: l } : {}) } : { type: 'drawer', id: s.id, k: l.includes(s.k) ? s.k : l[0], ...(l.length > 1 ? { ks: l } : {}) };

// ---------------------------------------------------------------- the settings, each in its one place
const holder = (...ids) => ids.map(q => typeof q === 'string' ? $(q) : q).filter(Boolean), up = (id, q) => $(id).closest(q);
const inside = make('div', 'it-group'), base = make('div', 'it-group'), extra = make('div', 'it-group'), plan = make('div', 'it-group'), ask = make('div', 'it-group'), mine = {}; ask.id = 'it-ask';
for (const n of ['binsize', 'binhint', 'binmany', 'drawerdo', 'cabsize', 'addmore', 'fits', 'looks', 'stands', 'every', 'bindo', 'bincolor', 'projdo', 'standing', 'numbers', 'others', 'newer']) { mine[n] = make('div', 'it-group'); mine[n].id = 'it-' + n; }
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
  ['cab', 'every', 'What the drawers share', () => [mine.every], false, () => { const S = Shared.drawers(G.drawers(), G.state.paint, G.state.bed, { drawer_slides: V('drawer_slides'), handle_style: V('handle_style'), label_holder: V('label_holder') }), n = new Set(Object.values(S).flatMap(s => s.odd)).size; return n ? { of: 'odd' + n, dots: [make('i', 'odd'), `${n} different`] } : Object.values(S).every(s => s.ks.length < 2 || s.some) && new Set(G.drawers().map(d => d.v)).size === 1 ? 'All alike' : ''; }, () => G.drawers().length > 1],
  ['cab', 'extras', 'Lock, handle on top and more', () => [...holder('use', 'usecards', 'usenote', 'extras', 'xjoin')], false, () => [V('carry_handle') && 'Carry handle', V('drawer_lock') !== 'none' && 'Lock', V('covered_drawers') && 'Covers'].filter(Boolean).join(', ') || 'None'],
  ['cab', 'colors', 'Colors', () => [Object.assign(button('wide', 'Change the colors'), { id: 'colorsopen' })], false, () => inUse()],
  ['cab', 'load', 'How heavy are the things?', () => holder('load', 'loadcards', 'loadnote', 'strain0'), false, () => ({ light: 'Craft supplies', medium: 'Small tools', heavy: 'Screws and bolts', very_heavy: 'Solid metal' })[G.state.load]],
  ['cab', 'stand', 'Where it stands, and feet', () => holder('standseg', 'standhigh', 'standnote', mine.standing, 'h-feet', 'feetseg', 'feetnote', 'stackbox'), false, () => `${Drawers.BASES[V('floor_base')] ? 'Floor' : 'Table or shelf'}, ${V('feet') ? { printed: 'rubber feet', push_in: 'rubber feet', solid: 'solid feet' }[V('feet_style')] || 'feet' : 'no feet'}`],
  ['cab', 'marks', 'Names and symbols on the parts', () => [...$('way-marks').children].filter(e => e.tagName !== 'SUMMARY'), false, () => { const o = $('ink').selectedOptions[0]; return o ? o.textContent : ''; }],
  ['cab', 'others', 'The other cabinets', () => [mine.others], false, null, () => Project.now.cols.flat().length > 1],
  ['drawer', 'base', 'Height, sliders, handle and color', () => [base], true, null, null, true],
  ['drawer', 'inside', 'What goes inside', () => [inside, plan], true, () => insideNow()],
  ['drawer', 'more', 'Label and more', () => [extra], false, () => UI.oddLabel() ? { of: 'odd', dots: [make('i', 'odd'), 'Only here'] } : ''],
  ['bin', 'above', 'Where it stands', () => [mine.binhint], true, null, null, true],
  ['bin', 'ask', 'This bin', () => [mine.binsize, ask], true, null, () => !sel.is],
  ['bin', 'many', 'These bins', () => [mine.binmany], true, null, () => !!sel.is],
  ['bin', 'colors', 'Color of all bins', () => [mine.bincolor], false],
];
const moved = [], secs = [];
const lend = (el, to) => { const c = document.createComment(''); if (el.parentNode) { el.replaceWith(c); moved.push([el, c]); } to.append(el); };
function build() {
  if (!pane.children.length) {
    pane.innerHTML = '<div class="it-head"><span id="it-icon" aria-hidden="true"></span><div><p id="it-kind"></p><h2 id="it-title" tabindex="-1"></h2><input type="text" id="it-name" maxlength="60" autocomplete="off" enterkeyhint="done" aria-describedby="it-kind"></div></div><p class="note" id="it-namenote"></p><div id="it-do" role="toolbar" aria-label="What to do with it"></div><p id="it-multi" hidden><span role="status"></span> <button type="button" class="linkish"></button></p>'; $('it-multi').querySelector('button').addEventListener('click', () => { const was = multi || group(sel).length > 1; if (group(sel).length > 1) { multi = false; select(grouped(sel, [num(sel)])); } multi = !was; panel(); });
    for (const [who, key, title, , start, , , bare] of SECTIONS) { const d = make('details', 'sec' + (bare ? ' bare' : '')), s = make('summary'), b = make('div', 'secin'), id = `${who}-${key}`; d.id = 'sec-' + id; s.append(make('span', 'st', title), make('small')); d.append(s, b); d.open = (form.open || {})[id] ?? start; d.addEventListener('toggle', () => { if (quiet) return; form.open = { ...(form.open || {}), [id]: d.open }; keepForm(); }); pane.append(d); }
    const m = button('linkish', 'Every small setting', () => UI.show('All')); m.id = 'it-all'; pane.append(m); wire();
  }
  secs.length = 0; mine.addcab = mine.addcab || make('div', 'it-group');
  if (!wideNow) { for (const s of SECTIONS) { const el = $(`sec-${s[0]}-${s[1]}`), own = s[0] === 'project' && s[1] !== 'printer'; el.hidden = true; if (own) { el.querySelector('.secin').append(...s[3]()); secs.push({ who: s[0], key: s[1], el, say: s[5], when: s[6] }); } } return; }
  for (const [to, l] of [[base, ['row-height', 'row-slides', 'row-pull', 'row-colors']], [inside, ['h-bottom', 'bkinds', 'lanekinds', 'thinner', 'keysbox', 'comps', 'bottomnote']], [extra, ['row-label', 'row-words', 'strain1', 'slidenote', 'thinpullnote', 'buildbox', 'stopbox', 'thinstopbox', 'firmbox', 'xpdrawers']]]) for (const e of l) lend($(e), to);
  for (const e of ['binsay', 'binplan', 'binsel', 'binodd', 'binwrong']) lend($(e), plan); lend($('binadd').parentNode, plan); for (const e of ['binfixbox', 'binclear']) lend($(e), plan);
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
  if (sel.is) return { kind: `Bins in ${isOwn(sel.id) ? Project.call(sel.id) : Tree.nameOfDrawer(G.drawers()[sel.k], sel.k)}`, title: `${sel.is.length} bins together` };
  const q = BinsUI.list(sel.k)[sel.i], w = BinsUI.word(sel.k, sel.i); return { ...(w ? { value: w.text, label: 'Word on the bin', hint: BinsUI.name(q) === w.text ? 'Bin' : BinsUI.name(q) } : {}), kind: `Bin in ${isOwn(sel.id) ? Project.call(sel.id) : Tree.nameOfDrawer(G.drawers()[sel.k], sel.k)}`, title: q ? BinsUI.name(q) : 'Bin' };
}
const DO = {
  project: [], cab: [['copy', 'Copy'], ['to', 'Move'], ['rm', 'Remove']], drawer: [['up', 'Up'], ['down', 'Down'], ['copy', 'Copy'], ['to', 'Move to…'], ['rm', 'Remove']], bin: [['turn', 'Turn'], ['copy', 'Copy'], ['to', 'Move to…'], ['rm', 'Remove']],
};
function actions(s) {
  const out = []; if (s.type === 'cab') { out.push(['copy', 'Copy']); if (Project.now.cols.flat().length > 1 && !isOwn(s.id)) out.push(['to', 'Move']); if (Project.now.items.length > 1) out.push(['print', 'Print'], ['share', 'Share'], ['rm', 'Remove']); return out; }
  if (s.type === 'drawer') { const L = drawersOf(s.id), [lo, hi] = s.ks ? [0, 0] : Drawers.places(L, s.k, 1); if (!s.ks) out.push(['up', 'Up', s.k >= hi], ['down', 'Down', s.k <= lo], ['copy', 'Copy']); if (Project.now.cols.flat().length > 1) out.push(['to', 'Move']); if (!s.ks) out.push(['print', 'Print']); out.push(['rm', 'Remove', L.length <= (s.ks || [0]).length]); return out; }
  if (s.type === 'bin') return [...(!wideNow && !s.is && binsAt(s.id, s.k || 0).length > 1 ? [['several', 'Select several']] : []), ...(s.is ? [] : [['other', 'Swap'], ['turn', 'Turn']]), ['copy', 'Copy'], ...(places(s).length ? [['to', 'Move']] : []), ['rm', 'Remove']]; return [];
}
function panel() {
  if (!on || !wideNow && sel.type !== 'project') return; const own = sel.type === 'cab' && isOwn(sel.id), who = own ? 'own' : sel.type, n = names(); pane.dataset.type = who; pane.classList.toggle('one', sel.type === 'drawer' && !sel.ks); pane.classList.toggle('lots', !!sel.is);
  $('it-icon').innerHTML = svg(Tree.ICONS[own ? 'own' : sel.type]); $('it-kind').textContent = n.kind; $('it-title').textContent = n.title; pane.setAttribute('aria-label', `Settings: ${n.title}`);
  { const i = $('it-name'), has = n.label !== undefined && !n.note; $('it-title').classList.toggle('sr', has); i.hidden = !has; i.setAttribute('aria-label', n.label || ''); i.title = n.label || ''; if (document.activeElement !== i) i.value = n.value; i.placeholder = n.hint || ''; $('it-namenote').textContent = n.note || ''; }
  const A = actions(sel), key = JSON.stringify([sel.type, A]); if ($('it-do').dataset.key !== key) { $('it-do').dataset.key = key; $('it-do').replaceChildren(...A.map(([k, t, off]) => { const b = button('', '', () => act(k, sel, b)); b.dataset.do = k; b.innerHTML = svg(I[k]) + `<span>${t}</span>`; b.disabled = !!off; return b; })); }
  { const m = $('it-multi'), bins = sel.type === 'bin', n = bins ? BinsUI.list(sel.k || 0).length : sel.type === 'drawer' ? G.drawers().length : 0, what = bins ? 'bins' : 'drawers', lots = group(sel).length > 1; if (n < 2) multi = false; m.hidden = n < 2; m.classList.toggle('on', multi || lots); m.querySelector('span').textContent = lots ? 'What you change here is for all of them.' : multi ? `Tap the other ${what} in the list or in the picture.` : ''; m.querySelector('button').textContent = multi || lots ? 'Only one again' : `Change several ${what} together`; }
  // what drawers share with each other stands under the drawer, or for all of them under the cabinet
  const put = (el, id) => { const to = document.querySelector(`#sec-${id} .secin`); if (el.parentNode !== to) to.append(el); };
  if (wideNow) { if (who === 'cab') { mine.every.append(base, inside, extra); } else if (who === 'drawer') { put(base, 'drawer-base'); put(inside, 'drawer-inside'); put(extra, 'drawer-more'); } if (who === 'own') put(plan, 'own-ownbins'); else if (who === 'bin') { put(plan, 'bin-above'); if (!mine.binhint.children.length) mine.binhint.append(make('p', 'note')); mine.binhint.firstChild.textContent = sel.is ? 'Drag one of them: the others come along.' : 'Drag it to another place.'; } else { put(plan, 'drawer-inside'); } }
  const L = G.drawers(), takes = who === 'drawer' && !sel.ks && (L[sel.k].type === 'bins' || L[sel.k].low); plan.hidden = who === 'drawer' && !takes;
  // one without squares shows its own bottom first. The way to bins comes after it, small: they would take its bottom away
  if (who === 'drawer') {
    const d = L[sel.k], other = takes && !['gridfinity', 'things'].includes(d.bottom), at = [sel.id, d.bottom, d.text, sel.k].join(); if (!mine.tobins) { mine.tobins = button('linkish', 'Put bins in it instead', () => { binsFor = binsFor ? '' : mine.tobins.at; panel(); if (binsFor) UI.toView(plan, 0.02); }); mine.tobins.id = 'it-tobins'; }
    if (binsFor !== at) binsFor = ''; mine.tobins.at = at; mine.tobins.hidden = !other; mine.tobins.setAttribute('aria-expanded', String(!!binsFor)); if (other) { inside.after(mine.tobins, plan); plan.hidden = !binsFor; } else if (takes) inside.after(plan);
  }
  if (who === 'drawer' || who === 'cab') UI.front(); if (who === 'project') project(); if (who === 'bin') bin(); if (who === 'cab') { Desk.others(mine.others, sel.id); Desk.newerNote(mine.newer, sel.id); }
  for (const s of secs) { const show = s.who === who && (!s.when || s.when()); s.el.hidden = !show; if (show) { const t = s.say ? s.say() : '', m = s.el.querySelector('summary small'); if (t && t.dots) { if (m.dataset.of !== t.of) { m.dataset.of = t.of; m.replaceChildren(...t.dots); } } else if (m.textContent !== (t || '') || m.dataset.of) { delete m.dataset.of; m.textContent = t || ''; } } }
  $('it-all').hidden = !wideNow || who === 'project' || who === 'bin';
}
let binsFor = '', high = null;
// what several bins have in common: their height
function bins() {
  high = high || BinsUI.heightRow(mine.binmany); high(sel.k || 0, sel.is);
}
// the colors a cabinet has now, as dots
function inUse() { const l = UI.usedNow([]).slice(0, 6); return { of: l.map(f => f.code).join(), dots: [make('span', 'sr', l.map(f => f.name).join(', ')), ...l.map(f => Colors.dot(f))] }; }
// what a drawer holds, in a few words
function insideNow() {
  const L = G.drawers(), D = ks().map(k => L[k]), same = f => new Set(D.map(f)).size === 1; if (!same(d => d.bottom)) return 'Mixed'; const d = D[0], n = d.things.length;
  if (d.bottom === 'dividers') return 'Compartments'; if (d.bottom === 'flat') return 'Open, flat bottom'; if (d.lane) return `${same(x => Drawers.lanes(x, V('grid_width'))) ? Drawers.lanes(d, V('grid_width')) + ' ' : ''}${Bottoms.LANES[d.lane].name.toLowerCase()}`;
  if (D.length > 1) return ''; const free = V('grid_width') * V('grid_depth') - Things.squares(d.things); return n ? `${n} ${n > 1 ? 'bins' : 'bin'}, ${free ? `${free} ${free > 1 ? 'squares' : 'square'} free` : 'full'}` : 'Empty';
}
// wider or deeper: the same answers as under More (bins_ui.js), always in sight. Kinds whose first question is their size have them there already
const SIZES = [['Wide', 'Squares wide', 3], ['Deep', 'Squares deep', 4]]; let sizers = null;
function binSize() {
  const g = mine.binsize; if (!sizers) sizers = SIZES.map(([t, name]) => { const w = make('div', 'num'), s = make('div', 'stepper'), h = make('span'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', t); h.append(make('b', '', t)); w.append(h, s); g.append(w); return UI.stepper(s, t, d => { const b = ask.querySelector(`[aria-label="${name} ${d > 0 ? 'more' : 'less'}"]`); if (b) b.click(); }, x => { const i = [...ask.querySelectorAll('.bb-num')].find(e => e.querySelector('label').textContent === name), v = Math.round(Number(x.replace(',', '.'))); if (!i || !(v > 0)) return 'Type a number of squares, for example 2.'; const f = i.querySelector('input'); f.value = v; f.dispatchEvent(new Event('change')); return ''; }); });
  const q = BinsUI.list(sel.k)[sel.i], b = ask.querySelector('[aria-label="Squares wide more"]'); g.hidden = !q || !b || !b.closest('#bbmore'); if (g.hidden) return;
  SIZES.forEach(([, name, n], i) => { const v = q[n], off = x => { const e = ask.querySelector(`[aria-label="${name} ${x}"]`); return !e || e.disabled ? 'No' : ''; }; sizers[i](String(v), `${v * 42} mm`, off('less'), off('more')); });
}
function bin() {
  if (sel.is) { BinsUI.home(); bins(); } else { BinsUI.ask(sel.k, sel.i, ask); binSize(); } if (!mine.bins) { mine.bincolor.append(mine.bins = make('div', 'quicks')); mine.bins.setAttribute('role', 'group'); mine.bins.setAttribute('aria-label', 'Color of all bins'); }
  UI.dots(mine.bins, UI.handy('bins', [], 12), Paint.groupFilament(G.state.paint, 'bins', 'body', G.state.bed), c => { G.slot('group', 'bins', 'body', c); G.repaint(); G.save(); }, () => Colors.pick({ scope: 'group', k: 'bins', what: 'body', name: 'Bins' }));
}
// ---- the project
function project() {
  const P = Project.now, n = P.cols.flat().length, a = mine.addmore, key = JSON.stringify([P.cols, P.own, P.items.map(i => [i.id, Project.call(i.id), i.state])]); if (a.dataset.key !== key) {
    a.dataset.key = key; const line = id => { const f = Project.facts(id), own = isOwn(id), b = button('it-line', '', () => select({ type: 'cab', id })), t = make('span'); b.innerHTML = svg(Tree.ICONS[own ? 'own' : 'cab']); t.append(make('b', '', Project.call(id)), make('small', '', own ? `${(f.get('own_drawer_things') || []).length} bins` : [Project.where(id) === 'alone' ? '' : Project.where(id), Rules.outside(f.get).map(Math.round).join(' × ') + ' mm'].filter(Boolean).join(', '))); b.append(t); return b; };
    const add = make('div', 'two'); add.append(button('primary', '+ Add a cabinet', e => act('add cab', { type: 'project' }, e.currentTarget)), button('', '+ A drawer you have', () => act('add own', { type: 'project' }))); a.replaceChildren(...P.cols.flat().map(line), ...P.own.map(line), add);
  }
  if (n > 1) { Desk.fits(mine.fits); Desk.looks(mine.looks); Desk.stands(mine.stands); Desk.numbers(mine.numbers); }
  if (!mine.projdo.children.length) mine.projdo.append(button('wide', 'Get print file', () => UI.show('Print')), button('wide', 'Share', () => $('share').click()), button('wide', 'My projects', () => UI.show('Designs')));
}
// a name is there to be written over: tapped once, all of it is marked, and tapping again puts the cursor into it
document.addEventListener('focusin', e => { const i = e.target; if (i.matches && i.matches('#it-name, #cab input[type=text], input[type=number]') && i.value) setTimeout(() => { if (document.activeElement === i) i.select(); }); });
function wire() {
  const n = $('it-name'); n.addEventListener('change', () => { clearTimeout(soon); act('name', sel, n.value); }); let soon = 0; n.addEventListener('input', () => { clearTimeout(soon); const s = sel, v = n.value, r = Tree.el(s); if (r && v.trim()) r.querySelector('.tname').textContent = v; if (s.type === 'drawer' || s.type === 'bin') soon = setTimeout(() => { if (same(s, sel) && document.activeElement === n) act('name', s, v); }, 500); }); n.addEventListener('keydown', e => { if (e.key !== 'Enter') return; n.blur(); if (sel.type !== 'bin' || sel.is) return;      // (one bin after the other gets its word)
    for (let i = sel.i + 1; i < BinsUI.list(sel.k || 0).length; i++) if (BinsUI.word(sel.k || 0, i)) { select({ type: 'bin', id: sel.id, k: sel.k, i }, { keys: true }); n.focus({ preventScroll: true }); n.select(); return; } });
}

// ---------------------------------------------------------------- selecting
function valid(s) {
  if (s.type === 'project') return s; if (!Project.item(s.id)) return { type: 'project' }; if (s.type === 'cab') return s; const own = isOwn(s.id); if (own && s.type === 'drawer') return { type: 'cab', id: s.id };
  const D = own ? null : drawersOf(s.id); if (!own && !D[s.k]) return { type: 'cab', id: s.id }; if (s.type === 'drawer') { const k = s.ks && s.ks.filter(x => D[x]); if (s.ks && k.length < 2) { const { ks, ...one } = s; return one; } return s; }
  const list = own ? Project.facts(s.id).get('own_drawer_things') || [] : D[s.k].things; if (list[s.i] && s.is) { const l = s.is.filter(i => list[i]); return l.length === s.is.length && l.length > 1 && l.includes(s.i) ? s : grouped(s, l); } return list[s.i] ? s : own ? { type: 'cab', id: s.id } : { type: 'drawer', id: s.id, k: s.k };
}
let multi = false;                        // (picking several drawers by tapping, without a key held down)
let guard = 0;                            // (what is told to the parts of the page that is there already does not come back as something the person did)
function tellPage() { if (!wideNow) return; guard++; try { UI.aim(sel.type === 'drawer' || sel.type === 'bin' && !isOwn(sel.id) ? ks() : null); if (sel.type === 'drawer' && !sel.ks || sel.type === 'bin' || sel.type === 'cab' && isOwn(sel.id)) BinsUI.choose(sel.k || 0, sel.type === 'bin' ? sel.i : -1, sel.is); } finally { guard--; } }
function select(s, how = {}) {
  if (multi && wideNow && !how.keys && !how.quiet) { if (beside(s, sel) && !how.force) how = { ...how, more: true }; else multi = false; }
  if (how.more && beside(s, sel)) { const set = new Set(group(sel)), n = num(s); if (set.has(n) && set.size > 1) set.delete(n); else set.add(n); s = grouped(s, [...set].sort((a, b) => a - b)); }
  else if (how.to && beside(s, sel) && num(s) !== num(sel)) { const a = sel.from ?? num(sel), l = []; for (let k = Math.min(a, num(s)); k <= Math.max(a, num(s)); k++) l.push(k); s = { ...grouped(s, l), from: a }; }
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
  const id = Project.now.active, t = UI.tab; if (t === 'Item') return { type: 'project' }; const cab = { type: 'cab', id }; if (t === 'Bins') { const own = isOwn(id), k = BinsUI.at, i = BinsUI.sel; return valid(i >= 0 ? { type: 'bin', id, k: own ? 0 : k, i, ...(BinsUI.also.length > 1 ? { is: BinsUI.also } : {}) } : own || k < 0 ? cab : { type: 'drawer', id, k }); }
  if (t !== 'Drawers' || isOwn(id)) return cab; const l = UI.picks; return valid(!l.length ? cab : { type: 'drawer', id, k: l[l.length - 1], ...(l.length > 1 ? { ks: l } : {}) });
}
const follow = how => { const s = derive(), was = sel; sel = s; draw(); if (window.Stage) Stage.show(sel, how || (same(s, was) ? { stay: true } : {})); };
// the size in the picture is that of the selected thing
function dims() {
  const el = $('dims'), P = Project.now, inch = l => l.map(v => (v / 25.4).toFixed(1)).join(' × ') + ' in', put = (t, more) => el.replaceChildren(t, make('small', '', more)), three = (l, more) => put(`${l.map(Math.round).join(' × ')} mm`, `${inch(l)}. ${more}`);
  if (sel.type === 'project') { const n = P.cols.flat().length; if (n > 1) three(Project.size(), 'The whole project, closed'); else if (n) three(Rules.outside(Project.facts(P.cols[0][0]).get), 'Width, depth, height, closed'); else UI.sized(); return; }
  const now = valid(sel); if (now !== sel) return;          // (it is gone just now: after() selects another one and comes back here)
  if (sel.type === 'cab') return; const get = Project.facts(sel.id).get;
  if (sel.type === 'bin') { const q = BinsUI.list(sel.k)[sel.i]; if (!q) return; if (sel.is) { put(`${sel.is.length} bins`, 'Selected together'); return; } three([q[3] * 42 - 0.5, q[4] * 42 - 0.5, Things.look(q, BinsUI.room(sel.k), V('bin_label_style')).high], 'This bin: width, depth, height'); return; }
  const L = drawersOf(sel.id), d = L[sel.k], l = [42 * get('grid_width'), 42 * get('grid_depth')]; if (!d) return; if (sel.ks) { put(`${sel.ks.length} drawers`, `Each ${l.join(' × ')} mm inside`); return; }
  put(`${l.join(' × ')} mm inside`, `${inch(l)}. ${Drawers.mm(d) ? `This drawer is ${Math.round(Drawers.mm(d))} mm high` : 'This drawer'}`);
}
G.hooks.dims = () => { if (on) dims(); };
// one cabinet in the picture without the others, and back
function loneButton() { const b = $('lone'), show = wideNow && Project.now.cols.flat().length > 1 && (Stage.alone || sel.type !== 'project' && !isOwn(sel.id)); b.hidden = !show; const t = Stage.alone ? 'Show all cabinets' : 'Only this cabinet'; if (b.textContent !== t) b.textContent = t; b.setAttribute('aria-pressed', String(Stage.alone)); }
$('lone').addEventListener('click', () => { Stage.alone = !Stage.alone; loneButton(); });
let last = ''; const whatIs = () => JSON.stringify([sel.type, sel.id, sel.k, sel.ks, sel.i, sel.is]);
function draw(how = {}) { if (sel.type !== 'project' && !Project.item(sel.id)) sel = valid(sel); { const now = whatIs(); if (last && now !== last) UI.moved(); last = now; } document.body.dataset.sel = sel.type; document.body.classList.toggle('wsall', sel.type === 'project' && Project.now.items.length > 1); Tree.draw(sel); path(); panel(); if (sel.type !== 'cab') dims(); else UI.sized(); loneButton(); if (how.top) panes.scrollTop = 0; }
// the design changed: the numbers of drawers and bins can be others now
function after() {
  if (!on) return; if (!wideNow) { if (guard) return; const was = sel.id; sel = derive(); draw(); Stage.refresh(); Stage.show(sel, { stay: sel.id === was }); return; } const own = sel.type !== 'project' && isOwn(sel.id), was = sel.id; if (sel.type !== 'project' && sel.id !== Project.now.active) sel = { type: 'cab', id: Project.now.active };
  if (sel.type === 'drawer' && UI.many && sel.ks) sel = { ...sel, ks: UI.many.slice(), k: UI.many[0] }; else if ((sel.type === 'drawer' || sel.type === 'bin' && !own) && !sel.ks && UI.picked >= 0) sel = { ...sel, k: UI.picked }; if (sel.type === 'bin' && BinsUI.sel >= 0) { const { is, ...one } = sel, l = BinsUI.also; sel = { ...one, i: BinsUI.sel, ...(l.length > 1 ? { is: l } : {}) }; }
  const v = valid(sel); if (v !== sel) { sel = v; tellPage(); } draw(); Stage.refresh(); Stage.show(sel, { stay: sel.id === was });
}
{ const c = G.on.changed; G.on.changed = () => { c(); after(); }; }
// on a phone: another drawer in the list is another one in the picture and in the line above it
G.on.picked = () => { if (on && !wideNow && !guard && UI.tab === 'Drawers' && !same(derive(), sel)) follow(); };
BinsUI.adding = () => multi && wideNow;
BinsUI.seen = (k, i) => { if (!on || guard) return; if (!wideNow) { if (UI.tab === 'Bins') follow(); return; } const own = isOwn(Project.now.active); if (i >= 0) { const l = BinsUI.also, s = { type: 'bin', id: Project.now.active, k, i, ...(l.length > 1 ? { is: l } : {}) }; if (!same(sel, s)) { sel = s; draw({ top: true }); Stage.show(sel); } } else if (sel.type === 'bin') { sel = own ? { type: 'cab', id: sel.id } : { type: 'drawer', id: sel.id, k: sel.k }; draw(); Stage.show(sel, { stay: true }); } };

// ---------------------------------------------------------------- where one is
function path() {
  const el = $('path'), parts = [[{ type: 'project' }, Project.title]]; if (sel.type !== 'project') { parts.push([{ type: 'cab', id: sel.id }, Project.call(sel.id)]); if (sel.type === 'drawer' || sel.type === 'bin' && !isOwn(sel.id)) parts.push([{ type: 'drawer', id: sel.id, k: sel.k }, sel.ks ? `${sel.ks.length} drawers` : Tree.nameOfDrawer(G.drawers()[sel.k], sel.k)]); if (sel.type === 'bin') parts.push([sel, sel.is ? `${sel.is.length} bins` : names().title]); }
  const key = JSON.stringify([wideNow, parts]); if (el.dataset.key === key) return; el.dataset.key = key;
  if (!wideNow) { const b = button('', '', () => Sidebar.open(b)); b.append(...parts.flatMap(([, t], i) => i ? [make('i', '', '›'), make('span', '', t)] : [make('span', '', t)])); b.setAttribute('aria-label', `You are at ${parts.map(p => p[1]).join(', ')}. Open the list`); el.replaceChildren(b); return; }
  el.replaceChildren(...parts.flatMap(([s, t], i) => { const b = button('', t, () => select(s)); if (i === parts.length - 1) b.setAttribute('aria-current', 'location'); return i ? [make('i', '', '›'), b] : [b]; })); $('pageback').querySelector('span').textContent = `Back to ${parts[parts.length - 1][1]}`;
}

// ---------------------------------------------------------------- what can be done
// the common things to do with it: in its menu in the list and in the one in the picture (right click, or a finger held on it). One list of them, the same words and commands as in the settings
function common(s, more) {
  const cmd = actions(s).map(([k, t, off]) => ({ k, t, icon: I[k], off, f: () => act(k, s, more) })), pick = (...l) => l.flatMap(k => cmd.filter(x => x.k === k)), one = !s.ks && !s.is, name = { t: 'Rename', icon: I.name, f: () => rename(s, more) };
  if (s.type === 'project') return [name]; if (s.type === 'cab') {
    if (isOwn(s.id)) return [name, { t: 'Add a bin', icon: PLUS, f: () => act('add bin', s) }, ...pick('copy', 'print', 'rm')]; const mine = s.id === Project.now.active, X = UI.extra('carry_handle'), has = mine && V('carry_handle'), full = mine && $('adddrawer').disabled;
    return [name, { t: 'Color', icon: I.color, f: () => { select(s, { force: true }); if (wideNow) reveal('cab-colors'); else UI.show('Colors'); } }, { t: 'Add a drawer', icon: PLUS, off: full, sub: full ? 'There is no room for another one.' : '', f: () => act('add drawer', s) },
      ...(mine ? [{ t: has ? 'Take the handle off the top' : 'Handle on top', icon: I.handle, off: !has && !!X.off, sub: has ? '' : X.off, f: () => X.set(!has) }] : []), ...pick('copy', 'to', 'print', 'rm')];
  }
  if (s.type === 'bin') return [...(one && BinsUI.word(s.k || 0, s.i) ? [name] : []), ...pick('several', 'other', 'turn', 'copy', 'to', 'rm')];
  const out = same(sel, s) && Stage.out > 0; return [...(one ? [{ t: out ? 'Close' : 'Open', icon: out ? I.shut : I.open, f: () => { if (same(sel, s)) Stage.press(); else select(s); } }, name] : []), { t: 'Color', icon: I.color, f: () => { select(s); UI.frontColor(); } }, ...pick('copy'),
    ...(one ? [{ t: 'Copy its settings', sub: 'Height, sliders, handle, color', icon: I.brush, f: () => act('take', s) }] : []), ...(looks ? [{ t: `Settings of ${looks.name}`, sub: 'Put them on this drawer', icon: I.brush, f: () => act('give', s) }] : []), ...pick('to', 'print', 'rm')];
}
const PLUS = '<path d="M12 5v14M5 12h14"/>', titleOf = s => s.ks ? `${s.ks.length} drawers` : s.is ? `${s.is.length} bins` : s.type === 'project' ? Project.title : s.type === 'cab' ? Project.call(s.id) : s.type === 'drawer' ? Tree.nameOfDrawer(drawersOf(s.id)[s.k], s.k) : BinsUI.name(binsAt(s.id, s.k || 0)[s.i]);
// a new name: where one can see it. In the list for one who opened the menu there; from the picture on the drawer's label itself, or in the settings
function rename(s, by) {
  if (!by || !by.spot) { Tree.rename(s); return; } if (s.type === 'drawer' && Grips.write(s)) return; if (wideNow) { act('words', s); return; }
  if (s.type === 'bin') { BinsUI.open(s.k || 0, s.i); return; } Sidebar.open(); Tree.rename(s);
}
const places = s => { const out = []; for (const id of [...Project.now.cols.flat(), ...Project.now.own]) { if (isOwn(id)) { if (!(id === s.id)) out.push({ id, k: 0, text: Project.call(id) }); continue; } const L = drawersOf(id); for (let k = L.length - 1; k >= 0; k--) if ((L[k].type === 'bins' || L[k].low) && !(id === s.id && k === s.k)) out.push({ id, k, text: Tree.nameOfDrawer(L[k], k), of: Project.now.items.length > 1 ? Project.call(id) : '' }); } return out; };
function act(what, s, more) {
  if (what === 'menu') { menu(common(s, more), more, titleOf(s)); return; }
  if (what === 'settings') { select(s); const q = [...pane.querySelectorAll('input,button,select,summary')].find(e => e.offsetParent && !e.disabled); if (q) q.focus(); return; }
  if (what === 'name') { nameIt(s, more); return; } if (what === 'words') { select(s); const i = wideNow && [$('it-name'), ...ask.querySelectorAll('input[type=text]')].find(e => e.offsetParent); if (i) { i.focus(); i.select(); } return; }
  if (what === 'add bin' && !wideNow) { select(s); if (s.type === 'drawer') { UI.show('Bins'); BinsUI.choose(s.k, -1); } BinsUI.add(s.type === 'cab' ? 0 : s.k, more); return; }      // (more: the square that was tapped in the picture)
  if (what === 'add bin') { if (sel.id !== s.id || sel.type === 'project') select(s); BinsUI.add(s.type === 'cab' ? 0 : s.k, more); return; }
  if (what === 'add drawer') { select({ type: 'cab', id: s.id }); addDrawer(); return; } if (what === 'add cab') { newCabinet(more); return; } if (what === 'add own') { const id = Project.add({ name: '', state: Project.ownDrawer() }, null, 'Your drawer is there now. Say how big it is inside.'); if (id) select({ type: 'cab', id }, { force: true }); return; }
  if (s.type !== 'project' && s.id !== Project.now.active) select(s, { stayPage: false, quiet: true });
  if (what === 'colors') { if (wideNow) { const at = { cab: 'cab-colors', drawer: 'drawer-base', bin: 'bin-colors' }[isOwn(s.id) && s.type === 'cab' ? '' : s.type]; if (at && $('sec-' + at)) reveal(at); } return; }
  if (what === 'print') { Desk.print(s.id, s.type === 'drawer' ? s.k : undefined); if (window.Sidebar) Sidebar.close(); return; }
  if (s.type === 'cab') {
    if (what === 'share') { Desk.share(s.id); return; }
    if (what === 'copy') { place({ ...Project.item(s.id), name: '' }, `the copy of ${Project.call(s.id)}`); return; } if (what === 'to') { place(null, Project.call(s.id), s.id); return; }
    if (what === 'rm') { const at = Project.now.cols.flat().concat(Project.now.own).indexOf(s.id); if (Project.remove([s.id])) { const l = Project.now.cols.flat().concat(Project.now.own); select({ type: 'cab', id: l[Math.min(at, l.length - 1)] }, { force: true, quiet: true }); } } return;
  }
  if (s.type === 'drawer') {
    if (what === 'take') { looks = UI.looksOf(s.k); UI.tell(`Now press ... at another drawer, and “Settings of ${looks.name}”.`); return; } if (what === 'give') { UI.giveLooks(looks, s.ks || [s.k]); return; }
    if (what === 'up' || what === 'down' || what === 'order') { const to = UI.moveTo(s.k, what === 'order' ? more : s.k + (what === 'up' ? 1 : -1), 1); if (to !== null && !wideNow && what === 'order') return; /* (pulled in the picture of a phone: it is selected still, and the list stays as it is) */ if (to !== null) { const keys = $('tree').contains(document.activeElement); select({ ...s, k: to }, { quiet: true }); if (keys) Tree.focus(); } return; }
    if (what === 'copy') { const n = G.drawers().length; UI.use('copy'); if (G.drawers().length > n) select({ type: 'drawer', id: s.id, k: s.k + 1 }, { quiet: true }); return; }
    if (what === 'rm') { const l = s.ks || [s.k], L = G.drawers(), t = s.ks ? `${l.length} drawers` : Tree.nameOfDrawer(L[s.k], s.k); if (L.length <= l.length) { UI.tell('A cabinet needs one drawer.'); return; } const rest = L.map((_, k) => k).filter(k => !l.includes(k)); sel = { type: 'cab', id: s.id }; tellPage(); UI.redo(rest.map(k => L[k]), rest); UI.tell(`${t} ${s.ks ? 'are' : 'is'} gone.`, true); select({ type: 'drawer', id: s.id, k: Math.min(l[0], rest.length - 1) }, { force: true, quiet: true }); return; }
    if (what === 'to') { const C = Project.now.cols.flat().filter(id => id !== s.id); menu(C.map(id => ({ t: Project.call(id), icon: Tree.ICONS.cab, f: () => { const to = Project.moveDrawers(s.id, s.ks || [s.k], id, drawersOf(id).length); if (to >= 0) select({ type: 'drawer', id, k: to }, { force: true, quiet: true }); } })), more, 'Which cabinet?'); } return;
  }
  if (s.type === 'bin') {
    if (what === 'several') { if (window.Sidebar) Sidebar.close(); UI.show('Bins'); BinsUI.several(s.k || 0, s.i); return; }
    if (what === 'turn') { BinsUI.tools.turn(); return; } if (what === 'copy') { BinsUI.tools.copy(); return; } if (what === 'rm') { BinsUI.tools.remove(); return; } if (what === 'other') { BinsUI.open(s.k, -1, { instead: s.i }); return; }
    if (what === 'to') menu(places(s).map(p => ({ t: p.text, sub: p.of, icon: Tree.ICONS.drawer, f: () => act('into', s, p) })), more, 'Which drawer?');
    if (what === 'into') { if (s.is) return moveAll(s, more); const i = Project.moveBin(s.id, s.k || 0, s.i, more.id, more.k); if (i >= 0) selectTold({ type: 'bin', id: more.id, k: more.k, i }); return i >= 0; }
  }
}
let looks = null, clip = null;
// ---- Cmd+C and Cmd+V: whole drawers and bins, also into another cabinet. clip: { type, id, k, l: what was copied }; it is looked up again when it is put in, because places change
const thing = d => JSON.stringify([d.v, d.slides, d.bottom, d.layout, d.things, d.pull, d.text]), binsAt = (id, k) => isOwn(id) ? Project.facts(id).get('own_drawer_things') || [] : (drawersOf(id)[k] || { things: [] }).things;
function copy() {
  if (sel.type === 'drawer') { const L = drawersOf(sel.id); clip = { type: 'drawer', id: sel.id, l: ks().map(k => thing(L[k])) }; } else if (sel.type === 'bin') { const l = binsAt(sel.id, sel.k || 0); clip = { type: 'bin', id: sel.id, k: sel.k || 0, l: group(sel).map(i => JSON.stringify(l[i])) }; } else return false;
  UI.tell(`${clip.l.length > 1 ? `${clip.l.length} ${clip.type === 'bin' ? 'bins' : 'drawers'} are` : `${names().title} is`} copied. Paste ${clip.type === 'bin' ? 'into any drawer' : 'into any cabinet'}.`); return true;
}
function paste() {
  if (!clip) return false; const own = sel.type !== 'project' && isOwn(sel.id), gone = () => { UI.tell('What you copied has changed since. Copy it again.'); return true; }, find = (all, l) => { const free = all.slice(), out = l.map(x => { const i = free.indexOf(x); if (i >= 0) free[i] = null; return i; }); return out.every(i => i >= 0) ? out.sort((a, b) => a - b) : null; };
  if (!Project.item(clip.id)) return gone();
  if (clip.type === 'drawer') { const l = find(drawersOf(clip.id).map(thing), clip.l); if (!l) return gone(); if (sel.type === 'project' || own) { UI.tell('Select a cabinet first.'); return true; } const id = sel.id, to = Project.moveDrawers(clip.id, l, id, sel.type === 'cab' ? drawersOf(id).length : Math.max(...sel.ks || [sel.k]) + 1, true); if (to >= 0) select({ type: 'drawer', id, k: to }, { force: true, quiet: true }); return true; }
  if (sel.type === 'project' || sel.type === 'cab' && !own) { UI.tell('Select a drawer first.'); return true; } const l = find(binsAt(clip.id, clip.k).map(q => JSON.stringify(q)), clip.l); if (!l) return gone(); const id = sel.id, k = sel.k || 0; if (!own && !places({}).some(p => p.id === id && p.k === k)) { UI.tell('Bins need a higher drawer.'); return true; }
  const n = Project.moveBins(clip.id, clip.k, l, id, k, true); if (n) select({ type: 'bin', id, k, i: n[0], ...(n.length > 1 ? { is: n } : {}) }, { force: true, quiet: true }); return true;
}
document.addEventListener('keydown', e => {
  if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || !/^[cv]$/i.test(e.key) || e.defaultPrevented || !on || !wideNow || !pane.offsetParent || typing(e.target) || document.querySelector('dialog[open]') || String(getSelection())) return;
  if (e.key.toLowerCase() === 'c' ? copy() : paste()) e.preventDefault();
});
// ---- a setting of the whole cabinet that was just changed: the others can have it too
const GIVE = { drawer_lock: v => v && v !== 'none' ? 'has a lock' : 'has no lock', covered_drawers: v => v ? 'has covered drawers' : 'has no covers', feet: v => v ? 'has feet' : 'has no feet', feet_style: () => 'has other feet', carry_handle: v => v ? 'has a handle on top' : 'has no handle on top' };
{ const set = G.setMany; G.setMany = (o, tag) => {
  const l = Object.keys(GIVE).filter(n => n in o), was = l.map(n => JSON.stringify(V(n))); set(o, tag); if (!l.length || !Project.now || Project.now.cols.flat().length < 2 || isOwn(Project.now.active)) return; const now = l.filter((n, i) => JSON.stringify(V(n)) !== was[i]); if (!now.length) return;
  queueMicrotask(() => { const more = Project.others(now); if (!more) return; const said = $('dsay'), old = !said.hidden && said.querySelector('span') ? said.querySelector('span').textContent : '', text = GIVE[now[0]](V(now[0])); UI.tell(`${Project.call(Project.now.active)} ${text} now.${old ? ' ' + old : ''}`, true, [more.n > 1 ? `The other ${more.n} too` : 'The other one too', () => more.go(`Every cabinet ${text} now.`)]); });
}; }
const moveAll = (s, to) => { const l = Project.moveBins(s.id, s.k || 0, s.is, to.id, to.k || 0); if (l) selectTold({ type: 'bin', id: to.id, k: to.k || 0, i: l[0], is: l }); return !!l; };
// (on a phone another step takes away what was said about the one before: these words, with Undo, are about this one)
const selectTold = s => { const e = $('dsay').querySelector('span'), t = !$('dsay').hidden && e ? e.textContent : ''; select(s, { force: true, quiet: true }); if (t && $('dsay').hidden) UI.tell(t, true); };
function addDrawer() { $('adddrawer').click(); }
// a new drawer is the one that is worked on now
for (const id of ['adddrawer', 'addthin']) { let n = 0; $(id).addEventListener('click', () => { n = on && wideNow ? G.drawers().length : 1e3; }, true); $(id).addEventListener('click', () => { if (G.drawers().length > n) select({ type: 'drawer', id: Project.now.active, k: UI.picked >= 0 ? UI.picked : G.drawers().length - 1 }, { force: true }); }); }
function nameIt(s, v) {
  if (s.type === 'project') Project.rename(null, v); else if (s.type === 'cab') Project.rename(s.id, v);
  else if (s.type === 'drawer') { if (s.id !== Project.now.active) select(s); const t = Design.printable(v).trim(), L = G.labelWords(); if (L[s.k] !== t) { L[s.k] = t; G.setMany({ label_texts: L }, 'name' + s.k); } }
  else { if (s.id !== Project.now.active) select(s); const w = BinsUI.word(s.k || 0, s.i); if (w) w.set(Design.printable(v).trim()); } draw();
}
// ---- where a cabinet goes: big buttons on the right, and see-through boxes in the picture. The person always chooses
let placing = null;
function newCabinet(by) { const L = [{ t: `Like ${Project.call(isOwn(Project.now.active) ? Project.now.cols.flat()[0] || Project.now.active : Project.now.active)}`, sub: 'The same size and colors', icon: I.copy, f: () => place({ name: '', state: Project.like(Project.now.active) }, 'the new cabinet') }, { t: 'A plain one', sub: 'The usual size', icon: Tree.ICONS.cab, f: () => place({ name: '', state: { ...Project.S.bare(G.design.read({ params: {} })), bed: G.state.bed, chosen: G.state.chosen } }, 'the new cabinet') }]; if (!Project.now.cols.length) { L[0] = { ...L[1], t: 'A cabinet' }; L.length = 1; } L.push({ t: 'From another project', sub: 'One of yours, or a link you got', icon: '<path d="M3 19V5h6l2 3h10v11z"/>', f: () => { if (window.Sidebar) Sidebar.close(); Desk.choose(); } }); menu(L, by, 'What kind of cabinet?'); }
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
  born = performance.now(); menuBy = by && by.getBoundingClientRect ? by : null; list.style.maxHeight = ''; list.replaceChildren(...(title ? [make('p', '', title)] : []), ...items.map(x => { const b = button('', '', e => { if (e.detail && performance.now() - born < 300) return; shut(); x.f(); }); b.setAttribute('role', 'menuitem'); b.disabled = !!x.off; b.innerHTML = x.icon ? svg(x.icon) : ''; const t = make('span', '', x.t); if (x.sub) t.append(make('small', '', x.sub)); b.append(t); return b; })); list.hidden = false;
  const f = list.querySelector('button:not(:disabled)'); if (by && by.spot) { besides(by); if (f) f.focus({ preventScroll: true, focusVisible: !!by.keys }); return; }
  const r = menuBy ? menuBy.getBoundingClientRect() : { left: innerWidth / 2 - 120, right: innerWidth / 2 + 120, top: innerHeight / 3, bottom: innerHeight / 3 }, w = list.offsetWidth, h = list.offsetHeight; list.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.right - w > 8 && r.left + w > innerWidth - 8 ? r.right - w : r.left))}px`; list.style.top = `${r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - 6 - h) : r.bottom + 6}px`; if (f) f.focus({ preventScroll: true, focusVisible: false });
}
// beside a point of the picture, never under the finger: where there is the most room of below, above, right and left of it
function besides({ spot: [x, y], finger }) {
  const g = finger ? 30 : 4, W = innerWidth, H = innerHeight, w = list.offsetWidth, h = list.offsetHeight, at = v => Math.max(8, Math.min(H - h - 8, v)), left = Math.max(8, Math.min(W - w - 8, finger ? x - w / 2 : x + 4));
  const [X, Y, high] = y + g + h <= H - 8 ? [left, y + g] : x + g + w <= W - 8 ? [x + g, at(y - h / 2)] : x - g - w >= 8 ? [x - g - w, at(y - h / 2)] : y - g - h >= 8 ? [left, y - g - h] : H - y > y ? [left, y + g, H - 8 - y - g] : [left, 8, y - g - 8];
  if (high) list.style.maxHeight = `${high}px`; list.style.left = `${X}px`; list.style.top = `${Y}px`;
}
function shut(back) { if (list.hidden) return; list.hidden = true; if (back && menuBy && menuBy.isConnected) menuBy.focus({ preventScroll: true }); }
let closing = false;      // (a tap beside the menu only takes it away)
addEventListener('pointerdown', e => { closing = !list.hidden && !list.contains(e.target); if (closing) shut(); }, true); addEventListener('resize', () => shut()); addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); e.stopPropagation(); shut(true); } }, true);      // (Escape takes away the menu first, then the list)
list.addEventListener('keydown', e => { const B = [...list.querySelectorAll('button:not(:disabled)')], i = B.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1 + B.length, Home: 0, End: B.length - 1 }[e.key]; if (to !== undefined) { e.preventDefault(); B[to % B.length].focus(); } else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); shut(true); } });

// ---------------------------------------------------------------- the picture: tapping selects one level deeper than what is selected, or the thing beside it; twice: the thing itself
const canvas = $('stage').querySelector('canvas'), PARTS = { lock: 'extras', carry_handle: 'extras', ch_dowel: 'extras', feet: 'stand', base_feet: 'stand', floor_base: 'stand', back_code: 'marks' };
function next(h, deep) {
  if (!h) return null; const cab = { type: 'cab', id: h.id }, own = isOwn(h.id), dr = h.k !== undefined ? { type: 'drawer', id: h.id, k: h.k } : null, b = h.i !== undefined ? { type: 'bin', id: h.id, k: own ? 0 : h.k, i: h.i } : null; if (deep) return b || dr || cab;
  if (sel.type === 'project') return Project.now.items.length > 1 ? cab : dr || b && own && b || cab; if (sel.id !== h.id) return cab; if (own) return b || cab; if (sel.type === 'cab') return dr || cab;
  if (dr && h.k === sel.k && !sel.ks) return b || dr; return dr || cab;
}
// ---- the menu in the picture. A click with the right button (Ctrl and a click on a Mac), or a finger that is held still. Whoever moves before that turns or shifts the view as always
const MAC = /Mac/.test(navigator.platform || ''), asks = e => e.pointerType === 'mouse' && (e.button === 2 || MAC && e.button === 0 && e.ctrlKey);
function menuAt(x, y, more = {}) {
  if (!on || !Stage.on || window.Palette?.on || G.no3d || G.view.guest || placing || Grips.held || document.querySelector('dialog[open]')) return false; const sq = more.keys ? null : Grips.square(x, y, more.finger), h = Stage.hit(x, y), by = { spot: [x, y], ...more };
  if (sq) { const s = sel; menu([{ t: 'Add a bin here', icon: PLUS, f: () => act('add bin', s, [sq.x, sq.y]) }, ...(clip && clip.type === 'bin' ? [{ t: 'Paste', icon: I.copy, f: paste }] : [])], by, 'Empty square'); return true; }
  if (!h) { menu([{ t: 'Add a cabinet', icon: PLUS, f: () => act('add cab', { type: 'project' }, by) }, { t: 'Reset view', icon: I.turn, f: () => $('fit').click() }], by, Project.title); return true; }
  const own = isOwn(h.id), s = h.i !== undefined ? { type: 'bin', id: h.id, k: own ? 0 : h.k, i: h.i } : h.k !== undefined && !own ? { type: 'drawer', id: h.id, k: h.k } : { type: 'cab', id: h.id }, all = beside(s, sel) && group(sel).length > 1 && group(sel).includes(num(s)); if (!all && !same(s, sel)) select(s, { menu: true }); menu(common(sel, by), by, titleOf(sel)); return true;
}
{ const stage = $('stage'), canvas = stage.querySelector('canvas'); let ask = null, timer = 0; const stop = () => { clearTimeout(timer); timer = 0; ask = null; };
  // (before everybody else: the click that asks for the menu is not one that selects)
  stage.addEventListener('pointerdown', e => {
    stop(); if (e.target !== canvas) return; if (asks(e)) { ask = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; } if (e.pointerType === 'mouse' || !e.isPrimary || Grips.over(e)) return; const { pointerId: id, clientX: x, clientY: y } = e; ask = { id, x, y, finger: true };
    timer = setTimeout(() => { stop(); if (Grips.held || !menuAt(x, y, { finger: true })) return; down = null; Grips.quit(); G.view.controls.enabled = false; if (navigator.vibrate) navigator.vibrate(10); const up = v => { if (v.pointerId !== id) return; for (const t of ['pointerup', 'pointercancel']) removeEventListener(t, up, true); G.view.controls.enabled = true; }; /* (nor is it a click, which would take the keyboard away from the menu) */ canvas.addEventListener('touchend', v => { if (v.cancelable) v.preventDefault(); }, { once: true, passive: false }); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, up, true); }, 480);
  }, true);
  addEventListener('pointerdown', e => { if (ask && !e.isPrimary) stop(); }, true); addEventListener('pointercancel', stop, true);
  addEventListener('pointermove', e => { if (ask && e.pointerId === ask.id && Math.hypot(e.clientX - ask.x, e.clientY - ask.y) > (ask.finger ? 9 : 5)) stop(); }, true);
  addEventListener('pointerup', e => { const a = ask; stop(); if (a && !a.finger && e.pointerId === a.id && e.target === canvas) { down = null; menuAt(a.x, a.y); } }, true);
  stage.addEventListener('contextmenu', e => { if (e.target === canvas) e.preventDefault(); });
  // the menu key, while nothing else has the keyboard: for what is selected, in the middle of it
  addEventListener('keydown', e => { if (e.key !== 'ContextMenu' && !(e.key === 'F10' && e.shiftKey) || e.defaultPrevented || !on || !(document.activeElement === document.body || document.activeElement === canvas) || !list.hidden) return; const r = stage.getBoundingClientRect(); if (sel.type !== 'project' && !Stage.on) return; e.preventDefault(); const p = Stage.middle() || [r.width / 2, r.height / 2]; menu(sel.type === 'project' ? [{ t: 'Rename', icon: I.name, f: () => rename(sel) }, { t: 'Add a cabinet', icon: PLUS, f: () => act('add cab', { type: 'project' }) }] : common(sel, { spot: p }), { spot: [r.left + p[0], r.top + p[1]], keys: true }, titleOf(sel)); });
}
let down = null, tapped = 0;
canvas.addEventListener('pointerdown', e => { down = e.isPrimary ? [e.clientX, e.clientY, Date.now()] : null; }); 
canvas.addEventListener('pointerup', e => {
  if (!on || !wideNow || !down || closing || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || Date.now() - down[2] > 600 || window.Palette?.tap(e)) return; const h = Stage.hit(e.clientX, e.clientY); if (h && h.g) { put(h.g); return; } if (placing) return; if (Grips.tap()) { tapped = 0; return; }
  const twice = Date.now() - tapped < 350; tapped = Date.now(); if (!h) { if (!twice) higher(); return; } const s = next(h, twice), part = PARTS[h.unit]; select(s, { more: (e.metaKey || e.ctrlKey) && (s.type === 'drawer' || s.type === 'bin'), to: e.shiftKey, ...(part && s.type === 'cab' && same(sel, s) ? { open: 'cab-' + part } : {}) });
});
// on a phone the page's own rule stays (ui.js: a tap shows where this part has its settings). Only another cabinet, the places for a new one, the hands (grips.js) and a bin of the open drawer come first
G.hooks.tap = e => { if (!on || wideNow) return false; if (!list.hidden || closing) return true; /* (the finger that asked for the menu) */ if (window.Palette?.tap(e)) return true; const h = Stage.hit(e.clientX, e.clientY); if (h && h.g) { put(h.g); return true; } if (placing || Grips.tap()) return true; if (h && h.i !== undefined && h.id === Project.now.active && UI.tab !== 'Colors' && (isOwn(h.id) || (sel.type === 'drawer' || sel.type === 'bin') && sel.k === h.k)) { select({ type: 'bin', id: h.id, k: isOwn(h.id) ? 0 : h.k, i: h.i }); return true; }      // (a bin of the drawer one works on)
  if (h && h.i === undefined && sel.type === 'bin' && UI.tab === 'Bins' && h.id === sel.id && (isOwn(h.id) || h.k === sel.k)) { BinsUI.choose(sel.k || 0, -1); return true; }      // (beside the bin: the drawer again)
  if (!h || h.id === Project.now.active) return false; select({ type: 'cab', id: h.id }); return true; };
let sight = 0; canvas.addEventListener('pointermove', e => { if (!on || !wideNow || e.pointerType !== 'mouse' || e.buttons || Stage.turning || performance.now() - sight < 70) return; sight = performance.now(); if (window.Palette?.over(e)) return; const h = Stage.hit(e.clientX, e.clientY), s = h && !h.g ? next(h) : null; canvas.style.cursor = h ? 'pointer' : ''; Stage.hover(s && !same(s, sel) ? s : null); }); canvas.addEventListener('pointerleave', () => { if (on) Stage.hover(null); });
function higher() { if (sel.type === 'project') return; if (sel.type === 'cab') { if (Project.now.items.length > 1) select({ type: 'project' }); return; } select(sel.type === 'bin' && !isOwn(sel.id) ? { type: 'drawer', id: sel.id, k: sel.k } : { type: 'cab', id: sel.id }); }
addEventListener('keydown', e => { if (!on || !wideNow && !placing || e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]') || typing(e.target) || document.documentElement.classList.contains('intro-on')) return; if (placing) leavePlace(); else if (!ITEM.includes(UI.tab)) back(); else higher(); });
// a section opened and shown
function reveal(id) { if (id === 'cab-colors') { Palette.open(); return; } const s = $('sec-' + id); if (!s || s.hidden) return; s.open = true; const p = panes.getBoundingClientRect(), y = s.getBoundingClientRect().top - p.top + panes.scrollTop; panes.scrollTo({ top: Math.max(0, y - 8), behavior: 'smooth' }); s.classList.remove('found'); void s.offsetWidth; s.classList.add('found'); }

// ---------------------------------------------------------------- the pages that are not about one thing: Print, My projects, Take a picture, every small setting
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
  if (what === 'bin' && sel.is && same({ ...sel, is: 0, i: d.s.i }, d.s) && sel.is.includes(d.s.i)) { moveAll(sel, d.to); return; }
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
window.Workspace = { menuAt, can: (what, s) => actions(s).some(([k, , off]) => k === what && !off), menu, places, plainWay, select, act, place, reveal, get on() { return on; }, get wide() { return wideNow; }, get sel() { return sel; } };
}
