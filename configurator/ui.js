// The five tabs, My designs and All settings around the picture. Settings, rendering and files are in app.js (window.gfd).
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, V = n => G.value(n);
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text) => { const b = make('button', cls, text); b.type = 'button'; return b; };
const ICON = {
  workshop: '<path d="M4 34h36M8 34v5M36 34v5"/><rect class="f" x="12" y="10" width="20" height="24" rx="1.5"/><path d="M12 18h20M12 26h20M20 14h4M20 22h4M20 30h4"/>',
  carry: '<path d="M15 12V7a3 3 0 013-3h8a3 3 0 013 3v5"/><rect class="f" x="8" y="12" width="28" height="24" rx="4"/><path d="M8 20h28M8 28h28M19 16h6M19 24h6M19 32h6"/>',
  light: '<path class="f" d="M8 32l3-9L28 6l6 6-17 17z"/><path d="M25 9l6 6"/>', medium: '<path class="f" d="M27 6a8 8 0 00-7 11L7 30l5 5 13-13a8 8 0 0011-8l-5 4-5-5z"/>',
  heavy: '<path class="f" d="M14 6h16v6H14z"/><path d="M18 12v20l4 5 4-5V12M18 18l8 3M18 24l8 3M18 30l8 3"/>', very_heavy: '<path class="f" d="M9 6h8v15a5 5 0 0010 0V6h8v15a13 13 0 01-26 0z"/><path d="M9 13h8M27 13h8"/>',
  original: '<rect x="3" y="8" width="38" height="24" rx="2"/><path class="f" d="M13 18h18l-3 7H16z"/>', flip_pull: '<rect x="3" y="8" width="38" height="24" rx="2"/><path class="f" d="M13 14h18v9a4 4 0 01-4 4H17a4 4 0 01-4-4z"/><path d="M18 14v7h8v-7"/>', none: '<rect x="3" y="8" width="38" height="24" rx="2"/>',
};
const printer = () => Fit.BEDS[G.state.bed].name.replace('Bambu Lab ', '');
const drive = (id, v) => { $(id).value = v; $(id).dispatchEvent(new Event('change')); };

// ---------------------------------------------------------------- tabs
const TABS = ['Start', 'Drawers', 'Colors', 'Extras', 'Print'], PANES = [...TABS, 'Designs', 'All'];
let tab = 'Start', from = 'Start';
function show(n, keepPlace) {
  if (TABS.includes(tab)) from = tab;
  tab = n;
  for (const k of PANES) $('pane-' + k).hidden = k !== n;
  for (const k of TABS) { const t = $('t-' + k); t.setAttribute('aria-selected', String(k === n)); t.tabIndex = k === (TABS.includes(n) ? n : from) ? 0 : -1; }
  $('designs').setAttribute('aria-pressed', String(n === 'Designs'));
  $('foot').hidden = n === 'All';
  if (!keepPlace) $('panes').scrollTop = 0;
  if (n === 'Print') { parts(); G.showPlan(); }
  if (n === 'Designs') Designs.render();
  G.on.tab(n);
}
for (const k of TABS) $('t-' + k).addEventListener('click', () => show(k));
$('tabs').addEventListener('keydown', e => {
  const i = TABS.indexOf(document.activeElement.id.slice(2)), to = { ArrowRight: (i + 1) % 5, ArrowLeft: (i + 4) % 5, Home: 0, End: 4 }[e.key];
  if (to === undefined || i < 0) return;
  e.preventDefault(); show(TABS[to]); $('t-' + TABS[to]).focus();
});
document.querySelector('aside').addEventListener('click', e => {
  const b = e.target.closest('.next, .golink, .goback'); if (!b) return;
  const to = b.classList.contains('goback') ? from : b.dataset.tab;
  show(to); $('t-' + to).focus({ preventScroll: true });
});
$('xall').addEventListener('click', () => show('Print'));
$('designs').addEventListener('click', () => show(tab === 'Designs' ? from : 'Designs'));
$('allsettings').addEventListener('click', () => show('All'));
$('undo').addEventListener('click', G.undo); $('redo').addEventListener('click', G.redo);
addEventListener('keydown', e => {
  if (!(e.metaKey || e.ctrlKey) || e.altKey || e.key.toLowerCase() !== 'z' || /^(text|search|number)$/.test(e.target.type || '') || document.querySelector('dialog[open]')) return;
  e.preventDefault(); if (e.shiftKey) G.redo(); else G.undo();
});

// ---------------------------------------------------------------- choices as cards
function cards(id, list, press) {
  for (const c of list) {
    const b = button('card'), t = make('span');
    b.dataset.v = c.v; b.innerHTML = `<svg viewBox="0 0 44 40" aria-hidden="true">${ICON[c.v]}</svg>`;
    t.append(make('b', '', c.n)); if (c.t) t.append(make('small', '', c.t));
    b.append(t); b.addEventListener('click', () => press(c.v)); $(id).append(b);
  }
}
const mark = (id, v) => { for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset.v === v)); };
cards('usecards', [{ v: 'workshop', n: 'Desk or bench', t: 'Stays in one place' }, { v: 'carry', n: 'Carry case', t: 'With a handle and a lock' }], v => { if (v !== G.state.use) drive('use', v); });
cards('loadcards', [{ v: 'light', n: 'Craft supplies', t: 'up to 1 kg (2 lb)' }, { v: 'medium', n: 'Small tools', t: '1 to 3 kg (2 to 7 lb)' }, { v: 'heavy', n: 'Screws and bolts', t: '3 to 6 kg (7 to 13 lb)' }, { v: 'very_heavy', n: 'Solid metal', t: '6 to 14 kg (13 to 31 lb)' }], v => { if (v !== G.state.load) drive('load', v); });
cards('handlecards', [{ v: 'original', n: 'Handle' }, { v: 'flip_pull', n: 'Fold-out' }, { v: 'none', n: 'None' }], v => G.setMany({ handle_style: v }));
for (const id of ['ink', 'useink']) for (const o of $(id).options) { const b = button('', o.textContent); b.dataset.v = o.value; b.addEventListener('click', () => drive(id, o.value)); $(id + 'seg').append(b); }
for (const [v, n] of [['all', 'Everything'], ['drawer', 'One drawer'], ['parts', 'Some parts']]) { const b = button('', n); b.dataset.v = v; b.addEventListener('click', () => choose(v)); $('whatseg').append(b); }

// ---------------------------------------------------------------- steppers. A button that is off stays in reach; the reason stands below.
function stepper(el, name, change) {
  const less = button('', '−'), out = make('output'), more = button('', '+');
  out.setAttribute('aria-live', 'polite');
  less.addEventListener('click', () => { if (!less.why) change(-1); }); more.addEventListener('click', () => { if (!more.why) change(1); });
  el.append(less, out, more);
  const set = (b, word, why) => { b.why = why; b.classList.toggle('off', !!why); b.setAttribute('aria-label', `${name}: ${word}${why ? '. ' + why : ''}`); if (why) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); };
  return (big, small, whyLess, whyMore) => { out.replaceChildren(big, make('small', '', small)); set(less, 'less', whyLess); set(more, 'more', whyMore); };
}
const grid = [['s-width', 'grid_width', 'Width', 1, 'wide'], ['s-depth', 'grid_depth', 'Depth', 2, 'deep']].map(([id, p, name, least, word]) => ({ p, name, least, word, set: stepper($(id), name, d => G.setMany({ [p]: V(p) + d }, id)) }));
function size() {
  const c = G.closedSize(), why = [];
  grid.forEach((g, i) => {
    const v = V(g.p), less = v <= g.least ? `${g.name}: ${g.least} is the smallest${g.least > 1 ? ', because the drawer slides need the room' : ''}.` : '';
    const more = v >= 8 ? `${g.name}: 8 is the largest.` : !G.fits(G.ifSet({ [g.p]: v + 1 })) ? `${v} squares is as ${g.word} as the ${printer()} can print.` : '';
    g.set(`${v} square${v > 1 ? 's' : ''}`, `${Math.round(c[i])} mm`, less, more); if (less && g.least > 1) why.push(less); if (more) why.push(more);
  });
  $('sizewhy').textContent = why.join(' ');
}

// ---------------------------------------------------------------- drawers: the rows are the cabinet from the front, top drawer first
const forDrawers = (u, l) => ({ num_drawers: u.length, label_texts: l, ...(u.every(x => x === u[0]) ? { bin_units: u[0], drawer_bin_units: [] } : { drawer_bin_units: u }) });
let rows = [], picked = -1, left = '';                         // left: said after a label lost characters
function drawerRow(k) {
  const r = make('div', 'drow'), i = make('input'), s = make('div', 'stepper'), x = button('rm'), name = `drawer ${k + 1} from the bottom`;
  r.id = `d-${k}`; i.id = `lab-${k}`; i.type = 'text'; i.maxLength = 60; i.autocomplete = 'off'; i.enterKeyHint = 'done'; i.placeholder = 'No label';
  i.setAttribute('aria-label', `Label of ${name}`); s.setAttribute('role', 'group'); s.setAttribute('aria-label', `Height of ${name}`); x.setAttribute('aria-label', `Remove ${name}`);
  x.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14"/></svg>';
  i.addEventListener('change', () => {
    const was = i.value.trim().replace(/ {2,}/g, ' '), t = Design.printable(i.value).trim(), q = G.labelWords();
    left = t.length < was.normalize('NFC').length ? 'Some characters cannot be printed and were left out.' : ''; q[k] = t; i.value = t; G.setMany({ label_texts: q });
  });
  i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); });
  i.addEventListener('focus', () => select(k));
  x.addEventListener('click', () => {
    const h = G.heights(), q = G.labelWords(); if (h.length < 2) return;
    G.state.paint = Paint.moveFronts(G.state.paint, h.map((_, j) => j).filter(j => j !== k)); picked = -1;
    G.setMany(forDrawers(h.filter((_, j) => j !== k), q.filter((_, j) => j !== k))); $('adddrawer').focus({ preventScroll: true });
  });
  const set = stepper(s, `Height of ${name}`, d => { const h = G.heights(); h[k] += d; select(k); G.setMany(forDrawers(h, G.labelWords()), 'h' + k); });
  r.append(i, s, x);
  return { r, i, set, x };
}
function drawers() {
  const u = G.heights(), l = G.labelWords(), n = u.length, hold = V('label_holder') && V('label_style') !== 'blank';
  if (rows.length !== n) { rows = u.map((_, k) => drawerRow(k)); $('cab').replaceChildren(...rows.map(x => x.r).reverse()); }
  const hex = (k, w) => Paint.color(G.state.paint, k, w, G.state.bed), lab = w => Paint.groupColor(G.state.paint, 'label', w, G.state.bed), flip = V('handle_style') === 'flip_pull', lo = Math.max(G.lowest(), flip ? 5 : 0), why = new Set(), tall = `The cabinet is as tall as the ${printer()} can print.`;
  $('cab').style.setProperty('--cab', hex('cabinet_top', 'body'));
  rows.forEach(({ r, i, set, x }, k) => {
    const h = u.slice(); h[k]++;
    const more = u[k] >= 20 ? '20 is the tallest drawer.' : !G.fits(G.ifSet(forDrawers(h, l))) ? tall : '';
    const less = u[k] <= lo ? flip ? 'With the fold-out handle, 5 is the lowest drawer.' : lo === 5 ? 'Without room for stackable bins, 5 is the lowest drawer.' : '4 is the lowest drawer.' : '';
    if (less) why.add(less); if (more) why.add(more);
    if (document.activeElement !== i) i.value = l[k];
    i.style.visibility = hold ? '' : 'hidden';
    set(String(u[k]), `${u[k] * 7} mm`, less, more);
    x.disabled = n < 2;
    r.style.minHeight = `${40 + u[k] * 4}px`; r.classList.toggle('sel', k === picked);
    const body = hex(Paint.front(k), 'body');
    r.style.setProperty('--b', body); r.style.setProperty('--t', Paint.contrast(body, '#ffffff') > Paint.contrast(body, '#000000') ? '#fff' : '#000');
    r.style.setProperty('--lb', lab('body')); r.style.setProperty('--lt', lab('text'));
  });
  const add = n >= 8 ? '8 drawers is the most.' : !G.fits(G.ifSet(forDrawers([...u, u[n - 1]], [...l, '']))) ? `There is no room for another drawer: the ${printer()} cannot print the cabinet any taller. Make a drawer lower, or remove one.` : '';
  $('adddrawer').disabled = !!add; if (add) { why.add(add); if (n < 8) why.delete(tall); }
  $('drawerwhy').textContent = [left, ...why].filter(Boolean).join(' ');
  $('samesize').hidden = u.every(x => x === u[0]);
}
function select(k) { if (k === picked) return; picked = k; rows.forEach((x, j) => x.r.classList.toggle('sel', j === k)); }
$('adddrawer').addEventListener('click', () => { const u = G.heights(); G.setMany(forDrawers([...u, u[u.length - 1]], [...G.labelWords(), ''])); select(u.length); });
$('samesize').addEventListener('click', () => { const u = G.heights(), all = x => forDrawers(u.map(() => x), G.labelWords()); let x = Math.max(G.lowest(), Math.round(u.reduce((a, b) => a + b, 0) / u.length)); while (x > G.lowest() && !G.fits(G.ifSet(all(x)))) x--; G.setMany(all(x)); });
const inch = v => (v / 25.4).toFixed(1);
function sizes() {
  const c = G.closedSize(), t = `${c.map(Math.round).join(' × ')} mm`, i = `${c.map(inch).join(' × ')} in`;
  $('dims').replaceChildren(t, make('small', '', `${i}. Width, depth, height, closed`));
  $('closed').replaceChildren(t, make('small', '', i));
  const sh = G.state.shelf, d = sh - Math.ceil(c[2]), s = $('shelfnote');
  if (document.activeElement !== $('shelf')) $('shelf').value = sh || '';
  s.textContent = !sh ? '' : d < 0 ? `${-d} mm too tall. Make a drawer lower, or remove one.` : `Fits, with ${d} mm to spare.`;
  s.className = 'note ' + (d < 0 ? 'warn' : 'good');
}
$('shelf').addEventListener('change', () => { G.state.shelf = Math.min(9999, Math.max(0, Math.round(Number($('shelf').value) || 0))); G.save(); });

// ---------------------------------------------------------------- extras
const EXTRAS = [
  { p: 'carry_handle', n: 'Carry handle', t: 'Folds down into the top.', off: () => V('grid_width') >= 4 && V('grid_depth') >= 4 ? '' : 'Needs a width and a depth of 4 or more.' },
  { p: 'drawer_lock', n: 'Drawer lock', t: 'One sliding bar at the top keeps every drawer shut.', on: 'blade', no: 'none', off: () => V('grid_width') >= 4 ? '' : 'Needs a width of 4 or more.' },
  { p: 'covered_drawers', n: 'Covered drawers', t: 'Each drawer closes the one below, so small things stay in their own drawer when the cabinet tips over.' },
  { p: 'safe_edges', n: 'Rounded edges', t: 'Smooth to carry and to bump into.' },
  { p: 'label_holder', n: 'Drawer labels', t: 'What is in it, on the front of every drawer.' },
  { p: 'feet', n: 'Rubber feet', t: 'Stop it sliding, and hold stacked cabinets in place.' },
  { p: 'bin_stacking_lip', n: 'Room for stackable bins', t: 'For bins with a stacking rim. Drawers are 4.4 mm taller.' },
  { p: '', n: 'Keys to join cabinets', t: 'Adds small keys to the print file, to join two cabinets side by side.', off: () => V('sbs_enable') ? '' : 'The pockets for the keys are switched off under All settings.' },
];
for (const x of EXTRAS) {
  const l = make('label', 'bool'), i = make('input'), s = make('span'); x.i = i; x.note = make('div', 'note', x.t);
  i.type = 'checkbox'; i.id = 'x-' + (x.p || 'join'); s.append(make('span', 't', x.n), x.note); l.append(i, s); $('extras').append(l);
  i.addEventListener('change', () => { if (!x.p) { $('xjoin').checked = i.checked; $('xjoin').dispatchEvent(new Event('change')); } else G.setMany({ [x.p]: i.checked ? x.on || true : x.no || false }); });
}
function extras() { for (const x of EXTRAS) { const off = x.off ? x.off() : ''; x.i.checked = !off && (!x.p ? G.state.join : x.on ? V(x.p) === x.on : !!V(x.p)); x.i.disabled = !!off; x.note.textContent = off ? `${x.t} ${off}` : x.t; } }

// ---------------------------------------------------------------- print
$('xbed2').innerHTML = $('xbed').innerHTML;
$('xbed2').addEventListener('change', () => drive('xbed', $('xbed2').value));
function choose(mode) { G.setPick({ mode, drawer: G.pick.drawer || 0, qty: G.pick.qty || {} }); $('xprog').textContent = ''; again(); }
function again() { parts(); G.showPlan(); Colors.shop(); }
$('whichdrawer').addEventListener('change', () => { G.setPick({ ...G.pick, drawer: Number($('whichdrawer').value) }); again(); });
let partKeys = '', partRows = [];
function options(sel, v) { sel.replaceChildren(...G.heights().map((_, k) => { const o = make('option', '', G.drawerName(k)); o.value = k; return o; }).reverse()); sel.value = Math.min(v, G.heights().length - 1); }
function parts() {
  const p = G.pick, plan = G.planAll();
  p.drawer = Math.min(p.drawer || 0, G.heights().length - 1);
  mark('whatseg', p.mode);
  $('onedrawer').hidden = p.mode !== 'drawer'; $('someparts').hidden = p.mode !== 'parts';
  options($('whichdrawer'), p.drawer);
  if (p.mode !== 'parts') return;
  p.qty = p.qty || {}; for (const e of plan) p.qty[G.partKey(e)] = Math.min(p.qty[G.partKey(e)] || 0, e.qty);
  const keys = JSON.stringify(plan.map(e => [G.partKey(e), e.name, e.qty]));
  if (keys !== partKeys) {
    partKeys = keys;
    partRows = plan.map(e => { const r = make('div', 'part'), s = make('div', 'stepper'), k = G.partKey(e); s.setAttribute('role', 'group'); s.setAttribute('aria-label', e.name); r.append(make('span', '', e.name), s); return { r, k, e, set: stepper(s, e.name, d => { G.pick.qty[k] += d; again(); }) }; });
    $('someparts').replaceChildren(...partRows.map(x => x.r));
  }
  for (const { k, e, set } of partRows) set(String(p.qty[k]), `of ${e.qty}`, p.qty[k] <= 0 ? 'None' : '', p.qty[k] >= e.qty ? 'That is all of them' : '');
}
for (const id of ['dname', 'savename']) $(id).addEventListener('input', () => { G.state.name = Design.plainText($(id).value); G.save('dname'); });
function noFiles(asked) {
  const no = Host.files === null || (asked && !Host.files);
  $('nofiles').hidden = !no; $('x3mf').hidden = no;
  if (asked && no) $('nofiles').scrollIntoView({ block: 'nearest' });
}
Host.filesKnown.then(() => noFiles()); noFiles();

// ---------------------------------------------------------------- the picture: status, open or closed, tap to select
let first = true;
function pill(text) { $('pill').hidden = !text; if (text) $('pilltext').textContent = text; }
G.on.status = (kind, text) => {
  if (kind === 'busy') { const e = /^Exporting: (.*)/.exec(text); pill(e ? `Making the print file: ${e[1]}` : first ? 'Getting ready…' : 'Building your cabinet…'); return; }
  pill(''); if (/^(Rendered|Quick)/.test(text)) first = false;
};
$('opendrawer').addEventListener('click', () => G.setMany({ drawer_open: V('drawer_open') > 0 ? 0 : 110 }));
let down = null;
const canvas = $('stage').querySelector('canvas');
canvas.addEventListener('pointerdown', e => { down = e.isPrimary ? [e.clientX, e.clientY, Date.now()] : null; });
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || Date.now() - down[2] > 600) return;
  const h = G.partAt(e.clientX, e.clientY); if (!h) return;
  if (h.drawer !== undefined && tab !== 'Colors') { show('Drawers', tab === 'Drawers'); select(h.drawer); toView(rows[h.drawer].r); return; }
  if (tab !== 'Colors') show('Colors');
  for (const r of document.querySelectorAll('.crow.found')) r.classList.remove('found');
  const r = (h.what === 'use' && ($(`r-use-group-${Paint.piece(h.k).g}`) || $('n-use').parentNode)) || (Paint.piece(h.k).of && $(`r-piece-${h.k}`)) || $(`r-group-${Paint.piece(h.k).g}`);
  if (r) { r.classList.add('found'); toView(r); }
});
function toView(el, place = 0.35) { const p = $('panes'), t = el.getBoundingClientRect().top - p.getBoundingClientRect().top + p.scrollTop; p.scrollTop = Math.max(0, t - p.clientHeight * place); }
// a keyboard on the screen covers the lower half: the box being typed in moves to the top of its pane
const touch = matchMedia('(pointer: coarse)').matches, typed = e => /^(text|search|number)$/.test((e && e.type) || '');
document.addEventListener('focusin', e => {
  const typing = touch && !!e.target.closest('#panes') && typed(e.target);
  document.body.classList.toggle('typing', typing);
  if (typing) setTimeout(() => { if (document.activeElement === e.target) toView(e.target, 0.06); }, 60);
});
document.addEventListener('focusout', () => setTimeout(() => { if (!typed(document.activeElement)) document.body.classList.remove('typing'); }, 50));

// ---------------------------------------------------------------- all settings
function find() {
  const q = $('find').value.toLowerCase().split(/\s+/).filter(Boolean), only = $('onlychanged').checked, on = q.length || only;
  let n = 0;
  for (const g of document.querySelectorAll('#pane-All .grp')) {
    let k = 0;
    for (const f of g.querySelectorAll('.field')) { const hit = q.every(w => (f.dataset.find || '').includes(w)) && (!only || f.classList.contains('mod')); f.hidden = !hit; if (hit) k++; }
    g.hidden = !!on && !k; n += k;
    if (on) { if (g.dataset.was === undefined) g.dataset.was = g.open ? '1' : ''; g.open = k > 0; } else if (g.dataset.was !== undefined) { g.open = !!g.dataset.was; delete g.dataset.was; }
  }
  $('findnote').textContent = !on ? '' : n ? `${n} setting${n > 1 ? 's' : ''}` : only && !q.length ? 'You have not changed anything here.' : 'Nothing found. Try another word.';
}
$('find').addEventListener('input', find); $('onlychanged').addEventListener('change', find);

// ---------------------------------------------------------------- everything follows the design
let ready = false;
function refresh() {
  if (!ready) return;
  const s = G.state, low = Math.min(...G.heights()) < 5, thin = V('grid_width') < 3;
  mark('usecards', s.use); mark('loadcards', s.load); mark('handlecards', V('handle_style'));
  for (const id of ['ink', 'useink']) { mark(id + 'seg', $(id).value); $(id + 'pic').dataset.v = $(id).value; for (const b of $(id + 'seg').children) b.disabled = [...$(id).options].find(o => o.value === b.dataset.v).disabled; }
  [...$('handlecards').children].find(b => b.dataset.v === 'flip_pull').disabled = thin || low;
  $('handlewhy').textContent = thin || low ? `The fold-out handle needs ${[thin && 'a width of 3 or more', low && 'drawers of 5 or higher'].filter(Boolean).join(' and ')}.` : '';
  size(); drawers(); sizes(); extras();
  $('askprinter').hidden = s.chosen; $('xbed2').value = s.chosen ? s.bed : '';
  for (const id of ['dname', 'savename']) if (document.activeElement !== $(id)) $(id).value = s.name;
  $('opendrawer').textContent = V('drawer_open') > 0 ? 'Close drawer' : 'Open drawer';
  $('undo').disabled = !G.canUndo; $('redo').disabled = !G.canRedo;
  options($('xdrawer'), Number($('xdrawer').value) || 0);
  Colors.build();
  if (tab === 'Print') { parts(); if (!G.exporting) G.showPlan(); }
  if ($('onlychanged').checked) find();
}
G.on.changed = refresh;
G.on.shown = () => { if (ready) Colors.build(); };
G.on.noFiles = noFiles;
G.on.ready = () => { ready = true; refresh(); Designs.fromAddress(); };
window.UI = { show, refresh, stepper, get tab() { return tab; } };
show('Start');
}
