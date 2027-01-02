// Choosing a printer: a search field that understands what people type, the printers used before, the usual ones, all of them by maker, and a form for one that is not in the list.
//   PrinterPick.open({ title, from: key now, check(key) -> [what would change], done(key) })
// Three ways were weighed (one long list, a maker first and then its models, search first): search first is the quickest with a hundred printers and more, and the makers stay below for looking around.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, MOST = 500;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, click) => { const b = make('button', cls, text); b.type = 'button'; if (click) b.addEventListener('click', click); return b; };
const cm = v => Math.round(v), short = k => Fit.BEDS[k].name.replace('Bambu Lab ', '');
const USUAL = ['p1s', 'a1', 'a1mini', 'p2s', 'ender3v3se', 'k1c', 'k2plus', 'mk4s', 'coreone', 'u1', 'kobras1', 'centauricarbon'];
// the bed from above, all to the same scale, with the squares of a grid that fit on it
function drawing(k) {
  const b = Fit.BEDS[k], p = Printers.get(k) || {}, S = 44 / 420, w = Math.min(44, b.w * S), d = Math.min(44, b.d * S), x = 22 - w / 2, y = 23 - d / 2, n = v => v.toFixed(1), out = [];
  const shape = p.round ? `<circle cx="22" cy="23" r="${n(p.round * S / 2)}"/>` : `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(d)}" rx="2"/>`;
  for (let i = 0; (i + 1) * 42 <= b.w; i++) for (let j = 0; (j + 1) * 42 <= b.d; j++) out.push(`<rect class="q" x="${n(x + (i * 42 + (b.w % 42) / 2) * S + .5)}" y="${n(y + (j * 42 + (b.d % 42) / 2) * S + .5)}" width="${n(42 * S - 1)}" height="${n(42 * S - 1)}"/>`);
  return `<svg viewBox="0 0 44 46" aria-hidden="true">${shape}${out.join('')}</svg>`;
}
const colorsOf = k => { const p = Printers.get(k); return !p ? '' : p.way === 'hand' ? 'one color' : p.way === 'heads' ? `${p.places} toolheads` : p.places > 1 ? `${p.places} colors with ${p.unit || 'a changer'}` : 'one color'; };
function card(k, click, now) {
  const b = Fit.BEDS[k], p = Printers.get(k), c = button('pcard', undefined, () => click(k)), t = make('span'); c.innerHTML = drawing(k); c.dataset.k = k; if (now) c.setAttribute('aria-current', 'true');
  t.append(make('b', '', short(k)), make('small', '', [`${cm(p && p.round ? p.round : b.w)}${p && p.round ? ' mm round' : ` × ${cm(b.d)} mm`}`, colorsOf(k)].filter(Boolean).join(', '))); c.append(t); return c;
}
const box = make('dialog'); box.id = 'printerbox'; box.setAttribute('aria-labelledby', 'pp-title');
box.innerHTML = `<div class="dhead"><button type="button" id="pp-back" hidden>Back</button><h2 id="pp-title"></h2><button type="button" id="pp-close">Close</button></div>
<div class="dbody"><div id="pp-find"><label class="sr" for="pp-q">Find your printer</label><input type="search" id="pp-q" placeholder="Type its name: Ender 3, K2 Plus, MK4…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
<p class="sr" id="pp-count" role="status"></p><div id="pp-list"></div></div><div id="pp-more" hidden></div></div>`;
document.body.append(box);
let job = null, opened = '';
// the printers in the print plan are the ones somebody has; before there are any, those that were picked last
const myRows = () => window.PrintPlan ? PrintPlan.kit.rows() : [], myBeds = () => { const l = [...new Set(myRows().map(r => r.bed))]; return l.length ? l : MyPrinters.printers; };
const close = () => box.close(), group = (title, ks, note) => { const s = make('section'), h = make('h3', '', title), g = make('div', 'pcards'); g.append(...ks.map(k => card(k, chosen, k === job.from))); s.append(h, ...(note ? [make('p', 'note', note)] : []), g); return s; };
const elsewhere = (text, name) => { const b = button('wide', text, () => form(name)); b.id = 'pp-own'; return b; };
function list() {
  const q = $('pp-q').value.trim(), L = $('pp-list');
  if (q) {
    const found = Printers.find(Fit.BEDS, q, 24), like = found.length < 2 ? Printers.meant(Fit.BEDS, q, 12).filter(p => !found.includes(p)) : [], hits = [...found, ...like], mine = myBeds().filter(k => (Printers.names[k] || '').toLowerCase().includes(q.toLowerCase()));
    const ks = [...new Set([...mine, ...hits.map(p => p.k)])]; $('pp-count').textContent = ks.length ? `${ks.length} printers` : 'Nothing found';
    const g = make('div', 'pcards'); g.append(...ks.map(k => card(k, chosen, k === job.from)));
    L.replaceChildren(...(like.length && !found.length && !mine.length ? [make('p', '', 'Did you mean one of these?')] : []), ks.length ? g : make('p', '', `“${q}” is not in the list. That is fine: tell the page how big it prints.`), elsewhere(ks.length ? 'Mine is not here' : 'Tell the size', ks.length && !like.length ? '' : q)); return;
  }
  $('pp-count').textContent = ''; const kids = [], mine = myBeds(); if (mine.length) kids.push(group('My printers', mine));
  kids.push(group('Often used', USUAL.filter(k => !mine.includes(k))));
  const all = make('section'); all.append(make('h3', '', 'All makers'));
  for (const b of Printers.brands(Fit.BEDS)) {
    const d = make('details', 'pbrand'), s = make('summary'); s.append(make('b', '', b.name), make('small', '', String(b.printers.length))); d.append(s); d.open = opened === b.name;
    const fill = () => { if (d.open && d.children.length < 2) { const g = make('div', 'pcards'); g.append(...b.printers.slice().sort((x, y) => (x.rank || 3) - (y.rank || 3)).map(p => card(p.k, chosen, p.k === job.from))); d.append(g); } if (d.open) opened = b.name; else if (opened === b.name) opened = ''; };
    fill(); d.addEventListener('toggle', fill); all.append(d);
  }
  kids.push(all, elsewhere('Mine is not in the list', '')); L.replaceChildren(...kids);
}
function step(title, ...kids) { $('pp-title').textContent = title; $('pp-find').hidden = true; $('pp-more').hidden = false; $('pp-back').hidden = false; box.classList.add('short'); $('pp-more').replaceChildren(...kids); box.querySelector('.dbody').scrollTop = 0; const f = $('pp-more').querySelector('input,button'); if (f) f.focus(); }
function find() { $('pp-title').textContent = job.title; $('pp-find').hidden = false; $('pp-more').hidden = true; $('pp-back').hidden = true; box.classList.remove('short'); list(); }
// a printer was tapped: ask what the page cannot know, say what would change, then take it
function chosen(k) {
  const p = Printers.get(k);
  if (p && !p.own && p.way === 'changer' && p.sold && !MyPrinters.told(k)) { askUnit(k); return; }
  look(k);
}
function askUnit(k) {
  const p = Printers.get(k), g = make('div', 'cards tall'), say = on => { MyPrinters.setUnit(k, on); look(k); };
  const one = (t, n, on) => { const b = button('card', undefined, () => say(on)); const s = make('span'); s.append(make('b', '', t), make('small', '', n)); b.append(s); return b; };
  g.append(one(`Yes, with ${p.unit || 'a filament changer'}`, `It changes between ${p.places} filaments by itself.`, true), one('No', 'I put in one filament at a time.', false));
  step(short(k), make('h3', '', 'Does yours change colors by itself?'), make('p', 'note', p.sold === 'extra' ? `Most have one filament at a time. ${p.unit || 'The changer'} is sold separately.` : `It is sold with and without ${p.unit || 'the changer'}.`), g);
}
function look(k) {
  const changes = job.check ? job.check(k) : [];
  if (!changes.length) { take(k); return; }
  const ul = make('ul'), a = make('div', 'actions'); ul.append(...changes.map(t => make('li', '', t))); a.append(button('primary', 'Change it to fit', () => take(k)), button('', 'Keep my design', close));
  step(short(k), make('h3', '', `Your cabinet is too big for the ${short(k)}`), make('p', '', 'To print on it, this has to change:'), ul, make('p', 'note', 'Nothing has changed yet. You can also undo it afterward.'), a);
}
function take(k) { MyPrinters.use(k); const j = job; close(); j.done(k); }
// a printer that is not in the list
function form(name) {
  const f = make('form', 'pform'), num = (id, t, v, lo, hi) => { const l = make('label', '', t), i = make('input'); i.type = 'number'; i.id = id; i.min = lo; i.max = hi; i.step = 1; i.value = v; i.required = true; i.inputMode = 'numeric'; l.append(i); return l; };
  const n = make('label', '', 'Its name'), ni = make('input'); ni.id = 'po-name'; ni.maxLength = 40; ni.value = name || ''; ni.placeholder = 'My printer'; ni.autocomplete = 'off'; n.append(ni);
  const size = make('div', 'pthree'); size.append(num('po-w', 'Width, mm', 220, 100, 1000), num('po-d', 'Depth, mm', 220, 100, 1000), num('po-h', 'Height, mm', 250, 60, 2000));
  const way = make('fieldset'); way.append(make('legend', '', 'How does it change colors?')); const opts = [['hand', 'One color at a time', 'You change the filament yourself.'], ['changer', 'A filament changer', 'One nozzle, and a box that swaps the filament.'], ['heads', 'Several toolheads', 'Each filament has its own nozzle.']];
  for (const [v, t, d] of opts) { const l = make('label', 'pradio'), i = make('input'), s = make('span'); i.type = 'radio'; i.name = 'po-way'; i.value = v; i.checked = v === 'hand'; s.append(make('b', '', t), make('small', '', d)); l.append(i, s); way.append(l); }
  const count = num('po-n', 'How many filaments?', 4, 2, 24), tick = (id, t, d) => { const l = make('label', 'bool'), i = make('input'), s = make('span'); i.type = 'checkbox'; i.id = id; s.append(make('span', 't', t), ...(d ? [make('div', 'note', d)] : [])); l.append(i, s); return l; };
  const soft = tick('po-t', 'It prints PLA and soft rubber (TPU) in one part', 'Then the feet can be printed right into the bottom.'), closed = tick('po-c', 'It has a closed case'), go = button('primary wide', 'Use this printer'); go.type = 'submit';
  const sync = () => { const w = f.querySelector('[name=po-way]:checked').value; count.hidden = w === 'hand'; count.querySelector('input').disabled = w === 'hand'; soft.hidden = w !== 'heads'; }; way.addEventListener('change', sync);
  f.append(n, make('h3', '', 'How big can a part be?'), make('p', 'note', 'The size of the bed and the height, as the maker states them. If clips hold the plate at the edge, write a little less.'), size, way, count, soft, closed, make('p', 'note', 'The parts are made for a nozzle of 0.4 mm, the usual one. With another size the joints may be too tight or too loose.'), go);
  f.addEventListener('submit', e => { e.preventDefault(); const v = id => f.querySelector('#' + id), k = Printers.ownKey({ w: v('po-w').value, d: v('po-d').value, h: v('po-h').value, way: f.querySelector('[name=po-way]:checked').value, places: v('po-n').value, mix: v('po-t').checked, closed: v('po-c').checked }); if (!Fit.know(k)) return; MyPrinters.name(k, v('po-name').value); look(k); });
  sync(); step('Your own printer', f);
}
$('pp-q').addEventListener('input', () => { list(); box.querySelector('.dbody').scrollTop = 0; });
$('pp-q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('pp-list').querySelector('.pcard'); if (b && $('pp-q').value.trim()) b.click(); } else if (e.key === 'ArrowDown') { const b = $('pp-list').querySelector('.pcard'); if (b) { e.preventDefault(); b.focus(); } } });
$('pp-list').addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d || !e.target.classList.contains('pcard')) return; const l = [...$('pp-list').querySelectorAll('.pcard')], i = l.indexOf(e.target) + d; e.preventDefault(); (l[i] || (i < 0 ? $('pp-q') : l[l.length - 1])).focus(); });
$('pp-back').addEventListener('click', find); $('pp-close').addEventListener('click', close); box.addEventListener('click', e => { if (e.target === box) close(); });
let back = null; box.addEventListener('close', () => { if (back && back.isConnected) back.focus(); });
window.PrinterPick = { drawing, colorsOf, short, open(o) { job = { title: 'Which printer do you have?', from: '', ...o }; back = document.activeElement; $('pp-q').value = ''; find(); if (!box.open) box.showModal(); box.querySelector('.dbody').scrollTop = 0; if (matchMedia('(hover:hover)').matches) $('pp-q').focus(); else $('pp-title').focus(); } };

// ---- in the Start tab and above the print file: the printer now, a button to change it, and its slicer
const LINES = [['xbed', 'printernow'], ['xbed2', 'printernow2']];
function show() {
  const s = G.state, on = s.chosen;
  for (const [, id] of LINES) { const b = $(id); if (!b) continue; const t = make('span'), k = s.bed; if (on) { b.innerHTML = drawing(k); const mine = window.PrintPlan ? PrintPlan.kit.printers() : [], own = mine.find(p => p.bed === k), named = own && own.name !== Fit.BEDS[k].name; t.append(make('b', '', (named ? own.name : Fit.BEDS[k].name) + (mine.length > 1 && own ? ` and ${mine.length - 1} more` : '')), make('small', '', `${named ? Fit.BEDS[k].name + '. ' : ''}${colorsOf(k) ? unitText(k) + '. ' : ''}Tap to change`)); } else { b.innerHTML = '<svg viewBox="0 0 44 46" aria-hidden="true"><path d="M8 40V8h28v32M4 40h36M8 15h28M22 15v8M17 34h10"/></svg>'; t.append(make('b', '', 'Choose your printer'), make('small', '', 'Bambu Lab, Prusa, Creality, Snapmaker and many more')); } b.append(t); b.classList.toggle('none', !on); }
  $('moreprinters').textContent = window.PrintPlan && PrintPlan.kit.printers().length > 1 ? 'My printers' : 'I have several printers';
  const x = $('printerxp'), p = on && Printers.get(s.bed); x.hidden = !p; if (p) x.replaceChildren(make('small', 'xp', 'Experimental'), ` ${Experimental.FEATURES.other_printers.why}`);
  slicer();
}
const unitText = k => { const p = Printers.get(k); return p.way === 'changer' && !MyPrinters.unit(k) ? `One color at a time, no ${p.unit || 'changer'}` : colorsOf(k)[0].toUpperCase() + colorsOf(k).slice(1); };
function slicer() {
  const s = G.state, p = s.chosen && Printers.get(s.bed), q = $('slicerbox'); if (!q) return; q.hidden = !p;
  $('xhow').textContent = p ? '' : 'One file for Bambu Studio, with every part placed on plates for your printer, in its print position and in the colors you picked.'; if (!p) return;
  const now = MyPrinters.slicer(s.bed), l = Slicers.of(s.bed); $('slicer').replaceChildren(...l.map(k => new Option(Slicers.V[k].name + (Slicers.tried(k) || k === 'other' ? '' : ' (not tried yet)'), k))); $('slicer').value = now; $('getslicer').hidden = now !== 'orca' && now !== 'bare';
  $('unitbox').hidden = p.way !== 'changer' || p.own; $('unit').checked = MyPrinters.unit(s.bed); $('unitname').textContent = `It has ${p.unit || 'a filament changer'}`;
  $('xhow').textContent = Slicers.how(s.bed, now, MyPrinters.unit(s.bed));
}
for (const [, id] of LINES) $(id).addEventListener('click', () => PrinterPick.open({ from: G.state.chosen ? G.state.bed : '', check: G.wouldChange, done: k => { G.setPrinter(k); if (window.PrintPlan) PrintPlan.kit.own(k); show(); } }));
$('slicer').addEventListener('change', () => { MyPrinters.setSlicer(G.state.bed, $('slicer').value); $('xprog').textContent = ''; slicer(); });
$('unit').addEventListener('change', () => { const was = G.others(); MyPrinters.setUnit(G.state.bed, $('unit').checked); show(); G.respooled(was); });
PrinterPick.show = show;
}
