// "What goes inside": the bins of a drawer from above, and the window to choose a bin and answer its questions. Also bins without any cabinet.
// What bins can be: bins.js. Where they stand: things.js. Drawings: bins_draw.js. Everything is kept through window.gfd, so Undo, links and files know it.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, T = Things, L = BinsLayout, GU = 42, V = n => G.value(n);
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, f) => { const b = make('button', cls, text); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
const only = () => !!V('only_bins'), style = () => V('bin_label_style'), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

// ---------------------------------------------------------------- the drawer that is worked on
let at = -1, was = -1, sel = -1, want = null;      // at: its number; was: the one picked in the list above; sel: the selected bin; want: the square a new one should go to
const goesIn = d => d.type === 'bins';
function which() {
  if (only()) return 0; const l = G.drawers(), p = UI.picked;
  if (p !== was) { was = p; if (p >= 0 && l[p] && goesIn(l[p])) { if (at !== p) sel = -1; at = p; } }
  if (!l[at] || !goesIn(l[at])) { at = l.findIndex(d => goesIn(d) && d.things.length); if (at < 0) at = l.map(goesIn).lastIndexOf(true); sel = -1; }
  return at;
}
const listOf = k => only() ? V('own_drawer_things') : k < 0 ? [] : G.drawers()[k].things;
const room = k => T.drawer(V, k, only() ? null : G.drawers()[k]);
// the settings for other bins in drawer k. more: what else changes in that drawer
function settingsWith(k, list, more = {}) {
  if (only()) return { own_drawer_things: list };
  const l = G.drawers().slice(), d = { ...l[k], things: list, ...more }; if (!list.length && d.bottom === 'things' || !['gridfinity', 'things'].includes(d.bottom)) { d.bottom = 'gridfinity'; d.lane = ''; d.layout = []; }
  l[k] = d; return G.settingsFor(l);
}
const keep = (k, list, more, tag) => G.setMany(settingsWith(k, list, more), tag);
const name = q => { const s = T.setOf(q), e = Bins.SHELF.flatMap(g => g[1]).find(x => x[0] === q[0] && x[1] === s); return T.said(q) || (e ? e[2] : Bins.KINDS[q[0]].name); };
const mm = v => `${Math.round(v)} mm`, squares = (w, d) => `${w} × ${d} squares`;

// ---------------------------------------------------------------- the drawer from above
const SVG = 'http://www.w3.org/2000/svg', view = $('binplan'); let drag = null;
const svgEl = (tag, a, p) => { const e = document.createElementNS(SVG, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
function draw(k) {
  const dr = room(k), list = drag && drag.list || listOf(k), W = dr.W * GU, D = dr.D * GU, focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.bin : undefined, big = Math.max(W, D) / 260;
  view.textContent = '';
  const v = svgEl('svg', { class: 'bn-pic', viewBox: `${-5 * big} ${-D - 4 * big} ${W + 10 * big} ${D + 24 * big}`, role: 'group', 'aria-label': 'The drawer from above. Tap a bin to select it.' }, view);
  svgEl('rect', { class: 'floor', x: 0, y: -D, width: W, height: D, rx: 3 }, v); svgEl('rect', { class: 'front', x: -4 * big, y: 2 * big, width: W + 8 * big, height: 15 * big, rx: 3 * big }, v);
  const f = svgEl('text', { class: 'ends', x: W / 2, y: 9.8 * big, 'font-size': 10 * big }, v); f.textContent = 'Front';
  const full = new Set(); for (const q of list) for (let x = 0; x < q[3]; x++) for (let y = 0; y < q[4]; y++) full.add(`${q[1] + x},${q[2] + y}`);
  for (let y = 0; y < dr.D; y++) for (let x = 0; x < dr.W; x++) if (!full.has(`${x},${y}`)) {
    const g = svgEl('g', { class: 'free', transform: `translate(${x * GU} ${-(y + 1) * GU})` }, v); svgEl('rect', { x: 1.5, y: 1.5, width: GU - 3, height: GU - 3, rx: 4 }, g); svgEl('path', { d: 'M21 15v12M15 21h12' }, g);
    g.addEventListener('click', () => { want = [x, y]; open(k, -1); });
  }
  list.forEach((q, i) => {
    const see = T.look(q, dr, style()), g = svgEl('g', { class: `bn${i === sel ? ' sel' : ''}${see.wrong.length ? ' bad' : ''}`, transform: `translate(${q[1] * GU} ${-q[2] * GU})`, tabindex: 0, role: 'button', 'aria-pressed': i === sel, 'aria-label': `${name(q)}, ${squares(q[3], q[4])}${see.wrong.length ? '. Does not fit' : ''}` }, v);
    g.dataset.bin = i; g.innerHTML = BinsDraw.placed(q, see) + `<rect class="ring" x="1" y="${-q[4] * GU + 1}" width="${q[3] * GU - 2}" height="${q[4] * GU - 2}" rx="4"/>`;
    g.addEventListener('pointerdown', e => grab(e, v, k, i)); g.addEventListener('keydown', e => key(e, k, i)); g.addEventListener('dblclick', () => open(k, i));
    g.addEventListener('click', e => { if (sel !== i && !drag) { sel = i; show(); } });
  });
  if (focus !== undefined) { const e = view.querySelector(`[data-bin="${sel >= 0 ? sel : focus}"]`); if (e) e.focus({ preventScroll: true }); }
}
// moving one: at once with a mouse; with a finger it is selected first, so that the page can still be scrolled from anywhere
function grab(e, v, k, i) {
  if (e.button || e.pointerType !== 'mouse' && i !== sel) return;
  const m = v.getScreenCTM().inverse(), p0 = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), list = listOf(k), q = list[i], dr = room(k); let to = null, moved = false; e.preventDefault();
  const go = ev => { if (ev.pointerId !== e.pointerId) return; const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m), x = Math.round(q[1] + (p.x - p0.x) / GU), y = Math.round(q[2] - (p.y - p0.y) / GU);
    if (Math.hypot(p.x - p0.x, p.y - p0.y) > 6) moved = true; if (!moved) return; const n = T.put(list, i, x, y, dr.W, dr.D); if (n && (!to || !same(n, to))) { to = n; sel = i; drag = { list: n }; draw(k); } };
  const end = ev => { if (ev.pointerId !== e.pointerId) return; removeEventListener('pointermove', go); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); drag = null; const ok = ev.type === 'pointerup';
    if (ok && to && !same(to, list)) keep(k, to); else { if (ok) sel = i; show(); } };
  addEventListener('pointermove', go); addEventListener('pointerup', end); addEventListener('pointercancel', end);
}
function key(e, k, i) {
  const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], list = listOf(k), dr = room(k);
  if (by) { e.preventDefault(); sel = i; const n = T.put(list, i, list[i][1] + by[0], list[i][2] + by[1], dr.W, dr.D); if (n) keep(k, n, {}, 'binkey'); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (sel === i) open(k, i); else { sel = i; show(); } } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); sel = i; remove(); }
}

// ---------------------------------------------------------------- what can be done with the selected one
const act = f => () => { const k = which(), l = listOf(k); if (l[sel]) f(k, l, room(k)); };
const remove = act((k, l) => { const n = name(l[sel]), i = sel; sel = -1; keep(k, l.filter((_, j) => j !== i)); UI.tell(`${n} is gone.`, true); });
const TOOLS = [['Change', '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', act(k => open(k, sel))],
  ['Turn', '<path d="M5 5v5h5M5.500 15a7.500 7.500 0 1 0 .6-7.500L5 10"/>', act((k, l, dr) => {
    const t = T.turned(l[sel], dr.W, dr.D); if (!T.inside(t, dr.W, dr.D)) { UI.tell('There is no room to turn it.'); return; }
    const a = l.slice(); a[sel] = t; const n = T.put(a, sel, t[1], t[2], dr.W, dr.D); if (n) keep(k, n); else UI.tell('There is no room to turn it. Take something out first.'); })],
  ['Copy', '<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>', act((k, l, dr) => { const q = T.spot(l[sel], l, dr.W, dr.D); if (!q) { UI.tell('There is no room for another one in this drawer.'); return; } sel = l.length; keep(k, [...l, q]); })],
  ['Remove', '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', () => remove()]];
for (const [t, d, f] of TOOLS) { const b = button('', '', f); b.innerHTML = icon(d) + `<span>${t}</span>`; $('bintools').append(b); }
$('binadd').addEventListener('click', () => { want = null; open(which(), -1); });
$('binfill').addEventListener('click', () => { const k = which(), l = listOf(k), dr = room(k), n = T.fill(l, dr.W, dr.D, only() || dr.fixed ? 0 : dr.u); sel = -1; keep(k, n); UI.tell(`${n.length - l.length} plain ${n.length - l.length === 1 ? 'bin' : 'bins'} added.`, true); });
$('binclear').addEventListener('click', () => { sel = -1; keep(which(), []); UI.tell('The drawer is empty.', true); });

// what is wrong with a bin, in words, and the change that makes it right: [{ text, fix, go }]
function problems(k, i) {
  const l = listOf(k), q = l[i], dr = room(k), out = [];
  for (const w of T.look(q, dr, style()).wrong) {
    if (w.what !== 'high') { const n = grown(k, l, i); if (!out.some(x => x.size)) out.push({ size: true, text: `${name(q)}: not everything fits in ${squares(q[3], q[4])}.`, fix: n ? 'Make it bigger' : '', go: () => keep(k, n) }); if (!n) out[out.length - 1].text += ' There is no room to make it bigger.'; }
  }
  if (big(q, k)) out.push({ text: `${name(q)}: too big for the ${bedName()}.`, fix: '' });
  return out;
}
const bedName = () => Fit.BEDS[G.state.bed].name.replace('Bambu Lab ', ''), big = (q, k) => !room(k).fixed && !Fit.fits(Fit.BEDS[G.state.bed], [q[3] * GU, q[4] * GU]);      // (one that is part of a drawer is no bigger than the drawer)
// the lowest drawer that is high enough for it, or 0
function tooHigh(k, l) {
  const dr = room(k), H = l.map(q => [q, T.look(q, dr, style()).wrong.find(w => w.what === 'high')]).filter(x => x[1]); if (!H.length) return [];
  const u = Math.max(...H.map(x => higher(k, x[0]))), all = H.every(x => higher(k, x[0])), need = Math.max(...H.map(x => x[1].need)), names = H.map(x => name(x[0]));
  return [{ text: `${H.length > 2 ? `${H.length} bins are` : H.length === 2 && names[0] !== names[1] ? `${names[0]} and ${names[1]} are` : `${names[0]}:`} too high for this drawer: ${mm(need)} with the things in ${H.length > 1 ? 'them' : 'it'}, and there is room for ${mm(H[0][1].have)}.`, fix: all ? 'Make the drawer higher' : '', go: () => { const L2 = G.drawers().slice(); L2[k] = Drawers.resize(L2[k], u); G.setMany(G.settingsFor(L2)); } }];
}
function higher(k, q) { if (only()) return 0; const l = G.drawers(); for (let u = l[k].u + 1; u <= 20; u++) { const L2 = l.slice(); L2[k] = Drawers.resize(l[k], u); if (!T.look(q, T.drawer(V, k, L2[k]), style()).wrong.some(w => w.what === 'high')) return G.fits(G.ifSet(G.settingsFor(L2))) ? u : 0; } return 0; }
// the list with bin i as big as it has to be; the others make room. null: not possible
function grown(k, l, i) {
  const dr = room(k), m = T.least(l[i], dr, style()); if (!m) return null; const q = l[i].slice(); q[3] = Math.max(m[0], Math.min(q[3], dr.W)); q[4] = Math.max(m[1], Math.min(q[4], dr.D));
  return place(l, i, q, dr);
}
// q instead of bin i (or as a new one): where it is if the others can make room, else where there is any. null: no room
function place(l, i, q, dr) {
  const a = l.slice(), n = i < 0 ? a.length : i; a[n] = q; if (q[3] <= dr.W && q[4] <= dr.D) { if (i >= 0) { const o = T.put(a, n, q[1], q[2], dr.W, dr.D); if (o) return o; } }
  const s = T.spot(q, l.filter((_, j) => j !== i), dr.W, dr.D, i < 0 ? want || undefined : [q[1], q[2]]); if (!s) return null; a[n] = s; return a;
}

// ---------------------------------------------------------------- the box on the page
const STYLES = [['raised', 'Raised'], ['engraved', 'Engraved'], ['color', '2nd color'], ['click', 'Labels'], ['none', 'None']];
const STYLE_NOTE = { raised: 'Raised a little, in the color of the bin.', engraved: 'Cut in a little.', color: 'Flush, in a second color.', click: 'Labels that click in, like the ones on the drawers. For plain bins, tools and knives; the other bins get raised words.', none: 'No words.' };
const seg = (id, list, press) => { for (const [v, n] of list) { const b = button('', n, () => press(v)); b.dataset.v = v; $(id).append(b); } };
const mark = (id, v) => { for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset.v === v)); };
seg('binstyle', STYLES, v => G.setMany({ bin_label_style: v }));
seg('binfixed', [['loose', 'Loose bins'], ['fixed', 'Part of the drawer']], v => { const k = which(), l = listOf(k); keep(k, l, { bottom: v === 'fixed' && l.length ? 'things' : 'gridfinity' }); });
for (const [id, p] of [['ownw', 'own_drawer_width'], ['ownd', 'own_drawer_depth']]) {
  const i = $(id); i.addEventListener('change', () => { const v = Number(i.value); if (!(v >= GU)) { i.value = mms[p] || V(p) * GU; return; } mms[p] = v; const n = Math.max(1, Math.min(T.MOST, Math.floor(v / GU + 0.001))); if (n === V(p)) show(); else G.setMany({ [p]: n }); });
  i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); });
}
const mms = {};      // what was typed, in mm; the design keeps the squares
function show() {
  const on = only(), k = which(), none = !on && k < 0, box = $('binsbox'); document.body.classList.toggle('onlybins', on); $('binsnone').hidden = !none; $('binsin').hidden = none; if (none) return;
  const list = listOf(k), dr = room(k); if (sel >= list.length) sel = -1;
  $('ownsize').hidden = !on;
  if (on) {
    for (const [id, p] of [['ownw', 'own_drawer_width'], ['ownd', 'own_drawer_depth']]) { if (mms[p] && Math.min(T.MOST, Math.floor(mms[p] / GU + 0.001)) !== V(p)) delete mms[p]; if (document.activeElement !== $(id)) $(id).value = mms[p] || V(p) * GU; }
    const over = Object.values(mms).some(v => v >= (T.MOST + 1) * GU); $('ownnote').textContent = `That is room for ${squares(dr.W, dr.D)} of 42 mm.${over ? ` ${T.MOST} squares is the most here. For a bigger drawer, do it in two halves.` : ''}`;
  }
  // which drawer
  const l = on ? [] : G.drawers(), can = l.map((d, i) => i).filter(i => goesIn(l[i])), chips = $('binwhich'); chips.hidden = can.length < 2;
  const key2 = JSON.stringify(can.map(i => [i, G.drawerName(i), l[i].things.length])); if (chips.dataset.key !== key2) { chips.dataset.key = key2; chips.replaceChildren(...can.slice().reverse().map(i => { const b = button('', G.drawerName(i), () => { at = i; sel = -1; show(); }); b.dataset.v = i; if (l[i].things.length) b.append(make('small', '', String(l[i].things.length))); return b; })); }
  mark('binwhich', String(k));
  draw(k);
  const left = dr.W * dr.D - T.squares(list), other = !on && !['gridfinity', 'things'].includes(l[k].bottom);
  $('binsay').textContent = other ? 'This drawer has another bottom now. With a bin in it, it gets one with squares for bins.' : !list.length ? 'Tap an empty square to put something there.' : left ? `${left} of ${dr.W * dr.D} squares are free. Tap one to put something there.` : 'The drawer is full.';
  $('binfill').disabled = !left; $('binclear').hidden = !list.length; $('bintools').hidden = sel < 0;
  $('binsel').textContent = sel < 0 ? '' : `${name(list[sel])}: ${squares(list[sel][3], list[sel][4])}, ${mm(T.look(list[sel], dr, style()).high)} high`;
  const P = [...tooHigh(k, list), ...list.flatMap((_, i) => problems(k, i))]; $('binwrong').replaceChildren(...P.map(p => { const d = make('div', 'notice'); d.append(make('span', '', p.text)); if (p.fix) { const a = make('div', 'actions'); a.append(button('primary', p.fix, p.go)); d.append(a); } return d; }));
  $('binfixbox').hidden = on || !list.length; mark('binfixed', dr.fixed ? 'fixed' : 'loose');
  $('binfixnote').textContent = dr.fixed ? 'Everything is one piece with the bottom of the drawer: nothing moves, and it saves height. Another set needs a new bottom.' : 'Take them out, move them, swap them. They fit every Gridfinity drawer.';
  mark('binstyle', style()); $('binstylenote').textContent = STYLE_NOTE[style()] + (dr.fixed && /color|click/.test(style()) ? ' In bins that are part of the drawer they are raised.' : '');
  $('binxp').hidden = !Experimental.is('bins');
}

// ---------------------------------------------------------------- the window: first the thing, then a few questions
let E = null;      // { k: drawer, i: the bin that is changed or -1, kind, P: its answers, w, d: squares set by hand or 0, u, turn }
const box = $('binbox'), P0 = kind => Object.fromEntries(L.defaults(kind)), val = k => k in E.P ? E.P[k] : L.get(E.kind, [], k);
function open(k, i) {
  if (k < 0) return; const q = i < 0 ? null : listOf(k)[i];
  if (q) { const b = T.own(q); E = { k, i, kind: q[0], P: Object.fromEntries(q[6]), w: b.w, d: b.d, u: q[7], turn: q[5], hand: true }; const m = T.least(q, room(k), style()); if (m && same(m, [q[3], q[4]])) E.hand = false; } else E = null;
  E ? questions() : shelf(k); if (!box.open) box.showModal();
}
$('bbclose').addEventListener('click', () => box.close()); box.addEventListener('close', () => { want = null; show(); });
box.addEventListener('click', e => { if (e.target === box) box.close(); });
const cards = new Map();
function shelf(k) {
  $('bbtitle').textContent = 'What goes in?'; $('bbback').hidden = true; $('bbfoot').hidden = true; $('bbask').hidden = true; $('bbshelf').hidden = false; $('bbbody').scrollTop = 0; $('bbfind').value = ''; $('bbshelf').dataset.k = k;
  if (!cards.size) for (const [title, l] of Bins.SHELF) {
    const g = make('div', 'bb-cards'), h = make('h3', '', title); g.setAttribute('role', 'group'); g.setAttribute('aria-label', title); $('bblist').append(h, g);
    for (const [kind, set, t, more] of l) {
      const q = T.bin([kind, 0, 0, 1, 1, 0, Bins.pairs(Bins.KINDS[kind].sets[set]), 0]), m = kind === 'plain' && set === 'One big bin' ? [2, 2] : T.least(q); q[3] = m[0]; q[4] = m[1];
      const b = button('bb-card', '', () => { E = { k: Number($('bbshelf').dataset.k), i: -1, kind, P: Object.fromEntries(q[6]), w: 0, d: 0, u: 0, turn: 0, hand: false }; first(m); questions(); });
      b.innerHTML = BinsDraw.card(q, T.look(q)); b.append(make('span', '', t)); g.append(b); cards.set(b, { h, find: `${t} ${set} ${more} ${title} ${Bins.KINDS[kind].name} ${Bins.KINDS[kind].for}`.toLowerCase() });
    }
  }
  look();
}
// a plain bin is as high as the drawer and has the size of its picture; everything else is as small as its things allow
function first(m) { if (E.kind !== 'plain') return; const dr = room(E.k); E.w = Math.min(m[0], dr.W); E.d = Math.min(m[1], dr.D); E.hand = true; E.u = only() || dr.fixed ? 0 : dr.u; }
function look() { const w = $('bbfind').value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0; for (const [b, c] of cards) { b.hidden = !w.every(x => c.find.includes(x.length > 3 ? x.replace(/e?s$/, '') : x)); if (!b.hidden) n++; } for (const h of $('bblist').querySelectorAll('h3')) h.hidden = [...h.nextSibling.children].every(b => b.hidden); $('bbnone').hidden = n > 0; }
$('bbfind').addEventListener('input', look);
$('bbback').addEventListener('click', () => { shelf(E ? E.k : which()); $('bbfind').focus({ preventScroll: true }); });

// a number that can be typed or changed with the two buttons
let nid = 0;
function number(label, unit, get, set, a, b, step = 1) {
  const r = make('div', 'bb-num'), id = 'bbn' + ++nid, t = make('label', '', label), i = make('input'); t.htmlFor = id; i.id = id; i.type = 'number'; i.inputMode = 'decimal'; i.min = a; i.max = b; i.step = step; i.value = get();
  const go = v => { v = Math.round(Math.max(a, Math.min(b, v)) * 1000) / 1000; set(v); i.value = get(); update(); };
  const less = button('', '−', () => go(Math.ceil((get() - step) / step - 1e-6) * step)), more = button('', '+', () => go(Math.floor((get() + step) / step + 1e-6) * step)); less.setAttribute('aria-label', `${label} less`); more.setAttribute('aria-label', `${label} more`);
  i.addEventListener('change', () => { const v = Number(String(i.value).replace(',', '.')); if (i.value === '' || !Number.isFinite(v)) i.value = get(); else go(v); }); i.addEventListener('focus', () => i.select());
  const s = make('span', 'bb-step'); s.append(less, i, make('span', 'unit', unit), more); r.append(t, s); r.sync = () => { if (document.activeElement !== i) i.value = get(); }; return r;
}
function choice(label, options, get, set) { const r = make('div', 'bb-choice'), s = make('div', 'seg'); r.append(make('b', '', label)); s.setAttribute('role', 'group'); s.setAttribute('aria-label', label); const paint = () => { for (const b of s.children) b.setAttribute('aria-pressed', String(b.dataset.v === String(get()))); };
  for (const [v, n] of options) { const b = button('', n, () => { set(v); paint(); update(); }); b.dataset.v = v; s.append(b); } paint(); r.append(s); r.sync = paint; return r; }
function tick(label, note, get, set) { const r = make('label', 'bool'), i = make('input'), s = make('span'); i.type = 'checkbox'; i.checked = !!get(); s.append(make('span', 't', label), make('span', 'note', note)); s.lastChild.style.display = 'block'; r.append(i, s); i.addEventListener('change', () => { set(i.checked); update(); }); return r; }
function words(label, get, set, hint = '') { const r = make('div', 'bb-word'), i = make('input'), t = make('label', '', label); i.id = 'bbn' + ++nid; t.htmlFor = i.id; i.type = 'text'; i.maxLength = 40; i.autocomplete = 'off'; i.value = get(); i.placeholder = hint; i.enterKeyHint = 'done'; i.addEventListener('input', () => { set(Design.printable(i.value)); update(true); }); r.append(t, i); return r; }

const HAS = { count: () => E.kind !== 'grooves' || !val('sizes').length, high: () => E.kind !== 'tools' || val('way') !== 'round', shaft: () => val('way') === 'round' };
HAS.d = HAS.length = () => E.kind !== 'grooves' || !val('sizes').length;
// knives: every one with its own sizes, or some that are alike
for (const k of ['count', 'length', 'shortest', 'blade', 'handle']) { const f = HAS[k]; HAS[k] = () => (!f || f()) && !(E.kind === 'knives' && val('items').length); }
const shown = q => !(q[0] in HAS) || HAS[q[0]]();
function ask(q) {
  const [k, label, unit, a, b, step] = q; let r;
  if (typeof a === 'object') { const nums = Object.keys(a).every(x => x !== '' && !isNaN(x)); r = choice(label, Object.entries(a), () => val(k), v => { E.P[k] = nums ? Number(v) : v; }); }
  else if (a === 0 && b === 1 && step === 1) r = tick(label, '', () => val(k), v => { E.P[k] = v ? 1 : 0; });
  else r = number(label, unit, () => val(k), v => { E.P[k] = v; if (k === 'length' && E.P.shortest > v) E.P.shortest = v; if (k === 'shortest' && val('length') < v) E.P.length = v; if (k === 'curve') return; }, a, b, step);
  r.need = () => shown(q); return r;
}
// lists: the lanes, the sizes, the shapes
function lanes() {
  const r = make('div', 'bb-lanes');
  const row = (it, n) => { const c = make('div', 'bb-lane'), h = make('div', 'bb-head'), i = make('input'); i.type = 'text'; i.maxLength = 30; i.value = BinsDraw.said(it[0]); i.setAttribute('aria-label', `What is in lane ${n + 1}?`); i.placeholder = 'Name';
    i.addEventListener('input', () => { const s = /^[a-z]+\|/.exec(it[0]); put(n, 0, (s && i.value ? s[0] : '') + Design.printable(i.value)); update(true); }); const x = button('', '×', () => { E.P.items = val('items').filter((_, j) => j !== n); fill(); update(); }); x.setAttribute('aria-label', `Remove lane ${n + 1}`); x.disabled = val('items').length < 2; h.append(i, x); c.append(h);
    const ms = make('details', 'bb-ms'); ms.open = !!opened[n]; ms.addEventListener('toggle', () => { opened[n] = ms.open; }); ms.append(make('summary', '', 'Measure them'));
    [['How many', '', 1, 30], ['Length', 'mm', 20, 320], ['Width', 'mm', 6, 200], ['Height of one', 'mm', 1, 100], ['Each one more adds', 'mm', 0, 60]].forEach(([t, u, a, b], j) => (j ? ms : c).append(number(t, u, () => val('items')[n][j + 1], v => put(n, j + 1, v), a, b))); c.append(ms); return c; }, opened = {};
  const put = (n, j, v) => { E.P.items = val('items').map((x, m) => m === n ? x.map((o, p) => p === j ? v : o) : x); }, fill = () => r.replaceChildren(...val('items').map(row), add);
  const add = button('wide', '+ Add a lane', () => { if (val('items').length >= 12) return; opened[val('items').length] = true; E.P.items = [...val('items'), ['', 4, 150, 30, 15, 5]]; fill(); update(); }); fill(); return r;
}
// usual knives, from makers' tables: [name, whole length, length and height of the blade, thickness of the handle]
const KNIVES = [['Chef', 310, 180, 50, 21], ['Santoku', 300, 170, 48, 21], ['Carving', 320, 200, 35, 20], ['Utility', 220, 110, 24, 13], ['Paring', 189, 80, 20, 12]];
function knives() {
  const r = make('div', 'bb-lanes'), opened = {}, all = () => val('items'), put = (n, j, v) => { E.P.items = all().map((x, m) => m === n ? x.map((o, p) => p === j ? v : o) : x); };
  const turn = () => { fill(); for (const q of live) if (q.need) q.hidden = !q.need(); update(); }, more = q => { if (all().length >= 12) return; E.P.items = [...all(), q.slice()]; turn(); };
  const row = (it, n) => { const c = make('div', 'bb-lane'), h = make('div', 'bb-head'), i = make('input'); i.type = 'text'; i.maxLength = 30; i.value = it[0]; i.placeholder = 'Name'; i.setAttribute('aria-label', `Name of knife ${n + 1}`); i.addEventListener('input', () => { put(n, 0, Design.printable(i.value)); update(true); });
    const x = button('', '×', () => { E.P.items = all().filter((_, j) => j !== n); turn(); }); x.setAttribute('aria-label', `Remove knife ${n + 1}`); x.disabled = all().length < 2; h.append(i, x); c.append(h, number('Whole length', 'mm', () => all()[n][1], v => put(n, 1, v), 100, 420));
    const ms = make('details', 'bb-ms'); ms.open = !!opened[n]; ms.addEventListener('toggle', () => { opened[n] = ms.open; }); ms.append(make('summary', '', 'Measure it')); [['Blade: how long', 40, 320], ['Blade: how high', 10, 90], ['Handle: how thick', 8, 40]].forEach(([t, a, b], j) => ms.append(number(t, 'mm', () => all()[n][j + 2], v => put(n, j + 2, v), a, b))); c.append(ms); return c; };
  const fill = () => { const s = make('div', 'actions'); if (all().length) s.append(...KNIVES.map(q => button('', '+ ' + q[0], () => more(q)))); else s.append(button('', 'Every knife its own size', () => { E.P.items = L.bn_knives(Object.entries(E.P)).map((q, i) => [(val('labels') || [])[i] || '', ...q.slice(1).map(v => Math.round(v))]); turn(); })); r.replaceChildren(...all().map(row), s); };
  fill(); return r;
}
function sizes(label) {
  const r = make('div', 'bb-sizes'), chips = make('div', 'bb-chips'), i = make('input'), id = 'bbn' + ++nid, t = make('label', '', E.kind === 'grooves' ? 'Add a size in mm' : 'Add a size in mm'); i.type = 'number'; i.inputMode = 'decimal'; i.min = 0.5; i.max = 60; i.step = 'any'; i.id = id; t.htmlFor = id;
  const of = x => Array.isArray(x) ? x[0] : String(x), big = x => Array.isArray(x) ? x[1] : x, fill = () => chips.replaceChildren(...val('sizes').map((x, n) => { const b = button('', of(x), () => { E.P.sizes = val('sizes').filter((_, j) => j !== n); fill(); update(); }); b.append(make('span', '', '×')); b.setAttribute('aria-label', `Remove ${of(x)}`); b.disabled = val('sizes').length < 2; return b; }));
  const add = () => { const v = Number(String(i.value).replace(',', '.')); if (!(v >= 0.5 && v <= 60)) return; const l = val('sizes'); i.value = ''; if (l.some(x => x === v) || l.length >= 40) return; const up = l.length > 1 && big(l[0]) < big(l[l.length - 1]); E.P.sizes = [...l, v].sort((a, b) => up ? big(a) - big(b) : big(b) - big(a)); fill(); update(); };
  i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }); const s = make('div', 'bb-add'); s.append(i, button('', 'Add', add)); r.append(make('b', '', label), make('p', 'note', 'Tap a size to take it out.'), chips, t, s); fill(); return r;
}
// A caliper as a long tool: [whole length, across the jaws, how far the long jaws stand out from the beam, width at the display, long jaws on the right]. Its beam is 18 wide, a millimeter more than usual ones on each side
const tenth = v => Math.round(v * 10) / 10, CALIPER = [236, 79, 40, 46, true];
const caliper = ([l, w, j, d, right]) => { const p = [[0, w, w - j - 9], [40, w, w - j - 9], [46, d, d / 2 - 1], [97, d, d / 2 - 1], [101, 18, 9], [l, 18, 9]].map(([y, a, left]) => [y, a, right ? left : a - left]), s = Math.max(...p.map(x => x[2])); return p.map(([y, a, left]) => [y, a, tenth(s - left + a)]); };
// ... and back: null if it is another tool
function isCaliper(q) { const p = q[0] === 'profile' && q[1]; if (!p || p.length !== 6 || p.some(x => x.length < 3)) return null; const mid = p[5][2] - 9, out = p[0][2] - mid - 9; for (const right of [true, false]) { const c = [p[5][0], p[0][1], tenth(right ? out : p[0][1] - out - 18), p[2][1], right]; if (JSON.stringify(caliper(c)) === JSON.stringify(p)) return c; } return null; }
// usual sizes of multimeters, with their covers on: wide, long, thick
const METERS = [['Small', 65, 130, 27], ['Middle', 84, 167, 46], ['Large', 98, 201, 52]], isMeter = q => q[0] === 'rect' && (/meter/i.test(q[4] || '') || METERS.some(m => m[1] === q[1] && m[2] === q[2] && m[3] === q[3]));
// A sheet to lay the tool on, at full size: the tool as it was typed, and around it the place it gets. Long ones take several pages, 10 of each is on the next one too
function outlineSheets(q, play) {
  const { sh_outline: line } = L, w0 = 180, h0 = 240, step = h0 - 10, o = 1 + play / 2, esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), thing = line(q, 0), place = line(q, o), xs = place.map(p => p[0]), ys = place.map(p => p[1]), X = Math.min(...xs), Y = Math.max(...ys), W = Math.max(...xs) - X, H = Y - Math.min(...ys), nx = W <= w0 ? 1 : Math.ceil((W - 10) / (w0 - 10)), ny = H <= h0 ? 1 : Math.ceil((H - 10) / step), many = nx * ny, d = l => `M${l.map(p => `${(p[0] - X).toFixed(2)} ${(Y - p[1]).toFixed(2)}`).join('L')}Z`, out = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * (w0 - 10), y = j * step;
    out.push(`<section><p>${many > 1 ? `Page ${out.length + 1} of ${many}. Cut one page along its dashed line and lay it on the dashed line of the other. ` : ''}Print at 100 %. This line must be 100 mm long:</p><svg class="rule" width="102mm" height="5mm" viewBox="-1 -2.5 102 5"><path d="M0 0H100M0 -2V2M100 -2V2"/></svg><svg width="${w0}mm" height="${h0}mm" viewBox="${x} ${y} ${w0} ${h0}"><path class="place" d="${d(place)}"/><path class="thing" d="${d(thing)}"/>${[i && x + 5, i < nx - 1 && x + w0 - 5].filter(Boolean).map(v => `<path class="cut" d="M${v} ${y}v${h0}"/>`).join('')}${[j && y + 5, j < ny - 1 && y + h0 - 5].filter(Boolean).map(v => `<path class="cut" d="M${x} ${v}h${w0}"/>`).join('')}</svg></section>`); }
  const name = q[q[0] === 'rect' ? 4 : 3] || 'Your tool';
  return `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>${esc(name)}, full size</title><style>@page{margin:10mm}body{margin:0;font:3.6mm/1.3 sans-serif;color:#000}section{break-after:page;break-inside:avoid}section:last-child{break-after:auto}p{margin:0 0 1mm;height:9.4mm;width:180mm}svg{display:block;overflow:hidden}.rule{margin-bottom:1mm}path{fill:none;stroke:#000;stroke-width:.3}.thing{fill:#ddd}.cut{stroke-dasharray:2 2}</style>${out.join('')}</html>`;
}
function printSheet(q) { const f = make('iframe'); f.style.cssText = 'position:fixed;width:1px;height:1px;border:0;opacity:0;right:0;bottom:0'; f.title = 'Outline to print'; f.setAttribute('aria-hidden', 'true'); document.querySelectorAll('iframe.sheet').forEach(x => x.remove()); f.className = 'sheet'; f.addEventListener('load', () => { f.contentWindow.focus(); f.contentWindow.print(); }, { once: true }); f.srcdoc = outlineSheets(q, val('play') || 0); document.body.append(f); }
function shapes() {
  const r = make('div', 'bb-lanes'), KIND = { rect: 'A box', round: 'Something round', profile: 'A long tool', at: 'A shape' }, at = n => val('shapes')[n], put = (n, j, v) => { E.P.shapes = val('shapes').map((x, m) => m === n ? x.map((o, p) => p === j ? v : o) : x); };
  const kept = new Map(), byPlace = new Set();      // kept: where both sides were, for a person who takes the tick away and sets it again; byPlace: calipers that somebody wants to measure place by place
  // its name is the last answer, if it has one
  const nameAt = q => q[0] === 'rect' ? 4 : 3, rename = (n, v) => { const q = at(n).slice(0, nameAt(at(n))); if (v) q.push(v); E.P.shapes = val('shapes').map((x, m) => m === n ? q : x); }, uneven = q => q[1].some(p => p.length > 2), three = p => p.length > 2 ? p : [p[0], p[1], p[1] / 2];
  // from the paper's left edge: nothing begins before it
  const onPaper = l => { const p = l.map(three), s = Math.max(0, ...p.map(x => x[1] - x[2])); return p.map(([y, w, e]) => [y, w, tenth(e + s)]); }, flip = l => { const p = l.map(three), m = Math.max(...p.map(x => x[2])); return onPaper(p.map(([y, w, e]) => [y, w, tenth(m - e + w)])); };
  // what is being typed is lit in the drawing: a line across a place or along the tool
  let lit = null; const light = () => { const svg = $('bbpic').querySelector('svg'), old = svg && svg.querySelector('.lit'); if (old) old.remove(); if (!svg || !lit) return; const [n, f] = lit, q = at(n); if (!q || q[0] !== 'profile') return;
    const t = T.look(asBin(), room(E.k), style()).plan[4][val('shapes').slice(0, n).filter(x => x[0] !== 'at').length], M = q[1].length; if (!t || t[1].length !== 2 * M) return; const L = f({ right: m => t[1][m], left: m => t[1][2 * M - 1 - m] }), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'lit');
    g.innerHTML = L.map(([a, b]) => `<path d="M${a[0]} ${-a[1]}L${b[0]} ${-b[1]}"/><circle cx="${a[0]}" cy="${-a[1]}" r="3"/><circle cx="${b[0]}" cy="${-b[1]}" r="3"/>`).join(''); svg.append(g); };
  const lights = (row, n, f) => { row.addEventListener('focusin', () => { lit = [n, f]; light(); }); return row; }, across = m => p => [[p.left(m), p.right(m)]];
  const fill = () => r.replaceChildren(...val('shapes').map((q, n) => { const c = make('div', 'bb-lane'), h = make('div', 'bb-head'), cal = byPlace.has(n) ? null : isCaliper(q), x = button('', '×', () => { kept.clear(); byPlace.clear(); lit = null; E.P.shapes = val('shapes').filter((_, j) => j !== n); fill(); update(); }); x.setAttribute('aria-label', `Remove shape ${n + 1}`); x.disabled = val('shapes').length < 2; h.append(make('b', '', cal ? 'A caliper' : KIND[q[0]]), x); c.append(h);
    // a multimeter: three numbers, or a usual size to begin with
    if (isMeter(q)) { h.firstChild.textContent = 'A multimeter'; c.append(make('p', 'note', 'Measure yours, with its cover on. Or begin with a usual size:')); const s = make('div', 'actions'); for (const [t, ...z] of METERS) { const b = button('', `${t}, ${z[1]} mm long`, () => { E.P.shapes = val('shapes').map((x, m) => m === n ? ['rect', ...z, ...x.slice(4)] : x); update(); }); s.append(b); } c.append(s); }
    if (q[0] === 'rect') [['Wide', 1], ['Long', 2], ['Thick', 3]].forEach(([t, j]) => c.append(number(t, 'mm', () => at(n)[j], v => put(n, j, v), 3, j === 3 ? 80 : 320)));
    if (isMeter(q)) { const s = make('div', 'actions'); if (!val('shapes').some(x => x[4] === 'Leads')) s.append(button('', '+ A place for its leads', () => more(['rect', 50, 130, 25, 'Leads']))); c.append(s, make('p', 'note', 'Coil the leads and tie them together. Without a place here, give them an open box.')); }
    if (q[0] === 'round') [['Across', 1], ['Thick', 2]].forEach(([t, j]) => c.append(number(t, 'mm', () => at(n)[j], v => put(n, j, v), 3, j === 2 ? 80 : 200)));
    if (cal) { const now = () => isCaliper(at(n)) || cal, set = (j, v) => { const k = now().slice(); k[j] = v; k[2] = Math.min(k[2], k[1] - 18); put(n, 1, caliper(k)); }, side = p => (now()[4] ? p.right : p.left);
      c.append(make('p', 'note', 'Close its jaws. It lies with the display up and the jaws toward you.'));
      [['Whole length', 0, 120, 320, p => [[p.left(0), [p.left(0)[0], p.left(5)[1]]]]], ['Across both jaws', 1, 40, 160, across(0)], ['Long jaws: from the beam to their tips', 2, 15, 110, p => { const e = side(p)(0), b = side(p)(5); return [[[b[0], (e[1] + side(p)(1)[1]) / 2], [e[0], (e[1] + side(p)(1)[1]) / 2]]]; }], ['Wide at the display', 3, 20, 80, across(2)]].forEach(([t, j, a, b, f]) => c.append(lights(number(t, 'mm', () => now()[j], v => set(j, v), a, b), n, f)));
      c.append(number('Thick at the display', 'mm', () => at(n)[2], v => put(n, 2, v), 5, 40), tick('The long jaws are on the right', '', () => now()[4], v => set(4, v)));
      const s = make('div', 'actions'); s.append(button('', 'Measure more places', () => { byPlace.add(n); fill(); update(); })); c.append(s); }
    // a long tool: how wide it is at some places along it, or where it begins and ends there
    else if (q[0] === 'profile') { const pts = () => at(n)[1], odd = uneven(q); if (odd) { const p = onPaper(pts()); if (JSON.stringify(p) !== JSON.stringify(pts())) put(n, 1, p); }
      // What stands in the rows stays as typed and where it was typed; the tool gets the places in order. Of beginning and end the smaller one is the beginning: the two cannot be mixed up
      const rows = pts().map(p => odd ? [p[0], tenth(p[2] - p[1]), p[2]] : p.slice()), order = () => rows.map((_, m) => m).sort((a, b) => rows[a][0] - rows[b][0] || a - b), save = () => put(n, 1, onRow(order().map(m => rows[m]))), set = (m, j, v) => { rows[m][j] = v; save(); };
      const onRow = l => l.map(p => { if (!odd) return p.slice(); const lo = Math.min(p[1], p[2]), hi = Math.max(p[1], p[2], lo + 2); return [p[0], tenth(hi - lo), hi]; });
      c.append(make('p', 'note', odd ? 'Lay it on a sheet of paper as it should lie in the drawer, one end on the lower edge. At some places, measure from the left edge of the paper: where does it begin, where does it end? Where its width jumps, take two places close together. The drawing should look like your tool from above.' : 'Measure how wide it is at some places, from one end to the other.'));
      rows.forEach((_, m) => { const w = lights(make('div', 'bb-pair'), n, p => across(order().indexOf(m))(p)), field = (t, j, a, b) => number(t, 'mm', () => rows[m][j], v => set(m, j, v), a, b);
        w.append(field(odd ? 'Up from the lower edge' : 'From the end', 0, 0, 320), ...(odd ? [field('Begins at', 1, 0, 318), field('Ends at', 2, 2, 320)] : [field('Wide', 1, 2, 200)])); c.append(w); });
      const s = make('div', 'actions'); s.append(button('', '+ One more place', () => { const p = pts(), z = p[p.length - 1]; if (p.length >= 14) return; put(n, 1, [...p, [Math.min(320, z[0] + 20), ...z.slice(1)]]); fill(); update(); }), button('', 'One less', () => { if (pts().length < 3) return; put(n, 1, pts().slice(0, -1)); fill(); update(); }), ...(odd ? [button('', 'Swap left and right', () => { put(n, 1, flip(pts())); fill(); update(); })] : []));
      c.append(s, tick('The two sides are different', '', () => uneven(at(n)), v => { const was = pts(), old = kept.get(n) || []; if (!v) kept.set(n, was); const l = was.map((p, o) => { const k = old[o]; return !v ? p.slice(0, 2) : k && k.length > 2 && k[1] === p[1] ? [p[0], p[1], k[2]] : three(p); }); put(n, 1, v ? onPaper(l) : l); fill(); }), number('Thick', 'mm', () => at(n)[2], v => put(n, 2, v), 3, 80)); }
    if (q[0] !== 'at') { const s = make('div', 'actions'); s.append(button('', 'Print its outline', () => printSheet(at(n)))); c.append(s, make('p', 'note', 'On paper, at full size. Lay it on top: if it covers the gray and stays inside the line around it, it fits.')); }
    if (q[0] !== 'at') c.append(words('Its name, if you want it written', () => at(n)[nameAt(at(n))] || '', v => rename(n, v), 'Nothing'));
    c.querySelectorAll('.bb-step button').forEach(b => { b.tabIndex = -1; });      // (the arrow keys do the same in the number itself)
    return c; }), adds);
  const more = q => { if (val('shapes').length >= 20) return; E.P.shapes = [...val('shapes'), q]; fill(); update(); }, adds = make('div', 'actions'); adds.append(button('', '+ A box', () => more(['rect', 50, 30, 12])), button('', '+ Something round', () => more(['round', 30, 12])), button('', '+ A long tool', () => more(['profile', [[0, 30], [80, 30], [100, 12], [170, 12]], 14])), button('', '+ A caliper', () => more(['profile', caliper(CALIPER), 15, 'Caliper']))); fill();
  const o = make('div'); o.append(r, tick('Names under the things', 'You read a name when its thing is gone, so you know what is missing. It takes no room. Very small things, and two of the same size, have theirs in front.', () => !(val('strip') > 0), v => { E.P.strip = v ? 0 : 11; })); o.sync = () => { r.querySelectorAll('.bb-num').forEach(x => x.sync && x.sync()); queueMicrotask(light); }; return o;      // (the drawing is made new after this)
}
// the words one can type for this kind: how many, by the plan
const WORDY = ['plain', 'parts', 'tools', 'knives', 'rounds', 'upright', 'rolls', 'grooves'];
let live = [], wordN = -1;
function wordRows() {
  const n = !WORDY.includes(E.kind) || E.kind === 'grooves' && val('sizes').length ? 0 : Math.min(24, new Set(T.look(asBin(), null, 'raised').plan[3].map(t => t[7])).size); if (n === wordN) return; wordN = n;
  $('bbwords').replaceChildren(...Array.from({ length: n }, (_, j) => { const now = () => (val('labels') || [])[j] || ''; return words(n > 1 ? `Words in ${j + 1}` : 'What should it say?', () => BinsDraw.said(now()), v => { const l = (val('labels') || []).slice(), s = /^[a-z]+\|/.exec(now()); while (l.length <= j) l.push(''); l[j] = (s && v ? s[0] : '') + v; while (l.length && !l[l.length - 1]) l.pop(); E.P.labels = l; }, 'Nothing'); }));
}
function questions() {
  const K = Bins.KINDS[E.kind], cut = K.ask.indexOf(null), now = K.ask.slice(0, cut < 0 ? undefined : cut), later = cut < 0 ? [] : K.ask.slice(cut + 1), dr = room(E.k), size = [
    number('Squares wide', '', () => sizeNow()[0], v => { hold(); E.w = v; }, 1, T.MOST), number('Squares deep', '', () => sizeNow()[1], v => { hold(); E.d = v; }, 1, T.MOST)];
  if (!dr.fixed) size.push(number('Height in steps of 7 mm. 0: as low as it can be', '', () => E.u, v => { E.u = v; }, 0, 30));
  $('bbshelf').hidden = true; $('bbask').hidden = $('bbfoot').hidden = false; $('bbback').hidden = false; $('bbback').textContent = E.i < 0 ? 'Back' : 'Another thing'; $('bbtitle').textContent = E.i < 0 ? name(asBin()) : `Change: ${name(listOf(E.k)[E.i])}`; $('bbput').textContent = E.i >= 0 ? 'Done' : only() ? 'Add it' : 'Put it in the drawer'; $('bbbody').scrollTop = 0;
  const first = [...(['plain', 'parts'].includes(E.kind) ? size : []), ...(K.list ? [E.kind === 'knives' ? knives() : K.list[0] === 'items' ? lanes() : K.list[0] === 'shapes' ? shapes() : val('sizes').length || E.kind !== 'grooves' ? sizes('Sizes') : null] : []), ...now.map(ask)].filter(Boolean);
  const more = [...later.map(ask), ...(['plain', 'parts'].includes(E.kind) ? [] : size), number('Extra room around each thing', 'mm', () => val('play'), v => { E.P.play = v; }, 0, 3, 0.1)];
  if (!dr.fixed) { if (L.can_light.includes(E.kind)) more.push(tick('Hollow feet', 'Uses less plastic. The floor inside is then not flat between the things.', () => val('light'), v => { E.P.light = v ? 1 : 0; }));
    more.push(tick('Another bin can stand on it', 'Adds the Gridfinity rim on top.', () => val('lip'), v => { if (v) E.P.lip = 1; else delete E.P.lip; }), words('Words on the front side', () => val('front'), v => { if (v) E.P.front = v; else delete E.P.front; }, 'Nothing')); }
  live = [...first, ...more]; $('bbfirst').replaceChildren(...first); $('bbmore').replaceChildren(...more); $('bbmorebox').open = false; wordN = -1; $('bbroom').replaceChildren(); update();
}
const sizeNow = () => { if (E.hand) return [E.w, E.d]; const q = T.bin([E.kind, 0, 0, 1, 1, 0, Object.entries(E.P), E.u]), m = q && T.least(q, room(E.k), style()); return m || [E.w || 1, E.d || 1]; };
const hold = () => { if (!E.hand) { [E.w, E.d] = sizeNow(); E.hand = true; } };
const asBin = () => { const [w, d] = sizeNow(), t = E.turn, o = E.i >= 0 ? listOf(E.k)[E.i] : [0, 0, 0]; return T.bin([E.kind, o[1], o[2], ...(t % 2 ? [d, w] : [w, d]), t, Object.entries(E.P), E.u]) || T.bin([E.kind, 0, 0, w, d, 0, [], E.u]); };
// after every answer. quiet: letters are being typed
function update(quiet) {
  if (!quiet) { wordRows(); for (const r of live) { if (r.sync) r.sync(); if (r.need) r.hidden = !r.need(); } }
  const q = asBin(), dr = room(E.k), see = T.look(q, dr, style()), b = T.own(q), W = b.w * GU, D = b.d * GU, m = { ...see, plan: see.plan.slice() }, many = new Set(see.plan[3].map(t => t[7])).size > 1;
  m.plan[3] = see.plan[3].map(t => t[5] || !many || !WORDY.includes(E.kind) ? t : [...t.slice(0, 5), String(t[7] + 1), ...t.slice(6)]);
  $('bbpic').innerHTML = BinsDraw.card(q, m); $('bbsize').textContent = `${b.w} × ${b.d} squares`; $('bbsizemm').textContent = `${W} × ${D} mm, ${mm(see.high)} high${see.top > see.high + 1 ? `, ${mm(see.top)} with the things in it` : ''}`;
  const least = E.hand && Bins.KINDS[E.kind] ? T.least([q[0], 0, 0, 1, 1, 0, q[6], q[7]], dr, style()) : null, out = [];
  if (see.wrong.some(w => w.what !== 'high')) out.push(['Not everything fits in this size.', least && 'Make it bigger', () => { E.hand = false; update(); }]);
  else if (least && !['plain', 'parts'].includes(E.kind) && least[0] * least[1] < b.w * b.d) out.push([`It can be smaller: ${squares(...least)}.`, 'Make it smaller', () => { E.hand = false; update(); }, true]);
  const h = see.wrong.find(w => w.what === 'high'); if (h && !only()) { const u = higher(E.k, q); out.push([`It is ${mm(h.need)} high with the things in it. This drawer has room for ${mm(h.have)}.`, u && 'Make the drawer higher', () => { const l = G.drawers().slice(); l[E.k] = Drawers.resize(l[E.k], u); G.setMany(G.settingsFor(l)); update(); }]); }
  if (big(q, E.k)) out.push([`The ${bedName()} cannot print a bin this big.${b.w > 2 || b.d > 2 ? ' Make two smaller ones.' : ''}`]);
  $('bbwhy').replaceChildren(...out.map(notice)); if (!quiet) $('bbroom').replaceChildren();
}
function notice([text, fix, go, calm]) { const d = make('div', `notice${calm ? ' calm' : ''}`); d.append(make('span', '', text)); if (fix) { const a = make('div', 'actions'); a.append(button('', fix, go)); d.append(a); } return d; }
// into the drawer; when there is no room, what could be done
$('bbput').addEventListener('click', () => {
  const q = asBin(), k = E.k, i = E.i, l = listOf(k), dr = room(k), n = place(l, i, q, dr); if (n) { sel = i < 0 ? n.length - 1 : i; finish(() => G.setMany({ ...wide(), ...settingsWith(k, n) })); return; }
  const out = [], L0 = G.drawers();
  if (!only()) {
    if (i < 0) L0.forEach((d, j) => { if (j !== k && goesIn(d) && ['gridfinity', 'things'].includes(d.bottom) && out.length < 3) { const r = room(j), s = T.spot(q, d.things, r.W, r.D); if (s) out.push([`Put it in ${G.drawerName(j)}`, () => { at = j; sel = d.things.length; keep(j, [...d.things, s]); }]); } });
    const big = wider(l, i, q); if (big) out.push([`Make the cabinet ${big.W} wide and ${big.D} deep`, () => { sel = i < 0 ? l.length : i; G.setMany({ ...wide(), grid_width: big.W, grid_depth: big.D, ...settingsWith(k, big.list) }); }]);
    if (i < 0 && T.spot(q, [], dr.W, dr.D)) { const nd = { ...L0[k], text: '', things: [T.spot(q, [], dr.W, dr.D)], bottom: 'gridfinity', lane: '', layout: [] }, L2 = [...L0.slice(0, k + 1), nd, ...L0.slice(k + 1)]; if (L2.length <= Drawers.MOST && G.fits(G.ifSet(G.settingsFor(L2)))) out.push(['Put it in a new drawer', () => { at = k + 1; was = UI.picked; sel = 0; UI.redo(L2, [...L0.map((_, j) => j).slice(0, k + 1), undefined, ...L0.map((_, j) => j).slice(k + 1)]); }]); }
  }
  const d = make('div', 'notice'), a = make('div', 'actions'); d.append(make('b', '', 'No room for it'), make('div', '', `It needs ${squares(q[3], q[4])}.${out.length ? '' : only() ? ' Take something out first, or make it smaller.' : ' Take something out first.'}`)); for (const [t, f] of out) a.append(button('', t, () => finish(f))); d.append(a); d.setAttribute('role', 'alert'); $('bbroom').replaceChildren(d); d.scrollIntoView({ block: 'nearest' });
});
const wide = () => only() || V('drawer_open') !== 110 ? {} : { drawer_open: Math.min(300, V('grid_depth') * GU - 20) };
const finish = f => { const put = E.i < 0; f(); want = null; box.close(); const e = view.querySelector('.bn.sel'); if (e) e.focus({ preventScroll: true }); if (put && !still.matches) { const s = view.querySelector('.bn.sel'); if (s) s.classList.add('new'); } }, still = matchMedia('(prefers-reduced-motion: reduce)');
// the smallest cabinet in which this drawer has room for it
function wider(l, i, q) {
  const W0 = V('grid_width'), D0 = V('grid_depth'); let best = null;
  for (let W = W0; W <= 8; W++) for (let D = D0; D <= 8; D++) if ((W > W0 || D > D0) && (!best || W * D < best.W * best.D)) { const list = place(l, i, q, { W, D }); if (list && G.fits(G.ifSet({ grid_width: W, grid_depth: D }))) best = { W, D, list }; }
  return best;
}

// how far the picture opens a drawer: so far that the bins in it show
const far = () => !only() && G.drawers().some(d => d.things.length) ? Math.min(300, V('grid_depth') * GU - 20) : 110;
window.BinsUI = { show, open, far };
}
