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
  sliders: '<path d="M4 8h36M4 36h36"/><path d="M10 12h28M10 32h28" stroke-width="3.4"/><path class="f" d="M4 16h28v12H4z"/>', simple: '<path d="M14 11h26M14 33h26"/><path class="f" d="M4 15h28v14H4z"/>',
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
  const slim = Drawers.thin(G.drawers()), N = Drawers.NEEDS;
  grid.forEach((g, i) => {
    const v = V(g.p), least = slim ? i ? N.depth : N.width : g.least, less = slim && v <= least && least > g.least ? `${g.name}: ${least} is the smallest with thin drawers.` : v <= g.least ? `${g.name}: ${g.least} is the smallest${g.least > 1 ? ', because the drawer slides need the room' : ''}.` : '';
    const more = slim && !i && v >= N.most ? `Width: ${N.most} is the largest with thin drawers.` : v >= 8 ? `${g.name}: 8 is the largest.` : !G.fits(G.ifSet({ [g.p]: v + 1 })) ? `${v} squares is as ${g.word} as the ${printer()} can print.` : '';
    g.set(`${v} square${v > 1 ? 's' : ''}`, `${Math.round(c[i])} mm`, less, more); if (less && least > 1) why.push(less); if (more) why.push(more);
  });
  $('sizewhy').textContent = why.join(' ');
}

// ---------------------------------------------------------------- drawers: the rows are the cabinet from the front, top drawer first
const S = L => G.settingsFor(L), fresh = d => ({ ...d, text: '' });
// other drawers: thin ones go on top, and the front colors go along. from: where each one was (undefined: new); at: the one to select
function redo(L, from, at, tag) {
  const o = Drawers.order(L); if (at !== undefined) at = o.indexOf(at);
  const f = o.map(k => from[k]); if (f.some((was, k) => was !== k) || f.length !== G.drawers().length) G.state.paint = Paint.moveFronts(G.state.paint, f);
  if (at !== undefined) { picked = at; if (scope >= 0) scope = at; }
  G.setMany(S(o.map(k => L[k])), tag);
}
let rows = [], picked = -1, scope = -1, span = 1, left = '';               // scope, span: the drawers in the settings below: -1 all, else the lowest and how many.  // left: said after a label lost characters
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
    const L = G.drawers(); if (L.length < 2) return;
    picked = scope = -1; redo(L.filter((_, j) => j !== k), L.map((_, j) => j).filter(j => j !== k)); $('adddrawer').focus({ preventScroll: true });
  });
  const set = stepper(s, `Height of ${name}`, d => { const L = G.drawers(), to = Drawers.step(L[k], d, G.lowest()); if (!to) return; select(k); L[k] = to; redo(L, L.map((_, j) => j), k, 'h' + k); });
  r.append(i, s, x);
  return { r, i, set, x };
}
// Several thin drawers of one kind above each other are one line, with their number. Their labels stand below it when it is open: by itself up to 3, or as the user left it
const LANES = { pencils: 'pencil drawers', thin_markers: 'thin marker drawers', markers: 'marker drawers', pens: 'pen drawers' }, MOST = Drawers.MOST;
let bands = [], shape = '', opened = {};
const isOpen = g => opened[g.lane] ?? g.n <= 3;
function groupRow(lane) {
  const r = make('div', 'dgroup'), s = make('div', 'stepper'), fold = button('fold'), name = LANES[lane], num = make('input');
  s.setAttribute('role', 'group'); s.setAttribute('aria-label', `Number of ${name}`); num.type = 'number'; num.inputMode = 'numeric'; num.min = 1; num.max = MOST; num.setAttribute('aria-label', `How many ${name}`);
  const b = { r, lane, at: 0, n: 0 }, last = () => b.at + b.n - 1;
  const set = stepper(s, `Number of ${name}`, d => resize(b, b.n + d)); s.querySelector('output').replaceWith(num);
  num.addEventListener('change', () => { const v = Math.round(Number(num.value)); if (v >= 1) resize(b, v); num.value = b.n; });
  num.addEventListener('keydown', e => { if (e.key === 'Enter') num.blur(); });
  fold.addEventListener('click', () => { opened[lane] = !isOpen(b); drawers(); });
  const t = make('div', 'gt'), bar = make('i'), words = make('span'); bar.setAttribute('aria-hidden', 'true'); t.append(bar, words); r.append(t, s, fold);
  b.draw = (L, hex, less, more) => {
    const o = isOpen(b), mm = Math.round(Drawers.mm(L[b.at]));
    words.replaceChildren(make('b', '', name[0].toUpperCase() + name.slice(1)), make('small', '', `${mm} mm each`));
    const c = L.slice(b.at, b.at + b.n).map((_, i) => hex(Paint.front(b.at + i), 'body')).reverse(), p = 100 / c.length; bar.style.background = `linear-gradient(${c.map((x, i) => `${x} ${i * p}% ${(i + 1) * p}%`).join(',')})`;
    set('', '', less, more); if (document.activeElement !== num) num.value = b.n;
    fold.textContent = o ? 'Hide' : 'Labels'; fold.setAttribute('aria-expanded', String(o)); fold.setAttribute('aria-label', `${o ? 'Hide' : 'Show'} the labels of the ${b.n} ${name}`);
    r.classList.toggle('sel', !o && picked >= b.at && picked <= last());
  };
  return b;
}
// another number of drawers in a group: new ones are like its highest, the highest go first; as many as fit
function resize(b, to) {
  const L = G.drawers(), end = b.at + b.n, was = L.map((_, k) => k), like = fresh(L[end - 1]); let n = Math.min(to, b.n + MOST - L.length);
  const list = n => [...L.slice(0, b.at + Math.min(n, b.n)), ...Array(Math.max(0, n - b.n)).fill(like), ...L.slice(end)];
  while (n > b.n && cannot(list(n))) n--;
  if (n === b.n || n < 1) return;
  picked = -1; scope = -1;
  redo(list(n), [...was.slice(0, b.at + Math.min(n, b.n)), ...Array(Math.max(0, n - b.n)).fill(undefined), ...was.slice(end)], undefined, 'n' + b.lane);
  if (n === 1) $('addthin').focus({ preventScroll: true });
}
// puts the lines in order, the top drawer first; only when something moved, so the keyboard stays where it is
function lines(L) {
  const g = Drawers.groups(L);
  if (g.length !== bands.length || g.some((x, i) => bands[i].lane !== L[x.at].lane)) bands = g.map(x => groupRow(L[x.at].lane));
  g.forEach((x, i) => Object.assign(bands[i], x));
  const now = JSON.stringify([L.length, bands.map(b => [b.at, b.n, isOpen(b)])]); if (now === shape && $('cab').children.length) return;
  shape = now; const out = [];
  for (let k = 0; k < L.length;) { const b = bands.find(b => b.at === k); if (!b) { out.push(rows[k].r); k++; continue; } if (isOpen(b)) for (let i = k; i < k + b.n; i++) out.push(rows[i].r); out.push(b.r); k += b.n; }
  const f = document.activeElement; $('cab').replaceChildren(...out.reverse()); if (f && f !== document.activeElement && $('cab').contains(f)) f.focus({ preventScroll: true });
}
const inBand = k => bands.find(b => k >= b.at && k < b.at + b.n), every = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
// why these drawers cannot be: '' or a sentence
function cannot(L) {
  const get = G.ifSet({ ...S(L), ...(Drawers.thin(L) ? { covered_drawers: true } : {}) }), w = V('grid_width'), d = V('grid_depth'), N = Drawers.NEEDS;
  if (Drawers.thin(L) && (d < N.depth || w < N.width || w > N.most)) return `Thin drawers need a depth of ${N.depth} or more and a width of ${N.width} to ${N.most}.`;
  if (G.tooLow(get)) return 'With so few low drawers the cabinet would be too low to hold together.';
  if (!G.fits(get)) { const z = Fit.sizes(get, w, d, L.length, V('bin_units')); return z.one && !Fit.fits(Fit.BEDS[G.state.bed], z.one) ? `A thin drawer prints in one piece, and this size is too big for the ${printer()}.` : `The cabinet is as tall as the ${printer()} can print.`; }
  return '';
}
function drawers() {
  const L = G.drawers(), n = L.length, low = G.lowest(), hold = V('label_holder') && V('label_style') !== 'blank';
  if (rows.length !== n) { rows = L.map((_, k) => drawerRow(k)); bands = []; }
  lines(L);
  picked = Math.min(picked, n - 1); scope = Math.min(scope, n - 1); span = scope < 0 ? 1 : Math.min(span, n - scope);
  const hex = (k, w) => Paint.color(G.state.paint, k, w, G.state.bed), lab = w => Paint.groupColor(G.state.paint, 'label', w, G.state.bed), why = new Set(), tall = `The cabinet is as tall as the ${printer()} can print.`;
  const swap = (k, d) => L.map((x, j) => j === k ? d : x);
  $('cab').style.setProperty('--cab', hex('cabinet_top', 'body'));
  rows.forEach(({ r, i, set, x }, k) => {
    const band = inBand(k); r.classList.toggle('inband', !!band); if (band && !isOpen(band)) return;
    const d = L[k], up = Drawers.step(d, 1, low), down = Drawers.step(d, -1, low), flip = d.type === 'bins' && d.pull === 'flip_pull';
    const more = !up ? '20 is the tallest drawer.' : cannot(swap(k, up));
    const less = flip && d.u <= 5 ? 'With the fold-out handle, 5 is the lowest drawer.' : !down ? d.type === 'thin' ? 'A thin drawer cannot be any lower.' : `${low === 5 ? 'Without room for stackable bins, 5' : low} is the lowest drawer. One with a bottom for pencils and pens can be lower.` : cannot(swap(k, down));
    if (less) why.add(less); if (more) why.add(more);
    if (document.activeElement !== i) i.value = d.text;
    i.style.visibility = hold ? '' : 'hidden';
    set(d.type === 'bins' ? String(d.u) : d.type, `${Math.round(Drawers.mm(d))} mm`, less, more);
    x.disabled = n < 2;
    r.style.minHeight = `${40 + Drawers.mm(d) * 4 / 7}px`; r.classList.toggle('sel', k === picked);
    const body = hex(Paint.front(k), 'body');
    r.style.setProperty('--b', body); r.style.setProperty('--t', Paint.contrast(body, '#ffffff') > Paint.contrast(body, '#000000') ? '#fff' : '#000');
    r.style.setProperty('--lb', lab('body')); r.style.setProperty('--lt', lab('text'));
  });
  const full = l => l.length > MOST ? `${MOST} drawers is the most.` : cannot(l), add = full([...L, another(L)]), slim = full([...L, pencils(L)]);
  for (const b of bands) { const more = full([...L.slice(0, b.at + b.n), fresh(L[b.at]), ...L.slice(b.at + b.n)]); if (more) why.add(more); b.draw(L, hex, '', more); }
  $('adddrawer').disabled = !!add; $('addthin').disabled = !!slim;
  if (add === tall) { why.add(`There is no room for another drawer: the ${printer()} cannot print the cabinet any taller. Make a drawer lower, or remove one.`); why.delete(tall); } else if (add) why.add(add);
  if (slim && slim !== tall) why.add(slim);
  $('drawerwhy').textContent = [left, ...why].filter(Boolean).join(' ');
  const b = L.filter(d => d.type === 'bins'); $('samesize').hidden = !b.length || b.every(d => d.u === b[0].u);
  settings(L);
}
// a new drawer: like the highest one of its kind
const another = L => { const b = L.filter(d => d.type === 'bins').pop(); return b ? fresh(b) : { ...fresh(L[0]), type: 'bins', v: V('bin_units'), u: V('bin_units'), slides: 'sliders', bottom: 'gridfinity', lane: '', layout: [], pull: V('handle_style') }; };
const pencils = L => { const t = L.filter(d => d.type === 'thin').pop(); return t ? fresh(t) : Drawers.resize({ ...fresh(L[0]), bottom: 'pencils', lane: 'pencils', layout: [] }, Drawers.ONE); };
function select(k) { if (k === picked && (scope === k && span === 1 || scope < 0)) return; picked = k; if (scope >= 0) { scope = k; span = 1; } rows.forEach((x, j) => x.r.classList.toggle('sel', j === k)); if (scope >= 0) settings(G.drawers()); }
for (const [id, f] of [['adddrawer', another], ['addthin', pencils]]) $(id).addEventListener('click', () => { const L = G.drawers(); redo([...L, f(L)], L.map((_, k) => k), L.length); });
$('samesize').addEventListener('click', () => { const L = G.drawers(), b = L.filter(d => d.type === 'bins'), all = x => L.map(d => d.type === 'bins' ? Drawers.resize(d, x) : d), low = G.lowest(); let x = Math.max(low, Math.round(b.reduce((a, d) => a + d.u, 0) / b.length)); while (x > low && cannot(all(x))) x--; G.setMany(S(all(x))); });

// ---------------------------------------------------------------- drawer settings: of all drawers or of one. Bottom, slides and handle do not depend on each other
const KIND = { gridfinity: 'Gridfinity', flat: 'Flat', lanes: 'Pencils and pens', dividers: 'Compartments' };
const mine = L => L.map((_, k) => k).filter(k => scope < 0 || k >= scope && k < scope + span), plain = L => mine(L).filter(k => L[k].type === 'bins');
const alike = (L, ks, f) => { const v = new Set(ks.map(k => f(L[k]))); return v.size === 1 ? [...v][0] : ''; };
function change(ks, f, tag) { const L = G.drawers(); redo(L.map((d, k) => ks.includes(k) ? f(d) : d), L.map((_, k) => k), picked < 0 ? undefined : picked, tag); }
// a bottom for the drawers shown. Thin and slim drawers can only have lanes: with another bottom one becomes an ordinary drawer; for all drawers at once they stay as they are
function setBottom(b) {
  const L = G.drawers(), lane = Drawers.isLane(b), usual = () => Bottoms.usual(V('grid_width'), V('grid_depth')), ks = scope >= 0 || (lane && !plain(L).length) ? mine(L) : plain(L);
  change(ks, d => ({ ...(d.type !== 'bins' && !lane || d.type === 'slim' && !Drawers.SLIMS.includes(b) ? Drawers.resize(d, G.lowest()) : d), bottom: b, lane: lane ? b : '', layout: b === 'dividers' ? d.layout.length ? d.layout : usual() : [] }));
}
const layoutNow = () => { const L = G.drawers(), d = L[mine(L).find(k => L[k].bottom === 'dividers')], u = Bottoms.usual(V('grid_width'), V('grid_depth')); return d && d.layout.length ? d.layout : u; };
const setLayout = l => change(mine(G.drawers()).filter(k => G.drawers()[k].bottom === 'dividers'), d => ({ ...d, layout: l }));
let editor = null;
const edit = () => editor ? editor.draw() : editor = BottomEditor($('comped'), { get w() { return V('grid_width'); }, get d() { return V('grid_depth'); }, get: layoutNow, set: setLayout });
const press = (id, list, on, f) => {          // a row of choices; the buttons stay, so the keyboard stays on them
  const el = $(id), key = JSON.stringify(list); if (el.dataset.key !== key) { el.dataset.key = key; el.replaceChildren(...list.map(([v, html]) => { const b = button(''); b.innerHTML = html; b.dataset.v = v; b.addEventListener('click', () => el.go(v)); return b; })); }
  el.go = f; mark(id, String(on));
};
cards('slidecards', [{ v: 'sliders', n: 'With sliders', t: 'Opens all the way' }, { v: 'simple', n: 'Simple, no sliders', t: 'Fewer parts' }], v => { const L = G.drawers(); change(mine(L).filter(k => L[k].type !== 'slim' && (scope >= 0 || !plain(L).length || L[k].type === 'bins')), d => ({ ...d, slides: v })); });
cards('handlecards', [{ v: 'original', n: 'Handle' }, { v: 'flip_pull', n: 'Fold-out' }, { v: 'none', n: 'None' }], v => { const L = G.drawers(); change(plain(L), d => ({ ...d, pull: v })); });
$('stop').addEventListener('change', () => G.setMany({ simple_stop: $('stop').checked }));
for (const [id, name] of [['keys', 'one_layer_keys'], ['thinstop', 'one_layer_stop'], ['firm', 'firm_corners']]) $(id).addEventListener('change', () => G.setMany({ [name]: $(id).checked }));
const counts = [['Side by side', 0], ['Front to back', 1]].map(([t, a]) => {
  const box = make('div'), s = make('div', 'stepper'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', t); box.append(make('span', '', t), s); $('compcount').append(box);
  return stepper(s, t, d => { const W = V('grid_width') * 42, D = V('grid_depth') * 42, l = layoutNow(), z = Bottoms.shape(l, W, D); setLayout(Bottoms.parts(l, a, (a ? z.ny : z.nx) + d, W, D)); });
});
function settings(L) {
  const n = L.length, ks = mine(L), bins = plain(L), look = scope < 0 && bins.length ? bins : ks, W = V('grid_width') * 42, D = V('grid_depth') * 42, one = scope >= 0 && span === 1 ? L[scope] : null;
  // one button for a group whose drawers do not show; its own number for every other drawer
  const which = [], range = (k, m) => [`${k}+${m}`, `<span class="sr">Drawers </span>${k + 1}<span class="sr"> to </span><span aria-hidden="true">–</span>${k + m}`], now = scope < 0 ? '-1' : span > 1 ? `${scope}+${span}` : String(scope);
  if (n > 1) for (let k = 0; k < n;) { const b = bands.find(b => b.at === k); if (b && b.n < n) which.push(range(k, b.n)); if (b && !isOpen(b)) { k += b.n; continue; } for (const e = k + (b ? b.n : 1); k < e; k++) which.push([String(k), `<span class="sr">Drawer </span>${k + 1}`]); }
  if (scope >= 0 && !which.some(x => x[0] === now)) which.push(span > 1 ? range(scope, span) : [now, `<span class="sr">Drawer </span>${scope + 1}`]);
  press('dwhich', [['-1', 'All drawers'], ...which.sort((a, b) => parseInt(b[0], 10) - parseInt(a[0], 10) || b[0].length - a[0].length)], now, v => { const [k, m] = v.split('+'); scope = +k; span = +m || 1; picked = scope; drawers(); });
  // bottom
  const b = alike(L, look, d => d.bottom), lane = Drawers.isLane(b), mix = !b && alike(L, look, d => !!d.lane) === true;
  press('bkinds', Object.entries(KIND).map(([v, t]) => [v, BottomEditor.pic(v) + t]), lane || mix ? 'lanes' : b, v => setBottom(v === 'lanes' ? lane ? b : 'pencils' : v));
  $('lanekinds').hidden = !lane && !mix;
  if (lane || mix) press('lanekinds', ['pencils', 'pens', 'thin_markers', 'markers'].map(v => { const m = Drawers.lanes({ ...L[look[0]], bottom: v, lane: v, type: L[look[0]].type === 'slim' && v === 'pens' ? 'bins' : L[look[0]].type }, V('grid_width')); return [v, `${Bottoms.LANES[v].name}<small>${m} lanes</small>`]; }), b, setBottom);
  const long = lane && !Bottoms.longEnough(b, V('grid_depth')), others = scope < 0 && bins.length && bins.length < n ? ' Thin and slim drawers keep their lanes: pick a number to change one.' : '';
  $('bottomnote').textContent = (!b && !mix ? 'Your drawers have different bottoms. A choice here changes all of them. Pick a number to change one drawer.' : b === 'gridfinity' ? 'For Gridfinity bins, which you print or already have.' : b === 'flat' ? 'Smooth and closed. Needs no bins, but takes a little more filament than an open Gridfinity bottom.' : b === 'dividers' ? '' :
    `Each lane holds ${b === 'pencils' || mix ? 'a pencil' : b === 'pens' ? 'a pen' : 'a marker'}${lane ? `, up to ${Bottoms.LANES[b].d} mm thick` : ''}.${long ? b === 'pencils' ? ` New pencils are up to ${Bottoms.LANES.pencils.long} mm long. This drawer is ${D} mm deep, so choose a depth of 5 for them.` : ` Many are longer than this drawer (${D} mm).` : ''}`) + others;
  // one layer of pencils in a higher drawer wastes its height
  const waste = look.filter(k => L[k].lane && L[k].type !== 'thin'), thinned = L.map((d, k) => waste.includes(k) ? Drawers.resize(d, Drawers.ONE) : d), t = $('thinner');
  t.hidden = !waste.length || !!cannot(thinned);
  if (!t.hidden) {
    const now = Math.round(Math.max(...waste.map(k => Drawers.mm(L[k])))), to = Math.round(Math.max(...waste.map(k => Drawers.THIN[L[k].lane].h)));
    t.querySelector('span').textContent = `The lanes hold one layer. A thin drawer holds the same and is only ${to} mm high instead of ${now} mm.`; t.querySelector('button').textContent = waste.length > 1 ? 'Make them thin' : 'Make it thin';
    t.querySelector('button').onclick = () => change(waste, d => Drawers.resize(d, Drawers.ONE));
  }
  $('comps').hidden = b !== 'dividers';
  if (b === 'dividers') {
    const z = Bottoms.shape(layoutNow(), W, D); [[z.nx, W], [z.ny, D]].forEach(([m, len], a) => counts[a](String(m), m > 1 ? 'parts' : 'part', m < 2 ? 'One is the least' : '', m >= Bottoms.most(len) ? 'No room for more' : ''));
    edit(); $('comprooms').textContent = `${z.rooms} ${z.rooms === 1 ? 'compartment' : 'compartments'}. Sizes in mm.${scope < 0 && new Set(look.map(k => JSON.stringify(L[k].layout))).size > 1 ? ' Your drawers have different compartments: a change here makes them all like this one.' : ''}`;
  }
  // slides
  const slide = alike(L, look, d => d.slides), slimOnly = look.every(k => L[k].type === 'slim'), thin = look.every(k => L[k].type === 'thin');
  $('h-slides').textContent = scope < 0 ? 'How the drawers slide' : span > 1 ? 'How these drawers slide' : 'How this drawer slides';
  mark('slidecards', slide); $('slidecards').children[1].disabled = slimOnly;
  $('slidenote').textContent = slimOnly ? 'A slim drawer always has sliders.' : !slide ? 'Some drawers have sliders, some do not. A choice here changes all of them.' :
    slide === 'sliders' ? `With sliders: the drawer opens all the way, so you reach everything, and it stays strong while it is open.${thin ? ' It has a few lanes less than without them.' : ''}` :
    thin ? `Simple, no sliders: one single part. ${V('one_layer_stop') ? 'It comes out when you want it to, so' : 'It slides right out, so'} you can put the whole drawer on the table.` :
    `Simple, no sliders: fewer parts and faster to print. It opens ${V('grid_depth') <= 2 ? 'a bit more than half' : 'about two thirds'} of the way, so things at the back are harder to reach. Best for light things.`;
  $('stopbox').hidden = !look.some(k => L[k].type === 'bins' && L[k].slides === 'simple'); $('stop').checked = !!V('simple_stop');
  // what is not test-printed yet, for the drawers that can have it (one setting for all of them)
  const thins = ks.filter(k => L[k].type === 'thin'), tick = (id, show, name, no, text) => { $(id + 'box').hidden = !show; $(id).disabled = !!no; $(id).checked = !no && !!V(name); $(id + 'note').textContent = no || text; };
  tick('keys', thins.some(k => L[k].lane === 'pencils'), 'one_layer_keys', V('one_layer_groove') !== 'round' ? 'Only in round grooves. You have ridges, under All settings.' : '',
    `A small flap under the front end of every pencil. Open the drawer and push one up from below: that pencil rises.${thins.some(k => L[k].lane !== 'pencils') ? ' Only pencil drawers get them.' : ''}`);
  const thinSimple = L.filter(d => d.type === 'thin' && d.slides === 'simple'), stopped = thinSimple[0] && ['pencils', 'pens', 'thin_markers', 'markers'].filter(v => thinSimple.some(d => d.lane === v)).map(v => [false, true].map(stop => Drawers.lanes({ ...thinSimple.find(d => d.lane === v), stop }, V('grid_width'))));
  tick('thinstop', thins.some(k => L[k].slides === 'simple'), 'one_layer_stop', '',
    `To take a drawer out, lift the pads beside its lanes, left and right.${stopped ? ` ${stopped.map(x => `${x[1]} lanes instead of ${x[0]}`).join(', ')}.` : ''} It needs cabinet walls made for it, so print the walls and the drawers with the same choice.`);
  const fives = look.filter(k => L[k].type === 'bins' && (!L[k].made || L[k].made === 'parts'));
  tick('firm', fives.length, 'firm_corners', '', 'For drawers made of five parts: tighter upper corners, and ribs that stop a side from going on the wrong way. Sides, back, front and sliders made this way do not mix with ones made without it.');
  // how a simple drawer is made. Shown as soon as the model has the setting
  const plainOnes = look.filter(k => L[k].made), bed = Fit.BEDS[G.state.bed], made = V('simple_drawer_build'), want = G.rawValue('simple_drawer_build');
  $('buildbox').hidden = !plainOnes.length || !made;
  if (plainOnes.length && made) {
    const can = b => Drawers.build(n => n === 'covered_drawers' ? false : V(n), s => Fit.fits(bed, s), b) === b, lid = V('covered_drawers'), low = L.every((d, k) => !k || !d.made);      // low: only the lowest drawer is a simple one
    const no = lid ? `not for covered drawers${Drawers.thin(L) ? ' (thin drawers need them)' : ''}, because the levers need the room under the cover` : low ? 'not for the lowest drawer. It always gets a separate front, because the cabinet\'s lower joint needs the room' : !can('one_piece') ? `too big for the ${printer()} at this size` : '', way = made === 'one_piece' && low ? 'body_front' : made;
    press('buildseg', [['body_front', 'Body and front'], ['one_piece', 'All in one piece']], way, v => G.setMany({ simple_drawer_build: v }));
    const [two, one1] = $('buildseg').children; two.disabled = !can('body_front'); one1.disabled = !!no;
    $('buildnote').textContent = (way === 'parts' ? `${want === 'parts' && can('body_front') ? 'Made of five parts.' : `At this size the drawer is too big for the ${printer()} in one or two parts, so it is made of five.`}` :
      way === 'one_piece' ? `One single part, nothing to put together. It has the standard handle, low on the front, and one color.${L[0].made ? ' The lowest drawer always gets a separate front, because the cabinet\'s lower joint needs the room.' : ''}` :
      'Two parts: the front clicks on. It can have its own color and any handle.') + (no && way !== 'parts' ? ` All in one piece: ${no}.` : '');
  }
  // handle
  const own = bins.filter(k => L[k].made !== 'one_piece'); mark('handlecards', bins.length ? alike(L, bins, d => d.pull) : ''); $('handlecards').hidden = !own.length;
  const ok = own.length > 0 && own.every(k => Fit.flipFits(V, k)), narrow = V('grid_width') < 3;
  [...$('handlecards').children].find(x => x.dataset.v === 'flip_pull').disabled = !ok;
  $('handlewhy').textContent = !bins.length ? (one && one.type === 'slim' ? 'A slim drawer has a pull of its own beside the label.' : 'Thin drawers have a handle of their own, in one piece with the drawer.') : !own.length ? 'A drawer in one piece has the standard handle.' : ok ? '' : `The fold-out handle needs ${narrow ? 'a width of 3 or more' : 'drawers of 5 or higher'}.`;
  $('thinpullbox').hidden = !thins.length;
  if (thins.length) {
    const wide = V('grid_width') >= 4, way = V('one_layer_pull');
    press('thinpullseg', [['columns', 'Left, middle, right'], ['push_button', wide ? 'Push button' : 'Middle grip']], way, v => G.setMany({ one_layer_pull: v }));
    $('thinpullnote').textContent = way === 'columns' ? 'The handles take turns, so there is room for your fingers.' : wide ? 'Every drawer has the same handle in the middle: press the button beside it, and an arm swings out to pull.' : 'Every drawer has the same small grip in the middle. The push button needs a width of 4 or more.';
  }
  strain(L); Experimental.drawers(L, look, ks);
}
// heavy things in a drawer without sliders. Shown beside the weight, beside the choice of slides and before printing
const STRAIN = { warn: 'These things are too heavy for a simple drawer. It gets hard to pull, and it can break if someone leans on it while it is open. Sliders open all the way and stay strong.', hint: 'With this weight a simple drawer gets stiff when it is far open. Sliders run easier.' };
function strain(L) {
  for (const [id, own] of [['strain0'], ['strain1', true], ['strain2']]) {
    const ks = L.map((_, k) => k).filter(k => Drawers.strain(L[k], G.state.load) && (!own || scope < 0 || k >= scope && k < scope + span)), el = $(id), kind = ks.length ? Drawers.strain(L[ks[0]], G.state.load) : '';
    const text = kind ? (L.length > 1 && ks.length < L.length && !(own && scope >= 0) ? `Drawer${ks.length > 1 ? 's' : ''} ${every(ks.map(k => k + 1))}: ` : '') + STRAIN[kind] : '';
    el.ks = ks; if (el.dataset.text === text) continue;
    el.dataset.text = text; el.replaceChildren(); el.className = 'strain'; if (!kind) continue;
    el.className = 'strain notice' + (kind === 'hint' ? ' calm' : ''); el.setAttribute('role', 'status');
    const acts = make('div', 'actions'), go = button(kind === 'warn' ? 'primary' : '', 'Use sliders'); go.addEventListener('click', () => change(el.ks, d => ({ ...d, slides: 'sliders' })));
    acts.append(go); el.append(...(kind === 'warn' ? [make('b', '', 'Too heavy without sliders')] : []), make('div', '', text), acts);
  }
}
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
  { p: 'covered_drawers', n: 'Covered drawers', t: 'Each drawer closes the one below, so small things stay in their own drawer when the cabinet tips over.', must: () => Drawers.thin(G.drawers()) ? 'Thin drawers need this: the drawer above is their lid.' : '' },
  { p: 'safe_edges', n: 'Rounded edges', t: 'Smooth to carry and to bump into.' },
  { p: 'label_holder', n: 'Drawer labels', t: 'What is in it, on the front of every drawer.' },
  { p: 'bin_stacking_lip', n: 'Room for stackable bins', t: 'For bins with a stacking rim. Drawers are 4.4 mm taller.' },
  { p: '', n: 'Keys to join cabinets', t: 'Adds small keys to the print file, to join two cabinets side by side.', off: () => V('sbs_enable') ? '' : 'The pockets for the keys are switched off under All settings.' },
];
for (const x of EXTRAS) {
  const l = make('label', 'bool'), i = make('input'), s = make('span'); x.i = i; x.note = make('div', 'note', x.t);
  i.type = 'checkbox'; i.id = 'x-' + (x.p || 'join'); s.append(make('span', 't', x.n), x.note); l.append(i, s); $('extras').append(l);
  i.addEventListener('change', () => { if (!x.p) { $('xjoin').checked = i.checked; $('xjoin').dispatchEvent(new Event('change')); } else G.setMany({ [x.p]: i.checked ? x.on || true : x.no || false }); });
}
const FEET = {
  printed: 'Rubber feet, printed into the bottom in one go. They grip the table best. You need a spool of TPU (soft filament) for them.',
  solid: 'Solid: no rubber needed. The feet are part of the bottom, in its own plastic. The cabinet slides more easily on a smooth table.',
  push_in: 'Separate rubber feet that you push into the bottom. You need a spool of TPU (soft filament) for them.',
  none: 'No feet: the bottom is flat, and a cabinet on top is not held in place.',
};
function feet() {
  const now = V('feet') ? V('feet_style') : 'none', why = G.feetWhy();
  press('feetseg', [['printed', 'Rubber, printed in'], ['solid', 'Solid'], ['push_in', 'Rubber, pushed in'], ['none', 'None']], now, v => G.setMany(v === 'none' ? { feet: false } : { feet: true, feet_style: v }));
  $('feetseg').children[0].disabled = !!why;
  $('feetnote').textContent = FEET[now] + (why ? ` Rubber feet cannot be printed in: ${why}.` : '');
  Experimental.feet($('feetseg').children, now);
}
function extras() { feet(); for (const x of EXTRAS) { const must = x.must ? x.must() : '', off = x.off ? x.off() : must; x.i.checked = !!must || !off && (!x.p ? G.state.join : x.on ? V(x.p) === x.on : !!V(x.p)); x.i.disabled = !!off; x.note.textContent = off ? `${x.t} ${off}` : x.t; Experimental.extra(x.p, x.i.parentNode.querySelector('.t'), x.note, x.i.checked); } }

// ---------------------------------------------------------------- print
$('xbed2').innerHTML = $('xbed').innerHTML;
$('xbed2').addEventListener('change', () => drive('xbed', $('xbed2').value));
function choose(mode) { G.setPick({ mode, drawer: G.pick.drawer || 0, qty: G.pick.qty || {} }); $('xprog').textContent = ''; again(); }
function again() { parts(); G.showPlan(); Colors.shop(); }
$('whichdrawer').addEventListener('change', () => { G.setPick({ ...G.pick, drawer: Number($('whichdrawer').value) }); again(); });
let partKeys = '', partRows = [];
function options(sel, v) { sel.replaceChildren(...G.drawers().map((_, k) => { const o = make('option', '', G.drawerName(k)); o.value = k; return o; }).reverse()); sel.value = Math.min(v, V('num_drawers') - 1); }
function parts() {
  const p = G.pick, plan = G.planAll();
  p.drawer = Math.min(p.drawer || 0, V('num_drawers') - 1);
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
  const s = G.state;
  mark('usecards', s.use); mark('loadcards', s.load);
  for (const id of ['ink', 'useink']) { mark(id + 'seg', $(id).value); $(id + 'pic').dataset.v = $(id).value; for (const b of $(id + 'seg').children) b.disabled = [...$(id).options].find(o => o.value === b.dataset.v).disabled; }
  size(); drawers(); sizes(); extras(); Experimental.notes();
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
G.on.ready = () => { ready = true; Experimental.settings(); refresh(); Designs.fromAddress(); };
window.UI = { show, refresh, stepper, get tab() { return tab; }, get picked() { return picked; } };
show('Start');
}
