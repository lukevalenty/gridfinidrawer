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
let turnTool;
const TOOLS = [['Change', '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', act(k => open(k, sel))],
  ['Turn', '<path d="M5 5v5h5M5.500 15a7.500 7.500 0 1 0 .6-7.500L5 10"/>', act((k, l, dr) => {
    const t = T.turned(l[sel], dr.W, dr.D); if (!T.inside(t, dr.W, dr.D)) { UI.tell('There is no room to turn it.'); return; }
    const a = l.slice(); a[sel] = t; const n = T.put(a, sel, t[1], t[2], dr.W, dr.D); if (n) keep(k, n); else UI.tell('There is no room to turn it. Take something out first.'); })],
  ['Copy', '<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>', act((k, l, dr) => { const q = T.spot(l[sel], l, dr.W, dr.D); if (!q) { UI.tell('There is no room for another one in this drawer.'); return; } sel = l.length; keep(k, [...l, q]); })],
  ['Remove', '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', () => remove()]];
for (const [t, d, f] of TOOLS) { const b = button('', '', f); b.innerHTML = icon(d) + `<span>${t}</span>`; $('bintools').append(b); if (t === 'Turn') turnTool = b; }
$('binadd').addEventListener('click', () => { want = null; open(which(), -1); });
$('binfill').addEventListener('click', () => { const k = which(), l = listOf(k), dr = room(k), n = T.fill(l, dr.W, dr.D, only() || dr.fixed ? 0 : dr.u); sel = -1; keep(k, n); UI.tell(`${n.length - l.length} plain ${n.length - l.length === 1 ? 'bin' : 'bins'} added.`, true); });
$('binclear').addEventListener('click', () => { sel = -1; keep(which(), []); UI.tell('The drawer is empty.', true); });

// what is wrong with a bin, in words, and the change that makes it right: [{ text, fix, go }]
function problems(k, i) {
  const l = listOf(k), q = l[i], dr = room(k), out = [];
  if (q[0] === 'knives' && carried() && l.findIndex(x => x[0] === 'knives') === i) out.push({ text: NO_CARRY, fix: 'Take them out', go: () => { sel = -1; keep(k, l.filter(x => x[0] !== 'knives')); } });
  for (const w of T.look(q, dr, style()).wrong) {
    if (w.what !== 'high') { const n = grown(k, l, i); if (!out.some(x => x.size)) out.push({ size: true, text: `${name(q)}: not everything fits in ${squares(q[3], q[4])}.`, fix: n ? 'Make it bigger' : '', go: () => keep(k, n) }); if (!n) out[out.length - 1].text += ' There is no room to make it bigger.'; }
  }
  if (big(q, k)) { const two = twoParts(q, k); out.push({ text: `${name(q)}: too big for the ${bedName()}.`, fix: two ? 'Make it in two parts' : '', go: () => keep(k, [...l.filter((_, j) => j !== i), ...two]) }); }
  return out;
}
const bedName = () => Fit.BEDS[G.state.bed].name.replace('Bambu Lab ', ''), big = (q, k) => !room(k).fixed && !Fit.fits(Fit.BEDS[G.state.bed], [q[3] * GU, q[4] * GU]);      // (one that is part of a drawer is no bigger than the drawer)
// knives and the cabinet. Turned over, as a carry case can be, small knives leave their sheaths
const carried = () => !only() && (!!V('carry_handle') || G.state.use === 'carry'), NO_CARRY = 'No knives in a cabinet with a carry handle: tipped over, they come out of their sheaths.';
const deepest = () => { for (let D = 8; D > V('grid_depth'); D--) if (G.fits(G.ifSet({ grid_depth: D }))) return D; return V('grid_depth'); };
// how far the edge stands out if one is put in upside down, of the worst: [name, mm] or null
const upside = P => { const l = L.knives(P).map(k => [k[0], L.knife_up(k)]).filter(x => x[1] > 10).sort((a, b) => b[1] - a[1]); return l.length ? [l[0][0], Math.round(l[0][1] - 3)] : null; };
// a long bin for knives as two that a smaller printer can print: one with the seats for the handles, one with the sheaths. null: not possible, or no help
function twoParts(q, k) {
  const b = T.own(q), P = q[6].filter(x => x[0] !== 'part'), c = q[0] === 'knives' && !(q[5] % 4) ? L.knife_cut(P, b.d) : []; if (!c.length) return null;
  const l = [[0, 1], c].map(([row, rows]) => T.bin(['knives', q[1], q[2] + row, b.w, rows, 0, [...P, ['part', [b.d, row]]], q[7]])); return l.every(x => x && !big(x, k) && !T.look(x, room(k), style()).wrong.some(w => w.what !== 'high')) ? l : null;
}
// the other half of one of the two, where it belongs: its place in the list, or -1
function otherHalf(l, i) { const p = q => T.find(q[6], 'part') || [], a = p(l[i]); return a.length ? l.findIndex((q, j) => j !== i && q[0] === 'knives' && !(q[5] % 4) && !(l[i][5] % 4) && p(q)[0] === a[0] && !p(q)[1] !== !a[1] && q[1] === l[i][1] && q[3] === l[i][3] && q[2] - p(q)[1] === l[i][2] - a[1]) : -1; }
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
  turnTool.hidden = sel >= 0 && !!T.find(list[sel][6], 'part') && !(list[sel][5] % 4);      // (two parts that belong together: one turned alone would no longer fit the other)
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
  if (q) { const b = T.own(q); E = { k, i, kind: q[0], P: Object.fromEntries(q[6]), w: b.w, d: b.d, u: q[7], turn: q[5], hand: true }; const m = T.least(q, room(k), style()); if (m && same(m, [q[3], q[4]])) E.hand = false;
    // two halves are changed together, as the one bin they are
    const j = otherHalf(listOf(k), i); if (j >= 0) { const [d, row] = E.P.part, w = T.least([q[0], 0, 0, 1, 1, 0, q[6].filter(x => x[0] !== 'part'), q[7]], room(k), style()); delete E.P.part; Object.assign(E, { half: j, at: [q[1], q[2] - row], d, hand: !(w && same(w, [q[3], d])) }); } } else E = null;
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
      const b = button('bb-card', '', () => { E = { k: Number($('bbshelf').dataset.k), i: -1, kind, P: Object.fromEntries(q[6]), w: 0, d: 0, u: 0, turn: 0, hand: false }; if (kind === 'knives' && only()) E.P.room = 80; first(m); questions(); });
      b.innerHTML = BinsDraw.card(q, T.look(q)); b.append(make('span', '', t)); g.append(b); cards.set(b, { h, kind, find: `${t} ${set} ${more} ${title} ${Bins.KINDS[kind].name} ${Bins.KINDS[kind].for}`.toLowerCase() });
    }
  }
  for (const [b, c] of cards) c.off = c.kind === 'knives' && carried(); $('bbnone').dataset.knives = carried() ? '1' : '';
  look();
}
// a plain bin is as high as the drawer and has the size of its picture; everything else is as small as its things allow
function first(m) { if (E.kind !== 'plain') return; const dr = room(E.k); E.w = Math.min(m[0], dr.W); E.d = Math.min(m[1], dr.D); E.hand = true; E.u = only() || dr.fixed ? 0 : dr.u; }
function look() { const w = $('bbfind').value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0; for (const [b, c] of cards) { b.hidden = c.off || !w.every(x => c.find.includes(x.length > 3 ? x.replace(/e?s$/, '') : x)); if (!b.hidden) n++; } for (const h of $('bblist').querySelectorAll('h3')) h.hidden = [...h.nextSibling.children].every(b => b.hidden); const kn = $('bbnone').dataset.knives && w.some(x => 'knives knife chef paring steak'.includes(x)); $('bbnone').hidden = n > 0 && !kn; $('bbnone').textContent = kn ? NO_CARRY : 'Nothing found. Take an empty bin, or make pockets you measure.'; }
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
HAS.room = () => only();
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
const KNIVES = [['Chef', 344, 200, 59, 21], ['Small chef', 290, 160, 45, 21], ['Santoku', 300, 170, 48, 21], ['Bread', 341, 210, 33, 20], ['Carving', 320, 200, 35, 20], ['Utility', 220, 110, 24, 13], ['Paring', 189, 80, 20, 12]];
function knives() {
  const r = make('div', 'bb-lanes'), all = () => val('items'), put = (n, j, v) => { E.P.items = all().map((x, m) => m === n ? x.map((o, p) => p === j ? v : o) : x); };
  const turn = () => { fill(); for (const q of live) if (q.need) q.hidden = !q.need(); update(); }, more = q => { if (all().length >= 12) return; E.P.items = [...all(), q.slice()]; turn(); };
  const row = (it, n) => { const c = make('div', 'bb-lane'), h = make('div', 'bb-head'), i = make('input'); i.type = 'text'; i.maxLength = 30; i.value = it[0]; i.placeholder = 'Name'; i.setAttribute('aria-label', `Name of knife ${n + 1}`); i.addEventListener('input', () => { put(n, 0, Design.printable(i.value)); update(true); });
    const x = button('', '×', () => { E.P.items = all().filter((_, j) => j !== n); turn(); }); x.setAttribute('aria-label', `Remove knife ${n + 1}`); x.disabled = all().length < 2; h.append(i, x); c.append(h, number('Whole length', 'mm', () => all()[n][1], v => put(n, 1, v), 100, 420));
    [['Blade, how long', 40, 320], ['Blade, how high', 10, 90], ['Handle, how thick', 8, 40]].forEach(([t, a, b], j) => c.append(number(t, 'mm', () => all()[n][j + 2], v => put(n, j + 2, v), a, b))); return c; };
  // what to measure: a knife from the side, its edge below
  const how = () => { const d = make('div', 'bb-how'); d.innerHTML = '<svg viewBox="0 0 300 104" role="img" aria-label="A knife from the side, edge down. Whole length: from the end of the handle to the point. Blade, how long: from the heel to the point. Blade, how high: at its highest place."><path class="h" d="M14 34q0-8 8-8h88v22q-30 6-50 2t-38 2q-8 0-8-8z"/><path class="b" d="M110 26h110q40 2 62 26-34 22-80 22h-76v-26h-16z"/><path class="m" d="M14 12h268M14 7v10M282 7v10M126 88h156M126 83v10M282 83v10M140 30v40M136 30h8M136 70h8"/><text x="148" y="9" text-anchor="middle">whole length</text><text x="204" y="102" text-anchor="middle">blade, how long</text><text x="150" y="54">blade, how high</text></svg>'; d.append(make('p', 'note', 'Measure your own knives: makers differ by a centimeter and more. In doubt, type a little more. If a handle later does not go all the way down, that knife is longer than what you typed.')); return d; };
  const fill = () => { const s = make('div', 'actions'); if (all().length) s.append(...KNIVES.map(q => button('', '+ ' + q[0], () => more(q)))); else s.append(button('', 'Every knife its own size', () => { E.P.items = L.knives(Object.entries(E.P)).map((q, i) => [(val('labels') || [])[i] || '', ...q.slice(1).map(v => Math.round(v))]); turn(); })); r.replaceChildren(...(all().length ? [how()] : []), ...all().map(row), s); };
  fill(); return r;
}
function sizes(label) {
  const r = make('div', 'bb-sizes'), chips = make('div', 'bb-chips'), i = make('input'), id = 'bbn' + ++nid, t = make('label', '', E.kind === 'grooves' ? 'Add a size in mm' : 'Add a size in mm'); i.type = 'number'; i.inputMode = 'decimal'; i.min = 0.5; i.max = 60; i.step = 'any'; i.id = id; t.htmlFor = id;
  const of = x => Array.isArray(x) ? x[0] : String(x), big = x => Array.isArray(x) ? x[1] : x, fill = () => chips.replaceChildren(...val('sizes').map((x, n) => { const b = button('', of(x), () => { E.P.sizes = val('sizes').filter((_, j) => j !== n); fill(); update(); }); b.append(make('span', '', '×')); b.setAttribute('aria-label', `Remove ${of(x)}`); b.disabled = val('sizes').length < 2; return b; }));
  const add = () => { const v = Number(String(i.value).replace(',', '.')); if (!(v >= 0.5 && v <= 60)) return; const l = val('sizes'); i.value = ''; if (l.some(x => x === v) || l.length >= 40) return; const up = l.length > 1 && big(l[0]) < big(l[l.length - 1]); E.P.sizes = [...l, v].sort((a, b) => up ? big(a) - big(b) : big(b) - big(a)); fill(); update(); };
  i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }); const s = make('div', 'bb-add'); s.append(i, button('', 'Add', add)); r.append(make('b', '', label), make('p', 'note', 'Tap a size to take it out.'), chips, t, s); fill(); return r;
}
function shapes() {
  const r = make('div', 'bb-lanes'), put = (n, j, v) => { E.P.shapes = val('shapes').map((x, m) => m === n ? x.map((o, p) => p === j ? v : o) : x); }, KIND = { rect: 'A box', round: 'Something round', profile: 'A long tool', at: 'A shape' };
  const fill = () => r.replaceChildren(...val('shapes').map((q, n) => { const c = make('div', 'bb-lane'), h = make('div', 'bb-head'), x = button('', '×', () => { E.P.shapes = val('shapes').filter((_, j) => j !== n); fill(); update(); }); x.setAttribute('aria-label', `Remove shape ${n + 1}`); x.disabled = val('shapes').length < 2; h.append(make('b', '', KIND[q[0]]), x); c.append(h);
    if (q[0] === 'rect') [['Wide', 1], ['Long', 2], ['Pocket deep', 3]].forEach(([t, j]) => c.append(number(t, 'mm', () => val('shapes')[n][j], v => put(n, j, v), 3, j === 3 ? 80 : 320)));
    if (q[0] === 'round') [['Across', 1], ['Pocket deep', 2]].forEach(([t, j]) => c.append(number(t, 'mm', () => val('shapes')[n][j], v => put(n, j, v), 3, j === 2 ? 80 : 200)));
    // a long tool: how wide it is at some places along it
    if (q[0] === 'profile') { const pts = () => val('shapes')[n][1]; c.append(make('p', 'note', 'Measure how wide it is at some places, from one end to the other.')); pts().forEach((_, m) => { const w = make('div', 'bb-pair'); w.append(number('From the end', 'mm', () => pts()[m][0], v => put(n, 1, pts().map((p, o) => o === m ? [v, p[1]] : p).sort((a, b) => a[0] - b[0])), 0, 320), number('Wide', 'mm', () => pts()[m][1], v => put(n, 1, pts().map((p, o) => o === m ? [p[0], v] : p)), 2, 200)); c.append(w); });
      const s = make('div', 'actions'); s.append(button('', '+ One more place', () => { const p = pts(), z = p[p.length - 1]; if (p.length >= 14) return; put(n, 1, [...p, [Math.min(320, z[0] + 20), z[1]]]); fill(); update(); }), button('', 'One less', () => { if (pts().length < 3) return; put(n, 1, pts().slice(0, -1)); fill(); update(); })); c.append(s, number('Pocket deep', 'mm', () => val('shapes')[n][2], v => put(n, 2, v), 3, 80)); }
    return c; }), adds);
  const more = q => { if (val('shapes').length >= 20) return; E.P.shapes = [...val('shapes'), q]; fill(); update(); }, adds = make('div', 'actions'); adds.append(button('', '+ A box', () => more(['rect', 50, 30, 12])), button('', '+ Something round', () => more(['round', 30, 12])), button('', '+ A long tool', () => more(['profile', [[0, 30], [80, 30], [100, 12], [170, 12]], 14]))); fill(); return r;
}
// the words one can type for this kind: how many, by the plan
const WORDY = ['plain', 'parts', 'tools', 'knives', 'rounds', 'upright', 'rolls', 'grooves'];
let live = [], wordN = -1;
function wordRows() {
  const n = !WORDY.includes(E.kind) || E.kind === 'grooves' && val('sizes').length ? 0 : Math.min(24, new Set(T.look(asBin(), null, 'raised').plan[3].map(t => t[7]).filter(x => x >= 0)).size); if (n === wordN) return; wordN = n;
  $('bbwords').replaceChildren(...Array.from({ length: n }, (_, j) => { const now = () => (val('labels') || [])[j] || ''; return words(n > 1 ? `Words in ${j + 1}` : 'What should it say?', () => BinsDraw.said(now()), v => { const l = (val('labels') || []).slice(), s = /^[a-z]+\|/.exec(now()); while (l.length <= j) l.push(''); l[j] = (s && v ? s[0] : '') + v; while (l.length && !l[l.length - 1]) l.pop(); E.P.labels = l; }, 'Nothing'); }));
}
function questions() {
  const K = Bins.KINDS[E.kind], cut = K.ask.indexOf(null), now = K.ask.slice(0, cut < 0 ? undefined : cut), later = cut < 0 ? [] : K.ask.slice(cut + 1).filter(q => !(E.kind === 'knives' && (q[0] === 'room' || q[0] === 'hand' && val('items').length))), dr = room(E.k), size = [
    number('Squares wide', '', () => sizeNow()[0], v => { hold(); E.w = v; }, 1, T.MOST), number('Squares deep', '', () => sizeNow()[1], v => { hold(); E.d = v; }, 1, T.MOST)];
  if (!dr.fixed) size.push(number('Height in steps of 7 mm. 0: as low as it can be', '', () => E.u, v => { E.u = v; }, 0, 30));
  $('bbshelf').hidden = true; $('bbask').hidden = $('bbfoot').hidden = false; $('bbback').hidden = false; $('bbback').textContent = E.i < 0 ? 'Back' : 'Another thing'; $('bbtitle').textContent = E.i < 0 ? name(asBin()) : `Change: ${name(listOf(E.k)[E.i])}`; $('bbput').textContent = E.i >= 0 ? 'Done' : only() ? 'Add it' : 'Put it in the drawer'; $('bbbody').scrollTop = 0;
  const extra = k => ask(K.ask.find(q => q && q[0] === k)), knife = E.kind === 'knives';      // (knives: a drawer of one's own is measured first; the hand is asked at once when there is only the list)
  const first = [...(knife && only() ? [ownSide('How deep is your drawer inside?', 'own_drawer_depth'), ownSide('How wide?', 'own_drawer_width'), extra('room')] : []), ...(['plain', 'parts'].includes(E.kind) ? size : []), ...(K.list ? [E.kind === 'knives' ? knives() : K.list[0] === 'items' ? lanes() : K.list[0] === 'shapes' ? shapes() : val('sizes').length || E.kind !== 'grooves' ? sizes('Sizes') : null] : []), ...now.map(ask), ...(knife && val('items').length ? [extra('hand')] : [])].filter(Boolean);
  const more = [...later.map(ask), ...(['plain', 'parts'].includes(E.kind) ? [] : size), number('Extra room around each thing', 'mm', () => val('play'), v => { E.P.play = v; }, 0, 3, 0.1)];
  if (!dr.fixed) { if (L.can_light.includes(E.kind)) more.push(tick('Hollow feet', 'Uses less plastic. The floor inside is then not flat between the things.', () => val('light'), v => { E.P.light = v ? 1 : 0; }));
    more.push(tick('Another bin can stand on it', 'Adds the Gridfinity rim on top.', () => val('lip'), v => { if (v) E.P.lip = 1; else delete E.P.lip; }), words('Words on the front side', () => val('front'), v => { if (v) E.P.front = v; else delete E.P.front; }, 'Nothing')); }
  live = [...first, ...more]; $('bbfirst').replaceChildren(...first); $('bbmore').replaceChildren(...more); $('bbmorebox').open = false; wordN = -1; $('bbroom').replaceChildren(); update();
}
// one side of a drawer of one's own, asked again where it decides
const ownSide = (label, p) => number(label, 'mm', () => mms[p] || V(p) * GU, v => { mms[p] = v; G.setMany({ [p]: Math.max(1, Math.min(T.MOST, Math.floor(v / GU + 0.001))) }); }, GU, 700, 1);
const sizeNow = () => { if (E.hand) return [E.w, E.d]; const q = T.bin([E.kind, 0, 0, 1, 1, 0, Object.entries(E.P), E.u]), m = q && (T.least(q, room(E.k), style()) || flat(q)); return m || [E.w || 1, E.d || 1]; };
// knives too high for a drawer of one's own, also leaning: the size they need in a higher one
const flat = q => q[0] === 'knives' && val('room') && T.least([...q.slice(0, 6), q[6].filter(x => x[0] !== 'room'), q[7]], room(E.k), style());
const hold = () => { if (!E.hand) { [E.w, E.d] = sizeNow(); E.hand = true; } };
const asBin = () => { const [w, d] = sizeNow(), t = E.turn, o = E.at ? [0, ...E.at] : E.i >= 0 ? listOf(E.k)[E.i] : [0, 0, 0]; return T.bin([E.kind, o[1], o[2], ...(t % 2 ? [d, w] : [w, d]), t, Object.entries(E.P), E.u]) || T.bin([E.kind, 0, 0, w, d, 0, [], E.u]); };
// after every answer. quiet: letters are being typed
function update(quiet) {
  if (!quiet) { wordRows(); for (const r of live) { if (r.sync) r.sync(); if (r.need) r.hidden = !r.need(); } }
  const q = asBin(), dr = room(E.k), see = T.look(q, dr, style()), b = T.own(q), W = b.w * GU, D = b.d * GU, m = { ...see, plan: see.plan.slice() }, many = new Set(see.plan[3].map(t => t[7]).filter(x => x >= 0)).size > 1;
  m.plan[3] = see.plan[3].map(t => t[5] || !many || !WORDY.includes(E.kind) ? t : [...t.slice(0, 5), String(t[7] + 1), ...t.slice(6)]);
  $('bbpic').innerHTML = BinsDraw.card(q, m); $('bbsize').textContent = `${b.w} × ${b.d} squares`; $('bbsizemm').textContent = `${W} × ${D} mm, ${mm(see.high)} high${see.top > see.high + 1 ? `, ${mm(see.top)} with the things in it` : ''}`;
  const least = E.hand && Bins.KINDS[E.kind] ? T.least([q[0], 0, 0, 1, 1, 0, q[6], q[7]], dr, style()) : null, out = [];
  const low = !E.hand && E.kind === 'knives' && val('room') && !T.least(q, dr, style()) && flat(q); if (low) out.push([`Your drawer is too low for these knives, also when they lean. Take out the highest blade, or use a drawer ${mm(T.look(T.bin(['knives', 0, 0, ...low, 0, q[6].filter(x => x[0] !== 'room'), 0]), null, style()).high + 1)} high inside.`]);
  else if (see.wrong.some(w => w.what !== 'high')) out.push(['Not everything fits in this size.', least && 'Make it bigger', () => { E.hand = false; update(); }]);
  else if (least && !['plain', 'parts'].includes(E.kind) && least[0] * least[1] < b.w * b.d) out.push([`It can be smaller: ${squares(...least)}.`, 'Make it smaller', () => { E.hand = false; update(); }, true]);
  const h = see.wrong.find(w => w.what === 'high'); if (h && only() && !low) out.push([`It is ${mm(h.need)} high with the knives in it. Your drawer has room for ${mm(h.have)}. Use lower knives, or a higher drawer.`]);
  if (h && !only() && !(E.kind === 'knives' && b.d > deepest())) { const u = higher(E.k, q); out.push([`It is ${mm(h.need)} high with the things in it. This drawer has room for ${mm(h.have)}.`, u && 'Make the drawer higher', () => { const l = G.drawers().slice(); l[E.k] = Drawers.resize(l[E.k], u); G.setMany(G.settingsFor(l)); update(); }]); }
  if (E.kind === 'knives') knifeWords(q, b, see, out);
  if (inTwo(q)) out.push([`It is printed in two parts: a small one in front for the handles, and one for the blades. ${only() ? 'Both must stand on a Gridfinity plate: without one they slide, and the blades leave their sheaths. Lay such a plate in your drawer first.' : 'Both stand on the Gridfinity plate that is the bottom of this drawer: it keeps them in line.'} Between them the drawer stays empty, which saves plastic.`, '', null, !only()]);
  else if (big(q, E.k)) out.push([`The ${bedName()} cannot print a bin this big.${E.kind === 'knives' ? ' A sheath cannot be cut in half: only shorter knives, or a larger printer, help here.' : b.w > 2 || b.d > 2 ? ' Make two smaller ones.' : ''}`]);
  $('bbwhy').replaceChildren(...out.map(notice)); if (!quiet) $('bbroom').replaceChildren();
}
// what has to be said about knives before the button: care, the wrong way in, and where such a long bin can go at all
function knifeWords(q, b, see, out) {
  const up = upside(Object.entries(E.P)); if (carried()) out.push([NO_CARRY]);
  out.push([`${Bins.KINDS.knives.care}${up ? ` Upside down, the edge of ${up[0] ? `“${up[0]}”` : 'the highest blade'} stands ${up[1]} mm out of its sheath: turn it over at once.` : ''}`, '', null, true]);
  if (only()) { const dr = room(E.k); if (b.d > dr.D || b.w > dr.W) out.unshift([`These knives need a drawer at least ${b.w * GU} mm wide and ${b.d * GU} mm deep inside.`]); return; }
  const most = deepest(); if (b.d <= most) return;
  const bin = P => T.bin(['knives', 0, 0, 1, 1, 0, Bins.pairs(P), 0]), ok = Object.entries(Bins.KINDS.knives.sets).find(([, P]) => { const m = T.least(bin(P), room(E.k), style()); return m && m[1] <= most && m[0] <= 8; });
  out.unshift([`These knives need a drawer ${b.d} squares deep. The deepest cabinet your ${bedName()} can make has ${most}. They do fit in a drawer you already have, if it is at least ${b.w * GU} mm wide, ${b.d * GU} mm deep and ${Math.ceil(see.high + 1)} mm high inside.`, 'Use a drawer I have', () => {
    const P = { ...E.P, room: 80 }; G.setMany({ only_bins: true, own_drawer_width: Math.max(V('own_drawer_width'), b.w), own_drawer_depth: Math.max(V('own_drawer_depth'), b.d) }); sel = -1; E = { k: 0, i: -1, kind: 'knives', P, w: 0, d: 0, u: 0, turn: 0, hand: false }; questions(); }, false, ok && `Take “${ok[0]}” instead`, ok && (() => { E.P = Object.fromEntries(Bins.pairs(ok[1])); E.hand = false; questions(); })]);
}
const inTwo = q => (E.half >= 0 || big(q, E.k)) && twoParts(q, E.k);
function notice([text, fix, go, calm, fix2, go2]) { const d = make('div', `notice${calm ? ' calm' : ''}`); d.append(make('span', '', text)); if (fix) { const a = make('div', 'actions'); a.append(button('', fix, go)); if (fix2) a.append(button('', fix2, go2)); d.append(a); } return d; }
// into the drawer; when there is no room, what could be done
$('bbput').addEventListener('click', () => {
  const q = asBin(), k = E.k, i = E.i, l = listOf(k), dr = room(k), two = inTwo(q); if (E.kind === 'knives' && carried()) { $('bbroom').replaceChildren(notice([NO_CARRY])); return; }
  if (two || E.half >= 0) { const rest = l.filter((_, j) => j !== i && j !== E.half), s = T.spot(q, rest, dr.W, dr.D, E.at || want || undefined); if (s) { const n = [...rest, ...(twoParts(s, k) || [s])]; if (!two || n.length > rest.length + 1) { sel = n.length - 1; finish(() => G.setMany({ ...wide(), ...settingsWith(k, n) })); return; } } }
  const n = two ? null : place(l, i, q, dr); if (n) { sel = i < 0 ? n.length - 1 : i; finish(() => G.setMany({ ...wide(), ...settingsWith(k, n) })); return; }
  const out = [], L0 = G.drawers();
  if (!only()) {
    if (i < 0) L0.forEach((d, j) => { if (j !== k && goesIn(d) && ['gridfinity', 'things'].includes(d.bottom) && out.length < 3) { const r = room(j), s = T.spot(q, d.things, r.W, r.D); if (s) out.push([`Put it in ${G.drawerName(j)}`, () => { at = j; sel = d.things.length; keep(j, [...d.things, s]); }]); } });
    const base = two ? l.filter((_, j) => j !== i && j !== E.half) : l, big = wider(base, two ? -1 : i, q); if (big && two) big.list = [...base, ...(twoParts(big.list[big.list.length - 1], k) || [])]; if (big) out.push([`Make the cabinet ${big.W} wide and ${big.D} deep`, () => { sel = two ? big.list.length - 1 : i < 0 ? l.length : i; G.setMany({ ...wide(), grid_width: big.W, grid_depth: big.D, ...settingsWith(k, big.list) }); }]);
    if (i < 0 && T.spot(q, [], dr.W, dr.D)) { const nd = { ...L0[k], text: '', things: two && twoParts(T.spot(q, [], dr.W, dr.D), k) || [T.spot(q, [], dr.W, dr.D)], bottom: 'gridfinity', lane: '', layout: [] }, L2 = [...L0.slice(0, k + 1), nd, ...L0.slice(k + 1)]; if (L2.length <= Drawers.MOST && G.fits(G.ifSet(G.settingsFor(L2)))) out.push(['Put it in a new drawer', () => { at = k + 1; was = UI.picked; sel = 0; UI.redo(L2, [...L0.map((_, j) => j).slice(0, k + 1), undefined, ...L0.map((_, j) => j).slice(k + 1)]); }]); }
  }
  const d = make('div', 'notice'), a = make('div', 'actions'); d.append(make('b', '', 'No room for it'), make('div', '', `It needs ${squares(q[3], q[4])}.${out.length ? '' : !l.some((_, j) => j !== i && j !== E.half) ? ` This drawer has ${squares(dr.W, dr.D)}.${only() ? ' If yours is bigger, type its size first.' : ''}` : only() ? ' Take something out first, or make it smaller.' : ' Take something out first.'}`)); for (const [t, f] of out) a.append(button('', t, () => finish(f))); d.append(a); d.setAttribute('role', 'alert'); $('bbroom').replaceChildren(d); d.scrollIntoView({ block: 'nearest' });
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
